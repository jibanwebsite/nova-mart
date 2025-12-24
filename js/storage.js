/* storage.js - localStorage wrapper with schema versioning */
(function () {
  const E = (window.ECOM = window.ECOM || {});
  const utils = E.utils;

  const STORAGE_PREFIX = "novamart:";
  const META_KEY = STORAGE_PREFIX + "meta";
  const SCHEMA_VERSION = 1;

  function readRaw(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function writeRaw(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (e) {
      console.warn("localStorage write failed", e);
      return false;
    }
  }

  function removeRaw(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (e) {
      return false;
    }
  }

  function getMeta() {
    return utils.safeJsonParse(readRaw(META_KEY) || "{}", {});
  }

  function setMeta(meta) {
    writeRaw(META_KEY, JSON.stringify(meta));
  }

  function ensureSchema() {
    const meta = getMeta();
    const v = meta.schemaVersion || 0;
    if (v === SCHEMA_VERSION) return;
    // very simple migration strategy: bump version & keep existing keys
    meta.schemaVersion = SCHEMA_VERSION;
    meta.migratedAt = new Date().toISOString();
    setMeta(meta);
  }

  ensureSchema();

  const storage = (E.storage = {
    schemaVersion: SCHEMA_VERSION,
    key: function (k) {
      return STORAGE_PREFIX + k;
    },
    get: function (k, fallback) {
      const raw = readRaw(storage.key(k));
      if (raw === null || raw === undefined) return fallback;
      return utils.safeJsonParse(raw, fallback);
    },
    set: function (k, value) {
      return writeRaw(storage.key(k), JSON.stringify(value));
    },
    remove: function (k) {
      return removeRaw(storage.key(k));
    },
    update: function (k, updater, fallback) {
      const cur = storage.get(k, fallback);
      const next = updater(cur);
      storage.set(k, next);
      return next;
    },
    clearAll: function () {
      try {
        Object.keys(localStorage).forEach((k) => {
          if (k && k.startsWith(STORAGE_PREFIX)) localStorage.removeItem(k);
        });
        return true;
      } catch (e) {
        return false;
      }
    },
    meta: function () {
      return getMeta();
    },
  });
})();
