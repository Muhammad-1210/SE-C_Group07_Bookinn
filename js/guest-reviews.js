/* ==========================================================================
   BookInn - Guest Reviews Page Logic (pages/guest-reviews.html)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const common = window.BookInnCommon;

  let currentHotelId = common.getActiveHotelId();
  let selectedRating = 0;

  function getRatingLabel(avg) {
    const n = Number(avg);
    if (n >= 4.5) return "Excellent";
    if (n >= 4.0) return "Very Good";
    if (n >= 3.0) return "Good";
    return "Fair";
  }

  function getInitials(name) {
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function renderReviewsPage() {
    const hotel = common.getHotelById(currentHotelId);
    const ratingInfo = common.getComputedHotelRating(hotel);
    document.getElementById("reviews-hotel-name").textContent = hotel.name + " — " + hotel.city;
    document.getElementById("overall-score-value").textContent = ratingInfo.average + " / 5";
    document.getElementById("overall-score-label").textContent = getRatingLabel(ratingInfo.average);
    document.getElementById("overall-score-count").textContent =
      "Based on " + ratingInfo.count + " guest reviews";

    const ratingFilter = document.getElementById("review-rating-filter").value;
    const sortBy = document.getElementById("review-sort").value;
    const query = document.getElementById("review-search").value.trim().toLowerCase();

    let reviews = common.getAllReviewsForHotel(currentHotelId).filter(function (rev) {
      let matchRating = true;
      if (ratingFilter === "5") matchRating = rev.rating === 5;
      else if (ratingFilter === "4") matchRating = rev.rating === 4;
      else if (ratingFilter === "3") matchRating = rev.rating <= 3;

      const matchQuery =
        !query ||
        rev.author.toLowerCase().indexOf(query) !== -1 ||
        rev.comment.toLowerCase().indexOf(query) !== -1;
      return matchRating && matchQuery;
    });

    if (sortBy === "highest") {
      reviews = reviews.slice().sort(function (a, b) { return b.rating - a.rating; });
    } else if (sortBy === "lowest") {
      reviews = reviews.slice().sort(function (a, b) { return a.rating - b.rating; });
    }

    const listEl = document.getElementById("reviews-list");
    listEl.innerHTML = "";

    if (reviews.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.innerHTML = '<p><strong>No guest reviews match your filter.</strong></p><button id="clear-review-filters" class="btn btn-outline btn-sm" type="button">Show All Reviews</button>';
      listEl.appendChild(empty);
      document.getElementById("clear-review-filters").addEventListener("click", function () {
        document.getElementById("review-rating-filter").value = "all";
        document.getElementById("review-sort").value = "newest";
        document.getElementById("review-search").value = "";
        renderReviewsPage();
      });
      return;
    }

    const helpfulVotes = common.safeReadJSON(common.STORAGE_KEYS.helpfulVotes, {});

    reviews.forEach(function (rev) {
      const card = document.createElement("article");
      card.className = "review-card";

      const avatar = document.createElement("div");
      avatar.className = "reviewer-avatar";
      avatar.style.backgroundColor = rev.avatarColor || "#112d4e";
      avatar.textContent = rev.initials || getInitials(rev.author);

      const body = document.createElement("div");
      body.className = "review-body";

      const meta = document.createElement("div");
      meta.className = "review-meta";
      const authorEl = document.createElement("div");
      const nameSpan = document.createElement("span");
      nameSpan.className = "reviewer-name";
      nameSpan.textContent = rev.author;
      const dateSpan = document.createElement("span");
      dateSpan.className = "review-date";
      dateSpan.textContent = " • " + rev.date;
      authorEl.appendChild(nameSpan);
      authorEl.appendChild(dateSpan);

      const starsWrap = document.createElement("div");
      starsWrap.innerHTML = common.renderStarsHTML(rev.rating);

      meta.appendChild(authorEl);
      meta.appendChild(starsWrap);

      const comment = document.createElement("p");
      comment.className = "review-text";
      comment.textContent = rev.comment;

      const actions = document.createElement("div");
      actions.className = "review-actions";

      const voted = Boolean(helpfulVotes[rev.id]);
      const helpfulBtn = document.createElement("button");
      helpfulBtn.type = "button";
      helpfulBtn.className = "helpful-btn" + (voted ? " voted" : "");
      helpfulBtn.textContent = "Helpful (" + ((rev.helpfulCount || 0) + (voted ? 1 : 0)) + ")";
      helpfulBtn.addEventListener("click", function () {
        const votes = common.safeReadJSON(common.STORAGE_KEYS.helpfulVotes, {});
        if (votes[rev.id]) {
          delete votes[rev.id];
        } else {
          votes[rev.id] = true;
        }
        common.safeWriteJSON(common.STORAGE_KEYS.helpfulVotes, votes);
        renderReviewsPage();
      });
      actions.appendChild(helpfulBtn);

      if (rev.isUserAdded) {
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "delete-review-btn";
        delBtn.textContent = "Delete Review";
        delBtn.addEventListener("click", function () {
          const userMap = common.safeReadJSON(common.STORAGE_KEYS.userReviews, {});
          const arr = Array.isArray(userMap[currentHotelId]) ? userMap[currentHotelId] : [];
          userMap[currentHotelId] = arr.filter(function (item) { return item.id !== rev.id; });
          common.safeWriteJSON(common.STORAGE_KEYS.userReviews, userMap);
          renderReviewsPage();
        });
        actions.appendChild(delBtn);
      }

      body.appendChild(meta);
      body.appendChild(comment);
      body.appendChild(actions);

      card.appendChild(avatar);
      card.appendChild(body);
      listEl.appendChild(card);
    });
  }

  // Modal & Form logic
  const modal = document.getElementById("review-modal");
  const starButtons = Array.prototype.slice.call(document.querySelectorAll(".star-pick-btn"));
  const commentInput = document.getElementById("reviewer-comment");

  function updateStarPicker(rating) {
    selectedRating = rating;
    starButtons.forEach(function (btn) {
      const val = Number(btn.getAttribute("data-rating"));
      btn.classList.toggle("active", val <= rating);
    });
  }

  function openModal() {
    document.getElementById("review-form").reset();
    document.getElementById("reviewer-name-error").textContent = "";
    document.getElementById("reviewer-rating-error").textContent = "";
    document.getElementById("reviewer-comment-error").textContent = "";
    document.getElementById("reviewer-name").classList.remove("invalid");
    commentInput.classList.remove("invalid");
    document.getElementById("comment-char-count").textContent = "(0 / 300)";
    updateStarPicker(0);
    modal.classList.add("open");
    document.getElementById("reviewer-name").focus();
  }

  function closeModal() {
    modal.classList.remove("open");
    document.getElementById("open-review-modal-btn").focus();
  }

  starButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      updateStarPicker(Number(btn.getAttribute("data-rating")));
      document.getElementById("reviewer-rating-error").textContent = "";
    });
  });

  commentInput.addEventListener("input", function () {
    document.getElementById("comment-char-count").textContent = "(" + commentInput.value.length + " / 300)";
  });

  document.getElementById("open-review-modal-btn").addEventListener("click", openModal);
  document.getElementById("close-review-modal-btn").addEventListener("click", closeModal);
  document.getElementById("cancel-review-modal-btn").addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal.classList.contains("open")) {
      closeModal();
    }
  });

  document.getElementById("review-form").addEventListener("submit", function (e) {
    e.preventDefault();
    const nameEl = document.getElementById("reviewer-name");
    const nameErr = document.getElementById("reviewer-name-error");
    const ratingErr = document.getElementById("reviewer-rating-error");
    const commentErr = document.getElementById("reviewer-comment-error");

    nameErr.textContent = "";
    ratingErr.textContent = "";
    commentErr.textContent = "";
    nameEl.classList.remove("invalid");
    commentInput.classList.remove("invalid");

    const author = nameEl.value.trim();
    const comment = commentInput.value.trim();
    let valid = true;

    if (author.length < 2) {
      nameErr.textContent = "Please enter your name (at least 2 characters).";
      nameEl.classList.add("invalid");
      valid = false;
    }

    if (selectedRating < 1 || selectedRating > 5) {
      ratingErr.textContent = "Please select a star rating from 1 to 5.";
      valid = false;
    }

    if (comment.length < 10) {
      commentErr.textContent = "Please write at least 10 characters for your review.";
      commentInput.classList.add("invalid");
      valid = false;
    }

    if (!valid) return;

    const now = new Date();
    const monthYear = now.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    const newReview = {
      id: "user-rev-" + Date.now(),
      author: author,
      initials: getInitials(author),
      avatarColor: "#112d4e",
      date: monthYear,
      rating: selectedRating,
      comment: comment,
      helpfulCount: 0,
      isUserAdded: true
    };

    const userMap = common.safeReadJSON(common.STORAGE_KEYS.userReviews, {});
    if (!Array.isArray(userMap[currentHotelId])) {
      userMap[currentHotelId] = [];
    }
    userMap[currentHotelId].unshift(newReview);
    common.safeWriteJSON(common.STORAGE_KEYS.userReviews, userMap);

    closeModal();
    const banner = document.getElementById("review-status-banner");
    banner.textContent = "Thank you, " + author + "! Your review has been published and saved.";
    banner.style.display = "block";
    renderReviewsPage();
  });

  document.getElementById("review-rating-filter").addEventListener("change", renderReviewsPage);
  document.getElementById("review-sort").addEventListener("change", renderReviewsPage);
  document.getElementById("review-search").addEventListener("input", renderReviewsPage);

  common.initHeaderAndSwitcher(function (newHotelId) {
    currentHotelId = newHotelId;
    document.getElementById("review-status-banner").style.display = "none";
    renderReviewsPage();
  });

  renderReviewsPage();
});
