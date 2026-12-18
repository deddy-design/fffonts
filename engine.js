/* FFFonts font engine: handwriting samples -> complete OpenType font.
   Pipeline: style analysis -> glyph recipes (your samples or skeleton strokes in your style)
   -> raster -> contour trace -> smoothing -> spacing -> auto kerning -> calt alternates -> OTF/WOFF. */
(function (G) {
'use strict';
const UPM = 1000, CAP = 700, RS = 0.24; // raster px per font unit

/* ---------- small helpers ---------- */
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function noise1(seed) { const r = rng(seed), v = []; for (let i = 0; i < 64; i++) v.push(r() * 2 - 1); return t => { t = ((t % 64) + 64) % 64; const i = Math.floor(t), f = t - i, s = f * f * (3 - 2 * f); return v[i] * (1 - s) + v[(i + 1) % 64] * s; }; }
const median = a => { a = a.filter(Number.isFinite); if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const fin = (v, d) => Number.isFinite(v) ? v : d;

/* affine [a,b,c,d,e,f]: (x,y)->(a x + c y + e, b x + d y + f) */
const mul = (M, N) => [M[0] * N[0] + M[2] * N[1], M[1] * N[0] + M[3] * N[1], M[0] * N[2] + M[2] * N[3], M[1] * N[2] + M[3] * N[3], M[0] * N[4] + M[2] * N[5] + M[4], M[1] * N[4] + M[3] * N[5] + M[5]];
const app = (M, p) => [M[0] * p[0] + M[2] * p[1] + M[4], M[1] * p[0] + M[3] * p[1] + M[5]];
const T = (x, y) => [1, 0, 0, 1, x, y];
const S = (sx, sy) => [sx, 0, 0, sy, 0, 0];
const R = th => [Math.cos(th), Math.sin(th), -Math.sin(th), Math.cos(th), 0, 0];
const about = (M, cx, cy) => mul(T(cx, cy), mul(M, T(-cx, -cy)));

/* ---------- skeleton data (Hershey) ---------- */
const SKM = { print: { font: 'futural', base: 22, cap: 1, x: 8, desc: 29 }, script: { font: 'scripts', base: 22, cap: 1, x: 13, desc: 34 } };
let SK = null;
function skel() {
  if (SK) return SK; SK = {};
  for (const k of ['print', 'script']) {
    const arr = G.TK_HERSHEY[SKM[k].font], map = {};
    arr.forEach((d, i) => {
      const out = [];
      for (const seg of d.split('M')) { if (!seg.trim()) continue; const n = seg.replace('L', ' ').trim().split(/[\s,]+/).map(Number); const s = []; for (let j = 0; j + 1 < n.length; j += 2) s.push([n[j], n[j + 1]]); if (s.length) out.push(s); }
      map[String.fromCharCode(33 + i)] = out;
    });
    SK[k] = map;
  }
  return SK;
}


const LC_X = 'acemnorsuvwxz', LC_ASC = 'bdfhklt', LC_DESC = 'gpqy';
const isUp = c => /^[A-Z]$/.test(c), isLow = c => /^[a-z]$/.test(c), isDig = c => /^[0-9]$/.test(c);
const LOWMAP = new Set([...'abcdefghijklmnopqrstuvwxyz', ':', ';', '-', '~', '+', '=', '*', '<', '>', '.', ',']);

/* Map a skeleton glyph to font units in the given style. Returns array of strokes (units). */
// Pen paths on a 15-unit cap grid. Lowercase uses ten units to the
// waist and six below the baseline. A slash lifts the pen.
const lettering = {
  Rivet: {
    R: '0,0 0,15 7,15 10,13 10,9 8,7 0,7/4,7 11,0',
    A: '0,0 5,15 7,15 12,0/2,4 10,4',
    O: '3,15 8,15 11,12 11,3 8,0 3,0 0,3 0,12 3,15',
    E: '10,15 0,15 0,0 10,0/0,7 7,7',
    7: '0,12 0,15 11,15 4,0/2,7 11,7',
    v: '0,10 4,0 6,0 10,10', t: '3,14 3,1 4,0 7,0/0,10 7,10',
    l: '0,15 3,15 3,0 6,0'
  },
  Kobar: {
    K: '1,14 2,16 1,6 0,-1/14,17 8,11 0,6 6,6 10,2 15,-1',
    a: '9,8 7,10 3,9 0,5 0,0 3,0 9,9 8,1 10,0 12,2',
    b: '2,16 0,0 5,8 9,10 10,8 8,3 4,0 0,1',
    r: '0,9 1,0 4,8 7,11 9,9',
    t: '6,15 3,3 4,0 9,3/0,8 13,11',
    y: '0,10 0,1 2,0 9,10 7,0 4,-6 0,-7 -2,-5 1,-2 11,2'
  },
  Tinta: {
    T: '0,12 1,15 15,15 16,12/8,15 8,1/4,0 12,0',
    a: '1,8 3,10 7,10 9,8 9,1 11,0/9,6 4,6 1,4 1,1 4,0 7,1 9,3',
    g: '4,10 1,9 0,6 2,3 6,3 9,5 8,9 4,10/7,9 11,11/3,3 1,1 2,0 8,-1 10,-3 8,-6 2,-6 0,-4 2,0',
    n: '0,9 2,10 2,0/2,7 6,10 9,9 10,7 10,1 12,0',
    t: '3,14 3,2 5,0 8,1/0,10 8,10',
    A: '0,0 7,15 14,0/2,5 12,5/-2,0 3,0/11,0 16,0'
  }
};
function letterPath(ch, st) {
  const path = lettering[st.design]?.[ch];
  if (!path) return null;
  const low = isLow(ch);
  return path.split('/').map(s => s.split(' ').map(point => {
    const [u, v] = point.split(',').map(Number);
    const y = !low ? v * CAP / 15 : v < 0 ? -v * st.desc / 6 :
      v <= 10 ? v * st.xH / 10 : st.xH + (v - 10) * (st.asc - st.xH) / 5;
    return [u * st.width * (low ? st.xH / 10 : CAP / 15) + st.slant * y, y];
  }));
}

function skelStrokes(ch, st, opt = {}) {
  const m = SKM[st.base], raw = skel()[st.base][ch];
  if (!raw) return null;
  // Keep the upstroke root. The contextual curve supplies its last sweep.
  let strokes = st.base==='script' && isLow(ch) ? raw.map(s=>{
    const tip=s[s.length-1];
    if(s.length<3 || tip[1]!==17 || tip[0]<=s[s.length-2][0]) return s;
    return s.slice(0,-1);
  }) : raw;
  // Leave daylight between the dot and the ascender even for broad nibs.
  if (st.base==='script' && (ch==='i' || ch==='j') && !opt.dotless) {
    const dotHeight=Math.max(st.asc-st.xH,st.pen*2.7);
    strokes=strokes.map(s=>s.every(p=>p[1]<m.x-.5)
      ? s.map(([x,y])=>[x,m.x-(m.x-y)*dotHeight/Math.max(1,st.asc-st.xH)]) : s);
  }
  if (opt.dotless) strokes = strokes.filter(s => !s.every(p => p[1] < m.x - 0.5));
  const lower = LOWMAP.has(ch);
  const skX = m.base - m.x, skA = m.base - m.cap, skD = m.desc - m.base;
  const capK = CAP / skA;
  const fy = h => {
    if (!lower) return h * capK;
    if (h < 0) return h * (-st.desc) / skD;
    if (h <= skX) return h * st.xH / skX;
    return st.xH + (h - skX) * (st.asc - st.xH) / (skA - skX);
  };
  let minx = Infinity; for (const s of strokes) for (const p of s) minx = Math.min(minx, p[0]);
  if (opt.origin) minx = 0;
  const lf = isLow(ch) ? Math.pow(st.xH / (skX * capK), 0.75) : 1;
  const kx = capK * st.width * lf * (isDig(ch) ? 0.95 : 1);
  return strokes.map(s => s.map(p => { const Y = fy(m.base - p[1]); return [(p[0] - minx) * kx + st.slant * Y, Y]; }));
}

function isSharp(a, b, c) { const u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]]; const lu = Math.hypot(...u), lv = Math.hypot(...v); if (!lu || !lv) return false; return (u[0] * v[0] + u[1] * v[1]) / (lu * lv) < Math.cos(70 * Math.PI / 180); }
function chaikin(pts, iters = 2) {
  for (let k = 0; k < iters; k++) {
    const n = pts.length; if (n < 3) return pts;
    const closed = Math.hypot(pts[0][0] - pts[n - 1][0], pts[0][1] - pts[n - 1][1]) < 1e-6;
    if (closed) {
      const P = pts.slice(0, -1), m = P.length, o = [];
      for (let i = 0; i < m; i++) { const p = P[i], q = P[(i + 1) % m]; const sp = isSharp(P[(i - 1 + m) % m], p, q), sq = isSharp(p, q, P[(i + 2) % m]); o.push(sp ? p : lerp(p, q, .25)); if (!sq) o.push(lerp(p, q, .75)); }
      o.push(o[0]); pts = o; continue;
    }
    const sh = pts.map((p, i) => i > 0 && i < n - 1 && isSharp(pts[i - 1], p, pts[i + 1]));
    const o = [pts[0]];
    for (let i = 0; i < n - 1; i++) {
      const p = pts[i], q = pts[i + 1];
      if (i > 0 && !sh[i]) o.push(lerp(p, q, .25));
      if (i < n - 2) o.push(sh[i + 1] ? q : lerp(p, q, .75));
    }
    o.push(pts[n - 1]); pts = o;
  }
  return pts;
}
function densify(pts, step) { const o = [pts[0]]; for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.ceil(L / step)); for (let j = 1; j <= n; j++) o.push(lerp(p, q, j / n)); } return o; }
function wobble(strokes, amp, seed) {
  if (!amp) return strokes;
  const nx = noise1(seed), ny = noise1(seed ^ 0x9e3779b9);
  return strokes.map((s, si) => { let L = 0; return densify(s, 14).map((p, i, a) => { if (i) L += Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]); const t = L / 160 + si * 7.3; return [p[0] + amp * nx(t), p[1] + amp * ny(t)]; }); });
}
const tfStrokes = (strokes, M) => strokes.map(s => s.map(p => app(M, p)));

/* ---------- raster + trace ---------- */
let CV = null, CX = null;

/* ---------- shared pen model: 10 nibs x 10 textures, used by the writing pad and by generated glyphs ---------- */
const NIBP = {
  round: { rx: .5, ry: .5, rot: 0 }, broad: { rx: .66, ry: .2, rot: -.18 }, rev: { rx: .2, ry: .66, rot: -.18 },
  obl: { rx: .66, ry: .2, rot: -.62 }, obr: { rx: .66, ry: .2, rot: .62 }, oval: { rx: .62, ry: .34, rot: -.45 },
  square: { rx: .44, ry: .44, rot: 0, rect: 1 }, cal: { rx: .78, ry: .09, rot: -.78, rect: 1 },
  brush: { rx: .55, ry: .55, rot: 0, taper: .45, speed: 1 }, pointed: { rx: .5, ry: .5, rot: 0, taper: .3, down: 1 },
};
const hs = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
function inkStroke(ctx, P, w, nibId, ink, seed = 0, hand = null) { // P: points in canvas px, w: pen width in px
  const nb = NIBP[nibId] || NIBP.round, step = Math.max(.5, w * .08);
  const pts = [], raw = [];
  for (let i = 0; i < P.length; i++) { const q = P[i]; if (!i) { pts.push(q); raw.push(w); continue; } const p0 = P[i - 1], d = Math.hypot(q[0] - p0[0], q[1] - p0[1]), n = Math.max(1, Math.ceil(d / step)); for (let j = 1; j <= n; j++) { pts.push([p0[0] + (q[0] - p0[0]) * j / n, p0[1] + (q[1] - p0[1]) * j / n, (p0[2]??.5)+((q[2]??.5)-(p0[2]??.5))*j/n]); raw.push(d); } }
  const N = pts.length, f = new Float32Array(N).fill(1);
  let envelope, reverse=false;
  if(hand?.force && N>2){
    const dx=pts[N-1][0]-pts[0][0],dy=pts[N-1][1]-pts[0][1];
    let length=0;
    for(let j=1;j<N;j++) length+=Math.hypot(pts[j][0]-pts[j-1][0],pts[j][1]-pts[j-1][1]);
    const kind=Math.hypot(dx,dy)<length*.75?'curve':direction(dx,dy);
    envelope=hand.force[kind] || hand.force.all;
    reverse=kind!=='curve' && (kind==='v'?dy:dx)<0;
  }
  for (let i=0;i<N;i++) {
    f[i] *= .4+1.2*(pts[i][2]??.5);
    if (!hand || N<3) continue;
    if (envelope) f[i] *= profileAt(envelope,reverse ? 1-i/(N-1) : i/(N-1));
    if (nb===NIBP.round && hand.weights) {
      const a=pts[Math.max(i-3,0)], b=pts[Math.min(i+3,N-1)];
      const t=(Math.atan2(b[1]-a[1],b[0]-a[0])*8/Math.PI+8)%8, j=Math.floor(t);
      f[i] *= hand.weights[j]+(hand.weights[(j+1)%8]-hand.weights[j])*(t-j);
    }
  }
  if (nb.taper) for (let i = 0; i < N; i++) { const t = N > 1 ? i / (N - 1) : .5, e = Math.min(1, Math.min(t, 1 - t) / nb.taper); f[i] *= .22 + .78 * Math.sqrt(e); }
  if (nb.speed) for (let i = 0; i < N; i++) f[i] *= Math.max(.5, Math.min(1.15, 1.25 - raw[i] / (w * 1.6)));
  if (nb.down) for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 2)], b = pts[Math.min(N - 1, i + 2)], dy = b[1] - a[1], L = Math.hypot(b[0] - a[0], dy) || 1; f[i] *= .5 + .6 * Math.max(0, dy / L); }
  const shape = (x, y, rx, ry, rot) => { rx = Math.max(.4, rx); ry = Math.max(.4, ry);
    if (nb.rect) { const c = Math.cos(rot), s = Math.sin(rot), q = [[-rx, -ry], [rx, -ry], [rx, ry], [-rx, ry]].map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]); ctx.moveTo(q[0][0], q[0][1]); for (let k = 1; k < 4; k++) ctx.lineTo(q[k][0], q[k][1]); ctx.closePath(); }
    else { ctx.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot)); ctx.ellipse(x, y, rx, ry, rot, 0, 7); } };
  const rx0 = w * nb.rx, ry0 = w * nb.ry, S = seed * 13.7;
  const dir = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
  ctx.beginPath();
  if (ink === 'dots') { // pointillism: separate dabs along the path
    const gap = Math.max(2, w * .95); let acc = gap;
    for (let i = 0; i < N; i++) { if (i) acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc < gap) continue; acc = 0; const r = w * .44 * f[i] * (.7 + hs(i, 3 + S) * .45), ox = (hs(i, 5 + S) - .5) * w * .35, oy = (hs(i, 8 + S) - .5) * w * .35; ctx.moveTo(pts[i][0] + ox + r, pts[i][1] + oy); ctx.arc(pts[i][0] + ox, pts[i][1] + oy, r, 0, 7); }
    ctx.fill(); return;
  }
  if (ink === 'bristle') { // separate hair strands that thin and break
    const strands = 7; ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = ctx.fillStyle;
    for (let t = 0; t < strands; t++) { const off = ((t + .5) / strands - .5) * w * 1.0, lw = w * (.13 + hs(t, 21 + S) * .09); ctx.lineWidth = lw; ctx.beginPath(); let on = false;
      for (let i = 0; i < N; i++) { const [dx, dy] = dir(i), nx = -dy, ny = dx, o = off * f[i], g = hs(Math.floor(i / (7 + t)), t + 31 + S) > (t === 0 || t === strands - 1 ? .35 : .08); if (g) { const x = pts[i][0] + nx * o, y = pts[i][1] + ny * o; if (!on) ctx.moveTo(x, y); else ctx.lineTo(x, y); } on = g; }
      ctx.stroke(); }
    ctx.restore(); return;
  }
  const J = { grain: [.08, .1], rough: [.3, .12], dry: [.3, .08], chalk: [.42, .16], ball: [.06, .03], spray: [0, 0] }[ink] || [0, 0];
  let skip = 0;
  for (let i = 0; i < N; i++) {
    const p = pts[i]; let a = f[i], b = f[i], ox = 0, oy = 0;
    if (ink === 'ball') { if (skip > 0) { skip--; continue; } if (hs(i, 41 + S) > .955) { skip = 2 + Math.floor(hs(i, 43 + S) * w * .5); continue; } a *= .82; b *= .82; }
    if (J[0]) { const h1 = hs(Math.round(p[0] * 3), Math.round(p[1] * 3)); a *= 1 - J[0] * .6 + h1 * J[0]; b *= 1 - J[0] * .6 + hs(i, h1 * 9) * J[0]; ox = (hs(i, 2) - .5) * w * J[1]; oy = (hs(i, 5) - .5) * w * J[1]; }
    if (ink === 'blot') { const sw = .72 + .55 * (.5 + .5 * Math.sin(i * .045 + hs(N, 3) * 6)); a *= sw; b *= sw; }
    if (ink === 'spray') { a *= .62; b *= .62; }
    shape(p[0] + ox, p[1] + oy, rx0 * a, ry0 * b, nb.rot);
  }
  if (ink === 'spray') for (let i = 0; i < N; i++) for (let k = 0; k < 2; k++) if (hs(i * 3 + k, 51 + S) > .55) { const ang = hs(i, 53 + k + S) * 6.283, rr = w * (.35 + hs(i, 57 + k + S) * .55), r = Math.max(.5, w * (.03 + hs(i, 59 + k) * .05)), x = pts[i][0] + Math.cos(ang) * rr, y = pts[i][1] + Math.sin(ang) * rr; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 7); }
  ctx.fill();
  const holes = { grain: [.9, .04], rough: [.86, .07], dry: [.76, .08], chalk: [.62, .1] }[ink];
  if (holes) { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); for (let i = 0; i < N; i++) { if (hs(i, 7) > holes[0]) { const p = pts[i], r = w * (holes[1] * .6 + hs(i, 3) * holes[1]), x = p[0] + (hs(i, 1) - .5) * w * .75, y = p[1] + (hs(i, 4) - .5) * w * .75; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 7); } } ctx.fill();
    if (ink === 'dry' || ink === 'chalk') { ctx.lineWidth = Math.max(.6, w * (ink === 'chalk' ? .035 : .05)); ctx.strokeStyle = '#000'; const L = ink === 'chalk' ? 5 : 3; for (let t = 0; t < L; t++) { const off = ((t + .5) / L - .5) * w * .8 + (hs(t, 9) - .5) * w * .1; ctx.beginPath(); let on = false; for (let i = 0; i < N; i++) { const [dx, dy] = dir(i), g = hs(Math.floor(i / 9), t + 11) > (ink === 'chalk' ? .3 : .45); if (g) { const x = pts[i][0] - dy * off, y = pts[i][1] + dx * off; if (!on) ctx.moveTo(x, y); else ctx.lineTo(x, y); } on = g; } ctx.stroke(); } }
    ctx.restore(); }
}
function canvas(w, h) {
  if (!CV) { CV = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(8, 8) : document.createElement('canvas'); CX = CV.getContext('2d', { willReadFrequently: true }); }
  if (CV.width < w || CV.height < h) { CV.width = Math.max(CV.width, w); CV.height = Math.max(CV.height, h); }
  CX.setTransform(1, 0, 0, 1, 0, 0); CX.clearRect(0, 0, w, h); return CX;
}

