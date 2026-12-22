// 1. Variables & Scope
const canteenName = "Campus Canteen";
const gstRate = 0.05;
var legacyNote = "var example";
let customerName = "Guest";
let cart = [];

function exploreScope() {
  let item = "Masala Dosa";
  var price = 60;
  let blockMsg = "";

  if (true) {
    let discount = 10;
    const tax = 5;
    blockMsg = "Block: discount=" + discount + ", tax=" + tax;
  }

  function inner() {
    return "Lexical: " + item + " costs ₹" + price;
  }

  const output = canteenName + " | " + blockMsg + " | " + inner();
  console.log(output);
  document.getElementById("scopeResult").innerText = output;
}

// 2. Functions
function calcSubtotal(price, qty) {
  return price * qty;
}

const calcGST = function (amount) {
  return amount * gstRate;
};

const calcDiscount = (amount) => (amount >= 200 ? amount * 0.1 : 0);

function welcome() {
  console.log("Welcome to " + canteenName);
}

(function () {
  console.log("Canteen app initialized (IIFE)");
})();

// Menu items
const menu = [
  { id: 1, name: "Veg Fried Rice", price: 80 },
  { id: 2, name: "Chicken Biryani", price: 150 },
  { id: 3, name: "Masala Dosa", price: 60 },
  { id: 4, name: "Sandwich", price: 50 },
  { id: 5, name: "Fresh Juice", price: 40 }
];

function showMenu(list = menu) {
  const box = document.getElementById("menuList");
  box.innerHTML = "";

  list.forEach((item) => {
    const div = document.createElement("div");
    div.className = "food-item";
    div.innerHTML = `<b>${item.name}</b> - ₹${item.price}
      <button class="addBtn" data-id="${item.id}">Add to Cart</button>`;

    div.addEventListener("mouseover", () => (div.style.background = "#eef6ff"));
    div.addEventListener("mouseout", () => (div.style.background = "white"));
    div.addEventListener("dblclick", () => alert(item.name + " - ₹" + item.price));
    div.querySelector(".addBtn").addEventListener("click", () => addToCart(item.id));

    box.appendChild(div);
  });
}

function addToCart(id) {
  const food = menu.find((m) => m.id === id);
  const found = cart.find((c) => c.id === id);

  if (found) {
    found.qty += 1;
  } else {
    cart.push({ id: food.id, name: food.name, price: food.price, qty: 1 });
  }

  showCart();
  document.dispatchEvent(new CustomEvent("cartUpdated", { detail: food.name }));
}

function changeQty(id, qty) {
  const n = Number(qty);
  if (n <= 0) {
    removeItem(id);
    return;
  }
  const item = cart.find((c) => c.id === id);
  if (item) item.qty = n;
  showCart();
}

function removeItem(id) {
  cart = cart.filter((c) => c.id !== id);
  showCart();
}

function showCart() {
  const list = document.getElementById("cartList");
  list.innerHTML = "";
  let total = 0;

  cart.forEach((item) => {
    const sub = calcSubtotal(item.price, item.qty);
    total += sub;

    const li = document.createElement("li");
    li.innerHTML = `
      ${item.name} (₹${item.price}) x
      <input type="number" min="1" value="${item.qty}" style="width:50px">
      = ₹${sub}
      <button>Remove</button>
    `;

    li.querySelector("input").addEventListener("change", (e) => changeQty(item.id, e.target.value));
    li.querySelector("button").addEventListener("click", () => removeItem(item.id));
    list.appendChild(li);
  });

  const gst = calcGST(total);
  const discount = calcDiscount(total);
  const finalBill = total + gst - discount;

  document.getElementById("subtotal").innerText = total.toFixed(2);
  document.getElementById("gst").innerText = gst.toFixed(2);
  document.getElementById("discount").innerText = discount.toFixed(2);
  document.getElementById("finalBill").innerText = finalBill.toFixed(2);
}

