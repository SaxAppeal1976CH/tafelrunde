// Farbfolge: Eine Folge von Farben leuchtet auf – nachtippen. Jede Runde kommt eine Farbe dazu.
// Allein: Rekord = längste richtig wiederholte Folge (6 Farben). Zu zweit: beide gleichzeitig mit der gleichen Folge, wer länger durchhält, gewinnt.
(function () {
'use strict';
const T = window.Tafel, N = window.Neon, {ton, el} = T;
const SPIEL = 'farbfolge';
const FARB = ['#ff5fd2', '#ffd25f', '#5fff9e', '#3ee6ff', '#a27bff', '#ff8a5f'];
const SYM = ['<circle cx="12" cy="12" r="6.5"/>', '<path d="M12 4.5l7.5 13.5h-15z"/>', '<rect x="5.5" y="5.5" width="13" height="13" rx="1.5"/>', '<path d="M12 3.5l7.5 8.5-7.5 8.5-7.5-8.5z"/>',
  '<path d="M12 3.5l2.5 5.3 5.7.6-4.3 3.9 1.2 5.7L12 16.2l-5.1 2.8 1.2-5.7-4.3-3.9 5.7-.6z"/>', '<path d="M9.8 4.5h4.4v5.3h5.3v4.4h-5.3v5.3H9.8v-5.3H4.5V9.8h5.3z"/>'];
const TOENE = {6: [523.25, 587.33, 659.25, 783.99, 880, 1046.5], 4: [523.25, 659.25, 783.99, 1046.5]};
const FARB4 = [0, 1, 2, 3];
const WARTEN = 10;   // Sekunden pro Tipp, dann zählt es als Fehler
const wurzel = document.getElementById('spiel');
let karte = null, E = null, SPIELER = [], PL = [], seq = [], phase = '', laeuft = false, gg = false, nF = 6, uhren = [], runden = 0;

const farbe = i => FARB[nF === 4 ? FARB4[i] : i], symbol = i => SYM[nF === 4 ? FARB4[i] : i];
function plan(fn, ms) { uhren.push(setTimeout(fn, ms)); }
function stopp() { uhren.forEach(clearTimeout); uhren = []; }

// ---------- Ablauf ----------
function los(e, spieler) { E = e; SPIELER = spieler; runde(); }
function runde() {
  document.querySelectorAll('.nende, .pmenue').forEach(o => o.remove());
  stopp();
  nF = +E.opt.farben || 6; seq = []; runden++;
  gg = SPIELER.length === 2 && N.gegenueber();
  PL = SPIELER.map((sp, i) => ({sp, i, raus: false, fertig: false, pos: 0, rausBei: 0, warte: 0}));
  aufbauen(); laeuft = true;
  PL.forEach(P => mitte(P, '', 'Achtung', ''));
  plan(weiter, 1000);
}
function weiter() {
  if (!laeuft) return;
  seq.push(Math.floor(Math.random() * nF));
  zeigen();
}
function zeigen() {
  phase = 'zeigen';
  PL.forEach(P => { P.pos = 0; P.fertig = P.raus; if (!P.raus) mitte(P, '', 'Merken', seq.length); P.el.classList.remove('sieg'); });
  const an = Math.max(.26, .62 - .022 * seq.length) * 1000, pause = Math.max(90, 170 - 4 * seq.length);
  let t = 450;
  seq.forEach(f => { plan(() => blink(f, an), t); t += an + pause; });
  plan(eingabe, t);
}
function blink(f, dauer) {
  ton.note(TOENE[nF][f], dauer / 1000 + .1);
  PL.forEach(P => { if (!P.raus) leuchten(P, f, dauer); });
}
function leuchten(P, f, dauer) {
  const b = P.pads[f]; b.classList.add('an'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('an'), dauer);
}
function eingabe() {
  phase = 'eingabe';
  PL.forEach(P => { P.warte = 0; if (!P.raus) mitte(P, 'du', P.sp.cpu != null ? 'Computer' : 'Du bist dran', '0 / ' + seq.length); });
}
function tippen(P, f) {
  if (!laeuft || phase !== 'eingabe' || P.raus || P.fertig) return;
  P.warte = 0;
  if (f === seq[P.pos]) {
    leuchten(P, f, 230); ton.note(TOENE[nF][f], .32);
    P.pos++;
    mitte(P, 'du', 'Du bist dran', P.pos + ' / ' + seq.length);
    if (P.pos === seq.length) { P.fertig = true; mitte(P, 'ok', 'Richtig!', seq.length); wert(P, 'folge', seq.length); pruefen(); }
  } else falsch(P, f);
}
function falsch(P, f) {
  P.raus = true; P.rausBei = P.pos; ton.fehler();
  if (f != null) { const b = P.pads[f]; b.classList.add('falsch'); setTimeout(() => b.classList.remove('falsch'), 600); }
  const r = P.pads[seq[P.pos]]; r.classList.add('an'); setTimeout(() => r.classList.remove('an'), 900);   // richtige Farbe zeigen
  mitte(P, 'raus', f == null ? 'Zeit um' : 'Falsch', seq.length - 1);
  P.el.classList.add('raus');
  pruefen();
}
function pruefen() {
  if (!PL.every(P => P.raus || P.fertig)) return;
  phase = 'pause';
  const lebend = PL.filter(P => !P.raus);
  if (PL.length === 1) { if (lebend.length) plan(weiter, 850); else plan(soloEnde, 900); return; }
  if (lebend.length === 2) { plan(weiter, 950); return; }
  plan(() => duellEnde(lebend.length === 1 ? lebend[0] : null), 900);
}
function partie(sp) {
  if (!sp || !sp.p) return;
  const p = T.profile.hol(sp.p.id); if (!p) return;
  p.partien = p.partien || {}; p.partien[SPIEL] = (p.partien[SPIEL] || 0) + 1; p.zuletzt = Date.now(); T.profile.aendern(p);
}
function soloEnde() {
  laeuft = false; stopp();
  const P = PL[0], sp = P.sp, n = seq.length - 1, wertung = nF === 6;
  const neu = wertung ? N.rekord(SPIEL, sp, n, true) : (partie(sp), false);
  const p = sp.p ? T.profile.hol(sp.p.id) : null, rek = p && p.rekord ? p.rekord[SPIEL] : null;
  neu && n > 0 ? ton.sieg() : ton.remis();
  N.ende({titel: neu && sp.p && n > 0 ? 'Neuer Rekord!' : 'Folge gerissen', text: `${n} Farbe${n === 1 ? '' : 'n'} richtig nachgetippt.${wertung ? '' : '<br><small>Rekorde zählen mit 6 Farben.</small>'}`,
    zeilen: sp.p ? [{name: sp.name, wert: rek != null ? 'Rekord ' + rek : '–', neu: neu && rek === n && n > 0, farbe: sp.farbe}] : [],
    nochmal: runde, nochmalText: 'Nochmal', neu: neueWahl});
}
function duellEnde(sieger, aufgabe) {
  laeuft = false; stopp();
  let W = sieger;
  if (!W && !aufgabe) { const [a, b] = PL; W = a.rausBei > b.rausBei ? a : b.rausBei > a.rausBei ? b : null; }
  const s = W ? (W === PL[0] ? 1 : 0) : .5, res = N.duell(SPIEL, PL[0].sp, PL[1].sp, s);
  if (W) W.el.classList.add('sieg');
  W ? ton.sieg() : ton.remis();
  N.banner(W ? W.sp.name + ' gewinnt!' : 'Unentschieden', document.body, 1.4);
  const zeilen = PL.map((P, i) => ({name: P.sp.name + (P === W ? ' ★' : ''), farbe: P.sp.farbe,
    wert: 'Folge ' + (P.raus ? seq.length - 1 : seq.length) + (res[i] ? `  (${res[i].diff >= 0 ? '+' : ''}${res[i].diff} Elo)` : '')}));
  const text = aufgabe ? `${aufgabe.sp.name} hat aufgegeben.` : W ? 'Länger durchgehalten.' : 'Beide gleich weit gekommen.';
  setTimeout(() => N.ende({titel: W ? `${W.sp.name} gewinnt!` : 'Unentschieden', text, zeilen, doppelt: gg, nochmal: runde, nochmalText: 'Revanche', neu: neueWahl}), 1300);
}
function neueWahl() { laeuft = false; stopp(); PL = []; wurzel.innerHTML = ''; karte.zeigen(); }

// ---------- Aufbau ----------
function wert(P, k, v) { P.el.querySelectorAll(`.hwert[data-k="${k}"] b`).forEach(b => { b.textContent = v; }); }
function mitte(P, art, klein, gross) {
  P.mitte.className = 'fmitte' + (art ? ' ' + art : '');
  P.mitte.innerHTML = `<small>${klein}</small>${gross !== '' ? `<b>${gross}</b>` : ''}`;
}
function aufbauen() {
  wurzel.innerHTML = '';
  PL.forEach(P => {
    const d = el('div', 'pfeld');
    d.innerHTML = '<div class="fring">' + Array.from({length: nF}, (_, i) => `<button class="fpad" data-f="${i}" style="--f:${farbe(i)}" aria-label="Farbe ${i + 1}"><svg viewBox="0 0 24 24">${symbol(i)}</svg></button>`).join('') + '<div class="fmitte"></div></div>' +
      N.kopf(P.sp, [{k: 'folge', n: 'Folge'}]);
    wurzel.appendChild(d);
    P.el = d; P.pads = [...d.querySelectorAll('.fpad')]; P.mitte = d.querySelector('.fmitte');
    d.querySelector('.fring').addEventListener('pointerdown', ev => {
      const b = ev.target.closest('.fpad'); if (!b || N.pausiert()) return;
      ev.preventDefault(); tippen(P, +b.dataset.f);
    });
    d.querySelector('.pkopf').addEventListener('click', ev => {
      const b = ev.target.closest('button[data-a]'); if (!b) return;
      ton.knopf();
      if (b.dataset.a === 'menue') N.menue(b, PL.length === 2
        ? [{n: 'Aufgeben', f: () => { if (laeuft) duellEnde(PL[1 - P.i], P); }}, {n: 'Neue Wahl', f: neueWahl}]
        : [{n: 'Neu beginnen', f: runde}, {n: 'Neue Wahl', f: neueWahl}], P.rot);
    });
    wert(P, 'folge', 0);
  });
  platzieren();
  requestAnimationFrame(() => PL.forEach(P => P.el.classList.add('an')));
}
function platzieren() {
  if (!PL.length || !PL[0].el) return;
  const fl = N.felder(PL.length, gg);
  PL.forEach((P, i) => {
    const f = fl[i], d = P.el; P.rot = f.rot;
    Object.assign(d.style, {left: f.x + 'px', top: f.y + 'px', width: f.w + 'px', height: f.h + 'px', transform: f.rot ? 'rotate(180deg)' : ''});
    const kh = d.querySelector('.pkopf').offsetHeight || 60, m = Math.min(innerWidth, innerHeight);
    const S = Math.floor(Math.min(f.w * .94, f.h - kh - m * .07)), pd = S * (nF === 4 ? .32 : .27), R = S / 2 - pd / 2 - S * .02, mg = S * (nF === 4 ? .3 : .3);
    const ring = d.querySelector('.fring'); ring.style.width = ring.style.height = S + 'px';
    P.pads.forEach((b, j) => {
      const w = -Math.PI / 2 + j * 2 * Math.PI / nF + (nF === 4 ? Math.PI / 4 : 0);
      Object.assign(b.style, {width: pd + 'px', height: pd + 'px', left: S / 2 + R * Math.cos(w) - pd / 2 + 'px', top: S / 2 + R * Math.sin(w) - pd / 2 + 'px'});
      b.style.setProperty('--d', pd + 'px');
    });
    Object.assign(P.mitte.style, {width: mg + 'px', height: mg + 'px', left: (S - mg) / 2 + 'px', top: (S - mg) / 2 + 'px'});
    P.mitte.style.setProperty('--m', mg + 'px');
  });
}
addEventListener('resize', platzieren);
T.tick.push((now, dt) => {
  if (!laeuft || phase !== 'eingabe' || N.pausiert()) return;
  PL.forEach(P => {
    if (P.raus || P.fertig) return;
    P.warte += dt;
    const rest = WARTEN - P.warte;
    if (rest <= 0) falsch(P, null);
    else if (rest < 4) P.mitte.querySelector('small').textContent = 'Noch ' + Math.ceil(rest) + ' s';
  });
});
addEventListener('keydown', e => {
  if (!laeuft || PL.length !== 1) return;
  const z = +e.key; if (z >= 1 && z <= nF) tippen(PL[0], z - 1);
});

karte = N.startkarte({
  id: SPIEL, titel: 'Farbfolge', sub: 'Merken und nachtippen', icon: (window.NEONART || {}).farbfolge,
  modi: [{v: '1', n: 'Allein', sitze: 1}, {v: '2', n: 'Zu zweit', d: 'gleichzeitig', sitze: 2}],
  optionen: [{k: 'farben', n: 'Farben', w: [{v: 4, n: '4 Farben', d: 'leichter'}, {v: 6, n: '6 Farben', d: 'Rekord'}], std: 1}],
  wert: p => { const r = (p.rekord || {})[SPIEL], e = (p.elo || {})[SPIEL]; return (r != null ? 'Rekord ' + r : 'noch kein Rekord') + (e != null ? ' · ' + e + ' Elo' : ''); },
  info: E => E.modus === '1' ? 'Die Farben leuchten nacheinander auf. Tippe sie in der gleichen Reihenfolge nach. Jede Runde kommt eine dazu.'
    : 'Ihr seht die gleiche Folge und tippt gleichzeitig nach – jeder auf seinem Ring. Wer zuerst danebentippt, verliert.',
  los
});
T.start();
window.__ready = true;
window.__folge = {get PL() { return PL; }, get seq() { return seq; }, get phase() { return phase; }, get laeuft() { return laeuft; }, tippen,
  richtig(i, bis) { const P = PL[i]; for (let k = P.pos; k < (bis == null ? seq.length : bis); k++) tippen(P, seq[k]); },
  setzeFolge(a) { seq.length = 0; a.forEach(x => seq.push(x)); }};
})();