function trace(mask, W, H) {
  const VW = W + 1, NV = VW * (H + 1);
  const o1 = new Int32Array(NV).fill(-1), o2 = new Int32Array(NV).fill(-1);
  const add = (a, b) => { if (o1[a] < 0) o1[a] = b; else o2[a] = b; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!mask[y * W + x]) continue; const v = y * VW + x;
    if (y === 0 || !mask[(y - 1) * W + x]) add(v, v + 1);
    if (x === W - 1 || !mask[y * W + x + 1]) add(v + 1, v + 1 + VW);
    if (y === H - 1 || !mask[(y + 1) * W + x]) add(v + VW + 1, v + VW);
    if (x === 0 || !mask[y * W + x - 1]) add(v + VW, v);
  }
  const dir = (a, b) => { const d = b - a; return d === 1 ? 0 : d === VW ? 1 : d === -1 ? 2 : 3; };
  const loops = [];
  for (let v = 0; v < NV; v++) {
    while (o1[v] >= 0 || o2[v] >= 0) {
      let cur = v, prev = -1; const pts = []; let guard = 0;
      do {
        let nxt;
        if (o1[cur] >= 0 && o2[cur] >= 0 && prev >= 0) {
          const din = dir(prev, cur), t1 = (dir(cur, o1[cur]) - din + 4) % 4;
          if (t1 === 1) { nxt = o1[cur]; o1[cur] = o2[cur]; o2[cur] = -1; } else { nxt = o2[cur]; o2[cur] = -1; }
        } else if (o1[cur] >= 0) { nxt = o1[cur]; o1[cur] = o2[cur]; o2[cur] = -1; }
        else if (o2[cur] >= 0) { nxt = o2[cur]; o2[cur] = -1; }
        else break;
        pts.push(cur); prev = cur; cur = nxt;
      } while (cur !== v && ++guard < 1e6);
      // keep corners only
      const P = []; const m = pts.length;
      for (let i = 0; i < m; i++) { const a = pts[(i - 1 + m) % m], b = pts[i], c = pts[(i + 1) % m]; if (dir(a, b) !== dir(b, c)) P.push([b % VW, Math.floor(b / VW)]); }
      if (P.length >= 3) loops.push(P);
    }
  }
  return loops;
}
function rdpOpen(pts, eps) {
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st = [[0, pts.length - 1]];
  while (st.length) {
    const [i, j] = st.pop(); const a = pts[i], b = pts[j]; const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1e-9;
    let md = -1, mi = -1;
    for (let k = i + 1; k < j; k++) { const d = Math.abs((pts[k][0] - a[0]) * dy - (pts[k][1] - a[1]) * dx) / L; if (d > md) { md = d; mi = k; } }
    if (md > eps) { keep[mi] = 1; st.push([i, mi], [mi, j]); }
  }
  return pts.filter((_, i) => keep[i]);
}
function rdp(pts, eps) {
  if (pts.length < 5) return pts;
  let fi = 0, fd = -1; for (let i = 1; i < pts.length; i++) { const d = (pts[i][0] - pts[0][0]) ** 2 + (pts[i][1] - pts[0][1]) ** 2; if (d > fd) { fd = d; fi = i; } }
  const a = rdpOpen(pts.slice(0, fi + 1), eps), b = rdpOpen(pts.slice(fi).concat([pts[0]]), eps);
  return a.slice(0, -1).concat(b.slice(0, -1));
}
const area = P => { let s = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; };
function inside(pt, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function orient(polys) {
  return polys.map((P, i) => {
    let depth = 0; for (let j = 0; j < polys.length; j++) if (j !== i && inside(P[0], polys[j])) depth++;
    const A = area(P); return ((depth % 2 === 0) === (A > 0)) ? P : P.slice().reverse();
  });
}

/* chamfer distance transform on binary mask: distance to nearest pixel where mask===target */
function dist(mask, W, H, target) {
  const D = new Float32Array(W * H), INF = 1e9;
  for (let i = 0; i < W * H; i++) D[i] = mask[i] === target ? 0 : INF;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; let d = D[i]; if (!d) continue; if (x) d = Math.min(d, D[i - 1] + 1); if (y) { d = Math.min(d, D[i - W] + 1); if (x) d = Math.min(d, D[i - W - 1] + 1.414); if (x < W - 1) d = Math.min(d, D[i - W + 1] + 1.414); } D[i] = d; }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; let d = D[i]; if (!d) continue; if (x < W - 1) d = Math.min(d, D[i + 1] + 1); if (y < H - 1) { d = Math.min(d, D[i + W] + 1); if (x < W - 1) d = Math.min(d, D[i + W + 1] + 1.414); if (x) d = Math.min(d, D[i + W - 1] + 1.414); } D[i] = d; }
  return D;
}

/* Render a recipe (ops in font units) and trace it into polygons (font units). */
function renderOps(ops, opt = {}) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const ext = (x, y, r) => { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); };
  for (const o of ops) {
    if (o.k === 'str') for (const s of o.strokes) for (const p of s) ext(p[0], p[1], o.pen / 2 + 4);
    else { const w = o.img.width, h = o.img.height; for (const p of [[0, 0], [w, 0], [0, h], [w, h]]) { const q = app(o.M, p); ext(q[0], q[1], 4 + (o.morph > 0 ? o.morph : 0)); } }
  }
  if (!Number.isFinite(x0)) return { polys: [], bbox: null };
  const pad = 3, W = Math.ceil((x1 - x0) * RS) + pad * 2, H = Math.ceil((y1 - y0) * RS) + pad * 2;
  const toPx = M => [RS * M[0], -RS * M[1], RS * M[2], -RS * M[3], RS * (M[4] - x0) + pad, RS * (y1 - M[5]) + pad];
  const ctx = canvas(W, H);
  let mask = new Uint8Array(W * H);
  const grab = () => { const d = ctx.getImageData(0, 0, W, H).data; const m = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) m[i] = d[i * 4 + 3] > 115 ? 1 : 0; return m; };
  const imgs = ops.filter(o => o.k === 'img'), strs = ops.filter(o => o.k === 'str');
  if (imgs.length) {
    for (const o of imgs) { ctx.setTransform(...toPx(o.M)); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(o.img, 0, 0); }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    mask = grab();
    const mr = imgs[0].morph || 0;
    if (Math.abs(mr) > 0.3) {
      const r = Math.abs(mr) * RS;
      if (mr > 0) { const D = dist(mask, W, H, 1); for (let i = 0; i < W * H; i++) mask[i] = D[i] <= r ? 1 : 0; }
      else { const D = dist(mask, W, H, 0); for (let i = 0; i < W * H; i++) mask[i] = D[i] > r ? 1 : 0; }
    }
    if (strs.length) ctx.clearRect(0, 0, W, H);
  }
  if (strs.length) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#000'; ctx.fillStyle = '#000';
    for (const o of strs) {
      ctx.lineWidth = o.pen * RS;
      const nib = opt.nib && opt.nib !== 'round' ? opt.nib : null, lw = o.pen * RS, inkT = opt.ink && opt.ink !== 'smooth' ? opt.ink : null;
      let si = 0;
      for (const s of o.strokes) {
        const P = s.map(p => [(p[0] - x0) * RS + pad, (y1 - p[1]) * RS + pad]);
        let len = 0; for (let i = 1; i < P.length; i++) len += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
        if (nib || inkT || opt.hand?.variable) { inkStroke(ctx, P, lw, nib || 'round', inkT, (opt.seed || 0) % 997 + si++, opt.hand); continue; }
        if (len < 0.5) { ctx.beginPath(); ctx.arc(P[0][0], P[0][1], o.pen * RS / 2, 0, Math.PI * 2); ctx.fill(); continue; }
        ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.stroke();
      }
    }
    const m2 = grab(); for (let i = 0; i < W * H; i++) mask[i] |= m2[i];
  }
  if (opt.clipAbove != null) { const row = Math.floor((y1 - opt.clipAbove) * RS + pad); for (let y = 0; y < Math.min(H, row); y++) mask.fill(0, y * W, y * W + W); }
  const loops = trace(mask, W, H);
  let polys = [];
  for (const L of loops) {
    const P = rdp(L, 1.15); if (P.length < 3 || Math.abs(area(P)) < 4) continue;
    polys.push(P.map(p => [(p[0] - pad) / RS + x0, y1 - (p[1] - pad) / RS]));
  }
  return finishPolys(polys, opt);
}
function finishPolys(polys, opt = {}) {
  if (opt.texture) {
    const nz = noise1(opt.seed || 1), r = rng(opt.seed || 1);
    polys = polys.map((P, pi) => {
      const D = densify(P.concat([P[0]]), 15).slice(0, -1); const n = D.length, out = [];
      for (let i = 0; i < n; i++) { const a = D[(i - 1 + n) % n], b = D[(i + 1) % n], p = D[i]; let nx = b[1] - a[1], ny = -(b[0] - a[0]); const l = Math.hypot(nx, ny) || 1; const d = opt.texture * (nz(i * 0.6 + pi * 11) * 0.7 + (r() - 0.5) * 0.6); out.push([p[0] + nx / l * d, p[1] + ny / l * d]); }
      return rdp(out, 2.2);
    }).filter(P => P.length >= 3);
  }
  polys = orient(polys);
  let bbox = null;
  for (const P of polys) for (const p of P) { if (!bbox) bbox = [p[0], p[1], p[0], p[1]]; bbox[0] = Math.min(bbox[0], p[0]); bbox[1] = Math.min(bbox[1], p[1]); bbox[2] = Math.max(bbox[2], p[0]); bbox[3] = Math.max(bbox[3], p[1]); }
  return { polys, bbox };
}

/* ---------- sample analysis ---------- */
function imgMask(img) {
  const w = img.width, h = img.height, c = canvas(w + 2, h + 2); c.drawImage(img, 1, 1);
  const d = c.getImageData(0, 0, w + 2, h + 2).data, m = new Uint8Array((w + 2) * (h + 2));
  for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 115 ? 1 : 0;
  return { m, W: w + 2, H: h + 2 };
}
function components(m, W, H) {
  const lab = new Int32Array(W * H), comps = []; let id = 0; const q = new Int32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    if (!m[i] || lab[i]) continue; id++; let qh = 0, qt = 0; q[qt++] = i; lab[i] = id; let n = 0, mx = W, my = H, Mx = 0, My = 0;
    while (qh < qt) { const j = q[qh++]; n++; const x = j % W, y = (j / W) | 0; mx = Math.min(mx, x); Mx = Math.max(Mx, x); my = Math.min(my, y); My = Math.max(My, y);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const k = Y * W + X; if (m[k] && !lab[k]) { lab[k] = id; q[qt++] = k; } } }
    comps.push({ id, n, x0: mx, y0: my, x1: Mx, y1: My });
  }
  return { lab, comps };
}
function sampleStats(smp) {
  if (smp._st) return smp._st;
  const { m, W, H } = imgMask(smp.img);
  let A = 0, sx = 0, sy = 0, x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y * W + x]) { A++; sx += x; sy += y; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (!A) return (smp._st = null);
  const cx = sx / A, cy = sy / A; let m20 = 0, m02 = 0, m11 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y * W + x]) { const dx = x - cx, dy = y - cy; m20 += dx * dx; m02 += dy * dy; m11 += dx * dy; }
  m20 /= A; m02 /= A; m11 /= A;
  let P = 0; for (const L of trace(m, W, H)) { const Q = rdp(L, 0.8); for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length]; P += Math.hypot(b[0] - a[0], b[1] - a[1]); } }
  const { comps } = components(m, W, H); comps.sort((a, b) => b.n - a.n);
  const main = comps[0];
  return (smp._st = { A, pen: 2 * A / Math.max(P, 1), slant: -m11 / Math.max(m02, 1e-6), sdx: Math.sqrt(Math.max(m20 - m11 * m11 / Math.max(m02, 1e-6), 1)), w: x1 - x0 + 1, h: y1 - y0 + 1, top: y0 - 1, bot: y1 - 1, left: x0 - 1, mainTop: main.y0 - 1, mainBot: main.y1 - 1, ncomp: comps.length });
}
function dotlessImg(img) {
  const { m, W, H } = imgMask(img), { lab, comps } = components(m, W, H);
  if (comps.length < 2) return img;
  const tot = comps.reduce((s, c) => s + c.n, 0); const top = comps.slice().sort((a, b) => a.y0 - b.y0)[0];
  if (top.n > tot * 0.4) return img;
  const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(img.width, img.height) : Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
  const x = c.getContext('2d'); x.drawImage(img, 0, 0); const id = x.getImageData(0, 0, img.width, img.height);
  for (let y = 0; y < img.height; y++) for (let X = 0; X < img.width; X++) if (lab[(y + 1) * W + X + 1] === top.id) id.data[(y * img.width + X) * 4 + 3] = 0;
  x.putImageData(id, 0, 0); return c;
}

