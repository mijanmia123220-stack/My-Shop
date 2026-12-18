// দোকানের তথ্য: নিজের WhatsApp নম্বর দেশের কোডসহ লিখুন, যেমন 8801XXXXXXXXX।
const SHOP = {
  whatsapp:"01871697008",
  bkash: "01871697008",
   nagad: "01871697008"
};

const DEFAULT_PRODUCTS = [
  { id: 1, name: "টি-শার্ট", price: 450, emoji: "👕", image: "" },
  { id: 2, name: "জুতা", price: 1200, emoji: "👟", image: "" },
  { id: 3, name: "ঘড়ি", price: 850, emoji: "⌚", image: "" },
  { id: 4, name: "ব্যাগ", price: 950, emoji: "🎒", image: "" }
];

const PRODUCT_KEY = "mijanShopProducts";
const ORDER_KEY = "mijanShopOrders";

function loadProducts() {
  try {
    const saved = JSON.parse(localStorage.getItem(PRODUCT_KEY));
    if (Array.isArray(saved)) return saved;
  } catch (error) {
    console.warn("Saved product data could not be read.", error);
  }
  localStorage.setItem(PRODUCT_KEY, JSON.stringify(DEFAULT_PRODUCTS));
  return [...DEFAULT_PRODUCTS];
}

let products = loadProducts();
let cart = [];

document.getElementById("bkashNumber").textContent = SHOP.bkash;
document.getElementById("nagadNumber").textContent = SHOP.nagad;

function showProducts() {
  const productList = document.getElementById("productList");
  productList.replaceChildren();

  products.filter((p) => p.active !== false).forEach((product) => {
    const card = document.createElement("article");
    card.className = "product";

    const photo = document.createElement("div");
    photo.className = "product-photo";
    if (product.image) {
      const img = document.createElement("img");
      img.src = product.image;
      img.alt = product.name;
      img.loading = "lazy";
      img.onerror = () => { photo.textContent = product.emoji || "🛍️"; };
      photo.appendChild(img);
    } else {
      photo.textContent = product.emoji || "🛍️";
    }

    const name = document.createElement("h3");
    name.textContent = product.name;

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = `৳${Number(product.price).toLocaleString("en-BD")}`;

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "কার্টে যোগ করুন";
    button.addEventListener("click", () => addToCart(product.id));

    card.append(photo, name, price, button);
    productList.appendChild(card);
  });
}

function addToCart(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  const existing = cart.find((item) => item.id === id);
  if (existing) existing.quantity += 1;
  else cart.push({ ...product, quantity: 1 });
  showCart();
}

function removeItem(id) {
  cart = cart.filter((item) => item.id !== id);
  showCart();
}

function showCart() {
  const cartItems = document.getElementById("cartItems");
  cartItems.replaceChildren();

  if (cart.length === 0) {
    cartItems.textContent = "আপনার কার্ট খালি।";
  } else {
    cart.forEach((item) => {
      const row = document.createElement("div");
      row.className = "cart-item";
      const details = document.createElement("span");
      details.textContent = `${item.name} — ৳${item.price} × ${item.quantity}`;
      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.className = "remove-button";
      removeButton.textContent = "বাদ দিন";
      removeButton.addEventListener("click", () => removeItem(item.id));
      row.append(details, removeButton);
      cartItems.appendChild(row);
    });
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  document.getElementById("total").textContent = total.toLocaleString("en-BD");
}

document.getElementById("orderForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const formMessage = document.getElementById("formMessage");
  formMessage.textContent = "";

  if (cart.length === 0) {
    formMessage.textContent = "অর্ডারের আগে কার্টে অন্তত একটি পণ্য যোগ করুন।";
    return;
  }

  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const address = document.getElementById("customerAddress").value.trim();
  const payment = document.getElementById("paymentMethod").value;
  const deliveryArea = document.getElementById("deliveryArea").value;
  const transaction = document.getElementById("transactionId").value.trim();

  if (!/^01[3-9]\d{8}$/.test(phone)) {
    formMessage.textContent = "সঠিক বাংলাদেশি মোবাইল নম্বর লিখুন।";
    return;
  }
  if (!deliveryArea) {
    formMessage.textContent = "ডেলিভারির এলাকা নির্বাচন করুন।";
    return;
  }
  if ((payment === "বিকাশ" || payment === "নগদ") && !transaction) {
    formMessage.textContent = "বিকাশ/নগদ পেমেন্ট করলে Transaction ID লিখুন।";
    return;
  }
  if (!/^8801[3-9]\d{8}$/.test(SHOP.whatsapp)) {
    formMessage.textContent = "script.js ফাইলে SHOP.whatsapp-এ নিজের WhatsApp নম্বর বসান।";
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = deliveryArea === "inside" ? 80 : 130;
  const total = subtotal + deliveryFee;
  const deliveryLabel = deliveryArea === "inside" ? "ঢাকার ভিতরে" : "ঢাকার বাইরে";
  const order = {
    id: `MJ-${Date.now()}`,
    createdAt: new Date().toISOString(),
    name, phone, address, payment, deliveryArea, deliveryLabel, deliveryFee, subtotal,
    transaction: transaction || "প্রযোজ্য নয়",
    items: cart.map(({ id, name, price, quantity }) => ({ id, name, price, quantity })),
    total,
    status: "নতুন"
  };

  // এই ডেমো অর্ডারটি শুধু এই ব্রাউজারের localStorage-এ থাকে।
  try {
    const orders = JSON.parse(localStorage.getItem(ORDER_KEY) || "[]");
    orders.unshift(order);
    localStorage.setItem(ORDER_KEY, JSON.stringify(orders));
  } catch (error) {
    formMessage.textContent = "এই ব্রাউজারে অর্ডার সংরক্ষণ করা যায়নি।";
    return;
  }

  const lines = order.items.map(
    (item) => `${item.name} | পরিমাণ: ${item.quantity} | দাম: ৳${item.price * item.quantity}`
  );
  const message = [
    "নতুন অর্ডার!",
    `অর্ডার নম্বর: ${order.id}`,
    "",
    `কাস্টমারের নাম: ${name}`,
    `মোবাইল: ${phone}`,
    `ঠিকানা: ${address}`,
    "",
    "পণ্যসমূহ:",
    ...lines,
    "",
    `পণ্যের দাম: ৳${subtotal}`,
    `ডেলিভারি (${deliveryLabel}): ৳${deliveryFee}`,
    `সর্বমোট বিল: ৳${total}`,
    `পেমেন্ট: ${payment}`,
    `Transaction ID: ${order.transaction}`
  ].join("\n");

  const whatsappURL = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(message)}`;
  window.open(whatsappURL, "_blank", "noopener,noreferrer");
  formMessage.textContent = "অর্ডারের তথ্য এই ব্রাউজারে রাখা হয়েছে। WhatsApp খুললে Send চাপুন।";
});

showProducts();
showCart();
