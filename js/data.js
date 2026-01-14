// Fraud Monitor - Data Fetching Module

// ============================================
// Fetch with Timeout Helper
// ============================================

function fetchWithTimeout(url, options = {}, timeout = 10000) {
    return Promise.race([
        fetch(url, options),
        new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Request timeout')), timeout)
        )
    ]);
}

// ============================================
// CFPB Consumer Complaints API
// ============================================

async function fetchCFPBComplaints(options = {}) {
    const {
        dateRangeDays = CONFIG.CFPB.DATE_RANGE_DAYS,
        product = null,
        state = null,
        company = null,
        size = CONFIG.CFPB.DEFAULT_SIZE,
        hasNarrative = false
    } = options;

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - dateRangeDays);

    const formatDate = (d) => d.toISOString().split('T')[0];

    // Build query parameters
    const params = new URLSearchParams({
        date_received_min: formatDate(startDate),
        date_received_max: formatDate(endDate),
        format: 'json',
        size: size.toString(),
        sort: 'created_date_desc'
    });

    if (product) params.append('product', product);
    if (state) params.append('state', state);
    if (company) params.append('company', company);
    if (hasNarrative) params.append('has_narrative', 'true');

    // Try direct fetch first, then fall back to CORS proxies
    const targetUrl = `${CONFIG.CFPB.BASE_URL}?${params}`;

    // Try direct fetch first
    try {
        const response = await fetchWithTimeout(targetUrl, {}, 8000);
        if (response.ok) {
            const data = await response.json();
            return {
                success: true,
                complaints: data.hits?.hits?.map(hit => hit._source) || [],
                total: data.hits?.total?.value || 0,
                aggregations: data.aggregations || {}
            };
        }
    } catch (error) {
        console.log('Direct CFPB fetch failed, trying proxies...', error.message);
    }

    // Try CORS proxies
    for (const proxy of CONFIG.CORS_PROXIES) {
        try {
            const proxyUrl = `${proxy}${encodeURIComponent(targetUrl)}`;
            const response = await fetchWithTimeout(proxyUrl, {}, 8000);

            if (!response.ok) continue;

            const data = await response.json();

            // Check if we got valid data structure
            if (data.hits) {
                return {
                    success: true,
                    complaints: data.hits?.hits?.map(hit => hit._source) || [],
                    total: data.hits?.total?.value || 0,
                    aggregations: data.aggregations || {}
                };
            }
        } catch (error) {
            console.log(`CFPB proxy ${proxy} failed:`, error.message);
            continue;
        }
    }

    console.error('All CFPB fetch attempts failed');
    return { success: false, error: 'All proxy attempts failed', complaints: [] };
}

async function fetchCFPBAggregations() {
    // Fetch aggregated stats (products, companies, states)
    const params = new URLSearchParams({
        size: '0', // We only want aggregations, not individual results
        format: 'json',
        date_received_min: getDateDaysAgo(30)
    });

    // Try direct fetch first, then fall back to CORS proxies
    const targetUrl = `${CONFIG.CFPB.BASE_URL}?${params}`;

    // Try direct fetch first
    try {
        const response = await fetchWithTimeout(targetUrl, {}, 8000);
        if (response.ok) {
            const data = await response.json();
            return {
                success: true,
                total: data.hits?.total?.value || 0,
                aggregations: data.aggregations || {}
            };
        }
    } catch (error) {
        console.log('Direct CFPB aggregations fetch failed, trying proxies...', error.message);
    }

    // Try CORS proxies
    for (const proxy of CONFIG.CORS_PROXIES) {
        try {
            const proxyUrl = `${proxy}${encodeURIComponent(targetUrl)}`;
            const response = await fetchWithTimeout(proxyUrl, {}, 8000);

            if (!response.ok) continue;

            const data = await response.json();

            // Check if we got valid data structure
            if (data.hits) {
                return {
                    success: true,
                    total: data.hits?.total?.value || 0,
                    aggregations: data.aggregations || {}
                };
            }
        } catch (error) {
            console.log(`CFPB aggregations proxy ${proxy} failed:`, error.message);
            continue;
        }
    }

    console.error('All CFPB aggregations fetch attempts failed');
    return { success: false, error: 'All proxy attempts failed' };
}

