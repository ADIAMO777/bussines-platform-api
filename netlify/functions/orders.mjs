export const handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: { Allow: "POST", "Content-Type": "application/json" },
      body: JSON.stringify({
        success: false,
        message: "Method not allowed",
      }),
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

  const productId = body && typeof body === "object" ? body.productId : undefined;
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

  return {
    statusCode: 201,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      success: true,
      message: "Order request accepted",
      order: {
        productId,
        quantity,
      },
    }),
  };
};