/* moments of a traced glyph (units), for comparing samples and skeletons */
function polyMoments(polys) {
  // rasterize coarse via scanline sampling of polygons (nonzero via even-odd since contours oriented)
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const P of polys) for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  let A = 0, sx = 0, sy = 0; const pts = [];
  for (let y = y0 + 4; y < y1; y += 8) { const xs = []; for (const P of polys) for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); } xs.sort((p, q) => p - q); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = xs[k]; x < xs[k + 1]; x += 8) { pts.push([x, y]); A++; sx += x; sy += y; } }
  if (!A) return null; const cx = sx / A, cy = sy / A; let m20 = 0, m02 = 0, m11 = 0; for (const [x, y] of pts) { m20 += (x - cx) ** 2; m02 += (y - cy) ** 2; m11 += (x - cx) * (y - cy); }
  m20 /= A; m02 /= A; m11 /= A; return { slant: m11 / Math.max(m02, 1e-6), sdx: Math.sqrt(Math.max(m20 - m11 * m11 / Math.max(m02, 1e-6), 1)) };
}


/* ---------- hand traits: how the writer draws verticals, horizontals, curves and corners ----------
   Measured from the vector strokes of drawn samples (cell pixels, y down), all as size-free ratios. */
function rdpIdx(P, eps, a = 0, b = P.length - 1, out = null) {
  out = out || [a]; let md = -1, mi = -1; const [x1, y1] = P[a], [x2, y2] = P[b], L = Math.hypot(x2 - x1, y2 - y1) || 1e-9;
  for (let i = a + 1; i < b; i++) { const d = Math.abs((x2 - x1) * (y1 - P[i][1]) - (x1 - P[i][0]) * (y2 - y1)) / L; if (d > md) { md = d; mi = i; } }
  if (md > eps) { rdpIdx(P, eps, a, mi, out); rdpIdx(P, eps, mi, b, out); } else out.push(b);
  return out;
}
const medianOr = (a, d) => a.length ? median(a) : d;
// Store small, scale-independent profiles. Paths use canvas coordinates here.
function profileAt(values, t) {
  const x = clamp(t, 0, 1) * (values.length - 1), i = Math.floor(x);
  return values[i] + (values[Math.min(i + 1, values.length - 1)] - values[i]) * (x - i);
}
function direction(dx, dy) {
  return Math.abs(dx) < .52 * Math.abs(dy) ? 'v' : Math.abs(dy) < .52 * Math.abs(dx) ? 'h' : dx * dy > 0 ? 'fall' : 'rise';
}
function penProfile(samples, st) {
  const runs = {}, loops = [], widths = Array.from({length: 8}, () => []);
  const pressure = {}, toolWidths = [], tools = new Map(), grain = [], tremor = [];
  function add(kind, points, length) {
    const P = points.slice().sort((a,b) => a[0]-b[0]);
    let j = 1;
    const wave = Array.from({length: 25}, (_,i) => {
      const t = i/24;
      while (j < P.length-1 && P[j][0] < t) j++;
      const a = P[j-1], b = P[j];
      return clamp(a[1]+(b[1]-a[1])*clamp((t-a[0])/(b[0]-a[0] || 1),0,1),-.085,.085);
    });
    wave[0] = wave[24] = 0;
    (runs[kind] ||= []).push({wave,length});
    tremor.push(Math.sqrt(wave.slice(1,-1).reduce((s,v,i)=>s+(v-(wave[i]+wave[i+2])/2)**2,0)/23));
  }
  for (const s of samples) {
    const scale = st.groups[s.src || 'x'].s || CAP/s._st.h;
    for (const k of s.strokes || []) {
      const P = k.pts;
      if (P.length < 2) continue;
      if(k.w>0) toolWidths.push(k.w*scale*median(P.map(p=>.4+1.2*(p[2]??.5))));
      if(P.some(p=>p[2]!=null)){
        const values=P.map(p=>.4+1.2*(p[2]??.5)), mid=median(values);
        // Use distance instead of event count so a pause doesn't widen a letter.
        const arc=[0];
        for(let i=1;i<P.length;i++) arc.push(arc[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
        const dx=P[P.length-1][0]-P[0][0],dy=P[P.length-1][1]-P[0][1];
        const length=arc[arc.length-1], kind=Math.hypot(dx,dy)<length*.75?'curve':direction(dx,dy);
        let j=1;
        const envelope=Array.from({length:17},(_,i)=>{
          const pos=i*length/16;
          while(j<arc.length-1 && arc[j]<pos) j++;
          const t=(pos-arc[j-1])/(arc[j]-arc[j-1]||1);
          return (values[j-1]+t*(values[j]-values[j-1]))/mid;
        });
        if(kind!=='curve' && (kind==='v'?dy:dx)<0) envelope.reverse();
        (pressure[kind] ||= []).push(envelope);
      }
      const key = (k.n || 'round') + ':' + (k.r || 'smooth');
      // Split at the farthest point when the endpoints coincide.
      const last=P[P.length-1], eps=Math.max(2,s._st.h*.065);
      let I=rdpIdx(P,eps);
      if(Math.hypot(last[0]-P[0][0],last[1]-P[0][1])<eps){
        let far=0,dist=0;
        P.forEach(([x,y],i)=>{const d=Math.hypot(x-P[0][0],y-P[0][1]);if(d>dist){far=i;dist=d;}});
        if(far && far<P.length-1) I=rdpIdx(P,eps,0,far).concat(rdpIdx(P,eps,far,P.length-1,[far]).slice(1));
      }
      for (let j=1;j<I.length;j++) {
        const a=P[I[j-1]], b=P[I[j]], dx=b[0]-a[0], dy=b[1]-a[1], L=Math.hypot(dx,dy);
        tools.set(key,(tools.get(key)||0)+L*scale);
        if ('Oo0'.includes(s.ch) || L < .34*s._st.h || I[j]-I[j-1]<3) continue;
        const kind=direction(dx,dy), sign=Math.sign(kind==='v'?dy:dx);
        add(kind,P.slice(I[j-1],I[j]+1).map(([x,y])=>{
          const t=((x-a[0])*dx+(y-a[1])*dy)/(L*L);
          return [sign>0?t:1-t,sign*((y-a[1])*dx-(x-a[0])*dy)/(L*L)];
        }), L*scale);
      }
    }
    const {m,W,H}=imgMask(s.img), pen=s._st.pen;
    // Measure local thickness across the stroke, excluding intersections.
    // Pair opposite edges along four axes, keeping only near-normal cuts.
    const at=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&m[y*W+x];
    for (let y=1;y<H-1;y++) for(let x=1;x<W-1;x++) {
      if (!at(x,y) || (at(x+1,y)&&at(x-1,y)&&at(x,y-1)&&at(x,y+1))) continue;
      let u=0,v=0;
      const r=clamp(Math.round(pen*.4),2,9);
      for(let a=-r;a<=r;a++) for(let b=-r;b<=r;b++) if(at(x+a,y+b)){u+=a;v+=b;}
      const l=Math.hypot(u,v); if(!l) continue;
      u/=l; v/=l;
      let d=1;
      while(d<pen*2.6 && at(Math.round(x+d*u),Math.round(y+d*v))) d++;
      if(d>=pen*2.6 || d<pen*.26) continue;
      const angle=Math.atan2(u,-v);
      widths[(Math.round(angle*8/Math.PI)+8)%8].push(d*scale);
    }
    if (!s.strokes?.length && pen>=4) {
      let rough=0,total=0;
      for(const line of trace(m,W,H)) {
        const len=q=>q.reduce((n,p,i)=>n+Math.hypot(p[0]-q[(i+1)%q.length][0],p[1]-q[(i+1)%q.length][1]),0);
        if(line.length>20){rough+=len(rdp(line,.8));total+=len(rdp(line,Math.max(1,pen*.18)));}
      }
      if(total) grain.push(clamp((rough/total-1.02)*1.6,0,.48));
      // Follow uninterrupted stems and bars in imported handwriting.
      for(const vertical of [true,false]) {
        let path=[];
        const end=vertical?H:W, cross=vertical?W:H;
        const flush=()=>{
          const L=path.length-1;
          if(L>Math.max(10,s._st.h*.34)){
            const points=path.map((x,i)=>[i/L,(vertical?-1:1)*(x-path[0]-(path[L]-path[0])*i/L)/L]);
            if(points.every(p=>Math.abs(p[1])<.09)) add(vertical?'v':'h',points,L*scale);
          }
          path=[];
        };
        for(let i=1;i<end;i++){
          let best,delta=Infinity;
          for(let j=1;j<cross;j++){
            const start=j;
            while(j<cross && (vertical?at(j,i):at(i,j))) j++;
            if(j-start<pen*.4 || j-start>pen*1.9) continue;
            const center=(start+j)/2, diff=path.length?Math.abs(center-path[path.length-1]):0;
            if(diff<delta){delta=diff;best=center;}
          }
          if(delta>Math.max(2,pen*.28)) flush();
          if(best!=null) path.push(best);
        }
        flush();
      }
    }
    if(!'Oo0'.includes(s.ch)) continue;
    // Sample the actual middle of the ink ring after removing slant.
    const {left,top,w,h,slant}=s._st, cx=left+1+w/2, cy=top+1+h/2;
    const ring=Array.from({length:40},(_,i)=>{
      const a=i*Math.PI/20, dy=Math.sin(a)*h/2, dx=Math.cos(a)*w/2-clamp(slant,-.5,.5)*dy;
      let sum=0,count=0;
      for(let j=32;j<=144;j++) if(at(Math.round(cx+dx*j/100),Math.round(cy+dy*j/100))){sum+=j/100;count++;}
      return count?sum/count:NaN;
    });
    const radius=median(ring);
    if(radius>.45 && ring.filter(Number.isFinite).length>=32) loops.push(ring.map(v=>clamp((v||radius)/radius-1,-.22,.22)));
  }
  const paths={};
  for(const [kind,list] of Object.entries(runs)){
    list.sort((a,b)=>b.length-a.length);
    paths[kind]=list.slice(0,4).map(r=>r.wave);
  }
  const values=widths.map(a=>a.length>=5?median(a):NaN), typical=median(values);
  const weights=values.map((v,i)=>{
    if(!Number.isFinite(v)) v=median([values[(i+7)%8],values[(i+1)%8]]);
    return Number.isFinite(v)?clamp(v/typical,.38,1.85):1;
  });
  const ring=loops.length?loops[0].map((_,i)=>median(loops.map(r=>r[i]))):null;
  const tool=[...tools].sort((a,b)=>b[1]-a[1])[0]?.[0].split(':');
  const all=Object.values(pressure).flat();
  const force=all.length?{}:null;
  if(force) for(const [key,group] of Object.entries({...pressure,all})) {
    force[key]=group[0].map((_,i)=>clamp(median(group.map(p=>p[i])),.45,1.55));
  }
  return {paths,ring,weights,tool,force,toolWidth:medianOr(toolWidths,0),grain:medianOr(grain,0),tremor:medianOr(tremor,0)};
}

function handStyle(samples) {
  const bowV = [], bowH = [], tilt = [], jit = [], gaps = [], turnS = [], turnT = [], ends = [], sharpA = [];
  let n = 0;
  for (const s of samples || []) for (const k of s.strokes || []) {
    const P = k.pts; if (!P || P.length < 4) continue;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, L = 0;
    P.forEach((p, i) => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); if (i) L += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); });
    const size = Math.max(x1 - x0, y1 - y0); if (size < 12) continue; n++;
    const endGap = Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]);
    const isLoop = L > 2.4 * size && endGap < .4 * size; if (isLoop) gaps.push(endGap / L);
    // corners: share of turning that happens at sharp vertices
    const Q = rdpIdx(P, Math.max(1.5, .025 * size)).map(i => P[i]);
    let tot = 0, sharp = 0;
    for (let i = 1; i < Q.length - 1; i++) { const a = Math.atan2(Q[i][1] - Q[i - 1][1], Q[i][0] - Q[i - 1][0]), b = Math.atan2(Q[i + 1][1] - Q[i][1], Q[i + 1][0] - Q[i][0]); let d = Math.abs(b - a); if (d > Math.PI) d = 2 * Math.PI - d; tot += d; if (d > .55) { sharp += d; sharpA.push(d); } }
    if (tot > .8) { turnS.push(sharp); turnT.push(tot); }
    // straight runs: verticals and horizontals (not inside loops)
    if (isLoop) continue;
    const I = rdpIdx(P, Math.max(2.5, .07 * size));
    for (let j = 0; j + 1 < I.length; j++) {
      const a = P[I[j]], b = P[I[j + 1]], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      if (len < .3 * size || I[j + 1] - I[j] < 4) continue;
      const nx = -dy / len, ny = dx / len; let mid = 0, cnt = 0, rr = 0; const devs = [];
      for (let i = I[j] + 1; i < I[j + 1]; i++) { const d = (P[i][0] - a[0]) * nx + (P[i][1] - a[1]) * ny, t = ((P[i][0] - a[0]) * dx + (P[i][1] - a[1]) * dy) / (len * len); devs.push([t, d]); }
      // fit d = bow * 4t(1-t), residual = jitter
      let num = 0, den = 0; for (const [t, d] of devs) { const f = 4 * t * (1 - t); num += f * d; den += f * f; }
      const bow = den ? num / den : 0; for (const [t, d] of devs) rr += (d - bow * 4 * t * (1 - t)) ** 2; jit.push(Math.sqrt(rr / Math.max(1, devs.length)) / len);
      if (Math.abs(dx) < .45 * Math.abs(dy)) { const sx = nx * bow; bowV.push((sx || 0) / len); }
      else if (Math.abs(dy) < .3 * Math.abs(dx)) { const sy = ny * bow; bowH.push(-(sy || 0) / len); tilt.push(Math.atan2(-(dx > 0 ? dy : -dy), Math.abs(dx)) * 180 / Math.PI); }
      if (j === 0 || j + 2 === I.length) ends.push(len / size);
    }
  }
  if (!n) return null;
  const sum = a => a.reduce((s, v) => s + v, 0);
  const H = {
    bowV: +clamp(medianOr(bowV, 0), -.12, .12).toFixed(3), bowH: +clamp(medianOr(bowH, 0), -.12, .12).toFixed(3),
    tilt: +clamp(medianOr(tilt, 0), -9, 9).toFixed(1), jitter: +clamp(medianOr(jit, 0), 0, .05).toFixed(4),
    corner: +clamp(turnT.length ? sum(turnS) / Math.max(1e-6, sum(turnT)) : .3, 0, 1).toFixed(2), gap: +clamp(medianOr(gaps, 0), 0, .12).toFixed(3), turn: +clamp(medianOr(sharpA, .8), .5, 1.6).toFixed(2), n,
  };
  if (Math.abs(H.bowV) < .008) H.bowV = 0; if (Math.abs(H.bowH) < .008) H.bowH = 0; if (Math.abs(H.tilt) < 1) H.tilt = 0;
  return H;
}
/* reshape a skeleton stroke (font units, y up) with the writer's traits */
function handShape(s, H, size, index, slant, ch) {
  const closed = s.length > 3 && Math.hypot(s[0][0] - s[s.length - 1][0], s[0][1] - s[s.length - 1][1]) < 2;
  let p = s;
  // corners: angular writers get polygonal curves, smooth writers get extra smoothing
  if (H.corner > .5 && s.length>1) { const eps = clamp(size / 2 * (1 - Math.cos((H.turn || .8) / 2)) * (.6 + .8 * (H.corner - .5)), size * .01, size * .09); p = rdpIdx(p, eps).map(i => p[i]); if (closed && p.length > 2) p[p.length - 1] = p[0]; }
  else p = chaikin(p, H.corner < .2 ? 3 : 2);
  // Transfer asymmetry from round counters to open and closed bowls.
  if(H.ring && p.length>=5 && (closed || 'BCDGOPQRabcdegopqs0689'.includes(ch))){
    const X=p.map(([x,y])=>x-y*slant), Y=p.map(q=>q[1]);
    const w=Math.max(...X)-Math.min(...X),h=Math.max(...Y)-Math.min(...Y);
    const cx=Math.min(...X)+w/2,cy=Math.min(...Y)+h/2;
    if(w>size*.2 && h>size*.22) p=p.map(([x,y],i)=>{
      const dx=X[i]-cx,dy=y-cy;
      const t=(Math.atan2(-dy/h,dx/w)*20/Math.PI+40)%40,j=Math.floor(t);
      const d=(H.ring[j]+(H.ring[(j+1)%40]-H.ring[j])*(t-j))*(closed ? .9 : .55);
      return [x+(dx+slant*dy)*d,y+dy*d];
    });
  }
  // straight runs: bow and tilt
  const out = [p[0]];
  for (let i = 1; i < p.length; i++) {
    const a = out[out.length - 1], b0 = p[i];
    let b = b0; const dx = b0[0] - p[i - 1][0], dy = b0[1] - p[i - 1][1], len = Math.hypot(dx, dy);
    const vert = Math.abs(dx) < .45 * Math.abs(dy), hor = Math.abs(dy) < .45 * Math.abs(dx);
    if (len > size * .22 && hor && H.tilt) { const r = H.tilt * Math.PI / 180 * Math.sign(dx || 1); b = [a[0] + dx * Math.cos(r) - dy * Math.sin(r), a[1] + dx * Math.sin(r) + dy * Math.cos(r)]; }
    const bow = len > size * .22 ? (vert ? H.bowV : hor ? H.bowH : 0) : 0;
    const kind=direction(dx,-dy), paths=H.paths?.[kind];
    if (paths && len>size*.21) {
      const wave=paths[index%paths.length], sign=Math.sign(kind==='v'?-dy:dx);
      for(let j=1;j<24;j++){
        const t=j/24, d=sign*wave[sign>0?j:24-j];
        out.push([a[0]+(b[0]-a[0])*t+dy*d,a[1]+(b[1]-a[1])*t-dx*d]);
      }
    } else if (bow) { const m = Math.max(3, Math.round(len / 40)); for (let j = 1; j < m; j++) { const t = j / m, f = 4 * t * (1 - t) * bow * len; out.push([a[0] + (b[0] - a[0]) * t + (vert ? f : 0), a[1] + (b[1] - a[1]) * t + (hor ? f : 0)]); } }
    out.push(b);
  }
  p = out;
  // closing gap on loops
  if (closed && H.gap > .01) { let L = 0; const seg = []; for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(l); L += l; } let cut = L * H.gap; while (p.length > 3 && cut > 0) { const l = seg.pop(); if (l <= cut) { p = p.slice(0, -1); cut -= l; } else { const q = p[p.length - 1], r = p[p.length - 2], t = cut / l; p = p.slice(0, -1).concat([[q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t]]); cut = 0; } } }
  return p;
}

