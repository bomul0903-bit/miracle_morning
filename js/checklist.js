// Checklist Module
const Checklist = (function() {
    let elements = {};

    // Initialize checklist
    function init() {
        elements = {
            routineList: document.querySelector('.routine-list'),
            completedCount: document.querySelector('.completed-count'),
            totalCount: document.querySelector('.total-count'),
            addInput: document.querySelector('.add-routine-input'),
            addBtn: document.querySelector('.add-routine-btn')
        };

        // Bind events
        elements.addBtn.addEventListener('click', handleAddRoutine);
        elements.addInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleAddRoutine();
            }
        });
    }

    // Update checklist view
    function update() {
        renderRoutines();
        updateCounts();
    }

    // Render routine items
    function renderRoutines() {
        const routines = Storage.getRoutines();
        const todayLog = Storage.getTodayLog();

        elements.routineList.innerHTML = routines.map(routine => {
            const isCompleted = todayLog.completed.includes(routine.id);
            return `
                <li class="routine-item ${isCompleted ? 'completed' : ''}" data-id="${routine.id}">
                    <div class="routine-checkbox" data-action="toggle">
                        ${isCompleted ? '✓' : ''}
                    </div>
                    <span class="routine-icon">${routine.icon}</span>
                    <div class="routine-info">
                        <div class="routine-name">${routine.name}</div>
                        <div class="routine-duration">${routine.duration}분</div>
                    </div>
                    ${!routine.isDefault ? `<button class="routine-delete" data-action="delete">&times;</button>` : ''}
                </li>
            `;
        }).join('');

        // Bind click events
        elements.routineList.querySelectorAll('.routine-item').forEach(item => {
            item.addEventListener('click', handleRoutineClick);
        });
    }

    // Handle routine click
    function handleRoutineClick(e) {
        const item = e.currentTarget;
        const routineId = item.dataset.id;
        const action = e.target.dataset.action;

        if (action === 'toggle') {
            Storage.toggleRoutineCompletion(routineId);
            update();
            Dashboard.update(); // Update dashboard progress
        } else if (action === 'delete') {
            if (confirm('이 루틴을 삭제하시겠습니까?')) {
                Storage.deleteRoutine(routineId);
                update();
            }
        }
    }

    // Handle add routine
    function handleAddRoutine() {
        const name = elements.addInput.value.trim();
        if (name) {
            Storage.addRoutine(name, 10);
            elements.addInput.value = '';
            update();
        }
    }

    // Update completion counts
    function updateCounts() {
        const routines = Storage.getRoutines();
        const todayLog = Storage.getTodayLog();

        elements.completedCount.textContent = todayLog.completed.length;
        elements.totalCount.textContent = routines.length;
    }

    return {
        init,
        update
    };
})();
