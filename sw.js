// Online: always the newest version. Offline or slow (over 3 s): the stored copy.
const CACHE = "tracer-suspension";
const FILES = ["./", "index.html", "style.css", "app.js", "logic.js", "data.js", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  const network = fetch(request.url, { cache: "no-cache" }).then(async (res) => {
    if (res.ok) await (await caches.open(CACHE)).put(request.url, res.clone());
    return res;
  });
  e.waitUntil(network.catch(() => {}));
  e.respondWith((async () => {
    const stored = await caches.match(request, { ignoreSearch: true });
    if (!stored) return network;
    const slow = new Promise((resolve) => setTimeout(resolve, 3000, stored));
    return Promise.race([network.then((r) => (r.ok ? r : stored)).catch(() => stored), slow]);
  })());
});
