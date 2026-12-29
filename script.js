/*
  RGUKT Campus Canteen
  A student-friendly food ordering demo made with HTML, CSS and vanilla JavaScript.
  The menu and completed demo orders are local to this front-end project.
*/

// Global-scope variable (var) and top-level lexical variables (let and const).
var canteenName = "RGUKT Campus Canteen";
let activeCategory = "All";
const CART_STORAGE_KEY = "rguktCampusCanteenCart";
const GST_RATE = 0.05;
const DISCOUNT_RATE = 0.10;
const DISCOUNT_MINIMUM = 200;

const foodItems = [
  {
    id: 1,
    name: "Masala Dosa",
    category: "Breakfast",
    price: 60,
    description: "Crispy dosa with a flavourful potato masala and chutney.",
    image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 2,
    name: "Idli Sambar",
    category: "Breakfast",
    price: 40,
    description: "Soft, fluffy idlis served with warm sambar and chutney.",
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 3,
    name: "Poori (2 pcs)",
    category: "Breakfast",
    price: 45,
    description: "Golden puffed pooris paired with classic potato curry.",
    image: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 4,
    name: "Veg Meals",
    category: "Meals",
    price: 90,
    description: "A filling plate with rice, dal, curry and accompaniments.",
    image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 5,
    name: "Egg Meals",
    category: "Meals",
    price: 110,
    description: "A satisfying rice meal served with a boiled egg and sides.",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 6,
    name: "Veg Fried Rice",
    category: "Rice & Biryani",
    price: 80,
    description: "Wok-tossed rice with vegetables and mild spices.",
    image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 7,
    name: "Chicken Biryani",
    category: "Rice & Biryani",
    price: 150,
    description: "Fragrant basmati rice layered with spiced chicken.",
    image: "https://ministryofcurry.com/wp-content/uploads/2024/06/chicken-biryani-5.jpg"
  },
  {
    id: 8,
    name: "Egg Fried Rice",
    category: "Rice & Biryani",
    price: 90,
    description: "A tasty fried rice favourite with egg and vegetables.",
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 9,
    name: "Sandwich",
    category: "Snacks",
    price: 50,
    description: "Toasted sandwich with a fresh and crunchy filling.",
    image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 10,
    name: "Samosa (2 pcs)",
    category: "Snacks",
    price: 30,
    description: "Crispy pastry pockets filled with spiced potatoes.",
    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 11,
    name: "Paneer Roll",
    category: "Snacks",
    price: 70,
    description: "Soft roll stuffed with seasoned paneer and vegetables.",
    image: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 12,
    name: "Fresh Juice",
    category: "Beverages",
    price: 40,
    description: "A chilled fruit juice for a refreshing campus break.",
    image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 13,
    name: "Cold Coffee",
    category: "Beverages",
    price: 60,
    description: "A cool, creamy coffee drink served chilled.",
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 14,
    name: "Tea",
    category: "Beverages",
    price: 15,
    description: "A warm cup of classic Indian tea.",
    image: "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=700&q=80"
  }
];

// Arrow function: cart data is loaded from localStorage when the page starts.
const loadCart = () => {
  try {
    const savedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "{}");
    const validCart = {};

    Object.keys(savedCart).forEach((itemId) => {
      const productExists = foodItems.some((item) => item.id === Number(itemId));
      const quantity = Number(savedCart[itemId]);
      if (productExists && Number.isInteger(quantity) && quantity > 0 && quantity < 100) {
        validCart[itemId] = quantity;
      }
    });

    return validCart;
  } catch (error) {
    console.warn("The saved cart could not be read. Starting with an empty cart.", error);
    return {};
  }
};

let cart = loadCart();
let toastTimeout;
let demoListenerIsActive = true;

// Function expression: shared currency formatter used in menu, cart and checkout.
const formatRupees = function (amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};

// Arrow function: calculate subtotal, discount, GST and final total in one place.
const calculateBill = (subtotal) => {
  const discount = subtotal > DISCOUNT_MINIMUM ? subtotal * DISCOUNT_RATE : 0;
  const taxableAmount = subtotal - discount;
  const gst = taxableAmount * GST_RATE;

  return {
    subtotal,
    discount,
    gst,
    total: taxableAmount + gst
  };
};

