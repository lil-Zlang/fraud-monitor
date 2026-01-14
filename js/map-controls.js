/**
 * Map Controls - View/Metric Toggle and Industry Filtering
 * Handles user interactions with the interactive map controls
 */

// Global state
let currentView = 'location';  // 'location' or 'industry'
let currentMetric = 'amount';  // 'amount', 'cases', 'per-capita', 'trend'
let activeIndustries = ['all'];

/**
 * Initialize all map control event listeners
 */
function initMapControls() {
    // View mode toggle buttons
    document.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.addEventListener('click', handleViewToggle);
    });

    // Metric selection buttons
    document.querySelectorAll('.metric-btn').forEach(btn => {
        btn.addEventListener('click', handleMetricChange);
    });

    // Industry filter chips
    document.querySelectorAll('.filter-chip').forEach(chip => {
        chip.addEventListener('click', handleIndustryFilter);
    });

    console.log('Map controls initialized');
}

/**
 * Handle view mode toggle (Location vs Industry)
 */
function handleViewToggle(e) {
    const newView = e.target.dataset.view;

    if (newView === currentView) return; // No change

    currentView = newView;
    updateActiveButton('.toggle-btn', e.target);

    console.log(`View mode changed to: ${currentView}`);

    // Refresh map visualization
    if (typeof refreshMapVisualization === 'function') {
        refreshMapVisualization();
    } else {
        console.warn('refreshMapVisualization not defined yet');
    }
}

/**
 * Handle metric selection change
 */
function handleMetricChange(e) {
    const newMetric = e.target.dataset.metric;

    if (newMetric === currentMetric) return; // No change

    currentMetric = newMetric;
    updateActiveButton('.metric-btn', e.target);

    console.log(`Metric changed to: ${currentMetric}`);

    // Refresh map visualization
    if (typeof refreshMapVisualization === 'function') {
        refreshMapVisualization();
    } else {
        console.warn('refreshMapVisualization not defined yet');
    }
}

/**
 * Handle industry filter chip click
 */
function handleIndustryFilter(e) {
    const industry = e.target.dataset.industry;

    if (industry === 'all') {
        // Select "All" - deselect all others
        activeIndustries = ['all'];
    } else {
        // Remove 'all' if a specific industry is selected
        if (activeIndustries.includes('all')) {
            activeIndustries = [];
        }

        // Toggle this industry
        if (activeIndustries.includes(industry)) {
            activeIndustries = activeIndustries.filter(i => i !== industry);
        } else {
            activeIndustries.push(industry);
        }

        // If none selected, default back to 'all'
        if (activeIndustries.length === 0) {
            activeIndustries = ['all'];
        }
    }

    updateFilterChips();
    console.log(`Active industries:`, activeIndustries);

    // Refresh map visualization
    if (typeof refreshMapVisualization === 'function') {
        refreshMapVisualization();
    } else {
        console.warn('refreshMapVisualization not defined yet');
    }
}

/**
 * Update active button styling
 */
function updateActiveButton(selector, activeButton) {
    document.querySelectorAll(selector).forEach(btn => {
        btn.classList.remove('active');
    });
    activeButton.classList.add('active');
}

/**
 * Update filter chip styling based on activeIndustries
 */
function updateFilterChips() {
    document.querySelectorAll('.filter-chip').forEach(chip => {
        const industry = chip.dataset.industry;
        if (activeIndustries.includes(industry)) {
            chip.classList.add('active');
        } else {
            chip.classList.remove('active');
        }
    });
}

/**
 * Get current view state
 */
function getCurrentMapState() {
    return {
        view: currentView,
        metric: currentMetric,
        industries: [...activeIndustries]
    };
}

/**
 * Reset controls to default state
 */
function resetMapControls() {
    currentView = 'location';
    currentMetric = 'amount';
    activeIndustries = ['all'];

    // Update UI
    updateActiveButton('.toggle-btn', document.querySelector('[data-view="location"]'));
    updateActiveButton('.metric-btn', document.querySelector('[data-metric="amount"]'));
    updateFilterChips();

    console.log('Map controls reset to defaults');
}

// Export for use in other modules (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initMapControls,
        getCurrentMapState,
        resetMapControls
    };
}
