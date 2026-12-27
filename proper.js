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
/* Una línia discreta: cap de setmana, de divendres a la tarda a diumenge al vespre; després, la frase del dilluns */
const DITS = { 5: ['Ja és cap de setmana.', 'Per avui, prou.', 'Cap de setmana a tocar.'], 6: ['Dissabte, sense pressa.', 'Bon dissabte.', 'Avui, primer el mar.'], 7: ['Diumenge, que duri.', 'Diumenge lent.', 'Avui, poca cosa i bona companyia.'] };
function dit(d = new Date()) {
  const w = d.getDay() || 7, h = d.getHours(), dilluns1 = w === 1 || (w === 7 && h >= 20), l = dilluns1 ? R['cfg/frases'] || [] : w > 5 || (w === 5 && h >= 15) ? DITS[w] : [];
  const setmana = Math.floor((num(hoy) + 3 + (w === 7 && dilluns1 ? 1 : 0)) / 7);
  return [l.length ? l[setmana % l.length] : '', !dilluns1 && l.length > 0];
}
const ajFrases = () => `<section class="sec"><h2>Frases dels dilluns</h2><p class="mut" style="margin:6px 0 10px">Una per línia. Cada dilluns en surt una a la pàgina d'inici.</p><textarea id="n-fr" aria-label="Frases dels dilluns, una per línia">${esc((R['cfg/frases'] || []).join('\n'))}</textarea><p style="margin-top:8px"><button class="b" data-a="frases">Desar les frases</button></p></section>`;
A.frases = () => { const v = $('#n-fr').value.split('\n').map(s => s.trim()).filter(Boolean); net(); desa([{ op: 'set', id: 'cfg/frases', v }]); toast('Frases desades'); };
function recordatori(vol) {
  const { out } = proxims(vol), n = out[0].length + out[1].length;
  const sense = items().filter(i => !i.data && i.cat !== 'entreno' && vol(i) && !esFet(i)).length;
  const bloc = (l, t) => l.length ? `<div><h3>${t}</h3>${l.map(([i, q]) => fila(i, [q, i.cat !== 'cita' && i.cat !== 'pendent' ? CATS[i.cat] : ''].filter(Boolean).join(' · '))).join('')}</div>` : '';
  const x = dit();
  return `<section class="prox${x[1] ? ' festa' : ''}"><h2>Pròximes 24 hores</h2>${x[0] ? `<p class="dit">${esc(x[0])}</p>` : ''}${n ? `<div class="cols">${bloc(out[0], 'Avui')}${bloc(out[1], 'Demà')}</div>` : '<p class="mut">Cap cita ni pendent. Tot tranquil.</p>'}${sense ? `<button class="sd" data-a="ves" data-v="pendents">${sense === 1 ? '1 pendent sense data' : sense + ' pendents sense data'}</button>` : ''}</section>`;
}
function jaFet(vol) {
  const { fet } = proxims(vol);
  return fet.length ? `<section class="sec"><h2>Avui, ja fet</h2>${fet.map(i => fila(i, i.cat !== 'cita' && i.cat !== 'pendent' ? CATS[i.cat] : '')).join('')}</section>` : '';
}
/* El "d'aquí a…" es posa al dia sol */
setInterval(() => { if (carregat && vista === 'avui' && !document.hidden && !D_.open) pinta(); }, 60000);
