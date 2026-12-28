// Hart am Wind ohne Netz: erst das Netz fragen, sonst die Kopie vom Gerät. Gilt nur für hart-am-wind.html
const C = "hart-1";
self.addEventListener("install", () => self.skipWaiting()); self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => { const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin || !/hart-am-wind|\/welten\//.test(u.pathname)) return; e.respondWith(fetch(e.request).then(r => { if (r.ok && r.status === 200) { const k = r.clone(); caches.open(C).then(c => c.put(u.pathname, k)).catch(() => {}); } return r; }).catch(() => caches.match(u.pathname, { ignoreSearch: true }).then(r => r || Response.error()))); });
