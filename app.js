// Tafelrunde – Startoberfläche des Spieletischs
// Testschalter in der Adresse: ?t=3.2 (Zeit einfrieren)  ?state=menu|closed  ?detail=0..11  ?rot=0|90|180|270  ?face=0
{
'use strict';
const Q = new URLSearchParams(location.search);
const $ = s => document.querySelector(s);
const root = document.documentElement;
const ui = $('#ui'), box = $('#box'), rim = $('.rim'), grid = $('#grid'), fit = $('#fit');
const wood = $('#wood'), fx = $('#fx'), lamp = $('#lamp'), table = $('#table');
const doorL = $('#doorL'), doorR = $('#doorR'), glow = $('#glow'), plate = $('#plate'), plate2 = $('#plate2'), hint = $('#hint'), hint2 = $('#hint2');
const btnClose = $('#btnClose'), btnSound = $('#btnSound'), btnExit = $('#btnExit'), btnModus = $('#btnModus'), btnZukunft = $('#btnZukunft'), btnWahl = $('#btnWahl'), btnRang = $('#btnRang'), edges = $('#edges');
const TS = window.TafelSeite || {solo: false, seite: 0, setzen() {}};
const detail = $('#detail'), card = $('#card'), toast = $('#toast');
const shim = document.getElementById('gShim'), lGold = document.getElementById('lGold'), lac = document.getElementById('gLac'), beam = $('#beam');
const lids = [...document.querySelectorAll('.lid')], faces = [...document.querySelectorAll('.face')];
const spill = $('#spill'), orbsh = $('#orbsh'), orbC = $('#orb'), rays = $('#rays'), fxo = $('#fxo');

const CATS = {
  klassiker: {n: 'Klassiker', g: 'gSapphire'},
  geschick: {n: 'Geschick', g: 'gEmerald'},
  familie: {n: 'Familie', g: 'gAmber'},
  karten: {n: 'Karten', g: 'gRuby'}
};
const GAMES = [
  {id: 'schach', n: 'Schach', c: 'klassiker', p: '2', m: '20–60', d: 'Das königliche Spiel. Die Figuren stehen dort, wo ihr sitzt – mit Zugvorschlägen und Schachuhr.'},
  {id: 'muehle', n: 'Mühle', c: 'klassiker', p: '2', m: '10–20', d: 'Drei Steine in einer Reihe, und dem Gegner fällt einer vom Brett.'},
  {id: 'eile', n: 'Eile mit Weile', c: 'klassiker', p: '2–4', m: '30–45', d: 'Der Schweizer Klassiker. Wer auf dem Bänkli sitzt, ist sicher – bis jemand vorbeizieht.'},
  {id: 'wuerfel', n: 'Fünf Würfel', c: 'familie', p: '1–6', m: '20–30', d: 'Fünf Würfel, drei Würfe pro Zug: Gute Würfel antippen und behalten. 13 Zeilen füllen – von Dreierpasch bis Strasse, Full House und fünf Gleichen.'},
  {id: 'dame', n: 'Dame', c: 'klassiker', p: '2', m: '15–30', d: 'Schräg ziehen, überspringen und auf der letzten Reihe zur Dame krönen.'},
  {id: 'backgammon', n: 'Backgammon', c: 'klassiker', p: '2', m: '15–30', d: 'Würfeln, ziehen und alle fünfzehn Steine nach Hause bringen.'},
  {id: 'halma', n: 'Halma', c: 'klassiker', p: '2–6', m: '20–40', d: 'Über den ganzen Stern hüpfen und das gegenüberliegende Dreieck besetzen.'},
  {id: 'carrom', n: 'Carrom', c: 'geschick', p: '2–4', m: '15–30', d: 'Den Schussstein mit dem Finger schnippen und die Steine in die Ecken versenken.'},
  {id: 'paare', n: 'Paare finden', c: 'familie', p: '1–4', m: '5–15', d: 'Karten aufdecken und gleiche Paare finden – Tiere, Natur oder Reise, zu mehrt oder gegen den Computer.'},
  {id: 'puzzle', n: 'Puzzle', c: 'familie', p: '1–4', m: '10–60', d: 'Ein eigenes Foto wird zum Puzzle. Alle puzzeln gleichzeitig mit.'},
  {id: 'vier', n: 'Vier in einer Reihe', c: 'klassiker', p: '2', m: '5–15', d: 'Steine oben in den Rahmen werfen – wer zuerst vier in einer Linie hat, waagrecht, senkrecht oder schräg, gewinnt.'},
  {id: 'reversi', n: 'Reversi', c: 'klassiker', p: '2', m: '15–30', d: 'Gegnerische Steine zwischen zwei eigene nehmen – dann wenden sie sich und wechseln die Farbe. Am Schluss zählt, wer mehr hat.'},
  {id: 'go', n: 'Go', c: 'klassiker', p: '2', m: '20–60', d: 'Steine auf die Kreuzungen setzen, Gebiet umschliessen und Gruppen ohne Freiheit schlagen – auf 9 × 9, 13 × 13 oder 19 × 19.'},
  {id: 'kalaha', n: 'Kalaha', c: 'klassiker', p: '2', m: '10–20', d: 'Steine aus einer Mulde einzeln weiterlegen, Zusatzzüge holen und gegnerische Steine fangen – wer mehr im Schatz hat, gewinnt.'},
  {id: 'tafl', n: 'Wikinger-Schach', c: 'klassiker', p: '2', m: '15–40', d: 'Der König flieht in eine Ecke, die Angreifer wollen ihn umzingeln – altes Strategiespiel aus dem Norden.'},
  {id: 'domino', n: 'Domino', c: 'familie', p: '2–4', m: '15–30', d: 'Steine mit gleicher Augenzahl aneinanderlegen – wer zuerst alle los ist, sammelt die Augen der anderen.'},
  {id: 'leiter', n: 'Leiterspiel', c: 'familie', p: '2–6', m: '10–20', d: 'Würfeln und vorwärts ziehen: Leitern bringen dich hinauf, Rutschen hinunter. Wer zuerst oben im Ziel ist, gewinnt.'},
  {id: 'handel', n: 'Säumerpfade', c: 'klassiker', p: '2–5', m: '20–40', d: 'Eigenes Handelsspiel: Käse, Salz, Wein und Seide mit dem Maultier über die Alpenpässe tragen, billig kaufen, teuer verkaufen. Auch gegen den Computer.'},
  {id: 'roulette', n: 'Roulette', c: 'klassiker', p: '1–6', m: '10–20', d: 'Kessel, Kugel und grünes Tuch – nur mit Spielgeld. Jeder startet mit 1000 Talern. Wer hat nach zehn Drehungen am meisten?'},
  {id: 'mahjong', n: 'Mahjong-Paare', c: 'klassiker', p: '1–2', m: '5–25', d: 'Gestapelte Steine aus Bein und Jade: immer zwei gleiche, freie Steine wegnehmen, bis der Tisch leer ist. Sechs Bretter, allein auf Zeit oder zu zweit um die Wette.'},
  {id: 'raetsel', n: 'Rätselkiste', c: 'geschick', p: '1', m: '15–40', d: 'Eine verschlossene Holzkiste zum Drehen: Schieber, Zahnräder, Drehringe und ein Geheimfach. Öffne alle fünf Riegel und finde den Schatz – jede Kiste ist anders.'},
  {id: 'solitaer', n: 'Solitär', c: 'klassiker', p: '1', m: '5–20', d: 'Rundes Holzbrett mit Glaskugeln: überspringen, bis nur noch eine übrig ist – am besten im goldenen Loch in der Mitte.'},
  {id: 'patience', n: 'Patience', c: 'karten', p: '1', m: '5–15', d: 'Die klassische Patience: alle Karten nach Farbe von Ass bis König ablegen. Antippen genügt, Zurück und Tipp helfen.'},
  {id: 'poker', n: 'Poker', c: 'karten', p: '2–6', m: '15–60', d: 'Texas Hold’em nur mit Spielgeld: zwei eigene Karten, fünf in der Mitte. Gegen den Computer oder am Tisch – Karten gedrückt halten, und nur du siehst sie.'},
  {id: 'tschau', n: 'Tschau Sepp', c: 'karten', p: '2–5', m: '5–20', d: 'Gleiche Farbe oder gleiches Bild ablegen, mit Siebnern ärgern, beim Under eine Farbe wünschen – und bei der letzten Karte «Tschau!» rufen.'},
  {id: 'peter', n: 'Schwarzer Peter', c: 'karten', p: '2–6', m: '5–10', d: 'Paare ablegen und beim Nachbarn eine Karte ziehen. Wer am Schluss auf dem schwarzen Kater sitzen bleibt, hat verloren.'},
  {id: 'schiffe', n: 'Schiffe versenken', c: 'klassiker', p: '2', m: '10–20', d: 'Eigene Flotte auf dem See verstecken, die andere finden. Gegen den Computer oder zu zweit.'},
  {id: 'kaese', n: 'Käsekästchen', c: 'klassiker', p: '2–4', m: '5–15', d: 'Linie um Linie: Wer ein Kästchen schliesst, bekommt den Käse und darf nochmal.'},
  {id: 'wort', n: 'Wort retten', c: 'familie', p: '1–4', m: '5–15', d: 'Buchstaben raten, bevor der Ballon alle Seile verliert. Mit 332 Wörtern oder selbst ausgedachten.'},
  {id: 'gitter', n: 'Buchstaben\u00ADgitter', c: 'familie', p: '1–4', m: '3–10', d: 'Versteckte Wörter suchen und mit dem Finger markieren – allein auf Zeit oder zu zweit um die Wette.'},
  {id: 'quiz', n: 'Schweiz-Quiz', c: 'familie', p: '1–6', m: '5–15', d: 'Kennst du die Schweiz? 171 Fragen zu Land, Geschichte, Essen, Natur, Sport, Kultur und Mundart.'},
  {id: 'malen', n: 'Zeichnen und Raten', c: 'familie', p: '2–8', m: '10–30', d: 'Einer zeichnet, die anderen raten – gegen die Uhr. 220 Begriffe von leicht bis verzwickt.'},
  {id: 'billard', n: 'Billard', c: 'geschick', p: '1–2', m: '10–20', d: 'Acht-Ball auf grünem Tuch: Mit dem Finger zielen, Kraft wählen und stossen.'},
  {id: 'burg', n: 'Burg verteidigen', c: 'geschick', p: '1', m: '15–25', d: 'Türme an den Weg bauen, ausbauen und 20 Wellen von Räubern aufhalten. Drei Karten.'},
  {id: 'detektiv', n: 'Detektivfall', c: 'familie', p: '1', m: '10–20', d: 'Räume durchsuchen, Leute befragen, im Notizbuch kombinieren: Wer war es? Jeder Fall ist neu.'},
  {id: 'burgenbau', n: 'Burgenbau', c: 'klassiker', p: '2–4', m: '15–25', d: 'Gemeinsam eine Insel legen, Fahnen setzen und Burgen und Wälder schliessen.'},
  {id: 'kugelbahn', n: 'Kugelbahn', c: 'geschick', p: '1', m: '5–30', d: 'Bretter, Bogen und Federn an die Wand schieben, bis die Kugel ins Ziel rollt. 24 Bahnen.'},
  {id: 'jass', n: 'Jass', c: 'karten', p: '1–4', m: '30–60', d: 'Schieber zu viert in zwei Teams oder Differenzler jeder für sich. Mit Schweizer oder französischen Karten, Weis und Stöck.'}
];

// ---------- Hilfen ----------
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eOut = k => 1 - (1 - k) ** 3;
const eIO = k => k < .5 ? 4 * k ** 3 : 1 - ((2 - 2 * k) ** 3) / 2;
const eBack = k => { const c = 1.45, x = k - 1; return 1 + (c + 1) * x ** 3 + c * x * x; };
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const fx2 = v => v.toFixed(2);

// ---------- Zeitachse (Sekunden) ----------
const END = 7.4, CLOSED = 3.4, IDLE_MS = 5 * 60 * 1000, ORB_K = .62;
const S = {t: 0, clock: 0, mode: 'intro', speed: 1, frozen: false, ang: 0, rot: 0, det: -1, sound: true,
  act: performance.now(), L: null, dirty: true, instant: false, table: true, lidKey: '', backSide: null, solo: TS.solo};
try { S.sound = localStorage.getItem('tafelrunde.ton') !== '0'; } catch (e) { /* ohne Speicher */ }

// ---------- Holz und Samt (einmal beim Start berechnet) ----------
function vnoise(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const perm = new Uint8Array(512), val = new Float32Array(256);
  for (let i = 0; i < 256; i++) { perm[i] = i; val[i] = r(); }
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
  for (let i = 0; i < 256; i++) perm[i + 256] = perm[i];
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
    const u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf);
    const a = val[perm[X + perm[Y]]], b = val[perm[X + 1 + perm[Y]]], c = val[perm[X + perm[Y + 1]]], d = val[perm[X + 1 + perm[Y + 1]]];
    return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
  };
}
// Furnier: Grundton, weiche Farbwolken, breite ruhige Bänder, hunderte feine Fasern (1 px, wenig Deckkraft), Poren.
// Alle Linien folgen demselben weichen Verlauf, darum laufen sie parallel wie echte Maserung.
function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function woodTex(w, h, o) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), r = rng(o.seed), nz = vnoise(o.seed + 3), nz2 = vnoise(o.seed + 17);
  g.fillStyle = o.base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) {
    const x = r() * w, y = r() * h, rad = (.3 + r() * .5) * Math.max(w, h), col = r() < .55 ? o.dark : o.light;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${col},${(.06 + r() * .08).toFixed(3)})`); gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }
  // Verlauf jeder Faser: grosse Welle + örtlich wechselnde Biegung, damit nichts parallel-gleichförmig wirkt
  const D = (x, y0) => (nz(x / w * o.fx, y0 / h * o.fy) - .5) * o.amp * h +
    (nz2(x / w * o.fx * 2.1, y0 / h * o.fy * 4.5) - .5) * o.amp * .8 * h +
    Math.sin(x / w * 6.283 * o.wv + y0 / h * 7.1) * o.amp2 * h;
  const line = (y0, lw, col, a, step) => {
    g.beginPath();
    for (let x = -12; x <= w + 12; x += step) { const y = y0 + D(x, y0); if (x < 0) g.moveTo(x, y); else g.lineTo(x, y); }
    g.lineWidth = lw; g.strokeStyle = `rgba(${col},${a.toFixed(3)})`; g.stroke();
  };
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < o.bands; i++) line(r() * h * 1.3 - h * .15, h * (.006 + r() * .028), r() < .6 ? o.dark : o.light, .04 + r() * .1, 10);
  // Kathedralen-Maserung (für den Deckel): ineinander liegende Bögen, die sich zur Fuge hin öffnen.
  // Rechts gespiegelt ergibt das ein Buchmuster, das das Medaillon einrahmt.
  if (o.cath) {
    const cy = h * o.cath, nz3 = vnoise(o.seed + 41);
    let tip = w * .52, hh = h * .05;
    for (let k = 0; k < 16; k++) {
      // unregelmässige Abstände, breite weiche Spätholz-Bänder statt feiner Striche
      tip -= w * (.022 + r() * .03); hh += h * (.016 + r() * .022);
      for (const [off, col, a, lw] of [[0, o.dark, .06 + r() * .07, 3 + r() * 6], [5 + r() * 5, o.light, .03 + r() * .04, 2 + r() * 2]]) {
        g.beginPath();
        let first = true;
        for (let y = cy - hh * 4; y <= cy + hh * 4; y += 4) {
          const x = tip + off + ((y - cy) / hh) ** 2 * w * .055 + (nz3(y / h * 4, k * .7) - .5) * w * .03;
          if (x > w + 8) { first = true; continue; }
          if (first) { g.moveTo(x, y); first = false; } else g.lineTo(x, y);
        }
        g.lineWidth = lw; g.strokeStyle = `rgba(${col},${a.toFixed(3)})`; g.stroke();
      }
    }
  }
  const nf = Math.round(h * o.fib);
  for (let i = 0; i < nf; i++) line(r() * h * 1.3 - h * .15, .5 + r() * 1.1, r() < .62 ? o.dark : o.light, .05 + r() * .08, 6);
  for (let b = 0; b < 3; b++) {
    g.beginPath();
    const np = Math.round(w * h * o.pores / 3);
    for (let i = 0; i < np; i++) {
      const x = r() * w, y0 = r() * h, len = 3 + r() * 10, y = y0 + D(x, y0);
      g.moveTo(x, y); g.lineTo(x + len, y + D(x + len, y0) - D(x, y0));
    }
    g.lineWidth = .9 + b * .3; g.strokeStyle = `rgba(${o.dark},${(.1 + b * .07).toFixed(2)})`; g.stroke();
  }
  return c;
}
function buildTextures() {
  const caseC = woodTex(1024, 640, {seed: 11, base: '#62341a', dark: '28,11,4', light: '186,114,62', fx: 1.4, fy: 3, amp: .07, amp2: .02, wv: 1.1, bands: 34, fib: 1.3, pores: .0016});
  const doorC = woodTex(760, 860, {seed: 23, base: '#6b391c', dark: '30,12,4', light: '198,126,70', fx: 1.2, fy: 2.6, amp: .09, amp2: .025, wv: .9, bands: 40, fib: 1.3, pores: .0016, cath: .43});
  const mir = document.createElement('canvas'); mir.width = doorC.width; mir.height = doorC.height;
  const mg = mir.getContext('2d'); mg.translate(mir.width, 0); mg.scale(-1, 1); mg.drawImage(doorC, 0, 0);
  const tileC = woodTex(640, 640, {seed: 5, base: '#33200f', dark: '10,5,2', light: '120,78,42', fx: 1.3, fy: 2.8, amp: .06, amp2: .02, wv: 1, bands: 24, fib: 1.25, pores: .0014});
  const v = document.createElement('canvas'); v.width = v.height = 128;
  const vg = v.getContext('2d'), id = vg.createImageData(128, 128);
  for (let i = 0; i < id.data.length; i += 4) {
    const q = rnd(i * .37 + 1), lum = q > .5 ? 255 : 0;
    id.data[i] = id.data[i + 1] = id.data[i + 2] = lum; id.data[i + 3] = Math.abs(q - .5) * 2 * 30;
  }
  vg.putImageData(id, 0, 0);
  root.style.setProperty('--wCase', `url(${caseC.toDataURL('image/jpeg', .9)})`);
  root.style.setProperty('--wDoor', `url(${doorC.toDataURL('image/jpeg', .9)})`);
  root.style.setProperty('--wDoorM', `url(${mir.toDataURL('image/jpeg', .9)})`);
  root.style.setProperty('--wTile', `url(${tileC.toDataURL('image/jpeg', .9)})`);
  root.style.setProperty('--vel', `url(${v.toDataURL('image/png')})`);
}
let tableKey = '';
function buildTable() {
  const W = innerWidth, H = innerHeight, key = W + 'x' + H;
  if (key === tableKey) return;
  tableKey = key;
  const c = woodTex(W, H, {seed: 3, base: '#2a170b', dark: '8,4,2', light: '120,76,40', fx: 1.2, fy: 3.5, amp: .05, amp2: .014, wv: 1.3, bands: 46, fib: 1.15, pores: .0012});
  wood.width = W; wood.height = H;
  wood.getContext('2d').drawImage(c, 0, 0);
}

// ---------- Deckel-Zeichnung ----------
function lidSVG(iw, ih) {
  const m = Math.min(iw, ih), cx = iw / 2, cy = S.duo ? ih / 2 : ih / 2 - m * .075;
  const i1 = m * .05, i2 = m * .072, R = m * .2, c = m * .11, f = v => v.toFixed(1);
  let s = `<svg viewBox="0 0 ${f(iw)} ${f(ih)}" preserveAspectRatio="none" aria-hidden="true">`;
  s += `<rect class="ll" pathLength="1" x="${f(i1)}" y="${f(i1)}" width="${f(iw - 2 * i1)}" height="${f(ih - 2 * i1)}" rx="${f(m * .012)}" style="stroke-width:${f(m * .0065)}"/>`;
  s += `<rect class="lnk" pathLength="1" x="${f(i1 + m * .006)}" y="${f(i1 + m * .006)}" width="${f(iw - 2 * i1 - m * .012)}" height="${f(ih - 2 * i1 - m * .012)}" rx="${f(m * .01)}" style="stroke-width:${f(m * .003)}"/>`;
  s += `<rect class="ll" pathLength="1" x="${f(i2)}" y="${f(i2)}" width="${f(iw - 2 * i2)}" height="${f(ih - 2 * i2)}" rx="${f(m * .008)}" style="stroke-width:${f(m * .0028)}"/>`;
  const corner = `<path class="ll" pathLength="1" d="M${f(i2 + c)} ${f(i2)} A${f(c)} ${f(c)} 0 0 1 ${f(i2)} ${f(i2 + c)}" style="stroke-width:${f(m * .0032)}"/>` +
    `<path class="ll" pathLength="1" d="M${f(i2 + c * .62)} ${f(i2)} A${f(c * .62)} ${f(c * .62)} 0 0 1 ${f(i2)} ${f(i2 + c * .62)}" style="stroke-width:${f(m * .0022)}"/>` +
    `<path class="lf" d="M${f(i2 + c * .36)} ${f(i2 + c * .2)}L${f(i2 + c * .52)} ${f(i2 + c * .36)}L${f(i2 + c * .36)} ${f(i2 + c * .52)}L${f(i2 + c * .2)} ${f(i2 + c * .36)}Z"/>`;
  s += corner + `<g transform="translate(${f(iw)} 0) scale(-1 1)">${corner}</g><g transform="translate(0 ${f(ih)}) scale(1 -1)">${corner}</g><g transform="translate(${f(iw)} ${f(ih)}) scale(-1 -1)">${corner}</g>`;
  // Medaillon: runder Tisch mit acht Plätzen
  s += `<circle class="lnk" pathLength="1" cx="${f(cx)}" cy="${f(cy + m * .004)}" r="${f(R * 1.06)}" style="stroke-width:${f(m * .004)}"/>`;
  s += `<circle class="ll" pathLength="1" cx="${f(cx)}" cy="${f(cy)}" r="${f(R)}" style="stroke-width:${f(m * .008)}"/>`;
  s += `<circle class="ll" pathLength="1" cx="${f(cx)}" cy="${f(cy)}" r="${f(R * .84)}" style="stroke-width:${f(m * .003)}"/>`;
  for (let k = 0; k < 8; k++) {
    const a = (k * 45 + 22.5) * Math.PI / 180;
    s += `<circle class="lf" cx="${f(cx + Math.cos(a) * R * .92)}" cy="${f(cy + Math.sin(a) * R * .92)}" r="${f(R * .042)}"/>`;
  }
  // Stern aus 8 Strahlen = Fassung der Glaskugel: nur die Spitzen ragen unter der Kugel hervor
  const Ro = R * ORB_K;
  const pt = i => { const a = -Math.PI / 2 + i * Math.PI / 8, r = i % 2 ? R * .48 : R * .84; return f(cx + Math.cos(a) * r) + ' ' + f(cy + Math.sin(a) * r); };
  let rays = '';
  for (let k = 0; k < 8; k++) {
    const i = 2 * k, sw = f(m * .0042);
    rays += `<path class="lf lsf" d="M${pt(i + 15)}L${pt(i)}L${pt(i + 1)}Z"/>` +
      `<path class="ll lst" pathLength="1" d="M${pt(i + 1)}L${pt(i)}" style="stroke-width:${sw}"/>` +
      `<path class="ll" pathLength="1" d="M${pt(i + 15)}L${pt(i)}" style="stroke-width:${sw}"/>`;
  }
  s += `<g class="star" style="transform-origin:${f(cx)}px ${f(cy)}px">` + rays + '</g>';
  // Mulde, in der die Kugel liegt, mit Messing-Fassung
  s += `<circle class="lso" cx="${f(cx)}" cy="${f(cy)}" r="${f(Ro * 1.02)}" fill="url(#gSock)"/>`;
  s += `<circle class="lsg" cx="${f(cx)}" cy="${f(cy)}" r="${f(Ro)}" fill="url(#gFlash)"/>`;
  s += `<circle class="ll" pathLength="1" cx="${f(cx)}" cy="${f(cy)}" r="${f(Ro * 1.06)}" style="stroke-width:${f(m * .007)}"/>`;
  s += `<circle class="lnk" pathLength="1" cx="${f(cx)}" cy="${f(cy)}" r="${f(Ro * 1.1)}" style="stroke-width:${f(m * .0025)}"/>`;
  // Schrift
  const ty = cy + R + m * .15, fs = m * .084;
  const t0 = s.length;
  s += `<text class="ttl tsh" x="${f(cx)}" y="${f(ty + m * .005)}" font-size="${f(fs)}" letter-spacing="${f(fs * .1)}">TAFELRUNDE</text>`;
  s += `<text class="ttl" x="${f(cx)}" y="${f(ty)}" font-size="${f(fs)}" letter-spacing="${f(fs * .1)}" fill="url(#gShim)">TAFELRUNDE</text>`;
  s += `<text class="sub" x="${f(cx)}" y="${f(ty + m * .068)}" font-size="${f(m * .027)}" letter-spacing="${f(m * .011)}">SPIELESAMMLUNG</text>`;
  // Zwei Spieler an den Enden: dieselbe Schrift gedreht für das Gegenüber
  if (S.duo) s += `<g transform="rotate(180 ${f(cx)} ${f(cy)})">` + s.slice(t0) + '</g>';
  // Lichtbahnen: beim Erwachen der Seele fliesst Licht durch die Messing-Intarsien,
  // je eine Hälfte links und rechts herum, von oben nach unten
  const half = (d, cls, w) => `<path class="lgn ${cls}" pathLength="1" d="${d}" style="stroke-width:${f(w * 1.3)}"/><path class="lgh ${cls}" pathLength="1" d="${d}" style="stroke-width:${f(w * 3)}"/><path class="lgc ${cls}" pathLength="1" d="${d}" style="stroke-width:${f(w * 2.8)}"/>`;
  const ring = (r, w) => half(`M${f(cx)} ${f(cy - r)}A${f(r)} ${f(r)} 0 0 0 ${f(cx)} ${f(cy + r)}`, 'gr1', w) + half(`M${f(cx)} ${f(cy - r)}A${f(r)} ${f(r)} 0 0 1 ${f(cx)} ${f(cy + r)}`, 'gr1', w);
  const frame = (i, w) => half(`M${f(iw / 2)} ${f(i)}H${f(i)}V${f(ih - i)}H${f(iw / 2)}`, 'gr2', w) + half(`M${f(iw / 2)} ${f(i)}H${f(iw - i)}V${f(ih - i)}H${f(iw / 2)}`, 'gr2', w);
  s += '<g class="lgg">' + ring(R, m * .008) + ring(R * .84, m * .004) + ring(Ro * 1.06, m * .006) + frame(i1, m * .0065) + frame(i2, m * .004) + '</g>';
  // Lackglanz über den ganzen Deckel + Blitz beim Aufschliessen
  s += `<rect x="0" y="0" width="${f(iw)}" height="${f(ih)}" fill="url(#gLac)"/>`;
  s += `<circle class="kfl" cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 1.7)}" fill="url(#gFlash)"/>`;
  // pulsierender Messingring: «hier berühren», von allen Tischseiten verständlich
  s += `<circle class="pr" cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 1.08)}" style="transform-origin:${f(cx)}px ${f(cy)}px;stroke-width:${f(m * .006)}"/>`;
  return s + '</svg>';
}

