/**
 * BookInn — My Profile Page Logic
 * Checks login session, loads & validates personal details and preferences,
 * counts past stays from localStorage, and handles Log Out confirmation popup.
 */

(function () {
  'use strict';

  const USER_KEY = 'bookinn_user';
  const ACCOUNTS_KEY = 'bookinn_accounts';
  const BOOKINGS_KEY = 'bookinn_bookings';

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const PHONE_REGEX = /^03\d{2}-?\d{7}$/;
  const CNIC_REGEX = /^(\d{5}-\d{7}-\d{1}|\d{13})$/;

  /* ---------- 1. Read Logged-In User (Redirect if Missing) ---------- */
  function readSession() {
    const localRaw = localStorage.getItem(USER_KEY);
    if (localRaw) {
      try {
        const parsed = JSON.parse(localRaw);
        if (parsed && parsed.email) return { user: parsed, storage: localStorage };
      } catch (err) {
        // Ignore invalid JSON and fall through
      }
    }

    const sessionRaw = sessionStorage.getItem(USER_KEY);
    if (sessionRaw) {
      try {
        const parsed = JSON.parse(sessionRaw);
        if (parsed && parsed.email) return { user: parsed, storage: sessionStorage };
      } catch (err) {
        // Ignore invalid JSON and fall through
      }
    }

    return null;
  }

  const activeSession = readSession();
  if (!activeSession) {
    window.location.href = 'login.html';
    return;
  }

  let currentUser = activeSession.user;
  const activeStorage = activeSession.storage;

  /* ---------- 2. DOM Elements ---------- */
  const displayNameEl = document.getElementById('profile-display-name');
  const displayEmailEl = document.getElementById('profile-display-email');
  const totalStaysEl = document.getElementById('profile-total-stays');

  const profileForm = document.getElementById('profile-form');
  const nameInput = document.getElementById('profile-name');
  const phoneInput = document.getElementById('profile-phone');
  const emailInput = document.getElementById('profile-email');
  const cnicInput = document.getElementById('profile-cnic');

  const nameError = document.getElementById('profile-name-error');
  const phoneError = document.getElementById('profile-phone-error');
  const emailError = document.getElementById('profile-email-error');
  const cnicError = document.getElementById('profile-cnic-error');

  const roomTypeSelect = document.getElementById('pref-room-type');
  const bedSelect = document.getElementById('pref-bed');
  const nonSmokingBox = document.getElementById('pref-nonsmoking');
  const statusBanner = document.getElementById('profile-status');

  // Log Out popup elements
  const logoutBtn = document.getElementById('logout-btn');
  const logoutModal = document.getElementById('logout-modal');
  const logoutModalClose = document.getElementById('logout-modal-close');
  const logoutCancelBtn = document.getElementById('logout-cancel-btn');
  const logoutConfirmBtn = document.getElementById('logout-confirm-btn');

  /* ---------- 3. Helpers ---------- */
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

  function setStatus(type, message) {
    statusBanner.className = 'profile-status';
    if (!message) {
      statusBanner.textContent = '';
      return;
    }
    statusBanner.textContent = message;
    statusBanner.classList.add('is-visible', 'is-' + type);
  }

  // Count bookings with status === "past" in localStorage "bookinn_bookings"
  function countPastStays() {
    try {
      const bookings = JSON.parse(localStorage.getItem(BOOKINGS_KEY));
      if (!Array.isArray(bookings)) return 0;
      return bookings.filter(function (b) {
        return b && b.status === 'past';
      }).length;
    } catch (err) {
      return 0;
    }
  }

  // Check whether a different account is already registered with this email
  function isEmailTaken(email) {
    const newEmail = email.toLowerCase();
    const ownEmail = String(currentUser.email).toLowerCase();

    // Keeping your own email is always allowed
    if (newEmail === ownEmail) return false;

    try {
      const accounts = JSON.parse(localStorage.getItem(ACCOUNTS_KEY));
      if (!Array.isArray(accounts)) return false;
      return accounts.some(function (acc) {
        return acc && acc.email && String(acc.email).toLowerCase() === newEmail;
      });
    } catch (err) {
      // Bad stored data means there are no readable accounts to clash with
      return false;
    }
  }

  /* ---------- 4. Populate Initial Values ---------- */
  function populateProfile() {
    displayNameEl.textContent = currentUser.name || 'Book Inn Member';
    displayEmailEl.textContent = currentUser.email || '';
    totalStaysEl.textContent = 'Total stays: ' + countPastStays();

    nameInput.value = currentUser.name || '';
    phoneInput.value = currentUser.phone || '';
    emailInput.value = currentUser.email || '';
    cnicInput.value = currentUser.cnic || '';

    const prefs = currentUser.preferences || {};
    roomTypeSelect.value = prefs.roomType || 'Standard';
    bedSelect.value = prefs.bedPreference || 'Double';
    nonSmokingBox.checked = Boolean(prefs.nonSmoking);
  }

  /* ---------- 5. Field Validation (While Typing + On Save) ---------- */
  function validateName() {
    const value = nameInput.value.trim();
    if (!value) {
      setFieldError(nameInput, nameError, 'Full name cannot be empty.');
      return false;
    }
    setFieldError(nameInput, nameError, '');
    return true;
  }

  function validateEmail() {
    const value = emailInput.value.trim();
    if (!value) {
      setFieldError(emailInput, emailError, 'Email address is required.');
      return false;
    }
    if (!EMAIL_REGEX.test(value)) {
      setFieldError(emailInput, emailError, 'Please enter a valid email address.');
      return false;
    }
    setFieldError(emailInput, emailError, '');
    return true;
  }

  function validatePhone() {
    const value = phoneInput.value.trim();
    if (!value) {
      setFieldError(phoneInput, phoneError, 'Phone number is required.');
      return false;
    }
    if (!PHONE_REGEX.test(value)) {
      setFieldError(phoneInput, phoneError, 'Enter 11 digits starting with 03 (e.g. 0300-1234567).');
      return false;
    }
    setFieldError(phoneInput, phoneError, '');
    return true;
  }

  function validateCnic() {
    const value = cnicInput.value.trim();
    if (!value) {
      setFieldError(cnicInput, cnicError, 'CNIC is required.');
      return false;
    }
    if (!CNIC_REGEX.test(value)) {
      setFieldError(cnicInput, cnicError, 'Enter 13 digits (e.g. 35202-1234567-1).');
      return false;
    }
    setFieldError(cnicInput, cnicError, '');
    return true;
  }

  nameInput.addEventListener('input', function () {
    setStatus('', '');
    validateName();
  });

  phoneInput.addEventListener('input', function () {
    setStatus('', '');
    validatePhone();
  });

  emailInput.addEventListener('input', function () {
    setStatus('', '');
    validateEmail();
  });

  cnicInput.addEventListener('input', function () {
    setStatus('', '');
    validateCnic();
  });

  /* ---------- 6. Save Changes ---------- */
  profileForm.addEventListener('submit', function (e) {
    e.preventDefault();
    setStatus('', '');

    const nameOk = validateName();
    const phoneOk = validatePhone();
    const emailOk = validateEmail();
    const cnicOk = validateCnic();

    if (!nameOk || !phoneOk || !emailOk || !cnicOk) {
      setStatus('error', 'Please fix the highlighted fields before saving.');
      return;
    }

    // Stop the save if the email belongs to another account
    if (isEmailTaken(emailInput.value.trim())) {
      setFieldError(emailInput, emailError, 'This email is already registered to another account.');
      setStatus('error', 'Please use a different email address.');
      return;
    }

    const oldEmail = currentUser.email;
    const updatedUser = Object.assign({}, currentUser, {
      name: nameInput.value.trim(),
      phone: phoneInput.value.trim(),
      email: emailInput.value.trim(),
      cnic: cnicInput.value.trim(),
      preferences: {
        roomType: roomTypeSelect.value,
        bedPreference: bedSelect.value,
        nonSmoking: nonSmokingBox.checked,
      },
    });

    currentUser = updatedUser;
    activeStorage.setItem(USER_KEY, JSON.stringify(updatedUser));

    // Also update name/email in bookinn_accounts if that account exists
    try {
      const accounts = JSON.parse(localStorage.getItem(ACCOUNTS_KEY));
      if (Array.isArray(accounts)) {
        const updatedAccounts = accounts.map(function (acc) {
          if (acc && acc.email && acc.email.toLowerCase() === String(oldEmail).toLowerCase()) {
            return Object.assign({}, acc, {
              name: updatedUser.name,
              email: updatedUser.email,
            });
          }
          return acc;
        });
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(updatedAccounts));
      }
    } catch (err) {
      // Safe to ignore if accounts list does not exist
    }

    displayNameEl.textContent = updatedUser.name;
    displayEmailEl.textContent = updatedUser.email;
    setStatus('success', 'Profile updated');
    showToast('Profile updated');
  });

  /* ---------- 7. Log Out Confirmation Popup ---------- */
  function openLogoutModal() {
    logoutModal.classList.add('is-open');
    logoutModal.setAttribute('aria-hidden', 'false');
    logoutCancelBtn.focus();
  }

  function closeLogoutModal() {
    if (!logoutModal.classList.contains('is-open')) return;
    logoutModal.classList.remove('is-open');
    logoutModal.setAttribute('aria-hidden', 'true');
    logoutBtn.focus();
  }

  logoutBtn.addEventListener('click', openLogoutModal);
  logoutModalClose.addEventListener('click', closeLogoutModal);
  logoutCancelBtn.addEventListener('click', closeLogoutModal);

  logoutModal.addEventListener('click', function (e) {
    if (e.target === logoutModal) closeLogoutModal();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && logoutModal.classList.contains('is-open')) {
      closeLogoutModal();
    }
  });

  logoutConfirmBtn.addEventListener('click', function () {
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(USER_KEY);
    window.location.href = 'login.html';
  });

  // Load initial profile data and stay count
  populateProfile();
})();
