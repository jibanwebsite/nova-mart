/* pages/home.js */
(function () {
  const E = (window.ECOM = window.ECOM || {});
  const utils = E.utils;

  function bindCardActions(root) {
    root.querySelectorAll("[data-add]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-add");
        const p = await E.api.getProductById(id);
        if (!p) return E.ui.toast("error", "Product not found.");
        E.actions.addToCart(id, 1, {});
        E.ui.toast("success", "Added to cart.");
      });
    });

    root.querySelectorAll("[data-wish]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-wish");
        E.actions.toggleWishlist(id);
        E.ui.toast("info", E.state.wishlist.includes(id) ? "Saved to wishlist." : "Removed from wishlist.");
        const base = E.app.basePrefix();
        const img = btn.querySelector("img");
        if (img) img.src = base + "assets/icons/" + (E.state.wishlist.includes(id) ? "heart-filled.svg" : "heart.svg");
        // quick visual update
        btn.classList.add("scale-95");
        setTimeout(() => btn.classList.remove("scale-95"), 120);
      });
    });
  }

  async function render() {
    const featuredEl = document.getElementById("featured-grid");
    const catEl = document.getElementById("categories-grid");

    if (featuredEl) featuredEl.innerHTML = E.ui.skeletonCardGrid(8);
    if (catEl) catEl.innerHTML = `
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        ${Array.from({ length: 7 }).map(() => `
          <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 h-28 animate-pulse"></div>
        `).join("")}
      </div>
    `;

    try {
      const cats = await E.api.getCategories();
      if (catEl) {
        const base = E.app.basePrefix();
        catEl.innerHTML = `
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            ${cats.map((c) => `
              <a href="${base}pages/shop.html?categoryId=${encodeURIComponent(c.id)}" class="group rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:shadow-lg hover:shadow-slate-200/50 dark:hover:shadow-black/40 focus:outline-none focus:ring-2 focus:ring-brand-400">
                <div class="flex items-center gap-3">
                  <img src="${base + c.image}" alt="" class="w-12 h-12 rounded-xl object-cover bg-slate-100 dark:bg-slate-800">
                  <div class="min-w-0">
                    <p class="font-extrabold leading-tight">${utils.escapeHtml(c.name)}</p>
                    <p class="text-xs text-slate-500 line-clamp-1">${utils.escapeHtml(c.description || "")}</p>
                  </div>
                </div>
              </a>
            `).join("")}
          </div>
        `;
      }

      const page = await E.api.listProducts({ sort: "rating_desc", page: 1, pageSize: 8 });
      if (featuredEl) {
        featuredEl.innerHTML = `
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            ${page.items.map((p) => E.components.productCard(p)).join("")}
          </div>
        `;
        bindCardActions(featuredEl);
      }
    } catch (e) {
      console.error(e);
      if (featuredEl) featuredEl.innerHTML = `<div class="rounded-2xl border border-rose-200 bg-rose-50 text-rose-800 p-4 text-sm">Failed to load products. Try refreshing.</div>`;
      E.ui.toast("error", "Failed to load store data.");
    }
  }

  E.onReady(async function () {
    await (E.app && E.app.readyPromise ? E.app.readyPromise : Promise.resolve());
    render();
  });
})();
