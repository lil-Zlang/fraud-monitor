// Fraud Monitor - API Endpoints and Configuration

// Report Fraud URLs
const REPORT_LINKS = {
    ftc: 'https://reportfraud.ftc.gov/',
    ic3: 'https://www.ic3.gov/Home/FileComplaint',
    stateAG: 'https://www.usa.gov/state-attorney-general'
};

// Geolocation API (for user location detection)
const GEOLOCATION_API = 'https://ipapi.co/json/';

// Featured Major Fraud Cases - High-profile cases for awareness
const FEATURED_CASES = [
    {
        id: 'national-healthcare-fraud-2025',
        title: '2025 National Healthcare Fraud Takedown',
        location: 'Nationwide',
        state: null,
        amount: 14600000000,
        amountDisplay: '$14.6 Billion',
        year: '2025',
        status: 'Ongoing Prosecutions',
        category: 'Healthcare Fraud',
        description: 'The largest healthcare fraud takedown in U.S. Department of Justice history. 324 defendants charged across 50 federal districts for fraudulent Medicare schemes, including a $10 billion urinary catheter fraud using stolen identities of over one million Americans.',
        defendants: 324,
        convictions: 0,
        keyFacts: [
            'Largest healthcare fraud bust in DOJ history',
            '324 defendants charged including 96 licensed medical professionals',
            'Operation Gold Rush uncovered $10B catheter scheme',
            'Stolen identities of 1 million+ Americans used',
            '19 arrests including 4 in Estonia, 7 at US airports and Mexican border'
        ],
        sources: [
            { name: 'HHS OIG Takedown', url: 'https://oig.hhs.gov/newsroom/media-materials/2025-national-health-care-fraud-takedown/' },
            { name: 'Dark Daily Report', url: 'https://www.darkdaily.com/2025/07/16/department-of-justice-announces-largest-healthcare-fraud-bust-in-us-history/' }
        ],
        timeline: [
            { date: '2023-2025', event: 'Fraudulent Medicare claims filed using stolen data' },
            { date: 'June-July 2025', event: 'Investigation intensifies, arrests coordinated' },
            { date: 'July 16, 2025', event: 'DOJ announces charges against 324 defendants' },
            { date: 'Ongoing', event: 'Prosecutions continue across 50 federal districts' }
        ],
        coordinates: [38.9072, -77.0369],
        image: null
    },
    {
        id: 'europol-crypto-pig-butchering-2025',
        title: 'Europol Cryptocurrency Fraud Network',
        location: 'Spain / International',
        state: null,
        amount: 540000000,
        amountDisplay: '€460 Million ($540M)',
        year: '2025',
        status: 'Arrests Made, Ongoing Prosecutions',
        category: 'Crypto Fraud',
        description: 'International cryptocurrency investment fraud network dismantled in Operation Borrelli. Five suspects arrested in Spain for running sophisticated pig butchering scams that defrauded over 5,000 victims worldwide using a Hong Kong-based corporate and banking structure.',
        defendants: 5,
        convictions: 0,
        keyFacts: [
            'Over 5,000 victims defrauded worldwide',
            'Used Hong Kong banking structure to launder funds',
            'Operation Borrelli coordinated by Europol, Spain, US, France, Estonia',
            'Three arrested in Canary Islands, two in Madrid',
            'Investigation started in 2023, culminated in 2025 arrests'
        ],
        sources: [
            { name: 'The Hacker News', url: 'https://thehackernews.com/2025/06/europol-dismantles-540-million.html' },
            { name: 'The Record', url: 'https://therecord.media/spain-europol-cryptocurrency-investment-scheme-takedown' }
        ],
        timeline: [
            { date: '2023', event: 'Investigation into fraud network begins' },
            { date: '2023-2025', event: 'Network operates using sophisticated pig butchering tactics' },
            { date: 'June 25, 2025', event: 'Five suspects arrested in Spain (3 Canary Islands, 2 Madrid)' },
            { date: 'June 30, 2025', event: 'Europol announces successful Operation Borrelli' }
        ],
        coordinates: [40.4168, -3.7038],
        image: null
    },
    {
        id: 'mozambique-tuna-bonds-2025',
        title: 'Mozambique "Tuna Bonds" Corruption',
        location: 'Mozambique / U.S.',
        state: null,
        amount: 2000000000,
        amountDisplay: '$2 Billion',
        year: '2013-2025',
        status: 'Sentenced',
        category: 'Investment Fraud',
        description: 'Former Mozambique Finance Minister Manuel Chang sentenced to 102 months for his role in the "hidden debt" scandal. Chang received $7 million in bribes to sign guarantees on $2.2 billion in fraudulent loans for maritime projects, plunging nearly 2 million Mozambicans into poverty.',
        defendants: 1,
        convictions: 1,
        keyFacts: [
            'One of Africa\'s largest corruption scandals',
            'Chang received $7M in bribes as Finance Minister',
            '$2.2 billion in loans for fake maritime/tuna fishing projects',
            'Nearly 2 million Mozambicans forced into poverty',
            'Arrested in 2018, extradited to US in 2023, sentenced January 2025'
        ],
        sources: [
            { name: 'DOJ Press Release', url: 'https://www.justice.gov/usao-edny/pr/former-finance-minister-mozambique-sentenced-102-months-imprisonment-his-role-2' },
            { name: 'OCCRP Report', url: 'https://www.occrp.org/en/news/ex-mozambique-finance-minister-sentenced-in-2b-tuna-bonds-fraud-scheme' }
        ],
        timeline: [
            { date: '2005-2015', event: 'Manuel Chang serves as Finance Minister' },
            { date: '2013-2016', event: '$2.2B in fraudulent loans secured, bribes paid' },
            { date: '2016', event: '"Hidden debt" exposed, financial crisis ensues' },
            { date: 'Dec 2018', event: 'Chang arrested in South Africa' },
            { date: 'July 2023', event: 'Extradited to United States' },
            { date: 'August 2024', event: 'Convicted after four-week trial' },
            { date: 'Jan 17, 2025', event: 'Sentenced to 102 months (8.5 years) in prison' }
        ],
        coordinates: [-25.9655, 32.5832],
        image: null
    },
    {
        id: 'credit-suisse-tax-fraud-2025',
        title: 'Credit Suisse Tax Evasion Scheme',
        location: 'Switzerland / U.S.',
        state: null,
        amount: 4000000000,
        amountDisplay: '$4+ Billion Hidden',
        year: '2010-2025',
        status: 'Guilty Plea, Settled',
        category: 'Tax Fraud',
        description: 'Credit Suisse Services AG admitted to conspiring with U.S. taxpayers to hide over $4 billion from the IRS in at least 475 undeclared offshore accounts. The bank breached its 2014 plea agreement and paid $510.6 million in penalties for helping wealthy Americans evade taxes over more than a decade.',
        defendants: 1,
        convictions: 1,
        keyFacts: [
            'Helped hide $4+ billion from IRS in 475+ offshore accounts',
            'Operated elaborate tax evasion system for wealthy clients',
            'Breached 2014 plea agreement ($2.5B fine), continued violations',
            'Paid $510.6 million in penalties, restitution, and fines',
            'Now owned by UBS after 2023 acquisition'
        ],
        sources: [
            { name: 'DOJ Announcement', url: 'https://www.justice.gov/opa/pr/credit-suisse-services-ag-admits-conspiring-us-taxpayers-hide-assets-and-income-offshore' },
            { name: 'IRS-CI Statement', url: 'https://www.irs.gov/compliance/criminal-investigation/credit-suisse-services-ag-admits-to-conspiring-with-us-taxpayers-to-hide-assets-and-income-in-offshore-accounts-and-admits-that-credit-suisse-breached-its-prior-plea-agreement' }
        ],
        timeline: [
            { date: 'Jan 2010-July 2021', event: 'Conspiracy to hide client assets from IRS' },
            { date: 'May 2014', event: 'First guilty plea, agrees to pay $2.5B fine' },
            { date: '2014-2021', event: 'Breaches plea agreement, continues violations' },
            { date: '2023', event: 'UBS acquires Credit Suisse' },
            { date: 'May 2025', event: 'Guilty plea to new charges, $510M penalty imposed' }
        ],
        coordinates: [47.3769, 8.5417],
        image: null
    },
    {
        id: 'pennsylvania-atm-ponzi-2025',
        title: 'Pennsylvania ATM Ponzi Scheme',
        location: 'Lititz, Pennsylvania',
        state: 'PA',
        amount: 770000000,
        amountDisplay: '$770 Million',
        year: '2017-2025',
        status: 'Indicted, Ongoing Prosecution',
        category: 'Investment Fraud',
        description: 'Daryl F. Heller indicted for operating a massive Ponzi scheme through Prestige ATM Funds and WF Velocity ATM Funds. Heller raised $770 million from 2,700 investors promising ATM investment returns, but misused funds for personal expenses, cannabis businesses, and paying earlier investors, resulting in $402 million in actual losses.',
        defendants: 1,
        convictions: 0,
        keyFacts: [
            '2,700 investors defrauded of $770 million total',
            'Promised 25% returns on ATM investments that never materialized',
            'Classic Ponzi: used new investor money to pay earlier investors',
            '$92M diverted to unrelated ATM company, $27M to cannabis businesses',
            'Payments stopped April 2024, company collapsed December 2024'
        ],
        sources: [
            { name: 'DOJ Indictment', url: 'https://www.justice.gov/usao-edpa/pr/lancaster-county-man-indicted-connection-massive-investment-fraud-scheme' },
            { name: 'SEC Charges', url: 'https://www.sec.gov/newsroom/press-releases/2025-111-sec-charges-pennsylvania-resident-his-companies-770-million-ponzi-scheme' }
        ],
        timeline: [
            { date: 'Jan 2017', event: 'Heller begins soliciting ATM fund investments' },
            { date: '2017-2023', event: 'Raises $770M from 2,700 investors with false promises' },
            { date: '2017-2024', event: 'Misuses funds for personal expenses and other businesses' },
            { date: 'April 2024', event: 'Monthly payments to investors suddenly stop' },
            { date: 'Dec 2024', event: 'Paramount Management goes out of business' },
            { date: 'Sept 2025', event: 'SEC and DOJ file charges, Heller arrested' }
        ],
        coordinates: [40.1545, -76.3052],
        image: null
    }
];

