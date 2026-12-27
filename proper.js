/* ---- Recordatori d'inici: cites i pendents de les pròximes 24 hores ---- */
const minuts = h => h.slice(0, 2) * 60 + +h.slice(3);
const dAqui = m => m < 1 ? 'Ara' : m < 60 ? 'D\'aquí a ' + m + ' min' : 'D\'aquí a ' + Math.round(m / 60) + ' h';
const espera = i => i.g || i.cat === 'visita' || i.cat === 'cita';
function proxims(vol, d = new Date()) {
  const ara = d.getHours() * 60 + d.getMinutes(), dema = mes(hoy, 1), vist = new Set(), fet = [], out = [[], []];
  for (const i of delDia(hoy).filter(vol)) {
    const t = i.hora ? minuts(i.hora) - ara : 0, passat = i.hora && t + (i.durada || 60) <= 0;
    if (espera(i) ? passat : esFet(i, hoy)) { fet.push(i); continue; }
    vist.add(i.id);
    out[0].push([i, !i.hora ? '' : t > 0 ? dAqui(t) : espera(i) ? 'Ara' : 'Endarrerit']);
  }
  for (const i of delDia(dema).filter(vol)) {
    const t = i.hora ? minuts(i.hora) + 1440 - ara : 0;
    if (t > 1440 || (!i.hora && vist.has(i.id)) || (!espera(i) && esFet(i, dema))) continue;
    out[1].push([i, i.hora ? dAqui(t) : '']);
  }
  return { out, fet };
}
function recordatori(vol) {
  const { out } = proxims(vol), n = out[0].length + out[1].length;
  const sense = items().filter(i => !i.data && i.cat !== 'entreno' && vol(i) && !esFet(i)).length;
  const bloc = (l, t) => l.length ? `<div><h3>${t}</h3>${l.map(([i, q]) => fila(i, [q, i.cat !== 'cita' && i.cat !== 'pendent' ? CATS[i.cat] : ''].filter(Boolean).join(' · '))).join('')}</div>` : '';
  return `<section class="prox"><h2>Pròximes 24 hores</h2>${n ? `<div class="cols">${bloc(out[0], 'Avui')}${bloc(out[1], 'Demà')}</div>` : '<p class="mut">Cap cita ni pendent. Tot tranquil.</p>'}${sense ? `<button class="sd" data-a="ves" data-v="pendents">${sense === 1 ? '1 pendent sense data' : sense + ' pendents sense data'}</button>` : ''}</section>`;
}
function jaFet(vol) {
  const { fet } = proxims(vol);
  return fet.length ? `<section class="sec"><h2>Avui, ja fet</h2>${fet.map(i => fila(i, i.cat !== 'cita' && i.cat !== 'pendent' ? CATS[i.cat] : '')).join('')}</section>` : '';
}
/* El "d'aquí a…" es posa al dia sol */
setInterval(() => { if (carregat && vista === 'avui' && !document.hidden && !D_.open) pinta(); }, 60000);
