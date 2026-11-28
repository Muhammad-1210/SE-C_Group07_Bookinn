// Booking page script: room summary, live pricing, draft persistence, and validation
(function () {
  'use strict';

  const FALLBACK_IMAGE = '../images/pearl-continental-deluxe.svg';

  const SAMPLE_ROOM = {
    hotelName: 'Pearl Continental',
    city: 'Lahore',
    roomType: 'Deluxe Room',
    pricePerNight: 18000,
    image: FALLBACK_IMAGE
  };

  const TAX_RATE = 0.10;
  const DRAFT_KEY = 'bookingDraft';

  // DOM references
  const form = document.getElementById('bookingForm');
  const fullNameInput = document.getElementById('fullName');
  const emailInput = document.getElementById('email');
  const phoneInput = document.getElementById('phone');
  const checkInInput = document.getElementById('checkIn');
  const checkOutInput = document.getElementById('checkOut');
  const guestsInput = document.getElementById('guestsInput');
  const guestDisplay = document.getElementById('guestDisplay');
  const guestMinusBtn = document.getElementById('guestMinusBtn');
  const guestPlusBtn = document.getElementById('guestPlusBtn');
  const specialRequestsInput = document.getElementById('specialRequests');
  const summaryContainer = document.getElementById('bookingSummary');

  const errorEls = {
    fullName: document.getElementById('fullNameError'),
    email: document.getElementById('emailError'),
    phone: document.getElementById('phoneError'),
    checkIn: document.getElementById('checkInError'),
    checkOut: document.getElementById('checkOutError'),
    guests: document.getElementById('guestsError')
  };

  // Format date object as local YYYY-MM-DD
  function toLocalISODate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // Format number as Pakistani Rupees
  function formatRs(amount) {
    return 'Rs. ' + Number(amount).toLocaleString('en-PK');
  }

  // Safely read JSON from localStorage
  function readStorage(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  }

  // Load selected room or fallback sample room
  function getSelectedRoom() {
    const stored = readStorage('selectedRoom');
    if (stored && stored.hotelName && stored.roomType && Number(stored.pricePerNight) > 0) {
      return {
        hotelName: String(stored.hotelName),
        city: stored.city ? String(stored.city) : 'Pakistan',
        roomType: String(stored.roomType),
        pricePerNight: Number(stored.pricePerNight),
        image: stored.image ? String(stored.image) : FALLBACK_IMAGE
      };
    }
    return { ...SAMPLE_ROOM };
  }

  const selectedRoom = getSelectedRoom();

  // Compute nights between check-in and check-out
  function calculateNights(checkInStr, checkOutStr) {
    if (!checkInStr || !checkOutStr) return 0;
    const start = new Date(checkInStr + 'T00:00:00');
    const end = new Date(checkOutStr + 'T00:00:00');
    const diffDays = Math.round((end - start) / 86400000);
    return diffDays > 0 ? diffDays : 0;
  }

  // Render the right-hand summary card from JS data
  function renderSummary() {
    const nights = calculateNights(checkInInput.value, checkOutInput.value);
    const subtotal = nights * selectedRoom.pricePerNight;
    const tax = Math.round(subtotal * TAX_RATE);
    const total = subtotal + tax;
    const guests = Number(guestsInput.value) || 1;

    summaryContainer.innerHTML = '';

    const img = document.createElement('img');
    img.src = selectedRoom.image;
    img.alt = `${selectedRoom.hotelName} - ${selectedRoom.roomType}`;
    img.className = 'summary-room-img mb-3';
    img.addEventListener('error', () => {
      if (img.getAttribute('src') !== FALLBACK_IMAGE) {
        img.src = FALLBACK_IMAGE;
      }
    });

    const title = document.createElement('h3');
    title.className = 'h5 fw-bold mb-1';
    title.textContent = selectedRoom.hotelName;

    const location = document.createElement('p');
    location.className = 'summary-muted mb-2';
    location.textContent = `${selectedRoom.city} • ${selectedRoom.roomType}`;

    const rowsWrap = document.createElement('div');
    rowsWrap.className = 'mt-3';

    const rows = [
      ['Price per night', formatRs(selectedRoom.pricePerNight)],
      ['Guests', `${guests} ${guests === 1 ? 'Guest' : 'Guests'}`],
      ['Number of nights', nights > 0 ? `${nights} ${nights === 1 ? 'Night' : 'Nights'}` : 'Select valid dates'],
      ['Subtotal', formatRs(subtotal)],
      ['Tax (10%)', formatRs(tax)]
    ];

    rows.forEach(([labelText, valueText]) => {
      const row = document.createElement('div');
      row.className = 'summary-row';
      const label = document.createElement('span');
      label.className = 'summary-muted';
      label.textContent = labelText;
      const val = document.createElement('span');
      val.className = 'fw-semibold';
      val.textContent = valueText;
      row.append(label, val);
      rowsWrap.appendChild(row);
    });

    const totalRow = document.createElement('div');
    totalRow.className = 'summary-row summary-total';
    const totalLabel = document.createElement('span');
    totalLabel.textContent = 'Total';
    const totalVal = document.createElement('span');
    totalVal.textContent = formatRs(total);
    totalRow.append(totalLabel, totalVal);

    summaryContainer.append(img, title, location, rowsWrap, totalRow);
  }

  // Update guest UI state and stepper buttons
  function setGuestCount(count) {
    const clamped = Math.max(1, Math.min(6, Number(count) || 1));
    guestsInput.value = String(clamped);
    guestDisplay.textContent = String(clamped);
    guestMinusBtn.disabled = clamped <= 1;
    guestPlusBtn.disabled = clamped >= 6;
  }

  // Save in-progress form draft to localStorage
  function saveDraft() {
    const draft = {
      fullName: fullNameInput.value,
      email: emailInput.value,
      phone: phoneInput.value,
      checkIn: checkInInput.value,
      checkOut: checkOutInput.value,
      guests: Number(guestsInput.value) || 2,
      specialRequests: specialRequestsInput.value
    };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  }

  // Initialize dates and restore saved draft if available
  function initializeForm() {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const dayAfter = new Date(today);
    dayAfter.setDate(today.getDate() + 2);

    checkInInput.min = toLocalISODate(today);

    const draft = readStorage(DRAFT_KEY);
    if (draft) {
      fullNameInput.value = draft.fullName || '';
      emailInput.value = draft.email || '';
      phoneInput.value = draft.phone || '';
      checkInInput.value = draft.checkIn || toLocalISODate(tomorrow);
      checkOutInput.value = draft.checkOut || toLocalISODate(dayAfter);
      setGuestCount(draft.guests || 2);
      specialRequestsInput.value = draft.specialRequests || '';
    } else {
      checkInInput.value = toLocalISODate(tomorrow);
      checkOutInput.value = toLocalISODate(dayAfter);
      setGuestCount(2);
    }

    if (checkInInput.value) {
      checkOutInput.min = checkInInput.value;
    }
  }

  // Display or clear error message for a field
  function setFieldError(fieldKey, inputEl, message) {
    errorEls[fieldKey].textContent = message;
    if (inputEl) {
      inputEl.classList.toggle('is-invalid-field', Boolean(message));
      inputEl.setAttribute('aria-invalid', message ? 'true' : 'false');
    }
  }

  // Individual field validators
  function validateName() {
    const value = fullNameInput.value.trim();
    const letterCount = (value.match(/[a-zA-Z]/g) || []).length;
    if (!value) {
      setFieldError('fullName', fullNameInput, 'Full name is required.');
      return false;
    }
    if (letterCount < 3) {
      setFieldError('fullName', fullNameInput, 'Name must contain at least 3 letters.');
      return false;
    }
    setFieldError('fullName', fullNameInput, '');
    return true;
  }

  function validateEmail() {
    const value = emailInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!value) {
      setFieldError('email', emailInput, 'Email address is required.');
      return false;
    }
    if (!emailPattern.test(value)) {
      setFieldError('email', emailInput, 'Please enter a valid email address.');
      return false;
    }
    setFieldError('email', emailInput, '');
    return true;
  }

  function validatePhone() {
    const cleaned = phoneInput.value.replace(/[\s-]/g, '');
    const pkPhonePattern = /^(03\d{9}|\+923\d{9})$/;
    if (!cleaned) {
      setFieldError('phone', phoneInput, 'Phone number is required.');
      return false;
    }
    if (!pkPhonePattern.test(cleaned)) {
      setFieldError('phone', phoneInput, 'Enter a valid Pakistani mobile number (e.g. 03001234567).');
      return false;
    }
    setFieldError('phone', phoneInput, '');
    return true;
  }

  function validateCheckIn() {
    const todayStr = toLocalISODate(new Date());
    const value = checkInInput.value;
    if (!value) {
      setFieldError('checkIn', checkInInput, 'Please select a check-in date.');
      return false;
    }
    if (value < todayStr) {
      setFieldError('checkIn', checkInInput, 'Check-in date cannot be in the past.');
      return false;
    }
    setFieldError('checkIn', checkInInput, '');
    return true;
  }

  function validateCheckOut() {
    const checkInVal = checkInInput.value;
    const checkOutVal = checkOutInput.value;
    if (!checkOutVal) {
      setFieldError('checkOut', checkOutInput, 'Please select a check-out date.');
      return false;
    }
    if (checkInVal && checkOutVal <= checkInVal) {
      setFieldError('checkOut', checkOutInput, 'Check-out date must be after check-in date.');
      return false;
    }
    setFieldError('checkOut', checkOutInput, '');
    return true;
  }

  function validateGuests() {
    const count = Number(guestsInput.value);
    if (!Number.isInteger(count) || count < 1 || count > 6) {
      setFieldError('guests', null, 'Guests must be between 1 and 6.');
      return false;
    }
    setFieldError('guests', null, '');
    return true;
  }

  function validateAll() {
    const results = [
      validateName(),
      validateEmail(),
      validatePhone(),
      validateCheckIn(),
      validateCheckOut(),
      validateGuests()
    ];
    return results.every(Boolean);
  }

  // Event listeners for live draft saving, validation, and summary updates
  fullNameInput.addEventListener('input', () => {
    saveDraft();
    if (errorEls.fullName.textContent) validateName();
  });
  fullNameInput.addEventListener('blur', validateName);

  emailInput.addEventListener('input', () => {
    saveDraft();
    if (errorEls.email.textContent) validateEmail();
  });
  emailInput.addEventListener('blur', validateEmail);

  phoneInput.addEventListener('input', () => {
    saveDraft();
    if (errorEls.phone.textContent) validatePhone();
  });
  phoneInput.addEventListener('blur', validatePhone);

  checkInInput.addEventListener('change', () => {
    if (checkInInput.value) {
      checkOutInput.min = checkInInput.value;
    }
    validateCheckIn();
    if (checkOutInput.value) validateCheckOut();
    renderSummary();
    saveDraft();
  });

  checkOutInput.addEventListener('change', () => {
    validateCheckOut();
    renderSummary();
    saveDraft();
  });

  guestMinusBtn.addEventListener('click', () => {
    const current = Number(guestsInput.value) || 1;
    if (current > 1) {
      setGuestCount(current - 1);
      validateGuests();
      renderSummary();
      saveDraft();
    }
  });

  guestPlusBtn.addEventListener('click', () => {
    const current = Number(guestsInput.value) || 1;
    if (current < 6) {
      setGuestCount(current + 1);
      validateGuests();
      renderSummary();
      saveDraft();
    }
  });

  specialRequestsInput.addEventListener('input', saveDraft);

  // Form submission
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!validateAll()) {
      const firstInvalid = form.querySelector('.is-invalid-field');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const nights = calculateNights(checkInInput.value, checkOutInput.value);
    const subtotal = nights * selectedRoom.pricePerNight;
    const tax = Math.round(subtotal * TAX_RATE);
    const total = subtotal + tax;

    const currentBooking = {
      room: selectedRoom,
      fullName: fullNameInput.value.trim(),
      email: emailInput.value.trim(),
      phone: phoneInput.value.replace(/[\s-]/g, ''),
      checkIn: checkInInput.value,
      checkOut: checkOutInput.value,
      guests: Number(guestsInput.value),
      specialRequests: specialRequestsInput.value.trim(),
      nights,
      subtotal,
      tax,
      total
    };

    localStorage.setItem('currentBooking', JSON.stringify(currentBooking));
    window.location.href = 'payment.html';
  });

  // Boot page
  initializeForm();
  renderSummary();
})();
