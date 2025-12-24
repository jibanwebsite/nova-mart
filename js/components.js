/* components.js - shared small render helpers */
(function () {
  const E = (window.ECOM = window.ECOM || {});
  const utils = E.utils;

  function basePrefix() {
    return E.app ? E.app.basePrefix() : (location.pathname.includes("/pages/") ? "../" : "./");
  }

  function productUrl(p) {
    const base = basePrefix();
    return base + "pages/product.html?id=" + encodeURIComponent(p.id);
  }

  function productCard(p, opts) {
    const o = opts || {};
    const base = basePrefix();
    const img = (p.images && p.images[0]) ? (base + p.images[0]) : (base + "assets/placeholder-product.svg");
    const badge = (p.badges || []).slice(0, 2);
    const inStock = (p.stock || 0) > 0;
    const price = E.currency ? E.currency.format(p.priceUSD) : ("$" + p.priceUSD.toFixed(2));
    const compare = p.compareAtUSD ? (E.currency ? E.currency.format(p.compareAtUSD) : ("$" + p.compareAtUSD.toFixed(2))) : "";
    const wish = E.state && Array.isArray(E.state.wishlist) && E.state.wishlist.includes(p.id);

    return `
      <article class="group rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden hover:shadow-lg hover:shadow-slate-200/50 dark:hover:shadow-black/40 transition-shadow">
        <a href="${productUrl(p)}" class="block relative">
          <img src="${img}" alt="${utils.escapeHtml(p.name)}" class="w-full h-40 object-cover bg-slate-100 dark:bg-slate-800">
          <div class="absolute top-3 left-3 flex flex-wrap gap-2">
            ${badge.map(b => `<span class="text-[11px] font-extrabold px-2 py-1 rounded-full ${b==="Sale" ? "bg-rose-600 text-white" : "bg-white/80 dark:bg-slate-950/60 text-slate-900 dark:text-white ring-1 ring-black/10 dark:ring-white/10"}">${utils.escapeHtml(b)}</span>`).join("")}
          </div>
          ${!inStock ? `<div class="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span class="px-3 py-1 rounded-full bg-white text-slate-900 text-xs font-extrabold" data-i18n="common.outOfStock">Out of stock</span>
          </div>` : ""}
        </a>
        <div class="p-4 space-y-2">
          <div class="flex items-start justify-between gap-3">
            <a href="${productUrl(p)}" class="min-w-0">
              <h3 class="font-extrabold leading-snug line-clamp-2 group-hover:underline decoration-brand-400 underline-offset-4">${utils.escapeHtml(p.name)}</h3>
              <div class="mt-1 flex items-center gap-2">
                ${E.ui ? E.ui.stars(p.rating, `${p.rating} rating`) : ""}
                <span class="text-xs text-slate-500">(${utils.escapeHtml(p.reviewCount || 0)})</span>
              </div>
            </a>
            <button data-wish="${p.id}" class="shrink-0 rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" aria-label="Toggle wishlist">
              <img src="${base}assets/icons/${wish ? "heart-filled.svg" : "heart.svg"}" class="w-5 h-5" alt="">
            </button>
          </div>

          <div class="flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="text-sm font-extrabold">${price} ${compare ? `<span class="text-xs font-bold text-slate-500 line-through">${compare}</span>` : ""}</div>
              <div class="text-xs text-slate-500">${inStock ? `${p.stock} left` : "Back soon"}</div>
            </div>
            <button data-add="${p.id}" class="px-3 py-2 rounded-xl text-sm font-semibold bg-brand-600 hover:bg-brand-700 text-white focus:outline-none focus:ring-2 focus:ring-brand-400 disabled:opacity-60" ${inStock ? "" : "disabled"} data-i18n="common.addToCart">Add to cart</button>
          </div>
        </div>
      </article>
    `;
  }

  function breadcrumbs(items) {
    const base = basePrefix();
    const parts = (items || []).map((it, idx) => {
      const last = idx === items.length - 1;
      if (last) {
        return `<span class="text-sm font-semibold text-slate-700 dark:text-slate-200">${utils.escapeHtml(it.label || "")}</span>`;
      }
      return `<a href="${it.href || base + "index.html"}" class="text-sm font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white focus:outline-none focus:ring-2 focus:ring-brand-400 rounded-lg px-1">${utils.escapeHtml(it.label || "")}</a>
        <img src="${base}assets/icons/chevron-right.svg" class="w-4 h-4 text-slate-400" alt="">`;
    });
    return `<nav class="flex items-center gap-1" aria-label="Breadcrumb">${parts.join("")}</nav>`;
  }

  E.components = { productCard, productUrl, breadcrumbs };
})();
