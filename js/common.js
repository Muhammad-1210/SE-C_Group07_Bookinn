/* ==========================================================================
   BookInn - Common Utilities, Navigation, Storage Helpers & Hotel Context
   ========================================================================== */

(function () {
  const STORAGE_KEYS = {
    selectedHotel: "bookinn_selected_hotel",
    wishlist: "bookinn_wishlist",
    selectedRoomState: "bookinn_room_selection",
    confirmedBooking: "bookinn_confirmed_booking",
    userReviews: "bookinn_user_reviews",
    helpfulVotes: "bookinn_helpful_votes"
  };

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

  function getActiveHotelId() {
    const params = new URLSearchParams(window.location.search);
    const paramHotel = params.get("hotel");
    const hotels = window.BOOKINN_MEERAB_DATA ? window.BOOKINN_MEERAB_DATA.hotels : [];
    if (paramHotel && hotels.some((h) => h.id === paramHotel)) {
      safeWriteJSON(STORAGE_KEYS.selectedHotel, paramHotel);
      return paramHotel;
    }
    const stored = safeReadJSON(STORAGE_KEYS.selectedHotel, null);
    if (stored && hotels.some((h) => h.id === stored)) {
      return stored;
    }
    if (stored) {
      localStorage.removeItem(STORAGE_KEYS.selectedHotel);
    }
    const defaultHotel = hotels.find((h) => h.id === "pc-murree") || hotels[0];
    return defaultHotel ? defaultHotel.id : "";
  }

  function getHotelById(hotelId) {
    const hotels = window.BOOKINN_MEERAB_DATA ? window.BOOKINN_MEERAB_DATA.hotels : [];
    return hotels.find((h) => h.id === hotelId) || hotels.find((h) => h.id === "pc-murree") || null;
  }

  function formatPKR(amount) {
    return "PKR " + Number(amount).toLocaleString("en-PK");
  }

  function renderStarsHTML(rating) {
    const full = Math.round(rating);
    let html = '<span class="stars-row" aria-label="' + rating + ' out of 5 stars">';
    for (let i = 1; i <= 5; i++) {
      html += i <= full ? "&#9733;" : '<span class="star-empty">&#9733;</span>';
    }
    html += "</span>";
    return html;
  }

  function getWishlist() {
    return safeReadJSON(STORAGE_KEYS.wishlist, []);
  }

  function toggleWishlist(hotelId) {
    const list = getWishlist();
    const idx = list.indexOf(hotelId);
    if (idx === -1) {
      list.push(hotelId);
    } else {
      list.splice(idx, 1);
    }
    safeWriteJSON(STORAGE_KEYS.wishlist, list);
    updateWishlistBadge();
    return idx === -1;
  }

  function updateWishlistBadge() {
    const badge = document.getElementById("nav-wishlist-count");
    if (!badge) return;
    const count = getWishlist().length;
    badge.textContent = count;
    badge.style.display = count > 0 ? "inline-block" : "none";
  }

  function getAllReviewsForHotel(hotelId) {
    const base = (window.BOOKINN_MEERAB_DATA.reviewsByHotel[hotelId] || []).slice();
    const userMap = safeReadJSON(STORAGE_KEYS.userReviews, {});
    const userAdded = Array.isArray(userMap[hotelId]) ? userMap[hotelId] : [];
    return userAdded.concat(base);
  }

  function getComputedHotelRating(hotel) {
    const userMap = safeReadJSON(STORAGE_KEYS.userReviews, {});
    const userAdded = Array.isArray(userMap[hotel.id]) ? userMap[hotel.id] : [];
    const totalCount = hotel.baseReviewCount + userAdded.length;
    const weightedSum =
      hotel.baseRating * hotel.baseReviewCount +
      userAdded.reduce((sum, r) => sum + Number(r.rating), 0);
    const avg = totalCount > 0 ? Math.round((weightedSum / totalCount) * 10) / 10 : hotel.baseRating;
    return { average: avg.toFixed(1), count: totalCount };
  }

  function initHeaderAndSwitcher(onHotelChange) {
    const navToggle = document.getElementById("nav-toggle");
    const navLinks = document.getElementById("nav-links");
    if (navToggle && navLinks) {
      navToggle.addEventListener("click", function () {
        const expanded = navLinks.classList.toggle("open");
        navToggle.setAttribute("aria-expanded", String(expanded));
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && navLinks.classList.contains("open")) {
          navLinks.classList.remove("open");
          navToggle.setAttribute("aria-expanded", "false");
          navToggle.focus();
        }
      });
    }

    updateWishlistBadge();

    const switcher = document.getElementById("hotel-switcher-select");
    if (switcher && window.BOOKINN_MEERAB_DATA) {
      const activeId = getActiveHotelId();
      switcher.innerHTML = "";
      window.BOOKINN_MEERAB_DATA.hotels.forEach(function (hotel) {
        const opt = document.createElement("option");
        opt.value = hotel.id;
        opt.textContent = hotel.name;
        if (hotel.id === activeId) opt.selected = true;
        switcher.appendChild(opt);
      });
      switcher.addEventListener("change", function () {
        safeWriteJSON(STORAGE_KEYS.selectedHotel, switcher.value);
        if (typeof onHotelChange === "function") {
          onHotelChange(switcher.value);
        }
      });
    }
  }

  window.BookInnCommon = {
    STORAGE_KEYS: STORAGE_KEYS,
    safeReadJSON: safeReadJSON,
    safeWriteJSON: safeWriteJSON,
    getActiveHotelId: getActiveHotelId,
    getHotelById: getHotelById,
    formatPKR: formatPKR,
    renderStarsHTML: renderStarsHTML,
    getWishlist: getWishlist,
    toggleWishlist: toggleWishlist,
    updateWishlistBadge: updateWishlistBadge,
    getAllReviewsForHotel: getAllReviewsForHotel,
    getComputedHotelRating: getComputedHotelRating,
    initHeaderAndSwitcher: initHeaderAndSwitcher
  };
})();
