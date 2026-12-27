// Spielregeln zum Lernen: ein kleines Buch mit Kapiteln zu jedem Spiel.
// Erscheint als Knopf «Spielregeln» auf der Startkarte und als Eintrag im Menü ⋯ während der Partie.
// Wer oben am Tisch sitzt, bekommt das Buch zu sich gedreht.
(function () {
'use strict';

// ---------- kleine Bausteine für Text und Bilder ----------
const ul = (...li) => '<ul>' + li.map(x => `<li>${x}</li>`).join('') + '</ul>';
const tab = (kopf, zeilen) => '<table class="rg-tab">' + (kopf ? '<tr>' + kopf.map(k => `<th>${k}</th>`).join('') + '</tr>' : '') +
  zeilen.map(z => '<tr>' + z.map((c, i) => `<td${i === 0 ? ' class="rg-n"' : ''}>${c}</td>`).join('') + '</tr>').join('') + '</table>';
const bild = (svg, txt) => `<figure class="rg-bild">${svg}${txt ? `<figcaption>${txt}</figcaption>` : ''}</figure>`;

// Brettausschnitt: n×n Felder, Figuren/Steine, Zielpunkte und Pfeile
function gitter(n, teile, pfeile = [], nurDunkel = false) {
  const S = 40, W = n * S;
  let s = `<svg viewBox="-6 -6 ${W + 12} ${W + 12}" aria-hidden="true"><rect x="-6" y="-6" width="${W + 12}" height="${W + 12}" rx="6" fill="#3a2010"/>`;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dunkel = (x + y) % 2 === 1;
    s += `<rect x="${x * S}" y="${y * S}" width="${S}" height="${S}" fill="${dunkel ? '#8a5a32' : '#ead2a4'}"/>`;
  }
  s += `<rect x="0" y="0" width="${W}" height="${W}" fill="none" stroke="#e0b44c" stroke-width="1.5"/>`;
  const mx = x => x * S + S / 2;
  pfeile.forEach(([a, b, c, d]) => {
    s += `<path d="M${mx(a)} ${mx(b)}L${mx(c)} ${mx(d)}" stroke="#c0392b" stroke-width="4" stroke-linecap="round" marker-end="url(#rgPf)" opacity=".9"/>`;
  });
  teile.forEach(t => {
    const x = mx(t.x), y = mx(t.y);
    if (t.t === 'ziel') s += `<circle cx="${x}" cy="${y}" r="7" fill="#2e8b57" stroke="#fff" stroke-width="1.5"/>`;
    else if (t.t === 'land') s += `<circle cx="${x}" cy="${y}" r="14" fill="none" stroke="#e0b44c" stroke-width="3" stroke-dasharray="5 4"/>`;
    else if (t.t === 'w' || t.t === 'b') s += `<circle cx="${x}" cy="${y}" r="15" fill="${t.t === 'w' ? '#f4e6c4' : '#3a2416'}" stroke="${t.t === 'w' ? '#a88654' : '#120904'}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="8" fill="none" stroke="${t.t === 'w' ? '#c9ab78' : '#6b4a33'}" stroke-width="1.2"/>` + (t.x2 ? `<text x="${x}" y="${y + 6}" text-anchor="middle" font-size="16" fill="#c0392b">×</text>` : '');
    else if (t.img) s += `<image href="${t.img}" x="${x - 30}" y="${y - 36}" width="60" height="60"/>`;
    else s += `<text x="${x}" y="${y + 12}" text-anchor="middle" font-size="34" fill="#1d120a">${t.s}</text>`;
  });
  return s + '<defs><marker id="rgPf" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#c0392b"/></marker></defs></svg>';
}
// Mühle-Brett mit einer geschlossenen Mühle
function muehleBild() {
  const P = [[0, 0], [3, 0], [6, 0], [1, 1], [3, 1], [5, 1], [2, 2], [3, 2], [4, 2], [0, 3], [1, 3], [2, 3], [4, 3], [5, 3], [6, 3], [2, 4], [3, 4], [4, 4], [1, 5], [3, 5], [5, 5], [0, 6], [3, 6], [6, 6]];
  const k = v => 14 + v * 32;
  let s = '<svg viewBox="0 0 220 220" aria-hidden="true"><rect width="220" height="220" rx="8" fill="#ead2a4"/>';
  for (const r of [0, 1, 2]) s += `<rect x="${k(r)}" y="${k(r)}" width="${(6 - 2 * r) * 32}" height="${(6 - 2 * r) * 32}" fill="none" stroke="#5a3a18" stroke-width="2.5"/>`;
  s += `<path d="M${k(3)} ${k(0)}V${k(2)}M${k(3)} ${k(4)}V${k(6)}M${k(0)} ${k(3)}H${k(2)}M${k(4)} ${k(3)}H${k(6)}" stroke="#5a3a18" stroke-width="2.5"/>`;
  P.forEach(([x, y]) => { s += `<circle cx="${k(x)}" cy="${k(y)}" r="4" fill="#5a3a18"/>`; });
  s += `<rect x="${k(0) - 14}" y="${k(0) - 14}" width="${6 * 32 + 28}" height="28" rx="14" fill="none" stroke="#e0a020" stroke-width="3"/>`;
  [[0, 0], [3, 0], [6, 0]].forEach(([x, y]) => { s += `<circle cx="${k(x)}" cy="${k(y)}" r="11" fill="#f4e6c4" stroke="#a88654" stroke-width="2"/>`; });
  [[1, 3], [5, 5], [3, 4]].forEach(([x, y]) => { s += `<circle cx="${k(x)}" cy="${k(y)}" r="11" fill="#3a2416" stroke="#120904" stroke-width="2"/>`; });
  return s + '</svg>';
}
// Halma: Sprungkette über eine Reihe Löcher
function halmaBild() {
  let s = '<svg viewBox="0 0 300 120" aria-hidden="true"><rect width="300" height="120" rx="10" fill="#ead2a4"/>';
  const x = i => 30 + i * 40;
  for (let i = 0; i < 7; i++) s += `<circle cx="${x(i)}" cy="80" r="11" fill="#c9a46a"/>`;
  [[1, '#2f7fd0'], [3, '#d8473d']].forEach(([i, f]) => { s += `<circle cx="${x(i)}" cy="80" r="11" fill="${f}" stroke="#0005"/>`; });
  s += `<circle cx="${x(0)}" cy="80" r="11" fill="#3d9a5b" stroke="#0005"/><circle cx="${x(4)}" cy="80" r="13" fill="none" stroke="#e0a020" stroke-width="3" stroke-dasharray="5 4"/>`;
  s += `<path d="M${x(0)} 66Q${x(1)} 22 ${x(2)} 64M${x(2)} 66Q${x(3)} 22 ${x(4)} 64" fill="none" stroke="#c0392b" stroke-width="3.5" marker-end="url(#rgPf2)"/>`;
  return s + '<defs><marker id="rgPf2" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#c0392b"/></marker></defs></svg>';
}
// Carrom: Brett von oben mit Grundlinie, Schussstein und Weg in die Tasche
function carromBild() {
  let s = '<svg viewBox="0 0 220 220" aria-hidden="true"><rect width="220" height="220" rx="12" fill="#3a1d0c"/><rect x="16" y="16" width="188" height="188" fill="#ead2a4"/>';
  [[24, 24], [196, 24], [24, 196], [196, 196]].forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="9" fill="#120904"/>`; });
  s += '<rect x="50" y="168" width="120" height="10" rx="5" fill="#d8473d" opacity=".35"/><path d="M50 173H170" stroke="#2b1a10" stroke-width="1.5"/>';
  s += '<circle cx="110" cy="110" r="34" fill="none" stroke="#2b1a10" stroke-width="1.5"/>';
  s += '<path d="M92 173L140 92" stroke="#2b1a10" stroke-width="2" stroke-dasharray="4 4"/><path d="M146 84L188 36" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="4 4" marker-end="url(#rgPf3)"/>';
  s += '<circle cx="146" cy="84" r="7" fill="#f4e6c4" stroke="#a88654" stroke-width="1.5"/><circle cx="110" cy="110" r="7" fill="#c0392b"/><circle cx="96" cy="104" r="7" fill="#3a2416"/><circle cx="102" cy="122" r="7" fill="#f4e6c4" stroke="#a88654"/>';
  s += '<circle cx="92" cy="173" r="10" fill="#fffdf6" stroke="#4060a0" stroke-width="2"/><path d="M92 173L81 191" stroke="#2b1a10" stroke-width="1.5" opacity=".5"/><circle cx="81" cy="192" r="5" fill="#e0b44c"/>';
  return s + '<defs><marker id="rgPf3" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#c0392b"/></marker></defs></svg>';
}
// Vier in einer Reihe: 7×6-Rahmen mit einer schrägen Viererlinie
function vierBild() {
  const S = 30, X = c => 22 + c * S, Y = r => 22 + (5 - r) * S;
  const B = {'1,0': 1, '2,1': 1, '3,2': 1, '4,3': 1, '2,0': 2, '3,0': 2, '3,1': 2, '4,0': 2, '4,1': 1, '4,2': 2, '5,0': 1};
  let s = `<svg viewBox="0 0 ${14 + 7 * S + 14} ${14 + 6 * S + 14}" aria-hidden="true"><rect width="${28 + 7 * S}" height="${28 + 6 * S}" rx="10" fill="#8a5a32"/>`;
  for (let c = 0; c < 7; c++) for (let r = 0; r < 6; r++) {
    const p = B[c + ',' + r];
    s += `<circle cx="${X(c)}" cy="${Y(r)}" r="11.5" fill="${p === 1 ? '#f4e6c4' : p === 2 ? '#a8352a' : '#2a160b'}" stroke="${p === 1 ? '#a88654' : p === 2 ? '#5e1009' : '#1a0c05'}" stroke-width="1.5"/>`;
  }
  return s + `<path d="M${X(1) - 8} ${Y(0) + 8}L${X(4) + 8} ${Y(3) - 8}" stroke="#e0a020" stroke-width="4" stroke-linecap="round" opacity=".9"/></svg>`;
}
// Go-Ausschnitt: n×n Kreuzungen; b = schwarz, w = weiss, f = Freiheit/Auge (grün)
function goBild(n, teile) {
  const S = 34, W = (n - 1) * S, M = 22;
  let s = `<svg viewBox="${-M} ${-M} ${W + 2 * M} ${W + 2 * M}" aria-hidden="true"><rect x="${-M}" y="${-M}" width="${W + 2 * M}" height="${W + 2 * M}" rx="6" fill="#dcae63"/>`;
  for (let i = 0; i < n; i++) s += `<path d="M${i * S} 0V${W}M0 ${i * S}H${W}" stroke="#3a2410" stroke-width="1.4"/>`;
  teile.forEach(t => {
    const x = t.x * S, y = t.y * S;
    if (t.t === 'b') s += `<circle cx="${x}" cy="${y}" r="15" fill="#1d1d20"/>`;
    else if (t.t === 'w') s += `<circle cx="${x}" cy="${y}" r="15" fill="#f6f3ea" stroke="#9b917c" stroke-width="1"/>`;
    else if (t.t === 'f') s += `<circle cx="${x}" cy="${y}" r="6" fill="#2e8b57" stroke="#fff" stroke-width="1.5"/>`;
  });
  return s + '</svg>';
}
// Kalaha-Skizze: unten = eigene Reihe (links → rechts), oben = Gegner; Schatz rechts eigener, links Gegner
function kalahaBild(unten, oben, su, so, mark, pfeil) {
  const px = j => 70 + j * 36;
  let s = '<svg viewBox="0 0 320 124" aria-hidden="true"><rect x="2" y="6" width="316" height="112" rx="50" fill="#7a4a22"/>';
  s += '<ellipse cx="27" cy="62" rx="16" ry="42" fill="#3c200c"/><ellipse cx="293" cy="62" rx="16" ry="42" fill="#3c200c"/>';
  s += `<text x="27" y="67" text-anchor="middle" font-size="15" font-weight="700" fill="#f6e2a8">${so}</text><text x="293" y="67" text-anchor="middle" font-size="15" font-weight="700" fill="#f6e2a8">${su}</text>`;
  for (let j = 0; j < 6; j++) {
    s += `<circle cx="${px(j)}" cy="40" r="14" fill="#3c200c"/><text x="${px(j)}" y="45" text-anchor="middle" font-size="13" font-weight="700" fill="#f6e2a8">${oben[5 - j]}</text>`;
    s += `<circle cx="${px(j)}" cy="84" r="14" fill="#3c200c"${mark === j ? ' stroke="#e0b44c" stroke-width="3"' : ''}/><text x="${px(j)}" y="89" text-anchor="middle" font-size="13" font-weight="700" fill="#f6e2a8">${unten[j]}</text>`;
  }
  if (pfeil) s += `<path d="${pfeil}" fill="none" stroke="#c0392b" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  return s + '</svg>';
}
// Wikinger-Schach-Skizze: Ausschnitt w×h Felder; t: a = Angreifer, v = Verteidiger, k = König, x = geschlagen, z = Zielpunkt, e = Burg/Thron
function taflBild(w, h, teile, pfeil) {
  const S = 34, M = 8;
  let s = `<svg viewBox="${-M} ${-M} ${w * S + 2 * M} ${h * S + 2 * M}" aria-hidden="true"><rect x="${-M}" y="${-M}" width="${w * S + 2 * M}" height="${h * S + 2 * M}" rx="6" fill="#3b2414"/><rect x="0" y="0" width="${w * S}" height="${h * S}" fill="#cba572"/>`;
  for (let i = 0; i <= w; i++) s += `<path d="M${i * S} 0V${h * S}" stroke="#5a2e10" stroke-width="1.2"/>`;
  for (let i = 0; i <= h; i++) s += `<path d="M0 ${i * S}H${w * S}" stroke="#5a2e10" stroke-width="1.2"/>`;
  teile.forEach(t => {
    const x = t.x * S + S / 2, y = t.y * S + S / 2;
    if (t.t === 'e') s += `<rect x="${x - 13}" y="${y - 13}" width="26" height="26" fill="rgba(70,30,8,.4)" stroke="#c99a40" stroke-width="1.6"/><path d="M${x} ${y - 8}L${x + 8} ${y}L${x} ${y + 8}L${x - 8} ${y}Z" fill="none" stroke="#c99a40" stroke-width="1.4"/>`;
    else if (t.t === 'a') s += `<circle cx="${x}" cy="${y}" r="12" fill="#2a2826" stroke="#b8824a" stroke-width="1.6"/>`;
    else if (t.t === 'v') s += `<circle cx="${x}" cy="${y}" r="12" fill="#f4ead2" stroke="#8f7347" stroke-width="1.6"/>`;
    else if (t.t === 'k') s += `<circle cx="${x}" cy="${y}" r="14" fill="#fbf3dd" stroke="#a77a28" stroke-width="2"/><path d="M${x - 7} ${y + 5}L${x - 8} ${y - 4}L${x - 3.5} ${y}L${x} ${y - 7}L${x + 3.5} ${y}L${x + 8} ${y - 4}L${x + 7} ${y + 5}Z" fill="#d6a648" stroke="#6b4512" stroke-width="1"/>`;
    else if (t.t === 'x') s += `<path d="M${x - 9} ${y - 9}L${x + 9} ${y + 9}M${x + 9} ${y - 9}L${x - 9} ${y + 9}" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/>`;
    else if (t.t === 'z') s += `<circle cx="${x}" cy="${y}" r="5" fill="#e0b44c" stroke="#5a3a0c" stroke-width="1"/>`;
  });
  if (pfeil) s += `<path d="${pfeil}" fill="none" stroke="#c0392b" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  return s + '</svg>';
}
// Domino-Skizze: Steine in einer Reihe; [a, b] waagrecht, Pasch [a, a] quer; x = Ziehen-Symbol
function dominoBild(steine, notiz) {
  const AU = {0: [], 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]]};
  const hW = 30;
  let x = 10, inner = '';
  const augen = (v, cx, cy, quer) => AU[v].map(([i, j]) => `<circle cx="${cx + (quer ? j : i) * 8 - 8}" cy="${cy + (quer ? i : j) * 8 - 8}" r="3" fill="#1a1410"/>`).join('');
  steine.forEach(([a, b]) => {
    if (a === b) {
      inner += `<rect x="${x}" y="8" width="${hW}" height="${2 * hW}" rx="5" fill="#f4ead2" stroke="#8d7a55" stroke-width="1.5"/><path d="M${x + 4} ${8 + hW}H${x + hW - 4}" stroke="#7a6440" stroke-width="1.5"/>`;
      inner += augen(a, x + hW / 2, 8 + hW / 2) + augen(b, x + hW / 2, 8 + hW * 1.5);
      x += hW + 2;
    } else {
      inner += `<rect x="${x}" y="${8 + hW / 2}" width="${2 * hW}" height="${hW}" rx="5" fill="#f4ead2" stroke="#8d7a55" stroke-width="1.5"/><path d="M${x + hW} ${8 + hW / 2 + 4}V${8 + hW * 1.5 - 4}" stroke="#7a6440" stroke-width="1.5"/>`;
      inner += augen(a, x + hW / 2, 8 + hW, true) + augen(b, x + hW * 1.5, 8 + hW, true);
      x += 2 * hW + 2;
    }
  });
  const W = x + 8 + (notiz ? 70 : 0);
  if (notiz) inner += `<text x="${x + 6}" y="${8 + hW + 5}" font-size="15" font-weight="700" fill="#c0392b">${notiz}</text>`;
  return `<svg viewBox="0 0 ${W} ${2 * hW + 16}" aria-hidden="true"><rect x="0" y="0" width="${W}" height="${2 * hW + 16}" rx="8" fill="#1f4d36"/>${inner}</svg>`;
}
// Leiterspiel-Skizze: zwei Reihen à 5 Felder, Leiter 2 → 9, Rutsche 7 → 4
function leiterBild() {
  const W = 52, H = 52, x0 = 10, y0 = 10, mitte = (c, r) => [x0 + c * W + W / 2, y0 + r * H + H / 2];
  let s = `<svg viewBox="0 0 ${x0 * 2 + 5 * W + 90} ${y0 * 2 + 2 * H}" aria-hidden="true"><rect x="0" y="0" width="${x0 * 2 + 5 * W}" height="${y0 * 2 + 2 * H}" rx="10" fill="#4a2c16"/>`;
  for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) {
    const nr = r === 1 ? c + 1 : 10 - c;
    s += `<rect x="${x0 + c * W}" y="${y0 + r * H}" width="${W}" height="${H}" fill="${(r + c) % 2 ? '#d2ab72' : '#e2c08a'}" stroke="#7a5228" stroke-width="1"/>`;
    s += `<text x="${x0 + c * W + 5}" y="${y0 + r * H + 14}" font-size="12" font-weight="600" fill="#6b4520">${nr}</text>`;
  }
  const [ax, ay] = mitte(1, 1), [bx, by] = mitte(1, 0);
  s += `<path d="M${ax - 9} ${ay + 8}L${bx - 9} ${by - 8}M${ax + 9} ${ay + 8}L${bx + 9} ${by - 8}" stroke="#7a4a1e" stroke-width="4" stroke-linecap="round"/>`;
  for (let y = by - 2; y < ay + 6; y += 10) s += `<path d="M${ax - 9} ${y}H${ax + 9}" stroke="#a8713a" stroke-width="3" stroke-linecap="round"/>`;
  const [cx, cy] = mitte(3, 0), [dx, dy] = mitte(3, 1);
  s += `<path d="M${cx} ${cy}C${cx + 18} ${cy + 18} ${dx - 18} ${dy - 18} ${dx} ${dy}" fill="none" stroke="#8f2219" stroke-width="13" stroke-linecap="round"/>`;
  s += `<path d="M${cx} ${cy}C${cx + 18} ${cy + 18} ${dx - 18} ${dy - 18} ${dx} ${dy}" fill="none" stroke="#e0675a" stroke-width="8" stroke-linecap="round"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="9" fill="none" stroke="#8f2219" stroke-width="2.5"/>`;
  const lx = x0 * 2 + 5 * W + 8;
  s += `<text x="${lx}" y="${y0 + 34}" font-size="14" font-weight="700" fill="#3d8a3d">Leiter:</text><text x="${lx}" y="${y0 + 50}" font-size="13" fill="#3d8a3d">2 → 9 hinauf</text>`;
  s += `<text x="${lx}" y="${y0 + 78}" font-size="14" font-weight="700" fill="#c0392b">Rutsche:</text><text x="${lx}" y="${y0 + 94}" font-size="13" fill="#c0392b">7 → 4 hinunter</text>`;
  return s + '</svg>';
}
// Solitär-Skizze: drei Löcher in einer Reihe – Kugel, Kugel, frei – und der Sprung
function solitaerBild(teile) {
  const W = 300, H = 112, xs = [60, 150, 240];
  let s = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><rect x="8" y="28" width="${W - 16}" height="${H - 36}" rx="38" fill="#9a6436" stroke="#3a1f0c" stroke-width="2"/>`;
  teile.forEach((t, i) => {
    const x = xs[i], y = 70;
    s += `<circle cx="${x}" cy="${y}" r="17" fill="#2a1408"/>`;
    if (t === 'k' || t === 'x') s += `<circle cx="${x}" cy="${y}" r="15" fill="${t === 'x' ? '#c2364a' : '#2f62c9'}"/><circle cx="${x - 5}" cy="${y - 6}" r="4.5" fill="#fff" fill-opacity=".8"/>`;
    if (t === 'x') s += `<path d="M${x - 9} ${y - 9}L${x + 9} ${y + 9}M${x + 9} ${y - 9}L${x - 9} ${y + 9}" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`;
    if (t === 'z') s += `<circle cx="${x}" cy="${y}" r="20" fill="none" stroke="#ffd76a" stroke-width="3" stroke-dasharray="5 4"/>`;
  });
  s += `<path d="M${xs[0]} 46Q150 0 ${xs[2] - 6} 44" fill="none" stroke="#3d8a3d" stroke-width="4" stroke-linecap="round"/><path d="M${xs[2] - 20} 34L${xs[2] - 5} 45L${xs[2] - 23} 49" fill="none" stroke="#3d8a3d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  return s + '</svg>';
}
// Patience-Skizze: eine Reihe absteigend rot/schwarz und eine Ablage mit Ass und Zwei
function patienceBild() {
  const karte = (x, y, rang, sym, rot, w = 46, h = 64) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="6" fill="#fffaf0" stroke="#bfa57a" stroke-width="1.5"/>` +
    `<text x="6" y="17" font-size="15" font-weight="700" font-family="Cinzel, Georgia, serif" fill="${rot ? '#bf1f2f' : '#1b1714'}">${rang}</text><text x="${w - 7}" y="17" font-size="14" text-anchor="end" fill="${rot ? '#bf1f2f' : '#1b1714'}">${sym}</text></g>`;
  let s = '<svg viewBox="0 0 300 170" aria-hidden="true"><rect width="300" height="170" rx="12" fill="#1f4d31"/>';
  s += karte(20, 14, 'K', '♠', false) + karte(20, 38, 'D', '♥', true) + karte(20, 62, 'B', '♣', false) + karte(20, 86, '10', '♦', true);
  s += `<rect x="200" y="14" width="46" height="64" rx="6" fill="none" stroke="rgba(235,215,160,.5)" stroke-dasharray="4 3"/>` + karte(200, 14, 'A', '♥', true) + karte(206, 22, '2', '♥', true);
  s += '<text x="74" y="150" font-size="13" fill="#e9d3a0">Reihe: absteigend, rot auf schwarz</text><text x="186" y="104" font-size="13" fill="#e9d3a0">Ablage: Ass, 2, 3 …</text>';
  return s + '</svg>';
}
// Planeten-Duell: Skizze mit zwei Stationen, einem Planeten und der gebogenen Flugbahn
function planetenBild() {
  return '<svg viewBox="0 0 300 150" aria-hidden="true"><rect width="300" height="150" rx="12" fill="#0a1030"/>' +
    [[20, 20], [60, 120], [120, 18], [200, 130], [255, 30], [280, 95], [95, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#9fc4ff"/>`).join('') +
    '<circle cx="150" cy="84" r="24" fill="#d98a4a"/><path d="M128 76h44M126 88h48M131 98h38" stroke="#7a3a1c" stroke-width="4" opacity=".6"/>' +
    '<path d="M34 112C70 40 150 18 196 44 232 64 250 88 264 108" fill="none" stroke="#3ee6ff" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round"/>' +
    '<path d="M34 112L56 74" stroke="#3ee6ff" stroke-width="4"/><path d="M61 65l1 14-12-7z" fill="#3ee6ff"/>' +
    '<circle cx="32" cy="116" r="9" fill="none" stroke="#3ee6ff" stroke-width="4"/><circle cx="268" cy="114" r="9" fill="none" stroke="#ff5fd2" stroke-width="4"/></svg>';
}
const knopf = t => `<span class="rg-kn">${t}</span>`;
const FIG = n => `figuren/w_${n}.webp?v=staunton2`;
const fig = (n, t) => `<span class="rg-fz"><img class="rg-fig" src="${FIG(n)}" alt="">${t}</span>`;

// ---------- Inhalte ----------
const R = {
schach: {titel: 'Schach', kapitel: [
  {t: 'Ziel', h: ul(
    'Setze den gegnerischen <b>König schachmatt</b>: Er wird angegriffen und kann sich nicht mehr retten.',
    '<b>Weiss beginnt</b>, danach wird abwechselnd gezogen – pro Zug genau eine Figur.',
    'Geschlagen wird, indem man auf das Feld einer gegnerischen Figur zieht. Sie verlässt das Brett.',
    'Nur der Springer darf über andere Figuren springen.')},
  {t: 'Die Figuren', h: bild(gitter(5, [{x: 2, y: 2, img: FIG('springer')}, ...[[0, 1], [0, 3], [1, 0], [1, 4], [3, 0], [3, 4], [4, 1], [4, 3]].map(([x, y]) => ({x, y, t: 'ziel'}))]), 'Der Springer zieht im «L»') + tab(null, [
    [fig('koenig', 'König'), 'ein Feld in jede Richtung'],
    [fig('dame', 'Dame'), 'beliebig weit gerade und schräg'],
    [fig('turm', 'Turm'), 'beliebig weit gerade'],
    [fig('laeufer', 'Läufer'), 'beliebig weit schräg – bleibt immer auf seiner Feldfarbe'],
    [fig('springer', 'Springer'), 'zwei Felder gerade, dann eins zur Seite («L»); springt über alles'],
    [fig('bauer', 'Bauer'), 'ein Feld vorwärts, beim ersten Zug auch zwei; schlägt schräg vorwärts']])},
  {t: 'Schach und Matt', h: ul(
    'Wird dein König angegriffen, steht er im <b>Schach</b>. Du musst das sofort beheben: König wegziehen, eine Figur dazwischenstellen oder den Angreifer schlagen.',
    'Du darfst nie so ziehen, dass dein eigener König angegriffen ist.',
    'Geht nichts davon, ist es <b>Schachmatt</b> – die Partie ist verloren.',
    '<b>Patt</b>: Wer dran ist, hat keinen erlaubten Zug, steht aber nicht im Schach. Dann endet die Partie unentschieden (Remis).')},
  {t: 'Besondere Züge', h: ul(
    '<b>Rochade</b>: Der König zieht zwei Felder Richtung Turm, der Turm springt über ihn auf die andere Seite. Nur wenn beide noch nie gezogen haben, nichts dazwischen steht und der König nicht durch ein angegriffenes Feld zieht.',
    '<b>Umwandlung</b>: Erreicht ein Bauer die letzte Reihe, wird er zu einer Dame, einem Turm, Läufer oder Springer – meistens zur Dame.',
    '<b>En passant</b>: Zieht ein gegnerischer Bauer zwei Felder vor und landet direkt neben deinem Bauern, darfst du ihn im nächsten Zug schräg schlagen, als wäre er nur ein Feld gezogen.')},
  {t: 'Tipps zum Lernen', h: ul(
    'Bring zuerst <b>Springer und Läufer</b> heraus und besetze die Mitte.',
    '<b>Rochiere früh</b> – dann steht dein König sicher.',
    'Vor jedem Zug fragen: <b>Was greift der Gegner an?</b> Steht eine meiner Figuren ungeschützt?',
    'Ungefährer Wert: Bauer 1 · Springer 3 · Läufer 3 · Turm 5 · Dame 9.',
    'Gegen den Computer mit der leichtesten Stufe beginnen und «Tipp» oft benutzen.')},
  {t: 'So geht’s am Tisch', h: ul(
    'Figur antippen: Punkte zeigen, wohin sie darf. Dann das Zielfeld antippen – oder die Figur hinziehen.',
    `${knopf('Tipp')} zeigt einen guten Zug als Pfeil.`,
    `${knopf('Zurück')} nimmt deinen letzten Zug zurück (die Partie zählt dann nicht für die Wertung).`,
    `${knopf('Remis')} bietet ein Unentschieden an.`,
    `Im Menü ${knopf('⋯')}: Neue Partie, Aufgeben, Ton.`)}
]},

muehle: {titel: 'Mühle', kapitel: [
  {t: 'Ziel', h: ul(
    'Nimm dem Gegner so viele Steine weg, dass er nur noch <b>zwei</b> hat –',
    '– oder sperre ihn so ein, dass er <b>keinen Zug</b> mehr machen kann.',
    'Jeder hat <b>9 Steine</b>. Das Brett hat 24 Punkte auf drei Quadraten, verbunden durch Linien.')},
  {t: 'Drei Phasen', h: ul(
    '<b>1. Setzen</b>: Abwechselnd setzt jeder einen Stein auf einen freien Punkt, bis alle 9 auf dem Brett sind.',
    '<b>2. Ziehen</b>: Jetzt zieht man einen eigenen Stein entlang einer Linie auf einen freien Nachbarpunkt.',
    '<b>3. Springen</b>: Wer nur noch 3 Steine hat, darf mit einem Stein auf jeden freien Punkt springen.')},
  {t: 'Die Mühle', h: bild(muehleBild(), 'Drei helle Steine in einer Linie: Mühle!') + ul(
    '<b>Drei eigene Steine in einer Linie</b> sind eine Mühle.',
    'Wer eine Mühle schliesst, nimmt dem Gegner <b>einen Stein</b> weg.',
    'Steine in einer Mühle sind geschützt – ausser alle Steine des Gegners stehen in Mühlen.',
    'Mühle öffnen und im nächsten Zug wieder schliessen gibt jedes Mal einen weiteren Stein.',
    '<b>Zwickmühle</b>: zwei Mühlen nebeneinander – mit jedem Zug schliesst sich eine.')},
  {t: 'Tipps zum Lernen', h: ul(
    'Beim Setzen nicht nur an Mühlen denken: Bleib <b>beweglich</b>, sonst bist du später eingesperrt.',
    'Die Punkte in der Mitte der Seiten haben vier Nachbarn – sie sind besonders wertvoll.',
    'Hat der Gegner zwei Steine in einer Linie, besetze den dritten Punkt.')},
  {t: 'So geht’s am Tisch', h: ul(
    'Setzen: freien Punkt antippen. Ziehen: Stein antippen, dann Ziel antippen – oder den Stein hinziehen.',
    'Nach einer Mühle den gegnerischen Stein antippen, der weg soll.',
    `${knopf('Tipp')}, ${knopf('Zurück')} und ${knopf('Remis')} wie beim Schach; im Menü ${knopf('⋯')} Neue Partie und Aufgeben.`)}
]},

eile: {titel: 'Eile mit Weile', kapitel: [
  {t: 'Ziel', h: ul(
    'Jeder hat <b>4 Steine</b>. Bring alle einmal ums Brett und in deine farbige <b>Zielbahn</b>.',
    'Wer zuerst alle vier im Ziel hat, gewinnt.',
    '2 bis 4 Spieler, auch gegen den Computer.')},
  {t: 'Würfeln und ziehen', h: ul(
    'Wer dran ist, würfelt und zieht einen Stein um die Augenzahl <b>vorwärts</b>.',
    'Mit einer <b>6</b> kommt ein Stein aus dem Haus auf dein Startfeld – oder du ziehst 6 vor. Nach einer 6 würfelst du <b>nochmals</b>.',
    'Ins Ziel musst du <b>genau</b> hineinwürfeln – zu viele Augen gehen nicht.',
    'Auf ein Feld mit einem eigenen Stein darfst du nicht ziehen.',
    'Kannst du gar nicht ziehen, ist der Nächste dran.')},
  {t: 'Schlagen und Bänkli', h: ul(
    'Landest du genau auf einem <b>gegnerischen Stein</b>, muss er zurück ins Haus.',
    'Die <b>weissen Bänkli</b> sind sicher: Dort kann niemand geschlagen werden.',
    'Ein <b>besetztes Bänkli sperrt den Weg</b> – niemand darf darüber hinwegziehen, auch du selbst nicht.',
    'Daher der Name: Wer zu schnell rennt, steht vor einem Bänkli und kommt nicht weiter.')},
  {t: 'Tipps zum Lernen', h: ul(
    'Stell dich auf ein Bänkli vor die Gegner – das bremst sie.',
    'Lass keinen Stein <b>1 bis 6 Felder vor</b> einem Gegner stehen, wenn es sich vermeiden lässt.',
    'Lieber mehrere Steine im Spiel haben als einen allein vorausschicken.')},
  {t: 'So geht’s am Tisch', h: ul(
    '<b>Würfel antippen</b> zum Würfeln.',
    'Dann den Stein antippen, der ziehen soll. Um einen Stein herauszubringen, in dein Haus tippen.',
    `Computer auf der Startkarte antippen = Stufe wechseln. Im Menü ${knopf('⋯')}: Neue Partie, Sammlung.`)}
]},

wuerfel: {titel: 'Fünf Würfel', kapitel: [
  {t: 'Ziel', h: ul(
    'Am meisten <b>Punkte</b> nach 13 Runden.',
    'In jeder Runde trägst du genau <b>eine Zeile</b> deines Blocks ein – jede Zeile nur einmal.',
    '1 bis 6 Spieler, auch gegen den Computer.')},
  {t: 'Ein Zug', h: ul(
    'Du hast bis zu <b>3 Würfe</b>.',
    'Nach jedem Wurf die Würfel <b>antippen, die du behalten willst</b>. Die anderen würfelst du nochmals.',
    'Danach eine freie Zeile wählen und eintragen. Passt nichts, musst du eine Zeile mit 0 Punkten füllen («streichen»).')},
  {t: 'Die Zeilen', h: tab(['Zeile', 'Bedingung', 'Punkte'], [
    ['Einer bis Sechser', 'nur diese Zahl zählt', 'Summe dieser Würfel'],
    ['Bonus', 'oben zusammen mindestens 63', '+35'],
    ['Dreierpasch', '3 gleiche', 'Summe aller Würfel'],
    ['Viererpasch', '4 gleiche', 'Summe aller Würfel'],
    ['Full House', '3 gleiche + 2 gleiche', '25'],
    ['Kleine Strasse', '4 in Folge (z. B. 2-3-4-5)', '30'],
    ['Grosse Strasse', '5 in Folge', '40'],
    ['Fünf Gleiche', 'alle fünf gleich', '50'],
    ['Chance', 'beliebig', 'Summe aller Würfel']]) +
    '<p class="rg-p">Weitere Fünf Gleiche nach einer eingetragenen 50 geben <b>50 Extrapunkte</b> und zählen auch als Full House oder Strasse.</p>'},
  {t: 'Tipps zum Lernen', h: ul(
    'Für den <b>Bonus</b> reichen dreimal jede Zahl oben (3 Einer, 3 Zweier …). Vier Sechser gleichen eine schwache Zahl aus.',
    'Die <b>Chance</b> ist dein Notnagel für einen schlechten Wurf.',
    'Musst du streichen, dann lieber Einer oder Fünf Gleiche als eine wertvolle Zeile.',
    `${knopf('Tipp')} zeigt, was ein guter Spieler jetzt tun würde.`)},
  {t: 'So geht’s am Tisch', h: ul(
    `${knopf('Würfeln')} antippen. Würfel antippen = behalten (nochmals antippen = wieder freigeben).`,
    'Zeile im Block antippen zum Eintragen – die möglichen Punkte stehen schon da.',
    `Im Menü ${knopf('⋯')}: Neue Partie, Sammlung, Ton.`)}
]},

dame: {titel: 'Dame', kapitel: [
  {t: 'Ziel', h: ul(
    '<b>Schlage alle gegnerischen Steine</b> – oder sperre sie so ein, dass der Gegner nicht mehr ziehen kann.',
    'Gespielt wird nur auf den <b>dunklen Feldern</b>. Jeder hat 12 Steine. Weiss (hell) beginnt.')},
  {t: 'Ziehen und Schlagen', h: bild(gitter(6, [{x: 0, y: 5, t: 'w'}, {x: 1, y: 4, t: 'b', x2: 1}, {x: 2, y: 3, t: 'land'}, {x: 3, y: 2, t: 'b', x2: 1}, {x: 4, y: 1, t: 'land'}], [[0, 5, 2, 3], [2, 3, 4, 1]]), 'Doppelsprung: beide dunklen Steine fallen') + ul(
    'Ein Stein zieht <b>ein Feld schräg vorwärts</b>.',
    'Geschlagen wird, indem man über einen gegnerischen Stein <b>springt</b> – das Feld dahinter muss frei sein. Steine schlagen <b>vorwärts und rückwärts</b>.',
    'Geht nach dem Sprung ein weiterer, wird <b>weitergesprungen</b> (Mehrfachsprung).',
    '<b>Schlagpflicht</b>: Kannst du schlagen, musst du schlagen.')},
  {t: 'Die Dame', h: ul(
    'Endet ein Stein seinen Zug auf der <b>gegnerischen Grundlinie</b>, wird er zur Dame.',
    'Die Dame zieht und schlägt <b>beliebig weit schräg</b> – vorwärts und rückwärts («fliegende Dame»).',
    'Eine Dame ist viel wert: Sie kann quer übers Brett zuschlagen.')},
  {t: 'Tipps zum Lernen', h: ul(
    'Lass deine <b>hinterste Reihe</b> möglichst lange stehen – so wird der Gegner schwer zur Dame.',
    'Halte deine Steine <b>zusammen</b>; einzelne Steine werden leicht geschlagen.',
    'Nutze die Schlagpflicht: Ein kleines Opfer kann den Gegner in einen Doppelsprung locken.')},
  {t: 'So geht’s am Tisch', h: ul(
    'Stein antippen: Ziele leuchten. Dann Ziel antippen oder hinziehen.',
    'Bei Mehrfachsprüngen springt der Stein Feld für Feld weiter.',
    `Im Menü ${knopf('⋯')}: Tipp, Zurück, Aufgeben, Neue Partie.`)}
]},

backgammon: {titel: 'Backgammon', kapitel: [
  {t: 'Ziel', h: ul(
    'Bring als Erster alle <b>15 Steine</b> in dein <b>Heimfeld</b> und würfle sie dann hinaus («abtragen»).',
    'Das Brett hat 24 Zungen. Du ziehst im Hufeisen in eine Richtung, dein Gegner in die andere.',
    'Dein Heimfeld sind die letzten 6 Zungen deines Weges.')},
  {t: 'Würfeln und ziehen', h: ul(
    'Zu Beginn würfelt jeder einen Würfel – die höhere Zahl beginnt und spielt beide Zahlen.',
    'Jede Würfelzahl ist ein eigener Zug. Ein Stein darf auch beide Zahlen nacheinander nutzen.',
    '<b>Pasch</b> (zwei gleiche): Du ziehst die Zahl <b>viermal</b>.',
    'Erlaubt ist eine Zunge, die leer ist, eigene Steine hat oder <b>genau einen</b> gegnerischen Stein. Zwei oder mehr gegnerische Steine sperren sie.',
    'Du musst so viele Würfel wie möglich nutzen; geht nur einer, dann der höhere.')},
  {t: 'Schlagen und Bar', h: ul(
    'Ein einzelner Stein heisst <b>Blot</b>. Landet ein Gegner darauf, kommt dein Stein auf die <b>Bar</b> in der Mitte.',
    'Wer Steine auf der Bar hat, muss sie <b>zuerst wieder einwürfeln</b> – ins Heimfeld des Gegners. Vorher darf er nichts anderes ziehen.',
    'Zwei eigene Steine auf einer Zunge sind sicher.')},
  {t: 'Abtragen und Gewinn', h: ul(
    'Erst wenn <b>alle 15 Steine im Heimfeld</b> sind, darfst du abtragen.',
    'Passt die Würfelzahl genau, geht der Stein hinaus. Ist sie höher, darfst du nur den hintersten Stein hinausnehmen.',
    '<b>Gammon</b>: Der Gegner hat noch keinen Stein abgetragen – zählt doppelt.',
    '<b>Backgammon</b>: Er hat zudem noch einen Stein auf der Bar oder in deinem Heimfeld – zählt dreifach.')},
  {t: 'Tipps zum Lernen', h: ul(
    'Baue <b>Punkte</b> (zwei Steine zusammen) – besonders in deinem Heimfeld. Das sperrt den Gegner.',
    'Lass möglichst <b>keine Blots</b> in Reichweite des Gegners stehen.',
    'Führst du deutlich, renne nach Hause; liegst du hinten, halte Punkte im gegnerischen Feld.')},
  {t: 'So geht’s am Tisch', h: ul(
    `${knopf('Würfeln')} antippen. Dann einen Stein antippen: <b>goldene Ringe</b> zeigen, wohin er darf.`,
    `Kurz nach dem letzten Zug ist der Gegner dran – bis dahin kannst du mit ${knopf('Rückgängig')} zurück.`,
    `Im Menü ${knopf('⋯')}: Aufgeben, Neue Partie, Ton.`)}
]},

halma: {titel: 'Halma', kapitel: [
  {t: 'Ziel', h: ul(
    'Bring alle deine Kugeln in die <b>gegenüberliegende Sternspitze</b>.',
    'Wer zuerst alle Kugeln im Ziel hat, gewinnt.',
    '2 bis 6 Spieler. Jede Farbe startet in einer Spitze des Sterns.')},
  {t: 'Ziehen und Springen', h: bild(halmaBild(), 'Sprungkette: grün springt zweimal') + ul(
    'Pro Zug bewegst du <b>eine Kugel</b>:',
    'entweder <b>ein Loch weiter</b> zu einem freien Nachbarloch,',
    'oder du <b>springst</b> über eine direkt benachbarte Kugel (egal welche Farbe) ins freie Loch dahinter.',
    'Sprünge darfst du zu einer <b>Kette</b> aneinanderreihen – in beliebige Richtungen.',
    'Übersprungene Kugeln bleiben stehen. Geschlagen wird nicht.')},
  {t: 'Besondere Regeln', h: ul(
    'In den Spitzen <b>anderer Spieler</b> darfst du nicht stehen bleiben – durchspringen ist erlaubt.',
    'Eine Kugel, die im Ziel angekommen ist, bleibt im Ziel.')},
  {t: 'Tipps zum Lernen', h: ul(
    'Baue <b>Leitern</b>: Kugeln mit je einem Loch Abstand ergeben lange Sprungketten.',
    'Vergiss die <b>hintersten Kugeln</b> nicht – sie entscheiden am Ende.',
    'Nutze auch die Kugeln der Gegner als Sprungbrett.')},
  {t: 'So geht’s am Tisch', h: ul(
    'Kugel antippen: Alle erreichbaren Löcher leuchten. Ziel antippen – der Weg wird gezeigt.',
    `Im Menü ${knopf('⋯')} gibt es einen ${knopf('Tipp')}.`)}
]},

carrom: {titel: 'Carrom', kapitel: [
  {t: 'Ziel', h: ul(
    'Schnippe deine Steine (<b>Weiss</b> oder <b>Schwarz</b>) mit dem Schussstein in die vier <b>Ecktaschen</b>.',
    'Wer zuerst alle 9 eigenen Steine versenkt hat – und die rote <b>Dame</b> ist gedeckt –, gewinnt.',
    'Gespielt wird immer von der eigenen <b>Grundlinie</b> aus.')},
  {t: 'Der Stoss', h: bild(carromBild(), 'Schussstein auf der Linie, Ziel: Stein in die Ecke') + ul(
    'Den Schussstein auf deiner Linie <b>hin- und herschieben</b>. Er muss frei liegen.',
    'Dann <b>zurückziehen wie eine Schleuder</b> – je weiter, desto stärker – und <b>loslassen</b>.',
    'Geschossen wird nur nach vorne, weg von dir.',
    'Versenkst du einen eigenen Stein oder die Dame, darfst du <b>nochmals</b>.')},
  {t: 'Die Dame und Fouls', h: ul(
    'Versenkst du die Dame, musst du sie <b>decken</b>: im selben oder nächsten Stoss einen eigenen Stein versenken. Sonst kommt sie zurück in die Mitte.',
    'Den <b>letzten eigenen Stein</b> erst, wenn die Dame gedeckt ist.',
    '<b>Foul</b>: Fällt der Schussstein in eine Tasche, kommt ein schon versenkter eigener Stein zurück in die Mitte, und der Zug ist vorbei.')},
  {t: 'Mit 3 oder 4 Spielern', h: ul(
    '<b>4 Spieler</b>: zwei Teams. Partner sitzen sich gegenüber und spielen dieselbe Farbe.',
    '<b>3 Spieler</b>: Punktespiel. Jeder Stein zählt für den, der ihn versenkt: Schwarz 10, Weiss 20, Dame 50. Wer am Schluss am meisten hat, gewinnt.')},
  {t: 'Tipps zum Lernen', h: ul(
    'Am leichtesten sind Steine <b>nahe einer Tasche</b>, die fast in einer Linie mit dem Schussstein liegen.',
    'Lieber <b>sanft</b> spielen – harte Stösse verteilen alles und der Schussstein fällt eher in eine Tasche.',
    'Die gestrichelte Linie zeigt, wohin der getroffene Stein rollt.')},
  {t: 'So geht’s am Tisch', h: ul(
    'Auf die Linie tippen oder den Schussstein seitlich ziehen = verschieben.',
    'Vom Schussstein weg nach hinten ziehen = zielen. Der <b>Ring</b> zeigt die Kraft: grün sanft, rot stark.',
    'Nur ganz wenig ziehen und loslassen = abbrechen.')}
]},

paare: {titel: 'Paare finden', kapitel: [
  {t: 'Ziel', h: ul(
    'Finde die meisten <b>Paare</b> – zwei Karten mit demselben Bild.',
    'Allein, zu mehrt oder gegen den Computer.')},
  {t: 'So wird gespielt', h: ul(
    'Alle Karten liegen verdeckt. Wer dran ist, deckt <b>zwei Karten</b> auf.',
    '<b>Gleiches Bild</b>: Du behältst das Paar und bist <b>nochmals</b> dran.',
    '<b>Verschieden</b>: Die Karten werden wieder umgedreht, der Nächste ist dran.',
    'Sind alle Paare gefunden, gewinnt, wer am meisten hat.')},
  {t: 'Tipps zum Lernen', h: ul(
    'Gut <b>merken</b>, wo welches Bild lag – auch bei den Zügen der anderen.',
    'Zuerst eine <b>unbekannte</b> Karte aufdecken. Kennst du das passende Bild schon, deckst du es als zweite auf.',
    'Die Computer-Gegner: Träumer vergisst viel, Aufpasser merkt sich einiges, Elefant vergisst nichts.')},
  {t: 'So geht’s am Tisch', h: ul(
    'Karte antippen zum Aufdecken.',
    'Auf der Startkarte wählst du Motive (Tiere, Natur, Reise) und Mitspieler.',
    `Im Menü ${knopf('⋯')}: Neue Partie, Sammlung.`)}
]},

puzzle: {titel: 'Puzzle', kapitel: [
  {t: 'Ziel', h: ul(
    'Setze das <b>Bild</b> wieder zusammen.',
    'Alle puzzeln <b>gleichzeitig</b> – jeder Finger kann ein Teil nehmen.')},
  {t: 'So wird gespielt', h: ul(
    'Teil mit dem Finger <b>ziehen</b>. Liegt es nahe an seinem richtigen Platz, <b>rastet es ein</b>.',
    'Auf der Startkarte wählst du das Bild – auch ein <b>eigenes Foto</b> – und die Zahl der Teile (12 bis 150).',
    'Dein Puzzle wird <b>gespeichert</b>: Du kannst später weitermachen.')},
  {t: 'Tipps zum Lernen', h: ul(
    `Zuerst die <b>Ränder und Ecken</b> – dafür gibt es ${knopf('Ränder zuerst')}.`,
    `${knopf('Vorlage')} blendet das Bild schwach auf der Tafel ein.`,
    'Teile nach <b>Farben</b> sortieren: Himmel zu Himmel, Wasser zu Wasser.')}
]},

vier: {titel: 'Vier in einer Reihe', kapitel: [
  {t: 'Ziel', h: bild(vierBild(), 'Hell hat vier schräg in einer Linie') + ul(
    'Bring als Erster <b>vier eigene Steine in eine Linie</b> – waagrecht, senkrecht oder schräg.',
    'Der Rahmen hat <b>7 Spalten</b> und <b>6 Reihen</b>. Jeder hat 21 Steine. <b>Hell</b> beginnt.')},
  {t: 'So wird gespielt', h: ul(
    'Abwechselnd wirft jeder <b>einen Stein</b> oben in eine Spalte.',
    'Der Stein <b>fällt ganz nach unten</b> – bis auf den Boden oder auf den obersten Stein der Spalte.',
    'Ist eine Spalte voll, geht dort nichts mehr hinein.',
    'Ist der ganze Rahmen voll und niemand hat vier, endet die Partie <b>unentschieden</b>.')},
  {t: 'Tipps zum Lernen', h: ul(
    'Die <b>mittlere Spalte</b> ist die wertvollste: Durch sie gehen die meisten Viererlinien.',
    'Schau vor jedem Zug: <b>Kann der Gegner im nächsten Zug gewinnen?</b> Dann zuerst dort hinein.',
    'Lege nie einen Stein <b>direkt unter</b> eine Stelle, an der dein Gegner vier hätte – sonst setzt er obendrauf.',
    'Stark sind <b>zwei Drohungen auf einmal</b>: Der Gegner kann nur eine verhindern.')},
  {t: 'So geht’s am Tisch', h: ul(
    'Spalte <b>antippen</b> – der Stein fällt hinein. Oder Finger auf das Brett legen, zur Spalte ziehen und loslassen.',
    'Sitzt ihr euch gegenüber, liegt der Rahmen <b>quer</b>: Beide sehen ihn von der Seite, die Steine fallen zur Seite.',
    `Im Menü ${knopf('⋯')}: Tipp, Zug zurück, Aufgeben, Neue Partie.`)}
]},

patience: {titel: 'Patience', kapitel: [
  {t: 'Ziel', h: ul(
    'Alle 52 Karten sollen auf die <b>vier Ablagen</b> oben rechts – je eine Farbe, vom <b>Ass bis zum König</b>.',
    'Man spielt allein. Nicht jede Verteilung geht auf – dann einfach neu geben.')},
  {t: 'Die Auslage', h: bild(patienceBild(), 'Links eine Reihe, rechts eine Ablage.') + ul(
    '<b>Sieben Reihen</b>: in der ersten 1 Karte, in der letzten 7. Nur die unterste ist offen.',
    'Oben links liegt der <b>Stapel</b> mit den übrigen Karten, daneben die gezogenen Karten.',
    'Oben rechts sind die <b>vier Ablagen</b>.')},
  {t: 'Legen', h: ul(
    'In den Reihen legt man <b>absteigend</b> und <b>abwechselnd rot und schwarz</b>: auf eine schwarze 8 eine rote 7.',
    'Man darf auch ganze offene Folgen verschieben.',
    'Wird eine verdeckte Karte frei, dreht sie sich von selbst um.',
    'In eine <b>leere Reihe</b> darf nur ein <b>König</b>.',
    'Auf die Ablagen kommt zuerst das <b>Ass</b>, dann 2, 3 … bis König – immer dieselbe Farbe.')},
  {t: 'Der Stapel', h: ul(
    'Stapel antippen: <b>eine Karte</b> (leichter) oder <b>drei Karten</b> (klassisch) werden aufgedeckt – das wählst du auf der Startkarte.',
    'Nur die oberste gezogene Karte ist spielbar.',
    'Ist der Stapel leer, dreht ein Tippen die gezogenen Karten wieder um – so oft du willst.')},
  {t: 'Bedienen', h: ul(
    'Karte <b>antippen</b>: Sie springt an den besten Platz – zuerst auf eine Ablage, sonst in eine passende Reihe.',
    'Oder die Karte (mit allem darunter) <b>ziehen</b> und loslassen.',
    'Sind alle Karten offen und der Stapel leer, legt sich der Rest <b>von selbst</b> ab.')},
  {t: 'Hilfe', h: ul(
    `${knopf('Zurück')} nimmt Züge zurück – so oft du willst.`,
    `${knopf('Tipp')} zeigt einen sinnvollen Zug. Gibt es keinen mehr, sagt er es dir.`,
    'Merke: Zuerst Karten aus den Reihen mit vielen verdeckten Karten befreien.')},
  {t: 'So geht’s am Tisch', h: ul(
    'Auf der Startkarte wählst du, wer spielt, und ob du <b>oben</b> oder <b>unten</b> sitzt – die Karten drehen sich zu dir.',
    'Die Uhr läuft ab dem ersten Zug. Deine <b>Bestzeit</b> kommt in die Rangliste.',
    `Im Menü ${knopf('⋯')}: Neu geben, Dasselbe Spiel von vorn, Spielregeln.`)}
]},

handel: {titel: 'Säumerpfade', kapitel: [
  {t: 'Ziel', h: ul(
    'Säumer trugen früher Waren mit Maultieren über die Alpen. Kaufe billig, reise über die Pässe, verkaufe teuer.',
    'Nach der letzten Runde gewinnt, wer am meisten besitzt: <b>Gulden</b>, dazu Ware zum halben Grundpreis und 40 pro Kontor.')},
  {t: 'Dein Zug', h: ul(
    'Du hast <b>3 Reisetage</b>. Die Zahl auf dem Weg sagt, wie viele Tage er kostet.',
    'Ort antippen: Du siehst seine Preise. Leuchtet er, geht es mit <b>Hinreisen</b> los.',
    'Handeln darfst du an jedem Ort, an dem du gerade bist, vor und nach dem Reisen.',
    `${knopf('Zurück')} macht den letzten Schritt rückgängig, ${knopf('Zug beenden')} gibt weiter. Jede Runde beginnt jemand anderes.`)},
  {t: 'Markt', h: ul(
    '<b>Zu kaufen</b> (grün) bietet der Ort an, <b>Gesucht</b> (rot) kauft er dir ab. Antippen = eine Last.',
    'Jede gekaufte Last macht die nächste teurer, jede verkaufte drückt den Preis. Mit der Zeit erholt er sich.',
    '▲ heisst gerade günstig für dich, ▼ ungünstig.',
    'Das Bild im Ort auf der Karte zeigt, was es dort zu kaufen gibt.')},
  {t: 'Aufträge', h: ul(
    'Es hängen immer drei Aufträge aus, die Fahne zeigt den Ort. Wer zuerst liefert, bekommt den Lohn.',
    'Der Lohn ist höher als der Marktpreis. Nach der angegebenen Runde verfällt der Auftrag.')},
  {t: 'Ausbauen', h: ul(
    '<b>Maultier</b>: trägt 2 Lasten mehr, bis höchstens 10. Jedes weitere kostet mehr.',
    '<b>Kontor</b> für 60 Gulden, höchstens 3: Du kaufst dort 15 % billiger und verkaufst 15 % teurer. Handeln andere dort, bekommst du pro Last 1 Gulden.')},
  {t: 'Ereignisse', h: ul(
    'Jede Runde passiert etwas: <b>Neuschnee</b> macht einen Pass um einen Tag länger, eine <b>Lawine</b> sperrt ihn.',
    'Ein <b>Jahrmarkt</b> oder eine gesuchte Ware bringt bessere Preise, eine gute Ernte macht Ware billiger.')},
  {t: 'Kniffe', h: ul(
    'Seide und Kristall bringen am meisten, brauchen aber Geld. Mit Käse, Wein und Salz kommst du auf Touren.',
    'Nie leer reisen: Der Norden will Wein, Reis und Seide, der Süden Käse, Salz und Kristall.',
    'Früh ein Maultier kaufen lohnt sich, in den letzten Runden nicht mehr.')}
]},

jass: {titel: 'Jass', kapitel: [
  {t: 'Ziel', h: ul(
    '36 Karten, jeder bekommt 9. In jeder Runde gibt es <b>157 Punkte</b> zu holen.',
    '<b>Schieber:</b> Platz 1 und 3 spielen zusammen gegen Platz 2 und 4. Welches Team zuerst das Ziel erreicht (500, 1000 oder 2500), gewinnt – auch mitten in einer Runde.',
    '<b>Differenzler:</b> Jeder spielt für sich und sagt vorher an, wie viele Punkte er macht. Die Abweichung wird aufgeschrieben. Wer am Schluss am wenigsten hat, gewinnt.')},
  {t: 'Trumpf ansagen', h: ul(
    'Im Schieber wählt die Vorhand: eine der vier Farben als Trumpf, <b>Obenabe</b> (Ass ist die höchste Karte, kein Trumpf) oder <b>Undenufe</b> (Sechs ist die höchste, kein Trumpf).',
    `Mit ${knopf('Schieben')} gibst du die Wahl an deinen Partner weiter. Er muss dann ansagen.`,
    'Die Vorhand spielt immer die erste Karte aus. In der nächsten Runde ist der Nächste Vorhand.',
    'Im Differenzler bestimmt der Zufall die Trumpffarbe.')},
  {t: 'Stechen', h: ul(
    'Gespielt wird reihum gegen den Uhrzeiger: Nach dir kommt der Spieler rechts.',
    '<b>Farbe angeben:</b> Wer die ausgespielte Farbe hat, muss sie spielen – oder mit Trumpf stechen. Was erlaubt ist, leuchtet.',
    'Wer die Farbe nicht hat, darf jede Karte spielen.',
    '<b>Untertrumpfen</b> ist verboten: Liegt schon ein Trumpf, darfst du keinen tieferen dazulegen – ausser du hast nur noch Trumpf.',
    'Wird Trumpf ausgespielt, muss Trumpf angegeben werden. Einzige Ausnahme: Der Trumpf-Under (Bauer) muss nie gespielt werden.',
    'Die höchste Karte der ausgespielten Farbe gewinnt den Stich – ausser es liegt Trumpf, dann der höchste Trumpf. Wer sticht, spielt als Nächster aus.')},
  {t: 'Kartenwerte', h: tab(['Karte', 'Punkte', 'als Trumpf'], [
    ['Ass', '11', '11'], ['König', '4', '4'], ['Ober / Dame', '3', '3'], ['Under / Bauer', '2', '<b>20</b> (höchster Trumpf)'], ['Banner / Zehn', '10', '10'], ['Neun', '0', '<b>14</b> (zweithöchster, «Nell»)'], ['Acht', '0', '0'], ['Sieben, Sechs', '0', '0']]) + ul(
    'Obenabe und Undenufe: Die Acht zählt 8. Bei Undenufe zählt die Sechs 11 und das Ass 0.',
    'Der letzte Stich gibt 5 Punkte dazu.',
    '<b>Match:</b> Macht ein Team alle neun Stiche, gibt es 100 Punkte obendrauf.')},
  {t: 'Weis und Stöck', h: ul(
    'Der Weis wird beim ersten Stich von selbst gemeldet. Nur das Team mit dem <b>besten</b> Weis schreibt – dafür alle seine Weise.',
    'Bei gleichem Wert gewinnt der Weis mit mehr Karten, dann die höhere Karte, dann Trumpf, dann wer früher dran ist.') + tab(['Weis', 'Punkte'], [
    ['Drei Karten in Folge, gleiche Farbe', '20'], ['Vier in Folge', '50'], ['Fünf in Folge', '100'], ['jede weitere Karte', '+50'], ['Vier Gleiche (Ass, König, Ober, Banner)', '100'], ['Vier Neuner', '150'], ['Vier Under / Bauern', '200']]) + ul(
    '<b>Stöck:</b> König und Ober (Dame) von Trumpf in derselben Hand geben 20 Punkte, sobald beide gespielt sind.',
    'Weisen lässt sich auf der Startkarte abschalten.')},
  {t: 'Zählung', h: ul(
    '<b>Einfach:</b> Alles zählt einmal.',
    '<b>Mehrfach:</b> Schellen und Schilten (französisch: Schaufel und Kreuz) zählen doppelt, Obenabe und Undenufe dreifach – auch Weis, Stöck und Match. Dazu passt das Ziel 2500.')},
  {t: 'Differenzler', h: ul(
    'Zuerst sagt jeder mit dem Zahlenfeld an, wie viele der 157 Punkte er holen will. Die Ansagen der anderen bleiben bis zum Ende der Runde verdeckt.',
    'Es gibt keine Teams, keinen Weis und kein Match.',
    'Nach der Runde zählt der Unterschied zwischen Ansage und gemachten Punkten. Gespielt werden 4, 8 oder 12 Runden.')},
  {t: 'Am Tisch', h: ul(
    'Im Menü ⋯ findest du den <b>letzten Stich</b> und den Punktestand.',
    `Zu zweit am Tisch gegenüber bleiben die Karten verdeckt, bis du ${knopf('Karten zeigen')} antippst. Nach deinem Zug decken sie sich wieder zu.`,
    'Sitzt ihr auf Platz 1 und 3, spielt ihr zusammen gegen die zwei Computer. Auf Platz 1 und 2 spielt ihr gegeneinander, jeder mit einem Computer als Partner.')}]},
tschau: {titel: 'Tschau Sepp', kapitel: [
  {t: 'Ziel', h: ul(
    'Jeder bekommt 7 Karten. Wer zuerst keine mehr hat, gewinnt die Runde.',
    'Die anderen schreiben die Karten in ihrer Hand als Strafpunkte auf. Nach der letzten Runde gewinnt, wer am wenigsten hat.')},
  {t: 'Dein Zug', h: ul(
    'Lege eine Karte mit gleicher <b>Farbe</b> oder gleichem <b>Bild</b>. Was passt, leuchtet.',
    `Passt nichts: ${knopf('Ziehen')} oder den Stapel antippen. Die gezogene Karte darfst du gleich legen, wenn sie passt.`)},
  {t: 'Besondere Karten', h: tab(['Karte', 'Wirkung'], [
    ['7', 'Der Nächste nimmt 2 Karten – oder legt auch eine 7, dann sind es 4, 6 …'],
    ['8', 'Der Nächste setzt aus.'],
    ['Under / Bube', 'Passt fast immer. Du wünschst eine Farbe.'],
    ['Ass', 'Du bist gleich nochmal dran.']])},
  {t: 'Tschau!', h: ul(
    `Hast du nur noch eine Karte, drücke ${knopf('Tschau!')} – schon beim Legen der zweitletzten oder gleich danach.`,
    'Vergessen? Dann nimmst du 2 Karten.')},
  {t: 'Strafpunkte', h: ul(
    'Under/Bube 20 · Ass 11 · Banner/Zehn 10 · König 4 · Ober/Dame 3 · sonst die Zahl auf der Karte.',
    'Den Under also nicht bis zum Schluss behalten!')},
  {t: 'So geht’s am Tisch', h: ul(
    'Spielen mehrere Menschen, sind die Karten verdeckt, bis du drankommst und sie aufdeckst.',
    'Auf der Startkarte wählst du Schweizer oder französische Karten.')}
]},

peter: {titel: 'Schwarzer Peter', kapitel: [
  {t: 'Ziel', h: ul(
    'Alle Karten gibt es doppelt, nur den schwarzen Kater nicht. Wer ihn am Schluss hat, verliert.')},
  {t: 'So geht es', h: ul(
    'Zuerst fliegen alle Paare weg.',
    'Dann ziehst du reihum beim nächsten Nachbarn eine verdeckte Karte. Gibt sie ein Paar, ist es gleich weg.',
    'Wer keine Karten mehr hat, ist fertig und in Sicherheit.')},
  {t: 'Kniffe', h: ul(
    `Hast du den Peter? ${knopf('Mischen')}, damit niemand weiss, wo er steckt.`,
    'Tippe eine deiner Karten an, dann steht sie etwas vor. Der Computer lässt sich davon oft verführen.')}
]},

poker: {titel: 'Poker', kapitel: [
  {t: 'Ziel', h: ul(
    'Jeder startet mit <b>1000 Talern</b> Spielgeld. Echtes Geld gibt es hier nicht.',
    'Du bekommst zwei eigene Karten, dazu liegen am Ende fünf in der Mitte. Die besten fünf aus sieben zählen.')},
  {t: 'Ablauf', h: ul(
    'Zwei Spieler zahlen den Pflichteinsatz. Dann wird viermal gesetzt: am Anfang, nach drei, nach vier und nach fünf Karten in der Mitte.',
    `${knopf('Passen')} = aussteigen · ${knopf('Schieben')} = nichts setzen · ${knopf('Mitgehen')} = gleich viel setzen · ${knopf('Erhöhen')} = mehr setzen.`,
    'Steigen alle anderen aus, gewinnst du den Topf ohne Zeigen.',
    'Das <b>D</b> wandert reihum, die zwei nach ihm zahlen den Pflichteinsatz. Er steigt mit der Zeit.')},
  {t: 'Was gewinnt?', h: tab(['Blatt', 'Beispiel'], [
    ['Straight Flush', '5 6 7 8 9 in einer Farbe'], ['Vierling', '9 9 9 9'], ['Full House', 'K K K 4 4'], ['Flush', 'fünf in einer Farbe'], ['Strasse', '5 6 7 8 9 gemischt'],
    ['Drilling', '7 7 7'], ['Zwei Paare', 'D D 5 5'], ['Paar', 'A A'], ['Höchste Karte', 'wenn sonst nichts']]) + ul('Oben schlägt unten. Bei Gleichstand zählt die höhere Karte, sonst wird geteilt.')},
  {t: 'Alles setzen', h: ul(
    'Wer weniger Taler hat, darf mit allem mitgehen. Er kann dann nur den Teil gewinnen, den er mitbezahlt hat.')},
  {t: 'So geht’s am Tisch', h: ul(
    'Spielen mehrere Menschen, liegen die Karten verdeckt. <b>Gedrückt halten</b> zeigt sie, solange der Finger drauf ist. Mit der anderen Hand abschirmen.')},
  {t: 'Kniffe', h: ul(
    'Mit zwei schwachen Karten früh passen kostet fast nichts.',
    'Hohe Paare und zwei hohe Karten sind stark, vor allem gegen wenige Gegner.')}
]},

schiffe: {titel: 'Schiffe versenken', kapitel: [
  {t: 'Ziel', h: ul('Finde alle fünf Schiffe der anderen Flotte, bevor deine gefunden sind.')},
  {t: 'Aufstellen', h: ul('Schiffe mit dem Finger ziehen, antippen dreht sie.', `${knopf('Zufällig')} stellt alle neu auf.`, 'Schiffe dürfen sich nicht berühren, auch nicht an den Ecken.')},
  {t: 'Schiessen', h: ul('Tippe auf ein Feld im anderen See.', '<b>Stern</b> = Treffer, <b>Ring</b> = Wasser.', 'Nach einem Treffer schiesst du nochmal (auf der Startkarte abschaltbar).', 'Ist ein Schiff versenkt, wird das Wasser rundherum aufgedeckt: Dort kann keines mehr liegen.')},
  {t: 'Flotte', h: tab(['Schiff', 'Felder'], [['Dampfschiff', '5'], ['Fähre', '4'], ['Nauen', '3'], ['Segelschiff', '3'], ['Ruderboot', '2']])},
  {t: 'Zu zweit', h: ul('Deine Flotte bleibt verdeckt. Halte sie gedrückt, um sie kurz zu sehen.')}]},
kaese: {titel: 'Käsekästchen', kapitel: [
  {t: 'Ziel', h: ul('Schliesse mehr Kästchen als die anderen.')},
  {t: 'Ziehen', h: ul('Tippe auf eine Linie zwischen zwei Punkten. Du kannst den Finger noch verschieben, bevor du loslässt.', 'Wer die <b>vierte Seite</b> zieht, bekommt das Kästchen mit Käse und zieht <b>nochmal</b>.')},
  {t: 'Tipp', h: ul('Zieh möglichst nie die dritte Seite: Sonst schenkst du das Kästchen dem Nächsten.', 'Am Schluss zählt, wer die langen Reihen öffnen muss.')}]},
wort: {titel: 'Wort retten', kapitel: [
  {t: 'Ziel', h: ul('Errate das gesuchte Wort Buchstabe für Buchstabe.')},
  {t: 'Raten', h: ul('Tippe auf einen Buchstaben. Stimmt er, gibt es <b>1 Punkt</b> für jedes Vorkommen, und du rätst weiter.', 'Stimmt er nicht, reisst ein <b>Seil</b>, und der Nächste ist dran.', 'Wer das Wort fertig macht, bekommt <b>3 Punkte</b> dazu.', 'Nach acht Fehlern fliegt der Ballon davon.')},
  {t: 'Eigene Wörter', h: ul('Mit «selbst ausdenken» gibt reihum jemand ein Wort ein, die anderen raten.', 'Fliegt der Ballon weg, bekommt 3 Punkte, wer das Wort ausgedacht hat.')}]},
gitter: {titel: 'Buchstabengitter', kapitel: [
  {t: 'Ziel', h: ul('Finde alle Wörter der Liste im Gitter.')},
  {t: 'Markieren', h: ul('Fahre mit dem Finger vom ersten zum letzten Buchstaben.', 'Klein: waagrecht und senkrecht. Mittel: auch schräg. Gross: auch rückwärts.', `${knopf('Tipp')} zeigt den ersten Buchstaben eines Wortes, kostet aber Punkte.`)},
  {t: 'Mit mehreren', h: ul('Reihum hat jeder 30 Sekunden, um ein Wort zu finden. Lange Wörter geben mehr Punkte.', 'Zu zweit am Tisch sucht jeder gleichzeitig in seinem Gitter. Die Wörter sind gleich – wer eines zuerst findet, bekommt es.')}]},
quiz: {titel: 'Schweiz-Quiz', kapitel: [
  {t: 'Ziel', h: ul('Beantworte die Fragen richtig und möglichst schnell.')},
  {t: 'Antworten', h: ul('Vier Antworten, eine stimmt. Du hast 20 Sekunden.', 'Richtig gibt 50 Punkte, dazu bis zu <b>50 Punkte für Tempo</b>.', 'Falsch oder zu spät gibt nichts.', 'Nach der Auflösung geht es mit einem Tipp auf die Karte sofort weiter.')},
  {t: 'Mit mehreren', h: ul('Am Tisch gegenüber antworten beide gleichzeitig, jeder auf seiner Seite.', 'Sitzen mehrere auf einer Seite, bekommt jeder reihum seine eigene Frage.')}]},
malen: {titel: 'Zeichnen und Raten', kapitel: [
  {t: 'Ziel', h: ul('Zeichne so, dass die anderen deinen Begriff schnell erraten.')},
  {t: 'Ablauf', h: ul('Nur wer zeichnet, sieht die drei Begriffe und wählt einen.', 'Die anderen rufen laut, was sie sehen.', 'Wer es zuerst weiss, dessen <b>Schild wird angetippt</b>.')},
  {t: 'Punkte', h: ul('Wer es errät: 2 Punkte und bis zu 3 für Tempo.', 'Wer gezeichnet hat: 3 Punkte.', 'Läuft die Zeit ab, bekommt niemand etwas.')},
  {t: 'Werkzeuge', h: ul(`${knopf('Zurück')} nimmt den letzten Strich weg und holt nach ${knopf('Leeren')} das Bild zurück.`, 'Buchstaben und Zahlen zeichnen gilt nicht.')}]},
billard: {titel: 'Billard', kapitel: [
  {t: 'Ziel', h: ul('Versenke alle Kugeln deiner Gruppe und danach die schwarze Acht.')},
  {t: 'Stossen', h: ul('Ziele mit dem Finger auf dem Tisch: Die Linie zeigt, wohin die weisse Kugel rollt.', 'Zieh an der <b>Kraftleiste</b> und lass los. Ganz zurückgeschoben bricht den Stoss ab.', 'Auf der kleinen weissen Kugel wählst du, wo der Stock trifft: So bekommt die Kugel Drall.')},
  {t: 'Gruppen', h: ul('Volle sind 1 bis 7, halbe 9 bis 15. Wer zuerst eine Kugel versenkt, bekommt diese Gruppe.', 'Wer eine eigene Kugel versenkt, spielt weiter.')},
  {t: 'Foul', h: ul('Weisse versenkt, keine Kugel oder zuerst eine falsche getroffen: Die andere Seite darf die Weisse frei hinlegen.', 'Wer die <b>Acht zu früh</b> versenkt, verliert.')}]},
burg: {titel: 'Burg verteidigen', kapitel: [
  {t: 'Ziel', h: ul('Halte 20 Wellen auf. Kommt ein Räuber bis zur Burg, verlierst du Herzen.')},
  {t: 'Bauen', h: ul('Zieh einen Turm auf die Wiese, oder tippe ihn an und dann das Feld.', 'Tippe auf einen Turm, um ihn <b>auszubauen</b> (bis Stufe 3) oder zu verkaufen.', 'Dann rufst du die nächste Welle. Bauen geht auch während der Welle.')},
  {t: 'Türme', h: tab(['Turm', 'Stärke'], [['Bogenturm', 'schnell, trifft auch Raben'], ['Steinschleuder', 'trifft Gruppen am Boden'], ['Eisbrunnen', 'bremst alle ringsum'], ['Armbrust', 'weit, durchschlägt Schilde'], ['Glockenturm', 'Türme ringsum schiessen schneller']])},
  {t: 'Räuber', h: ul('<b>Läufer</b> sind schnell, <b>Schildträger</b> und <b>Rammböcke</b> gut geschützt.', '<b>Raben</b> fliegen direkt zur Burg.', 'In Welle 10 und 20 kommt der <b>Räuberhauptmann</b>.')}]},
detektiv: {titel: 'Detektivfall', kapitel: [
  {t: 'Ziel', h: ul('Finde heraus, wer es war. Jede Person war in einem Raum und hatte einen Gegenstand dabei, alle verschieden.')},
  {t: 'Ermitteln', h: ul('Tippe auf Räume mit Lupe und auf Leute mit Fragezeichen.', 'Die <b>rote Spur</b> sagt, woran man die gesuchte Person erkennt.', 'Einen erledigten Hinweis kannst du antippen und durchstreichen.')},
  {t: 'Notizbuch', h: ul('Ein Tipp macht ein Kreuz, der zweite einen Haken. Ein Haken streicht den Rest der Reihe und Spalte.', `${knopf('Tipp')} trägt etwas ein oder zeigt einen Fehler, kostet aber Punkte.`)},
  {t: 'Anklagen', h: ul('Du hast zwei Versuche.', 'Im schweren Fall <b>lügt</b>, wer es war. Alle anderen und die Funde stimmen.')}]},
burgenbau: {titel: 'Burgenbau', kapitel: [
  {t: 'Ziel', h: ul('Hole die meisten Punkte, bis alle 37 Felder der Insel belegt sind.')},
  {t: 'Legen', h: ul('Wähle eines der drei Plättchen und tippe auf ein freies Feld neben den anderen.', `Nochmal antippen oder ${knopf('Drehen')} dreht es.`, 'Alles darf neben allem liegen. Jede <b>passende Kante</b> gibt 1 Punkt.')},
  {t: 'Fahnen', h: ul('Beim Legen darfst du eine Fahne auf eine Burg oder einen Wald des neuen Plättchens setzen, wenn dort noch keine steht.', 'Du hast vier Fahnen. Ist das Gebiet geschlossen, kommt die Fahne zurück.')},
  {t: 'Punkte', h: tab(['Gebiet', 'Punkte'], [['Burg', '2 je Plättchen (nur eines: 1)'], ['Krone in der Burg', '2 dazu'], ['Burg ab 5 Plättchen', '5 dazu'], ['Wald', '1 je Plättchen']])},
  {t: 'Geschlossen', h: ul('Ein Gebiet ist geschlossen, wenn keine seiner Kanten mehr an ein leeres Feld grenzt.', 'Stehen mehrere Fahnen darin, bekommt die Punkte, wer mehr hat. Bei Gleichstand bekommen alle Beteiligten die volle Zahl.')}]},
kugelbahn: {titel: 'Kugelbahn', kapitel: [
  {t: 'Ziel', h: ul('Die Kugel soll in den roten Becher fallen. Unterwegs gibt es drei Sterne zu sammeln.')},
  {t: 'Bauen', h: ul('Schieb die Teile aus der Kiste an die Wand.', 'Am hellen Griff drehst du sie, ein Tipp auf das gewählte Teil dreht es um 15 Grad.', 'Zieh ein Teil aus der Wand, um es zurückzulegen.')},
  {t: 'Teile', h: ul('<b>Federbrett</b>: wirft die Kugel weg.', '<b>Bogen</b>: fängt sie auf und lenkt sie um.', '<b>Wind</b> bläst in Richtung der Striche, ein <b>Tunnel</b> bringt die Kugel an den anderen Ort.')},
  {t: 'Tipp', h: ul(`${knopf('Tipp')} zeigt, wo ein Teil hingehört.`)}]},
roulette: {titel: 'Roulette', kapitel: [
  {t: 'Ziel', h: ul(
    'Rate, wo die Kugel liegen bleibt. Jeder startet mit <b>1000 Talern</b> Spielgeld.',
    'Wer nach der letzten Drehung am meisten Taler hat, gewinnt.')},
  {t: 'Setzen', h: ul(
    'Jeton wählen (10, 50, 100, 500) und aufs Tuch tippen oder hinziehen. So oft und so viele Felder du willst.',
    'Halte den Finger gedrückt: Die Zahlen, die du triffst, leuchten auf. Beim Loslassen liegt der Jeton.',
    'Auf einem <b>Strich</b> gilt der Jeton für beide Zahlen, auf einer <b>Ecke</b> für alle vier.',
    `${knopf('Zurück')} nimmt den letzten Jeton weg, ${knopf('Wie vorher')} setzt gleich wie letztes Mal.`,
    `Zu mehreren drückt jeder ${knopf('Fertig')}, dann dreht der Kessel. Sitzen mehrere auf einer Seite: Name antippen, dann setzen.`)},
  {t: 'Gewinne', h: ul(
    'Eine Zahl: <b>35 zu 1</b>. Zwei Zahlen (Strich): <b>17 zu 1</b>. Dreierreihe: <b>11 zu 1</b>.',
    'Vier Zahlen (Ecke): <b>8 zu 1</b>. Sechs Zahlen: <b>5 zu 1</b>.',
    'Dutzend oder Kolonne («2 zu 1»): <b>2 zu 1</b>.',
    'Rot, Schwarz, Gerade, Ungerade, 1–18, 19–36: <b>1 zu 1</b>.',
    'Bei einem Treffer bekommst du den Einsatz auch zurück.')},
  {t: 'Die Null', h: ul(
    'Bei <b>0</b> gewinnt nur, wer die Null selbst mit dabei hat. Rot, Schwarz, Gerade und so weiter verlieren.')},
  {t: 'Gut zu wissen', h: ul(
    'Jede Drehung ist neu: Alle 37 Zahlen sind immer gleich wahrscheinlich, egal was vorher kam.',
    'Wegen der Null gewinnt die Bank auf Dauer: von 100 gesetzten Talern bleiben ihr im Schnitt 2,70. Es gibt kein System, das das ändert.',
    'Darum hier nur mit Spielgeld. Ein <b>Rekord</b> zählt nach genau 10 Drehungen.')}
]},

mahjong: {titel: 'Mahjong-Paare', kapitel: [
  {t: 'Ziel', h: ul(
    'Alle Steine liegen gestapelt auf dem Tuch. Nimm immer <b>zwei gleiche</b> weg, bis das Brett leer ist.',
    'Allein zählt die <b>Zeit</b>. Zu zweit hat jeder das gleiche Brett – wer zuerst leer ist, gewinnt.')},
  {t: 'Freie Steine', h: ul(
    'Ein Stein ist <b>frei</b>, wenn nichts auf ihm liegt <b>und</b> links oder rechts kein Stein daneben liegt.',
    'Oben und unten dürfen Steine anstossen, das stört nicht.',
    'Blockierte Steine sind dunkler. Auf der Startkarte lässt sich das ausschalten.')},
  {t: 'Die Steine', h: ul(
    '<b>Kreise</b>, <b>Bambus</b> und <b>Fächer</b> von 1 bis 9, jeder vier Mal.',
    'Die vier <b>Winde</b> N, O, S, W und die drei <b>Drachen</b> rot, grün und weiss (blauer Rahmen), jeder vier Mal.',
    'Alle <b>Blumen</b> passen zueinander, auch wenn sie verschieden aussehen. Ebenso alle <b>Jahreszeiten</b>.')},
  {t: 'Hilfe', h: ul(
    `${knopf('Tipp')} zeigt ein Paar, mit dem das Brett noch aufgeht.`,
    `${knopf('Zurück')} legt das letzte Paar wieder hin, so oft du willst.`,
    `${knopf('Mischen')} verteilt die restlichen Steine neu. Sie gehen danach sicher auf, wenn du richtig wählst.`,
    'Eine <b>Bestzeit</b> gibt es nur ohne Tipp und ohne Mischen. In die Rangliste kommen die Bretter mit 144 Steinen.')},
  {t: 'Kniffe', h: ul(
    'Zuerst die <b>hohen Stapel</b> und die <b>langen Reihen</b> abbauen.',
    'Sind drei gleiche frei, überlege, welches Paar mehr neue Steine freilegt.',
    'Sind alle vier gleichen frei, kannst du sie gefahrlos wegnehmen.')}
]},

raetsel: {titel: 'Rätselkiste', kapitel: [
  {t: 'Ziel', h: ul(
    'Vor dir steht eine verschlossene Holzkiste. Fünf <b>Riegel</b> halten sie zu – öffne einen nach dem anderen.',
    'Alles, was du brauchst, ist an oder in der Kiste. Schau dir <b>jede Seite</b> an, auch den Deckel.',
    'Jede neue Kiste hat andere Lösungen. Auswendig lernen geht nicht.')},
  {t: 'Bedienen', h: ul(
    'Mit dem Finger neben den Teilen ziehen: Die Kiste <b>dreht sich</b>. Mit den grossen <b>Pfeilen</b> geht es Seite um Seite.',
    'Eine Seite antippen: näher heran. Daneben tippen: wieder die ganze Kiste.',
    'Knöpfe, Ringe und Rädchen kannst du <b>ziehen</b> oder <b>antippen</b>.',
    'Gefundene Teile liegen unten in der Leiste. Teil antippen, dann die Stelle antippen, wo es hingehört.')},
  {t: 'Die Mechaniken', h: ul(
    '<b>Schieber:</b> Jeder läuft auf fünf Höhen. Irgendwo zeigt die Kiste, wie sie stehen müssen.',
    '<b>Räderwerk:</b> Die Zähne müssen sauber ineinandergreifen, dann kommt die Kraft bis zum letzten Rad.',
    '<b>Drehringe:</b> Wer einen Ring dreht, dreht vielleicht andere mit. Die Bahnen sollen ohne Bruch laufen.',
    '<b>Zahlenräder:</b> Vier Zahlen, die du nicht rätst, sondern findest.')},
  {t: 'Hilfe', h: ul(
    `${knopf('Tipp')} gibt zuerst einen kleinen Hinweis, dann einen genaueren. Erst beim dritten Mal löst er den Schritt für dich.`,
    'Die <b>Bestzeit</b> in der Rangliste zählt nur ohne Tipp.',
    'Aufhören geht jederzeit: Die Kiste merkt sich ihren Stand, auf der Startkarte steht dann <b>Weiterspielen</b>.')}
]},

solitaer: {titel: 'Solitär', kapitel: [
  {t: 'Ziel', h: ul(
    'Auf dem runden Brett liegen Glaskugeln in Löchern. Am Ende soll nur noch <b>eine Kugel</b> übrig sein.',
    'Auf dem Kreuzbrett ist die Meisterleistung, wenn die letzte Kugel im <b>goldenen Loch</b> in der Mitte liegt.',
    'Man spielt allein – gegen das Brett. Es gibt kein Glück, nur Überlegen.')},
  {t: 'Springen', h: bild(solitaerBild(['k', 'x', 'z']), 'Die blaue Kugel springt über die rote ins freie Loch. Die rote rollt in die Rinne.') + ul(
    'Eine Kugel springt <b>gerade</b> über eine <b>Nachbarkugel</b> in ein <b>freies Loch</b> direkt dahinter.',
    'Die übersprungene Kugel kommt vom Brett und rollt in die <b>Rinne</b> am Rand.',
    'Auf dem Kreuzbrett nur waagrecht und senkrecht, auf dem Dreieck auch schräg entlang der Linien.',
    'Geht kein Sprung mehr, ist die Partie vorbei.')},
  {t: 'Bedienen', h: ul(
    'Kugel <b>antippen</b> – die möglichen Ziele leuchten golden. Dann das Ziel antippen.',
    'Oder die Kugel einfach mit dem Finger ins Ziel <b>ziehen</b>.',
    'Eine Kugel, die nicht springen kann, wackelt nur.')},
  {t: 'Aufgaben', h: ul(
    '<b>Acht Aufgaben</b>, vom kleinen Kreuz mit 6 Kugeln bis zum ganzen Brett mit 32 Kugeln, dazu das Dreieck.',
    'Auf der Startkarte zeigt <b>✓</b> eine gelöste Aufgabe (eine Kugel), <b>★</b> die Meisterlösung (in der Mitte).',
    'Für das ganze Brett merkt sich die Rangliste deine <b>wenigsten übrigen Kugeln</b>.')},
  {t: 'Hilfe', h: ul(
    `${knopf('Zurück')} nimmt den letzten Sprung zurück – so oft du willst.`,
    `${knopf('Tipp')} rechnet einen Sprung aus, mit dem das Ziel noch erreichbar ist. Geht es nicht mehr, sagt er es dir.`,
    'Merke: Kugeln am Rand früh abräumen, keine einzelnen Kugeln weit draussen stehen lassen.')},
  {t: 'So geht’s am Tisch', h: ul(
    'Auf der Startkarte wählst du, wer spielt, und ob du <b>oben</b> oder <b>unten</b> am Tisch sitzt – das Brett dreht sich zu dir.',
    `Im Menü ${knopf('⋯')}: Andere Aufgabe, Von vorn, Spielregeln.`)}
]},

leiter: {titel: 'Leiterspiel', kapitel: [
  {t: 'Ziel', h: ul(
    'Alle Figuren starten auf <b>Feld 1</b>. Wer zuerst das <b>letzte Feld</b> (50 oder 100, mit Stern) erreicht, gewinnt.',
    'Die Felder laufen in <b>Schlangenlinien</b>: unten links beginnen, Reihe für Reihe hin und her nach oben.',
    'Es ist ein reines <b>Glücksspiel</b> – ideal mit Kindern und für zwischendurch.')},
  {t: 'Würfeln', h: ul(
    'Wer dran ist, tippt den <b>Würfel</b> an. Er liegt neben dem Brett auf der Seite des Spielers am Zug und leuchtet in seiner Farbe.',
    'Die Figur zieht von selbst so viele Felder weiter.',
    'Computer-Spieler würfeln selbst.')},
  {t: 'Leitern und Rutschen', h: bild(leiterBild(), 'Unten an der Leiter geht es hinauf, oben an der Rutsche (Ring) hinunter.') + ul(
    'Endet dein Zug <b>unten an einer Leiter</b>, kletterst du hinauf.',
    'Endet dein Zug <b>oben an einer Rutsche</b> (beim Ring), rutschst du hinunter.',
    'Nur das Feld, auf dem du stehen bleibst, zählt – darüber ziehen schadet nicht.')},
  {t: 'Ins Ziel', h: ul(
    '<b>Genau treffen</b>: Du brauchst die genaue Zahl. Würfelst du mehr, ziehst du bis ins Ziel und <b>prallst</b> um den Rest zurück.',
    '<b>Drüber reicht</b>: Jeder Wurf, der bis ins Ziel reicht, gewinnt – schnellere Partien.',
    'Beides wählst du auf der Startkarte, ebenso das <b>kurze</b> (50) oder <b>lange</b> (100) Brett.')},
  {t: 'So geht’s am Tisch', h: ul(
    '2 bis 6 Spieler, Menschen und Computer gemischt. Mehrere Figuren dürfen auf demselben Feld stehen.',
    'In der Leiste siehst du das <b>Feld</b> jeder Figur und wie viele Leitern und Rutschen sie schon hatte.',
    `Im Menü ${knopf('⋯')}: Neue Partie, Spielregeln.`)}
]},

domino: {titel: 'Domino', kapitel: [
  {t: 'Ziel', h: ul(
    'Gespielt wird mit 28 Steinen (Doppel-Sechs). Zu zweit bekommt jeder <b>7 Steine</b>, zu dritt und zu viert je <b>5</b>. Der Rest ist der <b>Vorrat</b>.',
    'Wer zuerst <b>alle Steine gelegt</b> hat, gewinnt die Runde und bekommt die <b>Augen der anderen</b> als Punkte.',
    'Es wird gespielt, bis jemand die Zielpunkte (50, 100 oder 150) erreicht.')},
  {t: 'Anlegen', h: bild(dominoBild([[6, 3], [3, 3], [3, 5], [5, 1]]), 'Gleiche Augen liegen aneinander. Ein Pasch (3|3) liegt quer.') + ul(
    'Lege einen Stein an eines der <b>beiden offenen Enden</b> – die Augenzahl muss gleich sein.',
    'Ein <b>Pasch</b> (beide Hälften gleich) liegt quer zur Reihe.')},
  {t: 'Ziehen und Passen', h: ul(
    'Passt kein Stein, ziehst du aus dem <b>Vorrat</b>, bis einer passt.',
    'Ist der Vorrat leer, musst du <b>passen</b>.',
    'Kann niemand mehr legen, ist die Runde <b>blockiert</b>: Wer die wenigsten Augen in der Hand hat, gewinnt und bekommt die Augen der anderen. Bei Gleichstand gibt es keine Punkte.')},
  {t: 'Wer beginnt?', h: ul(
    'In der ersten Runde beginnt, wer den <b>höchsten Pasch</b> hat (sonst den höchsten Stein) – und legt genau diesen Stein.',
    'Danach beginnt jeweils der <b>Sieger der letzten Runde</b> mit einem beliebigen Stein.')},
  {t: 'Tipps zum Lernen', h: ul(
    'Werde <b>schwere Steine</b> mit vielen Augen früh los – sie zählen sonst für die anderen.',
    'Behalte Zahlen, von denen du <b>viele Steine</b> hast. So kannst du später noch anlegen.',
    'Musste jemand ziehen, fehlt ihm diese Zahl. Lass genau diese Zahl <b>offen</b>, dann muss er wieder ziehen.')},
  {t: 'So geht’s am Tisch', h: ul(
    'Steine, die passen, <b>heben sich hervor</b>. Antippen genügt.',
    'Passt ein Stein an beide Enden, zeigen <b>zwei helle Plätze</b>, wo er hin kann – den gewünschten antippen.',
    'Spielen mehrere Menschen, liegen die Steine verdeckt und drehen sich um, wenn du dran bist.',
    `Im Menü ${knopf('⋯')}: Tipp, Neue Partie.`)}
]},

tafl: {titel: 'Wikinger-Schach', kapitel: [
  {t: 'Ziel', h: bild(taflBild(7, 7, [{x: 0, y: 0, t: 'e'}, {x: 6, y: 0, t: 'e'}, {x: 0, y: 6, t: 'e'}, {x: 6, y: 6, t: 'e'}, {x: 3, y: 0, t: 'a'}, {x: 3, y: 1, t: 'a'}, {x: 3, y: 5, t: 'a'}, {x: 3, y: 6, t: 'a'}, {x: 0, y: 3, t: 'a'}, {x: 1, y: 3, t: 'a'}, {x: 5, y: 3, t: 'a'}, {x: 6, y: 3, t: 'a'}, {x: 3, y: 2, t: 'v'}, {x: 3, y: 4, t: 'v'}, {x: 2, y: 3, t: 'v'}, {x: 4, y: 3, t: 'v'}, {x: 3, y: 3, t: 'k'}]), 'Kleines Brett 7×7: in der Mitte der König auf dem Thron, in den Ecken die vier Burgen.') + ul(
    'Zwei ungleiche Seiten: Die <b>Angreifer</b> (dunkel) sind in der Überzahl und beginnen. Die <b>Verteidiger</b> (hell) schützen ihren <b>König</b>.',
    'Die Verteidiger gewinnen, wenn der König eine der <b>vier Ecken</b> erreicht.',
    'Die Angreifer gewinnen, wenn sie den König <b>fangen</b>. Wer nicht mehr ziehen kann, verliert.')},
  {t: 'Ziehen', h: bild(taflBild(5, 3, [{x: 0, y: 1, t: 'a'}, {x: 1, y: 1, t: 'z'}, {x: 2, y: 1, t: 'z'}, {x: 3, y: 1, t: 'z'}, {x: 4, y: 1, t: 'v'}, {x: 0, y: 0, t: 'z'}, {x: 0, y: 2, t: 'z'}]), 'Ein Stein zieht beliebig weit gerade – bis zum nächsten Stein.') + ul(
    'Alle Steine, auch der König, ziehen <b>gerade wie ein Turm</b>: beliebig weit waagrecht oder senkrecht. Nicht schräg, nicht über andere Steine.',
    'Auf dem <b>Thron</b> (Mitte) und in den <b>Ecken</b> darf nur der König stehen. Über den leeren Thron dürfen alle hinwegziehen.')},
  {t: 'Schlagen', h: bild(taflBild(5, 3, [{x: 1, y: 1, t: 'a'}, {x: 2, y: 1, t: 'v'}, {x: 2, y: 1, t: 'x'}, {x: 3, y: 1, t: 'a'}, {x: 3, y: 0, t: 'z'}], 'M119 23V40M113 34L119 41L125 34'), 'Der Angreifer zieht neben den Verteidiger – eingeschlossen, geschlagen.') + ul(
    'Ein Stein ist geschlagen, wenn ein Gegner ihn <b>zwischen zwei eigene Steine</b> nimmt – waagrecht oder senkrecht.',
    'Die <b>Ecken</b> und der <b>leere Thron</b> helfen dabei wie ein gegnerischer Stein.',
    'Wer selbst zwischen zwei Gegner zieht, ist <b>sicher</b>. Der König schlägt mit.')},
  {t: 'Den König fangen', h: bild(taflBild(3, 3, [{x: 1, y: 0, t: 'a'}, {x: 0, y: 1, t: 'a'}, {x: 2, y: 1, t: 'a'}, {x: 1, y: 1, t: 'k'}, {x: 1, y: 2, t: 'a'}]), 'Auf oder neben dem Thron braucht es Angreifer auf allen vier Seiten.') + ul(
    '<b>Klein und Mittel:</b> Der König fällt wie jeder Stein zwischen zwei Angreifern. Steht er aber <b>auf oder neben dem Thron</b>, braucht es Angreifer auf allen vier Seiten (der leere Thron zählt mit).',
    '<b>Gross:</b> Der König muss immer auf allen vier Seiten umstellt sein. Am Rand kann er nicht gefangen werden.',
    '<b>Unentschieden:</b> dreimal dieselbe Stellung oder 300 Züge ohne Entscheidung.')},
  {t: 'Tipps zum Lernen', h: ul(
    '<b>Angreifer:</b> Sperre zuerst die Ecken ab – Steine schräg vor die Burgen stellen.',
    '<b>Verteidiger:</b> Bewege den König früh. Öffnet er <b>zwei Wege</b> zu Ecken auf einmal, kann man nicht beide sperren.',
    'Stelle keinen Stein neben einen Gegner, wenn auf der anderen Seite ein zweiter nachrücken kann.')},
  {t: 'So geht’s am Tisch', h: ul(
    'Tippe einen eigenen Stein an – die möglichen <b>Zielfelder leuchten</b>. Dann das Ziel antippen oder den Stein hinziehen.',
    'Eine <b>rot leuchtende Ecke</b> heisst: Der König hat freie Bahn dorthin.',
    'Die Zahl in der Leiste zeigt, wie viele Steine du geschlagen hast.',
    `Im Menü ${knopf('⋯')}: Tipp, Zug zurück, Aufgeben, Neue Partie.`)}
]},

kalaha: {titel: 'Kalaha', kapitel: [
  {t: 'Ziel', h: ul(
    'Jeder hat eine Reihe mit sechs <b>Mulden</b> vor sich und rechts davon einen grossen <b>Schatz</b>. Zu Beginn liegen in jeder Mulde gleich viele Steine (3 bis 6).',
    'Wer am Schluss <b>mehr Steine im Schatz</b> hat, gewinnt.')},
  {t: 'Säen', h: bild(kalahaBild([4, 4, 4, 4, 4, 4], [4, 4, 4, 4, 4, 4], 0, 0, 2, 'M142 104Q200 116 262 104Q284 98 291 92M284 90L291 92L289 99'), 'Die dritte Mulde hat 4 Steine: je einer in die drei nächsten Mulden, der letzte in den Schatz – nochmals!') + ul(
    'Tippe auf eine <b>eigene Mulde</b>. Alle Steine darin werden einzeln weitergelegt – <b>gegen den Uhrzeigersinn</b>: in die nächsten Mulden, in den eigenen Schatz und weiter auf der Seite des Gegners.',
    'Den <b>Schatz des Gegners</b> überspringst du.',
    'Landet der letzte Stein in deinem <b>eigenen Schatz</b>, bist du <b>nochmals dran</b>.')},
  {t: 'Fangen und Schluss', h: ul(
    'Landet der letzte Stein in einer <b>leeren eigenen Mulde</b> und liegen gegenüber Steine, <b>fängst</b> du sie: Sie kommen zusammen mit deinem Stein in deinen Schatz.',
    'Sind auf einer Seite <b>alle Mulden leer</b>, ist Schluss. Die übrigen Steine gehören dem Spieler, auf dessen Seite sie liegen.')},
  {t: 'Tipps zum Lernen', h: ul(
    'Zähle: Liegen in einer Mulde genau so viele Steine, wie Felder bis zum Schatz fehlen, gibt es einen <b>Zusatzzug</b>.',
    'Die Mulde <b>ganz rechts</b> früh leeren – so entstehen später leichte Zusatzzüge.',
    'Achte auf <b>leere Mulden</b> des Gegners: Gegenüber deinen vollen Mulden droht ein Fang.',
    'Gegen Schluss zählen auch die Steine, die noch auf deiner Seite liegen.')},
  {t: 'So geht’s am Tisch', h: ul(
    'Mulden, die du spielen kannst, <b>leuchten</b>. Die Zahl daneben zeigt, wie viele Steine darin liegen.',
    'Beim Berühren zeigt ein <b>heller Ring</b>, wo der letzte Stein landet. Der goldene Strich markiert den letzten Zug.',
    'Sitzt ihr euch gegenüber, gehört jedem die Reihe <b>vor sich</b>.',
    `Im Menü ${knopf('⋯')}: Tipp, Zug zurück, Aufgeben, Neue Partie.`)}
]},

go: {titel: 'Go', kapitel: [
  {t: 'Ziel', h: ul(
    'Ihr setzt abwechselnd je einen Stein auf eine <b>Kreuzung</b> der Linien. <b>Schwarz</b> beginnt. Gesetzte Steine bleiben liegen, bis sie geschlagen werden.',
    'Am Schluss zählt die <b>Fläche</b>: eigene Steine plus leere Punkte, die nur von eigenen Steinen umschlossen sind.',
    'Weiss bekommt <b>6½ Punkte</b> dazu, weil Schwarz beginnt. So gibt es nie ein Unentschieden.')},
  {t: 'Freiheiten und Schlagen', h: bild(goBild(5, [{x: 2, y: 2, t: 'w'}, {x: 1, y: 2, t: 'b'}, {x: 3, y: 2, t: 'b'}, {x: 2, y: 1, t: 'b'}, {x: 2, y: 3, t: 'f'}]), 'Der weisse Stein hat nur noch eine Freiheit (grün). Setzt Schwarz dorthin, ist er geschlagen.') + ul(
    'Die freien Nachbarpunkte eines Steins – oben, unten, links, rechts – heissen <b>Freiheiten</b>. Steine, die sich entlang der Linien berühren, bilden eine <b>Gruppe</b> und teilen ihre Freiheiten.',
    'Nimmst du einer Gruppe die <b>letzte Freiheit</b>, wird sie vom Brett genommen. Die Zahl in der Leiste zeigt die gefangenen Steine.',
    'Du darfst nicht dorthin setzen, wo dein Stein sofort <b>keine Freiheit</b> hätte – ausser er schlägt damit gegnerische Steine.')},
  {t: 'Ko, Passen und Zählen', h: ul(
    '<b>Ko:</b> Hat der Gegner eben einen einzelnen Stein geschlagen, darfst du nicht <b>sofort</b> zurückschlagen, wenn dadurch dieselbe Stellung wieder entstünde. Spiel zuerst woanders.',
    'Siehst du keinen sinnvollen Zug mehr, tippst du <b>«Passen»</b>. Passen beide nacheinander, wird gezählt.',
    'Beim Zählen tippt ihr Gruppen an, die <b>tot</b> sind (nicht mehr zu retten) – sie bekommen ein rotes Kreuz und zählen für den Gegner. Kleine Quadrate zeigen, wem ein leerer Punkt gehört. Mit «Fertig» steht das Ergebnis fest.')},
  {t: 'Tipps zum Lernen', h: bild(goBild(5, [{x: 1, y: 0, t: 'b'}, {x: 0, y: 1, t: 'b'}, {x: 1, y: 1, t: 'b'}, {x: 2, y: 1, t: 'b'}, {x: 3, y: 1, t: 'b'}, {x: 3, y: 0, t: 'b'}, {x: 0, y: 2, t: 'w'}, {x: 1, y: 2, t: 'w'}, {x: 2, y: 2, t: 'w'}, {x: 3, y: 2, t: 'w'}, {x: 4, y: 1, t: 'w'}, {x: 4, y: 0, t: 'w'}, {x: 0, y: 0, t: 'f'}, {x: 2, y: 0, t: 'f'}]), 'Zwei getrennte Augen (grün): Weiss kann keines füllen – die schwarze Gruppe lebt für immer.') + ul(
    'Fang mit <b>9 × 9</b> an – die Partie ist kurz und übersichtlich. 19 × 19 ist das grosse Brett für lange Abende.',
    '<b>Ecken zuerst</b>, dann Ränder, dann die Mitte: In der Ecke umschliesst du mit wenigen Steinen viel Gebiet.',
    'Eine Gruppe lebt sicher, wenn sie <b>zwei getrennte Augen</b> hat.',
    'Hat eine Gruppe nur noch <b>eine Freiheit</b> (Atari), rette sie sofort – oder gib sie bewusst auf.')},
  {t: 'So geht’s am Tisch', h: ul(
    'Finger auf das Brett legen – ein <b>Fadenkreuz</b> zeigt die Kreuzung. Schieben zum Korrigieren, <b>loslassen</b> setzt den Stein.',
    'Der Ring markiert den <b>letzten Zug</b>. Der Knopf <b>«Passen»</b> steht in deiner Leiste.',
    `Im Menü ${knopf('⋯')}: Tipp, Zug zurück, Aufgeben, Neue Partie.`)}
]},

reversi: {titel: 'Reversi', kapitel: [
  {t: 'Ziel', h: ul(
    'Am Schluss hat gewonnen, wer <b>mehr Steine seiner Farbe</b> auf dem Brett hat.',
    'Jeder Stein hat eine <b>helle</b> und eine <b>dunkle</b> Seite. Zu Beginn liegen vier Steine über Kreuz in der Mitte. <b>Dunkel</b> beginnt.')},
  {t: 'Setzen und Wenden', h: bild(gitter(6, [{x: 0, y: 2, t: 'land'}, {x: 1, y: 2, t: 'w'}, {x: 2, y: 2, t: 'w'}, {x: 3, y: 2, t: 'b'}, {x: 0, y: 3, t: 'b'}], [[0, 2, 3, 2]]), 'Dunkel setzt links: die zwei hellen Steine dazwischen werden dunkel') + ul(
    'Du setzt einen Stein so, dass zwischen ihm und einem <b>eigenen Stein</b> eine lückenlose Reihe <b>gegnerischer Steine</b> liegt – waagrecht, senkrecht oder schräg.',
    'Alle so eingeschlossenen Steine werden <b>gewendet</b> und gehören jetzt dir – auch in mehreren Richtungen gleichzeitig.',
    'Ein Zug muss <b>mindestens einen</b> Stein wenden. Geht das nirgends, setzt du aus und der Gegner ist nochmals dran.',
    'Können <b>beide nicht mehr</b> setzen, ist die Partie zu Ende. Dann wird gezählt.')},
  {t: 'Tipps zum Lernen', h: ul(
    'Die <b>Ecken</b> sind Gold wert: Ein Stein in der Ecke kann nie mehr gewendet werden.',
    'Meide die Felder <b>direkt neben einer freien Ecke</b> – sie schenken dem Gegner oft die Ecke.',
    'Viele Steine früh sind <b>nicht</b> wichtig. Wichtiger ist, dass du viele Zugmöglichkeiten hast und der Gegner wenige.',
    'Ränder sind stark, aber nur, wenn der Gegner dich dort nicht einschliessen kann.')},
  {t: 'So geht’s am Tisch', h: ul(
    'Kleine Punkte zeigen, <b>wo du setzen kannst</b>. Feld antippen – die Steine wenden sich von selbst.',
    'Der kleine goldene Punkt markiert den <b>letzten Zug</b>.',
    `Im Menü ${knopf('⋯')}: Tipp, Zug zurück, Aufgeben, Neue Partie.`)}
]},

bloecke: {titel: 'Fallblöcke', kapitel: [
  {t: 'Ziel', h: ul(
    'Von oben fallen <b>Blöcke aus vier Quadraten</b> in den Schacht.',
    'Füllst du eine <b>Reihe ganz</b>, leuchtet sie auf und verschwindet – das gibt Punkte.',
    'Das Spiel endet, wenn der Schacht bis oben voll ist.')},
  {t: 'So steuerst du', h: tab(['Mit dem Finger', 'Was passiert'], [
    ['Seitlich wischen', 'Block nach links oder rechts schieben'],
    ['Kurz tippen', 'Block drehen'],
    ['Langsam nach unten ziehen', 'schneller fallen lassen'],
    ['Schnell nach unten wischen', 'Block sofort ganz hinunter']]) +
    `<p class="rg-p">Lieber Knöpfe? Neben dem Schacht: ${knopf('◀')} ${knopf('▶')} schieben, ${knopf('⟳')} drehen, ${knopf('▼')} schneller, ${knopf('⤓')} ganz hinunter.</p>`},
  {t: 'Punkte und Stufen', h: tab(['Reihen auf einmal', 'Punkte'], [['1', '100 × Stufe'], ['2', '300 × Stufe'], ['3', '500 × Stufe'], ['4 – ein Vierer!', '800 × Stufe']]) +
    ul('Alle <b>10 Reihen</b> steigt die Stufe – die Blöcke fallen schneller.',
      'Der <b>Schatten</b> unten zeigt, wo der Block landet.',
      'Oben im Kasten siehst du den <b>nächsten</b> Block.')},
  {t: 'Duell zu zweit', h: ul(
    'Jeder hat seinen eigenen Schacht, beide bekommen die <b>gleichen Blöcke</b>.',
    'Wer <b>2 oder mehr Reihen</b> auf einmal löscht, schickt dem anderen <b>graue Reihen</b> von unten: 2 → 1, 3 → 2, ein Vierer → 4.',
    'Der rote Balken am Schacht zeigt, was auf dich zukommt. Löschst du vorher selbst Reihen, wehrst du es ab.',
    'Wer zuerst oben anstösst, verliert. Auch <b>gegen den Computer</b> (leicht, mittel, stark).')},
  {t: 'Tipps', h: ul(
    'Halte den Boden <b>flach</b> und lass keine Löcher unter Blöcken.',
    'Lass am Rand eine <b>schmale Lücke</b> frei: Der lange Block passt hinein und räumt vier Reihen.',
    `Im Menü ${knopf('⋯')}: Pause, Neu starten, Spielregeln.`)}
]},

lichtstrahl: {titel: 'Lichtstrahl', kapitel: [
  {t: 'Ziel', h: ul(
    'Am Rand sitzt eine <b>Lichtquelle</b>. Ihr Strahl läuft geradeaus über das Feld.',
    'Lenke den Strahl so, dass er <b>alle Kristalle</b> trifft – dann leuchten sie auf.',
    'Leuchten alle Kristalle gleichzeitig, ist die Stufe <b>gelöst</b>.')},
  {t: 'So wird gespielt', h: ul(
    '<b>Spiegel antippen</b>: Er dreht sich um eine Vierteldrehung und lenkt den Strahl in die andere Richtung.',
    'Der Strahl läuft <b>durch Kristalle hindurch</b> und wird von Spiegeln abgelenkt.',
    '<b>Mauern</b> halten den Strahl auf.',
    'Nicht jeder Spiegel gehört zur Lösung – manche sind nur Ablenkung.')},
  {t: 'Stufen und Rekord', h: ul(
    'Jede Stufe ist für alle gleich. Mit jeder Stufe wird das Feld <b>grösser</b>, es gibt mehr Spiegel, Kristalle und Mauern.',
    'Die App merkt sich, wo du stehst: Beim nächsten Mal geht es bei deiner Stufe weiter.',
    'Dein <b>Rekord</b> ist die höchste gelöste Stufe – sichtbar in der Rangliste.')},
  {t: 'Hilfen', h: ul(
    `${knopf('Tipp')} dreht einen falsch stehenden Spiegel richtig und lässt ihn kurz aufleuchten.`,
    `${knopf('↺')} stellt die Stufe auf den Anfang zurück.`,
    'Tipp: Verfolge den Strahl von der Quelle aus und richte <b>Spiegel für Spiegel</b> nach dem nächsten Kristall.')}
]},

leitungen: {titel: 'Leitungen', kapitel: [
  {t: 'Ziel', h: ul(
    'In der Mitte sitzt die <b>Stromquelle</b> (Blitz). Die Kacheln tragen Leitungsstücke: gerade, Kurven, Abzweiger und Kreuzungen.',
    'Drehe die Kacheln so, dass <b>alle Leitungen verbunden</b> sind und <b>jede Lampe leuchtet</b>.',
    'Alles, was am Strom hängt, leuchtet hellblau. Ist alles verbunden, wird das ganze Netz golden.')},
  {t: 'So wird gespielt', h: ul(
    '<b>Kachel antippen</b>: Sie dreht sich um eine Vierteldrehung nach rechts.',
    '<b>Lange drücken</b>: Die Kachel wird <b>gesperrt</b> (violett) und dreht sich nicht mehr aus Versehen. Nochmals lange drücken löst die Sperre.',
    'Kein Leitungsende darf ins Leere zeigen. Lampen sind immer Endstücke.')},
  {t: 'Allein', h: ul(
    'Die Zeit läuft ab dem Start. Drei Grössen: Klein, Mittel, Gross.',
    '<b>Rekord</b> = schnellste Zeit auf Grösse <b>Mittel</b> ohne Tipp – sichtbar in der Rangliste.',
    `${knopf('Tipp')} dreht eine falsche Kachel richtig und sperrt sie. ${knopf('↺')} gibt ein neues Rätsel.`)},
  {t: 'Zu zweit und gegen den Computer', h: ul(
    'Beide bekommen <b>genau das gleiche Rätsel</b>, jeder auf seiner Seite.',
    'Nach dem Countdown gilt: Wer zuerst <b>alle Lampen</b> zum Leuchten bringt, gewinnt.',
    'Der Computer spielt in drei Stärken: Leicht, Mittel, Stark.',
    'Am Tisch sitzt ihr euch gegenüber; der zweite Spieler hat seine Seite oben, zu ihm gedreht.')},
  {t: 'Kniffe', h: ul(
    'Kacheln am <b>Rand</b> und in den <b>Ecken</b> haben wenig Möglichkeiten – dort anfangen.',
    'Eine Kachel neben der Quelle, die schon richtig ist: <b>sperren</b>. So wächst das Netz Schritt für Schritt.')}
]},

farbflut: {titel: 'Farbflut', kapitel: [
  {t: 'Idee', h: ul(
    'Das Feld besteht aus bunten Quadraten in <b>sechs Farben</b>. Dir gehört zu Beginn nur deine <b>Startecke</b> (mit Ring markiert).',
    'Wählst du eine Farbe, färbt sich dein ganzes Gebiet um und <b>schluckt alle angrenzenden Felder</b> dieser Farbe.',
    'Dein Gebiet ist hell und hat einen Rand; fremde Felder sind etwas blasser.')},
  {t: 'So wählst du eine Farbe', h: ul(
    'Tippe einen der <b>runden Farbknöpfe</b> – jeder hat ein eigenes Zeichen (Kreis, Dreieck, Quadrat …).',
    'Oder tippe direkt ein <b>Feld</b> auf dem Brett: Seine Farbe wird gewählt.',
    'Die Farbe, die du schon hast, ist ausgegraut.')},
  {t: 'Allein', h: ul(
    'Du startest oben links. Fülle das <b>ganze Feld</b> mit einer Farbe.',
    'Die Zahl der Züge ist begrenzt (z. B. «7 / 28»). Sind sie aufgebraucht, ist die Runde verloren – du kannst das gleiche Feld nochmal versuchen.',
    '<b>Rekord</b> = wenigste Züge auf Grösse <b>Mittel</b> ohne Tipp.',
    `${knopf('Tipp')} lässt die beste Farbe aufblinken.`)},
  {t: 'Zu zweit und gegen den Computer', h: ul(
    'Spieler 1 startet <b>unten links</b>, Spieler 2 <b>oben rechts</b>. Ihr wählt <b>abwechselnd</b>; wer dran ist, hat eine leuchtende Leiste.',
    'Die eigene und die <b>Farbe des Gegners</b> sind gesperrt.',
    'Wer <b>mehr als die Hälfte</b> des Felds erobert, gewinnt sofort. Ist alles verteilt, gewinnt das grössere Gebiet.',
    'Der Computer spielt in drei Stärken. In der Revanche beginnt der andere.')},
  {t: 'Kniffe', h: ul(
    'Nicht nur auf die grösste Beute schauen: Welche Farbe öffnet den Weg <b>ins Innere</b> des Felds?',
    'Zu zweit: Dem Gegner die Farbe <b>wegschnappen</b>, die er gerade braucht.')}
]},

minen: {titel: 'Minensuche', kapitel: [
  {t: 'Idee', h: ul(
    'Unter den Feldern liegen <b>Minen</b> versteckt. Jedes offene Feld zeigt eine <b>Zahl</b>: So viele Minen liegen in den <b>8 Feldern rundherum</b>.',
    'Ein leeres Feld (ohne Zahl) hat keine Minen ringsum – dann öffnet sich die ganze Umgebung von selbst.')},
  {t: 'Allein', h: ul(
    '<b>Tippen</b> deckt ein Feld auf. Der <b>erste Tipp</b> ist immer sicher.',
    '<b>Lange drücken</b> setzt eine Fahne auf eine vermutete Mine (nochmals lange drücken: weg). Oder den Knopf <b>Fahne</b> einschalten – dann setzt jedes Tippen eine Fahne.',
    'Tippst du auf eine offene Zahl, um die schon genug Fahnen stehen, öffnen sich die übrigen Nachbarn auf einmal.',
    'Gewonnen, wenn alle Felder <b>ohne Mine</b> offen sind. Erwischst du eine Mine, ist die Runde vorbei.',
    '<b>Rekord</b> = schnellste Zeit auf Grösse <b>Mittel</b> ohne Tipp.')},
  {t: 'Minenjagd (zu zweit)', h: ul(
    'Hier sucht ihr die Minen absichtlich! Ihr tippt <b>abwechselnd</b> ein Feld an.',
    'Ist dort eine <b>Mine</b>, gehört sie dir (in deiner Farbe) und du <b>darfst nochmal</b>.',
    'Ist dort keine Mine, öffnet sich das Feld – und der andere ist dran. Die Zahlen helfen beiden.',
    'Wer <b>mehr als die Hälfte</b> der Minen hat, gewinnt. Der Computer spielt in drei Stärken.')},
  {t: 'Kniffe', h: ul(
    'Eine <b>1</b> mit nur einem verdeckten Nachbarn: Dort liegt die Mine sicher.',
    'Eine Zahl, deren Minen schon alle markiert sind: Die übrigen Nachbarn sind <b>sicher</b>.',
    `${knopf('Tipp')} deckt ein sicheres Feld auf und lässt es kurz aufleuchten.`)}
]},

zahlen: {titel: 'Zahlenschieber', kapitel: [
  {t: 'So wird gespielt', h: ul(
    '<b>Wische</b> nach links, rechts, oben oder unten: <b>Alle Steine</b> rutschen so weit wie möglich in diese Richtung.',
    'Treffen zwei <b>gleiche Zahlen</b> aufeinander, verschmelzen sie zu einem Stein mit der <b>doppelten Zahl</b> (2 + 2 = 4, 4 + 4 = 8 …).',
    'Nach jedem Zug erscheint irgendwo ein neuer Stein (meist eine 2, manchmal eine 4).',
    'Mit Tastatur: Pfeiltasten.')},
  {t: 'Punkte und Ende', h: ul(
    'Jede Verschmelzung bringt so viele <b>Punkte</b> wie die neue Zahl.',
    'Ist das Feld voll und kein Wischen verschmilzt mehr etwas, ist das Spiel vorbei.',
    '<b>Rekord</b> = meiste Punkte (auf beiden Feldgrössen).')},
  {t: 'Hilfen', h: ul(
    `${knopf('↶')} nimmt den letzten Zug zurück – höchstens <b>3-mal</b> pro Spiel.`,
    '<b>4 × 4</b> ist knapp und spannend, <b>5 × 5</b> lässt mehr Platz für lange Spiele.')},
  {t: 'Kniffe', h: ul(
    'Halte die <b>grösste Zahl in einer Ecke</b> und baue die nächstkleineren daneben auf.',
    'Wische möglichst nur in <b>zwei oder drei Richtungen</b> – so bleibt die Ecke stabil.')}
]},

sudoku: {titel: 'Sudoku', kapitel: [
  {t: 'Regel', h: ul(
    'Das Feld hat 9 Reihen, 9 Spalten und 9 Kästchen (3 × 3, dick umrandet).',
    'Fülle die leeren Felder so, dass in <b>jeder Reihe</b>, <b>jeder Spalte</b> und <b>jedem Kästchen</b> die Ziffern <b>1 bis 9 genau einmal</b> vorkommen.',
    'Jedes Rätsel hat genau <b>eine</b> Lösung – Raten ist nie nötig.')},
  {t: 'Bedienung', h: ul(
    '<b>Feld antippen</b>, dann eine <b>Ziffer</b> wählen. Nochmals die gleiche Ziffer: wieder weg.',
    'Der <b>Stift</b> schaltet Notizen ein: kleine Ziffern als Gedächtnisstütze. Der <b>Radierer</b> leert das Feld.',
    'Falsche Ziffern werden <b>rot</b>. Ist eine Ziffer neunmal richtig gesetzt, wird ihre Taste blass.',
    'Vorgegebene Ziffern sind weiss, deine eigenen hellblau.')},
  {t: 'Allein', h: ul(
    'Drei Stufen: Leicht, Mittel, Schwer. <b>Rekord</b> = schnellste Zeit auf <b>Mittel</b> ohne Tipp.',
    `${knopf('Tipp')} setzt die richtige Ziffer ins gewählte Feld (oder in ein beliebiges).`)},
  {t: 'Zu zweit und gegen den Computer', h: ul(
    'Beide bekommen <b>das gleiche Sudoku</b>, jeder auf seiner Seite. Nach dem Countdown geht es los.',
    'Wer zuerst <b>alles richtig</b> hat, gewinnt.',
    'Der Computer löst in drei Tempi: Gemütlich, Flott, Blitz.')},
  {t: 'Kniffe', h: ul(
    'Suche eine Ziffer, die in einem Kästchen nur noch an <b>einer</b> Stelle passt.',
    'Oder ein Feld, in das nur noch <b>eine</b> Ziffer passt – Notizen helfen dabei.')}
]},

bildraetsel: {titel: 'Bilderrätsel', kapitel: [
  {t: 'Idee', h: ul(
    'Im Gitter versteckt sich ein <b>Bild</b>. Die <b>Zahlen am Rand</b> verraten, welche Felder gefüllt sind.',
    'Jede Zahl ist ein <b>Block</b> von gefüllten Feldern am Stück. «3 1» heisst: erst 3 gefüllte Felder, dann mindestens eine Lücke, dann 1 gefülltes Feld.',
    'Die Reihenfolge der Zahlen stimmt mit der Reihenfolge der Blöcke überein (links nach rechts, oben nach unten).')},
  {t: 'Bedienung', h: ul(
    '<b>Tippen</b> füllt ein Feld, nochmals tippen leert es.',
    '<b>Ziehen</b> füllt eine ganze Strecke in einer Reihe oder Spalte.',
    `Mit ${knopf('✕')} setzt du <b>Kreuze</b> auf Felder, die sicher leer bleiben.`,
    'Stimmt eine Reihe oder Spalte, werden ihre Zahlen blass.',
    `${knopf('↶')} nimmt den letzten Schritt zurück.`)},
  {t: 'Grössen und Rekord', h: ul(
    '<b>Klein</b> (5 × 5) zum Aufwärmen, <b>Mittel</b> (10 × 10) mit echten Bildern, <b>Gross</b> (15 × 15) für Ausdauernde.',
    '<b>Rekord</b> = schnellste Zeit auf <b>Mittel</b> ohne Tipp.',
    `${knopf('Tipp')} korrigiert ein falsches oder füllt ein fehlendes Feld.`)},
  {t: 'Kniffe', h: ul(
    'Grosse Zahlen zuerst: Eine 8 in einer Zehnerreihe füllt die <b>mittleren 6 Felder</b> sicher.',
    'Ist eine Reihe fertig, alle übrigen Felder <b>ankreuzen</b> – das hilft bei den Spalten.')}
]},

schalter: {titel: 'Schalter-Rätsel', kapitel: [
  {t: 'Ziel', h: ul(
    'Bring <b>alle Lichter zum Leuchten</b>.',
    'Ein Schalter schaltet <b>sich selbst und seine Nachbarn</b> um: Was an ist, geht aus – was aus ist, geht an.')},
  {t: 'Schalterarten', h: ul(
    '<b>Kreuz</b>: sich selbst + oben, unten, links, rechts (die ersten Stufen).',
    '<b>Schräg</b> (ab Stufe 19): sich selbst + die vier schrägen Nachbarn.',
    '<b>Ring</b> (ab Stufe 41): nur die vier Nachbarn, sich selbst nicht.',
    'Ab Stufe 25 sind die Arten gemischt. Die kleinen Punkte im Schalter zeigen, wen er mitschaltet.')},
  {t: 'Stufen und Sterne', h: ul(
    'Jede Stufe ist fest – für alle gleich – und wird nach und nach grösser.',
    '<b>Ziel</b> = die kleinste mögliche Anzahl Züge. Genau so wenig: ★★★, bis 3 mehr: ★★, sonst ★.',
    '<b>Rekord</b> = höchste gelöste Stufe.')},
  {t: 'Knöpfe', h: ul(
    `${knopf('↶')} nimmt den letzten Zug zurück, ${knopf('Tipp')} drückt den nächsten richtigen Schalter.`,
    `${knopf('⟲')} beginnt die Stufe neu.`)},
  {t: 'Kniffe', h: ul(
    'Zweimal den gleichen Schalter drücken hebt sich auf – die <b>Reihenfolge spielt keine Rolle</b>.',
    'Arbeite Reihe für Reihe: Ist ein Licht oben aus, drücke den Schalter <b>direkt darunter</b>. So wandern die dunklen Lichter nach unten.')}
]},

planeten: {titel: 'Planeten-Duell', kapitel: [
  {t: 'Ziel', h: bild(planetenBild(), 'Der Planet biegt die Flugbahn.') + ul(
    'Triff die <b>Raumstation</b> des anderen. Wer zuerst <b>3</b> (oder 5) Treffer hat, gewinnt.',
    'Planeten ziehen deinen Schuss an. Grosse Planeten ziehen <b>stärker</b>.')},
  {t: 'Zielen', h: ul(
    'Zieh mit dem Finger am <b>Pfeil</b> – egal wo auf dem Feld du anfasst. Er zeigt die Richtung, seine Länge ist die <b>Kraft</b>.',
    'Oder tippe eine Stelle an, dann dreht sich der Pfeil dorthin.',
    'Die weissen Punkte zeigen den <b>Anfang</b> der Flugbahn. Wie weit, wählst du mit der Zielhilfe.',
    `Dann ${knopf('Feuer')} drücken.`)},
  {t: 'Ablauf', h: ul(
    '<b>Abwechselnd:</b> Einer schiesst, dann der andere.',
    '<b>Gleichzeitig:</b> Beide zielen. Sobald beide «Feuer» gedrückt haben, fliegen beide Schüsse zusammen los.',
    'Deine letzten Flugbahnen bleiben sichtbar – so kannst du den nächsten Schuss verbessern.',
    'Nach jedem Treffer gibt es einen <b>neuen Himmel</b>. Wer getroffen wurde, beginnt.')},
  {t: 'Wilder Himmel', h: ul(
    'Das <b>Schwarze Loch</b> zieht sehr stark und verschluckt jeden Schuss.',
    'Der <b>violette Stern</b> stösst Schüsse ab.')},
  {t: 'Aufgepasst', h: ul(
    'Dein Schuss kann auch zu dir <b>zurückkommen</b>. Triffst du dich selbst, bekommt der andere den Punkt.',
    'Schüsse dürfen kurz aus dem Bild fliegen. Ein kleiner Pfeil am Rand zeigt, wo sie sind.',
    'Nach acht Fehlschüssen auf jeder Seite gibt es einen neuen Himmel.')},
  {t: 'Kniffe', h: ul(
    'Ein <b>langsamer</b> Schuss wird stärker abgelenkt, ein schneller fliegt gerader.',
    'Ändere immer nur <b>eine</b> Sache: zuerst die Richtung, dann die Kraft.')}
]},

tictac: {titel: 'Super-Tic-Tac-Toe', kapitel: [
  {t: 'Aufbau', h: ul(
    'Das grosse Feld besteht aus <b>neun kleinen</b> Tic-Tac-Toe-Feldern.',
    'Ein Spieler setzt Kreuze, der andere Kreise. Abwechselnd wird ein Zeichen gesetzt.')},
  {t: 'Der Kniff', h: ul(
    'Die Stelle, an die du <b>im kleinen Feld</b> setzt, bestimmt, in welchem <b>kleinen Feld</b> der andere als Nächstes spielen muss.',
    'Beispiel: Du setzt oben rechts in ein kleines Feld → der andere muss im kleinen Feld <b>oben rechts</b> spielen.',
    'Ist dieses Feld schon entschieden oder voll, darf er <b>frei wählen</b>. Die erlaubten Felder leuchten in seiner Farbe.')},
  {t: 'Gewinnen', h: ul(
    'Drei eigene Zeichen in einer Linie gewinnen ein <b>kleines Feld</b> – es bekommt dein grosses Zeichen.',
    'Drei gewonnene kleine Felder in einer Linie gewinnen das <b>ganze Spiel</b>.',
    'Gibt es am Ende keine Linie, gewinnt, wer <b>mehr kleine Felder</b> hat. Gleich viele: unentschieden.')},
  {t: 'Gegen den Computer', h: ul(
    'Drei Stärken: <b>Leicht</b>, <b>Mittel</b> und <b>Stark</b> (rechnet tausende Partien im Voraus durch).',
    'Partien mit Namen zählen für die Elo-Rangliste. Der Beginner wechselt bei jeder Revanche.')},
  {t: 'Kniffe', h: ul(
    'Schau vor jedem Zug, <b>wohin du den anderen schickst</b> – nie in ein Feld, das er sofort gewinnen kann.',
    'Wer den anderen in ein entschiedenes Feld schickt, gibt ihm <b>freie Wahl</b>. Das ist meist ein Geschenk.')}
]},

aufgaben: {titel: 'Schach-Aufgaben', kapitel: [
  {t: 'Aufgabe', h: ul(
    'Du spielst <b>Weiss</b> und bist am Zug. Setze Schwarz <b>matt</b>.',
    '<b>Matt in 1</b>: Der erste Zug muss matt setzen.',
    '<b>Matt in 2</b>: Dein erster Zug bereitet vor, Schwarz antwortet (der Computer wählt die zäheste Verteidigung), dein zweiter Zug setzt matt.',
    'Jede Aufgabe hat <b>genau einen</b> richtigen ersten Zug.')},
  {t: 'Bedienung', h: ul(
    '<b>Figur antippen</b>: die möglichen Zielfelder leuchten. Dann das Zielfeld antippen – oder die Figur direkt hinziehen.',
    'Ein falscher Zug wird rot markiert und zurückgenommen. Er zählt als <b>Fehler</b>.',
    'Gelb umrandet: das letzte Zugpaar.')},
  {t: 'Stufen und Sterne', h: ul(
    'Zuerst kommen die Aufgaben <b>Matt in 1</b>, danach <b>Matt in 2</b>, nach und nach kniffliger (erst Schachgebote, dann Schlagzüge, zuletzt stille Züge).',
    'Ohne Fehler und Tipp: ★★★, mit bis zu zwei: ★★, sonst ★.',
    '<b>Rekord</b> = höchste gelöste Stufe. Überspringen zählt nicht.')},
  {t: 'Tipp', h: ul(
    `${knopf('Tipp')} einmal: Die richtige Figur leuchtet gelb. Zweimal: auch das Zielfeld.`)},
  {t: 'Kniffe', h: ul(
    'Zuerst schauen, wohin der schwarze König noch <b>fliehen</b> kann.',
    'Bei Matt in 2 ist der beste erste Zug oft <b>kein Schach</b>: Er nimmt dem König das letzte Fluchtfeld oder droht ein Matt, das Schwarz nicht mehr verhindern kann.')}
]},

farbfolge: {titel: 'Farbfolge', kapitel: [
  {t: 'So geht es', h: ul(
    'Die Farbfelder leuchten <b>nacheinander</b> auf, jedes mit eigenem Ton. Gut merken!',
    'Steht in der Mitte «Du bist dran», tippst du die Folge <b>in der gleichen Reihenfolge</b> nach.',
    'Richtig? Dann kommt <b>eine Farbe dazu</b> und die ganze Folge wird wieder gezeigt – etwas schneller.',
    'Ein falscher Tipp oder <b>10 Sekunden</b> ohne Tipp beenden die Folge. Die richtige Farbe leuchtet dann kurz auf.')},
  {t: 'Allein', h: ul(
    'Wähle <b>4 Farben</b> (leichter) oder <b>6 Farben</b>.',
    '<b>Rekord</b> = längste richtig nachgetippte Folge mit 6 Farben.')},
  {t: 'Zu zweit', h: ul(
    'Jeder hat seinen <b>eigenen Farbring</b>. Beide sehen die gleiche Folge und tippen <b>gleichzeitig</b> nach.',
    'Wer danebentippt, ist raus. Schafft der andere die Runde, gewinnt er.',
    'Tippen beide in der gleichen Runde daneben, gewinnt, wer weiter gekommen ist. Gleich weit: unentschieden.')},
  {t: 'Kniffe', h: ul(
    'Sprich die Farben leise mit oder merke dir die <b>Melodie</b> – Töne bleiben besser hängen.',
    'Fasse die Folge in <b>Dreiergruppen</b> zusammen: «Rosa-Gelb-Grün, Blau-Blau-Lila».')}
]},

roboter: {titel: 'Roboter-Labor', kapitel: [
  {t: 'So geht es', h: ul(
    'Der Roboter soll ins <b>grüne Tor</b>. Er macht genau das, was in deinem <b>Programm</b> steht, Baustein für Baustein.',
    'Ein Tipp auf einen Baustein legt ihn an die blinkende Stelle. Du kannst ihn auch <b>ziehen</b>, verschieben und zum Löschen hinausziehen.',
    'Tippe auf <b>Start</b> und schau zu. Der Baustein, der gerade läuft, leuchtet. Geht etwas schief, blinkt er rot.',
    'Liegen <b>Kristalle</b> auf dem Weg, öffnet das Tor erst, wenn alle eingesammelt sind.')},
  {t: 'Bausteine', h: ul(
    '<b>Geradeaus</b>: ein Feld weiter. <b>Links</b> und <b>Rechts</b>: am Ort drehen, aus Sicht des Roboters.',
    '<b>Hüpfen</b>: eine Stufe hinauf oder hinab, oder über ein Loch.',
    '<b>Wiederholen</b>: macht alles, was darin liegt, so oft wie die Zahl sagt. Zahl antippen zum Ändern.',
    '<b>Paket</b>: dein eigener Befehl. Lege Bausteine ins Feld «Paket» und rufe sie mit einem einzigen Baustein auf.',
    '<b>Bis zum Ziel</b>: wiederholt, bis der Roboter im Tor steht.',
    '<b>Wenn blau</b> und <b>Wenn rosa</b>: der Inhalt läuft nur, wenn der Roboter auf einem Feld mit dieser Farbe steht.')},
  {t: 'Sterne', h: ul(
    'Am Ziel gibt es <b>1 bis 3 Sterne</b>. Je weniger Bausteine, desto mehr Sterne.',
    'Der <b>Tipp</b> legt den nächsten richtigen Baustein. Damit gibt es höchstens 2 Sterne.',
    'Nach 40 Stufen kommen <b>freie Stufen</b>, immer neue. Rekord = höchste gelöste Stufe.')},
  {t: 'Zu zweit', h: ul(
    'Beide bekommen die <b>gleiche Aufgabe</b> und bauen gleichzeitig, jeder in seiner Werkstatt.',
    'Wer zuerst im Tor steht, holt den Punkt. <b>3 Punkte</b> gewinnen.',
    'Fehlversuche kosten nur Zeit: Der Roboter steht danach wieder am Anfang.')},
  {t: 'Kniffe', h: ul(
    'Stell dir vor, du <b>stehst selbst</b> auf dem Feld und schaust in Richtung des Pfeils.',
    'Suche im Weg ein <b>Muster</b>. Was sich wiederholt, gehört in «Wiederholen» oder ins Paket.',
    'Mit dem Finger neben dem Feld kannst du die Bühne <b>drehen</b>. Doppelt tippen stellt sie gerade.')}
]}
};

// ---------- Aussehen ----------
const CSS = `
.rg{position:fixed;inset:0;z-index:500;display:grid;place-items:center;background:rgba(8,4,2,.64);opacity:0;transition:opacity .25s ease;-webkit-user-select:none;user-select:none}
.rg.an{opacity:1}
.rg-buch{width:min(94vw,1020px);height:min(90vh,740px);display:grid;grid-template-rows:auto 1fr auto;border-radius:22px;overflow:hidden;
 background:linear-gradient(180deg,#2b170b,#160a04);border:1px solid rgba(230,190,110,.55);box-shadow:0 30px 90px rgba(0,0,0,.75),inset 0 1px 0 rgba(255,230,170,.16);
 color:#f2e3c0;font-family:Jost,"Segoe UI",system-ui,sans-serif;transform:var(--rgr) scale(.96);transition:transform .3s cubic-bezier(.2,.8,.2,1)}
.rg.an .rg-buch{transform:var(--rgr) scale(1)}
.rg-kopf{display:flex;align-items:center;gap:14px;padding:14px 18px 14px 22px;border-bottom:1px solid rgba(230,190,110,.25)}
.rg-kopf .emb{width:54px;height:54px;flex:none}
.rg-kopf small{display:block;font:600 12px/1 Cinzel,Georgia,serif;letter-spacing:.32em;text-transform:uppercase;color:#bf9a55;margin-bottom:7px}
.rg-kopf h2{margin:0;font:700 clamp(22px,3vw,34px)/1 Cinzel,Georgia,serif;color:#e8c670;letter-spacing:.04em}
.rg-zu{margin-left:auto;width:52px;height:52px;border-radius:50%;border:1px solid rgba(230,190,110,.6);background:rgba(60,34,14,.7);color:#f2dfae;font-size:26px;line-height:1;flex:none}
.rg-mitte{display:grid;grid-template-columns:clamp(180px,24%,250px) 1fr;min-height:0}
.rg-tabs{overflow:auto;padding:14px 10px 14px 14px;border-right:1px solid rgba(230,190,110,.18);display:flex;flex-direction:column;gap:6px}
.rg-tabs button{text-align:left;padding:12px 14px;border-radius:12px;border:1px solid transparent;background:none;color:#d4bf95;font:500 17px/1.25 Jost,"Segoe UI",sans-serif}
.rg-tabs button i{font-style:normal;display:inline-block;width:1.6em;color:#a8874c}
.rg-tabs button.an{background:rgba(230,190,110,.14);border-color:rgba(230,190,110,.5);color:#ffe7a8}
.rg-text{overflow:auto;padding:24px 32px 28px;font-size:clamp(17px,1.65vw,21px);line-height:1.5;-webkit-user-select:text;user-select:text}
.rg-text h3{margin:0 0 14px;font:700 clamp(21px,2.5vw,30px)/1.15 Cinzel,Georgia,serif;color:#e8c670}
.rg-text ul{margin:0;padding-left:1.15em}
.rg-text li{margin:.5em 0}
.rg-text li::marker{color:#e0b44c}
.rg-text b{color:#ffe2a0;font-weight:600}
.rg-p{margin:.9em 0 0}
.rg-kn{display:inline-block;padding:.05em .6em;border:1px solid rgba(230,190,110,.7);border-radius:99px;background:rgba(80,48,20,.5);color:#f6e2b0;font-size:.88em;white-space:nowrap}
.rg-bild{float:right;margin:0 0 14px 24px;width:clamp(170px,32%,290px);text-align:center}
.rg-bild svg{width:100%;height:auto;display:block;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.45)}
.rg-bild figcaption{margin-top:8px;font-size:.78em;color:#cdb68a}
.rg-tab{border-collapse:collapse;width:auto;font-size:.95em}
.rg-fz{display:inline-flex;align-items:center;gap:8px}
.rg-fig{width:56px;height:56px;object-fit:contain;margin:-14px -4px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.6))}
.rg-tab th{text-align:left;color:#bf9a55;font:600 .78em/1 Cinzel,Georgia,serif;letter-spacing:.12em;text-transform:uppercase;padding:0 10px 8px}
.rg-tab td{padding:9px 10px;border-top:1px solid rgba(230,190,110,.18);vertical-align:top}
.rg-tab td.rg-n{color:#ffe2a0;font-weight:600;white-space:nowrap}
.rg-fuss{display:flex;align-items:center;gap:12px;padding:14px 18px;border-top:1px solid rgba(230,190,110,.25)}
.rg-pkt{flex:1;display:flex;justify-content:center;gap:9px}
.rg-pkt i{width:10px;height:10px;border-radius:50%;background:rgba(230,190,110,.3)}
.rg-pkt i.an{background:#e8c670;box-shadow:0 0 8px rgba(232,198,112,.7)}
.rg-k{height:52px;padding:0 26px;border-radius:99px;border:1px solid rgba(230,190,110,.75);background:linear-gradient(180deg,rgba(80,48,20,.55),rgba(20,10,4,.6));color:#f2dfae;font:500 18px/1 Jost,"Segoe UI",sans-serif;min-width:130px}
.rg-k.gold{background:linear-gradient(180deg,#f3d48a,#c99a40 55%,#a87a2c);color:#2a1606;border-color:#f6dc92;font-weight:600}
.rg-k:disabled{opacity:.35}
.rg-k:active,.rg-zu:active{transform:scale(.96)}
.rg-start{position:absolute;top:clamp(10px,calc(var(--u,8px)*1.6),18px);left:clamp(10px,calc(var(--u,8px)*1.6),18px);z-index:3;display:flex;align-items:center;gap:8px;
 height:44px;padding:0 16px 0 12px;border-radius:99px;border:1px solid rgba(230,190,110,.7);background:linear-gradient(180deg,rgba(80,48,20,.7),rgba(20,10,4,.75));color:#f2dfae;font:500 16px/1 Jost,"Segoe UI",sans-serif}
.rg-start svg{width:22px;height:22px;fill:none;stroke:#e8c670;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.rg-start:active{transform:scale(.96)}
@media (max-width:720px),(max-height:520px){
 .rg-buch{width:100vw;height:100vh;border-radius:0}
 .rg-mitte{grid-template-columns:1fr;grid-template-rows:auto 1fr}
 .rg-tabs{flex-direction:row;overflow-x:auto;border-right:0;border-bottom:1px solid rgba(230,190,110,.18);padding:10px}
 .rg-tabs button{flex:none;white-space:nowrap;padding:10px 12px}
 .rg-text{padding:18px 18px 22px}
 .rg-bild{float:none;display:block;margin:0 auto 16px;width:min(72%,260px)}
 .rg-k{min-width:0;padding:0 18px}
 .rg-start span{display:none}.rg-start{padding:0 11px}
}`;
const stil = document.createElement('style'); stil.textContent = CSS; document.head.appendChild(stil);

// ---------- Buch öffnen ----------
let offen = null;
function zeigen(id, rot = 0) {
  const d = R[id]; if (!d || offen) return;
  const T = window.Tafel; if (T && T.ton && T.ton.knopf) T.ton.knopf();
  const ov = document.createElement('div'); ov.className = 'rg'; offen = ov;
  ov.style.setProperty('--rgr', rot ? 'rotate(180deg)' : 'rotate(0deg)');
  const emb = window.ART && window.ART[id] ? `<svg class="emb" viewBox="0 0 100 100" aria-hidden="true">${window.ART[id]}</svg>` :
    window.NEONART && window.NEONART[id] ? `<svg class="emb nicon" viewBox="0 0 100 100" aria-hidden="true">${window.NEONART[id]}</svg>` : '';
  ov.innerHTML = `<div class="rg-buch" role="dialog" aria-label="Spielregeln ${d.titel}">
    <div class="rg-kopf">${emb}<div><small>Spielregeln</small><h2>${d.titel}</h2></div><button class="rg-zu" aria-label="Schliessen">✕</button></div>
    <div class="rg-mitte"><nav class="rg-tabs">${d.kapitel.map((k, i) => `<button data-i="${i}"><i>${i + 1}</i>${k.t}</button>`).join('')}</nav><div class="rg-text"></div></div>
    <div class="rg-fuss"><button class="rg-k" data-z="-1">Zurück</button><div class="rg-pkt">${d.kapitel.map(() => '<i></i>').join('')}</div><button class="rg-k gold" data-z="1">Weiter</button></div></div>`;
  document.body.appendChild(ov);
  const text = ov.querySelector('.rg-text'), tabs = [...ov.querySelectorAll('.rg-tabs button')], pkt = [...ov.querySelectorAll('.rg-pkt i')];
  const vor = ov.querySelector('[data-z="1"]'), zur = ov.querySelector('[data-z="-1"]');
  let i = 0;
  const seite = n => {
    i = Math.max(0, Math.min(d.kapitel.length - 1, n));
    text.innerHTML = `<h3>${d.kapitel[i].t}</h3>${d.kapitel[i].h}`; text.scrollTop = 0;
    tabs.forEach((b, k) => b.classList.toggle('an', k === i)); pkt.forEach((p, k) => p.classList.toggle('an', k === i));
    tabs[i].scrollIntoView({block: 'nearest', inline: 'nearest'});
    zur.disabled = i === 0; vor.textContent = i === d.kapitel.length - 1 ? 'Los geht’s' : 'Weiter';
  };
  const zu = () => { ov.classList.remove('an'); offen = null; setTimeout(() => ov.remove(), 260); };
  ov.addEventListener('click', e => {
    if (e.target === ov) { zu(); return; }
    const b = e.target.closest('button'); if (!b) return;
    if (T && T.ton && T.ton.knopf) T.ton.knopf();
    if (b.classList.contains('rg-zu')) zu();
    else if (b.dataset.i != null) seite(+b.dataset.i);
    else if (b.dataset.z === '1') { if (i === d.kapitel.length - 1) zu(); else seite(i + 1); }
    else if (b.dataset.z === '-1') seite(i - 1);
  });
  // Wischen blättert
  let wx = null;
  text.addEventListener('pointerdown', e => { wx = e.clientX; });
  text.addEventListener('pointerup', e => {
    if (wx == null) return; let dx = e.clientX - wx; wx = null;
    if (rot) dx = -dx;
    if (Math.abs(dx) > 70) seite(i + (dx < 0 ? 1 : -1));
  });
  ov.addEventListener('keydown', e => { if (e.key === 'Escape') zu(); });
  ov.tabIndex = -1;
  seite(0);
  requestAnimationFrame(() => { ov.classList.add('an'); ov.focus(); });
}

// Ist ein Element (z. B. das Menü des Spielers oben) um 180° gedreht? Die ganze Seite zählt nicht mit.
function gedreht(elm) {
  let n = 0;
  for (let e = elm; e && e !== document.documentElement && e.nodeType === 1; e = e.parentElement) {
    const t = getComputedStyle(e).transform;
    if (t && t !== 'none') { const m = t.match(/matrix\(([^,]+)/); if (m && parseFloat(m[1]) < -.5) n++; }
  }
  return n % 2 === 1 ? 180 : 0;
}

// ---------- Einbau: Startkarte + Menüs ----------
const ID = (location.pathname.match(/\/spiele\/([a-z]+)\.html/) || [])[1];
const BUCH = '<svg viewBox="0 0 24 24"><path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5v13c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z"/><path d="M12 6v13.5"/></svg>';
function einbauen() {
  if (!R[ID]) return;
  document.querySelectorAll('#start .karte:not([data-rg])').forEach(k => {
    k.dataset.rg = '1';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'rg-start'; b.innerHTML = BUCH + '<span>Spielregeln</span>';
    b.setAttribute('aria-label', 'Spielregeln'); k.appendChild(b);
  });
  document.querySelectorAll('.pmenue:not([data-rg]), .menue:not([data-rg])').forEach(m => {
    m.dataset.rg = '1';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'rg-menue'; b.textContent = 'Spielregeln';
    if (m.classList.contains('menue')) b.dataset.a = 'regeln';
    const h0 = m.offsetHeight;
    m.insertBefore(b, m.firstChild);
    // Aufklapp-Menü über dem Knopf: um die neue Zeile nach oben rücken, damit es den Knopf nicht verdeckt
    const dh = m.offsetHeight - h0;
    if (m.classList.contains('pmenue') && dh > 0 && m.style.top && !/rotate/.test(m.style.transform)) m.style.top = (parseFloat(m.style.top) - dh) + 'px';
  });
}
document.addEventListener('click', e => {
  const b = e.target.closest('.rg-start, .rg-menue'); if (!b) return;
  zeigen(ID, gedreht(b));
}, true);
new MutationObserver(einbauen).observe(document.documentElement, {childList: true, subtree: true});
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', einbauen); else einbauen();

window.Regeln = {zeigen, DATEN: R};
})();
