import {
  auth,
  db,
  collection,
  getDocs,
  doc,
  updateDoc,
  onAuthStateChanged,
  signOut
} from "./firebase-config.js";

const queueAdminList = document.getElementById("queueAdminList");
const logoutBtn = document.getElementById("logoutBtn");

function protectPage(user) {
  if (!user) {
    window.location.href = "admin-login.html";
  }
}

async function loadQueueAdmin() {
  if (!queueAdminList) return;

  queueAdminList.innerHTML = `<p>Loading queue...</p>`;

  try {
    const snapshot = await getDocs(collection(db, "bookings"));
    const bookings = [];

    snapshot.forEach((docSnap) => {
      const booking = docSnap.data();

      if (booking.status === "approved" || booking.status === "serving") {
        bookings.push({ id: docSnap.id, ...booking });
      }
    });

    bookings.sort((a, b) => (a.tokenNumber || 9999) - (b.tokenNumber || 9999));

    if (bookings.length === 0) {
      queueAdminList.innerHTML = `<p>No queue available.</p>`;
      return;
    }

    queueAdminList.innerHTML = bookings
      .map(
        (booking) => `
        <div class="queue-admin-card">
          <div>
            <h4>Token ${booking.tokenNumber || "-"}</h4>
            <p>${booking.customerName}</p>
            <p>${booking.serviceName}</p>
            <p>${booking.assignedTime || "-"}</p>
            <span class="status-badge ${booking.status}">${booking.status}</span>
          </div>
          <div class="queue-admin-actions">
            ${
              booking.status === "approved"
                ? `<button class="action-btn serving-btn" data-id="${booking.id}">Start Serving</button>`
                : ""
            }
            ${
              booking.status === "serving"
                ? `<button class="action-btn complete-btn" data-id="${booking.id}">Complete</button>`
                : ""
            }
          </div>
        </div>
      `
      )
      .join("");

    attachQueueEvents();
  } catch (error) {
    console.error("Queue admin load error:", error);
    queueAdminList.innerHTML = `<p>Error loading queue.</p>`;
  }
}

async function startServing(id) {
  try {
    const snapshot = await getDocs(collection(db, "bookings"));

    const updates = [];

    snapshot.forEach((docSnap) => {
      const booking = docSnap.data();

      if (booking.status === "serving") {
        updates.push(
          updateDoc(doc(db, "bookings", docSnap.id), {
            status: "approved"
          })
        );
      }
    });

    await Promise.all(updates);

    await updateDoc(doc(db, "bookings", id), {
      status: "serving"
    });

    loadQueueAdmin();
  } catch (error) {
    console.error("Start serving error:", error);
  }
}

async function completeBooking(id) {
  try {
    await updateDoc(doc(db, "bookings", id), {
      status: "completed"
    });

    loadQueueAdmin();
  } catch (error) {
    console.error("Complete booking error:", error);
  }
}

function attachQueueEvents() {
  document.querySelectorAll(".serving-btn").forEach((btn) => {
    btn.addEventListener("click", () => startServing(btn.dataset.id));
  });

  document.querySelectorAll(".complete-btn").forEach((btn) => {
    btn.addEventListener("click", () => completeBooking(btn.dataset.id));
  });
}

async function handleLogout() {
  try {
    await signOut(auth);
    window.location.href = "admin-login.html";
  } catch (error) {
    console.error("Logout error:", error);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  onAuthStateChanged(auth, (user) => {
    protectPage(user);
    if (user) {
      loadQueueAdmin();
    }
  });

  if (logoutBtn) {
    logoutBtn.addEventListener("click", handleLogout);
  }
});