const DEF = { print: { xr: 0.66, wob: 0.35 }, script: { xr: 0.5, wob: 0.15 } };
function analyze(samples, base = 'print') {
  const good = samples.filter(s => s.img && sampleStats(s));
  const groups = {};
  for (const s of good) (groups[s.src || 'x'] ||= []).push(s);
  const hOf = s => s._st.h;
  const rx = [], ra = [], rd = [];
  const G2 = {};
  for (const [k, arr] of Object.entries(groups)) {
    const cap = median(arr.filter(s => isUp(s.ch) && !'JQ'.includes(s.ch)).map(hOf));
    const xh = median(arr.filter(s => LC_X.includes(s.ch)).map(hOf));
    const as = median(arr.filter(s => 'bdhkl'.includes(s.ch)).map(hOf));
    const ds = median(arr.filter(s => LC_DESC.includes(s.ch)).map(hOf));
    G2[k] = { cap, xh, as, ds };
    if (cap && xh) rx.push(xh / cap); if (cap && as) ra.push(as / cap); if (cap && ds && xh) rd.push((ds - xh) / cap);
    if (!cap && xh && as) ra.push(as / xh * DEF[base].xr);
  }
  const xH = Math.round(clamp(fin(median(rx), DEF[base].xr) * CAP, 330, 640));
  const asc = Math.round(clamp(fin(median(ra), 0) * CAP || Math.max(CAP * 1.04, xH + 190), xH + 130, 920));
  const desc = -Math.round(clamp(fin(median(rd), 0) * CAP || 0.36 * CAP, 170, 380));
  for (const g of Object.values(G2)) g.s = g.cap ? CAP / g.cap : g.xh ? xH / g.xh : g.as ? asc / g.as : null;
  const pens = good.map(s => s._st.pen * (G2[s.src || 'x'].s || 1));
  const pen = Math.round(clamp(fin(median(pens), 60), 14, 180));
  const st = { base, pen, xH, asc, desc, slant: 0, width: 1, wobble: DEF[base].wob, texture: 0, spacing: 1, alts: true, groups: G2 };
  // compare with skeleton versions of the same letters
  const ds = [], ws = [];
  for (const s of good) {
    if (!/[A-Za-z]/.test(s.ch) || 'ijlI-'.includes(s.ch)) continue;
    const sk = skelStrokes(s.ch, st); if (!sk) continue;
    const r = renderOps([{ k: 'str', strokes: sk.map(x => chaikin(x)), pen }]); const mm = polyMoments(r.polys); if (!mm) continue;
    const g = G2[s.src || 'x'], sc = g.s || 1;
    ds.push(s._st.slant - mm.slant); ws.push(s._st.sdx * sc / mm.sdx);
  }
  st.slant = +clamp(fin(median(ds), 0), -0.3, 0.55).toFixed(3);
  st.width = +clamp(fin(median(ws), 1), 0.65, 1.6).toFixed(3);
  if (good.length) {
    const profile = penProfile(good,st);
    const traits = handStyle(good);
    st.hand = {bowV:0,bowH:0,tilt:0,corner:.3,gap:0,jitter:profile.tremor,...traits,...profile};
    st.hand.variable = !!profile.force || profile.weights.some(v=>Math.abs(v-1)>.09);
    if (profile.tool) {
      [st.nib,st.ink]=profile.tool;
      // The physical nib already provides contrast and taper. Use its original
      // diameter so thin strokes are not thinned a second time.
      if (st.nib!=='round' && profile.toolWidth) st.pen=Math.round(clamp(profile.toolWidth,14,180));
    }
    st.texture=profile.grain;
    st.wobble=+clamp(Math.max(st.hand.jitter,profile.tremor)*18,0,1).toFixed(2);
  }
  st.detected = { pen: st.pen, slant: st.slant, width: st.width, wobble: st.wobble };
  return st;
}

/* placement of a sample image into font units */
function sampleMatrix(s, st) {
  const ss = sampleStats(s), g = st.groups && st.groups[s.src || 'x'];
  let sc = g && g.s;
  if (!sc) { const tgt = isUp(s.ch) ? CAP : LC_X.includes(s.ch) ? st.xH : LC_DESC.includes(s.ch) ? st.xH - st.desc : isLow(s.ch) ? st.asc : CAP; sc = tgt / ss.h; }
  let ftop;
  const L = s.line;
  if (L && Number.isFinite(L.base) && (L.xh > 0 || L.cap > 0)) {
    // Read from a page: size from the writer's own line (x-height for lowercase, cap height for
    // capitals and digits) and the baseline exactly where they wrote it, so letters keep their
    // real proportions and sit high or low the way the writer's do.
    const capLike = isUp(s.ch) || /[0-9]/.test(s.ch);
    sc = capLike && L.cap > 0 ? CAP / L.cap : L.xh > 0 ? st.xH / L.xh : CAP / L.cap;
    ftop = (L.base - ss.top) * sc;
  }
  else if (LC_DESC.includes(s.ch)) ftop = st.xH;
  else if (s.ch === 'j') ftop = st.xH + (ss.mainTop - ss.top) * sc;
  else if (s.ch === 'i') ftop = (ss.mainBot - ss.top + 1) * sc;
  else ftop = ss.h * sc;
  const det = st.detected || st;
  const sh = st.slant - det.slant, wm = st.width / det.width;
  // X = sc*wm*(ix-left) + sh*Y ; Y = ftop - sc*(iy-top)
  let M = [sc * wm, 0, -sh * sc, -sc, -sc * wm * ss.left + sh * (ftop + sc * ss.top), ftop + sc * ss.top];
  return { M, morph: (st.pen - det.pen) / 2 };
}


/* ---------- anatomy transfer: build more letters from parts of the user's own samples ----------
   Every derived letter is cut and reassembled from strokes the user actually wrote (stems from H,
   bowls from o/O, arches from n), so it shares their stroke weight, terminals, bowl shape and rhythm. */
function newCanvas(w, h) { w = Math.max(1, Math.ceil(w)); h = Math.max(1, Math.ceil(h)); return typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }); }
function alphaMask(c) { const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height).data, m = new Uint8Array(c.width * c.height); for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 115 ? 1 : 0; return m; }
function upright(s) { // remove the sample's own slant so parts can be cut on vertical/horizontal lines
  const st = sampleStats(s), img = s.img, h = img.height, k = clamp(st.slant, -0.6, 0.6), off = -k * h - Math.min(-k * h, 0);
  const c = newCanvas(img.width + Math.abs(k) * h, h), x = c.getContext('2d'); x.setTransform(1, 0, k, 1, off, 0); x.drawImage(img, 0, 0);
  return tight({ c, k, t: Math.max(2, st.pen) });
}
function tight(u) { const c = u.c, m = alphaMask(c), W = c.width, H = c.height; let x0 = W, y0 = H, x1 = -1, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y * W + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (x1 < 0) return null; const o = newCanvas(x1 - x0 + 1, y1 - y0 + 1); o.getContext('2d').drawImage(c, -x0, -y0); const r = { ...u, c: o, w: o.width, h: o.height }; r.m = alphaMask(o); return r; }
function reslant(c, k) { const h = c.height, e = k * h - Math.min(0, k * h), o = newCanvas(c.width + Math.abs(k) * h, h), x = o.getContext('2d'); x.setTransform(1, 0, -k, 1, e, 0); x.drawImage(c, 0, 0); return o; }
function colRuns(u, ya, yb, thr) { const out = []; let cur = null; const a = Math.floor(u.h * ya), b = Math.max(a + 1, Math.ceil(u.h * yb)); for (let x = 0; x < u.w; x++) { let n = 0; for (let y = a; y < b; y++) n += u.m[y * u.w + x]; const on = n / (b - a) > thr; if (on && !cur) cur = { x0: x, x1: x }; else if (on) cur.x1 = x; else if (cur) { out.push(cur); cur = null; } } if (cur) out.push(cur); return out.filter(r => r.x1 - r.x0 >= 1); }
function crop(c, x, y, w, h) { const o = newCanvas(w, h); o.getContext('2d').drawImage(c, -x, -y); return o; }
function slice3(src, H) { // stretch a vertical piece to height H, keeping its natural top and bottom terminals
  const h = src.height, cap = Math.max(1, Math.min(Math.round(h * 0.28), Math.round(src.width * 1.1))), o = newCanvas(src.width, H), x = o.getContext('2d');
  if (H <= h) { x.drawImage(src, 0, 0, src.width, h, 0, 0, src.width, H); return o; }
  x.drawImage(src, 0, 0, src.width, cap, 0, 0, src.width, cap);
  x.drawImage(src, 0, cap, src.width, h - 2 * cap, 0, cap - 0.5, src.width, H - 2 * cap + 1);
  x.drawImage(src, 0, h - cap, src.width, cap, 0, H - cap, src.width, cap); return o;
}
function slice3h(src, W) { const w = src.width, cap = Math.max(1, Math.min(Math.round(w * 0.2), src.height)), o = newCanvas(W, src.height), x = o.getContext('2d'); if (W <= w) { x.drawImage(src, 0, 0, W, src.height); return o; } x.drawImage(src, 0, 0, cap, src.height, 0, 0, cap, src.height); x.drawImage(src, cap, 0, w - 2 * cap, src.height, cap - 0.5, 0, W - 2 * cap + 1, src.height); x.drawImage(src, w - cap, 0, cap, src.height, W - cap, 0, cap, src.height); return o; }
const disc = (x, cx, cy, r) => { x.beginPath(); x.arc(cx, cy, Math.max(0.8, r), 0, Math.PI * 2); x.fill(); };
function bowlCut(u, a0, a1) { // erase a wedge (angles in degrees, 0 = right, positive = downward) and round the cut ends
  const W = u.w, H = u.h, cx = W / 2, cy = H / 2, o = newCanvas(W, H), x = o.getContext('2d'); x.drawImage(u.c, 0, 0);
  const id = x.getImageData(0, 0, W, H), r0 = a0 * Math.PI / 180, r1 = a1 * Math.PI / 180;
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const a = Math.atan2((y + 0.5 - cy) / (H / 2), (X + 0.5 - cx) / (W / 2)); if (a >= r0 && a <= r1) id.data[(y * W + X) * 4 + 3] = 0; }
  x.putImageData(id, 0, 0); x.fillStyle = '#000';
  for (const a of [r0, r1]) { let s = -1, e = -1; for (let r = 0.3; r <= 1.05; r += 0.004) { const X = Math.round(cx + Math.cos(a) * r * W / 2 - 0.5), Y = Math.round(cy + Math.sin(a) * r * H / 2 - 0.5); if (X < 0 || Y < 0 || X >= W || Y >= H) continue; if (u.m[Y * W + X]) { if (s < 0) s = r; e = r; } } if (s < 0) continue; const rm = (s + e) / 2, px = cx + Math.cos(a) * rm * W / 2, py = cy + Math.sin(a) * rm * H / 2, th = Math.hypot(Math.cos(a) * (e - s) * W / 2, Math.sin(a) * (e - s) * H / 2); disc(x, px, py, th / 2); }
  return o;
}
function deriveSamples(SMP, st) {
  const out = {}, g = st.groups || {}, script = st.base === 'script';
  const pxs = s => { const G0 = g[s.src || 'x']; return G0 && G0.s ? 1 / G0.s : null; }; // px per unit
  const U = {}; const up = ch => { if (!(ch in U)) { const s = SMP[ch]; U[ch] = s && pxs(s) ? upright(s) : null; if (U[ch]) U[ch].src = s.src; } return U[ch]; };
  const same = (...a) => a.every(u => u && u.src === a[0].src);
  const put = (ch, c, k, src) => { if (SMP[ch] || out[ch]) return; const img = reslant(c, k); out[ch] = { ch, img, src, derived: true }; };
  const tryD = (ch, fn) => { if (SMP[ch]) return; try { fn(); } catch (e) { /* fall back to skeleton */ } };
  // stems and bars cut from H
  const Hh = up('H'); let STEM = null, BAR = null, Hrun = null;
  if (Hh) { const r = colRuns(Hh, 0.12, 0.88, 0.55); if (r.length >= 2) { Hrun = [r[0], r[r.length - 1]];
      STEM = crop(Hh.c, Hrun[0].x0 - 1, 0, Hrun[0].x1 - Hrun[0].x0 + 3, Hh.h);
      const bx0 = Hrun[0].x1 + 1, bx1 = Hrun[1].x0 - 1; let y0 = -1, y1 = -1; for (let y = Math.floor(Hh.h * 0.2); y < Hh.h * 0.85; y++) { let n = 0; for (let X = bx0; X <= bx1; X++) n += Hh.m[y * Hh.w + X]; if (n > (bx1 - bx0 + 1) * 0.5) { if (y0 < 0) y0 = y; y1 = y; } else if (y0 >= 0) break; }
      if (y0 >= 0 && bx1 > bx0 + 4) BAR = { c: crop(Hh.c, bx0, y0 - 1, bx1 - bx0 + 1, y1 - y0 + 3), y: (y0 + y1) / 2 / Hh.h }; } }
  const ink = x => { x.fillStyle = '#000'; return x; };
  // ---------- lowercase from o, n (+ stem from H) ----------
  if (!script) {
    const o = up('o'), n = up('n');
    if (o) {
      const t = o.t;
      tryD('c', () => put('c', bowlCut(o, -42, 42), o.k, o.src));
      tryD('e', () => { const c = bowlCut(o, 14, 52), x = ink(c.getContext('2d')); const yb = o.h * 0.48; let xl = 0; for (let X = 0; X < o.w / 2; X++) if (o.m[Math.round(yb) * o.w + X]) xl = X; else if (xl) break; x.fillRect(Math.max(0, xl - 1), yb - t / 2, o.w - Math.max(0, xl - 1) - t * 0.3, t); put('e', c, o.k, o.src); });
      if (STEM && same(o, Hh)) {
        const asc = st.asc * pxs(SMP['o']), desc = -st.desc * pxs(SMP['o']), sw = STEM.width;
        const bd = (ch, right) => tryD(ch, () => { const H = Math.max(asc, o.h + 4), c = newCanvas(o.w + sw, H), x = c.getContext('2d'); const ox = right ? 0 : sw * 0.55; x.drawImage(o.c, ox, H - o.h); const sx = right ? ox + o.w - sw * 0.95 : ox - sw * 0.45 + t * 0.1; x.drawImage(slice3(STEM, H), sx, 0); put(ch, c, o.k, o.src); });
        bd('b', false); bd('d', true);
        const pq = (ch, right) => tryD(ch, () => { const H = o.h + desc, c = newCanvas(o.w + sw, H), x = c.getContext('2d'); const ox = right ? 0 : sw * 0.55; x.drawImage(o.c, ox, 0); const sx = right ? ox + o.w - sw * 0.95 : ox - sw * 0.45 + t * 0.1; x.drawImage(slice3(STEM, H - o.h * 0.1), sx, o.h * 0.1); put(ch, c, o.k, o.src); });
        pq('p', false); pq('q', true);
      }
    }
    if (n) {
      const r = colRuns(n, 0.5, 0.95, 0.6);
      if (r.length >= 2) {
        const L = r[0], R = r[r.length - 1], t = n.t;
        tryD('m', () => { const off = (R.x0 + R.x1) / 2 - (L.x0 + L.x1) / 2, c = newCanvas(n.w + off, n.h), x = c.getContext('2d'); x.drawImage(n.c, 0, 0); x.drawImage(n.c, off, 0); put('m', c, n.k, n.src); });
        tryD('u', () => { const c = newCanvas(n.w, n.h), x = c.getContext('2d'); x.translate(n.w, n.h); x.rotate(Math.PI); x.drawImage(n.c, 0, 0); put('u', c, n.k, n.src); });
        tryD('r', () => { const c = newCanvas(n.w, n.h), x = c.getContext('2d'); const xr = L.x1 + (n.w - L.x1) * 0.58; x.drawImage(n.c, 0, 0); x.clearRect(L.x1 + 1, n.h * 0.46, n.w, n.h); x.clearRect(xr, 0, n.w, n.h); ink(x); let s = -1, e = -1; const X = Math.floor(xr - 1); for (let y = 0; y < n.h * 0.46; y++) if (n.m[y * n.w + X]) { if (s < 0) s = y; e = y; } if (s >= 0) disc(x, xr - 0.5, (s + e) / 2, Math.max(t * 0.45, (e - s) / 2)); const t2 = tight({ c, k: n.k, t }); put('r', t2.c, n.k, n.src); });
        const nstem = crop(n.c, L.x0 - 1, 0, L.x1 - L.x0 + 3, n.h);
        tryD('i', () => { const asc = st.asc * pxs(SMP['n']), gap = (asc - n.h) * 0.42, d = Math.max(t * 1.25, 3), H = n.h + gap + d, c = newCanvas(nstem.width + d, H), x = ink(c.getContext('2d')); const s = STEM && same(n, Hh) ? slice3(STEM, n.h) : crop(n.c, L.x0 - 1, Math.round(n.h * 0.35), L.x1 - L.x0 + 3, Math.round(n.h * 0.65)); x.drawImage(s, 0, H - n.h, s.width, n.h); disc(x, s.width / 2, d / 2 + 0.5, d / 2); put('i', c, n.k, n.src); });
        if (STEM && same(n, Hh)) {
          const asc = st.asc * pxs(SMP['n']);
          tryD('l', () => put('l', slice3(STEM, asc), n.k, n.src));
          tryD('t', () => { const xh = n.h, H = xh + (asc - xh) * 0.62, c = newCanvas(n.w * 0.78, H), x = ink(c.getContext('2d')), s = slice3(STEM, H), sx = c.width * 0.36; x.drawImage(s, sx - s.width / 2, 0); const yc = H - xh + t / 2, len = c.width - t; if (BAR) { const b = slice3h(BAR.c, len); x.drawImage(b, t / 2, yc - b.height / 2); } else x.fillRect(t / 2, yc - t / 2, len, t); disc(x, t / 2, yc, t / 2); disc(x, t / 2 + len, yc, t / 2); put('t', c, n.k, n.src); });
          tryD('h', () => { const c = newCanvas(n.w, asc), x = c.getContext('2d'); x.drawImage(n.c, 0, asc - n.h); const s = slice3(STEM, asc - n.h * 0.4); x.drawImage(s, (L.x0 + L.x1) / 2 - s.width / 2, 0); put('h', c, n.k, n.src); });
          tryD('k', () => { const c = newCanvas(n.w, asc), x = ink(c.getContext('2d')), s = slice3(STEM, asc), sx = (L.x0 + L.x1) / 2; x.drawImage(s, sx - s.width / 2, 0); x.strokeStyle = '#000'; x.lineWidth = t; x.lineCap = 'round'; const jy = asc - n.h * 0.42; x.beginPath(); x.moveTo(n.w - t * 0.6, asc - n.h + t * 0.6); x.lineTo(sx + t * 0.4, jy); x.lineTo(n.w - t * 0.5, asc - t * 0.55); x.stroke(); put('k', c, n.k, n.src); });
        }
      }
    }
  }
  // ---------- capitals from H, O ----------
  if (STEM && Hh) {
    const k = Hh.k, t = Hh.t, W = Hh.w, sc = STEM.width / 2;
    const bar = (x, x0, len, yc, capR) => { if (!BAR) { x.fillRect(x0, yc - t / 2, len, t); } else { const b = slice3h(BAR.c, len); x.drawImage(b, x0, yc - b.height / 2); } if (capR) disc(x, x0 + len, yc, t / 2); };
    tryD('I', () => put('I', STEM, k, Hh.src));
    const EF = (ch, bars) => tryD(ch, () => { const c = newCanvas(W * 0.8, Hh.h), x = ink(c.getContext('2d')); x.drawImage(STEM, 0, 0); for (const [yf, lf] of bars) { const yc = Math.min(Hh.h - t / 2, Math.max(t / 2, yf * Hh.h)); bar(x, sc, lf * W - sc - t / 2, yc, true); } put(ch, c, k, Hh.src); });
    EF('E', [[0, .74], [BAR ? BAR.y : .5, .64], [1, .78]]); EF('F', [[0, .74], [BAR ? BAR.y : .5, .62]]); EF('L', [[1, .74]]);
    tryD('T', () => { const c = newCanvas(W * 1.02, Hh.h), x = ink(c.getContext('2d')); x.drawImage(STEM, c.width / 2 - sc, 0); disc(x, t / 2, t / 2, t / 2); bar(x, t / 2, c.width - t, t / 2, true); put('T', c, k, Hh.src); });
    const O = up('O');
    if (O && same(O, Hh)) {
      tryD('C', () => put('C', bowlCut(O, -40, 40), O.k, O.src));
      tryD('G', () => { const c = bowlCut(O, -40, 12), x = ink(c.getContext('2d')); const yc = O.h * 0.56; bar(x, O.w * 0.52, O.w * 0.48 - O.t * 0.5, yc, false); put('G', c, O.k, O.src); });
      tryD('D', () => { const cut = O.w * 0.24, c = newCanvas(O.w, Math.max(O.h, Hh.h)), x = c.getContext('2d'); const yo = c.height - O.h; x.drawImage(O.c, cut, 0, O.w - cut, O.h, cut, yo, O.w - cut, O.h); x.drawImage(slice3(STEM, c.height), cut - sc, 0); put('D', c, O.k, O.src); });
      tryD('Q', () => { const c = newCanvas(O.w * 1.08, O.h * 1.12), x = ink(c.getContext('2d')); x.drawImage(O.c, 0, 0); x.strokeStyle = '#000'; x.lineWidth = O.t; x.lineCap = 'round'; x.beginPath(); x.moveTo(O.w * 0.58, O.h * 0.7); x.lineTo(c.width - O.t * 0.6, c.height - O.t * 0.6); x.stroke(); put('Q', c, O.k, O.src); });
    }
  }
  return out;
}

