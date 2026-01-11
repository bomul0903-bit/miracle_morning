// App Module - Main Application Entry Point
const App = (function() {
    // Previous view for cleanup
    let previousView = null;

    // Initialize application
    function init() {
        // Initialize all modules
        Dashboard.init();
        Checklist.init();
        Timer.init();
        Meditation.init();
        Progress.init();

        // Initialize router with route change handler
        Router.init(handleRouteChange);

        console.log('미라클 모닝 앱이 시작되었습니다! 🌅');
    }

    // Handle route changes
    function handleRouteChange(view) {
        // Cleanup previous view if needed
        if (previousView === 'timer') {
            Timer.cleanup();
        } else if (previousView === 'meditation') {
            Meditation.cleanup();
        }

        // Update current view
        switch (view) {
            case 'dashboard':
                Dashboard.update();
                break;
            case 'checklist':
                Checklist.update();
                break;
            case 'timer':
                Timer.update();
                break;
            case 'meditation':
                Meditation.update();
                break;
            case 'progress':
                Progress.update();
                break;
        }

        previousView = view;
    }

    return {
        init
    };
})();

// Start app when DOM is ready
document.addEventListener('DOMContentLoaded', App.init);
