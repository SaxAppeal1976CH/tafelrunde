// Wissen · Meer: Formen bauen (Leiber, Flossen, Fangarme) und unter Wasser zeichnen (WebGL 2).
// Modelle schauen nach +x, oben ist +y. Die Welt wird nach unten tiefer (y negativ), die Kamera blickt nach -z.
(function () {
'use strict';
const PI = Math.PI, sin = Math.sin, cos = Math.cos, hyp = Math.hypot;
const klemm = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, st = (a, b, x) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const eins = a => { const l = hyp(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], weg = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

// ---------- Matrizen (spaltenweise) ----------
const M = {
  ein: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mal(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  ort: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1], mass: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
  dz(a) { const c = cos(a), s = sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }, dy(a) { const c = cos(a), s = sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; }, dx(a) { const c = cos(a), s = sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
  kette: (...l) => l.reduce((a, b) => M.mal(a, b)), punkt: (m, p) => [0, 1, 2].map(i => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i]),
  sicht(fov, as, n, f, ox = 0, oy = 0) { const t = 1 / Math.tan(fov / 2); return [t / as, 0, 0, 0, 0, t, 0, 0, -ox, -oy, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; },
  blick(e, z, o = [0, 1, 0]) { const f = eins(weg(z, e)), s = eins(kreuz(f, o)), u = kreuz(s, f), d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; return [s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -d(s, e), -d(u, e), d(f, e), 1]; }
};

// ---------- Zufall und Rauschen ----------
const zufall = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const PERM = (() => { const r = zufall(4711), p = Array.from({length: 256}, (_, i) => i); for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return new Uint8Array(p.concat(p)); })();
function rau(x, y, z = 0) { // glattes Rauschen −1…1
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = t => t * t * (3 - 2 * t), a = x - X, b = y - Y, c = z - Z, u = f(a), v = f(b), w = f(c), h = (i, j, k) => PERM[PERM[PERM[(X + i) & 255] + ((Y + j) & 255)] + ((Z + k) & 255)] / 127.5 - 1;
  return mix(mix(mix(h(0, 0, 0), h(1, 0, 0), u), mix(h(0, 1, 0), h(1, 1, 0), u), v), mix(mix(h(0, 0, 1), h(1, 0, 1), u), mix(h(0, 1, 1), h(1, 1, 1), u), v), w);
}
const fbm = (x, y, z = 0, n = 4) => { let s = 0, a = .5, k = 1; for (let i = 0; i < n; i++) { s += a * rau(x * k, y * k, z * k + i * 7.3); a *= .5; k *= 2.03; } return s; };
// Zellen (Schuppen, Flecken): Abstand zur nächsten Zellmitte und zur Grenze
function zellen(x, y, wild = .8) { const X = Math.floor(x), Y = Math.floor(y); let a = 9, b = 9, id = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = PERM[PERM[(X + i) & 255] + ((Y + j) & 255)], r = PERM[(q + 57) & 255], dx = X + i + .5 + (q / 255 - .5) * wild - x, dy = Y + j + .5 + (r / 255 - .5) * wild - y, d = dx * dx + dy * dy; if (d < a) { b = a; a = d; id = q; } else if (d < b) b = d; } return [Math.sqrt(a), Math.sqrt(b) - Math.sqrt(a), id / 255]; }

// ---------- Kurven ----------
function kurve(P, t) { // Catmull-Rom durch alle Punkte, t = 0…1 gleichmässig über die Punkte
  const n = P.length - 1, x = klemm(t) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)];
  return b.map((_, k) => { const p0 = a[k], p1 = b[k], p2 = c[k], p3 = d[k]; return .5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f * f * f); });
}
const wegPunkte = (P, n) => { const o = [], fein = [], N = 240; let l = 0; const S = [0]; for (let i = 0; i <= N; i++) { const p = kurve(P, i / N); if (i) { const q = fein[i - 1]; l += Math.hypot(...p.slice(0, 3).map((v, k) => v - q[k])); S.push(l); } fein.push(p); } let j = 0; for (let i = 0; i <= n; i++) { const z = l * i / n; while (j < N - 1 && S[j + 1] < z) j++; const f = (z - S[j]) / (S[j + 1] - S[j] || 1); o.push(fein[j].map((v, k) => mix(v, fein[j + 1][k], klemm(f)))); } return o; };

