// Tschau Sepp für den Spieletisch: 2–5 Spieler, Menschen und Computer, mehrere Runden mit Strafpunkten.
(function () {
'use strict';
const T = window.Tafel, R = window.Tschau, {$, el, esc, ton} = T, {sleep, TEMPO} = window.Partie, B = window.Karten, k9 = R.K;
const P = window.Partie({id: 'tschau', min: 2, max: 5, stufen: [{n: 'Seppli', d: 'spielt drauflos'}, {n: 'Sepp', d: 'spielt ordentlich'}, {n: 'Seppetoni', d: 'mit allen Kniffen'}],
  std: () => [{typ: 'm', id: null, sitz: 'u'}, {typ: 'c', stufe: 1, sitz: 'o'}, {typ: 'c', stufe: 1, sitz: 'o'}],
  optionen: [{k: 'runden', n: 'Runden', w: [[1, '1'], [3, '3'], [5, '5']], std: 3}, {k: 'blatt', n: 'Karten', w: [['ch', 'Schweizer'], ['fr', 'Französisch']], std: 'ch'}],
  aufbau, layout, los, stand: G => ({Z: G.Z, pkt: G.pkt, runde: G.runde, beginn: G.beginn}), menue: () => []});
const K = window.KartenTisch(P, {reihen: true, karte: antippen});
const ch = () => P.E.blatt === 'ch', NAME = r => (ch() ? B.CH : B.FR).l[r] || r;

function aufbau(G, st) { K.neu(G, k9, ch()); Object.assign(G, st || {Z: null, pkt: G.sp.map(() => 0), runde: 1, beginn: Math.floor(Math.random() * G.sp.length)}); if (!st) G.Z = R.neu(G.sp.length, G.beginn); G.sicht = Math.max(0, G.sp.findIndex(s => s.cpu == null)); G.offen = G.M.length < 2; G.wahl = null;
  $('#lage').insertAdjacentHTML('beforeend', '<div class="gilt"></div>'); }
function layout(G, W, H, u) { K.layout(G, W, H, u); zeichnen(true); }
const dran = () => P.G.sp[P.G.Z.dran], amZug = () => { const G = P.G; return G && !G.laeuft && !G.fertig && G.Z.fertig == null && dran().cpu == null; };
const sieht = (G, i) => G.sp[i].cpu == null && (G.M.length < 2 || (G.offen && G.Z.dran === i));
const ordnung = h => h.slice().sort((a, b) => a - b);

function zeichnen() {
  const G = P.G, Z = G.Z, M = K.Z.mitte, cw = K.Z.cw, ds = dran(), ich = amZug();
  Z.st.forEach((id, i) => { const q = Math.min(i, 10) * cw * .006; K.setz(id, M.x - cw * .72 - q, M.y - q, {z: 1 + i, fest: i !== Z.st.length - 1, k: ich && i === Z.st.length - 1 && !Z.gezogen && !(R.spielbar(Z).length && !Z.strafe) ? 'darf' : ''}); });
  Z.ab.forEach((id, i) => { const j = Z.ab.length - 1 - i, f = Math.sin(id * 12.9) * 43758, w = (f - Math.floor(f) - .5) * 14; K.setz(id, M.x + cw * .72 + (j ? w * .4 : 0), M.y + (j ? w * .2 : 0), {z: 50 + i, offen: true, r: w + (G.duo && !j && ds.seite === 'o' ? 180 : 0), weg: j > 5}); });
  G.sp.forEach((s, i) => { const auf = sieht(G, i), t = ich && Z.dran === i && auf; K.faecher(i, ordnung(Z.hand[i]), {offen: auf, tipp: auf, klasse: id => t ? R.darf(Z, id) && !(Z.gezogen && id !== G.neu) ? 'darf' : 'matt' : '', hoch: id => id === G.wahl}); schild(G, i, t); });
  const g = $('.gilt'), o = R.oben(Z), seit = M.h * .5 - cw * .7 < 46; g.style.left = M.x + (seit ? cw * 1.4 + 90 : 0) + 'px'; g.style.top = M.y + (seit ? 0 : cw * .7 + 34) + 'px'; g.innerHTML = `${B.farbe(Z.farbe, ch())}${(ch() ? B.CH : B.FR).n[Z.farbe]} oder ${NAME(o.r)}${Z.strafe ? `<b>+${Z.strafe}</b>` : ''}`; g.classList.toggle('dreh', G.duo && ds.seite === 'o');
}
function schild(G, i, t) {
  const Z = G.Z, s = G.sp[i], n = Z.hand[i].length, eng = !K.Z.sp[i].gross, klein = eng ? (P.E.runden > 1 ? `${G.pkt[i]} Punkte` : n === 1 ? 'Karte' : 'Karten') : `${n} ${n === 1 ? 'Karte' : 'Karten'}${P.E.runden > 1 ? ` · ${G.pkt[i]} Punkte` : ''}`, h = P.schild(s, i, Z.dran === i && Z.fertig == null, klein, K.Z.sp[i].gross ? null : n);
  if (!K.Z.sp[i].gross) { K.schild(i).innerHTML = h; return; }
  const muss = t && !R.spielbar(Z).length, neuK = t && Z.gezogen, sepp = s.cpu == null && Z.fertig == null && !Z.sepp[i] && (n === 1 || (n === 2 && t && R.spielbar(Z).length));
  let kn = ''; if (G.M.length > 1 && G.duo && Z.dran === i && !G.offen && ichDarf(G, i)) kn = '<button class="kn gold" data-a="auf">Karten zeigen</button>';
  else { if (sepp) kn += `<button class="kn gold sepp" data-a="sepp">Tschau!</button>`; if (t) kn += neuK ? '<button class="kn" data-a="passen">Weitergeben</button>' : `<button class="kn ${muss ? 'gold' : ''}" data-a="ziehen">${Z.strafe ? `${Z.strafe} nehmen` : 'Ziehen'}</button>`; }
  K.leiste(i).innerHTML = h + kn + `<button class="kn mk" data-menue="${s.seite}" aria-label="Menü">⋯</button>`;
}
const ichDarf = (G, i) => !G.laeuft && !G.fertig && G.sp[i].cpu == null;

// ---------- Ablauf ----------
async function los(G, alt) { if (!alt) { ton.rassel(4); P.melden(`Runde ${G.runde} von ${P.E.runden}`, `${dran().name} beginnt`, 1500); await sleep(1100); if (P.G !== G) return; } zug(); }
async function zug() {
  const G = P.G, Z = G.Z; if (!G || G.fertig) return; G.wahl = null; G.neu = null; P.sichern();
  if (dran().cpu != null) { if (G.M.length > 1) G.offen = false; G.laeuft = true; zeichnen(); await sleep(750 + Math.random() * 350); if (P.G !== G) return; const c = R.cpu(Z, dran().cpu); if (c) await legen(c.id, c.wunsch); else await ziehen(); return; }
  G.laeuft = false;
  if (G.M.length > 1) { if (!G.duo) { if (G.letzter !== Z.dran) { G.offen = false; G.laeuft = true; zeichnen(); await P.decke(dran(), 'Nimm das Gerät – nur du sollst deine Karten sehen.', 'Karten zeigen'); if (P.G !== G) return; G.laeuft = false; } G.sicht = Z.dran; G.offen = true; G.letzter = Z.dran; P.layout(); return; } if (G.letzter !== Z.dran) G.offen = false; G.letzter = Z.dran; }
  zeichnen(); if (Z.strafe && !R.spielbar(Z).length) K.blase(Z.dran, `${Z.strafe} Karten nehmen`);
}
async function legen(id, wunsch) {
  const G = P.G, Z = G.Z, i = Z.dran, s = G.sp[i], n = Z.hand[i].length; if (s.cpu != null && n === 2) Z.sepp[i] = Math.random() < [.7, .92, 1][s.cpu];
  const e = R.legen(Z, id, wunsch); if (!e) { K.wackel(id); return; } G.laeuft = true; G.wahl = null; ton.setzen(); zeichnen(); await sleep(330); if (P.G !== G) return;
  if (Z.hand[i].length === 1) { if (Z.sepp[i]) { K.blase(i, 'Tschau!'); ton.tipp(); } else if (s.cpu != null) { K.blase(i, 'Vergessen: 2 Karten'); ton.fehler(); R_nehmen(i, 2); zeichnen(); await sleep(700); } else await vergessen(i); }
  if (P.G !== G) return; const nx = e.wer != null ? e.wer : null;
  if (Z.fertig != null) { K.blase(i, 'Tschau Sepp!', 2200); await sleep(1300); if (P.G === G) rundeFertig(); return; }
  if (e.wirkung === 'zwei') K.blase(Z.dran, `+${Z.strafe}`); else if (e.wirkung === 'aus') K.blase(nx, 'aussetzen'); else if (e.wirkung === 'nochmal') K.blase(i, 'nochmal'); else if (e.wirkung === 'wunsch') P.melden(`${(ch() ? B.CH : B.FR).n[Z.farbe]} gewünscht`, '', 1100);
  if (e.wirkung) await sleep(520); if (P.G === G) zug();
}
const R_nehmen = (i, n) => { const Z = P.G.Z; for (let q = 0; q < n && Z.st.length; q++) Z.hand[i].push(Z.st.pop()); };
// Letzte Karte: kurz Zeit, «Tschau!» zu drücken
async function vergessen(i) { const G = P.G, Z = G.Z; for (let q = 0; q < 30; q++) { await sleep(100); if (P.G !== G) return; if (Z.sepp[i]) { K.blase(i, 'Tschau!'); return; } } K.blase(i, 'Tschau vergessen: 2 Karten'); ton.fehler(); R_nehmen(i, 2); zeichnen(); await sleep(900); }
async function ziehen() { const G = P.G, Z = G.Z, i = Z.dran, e = R.ziehen(Z); if (!e) return; G.laeuft = true; ton.heben(); zeichnen(); await sleep(e.strafe ? 700 : 420); if (P.G !== G) return; if (e.strafe || e.vorbei || !e.w.length) { if (G.sp[i].cpu == null && e.vorbei) K.blase(i, 'passt nicht – weiter'); await sleep(G.sp[i].cpu == null ? 700 : 150); if (P.G === G) zug(); return; }
  if (G.sp[i].cpu != null) { const c = R.cpu(Z, 1); await legen(e.w[0], k9[e.w[0]].r === 11 ? (c && c.wunsch != null ? c.wunsch : 0) : null); return; } G.neu = G.wahl = e.w[0]; G.laeuft = false; zeichnen(); }
function antippen(id) {
  const G = P.G, Z = G.Z; if (!amZug() || !sieht(G, Z.dran)) return; if (id === Z.st[Z.st.length - 1]) { if (!Z.gezogen) ziehen(); return; }
  if (!Z.hand[Z.dran].includes(id)) return; if (!R.darf(Z, id) || (Z.gezogen && id !== G.neu)) { K.wackel(id); return; } if (k9[id].r === 11 && Z.hand[Z.dran].length > 1) { wunsch(id); return; } G.laeuft = true; legen(id);
}
function wunsch(id) { const G = P.G, M = K.Z.mitte, o = dran().seite === 'o'; document.querySelectorAll('.wunsch').forEach(x => x.remove()); G.wahl = id; zeichnen(); ton.heben(); const d = el('div', 'wunsch' + (o ? ' dreh' : ''), `<h3>Welche Farbe wünschst du?</h3>${[0, 1, 2, 3].map(s => `<button data-s="${s}">${B.farbe(s, ch())}${(ch() ? B.CH : B.FR).n[s]}</button>`).join('')}`); d.style.left = M.x + 'px'; d.style.top = M.y + 'px'; $('#buehne').appendChild(d);
  const weg = e => { if (!d.contains(e.target)) { d.remove(); G.wahl = G.neu; if (P.G === G) zeichnen(); removeEventListener('pointerdown', weg, true); } }; addEventListener('pointerdown', weg, true); d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; removeEventListener('pointerdown', weg, true); d.remove(); if (!amZug()) return; G.laeuft = true; legen(id, +b.dataset.s); }); }
