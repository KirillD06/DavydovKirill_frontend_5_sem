const prefix = `soil-pages:${self.registration.scope}:`;
const cacheName = prefix + VERSION;
const scope = self.registration.scope;
const cachedFiles = new Set(FILES.map((path) => new URL(path, scope).href));

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((names) => Promise.all(
    names.filter((name) => name.startsWith(prefix) && name !== cacheName).map((name) => caches.delete(name)),
  )).then(() => self.clients.claim()));
});

async function cachedResponse(request, url) {
  const cache = await caches.open(cacheName);
  const response = await cache.match(url);
  if (!response) return fetch(request);

  const range = request.headers.get("range");
  if (!range) return response;
  const singleRange = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!singleRange || (!singleRange[1] && !singleRange[2])) return fetch(request);
  const body = await response.arrayBuffer();
  const start = singleRange[1] ? Number(singleRange[1]) : Math.max(0, body.byteLength - Number(singleRange[2]));
  const end = singleRange[1] && singleRange[2]
    ? Math.min(Number(singleRange[2]), body.byteLength - 1)
    : body.byteLength - 1;
  if (start >= body.byteLength || end < start) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${body.byteLength}` } });
  }
  return new Response(body.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": response.headers.get("content-type") || "video/mp4",
      "Content-Range": `bytes ${start}-${end}/${body.byteLength}`,
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes",
    },
  });
}

async function appPage(request) {
  try {
    const response = await fetch(request, { cache: "no-cache" });
    if (response.ok) return response;
  } catch {
    // The precached page is available when the network is down.
  }
  return cachedResponse(request, new URL("index.html", scope).href);
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (request.mode === "navigate" && url.origin + url.pathname === scope) {
    event.respondWith(appPage(request));
  } else if (cachedFiles.has(url.href)) {
    event.respondWith(cachedResponse(request, url.href));
  }
});
