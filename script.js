// PAGE NAVIGATION
function navigateToPage(hash) {
    // Remove active class from all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });

    // Add active class to the target page
    const targetPage = hash || 'home';
    const pageElement = document.getElementById(targetPage.replace('#', ''));
    if (pageElement) {
        pageElement.classList.add('active');
    }

    // Scroll to top
    window.scrollTo(0, 0);
}

// Handle hash changes
window.addEventListener('hashchange', () => {
    navigateToPage(window.location.hash);
});

// Handle initial page load
window.addEventListener('load', () => {
    const hash = window.location.hash || '#home';
    navigateToPage(hash);
    initializeTasks();
    initializeNotes();
});

// POMODORO TIMER
let timerInterval = null;
let timerMinutes = 25;
let timerSeconds = 0;
let isTimerActive = false;
let isBreakTime = false;
let sessionsCompleted = 0;

const timerDisplay = document.getElementById('timer-display');
const timerStatus = document.getElementById('timer-status');
const timerToggleBtn = document.getElementById('timer-toggle');
const timerResetBtn = document.getElementById('timer-reset');
const timerProgress = document.getElementById('timer-progress');
const sessionsDisplay = document.getElementById('sessions-completed');
const minutesDisplay = document.getElementById('minutes-focused');
const playIcon = document.getElementById('play-icon');
const pauseIcon = document.getElementById('pause-icon');
const timerToggleText = document.getElementById('timer-toggle-text');

function updateTimerDisplay() {
    const mins = String(timerMinutes).padStart(2, '0');
    const secs = String(timerSeconds).padStart(2, '0');
    timerDisplay.textContent = `${mins}:${secs}`;
    
    // Update progress bar
    const totalSeconds = isBreakTime ? 5 * 60 : 25 * 60;
    const currentSeconds = timerMinutes * 60 + timerSeconds;
    const progress = ((totalSeconds - currentSeconds) / totalSeconds) * 100;
    timerProgress.style.width = `${progress}%`;
}

function startTimer() {
    if (!isTimerActive) {
        isTimerActive = true;
        playIcon.style.display = 'none';
        pauseIcon.style.display = 'block';
        timerToggleText.textContent = 'Pause';
        
        timerInterval = setInterval(() => {
            if (timerSeconds === 0) {
                if (timerMinutes === 0) {
                    // Timer completed
                    clearInterval(timerInterval);
                    isTimerActive = false;
                    
                    if (!isBreakTime) {
                        sessionsCompleted++;
                        sessionsDisplay.textContent = sessionsCompleted;
                        minutesDisplay.textContent = sessionsCompleted * 25;
                        
                        // Switch to break
                        isBreakTime = true;
                        timerMinutes = 5;
                        timerStatus.textContent = 'Break Time';
                    } else {
                        // Switch back to work
                        isBreakTime = false;
                        timerMinutes = 25;
                        timerStatus.textContent = 'Focus Time';
                    }
                    
                    timerSeconds = 0;
                    playIcon.style.display = 'block';
                    pauseIcon.style.display = 'none';
                    timerToggleText.textContent = 'Start';
                    updateTimerDisplay();
                    
                    // Alert user
                    alert(isBreakTime ? 'Break time! Take a rest.' : 'Time to focus!');
                } else {
                    timerMinutes--;
                    timerSeconds = 59;
                }
            } else {
                timerSeconds--;
            }
            updateTimerDisplay();
        }, 1000);
    }
}

function pauseTimer() {
    if (isTimerActive) {
        isTimerActive = false;
        clearInterval(timerInterval);
        playIcon.style.display = 'block';
        pauseIcon.style.display = 'none';
        timerToggleText.textContent = 'Start';
    }
}

function resetTimer() {
    clearInterval(timerInterval);
    isTimerActive = false;
    isBreakTime = false;
    timerMinutes = 25;
    timerSeconds = 0;
    timerStatus.textContent = 'Focus Time';
    playIcon.style.display = 'block';
    pauseIcon.style.display = 'none';
    timerToggleText.textContent = 'Start';
    updateTimerDisplay();
}

