const DATA_URL =
  "https://raw.githubusercontent.com/lomsadze123/audiophile-ecommerce-website/refs/heads/master/public/data.json";


const IMAGE_BASE =
  "https://raw.githubusercontent.com/lomsadze123/audiophile-ecommerce-website/master/src/";

function getImageUrl(relativePath) {
  return IMAGE_BASE + relativePath.replace("./", "");
}


function getCart() {
  const cartText = localStorage.getItem("cart");
  return cartText ? JSON.parse(cartText) : [];
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function updateCartCount() {
  const cartCountEl = document.getElementById("cartCount");
  if (!cartCountEl) {
    return;
  }
  const cart = getCart();
  let total = 0;
  for (let i = 0; i < cart.length; i++) {
    total += cart[i].quantity;
  }
  cartCountEl.textContent = total;
}

const menuBtn = document.getElementById("menuBtn");
const navMenu = document.getElementById("navMenu");

if (menuBtn) {
  menuBtn.addEventListener("click", function () {
    navMenu.classList.toggle("nav-menu-open");
  });
}

const productListEl = document.getElementById("productList");
let allProducts = [];
let currentCategory = "all";

async function loadProducts() {
  const response = await fetch(DATA_URL);
  const data = await response.json();
  allProducts = data;
  renderProducts();
}

function renderProducts() {
  let itemsToShow = allProducts;

  if (currentCategory !== "all") {
    itemsToShow = allProducts.filter(function (product) {
      return product.category === currentCategory;
    });
  }

  let html = "";

  for (let i = 0; i < itemsToShow.length; i++) {
    const product = itemsToShow[i];
    const imageUrl = getImageUrl(product.image.desktop);
    const newLabel = product.new ? '<p class="new-tag">New Product</p>' : "";

    html += `
      <div class="product-card">
        <img src="${imageUrl}" alt="${product.name}" class="product-image">
        ${newLabel}
        <h3 class="product-name">${product.name}</h3>
        <p class="product-price">$ ${product.price}</p>
        <button id="add-${product.id}" class="btn-add">Add to Cart</button>
      </div>
    `;
  }

  productListEl.innerHTML = html;


  for (let i = 0; i < itemsToShow.length; i++) {
    const product = itemsToShow[i];
    const addBtn = document.getElementById(`add-${product.id}`);
    addBtn.addEventListener("click", function () {
      addToCart(product);
    });
  }
}

function addToCart(product) {
  const cart = getCart();
  let alreadyInCart = false;

  for (let i = 0; i < cart.length; i++) {
    if (cart[i].id === product.id) {
      cart[i].quantity += 1;
      alreadyInCart = true;
      break;
    }
  }

  if (!alreadyInCart) {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: getImageUrl(product.image.desktop),
      quantity: 1,
    });
  }

  saveCart(cart);
  updateCartCount();
}

function setActiveFilterButton(activeId) {
  const buttonIds = [
    "filterAll",
    "filterHeadphones",
    "filterSpeakers",
    "filterEarphones",
  ];
  for (let i = 0; i < buttonIds.length; i++) {
    document.getElementById(buttonIds[i]).classList.remove("filter-btn-active");
  }
  document.getElementById(activeId).classList.add("filter-btn-active");
}

if (productListEl) {
  document.getElementById("filterAll").addEventListener("click", function () {
    currentCategory = "all";
    setActiveFilterButton("filterAll");
    renderProducts();
  });

  document.getElementById("filterHeadphones").addEventListener("click", function () {
    currentCategory = "headphones";
    setActiveFilterButton("filterHeadphones");
    renderProducts();
  });

  document.getElementById("filterSpeakers").addEventListener("click", function () {
    currentCategory = "speakers";
    setActiveFilterButton("filterSpeakers");
    renderProducts();
  });

  document.getElementById("filterEarphones").addEventListener("click", function () {
    currentCategory = "earphones";
    setActiveFilterButton("filterEarphones");
    renderProducts();
  });


  const params = new URLSearchParams(window.location.search);
  const categoryFromLink = params.get("category");
  if (categoryFromLink) {
    currentCategory = categoryFromLink;
    const idMap = {
      headphones: "filterHeadphones",
      speakers: "filterSpeakers",
      earphones: "filterEarphones",
    };
    setActiveFilterButton(idMap[categoryFromLink] || "filterAll");
  }

  loadProducts();
}

