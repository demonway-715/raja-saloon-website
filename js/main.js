document.addEventListener("DOMContentLoaded", function () {
  const mobileToggle = document.getElementById("mobileToggle");
  const navLinks = document.getElementById("navLinks");

  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener("click", function () {
      navLinks.classList.toggle("show");
    });
  }

  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  const navItems = document.querySelectorAll("[data-nav]");

  navItems.forEach((item) => {
    if (item.getAttribute("data-nav") === currentPage) {
      item.classList.add("active");
    }
  });

  const yearElements = document.querySelectorAll(".current-year");
  yearElements.forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
});