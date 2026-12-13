/* العادات الذرية v2.10.4
   The app is served from its own bundled assets now, so no service worker is needed.
   This file exists only to retire any older worker and its caches on a device that still has one. */
self.addEventListener("install", () => {
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    } catch (e) {}
    try {
      await self.registration.unregister();
    } catch (e) {}
  })());
});
self.addEventListener("fetch", () => {});