// 4. Event triggers
function inlineHandler() {
  document.getElementById("triggerResult").innerText = "Inline event triggered";
}

function triggerHandler() {
  document.getElementById("triggerResult").innerText = "addEventListener triggered";
}

document.addEventListener("DOMContentLoaded", () => {
  showMenu();

  document.getElementById("btnDecl").onclick = () => {
    document.getElementById("fnResult").innerText = "Subtotal (80x2) = " + calcSubtotal(80, 2);
  };
  document.getElementById("btnExpr").onclick = () => {
    document.getElementById("fnResult").innerText = "GST (500) = " + calcGST(500);
  };
  document.getElementById("btnArrow").onclick = () => {
    document.getElementById("fnResult").innerText = "Discount (500) = " + calcDiscount(500);
  };
  document.getElementById("btnAnon").addEventListener("click", function () {
    welcome();
    document.getElementById("fnResult").innerText = "Anonymous callback ran (check console)";
  });
  document.getElementById("btnIife").onclick = () => {
    document.getElementById("fnResult").innerText = "IIFE ran on page load";
  };

  // Events
  const studentInput = document.getElementById("studentInput");
  studentInput.addEventListener("focus", () => (studentInput.style.background = "#fffbe6"));
  studentInput.addEventListener("blur", () => (studentInput.style.background = "white"));

  document.getElementById("orderForm").addEventListener("submit", (e) => {
    e.preventDefault();
    document.getElementById("eventResult").innerText = "Form submitted: " + studentInput.value;
  });

  document.getElementById("searchBox").addEventListener("input", (e) => {
    const q = e.target.value.toLowerCase();
    showMenu(menu.filter((m) => m.name.toLowerCase().includes(q)));
  });

  document.addEventListener("keydown", (e) => {
    console.log("Key pressed:", e.key);
  });

  document.getElementById("btnMouse").onclick = () => {
    document.getElementById("eventResult").innerText = "Hover or double-click a food card";
  };
  document.getElementById("btnKeyboard").onclick = () => document.getElementById("searchBox").focus();
  document.getElementById("btnForm").onclick = () => studentInput.focus();

  // Triggers
  const triggerBtn = document.getElementById("triggerBtn");
  triggerBtn.addEventListener("click", triggerHandler);

  document.getElementById("removeBtn").onclick = () => {
    triggerBtn.removeEventListener("click", triggerHandler);
    document.getElementById("triggerResult").innerText = "Listener removed";
  };

  document.getElementById("autoCartBtn").onclick = () => {
    document.querySelector(".addBtn").click();
  };

  document.getElementById("customBtn").onclick = () => {
    document.dispatchEvent(new CustomEvent("orderPlaced", { detail: { orderId: 101 } }));
  };

  document.addEventListener("cartUpdated", (e) => {
    document.getElementById("statusMsg").innerText = "Added: " + e.detail;
  });

  document.addEventListener("orderPlaced", (e) => {
    document.getElementById("triggerResult").innerText = "Custom event orderPlaced #" + e.detail.orderId;
  });

  // Popups
  document.getElementById("alertBtn").onclick = () => alert("Order placed successfully!");
  document.getElementById("confirmBtn").onclick = () => {
    console.log(confirm("Confirm order?") ? "Order Confirmed" : "Order Cancelled");
  };
  document.getElementById("promptBtn").onclick = () => {
    const name = prompt("Enter your name:");
    if (name) {
      customerName = name;
      document.getElementById("customerNameText").innerText = customerName;
    }
  };

  // Place order
  document.getElementById("placeOrderBtn").onclick = () => {
    if (cart.length === 0) {
      alert("Cart is empty!");
      return;
    }
    if (!confirm("Do you want to place the order?")) return;

    const name = prompt("Enter your name:", customerName);
    if (name) {
      customerName = name;
      document.getElementById("customerNameText").innerText = customerName;
    }

    alert("Order placed successfully for " + customerName + "!");
    cart = [];
    showCart();
  };
});
