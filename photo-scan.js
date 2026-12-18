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
  // Marks below the noise floor may be the dot of an i or j; keep them until they find a stem.
  const minDot = Math.max(6, minN / 8), dots = [];
  for (let i = 0; i < W * H; i++) {
    if (!m[i] || lab[i]) continue; id++; let qh = 0, qt = 0; q[qt++] = i; lab[i] = id; let n = 0, x0 = W, y0 = H, x1 = 0, y1 = 0;
    while (qh < qt) { const j = q[qh++]; n++; const px = j % W, py = (j / W) | 0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = px + dx, Y = py + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const kk = Y * W + X; if (m[kk] && !lab[kk]) { lab[kk] = id; q[qt++] = kk; } } }
    if(n>=minN && x1-x0<W*.96 && y1-y0<H*.96) comps.push({ids:[id],n,x0,y0,x1,y1});
    else if(n>=minDot && dots.length<8000) dots.push({ids:[id],n,x0,y0,x1,y1});
    if(comps.length>6000) return {crowded:true};
  }
  // A dot joins the closest mark just below it that it sits over (allowing for slant).
  if (dots.length && comps.length) {
    const order = comps.map((c, i) => i).sort((a, b) => comps[a].x0 - comps[b].x0);
    for (const d of dots) {
      const cx = (d.x0 + d.x1) / 2, dw = d.x1 - d.x0 + 1;
      let best = -1, bestGap = Infinity;
      for (const i of order) {
        const c = comps[i], h = c.y1 - c.y0 + 1;
        if (c.x0 - h * .35 > cx) break;
        if (cx > c.x1 + h * .35 || c.n < d.n * 2.5 || dw > (c.x1 - c.x0 + 1) * 1.6) continue;
        const gap = c.y0 - d.y1;
        if (gap >= -dw * .3 && gap < h * .55 && gap < bestGap) { best = i; bestGap = gap; }
      }
      if (best >= 0) { const c = comps[best]; comps[best] = { ids: c.ids.concat(d.ids), n: c.n + d.n, x0: Math.min(c.x0, d.x0), y0: Math.min(c.y0, d.y0), x1: Math.max(c.x1, d.x1), y1: Math.max(c.y1, d.y1) }; }
    }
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
  lines.forEach((l, i) => l.items.forEach(b => { b.line = i; }));
  const boxes = lines.flatMap(l => l.items.sort((p, q2) => p.x0 - q2.x0));
  // A full handwritten page has a few hundred letters; anything past this is texture, not writing.
  return boxes.length>2500 ? {crowded:true} : {boxes,lab};
}

// EMNIST ByClass. Load weights only when a photo has ink to read.
let photoModel;
async function loadPhotoModel() {
  if (photoModel) return photoModel;
  const response = await fetch('ocr.bin?v=1',{signal:AbortSignal.timeout?.(10000)});
  if (!response.ok) throw Error('OCR unavailable');
  const weights = new Float32Array(await response.arrayBuffer());
  let offset = 0;
  function layer(inputs, outputs) {
    const start = offset;
    offset += inputs * outputs + outputs;
    return {w:weights.subarray(start,offset-outputs), bias:weights.subarray(offset-outputs,offset)};
  }
  const layers = [layer(9,12),layer(108,24),layer(216,32),layer(800,62)];
  if (offset !== weights.length) throw Error('Incomplete OCR weights');
  return photoModel = layers;
}

// Center each isolated ink mask in the same 18px square as the training data.
function photoMask(b,lab,W) {
  const ids = new Set(b.ids), mask = new Float32Array(400);
  const step = Math.max(b.x1-b.x0+1,b.y1-b.y0+1)/18;
  const samples = Math.min(8, Math.max(2,Math.ceil(step)));
  for(let y=0;y<20;y++) for(let x=0;x<20;x++) {
    let ink=0;
    for(let j=0;j<samples;j++) for(let i=0;i<samples;i++) {
      const px=Math.floor((b.x0+b.x1+1)/2+(x-10+(i+.5)/samples)*step);
      const py=Math.floor((b.y0+b.y1+1)/2+(y-10+(j+.5)/samples)*step);
      if(px>=b.x0 && px<=b.x1 && py>=b.y0 && py<=b.y1 && ids.has(lab[py*W+px])) ink++;
    }
    mask[y*20+x]=ink/(samples*samples);
  }
  return mask;
}

