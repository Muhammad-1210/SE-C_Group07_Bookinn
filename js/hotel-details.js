/* ==========================================================================
   BookInn - Hotel Details Page Logic (pages/hotel-details.html)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const common = window.BookInnCommon;

  const AMENITY_ICONS = {
    wifi: '<svg class="amenity-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1" fill="currentColor"/></svg>',
    restaurant: '<svg class="amenity-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
    parking: '<svg class="amenity-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>',
    "room-service": '<svg class="amenity-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/><line x1="12" y1="2" x2="12" y2="4"/></svg>'
  };

  let currentHotelId = common.getActiveHotelId();

  function renderHotelPage(hotelId) {
    currentHotelId = hotelId;
    const hotel = common.getHotelById(hotelId);
    const ratingInfo = common.getComputedHotelRating(hotel);
    const minPrice = Math.min.apply(
      null,
      hotel.rooms.map(function (r) { return r.pricePerNight; })
    );

    document.getElementById("hotel-title").textContent = hotel.name;
    document.getElementById("hotel-location").textContent = hotel.city;

    const img = document.getElementById("hotel-hero-img");
    img.src = hotel.image;
    img.alt = hotel.imageAlt;

    document.getElementById("hotel-stars-container").innerHTML = common.renderStarsHTML(Number(ratingInfo.average));
    document.getElementById("hotel-rating-score").textContent = ratingInfo.average;
    document.getElementById("hotel-reviews-link").textContent = "(" + ratingInfo.count + " reviews)";
    document.getElementById("hotel-description").textContent = hotel.description;
    document.getElementById("hotel-price-pill").textContent = "From " + common.formatPKR(minPrice) + "/night";

    const viewRoomsBtn = document.getElementById("view-rooms-btn");
    viewRoomsBtn.href = "room-selection.html?hotel=" + encodeURIComponent(hotel.id);

    renderAmenities(hotel.amenities);
    updateWishlistButton(hotel.id);
  }

  function renderAmenities(amenities) {
    const grid = document.getElementById("amenities-grid");
    const detailBox = document.getElementById("amenity-detail-box");
    grid.innerHTML = "";
    detailBox.textContent = "Click any amenity icon above to view service details.";

    amenities.forEach(function (item, idx) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "amenity-item" + (idx === 0 ? " active" : "");
      btn.setAttribute("role", "listitem");
      btn.innerHTML = (AMENITY_ICONS[item.id] || "") + '<span class="amenity-label"></span>';
      btn.querySelector(".amenity-label").textContent = item.label;

      if (idx === 0) {
        detailBox.textContent = item.label + ": " + item.detail;
      }

      btn.addEventListener("click", function () {
        grid.querySelectorAll(".amenity-item").forEach(function (el) {
          el.classList.remove("active");
        });
        btn.classList.add("active");
        detailBox.textContent = item.label + ": " + item.detail;
      });
      grid.appendChild(btn);
    });
  }

  function updateWishlistButton(hotelId) {
    const btn = document.getElementById("wishlist-toggle-btn");
    const saved = common.getWishlist().indexOf(hotelId) !== -1;
    btn.classList.toggle("saved", saved);
    btn.setAttribute("aria-pressed", String(saved));
    btn.innerHTML = saved
      ? '<span aria-hidden="true">&#9829;</span> Saved in Wishlist'
      : '<span aria-hidden="true">&#9825;</span> Save to Wishlist';
  }

  document.getElementById("wishlist-toggle-btn").addEventListener("click", function () {
    const added = common.toggleWishlist(currentHotelId);
    updateWishlistButton(currentHotelId);
    const feedback = document.getElementById("wishlist-feedback");
    const hotel = common.getHotelById(currentHotelId);
    feedback.textContent = added
      ? hotel.name + " was added to your Wishlist (saved in this browser)."
      : hotel.name + " was removed from your Wishlist.";
    feedback.style.display = "block";
  });

  common.initHeaderAndSwitcher(function (newHotelId) {
    document.getElementById("wishlist-feedback").style.display = "none";
    renderHotelPage(newHotelId);
  });

  renderHotelPage(currentHotelId);
});
