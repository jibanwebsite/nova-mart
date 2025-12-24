/* pages/shop.js */
(function () {
  const E = (window.ECOM = window.ECOM || {});
  const utils = E.utils;

  let loading = false;
  let currentMeta = null;
  let observer = null;

  function readOptsFromQuery() {
    const q = utils.getQuery();
    return {
      q: q.q || "",
      categoryId: q.categoryId || "",
      minPrice: q.minPrice || "",
      maxPrice: q.maxPrice || "",
      minRating: q.minRating || "",
      availability: q.availability || "any",
      sort: q.sort || "relevance",
      page: parseInt(q.page || "1", 10) || 1,
      pageSize: 12,
    };
  }

  function writeQuery(opts) {
    utils.setQuery(
      {
        q: opts.q || "",
        categoryId: opts.categoryId || "",
        minPrice: opts.minPrice || "",
        maxPrice: opts.maxPrice || "",
        minRating: opts.minRating || "",
        availability: opts.availability || "any",
        sort: opts.sort || "relevance",
        page: opts.page || 1,
      },
      { replace: true }
    );
  }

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
      });
    });
  }

  function skeletonCards(count) {
    const c = Math.max(1, Math.min(24, count || 12));
    return Array.from({ length: c })
      .map(
        () => `
        <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden animate-pulse">
          <div class="h-40 bg-slate-200 dark:bg-slate-800"></div>
          <div class="p-4 space-y-3">
            <div class="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
            <div class="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
            <div class="h-9 bg-slate-200 dark:bg-slate-800 rounded"></div>
          </div>
        </div>`
      )
      .join("");
  }

  async function renderResults(append) {
    if (loading) return;
    loading = true;

    const grid = document.getElementById("product-grid");
    const metaEl = document.getElementById("results-meta");
    const pagEl = document.getElementById("pagination");
    const loadMore = document.getElementById("load-more");
    const opts = readOptsFromQuery();

    if (grid) {
      grid.className = "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4";
      if (!append) grid.innerHTML = skeletonCards(12);
    }
    if (!append && pagEl) pagEl.innerHTML = "";
    if (append) {
      loadMore?.setAttribute("disabled", "disabled");
      loadMore?.classList.add("opacity-70");
    }

    try {
      const page = await E.api.listProducts(opts);
      currentMeta = page;

      if (metaEl) metaEl.textContent = `${page.total} ${E.i18n.t("shop.results")}`;

      if (grid) {
        if (!page.items.length && !append) {
          grid.className = "";
          grid.innerHTML = `
            <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
              <p class="text-lg font-extrabold">No results</p>
              <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">Try adjusting filters or search terms.</p>
              <a href="shop.html" class="mt-5 inline-flex items-center justify-center px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-brand-400">Clear filters</a>
            </div>
          `;
        } else {
          const html = page.items.map((p) => E.components.productCard(p)).join("");
          if (append) grid.insertAdjacentHTML("beforeend", html);
          else grid.innerHTML = html;
          bindCardActions(grid);
        }
      }

      const infinite = !!E.state.prefs.infiniteScroll;
      const inf = document.getElementById("infinite-toggle");
      if (inf) inf.checked = infinite;

      if (!infinite) {
        if (pagEl) {
          pagEl.innerHTML = E.ui.pagination(page, (target) => {
            writeQuery(Object.assign(opts, { page: target }));
            syncFormsFromQuery();
            renderResults(false);
            utils.scrollToTop();
          });
        }
        if (loadMore) loadMore.classList.add("hidden");
      } else {
        if (pagEl) pagEl.innerHTML = "";
        if (loadMore) {
          const hasMore = page.page < page.totalPages;
          loadMore.classList.toggle("hidden", !hasMore);
          loadMore.disabled = !hasMore;
          loadMore.classList.remove("opacity-70");
          loadMore.textContent = hasMore ? `Load more (${page.page}/${page.totalPages})` : "No more";
          // Auto-load when button enters viewport (lightweight infinite scroll)
          try {
            if (observer) observer.disconnect();
            if (hasMore && "IntersectionObserver" in window) {
              observer = new IntersectionObserver((entries) => {
                entries.forEach((en) => {
                  if (en.isIntersecting && !loading) loadMore.click();
                });
              }, { rootMargin: "600px" });
              observer.observe(loadMore);
            }
          } catch (e) {}

        }
      }
    } catch (e) {
      console.error(e);
      if (grid) {
        grid.className = "";
        grid.innerHTML = `<div class="rounded-2xl border border-rose-200 bg-rose-50 text-rose-800 p-4 text-sm">Failed to load products. ${utils.escapeHtml(e.message || "")}</div>`;
      }
      E.ui.toast("error", "Could not load products.");
    } finally {
      loading = false;
      loadMore?.removeAttribute("disabled");
      loadMore?.classList.remove("opacity-70");
    }
  }

  function forms() {
    return [
      document.getElementById("filters-form"),
      document.getElementById("filters-form-mobile"),
    ].filter(Boolean);
  }

  function syncFormsFromQuery() {
    const q = utils.getQuery();
    forms().forEach((form) => {
      if (form.elements.q) form.elements.q.value = q.q || "";
      if (form.elements.categoryId) form.elements.categoryId.value = q.categoryId || "";
      if (form.elements.minPrice) form.elements.minPrice.value = q.minPrice || "";
      if (form.elements.maxPrice) form.elements.maxPrice.value = q.maxPrice || "";
      if (form.elements.minRating) form.elements.minRating.value = q.minRating || "";
      if (form.elements.availability) form.elements.availability.value = q.availability || "any";
    });
    const sortSel = document.getElementById("sort-select");
    if (sortSel) sortSel.value = q.sort || "relevance";
  }

  function bindFilters(cats) {
    // Populate categories in both forms
    forms().forEach((form) => {
      if (!form.elements.categoryId) return;
      form.elements.categoryId.innerHTML =
        `<option value="">All categories</option>` +
        cats.map((c) => `<option value="${c.id}">${utils.escapeHtml(c.name)}</option>`).join("");
    });

    syncFormsFromQuery();

    forms().forEach((form) => {
      form.addEventListener(
        "input",
        utils.debounce(() => {
          const sort = (document.getElementById("sort-select") || {}).value || "relevance";
          writeQuery({
            q: form.elements.q?.value.trim() || "",
            categoryId: form.elements.categoryId?.value || "",
            minPrice: form.elements.minPrice?.value || "",
            maxPrice: form.elements.maxPrice?.value || "",
            minRating: form.elements.minRating?.value || "",
            availability: form.elements.availability?.value || "any",
            sort,
            page: 1,
          });
          syncFormsFromQuery();
          renderResults(false);
        }, 180)
      );
    });

    // clear buttons
    document.querySelectorAll("[data-clear='1']").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        utils.setQuery(
          { q: "", categoryId: "", minPrice: "", maxPrice: "", minRating: "", availability: "any", sort: "relevance", page: 1 },
          { replace: true }
        );
        syncFormsFromQuery();
        renderResults(false);
      });
    });

    // Sorting
    const sortSel = document.getElementById("sort-select");
    sortSel?.addEventListener("change", () => {
      utils.setQuery({ sort: sortSel.value, page: 1 }, { replace: true });
      syncFormsFromQuery();
      renderResults(false);
    });

    // Infinite toggle
    const inf = document.getElementById("infinite-toggle");
    inf?.addEventListener("change", () => {
      E.actions.setPrefs({ infiniteScroll: !!inf.checked });
      utils.setQuery({ page: 1 }, { replace: true });
      renderResults(false);
    });

    // Load more
    document.getElementById("load-more")?.addEventListener("click", () => {
      if (!currentMeta) return;
      if (currentMeta.page >= currentMeta.totalPages) return;
      utils.setQuery({ page: currentMeta.page + 1 }, { replace: true });
      syncFormsFromQuery();
      renderResults(true);
    });

    // Handle back/forward navigation
    window.addEventListener("popstate", () => {
      syncFormsFromQuery();
      renderResults(false);
    });
  }

  E.onReady(async function () {
    await (E.app && E.app.readyPromise ? E.app.readyPromise : Promise.resolve());

    const bc = document.getElementById("breadcrumbs");
    if (bc) {
      bc.innerHTML = E.components.breadcrumbs([
        { label: "Home", href: E.app.basePrefix() + "index.html" },
        { label: "Shop" },
      ]);
    }

    try {
      const cats = await E.api.getCategories();
      bindFilters(cats);
      renderResults(false);
    } catch (e) {
      console.error(e);
      E.ui.toast("error", "Could not load categories.");
    }
  });
})();
