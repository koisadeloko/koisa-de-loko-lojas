// KOISA DE LOKO — service worker simples.
// Rede primeiro sempre; só guarda a página do cliente para abrir offline.
// Nunca intercepta outros domínios nem o sistema de pedidos.
const CACHE = 'koisa-v1';
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.add('/cliente')).then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/sistema')) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).catch(() => caches.match('/cliente')));
  }
});
