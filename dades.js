const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const clon = o => o === undefined ? undefined : JSON.parse(JSON.stringify(o));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---- Dates (sempre text aaaa-mm-dd) ---- */
const num = s => { const a = s.split('-').map(Number); return Date.UTC(a[0], a[1] - 1, a[2]) / 864e5; };
const mes = (s, n) => new Date((num(s) + n) * 864e5).toISOString().slice(0, 10);
const dow = s => (num(s) + 3) % 7 + 1;
const dilluns = s => mes(s, 1 - dow(s));
const avui = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
const DIES = ['', 'dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte', 'diumenge'], DC = ['', 'dl', 'dt', 'dc', 'dj', 'dv', 'ds', 'dg'];
const MESOS = ['de gener', 'de febrer', 'de març', "d'abril", 'de maig', 'de juny', 'de juliol', "d'agost", 'de setembre', "d'octubre", 'de novembre', 'de desembre'];
const dm = s => Number(s.slice(8)) + ' ' + MESOS[Number(s.slice(5, 7)) - 1];
const maj = s => s.charAt(0).toUpperCase() + s.slice(1);
function cau(v, D) {
  if (!v.data || (v.exc && v.exc.includes(D))) return false;
  const r = v.rep;
  if (!r) return v.data === D;
  if (D < v.data || (r.fins && D > r.fins)) return false;
  const n = r.n || 1, a = num(v.data), b = num(D);
  if (r.f === 'd') return (b - a) % n === 0;
  if (r.f === 's') return r.dies.includes(dow(D)) && ((b - dow(D) - a + dow(v.data)) / 7) % n === 0;
  const p = v.data.split('-').map(Number), q = D.split('-').map(Number);
  const dia = Math.min(p[2], new Date(Date.UTC(q[0], q[1], 0)).getUTCDate());
  if (q[2] !== dia) return false;
  if (r.f === 'm') return ((q[0] - p[0]) * 12 + q[1] - p[1]) % n === 0;
  return q[1] === p[1] && (q[0] - p[0]) % n === 0;
}
function repText(v) {
  const r = v.rep, n = r.n || 1;
  const u = { d: ['cada dia', 'dies'], s: ['cada setmana', 'setmanes'], m: ['cada mes', 'mesos'], a: ['cada any', 'anys'] }[r.f];
  let t = n === 1 ? u[0] : 'cada ' + n + ' ' + u[1];
  if (r.f === 's') t += ' (' + r.dies.map(d => DC[d]).join(', ') + ')';
  if (r.f === 'm') t += ', el dia ' + Number(v.data.slice(8));
  if (r.f === 'a') t += ', el ' + dm(v.data);
  return maj(t) + (r.fins ? ' fins al ' + dm(r.fins) : '');
}

/* ---- Dades i sincronització ---- */
let R = {}, cites = [], calError = '', rev = -1, cua = [], enviant = false, canvis = 0, carregat = false, falla = '';
let vista = 'avui', dl = dilluns(avui()), filtre = 'tot', meu = false, quan = 'set', segm = 'fer', hoy = avui();
const jo = ACC ? ACC.q : 'G';
const CATS = { entreno: 'Workouts', cita: 'Cites', fill: 'Fill', compra: 'Anar a comprar', pendent: 'Pendents' }, ALT = { visita: 'cita', casa: 'pendent' };
const gen = () => R['cfg/gen'] || { noms: {}, prep: '19:00' };
const nom = q => q === 'F' ? 'Tots tres' : q === 'T' ? nom('M') + ' i ' + nom('G') : (gen().noms || {})[q] || { M: 'M', G: 'G', A: 'Fill', V: 'Avis', W: 'Altres avis' }[q] || '';
const botigues = () => R['cfg/botigues'] || ['Supermercat'];
const interval = () => { const t = avui(), a = dl < t ? dl : dilluns(t), b = dl > t ? dl : dilluns(t); return { des: mes(a, -14), fins: mes(b, 20) }; };

