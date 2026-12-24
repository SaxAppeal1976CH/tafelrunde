// Schwarzer Peter für den Spieletisch: 2–6 Spieler. Paare gehen von selbst weg, gezogen wird beim linken Nachbarn; wer den Kater am Schluss hat, verliert.
(function () {
'use strict';
const T = window.Tafel, {$, el, esc, ton} = T, {sleep, mische} = window.Partie;
const P = window.Partie({id: 'peter', min: 2, max: 6, stufen: [{n: 'Mia', d: 'zieht blind'}, {n: 'Max', d: 'passt auf'}], std: () => [{typ: 'm', id: null, sitz: 'u'}, {typ: 'c', stufe: 0, sitz: 'o'}, {typ: 'c', stufe: 1, sitz: 'o'}],
  optionen: [{k: 'paare', n: 'Paare', w: [[8, '8 kurz'], [11, '11'], [14, '14 lang']], std: 11}], aufbau, layout, los, stand: G => ({hand: G.hand, ab: G.ab, dran: G.dran, rang: G.rang, KK: G.KK}), menue: () => []});
const K = window.KartenTisch(P, {reihen: true, karte: antippen, vorne: (c, k) => window.PeterBild.vorne(c, k)});
function aufbau(G, st) {
  const m = mische(Array.from({length: 14}, (_, i) => i)).slice(0, P.E.paare), KK = st ? st.KK : m.flatMap(x => [{m: x}, {m: x}]).concat([{m: 14}]).map((c, id) => Object.assign(c, {id})); K.neu(G, KK);
  if (st) Object.assign(G, st); else { const S = mische(KK.map(c => c.id)), hand = G.sp.map(() => []); S.forEach((id, i) => hand[i % G.sp.length].push(id)); Object.assign(G, {KK, hand, ab: [], dran: Math.floor(Math.random() * G.sp.length), rang: []}); }
  G.sicht = Math.max(0, G.sp.findIndex(s => s.cpu == null)); G.zeig = G.sp.map(s => G.M.length < 2 && s.cpu == null); G.hoch = null; G.wahl = null; $('#lage').insertAdjacentHTML('beforeend', '<div class="hinw"></div>');
}
function layout(G, W, H, u) { K.layout(G, W, H, u); zeichnen(); }
const quelle = G => { for (let k = 1; k < G.sp.length; k++) { const j = (G.dran + k) % G.sp.length; if (G.hand[j].length) return j; } return -1; };
const amZug = () => { const G = P.G; return G && !G.laeuft && !G.fertig && G.sp[G.dran].cpu == null; };
function zeichnen() {
  const G = P.G, M = K.Z.mitte, ich = amZug(), q = ich ? quelle(G) : -1, dreh = G.duo && G.sp[G.dran].seite === 'o', cw0 = K.Z.cw;
  G.ab.forEach((id, i) => { const p = Math.floor(i / 2), f = Math.sin(p * 91.7) * 43758, z = f - Math.floor(f), kl = cw0 * .62, x = M.x + (((p * 7) % 11) / 10 - .5) * Math.min(M.w - kl * 3.2, cw0 * 5), y = q >= 0 ? M.y + (dreh ? -1 : 1) * -M.h * .29 : M.y; K.setz(id, x + (i % 2 ? kl * .36 : -kl * .36), y + (z - .5) * M.h * .1, {cw: kl, z: 10 + i, offen: true, r: (z - .5) * 14 + (i % 2 ? 8 : -8)}); });
  G.sp.forEach((s, i) => { schild(G, i, ich); if (i === q) return; K.faecher(i, G.hand[i], {offen: G.zeig[i] || G.fertig, tipp: s.cpu == null, hoch: id => id === G.hoch}); });
  if (q >= 0) { // Karten des Nachbarn gross in der Mitte, verdeckt
    const h = G.hand[q], n = h.length, cw = Math.min(cw0 * .92, M.h * .45 / 1.4), b = M.w * .9 - cw, st = n > 1 ? Math.min(cw * 1.04, b / (n - 1)) : 0, y0 = M.y + (dreh ? -1 : 1) * M.h * .11; h.forEach((id, k) => { const d = (k - (n - 1) / 2) * st; K.setz(id, M.x + (dreh ? -d : d), y0 - (id === G.hoch ? (dreh ? -1 : 1) * cw * .2 : 0), {cw, z: 200 + k, r: dreh ? 180 : 0, k: 'darf', fest: false}); });
  }
  const t = $('.hinw'); t.textContent = q >= 0 ? `Zieh eine Karte von ${G.sp[q].name}` : ''; t.classList.toggle('dreh', dreh); t.style.left = M.x + 'px'; t.style.top = M.y + (dreh ? -1 : 1) * M.h * .41 + 'px';
}
function schild(G, i, ich) {
  const s = G.sp[i], n = G.hand[i].length, r = G.rang.indexOf(i), txt = r >= 0 ? `${r + 1}. fertig` : `${n} ${n === 1 ? 'Karte' : 'Karten'}`, h = P.schild(s, i, G.dran === i && !G.fertig, txt).replace('class="sp', `class="sp${r >= 0 ? ' raus' : ''}`); if (!K.Z.sp[i].gross) { K.schild(i).innerHTML = h; return; }
  K.leiste(i).innerHTML = h + (n && !G.fertig ? (G.M.length > 1 && G.duo ? `<button class="kn${G.zeig[i] ? '' : ' gold'}" data-a="zeig">${G.zeig[i] ? 'Verdecken' : 'Karten zeigen'}</button>` : '') + `<button class="kn" data-a="misch">Mischen</button>` : '') + `<button class="kn mk" data-menue="${s.seite}" aria-label="Menü">⋯</button>`;
}
async function los(G, alt) { if (!alt) { ton.rassel(5); zeichnen(); P.melden('Zuerst alle Paare weg', '', 1300); await sleep(1300); for (let i = 0; i < G.sp.length; i++) { if (P.G !== G) return; while (paarWeg(i)) { ton.setzen(); zeichnen(); await sleep(230); if (P.G !== G) return; } } raus(G); } zug(); }
function paarWeg(i) { const G = P.G, h = G.hand[i]; for (let a = 0; a < h.length; a++) for (let b = a + 1; b < h.length; b++) if (G.KK[h[a]].m === G.KK[h[b]].m) { const w = [h[a], h[b]]; G.hand[i] = h.filter(x => !w.includes(x)); G.ab.push(...w); return true; } return false; }
function raus(G) { G.sp.forEach((_, i) => { if (!G.hand[i].length && !G.rang.includes(i)) G.rang.push(i); }); }
async function zug() {
  const G = P.G; if (!G || G.fertig) return; raus(G); if (G.rang.length >= G.sp.length - 1) { schluss(); return; } while (!G.hand[G.dran].length) G.dran = (G.dran + 1) % G.sp.length; const s = G.sp[G.dran], q = quelle(G); P.sichern();
  if (s.cpu != null) { G.laeuft = true; zeichnen(); await sleep(900 + Math.random() * 400); if (P.G !== G) return; const h = G.hand[q]; let id = h[Math.floor(Math.random() * h.length)]; if (G.hoch != null && h.includes(G.hoch) && Math.random() < .5) id = G.hoch; if (s.cpu === 1 && G.weiss && G.weiss.i === q && G.weiss.j === G.dran && h.includes(G.weiss.id) && h.length > 1) while (id === G.weiss.id) id = h[Math.floor(Math.random() * h.length)]; nimm(id); return; }
  G.laeuft = true;
  if (G.M.length > 1 && !G.duo && G.sicht !== G.dran || G.M.length > 1 && !G.duo && !G.zeig[G.dran]) { G.zeig = G.sp.map(() => false); zeichnen(); await P.decke(s, 'Nimm das Gerät – nur du sollst deine Karten sehen.', 'Karten zeigen'); if (P.G !== G) return; G.zeig[G.dran] = true; G.sicht = G.dran; P.layout(); }
  if (G.sp[q].cpu == null) mische(G.hand[q]); G.laeuft = false; ton.taste(); P.layout();
}
async function nimm(id) {
  const G = P.G, i = G.dran, q = quelle(G), s = G.sp[i], sieht = s.cpu == null, kater = G.KK[id].m === 14; G.laeuft = true; G.hoch = null; ton.heben(); G.hand[q] = G.hand[q].filter(x => x !== id); const h = G.hand[i]; h.splice(sieht ? Math.floor(h.length / 2) : Math.floor(Math.random() * (h.length + 1)), 0, id); if (kater) G.weiss = {i, id, j: q};
  if (sieht && G.duo) G.zeig[i] = G.zeig[i] || false; const paar = G.hand[i].find(x => x !== id && G.KK[x].m === G.KK[id].m) != null; G.hoch = sieht && G.zeig[i] ? id : null; zeichnen(); await sleep(sieht ? 650 : 450); if (P.G !== G) return;
  if (kater && sieht && (G.zeig[i] || G.M.length < 2)) { ton.fehler(); K.blase(i, 'Der Peter!'); await sleep(700); if (P.G !== G) return; } if (paar) { paarWeg(i); ton.setzen(); K.blase(i, 'Paar!', 1000); } G.hoch = null; zeichnen(); await sleep(paar ? 750 : 300); if (P.G !== G) return;
  raus(G); G.dran = (i + 1) % G.sp.length; zug();
}
function antippen(id) { const G = P.G; if (amZug()) { const q = quelle(G); if (G.hand[q].includes(id)) { nimm(id); return; } } const i = G.hand.findIndex(h => h.includes(id)); if (i < 0 || G.sp[i].cpu != null || G.fertig || !K.Z.sp[i].gross) return; ton.taste(); G.hoch = G.hoch === id ? null : id; zeichnen(); }
$('#buehne').addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (!b || !P.G) return; const G = P.G, i = +b.closest('[data-i]').dataset.i; if (b.dataset.a === 'zeig') { ton.knopf(); G.zeig[i] = !G.zeig[i]; } else { ton.rassel(3); mische(G.hand[i]); G.hoch = null; } zeichnen(); });
function schluss() { const G = P.G, v = G.hand.findIndex(h => h.length); if (v >= 0 && !G.rang.includes(v)) G.rang.push(v); G.fertig = true; zeichnen(); ton.fehler(); const s = G.sp[v]; P.schluss({titel: `${s.name} hat den Schwarzen Peter!`, unter: G.sp.length > 2 ? `${G.sp[G.rang[0]].name} war zuerst fertig` : '', V: G.sp.map((x, i) => ({s: x, punkte: -G.rang.indexOf(i), zeigen: i === v ? '😼' : G.rang.indexOf(i) + 1 + '.', text: i === v ? 'Schwarzer Peter' : 'fertig'})), sieger: [G.sp[G.rang[0]]], warte: 1900}); }
P.bereit();
})();
