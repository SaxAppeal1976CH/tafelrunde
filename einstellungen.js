// Einstellungen: womit die App beim Öffnen startet (eine Person, zwei Personen oder wie zuletzt).
(function () {
'use strict';
const WAHL = [
  ['solo', 'Eine Person', 'Alles zeigt zu dir'],
  ['duo', 'Zwei Personen', 'Jeder hat seine Tischseite'],
  ['zuletzt', 'Wie zuletzt', 'So, wie ihr aufgehört habt']
];
const CSS = `
.ew{position:fixed;inset:0;z-index:600;display:grid;place-items:center;background:rgba(4,3,8,.66);opacity:0;transition:opacity .25s;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
.ew.an{opacity:1}
.ew-box{width:min(92vw,92vh,560px);box-sizing:border-box;padding:22px 26px 28px;border-radius:24px;color:#f2e3c0;font-family:Jost,"Segoe UI",sans-serif;background:linear-gradient(180deg,#2b170b,#160a04);
 border:1px solid rgba(230,190,110,.4);box-shadow:0 30px 90px rgba(0,0,0,.75),inset 0 1px 0 rgba(255,230,190,.2);transition:transform .45s cubic-bezier(.65,0,.25,1)}
.ew-kopf{display:flex;align-items:center;gap:12px;margin-bottom:20px}
.ew-kopf h2{margin:0 auto 0 0;font:700 30px/1.1 Cinzel,Georgia,serif;letter-spacing:.04em;color:#e8c670}
.ew-k{width:52px;height:52px;border-radius:50%;border:1px solid rgba(230,190,110,.4);background:rgba(0,0,0,.25);color:#f2e3c0;font-size:22px;display:grid;place-items:center;flex:none}
.ew-k svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.ew p{margin:0 0 12px;font-size:18px;color:#d9c298}
.ew-z{display:flex;align-items:center;gap:16px;width:100%;min-height:76px;margin-top:10px;padding:10px 20px;border-radius:18px;text-align:left;border:1px solid rgba(230,190,110,.3);background:rgba(0,0,0,.24);color:#f2e3c0;font-family:inherit}
.ew-z i{width:26px;height:26px;border-radius:50%;border:2px solid #c9a35a;flex:none;box-sizing:border-box}
.ew-z b{display:block;font-size:21px;font-weight:600}
.ew-z small{display:block;margin-top:2px;font-size:15px;color:#c9b083}
.ew-z.an{border-color:#e8c670;background:linear-gradient(180deg,rgba(243,212,138,.24),rgba(201,154,64,.14))}
.ew-z.an i{border-color:#f3d48a;background:radial-gradient(circle,#f3d48a 0 45%,transparent 50%)}`;
const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
let offen = null;
function zeigen(rot = 0, ton = () => {}) {
  const TS = window.TafelSeite;
  if (offen || !TS) return;
  const o = document.createElement('div'); o.className = 'ew'; offen = o;
  o.innerHTML = `<div class="ew-box" role="dialog" aria-label="Einstellungen" style="transform:rotate(${rot}deg)"><div class="ew-kopf"><h2>Einstellungen</h2>` +
    '<button class="ew-k" data-a="drehen" aria-label="Zum Gegenüber drehen"><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.7"/><path d="M20 3.5v5.2h-5.2"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.3"/><path d="M4 20.5v-5.2h5.2"/></svg></button>' +
    '<button class="ew-k" data-a="zu" aria-label="Schliessen">✕</button></div><p>Beim Öffnen startet die App mit:</p>' +
    WAHL.map(([k, n, t]) => `<button class="ew-z" data-w="${k}"><i></i><span><b>${n}</b><small>${t}</small></span></button>`).join('') + '</div>';
  const box = o.querySelector('.ew-box');
  const zeichne = () => o.querySelectorAll('.ew-z').forEach(b => { const an = b.dataset.w === TS.startmodus(); b.classList.toggle('an', an); b.setAttribute('aria-pressed', an); });
  let r = rot;
  const zu = () => { o.classList.remove('an'); offen = null; setTimeout(() => o.remove(), 260); };
  o.addEventListener('click', e => {
    if (e.target === o) return zu();
    const b = e.target.closest('button'); if (!b) return;
    ton();
    if (b.dataset.w) { TS.startmodusSetzen(b.dataset.w); zeichne(); }
    else if (b.dataset.a === 'zu') zu();
    else { r = (r + 180) % 360; box.style.transform = `rotate(${r}deg)`; }
  });
  zeichne(); document.body.appendChild(o);
  requestAnimationFrame(() => o.classList.add('an'));
}
window.Einstellungen = {zeigen};
})();
