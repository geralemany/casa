/* ---- Sense cobertura: les dades i els canvis pendents es guarden en aquest aparell ---- */
let enCurs = null, refus = false, copia = '', avisat = false;
const desaLoc = (k, v) => { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch (e) {} };
const llegeixLoc = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
/* El que el servidor refusa no es guarda: així un canvi dolent no bloqueja l'app per sempre */
function guardaCua() { const l = refus ? [] : [...(enCurs ? [enCurs] : []), ...cua]; desaLoc('casa-cua', l.length ? { s: ACC.s, l } : null); if (!l.length) avisat = false; }
function guardaDades() { if (dl === dilluns(avui())) desaLoc('casa-dades', { s: ACC.s, R, cites, rev, copia }); }
function oblida() { desaLoc('casa-dades', null); R = {}; cites = []; }
function recupera() {
  const d = llegeixLoc('casa-dades'), q = llegeixLoc('casa-cua');
  if (d && d.s === ACC.s) { R = d.R; cites = d.cites; rev = d.rev; copia = d.copia || ''; carregat = true; }
  if (q && q.s === ACC.s) { cua = q.l; cua.forEach(aplica); }
  if (carregat) pinta();
}
function senseXarxa() {
  const n = cua.reduce((s, l) => s + l.length, 0);
  estat('Sense connexió' + (n ? ' · ' + n + (n === 1 ? ' canvi per enviar' : ' canvis per enviar') : ''), true);
  if (n && !avisat) { avisat = true; toast('Sense connexió. Es desarà sol quan torni el senyal.'); }
}
addEventListener('online', () => mira());
if ('serviceWorker' in navigator && ACC) {
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active.postMessage([location.origin + location.pathname, ...$$('script[src],link[href]').map(x => x.src || x.href)])).catch(() => {});
}