const api = async (accio, d) => {
  let r;
  try { r = await (await fetch('https:' + '/' + '/script.google.com/macros/s/' + ACC.s + '/exec', { method: 'POST', credentials: 'omit', signal: AbortSignal.timeout ? AbortSignal.timeout(45000) : undefined, body: JSON.stringify({ clau: ACC.c, accio, d: d || {} }) })).json(); }
  catch (e) { throw Object.assign(new Error('No hi ha connexió. Torna-ho a provar quan tinguis senyal.'), { xarxa: true }); }
  if ('no' in r) throw new Error(r.no);
  return r.ok;
};
function estat(t, mal) { $('#est').textContent = t; $('#est').className = mal ? 'mal' : ''; }
function aplica(ops) { for (const o of ops) o.op === 'set' ? R[o.id] = clon(o.v) : delete R[o.id]; }
function desa(ops, desfer) {
  const abans = ops.map(o => R[o.id] === undefined ? { op: 'del', id: o.id } : { op: 'set', id: o.id, v: clon(R[o.id]) });
  aplica(ops); cua.push(clon(ops)); canvis++; guardaCua(); pinta(); envia();
  if (desfer) toast(desfer, 'Desfer', () => desa(abans));
}
async function envia() {
  if (enviant || !cua.length) return;
  enviant = true; refus = false; estat('Desant…');
  const lot = [];
  while (cua.length && lot.length + cua[0].length <= 300) lot.push(...cua.shift());
  enCurs = lot;
  try { rev = await api('desa', { ops: lot }); enviant = false; enCurs = null; guardaCua(); estat(cua.length ? 'Desant…' : 'Desat'); cua.length ? envia() : carrega(true); }
  catch (e) {
    enviant = false; enCurs = null; cua.unshift(lot);
    if (e.xarxa) { guardaCua(); senseXarxa(); return; }
    refus = true; guardaCua(); estat('Sense desar', true); toast('No s\'ha pogut desar. ' + (e.message || ''), 'Reintentar', envia, true);
  }
}
let carregant = false, altre = false;
async function carrega(callat) {
  if (carregant) { altre = true; return; }
  carregant = true; const c = canvis, w = interval();
  if (!callat) estat('Actualitzant…');
  try {
    const t = await api('tot', w);
    if (c === canvis && !cua.length && !enviant) { R = t.recs; cites = t.cites; calError = t.calError; rev = t.rev; falla = ''; copia = t.copia || ''; carregat = true; guardaDades(); pinta(); estat('Desat'); }
    else if (!carregat) altre = true;
  } catch (e) { falla = e.message || 'Error'; if (e.xarxa) senseXarxa(); else { estat('Sense connexió', true); if (/^Enllaç no/.test(falla)) { oblida(); carregat = false; } } if (!carregat) pinta(); }
  carregant = false;
  if (altre) { altre = false; carrega(true); }
}
let darrer = 0;
async function mira() {
  if (!ACC || document.hidden || enviant) return;
  if (cua.length) { if (!refus) envia(); return; }
  if (hoy !== avui()) { hoy = avui(); dl = dilluns(hoy); carrega(true); return; }
  if (Date.now() - darrer > 18e4) { darrer = Date.now(); carrega(true); return; }
  try { const r = await api('rev'); if (r !== rev || falla) carrega(true); } catch (e) { senseXarxa(); falla = 'x'; }
}
if (ACC) setInterval(mira, 25000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) mira(); });

let tt;
function toast(t, bt, f, fix) {
  const e = $('#toast'); clearTimeout(tt); e.replaceChildren(document.createTextNode(t));
  if (bt) { const b = document.createElement('button'); b.textContent = bt; b.onclick = () => { e.hidden = true; f(); }; e.append(b); }
  e.hidden = false; if (!fix) tt = setTimeout(() => e.hidden = true, 6000);
}

/* ---- Consultes ---- */
const items = () => Object.keys(R).filter(k => k.startsWith('item/')).map(k => ({ id: k.slice(5), ...R[k], cat: ALT[R[k].cat] || R[k].cat }));
const fetId = (i, D) => 'fet/' + i.id + '/' + (i.rep ? D : 'u');
const esFet = (i, D) => !!R[fetId(i, D)];
const perHora = (a, b) => (a.hora || '99').localeCompare(b.hora || '99') || a.titol.localeCompare(b.titol);
function delDia(D, cat) {
  const a = items().filter(i => (!cat || i.cat === cat) && cau(i, D)).map(i => ({ ...i, D }));
  if (!cat || cat === 'cita') a.push(...cites.filter(c => c.data <= D && c.fi >= D).map(c => ({ ...c, cat: 'cita', g: 1, D, hora: c.data === D ? c.hora : '' })));
  return a.sort(perHora);
}
const apat = (D, m) => { const o = {}; for (const q of 'TMGA') { const v = R['apat/' + D + '/' + m + '/' + q]; if (v) o[q] = v.t; } return o; };

const coleText = c => !c ? '' : c.tancat ? '<span class="mut">Tancada</span>' : !c.qui ? '' : `<span class="q ${c.qui}">${esc(nom(c.qui))}</span>${c.hora ? c.alt ? ` <b class="alt">${esc(c.hora)}</b>` : ' ' + esc(c.hora) : ''}`;
const quiTag = q => q && q !== 'T' ? `<span class="q ${esc(q)}">${esc(nom(q))}</span>` : '';
