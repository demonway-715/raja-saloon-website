import {
  auth,
  db,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  onAuthStateChanged,
  signOut
} from "./firebase-config.js";

const serviceForm = document.getElementById("serviceForm");
const servicesList = document.getElementById("servicesList");
const logoutBtn = document.getElementById("logoutBtn");

function protectPage(user) {
  if (!user) {
    window.location.href = "admin-login.html";
  }
}

async function loadServices() {
  if (!servicesList) return;

  servicesList.innerHTML = `<p>Loading services...</p>`;

  try {
    const snapshot = await getDocs(collection(db, "services"));
    const services = [];

    snapshot.forEach((docSnap) => {
      services.push({ id: docSnap.id, ...docSnap.data() });
    });

    services.sort((a, b) => a.name.localeCompare(b.name));

    if (services.length === 0) {
      servicesList.innerHTML = `<p>No services found.</p>`;
      return;
    }

    servicesList.innerHTML = services
      .map(
        (service) => `
        <div class="service-admin-card">
          <div>
            <h4>${service.name}</h4>
            <p>Price: ${service.price}</p>
            <p>Duration: ${service.duration}</p>
            <p>Status: ${service.active ? "Active" : "Inactive"}</p>
          </div>
          <div class="service-admin-actions">
            <button class="action-btn toggle-btn" data-id="${service.id}" data-active="${service.active}">
              ${service.active ? "Disable" : "Enable"}
            </button>
            <button class="action-btn delete-btn" data-id="${service.id}">Delete</button>
          </div>
        </div>
      `
      )
      .join("");

    attachServiceEvents();
  } catch (error) {
    console.error("Load services error:", error);
    servicesList.innerHTML = `<p>Error loading services.</p>`;
  }
}

async function addService(event) {
  event.preventDefault();

  const name = document.getElementById("serviceName")?.value.trim();
  const price = document.getElementById("servicePrice")?.value.trim();
  const duration = document.getElementById("serviceDuration")?.value.trim();

  if (!name || !price || !duration) return;

  try {
    await addDoc(collection(db, "services"), {
      name,
      price,
      duration,
      active: true
    });

    serviceForm.reset();
    loadServices();
  } catch (error) {
    console.error("Add service error:", error);
  }
}

async function toggleService(id, currentState) {
  try {
    await updateDoc(doc(db, "services", id), {
      active: currentState !== "true"
    });

    loadServices();
  } catch (error) {
    console.error("Toggle service error:", error);
  }
}

async function removeService(id) {
  const confirmDelete = confirm("Delete this service?");
  if (!confirmDelete) return;

  try {
    await deleteDoc(doc(db, "services", id));
    loadServices();
  } catch (error) {
    console.error("Delete service error:", error);
  }
}

function attachServiceEvents() {
  document.querySelectorAll(".toggle-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleService(btn.dataset.id, btn.dataset.active);
    });
  });

  document.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      removeService(btn.dataset.id);
    });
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
      loadServices();
    }
  });

  if (serviceForm) {
    serviceForm.addEventListener("submit", addService);
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", handleLogout);
  }
});