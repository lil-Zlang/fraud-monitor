/**
 * State Aggregator - Groups fraud data by US state
 * Aggregates classified news articles into state-level statistics
 */

// City to State mapping for major US cities
const CITY_STATE_MAP = {
    'new york': 'NY', 'los angeles': 'CA', 'chicago': 'IL', 'houston': 'TX',
    'phoenix': 'AZ', 'philadelphia': 'PA', 'san antonio': 'TX', 'san diego': 'CA',
    'dallas': 'TX', 'san jose': 'CA', 'austin': 'TX', 'jacksonville': 'FL',
    'san francisco': 'CA', 'columbus': 'OH', 'fort worth': 'TX', 'indianapolis': 'IN',
    'charlotte': 'NC', 'seattle': 'WA', 'denver': 'CO', 'washington': 'DC',
    'boston': 'MA', 'el paso': 'TX', 'nashville': 'TN', 'detroit': 'MI',
    'oklahoma city': 'OK', 'portland': 'OR', 'las vegas': 'NV', 'memphis': 'TN',
    'louisville': 'KY', 'baltimore': 'MD', 'milwaukee': 'WI', 'albuquerque': 'NM',
    'tucson': 'AZ', 'fresno': 'CA', 'mesa': 'AZ', 'sacramento': 'CA',
    'atlanta': 'GA', 'kansas city': 'MO', 'colorado springs': 'CO', 'omaha': 'NE',
    'raleigh': 'NC', 'miami': 'FL', 'long beach': 'CA', 'virginia beach': 'VA',
    'oakland': 'CA', 'minneapolis': 'MN', 'tulsa': 'OK', 'tampa': 'FL',
    'arlington': 'TX', 'new orleans': 'LA', 'wichita': 'KS', 'cleveland': 'OH',
    'bakersfield': 'CA', 'aurora': 'CO', 'anaheim': 'CA', 'honolulu': 'HI',
    'santa ana': 'CA', 'riverside': 'CA', 'corpus christi': 'TX', 'lexington': 'KY',
    'stockton': 'CA', 'henderson': 'NV', 'saint paul': 'MN', 'cincinnati': 'OH',
    'st. louis': 'MO', 'pittsburgh': 'PA', 'greensboro': 'NC', 'anchorage': 'AK',
    'plano': 'TX', 'lincoln': 'NE', 'orlando': 'FL', 'irvine': 'CA',
    'newark': 'NJ', 'toledo': 'OH', 'durham': 'NC', 'chula vista': 'CA',
    'fort wayne': 'IN', 'jersey city': 'NJ', 'st. petersburg': 'FL', 'laredo': 'TX',
    'madison': 'WI', 'chandler': 'AZ', 'buffalo': 'NY', 'lubbock': 'TX',
    'scottsdale': 'AZ', 'reno': 'NV', 'glendale': 'AZ', 'gilbert': 'AZ',
    'winston-salem': 'NC', 'north las vegas': 'NV', 'norfolk': 'VA', 'chesapeake': 'VA',
    'garland': 'TX', 'irving': 'TX', 'hialeah': 'FL', 'fremont': 'CA',
    'boise': 'ID', 'richmond': 'VA', 'baton rouge': 'LA', 'spokane': 'WA',
    'des moines': 'IA', 'tacoma': 'WA', 'san bernardino': 'CA', 'modesto': 'CA',
    'fontana': 'CA', 'santa clarita': 'CA', 'birmingham': 'AL', 'oxnard': 'CA',
    'fayetteville': 'NC', 'moreno valley': 'CA', 'huntington beach': 'CA', 'salt lake city': 'UT',
    'grand rapids': 'MI', 'grand prairie': 'TX', 'tallahassee': 'FL', 'overland park': 'KS',
    'tempe': 'AZ', 'mckinney': 'TX', 'mobile': 'AL', 'cape coral': 'FL'
};

/**
 * Extract state code from a classified article
 * @param {Object} article - Classified article with location data
 * @returns {string|null} State code (e.g., 'CA', 'NY') or null
 */
function extractStateFromArticle(article) {
    if (!article.location) return null;

    // If location is a state, return the code directly
    if (article.location.type === 'state' && article.location.code) {
        return article.location.code;
    }

    // If location is a city, look up which state it belongs to
    if (article.location.type === 'city' && article.location.name) {
        const cityName = article.location.name.toLowerCase();
        const stateCode = CITY_STATE_MAP[cityName];
        if (stateCode) {
            return stateCode;
        }
    }

    return null;
}

/**
 * Initialize empty state data structure
 * @returns {Object} State data object with all 50 states
 */
function initializeStateData() {
    const stateData = {};

    // State populations (2023 estimates, in millions for easier calculation)
    const STATE_POPULATIONS = {
        'CA': 39000000, 'TX': 30000000, 'FL': 22000000, 'NY': 19500000,
        'PA': 13000000, 'IL': 12600000, 'OH': 11800000, 'GA': 11000000,
        'NC': 10700000, 'MI': 10000000, 'NJ': 9200000, 'VA': 8700000,
        'WA': 7800000, 'AZ': 7400000, 'MA': 7000000, 'TN': 7100000,
        'IN': 6900000, 'MO': 6200000, 'MD': 6200000, 'WI': 5900000,
        'CO': 5900000, 'MN': 5700000, 'SC': 5400000, 'AL': 5100000,
        'LA': 4600000, 'KY': 4500000, 'OR': 4200000, 'OK': 4000000,
        'CT': 3600000, 'UT': 3400000, 'IA': 3200000, 'NV': 3200000,
        'AR': 3000000, 'MS': 2900000, 'KS': 2900000, 'NM': 2100000,
        'NE': 2000000, 'ID': 1900000, 'WV': 1800000, 'HI': 1400000,
        'NH': 1400000, 'ME': 1400000, 'MT': 1100000, 'RI': 1100000,
        'DE': 1000000, 'SD': 900000, 'ND': 800000, 'AK': 730000,
        'VT': 650000, 'WY': 580000, 'DC': 670000
    };

    Object.keys(US_STATES).forEach(stateCode => {
        stateData[stateCode] = {
            name: US_STATES[stateCode],
            code: stateCode,
            coordinates: US_STATE_COORDS[stateCode],
            totalAmount: 0,
            caseCount: 0,
            articles: [],
            industries: {},
            fraudTypes: {},
            sources: new Set(),
            lastUpdated: null,
            population: STATE_POPULATIONS[stateCode] || 1000000
        };
    });

    return stateData;
}

