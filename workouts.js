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

/* Primer es planifica i després es valida: un pla és un item 'entreno'; en marcar-lo com a fet s'apunta la sessió */
const perA = q => i => !i.qui || i.qui === q || i.qui === 'T' || i.qui === 'F';
const deQui = e => e.id.slice(16).replace(/-[MG]$/, '');
const plans = (D, q) => delDia(D, 'entreno').filter(perA(q)).map(i => ({ ...i, fet: esFet(i, D), e: R['entr/' + D + '/' + i.id] }));
const solts = (D, q) => entr(D, q).filter(e => !R['item/' + deQui(e)]);
const nomDia = D => D === hoy ? 'Avui' : D === mes(hoy, -1) ? 'Ahir' : maj(DIES[dow(D)]) + ' ' + Number(D.slice(8));

function perValidar() {
  const l = [-1, -2, -3].flatMap(n => plans(mes(hoy, n), jo)).filter(i => !i.fet);
  return l.length ? `<section class="sec"><h2>Ho vas acabar fent?</h2>${l.map(i => `<div class="it no va"><span class="tx" style="display:block"><span>${esc(i.titol)}</span><small>${nomDia(i.D)}</small></span><span class="row"><button class="b" data-a="fet" data-id="${esc(i.id)}" data-d="${i.D}" aria-label="Sí, ${esc(i.titol)}">Sí</button><button class="b" data-a="eno" data-id="${esc(i.id)}" data-d="${i.D}" aria-label="No, ${esc(i.titol)}">No</button></span></div>`).join('')}</section>` : '';
}
function entrAvui() {
  const p = mesMes(hoy.slice(0, 7), -1), l = entr(p, jo), res = !plans(hoy, jo).length && !entr(hoy, jo).length;
  return perValidar() + (res ? `<section class="sec"><h2>Què vols entrenar avui?</h2><div class="esp">${Object.keys(ESP).map(t => `<button data-a="elog" data-t="${t}"><b>${ESP[t]}</b></button>`).join('')}</div></section>` : '') +
    (+hoy.slice(8) <= 7 && l.length ? `<p class="sec"><button class="b" data-a="erecap" data-m="${p}">Recap ${MESOS[+p.slice(5) - 1]}: ${quants(l.length, 'workout', 'workouts')}</button></p>` : '');
}
/* A la setmana: el que s'ha fet sense estar planificat */
const entrDia = D => entr(D).filter(e => !R['item/' + deQui(e)]).map(e => `<button class="e" data-a="eobre" data-id="${esc(e.id)}">${ESP[e.t]} ${quiTag(e.q)}${detall([e]) ? `<br><span class="mut">${detall([e])}</span>` : ''}</button>`).join('');

/* Setmana per persona: les cites i els workouts de cadascú, i a part el que és de tots dos */
function agenda(ds) {
  const un = (i, q) => { const w = i.cat === 'entreno', f = w && esFet(i, i.D), e = f && R['entr/' + i.D + '/' + i.id]; return `<button class="e${w ? ' wo' : ''}" data-a="${i.g ? 'cita' : 'item'}" data-id="${esc(i.id)}" data-d="${i.D}" data-h="${esc(i.hora || '')}">${i.hora ? `<time>${esc(i.hora)}</time> ` : ''}${esc(i.titol)}${q ? '' : ' ' + quiTag(i.qui)}${f ? `<small>${['Fet', e && detall([e])].filter(Boolean).join(' · ')}</small>` : ''}</button>`; };
  const cel = (D, q, r) => {
    const l = delDia(D).filter(i => (i.cat === 'cita' || i.cat === 'entreno') && (q ? i.qui === q : i.qui !== 'M' && i.qui !== 'G'));
    const h = l.map(i => un(i, q)).join('') + (q ? solts(D, q).map(e => `<button class="e wo" data-a="eobre" data-id="${esc(e.id)}">${ESP[e.t]}<small>${['Fet', detall([e])].filter(Boolean).join(' · ')}</small></button>`).join('') : '');
    return `<div class="c r${r}${h ? '' : ' buit'}">${q ? `<span class="q ${q}">${esc(nom(q))}</span>` : ''}${h}<button class="mes1" data-a="nou" data-c="cita" data-d="${D}" data-q="${q || 'T'}" aria-label="Afegir a ${esc(nom(q || 'T'))}, ${DIES[dow(D)]}">+</button></div>`;
  };
  return `<div class="ag"><b class="l r2 q M">${esc(nom('M'))}</b><b class="l r3 q G">${esc(nom('G'))}</b><b class="l r4">Tots dos</b>${ds.map((D, n) => `<section class="ad${D === hoy ? ' hui' : ''}" id="d${D}" style="--c:${n + 2}"><h2>${maj(DIES[dow(D)])} ${Number(D.slice(8))}</h2>${cel(D, 'M', 2)}${cel(D, 'G', 3)}${cel(D, '', 4)}</section>`).join('')}</div>`;
}

