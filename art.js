// Embleme der Spiele: Linienzeichnungen in Messing, viewBox 0 0 100 100.
// Klassen: l = Messinglinie (zeichnet sich ein), t = dünn, f = Messingfläche, d = dunkles Holz,
// c/c2/c3 = Elfenbein (hell/dunkel/mittel), r = Rubin, k = dunkle Linie, kf = dunkle Fläche, g = Oliv, p = Loch, sh = Schatten
window.ART = (() => {
  const n = v => +(+v).toFixed(2);
  const P = (d, c = 'l') => `<path class="${c}" pathLength="1" d="${d}"/>`;
  const C = (x, y, r, c = 'l') => `<circle class="${c}" pathLength="1" cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/>`;
  const E = (x, y, rx, ry, c = 'l') => `<ellipse class="${c}" pathLength="1" cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}"/>`;
  const R = (x, y, w, h, rx = 0, c = 'l') => `<rect class="${c}" pathLength="1" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(rx)}"/>`;
  const G = (tr, s) => `<g transform="${tr}">${s}</g>`;
  const poly = (pts, c = 'l') => `<polygon class="${c}" pathLength="1" points="${pts.map(p => n(p[0]) + ',' + n(p[1])).join(' ')}"/>`;
  const star = (cx, cy, r1, r2, k) => {
    const pts = [];
    for (let i = 0; i < k * 2; i++) {
      const a = -Math.PI / 2 + i * Math.PI / k, r = i % 2 ? r2 : r1;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  };

  // ---------- Schach: König auf Schachbrett-Kante ----------
  const king = 'M30 88H70V83Q70 81 68 81H63Q63 78 61 77Q55 66 56 52H60Q62 52 62 50Q62 48 60 48H57Q60 42 61 35Q55 31.5 50 31.5Q45 31.5 39 35Q40 42 43 48H40Q38 48 38 50Q38 52 40 52H44Q45 66 39 77Q37 78 37 81H32Q30 81 30 83Z';
  let schach = E(50, 89, 26, 3, 'sh');
  for (let i = 0; i < 6; i++) schach += R(20 + i * 10, 90.5, 10, 6, 0, i % 2 ? 'l t' : 'f l t');
  schach += P(king, 'd l') + P('M50 31.5V16.5M45.2 21.8H54.8', 'l') + P('M42.6 44H57.4', 'l t') + P('M47.6 55Q47.2 67 43.2 77', 'l t') + P('M33 84.5H67', 'l t');

  // ---------- Mühle: drei Quadrate, eine geschlossene Mühle ----------
  let muehle = R(14, 14, 72, 72, 1.5) + R(26, 26, 48, 48, 1) + R(38, 38, 24, 24, .6) + P('M50 14V38M50 62V86M14 50H38M62 50H86', 'l t');
  [[26, 50], [62, 62], [74, 74], [38, 38], [86, 86]].forEach(([x, y]) => { muehle += C(x, y, 5.2, 'd l t'); });
  [[14, 14], [50, 14], [86, 14]].forEach(([x, y]) => { muehle += C(x, y, 5.6, 'f l t') + C(x - 1.6, y - 1.8, 1.4, 'hi'); });

  // ---------- Dame: gekrönter Doppelstein, ein Sprung ----------
  let dame = E(50, 76, 26, 6, 'sh');
  dame += P('M12 34V39A13 5 0 0 0 38 39V34', 'r l t') + E(25, 34, 13, 5, 'r l t') + E(25, 34, 8.4, 3.1, 'l t');
  dame += P('M33 25Q55 6 63 42', 'l t') + P('M58.4 38L63 42L65.2 36.2', 'l t');
  dame += P('M28 66V74A22 8 0 0 0 72 74V66', 'd l') + E(50, 66, 22, 8, 'd l');
  dame += P('M28 58V66A22 8 0 0 0 72 66V58', 'd l') + E(50, 58, 22, 8, 'd l') + E(50, 58, 15, 5.2, 'l t');
  dame += P('M41.5 61L42.5 54L46.5 57.6L50 51.2L53.5 57.6L57.5 54L58.5 61Z', 'f l t');

  // ---------- Backgammon: Zungen, Steine, zwei Würfel ----------
  let bg = R(12, 14, 76, 72, 3, 'd l') + R(47.5, 14, 5, 72, 0, 'kf') + R(47.5, 14, 5, 72, 0, 'l t');
  const bw = 33.5 / 6;
  for (let q = 0; q < 2; q++) {
    const x0 = q ? 52.5 : 14;
    for (let i = 0; i < 6; i++) {
      const x = x0 + i * bw;
      bg += P(`M${n(x)} 16L${n(x + bw / 2)} 43L${n(x + bw)} 16Z`, (i + q) % 2 ? 'l t' : 'f');
      bg += P(`M${n(x)} 84L${n(x + bw / 2)} 57L${n(x + bw)} 84Z`, (i + q) % 2 ? 'f' : 'l t');
    }
  }
  bg += C(14 + bw / 2, 19.6, 2.5, 'f l t') + C(14 + bw / 2, 24.8, 2.5, 'f l t') + C(14 + bw / 2, 30, 2.5, 'f l t');
  bg += C(86 - bw / 2, 80.4, 2.5, 'r l t') + C(86 - bw / 2, 75.2, 2.5, 'r l t');
  bg += R(27, 46.3, 7.4, 7.4, 1.4, 'c l t') + C(29.3, 48.6, .85, 'f') + C(32.1, 51.4, .85, 'f');
  bg += R(64, 46.3, 7.4, 7.4, 1.4, 'c l t') + C(66, 48.3, .85, 'f') + C(67.7, 50, .85, 'f') + C(69.4, 51.7, .85, 'f');

  // ---------- Eile mit Weile: Kreuzbrett mit Bänkli ----------
  let eile = P('M38 10H62V38H90V62H62V90H38V62H10V38H38Z', 'd l');
  let arm = '';
  for (let k = 0; k < 4; k++) {
    arm += C(43.5, 14.5 + k * 6.5, 2.1, 'l t') + C(56.5, 14.5 + k * 6.5, 2.1, 'l t');
    if (k) arm += C(50, 14.5 + k * 6.5, 1.9, 'f');
  }
  arm += C(50, 14.5, 3, 'r l t');
  for (let r = 0; r < 4; r++) eile += G(`rotate(${r * 90} 50 50)`, arm);
  eile += C(50, 50, 7.6, 'f l') + C(50, 50, 4.2, 'l t');

  // ---------- Halma: Stern mit Löchern, Pflöcke in zwei Spitzen ----------
  const up = [[50, 8], [86.37, 71], [13.63, 71]], dn = [[50, 92], [13.63, 29], [86.37, 29]];
  const inside = (x, y, T, mg) => {
    for (let i = 0; i < 3; i++) {
      const [ax, ay] = T[i], [bx, by] = T[(i + 1) % 3], [cx, cy] = T[(i + 2) % 3];
      const ex = bx - ax, ey = by - ay, L = Math.hypot(ex, ey);
      const d = ((x - ax) * ey - (y - ay) * ex) / L, dc = ((cx - ax) * ey - (cy - ay) * ex) / L;
      if (d * Math.sign(dc) < mg) return false;
    }
    return true;
  };
  let halma = poly(up, 'd l') + poly(dn, 'd l') + poly(up, 'l t') ;
  const hs = 6.15;
  for (let b = -9; b <= 9; b++) for (let a = -12; a <= 12; a++) {
    const x = 50 + hs * (a + b / 2), y = 50 + hs * b * .866;
    if (!(inside(x, y, up, 3) || inside(x, y, dn, 3))) continue;
    if (y < 31) halma += C(x, y, 2.3, 'f l t');
    else if (y > 69) halma += C(x, y, 2.3, 'r l t');
    else halma += C(x, y, 1.25, 'p');
  }

  // ---------- Carrom: Brett, Taschen, Blume aus Steinen, Schussstein ----------
  let carrom = R(12, 12, 76, 76, 4, 'd l') + R(21, 21, 58, 58, 1, 'l t');
  [[18.6, 18.6], [81.4, 18.6], [18.6, 81.4], [81.4, 81.4]].forEach(([x, y]) => { carrom += C(x, y, 5, 'kf') + C(x, y, 5, 'l t'); });
  carrom += C(50, 50, 13.5, 'l t');
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 + .26;
    carrom += C(50 + Math.cos(a) * 6.6, 50 + Math.sin(a) * 6.6, 3.1, i % 2 ? 'f l t' : 'd l t');
  }
  carrom += C(50, 50, 3.1, 'r l t') + C(50, 72.5, 4.6, 'f l t') + C(50, 72.5, 2.2, 'l t');
  carrom += P('M27.5 27.5L36 36M72.5 27.5L64 36', 'l t') + P('M31.5 36L36 36L36 31.5M68.5 36L64 36L64 31.5', 'l t');

  // ---------- Fünf Würfel: zwei Würfel aus Elfenbein ----------
  const PIPS = {
    1: [[.5, .5]], 2: [[.27, .27], [.73, .73]], 3: [[.25, .25], [.5, .5], [.75, .75]],
    4: [[.27, .27], [.73, .27], [.27, .73], [.73, .73]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]],
    6: [[.27, .23], [.73, .23], [.27, .5], [.73, .5], [.27, .77], [.73, .77]]
  };
  const face = (P0, P1, P3, cls, pips) => {
    const ax = P1[0] - P0[0], ay = P1[1] - P0[1], bx = P3[0] - P0[0], by = P3[1] - P0[1];
    const P2 = [P1[0] + bx, P1[1] + by];
    return poly([P0, P1, P2, P3], cls + ' l t') +
      `<g transform="matrix(${n(ax)} ${n(ay)} ${n(bx)} ${n(by)} ${n(P0[0])} ${n(P0[1])})">` +
      PIPS[pips].map(([u, v]) => `<circle class="f" cx="${u}" cy="${v}" r=".095"/>`).join('') + '</g>';
  };
  const cube = (cx, cy, a, t, l, r) => {
    const h = a * .866;
    return E(cx, cy + a * .95, h * 1.15, a * .24, 'sh') +
      face([cx - h, cy - a / 2], [cx, cy - a], [cx, cy], 'c', t) +
      face([cx - h, cy - a / 2], [cx, cy], [cx - h, cy + a / 2], 'c2', l) +
      face([cx, cy], [cx + h, cy - a / 2], [cx, cy + a], 'c3', r);
  };
  const wuerfel = cube(66, 37, 16, 6, 2, 4) + cube(38, 59, 21, 5, 3, 1);

  // ---------- Paare finden: zwei gleiche Karten offen, eine verdeckt ----------
  const cardF = (cx, cy, r, inner, cls = 'c l') => G(`translate(${cx} ${cy}) rotate(${r})`, R(-15, -21, 30, 42, 3.5, cls) + inner);
  const back = R(-11.5, -17.5, 23, 35, 2, 'c2') + R(-11.5, -17.5, 23, 35, 2, 'l t') + P('M0 -11L7 0L0 11L-7 0Z', 'r l t');
  const sparkle = poly(star(0, 0, 10.5, 3.4, 4), 'f l t') + C(0, 0, 1.9, 'r');
  const paare = E(50, 82, 34, 5, 'sh') + cardF(50, 40, 0, back, 'd l') + cardF(31, 57, -13, sparkle) + cardF(69, 57, 13, sparkle);

  // ---------- Puzzle: drei Teile liegen, das vierte wird eingesetzt ----------
  const piece = (x, y, s, e, cls) => {
    const dirs = [[1, 0, 0, -1], [0, 1, 1, 0], [-1, 0, 0, 1], [0, -1, -1, 0]];
    const starts = [[x, y], [x + s, y], [x + s, y + s], [x, y + s]];
    let d = `M${n(x)} ${n(y)}`;
    for (let k = 0; k < 4; k++) {
      const [dx, dy, nx, ny] = dirs[k], [sx, sy] = starts[k], o = e[k];
      const p = (t, h) => `${n(sx + dx * t * s + nx * h * s * o)} ${n(sy + dy * t * s + ny * h * s * o)}`;
      if (o) d += ` L${p(.36, 0)} C${p(.42, 0)} ${p(.29, .28)} ${p(.5, .28)} C${p(.71, .28)} ${p(.58, 0)} ${p(.64, 0)}`;
      d += ` L${p(1, 0)}`;
    }
    return P(d + 'Z', cls);
  };
  const ps = 26, px = 20, py = 22;
  const puzzle = piece(px, py, ps, [0, 1, -1, 0], 'd l') + piece(px + ps, py, ps, [0, 0, 1, -1], 'd l') +
    piece(px, py + ps, ps, [1, -1, 0, 0], 'd l') +
    `<g opacity=".45">${piece(px + ps, py + ps, ps, [-1, 0, 0, 1], 'l t')}</g>` +
    E(72, 86, 20, 3.2, 'sh') +
    G(`translate(11 9) rotate(13 ${px + ps * 1.5} ${py + ps * 1.5})`, piece(px + ps, py + ps, ps, [-1, 0, 0, 1], 'c l') +
      C(px + ps * 1.5, py + ps * 1.5, 3.2, 'r l t'));

  // ---------- Jass: Fächer mit Schilte, Eichel, Rose, Schelle ----------
  let rose = '';
  for (let k = 0; k < 5; k++) {
    const a = (-90 + k * 72) * Math.PI / 180;
    rose += C(Math.cos(a) * 3.6, Math.sin(a) * 3.6, 3.1, 'r');
  }
  rose += C(0, 0, 2.2, 'f');
  const suits = [
    P('M-6 -7H6V-1Q6 5 0 8Q-6 5 -6 -1Z', 'r l t') + P('M-5.9 -2.8H5.9V-.2H-5.9Z', 'f'),
    E(0, 2, 4.3, 5.6, 'f') + P('M-5.8 -1.2Q0 -8.4 5.8 -1.2Q0 1 -5.8 -1.2Z', 'd l t') + P('M0 -5.6V-8.8', 'l t'),
    rose,
    C(0, -7.4, 1.3, 'f') + C(0, 0, 6.2, 'f') + P('M-6.1 -1.3H6.1M-6.1 1.1H6.1', 'k') + P('M0 2.9V6', 'k')
  ];
  let jass = E(50, 92, 30, 4, 'sh');
  [-27, -9, 9, 27].forEach((a, i) => {
    jass += G(`rotate(${a} 50 98)`, R(36, 30, 28, 40, 3, 'c l') +
      G('translate(50 51) scale(1.3)', suits[i]) + G('translate(40.6 35.8) scale(.42)', suits[i]));
  });

  // ---------- Poker: Chipstapel und Pik-Ass ----------
  const spade = 'M0 -11C4 -6 10 -3.5 10 1.5C10 5.5 6 7.5 2.6 5.6C3 8 4 10 6 11.5H-6C-4 10 -3 8 -2.6 5.6C-6 7.5 -10 5.5 -10 1.5C-10 -3.5 -4 -6 0 -11Z';
  let poker = G('translate(67 43) rotate(12)', R(-16, -23, 32, 46, 3.5, 'c l') + G('translate(0 1)', P(spade, 'f')) +
    P('M-12.2 -12.4L-9.8 -19L-7.4 -12.4M-11.3 -14.6H-8.3', 'l t'));
  poker += E(34, 86, 22, 4, 'sh');
  for (let j = 0; j < 4; j++) {
    const cy = 78 - j * 5.2;
    poker += P(`M18 ${n(cy)}V${n(cy + 4)}A16 5.5 0 0 0 50 ${n(cy + 4)}V${n(cy)}`, j % 2 ? 'c l t' : 'd l t') + E(34, cy, 16, 5.5, j % 2 ? 'c l t' : 'd l t');
    [-11, 0, 11].forEach(dx => {
      const yo = 5.5 * Math.sqrt(1 - (dx / 16) ** 2);
      poker += R(34 + dx - 1.1, cy + yo + .5, 2.2, 3, 0, 'r');
    });
  }
  const ty = 78 - 3 * 5.2;
  poker += E(34, ty, 10.5, 3.6, 'l t');
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4 + .2, c = Math.cos(a), s = Math.sin(a);
    poker += P(`M${n(34 + c * 12.3)} ${n(ty + s * 4.25)}L${n(34 + c * 15.2)} ${n(ty + s * 5.2)}`, 'l');
  }

  // ---------- Vier in einer Reihe: stehender Rahmen, schräge Viererlinie, ein Stein fällt ----------
  let vier = E(50, 91, 36, 3.6, 'sh');
  vier += R(17, 86, 11, 5, 1.2, 'f l t') + R(72, 86, 11, 5, 1.2, 'f l t');
  vier += R(12, 32, 76, 56, 4.5, 'd l') + R(15.5, 35.5, 69, 49, 3, 'l t');
  const VX = c => 23.5 + c * 13.25, VY = r => 79 - r * 13.2;
  const VB = {'0,0': 'c', '1,1': 'c', '2,2': 'c', '3,3': 'c', '1,0': 'r', '2,0': 'r', '2,1': 'r', '3,0': 'c', '3,1': 'r', '3,2': 'r', '4,0': 'r', '4,1': 'c', '0,1': 'r'};
  for (let c = 0; c < 5; c++) for (let r = 0; r < 4; r++) {
    const k = VB[c + ',' + r];
    vier += C(VX(c), VY(r), 5.1, k ? k + ' l t' : 'p l t');
    if (k === 'c') vier += C(VX(c), VY(r), 2.4, 'l t');
  }
  vier += P(`M${n(VX(0) - 4)} ${n(VY(0) + 4)}L${n(VX(3) + 4)} ${n(VY(3) - 4)}`, 'l');
  vier += C(VX(4), 17, 5.4, 'c l t') + C(VX(4), 17, 2.5, 'l t') + P(`M${n(VX(4))} 3.5V8.5M${n(VX(4) - 5)} 6V9.5M${n(VX(4) + 5)} 6V9.5`, 'l t');

  // ---------- Reversi: Lederfeld, eingeschlossene Reihe, ein Stein wendet sich ----------
  let reversi = E(50, 89, 36, 3.6, 'sh');
  reversi += R(14, 30, 72, 54, 3, 'g l') + P('M32 30V84M50 30V84M68 30V84M14 48H86M14 66H86', 'l t');
  const RS = (x, y, k) => C(x, y, 7, k + ' l t') + C(x, y, 3.4, 'l t');
  reversi += RS(23, 57, 'c') + RS(59, 57, 'd') + RS(77, 57, 'c') + RS(41, 39, 'd') + RS(77, 39, 'd') + RS(59, 75, 'c') + RS(23, 75, 'd');
  reversi += E(41, 57, 2.6, 7, 'c l t') + P('M43.6 57H44.6', 'l t');
  reversi += P('M30 22Q41 10 52 22', 'l') + P('M47.6 21.4L52 22L52.8 17.4', 'l');

  // ---------- Go: Brett mit Linien, ein weisser Stein wird eingeschlossen, letzter Zug mit Ring ----------
  let go = E(50, 93, 36, 3.6, 'sh');
  go += R(18, 26, 64, 64, 3, 'c l') + P('M26 34V82M38 34V82M50 34V82M62 34V82M74 34V82M26 34H74M26 46H74M26 58H74M26 70H74M26 82H74', 'l t');
  go += C(38, 46, 1.6, 'f') + C(62, 70, 1.6, 'f');
  const GS = (x, y, k) => C(x, y, 5.2, k + ' l t');
  go += GS(38, 58, 'd') + GS(62, 58, 'd') + GS(50, 46, 'd') + GS(26, 70, 'd') + GS(50, 70, 'd');
  go += GS(50, 58, 'hi') + GS(74, 46, 'hi') + GS(62, 82, 'hi') + GS(74, 70, 'hi');
  go += C(50, 70, 8.6, 'l t') + P('M50 18V10M42 20L38 14M58 20L62 14', 'l t');

  // ---------- Kalaha: langes Brett mit zwei Muldenreihen, Schatz links und rechts, Steine wandern ----------
  let kalaha = E(50, 84, 40, 3.4, 'sh');
  kalaha += R(8, 40, 84, 38, 18, 'c l');
  kalaha += E(19, 59, 5.2, 12, 'd l t') + E(81, 59, 5.2, 12, 'd l t');
  const KX = [32, 44, 56, 68];
  KX.forEach(x => { kalaha += C(x, 51.5, 4.7, 'd l t') + C(x, 66.5, 4.7, 'd l t'); });
  const KS = (x, y) => C(x, y, 1.7, 'f');
  kalaha += KS(31, 50.5) + KS(33.4, 52.6) + KS(43, 66) + KS(45.4, 67.6) + KS(44.6, 64.6) + KS(57, 51) + KS(68, 66.5) + KS(69.6, 64.6);
  kalaha += KS(80, 55) + KS(82.2, 58.6) + KS(80.4, 62.6) + KS(18.4, 57) + KS(20, 61.4);
  kalaha += P('M44 30Q56 18 68 30', 'l') + P('M64 29.4L68 30L68.6 25.6', 'l') + C(68, 36, 2.2, 'f l t');

  // ---------- Wikinger-Schach: 7×7-Brett, Burgecken, König mit Krone, Angreifer am Rand ----------
  let tafl = E(50, 87, 36, 3, 'sh') + R(16, 14, 68, 68, 2, 'c l');
  let tg = '';
  for (let k = 1; k < 7; k++) { const v = 16 + k * 68 / 7; tg += `M${n(v)} 14V82M16 ${n(v)}H84`; }
  tafl += P(tg, 't');
  [[16, 14], [74.3, 14], [16, 72.3], [74.3, 72.3]].forEach(([x, y]) => { tafl += R(x + 1.6, y + 1.6, 6.5, 6.5, 0, 'f'); });
  const TZ = i => 16 + (i + .5) * 68 / 7, TY = i => 14 + (i + .5) * 68 / 7;
  [[3, 0], [3, 1], [3, 5], [3, 6], [0, 3], [1, 3], [5, 3], [6, 3]].forEach(([x, y]) => { tafl += C(TZ(x), TY(y), 3.7, 'd l t'); });
  [[3, 2], [3, 4], [2, 3], [4, 3]].forEach(([x, y]) => { tafl += C(TZ(x), TY(y), 3.7, 'hi l t'); });
  tafl += C(50, 48, 4.6, 'hi l') + P('M46.4 49.6L45.8 45L48 46.8L50 43.8L52 46.8L54.2 45L53.6 49.6Z', 'f');

  // ---------- Domino: stehender Stein, angelegter Stein, verdeckter Stein ----------
  let domino = E(52, 93, 32, 3, 'sh');
  domino += R(58, 14, 24, 46, 5, 'd l') + C(70, 37, 2, 'f');
  domino += R(24, 18, 24, 48, 5, 'hi l') + P('M27 42H45', 'l') + C(36, 42, 1.6, 'f');
  [[30, 24], [36, 30], [42, 36], [30, 48], [42, 48], [30, 60], [42, 60]].forEach(([x, y]) => { domino += C(x, y, 2.6, 'd'); });
  domino += R(24, 66, 48, 24, 5, 'hi l') + P('M48 69V87', 'l') + C(48, 78, 1.6, 'f');
  [[30, 72], [42, 72], [30, 84], [42, 84], [54, 72], [66, 84]].forEach(([x, y]) => { domino += C(x, y, 2.6, 'd'); });

  // ---------- Leiterspiel: Brett mit Leiter, Rutsche und Figur ----------
  let leiter = E(50, 92, 36, 3.4, 'sh');
  leiter += R(14, 12, 72, 74, 8, 'c l');
  leiter += P('M14 36.7H86M14 61.3H86M38 12V86M62 12V86', 'l t');
  leiter += P('M22 78L40 20', 'l') + P('M32 81L50 23', 'l');
  [0.18, 0.36, 0.54, 0.72, 0.9].forEach(t => { const x = 22 + 18 * t, y = 78 - 58 * t; leiter += P(`M${n(x)} ${n(y)}L${n(x + 10)} ${n(y + 3)}`, 'l t'); });
  leiter += P('M70 22C84 38 58 52 72 76', 'l') + P('M64 22C78 38 52 52 66 76', 'l t') + C(67, 21, 5.5, 'l t');
  leiter += E(58, 79, 5, 1.6, 'sh') + P('M54 79Q54 75 56.5 74L57.5 69Q55 67.5 56 65A3.4 3.4 0 1 1 62 65Q63 67.5 60.5 69L61.5 74Q64 75 64 79Q59 80.5 54 79Z', 'r');

  // ---------- Solitär: rundes Brett mit Rinne, Kreuz aus Löchern, eine Kugel springt ----------
  let solitaer = E(50, 93, 34, 3.2, 'sh') + C(50, 50, 40, 'c l') + C(50, 50, 35, 'l t');
  for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) {
    if (!((x >= 2 && x <= 4) || (y >= 2 && y <= 4))) continue;
    const cx = 50 + (x - 3) * 9, cy = 50 + (y - 3) * 9, voll = !(x === 3 && y === 3) && !(x === 3 && y === 1) && !(x === 1 && y === 3) && !(x === 5 && y === 4) && !(x === 2 && y === 5);
    solitaer += voll ? C(cx, cy, 3.5, 'f l t') + C(cx - 1.1, cy - 1.3, 1, 'hi') : C(cx, cy, 2.2, 'p');
  }
  solitaer += C(50, 50, 4.6, 'l t') + C(50, 68, 3.7, 'r') + C(48.9, 66.7, 1, 'hi') + P('M55 66Q66 59 55 52', 'l') + P('M58.6 51.4L55 52L56.8 55.3', 'l t');

  // ---------- Patience: drei gefächerte Karten, vorne ein Herz-Ass ----------
  let patience = E(50, 92, 30, 3, 'sh');
  patience += G('rotate(-16 50 84)', R(30, 20, 40, 58, 5, 'd l'));
  patience += G('rotate(14 50 84)', R(30, 20, 40, 58, 5, 'd l'));
  patience += R(30, 24, 40, 58, 5, 'c l') + R(34, 28, 32, 50, 3, 'l t');
  patience += P('M50 64C48 61 40 57 40 51.5C40 48 42.5 46 45 46C47 46 49 47.3 50 49C51 47.3 53 46 55 46C57.5 46 60 48 60 51.5C60 57 52 61 50 64Z', 'r');
  patience += P('M35.5 37.5L38 31L40.5 37.5M36.4 35.4H39.6', 'l t');

  // ---------- Rätselkiste: Holzkiste mit Beschlägen, Zahnrad und Schlüsselloch ----------
  let raetsel = E(50, 90, 38, 3.4, 'sh') + P('M20 32L32 18H80L86 32Z', 'd l') + R(14, 32, 72, 14, 2.5, 'c l') + R(18, 46, 64, 40, 2, 'c2 l');
  { const z = []; for (let i = 0; i < 10; i++) for (const [t, r] of [[-.27, 9.6], [-.13, 13], [.13, 13], [.27, 9.6]]) { const a = (i + t) / 10 * 2 * Math.PI; z.push((36 + r * Math.cos(a)).toFixed(2) + ' ' + (66 + r * Math.sin(a)).toFixed(2)); } raetsel += P('M' + z.join('L') + 'Z', 'f l') + C(36, 66, 3.6, 'd l t'); }
  raetsel += C(65, 65, 11, 'f l') + P('M65 58.4A3.9 3.9 0 0 1 67.4 65.2L69 72H61L62.6 65.2A3.9 3.9 0 0 1 65 58.4Z', 'd l t');
  raetsel += P('M18 54V46H26ZM82 54V46H74ZM18 78V86H26ZM82 78V86H74Z', 'f l t') + P('M56 32L58 25.5L64.5 25.5L59.3 21.6', 'l t') + C(50, 39, 2.6, 'r');

  // ---------- Mahjong-Paare: drei gestapelte Steine ----------
  let mahjong = E(50, 92, 36, 3.2, 'sh');
  const mStein = (x, y, c) => R(x + 4, y + 4, 34, 45, 5, 'd l') + R(x, y, 34, 45, 5, c);
  mahjong += mStein(14, 40, 'c l') + mStein(50, 40, 'c l') + mStein(31, 12, 'c l');
  mahjong += C(48, 34.5, 11, 'l') + C(48, 34.5, 5, 'r') + C(48, 20, 1.6, 'f') + C(48, 49, 1.6, 'f');
  mahjong += P('M25 63V80M31 63V80M37 63V80', 'l') + P('M23 71.5H39', 'l t') + C(61, 66, 4.6, 'f l t') + C(73, 66, 4.6, 'f l t') + C(61, 78, 4.6, 'f l t') + C(73, 78, 4.6, 'f l t');

  // ---------- Roulette: Kessel von oben ----------
  let roulette = E(50, 95, 34, 3, 'sh') + C(50, 50, 43, 'd l') + C(50, 50, 36, 'c l');
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, b = a + Math.PI / 8, p = (r, w) => (50 + r * Math.cos(w)).toFixed(1) + ' ' + (50 + r * Math.sin(w)).toFixed(1); roulette += P(`M${p(22, a)}L${p(36, a)}A36 36 0 0 1 ${p(36, b)}L${p(22, b)}A22 22 0 0 0 ${p(22, a)}Z`, i % 2 ? 'r' : 'k') + P(`M${p(22, a)}L${p(36, a)}`, 'l t'); }
  roulette += C(50, 50, 22, 'f l') + P('M50 34V66M34 50H66', 'l') + C(50, 50, 6, 'c l') + C(50, 32, 2.6, 'l') + C(50, 68, 2.6, 'l') + C(32, 50, 2.6, 'l') + C(68, 50, 2.6, 'l') + C(73, 33, 4, 'c l');

  // ---------- Säumerpfade: Berge, Weg und beladenes Maultier ----------
  let handel = C(50, 50, 44, 'd l') + C(70, 26, 7, 'f l') + P('M12 62L34 24L46 43L56 30L88 62Z', 'c l') + P('M34 24L27 36L33 40L38 35L41 35Z M56 30L50 37.500L57 42L63 37Z'.replace('.500', '.5'), 'hi') + P('M8 62H92A44 44 0 0 1 8 62Z', 'f l') + P('M28 88C40 80 74 82 66 72C60 66 78 65 84 62', 'l t');
  handel += P('M30 62C30 56 33 54 38 54H52L58 44L59 38L63 42L68 43L74 51L72 54L65 53L62 60V76H58L57 66H41L40 76H36L35 64L32 70L30 69Z', 'k') + R(37, 48, 14, 10, 2.5, 'g l') + P('M44 48V58', 'l t');

  // ---------- Tschau Sepp: Kartenfächer mit Eichel, letzte Karte fliegt ----------
  const KART = (x, y, r, s) => G(`translate(${x} ${y}) rotate(${r})`, R(-13, -19, 26, 38, 3, 'c l') + s);
  let tschau = E(50, 92, 30, 3.4, 'sh') + KART(33, 62, -20, R(-9, -15, 18, 30, 2, 'l t')) + KART(50, 57, 0, R(-9, -15, 18, 30, 2, 'l t')) + KART(68, 60, 18, R(-9, -15, 18, 30, 2, 'l t'));
  tschau += G('translate(50 30) rotate(12)', R(-15, -21, 30, 42, 3, 'd l') + P('M-7.5 1Q-7.5 11 0 15Q7.5 11 7.5 1Z', 'f l t') + P('M-9.5 1.500Q-9.500-8 0-8Q9.500-8 9.500 1.500Q0 4 -9.500 1.500Z'.replace(/500/g, '5'), 'g l t') + P('M0 -8V-13', 'l'));
  // ---------- Schwarzer Peter: Kater mit Zylinder ----------
  let peter = E(50, 92, 28, 3.4, 'sh') + P('M24 90Q18 60 30 50L28 30L41 41H59L72 30L70 50Q82 60 76 90Z', 'd l') + C(41, 56, 5.4, 'f l t') + C(60, 56, 5.4, 'f l t') + P('M41 52V60M60 52V60', 'k') + P('M47 65H54L50.5 69Z', 'r l t') + P('M50.5 69Q46 75 41 71M50.5 69Q55 75 60 71M31 64L18 61M31 68L18 70M70 64L83 61M70 68L83 70', 'l t') + G('rotate(-7 50 24)', P('M31 34H69', 'l') + P('M37 34V9H63V34Z', 'd l') + P('M37 27H63V34H37Z', 'r l t'));

  let schiffe = E(50, 90, 36, 3.6, 'sh') + P('M14 62H86L76 82Q50 88 24 82Z', 'd l') + P('M20 69H80', 'l t') + P('M36 62V48H64V62', 'f l t') + P('M43 48V30H54V48', 'r l') + P('M43 36H54', 'l t') + C(31, 74, 2.4, 'f l t') + C(43, 75.5, 2.4, 'f l t') + C(56, 75.5, 2.4, 'f l t') + C(68, 74, 2.4, 'f l t') + P('M54 24Q62 18 70 22T86 18', 'l t') + P('M10 90Q16 85 22 90T34 90T46 90T58 90T70 90T82 90T92 90', 'l');
  let kaese = E(50, 90, 32, 3.4, 'sh') + R(20, 18, 60, 60, 3, 'd l') + R(22, 48, 28, 28, 2, 'f l') + C(31, 58, 4, 'kf') + C(42, 66, 5, 'kf') + C(32, 70, 2.4, 'kf') + P('M50 20V76M22 48H78', 'l t') + P('M50 48H80', 'l') + [20, 50, 80].map(x => [18, 48, 78].map(y => C(x, y, 4.4, 'r l t')).join('')).join('');
  let wort = E(50, 93, 26, 3, 'sh') + P('M50 8C28 8 18 24 20 38C22 52 38 60 43 70H57C62 60 78 52 80 38C82 24 72 8 50 8Z', 'd l') + P('M50 8C40 18 40 46 47 70H53C60 46 60 18 50 8Z', 'r l t') + P('M20 40Q50 52 80 40', 'l t') + P('M43 70L45 78M57 70L55 78', 'l t') + R(42, 78, 16, 11, 2, 'f l') + P('M46.5 87L50 80L53.5 87M47.8 84.6H52.2', 'k');
  let gitter = E(50, 92, 32, 3.2, 'sh') + R(18, 14, 64, 72, 4, 'd l') + P('M27 26L73 72', 'l').replace('class="l"', 'class="l" style="stroke-width:13;stroke-opacity:.4"') + [[27, 26, 'A'], [50, 26, 'K'], [73, 26, 'E'], [27, 49, 'S'], [50, 49, 'B'], [73, 49, 'M'], [27, 72, 'O'], [50, 72, 'R'], [73, 72, 'C']].map(([x, y, b]) => `<text x="${x}" y="${y + 5.5}" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-weight="700" font-size="16" fill="#f0d68c">${b}</text>`).join('');
  let quiz = E(50, 93, 26, 3, 'sh') + P('M50 8Q66 16 82 14V46Q82 74 50 90Q18 74 18 46V14Q34 16 50 8Z', 'r l') + P('M50 14Q64 20 77 19V46Q77 69 50 84Q23 69 23 46V19Q36 20 50 14Z', 'l t') + P('M43 26H57V39H70V53H57V66H43V53H30V39H43Z', 'c l t');
  let malen = E(50, 92, 32, 3.2, 'sh') + R(14, 18, 58, 62, 3, 'c l') + P('M24 64V46L38 34L52 46V64Z', 'k') + P('M34 64V54H42V64', 'k') + C(60, 31, 5, 'f l t') + P('M20 70H66', 'k') + G('rotate(38 74 52)', P('M68 20H80V68L74 82L68 68Z', 'f l') + P('M68 28H80', 'l') + P('M68 68H80', 'l t') + P('M72 77H76L74 82Z', 'kf'));
  let billard = E(50, 90, 38, 3.4, 'sh') + R(10, 24, 80, 52, 6, 'd l') + R(17, 31, 66, 38, 2, 'g l t') + [[17, 31], [50, 30], [83, 31], [17, 69], [50, 70], [83, 69]].map(([x, y]) => C(x, y, 4, 'kf l t')).join('') + C(62, 50, 6, 'r l t') + C(74, 44, 6, 'f l t') + C(74, 57, 6, 'kf l t') + C(38, 50, 6, 'c l t') + P('M6 58L30 51.5', 'l');
  let burg = E(50, 90, 36, 3.6, 'sh') + P('M22 86V38H16V24H24V30H31V24H39V30H46V24H54V30H61V24H69V30H76V24H84V38H78V86Z', 'd l') + P('M22 44H78', 'l t') + P('M40 86V66Q50 54 60 66V86Z', 'kf l t') + P('M50 24V8', 'l') + P('M50 8L68 13L50 19Z', 'r l t') + R(29, 50, 6, 9, 2, 'f l t') + R(65, 50, 6, 9, 2, 'f l t');
  let detektiv = E(50, 91, 32, 3.2, 'sh') + G('rotate(-45 42 42)', R(38.5, 64, 7, 28, 3, 'd l')) + C(42, 42, 26, 'f l') + C(42, 42, 20, 'c l t') + P('M42 30C35 30 32 35 32 41V47M42 36C38 36 37 39 37 43V51M42 42V54M42 30C49 30 52 35 52 41V47M42 36C46 36 47 39 47 43V51', 'k');
  let burgenbau = E(50, 92, 34, 3.2, 'sh') + P('M50 10L85 30V68L50 88L15 68V30Z', 'd l') + P('M50 10L85 30V68L50 49Z', 'g l t') + P('M15 68L50 49L85 68L50 88Z', 'f l t') + P('M26 46V28H31V33H36V28H41V46Z', 'c l t') + P('M58 42L64 28L70 42Z', 'g l t') + P('M50 72V52', 'l') + P('M50 52L66 57L50 63Z', 'r l t');
  let kugelbahn = R(14, 12, 72, 76, 4, 'd l') + P('M22 32L52 42', 'l') + P('M80 46L46 60', 'l') + P('M22 62L40 74', 'l') + C(29, 27, 6, 'r l t') + P('M58 82L56 70H76L74 82Z', 'f l t') + poly(star(66, 27, 7, 3, 5), 'f l t');
  // optisch kleinere Embleme etwas grösser, damit alle gleich gewichtet sind
  const big = (s, k, cx, cy) => `<g transform="translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})">${s}</g>`;
  return {
    schach: big(schach, 1.1, 50, 56), muehle, dame: big(dame, 1.13, 46, 52), backgammon: bg, eile, halma, carrom,
    wuerfel: big(wuerfel, 1.14, 52, 54), paare, puzzle, jass, poker, vier, reversi, go, kalaha, tafl, domino, leiter, solitaer, patience, raetsel, mahjong, roulette, schiffe, kaese, wort, gitter, quiz, malen, billard, burg, detektiv, burgenbau, kugelbahn, handel, tschau, peter
  };
})();
