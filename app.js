// LocalStorage keys
const LS_MENU_ITEMS = "restaurant_menu_items";
const LS_ORDERS = "restaurant_orders";

// In-memory state
let menuItems = [];
let cart = [];
let orders = [];

// DOM references
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll(".page-section");

const menuListEl = document.getElementById("menu-list");

const cartEmptyEl = document.getElementById("cart-empty");
const cartTableEl = document.getElementById("cart-table");
const cartBodyEl = document.getElementById("cart-body");
const cartTotalEl = document.getElementById("cart-total");

const clearCartBtn = document.getElementById("clear-cart-btn");
const printBillBtn = document.getElementById("print-bill-btn");
const payNowBtn = document.getElementById("pay-now-btn");

const payModalEl = document.getElementById("pay-modal");
const payTotalEl = document.getElementById("pay-total");
const markPaidBtn = document.getElementById("mark-paid-btn");
const cancelPayBtn = document.getElementById("cancel-pay-btn");

const printableBillEl = document.getElementById("printable-bill");

// Reports
const reportMonthInput = document.getElementById("report-month");
const reportSummaryEl = document.getElementById("report-summary");
const reportTableBodyEl = document.getElementById("report-table-body");
const exportCsvBtn = document.getElementById("export-csv-btn");

// Manage menu
const menuForm = document.getElementById("menu-form");
const menuFormTitle = document.getElementById("menu-form-title");
const menuItemIdInput = document.getElementById("menu-item-id");
const menuNameInput = document.getElementById("menu-name");
const menuPriceInput = document.getElementById("menu-price");
const menuCategoryInput = document.getElementById("menu-category");
const menuImageInput = document.getElementById("menu-image");
const menuSaveBtn = document.getElementById("menu-save-btn");
const menuResetBtn = document.getElementById("menu-reset-btn");
const manageMenuBodyEl = document.getElementById("manage-menu-body");

// ---------- Utility helpers ----------

function safeParse(json, fallback) {
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? v : fallback;
  } catch {
    return fallback;
  }
}

function formatCurrency(amount) {
  return "₹" + amount.toFixed(2);
}

