// ============================================
// STATE MANAGEMENT
// ============================================
const state = {
    currentModule: 'tasks', // tasks, calendar, habits, pomodoro, search, eisenhower
    currentView: 'inbox',
    currentLayout: 'list',
    selectedTask: null,
    detailPanelOpen: false
};

// ============================================
// DOM ELEMENTS
// ============================================
const elements = {
    // App Navigation
    appNavItems: document.querySelectorAll('.app-nav-item'),

    // Navigation
    navItems: document.querySelectorAll('.nav-item'),

    // Views
    listView: document.getElementById('listView'),
    kanbanView: document.getElementById('kanbanView'),
    calendarView: document.getElementById('calendarView'),

    // Layout switchers
    viewBtns: document.querySelectorAll('.view-btn'),

    // Header
    viewTitle: document.getElementById('viewTitle'),

    // Detail panel
    detailPanel: document.getElementById('detailPanel'),
    closeDetailBtn: document.getElementById('closeDetailBtn'),

    // Modal
    quickAddModal: document.getElementById('quickAddModal'),
    addTaskBtn: document.getElementById('addTaskBtn'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    cancelTaskBtn: document.getElementById('cancelTaskBtn'),

    // Tasks
    taskItems: document.querySelectorAll('.task-item'),
    kanbanCards: document.querySelectorAll('.kanban-card')
};

// ============================================
// VIEW TITLES
// ============================================
const viewTitles = {
    inbox: 'Inbox',
    today: 'Hoy',
    week: 'Próximos 7 días',
    work: 'Trabajo',
    personal: 'Personal',
    shopping: 'Compras',
    ideas: 'Ideas'
};

// ============================================
// APP MODULE NAVIGATION
// ============================================
const moduleTitles = {
    tasks: 'Tareas',
    calendar: 'Calendario',
    habits: 'Hábitos',
    pomodoro: 'Pomodoro',
    search: 'Búsqueda',
    eisenhower: 'Eisenhower Matrix'
};

function initAppNavigation() {
    elements.appNavItems.forEach(item => {
        item.addEventListener('click', () => {
            // Remove active class from all items
            elements.appNavItems.forEach(nav => nav.classList.remove('active'));

            // Add active class to clicked item
            item.classList.add('active');

            // Get module name
            const moduleName = item.dataset.module;

            if (moduleName) {
                state.currentModule = moduleName;
                switchModule(moduleName);
            }
        });
    });
}

function switchModule(moduleName) {
    const title = moduleTitles[moduleName] || 'TickTick';

    // Update view title
    elements.viewTitle.textContent = title;

    // Hide all module views
    const allViews = [
        document.getElementById('listView'),
        document.getElementById('kanbanView'),
        document.getElementById('calendarView'),
        document.getElementById('habitsView'),
        document.getElementById('pomodoroView'),
        document.getElementById('searchView'),
        document.getElementById('eisenhowerView')
    ];

    allViews.forEach(view => {
        if (view) view.classList.add('hidden');
    });

    // Show the appropriate view based on module
    let viewToShow = null;
    switch (moduleName) {
        case 'tasks':
            viewToShow = document.getElementById('listView');
            // Show view switcher for tasks module
            document.querySelector('.view-switcher')?.classList.remove('hidden');
            break;
        case 'calendar':
            viewToShow = document.getElementById('calendarView');
            document.querySelector('.view-switcher')?.classList.add('hidden');
            break;
        case 'habits':
            viewToShow = document.getElementById('habitsView');
            document.querySelector('.view-switcher')?.classList.add('hidden');
            break;
        case 'pomodoro':
            viewToShow = document.getElementById('pomodoroView');
            document.querySelector('.view-switcher')?.classList.add('hidden');
            break;
        case 'search':
            viewToShow = document.getElementById('searchView');
            document.querySelector('.view-switcher')?.classList.add('hidden');
            break;
        case 'eisenhower':
            viewToShow = document.getElementById('eisenhowerView');
            document.querySelector('.view-switcher')?.classList.add('hidden');
            break;
        default:
            viewToShow = document.getElementById('listView');
            document.querySelector('.view-switcher')?.classList.remove('hidden');
    }

    if (viewToShow) {
        viewToShow.classList.remove('hidden');
    }

    // Animate transition
    animateViewChange();
}

// ============================================
// NAVIGATION
// ============================================
function initNavigation() {
    elements.navItems.forEach(item => {
        item.addEventListener('click', () => {
            // Remove active class from all items
            elements.navItems.forEach(nav => nav.classList.remove('active'));

            // Add active class to clicked item
            item.classList.add('active');

            // Get view name
            const viewName = item.dataset.view;

            if (viewName) {
                state.currentView = viewName;
                updateViewTitle();

                // Add subtle animation
                animateViewChange();
            }
        });
    });
}

function updateViewTitle() {
    const title = viewTitles[state.currentView] || 'Inbox';
    elements.viewTitle.textContent = title;

    // Animate title change
    elements.viewTitle.style.animation = 'none';
    setTimeout(() => {
        elements.viewTitle.style.animation = 'fadeIn 0.3s ease';
    }, 10);
}

function animateViewChange() {
    const activeView = getCurrentView();
    if (activeView) {
        activeView.style.opacity = '0';
        activeView.style.transform = 'translateY(10px)';

        setTimeout(() => {
            activeView.style.transition = 'all 0.3s ease';
            activeView.style.opacity = '1';
            activeView.style.transform = 'translateY(0)';
        }, 50);
    }
}

// ============================================
// LAYOUT SWITCHING
// ============================================
function initLayoutSwitching() {
    elements.viewBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons
            elements.viewBtns.forEach(b => b.classList.remove('active'));

            // Add active class to clicked button
            btn.classList.add('active');

            // Get layout type
            const layout = btn.dataset.layout;
            state.currentLayout = layout;

            // Hide all views
            elements.listView.classList.add('hidden');
            elements.kanbanView.classList.add('hidden');
            elements.calendarView.classList.add('hidden');

            // Show selected view
            switch (layout) {
                case 'list':
                    elements.listView.classList.remove('hidden');
                    break;
                case 'kanban':
                    elements.kanbanView.classList.remove('hidden');
                    break;
                case 'calendar':
                    elements.calendarView.classList.remove('hidden');
                    break;
            }

            // Animate view change
            animateViewChange();
        });
    });
}

