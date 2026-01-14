# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Fraud Monitor is a client-side web dashboard that aggregates and visualizes fraud-related news from multiple sources. It displays an interactive US map with fraud statistics by state, filters by industry/fraud type, and includes a URL safety checker ("Scam Radar").

**Key characteristics:**
- Pure client-side JavaScript (no build system, no bundler, no Node.js runtime)
- Uses external CDNs for Leaflet (maps) and Chart.js (charts)
- Data fetched via RSS-to-JSON converters and CORS proxies
- Static FTC fraud data embedded in constants (no public FTC API available)

## Running the Project

Open `index.html` directly in a browser, or serve via any static file server:
```bash
# Python
python -m http.server 8000

# Node (if available)
npx serve .
```

No build, test, or lint commands exist - this is a plain HTML/CSS/JS project.

## Architecture

### Script Load Order (critical)
Scripts in `index.html` load in this order due to dependencies:
1. `js/constants.js` - Configuration, API endpoints, static data (FTC fraud data, state coordinates, industry definitions)
2. `js/data.js` - Data fetching functions (RSS feeds, CFPB API, USASpending API, OpenPhish)
3. `js/ui.js` - UI rendering, map initialization, Scam Radar, news panels
4. `js/classifier.js` - Classifies articles by industry/fraud type using keyword matching
5. `js/state-aggregator.js` - Aggregates classified articles into per-state statistics
6. `js/map-controls.js` - Handles view/metric toggles and industry filter interactions

### Data Flow
1. `fetchAllRSSFeeds()` fetches from 30+ Google News RSS feeds via rss2json API
2. Articles are deduplicated in `deduplicateArticles()` using URL/title normalization
3. `classifyArticles()` tags each article with industries and fraud types
4. `getStateAggregatedData()` groups classified articles by US state
5. `refreshMapVisualization()` renders choropleth layer based on current filters

### Key Global Variables (js/ui.js)
- `fraudMap` - Leaflet map instance
- `cachedNewsData` - Raw fetched news data
- `stateAggregatedData` - Processed per-state statistics
- `choroplethLayer` - GeoJSON layer for state coloring
- `phishingUrlCache` - Set of known phishing URLs from OpenPhish

### Map Control State (js/map-controls.js)
- `currentView` - 'location' or 'industry'
- `currentMetric` - 'amount', 'cases', 'per-capita', 'trend'
- `activeIndustries` - Array of selected industry filters

## Data Sources

| Source | Type | Notes |
|--------|------|-------|
| Google News RSS | News aggregation | Primary source, 30+ topic-specific feeds |
| OpenPhish | Phishing URLs | Free feed, used for Scam Radar verification |
| USASpending.gov | Federal spending | POST API for state-level funding data |
| GDELT | Global news | Rate-limited, often unavailable |
| FTC Consumer Sentinel | Fraud statistics | Static data in `FTC_FRAUD_DATA_2024` (no API) |

## Industry Classification System

Industries are defined in `FRAUD_INDUSTRIES` (constants.js) with keyword arrays for classification:
- `financial_services`, `healthcare`, `cryptocurrency`, `government`
- `technology`, `retail_ecommerce`, `real_estate`, `telecommunications`

The classifier (`classifyIndustry()`) calculates confidence scores based on keyword match ratios.

## Important Patterns

### Location Extraction
`extractLocationFromText()` (in ui.js) parses article text for US states and cities using:
- State name/abbreviation matching against `US_STATES`
- City name lookup in `US_CITIES` and `CITY_STATE_MAP`

### CORS Handling
External APIs are accessed through fallback CORS proxies defined in `CONFIG.CORS_PROXIES`. The pattern is to try direct fetch first, then iterate through proxies on failure.

### Currency Formatting
`formatCurrency()` in data.js handles large numbers: `$1.2B`, `$500M`, etc.

## Hidden/Disabled Features

Several UI sections are hidden via `style="display: none;"` in index.html:
- Breaking news ticker
- Featured cases section
- Government funding impact section
- Scam Radar FAB (floating action button)
- Location consent modal

These were planned features documented in IMPLEMENTATION_PLAN.md but not yet fully activated.
