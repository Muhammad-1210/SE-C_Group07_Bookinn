// Book Inn — Simple plain JavaScript for Booking, Payment, and Confirmation pages

(function () {
  'use strict';

  const FALLBACK_IMAGE = '../images/pearl-continental-deluxe.png';
  const TAX_RATE = 0.10;
  const DRAFT_KEY = 'bookingDraft';

  const SAMPLE_ROOM = {
    hotelName: 'Pearl Continental',
    city: 'Lahore',
    roomType: 'Deluxe Room',
    pricePerNight: 18000,
    image: FALLBACK_IMAGE
  };

  const DISCOUNT_CODES = {
    SAVE10: { type: 'percent', value: 10, label: '10% off applied' },
    WELCOME500: { type: 'fixed', value: 500, label: 'Rs. 500 off applied' }
  };

  /* ---------- Shared Helper Functions ---------- */
  function formatRs(amount) {
    return 'Rs. ' + Number(amount).toLocaleString('en-PK');
  }

  function toLocalISODate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function readStorage(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  }

  // Ensure relative image paths from pages/ have ../ in front
  function fixImagePath(path) {
    if (!path) return FALLBACK_IMAGE;
    if (path.startsWith('http') || path.startsWith('data:') || path.startsWith('/') || path.startsWith('../')) {
      return path;
    }
    return '../' + path;
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function showFieldError(errorEl, inputEl, message) {
    if (errorEl) errorEl.textContent = message;
    if (inputEl) {
      inputEl.classList.toggle('is-invalid-field', Boolean(message));
      inputEl.setAttribute('aria-invalid', message ? 'true' : 'false');
    }
  }

  function isValidPakistaniPhone(phone) {
    const cleaned = phone.replace(/[\s-]/g, '');
    return /^(03\d{9}|\+923\d{9})$/.test(cleaned);
  }

  /* ---------- Shared Mobile Navigation ---------- */
  function initMobileMenu() {
    const toggle = document.getElementById('mobile-menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (!toggle || !drawer) return;

    toggle.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  /* ==========================================================================
     1. BOOKING FORM PAGE
     ========================================================================== */
  function initBookingPage() {
    const form = document.getElementById('bookingForm');
    if (!form) return;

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

    // Load chosen room or fallback sample room
    const storedRoom = readStorage('selectedRoom');
    const selectedRoom =
      storedRoom && storedRoom.hotelName && storedRoom.roomType && Number(storedRoom.pricePerNight) > 0
        ? {
            hotelName: String(storedRoom.hotelName),
            city: storedRoom.city ? String(storedRoom.city) : 'Pakistan',
            roomType: String(storedRoom.roomType),
            pricePerNight: Number(storedRoom.pricePerNight),
            image: fixImagePath(storedRoom.image)
          }
        : { ...SAMPLE_ROOM };

    function calculateNights(checkInStr, checkOutStr) {
      if (!checkInStr || !checkOutStr) return 0;
      const start = new Date(checkInStr + 'T00:00:00');
      const end = new Date(checkOutStr + 'T00:00:00');
      const diffDays = Math.round((end - start) / 86400000);
      return diffDays > 0 ? diffDays : 0;
    }

    function setGuestCount(count) {
      const clamped = Math.max(1, Math.min(6, Number(count) || 1));
      guestsInput.value = String(clamped);
      guestDisplay.textContent = String(clamped);
      guestMinusBtn.disabled = clamped <= 1;
      guestPlusBtn.disabled = clamped >= 6;
    }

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

    function renderSummary() {
      const nights = calculateNights(checkInInput.value, checkOutInput.value);
      const subtotal = nights * selectedRoom.pricePerNight;
      const tax = Math.round(subtotal * TAX_RATE);
      const total = subtotal + tax;
      const guests = Number(guestsInput.value) || 1;

      summaryContainer.innerHTML = `
        <img
          src="${escapeHtml(selectedRoom.image)}"
          alt="${escapeHtml(selectedRoom.hotelName)} - ${escapeHtml(selectedRoom.roomType)}"
          class="summary-room-img mb-3"
          onerror="this.src='${FALLBACK_IMAGE}'"
        />
        <h3 class="h5 fw-bold mb-1">${escapeHtml(selectedRoom.hotelName)}</h3>
        <p class="summary-muted mb-3">${escapeHtml(selectedRoom.city)} &bull; ${escapeHtml(selectedRoom.roomType)}</p>
        <div class="summary-row">
          <span class="summary-muted">Price per night</span>
          <span class="fw-semibold">${formatRs(selectedRoom.pricePerNight)}</span>
        </div>
        <div class="summary-row">
          <span class="summary-muted">Guests</span>
          <span class="fw-semibold">${guests} ${guests === 1 ? 'Guest' : 'Guests'}</span>
        </div>
        <div class="summary-row">
          <span class="summary-muted">Number of nights</span>
          <span class="fw-semibold">${nights > 0 ? `${nights} ${nights === 1 ? 'Night' : 'Nights'}` : 'Select valid dates'}</span>
        </div>
        <div class="summary-row">
          <span class="summary-muted">Subtotal</span>
          <span class="fw-semibold">${formatRs(subtotal)}</span>
        </div>
        <div class="summary-row">
          <span class="summary-muted">Tax (10%)</span>
          <span class="fw-semibold">${formatRs(tax)}</span>
        </div>
        <div class="summary-row summary-total">
          <span>Total</span>
          <span>${formatRs(total)}</span>
        </div>
      `;
    }

    // Field validation functions
    function validateName() {
      const val = fullNameInput.value.trim();
      const letters = (val.match(/[a-zA-Z]/g) || []).length;
      if (!val) {
        showFieldError(errorEls.fullName, fullNameInput, 'Full name is required.');
        return false;
      }
      if (letters < 3) {
        showFieldError(errorEls.fullName, fullNameInput, 'Name must contain at least 3 letters.');
        return false;
      }
      showFieldError(errorEls.fullName, fullNameInput, '');
      return true;
    }

    function validateEmail() {
      const val = emailInput.value.trim();
      if (!val) {
        showFieldError(errorEls.email, emailInput, 'Email address is required.');
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) {
        showFieldError(errorEls.email, emailInput, 'Please enter a valid email address.');
        return false;
      }
      showFieldError(errorEls.email, emailInput, '');
      return true;
    }

    function validatePhone() {
      const val = phoneInput.value.trim();
      if (!val) {
        showFieldError(errorEls.phone, phoneInput, 'Phone number is required.');
        return false;
      }
      if (!isValidPakistaniPhone(val)) {
        showFieldError(errorEls.phone, phoneInput, 'Enter a valid Pakistani mobile number (e.g. 03001234567).');
        return false;
      }
      showFieldError(errorEls.phone, phoneInput, '');
      return true;
    }

    function validateCheckIn() {
      const todayStr = toLocalISODate(new Date());
      if (!checkInInput.value) {
        showFieldError(errorEls.checkIn, checkInInput, 'Please select a check-in date.');
        return false;
      }
      if (checkInInput.value < todayStr) {
        showFieldError(errorEls.checkIn, checkInInput, 'Check-in date cannot be in the past.');
        return false;
      }
      showFieldError(errorEls.checkIn, checkInInput, '');
      return true;
    }

    function validateCheckOut() {
      if (!checkOutInput.value) {
        showFieldError(errorEls.checkOut, checkOutInput, 'Please select a check-out date.');
        return false;
      }
      if (checkInInput.value && checkOutInput.value <= checkInInput.value) {
        showFieldError(errorEls.checkOut, checkOutInput, 'Check-out date must be after check-in date.');
        return false;
      }
      showFieldError(errorEls.checkOut, checkOutInput, '');
      return true;
    }

    function validateGuests() {
      const count = Number(guestsInput.value);
      if (!Number.isInteger(count) || count < 1 || count > 6) {
        showFieldError(errorEls.guests, null, 'Guests must be between 1 and 6.');
        return false;
      }
      showFieldError(errorEls.guests, null, '');
      return true;
    }

    // Set initial dates & restore draft if present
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

    checkOutInput.min = checkInInput.value;
    renderSummary();

    // Events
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
      if (checkInInput.value) checkOutInput.min = checkInInput.value;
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

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const allValid = [
        validateName(),
        validateEmail(),
        validatePhone(),
        validateCheckIn(),
        validateCheckOut(),
        validateGuests()
      ].every(Boolean);

      if (!allValid) {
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
  }

  /* ==========================================================================
     2. PAYMENT PAGE
     ========================================================================== */
  function initPaymentPage() {
    const paymentForm = document.getElementById('paymentForm');
    if (!paymentForm) return;

    const noBookingState = document.getElementById('noBookingState');
    const paymentContent = document.getElementById('paymentContent');
    const currentBooking = readStorage('currentBooking');

    if (!currentBooking || !currentBooking.room || !currentBooking.nights) {
      paymentContent.classList.add('d-none');
      noBookingState.classList.remove('d-none');
      return;
    }

    const countdownBadge = document.getElementById('countdownBadge');
    const countdownText = document.getElementById('countdownText');
    const timerExpiredAlert = document.getElementById('timerExpiredAlert');

    const tabButtons = document.querySelectorAll('.payment-tab-btn');
    const paymentPanels = {
      Card: document.getElementById('panel-Card'),
      JazzCash: document.getElementById('panel-JazzCash'),
      Easypaisa: document.getElementById('panel-Easypaisa'),
      'Pay at Hotel': document.getElementById('panel-PayAtHotel')
    };

    const cardHolderInput = document.getElementById('cardHolder');
    const cardNumberInput = document.getElementById('cardNumber');
    const cardExpiryInput = document.getElementById('cardExpiry');
    const cardCvvInput = document.getElementById('cardCvv');
    const jazzcashPhoneInput = document.getElementById('jazzcashPhone');
    const easypaisaPhoneInput = document.getElementById('easypaisaPhone');
    const policyCheck = document.getElementById('policyCheck');

    const discountCodeInput = document.getElementById('discountCodeInput');
    const applyDiscountBtn = document.getElementById('applyDiscountBtn');
    const discountFeedback = document.getElementById('discountFeedback');

    const summaryContainer = document.getElementById('paymentSummary');
    const priceBreakdown = document.getElementById('priceBreakdown');

    const confirmModal = new bootstrap.Modal(document.getElementById('confirmPaymentModal'));
    const confirmModalBody = document.getElementById('confirmModalBody');
    const confirmPayBtn = document.getElementById('confirmPayBtn');

    const errorEls = {
      cardHolder: document.getElementById('cardHolderError'),
      cardNumber: document.getElementById('cardNumberError'),
      cardExpiry: document.getElementById('cardExpiryError'),
      cardCvv: document.getElementById('cardCvvError'),
      jazzcashPhone: document.getElementById('jazzcashPhoneError'),
      easypaisaPhone: document.getElementById('easypaisaPhoneError'),
      policy: document.getElementById('policyError')
    };

    let activeMethod = 'Card';
    let appliedCode = '';

    function calculateTotals() {
      const subtotal = Number(currentBooking.subtotal) || 0;
      const tax = Number(currentBooking.tax) || 0;
      let discount = 0;

      if (appliedCode && DISCOUNT_CODES[appliedCode]) {
        const rule = DISCOUNT_CODES[appliedCode];
        discount =
          rule.type === 'percent'
            ? Math.round((subtotal * rule.value) / 100)
            : Math.min(rule.value, subtotal + tax);
      }

      const total = Math.max(0, subtotal + tax - discount);
      return { subtotal, tax, discount, total };
    }

    function renderStaySummary() {
      const room = currentBooking.room;
      summaryContainer.innerHTML = `
        <h3 class="h5 fw-bold mb-1">${escapeHtml(room.hotelName || 'Book Inn Hotel')}</h3>
        <p class="summary-muted mb-3">
          ${room.city ? escapeHtml(room.city) + ' &bull; ' : ''}${escapeHtml(room.roomType || 'Standard Room')}
        </p>
        <div class="summary-row">
          <span class="summary-muted">Check-in</span>
          <span class="fw-semibold">${escapeHtml(currentBooking.checkIn || '-')}</span>
        </div>
        <div class="summary-row">
          <span class="summary-muted">Check-out</span>
          <span class="fw-semibold">${escapeHtml(currentBooking.checkOut || '-')}</span>
        </div>
        <div class="summary-row">
          <span class="summary-muted">Nights</span>
          <span class="fw-semibold">${currentBooking.nights} ${currentBooking.nights === 1 ? 'Night' : 'Nights'}</span>
        </div>
        <div class="summary-row">
          <span class="summary-muted">Guests</span>
          <span class="fw-semibold">${currentBooking.guests} ${currentBooking.guests === 1 ? 'Guest' : 'Guests'}</span>
        </div>
      `;
    }

    function renderPriceBreakdown() {
      const { subtotal, tax, discount, total } = calculateTotals();
      priceBreakdown.innerHTML = `
        <div class="summary-row">
          <span class="summary-muted">Subtotal</span>
          <span class="fw-semibold">${formatRs(subtotal)}</span>
        </div>
        <div class="summary-row">
          <span class="summary-muted">Tax (10%)</span>
          <span class="fw-semibold">${formatRs(tax)}</span>
        </div>
        <div class="summary-row">
          <span class="summary-muted">Discount</span>
          <span class="fw-semibold ${discount > 0 ? 'text-success-bookinn' : ''}">
            ${discount > 0 ? '- ' + formatRs(discount) : formatRs(0)}
          </span>
        </div>
        <div class="summary-row summary-total">
          <span>Total</span>
          <span>${formatRs(total)}</span>
        </div>
      `;
    }

    function selectPaymentMethod(method) {
      activeMethod = method;
      tabButtons.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.method === method);
      });
      Object.entries(paymentPanels).forEach(([key, panel]) => {
        panel.classList.toggle('d-none', key !== method);
      });
    }

    function applyDiscount() {
      const code = discountCodeInput.value.trim().toUpperCase();
      if (!code || !DISCOUNT_CODES[code]) {
        appliedCode = '';
        discountFeedback.className = 'field-error';
        discountFeedback.textContent = 'Invalid discount code.';
        discountCodeInput.classList.add('is-invalid-field');
        renderPriceBreakdown();
        return;
      }

      appliedCode = code;
      discountCodeInput.value = code;
      discountCodeInput.classList.remove('is-invalid-field');
      discountFeedback.className = 'field-error text-success-bookinn';
      discountFeedback.textContent = `${code}: ${DISCOUNT_CODES[code].label}`;
      renderPriceBreakdown();
    }

    // Payment validators
    function validateCardHolder() {
      const letters = (cardHolderInput.value.trim().match(/[a-zA-Z]/g) || []).length;
      if (letters < 3) {
        showFieldError(errorEls.cardHolder, cardHolderInput, 'Enter the card holder name (at least 3 letters).');
        return false;
      }
      showFieldError(errorEls.cardHolder, cardHolderInput, '');
      return true;
    }

    function validateCardNumber() {
      const digits = cardNumberInput.value.replace(/\s+/g, '');
      if (!/^\d{16}$/.test(digits)) {
        showFieldError(errorEls.cardNumber, cardNumberInput, 'Card number must be 16 digits.');
        return false;
      }
      showFieldError(errorEls.cardNumber, cardNumberInput, '');
      return true;
    }

    function validateCardExpiry() {
      const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(cardExpiryInput.value.trim());
      if (!match) {
        showFieldError(errorEls.cardExpiry, cardExpiryInput, 'Enter a valid expiry date in MM/YY format.');
        return false;
      }
      const endOfMonth = new Date(2000 + Number(match[2]), Number(match[1]), 0, 23, 59, 59);
      if (endOfMonth < new Date()) {
        showFieldError(errorEls.cardExpiry, cardExpiryInput, 'Card expiry date must be in the future.');
        return false;
      }
      showFieldError(errorEls.cardExpiry, cardExpiryInput, '');
      return true;
    }

    function validateCardCvv() {
      if (!/^\d{3}$/.test(cardCvvInput.value.trim())) {
        showFieldError(errorEls.cardCvv, cardCvvInput, 'CVV must be 3 digits.');
        return false;
      }
      showFieldError(errorEls.cardCvv, cardCvvInput, '');
      return true;
    }

    function validateWalletPhone(inputEl, errorEl, label) {
      if (!isValidPakistaniPhone(inputEl.value.trim())) {
        showFieldError(errorEl, inputEl, `Enter a valid ${label} mobile number (e.g. 03001234567).`);
        return false;
      }
      showFieldError(errorEl, inputEl, '');
      return true;
    }

    function validatePolicy() {
      if (!policyCheck.checked) {
        showFieldError(errorEls.policy, policyCheck, 'You must accept the cancellation policy to proceed.');
        return false;
      }
      showFieldError(errorEls.policy, policyCheck, '');
      return true;
    }

    // 10-minute payment countdown timer
    let remainingSeconds = 600;
    const timerId = setInterval(() => {
      remainingSeconds -= 1;
      if (remainingSeconds <= 0) {
        clearInterval(timerId);
        countdownText.textContent = '00:00';
        countdownBadge.classList.add('is-expired');
        timerExpiredAlert.classList.remove('d-none');
        return;
      }
      const mins = String(Math.floor(remainingSeconds / 60)).padStart(2, '0');
      const secs = String(remainingSeconds % 60).padStart(2, '0');
      countdownText.textContent = `${mins}:${secs}`;
    }, 1000);

    // Input formatting and listeners
    tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => selectPaymentMethod(btn.dataset.method));
    });

    cardNumberInput.addEventListener('input', () => {
      const digits = cardNumberInput.value.replace(/\D/g, '').slice(0, 16);
      cardNumberInput.value = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
      if (errorEls.cardNumber.textContent) validateCardNumber();
    });

    cardExpiryInput.addEventListener('input', () => {
      const digits = cardExpiryInput.value.replace(/\D/g, '').slice(0, 4);
      cardExpiryInput.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
      if (errorEls.cardExpiry.textContent) validateCardExpiry();
    });

    cardCvvInput.addEventListener('input', () => {
      cardCvvInput.value = cardCvvInput.value.replace(/\D/g, '').slice(0, 3);
      if (errorEls.cardCvv.textContent) validateCardCvv();
    });

    cardHolderInput.addEventListener('input', () => {
      if (errorEls.cardHolder.textContent) validateCardHolder();
    });

    jazzcashPhoneInput.addEventListener('input', () => {
      if (errorEls.jazzcashPhone.textContent) {
        validateWalletPhone(jazzcashPhoneInput, errorEls.jazzcashPhone, 'JazzCash');
      }
    });

    easypaisaPhoneInput.addEventListener('input', () => {
      if (errorEls.easypaisaPhone.textContent) {
        validateWalletPhone(easypaisaPhoneInput, errorEls.easypaisaPhone, 'Easypaisa');
      }
    });

    policyCheck.addEventListener('change', validatePolicy);

    applyDiscountBtn.addEventListener('click', applyDiscount);
    discountCodeInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        applyDiscount();
      }
    });

    paymentForm.addEventListener('submit', (event) => {
      event.preventDefault();

      let methodValid = true;
      if (activeMethod === 'Card') {
        methodValid = [
          validateCardHolder(),
          validateCardNumber(),
          validateCardExpiry(),
          validateCardCvv()
        ].every(Boolean);
      } else if (activeMethod === 'JazzCash') {
        methodValid = validateWalletPhone(jazzcashPhoneInput, errorEls.jazzcashPhone, 'JazzCash');
      } else if (activeMethod === 'Easypaisa') {
        methodValid = validateWalletPhone(easypaisaPhoneInput, errorEls.easypaisaPhone, 'Easypaisa');
      }

      const policyValid = validatePolicy();
      if (!methodValid || !policyValid) {
        const firstInvalid = paymentForm.querySelector('.is-invalid-field');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const { total } = calculateTotals();
      confirmModalBody.textContent = `Confirm your booking and pay ${formatRs(total)} via ${activeMethod}?`;
      confirmModal.show();
    });

    confirmPayBtn.addEventListener('click', () => {
      const { discount, total } = calculateTotals();
      const bookingRef = 'BKN-' + Math.floor(10000 + Math.random() * 90000);

      // Save confirmed booking (never save card number or CVV)
      const confirmedBooking = {
        ...currentBooking,
        bookingRef,
        paymentMethod: activeMethod,
        discountCode: appliedCode,
        discount,
        amountPaid: total,
        total,
        status: 'Confirmed',
        confirmedAt: new Date().toISOString()
      };

      localStorage.setItem('currentBooking', JSON.stringify(confirmedBooking));

      const existing = readStorage('bookings');
      const list = Array.isArray(existing) ? existing : [];
      list.push(confirmedBooking);
      localStorage.setItem('bookings', JSON.stringify(list));

      localStorage.removeItem(DRAFT_KEY);
      window.location.href = 'confirmation.html';
    });

    renderStaySummary();
    renderPriceBreakdown();
  }

  /* ==========================================================================
     3. CONFIRMATION PAGE
     ========================================================================== */
  function initConfirmationPage() {
    const container = document.getElementById('confirmationContainer');
    if (!container) return;

    const bookings = readStorage('bookings');
    const current = readStorage('currentBooking');
    const booking =
      Array.isArray(bookings) && bookings.length > 0
        ? bookings[bookings.length - 1]
        : current && (current.bookingRef || current.status === 'Confirmed')
          ? current
          : null;

    if (!booking) {
      container.innerHTML = `
        <section class="bookinn-card p-4 p-md-5 text-center mx-auto" style="max-width: 640px;">
          <h1 class="page-heading mb-2">No Confirmed Booking Found</h1>
          <p class="summary-muted mb-4">
            We could not find a completed reservation yet. Start by choosing your dates on the booking page or browsing stays on the home page.
          </p>
          <div class="d-flex flex-wrap justify-content-center gap-3 no-print">
            <a href="booking.html" class="btn btn-bookinn-primary">Book a Room</a>
            <a href="../index.html" class="btn btn-bookinn-outline">Back to Home</a>
          </div>
        </section>
      `;
      return;
    }

    const room = booking.room || {};
    const amountPaid = booking.amountPaid !== undefined ? booking.amountPaid : booking.total;

    container.innerHTML = `
      <div class="mx-auto" style="max-width: 760px;">
        <nav class="booking-progress mb-4" aria-label="Booking steps">
          <span class="progress-step is-done">
            <span class="progress-step-dot">&#10003;</span>
            <span>Guest Details</span>
          </span>
          <span class="progress-step-sep" aria-hidden="true">&gt;</span>
          <span class="progress-step is-done">
            <span class="progress-step-dot">&#10003;</span>
            <span>Payment</span>
          </span>
          <span class="progress-step-sep" aria-hidden="true">&gt;</span>
          <span class="progress-step is-done">
            <span class="progress-step-dot">&#10003;</span>
            <span>Confirmed</span>
          </span>
        </nav>

        <section class="text-center mb-4">
          <div class="confirm-tick-circle mb-3" aria-hidden="true">
            <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
          <h1 class="page-heading mb-2">Booking Confirmed!</h1>
          <p class="summary-muted mb-3">
            Thank you for choosing Book Inn. Your stay reservation has been recorded.
          </p>
          <div class="booking-ref-box">
            <div class="small summary-muted fw-semibold">Booking Reference</div>
            <div class="booking-ref-code">${escapeHtml(booking.bookingRef || 'BKN-00000')}</div>
          </div>
        </section>

        <section class="bookinn-card p-3 p-md-4 mb-4" aria-labelledby="confirmed-summary-heading">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h2 id="confirmed-summary-heading" class="section-heading mb-0">Reservation Summary</h2>
            <span class="badge badge-success-bookinn px-3 py-2">${escapeHtml(booking.status || 'Confirmed')}</span>
          </div>

          <div class="summary-row">
            <span class="summary-muted">Guest Name</span>
            <span class="fw-semibold">${escapeHtml(booking.fullName || 'Guest')}</span>
          </div>
          <div class="summary-row">
            <span class="summary-muted">Hotel</span>
            <span class="fw-semibold">${escapeHtml(room.hotelName || 'Pearl Continental')}</span>
          </div>
          <div class="summary-row">
            <span class="summary-muted">City</span>
            <span class="fw-semibold">${escapeHtml(room.city || 'Lahore')}</span>
          </div>
          <div class="summary-row">
            <span class="summary-muted">Room Type</span>
            <span class="fw-semibold">${escapeHtml(room.roomType || 'Deluxe Room')}</span>
          </div>
          <div class="summary-row">
            <span class="summary-muted">Check-in</span>
            <span class="fw-semibold">${escapeHtml(booking.checkIn || '-')}</span>
          </div>
          <div class="summary-row">
            <span class="summary-muted">Check-out</span>
            <span class="fw-semibold">${escapeHtml(booking.checkOut || '-')}</span>
          </div>
          <div class="summary-row">
            <span class="summary-muted">Nights</span>
            <span class="fw-semibold">${booking.nights || 1} ${Number(booking.nights) === 1 ? 'Night' : 'Nights'}</span>
          </div>
          <div class="summary-row">
            <span class="summary-muted">Guests</span>
            <span class="fw-semibold">${booking.guests || 1} ${Number(booking.guests) === 1 ? 'Guest' : 'Guests'}</span>
          </div>
          <div class="summary-row">
            <span class="summary-muted">Payment Method</span>
            <span class="fw-semibold">${escapeHtml(booking.paymentMethod || 'Card')}</span>
          </div>
          <div class="summary-row summary-total">
            <span>Amount Paid</span>
            <span class="text-success-bookinn">${formatRs(amountPaid || 0)}</span>
          </div>
        </section>

        <div class="d-flex flex-column flex-sm-row justify-content-center gap-2 gap-sm-3 no-print">
          <a href="booking.html" class="btn btn-bookinn-outline">Book Another Stay</a>
          <button type="button" id="printReceiptBtn" class="btn btn-bookinn-outline">Print Receipt</button>
          <a href="../index.html" class="btn btn-bookinn-primary">Back to Home</a>
        </div>
      </div>
    `;

    const printBtn = document.getElementById('printReceiptBtn');
    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }
  }

  /* ---------- Start Page Scripts ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
    initBookingPage();
    initPaymentPage();
    initConfirmationPage();
  });
})();
