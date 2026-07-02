function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showFieldError(fieldId, message) {
  const errorEl = document.getElementById(fieldId + "-error");
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.add("visible");
  }
}

function clearFieldErrors() {
  document.querySelectorAll(".form-error").forEach((el) => {
    el.classList.remove("visible");
    el.textContent = "";
  });
}

function initLoginPage() {
  if (getCurrentUser()) {
    window.location.href = "profile.html";
    return;
  }

  const form = document.getElementById("login-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    clearFieldErrors();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    let valid = true;

    if (!email) {
      showFieldError("email", "Email is required");
      valid = false;
    } else if (!validateEmail(email)) {
      showFieldError("email", "Enter a valid email address");
      valid = false;
    }

    if (!password) {
      showFieldError("password", "Password is required");
      valid = false;
    } else if (password.length < 6) {
      showFieldError("password", "Password must be at least 6 characters");
      valid = false;
    }

    if (!valid) return;

    const name = email.split("@")[0].replace(/[._]/g, " ");
    const formattedName = name.charAt(0).toUpperCase() + name.slice(1);

    setCurrentUser({
      name: formattedName,
      email,
      memberSince: new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })
    });

    window.location.href = "profile.html";
  });
}

function initProfilePage() {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  document.getElementById("profile-name").textContent = user.name;
  document.getElementById("profile-email").textContent = user.email;
  document.getElementById("profile-avatar").textContent = user.name.charAt(0).toUpperCase();
  document.getElementById("info-name").textContent = user.name;
  document.getElementById("info-email").textContent = user.email;
  document.getElementById("info-since").textContent = user.memberSince;

  const ordersEl = document.getElementById("order-history");
  const orders = getOrders();

  if (orders.length === 0) {
    ordersEl.innerHTML = `<p style="color: var(--muted)">No orders yet. <a href="products.html">Start shopping!</a></p>`;
  } else {
    ordersEl.innerHTML = orders
      .map(
        (order) => `
        <div class="order-item">
          <div>
            <strong>${order.id}</strong>
            <span style="color: var(--muted); margin-left: 0.5rem">${order.date}</span>
          </div>
          <div style="display:flex; align-items:center; gap:0.75rem">
            <span>${formatPrice(order.total)}</span>
            <span class="status">${order.status}</span>
          </div>
        </div>
      `
      )
      .join("");
  }
}
