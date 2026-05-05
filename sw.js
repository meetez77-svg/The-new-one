const CACHE = "stockin-v1";
const ASSETS = ["./index.html", "./manifest.json"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ));
  self.clients.claim();
});

self.addEventListener("fetch", e => {
  // Network first for API calls, cache first for app shell
  if (e.request.url.includes("query1.finance.yahoo") || e.request.url.includes("allorigins")) {
    return; // let these pass through to network always
  }
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request).catch(() => caches.match("./index.html")))
  );
});

// Push notification support
self.addEventListener("push", e => {
  const data = e.data?.json() || { title: "StockIN Alert", body: "Price movement detected!" };
  e.waitUntil(self.registration.showNotification(data.title, {
    body: data.body,
    icon: "./icon-192.png",
    badge: "./icon-192.png",
    vibrate: [200, 100, 200],
    tag: "stock-alert",
    requireInteraction: true
  }));
});
