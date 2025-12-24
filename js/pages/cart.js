/* pages/cart.js */
(function () {
  const E = (window.ECOM = window.ECOM || {});
  const utils = E.utils;

  const ESTIMATE_KEY = "cartEstimate";

  function getEstimate() {
    return E.storage.get(ESTIMATE_KEY, { country: "US", shippingId: "ship_standard" }) || {
      country: "US",
      shippingId: "ship_standard",
    };
  }
  function setEstimate(patch) {
    const next = Object.assign(getEstimate(), patch || {});
    E.storage.set(ESTIMATE_KEY, next);
    return next;
  }

  async function resolveCartLines(list) {
    const out = [];
    for (const it of list) {
      const p = await E.api.getProductById(it.productId);
      if (!p) continue;
      out.push({ item: it, product: p });
    }
    return out;
  }

  function money(amountUSD) {
    return E.currency ? E.currency.format(amountUSD) : "$" + (amountUSD || 0).toFixed(2);
  }

  async function computeTotals(lines, shippingMethod, taxRule, coupon) {
    const subtotal = lines.reduce((sum, ln) => sum + ln.product.priceUSD * (ln.item.qty || 0), 0);
    const ship = shippingMethod ? (shippingMethod.priceUSD || 0) : 0;

    let discount = 0;
    let couponMsg = null;
    if (coupon && coupon.ok && coupon.coupon) {
      const c = coupon.coupon;
      if (c.type === "percent") discount = subtotal * (utils.toNumber(c.amount, 0) / 100);
      if (c.type === "fixed") discount = utils.toNumber(c.amountUSD, 0);
      discount = utils.clamp(discount, 0, subtotal + ship);
      couponMsg = c.description || c.code;
    }

    const taxable = Math.max(0, subtotal + ship - discount);
    const rate = utils.toNumber(taxRule && taxRule.rate, 0.07);
    const tax = taxable * rate;
    const total = taxable + tax;

    return { subtotal, ship, discount, tax, total, couponMsg, rate };
  }

  function renderEmpty() {
    const root = document.getElementById("cart-root");
    if (!root) return;
    root.innerHTML = `
      <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
        <p class="text-2xl font-extrabold" data-i18n="cart.empty">Your cart is empty.</p>
        <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">Add something you love and come back here to checkout.</p>
        <a href="shop.html" class="mt-6 inline-flex items-center justify-center px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-brand-400" data-i18n="common.continueShopping">Continue shopping</a>
      </div>
    `;
    E.i18n.apply(document);
  }

  async function render() {
    const root = document.getElementById("cart-root");
    if (!root) return;

    const cart = E.state.cart || { items: [], savedForLater: [] };
    if (!cart.items.length && !cart.savedForLater.length) return renderEmpty();

    root.innerHTML = `
      <div class="grid lg:grid-cols-3 gap-6">
        <section class="lg:col-span-2 space-y-6">
          <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div class="px-5 py-4 border-b border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3">
              <h1 class="text-lg font-extrabold" data-i18n="cart.title">Your cart</h1>
              <a href="shop.html" class="text-sm font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-300 dark:hover:text-brand-200 focus:outline-none focus:ring-2 focus:ring-brand-400 rounded-lg px-1">Add more</a>
            </div>
            <div id="cart-lines" class="divide-y divide-slate-200/70 dark:divide-slate-800"></div>
          </div>

          <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden ${cart.savedForLater.length ? "" : "hidden"}">
            <div class="px-5 py-4 border-b border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3">
              <h2 class="text-lg font-extrabold">Saved for later</h2>
            </div>
            <div id="saved-lines" class="divide-y divide-slate-200/70 dark:divide-slate-800"></div>
          </div>
        </section>

        <aside class="space-y-4">
          <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <p class="text-sm font-extrabold">Estimate</p>
            <div class="mt-3 grid gap-3">
              <div>
                <label class="text-xs font-bold text-slate-600 dark:text-slate-300" for="country">Country</label>
                <select id="country" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400">
                  <option value="US">United States</option>
                  <option value="CA">Canada</option>
                  <option value="GB">United Kingdom</option>
                  <option value="DE">Germany</option>
                  <option value="FR">France</option>
                  <option value="ES">Spain</option>
                  <option value="AU">Australia</option>
                </select>
              </div>
              <div>
                <label class="text-xs font-bold text-slate-600 dark:text-slate-300" for="shipping">Shipping</label>
                <select id="shipping" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"></select>
              </div>
            </div>
          </div>

          <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <p class="text-sm font-extrabold">Coupon</p>
            <div class="mt-3 flex gap-2">
              <input id="coupon" class="flex-1 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" placeholder="WELCOME10" data-i18n-placeholder="common.coupon" aria-label="Coupon code">
              <button id="apply-coupon" class="px-4 py-2 rounded-xl bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-brand-400" data-i18n="common.apply">Apply</button>
            </div>
            <p id="coupon-hint" class="mt-2 text-xs text-slate-500">Try WELCOME10, SAVE15, TAKE5, FREESHIP</p>
          </div>

          <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <p class="text-sm font-extrabold">Order summary</p>
            <div id="summary" class="mt-3 space-y-2 text-sm"></div>
            <button id="checkout-btn" class="mt-4 w-full px-4 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold focus:outline-none focus:ring-2 focus:ring-brand-400" data-i18n="common.checkout">Checkout</button>
            <p class="mt-2 text-xs text-slate-500">Payment is mocked. No real charges.</p>
          </div>
        </aside>
      </div>
    `;

    // Load data
    const [lines, saved, methods] = await Promise.all([
      resolveCartLines(cart.items),
      resolveCartLines(cart.savedForLater),
      E.api.getShippingMethods(),
    ]);

    // Render lines
    const linesEl = document.getElementById("cart-lines");
    const savedEl = document.getElementById("saved-lines");
    const base = E.app.basePrefix();

    function lineRow(ln, mode) {
      const it = ln.item;
      const p = ln.product;
      const img = (p.images && p.images[0]) ? base + p.images[0] : base + "assets/placeholder-product.svg";
      const v = it.variant || {};
      const variantText = [v.color, v.size].filter(Boolean).join(" • ");
      const price = money(p.priceUSD);
      const lineTotal = money(p.priceUSD * (it.qty || 0));
      const stock = (p.stock || 0) > 0;
      const actions = mode === "saved"
        ? `<button data-move="${p.id}" data-color="${utils.escapeHtml(v.color || "")}" data-size="${utils.escapeHtml(v.size || "")}" class="text-sm font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-300 dark:hover:text-brand-200 focus:outline-none focus:ring-2 focus:ring-brand-400 rounded-lg px-1" data-i18n="common.moveToCart">Move to cart</button>`
        : `<button data-save="${p.id}" data-color="${utils.escapeHtml(v.color || "")}" data-size="${utils.escapeHtml(v.size || "")}" class="text-sm font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-300 dark:hover:text-brand-200 focus:outline-none focus:ring-2 focus:ring-brand-400 rounded-lg px-1" data-i18n="common.saveForLater">Save for later</button>`;

      const qtyControl = mode === "saved"
        ? `<div class="text-xs text-slate-500">Qty: ${it.qty || 1}</div>`
        : `
          <div class="inline-flex items-center rounded-xl border border-slate-200/70 dark:border-slate-800 overflow-hidden">
            <button data-minus="${p.id}" data-color="${utils.escapeHtml(v.color || "")}" data-size="${utils.escapeHtml(v.size || "")}" class="px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" aria-label="Decrease quantity">−</button>
            <input data-qty="${p.id}" data-color="${utils.escapeHtml(v.color || "")}" data-size="${utils.escapeHtml(v.size || "")}" value="${it.qty || 1}" type="number" min="1" max="99" class="w-14 text-center bg-white dark:bg-slate-900 py-1 outline-none text-sm" aria-label="Quantity">
            <button data-plus="${p.id}" data-color="${utils.escapeHtml(v.color || "")}" data-size="${utils.escapeHtml(v.size || "")}" class="px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" aria-label="Increase quantity">+</button>
          </div>`;

      return `
        <div class="p-5 flex gap-4">
          <a href="product.html?id=${encodeURIComponent(p.id)}" class="shrink-0 rounded-xl overflow-hidden border border-slate-200/70 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400">
            <img src="${img}" alt="${utils.escapeHtml(p.name)}" class="w-24 h-20 object-cover bg-slate-100 dark:bg-slate-800">
          </a>
          <div class="flex-1 min-w-0">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <a href="product.html?id=${encodeURIComponent(p.id)}" class="font-extrabold hover:underline underline-offset-4 line-clamp-2">${utils.escapeHtml(p.name)}</a>
                <p class="mt-1 text-xs text-slate-500">${variantText ? utils.escapeHtml(variantText) : ""}</p>
                <p class="mt-2 text-xs ${stock ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"} font-semibold">${stock ? "In stock" : "Out of stock"}</p>
              </div>
              <div class="text-right">
                <div class="text-sm font-extrabold">${lineTotal}</div>
                <div class="text-xs text-slate-500">${price} each</div>
              </div>
            </div>

            <div class="mt-3 flex items-center justify-between gap-3">
              ${qtyControl}
              <div class="flex items-center gap-3">
                ${actions}
                <button data-remove="${p.id}" data-color="${utils.escapeHtml(v.color || "")}" data-size="${utils.escapeHtml(v.size || "")}" class="text-sm font-semibold text-rose-600 hover:text-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-300 rounded-lg px-1" data-i18n="common.remove">Remove</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    if (linesEl) {
      linesEl.innerHTML = lines.length ? lines.map((ln) => lineRow(ln, "cart")).join("") : `
        <div class="p-6 text-sm text-slate-600 dark:text-slate-300">No items in cart.</div>
      `;
    }
    if (savedEl) {
      savedEl.innerHTML = saved.length ? saved.map((ln) => lineRow(ln, "saved")).join("") : "";
    }

    // Populate shipping methods
    const estimate = getEstimate();
    const shipSel = document.getElementById("shipping");
    if (shipSel) {
      shipSel.innerHTML = (methods || []).map((m) => `
        <option value="${m.id}" ${m.id === estimate.shippingId ? "selected" : ""}>${utils.escapeHtml(m.name)} (${money(m.priceUSD)})</option>
      `).join("");
    }
    const countrySel = document.getElementById("country");
    if (countrySel) countrySel.value = estimate.country || "US";

    async function refreshSummary() {
      const est = getEstimate();
      const method = (methods || []).find((m) => m.id === est.shippingId) || methods[0];
      const taxRule = await E.api.getTaxRateForCountry(est.country || "US");

      let couponRes = null;
      const couponCode = (E.state.cart.coupon && E.state.cart.coupon.code) || "";
      if (couponCode) couponRes = await E.api.validateCoupon(couponCode, lines.reduce((s, ln) => s + ln.product.priceUSD * (ln.item.qty || 0), 0));

      const totals = await computeTotals(lines, method, taxRule, couponRes);
      const sumEl = document.getElementById("summary");
      if (sumEl) {
        sumEl.innerHTML = `
          <div class="flex items-center justify-between"><span class="text-slate-600 dark:text-slate-300" data-i18n="common.subtotal">Subtotal</span><span class="font-semibold">${money(totals.subtotal)}</span></div>
          <div class="flex items-center justify-between"><span class="text-slate-600 dark:text-slate-300" data-i18n="common.shipping">Shipping</span><span class="font-semibold">${money(totals.ship)}</span></div>
          ${totals.discount > 0 ? `<div class="flex items-center justify-between text-emerald-700 dark:text-emerald-300"><span>Discount</span><span class="font-semibold">−${money(totals.discount)}</span></div>` : ""}
          <div class="flex items-center justify-between"><span class="text-slate-600 dark:text-slate-300">${utils.escapeHtml(taxRule.label || "Tax")} (${Math.round(totals.rate*100)}%)</span><span class="font-semibold">${money(totals.tax)}</span></div>
          <div class="pt-3 mt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-base"><span class="font-extrabold" data-i18n="common.total">Total</span><span class="font-extrabold">${money(totals.total)}</span></div>
          ${couponCode ? `<div class="mt-2 text-xs ${couponRes && couponRes.ok ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"}">${couponRes && couponRes.ok ? `Coupon applied: ${utils.escapeHtml(couponCode)}` : `Coupon not valid: ${utils.escapeHtml(couponCode)}`}</div>` : ""}
        `;
        E.i18n.apply(sumEl);
      }
    }

    // Event handlers: qty, remove, save/move
    function vFrom(el) {
      return { color: el.getAttribute("data-color") || "", size: el.getAttribute("data-size") || "" };
    }

    root.querySelectorAll("[data-remove]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-remove");
        const v = vFrom(btn);
        // decide if removing from saved or cart based on presence
        const inCart = (E.state.cart.items || []).some((x) => x.productId === id && (x.variant?.color||"")===v.color && (x.variant?.size||"")===v.size);
        if (inCart) E.actions.removeFromCart(id, v);
        else {
          // remove from saved
          const saved2 = (E.state.cart.savedForLater || []).filter((x) => !(x.productId === id && (x.variant?.color||"")===v.color && (x.variant?.size||"")===v.size));
          E.state.cart = Object.assign({}, E.state.cart, { savedForLater: saved2 });
          E.storage.set("cart", E.state.cart);
          utils.emit("cart:changed", E.state.cart);
        }
        E.ui.toast("info", "Removed.");
        render();
      });
    });

    root.querySelectorAll("[data-save]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-save");
        const v = vFrom(btn);
        E.actions.moveToSaved(id, v);
        E.ui.toast("info", "Saved for later.");
        render();
      });
    });

    root.querySelectorAll("[data-move]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-move");
        const v = vFrom(btn);
        E.actions.moveToCart(id, v);
        E.ui.toast("success", "Moved to cart.");
        render();
      });
    });

    root.querySelectorAll("[data-minus]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-minus");
        const v = vFrom(btn);
        const it = (E.state.cart.items || []).find((x) => x.productId === id && (x.variant?.color||"")===v.color && (x.variant?.size||"")===v.size);
        if (!it) return;
        E.actions.updateCartQty(id, v, (it.qty || 1) - 1);
        render();
      });
    });

    root.querySelectorAll("[data-plus]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-plus");
        const v = vFrom(btn);
        const it = (E.state.cart.items || []).find((x) => x.productId === id && (x.variant?.color||"")===v.color && (x.variant?.size||"")===v.size);
        if (!it) return;
        E.actions.updateCartQty(id, v, (it.qty || 1) + 1);
        render();
      });
    });

    root.querySelectorAll("[data-qty]").forEach((input) => {
      input.addEventListener("change", () => {
        const id = input.getAttribute("data-qty");
        const v = vFrom(input);
        const q = parseInt(input.value || "1", 10);
        E.actions.updateCartQty(id, v, q);
        render();
      });
    });

    // estimate select changes
    countrySel?.addEventListener("change", () => {
      setEstimate({ country: countrySel.value });
      refreshSummary();
    });
    shipSel?.addEventListener("change", () => {
      setEstimate({ shippingId: shipSel.value });
      refreshSummary();
    });

    // coupon
    const couponInput = document.getElementById("coupon");
    if (couponInput) couponInput.value = (E.state.cart.coupon && E.state.cart.coupon.code) || "";
    document.getElementById("apply-coupon")?.addEventListener("click", async () => {
      const code = String(couponInput.value || "").trim().toUpperCase();
      if (!code) {
        E.actions.setCoupon(null);
        E.ui.toast("info", "Coupon removed.");
        refreshSummary();
        return;
      }
      const subtotal = lines.reduce((sum, ln) => sum + ln.product.priceUSD * (ln.item.qty || 0), 0);
      const res = await E.api.validateCoupon(code, subtotal);
      if (!res.ok) {
        E.ui.toast("error", res.error || "Coupon not valid.");
        return;
      }
      E.actions.setCoupon(code);
      E.ui.toast("success", "Coupon applied.");
      refreshSummary();
    });

    // checkout
    document.getElementById("checkout-btn")?.addEventListener("click", () => {
      if (!(E.actions.currentUser())) {
        const rt = encodeURIComponent("pages/cart.html");
        E.router.go("login.html?returnTo=" + rt);
        return;
      }
      E.router.go("checkout.html");
    });

    await refreshSummary();
    E.i18n.apply(document);
  }

  E.onReady(async function () {
    await (E.app && E.app.readyPromise ? E.app.readyPromise : Promise.resolve());
    const bc = document.getElementById("breadcrumbs");
    if (bc) {
      bc.innerHTML = E.components.breadcrumbs([
        { label: "Home", href: E.app.basePrefix() + "index.html" },
        { label: "Cart" },
      ]);
    }
    render();
  });
})();
