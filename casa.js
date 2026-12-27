/* ---- Punts de casa: què fa cadascú, el marcador de la setmana i com es compensa la diferència ----
   Un registre per feina, dia i persona: feina/<dia>/<qui>/<feina> → { t: nom, p: punts }
   La tria de cada setmana: cfg/duel-<dilluns> → { M, G, dif (M menys G), q: qui tria, tria: 'casa' | 'especies', premi } */
const vocal = n => /^[aeiouàèéíòóúh]/i.test(n), deN = n => (vocal(n) ? "de l'" : "d'en ") + n, aN = n => (vocal(n) ? "l'" : 'en ') + n;
const FEINES0 = () => { const d = deN(nom('A')), a = aN(nom('A')); return [
  ['Cuina', ['Fer el dinar', 6], ['Fer el sopar', 6], ["Netejar cuina i estris de l'esmorzar", 2], ['Netejar cuina i estris del dinar', 4], ['Netejar cuina i estris del sopar', 4], ['Buidar el rentaplats', 2], ['Parar i desparar taula', 1], ['Netejar la nevera', 5]],
  [nom('A'), ['Fer el porridge ' + d, 2], ['Vestir ' + a, 2], ['Preparar la bossa de la llar', 1], ['Portar ' + a + ' a la llar', 4], ['Recollir ' + a + ' de la llar', 4], ['Donar el sopar a ' + a, 4], ['Fer el banyito ' + d, 4], ['Fer dormir ' + a, 5], ['Llevar-se de nit per ' + a, 5], ['Endreçar les joguines ' + d, 2], ['Portar ' + a + ' al metge', 10]],
  ['Roba', ['Fer una rentadora', 2], ['Fer una rentadora ' + d, 2], ['Estendre la rentadora', 3], ['Estendre la rentadora ' + d, 3], ['Recollir la roba estesa', 1], ['Plegar la roba', 4], ["Guardar la roba a l'armari", 2], ['Planxar', 6], ['Canviar els llençols', 3]],
  ['Neteja i ordre', ["Passar l'aspirador", 4], ['Fregar', 4], ['Treure la pols', 4], ['Netejar el bany', 6], ['Netejar els vidres', 6], ['Endreçar en general', 3], ['Fer els llits', 1], ['Baixar les escombraries', 2], ["Posar bosses d'escombraries noves", 1], ['Regar les plantes', 1]],
  ['Compra i organització', ['Planificar la setmana', 4], ['Compra al Mercadona', 8], ["Compra a l'Ametller", 6], ['Compra al Frescuore', 5], ['Guardar la compra', 2], ['Encàrrecs de coses de casa', 6], ['Anar a la farmàcia', 3], ['Factures i paperassa', 4], ['Arreglar alguna cosa', 6]]
].flatMap(g => g.slice(1).map(x => [x[0], x[1], g[0]])); };
const PREMIS0 = [[5, 'Convidar a un gelat'], [15, 'Convidar a esmorzar'], [30, 'Convidar a dinar'], [50, 'Convidar a sopar'], [75, "Acompanyar a la botiga que triï l'altre, sense queixar-se"]];
const feines = () => R['cfg/feines'] || FEINES0(), premis = () => R['cfg/premis'] || PREMIS0;
const codi = t => pla(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'altra';
const contra = q => q === 'M' ? 'G' : 'M', pts = n => n + (n === 1 ? ' punt' : ' punts'), minus = s => s.charAt(0).toLowerCase() + s.slice(1);
const fetes = (D, q) => Object.keys(R).filter(k => k.startsWith('feina/' + D + '/' + q + '/')).map(k => ({ id: k, c: k.split('/')[3], ...R[k] }));
const punts1 = (D, q) => fetes(D, q).reduce((s, x) => s + x.p, 0);
const setm = W => 'Setmana de' + (/^(1|11) /.test(dm(W)) ? " l'" : 'l ') + dm(W);
const diesDe = W => [0, 1, 2, 3, 4, 5, 6].map(n => mes(W, n));
const duel = W => R['cfg/duel-' + W];
/* El que s'ha triat compensar a casa passa a la setmana següent com a avantatge de l'altre */
function marcador(W) {
  const s = q => diesDe(W).reduce((n, D) => n + punts1(D, q), 0), M = s('M'), G = s('G'), d = duel(mes(W, -7)), ve = d && d.tria === 'casa' ? d.dif : 0, dif = M + ve - G;
  return { M, G, ve, dif, n: Math.abs(dif), va: dif > 0 ? 'M' : dif < 0 ? 'G' : '' };
}
const premi = n => premis().filter(p => p[0] <= n).sort((a, b) => b[0] - a[0])[0];
const minim = () => Math.min(...premis().map(p => p[0]));
/* Només hi ha compensació si tots dos hi han apuntat alguna cosa o si ja es venia d'un deute */
function perTriar() {
  const W = mes(dilluns(hoy), -7), m = marcador(W);
  return !duel(W) && (m.M && m.G || m.ve) && premi(m.n) ? { W, ...m, q: contra(m.va) } : null;
}
function barra(m) {
  const a = m.M + Math.max(m.ve, 0), b = m.G + Math.max(-m.ve, 0), t = a + b;
  return `<div class="mk"><div class="mM"><span>${esc(nom('M'))}</span><b>${a}</b></div><div class="mG"><span>${esc(nom('G'))}</span><b>${b}</b></div><i aria-hidden="true"><s style="width:${t ? Math.round(a / t * 100) : 50}%"></s></i></div>`;
}
function comVa(m, tancada1) {
  const ve = m.ve ? ` ${esc(nom(m.ve > 0 ? 'M' : 'G'))} hi porta ${pts(Math.abs(m.ve))} de la setmana passada.` : '', p = premi(m.n);
  if (!m.M && !m.G && !m.ve) return tancada1 ? 'Aquesta setmana no s\'hi va apuntar res.' : 'Setmana nova, marcador a zero.';
  if (!m.va || !p) return (tancada1 ? 'Setmana empatada.' : 'Aneu empatats.') + (m.n ? ' Per menys de ' + pts(minim()) + ' no compta.' : '') + ve;
  return tancada1 ? `${esc(nom(m.va))} va guanyar de ${pts(m.n)}.` + ve : `${esc(nom(m.va))} va al davant de ${pts(m.n)}. Si s'acabés ara, a ${esc(nom(contra(m.va)))} li tocaria ${esc(minus(p[1]))}.` + ve;
}
function avisDuel() {
  const x = perTriar(); if (!x) return '';
  return `<div class="du"><p><b>La setmana passada va guanyar ${esc(nom(x.va))}, de ${pts(x.n)}.</b> ${x.q === jo ? 'Et toca triar com ho compenses.' : 'Ara ' + esc(nom(x.q)) + ' tria com ho compensa.'}</p>${x.q === jo ? `<button class="b p" data-a="duel" data-w="${x.W}">Triar</button>` : ''}</div>`;
}
function casaAvui() {
  const n = punts1(hoy, jo);
  return `<section class="sec pc"><h2>Punts de casa</h2>${avisDuel()}${barra(marcador(dilluns(hoy)))}<p class="mut">${comVa(marcador(dilluns(hoy)))}</p><div class="row"><button class="b p" data-a="feina" data-d="${hoy}" data-q="${jo}">${n ? 'Avui portes ' + pts(n) : 'Què has fet avui a casa?'}</button><button class="b" data-a="ves" data-v="casa">Veure la setmana</button></div></section>`;
}
const vespre = () => new Date().getHours() >= 19;

V.casa = () => {
  const ds = diesDe(dl), m = marcador(dl), ara = dilluns(hoy), tot = {}, d = duel(dl);
  for (const D of ds) for (const q of 'MG') for (const f of fetes(D, q)) { const x = tot[f.c] = tot[f.c] || { t: f.t, M: 0, G: 0 }; x[q]++; }
  const l = Object.values(tot).sort((a, b) => b.M + b.G - a.M - a.G || a.t.localeCompare(b.t));
  const hist = Object.keys(R).filter(k => k.startsWith('cfg/duel-')).sort().reverse().slice(0, 10).map(k => ({ W: k.slice(9), ...R[k] }));
  return cap('Punts de casa', setm(dl), `<div class="row"><button class="b" data-a="set" data-n="-7">Anterior</button><button class="b" data-a="set" data-n="0">Aquesta</button><button class="b" data-a="set" data-n="7"${dl >= ara ? ' disabled' : ''}>Següent</button></div>`) +
    `<div class="avui"><div><section class="sec pc">${dl === ara ? avisDuel() : ''}${barra(m)}<p class="mut">${comVa(m, dl < ara)}</p>${d ? `<p>${comPaga(d)}</p>` : ''}</section>
    <section class="sec"><h2>Dia a dia</h2><p class="mut">Toca uns punts per apuntar o corregir.</p><div class="pd"><span></span><b>${esc(nom('M'))}</b><b>${esc(nom('G'))}</b>${ds.map(D => `<span class="${D === hoy ? 'hui' : ''}">${maj(DIES[dow(D)])} ${Number(D.slice(8))}</span>${['M', 'G'].map(q => `<button data-a="feina" data-d="${D}" data-q="${q}"${D > hoy ? ' disabled' : ''} aria-label="${esc(nom(q))}, ${DIES[dow(D)]}: ${pts(punts1(D, q))}">${D > hoy ? '' : punts1(D, q) || '–'}</button>`).join('')}`).join('')}</div></section></div>
    <div><section class="sec"><h2>Qui ha fet què</h2>${l.length ? `<div class="pd q2"><span></span><b>${esc(nom('M'))}</b><b>${esc(nom('G'))}</b>${l.map(x => `<span>${esc(x.t)}</span><em>${x.M || '–'}</em><em>${x.G || '–'}</em>`).join('')}</div>` : '<p class="mut">Encara no hi ha res apuntat.</p>'}</section>
    ${hist.length ? `<section class="sec"><h2>Setmanes tancades</h2>${hist.map(h => `<div class="it no"><span class="tx" style="display:block"><span>${esc(nom(h.dif > 0 ? 'M' : 'G'))}, de ${pts(Math.abs(h.dif))}</span><small>${setm(h.W)} · ${comPaga(h)}</small></span></div>`).join('')}</section>` : ''}
    <section class="sec"><h2>Què hi ha en joc</h2><div class="pd q1">${premis().map(p => `<span>${esc(p[1])}</span><em>${p[0]}+</em>`).join('')}</div><button class="b" style="margin-top:12px" data-a="ves" data-v="ajustos">Canviar feines, punts i premis</button></section></div></div>`;
};
const comPaga = d => d.tria === 'casa' ? `${esc(nom(d.q))} ho compensa a casa.` : `${esc(nom(d.q))} paga en espècies: ${esc(minus(d.premi))}.`;

function fFeina(D, q) {
  const lst = [...new Set([hoy, mes(hoy, -1), mes(hoy, -2), D])].filter(x => x <= hoy);
  const dia = x => x === hoy ? 'Avui' : x === mes(hoy, -1) ? 'Ahir' : maj(DIES[dow(x)]) + ' ' + Number(x.slice(8));
  let ara = { D, q };
  const llista = () => { const f = fetes(ara.D, ara.q), m = new Map(feines().map(x => [codi(x[0]), { t: x[0], p: x[1], g: x[2] || '' }])); f.forEach(x => m.set(x.c, { t: x.t, p: x.p, g: m.has(x.c) ? m.get(x.c).g : 'Altres' }));
    const u = {}; for (const k in R) { const x = k.split('/'); if (x[0] === 'feina' && x[2] === ara.q && x[1] !== ara.D && m.has(x[3])) u[x[3]] = (u[x[3]] || 0) + 1; }
    const top = Object.keys(u).filter(c => u[c] > 1).sort((a, b) => u[b] - u[a]).slice(0, 8);
    return { m: new Map([...top.map(c => [c, { ...m.get(c), g: 'Les que més fas' }]), ...[...m].filter(x => !top.includes(x[0]))]), f: f.map(x => x.c) }; };
  const opsF = () => { const { m, f } = llista(); return [...new Set([...m.values()].map(x => x.g))].map(g => (g ? `<h3>${esc(g)}</h3>` : '') + ops('f', [...m].filter(x => x[1].g === g).map(([c, x]) => [c, x.t + ' · ' + x.p]), f, 'checkbox')).join(''); };
  obre(`<h2>Què s'ha fet a casa?</h2><label>Qui?</label>${ops('q', [['M', nom('M')], ['G', nom('G')]], q)}<label>Quan?</label>${ops('d', lst.map(x => [x, dia(x)]), D)}<label>Marca el que has fet</label><div id="ff">${opsF()}</div>
    <div class="g2"><div><label for="fa">Una altra cosa</label><input id="fa" name="a" maxlength="60" autocomplete="off" placeholder="Muntar un moble"></div><div><label for="fp">Punts (1 cada 5 minuts)</label><input id="fp" name="p" type="number" min="1" max="50" value="4" inputmode="numeric"></div></div><div class="fsb"><p id="fs" class="fs" aria-live="polite"></p>${peu()}</div>`, f => {
    const { m, f: abans } = llista(), id = c => 'feina/' + ara.D + '/' + ara.q + '/' + c, ara1 = f.getAll('f'), a = (f.get('a') || '').trim(), W = dilluns(ara.D);
    const l = [...ara1.filter(c => !abans.includes(c)).map(c => ({ op: 'set', id: id(c), v: { t: m.get(c).t, p: m.get(c).p } })), ...abans.filter(c => !ara1.includes(c)).map(c => ({ op: 'del', id: id(c) }))];
    if (a) l.push({ op: 'set', id: id(codi(a)), v: { t: maj(a), p: Math.min(50, Math.max(1, Math.round(+f.get('p')) || 1)) } });
    const v0 = marcador(W).va; tanca(); if (!l.length) return;
    desa(l); const v1 = marcador(W).va;
    toast(`${ara.D === hoy ? 'Avui' : dia(ara.D)}: ${pts(punts1(ara.D, ara.q))}` + (v1 && v1 !== v0 && W === dilluns(hoy) ? `. ${nom(v1)} passa al davant` : ''));
  });
  const veu = () => { const F = new FormData($('#dlg form')), { m } = llista(), n = F.getAll('f').reduce((s, c) => s + m.get(c).p, 0) + ((F.get('a') || '').trim() ? +F.get('p') || 0 : 0); $('#fs').textContent = pts(n); };
  $('#dlg form').addEventListener('input', e => { if (e.target.name === 'q' || e.target.name === 'd') { const F = new FormData($('#dlg form')); ara = { D: F.get('d'), q: F.get('q') }; $('#ff').innerHTML = opsF(); } veu(); });
  veu();
}

function fDuel(W) {
  const x = perTriar(); if (!x || x.W !== W) return;
  const pr = premi(x.n), g = nom(x.va);
  obre(`<h2>Com ho compenses?</h2><p style="margin:8px 0 14px">${esc(g)} va guanyar de ${pts(x.n)}.</p>${ops('tria', [['casa', 'Fent més a casa'], ['especies', 'En espècies']], 'casa')}
    <p id="dc" class="mut" style="margin-top:14px">${esc(g)} comença aquesta setmana amb ${pts(x.n)} d'avantatge. Si els recuperes, quedeu en paus.</p>
    <div id="de"><label>Què pagues?</label>${ops('pr', premis().map(p => [p[1], p[1]]), pr[1])}<p class="mut" style="margin-top:10px">Per ${pts(x.n)} toca ${esc(minus(pr[1]))}, però ho podeu pactar. T'ho apunto als pendents.</p></div>${peu()}`, f => {
    const tria = f.get('tria'), p = f.get('pr'), v = { M: x.M, G: x.G, dif: x.dif, q: x.q, tria };
    if (tria === 'especies') v.premi = p;
    tanca(); desa([{ op: 'set', id: 'cfg/duel-' + W, v }, ...(tria === 'especies' ? [{ op: 'set', id: 'item/duel-' + W, v: { cat: 'pendent', titol: 'Deute amb ' + g + ': ' + minus(p), qui: x.q } }] : [])], tria === 'casa' ? 'Ho compenses a casa' : 'Apuntat als pendents');
  });
  const veu = () => { const c = new FormData($('#dlg form')).get('tria') === 'casa'; $('#dc').hidden = !c; $('#de').hidden = c; };
  $('#dlg form').addEventListener('input', veu); veu();
}

const textF = () => { let g = ''; return feines().map(x => ((x[2] || '') !== g ? (g = x[2] || '', g + ':\n') : '') + x[0] + ', ' + x[1]).join('\n'); };
const grup = s => (/^\s*(.+?)\s*:\s*$/.exec(s) || [])[1];
const ajFeines = () => `<section class="sec"><h2>Punts de casa</h2><p class="mut" style="margin:6px 0 10px">Una per línia, amb els punts al final. Els títols dels grups acaben amb dos punts. Per fer-ho just: 1 punt són uns 5 minuts de feina.</p><label for="n-fe">Feines</label><textarea id="n-fe" rows="14">${esc(textF())}</textarea><label for="n-pr">Premis, segons els punts de diferència</label><textarea id="n-pr" rows="6">${esc(premis().map(x => x[1] + ', ' + x[0]).join('\n'))}</textarea><p style="margin-top:8px"><button class="b" data-a="feinesDesa">Desar feines i premis</button></p></section>`;
const llegeixL = (id, max) => { const o = new Map(); let g = ''; for (const s of $(id).value.split('\n')) { if (grup(s)) { g = maj(grup(s)).slice(0, 40); continue; } const m = /^\s*(.+?)[\s,;:·-]*(\d{1,3})\s*(?:punts?|p)?\s*$/i.exec(s); if (m && +m[2] > 0) o.set(codi(m[1]), [maj(m[1]).slice(0, 80), Math.min(max, +m[2]), g]); } return [...o.values()]; };
Object.assign(A, {
  feina: d => fFeina(d.d, d.q), duel: d => fDuel(d.w),
  feinesDesa: () => {
    const sense1 = ['#n-fe', '#n-pr'].flatMap(i => $(i).value.split('\n')).find(s => s.trim() && !grup(s) && !/\d\s*(?:punts?|p)?\s*$/i.test(s));
    if (sense1) return toast('Falten els punts a: ' + sense1.trim());
    const f = llegeixL('#n-fe', 50), p = llegeixL('#n-pr', 999).map(x => [x[1], x[0]]).sort((a, b) => a[0] - b[0]); net();
    desa([f.length ? { op: 'set', id: 'cfg/feines', v: f } : { op: 'del', id: 'cfg/feines' }, p.length ? { op: 'set', id: 'cfg/premis', v: p } : { op: 'del', id: 'cfg/premis' }]); toast('Feines i premis desats');
  }
});
