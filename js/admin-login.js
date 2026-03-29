document.addEventListener("DOMContentLoaded", function () {
  const adminLoginForm = document.getElementById("adminLoginForm");
  const loginMessage = document.getElementById("loginMessage");

  function showMessage(message, type) {
    loginMessage.textContent = message;
    loginMessage.className = "booking-message " + type;
  }

  adminLoginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value.trim();

    if (!email || !password) {
      showMessage("Please fill all required fields.", "error");
      return;
    }

    auth.signInWithEmailAndPassword(email, password)
      .then(() => {
        showMessage("Login successful! Redirecting...", "success");

        setTimeout(() => {
          window.location.href = "admin-dashboard.html";
        }, 1000);
      })
      .catch((error) => {
        console.error("Login error:", error);
        showMessage("Invalid admin login. Please check email and password.", "error");
      });
  });
});