// ---------- Beschläge ----------
const cornerSVG = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M0 14Q0 0 14 0H100V30H43Q31 30 31 42V100H0Z" fill="url(#gBrass)"/>' +
  '<path d="M1 14Q1 1 14 1H99" fill="none" stroke="rgba(255,248,220,.75)" stroke-width="2"/>' +
  [[15, 15], [72, 15], [15, 72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="#4a2e0c"/><circle cx="${x - .9}" cy="${y - .9}" r="2.4" fill="#f5dc98"/><path d="M${x - 2.6} ${y}H${x + 2.6}" stroke="#4a2e0c" stroke-width="1.1"/>`).join('') + '</svg>';
fit.innerHTML = ['tl', 'tr', 'br', 'bl'].map(k => `<i class="cn ${k}">${cornerSVG}</i>`).join('') +
  ['l1', 'l2', 'r1', 'r2'].map(k => `<i class="hg ${k}"></i>`).join('');

// ---------- Plättchen ----------
const SPK = '<svg class="spk" viewBox="-10 -10 20 20" aria-hidden="true"><path d="M0 -10L1.5 -1.5L10 0L1.5 1.5L0 10L-1.5 1.5L-10 0L-1.5 -1.5Z" fill="#fff6d8"/><circle r="2.2" fill="#fff"/></svg>';
const gem = id => `<svg class="gem" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9.3" fill="url(#gBrass)"/><circle cx="10" cy="10" r="6.5" fill="url(#${id})"/><ellipse cx="8" cy="7.3" rx="2.3" ry="1.4" fill="#fff" opacity=".6"/></svg>`;
const FERTIG = {jass: 'spiele/jass.html', kugelbahn: 'spiele/kugelbahn.html', burgenbau: 'spiele/burgenbau.html', detektiv: 'spiele/detektiv.html', burg: 'spiele/burg.html', billard: 'spiele/billard.html', malen: 'spiele/malen.html', quiz: 'spiele/quiz.html', gitter: 'spiele/gitter.html', wort: 'spiele/wort.html', kaese: 'spiele/kaese.html', schiffe: 'spiele/schiffe.html', schach: 'spiele/schach.html', muehle: 'spiele/muehle.html', wuerfel: 'spiele/wuerfel.html', paare: 'spiele/paare.html', eile: 'spiele/eile.html', dame: 'spiele/dame.html', puzzle: 'spiele/puzzle.html', backgammon: 'spiele/backgammon.html', halma: 'spiele/halma.html', carrom: 'spiele/carrom.html', vier: 'spiele/vier.html', reversi: 'spiele/reversi.html', go: 'spiele/go.html', kalaha: 'spiele/kalaha.html', tafl: 'spiele/tafl.html', domino: 'spiele/domino.html', leiter: 'spiele/leiter.html', solitaer: 'spiele/solitaer.html', patience: 'spiele/patience.html', raetsel: 'spiele/raetsel.html', mahjong: 'spiele/mahjong.html', roulette: 'spiele/roulette.html', handel: 'spiele/handel.html', poker: 'spiele/poker.html', tschau: 'spiele/tschau.html', peter: 'spiele/peter.html'};
const tileHTML = (g, i, oben) =>
  `<button class="tile${oben ? ' oben' : ''}${FERTIG[g.id] ? '' : ' bald'}" data-i="${i}" style="--bp:${Math.round(rnd(i + 40) * 100)}% ${Math.round(rnd(i + 60) * 100)}%;--acc:url(#${CATS[g.c].g});--tint:${rnd(i + 80) < .5 ? `rgba(0,0,0,${(.04 + rnd(i + 90) * .1).toFixed(3)})` : `rgba(255,170,90,${(.02 + rnd(i + 90) * .05).toFixed(3)})`}" aria-label="${g.n}, ${CATS[g.c].n}, ${g.p} Spieler">` +
  gem(CATS[g.c].g) + SPK + `<svg class="emb" viewBox="0 0 100 100" aria-hidden="true">${window.ART[g.id]}</svg>` +
  `<span class="nm">${g.n}</span><span class="mt"><span class="ct">${CATS[g.c].n} · </span>${g.p} Spieler</span><span class="sh"></span>` +
  (FERTIG[g.id] ? '' : '<span class="tag">bald</span>') + '</button>';
grid.innerHTML = '<i id="teiler"></i>' + GAMES.map((g, i) => tileHTML(g, i, false)).join('') + GAMES.map((g, i) => tileHTML(g, i, true)).join('');
const tiles = [...grid.querySelectorAll('.tile')], NG = GAMES.length;
// Blättern: grosse Pfeile, Punkte, Wischen; S.bl = aufgeschlagene Seite unten / oben
S.bl = (() => { try { const b = JSON.parse(sessionStorage.getItem('tafelrunde.blatt')); return Array.isArray(b) && b.length === 2 ? b.map(Number) : [0, 0]; } catch (e) { return [0, 0]; } })();
grid.insertAdjacentHTML('beforeend', [0, 1].map(o => ['M15 4L7 12L15 20', 'M9 4L17 12L9 20'].map((d, i) => `<button class="blatt${o ? ' oben' : ''}" data-d="${i ? 1 : -1}" data-o="${o}" aria-label="${i ? 'Weitere Spiele' : 'Vorherige Spiele'}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg></button>`).join('') + `<div class="punkte${o ? ' oben' : ''}" data-o="${o}"></div>`).join(''));
const blaetter = [...grid.querySelectorAll('.blatt,.punkte')];
function punkte() { grid.querySelectorAll('.punkte').forEach(p => { p.innerHTML = Array.from({length: S.seiten}, (_, i) => `<i class="${i === S.bl[+p.dataset.o] ? 'an' : ''}"></i>`).join(''); }); }
function blaettern(o, d) {
  if (S.seiten < 2) return; S.bl[o] = (S.bl[o] + d + S.seiten) % S.seiten; try { sessionStorage.setItem('tafelrunde.blatt', JSON.stringify(S.bl)); } catch (e) { /* ohne Speicher */ } sfx.knock(); layout();
  tiles.forEach((el, i) => { if (el.style.display !== 'none' && (i >= NG ? 1 : 0) === o) { const r = o ? 'rotate(180deg) ' : ''; el.animate([{opacity: 0, transform: `${r}translateX(${d * 46}px)`}, {opacity: 1, transform: r + 'none'.replace('none', 'translateX(0)')}], {duration: 260, delay: (S.L.tiles[i].k + S.L.tiles[i].r) * 14, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards'}); } });
}
window.__blatt = i => { while (S.bl[0] !== Math.floor(i / S.pro)) blaettern(0, 1); };

// ---------- Drehknöpfe an den Kanten ----------
edges.innerHTML = [0, 90, 180, 270].map(r =>
  `<button class="ek" data-r="${r}" aria-label="Oberfläche zu dieser Tischseite drehen"><svg viewBox="0 0 24 24"><path d="M12 2.5v9M8.4 8 12 11.6 15.6 8"/><path d="M6.5 14.5h11v4h-11z"/><path d="M5 21.5h14"/></svg></button>`).join('');
const knobs = [...edges.children];

// ---------- Layout für jedes Format ----------
function layout() {
  const W = innerWidth, H = innerHeight;
  S.table = Math.min(W, H) >= 600 && Q.get('face') !== '0';
  document.documentElement.classList.toggle('schmal', !S.table);
  // Zweier-Tisch: Spieler sitzen an den schmalen Enden, jeder hat seine Hälfte
  // Ein-Personen-Modus (Knopf unten rechts): quer, jedes Spiel nur einmal, zu einer Längsseite
  S.duo = S.table && (Q.has('duo') ? Q.get('duo') !== '0' : !S.solo);
  if (S.duo) { S.ang = W > H ? 90 : 0; S.rot = S.ang; }
  ui.classList.toggle('duo', S.duo); ui.classList.toggle('eng', S.duo && Math.min(W, H) < 720);
  const q = ((S.ang % 360) + 360) % 360, side = q === 90 || q === 270;
  const uw = side ? H : W, uh = side ? W : H, u = Math.min(uw, uh) / 100;
  const m = Math.max(6, u * 2.2), f = Math.max(12, u * 3.6);
  const bw = uw - 2 * m, bh = uh - 2 * m, iw = bw - 2 * f, ih = bh - 2 * f;
  const port = !S.duo && uw < uh * 1.05;
  ui.style.width = uw + 'px'; ui.style.height = uh + 'px';
  ui.style.left = (W - uw) / 2 + 'px'; ui.style.top = (H - uh) / 2 + 'px';
  ui.style.transform = `rotate(${S.ang}deg)`;
  ui.classList.toggle('port', port);

  // Raster: beste Spalten-/Zeilenzahl für 12 Spiele
  const pad = Math.max(10, u * 3), gap = Math.max(8, u * 2.2), top = Math.max(pad, f * .95);
  // Schloss-/Tonknopf ragen auf kleinen Bildschirmen in den Samt: dort unten Platz freihalten
  const kn = clamp(u * 5.8, 44, 64), kb = Math.max(f * .5, kn / 2 - m + 6), padB = Math.max(pad, kb + kn / 2 - f + gap * .6);
  const mid = gap * 1.8, gTop = S.duo ? ih / 2 + mid / 2 : top;
  const gh0 = (S.duo ? ih : ih - top) - (S.duo ? gTop : 0) - padB, tall = port ? 1.62 : 1.42, minTw = Math.max(port ? 84 : 92, Math.min(uw, uh) * (S.duo ? .125 : .135));
  // So viele Seiten, bis die Kacheln gross genug sind; Pfeile links und rechts (hochkant: darunter)
  const pf = clamp(u * 7, 48, 76), raster = (N, gw, gh) => {
    let best = null;
    for (let cols = 1; cols <= N; cols++) {
      const rows = Math.ceil(N / cols);
      const cw = (gw - (cols - 1) * gap) / cols, ch = (gh - (rows - 1) * gap) / rows;
      if (cw <= 0 || ch <= 0) continue;
      const tw = Math.min(cw, ch / 1.08), th = Math.min(ch, tw * tall);
      const score = tw * th * (1 - .07 * (rows * cols - N));
      if (!best || score > best.score) best = {cols, rows, tw, th, score};
    }
    return best;
  };
  let gw = iw - 2 * pad, gh = gh0, N = NG, best = null, seiten = 1;
  for (; seiten <= 8; seiten++) {
    const m1 = seiten > 1; N = Math.ceil(NG / seiten); gw = iw - 2 * pad - (m1 && !port ? 2 * (pf + gap - pad * .6) : 0); gh = gh0 - (m1 && port ? pf + gap * .6 : 0);
    best = raster(N, gw, gh); if (best && best.tw >= minTw) { N = Math.min(NG, best.cols * best.rows); seiten = Math.ceil(NG / N); break; }
  }
  const {cols, tw, th, rows} = best;
  const totW = cols * tw + (cols - 1) * gap, totH = rows * th + (rows - 1) * gap;
  const ox = (iw - totW) / 2, oy = gTop + (gh - totH) / 2;
  const T1 = GAMES.map((g, q) => {
    const bl = Math.floor(q / N), i = q % N, r = Math.floor(i / cols), k = i % cols, inRow = Math.min(cols, Math.min(N, NG - bl * N) - r * cols);
    const x = ox + (cols - inRow) * (tw + gap) / 2 + k * (tw + gap), y = oy + r * (th + gap);
    return {x, y, w: tw, h: th, ax: m + f + x, ay: m + f + y, r, k, bl};
  });
  S.pro = N; S.seiten = seiten; S.bl = S.bl.map(b => Math.min(b, seiten - 1));
  blaetter.forEach((b, i) => { // Pfeile und Punkte: je Tischseite ein Satz
    const o = i > 2, art = i % 3, w = art === 2 ? pf * 2.4 : pf, h = pf; let x = port ? (art === 0 ? iw / 2 - pf * 2.4 - gap : art === 1 ? iw / 2 + pf * 1.4 + gap : iw / 2 - w / 2) : art === 0 ? pad * .4 : art === 1 ? iw - pf - pad * .4 : iw / 2 - w / 2, y = port ? gTop + gh + gap * .5 : gTop + gh / 2 - h / 2; if (art === 2 && !port) y = gTop + gh - h * .28;
    if (o) { x = iw - x - w; y = ih - y - h; } b.hidden = seiten < 2 || (o && !S.duo); Object.assign(b.style, {left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px'});
  });
  // oberer Satz: Punktspiegelung, damit das Gegenüber dieselbe Anordnung sieht
  const T = T1.concat(T1.map(a => { const x = iw - a.x - tw, y = ih - a.y - th; return {...a, x, y, ax: m + f + x, ay: m + f + y, oben: true}; }));
  tiles.forEach((el, i) => {
    el.style.display = (i >= NG && !S.duo) || T[i].bl !== S.bl[i >= NG ? 1 : 0] ? 'none' : '';
    el.style.left = T[i].x + 'px'; el.style.top = T[i].y + 'px';
    el.style.width = tw + 'px'; el.style.height = th + 'px';
  });
  grid.style.setProperty('--tw', tw + 'px');
  grid.classList.toggle('sm', tw < 200);
  // lange Namen so verkleinern, dass sie im Goldrahmen bleiben
  { const x = (S.mess = S.mess || document.createElement('canvas')).getContext('2d'), fs = Math.max(12.5, tw * .104); x.font = `600 ${fs}px Cinzel, Georgia, serif`; tiles.forEach(el => { const nm = el.querySelector('.nm'), w = Math.max(...nm.textContent.replace(/-/g, '- ').split(/[\s\u00AD]+/).map(t => x.measureText(t).width)); nm.style.fontSize = w > tw * .82 ? (fs * tw * .82 / w).toFixed(2) + 'px' : ''; }); }

  // Detailkarte
  let cw, ch;
  if (!port) { ch = Math.min(uh * .7, uw * .42); cw = Math.min(uw * .86, ch * 1.9); }
  else { cw = uw * .88; ch = Math.min(uh * .84, cw * 1.6); }
  const cs = port ? Math.min(cw * 1.25, ch * .9) : Math.min(cw, ch * 1.25);

  const set = (k, v) => ui.style.setProperty(k, v + 'px');
  set('--u', u); set('--m', m); set('--f', f); set('--bw', bw); set('--bh', bh);
  set('--uw', uw); set('--uh', uh); set('--cw', cw); set('--ch', ch); set('--cs', cs); set('--persp', Math.max(uw, uh) * 2.3);

  const key = Math.round(iw) + 'x' + Math.round(ih) + (S.duo ? 'd' : '');
  if (key !== S.lidKey) {
    S.lidKey = key;
    const svg = lidSVG(iw, ih);
    lids.forEach(l => { l.innerHTML = svg; });
    lGold.setAttribute('x2', iw.toFixed(0)); lGold.setAttribute('y2', ih.toFixed(0));
    shim.setAttribute('x2', iw.toFixed(0));
    lac.setAttribute('x2', iw.toFixed(0)); lac.setAttribute('y2', (ih * .45).toFixed(0));
  }

  // Drehknöpfe sitzen auf dem Rahmen, rechts vom jeweiligen Platz
  const ek = clamp(u * 5.8, 44, 64), ins = m + f / 2;
  root.style.setProperty('--ek', ek + 'px');
  const sb = plate.offsetWidth / 2 + ek / 2 + 14, pos = {0: [Math.max(W * .64, W / 2 + sb), H - ins], 180: [Math.min(W * .36, W / 2 - sb), ins], 90: [ins, H * .64], 270: [W - ins, H * .36]};
  knobs.forEach(k => {
    const r = +k.dataset.r, [x, y] = pos[r];
    k.style.left = x + 'px'; k.style.top = y + 'px'; k.style.transform = `rotate(${r}deg)`;
  });

  // Glaskugel: Mitte des Medaillons auf dem Deckel (wie in lidSVG)
  const ml = Math.min(iw, ih), Ro = ml * .2 * ORB_K, oyl = f + ih / 2 - (S.duo ? 0 : ml * .075);
  set('--ox', f + iw / 2); set('--oy', oyl); set('--osz', Ro * 2 * 1.75); set('--spz', ml * .2 * 5.2); set('--rd', Math.max(bw, bh) * 1.3);
  S.L = {W, H, uw, uh, u, m, f, bw, bh, iw, ih, s0: .76, tiles: T, cw, ch, Ro, oyl};
  orbSize(); fxoSize(); ORB.on = true;
  punkte();
  S.dirty = true;
  render(S.t, S.clock);
}

// ---------- Ton (alles synthetisch, keine Dateien) ----------
const AU = {c: null, out: null, nb: null};
function ac() {
  if (!S.sound) return null;
  try {
    if (!AU.c) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      AU.c = new C(); AU.out = AU.c.createGain(); AU.out.gain.value = .6; AU.out.connect(AU.c.destination);
    }
    if (AU.c.state === 'suspended') AU.c.resume().catch(() => {});
  } catch (e) { return null; }
  return AU.c.state === 'running' ? AU.c : null;
}
function tone(fr, dur, type, vol, delay = 0, att = .004, fr2 = 0) {
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(fr, t0);
  if (fr2) o.frequency.exponentialRampToValueAtTime(fr2, t0 + dur);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + att); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  o.connect(g); g.connect(AU.out); o.start(t0); o.stop(t0 + dur + .05);
}
function noise(dur, vol, ftype, f1, f2 = 0, delay = 0, qv = .9) {
  const c = ac(); if (!c) return;
  if (!AU.nb) {
    AU.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = AU.nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t0 = c.currentTime + delay, src = c.createBufferSource(), bq = c.createBiquadFilter(), g = c.createGain();
  src.buffer = AU.nb; bq.type = ftype; bq.Q.value = qv; bq.frequency.setValueAtTime(f1, t0);
  if (f2) bq.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + Math.min(.02, dur * .3)); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  src.connect(bq); bq.connect(g); g.connect(AU.out); src.start(t0); src.stop(t0 + dur + .05);
}
const sfx = {
  knock: () => { tone(185, .14, 'sine', .32); tone(370, .05, 'triangle', .07); noise(.035, .12, 'lowpass', 1800); },
  click: () => { noise(.025, .22, 'highpass', 2600); tone(2100, .04, 'square', .025); tone(1350, .07, 'triangle', .06, .075); noise(.02, .16, 'highpass', 3200, 0, .075); },
  chime: (v = 1) => [784, 1175, 1568, 2349].forEach((fr, i) => tone(fr, 2.2, 'sine', .075 * v / (1 + i * .45), i * .07, .01)),
  whoosh: () => { noise(1.1, .2, 'bandpass', 260, 1700, 0, .7); tone(98, 1.2, 'sine', .08, 0, .3); },
  thud: () => { tone(92, .3, 'sine', .42); noise(.08, .2, 'lowpass', 520); },
  pop: i => tone(520 + i * 38, .09, 'sine', .05),
  // warmer, leiser Grundton (Quinte), schwillt langsam an
  amb: () => { tone(98, 8, 'sine', .05, 0, 2.4); tone(147, 7.5, 'sine', .032, .4, 2.6); tone(196, 6.5, 'sine', .014, .8, 2.8); },
  // Klangschale: unharmonische Teiltöne, leicht schwebend, langer ruhiger Ausklang
  bowl: (f0 = 196, v = 1, d = 0) => {
    [[1, .1, 9], [2.71, .04, 6.5], [5.15, .016, 4.2], [8.43, .006, 2.8]].forEach(([r, a, dur]) => {
      tone(f0 * r, dur, 'sine', a * v, d, .035);
      tone(f0 * r * 1.0045, dur * .92, 'sine', a * v * .55, d, .04);
    });
  },
  // sanfter Atem
  breath: () => { noise(2.4, .022, 'lowpass', 320, 900, 0, .5); tone(294, 2.4, 'sine', .022, 0, 1.1); tone(441, 2.1, 'sine', .01, .2, 1.1); },
  // Seele erwacht: aufsteigender Glasklang mit Hauch
  awaken: () => { tone(220, 1.3, 'sine', .05, 0, .55, 440); tone(660, 1.1, 'sine', .03, .12, .45, 990); tone(1320, .9, 'sine', .012, .3, .4, 1980); noise(1.1, .05, 'bandpass', 900, 3600, 0, 3); },
  // Kugel zerspringt in Licht
  burst: () => { [1047, 1568, 2093, 2637, 3136].forEach((fr, i) => tone(fr, 1.7, 'sine', .06 / (1 + i * .4), i * .03, .005)); tone(70, .9, 'sine', .22, 0, .01, 42); noise(.7, .1, 'lowpass', 2600, 300); },
  open: () => { noise(.32, .1, 'bandpass', 700, 2600, 0, .8); tone(660, .3, 'sine', .045, .05); },
  back: () => { noise(.26, .08, 'bandpass', 2200, 700, 0, .8); }
};
// Intro ruhig: Grundton, leise Schale beim Schriftglanz, Atem beim Erwachen, tiefe Schale beim Öffnen, Ausklang
const CUES = [
  [.4, () => sfx.amb(), null], [2.35, () => sfx.bowl(392, .35), null], [3.45, () => sfx.breath(), null],
  [4.22, () => sfx.bowl(196, 1), null], [6.3, () => sfx.bowl(294, .4), null]
];
function cues(a, b) {
  if (S.frozen) return;
  for (const [x, fwd, rev] of CUES) {
    if (a < x && x <= b && fwd) fwd();
    else if (b < x && x <= a && rev) rev();
  }
}

// ---------- Funken + Staub ----------
const FX = {g: fx.getContext('2d'), w: 0, h: 0, d: 1, spr: null};
function fxSize() {
  const d = Math.min(window.devicePixelRatio || 1, 1.5);
  FX.d = d; FX.w = innerWidth; FX.h = innerHeight;
  fx.width = Math.round(FX.w * d); fx.height = Math.round(FX.h * d);
}
(() => {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  r.addColorStop(0, 'rgba(255,242,210,1)'); r.addColorStop(.3, 'rgba(255,214,150,.55)'); r.addColorStop(1, 'rgba(255,190,110,0)');
  g.fillStyle = r; g.fillRect(0, 0, 32, 32); FX.spr = c;
})();
function drawFx(t, c, kl) {
  const g = FX.g, W = FX.w, H = FX.h, L = S.L;
  g.setTransform(FX.d, 0, 0, FX.d, 0, 0); g.clearRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 70; i++) {
    const r1 = rnd(i + 1), r2 = rnd(i + 101), r3 = rnd(i + 201), r4 = rnd(i + 301);
    let x = (r1 * W + Math.sin(c * (.05 + r2 * .08) + r3 * 6.28) * W * .06 + c * (r2 - .5) * 6) % W; if (x < 0) x += W;
    let y = (r3 * H - c * (3 + r4 * 7)) % H; if (y < 0) y += H;
    const dx = (x - W / 2) / (W * .48), dy = (y - H * .46) / (H * .55);
    const a = Math.exp(-(dx * dx + dy * dy) * 1.6) * (.55 + .45 * Math.sin(c * (.7 + r4 * 1.3) + r1 * 20)) * kl * (.22 + r2 * .5);
    if (a < .02) continue;
    const s = 1.2 + r4 * 3;
    g.globalAlpha = a; g.drawImage(FX.spr, x - s, y - s, s * 2, s * 2);
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}

// ---------- Glaskugel mit Seelenlicht ----------
const ORB = {g: orbC.getContext('2d'), sz: 0, r: 0, d: 1, on: false};
const sprite = (stops, n = 64) => {
  const c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'), r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  stops.forEach(([o, col]) => r.addColorStop(o, col)); g.fillStyle = r; g.fillRect(0, 0, n, n); return c;
};
const SP = {
  core: sprite([[0, 'rgba(255,255,255,1)'], [.22, 'rgba(215,252,255,.9)'], [.55, 'rgba(90,215,255,.3)'], [1, 'rgba(40,150,255,0)']]),
  glow: sprite([[0, 'rgba(120,235,255,.6)'], [.45, 'rgba(50,160,240,.2)'], [1, 'rgba(30,90,200,0)']]),
  mist: sprite([[0, 'rgba(110,190,255,.4)'], [.55, 'rgba(90,90,230,.12)'], [1, 'rgba(70,50,170,0)']]),
  gold: sprite([[0, 'rgba(255,242,210,1)'], [.3, 'rgba(255,214,150,.55)'], [1, 'rgba(255,190,110,0)']], 32)
};
// Flackern wie eine Flamme: mehrere Schwingungen + gelegentliches kurzes Einknicken
const flick = c => .8 + .09 * Math.sin(c * 11.3) + .06 * Math.sin(c * 17.9 + 1.3) + .05 * Math.sin(c * 4.1 + .4) + .03 * Math.sin(c * 29.7)
  - .22 * Math.max(0, Math.sin(c * 1.37)) ** 14;
function orbSize() {
  const L = S.L; if (!L) return;
  const d = Math.min(window.devicePixelRatio || 1, 1.5), sz = L.Ro * 2 * 1.75;
  ORB.d = d; ORB.sz = sz; ORB.r = L.Ro;
  FLM.c.width = FLM.c.height = Math.max(16, Math.round(L.Ro * 2 * d / 3));
  orbC.width = Math.round(sz * d); orbC.height = Math.round(sz * d);
}
// Flammen werden in eine Ebene mit 1/3 Auflösung gezeichnet und weich hochskaliert: keine harten Kanten
const FLM = {c: document.createElement('canvas')};
FLM.g = FLM.c.getContext('2d');
// Flammenzunge als Tropfenform: Fuss bei (x,y), Spitze um sk seitlich versetzt, Flanken ungleich (as)
function tongue(g, x, y, w, h, sk, as, c0, c1, a) {
  if (a <= .003 || h <= 0) return;
  const gr = g.createLinearGradient(x, y + w * .5, x + sk, y - h);
  gr.addColorStop(0, c0); gr.addColorStop(.38, c1); gr.addColorStop(.85, 'rgba(70,120,255,0)');
  g.globalAlpha = clamp(a); g.fillStyle = gr;
  g.beginPath(); g.moveTo(x, y + w * .55);
  g.bezierCurveTo(x - w * (1.25 + as), y + w * .2, x - w * (.75 + as) + sk * .35, y - h * .45, x + sk, y - h);
  g.bezierCurveTo(x + w * (.75 - as) + sk * .35, y - h * .45, x + w * (1.25 - as), y + w * .2, x, y + w * .55);
  g.fill();
}
function drawOrb(c, pres, soul, en, lift) {
  const g = ORB.g, sz = ORB.sz, C = sz / 2, r = ORB.r, P = Math.PI * 2;
  g.setTransform(ORB.d, 0, 0, ORB.d, 0, 0); g.clearRect(0, 0, sz, sz);
  if (pres <= .001) return;
  const fl = flick(c), I = soul * (fl + en * 1.1);
  // Kontaktschatten in der Fassung (verschwindet, wenn die Kugel aufsteigt)
  g.globalCompositeOperation = 'source-over';
  const cs = g.createRadialGradient(C + r * .05, C + r * .09, r * .9, C + r * .05, C + r * .09, r * 1.2);
  cs.addColorStop(0, `rgba(0,0,0,${(.6 * pres * (1 - lift)).toFixed(3)})`); cs.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = cs; g.fillRect(0, 0, sz, sz);
  // Lichthof um die Kugel, pulsiert mit der Flamme
  g.globalCompositeOperation = 'lighter';
  const h = g.createRadialGradient(C, C, r * .92, C, C, C);
  h.addColorStop(0, `rgba(80,175,255,${(pres * (.04 + .22 * I)).toFixed(3)})`); h.addColorStop(1, 'rgba(40,90,255,0)');
  g.fillStyle = h; g.fillRect(0, 0, sz, sz);
  // Glaskörper
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = pres;
  g.save(); g.beginPath(); g.arc(C, C, r, 0, P); g.clip();
  const b = g.createRadialGradient(C, C + r * .3, r * .05, C, C, r);
  b.addColorStop(0, '#123b49'); b.addColorStop(.55, '#071d26'); b.addColorStop(1, '#010506');
  g.fillStyle = b; g.fillRect(C - r, C - r, 2 * r, 2 * r);
  g.globalCompositeOperation = 'lighter';
  // Nebel, der langsam um die Seele kreist
  for (let k = 0; k < 6; k++) {
    const a = c * (.16 + k * .045) * (1 + en * 2.5) + k * 1.31, rr = r * (.2 + .17 * (k % 3));
    const x = C + Math.cos(a) * rr, y = C + r * .08 + Math.sin(a) * rr * .55, s = r * (.62 + .18 * Math.sin(c * .31 + k));
    g.globalAlpha = pres * (.26 + .2 * soul + .3 * en); g.drawImage(SP.mist, x - s, y - s, s * 2, s * 2);
  }
  if (soul > .001) {
    // Seelenflamme: drei Zungen mit eigenem Takt (0.71 / 0.53 / 0.37 s), Kern weiss, Rand cyan bis violett
    const bx = C + Math.sin(c * .9) * r * .05, by = C + r * .5 + Math.sin(c * 1.3) * r * .025;
    const H = r * 1.4 * (.35 + .65 * soul) * (1 + en * .2), W = r * .34 * (1 + en * .3);
    const w1 = 8.85, w2 = 11.86, w3 = 16.98;
    const sy1 = 1 + .14 * Math.sin(c * w1) + .05 * Math.sin(c * w1 * 2.3 + 1);
    const sy2 = 1 + .15 * Math.sin(c * w2 + 1.7) + .05 * Math.sin(c * w2 * 1.9);
    const sy3 = 1 + .15 * Math.sin(c * w3 + .6) + .06 * Math.sin(c * w3 * 1.7 + 2);
    let s = r * (.95 + en * .5);
    g.globalAlpha = clamp(pres * I * .75); g.drawImage(SP.glow, bx - s, by - H * .45 - s, s * 2, s * 2);
    s = r * (.6 + en * .3);
    g.globalAlpha = clamp(pres * soul * (.5 + .2 * Math.sin(c * 1.7))); g.drawImage(SP.mist, bx - s, by - H * .5 - s, s * 2, s * 2);
    const fg = FLM.g, fk = FLM.c.width / (2 * r);
    fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, FLM.c.width, FLM.c.height);
    fg.setTransform(fk, 0, 0, fk, -(C - r) * fk, -(C - r) * fk); fg.globalCompositeOperation = 'lighter';
    // Spitzen wandern seitlich und ungleichmässig (zwei Schwingungen pro Zunge)
    const k1 = Math.sin(c * w1 * .5 + .3) + .5 * Math.sin(c * 2.3 + 1), k2 = Math.sin(c * w2 * .5 + 1.1) + .45 * Math.sin(c * 3.1), k3 = Math.sin(c * w3 * .5 + 2.2);
    tongue(fg, bx, by, W * 1.25, H * sy1, k1 * W * .7, .25 * Math.sin(c * 1.9), 'rgba(160,140,255,.8)', 'rgba(70,130,255,.42)', pres * I * .65);
    tongue(fg, bx + W * .08, by, W * .85, H * .82 * sy2, k2 * W * .55, .2 * Math.sin(c * 2.7 + 1), 'rgba(175,245,255,1)', 'rgba(60,195,255,.6)', pres * I * .9);
    tongue(fg, bx - W * .05, by, W * .46, H * .52 * sy3, k3 * W * .35, .15 * Math.sin(c * 3.7), 'rgba(255,255,255,1)', 'rgba(205,250,255,.85)', pres * I);
    // zwei schmale Nebenzungen, seitlich versetzt und höher; sie lecken abwechselnd hoch
    const n1 = .55 + .45 * Math.sin(c * 6.1 + .4), n2 = .55 + .45 * Math.sin(c * 7.3 + 2.6);
    tongue(fg, bx - W * .42, by - W * .2, W * .3, H * 1.12 * n1, (k2 - .6) * W * .5, .1, 'rgba(200,240,255,.95)', 'rgba(90,170,255,.5)', pres * I * .7 * n1);
    tongue(fg, bx + W * .4, by - W * .15, W * .26, H * 1.05 * n2, (k1 + .6) * W * .5, -.1, 'rgba(200,240,255,.95)', 'rgba(120,140,255,.5)', pres * I * .7 * n2);
    g.globalAlpha = 1; g.drawImage(FLM.c, C - r, C - r, 2 * r, 2 * r);
    s = r * .2 * (1 + en * .8);
    g.globalAlpha = clamp(pres * I); g.drawImage(SP.core, bx - s, by - W * .2 - s, s * 2, s * 2);
    // Lichtfunken, die um die Seele kreisen (vorne hell, hinten blass)
    for (let k = 0; k < 10; k++) {
      const a = c * (.55 + k * .07) * (1 + en * 2) + k * .63, rx = r * (.4 + .05 * (k % 4));
      const front = Math.sin(a) > 0, x = bx + Math.cos(a) * rx, y = by - H * .45 + Math.sin(a) * rx * .3 + Math.sin(a * .5 + k) * r * .05;
      const ss = r * (front ? .05 : .032);
      g.globalAlpha = clamp(pres * soul * (front ? .95 : .4) * (.6 + .4 * Math.sin(c * 4 + k))); g.drawImage(SP.core, x - ss, y - ss, ss * 2, ss * 2);
    }
    // gebündeltes Licht unten innen: cyanfarbener Bogen
    g.globalAlpha = clamp(pres * I * .7);
    g.strokeStyle = 'rgba(120,225,255,.55)'; g.lineWidth = r * .09; g.beginPath(); g.arc(C, C, r * .92, P * .16, P * .34); g.stroke();
    g.strokeStyle = 'rgba(220,250,255,.6)'; g.lineWidth = r * .03; g.beginPath(); g.arc(C, C, r * .94, P * .19, P * .31); g.stroke();
  }
  // Randlicht des Glases (Fresnel)
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = pres;
  const fr = g.createRadialGradient(C, C, r * .72, C, C, r);
  fr.addColorStop(0, 'rgba(150,225,255,0)'); fr.addColorStop(.72, `rgba(150,225,255,${(.05 + .1 * I).toFixed(3)})`); fr.addColorStop(1, 'rgba(205,238,255,.34)');
  g.fillStyle = fr; g.fillRect(C - r, C - r, 2 * r, 2 * r);
  // warmer Widerschein von Messing und Holz unten links
  g.strokeStyle = 'rgba(255,200,120,.24)'; g.lineWidth = r * .05; g.beginPath(); g.arc(C, C, r * .95, 1.9, 2.9); g.stroke();
  g.restore();
  // Spiegelung eines Fensters oben links, zweites kleines Glanzlicht unten rechts, Glanzpunkt
  g.globalAlpha = pres;
  g.save(); g.translate(C - r * .37, C - r * .43); g.rotate(-.72); g.scale(1, .5);
  const sp = g.createRadialGradient(0, 0, 0, 0, 0, r * .33);
  sp.addColorStop(0, 'rgba(255,255,255,.9)'); sp.addColorStop(.45, 'rgba(255,255,255,.34)'); sp.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = sp; g.beginPath(); g.arc(0, 0, r * .33, 0, P); g.fill(); g.restore();
  g.save(); g.translate(C + r * .5, C + r * .48); g.rotate(-.75); g.scale(1, .42);
  const sp2 = g.createRadialGradient(0, 0, 0, 0, 0, r * .16);
  sp2.addColorStop(0, 'rgba(255,255,255,.45)'); sp2.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = sp2; g.beginPath(); g.arc(0, 0, r * .16, 0, P); g.fill(); g.restore();
  g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(C - r * .52, C - r * .3, r * .032, 0, P); g.fill();
  g.strokeStyle = 'rgba(255,245,225,.3)'; g.lineWidth = r * .022; g.beginPath(); g.arc(C, C, r * .92, .2, 1.2); g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.65)'; g.lineWidth = Math.max(1, r * .016); g.beginPath(); g.arc(C, C, r, 0, P); g.stroke();
  g.globalAlpha = 1;
}

// ---------- Licht über der Kassette: Seelenfunken, Zerspringen der Kugel, Funken aus der Fuge ----------
const FXO = {g: fxo.getContext('2d'), w: 0, h: 0, d: 1, used: false};
function fxoSize() {
  const L = S.L; if (!L) return;
  const d = Math.min(window.devicePixelRatio || 1, 1.5);
  FXO.d = d; FXO.w = L.uw; FXO.h = L.uh;
  fxo.width = Math.round(L.uw * d); fxo.height = Math.round(L.uh * d);
}
function drawFxo(t, c, o) {
  const g = FXO.g, L = S.L, W = FXO.w, H = FXO.h;
  const burst = t > 4.18 && t < 6.2, seam = t > 4.2 && t < 5.9, motes = o.pres * o.soul > .01;
  if (!burst && !seam && !motes) { if (FXO.used) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, fxo.width, fxo.height); FXO.used = false; } return; }
  FXO.used = true;
  g.setTransform(FXO.d, 0, 0, FXO.d, 0, 0); g.clearRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter';
  const X = W / 2, Y = H / 2 + (L.oyl - L.bh / 2) * o.s + o.ty, Rs = L.Ro * o.s;
  if (motes) {
    // Seelenfunken steigen aus der Kugel auf und verglimmen
    for (let i = 0; i < 16; i++) {
      const life = 2.6 + rnd(i + 1400) * 1.8, age = (c * .9 + rnd(i + 1500) * life) % life, k = age / life;
      const x = X + (rnd(i + 1600) - .5) * Rs * 1.1 + Math.sin(c * 1.3 + i * 2.1) * Rs * .3 * k;
      const y = Y - Rs * (.15 + k * (2.4 + rnd(i + 1700)));
      const a = Math.sin(Math.PI * k) * .6 * o.pres * o.soul * (1 + o.en), s = (1.4 + rnd(i + 1800) * 2.4) * (1 + o.en);
      if (a < .02) continue;
      g.globalAlpha = clamp(a); g.drawImage(SP.core, x - s * 2, y - s * 2, s * 4, s * 4);
    }
  }
  if (burst) {
    // Lichtblitz, wenn die Kugel zerspringt
    const kf = seg(t, 4.18, 4.27) * (1 - eOut(seg(t, 4.27, 4.9)));
    if (kf > .005) {
      const rr = Rs * (3 + 5 * seg(t, 4.2, 4.9)), gr = g.createRadialGradient(X, Y, 0, X, Y, rr);
      gr.addColorStop(0, `rgba(240,253,255,${(.95 * kf).toFixed(3)})`); gr.addColorStop(.25, `rgba(140,225,255,${(.45 * kf).toFixed(3)})`); gr.addColorStop(1, 'rgba(60,140,255,0)');
      g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(X - rr, Y - rr, rr * 2, rr * 2);
    }
    // Glasscherben mit Glanzkante fliegen davon
    const ag = t - 4.22;
    if (ag > 0 && ag < .4) {
      const k = eOut(clamp(ag / .35)), al = 1 - clamp((ag - .15) / .2);
      for (let j = 0; j < 16; j++) {
        // unregelmässiges 4- oder 5-Eck, in Flugrichtung gestreckt, 8–60 px
        const a = (j / 16) * 6.283 + rnd(j + 3100) * .35, dist = Rs * (.6 + k * (1.4 + rnd(j + 3200) * 2));
        const x = X + Math.cos(a) * dist, y = Y + Math.sin(a) * dist, sz = 4 + rnd(j + 3300) ** 1.6 * 26;
        const n = 4 + (j % 2), spin = (rnd(j + 3400) - .5) * .8 + k * (j % 2 ? .9 : -.9);
        g.save(); g.translate(x, y); g.rotate(a + spin); g.scale(1.6, .75); g.globalAlpha = clamp(al);
        g.beginPath();
        for (let q = 0; q < n; q++) {
          const aa = q / n * 6.283 + rnd(j * 7 + q + 3600) * .9, rr = sz * (.55 + rnd(j * 7 + q + 3700) * .5);
          q ? g.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr) : g.moveTo(Math.cos(aa) * rr, Math.sin(aa) * rr);
        }
        g.closePath();
        const gr = g.createLinearGradient(-sz, -sz, sz, sz);
        gr.addColorStop(0, 'rgba(200,245,255,.55)'); gr.addColorStop(1, 'rgba(120,200,255,0)');
        g.fillStyle = gr; g.fill();
        g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(-sz * .6, -sz * .4); g.lineTo(sz * .5, -sz * .55); g.stroke();
        g.restore();
      }
    }
    // Lichtteilchen wirbeln spiralförmig hinaus
    const age0 = t - 4.24;
    for (let j = 0; j < 70; j++) {
      const life = .9 + rnd(j + 2100) * .9, age = age0 - rnd(j + 2200) * .12;
      if (age < 0 || age > life) continue;
      const dir = j % 2 ? 1 : -1, sp = .3 + rnd(j + 2300) * .9;
      const dist = sp * Rs * 6.5 * (1 - Math.exp(-age * 2.3)), a = rnd(j + 2400) * 6.283 + dir * age * (1.1 + rnd(j + 2500));
      const x = X + Math.cos(a) * dist, y = Y + Math.sin(a) * dist, s = (1.5 + rnd(j + 2600) * 3) * 2;
      g.globalAlpha = (1 - age / life) ** 1.3;
      g.drawImage(j % 4 === 0 ? SP.gold : SP.core, x - s, y - s, s * 2, s * 2);
    }
  }
  if (seam) {
    // goldene Funken aus der Mittelfuge
    const age0 = t - 4.22, R = Math.min(L.bw, L.bh) * L.s0;
    for (let j = 0; j < 54; j++) {
      const life = .7 + rnd(j + 700) * .8, age = age0 - rnd(j + 800) * .3;
      if (age < 0 || age > life) continue;
      const a0 = rnd(j + 500) * 6.283, sp = .2 + rnd(j + 600) * .55, along = (rnd(j + 1000) - .5) * L.ih * L.s0 * .9;
      const dist = sp * R * (1 - Math.exp(-age * 2.6));
      const x = X + Math.cos(a0) * dist, y = H / 2 + along + Math.sin(a0) * dist, s = (1.6 + rnd(j + 900) * 2.6) * 2;
      g.globalAlpha = (1 - age / life) ** 1.4; g.drawImage(SP.gold, x - s, y - s, s * 2, s * 2);
    }
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}

// ---------- Darstellung zu Zeitpunkt t ----------
const SHEEN = [3, 8, 0, 10, 5, 1, 11, 6, 2, 9, 4, 7], SPARK = [5, 0, 9, 2, 11, 7, 3, 10, 1, 6, 8, 4];
let lastShim = '', lastSheen = -1, lastK = '', lastSpk = -1;
const beide = (i, k, v) => { tiles[i].style.setProperty(k, v); tiles[i + NG].style.setProperty(k, v); };
function render(t, c) {
  const L = S.L; if (!L) return;
  const kl = eIO(seg(t, 0, 1.3)), kb = eOut(seg(t, .35, 1.7)), ki = eIO(seg(t, 1.0, 2.7)), kt = eOut(seg(t, 2.0, 3.1));
  const ku = eIO(seg(t, 3.5, 4.05)), ko = eIO(seg(t, 4.3, 5.65)), kz = eIO(seg(t, 4.75, 6.15)), kc = eOut(seg(t, 6.4, 7.2));
  table.style.opacity = kl.toFixed(3);
  lamp.style.opacity = (.86 + .14 * Math.sin(c * .55)).toFixed(3);
  const s = lerp(L.s0, 1, kz) * (.93 + .07 * kb);
  box.style.transform = `translate3d(0,${((1 - kb) * L.u * 3).toFixed(1)}px,0) scale(${s.toFixed(4)})`;
  box.style.opacity = kb >= 1 ? '1' : kb.toFixed(3);
  box.style.setProperty('--ld', (1 - ki).toFixed(4));
  box.style.setProperty('--lo', ki > .003 ? '1' : '0');
  box.style.setProperty('--tt', kt.toFixed(3));
  box.style.setProperty('--rs', (ku * 90).toFixed(2) + 'deg');
  box.style.setProperty('--edge', (1 - kz).toFixed(3));
  const a = ko * 174;
  doorL.style.transform = `rotateY(${(-a).toFixed(2)}deg)`;
  doorR.style.transform = `rotateY(${a.toFixed(2)}deg)`;
  doorL.style.opacity = doorR.style.opacity = (1 - seg(t, 4.7, 5.08)).toFixed(3);
  const dsh = (Math.sin(a * Math.PI / 180) * .5).toFixed(3);
  doorL.style.setProperty('--dsh', dsh); doorR.style.setProperty('--dsh', dsh);
  const dv = kz >= 1 ? 'hidden' : 'visible', backSide = a > 90;
  doorL.style.visibility = dv; doorR.style.visibility = dv;
  if (backSide !== S.backSide) {
    S.backSide = backSide;
    faces.forEach(el => { el.style.visibility = el.classList.contains('back') === backSide ? '' : 'hidden'; });
  }
  glow.style.opacity = (Math.sin(Math.min(ko, 1) * Math.PI) * .95 + kz * .3).toFixed(3);

  // Glanz über der Schrift
  let sp = seg(t, 2.5, 3.75);
  if (S.mode === 'closed') sp = seg((c % 5) / 1.5, 0, 1);
  const sx = sp > 0 && sp < 1 ? lerp(-.35, 1.35, sp) * L.iw - L.iw / 2 : -L.iw * 2;
  const st = `translate(${sx.toFixed(0)} 0)`;
  if (st !== lastShim) { shim.setAttribute('gradientTransform', st); lac.setAttribute('gradientTransform', st); lastShim = st; }
  // Glaskugel: Seele zündet im Intro, erwacht beim Berühren, Kugel steigt auf und zerspringt in Licht
  const ty = (1 - kb) * L.u * 3;
  let pres = eIO(seg(t, 1.1, 2.1)) * (1 - seg(t, 4.26, 4.4));
  const soul = eOut(seg(t, 2.2, 3.0));
  let en = eIO(seg(t, 3.42, 4.2));
  const lift = eIO(seg(t, 3.8, 4.26)), pop = eOut(seg(t, 4.2, 4.4));
  // im Ruhezustand atmet die Seele: alle 7 s läuft Licht einmal um das Medaillon
  let g1 = eOut(seg(t, 3.5, 3.85)), ga = seg(t, 3.48, 3.6) * (1 - seg(t, 4.3, 4.7));
  if (S.mode === 'closed') {
    const ph = (Math.max(0, c) % 7) / 1.6;
    if (ph < 1) { g1 = eIO(ph); ga = .55 * Math.sin(Math.PI * ph); en = .25 * Math.sin(Math.PI * ph); }
  }
  // Lichtbahn als Komet: ein heller Abschnitt läuft die Linie entlang, dahinter wieder Messing
  const F = p => p * 1.3 - .02, cm = (k, p, L) => box.style.setProperty(k, (L - F(p)).toFixed(4));
  cm('--g1h', g1, .05); cm('--g1t', g1, .2); box.style.setProperty('--g1n', clamp(F(g1)).toFixed(4));
  { const p2 = eIO(seg(t, 3.66, 4.2)); cm('--g2h', p2, .016); cm('--g2t', p2, .11); box.style.setProperty('--g2n', clamp(F(p2)).toFixed(4)); box.style.setProperty('--gnf', (1 - seg(t, 4.2, 4.8)).toFixed(3)); }
  box.style.setProperty('--ga', ga.toFixed(3));
  const fl = flick(c);
  spill.style.opacity = clamp(pres * (soul * (.2 + .65 * clamp((fl - .55) / .45)) + en * .7)).toFixed(3);
  if (pres > .001 || ORB.on) {
    drawOrb(c, pres, soul, en, lift);
    ORB.on = pres > .001;
    orbC.style.transform = `scale(${(1 + .3 * lift + .45 * pop).toFixed(4)})`;
    orbsh.style.opacity = (pres * lift * .85).toFixed(3);
    orbsh.style.transform = `translate(${(L.Ro * .3 * lift).toFixed(1)}px,${(L.Ro * .42 * lift).toFixed(1)}px) scale(${(1 + .5 * lift).toFixed(3)})`;
  }
  // Blitz am Medaillon, Lichtstrahl aus der Mittelfuge, Lichtstrahlen kreisen über der offenen Kassette
  const kg = seg(t, 4.2, 4.3) * (1 - eOut(seg(t, 4.3, 4.9)));
  box.style.setProperty('--kg', kg.toFixed(3));
  box.style.setProperty('--sg', (pop * (1 - seg(t, 4.45, 5.3)) * .85).toFixed(3));
  const bo = seg(t, 4.26, 4.38) * (1 - eIO(seg(t, 4.4, 4.95)));
  beam.style.opacity = bo.toFixed(3);
  if (bo > 0) { beam.style.setProperty('--bmw', (2 + 34 * eOut(seg(t, 4.26, 4.9))).toFixed(1) + '%'); beam.style.transform = box.style.transform; }
  const ro = seg(t, 4.26, 4.5) * (1 - eIO(seg(t, 4.85, 5.75)));
  rays.style.opacity = ro.toFixed(3);
  if (ro > 0) rays.style.transform = `${box.style.transform} rotate(${((t - 4.26) * 24).toFixed(2)}deg)`;

  hint.style.opacity = hint2.style.opacity = S.mode === 'closed' ? (.825 + .175 * Math.sin(c * 2.2)).toFixed(3) : '0';
  const pph = S.mode === 'closed' ? (Math.max(0, c) % 2.5) / 1.3 : 1;
  box.style.setProperty('--prs', (1 + .16 * eOut(clamp(pph))).toFixed(4));
  box.style.setProperty('--pro', pph < 1 ? (.75 * (1 - pph)).toFixed(3) : '0');
  plate.style.opacity = plate2.style.opacity = kc.toFixed(3);
  btnClose.style.opacity = btnSound.style.opacity = btnExit.style.opacity = btnZukunft.style.opacity = btnWahl.style.opacity = btnRang.style.opacity = kc.toFixed(3);
  btnModus.style.opacity = S.table ? kc.toFixed(3) : '0'; // nur am grossen Bildschirm (Tisch) umschaltbar
  const live = S.mode === 'menu';
  const kk = live + '|' + S.det + '|' + S.rot + '|' + S.table + '|' + S.duo + '|' + S.solo;
  if (kk !== lastK) {
    lastK = kk;
    grid.classList.toggle('live', live && S.det < 0);
    btnClose.classList.toggle('live', live); btnSound.classList.toggle('live', live); btnExit.classList.toggle('live', live); btnModus.classList.toggle('live', live && S.table); btnZukunft.classList.toggle('live', live); btnWahl.classList.toggle('live', live && S.table); btnRang.classList.toggle('live', live);
    // allein: nur ein Knopf auf der Gegenseite («Seite wechseln»), sonst zu jeder Tischseite
    knobs.forEach(k => k.classList.toggle('vis', live && S.det < 0 && S.table && !S.duo && (S.solo ? +k.dataset.r === (S.rot + 180) % 360 : +k.dataset.r !== S.rot)));
  }

  if (t < END + .05 || S.dirty) {
    tiles.forEach((el, i) => {
      // Welle diagonal von oben links; startet schon während die Kassette heranzoomt
      const t0 = 5.15 + (L.tiles[i].r + L.tiles[i].k) * .07;
      const p = seg(t, t0, t0 + .5), e = eBack(p);
      // Emblem: federt aus der Mitte auf, Messing glüht kurz nach
      const pe = seg(t, t0 + .06, t0 + .6), eo = eOut(seg(pe, 0, .5)), es = eBack(pe);
      const glowE = Math.sin(seg(t, t0 + .25, t0 + 1.0) * Math.PI);
      el.style.setProperty('--eo', eo.toFixed(3));
      el.style.setProperty('--es', (.6 + .4 * es).toFixed(4));
      el.style.setProperty('--egf', glowE > .002 ? `brightness(${(1 + glowE * .45).toFixed(3)})` : 'none');
      // Plättchen fallen auf den Samt: sofort deckend, gross und hoch (grosser Schatten) → Landung mit Nachfedern
      el.style.setProperty('--op', p > 0 ? '1' : '0');
      el.style.setProperty('--sc', (1.08 - .08 * e).toFixed(4));
      el.style.setProperty('--z', p >= 1 ? '2' : '1');
      el.style.setProperty('--lift', (1 + 2.6 * clamp(1 - e)).toFixed(3));
    });
    S.dirty = false;
  }
  // gelegentlicher Glanz über ein Plättchen
  if (S.mode === 'menu') {
    const cc = Math.max(0, c), cyc = 4.2, nI = Math.floor(cc / cyc), ph = (cc % cyc) / 1.4, idx = SHEEN[nI % 12];
    if (lastSheen !== idx && lastSheen >= 0) beide(lastSheen, '--sh', '-200%');
    lastSheen = idx;
    beide(idx, '--sh', ph < 1 ? lerp(-150, 330, ph).toFixed(0) + '%' : '-200%');
    // alle 6.5 s funkelt der Edelstein eines Plättchens kurz auf
    const sc2 = cc + 2.3, sI = Math.floor(sc2 / 6.5), sph = (sc2 % 6.5) / .5, si = SPARK[sI % 12];
    if (lastSpk !== si && lastSpk >= 0) beide(lastSpk, '--spk', '0');
    lastSpk = si;
    beide(si, '--spk', sph < 1 ? Math.sin(sph * Math.PI).toFixed(3) : '0');
  }
  drawFx(t, c, kl);
  drawFxo(t, c, {pres, soul, en, s, ty});
}

// ---------- Ablauf ----------
let prev = performance.now();
function loop(now) {
  const dt = clamp((now - prev) / 1000, 0, .05); prev = Math.max(prev, now);
  if (!S.frozen) {
    S.clock += dt;
    if (S.mode === 'intro' || S.mode === 'opening') {
      const nt = Math.min(END, S.t + dt * S.speed); cues(S.t, nt); S.t = nt;
      if (S.t >= END) { S.mode = 'menu'; S.speed = 1; S.dirty = true; }
    } else if (S.mode === 'closing') {
      const nt = Math.max(CLOSED, S.t - dt * 1.7); cues(S.t, nt); S.t = nt;
      if (S.t <= CLOSED) S.mode = 'closed';
    }
    if (S.mode === 'menu' && S.det < 0 && now - S.act > IDLE_MS) closeBox();
  }
  render(S.t, S.clock);
  requestAnimationFrame(loop);
}

// ---------- Drehen zur Tischseite ----------
function rotateTo(r) {
  if (r === S.rot) return;
  let d = ((r - S.rot) % 360 + 540) % 360 - 180;
  if (d === -180) d = 180;
  const from = S.ang;
  S.ang += d; S.rot = r;
  if (S.solo && (r === 0 || r === 180)) TS.setzen(true, r);
  if (Math.abs(d) === 180) {
    ui.style.transition = 'transform .9s cubic-bezier(.65,0,.25,1)';
    layout();
    setTimeout(() => { ui.style.transition = ''; }, 950);
  } else {
    ui.style.transition = 'opacity .24s ease, transform .5s cubic-bezier(.6,0,.4,1)';
    ui.style.opacity = '0';
    ui.style.transform = `rotate(${from + d * .5}deg) scale(.9)`;
    setTimeout(() => {
      ui.style.transition = 'none'; layout();
      ui.style.transform = `rotate(${S.ang}deg) scale(.94)`;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        ui.style.transition = 'opacity .35s ease, transform .45s cubic-bezier(.2,.8,.2,1)';
        ui.style.opacity = '1'; ui.style.transform = `rotate(${S.ang}deg)`;
        setTimeout(() => { ui.style.transition = ''; }, 480);
      }));
    }, 260);
  }
  sfx.knock();
}
function faceTouch(e) {
  if (!S.table || S.duo || e.pointerType !== 'touch') return;
  const x = e.clientX, y = e.clientY, W = innerWidth, H = innerHeight;
  const d = (S.solo ? [[H - y, 0], [y, 180]] : [[H - y, 0], [x, 90], [y, 180], [W - x, 270]]).sort((p, q) => p[0] - q[0]);
  rotateTo(d[0][1]);
}

// ---------- Detailkarte ----------
// Der Spieletisch (16:9) von oben mit Sitzplätzen: Edelstein = nötig, Messingring = kann mitspielen
const SEATS = {
  1: [[50, 58]], 2: [[50, 58], [50, 4]], 3: [[50, 58], [5, 31], [95, 31]], 4: [[50, 58], [5, 31], [50, 4], [95, 31]],
  5: [[36, 58], [64, 58], [5, 31], [50, 4], [95, 31]], 6: [[36, 58], [64, 58], [5, 31], [36, 4], [64, 4], [95, 31]]
};
// Die Grafik wird gegen die Drehung der Oberfläche zurückgedreht, damit sie immer so liegt wie der echte Tisch.
// «Du» steht immer unten: dort sitzt, wer gerade liest.
const SEAT_VB = {0: [-3, -3, 106, 68], 90: [-3, -103, 68, 106], 180: [-103, -65, 106, 68], 270: [-65, -3, 68, 106]};
function seats(p, gemId) {
  const nums = p.split(/[–-]/).map(Number), lo = nums[0], hi = Math.min(6, nums[nums.length - 1]);
  const q = ((S.ang % 360) + 360) % 360, [vx, vy, vw, vh] = SEAT_VB[q] || SEAT_VB[0], mx = vx + vw / 2, my = vy + vh;
  let s = `<svg viewBox="${vx} ${vy} ${vw} ${vh + 23}" aria-hidden="true"><g transform="rotate(${-q})">` +
    '<rect x="15" y="12" width="70" height="38" rx="3" fill="#1c0f07" stroke="#e8c670" stroke-width="1.8"/>' +
    '<rect x="19" y="16" width="62" height="30" rx="1.5" fill="#4c0c19" stroke="rgba(232,198,112,.4)" stroke-width=".8"/>';
  SEATS[hi].forEach(([x, y], k) => {
    s += k < lo ? `<circle cx="${x}" cy="${y}" r="7.4" fill="url(#gBrass)"/><circle cx="${x}" cy="${y}" r="5.2" fill="url(#${gemId})"/>`
      : `<circle cx="${x}" cy="${y}" r="6" fill="#1c0f07" stroke="#e8c670" stroke-width="2"/>`;
  });
  s += `</g><path d="M${mx - 4} ${my + 8}L${mx} ${my + 3.5}L${mx + 4} ${my + 8}Z" fill="#e8c670"/>` +
    `<text x="${mx}" y="${my + 21}" text-anchor="middle" font-size="12" font-weight="700" fill="#f4da90" font-family="Jost,Segoe UI,sans-serif">Du</text>`;
  return s + '</svg>';
}
const seatText = p => { const n = p.split(/[–-]/).map(Number); return n.length > 1 ? `${n[0]} nötig · bis ${n[n.length - 1]}` : `${n[0]} Plätze`; };
// Karte sitzt in der Hälfte des Spielers, der getippt hat (Zweier-Modus), sonst in der Mitte
function kartenLage(ti) {
  const L = S.L, oben = ti >= NG;
  const cy = S.duo ? L.m + L.f + (oben ? L.ih / 4 : L.ih * 3 / 4) : L.uh / 2;
  card.style.top = S.duo ? (cy - L.ch / 2) + 'px' : '';
  return {cy, rot: oben ? 'rotate(180deg) ' : ''};
}
function openDetail(i, ti = i) {
  if (S.det >= 0 || !S.L) return;
  const g = GAMES[i], L = S.L, T = L.tiles[ti];
  S.det = i; S.dt = ti; S.act = performance.now();
  card.querySelector('.art').innerHTML = `<svg class="emb" viewBox="0 0 100 100" aria-hidden="true">${window.ART[g.id]}</svg>`;
  card.querySelector('.art').style.setProperty('--acc', `url(#${CATS[g.c].g})`);
  card.querySelector('.cat').innerHTML = gem(CATS[g.c].g) + `<span>${CATS[g.c].n}</span>`;
  card.querySelector('h2').textContent = g.n;
  card.querySelector('.desc').textContent = g.d;
  card.querySelector('.facts').innerHTML = `<div class="fact"><b>${g.p}</b><span>Spieler</span></div><div class="fact"><b>${g.m}</b><span>Minuten</span></div>` +
    `<div class="fact seat">${seats(g.p, CATS[g.c].g)}<span>${seatText(g.p)}</span></div>`;
  ui.classList.add('det');
  card.setAttribute('aria-label', g.n);
  toast.classList.remove('show'); toast.textContent = '';
  const {cy, rot} = kartenLage(ti), ruhe = rot ? rot.trim() : 'none';
  const dx = T.ax + T.w / 2 - L.uw / 2, dy = T.ay + T.h / 2 - cy, sc = T.w / L.cw;
  tiles[ti].style.visibility = 'hidden';
  detail.classList.add('on'); detail.setAttribute('aria-hidden', 'false');
  if (S.instant) { card.style.transition = 'none'; card.style.transform = ruhe; card.style.opacity = '1'; return; }
  card.style.transition = 'none';
  card.style.transform = `translate(${dx}px,${dy}px) ${rot}scale(${sc})`; card.style.opacity = '0';
  void card.offsetWidth;
  card.style.transition = 'transform .55s cubic-bezier(.2,.85,.25,1), opacity .28s ease';
  card.style.transform = ruhe; card.style.opacity = '1';
  sfx.open();
}
function closeDetail() {
  if (S.det < 0) return;
  const i = S.det, ti = S.dt, L = S.L, T = L.tiles[ti];
  const {cy, rot} = kartenLage(ti);
  const dx = T.ax + T.w / 2 - L.uw / 2, dy = T.ay + T.h / 2 - cy, sc = T.w / L.cw;
  card.style.transition = 'transform .42s cubic-bezier(.5,0,.3,1), opacity .3s ease .12s';
  card.style.transform = `translate(${dx}px,${dy}px) ${rot}scale(${sc})`; card.style.opacity = '0';
  detail.classList.remove('on'); detail.setAttribute('aria-hidden', 'true'); ui.classList.remove('det');
  S.det = -1; S.act = performance.now();
  setTimeout(() => { if (S.dt !== ti || S.det < 0) tiles[ti].style.visibility = ''; }, 400);
  sfx.back();
}
function closeBox() {
  if (S.mode !== 'menu') return;
  if (S.det >= 0) closeDetail();
  S.mode = 'closing';
}
let toastTimer = 0;
function play() {
  const g = GAMES[S.det];
  if (g && FERTIG[g.id]) {
    sfx.bowl(262, .7);
    document.body.style.transition = 'opacity .45s ease'; document.body.style.opacity = '0';
    setTimeout(() => { TS.hin(FERTIG[g.id], S.dt >= NG); }, 420);
    return;
  }
  sfx.bowl(523, .3);
  toast.textContent = 'Noch in Arbeit – dieses Spiel bauen wir als Nächstes.';
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

// ---------- Beenden + Vollbild ----------
function beenden() {
  sfx.knock();
  document.body.style.transition = 'opacity .35s ease'; document.body.style.opacity = '0';
  setTimeout(() => {
    window.close();
    // Darf das Fenster nicht zugehen (normaler Browser-Tab): wieder einblenden, Vollbild verlassen
    setTimeout(() => { document.body.style.opacity = '1'; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }, 300);
  }, 340);
}
// Am Touch-Tisch: beim ersten Antippen Vollbild, falls Edge nicht schon im Vollbild läuft
if (navigator.maxTouchPoints > 1) addEventListener('pointerdown', () => {
  const voll = document.fullscreenElement || innerHeight >= screen.height - 2;
  if (!voll && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
}, {once: true, passive: true});

// ---------- Eingaben ----------
document.addEventListener('pointerdown', e => {
  S.act = performance.now(); ac();
  if (S.frozen) return;
  if (S.mode === 'intro' && S.t < END - .4) {
    faceTouch(e);
    if (S.t < CLOSED) S.t = CLOSED;
    S.speed = 2.2;
  } else if (S.mode === 'closed') {
    faceTouch(e);
    S.mode = 'opening'; S.speed = 1.15; sfx.knock();
  }
}, {passive: true});
grid.addEventListener('pointerdown', e => { const b = e.target.closest('.tile'); if (b) b.classList.add('press'); S.wisch = {x: e.clientX, y: e.clientY}; S.gewischt = false; });
addEventListener('pointerup', e => {
  const w = S.wisch; S.wisch = null; if (!w || S.mode !== 'menu' || S.det >= 0) return; const a = S.ang * Math.PI / 180, dx = e.clientX - w.x, dy = e.clientY - w.y, q = dx * Math.cos(a) + dy * Math.sin(a), l = -dx * Math.sin(a) + dy * Math.cos(a); if (Math.abs(q) < 60 || Math.abs(q) < Math.abs(l) * 1.4) return;
  const ly = -(w.x - innerWidth / 2) * Math.sin(a) + (w.y - innerHeight / 2) * Math.cos(a), o = S.duo && ly < 0 ? 1 : 0; S.gewischt = true; setTimeout(() => { S.gewischt = false; }, 60); blaettern(o, (q < 0 ? 1 : -1) * (o ? -1 : 1));
});
['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => grid.addEventListener(ev, () => tiles.forEach(t => t.classList.remove('press'))));
grid.addEventListener('click', e => {
  const pfeil = e.target.closest('.blatt'); if (pfeil) { if (S.mode === 'menu' && S.det < 0 && !S.gewischt) blaettern(+pfeil.dataset.o, +pfeil.dataset.d); return; }
  if (S.gewischt) return;
  const b = e.target.closest('.tile');
  if (!b || S.mode !== 'menu' || S.det >= 0) return;
  // direkt zur Startkarte des Spiels (ohne Zwischenkarte); nicht spielbare wackeln nur kurz
  const i = +b.dataset.i;
  if (FERTIG[GAMES[i].id]) { S.det = i; S.dt = tiles.indexOf(b); play(); return; }
  sfx.knock();
  const r = b.classList.contains('oben') ? 'rotate(180deg) ' : '';
  b.animate([0, -5, 5, -3, 3, 0].map(x => ({transform: r + 'translateX(' + x + 'px)'})), {duration: 380, easing: 'ease-out'});
});
$('#shade').addEventListener('click', closeDetail);
$('#btnBack').addEventListener('click', closeDetail);
$('#btnPlay').addEventListener('click', play);
btnClose.addEventListener('click', () => { sfx.knock(); closeBox(); });
btnExit.addEventListener('click', beenden);
btnRang.addEventListener('click', () => { sfx.knock(); if (window.Rangliste) window.Rangliste.zeigen(S.rot || 0); });
// Zukunft: moderne Knobelspiele im Neon-Look
btnZukunft.addEventListener('click', async () => {
  sfx.knock();
  // Sperre: erst mit dem Passwort geht es in die Zukunft
  if (window.Sperre && !(await window.Sperre.fragen({rot: S.rot || 0}))) return;
  document.body.classList.add('zurzukunft');
  setTimeout(() => TS.hin('zukunft.html'), 480);
});
// Einstellungen: womit die App beim Öffnen startet
btnWahl.addEventListener('click', () => { sfx.knock(); if (window.Einstellungen) window.Einstellungen.zeigen(S.rot || 0, () => sfx.knock()); });
btnSound.addEventListener('click', () => {
  S.sound = !S.sound; btnSound.classList.toggle('off', !S.sound);
  try { localStorage.setItem('tafelrunde.ton', S.sound ? '1' : '0'); } catch (e) { /* ohne Speicher */ }
  if (S.sound) sfx.knock();
});
knobs.forEach(k => k.addEventListener('click', () => rotateTo(+k.dataset.r)));
// Ein-/Zwei-Personen-Modus umschalten (wird gespeichert und gilt auch in allen Spielen)
function modusZeigen() {
  btnModus.classList.toggle('solo', S.solo);
  btnModus.setAttribute('aria-label', S.solo ? 'Ein-Personen-Modus, antippen für zwei Personen' : 'Zwei-Personen-Modus, antippen für eine Person');
  btnModus.querySelector('.mlab').textContent = S.solo ? 'Jetzt: eine Person' : 'Jetzt: zwei Personen';
}
btnModus.addEventListener('click', () => {
  sfx.knock();
  S.solo = !S.solo; TS.setzen(S.solo, TS.seite);
  modusZeigen();
  ui.style.transition = 'opacity .24s ease'; ui.style.opacity = '0';
  setTimeout(() => {
    if (S.solo) { S.ang = TS.seite; S.rot = TS.seite; }
    ui.style.transition = 'none'; S.lidKey = ''; layout();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      ui.style.transition = 'opacity .35s ease'; ui.style.opacity = '1';
      btnModus.classList.add('zeigen'); clearTimeout(btnModus._t); btnModus._t = setTimeout(() => btnModus.classList.remove('zeigen'), 1800);
      setTimeout(() => { ui.style.transition = ''; }, 400);
    }));
  }, 260);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeDetail();
  if (e.key === ' ' && S.mode === 'closed') { S.mode = 'opening'; S.speed = 1.15; }
});
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { buildTable(); fxSize(); layout(); }, 120); });

