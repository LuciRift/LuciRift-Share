/*
 * Minimal service worker.
 *
 * This replaces `next-pwa`, which was unmaintained since 2022 and pulled in a
 * build chain (workbox, rollup-plugin-terser, del, globby) responsible for
 * roughly ten advisories. Its configuration here set
 * `runtimeCaching: [{ urlPattern: /^https?.*' + '/, handler: "NetworkOnly" }]`,
 * so the generated worker never cached anything either - it existed purely so
 * the app met the installability criteria.
 *
 * Nothing is cached on purpose: shares are private and frequently very large,
 * so writing them into the Cache Storage API would leak content between
 * sessions on shared devices and blow through disk quotas.
 */

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// A fetch listener is required for installability. It intentionally does not
// call `event.respondWith`, which leaves the request to the network untouched.
self.addEventListener("fetch", () => {});