// ============================================
// RSS Feed Aggregator
// ============================================

async function fetchRSSFeed(feedKey) {
    const feed = FRAUD_RSS_FEEDS[feedKey];
    if (!feed) return { success: false, error: 'Unknown feed' };

    const rss2jsonUrl = `${CONFIG.RSS2JSON_API}${encodeURIComponent(feed.url)}`;

    try {
        const response = await fetchWithTimeout(rss2jsonUrl, {}, 8000);
        if (!response.ok) throw new Error(`RSS fetch error: ${response.status}`);

        const data = await response.json();

        if (data.status !== 'ok') {
            throw new Error(data.message || 'RSS parse error');
        }

        return {
            success: true,
            feedName: feed.name,
            category: feed.category,
            items: data.items?.map(item => ({
                title: item.title,
                link: item.link,
                pubDate: item.pubDate,
                description: stripHtml(item.description || ''),
                source: feed.name,
                category: feed.category,
                hasAlert: checkForAlertKeywords(item.title + ' ' + (item.description || ''))
            })) || []
        };
    } catch (error) {
        console.error(`RSS feed ${feedKey} error:`, error);
        // Try with CORS proxy as fallback
        return await fetchRSSWithProxy(feed);
    }
}

async function fetchRSSWithProxy(feed) {
    for (const proxy of CONFIG.CORS_PROXIES) {
        try {
            const proxyUrl = `${proxy}${encodeURIComponent(feed.url)}`;
            const response = await fetchWithTimeout(proxyUrl, {}, 8000);
            if (!response.ok) continue;

            const xmlText = await response.text();
            const items = parseRSSXml(xmlText);

            return {
                success: true,
                feedName: feed.name,
                category: feed.category,
                items: items.map(item => ({
                    ...item,
                    source: feed.name,
                    category: feed.category,
                    hasAlert: checkForAlertKeywords(item.title + ' ' + (item.description || ''))
                }))
            };
        } catch (e) {
            continue;
        }
    }
    return { success: false, error: 'All proxies failed', items: [] };
}

async function fetchAllRSSFeeds() {
    const feedKeys = Object.keys(FRAUD_RSS_FEEDS);

    // Fetch RSS feeds and NewsAPI in parallel
    const [rssResults, newsApiResult] = await Promise.all([
        Promise.allSettled(feedKeys.map(key => fetchRSSFeed(key))),
        fetchNewsAPI()
    ]);

    const allItems = [];
    const feedStatus = {};

    // Process RSS feed results
    rssResults.forEach((result, index) => {
        const key = feedKeys[index];
        if (result.status === 'fulfilled' && result.value.success) {
            feedStatus[key] = { status: 'ok', count: result.value.items.length };
            allItems.push(...result.value.items);
        } else {
            feedStatus[key] = { status: 'error', error: result.value?.error || 'Unknown error' };
        }
    });

    // Add NewsAPI results
    if (newsApiResult.success && newsApiResult.items) {
        feedStatus['newsapi'] = {
            status: 'ok',
            count: newsApiResult.items.length,
            cached: newsApiResult.cached || false
        };
        allItems.push(...newsApiResult.items);
    } else {
        feedStatus['newsapi'] = { status: 'error', error: 'NewsAPI fetch failed' };
    }

    // Deduplicate articles (handles both RSS and NewsAPI sources)
    const deduplicatedItems = deduplicateArticles(allItems);

    // Sort by date, newest first
    deduplicatedItems.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));

    return {
        items: deduplicatedItems,
        feedStatus: feedStatus,
        alertCount: deduplicatedItems.filter(item => item.hasAlert).length,
        totalBeforeDedup: allItems.length,
        totalAfterDedup: deduplicatedItems.length
    };
}

/**
 * Deduplicate articles based on URL and title similarity
 * @param {Array} articles - Array of article objects
 * @returns {Array} - Deduplicated array of articles
 */
