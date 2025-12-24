/* pages/admin.js */
(function () {
  const E = (window.ECOM = window.ECOM || {});
  const utils = E.utils;

  function money(amountUSD) {
    return E.currency ? E.currency.format(amountUSD) : "$" + (amountUSD || 0).toFixed(2);
  }

  function statusClass(status) {
    const s = String(status || "Pending");
    return {
      Pending: "bg-amber-100 text-amber-900 dark:bg-amber-950/40 dark:text-amber-100",
      Shipped: "bg-sky-100 text-sky-900 dark:bg-sky-950/40 dark:text-sky-100",
      Delivered: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100",
      Cancelled: "bg-rose-100 text-rose-900 dark:bg-rose-950/40 dark:text-rose-100",
    }[s] || "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100";
  }

  function downloadText(filename, text) {
    const blob = new Blob([text], { type: "application/json;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  async function productFormModal({ title, product, categories }) {
    const p = product || {
      id: utils.uid("p"),
      sku: "NM-" + utils.uid("SKU").toUpperCase().slice(0, 10),
      name: "",
      categoryId: categories[0]?.id || "",
      priceUSD: 0,
      compareAtUSD: null,
      stock: 10,
      rating: 4.5,
      reviewCount: 0,
      badges: ["New"],
      description: "",
      highlights: ["Fast shipping (demo)", "Great value", "Easy returns (demo)"],
      specs: { Material: "—", Care: "—" },
      variants: { colors: [{ name: "Default", hex: "#0ea5e9" }], sizes: [] },
      images: ["assets/placeholder-product.svg"],
      tags: ["admin"],
      createdAt: new Date().toISOString().slice(0, 10),
      currencyBase: "USD",
      trackInventory: true,
    };

    const body = `
      <form id="prod-form" class="space-y-4">
        <div class="grid sm:grid-cols-2 gap-3">
          <div class="sm:col-span-2">
            <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Name *</label>
            <input name="name" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" value="${utils.escapeHtml(p.name || "")}">
          </div>
          <div>
            <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Category *</label>
            <select name="categoryId" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400">
              ${categories.map((c) => `<option value="${c.id}" ${c.id===p.categoryId ? "selected" : ""}>${utils.escapeHtml(c.name)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="text-xs font-bold text-slate-600 dark:text-slate-300">SKU</label>
            <input name="sku" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" value="${utils.escapeHtml(p.sku || "")}">
          </div>
          <div>
            <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Price (USD) *</label>
            <input name="priceUSD" type="number" min="0" step="0.01" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" value="${utils.escapeHtml(p.priceUSD)}">
          </div>
          <div>
            <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Compare at (USD)</label>
            <input name="compareAtUSD" type="number" min="0" step="0.01" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" value="${p.compareAtUSD ? utils.escapeHtml(p.compareAtUSD) : ""}">
          </div>
          <div>
            <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Stock *</label>
            <input name="stock" type="number" min="0" step="1" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" value="${utils.escapeHtml(p.stock)}">
          </div>
          <div>
            <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Badges (comma separated)</label>
            <input name="badges" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" value="${utils.escapeHtml((p.badges || []).join(", "))}">
          </div>
          <div class="sm:col-span-2">
            <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Description</label>
            <textarea name="description" rows="3" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400">${utils.escapeHtml(p.description || "")}</textarea>
          </div>
        </div>

        <div class="rounded-xl border border-slate-200/70 dark:border-slate-800 p-4">
          <p class="text-sm font-extrabold">Images</p>
          <p class="mt-1 text-xs text-slate-500">In this demo we use placeholder SVGs. You can swap files under /assets.</p>
          <label class="mt-3 text-xs font-bold text-slate-600 dark:text-slate-300">Image paths (one per line)</label>
          <textarea name="images" rows="3" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400">${utils.escapeHtml((p.images || ["assets/placeholder-product.svg"]).join("\n"))}</textarea>
        </div>
      </form>
    `;

    const result = await E.ui.openModal({
      title,
      subtitle: "Saved to localStorage. Export to keep a backup.",
      bodyHtml: body,
      actions: [
        { label: "Cancel", variant: "ghost", onClick: () => null },
        {
          label: "Save",
          variant: "primary",
          onClick: () => {
            const form = document.getElementById("prod-form");
            const name = String(form.elements.name.value || "").trim();
            if (!name) {
              E.ui.toast("error", "Name is required.");
              return null;
            }
            const priceUSD = utils.toNumber(form.elements.priceUSD.value, 0);
            const compareAtUSD = form.elements.compareAtUSD.value ? utils.toNumber(form.elements.compareAtUSD.value, null) : null;
            const stock = utils.toNumber(form.elements.stock.value, 0);

            return Object.assign({}, p, {
              name,
              sku: String(form.elements.sku.value || "").trim() || p.sku,
              categoryId: form.elements.categoryId.value,
              priceUSD: Math.max(0, priceUSD),
              compareAtUSD: compareAtUSD !== null ? Math.max(0, compareAtUSD) : null,
              stock: Math.max(0, Math.floor(stock)),
              badges: String(form.elements.badges.value || "")
                .split(",")
                .map((x) => x.trim())
                .filter(Boolean),
              description: String(form.elements.description.value || "").trim(),
              images: String(form.elements.images.value || "")
                .split("\n")
                .map((x) => x.trim())
                .filter(Boolean),
              createdAt: p.createdAt || new Date().toISOString().slice(0, 10),
              updatedAt: new Date().toISOString(),
            });
          },
        },
      ],
    });

    return result || null;
  }

  async function render() {
    if (!E.app.requireAuth({ role: "admin" })) return;

    const root = document.getElementById("admin-root");
    if (!root) return;

    const base = E.app.basePrefix();
    const [categories, products] = await Promise.all([E.api.getCategories(), E.api.getAllProducts()]);
    const orders = E.state.orders || [];
    const users = E.state.users || [];
    const userById = Object.fromEntries(users.map((u) => [u.id, u]));

    root.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-extrabold" data-i18n="admin.title">Admin dashboard</h1>
          <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">All changes are stored locally in your browser.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button id="export" class="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400 inline-flex items-center gap-2">
            <img src="${base}assets/icons/download.svg" class="w-4 h-4" alt=""> Export products
          </button>
          <label class="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400 inline-flex items-center gap-2 cursor-pointer">
            <img src="${base}assets/icons/upload.svg" class="w-4 h-4" alt=""> Import
            <input id="import" type="file" accept="application/json" class="hidden">
          </label>
        </div>
      </div>

      <div class="mt-6 rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div class="px-4 py-3 border-b border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center gap-2">
          <button data-tab="products" class="tab px-3 py-2 rounded-xl text-sm font-extrabold bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900">Products</button>
          <button data-tab="orders" class="tab px-3 py-2 rounded-xl text-sm font-extrabold bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800">Orders</button>
          <button data-tab="analytics" class="tab px-3 py-2 rounded-xl text-sm font-extrabold bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800">Analytics</button>
        </div>

        <div id="tab-products" class="p-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex-1 min-w-[240px]">
              <label class="sr-only" for="prod-search">Search products</label>
              <input id="prod-search" class="w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" placeholder="Search by name, id, SKU...">
            </div>
            <button id="add-product" class="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold focus:outline-none focus:ring-2 focus:ring-brand-400 inline-flex items-center gap-2">
              <img src="${base}assets/icons/plus.svg" class="w-4 h-4" alt=""> Add product
            </button>
          </div>

          <div class="mt-4 overflow-auto">
            <table class="min-w-full text-sm">
              <thead class="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <tr>
                  <th class="text-left font-extrabold px-4 py-3">ID</th>
                  <th class="text-left font-extrabold px-4 py-3">Name</th>
                  <th class="text-left font-extrabold px-4 py-3">Category</th>
                  <th class="text-right font-extrabold px-4 py-3">Price</th>
                  <th class="text-right font-extrabold px-4 py-3">Stock</th>
                  <th class="text-right font-extrabold px-4 py-3"> </th>
                </tr>
              </thead>
              <tbody id="prod-table" class="divide-y divide-slate-200/70 dark:divide-slate-800"></tbody>
            </table>
          </div>
        </div>

        <div id="tab-orders" class="p-5 hidden">
          <div class="overflow-auto">
            <table class="min-w-full text-sm">
              <thead class="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <tr>
                  <th class="text-left font-extrabold px-4 py-3">Order</th>
                  <th class="text-left font-extrabold px-4 py-3">Customer</th>
                  <th class="text-left font-extrabold px-4 py-3">Date</th>
                  <th class="text-left font-extrabold px-4 py-3">Status</th>
                  <th class="text-right font-extrabold px-4 py-3">Total</th>
                  <th class="text-right font-extrabold px-4 py-3"> </th>
                </tr>
              </thead>
              <tbody id="orders-table" class="divide-y divide-slate-200/70 dark:divide-slate-800"></tbody>
            </table>
          </div>
          ${orders.length ? "" : `<div class="mt-4 rounded-xl border border-slate-200/70 dark:border-slate-800 p-6 text-sm text-slate-600 dark:text-slate-300">No orders yet. Place an order from a user account to see it here.</div>`}
        </div>

        <div id="tab-analytics" class="p-5 hidden">
          <div class="grid lg:grid-cols-3 gap-4">
            <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 p-5">
              <p class="text-xs font-bold text-slate-600 dark:text-slate-300">Revenue (mock)</p>
              <p class="mt-2 text-2xl font-extrabold" id="rev">—</p>
              <p class="mt-1 text-xs text-slate-500">Based on non-cancelled orders</p>
            </div>
            <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 p-5">
              <p class="text-xs font-bold text-slate-600 dark:text-slate-300">Orders</p>
              <p class="mt-2 text-2xl font-extrabold" id="ord-count">—</p>
              <p class="mt-1 text-xs text-slate-500">Total orders in local storage</p>
            </div>
            <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 p-5">
              <p class="text-xs font-bold text-slate-600 dark:text-slate-300">Low stock</p>
              <p class="mt-2 text-2xl font-extrabold" id="low-count">—</p>
              <p class="mt-1 text-xs text-slate-500">Products with ≤ 5 units</p>
            </div>
          </div>

          <div class="mt-4 grid lg:grid-cols-2 gap-4">
            <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <h3 class="text-base font-extrabold">Top products</h3>
              <div id="top-products" class="mt-3 space-y-2"></div>
            </div>
            <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <h3 class="text-base font-extrabold">Low stock alerts</h3>
              <div id="low-stock" class="mt-3 space-y-2"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Breadcrumbs
    const bc = document.getElementById("breadcrumbs");
    if (bc) {
      bc.innerHTML = E.components.breadcrumbs([
        { label: "Home", href: base + "index.html" },
        { label: "Admin" },
      ]);
    }

    function renderProductTable(filterText) {
      const tbody = document.getElementById("prod-table");
      if (!tbody) return;
      const f = String(filterText || "").toLowerCase().trim();

      const catById = Object.fromEntries(categories.map((c) => [c.id, c]));
      const rows = products
        .filter((p) => {
          if (!f) return true;
          const hay = (p.id + " " + (p.sku || "") + " " + p.name).toLowerCase();
          return hay.includes(f);
        })
        .slice(0, 200)
        .map((p) => {
          const cat = catById[p.categoryId];
          return `
            <tr class="hover:bg-slate-50 dark:hover:bg-slate-800">
              <td class="px-4 py-3 font-extrabold">${utils.escapeHtml(p.id)}</td>
              <td class="px-4 py-3">
                <div class="font-extrabold">${utils.escapeHtml(p.name)}</div>
                <div class="text-xs text-slate-500">${utils.escapeHtml(p.sku || "")}</div>
              </td>
              <td class="px-4 py-3 text-slate-600 dark:text-slate-300">${utils.escapeHtml(cat ? cat.name : p.categoryId)}</td>
              <td class="px-4 py-3 text-right font-semibold">${money(p.priceUSD)}</td>
              <td class="px-4 py-3 text-right font-semibold ${p.stock <= 5 ? "text-rose-600 dark:text-rose-300" : ""}">${utils.escapeHtml(p.stock)}</td>
              <td class="px-4 py-3 text-right">
                <button data-edit="${p.id}" class="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400 inline-flex items-center gap-2">
                  <img src="${base}assets/icons/edit.svg" class="w-4 h-4" alt=""> Edit
                </button>
                <button data-del="${p.id}" class="ml-2 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-rose-300 inline-flex items-center gap-2">
                  <img src="${base}assets/icons/trash.svg" class="w-4 h-4" alt=""> Delete
                </button>
              </td>
            </tr>
          `;
        })
        .join("");

      tbody.innerHTML = rows || `<tr><td colspan="6" class="px-4 py-6 text-sm text-slate-600 dark:text-slate-300">No matching products.</td></tr>`;

      // bind
      tbody.querySelectorAll("[data-edit]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-edit");
          const current = await E.api.getProductById(id);
          const updated = await productFormModal({ title: "Edit product", product: current, categories });
          if (!updated) return;
          E.actions.adminUpsertProduct(updated);
          E.ui.toast("success", "Product saved.");
          render(); // re-render whole admin
        });
      });

      tbody.querySelectorAll("[data-del]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-del");
          const ok = await E.ui.confirm({
            title: "Delete product?",
            message: "This hides the product from the storefront (stored locally).",
            danger: true,
            confirmLabel: "Delete",
          });
          if (!ok) return;
          E.actions.adminDeleteProduct(id);
          E.ui.toast("success", "Product deleted.");
          render();
        });
      });
    }

    function renderOrdersTable() {
      const tbody = document.getElementById("orders-table");
      if (!tbody) return;

      if (!orders.length) {
        tbody.innerHTML = "";
        return;
      }

      tbody.innerHTML = orders
        .slice(0, 200)
        .map((o) => {
          const u = userById[o.userId];
          const status = String(o.status || "Pending");
          return `
            <tr class="hover:bg-slate-50 dark:hover:bg-slate-800">
              <td class="px-4 py-3 font-extrabold">${utils.escapeHtml(o.number || o.id)}</td>
              <td class="px-4 py-3 text-slate-600 dark:text-slate-300">${utils.escapeHtml(u ? u.email : o.userId)}</td>
              <td class="px-4 py-3 text-slate-600 dark:text-slate-300">${utils.escapeHtml((o.createdAt || "").slice(0,10))}</td>
              <td class="px-4 py-3">
                <select data-status="${o.id}" class="rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-400 ${statusClass(status)}">
                  ${["Pending","Shipped","Delivered","Cancelled"].map((s) => `<option value="${s}" ${s===status?"selected":""}>${s}</option>`).join("")}
                </select>
              </td>
              <td class="px-4 py-3 text-right font-semibold">${money(o.totals?.totalUSD || 0)}</td>
              <td class="px-4 py-3 text-right">
                <button data-view="${o.id}" class="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400">View</button>
              </td>
            </tr>
          `;
        })
        .join("");

      tbody.querySelectorAll("[data-status]").forEach((sel) => {
        sel.addEventListener("change", () => {
          const id = sel.getAttribute("data-status");
          const ok = E.actions.updateOrderStatus(id, sel.value);
          sel.className =
            "rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-400 " +
            statusClass(sel.value);
          if (ok) E.ui.toast("success", "Order updated.");
        });
      });

      tbody.querySelectorAll("[data-view]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-view");
          const o = orders.find((x) => x.id === id);
          if (!o) return;
          const addr = o.shipping?.address || {};
          const body = `
            <div class="space-y-4">
              <div class="rounded-xl border border-slate-200/70 dark:border-slate-800 p-4">
                <p class="text-sm font-extrabold">Order ${utils.escapeHtml(o.number || o.id)}</p>
                <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">Customer: <span class="font-semibold">${utils.escapeHtml(userById[o.userId]?.email || o.userId)}</span></p>
                <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">Status: <span class="font-semibold">${utils.escapeHtml(o.status)}</span></p>
              </div>

              <div class="rounded-xl border border-slate-200/70 dark:border-slate-800 p-4">
                <p class="text-sm font-extrabold">Items</p>
                <div class="mt-2 space-y-2 text-sm">
                  ${(o.items || []).map((it) => `<div class="flex items-center justify-between gap-3"><span class="font-semibold">${utils.escapeHtml(it.name)} <span class="text-xs text-slate-500">× ${it.qty}</span></span><span>${money((it.priceUSD||0)*(it.qty||0))}</span></div>`).join("")}
                </div>
              </div>

              <div class="rounded-xl border border-slate-200/70 dark:border-slate-800 p-4">
                <p class="text-sm font-extrabold">Shipping</p>
                <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">${utils.escapeHtml(o.shipping?.methodName || "")} • ${utils.escapeHtml(o.shipping?.etaDays || "")}</p>
                <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  ${utils.escapeHtml(addr.fullName || "")}<br>
                  ${utils.escapeHtml(addr.address1 || "")} ${addr.address2 ? "<br>"+utils.escapeHtml(addr.address2) : ""}<br>
                  ${utils.escapeHtml(addr.city || "")}, ${utils.escapeHtml(addr.region || "")} ${utils.escapeHtml(addr.postal || "")}<br>
                  ${utils.escapeHtml(addr.country || "")}
                </p>
              </div>

              <div class="rounded-xl border border-slate-200/70 dark:border-slate-800 p-4">
                <p class="text-sm font-extrabold">Totals</p>
                <div class="mt-2 space-y-1 text-sm">
                  <div class="flex items-center justify-between"><span class="text-slate-600 dark:text-slate-300">Subtotal</span><span>${money(o.totals?.subtotalUSD || 0)}</span></div>
                  <div class="flex items-center justify-between"><span class="text-slate-600 dark:text-slate-300">Shipping</span><span>${money(o.totals?.shippingUSD || 0)}</span></div>
                  ${(o.totals?.discountUSD || 0) > 0 ? `<div class="flex items-center justify-between text-emerald-700 dark:text-emerald-300"><span>Discount</span><span>−${money(o.totals?.discountUSD || 0)}</span></div>` : ""}
                  <div class="flex items-center justify-between"><span class="text-slate-600 dark:text-slate-300">Tax</span><span>${money(o.totals?.taxUSD || 0)}</span></div>
                  <div class="pt-2 mt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between font-extrabold"><span>Total</span><span>${money(o.totals?.totalUSD || 0)}</span></div>
                </div>
              </div>
            </div>
          `;
          E.ui.openModal({ title: "Order details", bodyHtml: body, actions: [{ label: "Close" }] });
        });
      });
    }

    function renderAnalytics() {
      const nonCancelled = orders.filter((o) => String(o.status) !== "Cancelled");
      const revenue = nonCancelled.reduce((sum, o) => sum + (o.totals?.totalUSD || 0), 0);
      const lowStock = products.filter((p) => (p.stock || 0) <= 5).sort((a, b) => (a.stock || 0) - (b.stock || 0));

      document.getElementById("rev").textContent = money(revenue);
      document.getElementById("ord-count").textContent = String(orders.length);
      document.getElementById("low-count").textContent = String(lowStock.length);

      // Top products by qty across orders
      const qtyById = {};
      for (const o of nonCancelled) {
        for (const it of o.items || []) {
          qtyById[it.productId] = (qtyById[it.productId] || 0) + (it.qty || 0);
        }
      }
      const top = Object.entries(qtyById)
        .map(([id, qty]) => ({
          id,
          qty,
          name: (products.find((p) => p.id === id) || {}).name || id,
        }))
        .sort((a, b) => b.qty - a.qty)
        .slice(0, 6);

      const topWrap = document.getElementById("top-products");
      if (topWrap) {
        if (!top.length) topWrap.innerHTML = `<p class="text-sm text-slate-600 dark:text-slate-300">No sales yet.</p>`;
        else {
          const max = top[0].qty || 1;
          topWrap.innerHTML = top
            .map((t) => `
              <div class="flex items-center gap-3">
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-extrabold line-clamp-1">${utils.escapeHtml(t.name)}</p>
                  <div class="mt-1 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div class="h-full bg-brand-600" style="width:${Math.max(8, Math.round((t.qty / max) * 100))}%"></div>
                  </div>
                </div>
                <div class="text-sm font-semibold">${t.qty}</div>
              </div>
            `)
            .join("");
        }
      }

      const lowWrap = document.getElementById("low-stock");
      if (lowWrap) {
        if (!lowStock.length) lowWrap.innerHTML = `<p class="text-sm text-slate-600 dark:text-slate-300">All good—no low stock items.</p>`;
        else {
          lowWrap.innerHTML = lowStock.slice(0, 10).map((p) => `
            <div class="flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 dark:border-slate-800 p-3">
              <div class="min-w-0">
                <p class="text-sm font-extrabold line-clamp-1">${utils.escapeHtml(p.name)}</p>
                <p class="text-xs text-slate-500">${utils.escapeHtml(p.id)} • ${money(p.priceUSD)}</p>
              </div>
              <span class="px-2 py-1 rounded-full text-xs font-extrabold bg-rose-100 text-rose-900 dark:bg-rose-950/40 dark:text-rose-100">${p.stock} left</span>
            </div>
          `).join("");
        }
      }
    }

    function setTab(tab) {
      ["products","orders","analytics"].forEach((t) => {
        document.getElementById("tab-" + t).classList.toggle("hidden", t !== tab);
      });
      root.querySelectorAll(".tab").forEach((b) => {
        const active = b.getAttribute("data-tab") === tab;
        b.className = "tab px-3 py-2 rounded-xl text-sm font-extrabold " + (active
          ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
          : "bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800");
      });
    }

    root.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => setTab(b.getAttribute("data-tab"))));

    renderProductTable("");
    renderOrdersTable();
    renderAnalytics();
    setTab("products");

    // Search
    document.getElementById("prod-search")?.addEventListener("input", utils.debounce((e) => {
      renderProductTable(e.target.value);
    }, 150));

    // Add product
    document.getElementById("add-product")?.addEventListener("click", async () => {
      const created = await productFormModal({ title: "Add product", product: null, categories });
      if (!created) return;
      // Ensure unique id (basic)
      if (products.some((p) => p.id === created.id)) created.id = utils.uid("p");
      E.actions.adminUpsertProduct(created);
      E.ui.toast("success", "Product created.");
      render();
    });

    // Export / Import
    document.getElementById("export")?.addEventListener("click", async () => {
      const json = await E.api.exportProductsJson();
      downloadText("products-export.json", json);
      E.ui.toast("success", "Export downloaded.");
    });

    document.getElementById("import")?.addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const text = await file.text();
      const res = await E.api.importProductsJson(text);
      if (!res.ok) return E.ui.toast("error", res.error || "Import failed.");
      E.ui.toast("success", `Imported ${res.count} products.`);
      render();
      e.target.value = "";
    });

    E.i18n.apply(document);
  }

  E.onReady(async function () {
    await (E.app && E.app.readyPromise ? E.app.readyPromise : Promise.resolve());
    render().catch((e) => {
      console.error(e);
      E.ui.toast("error", "Admin dashboard failed to load.");
    });
  });
})();
