/* FFFonts page reading: a whole handwritten page -> labelled samples.
   The ink is found by photo-scan.js. A transcript (read by AI, or typed by the user)
   says WHAT was written; this file works out WHICH ink is which letter, then measures
   the writing: baselines, x-height, letter and word spacing, and pair kerning.
   Pure functions. No DOM, no network: the browser loads it as PageRead, Node requires it. */
(function (G) {
'use strict';

const DESC = 'gjpqy';                 // lowercase that drop below the baseline
const XLET = 'acemnorsuvwxz';         // lowercase that sit between baseline and x-height
const median = a => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); if (!s.length) return NaN; const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const quantile = (a, q) => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : NaN; };
const swapCase = ch => ch === ch.toLowerCase() ? ch.toUpperCase() : ch.toLowerCase();

/* ---------- transcript ---------- */

/** Letters and digits of a transcript, in order, with the word each belongs to.
    Accented letters match their base letter on the page but are not used as samples
    (the engine builds accents itself). Punctuation and spaces leave no entry. */
function transcriptChars(text) {
  const out = []; let word = 0, inWord = false;
  for (const raw of String(text || '')) {
    const base = raw.normalize('NFD')[0];
    if (/[A-Za-z0-9]/.test(base)) { out.push({ ch: base, word, use: base === raw }); inWord = true; }
    else if (inWord && /\s/.test(raw)) { word++; inWord = false; }
    else if (inWord && !/['’\-]/.test(raw)) { word++; inWord = false; }
  }
  return out;
}

/* ---------- alignment ---------- */

function logProbs(scores) {
  const keys = Object.keys(scores || {}); if (!keys.length) return null;
  let max = -Infinity; for (const k of keys) max = Math.max(max, scores[k]);
  let sum = 0; for (const k of keys) sum += Math.exp(scores[k] - max);
  const lz = max + Math.log(sum), out = {};
  for (const k of keys) out[k] = scores[k] - lz;
  return out;
}

const SKIP_BOX = 6;    // a mark that isn't a letter: punctuation, a stray dot, a crossed-out bit
const SKIP_CHAR = 7;   // a letter the scan missed or merged into a neighbour
const MATCH_CAP = 11;

/** Match the transcript to the ink, in reading order (Needleman–Wunsch).
    boxes: from photo-scan.js, each with .scores (62 classifier scores) or none.
    Returns {labels, words, agree}: labels[i] is the transcript letter for box i or '',
    words[i] its word number, agree[i] whether the classifier also thought so. */
function align(boxes, text) {
  const chars = transcriptChars(text), n = boxes.length, m = chars.length;
  const labels = new Array(n).fill(''), words = new Array(n).fill(-1), agree = new Array(n).fill(false), use = new Array(n).fill(true);
  if (!n || !m) return { labels, words, agree, use, matched: 0, chars: m };
  const lps = boxes.map(b => logProbs(b.scores));
  // A mark far smaller than the letters on its line is punctuation or a speck, rarely a letter.
  const lineH = new Map();
  for (const b of boxes) { const k = b.line ?? 0; if (!lineH.has(k)) lineH.set(k, []); lineH.get(k).push(b.y1 - b.y0 + 1); }
  for (const [k, hs] of lineH) lineH.set(k, median(hs));
  const tiny = boxes.map(b => (b.y1 - b.y0 + 1) < 0.4 * lineH.get(b.line ?? 0));
  const cost = (i, j) => {
    const lp = lps[i], size = tiny[i] ? 5 : 0;
    if (!lp) return 3 + size; // no classifier: only order decides
    const c = chars[j].ch, other = swapCase(c);
    // The transcript decides the case; the classifier only says whether the shape fits.
    const v = Math.max(lp[c] ?? -MATCH_CAP, other !== c ? (lp[other] ?? -MATCH_CAP) - 0.4 : -Infinity);
    return Math.min(MATCH_CAP, -v) + size;
  };
  const W = m + 1, prev = new Float64Array(W), cur = new Float64Array(W), dir = new Uint8Array((n + 1) * W);
  for (let j = 1; j <= m; j++) { prev[j] = j * SKIP_CHAR; dir[j] = 2; }
  for (let i = 1; i <= n; i++) {
    cur[0] = i * SKIP_BOX; dir[i * W] = 1;
    for (let j = 1; j <= m; j++) {
      const d = prev[j - 1] + cost(i - 1, j - 1), up = prev[j] + SKIP_BOX, left = cur[j - 1] + SKIP_CHAR;
      if (d <= up && d <= left) { cur[j] = d; dir[i * W + j] = 0; }
      else if (up <= left) { cur[j] = up; dir[i * W + j] = 1; }
      else { cur[j] = left; dir[i * W + j] = 2; }
    }
    prev.set(cur);
  }
  let i = n, j = m, matched = 0;
  while (i > 0 || j > 0) {
    const d = dir[i * W + j];
    if (i > 0 && j > 0 && d === 0) {
      const c = chars[j - 1], lp = lps[i - 1];
      labels[i - 1] = c.ch; words[i - 1] = c.word; use[i - 1] = c.use; matched++;
      if (lp) { const top = Object.keys(lp).sort((a, b) => lp[b] - lp[a]).slice(0, 3); agree[i - 1] = top.some(k => k.toLowerCase() === c.ch.toLowerCase()); }
      i--; j--;
    } else if (i > 0 && (d === 1 || j === 0)) i--;
    else j--;
  }
  return { labels, words, agree, use, matched, chars: m };
}

/** Without a transcript: the classifier's best guess for each box, and word breaks from gaps. */
function guess(boxes) {
  const labels = boxes.map(b => b.suggestion || ''), agree = boxes.map(b => !!b.suggestion && !b.uncertain);
  return { labels, words: null, agree, use: labels.map(Boolean), matched: labels.filter(Boolean).length, chars: 0 };
}

/* ---------- lines: baseline and x-height ---------- */

/** Theil–Sen line through points: robust to the odd letter that sits high or low. */
function robustLine(pts) {
  if (pts.length < 2) return { slope: 0, icept: pts.length ? pts[0][1] : NaN };
  const slopes = [];
  for (let a = 0; a < pts.length; a++) for (let b = a + 1; b < pts.length; b++) {
    const dx = pts[b][0] - pts[a][0]; if (Math.abs(dx) > 1) slopes.push((pts[b][1] - pts[a][1]) / dx);
  }
  const slope = Math.max(-0.25, Math.min(0.25, median(slopes) || 0));
  return { slope, icept: median(pts.map(([x, y]) => y - slope * x)) };
}

const isBaseLetter = ch => /[A-Za-z0-9]/.test(ch) && !DESC.includes(ch) && !'JQ'.includes(ch);

/** Per detected line: baseline (y = icept + slope * x, page pixels) and x-height / cap height in pixels. */
function fitLines(boxes, labels) {
  const by = new Map();
  boxes.forEach((b, i) => { const k = b.line ?? 0; if (!by.has(k)) by.set(k, []); by.get(k).push(i); });
  const pageX = [], pageCap = [];
  boxes.forEach((b, i) => { const ch = labels[i], h = b.y1 - b.y0 + 1; if (XLET.includes(ch)) pageX.push(h); else if (/[A-Z0-9]/.test(ch) && !'JQ'.includes(ch)) pageCap.push(h); });
  const pX = median(pageX), pCap = median(pageCap);
  const lines = {};
  for (const [k, idx] of by) {
    const base = idx.filter(i => isBaseLetter(labels[i])).map(i => [(boxes[i].x0 + boxes[i].x1) / 2, boxes[i].y1 + 1]);
    const fit = base.length >= 3 ? robustLine(base) : { slope: 0, icept: median(idx.map(i => boxes[i].y1 + 1)) };
    const xs = idx.filter(i => XLET.includes(labels[i])).map(i => boxes[i].y1 - boxes[i].y0 + 1);
    const caps = idx.filter(i => /[A-Z0-9]/.test(labels[i]) && !'JQ'.includes(labels[i])).map(i => boxes[i].y1 - boxes[i].y0 + 1);
    lines[k] = { ...fit, xh: xs.length >= 2 ? median(xs) : pX, cap: caps.length >= 2 ? median(caps) : pCap, n: idx.length, fitted: base.length >= 3 };
  }
  return lines;
}

/** Where a box sits on its line, in the box's own pixels (crop scale applied by the caller). */
function boxLine(b, line) {
  if (!line || !Number.isFinite(line.icept)) return null;
  const cx = (b.x0 + b.x1) / 2, yb = line.icept + line.slope * cx;
  return { base: yb - b.y0, xh: line.xh, cap: line.cap };
}

/* ---------- variants ---------- */

function maskDist(a, b) { let s = 0; for (let k = 0; k < a.length; k++) { const d = a[k] - b[k]; s += d * d; } return Math.sqrt(s); }

/** Up to k samples per character: the most typical one first, then the most varied of the
    typical rest. Drops crops that are probably two letters stuck together, half a letter, or
    misread. Returns {ch: [box index, ...]} plus counts of what was found and dropped. */
function pickVariants(boxes, read, lines, k = 5) {
  const groups = {};
  boxes.forEach((b, i) => { const ch = read.labels[i]; if (ch && read.use[i] !== false) (groups[ch] ||= []).push(i); });
  const chosen = {}, found = {}, dropped = {};
  for (const [ch, idx] of Object.entries(groups)) {
    found[ch] = idx.length;
    let pool = idx;
    const agreeing = pool.filter(i => read.agree[i]);
    if (agreeing.length >= 2) pool = agreeing;
    // Size relative to the line, and shape: outliers are merges, fragments or misreads.
    const rel = i => { const b = boxes[i], L = lines[b.line ?? 0], ref = L && (L.xh || L.cap); return ref ? (b.y1 - b.y0 + 1) / ref : NaN; };
    const asp = i => { const b = boxes[i]; return (b.x1 - b.x0 + 1) / (b.y1 - b.y0 + 1); };
    const mr = median(pool.map(rel)), ma = median(pool.map(asp));
    if (pool.length >= 3) pool = pool.filter(i => {
      const r = rel(i), a = asp(i);
      return (!Number.isFinite(mr) || !Number.isFinite(r) || Math.abs(r / mr - 1) < 0.35) && Math.abs(a / ma - 1) < 0.45;
    });
    if (!pool.length) pool = idx.slice(0, 1);
    const withMask = pool.filter(i => boxes[i].mask);
    let order;
    if (withMask.length >= 3) {
      const D = withMask.map(a => withMask.map(b => maskDist(boxes[a].mask, boxes[b].mask)));
      const total = D.map(r => r.reduce((s, v) => s + v, 0));
      const mi = total.indexOf(Math.min(...total));
      const limit = quantile(D[mi], 0.8);
      const near = withMask.map((_, j) => j).filter(j => D[mi][j] <= limit);
      order = [mi];
      while (order.length < Math.min(k, near.length)) {
        let best = -1, bestD = -1;
        for (const j of near) { if (order.includes(j)) continue; const d = Math.min(...order.map(o => D[o][j])); if (d > bestD) { bestD = d; best = j; } }
        if (best < 0) break; order.push(best);
      }
      order = order.map(j => withMask[j]);
    } else order = pool.slice(0, k);
    chosen[ch] = order;
    dropped[ch] = idx.length - pool.length;
  }
  return { chosen, found, dropped };
}

/* ---------- spacing and kerning ---------- */

/** Gaps between neighbouring letters, in x-heights: overall letter spacing, word spacing,
    and the gap for each pair that was written (a → b). */
function measureSpacing(boxes, read, lines) {
  const letters = [], wordsGaps = [], pairs = {};
  const byLine = new Map();
  boxes.forEach((b, i) => { if (read.labels[i]) { const k = b.line ?? 0; if (!byLine.has(k)) byLine.set(k, []); byLine.get(k).push(i); } });
  const raw = [];
  for (const [k, idx] of byLine) {
    const L = lines[k], unit = L && (L.xh || (L.cap && L.cap * 0.62));
    if (!unit) continue;
    for (let t = 1; t < idx.length; t++) {
      const a = idx[t - 1], b = idx[t];
      raw.push({ a, b, g: (boxes[b].x0 - boxes[a].x1 - 1) / unit });
    }
  }
  // Word breaks come from the transcript when there is one; otherwise from unusually wide gaps.
  const threshold = Math.max(0.5, 2.1 * (median(raw.map(r => r.g)) || 0.25));
  for (const r of raw) {
    const sameWord = read.words ? read.words[r.a] === read.words[r.b] && read.words[r.a] >= 0 : r.g < threshold;
    if (!sameWord) { wordsGaps.push(r.g); continue; }
    if (r.g < -0.6 || r.g > 1.6) continue; // overlapping strokes or a missed letter
    letters.push(r.g);
    const key = read.labels[r.a] + read.labels[r.b];
    (pairs[key] ||= []).push(r.g);
  }
  const pairMedian = {};
  for (const [key, v] of Object.entries(pairs)) pairMedian[key] = [+median(v).toFixed(3), v.length];
  return { gap: +(median(letters) || 0).toFixed(3), word: +(median(wordsGaps) || 0).toFixed(3), pairs: pairMedian, letterCount: letters.length, wordCount: wordsGaps.length };
}

/* ---------- AI reading ---------- */

/** Prompt for a vision model. The images are strips of the page, in order. */
function readPrompt(count) {
  return [
    `The ${count === 1 ? 'image is one strip' : `${count} images are strips`} cut from a single page of handwriting, top to bottom, in reading order.`,
    'Transcribe exactly what is written, one handwritten line per output line.',
    'Keep the writer’s capital letters, spelling, digits and punctuation, even where they look wrong. Do not correct, complete or explain anything.',
    'If a letter is unclear, give your best guess for it. If something is crossed out, leave it out.',
    'Reply with only the transcribed text.',
  ].join('\n');
}

/** Clean a model's reply: drop code fences and blank lines. */
function cleanTranscript(text) {
  return String(text || '').replace(/^```[a-z]*\n?|```$/gim, '').split('\n').map(l => l.trimEnd()).filter(l => l.trim()).join('\n');
}

/** Groups of consecutive lines, each cut as one image strip for the reader. */
function strips(boxes, perStrip = 3) {
  const by = new Map();
  for (const b of boxes) { const k = b.line ?? 0; const r = by.get(k) || { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }; r.x0 = Math.min(r.x0, b.x0); r.y0 = Math.min(r.y0, b.y0); r.x1 = Math.max(r.x1, b.x1); r.y1 = Math.max(r.y1, b.y1); by.set(k, r); }
  const lines = [...by.keys()].sort((a, b) => a - b).map(k => by.get(k)), out = [];
  for (let i = 0; i < lines.length; i += perStrip) {
    const g = lines.slice(i, i + perStrip);
    out.push({ x0: Math.min(...g.map(r => r.x0)), y0: Math.min(...g.map(r => r.y0)), x1: Math.max(...g.map(r => r.x1)), y1: Math.max(...g.map(r => r.y1)), lines: g.length });
  }
  return out;
}

/** Everything at once: read result, lines, variants and spacing for a scanned page. */
function analyzePage(boxes, text, k = 5) {
  const read = text && text.trim() ? align(boxes, text) : guess(boxes);
  const lines = fitLines(boxes, read.labels);
  const variants = pickVariants(boxes, read, lines, k);
  const spacing = measureSpacing(boxes, read, lines);
  return { read, lines, variants, spacing };
}

const api = { transcriptChars, align, guess, fitLines, boxLine, pickVariants, measureSpacing, readPrompt, cleanTranscript, strips, analyzePage, robustLine };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else G.PageRead = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
