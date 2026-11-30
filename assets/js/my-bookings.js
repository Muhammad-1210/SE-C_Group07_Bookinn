/**
 * BookInn — My Bookings Page Logic
 * Checks login session, loads/seeds bookings in localStorage,
 * builds tabs & cards dynamically, and handles View Details & Cancel popups.
 */

(function () {
  'use strict';

  const BOOKINGS_KEY = 'bookinn_bookings';
  const USER_KEY = 'bookinn_user';

  /* ---------- 1. Check Login Session Immediately ---------- */
  function getLoggedInUser() {
    const raw = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      const user = JSON.parse(raw);
      return user && user.email ? user : null;
    } catch (err) {
      return null;
    }
  }

  if (!getLoggedInUser()) {
    window.location.href = 'login.html?redirect=my-bookings.html';
    return;
  }

  /* ---------- 2. Default Samples & Storage Helpers ---------- */
  const SAMPLE_BOOKINGS = [
    {
      id: 'BK-10421',
      hotelName: 'Serena Hotel Islamabad',
      roomType: 'Deluxe Margalla Suite',
      checkIn: '2026-12-12',
      checkOut: '2026-12-15',
      guests: 2,
      totalPrice: 45000,
      status: 'upcoming',
    },
    {
      id: 'BK-10422',
      hotelName: 'Crown Plaza Islamabad',
      roomType: 'Executive King Room',
      checkIn: '2026-12-22',
      checkOut: '2026-12-24',
      guests: 2,
      totalPrice: 22000,
      status: 'upcoming',
    },
    {
      id: 'BK-10389',
      hotelName: 'The 108 Hotel Islamabad',
      roomType: 'Signature Studio Room',
      checkIn: '2026-10-05',
      checkOut: '2026-10-07',
      guests: 1,
      totalPrice: 18500,
      status: 'past',
    },
  ];

  // Fallback inline hotel illustration if a local image path is missing
  const FALLBACK_SVG =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 340">' +
        '<rect width="600" height="340" fill="#eaf1fa"/>' +
        '<path d="M0 245 Q150 185 300 230 T600 215 L600 340 L0 340 Z" fill="#c9daec"/>' +
        '<rect x="190" y="105" width="220" height="165" rx="12" fill="#0f2c59"/>' +
        '<rect x="215" y="130" width="38" height="34" rx="4" fill="#eaf1fa"/>' +
        '<rect x="281" y="130" width="38" height="34" rx="4" fill="#eaf1fa"/>' +
        '<rect x="347" y="130" width="38" height="34" rx="4" fill="#eaf1fa"/>' +
        '<rect x="275" y="205" width="50" height="65" rx="25" fill="#1d5bb8"/>' +
        '</svg>'
    );

  // Only seed samples if the "bookinn_bookings" key does not exist yet,
  // and merge any confirmed bookings created in Payment or Room Selection flows.
  function loadBookings() {
    const raw = localStorage.getItem(BOOKINGS_KEY);
    let list;
    if (raw === null) {
      list = SAMPLE_BOOKINGS.slice();
    } else {
      try {
        const parsed = JSON.parse(raw);
        list = Array.isArray(parsed) ? parsed : [];
      } catch (err) {
        list = [];
      }
    }

    const existingIds = new Set(list.map(function (b) { return b && b.id; }));
    let changed = raw === null;

    // Sync from Member 4 payment flow ("bookings")
    try {
      const paidList = JSON.parse(localStorage.getItem('bookings'));
      if (Array.isArray(paidList)) {
        paidList.forEach(function (pb) {
          if (!pb || !pb.bookingRef || existingIds.has(pb.bookingRef)) return;
          const room = pb.room || {};
          list.unshift({
            id: pb.bookingRef,
            hotelName: room.hotelName || 'Book Inn Hotel',
            roomType: room.roomType || 'Deluxe Room',
            checkIn: pb.checkIn || '',
            checkOut: pb.checkOut || '',
            guests: Number(pb.guests) || 1,
            totalPrice: Number(pb.amountPaid !== undefined ? pb.amountPaid : pb.total) || 0,
            status: 'upcoming',
            image: room.image || ''
          });
          existingIds.add(pb.bookingRef);
          changed = true;
        });
      }
    } catch (err) {
      // Ignore malformed JSON
    }

    // Sync from Room Selection confirmation ("bookinn_confirmed_booking")
    try {
      const roomBooking = JSON.parse(localStorage.getItem('bookinn_confirmed_booking'));
      if (roomBooking && roomBooking.reference && !existingIds.has(roomBooking.reference)) {
        list.unshift({
          id: roomBooking.reference,
          hotelName: roomBooking.hotelName || 'Book Inn Hotel',
          roomType: roomBooking.roomName || 'Deluxe Room',
          checkIn: roomBooking.checkin || '',
          checkOut: roomBooking.checkout || '',
          guests: Number(roomBooking.guests) || 1,
          totalPrice: Number(roomBooking.total) || 0,
          status: 'upcoming'
        });
        existingIds.add(roomBooking.reference);
        changed = true;
      }
    } catch (err) {
      // Ignore malformed JSON
    }

    if (changed) {
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list));
    }
    return list;
  }

  function saveBookings(list) {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list));
  }

  function formatPKR(amount) {
    return 'PKR ' + Number(amount).toLocaleString('en-PK');
  }

  function formatReadableDate(dateStr) {
    const parsed = new Date(dateStr + 'T00:00:00');
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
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

  /* ---------- 3. State & DOM References ---------- */
  const TAB_CONFIG = [
    { key: 'upcoming', label: 'Upcoming', emptyText: 'No upcoming bookings yet' },
    { key: 'past', label: 'Past', emptyText: 'No past bookings yet' },
    { key: 'cancelled', label: 'Cancelled', emptyText: 'No cancelled bookings yet' },
  ];

  let bookings = loadBookings();
  let activeTab = 'upcoming';
  let pendingCancelId = null;
  let lastFocusedTrigger = null;

  const tabsContainer = document.getElementById('bookings-tabs');
  const panelEl = document.getElementById('bookings-panel');
  const listContainer = document.getElementById('bookings-list');
  const statusBanner = document.getElementById('bookings-status');

  // Details popup elements
  const detailsModal = document.getElementById('details-modal');
  const detailsBody = document.getElementById('details-modal-body');
  const detailsCloseBtn = document.getElementById('details-modal-close');
  const detailsOkBtn = document.getElementById('details-modal-ok');

  // Cancel confirmation popup elements
  const cancelModal = document.getElementById('cancel-modal');
  const cancelDesc = document.getElementById('cancel-modal-desc');
  const cancelCloseBtn = document.getElementById('cancel-modal-close');
  const keepBookingBtn = document.getElementById('keep-booking-btn');
  const confirmCancelBtn = document.getElementById('confirm-cancel-btn');

  /* ---------- 4. Render Tabs & Cards ---------- */
  function renderTabs(focusActive) {
    tabsContainer.innerHTML = '';

    TAB_CONFIG.forEach(function (tab, index) {
      const count = bookings.filter(function (b) {
        return b.status === tab.key;
      }).length;
      const isSelected = activeTab === tab.key;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'tab-' + tab.key;
      btn.className = 'booking-tab-btn' + (isSelected ? ' is-active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(isSelected));
      btn.setAttribute('aria-controls', 'bookings-panel');
      btn.tabIndex = isSelected ? 0 : -1;
      btn.textContent = tab.label + ' (' + count + ')';

      btn.addEventListener('click', function () {
        activeTab = tab.key;
        renderAll(false);
      });

      // Keyboard navigation across the 3 tabs
      btn.addEventListener('keydown', function (e) {
        let nextIdx = null;
        if (e.key === 'ArrowRight') nextIdx = (index + 1) % TAB_CONFIG.length;
        else if (e.key === 'ArrowLeft') nextIdx = (index - 1 + TAB_CONFIG.length) % TAB_CONFIG.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = TAB_CONFIG.length - 1;

        if (nextIdx !== null) {
          e.preventDefault();
          activeTab = TAB_CONFIG[nextIdx].key;
          renderAll(true);
        }
      });

      tabsContainer.appendChild(btn);
      if (focusActive && isSelected) btn.focus();
    });

    panelEl.setAttribute('aria-labelledby', 'tab-' + activeTab);
  }

  function createBookingCard(booking) {
    const card = document.createElement('article');
    card.className = 'booking-card';

    // Media wrapper with hotel image and status pill
    const media = document.createElement('div');
    media.className = 'booking-card-media';

    const img = document.createElement('img');
    const rawImg = booking.image ? String(booking.image) : '';
    img.src = rawImg ? (rawImg.startsWith('../') ? rawImg.slice(3) : rawImg) : 'assets/images/hero-mountain-hotel.svg';
    img.alt = booking.hotelName + ' exterior view';
    img.addEventListener('error', function () {
      if (img.src !== FALLBACK_SVG) img.src = FALLBACK_SVG;
    });

    const badge = document.createElement('span');
    badge.className = 'status-badge status-badge--' + booking.status;
    badge.textContent = booking.status.charAt(0).toUpperCase() + booking.status.slice(1);

    media.appendChild(img);
    media.appendChild(badge);

    // Card content
    const body = document.createElement('div');
    body.className = 'booking-card-body';

    const topInfo = document.createElement('div');
    const refEl = document.createElement('p');
    refEl.className = 'booking-ref';
    refEl.textContent = 'Ref: ' + booking.id;

    const hotelTitle = document.createElement('h2');
    hotelTitle.className = 'booking-hotel-name';
    hotelTitle.textContent = booking.hotelName;

    const roomEl = document.createElement('p');
    roomEl.className = 'booking-room-type';
    roomEl.textContent = booking.roomType;

    topInfo.appendChild(refEl);
    topInfo.appendChild(hotelTitle);
    topInfo.appendChild(roomEl);

    // Check-in & Check-out box
    const datesBox = document.createElement('div');
    datesBox.className = 'booking-dates-box';
    datesBox.innerHTML =
      '<div>' +
      '<span class="date-col-label">Check-in</span>' +
      '<span class="date-col-value">' + formatReadableDate(booking.checkIn) + '</span>' +
      '</div>' +
      '<div>' +
      '<span class="date-col-label">Check-out</span>' +
      '<span class="date-col-value">' + formatReadableDate(booking.checkOut) + '</span>' +
      '</div>';

    // Footer: Price + Buttons
    const footer = document.createElement('div');
    footer.className = 'booking-card-footer';

    const priceRow = document.createElement('div');
    priceRow.className = 'booking-price-row';
    priceRow.innerHTML =
      '<span class="booking-price-label">Total Price (' +
      booking.guests +
      (booking.guests === 1 ? ' Guest)' : ' Guests)') +
      '</span>' +
      '<span class="booking-price-value">' +
      formatPKR(booking.totalPrice) +
      '</span>';

    const actions = document.createElement('div');
    actions.className = 'booking-actions';

    const detailsBtn = document.createElement('button');
    detailsBtn.type = 'button';
    detailsBtn.className = 'btn btn--primary';
    detailsBtn.textContent = 'View Details';
    detailsBtn.addEventListener('click', function () {
      openDetailsModal(booking, detailsBtn);
    });
    actions.appendChild(detailsBtn);

    // Show "Cancel Booking" button only on upcoming stays
    if (booking.status === 'upcoming') {
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn btn-cancel-outline';
      cancelBtn.textContent = 'Cancel Booking';
      cancelBtn.addEventListener('click', function () {
        openCancelModal(booking, cancelBtn);
      });
      actions.appendChild(cancelBtn);
    }

    footer.appendChild(priceRow);
    footer.appendChild(actions);

    body.appendChild(topInfo);
    body.appendChild(datesBox);
    body.appendChild(footer);

    card.appendChild(media);
    card.appendChild(body);
    return card;
  }

  function renderCards() {
    listContainer.innerHTML = '';

    const matching = bookings.filter(function (b) {
      return b.status === activeTab;
    });

    if (matching.length === 0) {
      const tabInfo = TAB_CONFIG.find(function (t) {
        return t.key === activeTab;
      });
      const emptyBox = document.createElement('div');
      emptyBox.className = 'bookings-empty';

      const emptyTitle = document.createElement('h2');
      emptyTitle.className = 'bookings-empty-title';
      emptyTitle.textContent = tabInfo ? tabInfo.emptyText : 'No bookings found';

      const emptyDesc = document.createElement('p');
      emptyDesc.className = 'bookings-empty-desc';
      emptyDesc.textContent = 'Explore our curated hotels across Pakistan to plan your next stay.';

      const browseLink = document.createElement('a');
      browseLink.href = 'Pages/hotels.html';
      browseLink.className = 'btn btn--primary';
      browseLink.textContent = 'Browse Hotels';

      emptyBox.appendChild(emptyTitle);
      emptyBox.appendChild(emptyDesc);
      emptyBox.appendChild(browseLink);
      listContainer.appendChild(emptyBox);
      return;
    }

    matching.forEach(function (booking) {
      listContainer.appendChild(createBookingCard(booking));
    });
  }

  function renderAll(focusActiveTab) {
    renderTabs(focusActiveTab);
    renderCards();
  }

  /* ---------- 5. View Details Popup ---------- */
  function openDetailsModal(booking, triggerBtn) {
    lastFocusedTrigger = triggerBtn || null;
    document.getElementById('details-modal-title').textContent = booking.hotelName;

    const statusLabel = booking.status.charAt(0).toUpperCase() + booking.status.slice(1);
    const rows = [
      ['Booking Reference', booking.id],
      ['Hotel', booking.hotelName],
      ['Room Type', booking.roomType],
      ['Check-in Date', formatReadableDate(booking.checkIn)],
      ['Check-out Date', formatReadableDate(booking.checkOut)],
      ['Guests', String(booking.guests)],
      ['Total Price', formatPKR(booking.totalPrice)],
      ['Status', statusLabel],
    ];

    detailsBody.innerHTML = '';
    rows.forEach(function (pair) {
      const row = document.createElement('div');
      row.className = 'details-row';

      const keySpan = document.createElement('span');
      keySpan.className = 'details-key';
      keySpan.textContent = pair[0];

      const valSpan = document.createElement('span');
      valSpan.className = 'details-val';
      valSpan.textContent = pair[1];

      row.appendChild(keySpan);
      row.appendChild(valSpan);
      detailsBody.appendChild(row);
    });

    detailsModal.classList.add('is-open');
    detailsModal.setAttribute('aria-hidden', 'false');
    detailsCloseBtn.focus();
  }

  function closeDetailsModal() {
    if (!detailsModal.classList.contains('is-open')) return;
    detailsModal.classList.remove('is-open');
    detailsModal.setAttribute('aria-hidden', 'true');
    if (lastFocusedTrigger) lastFocusedTrigger.focus();
  }

  detailsCloseBtn.addEventListener('click', closeDetailsModal);
  detailsOkBtn.addEventListener('click', closeDetailsModal);
  detailsModal.addEventListener('click', function (e) {
    if (e.target === detailsModal) closeDetailsModal();
  });

  /* ---------- 6. Cancel Booking Confirmation Popup ---------- */
  function openCancelModal(booking, triggerBtn) {
    pendingCancelId = booking.id;
    lastFocusedTrigger = triggerBtn || null;
    cancelDesc.textContent =
      'Do you want to cancel your stay at ' +
      booking.hotelName +
      ' (' +
      formatReadableDate(booking.checkIn) +
      ' – ' +
      formatReadableDate(booking.checkOut) +
      ')?';

    cancelModal.classList.add('is-open');
    cancelModal.setAttribute('aria-hidden', 'false');
    keepBookingBtn.focus();
  }

  function closeCancelModal() {
    if (!cancelModal.classList.contains('is-open')) return;
    cancelModal.classList.remove('is-open');
    cancelModal.setAttribute('aria-hidden', 'true');
    pendingCancelId = null;
    if (lastFocusedTrigger) lastFocusedTrigger.focus();
  }

  cancelCloseBtn.addEventListener('click', closeCancelModal);
  keepBookingBtn.addEventListener('click', closeCancelModal);
  cancelModal.addEventListener('click', function (e) {
    if (e.target === cancelModal) closeCancelModal();
  });

  confirmCancelBtn.addEventListener('click', function () {
    if (!pendingCancelId) return;

    bookings = bookings.map(function (b) {
      if (b.id === pendingCancelId) {
        return Object.assign({}, b, { status: 'cancelled' });
      }
      return b;
    });

    saveBookings(bookings);
    closeCancelModal();
    renderAll(false);

    // Show green confirmation message
    statusBanner.textContent = 'Booking cancelled';
    statusBanner.classList.add('is-visible');
    showToast('Booking cancelled');
  });

  // Close either popup with the Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeDetailsModal();
      closeCancelModal();
    }
  });

  // Initial render
  renderAll(false);
})();
