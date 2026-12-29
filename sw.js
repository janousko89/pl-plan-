// Offline režim: stránka se uloží do telefonu a otevře se i bez signálu.
const CACHE = 'pl-plan-14';
const PAGE = 'powerlifting_app_14tydnu.html';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add(new Request(PAGE, { cache: 'reload' }))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.pathname !== new URL(PAGE, self.registration.scope).pathname) return;
  // Nejdřív zkusí internet (kvůli novým verzím), po 2,5 s nebo bez signálu vezme uloženou stránku.
  const net = fetch(e.request, { cache: 'no-cache' }).then(async r => {
    if (r.ok) await (await caches.open(CACHE)).put(PAGE, r.clone());
    return r;
  });
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const saved = await (await caches.open(CACHE)).match(PAGE);
    if (!saved) return net;
    const timeout = new Promise(ok => setTimeout(() => ok(saved), 2500));
    return Promise.race([net.then(r => r.ok ? r : saved).catch(() => saved), timeout]);
  })());
});
