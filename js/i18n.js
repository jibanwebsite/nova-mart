/* i18n.js - lightweight localization (English + Spanish) */
(function () {
  const E = (window.ECOM = window.ECOM || {});
  const utils = E.utils;

  const i18n = (E.i18n = {
    ready: false,
    init: async function () {
      // Dictionary is loaded from /data/i18n.json via fetch with embedded fallback.
      try {
        // Warm cache through api (if available)
        if (E.api && E.api.init) await E.api.init();
      } catch (e) {}
      i18n.ready = true;
      return true;
    },

    locale: function () {
      return (E.state && E.state.prefs && E.state.prefs.locale) || "en";
    },

    setLocale: function (loc) {
      const next = String(loc || "en");
      E.actions.setPrefs({ locale: next });
      i18n.apply(document);
      utils.emit("prefs:changed", E.state.prefs);
    },

    dict: function () {
      return (window.__EMBEDDED_DATA__ && window.__EMBEDDED_DATA__.i18n) || {};
    },

    t: function (key, vars) {
      const loc = i18n.locale();
      const d = i18n.dict();
      const table = d[loc] || d.en || {};
      let str = table[key] || (d.en && d.en[key]) || key;
      const v = vars || {};
      Object.keys(v).forEach((k) => {
        str = str.replaceAll("{" + k + "}", String(v[k]));
      });
      return str;
    },

    apply: function (root) {
      const r = root || document;
      try {
        document.documentElement.lang = i18n.locale();
      } catch (e) {}
      utils.qsa("[data-i18n]", r).forEach((el) => {
        const key = el.getAttribute("data-i18n");
        if (key) el.textContent = i18n.t(key);
      });
      utils.qsa("[data-i18n-html]", r).forEach((el) => {
        const key = el.getAttribute("data-i18n-html");
        if (key) el.innerHTML = i18n.t(key);
      });
      utils.qsa("[data-i18n-placeholder]", r).forEach((el) => {
        const key = el.getAttribute("data-i18n-placeholder");
        if (key) el.setAttribute("placeholder", i18n.t(key));
      });
      utils.qsa("[data-i18n-aria]", r).forEach((el) => {
        const key = el.getAttribute("data-i18n-aria");
        if (key) el.setAttribute("aria-label", i18n.t(key));
      });
    },
  });
})();
