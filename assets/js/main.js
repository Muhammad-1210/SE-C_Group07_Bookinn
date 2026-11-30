/**
 * BookInn — Shared UI Utilities & Home Page Interactive Controls
 * Loaded on Home, Offers, Contact, Login, My Bookings, and Profile pages.
 */

(function () {
  'use strict';

  const LAST_SEARCH_KEY = 'bookinn_last_search';
  const USER_KEY = 'bookinn_user';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatPKR(amount) {
    return 'PKR ' + Number(amount || 0).toLocaleString('en-PK');
  }

  function toLocalISODate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function safeReadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function safeWriteJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      // Ignore storage quota errors gracefully
    }
  }

  function getLoggedInUser() {
    const raw = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      return parsed && parsed.email ? parsed : null;
    } catch (err) {
      return null;
    }
  }

  function showToast(message) {
    const toast = $('#app-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2800);
  }

  /**
   * Persist booking context for Pages/booking.html (Safa) & Pages/room-selection.html (Meerab).
   */
  function saveBookingIntent(stay, stayDates) {
    let imagePath;
    if (stay.image && stay.image.startsWith('assets/images/')) {
      imagePath = '../' + stay.image;
    } else if (stay.image && stay.image.startsWith('images/')) {
      imagePath = '../' + stay.image;
    } else {
      imagePath = '../assets/images/room-deluxe-real.jpg';
    }

    const selectedRoom = {
      hotelName: stay.hotelName || stay.name,
      city: stay.destination || stay.city || 'Pakistan',
      roomType: stay.roomType || 'Deluxe Room',
      pricePerNight: Number(stay.ratePerNight) || 18000,
      image: imagePath,
    };
    safeWriteJSON('selectedRoom', selectedRoom);

    const existingDraft = safeReadJSON('bookingDraft', {}) || {};
    const user = getLoggedInUser();
    const nextDraft = Object.assign({}, existingDraft, {
      checkIn: (stayDates && stayDates.checkIn) || existingDraft.checkIn || '',
      checkOut: (stayDates && stayDates.checkOut) || existingDraft.checkOut || '',
      guests: Number((stayDates && stayDates.guests) || existingDraft.guests || 2),
      fullName: existingDraft.fullName || (user && user.name) || '',
      email: existingDraft.email || (user && user.email) || '',
      phone: existingDraft.phone || (user && user.phone) || '',
    });
    safeWriteJSON('bookingDraft', nextDraft);

    if (stay.linkedHotelId) {
      safeWriteJSON('bookinn_selected_hotel', stay.linkedHotelId);
    }
  }

  /* ---------- Shared Mobile Navigation ---------- */
  function initNavigation() {
    const toggle = $('#mobile-menu-toggle');
    const drawer = $('#mobile-drawer');
    if (!toggle || !drawer) return;

    function closeDrawer() {
      drawer.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }

    toggle.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    $$('a', drawer).forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        closeDrawer();
        toggle.focus();
      }
    });
  }

  /* ---------- Account Pill Sync ---------- */
  function initAccountNav() {
    const pill = $('#nav-account-pill');
    const mobileLink = $('#mobile-account-link');
    const user = getLoggedInUser();

    if (!user) return;
    const firstName = (user.name || 'Member').trim().split(/\s+/)[0];

    if (pill) {
      pill.textContent = `Hi, ${firstName}`;
      pill.href = 'profile.html';
      pill.setAttribute('aria-label', `Signed in as ${user.name || user.email}. Go to Profile.`);
    }
    if (mobileLink) {
      mobileLink.textContent = `Profile (${firstName})`;
      mobileLink.href = 'profile.html';
    }
  }

  /* ---------- Home Page Data ---------- */
  const STAYS_CATALOG = [
    {
      id: 'serena-islamabad-deluxe',
      hotelName: 'Islamabad Serena Hotel',
      roomType: 'Deluxe Garden Room',
      destination: 'Islamabad',
      ratePerNight: 24500,
      maxGuests: 3,
      rating: 4.9,
      amenities: ['Wi-Fi', 'Breakfast', 'Parking'],
      image: 'assets/images/room-deluxe-real.jpg',
      linkedHotelId: 'serena-islamabad',
      description: 'Heritage-inspired luxury near Margalla Hills with landscaped courtyards and complimentary breakfast.',
    },
    {
      id: 'pc-murree-deluxe',
      hotelName: 'Pearl Continental Murree',
      roomType: 'Deluxe Mountain Room',
      destination: 'Murree Hills',
      ratePerNight: 18500,
      maxGuests: 2,
      rating: 4.8,
      amenities: ['Wi-Fi', 'Mountain View', 'Restaurant'],
      image: 'assets/images/murree-pine-hotel.jpg',
      linkedHotelId: 'pc-murree',
      description: 'Pine-forest hilltop retreat offering panoramic valley views, fine dining, and 24-hour room service.',
    },
    {
      id: 'pc-murree-family',
      hotelName: 'Pearl Continental Murree',
      roomType: 'Family Two-Bed Suite',
      destination: 'Murree Hills',
      ratePerNight: 32000,
      maxGuests: 4,
      rating: 4.8,
      amenities: ['Wi-Fi', '2 Queen Beds', 'Breakfast'],
      image: 'assets/images/room-family-real.jpg',
      linkedHotelId: 'pc-murree',
      description: 'Spacious family suite with two queen beds, extra lounge seating, and pine-valley balcony views.',
    },
    {
      id: 'hunza-serena-altit',
      hotelName: 'Hunza Valley Lodge',
      roomType: 'Executive Peak Suite',
      destination: 'Hunza Valley',
      ratePerNight: 22000,
      maxGuests: 4,
      rating: 4.9,
      amenities: ['Wi-Fi', 'Terrace', 'Guided Treks'],
      image: 'assets/images/room-suite-real.jpg',
      linkedHotelId: 'serena-hunza',
      description: 'Warm timber suites overlooking Rakaposhi and Ultar peaks with organic apricot orchards.',
    },
    {
      id: 'skardu-shangrila-villa',
      hotelName: 'Skardu Summit Resort',
      roomType: 'Lakeside Family Villa',
      destination: 'Skardu',
      ratePerNight: 26000,
      maxGuests: 6,
      rating: 4.7,
      amenities: ['Wi-Fi', 'Lake View', 'Bonfire'],
      image: 'assets/images/skardu-summit-peaks.jpg',
      linkedHotelId: 'shangrila-skardu',
      description: 'Serene mountain base near Upper Kachura Lake with stargazing deck and Balti hospitality.',
    },
    {
      id: 'lahore-heritage-crown',
      hotelName: 'Lahore Heritage Palace',
      roomType: 'Royal Executive Suite',
      destination: 'Lahore',
      ratePerNight: 19500,
      maxGuests: 3,
      rating: 4.8,
      amenities: ['Wi-Fi', 'Rooftop Pool', 'Valet'],
      image: 'assets/images/lahore-heritage-hotel.jpg',
      linkedHotelId: 'lahore-heritage',
      description: 'Mughal-inspired boutique luxury steps from Mall Road with courtyard dining and spa access.',
    },
  ];

  const DESTINATIONS = [
    { city: 'Islamabad', region: 'Capital Territory', tagline: 'Margalla foothills & serene avenues', count: 'From PKR 24,500' },
    { city: 'Murree Hills', region: 'Punjab', tagline: 'Misty pine forests & ridge views', count: 'From PKR 18,500' },
    { city: 'Hunza Valley', region: 'Gilgit-Baltistan', tagline: 'Karakoram peaks & heritage forts', count: 'From PKR 22,000' },
    { city: 'Skardu', region: 'Gilgit-Baltistan', tagline: 'Turquoise lakes & alpine trails', count: 'From PKR 26,000' },
    { city: 'Lahore', region: 'Punjab', tagline: 'Walled city charm & grand hospitality', count: 'From PKR 19,500' },
  ];

  /* ---------- Home Page Search & Dynamic Stays ---------- */
  function initHomePage() {
    const form = $('#home-search-form');
    if (!form) return;

    const destSelect = $('#search-destination');
    const checkinInput = $('#search-checkin');
    const checkoutInput = $('#search-checkout');
    const minusBtn = $('#guest-minus');
    const plusBtn = $('#guest-plus');
    const countEl = $('#guest-count');
    const guestsHidden = $('#search-guests');
    const inlineError = $('#search-inline-error');
    const lastSearchBanner = $('#last-search-banner');
    const lastSearchText = $('#last-search-text');
    const rerunBtn = $('#rerun-last-search');

    const featuredGrid = $('#featured-stays-grid');
    const destGrid = $('#popular-destinations-grid');
    const pillsWrap = $('#home-destination-pills');

    const backdrop = $('#search-modal');
    const closeBtn = $('#modal-close-btn');
    const summaryEl = $('#search-summary');
    const matchCountEl = $('#modal-match-count');
    const sortSelect = $('#modal-sort-select');
    const resultsContainer = $('#search-results');
    const feedbackEl = $('#search-feedback');

    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const departure = new Date(today);
    departure.setDate(today.getDate() + 3);

    const todayStr = toLocalISODate(today);
    const tomorrowStr = toLocalISODate(tomorrow);
    const departureStr = toLocalISODate(departure);

    let guestCount = 2;
    let activeDestFilter = 'All';
    let lastOpenedSearch = null;
    let lastFocusedBeforeModal = null;

    function syncGuests(nextVal) {
      guestCount = Math.max(1, Math.min(8, Number(nextVal) || 2));
      if (countEl) countEl.textContent = String(guestCount);
      if (guestsHidden) guestsHidden.value = String(guestCount);
      if (minusBtn) minusBtn.disabled = guestCount <= 1;
      if (plusBtn) plusBtn.disabled = guestCount >= 8;
    }

    function syncDateLimits() {
      checkinInput.min = todayStr;
      if (checkinInput.value) {
        const nextMin = new Date(checkinInput.value + 'T00:00:00');
        nextMin.setDate(nextMin.getDate() + 1);
        const minOut = toLocalISODate(nextMin);
        checkoutInput.min = minOut;
        if (!checkoutInput.value || checkoutInput.value <= checkinInput.value) {
          checkoutInput.value = minOut;
        }
      } else {
        checkoutInput.min = tomorrowStr;
      }
    }

    // Restore saved search if valid
    const savedSearch = safeReadJSON(LAST_SEARCH_KEY, null);
    if (savedSearch && savedSearch.checkIn >= todayStr && savedSearch.checkOut > savedSearch.checkIn) {
      if (destSelect && savedSearch.destination) destSelect.value = savedSearch.destination;
      checkinInput.value = savedSearch.checkIn;
      checkoutInput.value = savedSearch.checkOut;
      syncGuests(savedSearch.guests || 2);

      if (lastSearchBanner && lastSearchText) {
        lastSearchText.textContent = `Last search: ${savedSearch.destination} (${savedSearch.checkIn} to ${savedSearch.checkOut}, ${savedSearch.guests} guest(s))`;
        lastSearchBanner.classList.add('is-visible');
      }
    } else {
      checkinInput.value = tomorrowStr;
      checkoutInput.value = departureStr;
      syncGuests(2);
    }
    syncDateLimits();

    checkinInput.addEventListener('change', () => {
      syncDateLimits();
      if (inlineError) inlineError.classList.remove('is-visible');
    });

    checkoutInput.addEventListener('change', () => {
      if (inlineError) inlineError.classList.remove('is-visible');
    });

    if (minusBtn) {
      minusBtn.addEventListener('click', () => syncGuests(guestCount - 1));
    }
    if (plusBtn) {
      plusBtn.addEventListener('click', () => syncGuests(guestCount + 1));
    }

    function getCurrentDates() {
      return {
        checkIn: checkinInput.value || tomorrowStr,
        checkOut: checkoutInput.value || departureStr,
        guests: guestCount,
      };
    }

    /* ----- Render Featured Stays ----- */
    function renderFeaturedStays(filterDest) {
      if (!featuredGrid) return;
      const items = STAYS_CATALOG.filter(
        (stay) => filterDest === 'All' || stay.destination === filterDest
      );

      featuredGrid.innerHTML = items
        .map((stay) => {
          const roomSelectionHref = stay.linkedHotelId
            ? `Pages/room-selection.html?hotel=${encodeURIComponent(stay.linkedHotelId)}`
            : 'Pages/room-selection.html';

          const amenityTags = stay.amenities
            .map((a) => `<span class="amenity-chip">${escapeHTML(a)}</span>`)
            .join('');

          return `
            <article class="stay-card">
              <div class="stay-card-media">
                <img src="${escapeHTML(stay.image)}" alt="${escapeHTML(stay.hotelName)} - ${escapeHTML(stay.roomType)}" loading="lazy" />
                <span class="stay-city-tag">${escapeHTML(stay.destination)}</span>
                <span class="stay-rating-tag">&#9733; ${stay.rating.toFixed(1)}</span>
              </div>
              <div class="stay-card-body">
                <h3 class="stay-card-title">${escapeHTML(stay.hotelName)}</h3>
                <div class="stay-card-room">${escapeHTML(stay.roomType)} &bull; Up to ${stay.maxGuests} Guests</div>
                <p class="stay-card-desc">${escapeHTML(stay.description)}</p>
                <div class="stay-amenities">${amenityTags}</div>
                <div class="stay-card-footer">
                  <div class="stay-price">
                    <strong>${formatPKR(stay.ratePerNight)}</strong>
                    <span>per night</span>
                  </div>
                  <div class="stay-actions">
                    <a href="${roomSelectionHref}" class="btn btn--outline btn--sm js-room-link" data-stay-id="${escapeHTML(stay.id)}">Rooms</a>
                    <button type="button" class="btn btn--primary btn--sm js-book-stay" data-stay-id="${escapeHTML(stay.id)}">Book Now</button>
                  </div>
                </div>
              </div>
            </article>
          `;
        })
        .join('');

      $$('.js-book-stay', featuredGrid).forEach((btn) => {
        btn.addEventListener('click', () => {
          const stay = STAYS_CATALOG.find((s) => s.id === btn.dataset.stayId);
          if (!stay) return;
          saveBookingIntent(stay, getCurrentDates());
          window.location.href = 'Pages/booking.html';
        });
      });

      $$('.js-room-link', featuredGrid).forEach((link) => {
        link.addEventListener('click', () => {
          const stay = STAYS_CATALOG.find((s) => s.id === link.dataset.stayId);
          if (stay) saveBookingIntent(stay, getCurrentDates());
        });
      });
    }

    if (pillsWrap) {
      $$('.filter-btn', pillsWrap).forEach((btn) => {
        btn.addEventListener('click', () => {
          $$('.filter-btn', pillsWrap).forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          activeDestFilter = btn.dataset.dest || 'All';
          renderFeaturedStays(activeDestFilter);
        });
      });
    }

    /* ----- Render Popular Destinations ----- */
    function renderDestinations() {
      if (!destGrid) return;
      destGrid.innerHTML = DESTINATIONS.map(
        (d) => `
          <button type="button" class="dest-card" data-dest="${escapeHTML(d.city)}">
            <span class="dest-card-region">${escapeHTML(d.region)}</span>
            <h3>${escapeHTML(d.city)}</h3>
            <p>${escapeHTML(d.tagline)}</p>
            <span class="dest-card-meta">${escapeHTML(d.count)} &rarr;</span>
          </button>
        `
      ).join('');

      $$('.dest-card', destGrid).forEach((card) => {
        card.addEventListener('click', () => {
          const city = card.dataset.dest;
          if (destSelect) destSelect.value = city;
          activeDestFilter = city;
          if (pillsWrap) {
            $$('.filter-btn', pillsWrap).forEach((b) => {
              b.classList.toggle('active', b.dataset.dest === city);
            });
          }
          renderFeaturedStays(city);
          featuredGrid?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          showToast(`Showing curated stays in ${city}`);
        });
      });
    }

    /* ----- Search Modal ----- */
    function openModal() {
      if (!backdrop) return;
      lastFocusedBeforeModal = document.activeElement;
      backdrop.classList.add('is-open');
      backdrop.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
      if (!backdrop) return;
      backdrop.classList.remove('is-open');
      backdrop.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
        lastFocusedBeforeModal.focus();
      }
    }

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && backdrop.classList.contains('is-open')) {
          closeModal();
        }
      });
    }

    function renderSearchModalResults(searchParams) {
      if (!resultsContainer) return;
      lastOpenedSearch = searchParams;

      const { destination, checkIn, checkOut, guests } = searchParams;
      const nights = Math.max(
        1,
        Math.round((new Date(checkOut + 'T00:00:00') - new Date(checkIn + 'T00:00:00')) / 86400000)
      );

      let matches = STAYS_CATALOG.filter((stay) => {
        const destOk = destination === 'All' || stay.destination === destination;
        const guestOk = stay.maxGuests >= guests;
        return destOk && guestOk;
      });

      const sortBy = sortSelect ? sortSelect.value : 'recommended';
      if (sortBy === 'price-asc') {
        matches = matches.slice().sort((a, b) => a.ratePerNight - b.ratePerNight);
      } else if (sortBy === 'price-desc') {
        matches = matches.slice().sort((a, b) => b.ratePerNight - a.ratePerNight);
      }

      if (summaryEl) {
        const label = destination === 'All' ? 'All Pakistan Destinations' : destination;
        summaryEl.textContent = `${label} · ${checkIn} to ${checkOut} (${nights} night${nights > 1 ? 's' : ''}) · ${guests} guest${guests > 1 ? 's' : ''}`;
      }

      if (matchCountEl) {
        matchCountEl.textContent = `${matches.length} stay${matches.length === 1 ? '' : 's'} match your criteria`;
      }

      if (feedbackEl) {
        feedbackEl.className = 'form-feedback';
        feedbackEl.textContent = '';
      }

      if (matches.length === 0) {
        resultsContainer.innerHTML = `
          <div class="empty-box">
            <p><strong>No single room fits ${guests} guests in ${escapeHTML(destination)}.</strong></p>
            <p style="margin-top:0.35rem;">Try selecting <strong>All Destinations</strong> or reducing guests per room.</p>
          </div>
        `;
        return;
      }

      resultsContainer.innerHTML = matches
        .map((stay) => {
          const subtotal = stay.ratePerNight * nights;
          const tax = Math.round(subtotal * 0.1);
          const totalWithTax = subtotal + tax;

          return `
            <div class="result-card">
              <div>
                <h3>${escapeHTML(stay.hotelName)} &mdash; ${escapeHTML(stay.roomType)}</h3>
                <p>${escapeHTML(stay.destination)} &bull; Up to ${stay.maxGuests} guests &bull; &#9733; ${stay.rating.toFixed(1)}</p>
              </div>
              <div class="result-price">
                <strong>${formatPKR(totalWithTax)}</strong>
                <span>${formatPKR(stay.ratePerNight)}/night + 10% tax</span>
              </div>
              <div style="display:flex; gap:0.5rem;">
                <button type="button" class="btn btn--outline btn--sm js-hold-stay" data-stay-id="${escapeHTML(stay.id)}">Hold</button>
                <button type="button" class="btn btn--primary btn--sm js-proceed-stay" data-stay-id="${escapeHTML(stay.id)}">Book &rarr;</button>
              </div>
            </div>
          `;
        })
        .join('');

      $$('.js-hold-stay', resultsContainer).forEach((btn) => {
        btn.addEventListener('click', () => {
          const stay = STAYS_CATALOG.find((s) => s.id === btn.dataset.stayId);
          if (!stay) return;
          const ref = 'BI-' + Math.floor(10000 + Math.random() * 90000);
          saveBookingIntent(stay, { checkIn, checkOut, guests });
          if (feedbackEl) {
            feedbackEl.className = 'form-feedback is-visible is-success';
            feedbackEl.textContent = `Hold ${ref} saved for ${stay.hotelName} (${stay.roomType}) from ${checkIn} to ${checkOut}. Click Book to complete checkout or visit Offers to apply a promo code.`;
          }
          showToast(`Hold ${ref} saved`);
        });
      });

      $$('.js-proceed-stay', resultsContainer).forEach((btn) => {
        btn.addEventListener('click', () => {
          const stay = STAYS_CATALOG.find((s) => s.id === btn.dataset.stayId);
          if (!stay) return;
          saveBookingIntent(stay, { checkIn, checkOut, guests });
          window.location.href = 'Pages/booking.html';
        });
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', () => {
        if (lastOpenedSearch) renderSearchModalResults(lastOpenedSearch);
      });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (inlineError) {
        inlineError.classList.remove('is-visible');
        inlineError.textContent = '';
      }

      const destination = destSelect ? destSelect.value : 'All';
      const checkIn = checkinInput.value;
      const checkOut = checkoutInput.value;

      if (!checkIn || checkIn < todayStr) {
        if (inlineError) {
          inlineError.textContent = 'Please select a valid check-in date today or later.';
          inlineError.classList.add('is-visible');
        }
        checkinInput.focus();
        return;
      }

      if (!checkOut || checkOut <= checkIn) {
        if (inlineError) {
          inlineError.textContent = 'Check-out date must be at least 1 night after check-in.';
          inlineError.classList.add('is-visible');
        }
        checkoutInput.focus();
        return;
      }

      const searchParams = { destination, checkIn, checkOut, guests: guestCount };
      safeWriteJSON(LAST_SEARCH_KEY, searchParams);

      if (lastSearchBanner && lastSearchText) {
        lastSearchText.textContent = `Last search: ${destination} (${checkIn} to ${checkOut}, ${guestCount} guest(s))`;
        lastSearchBanner.classList.add('is-visible');
      }

      renderSearchModalResults(searchParams);
      openModal();
    });

    if (rerunBtn) {
      rerunBtn.addEventListener('click', () => {
        const stored = safeReadJSON(LAST_SEARCH_KEY, null);
        if (!stored) return;
        renderSearchModalResults(stored);
        openModal();
      });
    }

    renderFeaturedStays(activeDestFilter);
    renderDestinations();
  }

  window.BookInnUI = {
    escapeHTML,
    formatPKR,
    toLocalISODate,
    safeReadJSON,
    safeWriteJSON,
    getLoggedInUser,
    showToast,
    saveBookingIntent,
  };

  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initAccountNav();
    initHomePage();
  });
})();
