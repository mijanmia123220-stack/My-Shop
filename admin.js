// প্রাথমিক Admin password: ChangeThis123!
// নিজের পাসওয়ার্ড দিতে নিচের মানটি পরিবর্তন করুন। এই password JavaScript ফাইলে দেখা যায়,
// তাই এটি প্রকৃত নিরাপত্তা নয়। Production-এ Firebase Authentication/Backend ব্যবহার করুন।
const ADMIN_PASSWORD = "ChangeThis123!";

const adminLoginForm = document.getElementById("adminLoginForm");
adminLoginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const entered = document.getElementById("adminPassword").value;
  const message = document.getElementById("loginMessage");
  if (entered === ADMIN_PASSWORD) {
    document.getElementById("adminLogin").hidden = true;
    document.getElementById("adminContent").hidden = false;
  } else {
    message.textContent = "পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।";
    document.getElementById("adminPassword").value = "";
    document.getElementById("adminPassword").focus();
  }
});

const PRODUCT_KEY = "mijanShopProducts";
const ORDER_KEY = "mijanShopOrders";

const DEFAULT_PRODUCTS = [
  { id: 1, name: "টি-শার্ট", price: 450, emoji: "👕", image: "" },
  { id: 2, name: "জুতা", price: 1200, emoji: "👟", image: "" },
  { id: 3, name: "ঘড়ি", price: 850, emoji: "⌚", image: "" },
  { id: 4, name: "ব্যাগ", price: 950, emoji: "🎒", image: "" }
];

function readArray(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(value)) return value;
  } catch (error) {
    console.warn(`Could not read ${key}`, error);
  }
  localStorage.setItem(key, JSON.stringify(fallback));
  return [...fallback];
}

let products = readArray(PRODUCT_KEY, DEFAULT_PRODUCTS);
let orders = readArray(ORDER_KEY, []);

const productForm = document.getElementById("productForm");
const productId = document.getElementById("productId");
const productName = document.getElementById("productName");
const productPrice = document.getElementById("productPrice");
const productEmoji = document.getElementById("productEmoji");
const productImage = document.getElementById("productImage");

function saveProducts() {
  localStorage.setItem(PRODUCT_KEY, JSON.stringify(products));
  renderAll();
}

function renderStats() {
  document.getElementById("productCount").textContent = products.length;
  document.getElementById("orderCount").textContent = orders.length;
  document.getElementById("newOrderCount").textContent =
    orders.filter((order) => order.status === "নতুন").length;
}

function renderProducts() {
  const tbody = document.getElementById("productsTable");
  tbody.replaceChildren();

  if (!products.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.className = "empty";
    cell.textContent = "এখনো কোনো পণ্য নেই।";
    row.appendChild(cell);
    tbody.appendChild(row);
    return;
  }

  products.forEach((product) => {
    const row = document.createElement("tr");
    const nameCell = document.createElement("td");
    nameCell.textContent = `${product.emoji || "🛍️"} ${product.name}`;
    const priceCell = document.createElement("td");
    priceCell.textContent = `৳${Number(product.price).toLocaleString("en-BD")}`;
    const activeCell = document.createElement("td");
    activeCell.textContent = product.active === false ? "লুকানো" : "দেখানো";
    const actionCell = document.createElement("td");

    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "small-button";
    edit.textContent = "এডিট";
    edit.addEventListener("click", () => startEdit(product.id));

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "small-button muted";
    toggle.textContent = product.active === false ? "দেখাও" : "লুকাও";
    toggle.addEventListener("click", () => {
      product.active = product.active === false;
      saveProducts();
    });

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "small-button danger";
    remove.textContent = "মুছুন";
    remove.addEventListener("click", () => deleteProduct(product.id));

    actionCell.append(edit, toggle, remove);
    row.append(nameCell, priceCell, activeCell, actionCell);
    tbody.appendChild(row);
  });
}

function startEdit(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  productId.value = product.id;
  productName.value = product.name;
  productPrice.value = product.price;
  productEmoji.value = product.emoji || "🛍️";
  productImage.value = product.image || "";
  document.getElementById("formTitle").textContent = "পণ্য এডিট করুন";
  document.getElementById("saveButton").textContent = "পরিবর্তন সংরক্ষণ";
  document.getElementById("cancelEdit").hidden = false;
  productName.focus();
}

function resetProductForm() {
  productForm.reset();
  productId.value = "";
  productEmoji.value = "🛍️";
  document.getElementById("formTitle").textContent = "নতুন পণ্য যোগ করুন";
  document.getElementById("saveButton").textContent = "পণ্য সংরক্ষণ করুন";
  document.getElementById("cancelEdit").hidden = true;
}

