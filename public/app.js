const WEB3FORMS_KEY = "7e74d282-7d55-406a-b584-8de6fae6e7e7";

let allProducts = [];
let cart = JSON.parse(localStorage.getItem("leathered_cart") || "[]");

const formatPKR = (num) => `PKR ${num.toLocaleString("en-PK")}`;

function renderStars(rating) {
  const full = Math.round(rating);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function saveCart() {
  localStorage.setItem("leathered_cart", JSON.stringify(cart));
  updateCartUI();
}

function showToast(message) {
  const toastEl = document.getElementById("toast");
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.remove("hidden");
  setTimeout(() => toastEl.classList.add("hidden"), 2200);
}

function initScrollReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  document.querySelectorAll("[data-reveal]").forEach((el) => observer.observe(el));
}

function productCardHTML(p) {
  return `
    <article class="product-card" data-reveal>
      <a href="product.html?id=${p.id}" class="product-img-wrap">
        <img src="${p.image}" alt="${p.name}" loading="lazy" />
        <span class="badge">${p.badge}</span>
      </a>
      <div class="product-info">
        <div class="product-meta-top">
          <span class="product-cat">${p.category}</span>
          <span class="stars" title="${p.rating} out of 5">${renderStars(p.rating)} (${p.reviewsCount})</span>
        </div>
        <a href="product.html?id=${p.id}" class="product-title-link">
          <h3>${p.name}</h3>
        </a>
        <p class="product-desc">${p.description}</p>
        <div class="product-bottom">
          <span class="price">${formatPKR(p.price)}</span>
          <div class="card-actions">
            <a href="product.html?id=${p.id}" class="btn btn-outline btn-sm">View</a>
            <button class="btn btn-primary btn-sm" onclick="addToCart(${p.id})">Add</button>
          </div>
        </div>
      </div>
    </article>
  `;
}

window.addToCart = function (id, qty = 1) {
  const product = allProducts.find((p) => p.id === id);
  if (!product) return;
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ ...product, qty });
  }
  saveCart();
  showToast(`${product.name} added to bag`);
};

window.changeQty = function (id, delta) {
  const item = cart.find((c) => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((c) => c.id !== id);
  }
  saveCart();
};

