// 3D-Zeichner fürs Roboter-Labor: Formen bauen (drehen, ziehen, biegen) und als Metall zeichnen (WebGL 2). Masse in Millimetern.
(function () {
'use strict';
const PI = Math.PI, sin = Math.sin, cos = Math.cos;
const len = a => Math.hypot(...a), eins = a => { const l = len(a) || 1; return a.map(x => x / l); }, kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// ---------- Matrizen (spaltenweise) ----------
const M = {
  ein: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mal(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  ort: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1], mass: (x, y, z) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
  dz(a) { const c = cos(a), s = sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }, dy(a) { const c = cos(a), s = sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; }, dx(a) { const c = cos(a), s = sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
  kette: (...l) => l.reduce((a, b) => M.mal(a, b)), punkt: (m, p) => [0, 1, 2].map(i => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i])
};

// ---------- Konturen ----------
const flaeche = P => { let s = 0; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; }); return s / 2; };
const richtung = (P, d) => (flaeche(P) > 0) === (d > 0) ? P : P.slice().reverse();
// Kanten mit Aussennormalen; Knicke über rund 32° bleiben scharf
function kanten(P, zu = true, grenze = .85) {
  const n = P.length, m = zu ? n : n - 1, E = []; let u = 0;
  for (let i = 0; i < m; i++) { const a = P[i], b = P[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1e-9; E.push({a, b, n: [dy / l, -dx / l], u, v: u + l}); u += l; }
  E.forEach((e, i) => { const g = f => f && f.n[0] * e.n[0] + f.n[1] * e.n[1] > grenze ? eins([f.n[0] + e.n[0], f.n[1] + e.n[1]]) : e.n; e.na = g(zu || i ? E[(i - 1 + m) % m] : null); e.nb = g(zu || i < m - 1 ? E[(i + 1) % m] : null); }); return E;
}
function versetzt(P, d) { const n = P.length, N = P.map((a, i) => { const b = P[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }); return P.map((p, i) => { const a = N[(i - 1 + n) % n], b = N[i], k = Math.max(.3, 1 + a[0] * b[0] + a[1] * b[1]); return [p[0] + (a[0] + b[0]) / k * d, p[1] + (a[1] + b[1]) / k * d]; }); }
const kreis = (r, n = 48, x = 0, y = 0, a0 = 0) => Array.from({length: n}, (_, i) => [x + r * cos(a0 + i / n * 2 * PI), y + r * sin(a0 + i / n * 2 * PI)]);
const bogen = (x, y, r, a0, a1, n = 16) => Array.from({length: n + 1}, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * PI / 180; return [x + r * cos(a), y + r * sin(a)]; });
// Ecken runden
function rund(P, r, n = 5) { const o = [], m = P.length; P.forEach((p, i) => { const a = P[(i - 1 + m) % m], b = P[(i + 1) % m], u = eins([a[0] - p[0], a[1] - p[1]]), v = eins([b[0] - p[0], b[1] - p[1]]), R = p[2] == null ? r : p[2], k = Math.min(R, Math.hypot(a[0] - p[0], a[1] - p[1]) * .48, Math.hypot(b[0] - p[0], b[1] - p[1]) * .48); if (k < .05) { o.push([p[0], p[1]]); return; } for (let j = 0; j <= n; j++) { const t = j / n, s = 1 - t; o.push([s * s * (p[0] + u[0] * k) + 2 * s * t * p[0] + t * t * (p[0] + v[0] * k), s * s * (p[1] + u[1] * k) + 2 * s * t * p[1] + t * t * (p[1] + v[1] * k)]); } }); return o; }
// Vieleck mit Löchern in Dreiecke zerlegen (Ohren abschneiden)
const seite = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const schneidet = (a, b, c, d) => { const w = seite(a, b, c), x = seite(a, b, d), y = seite(c, d, a), z = seite(c, d, b); return w * x < 0 && y * z < 0; };
function dreiecke(P, L = []) {
  let R = P.slice(); const rest = L.map(h => ({h, i: h.reduce((m, p, i) => p[0] > h[m][0] ? i : m, 0)})).sort((a, b) => b.h[b.i][0] - a.h[a.i][0]);
  rest.forEach(({h, i}, k) => { const p = h[i], W = R.map((q, j) => [Math.hypot(q[0] - p[0], q[1] - p[1]), j]).sort((a, b) => a[0] - b[0]), alle = [R, ...rest.slice(k).map(x => x.h)]; const f = W.find(([, j]) => alle.every(l => l.every((q, m) => !schneidet(p, R[j], q, l[(m + 1) % l.length])))) || W[0], j = f[1]; R = [...R.slice(0, j + 1), ...h.slice(i), ...h.slice(0, i + 1), ...R.slice(j)]; });
  const o = [], I = R.map((_, i) => i); let wache = R.length * 3, i = 0; const gl = (a, b) => Math.abs(a[0] - b[0]) < 1e-7 && Math.abs(a[1] - b[1]) < 1e-7;
  while (I.length > 3 && wache-- > 0) { let da = false; for (let v = 0; v < I.length; v++) { const n = I.length, k = (i + v) % n, a = R[I[(k - 1 + n) % n]], b = R[I[k]], c = R[I[(k + 1) % n]], s = seite(a, b, c); if (s <= 1e-9) { if (Math.abs(s) <= 1e-9 && v > n - 2) { I.splice(k, 1); da = true; break; } continue; }
    if (I.some(q => { const p = R[q]; return !gl(p, a) && !gl(p, b) && !gl(p, c) && seite(a, b, p) >= 0 && seite(b, c, p) >= 0 && seite(c, a, p) >= 0; })) continue; o.push(a, b, c); I.splice(k, 1); i = k; da = true; break; } if (!da) { const k = I.findIndex((_, q) => Math.abs(seite(R[I[(q - 1 + I.length) % I.length]], R[I[q]], R[I[(q + 1) % I.length]])) < 1e-6); if (k < 0) break; I.splice(k, 1); } }
  if (I.length === 3) o.push(...I.map(q => R[q])); return o;
}

// ---------- Körper: Liste aus je 8 Zahlen (Ort, Normale, Bildlage) ----------
const ecke = (o, p, n, u = 0, v = 0) => o.push(p[0], p[1], p[2], n[0], n[1], n[2], u, v);
const vier = (o, a, b, c, d) => { for (const q of [a, b, c, a, c, d]) ecke(o, ...q); };
function zug(P, z0, z1, {loch = [], fase = 0, vorn = true, hinten = true, grenze = .85} = {}) {
  const o = [], L = [richtung(P, 1), ...loch.map(h => richtung(h, -1))], I = fase ? L.map(l => versetzt(l, -fase)) : L, fv = vorn ? fase : 0, fh = hinten ? fase : 0, W = Math.SQRT1_2;
  L.forEach((l, j) => { const K = kanten(l, true, grenze), Q = I[j], n = l.length; K.forEach((e, i) => { const {a, b, na, nb} = e;
    vier(o, [[...a, z0 + fh], [...na, 0], e.u, z0], [[...b, z0 + fh], [...nb, 0], e.v, z0], [[...b, z1 - fv], [...nb, 0], e.v, z1], [[...a, z1 - fv], [...na, 0], e.u, z1]);
    const c = Q[i], d = Q[(i + 1) % n], f = (m, s) => [m[0] * W, m[1] * W, s * W];
    if (fv) vier(o, [[...a, z1 - fv], f(na, 1), e.u, z1], [[...b, z1 - fv], f(nb, 1), e.v, z1], [[...d, z1], f(nb, 1), e.v, z1], [[...c, z1], f(na, 1), e.u, z1]);
    if (fh) vier(o, [[...a, z0 + fh], f(na, -1), e.u, z0], [[...b, z0 + fh], f(nb, -1), e.v, z0], [[...d, z0], f(nb, -1), e.v, z0], [[...c, z0], f(na, -1), e.u, z0]); }); });
  if (vorn || hinten) { const D = dreiecke(I[0], I.slice(1)); for (const p of D) { if (vorn) ecke(o, [p[0], p[1], z1], [0, 0, 1], p[0], p[1]); } if (hinten) for (const p of D) ecke(o, [p[0], p[1], z0], [0, 0, -1], p[0], p[1]); }
  return o;
}
const deckel = (P, z, loch = [], n = 1) => { const o = []; for (const p of dreiecke(richtung(P, 1), loch.map(h => richtung(h, -1)))) ecke(o, [p[0], p[1], z], [0, 0, n], p[0], p[1]); return o; };
// Drehkörper: Umriss [Radius, Höhe]; Achse y oder z
function dreh(P, {n = 64, a0 = 0, a1 = 2 * PI, achse = 'y', zu = true, grenze = .85, kappen = true} = {}) {
  const o = [], Q = zu ? richtung(P, 1) : P, y = achse === 'y', w = (r, h, a) => y ? [r * cos(a), h, r * sin(a)] : [r * cos(a), r * sin(a), h], K = kanten(Q, zu, grenze).filter(e => e.a[0] > 1e-6 || e.b[0] > 1e-6);
  for (const e of K) for (let i = 0; i < n; i++) { const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n, s = Math.max(e.a[0], e.b[0]); vier(o, [w(...e.a, p), w(...e.na, p), p * s, e.u], [w(...e.a, q), w(...e.na, q), q * s, e.u], [w(...e.b, q), w(...e.nb, q), q * s, e.v], [w(...e.b, p), w(...e.nb, p), p * s, e.v]); }
  if (zu && kappen && Math.abs(a1 - a0) < 6.28) for (const [a, s] of [[a0, -1], [a1, 1]]) { const t = y ? [-sin(a) * s, 0, cos(a) * s] : [-sin(a) * s, cos(a) * s, 0]; for (const p of dreiecke(Q)) ecke(o, w(...p, a), t, p[0], p[1]); }
  return o;
}
const walze = (r, z0, z1, f = .8, n = 48) => dreh([[0, z0], [r - f, z0], [r, z0 + f], [r, z1 - f], [r - f, z1], [0, z1]], {achse: 'z', n});
// Rohr entlang eines Weges; eben = Weg liegt in der xy-Ebene (für halbe, aufgeschnittene Kanäle)
function rohr(W, r, {n = 14, zu = false, von = 0, bis = 2 * PI, innen = false, eben = false, enden = false} = {}) {
  const o = [], m = W.length, R = typeof r === 'function' ? r : () => r, T = W.map((p, i) => { const a = W[zu ? (i - 1 + m) % m : Math.max(0, i - 1)], b = W[zu ? (i + 1) % m : Math.min(m - 1, i + 1)]; return eins([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); }); let N = eins(kreuz(T[0], Math.abs(T[0][2]) < .8 ? [0, 0, 1] : [0, 1, 0]));
  let u = 0; const F = W.map((p, i) => { if (i) u += len([p[0] - W[i - 1][0], p[1] - W[i - 1][1], p[2] - W[i - 1][2]]); if (eben) return [p, eins([T[i][1], -T[i][0], 0]), [0, 0, 1], u, R(i / (m - 1))]; const d = N[0] * T[i][0] + N[1] * T[i][1] + N[2] * T[i][2]; N = eins([N[0] - d * T[i][0], N[1] - d * T[i][1], N[2] - d * T[i][2]]); return [p, N, kreuz(T[i], N), u, R(i / (m - 1))]; });
  const g = (f, a) => { const c = cos(a), s = sin(a), v = [0, 1, 2].map(k => f[1][k] * c + f[2][k] * s); return [[0, 1, 2].map(k => f[0][k] + v[k] * f[4]), innen ? v.map(x => -x) : v, f[3], a * f[4]]; };
  for (let i = 0; i < (zu ? m : m - 1); i++) for (let j = 0; j < n; j++) { const a = von + (bis - von) * j / n, b = von + (bis - von) * (j + 1) / n, p = F[i], q = F[(i + 1) % m]; vier(o, g(p, a), g(q, a), g(q, b), g(p, b)); }
  if (enden) for (const [f, s, t] of [[F[0], -1, T[0]], [F[m - 1], 1, T[m - 1]]]) for (let j = 0; j < n; j++) { const a = von + (bis - von) * j / n, b = von + (bis - von) * (j + 1) / n; for (const p of [f[0], g(f, a)[0], g(f, b)[0]]) ecke(o, p, t.map(x => x * s)); }
  return o;
}
function setze(o, m) { const r = new Array(o.length), k = [0, 1, 2].map(i => Math.hypot(m[i * 4], m[i * 4 + 1], m[i * 4 + 2])); for (let i = 0; i < o.length; i += 8) { const p = M.punkt(m, [o[i], o[i + 1], o[i + 2]]), a = [o[i + 3] / k[0], o[i + 4] / k[1], o[i + 5] / k[2]], n = eins([0, 1, 2].map(j => m[j] / k[0] * a[0] + m[4 + j] / k[1] * a[1] + m[8 + j] / k[2] * a[2])); r[i] = p[0]; r[i + 1] = p[1]; r[i + 2] = p[2]; r[i + 3] = n[0]; r[i + 4] = n[1]; r[i + 5] = n[2]; r[i + 6] = o[i + 6]; r[i + 7] = o[i + 7]; } return r; }
const samt = (...l) => { const o = []; for (const x of l) for (let i = 0; i < x.length; i++) o.push(x[i]); return o; };
// Sechskant-Schraube, Kopf nach vorn (+z)
const schraube = (x, y, z, r = 5, h = 5) => setze(samt(zug(kreis(r, 6), 0, h, {fase: .7}), walze(r * 1.25, -1.4, 0, .3, 24)), M.ort(x, y, z));
// Zahnrad
function zahnrad(z, r, {kopf = 2, fuss = 2.4, innen = false} = {}) { const P = [], s = innen ? -1 : 1; for (let i = 0; i < z; i++) for (const [t, h] of [[-.27, -fuss], [-.13, kopf], [.13, kopf], [.27, -fuss]]) { const a = (i + t) / z * 2 * PI; P.push([(r + s * h) * cos(a), (r + s * h) * sin(a)]); } return P; }

// ---------- Zeichnen ----------
const V3 = '#version 300 es\nprecision highp float;precision highp int;\n';
const TEIL_V = V3 + `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aT; uniform mat4 uVP,uM,uSM; out vec3 vW,vN,vL,vNL; out vec2 vT; out vec4 vS;
void main(){ vec4 w=uM*vec4(aP,1.); vW=w.xyz; mat3 m=mat3(uM); vec3 k=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])); vN=m*(aN/k); vL=aP; vNL=aN; vT=aT; vS=uSM*vec4(w.xyz+normalize(vN)*1.4,1.); gl_Position=uVP*w; }`;
const TEIL_F = V3 + `precision highp sampler2DShadow; in vec3 vW,vN,vL,vNL; in vec2 vT; in vec4 vS; out vec4 o;
uniform vec3 uAuge,uF,uGlut,uLicht,uLP,uLF; uniform vec2 uDr; uniform vec3 uMi; uniform float uBl,uMe,uRa,uAl,uFade,uSch,uWahl,uZeit,uLauf,uTief; uniform int uMus; uniform mat4 uM3; uniform sampler2DShadow uS;
float h31(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float rau(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
// Fotostudio: dunkler Raum, grosses Licht oben, zwei Leuchtstreifen an den Seiten
vec3 studio(vec3 d,float r){ d=vec3(d.x*uDr.x-d.z*uDr.y,d.y,d.z*uDr.x+d.x*uDr.y); float k=.05+.75*r; vec3 c=mix(vec3(.030,.032,.045),vec3(.13,.14,.18),smoothstep(-.6,1.,d.y));
 c+=vec3(1.9,1.82,1.7)*smoothstep(.80-k,.80+k*.6,dot(d,normalize(vec3(-.25,.86,.45))))*(1.-.45*r);
 float a=atan(d.x,d.z); c+=vec3(.75,1.05,1.7)*smoothstep(.16+k*.8,.16-k*.1,abs(a+1.35))*smoothstep(.85+k*.3,.35,abs(d.y-.1))*(1.-.6*r);
 c+=vec3(.98,.84,.68)*smoothstep(.13+k*.8,.13-k*.1,abs(a-1.45))*smoothstep(.85+k*.3,.35,abs(d.y-.05))*(1.-.6*r);
 c+=vec3(.27,.28,.31)*smoothstep(1.4,.0,abs(a-.05))*smoothstep(1.,.2,abs(d.y)); c+=vec3(.55,.52,.5)*smoothstep(.10+k*.6,.0,abs(a-.35))*smoothstep(.7+k*.3,.2,abs(d.y-.25))*(1.-.7*r); return c; }
float schatten(){ vec3 p=vS.xyz*.5+.5; if(any(greaterThan(abs(p-.5),vec3(.499)))) return 1.; float s=0.; for(int i=0;i<9;i++) s+=texture(uS,vec3(p.xy+vec2(float(i%3)-1.,float(i/3)-1.)*.00085,p.z-.0016)); return s/9.; }
void main(){
 if(uFade<1.){ vec2 q=floor(mod(gl_FragCoord.xy,4.)); float b=mod(q.x*2.+q.y*3.+floor(q.x*.5+q.y)*5.,16.)/16.+.03; if(b>uFade) discard; }
 vec3 n=normalize(vN),v=normalize(uAuge-vW); if(uMus==9){ float r=length(vW.xz)/900.; float s=schatten(); vec3 c=mix(vec3(.020,.022,.036),vec3(.0048,.0056,.0135),smoothstep(0.,.62,r))*(.38+.62*s); c+=uGlut*exp(-r*r*(uLauf>1.?9.:34.))*s; if(uLauf>1.){ vec2 q=abs(fract(vW.xz/uLauf)-.5)*uLauf,w=fwidth(vW.xz)*.8; float g=max(smoothstep(.55+w.x,.55,uLauf*.5-q.x),smoothstep(.55+w.y,.55,uLauf*.5-q.y)); c+=uGlut*2.6*g*exp(-r*r*5.)*(.35+.65*s); } o=vec4(pow(c,vec3(1./2.2)),smoothstep(.95,.35,r)); return; }
 vec3 F=uF; float me=uMe,ra=uRa; bool schnitt=uSch>.5&&vL.z>-.06&&vNL.z>.97;
 if(schnitt){ float w=rau(vL*vec3(.10,1.7,1.)); F=uSch>1.5?mix(vec3(.225,.215,.200),vec3(.180,.172,.160),w):mix(vec3(.335,.026,.022),vec3(.285,.020,.018),w); me=0.; ra=.34; }
 else if(uMus==1){ float w=rau(vec3(vT.y*3.2,vT.x*.05,1.))-.5; ra+=w*.12; n=normalize(n+w*.035); }
 else if(uMus==2){ vec3 q=vL*.42; float a=rau(q),e=.35; vec3 g=vec3(rau(q+vec3(e,0,0))-a,rau(q+vec3(0,e,0))-a,rau(q+vec3(0,0,e))-a); n=normalize(n-g*.105); F*=.95+.10*rau(vL*.06); }
 else if(uMus==3){ float w=fract(vT.x/3.1)-.5; vec3 t=normalize(cross(n,dFdx(vW)*1e-4+vec3(.001,.002,1.))); n=normalize(n+t*w*1.15); F*=1.-.62*smoothstep(.33,.5,abs(w)); }
 else if(uMus==4){ float w=fract((vT.x+uLauf)/8.); F*=.55+.6*smoothstep(.12,.2,abs(w-.5)); }
 else if(uMus==5){ vec2 q=abs(vL.xy); float k=abs(vNL.z)>.7?max(q.x-8.,q.y-uLauf):vT.y, w=fract(k/2.05)-.5; F*=(1.-.66*smoothstep(.30,.5,abs(w)))*(.9+.2*h31(vec3(floor(k/2.05),2.,3.))); if(abs(vNL.z)<.7){ vec3 t=normalize(mat3(uM3)*vec3(0,0,1)); n=normalize(n+t*w*1.1); } }
 else if(uMus==6){ vec3 q=uLauf>2.5?vL.zxy:uLauf>1.5?vL.yzx:vL, k=q*vec3(.010,.045,.045)+3.7; float a=rau(k),j=rau(k*2.3+7.)*.5+a, w=fract((q.y+q.z*.7)*.055+j*2.6), ring=smoothstep(0.,.75,w)*smoothstep(1.,.86,w), fa=rau(q*vec3(.07,1.5,1.5)), po=smoothstep(.70,.86,rau(q*vec3(.16,3.1,3.1)+11.)); F*=mix(1.12,.60,ring)*(.80+.40*fa)*(1.-.42*po); ra+=.10*po+.05*fa; n=normalize(n+(fa-.5)*.05); }
 if(dot(n,v)<0.) n=-n; float nv=max(dot(n,v),.02); vec3 f0=mix(vec3(.045),F,me),r=normalize(reflect(-v,n)+(vW-uMi)*.0040/(1.+length(vW-uMi)/110.)); float an=1.; if(me>.5&&!schnitt&&abs(vNL.z)>.97&&uMus!=3){ vec3 q=mat3(uM3)*vec3(vL.xy,0.); float l=length(q); q/=l+.001; float w=abs(dot(q,normalize(vec3(uLicht.x,uLicht.y,uLicht.z)))); an=mix(.8,.34+1.25*w*w*w,smoothstep(3.,14.,l)); an*=.94+.12*rau(vec3(l*2.6,1.,2.)); }
 float s=schatten(),nl=max(dot(n,uLicht),0.),tief=mix(1.,.62,uTief*smoothstep(-4.,-85.,vL.z)); vec3 h=normalize(uLicht+v); float nh=max(dot(n,h),0.),a2=max(ra*ra,.02); a2*=a2; float dd=nh*nh*(a2-1.)+1.,D=a2/(3.1416*dd*dd);
 vec3 fr=f0+(max(vec3(1.-ra),f0)-f0)*pow(1.-nv,5.); float hof=mix(.55,1.,clamp(.5+.5*n.y+.25*n.z,0.,1.));
 vec3 c=F*(1.-me)*(mix(vec3(.085,.088,.115),vec3(.27,.28,.33),.5+.5*n.y)*hof*(.55+.45*s)*tief+vec3(1.55,1.48,1.36)*nl*s*tief);
 c+=studio(r,ra)*fr*tief*(.42+.58*s)*an; c+=fr*min(D,12.)*.16*nl*s*vec3(1.5,1.42,1.3)*tief;
 vec3 zl=uLP-vW; float ld=dot(zl,zl); c+=uBl*uLF*(F*.9+.04)*(.22+max(dot(n,normalize(zl)),0.))/(1.+ld*.0017);
 c+=uGlut; if(uWahl>.5){ c=c*1.30+vec3(1.,.70,.26)*(.035+.80*pow(1.-nv,2.4)); } else if(uWahl<0.) c=mix(c,mix(vec3(dot(c,vec3(.3,.59,.11))),c,.45)*.26,-uWahl);
 c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),uAl); }`;
const SCHATTEN_V = V3 + `layout(location=0) in vec3 aP; uniform mat4 uSM,uM; void main(){ gl_Position=uSM*uM*vec4(aP,1.); }`, LEER_F = V3 + 'uniform vec4 uId; out vec4 o; void main(){ float z=gl_FragCoord.z*255.; o=vec4(uId.r,floor(z)/255.,fract(z),1.); }';
const NUMMER_V = V3 + `layout(location=0) in vec3 aP; uniform mat4 uVP,uM; void main(){ gl_Position=uVP*uM*vec4(aP,1.); }`;
const GRUND_V = V3 + `out vec2 vU; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); vU=p; gl_Position=vec4(p,1.,1.); }`;
const GRUND_F = V3 + `in vec2 vU; out vec4 o; uniform vec2 uZ; uniform float uAsp; uniform vec3 uTon; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec2 p=(vU-uZ)*vec2(uAsp,1.); float r=length(p); vec3 c=mix(vec3(.0215,.0245,.047)+uTon*.05,vec3(.0042,.0050,.0125),smoothstep(0.,1.35,r)); c+=(h(gl_FragCoord.xy)-.5)/255.; o=vec4(pow(c,vec3(1./2.2)),1.); }`;
const FUNKE_V = V3 + `layout(location=0) in vec4 aP; layout(location=1) in vec4 aF; uniform mat4 uVP,uM; uniform float uPx; out vec4 vF; void main(){ gl_Position=uVP*uM*vec4(aP.xyz,1.); gl_PointSize=clamp(aP.w*uPx/gl_Position.w,1.5,220.); vF=aF; }`;
const FUNKE_F = V3 + `in vec4 vF; out vec4 o; void main(){ float r=length(gl_PointCoord-.5)*2.,a=smoothstep(1.,.0,r); a*=a; o=vec4(vF.rgb*a*max(vF.a,0.),a*max(vF.a,0.)); }`;

window.MotorBild = function (cv) {
  const gl = cv.getContext('webgl2', {antialias: true, alpha: false, powerPreference: 'high-performance'}); if (!gl) return null;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, q] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(t); gl.shaderSource(s, q); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const U = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i), l = gl.getUniformLocation(p, a.name); U[a.name] = v => { switch (a.type) { case gl.FLOAT: gl.uniform1f(l, v); break; case gl.INT: case gl.SAMPLER_2D: case gl.SAMPLER_2D_SHADOW: gl.uniform1i(l, v); break; case gl.FLOAT_VEC2: gl.uniform2fv(l, v); break; case gl.FLOAT_VEC3: gl.uniform3fv(l, v); break; case gl.FLOAT_VEC4: gl.uniform4fv(l, v); break; case gl.FLOAT_MAT4: gl.uniformMatrix4fv(l, false, v); } }; }
    return {p, set(o) { gl.useProgram(p); for (const k in o) if (U[k]) U[k](o[k]); }}; };
  const P = {teil: prog(TEIL_V, TEIL_F), schatten: prog(SCHATTEN_V, LEER_F), nummer: prog(NUMMER_V, LEER_F), grund: prog(GRUND_V, GRUND_F), funke: prog(FUNKE_V, FUNKE_F)}, leer = gl.createVertexArray();
  function netz(o, dyn) { const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(o), dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); [3, 3, 2].reduce((s, n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, s); return s + n * 4; }, 0); gl.bindVertexArray(null); let z0 = 0, z1 = 0; if (!dyn) for (let i = 2; i < o.length; i += 8) { if (o[i] < z0) z0 = o[i]; if (o[i] > z1) z1 = o[i]; } return {v, b, n: o.length / 8, z0, z1}; }
  function erneuern(m, o) { gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.bufferData(gl.ARRAY_BUFFER, o instanceof Float32Array ? o : new Float32Array(o), gl.DYNAMIC_DRAW); m.n = o.length / 8; }
  // Funken und Gasteilchen: [x, y, z, Grösse, r, g, b, Kraft]
  const fu = {v: gl.createVertexArray(), b: gl.createBuffer()}; gl.bindVertexArray(fu.v); gl.bindBuffer(gl.ARRAY_BUFFER, fu.b); for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); } gl.bindVertexArray(null);
  // Schattenbild
  const SG = Math.min(innerWidth, innerHeight) < 600 ? 1024 : 2048, st = gl.createTexture(), sf = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, st); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SG, SG); for (const [k, w] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, w);
  gl.bindFramebuffer(gl.FRAMEBUFFER, sf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, st, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  // Antippen: kleines Nummernbild
  const nf = gl.createFramebuffer(), nt = gl.createTexture(), nd = gl.createRenderbuffer(); let ng = [0, 0];
  const boden = netz([[-1500, -1500], [1500, -1500], [1500, 1500], [-1500, -1500], [1500, 1500], [-1500, 1500]].flatMap(([x, z]) => [x, 0, z, 0, 1, 0, 0, 0]));

  const S = {W: 1, H: 1, dpr: 1, vp: M.ein(), auge: [0, 0, 1000], tan: .2};
  function groesse() { S.dpr = Math.min(2, window.devicePixelRatio || 1); S.W = innerWidth; S.H = innerHeight; const w = Math.round(S.W * S.dpr), h = Math.round(S.H * S.dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
  // Kamera schaut auf «ziel»; ox/oy verschieben die Bildmitte (-1 … 1)
  function kamera(ziel, gier, nick, dist, fov, ox = 0, oy = 0, asp = S.W / S.H) {
    const f = [-sin(gier) * cos(nick), -sin(nick), -cos(gier) * cos(nick)], a = ziel.map((x, i) => x - f[i] * dist), r = eins(kreuz(f, [0, 1, 0])), u = kreuz(r, f), t = Math.tan(fov / 2), n = Math.max(20, dist - 760), w = dist + 2800;
    const pr = [1 / (t * asp), 0, 0, 0, 0, 1 / t, 0, 0, -ox, -oy, -(w + n) / (w - n), -1, 0, 0, -2 * w * n / (w - n), 0], d = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    S.vp = M.mal(pr, [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -d(r, a), -d(u, a), d(f, a), 1]); S.auge = a; S.nf = [n, w]; S.tan = t; S.r = r; S.u = u; S.f = f; const g = gier + .3, c = cos(g), s = sin(g); LICHT = [L0[0] * c + L0[2] * s, L0[1], L0[2] * c - L0[0] * s]; DR = [c, s];
  }
  const aufBild = p => { const m = S.vp, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return {x: ((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * .5 + .5) * S.W, y: (.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * .5) * S.H, w}; };
  const L0 = eins([-.42, .78, .62]); let LICHT = L0, DR = [1, 0];
  function lichtM(mitte, r) { const f = LICHT.map(x => -x), rr = eins(kreuz(f, [0, 1, 0])), u = kreuz(rr, f), d = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], q = 1 / r, z = 1 / (r * 2.2); return [rr[0] * q, u[0] * q, f[0] * z, 0, rr[1] * q, u[1] * q, f[1] * z, 0, rr[2] * q, u[2] * q, f[2] * z, 0, -d(rr, mitte) * q, -d(u, mitte) * q, -d(f, mitte) * z, 1]; }
  // sz: {teile, funken, mitte, radius, boden, ton, blitz: {p, f}}
  function zeichne(sz, o = {}) {
    const T = sz.teile.filter(t => t.da !== false && (t.fade == null || t.fade > .02)), sm = lichtM(sz.mitte, sz.radius);
    gl.bindFramebuffer(gl.FRAMEBUFFER, sf); gl.viewport(0, 0, SG, SG); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); P.schatten.set({uSM: sm, uId: [0, 0, 0, 0]});
    for (const t of T) if (!t.glas && !t.ohneSchatten && !(t.fade < .5)) { gl.bindVertexArray(t.m.v); P.schatten.set({uM: t.M}); gl.drawArrays(gl.TRIANGLES, 0, t.m.n); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, o.w || cv.width, o.h || cv.height); gl.clearColor(.03, .035, .06, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(leer); P.grund.set({uZ: [o.ox || 0, (o.oy || 0)], uAsp: (o.w || cv.width) / (o.h || cv.height), uTon: sz.ton || [0, 0, 0]}); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, st); const bl = sz.blitz || {p: [0, 0, 0], f: [0, 0, 0]};
    P.teil.set({uVP: S.vp, uSM: sm, uS: 0, uAuge: S.auge, uLicht: LICHT, uDr: DR, uMi: sz.mitte, uZeit: sz.zeit || 0, uLP: bl.p, uLF: bl.f});
    const male = t => { const s = t.stoff; gl.bindVertexArray(t.m.v); P.teil.set({uM: t.M, uM3: t.M, uF: t.farbe || s.f, uMe: s.me, uRa: s.ra, uMus: s.mus || 0, uGlut: t.glut || [0, 0, 0], uAl: t.al == null ? 1 : t.al, uFade: t.fade == null ? 1 : t.fade, uSch: +t.schnitt || 0, uWahl: t.wahl || 0, uLauf: t.lauf || 0, uBl: t.hell || 0, uTief: t.tief || 0}); gl.drawArrays(gl.TRIANGLES, 0, t.m.n); };
    for (const t of T) if (!t.glas) male(t);
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE); gl.depthMask(false);
    if (!o.ohneBoden) { gl.bindVertexArray(boden.v); P.teil.set({uM: M.ort(0, sz.boden, 0), uMus: 9, uFade: 1, uAl: 1, uGlut: sz.bodenGlut || [.05, .035, .018], uLauf: sz.raster || 0}); gl.drawArrays(gl.TRIANGLES, 0, boden.n); }
    for (const t of T) if (t.glas) male(t);
    if (sz.funken && sz.funken.length) { gl.bindVertexArray(fu.v); gl.bindBuffer(gl.ARRAY_BUFFER, fu.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(sz.funken), gl.DYNAMIC_DRAW); P.funke.set({uVP: S.vp, uM: sz.funkenM || M.ein(), uPx: (o.h || cv.height) / S.tan / 2}); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); if (sz.hell) gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.POINTS, 0, sz.funken.length / 8); }
    gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null);
  }
  function nummern(sz) {
    const w = Math.max(1, Math.round(S.W / 2)), h = Math.max(1, Math.round(S.H / 2)); if (ng[0] !== w || ng[1] !== h) { ng = [w, h]; gl.bindTexture(gl.TEXTURE_2D, nt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.bindRenderbuffer(gl.RENDERBUFFER, nd); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, nf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, nt, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, nd); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, nf); gl.viewport(0, 0, w, h); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); P.nummer.set({uVP: S.vp}); const L = sz.teile.filter(t => t.da !== false && !t.glas && !(t.fade < .5) && t.name);
    L.forEach((t, i) => { gl.bindVertexArray(t.m.v); P.nummer.set({uM: t.M, uId: [(i + 1) / 255, 0, 0, 1]}); gl.drawArrays(gl.TRIANGLES, 0, t.m.n); }); return L;
  }
  // Welche Punkte sieht man wirklich? L: [{p: [x, y, z], namen: [...]}]
  function sicht(sz, PL) {
    const L = nummern(sz), [w, h] = ng, [n, f] = S.nf, q = new Uint8Array(100), r = PL.map(({p, namen}) => { const a = aufBild(p), px = Math.round(a.x / 2), py = h - 1 - Math.round(a.y / 2); if (px < 3 || py < 3 || px > w - 4 || py > h - 4) return true; gl.readPixels(px - 2, py - 2, 5, 5, gl.RGBA, gl.UNSIGNED_BYTE, q); let g = 0; for (let i = 0; i < 100; i += 4) { if (!q[i] || namen.includes(L[q[i] - 1].name)) { g++; continue; } const nd = 2 * (q[i + 1] + q[i + 2] / 255) / 255 - 1; if (2 * f * n / (f + n - nd * (f - n)) > a.w - 14) g++; } return g >= 8; });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null); return r;
  }
  function treffer(sz, x, y) {
    const L = nummern(sz), h = ng[1], q = new Uint8Array(4 * 81), px = Math.round(x / 2), py = h - 1 - Math.round(y / 2); gl.readPixels(px - 4, py - 4, 9, 9, gl.RGBA, gl.UNSIGNED_BYTE, q); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null);
    const mitte = q[4 * 40]; if (mitte) return L[mitte - 1].name; const z = {}; for (let i = 0; i < 81; i++) if (q[i * 4]) z[q[i * 4]] = (z[q[i * 4]] || 0) + 1; const b = Object.entries(z).sort((a, c) => c[1] - a[1])[0]; return b ? L[b[0] - 1].name : null;
  }
  // kleines Bild für die Leiste
  function bildchen(sz, px, ziel, gier, nick, dist) { const w = Math.min(px, cv.width, cv.height), c = document.createElement('canvas'); c.width = c.height = w; kamera(ziel, gier, nick, dist, .5, 0, 0, 1); zeichne(sz, {w, h: w, ohneBoden: true}); c.getContext('2d').drawImage(cv, 0, cv.height - w, w, w, 0, 0, w, w); return c; }
  return {gl, S, netz, erneuern, groesse, kamera, aufBild, zeichne, treffer, sicht, bildchen};
};
window.MotorForm = {M, PI, len, eins, kreuz, kanten, versetzt, kreis, bogen, rund, dreiecke, richtung, flaeche, zug, deckel, dreh, walze, rohr, setze, samt, schraube, zahnrad};
})();
