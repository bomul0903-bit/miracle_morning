// Meditation Module
const Meditation = (function() {
    let elements = {};
    let isRunning = false;
    let breathingInterval = null;
    let sessionTimeout = null;
    let cycleCount = 0;
    let currentPhase = 'idle';

    // Breathing pattern (in seconds)
    const BREATHING_PATTERN = {
        inhale: 4,
        hold: 4,
        exhale: 4
    };

    // Phase text
    const PHASE_TEXT = {
        idle: '시작',
        inhale: '들이쉬기',
        hold: '참기',
        exhale: '내쉬기'
    };

    // Initialize meditation
    function init() {
        elements = {
            breathingCircle: document.querySelector('.breathing-circle'),
            breathingText: document.querySelector('.breathing-text'),
            cycleCounter: document.querySelector('.breathing-cycle'),
            durationSelect: document.querySelector('.meditation-duration-select'),
            startBtn: document.querySelector('.meditation-start-btn')
        };

        // Bind events
        elements.startBtn.addEventListener('click', toggleMeditation);
    }

    // Update meditation view
    function update() {
        // Reset state when entering view
        if (!isRunning) {
            resetState();
        }
    }

    // Toggle meditation start/stop
    function toggleMeditation() {
        if (isRunning) {
            stopMeditation();
        } else {
            startMeditation();
        }
    }

    // Start meditation
    function startMeditation() {
        isRunning = true;
        cycleCount = 0;
        elements.startBtn.textContent = '명상 중지';
        elements.cycleCounter.textContent = '0';

        // Get selected duration
        const duration = parseInt(elements.durationSelect.value) * 1000;

        // Start breathing cycle
        runBreathingCycle();

        // Set session timeout
        sessionTimeout = setTimeout(() => {
            completeMeditation();
        }, duration);
    }

    // Run a breathing cycle
    function runBreathingCycle() {
        if (!isRunning) return;

        // Inhale phase
        setPhase('inhale');

        setTimeout(() => {
            if (!isRunning) return;
            // Hold phase
            setPhase('hold');

            setTimeout(() => {
                if (!isRunning) return;
                // Exhale phase
                setPhase('exhale');

                setTimeout(() => {
                    if (!isRunning) return;
                    // Increment cycle count
                    cycleCount++;
                    elements.cycleCounter.textContent = cycleCount;

                    // Start next cycle
                    runBreathingCycle();
                }, BREATHING_PATTERN.exhale * 1000);

            }, BREATHING_PATTERN.hold * 1000);

        }, BREATHING_PATTERN.inhale * 1000);
    }

    // Set breathing phase
    function setPhase(phase) {
        currentPhase = phase;

        // Update text
        elements.breathingText.textContent = PHASE_TEXT[phase];

        // Update circle class
        elements.breathingCircle.className = 'breathing-circle ' + phase;
    }

    // Stop meditation
    function stopMeditation() {
        isRunning = false;
        clearTimeout(sessionTimeout);
        resetState();
    }

    // Complete meditation session
    function completeMeditation() {
        isRunning = false;

        // Mark silence/meditation routine as complete
        Storage.completeRoutine('silence');

        alert(`명상 완료! 🧘\n총 ${cycleCount} 사이클을 완료했습니다.`);

        // Update related views
        Dashboard.update();
        Checklist.update();

        resetState();
    }

    // Reset state
    function resetState() {
        elements.startBtn.textContent = '명상 시작';
        elements.breathingCircle.className = 'breathing-circle';
        elements.breathingText.textContent = '시작';
        currentPhase = 'idle';
    }

    // Clean up when leaving view
    function cleanup() {
        if (isRunning) {
            stopMeditation();
        }
    }

    return {
        init,
        update,
        cleanup
    };
})();