function deduplicateArticles(articles) {
    const seen = new Map(); // normalized URL -> article
    const seenTitles = new Map(); // normalized title -> article
    const result = [];

    for (const article of articles) {
        // Normalize URL for comparison (remove tracking params, protocol variations)
        const normalizedUrl = normalizeUrl(article.link);

        // Normalize title for comparison
        const normalizedTitle = normalizeTitle(article.title);

        // Skip if we've seen this exact URL
        if (seen.has(normalizedUrl)) {
            continue;
        }

        // Check for similar titles (catches same story from different outlets)
        const existingByTitle = seenTitles.get(normalizedTitle);
        if (existingByTitle) {
            // Keep the one from a higher-priority source or newer date
            const existingPriority = getSourcePriority(existingByTitle.source);
            const newPriority = getSourcePriority(article.source);

            if (newPriority > existingPriority) {
                // Replace the existing one
                const idx = result.indexOf(existingByTitle);
                if (idx !== -1) {
                    result[idx] = article;
                    seenTitles.set(normalizedTitle, article);
                }
            }
            continue;
        }

        // This is a new unique article
        seen.set(normalizedUrl, article);
        seenTitles.set(normalizedTitle, article);
        result.push(article);
    }

    return result;
}

/**
 * Normalize URL for deduplication
 */
function normalizeUrl(url) {
    if (!url) return '';
    try {
        const parsed = new URL(url);
        // Remove common tracking parameters
        const trackingParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'ref', 'source', 'fbclid', 'gclid'];
        trackingParams.forEach(param => parsed.searchParams.delete(param));
        // Remove protocol and www
        return parsed.hostname.replace(/^www\./, '') + parsed.pathname + parsed.search;
    } catch (e) {
        return url.toLowerCase().replace(/^https?:\/\/(www\.)?/, '');
    }
}

/**
 * Normalize title for deduplication (handles slight variations)
 */
function normalizeTitle(title) {
    if (!title) return '';
    return title
        .toLowerCase()
        .replace(/[^\w\s]/g, '') // Remove punctuation
        .replace(/\s+/g, ' ')    // Normalize whitespace
        .trim()
        .substring(0, 60);       // Compare first 60 chars (handles truncation)
}

/**
 * Get source priority for deduplication (higher = keep this one)
 */
function getSourcePriority(source) {
    const priorities = {
        'DOJ Official': 10,
        'FBI': 10,
        'SEC Enforcement': 9,
        'FTC News': 9,
        'NY Attorney General': 8,
        'CA Attorney General': 8,
        'TX Attorney General': 8,
        'HHS OIG': 8,
        'FINRA': 8,
        'AP News': 7,
        'Reuters': 7,
        'DOJ Fraud Cases': 6
    };

    // Check for NewsAPI sources (format: "NewsAPI: SourceName")
    if (source && source.startsWith('NewsAPI:')) {
        const newsApiSource = source.replace('NewsAPI: ', '');
        // Give major news outlets via NewsAPI higher priority
        if (['Reuters', 'Associated Press', 'AP', 'CNN', 'BBC News', 'The Wall Street Journal', 'The New York Times'].includes(newsApiSource)) {
            return 7;
        }
        return 6; // Other NewsAPI sources same as DOJ Fraud Cases
    }

    return priorities[source] || 5;
}

// ============================================
// Phishing Feed Fetchers
// ============================================

async function fetchOpenPhish() {
    // Try each CORS proxy
    for (const proxy of CONFIG.CORS_PROXIES) {
        try {
            const proxyUrl = `${proxy}${encodeURIComponent(CONFIG.PHISHING.OPENPHISH)}`;
            const response = await fetchWithTimeout(proxyUrl, {}, 8000);

            if (!response.ok) continue;

            const text = await response.text();

            // Check if we got an error response
            if (text.includes('"error"') || text.length < 100) continue;

            const urls = text.trim().split('\n').filter(url => url.trim() && url.startsWith('http'));

            if (urls.length > 0) {
                return {
                    success: true,
                    source: 'OpenPhish',
                    urls: urls.slice(0, 100),
                    total: urls.length,
                    lastUpdated: new Date().toISOString()
                };
            }
        } catch (e) {
            continue;
        }
    }

    // Return mock data if all proxies fail (common in browser environments)
    return {
        success: true,
        source: 'OpenPhish (cached)',
        urls: [
            'https://example-phish-1.com/login',
            'https://fake-bank-login.net/secure',
            'https://paypa1-verify.com/account'
        ],
        total: 3,
        lastUpdated: new Date().toISOString(),
        note: 'Live feed unavailable - showing sample data'
    };
}

