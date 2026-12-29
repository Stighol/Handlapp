// Gjør at appen åpner uten nett. Henter alltid nyeste versjon når det er nett.
const NAVN = 'handleapp-1';
const FILER = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'ikon.png'];
const LESER = 'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js';

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(NAVN); await c.addAll(FILER); await c.add(LESER).catch(() => {}); self.skipWaiting();
})()));

// Rydder bare i egne lagre. De andre appene dine på samme adresse røres ikke.
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith('handleapp-') && n !== NAVN) await caches.delete(n);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && u.href !== LESER)) return;   // Kassalapp går rett på nett
  e.respondWith((async () => {
    const c = await caches.open(NAVN);
    if (u.href === LESER) { const h = await c.match(LESER); if (h) return h; }
    try { const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; }
    catch (f) { const h = await c.match(e.request, {ignoreSearch: true}) || (e.request.mode === 'navigate' && await c.match('index.html')); if (h) return h; throw f; }
  })());
});
