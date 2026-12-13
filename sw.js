const CACHE_NAME = 'ubl-digital-offline-v2';

const CORE_FILES = [
  '/',
  '/index.html',
  '/style.css',
  '/app.js',
  '/payments.html',
  '/accounts.html',
  '/admin.html',
  '/statement.html',
  '/a.png',
  '/qr.png',
  '/account.jpg',
  '/payment.jpg',
  '/service.jpg',
  '/list of accounts.jpg',
  '/new statement.jpg',
  '/account statement.jpg',
  '/card management.jpg',
  '/cheque management.jpg',
  '/withholding.jpg',
  '/saving investment.jpg',
  '/digital transaction.jpg',
  '/certificate.jpg',
  '/pay.jpg',
  '/bills.jpg',
  '/mobiles.jpg',
  '/donation.jpg',
  '/Qr.jpg',
  '/schedule.jpg',
  '/remittancs.jpg',
  '/order details.jpg',
  '/pay with Islam.jpg',
  '/car loan.jpg',
  '/profile update.jpg',
  '/claim documents.jpg',
  '/favourite.jpg'
];

// Install: Cache all core files safely
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        CORE_FILES.map((url) => cache.add(url).catch(() => {}))
      );
    })
  );
  self.skipWaiting();
});

// Activate: Clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Fetch: Fast cache-first with background update (works offline AND on slow net)
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return networkResponse;
        })
        .catch(() => cached || caches.match('/index.html'));

      // Return cached immediately if available (great for offline & slow net), else wait for network
      return cached || networkFetch;
    })
  );
});
