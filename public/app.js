const healthMessage = document.querySelector("#health-message");
const healthBadge = document.querySelector("#health-badge");
const orderForm = document.querySelector("#order-form");
const submitButton = document.querySelector("#submit-button");
const orderFeedback = document.querySelector("#order-feedback");
const orderHistory = document.querySelector("#order-history");
const refreshButton = document.querySelector("#refresh-button");
const splashScreen = document.querySelector("#splash-screen");
const ORDER_REFRESH_INTERVAL_MS = 30_000;
let isLoadingOrders = false;

window.setTimeout(() => {
  splashScreen.classList.add("is-hidden");
}, 2500);

async function checkApiHealth() {
  try {
    const response = await fetch("/api/health");
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Health check failed.");
    }

    healthMessage.textContent = result.message;
    healthBadge.textContent = "ONLINE";
    healthBadge.className = "health-badge online";
  } catch {
    healthMessage.textContent = "Unable to connect to the API.";
    healthBadge.textContent = "OFFLINE";
    healthBadge.className = "health-badge offline";
  }
}

async function loadOrders() {
  if (isLoadingOrders) {
    return;
  }

  isLoadingOrders = true;
  refreshButton.disabled = true;
  try {
    const response = await fetch("/api/orders");
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "Order history could not be loaded.");
    }
    renderOrders(result.orders);
  } catch (error) {
    orderHistory.innerHTML = `<p class="empty-state error">${error instanceof Error ? error.message : "Order history could not be loaded."}</p>`;
  } finally {
    isLoadingOrders = false;
    refreshButton.disabled = false;
  }
}

function renderOrders(orders) {
  if (!orders.length) {
    orderHistory.innerHTML = '<p class="empty-state">No orders in the last 30 days.</p>';
    return;
  }

  orderHistory.innerHTML = `
    <div class="order-table" role="table" aria-label="Recent orders">
      ${orders.map((order) => `
        <div class="order-row" role="row">
          <div role="cell">
            <strong>${escapeHtml(order.productId)}</strong>
            <span>${escapeHtml(order.id.slice(0, 8).toUpperCase())}</span>
          </div>
          <div role="cell">
            <strong>×${order.quantity}</strong>
            <span>${formatDate(order.createdAt)}</span>
          </div>
        </div>
      `).join("")}
    </div>
  `;
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = String(value);
  return element.innerHTML;
}

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

orderForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  orderFeedback.textContent = "";
  orderFeedback.className = "feedback";
  submitButton.disabled = true;
  submitButton.querySelector("span").textContent = "Submitting…";

  const formData = new FormData(orderForm);
  const order = {
    productId: formData.get("productId").trim(),
    quantity: Number(formData.get("quantity")),
  };

  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order),
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "The order could not be submitted.");
    }

    orderFeedback.textContent = `${result.message}: ${order.productId} × ${order.quantity}`;
    orderFeedback.className = "feedback success";
    await loadOrders();
  } catch (error) {
    orderFeedback.textContent =
      error instanceof Error ? error.message : "The order could not be submitted.";
    orderFeedback.className = "feedback error";
  } finally {
    submitButton.disabled = false;
    submitButton.querySelector("span").textContent = "Submit order";
  }
});

checkApiHealth();
refreshButton.addEventListener("click", loadOrders);
window.setInterval(() => {
  if (!document.hidden) {
    void loadOrders();
  }
}, ORDER_REFRESH_INTERVAL_MS);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    void loadOrders();
  }
});
loadOrders();
