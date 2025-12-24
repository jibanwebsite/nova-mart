/* app.js - shared layout, header/footer, global bindings */
(function () {
  const E = (window.ECOM = window.ECOM || {});
  const utils = E.utils;

  function basePrefix() {
    return location.pathname.includes("/pages/") ? "../" : "./";
  }

  function setHtmlTheme(mode) {
    const html = document.documentElement;
    const m = String(mode || "system");
    const systemDark =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const shouldDark = m === "dark" || (m === "system" && systemDark);
    html.classList.toggle("dark", shouldDark);
  }

  function cycleTheme(cur) {
    const order = ["system", "light", "dark"];
    const idx = order.indexOf(cur || "system");
    return order[(idx + 1) % order.length];
  }

  function headerHtml() {
    const base = basePrefix();
    const user = E.actions.currentUser();
    const isAdmin = user && user.role === "admin";

    return `
      <a class="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-3 py-2 rounded-lg shadow ring-1 ring-black/10 dark:ring-white/10" href="#main">Skip to content</a>

      <header class="sticky top-0 z-50 border-b border-slate-200/70 dark:border-slate-800 bg-white/80 dark:bg-slate-950/70 backdrop-blur">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-3">
          <button id="mobile-menu-btn" class="sm:hidden inline-flex items-center justify-center rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" aria-label="Open menu">
            <span class="text-xl">☰</span>
          </button>

          <a href="${base}index.html" class="flex items-center gap-3 min-w-0 focus:outline-none focus:ring-2 focus:ring-brand-400 rounded-xl">
            <img src="${base}assets/logo.svg" class="h-10 w-auto" alt="NovaMart">
          </a>

          <nav class="hidden sm:flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
            <a href="${base}pages/shop.html" class="px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" data-i18n="nav.shop">Shop</a>
            <a href="${base}pages/wishlist.html" class="px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" data-i18n="nav.wishlist">Wishlist</a>
            <a href="${base}pages/orders.html" class="px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" data-i18n="nav.orders">Orders</a>
            ${isAdmin ? `<a href="${base}pages/admin.html" class="px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" data-i18n="nav.admin">Admin</a>` : ""}
          </nav>

          <div class="flex-1"></div>

          <form id="global-search" class="hidden md:flex items-center gap-2 rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 w-[min(360px,40vw)]">
            <img src="${base}assets/icons/search.svg" class="w-4 h-4 text-slate-500" alt="">
            <input id="global-search-input" class="w-full bg-transparent outline-none text-sm" type="search" data-i18n-placeholder="common.search" placeholder="Search products" aria-label="Search">
          </form>

          <div class="flex items-center gap-2">
            <div class="hidden md:flex items-center gap-2">
              <label class="sr-only" for="currency-select">Currency</label>
              <select id="currency-select" class="text-sm rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400" aria-label="Currency"></select>

              <label class="sr-only" for="locale-select">Language</label>
              <select id="locale-select" class="text-sm rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400" aria-label="Language">
                <option value="en">EN</option>
                <option value="es">ES</option>
              </select>
            </div>

            <button id="theme-toggle" class="inline-flex items-center justify-center rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" aria-label="Toggle theme">
              <span class="text-lg">🌓</span>
            </button>

            <a href="${base}pages/cart.html" class="relative inline-flex items-center justify-center rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" data-i18n-aria="nav.cart" aria-label="Cart">
              <img src="${base}assets/icons/cart.svg" class="w-5 h-5" alt="">
              <span id="cart-badge" class="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-brand-600 text-white text-[11px] font-extrabold flex items-center justify-center">0</span>
            </a>

            <a href="${base}pages/account.html" class="inline-flex items-center justify-center rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" data-i18n-aria="nav.account" aria-label="Account">
              <img src="${base}assets/icons/user.svg" class="w-5 h-5" alt="">
            </a>
          </div>
        </div>
      </header>
    `;
  }

  function footerHtml() {
    const base = basePrefix();
    const year = new Date().getFullYear();
    return `
      <footer class="border-t border-slate-200/70 dark:border-slate-800 mt-10 bg-white dark:bg-slate-950">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div class="space-y-3">
            <img src="${base}assets/logo.svg" class="h-9 w-auto" alt="NovaMart">
            <p class="text-sm text-slate-600 dark:text-slate-300">
              Offline-ready demo store: HTML + Tailwind CDN + vanilla JS.
            </p>
          </div>
          <div class="space-y-2">
            <p class="text-sm font-extrabold text-slate-900 dark:text-slate-100">Explore</p>
            <a class="block text-sm text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white" href="${base}pages/shop.html">Shop</a>
            <a class="block text-sm text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white" href="${base}pages/cart.html">Cart</a>
            <a class="block text-sm text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white" href="${base}pages/wishlist.html">Wishlist</a>
          </div>
          <div class="space-y-2">
            <p class="text-sm font-extrabold text-slate-900 dark:text-slate-100">Account</p>
            <a class="block text-sm text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white" href="${base}pages/login.html">Log in</a>
            <a class="block text-sm text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white" href="${base}pages/signup.html">Sign up</a>
            <a class="block text-sm text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white" href="${base}pages/orders.html">Orders</a>
          </div>
          <div class="space-y-2">
            <p class="text-sm font-extrabold text-slate-900 dark:text-slate-100">Admin</p>
            <a class="block text-sm text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white" href="${base}pages/admin-login.html">Admin login</a>
            <a class="block text-sm text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white" href="${base}pages/admin.html">Dashboard</a>
          </div>
        </div>
        <div class="border-t border-slate-200/70 dark:border-slate-800">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-3">
            <p class="text-xs text-slate-500">© ${year} NovaMart (demo). No real purchases.</p>
            <div class="flex items-center gap-3 text-xs text-slate-500">
              <button id="clear-demo" class="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-400">Reset demo data</button>
            </div>
          </div>
        </div>
      </footer>
    `;
  }

  function updateBadges() {
    const badge = document.getElementById("cart-badge");
    if (!badge || !E.state || !E.state.cart) return;
    const count = (E.state.cart.items || []).reduce((sum, it) => sum + (it.qty || 0), 0);
    badge.textContent = String(count);
    badge.classList.toggle("hidden", count <= 0);
  }

  function bindHeader() {
    const base = basePrefix();
    const searchForm = document.getElementById("global-search");
    const searchInput = document.getElementById("global-search-input");
    if (searchForm && searchInput) {
      searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = String(searchInput.value || "").trim();
        const url = new URL(base + "pages/shop.html", document.baseURI);
        if (q) url.searchParams.set("q", q);
        E.router.go(url.toString());
      });
    }

    // Currency
    const cSel = document.getElementById("currency-select");
    if (cSel && E.currency && E.currency.data) {
      const cur = E.currency.current();
      cSel.innerHTML = E.currency
        .listCurrencies()
        .map((c) => `<option value="${c}" ${c === cur ? "selected" : ""}>${c}</option>`)
        .join("");
      cSel.addEventListener("change", () => E.currency.setCurrency(cSel.value));
    }

    // Locale
    const lSel = document.getElementById("locale-select");
    if (lSel) {
      lSel.value = E.i18n.locale();
      lSel.addEventListener("change", () => E.i18n.setLocale(lSel.value));
    }

    // Theme toggle
    const btn = document.getElementById("theme-toggle");
    btn?.addEventListener("click", () => {
      const next = cycleTheme(E.state.prefs.theme);
      E.actions.setPrefs({ theme: next });
      setHtmlTheme(next);
      utils.emit("toast", {
        type: "info",
        message:
          next === "dark" ? "Dark mode" : next === "light" ? "Light mode" : "System theme",
        ttl: 1800,
      });
    });

    // Mobile menu
    const mob = document.getElementById("mobile-menu-btn");
    mob?.addEventListener("click", () => {
      const user = E.actions.currentUser();
      const isAdmin = user && user.role === "admin";
      const body = `
        <nav class="space-y-1">
          <a class="block px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" href="${base}pages/shop.html">Shop</a>
          <a class="block px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" href="${base}pages/cart.html">Cart</a>
          <a class="block px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" href="${base}pages/wishlist.html">Wishlist</a>
          <a class="block px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" href="${base}pages/orders.html">Orders</a>
          <a class="block px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" href="${base}pages/account.html">Account</a>
          ${isAdmin ? `<a class="block px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" href="${base}pages/admin.html">Admin</a>` : ""}
          <div class="pt-3 border-t border-slate-200/70 dark:border-slate-800 mt-3">
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Currency</label>
                <select id="drawer-currency" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"></select>
              </div>
              <div>
                <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Language</label>
                <select id="drawer-locale" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400">
                  <option value="en">EN</option>
                  <option value="es">ES</option>
                </select>
              </div>
            </div>
          </div>
        </nav>
      `;
      E.ui.openDrawer({ title: "Menu", bodyHtml: body }).then(() => {});
      setTimeout(() => {
        const c = document.getElementById("drawer-currency");
        if (c && E.currency) {
          const cur = E.currency.current();
          c.innerHTML = E.currency
            .listCurrencies()
            .map((x) => `<option value="${x}" ${x === cur ? "selected" : ""}>${x}</option>`)
            .join("");
          c.addEventListener("change", () => E.currency.setCurrency(c.value));
        }
        const l = document.getElementById("drawer-locale");
        if (l) {
          l.value = E.i18n.locale();
          l.addEventListener("change", () => E.i18n.setLocale(l.value));
        }
      }, 50);
    });

    // Clear demo data
    const resetBtn = document.getElementById("clear-demo");
    resetBtn?.addEventListener("click", async () => {
      const ok = await E.ui.confirm({
        title: "Reset demo data?",
        message:
          "This clears local changes (cart, wishlist, orders, admin edits) and reloads the page.",
        danger: true,
        confirmLabel: "Reset",
      });
      if (!ok) return;
      E.storage.clearAll();
      location.reload();
    });
  }

  const app = (E.app = {
    init: async function () {
      // Apply theme early
      setHtmlTheme(E.state.prefs.theme);

      // init core services
      try {
        await (E.api && E.api.init ? E.api.init() : Promise.resolve());
      } catch (e) {
        console.warn("api init failed", e);
      }
      try {
        await (E.currency && E.currency.init ? E.currency.init() : Promise.resolve());
      } catch (e) {
        console.warn("currency init failed", e);
      }
      try {
        await (E.i18n && E.i18n.init ? E.i18n.init() : Promise.resolve());
      } catch (e) {}

      // mount overlays
      E.ui.mountGlobals();

      const header = document.getElementById("app-header");
      const footer = document.getElementById("app-footer");
      if (header) header.innerHTML = headerHtml();
      if (footer) footer.innerHTML = footerHtml();

      bindHeader();
      E.i18n.apply(document);
      updateBadges();

      utils.on("cart:changed", updateBadges);
      utils.on("session:changed", () => {
        // re-render header to update Admin link if needed
        if (header) header.innerHTML = headerHtml();
        bindHeader();
        E.i18n.apply(document);
        updateBadges();
      });
      utils.on("prefs:changed", () => {
        // Re-apply locale/currency in header
        if (header) header.innerHTML = headerHtml();
        bindHeader();
        E.i18n.apply(document);
      });

      return true;
    },

    basePrefix,
    requireAuth: function (opts) {
      const o = opts || {};
      const user = E.actions.currentUser();
      if (!user) {
        const base = basePrefix();
        const href = base + "pages/login.html?returnTo=" + encodeURIComponent(location.pathname.replace(/^\//, "") + location.search);
        E.router.go(href);
        return false;
      }
      if (o.role && user.role !== o.role) {
        utils.emit("toast", { type: "error", message: "Access denied." });
        const base = basePrefix();
        E.router.go(base + "index.html");
        return false;
      }
      return true;
    },
  });

  E.onReady(function () {
    E.app.readyPromise = app.init().catch((e) => console.error(e));
  });
})();
