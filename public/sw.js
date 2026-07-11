/* WealthConnect service worker — minimal app-shell cache for installability
 * and low-bandwidth resilience. Network-first for pages, cache-first for static
 * assets, offline fallback to the shell. Kept intentionally small. */
const CACHE = "wc-shell-v2";
const SHELL = ["/", "/assess", "/privacy", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .catch(() => undefined),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
      ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Never cache API responses or the dynamic OG image.
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/og/")) return;
  // Let the browser stream videos directly — cached responses break Range
  // requests (video seeking) and the advert is far too big for the shell cache.
  if (url.pathname.endsWith(".mp4")) return;

  if (req.mode === "navigate") {
    // Network-first: fresh pages when online, shell when offline.
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => undefined);
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match("/"))),
    );
    return;
  }

  // Cache-first for static assets.
  event.respondWith(caches.match(req).then((r) => r || fetch(req)));
});
