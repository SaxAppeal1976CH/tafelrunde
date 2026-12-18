// Sperre vor dem Zukunft-Modus: kleines Fenster «Gib Passwort ein» mit eigener Bildschirmtastatur.
// Erst mit dem richtigen Wort geht es weiter. Gilt bis zur Rückkehr in die Holz-Welt (oder bis die App neu startet).
(function () {
'use strict';
const WORT = 'Passwort', KEY = 'tafelrunde.zukunft.frei';
const REIHEN = ['qwertzuiopü', 'asdfghjklöä', '⇧yxcvbnm⌫'];
const CSS = `
.zsp-o{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;background:rgba(6,4,2,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);
  opacity:0;transition:opacity .25s}
.zsp-o.an{opacity:1}
.zsp-o.voll{background:rgba(4,6,16,.96)}
.zsp-box{--k:clamp(34px,min(5.4vw,7.4vh),64px);width:min(94vw,calc(var(--k)*11.6));padding:calc(var(--k)*.45) calc(var(--k)*.4) calc(var(--k)*.4);
  border-radius:calc(var(--k)*.35);background:linear-gradient(180deg,#3a2414,#1c0f07);border:1px solid rgba(230,190,110,.55);
  box-shadow:0 24px 60px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,230,170,.25);color:#ffeec4;font-family:Jost,system-ui,sans-serif;text-align:center;
  transform:scale(.94);transition:transform .25s}
.zsp-o.an .zsp-box{transform:scale(1)}
.zsp-o.neon .zsp-box{background:linear-gradient(180deg,rgba(26,32,70,.96),rgba(12,14,36,.98));border-color:rgba(120,220,255,.55);color:#e6f6ff;
  box-shadow:0 24px 60px rgba(0,0,0,.6),0 0 40px rgba(80,200,255,.18)}
.zsp-box h3{margin:0 0 calc(var(--k)*.3);font:600 calc(var(--k)*.52)/1.2 Cinzel,Jost,serif;letter-spacing:.02em;color:#f3d68a}
.zsp-o.neon .zsp-box h3{font-family:Jost,sans-serif;color:#7fe3ff;letter-spacing:.04em}
.zsp-feld{height:calc(var(--k)*.95);margin:0 auto calc(var(--k)*.28);width:86%;border-radius:calc(var(--k)*.22);background:rgba(0,0,0,.4);
  border:1px solid rgba(230,190,110,.4);display:flex;align-items:center;justify-content:center;gap:.35em;font-size:calc(var(--k)*.42);letter-spacing:.12em}
.zsp-o.neon .zsp-feld{border-color:rgba(120,220,255,.4)}
.zsp-feld .cur{width:2px;height:55%;background:currentColor;animation:zspC 1s steps(2) infinite}
@keyframes zspC{50%{opacity:0}}
.zsp-fehl{min-height:1.3em;margin:-.15em 0 .3em;font-size:calc(var(--k)*.3);color:#ff9a8a}
.zsp-box.wackel{animation:zspW .4s}
@keyframes zspW{20%{transform:translateX(-10px)}40%{transform:translateX(9px)}60%{transform:translateX(-6px)}80%{transform:translateX(4px)}}
.zsp-tasten .row{display:flex;justify-content:center;gap:calc(var(--k)*.1);margin-bottom:calc(var(--k)*.1)}
.zsp-tasten button,.zsp-acts button{-webkit-tap-highlight-color:transparent;touch-action:manipulation;cursor:pointer}
.zsp-tasten .key{width:var(--k);height:var(--k);border-radius:calc(var(--k)*.18);border:1px solid rgba(230,190,110,.35);background:rgba(255,240,210,.07);
  color:inherit;font:500 calc(var(--k)*.42)/1 Jost,sans-serif}
.zsp-o.neon .zsp-tasten .key{border-color:rgba(120,220,255,.3);background:rgba(120,220,255,.07)}
.zsp-tasten .key:active{transform:scale(.92);background:rgba(255,220,150,.25)}
.zsp-tasten .key.breit{width:calc(var(--k)*1.5)}
.zsp-tasten .key.an{background:rgba(240,200,110,.35)}
.zsp-acts{display:flex;justify-content:center;gap:calc(var(--k)*.25);margin-top:calc(var(--k)*.25)}
.zsp-acts button{min-width:calc(var(--k)*3);height:calc(var(--k)*.95);border-radius:999px;font:600 calc(var(--k)*.34)/1 Jost,sans-serif;padding:0 1.2em}
.zsp-acts .ab{background:transparent;border:1px solid rgba(230,190,110,.6);color:#f0d9a0}
.zsp-acts .ok{border:0;color:#2a1606;background:linear-gradient(135deg,#fff0b8,#d6a648 45%,#f3d68a 70%,#b08030)}
.zsp-o.neon .zsp-acts .ab{border-color:rgba(120,220,255,.6);color:#bfefff}
.zsp-o.neon .zsp-acts .ok{color:#06121f;background:linear-gradient(135deg,#9ff0ff,#3fb6ff)}
`;
function stil() {
  if (document.getElementById('zspCss')) return;
  const s = document.createElement('style'); s.id = 'zspCss'; s.textContent = CSS; document.head.appendChild(s);
}
const frei = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } };
const setzen = v => { try { if (v) sessionStorage.setItem(KEY, '1'); else sessionStorage.removeItem(KEY); } catch (e) { /* ohne Speicher */ } };