/* ---------- charset ---------- */
const ASCII = []; for (let i = 33; i < 127; i++) ASCII.push(String.fromCharCode(i));
const LATIN1 = [...'ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝàáâãäåæçèéêëìíîïñòóôõöøùúûüýÿß'];
const EXTA = [...'ĀāĂăĄąĆćĈĉĊċČčĎďĐđĒēĔĕĖėĘęĚěĜĝĞğĠġĢģĤĥĨĩĪīĬĭĮįİıĴĵĶķĹĺĻļĽľŁłŃńŅņŇňŌōŎŏŐőŒœŔŕŖŗŘřŚśŜŝŞşŠšŢţŤťŨũŪūŬŭŮůŰűŲųŴŵŶŷŸŹźŻżŽžȘșȚț'];
const PUNCT = [...'‘’“”‚„–—…•·«»‹›¡¿€£¥¢©®™°×÷±'];
const MARKS = { '̀': 'grave', '́': 'acute', '̂': 'circ', '̃': 'tilde', '̄': 'macron', '̆': 'breve', '̇': 'dot', '̈': 'dier', '̊': 'ring', '̋': 'dacute', '̌': 'caron', '̧': 'cedilla', '̨': 'ogonek', '̦': 'commab' };
const markShape = {
  acute: [[[-0.18, 0], [0.22, 1]]], grave: [[[0.18, 0], [-0.22, 1]]],
  circ: [[[-0.42, 0.05], [0, 0.9], [0.42, 0.05]]], caron: [[[-0.42, 0.95], [0, 0.1], [0.42, 0.95]]],
  macron: [[[-0.42, 0.5], [0.42, 0.5]]], dot: [[[0, 0.45]]], dier: [[[-0.3, 0.45]], [[0.3, 0.45]]],
  tilde: [[[-0.45, 0.25], [-0.3, 0.65], [-0.12, 0.72], [0.1, 0.42], [0.28, 0.33], [0.45, 0.75]]],
  breve: [[[-0.4, 0.95], [-0.3, 0.35], [0, 0.12], [0.3, 0.35], [0.4, 0.95]]],
  ring: [[[0, 0.05], [0.28, 0.2], [0.33, 0.55], [0.15, 0.9], [-0.15, 0.9], [-0.33, 0.55], [-0.28, 0.2], [0, 0.05]]],
  dacute: [[[-0.38, 0], [-0.08, 1]], [[0.12, 0], [0.42, 1]]],
};