// ---------- Formen: V = je 12 Zahlen (Ort, Normale, Bildlage, Gewichte: weich, Schlag, Verzug, Puls) ----------
class Form {
  constructor() { this.V = []; this.I = []; }
  gitter(n, m, f, {zu = false} = {}) { // f(i/n, j/m) → {p, u, v, w}
    const b = this.V.length / 12, P = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) P.push(f(i / n, j / m));
    const at = (i, j) => P[klemm(i, 0, n) * (m + 1) + (zu ? (j + m) % m : klemm(j, 0, m))].p;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const q = P[i * (m + 1) + j]; let N = q.n || eins(kreuz(weg(at(i + 1, j), at(i - 1, j)), weg(at(i, j + 1), at(i, j - 1)))); if (q.um) N = N.map(x => -x); const w = q.w || [0, 0, 0, 0]; this.V.push(q.p[0], q.p[1], q.p[2], N[0], N[1], N[2], q.u, q.v, w[0], w[1], w[2], w[3]); }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = b + i * (m + 1) + j, c = a + m + 1; this.I.push(a, a + 1, c, a + 1, c + 1, c); }
    return this;
  }
  // Leib: Stationen [x, oben, unten, Halbbreite, Form(2 = oval), Neigung]; u = 0 vorne … 1 hinten, v = 0 Rücken … 1 Bauch
  leib(S, {n = 96, m = 40, mod = null, w = null} = {}) {
    const Q = S.map(s => [s[0], s[1], s[2], s[3], s[4] || 2, s[5] || 0]), L = wegPunkte(Q, n), X = L.map(q => q[0]), x0 = Math.max(...X), x1 = Math.min(...X);
    return this.gitter(n, m, (i, j) => { const q = L[Math.round(i * n)], a = j * 2 * PI, c = cos(a), s = sin(a), e = 2 / q[4], h = (q[1] - q[2]) / 2, y = (q[1] + q[2]) / 2 + Math.sign(c) * Math.pow(Math.abs(c), e) * h, z = Math.sign(s) * Math.pow(Math.abs(s), e) * q[3]; let p = [q[0] + q[5] * c, y, z]; if (i === 0 || i === 1) p = [q[0], (q[1] + q[2]) / 2, 0]; const u = klemm((x0 - q[0]) / (x0 - x1)), v = j < .5 ? j * 2 : 2 - j * 2; if (mod) p = mod(p, u, v, a, i) || p; return {p, u, v, w: w ? w(p, u, v) : null, um: true}; }, {zu: true});
  }
  // Flosse zwischen Wurzel- und Randlinie; u entlang der Wurzel, v von der Wurzel zum Rand
  flosse(W, R, {n = 22, m = 10, schlag = 0, verzug = 0, weich = 0, dick = 0, bauch = null, hebel = 0} = {}) {
    const A = wegPunkte(W, n), B = wegPunkte(R, n), f = (s) => (i, j) => { const a = A[Math.round(i * n)], b = B[Math.round(i * n)], p = a.map((x, k) => mix(x, b[k], j)); if (bauch) { const q = bauch(i, j); p[0] += q[0]; p[1] += q[1]; p[2] += q[2]; } if (dick) { const d = s * dick * Math.sqrt(klemm(1 - j * j)) * Math.pow(sin(PI * klemm(i * .86 + .1)), .7); p[1] += d * (Math.abs(b[2] - a[2]) > Math.abs(b[1] - a[1]) ? 1 : 0); p[2] += d * (Math.abs(b[2] - a[2]) > Math.abs(b[1] - a[1]) ? 0 : 1); } const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * j; return {p, u: i, v: j, w: [weich * j * j, schlag * (hebel + l) * (hebel ? 1 : j ** .3), verzug * j, 0]}; };
    this.gitter(n, m, f(1)); if (dick) this.gitter(n, m, f(-1)); return this;
  }
  // Rohr/Fangarm entlang einer Linie; r(t) Radius; platt < 1 drückt es flach
  rohr(P, r, {n = 40, m = 10, weich = 0, ab = 0, puls = 0, platt = 1, schlag = 0, verzug = 2} = {}) {
    const L = wegPunkte(P, n); let N = null; const F = L.map((p, i) => { const t = eins(weg(L[Math.min(n, i + 1)], L[Math.max(0, i - 1)])); if (!N) N = eins(kreuz(t, Math.abs(t[1]) < .8 ? [0, 1, 0] : [0, 0, 1])); const d = N[0] * t[0] + N[1] * t[1] + N[2] * t[2]; N = eins([N[0] - t[0] * d, N[1] - t[1] * d, N[2] - t[2] * d]); return [p, N, kreuz(t, N)]; });
    return this.gitter(n, m, (i, j) => { const [p, a, b] = F[Math.round(i * n)], q = j * 2 * PI, R = r(i), zu = i === 0 || i === 1 ? 0 : 1, c = cos(q) * R * zu, s = sin(q) * R * platt * zu, k = klemm((i - ab) / (1 - ab)); return {p: [0, 1, 2].map(k2 => p[k2] + a[k2] * c + b[k2] * s), u: i, v: j < .5 ? j * 2 : 2 - j * 2, w: [weich * k * k, schlag * k, k * verzug, puls]}; }, {zu: true});
  }
  // Drehkörper um die Hochachse: Umriss [Radius, Höhe]; Puls-Gewicht wächst zum Rand
  glocke(P, {n = 40, m = 72, falten = 0, tief = 0, puls = null, weich = 0} = {}) {
    const L = wegPunkte(P, n); return this.gitter(n, m, (i, j) => { const q = L[Math.round(i * n)], a = j * 2 * PI, f = falten ? 1 + tief * i * i * cos(a * falten) : 1; return {p: [q[0] * f * cos(a), q[1], q[0] * f * sin(a)], u: i, v: j, w: [weich * i * i, 0, 0, puls ? puls(i, q) : i * i], um: true}; }, {zu: true});
  }
  kugel(c, r, {n = 18, m = 24, s = [1, 1, 1], w = null} = {}) { return this.gitter(n, m, (i, j) => { const t = i * PI, a = j * 2 * PI, N = [sin(t) * cos(a), sin(t) * sin(a), cos(t)]; return {p: [c[0] + N[0] * r * s[0], c[1] + N[1] * r * s[1], c[2] + N[2] * r * s[2]], n: eins([N[0] / s[0], N[1] / s[1], N[2] / s[2]]), u: j, v: i, w}; }, {zu: true}); }
  kegel(a, b, r, {m = 7, w = null} = {}) { const t = eins(weg(b, a)), x = eins(kreuz(t, Math.abs(t[1]) < .8 ? [0, 1, 0] : [0, 0, 1])), y = kreuz(t, x); return this.gitter(3, m, (i, j) => { const q = j * 2 * PI, R = r * (1 - i) + .0004; return {p: [0, 1, 2].map(k => mix(a[k], b[k], i) + (x[k] * cos(q) + y[k] * sin(q)) * R), u: i, v: j, w}; }, {zu: true}); }
  stell(f) { const V = this.V; for (let i = 0; i < V.length; i += 12) { const p = f([V[i], V[i + 1], V[i + 2]], false), n = f([V[i + 3], V[i + 4], V[i + 5]], true); V[i] = p[0]; V[i + 1] = p[1]; V[i + 2] = p[2]; V[i + 3] = n[0]; V[i + 4] = n[1]; V[i + 5] = n[2]; } return this; }
  dreh(m) { return this.stell((p, r) => { const q = M.punkt(m, p); return r ? eins([q[0] - m[12], q[1] - m[13], q[2] - m[14]]) : q; }); }
  gewicht(f) { const V = this.V; for (let i = 0; i < V.length; i += 12) { const w = f([V[i], V[i + 1], V[i + 2]], [V[i + 8], V[i + 9], V[i + 10], V[i + 11]]); for (let k = 0; k < 4; k++) V[i + 8 + k] = w[k]; } return this; }
  // Gegenstück auf der anderen Seite (z → −z)
  paar() { const n = this.V.length / 12, V = this.V, m = this.I.length; for (let i = 0; i < n; i++) for (let k = 0; k < 12; k++) { const x = V[i * 12 + k]; V.push(k === 2 || k === 5 ? -x : x); } for (let i = 0; i < m; i++) this.I.push(this.I[i] + n); return this; }
  dazu(f) { const n = this.V.length / 12; for (const x of f.V) this.V.push(x); for (const i of f.I) this.I.push(i + n); return this; }
}

