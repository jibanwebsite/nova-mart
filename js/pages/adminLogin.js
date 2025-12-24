/* pages/adminLogin.js */
(function () {
  const E = (window.ECOM = window.ECOM || {});
  const utils = E.utils;

  function redirectAfter() {
    const rt = E.router.getReturnTo();
    if (rt) {
      const base = E.app.basePrefix();
      const target = rt.startsWith("pages/") ? base + rt : rt;
      E.router.go(target);
    } else {
      E.router.go("admin.html");
    }
  }

  E.onReady(async function () {
    await (E.app && E.app.readyPromise ? E.app.readyPromise : Promise.resolve());

    const user = E.actions.currentUser();
    if (user && user.role === "admin") return redirectAfter();

    const form = document.getElementById("admin-login-form");
    form?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = form.elements.email.value;
      const pw = form.elements.password.value;
      const res = await E.actions.login(email, pw);
      if (!res.ok) return E.ui.toast("error", res.error || "Login failed.");
      if (res.user.role !== "admin") {
        E.actions.logout();
        return E.ui.toast("error", "This account is not an admin.");
      }
      E.ui.toast("success", "Welcome, admin.");
      redirectAfter();
    });

    const bc = document.getElementById("breadcrumbs");
    if (bc) {
      bc.innerHTML = E.components.breadcrumbs([
        { label: "Home", href: E.app.basePrefix() + "index.html" },
        { label: "Admin login" },
      ]);
    }
  });
})();
