/* pages/account.js */
(function () {
  const E = (window.ECOM = window.ECOM || {});
  const utils = E.utils;

  async function changePasswordFlow(user) {
    const body = `
      <div class="space-y-3">
        <p class="text-sm text-slate-600 dark:text-slate-300">For demo accounts, the defaults are <span class="font-semibold">User123</span> and <span class="font-semibold">Admin123</span>.</p>
        <div>
          <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Current password</label>
          <input id="cur" type="password" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400">
        </div>
        <div>
          <label class="text-xs font-bold text-slate-600 dark:text-slate-300">New password</label>
          <input id="next" type="password" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400">
        </div>
        <p id="out" class="text-sm text-slate-600 dark:text-slate-300"></p>
      </div>
    `;
    await E.ui.openModal({
      title: "Change password",
      bodyHtml: body,
      actions: [
        { label: "Cancel", variant: "ghost" },
        {
          label: "Update",
          variant: "primary",
          onClick: async () => {
            const cur = document.getElementById("cur").value;
            const next = document.getElementById("next").value;
            const out = document.getElementById("out");
            if (!cur || !next) {
              out.textContent = "Fill both fields.";
              return false;
            }
            const salt = user.password?.salt || "";
            const hash = await utils.hashPassword(cur, salt);
            if (hash !== user.password?.hash) {
              out.textContent = "Current password is incorrect.";
              return false;
            }
            if (String(next).length < 6) {
              out.textContent = "New password must be at least 6 characters.";
              return false;
            }
            const salt2 = utils.uid("salt");
            const hash2 = await utils.hashPassword(next, salt2);
            user.password = { salt: salt2, hash: hash2 };
            E.storage.set("users", E.state.users);
            E.ui.toast("success", "Password updated.");
            return true;
          },
        },
      ],
    });
  }

  function render() {
    if (!E.app.requireAuth()) return;
    const user = E.actions.currentUser();
    const root = document.getElementById("account-root");
    if (!root) return;

    const base = E.app.basePrefix();
    const isAdmin = user.role === "admin";

    root.innerHTML = `
      <div class="grid lg:grid-cols-3 gap-6">
        <section class="lg:col-span-2 space-y-6">
          <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h1 class="text-2xl font-extrabold" data-i18n="account.title">Account</h1>
            <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">Manage your profile and preferences.</p>

            <form id="profile-form" class="mt-5 grid gap-3 sm:grid-cols-2">
              <div class="sm:col-span-2">
                <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Name</label>
                <input name="name" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" value="${utils.escapeHtml(user.name || "")}">
              </div>
              <div class="sm:col-span-2">
                <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Email</label>
                <input name="email" type="email" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm" value="${utils.escapeHtml(user.email || "")}" disabled>
                <p class="mt-1 text-xs text-slate-500">Email changes are disabled in this demo.</p>
              </div>
              <div class="sm:col-span-2 flex flex-wrap gap-2">
                <button class="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-brand-400" type="submit">Save profile</button>
                <button id="pw-btn" class="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400" type="button">Change password</button>
                <button id="logout" class="ml-auto px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-rose-300" type="button" data-i18n="nav.logout">Log out</button>
              </div>
            </form>
          </div>

          <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 class="text-lg font-extrabold">Quick links</h2>
            <div class="mt-4 grid sm:grid-cols-2 gap-3">
              <a href="orders.html" class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 p-4 hover:bg-white dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-400">
                <p class="font-extrabold">Orders</p>
                <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">Track status and view receipts.</p>
              </a>
              <a href="wishlist.html" class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 p-4 hover:bg-white dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-400">
                <p class="font-extrabold">Wishlist</p>
                <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">Your saved favorites.</p>
              </a>
              ${isAdmin ? `
                <a href="admin.html" class="sm:col-span-2 rounded-2xl border border-amber-200/70 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 p-4 hover:bg-amber-100/60 dark:hover:bg-amber-950/60 focus:outline-none focus:ring-2 focus:ring-amber-300">
                  <p class="font-extrabold flex items-center gap-2"><img src="${base}assets/icons/shield.svg" class="w-4 h-4" alt="">Admin dashboard</p>
                  <p class="mt-1 text-sm text-amber-900/80 dark:text-amber-100/80">Manage products, orders, and analytics.</p>
                </a>
              ` : ""}
            </div>
          </div>
        </section>

        <aside class="space-y-4">
          <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <p class="text-sm font-extrabold">Status</p>
            <p class="mt-2 inline-flex items-center gap-2 text-sm font-semibold">
              <span class="w-2.5 h-2.5 rounded-full ${isAdmin ? "bg-amber-500" : "bg-emerald-500"}"></span>
              <span>${utils.escapeHtml(user.role || "user")}</span>
            </p>
            <p class="mt-3 text-xs text-slate-500">Member since ${utils.escapeHtml((user.createdAt || "").slice(0, 10) || "—")}</p>
          </div>

          <div class="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <p class="text-sm font-extrabold">Preferences</p>
            <div class="mt-3 grid gap-3">
              <div>
                <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Language</label>
                <select id="pref-locale" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400">
                  <option value="en">EN</option>
                  <option value="es">ES</option>
                </select>
              </div>
              <div>
                <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Currency</label>
                <select id="pref-currency" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"></select>
              </div>
            </div>
          </div>
        </aside>
      </div>
    `;

    document.getElementById("logout")?.addEventListener("click", () => {
      E.actions.logout();
      E.router.go(base + "index.html");
    });

    document.getElementById("pw-btn")?.addEventListener("click", () => changePasswordFlow(user));

    document.getElementById("profile-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = String(e.target.elements.name.value || "").trim();
      if (!name) return E.ui.toast("error", "Name cannot be empty.");
      user.name = name;
      E.storage.set("users", E.state.users);
      E.ui.toast("success", "Profile updated.");
    });

    // preferences
    const localeSel = document.getElementById("pref-locale");
    if (localeSel) {
      localeSel.value = E.i18n.locale();
      localeSel.addEventListener("change", () => E.i18n.setLocale(localeSel.value));
    }
    const curSel = document.getElementById("pref-currency");
    if (curSel && E.currency) {
      const cur = E.currency.current();
      curSel.innerHTML = E.currency.listCurrencies().map((c) => `<option value="${c}" ${c===cur?"selected":""}>${c}</option>`).join("");
      curSel.addEventListener("change", () => E.currency.setCurrency(curSel.value));
    }

    const bc = document.getElementById("breadcrumbs");
    if (bc) {
      bc.innerHTML = E.components.breadcrumbs([
        { label: "Home", href: base + "index.html" },
        { label: "Account" },
      ]);
    }

    E.i18n.apply(document);
  }

  E.onReady(async function () {
    await (E.app && E.app.readyPromise ? E.app.readyPromise : Promise.resolve());
    render();
  });
})();