timerToggleBtn.addEventListener('click', () => {
    if (isTimerActive) {
        pauseTimer();
    } else {
        startTimer();
    }
});

timerResetBtn.addEventListener('click', resetTimer);

// Initialize timer display
updateTimerDisplay();

// TASK MANAGEMENT
let tasks = [
    { id: 1, text: 'Complete project proposal', completed: false },
    { id: 2, text: 'Review team feedback', completed: true },
    { id: 3, text: 'Schedule client meeting', completed: false }
];

const tasksList = document.getElementById('tasks-list');
const newTaskInput = document.getElementById('new-task-input');
const addTaskBtn = document.getElementById('add-task-btn');
const taskProgressText = document.getElementById('task-progress-text');
const taskPercentage = document.getElementById('task-percentage');
const taskProgressFill = document.getElementById('task-progress-fill');

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadTasks() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
}

function updateTaskProgress() {
    const completedCount = tasks.filter(task => task.completed).length;
    const total = tasks.length;
    const percentage = total > 0 ? Math.round((completedCount / total) * 100) : 0;
    
    taskProgressText.textContent = `${completedCount} of ${total} tasks completed`;
    taskPercentage.textContent = `${percentage}%`;
    taskProgressFill.style.width = `${percentage}%`;
}

function renderTasks() {
    if (tasks.length === 0) {
        tasksList.innerHTML = `
            <div class="empty-state">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
                <p>No tasks yet. Add one to get started!</p>
            </div>
        `;
    } else {
        tasksList.innerHTML = tasks.map(task => `
            <div class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                <input type="checkbox" id="task-${task.id}" ${task.completed ? 'checked' : ''}>
                <label for="task-${task.id}">${task.text}</label>
                <button class="task-delete">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </div>
        `).join('');
        
        // Add event listeners
        document.querySelectorAll('.task-item input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const taskId = parseInt(e.target.closest('.task-item').dataset.id);
                toggleTask(taskId);
            });
        });
        
        document.querySelectorAll('.task-delete').forEach(button => {
            button.addEventListener('click', (e) => {
                const taskId = parseInt(e.target.closest('.task-item').dataset.id);
                deleteTask(taskId);
            });
        });
    }
    
    updateTaskProgress();
}

function addTask() {
    const text = newTaskInput.value.trim();
    if (text) {
        const newTask = {
            id: Date.now(),
            text: text,
            completed: false
        };
        tasks.push(newTask);
        newTaskInput.value = '';
        saveTasks();
        renderTasks();
    }
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
}

function initializeTasks() {
    loadTasks();
    renderTasks();
}

addTaskBtn.addEventListener('click', addTask);
newTaskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});


// NOTES MANAGEMENT
let notes = [
    {
        id: 1,
        title: 'Project Ideas',
        content: 'Focus on user experience and seamless design. Consider mobile-first approach.',
        createdAt: new Date('2026-03-20')
    },
    {
        id: 2,
        title: 'Meeting Notes',
        content: 'Discussed Q2 goals and timeline. Next review scheduled for April 5th.',
        createdAt: new Date('2026-03-19')
    }
];

let editingNoteId = null;

const notesGrid = document.getElementById('notes-grid');
const noteForm = document.getElementById('note-form');
const noteFormTitle = document.getElementById('note-form-title');
const noteTitleInput = document.getElementById('note-title-input');
const noteContentInput = document.getElementById('note-content-input');
const newNoteBtn = document.getElementById('new-note-btn');
const saveNoteBtn = document.getElementById('save-note-btn');
const cancelNoteBtn = document.getElementById('cancel-note-btn');
const saveNoteText = document.getElementById('save-note-text');

function saveNotes() {
    // Convert dates to strings for storage
    const notesToSave = notes.map(note => ({
        ...note,
        createdAt: note.createdAt.toISOString()
    }));
    localStorage.setItem('notes', JSON.stringify(notesToSave));
}

