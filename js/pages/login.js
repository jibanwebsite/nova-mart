/* pages/login.js */
(function () {
  const E = (window.ECOM = window.ECOM || {});
  const utils = E.utils;

  function redirectAfterLogin() {
    const rt = E.router.getReturnTo();
    if (rt) {
      // rt could be relative path
      const base = E.app.basePrefix();
      const target = rt ? (base + rt) : "";
      if (target) {
        E.router.go(target);
      } else {
      E.router.go("account.html");
    }
  }

  async function openResetFlow() {
    const body = `
      <div class="space-y-4">
        <p class="text-sm text-slate-600 dark:text-slate-300">
          This is a local demo. We'll generate a reset code and show it to you.
        </p>

        <div class="rounded-xl border border-slate-200/70 dark:border-slate-800 p-4">
          <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Email</label>
          <input id="reset-email" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" placeholder="user@demo.com">
          <button id="send-code" class="mt-3 px-4 py-2 rounded-xl bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-brand-400">Generate code</button>
          <p id="code-out" class="mt-2 text-xs text-slate-500"></p>
        </div>

        <div class="rounded-xl border border-slate-200/70 dark:border-slate-800 p-4">
          <label class="text-xs font-bold text-slate-600 dark:text-slate-300">Reset code</label>
          <input id="reset-code" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" placeholder="123456">
          <label class="mt-3 block text-xs font-bold text-slate-600 dark:text-slate-300">New password</label>
          <input id="reset-pw" type="password" class="mt-1 w-full rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400" placeholder="••••••••">
          <button id="do-reset" class="mt-3 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-brand-400">Reset password</button>
          <p id="reset-out" class="mt-2 text-xs text-slate-500"></p>
        </div>
      </div>
    `;

    E.ui.openModal({ title: "Password reset (mock)", bodyHtml: body, actions: [{ label: "Close" }] });

    setTimeout(() => {
      const emailEl = document.getElementById("reset-email");
      const codeOut = document.getElementById("code-out");
      document.getElementById("send-code")?.addEventListener("click", () => {
        const res = E.actions.requestPasswordReset(emailEl.value);
        if (!res.ok) return (codeOut.textContent = res.error || "Error");
        codeOut.textContent = "Reset code (demo): " + res.code + " (expires in 10 min)";
      });

      const resetOut = document.getElementById("reset-out");
      document.getElementById("do-reset")?.addEventListener("click", async () => {
        const email = emailEl.value;
        const code = document.getElementById("reset-code").value;
        const pw = document.getElementById("reset-pw").value;
        const res = await E.actions.resetPassword(email, code, pw);
        if (!res.ok) return (resetOut.textContent = res.error || "Error");
        resetOut.textContent = "Password updated. You can log in now.";
      });
    }, 50);
  }

  E.onReady(async function () {
    await (E.app && E.app.readyPromise ? E.app.readyPromise : Promise.resolve());

    if (E.actions.currentUser()) return redirectAfterLogin();

    const form = document.getElementById("login-form");
    const email = document.getElementById("email");
    const password = document.getElementById("password");

    document.getElementById("forgot")?.addEventListener("click", (e) => {
      e.preventDefault();
      openResetFlow();
    });

    form?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const res = await E.actions.login(email.value, password.value);
      if (!res.ok) return E.ui.toast("error", res.error || "Login failed.");
      E.ui.toast("success", "Welcome back!");
      redirectAfterLogin();
    });

    // breadcrumbs
    const bc = document.getElementById("breadcrumbs");
    if (bc) {
      bc.innerHTML = E.components.breadcrumbs([
        { label: "Home", href: E.app.basePrefix() + "index.html" },
        { label: "Log in" },
      ]);
    }
  });
})();
