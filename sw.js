const CACHE_NAME = 'code12-full-v49';
const FILES = new Array('./', './index.html', './code12.html', './store.html');

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.map(k => k !== CACHE_NAME && caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});

self.addEventListener('periodicsync', e => {
  if (e.tag === 'check-orders-sync') {
    const apiEndpoint = self.location.hostname.includes('workers.dev') ? '/api' : new Array('https:', '', 'code12.aadzhkn.workers.dev', 'api').join('/');
    e.waitUntil(
      fetch(apiEndpoint)
        .then(r => r.json())
        .then(data => {
          const unread = (data.orders || new Array()).filter(o => o.unread);
          if (unread.length > 0) {
            const latest = unread.at(0);
            return self.registration.showNotification('🔔 طلب شراء جديد - CODE 12', {
              body: `الزبون: ${latest.buyerName} (${latest.buyerPhone})\nالتطبيق: ${latest.appName}`,
              tag: 'order-' + latest.id,
              renotify: true,
              requireInteraction: true
            });
          }
        })
        .catch(() => {})
    );
  }
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.openWindow('./index.html'));
});
