/* pages/checkout.js */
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

  function money(amountUSD) {
    return E.currency ? E.currency.format(amountUSD) : "$" + (amountUSD || 0).toFixed(2);
  }

  async function resolveCartLines() {
    const cart = E.state.cart || { items: [] };
    const out = [];
    for (const it of cart.items || []) {
      const p = await E.api.getProductById(it.productId);
      if (!p) continue;
      out.push({ item: it, product: p });
    }
    return out;
  }

  async function computeTotals(lines, shippingMethod, taxRule, couponRes) {
    const subtotal = lines.reduce((sum, ln) => sum + ln.product.priceUSD * (ln.item.qty || 0), 0);
    const ship = shippingMethod ? (shippingMethod.priceUSD || 0) : 0;

    let discount = 0;
    if (couponRes && couponRes.ok && couponRes.coupon) {
      const c = couponRes.coupon;
      if (c.type === "percent") discount = subtotal * (utils.toNumber(c.amount, 0) / 100);
      if (c.type === "fixed") discount = utils.toNumber(c.amountUSD, 0);
      discount = utils.clamp(discount, 0, subtotal + ship);
    }

    const taxable = Math.max(0, subtotal + ship - discount);
    const rate = utils.toNumber(taxRule && taxRule.rate, 0.07);
    const tax = taxable * rate;
    const total = taxable + tax;

    return { subtotal, ship, discount, tax, total, rate };
  }

  function validateAddress(form) {
    const required = ["fullName","email","address1","city","region","postal","country"];
    for (const k of required) {
      const el = form.elements[k];
      if (!el || !String(el.value || "").trim()) return { ok: false, error: "Please complete all required fields." };
    }
    if (!/^\S+@\S+\.\S+$/.test(String(form.elements.email.value || ""))) {
      return { ok: false, error: "Enter a valid email address." };
    }
    return { ok: true };
  }

  function validatePayment(form) {
    const num = String(form.elements.cardNumber.value || "").replace(/\s+/g, "");
    const exp = String(form.elements.cardExpiry.value || "").trim();
    const cvc = String(form.elements.cardCvc.value || "").trim();
    if (num.length < 12) return { ok: false, error: "Card number looks too short." };
    if (!/^\d{2}\/\d{2}$/.test(exp)) return { ok: false, error: "Expiry should be MM/YY." };
    if (!/^\d{3,4}$/.test(cvc)) return { ok: false, error: "CVC should be 3–4 digits." };
    return { ok: true, last4: num.slice(-4) };
  }

  async function render() {
    if (!E.app.requireAuth()) return;

    const cart = E.state.cart || { items: [] };
    if (!cart.items || !cart.items.length) {
      E.router.go("cart.html");
      return;
    }

    const root = document.getElementById("checkout-root");
    if (!root) return;

    root.innerHTML = `
      <div class="grid lg:grid-cols-3 gap-6">
        <section class="lg:col-span-2 space-y-6">
          <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <h1 class="text-xl font-extrabold" data-i18n="checkout.title">Checkout</h1>
            <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">This is a mock checkout—no real payments.</p>
          </div>

          <form id="checkout-form" class="space-y-6">
            <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <h2 class="text-base font-extrabold">Shipping address</h2>
              <div class="mt-4 grid gap-3 sm:grid-cols-2">
                <div class="sm:col-span-2">
                  <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Full name *</label>
                  <input name="fullName" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" autocomplete="name">
                </div>
                <div>
                  <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Email *</label>
                  <input name="email" type="email" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" autocomplete="email">
                </div>
                <div>
                  <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Phone</label>
                  <input name="phone" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" autocomplete="tel">
                </div>
                <div class="sm:col-span-2">
                  <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Address line 1 *</label>
                  <input name="address1" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" autocomplete="address-line1">
                </div>
                <div class="sm:col-span-2">
                  <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Address line 2</label>
                  <input name="address2" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" autocomplete="address-line2">
                </div>
                <div>
                  <label class="text-xs font-bold text-slate-600 dark:text-slate-300">City *</label>
                  <input name="city" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" autocomplete="address-level2">
                </div>
                <div>
                  <label class="text-xs font-bold text-slate-600 dark:text-slate-300">State/Region *</label>
                  <input name="region" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" autocomplete="address-level1">
                </div>
                <div>
                  <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Postal code *</label>
                  <input name="postal" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" autocomplete="postal-code">
                </div>
                <div>
                  <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Country *</label>
                  <select name="country" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400">
                    <option value="US">United States</option>
                    <option value="CA">Canada</option>
                    <option value="GB">United Kingdom</option>
                    <option value="DE">Germany</option>
                    <option value="FR">France</option>
                    <option value="ES">Spain</option>
                    <option value="AU">Australia</option>
                  </select>
                </div>
              </div>
            </div>

            <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <h2 class="text-base font-extrabold">Shipping method</h2>
              <div id="shipping-methods" class="mt-4 grid gap-3"></div>
            </div>

            <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <h2 class="text-base font-extrabold">Payment (mock)</h2>
              <div class="mt-4 grid gap-3 sm:grid-cols-2">
                <div class="sm:col-span-2">
                  <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Card number *</label>
                  <input name="cardNumber" inputmode="numeric" placeholder="4242 4242 4242 4242" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400">
                </div>
                <div>
                  <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Expiry (MM/YY) *</label>
                  <input name="cardExpiry" placeholder="12/34" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400">
                </div>
                <div>
                  <label class="text-xs font-bold text-slate-600 dark:text-slate-300">CVC *</label>
                  <input name="cardCvc" inputmode="numeric" placeholder="123" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400">
                </div>
              </div>
            </div>

            <button id="place-order" type="submit" class="w-full px-4 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold focus:outline-none focus:ring-2 focus:ring-brand-400" data-i18n="checkout.placeOrder">Place order</button>
          </form>
        </section>

        <aside class="space-y-4">
          <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <p class="text-sm font-extrabold">Order summary</p>
            <div id="summary-lines" class="mt-4 space-y-3"></div>
            <div id="summary-totals" class="mt-4 space-y-2 text-sm"></div>
            <div class="mt-4 text-xs text-slate-500">Coupon: <span class="font-semibold" id="summary-coupon">—</span></div>
          </div>
        </aside>
      </div>
    `;

    const user = E.actions.currentUser();
    const form = document.getElementById("checkout-form");

    // Prefill
    form.elements.fullName.value = user.name || "";
    form.elements.email.value = user.email || "";
    const est = getEstimate();
    form.elements.country.value = est.country || "US";

    const lines = await resolveCartLines();
    const methods = await E.api.getShippingMethods();
    const taxRule = await E.api.getTaxRateForCountry(form.elements.country.value);

    // Shipping methods
    const shipWrap = document.getElementById("shipping-methods");
    const selectedShip = est.shippingId || (methods[0] && methods[0].id);
    if (shipWrap) {
      shipWrap.innerHTML = methods.map((m) => `
        <label class="flex items-start gap-3 rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
          <input type="radio" name="ship" value="${m.id}" ${m.id === selectedShip ? "checked" : ""} class="mt-1">
          <div class="min-w-0">
            <p class="font-extrabold">${utils.escapeHtml(m.name)} <span class="text-sm text-slate-500 font-semibold">(${money(m.priceUSD)})</span></p>
            <p class="text-sm text-slate-600 dark:text-slate-300">${utils.escapeHtml(m.etaDays)} • ${utils.escapeHtml(m.description || "")}</p>
          </div>
        </label>
      `).join("");
    }

    async function refreshSummary() {
      const chosen = form.elements.ship ? form.elements.ship.value : selectedShip;
      const method = methods.find((m) => m.id === chosen) || methods[0];
      const taxRule2 = await E.api.getTaxRateForCountry(form.elements.country.value);

      const couponCode = (E.state.cart.coupon && E.state.cart.coupon.code) || "";
      let couponRes = null;
      if (couponCode) couponRes = await E.api.validateCoupon(couponCode, lines.reduce((s, ln) => s + ln.product.priceUSD * (ln.item.qty || 0), 0));
      const totals = await computeTotals(lines, method, taxRule2, couponRes);

      const lineEl = document.getElementById("summary-lines");
      if (lineEl) {
        const base = E.app.basePrefix();
        lineEl.innerHTML = lines.map((ln) => {
          const p = ln.product;
          const img = (p.images && p.images[0]) ? base + p.images[0] : base + "assets/placeholder-product.svg";
          const v = ln.item.variant || {};
          const vv = [v.color, v.size].filter(Boolean).join(" • ");
          return `
            <div class="flex gap-3">
              <img src="${img}" alt="" class="w-14 h-12 rounded-xl object-cover border border-slate-200/70 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
              <div class="min-w-0 flex-1">
                <p class="text-sm font-extrabold line-clamp-1">${utils.escapeHtml(p.name)}</p>
                <p class="text-xs text-slate-500">${vv ? utils.escapeHtml(vv) + " • " : ""}Qty ${ln.item.qty || 1}</p>
              </div>
              <div class="text-sm font-semibold">${money(p.priceUSD * (ln.item.qty || 0))}</div>
            </div>
          `;
        }).join("");
      }

      const totalsEl = document.getElementById("summary-totals");
      if (totalsEl) {
        totalsEl.innerHTML = `
          <div class="flex items-center justify-between"><span class="text-slate-600 dark:text-slate-300">Subtotal</span><span class="font-semibold">${money(totals.subtotal)}</span></div>
          <div class="flex items-center justify-between"><span class="text-slate-600 dark:text-slate-300">Shipping</span><span class="font-semibold">${money(totals.ship)}</span></div>
          ${totals.discount > 0 ? `<div class="flex items-center justify-between text-emerald-700 dark:text-emerald-300"><span>Discount</span><span class="font-semibold">−${money(totals.discount)}</span></div>` : ""}
          <div class="flex items-center justify-between"><span class="text-slate-600 dark:text-slate-300">${utils.escapeHtml(taxRule2.label || "Tax")} (${Math.round(totals.rate*100)}%)</span><span class="font-semibold">${money(totals.tax)}</span></div>
          <div class="pt-3 mt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-base"><span class="font-extrabold">Total</span><span class="font-extrabold">${money(totals.total)}</span></div>
        `;
      }

      const couponEl = document.getElementById("summary-coupon");
      if (couponEl) couponEl.textContent = couponCode || "—";

      return { totals, method, taxRule: taxRule2, couponCode, couponRes };
    }

    form.elements.country.addEventListener("change", () => {
      E.storage.set(ESTIMATE_KEY, Object.assign(getEstimate(), { country: form.elements.country.value }));
      refreshSummary();
    });
    form.querySelectorAll("input[name='ship']").forEach((r) =>
      r.addEventListener("change", () => {
        E.storage.set(ESTIMATE_KEY, Object.assign(getEstimate(), { shippingId: r.value }));
        refreshSummary();
      })
    );

    let summaryState = await refreshSummary();

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const a = validateAddress(form);
      if (!a.ok) return E.ui.toast("error", a.error);

      const p = validatePayment(form);
      if (!p.ok) return E.ui.toast("error", p.error);

      // refresh summary before placing
      summaryState = await refreshSummary();

      const placeBtn = document.getElementById("place-order");
      placeBtn.disabled = true;
      placeBtn.classList.add("opacity-70");

      try {
        const orderId = utils.uid("ord");
        const orderNumber = "NM-" + String(Date.now()).slice(-8);

        const address = {
          fullName: form.elements.fullName.value.trim(),
          email: form.elements.email.value.trim(),
          phone: form.elements.phone.value.trim(),
          address1: form.elements.address1.value.trim(),
          address2: form.elements.address2.value.trim(),
          city: form.elements.city.value.trim(),
          region: form.elements.region.value.trim(),
          postal: form.elements.postal.value.trim(),
          country: form.elements.country.value,
        };

        const order = {
          id: orderId,
          number: orderNumber,
          userId: user.id,
          status: "Pending",
          createdAt: utils.nowIso(),
          updatedAt: utils.nowIso(),
          currency: E.currency.current(),
          locale: E.i18n.locale(),
          items: lines.map((ln) => ({
            productId: ln.product.id,
            name: ln.product.name,
            sku: ln.product.sku,
            priceUSD: ln.product.priceUSD,
            qty: ln.item.qty || 1,
            variant: ln.item.variant || {},
            image: (ln.product.images && ln.product.images[0]) ? ln.product.images[0] : "",
          })),
          totals: {
            subtotalUSD: summaryState.totals.subtotal,
            shippingUSD: summaryState.totals.ship,
            discountUSD: summaryState.totals.discount,
            taxUSD: summaryState.totals.tax,
            totalUSD: summaryState.totals.total,
            couponCode: summaryState.couponCode || "",
          },
          shipping: {
            methodId: summaryState.method.id,
            methodName: summaryState.method.name,
            etaDays: summaryState.method.etaDays,
            address,
          },
          payment: { method: "card", last4: p.last4 },
        };

        E.actions.addOrder(order);
        E.actions.clearCart();

        E.ui.toast("success", "Order placed!");
        E.router.go("order-success.html?orderId=" + encodeURIComponent(orderId));
      } catch (err) {
        console.error(err);
        E.ui.toast("error", "Could not place order. Try again.");
      } finally {
        placeBtn.disabled = false;
        placeBtn.classList.remove("opacity-70");
      }
    });

    E.i18n.apply(document);
  }

  E.onReady(async function () {
    await (E.app && E.app.readyPromise ? E.app.readyPromise : Promise.resolve());
    const bc = document.getElementById("breadcrumbs");
    if (bc) {
      bc.innerHTML = E.components.breadcrumbs([
        { label: "Home", href: E.app.basePrefix() + "index.html" },
        { label: "Cart", href: "cart.html" },
        { label: "Checkout" },
      ]);
    }
    render();
  });
})();