/* ---------- build ---------- */
function build(samples, st, opt = {}) {
  const cursive = st.base === 'script';

  const t0 = Date.now();
  const SMP = {}; for (const s of samples || []) if (s.img && sampleStats(s)) SMP[s.ch] = s;
  const DER = opt.derive === false ? {} : deriveSamples(SMP, st); for (const [ch, s] of Object.entries(DER)) if (sampleStats(s)) SMP[ch] = s;
  const pen = st.pen, seed0 = hash(st.seed || 'tk');
  const amp = st.wobble * (12 + pen * 0.3);
  const glyphs = {}; // name -> {polys,bbox,uni,ch}
  const recipes = {};
  const markPen = pen * 0.9;

  function swashOps(ch, strokes, alt) {
    const g = rng(hash(ch + '|sw' + alt) ^ seed0), K = st.swash, X = st.xH;
    const DESC = 'gjpqyJ', ASC = 'bdhklfK', TAIL = 'aemnuRrzxcLQkh', BAR = 'tfTFEAH';
    const kind = DESC.includes(ch) ? 'desc' : BAR.includes(ch) ? 'bar' : ASC.includes(ch) ? 'asc' : TAIL.includes(ch) ? 'tail' : null;
    if (!kind) return []; const pk = g(); if (!(alt === 0 && 'gyfkRtJQ'.includes(ch)) && pk > K * (alt ? 0.6 : 0.2)) return [];
    let pts = []; for (const s of strokes) if (s.length > 1) { pts.push({ s, i: 0 }, { s, i: s.length - 1 }); }
    if (!pts.length) return [];
    const at = q => q.s[q.i], dirOf = q => { const s = q.s, j = q.i ? Math.max(0, s.length - 4) : Math.min(s.length - 1, 3); const a = s[j], b = s[q.i]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
    const pick = f => pts.reduce((m, q) => f(at(q)) > f(at(m)) ? q : m);
    const bez = (p0, p1, p2, p3, n = 28) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]); } return o; };
    const L = X * (1.25 + g() * 1.1);
    let paths = [];
    if (kind === 'desc') { const q = pick(p => -p[1]), p = at(q), d = dirOf(q), e = [p[0] - L * (0.5 + g() * 0.5), p[1] - L * (0.1 + g() * 0.25)];
      paths.push(bez(p, [p[0] + d[0] * L * 0.5, p[1] + d[1] * L * 0.9], [e[0] + L * 0.9, e[1] - L * 0.35], e).concat(bez(e, [e[0] - L * 0.35, e[1] + L * 0.05], [e[0] - L * 0.1, e[1] + L * 0.4], [e[0] + L * (0.6 + g() * 0.7), e[1] + L * (0.25 + g() * 0.2)]).slice(1))); }
    else if (kind === 'asc') { const q = pick(p => p[1]), p = at(q), up = L * (0.55 + g() * 0.5), back = L * (0.35 + g() * 0.45);
      paths.push(bez(p, [p[0], p[1] + up * 1.1], [p[0] - back * 1.4, p[1] + up * 0.9], [p[0] - back, p[1] + up * 0.35])); }
    else if (kind === 'tail') { const q = pick(p => p[0] - p[1] * 0.6), p = at(q), d = dirOf(q), run = L * (0.45 + g() * 0.4);
      const e = [p[0] + run, p[1] + run * (g() < 0.5 ? 0.9 : -0.25)];
      paths.push(bez(p, [p[0] + d[0] * run * 0.5, p[1] + d[1] * run * 0.5 - run * 0.15], [e[0] - run * 0.4, e[1] - run * 0.5], e)); }
    else { let best = null, bl = 0; for (const s of strokes) { const a = s[0], b = s[s.length - 1], dx = Math.abs(b[0] - a[0]), dy = Math.abs(b[1] - a[1]); if (dx > dy * 2 && dx > bl) { bl = dx; best = s; } }
      if (!best) return []; const a = best[0][0] < best[best.length - 1][0] ? best[0] : best[best.length - 1], b = a === best[0] ? best[best.length - 1] : best[0], ext = L * (0.45 + g() * 0.5), lift = (g() - 0.3) * L * 0.35;
      paths.push(bez(b, [b[0] + ext * 0.4, b[1]], [b[0] + ext * 0.8, b[1] + lift * 0.4], [b[0] + ext, b[1] + lift]));
      if (g() < 0.5) paths.push(bez(a, [a[0] - ext * 0.3, a[1]], [a[0] - ext * 0.5, a[1] - lift * 0.3], [a[0] - ext * 0.6, a[1] - lift * 0.6])); }
    const out = [];
    for (let path of paths) { path = wobble([path], amp * 0.6, hash(ch + 'swb' + alt) ^ seed0)[0]; const n = path.length, seg = 5;
      for (let k = 0; k < seg; k++) { const a = Math.floor(k * (n - 1) / seg), b = Math.floor((k + 1) * (n - 1) / seg); out.push({ k: 'str', strokes: [path.slice(a, b + 1)], pen: Math.max(8, pen * (1.2 - 0.85 * k / (seg - 1))) }); } }
    return out;
  }
  function cursiveRecipe(ch, form) {
    if (!cursive || !/^[a-z]$/.test(ch)) return null;
    const lean=clamp(st.slant+.17,.12,.65);
    const paths=PenJoins.skeleton(ch,form,st.xH,lean,clamp(st.width,.82,1.35));
    if (!paths) return null;
    // Simplifying a closed pen path with coincident endpoints can
    // collapse a whole bowl. Keep curves intact while transferring ink.
    const hand=st.hand && {...st.hand,corner:Math.min(.48,st.hand.corner),gap:0};
    const shaped=hand ? paths.map((path,i)=>handShape(path,hand,st.xH,i+hash(ch)%97,lean,ch)) : paths;
    const strokes=wobble(shaped,amp*.48,hash(ch+':'+form)^seed0);
    return [{k:'str',strokes,pen:Math.min(pen,st.xH*.245)}];
  }

  function baseRecipe(ch, alt = 0, extra = {}) {
    // Keep the writer's pen and rhythm, but never import a two-storey
    // print a into an isolated, accented or word-final script glyph.
    const script=cursiveRecipe(ch,-1);
    if (script) return script;
    const r = rng(hash(ch + '|' + alt) ^ seed0);
    const varAmt = alt ? Math.max(0.45, st.wobble) : st.wobble * 0.6;
    const rot = (r() - 0.5) * 2 * varAmt * .045;
    const dy = (r() - 0.5) * 2 * varAmt * 20;
    const sc = 1 + (r() - 0.5) * varAmt * (alt ? 0.07 : 0.03);
    const real = alt && SMP[ch] && SMP[ch].alts && SMP[ch].alts[alt - 1];
    const smp = real && sampleStats(real) ? real : SMP[ch];
    if (smp && smp === real) {
      // A variant the writer actually wrote: use it as it is.
      const { M, morph } = sampleMatrix(smp, st);
      return [{ k: 'img', img: smp.img, M, morph }];
    }
    if (smp) {
      let img = smp.img; if (extra.dotless) img = dotlessImg(img);
      const { M, morph } = sampleMatrix(smp, st); const s2 = sampleStats(smp);
      const cx = app(M, [s2.left + s2.w / 2, 0])[0];
      let J = alt ? mul(T(0, dy), about(mul(R(rot), S(sc, sc)), cx, 0)) : [1, 0, 0, 1, 0, 0];
      let ops = [{ k: 'img', img, M: mul(J, M), morph }];
      if (alt) ops.warp = hash(ch + alt) ^ seed0;
      return ops;
    }
    const sk = letterPath(ch, st) || skelStrokes(ch, st, extra); if (!sk) return null;
    let strokes;
    if (st.hand) { let y0 = Infinity, y1 = -Infinity; for (const s of sk) for (const p of s) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } const size = Math.max(st.xH, y1 - y0); strokes = sk.map((s,i) => handShape(s, st.hand, size, i+hash(ch)%97, st.slant, ch)); }
    else strokes = sk.map(s => chaikin(s));
    strokes = wobble(strokes, st.hand?.paths ? amp*.52 : amp, hash(ch + ':' + alt) ^ seed0);
    let bx0 = Infinity, bx1 = -Infinity; for (const s of strokes) for (const p of s) { bx0 = Math.min(bx0, p[0]); bx1 = Math.max(bx1, p[0]); }
    const MJ = mul(T(0, dy), about(mul(R(rot), S(sc, sc)), (bx0 + bx1) / 2, 0));
    strokes = tfStrokes(strokes, MJ);
    let ops;
    if (st.glitch) { // raw, broken strokes: split, knock off line, vary the brush per stroke
      const g = rng(hash(ch + '|g' + alt) ^ seed0), G = st.glitch, pieces = [];
      for (const s of strokes) {
        let parts = [s];
        if (s.length > 10 && g() < G * .75) { const i = Math.floor(s.length * (.3 + g() * .4)), gap = Math.max(1, Math.round(s.length * (.04 + g() * .05))); parts = [s.slice(0, i), s.slice(i + gap)].filter(p => p.length > 1); }
        if (parts.length === 2 && parts[1].length > 10 && g() < G * .5) { const q = parts[1], i = Math.floor(q.length * (.35 + g() * .3)), gp = Math.max(1, Math.round(q.length * .06)); parts = [parts[0], q.slice(0, i), q.slice(i + gp)].filter(p => p.length > 1); }
        for (const p of parts) { const dx = (g() - .5) * G * 80, dy = (g() - .5) * G * 46, rot = (g() - .5) * G * .26; let cx = 0, cy = 0; p.forEach(q => { cx += q[0]; cy += q[1]; }); cx /= p.length; cy /= p.length; const M = mul(T(dx, dy), about(R(rot), cx, cy)); pieces.push({ s: p.map(q => app(M, q)), w: pen * (1 + (g() - .45) * G * .9) }); }
      }
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const p of pieces) for (const q of p.s) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
      if (Number.isFinite(x0) && g() < G * .4) { const yy = y0 + (y1 - y0) * (.3 + g() * .4); pieces.push({ s: [[x0 - 20 + g() * 30, yy - 30 + g() * 20], [x1 + 10 - g() * 30, yy + 10 + g() * 30]], w: pen * .45 }); }
      if (Number.isFinite(x0) && g() < G * .35) { const cx = x0 + (x1 - x0) * g(), cy = y1 + 40 + g() * 60; pieces.push({ s: [[cx, cy]], w: pen * (.7 + g() * .6) }); }
      ops = pieces.map(p => ({ k: 'str', strokes: [p.s], pen: Math.max(8, p.w) }));
    } else ops = [{ k: 'str', strokes, pen }];
    if (st.swash) { // hyperbolic strokes: some letters throw a long tapered tail, loop or bar
      const sw = swashOps(ch, strokes, alt);
      if (sw.length) { let a = Infinity, b = -Infinity; for (const s of strokes) for (const p of s) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); } ops = ops.concat(sw); ops.core = [a - pen / 2, b + pen / 2]; }
    }
    return ops;
  }
  const shift = (ops, M) => ops.map(o => o.k === 'str' ? { ...o, strokes: tfStrokes(o.strokes, M) } : { ...o, M: mul(M, o.M) });
  const opsBox = ch => glyphs[ch] && glyphs[ch].bbox;
  function make(name, ops, info, ropt = {}) {
    if (!ops) return;
    let res = renderOps(ops, { texture: st.texture * Math.min(16, 5 + pen * 0.12), seed: hash(name) ^ seed0, nib: st.nib, ink: st.ink, hand: st.hand, ...ropt });
    if (ops.warp) res = warp(res, ops.warp, Math.max(0.5, st.wobble));
    if (!res.bbox) return;
    glyphs[name] = { ...res, ...info, core: ops.core }; recipes[name] = ops;
  }
  function warp(res, seed, a) {
    const n1 = noise1(seed), n2 = noise1(seed ^ 77), k = 7 * a;
    return finishPolys(res.polys.map(P => P.map(([x, y]) => [x + k * n1(y / 140), y + k * n2(x / 140)])));
  }

  // 1. basic latin
  for (const ch of ASCII) make(ch, baseRecipe(ch), { uni: [ch.codePointAt(0)], ch });
  // 2. dotless i/j
  make('dotlessi', baseRecipe('i', 0, { dotless: true }), { uni: [0x131], ch: 'ı' });
  make('dotlessj', baseRecipe('j', 0, { dotless: true }), { uni: [], ch: 'ȷ' });

  const box = n => glyphs[n].bbox;
  const strokeOp = (strokes, p = markPen) => ({ k: 'str', strokes, pen: p });
  function markOps(mk, baseName, upper) {
    const b = box(baseName); const w = b[2] - b[0];
    if (mk === 'cedilla' || mk === 'commab' || mk === 'ogonek') {
      const cx = mk === 'ogonek' ? b[2] - Math.min(w * 0.22, 90) : (b[0] + b[2]) / 2, h = 150;
      const s = mk === 'cedilla' ? [[cx, 10], [cx - 8, -h * 0.35], [cx + h * 0.32, -h * 0.55], [cx + h * 0.2, -h * 0.95], [cx - h * 0.25, -h * 0.98]]
        : mk === 'commab' ? [[cx + 8, -h * 0.25], [cx + 4, -h * 0.55], [cx - h * 0.22, -h * 0.95]]
        : [[cx, 10], [cx - h * 0.3, -h * 0.45], [cx - h * 0.05, -h * 0.9], [cx + h * 0.3, -h * 0.85]];
      return [strokeOp([chaikin(s)])];
    }
    const top = upper ? Math.max(b[3], CAP) : Math.max(st.xH, Math.min(b[3], st.xH + 40));
    const gap = upper ? 55 + pen * 0.35 : 80 + pen * 0.4;
    const mw = clamp(w * (upper ? 0.5 : 0.62), 150, 270), mh = upper ? 125 : 165;
    const yb = top + gap; const cx = (b[0] + b[2]) / 2 + st.slant * (yb - (b[1] + b[3]) / 2) * 0.5;
    const shp = markShape[mk];
    return [strokeOp(shp.map(s => chaikin(s.map(([u, v]) => [cx + u * mw + st.slant * v * mh, yb + v * mh]), 1)), mk === 'dot' || mk === 'dier' ? markPen * 1.25 : markPen)];
  }
  function compose(ch) {
    const d = ch.normalize('NFD'); const base = d[0]; const mks = [...d.slice(1)].map(c => MARKS[c]).filter(Boolean);
    if (!glyphs[base] || !mks.length) return;
    const upper = isUp(base);
    let bname = base;
    if ((base === 'i' || base === 'j') && mks.some(m => !['cedilla', 'ogonek', 'commab'].includes(m))) bname = base === 'i' ? 'dotlessi' : 'dotlessj';
    let ops = recipes[bname].slice();
    for (let mk of mks) {
      if (mk === 'caron' && 'dltL'.includes(base)) { const b = box(bname); const x = base === 'L' ? b[0] + (b[2] - b[0]) * 0.55 : b[2] + 40; const yt = base === 'L' ? CAP : b[3]; ops = ops.concat([strokeOp([chaikin([[x + 25, yt], [x + 18, yt - 90], [x - 15, yt - 170]])])]); continue; }
      if (base === 'g' && mk === 'cedilla') { const b = box('g'); const cx = (b[0] + b[2]) / 2; ops = ops.concat([strokeOp([chaikin([[cx - 10, st.xH + 70], [cx - 6, st.xH + 130], [cx + 30, st.xH + 200]])])]); continue; }
      if (mk === 'cedilla' && 'GKLNRgklnr'.includes(base)) mk = 'commab';
      ops = ops.concat(markOps(mk, bname, upper));
    }
    make(ch, ops, { uni: [ch.codePointAt(0)], ch });
  }
  const want = opt.preview ? [] : LATIN1.concat(EXTA);
  if (opt.preview) want.push(...'éèáàüöäñç');
  // special letters
  const specials = {
    'Ø': () => { const b = box('O'); return recipes['O'].concat([strokeOp([[[b[0] - 20, b[1] - 30], [b[2] + 20, b[3] + 30]]])]); },
    'ø': () => { const b = box('o'); return recipes['o'].concat([strokeOp([[[b[0] - 15, b[1] - 25], [b[2] + 15, b[3] + 25]]])]); },
    'Ł': () => { const b = box('L'); const x = b[0] + pen * 0.5; return recipes['L'].concat([strokeOp([[[x - 90, CAP * 0.32], [x + 130, CAP * 0.58]]])]); },
    'ł': () => { const b = box('l'); const x = (b[0] + b[2]) / 2; return recipes['l'].concat([strokeOp([[[x - 100, st.xH * 0.5], [x + 110, st.xH * 0.85]]])]); },
    'Đ': () => { const b = box('D'); const x = b[0] + pen * 0.5; return recipes['D'].concat([strokeOp([[[x - 100, CAP * 0.48], [x + 150, CAP * 0.48]]])]); },
    'Ð': () => specials['Đ'](),
    'đ': () => { const b = box('d'); const x = b[2] - pen * 0.6; return recipes['d'].concat([strokeOp([[[x - 170, st.asc * 0.83], [x + 60, st.asc * 0.83]]])]); },
    'ß': () => { const w = st.xH * 0.95 * st.width, a = st.asc; let s = [[0, -20], [0, a * 0.72], [w * 0.1, a * 0.93], [w * 0.38, a], [w * 0.62, a * 0.92], [w * 0.7, a * 0.77], [w * 0.55, a * 0.62], [w * 0.36, a * 0.55], [w * 0.68, a * 0.47], [w * 0.88, a * 0.32], [w * 0.84, a * 0.11], [w * 0.6, 0], [w * 0.3, a * 0.03]];
      s = s.map(([x, y]) => [x + st.slant * y, y]); return [strokeOp(wobble([chaikin(s, 3)], amp, hash('ß') ^ seed0), pen)]; },
    'Æ': () => lig('A', 'E', 0.9), 'æ': () => lig('a', 'e', 0.7), 'Œ': () => lig('O', 'E', 0.7), 'œ': () => lig('o', 'e', 0.5),
  };
  function lig(a, b, ov) { const A = box(a), B = box(b); return recipes[a].concat(shift(recipes[b], T(A[2] - B[0] - pen * ov, 0))); }
  if (!opt.preview) for (const ch of ['Ø', 'ø', 'Ł', 'ł', 'Đ', 'Ð', 'đ', 'ß', 'Æ', 'æ', 'Œ', 'œ']) make(ch, specials[ch](), { uni: [ch.codePointAt(0)], ch });
  for (const ch of want) if (!glyphs[ch]) compose(ch);

  // punctuation & symbols
  const P = (ch, ops) => make(ch, ops, { uni: [ch.codePointAt(0)], ch });
  const comma = () => { const b = box(','); return { ops: recipes[','], b }; };
  { const c = comma(); const h = c.b[3] - c.b[1], w = c.b[2] - c.b[0];
    const up = shift(c.ops, T(0, CAP - c.b[3]));
    const turned = shift(c.ops, mul(T(0, CAP - c.b[3] - 0), about(R(Math.PI), (c.b[0] + c.b[2]) / 2, (c.b[1] + c.b[3]) / 2)));
    const dbl = ops => ops.concat(shift(ops, T(w + pen * 1.3 + 30, 0)));
    P('’', up); P('‘', turned); P('”', dbl(up)); P('“', dbl(turned)); P('‚', c.ops); P('„', dbl(c.ops)); void h; }
  { const y = st.xH * 0.5 + 10; const ln = (x1) => [strokeOp(wobble([[[0, y], [x1 * 0.5, y + 4], [x1, y]]], amp * 0.5, hash('dash' + x1)), pen)];
    P('–', ln(430 * st.width)); P('—', ln(860 * st.width)); }
  { const b = box('.'); const w = b[2] - b[0]; let ops = []; for (let i = 0; i < 3; i++) ops = ops.concat(shift(recipes['.'], T(i * (w + 70 + pen * 0.4), 0))); P('…', ops);
    P('·', shift(recipes['.'], T(0, st.xH * 0.5 - (b[1] + b[3]) / 2)));
    P('•', [strokeOp([[[0, st.xH * 0.5]]], pen * 2.6)]); }
  { const h = st.xH * 0.55, y = st.xH * 0.5, w = h * 0.7; const chev = (dir, n) => { let o = []; for (let i = 0; i < n; i++) { const x = i * (w * 0.75 + pen * 0.5); o.push(dir > 0 ? [[x, y + h / 2], [x + w, y], [x, y - h / 2]] : [[x + w, y + h / 2], [x, y], [x + w, y - h / 2]]); } return [strokeOp(wobble(o, amp * 0.6, hash('chev' + dir + n)), pen)]; };
    P('«', chev(-1, 2)); P('»', chev(1, 2)); P('‹', chev(-1, 1)); P('›', chev(1, 1)); }
  for (const [a, b] of [['¡', '!'], ['¿', '?']]) { const B = box(b); P(a, shift(recipes[b], mul(T(0, st.xH - B[3]), about(R(Math.PI), (B[0] + B[2]) / 2, (B[1] + B[3]) / 2)))); }
  { const B = box('C'), w = B[2] - B[0]; P('€', recipes['C'].concat([strokeOp([[[B[0] - w * 0.18, CAP * 0.58], [B[0] + w * 0.62, CAP * 0.58]], [[B[0] - w * 0.18, CAP * 0.4], [B[0] + w * 0.55, CAP * 0.4]]])])); }
  { const B = box('Y'), cx = (B[0] + B[2]) / 2, w = B[2] - B[0]; P('¥', recipes['Y'].concat([strokeOp([[[cx - w * 0.33, CAP * 0.36], [cx + w * 0.33, CAP * 0.36]], [[cx - w * 0.33, CAP * 0.2], [cx + w * 0.33, CAP * 0.2]]])])); }
  { const B = box('c'), cx = (B[0] + B[2]) / 2; P('¢', recipes['c'].concat([strokeOp([[[cx + st.slant * -80, -80], [cx + st.slant * (st.xH + 80), st.xH + 80]]])])); }
  { const w = 0.62 * CAP * st.width; let s = [[w * 0.92, CAP * 0.82], [w * 0.75, CAP], [w * 0.45, CAP * 0.98], [w * 0.28, CAP * 0.78], [w * 0.3, CAP * 0.4], [w * 0.22, CAP * 0.15], [0, 0], [w * 0.35, CAP * 0.06], [w * 0.7, 0], [w, CAP * 0.08]];
    P('£', [strokeOp(wobble([chaikin(s.map(([x, y]) => [x + st.slant * y, y]), 2), [[0, CAP * 0.45], [w * 0.62, CAP * 0.45]]], amp, hash('£')), pen)]); }
  const circle = (cx, cy, r, n = 28) => { const o = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return o; };
  for (const [a, b] of [['©', 'C'], ['®', 'R']]) { const r = CAP * 0.5, cx = r + 20, cy = CAP * 0.5; const B = box(b); const k = 0.48; const inner = shift(recipes[b], mul(T(cx, cy), mul(S(k, k), T(-(B[0] + B[2]) / 2, -(B[1] + B[3]) / 2)))); P(a, [strokeOp(wobble([circle(cx, cy, r)], amp * 0.6, hash(a)), pen * 0.8)].concat(inner.map(o => o.k === 'str' ? { ...o, pen: pen * 0.75 } : o))); }
  { const k = 0.42, Tb = box('T'), Mb = box('M'); P('™', shift(recipes['T'], mul(T(0, CAP - Tb[3] * k), S(k, k))).concat(shift(recipes['M'], mul(T((Tb[2] - Tb[0]) * k + 30 - Mb[0] * k, CAP - Mb[3] * k), S(k, k))))); }
  P('°', [strokeOp([circle(80, CAP - 80, 70, 20)], pen * 0.85)]);
  { const c = st.xH * 0.5, r = st.xH * 0.3; P('×', [strokeOp([[[-r, c - r], [r, c + r]], [[-r, c + r], [r, c - r]]], pen)]);
    P('÷', [strokeOp([[[-r * 1.2, c], [r * 1.2, c]], [[0, c + r * 0.95]], [[0, c - r * 0.95]]], pen)]);
    P('±', [strokeOp([[[-r * 1.2, c + 40], [r * 1.2, c + 40]], [[0, c - r + 40], [0, c + r + 40]], [[-r * 1.2, c - r - 40], [r * 1.2, c - r - 40]]], pen)]); }

  // alternates for lowercase (contextual variety)
  // Up to 5 forms per letter (the default + 4 alternates) when the writer gave that many;
  // otherwise 3, the extra two made by gently varying their one sample. Capitals and digits
  // join the rotation only when real variants of them exist.
  const realAlts = Math.max(0, ...Object.values(SMP).map(v => (v.alts || []).filter(a => a.img).length));
  const altN = !cursive && st.alts ? Math.max(2, Math.min(4, realAlts)) : 0;
  const ALTCH = [...'abcdefghijklmnopqrstuvwxyz', ...[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'].filter(c => SMP[c] && (SMP[c].alts || []).length)];
  for (let a = 1; a <= altN; a++) for (const ch of ALTCH) make(ch + '.alt' + a, baseRecipe(ch, a), { uni: [], ch, alt: a });

  /* spacing */
  const BAND = 20, YLO = -500, NB = 90;
  function profile(polys) {
    const L = new Float32Array(NB).fill(NaN), Rr = new Float32Array(NB).fill(NaN);
    const put = (b, x) => { if (b < 0 || b >= NB) return; if (!(L[b] <= x)) L[b] = x; if (!(Rr[b] >= x)) Rr[b] = x; };
    for (const P of polys) for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length]; put(Math.floor((p[1] - YLO) / BAND), p[0]);
      const ya = Math.min(p[1], q[1]), yb = Math.max(p[1], q[1]);
      for (let b = Math.ceil((ya - YLO) / BAND - 0.5); b <= Math.floor((yb - YLO) / BAND - 0.5); b++) { const yc = YLO + (b + 0.5) * BAND; if (yb === ya) continue; put(b, p[0] + (yc - p[1]) * (q[0] - p[0]) / (q[1] - p[1])); }
    }
    return { L, R: Rr };
  }
  // Spacing measured on a handwritten page (in x-heights), when there is one: the median gap
  // between letters becomes the target gap between ink, and pairs the writer wrote get their gap.
  const pages = Object.values(SMP).map(v => v.page).filter(p => p && p.g > 0);
  const page = pages.sort((a, b) => (b.n || 0) - (a.n || 0))[0];
  const measuredGap = page && !cursive ? page.g * st.xH : null;
  let sbBase = (clamp(pen * 0.5 + 34, 38, 115)) * st.spacing;
  // Two sidebearings meet in each gap, each about 0.775 × sbBase (see lsb/rsb below).
  if (measuredGap) sbBase = clamp(measuredGap / 1.55, 10, 160) * st.spacing;
  for (const [name, g] of Object.entries(glyphs)) {
    const pr = profile(g.polys); const [bx0, , bx1] = g.core && st.swash ? [Math.max(g.bbox[0], g.core[0]), 0, Math.min(g.bbox[2], g.core[1])] : g.bbox; const w = bx1 - bx0;
    const lower = isLow(g.ch) || 'ıȷ'.includes(g.ch) || /[a-zß]/.test((g.ch || '').normalize('NFD')[0]);
    const z0 = 0, z1 = lower ? st.xH : CAP; let nl = 0, fl = 0, fr = 0;
    for (let b = 0; b < NB; b++) { const yc = YLO + (b + 0.5) * BAND; if (yc < z0 || yc > z1 || isNaN(pr.L[b])) continue; nl++; if (pr.L[b] - bx0 < Math.max(pen * 0.9, w * 0.1)) fl++; if (bx1 - pr.R[b] < Math.max(pen * 0.9, w * 0.1)) fr++; }
    const rl = nl ? fl / nl : 0.5, rr = nl ? fr / nl : 0.5;
    let lsb = sbBase * (0.55 + 0.45 * rl), rsb = sbBase * (0.55 + 0.45 * rr);
    const dx = lsb - bx0, adv = w + lsb + rsb;
    g.polys = g.polys.map(P => P.map(([x, y]) => [x + dx, y]));
    g.bbox = [bx0 + dx, g.bbox[1], bx1 + dx, g.bbox[3]];
    g.adv = Math.max(0, Math.round(adv));
    g.prof = { L: pr.L.map(v => v + dx), R: pr.R.map(v => v + dx) };
  }
  // Sidebearings vary with each letter's shape, so scale them all until the median gap over the
  // pairs the writer actually wrote matches the page.
  if (measuredGap) {
    const seenGaps = [];
    for (const [a, v] of Object.entries(SMP)) for (const b of Object.keys((v.page && v.page.k) || {})) if (glyphs[a] && glyphs[b]) seenGaps.push(glyphs[a].adv - glyphs[a].bbox[2] + glyphs[b].bbox[0]);
    const now = seenGaps.length >= 5 ? median(seenGaps) : 0;
    const f = now > 0 ? clamp(measuredGap * st.spacing / now, 0.4, 2.5) : 1;
    if (Math.abs(f - 1) > 0.02) for (const g of Object.values(glyphs)) {
      const L = g.bbox[0], R = g.adv - g.bbox[2], dx = L * f - L;
      g.polys = g.polys.map(P => P.map(([x, y]) => [x + dx, y]));
      g.bbox = [g.bbox[0] + dx, g.bbox[1], g.bbox[2] + dx, g.bbox[3]];
      g.adv = Math.max(0, Math.round(g.bbox[2] + R * f));
      g.prof = { L: g.prof.L.map(v => v + dx), R: g.prof.R.map(v => v + dx) };
    }
  }
  let space = Math.round((cursive ? 0.24 : 0.27) * UPM * Math.max(0.85, st.width) * st.spacing + pen * 0.3);
  // A word gap is the space glyph plus both sidebearings around it.
  // After the rescale above, the two sidebearings around it add up to about one letter gap.
  if (page && page.w > page.g && !cursive) space = Math.round(clamp((page.w - page.g) * st.xH * st.spacing, 80, 700));

  /* kerning */
  const kset = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,;:-\'"?!()/&’‘“”'].filter(c => glyphs[c]);
  function gap(a, b) {
    const A = glyphs[a], B = glyphs[b]; let best = Infinity;
    for (let i = 1; i < NB - 1; i++) {
      let r = -Infinity, l = Infinity;
      for (let k = -1; k <= 1; k++) { const x = A.prof.R[i + k]; if (!isNaN(x)) r = Math.max(r, x); const y = B.prof.L[i + k]; if (!isNaN(y)) l = Math.min(l, y); }
      if (r === -Infinity || l === Infinity) continue;
      best = Math.min(best, A.adv - r + l);
    }
    return best;
  }
  // Gap between the two glyphs' ink boxes as set: what the writer's page measures.
  const A_GAP = (a, b) => glyphs[a].adv - glyphs[a].bbox[2] + glyphs[b].bbox[0];
  const refPairs = [['n', 'n'], ['h', 'n'], ['H', 'H'], ['I', 'I'], ['l', 'l'], ['m', 'n'], ['n', 'u'], ['H', 'I']].filter(([a, b]) => glyphs[a] && glyphs[b]);
  const ref = median(refPairs.map(([a, b]) => gap(a, b))) || sbBase * 2;
  const kern = [];
  // Joined forms have exact advances. Pair kerning would break the seam.
  if (!cursive && opt.kern !== false) for (const a of kset) for (const b of kset) {
    const g = gap(a, b); if (!Number.isFinite(g)) continue;
    let k = 0;
    if (g > ref * 1.3) k = -(g - ref * 1.15) * 0.55; else if (g < ref * 0.45) k = (ref * 0.45 - g) * 0.8;
    // A pair the writer actually wrote: kern it to their gap between the ink.
    const seen = page && SMP[a] && SMP[a].page && SMP[a].page.k && SMP[a].page.k[b];
    if (seen) {
      const [want, n] = seen, have = A_GAP(a, b);
      if (Number.isFinite(have)) { const w = Math.min(1, 0.5 + 0.25 * n); k = k * (1 - w) + (want * st.xH * st.spacing - have) * w; }
    }
    k = Math.round(clamp(k, -0.22 * CAP, 90) / 5) * 5;
    if (Math.abs(k) >= 15) kern.push([a, b, k]);
  }

  /* assemble font */
  const order = ['space', ...ASCII, ...Object.keys(glyphs).filter(n => !ASCII.includes(n) && !n.includes('.alt')).sort((p, q) => (glyphs[p].uni[0] || 1e6) - (glyphs[q].uni[0] || 1e6))];
  for (let a = 1; a <= altN; a++) for (const ch of ALTCH) if (glyphs[ch + '.alt' + a]) order.push(ch + '.alt' + a);
  const names = order.filter(n => n === 'space' || glyphs[n]);
  const masters = [];
  if (cursive) for (const n of names) {
    if (!glyphs[n]?.uni.length) continue;
    const g = glyphs[n], plan = PenJoins.plan(g.ch,g.polys,g.adv,st.xH,pen);
    if (plan.index<0) continue;
    masters.push(n);
    g.plan = plan;
    g.adv = plan.adv;
    g.polys = g.polys.map(poly => poly.map(([x,y]) => [x+plan.dx,y]));
    g.bbox[0] += plan.dx; g.bbox[2] += plan.dx;
  }
  for (let i=0; i<5; i++) for (const base of masters) {
    const n = base+'.alt'+(i+1);
    const info={master:base, form:i, uni:[], ch:glyphs[base].ch};
    const ops=cursiveRecipe(info.ch,i);
    if (ops) make(n,ops,info);
    if (!glyphs[n]?.master) glyphs[n]=info;
    names.push(n);
  }
  const gid = {}; names.forEach((n, i) => gid[n] = i + 1);
  const meta = {
    family: (st.family || 'FFFonts').replace(/[^\p{L}\p{N} \-]/gu, '').trim() || 'FFFonts',
    designer: st.designer || 'FFFonts', version: st.version || '1.000', description: st.description || '',
  };
  const res = {
    glyphs, names, gid, kern, meta, space, time: 0,
    info: { upm: UPM, cap: CAP, xH: st.xH, asc: st.asc, desc: st.desc, pen, slant: st.slant, width: st.width, base: cursive ? 'script' : st.base, glyphCount: names.length + 1, kernPairs: kern.length, alternates: cursive ? masters.length*5 : ALTCH.length*altN, altForms: cursive ? 0 : altN, altChars: cursive ? '' : ALTCH.join(''), fromSamples: Object.keys(SMP).filter(c => !SMP[c].derived).length, sampleChars: Object.keys(SMP).filter(c => !SMP[c].derived).join(''), derivedChars: Object.keys(SMP).filter(c => SMP[c].derived).join(''), hand: st.hand || null },
  };
  res.time = Date.now() - t0;
  return res;
}

