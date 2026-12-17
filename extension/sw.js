// Killer web app (2.54): keeps Killer's own files on the phone so it opens instantly and offline.
// Only Killer's files are cached; questions to the free models always go to the internet and are never cached.
// Files are served from the cache straight away and refreshed in the background, so a new version shows on the next open.
const CACHE = 'killer-2.59.1';
const FILES = ['killer.html', 'killer-mobile.js', 'killer-i18n.js', 'killer-i18n-more.js', 'killer.js', 'killer-media.js',
  'killer-web.js', 'killer-effort.js', 'killer-pet.js', 'killer-mpage.js', 'killer-3d.js', 'killer-app.js', 'killer-frank.js', 'killer-install.js', 'lib/qrcode.js',
  'preview.html', 'preview.js', 'privacy.html', 'killer.webmanifest', 'icons/killer.svg', 'icons/killer-32.png', 'icons/killer-180.png',
  'icons/killer-192.png', 'icons/killer-512.png', 'icons/killer-maskable-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('killer-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;   // the models, pictures and web search: always live
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const key = url.pathname.endsWith('/') ? new URL('killer.html', url).href : req;
    const hit = await c.match(key, { ignoreSearch: true });
    const fresh = fetch(req).then((r) => { if (r.ok && r.type === 'basic') c.put(key, r.clone()); return r; });
    if (hit) { e.waitUntil(fresh.catch(() => {})); return hit; }
    return fresh;
  }));
});
