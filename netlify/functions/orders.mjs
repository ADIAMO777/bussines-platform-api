import { connectLambda, getStore } from "@netlify/blobs";
import { randomUUID } from "node:crypto";

const RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
const headers = { "Content-Type": "application/json" };

async function readOrders(store) {
  const stored = await store.get("orders", { type: "json" });
  const cutoff = Date.now() - RETENTION_MS;
  const orders = Array.isArray(stored)
    ? stored.filter((order) => Date.parse(order.createdAt) >= cutoff)
    : [];
  return orders;
}

export const handler = async (event) => {
  if (!["GET", "POST"].includes(event.httpMethod)) {
    return {
      statusCode: 405,
      headers: { Allow: "GET, POST", ...headers },
      body: JSON.stringify({
        success: false,
        message: "Method not allowed",
      }),
    };
  }

  connectLambda(event);
  const store = getStore("business-platform-orders");
  if (event.httpMethod === "GET") {
    const orders = await readOrders(store);
    await store.setJSON("orders", orders);
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, orders }),
    };
  }

  let body;
  try {
    body = JSON.parse(event.body || "");
  } catch {
    return {
      statusCode: 400,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        success: false,
        message: "Invalid JSON body",
      }),
    };
  }

  const productId =
    body && typeof body === "object" && typeof body.productId === "string"
      ? body.productId.trim()
      : "";
  const quantity = body && typeof body === "object" ? body.quantity : undefined;

  if (!productId || !Number.isInteger(quantity) || quantity <= 0) {
    return {
      statusCode: 400,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        success: false,
        message: "Invalid product ID or quantity",
      }),
    };
  }

  const orders = await readOrders(store);
  const order = {
    id: randomUUID(),
    productId,
    quantity,
    createdAt: new Date().toISOString(),
  };
  const updatedOrders = [order, ...orders];
  await store.setJSON("orders", updatedOrders);

  return {
    statusCode: 201,
    headers,
    body: JSON.stringify({
      success: true,
      message: "Order request accepted",
      order,
    }),
  };
};
