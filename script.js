// 1. VARIABLES & SCOPE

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


// 2. FUNCTIONS

function calcSubtotal(price, qty) {
  return price * qty;
}

const calcGST = function (amount) {
  return amount * gstRate;
};

const calcDiscount = (amount) =>
  (amount >= 200 ? amount * 0.1 : 0);

function welcome() {
  console.log("Welcome to " + canteenName);
}

(function () {
  console.log("Canteen app initialized (IIFE)");
})();


// 3. MENU ITEMS

const menu = [
  { id: 1, name: "Veg Fried Rice", price: 80 },
  { id: 2, name: "Chicken Biryani", price: 150 },
  { id: 3, name: "Masala Dosa", price: 60 },
  { id: 4, name: "Sandwich", price: 50 },
  { id: 5, name: "Fresh Juice", price: 40 }
];


// 4. DISPLAY MENU
// VANILLA TILT.JS IMPLEMENTATION

function showMenu(list = menu) {

  const box = document.getElementById("menuList");

  // Remove previous tilt effects before refreshing
  box.querySelectorAll(".food-item").forEach((card) => {

    if (card.vanillaTilt) {
      card.vanillaTilt.destroy();
    }

  });

  box.innerHTML = "";

  list.forEach((item) => {

    const div = document.createElement("div");

    div.className = "food-item";

    div.innerHTML = `
      <b>${item.name}</b> - ₹${item.price}

      <button class="addBtn" data-id="${item.id}">
        Add to Cart
      </button>
    `;

    // Mouse events
    div.addEventListener("mouseover", () => {
      div.style.background = "#eef6ff";
    });

    div.addEventListener("mouseout", () => {
      div.style.background = "white";
    });

    // Double click event
    div.addEventListener("dblclick", () => {
      alert(item.name + " - ₹" + item.price);
    });

    // Add to cart
    div.querySelector(".addBtn").addEventListener("click", () => {
      addToCart(item.id);
    });

    box.appendChild(div);

    // Vanilla Tilt effect
    if (window.VanillaTilt) {

      VanillaTilt.init(div, {
        max: 12,
        speed: 400,
        glare: true,
        "max-glare": 0.2
      });

    }

  });

  // Refresh scroll animations after menu update
  if (window.AOS) {
    AOS.refreshHard();
  }

}


// 5. ADD TO CART

function addToCart(id) {

  const food = menu.find((m) => m.id === id);

  if (!food) return;

  const found = cart.find((c) => c.id === id);

  if (found) {

    found.qty += 1;

  } else {

    cart.push({
      id: food.id,
      name: food.name,
      price: food.price,
      qty: 1
    });

  }

  showCart();

  document.dispatchEvent(
    new CustomEvent("cartUpdated", {
      detail: food.name
    })
  );

}


// 6. CHANGE QUANTITY

function changeQty(id, qty) {

  const n = Number(qty);

  if (!Number.isFinite(n)) return;

  if (n <= 0) {

    removeItem(id);
    return;

  }

  const item = cart.find((c) => c.id === id);

  if (item) {

    item.qty = Math.floor(n);

  }

  showCart();

}


// 7. REMOVE ITEM

function removeItem(id) {

  cart = cart.filter((c) => c.id !== id);

  showCart();

}


