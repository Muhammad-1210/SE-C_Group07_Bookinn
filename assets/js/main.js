/**
 * BookInn — Home Page Interactive Controls
 * Handles mobile navigation, guest stepper, date defaults,
 * and availability search modal.
 */

(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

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

  /* ---------- Mobile Menu ---------- */
  function initNavigation() {
    const toggle = $('#mobile-menu-toggle');
    const drawer = $('#mobile-drawer');
    if (!toggle || !drawer) return;

    toggle.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    $$('a', drawer).forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Guest Counter Stepper & Default Dates ---------- */
  function initSearchControls() {
    const checkinInput = $('#search-checkin');
    const checkoutInput = $('#search-checkout');
    const minusBtn = $('#guest-minus');
    const plusBtn = $('#guest-plus');
    const countEl = $('#guest-count');
    const guestsHidden = $('#search-guests');

    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const departure = new Date(today);
    departure.setDate(today.getDate() + 3);

    const toISO = (d) => d.toISOString().split('T')[0];

    if (checkinInput) {
      checkinInput.min = toISO(today);
      if (!checkinInput.value) checkinInput.value = toISO(tomorrow);
    }

    if (checkoutInput) {
      checkoutInput.min = toISO(tomorrow);
      if (!checkoutInput.value) checkoutInput.value = toISO(departure);
    }

    let guestCount = 2;
    const syncGuests = () => {
      if (countEl) countEl.textContent = String(guestCount);
      if (guestsHidden) guestsHidden.value = String(guestCount);
    };

    if (minusBtn && plusBtn) {
      minusBtn.addEventListener('click', () => {
        if (guestCount > 1) {
          guestCount -= 1;
          syncGuests();
        }
      });

      plusBtn.addEventListener('click', () => {
        if (guestCount < 8) {
          guestCount += 1;
          syncGuests();
        }
      });
    }
  }

  /* ---------- Availability Search Modal ---------- */
  function initSearchModal() {
    const form = $('#home-search-form');
    const backdrop = $('#search-modal');
    if (!form || !backdrop) return;

    const closeBtn = $('#modal-close-btn');
    const summaryEl = $('#search-summary');
    const resultsContainer = $('#search-results');
    const feedbackEl = $('#search-feedback');

    const staysCatalog = [
      {
        name: 'BookInn City Center Suite',
        tag: 'Panoramic skyline & complimentary breakfast',
        ratePerNight: 18500,
      },
      {
        name: 'BookInn Mountain View Villa',
        tag: 'Private balcony, lounge access & late checkout',
        ratePerNight: 26000,
      },
      {
        name: 'BookInn Royal Azure Penthouse',
        tag: '24/7 concierge, spa access & airport transfer',
        ratePerNight: 39000,
      },
    ];

    function openModal() {
      backdrop.classList.add('is-open');
      backdrop.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      backdrop.classList.remove('is-open');
      backdrop.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop.classList.contains('is-open')) {
        closeModal();
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const destination = $('#search-destination')?.value.trim() || 'Islamabad';
      const checkin = $('#search-checkin')?.value;
      const checkout = $('#search-checkout')?.value;
      const guests = $('#search-guests')?.value || '2';

      if (checkin && checkout && new Date(checkout) <= new Date(checkin)) {
        showToast('Check-out date must be after Check-in date.');
        return;
      }

      const nights =
        checkin && checkout
          ? Math.max(1, Math.round((new Date(checkout) - new Date(checkin)) / 86400000))
          : 2;

      if (summaryEl) {
        summaryEl.textContent = `${destination} · ${nights} night(s) · ${guests} guest(s)`;
      }

      if (feedbackEl) {
        feedbackEl.className = 'form-feedback';
        feedbackEl.textContent = '';
      }

      if (resultsContainer) {
        resultsContainer.innerHTML = staysCatalog
          .map((stay) => {
            const total = (stay.ratePerNight * nights).toLocaleString();
            return `
              <div class="result-card">
                <div>
                  <h3>${stay.name}</h3>
                  <p>${stay.tag} &middot; ${destination}</p>
                </div>
                <div class="result-price">
                  <strong>Rs ${total}</strong>
                  <span>Rs ${stay.ratePerNight.toLocaleString()} / night</span>
                </div>
                <button
                  type="button"
                  class="btn btn--primary select-stay-btn"
                  data-stay="${stay.name}"
                >
                  Select
                </button>
              </div>
            `;
          })
          .join('');

        $$('.select-stay-btn', resultsContainer).forEach((btn) => {
          btn.addEventListener('click', () => {
            const stayName = btn.dataset.stay;
            const ref = 'BI-' + Math.floor(10000 + Math.random() * 90000);
            if (feedbackEl) {
              feedbackEl.className = 'form-feedback is-visible is-success';
              feedbackEl.textContent = `Hold placed (${ref}) for ${stayName} in ${destination} (${nights} night(s), ${guests} guest(s)). Check our Exclusive Offers page to apply seasonal discounts.`;
            }
            showToast(`Hold ${ref} created for ${stayName}`);
          });
        });
      }

      openModal();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initSearchControls();
    initSearchModal();
  });
})();
