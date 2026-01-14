// Fraud Monitor - UI Rendering Module

// ============================================
// Global State Management
// ============================================

let fraudMap = null;
let cachedNewsData = null;
let choroplethLayer = null;  // GeoJSON layer for state choropleth
let stateAggregatedData = null;  // Aggregated fraud data by state

const mapState = {
    activeCategories: new Set(['general', 'alerts', 'financial', 'law_enforcement', 'cybersecurity']),
    markerLayers: {},
    allNewsItems: [],
    timelinePosition: 100,
    isPlaying: false,
    animationId: null,
    dateRange: { min: null, max: null },
    totalFraudAmount: 0,
    locationCount: 0,
    hoverPanel: null
};

// Store phishing URLs for lookup
let phishingUrlCache = new Set();

// User location state
let userLocation = {
    detected: false,
    coords: null,
    city: null,
    state: null,
    stateCode: null
};

// ============================================
// Scam Radar Functions
// ============================================

/**
 * Toggle Scam Radar panel visibility
 */
function toggleScamRadar() {
    const panel = document.getElementById('scam-radar-panel');
    const fab = document.getElementById('scam-radar-fab');

    if (panel && fab) {
        panel.classList.toggle('active');
        fab.classList.toggle('active');

        // Focus on input when opening
        if (panel.classList.contains('active')) {
            const input = document.getElementById('scam-check-input');
            if (input) input.focus();
        }
    }
}

/**
 * Main function to check input for scams
 */
function checkScamInput() {
    const input = document.getElementById('scam-check-input');
    const resultsContainer = document.getElementById('scam-results');

    if (!input || !resultsContainer) return;

    const text = input.value.trim();
    if (!text) {
        resultsContainer.innerHTML = '<div class="scam-result-empty">Please enter a URL or text to analyze.</div>';
        return;
    }

    // Extract URLs from text
    const urls = extractUrlsFromText(text);

    if (urls.length === 0) {
        // Check if the input itself might be a URL (without protocol)
        if (text.match(/^[\w.-]+\.[a-z]{2,}(\/.*)?$/i)) {
            urls.push('https://' + text);
        } else {
            resultsContainer.innerHTML = '<div class="scam-result-empty">No URLs found in the text. Try pasting a link or message containing URLs.</div>';
            return;
        }
    }

    // Analyze each URL
    const results = urls.map(url => analyzeUrlSafety(url));

    // Render results
    renderScamResults(results, resultsContainer);
}

/**
 * Extract URLs from text
 */
function extractUrlsFromText(text) {
    const urlRegex = /https?:\/\/[^\s<>"{}|\\^`\[\]]+/gi;
    const matches = text.match(urlRegex) || [];

    // Clean up URLs (remove trailing punctuation)
    return matches.map(url => url.replace(/[.,;:!?)]+$/, ''));
}

/**
 * Analyze URL safety and return risk assessment
 */
function analyzeUrlSafety(url) {
    let riskScore = 0;
    const factors = [];

    try {
        const urlObj = new URL(url);
        const hostname = urlObj.hostname.toLowerCase();
        const fullUrl = url.toLowerCase();

        // Check if URL contains IP address
        if (/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/.test(hostname)) {
            riskScore += 30;
            factors.push({ text: 'Uses IP address instead of domain', severity: 'high' });
        }

        // Check for excessive subdomains
        const subdomainCount = (hostname.match(/\./g) || []).length;
        if (subdomainCount > 3) {
            riskScore += 15;
            factors.push({ text: 'Excessive subdomains', severity: 'medium' });
        }

        // Check for suspicious keywords in URL
        if (/login|verify|secure|account|update|confirm|banking|paypal|amazon|apple/i.test(fullUrl)) {
            riskScore += 10;
            factors.push({ text: 'Contains sensitive keywords', severity: 'low' });
        }

        // Check for suspicious TLDs
        if (/\.(xyz|top|work|click|loan|gq|tk|ml|ga|cf|buzz|icu)$/i.test(hostname)) {
            riskScore += 25;
            factors.push({ text: 'Suspicious top-level domain', severity: 'high' });
        }

        // Check for very long URLs
        if (url.length > 100) {
            riskScore += 10;
            factors.push({ text: 'Unusually long URL', severity: 'low' });
        }

        // Check for @ symbol (can be used to deceive)
        if (url.includes('@')) {
            riskScore += 25;
            factors.push({ text: 'Contains @ symbol (potential deception)', severity: 'high' });
        }

        // Check for encoded characters
        if (/%[0-9a-f]{2}/i.test(url) && /%[0-9a-f]{2}.*%[0-9a-f]{2}/i.test(url)) {
            riskScore += 10;
            factors.push({ text: 'Multiple encoded characters', severity: 'low' });
        }

        // Check for known brand mimicry
        const brandMimicry = checkBrandMimicry(hostname);
        if (brandMimicry) {
            riskScore += 40;
            factors.push({ text: `Possible ${brandMimicry} impersonation`, severity: 'critical' });
        }

        // Check against OpenPhish database
        if (phishingUrlCache.has(url.toLowerCase()) || phishingUrlCache.has(hostname)) {
            riskScore = 100;
            factors.push({ text: 'CONFIRMED PHISHING - in OpenPhish database', severity: 'critical' });
        }

        // Check for data URI
        if (fullUrl.startsWith('data:')) {
            riskScore += 50;
            factors.push({ text: 'Data URI (potentially malicious)', severity: 'critical' });
        }

    } catch (e) {
        riskScore = 50;
        factors.push({ text: 'Invalid or malformed URL', severity: 'medium' });
    }

    // Determine risk level
    const level = riskScore >= 60 ? 'dangerous'
        : riskScore >= 30 ? 'suspicious'
        : 'safe';

    return {
        url,
        score: Math.min(100, riskScore),
        level,
        factors
    };
}

/**
 * Check for brand mimicry in hostname
 */
function checkBrandMimicry(hostname) {
    const brands = [
        { name: 'PayPal', patterns: ['paypa1', 'paypal-', 'paypa.', 'pay-pal', 'paypall'] },
        { name: 'Apple', patterns: ['app1e', 'apple-', 'appie', 'appleid-'] },
        { name: 'Amazon', patterns: ['amaz0n', 'amazon-', 'amazom', 'arnazon'] },
        { name: 'Google', patterns: ['g00gle', 'google-', 'googie', 'gooogle'] },
        { name: 'Microsoft', patterns: ['micr0soft', 'microsoft-', 'rnicrosoft', 'microsft'] },
        { name: 'Netflix', patterns: ['netf1ix', 'netflix-', 'netfllx', 'netiflix'] },
        { name: 'Bank of America', patterns: ['bankofamerica-', 'boa-secure', 'bankofamerica1'] },
        { name: 'Chase', patterns: ['chase-', 'chaseonline-', 'chase1'] },
        { name: 'Wells Fargo', patterns: ['wellsfargo-', 'wells-fargo', 'wellsfarg0'] }
    ];

    for (const brand of brands) {
        for (const pattern of brand.patterns) {
            if (hostname.includes(pattern)) {
                return brand.name;
            }
        }
    }

    return null;
}

/**
 * Render scam analysis results
 */
function renderScamResults(results, container) {
    let html = '';

    results.forEach(result => {
        const scoreColor = result.level === 'dangerous' ? 'var(--accent-red)'
            : result.level === 'suspicious' ? 'var(--accent-yellow)'
            : 'var(--accent-green)';

        const levelText = result.level === 'dangerous' ? 'DANGEROUS'
            : result.level === 'suspicious' ? 'SUSPICIOUS'
            : 'LIKELY SAFE';

        const levelIcon = result.level === 'dangerous' ? '🚨'
            : result.level === 'suspicious' ? '⚠️'
            : '✅';

        html += `
            <div class="scam-result-item scam-result-${result.level}">
                <div class="scam-result-header">
                    <span class="scam-result-icon">${levelIcon}</span>
                    <span class="scam-result-level" style="color: ${scoreColor}">${levelText}</span>
                </div>
                <div class="scam-result-score">
                    <div class="score-bar-container">
                        <div class="score-bar" style="width: ${result.score}%; background-color: ${scoreColor}"></div>
                    </div>
                    <span class="score-value">Risk Score: ${result.score}/100</span>
                </div>
                <div class="scam-result-url">${escapeHtml(truncateUrl(result.url, 60))}</div>
        `;

        if (result.factors.length > 0) {
            html += `<div class="scam-result-factors">`;
            result.factors.forEach(factor => {
                const factorIcon = factor.severity === 'critical' ? '🔴'
                    : factor.severity === 'high' ? '🟠'
                    : factor.severity === 'medium' ? '🟡'
                    : '🔵';
                html += `<div class="scam-factor"><span>${factorIcon}</span> ${escapeHtml(factor.text)}</div>`;
            });
            html += `</div>`;
        }

        // Add action buttons
        html += `
            <div class="scam-result-actions">
                <a href="${REPORT_LINKS.ftc}" target="_blank" class="report-btn report-btn-ftc">Report to FTC</a>
                <a href="${REPORT_LINKS.ic3}" target="_blank" class="report-btn report-btn-ic3">Report to FBI</a>
            </div>
        `;

        html += `</div>`;
    });

    container.innerHTML = html;
}

// ============================================
// News Ticker Functions
// ============================================

/**
 * Render breaking news ticker with latest alerts
 */
function renderNewsTicker(newsData) {
    const tickerContent = document.getElementById('news-ticker-content');
    if (!tickerContent) return;

    if (!newsData || !newsData.items || newsData.items.length === 0) {
        tickerContent.textContent = 'No breaking news at this time.';
        return;
    }

    // Get the most recent 10 items, prioritizing alerts
    const tickerItems = [...newsData.items]
        .sort((a, b) => {
            // Prioritize alerts
            if (a.hasAlert && !b.hasAlert) return -1;
            if (!a.hasAlert && b.hasAlert) return 1;
            // Then by date
            return new Date(b.pubDate) - new Date(a.pubDate);
        })
        .slice(0, 10);

    // Build ticker HTML
    const tickerHtml = tickerItems.map(item => {
        const alertBadge = item.hasAlert ? '<span class="ticker-alert">ALERT</span>' : '';
        const source = getSourceBadge(item.source);
        return `
            <span class="ticker-item">
                ${alertBadge}
                <span class="ticker-source">${escapeHtml(source)}</span>
                <a href="${escapeHtml(item.link)}" target="_blank" class="ticker-link">
                    ${escapeHtml(truncate(item.title, 80))}
                </a>
            </span>
        `;
    }).join('<span class="ticker-separator">|</span>');

    tickerContent.innerHTML = tickerHtml;
}

