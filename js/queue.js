document.addEventListener("DOMContentLoaded", function () {
  const queueList = document.getElementById("queueList");

  function renderQueue(docs) {
    if (docs.length === 0) {
      queueList.innerHTML = '<p class="empty-state">No active clients in the queue right now.</p>';
      return;
    }

    let html = "";

    docs.forEach((doc, index) => {
      const booking = doc.data();

      html += `
        <div class="queue-item">
          <div>
            <h3>#${index + 1} - ${booking.customerName || "Client"}</h3>
            <p>Service: ${booking.serviceName || "Not set"}</p>
            <p>Date: ${booking.bookingDate || "Not set"}</p>
          </div>
          <div>
            <span class="status-badge status-approved">Time: ${booking.queueTime || "Pending"}</span>
          </div>
        </div>
      `;
    });

    queueList.innerHTML = html;
  }

  db.collection("bookings").onSnapshot(
    function (snapshot) {
      const docs = [];

      snapshot.forEach((doc) => {
        const data = doc.data();

        if (
          data.status === "approved" &&
          data.queueTime &&
          data.queueTime.trim() !== "" &&
          data.completed !== true
        ) {
          docs.push(doc);
        }
      });

      docs.sort((a, b) => {
        const aTime = a.data().queueTime || "";
        const bTime = b.data().queueTime || "";
        return aTime.localeCompare(bTime);
      });

      renderQueue(docs);
    },
    function (error) {
      console.error("Error loading queue:", error);
      queueList.innerHTML = '<p class="empty-state">Failed to load live queue.</p>';
    }
  );
});