/* ---------- OpenType writing ---------- */
function polysToCmds(polys) {
  const out = [];
  for (const Pp of polys) {
    const n = Pp.length; if (n < 3) continue;
    const qi = [], qo = [];
    for (let i = 0; i < n; i++) {
      const A = Pp[(i - 1 + n) % n], B = Pp[i], C = Pp[(i + 1) % n];
      const la = Math.hypot(A[0] - B[0], A[1] - B[1]), lc = Math.hypot(C[0] - B[0], C[1] - B[1]);
      const sharp = isSharp(A, B, C);
      const ta = sharp ? Math.min(0.5, 9 / la) : 0.5, tc = sharp ? Math.min(0.5, 9 / lc) : 0.5;
      qi.push(lerp(B, A, ta)); qo.push(lerp(B, C, tc));
    }
    const rd = v => Math.round(v);
    let last = [rd(qo[0][0]), rd(qo[0][1])]; out.push(['M', ...last]);
    for (let k = 1; k <= n; k++) {
      const i = k % n; const a = [rd(qi[i][0]), rd(qi[i][1])], c = [rd(qo[i][0]), rd(qo[i][1])], ctl = [rd(Pp[i][0]), rd(Pp[i][1])];
      if (a[0] !== last[0] || a[1] !== last[1]) { out.push(['L', ...a]); last = a; }
      if (c[0] !== last[0] || c[1] !== last[1]) { out.push(['Q', ...ctl, ...c]); last = c; }
    }
    out.push(['Z']);
  }
  return out;
}
function polysToPath(polys) {
  const p = new G.opentype.Path();
  for (const c of polysToCmds(polys)) { if (c[0] === 'M') p.moveTo(c[1], c[2]); else if (c[0] === 'L') p.lineTo(c[1], c[2]); else if (c[0] === 'Q') p.quadraticCurveTo(c[1], c[2], c[3], c[4]); else p.close(); }
  return p;
}
function polysToD(polys, ox = 0, oy = 0, k = 1) { // SVG path, y flipped around oy
  return polysToCmds(polys).map(c => c[0] === 'Z' ? 'Z' : c[0] + c.slice(1).map((v, i) => i % 2 ? (oy - v * k).toFixed(1) : (ox + v * k).toFixed(1)).join(' ')).join('');
}
const aglName = n => n === 'space' ? 'space' : /^[A-Za-z]$/.test(n) ? n : n.includes('.alt') ? n : n === 'dotlessi' || n === 'dotlessj' ? n : 'uni' + n.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');

