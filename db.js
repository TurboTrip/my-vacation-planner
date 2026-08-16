/*
  Station Brands — shared backend connector
  ------------------------------------------
  Talks to a Firebase Realtime Database over plain REST fetch() calls.
  No SDK, no build step — works from a locally-opened HTML file or any
  static host. Both ops/index.html and website/index.html include this
  file so they read/write the SAME database and stay in sync.

  SETUP: replace FIREBASE_DB_URL below with your own Realtime Database
  URL (see README.md for step-by-step instructions). Until you do,
  everything falls back to per-browser localStorage and the apps show
  a "Not connected" status — that's expected, not a bug.
*/
(function (global) {
  "use strict";

  const FIREBASE_DB_URL = "PASTE-YOUR-FIREBASE-DATABASE-URL-HERE";
  const POLL_MS = 8000;

  function isConfigured() {
    return (
      typeof FIREBASE_DB_URL === "string" &&
      /^https:\/\/.+\.firebaseio\.com\/?$/.test(FIREBASE_DB_URL.trim())
    );
  }

  function pathUrl(path) {
    const base = FIREBASE_DB_URL.replace(/\/+$/, "");
    return base + "/" + path.replace(/^\/+/, "") + ".json";
  }

  async function remoteGet(path) {
    const res = await fetch(pathUrl(path));
    if (!res.ok) throw new Error("GET " + path + " -> " + res.status);
    return res.json();
  }

  async function remoteSet(path, value) {
    const res = await fetch(pathUrl(path), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(value === undefined ? null : value),
    });
    if (!res.ok) throw new Error("PUT " + path + " -> " + res.status);
    return res.json();
  }

  let connected = false;
  const statusListeners = [];
  function setConnected(v) {
    if (v === connected) return;
    connected = v;
    statusListeners.forEach(function (cb) {
      try {
        cb(connected);
      } catch (e) {
        /* listener errors must never break sync */
      }
    });
  }

  function cacheKey(path) {
    return "sb_cache__" + path;
  }

  const watches = {}; // path -> { cb, lastJSON, timer }

  const SBDB = {
    isConfigured: isConfigured,

    status: function () {
      if (!isConfigured()) return "local-only";
      return connected ? "connected" : "connecting";
    },

    onStatusChange: function (cb) {
      statusListeners.push(cb);
    },

    // Load current value at `path`, falling back to local cache, then `fallback`.
    load: async function (path, fallback) {
      if (isConfigured()) {
        try {
          const v = await remoteGet(path);
          setConnected(true);
          if (v !== null && v !== undefined) {
            try {
              localStorage.setItem(cacheKey(path), JSON.stringify(v));
            } catch (e) {}
            return v;
          }
        } catch (e) {
          setConnected(false);
        }
      }
      try {
        const local = localStorage.getItem(cacheKey(path));
        if (local) return JSON.parse(local);
      } catch (e) {}
      return fallback;
    },

    // Persist `value` at `path`. Always caches locally; also pushes to
    // Firebase when configured/reachable.
    save: async function (path, value) {
      try {
        localStorage.setItem(cacheKey(path), JSON.stringify(value));
      } catch (e) {}
      if (!isConfigured()) return false;
      try {
        await remoteSet(path, value);
        setConnected(true);
        return true;
      } catch (e) {
        setConnected(false);
        return false;
      }
    },

    // Poll `path` every `intervalMs` (default 8s) and call `cb(value)`
    // whenever the remote value changes. `seed` is the value already
    // known locally, so the first poll doesn't fire a spurious change.
    watch: function (path, cb, seed, intervalMs) {
      if (watches[path]) {
        clearInterval(watches[path].timer);
      }
      const entry = { cb: cb, lastJSON: JSON.stringify(seed === undefined ? null : seed) };
      async function tick() {
        if (!isConfigured()) return;
        try {
          const v = await remoteGet(path);
          setConnected(true);
          const j = JSON.stringify(v);
          if (j !== entry.lastJSON) {
            entry.lastJSON = j;
            cb(v);
          }
        } catch (e) {
          setConnected(false);
        }
      }
      entry.timer = setInterval(tick, intervalMs || POLL_MS);
      entry.forceCheck = tick;
      watches[path] = entry;
      return function unwatch() {
        clearInterval(entry.timer);
        delete watches[path];
      };
    },

    // Force an immediate re-check of every active watch (used by the
    // manual "Sync now" buttons).
    syncNow: function () {
      return Promise.all(
        Object.keys(watches).map(function (p) {
          return watches[p].forceCheck();
        })
      );
    },
  };

  global.SBDB = SBDB;
})(window);
