/* ---- Peces ---- */
function apatHTML(D, m, amb) {
  const o = apat(D, m), p = [];
  if (o.T) p.push(esc(o.T));
  for (const q of 'MGA') if (o[q] && (q !== 'A' || amb)) p.push(`<span class="q ${q}">${esc(nom(q))}</span> ${esc(o[q])}`);
  return p.join('<br>');
}
function fila(i, extra) {
  const D = i.D || i.data, f = !i.g && esFet(i, D);
  const sub = [quiTag(i.qui), extra || '', i.lloc ? esc(i.lloc) : '', i.notes ? esc(i.notes) : ''].filter(Boolean).join(' · ');
  const tx = `<button class="tx" data-a="${i.g ? 'cita' : 'item'}" data-id="${esc(i.id)}" data-d="${esc(D || '')}" data-h="${esc(i.hora || '')}"><span>${i.hora ? `<time>${esc(i.hora)}</time>` : ''}${esc(i.titol)}</span>${sub ? `<small>${sub}</small>` : ''}</button>`;
  if (i.g || i.cat === 'visita' || i.cat === 'cita') return `<div class="it no">${tx}</div>`;
  return `<div class="it${f ? ' fet' : ''}${extra && extra.startsWith('Endarrerit') ? ' late' : ''}"><button class="ck" role="checkbox" aria-checked="${f}" aria-label="Fet: ${esc(i.titol)}" data-a="fet" data-id="${esc(i.id)}" data-d="${esc(D || '')}"></button>${tx}</div>`;
}
const cap = (t, s, dreta) => `<div class="cap"><div class="sp"><h1>${t}</h1>${s ? `<p>${s}</p>` : ''}</div>${dreta || ''}</div>`;
const avisCal = () => calError ? `<p class="err">Google Calendar: ${esc(calError)}</p>` : !gen().cal ? `<p class="mut">Encara no hi ha calendari connectat. <button class="b x" data-a="ves" data-v="ajustos">Triar-lo a Ajustos</button></p>` : '';