function getMonthKey(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// ---------- Storage ----------

function loadMenuItems() {
  const stored = localStorage.getItem(LS_MENU_ITEMS);
  if (!stored) {
    // Seed default menu items
    menuItems = [
      {
        id: generateId(),
        name: "Dosa",
        price: 60,
        category: "Tiffin",
        imageUrl:
          "https://images.pexels.com/photos/6287526/pexels-photo-6287526.jpeg?auto=compress&cs=tinysrgb&w=400",
      },
      {
        id: generateId(),
        name: "Vada",
        price: 25,
        category: "Snacks",
        imageUrl:
          "https://images.pexels.com/photos/16189191/pexels-photo-16189191/free-photo-of-close-up-of-vada-pav.jpeg?auto=compress&cs=tinysrgb&w=400",
      },
      {
        id: generateId(),
        name: "Idly",
        price: 30,
        category: "Tiffin",
        imageUrl:
          "https://images.pexels.com/photos/13971506/pexels-photo-13971506.jpeg?auto=compress&cs=tinysrgb&w=400",
      },
      {
        id: generateId(),
        name: "Puttu",
        price: 45,
        category: "Breakfast",
        imageUrl:
          "https://images.pexels.com/photos/6231794/pexels-photo-6231794.jpeg?auto=compress&cs=tinysrgb&w=400",
      },
      {
        id: generateId(),
        name: "Coffee",
        price: 20,
        category: "Beverage",
        imageUrl:
          "https://images.pexels.com/photos/2396220/pexels-photo-2396220.jpeg?auto=compress&cs=tinysrgb&w=400",
      },
      {
        id: generateId(),
        name: "Pazhampori",
        price: 25,
        category: "Snacks",
        imageUrl:
          "https://images.pexels.com/photos/406152/pexels-photo-406152.jpeg?auto=compress&cs=tinysrgb&w=400",
      },
    ];
    saveMenuItems();
  } else {
    menuItems = safeParse(stored, []);
  }
}

function saveMenuItems() {
  localStorage.setItem(LS_MENU_ITEMS, JSON.stringify(menuItems));
}

function loadOrders() {
  const stored = localStorage.getItem(LS_ORDERS);
  orders = stored ? safeParse(stored, []) : [];
}

function saveOrders() {
  localStorage.setItem(LS_ORDERS, JSON.stringify(orders));
}

// ---------- Rendering: Menu ----------

function renderMenu() {
  menuListEl.innerHTML = "";

  if (!menuItems.length) {
    menuListEl.innerHTML = '<p class="muted">No menu items. Add some from “Manage Menu”.</p>';
    return;
  }

  menuItems.forEach((item) => {
    const card = document.createElement("article");
    card.className = "menu-card";

    const imageDiv = document.createElement("div");
    imageDiv.className = "menu-card-image";
    if (item.imageUrl) {
      imageDiv.style.backgroundImage = `url("${item.imageUrl}")`;
    } else {
      imageDiv.style.backgroundImage =
        "linear-gradient(135deg, #fed7aa, #fecaca)";
    }

    const bodyDiv = document.createElement("div");
    bodyDiv.className = "menu-card-body";

    const titleDiv = document.createElement("div");
    titleDiv.className = "menu-card-title";
    titleDiv.textContent = item.name;

    const metaDiv = document.createElement("div");
    metaDiv.className = "menu-card-meta";

    const priceSpan = document.createElement("span");
    priceSpan.className = "price";
    priceSpan.textContent = formatCurrency(item.price);

    const categorySpan = document.createElement("span");
    categorySpan.className = "category-pill";
    categorySpan.textContent = item.category || "Special";

    metaDiv.appendChild(priceSpan);
    metaDiv.appendChild(categorySpan);

    const actionsDiv = document.createElement("div");
    actionsDiv.className = "menu-card-actions";

    const addBtn = document.createElement("button");
    addBtn.className = "btn btn-primary btn-small";
    addBtn.textContent = "Add to Cart";
    addBtn.addEventListener("click", () => addToCart(item.id));

    actionsDiv.appendChild(addBtn);

    bodyDiv.appendChild(titleDiv);
    bodyDiv.appendChild(metaDiv);
    bodyDiv.appendChild(actionsDiv);

    card.appendChild(imageDiv);
    card.appendChild(bodyDiv);

    menuListEl.appendChild(card);
  });
}

// ---------- Cart ----------

function addToCart(itemId) {
  const item = menuItems.find((m) => m.id === itemId);
  if (!item) {
    return;
  }

  const existing = cart.find((c) => c.itemId === itemId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      itemId: item.id,
      name: item.name,
      price: item.price,
      qty: 1,
    });
  }

  renderCart();
}

function updateCartQty(itemId, delta) {
  const line = cart.find((c) => c.itemId === itemId);
  if (!line) return;

  line.qty += delta;
  if (line.qty <= 0) {
    cart = cart.filter((c) => c.itemId !== itemId);
  }

  renderCart();
}

function removeFromCart(itemId) {
  cart = cart.filter((c) => c.itemId !== itemId);
  renderCart();
}

function clearCart(force = false) {
  if (!force) {
    const confirmClear = window.confirm("Clear all items from the cart?");
    if (!confirmClear) return;
  }
  cart = [];
  renderCart();
}

function calculateCartTotal() {
  return cart.reduce((sum, line) => sum + line.price * line.qty, 0);
}