V.entrenos = () => {
  const ara = hoy.slice(0, 7), l = entr(mesE, quiE), ant = entr(mesMes(mesE, -1), quiE), dies = new Set(l.map(e => e.D));
  const n = new Date(Date.UTC(+mesE.slice(0, 4), +mesE.slice(5), 0)).getUTCDate();
  const ds = Array.from({ length: n }, (_, i) => mesE + '-' + String(i + 1).padStart(2, '0')), prev = new Set(ds.filter(D => D >= hoy && !dies.has(D) && plans(D, quiE).length));
  const tip = Object.keys(ESP).map(t => [t, l.filter(e => e.t === t)]).filter(x => x[1].length).sort((a, b) => b[1].length - a[1].length);
  const max = tip.length ? tip[0][1].length : 1, nedat = suma(l.filter(e => e.t !== 'c'), 'm'), corregut = suma(l.filter(e => e.t === 'c'), 'm'), min = suma(l, 'min');
  const xifres = [[l.length, l.length === 1 ? 'workout' : 'workouts'], min && [temps(min), 'en total'], nedat && [km(nedat), 'nedant'], corregut && [km(corregut), 'corrent']].filter(Boolean);
  const set = [0, 1, 2, 3, 4, 5, 6].map(k => { const D = mes(dl, k); return { D, p: plans(D, quiE), s: solts(D, quiE) }; });
  const tots = set.reduce((a, x) => a + x.p.length + x.s.length, 0), fets = set.reduce((a, x) => a + x.p.filter(i => i.fet).length + x.s.length, 0);
  const ses = (id, D, t, sub, fet, a) => `<div class="it">${D > hoy && !fet ? '<span class="ck fut"></span>' : `<button class="ck" role="checkbox" aria-checked="${fet}" aria-label="Fet: ${esc(t)}" data-a="${a === 'item' ? 'fet' : a}" data-id="${esc(id)}" data-d="${D}"></button>`}<button class="tx" data-a="${a}" data-id="${esc(id)}" data-d="${D}"><span>${esc(t)}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</button></div>`;
  return cap('Workouts', setm(dl), `<div class="row"><button class="b" data-a="set" data-n="-7" aria-label="Setmana anterior">Anterior</button><button class="b" data-a="set" data-n="0">Aquesta</button><button class="b" data-a="set" data-n="7" aria-label="Setmana següent">Següent</button></div>`) +
    `<div class="chips">${[jo, jo === 'M' ? 'G' : 'M'].map(q => `<button data-a="equi" data-q="${q}" aria-pressed="${quiE === q}">${esc(nom(q))}</button>`).join('')}</div>
    <div class="avui"><div><section class="sec"><h2>${dl < dilluns(hoy) ? 'Com va anar la setmana' : quiE === jo ? 'Què vols fer?' : 'Què vol fer ' + esc(nom(quiE)) + '?'}</h2><p class="mut">${tots ? `${fets} de ${tots} ${tots === 1 ? 'fet' : 'fets'}.` : 'Encara no hi ha res planificat.'}</p>
      <div class="sw">${set.map(x => `<div class="${x.D === hoy ? 'hui' : ''}"><b>${maj(DIES[dow(x.D)])} ${Number(x.D.slice(8))}</b><div>${x.p.map(i => ses(i.id, x.D, i.titol, [i.hora, i.rep ? 'Cada setmana' : '', i.e ? detall([i.e]) : ''].filter(Boolean).join(' · '), i.fet, 'item')).join('')}${x.s.map(e => ses(e.id, x.D, ESP[e.t], detall([e]), true, 'eobre')).join('')}</div><button class="mesd" data-a="edia" data-d="${x.D}" aria-label="${x.D < hoy ? 'Apuntar' : 'Planificar'}, ${DIES[dow(x.D)]} ${Number(x.D.slice(8))}">+</button></div>`).join('')}</div></section></div>
    <div><section class="sec"><div class="row"><h2 class="sp">Recap ${MESOS[+mesE.slice(5) - 1]}</h2><button class="b" data-a="emes" data-n="-1" aria-label="Mes anterior">‹</button><button class="b" data-a="emes" data-n="1" aria-label="Mes següent"${mesE >= ara ? ' disabled' : ''}>›</button></div>
      ${l.length ? `<dl class="xif">${xifres.map(x => `<div><dt>${x[1]}</dt><dd>${x[0]}</dd></div>`).join('')}</dl>` : '<p class="mut">Encara no hi ha res fet aquest mes.</p>'}
      <div class="punts">${[1, 2, 3, 4, 5, 6, 7].map(d => `<span>${DC[d]}</span>`).join('')}${ds.map((D, i) => `<button data-a="edia" data-d="${D}" class="${dies.has(D) ? 'on' : prev.has(D) ? 'pv' : ''}${D === hoy ? ' hui' : ''}"${i ? '' : ` style="grid-column:${dow(D)}"`} aria-label="${dm(D)}${dies.has(D) ? ', ' + quants(entr(D, quiE).length, 'workout', 'workouts') : prev.has(D) ? ', previst' : ''}">${i + 1}</button>`).join('')}</div>
      <div style="margin-top:20px">${tip.map(([t, s]) => `<div class="tb"><b>${ESP[t]}</b><span>${s.length}</span><i style="width:${Math.round(s.length / max * 100)}%"></i>${detall(s) ? `<small>${detall(s)}</small>` : ''}</div>`).join('')}</div>
      ${ant.length ? `<p class="mut" style="margin-top:14px">${maj(alMes(mesMes(mesE, -1)))}: ${quants(ant.length, 'workout', 'workouts')}${detall(ant) ? ', ' + detall(ant) : ''}.</p>` : ''}</section>
    ${l.length ? `<section class="sec"><details><summary>Totes les sessions del mes</summary>${l.reverse().map(e => `<div class="it no"><button class="tx" data-a="eobre" data-id="${esc(e.id)}"><span>${ESP[e.t]}</span><small>${[maj(DIES[dow(e.D)]) + ' ' + Number(e.D.slice(8)), detall([e])].filter(Boolean).join(' · ')}</small></button></div>`).join('')}</details></section>` : ''}</div></div>`;
};

