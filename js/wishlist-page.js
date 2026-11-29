/**
 * BookInn — Wishlist Page Logic (Screen 3 Desktop & Screen 5 State 1 Empty Wishlist)
 */
document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("wishlist-content");
  const subtitleCountEl = document.getElementById("wishlist-subtitle-count");

  function renderWishlist() {
    const savedIds = window.BookInnUI.getWishlistIds();
    const savedHotels = savedIds
      .map((id) => window.BOOKINN_DATA.hotels.find((h) => h.id === id))
      .filter(Boolean);

    const count = savedHotels.length;
    subtitleCountEl.textContent = `${count} Saved ${count === 1 ? "Hotel" : "Hotels"}`;

    // Screen 5 - State 1: Empty Wishlist
    if (count === 0) {
      container.innerHTML = `
        <section class="empty-state-card" aria-label="Empty Wishlist">
          <div class="empty-heart-icon" aria-hidden="true">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </div>
          <h2 class="empty-state-title">Your wishlist is empty!</h2>
          <p class="empty-state-desc">Save hotels you love to find them later.</p>
          <a href="hotels.html" class="btn btn-primary btn-lg">Browse Hotels</a>
        </section>
      `;
      return;
    }

    // Screen 3 - Wishlist Desktop (Saved Hotels)
    container.innerHTML = `
      <div class="wishlist-summary-bar">
        <span class="wishlist-count-label">${count} Saved ${count === 1 ? "Hotel" : "Hotels"}</span>
        <button type="button" class="btn btn-outline" id="clear-wishlist-btn">Clear Wishlist</button>
      </div>

      <div class="hotel-list" id="saved-hotels-list">
        ${savedHotels
          .map(
            (hotel) => `
            <article class="hotel-card" data-hotel-id="${hotel.id}">
              <div class="hotel-card-media">
                <img src="${hotel.image}" alt="${hotel.fullName}" loading="lazy" />
                <span class="hotel-city-badge">${hotel.city}</span>
              </div>
              <div class="hotel-card-body">
                <div>
                  <div class="hotel-card-top">
                    <div>
                      <h3 class="hotel-name">${hotel.fullName}</h3>
                      <p class="hotel-location">${hotel.address}</p>
                    </div>
                    <span class="rating-badge">&#9733; ${hotel.rating.toFixed(1)}</span>
                  </div>
                  <div class="amenity-tags" style="margin-top: 12px;">
                    ${hotel.amenities.map((a) => `<span class="amenity-tag">${a}</span>`).join("")}
                  </div>
                </div>
                <div class="hotel-card-footer">
                  <div class="hotel-price">
                    <span class="price-amount">${window.BookInnUI.formatPKR(hotel.price)}</span>
                    <span class="price-unit">/ night</span>
                  </div>
                  <div class="card-actions">
                    <button
                      type="button"
                      class="btn btn-primary"
                      data-action="view-hotel"
                      data-hotel-id="${hotel.id}"
                    >
                      View Hotel
                    </button>
                    <button
                      type="button"
                      class="btn btn-danger-outline"
                      data-action="remove-hotel"
                      data-hotel-id="${hotel.id}"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            </article>
          `
          )
          .join("")}
      </div>

      <div class="wishlist-browse-footer">
        <a href="hotels.html" class="btn btn-primary btn-lg">Browse More Hotels</a>
      </div>
    `;
  }

  container.addEventListener("click", (e) => {
    const clearBtn = e.target.closest("#clear-wishlist-btn");
    if (clearBtn) {
      window.BookInnUI.clearWishlist();
      return;
    }

    const actionBtn = e.target.closest("button[data-action]");
    if (!actionBtn) return;

    const { action, hotelId } = actionBtn.dataset;
    if (action === "view-hotel") {
      window.BookInnUI.openHotelModal(hotelId);
    } else if (action === "remove-hotel") {
      window.BookInnUI.removeHotel(hotelId);
    }
  });

  window.BookInnUI.initShared(renderWishlist);
  renderWishlist();
});