// ---------- Haut malen: f(u, v) → [r, g, b, a] (0…255, a 0…1) ----------
const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const farb = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const haut = (w, h, f) => { const d = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = f((x + .5) / w, (y + .5) / h), i = (y * w + x) * 4; d[i] = klemm(c[0], 0, 255); d[i + 1] = klemm(c[1], 0, 255); d[i + 2] = klemm(c[2], 0, 255); d[i + 3] = c[3] == null ? 255 : klemm(c[3]) * 255; } return {w, h, d}; };
// Flossenhaut mit Strahlen; a0/a1 = Deckkraft an Wurzel und Rand
const strahlen = (c0, c1, n = 18, a0 = 1, a1 = .75, tief = .25, rand = null) => haut(256, 96, (u, v) => { const s = Math.pow(Math.abs(sin(u * n * PI + rau(u * 9, v * 3) * .5)), .6), c = farb(c0, c1, v), k = 1 - tief * (1 - s), r = rand ? st(.82, .97, v) : 0, q = r ? farb(c, rand, r) : c, a = mix(a0, a1, v) * mix(1, .55 + .45 * s, v); return [q[0] * k, q[1] * k, q[2] * k, a * (1 - st(.965, 1, v + .03 * (1 - s)))]; });
const einfarb = (c, a = 1) => ({w: 1, h: 1, d: new Uint8Array([c[0], c[1], c[2], a * 255])});
// Auge: Kugelbild, Pupille zeigt nach +z
const auge = (iris, pup = .5, dunkel = [6, 8, 12], ring = null, weiss = [225, 226, 220], ir = .82) => haut(96, 96, (u, v) => { const t = v * PI, r = t / (PI / 2), k = .8 + .2 * rau(u * 40, r * 3); if (r < pup) return dunkel; if (r < ir) { const c = ring ? farb(iris, ring, st(pup, ir, r)) : iris; const d = st(pup, pup + .06, r) * (1 - .55 * st(ir - .14, ir, r)); return [c[0] * k * d, c[1] * k * d, c[2] * k * d]; } return weiss; });

// ---------- Farben des Wassers je Tiefe (Meter) ----------
const LICHT = [ // Tiefe, oben, Mitte, unten, Dichte, Sonne, Lampe
  [0, [.42, .86, .92], [.045, .40, .56], [.008, .13, .26], .020, 1.25, 0], [25, [.22, .70, .84], [.022, .30, .47], [.004, .085, .19], .023, 1, 0], [70, [.09, .47, .68], [.010, .18, .35], [.002, .045, .12], .030, .62, .1],
  [140, [.035, .27, .48], [.005, .10, .23], [.001, .025, .07], .036, .3, .32], [220, [.016, .15, .32], [.003, .055, .14], [.0008, .013, .042], .038, .12, .55], [450, [.005, .05, .13], [.0015, .019, .055], [.0004, .005, .018], .040, .03, .85],
  [800, [.0015, .013, .042], [.0006, .006, .02], [.0002, .002, .008], .042, 0, 1], [1200, [.0005, .004, .013], [.0004, .003, .011], [.0002, .0014, .006], .044, 0, 1.05], [11000, [.0004, .0024, .008], [.0004, .0024, .008], [.0002, .0014, .005], .040, 0, 1.1]];
function licht(t) { let i = 0; while (i < LICHT.length - 2 && LICHT[i + 1][0] < t) i++; const a = LICHT[i], b = LICHT[i + 1], f = klemm((t - a[0]) / (b[0] - a[0])), v = (p, q) => Array.isArray(p) ? p.map((x, k) => mix(x, q[k], f)) : mix(p, q, f); return {oben: v(a[1], b[1]), mitte: v(a[2], b[2]), unten: v(a[3], b[3]), dichte: v(a[4], b[4]), sonne: v(a[5], b[5]), lampe: v(a[6], b[6])}; }

// ---------- Schatten-Programme ----------
const KOPF = `#version 300 es
precision highp float;`;
const WASSER = `
uniform vec3 uCam,uOben,uMitte,uUnten; uniform float uDichte,uSonne,uLampe,uZeit; uniform sampler2D uRau;
const vec3 SON=vec3(.18,.95,.255);
vec3 wasser(vec3 d){ float u=d.y; vec3 c=u>0.?mix(uMitte,uOben,pow(u,.85)):mix(uMitte,uUnten,pow(-u,.55)); c+=uOben*uSonne*.55*pow(max(dot(d,SON),0.),9.); return c; }
float kau(vec2 p,float t){ float s=0.; for(int i=0;i<3;i++){ float f=float(i); p+=vec2(sin(p.y*1.7+t*(.7+.2*f)),cos(p.x*1.9-t*(.6+.15*f)))*.55; s+=1./(abs(sin(p.x+p.y*.6+t*.3))*5.+.3);} return s*.42; }
vec3 aus(vec3 c){ c=c*1.28; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(1./2.2)); }`;
const VS = `${KOPF}
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU; layout(location=3) in vec4 aW; layout(location=4) in vec4 iA; layout(location=5) in vec4 iB;
uniform mat4 uVP,uM; uniform float uT; uniform vec4 uWe,uWf; uniform vec3 uSl,uPu;
out vec3 vP,vN,vO; out vec2 vU; out float vS;
void main(){ vec3 p=aP,n=aN; float T=uT+iA.w;
 if(uPu.y>0.){ float c=.5+.5*sin(T*uPu.x-aW.w*uPu.z); c*=c; float k=1.-uPu.y*aW.w*c; p.xz*=k; p.y+=uPu.y*.30*aW.w*c*length(aP.xz)-uPu.y*.10*c; }
 if(uSl.y>0.){ float a=sin(T*uSl.x-aW.z)*uSl.y+uSl.z; p.y+=aW.y*a; p.z-=sign(p.z)*aW.y*a*a*.32; n.y=n.y; }
 p+=aW.x*vec3(sin(T*.8+p.y*1.7),.35*sin(T*1.1+p.x*2.+p.z),cos(T*.7+p.y*1.3));
 float s=clamp((uWf.z-p.x)/uWf.w,0.,1.4),e=uWe.x+uWe.y*s+uWe.z*s*s,h=T*uWf.x-s*uWe.w,d=uWf.w*e*sin(h),g=-((uWe.y+2.*uWe.z*s)*sin(h)-e*uWe.w*cos(h));
 if(uWf.y>.5){ p.y+=d; n.x-=g*n.y; } else { p.z+=d; n.x-=g*n.z; }
 vS=0.; vO=aP; p*=iB.y; float cy=cos(iB.x),sy=sin(iB.x),cz=cos(iB.z),sz=sin(iB.z); p=vec3(p.x*cz-p.y*sz,p.x*sz+p.y*cz,p.z); n=vec3(n.x*cz-n.y*sz,n.x*sz+n.y*cz,n.z); p=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy)+iA.xyz; n=vec3(n.x*cy+n.z*sy,n.y,-n.x*sy+n.z*cy);
 vec4 w=uM*vec4(p,1.); vP=w.xyz; vN=mat3(uM)*n; vU=aU; vS=iB.w; gl_Position=uVP*w; }`;
