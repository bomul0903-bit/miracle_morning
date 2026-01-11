// Dashboard Module
const Dashboard = (function() {
    let elements = {};

    // Initialize dashboard
    function init() {
        elements = {
            dateDisplay: document.querySelector('.date-display'),
            progressRingFill: document.querySelector('.progress-ring-fill'),
            progressPercent: document.querySelector('.progress-percent'),
            streakCount: document.querySelector('.streak-count'),
            startBtn: document.querySelector('.start-routine-btn')
        };

        // Bind events
        elements.startBtn.addEventListener('click', () => {
            Router.navigate('checklist');
        });
    }

    // Update dashboard view
    function update() {
        updateDate();
        updateProgress();
        updateStreak();
    }

    // Update date display
    function updateDate() {
        const today = new Date();
        const options = {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            weekday: 'long'
        };
        elements.dateDisplay.textContent = today.toLocaleDateString('ko-KR', options);
    }

    // Update progress ring
    function updateProgress() {
        const routines = Storage.getRoutines();
        const todayLog = Storage.getTodayLog();
        const completed = todayLog.completed.length;
        const total = routines.length;
        const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

        // Update text
        elements.progressPercent.textContent = percent + '%';

        // Update ring (circumference = 2 * PI * r = 2 * 3.14159 * 90 ≈ 565.48)
        const circumference = 565.48;
        const offset = circumference - (percent / 100) * circumference;
        elements.progressRingFill.style.strokeDashoffset = offset;
    }

    // Update streak counter
    function updateStreak() {
        const streak = Storage.calculateStreak();
        elements.streakCount.textContent = streak;
    }

    return {
        init,
        update
    };
})();