// Industry Classification System - Primary organization method
const FRAUD_INDUSTRIES = {
    financial_services: {
        name: 'Financial Services',
        description: 'Banks, investment firms, credit unions, payment processors',
        icon: '💰',
        color: '#3fb950',
        keywords: ['bank', 'investment', 'credit', 'securities', 'trading', 'finance', 'ponzi', 'pyramid', 'hedge fund', 'broker', 'mutual fund', 'stock', 'bond'],
        sources: ['SEC', 'FINRA', 'CFTC', 'OCC', 'Federal Reserve']
    },
    healthcare: {
        name: 'Healthcare',
        description: 'Hospitals, insurance, pharma, medical devices, telemedicine',
        icon: '🏥',
        color: '#1f6feb',
        keywords: ['healthcare', 'medicare', 'medicaid', 'hospital', 'pharma', 'medical', 'insurance', 'patient', 'doctor', 'clinic', 'prescription', 'opioid'],
        sources: ['HHS OIG', 'CMS', 'FDA', 'DEA']
    },
    cryptocurrency: {
        name: 'Cryptocurrency',
        description: 'Exchanges, DeFi, NFTs, blockchain projects, crypto scams',
        icon: '₿',
        color: '#f78166',
        keywords: ['crypto', 'bitcoin', 'ethereum', 'nft', 'blockchain', 'defi', 'exchange', 'wallet', 'token', 'coinbase', 'binance', 'mining'],
        sources: ['SEC', 'CFTC', 'FinCEN', 'FBI Cyber']
    },
    government: {
        name: 'Government',
        description: 'Federal/state programs, contracts, grants, relief funds',
        icon: '🏛️',
        color: '#d29922',
        keywords: ['government', 'federal', 'contract', 'grant', 'relief', 'stimulus', 'ppp', 'eidl', 'procurement', 'taxpayer', 'public funds'],
        sources: ['DOJ', 'GAO', 'Inspector General', 'GSA']
    },
    technology: {
        name: 'Technology',
        description: 'Software, SaaS, AI, cybersecurity, tech startups',
        icon: '💻',
        color: '#a371f7',
        keywords: ['software', 'saas', 'technology', 'startup', 'ai', 'cybersecurity', 'data breach', 'hack', 'artificial intelligence', 'deepfake', 'ransomware'],
        sources: ['FTC', 'FBI Cyber', 'CISA']
    },
    retail_ecommerce: {
        name: 'Retail & E-commerce',
        description: 'Online shopping, marketplaces, consumer goods',
        icon: '🛒',
        color: '#db6d28',
        keywords: ['shopping', 'ecommerce', 'retail', 'marketplace', 'amazon', 'ebay', 'consumer', 'product', 'online store', 'counterfeit'],
        sources: ['FTC', 'BBB', 'State AGs']
    },
    real_estate: {
        name: 'Real Estate',
        description: 'Property sales, mortgages, title fraud, rental scams',
        icon: '🏠',
        color: '#8b949e',
        keywords: ['real estate', 'property', 'mortgage', 'foreclosure', 'title', 'rental', 'housing', 'realtor', 'escrow', 'deed'],
        sources: ['HUD', 'CFPB', 'FBI']
    },
    telecommunications: {
        name: 'Telecommunications',
        description: 'Phone, internet, wireless providers, robocalls',
        icon: '📞',
        color: '#58a6ff',
        keywords: ['telecom', 'phone', 'robocall', 'wireless', 'internet', 'carrier', 'sim swap', 'spoofing', 'caller id'],
        sources: ['FCC', 'FTC']
    }
};

// Fraud Type Classification
const FRAUD_TYPES = {
    investment: {
        name: 'Investment Scams',
        icon: '📈',
        keywords: ['investment', 'ponzi', 'pyramid', 'securities']
    },
    identity_theft: {
        name: 'Identity Theft',
        icon: '🎭',
        keywords: ['identity theft', 'stolen identity', 'impersonation']
    },
    wire_fraud: {
        name: 'Wire Fraud',
        icon: '💸',
        keywords: ['wire fraud', 'wire transfer', 'bank transfer']
    },
    healthcare_fraud: {
        name: 'Healthcare Fraud',
        icon: '⚕️',
        keywords: ['medicare fraud', 'medicaid fraud', 'healthcare fraud']
    },
    tax_fraud: {
        name: 'Tax Fraud',
        icon: '📋',
        keywords: ['tax fraud', 'tax evasion', 'irs fraud']
    },
    crypto_scams: {
        name: 'Crypto Scams',
        icon: '₿',
        keywords: ['crypto scam', 'bitcoin scam', 'nft scam']
    },
    phishing: {
        name: 'Phishing/Spoofing',
        icon: '🎣',
        keywords: ['phishing', 'spoofing', 'fake email', 'impersonation']
    },
    ransomware: {
        name: 'Ransomware',
        icon: '🔒',
        keywords: ['ransomware', 'malware', 'encryption attack']
    },
    deepfake: {
        name: 'AI/Deepfake Fraud',
        icon: '🤖',
        keywords: ['deepfake', 'ai fraud', 'synthetic media', 'voice clone']
    },
    ponzi: {
        name: 'Ponzi/Pyramid Schemes',
        icon: '⚠️',
        keywords: ['ponzi', 'pyramid scheme', 'multi-level marketing']
    }
};

