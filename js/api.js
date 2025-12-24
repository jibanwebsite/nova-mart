/* api.js - fake API over local JSON + delays */
(function () {
  const E = (window.ECOM = window.ECOM || {});
  const utils = E.utils;

  const CACHE = {};
  const DEFAULT_DELAY = { min: 120, max: 420 };

  function randDelay() {
    return utils.isReducedMotion()
      ? 0
      : Math.floor(
          DEFAULT_DELAY.min + Math.random() * (DEFAULT_DELAY.max - DEFAULT_DELAY.min)
        );
  }

  async function loadJson(key, relPath) {
    if (CACHE[key]) return CACHE[key];

    const url = utils.resolveUrl(relPath);
    try {
      // Fetch can fail on file:// in some browsers; fallback to embedded.
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      CACHE[key] = data;
      return data;
    } catch (e) {
      const embedded = window.__EMBEDDED_DATA__ && window.__EMBEDDED_DATA__[key];
      if (embedded) {
        console.warn("Using embedded fallback for", key, e);
        CACHE[key] = embedded;
        return embedded;
      }
      throw new Error("Failed to load " + key + ": " + (e && e.message ? e.message : e));
    }
  }

  function mergedProducts(seedProducts) {
    const overlay = (E.state && E.state.adminProducts) || { byId: {}, deletedIds: [] };
    const deleted = new Set(overlay.deletedIds || []);
    const byId = overlay.byId || {};
    const base = seedProducts.filter((p) => !deleted.has(p.id));
    const out = base.map((p) => (byId[p.id] ? Object.assign({}, p, byId[p.id]) : p));
    // Add brand new products (not present in seed)
    Object.keys(byId).forEach((id) => {
      if (!out.some((p) => p.id === id)) out.push(byId[id]);
    });
    // stable sort by createdAt desc fallback id
    out.sort((a, b) => {
      const da = Date.parse(a.createdAt || "") || 0;
      const db = Date.parse(b.createdAt || "") || 0;
      if (db !== da) return db - da;
      return String(a.id).localeCompare(String(b.id));
    });
    return out;
  }

  function applySearchAndFilters(items, opts) {
    const o = opts || {};
    const q = String(o.q || "").trim().toLowerCase();
    const categoryId = o.categoryId || "";
    const min = utils.toNumber(o.minPrice, null);
    const max = utils.toNumber(o.maxPrice, null);
    const minRating = utils.toNumber(o.minRating, null);
    const availability = o.availability || "any"; // any|in|out

    return items.filter((p) => {
      if (categoryId && p.categoryId !== categoryId) return false;
      if (min !== null && p.priceUSD < min) return false;
      if (max !== null && p.priceUSD > max) return false;
      if (minRating !== null && (p.rating || 0) < minRating) return false;
      if (availability === "in" && (p.stock || 0) <= 0) return false;
      if (availability === "out" && (p.stock || 0) > 0) return false;
      if (q) {
        const hay = (p.name + " " + (p.description || "") + " " + (p.tags || []).join(" "))
          .toLowerCase()
          .trim();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function applySort(items, sortKey) {
    const s = sortKey || "relevance";
    const arr = [...items];
    const by = {
      "price_asc": (a, b) => a.priceUSD - b.priceUSD,
      "price_desc": (a, b) => b.priceUSD - a.priceUSD,
      "rating_desc": (a, b) => (b.rating || 0) - (a.rating || 0),
      "newest": (a, b) => (Date.parse(b.createdAt || "") || 0) - (Date.parse(a.createdAt || "") || 0),
      "name_asc": (a, b) => String(a.name).localeCompare(String(b.name)),
    }[s];
    if (by) arr.sort(by);
    return arr;
  }

  function paginate(items, page, pageSize) {
    const p = Math.max(1, parseInt(page || "1", 10));
    const ps = Math.max(1, parseInt(pageSize || "12", 10));
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / ps));
    const safePage = Math.min(p, totalPages);
    const start = (safePage - 1) * ps;
    const end = start + ps;
    return {
      page: safePage,
      pageSize: ps,
      total,
      totalPages,
      items: items.slice(start, end),
    };
  }

  const api = (E.api = {
    init: async function () {
      await utils.sleep(randDelay());
      // Warm caches (but don't block too long)
      const tasks = [
        loadJson("categories", "data/categories.json"),
        loadJson("products", "data/products.json"),
        loadJson("reviews", "data/reviews.json"),
        loadJson("shipping", "data/shipping.json"),
        loadJson("taxes", "data/taxes.json"),
        loadJson("coupons", "data/coupons.json"),
        loadJson("exchangeRates", "data/exchangeRates.json"),
        loadJson("i18n", "data/i18n.json"),
      ];
      await Promise.allSettled(tasks);
      return true;
    },

    getCategories: async function () {
      await utils.sleep(randDelay());
      const data = await loadJson("categories", "data/categories.json");
      return data;
    },

    getAllProducts: async function () {
      await utils.sleep(randDelay());
      const seed = await loadJson("products", "data/products.json");
      return mergedProducts(seed);
    },

    listProducts: async function (opts) {
      await utils.sleep(randDelay());
      const all = await api.getAllProducts();
      const filtered = applySearchAndFilters(all, opts || {});
      const sorted = applySort(filtered, (opts || {}).sort);
      const page = paginate(sorted, (opts || {}).page, (opts || {}).pageSize);
      return page;
    },

    getProductById: async function (id) {
      await utils.sleep(randDelay());
      const all = await api.getAllProducts();
      return all.find((p) => p.id === id) || null;
    },

    getReviewsForProduct: async function (productId) {
      await utils.sleep(randDelay());
      const all = await loadJson("reviews", "data/reviews.json");
      return (all || []).filter((r) => r.productId === productId).sort((a, b) => {
        const da = Date.parse(a.createdAt || "") || 0;
        const db = Date.parse(b.createdAt || "") || 0;
        return db - da;
      });
    },

    getRelatedProducts: async function (product, limit) {
      await utils.sleep(randDelay());
      if (!product) return [];
      const all = await api.getAllProducts();
      const rel = all
        .filter((p) => p.id !== product.id && p.categoryId === product.categoryId)
        .sort((a, b) => (b.rating || 0) - (a.rating || 0));
      return rel.slice(0, limit || 4);
    },

    getShippingMethods: async function () {
      await utils.sleep(randDelay());
      return await loadJson("shipping", "data/shipping.json");
    },

    getTaxInfo: async function () {
      await utils.sleep(randDelay());
      return await loadJson("taxes", "data/taxes.json");
    },

    getTaxRateForCountry: async function (countryCode) {
      const taxes = await api.getTaxInfo();
      const cc = String(countryCode || "").toUpperCase();
      const rule = (taxes.rules || []).find((r) => String(r.country).toUpperCase() === cc);
      return rule ? rule : { country: cc || "DEFAULT", rate: taxes.defaultRate || 0, label: "Estimated tax" };
    },

    getCoupons: async function () {
      await utils.sleep(randDelay());
      return await loadJson("coupons", "data/coupons.json");
    },

    validateCoupon: async function (code, subtotalUSD) {
      await utils.sleep(randDelay());
      const c = String(code || "").trim().toUpperCase();
      const coupons = await api.getCoupons();
      const found = (coupons || []).find((x) => String(x.code).toUpperCase() === c);
      if (!found) return { ok: false, error: "Coupon not found." };

      const exp = Date.parse(found.expires || "");
      if (Number.isFinite(exp) && Date.now() > exp) return { ok: false, error: "Coupon expired." };

      const min = utils.toNumber(found.minSubtotalUSD, 0);
      if (utils.toNumber(subtotalUSD, 0) < min)
        return { ok: false, error: "Add more items to meet the minimum subtotal." };

      return { ok: true, coupon: found };
    },

    getExchangeRates: async function () {
      await utils.sleep(randDelay());
      return await loadJson("exchangeRates", "data/exchangeRates.json");
    },

    // Admin helpers
    exportProductsJson: async function () {
      const all = await api.getAllProducts();
      return JSON.stringify(all, null, 2);
    },

    importProductsJson: async function (jsonText) {
      let arr = null;
      try {
        arr = JSON.parse(jsonText);
      } catch (e) {
        return { ok: false, error: "Invalid JSON." };
      }
      if (!Array.isArray(arr) || !arr.length) return { ok: false, error: "JSON must be an array of products." };

      // Basic validation
      for (const p of arr) {
        if (!p || !p.id || !p.name || !p.categoryId) {
          return { ok: false, error: "Each product must have id, name, and categoryId." };
        }
        if (!Array.isArray(p.images)) p.images = [];
        if (!p.priceUSD || !Number.isFinite(Number(p.priceUSD))) p.priceUSD = 0;
      }

      // Replace overlay with imported products as overrides
      const byId = {};
      arr.forEach((p) => (byId[p.id] = p));
      E.state.adminProducts = { byId, deletedIds: [] };
      E.storage.set("adminProducts", E.state.adminProducts);
      utils.emit("products:changed");
      return { ok: true, count: arr.length };
    },
  });
})();
