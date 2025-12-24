/* pages/signup.js */
(function () {
  const E = (window.ECOM = window.ECOM || {});
  const utils = E.utils;

  E.onReady(async function () {
    await (E.app && E.app.readyPromise ? E.app.readyPromise : Promise.resolve());

    if (E.actions.currentUser()) {
      E.router.go("account.html");
      return;
    }

    const form = document.getElementById("signup-form");
    form?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = form.elements.name.value;
      const email = form.elements.email.value;
      const password = form.elements.password.value;

      const res = await E.actions.signup(name, email, password);
      if (!res.ok) return E.ui.toast("error", res.error || "Sign up failed.");
      E.ui.toast("success", "Account created!");
      E.router.go("account.html");
    });

    const bc = document.getElementById("breadcrumbs");
    if (bc) {
      bc.innerHTML = E.components.breadcrumbs([
        { label: "Home", href: E.app.basePrefix() + "index.html" },
        { label: "Sign up" },
      ]);
    }
  });
})();
