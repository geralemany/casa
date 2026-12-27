/* Guarda la pàgina per poder-la obrir sense cobertura. Les dades no passen mai per aquí. */
const C = 'plan', meu = u => u.startsWith(registration.scope) || /^https:\/\/fonts\./.test(u);
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('message', e => e.waitUntil((async () => {
  const c = await caches.open(C), calen = new Set(e.data.filter(meu));
  await Promise.allSettled([...calen].map(async u => { if (!await c.match(u)) { const r = await fetch(u, { mode: u.startsWith(registration.scope) ? 'same-origin' : 'no-cors' }); if (r.ok || r.type === 'opaque') await c.put(u, r); } }));
  for (const q of await c.keys()) if (q.url.startsWith(registration.scope) && !calen.has(q.url)) await c.delete(q);
})().catch(() => {})));
addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET' || !meu(q.url)) return;
  const k = q.mode === 'navigate' ? registration.scope : q.url;
  const xarxa = fetch(q).then(r => { if (r.ok) { const x = r.clone(); caches.open(C).then(c => c.put(k, x)).catch(() => {}); } return r; });
  e.respondWith((async () => {
    xarxa.catch(() => {});
    const desat = await (await caches.open(C)).match(k);
    if (!desat) return xarxa;
    return Promise.race([xarxa.catch(() => desat), new Promise(f => setTimeout(() => f(desat), 3000))]);
  })());
});