/* Piscina i mar en metres (2.500 o 2500; si és molt petit, són km); córrer en km. Torna 0 si no hi ha res i -1 si no s'entén */
const enMetres = t => t === 'p' || t === 'm';
function distancia(t, s) {
  if (!s || !'pmc'.includes(t)) return 0;
  const x = parseFloat(enMetres(t) ? s.replace(/[.\s](?=\d{3}\b)/g, '').replace(',', '.') : s.replace(',', '.')), m = Math.round(enMetres(t) && x >= 25 ? x : x * 1000);
  return x > 0 && m <= 300000 ? m : -1;
}
const campsE = v => `<div class="g2" id="efe"><div><label for="em">Minuts (opcional)</label><input id="em" name="min" type="number" min="1" max="1440" inputmode="numeric" value="${v.min || ''}"></div><div id="edi"><label for="ek" id="el"></label><input id="ek" name="m" inputmode="decimal" autocomplete="off" value="${v.m ? enMetres(v.t) ? v.m : String(v.m / 1000).replace('.', ',') : ''}"></div></div>`;
const veuE = () => { const t = new FormData($('#dlg form')).get('t'); $('#edi').hidden = !t || !'pmc'.includes(t); $('#el').textContent = enMetres(t) ? 'Metres (opcional)' : 'Quilòmetres (opcional)'; };

/* Una sessió nova: un dia que ha de venir es planifica, un de passat s'apunta com a fet, i avui es pot triar */
function fSes(D, q) {
  obre(`<h2 id="eh"></h2><label>Què?</label>${ops('t', Object.entries(ESP), '')}<label>Qui?</label>${ops('q', [['M', nom('M')], ['G', nom('G')]], [q], 'checkbox')}
    <label for="ed">Dia</label><input id="ed" name="d" type="date" required value="${D}"><div id="ees" style="margin-top:12px">${ops('s', [['pla', 'El vull fer'], ['fet', "Ja l'he fet"]], 'pla')}</div>
    <div id="epl"><label for="eo">Hora (opcional)</label><input id="eo" name="hora" type="time"><label class="chk"><input type="checkbox" name="rep">Repetir cada setmana</label></div>${campsE({})}${peu()}`, f => {
    const t = f.get('t'), d = f.get('d'), qs = f.getAll('q');
    if (!t) return err('Tria què vols fer.');
    if (!qs.length) return err('Tria qui ho fa.');
    if (estat1(f) === 'pla') {
      const l = qs.map(x => ({ op: 'set', id: 'item/' + uid(), v: { cat: 'entreno', titol: ESP[t], qui: x, data: d, hora: f.get('hora') || '', ...(f.get('rep') ? { rep: { f: 's', n: 1, dies: [dow(d)] } } : {}) } }));
      tanca(); return desa(l, 'Planificat: ' + ESP[t]);
    }
    const m = distancia(t, f.get('m').trim()); if (m < 0) return err('Revisa la distància.');
    const o = { t }; if (+f.get('min')) o.min = +f.get('min'); if (m) o.m = m;
    tanca(); desa(qs.map(x => ({ op: 'set', id: 'entr/' + d + '/' + uid(), v: { q: x, ...o } })), 'Apuntat: ' + ESP[t]);
  });
  const estat1 = f => f.get('d') > hoy ? 'pla' : f.get('d') < hoy ? 'fet' : f.get('s');
  const veu = () => { const f = new FormData($('#dlg form')), p = estat1(f) === 'pla'; $('#ees').hidden = f.get('d') !== hoy; $('#epl').hidden = !p; $('#efe').hidden = p; $('#eh').textContent = p ? 'Planificar un workout' : 'Apuntar un workout'; veuE(); };
  $('#dlg form').addEventListener('input', veu); veu();
}