// Fenster zeigen; Rückgabe true = richtig, false = abgebrochen
function fragen({rot = 0, neon = false, voll = false, abbrechen = 'Abbrechen'} = {}) {
  stil();
  return new Promise(res => {
    const o = document.createElement('div');
    o.className = 'zsp-o' + (neon ? ' neon' : '') + (voll ? ' voll' : '');
    o.innerHTML = '<div class="zsp-dreh"><div class="zsp-box" role="dialog" aria-label="Gib Passwort ein"><h3>Gib Passwort ein</h3>' +
      '<div class="zsp-feld" aria-live="polite"><span class="txt"></span><span class="cur"></span></div><div class="zsp-fehl"></div>' +
      '<div class="zsp-tasten"></div><div class="zsp-acts"><button class="ab" type="button"></button><button class="ok" type="button">OK</button></div></div></div>';
    const box = o.querySelector('.zsp-box'), txt = o.querySelector('.txt'), fehl = o.querySelector('.zsp-fehl'), tasten = o.querySelector('.zsp-tasten');
    o.querySelector('.ab').textContent = abbrechen;
    if (rot) o.querySelector('.zsp-dreh').style.transform = `rotate(${rot}deg)`;
    let v = '', gross = true;
    REIHEN.forEach(r => {
      const row = document.createElement('div'); row.className = 'row';
      for (const ch of r) {
        const b = document.createElement('button'); b.type = 'button';
        b.className = 'key' + (ch === '⇧' || ch === '⌫' ? ' breit' : '') + (ch === '⇧' ? ' shift' : '');
        b.dataset.k = ch; b.textContent = ch; row.appendChild(b);
      }
      tasten.appendChild(row);
    });
    const zeigen = () => {
      txt.textContent = '•'.repeat(v.length);
      tasten.querySelectorAll('.key').forEach(k => { const c = k.dataset.k; if (c.length === 1 && c !== '⇧' && c !== '⌫') k.textContent = gross ? c.toUpperCase() : c; });
      tasten.querySelector('.shift').classList.toggle('an', gross);
    };
    const tippe = k => {
      fehl.textContent = '';
      if (k === '⇧') gross = !gross;
      else if (k === '⌫') v = v.slice(0, -1);
      else if (v.length < 20) { v += gross ? k.toUpperCase() : k; gross = false; }
      zeigen();
    };
    const schliessen = ok => {
      removeEventListener('keydown', kd, true);
      o.classList.remove('an'); setTimeout(() => o.remove(), 260);
      if (ok) setzen(true);
      res(ok);
    };
    const pruefen = () => {
      if (v === WORT) { schliessen(true); return; }
      fehl.textContent = v ? 'Leider falsch – versuch es nochmals' : '';
      v = ''; gross = true; zeigen();
      box.classList.remove('wackel'); void box.offsetWidth; box.classList.add('wackel');
    };
    const kd = e => {
      e.stopPropagation();
      if (e.key === 'Enter') { e.preventDefault(); pruefen(); }
      else if (e.key === 'Escape') schliessen(false);
      else if (e.key === 'Backspace') { e.preventDefault(); v = v.slice(0, -1); zeigen(); }
      else if (e.key.length === 1 && v.length < 20) { v += e.key; gross = false; fehl.textContent = ''; zeigen(); }
    };
    addEventListener('keydown', kd, true);
    tasten.addEventListener('click', e => { const b = e.target.closest('.key'); if (b) tippe(b.dataset.k); });
    o.querySelector('.ab').addEventListener('click', () => schliessen(false));
    o.querySelector('.ok').addEventListener('click', pruefen);
    zeigen();
    document.body.appendChild(o);
    requestAnimationFrame(() => o.classList.add('an'));
  });
}
window.Sperre = {frei, fragen, zu: () => setzen(false), WORT};
})();
