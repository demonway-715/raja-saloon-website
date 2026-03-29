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

const bookingsTableBody = document.getElementById("bookingsTableBody");
const logoutBtn = document.getElementById("logoutBtn");

function protectPage(user) {
  if (!user) {
    window.location.href = "admin-login.html";
  }
}

async function loadBookings() {
  if (!bookingsTableBody) return;

  bookingsTableBody.innerHTML = `<tr><td colspan="8">Loading bookings...</td></tr>`;

  try {
    const snapshot = await getDocs(collection(db, "bookings"));
    const bookings = [];

    snapshot.forEach((docSnap) => {
      bookings.push({ id: docSnap.id, ...docSnap.data() });
    });

    bookings.sort((a, b) => {
      const timeA = a.createdAt?.seconds || 0;
      const timeB = b.createdAt?.seconds || 0;
      return timeB - timeA;
    });

    if (bookings.length === 0) {
      bookingsTableBody.innerHTML = `<tr><td colspan="8">No bookings found.</td></tr>`;
      return;
    }

    bookingsTableBody.innerHTML = bookings
      .map(
        (booking) => `
        <tr>
          <td>${booking.customerName || "-"}</td>
          <td>${booking.phone || "-"}</td>
          <td>${booking.serviceName || "-"}</td>
          <td>${booking.preferredDate || "-"}</td>
          <td>${booking.preferredTime || "-"}</td>
          <td><span class="status-badge ${booking.status}">${booking.status}</span></td>
          <td>${booking.tokenNumber || "-"}</td>
          <td>
            ${
              booking.status === "pending"
                ? `
                  <button class="action-btn approve-btn" data-id="${booking.id}">Approve</button>
                  <button class="action-btn reject-btn" data-id="${booking.id}">Reject</button>
                `
                : ""
            }
            ${
              booking.status === "approved"
                ? `
                  <button class="action-btn serving-btn" data-id="${booking.id}">Start</button>
                `
                : ""
            }
            ${
              booking.status === "serving"
                ? `
                  <button class="action-btn complete-btn" data-id="${booking.id}">Complete</button>
                `
                : ""
            }
          </td>
        </tr>
      `
      )
      .join("");

    attachActionEvents();
  } catch (error) {
    console.error("Load bookings error:", error);
    bookingsTableBody.innerHTML = `<tr><td colspan="8">Error loading bookings.</td></tr>`;
  }
}

async function approveBooking(id) {
  const tokenNumber = prompt("Enter token number:");
  const assignedTime = prompt("Enter assigned time (example: 4:30 PM):");

  if (!tokenNumber || !assignedTime) return;

  try {
    await updateDoc(doc(db, "bookings", id), {
      status: "approved",
      tokenNumber: Number(tokenNumber),
      assignedTime
    });

    loadBookings();
  } catch (error) {
    console.error("Approve booking error:", error);
  }
}

async function rejectBooking(id) {
  try {
    await updateDoc(doc(db, "bookings", id), {
      status: "rejected"
    });

    loadBookings();
  } catch (error) {
    console.error("Reject booking error:", error);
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

    loadBookings();
  } catch (error) {
    console.error("Start serving error:", error);
  }
}

async function completeBooking(id) {
  try {
    await updateDoc(doc(db, "bookings", id), {
      status: "completed"
    });

    loadBookings();
  } catch (error) {
    console.error("Complete booking error:", error);
  }
}

function attachActionEvents() {
  document.querySelectorAll(".approve-btn").forEach((btn) => {
    btn.addEventListener("click", () => approveBooking(btn.dataset.id));
  });

  document.querySelectorAll(".reject-btn").forEach((btn) => {
    btn.addEventListener("click", () => rejectBooking(btn.dataset.id));
  });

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
      loadBookings();
    }
  });

  if (logoutBtn) {
    logoutBtn.addEventListener("click", handleLogout);
  }
});