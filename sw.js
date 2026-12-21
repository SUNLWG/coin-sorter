/* Lets the site open with no internet. The newest page always wins when online. */
const C = "coins-4";
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.add("./")).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  const keep = (key, res) => { if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(C).then(c => c.put(key, copy)).catch(() => {})); } return res; };
  if (r.mode === "navigate") { e.respondWith(fetch(r).then(x => (x.headers.get("content-type")||"").includes("text/html") ? keep("./", x) : x).catch(async () => await caches.match("./") || Response.error())); return; }
  if (/\/photos\/[\w-]+\.jpg$|\/icon(-192|-512|-maskable)?\.png$|\/manifest\.webmanifest$/.test(u.pathname)) {
    e.respondWith(caches.match(u.pathname).then(hit => { const net = fetch(r).then(x => keep(u.pathname, x)); if (hit) { e.waitUntil(net.catch(() => {})); return hit; } return net; }));
  }
});
