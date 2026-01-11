// Router Module - Hash-based SPA routing
const Router = (function() {
    const routes = {
        'dashboard': 'dashboard-view',
        'checklist': 'checklist-view',
        'timer': 'timer-view',
        'meditation': 'meditation-view',
        'progress': 'progress-view'
    };

    let currentView = null;
    let onRouteChange = null;

    // Initialize router
    function init(callback) {
        onRouteChange = callback;

        // Listen for hash changes
        window.addEventListener('hashchange', handleRouteChange);

        // Handle initial route
        handleRouteChange();
    }

    // Handle route change
    function handleRouteChange() {
        const hash = window.location.hash.slice(1) || 'dashboard';
        const viewId = routes[hash];

        if (!viewId) {
            navigate('dashboard');
            return;
        }

        // Hide all views
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });

        // Show target view
        const targetView = document.getElementById(viewId);
        if (targetView) {
            targetView.classList.add('active');
        }

        // Update nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.view === hash) {
                item.classList.add('active');
            }
        });

        currentView = hash;

        // Call route change callback
        if (onRouteChange) {
            onRouteChange(hash);
        }
    }

    // Navigate to a route
    function navigate(route) {
        window.location.hash = route;
    }

    // Get current view
    function getCurrentView() {
        return currentView;
    }

    return {
        init,
        navigate,
        getCurrentView
    };
})();
