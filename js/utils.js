/* NovaMart eCommerce Demo - utils.js
 * No external dependencies. Works on file:// with graceful fallbacks.
 */
(function () {
  const E = (window.ECOM = window.ECOM || {});
  const utils = (E.utils = E.utils || {});

  utils.noop = function () {};
  utils.nowIso = function () {
    return new Date().toISOString();
  };

  utils.uid = function (prefix) {
    const p = prefix || "id";
    return (
      p +
      "_" +
      Math.random().toString(16).slice(2) +
      "_" +
      Date.now().toString(16)
    );
  };

  utils.safeJsonParse = function (str, fallback) {
    try {
      return JSON.parse(str);
    } catch (e) {
      return fallback;
    }
  };

  utils.clamp = function (n, min, max) {
    return Math.max(min, Math.min(max, n));
  };

  utils.debounce = function (fn, wait) {
    let t = null;
    return function () {
      const args = arguments;
      clearTimeout(t);
      t = setTimeout(() => fn.apply(null, args), wait);
    };
  };

  utils.throttle = function (fn, wait) {
    let last = 0;
    let t = null;
    return function () {
      const now = Date.now();
      const args = arguments;
      const remaining = wait - (now - last);
      if (remaining <= 0) {
        last = now;
        fn.apply(null, args);
      } else if (!t) {
        t = setTimeout(() => {
          t = null;
          last = Date.now();
          fn.apply(null, args);
        }, remaining);
      }
    };
  };

  utils.qs = function (sel, root) {
    return (root || document).querySelector(sel);
  };
  utils.qsa = function (sel, root) {
    return Array.from((root || document).querySelectorAll(sel));
  };

  utils.escapeHtml = function (s) {
    return String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  };

  utils.toNumber = function (v, fallback) {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  };

  utils.getQuery = function () {
    const p = new URLSearchParams(location.search);
    const out = {};
    p.forEach((v, k) => (out[k] = v));
    return out;
  };

  utils.setQuery = function (patch, opts) {
    const o = opts || {};
    const url = new URL(location.href);
    Object.keys(patch).forEach((k) => {
      const v = patch[k];
      if (v === null || v === undefined || v === "") url.searchParams.delete(k);
      else url.searchParams.set(k, String(v));
    });
    if (o.replace) history.replaceState({}, "", url.toString());
    else history.pushState({}, "", url.toString());
  };

  utils.resolveUrl = function (relPath) {
    try {
      return new URL(relPath, document.baseURI).toString();
    } catch (e) {
      return relPath;
    }
  };

  utils.scrollToTop = function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  utils.isReducedMotion = function () {
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  };

  // Simple event bus
  const listeners = {};
  utils.on = function (evt, cb) {
    listeners[evt] = listeners[evt] || [];
    listeners[evt].push(cb);
    return function off() {
      listeners[evt] = (listeners[evt] || []).filter((x) => x !== cb);
    };
  };
  utils.emit = function (evt, payload) {
    (listeners[evt] || []).forEach((cb) => {
      try {
        cb(payload);
      } catch (e) {
        console.error("event handler failed", evt, e);
      }
    });
  };

  // Hashing for demo auth (NOT for real security)
  function fnv1a(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h + (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24)) >>> 0;
    }
    return ("00000000" + h.toString(16)).slice(-8);
  }
  utils.hashPassword = async function (password, salt) {
    const s = String(salt || "");
    const input = s + "::" + String(password || "");
    // WebCrypto only works in secure contexts; file:// usually isn't.
    try {
      if (window.crypto && crypto.subtle && window.isSecureContext) {
        const enc = new TextEncoder().encode(input);
        const buf = await crypto.subtle.digest("SHA-256", enc);
        const arr = Array.from(new Uint8Array(buf));
        return arr.map((b) => b.toString(16).padStart(2, "0")).join("");
      }
    } catch (e) {}
    // Fallback: iterative FNV-1a (demo only)
    let h = fnv1a(input);
    for (let i = 0; i < 5000; i++) h = fnv1a(h + ":" + i);
    return h;
  };

  utils.sleep = function (ms) {
    return new Promise((res) => setTimeout(res, ms));
  };

  utils.a11y = {
    trapFocus: function (container) {
      const focusable = utils
        .qsa(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
          container
        )
        .filter((el) => !el.hasAttribute("inert") && el.offsetParent !== null);

      if (!focusable.length) return utils.noop;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      function onKeyDown(e) {
        if (e.key !== "Tab") return;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }

      container.addEventListener("keydown", onKeyDown);
      return function cleanup() {
        container.removeEventListener("keydown", onKeyDown);
      };
    },
  };

  utils.copyToClipboard = async function (text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) {}
    // fallback
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  };

  utils.assert = function (cond, msg) {
    if (!cond) throw new Error(msg || "Assertion failed");
  };

  utils.dom = {
    el: function (tag, attrs, children) {
      const node = document.createElement(tag);
      if (attrs) {
        Object.keys(attrs).forEach((k) => {
          const v = attrs[k];
          if (k === "class") node.className = v;
          else if (k.startsWith("on") && typeof v === "function")
            node.addEventListener(k.slice(2), v);
          else if (k === "html") node.innerHTML = v;
          else node.setAttribute(k, v);
        });
      }
      (children || []).forEach((c) => node.appendChild(c));
      return node;
    },
  };

  E.onReady = function (fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn, { once: true });
    } else {
      fn();
    }
  };
})();
