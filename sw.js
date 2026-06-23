/* Daily PWA service worker — offline app shell + CDN/font caching */
const VERSION = 'daily-v3';
const SHELL = VERSION + '-shell';
const RUNTIME = VERSION + '-runtime';

const APP_SHELL = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png'];

const CDN = [
  'https://unpkg.com/react@18/umd/react.production.min.js',
  'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js',
  'https://unpkg.com/@babel/standalone@7/babel.min.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const shell = await caches.open(SHELL);
    await shell.addAll(APP_SHELL);
    const rt = await caches.open(RUNTIME);
    await Promise.all(CDN.map(async (url) => {
      try { const res = await fetch(url, { mode: 'cors' }); if (res.ok) await rt.put(url, res.clone()); } catch (_) {}
    }));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => !k.startsWith(VERSION)).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (!url.protocol.startsWith('http')) return;

  // navigations: network-first → cached shell offline
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        const shell = await caches.open(SHELL);
        shell.put('./index.html', fresh.clone());
        return fresh;
      } catch (_) {
        const cache = await caches.open(SHELL);
        return (await cache.match('./index.html')) || (await cache.match('./')) || Response.error();
      }
    })());
    return;
  }

  // same-origin: cache-first
  if (url.origin === self.location.origin) {
    e.respondWith((async () => {
      const cached = await caches.match(req);
      if (cached) return cached;
      try { const res = await fetch(req); const c = await caches.open(SHELL); c.put(req, res.clone()); return res; }
      catch (_) { return cached || Response.error(); }
    })());
    return;
  }

  // cross-origin (CDN + Google Fonts): stale-while-revalidate
  e.respondWith((async () => {
    const cache = await caches.open(RUNTIME);
    const cached = await cache.match(req);
    const network = fetch(req).then(res => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
      return res;
    }).catch(() => cached);
    return cached || network;
  })());
});

self.addEventListener('sync', (e) => { if (e.tag === 'daily-sync') e.waitUntil(Promise.resolve()); });
self.addEventListener('message', (e) => { if (e.data === 'skipWaiting') self.skipWaiting(); });
