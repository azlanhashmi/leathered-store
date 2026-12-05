const WEB3FORMS_KEY = "7e74d282-7d55-406a-b584-8de6fae6e7e7";

let allProducts = [];
let cart = [];

const productGrid = document.getElementById("product-grid");
const cartCountEl = document.getElementById("cart-count");
const cartItemsEl = document.getElementById("cart-items");
const cartSubtotalEl = document.getElementById("cart-subtotal");
const cartDrawer = document.getElementById("cart-drawer");
const productModal = document.getElementById("product-modal");
const checkoutModal = document.getElementById("checkout-modal");
const toastEl = document.getElementById("toast");

const formatPKR = (num) => `PKR ${num.toLocaleString("en-PK")}`;

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove("hidden");
  setTimeout(() => toastEl.classList.add("hidden"), 2200);
}

async function loadProducts() {
  try {
    const res = await fetch("/api/products");
    const data = await res.json();
    allProducts = data.products;
    renderProducts(allProducts);
  } catch (err) {
    productGrid.innerHTML = "<p>Could not load products. Please refresh.</p>";
  }
}

function renderProducts(list) {
  productGrid.innerHTML = list
    .map(
      (p) => `
      <article class="product-card">
        <div class="product-img-wrap" onclick="openQuickView(${p.id})">
          <img src="${p.image}" alt="${p.name}" />
          <span class="badge">${p.badge}</span>
        </div>
        <div class="product-info">
          <span class="product-cat">${p.category}</span>
          <h3 onclick="openQuickView(${p.id})">${p.name}</h3>
          <p class="product-desc">${p.description}</p>
          <div class="product-bottom">
            <span class="price">${formatPKR(p.price)}</span>
            <div class="card-actions">
              <button class="btn btn-outline btn-sm" onclick="openQuickView(${p.id})">Details</button>
              <button class="btn btn-primary btn-sm" onclick="addToCart(${p.id})">Add</button>
            </div>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelector(".filter-btn.active").classList.remove("active");
    btn.classList.add("active");
    const cat = btn.dataset.category;
    const filtered = cat === "All" ? allProducts : allProducts.filter((p) => p.category === cat);
    renderProducts(filtered);
  });
});

window.openQuickView = function (id) {
  const p = allProducts.find((item) => item.id === id);
  if (!p) return;
  document.getElementById("modal-body").innerHTML = `
    <div class="modal-grid">
      <img src="${p.image}" alt="${p.name}" />
      <div>
        <span class="eyebrow">${p.category}</span>
        <h2 style="margin-bottom:0.4rem;">${p.name}</h2>
        <p class="price" style="font-size:1.25rem;margin-bottom:0.8rem;">${formatPKR(p.price)}</p>
        <p style="color:var(--muted);font-size:0.92rem;">${p.description}</p>
        <ul class="spec-list">
          <li><strong>Leather:</strong> ${p.leather}</li>
          <li><strong>Capacity:</strong> ${p.slots}</li>
          <li><strong>Dimensions:</strong> ${p.dimensions}</li>
        </ul>
        <button class="btn btn-primary full-width" onclick="addToCart(${p.id}); closeModal();">Add to Bag</button>
      </div>
    </div>
  `;
  productModal.classList.remove("hidden");
};

function closeModal() {
  productModal.classList.add("hidden");
}

document.getElementById("close-modal-btn").addEventListener("click", closeModal);
document.getElementById("close-modal-backdrop").addEventListener("click", closeModal);

window.addToCart = function (id) {
  const product = allProducts.find((p) => p.id === id);
  if (!product) return;
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  updateCartUI();
  showToast(`${product.name} added to bag`);
};

window.changeQty = function (id, delta) {
  const item = cart.find((c) => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((c) => c.id !== id);
  }
  updateCartUI();
};

function updateCartUI() {
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCountEl.textContent = totalCount;
  cartSubtotalEl.textContent = formatPKR(subtotal);

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<p style="color:var(--muted);padding:1rem 0;">Your bag is currently empty.</p>`;
    return;
  }

  cartItemsEl.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" />
        <div class="cart-item-info">
          <strong>${item.name}</strong>
          <div style="color:var(--gold);font-size:0.88rem;">${formatPKR(item.price)}</div>
          <div class="qty-controls">
            <button class="qty-btn" onclick="changeQty(${item.id}, -1)">-</button>
            <span>${item.qty}</span>
            <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
          </div>
        </div>
      </div>
    `
    )
    .join("");
}

document.getElementById("open-cart-btn").addEventListener("click", () => {
  updateCartUI();
  cartDrawer.classList.remove("hidden");
});
document.getElementById("close-cart-btn").addEventListener("click", () => cartDrawer.classList.add("hidden"));
document.getElementById("close-cart-overlay").addEventListener("click", () => cartDrawer.classList.add("hidden"));

document.getElementById("checkout-btn").addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("Add a wallet to your bag first");
    return;
  }
  cartDrawer.classList.add("hidden");
  document.getElementById("checkout-form-wrap").classList.remove("hidden");
  document.getElementById("order-success").classList.add("hidden");
  checkoutModal.classList.remove("hidden");
});

function closeCheckout() {
  checkoutModal.classList.add("hidden");
}
document.getElementById("close-checkout-btn").addEventListener("click", closeCheckout);
document.getElementById("close-checkout-backdrop").addEventListener("click", closeCheckout);

document.getElementById("checkout-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const errorEl = document.getElementById("checkout-error");
  errorEl.textContent = "";

  const customer = {
    name: document.getElementById("cust-name").value.trim(),
    phone: document.getElementById("cust-phone").value.trim(),
    address: document.getElementById("cust-address").value.trim(),
    city: document.getElementById("cust-city").value.trim(),
    paymentMethod: document.getElementById("cust-payment").value
  };

  const items = cart.map((c) => ({ id: c.id, name: c.name, price: c.price, qty: c.qty }));

  try {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customer, items })
    });
    const data = await res.json();
    if (!res.ok) {
      errorEl.textContent = data.error || "Order failed.";
      return;
    }

    if (WEB3FORMS_KEY && WEB3FORMS_KEY !== "PASTE_YOUR_ACCESS_KEY_HERE") {
      const itemsSummary = items
        .map((i) => `${i.name} x${i.qty} (${formatPKR(i.price * i.qty)})`)
        .join("\n");

      await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `New Leathered Order: ${data.orderId}`,
          from_name: "Leathered Store",
          Order_ID: data.orderId,
          Customer_Name: customer.name,
          Phone: customer.phone,
          Address: `${customer.address}, ${customer.city}`,
          Payment_Method: data.paymentMethod,
          Items: itemsSummary,
          Total: formatPKR(data.total)
        })
      });
    }

    cart = [];
    updateCartUI();
    document.getElementById("checkout-form-wrap").classList.add("hidden");
    const successEl = document.getElementById("order-success");
    successEl.classList.remove("hidden");
    successEl.innerHTML = `
      <span class="eyebrow">Order Confirmed</span>
      <h2 style="margin-bottom:0.6rem;">Thank you, ${data.customerName}!</h2>
      <p style="color:var(--muted);margin-bottom:1rem;">Your Leathered order has been received by our backend server.</p>
      <ul class="spec-list">
        <li><strong>Order ID:</strong> ${data.orderId}</li>
        <li><strong>City:</strong> ${data.city}</li>
        <li><strong>Payment:</strong> ${data.paymentMethod}</li>
        <li><strong>Shipping:</strong> ${data.shipping === 0 ? "Free" : formatPKR(data.shipping)}</li>
        <li><strong>Total:</strong> ${formatPKR(data.total)}</li>
      </ul>
      <button class="btn btn-primary full-width" onclick="document.getElementById('checkout-modal').classList.add('hidden')">Continue Shopping</button>
    `;
  } catch {
    errorEl.textContent = "Network error. Please try again.";
  }
});

document.getElementById("newsletter-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const emailInput = document.getElementById("newsletter-email");
  const msgEl = document.getElementById("newsletter-msg");
  const subscriberEmail = emailInput.value.trim();

  if (WEB3FORMS_KEY && WEB3FORMS_KEY !== "PASTE_YOUR_ACCESS_KEY_HERE") {
    await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY,
        subject: "New Leathered Private List Subscriber",
        from_name: "Leathered Store",
        Subscriber_Email: subscriberEmail
      })
    });
  }

  msgEl.textContent = "Welcome to the Leathered private list.";
  emailInput.value = "";
});

loadProducts();
