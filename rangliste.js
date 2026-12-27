// Rangliste der Familie: Siege, Partien, Elo und Rekorde jedes Spielers über alle Spiele (Holz und Zukunft).
(function () {
'use strict';
const SPIELE = {
  schach: {n: 'Schach'}, muehle: {n: 'Mühle'}, eile: {n: 'Eile mit Weile'}, wuerfel: {n: 'Fünf Würfel', r: 'punkte'}, dame: {n: 'Dame'},
  backgammon: {n: 'Backgammon'}, halma: {n: 'Halma'}, carrom: {n: 'Carrom'}, paare: {n: 'Paare finden'}, puzzle: {n: 'Puzzle', r: 'zeit'},
  bloecke: {n: 'Fallblöcke', r: 'punkte'}, lichtstrahl: {n: 'Lichtstrahl', r: 'stufe'}, leitungen: {n: 'Leitungen', r: 'zeit'}, farbflut: {n: 'Farbflut', r: 'zuege'},
  minen: {n: 'Minensuche', r: 'zeit'}, zahlen: {n: 'Zahlenschieber', r: 'punkte'}, sudoku: {n: 'Sudoku', r: 'zeit'}, bildraetsel: {n: 'Bilderrätsel', r: 'zeit'},
  schalter: {n: 'Schalter-Rätsel', r: 'stufe'}, tictac: {n: 'Super-Tic-Tac-Toe'}, aufgaben: {n: 'Schach-Aufgaben', r: 'stufe'}, farbfolge: {n: 'Farbfolge', r: 'punkte'}, planeten: {n: 'Planeten-Duell'}, roboter: {n: 'Roboter-Labor', r: 'stufe'},
  vier: {n: 'Vier in einer Reihe'}, reversi: {n: 'Reversi'}, go: {n: 'Go'}, kalaha: {n: 'Kalaha'}, tafl: {n: 'Wikinger-Schach'}, domino: {n: 'Domino'},
  schiffe: {n: 'Schiffe versenken'},
  kaese: {n: 'Käsekästchen'},
  wort: {n: 'Wort retten', r: 'punkte'},
  gitter: {n: 'Buchstabengitter', r: 'punkte'},
  quiz: {n: 'Schweiz-Quiz', r: 'punkte'},
  malen: {n: 'Zeichnen und Raten'},
  billard: {n: 'Billard'},
  burg: {n: 'Burg verteidigen', r: 'punkte'},
  detektiv: {n: 'Detektivfall', r: 'punkte'},
  burgenbau: {n: 'Burgenbau', r: 'punkte'},
  kugelbahn: {n: 'Kugelbahn', r: 'punkte'},
  leiter: {n: 'Leiterspiel'}, solitaer: {n: 'Solitär', r: 'rest'}, patience: {n: 'Patience', r: 'zeit'}, mahjong: {n: 'Mahjong-Paare', r: 'zeit'}, raetsel: {n: 'Rätselkiste', r: 'zeit'}, roulette: {n: 'Roulette', r: 'punkte'}, handel: {n: 'Säumerpfade', r: 'punkte'}, poker: {n: 'Poker'}, jass: {n: 'Jass'}, tschau: {n: 'Tschau Sepp'}, peter: {n: 'Schwarzer Peter'}
};
const TIEF = {zeit: true, zuege: true, rest: true}; // weniger ist besser
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const zeit = s => Math.floor(s / 60) + ':' + String(Math.round(s) % 60).padStart(2, '0');
const fmt = (r, v) => r === 'zeit' ? zeit(v) : r === 'zuege' ? v + ' Züge' : r === 'stufe' ? 'Stufe ' + v : r === 'rest' ? (v === 1 ? '1 Kugel' : v + ' Kugeln') : String(v);
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const alle = () => { try { return JSON.parse(localStorage.getItem('tafelrunde.spieler') || '[]'); } catch (e) { return []; } };
const summe = o => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0);
const KRONE = '<svg viewBox="0 0 24 24" class="kr"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 10H5z"/></svg>';

const CSS = `
.rl{position:fixed;inset:0;z-index:600;display:grid;place-items:center;background:rgba(4,3,8,.66);opacity:0;transition:opacity .25s;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
.rl.an{opacity:1}
.rl-box{width:min(96vw,1180px);height:min(92vh,800px);display:grid;grid-template-rows:auto auto 1fr;border-radius:24px;overflow:hidden;color:var(--rt);font-family:Jost,"Segoe UI",sans-serif;
 background:var(--rb);border:1px solid var(--rk);box-shadow:0 30px 90px rgba(0,0,0,.75),0 0 50px var(--rg);transition:transform .45s cubic-bezier(.65,0,.25,1)}
.rl-kopf{display:flex;align-items:center;gap:14px;padding:16px 18px 12px 24px}
.rl-kopf h2{margin:0;font:700 clamp(24px,3.4vw,38px)/1 var(--rf);color:var(--ra);letter-spacing:.05em}
.rl-kopf small{display:block;font-size:14px;color:var(--rs);margin-top:6px}
.rl-k{width:52px;height:52px;border-radius:50%;border:1px solid var(--rk);background:rgba(0,0,0,.25);color:var(--rt);font-size:22px;display:grid;place-items:center;flex:none}
.rl-k svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.rl-k:first-of-type{margin-left:auto}
.rl-tabs{display:flex;gap:8px;padding:0 24px 12px;border-bottom:1px solid var(--rk)}
.rl-tabs button{height:44px;padding:0 20px;border-radius:99px;border:1px solid var(--rk);background:none;color:var(--rs);font:500 16px Jost,sans-serif}
.rl-tabs button.an{background:var(--ra2);color:var(--rd);border-color:transparent;font-weight:600}
.rl-inhalt{overflow:auto;padding:18px 24px 26px}
.rl-karten{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}
.rl-sp{position:relative;padding:16px 18px;border-radius:18px;border:1px solid var(--rk);background:rgba(0,0,0,.22)}
.rl-sp .pl1{display:flex;align-items:center;gap:12px;margin-bottom:12px}
.rl-sp i{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font:700 20px/1 var(--rf);font-style:normal;color:#fff;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.5),var(--f) 45%,rgba(0,0,0,.6));flex:none}
.rl-sp b{font-size:20px;font-weight:600}
.rl-sp .rang{position:absolute;top:12px;right:16px;font:700 28px/1 var(--rf);color:var(--ra);opacity:.85}
.rl-zahlen{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center}
.rl-zahlen div{padding:8px 4px;border-radius:12px;background:rgba(255,255,255,.04)}
.rl-zahlen strong{display:block;font:700 22px/1.1 var(--rf);color:var(--ra)}
.rl-zahlen span{font-size:12px;color:var(--rs);letter-spacing:.04em}
.rl-sp p{margin:10px 0 0;font-size:14px;color:var(--rs)}
.rl-tab{border-collapse:collapse;min-width:100%;font-size:16px}
.rl-tab th{position:sticky;top:-18px;background:var(--rh);padding:10px 12px;text-align:center;font-weight:600;color:var(--ra);white-space:nowrap}
.rl-tab th:first-child,.rl-tab td:first-child{text-align:left;position:sticky;left:-24px;background:var(--rh);z-index:1}
.rl-tab td{padding:10px 12px;border-top:1px solid var(--rk);text-align:center;white-space:nowrap}
.rl-tab td small{display:block;font-size:12px;color:var(--rs)}
.rl-tab td.vorn{color:var(--ra);font-weight:600}
.kr{width:16px;height:16px;fill:var(--ra);vertical-align:-2px;margin-right:4px}
.rl-leer{padding:40px;text-align:center;font-size:19px;color:var(--rs);line-height:1.5}
.rl.holz{--rb:linear-gradient(180deg,#2b170b,#160a04);--rk:rgba(230,190,110,.35);--rt:#f2e3c0;--rs:#c9b083;--ra:#e8c670;--ra2:linear-gradient(180deg,#f3d48a,#c99a40);--rd:#2a1606;--rg:rgba(0,0,0,0);--rh:#21120a;--rf:Cinzel,Georgia,serif}
.rl.neon{--rb:linear-gradient(160deg,rgba(24,36,80,.97),rgba(8,12,32,.98));--rk:rgba(110,210,255,.3);--rt:#e6f2ff;--rs:#8fb2d8;--ra:#7ee8ff;--ra2:linear-gradient(135deg,#3ee6ff,#9a6bff);--rd:#050818;--rg:rgba(62,160,255,.2);--rh:#0d1430;--rf:Orbitron,Jost,sans-serif}
@media (max-width:700px){.rl-box{width:100vw;height:100vh;border-radius:0}}`;
const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

function uebersicht(ps) {
  if (!ps.length) return '<div class="rl-leer">Noch keine Spieler gespeichert.<br>Beim Spielstart einen Namen wählen – dann zählt hier alles mit.</div>';
  const zeilen = ps.map(p => ({p, siege: summe(p.siege), partien: summe(p.partien), rek: Object.keys(p.rekord || {}).length,
    lieb: Object.entries(p.partien || {}).sort((a, b) => b[1] - a[1])[0]}))
    .sort((a, b) => b.siege - a.siege || b.partien - a.partien);
  return '<div class="rl-karten">' + zeilen.map((z, i) => `<div class="rl-sp"><span class="rang">${i + 1}.</span><div class="pl1"><i style="--f:${z.p.farbe || '#888'}">${esc((z.p.name || '?')[0].toUpperCase())}</i><b>${esc(cap(z.p.name))}</b></div>` +
    `<div class="rl-zahlen"><div><strong>${z.siege}</strong><span>Siege</span></div><div><strong>${z.partien}</strong><span>Partien</span></div><div><strong>${z.rek}</strong><span>Rekorde</span></div></div>` +
    (z.lieb ? `<p>Am liebsten: ${esc((SPIELE[z.lieb[0]] || {n: z.lieb[0]}).n)} (${z.lieb[1]}×)</p>` : '<p>Noch keine Partie</p>') + '</div>').join('') + '</div>';
}
function jeSpiel(ps) {
  if (!ps.length) return uebersicht(ps);
  const ids = Object.keys(SPIELE).filter(id => ps.some(p => (p.partien || {})[id] || (p.rekord || {})[id] != null));
  if (!ids.length) return '<div class="rl-leer">Noch keine gewerteten Partien.</div>';
  let h = '<table class="rl-tab"><tr><th>Spiel</th>' + ps.map(p => `<th>${esc(cap(p.name))}</th>`).join('') + '</tr>';
  for (const id of ids) {
    const s = SPIELE[id], r = s.r;
    const wert = p => r && (p.rekord || {})[id] != null ? p.rekord[id] : (p.elo || {})[id] != null ? p.elo[id] : (p.siege || {})[id] || 0;
    const hat = p => (p.partien || {})[id] || (p.rekord || {})[id] != null;
    const mit = ps.filter(hat);
    const best = mit.length ? mit.reduce((a, p) => (TIEF[r] && (p.rekord || {})[id] != null ? wert(p) < wert(a) : wert(p) > wert(a)) ? p : a) : null;
    h += `<tr><td>${esc(s.n)}</td>` + ps.map(p => {
      if (!hat(p)) return '<td>–</td>';
      const v = wert(p), haupt = r && (p.rekord || {})[id] != null ? fmt(r, v) : (p.elo || {})[id] != null ? v + ' Elo' : v + ' Siege';
      return `<td class="${p === best && mit.length > 1 ? 'vorn' : ''}">${p === best && mit.length > 1 ? KRONE : ''}${haupt}<small>${(p.siege || {})[id] || 0} Siege · ${(p.partien || {})[id] || 0} Partien</small></td>`;
    }).join('') + '</tr>';
  }
  return h + '</table>';
}
let offen = null;
function zeigen(rot = 0) {
  if (offen) return;
  const ps = alle().sort((a, b) => (b.zuletzt || 0) - (a.zuletzt || 0));
  const o = document.createElement('div'); o.className = 'rl ' + (document.body.classList.contains('neon') ? 'neon' : 'holz'); offen = o;
  o.innerHTML = `<div class="rl-box" style="transform:rotate(${rot}deg)"><div class="rl-kopf"><div><h2>Rangliste</h2><small>${ps.length} Spieler · alle Spiele</small></div>` +
    '<button class="rl-k" data-a="drehen" aria-label="Zum Gegenüber drehen"><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.7"/><path d="M20 3.5v5.2h-5.2"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.3"/><path d="M4 20.5v-5.2h5.2"/></svg></button>' +
    '<button class="rl-k" data-a="zu" aria-label="Schliessen">✕</button></div>' +
    '<div class="rl-tabs"><button class="an" data-t="u">Übersicht</button><button data-t="s">Je Spiel</button></div><div class="rl-inhalt"></div></div>';
  document.body.appendChild(o);
  const inhalt = o.querySelector('.rl-inhalt'), box = o.querySelector('.rl-box');
  const tab = t => { inhalt.innerHTML = t === 's' ? jeSpiel(ps) : uebersicht(ps); o.querySelectorAll('.rl-tabs button').forEach(b => b.classList.toggle('an', b.dataset.t === t)); };
  let r = rot;
  const zu = () => { o.classList.remove('an'); offen = null; setTimeout(() => o.remove(), 260); };
  o.addEventListener('click', e => {
    if (e.target === o) return zu();
    const b = e.target.closest('button'); if (!b) return;
    if (window.Tafel) window.Tafel.ton.knopf();
    if (b.dataset.t) tab(b.dataset.t);
    else if (b.dataset.a === 'zu') zu();
    else if (b.dataset.a === 'drehen') { r = (r + 180) % 360; box.style.transform = `rotate(${r}deg)`; }
  });
  tab('u');
  requestAnimationFrame(() => o.classList.add('an'));
}
window.Rangliste = {zeigen, SPIELE};
})();
