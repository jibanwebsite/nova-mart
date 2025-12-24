/* pages/wishlist.js */
(function () {
  const E = (window.ECOM = window.ECOM || {});
  const utils = E.utils;

  async function render() {
    const root = document.getElementById("wishlist-root");
    if (!root) return;

    const ids = E.state.wishlist || [];
    const base = E.app.basePrefix();

    const bc = document.getElementById("breadcrumbs");
    if (bc) {
      bc.innerHTML = E.components.breadcrumbs([
        { label: "Home", href: base + "index.html" },
        { label: "Wishlist" },
      ]);
    }

    if (!ids.length) {
      root.innerHTML = `
        <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
          <p class="text-2xl font-extrabold" data-i18n="wishlist.title">Wishlist</p>
          <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">No saved items yet. Tap the heart on products you like.</p>
          <a href="shop.html" class="mt-6 inline-flex items-center justify-center px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-brand-400">Browse products</a>
        </div>
      `;
      E.i18n.apply(document);
      return;
    }

    root.innerHTML = E.ui.skeletonCardGrid(8);

    const items = [];
    for (const id of ids) {
      const p = await E.api.getProductById(id);
      if (p) items.push(p);
    }

    root.innerHTML = `
      <div class="flex items-center justify-between gap-3">
        <h1 class="text-2xl font-extrabold" data-i18n="wishlist.title">Wishlist</h1>
        <button id="clear" class="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400">Clear</button>
      </div>
      <div class="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        ${items.map((p) => E.components.productCard(p)).join("")}
      </div>
    `;

    root.querySelectorAll("[data-add]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-add");
        E.actions.addToCart(id, 1, {});
        E.ui.toast("success", "Added to cart.");
      });
    });
    root.querySelectorAll("[data-wish]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-wish");
        E.actions.toggleWishlist(id);
        E.ui.toast("info", "Removed from wishlist.");
        render();
      });
    });

    document.getElementById("clear")?.addEventListener("click", async () => {
      const ok = await E.ui.confirm({
        title: "Clear wishlist?",
        message: "This removes all saved items from this device.",
        danger: true,
        confirmLabel: "Clear",
      });
      if (!ok) return;
      E.state.wishlist = [];
      E.storage.set("wishlist", []);
      utils.emit("wishlist:changed", []);
      render();
    });

    E.i18n.apply(document);
  }

  E.onReady(async function () {
    await (E.app && E.app.readyPromise ? E.app.readyPromise : Promise.resolve());
    render();
  });
})();