/* ---- Còpia de seguretat ---- */
const ajCopia = () => `<section class="sec" style="margin-top:28px"><h2>Còpia de seguretat</h2><p class="mut" style="margin:6px 0 10px">Es fa sola cada setmana, en un full del Drive del compte de Google on viu l'app. ${copia ? 'Última còpia: ' + dm(copia) + '.' : 'Encara no se n\'ha fet cap.'}</p><button class="b" data-a="copiaAra">Fer-ne una ara</button></section>`;
A.copiaAra = async () => { toast('Fent la còpia…'); try { copia = await api('copia'); pinta(); toast('Còpia feta'); } catch (e) { toast('No s\'ha pogut fer la còpia. ' + e.message); } };
/* ---- La llar: horari habitual, festius i dies tancats ---- */
const horaLlar = k => gen()[k === 'porta' ? 'hp' : 'hr'] || '';
/* Festius de Catalunya. Els locals s'afegeixen a Ajustos. */
const FIXOS = { '01-01': 'Cap d\'Any', '01-06': 'Reis', '05-01': 'Festa del Treball', '06-24': 'Sant Joan', '08-15': 'L\'Assumpció', '09-11': 'La Diada', '10-12': 'El Pilar', '11-01': 'Tots Sants', '12-06': 'La Constitució', '12-08': 'La Immaculada', '12-25': 'Nadal', '12-26': 'Sant Esteve' };
function pasqua(a) {
  const b = a % 19, c = Math.floor(a / 100), d = a % 100, e = (19 * b + c - Math.floor(c / 4) - Math.floor((c - Math.floor((c + 8) / 25) + 1) / 3) + 15) % 30;
  const f = (32 + 2 * (c % 4) + 2 * Math.floor(d / 4) - e - d % 4) % 7, g = e + f - 7 * Math.floor((b + 11 * e + 22 * f) / 451) + 114;
  return a + '-' + String(Math.floor(g / 31)).padStart(2, '0') + '-' + String(g % 31 + 1).padStart(2, '0');
}
const tancats = () => (R['cfg/llar'] || {}).tanca || [];
function tancada(D) {
  const x = tancats().find(t => t.des <= D && D <= t.fins); if (x) return x.nom;
  if (FIXOS[D.slice(5)]) return FIXOS[D.slice(5)];
  const p = pasqua(+D.slice(0, 4)); return D === mes(p, -2) ? 'Divendres Sant' : D === mes(p, 1) ? 'Dilluns de Pasqua' : '';
}
/* cfg/cole guarda des de quin dia val la rutina, i les d'abans: canviar-la no reescriu el passat */
const rutina = D => { const c = R['cfg/cole'] || {}; return [c, ...(c.abans || [])].find(v => !v.des || v.des <= D) || {}; };
function cole(D, k) {
  const p = R['cole/' + D + '/' + k], t = !p && dow(D) < 6 && tancada(D), c = p || (rutina(D)[k] || {})[dow(D)], h = horaLlar(k);
  return t ? { tancat: t } : c ? { ...c, hora: c.hora || h, alt: !!h && !!c.hora && c.hora !== h } : null;
}
function novaRutina(c) {
  const v = R['cfg/cole'] || {}, net = x => JSON.stringify(['porta', 'recull'].map(k => [1, 2, 3, 4, 5].map(d => ((x[k] || {})[d] || {}).qui || '')));
  if (net(c) === net(v)) return [];
  const abans = v.abans || [];
  return [{ op: 'set', id: 'cfg/cole', v: v.des && v.des < hoy ? { ...c, des: hoy, abans: [{ des: v.des, porta: v.porta, recull: v.recull }, ...abans].slice(0, 12) } : { ...c, des: v.des || hoy, abans } }];
}
const ajTanca = () => `<section class="sec" style="margin-top:28px"><h2>Dies de llar tancada</h2><p class="mut" style="margin:6px 0 10px">Els festius de Catalunya ja hi compten. Afegeix-hi vacances, festes locals i dies de lliure disposició.</p>
  ${tancats().filter(t => t.fins >= hoy).map(t => `<div class="it no"><span class="tx" style="display:block"><span>${esc(t.nom)}</span><small>${t.des === t.fins ? maj(DIES[dow(t.des)]) + ', ' + dm(t.des) : 'Del ' + dm(t.des) + ' al ' + dm(t.fins)}</small></span><button class="b x" data-a="obrella" data-d="${esc(t.des)}" data-f="${esc(t.fins)}">Treure</button></div>`).join('')}
  <form data-f="tanca" class="g2"><div><label for="t-des">Des del</label><input id="t-des" type="date" required></div><div><label for="t-fins">Fins al (opcional)</label><input id="t-fins" type="date"></div><div style="grid-column:1/-1"><label for="t-nom">Motiu</label><input id="t-nom" maxlength="60" placeholder="Vacances d'estiu"></div><button class="b" style="margin-top:12px;justify-self:start">Afegir</button></form></section>`;
