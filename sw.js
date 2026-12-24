/* Работа без интернета: зашифрованные файлы не меняются, их берём из памяти; страницу сначала из сети. */
const C = 'eng-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method != 'GET' || u.origin != location.origin || !u.href.startsWith(self.registration.scope)) return;
  const put = r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(C).then(k => k.put(u.origin + u.pathname, c)).catch(() => {})); } return r; };
  const old = () => caches.open(C).then(k => k.match(u.origin + u.pathname));
  e.respondWith(u.pathname.includes('/b/') ? old().then(r => r || fetch(e.request).then(put)) : fetch(e.request, { cache: 'no-cache' }).then(put, async x => { const r = await old(); if (r) return r; throw x; }));
});
/* страница присылает список нужных файлов: лишние старые удаляем */
self.addEventListener('message', e => { if (Array.isArray(e.data)) e.waitUntil(caches.open(C).then(async k => { for (const r of await k.keys()) { const m = r.url.match(/\/(b\/[^/]+)$/); if (m && !e.data.includes(m[1])) await k.delete(r); } })); });