function bw() { const b = []; return { u8: v => b.push(v & 255), u16(v) { b.push((v >> 8) & 255, v & 255); }, i16(v) { this.u16(v < 0 ? v + 65536 : v); }, u32(v) { this.u16((v >>> 16) & 65535); this.u16(v & 65535); }, tag(s) { for (const c of s) b.push(c.charCodeAt(0)); }, bytes(a) { for (const x of a) b.push(x); }, get len() { return b.length; }, out: () => new Uint8Array(b) }; }
function coverage(gids) { const w = bw(); w.u16(1); w.u16(gids.length); gids.forEach(g => w.u16(g)); return w.out(); }
function classDef(map) { // gid->class (>0)
  const e = Object.entries(map).map(([g, c]) => [+g, c]).sort((a, b) => a[0] - b[0]); const rg = [];
  for (const [g, c] of e) { const l = rg[rg.length - 1]; if (l && l[1] === g - 1 && l[2] === c) l[1] = g; else rg.push([g, g, c]); }
  const w = bw(); w.u16(2); w.u16(rg.length); rg.forEach(r => { w.u16(r[0]); w.u16(r[1]); w.u16(r[2]); }); return w.out();
}
function layoutTable(feature, lookups) {
  // lookups: [{type, subs:[Uint8Array]}]; feature uses lookup 0
  const w = bw();
  const scriptList = (() => { const s = bw(); s.u16(2); s.tag('DFLT'); s.u16(14); s.tag('latn'); s.u16(26); for (let i = 0; i < 2; i++) { s.u16(4); s.u16(0); s.u16(0); s.u16(0xFFFF); s.u16(1); s.u16(0); } return s.out(); })();
  const featList = (() => { const s = bw(); s.u16(1); s.tag(feature); s.u16(8); s.u16(0); s.u16(1); s.u16(0); return s.out(); })();
  const lookupList = (() => {
    const tabs = lookups.map(L => { const s = bw(); s.u16(L.type); s.u16(0); s.u16(L.subs.length); let off = 6 + 2 * L.subs.length; L.subs.forEach(sb => { s.u16(off); off += sb.length; }); L.subs.forEach(sb => s.bytes(sb)); return s.out(); });
    const s = bw(); s.u16(tabs.length); let off = 2 + 2 * tabs.length; tabs.forEach(t => { s.u16(off); off += t.length; }); tabs.forEach(t => s.bytes(t)); return s.out();
  })();
  w.u16(1); w.u16(0); w.u16(10); w.u16(10 + scriptList.length); w.u16(10 + scriptList.length + featList.length);
  w.bytes(scriptList); w.bytes(featList); w.bytes(lookupList); return w.out();
}
// PairPos format 1. Only separated forms may move, so the connecting
// contours of adjacent joined pairs still land on their measured anchors.
function liftGPOS(samples,h) {
  const pairs=PenJoins.liftSpacing(samples,h);
  if(!pairs.length) return null;
  const rows=new Map();
  for(const [first,second,value] of pairs) {
    if(!rows.has(first)) rows.set(first,[]);
    rows.get(first).push([second,value]);
  }
  // Samples follow glyph order, as required by coverage and pair sets.
  const cov=coverage([...rows.keys()]);
  const w=bw(), header=10+2*rows.size;
  for(const v of [1,header,4,0,rows.size]) w.u16(v);
  let offset=header+cov.length;
  for(const row of rows.values()) {
    w.u16(offset);
    offset+=2+4*row.length;
  }
  w.bytes(cov);
  for(const row of rows.values()) {
    w.u16(row.length);
    for(const [second,value] of row) {w.u16(second);w.i16(value);}
  }
  return layoutTable('kern',[{type:2,subs:[w.out()]}]);
}

function buildGPOS(res) {
  const { kern, gid, glyphs } = res; if (!kern.length) return null;
  const firsts = [...new Set(kern.map(k => k[0]))], seconds = [...new Set(kern.map(k => k[1]))];
  const c1 = {}, c2 = {}; firsts.forEach((c, i) => c1[c] = i + 1); seconds.forEach((c, i) => c2[c] = i + 1);
  const keyOf = n => { if (n.includes('.alt')) return n.split('.')[0]; const g = glyphs[n]; if (!g || !g.ch) return n; const b = g.ch.normalize('NFD')[0]; return b; };
  const m1 = {}, m2 = {};
  for (const n of res.names) { if (n === 'space') continue; const k = keyOf(n); if (c1[k]) m1[gid[n]] = c1[k]; if (c2[k]) m2[gid[n]] = c2[k]; }
  const n1 = firsts.length + 1, n2 = seconds.length + 1; const val = new Int16Array(n1 * n2);
  kern.forEach(([a, b, v]) => val[c1[a] * n2 + c2[b]] = v);
  const cov = coverage(Object.keys(m1).map(Number).sort((a, b) => a - b)), cd1 = classDef(m1), cd2 = classDef(m2);
  const w = bw(); const hdr = 16, recs = n1 * n2 * 2;
  w.u16(2); w.u16(hdr + recs); w.u16(4); w.u16(0); w.u16(hdr + recs + cov.length); w.u16(hdr + recs + cov.length + cd1.length); w.u16(n1); w.u16(n2);
  for (let i = 0; i < val.length; i++) w.i16(val[i]); w.bytes(cov); w.bytes(cd1); w.bytes(cd2);
  return layoutTable('kern', [{ type: 2, subs: [w.out()] }]);
}
function joinGSUB({names,glyphs,gid}) {
  const keys = names.filter(n => glyphs[n]?.plan);
  const input = coverage(keys.map(n => gid[n]));
  const rules=[], lookups=[{type:6,subs:rules}];
  for (let i=0; i<5; i++) {
    const next = coverage(keys.filter(n => glyphs[n].plan.index===i).map(n => gid[n]));
    // ChainContextSubst format 3, matching the next letter before it is shaped.
    const rule = bw();
    for (const v of [3,0,1,18,1,18+input.length,1,0,i+1]) rule.u16(v);
    rule.bytes(input); rule.bytes(next); rules.push(rule.out());
    const single = bw();
    single.u16(2); single.u16(6+keys.length*2); single.u16(keys.length);
    for (const key of keys) single.u16(gid[key+'.alt'+(i+1)]);
    single.bytes(input);
    lookups.push({type:1,subs:[single.out()]});
  }
  return layoutTable('calt', lookups);
}
function buildGSUB(res) {
  if (res.info.base==='script') return joinGSUB(res);
  const { gid } = res, K = res.info.altForms ?? 2;
  const L = [...(res.info.altChars || 'abcdefghijklmnopqrstuvwxyz')].filter(c => gid[c] && Array.from({ length: K }, (_, k) => gid[c + '.alt' + (k + 1)]).every(Boolean));
  if (!L.length || K < 1) return null;
  const def = L.map(c => gid[c]), alt = k => L.map(c => gid[c + '.alt' + k]);
  const ord = def.map((g, i) => i).sort((p, q) => def[p] - def[q]);
  const single = subs => { const cv = coverage(ord.map(i => def[i])); const w = bw(); w.u16(2); w.u16(6 + 2 * L.length); w.u16(L.length); ord.forEach(i => w.u16(subs[i])); w.bytes(cv); return w.out(); };
  const chain = (backGids, lookupIndex) => { const cb = coverage([...backGids].sort((a, b) => a - b)), ci = coverage(ord.map(i => def[i])); const w = bw(); w.u16(3); w.u16(1); w.u16(18); w.u16(1); w.u16(18 + cb.length); w.u16(0); w.u16(1); w.u16(0); w.u16(lookupIndex); w.bytes(cb); w.bytes(ci); return w.out(); };
  // After form k comes form k+1; after the last alternate the default returns.
  const rules = []; for (let k = K - 1; k >= 1; k--) rules.push(chain(alt(k), k + 1)); rules.push(chain(def, 1));
  return layoutTable('calt', [{ type: 6, subs: rules }, ...Array.from({ length: K }, (_, k) => ({ type: 1, subs: [single(alt(k + 1))] }))]);
}
function checksum(u8) { let s = 0; const n = Math.ceil(u8.length / 4) * 4; for (let i = 0; i < n; i += 4) s = (s + (((u8[i] || 0) << 24) | ((u8[i + 1] || 0) << 16) | ((u8[i + 2] || 0) << 8) | (u8[i + 3] || 0))) >>> 0; return s; }
function sfnt(buf, add, patch) {
  const dv = new DataView(buf), ver = dv.getUint32(0), n = dv.getUint16(4), tabs = {};
  for (let i = 0; i < n; i++) { const o = 12 + i * 16; const tag = String.fromCharCode(...new Uint8Array(buf, o, 4)); const off = dv.getUint32(o + 8), len = dv.getUint32(o + 12); tabs[tag] = new Uint8Array(buf.slice(off, off + len)); }
  for (const [k, v] of Object.entries(add)) if (v) tabs[k] = v; else delete tabs[k];
  patch && patch(tabs);
  const tags = Object.keys(tabs).sort(), N = tags.length; let es = 0; while (1 << (es + 1) <= N) es++;
  let off = 12 + 16 * N; const dir = []; for (const t of tags) { dir.push([t, off, tabs[t].length]); off += Math.ceil(tabs[t].length / 4) * 4; }
  const out = new Uint8Array(off), od = new DataView(out.buffer);
  od.setUint32(0, ver); od.setUint16(4, N); od.setUint16(6, 16 << es); od.setUint16(8, es); od.setUint16(10, N * 16 - (16 << es));
  new DataView(tabs.head.buffer, tabs.head.byteOffset).setUint32(8, 0);
  dir.forEach(([t, o, l], i) => { const e = 12 + i * 16; for (let k = 0; k < 4; k++) out[e + k] = t.charCodeAt(k); od.setUint32(e + 4, checksum(tabs[t])); od.setUint32(e + 8, o); od.setUint32(e + 12, l); out.set(tabs[t], o); });
  const adj = (0xB1B0AFBA - checksum(out)) >>> 0; const hd = dir.find(d => d[0] === 'head'); od.setUint32(hd[1] + 8, adj);
  return { buf: out.buffer, tabs, ver };
}
function toOTF(res, st) {
  const ot = G.opentype; const { glyphs, names } = res;
  const meta = {...res.meta, family:res.meta.family+(res.info.base==='script' ? ' Cursive' : ' Print')};
  const gl = [new ot.Glyph({ name: '.notdef', advanceWidth: 500, path: (() => { const p = new ot.Path(); p.moveTo(60, 0); p.lineTo(440, 0); p.lineTo(440, CAP); p.lineTo(60, CAP); p.close(); p.moveTo(110, 50); p.lineTo(110, CAP - 50); p.lineTo(390, CAP - 50); p.lineTo(390, 50); p.close(); return p; })() })];
  const samples=[];
  let yMax = CAP, yMin = st.desc;
  for (const n of names) {
    if (n === 'space') { gl.push(new ot.Glyph({ name: 'space', unicode: 32, unicodes: [32, 160], advanceWidth: res.space, path: new ot.Path() })); continue; }
    const {master,form} = glyphs[n], g = glyphs[master || n];
    let polys = g.polys, advanceWidth=g.adv;
    if (master) {
      const body=glyphs[n].polys || PenJoins.reshape(polys,g.ch,st.xH,form);
      // Re-measure both contacts after reshaping. Chaining must land on
      // the same entry point regardless of the next glyph's contextual form.
      const p=PenJoins.plan(g.ch,body,g.adv,st.xH,st.pen,form);
      if (p.index>=0) {
        polys=body.map(poly=>poly.map(([x,y])=>[x+p.dx,y])).concat(PenJoins.joins(p,form));
        advanceWidth=p.adv;
      } else polys=polys.concat(PenJoins.joins(g.plan,form));
    }
    for(const poly of polys) for(const [,y] of poly) { yMax=Math.max(yMax,y); yMin=Math.min(yMin,y); }
    if(g.plan && /^[a-z]$/.test(g.ch))
      samples.push({id:gl.length,ch:g.ch,form:form ?? -1,polys,advance:advanceWidth});
    const name = master ? aglName(master)+'.join'+form : aglName(n);
    const o = { name, advanceWidth, path: polysToPath(polys) };
    if (!master && g.uni.length) { o.unicode = g.uni[0]; o.unicodes = g.uni.slice(); }
    gl.push(new ot.Glyph(o));
  }
  const W = st.weight || { name: 'Regular', cls: 400 }, ribbi = W.name === 'Regular' || W.name === 'Bold';
  const ps = (meta.family.normalize('NFD').replace(/[^A-Za-z0-9]/g, '') || 'FFFonts').slice(0, 50) + '-' + W.name.replace(/\s/g, '');
  const typoAsc = Math.round(Math.max(st.asc, CAP) + 160), typoDesc = Math.round(st.desc - 90);
  const f = new ot.Font({ familyName: ribbi ? meta.family : meta.family + ' ' + W.name, styleName: ribbi ? W.name : 'Regular', unitsPerEm: UPM, ascender: typoAsc, descender: typoDesc, designer: meta.designer, manufacturer: 'FFFonts', description: meta.description || ('Handwritten font ' + meta.family + ', made with FFFonts.'), copyright: '© ' + new Date().getFullYear() + ' ' + meta.designer, license: 'This font belongs to its maker and may be used for personal and commercial work. Synthesized letter skeletons are derived from the Hershey Fonts (Dr. A. V. Hershey, U.S. National Bureau of Standards).', version: meta.version, glyphs: gl });
  f.names.postScriptName = { en: ps }; f.names.uniqueID = { en: 'FFFonts:' + ps + ':' + meta.version };
  f.names.fullName = { en: meta.family + ' ' + W.name };
  if (!ribbi) { f.names.preferredFamily = { en: meta.family }; f.names.preferredSubfamily = { en: W.name }; }
  const raw = f.toArrayBuffer();
  const gpos = samples.length ? liftGPOS(samples,st.xH) : buildGPOS(res), gsub = buildGSUB(res);
  const out = sfnt(raw, { GPOS: gpos, GSUB: gsub }, tabs => {
    const os2 = new DataView(tabs['OS/2'].buffer, tabs['OS/2'].byteOffset), hh = new DataView(tabs.hhea.buffer, tabs.hhea.byteOffset);
    os2.setUint16(4, W.cls); os2.setUint16(8, 0); // usWeightClass, fsType installable
    for (let k = 0; k < 4; k++) tabs['OS/2'][58 + k] = 'FFFN'.charCodeAt(k);
    let fs = os2.getUint16(62); fs = (fs | 0x80) & ~0x01 & ~0x20 & ~0x40; fs |= W.name === 'Bold' ? 0x20 : 0x40; os2.setUint16(62, fs); // REGULAR or BOLD + USE_TYPO_METRICS
    new DataView(tabs.head.buffer, tabs.head.byteOffset).setUint16(44, W.name === 'Bold' ? 1 : 0);
    os2.setInt16(68, typoAsc); os2.setInt16(70, typoDesc); os2.setInt16(72, 0);
    const winA = Math.max(typoAsc, Math.ceil(yMax) + 10), winD = Math.max(-typoDesc, Math.ceil(-yMin) + 10);
    os2.setUint16(74, winA); os2.setUint16(76, winD);
    hh.setInt16(4, typoAsc); hh.setInt16(6, typoDesc); hh.setInt16(8, 0);
    if (os2.getUint16(0) >= 2) { os2.setInt16(86, Math.round(st.xH)); os2.setInt16(88, CAP); }
  });
  return out.buf;
}
async function toWOFF(otf) {
  const dv = new DataView(otf), n = dv.getUint16(4), ents = [];
  for (let i = 0; i < n; i++) { const o = 12 + i * 16; ents.push({ tag: new Uint8Array(otf, o, 4), sum: dv.getUint32(o + 4), off: dv.getUint32(o + 8), len: dv.getUint32(o + 12) }); }
  const comp = async u8 => { if (typeof CompressionStream === 'undefined') return u8; const s = new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate')); return new Uint8Array(await new Response(s).arrayBuffer()); };
  let off = 44 + 20 * n; const parts = [];
  for (const e of ents) { const raw = new Uint8Array(otf.slice(e.off, e.off + e.len)); const c = await comp(raw); const use = c.length < raw.length ? c : raw; parts.push({ e, use, off }); off += Math.ceil(use.length / 4) * 4; }
  const out = new Uint8Array(off), o = new DataView(out.buffer);
  o.setUint32(0, 0x774F4646); o.setUint32(4, dv.getUint32(0)); o.setUint32(8, off); o.setUint16(12, n); o.setUint32(16, otf.byteLength); o.setUint16(20, 1); o.setUint16(22, 0);
  parts.forEach((p, i) => { const b = 44 + i * 20; out.set(p.e.tag, b); o.setUint32(b + 4, p.off); o.setUint32(b + 8, p.use.length); o.setUint32(b + 12, p.e.len); o.setUint32(b + 16, p.e.sum); out.set(p.use, p.off); });
  return out.buffer;
}

function charsets(res) {
  const have = new Set(); for (const n of res.names) { const g = res.glyphs[n]; if (g) for (const u of g.uni) have.add(u); }
  const cnt = arr => arr.filter(c => have.has(c.codePointAt(0))).length;
  return [
    { name: 'Basic Latin (ASCII)', n: cnt(ASCII), of: ASCII.length },
    { name: 'Latin-1 (Western Europe)', n: cnt(LATIN1), of: LATIN1.length },
    { name: 'Latin Extended-A (partial)', n: cnt(EXTA), of: EXTA.length },
    { name: 'Typographic punctuation and symbols', n: cnt(PUNCT), of: PUNCT.length },
  ];
}

G.TK = { inkStroke, NIBP, polysToD, build, analyze, toOTF, toWOFF, charsets, sampleStats, CAP, UPM, ASCII, LATIN1, EXTA, PUNCT, renderOps, skelStrokes, chaikin };
})(window);
