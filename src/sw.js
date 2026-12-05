/* العادات الذرية — Service Worker */
const CACHE = 'atomic-habits-v2-20';
const SHELL = [
  './', './index.html', './styles.css', './motivation.js', './alarm.js', './weekly.js', './rest.js', './social.js', './today.js', './smart.js', './gender.js', './shop.js', './pillars-data.js', './pillars.js', './avatar3d.js', './avatar-sprite.js', './back-nav.js', './vendor/three.min.js', './widget.js', './update.js', './app.js', './manifest.json',
  './icon-192.png', './icon-512.png', './icon-maskable-192.png', './icon-maskable-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(SHELL))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === location.origin) {
    // مانيفست النسخة لازم دايمًا من الشبكة، وإلا التطبيق مش هيشوف التحديث
    if (url.pathname.endsWith('/version.json')) {
      event.respondWith(fetch(req).catch(() => caches.match(req)));
      return;
    }
    const isDoc = req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/');
    if (isDoc) {
      event.respondWith(
        fetch(req)
          .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; })
          .catch(() => caches.match(req).then(hit => hit || caches.match('./index.html')))
      );
      return;
    }
    event.respondWith(
      caches.match(req).then(hit => {
        if (hit) return hit;
        return fetch(req).then(res => {
          // بنكاش الردود الناجحة بس: لو الصفحة رجّعت 404 أو خطأ مش بنحفظه
          if (res && res.ok && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(req, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  // موارد خارجية (خطوط/Chart.js/Firebase) — stale-while-revalidate
  event.respondWith(
    caches.match(req).then(hit => {
      const net = fetch(req)
        .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; })
        .catch(() => hit);
      return hit || net;
    })
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const client of list) { if ('focus' in client) return client.focus(); }
      if (self.clients.openWindow) return self.clients.openWindow('./');
    })
  );
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});
