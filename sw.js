// Boyun DuruÅŸ ProgramÄ± - internetsiz Ã§alÄ±ÅŸma iÃ§in Ã¶nbellek
// Uygulama gÃ¼ncellendiÄŸinde VERSION deÄŸerini artÄ±r.
const VERSION = "boyun-v3";
const CDN = "https://cdn.jsdelivr.net/npm/three@0.160.0/";
const FILES = [
  "./", "./index.html", "./xbot.js", "./manifest.webmanifest",
  "./icon-180.png", "./icon-192.png", "./icon-512.png",
  CDN + "build/three.module.js",
  CDN + "examples/jsm/loaders/GLTFLoader.js",
  CDN + "examples/jsm/utils/BufferGeometryUtils.js",
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Sayfa: Ã¶nce internetten dene (gÃ¼ncel kalsÄ±n), yoksa Ã¶nbellekten.
// DiÄŸer dosyalar: Ã¶nce Ã¶nbellek, yoksa internetten alÄ±p sakla.
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (req.url.includes("/videolar/")) return; // videolar doÄŸrudan internetten
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(r => {
      const copy = r.clone(); caches.open(VERSION).then(c => c.put("./index.html", copy)); return r;
    }).catch(() => caches.match("./index.html")));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok && (req.url.startsWith(self.location.origin) || req.url.startsWith(CDN))) {
      const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy));
    }
    return r;
  })));
});