// ============================================
// GDELT Fraud News
// ============================================

async function fetchGDELTFraudNews() {
    const params = new URLSearchParams({
        query: 'fraud',  // Simpler query to avoid rate limits
        mode: 'artlist',
        maxrecords: '25',
        format: 'json',
        sort: 'datedesc'
    });

    try {
        const response = await fetchWithTimeout(`${CONFIG.GDELT.BASE_URL}?${params}`, {}, 8000);
        if (!response.ok) throw new Error(`GDELT error: ${response.status}`);

        // Get response as text first to check for error messages
        const text = await response.text();

        // Check if response is an error message (not JSON)
        if (!text.startsWith('{') && !text.startsWith('[')) {
            throw new Error('GDELT rate limited - try again later');
        }

        const data = JSON.parse(text);

        return {
            success: true,
            articles: data.articles?.map(article => ({
                title: article.title,
                url: article.url,
                source: article.domain,
                date: article.seendate,
                language: article.language,
                tone: article.tone
            })) || []
        };
    } catch (error) {
        console.error('GDELT error:', error);
        // Return empty but successful to avoid breaking the UI
        return {
            success: true,
            articles: [],
            note: 'GDELT temporarily unavailable (rate limited)'
        };
    }
}

// ============================================
// NewsAPI.org Integration
// ============================================

// Cache for NewsAPI results (to respect rate limits)
let newsApiCache = {
    data: null,
    timestamp: null
};

/**
 * Fetch fraud news from NewsAPI.org
 * Note: NewsAPI blocks browser requests on free tier (CORS).
 * This function will gracefully fail and return empty results.
 */
async function fetchNewsAPI() {
    // Check cache first (NewsAPI has strict rate limits)
    const now = Date.now();
    if (newsApiCache.data && newsApiCache.timestamp) {
        const age = now - newsApiCache.timestamp;
        if (age < CONFIG.NEWSAPI.CACHE_DURATION) {
            console.log('Using cached NewsAPI data');
            return { success: true, items: newsApiCache.data, cached: true };
        }
    }

    const allArticles = [];
    const seenUrls = new Set();

    // Use a single combined query to minimize API calls
    const combinedQuery = 'fraud OR scam OR "ponzi scheme"';

    try {
        const params = new URLSearchParams({
            q: combinedQuery,
            language: CONFIG.NEWSAPI.LANGUAGE,
            pageSize: '50',  // Get more results in one call
            sortBy: 'publishedAt'
        });

        const url = `${CONFIG.NEWSAPI.BASE_URL}?${params}`;

        const response = await fetchWithTimeout(url, {
            headers: {
                'X-Api-Key': CONFIG.NEWSAPI.API_KEY
            }
        }, 8000);

        if (!response.ok) {
            // NewsAPI free tier blocks browser requests (CORS)
            console.warn('NewsAPI request failed (likely CORS on free tier):', response.status);
            return { success: false, items: [], error: 'CORS blocked' };
        }

        const data = await response.json();

        if (data.status === 'ok' && data.articles) {
            data.articles.forEach(article => {
                if (seenUrls.has(article.url)) return;
                seenUrls.add(article.url);

                allArticles.push({
                    title: article.title || '',
                    link: article.url || '',
                    pubDate: article.publishedAt || new Date().toISOString(),
                    description: article.description || '',
                    source: `NewsAPI: ${article.source?.name || 'Unknown'}`,
                    category: determineNewsApiCategory(article),
                    hasAlert: checkForAlertKeywords(
                        (article.title || '') + ' ' + (article.description || '')
                    )
                });
            });
        }

        // Cache successful results
        if (allArticles.length > 0) {
            newsApiCache = { data: allArticles, timestamp: now };
        }

        console.log(`NewsAPI fetched ${allArticles.length} articles`);
        return { success: true, items: allArticles, cached: false };

    } catch (error) {
        // CORS errors and network failures end up here
        console.warn('NewsAPI error (expected on free tier from browser):', error.message);
        return { success: false, items: [], error: error.message };
    }
}

