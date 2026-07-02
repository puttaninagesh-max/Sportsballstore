const CART_KEY = "sbs_cart";

function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function addToCart(productId, qty = 1) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === productId);

  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id: productId, qty });
  }

  saveCart(cart);
}

function updateCartQty(productId, qty) {
  let cart = getCart();
  if (qty <= 0) {
    cart = cart.filter((item) => item.id !== productId);
  } else {
    const item = cart.find((i) => i.id === productId);
    if (item) item.qty = qty;
  }
  saveCart(cart);
}

function removeFromCart(productId) {
  saveCart(getCart().filter((item) => item.id !== productId));
}

function clearCart() {
  localStorage.removeItem(CART_KEY);
}

function getCartTotal() {
  return getCart().reduce((total, item) => {
    const product = getProduct(item.id);
    return total + (product ? product.price * item.qty : 0);
  }, 0);
}

function renderCartPage() {
  const container = document.getElementById("cart-items");
  const summaryEl = document.getElementById("cart-summary");
  if (!container) return;

  const cart = getCart();

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="icon">🛒</div>
        <h2>Your cart is empty</h2>
        <p>Looks like you haven't added any balls yet.</p>
        <a href="products.html" class="btn btn-primary">Browse Products</a>
      </div>
    `;
    if (summaryEl) summaryEl.style.display = "none";
    return;
  }

  if (summaryEl) summaryEl.style.display = "";

  container.innerHTML = cart
    .map((item) => {
      const product = getProduct(item.id);
      if (!product) return "";
      const lineTotal = product.price * item.qty;
      return `
        <div class="cart-item" data-id="${product.id}">
          <img src="${product.image}" alt="${product.name}">
          <div class="cart-item-info">
            <h3>${product.name}</h3>
            <p class="price">${formatPrice(product.price)} each</p>
            <p>Subtotal: ${formatPrice(lineTotal)}</p>
          </div>
          <div class="cart-item-actions">
            <div class="qty-control">
              <button class="qty-minus" data-id="${product.id}">−</button>
              <span>${item.qty}</span>
              <button class="qty-plus" data-id="${product.id}">+</button>
            </div>
            <button class="btn btn-sm btn-danger remove-item" data-id="${product.id}">Remove</button>
          </div>
        </div>
      `;
    })
    .join("");

  const subtotal = getCartTotal();
  const shipping = subtotal >= 50 ? 0 : 5.99;
  const total = subtotal + shipping;

  document.getElementById("subtotal").textContent = formatPrice(subtotal);
  document.getElementById("shipping").textContent = shipping === 0 ? "FREE" : formatPrice(shipping);
  document.getElementById("total").textContent = formatPrice(total);

  container.querySelectorAll(".qty-minus").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const item = getCart().find((i) => i.id === id);
      updateCartQty(id, item.qty - 1);
      renderCartPage();
      updateCartBadge();
    });
  });

  container.querySelectorAll(".qty-plus").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const item = getCart().find((i) => i.id === id);
      updateCartQty(id, item.qty + 1);
      renderCartPage();
      updateCartBadge();
    });
  });

  container.querySelectorAll(".remove-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      removeFromCart(Number(btn.dataset.id));
      renderCartPage();
      updateCartBadge();
      showToast("Item removed");
    });
  });
}

function initCheckoutPage() {
  const cart = getCart();
  if (cart.length === 0) {
    window.location.href = "cart.html";
    return;
  }

  const user = getCurrentUser();
  if (user) {
    const nameField = document.getElementById("full-name");
    const emailField = document.getElementById("email");
    if (nameField) nameField.value = user.name || "";
    if (emailField) emailField.value = user.email || "";
  }

  const subtotal = getCartTotal();
  const shipping = subtotal >= 50 ? 0 : 5.99;
  document.getElementById("checkout-subtotal").textContent = formatPrice(subtotal);
  document.getElementById("checkout-shipping").textContent = shipping === 0 ? "FREE" : formatPrice(shipping);
  document.getElementById("checkout-total").textContent = formatPrice(subtotal + shipping);

  const form = document.getElementById("checkout-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const orderId = generateOrderId();
    const order = {
      id: orderId,
      date: new Date().toLocaleDateString(),
      items: getCart().map((item) => {
        const product = getProduct(item.id);
        return { ...item, name: product.name, price: product.price };
      }),
      total: subtotal + shipping,
      status: "Delivered"
    };

    saveOrder(order);
    clearCart();
    sessionStorage.setItem("last_order_id", orderId);
    window.location.href = "order-success.html";
  });
}