const cartItemsEl = document.getElementById("cartItems");

function renderCart() {
  const cart = getCart();

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p class="empty-cart-text">Your cart is empty.</p>';
    document.getElementById("cartTotal").textContent = "0";
    return;
  }

  let html = "";
  let total = 0;

  for (let i = 0; i < cart.length; i++) {
    const item = cart[i];
    total += item.price * item.quantity;

    html += `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" class="cart-item-image">
        <div class="cart-item-info">
          <p class="cart-item-name">${item.name}</p>
          <p class="cart-item-price">$ ${item.price}</p>
        </div>
        <div class="cart-item-qty">
          <button id="minus-${item.id}" class="qty-btn">-</button>
          <span>${item.quantity}</span>
          <button id="plus-${item.id}" class="qty-btn">+</button>
        </div>
        <button id="remove-${item.id}" class="btn-remove">Remove</button>
      </div>
    `;
  }

  cartItemsEl.innerHTML = html;
  document.getElementById("cartTotal").textContent = total;

  for (let i = 0; i < cart.length; i++) {
    const item = cart[i];
    document.getElementById(`plus-${item.id}`).addEventListener("click", function () {
      changeQuantity(item.id, 1);
    });
    document.getElementById(`minus-${item.id}`).addEventListener("click", function () {
      changeQuantity(item.id, -1);
    });
    document.getElementById(`remove-${item.id}`).addEventListener("click", function () {
      removeFromCart(item.id);
    });
  }
}

function changeQuantity(id, change) {
  const cart = getCart();
  for (let i = 0; i < cart.length; i++) {
    if (cart[i].id === id) {
      cart[i].quantity += change;
      if (cart[i].quantity < 1) {
        cart[i].quantity = 1;
      }
    }
  }
  saveCart(cart);
  renderCart();
  updateCartCount();
}

function removeFromCart(id) {
  let cart = getCart();
  cart = cart.filter(function (item) {
    return item.id !== id;
  });
  saveCart(cart);
  renderCart();
  updateCartCount();
}

if (cartItemsEl) {
  renderCart();
}

const checkoutForm = document.getElementById("checkoutForm");

if (checkoutForm) {
  checkoutForm.addEventListener("submit", function (event) {
    event.preventDefault();

    let isValid = true;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const address = document.getElementById("address").value.trim();
    const phone = document.getElementById("phone").value.trim();

    if (fullName === "") {
      document.getElementById("fullNameError").textContent = "Full name is required";
      isValid = false;
    } else {
      document.getElementById("fullNameError").textContent = "";
    }

    if (!emailPattern.test(email)) {
      document.getElementById("emailError").textContent = "Enter a valid email address";
      isValid = false;
    } else {
      document.getElementById("emailError").textContent = "";
    }

    if (address === "") {
      document.getElementById("addressError").textContent = "Address is required";
      isValid = false;
    } else {
      document.getElementById("addressError").textContent = "";
    }

    if (phone.length < 4) {
      document.getElementById("phoneError").textContent = "Enter a valid phone number";
      isValid = false;
    } else {
      document.getElementById("phoneError").textContent = "";
    }

    if (isValid) {
      localStorage.removeItem("cart");
      checkoutForm.classList.add("hidden");
      document.getElementById("orderSuccess").textContent =
        "Thank you! Your order has been placed.";
      updateCartCount();
    }
  });
}

updateCartCount();
