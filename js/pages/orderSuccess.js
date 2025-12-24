/* pages/orderSuccess.js */
(function () {
  const E = (window.ECOM = window.ECOM || {});
  const utils = E.utils;

  function money(amountUSD) {
    return E.currency ? E.currency.format(amountUSD) : "$" + (amountUSD || 0).toFixed(2);
  }

  function getOrderId() {
    return utils.getQuery().orderId || "";
  }

  function findOrder(id) {
    return (E.state.orders || []).find((o) => o.id === id) || null;
  }

  async function render() {
    if (!E.app.requireAuth()) return;

    const id = getOrderId();
    const order = findOrder(id);

    const root = document.getElementById("success-root");
    if (!root) return;

    if (!order) {
      root.innerHTML = `
        <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
          <p class="text-2xl font-extrabold">Order not found</p>
          <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">If you refreshed after clearing storage, the receipt may be gone.</p>
          <a href="orders.html" class="mt-6 inline-flex items-center justify-center px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-brand-400">Go to orders</a>
        </div>
      `;
      return;
    }

    const base = E.app.basePrefix();
    const addr = order.shipping && order.shipping.address ? order.shipping.address : {};
    const totals = order.totals || {};

    root.innerHTML = `
      <div class="rounded-2xl border border-emerald-200/70 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 p-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p class="text-sm font-bold text-emerald-800 dark:text-emerald-200">Order placed</p>
            <h1 class="text-2xl font-extrabold text-emerald-900 dark:text-emerald-100">Thanks! Your receipt is ready.</h1>
          </div>
          <div class="flex items-center gap-2">
            <button id="copy-order" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-300">Copy order #</button>
            <button id="print" class="px-4 py-2 rounded-xl bg-white/80 hover:bg-white text-emerald-900 font-semibold ring-1 ring-emerald-200 focus:outline-none focus:ring-2 focus:ring-emerald-300">Print</button>
          </div>
        </div>
        <p class="mt-2 text-sm text-emerald-900/80 dark:text-emerald-100/80">
          Order <span class="font-extrabold" id="order-number">${utils.escapeHtml(order.number || order.id)}</span> • Status: <span class="font-extrabold">${utils.escapeHtml(order.status || "Pending")}</span>
        </p>
      </div>

      <div class="mt-6 grid lg:grid-cols-3 gap-6">
        <section class="lg:col-span-2 rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <h2 class="text-lg font-extrabold">Items</h2>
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

          <div class="flex gap-2">
            <a href="orders.html" class="flex-1 px-4 py-2 rounded-xl bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-brand-400">View orders</a>
            <a href="shop.html" class="flex-1 px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400">Continue shopping</a>
          </div>
        </aside>
      </div>
    `;

    document.getElementById("copy-order")?.addEventListener("click", async () => {
      const txt = order.number || order.id;
      const ok = await utils.copyToClipboard(txt);
      E.ui.toast(ok ? "success" : "info", ok ? "Copied!" : "Copy not available.");
    });

    document.getElementById("print")?.addEventListener("click", () => window.print());

    const bc = document.getElementById("breadcrumbs");
    if (bc) {
      bc.innerHTML = E.components.breadcrumbs([
        { label: "Home", href: base + "index.html" },
        { label: "Orders", href: "orders.html" },
        { label: "Receipt" },
      ]);
    }
  }

  E.onReady(async function () {
    await (E.app && E.app.readyPromise ? E.app.readyPromise : Promise.resolve());
    render();
  });
})();
