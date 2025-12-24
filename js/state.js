/* state.js - app state (cart, user, orders, wishlist, theme, locale, currency) */
(function () {
  const E = (window.ECOM = window.ECOM || {});
  const utils = E.utils;
  const storage = E.storage;

  const DEFAULT_PREFS = {
    theme: "system", // system | light | dark
    currency: "USD",
    locale: "en",
    infiniteScroll: false,
  };

  function defaultCart() {
    return {
      items: [], // {productId, qty, variant:{color,size}, addedAt}
      savedForLater: [],
      coupon: null, // {code, appliedAt}
      notes: "",
    };
  }

  function defaultSession() {
    return { userId: null, role: "guest" };
  }

  function ensureArray(v) {
    return Array.isArray(v) ? v : [];
  }

  function seedUsersIfEmpty() {
    const existing = storage.get("users", null);
    if (existing && Array.isArray(existing) && existing.length) return existing;
    // Pre-seeded accounts (demo only)
    const seeded = [
      {
        id: "u_admin",
        email: "admin@demo.com",
        name: "Admin",
        role: "admin",
        password: { salt: "demo_admin_salt", hash: "seeded" },
        createdAt: utils.nowIso(),
      },
      {
        id: "u_user",
        email: "user@demo.com",
        name: "Demo User",
        role: "user",
        password: { salt: "demo_user_salt", hash: "seeded" },
        createdAt: utils.nowIso(),
      },
    ];
    storage.set("users", seeded);
    return seeded;
  }

  async function ensureSeededUserHashes() {
    const users = storage.get("users", []);
    let changed = false;
    for (const u of users) {
      if (!u.password || u.password.hash !== "seeded") continue;
      const defaultPw = u.role === "admin" ? "Admin123" : "User123";
      const salt = u.password.salt || utils.uid("salt");
      const hash = await utils.hashPassword(defaultPw, salt);
      u.password = { salt, hash };
      changed = true;
    }
    if (changed) storage.set("users", users);
  }

  const state = (E.state = {
    prefs: storage.get("prefs", DEFAULT_PREFS) || DEFAULT_PREFS,
    session: storage.get("session", defaultSession()) || defaultSession(),
    users: ensureArray(storage.get("users", [])),
    cart: storage.get("cart", defaultCart()) || defaultCart(),
    wishlist: ensureArray(storage.get("wishlist", [])),
    orders: ensureArray(storage.get("orders", [])),
    adminProducts: storage.get("adminProducts", { byId: {}, deletedIds: [] }) || {
      byId: {},
      deletedIds: [],
    },
  });

  // seed on first run
  state.users = seedUsersIfEmpty();
  ensureSeededUserHashes().catch(() => {});

  function persist(key) {
    try {
      storage.set(key, state[key]);
    } catch (e) {
      console.warn("persist failed", key, e);
    }
  }

  function persistAll() {
    ["prefs", "session", "users", "cart", "wishlist", "orders", "adminProducts"].forEach(
      persist
    );
  }

  function setPrefs(patch) {
    state.prefs = Object.assign({}, DEFAULT_PREFS, state.prefs, patch || {});
    persist("prefs");
    utils.emit("prefs:changed", state.prefs);
  }

  function setSession(next) {
    state.session = Object.assign(defaultSession(), next || {});
    persist("session");
    utils.emit("session:changed", state.session);
  }

  function currentUser() {
    if (!state.session.userId) return null;
    return state.users.find((u) => u.id === state.session.userId) || null;
  }

  async function login(email, password) {
    const e = String(email || "").trim().toLowerCase();
    const u = state.users.find((x) => x.email.toLowerCase() === e);
    if (!u) return { ok: false, error: "No account found for that email." };
    const salt = (u.password && u.password.salt) || "";
    const hash = await utils.hashPassword(password, salt);
    if (!u.password || hash !== u.password.hash) {
      return { ok: false, error: "Incorrect password." };
    }
    setSession({ userId: u.id, role: u.role || "user" });
    return { ok: true, user: u };
  }

  async function signup(name, email, password) {
    const e = String(email || "").trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(e)) return { ok: false, error: "Enter a valid email." };
    if (String(password || "").length < 6)
      return { ok: false, error: "Password must be at least 6 characters." };
    const exists = state.users.some((x) => x.email.toLowerCase() === e);
    if (exists) return { ok: false, error: "That email is already registered." };

    const salt = utils.uid("salt");
    const hash = await utils.hashPassword(password, salt);
    const u = {
      id: utils.uid("u"),
      email: e,
      name: String(name || "").trim() || "New User",
      role: "user",
      password: { salt, hash },
      createdAt: utils.nowIso(),
    };
    state.users = [...state.users, u];
    persist("users");
    setSession({ userId: u.id, role: u.role });
    return { ok: true, user: u };
  }

  function logout() {
    setSession(defaultSession());
    utils.emit("toast", { type: "info", message: "You’re signed out." });
  }

  // Mock password reset: generate code stored locally for 10 minutes
  function requestPasswordReset(email) {
    const e = String(email || "").trim().toLowerCase();
    const u = state.users.find((x) => x.email.toLowerCase() === e);
    if (!u) return { ok: false, error: "No account found for that email." };

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const resets = storage.get("passwordResets", {});
    resets[e] = { code, expiresAt: Date.now() + 10 * 60 * 1000 };
    storage.set("passwordResets", resets);
    return { ok: true, code };
  }

  async function resetPassword(email, code, newPassword) {
    const e = String(email || "").trim().toLowerCase();
    const resets = storage.get("passwordResets", {});
    const entry = resets[e];
    if (!entry) return { ok: false, error: "No reset requested for that email." };
    if (Date.now() > entry.expiresAt) return { ok: false, error: "Reset code expired." };
    if (String(code || "").trim() !== entry.code)
      return { ok: false, error: "Incorrect reset code." };
    if (String(newPassword || "").length < 6)
      return { ok: false, error: "Password must be at least 6 characters." };

    const u = state.users.find((x) => x.email.toLowerCase() === e);
    if (!u) return { ok: false, error: "Account not found." };
    const salt = utils.uid("salt");
    const hash = await utils.hashPassword(newPassword, salt);
    u.password = { salt, hash };
    storage.set("users", state.users);
    delete resets[e];
    storage.set("passwordResets", resets);
    return { ok: true };
  }

  // Cart
  function normalizeVariant(variant) {
    const v = variant || {};
    return {
      color: v.color || "",
      size: v.size || "",
    };
  }

  function findItemIndex(list, productId, variant) {
    const v = normalizeVariant(variant);
    return list.findIndex(
      (x) =>
        x.productId === productId &&
        (x.variant?.color || "") === v.color &&
        (x.variant?.size || "") === v.size
    );
  }

  function addToCart(productId, qty, variant) {
    const q = utils.clamp(utils.toNumber(qty, 1), 1, 99);
    const v = normalizeVariant(variant);
    const items = [...state.cart.items];
    const idx = findItemIndex(items, productId, v);
    if (idx >= 0) items[idx] = Object.assign({}, items[idx], { qty: utils.clamp(items[idx].qty + q, 1, 99) });
    else items.push({ productId, qty: q, variant: v, addedAt: Date.now() });
    state.cart = Object.assign({}, state.cart, { items });
    persist("cart");
    utils.emit("cart:changed", state.cart);
  }

  function updateCartQty(productId, variant, qty) {
    const q = utils.toNumber(qty, 1);
    const items = [...state.cart.items];
    const idx = findItemIndex(items, productId, variant);
    if (idx < 0) return;
    if (q <= 0) items.splice(idx, 1);
    else items[idx] = Object.assign({}, items[idx], { qty: utils.clamp(q, 1, 99) });
    state.cart = Object.assign({}, state.cart, { items });
    persist("cart");
    utils.emit("cart:changed", state.cart);
  }

  function removeFromCart(productId, variant) {
    updateCartQty(productId, variant, 0);
  }

  function moveToSaved(productId, variant) {
    const items = [...state.cart.items];
    const idx = findItemIndex(items, productId, variant);
    if (idx < 0) return;
    const item = items.splice(idx, 1)[0];
    const saved = [...state.cart.savedForLater, item];
    state.cart = Object.assign({}, state.cart, { items, savedForLater: saved });
    persist("cart");
    utils.emit("cart:changed", state.cart);
  }

  function moveToCart(productId, variant) {
    const saved = [...state.cart.savedForLater];
    const idx = findItemIndex(saved, productId, variant);
    if (idx < 0) return;
    const item = saved.splice(idx, 1)[0];
    addToCart(item.productId, item.qty, item.variant);
    state.cart = Object.assign({}, state.cart, { savedForLater: saved });
    persist("cart");
    utils.emit("cart:changed", state.cart);
  }

  function clearCart() {
    state.cart = defaultCart();
    persist("cart");
    utils.emit("cart:changed", state.cart);
  }

  function setCoupon(code) {
    state.cart = Object.assign({}, state.cart, { coupon: code ? { code, appliedAt: Date.now() } : null });
    persist("cart");
    utils.emit("cart:changed", state.cart);
  }

  // Wishlist (per device)
  function toggleWishlist(productId) {
    const set = new Set(state.wishlist);
    if (set.has(productId)) set.delete(productId);
    else set.add(productId);
    state.wishlist = Array.from(set);
    persist("wishlist");
    utils.emit("wishlist:changed", state.wishlist);
  }

  // Orders
  function addOrder(order) {
    state.orders = [order, ...state.orders];
    persist("orders");
    utils.emit("orders:changed", state.orders);
  }

  function updateOrderStatus(orderId, status) {
    const idx = state.orders.findIndex((o) => o.id === orderId);
    if (idx < 0) return false;
    state.orders[idx] = Object.assign({}, state.orders[idx], { status, updatedAt: utils.nowIso() });
    persist("orders");
    utils.emit("orders:changed", state.orders);
    return true;
  }

  // Admin products overlay
  function adminUpsertProduct(product) {
    const byId = Object.assign({}, state.adminProducts.byId);
    byId[product.id] = product;
    const deletedIds = (state.adminProducts.deletedIds || []).filter((id) => id !== product.id);
    state.adminProducts = { byId, deletedIds };
    persist("adminProducts");
    utils.emit("products:changed");
    return true;
  }

  function adminDeleteProduct(productId) {
    const byId = Object.assign({}, state.adminProducts.byId);
    delete byId[productId];
    const deletedIds = Array.from(new Set([...(state.adminProducts.deletedIds || []), productId]));
    state.adminProducts = { byId, deletedIds };
    persist("adminProducts");
    utils.emit("products:changed");
    return true;
  }

  E.actions = {
    persistAll,
    setPrefs,
    login,
    signup,
    logout,
    requestPasswordReset,
    resetPassword,
    currentUser,
    addToCart,
    updateCartQty,
    removeFromCart,
    moveToSaved,
    moveToCart,
    clearCart,
    setCoupon,
    toggleWishlist,
    addOrder,
    updateOrderStatus,
    adminUpsertProduct,
    adminDeleteProduct,
  };
})();
