// Lite QR (HR helper) — works offline. Only this "share" folder.
const CACHE='lite-qr-v1';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-share-192.png','./icon-share-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('lite-qr-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(r.mode==='navigate'?'./index.html':r,cp));return res}).catch(()=>caches.match(r.mode==='navigate'?'./index.html':r)))});