function renderCart() {
  if (cart.length === 0) {
    cartEmptyEl.classList.remove("hidden");
    cartTableEl.classList.add("hidden");
    cartBodyEl.innerHTML = "";
    cartTotalEl.textContent = formatCurrency(0);
    return;
  }

  cartEmptyEl.classList.add("hidden");
  cartTableEl.classList.remove("hidden");
  cartBodyEl.innerHTML = "";

  cart.forEach((line) => {
    const tr = document.createElement("tr");

    const nameTd = document.createElement("td");
    nameTd.textContent = line.name;

    const qtyTd = document.createElement("td");
    const qtyControls = document.createElement("div");
    qtyControls.style.display = "flex";
    qtyControls.style.alignItems = "center";
    qtyControls.style.gap = "0.25rem";

    const minusBtn = document.createElement("button");
    minusBtn.className = "btn btn-secondary btn-small";
    minusBtn.textContent = "-";
    minusBtn.addEventListener("click", () => updateCartQty(line.itemId, -1));

    const qtySpan = document.createElement("span");
    qtySpan.textContent = String(line.qty);

    const plusBtn = document.createElement("button");
    plusBtn.className = "btn btn-secondary btn-small";
    plusBtn.textContent = "+";
    plusBtn.addEventListener("click", () => updateCartQty(line.itemId, 1));

    qtyControls.appendChild(minusBtn);
    qtyControls.appendChild(qtySpan);
    qtyControls.appendChild(plusBtn);
    qtyTd.appendChild(qtyControls);

    const priceTd = document.createElement("td");
    priceTd.textContent = formatCurrency(line.price);

    const totalTd = document.createElement("td");
    totalTd.textContent = formatCurrency(line.price * line.qty);

    const removeTd = document.createElement("td");
    const removeBtn = document.createElement("button");
    removeBtn.className = "btn btn-secondary btn-small";
    removeBtn.textContent = "×";
    removeBtn.addEventListener("click", () => removeFromCart(line.itemId));
    removeTd.appendChild(removeBtn);

    tr.appendChild(nameTd);
    tr.appendChild(qtyTd);
    tr.appendChild(priceTd);
    tr.appendChild(totalTd);
    tr.appendChild(removeTd);

    cartBodyEl.appendChild(tr);
  });

  const total = calculateCartTotal();
  cartTotalEl.textContent = formatCurrency(total);
}

// ---------- Billing / Pay flow ----------

function openPayModal() {
  if (cart.length === 0) {
    window.alert("Cart is empty. Please add items before paying.");
    return;
  }
  const total = calculateCartTotal();
  payTotalEl.textContent = formatCurrency(total);
  payModalEl.classList.remove("hidden");
}

function closePayModal() {
  payModalEl.classList.add("hidden");
}

function completePayment() {
  if (cart.length === 0) {
    closePayModal();
    return;
  }

  const total = calculateCartTotal();
  const now = new Date();
  const order = {
    id: generateId(),
    items: cart.map((line) => ({ ...line })),
    total,
    dateISO: now.toISOString(),
    monthKey: getMonthKey(now),
  };

  orders.push(order);
  saveOrders();

  // Prepare bill for printing (optional: auto-open print)
  buildPrintableBill(order);

  clearCart(true);
  closePayModal();
}

function buildPrintableBill(order) {
  const date = new Date(order.dateISO);
  const formattedDate = date.toLocaleString();

  let html = "";
  html += "<h2>South Spice</h2>";
  html += '<p class="muted small">Authentic South Indian Delights</p>';
  html += "<hr/>";
  html += `<p><strong>Bill #</strong> ${order.id}</p>`;
  html += `<p><strong>Date</strong> ${formattedDate}</p>`;

  html += '<table style="width:100%; border-collapse:collapse; margin-top:0.5rem; font-size:0.9rem;">';
  html +=
    "<thead><tr><th style='text-align:left;border-bottom:1px solid #ddd;'>Item</th><th style='text-align:right;border-bottom:1px solid #ddd;'>Qty</th><th style='text-align:right;border-bottom:1px solid #ddd;'>Price</th><th style='text-align:right;border-bottom:1px solid #ddd;'>Total</th></tr></thead>";
  html += "<tbody>";

  order.items.forEach((line) => {
    html += "<tr>";
    html += `<td>${line.name}</td>`;
    html += `<td style='text-align:right;'>${line.qty}</td>`;
    html += `<td style='text-align:right;'>${formatCurrency(line.price)}</td>`;
    html += `<td style='text-align:right;'>${formatCurrency(
      line.price * line.qty
    )}</td>`;
    html += "</tr>";
  });

  html += "</tbody>";
  html += "</table>";

  html += "<hr/>";
  html += `<p style="text-align:right; font-weight:600;">Grand Total: ${formatCurrency(
    order.total
  )}</p>`;
  html += "<p class='small' style='margin-top:1rem;'>Thank you. Visit again!</p>";

  printableBillEl.innerHTML = html;
}

