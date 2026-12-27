/* ---- Finestres ---- */
const D_ = $('#dlg');
let onSub = null;
function obre(h, f) { D_.innerHTML = `<form>${h}</form>`; onSub = f; D_.showModal(); }
const tanca = () => D_.close();
D_.addEventListener('click', e => { if (e.target === D_ && e.offsetY < 0) tanca(); });
const ops = (n, l, v, tipus) => `<div class="op">${l.map(o => `<label><input type="${tipus || 'radio'}" name="${n}" value="${esc(o[0])}"${(Array.isArray(v) ? v.includes(o[0]) : v === o[0]) ? ' checked' : ''}><span>${esc(o[1])}</span></label>`).join('')}</div>`;
const peu = (extra) => `<p class="err" hidden></p><div class="peu"><button class="b p">Desar</button><button type="button" class="b" data-a="tanca">Cancel·lar</button><span class="sp"></span>${extra || ''}</div>`;
/* Els avis només surten si ja hi eren: són per portar i recollir */
const QUI = q => [...'FTMGA', ...(q === 'V' || q === 'W' ? q : '')].map(x => [x, nom(x)]);
const err = t => { const e = $('#dlg .err'); e.textContent = t; e.hidden = !t; };

function fApat(D, m) {
  const o = apat(D, m), k = 'apat/' + D + '/' + m + '/';
  const c = (q, t, p) => `<label for="a${q}">${t}</label><input id="a${q}" name="${q}" list="plats" autocomplete="off" value="${esc(o[q] || '')}" placeholder="${p || ''}">`;
  obre(`<h2>${maj(m)}, ${DIES[dow(D)]} ${Number(D.slice(8))}</h2>${c('T', 'Per a tots dos')}${c('A', esc(nom('A')))}<div class="g2"><div>${c('M', 'Només ' + esc(nom('M')), 'Si és diferent')}</div><div>${c('G', 'Només ' + esc(nom('G')), 'Si és diferent')}</div></div>
    <label for="af">Què falta comprar per fer-ho?</label><div class="g2"><input id="af" name="falta" placeholder="Separat per comes" autocomplete="off"><select name="b" aria-label="Botiga">${botigues().map(b => `<option>${esc(b)}</option>`).join('')}</select></div>${peu()}`, f => {
    const l = [];
    for (const q of 'TMGA') { const t = f.get(q).trim(); if (t !== (o[q] || '')) l.push(t ? { op: 'set', id: k + q, v: { t } } : { op: 'del', id: k + q }); }
    l.push(...nousComp(f.get('falta'), f.get('b'), 'set'));
    tanca(); if (l.length) desa(l);
  });
}
function fCole(D, k) {
  const c = cole(D, k) || {}, propi = !!R['cole/' + D + '/' + k], h = horaLlar(k);
  obre(`<h2>${k === 'porta' ? 'Qui el porta' : 'Qui el recull'}, ${DIES[dow(D)]} ${Number(D.slice(8))}</h2>${c.tancat ? `<p class="mut" style="margin-top:8px">Llar tancada: ${esc(c.tancat)}</p>` : ''}<label>Qui</label>${ops('qui', [['M', nom('M')], ['G', nom('G')], ['V', nom('V')], ['W', nom('W')], ['', 'Ningú']], c.qui || '')}<label for="ch">Hora</label><div class="hd">${h ? ops('hd', [['', 'A les ' + h + ', com sempre'], ['1', 'Una altra hora']], c.alt ? '1' : '') : ''}<input id="ch" name="hora" type="time" aria-label="Hora" value="${esc(c.hora || h)}"></div>${peu(propi ? '<button type="button" class="b x" data-a="colehab" data-id="cole/' + D + '/' + k + '">Tornar a l\'habitual</button>' : '')}${botoTanca(D)}`,
    f => { tanca(); desa([{ op: 'set', id: 'cole/' + D + '/' + k, v: { qui: f.get('qui') || '', hora: f.get('qui') && (!h || f.get('hd')) && f.get('hora') !== h ? f.get('hora') : '' } }]); });
}
function fItem(v, D) {
  /* v: element existent, cita de Google (v.g) o esborrany nou */
  v = { ...v, cat: ALT[v.cat] || v.cat };
  const nou = !v.id, goog = !!gen().cal, r = v.rep || {}, cats = Object.entries(CATS).map(c => c[0] === 'fill' ? ['fill', nom('A')] : c);
  const orig = v.g ? { id: v.id, orig: D, origHora: v.hora, dies: v.fi ? num(v.fi) - num(v.data) + 1 : 1 } : null;
  if (v.g) { orig.orig = v.data; }
  obre(`<h2>${nou ? 'Afegir' : 'Editar'}</h2>
    <label for="it">Què?</label><input id="it" name="titol" required maxlength="200" autocomplete="off" value="${esc(v.titol || '')}">
    ${v.g ? '<p class="mut" style="margin-top:8px">Aquesta cita és al Google Calendar.' + (v.rec ? ' Es repeteix: els canvis només afecten aquest dia.' : '') + '</p>' : `<label>Apartat</label>${ops('cat', cats, v.cat || 'pendent')}`}
    <label>Qui?</label>${ops('qui', QUI(v.qui), v.qui || 'T')}
    <div class="g2"><div><label for="id">Dia</label><input id="id" name="data" type="date" value="${esc(v.data || '')}"></div><div><label for="ih">Hora</label><input id="ih" name="hora" type="time" value="${esc(v.hora || '')}"></div></div>
    <div id="fc"><div class="g2"><div><label for="idu">Durada, en minuts</label><input id="idu" name="durada" type="number" min="5" max="10080" value="${v.durada || 60}"></div><div><label for="il">Lloc</label><input id="il" name="lloc" value="${esc(v.lloc || '')}"></div></div></div>
    ${v.g ? '' : `<label for="ir">Es repeteix?</label><select id="ir" name="f">${[['', 'No, només una vegada'], ['d', 'Per dies'], ['s', 'Per setmanes'], ['m', 'Per mesos'], ['a', 'Per anys']].map(o => `<option value="${o[0]}"${(r.f || '') === o[0] ? ' selected' : ''}>${o[1]}</option>`).join('')}</select>
    <div id="fr"><div class="g2"><div><label for="in">Cada quants?</label><input id="in" name="n" type="number" min="1" max="60" value="${r.n || 1}"></div><div><label for="if">Fins quan? (opcional)</label><input id="if" name="fins" type="date" value="${esc(r.fins || '')}"></div></div><div id="fd"><label>Quins dies?</label>${ops('dies', [1, 2, 3, 4, 5, 6, 7].map(d => [String(d), DC[d]]), (r.dies || []).map(String), 'checkbox')}</div><p id="ft" class="mut" style="margin-top:8px"></p></div>
    <label id="fg" class="chk"><input type="checkbox" name="cal"${v.cal ? ' checked' : ''}>També al Google Calendar</label><div id="fn"><label for="ino">Notes</label><input id="ino" name="notes" maxlength="500" value="${esc(v.notes || '')}"></div>`}
    ${peu(nou ? '' : v.g ? `<button type="button" class="b x" data-a="delcita">Esborrar</button>` : `${v.rep && D ? `<button type="button" class="b x" data-a="salta" data-id="${esc(v.id)}" data-d="${D}">Saltar aquest dia</button>` : ''}<button type="button" class="b x" data-a="delitem" data-id="${esc(v.id)}">Esborrar${v.rep ? ' tota la sèrie' : ''}</button>`)}`,
  async f => {
    const g = k => (f.get(k) || '').trim(), cat = v.g ? 'cita' : f.get('cat');
    const o = { titol: g('titol'), qui: f.get('qui'), data: g('data'), hora: g('hora') };
    if (!o.titol) return err('Escriu què és.');
    if (f.get('f')) {
      o.data = o.data || hoy;
      o.rep = { f: f.get('f'), n: Math.max(1, parseInt(f.get('n')) || 1) };
      if (o.rep.f === 's') { o.rep.dies = f.getAll('dies').map(Number); if (!o.rep.dies.length) o.rep.dies = [dow(o.data)]; }
      if (g('fins')) { if (g('fins') < o.data) return err('La data final és anterior a la primera.'); o.rep.fins = g('fins'); }
    }
    if (o.hora && !o.data) o.data = hoy;
    if (['cita', 'visita', 'entreno'].includes(cat) && !o.data) return err('Tria un dia.');
    const alCal = cat === 'cita' && goog;
    if ((alCal || f.get('cal')) && o.rep && ((o.rep.f === 'm' && Number(o.data.slice(8)) > 28) || (o.rep.f === 'a' && o.data.slice(5) === '02-29'))) return err("Al Google Calendar, les repeticions mensuals han de caure entre l'1 i el 28.");
    if (alCal) {
      const dur = parseInt(f.get('durada')) || 60, d = { ...o, qui: o.qui === 'T' ? '' : o.qui, durada: dur, lloc: g('lloc'), ...(orig || {}) };
      const b = $('#dlg .p'); b.disabled = true; b.textContent = 'Desant…';
      try { await api('cita', d); canvis++; if (v.id && !v.g) desa(borra(v.id)); tanca(); toast('Desat al Google Calendar'); carrega(true); }
      catch (e) { b.disabled = false; b.textContent = 'Desar'; err(e.message || 'No s\'ha pogut desar'); }
      return;
    }
    o.cat = cat; if (g('notes')) o.notes = g('notes'); if (f.get('cal') && o.data) o.cal = true;
    if (cat === 'cita' && g('lloc')) o.lloc = g('lloc');
    if (v.exc && o.rep) o.exc = v.exc;
    tanca(); desa([{ op: 'set', id: 'item/' + (v.id || uid()), v: o }]);
  });
  D_.dataset.cita = v.g ? JSON.stringify({ ...orig, rec: v.rec, titol: v.titol }) : '';
  const veu = () => {
    const F = new FormData($('#dlg form')), cat = v.g ? 'cita' : F.get('cat'), rf = F.get('f');
    $('#fc').hidden = cat !== 'cita';
    if (v.g) return;
    $('#fr').hidden = !rf; $('#fd').hidden = rf !== 's'; $('#fg').hidden = !goog || cat === 'cita' || !(F.get('data') || rf); $('#fn').hidden = cat === 'cita' && goog;
    if (rf) { const x = { data: F.get('data') || hoy, rep: { f: rf, n: parseInt(F.get('n')) || 1, dies: F.getAll('dies').map(Number), fins: F.get('fins') } }; if (rf === 's' && !x.rep.dies.length) x.rep.dies = [dow(x.data)]; $('#ft').textContent = repText(x) + '.'; }
  };
  $('#dlg form').addEventListener('input', veu); veu();
  if (nou) $('#it').focus();
}
function fCompra(id) {
  const x = R[id];
  obre(`<h2>Editar producte</h2><label for="xt">Producte</label><input id="xt" name="t" required value="${esc(x.t)}"><label for="xb">Botiga</label><select id="xb" name="b">${[...new Set([...botigues(), x.b])].map(b => `<option${b === x.b ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select>
    <label>Quan?</label>${ops('quan', [['set', 'Aquesta setmana'], ['mes', 'Compres pendents']], x.quan)}
    <label class="chk"><input type="checkbox" name="sempre"${x.sempre ? ' checked' : ''}>És habitual, guarda'l per a altres setmanes</label><label class="chk"><input type="checkbox" name="fill"${x.fill ? ' checked' : ''}>És per a ${esc(nom('A'))}</label>${peu(`<button type="button" class="b x" data-a="cdel" data-id="${esc(id)}">Esborrar</button>`)}`,
    f => { if (!f.get('t').trim()) return err('Escriu el producte.'); tanca(); desa([{ op: 'set', id, v: { ...x, t: f.get('t').trim(), b: f.get('b'), quan: f.get('quan'), sempre: !!f.get('sempre'), fill: !!f.get('fill') } }]); });
}
const nousComp = (t, b, q) => String(t || '').split(/[,\n]/).map(s => s.trim()).filter(Boolean).map(s => {
  const k = Object.keys(R).find(k => k.startsWith('compra/') && R[k].t.toLowerCase() === s.toLowerCase() && (R[k].est !== 'cal'));
  return k ? { op: 'set', id: k, v: { ...R[k], est: 'cal', b, quan: q } } : { op: 'set', id: 'compra/' + uid(), v: { t: s, b, quan: q, est: 'cal' } };
});
const borra = id => [{ op: 'del', id: 'item/' + id }, ...Object.keys(R).filter(k => k.startsWith('fet/' + id + '/')).map(k => ({ op: 'del', id: k }))];

/* ---- Accions ---- */
const A = {
  ves: d => { vista = d.v; pinta(); scrollTo(0, 0); if (vista === 'setmana') aDia(); },
  meu: () => { meu = !meu; pinta(); },
  set: d => { dl = Number(d.n) ? mes(dl, Number(d.n)) : dilluns(hoy); pinta(); carrega(); if (d.n === '0' && vista === 'setmana') aDia(); },
  filtre: d => { filtre = d.f; pinta(); }, quan: d => { quan = d.q; pinta(); }, segm: d => { segm = d.s; pinta(); },
  apat: d => fApat(d.d, d.m), cole: d => fCole(d.d, d.k),
  colehab: d => { tanca(); desa([{ op: 'del', id: d.id }]); },
  nou: d => {
    if (!d.c && !d.r && !d.d) return fFrase();
    const c = d.c || (vista === 'fill' ? 'fill' : 'pendent');
    fItem({ cat: c, qui: d.q || (c === 'fill' ? 'A' : c === 'entreno' ? jo : 'T'), data: d.d || (d.r || vista === 'avui' ? hoy : ''), rep: d.r ? { f: 's', n: 1, dies: [dow(hoy)] } : null });
  },
  item: d => { const v = R['item/' + d.id]; if (v) fItem({ id: d.id, ...v }, d.d && v.rep ? d.d : ''); },
  cita: d => { const c = cites.find(c => c.id === d.id && c.data <= d.d && c.fi >= d.d && (!d.h || c.hora === d.h)); if (c) fItem({ ...c, g: 1 }, c.data); },
  fet: d => { const i = { id: d.id, ...R['item/' + d.id] }, k = fetId(i, d.d); desa([R[k] ? { op: 'del', id: k } : { op: 'set', id: k, v: { q: jo, d: hoy } }, ...lligat(i, d.d, !R[k])], R[k] ? '' : 'Fet: ' + i.titol); },
  salta: d => { const v = clon(R['item/' + d.id]); v.exc = [...(v.exc || []), d.d]; tanca(); desa([{ op: 'set', id: 'item/' + d.id, v }], 'Saltat el ' + dm(d.d)); },
  delitem: d => { const t = R['item/' + d.id].titol; tanca(); desa(borra(d.id), 'Esborrat: ' + t); },
  delcita: () => {
    const c = JSON.parse(D_.dataset.cita);
    obre(`<h2>Esborrar «${esc(c.titol)}» del Google Calendar?</h2><p style="margin-top:8px">Desapareixerà per a tots els qui comparteixen el calendari.</p>${c.rec ? `<label>Què vols esborrar?</label>${ops('s', [['', 'Només aquest dia'], ['1', 'Tota la sèrie']], '')}` : ''}<p class="err" hidden></p><div class="peu"><button class="b p">Esborrar</button><button type="button" class="b" data-a="tanca">Cancel·lar</button></div>`, async f => {
      const b = $('#dlg .p'); b.disabled = true;
      try { await api('citaDel', { ...c, serie: !!f.get('s') }); canvis++; tanca(); toast('Cita esborrada'); carrega(true); } catch (e) { b.disabled = false; err(e.message); }
    });
  },
  tanca,
  copia: () => {
    const l = [];
    for (let n = 0; n < 7; n++) for (const m of ['dinar', 'sopar']) { const D = mes(dl, n), a = apat(D, m), p = apat(mes(D, -7), m); if (!Object.keys(a).length) for (const q in p) l.push({ op: 'set', id: 'apat/' + D + '/' + m + '/' + q, v: { t: p[q] } }); }
    l.length ? desa(l, 'Àpats copiats') : toast('No hi ha res per copiar');
  },
  cfet: d => { const x = R[d.id]; desa([{ op: 'set', id: d.id, v: { ...x, est: x.est === 'fet' ? 'cal' : 'fet' } }]); },
  cedit: d => fCompra(d.id), torna: d => desa([{ op: 'set', id: d.id, v: { ...R[d.id], est: 'cal', quan: 'set' } }]),
  cdel: d => { tanca(); desa([{ op: 'del', id: d.id }], 'Producte esborrat'); },
  treu: () => desa(Object.keys(R).filter(k => k.startsWith('compra/') && R[k].quan === quan && R[k].est === 'fet').map(k => R[k].sempre ? { op: 'set', id: k, v: { ...R[k], est: 'casa' } } : { op: 'del', id: k }), 'Llista neta'),
  buida: () => desa(items().filter(i => !i.rep && !['cita', 'visita', 'entreno'].includes(i.cat) && esFet(i)).slice(0, 140).flatMap(i => borra(i.id)), 'Fets esborrats'),
  nota: () => { const nota = $('#na').value; net(); desa([{ op: 'set', id: 'cfg/fill', v: { nota } }]); },
  copialk: async d => { const e = $('#lk' + d.q); e.select(); try { await navigator.clipboard.writeText(e.value); toast('Enllaç copiat'); } catch (x) { let ok = false; try { ok = document.execCommand('copy'); } catch (y) {} toast(ok ? 'Enllaç copiat' : 'Copia l\'enllaç seleccionat'); } },
  nclau: () => obre(`<h2>Crear enllaços nous?</h2><p style="margin-top:8px">Els enllaços d'ara deixaran de funcionar i caldrà tornar-los a enviar.</p>${peu().replace('Desar', 'Crear-ne de nous')}`, async () => { try { ACC.c = await api('novaClau'); desaAcc(); tanca(); pinta(); toast('Enllaços nous creats'); } catch (e) { err(e.message); } }),
  cals: async () => {
    $('#cals').innerHTML = '<p class="mut" style="margin-top:10px">Buscant calendaris…</p>';
    try { const l = await api('calendaris'); $('#cals').innerHTML = l.map(c => `<p style="margin-top:8px"><button class="b" data-a="calok" data-id="${esc(c.id)}" data-n="${esc(c.nom)}">${esc(c.nom)}</button></p>`).join(''); } catch (e) { $('#cals').innerHTML = `<p class="err">${esc(e.message)}</p>`; }
  },
  calok: d => { $('#cals').innerHTML = ''; desa([{ op: 'set', id: 'cfg/gen', v: { ...gen(), cal: d.id, calNom: d.n } }]); toast('Calendari connectat'); },
  recarrega: () => carrega()
};
function aDia() { const e = $('#d' + hoy); if (e && e.offsetParent) e.scrollIntoView(); }
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && A[b.dataset.a]) { e.preventDefault(); A[b.dataset.a](b.dataset); } });
document.addEventListener('submit', e => {
  e.preventDefault();
  const k = e.target.dataset.f;
  if (e.target.closest('dialog')) return onSub(new FormData(e.target));
  if (k === 'compra') { const l = nousComp($('#cn').value, $('#cb').value, quan); $('#cn').value = ''; net(); if (l.length) desa(l); $('#cn').focus(); }
  if (k === 'pend') { const t = $('#pn').value.trim(); $('#pn').value = ''; net(); if (t) desa([{ op: 'set', id: 'item/' + uid(), v: { cat: 'pendent', titol: t, qui: 'T' } }]); $('#pn').focus(); }
  if (k === 'ajust') {
    const c = { porta: {}, recull: {} }, noms = {}, v = i => document.getElementById(i).value.trim();
    for (const q of 'MGAVW') noms[q] = v('n-' + q) || q;
    for (const p in c) for (let d = 1; d < 6; d++) if (v(`c-${p}-${d}-q`)) c[p][d] = { qui: v(`c-${p}-${d}-q`), hora: '' };
    const b = [...new Set(v('n-bot').split('\n').map(s => s.trim()).filter(Boolean))], prep = v('n-prep'); net();
    desa([{ op: 'set', id: 'cfg/gen', v: { ...gen(), noms, prep, hp: v('n-hp'), hr: v('n-hr') } }, ...novaRutina(c), { op: 'set', id: 'cfg/botigues', v: b.length ? b : ['Supermercat'] }]); toast('Ajustos desats');
  }
});


