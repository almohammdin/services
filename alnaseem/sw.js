'use strict';
// Public dashboard shell only. Never cache a user's navigation URL, an API
// response, a vault, or a document. The field apps have their own workers.
const prefix = 'alnaseem-dashboard-';
const release = '74-approved-items'; // Match the app.js revision in both entry points.
const cacheName = prefix + release;
const url = path => new URL(path, self.location.href).href;
const pages = new Map(['./', 'market/'].flatMap(path => [
  [url(path), url(path)], [url(path + 'index.html'), url(path)]
]));
const files = new Set([
  'app.js?v=' + release, 'device.js?v=1', 'device.css?v=1', 'access.js?v=20-tasks',
  'task-wave.css?v=1', 'task-wave.js?v=1', 'task-transcribe.js?v=1', 'task-transcribe-worker.js?v=1',
  'task-chat.css?v=4', 'task-writer.js?v=1', 'task-voice.js?v=2', 'task-chat.js?v=4', 'task-owner.css?v=1', 'task-owner.js?v=1',
  'offline.js?v=1', 'offline.css?v=1', 'count/beds.js', 'product-directory.css?v=1',
  'config.json', 'brand.svg', 'mark.png?v=2', 'manifest.webmanifest',
  'icon-180.png', 'icon-192.png', 'icon-512.png',
  'style.css?v=14-account', 'move/desk.css?v=2', 'move/photos.css?v=2',
  'count-manager.css?v=19', 'sheet-language.css?v=12', 'agreement.css?v=6-annex',
  'paper-count.css?v=4', 'account.css?v=4-tasks', 'plant-library.css?v=2',
  'farm-map.css?v=14', 'farm-overview.css?v=2', 'documents.css?v=2',
  'compact-nav.css?v=1', 'stock-ui.css?v=3', 'stock-backup.css?v=1',
  'workspace.css?v=8', 'inventory.css?v=1', 'daftra.css?v=1', 'daftra-logo.svg', 'daftra-help.js?v=1', 'daftra-csv.js?v=1', 'assistant.css?v=2',
  'tables-ui.css?v=1', 'overview.css?v=2', 'surface.css?v=1',
  'entrance.css?v=2', 'canopy.css?v=2', 'journey.css?v=2',
  'experience.js?v=2', 'workspace.js?v=10', 'tables-ui.js?v=1',
  'farm-atlas.css?v=3', 'farm-atlas.js?v=4', 'season.css?v=1',
  'season-stock.css?v=1', 'season-hijri.css?v=1', 'season-model.js?v=1',
  'season-stock.js?v=1', 'season-hijri.js?v=1', 'season.js?v=1',
  'market/production.css?v=1', 'entrance.js?v=2', 'journey.js?v=2',
  'canopy.js?v=2', 'transitions.js?v=1', 'vendor/motion-mini-15.0.4.js',
  'vendor/number-flow-0.6.2.js'
].map(url));
const artwork = new Set([
  '../assets/hatta/fonts/sans-bold.woff2', '../assets/hatta/fonts/sans-regular.woff2',
  '../assets/hatta/fonts/sans-medium.woff2', '../nurseries/rows.webp', '../nurseries/walk.webp'
].map(url));
const clean = (href, signal) => new Request(href, {
  cache:'no-cache', credentials:'omit', redirect:'error', referrerPolicy:'no-referrer', signal
});

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName);
  // addAll is atomic. A partial download leaves the previous release in use.
  await cache.addAll([...new Set(pages.values()), ...files].map(href => clean(href)));
  const optional = new AbortController();
  const timeout = setTimeout(() => optional.abort(), 4500);
  await Promise.allSettled([...artwork].map(href => cache.add(clean(href, optional.signal))));
  clearTimeout(timeout);
  await self.skipWaiting();
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
  const old = (await caches.keys()).filter(key => key.startsWith(prefix) && key !== cacheName);
  await Promise.all(old.map(key => caches.delete(key)));
  await self.clients.claim();
})()));

// Always check the public HTML online so a new release can point to new
// scripts. Keep the working offline HTML paired with its installed assets.
async function navigate(href) {
  const saved = caches.match(href, {cacheName}).catch(() => null);
  if (self.navigator.onLine === false) return (await saved) || fetch(clean(href));
  const fresh = fetch(clean(href)).catch(() => null);
  let timer;
  const response = await Promise.race([fresh, new Promise(resolve => { timer = setTimeout(resolve, 900); })]);
  clearTimeout(timer);
  if (response?.ok) return response;
  return (await saved) || (await fresh) || Response.error();
}

self.addEventListener('fetch', event => {
  const r = event.request;
  if (r.method !== 'GET' || r.headers.has('range') || r.headers.has('authorization')) return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin) return;
  if (r.mode === 'navigate') {
    const page = pages.get(u.origin + u.pathname);
    if (page) event.respondWith(navigate(page));
  } else if (files.has(u.href) || artwork.has(u.href)) {
    event.respondWith(caches.match(u.href, {cacheName}).catch(() => null)
      .then(hit => hit || fetch(r)));
  }
});