function printCurrentCart() {
  if (cart.length === 0) {
    window.alert("Cart is empty. Nothing to print.");
    return;
  }

  const tempOrder = {
    id: "TEMP-" + generateId(),
    items: cart.map((line) => ({ ...line })),
    total: calculateCartTotal(),
    dateISO: new Date().toISOString(),
  };

  buildPrintableBill(tempOrder);
  window.print();
}

// ---------- Reports ----------

function renderReportForMonth(monthKey) {
  const monthOrders = orders.filter((o) => o.monthKey === monthKey);

  // Summary
  const totalOrders = monthOrders.length;
  const totalSales = monthOrders.reduce((sum, o) => sum + o.total, 0);
  const avgOrder = totalOrders ? totalSales / totalOrders : 0;

  reportSummaryEl.innerHTML = "";

  const summaryItems = [
    { label: "Total Sales", value: formatCurrency(totalSales) },
    { label: "Orders", value: String(totalOrders) },
    { label: "Average Order", value: formatCurrency(avgOrder) },
  ];

  summaryItems.forEach((item) => {
    const div = document.createElement("div");
    div.className = "summary-card";

    const label = document.createElement("div");
    label.className = "summary-label";
    label.textContent = item.label;

    const value = document.createElement("div");
    value.className = "summary-value";
    value.textContent = item.value;

    div.appendChild(label);
    div.appendChild(value);
    reportSummaryEl.appendChild(div);
  });

  // Per-item aggregation
  const perItem = new Map();
  monthOrders.forEach((order) => {
    order.items.forEach((line) => {
      const existing = perItem.get(line.name) || { qty: 0, total: 0 };
      existing.qty += line.qty;
      existing.total += line.price * line.qty;
      perItem.set(line.name, existing);
    });
  });

  reportTableBodyEl.innerHTML = "";

  if (!perItem.size) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 3;
    td.className = "muted";
    td.textContent = "No sales for this month yet.";
    tr.appendChild(td);
    reportTableBodyEl.appendChild(tr);
    return;
  }

  Array.from(perItem.entries())
    .sort((a, b) => b[1].qty - a[1].qty)
    .forEach(([name, data]) => {
      const tr = document.createElement("tr");
      const nameTd = document.createElement("td");
      nameTd.textContent = name;

      const qtyTd = document.createElement("td");
      qtyTd.textContent = String(data.qty);

      const totalTd = document.createElement("td");
      totalTd.textContent = formatCurrency(data.total);

      tr.appendChild(nameTd);
      tr.appendChild(qtyTd);
      tr.appendChild(totalTd);
      reportTableBodyEl.appendChild(tr);
    });
}

