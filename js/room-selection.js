/* ==========================================================================
   BookInn - Room Selection & 4-Step Vertical Prototype Flow Logic
   Steps: 1. Available -> 2. Details -> 3. Selected -> 4. Summary
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const common = window.BookInnCommon;

  const today = new Date();
  const tomorrow = new Date(today.getTime() + 86400000);
  const toISO = function (d) { return d.toISOString().split("T")[0]; };

  let state = {
    hotelId: common.getActiveHotelId(),
    step: 1,
    selectedRoomId: null,
    checkin: toISO(today),
    checkout: toISO(tomorrow),
    guests: 2,
    promoCode: "",
    appliedPromo: null,
    confirmedBooking: common.safeReadJSON(common.STORAGE_KEYS.confirmedBooking, null)
  };

  // Restore saved room selection progress for current hotel if available
  const savedProgress = common.safeReadJSON(common.STORAGE_KEYS.selectedRoomState, null);
  if (savedProgress && savedProgress.hotelId === state.hotelId) {
    state.selectedRoomId = savedProgress.selectedRoomId || null;
    state.checkin = savedProgress.checkin || state.checkin;
    state.checkout = savedProgress.checkout || state.checkout;
    state.guests = savedProgress.guests || state.guests;
    state.promoCode = savedProgress.promoCode || "";
    state.appliedPromo = savedProgress.appliedPromo || null;
  }

  function persistState() {
    common.safeWriteJSON(common.STORAGE_KEYS.selectedRoomState, {
      hotelId: state.hotelId,
      selectedRoomId: state.selectedRoomId,
      checkin: state.checkin,
      checkout: state.checkout,
      guests: state.guests,
      promoCode: state.promoCode,
      appliedPromo: state.appliedPromo
    });
  }

  function getSelectedRoom() {
    const hotel = common.getHotelById(state.hotelId);
    return hotel.rooms.find(function (r) { return r.id === state.selectedRoomId; }) || null;
  }

  function showFlowAlert(msg) {
    const el = document.getElementById("flow-alert");
    if (!msg) {
      el.style.display = "none";
      el.textContent = "";
      return;
    }
    el.textContent = msg;
    el.style.display = "block";
  }

  function setStep(targetStep) {
    if (targetStep > 1 && !getSelectedRoom()) {
      showFlowAlert("Please select a room first from Step 1 (Available Rooms) before continuing.");
      return;
    }
    if (targetStep === 4 && !validateStep3Inputs()) {
      return;
    }
    showFlowAlert("");
    state.step = targetStep;

    for (let i = 1; i <= 4; i++) {
      const btn = document.getElementById("step-btn-" + i);
      const panel = document.getElementById("step-panel-" + i);
      btn.classList.toggle("active", i === targetStep);
      btn.classList.toggle("completed", i < targetStep);
      panel.classList.toggle("active", i === targetStep);
    }

    if (targetStep === 2) renderStep2Details();
    if (targetStep === 3) renderStep3Calculator();
    if (targetStep === 4) renderStep4Summary();
  }

  function renderRoomList() {
    const hotel = common.getHotelById(state.hotelId);
    document.getElementById("room-hotel-subtitle").textContent = hotel.name + " — " + hotel.city;

    const minGuests = Number(document.getElementById("filter-guests").value) || 0;
    const query = document.getElementById("filter-search").value.trim().toLowerCase();
    const sortMode = document.getElementById("sort-rooms").value;

    let rooms = hotel.rooms.filter(function (room) {
      const matchesGuests = room.maxGuests >= minGuests;
      const haystack = (room.name + " " + room.highlights.join(" ") + " " + room.description).toLowerCase();
      const matchesQuery = !query || haystack.indexOf(query) !== -1;
      return matchesGuests && matchesQuery;
    });

    if (sortMode === "price-asc") {
      rooms = rooms.slice().sort(function (a, b) { return a.pricePerNight - b.pricePerNight; });
    } else if (sortMode === "price-desc") {
      rooms = rooms.slice().sort(function (a, b) { return b.pricePerNight - a.pricePerNight; });
    }

    const listEl = document.getElementById("room-list");
    document.getElementById("room-count-label").textContent =
      rooms.length + (rooms.length === 1 ? " room available" : " rooms available");
    listEl.innerHTML = "";

    if (rooms.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.innerHTML = '<p><strong>No rooms match your current filters.</strong></p><button id="reset-filters-btn" class="btn btn-outline btn-sm" type="button">Reset Filters</button>';
      listEl.appendChild(empty);
      document.getElementById("reset-filters-btn").addEventListener("click", function () {
        document.getElementById("filter-guests").value = "0";
        document.getElementById("filter-search").value = "";
        document.getElementById("sort-rooms").value = "recommended";
        renderRoomList();
      });
      return;
    }

    rooms.forEach(function (room) {
      const card = document.createElement("article");
      card.className = "room-card" + (room.id === state.selectedRoomId ? " selected-card" : "");

      const img = document.createElement("img");
      img.className = "room-thumb";
      img.src = room.image;
      img.alt = room.imageAlt;

      const meta = document.createElement("div");
      meta.className = "room-meta";
      const h3 = document.createElement("h3");
      h3.textContent = room.name;
      const specs = document.createElement("p");
      specs.className = "room-specs";
      specs.textContent = room.highlights.join(" • ");
      const tagsWrap = document.createElement("div");
      tagsWrap.className = "room-tags";
      room.verticalDetails.forEach(function (tagText) {
        const tag = document.createElement("span");
        tag.className = "room-tag";
        tag.textContent = tagText;
        tagsWrap.appendChild(tag);
      });
      meta.appendChild(h3);
      meta.appendChild(specs);
      meta.appendChild(tagsWrap);

      const action = document.createElement("div");
      action.className = "room-action";
      const price = document.createElement("div");
      price.className = "room-price";
      price.innerHTML = common.formatPKR(room.pricePerNight) + "<span>/night</span>";
      const selectBtn = document.createElement("button");
      selectBtn.type = "button";
      selectBtn.className = "btn btn-primary";
      selectBtn.textContent = "SELECT ROOM";
      selectBtn.addEventListener("click", function () {
        state.selectedRoomId = room.id;
        if (state.guests > room.maxGuests) {
          state.guests = room.maxGuests;
        }
        persistState();
        renderRoomList();
        setStep(2);
      });
      action.appendChild(price);
      action.appendChild(selectBtn);

      card.appendChild(img);
      card.appendChild(meta);
      card.appendChild(action);
      listEl.appendChild(card);
    });
  }

  function renderStep2Details() {
    const room = getSelectedRoom();
    const container = document.getElementById("room-detail-content");
    if (!room) return;

    container.innerHTML = "";
    const split = document.createElement("div");
    split.className = "details-split";

    const img = document.createElement("img");
    img.src = room.image;
    img.alt = room.imageAlt;

    const info = document.createElement("div");
    const h2 = document.createElement("h2");
    h2.textContent = room.name;
    const specs = document.createElement("p");
    specs.className = "room-specs";
    specs.textContent = room.verticalDetails.join(" • ") + " • Max " + room.maxGuests + " Guests";
    const desc = document.createElement("p");
    desc.className = "hotel-description";
    desc.textContent = room.description;
    const price = document.createElement("div");
    price.className = "price-pill";
    price.textContent = common.formatPKR(room.pricePerNight) + "/night";

    const actions = document.createElement("div");
    actions.style.cssText = "display:flex; gap:0.75rem; flex-wrap:wrap;";
    const backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "btn btn-outline";
    backBtn.textContent = "← Back to Rooms";
    backBtn.addEventListener("click", function () { setStep(1); });

    const selectBtn = document.createElement("button");
    selectBtn.type = "button";
    selectBtn.className = "btn btn-primary";
    selectBtn.textContent = "Select";
    selectBtn.addEventListener("click", function () { setStep(3); });

    actions.appendChild(backBtn);
    actions.appendChild(selectBtn);
    info.appendChild(h2);
    info.appendChild(specs);
    info.appendChild(desc);
    info.appendChild(price);
    info.appendChild(actions);

    split.appendChild(img);
    split.appendChild(info);
    container.appendChild(split);
  }

  function computeNightsAndPricing() {
    const room = getSelectedRoom();
    if (!room) return null;

    const dIn = new Date(state.checkin + "T00:00:00");
    const dOut = new Date(state.checkout + "T00:00:00");
    let nights = Math.round((dOut - dIn) / 86400000);
    if (!Number.isFinite(nights) || nights < 1) nights = 0;

    const subtotal = room.pricePerNight * nights;
    let discount = 0;
    if (state.appliedPromo && subtotal > 0) {
      if (state.appliedPromo.type === "percent") {
        discount = Math.round(subtotal * (state.appliedPromo.value / 100));
      } else {
        discount = Math.min(subtotal, state.appliedPromo.value);
      }
    }
    const taxable = Math.max(0, subtotal - discount);
    const taxes = Math.round(taxable * 0.05);
    const total = taxable + taxes;

    return { nights: nights, subtotal: subtotal, discount: discount, taxes: taxes, total: total };
  }

  function validateStep3Inputs() {
    const room = getSelectedRoom();
    if (!room) return false;

    const checkinEl = document.getElementById("checkin-date");
    const checkoutEl = document.getElementById("checkout-date");
    const guestEl = document.getElementById("guest-count");
    const checkinErr = document.getElementById("checkin-error");
    const checkoutErr = document.getElementById("checkout-error");
    const guestErr = document.getElementById("guest-error");

    checkinErr.textContent = "";
    checkoutErr.textContent = "";
    guestErr.textContent = "";
    checkinEl.classList.remove("invalid");
    checkoutEl.classList.remove("invalid");
    guestEl.classList.remove("invalid");

    let valid = true;
    const todayStr = toISO(new Date());

    if (!checkinEl.value) {
      checkinErr.textContent = "Please choose a check-in date.";
      checkinEl.classList.add("invalid");
      valid = false;
    } else if (checkinEl.value < todayStr) {
      checkinErr.textContent = "Check-in date cannot be in the past.";
      checkinEl.classList.add("invalid");
      valid = false;
    }

    if (!checkoutEl.value) {
      checkoutErr.textContent = "Please choose a check-out date.";
      checkoutEl.classList.add("invalid");
      valid = false;
    } else if (checkinEl.value && checkoutEl.value <= checkinEl.value) {
      checkoutErr.textContent = "Check-out must be at least 1 night after check-in.";
      checkoutEl.classList.add("invalid");
      valid = false;
    }

    const gVal = Number(guestEl.value);
    if (!Number.isInteger(gVal) || gVal < 1) {
      guestErr.textContent = "Please enter at least 1 guest.";
      guestEl.classList.add("invalid");
      valid = false;
    } else if (gVal > room.maxGuests) {
      guestErr.textContent = room.name + " allows at most " + room.maxGuests + " guests.";
      guestEl.classList.add("invalid");
      valid = false;
    }

    return valid;
  }

  function renderPriceBreakdown(targetId) {
    const room = getSelectedRoom();
    const box = document.getElementById(targetId);
    if (!room || !box) return;
    const calc = computeNightsAndPricing();

    if (calc.nights === 0) {
      box.innerHTML = '<p style="margin:0; color:var(--error); font-weight:600;">Select valid check-in and check-out dates to calculate your total.</p>';
      return;
    }

    let html = "";
    html += '<div class="breakdown-row"><span>' + room.name + ' (' + common.formatPKR(room.pricePerNight) + ' &times; ' + calc.nights + ' night' + (calc.nights > 1 ? 's' : '') + ')</span><strong>' + common.formatPKR(calc.subtotal) + '</strong></div>';
    if (calc.discount > 0 && state.appliedPromo) {
      html += '<div class="breakdown-row" style="color:var(--success);"><span>Promo (' + state.appliedPromo.label + ')</span><strong>-' + common.formatPKR(calc.discount) + '</strong></div>';
    }
    html += '<div class="breakdown-row"><span>Taxes &amp; Service Fee (5%)</span><strong>' + common.formatPKR(calc.taxes) + '</strong></div>';
    html += '<div class="breakdown-row total"><span>Total Payable</span><span>' + common.formatPKR(calc.total) + '</span></div>';
    box.innerHTML = html;
  }

  function renderStep3Calculator() {
    const room = getSelectedRoom();
    if (!room) return;
    document.getElementById("selected-room-banner").textContent =
      room.name + " • " + room.maxGuests + " Guests Max • " + common.formatPKR(room.pricePerNight) + "/night";

    const checkinEl = document.getElementById("checkin-date");
    const checkoutEl = document.getElementById("checkout-date");
    const guestEl = document.getElementById("guest-count");
    const promoEl = document.getElementById("promo-code");

    checkinEl.min = toISO(new Date());
    checkinEl.value = state.checkin;
    checkoutEl.value = state.checkout;
    guestEl.max = room.maxGuests;
    guestEl.value = state.guests;
    promoEl.value = state.promoCode;

    validateStep3Inputs();
    renderPriceBreakdown("price-breakdown");
  }

  function renderStep4Summary() {
    const hotel = common.getHotelById(state.hotelId);
    const room = getSelectedRoom();
    if (!room) return;
    const calc = computeNightsAndPricing();

    const img = document.getElementById("summary-hotel-img");
    img.src = hotel.image;
    img.alt = hotel.imageAlt;

    document.getElementById("summary-hotel-name").textContent = hotel.name;
    document.getElementById("summary-room-name").textContent = room.name;
    document.getElementById("summary-guests-nights").textContent =
      "Guests: " + state.guests + " • " + calc.nights + " night" + (calc.nights > 1 ? "s" : "") +
      " (" + state.checkin + " to " + state.checkout + ")";
    document.getElementById("summary-nightly-rate").textContent = common.formatPKR(room.pricePerNight) + "/night";
    renderPriceBreakdown("summary-price-box");

    const banner = document.getElementById("booking-confirmation-banner");
    const confirmBtn = document.getElementById("confirm-booking-btn");
    const resetBtn = document.getElementById("reset-booking-btn");

    if (
      state.confirmedBooking &&
      state.confirmedBooking.hotelId === hotel.id &&
      state.confirmedBooking.roomId === room.id
    ) {
      banner.textContent =
        "Booking Confirmed! Reference #" + state.confirmedBooking.reference +
        " for " + state.confirmedBooking.guestName + " (" + common.formatPKR(state.confirmedBooking.total) + ").";
      banner.style.display = "block";
      confirmBtn.style.display = "none";
      resetBtn.style.display = "inline-flex";
    } else {
      banner.style.display = "none";
      confirmBtn.style.display = "inline-flex";
      resetBtn.style.display = "none";
    }
  }

  // Event listeners for filters, stepper, calculator & form
  document.getElementById("filter-guests").addEventListener("change", renderRoomList);
  document.getElementById("filter-search").addEventListener("input", renderRoomList);
  document.getElementById("sort-rooms").addEventListener("change", renderRoomList);

  [1, 2, 3, 4].forEach(function (stepNum) {
    document.getElementById("step-btn-" + stepNum).addEventListener("click", function () {
      setStep(stepNum);
    });
  });

  ["checkin-date", "checkout-date", "guest-count"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", function () {
      state.checkin = document.getElementById("checkin-date").value;
      state.checkout = document.getElementById("checkout-date").value;
      state.guests = Number(document.getElementById("guest-count").value);
      persistState();
      validateStep3Inputs();
      renderPriceBreakdown("price-breakdown");
    });
  });

  document.getElementById("apply-promo-btn").addEventListener("click", function () {
    const raw = document.getElementById("promo-code").value.trim().toUpperCase();
    const feedback = document.getElementById("promo-feedback");
    if (!raw) {
      state.promoCode = "";
      state.appliedPromo = null;
      feedback.style.color = "var(--text-muted)";
      feedback.textContent = "Promo code cleared.";
      persistState();
      renderPriceBreakdown("price-breakdown");
      return;
    }
    const promo = window.BOOKINN_MEERAB_DATA.promoCodes[raw];
    if (!promo) {
      state.appliedPromo = null;
      feedback.style.color = "var(--error)";
      feedback.textContent = "Invalid promo code. Try BOOKINN10 or MURREE500.";
      persistState();
      renderPriceBreakdown("price-breakdown");
      return;
    }
    state.promoCode = raw;
    state.appliedPromo = promo;
    feedback.style.color = "var(--success)";
    feedback.textContent = "Applied: " + promo.label;
    persistState();
    renderPriceBreakdown("price-breakdown");
  });

  document.getElementById("back-to-details-btn").addEventListener("click", function () { setStep(2); });
  document.getElementById("continue-summary-btn").addEventListener("click", function () { setStep(4); });
  document.getElementById("back-to-selected-btn").addEventListener("click", function () { setStep(3); });

  document.getElementById("confirm-booking-form").addEventListener("submit", function (e) {
    e.preventDefault();
    const nameEl = document.getElementById("guest-fullname");
    const emailEl = document.getElementById("guest-email");
    const nameErr = document.getElementById("fullname-error");
    const emailErr = document.getElementById("email-error");

    nameErr.textContent = "";
    emailErr.textContent = "";
    nameEl.classList.remove("invalid");
    emailEl.classList.remove("invalid");

    const guestName = nameEl.value.trim();
    const guestEmail = emailEl.value.trim();
    let valid = true;

    if (guestName.length < 2) {
      nameErr.textContent = "Please enter your full name (at least 2 characters).";
      nameEl.classList.add("invalid");
      valid = false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(guestEmail)) {
      emailErr.textContent = "Please enter a valid email address.";
      emailEl.classList.add("invalid");
      valid = false;
    }

    if (!valid) return;

    const hotel = common.getHotelById(state.hotelId);
    const room = getSelectedRoom();
    const calc = computeNightsAndPricing();
    const ref = "BK-" + String(Date.now()).slice(-6);

    state.confirmedBooking = {
      reference: ref,
      hotelId: hotel.id,
      hotelName: hotel.name,
      roomId: room.id,
      roomName: room.name,
      guests: state.guests,
      checkin: state.checkin,
      checkout: state.checkout,
      total: calc.total,
      guestName: guestName,
      guestEmail: guestEmail
    };
    common.safeWriteJSON(common.STORAGE_KEYS.confirmedBooking, state.confirmedBooking);
    renderStep4Summary();
  });

  document.getElementById("reset-booking-btn").addEventListener("click", function () {
    state.confirmedBooking = null;
    state.selectedRoomId = null;
    state.appliedPromo = null;
    state.promoCode = "";
    localStorage.removeItem(common.STORAGE_KEYS.confirmedBooking);
    persistState();
    renderRoomList();
    setStep(1);
  });

  common.initHeaderAndSwitcher(function (newHotelId) {
    state.hotelId = newHotelId;
    state.selectedRoomId = null;
    persistState();
    renderRoomList();
    setStep(1);
  });

  renderRoomList();

  // If user already has a confirmed booking for this hotel, allow viewing it immediately
  if (state.confirmedBooking && state.confirmedBooking.hotelId === state.hotelId && !state.selectedRoomId) {
    state.selectedRoomId = state.confirmedBooking.roomId;
    state.guests = state.confirmedBooking.guests;
    state.checkin = state.confirmedBooking.checkin;
    state.checkout = state.confirmedBooking.checkout;
  }
});
