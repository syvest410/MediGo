// MediGo UN 3373 Service Worker Kill-Switch
// Self-destructing service worker: Purges all caches, unregisters itself, and reloads active clients.
// Does NOT intercept any fetch requests.

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // 1. Delete all existing caches
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames.map((cacheName) => {
          console.log('[SW Kill-Switch] Purging cache:', cacheName);
          return caches.delete(cacheName);
        })
      );

      // 2. Unregister self from ServiceWorkerRegistration
      if (self.registration) {
        await self.registration.unregister();
        console.log('[SW Kill-Switch] Service worker successfully unregistered.');
      }

      // 3. Reload open clients to ensure a clean, worker-free state
      const clients = await self.clients.matchAll({ type: 'window' });
      for (const client of clients) {
        if ('navigate' in client && client.url) {
          client.navigate(client.url);
        }
      }
    })()
  );
});

// Explicitly NO fetch event listener: Never intercepts network requests or caches responses.
