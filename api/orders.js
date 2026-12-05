module.exports = (req, res) => {
  res.setHeader("Content-Type", "application/json");

  if (req.method !== "POST") {
    res.statusCode = 405;
    return res.end(JSON.stringify({ error: "Method not allowed" }));
  }

  const { customer, items } = req.body || {};

  if (
    !customer ||
    !customer.name ||
    !customer.phone ||
    !customer.address ||
    !customer.city ||
    !Array.isArray(items) ||
    items.length === 0
  ) {
    res.statusCode = 400;
    return res.end(
      JSON.stringify({ error: "Please complete all shipping fields and add at least one item." })
    );
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = subtotal >= 10000 ? 0 : 250;
  const total = subtotal + shipping;
  const orderId = "LTR-" + Math.floor(100000 + Math.random() * 900000);

  // Logs the full order to your Vercel Dashboard -> Logs tab
  console.log("NEW ORDER RECEIVED:", JSON.stringify({
    orderId,
    customer,
    items,
    total
  }));

  res.statusCode = 201;
  res.end(
    JSON.stringify({
      success: true,
      orderId,
      customerName: customer.name,
      city: customer.city,
      paymentMethod: customer.paymentMethod || "Cash on Delivery",
      subtotal,
      shipping,
      total
    })
  );
};
