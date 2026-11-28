/**
 * BookInn — Offers Page JavaScript
 * Handles: mobile navigation, offer card filtering
 */

(function () {
  'use strict';

  /* ── Mobile Navigation ─────────────────────────── */
  const toggle = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-drawer');

  if (toggle && drawer) {
    toggle.addEventListener('click', function () {
      const isOpen = drawer.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  /* ── Offer Card Filter ─────────────────────────── */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const offerCards = document.querySelectorAll('.offer-card');

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      // Update active button
      filterButtons.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');

      // Show/hide cards
      var filter = btn.dataset.filter;
      offerCards.forEach(function (card) {
        var match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !match);
      });
    });
  });

})();
