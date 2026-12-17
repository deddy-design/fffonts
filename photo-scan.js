// Segment ink only. The person importing the photo identifies each crop.
function scanInk({W,H,d,sens}) {
  const g = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) g[i] = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) | 0;
  const I = new Float64Array((W + 1) * (H + 1));
  for (let y = 0; y < H; y++) { let s = 0; for (let i = 0; i < W; i++) { s += g[y * W + i]; I[(y + 1) * (W + 1) + i + 1] = I[y * (W + 1) + i + 1] + s; } }
  const r = Math.max(10, Math.round(Math.min(W, H) / 20)), m = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) {
    const xa = Math.max(0, i - r), xb = Math.min(W, i + r + 1), ya = Math.max(0, y - r), yb = Math.min(H, y + r + 1);
    const mean = (I[yb * (W + 1) + xb] - I[ya * (W + 1) + xb] - I[yb * (W + 1) + xa] + I[ya * (W + 1) + xa]) / ((xb - xa) * (yb - ya));
    const v = g[y * W + i]; m[y * W + i] = v < mean * (1 - sens) && v < 215 ? 1 : 0;
  }
  const minN = Math.max(14, W * H * 0.00003);
  const lab = new Int32Array(W * H), q = new Int32Array(W * H); let comps = [], id = 0;
  for (let i = 0; i < W * H; i++) {
    if (!m[i] || lab[i]) continue; id++; let qh = 0, qt = 0; q[qt++] = i; lab[i] = id; let n = 0, x0 = W, y0 = H, x1 = 0, y1 = 0;
    while (qh < qt) { const j = q[qh++]; n++; const px = j % W, py = (j / W) | 0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = px + dx, Y = py + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const kk = Y * W + X; if (m[kk] && !lab[kk]) { lab[kk] = id; q[qt++] = kk; } } }
    if(n>=minN && x1-x0<W*.96 && y1-y0<H*.96) comps.push({ids:[id],n,x0,y0,x1,y1});
    if(comps.length>600) return {crowded:true};
  }

  let merged = true;
  while (merged) {
    merged = false;
    outer: for (let a = 0; a < comps.length; a++) for (let b = a + 1; b < comps.length; b++) {
      const A = comps[a], B = comps[b];
      const ov = Math.min(A.x1, B.x1) - Math.max(A.x0, B.x0), wmin = Math.min(A.x1 - A.x0, B.x1 - B.x0) + 1;
      const gap = Math.max(A.y0, B.y0) - Math.min(A.y1, B.y1), hmax = Math.max(A.y1 - A.y0, B.y1 - B.y0) + 1;
      if (ov > wmin * 0.5 && gap < hmax * 0.55 && (gap <= 0 || Math.min(A.n,B.n) < .4*Math.max(A.n,B.n))) { comps[a] = { ids: A.ids.concat(B.ids), n: A.n + B.n, x0: Math.min(A.x0, B.x0), y0: Math.min(A.y0, B.y0), x1: Math.max(A.x1, B.x1), y1: Math.max(A.y1, B.y1) }; comps.splice(b, 1); merged = true; break outer; }
    }
  }
  const medH = comps.map(b => b.y1 - b.y0).sort((p, q2) => p - q2)[comps.length >> 1] || 1;
  comps = comps.filter(b => (b.y1 - b.y0) > medH * 0.18);
  comps.sort((p, q2) => (p.y0 + p.y1) - (q2.y0 + q2.y1));
  const lines = [];
  for (const b of comps) { const cy = (b.y0 + b.y1) / 2; const L = lines.find(l => cy > l.y0 && cy < l.y1); if (L) { L.items.push(b); L.y0 = Math.min(L.y0, b.y0); L.y1 = Math.max(L.y1, b.y1); } else lines.push({ y0: b.y0, y1: b.y1, items: [b] }); }
  lines.sort((p, q2) => p.y0 - q2.y0);
  const boxes = lines.flatMap(l => l.items.sort((p, q2) => p.x0 - q2.x0));
  return boxes.length>120 ? {crowded:true} : {boxes,lab};
}
if (typeof document === 'undefined') {
  self.onmessage = ({data})=>{
    const result = scanInk(data);
    self.postMessage(result,result.lab?[result.lab.buffer]:[]);
  };
}
