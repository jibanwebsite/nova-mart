/* currency.js - mock multi-currency formatting */
(function () {
  const E = (window.ECOM = window.ECOM || {});
  const utils = E.utils;

  const currency = (E.currency = {
    data: null,

    init: async function () {
      try {
        if (E.api && E.api.getExchangeRates) {
          currency.data = await E.api.getExchangeRates();
        }
      } catch (e) {
        currency.data =
          (window.__EMBEDDED_DATA__ && window.__EMBEDDED_DATA__.exchangeRates) || null;
      }
      if (!currency.data) {
        currency.data = {
          base: "USD",
          rates: { USD: 1 },
          symbols: { USD: "$" },
          updatedAt: new Date().toISOString().slice(0, 10),
        };
      }
      return true;
    },

    current: function () {
      return (E.state && E.state.prefs && E.state.prefs.currency) || "USD";
    },

    setCurrency: function (code) {
      const c = String(code || "USD").toUpperCase();
      E.actions.setPrefs({ currency: c });
      utils.emit("prefs:changed", E.state.prefs);
    },

    listCurrencies: function () {
      const r = (currency.data && currency.data.rates) || { USD: 1 };
      return Object.keys(r);
    },

    convertFromUSD: function (amountUSD, toCode) {
      const data = currency.data || {};
      const rates = data.rates || { USD: 1 };
      const to = String(toCode || currency.current() || "USD").toUpperCase();
      const rate = utils.toNumber(rates[to], 1);
      return utils.toNumber(amountUSD, 0) * rate;
    },

    symbol: function (code) {
      const data = currency.data || {};
      const s = (data.symbols || {})[String(code || currency.current()).toUpperCase()];
      return s || "$";
    },

    format: function (amountUSD, code) {
      const c = String(code || currency.current() || "USD").toUpperCase();
      const v = currency.convertFromUSD(amountUSD, c);
      // Use Intl when available
      try {
        const fmt = new Intl.NumberFormat(undefined, {
          style: "currency",
          currency: c,
          maximumFractionDigits: c === "JPY" ? 0 : 2,
        });
        return fmt.format(v);
      } catch (e) {
        const sym = currency.symbol(c);
        const digits = c === "JPY" ? 0 : 2;
        return sym + v.toFixed(digits);
      }
    },
  });
})();
