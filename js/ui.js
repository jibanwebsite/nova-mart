/* ui.js - toast, modal, drawer, pagination, skeletons */
(function () {
  const E = (window.ECOM = window.ECOM || {});
  const utils = E.utils;

  const ui = (E.ui = {
    mounted: false,
    mountGlobals: function () {
      if (ui.mounted) return;
      ui.mounted = true;

      const overlays = document.getElementById("app-overlays");
      if (!overlays) return;

      overlays.innerHTML = `
        <div id="toast-region" class="fixed z-[60] top-4 right-4 space-y-2 w-[min(360px,calc(100vw-2rem))]" aria-live="polite" aria-relevant="additions text"></div>
        <div id="modal-root" class="fixed inset-0 z-[70] hidden" aria-hidden="true"></div>
        <div id="drawer-root" class="fixed inset-0 z-[65] hidden" aria-hidden="true"></div>
        <button id="back-to-top" class="fixed z-[55] bottom-4 right-4 hidden items-center gap-2 rounded-full bg-slate-900/90 text-white px-4 py-2 text-sm font-semibold shadow-lg hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-400 dark:bg-slate-100 dark:text-slate-900" aria-label="Back to top">
          <span class="inline-block">↑</span><span class="hidden sm:inline">Top</span>
        </button>
      `;

      const topBtn = document.getElementById("back-to-top");
      const onScroll = utils.throttle(() => {
        if (!topBtn) return;
        const show = window.scrollY > 500;
        topBtn.classList.toggle("hidden", !show);
        topBtn.classList.toggle("flex", show);
      }, 150);
      window.addEventListener("scroll", onScroll, { passive: true });
      topBtn?.addEventListener("click", () => utils.scrollToTop());
    },

    toast: function (type, message, opts) {
      const options = opts || {};
      const region = document.getElementById("toast-region");
      if (!region) return;

      const kind = String(type || "info");
      const styles = {
        success: "bg-emerald-600 text-white",
        error: "bg-rose-600 text-white",
        info: "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900",
        warning: "bg-amber-500 text-slate-900",
      }[kind] || "bg-slate-900 text-white";

      const id = utils.uid("toast");
      const el = document.createElement("div");
      el.id = id;
      el.setAttribute("role", kind === "error" ? "alert" : "status");
      el.className =
        "rounded-xl shadow-lg ring-1 ring-black/5 dark:ring-white/10 px-4 py-3 flex items-start gap-3 " +
        styles;
      el.innerHTML = `
        <div class="flex-1 text-sm leading-snug">${utils.escapeHtml(message || "")}</div>
        <button class="shrink-0 rounded-md px-2 py-1 text-xs font-semibold bg-white/15 hover:bg-white/25 focus:outline-none focus:ring-2 focus:ring-white/70" aria-label="Dismiss toast">✕</button>
      `;
      region.appendChild(el);

      const btn = el.querySelector("button");
      btn.addEventListener("click", () => el.remove());

      const ttl = utils.toNumber(options.ttl, 3200);
      if (ttl > 0) setTimeout(() => el.remove(), ttl);
    },

    openModal: function (opts) {
      const o = opts || {};
      const root = document.getElementById("modal-root");
      if (!root) return Promise.resolve(null);

      root.classList.remove("hidden");
      root.classList.add("flex");
      root.setAttribute("aria-hidden", "false");

      const title = utils.escapeHtml(o.title || "Dialog");
      const bodyHtml = o.bodyHtml || "";
      const actions = Array.isArray(o.actions) ? o.actions : [{ label: "Close" }];

      root.innerHTML = `
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" data-close="1"></div>
        <div class="relative m-auto w-[min(720px,calc(100vw-2rem))] rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xl ring-1 ring-black/10 dark:ring-white/10 overflow-hidden">
          <div class="px-5 py-4 border-b border-slate-200/70 dark:border-slate-800 flex items-start justify-between gap-4">
            <div class="min-w-0">
              <h2 class="text-lg font-extrabold leading-6">${title}</h2>
              ${o.subtitle ? `<p class="mt-1 text-sm text-slate-600 dark:text-slate-300">${utils.escapeHtml(o.subtitle)}</p>` : ""}
            </div>
            <button class="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" data-close="1" aria-label="Close dialog">✕</button>
          </div>
          <div class="p-5 max-h-[70vh] overflow-auto">
            ${bodyHtml}
          </div>
          <div class="px-5 py-4 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center justify-end gap-2">
            ${actions
              .map((a, idx) => {
                const variant = a.variant || (idx === actions.length - 1 ? "primary" : "ghost");
                const cls = {
                  primary:
                    "bg-brand-600 hover:bg-brand-700 text-white focus:ring-brand-400",
                  danger: "bg-rose-600 hover:bg-rose-700 text-white focus:ring-rose-300",
                  ghost:
                    "bg-slate-100 hover:bg-slate-200 text-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100 focus:ring-brand-400",
                }[variant];
                return `<button data-act="${idx}" class="px-4 py-2 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 ${cls}">${utils.escapeHtml(a.label || "OK")}</button>`;
              })
              .join("")}
          </div>
        </div>
      `;

      const dialog = root.querySelector("div[role]") || root;
      const focusTrapCleanup = utils.a11y.trapFocus(root.querySelector(".relative") || root);

      function close(val) {
        focusTrapCleanup();
        root.classList.add("hidden");
        root.classList.remove("flex");
        root.setAttribute("aria-hidden", "true");
        root.innerHTML = "";
        window.removeEventListener("keydown", onKeyDown);
        resolve(val);
      }

      function onKeyDown(e) {
        if (e.key === "Escape") close(null);
      }
      window.addEventListener("keydown", onKeyDown);

      root.querySelectorAll("[data-close='1']").forEach((el) =>
        el.addEventListener("click", () => close(null))
      );

      return new Promise((resolve) => {
        root.querySelectorAll("[data-act]").forEach((btn) => {
          btn.addEventListener("click", async () => {
            const idx = parseInt(btn.getAttribute("data-act"), 10);
            const act = actions[idx];
            let result = idx;
            try {
              if (act && typeof act.onClick === "function") {
                result = await act.onClick();
              }
            } catch (e) {
              console.error("modal action failed", e);
            }
            if (!act || act.close !== false) close(result);
          });
        });

        // Focus first action
        const firstBtn = root.querySelector("[data-act='0']");
        (firstBtn || root).focus?.();
      });
    },

    confirm: function (opts) {
      const o = opts || {};
      return ui.openModal({
        title: o.title || "Confirm",
        subtitle: o.subtitle || "",
        bodyHtml: `<p class="text-sm text-slate-700 dark:text-slate-200">${utils.escapeHtml(
          o.message || "Are you sure?"
        )}</p>`,
        actions: [
          { label: o.cancelLabel || "Cancel", variant: "ghost", onClick: () => false },
          { label: o.confirmLabel || "Confirm", variant: o.danger ? "danger" : "primary", onClick: () => true },
        ],
      });
    },

    openDrawer: function (opts) {
      const o = opts || {};
      const root = document.getElementById("drawer-root");
      if (!root) return Promise.resolve(null);

      root.classList.remove("hidden");
      root.classList.add("block");
      root.setAttribute("aria-hidden", "false");

      const side = o.side === "right" ? "right" : "left";
      const title = utils.escapeHtml(o.title || "");

      root.innerHTML = `
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" data-close="1"></div>
        <div class="absolute top-0 ${side}-0 h-full w-[min(420px,calc(100vw-2rem))] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xl ring-1 ring-black/10 dark:ring-white/10 flex flex-col">
          <div class="px-5 py-4 border-b border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-4">
            <h2 class="text-base font-extrabold">${title}</h2>
            <button class="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" data-close="1" aria-label="Close panel">✕</button>
          </div>
          <div class="p-5 overflow-auto flex-1">${o.bodyHtml || ""}</div>
        </div>
      `;

      const focusTrapCleanup = utils.a11y.trapFocus(root.querySelector(".absolute.top-0") || root);

      function close(val) {
        focusTrapCleanup();
        root.classList.add("hidden");
        root.classList.remove("block");
        root.setAttribute("aria-hidden", "true");
        root.innerHTML = "";
        window.removeEventListener("keydown", onKeyDown);
        resolve(val);
      }

      function onKeyDown(e) {
        if (e.key === "Escape") close(null);
      }
      window.addEventListener("keydown", onKeyDown);

      root.querySelectorAll("[data-close='1']").forEach((el) =>
        el.addEventListener("click", () => close(null))
      );

      return new Promise((resolve) => {
        const first = root.querySelector("button, a, input, select, textarea");
        first?.focus?.();
      });
    },

    stars: function (rating, countText) {
      const r = utils.clamp(utils.toNumber(rating, 0), 0, 5);
      const full = Math.floor(r);
      const half = r - full >= 0.5;
      const sr = utils.escapeHtml(countText || (r.toFixed(1) + " out of 5"));
      const star = (filled) => `
        <svg class="w-4 h-4 ${filled ? "text-amber-400" : "text-slate-300 dark:text-slate-700"}" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.974a1 1 0 00.95.69h4.18c.969 0 1.371 1.24.588 1.81l-3.385 2.46a1 1 0 00-.364 1.118l1.286 3.974c.3.921-.755 1.688-1.539 1.118l-3.385-2.46a1 1 0 00-1.176 0l-3.385 2.46c-.783.57-1.838-.197-1.539-1.118l1.286-3.974a1 1 0 00-.364-1.118L2.045 9.4c-.783-.57-.38-1.81.588-1.81h4.18a1 1 0 00.95-.69l1.286-3.974z"/>
        </svg>`;
      const stars = [];
      for (let i = 0; i < 5; i++) stars.push(star(i < full));
      return `<span class="inline-flex items-center gap-1" aria-label="${sr}">
        ${stars.join("")}
        <span class="sr-only">${sr}</span>
      </span>`;
    },

    skeletonCardGrid: function (count) {
      const c = Math.max(1, Math.min(24, count || 8));
      const cards = Array.from({ length: c })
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
      return `<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">${cards}</div>`;
    },

    pagination: function (meta, onPage) {
      const m = meta || { page: 1, totalPages: 1 };
      const p = m.page || 1;
      const tp = m.totalPages || 1;
      if (tp <= 1) return "";

      const btn = (label, target, disabled, aria) => `
        <button ${disabled ? "disabled" : ""} data-page="${target}"
          class="px-3 py-2 rounded-xl text-sm font-semibold border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:hover:bg-white dark:disabled:hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-400"
          aria-label="${aria}">
          ${label}
        </button>`;

      const parts = [];
      parts.push(btn("←", p - 1, p <= 1, "Previous page"));
      const windowSize = 3;
      const start = Math.max(1, p - windowSize);
      const end = Math.min(tp, p + windowSize);
      for (let i = start; i <= end; i++) {
        parts.push(
          `<button data-page="${i}" class="px-3 py-2 rounded-xl text-sm font-semibold border ${
            i === p
              ? "border-brand-600 bg-brand-600 text-white"
              : "border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800"
          } focus:outline-none focus:ring-2 focus:ring-brand-400" aria-label="Page ${i}">${i}</button>`
        );
      }
      parts.push(btn("→", p + 1, p >= tp, "Next page"));

      const html = `<div class="flex flex-wrap items-center justify-center gap-2">${parts.join(
        ""
      )}</div>`;

      // attach handler after render
      setTimeout(() => {
        const root = document.getElementById("pagination");
        if (!root) return;
        root.querySelectorAll("[data-page]").forEach((b) => {
          b.addEventListener("click", () => {
            const target = parseInt(b.getAttribute("data-page"), 10);
            if (Number.isFinite(target) && target >= 1 && target <= tp) onPage(target);
          });
        });
      }, 0);

      return html;
    },
  });

  // global toast pipe
  utils.on("toast", (t) => {
    if (t && t.message) ui.toast(t.type, t.message, t);
  });
})();