// Function declaration: render the menu from the foodItems array.
function renderMenu() {
  const foodGrid = document.getElementById("foodGrid");
  const emptyMenu = document.getElementById("emptyMenu");
  const searchInput = document.getElementById("menuSearch");
  const searchTerm = searchInput.value.trim().toLowerCase();

  const filteredItems = foodItems.filter((item) => {
    const matchesCategory = activeCategory === "All" || item.category === activeCategory;
    const searchableText = `${item.name} ${item.description} ${item.category}`.toLowerCase();
    return matchesCategory && searchableText.includes(searchTerm);
  });

  document.getElementById("menuResultCount").textContent =
    filteredItems.length === foodItems.length && activeCategory === "All" && !searchTerm
      ? "Showing all items"
      : `Showing ${filteredItems.length} ${filteredItems.length === 1 ? "item" : "items"}`;

  foodGrid.innerHTML = filteredItems.map((item) => `
    <article class="food-card" data-tilt data-tilt-max="4" data-tilt-speed="500">
      <div class="food-image-wrap">
        <img src="${item.image}" alt="${item.name}" loading="lazy" onerror="this.onerror=null;this.src='https://placehold.co/700x450/f2eee2/31553b?text=Food+Image';">
        <span class="food-category-tag">${item.category}</span>
      </div>
      <div class="food-card-body">
        <div class="food-card-title-row">
          <h3>${item.name}</h3>
          <span class="food-price">${formatRupees(item.price).replace(".00", "")}</span>
        </div>
        <p>${item.description}</p>
        <button class="add-button" type="button" data-add-to-cart="${item.id}"><span aria-hidden="true">+</span> Add to Cart</button>
      </div>
    </article>
  `).join("");

  emptyMenu.classList.toggle("hidden", filteredItems.length !== 0);
  foodGrid.classList.toggle("hidden", filteredItems.length === 0);

  // Vanilla Tilt is optional: the website still works if the CDN is unavailable.
  if (window.VanillaTilt && filteredItems.length > 0) {
    window.VanillaTilt.init(document.querySelectorAll(".food-card:not([data-tilt-initialized])"), {
      max: 4,
      speed: 500,
      glare: false,
      scale: 1.015
    });
    document.querySelectorAll(".food-card").forEach((card) => card.setAttribute("data-tilt-initialized", "true"));
  }

  if (window.AOS) {
    window.AOS.refresh();
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    console.warn("Cart changes could not be saved in this browser.", error);
    showToast("Your browser could not save the cart. It will remain available until refresh.");
  }
}

function getCartItems() {
  return Object.entries(cart)
    .map(([itemId, quantity]) => {
      const item = foodItems.find((food) => food.id === Number(itemId));
      return item ? { ...item, quantity } : null;
    })
    .filter(Boolean);
}