function deleteProduct(id) {
  if (!confirm("এই পণ্যটি মুছে ফেলতে চান?")) return;
  products = products.filter((item) => item.id !== id);
  saveProducts();
  resetProductForm();
}

productForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = productName.value.trim();
  const price = Number(productPrice.value);
  const emoji = productEmoji.value.trim() || "🛍️";
  const image = productImage.value.trim();

  if (!name || !Number.isFinite(price) || price <= 0) {
    document.getElementById("productMessage").textContent =
      "পণ্যের নাম ও সঠিক দাম দিন।";
    return;
  }

  if (image && !/^https?:\/\//i.test(image)) {
    document.getElementById("productMessage").textContent =
      "ছবির URL অবশ্যই http:// অথবা https:// দিয়ে শুরু হতে হবে।";
    return;
  }

  if (productId.value) {
    const existing = products.find((item) => item.id === Number(productId.value));
    if (existing) Object.assign(existing, { name, price, emoji, image });
  } else {
    products.push({
      id: Date.now(),
      name, price, emoji, image,
      active: true
    });
  }

  saveProducts();
  resetProductForm();
  document.getElementById("productMessage").textContent = "পণ্য সংরক্ষণ হয়েছে।";
});

document.getElementById("cancelEdit").addEventListener("click", resetProductForm);

function renderOrders() {
  const tbody = document.getElementById("ordersTable");
  tbody.replaceChildren();

  if (!orders.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 6;
    cell.className = "empty";
    cell.textContent = "এখনো কোনো স্থানীয় অর্ডার নেই।";
    row.appendChild(cell);
    tbody.appendChild(row);
    return;
  }

  orders.forEach((order) => {
    const row = document.createElement("tr");
    const idCell = document.createElement("td");
    idCell.textContent = `${order.id}\n${new Date(order.createdAt).toLocaleString("bn-BD")}`;

    const customerCell = document.createElement("td");
    customerCell.textContent = `${order.name}\n${order.phone}\n${order.address}`;

    const itemsCell = document.createElement("td");
    const itemSummary = (order.items || [])
      .map((item) => `${item.name} × ${item.quantity}`)
      .join(", ");
    const deliveryText = order.deliveryFee != null
      ? `\nডেলিভারি (${order.deliveryLabel || "এলাকা"}): ৳${Number(order.deliveryFee).toLocaleString("en-BD")}`
      : "";
    itemsCell.textContent = `${itemSummary}\nপণ্যের দাম: ৳${Number(order.subtotal ?? order.total).toLocaleString("en-BD")}${deliveryText}\nসর্বমোট: ৳${Number(order.total).toLocaleString("en-BD")}`;

    const paymentCell = document.createElement("td");
    paymentCell.textContent =
      `${order.payment}\nTrxID: ${order.transaction || "নেই"}`;

    const statusCell = document.createElement("td");
    const select = document.createElement("select");
    select.className = "status-select";
    ["নতুন", "যাচাই হচ্ছে", "নিশ্চিত", "পাঠানো হয়েছে", "সম্পন্ন", "বাতিল"].forEach((status) => {
      const option = document.createElement("option");
      option.value = status;
      option.textContent = status;
      select.appendChild(option);
    });
    select.value = order.status || "নতুন";
    select.addEventListener("change", () => {
      order.status = select.value;
      localStorage.setItem(ORDER_KEY, JSON.stringify(orders));
      renderStats();
    });
    statusCell.appendChild(select);

    const actionCell = document.createElement("td");
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "small-button danger";
    remove.textContent = "মুছুন";
    remove.addEventListener("click", () => {
      if (!confirm("এই অর্ডারটি মুছে ফেলবেন?")) return;
      orders = orders.filter((item) => item.id !== order.id);
      localStorage.setItem(ORDER_KEY, JSON.stringify(orders));
      renderAll();
    });
    actionCell.appendChild(remove);

    row.append(idCell, customerCell, itemsCell, paymentCell, statusCell, actionCell);
    tbody.appendChild(row);
  });
}

document.getElementById("clearOrders").addEventListener("click", () => {
  if (!orders.length) return;
  if (!confirm("সব অর্ডার মুছে ফেলতে চান? এই কাজ ফেরানো যাবে না।")) return;
  orders = [];
  localStorage.setItem(ORDER_KEY, JSON.stringify(orders));
  renderAll();
  document.getElementById("orderMessage").textContent = "সব স্থানীয় অর্ডার মুছে ফেলা হয়েছে।";
});

function renderAll() {
  renderStats();
  renderProducts();
  renderOrders();
}

renderAll();
