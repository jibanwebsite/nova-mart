/* router.js - tiny helpers for navigation + returnTo */
(function () {
  const E = (window.ECOM = window.ECOM || {});
  const utils = E.utils;

  function relPathWithQuery() {
    const file = (location.pathname.split("/").pop() || "index.html");
    const inPages = location.pathname.includes("/pages/");
    const rel = (inPages ? "pages/" : "") + file + (location.search || "");
    return rel;
  }

  E.router = {
    go: function (href) {
      try {
        location.href = href;
      } catch (e) {
        window.location.assign(href);
      }
    },

    relPathWithQuery,

    withReturnTo: function (href, returnTo) {
      const rt = returnTo || relPathWithQuery();
      const u = new URL(href, document.baseURI);
      u.searchParams.set("returnTo", rt);
      return u.toString();
    },

    getReturnTo: function () {
      const q = utils.getQuery();
      return q.returnTo || "";
    },
  };
})();