// Verified Official Data Sources - Direct RSS/APIs (no Google News intermediary)
const VERIFIED_SOURCES = {
    doj: {
        name: 'U.S. Department of Justice',
        rss: 'https://www.justice.gov/news/rss.xml',
        reliability: 'official',
        bias: 'none',
        updateFrequency: 'daily',
        enabled: true
    },
    sec: {
        name: 'Securities and Exchange Commission',
        rss: 'https://www.sec.gov/news/pressreleases.rss',
        reliability: 'official',
        bias: 'none',
        updateFrequency: 'daily',
        enabled: true
    },
    ftc: {
        name: 'Federal Trade Commission',
        rss: 'https://www.ftc.gov/feeds/ftc-press-releases.xml',
        reliability: 'official',
        bias: 'none',
        updateFrequency: 'daily',
        enabled: true
    },
    hhs_oig: {
        name: 'HHS Office of Inspector General',
        rss: 'https://oig.hhs.gov/rss/oignews.xml',
        reliability: 'official',
        bias: 'none',
        updateFrequency: 'weekly',
        enabled: true
    },
    fbi: {
        name: 'Federal Bureau of Investigation',
        rss: 'https://www.fbi.gov/feeds/fbi-news',
        reliability: 'official',
        bias: 'none',
        updateFrequency: 'daily',
        enabled: true
    },
    fcc: {
        name: 'Federal Communications Commission',
        rss: 'https://www.fcc.gov/news/rss.xml',
        reliability: 'official',
        bias: 'none',
        updateFrequency: 'daily',
        enabled: true
    }
};

// Category configuration for map visualization (Legacy - will be phased out)
const FRAUD_CATEGORIES = {
    general: {
        name: 'General Fraud',
        color: '#58a6ff'
    },
    alerts: {
        name: 'Alerts & Warnings',
        color: '#f85149'
    },
    financial: {
        name: 'Financial Fraud',
        color: '#3fb950'
    },
    law_enforcement: {
        name: 'Law Enforcement',
        color: '#d29922'
    },
    cybersecurity: {
        name: 'Cybersecurity',
        color: '#db6d28'
    }
};

const CONFIG = {
    // Refresh interval in milliseconds (5 minutes)
    REFRESH_INTERVAL: 5 * 60 * 1000,

    // CFPB API Configuration
    CFPB: {
        BASE_URL: 'https://www.consumerfinance.gov/data-research/consumer-complaints/search/api/v1/',
        DEFAULT_SIZE: 50,
        DATE_RANGE_DAYS: 30
    },

    // RSS to JSON converter
    RSS2JSON_API: 'https://api.rss2json.com/v1/api.json?rss_url=',

    // CORS Proxies (fallbacks) - try multiple options
    CORS_PROXIES: [
        'https://api.allorigins.win/raw?url=',
        'https://corsproxy.io/?',
        'https://api.codetabs.com/v1/proxy?quest='
    ],

    // Phishing feeds
    PHISHING: {
        OPENPHISH: 'https://openphish.com/feed.txt',
        // PhishTank requires API key - placeholder
        PHISHTANK: 'http://data.phishtank.com/data/online-valid.json'
    },

    // GDELT API for fraud-related news
    GDELT: {
        BASE_URL: 'https://api.gdeltproject.org/api/v2/doc/doc',
        FRAUD_QUERY: 'fraud OR scam OR "ponzi scheme" OR "wire fraud"'
    },

    // NewsAPI.org Configuration (free tier: 100 requests/day)
    // API key loaded from config.local.js (not committed to repo)
    NEWSAPI: {
        API_KEY: (typeof LOCAL_CONFIG !== 'undefined' && LOCAL_CONFIG.NEWSAPI_KEY) || '',
        BASE_URL: 'https://newsapi.org/v2/everything',
        QUERIES: ['fraud', 'scam', 'ponzi scheme', 'wire fraud', 'identity theft'],
        PAGE_SIZE: 20,
        LANGUAGE: 'en',
        // Cache NewsAPI results longer to stay within rate limits
        CACHE_DURATION: 30 * 60 * 1000  // 30 minutes
    }
};

