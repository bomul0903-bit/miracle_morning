// Progress Module
const Progress = (function() {
    let elements = {};

    // Korean day names
    const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'];

    // Initialize progress
    function init() {
        elements = {
            currentStreak: document.querySelector('.current-streak'),
            bestStreak: document.querySelector('.best-streak'),
            totalDays: document.querySelector('.total-days'),
            chartBars: document.querySelector('.chart-bars'),
            chartLabels: document.querySelector('.chart-labels'),
            calendarGrid: document.querySelector('.calendar-grid')
        };
    }

    // Update progress view
    function update() {
        updateStats();
        updateWeeklyChart();
        updateMonthlyCalendar();
    }

    // Update statistics
    function updateStats() {
        elements.currentStreak.textContent = Storage.calculateStreak();
        elements.bestStreak.textContent = Storage.getBestStreak();
        elements.totalDays.textContent = Storage.getTotalCompletedDays();
    }

    // Update weekly chart
    function updateWeeklyChart() {
        const today = new Date();
        const routines = Storage.getRoutines();
        const routineCount = routines.length;

        // Get last 7 days
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            days.push(date);
        }

        // Get start and end dates
        const startDate = days[0].toISOString().split('T')[0];
        const endDate = days[6].toISOString().split('T')[0];
        const logs = Storage.getLogsForRange(startDate, endDate);

        // Create bars
        elements.chartBars.innerHTML = days.map(date => {
            const dateStr = date.toISOString().split('T')[0];
            const log = logs[dateStr] || { completed: [] };
            const completed = log.completed.length;
            const percent = routineCount > 0 ? (completed / routineCount) * 100 : 0;
            const isToday = dateStr === Storage.getTodayString();

            return `<div class="chart-bar ${percent > 0 ? 'filled' : ''} ${isToday ? 'today' : ''}"
                        style="height: ${Math.max(percent, 4)}%"
                        title="${completed}/${routineCount}"></div>`;
        }).join('');

        // Create labels
        elements.chartLabels.innerHTML = days.map(date => {
            const isToday = date.toISOString().split('T')[0] === Storage.getTodayString();
            return `<span class="chart-label ${isToday ? 'today' : ''}">${DAY_NAMES[date.getDay()]}</span>`;
        }).join('');
    }

    // Update monthly calendar
    function updateMonthlyCalendar() {
        const today = new Date();
        const year = today.getFullYear();
        const month = today.getMonth();
        const routines = Storage.getRoutines();
        const routineCount = routines.length;

        // Get first and last day of month
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDay = firstDay.getDay();

        // Get logs for the month
        const startDate = firstDay.toISOString().split('T')[0];
        const endDate = lastDay.toISOString().split('T')[0];
        const logs = Storage.getLogsForRange(startDate, endDate);

        // Build calendar
        let html = '';

        // Add day headers
        DAY_NAMES.forEach(day => {
            html += `<div class="calendar-day" style="font-weight:600;color:var(--text-secondary)">${day}</div>`;
        });

        // Add empty cells for days before month starts
        for (let i = 0; i < startingDay; i++) {
            html += '<div class="calendar-day empty"></div>';
        }

        // Add days
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const dateStr = date.toISOString().split('T')[0];
            const log = logs[dateStr] || { completed: [] };
            const completed = log.completed.length;
            const isToday = dateStr === Storage.getTodayString();

            let className = 'calendar-day';
            if (completed >= routineCount && routineCount > 0) {
                className += ' completed';
            } else if (completed > 0) {
                className += ' partial';
            }
            if (isToday) {
                className += ' today';
            }

            html += `<div class="${className}">${day}</div>`;
        }

        elements.calendarGrid.innerHTML = html;
    }

    return {
        init,
        update
    };
})();
