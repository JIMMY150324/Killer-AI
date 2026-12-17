// Killer on phones (2.54): the same Killer page also runs as a normal web page (an installable web app), so it works in
// Chrome on Android and Safari on iPhone, where browser extensions can't run. Loaded first. Inside the extension it only
// adds the touch fixes below. On the web it stands in for the few extension features Killer uses:
//   chrome.storage.local  -> IndexedDB in this browser (chats and settings stay on this phone)
//   chrome.runtime        -> no background page: Roblox Studio (bridge) answers that it needs the desktop extension
// It also registers the offline service worker and marks the page "web", so the CSS can tune it for touch screens.

(() => {
  // ---- touch (also in the extension in a narrow window): tap outside the open sidebar to close it,
  // and keep the composer above the on-screen keyboard ----
  const phone = () => matchMedia('(max-width:760px)').matches;
  document.addEventListener('click', (e) => {
    if (!phone() || !document.body.classList.contains('mopen')) return;
    if (e.target.closest('aside, #showSide')) { if (e.target.closest('#newChat')) document.body.classList.remove('mopen'); return; }
    document.body.classList.remove('mopen'); e.preventDefault(); e.stopPropagation();
  }, true);
  if (window.visualViewport) {
    const vv = window.visualViewport;
    const fit = () => document.documentElement.style.setProperty('--vvh', Math.round(vv.height) + 'px');
    vv.addEventListener('resize', fit); fit();
  }

  // install prompt (Android Chrome, Edge, Samsung Internet): it can fire before the page is ready, so keep it for killer-install.js
  window.__kInstall = null;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.__kInstall = e; dispatchEvent(new Event('k-installable')); });
  addEventListener('appinstalled', () => { window.__kInstall = null; dispatchEvent(new Event('k-installed')); });

  const isExt = location.protocol === 'chrome-extension:' || location.protocol === 'moz-extension:';
  if (isExt) return;
  document.documentElement.classList.add('web');
  if (navigator.standalone || matchMedia('(display-mode: standalone)').matches) document.documentElement.classList.add('standalone');

  // ---- chrome.storage.local on IndexedDB (no 5 MB limit like localStorage) ----
  const DB = 'killer', OS = 'kv';
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(OS);
    r.onsuccess = () => res(r.result);
    r.onerror = () => { dbp = null; rej(r.error); };
  }));
  // runs fn on the store in one transaction; fn returns a function that reads the result once it is done
  const tx = async (mode, fn) => {
    const db = await open();
    return new Promise((res, rej) => {
      const t = db.transaction(OS, mode), done = fn(t.objectStore(OS));
      t.oncomplete = () => res(typeof done === 'function' ? done() : undefined);
      t.onerror = t.onabort = () => rej(t.error);
    });
  };
  const keysOf = (k) => (k == null ? null : typeof k === 'string' ? [k] : Array.isArray(k) ? k : Object.keys(k));
  // a JSON round trip, like chrome.storage: keeps exactly what the extension would keep
  const plain = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
  const local = {
    async get(k) {
      const want = keysOf(k), out = {};
      if (want === null) {
        const [ks, vs] = await tx('readonly', (s) => { const a = s.getAllKeys(), b = s.getAll(); return () => [a.result, b.result]; });
        ks.forEach((key, i) => { out[key] = vs[i]; });
        return out;
      }
      const vals = await tx('readonly', (s) => { const r = want.map((key) => s.get(key)); return () => r.map((x) => x.result); });
      const dflt = k && typeof k === 'object' && !Array.isArray(k) ? k : {};
      want.forEach((key, i) => { if (vals[i] !== undefined) out[key] = vals[i]; else if (key in dflt) out[key] = dflt[key]; });
      return out;
    },
    set(items) {
      const copy = {};
      for (const [key, v] of Object.entries(items || {})) copy[key] = plain(v);   // copied now, so later changes aren't saved half-way
      return tx('readwrite', (s) => { for (const [key, v] of Object.entries(copy)) s.put(v, key); });
    },
    remove(k) { return tx('readwrite', (s) => { for (const key of keysOf(k) || []) s.delete(key); }); },
    clear() { return tx('readwrite', (s) => { s.clear(); }); },
  };
  const mem = {};
  const session = {
    async get(k) { const out = {}; for (const key of keysOf(k) || Object.keys(mem)) if (key in mem) out[key] = mem[key]; return out; },
    async set(items) { Object.assign(mem, items); },
    async remove(k) { for (const key of keysOf(k) || []) delete mem[key]; },
  };
  // ask the browser not to clear Killer's chats when the phone runs low on space
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch {}

  const NO_BG = 'Roblox Studio needs Killer as a desktop browser extension (with the StudioRelay bridge). On a phone, copy the script instead.';
  const runtime = {
    id: undefined, lastError: undefined,
    getURL: (p) => new URL(p, location.href).href,
    sendMessage(msg, cb) {
      const r = { ok: false, error: NO_BG };
      if (typeof cb === 'function') { setTimeout(() => cb(r), 0); return; }
      return Promise.resolve(r);
    },
    connect() { return { postMessage() {}, onMessage: { addListener() {} }, onDisconnect: { addListener() {} }, disconnect() {} }; },
    onMessage: { addListener() {} },
  };
  const shim = { storage: { local, session }, runtime, permissions: { request: async () => false } };
  // a normal web page in Chrome has a window.chrome of its own: keep its other parts, replace the extension ones
  try { window.chrome = Object.assign(window.chrome || {}, shim); } catch { window.chrome = shim; }
  if (!window.chrome.storage || window.chrome.storage.local !== local) {
    try { Object.defineProperty(window, 'chrome', { value: shim, configurable: true, writable: true }); } catch {}
  }

  // ---- preview: on the web there is no extension sandbox, so the preview frame gets a sandbox of its own ----
  const lockPreview = () => {
    const f = document.getElementById('pvFrame');
    if (f && !f.hasAttribute('sandbox')) f.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals');
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lockPreview); else lockPreview();

  // ---- installable web app: works offline once opened (the models still need the internet) ----
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }

})();