function getCurrentView() {
    switch (state.currentLayout) {
        case 'list':
            return elements.listView;
        case 'kanban':
            return elements.kanbanView;
        case 'calendar':
            return elements.calendarView;
        default:
            return elements.listView;
    }
}

// ============================================
// TASK INTERACTIONS
// ============================================
function initTaskInteractions() {
    // Task items click
    elements.taskItems.forEach(task => {
        task.addEventListener('click', (e) => {
            // Don't open detail if clicking checkbox
            if (e.target.type === 'checkbox') return;

            openDetailPanel(task);
        });
    });

    // Kanban cards click
    elements.kanbanCards.forEach(card => {
        card.addEventListener('click', () => {
            openDetailPanel(card);
        });
    });

    // Checkbox interactions
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const taskItem = e.target.closest('.task-item, .subtask-item');
            if (taskItem) {
                if (e.target.checked) {
                    taskItem.classList.add('completed');

                    // Add completion animation
                    animateTaskCompletion(taskItem);
                } else {
                    taskItem.classList.remove('completed');
                }
            }
        });
    });
}

function animateTaskCompletion(taskItem) {
    // Create confetti effect
    const rect = taskItem.getBoundingClientRect();
    createConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
}

function createConfetti(x, y) {
    const colors = ['#667eea', '#764ba2', '#10b981', '#f59e0b', '#ef4444'];
    const particleCount = 12;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'fixed';
        particle.style.left = x + 'px';
        particle.style.top = y + 'px';
        particle.style.width = '6px';
        particle.style.height = '6px';
        particle.style.borderRadius = '50%';
        particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        particle.style.pointerEvents = 'none';
        particle.style.zIndex = '9999';

        document.body.appendChild(particle);

        const angle = (Math.PI * 2 * i) / particleCount;
        const velocity = 100 + Math.random() * 50;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity;

        animateParticle(particle, vx, vy);
    }
}

