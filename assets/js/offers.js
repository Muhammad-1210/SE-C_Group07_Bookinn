/**
 * BookInn — Exclusive Offers Page Logic
 * Dynamic catalog rendering, category/saved filters, keyword search, sorting,
 * promo code verification, localStorage saved offers, and stay savings calculator.
 */

(function () {
  'use strict';

  const SAVED_OFFERS_KEY = 'bookinn_saved_offers';
  const CLAIMED_OFFER_KEY = 'bookinn_claimed_offer';

  const OFFERS_CATALOG = [
    {
      id: 'offer-lahore-heritage',
      hotelName: 'Lahore Heritage Palace',
      roomType: 'Heritage Deluxe Suite',
      city: 'Lahore',
      category: 'city',
      discountPercent: 40,
      originalPrice: 15000,
      promoCode: 'SAVE10',
      promoHint: 'Eligible for extra 10% at Payment with SAVE10',
      maxGuests: 3,
      image: 'assets/images/lahore-heritage-hotel.jpg',
      linkedHotelId: 'lahore-heritage',
      description: 'Grand Mughal-inspired suites near Mall Road with complimentary breakfast and courtyard access.',
    },
    {
      id: 'offer-skardu-summit',
      hotelName: 'Skardu Summit Lodge',
      roomType: 'Alpine Peak Room',
      city: 'Skardu',
      category: 'mountain',
      discountPercent: 35,
      originalPrice: 20000,
      promoCode: 'WELCOME500',
      promoHint: 'Apply WELCOME500 at Payment for Rs. 500 extra off',
      maxGuests: 4,
      image: 'assets/images/skardu-summit-peaks.jpg',
      linkedHotelId: 'shangrila-skardu',
      description: 'Base-camp luxury near Upper Kachura Lake featuring stargazing decks and curated Balti dining.',
    },
    {
      id: 'offer-coastal-pearl',
      hotelName: 'Coastal Pearl Resort',
      roomType: 'Oceanfront King Room',
      city: 'Karachi',
      category: 'beach',
      discountPercent: 30,
      originalPrice: 18500,
      promoCode: 'SAVE10',
      promoHint: 'Stackable with SAVE10 on card & wallet checkout',
      maxGuests: 3,
      image: 'assets/images/karachi-coastal-beach.jpg',
      linkedHotelId: 'coastal-pearl',
      description: 'Oceanfront rooms overlooking the Arabian Sea with sundeck pool and private lounge access.',
    },
    {
      id: 'offer-hunza-escape',
      hotelName: 'Hunza Mountain Escape',
      roomType: 'Valley View Cabin',
      city: 'Hunza Valley',
      category: 'mountain',
      discountPercent: 25,
      originalPrice: 16000,
      promoCode: 'WELCOME500',
      promoHint: 'Includes complimentary guided orchard walk',
      maxGuests: 4,
      image: 'assets/images/hunza-mountains.jpg',
      linkedHotelId: 'serena-hunza',
      description: 'Cosy wooden mountain suites with Karakoram sunrise views and organic breakfast included.',
    },
    {
      id: 'offer-pc-murree',
      hotelName: 'Pearl Continental Murree',
      roomType: 'Deluxe Room',
      city: 'Murree Hills',
      category: 'mountain',
      discountPercent: 20,
      originalPrice: 18500,
      promoCode: 'MURREE500',
      promoHint: 'Use MURREE500 in Room Selection for PKR 1,500 off',
      maxGuests: 2,
      image: 'assets/images/murree-pine-hotel.jpg',
      linkedHotelId: 'pc-murree',
      description: 'Nestled among century-old pine forests with fireplace evenings and panoramic Kashmir views.',
    },
    {
      id: 'offer-serena-islamabad',
      hotelName: 'Islamabad Serena Hotel',
      roomType: 'Deluxe Room',
      city: 'Islamabad',
      category: 'city',
      discountPercent: 15,
      originalPrice: 24500,
      promoCode: 'BOOKINN10',
      promoHint: 'Use BOOKINN10 in Room Selection for 10% loyalty discount',
      maxGuests: 3,
      image: 'assets/images/islamabad-hotel.jpg',
      linkedHotelId: 'serena-islamabad',
      description: 'Modern luxury near Margalla Hills with fine dining, garden courtyards, and 24/7 concierge.',
    },
  ];

  const PROMO_DIRECTORY = {
    SAVE10: 'Valid! 10% off at Payment checkout (Pages/payment.html).',
    WELCOME500: 'Valid! Rs. 500 instant discount at Payment checkout.',
    BOOKINN10: 'Valid! 10% BookInn Loyalty discount in Room Selection.',
    MURREE500: 'Valid! PKR 1,500 Mountain Escape discount in Room Selection.',
  };

  function discountedNightly(offer) {
    return Math.round(offer.originalPrice * (1 - offer.discountPercent / 100));
  }

  document.addEventListener('DOMContentLoaded', () => {
    const ui = window.BookInnUI;
    if (!ui) return;

    const grid = document.getElementById('offers-grid');
    const resultsMeta = document.getElementById('offers-results-meta');
    const savedCountEl = document.getElementById('saved-offers-count');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const searchInput = document.getElementById('offers-search');
    const sortSelect = document.getElementById('offers-sort');

    const promoForm = document.getElementById('promo-checker-form');
    const promoInput = document.getElementById('promo-checker-input');
    const promoResult = document.getElementById('promo-checker-result');

    const modal = document.getElementById('offer-modal');
    const modalClose = document.getElementById('offer-modal-close');
    const modalLocation = document.getElementById('offer-modal-location');
    const modalTitle = document.getElementById('offer-modal-title');
    const modalDesc = document.getElementById('offer-modal-desc');
    const calcNights = document.getElementById('calc-nights');
    const calcGuests = document.getElementById('calc-guests');
    const calcBreakdown = document.getElementById('offer-calc-breakdown');
    const modalCopyBtn = document.getElementById('offer-modal-copy');
    const modalBookBtn = document.getElementById('offer-modal-book');

    let activeFilter = 'all';
    let activeOffer = null;
    let lastTrigger = null;

    function getSavedOffers() {
      const list = ui.safeReadJSON(SAVED_OFFERS_KEY, []);
      return Array.isArray(list) ? list : [];
    }

    function setSavedOffers(list) {
      ui.safeWriteJSON(SAVED_OFFERS_KEY, list);
      if (savedCountEl) savedCountEl.textContent = String(list.length);
    }

    function copyText(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      ui.showToast(`Promo code ${text} copied!`);
    }

    /* ----- Promo Checker Bar ----- */
    if (promoForm && promoInput && promoResult) {
      promoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const code = promoInput.value.trim().toUpperCase();
        if (!code) {
          promoResult.textContent = 'Enter a promo code such as SAVE10, WELCOME500, BOOKINN10, or MURREE500.';
          return;
        }
        if (PROMO_DIRECTORY[code]) {
          promoResult.textContent = `${code}: ${PROMO_DIRECTORY[code]}`;
          ui.showToast(`${code} verified`);
        } else {
          promoResult.textContent = `Code "${code}" was not recognized. Try SAVE10, WELCOME500, BOOKINN10, or MURREE500.`;
        }
      });
    }

    /* ----- Offer Calculator Modal ----- */
    function renderCalculator() {
      if (!activeOffer || !calcBreakdown) return;
      const nights = Math.max(1, Math.min(14, Number(calcNights.value) || 1));
      const guests = Math.max(1, Math.min(activeOffer.maxGuests, Number(calcGuests.value) || 1));
      calcNights.value = String(nights);
      calcGuests.value = String(guests);

      const nightlyOffer = discountedNightly(activeOffer);
      const originalTotal = activeOffer.originalPrice * nights;
      const discountedTotal = nightlyOffer * nights;
      const savings = originalTotal - discountedTotal;
      const estimatedTax = Math.round(discountedTotal * 0.1);
      const grandTotal = discountedTotal + estimatedTax;

      calcBreakdown.innerHTML = `
        <div class="calc-row"><span>Standard Rate (${nights} night${nights > 1 ? 's' : ''})</span><span>${ui.formatPKR(originalTotal)}</span></div>
        <div class="calc-row"><span>Seasonal Offer (${activeOffer.discountPercent}% OFF)</span><span style="color:var(--success-text);font-weight:700;">- ${ui.formatPKR(savings)}</span></div>
        <div class="calc-row"><span>Discounted Stay Subtotal</span><span>${ui.formatPKR(discountedTotal)}</span></div>
        <div class="calc-row"><span>Estimated Tax (10%)</span><span>${ui.formatPKR(estimatedTax)}</span></div>
        <div class="calc-row calc-row--total"><span>Estimated Total (${guests} guest${guests > 1 ? 's' : ''})</span><span>${ui.formatPKR(grandTotal)}</span></div>
        <div style="font-size:0.8rem;color:var(--text-muted);margin-top:0.25rem;">Promo hint: <strong>${ui.escapeHTML(activeOffer.promoHint)}</strong></div>
      `;
    }

    function openOfferModal(offer, triggerEl) {
      activeOffer = offer;
      lastTrigger = triggerEl || document.activeElement;
      if (modalLocation) modalLocation.textContent = `${offer.city} • ${offer.discountPercent}% OFF`;
      if (modalTitle) modalTitle.textContent = `${offer.hotelName} — ${offer.roomType}`;
      if (modalDesc) modalDesc.textContent = offer.description;
      if (calcGuests) {
        calcGuests.max = String(offer.maxGuests);
        calcGuests.value = String(Math.min(2, offer.maxGuests));
      }
      if (calcNights) calcNights.value = '2';
      renderCalculator();

      if (modal) {
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        if (modalClose) modalClose.focus();
      }
    }

    function closeOfferModal() {
      if (!modal) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    if (calcNights) calcNights.addEventListener('input', renderCalculator);
    if (calcGuests) calcGuests.addEventListener('input', renderCalculator);
    if (modalClose) modalClose.addEventListener('click', closeOfferModal);
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeOfferModal();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('is-open')) {
          closeOfferModal();
        }
      });
    }

    if (modalCopyBtn) {
      modalCopyBtn.addEventListener('click', () => {
        if (activeOffer) copyText(activeOffer.promoCode);
      });
    }

    if (modalBookBtn) {
      modalBookBtn.addEventListener('click', () => {
        if (!activeOffer) return;
        const nights = Math.max(1, Math.min(14, Number(calcNights.value) || 2));
        const guests = Math.max(1, Math.min(activeOffer.maxGuests, Number(calcGuests.value) || 2));

        const checkInDate = new Date();
        checkInDate.setDate(checkInDate.getDate() + 1);
        const checkOutDate = new Date(checkInDate);
        checkOutDate.setDate(checkInDate.getDate() + nights);

        const nightlyOffer = discountedNightly(activeOffer);
        ui.saveBookingIntent(
          {
            hotelName: activeOffer.hotelName,
            city: activeOffer.city,
            roomType: `${activeOffer.roomType} (${activeOffer.discountPercent}% Offer)`,
            ratePerNight: nightlyOffer,
            image: activeOffer.image,
            linkedHotelId: activeOffer.linkedHotelId,
          },
          {
            checkIn: ui.toLocalISODate(checkInDate),
            checkOut: ui.toLocalISODate(checkOutDate),
            guests,
          }
        );

        ui.safeWriteJSON(CLAIMED_OFFER_KEY, {
          offerId: activeOffer.id,
          promoCode: activeOffer.promoCode,
          discountedRate: nightlyOffer,
        });

        window.location.href = 'Pages/booking.html';
      });
    }

    /* ----- Render Offer Cards ----- */
    function renderOffers() {
      if (!grid) return;
      const savedIds = getSavedOffers();
      if (savedCountEl) savedCountEl.textContent = String(savedIds.length);

      const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
      const sortMode = sortSelect ? sortSelect.value : 'discount-desc';

      let filtered = OFFERS_CATALOG.filter((offer) => {
        const matchesCat =
          activeFilter === 'all' ||
          (activeFilter === 'saved' ? savedIds.includes(offer.id) : offer.category === activeFilter);

        const haystack = `${offer.hotelName} ${offer.city} ${offer.roomType} ${offer.promoCode} ${offer.description}`.toLowerCase();
        const matchesQuery = !query || haystack.includes(query);
        return matchesCat && matchesQuery;
      });

      if (sortMode === 'discount-desc') {
        filtered = filtered.slice().sort((a, b) => b.discountPercent - a.discountPercent);
      } else if (sortMode === 'price-asc') {
        filtered = filtered.slice().sort((a, b) => discountedNightly(a) - discountedNightly(b));
      } else if (sortMode === 'price-desc') {
        filtered = filtered.slice().sort((a, b) => discountedNightly(b) - discountedNightly(a));
      }

      if (resultsMeta) {
        resultsMeta.textContent = `Showing ${filtered.length} of ${OFFERS_CATALOG.length} exclusive hotel offers`;
      }

      if (filtered.length === 0) {
        grid.innerHTML = `
          <div class="empty-box" style="grid-column: 1 / -1;">
            <p><strong>No offers match your current selection.</strong></p>
            <p style="margin-top:0.35rem;">Try switching back to <em>All Deals</em> or clearing your search filter.</p>
          </div>
        `;
        return;
      }

      grid.innerHTML = filtered
        .map((offer) => {
          const currentNightly = discountedNightly(offer);
          const nightlySavings = offer.originalPrice - currentNightly;
          const isSaved = savedIds.includes(offer.id);

          return `
            <article class="offer-card" data-category="${ui.escapeHTML(offer.category)}">
              <div class="offer-card-img">
                <img src="${ui.escapeHTML(offer.image)}" alt="${ui.escapeHTML(offer.hotelName)} in ${ui.escapeHTML(offer.city)}" loading="lazy" />
                <button
                  type="button"
                  class="offer-save-btn ${isSaved ? 'is-saved' : ''}"
                  data-save-id="${ui.escapeHTML(offer.id)}"
                  aria-pressed="${String(isSaved)}"
                >
                  ${isSaved ? '&#9829; Saved' : '&#9825; Save'}
                </button>
                <span class="discount-badge">${offer.discountPercent}% OFF</span>
              </div>

              <div class="offer-card-body">
                <div class="offer-card-location">${ui.escapeHTML(offer.city)} &bull; Up to ${offer.maxGuests} Guests</div>
                <h2 class="offer-card-title">${ui.escapeHTML(offer.hotelName)}</h2>
                <p class="offer-card-desc">${ui.escapeHTML(offer.description)}</p>

                <div class="offer-promo-row">
                  <span>Code: <span class="offer-promo-code">${ui.escapeHTML(offer.promoCode)}</span></span>
                  <button type="button" class="copy-code-btn" data-copy-code="${ui.escapeHTML(offer.promoCode)}">Copy</button>
                </div>

                <div class="offer-card-footer">
                  <div class="offer-price">
                    <div class="offer-price-orig">${ui.formatPKR(offer.originalPrice)} / night</div>
                    <div class="offer-price-current">${ui.formatPKR(currentNightly)} <sub>/ night</sub></div>
                    <div class="offer-savings-note">Save ${ui.formatPKR(nightlySavings)}/night</div>
                  </div>
                  <button type="button" class="btn btn--primary btn--sm js-claim-offer" data-offer-id="${ui.escapeHTML(offer.id)}">
                    Book Offer
                  </button>
                </div>
              </div>
            </article>
          `;
        })
        .join('');

      grid.querySelectorAll('[data-save-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.saveId;
          const current = getSavedOffers();
          const idx = current.indexOf(id);
          if (idx === -1) {
            current.push(id);
            ui.showToast('Offer saved to your browser list');
          } else {
            current.splice(idx, 1);
            ui.showToast('Offer removed from saved list');
          }
          setSavedOffers(current);
          renderOffers();
        });
      });

      grid.querySelectorAll('[data-copy-code]').forEach((btn) => {
        btn.addEventListener('click', () => copyText(btn.dataset.copyCode));
      });

      grid.querySelectorAll('.js-claim-offer').forEach((btn) => {
        btn.addEventListener('click', () => {
          const offer = OFFERS_CATALOG.find((o) => o.id === btn.dataset.offerId);
          if (offer) openOfferModal(offer, btn);
        });
      });
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeFilter = btn.dataset.filter || 'all';
        renderOffers();
      });
    });

    if (searchInput) searchInput.addEventListener('input', renderOffers);
    if (sortSelect) sortSelect.addEventListener('change', renderOffers);

    renderOffers();
  });
})();
