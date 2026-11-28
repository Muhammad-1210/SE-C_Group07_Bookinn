// Payment page script: payment method tabs, discounts, countdown, validation, and confirmation
(function () {
  'use strict';

  const DISCOUNT_CODES = {
    SAVE10: { type: 'percent', value: 10, label: '10% off applied' },
    WELCOME500: { type: 'fixed', value: 500, label: 'Rs. 500 off applied' }
  };

  // DOM references
  const noBookingState = document.getElementById('noBookingState');
  const paymentContent = document.getElementById('paymentContent');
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

  const paymentForm = document.getElementById('paymentForm');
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

  const confirmModalEl = document.getElementById('confirmPaymentModal');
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
  let currentBooking = null;
  let confirmModal = null;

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

  // Show error or clear error for a field
  function setFieldError(key, inputEl, message) {
    errorEls[key].textContent = message;
    if (inputEl) {
      inputEl.classList.toggle('is-invalid-field', Boolean(message));
      inputEl.setAttribute('aria-invalid', message ? 'true' : 'false');
    }
  }

  // Calculate subtotal, tax, discount, and final total
  function calculateTotals() {
    const subtotal = Number(currentBooking.subtotal) || 0;
    const tax = Number(currentBooking.tax) || 0;
    let discount = 0;

    if (appliedCode && DISCOUNT_CODES[appliedCode]) {
      const rule = DISCOUNT_CODES[appliedCode];
      if (rule.type === 'percent') {
        discount = Math.round((subtotal * rule.value) / 100);
      } else {
        discount = Math.min(rule.value, subtotal + tax);
      }
    }

    const total = Math.max(0, subtotal + tax - discount);
    return { subtotal, tax, discount, total };
  }

  // Render hotel, stay dates, and guest count in summary card
  function renderStayDetails() {
    summaryContainer.innerHTML = '';
    const room = currentBooking.room || {};

    const hotelTitle = document.createElement('h3');
    hotelTitle.className = 'h5 fw-bold mb-1';
    hotelTitle.textContent = room.hotelName || 'Bookinn Hotel';

    const roomMeta = document.createElement('p');
    roomMeta.className = 'summary-muted mb-3';
    const cityText = room.city ? `${room.city} \u2022 ` : '';
    roomMeta.textContent = `${cityText}${room.roomType || 'Standard Room'}`;

    const rows = [
      ['Check-in', currentBooking.checkIn || '-'],
      ['Check-out', currentBooking.checkOut || '-'],
      ['Nights', `${currentBooking.nights} ${currentBooking.nights === 1 ? 'Night' : 'Nights'}`],
      ['Guests', `${currentBooking.guests} ${currentBooking.guests === 1 ? 'Guest' : 'Guests'}`]
    ];

    const list = document.createElement('div');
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
      list.appendChild(row);
    });

    summaryContainer.append(hotelTitle, roomMeta, list);
  }

  // Render subtotal, tax, discount, and final total
  function renderPriceBreakdown() {
    const { subtotal, tax, discount, total } = calculateTotals();
    priceBreakdown.innerHTML = '';

    const rows = [
      ['Subtotal', formatRs(subtotal), ''],
      ['Tax (10%)', formatRs(tax), ''],
      ['Discount', discount > 0 ? `- ${formatRs(discount)}` : formatRs(0), discount > 0 ? 'text-success-bookinn' : '']
    ];

    rows.forEach(([labelText, valueText, extraClass]) => {
      const row = document.createElement('div');
      row.className = 'summary-row';
      const label = document.createElement('span');
      label.className = 'summary-muted';
      label.textContent = labelText;
      const val = document.createElement('span');
      val.className = `fw-semibold ${extraClass}`.trim();
      val.textContent = valueText;
      row.append(label, val);
      priceBreakdown.appendChild(row);
    });

    const totalRow = document.createElement('div');
    totalRow.className = 'summary-row summary-total';
    const totalLabel = document.createElement('span');
    totalLabel.textContent = 'Total';
    const totalVal = document.createElement('span');
    totalVal.textContent = formatRs(total);
    totalRow.append(totalLabel, totalVal);

    priceBreakdown.appendChild(totalRow);
  }

  // Switch active payment method tab and panel
  function selectPaymentMethod(method) {
    activeMethod = method;

    tabButtons.forEach((btn) => {
      const isSelected = btn.dataset.method === method;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
    });

    Object.entries(paymentPanels).forEach(([key, panel]) => {
      panel.classList.toggle('d-none', key !== method);
    });
  }

  // Apply discount code
  function handleApplyDiscount() {
    const code = discountCodeInput.value.trim().toUpperCase();

    if (!code) {
      appliedCode = '';
      discountFeedback.className = 'field-error';
      discountFeedback.textContent = 'Invalid discount code';
      discountCodeInput.classList.add('is-invalid-field');
      renderPriceBreakdown();
      return;
    }

    if (!DISCOUNT_CODES[code]) {
      appliedCode = '';
      discountFeedback.className = 'field-error';
      discountFeedback.textContent = 'Invalid discount code';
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

  // Individual validators
  function validateCardHolder() {
    const val = cardHolderInput.value.trim();
    const letters = (val.match(/[a-zA-Z]/g) || []).length;
    if (!val || letters < 3) {
      setFieldError('cardHolder', cardHolderInput, 'Enter the card holder name (at least 3 letters).');
      return false;
    }
    setFieldError('cardHolder', cardHolderInput, '');
    return true;
  }

  function validateCardNumber() {
    const digits = cardNumberInput.value.replace(/\s+/g, '');
    if (!/^\d{16}$/.test(digits)) {
      setFieldError('cardNumber', cardNumberInput, 'Card number must be 16 digits.');
      return false;
    }
    setFieldError('cardNumber', cardNumberInput, '');
    return true;
  }

  function validateCardExpiry() {
    const val = cardExpiryInput.value.trim();
    const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(val);
    if (!match) {
      setFieldError('cardExpiry', cardExpiryInput, 'Enter a valid expiry date in MM/YY format.');
      return false;
    }

    const expMonth = Number(match[1]);
    const expYear = 2000 + Number(match[2]);
    // Card remains valid through the end of its expiry month
    const endOfExpiryMonth = new Date(expYear, expMonth, 0, 23, 59, 59);
    if (endOfExpiryMonth < new Date()) {
      setFieldError('cardExpiry', cardExpiryInput, 'Card expiry date must be in the future.');
      return false;
    }

    setFieldError('cardExpiry', cardExpiryInput, '');
    return true;
  }

  function validateCardCvv() {
    const val = cardCvvInput.value.trim();
    if (!/^\d{3}$/.test(val)) {
      setFieldError('cardCvv', cardCvvInput, 'CVV must be 3 digits.');
      return false;
    }
    setFieldError('cardCvv', cardCvvInput, '');
    return true;
  }

  function validateWalletPhone(inputEl, errorKey, label) {
    const cleaned = inputEl.value.replace(/[\s-]/g, '');
    if (!/^(03\d{9}|\+923\d{9})$/.test(cleaned)) {
      setFieldError(errorKey, inputEl, `Enter a valid ${label} mobile number (e.g. 03001234567).`);
      return false;
    }
    setFieldError(errorKey, inputEl, '');
    return true;
  }

  function validatePolicy() {
    if (!policyCheck.checked) {
      setFieldError('policy', policyCheck, 'You must accept the cancellation policy to proceed.');
      return false;
    }
    setFieldError('policy', policyCheck, '');
    return true;
  }

  function validateActiveForm() {
    let methodValid = true;

    if (activeMethod === 'Card') {
      const cardResults = [
        validateCardHolder(),
        validateCardNumber(),
        validateCardExpiry(),
        validateCardCvv()
      ];
      methodValid = cardResults.every(Boolean);
    } else if (activeMethod === 'JazzCash') {
      methodValid = validateWalletPhone(jazzcashPhoneInput, 'jazzcashPhone', 'JazzCash');
    } else if (activeMethod === 'Easypaisa') {
      methodValid = validateWalletPhone(easypaisaPhoneInput, 'easypaisaPhone', 'Easypaisa');
    }

    const policyValid = validatePolicy();
    return methodValid && policyValid;
  }

  // Generate unique-looking booking reference such as BKN-12345
  function generateBookingRef() {
    const randomNum = Math.floor(10000 + Math.random() * 90000);
    return `BKN-${randomNum}`;
  }

  // Confirm and save booking (never storing full card number or CVV)
  function completeBooking() {
    const { discount, total } = calculateTotals();
    const bookingRef = generateBookingRef();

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

    const existingBookings = readStorage('bookings');
    const bookingsList = Array.isArray(existingBookings) ? existingBookings : [];
    bookingsList.push(confirmedBooking);
    localStorage.setItem('bookings', JSON.stringify(bookingsList));

    localStorage.removeItem('bookingDraft');
    window.location.href = 'confirmation.html';
  }

  // 10-minute payment countdown timer
  function startCountdown(seconds) {
    let remaining = seconds;

    const timerId = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(timerId);
        countdownText.textContent = '00:00';
        countdownBadge.classList.add('is-expired');
        timerExpiredAlert.classList.remove('d-none');
        return;
      }

      const mins = String(Math.floor(remaining / 60)).padStart(2, '0');
      const secs = String(remaining % 60).padStart(2, '0');
      countdownText.textContent = `${mins}:${secs}`;
    }, 1000);
  }

  // Format card number in groups of 4 while typing
  cardNumberInput.addEventListener('input', () => {
    const digits = cardNumberInput.value.replace(/\D/g, '').slice(0, 16);
    cardNumberInput.value = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    if (errorEls.cardNumber.textContent) validateCardNumber();
  });

  // Auto-insert slash in MM/YY expiry while typing
  cardExpiryInput.addEventListener('input', () => {
    const digits = cardExpiryInput.value.replace(/\D/g, '').slice(0, 4);
    cardExpiryInput.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    if (errorEls.cardExpiry.textContent) validateCardExpiry();
  });

  cardHolderInput.addEventListener('input', () => {
    if (errorEls.cardHolder.textContent) validateCardHolder();
  });
  cardCvvInput.addEventListener('input', () => {
    cardCvvInput.value = cardCvvInput.value.replace(/\D/g, '').slice(0, 3);
    if (errorEls.cardCvv.textContent) validateCardCvv();
  });
  jazzcashPhoneInput.addEventListener('input', () => {
    if (errorEls.jazzcashPhone.textContent) {
      validateWalletPhone(jazzcashPhoneInput, 'jazzcashPhone', 'JazzCash');
    }
  });
  easypaisaPhoneInput.addEventListener('input', () => {
    if (errorEls.easypaisaPhone.textContent) {
      validateWalletPhone(easypaisaPhoneInput, 'easypaisaPhone', 'Easypaisa');
    }
  });
  policyCheck.addEventListener('change', validatePolicy);

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => selectPaymentMethod(btn.dataset.method));
  });

  applyDiscountBtn.addEventListener('click', handleApplyDiscount);
  discountCodeInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleApplyDiscount();
    }
  });

  paymentForm.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!validateActiveForm()) {
      const firstInvalid = paymentForm.querySelector('.is-invalid-field');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const { total } = calculateTotals();
    confirmModalBody.textContent = `Confirm and pay ${formatRs(total)}?`;
    confirmModal.show();
  });

  confirmPayBtn.addEventListener('click', completeBooking);

  // Boot page
  function init() {
    currentBooking = readStorage('currentBooking');

    if (!currentBooking || !currentBooking.room || !currentBooking.nights) {
      paymentContent.classList.add('d-none');
      noBookingState.classList.remove('d-none');
      return;
    }

    confirmModal = new bootstrap.Modal(confirmModalEl);
    renderStayDetails();
    renderPriceBreakdown();
    startCountdown(600);
  }

  init();
})();