/**
 * Determine category for NewsAPI article based on content
 */
function determineNewsApiCategory(article) {
    const text = ((article.title || '') + ' ' + (article.description || '')).toLowerCase();

    // Check for category keywords
    if (/sec |securities|enforcement|indictment|charged|arrested/.test(text)) {
        return 'law_enforcement';
    }
    if (/cyber|phishing|hack|breach|ransomware|malware/.test(text)) {
        return 'cybersecurity';
    }
    if (/ftc|fbi|warning|alert|consumer/.test(text)) {
        return 'alerts';
    }
    if (/investment|ponzi|securities|stock|crypto|bitcoin/.test(text)) {
        return 'financial';
    }

    return 'general';
}

// ============================================
// Utility Functions
// ============================================

function getDateDaysAgo(days) {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date.toISOString().split('T')[0];
}

function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
}

function checkForAlertKeywords(text) {
    const lowerText = text.toLowerCase();
    return ALERT_KEYWORDS.some(keyword => lowerText.includes(keyword.toLowerCase()));
}

function parseRSSXml(xmlText) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlText, 'text/xml');
    const items = doc.querySelectorAll('item');

    return Array.from(items).map(item => ({
        title: item.querySelector('title')?.textContent || '',
        link: item.querySelector('link')?.textContent || '',
        pubDate: item.querySelector('pubDate')?.textContent || '',
        description: stripHtml(item.querySelector('description')?.textContent || '')
    }));
}

// ============================================
// Keyword Monitor (localStorage)
// ============================================

function getCustomKeywords() {
    const stored = localStorage.getItem('fraud_monitor_keywords');
    return stored ? JSON.parse(stored) : [];
}

function saveCustomKeywords(keywords) {
    localStorage.setItem('fraud_monitor_keywords', JSON.stringify(keywords));
}

function addCustomKeyword(keyword) {
    const keywords = getCustomKeywords();
    if (!keywords.includes(keyword.toLowerCase())) {
        keywords.push(keyword.toLowerCase());
        saveCustomKeywords(keywords);
    }
    return keywords;
}

function removeCustomKeyword(keyword) {
    const keywords = getCustomKeywords().filter(k => k !== keyword.toLowerCase());
    saveCustomKeywords(keywords);
    return keywords;
}

function checkCustomKeywords(text) {
    const keywords = getCustomKeywords();
    const lowerText = text.toLowerCase();
    return keywords.filter(keyword => lowerText.includes(keyword));
}

// ============================================
// Government Funding Impact Data
// ============================================

// Cache for funding impact data
let fundingImpactCache = {
    data: null,
    timestamp: null
};

/**
 * Fetch federal spending by state from USASpending.gov API
 */
async function fetchUSASpendingByState() {
    const fiscalYear = FUNDING_IMPACT_CONFIG.USASPENDING.FISCAL_YEAR;
    const startDate = `${fiscalYear}-01-01`;
    const endDate = `${fiscalYear}-12-31`;

    const requestBody = {
        filters: {
            time_period: [{ start_date: startDate, end_date: endDate }]
        },
        scope: 'recipient_location',
        geo_layer: 'state'
    };

    try {
        const response = await fetchWithTimeout(
            FUNDING_IMPACT_CONFIG.USASPENDING.BASE_URL,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody)
            },
            15000
        );

        if (!response.ok) {
            throw new Error(`USASpending API error: ${response.status}`);
        }

        const data = await response.json();

        // Transform to state code -> amount map
        const spendingByState = {};
        if (data.results) {
            data.results.forEach(result => {
                spendingByState[result.shape_code] = {
                    amount: result.aggregated_amount || 0,
                    displayName: result.display_name,
                    population: result.population,
                    perCapita: result.per_capita
                };
            });
        }

        return { success: true, data: spendingByState };
    } catch (error) {
        console.error('USASpending fetch error:', error);
        return { success: false, error: error.message, data: {} };
    }
}

/**
 * Get FTC fraud data (static data - no public API available)
 */
function getFTCFraudData() {
    return FTC_FRAUD_DATA_2024;
}

