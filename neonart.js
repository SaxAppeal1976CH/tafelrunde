// Symbole der Zukunft-Spiele: Leuchtlinien, viewBox 0 0 100 100.
// Klassen: nl = Leuchtlinie (Verlauf Türkis→Violett), nm = Linie Magenta, nf = Fläche Türkis, nf2 = Fläche Magenta, nf3 = Gelb, nf4 = Grün, nt = Schrift
window.NEONART = (() => {
  const q = (x, y, c = 'nl', s = 15) => `<rect class="${c}" x="${x}" y="${y}" width="${s}" height="${s}" rx="3"/>`;
  const t = (x, y, s, z, c = 'nt') => `<text class="${c}" x="${x}" y="${y}" font-size="${s}" text-anchor="middle">${z}</text>`;
  const A = {};
  A.bloecke = [q(12, 72), q(29, 72), q(46, 72), q(80, 72), q(12, 55), q(29, 55, 'nf'), q(80, 55), q(63, 72, 'nf')].join('') +
    [q(37, 12, 'nf2'), q(54, 12, 'nf2'), q(71, 12, 'nf2'), q(54, 29, 'nf2')].join('') +
    '<path class="nm" d="M61.5 50v6M61.5 60v4" stroke-dasharray="2 3"/>';
  A.lichtstrahl = '<rect class="nf" x="6" y="64" width="12" height="12" rx="2"/><path class="nm glow" d="M18 70H50V26H84"/>' +
    '<path class="nl" d="M41 79 59 61M41 17 59 35"/><circle class="nl" cx="88" cy="26" r="7"/><circle class="nf3" cx="88" cy="26" r="3"/>';
  A.leitungen = '<path class="nl" d="M10 28H38V68H66V40H90" stroke-width="9" opacity=".35"/><path class="nl" d="M10 28H38V68H66V40H90"/>' +
    '<circle class="nf" cx="10" cy="28" r="6"/><circle class="nf2" cx="90" cy="40" r="6"/><circle class="nl" cx="38" cy="28" r="4"/><circle class="nl" cx="66" cy="68" r="4"/>';
  A.farbflut = (() => {
    const F = ['nf', 'nf', 'nf', 'nf2', 'nf', 'nf', 'nf3', 'nf4', 'nf', 'nf2', 'nf4', 'nf3', 'nf3', 'nf4', 'nf2', 'nf'];
    return F.map((c, i) => q(12 + (i % 4) * 19.5, 12 + Math.floor(i / 4) * 19.5, c, 17)).join('') + '<path class="nl" d="M10 10H50V30H30V50H10Z" stroke-width="2.5"/>';
  })();
  A.minen = (() => {
    let s = '';
    for (let i = 0; i < 9; i++) s += `<rect class="nl t" x="${10 + (i % 3) * 27}" y="${10 + Math.floor(i / 3) * 27}" width="24" height="24" rx="3"/>`;
    s += t(22, 30, 16, '1') + t(49, 30, 16, '2', 'nt m') + t(22, 57, 16, '1');
    s += '<path class="nm" d="M74 15v14"/><path class="nf2" d="M74 15 84 19 74 23Z"/>';
    s += '<circle class="nf" cx="76" cy="76" r="7"/><path class="nl" d="M76 64v24M64 76h24M68 68l16 16M84 68 68 84" stroke-width="2"/>';
    return s;
  })();
  A.zahlen = q(12, 12, 'nl', 36) + q(52, 12, 'nf', 36) + q(12, 52, 'nf2', 36) + q(52, 52, 'nl', 36) +
    t(30, 38, 20, '2') + t(70, 38, 20, '4', 'nt d') + t(30, 78, 20, '8', 'nt d') + t(70, 78, 18, '16');
  A.sudoku = '<rect class="nl" x="10" y="10" width="80" height="80" rx="4"/><path class="nl" d="M36.7 10V90M63.3 10V90M10 36.7H90M10 63.3H90"/>' +
    '<path class="nl t" d="M19 10V90M28 10V90M46 10V90M55 10V90M72 10V90M81 10V90M10 19H90M10 28H90M10 46H90M10 55H90M10 72H90M10 81H90" opacity=".35"/>' +
    t(23.3, 31, 15, '5') + t(50, 58, 15, '7', 'nt m') + t(76.7, 84, 15, '3') + t(76.7, 31, 15, '9', 'nt m');
  A.bildraetsel = (() => {
    const H = ['01010', '11111', '11111', '01110', '00100'];
    let s = '';
    H.forEach((r, y) => [...r].forEach((v, x) => { s += `<rect class="${v === '1' ? 'nf2' : 'nl t'}" x="${30 + x * 13}" y="${30 + y * 13}" width="11" height="11" rx="2"/>`; }));
    s += t(36, 22, 9, '2') + t(49, 22, 9, '4') + t(62, 22, 9, '4') + t(75, 22, 9, '4') + t(88, 22, 9, '2');
    s += t(18, 39, 9, '1 1') + t(18, 52, 9, '5') + t(18, 65, 9, '5') + t(18, 78, 9, '3') + t(18, 91, 9, '1');
    return s;
  })();
  A.schalter = (() => {
    const an = [1, 0, 1, 0, 1, 1, 0, 1, 0];
    return an.map((v, i) => `<circle class="${v ? 'nf3 glow' : 'nl t'}" cx="${22 + (i % 3) * 28}" cy="${22 + Math.floor(i / 3) * 28}" r="10"/>`).join('');
  })();
  A.tictac = '<path class="nl" d="M38 8V92M62 8V92M8 38H92M8 62H92"/>' +
    '<path class="nm" d="M15 15 31 31M31 15 15 31M69 69 85 85M85 69 69 85"/><circle class="nl" cx="50" cy="50" r="8"/><circle class="nl" cx="77" cy="23" r="8"/>' +
    '<path class="nl t" d="M44 41V59M56 41V59M41 44H59M41 56H59" opacity=".5"/>';
  A.aufgaben = '<path class="nl" d="M30 86h40M34 78h32l-4-10H38zM38 68l-4-26h32l-4 26M30 42h40M50 14v14M43 21h14"/><path class="nl" d="M38 42c0-8 24-8 24 0"/>' +
    t(80, 34, 15, '#2', 'nt m');
  A.farbfolge = '<rect class="nf" x="14" y="14" width="32" height="32" rx="9"/><rect class="nl" x="54" y="14" width="32" height="32" rx="9"/>' +
    '<rect class="nl" x="14" y="54" width="32" height="32" rx="9"/><rect class="nf2" x="54" y="54" width="32" height="32" rx="9"/>' +
    t(30, 36, 14, '1', 'nt d') + t(70, 76, 14, '2', 'nt d') + t(70, 36, 14, '3');
  A.planeten = '<circle class="nl" cx="50" cy="50" r="17"/><path class="nl t" d="M35 43C44 47 56 47 65 43M34 55C44 59 56 59 66 55" opacity=".6"/><path class="nl" d="M30 58C18 66 22 72 38 68 56 63 80 46 78 38 77 34 71 35 67 37"/>' +
    '<path class="nm glow" d="M16 84C8 48 30 14 58 18 72 20 80 22 85 17" stroke-dasharray="1 5.5"/><circle class="nf2" cx="16" cy="86" r="6"/><circle class="nf" cx="87" cy="15" r="6"/>';
  A.roboter = '<path class="nl" d="M50 24V14"/><circle class="nf2 glow" cx="50" cy="10" r="5"/><rect class="nl" x="26" y="24" width="48" height="34" rx="13"/><path class="nl t" d="M20 36v10M80 36v10"/>' +
    '<circle class="nf glow" cx="40" cy="40" r="5"/><circle class="nf glow" cx="60" cy="40" r="5"/><path class="nm" d="M43 50c4 3 10 3 14 0"/>' +
    '<rect class="nf" x="8" y="70" width="24" height="22" rx="7"/><rect class="nl" x="38" y="70" width="24" height="22" rx="7"/><rect class="nf2" x="68" y="70" width="24" height="22" rx="7"/><path class="nl" d="M50 87V76M45.5 80 50 75.5l4.5 4.5"/>';
  return A;
})();
// Verläufe für die Symbole (einmal pro Seite)
(function () {
  if (document.getElementById('nG')) return;
  const d = document.createElement('div');
  d.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<linearGradient id="nG" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="100"><stop offset="0" stop-color="#5ff2ff"/><stop offset=".55" stop-color="#7d8bff"/><stop offset="1" stop-color="#c86bff"/></linearGradient>' +
    '</defs></svg>';
  (document.body || document.documentElement).appendChild(d.firstChild);
})();
