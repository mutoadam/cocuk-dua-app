const V = "cd-v8";
const SHELL = ["./", "index.html", "style.css", "app.js", "data.js", "adab.js", "quran.js", "art.js", "scenes.js", "scenes2.js", "extras.js", "blocks.js", "ilahi.js", "manifest.json", "icon-192.png", "icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V && k !== "hafiz" && k !== "fonts").map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname.includes("fonts.g")) {
    // Yazı tipleri: önbellekten, yoksa ağdan
    e.respondWith(caches.open("fonts").then(async (c) => (await c.match(req)) || fetch(req).then((r) => { c.put(req, r.clone()); return r; })));
    return;
  }
  if (url.origin === location.origin) {
    // Uygulama dosyaları: önce önbellek, arkada güncelle
    e.respondWith(caches.open(V).then(async (c) => {
      const hit = await c.match(req, { ignoreSearch: true });
      const net = fetch(req).then((r) => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
  }
});