// RSS Feeds for fraud/scam news
// Note: Many government feeds block third-party services, so we use Google News RSS as reliable alternatives
const FRAUD_RSS_FEEDS = {
    // Google News searches - reliable and comprehensive
    fraud_news: {
        url: 'https://news.google.com/rss/search?q=fraud+scam+when:7d&hl=en-US&gl=US&ceid=US:en',
        name: 'Fraud & Scam News',
        category: 'general',
        useProxy: false
    },
    ftc_news: {
        url: 'https://news.google.com/rss/search?q=FTC+consumer+protection+when:7d&hl=en-US&gl=US&ceid=US:en',
        name: 'FTC News',
        category: 'alerts',
        useProxy: false
    },
    sec_enforcement: {
        url: 'https://news.google.com/rss/search?q=SEC+enforcement+fraud+when:7d&hl=en-US&gl=US&ceid=US:en',
        name: 'SEC Enforcement',
        category: 'financial',
        useProxy: false
    },
    doj_fraud: {
        url: 'https://news.google.com/rss/search?q=DOJ+fraud+indictment+when:7d&hl=en-US&gl=US&ceid=US:en',
        name: 'DOJ Fraud Cases',
        category: 'law_enforcement',
        useProxy: false
    },
    cyber_fraud: {
        url: 'https://news.google.com/rss/search?q=cybercrime+phishing+data+breach+when:7d&hl=en-US&gl=US&ceid=US:en',
        name: 'Cyber Fraud',
        category: 'cybersecurity',
        useProxy: false
    },
    investment_scams: {
        url: 'https://news.google.com/rss/search?q=investment+scam+ponzi+scheme+when:7d&hl=en-US&gl=US&ceid=US:en',
        name: 'Investment Scams',
        category: 'financial',
        useProxy: false
    },
    identity_theft: {
        url: 'https://news.google.com/rss/search?q=identity+theft+when:7d&hl=en-US&gl=US&ceid=US:en',
        name: 'Identity Theft',
        category: 'alerts',
        useProxy: false
    },

    // Neutral wire services - AP News and Reuters
    ap_fraud: {
        url: 'https://news.google.com/rss/search?q=site:apnews.com+fraud+OR+scam+when:14d&hl=en-US&gl=US&ceid=US:en',
        name: 'AP News',
        category: 'general',
        useProxy: false,
        priority: true
    },
    reuters_fraud: {
        url: 'https://news.google.com/rss/search?q=site:reuters.com+fraud+crime+when:14d&hl=en-US&gl=US&ceid=US:en',
        name: 'Reuters',
        category: 'general',
        useProxy: false,
        priority: true
    },

    // DOJ and FBI official news
    doj_press: {
        url: 'https://news.google.com/rss/search?q=site:justice.gov+fraud+when:30d&hl=en-US&gl=US&ceid=US:en',
        name: 'DOJ Official',
        category: 'law_enforcement',
        useProxy: false,
        priority: true
    },
    fbi_fraud: {
        url: 'https://news.google.com/rss/search?q=site:fbi.gov+fraud+when:30d&hl=en-US&gl=US&ceid=US:en',
        name: 'FBI',
        category: 'law_enforcement',
        useProxy: false,
        priority: true
    },

    // State-specific fraud news (Minnesota focus)
    minnesota_fraud: {
        url: 'https://news.google.com/rss/search?q=Minnesota+fraud+OR+"Feeding+Our+Future"+when:30d&hl=en-US&gl=US&ceid=US:en',
        name: 'Minnesota Fraud',
        category: 'alerts',
        useProxy: false,
        priority: true
    },

    // Court records and legal news
    court_fraud: {
        url: 'https://news.google.com/rss/search?q=federal+court+fraud+sentenced+when:7d&hl=en-US&gl=US&ceid=US:en',
        name: 'Court Cases',
        category: 'law_enforcement',
        useProxy: false
    },

    // COVID relief fraud specifically
    covid_fraud: {
        url: 'https://news.google.com/rss/search?q=COVID+relief+fraud+OR+PPP+fraud+OR+pandemic+fraud+when:14d&hl=en-US&gl=US&ceid=US:en',
        name: 'COVID Relief Fraud',
        category: 'alerts',
        useProxy: false,
        priority: true
    },

    // ============================================
    // Additional Industry-Specific Feeds
    // ============================================

    // Healthcare Industry
    medicare_fraud: {
        url: 'https://news.google.com/rss/search?q=medicare+fraud+OR+medicaid+fraud+when:14d&hl=en-US&gl=US&ceid=US:en',
        name: 'Medicare/Medicaid Fraud',
        category: 'alerts',
        useProxy: false,
        industry: 'healthcare'
    },
    pharma_fraud: {
        url: 'https://news.google.com/rss/search?q=pharmaceutical+fraud+OR+drug+kickback+when:14d&hl=en-US&gl=US&ceid=US:en',
        name: 'Pharma Fraud',
        category: 'alerts',
        useProxy: false,
        industry: 'healthcare'
    },
    hhs_oig_news: {
        url: 'https://news.google.com/rss/search?q=site:oig.hhs.gov+fraud+when:30d&hl=en-US&gl=US&ceid=US:en',
        name: 'HHS OIG',
        category: 'law_enforcement',
        useProxy: false,
        priority: true,
        industry: 'healthcare'
    },

    // Cryptocurrency Industry
    crypto_scam: {
        url: 'https://news.google.com/rss/search?q=cryptocurrency+scam+OR+bitcoin+fraud+OR+crypto+theft+when:7d&hl=en-US&gl=US&ceid=US:en',
        name: 'Crypto Scams',
        category: 'financial',
        useProxy: false,
        industry: 'cryptocurrency'
    },
    nft_fraud: {
        url: 'https://news.google.com/rss/search?q=NFT+scam+OR+NFT+fraud+OR+rug+pull+when:14d&hl=en-US&gl=US&ceid=US:en',
        name: 'NFT Fraud',
        category: 'financial',
        useProxy: false,
        industry: 'cryptocurrency'
    },
    defi_hack: {
        url: 'https://news.google.com/rss/search?q=DeFi+hack+OR+crypto+exchange+hack+when:14d&hl=en-US&gl=US&ceid=US:en',
        name: 'DeFi Hacks',
        category: 'cybersecurity',
        useProxy: false,
        industry: 'cryptocurrency'
    },

    // Financial Services Industry
    bank_fraud: {
        url: 'https://news.google.com/rss/search?q=bank+fraud+OR+wire+fraud+OR+embezzlement+when:7d&hl=en-US&gl=US&ceid=US:en',
        name: 'Bank Fraud',
        category: 'financial',
        useProxy: false,
        industry: 'financial_services'
    },
    finra_news: {
        url: 'https://news.google.com/rss/search?q=site:finra.org+fraud+OR+enforcement+when:30d&hl=en-US&gl=US&ceid=US:en',
        name: 'FINRA',
        category: 'financial',
        useProxy: false,
        priority: true,
        industry: 'financial_services'
    },
    mortgage_fraud: {
        url: 'https://news.google.com/rss/search?q=mortgage+fraud+OR+loan+fraud+when:14d&hl=en-US&gl=US&ceid=US:en',
        name: 'Mortgage Fraud',
        category: 'financial',
        useProxy: false,
        industry: 'real_estate'
    },

    // Government/Public Sector
    government_fraud: {
        url: 'https://news.google.com/rss/search?q=government+contractor+fraud+OR+federal+grant+fraud+when:14d&hl=en-US&gl=US&ceid=US:en',
        name: 'Gov Contract Fraud',
        category: 'law_enforcement',
        useProxy: false,
        industry: 'government'
    },
    gao_fraud: {
        url: 'https://news.google.com/rss/search?q=site:gao.gov+fraud+when:30d&hl=en-US&gl=US&ceid=US:en',
        name: 'GAO Reports',
        category: 'law_enforcement',
        useProxy: false,
        priority: true,
        industry: 'government'
    },

    // Technology Industry
    tech_fraud: {
        url: 'https://news.google.com/rss/search?q=tech+startup+fraud+OR+software+fraud+OR+SaaS+scam+when:14d&hl=en-US&gl=US&ceid=US:en',
        name: 'Tech Fraud',
        category: 'cybersecurity',
        useProxy: false,
        industry: 'technology'
    },
    ai_deepfake: {
        url: 'https://news.google.com/rss/search?q=deepfake+fraud+OR+AI+scam+OR+voice+clone+fraud+when:14d&hl=en-US&gl=US&ceid=US:en',
        name: 'AI/Deepfake Fraud',
        category: 'cybersecurity',
        useProxy: false,
        industry: 'technology'
    },
    ransomware_news: {
        url: 'https://news.google.com/rss/search?q=ransomware+attack+OR+cyber+extortion+when:7d&hl=en-US&gl=US&ceid=US:en',
        name: 'Ransomware',
        category: 'cybersecurity',
        useProxy: false,
        industry: 'technology'
    },

    // Retail & E-commerce Industry
    ecommerce_fraud: {
        url: 'https://news.google.com/rss/search?q=online+shopping+scam+OR+ecommerce+fraud+OR+fake+website+when:7d&hl=en-US&gl=US&ceid=US:en',
        name: 'E-commerce Scams',
        category: 'alerts',
        useProxy: false,
        industry: 'retail_ecommerce'
    },
    counterfeit_news: {
        url: 'https://news.google.com/rss/search?q=counterfeit+goods+OR+fake+products+fraud+when:14d&hl=en-US&gl=US&ceid=US:en',
        name: 'Counterfeit Goods',
        category: 'alerts',
        useProxy: false,
        industry: 'retail_ecommerce'
    },

    // Real Estate Industry
    real_estate_scam: {
        url: 'https://news.google.com/rss/search?q=real+estate+scam+OR+rental+fraud+OR+title+fraud+when:14d&hl=en-US&gl=US&ceid=US:en',
        name: 'Real Estate Scams',
        category: 'alerts',
        useProxy: false,
        industry: 'real_estate'
    },

    // Telecommunications Industry
    robocall_scam: {
        url: 'https://news.google.com/rss/search?q=robocall+scam+OR+phone+scam+OR+spoofing+when:7d&hl=en-US&gl=US&ceid=US:en',
        name: 'Robocall Scams',
        category: 'alerts',
        useProxy: false,
        industry: 'telecommunications'
    },
    sim_swap: {
        url: 'https://news.google.com/rss/search?q=SIM+swap+fraud+OR+phone+number+hijack+when:14d&hl=en-US&gl=US&ceid=US:en',
        name: 'SIM Swap Fraud',
        category: 'cybersecurity',
        useProxy: false,
        industry: 'telecommunications'
    },
    fcc_enforcement: {
        url: 'https://news.google.com/rss/search?q=site:fcc.gov+fraud+OR+enforcement+when:30d&hl=en-US&gl=US&ceid=US:en',
        name: 'FCC Enforcement',
        category: 'law_enforcement',
        useProxy: false,
        priority: true,
        industry: 'telecommunications'
    },

    // State Attorney General News
    ny_ag_fraud: {
        url: 'https://news.google.com/rss/search?q=site:ag.ny.gov+fraud+when:30d&hl=en-US&gl=US&ceid=US:en',
        name: 'NY Attorney General',
        category: 'law_enforcement',
        useProxy: false,
        priority: true
    },
    ca_ag_fraud: {
        url: 'https://news.google.com/rss/search?q=site:oag.ca.gov+fraud+when:30d&hl=en-US&gl=US&ceid=US:en',
        name: 'CA Attorney General',
        category: 'law_enforcement',
        useProxy: false,
        priority: true
    },
    tx_ag_fraud: {
        url: 'https://news.google.com/rss/search?q=site:texasattorneygeneral.gov+fraud+when:30d&hl=en-US&gl=US&ceid=US:en',
        name: 'TX Attorney General',
        category: 'law_enforcement',
        useProxy: false,
        priority: true
    },

    // Additional General Fraud News
    elder_fraud: {
        url: 'https://news.google.com/rss/search?q=elder+fraud+OR+senior+scam+OR+romance+scam+when:7d&hl=en-US&gl=US&ceid=US:en',
        name: 'Elder Fraud',
        category: 'alerts',
        useProxy: false
    },
    money_laundering: {
        url: 'https://news.google.com/rss/search?q=money+laundering+charges+OR+financial+crime+when:7d&hl=en-US&gl=US&ceid=US:en',
        name: 'Money Laundering',
        category: 'financial',
        useProxy: false
    },
    bec_scam: {
        url: 'https://news.google.com/rss/search?q=business+email+compromise+OR+BEC+scam+when:14d&hl=en-US&gl=US&ceid=US:en',
        name: 'BEC Scams',
        category: 'cybersecurity',
        useProxy: false
    }
};