function exportCurrentMonthCsv() {
  const monthValue = reportMonthInput.value;
  if (!monthValue) {
    window.alert("Please select a month first.");
    return;
  }

  const monthOrders = orders.filter((o) => o.monthKey === monthValue);
  if (!monthOrders.length) {
    window.alert("No orders for this month to export.");
    return;
  }

  const header = ["Order ID", "Date", "Item", "Qty", "Price", "Line Total"];
  const rows = [header];

  monthOrders.forEach((order) => {
    const date = new Date(order.dateISO).toLocaleString();
    order.items.forEach((line) => {
      rows.push([
        order.id,
        date,
        line.name,
        String(line.qty),
        line.price.toString(),
        (line.price * line.qty).toString(),
      ]);
    });
  });

  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `sales-${monthValue}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ---------- Manage menu ----------

function resetMenuForm() {
  menuFormTitle.textContent = "Add Menu Item";
  menuItemIdInput.value = "";
  menuNameInput.value = "";
  menuPriceInput.value = "";
  menuCategoryInput.value = "";
  menuImageInput.value = "";
  menuSaveBtn.textContent = "Add Item";
}

function handleMenuFormSubmit(event) {
  event.preventDefault();

  const name = menuNameInput.value.trim();
  const price = Number(menuPriceInput.value);
  const category = menuCategoryInput.value.trim();
  const imageUrl = menuImageInput.value.trim();
  const existingId = menuItemIdInput.value;

  if (!name || isNaN(price) || price <= 0) {
    window.alert("Please enter a valid name and positive price.");
    return;
  }

  if (existingId) {
    // update
    const item = menuItems.find((m) => m.id === existingId);
    if (!item) {
      window.alert("Could not find item to update.");
      return;
    }
    item.name = name;
    item.price = price;
    item.category = category;
    item.imageUrl = imageUrl;
  } else {
    // create new
    menuItems.push({
      id: generateId(),
      name,
      price,
      category,
      imageUrl,
    });
  }

  saveMenuItems();
  renderMenu();
  renderManageMenuTable();
  resetMenuForm();
}

function editMenuItem(id) {
  const item = menuItems.find((m) => m.id === id);
  if (!item) return;

  menuFormTitle.textContent = "Edit Menu Item";
  menuItemIdInput.value = item.id;
  menuNameInput.value = item.name;
  menuPriceInput.value = item.price;
  menuCategoryInput.value = item.category || "";
  menuImageInput.value = item.imageUrl || "";
  menuSaveBtn.textContent = "Update Item";
}

function deleteMenuItem(id) {
  const confirmDelete = window.confirm("Delete this menu item? It will not affect past orders.");
  if (!confirmDelete) return;

  menuItems = menuItems.filter((m) => m.id !== id);
  saveMenuItems();
  renderMenu();
  renderManageMenuTable();
}

function renderManageMenuTable() {
  manageMenuBodyEl.innerHTML = "";

  if (!menuItems.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 4;
    td.className = "muted";
    td.textContent = "No menu items.";
    tr.appendChild(td);
    manageMenuBodyEl.appendChild(tr);
    return;
  }

  menuItems.forEach((item) => {
    const tr = document.createElement("tr");

    const nameTd = document.createElement("td");
    nameTd.textContent = item.name;

    const priceTd = document.createElement("td");
    priceTd.textContent = formatCurrency(item.price);

    const categoryTd = document.createElement("td");
    categoryTd.textContent = item.category || "-";

    const actionsTd = document.createElement("td");
    const editBtn = document.createElement("button");
    editBtn.className = "btn btn-secondary btn-small";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => editMenuItem(item.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "btn btn-secondary btn-small";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteMenuItem(item.id));

    actionsTd.style.display = "flex";
    actionsTd.style.gap = "0.35rem";
    actionsTd.appendChild(editBtn);
    actionsTd.appendChild(deleteBtn);

    tr.appendChild(nameTd);
    tr.appendChild(priceTd);
    tr.appendChild(categoryTd);
    tr.appendChild(actionsTd);

    manageMenuBodyEl.appendChild(tr);
  });
}

// ---------- Navigation ----------

function handleNavClick(targetSectionId) {
  sections.forEach((section) => {
    section.classList.toggle("visible", section.id === targetSectionId);
  });

  navLinks.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.section === targetSectionId);
  });
}

function initNavigation() {
  navLinks.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.section;
      if (target) {
        handleNavClick(target);
      }
    });
  });

  // default view
  handleNavClick("menu-section");
}

// ---------- Init ----------

function initReportMonthInput() {
  const now = new Date();
  const monthKey = getMonthKey(now);
  reportMonthInput.value = monthKey;
  renderReportForMonth(monthKey);

  reportMonthInput.addEventListener("change", () => {
    if (reportMonthInput.value) {
      renderReportForMonth(reportMonthInput.value);
    }
  });
}

function initEventListeners() {
  clearCartBtn.addEventListener("click", () => clearCart(false));
  printBillBtn.addEventListener("click", printCurrentCart);
  payNowBtn.addEventListener("click", openPayModal);

  markPaidBtn.addEventListener("click", completePayment);
  cancelPayBtn.addEventListener("click", closePayModal);

  menuForm.addEventListener("submit", handleMenuFormSubmit);
  menuResetBtn.addEventListener("click", resetMenuForm);

  exportCsvBtn.addEventListener("click", exportCurrentMonthCsv);
}

function init() {
  loadMenuItems();
  loadOrders();
  renderMenu();
  renderCart();
  renderManageMenuTable();
  initNavigation();
  initReportMonthInput();
  initEventListeners();
}

document.addEventListener("DOMContentLoaded", init);