function animateParticle(particle, vx, vy) {
    let x = parseFloat(particle.style.left);
    let y = parseFloat(particle.style.top);
    let opacity = 1;
    const gravity = 300;
    const startTime = Date.now();

    function update() {
        const elapsed = (Date.now() - startTime) / 1000;

        x += vx * elapsed;
        y += vy * elapsed + 0.5 * gravity * elapsed * elapsed;
        opacity -= elapsed * 2;

        particle.style.left = x + 'px';
        particle.style.top = y + 'px';
        particle.style.opacity = Math.max(0, opacity);

        if (opacity > 0) {
            requestAnimationFrame(update);
        } else {
            particle.remove();
        }
    }

    requestAnimationFrame(update);
}

// ============================================
// DETAIL PANEL
// ============================================
function openDetailPanel(task) {
    state.selectedTask = task;
    state.detailPanelOpen = true;

    // Show detail panel with animation
    elements.detailPanel.style.display = 'flex';
    setTimeout(() => {
        elements.detailPanel.classList.add('active');
    }, 10);

    // Highlight selected task
    document.querySelectorAll('.task-item, .kanban-card').forEach(t => {
        t.style.outline = 'none';
    });
    task.style.outline = '2px solid var(--primary-color)';
    task.style.outlineOffset = '2px';
}

function closeDetailPanel() {
    state.detailPanelOpen = false;
    elements.detailPanel.classList.remove('active');

    setTimeout(() => {
        elements.detailPanel.style.display = 'none';
    }, 300);

    // Remove highlight
    if (state.selectedTask) {
        state.selectedTask.style.outline = 'none';
        state.selectedTask = null;
    }
}

function initDetailPanel() {
    elements.closeDetailBtn.addEventListener('click', closeDetailPanel);

    // Close on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && state.detailPanelOpen) {
            closeDetailPanel();
        }
    });
}

// ============================================
// MODAL
// ============================================
function openQuickAddModal() {
    elements.quickAddModal.classList.remove('hidden');

    // Focus input
    setTimeout(() => {
        const input = elements.quickAddModal.querySelector('.quick-task-input');
        if (input) input.focus();
    }, 100);
}

function closeQuickAddModal() {
    elements.quickAddModal.classList.add('hidden');

    // Clear input
    const input = elements.quickAddModal.querySelector('.quick-task-input');
    if (input) input.value = '';
}

function initModal() {
    elements.addTaskBtn.addEventListener('click', openQuickAddModal);
    elements.closeModalBtn.addEventListener('click', closeQuickAddModal);
    elements.cancelTaskBtn.addEventListener('click', closeQuickAddModal);

    // Close on overlay click
    const overlay = elements.quickAddModal.querySelector('.modal-overlay');
    overlay.addEventListener('click', closeQuickAddModal);

    // Close on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !elements.quickAddModal.classList.contains('hidden')) {
            closeQuickAddModal();
        }
    });

    // Handle quick add with Enter
    const input = elements.quickAddModal.querySelector('.quick-task-input');
    if (input) {
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                createQuickTask(input.value);
            }
        });
    }
}

function createQuickTask(taskName) {
    if (!taskName.trim()) return;

    // Show success feedback
    showNotification('Tarea creada exitosamente', 'success');

    // Close modal
    closeQuickAddModal();

    // In a real app, this would add the task to the list
    console.log('Creating task:', taskName);
}

// ============================================
// NOTIFICATIONS
// ============================================
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.position = 'fixed';
    notification.style.bottom = '24px';
    notification.style.right = '24px';
    notification.style.background = type === 'success' ? 'var(--success)' : 'var(--primary-color)';
    notification.style.color = 'white';
    notification.style.padding = '12px 20px';
    notification.style.borderRadius = 'var(--radius-md)';
    notification.style.boxShadow = 'var(--shadow-lg)';
    notification.style.zIndex = '10000';
    notification.style.animation = 'slideUp 0.3s ease';
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ============================================
// KEYBOARD SHORTCUTS
// ============================================
function initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Cmd/Ctrl + K for quick add
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
            e.preventDefault();
            openQuickAddModal();
        }

        // Cmd/Ctrl + 1/2/3 for view switching
        if ((e.metaKey || e.ctrlKey) && ['1', '2', '3'].includes(e.key)) {
            e.preventDefault();
            const layouts = ['list', 'kanban', 'calendar'];
            const index = parseInt(e.key) - 1;
            const btn = document.querySelector(`[data-layout="${layouts[index]}"]`);
            if (btn) btn.click();
        }
    });
}

