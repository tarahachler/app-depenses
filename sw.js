// Garde l'app disponible sans réseau. Une mise à jour apparaît à la deuxième ouverture.
const C = "depenses-app-v1";
const FILES = ["./", "manifest.json", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  const ours = e.request.url.startsWith(self.registration.scope), font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== "GET" || !(ours || font)) return;
  e.respondWith(caches.open(C).then(async c => {
    const old = await c.match(e.request);
    const fresh = fetch(e.request, ours ? {cache: "no-cache"} : {}).then(r => { if (r.ok || r.type === "opaque") c.put(e.request, r.clone()); return r; });
    if (old) { e.waitUntil(fresh.catch(() => {})); return old; }
    return fresh;
  }));
});
