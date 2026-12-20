/* Elite Scholar Institute service worker — offline shell + runtime cache */
const CACHE_VERSION = 'esi-cache-36.2518-notification-cache-first-timeout';
const APP_SHELL = [
  '/', '/index.html', '/app-update-manifest.json', '/logo.jpg', '/advert.png', '/esi.jpg',
  '/manifest.json', '/offline.html', '/reset-password.html', '/app.js', '/esi-notification-bell-v2.js', '/esi-notification-bell-v3.js', '/esi-ngl-redirect.js', '/downloader.js',
  '/Textbooks.html', '/uniben.html', '/crstextbook.html', '/literaturetextbook.html',
  '/postutme.html', '/buk.html', '/imsu.html', '/oou.html', '/eksu.html', '/esut.html',
  '/lautech.html', '/aaua.html', '/syllables.html', '/Grace.jpg', '/Chuka.jpg', '/325.jpg',
  '/339.jpg', '/faloke.jpg', '/emma.jpg', '/uniport.html', '/unijos.html', '/unimed.html',
  '/unical.html', '/yabatech.html', '/oauth.html', '/luth.html', '/delsu.html',
  '/governmenttextbook.html', '/Englishtextbook.html', '/biologytextbook.html',
  '/chemistrytextbook.html', '/economicstextbook.html', '/physicstextbook.html',
  '/mathematicstextbook.html', '/motivation.html', '/chapter2.html', '/chapter3.html',
  '/chapter4.html', '/chapter5.html', '/chapter6.html', '/chapter7.html', '/chapter8.html',
  '/chapter9.html', '/chapter10.html', '/furthermathstextbook.html', '/accountingtextbook.html',
  '/motivation2.html', '/motivation3.html', '/biop.html', '/motivatio.html', '/uip.html',
  '/ulp.html', '/picture.html', '/motivation4.html', '/unn.html', '/physicsp.html',
  '/chemp.html', '/crsp.html', '/englishp.html', '/literaturep.html', '/mathematicsp.html',
  '/governmentp.html', '/economicsp.html', '/accountingp.html', '/oau.html',
  '/notification.html', '/notification-room.js', '/abu.html', '/futa.html', '/unilorin.html', '/unizik.html',
  '/password.js', '/credit.html', '/timetable1.jpg', '/timetable2.jpg', '/quiz1.html',
  '/quiz.html', '/video.mp4', '/firebase-config.js', '/multiplayer.js', '/multiplayer-core.js', '/singleplay.js', '/esi-account.js', '/esi-question-validator.js'
];
const isSameOrigin = request => new URL(request.url).origin === self.location.origin;
const isGet = request => request.method === 'GET';
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    await Promise.all(APP_SHELL.map(async url => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 9000);
      try {
        const response = await fetch(new Request(url, { cache: 'reload', signal: controller.signal }));
        if (response.ok || response.type === 'opaque') await cache.put(url, response.clone());
      } catch (_) {
        // One unavailable asset must never hold the entire service-worker install open.
      } finally { clearTimeout(timeout); }
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => { const keys = await caches.keys(); await Promise.all(keys.filter(key => key.startsWith('esi-cache-') && key !== CACHE_VERSION).map(key => caches.delete(key))); await self.clients.claim(); })());
});
self.addEventListener('message', event => { if (event.data === 'SKIP_WAITING') self.skipWaiting(); });

// Make notifications created by the ESI foreground feed open the right page
// when tapped, reusing an existing ESI tab where possible.
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const path = event.notification.data && event.notification.data.url || '/notification.html';
  const target = new URL(path, self.location.origin).href;
  event.waitUntil((async () => {
    const openClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of openClients) {
      if (new URL(client.url).origin !== self.location.origin) continue;
      if (client.url !== target && typeof client.navigate === 'function') await client.navigate(target);
      return client.focus();
    }
    return self.clients.openWindow(target);
  })());
});
self.addEventListener('fetch', event => {
  const { request } = event;
  if (!isGet(request) || !isSameOrigin(request)) return;
  const url = new URL(request.url);
  if (url.pathname.startsWith('/api/')) return;
  if (/\.pdf$/i.test(url.pathname)) return;
  if (request.mode === 'navigate') {
    const notificationPage = url.pathname.toLowerCase().endsWith('/notification.html');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6500);
    const networkPromise = fetch(request, { signal: controller.signal }).then(async response => {
      if (response.ok) {
        const cache = await caches.open(CACHE_VERSION);
        cache.put(url.pathname, response.clone()).catch(() => {});
      }
      return response;
    }).catch(() => null).finally(() => clearTimeout(timeout));
    event.waitUntil(networkPromise.then(() => undefined));
    async function addSitewideApp(response) {
      if (!response || response.status === 0) return response;
      const type = response.headers.get('content-type') || '';
      if (!/text\/html/i.test(type) && !/\.html?$/i.test(url.pathname) && url.pathname !== '/') return response;
      let html;
      try { html = await response.clone().text(); } catch (_) { return response; }
      if (!/<html[\s>]/i.test(html)) return response;
      const pagePath = new URL(request.url).pathname.toLowerCase();
      if (!pagePath.endsWith('/notification.html')) {
        const bellTag = '<script src="/esi-notification-bell-v3.js?v=36.2516" defer></script>';
        if (!html.includes('esi-notification-bell-v3.js')) {
          const closingBodyIndex = html.toLowerCase().lastIndexOf('</body>');
          if (closingBodyIndex >= 0) html = html.slice(0, closingBodyIndex) + bellTag + html.slice(closingBodyIndex);
          else html += bellTag;
        }
      }
      const headers = new Headers(response.headers);
      headers.delete('content-length'); headers.delete('content-encoding'); headers.delete('etag');
      return new Response(html, { status: response.status, statusText: response.statusText, headers });
    }
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_VERSION);
      const cached = (await cache.match(request, { ignoreSearch: true })) || (await cache.match(url.pathname));
      if (notificationPage && cached) return addSitewideApp(cached);
      const network = await networkPromise;
      if (network && network.ok) return addSitewideApp(network);
      const fallback = cached || (await cache.match('/index.html')) || (await cache.match('/offline.html')) || Response.error();
      return addSitewideApp(fallback);
    })());
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_VERSION);
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) {
      fetch(request).then(response => {
        if (response.ok) cache.put(url.pathname, response.clone()).catch(() => {});
      }).catch(() => {});
      return cached;
    }
    try {
      const response = await fetch(request);
      if (response.ok) cache.put(url.pathname, response.clone()).catch(() => {});
      return response;
    } catch (_) { return Response.error(); }
  })());
});