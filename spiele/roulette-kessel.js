// Roulette-Kessel auf Canvas: feste Schale aus Holz, drehender Zahlenkranz, Kugel mit Bahn, Einfall und Hüpfern.
(function () {
'use strict';
const {KESSEL, farbe} = window.Roulette, TAU = Math.PI * 2, SEG = TAU / 37, F = {r: ['#c8262c', '#7d1016'], s: ['#26262c', '#08080b'], g: ['#1f8f56', '#0a4a2a']};
const leinwand = d => { const c = document.createElement('canvas'); c.width = c.height = d; return c; };
const ring = (g, m, a, b, f) => { g.beginPath(); g.arc(m, m, a, 0, TAU); g.arc(m, m, b, 0, TAU, true); g.fillStyle = f; g.fill(); };
function gold(g, m, w = 0) { const v = g.createConicGradient ? g.createConicGradient(w, m, m) : null; if (!v) return '#d9ac50'; [['0', '#8a5a1a'], ['.12', '#ffe9a8'], ['.25', '#b67c28'], ['.4', '#f6d27a'], ['.55', '#7c4e14'], ['.7', '#ffe39a'], ['.85', '#a56c20'], ['1', '#8a5a1a']].forEach(([p, c]) => v.addColorStop(+p, c)); return v; }
function schale(d) {
  const c = leinwand(d), g = c.getContext('2d'), m = d / 2, R = m * .985; let v = g.createRadialGradient(m * .8, m * .7, R * .3, m, m, R); v.addColorStop(0, '#8a4a20'); v.addColorStop(.75, '#5a2a10'); v.addColorStop(.9, '#7a3f1a'); v.addColorStop(1, '#2c1206'); g.beginPath(); g.arc(m, m, R, 0, TAU); g.fillStyle = v; g.fill();
  // Maserung
  g.save(); g.clip(); for (let i = 0; i < 90; i++) { const y = d * (i / 90), w = Math.sin(i * 1.7) * d * .012; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(d * .3, y + w * 2, d * .6, y - w * 3, d, y + w); g.strokeStyle = i % 3 ? 'rgba(30,10,2,.16)' : 'rgba(255,190,120,.08)'; g.lineWidth = d * (.001 + (i % 5) * .0008); g.stroke(); } g.restore();
  ring(g, m, R * .955, R * .94, gold(g, m)); v = g.createRadialGradient(m, m, R * .78, m, m, R * .94); v.addColorStop(0, '#2a1006'); v.addColorStop(.45, '#7a401c'); v.addColorStop(.8, '#4a220c'); v.addColorStop(1, '#1c0a03'); ring(g, m, R * .94, R * .78, v);
  for (let i = 0; i < 8; i++) { g.save(); g.translate(m, m); g.rotate(i * TAU / 8 + .2); g.translate(R * .845, 0); if (i % 2) g.rotate(Math.PI / 2); const a = R * .034, b = R * .013; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = R * .015; g.shadowOffsetY = R * .008; g.beginPath(); g.moveTo(-a, 0); g.lineTo(0, -b); g.lineTo(a, 0); g.lineTo(0, b); g.closePath(); g.fillStyle = '#c8963c'; g.fill(); g.shadowColor = 'transparent'; g.beginPath(); g.moveTo(-a, 0); g.lineTo(0, -b); g.lineTo(a, 0); g.closePath(); g.fillStyle = '#ffe6a4'; g.fill(); g.restore(); }
  ring(g, m, R * .787, R * .772, gold(g, m, 1)); return c;
}
function kranz(d) {
  const c = leinwand(d), g = c.getContext('2d'), m = d / 2, R = m * .985; g.translate(m, m);
  KESSEL.forEach((n, i) => { const f = F[farbe(n)], a = i * SEG - SEG / 2, sekt = (r0, r1, v) => { g.beginPath(); g.arc(0, 0, r1, a, a + SEG); g.arc(0, 0, r0, a + SEG, a, true); g.closePath(); g.fillStyle = v; g.fill(); };
    let v = g.createRadialGradient(0, 0, R * .645, 0, 0, R * .775); v.addColorStop(0, f[1]); v.addColorStop(.5, f[0]); v.addColorStop(1, f[1]); sekt(R * .645, R * .775, v); v = g.createRadialGradient(0, 0, R * .5, 0, 0, R * .645); v.addColorStop(0, f[1]); v.addColorStop(.35, f[0]); v.addColorStop(1, '#050304'); sekt(R * .5, R * .645, v);
    g.save(); g.rotate(i * SEG); g.translate(R * .712, 0); g.rotate(Math.PI / 2); g.fillStyle = '#fff8e2'; g.font = `600 ${R * .082}px Jost,Arial,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 0, R * .004); g.restore(); });
  g.lineCap = 'round'; for (let i = 0; i < 37; i++) { const a = i * SEG - SEG / 2, x = Math.cos(a), y = Math.sin(a); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = R * .014; g.beginPath(); g.moveTo(x * R * .5, y * R * .5); g.lineTo(x * R * .645, y * R * .645); g.stroke(); g.strokeStyle = '#e8c272'; g.lineWidth = R * .006; g.stroke(); g.lineWidth = R * .003; g.beginPath(); g.moveTo(x * R * .645, y * R * .645); g.lineTo(x * R * .775, y * R * .775); g.stroke(); }
  g.setTransform(1, 0, 0, 1, 0, 0); ring(g, m, R * .65, R * .638, gold(g, m)); ring(g, m, R * .505, R * .488, gold(g, m, 2));
  let v = g.createRadialGradient(m, m, 0, m, m, R * .49); v.addColorStop(0, '#a8602c'); v.addColorStop(.6, '#6a3414'); v.addColorStop(1, '#2e1306'); ring(g, m, R * .488, 0, v); g.save(); g.translate(m, m); for (let i = 0; i < 24; i++) { g.rotate(TAU / 24); g.beginPath(); g.moveTo(R * .1, 0); g.lineTo(R * .47, -R * .055); g.lineTo(R * .47, R * .055); g.closePath(); g.fillStyle = i % 2 ? 'rgba(255,200,130,.09)' : 'rgba(20,6,0,.16)'; g.fill(); }
  // Drehkreuz
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = R * .03; for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.fillStyle = '#d6a648'; g.beginPath(); g.moveTo(0, -R * .024); g.lineTo(R * .27, -R * .012); g.lineTo(R * .27, R * .012); g.lineTo(0, R * .024); g.closePath(); g.fill(); g.beginPath(); g.arc(R * .285, 0, R * .032, 0, TAU); g.fillStyle = '#f0cc78'; g.fill(); } g.restore(); return c;
}
function licht(d) { const c = leinwand(d), g = c.getContext('2d'), m = d / 2, R = m * .985; let v = g.createLinearGradient(0, 0, d, d); v.addColorStop(0, 'rgba(255,240,210,.30)'); v.addColorStop(.4, 'rgba(255,240,210,0)'); v.addColorStop(.65, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.42)'); ring(g, m, R, 0, v);
  // Nabe
  [[.12, '#7a4c14'], [.112, '#f0c870'], [.075, '#a87024'], [.068, '#ffe7a6'], [.034, '#c08a34']].forEach(([r, f]) => { const q = g.createRadialGradient(m - R * r * .4, m - R * r * .5, 0, m, m, R * r); q.addColorStop(0, '#fff6d2'); q.addColorStop(.45, f); q.addColorStop(1, '#5a3408'); g.beginPath(); g.arc(m, m, R * r, 0, TAU); g.fillStyle = q; g.fill(); }); return c; }

class Kessel {
  constructor(canvas) { this.c = canvas; this.g = canvas.getContext('2d'); this.w = Math.random() * TAU; this.lauf = null; this.liegt = null; this.d = 0; this.zeit = 0; }
  groesse(px) { const d = Math.round(px * Math.min(2, devicePixelRatio || 1)); if (d === this.d || d < 20) return; this.d = this.c.width = this.c.height = d; this.s = schale(d); this.k = kranz(d); this.l = licht(d); this.malen(); }
  // Zahl steht vorher fest (echter Zufall), die Bahn wird so gelegt, dass die Kugel genau dort liegen bleibt
  drehen(zahl, dauer, ton) { const T1 = dauer * .74, hops = 3 + Math.floor(Math.random() * 3), i = KESSEL.indexOf(zahl); this.liegt = null; return new Promise(fertig => { this.lauf = {i, t: 0, dauer, T1, hops, w0: this.w, runden: 7 + Math.random() * 2, ton, letzt: 0, hop: 0, fertig}; }); }
  winkel(t) { const L = this.lauf; return L.w0 + 2.1 * t - .85 * t * t / L.dauer; }
  schritt(dt) {
    const L = this.lauf; if (!L) { this.w += dt * .4; return; } L.t += dt; const t = Math.min(L.t, L.dauer); this.w = this.winkel(t); let a, r;
    if (t < L.T1) { const s = t / L.T1, ziel = this.winkel(L.T1) + (L.i - L.hops) * SEG; a = ziel + L.runden * TAU * Math.pow(1 - s, 1.9); r = .895 - (s > .7 ? .31 * Math.pow((s - .7) / .3, 1.7) : 0) + (s > .84 ? .02 * Math.abs(Math.sin((s - .84) * 62)) : 0); const k = Math.floor(a / (TAU / 8)); if (k !== L.letzt) { L.letzt = k; L.ton('bahn', 1 - s); } }
    else { const s = (t - L.T1) / (L.dauer - L.T1), h = Math.min(L.hops, s * 1.25 * L.hops), n = Math.floor(h), f = h - n, e = n >= L.hops ? 0 : 1; a = this.w + (L.i - L.hops + n + (e ? f * f * (3 - 2 * f) : 0)) * SEG; r = .585 + (e ? .085 * Math.sin(f * Math.PI) * (1 - n / (L.hops + 1)) : 0); if (n !== L.hop) { L.hop = n; L.ton('hop', 1 - n / (L.hops + 1)); } }
    this.kugel = [a, r]; if (L.t >= L.dauer) { this.liegt = L.i; this.lauf = null; L.fertig(); }
  }
  malen() {
    const g = this.g, d = this.d, m = d / 2, R = m * .985; if (!d) return; g.clearRect(0, 0, d, d); g.drawImage(this.s, 0, 0); g.save(); g.translate(m, m); g.rotate(this.w); g.drawImage(this.k, -m, -m); g.restore(); g.drawImage(this.l, 0, 0);
    const p = this.lauf ? this.kugel : this.liegt != null ? [this.w + this.liegt * SEG, .585] : null; if (!p) return; const x = m + Math.cos(p[0]) * R * p[1], y = m + Math.sin(p[0]) * R * p[1], q = R * .029; g.beginPath(); g.arc(x + q * .4, y + q * .55, q * 1.05, 0, TAU); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill(); const v = g.createRadialGradient(x - q * .4, y - q * .45, q * .05, x, y, q); v.addColorStop(0, '#fff'); v.addColorStop(.6, '#e9ebf0'); v.addColorStop(1, '#8b90a0'); g.beginPath(); g.arc(x, y, q, 0, TAU); g.fillStyle = v; g.fill();
  }
}
window.RouletteKessel = Kessel;
})();
