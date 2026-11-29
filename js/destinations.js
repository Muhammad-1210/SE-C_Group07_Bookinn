/**
 * BookInn — Destinations Page Logic (Screen 2)
 */
document.addEventListener("DOMContentLoaded", () => {
  const destinations = window.BOOKINN_DATA.destinations;
  const hotels = window.BOOKINN_DATA.hotels;
  const searchInput = document.getElementById("destination-search-input");
  const grid = document.getElementById("destinations-grid");

  function getHotelCount(city) {
    return hotels.filter((h) => h.city.toLowerCase() === city.toLowerCase()).length;
  }

  function renderDestinations(query = "") {
    const normalized = query.trim().toLowerCase();
    const filtered = destinations.filter(
      (dest) =>
        dest.name.toLowerCase().includes(normalized) ||
        dest.tagline.toLowerCase().includes(normalized)
    );

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state-card" style="grid-column: 1 / -1; margin-top: 8px;">
          <h3 class="empty-state-title">No destinations match "${query}"</h3>
          <p class="empty-state-desc">Try searching for Islamabad, Murree, Hunza, or Skardu.</p>
          <button type="button" class="btn btn-primary" id="clear-dest-search">Show All Destinations</button>
        </div>
      `;
      const clearBtn = document.getElementById("clear-dest-search");
      if (clearBtn) {
        clearBtn.addEventListener("click", () => {
          searchInput.value = "";
          renderDestinations("");
        });
      }
      return;
    }

    grid.innerHTML = filtered
      .map((dest) => {
        const count = getHotelCount(dest.name);
        return `
          <article class="destination-card">
            <div class="destination-media">
              <img src="${dest.image}" alt="${dest.name}" loading="lazy" />
            </div>
            <div class="destination-body">
              <div class="destination-title-row">
                <h2 class="destination-name">${dest.name}</h2>
                <span class="destination-count">${count} ${count === 1 ? "Hotel" : "Hotels"}</span>
              </div>
              <p class="destination-desc">${dest.tagline}</p>
              <a
                href="hotels.html?destination=${encodeURIComponent(dest.name)}"
                class="btn btn-primary"
              >
                Explore Hotels
              </a>
            </div>
          </article>
        `;
      })
      .join("");
  }

  searchInput.addEventListener("input", () => {
    renderDestinations(searchInput.value);
  });

  window.BookInnUI.initShared();
  renderDestinations();
});
