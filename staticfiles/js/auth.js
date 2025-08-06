document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
    
    // Handle registration form
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            registerUser(username, email, password);
        });
    }
    
    // Handle login form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            
            loginUser(username, password);
        });
    }
});

function checkAuthStatus() {
    const authButtons = document.getElementById('auth-buttons');
    if (!authButtons) return;
    
    const token = localStorage.getItem('access_token');
    
    if (token) {
        authButtons.innerHTML = `
            <button onclick="logout()" class="px-4 py-2 bg-gray-100 text-gray-800 rounded-md hover:bg-gray-200">
                Logout
            </button>
        `;
    } else {
        authButtons.innerHTML = `
            <a href="/login" class="px-4 py-2 bg-gray-100 text-gray-800 rounded-md hover:bg-gray-200">
                Login
            </a>
            <a href="/register" class="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                Register
            </a>
        `;
    }
}

async function registerUser(username, email, password) {
    try {
        const response = await fetch('/api/auth/register/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, email, password }),
        });
        
        if (response.ok) {
            const data = await response.json();
            alert('Registration successful! Please login.');
            window.location.href = '/login';
        } else {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'Registration failed');
        }
    } catch (error) {
        alert(error.message);
    }
}

async function loginUser(username, password) {
    try {
        const response = await fetch('/api/auth/login/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password }),
        });
        
        if (response.ok) {
            const data = await response.json();
            localStorage.setItem('access_token', data.access);
            localStorage.setItem('refresh_token', data.refresh);
            window.location.href = '/';
        } else {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'Login failed');
        }
    } catch (error) {
        alert(error.message);
    }
}

function logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    window.location.href = '/login';
}