// ============================================
// Featured Cases Functions
// ============================================

/**
 * Render featured fraud cases section
 */
function renderFeaturedCases() {
    const container = document.getElementById('featured-cases-grid');
    if (!container || typeof FEATURED_CASES === 'undefined') return;

    const html = FEATURED_CASES.map(caseData => `
        <div class="featured-case-card" onclick="openCaseModal('${caseData.id}')">
            <div class="case-card-header">
                <span class="case-category">${escapeHtml(caseData.category)}</span>
                <span class="case-status case-status-${caseData.status.toLowerCase().includes('ongoing') ? 'ongoing' : 'closed'}">
                    ${escapeHtml(caseData.status)}
                </span>
            </div>
            <h3 class="case-title">${escapeHtml(caseData.title)}</h3>
            <div class="case-location">
                <span class="case-location-icon">📍</span>
                ${escapeHtml(caseData.location)}
            </div>
            <div class="case-amount">${caseData.amountDisplay}</div>
            <p class="case-description">${escapeHtml(truncate(caseData.description, 120))}</p>
            <div class="case-stats">
                <div class="case-stat">
                    <span class="case-stat-value">${caseData.defendants}+</span>
                    <span class="case-stat-label">Defendants</span>
                </div>
                <div class="case-stat">
                    <span class="case-stat-value">${caseData.convictions}</span>
                    <span class="case-stat-label">Convictions</span>
                </div>
                <div class="case-stat">
                    <span class="case-stat-value">${caseData.year}</span>
                    <span class="case-stat-label">Period</span>
                </div>
            </div>
            <div class="case-card-footer">
                <span class="view-details">View Details</span>
            </div>
        </div>
    `).join('');

    container.innerHTML = html;
}

/**
 * Open detailed modal for a featured case
 */
function openCaseModal(caseId) {
    const caseData = FEATURED_CASES.find(c => c.id === caseId);
    if (!caseData) return;

    // Create modal if it doesn't exist
    let modal = document.getElementById('case-detail-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'case-detail-modal';
        modal.className = 'case-modal-overlay';
        modal.onclick = (e) => { if (e.target === modal) closeCaseModal(); };
        document.body.appendChild(modal);
    }

    // Build timeline HTML
    const timelineHtml = caseData.timeline.map(event => `
        <div class="case-timeline-item">
            <span class="timeline-date">${escapeHtml(event.date)}</span>
            <span class="timeline-event">${escapeHtml(event.event)}</span>
        </div>
    `).join('');

    // Build key facts HTML
    const factsHtml = caseData.keyFacts.map(fact => `
        <li>${escapeHtml(fact)}</li>
    `).join('');

    // Build sources HTML
    const sourcesHtml = caseData.sources.map(source => `
        <a href="${escapeHtml(source.url)}" target="_blank" class="case-source-link">
            ${escapeHtml(source.name)}
        </a>
    `).join('');

    modal.innerHTML = `
        <div class="case-modal-content">
            <button class="modal-close" onclick="closeCaseModal()">&times;</button>

            <div class="case-modal-header">
                <span class="case-category">${escapeHtml(caseData.category)}</span>
                <h2>${escapeHtml(caseData.title)}</h2>
                <div class="case-modal-meta">
                    <span class="case-location"><span>📍</span> ${escapeHtml(caseData.location)}</span>
                    <span class="case-amount-large">${caseData.amountDisplay}</span>
                </div>
            </div>

            <div class="case-modal-body">
                <div class="case-modal-section">
                    <h4>Overview</h4>
                    <p>${escapeHtml(caseData.description)}</p>
                </div>

                <div class="case-modal-section">
                    <h4>Key Facts</h4>
                    <ul class="case-facts-list">
                        ${factsHtml}
                    </ul>
                </div>

                <div class="case-modal-section">
                    <h4>Timeline</h4>
                    <div class="case-timeline">
                        ${timelineHtml}
                    </div>
                </div>

                <div class="case-modal-stats">
                    <div class="modal-stat">
                        <span class="modal-stat-value">${caseData.defendants}+</span>
                        <span class="modal-stat-label">Defendants Charged</span>
                    </div>
                    <div class="modal-stat">
                        <span class="modal-stat-value">${caseData.convictions}</span>
                        <span class="modal-stat-label">Convictions</span>
                    </div>
                    <div class="modal-stat">
                        <span class="modal-stat-value">${caseData.amountDisplay}</span>
                        <span class="modal-stat-label">Total Fraud</span>
                    </div>
                </div>

                <div class="case-modal-section">
                    <h4>Official Sources</h4>
                    <div class="case-sources">
                        ${sourcesHtml}
                    </div>
                </div>

                <div class="case-modal-actions">
                    <a href="${REPORT_LINKS.ftc}" target="_blank" class="report-btn report-btn-ftc">Report Similar Fraud</a>
                    <a href="${REPORT_LINKS.ic3}" target="_blank" class="report-btn report-btn-ic3">Report to FBI IC3</a>
                </div>
            </div>
        </div>
    `;

    modal.classList.add('active');
}

/**
 * Close case detail modal
 */
function closeCaseModal() {
    const modal = document.getElementById('case-detail-modal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// ============================================
// Location Detection Functions
// ============================================

/**
 * Initialize location detection on page load
 */
function initLocationDetection() {
    // Check if user has already made a choice
    const locationPreference = localStorage.getItem('fraudMonitor_locationPref');

    if (locationPreference === 'allowed') {
        // User previously allowed, try to get location
        detectUserLocation();
    } else if (locationPreference === 'denied') {
        // User denied, use IP fallback silently
        fallbackToIPGeolocation();
    } else {
        // First visit, show consent modal
        showLocationConsentModal();
    }
}

/**
 * Show location consent modal
 */
function showLocationConsentModal() {
    const modal = document.getElementById('location-consent-modal');
    if (modal) {
        modal.classList.add('active');
    }
}

/**
 * Handle user consent choice
 */
function handleLocationConsent(choice) {
    const modal = document.getElementById('location-consent-modal');
    if (modal) {
        modal.classList.remove('active');
    }

    if (choice === 'allow') {
        localStorage.setItem('fraudMonitor_locationPref', 'allowed');
        detectUserLocation();
    } else if (choice === 'deny') {
        localStorage.setItem('fraudMonitor_locationPref', 'denied');
        fallbackToIPGeolocation();
    } else {
        // Skip - use default US center view
        localStorage.setItem('fraudMonitor_locationPref', 'skipped');
    }
}

/**
 * Detect user location using browser geolocation
 */
async function detectUserLocation() {
    if (!navigator.geolocation) {
        fallbackToIPGeolocation();
        return;
    }

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const { latitude, longitude } = position.coords;
            userLocation.coords = [latitude, longitude];
            userLocation.detected = true;

            // Reverse geocode to get city/state
            await reverseGeocode(latitude, longitude);

            // Focus map and show nearby alerts
            focusMapOnLocation(latitude, longitude);
            renderNearYouSection();
        },
        (error) => {
            console.log('Geolocation denied or failed, using IP fallback');
            fallbackToIPGeolocation();
        },
        { timeout: 10000, maximumAge: 300000 }
    );
}

/**
 * Fallback to IP-based geolocation
 */
async function fallbackToIPGeolocation() {
    try {
        const response = await fetch(GEOLOCATION_API);
        const data = await response.json();

        if (data.latitude && data.longitude) {
            userLocation.coords = [data.latitude, data.longitude];
            userLocation.city = data.city;
            userLocation.state = data.region;
            userLocation.stateCode = data.region_code;
            userLocation.detected = true;

            focusMapOnLocation(data.latitude, data.longitude);
            renderNearYouSection();
        }
    } catch (error) {
        console.error('IP geolocation failed:', error);
    }
}

/**
 * Reverse geocode coordinates to get city/state
 */
