/* ---- Entrenaments: què fa cadascú cada dia i el recap del mes ----
   Un registre per sessió: entr/<dia>/<id> → { q: qui, t: tipus, min: minuts, m: metres } */
const ESP = { p: 'Nedar en piscina', m: 'Nedar al mar', c: 'Córrer', i: 'Ioga', f: 'Força', l: 'Pilates' };
let mesE = avui().slice(0, 7), quiE = jo;
const mesMes = (m, n) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5) - 1 + n, 1)).toISOString().slice(0, 7);
const nomMes = m => MESOS[+m.slice(5) - 1].replace(/^d(e |')/, '');
const alMes = m => (/^[ao]/.test(nomMes(m)) ? "a l'" : 'al ') + nomMes(m);
const entr = (dia, q) => Object.keys(R).filter(k => k.startsWith('entr/' + dia) && (!q || R[k].q === q)).sort().map(k => ({ id: k, D: k.slice(5, 15), ...R[k] }));
const temps = n => n < 60 ? n + ' min' : Math.floor(n / 60) + ' h' + (n % 60 ? ' ' + n % 60 + ' min' : '');
const km = n => (n / 1000).toLocaleString('ca', { maximumFractionDigits: 1 }) + ' km';
const suma = (l, c) => l.reduce((s, e) => s + (e[c] || 0), 0);
const detall = l => [suma(l, 'min') ? temps(suma(l, 'min')) : '', suma(l, 'm') ? km(suma(l, 'm')) : ''].filter(Boolean).join(' · ');
const quants = (n, u, p) => n + ' ' + (n === 1 ? u : p);

/* Un toc apunta la sessió d'avui; un segon toc l'obre per posar-hi temps i distància */
const botonsE = q => `<div class="esp">${Object.keys(ESP).map(t => { const l = entr(hoy, q).filter(e => e.t === t); return `<button data-a="elog" data-t="${t}" data-q="${q}" aria-pressed="${!!l.length}"><b>${ESP[t]}</b>${l.length ? `<small>${detall(l) || 'Fet'}</small>` : ''}</button>`; }).join('')}</div>`;
function entrAvui() {
  const p = mesMes(hoy.slice(0, 7), -1), l = entr(p, jo);
  return `<section class="sec"><h2>Què has entrenat avui?</h2>${botonsE(jo)}${+hoy.slice(8) <= 7 && l.length ? `<button class="b recap" data-a="erecap" data-m="${p}">Recap ${MESOS[+p.slice(5) - 1]}: ${quants(l.length, 'entrenament', 'entrenaments')}</button>` : ''}</section>`;
}
/* A la setmana: el que s'ha fet sense estar planificat */
const entrDia = D => entr(D).filter(e => !R['item/' + e.id.slice(16)]).map(e => `<button class="e" data-a="eobre" data-id="${esc(e.id)}">${ESP[e.t]} ${quiTag(e.q)}${detall([e]) ? `<br><span class="mut">${detall([e])}</span>` : ''}</button>`).join('');

V.entrenos = () => {
  const ara = hoy.slice(0, 7), l = entr(mesE, quiE), ant = entr(mesMes(mesE, -1), quiE), dies = new Set(l.map(e => e.D));
  const n = new Date(Date.UTC(+mesE.slice(0, 4), +mesE.slice(5), 0)).getUTCDate();
  const ds = Array.from({ length: n }, (_, i) => mesE + '-' + String(i + 1).padStart(2, '0'));
  const tip = Object.keys(ESP).map(t => [t, l.filter(e => e.t === t)]).filter(x => x[1].length).sort((a, b) => b[1].length - a[1].length);
  const max = tip.length ? tip[0][1].length : 1, nedat = suma(l.filter(e => e.t !== 'c'), 'm'), corregut = suma(l.filter(e => e.t === 'c'), 'm'), min = suma(l, 'min');
  const xifres = [[l.length, l.length === 1 ? 'entrenament' : 'entrenaments'], [dies.size, dies.size === 1 ? 'dia actiu' : 'dies actius'], min && [temps(min), 'en total'], nedat && [km(nedat), 'nedant'], corregut && [km(corregut), 'corrent']].filter(Boolean);
  return cap('Entrenaments', '', `<div class="row"><button class="b" data-a="emes" data-n="-1" aria-label="Mes anterior">Anterior</button><button class="b" data-a="emes" data-n="0">Aquest mes</button><button class="b" data-a="emes" data-n="1" aria-label="Mes següent"${mesE >= ara ? ' disabled' : ''}>Següent</button></div>`) +
    `<div class="chips">${[jo, jo === 'M' ? 'G' : 'M'].map(q => `<button data-a="equi" data-q="${q}" aria-pressed="${quiE === q}">${esc(nom(q))}</button>`).join('')}</div>
    <div class="avui"><div>${mesE === ara ? `<section class="sec"><h2>${quiE === jo ? 'Què has fet avui?' : 'Què ha fet avui?'}</h2>${botonsE(quiE)}</section>` : ''}
    <section class="sec"><h2>${maj(nomMes(mesE))} ${mesE.slice(0, 4)}</h2><p class="mut">Toca un dia per apuntar-hi una sessió.</p><div class="punts">${[1, 2, 3, 4, 5, 6, 7].map(d => `<span>${DC[d]}</span>`).join('')}${ds.map((D, i) => `<button data-a="edia" data-d="${D}" class="${dies.has(D) ? 'on' : ''}${D === hoy ? ' hui' : ''}"${i ? '' : ` style="grid-column:${dow(D)}"`}${D > hoy ? ' disabled' : ''} aria-label="${dm(D)}${dies.has(D) ? ', ' + quants(entr(D, quiE).length, 'entrenament', 'entrenaments') : ''}">${i + 1}</button>`).join('')}</div></section></div>
    <div><section class="sec"><h2>Recap ${MESOS[+mesE.slice(5) - 1]}</h2>${l.length ? `<dl class="xif">${xifres.map(x => `<div><dt>${x[1]}</dt><dd>${x[0]}</dd></div>`).join('')}</dl>
      ${tip.map(([t, s]) => `<div class="tb"><b>${ESP[t]}</b><span>${s.length}</span><i style="width:${Math.round(s.length / max * 100)}%"></i>${detall(s) ? `<small>${detall(s)}</small>` : ''}</div>`).join('')}
      ${ant.length ? `<p class="mut" style="margin-top:14px">${maj(alMes(mesMes(mesE, -1)))}: ${quants(ant.length, 'entrenament', 'entrenaments')}${detall(ant) ? ', ' + detall(ant) : ''}.</p>` : ''}` : '<p class="mut">Encara no hi ha res apuntat aquest mes.</p>'}</section>
    ${l.length ? `<section class="sec"><h2>Sessions</h2>${l.reverse().map(e => `<div class="it no"><button class="tx" data-a="eobre" data-id="${esc(e.id)}"><span>${ESP[e.t]}</span><small>${[maj(DIES[dow(e.D)]) + ' ' + Number(e.D.slice(8)), detall([e])].filter(Boolean).join(' · ')}</small></button></div>`).join('')}</section>` : ''}</div></div>`;
};

function fEntr(id, v) {
  const metres = t => t === 'p' || t === 'm', D = id ? id.slice(5, 15) : v.D;
  obre(`<h2>${id ? 'Editar la sessió' : 'Apuntar una sessió'}</h2><label>Què?</label>${ops('t', Object.entries(ESP), v.t || '')}<label>Qui?</label>${ops('q', [['M', nom('M')], ['G', nom('G')]], v.q)}
    <label for="ed">Dia</label><input id="ed" name="d" type="date" required max="${hoy}" value="${D}"><div class="g2"><div><label for="em">Minuts (opcional)</label><input id="em" name="min" type="number" min="1" max="1440" inputmode="numeric" value="${v.min || ''}"></div><div id="edi"><label for="ek" id="el"></label><input id="ek" name="m" inputmode="decimal" autocomplete="off" value="${v.m ? metres(v.t) ? v.m : String(v.m / 1000).replace('.', ',') : ''}"></div></div>${peu(id ? `<button type="button" class="b x" data-a="edel" data-id="${esc(id)}">Esborrar</button>` : '')}`, f => {
    const t = f.get('t'), d = f.get('d'), s = f.get('m').trim();
    if (!t) return err('Tria què has fet.');
    if (d > hoy) return err('Aquest dia encara no ha arribat.');
    const o = { q: f.get('q'), t };
    if (+f.get('min')) o.min = +f.get('min');
    if (s && 'pmc'.includes(t)) {
      /* Piscina i mar en metres (2.500 o 2500; si és molt petit, són km); córrer en km */
      const x = parseFloat(metres(t) ? s.replace(/[.\s](?=\d{3}\b)/g, '').replace(',', '.') : s.replace(',', '.'));
      if (!(x > 0)) return err('No entenc la distància.');
      o.m = Math.round(metres(t) && x >= 25 ? x : x * 1000);
      if (o.m > 300000) return err('Revisa la distància.');
    }
    const nou = id && id.slice(5, 15) === d ? id : 'entr/' + d + '/' + uid();
    tanca(); desa([...(id && nou !== id ? [{ op: 'del', id }] : []), { op: 'set', id: nou, v: o }]);
  });
  const veu = () => { const t = new FormData($('#dlg form')).get('t'); $('#edi').hidden = !t || !'pmc'.includes(t); $('#el').textContent = metres(t) ? 'Metres (opcional)' : 'Quilòmetres (opcional)'; };
  $('#dlg form').addEventListener('input', veu); veu();
}

/* Un entrenament planificat que es marca com a fet també compta al recap */
const PISTES = [['l', /pilates/i], ['i', /ioga|yoga/i], ['f', /for[cç]a|fuerza|gimn|gym|be strong|peses/i], ['c', /c[oó]rrer|c[oó]rre|running/i], ['m', /\bmar\b|obertes|abiertas/i], ['p', /ned|nata|piscina|swim/i]];
function lligat(i, D, fet) {
  const t = i.cat === 'entreno' && (PISTES.find(p => p[1].test(i.titol)) || [])[0], id = 'entr/' + (D || i.data) + '/' + i.id;
  if (!t) return [];
  return fet ? [{ op: 'set', id, v: { q: i.qui === 'M' || i.qui === 'G' ? i.qui : jo, t } }] : R[id] ? [{ op: 'del', id }] : [];
}

Object.assign(A, {
  elog: d => {
    const l = entr(hoy, d.q).filter(e => e.t === d.t);
    if (l.length) return fEntr(l[l.length - 1].id, l[l.length - 1]);
    const id = 'entr/' + hoy + '/' + uid();
    desa([{ op: 'set', id, v: { q: d.q, t: d.t } }]); toast('Apuntat: ' + ESP[d.t], 'Afegir temps', () => R[id] && fEntr(id, R[id]));
  },
  eobre: d => { if (R[d.id]) fEntr(d.id, R[d.id]); },
  edia: d => fEntr(null, { D: d.d, q: quiE }),
  edel: d => { const t = ESP[R[d.id].t]; tanca(); desa([{ op: 'del', id: d.id }], 'Esborrat: ' + t); },
  emes: d => { mesE = +d.n ? mesMes(mesE, +d.n) : hoy.slice(0, 7); pinta(); },
  equi: d => { quiE = d.q; pinta(); },
  erecap: d => { mesE = d.m; quiE = jo; A.ves({ v: 'entrenos' }); }
});
