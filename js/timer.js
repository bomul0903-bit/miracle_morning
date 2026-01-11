// Timer Module
const Timer = (function() {
    let elements = {};
    let timerInterval = null;
    let isRunning = false;
    let totalSeconds = 0;
    let remainingSeconds = 0;
    let selectedRoutineId = null;

    // Initialize timer
    function init() {
        elements = {
            activitySelect: document.querySelector('.timer-activity-select'),
            timerRingFill: document.querySelector('.timer-ring-fill'),
            minutes: document.querySelector('.timer-minutes'),
            seconds: document.querySelector('.timer-seconds'),
            startBtn: document.querySelector('.timer-start-btn'),
            resetBtn: document.querySelector('.timer-reset-btn'),
            completeBtn: document.querySelector('.timer-complete-btn'),
            playIcon: document.querySelector('.play-icon'),
            pauseIcon: document.querySelector('.pause-icon'),
            audio: document.getElementById('timer-audio')
        };

        // Bind events
        elements.activitySelect.addEventListener('change', handleActivityChange);
        elements.startBtn.addEventListener('click', toggleTimer);
        elements.resetBtn.addEventListener('click', resetTimer);
        elements.completeBtn.addEventListener('click', completeTimer);
    }

    // Update timer view
    function update() {
        populateActivities();
    }

    // Populate activity select
    function populateActivities() {
        const routines = Storage.getRoutines();
        const currentValue = elements.activitySelect.value;

        elements.activitySelect.innerHTML = routines.map(routine =>
            `<option value="${routine.id}" data-duration="${routine.duration}">
                ${routine.icon} ${routine.name} (${routine.duration}분)
            </option>`
        ).join('');

        // Restore selection or select first
        if (currentValue && routines.find(r => r.id === currentValue)) {
            elements.activitySelect.value = currentValue;
        }

        handleActivityChange();
    }

    // Handle activity change
    function handleActivityChange() {
        const select = elements.activitySelect;
        const option = select.options[select.selectedIndex];

        if (option) {
            selectedRoutineId = select.value;
            const duration = parseInt(option.dataset.duration) || 10;
            totalSeconds = duration * 60;
            remainingSeconds = totalSeconds;
            updateDisplay();
        }
    }

    // Toggle timer start/pause
    function toggleTimer() {
        if (isRunning) {
            pauseTimer();
        } else {
            startTimer();
        }
    }

    // Start timer
    function startTimer() {
        if (remainingSeconds <= 0) {
            handleActivityChange(); // Reset to selected duration
        }

        isRunning = true;
        elements.playIcon.style.display = 'none';
        elements.pauseIcon.style.display = 'inline';

        timerInterval = setInterval(() => {
            remainingSeconds--;
            updateDisplay();

            if (remainingSeconds <= 0) {
                completeTimer();
            }
        }, 1000);
    }

    // Pause timer
    function pauseTimer() {
        isRunning = false;
        elements.playIcon.style.display = 'inline';
        elements.pauseIcon.style.display = 'none';
        clearInterval(timerInterval);
    }

    // Reset timer
    function resetTimer() {
        pauseTimer();
        remainingSeconds = totalSeconds;
        updateDisplay();
    }

    // Complete timer
    function completeTimer() {
        pauseTimer();

        // Play completion sound
        try {
            elements.audio.currentTime = 0;
            elements.audio.play();
        } catch (e) {
            console.log('Audio play failed:', e);
        }

        // Mark routine as complete
        if (selectedRoutineId) {
            Storage.completeRoutine(selectedRoutineId);
            Storage.logTimerDuration(selectedRoutineId, totalSeconds - remainingSeconds);
        }

        // Show completion message
        alert('완료되었습니다! 🎉');

        // Update related views
        Dashboard.update();
        Checklist.update();

        // Reset for next use
        remainingSeconds = totalSeconds;
        updateDisplay();
    }

    // Update display
    function updateDisplay() {
        const mins = Math.floor(remainingSeconds / 60);
        const secs = remainingSeconds % 60;

        elements.minutes.textContent = mins.toString().padStart(2, '0');
        elements.seconds.textContent = secs.toString().padStart(2, '0');

        // Update ring (circumference = 2 * PI * r = 2 * 3.14159 * 130 ≈ 816.81)
        const circumference = 816.81;
        const progress = totalSeconds > 0 ? remainingSeconds / totalSeconds : 1;
        const offset = circumference * (1 - progress);
        elements.timerRingFill.style.strokeDashoffset = offset;
    }

    // Clean up when leaving view
    function cleanup() {
        pauseTimer();
    }

    return {
        init,
        update,
        cleanup
    };
})();
