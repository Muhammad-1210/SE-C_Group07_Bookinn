// Confirmation page script: render the last confirmed booking from localStorage
(function () {
  'use strict';

  const container = document.getElementById('confirmationContainer');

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

  // Retrieve the last confirmed booking without clearing it on refresh
  function getLastBooking() {
    const bookings = readStorage('bookings');
    if (Array.isArray(bookings) && bookings.length > 0) {
      return bookings[bookings.length - 1];
    }

    const current = readStorage('currentBooking');
    if (current && (current.bookingRef || current.status === 'Confirmed')) {
      return current;
    }

    return null;
  }

  // Render empty state when no booking is found
  function renderNoBooking() {
    container.innerHTML = '';

    const card = document.createElement('section');
    card.className = 'bookinn-card p-4 p-md-5 text-center mx-auto';
    card.style.maxWidth = '640px';

    const heading = document.createElement('h1');
    heading.className = 'page-heading h2 mb-2';
    heading.textContent = 'No booking found';

    const message = document.createElement('p');
    message.className = 'summary-muted mb-4';
    message.textContent = 'We could not find a confirmed booking. Browse our hotels in Pakistan to reserve your stay.';

    const browseBtn = document.createElement('a');
    browseBtn.href = 'hotels.html';
    browseBtn.className = 'btn btn-bookinn-orange no-print';
    browseBtn.textContent = 'Browse Hotels';

    card.append(heading, message, browseBtn);
    container.appendChild(card);
  }

  // Build progress bar: Details > Payment > Confirmed (all done)
  function createProgressBar() {
    const nav = document.createElement('nav');
    nav.className = 'booking-progress mb-4';
    nav.setAttribute('aria-label', 'Booking progress');

    const steps = ['Details', 'Payment', 'Confirmed'];
    steps.forEach((labelText, idx) => {
      const step = document.createElement('span');
      step.className = 'progress-step';

      const dot = document.createElement('span');
      dot.className = 'progress-step-dot';
      dot.setAttribute('aria-hidden', 'true');
      dot.textContent = '\u2713';

      const label = document.createElement('span');
      label.textContent = labelText;

      step.append(dot, label);
      nav.appendChild(step);

      if (idx < steps.length - 1) {
        const sep = document.createElement('span');
        sep.className = 'progress-step-sep';
        sep.setAttribute('aria-hidden', 'true');
        sep.textContent = '>';
        nav.appendChild(sep);
      }
    });

    return nav;
  }

  // Build big green tick icon
  function createSuccessTick() {
    const circle = document.createElement('div');
    circle.className = 'confirm-tick-circle mb-3';
    circle.setAttribute('aria-hidden', 'true');
    circle.innerHTML =
      '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' +
      '<polyline points="20 6 9 17 4 12"></polyline>' +
      '</svg>';
    return circle;
  }

  // Render full confirmation page
  function renderConfirmation(booking) {
    container.innerHTML = '';

    const wrapper = document.createElement('div');
    wrapper.className = 'mx-auto';
    wrapper.style.maxWidth = '760px';

    // Top progress bar
    wrapper.appendChild(createProgressBar());

    // Header section: green tick, heading, booking reference
    const hero = document.createElement('section');
    hero.className = 'text-center mb-4';

    const heading = document.createElement('h1');
    heading.className = 'page-heading h2 mb-2';
    heading.textContent = 'Booking Confirmed!';

    const subtitle = document.createElement('p');
    subtitle.className = 'summary-muted mb-3';
    subtitle.textContent = 'Thank you for booking with Bookinn. Your reservation is confirmed.';

    const refBox = document.createElement('div');
    refBox.className = 'booking-ref-box';

    const refLabel = document.createElement('div');
    refLabel.className = 'small summary-muted fw-semibold';
    refLabel.textContent = 'Booking Reference';

    const refCode = document.createElement('div');
    refCode.className = 'booking-ref-code';
    refCode.textContent = booking.bookingRef || 'BKN-00000';

    refBox.append(refLabel, refCode);
    hero.append(createSuccessTick(), heading, subtitle, refBox);

    // Summary card
    const card = document.createElement('section');
    card.className = 'bookinn-card p-3 p-md-4 mb-4';
    card.setAttribute('aria-labelledby', 'confirmed-summary-heading');

    const cardHeader = document.createElement('div');
    cardHeader.className = 'd-flex flex-wrap justify-content-between align-items-center gap-2 mb-3';

    const cardTitle = document.createElement('h2');
    cardTitle.id = 'confirmed-summary-heading';
    cardTitle.className = 'section-heading mb-0';
    cardTitle.textContent = 'Reservation Summary';

    const statusBadge = document.createElement('span');
    statusBadge.className = 'badge badge-success-bookinn px-3 py-2';
    statusBadge.textContent = booking.status || 'Confirmed';

    cardHeader.append(cardTitle, statusBadge);
    card.appendChild(cardHeader);

    const room = booking.room || {};
    const amountPaid = booking.amountPaid !== undefined ? booking.amountPaid : booking.total;

    const rows = [
      ['Hotel', room.hotelName || 'Pearl Continental'],
      ['City', room.city || 'Lahore'],
      ['Room Type', room.roomType || 'Deluxe Room'],
      ['Check-in', booking.checkIn || '-'],
      ['Check-out', booking.checkOut || '-'],
      ['Nights', `${booking.nights || 1} ${Number(booking.nights) === 1 ? 'Night' : 'Nights'}`],
      ['Guests', `${booking.guests || 1} ${Number(booking.guests) === 1 ? 'Guest' : 'Guests'}`],
      ['Payment Method', booking.paymentMethod || 'Card'],
      ['Amount Paid', formatRs(amountPaid || 0)]
    ];

    rows.forEach(([labelText, valueText], index) => {
      const row = document.createElement('div');
      row.className = index === rows.length - 1 ? 'summary-row summary-total' : 'summary-row';

      const label = document.createElement('span');
      label.className = index === rows.length - 1 ? '' : 'summary-muted';
      label.textContent = labelText;

      const value = document.createElement('span');
      value.className = index === rows.length - 1 ? 'text-success-bookinn' : 'fw-semibold';
      value.textContent = valueText;

      row.append(label, value);
      card.appendChild(row);
    });

    // Action buttons (hidden when printing)
    const actions = document.createElement('div');
    actions.className = 'd-flex flex-column flex-sm-row justify-content-center gap-2 gap-sm-3 no-print';

    const myBookingsBtn = document.createElement('a');
    myBookingsBtn.href = 'my-bookings.html';
    myBookingsBtn.className = 'btn btn-bookinn-navy px-4 py-2';
    myBookingsBtn.textContent = 'View My Bookings';

    const printBtn = document.createElement('button');
    printBtn.type = 'button';
    printBtn.className = 'btn btn-outline-secondary fw-semibold px-4 py-2';
    printBtn.textContent = 'Print';
    printBtn.addEventListener('click', () => window.print());

    const homeBtn = document.createElement('a');
    homeBtn.href = '../index.html';
    homeBtn.className = 'btn btn-bookinn-orange px-4 py-2';
    homeBtn.textContent = 'Back to Home';

    actions.append(myBookingsBtn, printBtn, homeBtn);

    wrapper.append(hero, card, actions);
    container.appendChild(wrapper);
  }

  // Boot page
  const lastBooking = getLastBooking();
  if (!lastBooking) {
    renderNoBooking();
  } else {
    renderConfirmation(lastBooking);
  }
})();
