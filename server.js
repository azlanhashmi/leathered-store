const http = require("http");
const fs = require("fs");
const path = require("path");

const productsHandler = require("./api/products");
const ordersHandler = require("./api/orders");

const PORT = 3000;

const mimeTypes = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "application/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg"
};

const server = http.createServer((req, res) => {
  if (req.url.startsWith("/api/products") && req.method === "GET") {
    return productsHandler(req, res);
  }

  if (req.url.startsWith("/api/orders") && req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        req.body = JSON.parse(body || "{}");
      } catch {
        req.body = {};
      }
      ordersHandler(req, res);
    });
    return;
  }

  const safePath = req.url === "/" ? "/index.html" : req.url.split("?")[0];
  const filePath = path.join(__dirname, "public", safePath);
  const ext = path.extname(filePath);

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not Found");
      return;
    }
    res.writeHead(200, { "Content-Type": mimeTypes[ext] || "text/plain" });
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`Leathered store running at http://localhost:${PORT}`);
});
