import { getStore } from "@netlify/blobs";
import { randomUUID } from "node:crypto";

const RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
const headers = {
  "Cache-Control": "no-store",
  "Content-Type": "application/json",
};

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

  const siteID =
    event.headers?.["x-nf-site-id"] || process.env.NETLIFY_SITE_ID;
  const token = process.env.NETLIFY_BLOBS_API_TOKEN;
  if (!siteID || !token) {
    const missingSettings = [
      !siteID && "Netlify site ID",
      !token && "NETLIFY_BLOBS_API_TOKEN",
    ].filter(Boolean);
    console.error(`Order storage is missing: ${missingSettings.join(", ")}.`);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        success: false,
        message: "Order storage is not configured. Check the Netlify environment settings.",
      }),
    };
  }

  const store = getStore({
    name: "business-platform-orders",
    siteID,
    token,
  });
  if (event.httpMethod === "GET") {
    const orders = await readOrders(store);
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
      headers,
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
      headers,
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
