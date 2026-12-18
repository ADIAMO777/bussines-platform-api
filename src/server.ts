
import express from "express";

const app = express();

app.use(express.json());
app.use(express.static("public"));

app.get("/api/health", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Business Platform API is running",
  });
});

app.post("/api/orders", (req, res) => {
  const { productId, quantity } = req.body;

  if (!productId || !Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID or quantity",
    });
  }

  return res.status(201).json({
    success: true,
    message: "Order request accepted",
    order: {
      productId,
      quantity,
    },
  });
});

app.listen(4000, () => {
  console.log("Server running on http://localhost:4000");
});