/* ---- Vistes ---- */
const V = {
  avui() {
    const D = hoy, vol = i => !meu || !i.qui || i.qui === 'T' || i.qui === jo;
    const tot = delDia(D).filter(vol), hora = tot.filter(i => i.hora || i.cat === 'cita' || i.cat === 'visita'), altres = tot.filter(i => !hora.includes(i));
    const late = [];
    for (const i of items()) {
      if (['entreno', 'visita', 'cita'].includes(i.cat) || !i.data || !vol(i)) continue;
      if (!i.rep) { if (i.data < D && !esFet(i)) late.push({ ...i, D: i.data }); }
      else if (!i.hora && !cau(i, D)) for (let n = 1; n < 8; n++) { const x = mes(D, -n); if (cau(i, x)) { if (!esFet(i, x)) late.push({ ...i, D: x }); break; } }
    }
    const men = m => { const h = apatHTML(D, m); return `<button data-a="apat" data-d="${D}" data-m="${m}"><small>${m === 'dinar' ? 'Dinar' : 'Sopar' + (gen().prep ? ', a preparar a les ' + esc(gen().prep) : '')}</small><strong>${h || '<span class="mut">Per decidir</span>'}</strong></button>`; };
    const ar = (k, t) => `<button data-a="cole" data-d="${D}" data-k="${k}"><small>${t}</small><strong>${coleText(cole(D, k)) || '–'}</strong></button>`;
    const am = m => `<button data-a="apat" data-d="${D}" data-m="${m}"><small>${maj(m)}</small>${esc(apat(D, m).A || 'Per decidir')}</button>`;
    return cap(maj(DIES[dow(D)]) + ', ' + dm(D), '', `<button class="b" data-a="meu" aria-pressed="${meu}">${meu ? 'Només el meu' : 'De tota la família'}</button><button class="b nomob" data-a="ves" data-v="ajustos">Ajustos</button>`) + avisCal() +
      `<div class="avui"><div><section class="fil"><h2>${esc(nom('A'))}</h2>${ar('porta', 'El porta')}${ar('recull', 'El recull')}${am('dinar')}${am('sopar')}</section><section class="menu">${men('dinar')}${men('sopar')}</section></div>
      <div>${late.length ? `<section class="sec"><h2>Ha quedat pendent</h2>${late.map(i => fila(i, 'Endarrerit, era ' + DIES[dow(i.D)] + ' ' + dm(i.D))).join('')}</section>` : ''}
      <section class="sec"><h2>Agenda</h2>${hora.map(i => fila(i, i.cat !== 'cita' ? CATS[i.cat] : '')).join('') || '<p class="mut">Res amb hora avui.</p>'}</section>
      <section class="sec"><h2>Per fer avui</h2>${altres.map(i => fila(i, CATS[i.cat])).join('') || '<p class="mut">Cap tasca per avui.</p>'}</section>${entrAvui()}</div></div>`;
  },
  setmana() {
    const ds = [0, 1, 2, 3, 4, 5, 6].map(n => mes(dl, n));
    const files = [['dinar', 'Dinar'], ['sopar', 'Sopar'], ['cole', nom('A')], ['entreno', 'Workouts'], ['cita', 'Cites'], ['visita', 'Visites'], ['compra', 'Comprar'], ['casa', 'Casa'], ['pendent', 'Pendents']]
      .filter(f => filtre === 'tot' || f[0] === filtre || (filtre === 'apats' && (f[0] === 'dinar' || f[0] === 'sopar')) || (filtre === 'fill' && f[0] === 'cole'));
    const cel = (D, k) => {
      if (k === 'dinar' || k === 'sopar') { const h = apatHTML(D, k, 1); return `<button class="${h ? 'e' : 'mes1'}" data-a="apat" data-d="${D}" data-m="${k}" aria-label="${maj(k)} ${DIES[dow(D)]}">${h || '+'}</button>`; }
      let h = '', cat = k;
      if (k === 'cole') { cat = 'fill'; for (const [c, t] of [['porta', 'Porta'], ['recull', 'Recull']]) { const x = coleText(cole(D, c)); if (x) h += `<button class="e" data-a="cole" data-d="${D}" data-k="${c}">${t} ${x}</button>`; } }
      h += delDia(D, cat).map(i => `<button class="e${!i.g && esFet(i, D) ? ' ok' : ''}" data-a="${i.g ? 'cita' : 'item'}" data-id="${esc(i.id)}" data-d="${D}" data-h="${esc(i.hora || '')}">${i.hora ? `<time>${esc(i.hora)}</time> ` : ''}${esc(i.titol)} ${quiTag(i.qui)}</button>`).join('');
      return h + (k === 'entreno' ? entrDia(D) : '') + `<button class="mes1" data-a="nou" data-c="${cat}" data-d="${D}" aria-label="Afegir a ${esc(CATS[cat])}, ${DIES[dow(D)]}">+</button>`;
    };
    const chips = [['tot', 'Tot'], ['apats', 'Àpats'], ['fill', nom('A')], ['entreno', 'Workouts'], ['cita', 'Cites'], ['visita', 'Visites'], ['compra', 'Comprar'], ['casa', 'Casa'], ['pendent', 'Pendents']];
    const fi = ds[6];
    return cap('Setmana', 'Del ' + (dl.slice(5, 7) === fi.slice(5, 7) ? Number(dl.slice(8)) : dm(dl)) + ' al ' + dm(fi),
      `<div class="row"><button class="b" data-a="set" data-n="-7" aria-label="Setmana anterior">Anterior</button><button class="b" data-a="set" data-n="0">Avui</button><button class="b" data-a="set" data-n="7" aria-label="Setmana següent">Següent</button></div>`) + avisCal() +
      `<div class="chips">${chips.map(c => `<button data-a="filtre" data-f="${c[0]}" aria-pressed="${filtre === c[0]}">${esc(c[1])}</button>`).join('')}</div>
      <div class="w"><div class="h"></div>${ds.map(D => `<div class="h${D === hoy ? ' hui' : ''}">${maj(DIES[dow(D)])} ${Number(D.slice(8))}</div>`).join('')}${files.map(f => `<div class="r">${esc(f[1])}</div>` + ds.map(D => `<div class="c${D === hoy ? ' hui2' : ''}">${cel(D, f[0])}</div>`).join('')).join('')}</div>
      <div class="dm">${ds.map(D => `<section class="dia${D === hoy ? ' hui' : ''}" id="d${D}"><h2>${maj(DIES[dow(D)])} ${Number(D.slice(8))}</h2>${files.filter(f => filtre !== 'tot' || f[0] === 'dinar' || f[0] === 'sopar' || cel(D, f[0]).includes('class="e')).map(f => `<div class="dl"><span>${esc(f[1])}</span><div>${cel(D, f[0])}</div></div>`).join('')}</section>`).join('')}</div>
      ${filtre === 'tot' || filtre === 'apats' ? `<div class="row" style="margin-top:18px"><button class="b" data-a="proposta" data-s="${dl}">Proposta de compra d'aquests àpats</button><button class="b" data-a="copia">Omplir els àpats buits amb els de la setmana anterior</button></div>` : ''}`;
  },
  compra() {
    const l = Object.keys(R).filter(k => k.startsWith('compra/')).map(k => ({ id: k, ...R[k] }));
    const act = l.filter(x => x.quan === quan && x.est !== 'casa'), hab = l.filter(x => x.est === 'casa'), fets = act.filter(x => x.est === 'fet');
    const bs = [...new Set([...botigues(), ...act.map(x => x.b)])].filter(b => act.some(x => x.b === b));
    const f = x => `<div class="it${x.est === 'fet' ? ' fet' : ''}"><button class="ck" role="checkbox" aria-checked="${x.est === 'fet'}" aria-label="Comprat: ${esc(x.t)}" data-a="cfet" data-id="${esc(x.id)}"></button><button class="tx" data-a="cedit" data-id="${esc(x.id)}"><span>${esc(x.t)}</span>${x.sempre || x.fill ? `<small>${[x.fill ? quiTag('A') : '', x.sempre ? 'Habitual' : ''].filter(Boolean).join(' · ')}</small>` : ''}</button></div>`;
    return cap('Compra', quan === 'set' ? 'El que falta aquesta setmana, per botiga' : 'Coses que cal comprar algun dia, sense pressa', `<div class="row"><button class="b" data-a="proposta">Proposta segons el menú</button>${fets.length ? `<button class="b" data-a="treu">Treure els comprats (${fets.length})</button>` : ''}</div>`) +
      `<div class="chips"><button data-a="quan" data-q="set" aria-pressed="${quan === 'set'}">Aquesta setmana</button><button data-a="quan" data-q="mes" aria-pressed="${quan === 'mes'}">Compres pendents</button></div>
      <form class="add" data-f="compra"><input id="cn" placeholder="Llet, ous, alvocats…" aria-label="Productes, separats per comes" autocomplete="off"><select id="cb" aria-label="Botiga">${botigues().map(b => `<option>${esc(b)}</option>`).join('')}</select><button class="b p">Afegir</button></form>
      <div class="cols">${bs.map(b => `<section class="sec"><h2>${esc(b)}</h2>${act.filter(x => x.b === b).sort((a, b) => (a.est === 'fet') - (b.est === 'fet') || a.t.localeCompare(b.t)).map(f).join('')}</section>`).join('') || '<p class="mut">La llista és buida.</p>'}</div>
      ${hab.length && quan === 'set' ? `<section class="sec"><h2>Habituals</h2><p class="mut" style="margin-bottom:8px">Toca'n un quan s'acabi i torna a la llista.</p><div class="row">${hab.sort((a, b) => a.t.localeCompare(b.t)).map(x => `<button class="b" data-a="torna" data-id="${esc(x.id)}">${esc(x.t)}</button>`).join('')}</div></section>` : ''}`;
  },
  pendents() {
    const l = items(), seg = [['fer', 'Per fer'], ['rep', 'Es repeteixen'], ['fets', 'Fets']];
    const un = l.filter(i => !i.rep && !['cita', 'visita', 'entreno'].includes(i.cat));
    let h = '';
    if (segm === 'fer') {
      const o = un.filter(i => !esFet(i)), s = o.filter(i => !i.data).sort(perHora), d = o.filter(i => i.data).sort((a, b) => a.data.localeCompare(b.data));
      h = `<form class="add s" data-f="pend"><input id="pn" placeholder="Què s'ha de fer?" aria-label="Nou pendent" autocomplete="off"><button class="b p">Afegir</button></form>
      <div class="avui"><section class="sec"><h2>Sense data</h2>${s.map(i => fila(i, i.cat !== 'pendent' ? CATS[i.cat] : '')).join('') || '<p class="mut">Res pendent.</p>'}</section><section class="sec"><h2>Amb data</h2>${d.map(i => fila({ ...i, D: i.data }, i.data < hoy ? 'Endarrerit, era ' + dm(i.data) : maj(DIES[dow(i.data)]) + ' ' + dm(i.data))).join('') || '<p class="mut">Cap tasca amb data.</p>'}</section></div>`;
    } else if (segm === 'rep') {
      const r = l.filter(i => i.rep);
      h = `<p style="margin-bottom:18px"><button class="b p" data-a="nou" data-r="1">Nova tasca que es repeteix</button></p>` + (Object.keys(CATS).filter(c => r.some(i => i.cat === c)).map(c => `<section class="sec"><h2>${CATS[c]}</h2>${r.filter(i => i.cat === c).sort(perHora).map(i => `<div class="it no"><button class="tx" data-a="item" data-id="${esc(i.id)}"><span>${esc(i.titol)}</span><small>${[quiTag(i.qui), esc(repText(i)), esc(i.hora || '')].filter(Boolean).join(' · ')}</small></button></div>`).join('')}</section>`).join('') || '<p class="mut">Encara no hi ha res que es repeteixi.</p>');
    } else {
      const f = un.filter(i => esFet(i)).sort((a, b) => (R[fetId(b)].d || '').localeCompare(R[fetId(a)].d || ''));
      h = (f.length ? `<p style="margin-bottom:12px"><button class="b" data-a="buida">Esborrar els fets</button></p>` : '') + `<section class="sec">${f.map(i => fila(i, 'Fet el ' + dm(R[fetId(i)].d))).join('') || '<p class="mut">Encara no hi ha res fet.</p>'}</section>`;
    }
    return cap('Pendents') + `<div class="chips">${seg.map(s => `<button data-a="segm" data-s="${s[0]}" aria-pressed="${segm === s[0]}">${s[1]}</button>`).join('')}</div>` + h;
  },
  fill() {
    const ds = [0, 1, 2, 3, 4, 5, 6].map(n => mes(dl, n)), seg = i => i.cat === 'fill' || i.qui === 'A';
    const prox = [];
    for (let n = 0; n < 7; n++) { const D = mes(dl, n); prox.push(...delDia(D).filter(seg)); }
    const un = items().filter(i => seg(i) && !i.data && !esFet(i)), comp = Object.keys(R).filter(k => k.startsWith('compra/') && R[k].fill && R[k].est === 'cal');
    const b = (D, k, t) => `<button data-a="cole" data-d="${D}" data-k="${k}"><small>${t}</small>${coleText(cole(D, k)) || '–'}</button>`;
    return cap(esc(nom('A')), 'Setmana del ' + dm(dl), `<div class="row"><button class="b" data-a="set" data-n="-7">Anterior</button><button class="b" data-a="set" data-n="0">Avui</button><button class="b" data-a="set" data-n="7">Següent</button></div>`) +
      `<h2 style="margin-bottom:10px">Qui el porta i qui el recull</h2><div class="cole">${ds.map(D => `<div class="${D === hoy ? 'hui' : ''}"><b>${maj(DC[dow(D)])} ${Number(D.slice(8))}</b>${b(D, 'porta', 'Porta')}${b(D, 'recull', 'Recull')}</div>`).join('')}</div>
      <div class="avui"><div><section class="sec"><h2>Què menja</h2>${ds.map(D => `<div class="it no" style="grid-template-columns:44px 1fr 1fr"><b>${maj(DC[dow(D)])}</b>${['dinar', 'sopar'].map(m => `<button class="tx" data-a="apat" data-d="${D}" data-m="${m}"><small>${maj(m)}</small>${esc(apat(D, m).A || '–')}</button>`).join('')}</div>`).join('')}</section></div>
      <div><section class="sec"><div class="row"><h2 class="sp">Cites i tasques</h2><button class="b" data-a="nou" data-c="fill" data-q="A">Afegir</button></div>${prox.map(i => fila(i, maj(DIES[dow(i.D)]) + ' ' + Number(i.D.slice(8)))).join('') + un.map(i => fila(i, 'Sense data')).join('') || '<p class="mut">Res aquesta setmana.</p>'}</section>
      ${comp.length ? `<section class="sec"><h2>Li hem de comprar</h2><p>${comp.map(k => esc(R[k].t)).join(', ')}</p></section>` : ''}
      <section class="sec"><h2>Notes</h2><p class="mut" style="margin-bottom:8px">Talles, telèfon de la pediatra, el que cal portar a la llar…</p><textarea id="na" aria-label="Notes">${esc((R['cfg/fill'] || {}).nota || '')}</textarea><p style="margin-top:8px"><button class="b" data-a="nota">Desar les notes</button></p></section></div></div>`;
  },
  ajustos() {
    const g = gen(), c = R['cfg/cole'] || {}, os = (k, d) => { const v = (c[k] || {})[d] || {}; return `<select id="c-${k}-${d}-q" aria-label="${k} ${DIES[d]}, qui"><option value="">–</option>${['M', 'G', 'V', 'W'].map(q => `<option value="${q}"${v.qui === q ? ' selected' : ''}>${esc(nom(q))}</option>`).join('')}</select><input id="c-${k}-${d}-h" type="time" aria-label="${k} ${DIES[d]}, hora" value="${esc(v.hora || '')}">`; };
    const altre = jo === 'M' ? 'G' : 'M', link = q => location.origin + location.pathname + '#s=' + ACC.s + '&c=' + ACC.c + '&q=' + q;
    return cap('Ajustos') + `<div class="aj"><section class="sec"><h2>Compartir</h2>${[altre, jo].map(q => `<label for="lk${q}">Enllaç personal per a ${esc(nom(q))}</label><div class="add s" style="margin:0"><input id="lk${q}" readonly value="${esc(link(q))}"><button class="b" data-a="copialk" data-q="${q}">Copiar</button></div>`).join('')}<p class="mut" style="margin-top:8px">Aquests enllaços fan de clau: qui en tingui un pot veure i canviar el pla. No els publiqueu enlloc.</p><button class="b x" data-a="nclau">Anul·lar els enllaços actuals i crear-ne de nous</button></section>
      <section class="sec"><h2>Google Calendar</h2><p style="margin:6px 0">${g.cal ? 'Connectat a <b>' + esc(g.calNom) + '</b>' : 'Sense connectar'}</p><button class="b" data-a="cals">${g.cal ? 'Canviar de calendari' : 'Triar el calendari compartit'}</button><div id="cals"></div></section>
      <form data-f="ajust"><section class="sec"><h2>Noms</h2><div class="g2">${['M', 'G', 'A', 'V', 'W'].map(q => `<div><label for="n-${q}">${{ M: 'Persona M', G: 'Persona G', A: 'Fill', V: 'Avis', W: 'Altres avis' }[q]}</label><input id="n-${q}" value="${esc(nom(q))}"></div>`).join('')}<div><label for="n-prep">Hora de preparar el sopar</label><input id="n-prep" type="time" value="${esc(g.prep || '')}"></div></div></section>
      <section class="sec"><h2>Portar i recollir, setmana habitual</h2><p class="mut" style="margin:6px 0 10px">S'aplica cada setmana. Un dia concret el pots canviar des de la setmana.</p><div class="ct"><span></span><b style="grid-column:span 2">El porta</b><b style="grid-column:span 2">El recull</b>${[1, 2, 3, 4, 5].map(d => `<b>${maj(DC[d])}</b>${os('porta', d)}${os('recull', d)}`).join('')}</div></section>
      <section class="sec"><label for="n-bot">Botigues, una per línia</label><textarea id="n-bot">${esc(botigues().join('\n'))}</textarea></section><button class="b p">Desar els ajustos</button></form></div>`;
  }
};
const NAV = [['avui', 'Avui'], ['setmana', 'Setmana'], ['compra', 'Compra'], ['pendents', 'Pendents'], ['entrenos', 'Workouts'], ['fill', ''], ['ajustos', 'Ajustos']];
function pinta() {
  if (!carregat) { if (falla) $('#main').innerHTML = `<h1>No s'ha pogut obrir</h1><p class="err">${esc(falla)}</p><p style="margin-top:16px"><button class="b p" data-a="recarrega">Tornar-ho a provar</button></p>`; return; }
  const n = Object.keys(R).filter(k => k.startsWith('compra/') && R[k].quan === 'set' && R[k].est === 'cal').length;
  $('#nav').innerHTML = '<b>Casa</b>' + NAV.map(v => `<button data-a="ves" data-v="${v[0]}" class="${v[0] === 'ajustos' ? 'end' : ''}"${vista === v[0] ? ' aria-current="page"' : ''}>${esc(v[1] || nom('A'))}${v[0] === 'compra' && n ? `<i>${n}</i>` : ''}</button>`).join('');
  const m = $('#main'), a = document.activeElement, act = a && m.contains(a) ? a.id : '', sel = act && a.selectionStart != null ? [a.selectionStart, a.selectionEnd] : 0;
  const mateixa = m.dataset.v === vista, vals = {}, sc = $$('#main .chips').map(c => c.scrollLeft);
  if (mateixa) $$('#main input,#main textarea,#main select').forEach(e => { if (e.id && e.id !== 'lk' && (e.dataset.toc || e.id === 'cb')) vals[e.id] = e.value; });
  const cl = mateixa && $('#cals') ? $('#cals').innerHTML : '';
  m.innerHTML = V[vista](); m.dataset.v = vista;
  for (const k in vals) { const e = document.getElementById(k); if (e) { e.value = vals[k]; e.dataset.toc = 1; } }
  if (cl) $('#cals').innerHTML = cl;
  $$('#main .chips').forEach((c, i) => c.scrollLeft = mateixa ? sc[i] || 0 : 0);
  if (act) { const e = document.getElementById(act); if (e) { e.focus({ preventScroll: true }); if (sel) try { e.setSelectionRange(...sel); } catch (x) {} } }
  $('#mes').hidden = ['ajustos', 'compra', 'entrenos'].includes(vista);
  const pl = new Set(R['cfg/plats'] || []); for (const k in R) if (k.startsWith('apat/')) pl.add(R[k].t);
  if ($('#plats').children.length !== pl.size) $('#plats').innerHTML = [...pl].map(p => `<option value="${esc(p)}">`).join('');
}
$('#main').addEventListener('input', e => { if (e.target.id) e.target.dataset.toc = 1; });
const net = () => $$('#main [data-toc]').forEach(e => delete e.dataset.toc);
