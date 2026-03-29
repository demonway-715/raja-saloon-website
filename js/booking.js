document.addEventListener("DOMContentLoaded", function () {
  const bookingForm = document.getElementById("bookingForm");
  const serviceSelect = document.getElementById("serviceSelect");
  const bookingMessage = document.getElementById("bookingMessage");

  const customerName = document.getElementById("customerName");
  const customerPhone = document.getElementById("customerPhone");
  const bookingDate = document.getElementById("bookingDate");
  const customerNote = document.getElementById("customerNote");

  function showMessage(message, type) {
    bookingMessage.textContent = message;
    bookingMessage.className = "booking-message " + type;
  }

  function loadServices() {
    serviceSelect.innerHTML = '<option value="">Select a service</option>';

    db.collection("services")
      .where("active", "==", true)
      .get()
      .then((snapshot) => {
        snapshot.forEach((doc) => {
          const service = doc.data();

          const option = document.createElement("option");
          option.value = service.name;
          option.textContent = service.name + " - ₹" + service.price;
          serviceSelect.appendChild(option);
        });
      })
      .catch((error) => {
        console.error("Error loading services:", error);
        showMessage("Failed to load services.", "error");
      });
  }

  bookingForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = customerName.value.trim();
    const phone = customerPhone.value.trim();
    const service = serviceSelect.value;
    const date = bookingDate.value;
    const note = customerNote.value.trim();

    if (!name || !phone || !service || !date) {
      showMessage("Please fill all required fields.", "error");
      return;
    }

    db.collection("bookings")
      .add({
        customerName: name,
        customerPhone: phone,
        serviceName: service,
        bookingDate: date,
        note: note,
        status: "pending",
        queueTime: "",
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      })
      .then(() => {
        showMessage("Booking request submitted successfully!", "success");
        bookingForm.reset();
      })
      .catch((error) => {
        console.error("Error adding booking:", error);
        showMessage("Failed to submit booking. Please try again.", "error");
      });
  });

  loadServices();
});