function updateCartUI() {
  const countEl = document.getElementById("cart-count");
  const itemsEl = document.getElementById("cart-items");
  const subtotalEl = document.getElementById("cart-subtotal");

  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  if (countEl) countEl.textContent = totalCount;
  if (subtotalEl) subtotalEl.textContent = formatPKR(subtotal);

  if (!itemsEl) return;
  if (cart.length === 0) {
    itemsEl.innerHTML = `<p style="color:var(--muted);padding:1rem 0;">Your bag is currently empty.</p>`;
    return;
  }

  itemsEl.innerHTML = cart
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

function setupCartDrawer() {
  const openBtn = document.getElementById("open-cart-btn");
  const closeBtn = document.getElementById("close-cart-btn");
  const overlay = document.getElementById("close-cart-overlay");
  const drawer = document.getElementById("cart-drawer");

  if (openBtn && drawer) {
    openBtn.addEventListener("click", () => {
      updateCartUI();
      drawer.classList.remove("hidden");
    });
  }
  if (closeBtn && drawer) closeBtn.addEventListener("click", () => drawer.classList.add("hidden"));
  if (overlay && drawer) overlay.addEventListener("click", () => drawer.classList.add("hidden"));
}

function setupNewsletter() {
  const form = document.getElementById("newsletter-form");
  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const emailInput = document.getElementById("newsletter-email");
    const msgEl = document.getElementById("newsletter-msg");
    const subscriberEmail = emailInput.value.trim();

    if (WEB3FORMS_KEY) {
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
}

async function initPage() {
  updateCartUI();
  setupCartDrawer();
  setupNewsletter();

  try {
    const res = await fetch("/api/products");
    const data = await res.json();
    allProducts = data.products;
  } catch {
    allProducts = [];
  }

  const params = new URLSearchParams(window.location.search);

  // 1. Homepage Featured Grid
  const featuredGrid = document.getElementById("featured-grid");
  if (featuredGrid) {
    const picks = allProducts.filter((p) => [1, 7, 13, 19, 25, 26].includes(p.id));
    featuredGrid.innerHTML = picks.map(productCardHTML).join("");
  }

  // 2. Collection / Category Page
  const collectionGrid = document.getElementById("collection-grid");
  if (collectionGrid) {
    let activeCat = params.get("cat") || "All";
    const titleEl = document.getElementById("collection-title");
    const countEl = document.getElementById("collection-count");
    const searchInput = document.getElementById("search-input");
    const sortSelect = document.getElementById("sort-select");

    const renderCollection = () => {
      const q = (searchInput?.value || "").toLowerCase();
      let list =
        activeCat === "All"
          ? [...allProducts]
          : allProducts.filter((p) => p.category.toLowerCase() === activeCat.toLowerCase());

      if (q) {
        list = list.filter(
          (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
        );
      }

      const sortVal = sortSelect?.value || "featured";
      if (sortVal === "low") list.sort((a, b) => a.price - b.price);
      if (sortVal === "high") list.sort((a, b) => b.price - a.price);
      if (sortVal === "rating") list.sort((a, b) => b.rating - a.rating);

      if (titleEl) {
        titleEl.textContent = activeCat === "All" ? "All Wallets & Keychains" : `${activeCat} Collection`;
      }
      if (countEl) countEl.textContent = `${list.length} handcrafted pieces`;

      collectionGrid.innerHTML =
        list.length > 0
          ? list.map(productCardHTML).join("")
          : `<p style="color:var(--muted);">No items matched your search.</p>`;

      document.querySelectorAll(".filter-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.category.toLowerCase() === activeCat.toLowerCase());
      });

      initScrollReveal();
    };

    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCat = btn.dataset.category;
        window.history.replaceState({}, "", `collection.html?cat=${encodeURIComponent(activeCat)}`);
        renderCollection();
      });
    });

    if (searchInput) searchInput.addEventListener("input", renderCollection);
    if (sortSelect) sortSelect.addEventListener("change", renderCollection);
    renderCollection();
  }

  // 3. Single Product Detail Page
  const detailContainer = document.getElementById("product-detail-container");
  if (detailContainer) {
    const id = parseInt(params.get("id") || "1", 10);
    const p = allProducts.find((item) => item.id === id) || allProducts[0];
    if (p) {
      document.title = `${p.name} — LEATHERED`;
      detailContainer.innerHTML = `
        <div class="breadcrumb">
          <a href="index.html">Home</a> /
          <a href="collection.html?cat=${encodeURIComponent(p.category)}">${p.category}</a> /
          <span>${p.name}</span>
        </div>
        <div class="product-detail-grid" data-reveal>
          <div class="detail-img-box">
            <img src="${p.image}" alt="${p.name}" />
          </div>
          <div>
            <span class="eyebrow">${p.category} &bull; ${p.badge}</span>
            <h1 style="font-size:2.6rem;line-height:1.1;margin-bottom:0.6rem;">${p.name}</h1>
            <div class="stars" style="margin-bottom:0.8rem;">${renderStars(p.rating)} &nbsp; ${p.rating} (${p.reviewsCount} verified reviews)</div>
            <p class="price" style="font-size:1.5rem;margin-bottom:1rem;">${formatPKR(p.price)}</p>
            <p style="color:var(--muted);">${p.description}</p>
            <ul class="spec-list">
              <li><span>Leather</span><strong>${p.leather}</strong></li>
              <li><span>Capacity</span><strong>${p.slots}</strong></li>
              <li><span>Dimensions</span><strong>${p.dimensions}</strong></li>
              <li><span>Shipping</span><strong>Free over PKR 10,000</strong></li>
            </ul>
            <div style="display:flex;gap:1rem;flex-wrap:wrap;">
              <button class="btn btn-primary" onclick="addToCart(${p.id})">Add to Bag</button>
              <a href="checkout.html" class="btn btn-outline">Go to Checkout</a>
            </div>
          </div>
        </div>
      `;

      const relatedGrid = document.getElementById("related-grid");
      if (relatedGrid) {
        const related = allProducts.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 3);
        relatedGrid.innerHTML = related.map(productCardHTML).join("");
      }
    }
  }

  // 4. Separate Checkout Page
  const checkoutPageForm = document.getElementById("checkout-page-form");
  if (checkoutPageForm) {
    const summaryEl = document.getElementById("checkout-summary-items");
    const subtotalEl = document.getElementById("checkout-subtotal");
    const shippingEl = document.getElementById("checkout-shipping");
    const totalEl = document.getElementById("checkout-total");

    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const shipping = subtotal === 0 ? 0 : subtotal >= 10000 ? 0 : 250;
    const total = subtotal + shipping;

    if (summaryEl) {
      summaryEl.innerHTML =
        cart.length === 0
          ? `<p style="color:var(--muted);">Your bag is empty. <a href="collection.html" style="color:var(--gold);">Browse collection</a></p>`
          : cart
              .map(
                (i) => `
              <div class="cart-item">
                <img src="${i.image}" alt="${i.name}" />
                <div class="cart-item-info">
                  <strong>${i.name}</strong>
                  <div style="color:var(--muted);font-size:0.84rem;">Qty: ${i.qty} &times; ${formatPKR(i.price)}</div>
                </div>
                <strong style="color:var(--gold);">${formatPKR(i.price * i.qty)}</strong>
              </div>
            `
              )
              .join("");
    }
    if (subtotalEl) subtotalEl.textContent = formatPKR(subtotal);
    if (shippingEl) shippingEl.textContent = shipping === 0 && subtotal > 0 ? "Free" : formatPKR(shipping);
    if (totalEl) totalEl.textContent = formatPKR(total);

    checkoutPageForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const errorEl = document.getElementById("checkout-error");
      errorEl.textContent = "";

      if (cart.length === 0) {
        errorEl.textContent = "Your bag is empty. Please add a product first.";
        return;
      }

      const customer = {
        name: document.getElementById("cust-name").value.trim(),
        email: document.getElementById("cust-email").value.trim(),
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

        if (WEB3FORMS_KEY) {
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
              Customer_Email: customer.email,
              Phone: customer.phone,
              Address: `${customer.address}, ${customer.city}`,
              Payment_Method: data.paymentMethod,
              Items: itemsSummary,
              Total: formatPKR(data.total)
            })
          });
        }

        cart = [];
        saveCart();
        document.getElementById("checkout-main").classList.add("hidden");
        const successEl = document.getElementById("order-success-box");
        successEl.classList.remove("hidden");
        successEl.innerHTML = `
          <span class="eyebrow">Order Confirmed</span>
          <h1 style="font-size:2.4rem;margin-bottom:0.6rem;">Thank you, ${data.customerName}!</h1>
          <p style="color:var(--muted);margin-bottom:1.5rem;">Your Leathered order has been placed and logged by our backend.</p>
          <ul class="spec-list">
            <li><span>Order ID</span><strong>${data.orderId}</strong></li>
            <li><span>Email</span><strong>${customer.email}</strong></li>
            <li><span>City</span><strong>${data.city}</strong></li>
            <li><span>Payment</span><strong>${data.paymentMethod}</strong></li>
            <li><span>Total</span><strong>${formatPKR(data.total)}</strong></li>
          </ul>
          <a href="collection.html" class="btn btn-primary">Continue Shopping</a>
        `;
      } catch {
        errorEl.textContent = "Network error. Please try again.";
      }
    });
  }

  initScrollReveal();
}

initPage();
