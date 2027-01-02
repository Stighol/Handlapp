// Gjør at appen åpner uten nett. Henter alltid nyeste versjon når det er nett.
const NAVN = 'handleapp-17';
const FILER = ['./', 'index.html', 'style.css?v=17', 'leser.js?v=17', 'app.js?v=17', 'manifest.webmanifest'];

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(NAVN); await c.addAll(FILER.map(f => new Request(f, {cache: 'reload'}))); await c.add('ikon.png').catch(() => {}); self.skipWaiting();
})()));

// Rydder bare i egne lagre. De andre appene dine på samme adresse røres ikke.
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith('handleapp-') && n !== NAVN) await caches.delete(n);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // Kassalapp går rett på nett
  e.respondWith((async () => {
    const c = await caches.open(NAVN);
    try { const r = await fetch(e.request.url, {cache: 'no-cache'}); if (r.ok) c.put(e.request, r.clone()); return r; }
    catch (f) { const h = await c.match(e.request, {ignoreSearch: true}) || (e.request.mode === 'navigate' && await c.match('index.html')); if (h) return h; throw f; }
  })());
});
