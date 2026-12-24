// Keeps a copy of the app on the phone, so it opens fast and without a signal. Trips and photos are kept
// separately by Firebase, and tickets by pocket.js. They are never touched here. setup.sh and the update link write a new VERSION each
// time, which is how phones notice that there is something new.
const VERSION = 'dev';
const FILES = ['/', 'app.css', 'config.js', 'manifest.webmanifest', 'icon-180.png', 'fonts/fonts.css',
  'fonts/baloo-2-latin-600-normal.woff2', 'fonts/baloo-2-latin-700-normal.woff2', 'fonts/mukta-latin-400-normal.woff2', 'fonts/mukta-latin-500-normal.woff2', 'fonts/mukta-latin-700-normal.woff2',
  'fonts/baloo-2-devanagari-700-normal.woff2', 'fonts/mukta-devanagari-400-normal.woff2', 'fonts/mukta-devanagari-700-normal.woff2',
  'js/app.js', 'js/cloud-store.js', 'js/demo-store.js', 'js/explore.js', 'js/hotels.js', 'js/lists.js', 'js/log.js', 'js/marathi.js', 'js/missions.js', 'js/money.js', 'js/photos.js', 'js/places-goa.js', 'js/pocket.js', 'js/sample.js', 'js/scene.js', 'js/sites.js', 'js/story.js', 'js/time.js', 'js/towns.js', 'js/village.js', 'js/goa-plan.js', 'js/weather.js', 'js/words.js',
  'vendor/firebase-app.js', 'vendor/firebase-auth.js', 'vendor/firebase-firestore.js'];
const NAME = 'app-' + VERSION;

self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(NAME); // all files or none, so a version is never half old and half new
  await cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith('app-') && n !== NAME) await caches.delete(n);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/__/')) return;
  const want = e.request.mode === 'navigate' ? '/' : e.request;
  e.respondWith(caches.open(NAME).then(c => c.match(want, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
