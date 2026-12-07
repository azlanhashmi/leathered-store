const express = require("express");
const path = require("path");

const productsHandler = require("./api/products");
const ordersHandler = require("./api/orders");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/products", (req, res) => productsHandler(req, res));
app.post("/api/orders", (req, res) => ordersHandler(req, res));

app.listen(PORT, () => {
  console.log(`Leathered Express server running at http://localhost:${PORT}`);
});
