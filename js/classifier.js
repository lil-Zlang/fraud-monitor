/**
 * Fraud Article Classifier
 * Classifies news articles by industry and fraud type using keyword matching
 */

/**
 * Classify an article's industries based on keywords
 * @param {Object} article - News article with title, description, source
 * @returns {Array} Array of {industry, confidence} objects
 */
function classifyIndustry(article) {
    const text = `${article.title} ${article.description}`.toLowerCase();
    const matches = [];

    // Check each industry's keywords
    Object.keys(FRAUD_INDUSTRIES).forEach(industryKey => {
        const industry = FRAUD_INDUSTRIES[industryKey];
        let matchCount = 0;
        let totalKeywords = industry.keywords.length;

        industry.keywords.forEach(keyword => {
            if (text.includes(keyword.toLowerCase())) {
                matchCount++;
            }
        });

        if (matchCount > 0) {
            const confidence = matchCount / totalKeywords;
            matches.push({
                industry: industryKey,
                confidence: confidence,
                matchedKeywords: matchCount
            });
        }
    });

    // Sort by confidence
    matches.sort((a, b) => b.confidence - a.confidence);

    // If no matches, classify as 'other'
    if (matches.length === 0) {
        matches.push({
            industry: 'other',
            confidence: 0.1,
            matchedKeywords: 0
        });
    }

    return matches;
}

/**
 * Classify an article's fraud types based on keywords
 * @param {Object} article - News article with title, description
 * @returns {Array} Array of fraud type keys
 */
function classifyFraudType(article) {
    const text = `${article.title} ${article.description}`.toLowerCase();
    const matchedTypes = [];

    Object.keys(FRAUD_TYPES).forEach(typeKey => {
        const fraudType = FRAUD_TYPES[typeKey];
        const keywords = fraudType.keywords || [];

        keywords.forEach(keyword => {
            if (text.includes(keyword.toLowerCase())) {
                if (!matchedTypes.includes(typeKey)) {
                    matchedTypes.push(typeKey);
                }
            }
        });
    });

    // Default to 'other' if no match
    if (matchedTypes.length === 0) {
        matchedTypes.push('other');
    }

    return matchedTypes;
}

/**
 * Extract and normalize fraud amount from text
 * @param {string} text - Text to extract amount from
 * @returns {number|null} Amount in dollars, or null if not found
 */
function extractAndNormalizeFraudAmount(text) {
    if (!text) return null;

    const patterns = [
        /\$?([\d,]+(?:\.\d{1,2})?)\s*(million|billion|thousand|M|B|K)/gi,
        /\$[\d,]+(?:\.\d{2})?/gi
    ];

    for (const pattern of patterns) {
        const match = text.match(pattern);
        if (match) {
            let amountStr = match[0].replace(/[$,]/g, '');
            let multiplier = 1;

            if (/million|M/i.test(amountStr)) {
                multiplier = 1000000;
                amountStr = amountStr.replace(/million|M/gi, '');
            } else if (/billion|B/i.test(amountStr)) {
                multiplier = 1000000000;
                amountStr = amountStr.replace(/billion|B/gi, '');
            } else if (/thousand|K/i.test(amountStr)) {
                multiplier = 1000;
                amountStr = amountStr.replace(/thousand|K/gi, '');
            }

            const amount = parseFloat(amountStr.trim()) * multiplier;
            if (!isNaN(amount) && amount > 0) {
                return amount;
            }
        }
    }

    return null;
}

/**
 * Fully classify a news article
 * @param {Object} article - Raw news article
 * @returns {Object} Classified article with industries, fraudTypes, amount, location
 */
function classifyArticle(article) {
    const industries = classifyIndustry(article);
    const fraudTypes = classifyFraudType(article);
    const amount = extractAndNormalizeFraudAmount(article.title + ' ' + article.description);
    const location = extractLocationFromText(article.title + ' ' + article.description);

    return {
        ...article,
        industries: industries,
        fraudTypes: fraudTypes,
        amount: amount,
        location: location,
        classified: true
    };
}

/**
 * Classify multiple articles in batch
 * @param {Array} articles - Array of news articles
 * @returns {Array} Array of classified articles
 */
function classifyArticles(articles) {
    return articles.map(article => classifyArticle(article));
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        classifyArticle,
        classifyArticles,
        classifyIndustry,
        classifyFraudType,
        extractAndNormalizeFraudAmount
    };
}
