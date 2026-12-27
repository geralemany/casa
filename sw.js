/* Guarda la pàgina per poder-la obrir de seguida i sense cobertura. Les dades no passen mai per aquí. */
const C = 'plan', meu = u => u.startsWith(registration.scope) || /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u);
/* Els fitxers amb ?v=N i les lletres no canvien mai: si ja hi són, no cal esperar la xarxa */
const fix = u => /\?v=\d+$/.test(u) || u.startsWith('https://fonts.');
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('message', e => e.waitUntil((async () => {
  if (!e.source || !e.source.url.startsWith(registration.scope) || !Array.isArray(e.data)) return;
  const c = await caches.open(C), calen = new Set(e.data.filter(meu));
  await Promise.allSettled([...calen].map(async u => { if (!await c.match(u)) { const r = await fetch(u, { mode: u.startsWith(registration.scope) ? 'same-origin' : 'no-cors' }); if (r.ok || r.type === 'opaque') await c.put(u, r); } }));
  for (const q of await c.keys()) if (q.url.startsWith(registration.scope) && !calen.has(q.url)) await c.delete(q);
})().catch(() => {})));
addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET' || !meu(q.url)) return;
  const k = q.mode === 'navigate' ? registration.scope : q.url;
  e.respondWith((async () => {
    const c = await caches.open(C), desat = await c.match(k);
    if (desat && fix(k)) return desat;
    const xarxa = fetch(q).then(r => { if (r.ok) c.put(k, r.clone()).catch(() => {}); return r; });
    if (!desat) return xarxa;
    return Promise.race([xarxa.catch(() => desat), new Promise(f => setTimeout(() => f(desat), 1200))]);
  })());
});
