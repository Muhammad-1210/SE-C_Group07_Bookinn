/**
 * BookInn — Shared Wishlist State, Navbar Badges, Toast & Hotel Detail Modal
 */
window.BookInnUI = (() => {
  const STORAGE_KEY = "bookinn_wishlist_v1";
  let onWishlistChange = null;
  let activeModalHotelId = null;

  function formatPKR(amount) {
    return "PKR " + Number(amount).toLocaleString("en-PK");
  }

  function formatStayTotal(pricePerNight, nights) {
    const validNights = Number(nights) || 0;
    if (validNights <= 0) return "";
    const unit = validNights === 1 ? "night" : "nights";
    return `${formatPKR(pricePerNight * validNights)} total (${validNights} ${unit})`;
  }

  function getWishlistIds() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seeded = [...window.BOOKINN_DATA.defaultWishlistIds];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveWishlistIds(ids) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    updateWishlistBadges();
    if (typeof onWishlistChange === "function") {
      onWishlistChange(ids);
    }
  }

  function isSaved(hotelId) {
    return getWishlistIds().includes(hotelId);
  }

  function toggleHotel(hotelId) {
    const ids = getWishlistIds();
    const index = ids.indexOf(hotelId);
    const hotel = window.BOOKINN_DATA.hotels.find((h) => h.id === hotelId);
    const label = hotel ? hotel.name : "Hotel";

    if (index === -1) {
      ids.push(hotelId);
      saveWishlistIds(ids);
      showToast(`Saved "${label}" to your wishlist`);
      return true;
    } else {
      ids.splice(index, 1);
      saveWishlistIds(ids);
      showToast(`Removed "${label}" from your wishlist`);
      return false;
    }
  }

  function removeHotel(hotelId) {
    const ids = getWishlistIds().filter((id) => id !== hotelId);
    const hotel = window.BOOKINN_DATA.hotels.find((h) => h.id === hotelId);
    saveWishlistIds(ids);
    if (hotel) {
      showToast(`Removed "${hotel.name}" from your wishlist`);
    }
  }

  function clearWishlist() {
    saveWishlistIds([]);
    showToast("Wishlist cleared");
  }

  function updateWishlistBadges() {
    const count = getWishlistIds().length;
    document.querySelectorAll("[data-wishlist-count]").forEach((el) => {
      el.textContent = String(count);
      if (el.classList.contains("mobile-nav-badge")) {
        el.style.display = count > 0 ? "inline-flex" : "none";
      }
    });
  }

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("bookinn-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2400);
  }

  function syncModalSaveButton() {
    const modalSaveBtn = document.getElementById("modal-save-btn");
    if (!modalSaveBtn || !activeModalHotelId) return;
    const saved = isSaved(activeModalHotelId);
    modalSaveBtn.classList.toggle("is-saved", saved);
    modalSaveBtn.innerHTML = saved
      ? "&#9829; Saved in Wishlist"
      : "&#9825; Save Hotel";
  }

  function openHotelModal(hotelId, options = {}) {
    const hotel = window.BOOKINN_DATA.hotels.find((h) => h.id === hotelId);
    const backdrop = document.getElementById("hotel-modal");
    if (!hotel || !backdrop) return;

    activeModalHotelId = hotelId;
    document.getElementById("modal-hotel-img").src = hotel.image;
    document.getElementById("modal-hotel-img").alt = hotel.fullName;
    document.getElementById("modal-hotel-city").textContent = hotel.city;
    document.getElementById("modal-hotel-name").textContent = hotel.fullName;
    document.getElementById("modal-hotel-address").textContent = hotel.address;
    document.getElementById("modal-hotel-rating").textContent = `★ ${hotel.rating.toFixed(1)}`;
    document.getElementById("modal-hotel-desc").textContent = hotel.description;
    document.getElementById("modal-hotel-price").textContent = formatPKR(hotel.price);

    const modalPriceWrap = backdrop.querySelector(".modal-footer .hotel-price");
    const existingStayNote = document.getElementById("modal-stay-total");
    if (existingStayNote) {
      existingStayNote.remove();
    }
    const nights = Number(options && options.nights) || 0;
    const stayText = formatStayTotal(hotel.price, nights);
    if (modalPriceWrap && stayText) {
      const stayNote = document.createElement("span");
      stayNote.id = "modal-stay-total";
      stayNote.className = "stay-total-note";
      stayNote.textContent = stayText;
      modalPriceWrap.appendChild(stayNote);
    }

    const amenitiesEl = document.getElementById("modal-hotel-amenities");
    amenitiesEl.innerHTML = hotel.amenities
      .map((item) => `<span class="amenity-tag">${item}</span>`)
      .join("");

    syncModalSaveButton();
    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
  }

  function closeHotelModal() {
    const backdrop = document.getElementById("hotel-modal");
    if (!backdrop) return;
    backdrop.classList.remove("open");
    backdrop.setAttribute("aria-hidden", "true");
    activeModalHotelId = null;
  }

  function initShared(changeCallback) {
    onWishlistChange = changeCallback || null;
    updateWishlistBadges();

    const backdrop = document.getElementById("hotel-modal");
    const closeBtn = document.getElementById("modal-close-btn");
    const saveBtn = document.getElementById("modal-save-btn");

    if (closeBtn) {
      closeBtn.addEventListener("click", closeHotelModal);
    }
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeHotelModal();
      });
    }
    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        if (!activeModalHotelId) return;
        toggleHotel(activeModalHotelId);
        syncModalSaveButton();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeHotelModal();
    });
  }

  return {
    formatPKR,
    formatStayTotal,
    getWishlistIds,
    isSaved,
    toggleHotel,
    removeHotel,
    clearWishlist,
    updateWishlistBadges,
    showToast,
    openHotelModal,
    closeHotelModal,
    initShared
  };
})();