// ============================================
// HOVER EFFECTS
// ============================================
function initHoverEffects() {
    // Add ripple effect to buttons
    const buttons = document.querySelectorAll('.btn, .btn-icon, .nav-item, .task-item');

    buttons.forEach(button => {
        button.addEventListener('mouseenter', (e) => {
            const rect = button.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const ripple = document.createElement('span');
            ripple.style.position = 'absolute';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.style.width = '0';
            ripple.style.height = '0';
            ripple.style.borderRadius = '50%';
            ripple.style.background = 'rgba(255, 255, 255, 0.1)';
            ripple.style.transform = 'translate(-50%, -50%)';
            ripple.style.pointerEvents = 'none';

            if (button.style.position !== 'absolute' && button.style.position !== 'fixed') {
                button.style.position = 'relative';
            }
            button.style.overflow = 'hidden';

            button.appendChild(ripple);

            setTimeout(() => {
                ripple.style.transition = 'all 0.6s ease';
                ripple.style.width = '200px';
                ripple.style.height = '200px';
                ripple.style.opacity = '0';
            }, 10);

            setTimeout(() => ripple.remove(), 600);
        });
    });
}

// ============================================
// CALENDAR INTERACTIONS
// ============================================
function initCalendar() {
    const calendarDays = document.querySelectorAll('.calendar-day');

    calendarDays.forEach(day => {
        day.addEventListener('click', () => {
            if (!day.classList.contains('other-month')) {
                // Show tasks for this day
                showNotification('Ver tareas del día ' + day.querySelector('.day-number')?.textContent);
            }
        });
    });
}

// ============================================
// DRAG AND DROP (Kanban)
// ============================================
function initDragAndDrop() {
    const kanbanCards = document.querySelectorAll('.kanban-card');
    const kanbanColumns = document.querySelectorAll('.kanban-cards');

    kanbanCards.forEach(card => {
        card.draggable = true;

        card.addEventListener('dragstart', (e) => {
            card.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
        });

        card.addEventListener('dragend', () => {
            card.classList.remove('dragging');
        });
    });

    kanbanColumns.forEach(column => {
        column.addEventListener('dragover', (e) => {
            e.preventDefault();
            const dragging = document.querySelector('.dragging');
            if (dragging) {
                column.appendChild(dragging);
            }
        });
    });
}

// ============================================
// SEARCH FUNCTIONALITY
// ============================================
function initSearch() {
    const searchInput = document.querySelector('.sidebar-search input');

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();

            if (query.length > 0) {
                // Filter tasks
                const allTasks = document.querySelectorAll('.task-item');
                allTasks.forEach(task => {
                    const title = task.querySelector('.task-title')?.textContent.toLowerCase();
                    if (title && title.includes(query)) {
                        task.style.display = 'flex';
                    } else {
                        task.style.display = 'none';
                    }
                });
            } else {
                // Show all tasks
                const allTasks = document.querySelectorAll('.task-item');
                allTasks.forEach(task => {
                    task.style.display = 'flex';
                });
            }
        });
    }
}

// ============================================
// RESPONSIVE MENU
// ============================================
function initResponsiveMenu() {
    // Add menu toggle button for mobile
    const header = document.querySelector('.content-header');
    if (header && window.innerWidth <= 768) {
        const menuBtn = document.createElement('button');
        menuBtn.className = 'btn-icon menu-toggle';
        menuBtn.innerHTML = `
            <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
                <path d="M3 5H15M3 9H15M3 13H15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
        `;

        header.insertBefore(menuBtn, header.firstChild);

        menuBtn.addEventListener('click', () => {
            const sidebar = document.querySelector('.sidebar');
            sidebar.classList.toggle('active');
        });
    }
}

