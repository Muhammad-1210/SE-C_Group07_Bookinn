/**
 * BookInn — Login & Create Account Page Logic
 * Handles tabs, live input validation, password strength meter,
 * show/hide toggles, localStorage accounts, and Forgot Password popup.
 */

(function () {
  'use strict';

  const ACCOUNTS_KEY = 'bookinn_accounts';
  const USER_KEY = 'bookinn_user';
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /* ---------- Small Helper Functions ---------- */
  function getAccounts() {
    try {
      const saved = JSON.parse(localStorage.getItem(ACCOUNTS_KEY));
      return Array.isArray(saved) ? saved : [];
    } catch (err) {
      return [];
    }
  }

  function saveAccounts(accounts) {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  }

  function showToast(message) {
    const toast = document.getElementById('app-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2800);
  }

  function setFieldError(inputEl, errorEl, message) {
    if (!inputEl || !errorEl) return;
    if (message) {
      inputEl.classList.add('is-invalid');
      inputEl.setAttribute('aria-invalid', 'true');
      errorEl.textContent = message;
      errorEl.classList.add('is-visible');
    } else {
      inputEl.classList.remove('is-invalid');
      inputEl.removeAttribute('aria-invalid');
      errorEl.textContent = '';
      errorEl.classList.remove('is-visible');
    }
  }

  function setStatus(statusEl, type, message) {
    if (!statusEl) return;
    statusEl.className = 'auth-status';
    if (!message) {
      statusEl.textContent = '';
      return;
    }
    statusEl.textContent = message;
    statusEl.classList.add('is-visible', 'is-' + type);
  }

  /* ---------- Tab Switching (Keyboard + Click) ---------- */
  const tabSignin = document.getElementById('tab-signin');
  const tabSignup = document.getElementById('tab-signup');
  const panelSignin = document.getElementById('panel-signin');
  const panelSignup = document.getElementById('panel-signup');
  const tabs = [tabSignin, tabSignup];

  function activateTab(tabName, moveFocus) {
    const showSignin = tabName === 'signin';

    tabSignin.classList.toggle('is-active', showSignin);
    tabSignin.setAttribute('aria-selected', String(showSignin));
    tabSignin.tabIndex = showSignin ? 0 : -1;

    tabSignup.classList.toggle('is-active', !showSignin);
    tabSignup.setAttribute('aria-selected', String(!showSignin));
    tabSignup.tabIndex = !showSignin ? 0 : -1;

    panelSignin.classList.toggle('is-active', showSignin);
    panelSignin.hidden = !showSignin;

    panelSignup.classList.toggle('is-active', !showSignin);
    panelSignup.hidden = showSignin;

    if (moveFocus) {
      (showSignin ? tabSignin : tabSignup).focus();
    }
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      activateTab(tab === tabSignin ? 'signin' : 'signup', false);
    });

    // Allow Left/Right/Home/End arrow keys to move between tabs
    tab.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const nextIndex = (index + 1) % tabs.length;
        activateTab(nextIndex === 0 ? 'signin' : 'signup', true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        activateTab('signin', true);
      } else if (e.key === 'End') {
        e.preventDefault();
        activateTab('signup', true);
      }
    });
  });

  const goToSignupBtn = document.getElementById('go-to-signup');
  if (goToSignupBtn) {
    goToSignupBtn.addEventListener('click', function () {
      activateTab('signup', false);
      const nameInput = document.getElementById('signup-name');
      if (nameInput) nameInput.focus();
    });
  }

  /* ---------- Show / Hide Password Buttons ---------- */
  document.querySelectorAll('.toggle-password-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const targetInput = document.getElementById(btn.dataset.target);
      if (!targetInput) return;
      const isHidden = targetInput.type === 'password';
      targetInput.type = isHidden ? 'text' : 'password';
      btn.textContent = isHidden ? 'Hide' : 'Show';
      btn.setAttribute('aria-pressed', String(isHidden));
      btn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
    });
  });

  /* ---------- Sign In Form & Live Validation ---------- */
  const signinForm = document.getElementById('signin-form');
  const signinEmail = document.getElementById('signin-email');
  const signinPassword = document.getElementById('signin-password');
  const signinEmailError = document.getElementById('signin-email-error');
  const signinPasswordError = document.getElementById('signin-password-error');
  const signinStatus = document.getElementById('signin-status');
  const rememberMeBox = document.getElementById('remember-me');
  const signinSubmitBtn = document.getElementById('signin-submit-btn');

  function validateSigninEmail() {
    const value = signinEmail.value.trim();
    if (!value) {
      setFieldError(signinEmail, signinEmailError, 'Email address is required.');
      return false;
    }
    if (!EMAIL_REGEX.test(value)) {
      setFieldError(signinEmail, signinEmailError, 'Please enter a valid email address.');
      return false;
    }
    setFieldError(signinEmail, signinEmailError, '');
    return true;
  }

  function validateSigninPassword() {
    const value = signinPassword.value;
    if (!value) {
      setFieldError(signinPassword, signinPasswordError, 'Password is required.');
      return false;
    }
    if (value.length < 8) {
      setFieldError(signinPassword, signinPasswordError, 'Password must be at least 8 characters.');
      return false;
    }
    setFieldError(signinPassword, signinPasswordError, '');
    return true;
  }

  signinEmail.addEventListener('input', function () {
    setStatus(signinStatus, '', '');
    validateSigninEmail();
  });

  signinPassword.addEventListener('input', function () {
    setStatus(signinStatus, '', '');
    validateSigninPassword();
  });

  signinForm.addEventListener('submit', function (e) {
    e.preventDefault();
    setStatus(signinStatus, '', '');

    const emailOk = validateSigninEmail();
    const passOk = validateSigninPassword();
    if (!emailOk || !passOk) return;

    const emailValue = signinEmail.value.trim().toLowerCase();
    const passwordValue = signinPassword.value;
    const accounts = getAccounts();

    // Look for a matching account in localStorage
    const matchedUser = accounts.find(function (acc) {
      return acc.email.toLowerCase() === emailValue && acc.password === passwordValue;
    });

    if (!matchedUser) {
      // Wrong login: highlight email box in red and display exact error message
      setFieldError(signinEmail, signinEmailError, 'Invalid email address or password');
      setStatus(signinStatus, 'error', 'Invalid email address or password');
      return;
    }

    // Right login: show loading message for 1.5s, save user, then redirect
    signinSubmitBtn.disabled = true;
    setStatus(signinStatus, 'loading', 'Loading... Verifying credentials. Please wait...');

    const sessionUser = {
      name: matchedUser.name,
      email: matchedUser.email,
      loggedInAt: new Date().toISOString(),
    };

    setTimeout(function () {
      // Clear any older session before saving to the chosen storage
      localStorage.removeItem(USER_KEY);
      sessionStorage.removeItem(USER_KEY);

      if (rememberMeBox.checked) {
        localStorage.setItem(USER_KEY, JSON.stringify(sessionUser));
      } else {
        sessionStorage.setItem(USER_KEY, JSON.stringify(sessionUser));
      }

      const params = new URLSearchParams(window.location.search);
      const redirectParam = params.get('redirect') || '';
      const safeRedirect = /^[a-zA-Z0-9_./-]+\.html$/.test(redirectParam) && !redirectParam.includes('..')
        ? redirectParam
        : 'index.html';
      window.location.href = safeRedirect;
    }, 1500);
  });

  /* ---------- Create Account Form & Password Strength ---------- */
  const signupForm = document.getElementById('signup-form');
  const signupName = document.getElementById('signup-name');
  const signupEmail = document.getElementById('signup-email');
  const signupPassword = document.getElementById('signup-password');
  const signupConfirm = document.getElementById('signup-confirm');

  const signupNameError = document.getElementById('signup-name-error');
  const signupEmailError = document.getElementById('signup-email-error');
  const signupPasswordError = document.getElementById('signup-password-error');
  const signupConfirmError = document.getElementById('signup-confirm-error');
  const signupStatus = document.getElementById('signup-status');

  const strengthFill = document.getElementById('strength-fill');
  const strengthText = document.getElementById('strength-text');

  function updateStrengthBar(password) {
    strengthFill.className = 'strength-fill';
    strengthText.className = 'strength-text';

    if (!password) {
      strengthText.textContent = 'Password strength: —';
      return;
    }

    // Score password by length, mixed case, numbers, and symbols
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    if (password.length < 8 || score <= 1) {
      strengthFill.classList.add('is-weak');
      strengthText.classList.add('is-weak');
      strengthText.textContent = 'Password strength: Weak';
    } else if (score <= 3) {
      strengthFill.classList.add('is-medium');
      strengthText.classList.add('is-medium');
      strengthText.textContent = 'Password strength: Medium';
    } else {
      strengthFill.classList.add('is-strong');
      strengthText.classList.add('is-strong');
      strengthText.textContent = 'Password strength: Strong';
    }
  }

  function validateSignupName() {
    const value = signupName.value.trim();
    if (!value) {
      setFieldError(signupName, signupNameError, 'Full name is required.');
      return false;
    }
    setFieldError(signupName, signupNameError, '');
    return true;
  }

  function validateSignupEmail() {
    const value = signupEmail.value.trim();
    if (!value) {
      setFieldError(signupEmail, signupEmailError, 'Email address is required.');
      return false;
    }
    if (!EMAIL_REGEX.test(value)) {
      setFieldError(signupEmail, signupEmailError, 'Please enter a valid email address.');
      return false;
    }
    setFieldError(signupEmail, signupEmailError, '');
    return true;
  }

  function validateSignupPassword() {
    const value = signupPassword.value;
    if (!value) {
      setFieldError(signupPassword, signupPasswordError, 'Password is required.');
      return false;
    }
    if (value.length < 8) {
      setFieldError(signupPassword, signupPasswordError, 'Password must be at least 8 characters.');
      return false;
    }
    setFieldError(signupPassword, signupPasswordError, '');
    return true;
  }

  function validateSignupConfirm() {
    const value = signupConfirm.value;
    if (!value) {
      setFieldError(signupConfirm, signupConfirmError, 'Please confirm your password.');
      return false;
    }
    if (value !== signupPassword.value) {
      setFieldError(signupConfirm, signupConfirmError, 'Passwords do not match.');
      return false;
    }
    setFieldError(signupConfirm, signupConfirmError, '');
    return true;
  }

  signupName.addEventListener('input', validateSignupName);
  signupEmail.addEventListener('input', validateSignupEmail);
  signupPassword.addEventListener('input', function () {
    updateStrengthBar(signupPassword.value);
    validateSignupPassword();
    if (signupConfirm.value) validateSignupConfirm();
  });
  signupConfirm.addEventListener('input', validateSignupConfirm);

  signupForm.addEventListener('submit', function (e) {
    e.preventDefault();
    setStatus(signupStatus, '', '');

    const nameOk = validateSignupName();
    const emailOk = validateSignupEmail();
    const passOk = validateSignupPassword();
    const confirmOk = validateSignupConfirm();
    if (!nameOk || !emailOk || !passOk || !confirmOk) return;

    const cleanName = signupName.value.trim();
    const cleanEmail = signupEmail.value.trim();
    const accounts = getAccounts();

    // Prevent duplicate accounts using the same email
    const alreadyExists = accounts.some(function (acc) {
      return acc.email.toLowerCase() === cleanEmail.toLowerCase();
    });

    if (alreadyExists) {
      setFieldError(signupEmail, signupEmailError, 'An account with this email already exists.');
      setStatus(signupStatus, 'error', 'This email is already registered. Please sign in instead.');
      return;
    }

    accounts.push({
      name: cleanName,
      email: cleanEmail,
      password: signupPassword.value,
    });
    saveAccounts(accounts);

    signupForm.reset();
    updateStrengthBar('');
    showToast('Account created! You can now sign in.');

    // Switch to Sign In and prefill the new email
    activateTab('signin', false);
    signinEmail.value = cleanEmail;
    setFieldError(signinEmail, signinEmailError, '');
    setStatus(signinStatus, 'success', 'Account created successfully! Enter your password to sign in.');
    signinPassword.focus();
  });

  /* ---------- Forgot Password Popup Modal ---------- */
  const forgotTrigger = document.getElementById('forgot-password-trigger');
  const forgotModal = document.getElementById('forgot-modal');
  const forgotClose = document.getElementById('forgot-modal-close');
  const forgotForm = document.getElementById('forgot-form');
  const forgotEmail = document.getElementById('forgot-email');
  const forgotEmailError = document.getElementById('forgot-email-error');
  const forgotStatus = document.getElementById('forgot-status');

  function openForgotModal() {
    forgotModal.classList.add('is-open');
    forgotModal.setAttribute('aria-hidden', 'false');
    setFieldError(forgotEmail, forgotEmailError, '');
    setStatus(forgotStatus, '', '');
    forgotEmail.value = signinEmail.value.trim();
    forgotEmail.focus();
  }

  function closeForgotModal() {
    if (!forgotModal.classList.contains('is-open')) return;
    forgotModal.classList.remove('is-open');
    forgotModal.setAttribute('aria-hidden', 'true');
    forgotTrigger.focus();
  }

  forgotTrigger.addEventListener('click', openForgotModal);
  forgotClose.addEventListener('click', closeForgotModal);

  forgotModal.addEventListener('click', function (e) {
    if (e.target === forgotModal) closeForgotModal();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && forgotModal.classList.contains('is-open')) {
      closeForgotModal();
    }
  });

  forgotEmail.addEventListener('input', function () {
    const value = forgotEmail.value.trim();
    if (!value) {
      setFieldError(forgotEmail, forgotEmailError, 'Email address is required.');
    } else if (!EMAIL_REGEX.test(value)) {
      setFieldError(forgotEmail, forgotEmailError, 'Please enter a valid email address.');
    } else {
      setFieldError(forgotEmail, forgotEmailError, '');
    }
  });

  forgotForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const value = forgotEmail.value.trim();
    if (!value || !EMAIL_REGEX.test(value)) {
      setFieldError(
        forgotEmail,
        forgotEmailError,
        !value ? 'Email address is required.' : 'Please enter a valid email address.'
      );
      return;
    }

    setFieldError(forgotEmail, forgotEmailError, '');
    setStatus(
      forgotStatus,
      'success',
      'If an account exists for ' + value + ', a password reset link has been sent.'
    );
    showToast('Password reset link sent.');
  });
})();
