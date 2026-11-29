/**
 * BookInn — Contact, Support Tickets & FAQ Page Logic
 * Live field validation, logged-in user prefill, localStorage inquiry history,
 * and searchable/filterable FAQ accordion.
 */

(function () {
  'use strict';

  const INQUIRIES_KEY = 'bookinn_contact_inquiries';
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PK_PHONE_REGEX = /^(03\d{9}|\+923\d{9})$/;

  const FAQ_ITEMS = [
    {
      id: 'faq-book',
      category: 'bookings',
      question: 'How can I book a hotel on Book Inn?',
      answer:
        'Start on the Home page by choosing your destination, check-in/check-out dates, and guests, or visit the Rooms page to compare room types and calculate your stay total in PKR before checkout.',
      defaultOpen: true,
    },
    {
      id: 'faq-cancel',
      category: 'policies',
      question: 'Can I cancel or modify my reservation?',
      answer:
        'Yes. Most Book Inn partner hotels offer free cancellation up to 24 hours before check-in. Signed-in guests can cancel directly from the My Bookings page.',
      defaultOpen: false,
    },
    {
      id: 'faq-confirm',
      category: 'bookings',
      question: 'How do I receive my booking confirmation?',
      answer:
        'After completing checkout on the Payment page, you are routed immediately to your Confirmation receipt with a unique BKN booking reference code.',
      defaultOpen: false,
    },
    {
      id: 'faq-payments',
      category: 'payments',
      question: 'What payment methods and promo codes are accepted?',
      answer:
        'We accept Visa/Mastercard, JazzCash, Easypaisa, and Pay at Hotel. You can apply SAVE10 or WELCOME500 during Payment, or BOOKINN10 and MURREE500 in Room Selection.',
      defaultOpen: false,
    },
    {
      id: 'faq-groups',
      category: 'bookings',
      question: 'Do you offer group bookings for 10+ guests?',
      answer:
        'Yes! For corporate retreats, weddings, or family tours of 10+ guests, select "Group Booking (10+ Guests)" in the contact form above or call +92 300 1234513 for negotiated rates.',
      defaultOpen: false,
    },
    {
      id: 'faq-best-rate',
      category: 'policies',
      question: 'Are the prices on Book Inn guaranteed?',
      answer:
        'All prices are displayed transparently in PKR with tax breakdowns shown before payment. If you find an identical lower rate within 24 hours, contact support with your booking reference.',
      defaultOpen: false,
    },
  ];

  document.addEventListener('DOMContentLoaded', () => {
    const ui = window.BookInnUI;
    if (!ui) return;

    const form = document.getElementById('contact-form');
    const nameInput = document.getElementById('contact-name');
    const emailInput = document.getElementById('contact-email');
    const phoneInput = document.getElementById('contact-phone');
    const refInput = document.getElementById('contact-ref');
    const subjectSelect = document.getElementById('contact-subject');
    const messageInput = document.getElementById('contact-message');
    const charCounter = document.getElementById('message-char-count');
    const formBanner = document.getElementById('form-success');

    const errorEls = {
      name: document.getElementById('contact-name-error'),
      email: document.getElementById('contact-email-error'),
      phone: document.getElementById('contact-phone-error'),
      message: document.getElementById('contact-message-error'),
    };

    const historyBox = document.getElementById('inquiry-history-box');
    const inquiryListEl = document.getElementById('inquiry-list');
    const clearBtn = document.getElementById('clear-inquiries-btn');

    const faqListEl = document.getElementById('faq-list');
    const faqCatBtns = document.querySelectorAll('.faq-cat-btn');
    const faqSearchInput = document.getElementById('faq-search');
    const faqToggleAllBtn = document.getElementById('faq-toggle-all');

    let activeFaqCategory = 'all';
    let allExpanded = false;

    function setFieldError(inputEl, errorEl, message) {
      if (!inputEl || !errorEl) return;
      errorEl.textContent = message;
      inputEl.classList.toggle('is-invalid', Boolean(message));
      inputEl.setAttribute('aria-invalid', message ? 'true' : 'false');
    }

    function updateCharCounter() {
      if (!messageInput || !charCounter) return;
      charCounter.textContent = `${messageInput.value.length} / 600`;
    }

    /* ----- Prefill from Logged-in User & Latest Booking ----- */
    const user = ui.getLoggedInUser();
    if (user) {
      if (nameInput && !nameInput.value && user.name) nameInput.value = user.name;
      if (emailInput && !emailInput.value && user.email) emailInput.value = user.email;
      if (phoneInput && !phoneInput.value && user.phone) phoneInput.value = user.phone;
    }

    const bookings = ui.safeReadJSON('bookinn_bookings', []);
    if (refInput && !refInput.value && Array.isArray(bookings) && bookings.length > 0 && bookings[0].id) {
      refInput.placeholder = `e.g. ${bookings[0].id}`;
    }

    /* ----- Field Validators ----- */
    function validateName() {
      const val = nameInput.value.trim();
      if (!val || val.length < 2) {
        setFieldError(nameInput, errorEls.name, 'Please enter your full name (at least 2 characters).');
        return false;
      }
      setFieldError(nameInput, errorEls.name, '');
      return true;
    }

    function validateEmail() {
      const val = emailInput.value.trim();
      if (!val) {
        setFieldError(emailInput, errorEls.email, 'Email address is required.');
        return false;
      }
      if (!EMAIL_REGEX.test(val)) {
        setFieldError(emailInput, errorEls.email, 'Please enter a valid email address.');
        return false;
      }
      setFieldError(emailInput, errorEls.email, '');
      return true;
    }

    function validatePhone() {
      const raw = phoneInput.value.trim();
      if (!raw) {
        setFieldError(phoneInput, errorEls.phone, '');
        return true;
      }
      const cleaned = raw.replace(/[\s-]/g, '');
      if (!PK_PHONE_REGEX.test(cleaned)) {
        setFieldError(phoneInput, errorEls.phone, 'Enter a valid Pakistani number (e.g. 0300-1234567) or leave blank.');
        return false;
      }
      setFieldError(phoneInput, errorEls.phone, '');
      return true;
    }

    function validateMessage() {
      const val = messageInput.value.trim();
      if (val.length < 15) {
        setFieldError(messageInput, errorEls.message, 'Please write at least 15 characters so our team can assist you.');
        return false;
      }
      setFieldError(messageInput, errorEls.message, '');
      return true;
    }

    if (nameInput) {
      nameInput.addEventListener('input', () => {
        if (errorEls.name.textContent) validateName();
      });
      nameInput.addEventListener('blur', validateName);
    }

    if (emailInput) {
      emailInput.addEventListener('input', () => {
        if (errorEls.email.textContent) validateEmail();
      });
      emailInput.addEventListener('blur', validateEmail);
    }

    if (phoneInput) {
      phoneInput.addEventListener('input', () => {
        if (errorEls.phone.textContent) validatePhone();
      });
      phoneInput.addEventListener('blur', validatePhone);
    }

    if (messageInput) {
      messageInput.addEventListener('input', () => {
        updateCharCounter();
        if (errorEls.message.textContent) validateMessage();
      });
      messageInput.addEventListener('blur', validateMessage);
      updateCharCounter();
    }

    /* ----- Inquiry History Rendering ----- */
    function renderInquiryHistory() {
      if (!historyBox || !inquiryListEl) return;
      const items = ui.safeReadJSON(INQUIRIES_KEY, []);
      if (!Array.isArray(items) || items.length === 0) {
        historyBox.classList.add('hidden');
        inquiryListEl.innerHTML = '';
        return;
      }

      historyBox.classList.remove('hidden');
      inquiryListEl.innerHTML = items
        .slice(0, 5)
        .map(
          (item) => `
            <article class="inquiry-item">
              <div class="inquiry-item-top">
                <span>${ui.escapeHTML(item.ticketId)} &bull; ${ui.escapeHTML(item.subject)}</span>
                <span>${ui.escapeHTML(item.sla)}</span>
              </div>
              <p>${ui.escapeHTML(item.message)}</p>
            </article>
          `
        )
        .join('');
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        ui.safeWriteJSON(INQUIRIES_KEY, []);
        renderInquiryHistory();
        ui.showToast('Inquiry history cleared');
      });
    }

    /* ----- Form Submission ----- */
    if (form && formBanner) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        formBanner.className = 'form-success';
        formBanner.textContent = '';

        const valid = [validateName(), validateEmail(), validatePhone(), validateMessage()].every(Boolean);
        if (!valid) {
          formBanner.textContent = 'Please fix the highlighted fields above before submitting.';
          formBanner.classList.add('visible', 'is-error');
          const firstInvalid = form.querySelector('.is-invalid');
          if (firstInvalid) firstInvalid.focus();
          return;
        }

        const subject = subjectSelect ? subjectSelect.value : 'Booking Inquiry';
        const isPriority = subject.includes('Cancellation');
        const sla = isPriority ? 'Priority reply within 30 mins' : 'Reply within 2 hours';
        const ticketId = 'INQ-' + Math.floor(10000 + Math.random() * 90000);

        const newInquiry = {
          ticketId,
          name: nameInput.value.trim(),
          email: emailInput.value.trim(),
          phone: phoneInput ? phoneInput.value.trim() : '',
          bookingRef: refInput ? refInput.value.trim() : '',
          subject,
          sla,
          message: messageInput.value.trim(),
          createdAt: new Date().toISOString(),
        };

        const existing = ui.safeReadJSON(INQUIRIES_KEY, []);
        const updated = [newInquiry].concat(Array.isArray(existing) ? existing : []);
        ui.safeWriteJSON(INQUIRIES_KEY, updated);

        formBanner.textContent = `Ticket ${ticketId} received! Thank you, ${newInquiry.name} — we have sent a confirmation to ${newInquiry.email} (${sla}).`;
        formBanner.classList.add('visible');
        ui.showToast(`Support ticket ${ticketId} created`);

        if (messageInput) messageInput.value = '';
        if (refInput) refInput.value = '';
        updateCharCounter();
        renderInquiryHistory();
      });
    }

    /* ----- Dynamic FAQ Rendering & Accordion ----- */
    function renderFaqs() {
      if (!faqListEl) return;
      const query = (faqSearchInput ? faqSearchInput.value : '').trim().toLowerCase();

      const filtered = FAQ_ITEMS.filter((item) => {
        const catOk = activeFaqCategory === 'all' || item.category === activeFaqCategory;
        const textOk =
          !query ||
          item.question.toLowerCase().includes(query) ||
          item.answer.toLowerCase().includes(query);
        return catOk && textOk;
      });

      if (filtered.length === 0) {
        faqListEl.innerHTML = `
          <div class="empty-box">
            <p><strong>No FAQs match "${ui.escapeHTML(query)}".</strong></p>
            <p style="margin-top:0.35rem;">Send us a message above and our concierge team will answer right away.</p>
          </div>
        `;
        return;
      }

      faqListEl.innerHTML = filtered
        .map((item) => {
          const isOpen = allExpanded || (item.defaultOpen && !query && activeFaqCategory === 'all');
          return `
            <div class="faq-item ${isOpen ? 'open' : ''}">
              <button type="button" class="faq-trigger" aria-expanded="${String(isOpen)}">
                <span>${ui.escapeHTML(item.question)}</span>
                <span class="faq-icon" aria-hidden="true">+</span>
              </button>
              <div class="faq-answer">${ui.escapeHTML(item.answer)}</div>
            </div>
          `;
        })
        .join('');

      faqListEl.querySelectorAll('.faq-trigger').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = btn.closest('.faq-item');
          const isOpen = item.classList.toggle('open');
          btn.setAttribute('aria-expanded', String(isOpen));
        });
      });
    }

    faqCatBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        faqCatBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeFaqCategory = btn.dataset.faqCat || 'all';
        renderFaqs();
      });
    });

    if (faqSearchInput) {
      faqSearchInput.addEventListener('input', renderFaqs);
    }

    if (faqToggleAllBtn) {
      faqToggleAllBtn.addEventListener('click', () => {
        allExpanded = !allExpanded;
        faqToggleAllBtn.textContent = allExpanded ? 'Collapse All' : 'Expand All';
        renderFaqs();
      });
    }

    renderInquiryHistory();
    renderFaqs();
  });
})();
