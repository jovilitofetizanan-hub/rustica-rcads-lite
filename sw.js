// RCADS Lite service worker — opens at once from the copy saved on the phone; the newest copy is fetched in the background.
// L2: engine.html (MY DTR / SCHEDULE / MY ID) is cached too.
// Only this Lite folder is cached. Supabase and other sites are never cached. The full RCADS is not touched.
const CACHE = 'rcads-lite-v5';
const CORE = ['./', './index.html', './manifest.webmanifest', './engine.html', './icon-lite-192.png', './icon-lite-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {}))))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('rcads-lite') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== self.location.origin) return;
  const base = new URL('./', self.registration.scope).pathname; if (!u.pathname.startsWith(base)) return;   // only RCADS Lite files
  if (u.searchParams.has('clock') || u.searchParams.has('chk')) return;
  if (u.pathname.startsWith(base + 'share/')) return;   // L6: the HR 'Lite QR' helper has its own small app
  const isPage = u.pathname === base || u.pathname === base + 'index.html' || (r.mode === 'navigate' && r.destination === 'document');   // L2: the hidden engine frame (destination 'iframe') is served as itself, never as index.html
  const key = isPage ? './index.html' : r;
  e.respondWith(caches.open(CACHE).then(c => c.match(key, { ignoreSearch: isPage }).then(hit => {
    const net = fetch(r).then(res => { if (res && res.ok && res.type === 'basic') { const cp = res.clone(); c.put(key, cp).catch(() => {}); } return res; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net.catch(() => caches.match('./index.html'));
  })));
});
