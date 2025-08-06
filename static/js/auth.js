document.addEventListener('DOMContentLoaded', function () {
    checkAuthStatus();

    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const username = document.getElementById('username').value.trim();
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;

            if (!username || !email || !password) {
                showAlert('Please fill in all fields', 'error');
                return;
            }

            try {
                await registerUser(username, email, password);
            } catch (error) {
                console.error('Registration error:', error);
                showAlert(error.message || 'Registration failed', 'error');
            }
        });
    }

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const username = document.getElementById('username').value.trim();
            const password = document.getElementById('password').value;

            if (!username || !password) {
                showAlert('Please fill in all fields', 'error');
                return;
            }

            try {
                await loginUser(username, password);
            } catch (error) {
                console.error('Login error:', error);
                showAlert(error.message || 'Login failed', 'error');
            }
        });
    }
});

function showAlert(message, type = 'success') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `fixed top-4 right-4 p-4 rounded-md shadow-md z-50 transition-all duration-300 ${
        type === 'error' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
    }`;
    alertDiv.textContent = message;
    document.body.appendChild(alertDiv);

    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

function checkAuthStatus() {
    const authButtons = document.getElementById('auth-buttons');
    if (!authButtons) return;

    const token = localStorage.getItem('access_token');

    if (token) {
        const initials = getUserInitialsFromToken(token);
        authButtons.innerHTML = `
            <div class="flex items-center gap-2">
                <div class="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-semibold uppercase">
                    ${initials}
                </div>
                <button onclick="logout()" class="px-3 py-2 bg-gray-100 text-gray-800 rounded-md hover:bg-gray-200 transition">
                    Logout
                </button>
            </div>
        `;
    } else {
        authButtons.innerHTML = `
            <a href="/login" class="px-3 py-2 bg-gray-100 text-gray-800 rounded-md hover:bg-gray-200 transition">
                Login
            </a>
            <a href="/register" class="px-3 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition">
                Register
            </a>
        `;
    }
}

async function registerUser(username, email, password) {
    const response = await fetch('/api/auth/register/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
        },
        body: JSON.stringify({ username, email, password }),
    });

    if (!response.headers.get('content-type')?.includes('application/json')) {
        const text = await response.text();
        if (response.status === 403 && text.includes('CSRF')) {
            throw new Error('Session expired. Please refresh the page and try again.');
        }
        if (response.redirected) {
            window.location.href = response.url;
            return;
        }
        throw new Error('Server error occurred. Please try again later.');
    }

    const data = await response.json();

    if (!response.ok) {
        if (data.errors) {
            const errorMessages = Object.entries(data.errors)
                .map(([field, errors]) => `${field}: ${errors.join(', ')}`)
                .join('\n');
            throw new Error(errorMessages);
        }
        throw new Error(data.detail || 'Registration failed');
    }

    showAlert('Registration successful! Please login.');
    window.location.href = '/login';
}

async function loginUser(username, password) {
    const response = await fetch('/api/auth/login/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
        },
        body: JSON.stringify({ username, password }),
    });

    if (!response.headers.get('content-type')?.includes('application/json')) {
        const text = await response.text();
        if (response.status === 403 && text.includes('CSRF')) {
            throw new Error('Session expired. Please refresh the page and try again.');
        }
        if (response.redirected) {
            window.location.href = response.url;
            return;
        }
        throw new Error('Server error occurred. Please try again later.');
    }

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.detail || 'Login failed');
    }

    localStorage.setItem('access_token', data.access);
    localStorage.setItem('refresh_token', data.refresh);
    window.location.href = '/';
}

function logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    window.location.href = '/login';
}

function getUserInitialsFromToken(token) {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const name = payload.username || '';
        const initials = name.split(' ').map(n => n[0]).join('').toUpperCase();
        return initials || '?';
    } catch (e) {
        return '?';
    }
}