// CFPB Product categories
const CFPB_PRODUCTS = [
    'Credit card',
    'Mortgage',
    'Bank account or service',
    'Credit reporting',
    'Debt collection',
    'Student loan',
    'Vehicle loan or lease',
    'Money transfer, virtual currency, or money service',
    'Payday loan, title loan, or personal loan',
    'Prepaid card'
];

// High-impact keywords for alerts
const ALERT_KEYWORDS = [
    'ponzi',
    'wire fraud',
    'phishing',
    'identity theft',
    'indictment',
    'charged',
    'arrested',
    'fraud scheme',
    'cryptocurrency scam',
    'investment fraud',
    'money laundering',
    'sec action',
    'enforcement action',
    'consumer alert',
    'data breach'
];

// US State codes for mapping
const US_STATES = {
    'AL': 'Alabama', 'AK': 'Alaska', 'AZ': 'Arizona', 'AR': 'Arkansas',
    'CA': 'California', 'CO': 'Colorado', 'CT': 'Connecticut', 'DE': 'Delaware',
    'FL': 'Florida', 'GA': 'Georgia', 'HI': 'Hawaii', 'ID': 'Idaho',
    'IL': 'Illinois', 'IN': 'Indiana', 'IA': 'Iowa', 'KS': 'Kansas',
    'KY': 'Kentucky', 'LA': 'Louisiana', 'ME': 'Maine', 'MD': 'Maryland',
    'MA': 'Massachusetts', 'MI': 'Michigan', 'MN': 'Minnesota', 'MS': 'Mississippi',
    'MO': 'Missouri', 'MT': 'Montana', 'NE': 'Nebraska', 'NV': 'Nevada',
    'NH': 'New Hampshire', 'NJ': 'New Jersey', 'NM': 'New Mexico', 'NY': 'New York',
    'NC': 'North Carolina', 'ND': 'North Dakota', 'OH': 'Ohio', 'OK': 'Oklahoma',
    'OR': 'Oregon', 'PA': 'Pennsylvania', 'RI': 'Rhode Island', 'SC': 'South Carolina',
    'SD': 'South Dakota', 'TN': 'Tennessee', 'TX': 'Texas', 'UT': 'Utah',
    'VT': 'Vermont', 'VA': 'Virginia', 'WA': 'Washington', 'WV': 'West Virginia',
    'WI': 'Wisconsin', 'WY': 'Wyoming', 'DC': 'District of Columbia'
};

// US State coordinates (lat, lng) for map markers
const US_STATE_COORDS = {
    'AL': [32.806671, -86.791130], 'AK': [61.370716, -152.404419],
    'AZ': [33.729759, -111.431221], 'AR': [34.969704, -92.373123],
    'CA': [36.116203, -119.681564], 'CO': [39.059811, -105.311104],
    'CT': [41.597782, -72.755371], 'DE': [39.318523, -75.507141],
    'FL': [27.766279, -81.686783], 'GA': [33.040619, -83.643074],
    'HI': [21.094318, -157.498337], 'ID': [44.240459, -114.478828],
    'IL': [40.349457, -88.986137], 'IN': [39.849426, -86.258278],
    'IA': [42.011539, -93.210526], 'KS': [38.526600, -96.726486],
    'KY': [37.668140, -84.670067], 'LA': [31.169546, -91.867805],
    'ME': [44.693947, -69.381927], 'MD': [39.063946, -76.802101],
    'MA': [42.230171, -71.530106], 'MI': [43.326618, -84.536095],
    'MN': [45.694454, -93.900192], 'MS': [32.741646, -89.678696],
    'MO': [38.456085, -92.288368], 'MT': [46.921925, -110.454353],
    'NE': [41.125370, -98.268082], 'NV': [38.313515, -117.055374],
    'NH': [43.452492, -71.563896], 'NJ': [40.298904, -74.521011],
    'NM': [34.840515, -106.248482], 'NY': [42.165726, -74.948051],
    'NC': [35.630066, -79.806419], 'ND': [47.528912, -99.784012],
    'OH': [40.388783, -82.764915], 'OK': [35.565342, -96.928917],
    'OR': [44.572021, -122.070938], 'PA': [40.590752, -77.209755],
    'RI': [41.680893, -71.511780], 'SC': [33.856892, -80.945007],
    'SD': [44.299782, -99.438828], 'TN': [35.747845, -86.692345],
    'TX': [31.054487, -97.563461], 'UT': [40.150032, -111.862434],
    'VT': [44.045876, -72.710686], 'VA': [37.769337, -78.169968],
    'WA': [47.400902, -121.490494], 'WV': [38.491226, -80.954453],
    'WI': [44.268543, -89.616508], 'WY': [42.755966, -107.302490],
    'DC': [38.897438, -77.026817]
};

