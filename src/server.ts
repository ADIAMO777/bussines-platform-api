
import express from "express";
import { randomUUID } from "node:crypto";

const app = express();
const RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
const startedAt = Date.now();
let orders: Array<{
  id: string;
  productId: string;
  quantity: number;
  createdAt: string;
}> = [];

app.use(express.json());
app.use(express.static("public"));

app.get("/api/health", (req, res) => {
  pruneOrders();
  return res.status(200).json({
    success: true,
    message: "Business Platform API is running",
    uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
    orderCount: orders.length,
  });
});

app.post("/api/orders", (req, res) => {
  pruneOrders();
  const { productId, quantity } = req.body ?? {};
  const normalizedProductId =
    typeof productId === "string" ? productId.trim() : "";

  if (!normalizedProductId || !Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID or quantity",
    });
  }

  const order = {
    id: randomUUID(),
    productId: normalizedProductId,
    quantity,
    createdAt: new Date().toISOString(),
  };
  orders.unshift(order);

  return res.status(201).json({
    success: true,
    message: "Order request accepted",
    order,
  });
});

app.get("/api/orders", (req, res) => {
  pruneOrders();
  return res.status(200).json({
    success: true,
    orders,
  });
});

function pruneOrders() {
  const cutoff = Date.now() - RETENTION_MS;
  orders = orders.filter((order) => Date.parse(order.createdAt) >= cutoff);
}

app.listen(4000, () => {
  console.log("Server running on http://localhost:4000");
});