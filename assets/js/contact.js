/**
 * BookInn — Contact Page JavaScript
 * Handles: mobile navigation, contact form validation, FAQ accordion
 */

(function () {
  'use strict';

  /* ── Mobile Navigation ─────────────────────────── */
  var toggle = document.getElementById('mobile-menu-toggle');
  var drawer = document.getElementById('mobile-drawer');

  if (toggle && drawer) {
    toggle.addEventListener('click', function () {
      var isOpen = drawer.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  /* ── Contact Form Validation & Submission ──────── */
  var contactForm = document.getElementById('contact-form');
  var formSuccess = document.getElementById('form-success');

  if (contactForm && formSuccess) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var name    = document.getElementById('contact-name').value.trim();
      var email   = document.getElementById('contact-email').value.trim();
      var message = document.getElementById('contact-message').value.trim();

      // Reset styles
      formSuccess.style.cssText = '';

      if (!name || !email || !message) {
        formSuccess.style.background    = '#FEF2F2';
        formSuccess.style.borderColor   = '#FCA5A5';
        formSuccess.style.color         = '#7F1D1D';
        formSuccess.textContent = 'Please fill in your name, email and message.';
        formSuccess.classList.add('visible');
        return;
      }

      formSuccess.textContent = 'Thank you, ' + name + '! We\'ve received your message and will reply to ' + email + ' within 2 hours.';
      formSuccess.classList.add('visible');
      contactForm.reset();
    });
  }

  /* ── FAQ Accordion ─────────────────────────────── */
  var faqTriggers = document.querySelectorAll('.faq-trigger');

  faqTriggers.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item   = btn.closest('.faq-item');
      var isOpen = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
    });
  });

})();
