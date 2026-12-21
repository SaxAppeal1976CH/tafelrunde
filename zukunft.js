// Tafelrunde · Zukunft: Spielesammlung im Neon-Look (Knobeln, Rätsel, Duelle – alles per Finger).
(function () {
'use strict';
const T = window.Tafel, {el, esc, ton} = T;
const TS = window.TafelSeite || {solo: false, seite: 0, tisch: () => Math.min(innerWidth, innerHeight) >= 600, setzen() {}, hin: u => location.replace(u)};
const ART = window.NEONART || {};
const GAMES = [
  {id: 'bloecke', n: 'Fallblöcke', c: 'Knobeln', p: '1–2'},
  {id: 'lichtstrahl', n: 'Lichtstrahl', c: 'Knobeln', p: '1'},
  {id: 'leitungen', n: 'Leitungen', c: 'Knobeln', p: '1–2'},
  {id: 'farbflut', n: 'Farbflut', c: 'Duell', p: '1–2'},
  {id: 'minen', n: 'Minensuche', c: 'Knobeln', p: '1–2'},
  {id: 'zahlen', n: 'Zahlenschieber', c: 'Knobeln', p: '1'},
  {id: 'sudoku', n: 'Sudoku', c: 'Knobeln', p: '1–2'},
  {id: 'bildraetsel', n: 'Bilderrätsel', c: 'Knobeln', p: '1'},
  {id: 'schalter', n: 'Schalter-Rätsel', c: 'Knobeln', p: '1'},
  {id: 'tictac', n: 'Super-Tic-Tac-Toe', c: 'Duell', p: '1–2'},
  {id: 'aufgaben', n: 'Schach-Aufgaben', c: 'Knobeln', p: '1'},
  {id: 'farbfolge', n: 'Farbfolge', c: 'Gedächtnis', p: '1–2'},
  {id: 'planeten', n: 'Planeten-Duell', c: 'Duell', p: '1–2'},
  {id: 'roboter', n: 'Roboter-Labor', c: 'Programmieren', p: '1–2'}
];
const FERTIG = new Set(['bloecke', 'lichtstrahl', 'leitungen', 'farbflut', 'minen', 'zahlen', 'sudoku', 'bildraetsel', 'schalter', 'tictac', 'aufgaben', 'farbfolge', 'planeten', 'roboter']);
const welt = document.getElementById('welt');
const IC = {
  holz: '<svg viewBox="0 0 24 24"><path d="M3 9h18l-2 3H5z"/><path d="M6 12v8M18 12v8M9 9V6.5a3 3 0 0 1 6 0V9"/></svg>',
  eins: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.4"/><path d="M5.5 20a6.5 6.5 0 0 1 13 0"/></svg>',
  zwei: '<svg viewBox="0 0 24 24"><circle cx="8.5" cy="8.5" r="3"/><circle cx="16" cy="8" r="2.6"/><path d="M3 20a5.5 5.5 0 0 1 11 0M13.5 15.2a5 5 0 0 1 7.5 4.8"/></svg>',
  seite: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.7"/><path d="M20 3.5v5.2h-5.2"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.3"/><path d="M4 20.5v-5.2h5.2"/></svg>',
  pokal: '<svg viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4.5a3 3 0 0 0 3.5 4M16 6h3.5a3 3 0 0 1-3.5 4M12 13v4M8.5 20.5h7M9.5 17h5"/></svg>',
  ton: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>',
  stumm: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>'
};

function haelfte(oben) {
  const h = el('section', 'haelfte' + (oben ? ' oben' : ''));
  const tiles = GAMES.map((g, i) => `<button class="ntile${FERTIG.has(g.id) ? '' : ' bald'}" data-id="${g.id}" style="--i:${i}">` +
    `<svg class="nsym" viewBox="0 0 100 100" aria-hidden="true">${ART[g.id] || ''}</svg><b>${esc(g.n)}</b><small>${esc(g.c)} · ${g.p} Spieler</small>` +
    (FERTIG.has(g.id) ? '' : '<span class="tag">bald</span>') + '</button>').join('');
  const duo = TS.tisch(), solo = TS.solo && Math.min(innerWidth, innerHeight) >= 600;
  const leiste = `<button class="ctl" data-a="holz">${IC.holz}<span>Tafelrunde</span></button>` +
    (Math.min(innerWidth, innerHeight) >= 600 ? `<button class="ctl" data-a="modus">${TS.solo ? IC.zwei : IC.eins}<span>${TS.solo ? 'Zwei Personen' : 'Eine Person'}</span></button>` : '') +
    (solo ? `<button class="ctl" data-a="seite">${IC.seite}<span>Seite wechseln</span></button>` : '') +
    `<button class="ctl" data-a="rangliste">${IC.pokal}<span>Rangliste</span></button>` +
    `<button class="ctl" data-a="ton">${T.tonAn() ? IC.ton : IC.stumm}<span>${T.tonAn() ? 'Ton' : 'Ton aus'}</span></button>`;
  h.innerHTML = `<header><div class="logo"><span>Tafelrunde</span><b>Zukunft</b></div><nav class="leiste">${leiste}</nav></header><div class="raster">${tiles}</div>`;
  h.dataset.duo = duo ? '1' : '';
  return h;
}

function aufbauen() {
  const duo = TS.tisch();
  welt.innerHTML = '';
  welt.className = duo ? 'duo' : 'einzel';
  if (duo) welt.append(haelfte(true), haelfte(false));
  else welt.append(haelfte(false));
  // Ein-Personen-Modus, Gegenseite: alles zu dieser Seite gedreht
  welt.style.transform = !duo && TS.solo && TS.seite === 180 ? 'rotate(180deg)' : '';
  raster();
}
// Kacheln so gross wie möglich: beste Spaltenzahl für alle Spiele
function raster() {
  welt.querySelectorAll('.raster').forEach(r => {
    const W = r.clientWidth, H = r.clientHeight, N = GAMES.length, gap = Math.max(8, Math.min(W, H) * .018);
    let best = null;
    for (let cols = 2; cols <= N; cols++) {
      const rows = Math.ceil(N / cols), tw = (W - (cols - 1) * gap) / cols, th = (H - (rows - 1) * gap) / rows;
      const w = Math.min(tw, th / .92), h = w * .92;
      if (w > 0 && (!best || w * (1 - .05 * (rows * cols - N)) > best.s)) best = {cols, w, h, s: w * (1 - .05 * (rows * cols - N))};
    }
    r.style.gridTemplateColumns = `repeat(${best.cols}, ${best.w.toFixed(1)}px)`;
    r.style.gridAutoRows = best.h.toFixed(1) + 'px';
    r.style.gap = gap + 'px';
    r.style.setProperty('--tw', best.w + 'px');
  });
}

welt.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const oben = !!b.closest('.haelfte.oben');
  if (b.classList.contains('ntile')) {
    if (b.classList.contains('bald')) { ton.fehler(); b.animate([0, -6, 6, -3, 3, 0].map(x => ({transform: `translateX(${x}px)`})), {duration: 380}); return; }
    ton.knopf(); document.body.classList.add('weg');
    setTimeout(() => {
      // wer getippt hat, bekommt die Auswahl zu sich gedreht
      if (TS.rahmen) { if (oben) TS.rahmen.wenden(true); location.replace('spiele/' + b.dataset.id + '.html'); }
      else TS.hin('spiele/' + b.dataset.id + '.html', oben);
    }, 320);
    return;
  }
  const a = b.dataset.a; ton.knopf();
  if (a === 'holz') {
    if (window.Sperre) window.Sperre.zu();
    document.body.classList.add('weg', 'zuholz');
    setTimeout(() => TS.hin('index.html?state=menu'), 420);
  } else if (a === 'modus') {
    TS.setzen(!TS.solo, TS.seite);
    // zu zweit: im Hochformat-Rahmen; allein: wieder ohne
    if (!!TS.rahmen !== TS.tisch()) { document.body.classList.add('weg'); setTimeout(() => TS.hin('zukunft.html'), 320); } else umbauen();
  }
  else if (a === 'seite') { TS.setzen(true, TS.seite === 180 ? 0 : 180); umbauen(); }
  else if (a === 'ton') { T.tonAn(!T.tonAn()); umbauen(); }
  else if (a === 'rangliste') window.Rangliste && window.Rangliste.zeigen(oben ? 180 : 0);
});
function umbauen() {
  welt.classList.add('wechsel');
  setTimeout(() => { aufbauen(); requestAnimationFrame(() => welt.classList.remove('wechsel')); }, 220);
}
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(aufbauen, 140); });

try { localStorage.setItem('tafelrunde.welt', 'zukunft'); } catch (e) { /* ohne Speicher */ }
T.start();
aufbauen();
// direkt geöffnet ohne Passwort: zuerst fragen, sonst zurück in die Holz-Welt
if (window.Sperre && !window.Sperre.frei()) {
  window.Sperre.fragen({neon: true, voll: true, abbrechen: 'Zurück', rot: TS.solo && TS.seite === 180 ? 180 : 0}).then(ok => {
    if (!ok) TS.hin('index.html?state=menu');
  });
}
window.__ready = true;
window.__zukunft = {GAMES, FERTIG, aufbauen};
})();
