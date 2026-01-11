// Storage Module - LocalStorage Management
const Storage = (function() {
    const STORAGE_KEY = 'miracleMorning';

    // Default routines (SAVERS)
    const DEFAULT_ROUTINES = [
        { id: 'silence', name: '침묵/명상', icon: '🧘', duration: 10, isDefault: true },
        { id: 'affirmation', name: '확언', icon: '💬', duration: 5, isDefault: true },
        { id: 'visualization', name: '시각화', icon: '🎯', duration: 5, isDefault: true },
        { id: 'exercise', name: '운동', icon: '🏃', duration: 20, isDefault: true },
        { id: 'reading', name: '독서', icon: '📚', duration: 20, isDefault: true },
        { id: 'scribing', name: '일기', icon: '✍️', duration: 10, isDefault: true }
    ];

    // Get today's date string
    function getTodayString() {
        const today = new Date();
        return today.toISOString().split('T')[0];
    }

    // Initialize default data structure
    function getDefaultData() {
        return {
            routines: [...DEFAULT_ROUTINES],
            dailyLogs: {},
            settings: {
                theme: 'light'
            }
        };
    }

    // Load data from LocalStorage
    function load() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            if (data) {
                return JSON.parse(data);
            }
        } catch (e) {
            console.error('Error loading data:', e);
        }
        return getDefaultData();
    }

    // Save data to LocalStorage
    function save(data) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
            return true;
        } catch (e) {
            console.error('Error saving data:', e);
            return false;
        }
    }

    // Get all routines
    function getRoutines() {
        const data = load();
        return data.routines;
    }

    // Add a custom routine
    function addRoutine(name, duration = 10) {
        const data = load();
        const id = 'custom_' + Date.now();
        const newRoutine = {
            id,
            name,
            icon: '⭐',
            duration,
            isDefault: false
        };
        data.routines.push(newRoutine);
        save(data);
        return newRoutine;
    }

    // Delete a routine (only custom ones)
    function deleteRoutine(id) {
        const data = load();
        const routine = data.routines.find(r => r.id === id);
        if (routine && !routine.isDefault) {
            data.routines = data.routines.filter(r => r.id !== id);
            save(data);
            return true;
        }
        return false;
    }

    // Get today's log
    function getTodayLog() {
        const data = load();
        const today = getTodayString();
        return data.dailyLogs[today] || { completed: [], timerLogs: {} };
    }

    // Toggle routine completion for today
    function toggleRoutineCompletion(routineId) {
        const data = load();
        const today = getTodayString();

        if (!data.dailyLogs[today]) {
            data.dailyLogs[today] = { completed: [], timerLogs: {} };
        }

        const completed = data.dailyLogs[today].completed;
        const index = completed.indexOf(routineId);

        if (index === -1) {
            completed.push(routineId);
        } else {
            completed.splice(index, 1);
        }

        save(data);
        return data.dailyLogs[today];
    }

    // Mark routine as completed
    function completeRoutine(routineId) {
        const data = load();
        const today = getTodayString();

        if (!data.dailyLogs[today]) {
            data.dailyLogs[today] = { completed: [], timerLogs: {} };
        }

        if (!data.dailyLogs[today].completed.includes(routineId)) {
            data.dailyLogs[today].completed.push(routineId);
            save(data);
        }

        return data.dailyLogs[today];
    }

    // Log timer duration for a routine
    function logTimerDuration(routineId, seconds) {
        const data = load();
        const today = getTodayString();

        if (!data.dailyLogs[today]) {
            data.dailyLogs[today] = { completed: [], timerLogs: {} };
        }

        data.dailyLogs[today].timerLogs[routineId] = seconds;
        save(data);
    }

    // Calculate streak
    function calculateStreak() {
        const data = load();
        const routineCount = data.routines.length;
        let streak = 0;
        let checkDate = new Date();

        // Start from yesterday if today is not complete
        const todayLog = data.dailyLogs[getTodayString()];
        const todayComplete = todayLog && todayLog.completed.length >= routineCount;

        if (!todayComplete) {
            checkDate.setDate(checkDate.getDate() - 1);
        }

        while (true) {
            const dateStr = checkDate.toISOString().split('T')[0];
            const log = data.dailyLogs[dateStr];

            if (log && log.completed.length >= routineCount) {
                streak++;
                checkDate.setDate(checkDate.getDate() - 1);
            } else {
                break;
            }
        }

        // Include today if complete
        if (todayComplete) {
            streak++;
        }

        return streak;
    }

    // Get best streak
    function getBestStreak() {
        const data = load();
        const routineCount = data.routines.length;
        const dates = Object.keys(data.dailyLogs).sort();

        let bestStreak = 0;
        let currentStreak = 0;
        let prevDate = null;

        for (const dateStr of dates) {
            const log = data.dailyLogs[dateStr];
            if (log && log.completed.length >= routineCount) {
                if (prevDate) {
                    const prev = new Date(prevDate);
                    const curr = new Date(dateStr);
                    const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));

                    if (diffDays === 1) {
                        currentStreak++;
                    } else {
                        currentStreak = 1;
                    }
                } else {
                    currentStreak = 1;
                }
                bestStreak = Math.max(bestStreak, currentStreak);
                prevDate = dateStr;
            }
        }

        return bestStreak;
    }

    // Get total completed days
    function getTotalCompletedDays() {
        const data = load();
        const routineCount = data.routines.length;
        let total = 0;

        for (const dateStr of Object.keys(data.dailyLogs)) {
            const log = data.dailyLogs[dateStr];
            if (log && log.completed.length >= routineCount) {
                total++;
            }
        }

        return total;
    }

    // Get logs for a date range
    function getLogsForRange(startDate, endDate) {
        const data = load();
        const logs = {};
        const start = new Date(startDate);
        const end = new Date(endDate);

        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
            const dateStr = d.toISOString().split('T')[0];
            logs[dateStr] = data.dailyLogs[dateStr] || { completed: [], timerLogs: {} };
        }

        return logs;
    }

    // Reset all data
    function resetAll() {
        localStorage.removeItem(STORAGE_KEY);
    }

    return {
        getTodayString,
        load,
        save,
        getRoutines,
        addRoutine,
        deleteRoutine,
        getTodayLog,
        toggleRoutineCompletion,
        completeRoutine,
        logTimerDuration,
        calculateStreak,
        getBestStreak,
        getTotalCompletedDays,
        getLogsForRange,
        resetAll
    };
})();
