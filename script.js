// ===== Tab Switching =====
function switchTab(tab) {
    const indicator = document.getElementById('tab-indicator');
    const signinTab = document.getElementById('tab-signin');
    const signupTab = document.getElementById('tab-signup');
    const signinForm = document.getElementById('form-signin');
    const signupForm = document.getElementById('form-signup');
    const forgotForm = document.getElementById('form-forgot');
    const tagline = document.getElementById('auth-tagline');
    const successMsg = document.getElementById('success-message');

    // Hide everything first
    [signinForm, signupForm, forgotForm].forEach(f => f.classList.remove('visible'));
    successMsg.classList.add('hidden');
    clearAllErrors();

    if (tab === 'signin') {
        signinTab.classList.add('active');
        signupTab.classList.remove('active');
        signinTab.setAttribute('aria-selected', 'true');
        signupTab.setAttribute('aria-selected', 'false');
        indicator.classList.remove('right');
        signinForm.classList.add('visible');
        tagline.textContent = 'Welcome back! Sign in to continue.';
    } else {
        signupTab.classList.add('active');
        signinTab.classList.remove('active');
        signupTab.setAttribute('aria-selected', 'true');
        signinTab.setAttribute('aria-selected', 'false');
        indicator.classList.add('right');
        signupForm.classList.add('visible');
        tagline.textContent = 'Create your account to get started.';
    }
}

// ===== Toggle Password Visibility =====
function togglePassword(inputId, btn) {
    const input = document.getElementById(inputId);
    const eyeOpen = btn.querySelector('.eye-open');
    const eyeClosed = btn.querySelector('.eye-closed');
    if (input.type === 'password') {
        input.type = 'text';
        eyeOpen.classList.add('hidden');
        eyeClosed.classList.remove('hidden');
    } else {
        input.type = 'password';
        eyeOpen.classList.remove('hidden');
        eyeClosed.classList.add('hidden');
    }
}

// ===== Password Strength Meter =====
function checkPasswordStrength(password) {
    const bars = [
        document.getElementById('str-bar-1'),
        document.getElementById('str-bar-2'),
        document.getElementById('str-bar-3'),
        document.getElementById('str-bar-4')
    ];
    const text = document.getElementById('strength-text');
    let score = 0;

    if (password.length >= 8) score++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^a-zA-Z0-9]/.test(password)) score++;

    const levels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
    const classes = ['', 'weak', 'fair', 'good', 'strong'];
    const colors = ['', '#f87171', '#fbbf24', '#60a5fa', '#34d399'];

    bars.forEach((bar, i) => {
        bar.className = 'strength-bar';
        if (i < score) bar.classList.add(classes[score]);
    });

    text.textContent = password.length > 0 ? levels[score] : '';
    text.style.color = colors[score] || '';
}

// ===== Validation =====
function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showError(inputId, errorId, message) {
    const wrapper = document.getElementById(inputId).closest('.input-wrapper');
    wrapper.classList.add('error');
    document.getElementById(errorId).textContent = message;
}

function clearError(inputId, errorId) {
    const wrapper = document.getElementById(inputId).closest('.input-wrapper');
    wrapper.classList.remove('error');
    document.getElementById(errorId).textContent = '';
}

function clearAllErrors() {
    document.querySelectorAll('.input-wrapper').forEach(w => w.classList.remove('error'));
    document.querySelectorAll('.input-error').forEach(e => e.textContent = '');
}

