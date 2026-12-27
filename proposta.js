/* ---- Proposta de compra a partir dels àpats de la setmana ----
   Cada plat s'interpreta pel nom ("Llenties + tofu"). Si algú apunta què porta, mana el que ha apuntat (cfg/receptes). */
const PORTA = [
  [/amanida(?!.*caprese)/, 'enciam, tomàquets, cogombre'], [/caprese/, 'tomàquets, mozzarella, alfàbrega'], [/amanida.*complet/, 'ous, tonyina en llauna, olives'],
  [/pasta (de )?llenties/, 'pasta de llenties, tomàquet triturat'], [/rellena|farcida|pastaka|tortelloni|ravioli/, 'pasta fresca farcida'],
  [/^(?!.*(rellena|farcida|pastaka|pasta (de )?llenties|pasta de sopa)).*(pasta|macarr|espagu|spagu|tallarin)/, 'pasta'], [/macarr|bolonye/, 'tomàquet triturat, carn picada'],
  [/carbonara/, 'pasta, bacó, ous, parmesà'], [/frutti/, 'barreja de marisc, tomàquet triturat'], [/gnocc|nyoqui/, 'nyoquis'], [/lasany/, 'plaques de lasanya, carn picada, tomàquet triturat, beixamel'],
  [/canelons/, 'canelons'], [/pizz/, 'base de pizza, mozzarella, tomàquet triturat'], [/focacc/, 'focaccia'], [/fideu/, 'fideus, brou de peix, gambes, sípia'],
  [/arr[oò]s|poke/, 'arròs'], [/poke/, 'salmó, alvocat, edamame, cogombre'], [/sushi/, 'arròs de sushi, alga nori, salmó, alvocat, cogombre'],
  [/riss?otto/, 'arròs, xampinyons, parmesà, ceba'], [/quinoa/, 'quinoa'], [/saltejat/, 'carbassó, pastanaga'], [/cous ?cous|cusc[uú]s/, 'cuscús, carbassó, pastanaga'],
  [/jitas/, 'tortilles de blat, pebrot vermell, pebrot verd, ceba, alvocat'], [/^fajitas|burrijitas/, 'pit de pollastre'], [/veggiejitas|heura/, 'heura'],
  [/cigrons|garbanzo/, 'cigrons cuits'], [/^(?!.*(dahl|pasta (de )?llenties)).*(llenties|lentejas)/, 'llenties cuites'], [/dahl/, 'llenties vermelles, llet de coco, ceba'], [/llegums/, 'llegums cuits'],
  [/mong(eta|etes)?\.? tendr/, 'mongeta tendra'], [/patat/, 'patates'], [/br[oò]quil|br[oò]coli/, 'bròquil'], [/coliflor/, 'coliflor'], [/espinac/, 'espinacs'], [/trinxat/, 'col, patates, bacó'],
  [/^(?!.*(pur[eé]|crema)).*verdur/, 'verdura variada'], [/samfaina|fritada|escalivada/, 'albergínia, pebrot vermell, ceba'], [/samfaina|fritada/, 'carbassó, tomàquets'], [/carbassa/, 'carbassa'], [/carbass[oó](?![a-z])/, 'carbassó'], [/porro/, 'porros'],
  [/pur[eé]|crema/, 'patates, porros'], [/pur[eé](?!.*carbass)|crema de verd/, 'carbassó, pastanaga'], [/thai/, 'llet de coco, carbassa'], [/pebrot/, 'pebrot vermell'], [/\bceba/, 'ceba'], [/tom[aà]quet/, 'tomàquets'],
  [/alvocat|aguacate/, 'alvocat'], [/mango/, 'mango'], [/edam/, 'edamame'], [/hummus/, 'hummus'],
  [/caldo|brou|sop(a|ita)\b/, 'brou, pasta de sopa'], [/(caldo|sopa) complet/, 'pastanaga, pit de pollastre, patates'], [/gazpa|gaspa/, 'gaspatxo'], [/gyoz/, 'gyozes'],
  [/truit|\bous?\b/, 'ous'], [/truita (de )?patat/, 'patates, ceba'], [/tofu/, 'tofu'], [/bacon|bac[oó](?![a-z])/, 'bacó'], [/frankfurt/, 'salsitxes, pa de frankfurt'], [/salxi|salsi/, 'salsitxes'],
  [/alemany/, 'pollastre alemany'], [/cuixes/, 'cuixes de pollastre'], [/^(?!.*(alemany|cuixes|burg)).*(pollo|pollastre)/, 'pit de pollastre'], [/burg|hamburg/, 'hamburgueses'],
  [/picada/, 'carn picada'], [/\bcarn\b(?! picada)/, 'carn'], [/\bllom\b/, 'llom de porc'], [/mitjan/, 'mitjanes'], [/entrecot/, 'entrecot'],
  [/salm[oó]/, 'salmó'], [/tonyina|at[uú]n/, 'tonyina en llauna'], [/bon[ií]t/, 'bonítol en conserva'], [/caballa|verat/, 'verat en conserva'], [/bacal/, 'bacallà'], [/dorado/, 'patates palla, ous, ceba'],
  [/\bpeix/, 'peix fresc'], [/\brap\b/, 'rap'], [/llobarro/, 'llobarro'], [/llu[cç]/, 'lluç'], [/gamb/, 'gambes'], [/torrad/, 'pa']
];
const FRESC = /enciam|tomàquets|cogombre|alfàbrega|alvocat|mango|mongeta|patates$|bròquil|coliflor|espinacs|^col$|verdura|albergínia|pebrot|^ceba|carbass|porros|pastanaga|xampinyons/;
const rec = () => R['cfg/receptes'] || { plats: {}, on: {} };
const clauPlat = t => t.trim().toLowerCase();
const llista = s => [...new Set(String(s || '').split(/[,\n]/).map(x => x.trim()).filter(Boolean))];
function ingredients(plat) {
  const k = clauPlat(plat), r = rec().plats[k];
  return r !== undefined ? llista(r) : llista(PORTA.filter(p => p[0].test(k)).map(p => p[1]).join(','));
}
function onComprar(ing) {
  const b = botigues(), t = b.find(x => x === rec().on[ing.toLowerCase()]);
  return t || (FRESC.test(ing.toLowerCase()) && b.find(x => /ametller/i.test(x))) || b.find(x => /mercadona/i.test(x)) || b[0];
}
let setP = '';
function fProposta(s) {
  const ara = dilluns(hoy);
  setP = s || (dow(hoy) > 4 ? mes(ara, 7) : ara);
  const plats = {}, cal = {};
  for (let n = 0; n < 7; n++) {
    const D = mes(setP, n); if (D < hoy) continue;
    for (const m of ['dinar', 'sopar']) for (const t of new Set(Object.values(apat(D, m)))) {
      if (/^(fr|-+|\?+)$|\b(fora|out|sobr)/i.test(t.trim())) continue;
      plats[clauPlat(t)] = t;
      for (const i of ingredients(t)) (cal[i.toLowerCase()] = cal[i.toLowerCase()] || { i, on: [] }).on.push(DC[dow(D)] + ' ' + m + ', ' + t);
    }
  }
  const tots = Object.values(plats), sense = tots.filter(t => !ingredients(t).length && rec().plats[clauPlat(t)] === undefined), amb = tots.filter(t => !sense.includes(t));
  const ja = i => Object.keys(R).filter(k => k.startsWith('compra/') && R[k].t.toLowerCase() === i.toLowerCase()).map(k => R[k].est);
  const files = Object.values(cal).map(c => ({ ...c, b: onComprar(c.i), est: ja(c.i) })).sort((a, b) => a.i.localeCompare(b.i));
  const bs = botigues().filter(b => files.some(f => f.b === b));
  const fila1 = f => { const hi = f.est.includes('cal'), casa = f.est.includes('casa'), n = files.indexOf(f), on = [...new Set(f.on.map(o => o.split(',')[0]))];
    return `<div class="pr"><label><input type="checkbox" name="i" value="${n}"${hi ? ' disabled' : casa ? '' : ' checked'}><span>${esc(maj(f.i))}<small>${hi ? 'Ja és a la llista' : casa ? 'En teniu a casa' : esc(on.length > 1 ? on.length + ' àpats: ' + on.join(', ') : f.on[0])}</small></span></label><select name="b${n}" aria-label="On comprar ${esc(f.i)}">${botigues().map(b => `<option${b === f.b ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select></div>`; };
  const boto = t => `<button type="button" class="b" data-a="recepta" data-t="${esc(t)}">${esc(t)}</button>`;
  obre(`<h2>Proposta de compra</h2><div class="chips" style="margin:12px 0 6px">${[[ara, 'Aquesta setmana'], [mes(ara, 7), 'La setmana que ve']].map(x => `<button type="button" data-a="proposta" data-s="${x[0]}" aria-pressed="${setP === x[0]}">${x[1]}</button>`).join('')}</div>
    ${files.length ? '<p class="mut">Desmarca el que ja teniu a casa.</p>' + bs.map(b => `<h3>${esc(b)}</h3>${files.filter(f => f.b === b).map(fila1).join('')}`).join('') : `<p class="mut" style="margin:12px 0">${tots.length ? 'No he sabut treure cap ingredient d\'aquests plats.' : 'Encara no hi ha àpats planificats per a aquests dies. Posa\'ls a Setmana i torna aquí.'}</p>`}
    ${sense.length ? `<h3>No sé què porten</h3><p class="mut">Toca'l i apunta-ho una vegada. L'app ho recordarà.</p><div class="row" style="margin-top:8px">${sense.map(boto).join('')}</div>` : ''}
    ${amb.length ? `<details><summary>Canviar què porta un plat</summary><div class="row" style="margin-top:8px">${amb.map(boto).join('')}</div></details>` : ''}
    ${files.length ? peu().replace('Desar', 'Afegir a la llista') : '<div class="peu"><button type="button" class="b" data-a="tanca">Tancar</button></div>'}`, f => {
    const l = [], on = { ...rec().on }; let nou = false;
    files.forEach((x, n) => { const b = f.get('b' + n); if (b && b !== x.b) { on[x.i.toLowerCase()] = b; nou = true; } });
    for (const n of f.getAll('i')) l.push(...nousComp(maj(files[n].i), f.get('b' + n), 'set'));
    if (nou) l.push({ op: 'set', id: 'cfg/receptes', v: { ...rec(), on } });
    tanca(); quan = 'set'; if (l.length) desa(l);
    toast(f.getAll('i').length ? 'Afegit a la llista: ' + f.getAll('i').length : 'No s\'ha afegit res');
  });
}
function fRecepta(t) {
  const s = setP;
  obre(`<h2>${esc(t)}</h2><label for="rp">Què s'ha de comprar per fer-lo?</label><textarea id="rp" name="r" placeholder="Separat per comes">${esc(ingredients(t).join(', '))}</textarea><p class="mut" style="margin-top:8px">Deixa-ho buit si no cal comprar res.</p>${peu()}`, f => {
    desa([{ op: 'set', id: 'cfg/receptes', v: { ...rec(), plats: { ...rec().plats, [clauPlat(t)]: llista(f.get('r')).join(', ') } } }]);
    fProposta(s);
  });
  $('#rp').focus();
}
Object.assign(A, { proposta: d => fProposta(d.s && d.s >= dilluns(hoy) ? d.s : ''), recepta: d => fRecepta(d.t) });