// ============================================
// THEME TOGGLE (Bonus)
// ============================================
function initThemeToggle() {
    // Add theme toggle to user profile menu
    const userProfile = document.querySelector('.user-profile');

    if (userProfile) {
        userProfile.addEventListener('click', () => {
            showNotification('Configuración de tema próximamente', 'info');
        });
    }
}

// ============================================
// EISENHOWER MATRIX DRAG & DROP
// ============================================
function initEisenhowerDragDrop() {
    const tasks = document.querySelectorAll('.eisenhower-task');
    const quadrants = document.querySelectorAll('.quadrant-tasks');

    let draggedTask = null;

    // Add drag event listeners to tasks
    tasks.forEach(task => {
        task.addEventListener('dragstart', (e) => {
            draggedTask = task;
            task.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/html', task.innerHTML);
        });

        task.addEventListener('dragend', (e) => {
            task.classList.remove('dragging');

            // Remove all drag-over classes
            quadrants.forEach(q => q.classList.remove('drag-over'));
        });
    });

    // Add drop zone event listeners to quadrants
    quadrants.forEach(quadrant => {
        quadrant.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            quadrant.classList.add('drag-over');
        });

        quadrant.addEventListener('dragleave', (e) => {
            // Only remove if we're actually leaving the quadrant
            if (e.target === quadrant) {
                quadrant.classList.remove('drag-over');
            }
        });

        quadrant.addEventListener('drop', (e) => {
            e.preventDefault();
            quadrant.classList.remove('drag-over');

            if (draggedTask && draggedTask.parentNode !== quadrant) {
                // Move the task to the new quadrant
                quadrant.appendChild(draggedTask);

                // Update the task priority based on the quadrant
                const quadrantType = quadrant.closest('.eisenhower-quadrant').classList;
                draggedTask.classList.remove('priority-high', 'priority-medium', 'priority-low');

                if (quadrantType.contains('urgent-important')) {
                    draggedTask.classList.add('priority-high');
                } else if (quadrantType.contains('urgent-not-important')) {
                    draggedTask.classList.add('priority-medium');
                }

                // Update quadrant counts
                updateQuadrantCounts();

                // Show notification
                const quadrantName = quadrant.closest('.eisenhower-quadrant').querySelector('h3').textContent;
                showNotification(`Tarea movida a: ${quadrantName}`, 'success');

                // Add animation
                draggedTask.style.animation = 'fadeIn 0.3s ease-in-out';
                setTimeout(() => {
                    draggedTask.style.animation = '';
                }, 300);
            }
        });
    });
}

function updateQuadrantCounts() {
    const quadrants = document.querySelectorAll('.eisenhower-quadrant');

    quadrants.forEach(quadrant => {
        const tasks = quadrant.querySelectorAll('.eisenhower-task');
        const countElement = quadrant.querySelector('.quadrant-count');
        if (countElement) {
            countElement.textContent = tasks.length;
        }
    });
}


// ============================================
// INITIALIZATION
// ============================================
function init() {
    console.log('🚀 TickTick Mockup Initialized');

    // Initialize all features
    initAppNavigation();
    initNavigation();
    initLayoutSwitching();
    initTaskInteractions();
    initDetailPanel();
    initModal();
    initKeyboardShortcuts();
    initHoverEffects();
    initCalendar();
    initDragAndDrop();
    initEisenhowerDragDrop();
    initSearch();
    initResponsiveMenu();
    initThemeToggle();

    // Show welcome message
    setTimeout(() => {
        showNotification('¡Bienvenido a TickTick! Presiona Cmd/Ctrl + K para agregar una tarea', 'success');
    }, 500);

    // Add CSS for animations
    addCustomAnimations();
}

function addCustomAnimations() {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        
        @keyframes fadeOut {
            from { opacity: 1; }
            to { opacity: 0; }
        }
        
        .dragging {
            opacity: 0.5;
            transform: rotate(2deg);
        }
    `;
    document.head.appendChild(style);
}

// ============================================
// START APPLICATION
// ============================================
document.addEventListener('DOMContentLoaded', init);

// ============================================
// UTILITY FUNCTIONS
// ============================================
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Handle window resize
window.addEventListener('resize', debounce(() => {
    initResponsiveMenu();
}, 250));