// Major US cities coordinates for location extraction
const US_CITIES = {
    'new york': [40.712776, -74.005974], 'los angeles': [34.052235, -118.243683],
    'chicago': [41.878113, -87.629799], 'houston': [29.760427, -95.369804],
    'phoenix': [33.448377, -112.074037], 'philadelphia': [39.952583, -75.165222],
    'san antonio': [29.424122, -98.493628], 'san diego': [32.715738, -117.161084],
    'dallas': [32.776664, -96.796988], 'san jose': [37.338208, -121.886329],
    'austin': [30.267153, -97.743061], 'jacksonville': [30.332184, -81.655651],
    'fort worth': [32.755488, -97.330766], 'columbus': [39.961176, -82.998794],
    'charlotte': [35.227087, -80.843127], 'san francisco': [37.774929, -122.419416],
    'indianapolis': [39.768403, -86.158068], 'seattle': [47.606209, -122.332071],
    'denver': [39.739236, -104.990251], 'boston': [42.360082, -71.058880],
    'detroit': [42.331427, -83.045754], 'nashville': [36.162664, -86.781602],
    'portland': [45.505106, -122.675026], 'las vegas': [36.169941, -115.139830],
    'memphis': [35.149534, -90.048980], 'louisville': [38.252665, -85.758456],
    'baltimore': [39.290385, -76.612189], 'milwaukee': [43.038902, -87.906474],
    'albuquerque': [35.085334, -106.605553], 'tucson': [32.222607, -110.974711],
    'fresno': [36.737798, -119.787125], 'sacramento': [38.581572, -121.494400],
    'atlanta': [33.748995, -84.387982], 'miami': [25.761680, -80.191790],
    'oakland': [37.804364, -122.271114], 'minneapolis': [44.977753, -93.265011],
    'tulsa': [36.153982, -95.992775], 'cleveland': [41.499320, -81.694361],
    'wichita': [37.687176, -97.330053], 'arlington': [32.735687, -97.108066],
    'new orleans': [29.951066, -90.071532], 'bakersfield': [35.373292, -119.018713],
    'tampa': [27.950575, -82.457178], 'honolulu': [21.306944, -157.858333],
    'anaheim': [33.836594, -117.914299], 'aurora': [39.729432, -104.831917],
    'santa ana': [33.745573, -117.867834], 'st. louis': [38.627003, -90.199404],
    'pittsburgh': [40.440625, -79.995886], 'riverside': [33.953350, -117.396156],
    'corpus christi': [27.800583, -97.396381], 'lexington': [38.040584, -84.503716],
    'anchorage': [61.218056, -149.900278], 'stockton': [37.957702, -121.290780],
    'cincinnati': [39.103118, -84.512020], 'st. paul': [44.953703, -93.089958],
    'toledo': [41.663938, -83.555212], 'greensboro': [36.072635, -79.791975],
    'newark': [40.735657, -74.172367], 'plano': [33.019844, -96.698883],
    'henderson': [36.039525, -114.981721], 'lincoln': [40.813616, -96.702598],
    'buffalo': [42.886447, -78.878369], 'jersey city': [40.728157, -74.077644],
    'chula vista': [32.640054, -117.084196], 'fort wayne': [41.079273, -85.139351],
    'orlando': [28.538335, -81.379237], 'st. petersburg': [27.773056, -82.679999],
    'chandler': [33.306160, -111.841250], 'laredo': [27.506407, -99.507370],
    'norfolk': [36.850769, -76.285873], 'durham': [35.994033, -78.898619],
    'madison': [43.073052, -89.401230], 'lubbock': [33.577863, -101.855166],
    'irvine': [33.683947, -117.794694], 'winston-salem': [36.099861, -80.244216],
    'glendale': [33.538652, -112.185990], 'garland': [32.912624, -96.638885],
    'hialeah': [25.857597, -80.278107], 'reno': [39.529633, -119.813803],
    'chesapeake': [36.768207, -76.287491], 'gilbert': [33.352829, -111.789027],
    'baton rouge': [30.458283, -91.140320], 'irving': [32.814018, -96.948895],
    'scottsdale': [33.494170, -111.926052], 'north las vegas': [36.198859, -115.117501],
    'fremont': [37.548270, -121.988571], 'boise': [43.615019, -116.202316],
    'richmond': [37.540725, -77.436048], 'san bernardino': [34.108345, -117.289765],
    'birmingham': [33.520661, -86.802490], 'spokane': [47.658780, -117.426047],
    'rochester': [43.161030, -77.610922], 'des moines': [41.586105, -93.624823],
    'modesto': [37.639097, -120.996878], 'fayetteville': [36.062572, -94.157433],
    'tacoma': [47.252877, -122.444291], 'oxnard': [34.197505, -119.177052],
    'fontana': [34.092234, -117.435051], 'columbus': [32.460976, -84.987709],
    'montgomery': [32.366805, -86.299969], 'moreno valley': [33.942465, -117.229648],
    'shreveport': [32.525152, -93.750179], 'aurora': [41.760584, -88.320075],
    'yonkers': [40.931210, -73.898747], 'akron': [41.081445, -81.519005],
    'huntington beach': [33.660297, -117.999227], 'little rock': [34.746483, -92.289597],
    'augusta': [33.470972, -81.974870], 'amarillo': [35.221997, -101.831297],
    'glendale': [34.142508, -118.255075], 'mobile': [30.695366, -88.039891],
    'grand rapids': [42.963360, -85.668086], 'salt lake city': [40.760779, -111.891047],
    'tallahassee': [30.438256, -84.280733], 'huntsville': [34.730369, -86.586104],
    'grand prairie': [32.745964, -96.997783], 'knoxville': [35.960638, -83.920739],
    'worcester': [42.262593, -71.802293], 'newport news': [37.086544, -76.473122],
    'brownsville': [25.901747, -97.497484], 'overland park': [38.982231, -94.670792],
    'santa clarita': [34.391663, -118.542586], 'providence': [41.824009, -71.412834],
    'garden grove': [33.774270, -117.937996], 'chattanooga': [35.045631, -85.309677],
    'oceanside': [33.195873, -117.379483], 'jackson': [32.298757, -90.184810],
    'fort lauderdale': [26.122439, -80.143378], 'santa rosa': [38.440429, -122.714055],
    'rancho cucamonga': [34.106400, -117.593109], 'port st. lucie': [27.293689, -80.350250],
    'tempe': [33.425510, -111.940005], 'ontario': [34.063344, -117.650888],
    'vancouver': [45.638728, -122.661486], 'cape coral': [26.562849, -81.949530],
    'sioux falls': [43.549969, -96.700327], 'springfield': [37.215326, -93.298286],
    'peoria': [33.580597, -112.237381], 'pembroke pines': [26.007840, -80.296394],
    'elk grove': [38.408671, -121.371617], 'salem': [44.942898, -123.035096],
    'lancaster': [34.698621, -118.136011], 'corona': [33.875293, -117.566437],
    'eugene': [44.052069, -123.086754], 'palmdale': [34.579434, -118.116461],
    'salinas': [36.677737, -121.655501], 'springfield': [39.781721, -89.650148],
    'pasadena': [34.147785, -118.144516], 'fort collins': [40.585260, -105.084423],
    'hayward': [37.668820, -122.080795], 'pomona': [34.055103, -117.752453],
    'cary': [35.791543, -78.781166], 'rockford': [42.271131, -89.093995],
    'alexandria': [38.804836, -77.046921], 'escondido': [33.119207, -117.086421],
    'mckinney': [33.197246, -96.639870], 'kansas city': [39.099727, -94.578567],
    'joliet': [41.525031, -88.081725], 'sunnyvale': [37.368830, -122.036350],
    'torrance': [33.835849, -118.340629], 'bridgeport': [41.186714, -73.195483],
    'lakewood': [39.704563, -105.081406], 'hollywood': [26.011202, -80.149490],
    'paterson': [40.916760, -74.171807], 'naperville': [41.785637, -88.147257],
    'syracuse': [43.048122, -76.147424], 'mesquite': [32.766718, -96.599472],
    'dayton': [39.758948, -84.191607], 'savannah': [32.083542, -81.099834],
    'clarksville': [36.529863, -87.359505], 'orange': [33.787794, -117.853112],
    'pasadena': [29.691063, -95.209099], 'fullerton': [33.870293, -117.924348],
    'killeen': [31.117119, -97.727796], 'frisco': [33.150674, -96.823612],
    'hampton': [37.029873, -76.345245], 'mcallen': [26.203407, -98.230012],
    'warren': [42.514786, -83.014717], 'bellevue': [47.610378, -122.200676],
    'west valley city': [40.691613, -112.001050], 'columbia': [34.000710, -81.034814],
    'olathe': [38.881401, -94.819184], 'sterling heights': [42.580311, -83.030200],
    'new haven': [41.308274, -72.927884], 'miramar': [25.987306, -80.232311],
    'waco': [31.549333, -97.146670], 'thousand oaks': [34.170560, -118.837594],
    'cedar rapids': [42.008265, -91.644040], 'charleston': [32.776475, -79.931051],
    'visalia': [36.330228, -119.292060], 'topeka': [39.048760, -95.677956],
    'elizabeth': [40.663923, -74.210679], 'gainesville': [29.651634, -82.324826],
    'thornton': [39.868066, -104.972108], 'roseville': [38.752125, -121.288010],
    'carrollton': [32.953563, -96.890145], 'coral springs': [26.271191, -80.270600],
    'stamford': [41.053429, -73.538734], 'simi valley': [34.269447, -118.781479],
    'concord': [37.977979, -122.031073], 'hartford': [41.763711, -72.685093],
    'kent': [47.380932, -122.234840], 'lafayette': [30.224089, -92.019843],
    'midland': [31.997345, -102.077917], 'surprise': [33.631088, -112.452971],
    'denton': [33.214841, -97.133069], 'victorville': [34.536420, -117.291153],
    'evansville': [37.971558, -87.571090], 'santa clara': [37.354108, -121.955236],
    'abilene': [32.448736, -99.733144], 'athens': [33.961010, -83.378303],
    'vallejo': [38.104086, -122.256637], 'allentown': [40.608257, -75.490183],
    'norman': [35.220280, -97.443556], 'beaumont': [30.080174, -94.126556],
    'independence': [39.091091, -94.415505], 'murfreesboro': [35.845619, -86.390257],
    'ann arbor': [42.280826, -83.743038], 'springfield': [42.101483, -72.589811],
    'berkeley': [37.871594, -122.272743], 'peoria': [40.693604, -89.588986],
    'provo': [40.233844, -111.658534], 'el monte': [34.068621, -118.027567],
    'columbia': [38.951705, -92.334072], 'lansing': [42.732535, -84.555535],
    'fargo': [46.877186, -96.789803], 'downey': [33.940015, -118.132626],
    'costa mesa': [33.664030, -117.903427], 'wilmington': [34.225727, -77.944710],
    'arvada': [39.802763, -105.087485], 'inglewood': [33.961680, -118.353132],
    'miami gardens': [25.942070, -80.245608], 'carlsbad': [33.158093, -117.350594],
    'westminster': [39.836653, -105.037205], 'rochester': [44.023445, -92.469898],
    'odessa': [31.845682, -102.367649], 'manchester': [42.995640, -71.454789],
    'elgin': [42.037350, -88.281203], 'west jordan': [40.609681, -111.939087],
    'round rock': [30.508255, -97.678896], 'clearwater': [27.965853, -82.800102],
    'waterbury': [41.558153, -73.051497], 'gresham': [45.498274, -122.431210],
    'fairfield': [38.249353, -122.039966], 'billings': [45.783287, -108.500690],
    'lowell': [42.633425, -71.316170], 'san buenaventura': [34.278729, -119.293185],
    'pueblo': [38.254448, -104.609142], 'high point': [35.955871, -80.005345],
    'west covina': [34.068621, -117.938951], 'murrieta': [33.553913, -117.213597],
    'cambridge': [42.373616, -71.109734], 'antioch': [38.004970, -121.805794],
    'temecula': [33.493697, -117.148369], 'norwalk': [33.902237, -118.081733],
    'centennial': [39.579155, -104.876892], 'everett': [47.978985, -122.202080],
    'palm bay': [28.034462, -80.588659], 'wichita falls': [33.913712, -98.493386],
    'green bay': [44.519159, -88.019826], 'daly city': [37.687923, -122.470207],
    'burbank': [34.180839, -118.308966], 'richardson': [32.948334, -96.729843],
    'pompano beach': [26.237861, -80.124767], 'north charleston': [32.885390, -80.016716],
    'broken arrow': [36.060949, -95.781364], 'boulder': [40.014986, -105.270546],
    'west palm beach': [26.715534, -80.053375], 'santa maria': [34.953050, -120.435719],
    'el cajon': [32.794773, -116.962526], 'davenport': [41.523643, -90.577637],
    'rialto': [34.106403, -117.370341], 'las cruces': [32.349799, -106.760829],
    'san mateo': [37.562992, -122.325525], 'lewisville': [33.046233, -96.994174],
    'south bend': [41.676355, -86.251990], 'lakeland': [28.039465, -81.949806],
    'erie': [42.129223, -80.085059], 'tyler': [32.351261, -95.301063],
    'pearland': [29.563567, -95.286047], 'college station': [30.627977, -96.334407],
    'kenosha': [42.584744, -87.821190], 'sandy springs': [33.924107, -84.378448],
    'clovis': [36.825231, -119.702618], 'flint': [43.012527, -83.687456],
    'roanoke': [37.270969, -79.941429], 'albany': [42.651679, -73.754968],
    'jurupa valley': [33.985219, -117.485543], 'compton': [33.895849, -118.220071],
    'san angelo': [31.463812, -100.437050], 'hillsboro': [45.522889, -122.989827],
    'lawton': [34.608620, -98.390381], 'renton': [47.482876, -122.217063],
    'vista': [33.200105, -117.242470], 'davie': [26.076546, -80.252107],
    'greeley': [40.423142, -104.709103], 'mission viejo': [33.600139, -117.672027],
    'portsmouth': [36.835426, -76.298271], 'newport beach': [33.618912, -117.928948],
    'vacaville': [38.356577, -121.987744], 'brockton': [42.083432, -71.018379],
    'quincy': [42.252876, -71.002277], 'sparks': [39.534849, -119.752678],
    'yakima': [46.602070, -120.505898], 'lee\'s summit': [38.910835, -94.382171],
    'federal way': [47.322455, -122.312576], 'santa cruz': [36.974117, -122.030792],
    'carson': [33.831595, -118.281941], 'hesperia': [34.426410, -117.300866],
    'santa monica': [34.019454, -118.491190], 'long beach': [33.770050, -118.193741]
};

