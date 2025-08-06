document.addEventListener('DOMContentLoaded', initializeTasks);

let taskEventListenersInitialized = false;

function initializeTasks() {
    const token = localStorage.getItem('access_token');
    if (!token) {
        window.location.href = '/login';
        return;
    }

    
    if (!taskEventListenersInitialized) {
        setupTaskEventListeners();
        taskEventListenersInitialized = true;
    }

    loadTasks();
}

function setupTaskEventListeners() {
    const newTaskBtn = document.getElementById('new-task-btn');
    if (newTaskBtn) {
        newTaskBtn.addEventListener('click', handleNewTaskClick);
    }

    const cancelTaskBtn = document.getElementById('cancel-task-btn');
    if (cancelTaskBtn) {
        cancelTaskBtn.addEventListener('click', handleCancelClick);
    }

    const taskForm = document.getElementById('task-form');
    if (taskForm) {
        taskForm.addEventListener('submit', handleFormSubmit);
    }

    const statusFilter = document.getElementById('status-filter');
    if (statusFilter) {
        statusFilter.addEventListener('change', function() {
            loadTasks(this.value);
        });
    }
}

function handleNewTaskClick() {
    document.getElementById('modal-title').textContent = 'New Task';
    document.getElementById('task-id').value = '';
    document.getElementById('task-form').reset();
    document.getElementById('task-status').value = 'pending';
    document.getElementById('task-modal').classList.remove('hidden');
}

function handleCancelClick() {
    document.getElementById('task-modal').classList.add('hidden');
}

function handleFormSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('task-id').value;
    if (id) {
        updateTask(id);
    } else {
        createTask();
    }
}

async function loadTasks(status = '') {
    try {
        const token = localStorage.getItem('access_token');
        let url = `/api/tasks/?timestamp=${new Date().getTime()}`;
        if (status) {
            url += `&status=${status}`;
        }
        
        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Cache-Control': 'no-cache',
            },
        });
        
        if (response.ok) {
            const tasks = await response.json();
            renderTasks(tasks);
        } else {
            if (response.status === 401) {
                logout();
            } else {
                throw new Error('Failed to load tasks');
            }
        }
    } catch (error) {
        console.error('Error loading tasks:', error);
        alert('Error loading tasks. Please try again.');
    }
}

function renderTasks(tasks) {
    const container = document.getElementById('tasks-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (tasks.length === 0) {
        container.innerHTML = '<p class="text-gray-500">No tasks found.</p>';
        return;
    }
    
    const fragment = document.createDocumentFragment();
    
    tasks.forEach(task => {
        const taskElement = document.createElement('div');
        taskElement.className = 'bg-gray-50 p-4 rounded-lg border border-gray-200';
        taskElement.innerHTML = `
            <div class="flex justify-between items-start">
                <div>
                    <h3 class="font-medium ${task.status === 'completed' ? 'line-through text-gray-500' : 'text-gray-900'}">${task.title}</h3>
                    ${task.description ? `<p class="mt-1 text-sm text-gray-600">${task.description}</p>` : ''}
                    ${task.due_date ? `<p class="mt-1 text-xs text-gray-500">Due: ${new Date(task.due_date).toLocaleDateString()}</p>` : ''}
                </div>
                <div class="flex space-x-2">
                    <button data-task-id="${task.id}" class="edit-btn p-1 text-indigo-600 hover:text-indigo-800">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                        </svg>
                    </button>
                    <button data-task-id="${task.id}" class="delete-btn p-1 text-red-600 hover:text-red-800">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
                        </svg>
                    </button>
                    <button data-task-id="${task.id}" data-task-status="${task.status === 'pending' ? 'completed' : 'pending'}" class="toggle-btn p-1 ${task.status === 'pending' ? 'text-green-600 hover:text-green-800' : 'text-yellow-600 hover:text-yellow-800'}">
                        ${task.status === 'pending' ? `
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                            </svg>
                        ` : `
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
                            </svg>
                        `}
                    </button>
                </div>
            </div>
        `;
        fragment.appendChild(taskElement);
    });

    container.appendChild(fragment);

    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            editTask(e.currentTarget.getAttribute('data-task-id'));
        });
    });

    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            deleteTask(e.currentTarget.getAttribute('data-task-id'));
        });
    });

    document.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const newStatus = e.currentTarget.getAttribute('data-task-status');
            toggleTaskStatus(
                e.currentTarget.getAttribute('data-task-id'), 
                newStatus
            );
        });
    });
}

async function createTask() {
    try {
        const token = localStorage.getItem('access_token');
        const title = document.getElementById('task-title').value.trim();
        const description = document.getElementById('task-description').value.trim();
        const due_date = document.getElementById('task-due-date').value;
        const status = document.getElementById('task-status').value;

        if (!title) {
            throw new Error('Title is required');
        }

        const response = await fetch('/api/tasks/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ title, description, due_date, status }),
        });

        if (response.ok) {
            document.getElementById('task-modal').classList.add('hidden');
            document.getElementById('task-form').reset();
            const currentFilter = document.getElementById('status-filter').value;
            await loadTasks(currentFilter);
        } else {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'Failed to create task');
        }
    } catch (error) {
        console.error('Error creating task:', error);
        alert(error.message);
    }
}

async function editTask(taskId) {
    try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`/api/tasks/${taskId}/`, {
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        });

        if (response.ok) {
            const task = await response.json();
            document.getElementById('modal-title').textContent = 'Edit Task';
            document.getElementById('task-id').value = task.id;
            document.getElementById('task-title').value = task.title;
            document.getElementById('task-description').value = task.description || '';
            document.getElementById('task-due-date').value = task.due_date || '';
            document.getElementById('task-status').value = task.status;
            document.getElementById('task-modal').classList.remove('hidden');
        } else if (response.status === 401) {
            logout();
        } else {
            throw new Error('Failed to fetch task');
        }
    } catch (error) {
        console.error('Error editing task:', error);
        alert(error.message);
    }
}

async function updateTask(taskId) {
    try {
        const token = localStorage.getItem('access_token');
        const title = document.getElementById('task-title').value.trim();
        const description = document.getElementById('task-description').value.trim();
        const due_date = document.getElementById('task-due-date').value;
        const status = document.getElementById('task-status').value;

        if (!title) {
            throw new Error('Title is required');
        }

        const response = await fetch(`/api/tasks/${taskId}/`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ title, description, due_date, status }),
        });

        if (response.ok) {
            document.getElementById('task-modal').classList.add('hidden');
            const currentFilter = document.getElementById('status-filter').value;
            await loadTasks(currentFilter);
        } else {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'Failed to update task');
        }
    } catch (error) {
        console.error('Error updating task:', error);
        alert(error.message);
    }
}

async function deleteTask(taskId) {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`/api/tasks/${taskId}/`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        });

        if (response.ok) {
            const currentFilter = document.getElementById('status-filter').value;
            await loadTasks(currentFilter);
        } else if (response.status === 401) {
            logout();
        } else {
            throw new Error('Failed to delete task');
        }
    } catch (error) {
        console.error('Error deleting task:', error);
        alert(error.message);
    }
}

async function toggleTaskStatus(taskId, newStatus) {
    try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`/api/tasks/${taskId}/`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ status: newStatus }),
        });

        if (response.ok) {
            const currentFilter = document.getElementById('status-filter').value;
            await loadTasks(currentFilter);
        } else if (response.status === 401) {
            logout();
        } else {
            throw new Error('Failed to update task status');
        }
    } catch (error) {
        console.error('Error toggling task status:', error);
        alert(error.message);
    }
}

function logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    window.location.href = '/login';
}