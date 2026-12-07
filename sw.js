/* offline cache for the app shell. bump cache_name when files change. */
const cache_name = "card-tracker-v4";
const shell_files = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];

self.addEventListener("install", function (ev) {
  ev.waitUntil(caches.open(cache_name).then(function (c) { return c.addAll(shell_files); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (ev) {
  ev.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== cache_name; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
/* network first so an updated page shows up; fall back to cache when offline */
self.addEventListener("fetch", function (ev) {
  if (ev.request.method !== "GET") return;
  ev.respondWith(
    fetch(ev.request, { cache: "no-store" }).then(function (res) {
      if (res && res.ok && new URL(ev.request.url).origin === self.location.origin) {
        const copy = res.clone();
        caches.open(cache_name).then(function (c) { c.put(ev.request, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(ev.request, { ignoreSearch: true }).then(function (hit) { return hit || caches.match("index.html"); });
    })
  );
});