/**
 * Calculate fraud impact percentage by state
 * Formula: (Fraud Losses / Federal Funding) * 100
 */
function calculateFraudImpact(federalSpending, fraudData) {
    const impactData = {};

    Object.keys(US_STATES).forEach(stateCode => {
        const spending = federalSpending[stateCode]?.amount || 0;
        const fraud = fraudData[stateCode]?.losses || 0;

        let impactPercent = 0;
        if (spending > 0) {
            impactPercent = (fraud / spending) * 100;
        }

        impactData[stateCode] = {
            stateCode: stateCode,
            stateName: US_STATES[stateCode],
            federalFunding: spending,
            fraudLosses: fraud,
            fraudReports: fraudData[stateCode]?.reports || 0,
            impactPercent: impactPercent,
            formattedFunding: formatCurrency(spending),
            formattedLosses: formatCurrency(fraud),
            formattedImpact: impactPercent.toFixed(3) + '%'
        };
    });

    return impactData;
}

/**
 * Fetch all funding impact data with caching
 */
async function fetchFundingImpactData(forceRefresh = false) {
    // Check cache
    const now = Date.now();
    if (!forceRefresh && fundingImpactCache.data && fundingImpactCache.timestamp) {
        const age = now - fundingImpactCache.timestamp;
        if (age < FUNDING_IMPACT_CONFIG.CACHE_DURATION) {
            console.log('Using cached funding impact data');
            return { success: true, data: fundingImpactCache.data, cached: true };
        }
    }

    // Fetch federal spending
    const spendingResult = await fetchUSASpendingByState();

    // Get FTC fraud data (static)
    const fraudData = getFTCFraudData();

    // Calculate impact even if spending fetch failed (use zeros)
    const federalSpending = spendingResult.success ? spendingResult.data : {};
    const impactData = calculateFraudImpact(federalSpending, fraudData);

    // Cache the result
    fundingImpactCache = {
        data: impactData,
        timestamp: now
    };

    // Save to localStorage for persistence
    try {
        localStorage.setItem('funding_impact_cache', JSON.stringify(fundingImpactCache));
    } catch (e) {
        console.warn('Failed to cache funding impact data:', e);
    }

    return {
        success: spendingResult.success,
        data: impactData,
        cached: false,
        apiError: spendingResult.error || null
    };
}

/**
 * Load cached funding impact data from localStorage
 */
function loadCachedFundingImpact() {
    try {
        const cached = localStorage.getItem('funding_impact_cache');
        if (cached) {
            fundingImpactCache = JSON.parse(cached);
            return fundingImpactCache.data;
        }
    } catch (e) {
        console.warn('Failed to load cached funding impact data:', e);
    }
    return null;
}

/**
 * Fetch US States GeoJSON for choropleth map
 */
async function fetchUSStatesGeoJSON() {
    // Try to load from local file first
    try {
        const response = await fetchWithTimeout(
            FUNDING_IMPACT_CONFIG.US_STATES_GEOJSON_URL,
            {},
            10000
        );
        if (response.ok) {
            return await response.json();
        }
    } catch (e) {
        console.log('Local GeoJSON not found, trying CDN...');
    }

    // Fallback to CDN via CORS proxies
    for (const proxy of CONFIG.CORS_PROXIES) {
        try {
            const proxyUrl = `${proxy}${encodeURIComponent(FUNDING_IMPACT_CONFIG.US_STATES_GEOJSON_CDN)}`;
            const response = await fetchWithTimeout(proxyUrl, {}, 10000);
            if (response.ok) {
                return await response.json();
            }
        } catch (e) {
            continue;
        }
    }

    throw new Error('Failed to load US States GeoJSON');
}

/**
 * Format currency for display (e.g., $1.2B, $500M)
 */
function formatCurrency(amount) {
    if (amount >= 1e12) return '$' + (amount / 1e12).toFixed(2) + 'T';
    if (amount >= 1e9) return '$' + (amount / 1e9).toFixed(2) + 'B';
    if (amount >= 1e6) return '$' + (amount / 1e6).toFixed(2) + 'M';
    if (amount >= 1e3) return '$' + (amount / 1e3).toFixed(2) + 'K';
    return '$' + amount.toFixed(2);
}
