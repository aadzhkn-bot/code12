const CACHE_NAME = 'code12-full-v43';
const FILES = [
  './',
  './index.html',
  './code12.html',
  './store.html'
];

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
    e.waitUntil(
      fetch('https://workers.dev')
        .then(r => r.json())
        .then(data => {
          const unread = (data.orders || []).filter(o => o.unread);
          if (unread.length > 0) {
            const latest = unread[0];
            return self.registration.showNotification('🔔 طلب شراء جديد - CODE 12', {
              body: `الزبون: ${latest.buyerName} (${latest.buyerPhone})\nالتطبيق: ${latest.appName}`,
              vibrate:,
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