$('#buehne').addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (!b || !P.G) return; const G = P.G, Z = G.Z, i = +b.closest('[data-i]').dataset.i, a = b.dataset.a; if (a === 'sepp') { Z.sepp[i] = true; ton.tipp(); K.blase(i, 'Tschau!'); schild(G, i, amZug() && Z.dran === i); return; } if (Z.dran !== i || !amZug()) return; if (a === 'auf') { ton.knopf(); G.offen = true; zeichnen(); } else if (a === 'ziehen') { if (!Z.gezogen) ziehen(); } else if (a === 'passen') { ton.taste(); R.passen(Z); zug(); } });
async function rundeFertig() {
  const G = P.G, Z = G.Z, s = G.sp[Z.fertig], neu = G.sp.map((_, i) => R.punkte(Z, i)); G.sp.forEach((_, i) => { G.pkt[i] += neu[i]; }); G.M.length > 1 && (G.offen = false);
  if (G.runde >= P.E.runden) { const m = Math.min(...G.pkt), L = G.sp.filter((_, i) => G.pkt[i] === m); P.schluss({V: G.sp.map((x, i) => ({s: x, punkte: G.pkt[i], text: P.E.runden > 1 ? 'Strafpunkte' : x === s ? 'keine Karten mehr' : `${Z.hand[i].length} Karten übrig`})), sieger: P.E.runden === 1 ? [s] : L, tief: true}); return; }
  ton.eintrag(); P.melden(`${s.name} hat keine Karten mehr`, G.sp.map((x, i) => `${x.name} +${neu[i]}`).join(' · '), 3000); G.runde++; G.beginn = (G.beginn + 1) % G.sp.length; await sleep(3000); if (P.G !== G) return; G.Z = R.neu(G.sp.length, G.beginn); G.letzter = null; G.laeuft = false; zeichnen(); los(G);
}
P.bereit();
})();
