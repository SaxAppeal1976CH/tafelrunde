// Eingebaute Puzzlebilder, im Browser gemalt (keine Fotodateien nötig). Jede Funktion malt in beliebiger Grösse gleich.
(function () {
'use strict';
const T = window.Tafel;
function leinwand(W, H) { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')]; }
const mix = (a, b, t) => a + (b - a) * t;

function wolke(g, x, y, s, r, hell, rand) {
  for (let i = 0; i < 18; i++) {
    const px = x + (r() - .5) * s * 3.2, py = y + (r() - .5) * s * .3, pr = s * (.25 + r() * .4);
    const gr = g.createRadialGradient(px - pr * .2, py - pr * .35, pr * .05, px, py, pr * 1.1);
    gr.addColorStop(0, hell); gr.addColorStop(.6, rand); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(px, py, pr * 2.3, pr * .75, 0, 0, 7); g.fill();
  }
}
// Bergkamm: grobe Gipfel, dann Mittelpunkt-Verschiebung
function grat(W, y0, amp, r, gipfel) {
  let p = [];
  for (let i = 0; i <= gipfel; i++) p.push([W * i / gipfel + (i && i < gipfel ? (r() - .5) * W / gipfel * .5 : 0), y0 - amp * (i % 2 ? .55 + r() * .45 : r() * .35)]);
  let a = amp * .35;
  for (let k = 0; k < 6; k++) {
    const n = [p[0]];
    for (let i = 1; i < p.length; i++) { const [x1, y1] = p[i - 1], [x2, y2] = p[i]; n.push([(x1 + x2) / 2, (y1 + y2) / 2 + (r() - .5) * a], p[i]); }
    p = n; a *= .5;
  }
  p.gipfel = [];
  for (let i = 1; i <= gipfel; i += 2) p.gipfel.push(p[i * 64]);
  return p;
}
function berg(g, W, boden, pts, farbe, schnee, licht, s) {
  const pfad = new Path2D(); pfad.moveTo(0, boden); pts.forEach(([x, y]) => pfad.lineTo(x, y)); pfad.lineTo(W, boden); pfad.closePath();
  const top = Math.min(...pts.map(p => p[1]));
  const gr = g.createLinearGradient(0, top, 0, boden); gr.addColorStop(0, farbe[0]); gr.addColorStop(1, farbe[1]);
  g.fillStyle = gr; g.fill(pfad);
  g.save(); g.clip(pfad);
  if (schnee) {
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    pts.forEach(([x, y]) => g.lineTo(x, y));
    for (let i = pts.length - 1; i >= 0; i--) { const [x, y] = pts[i], d = Math.max(0, schnee - y) * (.72 + .22 * Math.sin(x * .013 / s) + .06 * Math.sin(x * .09 / s)); g.lineTo(x, y + d); }
    g.closePath();
    const sg = g.createLinearGradient(0, top, 0, schnee); sg.addColorStop(0, '#fffaf2'); sg.addColorStop(1, '#d7dfee');
    g.fillStyle = sg; g.fill();
  }
  // Licht von rechts: linke Flanke jedes Gipfels im Schatten (Grat bis zur Fallinie)
  const r = T.rng(Math.round(boden + pts.length));
  (pts.gipfel || []).forEach(gp => {
    const k = pts.indexOf(gp);
    let li = k; while (li > 0 && pts[li - 1][1] >= pts[li][1] - 2 * s) li--;
    const linie = [[gp[0], gp[1]]];
    for (let j = 1; j <= 8; j++) { const t = j / 8; linie.push([gp[0] + (r() - .35) * 26 * s + t * (pts[li][0] - gp[0]) * .25, gp[1] + (boden - gp[1]) * t]); }
    g.beginPath(); g.moveTo(pts[li][0] + (gp[0] - pts[li][0]) * .4, boden);
    for (let i = li; i <= k; i++) g.lineTo(pts[i][0], pts[i][1]);
    linie.forEach(([x, y]) => g.lineTo(x, y));
    g.closePath();
    const sg = g.createLinearGradient(0, gp[1], 0, boden); sg.addColorStop(0, `rgba(12,18,48,${(.34 * licht).toFixed(2)})`); sg.addColorStop(1, `rgba(12,18,48,${(.12 * licht).toFixed(2)})`);
    g.fillStyle = sg; g.fill();
  });
  const dunst = g.createLinearGradient(0, boden - (boden - Math.min(...pts.map(p => p[1]))) * .5, 0, boden); dunst.addColorStop(0, 'rgba(200,190,210,0)'); dunst.addColorStop(1, 'rgba(200,190,210,.22)');
  g.fillStyle = dunst; g.fillRect(0, 0, W, boden);
  g.restore();
}
function tanne(g, x, y, h, f) {
  g.fillStyle = f; g.beginPath();
  for (let k = 0; k < 3; k++) { const t = y - h * k * .28, b = h * (.36 - k * .08); g.moveTo(x - b, t); g.lineTo(x, t - h * .5); g.lineTo(x + b, t); }
  g.fill(); g.fillRect(x - h * .03, y - h * .02, h * .06, h * .1);
}

// ---------- 1) Bergsee bei Abendsonne ----------
function bergsee(W, H) {
  const [c, g] = leinwand(W, H), r = T.rng(11), s = W / 1500, hz = H * .58;
  const sky = g.createLinearGradient(0, 0, 0, hz);
  sky.addColorStop(0, '#1b3466'); sky.addColorStop(.35, '#4f73a8'); sky.addColorStop(.7, '#e6a57e'); sky.addColorStop(1, '#ffd39a');
  g.fillStyle = sky; g.fillRect(0, 0, W, hz);
  const sx = W * .7, sy = hz * .7;
  let gl = g.createRadialGradient(sx, sy, 0, sx, sy, W * .35); gl.addColorStop(0, 'rgba(255,240,190,.95)'); gl.addColorStop(.12, 'rgba(255,214,140,.6)'); gl.addColorStop(1, 'rgba(255,180,120,0)');
  g.fillStyle = gl; g.fillRect(0, 0, W, hz);
  g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(sx, sy, 34 * s, 0, 7); g.fill();
  [[.12, .14, 70], [.38, .09, 55], [.86, .2, 60], [.55, .24, 45], [.22, .3, 40]].forEach(([x, y, z]) => wolke(g, W * x, H * y, z * s, r, 'rgba(255,238,228,.55)', 'rgba(246,186,166,.28)'));
  berg(g, W, hz, grat(W, hz * .62, hz * .5, r, 7), ['#8494bf', '#9ba5c6'], hz * .42, .8, s);
  berg(g, W, hz, grat(W, hz * .8, hz * .42, r, 6), ['#55658e', '#6f7aa0'], hz * .56, 1, s);
  berg(g, W, hz, grat(W, hz * .95, hz * .2, r, 9), ['#2f4a44', '#3b5a48'], 0, .8, s);
  // Waldsaum und Chalet am Ufer
  for (let x = -10; x < W + 10; x += (5 + r() * 9) * s) {
    if (x > W * .55 && x < W * .66) continue;
    tanne(g, x, hz + 2 * s, (26 + r() * 46) * s, r() < .5 ? '#16301f' : '#1d3a26');
  }
  const hx = W * .6, hy = hz + 2 * s, hw = 70 * s, hh = 40 * s;
  g.fillStyle = '#7a4a28'; g.fillRect(hx - hw / 2, hy - hh, hw, hh);
  g.fillStyle = '#a0331f'; g.beginPath(); g.moveTo(hx - hw * .66, hy - hh); g.lineTo(hx, hy - hh * 1.9); g.lineTo(hx + hw * .66, hy - hh); g.fill();
  g.fillStyle = '#ffd77a'; [[-.3, -.6], [.1, -.6], [-.3, -.25], [.1, -.25]].forEach(([a, b]) => g.fillRect(hx + hw * a, hy + hh * b, hw * .16, hh * .2));
  g.fillStyle = '#f2efe8'; g.fillRect(hx + hw * .5, hy - hh * 1.5, 6 * s, hh * .5);
  // Spiegelung
  const rh = H - hz;
  g.save(); g.translate(0, hz * 2); g.scale(1, -1);
  g.drawImage(c, 0, hz - rh, W, rh, 0, hz - rh, W, rh);
  g.restore();
  const wg = g.createLinearGradient(0, hz, 0, H); wg.addColorStop(0, 'rgba(30,60,90,.35)'); wg.addColorStop(1, 'rgba(10,30,55,.8)');
  g.fillStyle = wg; g.fillRect(0, hz, W, rh);
  for (let i = 0; i < 900; i++) {
    const y = hz + Math.pow(r(), 1.6) * rh, x = r() * W, l = (8 + r() * 40) * s * (1 + (y - hz) / rh);
    const nah = Math.abs(x - sx) < W * .08 * (1 + (y - hz) / rh);
    g.strokeStyle = nah ? `rgba(255,226,160,${(.35 + r() * .5).toFixed(2)})` : `rgba(220,235,255,${(.05 + r() * .12).toFixed(2)})`;
    g.lineWidth = (1 + r() * 1.5) * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.stroke();
  }
  // Ruderboot
  const bx = W * .76, by = H * .8;
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(bx, by + 10 * s, 95 * s, 10 * s, 0, 0, 7); g.fill();
  const rumpf = () => { g.beginPath(); g.moveTo(bx - 105 * s, by - 14 * s); g.lineTo(bx + 105 * s, by - 14 * s); g.quadraticCurveTo(bx + 88 * s, by + 12 * s, bx + 60 * s, by + 14 * s); g.lineTo(bx - 60 * s, by + 14 * s); g.quadraticCurveTo(bx - 88 * s, by + 12 * s, bx - 105 * s, by - 14 * s); };
  g.save(); g.translate(0, (by + 14 * s) * 2); g.scale(1, -1); g.globalAlpha = .25; g.fillStyle = '#b8381e'; rumpf(); g.fill(); g.restore();
  const hg = g.createLinearGradient(0, by - 14 * s, 0, by + 14 * s); hg.addColorStop(0, '#d2482a'); hg.addColorStop(1, '#7c2210');
  g.fillStyle = hg; rumpf(); g.fill();
  g.fillStyle = '#f0e6cc'; g.fillRect(bx - 106 * s, by - 18 * s, 212 * s, 6 * s);
  g.strokeStyle = '#6b4424'; g.lineWidth = 5 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx - 30 * s, by - 20 * s); g.lineTo(bx - 135 * s, by + 22 * s); g.moveTo(bx + 30 * s, by - 20 * s); g.lineTo(bx + 140 * s, by + 24 * s); g.stroke();
  // Wiese vorne links mit Blumen und Steg
  g.fillStyle = '#5c3b22'; for (let i = 0; i < 7; i++) g.fillRect(W * .2 + i * 44 * s, H * .86, 40 * s, 12 * s);
  g.fillStyle = '#3f2814'; for (let i = 0; i < 3; i++) g.fillRect(W * .2 + i * 130 * s + 10 * s, H * .86, 8 * s, H * .1);
  const wi = new Path2D(); wi.moveTo(0, H * .74); wi.quadraticCurveTo(W * .14, H * .76, W * .3, H); wi.lineTo(0, H); wi.closePath();
  const gg = g.createLinearGradient(0, H * .74, 0, H); gg.addColorStop(0, '#5f8a3a'); gg.addColorStop(1, '#2d5220'); g.fillStyle = gg; g.fill(wi);
  g.save(); g.clip(wi);
  for (let i = 0; i < 1400; i++) { const x = r() * W * .32, y = H * .73 + r() * H * .27, l = (6 + r() * 14) * s; g.strokeStyle = r() < .5 ? '#86b04c' : '#3c6a28'; g.lineWidth = 1.3 * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 6 * s, y - l); g.stroke(); }
  const blu = ['#ffe14d', '#ffffff', '#ff7aa8', '#b38bff', '#ff9f3a'];
  for (let i = 0; i < 260; i++) { const x = r() * W * .3, y = H * .76 + r() * H * .24; g.fillStyle = blu[(r() * 5) | 0]; g.beginPath(); g.arc(x, y, (2 + r() * 3.5) * s, 0, 7); g.fill(); }
  g.restore();
  return c;
}

// ---------- 2) Rosenfenster aus Glas ----------
function fenster(W, H) {
  const [c, g] = leinwand(W, H), s = W / 1500, r = T.rng(7), nz = T.vnoise(19);
  const gap = 62 * s, nx = Math.ceil(W / gap) + 2, ny = Math.ceil(H / gap) + 2, P = [];
  const cx = W / 2, cy = H / 2;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) P.push([(i - .5 + r()) * gap, (j - .5 + r()) * gap]);
  const PAL = [[22, 60, 160], [170, 22, 40], [232, 168, 30], [24, 130, 80], [110, 40, 150], [20, 150, 170], [215, 90, 20], [40, 90, 200]];
  const ringe = [.1, .19, .3, .43, .58].map(k => k * H);
  const farbe = P.map(([x, y]) => {
    const dx = x - cx, dy = y - cy, rr = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    let ring = ringe.findIndex(R => rr < R); if (ring < 0) ring = 5 + ((Math.abs(dx) / W * 4) | 0);
    const sek = Math.floor(((a / Math.PI + 1) / 2) * (ring < 5 ? 6 + ring * 4 : 8) + (ring % 2) * .5);
    const k = (ring * 3 + sek * (ring % 2 ? 1 : 2) + (ring > 4 ? sek : 0)) % PAL.length;
    const v = .8 + r() * .4;
    return PAL[k].map(q => Math.min(255, q * v));
  });
  const img = g.createImageData(W, H), D = img.data, blei = 4.2 * s, kreisB = 5 * s;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const gi = Math.floor(x / gap + .5), gj = Math.floor(y / gap + .5);
    let d1 = 1e9, d2 = 1e9, b1 = 0;
    for (let j = gj - 1; j <= gj + 1; j++) for (let i = gi - 1; i <= gi + 1; i++) {
      if (i < 0 || j < 0 || i >= nx || j >= ny) continue;
      const q = P[j * nx + i], d = (q[0] - x) * (q[0] - x) + (q[1] - y) * (q[1] - y);
      if (d < d1) { d2 = d1; d1 = d; b1 = j * nx + i; } else if (d < d2) d2 = d;
    }
    const k = (y * W + x) * 4, kante = Math.sqrt(d2) - Math.sqrt(d1);
    const rr = Math.hypot(x - cx, y - cy);
    let ring = 1e9; for (const R of ringe) ring = Math.min(ring, Math.abs(rr - R));
    if (kante < blei || ring < kreisB) {
      const t = Math.min(kante / blei, ring / kreisB);
      const v = 28 + 40 * Math.max(0, 1 - Math.abs(t - .35) * 3);
      D[k] = v; D[k + 1] = v * .95; D[k + 2] = v * .9; D[k + 3] = 255;
      continue;
    }
    const f = farbe[b1], licht = 1.15 - rr / (W * .9) * .55, m = .78 + nz(x / (18 * s), y / (18 * s)) * .38 + nz(x / (5 * s), y / (5 * s)) * .08;
    D[k] = Math.min(255, f[0] * licht * m + 12); D[k + 1] = Math.min(255, f[1] * licht * m + 10); D[k + 2] = Math.min(255, f[2] * licht * m + 8); D[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  // Mitte: goldene Rosette
  g.save(); g.translate(cx, cy);
  for (let i = 0; i < 12; i++) {
    g.rotate(Math.PI / 6);
    const gr = g.createLinearGradient(0, 0, 0, -ringe[0] * .9); gr.addColorStop(0, '#fff2b0'); gr.addColorStop(1, '#d08a18');
    g.fillStyle = gr; g.strokeStyle = '#2a2420'; g.lineWidth = 3 * s;
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(ringe[0] * .35, -ringe[0] * .5, 0, -ringe[0] * .92); g.quadraticCurveTo(-ringe[0] * .35, -ringe[0] * .5, 0, 0); g.fill(); g.stroke();
  }
  g.fillStyle = '#b3162c'; g.beginPath(); g.arc(0, 0, ringe[0] * .2, 0, 7); g.fill(); g.stroke();
  g.restore();
  const lg = g.createRadialGradient(cx * .8, cy * .6, 0, cx, cy, W * .75); lg.addColorStop(0, 'rgba(255,250,230,.16)'); lg.addColorStop(1, 'rgba(0,0,0,.25)');
  g.fillStyle = lg; g.fillRect(0, 0, W, H);
  return c;
}

// ---------- 3) Ballonfahrt über Hügeln ----------
function ballon(g, x, y, R, farben, s) {
  const env = new Path2D();
  env.moveTo(x, y + R * 1.25);
  env.bezierCurveTo(x - R * .5, y + R * .95, x - R * 1.05, y + R * .4, x - R, y - R * .1);
  env.bezierCurveTo(x - R * .95, y - R * .85, x - R * .45, y - R * 1.1, x, y - R * 1.1);
  env.bezierCurveTo(x + R * .45, y - R * 1.1, x + R * .95, y - R * .85, x + R, y - R * .1);
  env.bezierCurveTo(x + R * 1.05, y + R * .4, x + R * .5, y + R * .95, x, y + R * 1.25);
  g.save(); g.clip(env);
  const n = 10;
  for (let i = 0; i < n; i++) {
    // gebogene Bahnen: Ellipsen-Ausschnitte mit wachsender Breite
    const a0 = -1 + i * 2 / n, a1 = a0 + 2 / n;
    g.fillStyle = farben[i % farben.length];
    g.beginPath();
    g.moveTo(x, y - R * 1.2);
    g.bezierCurveTo(x + a0 * R * 1.5, y - R * 1.1, x + a0 * R * 1.5, y + R * .7, x, y + R * 1.3);
    g.bezierCurveTo(x + a1 * R * 1.5, y + R * .7, x + a1 * R * 1.5, y - R * 1.1, x, y - R * 1.2);
    g.fill();
  }
  g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(x - R * 1.2, y + R * .15, R * 2.4, R * .12);
  const sh = g.createRadialGradient(x - R * .4, y - R * .5, R * .1, x, y, R * 1.4);
  sh.addColorStop(0, 'rgba(255,255,255,.45)'); sh.addColorStop(.5, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,30,.45)');
  g.fillStyle = sh; g.fillRect(x - R * 1.3, y - R * 1.3, R * 2.6, R * 2.7);
  g.restore();
  g.strokeStyle = '#4a3420'; g.lineWidth = Math.max(1, 1.4 * s);
  g.beginPath(); g.moveTo(x - R * .32, y + R * 1.12); g.lineTo(x - R * .2, y + R * 1.55); g.moveTo(x + R * .32, y + R * 1.12); g.lineTo(x + R * .2, y + R * 1.55); g.stroke();
  g.fillStyle = '#8a5a2c'; g.fillRect(x - R * .22, y + R * 1.55, R * .44, R * .3);
  g.fillStyle = '#6a4220'; g.fillRect(x - R * .22, y + R * 1.55, R * .44, R * .06);
}
function ballone(W, H) {
  const [c, g] = leinwand(W, H), r = T.rng(23), s = W / 1500, hz = H * .55;
  const sky = g.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, '#3d8fd6'); sky.addColorStop(.6, '#8cc8ef'); sky.addColorStop(1, '#e4f4ff');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  [[.15, .12, 60], [.5, .08, 50], [.8, .16, 70], [.32, .3, 45], [.68, .36, 40]].forEach(([x, y, z]) => wolke(g, W * x, H * y, z * s, r, 'rgba(255,255,255,.98)', 'rgba(220,232,250,.7)'));
  // Hügelketten mit Feldern
  const kette = (y0, amp, f0, f1, felder, seed) => {
    const rr = T.rng(seed), pfad = new Path2D(); pfad.moveTo(0, H);
    const ph = rr() * 6, ph2 = rr() * 6;
    const hy = x => y0 - amp * (Math.sin(x / W * 5 + ph) * .6 + Math.sin(x / W * 11 + ph2) * .3);
    for (let x = 0; x < W; x += 8 * s) pfad.lineTo(x, hy(x));
    pfad.lineTo(W, hy(W));
    pfad.lineTo(W, H); pfad.closePath();
    const gr = g.createLinearGradient(0, y0 - amp, 0, H); gr.addColorStop(0, f0); gr.addColorStop(1, f1);
    g.fillStyle = gr; g.fill(pfad);
    if (felder) {
      // Flickenteppich aus Feldern, der Hügelform folgend; Hecken mit Bäumen dazwischen
      g.save(); g.clip(pfad);
      const fc = ['#9cc256', '#c4d35c', '#ecd23e', '#7fae4a', '#b79d58', '#5f9440', '#d9c24a', '#8db94e'];
      let o = -amp * .2, bh = 14 * s;
      while (hy(0) + o < H + 40 * s) {
        const o2 = o + bh;
        let x = -rr() * 200 * s;
        while (x < W) {
          const w = (110 + rr() * 230) * s * (1 + o / (H - y0)), x2 = x + w;
          g.fillStyle = fc[(rr() * fc.length) | 0];
          g.beginPath(); g.moveTo(x, hy(x) + o);
          for (let k = x; k <= x2; k += 10 * s) g.lineTo(k, hy(k) + o);
          g.lineTo(x2, hy(x2) + o2);
          for (let k = x2; k >= x; k -= 10 * s) g.lineTo(k, hy(k) + o2);
          g.closePath(); g.fill();
          g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1.2 * s;
          for (let k = o + 3 * s; k < o2; k += 5 * s) { g.beginPath(); g.moveTo(x, hy(x) + k); g.lineTo(x2, hy(x2) + k); g.stroke(); }
          g.strokeStyle = '#335f22'; g.lineWidth = 2.4 * s; g.beginPath(); g.moveTo(x2, hy(x2) + o); g.lineTo(x2, hy(x2) + o2); g.stroke();
          x = x2;
        }
        g.strokeStyle = '#335f22'; g.lineWidth = 2.6 * s; g.beginPath();
        for (let k = 0; k <= W; k += 10 * s) k ? g.lineTo(k, hy(k) + o2) : g.moveTo(k, hy(k) + o2);
        g.stroke();
        for (let i = 0; i < 6; i++) { const tx = rr() * W, ty = hy(tx) + o2, tr = (3 + rr() * 5) * s * (1 + o / (H - y0) * 2); g.fillStyle = '#2b5420'; g.beginPath(); g.arc(tx, ty - tr * .6, tr, 0, 7); g.fill(); }
        o = o2; bh *= 1.32;
      }
      g.restore();
    }
  };
  kette(hz, 40 * s, '#8fb3c8', '#a9c6c9', 0, 3);
  kette(hz + 50 * s, 60 * s, '#6f9a5a', '#86ad5c', 18, 5);
  // Dorf mit Kirche auf dem mittleren Hügel
  const dx = W * .3, dy = hz + 40 * s;
  for (let i = 0; i < 9; i++) {
    const x = dx + (i - 4) * 34 * s + (r() - .5) * 10 * s, y = dy + (r() - .5) * 18 * s, w = (22 + r() * 10) * s, h = (16 + r() * 8) * s;
    g.fillStyle = r() < .5 ? '#f3ead8' : '#e8d6b4'; g.fillRect(x - w / 2, y - h, w, h);
    g.fillStyle = '#b5382a'; g.beginPath(); g.moveTo(x - w * .62, y - h); g.lineTo(x, y - h * 1.75); g.lineTo(x + w * .62, y - h); g.fill();
  }
  g.fillStyle = '#efe6d2'; g.fillRect(dx + 150 * s, dy - 90 * s, 22 * s, 90 * s);
  g.fillStyle = '#3c5a7a'; g.beginPath(); g.moveTo(dx + 146 * s, dy - 90 * s); g.lineTo(dx + 161 * s, dy - 140 * s); g.lineTo(dx + 176 * s, dy - 90 * s); g.fill();
  kette(hz + 170 * s, 70 * s, '#5a8c3e', '#2f5e24', 26, 9);
  // Ballone
  const B = [[.18, .3, 70, ['#e63946', '#f1faee', '#e63946', '#ffb703']], [.47, .2, 95, ['#ffb703', '#fb8500', '#219ebc', '#ffb703', '#8ecae6']],
    [.74, .32, 60, ['#2a9d8f', '#e9c46a', '#f4a261', '#e76f51']], [.88, .12, 42, ['#7b2cbf', '#ffd6ff', '#c77dff']], [.32, .1, 34, ['#06d6a0', '#ffffff', '#118ab2']],
    [.62, .55, 52, ['#d62828', '#fcbf49', '#003049', '#f77f00']]];
  B.forEach(([x, y, R, f]) => ballon(g, W * x, H * y, R * s, f, s));
  // Vögel
  g.strokeStyle = '#2a3a4a'; g.lineWidth = 2 * s;
  for (let i = 0; i < 7; i++) { const x = W * (.05 + r() * .3), y = H * (.18 + r() * .2), w = (8 + r() * 6) * s; g.beginPath(); g.moveTo(x - w, y - w * .4); g.quadraticCurveTo(x - w * .4, y - w * .6, x, y); g.quadraticCurveTo(x + w * .4, y - w * .6, x + w, y - w * .4); g.stroke(); }
  return c;
}

window.PuzzleBilder = [
  {id: 'bergsee', n: 'Bergsee', f: bergsee},
  {id: 'fenster', n: 'Rosenfenster', f: fenster},
  {id: 'ballone', n: 'Ballonfahrt', f: ballone}
];
})();
