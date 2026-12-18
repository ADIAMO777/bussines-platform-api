const healthMessage = document.querySelector("#health-message");
const healthBadge = document.querySelector("#health-badge");
const orderForm = document.querySelector("#order-form");
const submitButton = document.querySelector("#submit-button");
const orderFeedback = document.querySelector("#order-feedback");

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
