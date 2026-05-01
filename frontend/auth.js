const API_URL = 'http://localhost:3000/api';

function togglePasswordVisibility(inputId) {
  const input = document.getElementById(inputId);
  if (input.type === 'password') {
    input.type = 'text';
  } else {
    input.type = 'password';
  }
}

function showAlert(boxId, message, type) {
  const box = document.getElementById(boxId);
  box.textContent = message;
  box.className = `alert ${type}`;
  box.classList.remove('hidden');
}

function hideAlert(boxId) {
  const box = document.getElementById(boxId);
  box.classList.add('hidden');
}

function openVerifyModal(email) {
  document.getElementById('verify-modal').classList.remove('hidden');
  document.getElementById('verify-modal').dataset.email = email;
}

function closeVerifyModal() {
  document.getElementById('verify-modal').classList.add('hidden');
  document.getElementById('verify-code').value = '';
  hideAlert('verify-alert-box');
}

// Handle Signup
const signupForm = document.getElementById('signup-form');
if (signupForm) {
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert('alert-box');

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
      const res = await fetch(`${API_URL}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();

      if (res.ok) {
        showAlert('alert-box', data.message, 'success');
        openVerifyModal(email);
      } else {
        showAlert('alert-box', data.error, 'error');
      }
    } catch (err) {
      showAlert('alert-box', 'Network error. Please try again later.', 'error');
    }
  });
}

// Handle Login
const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert('alert-box');

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
      const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();

      if (res.ok) {
        // Save user session and redirect
        localStorage.setItem('user', JSON.stringify(data.user));
        window.location.href = 'dashboard.html';
      } else if (res.status === 403 && data.needs_verification) {
        showAlert('alert-box', data.error, 'error');
        openVerifyModal(email);
      } else {
        showAlert('alert-box', data.error, 'error');
      }
    } catch (err) {
      showAlert('alert-box', 'Network error. Please try again later.', 'error');
    }
  });
}

// Handle Verification
const verifyForm = document.getElementById('verify-form');
if (verifyForm) {
  verifyForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert('verify-alert-box');

    const email = document.getElementById('verify-modal').dataset.email;
    const code = document.getElementById('verify-code').value;

    try {
      const res = await fetch(`${API_URL}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code })
      });
      const data = await res.json();

      if (res.ok) {
        showAlert('verify-alert-box', data.message, 'success');
        setTimeout(() => {
          closeVerifyModal();
          // If on signup page, redirect to login. If on login, tell them to login.
          if (window.location.pathname.includes('signup.html')) {
            window.location.href = 'index.html';
          } else {
            showAlert('alert-box', 'Email verified. You can now login.', 'success');
          }
        }, 1500);
      } else {
        showAlert('verify-alert-box', data.error, 'error');
      }
    } catch (err) {
      showAlert('verify-alert-box', 'Network error.', 'error');
    }
  });
}