// ---------- Start ----------
window.__TC = (t, c, closed) => { S.frozen = true; S.t = t; S.clock = c; S.mode = closed ? 'closed' : t >= END ? 'menu' : 'intro'; S.dirty = true; render(t, c); };
window.__T = t => { S.frozen = true; S.t = t; S.clock = t; S.mode = t >= END ? 'menu' : 'intro'; S.dirty = true; render(t, t); };
async function start() {
  btnSound.classList.toggle('off', !S.sound); modusZeigen();
  if (S.solo && !Q.has('duo')) { S.ang = TS.seite; S.rot = TS.seite; }
  buildTextures(); buildTable(); fxSize();
  if (Q.has('rot')) { const r = ((+Q.get('rot') % 360) + 360) % 360; if ([0, 90, 180, 270].includes(r)) { S.ang = r; S.rot = r; } }
  if (Q.has('t')) { S.frozen = true; S.t = +Q.get('t') || 0; S.clock = S.t; S.mode = S.t >= END ? 'menu' : 'intro'; }
  const st = Q.get('state');
  if (st === 'menu' || (!Q.has('t') && matchMedia('(prefers-reduced-motion: reduce)').matches)) { S.t = END; S.mode = 'menu'; }
  if (st === 'closed') { S.t = CLOSED; S.mode = 'closed'; }
  layout();
  try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]); } catch (e) { /* weiter */ }
  S.lidKey = ''; layout();
  if (Q.has('detail') && S.mode === 'menu') { S.instant = true; openDetail(clamp(+Q.get('detail') || 0, 0, GAMES.length - 1)); S.instant = false; }
  window.__ready = true;
  prev = performance.now();
  requestAnimationFrame(loop);
}
start();
}
