// Palma Motel : garde l'appli ouvrable hors ligne (réseau d'abord, copie locale sinon).
const CACHE = "palma-app-v1";
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["./", "./index.html"]))); });
self.addEventListener("activate", (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || !r.url.startsWith(self.location.origin)) return;
  e.respondWith(fetch(r).then((rep) => { const copie = rep.clone(); caches.open(CACHE).then((c) => c.put(r, copie)); return rep; }).catch(() => caches.match(r).then((m) => m || caches.match("./index.html"))));
});
