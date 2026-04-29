document.addEventListener('DOMContentLoaded', () => {
    // Check if token exists on auth pages, redirect to dashboard if true
    const token = localStorage.getItem('token');
    const path = window.location.pathname;
    
    if (token && (path.includes('login.html') || path.includes('signup.html'))) {
        window.location.href = '/dashboard.html';
        return;
    }

    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    
    // Config
    const API_URL = '/auth';

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const usernameInput = document.getElementById('username').value;
            const passwordInput = document.getElementById('password').value;
            const errorMsg = document.getElementById('errorMessage');
            const loginBtn = document.getElementById('loginBtn');
            
            errorMsg.textContent = '';
            loginBtn.disabled = true;
            loginBtn.textContent = 'Logging in...';

            try {
                const response = await fetch(`${API_URL}/login`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ username: usernameInput, password: passwordInput })
                });

                const data = await response.json();

                if (response.ok) {
                    localStorage.setItem('token', data.token);
                    window.location.href = '/dashboard.html';
                } else {
                    errorMsg.textContent = data.message || 'Login failed';
                }
            } catch (err) {
                errorMsg.textContent = 'Network error. Please try again.';
            } finally {
                loginBtn.disabled = false;
                loginBtn.textContent = 'Login';
            }
        });
    }

    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const usernameInput = document.getElementById('username').value;
            const passwordInput = document.getElementById('password').value;
            const errorMsg = document.getElementById('errorMessage');
            const successMsg = document.getElementById('successMessage');
            const signupBtn = document.getElementById('signupBtn');
            
            errorMsg.textContent = '';
            successMsg.textContent = '';
            signupBtn.disabled = true;
            signupBtn.textContent = 'Signing up...';

            try {
                const response = await fetch(`${API_URL}/signup`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ username: usernameInput, password: passwordInput })
                });

                const data = await response.json();

                if (response.ok) {
                    successMsg.textContent = 'Registration successful! Redirecting to login...';
                    setTimeout(() => {
                        window.location.href = '/login.html';
                    }, 2000);
                } else {
                    errorMsg.textContent = data.message || 'Signup failed';
                }
            } catch (err) {
                errorMsg.textContent = 'Network error. Please try again.';
            } finally {
                if(!response || !response.ok){
                    signupBtn.disabled = false;
                    signupBtn.textContent = 'Sign Up';
                }
            }
        });
    }
});
