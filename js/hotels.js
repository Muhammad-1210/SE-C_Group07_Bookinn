/**
 * BookInn — Hotel Listings Page Logic (Screen 1 Desktop, Screen 4 Mobile, Screen 6 State 2)
 */
document.addEventListener("DOMContentLoaded", () => {
  const hotels = window.BOOKINN_DATA.hotels;
  const searchForm = document.getElementById("hotel-search-form");
  const destinationSelect = document.getElementById("search-destination");
  const checkinInput = document.getElementById("search-checkin");
  const checkoutInput = document.getElementById("search-checkout");
  const guestsSelect = document.getElementById("search-guests");

  const priceRange = document.getElementById("filter-price");
  const priceValueLabel = document.getElementById("filter-price-value");
  const ratingSelect = document.getElementById("filter-rating");
  const amenityCheckboxes = document.querySelectorAll('input[name="amenity"]');
  const resetFiltersBtn = document.getElementById("reset-filters-btn");

  const mobileFilterToggle = document.getElementById("mobile-filter-toggle");
  const filtersCard = document.getElementById("filters-card");
  const resultsList = document.getElementById("hotel-results-list");
  const resultsMeta = document.getElementById("results-meta");

  function toISODateLocal(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function addDays(isoDate, days) {
    const [year, month, day] = isoDate.split("-").map(Number);
    const utcDate = new Date(Date.UTC(year, month - 1, day + days));
    return utcDate.toISOString().slice(0, 10);
  }

  function getStayNights() {
    if (!checkinInput.value || !checkoutInput.value) return 0;
    const [inY, inM, inD] = checkinInput.value.split("-").map(Number);
    const [outY, outM, outD] = checkoutInput.value.split("-").map(Number);
    const inMs = Date.UTC(inY, inM - 1, inD);
    const outMs = Date.UTC(outY, outM - 1, outD);
    const diffDays = Math.round((outMs - inMs) / 86400000);
    return diffDays > 0 ? diffDays : 0;
  }

  function syncDateConstraints() {
    const today = toISODateLocal(new Date());
    checkinInput.min = today;
    checkoutInput.min = checkinInput.value ? addDays(checkinInput.value, 1) : addDays(today, 1);
    return today;
  }

  function validateDates() {
    const today = syncDateConstraints();
    if (checkinInput.value && checkinInput.value < today) {
      checkinInput.value = "";
      syncDateConstraints();
      window.BookInnUI.showToast("Check-in date cannot be in the past");
      return false;
    }
    if (checkoutInput.value && checkoutInput.value < checkoutInput.min) {
      checkoutInput.value = "";
      window.BookInnUI.showToast(
        checkinInput.value
          ? "Check-out date must be after check-in date"
          : "Check-out date must be from tomorrow onwards"
      );
      return false;
    }
    return true;
  }

  syncDateConstraints();

  // Pre-fill destination from ?destination=... query param (e.g. from Destinations page)
  const params = new URLSearchParams(window.location.search);
  const initialDestination = params.get("destination");
  if (initialDestination) {
    const matchedOption = Array.from(destinationSelect.options).find(
      (opt) => opt.value.toLowerCase() === initialDestination.toLowerCase()
    );
    if (matchedOption) {
      destinationSelect.value = matchedOption.value;
    }
  }

  function getSelectedAmenities() {
    return Array.from(amenityCheckboxes)
      .filter((cb) => cb.checked)
      .map((cb) => cb.value);
  }

  function getFilteredHotels() {
    const destination = destinationSelect.value;
    const maxPrice = Number(priceRange.value);
    const minRating = Number(ratingSelect.value);
    const selectedAmenities = getSelectedAmenities();

    return hotels.filter((hotel) => {
      if (destination !== "All" && hotel.city.toLowerCase() !== destination.toLowerCase()) {
        return false;
      }
      if (hotel.price > maxPrice) {
        return false;
      }
      if (hotel.rating < minRating) {
        return false;
      }
      if (
        selectedAmenities.length > 0 &&
        !selectedAmenities.every((amenity) => hotel.amenities.includes(amenity))
      ) {
        return false;
      }
      return true;
    });
  }

  function renderHotels() {
    const filtered = getFilteredHotels();
    const destination = destinationSelect.value;
    const guests = guestsSelect.value;
    const nights = getStayNights();

    const placeLabel = destination === "All" ? "all destinations" : destination;
    const stayLabel = nights > 0 ? ` · ${nights} ${nights === 1 ? "night" : "nights"}` : "";
    resultsMeta.textContent = `Showing ${filtered.length} ${filtered.length === 1 ? "hotel" : "hotels"} in ${placeLabel} · ${guests} ${Number(guests) === 1 ? "Guest" : "Guests"}${stayLabel}`;

    if (filtered.length === 0) {
      resultsList.innerHTML = `
        <div class="empty-state-card" style="margin-top: 8px;">
          <h3 class="empty-state-title">No matching hotels found</h3>
          <p class="empty-state-desc">Try adjusting your price cap, star rating, or amenity filters.</p>
          <button type="button" class="btn btn-primary" id="inline-reset-btn">Reset All Filters</button>
        </div>
      `;
      const inlineReset = document.getElementById("inline-reset-btn");
      if (inlineReset) {
        inlineReset.addEventListener("click", resetFilters);
      }
      return;
    }

    resultsList.innerHTML = filtered
      .map((hotel) => {
        const saved = window.BookInnUI.isSaved(hotel.id);
        return `
          <article class="hotel-card" data-hotel-id="${hotel.id}">
            <div class="hotel-card-media">
              <img src="${hotel.image}" alt="${hotel.fullName}" loading="lazy" />
              <span class="hotel-city-badge">${hotel.city}</span>
            </div>
            <div class="hotel-card-body">
              <div>
                <div class="hotel-card-top">
                  <div>
                    <h3 class="hotel-name">${hotel.name}</h3>
                    <p class="hotel-location">${hotel.address}</p>
                  </div>
                  <span class="rating-badge" aria-label="Rating ${hotel.rating} out of 5">
                    &#9733; ${hotel.rating.toFixed(1)}
                  </span>
                </div>
                <div class="amenity-tags" style="margin-top: 12px;">
                  ${hotel.amenities.map((a) => `<span class="amenity-tag">${a}</span>`).join("")}
                </div>
              </div>
              <div class="hotel-card-footer">
                <div class="hotel-price">
                  <span class="price-amount">${window.BookInnUI.formatPKR(hotel.price)}</span>
                  <span class="price-unit">/ night</span>
                  ${
                    nights > 0
                      ? `<span class="stay-total-note">${window.BookInnUI.formatStayTotal(hotel.price, nights)}</span>`
                      : ""
                  }
                </div>
                <div class="card-actions">
                  <button
                    type="button"
                    class="btn btn-save ${saved ? "is-saved" : ""}"
                    data-action="toggle-save"
                    data-hotel-id="${hotel.id}"
                  >
                    ${saved ? "&#9829; Saved" : "&#9825; Save Hotel"}
                  </button>
                  <button
                    type="button"
                    class="btn btn-primary"
                    data-action="view-details"
                    data-hotel-id="${hotel.id}"
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function resetFilters() {
    destinationSelect.value = "All";
    priceRange.value = "50000";
    priceValueLabel.textContent = "Up to PKR 50,000";
    ratingSelect.value = "0";
    amenityCheckboxes.forEach((cb) => {
      cb.checked = false;
    });
    renderHotels();
  }

  // Event Listeners
  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validateDates()) {
      renderHotels();
      return;
    }
    renderHotels();
  });

  checkinInput.addEventListener("change", () => {
    validateDates();
    renderHotels();
  });

  checkoutInput.addEventListener("change", () => {
    validateDates();
    renderHotels();
  });

  destinationSelect.addEventListener("change", renderHotels);
  guestsSelect.addEventListener("change", renderHotels);

  priceRange.addEventListener("input", () => {
    priceValueLabel.textContent = `Up to ${window.BookInnUI.formatPKR(priceRange.value)}`;
    renderHotels();
  });

  ratingSelect.addEventListener("change", renderHotels);
  amenityCheckboxes.forEach((cb) => cb.addEventListener("change", renderHotels));
  resetFiltersBtn.addEventListener("click", resetFilters);

  if (mobileFilterToggle && filtersCard) {
    mobileFilterToggle.addEventListener("click", () => {
      const isOpen = filtersCard.classList.toggle("mobile-open");
      mobileFilterToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  resultsList.addEventListener("click", (e) => {
    const actionBtn = e.target.closest("button[data-action]");
    if (!actionBtn) return;
    const { action, hotelId } = actionBtn.dataset;
    if (action === "toggle-save") {
      window.BookInnUI.toggleHotel(hotelId);
    } else if (action === "view-details") {
      window.BookInnUI.openHotelModal(hotelId, { nights: getStayNights() });
    }
  });

  window.BookInnUI.initShared(renderHotels);
  renderHotels();
});
