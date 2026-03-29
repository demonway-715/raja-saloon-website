document.addEventListener("DOMContentLoaded", function () {
  const adminBookingList = document.getElementById("adminBookingList");
  const logoutBtn = document.getElementById("logoutBtn");

  // Protect page
  auth.onAuthStateChanged((user) => {
    if (!user) {
      window.location.href = "admin-login.html";
      return;
    }

    loadBookings();
  });

  // Logout
  if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
      auth.signOut()
        .then(() => {
          window.location.href = "admin-login.html";
        })
        .catch((error) => {
          console.error("Logout error:", error);
          alert("Logout failed. Please try again.");
        });
    });
  }

  function loadBookings() {
    db.collection("bookings").onSnapshot(
      (snapshot) => {
        if (snapshot.empty) {
          adminBookingList.innerHTML = '<p class="empty-state">No bookings found yet.</p>';
          return;
        }

        let html = "";

        snapshot.forEach((doc) => {
          const booking = doc.data();
          const bookingId = doc.id;

          const customerName = booking.customerName || "No name";
          const phone = booking.customerPhone || "No phone"; // FIXED
          const serviceName = booking.serviceName || "No service";
          const bookingDate = booking.bookingDate || "No date";
          const bookingTime = booking.bookingTime || "No preferred time";
          const note = booking.note || "No note";
          const status = booking.status || "pending";
          const queueTime = booking.queueTime || "";
          const completed = booking.completed || false;

          let statusClass = "status-pending";
          if (status === "approved") statusClass = "status-approved";
          if (status === "rejected") statusClass = "status-rejected";
          if (completed) statusClass = "status-completed";

          let statusText = status.toUpperCase();
          if (completed) statusText = "COMPLETED";

          html += `
            <div class="admin-booking-card">
              <div class="admin-booking-header">
                <h3>${customerName}</h3>
                <span class="status-badge ${statusClass}">${statusText}</span>
              </div>

              <div class="admin-booking-details">
                <p><strong>Phone:</strong> ${phone}</p>
                <p><strong>Service:</strong> ${serviceName}</p>
                <p><strong>Date:</strong> ${bookingDate}</p>
                <p><strong>Preferred Time:</strong> ${bookingTime}</p>
                <p><strong>Queue Time:</strong> ${queueTime || "Not assigned"}</p>
                <p><strong>Note:</strong> ${note}</p>
              </div>

              <div class="admin-booking-actions">
                <input
                  type="text"
                  id="queue-time-${bookingId}"
                  class="queue-time-input"
                  placeholder="Set queue time (ex: 4:30 PM)"
                  value="${queueTime}"
                />

                <div class="action-buttons">
                  <button class="btn btn-primary approve-btn" data-id="${bookingId}">
                    Approve
                  </button>

                  <button class="btn btn-outline save-time-btn" data-id="${bookingId}">
                    Save Time
                  </button>

                  <button class="btn btn-success complete-btn" data-id="${bookingId}">
                    Complete
                  </button>

                  <button class="btn btn-danger reject-btn" data-id="${bookingId}">
                    Reject
                  </button>

                  <button class="btn btn-delete delete-btn" data-id="${bookingId}">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          `;
        });

        adminBookingList.innerHTML = html;
        attachActionEvents();
      },
      (error) => {
        console.error("Error loading bookings:", error);
        adminBookingList.innerHTML = '<p class="empty-state">Failed to load bookings.</p>';
      }
    );
  }

  function attachActionEvents() {
    const approveButtons = document.querySelectorAll(".approve-btn");
    const rejectButtons = document.querySelectorAll(".reject-btn");
    const saveTimeButtons = document.querySelectorAll(".save-time-btn");
    const completeButtons = document.querySelectorAll(".complete-btn");
    const deleteButtons = document.querySelectorAll(".delete-btn");

    approveButtons.forEach((button) => {
      button.addEventListener("click", function () {
        const bookingId = this.getAttribute("data-id");
        const queueTimeInput = document.getElementById(`queue-time-${bookingId}`);
        const queueTimeValue = queueTimeInput.value.trim();

        if (!queueTimeValue) {
          alert("Please enter queue time before approving.");
          return;
        }

        db.collection("bookings")
          .doc(bookingId)
          .update({
            status: "approved",
            queueTime: queueTimeValue,
            completed: false
          })
          .then(() => {
            alert("Booking approved and added to queue!");
          })
          .catch((error) => {
            console.error("Approve error:", error);
            alert("Failed to approve booking.");
          });
      });
    });

    saveTimeButtons.forEach((button) => {
      button.addEventListener("click", function () {
        const bookingId = this.getAttribute("data-id");
        const queueTimeInput = document.getElementById(`queue-time-${bookingId}`);
        const queueTimeValue = queueTimeInput.value.trim();

        if (!queueTimeValue) {
          alert("Please enter a queue time.");
          return;
        }

        db.collection("bookings")
          .doc(bookingId)
          .update({
            queueTime: queueTimeValue
          })
          .then(() => {
            alert("Queue time updated!");
          })
          .catch((error) => {
            console.error("Save time error:", error);
            alert("Failed to save queue time.");
          });
      });
    });

    completeButtons.forEach((button) => {
      button.addEventListener("click", function () {
        const bookingId = this.getAttribute("data-id");

        db.collection("bookings")
          .doc(bookingId)
          .update({
            completed: true,
            status: "completed"
          })
          .then(() => {
            alert("Client marked as completed and removed from active queue!");
          })
          .catch((error) => {
            console.error("Complete error:", error);
            alert("Failed to mark as completed.");
          });
      });
    });

    rejectButtons.forEach((button) => {
      button.addEventListener("click", function () {
        const bookingId = this.getAttribute("data-id");

        db.collection("bookings")
          .doc(bookingId)
          .update({
            status: "rejected",
            completed: false
          })
          .then(() => {
            alert("Booking rejected.");
          })
          .catch((error) => {
            console.error("Reject error:", error);
            alert("Failed to reject booking.");
          });
      });
    });

    deleteButtons.forEach((button) => {
      button.addEventListener("click", function () {
        const bookingId = this.getAttribute("data-id");

        const confirmDelete = confirm("Are you sure you want to permanently delete this booking?");
        if (!confirmDelete) return;

        db.collection("bookings")
          .doc(bookingId)
          .delete()
          .then(() => {
            alert("Booking deleted permanently.");
          })
          .catch((error) => {
            console.error("Delete error:", error);
            alert("Failed to delete booking.");
          });
      });
    });
  }
});