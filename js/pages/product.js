/* pages/product.js */
(function () {
  const E = (window.ECOM = window.ECOM || {});
  const utils = E.utils;

  function getId() {
    const q = utils.getQuery();
    return q.id || "";
  }

  function renderSkeleton() {
    const el = document.getElementById("product-root");
    if (!el) return;
    el.innerHTML = `
      <div class="grid lg:grid-cols-2 gap-6">
        <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden animate-pulse">
          <div class="h-80 bg-slate-200 dark:bg-slate-800"></div>
        </div>
        <div class="space-y-4">
          <div class="h-8 bg-slate-200 dark:bg-slate-800 rounded w-3/4 animate-pulse"></div>
          <div class="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2 animate-pulse"></div>
          <div class="h-28 bg-slate-200 dark:bg-slate-800 rounded animate-pulse"></div>
          <div class="h-12 bg-slate-200 dark:bg-slate-800 rounded animate-pulse"></div>
        </div>
      </div>
    `;
  }

  function renderNotFound() {
    const el = document.getElementById("product-root");
    if (!el) return;
    el.innerHTML = `
      <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
        <p class="text-xl font-extrabold">Product not found</p>
        <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">The link may be outdated.</p>
        <a href="shop.html" class="mt-6 inline-flex items-center justify-center px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-brand-400">Back to shop</a>
      </div>
    `;
  }

  function variantDefaults(product) {
    const v = product.variants || {};
    const color = (v.colors && v.colors[0] && v.colors[0].name) || "";
    const size = (v.sizes && v.sizes[0]) || "";
    return { color, size };
  }

  async function render(product) {
    const base = E.app.basePrefix();
    const root = document.getElementById("product-root");
    if (!root) return;

    const img0 = product.images && product.images[0] ? base + product.images[0] : base + "assets/placeholder-product.svg";
    const inStock = (product.stock || 0) > 0;
    const price = E.currency.format(product.priceUSD);
    const compare = product.compareAtUSD ? E.currency.format(product.compareAtUSD) : "";
    const wish = E.state.wishlist.includes(product.id);

    const v = variantDefaults(product);

    // breadcrumbs
    const cats = await E.api.getCategories();
    const cat = cats.find((c) => c.id === product.categoryId);
    const bc = document.getElementById("breadcrumbs");
    if (bc) {
      bc.innerHTML = E.components.breadcrumbs([
        { label: "Home", href: base + "index.html" },
        { label: "Shop", href: base + "pages/shop.html" },
        { label: cat ? cat.name : "Category", href: base + "pages/shop.html?categoryId=" + encodeURIComponent(product.categoryId) },
        { label: product.name },
      ]);
    }

    root.innerHTML = `
      <section class="grid lg:grid-cols-2 gap-8">
        <div class="space-y-4">
          <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <img id="main-image" src="${img0}" alt="${utils.escapeHtml(product.name)}" class="w-full h-[360px] sm:h-[440px] object-cover bg-slate-100 dark:bg-slate-800">
          </div>
          <div class="flex gap-3 overflow-auto pb-2" aria-label="Product image gallery">
            ${(product.images || []).map((src, idx) => `
              <button data-img="${base + src}" class="shrink-0 rounded-xl border border-slate-200/70 dark:border-slate-800 overflow-hidden focus:outline-none focus:ring-2 focus:ring-brand-400 ${idx===0 ? "ring-2 ring-brand-400" : ""}" aria-label="View image ${idx+1}">
                <img src="${base + src}" alt="" class="w-24 h-20 object-cover bg-slate-100 dark:bg-slate-800">
              </button>
            `).join("")}
          </div>
        </div>

        <div class="space-y-5">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight">${utils.escapeHtml(product.name)}</h1>
              <div class="mt-2 flex items-center gap-2">
                ${E.ui.stars(product.rating, `${product.rating} rating`)}
                <a href="#reviews" class="text-sm font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white focus:outline-none focus:ring-2 focus:ring-brand-400 rounded-lg px-1">${utils.escapeHtml(product.reviewCount || 0)} reviews</a>
              </div>
            </div>
            <button id="wish-btn" class="rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" aria-label="Toggle wishlist">
              <img src="${base}assets/icons/${wish ? "heart-filled.svg" : "heart.svg"}" class="w-6 h-6" alt="">
            </button>
          </div>

          <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div class="flex items-end justify-between gap-4">
              <div>
                <div class="text-2xl font-extrabold">${price} ${compare ? `<span class="text-sm font-bold text-slate-500 line-through ml-2">${compare}</span>` : ""}</div>
                <div class="mt-1 text-sm ${inStock ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"} font-semibold">
                  ${inStock ? `${product.stock} in stock` : "Out of stock"}
                </div>
              </div>
              <div class="text-xs text-slate-500 text-right">
                <div>SKU: <span class="font-semibold text-slate-700 dark:text-slate-200">${utils.escapeHtml(product.sku || product.id)}</span></div>
                <div>Free returns (demo)</div>
              </div>
            </div>

            <div class="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label class="text-xs font-extrabold text-slate-600 dark:text-slate-300">Color</label>
                <div id="color-options" class="mt-2 flex flex-wrap gap-2"></div>
              </div>
              <div>
                <label class="text-xs font-extrabold text-slate-600 dark:text-slate-300">Size</label>
                <div id="size-options" class="mt-2"></div>
              </div>
            </div>

            <div class="mt-4 flex flex-wrap items-center gap-3">
              <div class="inline-flex items-center rounded-xl border border-slate-200/70 dark:border-slate-800 overflow-hidden">
                <button id="qty-minus" class="px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" aria-label="Decrease quantity">−</button>
                <input id="qty" type="number" min="1" max="99" value="1" class="w-16 text-center bg-white dark:bg-slate-900 py-2 outline-none" aria-label="Quantity">
                <button id="qty-plus" class="px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" aria-label="Increase quantity">+</button>
              </div>

              <button id="add-btn" class="flex-1 px-4 py-3 rounded-xl text-sm sm:text-base font-extrabold bg-brand-600 hover:bg-brand-700 text-white focus:outline-none focus:ring-2 focus:ring-brand-400 disabled:opacity-60" ${inStock ? "" : "disabled"} data-i18n="common.addToCart">Add to cart</button>
            </div>

            <p class="mt-4 text-sm text-slate-600 dark:text-slate-300">${utils.escapeHtml(product.description || "")}</p>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p class="text-sm font-extrabold" data-i18n="product.details">Product details</p>
              <ul class="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                ${(product.highlights || []).map((h) => `<li class="flex gap-2"><span class="text-brand-600">•</span><span>${utils.escapeHtml(h)}</span></li>`).join("")}
              </ul>
            </div>
            <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p class="text-sm font-extrabold">Specs</p>
              <dl class="mt-3 space-y-2 text-sm">
                ${Object.keys(product.specs || {}).map((k) => `
                  <div class="flex items-start justify-between gap-3">
                    <dt class="text-slate-500">${utils.escapeHtml(k)}</dt>
                    <dd class="text-slate-800 dark:text-slate-100 font-semibold text-right">${utils.escapeHtml(product.specs[k])}</dd>
                  </div>
                `).join("")}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section id="reviews" class="mt-10">
        <div class="flex items-center justify-between gap-4">
          <h2 class="text-xl font-extrabold" data-i18n="product.reviews">Reviews</h2>
          <a class="text-sm font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-300 dark:hover:text-brand-200 focus:outline-none focus:ring-2 focus:ring-brand-400 rounded-lg px-1" href="${base}pages/shop.html?categoryId=${encodeURIComponent(product.categoryId)}">More like this</a>
        </div>
        <div id="reviews-list" class="mt-4 grid gap-4 sm:grid-cols-2"></div>
      </section>

      <section class="mt-10">
        <h2 class="text-xl font-extrabold" data-i18n="product.related">Related products</h2>
        <div id="related-grid" class="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"></div>
      </section>
    `;

    // variants
    const colorWrap = document.getElementById("color-options");
    const sizeWrap = document.getElementById("size-options");
    const colors = (product.variants && product.variants.colors) || [];
    const sizes = (product.variants && product.variants.sizes) || [];
    let selected = { color: v.color, size: v.size };

    if (colorWrap) {
      colorWrap.innerHTML = colors.length
        ? colors.map((c) => `
            <button data-color="${utils.escapeHtml(c.name)}" class="px-3 py-2 rounded-xl text-sm font-semibold border ${c.name===selected.color ? "border-brand-600 ring-2 ring-brand-400" : "border-slate-200/70 dark:border-slate-800"} hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400 inline-flex items-center gap-2" aria-label="Select color ${utils.escapeHtml(c.name)}">
              <span class="w-4 h-4 rounded-full" style="background:${c.hex || "#94a3b8"}"></span>
              <span>${utils.escapeHtml(c.name)}</span>
            </button>
          `).join("")
        : `<p class="text-sm text-slate-500">—</p>`;

      colorWrap.querySelectorAll("[data-color]").forEach((btn) => {
        btn.addEventListener("click", () => {
          selected.color = btn.getAttribute("data-color") || "";
          // update styling
          colorWrap.querySelectorAll("[data-color]").forEach((b) => b.classList.remove("border-brand-600","ring-2","ring-brand-400"));
          btn.classList.add("border-brand-600","ring-2","ring-brand-400");
        });
      });
    }

    if (sizeWrap) {
      if (!sizes.length) {
        sizeWrap.innerHTML = `<p class="text-sm text-slate-500">—</p>`;
      } else if (sizes.length <= 8) {
        sizeWrap.innerHTML = `<div class="flex flex-wrap gap-2">` + sizes.map((s) => `
          <button data-size="${utils.escapeHtml(s)}" class="px-3 py-2 rounded-xl text-sm font-semibold border ${s===selected.size ? "border-brand-600 ring-2 ring-brand-400" : "border-slate-200/70 dark:border-slate-800"} hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" aria-label="Select size ${utils.escapeHtml(s)}">${utils.escapeHtml(s)}</button>
        `).join("") + `</div>`;

        sizeWrap.querySelectorAll("[data-size]").forEach((btn) => {
          btn.addEventListener("click", () => {
            selected.size = btn.getAttribute("data-size") || "";
            sizeWrap.querySelectorAll("[data-size]").forEach((b) => b.classList.remove("border-brand-600","ring-2","ring-brand-400"));
            btn.classList.add("border-brand-600","ring-2","ring-brand-400");
          });
        });
      } else {
        sizeWrap.innerHTML = `
          <select id="size-select" class="w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" aria-label="Select size">
            ${sizes.map((s) => `<option value="${utils.escapeHtml(s)}" ${s===selected.size ? "selected" : ""}>${utils.escapeHtml(s)}</option>`).join("")}
          </select>
        `;
        const ss = document.getElementById("size-select");
        ss.addEventListener("change", () => (selected.size = ss.value));
      }
    }

    // Gallery
    const mainImg = document.getElementById("main-image");
    root.querySelectorAll("[data-img]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const src = btn.getAttribute("data-img");
        if (src && mainImg) mainImg.src = src;
        root.querySelectorAll("[data-img]").forEach((b) => b.classList.remove("ring-2","ring-brand-400"));
        btn.classList.add("ring-2","ring-brand-400");
      });
    });

    // qty controls
    const qty = document.getElementById("qty");
    document.getElementById("qty-minus")?.addEventListener("click", () => {
      qty.value = String(Math.max(1, parseInt(qty.value || "1", 10) - 1));
    });
    document.getElementById("qty-plus")?.addEventListener("click", () => {
      qty.value = String(Math.min(99, parseInt(qty.value || "1", 10) + 1));
    });

    // wishlist
    document.getElementById("wish-btn")?.addEventListener("click", () => {
      E.actions.toggleWishlist(product.id);
      E.ui.toast("info", E.state.wishlist.includes(product.id) ? "Saved to wishlist." : "Removed from wishlist.");
      const img = document.querySelector("#wish-btn img");
      if (img) img.src = base + "assets/icons/" + (E.state.wishlist.includes(product.id) ? "heart-filled.svg" : "heart.svg");
    });

    // add to cart
    document.getElementById("add-btn")?.addEventListener("click", () => {
      const q = Math.max(1, parseInt(qty.value || "1", 10));
      E.actions.addToCart(product.id, q, selected);
      E.ui.toast("success", "Added to cart.");
    });

    // reviews
    const reviewsEl = document.getElementById("reviews-list");
    if (reviewsEl) {
      reviewsEl.innerHTML = `
        <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 animate-pulse h-28"></div>
        <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 animate-pulse h-28"></div>
      `;
      const list = await E.api.getReviewsForProduct(product.id);
      reviewsEl.innerHTML = list.length
        ? list.slice(0, 6).map((r) => `
          <article class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="font-extrabold">${utils.escapeHtml(r.title || "")}</p>
                <div class="mt-1 flex items-center gap-2">
                  ${E.ui.stars(r.rating, `${r.rating} out of 5`)}
                  <span class="text-xs text-slate-500">${utils.escapeHtml(r.userName || "Customer")} • ${utils.escapeHtml((r.createdAt || "").slice(0,10))}</span>
                </div>
              </div>
            </div>
            <p class="mt-3 text-sm text-slate-600 dark:text-slate-300">${utils.escapeHtml(r.body || "")}</p>
          </article>
        `).join("")
        : `<div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-sm text-slate-600 dark:text-slate-300">No reviews yet.</div>`;
    }

    // related
    const relEl = document.getElementById("related-grid");
    if (relEl) {
      relEl.innerHTML = Array.from({ length: 4 }).map(() => `
        <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden animate-pulse">
          <div class="h-40 bg-slate-200 dark:bg-slate-800"></div>
          <div class="p-4 space-y-3">
            <div class="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
            <div class="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
            <div class="h-9 bg-slate-200 dark:bg-slate-800 rounded"></div>
          </div>
        </div>
      `).join("");
      const rel = await E.api.getRelatedProducts(product, 4);
      relEl.innerHTML = rel.map((p) => E.components.productCard(p)).join("");
      // bind actions
      relEl.querySelectorAll("[data-add]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-add");
          E.actions.addToCart(id, 1, {});
          E.ui.toast("success", "Added to cart.");
        });
      });
      relEl.querySelectorAll("[data-wish]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-wish");
          E.actions.toggleWishlist(id);
          E.ui.toast("info", E.state.wishlist.includes(id) ? "Saved to wishlist." : "Removed from wishlist.");
        });
      });
    }

    E.i18n.apply(document);
  }

  E.onReady(async function () {
    await (E.app && E.app.readyPromise ? E.app.readyPromise : Promise.resolve());
    renderSkeleton();

    const id = getId();
    if (!id) return renderNotFound();

    try {
      const p = await E.api.getProductById(id);
      if (!p) return renderNotFound();
      render(p);
    } catch (e) {
      console.error(e);
      E.ui.toast("error", "Could not load product.");
      renderNotFound();
    }
  });
})();