const FS = `${KOPF}${WASSER}
in vec3 vP,vN,vO; in vec2 vU; in float vS; out vec4 o;
float ko(vec2 p){ return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5)-.5; }
uniform sampler2D uBild,uGlut; uniform vec4 uMat; uniform vec2 uArt; uniform float uHell,uGlu; uniform vec3 uWarm;
// uMat: Glanz, durchscheinend, Randlicht, Deckkraft · uArt.x: 0 Haut, 1 Gallerte, 2 Fels
void main(){ vec3 V=normalize(uCam-vP),N=normalize(vN); float ab=distance(uCam,vP); vec4 b; float gl=uMat.x; vec3 em=vec3(0.);
 if(uArt.x>1.5){ if(vP.y>0.) discard; vec3 q=vP*.17,w=pow(abs(N),vec3(3.)); w/=w.x+w.y+w.z; vec4 r=texture(uRau,q.yz)*w.x+texture(uRau,q.xz)*w.y+texture(uRau,q.xy)*w.z,r2=texture(uRau,q.yz*4.3)*w.x+texture(uRau,q.xz*4.3)*w.y+texture(uRau,q.xy*4.3)*w.z,r3=texture(uRau,vP.xz*.045+.3);
  vec3 g=vec3(r.g-.5,r.b-.5,r2.g-.5)*1.5+vec3(r2.b-.5,r2.g-.5,r2.a-.5)*1.1; N=normalize(N+g*(.75-.35*smoothstep(.6,.95,N.y))); float t=-vP.y; float fl=smoothstep(.62,.9,normalize(vN).y+(r.r-.5)*.5);
  vec3 fels=mix(vec3(.075,.070,.066),vec3(.24,.21,.18),r.r*.65+r2.r*.45),sand=mix(vec3(.36,.31,.22),vec3(.56,.49,.36),r2.r); float tief=smoothstep(40.,110.,t); sand=mix(sand,vec3(.34,.29,.23)*(.75+.5*r2.r),tief);
  vec3 alg=mix(vec3(.16,.13,.05),vec3(.10,.19,.07),r3.g); alg=mix(alg,vec3(.38,.13,.17),smoothstep(.55,.72,r3.b)); fels=mix(fels,alg*(.5+r2.r),(1.-smoothstep(18.,46.,t))*smoothstep(.35,.62,r.g+r3.r*.3)); fels=mix(fels,vec3(.10,.085,.075)*(.5+r2.r*1.4),tief*.7);
  float sm=smoothstep(3.5,0.,length(vP.xz-uWarm.xz)*.55)*step(abs(vP.y-uWarm.y),6.); fels=mix(fels,vec3(.30,.17,.05)*(.4+r2.r),sm*.7*smoothstep(.4,.7,r.b)); sand=mix(sand,vec3(.22,.13,.06),sm*.7);
  b=vec4(mix(fels,sand,fl)*(.62+.6*r.a),1.); gl=.05; }
 else { b=texture(uBild,vU); b.rgb=pow(b.rgb,vec3(2.2)); em=pow(texture(uGlut,vU).rgb,vec3(2.2))*uGlu; }
 b.rgb*=uHell*(1.+vS*.35); if(uArt.x<1.5&&dot(N,V)<0.) N=-N; float nv=max(dot(N,V),0.);
 float a=b.a*uMat.w; if(uArt.x>.5&&uArt.x<1.5){ float r=pow(1.-nv,1.6); a=clamp(a*(.42+1.25*r),0.,1.); }
 if(a<.02) discard;
 float ny=N.y*.5+.5; vec3 so=mix(uOben*1.1,vec3(1.,.96,.86),.62*smoothstep(.25,1.1,uSonne)); vec3 amb=mix(uUnten*1.6+uMitte*.4,uOben*.42+so*.52*uSonne+uMitte*.25,ny*ny);
 float k=uSonne>.02&&uDichte>0.?kau(vP.xz*.9+vP.y*.35,uZeit):1.; float ls=max(dot(N,SON),0.); vec3 c=b.rgb*(amb+so*uSonne*ls*(.55+.5*k)*.95);
 c+=b.rgb*uMat.y*(so*uSonne*.5+uOben*.4)*(1.-ny*.4);
 vec3 lp=uCam+vec3(-2.2,2.6,.5),l=lp-vP; float ld=length(l); l/=ld; float at=uLampe*3.1/(1.+ld*ld*.014)*exp(-ld*.035),lw=max((dot(N,l)+uMat.y*.6)/(1.+uMat.y*.6),0.); vec3 lf=vec3(1.,.95,.86); c+=b.rgb*lf*at*(lw+.05+uMat.y*.16);
 vec3 h=normalize(l+V),h2=normalize(SON+V); float p=mix(14.,150.,gl); c+=lf*at*gl*.5*pow(max(dot(N,h),0.),p)*step(0.,dot(N,l)); c+=so*uSonne*gl*.8*pow(max(dot(N,h2),0.),p);
 float fr=pow(1.-nv,4.); c+=(uOben*.5+lf*at*.12)*fr*(gl*.7+uMat.z); if(uArt.x>.5&&uArt.x<1.5) c+=b.rgb*(uOben*.6+lf*at*.3)*fr*1.4;
 c+=em; float f=1.-exp(-ab*uDichte); vec3 w=wasser(-V); c=mix(c,w,f); if(uGlu>0.) c+=em*f*.35;
 o=vec4(aus(c)+ko(gl_FragCoord.xy)*.008,a); }`;