async function reverseGeocode(lat, lng) {
    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`
        );
        const data = await response.json();

        if (data.address) {
            userLocation.city = data.address.city || data.address.town || data.address.village;
            userLocation.state = data.address.state;
            userLocation.stateCode = getStateCodeFromStateName(data.address.state);
        }
    } catch (error) {
        console.error('Reverse geocoding failed:', error);
    }
}

/**
 * Get state code from state name
 */
function getStateCodeFromStateName(stateName) {
    if (!stateName) return null;
    const lowerName = stateName.toLowerCase();
    for (const [code, name] of Object.entries(US_STATES)) {
        if (name.toLowerCase() === lowerName) {
            return code;
        }
    }
    return null;
}

/**
 * Focus map on detected location
 */
function focusMapOnLocation(lat, lng) {
    if (fraudMap) {
        fraudMap.flyTo([lat, lng], 7, { duration: 1.5 });
    }
}

/**
 * Render "Near You" section in sidebar
 */
function renderNearYouSection() {
    const container = document.getElementById('near-you-section');
    if (!container || !userLocation.detected) return;

    const locationName = userLocation.city
        ? `${userLocation.city}, ${userLocation.stateCode || userLocation.state}`
        : userLocation.state || 'Your Area';

    // Filter news items for user's state
    const nearbyNews = mapState.allNewsItems.filter(item => {
        if (!userLocation.stateCode) return false;
        const text = `${item.title} ${item.description || ''}`.toLowerCase();
        const stateName = US_STATES[userLocation.stateCode]?.toLowerCase();
        return text.includes(stateName) || text.includes(userLocation.stateCode.toLowerCase());
    });

    const alertCount = nearbyNews.filter(item => item.hasAlert).length;

    let html = `
        <div class="near-you-header">
            <div class="near-you-location">
                <span class="near-you-icon">📍</span>
                <span class="near-you-name">${escapeHtml(locationName)}</span>
            </div>
            <span class="near-you-count">${nearbyNews.length} alerts</span>
        </div>
    `;

    if (nearbyNews.length > 0) {
        html += `<div class="near-you-list">`;
        nearbyNews.slice(0, 5).forEach(item => {
            html += `
                <div class="near-you-item ${item.hasAlert ? 'alert-item' : ''}">
                    <a href="${escapeHtml(item.link)}" target="_blank" class="near-you-title">
                        ${item.hasAlert ? '<span class="alert-badge">!</span>' : ''}
                        ${escapeHtml(truncate(item.title, 70))}
                    </a>
                    <div class="near-you-meta">
                        <span class="news-source-badge">${escapeHtml(getSourceBadge(item.source))}</span>
                        <span class="news-relative-time">${formatRelativeTime(item.pubDate)}</span>
                    </div>
                </div>
            `;
        });
        html += `</div>`;

        if (nearbyNews.length > 5) {
            html += `<div class="near-you-more">${nearbyNews.length - 5} more alerts in your area</div>`;
        }
    } else {
        html += `<div class="near-you-empty">No recent fraud alerts in your area. Stay vigilant!</div>`;
    }

    container.innerHTML = html;
    container.classList.add('active');
}

// ============================================
// Primary Map Initialization
// ============================================

function initPrimaryFraudMap(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Clean up existing map
    if (fraudMap) {
        fraudMap.remove();
        fraudMap = null;
    }

    // Initialize Leaflet map
    fraudMap = L.map(containerId, {
        center: [39.8283, -98.5795],  // Center of USA
        zoom: 4,
        minZoom: 3,
        maxZoom: 12
    });

    // Add tile layer (dark theme)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
        maxZoom: 19
    }).addTo(fraudMap);

    // Initialize layer groups for each category
    Object.keys(FRAUD_CATEGORIES).forEach(category => {
        mapState.markerLayers[category] = L.layerGroup().addTo(fraudMap);
    });
}

// ============================================
// Map Marker Rendering
// ============================================

function renderFraudMapMarkers(newsData) {
    const items = newsData?.items || [];
    mapState.allNewsItems = items;

    // Calculate date range for timeline
    if (items.length > 0) {
        const dates = items.map(item => new Date(item.pubDate).getTime()).filter(d => !isNaN(d));
        if (dates.length > 0) {
            mapState.dateRange.min = Math.min(...dates);
            mapState.dateRange.max = Math.max(...dates);
        }
    }

    // Render markers for each active category
    mapState.activeCategories.forEach(category => {
        renderMarkersForCategory(items, category);
    });

    // Update stats
    updateMapStats();
}

function renderMarkersForCategory(newsItems, category) {
    const layer = mapState.markerLayers[category];
    if (!layer) return;

    layer.clearLayers();

    // Filter items by category
    const categoryItems = newsItems.filter(item => item.category === category);

    // Process for location extraction
    const locationData = processNewsForMap(categoryItems);

    // Create markers
    locationData.forEach((data) => {
        const marker = createCategoryMarker(data, category);
        layer.addLayer(marker);
    });
}

function processNewsForMap(newsItems) {
    const locationMap = new Map();

    newsItems.forEach(item => {
        const searchText = `${item.title} ${item.description || ''}`;
        const location = extractLocationFromText(searchText);

        if (location) {
            const key = `${location.coords[0]},${location.coords[1]}`;
            if (!locationMap.has(key)) {
                locationMap.set(key, {
                    location,
                    news: [],
                    alertCount: 0
                });
            }
            const entry = locationMap.get(key);
            entry.news.push({
                ...item,
                fraudAmount: extractFraudAmount(searchText)
            });
            if (item.hasAlert) entry.alertCount++;
        }
    });

    return locationMap;
}

function createCategoryMarker(data, category) {
    const { location, news, alertCount } = data;
    const color = FRAUD_CATEGORIES[category]?.color || '#58a6ff';
    const size = getMarkerSize(news.length);

    // Determine region and shape
    const stateCode = location.code || getStateCodeFromCoords(location.coords);
    const region = stateCode ? getRegionForState(stateCode) : 'general';
    const regionConfig = REGION_SYMBOLS[region] || REGION_SYMBOLS.general;

    // Calculate total fraud amount for this location
    const totalAmount = news.reduce((sum, item) => {
        const amount = parseMoneyAmount(item.fraudAmount);
        return sum + amount;
    }, 0);

    // Check if this is an alert/high-priority
    const isAlert = alertCount > 0 || category === 'alerts';
    const isHighValue = totalAmount > 1000000; // > $1M

    // Create custom divIcon with regional shape
    const iconHtml = createMarkerIconHtml(regionConfig, category, isAlert, isHighValue, totalAmount);

    const icon = L.divIcon({
        html: iconHtml,
        className: '', // Use our custom classes
        iconSize: [36, 36],
        iconAnchor: [18, 18]
    });

    const marker = L.marker(location.coords, { icon });

    // Store data for hover panel
    marker.markerData = { ...data, region, totalAmount, stateCode, category };

    // Add hover events (show panel on mouseover)
    marker.on('mouseover', (e) => showHoverPanel(e, marker.markerData));
    marker.on('mouseout', hideHoverPanel);

    // Click still opens detail popup (optional - can remove if pure hover is preferred)
    marker.on('click', () => openMarkerDetail(marker.markerData));

    return marker;
}

/**
 * Create marker icon HTML with regional shape
 */
function createMarkerIconHtml(regionConfig, category, isAlert, isHighValue, totalAmount) {
    const alertClass = isAlert ? 'alert-flash' : '';
    const highValueClass = isHighValue ? 'high-value' : '';
    const shape = regionConfig.shape;

    let moneyBadge = '';
    if (totalAmount > 0) {
        moneyBadge = `<span class="marker-money-badge">${formatCompactMoney(totalAmount)}</span>`;
    }

    return `
        <div class="fraud-marker cat-${category} ${alertClass} ${highValueClass}">
            <div class="marker-shape ${shape}"></div>
            ${moneyBadge}
        </div>
    `;
}

/**
 * Get state code from coordinates (reverse lookup)
 */
function getStateCodeFromCoords(coords) {
    if (!coords || coords.length < 2) return null;

    // Find closest state by coordinates
    let closestState = null;
    let minDistance = Infinity;

    for (const [code, stateCoords] of Object.entries(US_STATE_COORDS)) {
        const distance = Math.sqrt(
            Math.pow(coords[0] - stateCoords[0], 2) +
            Math.pow(coords[1] - stateCoords[1], 2)
        );
        if (distance < minDistance) {
            minDistance = distance;
            closestState = code;
        }
    }

    return closestState;
}

/**
 * Parse money amount from string
 */
function parseMoneyAmount(amountStr) {
    if (!amountStr) return 0;

    const cleanStr = amountStr.replace(/[,$]/g, '').toLowerCase();
    const match = cleanStr.match(/([\d.]+)\s*(million|billion|thousand|m|b|k)?/i);

    if (!match) return 0;

    let value = parseFloat(match[1]);
    const multiplier = match[2]?.toLowerCase();

    if (multiplier === 'billion' || multiplier === 'b') {
        value *= 1000000000;
    } else if (multiplier === 'million' || multiplier === 'm') {
        value *= 1000000;
    } else if (multiplier === 'thousand' || multiplier === 'k') {
        value *= 1000;
    }

    return value;
}

/**
 * Format money amount compactly (e.g., $1.2M)
 */
function formatCompactMoney(amount) {
    if (amount >= 1e9) {
        return `$${(amount / 1e9).toFixed(1)}B`;
    } else if (amount >= 1e6) {
        return `$${(amount / 1e6).toFixed(1)}M`;
    } else if (amount >= 1e3) {
        return `$${(amount / 1e3).toFixed(0)}K`;
    }
    return `$${amount.toFixed(0)}`;
}

function createFraudMapPopup(locationData, category) {
    const { location, news, alertCount } = locationData;

    // Group news by category
    const byCategory = {};
    news.forEach(item => {
        const cat = item.category || category;
        if (!byCategory[cat]) byCategory[cat] = [];
        byCategory[cat].push(item);
    });

    let html = `
        <div class="map-popup">
            <div class="map-popup-header">
                <strong>${escapeHtml(location.name)}</strong>
                <span class="map-popup-count">${news.length} report${news.length > 1 ? 's' : ''}</span>
            </div>
            <div class="map-popup-categories">
    `;

    // Category badges
    Object.entries(byCategory).forEach(([cat, items]) => {
        html += `<span class="category-badge cat-${cat}">${FRAUD_CATEGORIES[cat]?.name || cat}: ${items.length}</span>`;
    });

    html += `</div><div class="map-popup-news">`;

    // News items
    news.slice(0, 5).forEach(item => {
        const alertClass = item.hasAlert ? 'map-news-alert' : '';
        html += `
            <div class="map-news-item ${alertClass}">
                <a href="${escapeHtml(item.link)}" target="_blank" class="map-news-title">
                    ${item.hasAlert ? '<span class="map-alert-badge">!</span>' : ''}
                    ${escapeHtml(truncate(item.title, 80))}
                </a>
                <div class="map-news-meta">
                    <span class="map-news-source">${escapeHtml(item.source)}</span>
                    <span class="map-news-date">${formatDate(item.pubDate)}</span>
                    ${item.fraudAmount ? `<span class="map-fraud-amount">${escapeHtml(item.fraudAmount)}</span>` : ''}
                </div>
            </div>
        `;
    });

    if (news.length > 5) {
        html += `<div class="map-news-more">+${news.length - 5} more reports</div>`;
    }

    html += `</div></div>`;
    return html;
}

function getMarkerSize(totalCount) {
    if (totalCount >= 5) return 14;
    if (totalCount >= 3) return 11;
    return 8;
}

// ============================================
// Hover Panel Functions
// ============================================

/**
 * Create and show hover panel on marker mouseover
 */
function showHoverPanel(e, markerData) {
    const { location, news, region, totalAmount, category } = markerData;
    const regionConfig = REGION_SYMBOLS[region] || REGION_SYMBOLS.general;

    // Create panel if it doesn't exist
    if (!mapState.hoverPanel) {
        const panel = document.createElement('div');
        panel.className = 'fraud-hover-panel';
        panel.id = 'fraud-hover-panel';
        document.body.appendChild(panel);
        mapState.hoverPanel = panel;
    }

    const panel = mapState.hoverPanel;

    // Build hover panel content
    let html = `
        <div class="hover-panel-header">
            <div class="hover-panel-location">${escapeHtml(location.name)}</div>
            <span class="hover-panel-region">${regionConfig.symbol} ${regionConfig.name}</span>
        </div>
    `;

    // Show money amount if available
    if (totalAmount > 0) {
        html += `
            <div class="hover-panel-money">
                <span class="hover-panel-money-icon">💰</span>
                <div>
                    <div class="hover-panel-money-amount">${formatCompactMoney(totalAmount)}</div>
                    <div class="hover-panel-money-label">Fraud Amount</div>
                </div>
            </div>
        `;
    }

    // News items
    html += `<div class="hover-panel-news">`;
    news.slice(0, 3).forEach(item => {
        const catConfig = FRAUD_CATEGORIES[item.category] || FRAUD_CATEGORIES[category];
        html += `
            <div class="hover-panel-news-item">
                <div class="hover-panel-news-title">${escapeHtml(truncate(item.title, 60))}</div>
                <div class="hover-panel-news-meta">
                    <span class="hover-panel-news-source">${escapeHtml(item.source)}</span>
                    <span class="hover-panel-news-category cat-${item.category || category}">
                        ${catConfig?.name || 'General'}
                    </span>
                </div>
            </div>
        `;
    });
    html += `</div>`;

    if (news.length > 3) {
        html += `<div class="hover-panel-count">+${news.length - 3} more reports</div>`;
    }

    // Add Report Fraud buttons
    html += `
        <div class="hover-panel-actions">
            <a href="${REPORT_LINKS.ftc}" target="_blank" class="report-btn report-btn-ftc">
                Report to FTC
            </a>
            <a href="${REPORT_LINKS.ic3}" target="_blank" class="report-btn report-btn-ic3">
                Report to FBI IC3
            </a>
        </div>
    `;

    panel.innerHTML = html;

    // Position panel near the marker
    const mapContainer = document.getElementById('fraud-map-primary');
    const mapRect = mapContainer?.getBoundingClientRect() || { left: 0, top: 0 };

    // Get the pixel position from Leaflet
    const point = fraudMap.latLngToContainerPoint(e.latlng);
    const panelX = mapRect.left + point.x + 20;
    const panelY = mapRect.top + point.y - 100;

    // Adjust if panel would go off screen
    const windowWidth = window.innerWidth;
    const panelWidth = 350;

    if (panelX + panelWidth > windowWidth - 20) {
        panel.style.left = `${mapRect.left + point.x - panelWidth - 20}px`;
    } else {
        panel.style.left = `${panelX}px`;
    }

    panel.style.top = `${Math.max(80, panelY)}px`;
    panel.classList.add('visible');
}

/**
 * Hide hover panel on mouseout
 */
function hideHoverPanel() {
    if (mapState.hoverPanel) {
        mapState.hoverPanel.classList.remove('visible');
    }
}

/**
 * Open detailed popup on click (optional enhancement)
 */
function openMarkerDetail(markerData) {
    const { location, news, totalAmount, category } = markerData;

    // For now, just fly to and zoom on the location
    if (fraudMap) {
        fraudMap.flyTo(location.coords, 8, { duration: 0.5 });
    }
}

// ============================================
// Floating Fraud Money Summary
// ============================================

/**
 * Create and render the floating fraud money summary display
 */
function renderFraudMoneySummary() {
    // Remove existing summary if present
    const existing = document.getElementById('fraud-money-summary');
    if (existing) existing.remove();

    // Calculate total fraud amount from all visible markers
    let totalAmount = 0;
    let locationCount = 0;
    let reportCount = mapState.allNewsItems.length;

    mapState.activeCategories.forEach(category => {
        const layer = mapState.markerLayers[category];
        if (layer) {
            layer.eachLayer(marker => {
                if (marker.markerData) {
                    totalAmount += marker.markerData.totalAmount || 0;
                    locationCount++;
                }
            });
        }
    });

    // Store in state
    mapState.totalFraudAmount = totalAmount;
    mapState.locationCount = locationCount;

    // Create summary element
    const summary = document.createElement('div');
    summary.className = 'fraud-money-summary';
    summary.id = 'fraud-money-summary';

    summary.innerHTML = `
        <div class="fraud-money-summary-header">
            <span class="fraud-money-summary-icon">💸</span>
            <span class="fraud-money-summary-title">Fraud Impact</span>
        </div>
        <div class="fraud-money-summary-total">${formatCompactMoney(totalAmount)}</div>
        <div class="fraud-money-summary-stats">
            <div class="fraud-money-stat">
                <div class="fraud-money-stat-value">${locationCount}</div>
                <div class="fraud-money-stat-label">Locations</div>
            </div>
            <div class="fraud-money-stat">
                <div class="fraud-money-stat-value">${reportCount}</div>
                <div class="fraud-money-stat-label">Reports</div>
            </div>
        </div>
    `;

    document.body.appendChild(summary);
}

/**
 * Update the legend with regional symbols
 */
function updateLegendWithRegions() {
    const legend = document.querySelector('.map-legend');
    if (!legend) return;

    // Check if region legend already exists
    if (legend.querySelector('.region-legend')) return;

    // Add regional symbols to legend
    const regionLegend = document.createElement('div');
    regionLegend.className = 'region-legend';

    Object.entries(REGION_SYMBOLS).forEach(([region, config]) => {
        if (region === 'general') return;
        regionLegend.innerHTML += `
            <div class="region-legend-item">
                <span class="region-symbol ${region}">${config.symbol}</span>
                <span>${config.name}</span>
            </div>
        `;
    });

    legend.appendChild(regionLegend);
}

function updateMapStats() {
    let totalLocations = 0;
    let totalNews = mapState.allNewsItems.length;

    mapState.activeCategories.forEach(category => {
        const layer = mapState.markerLayers[category];
        if (layer) {
            totalLocations += layer.getLayers().length;
        }
    });

    const markerCountEl = document.getElementById('marker-count');
    const newsCountEl = document.getElementById('news-count');

    if (markerCountEl) markerCountEl.textContent = `${totalLocations} locations`;
    if (newsCountEl) newsCountEl.textContent = `${totalNews} reports`;

    // Update the floating money summary - REMOVED (blocking map view)
    // renderFraudMoneySummary();

    // Add regional symbols to legend (first time only)
    updateLegendWithRegions();
}

// ============================================
// State Choropleth Visualization (NEW)
// ============================================

/**
 * Main function to refresh map visualization based on current view/metric/industry
 * Called by map controls when view/metric/industry changes
 */
async function refreshMapVisualization() {
    if (!cachedNewsData || !cachedNewsData.items) {
        console.warn('No cached news data available for visualization');
        return;
    }

    const newsItems = cachedNewsData.items;

    // Step 1: Classify articles by industry and fraud type
    const classifiedArticles = classifyArticles(newsItems);

    // Step 2: Aggregate by state
    stateAggregatedData = getStateAggregatedData(classifiedArticles);

    // Step 3: Get current view state from map controls
    const mapControlState = getCurrentMapState();

    // Step 4: Render based on current view
    if (mapControlState.view === 'location') {
        await renderLocationChoropleth(stateAggregatedData, mapControlState.metric, mapControlState.industries);
    } else {
        await renderIndustryChoropleth(stateAggregatedData, mapControlState.industries, mapControlState.metric);
    }

    // Update legend
    updateChoroplethLegend(mapControlState.metric, mapControlState.view);
}

/**
 * Render location view (states colored by selected metric)
 */
async function renderLocationChoropleth(stateData, metric, industries) {
    if (!fraudMap) return;

    // Remove existing choropleth layer
    if (choroplethLayer) {
        fraudMap.removeLayer(choroplethLayer);
    }

    // Hide marker layers when in choropleth mode
    Object.values(mapState.markerLayers).forEach(layer => {
        fraudMap.removeLayer(layer);
    });

    try {
        // Fetch GeoJSON
        const geoJsonData = await fetchUSStatesGeoJSON();

        // Create the choropleth layer
        choroplethLayer = L.geoJson(geoJsonData, {
            style: feature => getStateChoroplethStyle(feature, stateData, metric),
            onEachFeature: (feature, layer) => {
                const stateCode = getStateCodeFromName(feature.properties.name);
                const data = stateData[stateCode];

                // Store data on the layer
                layer.stateData = data;
                layer.stateCode = stateCode;

                // Add interactions
                layer.on({
                    mouseover: highlightState,
                    mouseout: resetStateHighlight,
                    click: onStateClick
                });
            }
        }).addTo(fraudMap);

    } catch (error) {
        console.error('Failed to render choropleth:', error);
    }
}

/**
 * Render industry view (states colored by fraud amount in selected industry)
 */
async function renderIndustryChoropleth(stateData, industries, metric) {
    // For now, use first selected industry
    const primaryIndustry = industries.includes('all') ? null : industries[0];

    if (primaryIndustry) {
        // Filter state data to show only selected industry
        const filteredData = filterStateDataByIndustry(stateData, primaryIndustry);
        await renderLocationChoropleth(filteredData, metric, industries);
    } else {
        // Show all industries
        await renderLocationChoropleth(stateData, metric, industries);
    }
}

/**
 * Get style for a state feature based on metric value
 */
function getStateChoroplethStyle(feature, stateData, metric) {
    const stateCode = getStateCodeFromName(feature.properties.name);
    const data = stateData[stateCode];

    if (!data || data.caseCount === 0) {
        return {
            fillColor: '#30363d',
            weight: 1,
            opacity: 1,
            color: '#484f58',
            fillOpacity: 0.3
        };
    }

    let value;
    switch (metric) {
        case 'amount':
            value = data.totalAmount;
            break;
        case 'cases':
            value = data.caseCount;
            break;
        case 'per-capita':
            value = data.perCapita;
            break;
        case 'trend':
            value = data.trend;
            break;
        default:
            value = data.totalAmount;
    }

    const color = getColorForMetricValue(value, metric);

    return {
        fillColor: color,
        weight: 1,
        opacity: 1,
        color: '#484f58',
        fillOpacity: 0.7
    };
}

/**
 * Get color for a metric value
 */
function getColorForMetricValue(value, metric) {
    // Define thresholds for each metric
    const scales = {
        amount: [0, 100000, 500000, 1000000, 5000000, 10000000, 50000000],
        cases: [0, 1, 5, 10, 20, 50, 100],
        'per-capita': [0, 1, 10, 50, 100, 200, 500],
        trend: [-50, -20, -10, 0, 10, 20, 50]
    };

    const colors = ['#FFEDA0', '#FED976', '#FEB24C', '#FD8D3C', '#FC4E2A', '#E31A1C', '#BD0026', '#800026'];
    const thresholds = scales[metric] || scales.amount;

    for (let i = thresholds.length - 1; i >= 0; i--) {
        if (value >= thresholds[i]) {
            return colors[i];
        }
    }

    return colors[0];
}

/**
 * Highlight state on mouseover
 */
function highlightState(e) {
    const layer = e.target;
    layer.setStyle({
        weight: 3,
        color: '#58a6ff',
        fillOpacity: 0.9
    });

    if (!L.Browser.ie && !L.Browser.opera && !L.Browser.edge) {
        layer.bringToFront();
    }

    // Show quick stats tooltip
    showStateTooltip(e, layer.stateData);
}

/**
 * Reset state highlight on mouseout
 */
function resetStateHighlight(e) {
    if (choroplethLayer) {
        choroplethLayer.resetStyle(e.target);
    }
    hideStateTooltip();
}

/**
 * Handle state click
 */
function onStateClick(e) {
    const layer = e.target;
    const stateCode = layer.stateCode;
    const stateData = layer.stateData;

    console.log('=== STATE CLICK DEBUG ===');
    console.log('Click event triggered');
    console.log('State code:', stateCode);
    console.log('State data:', stateData);
    console.log('Has articles:', stateData?.articles?.length);

    if (!stateData) {
        console.error('ERROR: No state data found!');
        alert('Error: No state data found. Check console for details.');
        return;
    }

    console.log(`State clicked: ${stateData.name}`);

    // Open state news panel with all fraud news for this state
    openStateNewsPanel(stateData);
}

/**
 * Show tooltip with state quick stats
 */
function showStateTooltip(e, stateData) {
    if (!stateData) return;

    const mapControlState = getCurrentMapState();
    let valueText = '';

    switch (mapControlState.metric) {
        case 'amount':
            valueText = `Total: ${formatCurrency(stateData.totalAmount)}`;
            break;
        case 'cases':
            valueText = `Cases: ${stateData.caseCount}`;
            break;
        case 'per-capita':
            valueText = `Per Capita: $${Math.round(stateData.perCapita)}`;
            break;
        case 'trend':
            valueText = `Trend: ${stateData.trend >= 0 ? '+' : ''}${stateData.trend}%`;
            break;
    }

    // Create tooltip (reuse hover panel if exists)
    if (!mapState.hoverPanel) {
        mapState.hoverPanel = document.createElement('div');
        mapState.hoverPanel.className = 'state-hover-panel';
        document.body.appendChild(mapState.hoverPanel);
    }

    // Build news list HTML (show up to 10 recent articles)
    const recentArticles = stateData.articles.slice(0, 10);
    let newsListHTML = '';

    if (recentArticles.length > 0) {
        newsListHTML = `
            <div class="hover-news-list">
                ${recentArticles.map(article => {
                    const sourceIcon = getCategoryIcon(article.category || 'general');
                    const amount = article.amount ? formatCurrency(article.amount) : '';
                    const timeAgo = getTimeAgo(new Date(article.pubDate));

                    return `
                        <div class="hover-news-item">
                            <div class="hover-news-header">
                                <span class="hover-source-icon">${sourceIcon}</span>
                                <span class="hover-source-name">${article.source?.name || 'Unknown'}</span>
                                <span class="hover-time">${timeAgo}</span>
                            </div>
                            <div class="hover-news-title">${article.title}</div>
                            ${amount ? `<div class="hover-news-amount">${amount}</div>` : ''}
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    } else {
        newsListHTML = '<p class="hover-no-news">No fraud reports for this state</p>';
    }

    mapState.hoverPanel.innerHTML = `
        <div class="state-hover-content">
            <div class="hover-state-header">
                <h4>${stateData.name}</h4>
                <p class="hover-metric">${valueText}</p>
            </div>
            ${newsListHTML}
        </div>
    `;

    mapState.hoverPanel.style.display = 'block';

    // Position tooltip with smart positioning to avoid going off-screen
    const tooltipWidth = 400;
    const tooltipHeight = 500;
    const pageX = e.originalEvent.pageX;
    const pageY = e.originalEvent.pageY;
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;

    let left = pageX + 10;
    let top = pageY + 10;

    // Adjust if tooltip would go off right edge
    if (left + tooltipWidth > windowWidth) {
        left = pageX - tooltipWidth - 10;
    }

    // Adjust if tooltip would go off bottom edge
    if (top + tooltipHeight > windowHeight) {
        top = windowHeight - tooltipHeight - 10;
    }

    mapState.hoverPanel.style.left = left + 'px';
    mapState.hoverPanel.style.top = top + 'px';
}

/**
 * Hide state tooltip
 */
function hideStateTooltip() {
    if (mapState.hoverPanel) {
        mapState.hoverPanel.style.display = 'none';
    }
}

/**
 * Open state news panel with all fraud news for the clicked state
 */
function openStateNewsPanel(stateData) {
    console.log('=== OPEN PANEL DEBUG ===');
    console.log('openStateNewsPanel called');
    console.log('State data:', stateData);

    if (!stateData) {
        console.error('No state data provided to openStateNewsPanel');
        return;
    }

    const panel = document.getElementById('state-news-panel');
    const overlay = document.getElementById('state-news-overlay');
    const titleEl = document.getElementById('state-news-title');
    const subtitleEl = document.getElementById('state-news-subtitle');
    const bodyEl = document.getElementById('state-news-body');

    console.log('Panel element:', panel);
    console.log('Overlay element:', overlay);

    // Set title and subtitle
    titleEl.textContent = `${stateData.name} Fraud News`;

    const mapControlState = getCurrentMapState();
    let metricText = '';
    switch (mapControlState.metric) {
        case 'amount':
            metricText = `Total Losses: ${formatCurrency(stateData.totalAmount)}`;
            break;
        case 'cases':
            metricText = `Total Cases: ${stateData.caseCount}`;
            break;
        case 'per-capita':
            metricText = `Per Capita: $${Math.round(stateData.perCapita)}`;
            break;
        case 'trend':
            metricText = `Trend: ${stateData.trend >= 0 ? '+' : ''}${stateData.trend}%`;
            break;
    }
    subtitleEl.textContent = `${metricText} • ${stateData.articles.length} articles`;

    // Build news articles HTML
    if (stateData.articles.length === 0) {
        bodyEl.innerHTML = `
            <div class="state-news-empty">
                <p>No fraud reports found for ${stateData.name}</p>
                <p class="empty-hint">This could mean either no fraud has been reported, or the data has not been collected yet.</p>
            </div>
        `;
    } else {
        // Sort articles by date (newest first)
        const sortedArticles = [...stateData.articles].sort((a, b) =>
            new Date(b.pubDate) - new Date(a.pubDate)
        );

        const articlesHTML = sortedArticles.map(article => {
            const sourceIcon = getCategoryIcon(article.category || 'general');
            const amount = article.amount ? formatCurrency(article.amount) : '';
            const timeAgo = getTimeAgo(new Date(article.pubDate));
            const industries = article.industries?.slice(0, 3).map(ind =>
                FRAUD_INDUSTRIES[ind.industry]?.name || ind.industry
            ).join(', ') || 'General';

            return `
                <article class="state-news-article">
                    <div class="article-meta">
                        <span class="article-icon">${sourceIcon}</span>
                        <span class="article-source">${article.source?.name || 'Unknown Source'}</span>
                        <span class="article-time">${timeAgo}</span>
                    </div>
                    <h3 class="article-title">
                        <a href="${article.link}" target="_blank" rel="noopener noreferrer">
                            ${article.title}
                        </a>
                    </h3>
                    <p class="article-description">${article.description || ''}</p>
                    <div class="article-details">
                        ${amount ? `<span class="article-amount">${amount}</span>` : ''}
                        <span class="article-industries">${industries}</span>
                    </div>
                </article>
            `;
        }).join('');

        bodyEl.innerHTML = articlesHTML;
    }

    // Show overlay and panel with animation
    overlay.style.display = 'block';
    panel.style.display = 'flex';
    setTimeout(() => {
        overlay.classList.add('active');
        panel.classList.add('active');
    }, 10);
}

/**
 * Close state news panel
 */
function closeStateNewsPanel() {
    const panel = document.getElementById('state-news-panel');
    const overlay = document.getElementById('state-news-overlay');

    panel.classList.remove('active');
    overlay.classList.remove('active');

    setTimeout(() => {
        panel.style.display = 'none';
        overlay.style.display = 'none';
    }, 300);
}

/**
 * Update legend for choropleth view
 */
function updateChoroplethLegend(metric, view) {
    // TODO: Update legend to show metric scale
    console.log(`Legend update: ${metric} in ${view} view`);
}

/**
 * Helper: Get state code from state name
 */
function getStateCodeFromName(stateName) {
    for (const [code, name] of Object.entries(US_STATES)) {
        if (name.toLowerCase() === stateName.toLowerCase()) {
            return code;
        }
    }
    return null;
}

// ============================================
// Category Filter Controls
// ============================================

function initCategoryFilters() {
    document.querySelectorAll('.category-filters input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const category = e.target.dataset.category;
            toggleCategory(category, e.target.checked);
        });
    });
}

function toggleCategory(category, enabled) {
    const layer = mapState.markerLayers[category];
    if (!layer) return;

    if (enabled) {
        mapState.activeCategories.add(category);
        fraudMap.addLayer(layer);
    } else {
        mapState.activeCategories.delete(category);
        fraudMap.removeLayer(layer);
    }

    updateMapStats();
}

// ============================================
// Timeline Controls & Animation
// ============================================

function initTimelineControls() {
    const slider = document.getElementById('timeline-slider');
    const playBtn = document.getElementById('play-timeline');
    const dateDisplay = document.getElementById('timeline-date');

    if (!slider || !playBtn || !dateDisplay) return;

    const { min, max } = mapState.dateRange;
    if (!min || !max) {
        dateDisplay.textContent = 'No data';
        return;
    }

    // Reset slider to full
    slider.value = 100;
    mapState.timelinePosition = 100;
    dateDisplay.textContent = 'All Time';

    // Slider input handler
    slider.addEventListener('input', (e) => {
        mapState.timelinePosition = parseInt(e.target.value);
        updateMapForTimeline();
    });

    // Play/Pause button handler
    playBtn.addEventListener('click', () => {
        mapState.isPlaying = !mapState.isPlaying;
        playBtn.textContent = mapState.isPlaying ? 'Pause' : 'Play';
        playBtn.classList.toggle('playing', mapState.isPlaying);

        if (mapState.isPlaying) {
            // Reset to start if at end
            if (mapState.timelinePosition >= 100) {
                mapState.timelinePosition = 0;
                slider.value = 0;
            }
            startTimelineAnimation();
        } else {
            stopTimelineAnimation();
        }
    });
}

function startTimelineAnimation() {
    const slider = document.getElementById('timeline-slider');
    const playBtn = document.getElementById('play-timeline');
    const animationSpeed = 100; // ms per frame

    function animate() {
        if (!mapState.isPlaying) return;

        mapState.timelinePosition += 1;

        if (mapState.timelinePosition > 100) {
            mapState.timelinePosition = 100;
            mapState.isPlaying = false;
            if (playBtn) {
                playBtn.textContent = 'Play';
                playBtn.classList.remove('playing');
            }
            updateMapForTimeline();
            return;
        }

        if (slider) slider.value = mapState.timelinePosition;
        updateMapForTimeline();

        mapState.animationId = setTimeout(animate, animationSpeed);
    }

    animate();
}

function stopTimelineAnimation() {
    if (mapState.animationId) {
        clearTimeout(mapState.animationId);
        mapState.animationId = null;
    }
}

function updateMapForTimeline() {
    const { min, max } = mapState.dateRange;
    const dateDisplay = document.getElementById('timeline-date');

    if (!min || !max) return;

    if (mapState.timelinePosition >= 100) {
        // Show all data
        if (dateDisplay) dateDisplay.textContent = 'All Time';
        mapState.activeCategories.forEach(category => {
            renderMarkersForCategory(mapState.allNewsItems, category);
        });
    } else {
        // Calculate cutoff date
        const cutoffTimestamp = min + ((max - min) * mapState.timelinePosition / 100);
        const cutoffDate = new Date(cutoffTimestamp);

        if (dateDisplay) {
            dateDisplay.textContent = cutoffDate.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric'
            });
        }

        // Filter items up to cutoff date
        const filteredItems = mapState.allNewsItems.filter(item => {
            const itemDate = new Date(item.pubDate).getTime();
            return !isNaN(itemDate) && itemDate <= cutoffTimestamp;
        });

        // Re-render markers for active categories
        mapState.activeCategories.forEach(category => {
            renderMarkersForCategory(filteredItems, category);
        });
    }

    updateMapStats();
}

// ============================================
// Sidebar Tab Controls
// ============================================

function initSidebarTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tabName = e.target.dataset.tab;
            switchTab(tabName);
        });
    });
}

function switchTab(tabName) {
    // Update buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    // Update content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content.id === `tab-${tabName}`);
    });
}

// ============================================
// Sidebar News Feed Rendering
// ============================================

function renderSidebarNewsFeed(data) {
    const container = document.getElementById('news-feed');
    if (!container) return;

    if (!data || !data.items) {
        container.innerHTML = renderError('Failed to load news feeds');
        return;
    }

    const { items, alertCount } = data;

    // Last Updated header with timestamp
    const lastUpdatedHtml = `
        <div class="feed-last-updated">
            <span class="last-updated-label">Last updated:</span>
            <span class="last-updated-time">${new Date().toLocaleTimeString()}</span>
        </div>
    `;

    // Feed status
    const statusHtml = `
        <div class="feed-status">
            <span class="status-item ${alertCount > 0 ? 'has-alerts' : ''}">${alertCount} alerts</span>
            <span class="status-item">${items.length} articles</span>
        </div>
    `;

    // News items with source badges and relative timestamps
    const newsHtml = items.slice(0, 30).map(item => `
        <div class="news-item ${item.hasAlert ? 'alert-item' : ''}">
            <div class="news-header">
                <span class="news-source-badge">${escapeHtml(getSourceBadge(item.source))}</span>
                <span class="news-relative-time">${formatRelativeTime(item.pubDate)}</span>
            </div>
            <a href="${escapeHtml(item.link)}" target="_blank" class="news-title">
                ${item.hasAlert ? '<span class="alert-badge">!</span>' : ''}
                ${escapeHtml(truncate(item.title, 100))}
            </a>
        </div>
    `).join('');

    container.innerHTML = `${lastUpdatedHtml}${statusHtml}<div class="news-list">${newsHtml}</div>`;
}

// ============================================
// News Panel Rendering (Right Sidebar)
// ============================================

function renderNewsPanelList(data) {
    const container = document.getElementById('news-panel-list');
    const countBadge = document.getElementById('news-count-badge');
    const statsEl = document.getElementById('news-panel-stats');

    if (!container) return;

    if (!data || !data.items || data.items.length === 0) {
        container.innerHTML = '<div class="panel-empty">No news articles found.</div>';
        if (countBadge) countBadge.textContent = '0';
        if (statsEl) statsEl.textContent = 'No articles';
        return;
    }

    const { items, alertCount } = data;

    // Update count badge
    if (countBadge) countBadge.textContent = items.length;
    if (statsEl) statsEl.textContent = `${items.length} articles • ${alertCount || 0} alerts`;

    // Render news items
    const newsHtml = items.slice(0, 50).map(item => `
        <div class="news-panel-item ${item.hasAlert ? 'has-alert' : ''}">
            <div class="news-panel-item-header">
                <span class="news-panel-source">${escapeHtml(getSourceBadge(item.source))}</span>
                <span class="news-panel-time">${formatRelativeTime(item.pubDate)}</span>
            </div>
            <a href="${escapeHtml(item.link)}" target="_blank" class="news-panel-title">
                ${item.hasAlert ? '<span class="alert-indicator">⚠</span>' : ''}
                ${escapeHtml(truncate(item.title, 120))}
            </a>
            ${item.description ? `<p class="news-panel-desc">${escapeHtml(truncate(item.description, 100))}</p>` : ''}
        </div>
    `).join('');

    container.innerHTML = newsHtml;
}

// ============================================
// Phishing Panel Rendering
// ============================================

function renderPhishingPanel(data) {
    const container = document.getElementById('phishing-feed');
    if (!container) return;

    if (!data || !data.success) {
        container.innerHTML = renderError(data?.error || 'Failed to load phishing data');
        return;
    }

    const { urls, total, source } = data;

    const statsHtml = `
        <div class="panel-stats">
            <div class="stat">
                <span class="stat-value">${total.toLocaleString()}</span>
                <span class="stat-label">Active URLs</span>
            </div>
        </div>
    `;

    const checkerHtml = `
        <div class="url-checker">
            <input type="text" id="url-check-input" placeholder="Check URL...">
            <button onclick="checkPhishingUrl()">Check</button>
            <div id="url-check-result"></div>
        </div>
    `;

    const urlsHtml = `
        <div class="phishing-list">
            <h4>Recent Phishing URLs</h4>
            ${urls.slice(0, 15).map(url => `
                <div class="phishing-url">${escapeHtml(truncateUrl(url, 50))}</div>
            `).join('')}
        </div>
    `;

    container.innerHTML = statsHtml + checkerHtml + urlsHtml;
}

function checkPhishingUrl() {
    const input = document.getElementById('url-check-input');
    const result = document.getElementById('url-check-result');
    if (!input || !result) return;

    const url = input.value.trim().toLowerCase();
    if (!url) {
        result.innerHTML = '<span class="check-warning">Enter a URL to check</span>';
        return;
    }

    const isPhishing = phishingUrlCache.has(url) ||
        Array.from(phishingUrlCache).some(pUrl => url.includes(pUrl) || pUrl.includes(url));

    if (isPhishing) {
        result.innerHTML = '<span class="check-danger">WARNING: Phishing URL detected!</span>';
    } else {
        result.innerHTML = '<span class="check-safe">Not in database (stay cautious)</span>';
    }
}

// ============================================
// GDELT Panel Rendering
// ============================================

function renderGDELTPanel(data) {
    const container = document.getElementById('gdelt-news');
    if (!container) return;

    if (!data || !data.success) {
        container.innerHTML = renderError(data?.error || 'Failed to load GDELT data');
        return;
    }

    const { articles, note } = data;

    if (!articles || articles.length === 0) {
        container.innerHTML = `
            <div class="panel-stats">
                <div class="stat">
                    <span class="stat-value">0</span>
                    <span class="stat-label">Articles</span>
                </div>
            </div>
            <p class="empty-message">${note || 'No articles available'}</p>
        `;
        return;
    }

    const articlesHtml = articles.slice(0, 15).map(article => `
        <div class="gdelt-item">
            <a href="${escapeHtml(article.url)}" target="_blank" class="gdelt-title">
                ${escapeHtml(truncate(article.title, 80))}
            </a>
            <div class="gdelt-meta">
                <span class="gdelt-source">${escapeHtml(article.source)}</span>
                <span class="gdelt-date">${formatDate(article.date)}</span>
            </div>
        </div>
    `).join('');

    container.innerHTML = `
        <div class="panel-stats">
            <div class="stat">
                <span class="stat-value">${articles.length}</span>
                <span class="stat-label">Global News</span>
            </div>
        </div>
        <div class="gdelt-list">${articlesHtml}</div>
    `;
}

// ============================================
// Keyword Monitor Panel
// ============================================

function renderKeywordMonitor() {
    const container = document.getElementById('keyword-monitor');
    if (!container) return;

    const keywords = getCustomKeywords();

    const keywordsHtml = keywords.length > 0
        ? keywords.map(k => `
            <span class="keyword-tag">
                ${escapeHtml(k)}
                <button onclick="removeKeyword('${escapeHtml(k)}')" class="keyword-remove">&times;</button>
            </span>
        `).join('')
        : '<p class="no-keywords">No keywords</p>';

    container.innerHTML = `
        <div class="keyword-input-group">
            <input type="text" id="new-keyword" placeholder="Add keyword...">
            <button onclick="addKeyword()">Add</button>
        </div>
        <div class="keywords-list">${keywordsHtml}</div>
    `;
}

function addKeyword() {
    const input = document.getElementById('new-keyword');
    if (!input || !input.value.trim()) return;

    addCustomKeyword(input.value.trim());
    input.value = '';
    renderKeywordMonitor();
}

function removeKeyword(keyword) {
    removeCustomKeyword(keyword);
    renderKeywordMonitor();
}

// ============================================
// Location Extraction Helpers
// ============================================

function extractLocationFromText(text) {
    if (!text) return null;
    const lowerText = text.toLowerCase();

    // Check for city names first (more specific)
    for (const [city, coords] of Object.entries(US_CITIES)) {
        if (lowerText.includes(city)) {
            return { name: city.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '), coords, type: 'city' };
        }
    }

    // Check for state names
    for (const [code, name] of Object.entries(US_STATES)) {
        if (lowerText.includes(name.toLowerCase()) || lowerText.includes(` ${code.toLowerCase()} `) || lowerText.includes(` ${code.toLowerCase()},`)) {
            if (US_STATE_COORDS[code]) {
                return { name, coords: US_STATE_COORDS[code], type: 'state', code };
            }
        }
    }

    return null;
}

function extractFraudAmount(text) {
    if (!text) return null;
    const patterns = [
        /\$[\d,]+(?:\.\d{2})?(?:\s*(?:million|billion|thousand|M|B|K))?/gi,
        /[\d,]+(?:\.\d{2})?\s*(?:million|billion|thousand)\s*dollars?/gi
    ];

    for (const pattern of patterns) {
        const match = text.match(pattern);
        if (match) return match[0];
    }
    return null;
}

// ============================================
// Utility Functions
// ============================================

function cacheNewsData(newsData) {
    if (newsData && newsData.items) {
        cachedNewsData = newsData;
    }
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function truncate(text, maxLength) {
    if (!text || text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

function truncateUrl(url, maxLength) {
    if (!url || url.length <= maxLength) return url;
    return url.substring(0, maxLength) + '...';
}

function formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    try {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    } catch {
        return dateStr;
    }
}

/**
 * Format date as relative time (e.g., "2 hours ago", "3 days ago")
 */
function formatRelativeTime(dateStr) {
    if (!dateStr) return 'N/A';
    try {
        const date = new Date(dateStr);
        const now = new Date();
        const diffMs = now - date;
        const diffSec = Math.floor(diffMs / 1000);
        const diffMin = Math.floor(diffSec / 60);
        const diffHour = Math.floor(diffMin / 60);
        const diffDay = Math.floor(diffHour / 24);

        if (diffSec < 60) return 'Just now';
        if (diffMin < 60) return `${diffMin}m ago`;
        if (diffHour < 24) return `${diffHour}h ago`;
        if (diffDay < 7) return `${diffDay}d ago`;
        if (diffDay < 30) return `${Math.floor(diffDay / 7)}w ago`;
        return formatDate(dateStr);
    } catch {
        return dateStr;
    }
}

/**
 * Get source badge name from feed URL or source name
 */
function getSourceBadge(source) {
    if (!source) return 'News';
    const lowerSource = source.toLowerCase();

    if (lowerSource.includes('ftc')) return 'FTC';
    if (lowerSource.includes('sec')) return 'SEC';
    if (lowerSource.includes('doj')) return 'DOJ';
    if (lowerSource.includes('fbi') || lowerSource.includes('ic3')) return 'FBI';
    if (lowerSource.includes('gdelt')) return 'GDELT';
    if (lowerSource.includes('openphish')) return 'OpenPhish';
    if (lowerSource.includes('google')) return 'Google News';

    // Truncate long source names
    if (source.length > 15) return source.substring(0, 12) + '...';
    return source;
}

function renderError(message) {
    return `<div class="panel-error"><span class="error-icon">!</span> ${escapeHtml(message)}</div>`;
}

function renderLoading() {
    return '<div class="panel-loading"><div class="spinner"></div> Loading...</div>';
}

function updateTimestamp() {
    const el = document.getElementById('last-updated');
    if (el) {
        el.textContent = `Last updated: ${new Date().toLocaleTimeString()}`;
    }
}

// ============================================
// Government Funding Impact Choropleth Map
// ============================================

let fundingImpactMap = null;
let fundingImpactLayer = null;
let fundingImpactInfo = null;
let fundingImpactLegend = null;
let currentImpactData = null;

/**
 * Initialize the Funding Impact choropleth map
 */
function initFundingImpactMap(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Clean up existing map
    if (fundingImpactMap) {
        fundingImpactMap.remove();
        fundingImpactMap = null;
    }

    // Initialize Leaflet map
    fundingImpactMap = L.map(containerId, {
        center: [39.8283, -98.5795],
        zoom: 4,
        minZoom: 3,
        maxZoom: 8
    });

    // Add dark tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
        maxZoom: 19
    }).addTo(fundingImpactMap);

    // Add info control (hover panel)
    fundingImpactInfo = L.control({ position: 'topright' });
    fundingImpactInfo.onAdd = function(map) {
        this._div = L.DomUtil.create('div', 'funding-impact-info');
        this.update();
        return this._div;
    };
    fundingImpactInfo.update = function(props) {
        this._div.innerHTML = '<h4>Fraud Impact on Federal Funding</h4>' +
            (props ?
                '<b>' + props.stateName + '</b><br/>' +
                'Federal Funding: ' + props.formattedFunding + '<br/>' +
                'Fraud Losses: ' + props.formattedLosses + '<br/>' +
                'Fraud Reports: ' + (props.fraudReports ? props.fraudReports.toLocaleString() : 'N/A') + '<br/>' +
                '<span class="impact-value">Impact: ' + props.formattedImpact + '</span>'
                : 'Hover over a state');
    };
    fundingImpactInfo.addTo(fundingImpactMap);

    // Add legend
    fundingImpactLegend = L.control({ position: 'bottomright' });
    fundingImpactLegend.onAdd = function(map) {
        const div = L.DomUtil.create('div', 'funding-impact-legend');
        const grades = FUNDING_IMPACT_CONFIG.IMPACT_COLORS.THRESHOLDS;

        div.innerHTML = '<strong>Fraud as % of Funding</strong><br>';
        for (let i = 0; i < grades.length; i++) {
            div.innerHTML +=
                '<i style="background:' + getImpactColor(grades[i] + 0.01) + '"></i> ' +
                grades[i] + (grades[i + 1] ? '&ndash;' + grades[i + 1] + '%<br>' : '%+');
        }
        return div;
    };
    fundingImpactLegend.addTo(fundingImpactMap);
}

/**
 * Get color based on impact percentage
 */
function getImpactColor(impactPercent) {
    const thresholds = FUNDING_IMPACT_CONFIG.IMPACT_COLORS.THRESHOLDS;
    const colors = FUNDING_IMPACT_CONFIG.IMPACT_COLORS.COLORS;

    for (let i = thresholds.length - 1; i >= 0; i--) {
        if (impactPercent >= thresholds[i]) {
            return colors[i];
        }
    }
    return colors[0];
}

/**
 * Style function for GeoJSON features
 */
function getFundingImpactStyle(feature) {
    const stateCode = getStateCodeFromName(feature.properties.name);
    const stateData = currentImpactData && currentImpactData[stateCode]
        ? currentImpactData[stateCode]
        : { impactPercent: 0 };

    return {
        fillColor: getImpactColor(stateData.impactPercent),
        weight: 2,
        opacity: 1,
        color: '#30363d',
        dashArray: '',
        fillOpacity: 0.7
    };
}

/**
 * Render the choropleth layer with impact data
 */
async function renderFundingImpactChoropleth(impactData) {
    if (!fundingImpactMap) return;

    currentImpactData = impactData;

    // Remove existing layer
    if (fundingImpactLayer) {
        fundingImpactMap.removeLayer(fundingImpactLayer);
    }

    try {
        // Fetch GeoJSON
        const geoJsonData = await fetchUSStatesGeoJSON();

        // Create the choropleth layer
        fundingImpactLayer = L.geoJson(geoJsonData, {
            style: getFundingImpactStyle,
            onEachFeature: function(feature, layer) {
                const stateCode = getStateCodeFromName(feature.properties.name);
                const stateData = impactData[stateCode] || {
                    stateName: feature.properties.name,
                    formattedFunding: 'N/A',
                    formattedLosses: 'N/A',
                    formattedImpact: 'N/A',
                    fraudReports: 0
                };

                // Store data on the layer for info panel
                layer.stateData = stateData;

                layer.on({
                    mouseover: highlightFundingState,
                    mouseout: resetFundingHighlight,
                    click: zoomToFundingState
                });
            }
        }).addTo(fundingImpactMap);

    } catch (error) {
        console.error('Failed to render funding impact choropleth:', error);
        showFundingImpactError('Failed to load map data. Please try again.');
    }
}

/**
 * Highlight state on mouseover
 */
function highlightFundingState(e) {
    const layer = e.target;

    layer.setStyle({
        weight: 4,
        color: '#f0f6fc',
        dashArray: '',
        fillOpacity: 0.9
    });

    layer.bringToFront();

    // Update info panel
    if (fundingImpactInfo && layer.stateData) {
        fundingImpactInfo.update(layer.stateData);
    }
}

/**
 * Reset state highlight on mouseout
 */
function resetFundingHighlight(e) {
    if (fundingImpactLayer) {
        fundingImpactLayer.resetStyle(e.target);
    }
    if (fundingImpactInfo) {
        fundingImpactInfo.update();
    }
}

/**
 * Zoom to state on click and open modal
 */
function zoomToFundingState(e) {
    fundingImpactMap.fitBounds(e.target.getBounds());

    // Open state detail modal
    const stateData = e.target.stateData;
    if (stateData && stateData.stateCode) {
        openStateModal(stateData.stateCode, stateData);
    }
}

/**
 * Helper: Get state code from state name
 */
function getStateCodeFromName(stateName) {
    if (!stateName) return null;
    const lowerName = stateName.toLowerCase();
    for (const [code, name] of Object.entries(US_STATES)) {
        if (name.toLowerCase() === lowerName) {
            return code;
        }
    }
    return null;
}

/**
 * Render the Funding Impact stats panel
 */
function renderFundingImpactStats(impactData, apiError = null) {
    const container = document.getElementById('funding-impact-stats');
    if (!container) return;

    // Calculate summary statistics
    const states = Object.values(impactData);
    const totalFunding = states.reduce((sum, s) => sum + (s.federalFunding || 0), 0);
    const totalFraud = states.reduce((sum, s) => sum + (s.fraudLosses || 0), 0);
    const totalReports = states.reduce((sum, s) => sum + (s.fraudReports || 0), 0);
    const avgImpact = states.length > 0
        ? states.reduce((sum, s) => sum + (s.impactPercent || 0), 0) / states.length
        : 0;

    // Get top 5 highest impact states
    const topImpactStates = [...states]
        .filter(s => s.impactPercent > 0)
        .sort((a, b) => b.impactPercent - a.impactPercent)
        .slice(0, 5);

    let html = '';

    // API error warning
    if (apiError) {
        html += `
            <div class="funding-api-warning">
                <span class="warning-icon">!</span>
                Using cached/fallback data - API unavailable
            </div>
        `;
    }

    // Summary stats
    html += `
        <div class="funding-summary-stats">
            <div class="stat">
                <span class="stat-value">${formatCurrency(totalFunding)}</span>
                <span class="stat-label">Federal Funding</span>
            </div>
            <div class="stat">
                <span class="stat-value">${formatCurrency(totalFraud)}</span>
                <span class="stat-label">Fraud Losses</span>
            </div>
            <div class="stat">
                <span class="stat-value">${avgImpact.toFixed(3)}%</span>
                <span class="stat-label">Avg Impact</span>
            </div>
        </div>
        <div class="funding-summary-stats" style="margin-top: 0.5rem;">
            <div class="stat" style="grid-column: span 3;">
                <span class="stat-value">${totalReports.toLocaleString()}</span>
                <span class="stat-label">Total Fraud Reports</span>
            </div>
        </div>
    `;

    // Top impact states
    if (topImpactStates.length > 0) {
        html += `
            <div class="top-impact-states">
                <h4>Highest Impact States</h4>
                <ol class="impact-leaderboard">
                    ${topImpactStates.map(state => `
                        <li>
                            <span class="state-name">${state.stateName}</span>
                            <span class="state-impact" style="color: ${getImpactColor(state.impactPercent)}">
                                ${state.formattedImpact}
                            </span>
                        </li>
                    `).join('')}
                </ol>
            </div>
        `;
    }

    container.innerHTML = html;
}

/**
 * Show error message in funding impact section
 */
function showFundingImpactError(message) {
    const mapContainer = document.getElementById('funding-impact-map');
    if (mapContainer) {
        mapContainer.innerHTML = `
            <div class="funding-error">
                <span class="error-icon">!</span>
                <p>${escapeHtml(message)}</p>
                <button onclick="refreshFundingImpact()" class="retry-btn">Retry</button>
            </div>
        `;
    }
}

/**
 * Main function to load and render funding impact section
 */
async function loadFundingImpactSection() {
    const mapContainer = document.getElementById('funding-impact-map');
    const statsContainer = document.getElementById('funding-impact-stats');

    if (!mapContainer) return;

    // Show loading state
    mapContainer.innerHTML = renderLoading();
    if (statsContainer) statsContainer.innerHTML = renderLoading();

    // Initialize map
    initFundingImpactMap('funding-impact-map');

    // Load cached data first for fast initial render
    const cachedData = loadCachedFundingImpact();
    if (cachedData) {
        await renderFundingImpactChoropleth(cachedData);
        renderFundingImpactStats(cachedData);
    }

    // Fetch fresh data
    const result = await fetchFundingImpactData();

    if (result.data) {
        await renderFundingImpactChoropleth(result.data);
        renderFundingImpactStats(result.data, result.apiError);
        renderFundingCharts(result.data);
    }
}

/**
 * Refresh funding impact data
 */
async function refreshFundingImpact() {
    const mapContainer = document.getElementById('funding-impact-map');
    const statsContainer = document.getElementById('funding-impact-stats');

    if (mapContainer) mapContainer.innerHTML = renderLoading();
    if (statsContainer) statsContainer.innerHTML = renderLoading();

    // Force refresh (bypass cache)
    const result = await fetchFundingImpactData(true);

    if (result.data) {
        initFundingImpactMap('funding-impact-map');
        await renderFundingImpactChoropleth(result.data);
        renderFundingImpactStats(result.data, result.apiError);
        renderFundingCharts(result.data);
    } else {
        showFundingImpactError('Failed to load data. Please try again.');
    }
}

// ============================================
// Chart.js Visualizations
// ============================================

let trendChartInstance = null;
let donutChartInstance = null;
let stateBarChartInstance = null;
let stateCategoryChartInstance = null;

/**
 * Render all funding charts
 */
function renderFundingCharts(impactData) {
    renderTrendChart();
    renderTopStatesDonut(impactData);
}

/**
 * Render 5-Year Fraud Trend Line Chart
 */
function renderTrendChart() {
    const ctx = document.getElementById('fraud-trend-chart');
    if (!ctx) return;

    // Destroy existing chart
    if (trendChartInstance) {
        trendChartInstance.destroy();
    }

    const years = Object.keys(FTC_FRAUD_HISTORICAL);
    const losses = years.map(y => FTC_FRAUD_HISTORICAL[y].totalLosses / 1e9);
    const reports = years.map(y => FTC_FRAUD_HISTORICAL[y].reports / 1e6);

    trendChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: years,
            datasets: [
                {
                    label: 'Fraud Losses ($B)',
                    data: losses,
                    borderColor: '#f85149',
                    backgroundColor: 'rgba(248, 81, 73, 0.1)',
                    fill: true,
                    tension: 0.3,
                    yAxisID: 'y'
                },
                {
                    label: 'Reports (M)',
                    data: reports,
                    borderColor: '#58a6ff',
                    backgroundColor: 'rgba(88, 166, 255, 0.1)',
                    fill: true,
                    tension: 0.3,
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                legend: {
                    labels: { color: '#8b949e' }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            if (context.datasetIndex === 0) {
                                return `Losses: $${context.raw.toFixed(1)}B`;
                            }
                            return `Reports: ${context.raw.toFixed(1)}M`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    ticks: { color: '#8b949e' },
                    grid: { color: '#30363d' }
                },
                y: {
                    type: 'linear',
                    position: 'left',
                    title: { display: true, text: 'Losses ($B)', color: '#f85149' },
                    ticks: { color: '#f85149' },
                    grid: { color: '#30363d' }
                },
                y1: {
                    type: 'linear',
                    position: 'right',
                    title: { display: true, text: 'Reports (M)', color: '#58a6ff' },
                    ticks: { color: '#58a6ff' },
                    grid: { display: false }
                }
            }
        }
    });
}

/**
 * Render Top 5 States Donut Chart
 */
function renderTopStatesDonut(impactData) {
    const ctx = document.getElementById('top-states-donut');
    if (!ctx) return;

    // Destroy existing chart
    if (donutChartInstance) {
        donutChartInstance.destroy();
    }

    // Get top 5 states by fraud losses
    const states = Object.values(impactData)
        .filter(s => s.fraudLosses > 0)
        .sort((a, b) => b.fraudLosses - a.fraudLosses)
        .slice(0, 5);

    const labels = states.map(s => s.stateName);
    const data = states.map(s => s.fraudLosses / 1e9);
    const colors = ['#f85149', '#58a6ff', '#3fb950', '#d29922', '#db6d28'];

    donutChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors,
                borderColor: '#0d1117',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: { color: '#8b949e', padding: 15 }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.label}: $${context.raw.toFixed(2)}B`;
                        }
                    }
                }
            }
        }
    });
}