// 8. DISPLAY CART AND CALCULATE BILL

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

      <input
        type="number"
        min="1"
        step="1"
        value="${item.qty}"
        style="width:50px"
      >

      = ₹${sub}

      <button>Remove</button>
    `;

    // Quantity change event
    li.querySelector("input").addEventListener("change", (e) => {

      changeQty(item.id, e.target.value);

    });

    // Remove button event
    li.querySelector("button").addEventListener("click", () => {

      removeItem(item.id);

    });

    list.appendChild(li);

  });

  const gst = calcGST(total);

  const discount = calcDiscount(total);

  const finalBill = total + gst - discount;

  document.getElementById("subtotal").innerText =
    total.toFixed(2);

  document.getElementById("gst").innerText =
    gst.toFixed(2);

  document.getElementById("discount").innerText =
    discount.toFixed(2);

  document.getElementById("finalBill").innerText =
    finalBill.toFixed(2);

}


// 9. EVENT TRIGGERS

function inlineHandler() {

  document.getElementById("triggerResult").innerText =
    "Inline event triggered";

}

function triggerHandler() {

  document.getElementById("triggerResult").innerText =
    "addEventListener triggered";

}


// 10. MAIN DOM CONTENT LOADED

document.addEventListener("DOMContentLoaded", () => {


  // ===================================
  // LIBRARY 1: TYPEWRITER.JS
  // ===================================

  const typewriterElement =
    document.getElementById("typewriterText");

  if (window.Typewriter && typewriterElement) {

    const writer = new Typewriter(typewriterElement, {
      loop: true,
      delay: 60,
      deleteSpeed: 35,
      cursor: "|"
    });

    writer
      .typeString("Welcome to RGUKT Canteen!")
      .pauseFor(1500)
      .deleteAll()

      .typeString("Order Your Favourite Food!")
      .pauseFor(1500)
      .deleteAll()

      .typeString("Fresh Food, Happy Campus!")
      .pauseFor(1500)
      .deleteAll()

      .start();

  } else if (typewriterElement) {

    typewriterElement.innerText =
      "Order Your Favourite Food!";

  }


  // ===================================
  // LIBRARY 2: PARTICLES.JS
  // ===================================

  if (window.particlesJS &&
      document.getElementById("particles-js")) {

    particlesJS("particles-js", {

      particles: {

        number: {
          value: 50,
          density: {
            enable: true,
            value_area: 800
          }
        },

        color: {
          value: "#ffffff"
        },

        shape: {
          type: "circle"
        },

        opacity: {
          value: 0.5,
          random: true
        },

        size: {
          value: 3,
          random: true
        },

        line_linked: {
          enable: true,
          distance: 140,
          color: "#ffffff",
          opacity: 0.3,
          width: 1
        },

        move: {
          enable: true,
          speed: 2,
          direction: "none",
          random: false,
          straight: false,
          out_mode: "out"
        }

      },

      interactivity: {

        detect_on: "canvas",

        events: {

          onhover: {
            enable: true,
            mode: "grab"
          },

          onclick: {
            enable: true,
            mode: "push"
          },

          resize: true

        },

        modes: {

          grab: {
            distance: 140,
            line_linked: {
              opacity: 0.7
            }
          },

          push: {
            particles_nb: 4
          }

        }

      },

      retina_detect: true

    });

  }


  // ===================================
  // LIBRARY 3: VANILLA TILT.JS
  // ===================================

  // Menu cards are initialized inside showMenu().
  // This also reapplies the effect after searching.

  showMenu();

  showCart();


  // ===================================
  // LIBRARY 4: AOS
  // ANIMATE ON SCROLL
  // ===================================

  if (window.AOS) {

    AOS.init({

      duration: 700,
      offset: 70,
      once: true

    });

  }


  // ===================================
  // 11. FUNCTION BUTTONS
  // ===================================

  document.getElementById("btnDecl").onclick = () => {

    document.getElementById("fnResult").innerText =
      "Subtotal (80x2) = " + calcSubtotal(80, 2);

  };


  document.getElementById("btnExpr").onclick = () => {

    document.getElementById("fnResult").innerText =
      "GST (500) = " + calcGST(500);

  };


  document.getElementById("btnArrow").onclick = () => {

    document.getElementById("fnResult").innerText =
      "Discount (500) = " + calcDiscount(500);

  };


  document.getElementById("btnAnon").addEventListener("click", function () {

    welcome();

    document.getElementById("fnResult").innerText =
      "Anonymous callback ran (check console)";

  });


  document.getElementById("btnIife").onclick = () => {

    document.getElementById("fnResult").innerText =
      "IIFE ran on page load";

  };


  // ===================================
  // 12. EVENTS
  // ===================================

  const studentInput =
    document.getElementById("studentInput");


  // Focus event
  studentInput.addEventListener("focus", () => {

    studentInput.style.background = "#fffbe6";

  });


  // Blur event
  studentInput.addEventListener("blur", () => {

    studentInput.style.background = "white";

  });


  // Form submit event
  document.getElementById("orderForm").addEventListener("submit", (e) => {

    e.preventDefault();

    document.getElementById("eventResult").innerText =
      "Form submitted: " + studentInput.value;

  });


  // Search food event
  document.getElementById("searchBox").addEventListener("input", (e) => {

    const q = e.target.value.toLowerCase();

    const filteredMenu = menu.filter((m) =>
      m.name.toLowerCase().includes(q)
    );

    showMenu(filteredMenu);

  });


  // Keyboard event
  document.addEventListener("keydown", (e) => {

    console.log("Key pressed:", e.key);

  });


  // Mouse event button
  document.getElementById("btnMouse").onclick = () => {

    document.getElementById("eventResult").innerText =
      "Hover or double-click a food card";

  };


  // Keyboard event button
  document.getElementById("btnKeyboard").onclick = () => {

    document.getElementById("searchBox").focus();

  };


  // Form event button
  document.getElementById("btnForm").onclick = () => {

    studentInput.focus();

  };


  // ===================================
  // 13. EVENT TRIGGERS
  // ===================================

  const triggerBtn =
    document.getElementById("triggerBtn");


  triggerBtn.addEventListener("click", triggerHandler);


  // Remove event listener
  document.getElementById("removeBtn").onclick = () => {

    triggerBtn.removeEventListener("click", triggerHandler);

    document.getElementById("triggerResult").innerText =
      "Listener removed";

  };


  // Automatically add first visible food item
  document.getElementById("autoCartBtn").onclick = () => {

    const firstButton =
      document.querySelector("#menuList .addBtn");

    if (firstButton) {

      firstButton.click();

    } else {

      document.getElementById("triggerResult").innerText =
        "No food items available";

    }

  };


  // Custom event
  document.getElementById("customBtn").onclick = () => {

    document.dispatchEvent(
      new CustomEvent("orderPlaced", {
        detail: {
          orderId: 101
        }
      })
    );

  };


  // Cart updated event listener
  document.addEventListener("cartUpdated", (e) => {

    document.getElementById("statusMsg").innerText =
      "Added: " + e.detail;

  });


  // Custom order placed event listener
  document.addEventListener("orderPlaced", (e) => {

    document.getElementById("triggerResult").innerText =
      "Custom event orderPlaced #" + e.detail.orderId;

  });


  // ===================================
  // 14. POPUP BOXES
  // ===================================

  // Alert box
  document.getElementById("alertBtn").onclick = () => {

    alert("Order placed successfully!");

  };


  // Confirm box
  document.getElementById("confirmBtn").onclick = () => {

    console.log(
      confirm("Confirm order?")
        ? "Order Confirmed"
        : "Order Cancelled"
    );

  };


  // Prompt box
  document.getElementById("promptBtn").onclick = () => {

    const name = prompt("Enter your name:");

    if (name && name.trim() !== "") {

      customerName = name.trim();

      document.getElementById("customerNameText").innerText =
        customerName;

    }

  };


  // ===================================
  // 15. PLACE ORDER
  // ===================================

  document.getElementById("placeOrderBtn").onclick = () => {

    // Check empty cart
    if (cart.length === 0) {

      alert("Cart is empty!");

      return;

    }


    // Confirm order
    if (!confirm("Do you want to place the order?")) {

      return;

    }


    // Enter customer name
    const name = prompt("Enter your name:", customerName);

    if (name && name.trim() !== "") {

      customerName = name.trim();

      document.getElementById("customerNameText").innerText =
        customerName;

    }


    // Successful order
    alert("Order placed successfully for " + customerName + "!");


    // Clear cart
    cart = [];

    showCart();

    document.getElementById("statusMsg").innerText =
      "Order placed successfully!";

  }

});