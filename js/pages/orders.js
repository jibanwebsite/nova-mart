/* pages/orders.js */
(function () {
  const E = (window.ECOM = window.ECOM || {});
  const utils = E.utils;

  function money(amountUSD) {
    return E.currency ? E.currency.format(amountUSD) : "$" + (amountUSD || 0).toFixed(2);
  }

  function getId() {
    const q = utils.getQuery();
    return q.id || q.orderId || "";
  }

  function userOrders(userId) {
    return (E.state.orders || []).filter((o) => o.userId === userId);
  }

  function statusPill(status) {
    const s = String(status || "Pending");
    const cls = {
      Pending: "bg-amber-100 text-amber-900 dark:bg-amber-950/40 dark:text-amber-100",
      Shipped: "bg-sky-100 text-sky-900 dark:bg-sky-950/40 dark:text-sky-100",
      Delivered: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100",
      Cancelled: "bg-rose-100 text-rose-900 dark:bg-rose-950/40 dark:text-rose-100",
    }[s] || "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100";
    return `<span class="px-2 py-1 rounded-full text-xs font-extrabold ${cls}">${utils.escapeHtml(s)}</span>`;
  }

  function renderList(user) {
    const root = document.getElementById("orders-root");
    if (!root) return;

    const list = userOrders(user.id);

    if (!list.length) {
      root.innerHTML = `
        <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
          <p class="text-2xl font-extrabold">No orders yet</p>
          <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">When you place an order, it will show up here.</p>
          <a href="shop.html" class="mt-6 inline-flex items-center justify-center px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-brand-400">Shop now</a>
        </div>
      `;
      return;
    }

    root.innerHTML = `
      <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3">
          <h1 class="text-lg font-extrabold" data-i18n="orders.title">Orders</h1>
          <a href="shop.html" class="text-sm font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-300 dark:hover:text-brand-200 focus:outline-none focus:ring-2 focus:ring-brand-400 rounded-lg px-1">Shop</a>
        </div>
        <div class="overflow-auto">
          <table class="min-w-full text-sm">
            <thead class="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              <tr>
                <th class="text-left font-extrabold px-5 py-3">Order</th>
                <th class="text-left font-extrabold px-5 py-3">Date</th>
                <th class="text-left font-extrabold px-5 py-3">Status</th>
                <th class="text-right font-extrabold px-5 py-3">Total</th>
                <th class="text-right font-extrabold px-5 py-3"> </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200/70 dark:divide-slate-800">
              ${list.map((o) => `
                <tr class="hover:bg-slate-50 dark:hover:bg-slate-800">
                  <td class="px-5 py-4 font-extrabold">${utils.escapeHtml(o.number || o.id)}</td>
                  <td class="px-5 py-4 text-slate-600 dark:text-slate-300">${utils.escapeHtml((o.createdAt || "").slice(0,10))}</td>
                  <td class="px-5 py-4">${statusPill(o.status)}</td>
                  <td class="px-5 py-4 text-right font-semibold">${money(o.totals?.totalUSD || 0)}</td>
                  <td class="px-5 py-4 text-right">
                    <a href="orders.html?id=${encodeURIComponent(o.id)}" class="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400">View</a>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
    E.i18n.apply(document);
  }

  function renderDetail(user, order) {
    const root = document.getElementById("orders-root");
    if (!root) return;

    const base = E.app.basePrefix();
    const addr = order.shipping?.address || {};
    const totals = order.totals || {};

    root.innerHTML = `
      <div class="flex items-center justify-between gap-3 mb-4">
        <a href="orders.html" class="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400">← Back</a>
        <div class="flex items-center gap-2">
          ${statusPill(order.status)}
        </div>
      </div>

      <div class="grid lg:grid-cols-3 gap-6">
        <section class="lg:col-span-2 rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div class="flex items-start justify-between gap-4">
            <div>
              <h1 class="text-2xl font-extrabold">Order ${utils.escapeHtml(order.number || order.id)}</h1>
              <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">Placed on ${utils.escapeHtml((order.createdAt || "").slice(0,10))}</p>
            </div>
            <button id="copy" class="px-4 py-2 rounded-xl bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-brand-400">Copy #</button>
          </div>

          <h2 class="mt-6 text-lg font-extrabold">Items</h2>
          <div class="mt-4 space-y-3">
            ${(order.items || []).map((it) => `
              <div class="flex gap-3">
                <img src="${it.image ? base + it.image : base + "assets/placeholder-product.svg"}" alt="" class="w-16 h-14 rounded-xl object-cover border border-slate-200/70 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
                <div class="min-w-0 flex-1">
                  <p class="font-extrabold line-clamp-1">${utils.escapeHtml(it.name || "")}</p>
                  <p class="text-xs text-slate-500">${[it.variant?.color, it.variant?.size].filter(Boolean).join(" • ")} • Qty ${it.qty}</p>
                </div>
                <div class="text-sm font-semibold">${money((it.priceUSD || 0) * (it.qty || 0))}</div>
              </div>
            `).join("")}
          </div>
        </section>

        <aside class="space-y-4">
          <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <h2 class="text-lg font-extrabold">Summary</h2>
            <div class="mt-3 space-y-2 text-sm">
              <div class="flex items-center justify-between"><span class="text-slate-600 dark:text-slate-300">Subtotal</span><span class="font-semibold">${money(totals.subtotalUSD || 0)}</span></div>
              <div class="flex items-center justify-between"><span class="text-slate-600 dark:text-slate-300">Shipping</span><span class="font-semibold">${money(totals.shippingUSD || 0)}</span></div>
              ${(totals.discountUSD || 0) > 0 ? `<div class="flex items-center justify-between text-emerald-700 dark:text-emerald-300"><span>Discount</span><span class="font-semibold">−${money(totals.discountUSD || 0)}</span></div>` : ""}
              <div class="flex items-center justify-between"><span class="text-slate-600 dark:text-slate-300">Tax</span><span class="font-semibold">${money(totals.taxUSD || 0)}</span></div>
              <div class="pt-3 mt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-base"><span class="font-extrabold">Total</span><span class="font-extrabold">${money(totals.totalUSD || 0)}</span></div>
              <div class="text-xs text-slate-500">Coupon: <span class="font-semibold">${utils.escapeHtml(totals.couponCode || "—")}</span></div>
            </div>
          </div>

          <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <h2 class="text-lg font-extrabold">Shipping</h2>
            <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">
              <span class="font-semibold">${utils.escapeHtml(order.shipping?.methodName || "")}</span> • ${utils.escapeHtml(order.shipping?.etaDays || "")}
            </p>
            <div class="mt-3 text-sm text-slate-600 dark:text-slate-300">
              <p class="font-semibold text-slate-800 dark:text-slate-100">${utils.escapeHtml(addr.fullName || "")}</p>
              <p>${utils.escapeHtml(addr.address1 || "")}</p>
              ${addr.address2 ? `<p>${utils.escapeHtml(addr.address2)}</p>` : ""}
              <p>${utils.escapeHtml(addr.city || "")}, ${utils.escapeHtml(addr.region || "")} ${utils.escapeHtml(addr.postal || "")}</p>
              <p>${utils.escapeHtml(addr.country || "")}</p>
            </div>
          </div>
        </aside>
      </div>
    `;

    document.getElementById("copy")?.addEventListener("click", async () => {
      const ok = await utils.copyToClipboard(order.number || order.id);
      E.ui.toast(ok ? "success" : "info", ok ? "Copied!" : "Copy not available.");
    });

    const bc = document.getElementById("breadcrumbs");
    if (bc) {
      bc.innerHTML = E.components.breadcrumbs([
        { label: "Home", href: base + "index.html" },
        { label: "Orders", href: "orders.html" },
        { label: order.number || "Order" },
      ]);
    }
  }

  function renderNotFound() {
    const root = document.getElementById("orders-root");
    if (!root) return;
    root.innerHTML = `
      <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
        <p class="text-2xl font-extrabold">Order not found</p>
        <a href="orders.html" class="mt-6 inline-flex items-center justify-center px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-brand-400">Back to orders</a>
      </div>
    `;
  }

  E.onReady(async function () {
    await (E.app && E.app.readyPromise ? E.app.readyPromise : Promise.resolve());
    if (!E.app.requireAuth()) return;
    const user = E.actions.currentUser();

    const id = getId();
    if (!id) {
      const bc = document.getElementById("breadcrumbs");
      if (bc) {
        bc.innerHTML = E.components.breadcrumbs([
          { label: "Home", href: E.app.basePrefix() + "index.html" },
          { label: "Orders" },
        ]);
      }
      renderList(user);
      return;
    }

    const order = userOrders(user.id).find((o) => o.id === id);
    if (!order) return renderNotFound();
    renderDetail(user, order);
  });
})();