// ============================================
// Government Funding Impact Configuration
// ============================================

const FUNDING_IMPACT_CONFIG = {
    // USASpending API - Federal spending by state
    USASPENDING: {
        BASE_URL: 'https://api.usaspending.gov/api/v2/search/spending_by_geography/',
        FISCAL_YEAR: 2024
    },

    // GeoJSON for US States choropleth
    US_STATES_GEOJSON_URL: 'data/us-states.geojson',
    US_STATES_GEOJSON_CDN: 'https://raw.githubusercontent.com/PublicaMundi/MappingAPI/master/data/geojson/us-states.json',

    // Cache duration (24 hours in milliseconds)
    CACHE_DURATION: 24 * 60 * 60 * 1000,

    // Impact percentage color scale (yellow to red gradient)
    IMPACT_COLORS: {
        THRESHOLDS: [0, 0.1, 0.25, 0.5, 1, 2, 5, 10],
        COLORS: ['#FFEDA0', '#FED976', '#FEB24C', '#FD8D3C', '#FC4E2A', '#E31A1C', '#BD0026', '#800026']
    }
};

// FTC Consumer Sentinel Fraud Data by State (2024)
// Source: FTC Consumer Sentinel Network Data Book 2024
// Note: FTC does not provide a public API - this is static data from annual report
const FTC_FRAUD_DATA_2024 = {
    'AL': { losses: 156000000, reports: 42000 },
    'AK': { losses: 28000000, reports: 8500 },
    'AZ': { losses: 298000000, reports: 89000 },
    'AR': { losses: 87000000, reports: 26000 },
    'CA': { losses: 1850000000, reports: 485000 },
    'CO': { losses: 245000000, reports: 72000 },
    'CT': { losses: 178000000, reports: 48000 },
    'DE': { losses: 65000000, reports: 18000 },
    'FL': { losses: 1420000000, reports: 398000 },
    'GA': { losses: 489000000, reports: 142000 },
    'HI': { losses: 58000000, reports: 16000 },
    'ID': { losses: 62000000, reports: 19000 },
    'IL': { losses: 512000000, reports: 148000 },
    'IN': { losses: 198000000, reports: 62000 },
    'IA': { losses: 89000000, reports: 28000 },
    'KS': { losses: 78000000, reports: 24000 },
    'KY': { losses: 134000000, reports: 42000 },
    'LA': { losses: 156000000, reports: 48000 },
    'ME': { losses: 45000000, reports: 14000 },
    'MD': { losses: 312000000, reports: 92000 },
    'MA': { losses: 298000000, reports: 86000 },
    'MI': { losses: 345000000, reports: 108000 },
    'MN': { losses: 198000000, reports: 58000 },
    'MS': { losses: 78000000, reports: 26000 },
    'MO': { losses: 189000000, reports: 62000 },
    'MT': { losses: 38000000, reports: 12000 },
    'NE': { losses: 56000000, reports: 18000 },
    'NV': { losses: 198000000, reports: 58000 },
    'NH': { losses: 52000000, reports: 16000 },
    'NJ': { losses: 456000000, reports: 128000 },
    'NM': { losses: 72000000, reports: 22000 },
    'NY': { losses: 892000000, reports: 248000 },
    'NC': { losses: 398000000, reports: 118000 },
    'ND': { losses: 24000000, reports: 8000 },
    'OH': { losses: 389000000, reports: 124000 },
    'OK': { losses: 118000000, reports: 38000 },
    'OR': { losses: 178000000, reports: 52000 },
    'PA': { losses: 478000000, reports: 142000 },
    'RI': { losses: 42000000, reports: 14000 },
    'SC': { losses: 198000000, reports: 62000 },
    'SD': { losses: 28000000, reports: 9000 },
    'TN': { losses: 256000000, reports: 78000 },
    'TX': { losses: 1280000000, reports: 368000 },
    'UT': { losses: 112000000, reports: 34000 },
    'VT': { losses: 22000000, reports: 7000 },
    'VA': { losses: 378000000, reports: 108000 },
    'WA': { losses: 356000000, reports: 98000 },
    'WV': { losses: 52000000, reports: 18000 },
    'WI': { losses: 178000000, reports: 56000 },
    'WY': { losses: 18000000, reports: 6000 },
    'DC': { losses: 89000000, reports: 28000 }
};

