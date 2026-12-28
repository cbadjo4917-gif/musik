// Hart am Wind ohne Netz: erst das Netz fragen, sonst die Kopie vom Gerät. Bei hängendem Netz nach vier Sekunden die Kopie. Gilt nur für hart-am-wind.html
const C = "hart-1";
self.addEventListener("install", () => self.skipWaiting()); self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
const kopie = u => caches.match(u.pathname, { ignoreSearch: true });
self.addEventListener("fetch", e => { const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin || !/hart-am-wind|\/welten\//.test(u.pathname)) return;
  const netz = fetch(e.request).then(r => { if (r.ok && r.status === 200) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(u.pathname, k)).catch(() => {})); } return r; });
  e.respondWith((async () => { if (self.navigator.onLine === false) { const k = await kopie(u); if (k) { netz.catch(() => {}); return k; } } const spaet = new Promise(ok => setTimeout(async () => { const k = await kopie(u); if (k) ok(k); }, 4000)); try { return await Promise.race([netz, spaet]); } catch (x) { return (await kopie(u)) || Response.error(); } })()); });