// ============================================
// State Detail Modal
// ============================================

/**
 * Open state detail modal
 */
function openStateModal(stateCode, stateData) {
    const modal = document.getElementById('state-detail-modal');
    const stateName = document.getElementById('modal-state-name');

    if (!modal || !stateData) return;

    stateName.textContent = stateData.stateName || US_STATES[stateCode] || stateCode;

    // Render modal charts
    renderStateBarChart(stateData);
    renderStateCategoryChart(stateData);
    renderModalStats(stateData);

    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

/**
 * Close state detail modal
 */
function closeStateModal(event) {
    if (event && event.target !== event.currentTarget) return;

    const modal = document.getElementById('state-detail-modal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

/**
 * Render state funding vs losses bar chart
 */
function renderStateBarChart(stateData) {
    const ctx = document.getElementById('state-bar-chart');
    if (!ctx) return;

    if (stateBarChartInstance) {
        stateBarChartInstance.destroy();
    }

    const funding = stateData.federalFunding / 1e9;
    const losses = stateData.fraudLosses / 1e6;

    stateBarChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Federal Funding', 'Fraud Losses'],
            datasets: [{
                data: [funding, losses / 1000],  // Scale losses to billions for comparison
                backgroundColor: ['#3fb950', '#f85149'],
                borderColor: ['#3fb950', '#f85149'],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            if (context.dataIndex === 0) {
                                return `$${funding.toFixed(2)}B`;
                            }
                            return `$${(losses).toFixed(0)}M`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    ticks: { color: '#8b949e' },
                    grid: { display: false }
                },
                y: {
                    title: { display: true, text: 'Billions ($)', color: '#8b949e' },
                    ticks: { color: '#8b949e' },
                    grid: { color: '#30363d' }
                }
            }
        }
    });
}

