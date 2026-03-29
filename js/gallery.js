document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("gallerySearch");
  const cards = document.querySelectorAll(".gallery-card");
  const noResults = document.getElementById("noGalleryResults");

  const modal = document.getElementById("imageModal");
  const modalImage = document.getElementById("modalImage");
  const modalTitle = document.getElementById("modalTitle");
  const closeModal = document.getElementById("closeModal");

  // Search filter
  searchInput.addEventListener("input", () => {
    const searchValue = searchInput.value.trim().toLowerCase();
    let visibleCount = 0;

    cards.forEach((card) => {
      const title = (card.dataset.title + " " + card.dataset.name).toLowerCase();

      if (title.includes(searchValue) || searchValue === "") {
        card.style.display = "block";
        visibleCount++;
      } else {
        card.style.display = "none";
      }
    });

    noResults.style.display = visibleCount === 0 ? "block" : "none";
  });

  // Open modal on card click
  cards.forEach((card) => {
    card.addEventListener("click", () => {
      const img = card.querySelector("img");
      const title = card.dataset.title || img.alt;

      modalImage.src = img.src;
      modalImage.alt = img.alt;
      modalTitle.textContent = title;

      modal.classList.add("show");
    });
  });

  // Close modal button
  closeModal.addEventListener("click", () => {
    modal.classList.remove("show");
  });

  // Close modal on outside click
  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.classList.remove("show");
    }
  });
});