const VB = `${KOPF}
out vec2 vQ; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.; vQ=p; gl_Position=vec4(p,.99999,1.); }`;
const FB = `${KOPF}${WASSER}
in vec2 vQ; out vec4 o; uniform mat4 uInv; uniform float uStrahl; uniform vec2 uSonnenort;
float r1(vec2 p){ return texture(uRau,p).r; }
float rays(vec2 q){ vec2 d=q-uSonnenort; float a=atan(d.x,-d.y),l=length(d); float s=r1(vec2(a*1.7+uZeit*.006,uZeit*.010))*r1(vec2(a*3.9-uZeit*.009,.37+uZeit*.013)); return smoothstep(.20,.52,s)*exp(-l*.55); }
void main(){ vec4 w=uInv*vec4(vQ,1.,1.); vec3 d=normalize(w.xyz/w.w-uCam);
 if(uStrahl<0.){ float r=rays(vQ)*-uStrahl; o=vec4(aus(uOben*r*.62)*r,0.); return; }
 vec3 c=wasser(d); float t=-uCam.y;
 if(d.y>.002&&t<120.&&t>0.){ float s=t/d.y; vec2 h=uCam.xz+d.xz*s; vec2 q=h*.055; vec2 g=(texture(uRau,q+uZeit*vec2(.010,.006)).gb-.5)+(texture(uRau,q*2.7-uZeit*vec2(.013,.017)).gb-.5)*.6+(texture(uRau,q*7.1+uZeit*vec2(.03,-.02)).gb-.5)*.28; float fe=exp(-s*.012); vec3 n=normalize(vec3(g.x*1.1*fe,1.,g.y*1.1*fe)); float co=dot(d,n); float fen=smoothstep(.56,.72,co);
  vec3 him=mix(vec3(.50,.86,.98),vec3(1.25,1.25,1.15),pow(max(dot(normalize(d+vec3(g.x,0.,g.y)*.6),SON),0.),22.)*1.4); vec3 sp=mix(uMitte*1.15,uUnten*1.4,.35); vec3 ob=mix(sp,him,fen); ob+=vec3(.7,.95,1.)*pow(clamp(g.x*1.6+g.y*1.6+.12,0.,1.),2.)*.9*(1.-fen*.6); c=mix(c,ob*uSonne,exp(-s*uDichte*1.05)); }
 o=vec4(aus(c)+(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)*.008,1.); }`;
const VPT = `${KOPF}
layout(location=0) in vec4 aP; layout(location=1) in vec4 aF; uniform mat4 uVP; uniform vec3 uCam; uniform float uZeit,uPx,uModus; uniform vec3 uDrift; out vec4 vF; out float vA;
void main(){ vec3 p=aP.xyz; float g=aP.w; vF=aF; vA=1.;
 if(uModus<.5){ vec3 b=vec3(26.,18.,22.); p=mod(p*b+uDrift+vec3(sin(uZeit*.2+aP.w*40.)*.4,0.,cos(uZeit*.17+aP.w*31.)*.4)-uCam+vec3(0.,0.,11.),b)-b*.5+uCam-vec3(0.,0.,11.); vA=smoothstep(.6,2.5,distance(p,uCam)); }
 vec4 q=uVP*vec4(p,1.); gl_Position=q; gl_PointSize=clamp(g*uPx/q.w,uModus<.5?1.2:0.,uModus<.5?9.:900.); }`;
const FPT = `${KOPF}${WASSER}
in vec4 vF; in float vA; out vec4 o; uniform float uModus;
void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.) discard; if(uModus<.5){ float a=(1.-r)*vF.a*vA; vec3 c=uOben*.9+vec3(.9,.88,.8)*uLampe*.35; o=vec4(aus(c)*a,0.); return; }
 if(uModus>1.5){ float a=pow(1.-r,1.6)*vF.a; vec3 c=vF.rgb*(uOben+vec3(.9,.85,.8)*uLampe*.35); o=vec4(aus(c),a); return; }
 float a=pow(1.-r,3.)*.55+exp(-r*26.)*1.1; o=vec4(vF.rgb*vF.a*a,0.); }`;