// Historical National Fraud Data (2020-2024)
// Source: FTC Consumer Sentinel Network Data Books
const FTC_FRAUD_HISTORICAL = {
    2020: { totalLosses: 3300000000, reports: 2200000, avgImpact: 0.18 },
    2021: { totalLosses: 5800000000, reports: 2800000, avgImpact: 0.28 },
    2022: { totalLosses: 8800000000, reports: 3400000, avgImpact: 0.38 },
    2023: { totalLosses: 10000000000, reports: 3800000, avgImpact: 0.42 },
    2024: { totalLosses: 12500000000, reports: 4200000, avgImpact: 0.48 }
};

// US Regions for different map marker symbols
const US_REGIONS = {
    west: ['WA', 'OR', 'CA', 'NV', 'ID', 'MT', 'WY', 'UT', 'CO', 'AZ', 'NM', 'AK', 'HI'],
    midwest: ['ND', 'SD', 'NE', 'KS', 'MN', 'IA', 'MO', 'WI', 'IL', 'MI', 'IN', 'OH'],
    south: ['TX', 'OK', 'AR', 'LA', 'MS', 'AL', 'TN', 'KY', 'WV', 'VA', 'NC', 'SC', 'GA', 'FL', 'MD', 'DE', 'DC'],
    northeast: ['PA', 'NJ', 'NY', 'CT', 'RI', 'MA', 'VT', 'NH', 'ME']
};

// Get region for a state code
function getRegionForState(stateCode) {
    for (const [region, states] of Object.entries(US_REGIONS)) {
        if (states.includes(stateCode)) return region;
    }
    return 'general';
}

// Regional symbol configuration for map markers
const REGION_SYMBOLS = {
    west: {
        shape: 'diamond',      // ◆
        symbol: '◆',
        html: '<div class="marker-shape diamond"></div>',
        name: 'West'
    },
    midwest: {
        shape: 'star',         // ★
        symbol: '★',
        html: '<div class="marker-shape star"></div>',
        name: 'Midwest'
    },
    south: {
        shape: 'triangle',     // ▲
        symbol: '▲',
        html: '<div class="marker-shape triangle"></div>',
        name: 'South'
    },
    northeast: {
        shape: 'square',       // ■
        symbol: '■',
        html: '<div class="marker-shape square"></div>',
        name: 'Northeast'
    },
    general: {
        shape: 'circle',       // ●
        symbol: '●',
        html: '<div class="marker-shape circle"></div>',
        name: 'General'
    }
};

// Fraud Categories with Colors (FTC Categories)
const FRAUD_CATEGORIES_FTC = {
    imposter_scams: {
        name: 'Imposter Scams',
        color: '#f85149',
        percent: 28  // Percentage of total fraud
    },
    online_shopping: {
        name: 'Online Shopping',
        color: '#58a6ff',
        percent: 22
    },
    prizes_sweepstakes: {
        name: 'Prizes/Sweepstakes',
        color: '#3fb950',
        percent: 15
    },
    investment: {
        name: 'Investment Scams',
        color: '#d29922',
        percent: 18
    },
    business_opportunity: {
        name: 'Business/Job Scams',
        color: '#db6d28',
        percent: 12
    },
    other: {
        name: 'Other',
        color: '#8b949e',
        percent: 5
    }
};