function getCartSubtotal() {
  return getCartItems().reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function updateCartCount() {
  const itemCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  document.getElementById("cartCount").textContent = itemCount;
  document.getElementById("cartItemLabel").textContent = `(${itemCount})`;
}

function renderCart() {
  const cartContent = document.getElementById("cartContent");
  const cartItems = getCartItems();
  const subtotal = getCartSubtotal();
  const bill = calculateBill(subtotal);

  if (cartItems.length === 0) {
    cartContent.innerHTML = `
      <div class="empty-cart">
        <span>🛒</span>
        <h3>Your cart is empty</h3>
        <p>Looks like you haven't added any food yet.</p>
        <button class="button button-primary" type="button" id="emptyCartBrowseButton">Explore menu</button>
      </div>
    `;
  } else {
    cartContent.innerHTML = cartItems.map((item) => `
      <article class="cart-item">
        <img src="${item.image}" alt="${item.name}" onerror="this.onerror=null;this.src='https://placehold.co/140x140/f2eee2/31553b?text=Food';">
        <div class="cart-item-info">
          <h3>${item.name}</h3>
          <p>${formatRupees(item.price).replace(".00", "")} each</p>
          <div class="quantity-control" aria-label="Quantity controls for ${item.name}">
            <button type="button" data-cart-action="decrease" data-item-id="${item.id}" aria-label="Decrease ${item.name} quantity">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-cart-action="increase" data-item-id="${item.id}" aria-label="Increase ${item.name} quantity">+</button>
          </div>
        </div>
        <div class="cart-item-side">
          <strong>${formatRupees(item.price * item.quantity)}</strong>
          <button class="remove-item" type="button" data-cart-action="remove" data-item-id="${item.id}">Remove</button>
        </div>
      </article>
    `).join("");
  }

  document.getElementById("cartSubtotal").textContent = formatRupees(bill.subtotal);
  document.getElementById("cartDiscount").textContent = `−${formatRupees(bill.discount)}`;
  document.getElementById("cartGst").textContent = formatRupees(bill.gst);
  document.getElementById("cartTotal").textContent = formatRupees(bill.total);
  document.getElementById("checkoutButton").disabled = cartItems.length === 0;

  const discountHint = document.getElementById("discountHint");
  if (bill.discount > 0) {
    discountHint.textContent = `Nice! You saved ${formatRupees(bill.discount)} with the 10% discount.`;
  } else {
    const remaining = Math.max(0, DISCOUNT_MINIMUM + 0.01 - subtotal);
    discountHint.textContent = subtotal === 0
      ? "Add items worth more than ₹200 to unlock 10% off."
      : `Add ${formatRupees(remaining)} more to unlock 10% off.`;
  }

  updateCartCount();
}

function addToCart(itemId) {
  const item = foodItems.find((food) => food.id === Number(itemId));
  if (!item) return;

  cart[item.id] = (cart[item.id] || 0) + 1;
  saveCart();
  renderCart();
  showToast(`${item.name} added to your cart.`);
}

function changeCartQuantity(itemId, action) {
  const currentQuantity = cart[itemId];
  if (!currentQuantity) return;

  if (action === "increase" && currentQuantity < 99) {
    cart[itemId] = currentQuantity + 1;
  } else if (action === "decrease") {
    if (currentQuantity <= 1) {
      delete cart[itemId];
    } else {
      cart[itemId] = currentQuantity - 1;
    }
  } else if (action === "remove") {
    delete cart[itemId];
  }

  saveCart();
  renderCart();
}

function openCart() {
  document.getElementById("cartOverlay").classList.add("open");
  document.getElementById("cartDrawer").classList.add("open");
  document.getElementById("cartOverlay").setAttribute("aria-hidden", "false");
  document.getElementById("cartDrawer").setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  document.getElementById("closeCartButton").focus();
}

function closeCart() {
  document.getElementById("cartOverlay").classList.remove("open");
  document.getElementById("cartDrawer").classList.remove("open");
  document.getElementById("cartOverlay").setAttribute("aria-hidden", "true");
  document.getElementById("cartDrawer").setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  const firstInput = modal.querySelector("input, button");
  if (firstInput) firstInput.focus();
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  if (!document.querySelector(".modal-backdrop.open") && !document.getElementById("cartDrawer").classList.contains("open")) {
    document.body.classList.remove("no-scroll");
  }
}

function updateCheckoutSummary() {
  const bill = calculateBill(getCartSubtotal());
  document.getElementById("checkoutSummary").innerHTML = `
    <div class="bill-line"><span>Subtotal</span><strong>${formatRupees(bill.subtotal)}</strong></div>
    <div class="bill-line discount-line"><span>Discount</span><strong>−${formatRupees(bill.discount)}</strong></div>
    <div class="bill-line"><span>GST (5%)</span><strong>${formatRupees(bill.gst)}</strong></div>
    <div class="bill-line total-line"><span>Amount to pay at counter</span><strong>${formatRupees(bill.total)}</strong></div>
  `;
}

function beginCheckout() {
  if (getCartItems().length === 0) return;
  closeCart();
  updateCheckoutSummary();
  document.getElementById("checkoutError").textContent = "";
  openModal("checkoutModal");
}

function createOrder(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);
  const customerName = String(formData.get("customerName") || "").trim();
  const rollNumber = String(formData.get("rollNumber") || "").trim();
  const phoneNumber = String(formData.get("phoneNumber") || "").trim();
  const phoneIsValid = /^[6-9][0-9]{9}$/.test(phoneNumber);
  const errorElement = document.getElementById("checkoutError");

  if (!customerName || !rollNumber || !phoneNumber) {
    errorElement.textContent = "Please complete all the fields.";
    return;
  }
  if (!phoneIsValid) {
    errorElement.textContent = "Enter a valid 10-digit Indian mobile number.";
    document.getElementById("phoneNumber").focus();
    return;
  }
  if (getCartItems().length === 0) {
    errorElement.textContent = "Your cart is empty. Add an item before checkout.";
    return;
  }

  const bill = calculateBill(getCartSubtotal());
  const orderId = `RGK-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
  const orderItems = getCartItems();

  document.getElementById("generatedOrderId").textContent = orderId;
  document.getElementById("successOrderDetails").innerHTML = `
    <strong>${escapeHTML(customerName)}</strong><br>
    Roll number: ${escapeHTML(rollNumber)}<br>
    ${orderItems.reduce((sum, item) => sum + item.quantity, 0)} item(s) · Total ${formatRupees(bill.total)}<br>
    Payment: At the canteen counter
  `;

  cart = {};
  saveCart();
  renderCart();
  form.reset();
  closeModal("checkoutModal");
  openModal("successModal");

  // CustomEvent: other parts of the page can react to a completed demo order.
  document.dispatchEvent(new CustomEvent("canteen:orderPlaced", {
    detail: { orderId, customerName, total: bill.total }
  }));
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[character]));
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function setActiveCategory(category) {
  activeCategory = category;
  document.querySelectorAll(".category-button").forEach((button) => {
    const isActive = button.dataset.category === category;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
  renderMenu();
}

function scrollToMenu() {
  document.getElementById("menu").scrollIntoView({ behavior: "smooth" });
}

// Expose this function for the HTML onclick example in the hero and promotional strip.
window.scrollToMenu = scrollToMenu;

// Popup-box examples are also called from HTML onclick attributes.
function runAlertDemo() {
  alert("Hello! This is the alert() popup demonstration.");
  document.getElementById("popupDemoOutput").textContent = "alert() was displayed.";
}

function runConfirmDemo() {
  const userChoice = confirm("Would you like to explore the canteen menu?");
  document.getElementById("popupDemoOutput").textContent = `confirm() returned: ${userChoice}`;
  if (userChoice) scrollToMenu();
}

function runPromptDemo() {
  const studentName = prompt("Enter your name for the prompt() demonstration:");
  document.getElementById("popupDemoOutput").textContent = studentName === null
    ? "prompt() was cancelled."
    : `Hello, ${studentName || "student"}!`;
}

window.runAlertDemo = runAlertDemo;
window.runConfirmDemo = runConfirmDemo;
window.runPromptDemo = runPromptDemo;

// Function declaration used by the scope demonstration.
function getScopeMessage() {
  var functionScopedValue = "var is function-scoped";
  let lexicalValue = "outer let value";
  const constantValue = "const cannot be reassigned";
  let blockMessage = "";

  {
    let blockScopedValue = "let is block-scoped";
    const blockConstant = "const is block-scoped too";
    blockMessage = `${blockScopedValue}; ${blockConstant}`;
  }

  // This inner function reads lexicalValue from its surrounding scope (closure).
  function readLexicalScope() {
    return `Lexical scope: inner function can read '${lexicalValue}'.`;
  }

  return `${functionScopedValue}.\n${blockMessage}.\n${constantValue}.\n${readLexicalScope()}\nGlobal var: ${canteenName}.`;
}

function getFunctionMessage() {
  // Function declaration.
  function declaredFunction() { return "function declaration"; }
  // Function expression.
  const expressionFunction = function () { return "function expression"; };
  // Arrow function.
  const arrowFunction = () => "arrow function";
  // Anonymous function callback and IIFE.
  const callbackResult = ["anonymous callback"].map(function (value) { return value; })[0];
  const iifeResult = (function () { return "IIFE (runs immediately)"; })();

  return [declaredFunction(), expressionFunction(), arrowFunction(), callbackResult, iifeResult].join("\n");
}

function toggleMobileNavigation() {
  const navigation = document.getElementById("mainNav");
  const toggleButton = document.getElementById("menuToggle");
  const isOpen = navigation.classList.toggle("open");
  toggleButton.setAttribute("aria-expanded", String(isOpen));
  toggleButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
}

function initialiseLibraries() {
  if (window.AOS) {
    window.AOS.init({ duration: 650, once: true, offset: 70, easing: "ease-out-cubic" });
  }

  if (window.Typewriter) {
    const typewriter = new window.Typewriter("#typewriterText", {
      loop: true,
      delay: 48,
      deleteSpeed: 24,
      cursor: ""
    });
    typewriter
      .typeString("Freshly made, just for you.")
      .pauseFor(1700)
      .deleteAll()
      .typeString("Your campus break, sorted.")
      .pauseFor(1700)
      .deleteAll()
      .typeString("Good food. Better study breaks.")
      .pauseFor(1700)
      .start();
  }

  if (window.particlesJS && document.getElementById("particles-js")) {
    window.particlesJS("particles-js", {
      particles: {
        number: { value: 25, density: { enable: true, value_area: 900 } },
        color: { value: ["#d9a16e", "#7da17b", "#e8c28f"] },
        shape: { type: "circle" },
        opacity: { value: 0.35, random: true },
        size: { value: 3, random: true },
        line_linked: { enable: false },
        move: { enable: true, speed: 0.8, direction: "none", random: true, straight: false, out_mode: "out" }
      },
      interactivity: {
        detect_on: "canvas",
        events: { onhover: { enable: true, mode: "bubble" }, onclick: { enable: false }, resize: true },
        modes: { bubble: { distance: 110, size: 4, duration: 1.2, opacity: 0.5, speed: 2 } }
      },
      retina_detect: true
    });
  }
}

function initialiseEventHandlers() {
  // addEventListener(): category filter uses event delegation.
  document.getElementById("categoryList").addEventListener("click", (event) => {
    const categoryButton = event.target.closest("[data-category]");
    if (categoryButton) setActiveCategory(categoryButton.dataset.category);
  });

  // input event: live search filters the food cards while the user types.
  document.getElementById("menuSearch").addEventListener("input", renderMenu);
  document.getElementById("menuSearch").addEventListener("focus", () => {
    document.querySelector(".search-box").classList.add("search-focused");
  });
  document.getElementById("menuSearch").addEventListener("blur", () => {
    document.querySelector(".search-box").classList.remove("search-focused");
  });

  // click event: menu cards use one delegated listener for all Add to Cart buttons.
  document.getElementById("foodGrid").addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add-to-cart]");
    if (addButton) addToCart(addButton.dataset.addToCart);
  });

  document.getElementById("resetMenuButton").addEventListener("click", () => {
    document.getElementById("menuSearch").value = "";
    setActiveCategory("All");
  });

  // Mouse events: a small interaction message changes while hovering over the menu.
  document.getElementById("foodGrid").addEventListener("mouseover", (event) => {
    const card = event.target.closest(".food-card");
    if (card) card.classList.add("card-hovering");
  });
  document.getElementById("foodGrid").addEventListener("mouseout", (event) => {
    const card = event.target.closest(".food-card");
    if (card && !card.contains(event.relatedTarget)) card.classList.remove("card-hovering");
  });

  document.getElementById("openCartButton").addEventListener("click", openCart);
  document.getElementById("closeCartButton").addEventListener("click", closeCart);
  document.getElementById("cartOverlay").addEventListener("click", closeCart);
  document.getElementById("cartContent").addEventListener("click", (event) => {
    const browseButton = event.target.closest("#emptyCartBrowseButton");
    if (browseButton) {
      closeCart();
      scrollToMenu();
      return;
    }

    const actionButton = event.target.closest("[data-cart-action]");
    if (actionButton) changeCartQuantity(actionButton.dataset.itemId, actionButton.dataset.cartAction);
  });

  document.getElementById("checkoutButton").addEventListener("click", beginCheckout);
  document.getElementById("closeCheckoutButton").addEventListener("click", () => closeModal("checkoutModal"));
  document.getElementById("checkoutModal").addEventListener("click", (event) => {
    if (event.target.id === "checkoutModal") closeModal("checkoutModal");
  });
  document.getElementById("checkoutForm").addEventListener("submit", createOrder);
  document.getElementById("doneButton").addEventListener("click", () => closeModal("successModal"));
  document.getElementById("successModal").addEventListener("click", (event) => {
    if (event.target.id === "successModal") closeModal("successModal");
  });

  // Focus and blur are attached to checkout fields as well as the menu search box.
  document.querySelectorAll("#checkoutForm input").forEach((input) => {
    input.addEventListener("focus", () => input.closest(".form-group").classList.add("field-focused"));
    input.addEventListener("blur", () => input.closest(".form-group").classList.remove("field-focused"));
  });

  document.getElementById("menuToggle").addEventListener("click", toggleMobileNavigation);
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      document.getElementById("mainNav").classList.remove("open");
      document.getElementById("menuToggle").setAttribute("aria-expanded", "false");
    });
  });

  // Keyboard events: Escape closes overlays and slash focuses the menu search.
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeCart();
      if (document.getElementById("checkoutModal").classList.contains("open")) closeModal("checkoutModal");
      if (document.getElementById("successModal").classList.contains("open")) closeModal("successModal");
      document.getElementById("mainNav").classList.remove("open");
      document.getElementById("menuToggle").setAttribute("aria-expanded", "false");
    }
    if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
      event.preventDefault();
      document.getElementById("menuSearch").focus();
      scrollToMenu();
    }
  });

  // Form submit, CustomEvent listener and a custom event triggered after checkout.
  document.addEventListener("canteen:orderPlaced", (event) => {
    showToast(`Order ${event.detail.orderId} created. Thank you, ${event.detail.customerName}!`);
  });

  // Faculty demonstration buttons.
  document.getElementById("scopeDemoButton").addEventListener("click", () => {
    document.getElementById("scopeDemoOutput").textContent = getScopeMessage();
  });
  document.getElementById("functionDemoButton").addEventListener("click", () => {
    document.getElementById("functionDemoOutput").textContent = getFunctionMessage();
  });

  const listenerTargetButton = document.getElementById("listenerTargetButton");
  const toggleListenerButton = document.getElementById("toggleListenerButton");
  const eventDemoOutput = document.getElementById("eventDemoOutput");

  // Named handler makes it possible to demonstrate removeEventListener().
  function demoListenerHandler() {
    eventDemoOutput.textContent = "addEventListener(): the listener is active and has just run.";
  }
  listenerTargetButton.addEventListener("click", demoListenerHandler);

  toggleListenerButton.addEventListener("click", () => {
    if (demoListenerIsActive) {
      listenerTargetButton.removeEventListener("click", demoListenerHandler);
      demoListenerIsActive = false;
      toggleListenerButton.textContent = "Add listener";
      eventDemoOutput.textContent = "removeEventListener(): listener removed. Click 'Fire listener' to test.";
    } else {
      listenerTargetButton.addEventListener("click", demoListenerHandler);
      demoListenerIsActive = true;
      toggleListenerButton.textContent = "Remove listener";
      eventDemoOutput.textContent = "addEventListener(): listener attached again.";
    }
  });

  document.getElementById("programmaticClickTarget").addEventListener("click", () => {
    eventDemoOutput.textContent = "click(): a button was clicked through JavaScript.";
  });
  document.getElementById("programmaticClickButton").addEventListener("click", () => {
    document.getElementById("programmaticClickTarget").click();
  });

  document.addEventListener("canteen:labDemo", (event) => {
    eventDemoOutput.textContent = `CustomEvent received: ${event.detail.message}`;
  });
  document.getElementById("dispatchCustomEventButton").addEventListener("click", () => {
    const customEvent = new CustomEvent("canteen:labDemo", {
      detail: { message: "Hello from dispatchEvent()!" }
    });
    document.dispatchEvent(customEvent);
  });

  const eventDemoInput = document.getElementById("eventDemoInput");
  eventDemoInput.addEventListener("input", (event) => {
    document.getElementById("inputEventOutput").textContent = `input event: ${event.target.value || "(empty)"}`;
  });
  eventDemoInput.addEventListener("focus", () => {
    document.getElementById("inputEventOutput").textContent = "focus event: field is active.";
  });
  eventDemoInput.addEventListener("blur", () => {
    document.getElementById("inputEventOutput").textContent += "\nblur event: field lost focus.";
  });
  eventDemoInput.addEventListener("keydown", (event) => {
    document.getElementById("inputEventOutput").textContent = `keyboard event: ${event.key}`;
  });

  document.getElementById("demoChangeSelect").addEventListener("change", (event) => {
    document.getElementById("changeEventOutput").textContent = `change event: selected ${event.target.value}.`;
  });
}

// IIFE (Immediately Invoked Function Expression): starts the website without a separate start button.
(function startCanteenWebsite() {
  renderMenu();
  renderCart();
  initialiseLibraries();
  initialiseEventHandlers();
})();

function clearCart() {

  if (Object.keys(cart).length === 0) return;

  // Confirm before deleting the customer's cart.
  if (!confirm("Are you sure you want to clear your cart?")) {
    return;
  }

  cart = {};

  saveCart();

  document.dispatchEvent(
    new CustomEvent("canteen:cartUpdated", {
      detail: {
        message: "Your cart has been cleared."
      }
    })
  );

  // Actual alert popup.
  alert("Your cart is now empty.");
}

function beginCheckout() {

  if (getCartItems().length === 0) return;

  closeCart();

  // Ask for optional instructions during actual checkout.
  const note = prompt(
    "Any special instructions for the canteen? (Optional)",
    checkoutSpecialInstructions
  );

  checkoutSpecialInstructions =
    note === null ? "" : note.trim();

  updateCheckoutSummary();

  openModal("checkoutModal");
}