/**
 * Render fraud category pie chart for state
 */
function renderStateCategoryChart(stateData) {
    const ctx = document.getElementById('state-category-chart');
    if (!ctx) return;

    if (stateCategoryChartInstance) {
        stateCategoryChartInstance.destroy();
    }

    // Use national category distribution (same for all states since we don't have state-level category data)
    const categories = Object.values(FRAUD_CATEGORIES_FTC);
    const labels = categories.map(c => c.name);
    const data = categories.map(c => c.percent);
    const colors = categories.map(c => c.color);

    stateCategoryChartInstance = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors,
                borderColor: '#0d1117',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#8b949e',
                        font: { size: 10 },
                        padding: 8
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.label}: ${context.raw}%`;
                        }
                    }
                }
            }
        }
    });
}

/**
 * Render modal stats section
 */
function renderModalStats(stateData) {
    const container = document.getElementById('modal-state-stats');
    if (!container) return;

    // Calculate rank among states
    const allStates = Object.values(currentImpactData || {});
    const sortedByImpact = [...allStates]
        .filter(s => s.impactPercent > 0)
        .sort((a, b) => b.impactPercent - a.impactPercent);
    const rank = sortedByImpact.findIndex(s => s.stateCode === stateData.stateCode) + 1;

    // Per capita calculation (rough estimate based on population if available)
    const perCapitaLoss = stateData.fraudReports > 0
        ? (stateData.fraudLosses / stateData.fraudReports).toFixed(0)
        : 'N/A';

    container.innerHTML = `
        <div class="modal-stat">
            <span class="modal-stat-value">${stateData.formattedFunding}</span>
            <span class="modal-stat-label">Federal Funding</span>
        </div>
        <div class="modal-stat">
            <span class="modal-stat-value">${stateData.formattedLosses}</span>
            <span class="modal-stat-label">Fraud Losses</span>
        </div>
        <div class="modal-stat">
            <span class="modal-stat-value" style="color: ${getImpactColor(stateData.impactPercent)}">${stateData.formattedImpact}</span>
            <span class="modal-stat-label">Impact Rate</span>
        </div>
        <div class="modal-stat">
            <span class="modal-stat-value">#${rank || 'N/A'}</span>
            <span class="modal-stat-label">Impact Rank</span>
        </div>
        <div class="modal-stat">
            <span class="modal-stat-value">${stateData.fraudReports?.toLocaleString() || 'N/A'}</span>
            <span class="modal-stat-label">Fraud Reports</span>
        </div>
        <div class="modal-stat">
            <span class="modal-stat-value">$${perCapitaLoss}</span>
            <span class="modal-stat-label">Avg Loss/Report</span>
        </div>
    `;

    // Add Report Fraud section
    container.innerHTML += `
        <div class="modal-report-section">
            <h4>Report Fraud</h4>
            <div class="modal-report-buttons">
                <a href="${REPORT_LINKS.ftc}" target="_blank" class="report-btn report-btn-ftc">
                    Report to FTC
                </a>
                <a href="${REPORT_LINKS.ic3}" target="_blank" class="report-btn report-btn-ic3">
                    Report to FBI IC3
                </a>
                <a href="${REPORT_LINKS.stateAG}" target="_blank" class="report-btn report-btn-ag">
                    State Attorney General
                </a>
            </div>
        </div>
    `;
}