// ---------- Zeichner ----------
window.MeerBild = function (cv) {
  const gl = cv.getContext('webgl2', {antialias: true, alpha: false, powerPreference: 'high-performance'}); if (!gl) return null;
  const bau = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return {p, u}; };
  const P = bau(VS, FS), PB = bau(VB, FB), PP = bau(VPT, FPT), leer = gl.createVertexArray(), ani = gl.getExtension('EXT_texture_filter_anisotropic');
  const bild = (t, {wdh = false} = {}) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, t.w, t.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, t.d); gl.generateMipmap(gl.TEXTURE_2D); const e = wdh ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, e); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, e); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (ani) gl.texParameterf(gl.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, 4); return x; };
  const SCHWARZ = bild(einfarb([0, 0, 0], 0));
  // nahtloses Rauschbild: r grob+fein, g/b Neigungen, a sehr grob
  const RAU = (() => { const n = 256, H = new Float32Array(n * n), per = (x, y, f, z) => { const t = (a, b) => rau(a, b, z); const X = x * f, Y = y * f, u = x, v = y; return t(X, Y) * (1 - u) * (1 - v) + t(X - f, Y) * u * (1 - v) + t(X, Y - f) * (1 - u) * v + t(X - f, Y - f) * u * v; }; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0, a = .55; for (const [f, z] of [[5, 1], [11, 2], [23, 3], [47, 4]]) { s += a * per(x / n, y / n, f, z); a *= .55; } H[y * n + x] = s; } const d = new Uint8Array(n * n * 4), at = (x, y) => H[((y + n) % n) * n + (x + n) % n]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; d[i] = klemm(.5 + at(x, y) * .75) * 255; d[i + 1] = klemm(.5 + (at(x + 2, y) - at(x - 2, y)) * 1.5) * 255; d[i + 2] = klemm(.5 + (at(x, y + 2) - at(x, y - 2)) * 1.5) * 255; d[i + 3] = klemm(.5 + per(x / n, y / n, 3, 9) * .9) * 255; } return bild({w: n, h: n, d}, {wdh: true}); })();
  const netz = f => { const v = gl.createVertexArray(), b = gl.createBuffer(), i = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(f.V), gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 4, 32]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 48, o); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(f.I), gl.STATIC_DRAW); gl.bindVertexArray(null); return {v, n: f.I.length}; };
  // Modell aufbereiten: {teile: [{form, bild, glut, glanz, durch, rand, deck, art}], welle, schlag, puls, lichter}
  const modell = m => { const mi = [9, 9, 9], ma = [-9, -9, -9]; for (const t of m.teile) { for (let i = 0; i < t.form.V.length; i += 12) for (let k = 0; k < 3; k++) { const x = t.form.V[i + k]; if (x < mi[k]) mi[k] = x; if (x > ma[k]) ma[k] = x; } t.netz = netz(t.form); t.dreiecke = t.form.I.length / 3; t.form = null; t.tex = bild(t.bild); if (t.glut) t.gtex = bild(t.glut); t.bild = t.glut = null; } m.kasten = [mi, ma]; m.L = m.L || ma[0] - mi[0]; m.nase = m.nase == null ? ma[0] : m.nase; m.r = Math.hypot(ma[0] - mi[0], ma[1] - mi[1], ma[2] - mi[2]) / 2; m.mitte = mi.map((x, i) => (x + ma[i]) / 2); return m; };
  const S = {VP: M.ein(), inv: M.ein(), cam: [0, 0, 10], L: licht(0), zeit: 0, W: 1, H: 1, fov: .9};
  const umkehr = m => { const r = new Array(16), s = m, inv = []; inv[0] = s[5] * s[10] * s[15] - s[5] * s[11] * s[14] - s[9] * s[6] * s[15] + s[9] * s[7] * s[14] + s[13] * s[6] * s[11] - s[13] * s[7] * s[10]; inv[4] = -s[4] * s[10] * s[15] + s[4] * s[11] * s[14] + s[8] * s[6] * s[15] - s[8] * s[7] * s[14] - s[12] * s[6] * s[11] + s[12] * s[7] * s[10]; inv[8] = s[4] * s[9] * s[15] - s[4] * s[11] * s[13] - s[8] * s[5] * s[15] + s[8] * s[7] * s[13] + s[12] * s[5] * s[11] - s[12] * s[7] * s[9]; inv[12] = -s[4] * s[9] * s[14] + s[4] * s[10] * s[13] + s[8] * s[5] * s[14] - s[8] * s[6] * s[13] - s[12] * s[5] * s[10] + s[12] * s[6] * s[9]; inv[1] = -s[1] * s[10] * s[15] + s[1] * s[11] * s[14] + s[9] * s[2] * s[15] - s[9] * s[3] * s[14] - s[13] * s[2] * s[11] + s[13] * s[3] * s[10]; inv[5] = s[0] * s[10] * s[15] - s[0] * s[11] * s[14] - s[8] * s[2] * s[15] + s[8] * s[3] * s[14] + s[12] * s[2] * s[11] - s[12] * s[3] * s[10]; inv[9] = -s[0] * s[9] * s[15] + s[0] * s[11] * s[13] + s[8] * s[1] * s[15] - s[8] * s[3] * s[13] - s[12] * s[1] * s[11] + s[12] * s[3] * s[9]; inv[13] = s[0] * s[9] * s[14] - s[0] * s[10] * s[13] - s[8] * s[1] * s[14] + s[8] * s[2] * s[13] + s[12] * s[1] * s[10] - s[12] * s[2] * s[9]; inv[2] = s[1] * s[6] * s[15] - s[1] * s[7] * s[14] - s[5] * s[2] * s[15] + s[5] * s[3] * s[14] + s[13] * s[2] * s[7] - s[13] * s[3] * s[6]; inv[6] = -s[0] * s[6] * s[15] + s[0] * s[7] * s[14] + s[4] * s[2] * s[15] - s[4] * s[3] * s[14] - s[12] * s[2] * s[7] + s[12] * s[3] * s[6]; inv[10] = s[0] * s[5] * s[15] - s[0] * s[7] * s[13] - s[4] * s[1] * s[15] + s[4] * s[3] * s[13] + s[12] * s[1] * s[7] - s[12] * s[3] * s[5]; inv[14] = -s[0] * s[5] * s[14] + s[0] * s[6] * s[13] + s[4] * s[1] * s[14] - s[4] * s[2] * s[13] - s[12] * s[1] * s[6] + s[12] * s[2] * s[5]; inv[3] = -s[1] * s[6] * s[11] + s[1] * s[7] * s[10] + s[5] * s[2] * s[11] - s[5] * s[3] * s[10] - s[9] * s[2] * s[7] + s[9] * s[3] * s[6]; inv[7] = s[0] * s[6] * s[11] - s[0] * s[7] * s[10] - s[4] * s[2] * s[11] + s[4] * s[3] * s[10] + s[8] * s[2] * s[7] - s[8] * s[3] * s[6]; inv[11] = -s[0] * s[5] * s[11] + s[0] * s[7] * s[9] + s[4] * s[1] * s[11] - s[4] * s[3] * s[9] - s[8] * s[1] * s[7] + s[8] * s[3] * s[5]; inv[15] = s[0] * s[5] * s[10] - s[0] * s[6] * s[9] - s[4] * s[1] * s[10] + s[4] * s[2] * s[9] + s[8] * s[1] * s[6] - s[8] * s[2] * s[5]; const d = 1 / (s[0] * inv[0] + s[1] * inv[4] + s[2] * inv[8] + s[3] * inv[12]); for (let i = 0; i < 16; i++) r[i] = inv[i] * d; return r; };
  let schaerfe = 1;
  function kamera(cam, ziel, fov, tiefe, zeit, ox = 0, oy = 0, L = null) {
    const d = Math.min(2, devicePixelRatio || 1) * schaerfe, w = Math.round(innerWidth * d), h = Math.round(innerHeight * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } S.W = innerWidth; S.H = innerHeight; S.fov = fov;
    S.cam = cam; S.L = L || licht(tiefe); S.zeit = zeit; S.VP = M.mal(M.sicht(fov, w / h, .15, 160, ox, oy), M.blick(cam, ziel)); S.inv = umkehr(S.VP);
  }
  const wasserU = p => { const u = p.u, L = S.L; gl.useProgram(p.p); gl.uniform3fv(u.uCam, S.cam); gl.uniform3fv(u.uOben, L.oben); gl.uniform3fv(u.uMitte, L.mitte); gl.uniform3fv(u.uUnten, L.unten); gl.uniform1f(u.uDichte, L.dichte); gl.uniform1f(u.uSonne, L.sonne); gl.uniform1f(u.uLampe, L.lampe); gl.uniform1f(u.uZeit, S.zeit); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, RAU); if (u.uRau) gl.uniform1i(u.uRau, 2); };
  function grund() { gl.bindFramebuffer(gl.FRAMEBUFFER, S.ziel || null); gl.viewport(0, 0, S.ziel ? S.zw : cv.width, S.ziel ? S.zh : cv.height); gl.clearColor(0, 0, 0, 1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); wasserU(PB); gl.uniformMatrix4fv(PB.u.uInv, false, S.inv); gl.uniform1f(PB.u.uStrahl, 0); gl.uniform2fv(PB.u.uSonnenort, sonnenort()); gl.bindVertexArray(leer); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  const sonnenort = () => [.18 - S.cam[0] * .02, 1.35 + Math.min(2.2, -S.cam[1] * .012)];
  function strahlenZeigen(k) { if (k < .01) return; gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); wasserU(PB); gl.uniform1f(PB.u.uStrahl, -k); gl.uniform2fv(PB.u.uSonnenort, sonnenort()); gl.uniformMatrix4fv(PB.u.uInv, false, S.inv); gl.bindVertexArray(leer); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  // Eine Liste Dinge zeichnen: {m: Modell, M: Lage, t: eigene Zeit, hell, deck, viele: Float32Array(8 je Tier), n, tempo}
  function dinge(D, warm) {
    wasserU(P); const u = P.u; gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.uniformMatrix4fv(u.uVP, false, S.VP); gl.uniform1i(u.uBild, 0); gl.uniform1i(u.uGlut, 1); gl.uniform3fv(u.uWarm, warm || [0, 99, 0]);
    const eine = (d, t) => { const m = d.m, w = m.welle || [0, 0, 0, 0, 0, 0], s = m.schlag || [0, 0, 0], p = m.puls || [0, 0, 0], k = d.kraft == null ? 1 : d.kraft; gl.uniformMatrix4fv(u.uM, false, d.M || M.ein()); gl.uniform1f(u.uT, d.t == null ? S.zeit : d.t); gl.uniform4f(u.uWe, w[0] * k, w[1] * k, w[2] * k, w[3]); gl.uniform4f(u.uWf, w[4], w[5], m.nase || 0, m.L || 1); gl.uniform3f(u.uSl, s[0], s[1] * k, s[2]); gl.uniform3f(u.uPu, p[0], p[1], p[2] || 0); gl.uniform4f(u.uMat, t.glanz == null ? .35 : t.glanz, t.durch || 0, t.rand || 0, (t.deck == null ? 1 : t.deck) * (d.deck == null ? 1 : d.deck)); gl.uniform2f(u.uArt, t.art || 0, 0); gl.uniform1f(u.uHell, d.hell || 1); gl.uniform1f(u.uGlu, t.gtex ? (t.glu || 1) * (d.glut == null ? 1 : d.glut) : 0);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t.gtex || SCHWARZ); gl.bindVertexArray(t.netz.v);
      if (d.viele) { if (!d.puf) d.puf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, d.puf); if (d.neu !== S.zeit) { gl.bufferData(gl.ARRAY_BUFFER, d.viele, gl.DYNAMIC_DRAW); d.neu = S.zeit; } for (const [l, o] of [[4, 0], [5, 16]]) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, o); gl.vertexAttribDivisor(l, 1); } gl.drawElementsInstanced(gl.TRIANGLES, t.netz.n, gl.UNSIGNED_INT, 0, d.n); gl.disableVertexAttribArray(4); gl.disableVertexAttribArray(5); }
      else { gl.vertexAttrib4f(4, 0, 0, 0, 0); gl.vertexAttrib4f(5, 0, 1, 0, 0); gl.drawElements(gl.TRIANGLES, t.netz.n, gl.UNSIGNED_INT, 0); } };
    gl.disable(gl.BLEND); gl.depthMask(true); const K = []; for (const d of D) for (const t of d.m.teile) { if (t.klar || (d.deck != null && d.deck < .99)) K.push([d, t]); else eine(d, t); }
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE); const ab = d => d.M ? Math.hypot(d.M[12] - S.cam[0], d.M[13] - S.cam[1], d.M[14] - S.cam[2]) : 50; K.sort((a, b) => ab(b[0]) - ab(a[0]) || (a[1].klar || 0) - (b[1].klar || 0)); for (const [d, t] of K) { gl.depthMask(!t.art && t.klar < 2); eine(d, t); } gl.depthMask(true);
  }
  // Punkte: Meeresschnee (Modus 0), Leuchten (1), Rauch (2)
  const punkt = (() => { const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); for (const [l, o] of [[0, 0], [1, 16]]) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, o); } gl.bindVertexArray(null); return {v, b}; })();
  const schnee = (() => { const r = zufall(99), n = 900, d = new Float32Array(n * 8), v = gl.createVertexArray(), b = gl.createBuffer(); for (let i = 0; i < n; i++) { d.set([r(), r(), r(), .012 + r() ** 4 * .04, 1, 1, 1, .12 + r() * .4], i * 8); } gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); for (const [l, o] of [[0, 0], [1, 16]]) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, o); } gl.bindVertexArray(null); return {v, n}; })();
  function punkte(liste, modus, drift) {
    if (modus && !liste.length) return; wasserU(PP); const u = PP.u; gl.uniformMatrix4fv(u.uVP, false, S.VP); gl.uniform1f(u.uPx, (S.ziel ? S.zh : cv.height) / Math.tan(S.fov / 2)); gl.uniform1f(u.uModus, modus); gl.uniform3fv(u.uDrift, drift || [0, 0, 0]); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.depthMask(false); if (modus === 2) gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); else gl.blendFunc(gl.ONE, gl.ONE);
    if (modus) { gl.bindVertexArray(punkt.v); gl.bindBuffer(gl.ARRAY_BUFFER, punkt.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(liste), gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, liste.length / 8); } else { gl.bindVertexArray(schnee.v); gl.drawArrays(gl.POINTS, 0, schnee.n); } gl.depthMask(true);
  }
  // Wo liegt ein Punkt eines Tiers gerade (mit Schwimmbewegung)? Gleiche Rechnung wie in der Grafik
  function bewegt(m, p, t, kraft = 1) { const w = m.welle; let q = p.slice(); if (w) { const s = klemm((m.nase - q[0]) / m.L, 0, 1.4), e = (w[0] + w[1] * s + w[2] * s * s) * kraft, d = m.L * e * sin(t * w[4] - s * w[3]); if (w[5] > .5) q[1] += d; else q[2] += d; } return q; }
  const aufBild = p => { const m = S.VP, x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return {x: (x / w * .5 + .5) * S.W, y: (.5 - y / w * .5) * S.H, w}; };
  // Bild eines Tiers für Listen: gibt eine Leinwand zurück
  function portrait(m, {w = 320, h = 200, gier = -.45, nick = .12, tiefe = 40, fuell = 1.2, t = .6, L = null, frei = false} = {}) {
    const f = gl.createFramebuffer(), c = gl.createRenderbuffer(), z = gl.createRenderbuffer(), n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c); gl.bindRenderbuffer(gl.RENDERBUFFER, z); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z);
    const alt = Object.assign({}, S), [mi, ma] = m.kasten, bx = (ma[0] - mi[0]) * Math.abs(cos(gier)) + (ma[2] - mi[2]) * Math.abs(sin(gier)), by = (ma[1] - mi[1]) * cos(nick) + (ma[2] - mi[2]) * sin(Math.abs(nick)), fov = frei ? .09 : .5, d = Math.max(by * fuell / 2, bx * fuell / 2 / (w / h)) / Math.tan(fov / 2) + (ma[2] - mi[2]) * (frei ? 0 : .3), sk = 9 / d, y = -tiefe * .5; S.fov = fov; S.cam = [sin(-gier) * cos(nick) * 9, y + sin(nick) * 9, cos(gier) * cos(nick) * 9]; S.VP = M.mal(M.sicht(fov, w / h, .1, 160), M.blick(S.cam, [0, y, 0])); S.inv = umkehr(S.VP); S.L = L || licht(tiefe); S.zeit = t; S.ziel = f; S.zw = w; S.zh = h; const La = M.kette(M.ort(0, y, 0), M.mass(sk), M.ort(-m.mitte[0], -m.mitte[1], -m.mitte[2]));
    if (frei) { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); } else grund(); dinge([{m, M: La, t}]); if (m.lichter) punkte(lichterVon({m, M: La, t}), 1); const r = gl.createFramebuffer(), q = gl.createRenderbuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, r); gl.bindRenderbuffer(gl.RENDERBUFFER, q); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, q); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, r); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, r); const d8 = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, d8); const o = document.createElement('canvas'); o.width = w; o.height = h; const x = o.getContext('2d'), im = x.createImageData(w, h); for (let j = 0; j < h; j++) im.data.set(d8.subarray((h - 1 - j) * w * 4, (h - j) * w * 4), j * w * 4); if (!frei) for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255; x.putImageData(im, 0, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); for (const e of [f, r]) gl.deleteFramebuffer(e); for (const e of [c, z, q]) gl.deleteRenderbuffer(e); Object.assign(S, alt, {ziel: null}); return o;
  }
  // Leuchtpunkte eines Tiers: [x, y, z, Grösse, r, g, b, Stärke, Blinkart]
  function lichterVon(d, L = []) { const m = d.m, g = Math.hypot(d.M[0], d.M[1], d.M[2]), t = d.t == null ? S.zeit : d.t; m.lichter.forEach((l, i) => { const p = M.punkt(d.M, bewegt(m, l, t, d.kraft == null ? 1 : d.kraft)), art = l[8] || 0, k = art === 1 ? .5 + .5 * sin(t * 2.2 + i * .35) : art === 2 ? Math.pow(.5 + .5 * sin(t * 1.6 - i * .5), 4) : .82 + .18 * sin(t * 1.3 + i * 2.1); L.push(p[0], p[1], p[2], l[3] * g, l[4], l[5], l[6], l[7] * k * (d.glut == null ? 1 : d.glut) * (d.deck == null ? 1 : d.deck)); }); return L; }
  return {gl, S, kamera, grund, strahlenZeigen, dinge, punkte, modell, netz, bild, aufBild, bewegt, portrait, lichterVon, licht, set schaerfe(x) { schaerfe = x; }, get schaerfe() { return schaerfe; }};
};
window.MeerForm = {M, Form, kurve, wegPunkte, rau, fbm, zellen, zufall, hex, farb, haut, strahlen, einfarb, auge, klemm, mix, st, eins, kreuz, weg};
})();