// 3x3 convolution with zero padding, ReLU and optional 2x2 max pooling.
function photoConv(input,size,{w,bias},pool) {
  const area=size*size, channels=input.length/area, width=pool?size/2:size;
  const output=new Float32Array(width*width*bias.length);
  const sums=new Float32Array(area);
  for(let out=0;out<bias.length;out++) {
    sums.fill(bias[out]);
    for(let c=0;c<channels;c++) for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
      const value=input[c*area+y*size+x];
      if(!value) continue;
      const center=(out*channels+c)*9+4;
      for(let dy=Math.max(-1,-y);dy<=1 && y+dy<size;dy++)
        for(let dx=Math.max(-1,-x);dx<=1 && x+dx<size;dx++)
          sums[(y+dy)*size+x+dx]+=value*w[center-dy*3-dx];
    }
    for(let i=0;i<area;i++) {
      const idx=out*width*width+(pool?Math.floor(i/(size*2))*width+((i%size)>>1):i);
      if(sums[i]>output[idx]) output[idx]=sums[i];
    }
  }
  return output;
}

function readGlyph(mask,model) {
  const a=photoConv(mask,20,model[0],true);
  const b=photoConv(a,10,model[1],true);
  const features=photoConv(b,5,model[2],false);
  const {w,bias}=model[3], scores={};
  [...'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'].forEach((ch,i)=>{
    let sum=bias[i];
    for(let j=0;j<features.length;j++) sum+=features[j]*w[i*features.length+j];
    scores[ch]=sum;
  });
  return scores;
}

async function readPhoto(data) {
  const result=scanInk(data);
  if(!result.boxes?.length) return result;
  try {
    const model=await loadPhotoModel();
    const heights=result.boxes.map(b=>b.y1-b.y0+1).sort((a,b)=>b-a);
    const tall=heights[Math.floor(heights.length*.2)];
    const mixed=heights[Math.floor(heights.length*.75)]<tall*.86;
    const masks=result.boxes.map(b=>photoMask(b,result.lab,data.W));
    const predictions=masks.map(mask=>readGlyph(mask,model));
    const winners=predictions.map(s=>Object.keys(s).reduce((a,b)=>s[a]>s[b]?a:b));
    const letters=winners.filter(ch=>/[a-z]/i.test(ch)).length;
    const capitals=winners.filter(ch=>/[A-Z]/.test(ch)).length;
    result.boxes.forEach((b,i)=>{
      const scores=predictions[i];
      const roundLetter=letters>predictions.length/2 && scores[0]===Math.max(...Object.values(scores))
        && Math.max(scores.O,scores.o)>scores[0]-5;
      if(roundLetter) scores[!mixed && capitals<letters/2?'o':'O']=scores[0]+.5;
      // Normalization removes the height cue for similarly shaped case pairs.
      if(mixed) for(const upper of 'COSVWXZ') {
        const lower=upper.toLowerCase(), small=(b.y1-b.y0+1)<tall*.86;
        scores[small?lower:upper]=Math.max(scores[upper],scores[lower])+.9;
      }
      const order=Object.keys(scores).sort((a,b)=>scores[b]-scores[a]);
      const best=order[0];
      b.suggestion=best;
      b.uncertain=roundLetter || scores[best]-scores[order[1]]<1.4;
      // Kept for page reading: matching a transcript to the ink, and comparing variants.
      b.scores=scores;
      b.mask=masks[i];
    });
  } catch {
    result.unavailable=true;
  }
  return result;
}
if (typeof document === 'undefined') {
  self.onmessage = async ({data})=>{
    const result = await readPhoto(data);
    self.postMessage(result,result.lab?[result.lab.buffer]:[]);
  };
}