// ===== Sign In Handler =====
function handleSignIn(e) {
    e.preventDefault();
    clearAllErrors();
    const email = document.getElementById('signin-email').value.trim();
    const password = document.getElementById('signin-password').value;
    let valid = true;

    if (!email) { showError('signin-email', 'signin-email-error', 'Email is required.'); valid = false; }
    else if (!validateEmail(email)) { showError('signin-email', 'signin-email-error', 'Enter a valid email address.'); valid = false; }

    if (!password) { showError('signin-password', 'signin-password-error', 'Password is required.'); valid = false; }
    else if (password.length < 6) { showError('signin-password', 'signin-password-error', 'Password must be at least 6 characters.'); valid = false; }

    if (!valid) return;

    // Simulate loading
    const btn = document.getElementById('btn-signin');
    const loader = document.getElementById('signin-loader');
    const btnText = btn.querySelector('.btn-text');
    btn.disabled = true;
    btnText.textContent = 'Signing in...';
    loader.classList.remove('hidden');

    setTimeout(() => {
        btn.disabled = false;
        btnText.textContent = 'Sign In';
        loader.classList.add('hidden');

        // Check localStorage for stored user
        const users = JSON.parse(localStorage.getItem('sangam_users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            localStorage.setItem('sangam_session', JSON.stringify({ name: user.name, email: user.email }));
            showSuccess('Welcome Back, ' + (user.name || email.split('@')[0]) + '! 👋', 'Opening Sangam AI Chatbot...');
            showToast('Signed in successfully!', 'success');
            redirectToChatbot();
        } else if (users.find(u => u.email === email)) {
            showError('signin-password', 'signin-password-error', 'Incorrect password.');
            showToast('Invalid credentials', 'error');
        } else {
            // Guest sign-in
            const guestName = email.split('@')[0];
            localStorage.setItem('sangam_session', JSON.stringify({ name: guestName, email }));
            showSuccess('Welcome, ' + guestName + '! 👋', 'Opening Sangam AI Chatbot...');
            showToast('Signed in successfully!', 'success');
            redirectToChatbot();
        }
    }, 1500);
}

// ===== Sign Up Handler =====
function handleSignUp(e) {
    e.preventDefault();
    clearAllErrors();
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;
    const confirm = document.getElementById('signup-confirm').value;
    const terms = document.getElementById('agree-terms').checked;
    let valid = true;

    if (!name) { showError('signup-name', 'signup-name-error', 'Full name is required.'); valid = false; }
    if (!email) { showError('signup-email', 'signup-email-error', 'Email is required.'); valid = false; }
    else if (!validateEmail(email)) { showError('signup-email', 'signup-email-error', 'Enter a valid email address.'); valid = false; }
    if (!password) { showError('signup-password', 'signup-password-error', 'Password is required.'); valid = false; }
    else if (password.length < 8) { showError('signup-password', 'signup-password-error', 'Password must be at least 8 characters.'); valid = false; }
    if (!confirm) { showError('signup-confirm', 'signup-confirm-error', 'Please confirm your password.'); valid = false; }
    else if (password !== confirm) { showError('signup-confirm', 'signup-confirm-error', 'Passwords do not match.'); valid = false; }
    if (!terms) { showToast('Please agree to the Terms & Privacy Policy.', 'error'); valid = false; }

    if (!valid) return;

    const btn = document.getElementById('btn-signup');
    const loader = document.getElementById('signup-loader');
    const btnText = btn.querySelector('.btn-text');
    btn.disabled = true;
    btnText.textContent = 'Creating account...';
    loader.classList.remove('hidden');

    setTimeout(() => {
        btn.disabled = false;
        btnText.textContent = 'Create Account';
        loader.classList.add('hidden');

        // Store user in localStorage
        const users = JSON.parse(localStorage.getItem('sangam_users') || '[]');
        if (users.find(u => u.email === email)) {
            showError('signup-email', 'signup-email-error', 'An account with this email already exists.');
            showToast('Account already exists', 'error');
            return;
        }
        users.push({ name, email, password });
        localStorage.setItem('sangam_users', JSON.stringify(users));
        localStorage.setItem('sangam_session', JSON.stringify({ name, email }));

        showSuccess('Account Created! 🎉', 'Opening Sangam AI Chatbot...');
        showToast('Welcome aboard, ' + name + '!', 'success');
        redirectToChatbot();
    }, 1800);
}

// ===== Forgot Password =====
function showForgotPassword(e) {
    e.preventDefault();
    clearAllErrors();
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('visible'));
    document.querySelector('.tab-switcher').style.display = 'none';
    document.getElementById('auth-tagline').textContent = 'Reset your password';
    document.getElementById('form-forgot').classList.add('visible');
}

function backToSignIn() {
    document.getElementById('form-forgot').classList.remove('visible');
    document.querySelector('.tab-switcher').style.display = 'flex';
    switchTab('signin');
}

function handleForgotPassword(e) {
    e.preventDefault();
    clearAllErrors();
    const email = document.getElementById('forgot-email').value.trim();
    if (!email) { showError('forgot-email', 'forgot-email-error', 'Email is required.'); return; }
    if (!validateEmail(email)) { showError('forgot-email', 'forgot-email-error', 'Enter a valid email address.'); return; }

    const btn = document.getElementById('btn-forgot');
    const loader = document.getElementById('forgot-loader');
    const btnText = btn.querySelector('.btn-text');
    btn.disabled = true;
    btnText.textContent = 'Sending...';
    loader.classList.remove('hidden');

    setTimeout(() => {
        btn.disabled = false;
        btnText.textContent = 'Send Reset Link';
        loader.classList.add('hidden');
        showToast('Reset link sent to ' + email, 'success');
        backToSignIn();
    }, 1500);
}

// ===== Success State =====
function showSuccess(title, text) {
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('visible'));
    document.querySelector('.tab-switcher').style.display = 'none';
    document.getElementById('auth-tagline').textContent = '';
    const msg = document.getElementById('success-message');
    document.getElementById('success-title').textContent = title;
    document.getElementById('success-text').textContent = text;
    msg.classList.remove('hidden');
}

// ===== Redirect to Chatbot =====
function redirectToChatbot() {
    // Countdown then redirect
    let count = 2;
    const textEl = document.getElementById('success-text');
    const timer = setInterval(() => {
        count--;
        if (textEl) textEl.textContent = `Redirecting in ${count}s...`;
        if (count <= 0) {
            clearInterval(timer);
            window.location.href = 'chatbot.html';
        }
    }, 1000);
}

function resetToSignIn() {
    document.getElementById('success-message').classList.add('hidden');
    document.querySelector('.tab-switcher').style.display = 'flex';
    // Reset all form fields
    document.querySelectorAll('.auth-form').forEach(f => f.reset());
    document.querySelectorAll('.strength-bar').forEach(b => b.className = 'strength-bar');
    document.getElementById('strength-text').textContent = '';
    switchTab('signin');
}

// ===== Toast =====
function showToast(message, type) {
    // Remove existing toasts
    document.querySelectorAll('.toast').forEach(t => t.remove());
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icon = type === 'success'
        ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="8,12 11,15 16,9"/></svg>'
        : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f87171" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>';
    toast.innerHTML = icon + '<span>' + message + '</span>';
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.style.animation = 'toastOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ===== Live Validation (clear errors on input) =====
document.addEventListener('DOMContentLoaded', () => {
    const pairs = [
        ['signin-email', 'signin-email-error'],
        ['signin-password', 'signin-password-error'],
        ['signup-name', 'signup-name-error'],
        ['signup-email', 'signup-email-error'],
        ['signup-password', 'signup-password-error'],
        ['signup-confirm', 'signup-confirm-error'],
        ['forgot-email', 'forgot-email-error']
    ];
    pairs.forEach(([inputId, errorId]) => {
        const input = document.getElementById(inputId);
        if (input) {
            input.addEventListener('input', () => clearError(inputId, errorId));
        }
    });
});
