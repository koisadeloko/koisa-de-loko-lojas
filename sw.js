// KOISA DE LOKO — service worker.
// Rede primeiro sempre: a página nova aparece sozinha a cada abertura do ícone.
// Só guarda a página do cliente para abrir offline.
// Nunca intercepta outros domínios nem o sistema de pedidos.
const CACHE = 'koisa-v2';
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.add('/cliente')).then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/sistema')) return;
  if (e.request.mode === 'navigate' && (url.pathname === '/' || url.pathname === '/cliente')) {
    e.respondWith(
      fetch(e.request)
        .then((r) => {
          const copy = r.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
          return r;
        })
        .catch(() => caches.match(e.request))
    );
  }
});
