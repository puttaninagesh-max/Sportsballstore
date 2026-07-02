const PRODUCTS = [
  { id: 1, name: "Pro Basketball", price: 29.99, image: "images/basketball.png", category: "Indoor" },
  { id: 2, name: "Match Football", price: 24.99, image: "images/football.png", category: "Outdoor" },
  { id: 3, name: "Competition Volleyball", price: 22.99, image: "images/volleyball.png", category: "Indoor" },
  { id: 4, name: "League Baseball", price: 14.99, image: "images/baseball.png", category: "Outdoor" },
  { id: 5, name: "Tennis Ball (3-Pack)", price: 9.99, image: "images/tennis.png", category: "Outdoor" },
  { id: 6, name: "Inflatable Beach Ball", price: 12.99, image: "images/beachball.png", category: "Beach" },
  { id: 7, name: "Rugby Pro Ball", price: 27.99, image: "images/rugby.png", category: "Outdoor" },
  { id: 8, name: "Bowling Ball", price: 89.99, image: "images/bowling.png", category: "Indoor" }
];

function getProduct(id) {
  return PRODUCTS.find((p) => p.id === Number(id));
}

function formatPrice(amount) {
  return "$" + amount.toFixed(2);
}

function getCurrentUser() {
  const data = localStorage.getItem("sbs_user");
  return data ? JSON.parse(data) : null;
}

function setCurrentUser(user) {
  if (user) {
    localStorage.setItem("sbs_user", JSON.stringify(user));
  } else {
    localStorage.removeItem("sbs_user");
  }
}

function updateCartBadge() {
  const badge = document.getElementById("cart-count");
  if (!badge) return;
  const cart = getCart();
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  badge.textContent = count;
  badge.style.display = count > 0 ? "flex" : "none";
}

function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("show"), 2500);
}

function renderHeaderNav() {
  const user = getCurrentUser();
  const profileLink = document.getElementById("profile-link");
  const loginLink = document.getElementById("login-link");

  if (profileLink && loginLink) {
    if (user) {
      profileLink.style.display = "";
      loginLink.textContent = "Logout";
      loginLink.href = "#";
      loginLink.onclick = (e) => {
        e.preventDefault();
        setCurrentUser(null);
        window.location.href = "index.html";
      };
    } else {
      profileLink.style.display = "none";
      loginLink.textContent = "Login";
      loginLink.href = "login.html";
      loginLink.onclick = null;
    }
  }

  updateCartBadge();
}

function renderProductCard(product) {
  return `
    <article class="product-card" data-id="${product.id}">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" width="120" height="120">
      </div>
      <div class="product-body">
        <span class="product-category">${product.category}</span>
        <h3>${product.name}</h3>
        <p class="product-price">${formatPrice(product.price)}</p>
        <button class="btn btn-primary btn-block add-to-cart" data-id="${product.id}">
          Add to Cart
        </button>
      </div>
    </article>
  `;
}

function renderFeaturedProducts(containerId, limit = 4) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = PRODUCTS.slice(0, limit).map(renderProductCard).join("");
  bindAddToCartButtons(container);
}

function renderAllProducts(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = PRODUCTS.map(renderProductCard).join("");
  bindAddToCartButtons(container);
}

function bindAddToCartButtons(container) {
  container.querySelectorAll(".add-to-cart").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      addToCart(id);
      showToast("Added to cart!");
      updateCartBadge();
    });
  });
}

function saveOrder(order) {
  const orders = JSON.parse(localStorage.getItem("sbs_orders") || "[]");
  orders.unshift(order);
  localStorage.setItem("sbs_orders", JSON.stringify(orders));
}

function getOrders() {
  return JSON.parse(localStorage.getItem("sbs_orders") || "[]");
}

function generateOrderId() {
  return "SBS-" + Date.now().toString(36).toUpperCase();
}

document.addEventListener("DOMContentLoaded", renderHeaderNav);
