/* Cap altra web no pot incrustar l'app en un marc */
if (top !== self) { document.documentElement.textContent = ''; throw new Error('marc'); }
/* L'enllaç privat porta la clau darrere del #, que no s'envia mai a cap servidor web. */
const ACC = (() => {
  const llegeix = t => { const p = new URLSearchParams(String(t).split('#')[1] || ''); return p.get('s') && p.get('c') ? { s: p.get('s'), c: p.get('c'), q: p.get('q') === 'M' ? 'M' : 'G' } : null; };
  let a = llegeix(location.href);
  try { a ? localStorage.setItem('casa', JSON.stringify(a)) : a = JSON.parse(localStorage.getItem('casa')); } catch (e) {}
  if (!a) {
    document.querySelector('#nav').hidden = document.querySelector('#mes').hidden = true;
    document.querySelector('#main').innerHTML = '<div class="entrada"><h1>plan for<br>the week</h1><div class="dies"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><form id="entra"><label for="enl">Enganxa aquí el teu enllaç privat per entrar.</label><input id="enl" autocomplete="off"><button class="b p">Entrar</button></form></div>';
    document.querySelector('#entra').onsubmit = e => { e.preventDefault(); const v = document.querySelector('#enl').value; if (llegeix(v)) { location.hash = v.split('#')[1]; location.reload(); } };
  }
  return a;
})();
function punts() { const d = (new Date().getDay() + 6) % 7; document.querySelectorAll('.dies').forEach(x => [...x.children].forEach((i, n) => i.classList.toggle('ara', n === d))); }
punts(); setInterval(punts, 60000);
function desaAcc() {
  try { localStorage.setItem('casa', JSON.stringify(ACC)); } catch (e) {}
  history.replaceState(null, '', '#s=' + ACC.s + '&c=' + ACC.c + '&q=' + ACC.q);
}
/* A l'iPhone la icona ha de guardar l'enllaç sencer; a la resta n'hi ha prou amb el manifest. */
if (!/iPhone|iPad|iPod/.test(navigator.userAgent) && !(navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
  /* La clau no es queda a la barra d'adreces si aquest navegador ja la té guardada */
  try { if (ACC && location.hash && localStorage.getItem('casa')) history.replaceState(null, '', location.pathname); } catch (e) {}
  const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.json'; document.head.append(l);
}
addEventListener('hashchange', () => { if (/c=/.test(location.hash) && ACC && !(location.hash.includes(ACC.c) && location.hash.includes('q=' + ACC.q))) location.reload(); });