/**
 * Aggregate fraud data by US state
 * @param {Array} classifiedArticles - Array of classified articles
 * @returns {Object} State data aggregated by state code
 */
function aggregateFraudByState(classifiedArticles) {
    const stateData = initializeStateData();

    classifiedArticles.forEach(article => {
        const stateCode = extractStateFromArticle(article);
        if (!stateCode) return; // Skip articles without clear state

        const data = stateData[stateCode];

        // Add article to state
        data.articles.push(article);
        data.caseCount++;

        // Add fraud amount
        if (article.amount && article.amount > 0) {
            data.totalAmount += article.amount;
        }

        // Track source
        if (article.source) {
            data.sources.add(article.source);
        }

        // Aggregate by industry
        if (article.industries && article.industries.length > 0) {
            article.industries.forEach(ind => {
                if (!data.industries[ind.industry]) {
                    data.industries[ind.industry] = {
                        amount: 0,
                        cases: 0,
                        confidence: ind.confidence
                    };
                }
                data.industries[ind.industry].amount += article.amount || 0;
                data.industries[ind.industry].cases++;
            });
        }

        // Aggregate by fraud type
        if (article.fraudTypes && article.fraudTypes.length > 0) {
            article.fraudTypes.forEach(type => {
                if (!data.fraudTypes[type]) {
                    data.fraudTypes[type] = { amount: 0, cases: 0 };
                }
                data.fraudTypes[type].amount += article.amount || 0;
                data.fraudTypes[type].cases++;
            });
        }

        // Track latest update
        const articleDate = new Date(article.pubDate);
        if (!data.lastUpdated || articleDate > data.lastUpdated) {
            data.lastUpdated = articleDate;
        }
    });

    return stateData;
}

/**
 * Calculate additional metrics for each state
 * @param {Object} stateData - Raw state data from aggregateFraudByState
 * @returns {Object} State data with calculated metrics
 */
function calculateStateMetrics(stateData) {
    Object.keys(stateData).forEach(stateCode => {
        const data = stateData[stateCode];

        // Per capita calculation (fraud amount per person)
        data.perCapita = data.population > 0 ? (data.totalAmount / data.population) : 0;

        // Trend calculation (placeholder - requires historical data)
        // For now, set to 0. In future, compare with previous period
        data.trend = 0;

        // Sort industries by amount
        data.topIndustries = Object.entries(data.industries)
            .sort((a, b) => b[1].amount - a[1].amount)
            .slice(0, 5)
            .map(([key, val]) => ({
                industry: key,
                ...val,
                percentage: data.totalAmount > 0 ? (val.amount / data.totalAmount) * 100 : 0
            }));

        // Sort fraud types by amount
        data.topFraudTypes = Object.entries(data.fraudTypes)
            .sort((a, b) => b[1].amount - a[1].amount)
            .slice(0, 3)
            .map(([key, val]) => ({
                type: key,
                ...val
            }));

        // Convert sources Set to Array for easier use
        data.sources = Array.from(data.sources);

        // Sort articles by date (newest first)
        data.articles.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
    });

    return stateData;
}

/**
 * Get aggregated state data from classified articles
 * @param {Array} classifiedArticles - Array of classified articles
 * @returns {Object} Complete state data with metrics
 */
function getStateAggregatedData(classifiedArticles) {
    const rawData = aggregateFraudByState(classifiedArticles);
    const dataWithMetrics = calculateStateMetrics(rawData);
    return dataWithMetrics;
}

/**
 * Filter state data by industry
 * @param {Object} stateData - Complete state data
 * @param {string} industry - Industry key to filter by
 * @returns {Object} Filtered state data showing only selected industry
 */
function filterStateDataByIndustry(stateData, industry) {
    const filtered = {};

    Object.keys(stateData).forEach(stateCode => {
        const state = stateData[stateCode];
        const industryData = state.industries[industry];

        filtered[stateCode] = {
            ...state,
            totalAmount: industryData ? industryData.amount : 0,
            caseCount: industryData ? industryData.cases : 0,
            primaryIndustry: industry
        };
    });

    return filtered;
}

/**
 * Get top N states by a specific metric
 * @param {Object} stateData - Complete state data
 * @param {string} metric - Metric to sort by ('totalAmount', 'caseCount', 'perCapita')
 * @param {number} limit - Number of states to return
 * @returns {Array} Array of top states with their data
 */
function getTopStatesByMetric(stateData, metric = 'totalAmount', limit = 10) {
    return Object.values(stateData)
        .filter(state => state[metric] > 0)
        .sort((a, b) => b[metric] - a[metric])
        .slice(0, limit)
        .map(state => ({
            code: state.code,
            name: state.name,
            value: state[metric],
            caseCount: state.caseCount,
            totalAmount: state.totalAmount
        }));
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        aggregateFraudByState,
        calculateStateMetrics,
        getStateAggregatedData,
        filterStateDataByIndustry,
        getTopStatesByMetric,
        extractStateFromArticle
    };
}