function fEntr(id, v) {
  const D = id.slice(5, 15);
  obre(`<h2>Editar la sessió</h2><label>Què?</label>${ops('t', Object.entries(ESP), v.t)}<label>Qui?</label>${ops('q', [['M', nom('M')], ['G', nom('G')]], v.q)}
    <label for="ed">Dia</label><input id="ed" name="d" type="date" required max="${hoy}" value="${D}">${campsE(v)}${peu(`<button type="button" class="b x" data-a="edel" data-id="${esc(id)}">Esborrar</button>`)}`, f => {
    const t = f.get('t'), d = f.get('d'), m = distancia(t, f.get('m').trim());
    if (d > hoy) return err('Aquest dia encara no ha arribat.');
    if (m < 0) return err('Revisa la distància.');
    const o = { q: f.get('q'), t }; if (+f.get('min')) o.min = +f.get('min'); if (m) o.m = m;
    const nou = D === d ? id : 'entr/' + d + '/' + uid();
    tanca(); desa([...(nou !== id ? [{ op: 'del', id }] : []), { op: 'set', id: nou, v: o }]);
  });
  $('#dlg form').addEventListener('input', veuE); veuE();
}

/* Un entrenament planificat que es marca com a fet també compta al recap */
const PISTES = [['l', /pilates/i], ['i', /ioga|yoga/i], ['f', /for[cç]a|fuerza|gimn|gym|be strong|peses/i], ['c', /c[oó]rrer|c[oó]rre|running/i], ['m', /\bmar\b|obertes|abiertas/i], ['p', /ned|nata|piscina|swim/i]];
function lligat(i, D, fet) {
  const t = i.cat === 'entreno' && (PISTES.find(p => p[1].test(i.titol)) || [])[0], id = 'entr/' + (D || i.data) + '/' + i.id;
  if (!t) return [];
  /* Un pla de tots dos s'apunta a tots dos */
  const l = i.qui === 'M' || i.qui === 'G' ? [[id, i.qui]] : i.qui === 'T' ? [[id, jo], [id + '-' + (jo === 'M' ? 'G' : 'M'), jo === 'M' ? 'G' : 'M']] : [[id, jo]];
  return l.flatMap(([k, q]) => fet ? [{ op: 'set', id: k, v: { q, t } }] : R[k] ? [{ op: 'del', id: k }] : []);
}

const fet0 = A.fet;
Object.assign(A, {
  elog: d => {
    const id = uid(); desa([{ op: 'set', id: 'item/' + id, v: { cat: 'entreno', titol: ESP[d.t], qui: jo, data: hoy, hora: '' } }]);
    toast('Previst per avui: ' + ESP[d.t], "Ja l'he fet", () => R['item/' + id] && A.fet({ id, d: hoy }));
  },
  /* En validar un workout es pot afegir el temps i la distància allà mateix */
  fet: d => {
    fet0(d); const i = R['item/' + d.id], id = 'entr/' + (d.d || i.data) + '/' + d.id;
    if (i.cat === 'entreno' && R[id] && esFet({ ...i, id: d.id }, d.d)) toast('Fet: ' + i.titol, 'Afegir temps', () => R[id] && fEntr(id, R[id]));
  },
  eno: d => { const v = R['item/' + d.id]; desa(v.rep ? [{ op: 'set', id: 'item/' + d.id, v: { ...v, exc: [...(v.exc || []), d.d] } }] : borra(d.id), 'Tret: ' + v.titol); },
  eobre: d => { if (R[d.id]) fEntr(d.id, R[d.id]); },
  edia: d => fSes(d.d, quiE),
  edel: d => { const t = ESP[R[d.id].t]; tanca(); desa([{ op: 'del', id: d.id }], 'Esborrat: ' + t); },
  emes: d => { mesE = +d.n ? mesMes(mesE, +d.n) : hoy.slice(0, 7); pinta(); },
  equi: d => { quiE = d.q; pinta(); },
  erecap: d => { mesE = d.m; quiE = jo; A.ves({ v: 'entrenos' }); }
});