const opTanca = l => ({ op: 'set', id: 'cfg/llar', v: { ...(R['cfg/llar'] || {}), tanca: l.sort((a, b) => a.des.localeCompare(b.des)) } }), desaTanca = l => desa([opTanca(l)]);
/* Tancar o tornar a obrir un sol dia, des del mateix dia */
const botoTanca = D => { const t = tancats().find(t => t.des === D && t.fins === D); return dow(D) > 5 ? '' : t ? `<p style="margin-top:14px"><button type="button" class="b" data-a="obreDia" data-d="${D}">Al final la llar obre aquest dia</button></p>` : tancada(D) ? '' : `<p style="margin-top:14px"><button type="button" class="b" data-a="tancaDia" data-d="${D}">Llar tancada aquest dia</button></p>`; };
A.tancaDia = d => { tanca(); desa([...['porta', 'recull'].map(k => ({ op: 'del', id: 'cole/' + d.d + '/' + k })), opTanca([...tancats(), { des: d.d, fins: d.d, nom: 'Sense llar' }])], 'Llar tancada, ' + DIES[dow(d.d)] + ' ' + Number(d.d.slice(8))); };
A.obreDia = d => { tanca(); desaTanca(tancats().filter(t => !(t.des === d.d && t.fins === d.d))); };
A.obrella = d => desaTanca(tancats().filter(t => !(t.des === d.d && t.fins === d.f)));
document.addEventListener('submit', e => {
  if (e.target.dataset.f !== 'tanca') return;
  const v = i => $('#t-' + i).value.trim(), des = v('des'), fins = v('fins') || des, nomT = v('nom') || 'Llar tancada';
  if (fins < des) return toast('El dia final és anterior al primer.');
  for (const i of ['des', 'fins', 'nom']) { $('#t-' + i).value = ''; delete $('#t-' + i).dataset.toc; }
  desaTanca([...tancats().filter(t => !(t.des === des && t.fins === fins)), { des, fins, nom: nomT }]);
});
/* ---- Afegir escrivint una frase: "Dentista dijous 18h" ---- */
const pla = s => s.toLowerCase().replace(/[^\x00-\x7f]/g, c => c.normalize('NFD').charAt(0));
const SETM = { dilluns: 1, lunes: 1, dl: 1, dimarts: 2, martes: 2, dt: 2, dimecres: 3, miercoles: 3, dc: 3, dijous: 4, jueves: 4, dj: 4, divendres: 5, viernes: 5, dv: 5, dissabte: 6, sabado: 6, ds: 6, diumenge: 7, domingo: 7, dg: 7 };
const MESN = { gener: 1, enero: 1, febrer: 2, febrero: 2, marc: 3, marzo: 3, abril: 4, maig: 5, mayo: 5, juny: 6, junio: 6, juliol: 7, julio: 7, agost: 8, agosto: 8, setembre: 9, septiembre: 9, octubre: 10, novembre: 11, noviembre: 11, desembre: 12, diciembre: 12 };
const RD = '(?:dilluns|dimarts|dimecres|dijous|divendres|dissabtes?|diumenges?|lunes|martes|miercoles|jueves|viernes|sabados?|domingos?|dl|dt|dc|dj|dv|ds|dg)';
const diaS = w => SETM[w] || SETM[w.replace(/s$/, '')];
const iso = (a, m, d) => { const x = new Date(Date.UTC(a, m - 1, d)); return x.getUTCMonth() === m - 1 && x.getUTCDate() === d ? x.toISOString().slice(0, 10) : ''; };
function entenFrase(txt, D, noms) {
  let t = txt.trim().replace(/\s+/g, ' '), n = pla(t);
  const o = { titol: '', data: '', hora: '', rep: null, qui: '', cat: '', m: '' }, tot = n;
  const agafa = (re, ok) => { const m = re.exec(n); if (!m || (ok && !ok(m))) return null; t = t.slice(0, m.index) + ' ' + t.slice(m.index + m[0].length); n = pla(t); return m; };
  const futur = f => { for (let i = 0; i < 40; i++) { const x = f(i); if (x && x >= D) return x; } return ''; };
  const prox = (w, avuiSi) => { const k = (w - dow(D) + 7) % 7; return mes(D, k || (avuiSi ? 0 : 7)); };
  let x;
  /* Repeticions */
  if (x = agafa(new RegExp('\\b(?:cada|tots els|todos los|els|los) (' + RD + '(?:(?:, | i | y )' + RD + ')*)\\b'), m => /^(cada|to)/.test(m[0]) || /s$/.test(m[1]) && /^(els|los)/.test(m[0]) && !/^els? (dilluns|dimarts|dimecres|dijous|divendres|lunes|martes|miercoles|jueves|viernes|d.)$/.test(m[0]))) {
    const dies = [...new Set(x[1].split(/, | i | y /).map(diaS))].sort(); o.rep = { f: 's', n: 1, dies }; o.data = dies.map(d => prox(d, true)).sort()[0];
  } else if (x = agafa(/\bcada (?:(\d{1,2}) )?(dia|dies|dias|setmanes|setmana|semanas|semana|mesos|meses|mes|anys|any|anos|ano)\b/)) {
    const f = { d: 'd', s: 's', m: 'm', a: 'a' }[x[2][0]]; o.rep = { f, n: +x[1] || 1 };
  }
  /* Dia */
  if (!o.data) {
    if (x = agafa(/\b(?:dema passat|passat dema|pasado manana)\b/)) o.data = mes(D, 2);
    else if (x = agafa(/\b(?:dema|manana)\b(?! al mati de)/)) o.data = mes(D, 1);
    else if (x = agafa(/\b(?:avui|hoy|aquesta (?:tarda|nit)|aquest (?:mati|vespre))\b/)) o.data = D;
    else if (x = agafa(/\b(?:d'aqui a?|en) (\d{1,2}) (dies|dia|dias|setmanes|setmana|semanas|semana)\b/)) o.data = mes(D, x[1] * (x[2][0] === 's' ? 7 : 1));
    else if (x = agafa(/\b(?:el )?(?:dia )?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/, m => iso(2028, +m[2], +m[1]))) o.data = x[3] ? iso(+x[3] + (x[3] < 100 ? 2000 : 0), +x[2], +x[1]) : futur(i => iso(+D.slice(0, 4) + i, +x[2], +x[1]));
    else if (x = agafa(new RegExp('\\b(?:' + RD + ',? )?(?:el )?(?:dia )?(\\d{1,2})(?: de | d\'| )(' + Object.keys(MESN).join('|') + ')\\b(?: (?:de |del )?(20\\d\\d))?'), m => iso(2028, MESN[m[2]], +m[1]))) o.data = x[3] ? iso(+x[3], MESN[x[2]], +x[1]) : futur(i => iso(+D.slice(0, 4) + i, MESN[x[2]], +x[1]));
    else if (x = agafa(new RegExp('\\b(?:el |els |aquest |este |proxim |per (?:al |a )?)?(' + RD + ')\\b\\.?(?: que ve| vinent| proxim)?(?:,? (\\d{1,2})(?![\\d:.h/]| h\\b))?'))) {
      const w = diaS(x[1]); o.data = prox(w);
      if (x[2]) { const k = [...Array(6).keys()].map(i => mes(o.data, 7 * i)).find(y => +y.slice(8) === +x[2]); if (k) o.data = k; else if (+x[2] < 24) o.hora = String(+x[2]).padStart(2, '0') + ':00'; }
    } else if (x = agafa(/\b(?:el dia|dia|el) (\d{1,2})\b(?![:.h/%]| h\b)/, m => +m[1] > 0 && +m[1] < 32)) o.data = futur(i => { const y = new Date(Date.UTC(+D.slice(0, 4), +D.slice(5, 7) - 1 + i, 1)); return iso(y.getUTCFullYear(), y.getUTCMonth() + 1, +x[1]); });
  }
  /* Hora */
  const pren = (h, mi, com) => { if (h > 23 || mi > 59) return false; const mati = /\b(?:del|de la|pel|per la) (mati|manana)\b/, tarda = /\b(?:(?:de|per|a) la (?:tarda|nit|noche|tarde)|del vespre|al vespre|pm)\b/; const T = agafa(tarda), M = !T && agafa(mati); if (h < 12 && T || (h > 0 && h < com && !M)) h += 12; o.hora = String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0'); return true; };
  if (!o.hora) {
    const pre = '(?:\\b(?:a les|a la|a las|les|las|a) )?';
    if (x = agafa(new RegExp(pre + '\\b(\\d{1,2})(?::|\\.|h ?)([0-5]\\d)(?: ?h)?\\b'), m => +m[1] < 24)) pren(+x[1], +x[2], x[1].length === 1 ? 7 : 0);
    else if (x = agafa(new RegExp(pre + '\\b(\\d{1,2}) ?(?:h|hores|horas)\\b'), m => +m[1] < 24)) pren(+x[1], 0, 7);
    else if (x = agafa(/\ba (?:les|la|las) (\d{1,2})(?: i (mitja)| y (media))?\b/, m => +m[1] < 24)) pren(+x[1], x[2] || x[3] ? 30 : 0, 8);
    else if (x = agafa(/\b([01]\d|2[0-3])(00|15|30|45)\b/, () => !!o.data || !!o.rep)) pren(+x[1], +x[2], 0);
  }
  /* Qui: el nom sencer d'algú, o "M - …" / "… per la M" */
  if (agafa(/\b(?:per (?:a )?)?(?:tots|els) tres\b/) || /\bfamilia\b/.test(n)) o.qui = 'F';
  else if (noms.A && noms.A.length > 1 && new RegExp('(^|[^a-z])' + pla(noms.A).replace(/[^a-z0-9 ]/g, '.') + '($|[^a-z])').test(n)) o.qui = 'A';
  if (!o.qui) {
    const p = /^(M i G|G i M|MG|GM|M|G) ?[-:] /.exec(t.trim());
    if (p) o.qui = p[1].length > 1 ? 'T' : p[1];
    else { const r = / (?:per (?:a )?(?:la |en )?|\()?(M i G|G i M|MG|GM|M|G)\)?\s*$/.exec(t); if (r) { o.qui = r[1].length > 1 ? 'T' : r[1]; t = t.slice(0, r.index); } }
  }
  /* Títol net */
  t = ' ' + t.replace(/\s+/g, ' ').replace(/ ([,.:;])/g, '$1').trim();
  for (let a = ''; a !== t;) { a = t; t = t.replace(/[\s,;:.\-–(]+$/, '').replace(/ (?:el|la|els|les|a|al|a les|de|del|per|i|y|en|cap a)$/i, '').replace(/^[\s,;:.\-–]+/, ' '); }
  t = t.trim(); n = pla(t);
  /* De què va */
  const VERB = /^(trucar|portar|posar|treure|fer|anar|enviar|pagar|comprar|rentar|netejar|recollir|buscar|canviar|demanar|reservar|mirar|preparar|arreglar|tornar|renovar|escriure|imprimir|passar|apuntar|regar|estendre|planxar|organitzar|llegir|revisar|parlar|cancel\S*|llamar|llevar|poner|sacar|hacer|limpiar|recoger|pedir|cambiar|lavar)\b/;
  const CITA = /\b(cita|visita|metge|metgessa|medico|dentista|pediatra|odonto\w*|fisio\w*|psico\w*|gine\w*|vacun\w*|reunio|reunion|aniversari|cumple\w*|festa|concert|teatre|cine|casament|sopar amb|dinar amb|cena con|comida con|esmorzar amb|berenar|brenar|revisio|itv|perruqueria|notari|entrevista|curs|congres)\b/;
  const WORK = /\b(ned\w*|nata\w*|piscina|swim|corre\w*|run|running|ioga|yoga|pilates|forca|fuerza|gimn\w*|gym|be strong|wod|crossfit)\b/;
  let r;
  if (!o.data && !o.hora && !o.rep && (r = /^(?:compra(?:r)?|llista(?: de la compra)?)\b:? +/.exec(n))) { o.cat = 'llista'; t = t.slice(r[0].length); }
  else if (!o.hora && !o.rep && (r = /^(dinar|sopar)\b:? +/.exec(n)) && !/^(amb|con|a|al|als|de|d'|del|dels|per|fora|familia\w*|empresa)\b/.test(n.slice(r[0].length))) { o.cat = 'apat'; o.m = r[1]; t = t.slice(r[0].length); o.data = o.data || D; }
  else if (WORK.test(n) && o.qui !== 'A' && !VERB.test(n) && (o.data || o.rep || o.hora)) o.cat = 'entreno';
  else if (VERB.test(n)) o.cat = 'pendent';
  else if (o.hora && !o.rep || CITA.test(n) && (o.data || o.hora)) o.cat = 'cita';
  else o.cat = 'pendent';
  if ((o.hora || o.rep) && !o.data) o.data = D;
  if (o.rep && o.rep.f === 's' && !o.rep.dies) o.rep.dies = [dow(o.data)];
  o.titol = maj(t); o.qui = o.qui || (o.cat === 'entreno' ? '' : 'T');
  return o;
}
const TIPUS = { cita: 'Cita', pendent: 'Pendent', llista: 'Llista de la compra', apat: 'Àpat', entreno: 'Workout' };
function fFrase() {
  let triat = '', quiT = vista === 'fill' ? 'A' : '', o = null;
  obre(`<h2>Afegir</h2><label for="fq">Escriu-ho com ho diries</label><input id="fq" name="x" maxlength="200" autocomplete="off" enterkeyhint="done" placeholder="Dentista dijous 18h"><div id="fv" class="fv" aria-live="polite"></div><div id="ft2"><label>Què és?</label>${ops('cat', Object.entries(TIPUS), '')}<div id="fqui"><label>Qui?</label>${ops('qui', QUI(), '')}</div></div>${peu('<button type="button" class="b x" data-a="mesop">Més opcions</button>')}`, async () => {
    if (!o || !o.titol) return err('Escriu què vols afegir.');
    const e = { titol: o.titol, qui: o.qui || jo, data: o.data, hora: o.hora }; if (o.rep) e.rep = o.rep;
    if (o.cat === 'llista') { const l = o.titol.split(/,| i | y /).map(s => s.trim()).filter(Boolean); tanca(); quan = 'set'; desa(l.flatMap(p => nousComp(maj(p), onComprar(p), 'set')), 'A la llista: ' + l.length); return; }
    if (o.cat === 'apat') { const q = 'MGA'.includes(o.qui) ? o.qui : 'T', b = 'apat/' + (o.data || hoy) + '/' + (o.m || 'sopar') + '/'; tanca(); desa([...(q === 'T' ? ['M', 'G'].filter(k => R[b + k]).map(k => ({ op: 'del', id: b + k })) : []), { op: 'set', id: b + q, v: { t: o.titol } }], 'Àpat desat'); return; }
    if (['cita', 'entreno'].includes(o.cat) && !e.data) return err('Digues quin dia.');
    if (o.cat === 'cita' && gen().cal) {
      if (e.rep && ((e.rep.f === 'm' && +e.data.slice(8) > 28) || (e.rep.f === 'a' && e.data.slice(5) === '02-29'))) return err("Al Google Calendar, les repeticions mensuals han de caure entre l'1 i el 28.");
      const b = $('#dlg .p'); b.disabled = true; b.textContent = 'Desant…';
      try { await api('cita', { ...e, qui: e.qui === 'T' ? '' : e.qui, durada: 60, lloc: '' }); canvis++; tanca(); toast('Desat al Google Calendar'); carrega(true); }
      catch (x) { b.disabled = false; b.textContent = 'Desar'; err(x.message || 'No s\'ha pogut desar'); }
      return;
    }
    tanca(); const id = 'item/' + uid(); desa([{ op: 'set', id, v: { ...e, cat: o.cat } }]); toast('Afegit: ' + o.titol, 'Desfer', () => desa([{ op: 'del', id }]));
  });
  const veu = () => {
    const x = $('#fq').value; err('');
    o = x.trim() ? entenFrase(x, hoy, gen().noms || {}) : null;
    $('#ft2').hidden = !o; $('#fv').hidden = !o; if (!o) return;
    if (triat) { if (triat === 'apat' && !o.m) o.m = /dinar|comida/.test(pla(x)) ? 'dinar' : 'sopar'; if (triat === 'apat') o.data = o.data || hoy; o.cat = triat; }
    if (o.cat === 'entreno' && !o.qui) o.qui = jo;
    if (quiT) o.qui = quiT;
    $$('#ft2 [name=cat]').forEach(i => i.checked = i.value === o.cat); $$('#ft2 [name=qui]').forEach(i => i.checked = i.value === (o.qui || 'T')); $('#fqui').hidden = o.cat === 'llista';
    const q = o.rep ? repText({ data: o.data, rep: o.rep }) : o.data ? maj(DIES[dow(o.data)]) + ', ' + dm(o.data) : '';
    const l = o.cat === 'llista' ? [] : [q, o.cat === 'apat' ? maj(o.m || 'sopar') : o.hora, nom(o.qui || jo)].filter(Boolean);
    $('#fv').innerHTML = `<b>${esc(o.titol || '…')}</b><span>${l.map(esc).join(' · ')}</span>`;
  };
  $('#dlg form').addEventListener('input', e => { if (e.target.name === 'cat') triat = e.target.value; if (e.target.name === 'qui') quiT = e.target.value; veu(); });
  A.mesop = () => { const v = o || {}; tanca(); fItem({ cat: { llista: 'compra', apat: 'pendent' }[v.cat] || v.cat || (vista === 'fill' ? 'fill' : 'pendent'), titol: v.titol, qui: v.qui || (vista === 'fill' ? 'A' : 'T'), data: v.data, hora: v.hora, rep: v.rep }); };
  veu(); $('#fq').focus();
}
if (ACC) { darrer = Date.now(); recupera(); cua.length ? envia() : carrega(); }