function loadNotes() {
    const savedNotes = localStorage.getItem('notes');
    if (savedNotes) {
        // Convert date strings back to Date objects
        notes = JSON.parse(savedNotes).map(note => ({
            ...note,
            createdAt: new Date(note.createdAt)
        }));
    }
}

function formatDate(date) {
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

function renderNotes() {
    if (notes.length === 0) {
        notesGrid.innerHTML = `
            <div class="card empty-state" style="grid-column: 1 / -1;">
                <p>No notes yet. Create your first note to get started!</p>
            </div>
        `;
    } else {
        notesGrid.innerHTML = notes.map(note => `
            <div class="card note-card" data-id="${note.id}">
                <div class="note-header">
                    <h3>${note.title}</h3>
                    <div class="note-actions">
                        <button class="note-btn edit">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                        </button>
                        <button class="note-btn delete">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                        </button>
                    </div>
                </div>
                <p class="note-content">${note.content}</p>
                <p class="note-date">${formatDate(note.createdAt)}</p>
            </div>
        `).join('');
        
        // Add event listeners
        document.querySelectorAll('.note-btn.edit').forEach(button => {
            button.addEventListener('click', (e) => {
                const noteId = parseInt(e.target.closest('.note-card').dataset.id);
                startEditingNote(noteId);
            });
        });
        
        document.querySelectorAll('.note-btn.delete').forEach(button => {
            button.addEventListener('click', (e) => {
                const noteId = parseInt(e.target.closest('.note-card').dataset.id);
                deleteNote(noteId);
            });
        });
    }
}

function showNoteForm() {
    noteForm.style.display = 'block';
    newNoteBtn.disabled = true;
}

function hideNoteForm() {
    noteForm.style.display = 'none';
    noteTitleInput.value = '';
    noteContentInput.value = '';
    editingNoteId = null;
    newNoteBtn.disabled = false;
}

function startCreatingNote() {
    editingNoteId = null;
    noteFormTitle.textContent = 'Create New Note';
    saveNoteText.textContent = 'Create';
    noteTitleInput.value = '';
    noteContentInput.value = '';
    showNoteForm();
    noteTitleInput.focus();
}

function startEditingNote(id) {
    const note = notes.find(n => n.id === id);
    if (note) {
        editingNoteId = id;
        noteFormTitle.textContent = 'Edit Note';
        saveNoteText.textContent = 'Save';
        noteTitleInput.value = note.title;
        noteContentInput.value = note.content;
        showNoteForm();
        noteTitleInput.focus();
    }
}

function saveNote() {
    const title = noteTitleInput.value.trim();
    const content = noteContentInput.value.trim();
    
    if (title && content) {
        if (editingNoteId) {
            // Update existing note
            const note = notes.find(n => n.id === editingNoteId);
            if (note) {
                note.title = title;
                note.content = content;
            }
        } else {
            // Create new note
            const newNote = {
                id: Date.now(),
                title: title,
                content: content,
                createdAt: new Date()
            };
            notes.unshift(newNote);
        }
        
        saveNotes();
        renderNotes();
        hideNoteForm();
    }
}

function deleteNote(id) {
    if (confirm('Are you sure you want to delete this note?')) {
        notes = notes.filter(n => n.id !== id);
        saveNotes();
        renderNotes();
    }
}

function initializeNotes() {
    loadNotes();
    renderNotes();
}

newNoteBtn.addEventListener('click', startCreatingNote);
saveNoteBtn.addEventListener('click', saveNote);
cancelNoteBtn.addEventListener('click', hideNoteForm);

// Allow saving note with Ctrl/Cmd + Enter
noteContentInput.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        saveNote();
    }
});

// THEME TOGGLE
const themeToggleBtn = document.getElementById('theme-toggle');

// Check saved theme on load
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'light') {
    document.body.classList.add('light-mode');
    themeToggleBtn.textContent = '🌙'; // show dark mode icon
} else {
    document.body.classList.remove('light-mode');
    themeToggleBtn.textContent = '☀️'; // show light mode icon
}

themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    const isLight = document.body.classList.contains('light-mode');
    themeToggleBtn.textContent = isLight ? '🌙' : '☀️';
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
});
