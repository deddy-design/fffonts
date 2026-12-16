{
'use strict';
/* ================= basics ================= */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = n => Number(n).toLocaleString('en-US');
const fdate = ms => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const lsGet = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
let toastT;
function toast(msg, ms = 3200) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, ms); }
const withTimeout = (p, ms) => Promise.race([p, sleep(ms).then(() => null)]);
const capUse = name => (window.claude && typeof window.claude.use === 'function') ? withTimeout(window.claude.use(name).catch(() => null), 9000) : Promise.resolve(null);
const ICON_ARROW_OLD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const ICON_DL_OLD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';

const ICONS = {
  x: '<path d="M18 6 6 18M6 6l12 12"/>', camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
  type: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>', book: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', sliders: '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
  left: '<path d="m15 18-6-6 6-6"/>', pclose: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M15 4v16M8 10l2 2-2 2"/>', popen: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M15 4v16M10 10l-2 2 2 2"/>', chevR: '<path d="m9 18 6-6-6-6"/>', minus: '<path d="M5 12h14"/>', plus: '<path d="M5 12h14M12 5v14"/>',
  shuffle: '<path d="m18 14 4 4-4 4M18 2l4 4-4 4"/><path d="M2 18h1.97a4 4 0 0 0 3.3-1.7l5.45-8.6a4 4 0 0 1 3.3-1.7H22M2 6h1.97a4 4 0 0 1 3.4 1.9M22 18h-5.9a4 4 0 0 1-3.4-1.9"/>',
  kern: '<path d="M3 19 7 5l4 14M4.5 14h5M13 5l4 14 4-14"/>', upright: '<path d="M7 17 17 7M7 7h10v10"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  sparkle: '<path d="m12 3 1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3z"/>',
  pen: '<path d="M12 20h9"/><path d="M16.4 3.6a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z"/>', undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M12 12v6M9 15h6"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  save: '<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7M7 3v4a1 1 0 0 0 1 1h7"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>', check: '<path d="M20 6 9 17l-5-5"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  weight: '<path d="M4 6h16"/><path d="M4 12h16" stroke-width="2.6"/><path d="M4 18h16" stroke-width="3.6"/>', italic: '<path d="M19 4h-9M14 20H5M15 4 9 20"/>',
  width: '<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>', spacing: '<path d="M4 4v16M20 4v16M9 12h6"/>', wobble: '<path d="M2 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0"/>',
  brush: '<path d="m14.6 11.6 6.4-6.4a2.1 2.1 0 0 0-3-3l-6.4 6.4"/><path d="M7.1 14.5c-2 0-3.6 1.6-3.6 3.6 0 1.4-1.5 2.4-1.5 2.4 1.5.5 3.6.5 5.1 0 1.6-.6 3.6-2.1 3.6-4.4a3.6 3.6 0 0 0-3.6-3.6z"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 4 10 15 15 0 0 1-4 10 15 15 0 0 1-4-10 15 15 0 0 1 4-10z"/>',
  dots: '<circle cx="5" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.2" fill="currentColor" stroke="none"/>', share: '<path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v13"/>', edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>', zip: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M10 6h1M10 9h1M10 12h1M10 15v2h1v-2z"/>',
  max: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>', min: '<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>', reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
};
/* Apple HIG-style scale: small 14, medium 17, large 20; stroke kept ~1.4–1.7px on screen */
const icSize = s => s <= 12 ? 12 : s <= 15 ? 14 : s <= 18 ? 17 : 20;
const icStroke = s => ((s <= 12 ? 1.25 : s <= 14 ? 1.4 : s <= 17 ? 1.55 : 1.7) * 24 / s).toFixed(2);
const icon = (n, s = 17) => { s = icSize(s); return `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${icStroke(s)}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`; };
function hydrateIcons(root = document) { root.querySelectorAll('i[data-ic]').forEach(el => { el.outerHTML = icon(el.dataset.ic, +el.dataset.s || 17); }); }
const ICON_ARROW = icon('arrow', 15), ICON_DL = icon('download', 15);
const UP = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], LOW = [...'abcdefghijklmnopqrstuvwxyz'], DIG = [...'0123456789'];
const rowOf = c => UP.includes(c) ? 'up' : LOW.includes(c) ? 'low' : 'dig';
const CW = 300, CH = 380, GD = { top: 70, x: 170, base: 280, desc: 350 };
const PENS = [{ id: 'fine', w: 4.5, label: 'Fine' }, { id: 'pensil', w: 7, label: 'Pencil' }, { id: 'pulpen', w: 11, label: 'Pen' }, { id: 'spidol', w: 18, label: 'Marker' }, { id: 'krayon', w: 27, label: 'Crayon' }];

const PRESETS = [
  { id: 'morning-crayon', name: 'Morning Crayon', designer: 'FFFonts', color: '#d9efc0', line: 'Today I learned to write!',
    desc: 'Chunky print letters with a gentle wobble, like a kid writing with crayons before school. Good for kids’ tees, birthday invites and storybooks.',
    st: { base: 'print', pen: 80, xH: 500, asc: 760, desc: -250, slant: 0, width: 1.05, wobble: 0.75, texture: 0.6, spacing: 1, alts: true } },
  { id: 'rogue-loop', name: 'Rogue Loop', designer: 'FFFonts', color: '#141210', line: 'Break the line, then loop it.',
    desc: 'A raw, wobbling hand that will not stay in its lane. Back-leaning letters, broken strokes and a few characters that throw huge looping tails, bars and curls far past where they should stop. For gig posters, zines, record sleeves and anything loud.',
    st: { base: 'print', pen: 76, xH: 450, asc: 800, desc: -300, slant: -0.13, width: 1.12, wobble: 0.95, texture: 0.45, spacing: 0.88, alts: true, glitch: 0.2, swash: 0.95, nib: 'obl' } },
  { id: 'market-marker', name: 'Market Marker', designer: 'FFFonts', color: '#dcdcdc', line: 'New tees, fair prices!',
    desc: 'Dense, confident print from a fat marker, like price boards at a market stall. Good for headlines, posters and screen-printed shirts read from afar.',
    st: { base: 'print', pen: 110, xH: 470, asc: 740, desc: -240, slant: 0, width: 0.82, wobble: 0.35, texture: 0.1, spacing: 1, alts: true } },
];
const PALETTE = ['#ffd9c4', '#f3e6cf', '#e8dcc6', '#ffc8a8', '#efe2cb', '#f6d6bf'];

/* ================= theme ================= */
const isDark = () => document.documentElement.dataset.theme === 'dark';
const SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', MOON = '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>';
function paintThemeBtn() { const b = $('#thmBtn'); if (!b) return; const d = isDark(); b.innerHTML = `<svg class="ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${icStroke(14)}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d ? SUN : MOON}</svg>`; b.setAttribute('aria-label', d ? 'Switch to light mode' : 'Switch to dark mode'); b.title = d ? 'Light mode' : 'Dark mode'; }
function setTheme(t) { if (t === 'dark') document.documentElement.dataset.theme = 'dark'; else delete document.documentElement.dataset.theme; lsSet('fffonts.theme', t); paintThemeBtn(); $$('.cell').forEach(c => redrawCell(c.dataset.ch)); renderPens(); }

/* ================= font registry ================= */
const FONTS = new Map();
let faceSeq = 0;
async function setFace(e, otf) {
  const fam = 'fff' + (++faceSeq) + '-' + e.id.replace(/[^a-z0-9]/gi, '');
  const ff = new FontFace(fam, otf.slice(0));
  await ff.load(); document.fonts.add(ff);
  if (e.face) document.fonts.delete(e.face);
  e.face = ff; e.family = fam;
}
const famCSS = e => e && e.family ? `'${e.family}', var(--ui)` : 'var(--ui)';
function presetStyle(p) { return { ...p.st, seed: p.id, family: p.name, designer: p.designer, description: p.desc }; }
async function compileEntry(e, full, weightOnly = false) {
  if (window.Worker && window.createImageBitmap && window.OffscreenCanvas && location.protocol !== 'file:') {
    let worker;
    try {
      const samples = await Promise.all((e.samples || []).map(async sample =>
        ({ ...sample, img: await createImageBitmap(sample.img) })));
      worker = new Worker('preset-worker.js');
      return await new Promise((resolve, reject) => {
        worker.onmessage = event => resolve(event.data);
        worker.onerror = worker.onmessageerror = reject;
        worker.postMessage({ style: e.st, samples, full, weightOnly }, samples.map(s => s.img));
      });
    } catch (error) {
      console.warn('Using local font builder', error);
    } finally {
      worker?.terminate();
    }
  }
  const res = TK.build(e.samples || [], e.st, { preview: !full });
  return { res, otf: TK.toOTF(res, e.st) };
}
async function buildEntry(e, full) {
  if (!full && e.kind === 'mine' && (e.full || e._fullP)) return ensureFull(e);
  await sleep(0);
  const t0 = performance.now();
  const { res, otf } = await compileEntry(e, full);
  if (!full && e.kind === 'mine' && (e.full || e._fullP)) return ensureFull(e);
  await setFace(e, otf);
  if (e.wts) for (const w of Object.values(e.wts)) if (w.face) document.fonts.delete(w.face);
  e.pendingWeights = null; e.wts = full ? { Regular: { otf, family: e.family } } : {};
  e.res = res; e.otf = otf; e.full = full; if (e !== draft && e.family !== e._shown) { e._shown = e.family; setTimeout(() => { try { if (curEntry() === e) renderPreview(); renderList(); if (e.kind === 'preset') renderFan(); if (curEntry() === e && e.kind === 'mine') renderRight(); const rt = $('#rTile'); if (rt && curEntry() === e) rt.style.fontFamily = famCSS(e); } catch { } }); } e.ms = performance.now() - t0;
  return e;
}
async function ensureFull(e) {
  if (e === draft && !await flushDraft()) throw new Error('Draft not ready');
  if (!e.full) { if (!e._fullP) e._fullP = buildEntry(e, true).finally(() => e._fullP = null); await e._fullP; } return e; }

/* ================= samples ================= */
const S = { samples: {}, rows: { up: ['H', 'O', 'A'], low: ['n', 'o', 'a'], dig: [] }, pen: 'pulpen', nib: 'round', ink: 'smooth', base: 'print', over: {}, alts: true, editingId: null, ver: 0 };
const INKC = { rough: '1', grain: 'g', dry: 'd', blot: 'b', ball: 'p', chalk: 'c', dots: 't', bristle: 's', spray: 'y' }, INKD = Object.fromEntries(Object.entries(INKC).map(([k, v]) => [v, k]));
const encStroke = s => s.w + (s.n && s.n !== 'round' || s.r ? ',' + (s.n || 'round') + ',' + (INKC[s.r] || '0') : '') + '|' + s.pts.map(p => Math.round(p[0]) + ',' + Math.round(p[1])).join(' ');
const decStroke = t => { const [h, d] = t.split('|'), [w, n, r] = h.split(','); return { w: +w, n: n || 'round', r: INKD[r] || '', pts: (d || '').split(' ').filter(Boolean).map(q => q.split(',').map(Number)) }; };
function serSamples(samples) {
  const o = {};
  for (const [ch, s] of Object.entries(samples)) {
    if (s.kind === 'd' && s.strokes.length) o[ch] = { kind: 'd', s: s.strokes.map(encStroke).join(';') };
    else if (s.kind === 'p') o[ch] = { kind: 'p', png: s.png, src: s.src };
  }
  return o;
}
async function deserSamples(o) {
  const out = {};
  await Promise.all(Object.entries(o || {}).map(async ([ch, s]) => {
    if (s.kind === 'd') out[ch] = { kind: 'd', strokes: (s.s || '').split(';').filter(Boolean).map(decStroke) };
    else if (s.kind === 'p' && /^data:image\/png;base64,/.test(s.png)) { const img = await pngToCanvas(s.png).catch(() => null); if (img) out[ch] = { kind: 'p', png: s.png, src: String(s.src || 'ph'), img }; }
  }));
  return out;
}
function pngToCanvas(url) { return new Promise((res, rej) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); res(c); }; im.onerror = rej; im.src = url; }); }
const hsh = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
function stampPath(ctx, s, k) { const ink = s.r === true ? 'rough' : s.r || ''; TK.inkStroke(ctx, s.pts.map(p => [p[0] * k, p[1] * k]), s.w * k, s.n || 'round', ink, s.pts.length); }
function strokePath(ctx, s, k) {
  if ((s.n && s.n !== 'round') || s.r) return stampPath(ctx, s, k);
  const P = s.pts; ctx.lineWidth = s.w * k;
  if (P.length === 1 || (P.length === 2 && Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) < 1)) { ctx.beginPath(); ctx.arc(P[0][0] * k, P[0][1] * k, s.w * k / 2, 0, 7); ctx.fill(); return; }
  ctx.beginPath(); ctx.moveTo(P[0][0] * k, P[0][1] * k);
  for (let i = 1; i < P.length - 1; i++) { const m = [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2]; ctx.quadraticCurveTo(P[i][0] * k, P[i][1] * k, m[0] * k, m[1] * k); }
  const L = P[P.length - 1]; ctx.lineTo(L[0] * k, L[1] * k); ctx.stroke();
}
function drawStrokes(ctx, strokes, k, color) { ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = ctx.fillStyle = color; for (const s of strokes) strokePath(ctx, s, k); ctx.restore(); }
function sampleImg(s) {
  if (s.kind === 'p') return s.img;
  if (s._img) return s._img;
  if (!s.strokes.length) return null;
  const c = document.createElement('canvas'); c.width = CW; c.height = CH; const x = c.getContext('2d');
  drawStrokes(x, s.strokes, 1, '#000');
  const d = x.getImageData(0, 0, CW, CH).data; let x0 = CW, y0 = CH, x1 = -1, y1 = -1;
  for (let y = 0; y < CH; y++) for (let i = 0; i < CW; i++) if (d[(y * CW + i) * 4 + 3] > 40) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(c, -x0, -y0);
  Object.defineProperty(s, '_img', { value: o, writable: true, configurable: true, enumerable: false });
  return o;
}
const hasInk = ch => { const s = S.samples[ch]; return !!s && (s.kind === 'p' || s.strokes.length > 0); };
function engineSamples(samples = S.samples) {
  const out = [];
  for (const [ch, s] of Object.entries(samples)) { const img = sampleImg(s); if (img) out.push({ ch, img, src: s.kind === 'p' ? s.src : 'draw', strokes: s.kind === 'd' ? s.strokes : null }); }
  return out;
}
const counts = () => ({ up: S.rows.up.filter(hasInk).length, low: S.rows.low.filter(hasInk).length, dig: S.rows.dig.filter(hasInk).length });
const isReady = () => { const c = counts(); return c.up >= 3 && c.low >= 3; };
let draftT;
function saveDraftSoon() { clearTimeout(draftT); draftT = setTimeout(flushStorage, 500); }
function flushStorage() {
  if (!draftT) return;
  clearTimeout(draftT); draftT = 0;
  if (!lsSet('tulisku.draft.v1', { samples: serSamples(S.samples), rows: S.rows, pen: S.pen, nib: S.nib, ink: S.ink, base: S.base, over: S.over, alts: S.alts, editingId: S.editingId, dname: S.dname })) toast('Unable to save this draft in your browser. Download your font before leaving.');
}
addEventListener('pagehide', flushStorage);
document.addEventListener('visibilitychange', () => { if (document.hidden) flushStorage(); });

/* ================= maker ================= */
const undo = [];
function pushUndo(ch) { const s = S.samples[ch]; undo.push({ ch, before: s ? JSON.stringify(serSamples({ [ch]: s })[ch] || null) : 'null', img: s && s.kind === 'p' ? s.img : null }); if (undo.length > 80) undo.shift(); $('#undoBtn').disabled = false; }
async function doUndo() {
  if ($('.pad.drawing')) return;
  const u = undo.pop(); if (!u) return; $('#undoBtn').disabled = !undo.length;
  if (u.all) { S.samples = u.all; renderRows(); changed(); return; }
  const b = JSON.parse(u.before);
  if (!b) delete S.samples[u.ch]; else if (b.kind === 'p') S.samples[u.ch] = { kind: 'p', png: b.png, src: b.src, img: u.img }; else S.samples[u.ch] = (await deserSamples({ [u.ch]: b }))[u.ch];
  redrawCell(u.ch); if (allLetters().includes(u.ch)) setActive(u.ch); changed();
}
const penOf = () => PENS.find(p => p.id === S.pen) || PENS[1];
const PEN_DESC = { fine: 'Hairline', pensil: 'Light', pulpen: 'Everyday', spidol: 'Bold', krayon: 'Chunky' };
const NIBS = [['round', 'Round', 'Even line'], ['broad', 'Broad', 'Thick down, thin across'], ['rev', 'Flat', 'Thin down, thick across'], ['oval', 'Oval', 'Soft tilted ellipse'], ['square', 'Square', 'Blocky, sharp corners'], ['cal', 'Calligraphy', 'Thin flat edge at 45°'], ['brush', 'Brush', 'Swells with slow strokes, tapers at the ends'], ['pointed', 'Pointed', 'Heavy downstrokes, hairline upstrokes'], ['obl', 'Chisel', 'Angled left, like a chisel marker'], ['obr', 'Italic', 'Angled right, like a calligraphy pen']];
const INKS = [['smooth', 'Smooth', 'Clean, even ink'], ['ball', 'Ballpoint', 'Thin skips where the ball runs dry'], ['grain', 'Pencil', 'Light paper tooth'], ['rough', 'Crayon', 'Waxy, broken edges'], ['chalk', 'Chalk', 'Dusty, very broken strokes'], ['dry', 'Dry brush', 'Streaky, split bristles'], ['bristle', 'Bristle', 'Separate hair strands'], ['dots', 'Pointillism', 'Built from separate dots'], ['spray', 'Spray', 'Soft core with speckles'], ['blot', 'Wet paint', 'Swelling, pooling ink']];
/* sidebar pen: size as a drag ruler, nib and ink as one preview that opens a flyout to the left */
const SIZE_T = { k: 'penSize', ic: 'weight', label: 'Size', min: 0, max: PENS.length - 1, step: 1, f: v => PENS[v].label };
function renderEdPen(p, pv, opt) {
  const box = $('#edPen'); if (!box) return;
  const idx = PENS.findIndex(q => q.id === S.pen), nib = NIBS.find(n => n[0] === S.nib) || NIBS[0], ink = INKS.find(n => n[0] === S.ink) || INKS[0];
  const pick = (kind, item, img) => `<button type="button" class="pick" data-pick="${kind}" aria-haspopup="dialog" aria-expanded="false"><span class="psw"><span class="sw" style="-webkit-mask-image:url(${img});mask-image:url(${img})"></span></span><span class="pr"><span class="pt"><b>${item[1]}</b><small>${item[2]}</small></span>${icon('chevR', 14)}</span></button>`;
  box.innerHTML = `<div class="szc"><div class="szp" aria-hidden="true"><canvas id="szPrev" width="504" height="112"></canvas></div><div class="szr"><div class="szh"><span>Size</span><b id="edSizeV">${PENS[idx].label}</b></div>
      <div class="szt" style="--p:${idx / (PENS.length - 1)}"><i class="ln"></i><i class="fl"></i>${PENS.map((q, i) => `<i class="st${i <= idx ? ' on' : ''}" style="left:${i / (PENS.length - 1) * 100}%"></i>`).join('')}<i class="kn"></i><input type="range" id="edSize" min="0" max="${PENS.length - 1}" step="1" value="${idx}" aria-label="Pen size" aria-valuetext="${PENS[idx].label}"></div></div></div>`
    + `<div class="lab">Nib</div>${pick('nib', nib, penSwatchWide({ n: S.nib, r: pv.r }, Math.max(14, p.w)))}`
    + `<div class="lab">Texture</div>${pick('ink', ink, penSwatchWide({ n: S.nib, r: pv.r }, Math.max(14, p.w)))}`;
  paintSize();
  const fly = $('#penFly'); if (fly && !fly.hidden) openFly(fly.dataset.kind, true);
}
function paintSize() {
  const inp = $('#edSize'); if (!inp) return; const i = +inp.value, q = PENS[i], t = inp.closest('.szt');
  t.style.setProperty('--p', i / (PENS.length - 1)); t.querySelectorAll('.st').forEach((s, k) => s.classList.toggle('on', k <= i));
  $('#edSizeV').textContent = q.label; inp.setAttribute('aria-valuetext', q.label);
  const c = $('#szPrev'), x = c.getContext('2d'); x.clearRect(0, 0, 504, 112); x.fillStyle = x.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#141414'; x.lineCap = x.lineJoin = 'round';
  const pts = []; for (let t2 = 0; t2 <= 1.0001; t2 += .01) pts.push([30 + t2 * 330, 45 + Math.sin(t2 * Math.PI * 4) * 16]);
  strokePath(x, { w: q.w, n: S.nib, r: S.ink === 'smooth' ? '' : S.ink, pts }, 1.25);
}
function openFly(kind, keep) {
  let fly = $('#penFly'); if (!fly) { fly = document.createElement('div'); fly.id = 'penFly'; fly.className = 'menu penpop fly'; fly.setAttribute('role', 'dialog'); fly.hidden = true; document.body.append(fly);
    fly.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('.opt'); if (!b) return; if (b.dataset.nib) S.nib = b.dataset.nib; if (b.dataset.ink) S.ink = b.dataset.ink; closeFly(); renderPens(); saveDraftSoon(); scheduleRebuild(); }); }
  const btn = $(`#edPen [data-pick="${kind}"]`); if (!btn) return;
  if (!keep && !fly.hidden && fly.dataset.kind === kind) { closeFly(); return; }
  const p = penOf(), pv = { n: S.nib, r: S.ink === 'smooth' ? '' : S.ink }, L = kind === 'nib' ? NIBS : INKS;
  fly.dataset.kind = kind; fly.setAttribute('aria-label', kind === 'nib' ? 'Choose a nib' : 'Choose a texture');
  fly.innerHTML = `<div class="lab">${kind === 'nib' ? 'Nib' : 'Texture'}<span>${kind === 'nib' ? 'tip shape' : 'how the ink lands'}</span></div><div class="fl">${L.map(n => { const on = (kind === 'nib' ? S.nib : S.ink) === n[0], img = kind === 'nib' ? penSwatch({ n: n[0], r: pv.r }, Math.max(14, p.w)) : penSwatch({ n: S.nib, r: n[0] === 'smooth' ? '' : n[0] }, Math.max(14, p.w));
    return `<button class="opt row" data-${kind}="${n[0]}" aria-pressed="${on}"><span class="sw" style="-webkit-mask-image:url(${img});mask-image:url(${img})"></span><span class="pt"><b>${n[1]}</b><small>${n[2]}</small></span></button>`; }).join('')}</div>`;
  $$('#edPen [data-pick]').forEach(b => b.setAttribute('aria-expanded', b.dataset.pick === kind));
  fly.hidden = false; const r = btn.getBoundingClientRect(), panel = $('#rightP').getBoundingClientRect(), h = fly.offsetHeight;
  fly.style.left = Math.max(10, panel.left - fly.offsetWidth - 12) + 'px'; fly.style.top = Math.max(10, Math.min(innerHeight - h - 10, r.top + r.height / 2 - 40)) + 'px';
}
function closeFly() { const f = $('#penFly'); if (f) f.hidden = true; $$('#edPen [data-pick]').forEach(b => b.setAttribute('aria-expanded', 'false')); }
document.addEventListener('click', e => { if (!e.target.closest('#penFly') && !e.target.closest('#edPen [data-pick]')) closeFly(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#penFly:not([hidden])')) { e.stopImmediatePropagation(); closeFly(); } });
function penSwatchWide(o, wv) { const c = document.createElement('canvas'), dpr = 2; c.width = 252 * dpr; c.height = 40 * dpr; const x = c.getContext('2d'); x.fillStyle = x.strokeStyle = '#141414'; x.lineCap = x.lineJoin = 'round'; const pts = []; for (let t = 0; t <= 1.0001; t += .01) pts.push([16 + t * 220, 20 + Math.sin(t * Math.PI * 4) * 9]); strokePath(x, { w: wv, n: o.n, r: o.r, pts: pts.map(p => [p[0] / .62, p[1] / .62]) }, dpr * .62); return c.toDataURL(); }
function penSwatch(o, wv) { const c = document.createElement('canvas'), dpr = 2; c.width = 140 * dpr; c.height = 34 * dpr; const x = c.getContext('2d'); x.fillStyle = x.strokeStyle = '#141414'; x.lineCap = x.lineJoin = 'round'; const pts = []; for (let t = 0; t <= 1.0001; t += .02) pts.push([18 + t * 104, 17 + Math.sin(t * Math.PI * 2.2) * 8]); strokePath(x, { w: wv, n: o.n, r: o.r, pts }, dpr * .62); return c.toDataURL(); }
function renderPens() {
  const p = penOf(), pv = { n: S.nib, r: S.ink === 'smooth' ? '' : S.ink };
  const opt = (attr, val, on, img, lab) => `<button class="opt" ${attr}="${val}" aria-pressed="${on}"><span class="sw" style="-webkit-mask-image:url(${img});mask-image:url(${img})"></span>${lab}</button>`;
  renderEdPen(p, pv, opt);
  if (!$('#penPop').hidden) $('#penPop').innerHTML = `<div class="lab">Size<span>${PEN_DESC[p.id]}</span></div><div class="opts o5">${PENS.map(q => opt('data-pen', q.id, S.pen === q.id, penSwatch(pv, q.w), q.label)).join('')}</div>
  <div class="lab">Nib<span>${NIBS.find(n => n[0] === S.nib)[2]}</span></div><div class="opts o5">${NIBS.map(n => opt('data-nib', n[0], S.nib === n[0], penSwatch({ n: n[0], r: pv.r }, Math.max(14, p.w)), n[1])).join('')}</div>
  <div class="lab">Texture<span>${(INKS.find(n => n[0] === S.ink) || INKS[0])[2]}</span></div><div class="opts o5">${INKS.map(n => opt('data-ink', n[0], S.ink === n[0], penSwatch({ n: S.nib, r: n[0] === 'smooth' ? '' : n[0] }, Math.max(14, p.w)), n[1])).join('')}</div>`;
  const d = Math.max(4, p.w * .6), t = $('#penTip'); t.style.width = (S.nib === 'broad' ? d * 1.5 : S.nib === 'rev' ? d * .5 : d) + 'px'; t.style.height = (S.nib === 'broad' ? d * .5 : S.nib === 'rev' ? d * 1.5 : d) + 'px'; t.style.borderRadius = S.nib === 'round' ? '50%' : '2px'; t.style.transform = S.nib === 'obl' ? 'rotate(-35deg)' : S.nib === 'obr' ? 'rotate(35deg)' : ''; if (S.nib === 'obl' || S.nib === 'obr') { t.style.width = d * 1.5 + 'px'; t.style.height = d * .5 + 'px'; } t.style.opacity = S.ink === 'smooth' ? 1 : .7;
  $('#penBtn').setAttribute('aria-label', `Pen: ${p.label}, ${S.nib} nib, ${S.ink} ink. Press to change.`); $('#penBtn').title = 'Pen';
}
function onPenOpt(e) {
  e.stopPropagation(); const b = e.target.closest('.opt'); if (!b) return;
  if (b.dataset.pen) S.pen = b.dataset.pen; if (b.dataset.nib) S.nib = b.dataset.nib; if (b.dataset.ink) S.ink = b.dataset.ink;
  renderPens(); saveDraftSoon(); if (b.dataset.nib || b.dataset.ink) scheduleRebuild();
}
$('#penPop').addEventListener('click', onPenOpt);
$('#edPen').addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (b) { e.stopPropagation(); openFly(b.dataset.pick); } });
$('#edPen').addEventListener('input', e => { if (e.target.id !== 'edSize') return; const q = PENS[+e.target.value]; if (!q) return; S.pen = q.id; saveDraftSoon(); paintSize(); });
$('#edPen').addEventListener('change', e => { if (e.target.id === 'edSize') renderPens(); });
$('#penBtn').addEventListener('click', e => { e.stopPropagation(); toggleMenu($('#penPop'), $('#penBtn')); if (!$('#penPop').hidden) renderPens(); });
function cellHTML(ch) { return `<div class="cell" data-ch="${esc(ch)}"><canvas role="button" tabindex="0" aria-label="Select ${esc(ch)} to write"></canvas><span class="tag"></span><span class="hand">${icon('pen', 15)}</span><button class="x" aria-label="Clear ${esc(ch)}">${icon('x', 12)}</button></div>`; }
function renderRows() {
  const parts = [S.rows.up, S.rows.low, S.rows.dig].filter(a => a.length).map(a => a.map(cellHTML).join(''));
  $('#cells').innerHTML = parts.join('<span class="gap"></span>') + `<button class="add" data-add="1" aria-label="Add more letters to write" title="Add letters">${icon('plus', 14)}</button>`;
  $$('.cell').forEach(bindCell); if (typeof sizeBig === 'function') sizeBig(); if ($('#pad')) setActive(activeLetter());
  requestAnimationFrame(() => $$('.cell').forEach(c => redrawCell(c.dataset.ch)));
  updateCounts();
}
const cellEl = ch => $$('.cell').find(c => c.dataset.ch === ch);
function redrawCell(ch) {
  const el0 = cellEl(ch); if (el0) drawCellInto(el0, ch);
  const p = $('#pad'); if (p && p.dataset.ch === ch && p.offsetWidth) drawCellInto(p, ch);
}
function drawCellInto(el, ch) {
  if (!el.offsetWidth) return;
  const cv = el.querySelector('canvas'), dpr = Math.min(2.5, window.devicePixelRatio || 1);
  const w = Math.max(1, Math.round(cv.clientWidth * dpr)), h = Math.max(1, Math.round(cv.clientHeight * dpr));
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const x = cv.getContext('2d'), k = w / CW, ky = h / CH, ink = isDark() ? '#ecece7' : '#17181c';
  x.clearRect(0, 0, w, h);
  const guide = (y, dash, a) => { x.save(); x.strokeStyle = ink; x.globalAlpha = a; x.lineWidth = Math.max(1, dpr); x.setLineDash(dash.map(v => v * dpr)); x.beginPath(); x.moveTo(0, y * ky); x.lineTo(w, y * ky); x.stroke(); x.restore(); };
  guide(GD.base, [], .16);
  const s = S.samples[ch];
  if (!hasInk(ch)) { x.save(); x.fillStyle = isDark() ? 'rgba(240,240,230,.09)' : 'rgba(20,20,20,.08)'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = `400 ${Math.round(205 * ky)}px "Helvetica Neue", Helvetica, Arial, sans-serif`; x.fillText(ch, w / 2, GD.base * ky); x.restore(); }
  el.classList.toggle('has', hasInk(ch));
  el.querySelector('.tag').textContent = s && s.kind === 'p' ? 'photo' : '';
  if (!s) return;
  x.save(); x.scale(1, ky / k);
  if (s.kind === 'd') drawStrokes(x, s.strokes, k, ink);
  else if (s.img) {
    const r = rowOf(ch), tall = r === 'up' || r === 'dig' || 'bdfhklt'.includes(ch), dsc = 'gjpqy'.includes(ch);
    const y0 = tall ? GD.top : GD.x - (ch === 'i' || ch === 'j' ? 50 : 0), y1 = dsc ? GD.desc : GD.base;
    const sc = Math.min((y1 - y0) / s.img.height, 240 / s.img.width), dw = s.img.width * sc, dh = s.img.height * sc;
    x.drawImage(s.img, (CW - dw) / 2 * k, (y1 - dh) * k, dw * k, dh * k);
  }
  x.restore();
}
function bindCell(el) {
  const ch = el.dataset.ch;
  el.addEventListener('click', e => { if (!e.target.closest('.x')) setActive(ch); });
  el.querySelector('canvas').addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActive(ch); }
  });
  el.querySelector('.x').addEventListener('click', e => { e.stopPropagation(); pushUndo(ch); delete S.samples[ch]; redrawCell(ch); changed(); });
}
/* the big writing pad in the middle */
let ACTIVE = null;
const allLetters = () => [...S.rows.up, ...S.rows.low, ...S.rows.dig];
function activeLetter() { const all = allLetters(); if (!ACTIVE || !all.includes(ACTIVE)) ACTIVE = all.find(c => !hasInk(c)) || all[0]; return ACTIVE; }
const KIND = ch => /[A-Z]/.test(ch) ? 'capital' : /[a-z]/.test(ch) ? 'lowercase' : /[0-9]/.test(ch) ? 'number' : 'character';
function setActive(ch) {
  if ($('.pad.drawing')) return;
  ACTIVE = ch; const p = $('#pad'); if (!p) return; p.dataset.ch = ch;
  const all = allLetters(), i = all.indexOf(ch), c = counts();
  $('#wTitle').textContent = `Write the ${KIND(ch)} ${ch}`;
  $('#wSub').textContent = `${i + 1} of ${all.length} · ${c.up >= 3 && c.low >= 3 ? 'Ready to generate' : 'Write on the baseline'}`;
  $$('#cells .cell').forEach(x => x.classList.toggle('act', x.dataset.ch === ch));
  const active = cellEl(ch);
  if (active && $('#stage').dataset.mode === 'write') active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  $('#pad canvas').setAttribute('aria-label', 'Writing pad for ' + ch);
  $('#wPrev').disabled = i <= 0; $('#wNext').disabled = i >= all.length - 1;
  drawCellInto(p, ch);
}
function stepLetter(d) { const all = allLetters(), i = all.indexOf(activeLetter()); const n = all[i + d]; if (n) setActive(n); }
(function bindPad() {
  const el = $('#pad'), cv = el.querySelector('canvas'); let cur = null, raf = 0;
  let rect, pointer;
  const pt = e => { const r = rect; return [(e.clientX - r.left) / r.width * CW, (e.clientY - r.top) / r.height * CH]; };
  cv.addEventListener('pointerdown', e => {
    if (cur || e.button > 0) return; rect = cv.getBoundingClientRect(); pointer = e.pointerId; e.preventDefault(); cv.setPointerCapture(e.pointerId); const ch = el.dataset.ch;
    pushUndo(ch);
    let s = S.samples[ch]; if (!s || s.kind !== 'd') s = S.samples[ch] = { kind: 'd', strokes: [] };
    s._img = null; cur = { w: penOf().w, n: S.nib, r: S.ink === 'smooth' ? '' : S.ink, pts: [pt(e)] }; s.strokes.push(cur); redrawCell(ch); el.classList.add('drawing');
  });
  cv.addEventListener('pointermove', e => {
    if (!cur || pointer !== e.pointerId) return; const ch = el.dataset.ch, evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of evs.length ? evs : [e]) { const p = pt(ev), l = cur.pts[cur.pts.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 1.2) cur.pts.push(p); }
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; drawCellInto(el, ch); });
  });
  const end = event => { if (!cur || pointer !== event.pointerId) return; cancelAnimationFrame(raf); raf = 0; cur = null; const ch = el.dataset.ch; el.classList.remove('drawing'); const s = S.samples[ch]; if (s) s._img = null; const c = cellEl(ch); if (c && s && s.strokes.length === 1) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); } redrawCell(ch); changed(); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('lostpointercapture', end);
  $('#padClear').addEventListener('click', () => { const ch = el.dataset.ch; if (!S.samples[ch]) return; pushUndo(ch); delete S.samples[ch]; redrawCell(ch); changed(); });
  $('#wPrev').addEventListener('click', () => stepLetter(-1)); $('#wNext').addEventListener('click', () => stepLetter(1));
  $('#wClose').addEventListener('click', () => { setMode('home'); });
  new ResizeObserver(() => drawCellInto(el, el.dataset.ch)).observe(el);
  document.addEventListener('keydown', e => { if (e.defaultPrevented || $('.qg, .ovl:not([hidden]), .menu:not([hidden]), .pad.drawing') || $('#stage').dataset.mode !== 'write' || e.target.closest('input,textarea,[contenteditable=true]') || !$('#detail').hidden) return; if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); doUndo(); return; }
    if (e.key === 'ArrowRight' || (e.key === 'Enter' && !e.target.closest('button,[role=button]'))) { e.preventDefault(); stepLetter(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); stepLetter(-1); } });
})();
/* ================= editor (right panel while writing) + quick guide ================= */
new MutationObserver(() => { $('#edUndo').disabled = $('#undoBtn').disabled; }).observe($('#undoBtn'), { attributes: true, attributeFilter: ['disabled'] });
$('#edUndo').addEventListener('click', () => $('#undoBtn').click());
$('#edReset').addEventListener('click', () => $('#resetBtn').click());
$('#edName').addEventListener('input', ev => { S.dname = ev.target.value.trim(); saveDraftSoon(); renderList(); if (isReady()) scheduleRebuild(900); });
$('#edHelp').addEventListener('click', () => quickGuide(true));
function paintEditor() { const n = $('#edName'); if (document.activeElement !== n) n.value = S.dname || ''; }
const QG = [
  { sel: ['#pad'], t: 'Draw here', p: 'Write one letter at a time and sit it on the line. Use the arrows or the strip below to move between letters.' },
  { sel: ['#edPenSec', '#penBtn'], t: 'Pick your pen', p: 'Size sets the stroke, Nib shapes the tip, Ink adds texture. Choose before you write and keep the same pen for every letter.' },
  { sel: ['#edActs', '#undoBtn'], t: 'Undo or start over', p: 'Undo steps back the last change. Clear all wipes every letter so you can start fresh.' },
  { sel: ['#edOut', '.wstyle'], t: 'Choose the output', p: 'Casual keeps letters apart, Semi-latin joins some, Latin joins every lowercase letter like real cursive. Name your font right above it.' },
];
function quickGuide(force) {
  if (!force) { try { if (localStorage.getItem('fffonts.qg')) return; } catch { } }
  try { localStorage.setItem('fffonts.qg', '1'); } catch { }
  const steps = QG.map(s => ({ ...s, el: s.sel.map(q => $(q)).find(x => x && x.getBoundingClientRect().width > 0) })).filter(s => s.el);
  if (!steps.length) return; $('.qg') && $('.qg').remove();
  const ov = document.createElement('div'); ov.className = 'qg'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Quick guide');
  ov.innerHTML = `<div class="hole"></div><div class="tip"><span class="st"></span><h4></h4><p></p><div class="nav"><span class="dots">${steps.map(() => '<i></i>').join('')}</span><button class="skip">Skip</button><button class="back">Back</button><button class="go">Next</button></div></div>`;
  document.body.append(ov); let k = 0;
  const close = () => { ov.remove(); $('#pad canvas').focus({ preventScroll: true }); removeEventListener('resize', place); removeEventListener('keydown', key); };
  const place = () => { const s = steps[k], r = s.el.getBoundingClientRect(), pad = 8, hole = ov.querySelector('.hole'), tip = ov.querySelector('.tip');
    Object.assign(hole.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' });
    const tw = 280, th = tip.offsetHeight || 170; let x, y;
    if (r.left > tw + 40) { x = r.left - tw - 24; y = r.top + Math.min(40, r.height / 2 - th / 2); }
    else if (innerWidth - r.right > tw + 40) { x = r.right + 24; y = r.top + 20; }
    else { x = r.left + r.width / 2 - tw / 2; y = r.bottom + 18; if (y + th > innerHeight - 10) y = r.top - th - 18; }
    tip.style.left = Math.max(10, Math.min(innerWidth - tw - 10, x)) + 'px'; tip.style.top = Math.max(10, Math.min(innerHeight - th - 10, y)) + 'px'; };
  const show = () => { const s = steps[k], tip = ov.querySelector('.tip'); s.el.scrollIntoView({ block: 'nearest' });
    tip.querySelector('.st').textContent = `Quick guide · ${k + 1} of ${steps.length}`; tip.querySelector('h4').textContent = s.t; tip.querySelector('p').textContent = s.p;
    tip.querySelector('.back').hidden = k === 0; tip.querySelector('.go').textContent = k === steps.length - 1 ? 'Start writing' : 'Next';
    tip.querySelectorAll('.dots i').forEach((d, i) => d.classList.toggle('on', i === k)); requestAnimationFrame(place); tip.querySelector('.go').focus(); };
  const key = e => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft' && k) { k--; show(); } };
  const next = () => { if (k < steps.length - 1) { k++; show(); } else close(); };
  ov.addEventListener('click', e => { if (e.target.closest('.go')) next(); else if (e.target.closest('.back')) { k--; show(); } else if (e.target.closest('.skip') || !e.target.closest('.tip')) close(); });
  addEventListener('resize', place); addEventListener('keydown', key); show();
}
function enterWrite(ch) { paintBase(); paintEditor(); if (!Object.keys(S.samples).length) requestAnimationFrame(() => { if ($('#stage').dataset.mode === 'write' && !$('.ovl:not([hidden])') && !$('#pad').classList.contains('drawing')) quickGuide(false); }); closePanels(); setMode('write'); renderRows(); setActive(ch && allLetters().includes(ch) ? ch : activeLetter()); }
$('#writeBtn').addEventListener('click', () => { if ($('#stage').dataset.mode === 'write') setMode('home'); else enterWrite(); });
$('#cells').addEventListener('click', e => { if (e.target.closest('[data-add]')) openPicker(); if (e.target.closest('[data-photo]')) $('#photoIn').click(); });
new ResizeObserver(() => $$('.cell').forEach(c => redrawCell(c.dataset.ch))).observe($('#cells'));
function updateCounts() {
  const c = counts();
  const need = []; if (c.up < 3) need.push(`${3 - c.up} capital${3 - c.up > 1 ? 's' : ''}`); if (c.low < 3) need.push(`${3 - c.low} lowercase`);
  const total = c.up + c.low + c.dig;
  const order = [...S.rows.up, ...S.rows.low, ...S.rows.dig];
  const next = (c.up < 3 ? S.rows.up.find(ch => !hasInk(ch)) : null) || (c.low < 3 ? S.rows.low.find(ch => !hasInk(ch)) : null) || order.find(ch => !hasInk(ch));
  $$('.cell').forEach(el => el.classList.toggle('next', el.dataset.ch === next));
  const got = Math.min(3, c.up) + Math.min(3, c.low);
  $('#prog').innerHTML = Array.from({ length: 6 }, (_, i) => `<i class="${(i < 3 ? i < Math.min(3, c.up) : i - 3 < Math.min(3, c.low)) ? 'on' : ''}"></i>`).join('');
  $('#needMsg').innerHTML = need.length ? `${next ? `Next: <b>${esc(next)}</b> · ` : ''}${6 - got} to go` : S.editingId ? `Editing <b>${esc(editingName())}</b> · ${total} letters` : next ? `<span class="ok">Ready.</span> Try <b>${esc(next)}</b> for a closer match` : `<span class="ok">Ready.</span> ${total} letters in`;
  $('#goBtn').disabled = generating || !isReady(); $('#tray').classList.toggle('ready', isReady() && !SEEN_SAFE());
  $('#nextp').className = 'nextp' + (need.length ? '' : ' ok');
  $('#nextp').innerHTML = need.length && next ? `Next <kbd>${esc(next)}</kbd>` : need.length ? `${6 - got} to go` : `${icon('check', 14)} Ready`;
  if ($('#pad').dataset.ch) {
    const all = allLetters();
    $('#wSub').textContent = `${all.indexOf(activeLetter()) + 1} of ${all.length} · ${need.length ? need.join(' + ') + ' left' : 'Ready to generate'}`;
  }
  $('#goLbl').textContent = SEEN_SAFE() ? 'Open preview' : 'Generate font';
  if (typeof renderSteps === 'function' && $('#stepsCard')) renderSteps();
  if ($('#rightP') && $('#rightP').classList.contains('rguide')) { renderGuide(); renderRail(); }
}
function SEEN_SAFE() { try { return SEEN; } catch { return false; } }
function editingName() { const r = MINE.find(f => f.id === S.editingId); return r ? r.name : 'font'; }
function changed() { S.ver++; updateCounts(); saveDraftSoon(); scheduleRebuild(); }
function newFont() {
  if (Object.keys(S.samples).length && !confirm('Start a new font and discard the current draft? Saved fonts will stay in My fonts.')) return false;
  SEEN = false; ACTIVE = null; S.dname = ''; S.samples = {}; S.rows = { up: ['H', 'O', 'A'], low: ['n', 'o', 'a'], dig: [] }; S.over = {}; S.editingId = null; undo.length = 0; $('#undoBtn').disabled = true; renderRows(); changed(); toast('Fresh sheet, ready to write.'); }
$('#undoBtn').addEventListener('click', doUndo);
$('#resetBtn').addEventListener('click', () => {
  if (!Object.keys(S.samples).length) return;
  undo.push({ all: S.samples });
  if (undo.length > 80) undo.shift();
  $('#undoBtn').disabled = false;
  S.samples = {}; SEEN = false; renderRows(); changed(); toast('Letters cleared. Undo restores them all.');
});
function sizeBig() {
  const T = $('#tray'), st = $('#stage'); if (!T.classList.contains('big')) { T.style.removeProperty('--cw'); return; }
  const groups = [S.rows.up, S.rows.low, S.rows.dig].filter(r => r.length), most = Math.max(...groups.map(r => r.length)) + 1;
  const h = (st.clientHeight - 150) / groups.length - 10, w = (st.clientWidth - 60) / most - 8;
  T.style.setProperty('--cw', Math.max(60, Math.min(190, w, h / 1.267)) + 'px');
}
addEventListener('resize', sizeBig);
$('#clearBtn').addEventListener('click', () => { $('#plusMenu').hidden = true; $('#resetBtn').click(); });
let generating = false;
$('#goBtn').addEventListener('click', async () => {
  if (generating || !isReady()) return;
  generating = true; $('#goBtn').disabled = true; closePanels();
  try {
    const prepare = async () => { if (!draft.family && !draftJob) dirty = true; if (!await flushDraft()) throw new Error('Incomplete preview'); };
    if (!SEEN) await generateWith(draft, prepare);
    else await prepare();
    select('draft');
  } catch { toast('Could not build the preview. Check your letters and try again.'); }
  finally { generating = false; updateCounts(); }
});
/* generating sequence */
const GSTEPS = ['Reading your strokes', 'Measuring weight, slant and width', 'Drawing the letters you skipped', 'Spacing and kerning every pair', 'Adding contextual alternates', 'Packing the OpenType tables'];
/* generating: the same orange ASCII tiles as the home hover, sweeping across the grid with the progress */
const genFX = (() => {
  const S = 24, POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:;.,_-#@[]><\/=+*?!';
  let raf = 0, tick = 0, get = () => 0, cv, ctx, W, H, cols, rows, ox, oy, exp, gl, nxt, act = [], on, done = false;
  function setup() {
    cv = $('#gfx'); const g = $('#genx'), r = g.getBoundingClientRect(), fr = $('#frame').getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ox = -(((r.left - fr.left) % S) + S) % S; oy = -(((r.top - fr.top) % S) + S) % S; g.style.setProperty('--gx', ox + 'px'); g.style.setProperty('--gy', oy + 'px');
    cols = Math.ceil((W - ox) / S) + 1; rows = Math.ceil((H - oy) / S) + 1; const n = cols * rows;
    exp = new Float64Array(n); nxt = new Float64Array(n); gl = new Uint8Array(n); on = new Uint8Array(n); act = [];
  }
  function lite(k, now, lo, hi) { if (k < 0 || k >= on.length) return; if (!on[k]) { on[k] = 1; act.push(k); gl[k] = Math.random() * POOL.length | 0; nxt[k] = now + 60 + Math.random() * 60; } exp[k] = Math.max(exp[k], now + lo + Math.random() * (hi - lo)); }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const p = Math.min(1, get() / 100), front = p * (cols + 6) - 3;
    if (!done) {
      for (let r = 0; r < rows; r++) { // a ragged scan line that runs across with the progress
        const fx = front + Math.sin(r * .7 + now / 260) * 1.6 + (Math.random() - .5) * 2;
        for (let d = -2; d <= 1; d++) if (Math.random() < (d === 0 ? .55 : .22)) lite(r * cols + Math.round(fx + d), now, 140, 520);
      }
      for (let s = 0; s < 3; s++) if (Math.random() < .5) { const c = Math.random() * Math.max(1, front) | 0, r = Math.random() * rows | 0; lite(r * cols + c, now, 90, 260); } // stray sparks behind it
    } else if (tick++ < 26) { for (let s = 0; s < 40; s++) lite(Math.random() * on.length | 0, now, 60, 220); }
    ctx.clearRect(0, 0, W, H);
    const keep = []; ctx.fillStyle = '#ff5a1f';
    for (const k of act) { if (exp[k] <= now) { on[k] = 0; continue; } keep.push(k); ctx.fillRect(ox + (k % cols) * S, oy + (k / cols | 0) * S, S, S); }
    act = keep; ctx.fillStyle = 'rgba(255,241,232,.92)'; ctx.font = '600 12px "JetBrains Mono","IBM Plex Mono",ui-monospace,Menlo,monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const k of act) { if (now >= nxt[k]) { gl[k] = Math.random() * POOL.length | 0; nxt[k] = now + 60 + Math.random() * 60; } ctx.fillText(POOL[gl[k]], ox + (k % cols) * S + S / 2, oy + (k / cols | 0) * S + S / 2 + 1); }
    $$('#gGlyphs i').forEach(t => { if (Math.random() < (done ? 0 : .18)) { t.classList.toggle('lit', Math.random() < .45); t.firstChild.textContent = POOL[Math.random() * POOL.length | 0]; } });
    if (done && !act.length && tick > 26) stop();
  }
  function start(g) { stop(); get = g; done = false; tick = 0; setup(); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) raf = requestAnimationFrame(frame); }
  function finish() { done = true; $$('#gGlyphs i').forEach(t => t.classList.remove('lit')); }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; if (ctx) ctx.clearRect(0, 0, W, H); }
  return { start, finish, stop };
})();
async function generateWith(e, fn, title) {
  const g = $('#genx'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('#gGlyphs').innerHTML = [...'ABCDEFGHIJKLMNabcdefghijklmn'].map((c, k) => `<i style="--k:${k}"><s>#</s><b>${c}</b></i>`).join('');
  $('#gTitle').textContent = title || 'Turning your handwriting into a font'; $('#gBadge').textContent = 'Generating';
  g.classList.remove('done'); g.classList.add('on'); g.setAttribute('aria-hidden', 'false');
  let p = 0; const setP = v => { p = v; $('#gBar').style.width = v + '%'; $('#gPct').textContent = Math.round(v) + '%'; $('#gCount').textContent = e === draft ? 'Preview' : 'Full font'; };
  setP(3); $('#gStep').textContent = GSTEPS[0]; requestAnimationFrame(() => genFX.start(() => p));
  const timer = setInterval(() => { if (p < 90) setP(p + (90 - p) * .1 + .8); const si = Math.min(GSTEPS.length - 1, Math.floor(p / 15)); if ($('#gStep').textContent !== GSTEPS[si]) $('#gStep').textContent = GSTEPS[si]; }, 200);
  const t0 = performance.now(); await new Promise(requestAnimationFrame);
  let err; try { await fn(); } catch (x) { err = x; }
  const min = calm ? 0 : 320, el = performance.now() - t0; if (el < min) await sleep(min - el);
  clearInterval(timer);
  if (err) { genFX.stop(); g.classList.remove('on'); g.setAttribute('aria-hidden', 'true'); throw err; }
  $$('#gGlyphs b').forEach(b => b.style.fontFamily = famCSS(e));
  const n = e.res ? e.res.info.glyphCount : 0;
  setP(100); $('#gCount').textContent = num(n) + ' glyphs'; $('#gStep').textContent = `Done. ${num(n)} glyphs, ${num(e.res ? e.res.info.kernPairs : 0)} kerning pairs`; $('#gBadge').textContent = 'Ready';
  g.classList.add('done'); genFX.finish();
  await sleep(calm ? 0 : 280);
  g.classList.remove('on'); g.setAttribute('aria-hidden', 'true'); genFX.stop();
}
/* menus */
function toggleMenu(m, btn) { const open = m.hidden; $$('.menu').forEach(x => x.hidden = true); m.hidden = !open; btn.setAttribute('aria-expanded', open); }
$('#plusBtn').addEventListener('click', e => { e.stopPropagation(); toggleMenu($('#plusMenu'), $('#plusBtn')); });
document.addEventListener('click', e => { if (!e.target.closest('.menu')) $$('.menu').forEach(x => x.hidden = true); });
$('#mAdd').addEventListener('click', () => { $('#plusMenu').hidden = true; openPicker(); });
$('#mPhoto').addEventListener('click', () => { $('#plusMenu').hidden = true; $('#photoIn').click(); });
$('#mNew').addEventListener('click', () => { $('#plusMenu').hidden = true; newFont(); });
/* letter picker */
let selectedRows;
function openPicker() {
  if ($('#pkOvl').hidden) selectedRows = JSON.parse(JSON.stringify(S.rows));
 $('#picker').innerHTML = [...UP, ...LOW, ...DIG].map(c => `<button data-c="${c}" aria-pressed="${selectedRows[rowOf(c)].includes(c)}">${c}</button>`).join(''); $('#pkOvl').hidden = false; }
function togglePick(c, on) { const r = selectedRows[rowOf(c)], i = r.indexOf(c); if (on && i < 0) r.push(c);
  else if (!on && i >= 0) {
    if (hasInk(c)) { toast('Clear this sample before removing its box.'); return; }
    r.splice(i, 1);
  } }
$('#picker').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; const on = b.getAttribute('aria-pressed') !== 'true'; togglePick(b.dataset.c, on); b.setAttribute('aria-pressed', selectedRows[rowOf(b.dataset.c)].includes(b.dataset.c)); });
$('#pkAllUp').addEventListener('click', () => { UP.forEach(c => togglePick(c, true)); openPicker(); });
$('#pkAllLow').addEventListener('click', () => { LOW.forEach(c => togglePick(c, true)); openPicker(); });
$('#pkDone').addEventListener('click', () => { if (selectedRows.up.length < 3 || selectedRows.low.length < 3) { toast('Select at least 3 capitals and 3 lowercase letters.'); return; }
  S.rows = selectedRows;
  $('#pkOvl').hidden = true; const o = [...UP, ...LOW, ...DIG]; for (const r of Object.values(S.rows)) r.sort((p, q) => o.indexOf(p) - o.indexOf(q)); changed(); enterWrite(); });

/* ================= photo ================= */
let PH = null;
$('#photoIn').addEventListener('change', e => { const f = e.target.files[0]; if (f) loadPhoto(f); e.target.value = ''; });
function loadPhoto(file) {
  const url = URL.createObjectURL(file), im = new Image();
  im.onload = () => { URL.revokeObjectURL(url); PH = { img: im, id: 'ph' + Date.now().toString(36) }; $('#phSeq').value = ''; procPhoto(); $('#phOvl').hidden = false; };
  im.onerror = () => { URL.revokeObjectURL(url); toast('That photo could not be read. Try a JPG or PNG.'); };
  im.src = url;
}
function procPhoto() {
  const im = PH.img, k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight));
  const W = Math.round(im.naturalWidth * k), H = Math.round(im.naturalHeight * k);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.drawImage(im, 0, 0, W, H);
  const d = x.getImageData(0, 0, W, H).data, g = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) g[i] = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) | 0;
  const I = new Float64Array((W + 1) * (H + 1));
  for (let y = 0; y < H; y++) { let s = 0; for (let i = 0; i < W; i++) { s += g[y * W + i]; I[(y + 1) * (W + 1) + i + 1] = I[y * (W + 1) + i + 1] + s; } }
  const r = Math.max(10, Math.round(Math.min(W, H) / 20)), sens = +$('#phSens').value / 100, m = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) {
    const xa = Math.max(0, i - r), xb = Math.min(W, i + r + 1), ya = Math.max(0, y - r), yb = Math.min(H, y + r + 1);
    const mean = (I[yb * (W + 1) + xb] - I[ya * (W + 1) + xb] - I[yb * (W + 1) + xa] + I[ya * (W + 1) + xa]) / ((xb - xa) * (yb - ya));
    const v = g[y * W + i]; m[y * W + i] = v < mean * (1 - sens) && v < 215 ? 1 : 0;
  }
  const lab = new Int32Array(W * H), q = new Int32Array(W * H); let comps = [], id = 0;
  for (let i = 0; i < W * H; i++) {
    if (!m[i] || lab[i]) continue; id++; let qh = 0, qt = 0; q[qt++] = i; lab[i] = id; let n = 0, x0 = W, y0 = H, x1 = 0, y1 = 0;
    while (qh < qt) { const j = q[qh++]; n++; const px = j % W, py = (j / W) | 0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = px + dx, Y = py + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const kk = Y * W + X; if (m[kk] && !lab[kk]) { lab[kk] = id; q[qt++] = kk; } } }
    comps.push({ ids: [id], n, x0, y0, x1, y1 });
  }
  const minN = Math.max(14, W * H * 0.00003);
  comps = comps.filter(b => b.n >= minN && (b.x1 - b.x0) < W * 0.6 && (b.y1 - b.y0) < H * 0.6);
  let merged = true;
  while (merged) {
    merged = false;
    outer: for (let a = 0; a < comps.length; a++) for (let b = a + 1; b < comps.length; b++) {
      const A = comps[a], B = comps[b];
      const ov = Math.min(A.x1, B.x1) - Math.max(A.x0, B.x0), wmin = Math.min(A.x1 - A.x0, B.x1 - B.x0) + 1;
      const gap = Math.max(A.y0, B.y0) - Math.min(A.y1, B.y1), hmax = Math.max(A.y1 - A.y0, B.y1 - B.y0) + 1;
      if (ov > wmin * 0.5 && gap < hmax * 0.7) { comps[a] = { ids: A.ids.concat(B.ids), n: A.n + B.n, x0: Math.min(A.x0, B.x0), y0: Math.min(A.y0, B.y0), x1: Math.max(A.x1, B.x1), y1: Math.max(A.y1, B.y1) }; comps.splice(b, 1); merged = true; break outer; }
    }
  }
  const medH = comps.map(b => b.y1 - b.y0).sort((p, q2) => p - q2)[comps.length >> 1] || 1;
  comps = comps.filter(b => (b.y1 - b.y0) > medH * 0.18);
  comps.sort((p, q2) => (p.y0 + p.y1) - (q2.y0 + q2.y1));
  const lines = [];
  for (const b of comps) { const cy = (b.y0 + b.y1) / 2; const L = lines.find(l => cy > l.y0 && cy < l.y1); if (L) { L.items.push(b); L.y0 = Math.min(L.y0, b.y0); L.y1 = Math.max(L.y1, b.y1); } else lines.push({ y0: b.y0, y1: b.y1, items: [b] }); }
  lines.sort((p, q2) => p.y0 - q2.y0);
  PH.boxes = lines.flatMap(l => l.items.sort((p, q2) => p.x0 - q2.x0));
  Object.assign(PH, { W, H, lab, src: c });
  drawPhoto();
}
function phLabels() { const seq = [...$('#phSeq').value.replace(/\s+/g, '')]; return PH.boxes.map((b, i) => { const c = seq[i]; return c && /[A-Za-z0-9]/.test(c) ? c : null; }); }
function drawPhoto() {
  const cv = $('#phCanvas'), { W, H } = PH; cv.width = W; cv.height = H; const x = cv.getContext('2d');
  x.drawImage(PH.src, 0, 0);
  const labs = phLabels(), lw = Math.max(2, W / 400), fs = Math.max(14, W / 45);
  x.font = `700 ${fs}px sans-serif`;
  PH.boxes.forEach((b, i) => {
    const c = labs[i]; x.strokeStyle = c ? '#1f3fd1' : 'rgba(120,120,120,.8)'; x.lineWidth = lw; x.setLineDash(c ? [] : [6, 6]);
    x.strokeRect(b.x0 - 4, b.y0 - 4, b.x1 - b.x0 + 8, b.y1 - b.y0 + 8);
    const t = c || String(i + 1); x.fillStyle = c ? '#1f3fd1' : 'rgba(110,110,110,.9)'; const tw = x.measureText(t).width + 10;
    x.fillRect(b.x0 - 4, b.y0 - 6 - fs * 1.2, tw, fs * 1.2); x.fillStyle = '#fff'; x.fillText(t, b.x0 + 1, b.y0 - 10);
  });
  const n = labs.filter(Boolean).length;
  const duplicate = new Set(labs.filter(Boolean)).size !== n;
  const seq = $('#phSeq').value.replace(/\s+/g, '');
  const issue = !PH.boxes.length ? 'No letters found. Adjust sensitivity.' :
    /[^A-Za-z0-9_]/.test(seq) ? 'Use A–Z, a–z, 0–9 or _ to skip.' :
    duplicate ? 'Repeated letter. Use _ to skip a duplicate.' :
    seq.length > PH.boxes.length ? 'More labels than boxes. Check the photo.' : '';
  $('#phCount').textContent = issue || `${PH.boxes.length} boxes found, ${n} labelled`;
  $('#phUse').disabled = !n || !!issue; $('#phUse').textContent = n ? `Use ${n} letter${n > 1 ? 's' : ''}` : 'Use these letters';
}
$('#phSeq').addEventListener('input', drawPhoto);
$('#phSens').addEventListener('change', procPhoto);
$('#phCancel').addEventListener('click', () => { $('#phOvl').hidden = true; PH = null; });
$('#phUse').addEventListener('click', () => {
  const labs = phLabels(), use = PH.boxes.map((b, i) => [b, labs[i]]).filter(p => p[1]);
  const existing = use.filter(([, ch]) => hasInk(ch)).map(([, ch]) => ch);
  if (existing.length && !confirm('Replace the current samples for ' + existing.join(', ') + '?')) return;
  const maxH = Math.max(...use.map(([b]) => b.y1 - b.y0 + 1)), f = Math.min(1, 190 / maxH);
  for (const [b, ch] of use) {
    const w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1, set = new Set(b.ids);
    const full = document.createElement('canvas'); full.width = w; full.height = h; const fx = full.getContext('2d'); const id = fx.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (set.has(PH.lab[(b.y0 + y) * PH.W + b.x0 + x])) id.data[(y * w + x) * 4 + 3] = 255;
    fx.putImageData(id, 0, 0);
    const o = document.createElement('canvas'); o.width = Math.max(1, Math.round(w * f)); o.height = Math.max(1, Math.round(h * f)); const ox = o.getContext('2d'); ox.imageSmoothingQuality = 'high'; ox.drawImage(full, 0, 0, o.width, o.height);
    pushUndo(ch);
    S.samples[ch] = { kind: 'p', png: o.toDataURL('image/png'), src: PH.id, img: o };
    const r = S.rows[rowOf(ch)]; if (!r.includes(ch)) r.push(ch);
  }
  $('#phOvl').hidden = true; PH = null; changed(); enterWrite(allLetters().find(c => !hasInk(c))); toast(`${use.length} letter${use.length > 1 ? 's' : ''} added from your photo.`);
});

/* ================= preview & panels ================= */
let CUR = PRESETS[0].id;
const draft = { id: 'draft', kind: 'draft', name: 'Your font', color: '#e7f7d2', st: null, samples: [] };
const curEntry = () => CUR === 'draft' ? draft : FONTS.get(CUR) || draft;
const entryName = e => e.id === 'draft' ? (S.editingId ? editingName() : S.dname || 'Your font') : e.name;
function setMode(m) { $('#stage').dataset.mode = m; $('#rEdit').hidden = m !== 'write'; $('#tray').classList.toggle('w', m === 'write'); const w = $('#writeBtn'); if (w) w.setAttribute('aria-pressed', m === 'write'); setTimeout(() => { if ($('#stage').dataset.mode !== m) return; renderRight(); renderList(); if (m === 'home') fitCovers(); }); }
function select(id) { if (id === 'draft' && !draft.family) return; if (id === 'draft') SEEN = true; CUR = id; setMode('preview'); closePanels(); renderAll(); }
function renderAll() { renderList(); renderFan(); renderPreview(); renderRight(); renderSteps(); }
let SEEN = false;
const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M5 12l4 4 10-10"/></svg>';
function renderSteps() {
  const c = counts(), dl = S.editingId && lsGet('fffonts.dl.' + S.editingId);
  const st = [
    ['up', 'pen', 'Write 3 capitals', `${Math.min(3, c.up)} of 3 written`, c.up >= 3], ['low', 'type', 'Write 3 lowercase', `${Math.min(3, c.low)} of 3 written`, c.low >= 3],
    ['see', 'sparkle', 'Generate your font', 'Build and preview it', (SEEN || !!S.editingId) && isReady()], ['save', 'save', 'Save it', 'Name it, keep it', !!S.editingId], ['dl', 'download', 'Download .otf', 'Install anywhere', dl && !!S.editingId],
  ];
  const done = st.filter(x => x[4]).length, now = st.findIndex(x => !x[4]);
  $('#stepsCard').innerHTML = `<div class="top"><b>${done === st.length ? 'Your font is done' : 'Make your font'}</b><span>${done}/${st.length}</span></div><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${st.length}" aria-valuenow="${done}" aria-label="Progress"><i style="width:${done / st.length * 100}%"></i></div>
    <ol>${st.map(([k, ic, t, sub, d], i) => `<li class="${d ? 'done' : ''} ${i === now ? 'now' : ''}"><button data-step="${k}" ${d || (i !== now) ? 'disabled' : ''}><span class="ck">${icon(d ? 'check' : ic, 13)}</span><span class="tx">${t}${i === now ? `<small>${sub}</small>` : ''}</span><span class="go2">${icon('arrow', 14)}</span></button></li>`).join('')}</ol>`;
}
$('#stepsCard').addEventListener('click', e => {
  const b = e.target.closest('[data-step]'); if (!b) return; const k = b.dataset.step;
  if (k === 'up' || k === 'low') enterWrite(S.rows[k].find(c => !hasInk(c)) || S.rows[k][0]);
  if (k === 'see') $('#goBtn').click(); if (k === 'save') openSave(); if (k === 'dl') downloadOTF(S.editingId || 'draft', null);
});
const SHEET = [...'HOAnoa', ...'BCDEFGIJKLMNPQRSTUVWXYZ', ...'bcdefghijklmpqrstuvwxyz', ...'0123456789'].slice(0, 63);
$('#qaSheet').addEventListener('click', async () => {
  const b = $('#qaSheet'); b.disabled = true;
  try {
    if (!window.jspdf) await loadScript('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js');
    const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }), L = [226, 229, 236];
    pdf.setTextColor(...L); pdf.setDrawColor(...L); pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9); pdf.text('FFFonts letter sheet. Fill the boxes in order with the same pen (stop anywhere), then take a straight photo in good light.', 17.5, 11);
    const cols = 7, bw = 25, bh = 30, x0 = 17.5, y0 = 16;
    SHEET.forEach((ch, i) => { const x = x0 + (i % cols) * bw, y = y0 + Math.floor(i / cols) * bh; pdf.setLineWidth(.2); pdf.rect(x, y, bw, bh); pdf.setLineDashPattern([.8, .8], 0); pdf.line(x + 2, y + bh * .74, x + bw - 2, y + bh * .74); pdf.setLineDashPattern([], 0); pdf.setFontSize(7); pdf.text(ch, x + 1.5, y + 3.6); });
    await saveFile('FFFonts-letter-sheet.pdf', pdf.output('arraybuffer'), 'pdf');
  } catch (x) { console.error(x); toast('The sheet could not be made. Try again.'); }
  finally { b.disabled = false; }
});
$('#phSheet').addEventListener('click', () => { $('#phSeq').value = SHEET.slice(0, PH.boxes.length).join(''); $('#phSeq').dispatchEvent(new Event('input')); });
$('#photoBtn').addEventListener('click', () => $('#photoIn').click());
const svgPat = (w, h, body) => `url(data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>${body}</svg>`).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29')})`;
const DOTS = (c, s = 12, r = 1.3) => svgPat(s, s, `<circle cx='${s / 2}' cy='${s / 2}' r='${r}' fill='${c}'/>`);
const PAT = {
  'morning-crayon': `${DOTS('rgba(20,20,20,.16)')} 0 0/12px 12px,#c6e878`,
  'rogue-loop': `${DOTS('rgba(255,63,164,.32)')} 0 0/12px 12px,#121110`,
  'market-marker': `${DOTS('rgba(29,59,18,.14)')} 0 0/12px 12px,#efebe1`,
  draft: `${DOTS('rgba(255,90,31,.35)')} 0 0/12px 12px,#141414`,
};
const INK = { draft: '#ff5a1f', 'rogue-loop': '#ff3fa4', 'market-marker': '#1d3b12', 'morning-crayon': '#141414' };
const patOf = (id, color) => PAT[id] || `${DOTS('rgba(0,0,0,.13)', 10, 1.1)} 0 0/10px 10px,${color || '#e7f7d2'}`;
function glTile(e, color) { return `<span class="gl" style="background:${patOf(e.id, color)};color:${INK[e.id] || 'var(--ink)'};font-family:${famCSS(e)}">Aa</span>`; }
function renderList() {
  const it = (id, e, color, sub, det) => `<button class="item" data-f="${esc(id)}" aria-current="${CUR === id && $('#stage').dataset.mode === 'preview'}">${glTile(e, color)}<span class="nm"><b>${esc(entryName(e))}</b><i>${esc(sub)}</i></span><span class="go" data-det="${esc(id)}" role="button" tabindex="0" aria-label="Open details page for ${esc(entryName(e))}" title="Details page">${icon('upright', 14)}</span><span class="more" data-more="${esc(id)}" role="button" tabindex="0" aria-haspopup="menu" aria-label="Actions for ${esc(entryName(e))}">${icon('dots', 17)}</span></button>`;
  let h = draft.family && isReady() ? `<div class="lh">Your font</div>` + it('draft', draft, '', `${draft.res ? draft.res.info.fromSamples : 0} letters from your hand`, false) : '';
  const W = $('#stage') && $('#stage').dataset.mode === 'write';
  h += `<div class="lh">Ready-made <span>${PRESETS.length}</span></div>` + (W ? `<div class="lcovs">${PRESETS.map(p => { const C = COVER[p.id], e = FONTS.get(p.id) || p; return `<button class="lcov" data-cov="${p.id}" aria-label="Open ${esc(p.name)}"><div class="cov${C.ed ? ' ed' : ''}" style="background:${C.bg};color:${C.ink}">${C.html(famCSS(e))}</div></button>`; }).join('')}</div>` : '') + (W ? '' : PRESETS.map(p => it(p.id, FONTS.get(p.id) || p, p.color, p.id === 'rogue-loop' ? 'Raw · swash brush' : p.st.base === 'script' ? 'Latin · thin pen' : p.st.pen > 95 ? 'Print · fat marker' : 'Print · crayon', true)).join(''));
  if (MINE.length) h += `<div class="lh">Saved <span>${MINE.length}</span></div>` + MINE.slice().sort((a, b) => (b.updated || 0) - (a.updated || 0)).map(r => it(r.id, { ...r, ...(FONTS.get(r.id) || {}) }, r.color, `by ${r.designer || '-'} · ${fdate(r.updated || r.created || Date.now())}`, true)).join('');
  const list = $('#fontList');
  if (list._markup === h) return;
  list._markup = h;
  const focused = list.contains(document.activeElement) ? document.activeElement : null;
  list.innerHTML = h;
  if (focused) {
    for (const key of ['data-f', 'data-det', 'data-more', 'data-cov']) {
      if (focused.hasAttribute(key)) list.querySelector('[' + key + '="' + CSS.escape(focused.getAttribute(key)) + '"]')?.focus({ preventScroll: true });
    }
  }
  if (h.includes('lcov')) fitCovers();
}
$('#fontList').addEventListener('click', e => { const lc = e.target.closest('[data-cov]'); if (lc) { MORPH = { el: lc.querySelector('.cov'), id: lc.dataset.cov }; openDetail(lc.dataset.cov); return; } const dd = e.target.closest('[data-det]'); if (dd) { e.stopPropagation(); openDetail(dd.dataset.det); return; } const d = e.target.closest('[data-more]'); if (d) { e.stopPropagation(); openCtx(d.dataset.more, d); return; } const b = e.target.closest('[data-f]'); if (b) select(b.dataset.f); });
async function warmMine() { for (const r of MINE) { const e = await openMine(r.id); if (!e) continue; if (!e.family && !e._fullP) { try { await buildEntry(e, false); } catch { continue; } } renderList(); await sleep(20); } }
const SWATCH = { 'morning-crayon': ['#b4e86f', '#1d3b12', '#141414', '#ffffff'], 'rogue-loop': ['#121110', '#ff3fa4', '#efe9dc', '#ffffff'], 'market-marker': ['#141414', '#8b8b8b', '#dcdcdc', '#b4e86f'] };
const CHIPS = { draft: ['Yours', 'Live preview'], 'morning-crayon': ['Print', 'Crayon'], 'rogue-loop': ['Raw', 'Swash'], 'market-marker': ['Print', 'Bold marker'] };
let fanFirst = true;
const GRAIN = (light, op = .5, f = .85) => svgPat(180, 180, `<filter id='g'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${light ? 1 : 0} 0 0 0 0 ${light ? 1 : 0} 0 0 0 0 ${light ? 1 : 0} 0 0 0 ${op} 0'/></filter><rect width='180' height='180' filter='url(#g)'/>`);
const DAPPLE = svgPat(300, 200, [[40, 40, 34, 14, -20], [92, 70, 26, 9, -24], [20, 120, 30, 10, -18], [230, 46, 40, 12, -22], [262, 104, 22, 8, -16], [180, 160, 34, 11, -26], [70, 178, 24, 8, -20], [280, 170, 30, 9, -24], [140, 22, 18, 6, -18]].map(([x, y, rx, ry, r], k) => `<ellipse cx='${x}' cy='${y}' rx='${rx}' ry='${ry}' transform='rotate(${r} ${x} ${y})' fill='rgba(236,226,190,${(.06 + (k % 3) * .03).toFixed(2)})'/>`).join('') + Array.from({ length: 22 }, (_, k) => { const x = (k * 53) % 300, y = (k * 37) % 200; return `<path d='M${x} ${y}l14 -7' stroke='rgba(236,226,190,.07)' stroke-width='3' stroke-linecap='round'/>`; }).join(''));
const ASTER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7" stroke="currentColor" stroke-width="3.2" stroke-linecap="square" fill="none"/><rect x="9" y="9" width="6" height="6" fill="currentColor"/></svg>';
const COVER = {
  'market-marker': { bg: `${GRAIN(true, .1)} 0 0/180px 180px,#1d3b12`, ink: '#efe9dc', ed: 1, html: (f) => `<span class="c tl">FF—03</span><span class="c tr">Print / Marker</span><i class="hr"></i>
    <div class="mid"><b class="nm" style="font-family:${f};font-size:15cqw;color:#f1d54a">MARKET<br>MARKER</b></div>
    <span class="c bl">355 glyphs · 6 weights</span><span class="c br sm" style="font-family:${f};color:#f1d54a">Aa</span>` },
  'morning-crayon': { bg: `${GRAIN(true, .1)} 0 0/180px 180px,#c6e878`, ink: '#141414', ed: 1, html: (f) => `<span class="c tl">FF—01</span><span class="c tr">Print / Crayon</span><i class="hr"></i>
    <div class="mid"><b class="nm" style="font-family:${f};font-size:17.5cqw;color:#141414">morning<br>crayon</b></div>
    <span class="c bl">355 glyphs · 6 weights</span><span class="c br sm" style="font-family:${f};color:#141414">Aa</span>` },
  'rogue-loop': { bg: `${GRAIN(true, .1)} 0 0/180px 180px,#121110`, ink: '#efe9dc', ed: 1, html: (f) => `<span class="c tl">FF—02</span><span class="c tr">Raw / Swash</span><i class="hr"></i>
    <div class="mid"><b class="nm" style="font-family:${f};font-size:19cqw;color:#ff3fa4;line-height:.9">Rogue<br>Loop</b></div>
    <span class="c bl">355 glyphs · 6 weights</span><span class="c br sm" style="font-family:${f};color:#ff3fa4">Aa</span>` },
  draft: { bg: `${GRAIN(true, .14)} 0 0/180px 180px,#141414`, ink: '#b4e86f', html: (f) => `<span class="c tl">Your font</span><span class="c tr live"><i></i>Live preview</span><span class="c bl">Written by you</span><span class="c br">${draft.res ? draft.res.info.fromSamples + ' letters' : ''}</span><div class="mid"><b class="nm" style="font-family:${f};font-size:20cqw">Your hand</b><i class="sub" style="font-family:${f};font-size:6cqw">hello, this is me</i></div>` },
};
let fitFrame;
function fitCovers() {
  if (fitFrame) return;
  fitFrame = requestAnimationFrame(() => {
    fitFrame = 0;
    const sizes = $$('#fan .cov .nm, #fan .cov .sub, .lcov .cov .nm, .lcov .cov .sub').map(el => {
      const box = el.closest('.fcard, .lcov').clientWidth * (el.classList.contains('nm') ? .86 : .8);
      const width = el.scrollWidth;
      return [el, width > box ? 'scale(' + (box / width).toFixed(3) + ')' : ''];
    });
    for (const [el, transform] of sizes) el.style.transform = transform;
  });
}
addEventListener('resize', () => fitCovers());
const BLURB = { draft: 'Built live from the letters you wrote. Keep writing to refine it.', 'morning-crayon': 'Wobbly print with a waxy edge. Kids’ tees, posters, invites.', 'rogue-loop': 'Raw back-leaning brush with oversized tails. Posters, zines, sleeves.', 'market-marker': 'Fat felt-tip capitals. Headlines, signs and price tags.' };
function renderFan() {
  const cards = [];
  for (const p of PRESETS) cards.push({ id: p.id, e: FONTS.get(p.id) || p, nm: p.name });
  const fan = $('#fan'), key = cards.map(c => c.e.family || '').join('|');
  if (fan._key === key) return;
  fan._key = key;
  const focused = document.activeElement.closest('#fan [data-f]')?.dataset.f;
  fan.classList.toggle('anim', fanFirst);
  fan.innerHTML = cards.slice(0, 4).map((c, n) => { const C = COVER[c.id]; return `<button class="fcard" style="--i:${n}" data-f="${c.id}" aria-label="Preview ${esc(c.nm)}, ${CHIPS[c.id].join(', ')}"><div class="cov${C.ed ? ' ed' : ''}" style="background:${C.bg};color:${C.ink}">${C.html(famCSS(c.e))}</div><div class="inf"><div><div class="in"><b>${esc(c.id === 'draft' ? entryName(draft) : c.nm)}${icon('upright', 12)}</b><span>${CHIPS[c.id].join(' · ')}${c.e.res ? ' · ' + num(c.e.res.info.glyphCount) + ' glyphs' : ''}</span><p>${BLURB[c.id]}</p></div></div></div></button>`; }).join('');
  if (focused) fan.querySelector('[data-f="' + focused + '"]')?.focus({ preventScroll: true });
  fitCovers();
  if (fanFirst && cards.some(c => c.e.family)) { fanFirst = false; setTimeout(() => fan.classList.remove('anim'), 1600); }
}
$('#fan').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; MORPH = { el: b.querySelector('.cov'), id: b.dataset.f }; openDetail(b.dataset.f); });
let SIZE = 64;
let lastFam = '';
function renderPreview() {
  const e = curEntry(), isD = CUR === 'draft', pv = $('#pvText');
  pv.style.fontFamily = famCSS(e);
  if (e.family && e.family !== lastFam && !(isD && lastFam.includes('draft'))) { pv.classList.remove('swap'); void pv.offsetWidth; pv.classList.add('swap'); }
  lastFam = e.family || '';
  $('#tbName').textContent = entryName(e);
  const t = $('#tbTile'); t.style.background = patOf(e.id, e.color); t.style.color = INK[e.id] || 'var(--ink)'; t.style.fontFamily = famCSS(e);
  livePreview();
  $('#pvNote').textContent = isD ? 'Edit this text to test your font. Choose Write to refine your letters.' : 'Click the text to edit it.';
}
function setSize(v) { SIZE = Math.max(20, Math.min(160, v)); $('#pvText').style.setProperty('--pvs', SIZE + 'px'); $('#szVal').textContent = SIZE + ' px'; $('#szDown').disabled = SIZE === 20; $('#szUp').disabled = SIZE === 160; }
$('#szDown').addEventListener('click', () => setSize(SIZE - 8)); $('#szUp').addEventListener('click', () => setSize(SIZE + 8));
$('#tbCalt').addEventListener('click', e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); $('#pvText').style.fontFeatureSettings = on ? '"calt" 1' : '"calt" 0'; });
$('#tbKern').addEventListener('click', e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); $('#pvText').style.fontKerning = on ? 'normal' : 'none'; });
$('#tbDetail').addEventListener('click', () => openDetail(CUR));
$('#rDet').addEventListener('click', () => openDetail(CUR));
$('#homeBtn').addEventListener('click', () => { setMode('home'); renderList(); });

const TUNE = [
  { k: 'pen', ic: 'weight', h: 'How thick the lines are', label: 'Stroke weight', min: 14, max: 180, step: 1, f: v => Math.round(v) + ' u' },
  { k: 'slant', ic: 'italic', h: 'How much every letter leans', label: 'Slant', min: -0.3, max: 0.55, step: 0.01, f: v => Math.round(Math.atan(v) * 180 / Math.PI) + '°' },
  { k: 'width', ic: 'width', h: 'Narrow or wide letters', label: 'Letter width', min: 0.65, max: 1.6, step: 0.01, f: v => Math.round(v * 100) + '%' },
  { k: 'spacing', ic: 'spacing', h: 'Room between letters', label: 'Spacing', min: 0.6, max: 1.6, step: 0.01, f: v => Math.round(v * 100) + '%' },
  { k: 'wobble', ic: 'wobble', h: 'Hand-made jitter in the lines', label: 'Wobble', min: 0, max: 1, step: 0.01, f: v => Math.round(v * 100) + '%' },
  { k: 'texture', ic: 'brush', h: 'Rough, crayon-like edges', label: 'Edge texture', min: 0, max: 1, step: 0.01, f: v => Math.round(v * 100) + '%' },
];

/* parameter control: value on the left, a tick ruler with a playhead, reset on the right */
const NTICK = 31;
function tuneCtl(t, v, id, vid, def, hint) {
  const ticks = Array.from({ length: NTICK }, (_, i) => `<i class="${i % 5 === 0 ? 'mj' : ''}"></i>`).join('');
  return `<div class="tune"><label class="tlb" for="${id}">${icon(t.ic, 15)}<span>${t.label}</span>${hint ? `<small>${t.h}</small>` : ''}</label>
    <div class="tk"><b class="tv" id="${vid}">${t.f(v)}</b><div class="tt"><span class="ticks">${ticks}</span><em class="ph"></em><input type="range" id="${id}" data-k="${t.k}" min="${t.min}" max="${t.max}" step="${t.step}" value="${v}" aria-label="${t.label}"></div><button type="button" class="trs" data-def="${def}" aria-label="Reset ${t.label}" title="Reset">${icon('undo', 15)}</button></div></div>`;
}
function paintTune(root) {
  $$('.tk', root).forEach(tk => { const inp = tk.querySelector('input'), f = (inp.value - inp.min) / (inp.max - inp.min), n = Math.round(f * (NTICK - 1));
    tk.style.setProperty('--p', f); tk.querySelectorAll('.ticks i').forEach((x, i) => x.classList.toggle('on', i <= n));
    const r = tk.querySelector('.trs'); r.disabled = Math.abs(+inp.value - +r.dataset.def) < +inp.step / 2; });
}
document.addEventListener('input', e => { const tk = e.target.closest && e.target.closest('.tk'); if (tk) paintTune(tk.parentElement); });
document.addEventListener('click', e => { const r = e.target.closest && e.target.closest('.tk .trs'); if (!r) return; const inp = r.parentElement.querySelector('input'); inp.value = r.dataset.def; inp.dispatchEvent(new Event('input', { bubbles: true })); });
const tuneDef = (e, k) => { const d = e.st && e.st.detected; return d && d[k] != null ? d[k] : k === 'width' || k === 'spacing' ? 1 : k === 'texture' ? (e.st.texture && !S.over.texture ? e.st.texture : 0) : (e.st[k] ?? 0); };
let RTAB = 'style';
function renderGuide() {
  const c = counts(), ready = isReady();
  const firstThree = row => [...row.filter(hasInk), ...row.filter(ch => !hasInk(ch))].slice(0, 3);
  const lets = [...firstThree(S.rows.up), ...firstThree(S.rows.low)];
  const next = lets.find(ch => !hasInk(ch));
  const g = (ic, t, s) => `<div><i>${icon(ic, 14)}</i><span>${t}<small>${s}</small></span></div>`;
  $('#rGuide').innerHTML = `<div class="gd">
    <div><h3>${ready ? (SEEN_SAFE() ? 'Your font is ready' : 'Ready to generate') : c.up + c.low ? 'Nice, keep going' : 'Start with six letters'}</h3>
    <p class="pdesc">${ready ? 'Preview your handwriting. Download the full character set as an .otf file.' : 'Press Write your font and draw 3 capitals and 3 lowercase letters, one at a time. FFFonts builds the rest from your strokes.'}</p></div>
    <div class="lets" aria-label="Letters written">${lets.map(ch => `<span class="${hasInk(ch) ? 'on' : ch === next ? 'nx' : ''}">${hasInk(ch) ? icon('check', 14) : esc(ch)}</span>`).join('')}</div>
    ${ready ? `<button class="pill acc" id="gdGo">${icon('sparkle', 14)}${SEEN_SAFE() ? 'Open your font' : 'Generate font'}</button>` : ''}
    <div><div class="sh" style="margin-bottom:10px">What you get</div><div class="gl">
      ${g('grid', 'A full character set', '355 glyphs with accents for 25 languages')}
      ${g('kern', 'Spacing and kerning', 'Measured from your letter shapes')}
      ${g('shuffle', 'Natural variation', '3 versions of each lowercase letter')}
      ${g('weight', 'Six weights', 'Thin to Black, one .otf each or a zip')}</div></div>
    <div class="tips"><b>Tips</b><p>Use the same pen for every letter.</p><p>Sit each letter on the line.</p><p>Letters on paper? Use a photo from the tray.</p></div>
    <p class="pdesc">Or pick a ready-made font above to try it first.</p>
  </div>`;
  const go = $('#gdGo'); if (go) go.onclick = () => $('#goBtn').click();
}
function renderRight() {
  const guide = $('#stage').dataset.mode !== 'preview'; $('#rightP').classList.toggle('rguide', guide); $('#rightP').setAttribute('aria-label', guide ? 'Getting started' : 'Style');
  $('#rBarT').textContent = guide ? ($('#stage').dataset.mode === 'write' ? 'Editor' : 'Getting started') : 'Font'; setTimeout(renderRail);
  if (guide) { renderGuide(); return; }
  const e = curEntry(); if (RTAB === 'w') setTimeout(renderWeights);
  const editable = CUR === 'draft' && !!draft.st, st = editable ? draft.st : (e.st || {});
  $('#rTitle').textContent = entryName(e);
  const rt = $('#rTile'); rt.style.background = patOf(e.id, e.color); rt.style.color = INK[e.id] || 'var(--ink)'; rt.style.fontFamily = famCSS(e);
  $('#rKind').innerHTML = CUR === 'draft' ? (draft.family ? '<i class="live"></i>Your font · live' : 'Your font · not started') : e.kind === 'mine' ? 'Saved font' : 'Ready-made font';
  $('#saveBtn').hidden = CUR !== 'draft'; $('#saveBtn').innerHTML = icon('save', 15) + (S.editingId ? 'Update' : 'Save'); $('#saveBtn').disabled = !draft.family || !isReady();
  $('#exportBtn').disabled = !e.family; $('#rDet').disabled = !e.family;
  paintBase(); $('#altsBtn').setAttribute('aria-checked', S.alts);
  $('#tuneNote').textContent = 'measured from your letters';
  for (const id of ['#baseSec', '#tuneHead', '#altsWrap', '#resetTune']) $(id).hidden = !editable;
  $('#tgrid').innerHTML = !editable ? `<div class="locked">${icon('lock', 16)}<span>${CUR !== 'draft' ? `${esc(entryName(e))} has a fixed style. Pick "Your font" to tune your own.` : 'Style controls appear once you write 3 capitals and 3 lowercase letters.'}</span></div>` :
    TUNE.map(t => { const v = st[t.k] ?? (t.k === 'width' || t.k === 'spacing' ? 1 : 0); return tuneCtl(t, v, 'tu-' + t.k, 'tv-' + t.k, tuneDef(e, t.k), true); }).join('');
  if (editable) paintTune($('#tgrid'));
  for (const id of ['#altsBtn', '#resetTune']) $(id).disabled = CUR !== 'draft'; $$('#baseSec [data-base]').forEach(b => b.disabled = CUR !== 'draft');
  const i = e.res && e.res.info, preset = PRESETS.find(p => p.id === e.id);
  const stat = (ic, v, l) => `<div class="stat">${icon(ic, 16)}<b>${v}</b><span>${l}</span></div>`;
  $('#rInfo').innerHTML = i ? `${preset ? `<div class="sec"><p class="pdesc">${esc(preset.desc)}</p></div>` : ''}<div class="sec"><div class="stats">${stat('grid', num(i.glyphCount), CUR === 'draft' && !draft.full ? 'glyphs in preview' : 'glyphs')}${stat('kern', num(i.kernPairs), 'kerning pairs')}${stat('shuffle', i.alternates, 'alternates')}${stat('globe', '25', 'languages')}</div></div>
    ${i.fromSamples ? `<div class="sec"><div class="sh">Written by hand <span>${i.fromSamples} letters</span></div><div class="handchips">${[...i.sampleChars].map(c => `<span>${esc(c)}</span>`).join('')}</div></div>` : ''}
    ${i.hand ? `<div class="sec"><div class="sh">How you write <span>used for every other letter</span></div><div class="htraits">${[['Vertical lines', i.hand.bowV ? `bowed ${i.hand.bowV > 0 ? 'right' : 'left'} ${Math.round(Math.abs(i.hand.bowV) * 100)}%` : 'straight'], ['Horizontal lines', i.hand.tilt ? `${i.hand.tilt > 0 ? 'rising' : 'falling'} ${Math.abs(i.hand.tilt)}°` : 'level'], ['Curves', i.hand.corner > .5 ? 'angular, with corners' : i.hand.corner < .2 ? 'very smooth' : 'smooth'], ['Loops', i.hand.gap > .02 ? 'left slightly open' : 'closed'], ['Line jitter', i.hand.jitter > .006 ? 'shaky' : i.hand.jitter > .002 ? 'a little' : 'steady']].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div></div>` : ''}
    ${i.derivedChars ? `<div class="sec"><div class="sh">Rebuilt from your strokes <span>${i.derivedChars.length} letters</span></div><p class="pdesc" style="margin-bottom:8px">Cut and reassembled from your own stems, bowls and arches, so they share your anatomy.</p><div class="handchips">${[...i.derivedChars].map(c => `<span>${esc(c)}</span>`).join('')}</div></div>` : ''}
    <div class="sec"><div class="stack">${CUR === 'draft' ? `<button class="pill acc" data-act="det">${icon('upright', 15)}Open details page</button><button class="pill" data-act="save">${icon('save', 15)}${S.editingId ? 'Update saved font' : 'Save font'}</button>` : `<button class="pill acc" data-act="det">${icon('upright', 15)}Open details</button><button class="pill" data-act="pdf">${icon('book', 15)}PDF guide</button>`}<button class="pill" data-act="otf">${icon('download', 15)}Download .otf</button></div>${CUR === 'draft' ? `<p class="muted" style="font-size:11.5px">The preview holds the basic set. Saving or exporting builds the full font with accents.</p>` : ''}</div>` : `<div class="sec"><div class="locked">Preparing font…</div></div>`;
}
$('#rInfo').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act; if (a === 'save') openSave(); if (a === 'det') openDetail(CUR); if (a === 'pdf') makePDF(curEntry(), b); if (a === 'otf') downloadOTF(CUR, b); });
function setRTab(t) { RTAB = t; $('#rtStyle').setAttribute('aria-selected', t === 'style'); $('#rtW').setAttribute('aria-selected', t === 'w'); $('#rtInfo').setAttribute('aria-selected', t === 'info'); $('#rStyle').hidden = t !== 'style'; $('#rW').hidden = t !== 'w'; $('#rInfo').hidden = t !== 'info'; if (t === 'w') renderWeights(); }
$('#rtStyle').addEventListener('click', () => setRTab('style')); $('#rtW').addEventListener('click', () => setRTab('w')); $('#rtInfo').addEventListener('click', () => setRTab('info'));
$('#saveBtn').addEventListener('click', openSave);
$('#exportBtn').addEventListener('click', e => downloadOTF(CUR, e.currentTarget));
let SLIDING = false;
function livePreview() {
  const pv = $('#pvText'); if (!pv) return;
  const B = draft.bst, on = CUR === 'draft' && B && draft.st;
  if (!on) { pv.style.transform = pv.style.letterSpacing = pv.style.webkitTextStroke = ''; return; }
  const v = k => S.over[k] ?? B[k], ds = (v('slant') || 0) - (B.slant || 0), dw = (v('width') || 1) / (B.width || 1), dsp = (v('spacing') || 1) - (B.spacing || 1), dp = (v('pen') || B.pen) - B.pen;
  pv.style.transform = Math.abs(ds) > .001 || Math.abs(dw - 1) > .001 ? `skewX(${(-Math.atan(ds) * 180 / Math.PI).toFixed(2)}deg) scaleX(${dw.toFixed(3)})` : '';
  pv.style.letterSpacing = Math.abs(dsp) > .001 ? (dsp * .35).toFixed(3) + 'em' : '';
  pv.style.webkitTextStroke = Math.abs(dp) > .5 ? `${(Math.abs(dp) / 1000).toFixed(3)}em ${dp > 0 ? 'currentColor' : 'var(--frame)'}` : '';
}
$('#tgrid').addEventListener('pointerdown', e => { if (e.target.matches('input[type=range]')) SLIDING = true; });
function endSlide() { if (SLIDING) { SLIDING = false; scheduleRebuild(60); } }
addEventListener('pointerup', endSlide);
addEventListener('pointercancel', endSlide);
addEventListener('blur', endSlide);
$('#tgrid').addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; S.over[k] = +e.target.value; $('#tv-' + k).textContent = TUNE.find(x => x.k === k).f(+e.target.value); livePreview(); saveDraftSoon(); scheduleRebuild(SLIDING ? 450 : 180); });
function paintBase() { $$('.bsel [data-base]').forEach(b => b.setAttribute('aria-selected', b.dataset.base === S.base)); }
$$('.bsel').forEach(g => g.addEventListener('click', ev => { const b = ev.target.closest('[data-base]'); if (!b || b.disabled || S.base === b.dataset.base) return; S.base = b.dataset.base; paintBase(); changed(); renderRight(); }));
$('#altsBtn').addEventListener('click', () => { S.alts = !S.alts; changed(); renderRight(); });
$('#resetTune').addEventListener('click', () => { S.over = {}; changed(); });
/* mobile panels */
const isNarrow = () => matchMedia('(max-width:1000px)').matches;
function openPanel(side) {
  if (side === 'right' && isNarrow()) {
    const guide = $('#rightP').classList.contains('rguide');
    $(guide ? '#rightP .rbar' : '#rightP .rhead').append($('#closeR'));
  }
 $('#frame').dataset.open = side; $('#closeL').hidden = $('#closeR').hidden = !isNarrow(); }
function closePanels() { delete $('#frame').dataset.open; }
document.addEventListener('pointerdown', event => {
  if (isNarrow() && $('#frame').dataset.open && !event.target.closest('.panel, .ovl, .menu, .qg, #penFly')) closePanels();
}, true);
addEventListener('resize', () => { if (!isNarrow()) { closePanels(); $('#closeL').hidden = $('#closeR').hidden = true; } });
$('#openL').addEventListener('click', () => openPanel('left')); $('#openR').addEventListener('click', () => openPanel('right'));
$('#closeL').addEventListener('click', closePanels); $('#closeR').addEventListener('click', closePanels);

function styleFor(smp, base, over, alts, meta) {
  const semi = base === 'semi', st = { ...TK.analyze(smp, semi ? 'script' : base) };
  if (semi) st.join = 'semi';
  if (st.base === 'script') st.slant = Math.max(st.slant || 0, semi ? 0.1 : 0.24); // joined hands lean forward, the way they're taught
  for (const k of Object.keys(over || {})) if (over[k] != null && TUNE.some(t => t.k === k)) st[k] = over[k];
  st.alts = alts !== false; st.seed = 'tulisku';
  st.nib = meta.nib && meta.nib !== 'round' ? meta.nib : undefined;
  st.ink = meta.ink && meta.ink !== 'smooth' ? meta.ink : undefined; st.nib = meta.nib && meta.nib !== 'round' ? meta.nib : undefined;
  const inkTex = { grain: .1, rough: .2, dry: .2, blot: .05, chalk: .25, ball: .04 }[meta.ink]; if (inkTex && !(over && over.texture != null)) st.texture = Math.max(st.texture || 0, inkTex);
  st.family = meta.name || 'My Font'; st.designer = meta.designer || 'FFFonts'; st.description = meta.desc || '';
  return st;
}
let rbT, draftJob, dirty = false;
function scheduleRebuild(d = 380) {
  dirty = true; clearTimeout(rbT);
  rbT = setTimeout(flushDraft, d);
}
async function flushDraft() {
  clearTimeout(rbT);
  while (dirty || draftJob) {
    if (!draftJob) {
      dirty = false;
      draftJob = rebuildDraft().finally(() => { draftJob = null; });
    }
    await draftJob;
  }
  return isReady() && !!draft.family && !!draft.st;
}
async function rebuildDraft() {
  if (!isReady()) { draft.family = null; draft.st = null; draft.res = null; if (CUR === 'draft') { CUR = PRESETS[0].id; if ($('#stage').dataset.mode === 'preview') setMode('home'); } renderList(); return; }
  const wasReady = !!draft.family;
  try {
    const smp = engineSamples(), rec = MINE.find(f => f.id === S.editingId) || {};
    draft.samples = smp; draft.st = styleFor(smp, S.base, S.over, S.alts, { name: S.dname || rec.name || 'My Font', designer: rec.designer, desc: rec.desc, nib: S.nib, ink: S.ink });
    draft.full = false;
    await buildEntry(draft, false); draft.bst = { ...draft.st };
    if (!wasReady && !generating && !dirty && !SEEN && $('#stage').dataset.mode === 'write') toast('Your preview is ready. Select Generate font.');
  } catch (err) { draft.family = null; draft.st = null; console.error(err); toast('One of the letters could not be read. Try rewriting the last one.'); }
  if (dirty) return;
  if (SLIDING || document.activeElement?.matches('#tgrid input')) renderPreview();
  else { renderPreview(); renderList(); renderRight(); renderSteps(); }
}

/* ================= downloads ================= */
let DLP = null; const dlCap = () => DLP || (DLP = capUse('downloads'));
async function saveFile(name, data, ext) {
  const dl = await dlCap();
  if (dl) { try { await dl.save({ filename: name, data }); toast('Saved: ' + name); return true; } catch (e) { if (e && e.code === 'declined') return false; if (e && e.code === 'rate_limited') { toast('One moment, the previous download is still waiting for confirmation.'); return false; } toast('Downloads are not available in this view. Open the page in a desktop browser.'); } return false; }
  const url = URL.createObjectURL(new Blob([data], { type: ext === 'pdf' ? 'application/pdf' : ext === 'zip' ? 'application/zip' : 'font/otf' }));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
}
const fileBase = n => (String(n || 'MyFont').normalize('NFD').replace(/[^A-Za-z0-9 _-]/g, '').trim().replace(/\s+/g, '-') || 'MyFont');
function markDownloaded(e) {
  const id = e === draft ? S.editingId : e.id;
  if (id) lsSet('fffonts.dl.' + id, true);
  renderSteps();
}
async function downloadOTF(id, btn) {
  const e = id === 'draft' ? draft : (FONTS.get(id) || await openMine(id));
  if (!e) return; const old = btn ? btn.innerHTML : ''; if (btn) { btn.disabled = true; btn.textContent = 'Building…'; }
  try { await ensureFull(e); const ok = await saveFile(fileBase(e.st.family) + '-Regular.otf', e.otf.slice(0), 'otf'); if (ok !== false && (id === 'draft' || e.kind === 'mine')) { markDownloaded(e); } }
  catch { toast('Font export failed. Check your letters and try again.'); }
  finally { if (btn) { btn.disabled = false; btn.innerHTML = old; } }
}

/* ================= storage ================= */
let MINE = [];
const store = {
  db: null, uid: null,
  async init() { try { const [db, user] = await Promise.all([capUse('db'), capUse('user')]); if (db && user) { const id = await withTimeout(user.id(), 6000); if (id) { this.db = db; this.uid = id; } } } catch { } },
  col() { return this.db.collection('data/users/' + this.uid); },
  async list() {
    if (this.db) { try { const s = await withTimeout(this.col().get(), 10000); if (s) return s.docs.filter(d => d.exists).map(d => ({ ...d.data() })).filter(r => r && r.id); } catch { } }
    return lsGet('tulisku.fonts.v1') || [];
  },
  async save(rec) {
    if (this.db) { try { await this.col().doc(rec.id).set(rec); return 'db'; } catch (e) { if (e && e.code === 'quota_exceeded') toast('Storage is full. Delete an old font first.'); } }
    const a = (lsGet('tulisku.fonts.v1') || []).filter(r => r.id !== rec.id); a.push(rec); return lsSet('tulisku.fonts.v1', a) ? 'local' : null;
  },
  async del(id) { if (this.db) { try { await this.col().doc(id).delete(); } catch { } } lsSet('tulisku.fonts.v1', (lsGet('tulisku.fonts.v1') || []).filter(r => r.id !== id)); },
};
async function openMine(id) {
  if (FONTS.has(id)) return FONTS.get(id);
  const rec = MINE.find(r => r.id === id); if (!rec) return null;
  const samples = await deserSamples(rec.samples);
  if (FONTS.has(id)) return FONTS.get(id);
  const smp = engineSamples(samples);
  const e = { id, kind: 'mine', name: rec.name, designer: rec.designer, desc: rec.desc, created: rec.created, color: rec.color || PALETTE[[...id].reduce((s, c) => s + c.charCodeAt(0), 0) % PALETTE.length], rec, samples: smp, st: styleFor(smp, rec.base || 'print', rec.over, rec.alts, rec) };
  FONTS.set(id, e); return e;
}
async function editFont(id) {
  const rec = MINE.find(r => r.id === id); if (!rec) return;
  if (S.editingId !== id && Object.keys(S.samples).length && !confirm('Load ' + rec.name + ' and replace the current draft?')) return false;
  ACTIVE = null; S.dname = rec.name; SEEN = true;
  S.samples = await deserSamples(rec.samples); S.rows = { up: [], low: [], dig: [] };
  for (const ch of [...UP, ...LOW, ...DIG]) if (S.samples[ch]) S.rows[rowOf(ch)].push(ch);
  for (const c of ['H', 'O', 'A']) if (S.rows.up.length < 3 && !S.rows.up.includes(c)) S.rows.up.push(c);
  for (const c of ['n', 'o', 'a']) if (S.rows.low.length < 3 && !S.rows.low.includes(c)) S.rows.low.push(c);
  S.base = rec.base || 'print'; S.over = { ...(rec.over || {}) }; S.alts = rec.alts !== false; S.nib = rec.nib || 'round'; S.ink = rec.ink || 'smooth'; renderPens(); S.editingId = id; undo.length = 0; $('#undoBtn').disabled = true;
  draft.family = null; closeAll(); enterWrite(); changed(); return true;
}


/* ================= font actions (⋯ menu) ================= */
function openCtx(id, anchor) {
  const m = $('#ctx'), isD = id === 'draft', rec = MINE.find(r => r.id === id), mi = (act, ic, l, cls = '') => `<button role="menuitem" data-a="${act}" class="${cls}">${icon(ic, 17)}<span>${l}</span></button>`;
  m.innerHTML = mi('preview', 'eye', 'Preview') + mi('details', 'upright', 'Open details page') + mi('otf', 'download', 'Download .otf') + mi('weights', 'weight', 'Weights & zip') +
    (isD ? '<hr>' + mi('rename', 'edit', 'Rename') + mi('save', 'save', S.editingId ? 'Update saved font' : 'Save font') + mi('restart', 'trash', 'Start over', 'danger') :
      mi('share', 'link', rec ? 'Copy link for this browser' : 'Copy link') + (rec ? '<hr>' + mi('rename', 'edit', 'Rename') + mi('edit', 'pen', 'Edit letters') + mi('delete', 'trash', 'Delete', 'danger') : ''));
  m.dataset.id = id; $$('.menu').forEach(x => x.hidden = true); m.hidden = false;
  const r = anchor.getBoundingClientRect(), h = m.offsetHeight, w = m.offsetWidth;
  m.style.left = Math.min(innerWidth - w - 8, r.right - 8) + 'px'; m.style.top = Math.max(8, Math.min(innerHeight - h - 8, r.top - 6)) + 'px';
  m.querySelector('button').focus();
}
$('#ctx').addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b) return; e.stopPropagation(); const id = $('#ctx').dataset.id, a = b.dataset.a; $('#ctx').hidden = true;
  if (a === 'preview') select(id);
  if (a === 'details') openDetail(id);
  if (a === 'otf') downloadOTF(id, null);
  if (a === 'weights') { select(id); setRTab('w'); setTimeout(openRightPanel); }
  if (a === 'save') openSave();
  if (a === 'restart') { if (newFont() === false) return; if (CUR === 'draft') { CUR = PRESETS[0].id; setMode('home'); } renderAll(); }
  if (a === 'share') { const url = location.href.split('#')[0] + '#font-' + id; try { await navigator.clipboard.writeText(url); toast('Link copied.'); } catch { toast(url); } }
  if (a === 'rename') { const rec = id === 'draft' ? { name: entryName(draft) } : MINE.find(r => r.id === id); $('#rnName').value = rec.name; $('#rnOvl').hidden = false; $('#rnOvl').dataset.id = id; $('#rnName').select(); }
  if (a === 'edit') { if (await editFont(id)) toast('Edit your letters, then open the preview and choose Update.'); }
  if (a === 'delete') askDelete(id);
});
$('#ctx').addEventListener('keydown', e => { const items = $$('#ctx [data-a]'), i = items.indexOf(document.activeElement); if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); } if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); } });
$('#fontList').addEventListener('keydown', e => { const dd = e.target.closest('[data-det]'); if (dd && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); openDetail(dd.dataset.det); return; } const d = e.target.closest('[data-more]'); if (d && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); openCtx(d.dataset.more, d); } });
function openRightPanel() { if (isNarrow()) openPanel('right'); }
function askDelete(id) {
  const rec = MINE.find(r => r.id === id); if (!rec) return;
  $('#cfText').textContent = `${rec.name} will be removed from My fonts. Any .otf you already downloaded stays on your device.`; $('#cfOvl').hidden = false;
  $('#cfYes').onclick = async () => { $('#cfOvl').hidden = true; await store.del(id); MINE = MINE.filter(x => x.id !== id); const e = FONTS.get(id); if (e && e.face) document.fonts.delete(e.face); FONTS.delete(id); if (S.editingId === id) { S.editingId = null; saveDraftSoon(); } if (CUR === id) { CUR = PRESETS[0].id; setMode('home'); } renderAll(); updateCounts(); toast('Font deleted.'); if (!$('#detail').hidden) closeDetail(); };
}
$('#rnOvl').addEventListener('click', e => { if (e.target.id === 'rnOvl' || e.target.closest('[data-close]')) $('#rnOvl').hidden = true; });
$('#rnName').addEventListener('keydown', e => { if (e.key === 'Enter') $('#rnGo').click(); });
$('#rnGo').addEventListener('click', async () => {
  if ($('#rnOvl').dataset.id === 'draft') { const nmv = $('#rnName').value.trim(); if (!nmv) return; if (S.editingId) { $('#rnOvl').dataset.id = S.editingId; } else { S.dname = nmv; saveDraftSoon(); $('#rnOvl').hidden = true; renderAll(); scheduleRebuild(30); toast('Renamed.'); return; } }
  const id = $('#rnOvl').dataset.id, rec = MINE.find(r => r.id === id), name = $('#rnName').value.trim(); if (!rec || !name) return;
  const nr = { ...rec, name, updated: Date.now() }; if (!await store.save(nr)) { toast('Could not rename. Try again.'); return; }
  MINE = MINE.map(r => r.id === id ? nr : r);
  if (S.editingId === id) { S.dname = name; saveDraftSoon(); scheduleRebuild(); }
  const e = FONTS.get(id); if (e) { if (e.face) document.fonts.delete(e.face); FONTS.delete(id); }
  const ne = await openMine(id); await buildEntry(ne, false);
  $('#rnOvl').hidden = true; renderAll(); toast('Renamed.');
});

/* ================= weights ================= */
const WEIGHTS = [{ name: 'Thin', cls: 100, f: .4 }, { name: 'Regular', cls: 400, f: 1 }, { name: 'Medium', cls: 500, f: 1.35 }, { name: 'SemiBold', cls: 600, f: 1.65 }, { name: 'Bold', cls: 700, f: 2 }, { name: 'Black', cls: 900, f: 2.6 }];
const WSEL = new Set(WEIGHTS.map(w => w.name));
async function buildWeight(e, W) {
  await ensureFull(e);
  const pending = e.pendingWeights ||= new Map();
  if (!pending.has(W.name)) pending.set(W.name, compileWeight(e, W).finally(() => pending.delete(W.name)));
  return pending.get(W.name);
}
async function compileWeight(e, W) {
  if (!e.full) { await ensureFull(e); if (curEntry() === e) { renderPreview(); renderList(); renderFan(); } }
  e.wts = e.wts || {}; if (e.wts[W.name]) return e.wts[W.name];
  if (W.name === 'Regular') { await ensureFull(e); return (e.wts.Regular = { otf: e.otf, family: e.family }); }
  await sleep(10);
  const st = { ...e.st, pen: weightPen(e.st.pen || 40, W), weight: { name: W.name, cls: W.cls } };
  const weights = e.wts;
  const { otf } = await compileEntry({ samples: e.samples, st }, true, true);
  if (weights !== e.wts) throw new Error('Font changed during build');
  const fam = 'fffw' + (++faceSeq); const ff = new FontFace(fam, otf.slice(0)); await ff.load(); document.fonts.add(ff);
  return (e.wts[W.name] = { otf, family: fam, face: ff });
}
let WBUSY = false;
function weightPen(base, W) { // heavy pens would clamp Bold and Black to the same stroke; spread them up to the cap instead
  const cap = 200, top = WEIGHTS[WEIGHTS.length - 1].f;
  if (W.f <= 1 || base * top <= cap) return Math.max(10, Math.min(cap, base * W.f));
  return Math.round(base + (cap - base) * (W.f - 1) / (top - 1));
}
function renderWeights() {
  const e = curEntry(), box = $('#rW'); if (!e || !e.family) { box.innerHTML = `<div class="locked">${icon('lock', 17)}<span>Write 3 capitals and 3 lowercase letters to make weights.</span></div>`; return; }
  const w = e.wts || {}, done = WEIGHTS.filter(W => w[W.name]).length;
  box.innerHTML = `<div class="sec"><p class="pdesc">Six weights from the same hand. Each one is a full .otf with its own name, so apps group them as one family.</p></div>
  <div class="sec"><div class="wtools"><span>${WSEL.size} of 6 selected</span><button id="wAll">${WSEL.size === 6 ? 'Select none' : 'Select all'}</button></div>
  <div class="wlist">${WEIGHTS.map(W => `<div class="wrow"><input type="checkbox" data-w="${W.name}" ${WSEL.has(W.name) ? 'checked' : ''} aria-label="Include ${W.name}"><span class="wn"><b>${W.name}</b><small>${W.cls}</small></span><span class="ws ${w[W.name] ? '' : 'wait'}" style="${w[W.name] ? `font-family:'${w[W.name].family}'` : ''}">${w[W.name] ? 'Handgloves' : 'Not built yet'}</span><button class="ib sm" data-wdl="${W.name}" aria-label="Download ${W.name}" title="Download ${W.name}">${icon('download', 14)}</button></div>`).join('')}</div></div>
  <div class="sec"><div class="stack"><button class="pill" id="wGen" ${WBUSY || done === 6 ? 'disabled' : ''}>${icon('sparkle', 14)}${done === 6 ? 'All weights built' : WBUSY ? 'Building…' : 'Build all weights'}</button><button class="pill acc" id="wZip" ${!WSEL.size || WBUSY ? 'disabled' : ''}>${icon('zip', 14)}Download ${WSEL.size === 1 ? [...WSEL][0] : WSEL.size + ' weights'} ${WSEL.size === 1 ? '.otf' : '(.zip)'}</button></div><p class="pdesc" style="margin-top:8px">Each weight takes a few seconds to build.</p></div>`;
}
async function buildSome(e, list) {
  WBUSY = true; renderWeights();
  try { await ensureFull(e); for (const W of list) { if (!(e.wts && e.wts[W.name])) { await buildWeight(e, W); if (curEntry() === e && RTAB === 'w') renderWeights(); } } }
  finally { WBUSY = false; if (curEntry() === e && RTAB === 'w') renderWeights(); }
}
$('#rW').addEventListener('change', e => { const c = e.target.closest('[data-w]'); if (!c) return; c.checked ? WSEL.add(c.dataset.w) : WSEL.delete(c.dataset.w); renderWeights(); });
$('#rW').addEventListener('click', async ev => {
  const e = curEntry(); if (!e || !e.family || WBUSY) return;
  try {
    if (ev.target.closest('#wAll')) { if (WSEL.size === 6) WSEL.clear(); else WEIGHTS.forEach(W => WSEL.add(W.name)); renderWeights(); return; }
    if (ev.target.closest('#wGen')) { await buildSome(e, WEIGHTS); return; }
    const d = ev.target.closest('[data-wdl]');
    if (d) { const W = WEIGHTS.find(x => x.name === d.dataset.wdl); await buildSome(e, [W]); await saveFile(fileBase(e.st.family) + '-' + W.name + '.otf', e.wts[W.name].otf.slice(0), 'otf'); return; }
    if (ev.target.closest('#wZip')) {
      const list = WEIGHTS.filter(W => WSEL.has(W.name)); if (!list.length) return;
      await buildSome(e, list);
      if (list.length === 1) { await saveFile(fileBase(e.st.family) + '-' + list[0].name + '.otf', e.wts[list[0].name].otf.slice(0), 'otf'); return; }
      const zip = makeZip(list.map(W => ({ name: fileBase(e.st.family) + '/' + fileBase(e.st.family) + '-' + W.name + '.otf', data: new Uint8Array(e.wts[W.name].otf) })));
      const ok = await saveFile(fileBase(e.st.family) + '-' + (list.length === 6 ? 'Family' : list.length + 'Weights') + '.zip', zip.buffer, 'zip');
      if (ok !== false && (e.id === 'draft' || e.kind === 'mine')) { markDownloaded(e); }
    }
  } catch { toast('Could not build these weights. Try again.'); }
});
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = d => { let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function makeZip(files) {
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
  const dt = new Date(), time = (dt.getHours() << 11) | (dt.getMinutes() << 5) | (dt.getSeconds() >> 1), date = ((dt.getFullYear() - 1980) << 9) | ((dt.getMonth() + 1) << 5) | dt.getDate();
  for (const f of files) {
    const nm = enc.encode(f.name), crc = crc32(f.data), h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, time, true); h.setUint16(12, date, true); h.setUint32(14, crc, true); h.setUint32(18, f.data.length, true); h.setUint32(22, f.data.length, true); h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
    parts.push(new Uint8Array(h.buffer), nm, f.data);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, time, true); c.setUint16(14, date, true); c.setUint32(16, crc, true); c.setUint32(20, f.data.length, true); c.setUint32(24, f.data.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
    cen.push(new Uint8Array(c.buffer), nm); off += 30 + nm.length + f.data.length;
  }
  const csz = cen.reduce((s, p) => s + p.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csz, true); e.setUint32(16, off, true);
  const all = [...parts, ...cen, new Uint8Array(e.buffer)], out = new Uint8Array(all.reduce((s, p) => s + p.length, 0)); let p = 0; for (const x of all) { out.set(x, p); p += x.length; }
  return out;
}

/* ================= dialogs ================= */
$('#openHow').addEventListener('click', () => { $('#howOvl').hidden = false; });
$('#howClose').addEventListener('click', () => $('#howOvl').hidden = true);
for (const id of ['howOvl', 'pkOvl', 'svOvl', 'cfOvl']) $('#' + id).addEventListener('click', e => { if (e.target.id === id) $('#' + id).hidden = true; });
$('#cfNo').addEventListener('click', () => $('#cfOvl').hidden = true);
$('#svOvl').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.isComposing && e.target.matches('input')) $('#svGo').click();
});
for (const [button, menu] of [['#plusBtn', '#plusMenu'], ['#penBtn', '#penPop']]) {
  new MutationObserver(() => $(button).setAttribute('aria-expanded', !$(menu).hidden))
    .observe($(menu), { attributes: true, attributeFilter: ['hidden'] });
}
const focusable = 'button:enabled, input:enabled, textarea:enabled, [tabindex="0"], [contenteditable=true]';
for (const layer of $$('.ovl, #detail')) {
  let previous;
  new MutationObserver(() => {
    if (layer.hidden) {
      if (layer.id === 'phOvl') PH = null;
      if (!$('.ovl:not([hidden])')) previous?.focus({ preventScroll: true });
      return;
    }
    if (!layer.contains(document.activeElement)) previous = document.activeElement;
    if (!layer.contains(document.activeElement)) (layer.querySelector(focusable) || layer).focus({ preventScroll: true });
  }).observe(layer, { attributes: true, attributeFilter: ['hidden'] });
}
document.addEventListener('keydown', e => {
  const modal = $('.qg, .ovl:not([hidden])') || $('#detail:not([hidden])');
  if (e.key === 'Tab' && modal) {
    const items = $$(focusable, modal).filter(el => el.getClientRects().length);
    const first = items[0], last = items.at(-1);
    if (!modal.contains(document.activeElement) || document.activeElement === (e.shiftKey ? first : last)) {
      e.preventDefault(); (e.shiftKey ? last : first)?.focus();
    }
  }
  if (e.key !== 'Escape' || $('.qg') || $('#genx').classList.contains('on')) return;
  if (modal?.classList.contains('ovl')) { modal.hidden = true; return; }
  const menu = $('.menu:not([hidden])');
  if (menu) { menu.hidden = true; if (menu.id === 'plusMenu') $('#plusBtn').focus(); if (menu.id === 'penPop') $('#penBtn').focus(); return; }
  if (!$('#detail').hidden) closeDetail();
  else if ($('#frame').dataset.open) closePanels();
  else if ($('#stage').dataset.mode !== 'home') setMode('home');
});
function closeAll() { $('#howOvl').hidden = true; closePanels(); closeDetail(); }
/* save */
function openSave() { const rec = MINE.find(r => r.id === S.editingId); $('#svTitle').textContent = rec ? 'Update your font' : 'Save your font';
  $('#svGo').textContent = rec ? 'Update' : 'Save';
  $('#svName').value = S.dname || rec?.name || ''; $('#svBy').value = rec ? rec.designer || '' : ''; $('#svDesc').value = rec ? rec.desc || '' : ''; $('#svOvl').hidden = false; }
$('#svCancel').addEventListener('click', () => $('#svOvl').hidden = true);
$('#svGo').addEventListener('click', async () => {
  const name = $('#svName').value.trim() || 'My Font', designer = $('#svBy').value.trim() || 'Anonymous', desc = $('#svDesc').value.trim();
  const btn = $('#svGo'); btn.disabled = true; btn.textContent = 'Building font…';
  try {
    const old = MINE.find(r => r.id === S.editingId);
    const id = old ? old.id : 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), now = Date.now();
    const rec = { id, name, designer, desc, created: old ? old.created : now, updated: now, base: S.base, over: { ...S.over }, alts: S.alts, nib: S.nib, ink: S.ink, color: old ? old.color : PALETTE[MINE.length % PALETTE.length], samples: serSamples(S.samples), v: 1 };
    if (JSON.stringify(rec).length > 250000) { toast('These samples are too large to store. Use fewer photo letters.'); return; }
    const where = await store.save(rec); if (!where) { toast('Could not save. Try again.'); return; }
    MINE = MINE.filter(r => r.id !== id).concat([rec]);
    if (FONTS.has(id)) { const e = FONTS.get(id); if (e.face) document.fonts.delete(e.face); FONTS.delete(id); }
    const e = await openMine(id); $('#svOvl').hidden = true; closePanels(); await generateWith(e, () => ensureFull(e), 'Building the full font, accents and all');
    S.editingId = id; S.dname = name; lsSet('fffonts.dl.' + id, false);
    saveDraftSoon(); scheduleRebuild(0); updateCounts(); renderAll();
    $('#svOvl').hidden = true; toast(where === 'db' ? 'Font saved.' : 'Font saved in this browser.');
    openDetail(id);
  } catch (err) { console.error(err); toast('The font could not be built. Try rewriting a few letters.'); }
  finally { btn.disabled = false; btn.textContent = 'Save'; }
});


/* ================= mockups (detail page) ================= */
const MK_PAL = {
  'morning-crayon': { bg: '#f4efe4', ink: '#141414', a1: '#c6e878', a2: '#ff6b4a', a3: '#8ec5ff', paper: '#fbf8f1' },
  'rogue-loop': { bg: '#121110', ink: '#efe9dc', a1: '#ff3fa4', a2: '#efe9dc', a3: '#121110', paper: '#efe9dc' },
  'market-marker': { bg: '#efebe1', ink: '#1d3b12', a1: '#2b3fd6', a2: '#f1d54a', a3: '#ff5a36', paper: '#f6f3ec' },
  mine: { bg: '#f1eee6', ink: '#141414', a1: '#c6e878', a2: '#ff6b4a', a3: '#8ec5ff', paper: '#fbf8f1' },
};
const mkA = (l, t, css, inner) => `<div class="a" style="left:${l}%;top:${t}%;${css}">${inner}</div>`;
function mkTile(cls, ratio, bg, inner, cap, n, grainDark) {
  return `<figure class="mk ${cls}"><div class="mkc" style="aspect-ratio:${ratio};--bg:${bg}">${inner}<div class="gr" style="background:${GRAIN(false, grainDark ? .22 : .16, .95)} 0 0/180px 180px"></div></div><figcaption><b>${cap}</b><span>${String(n).padStart(2, '0')}</span></figcaption></figure>`;
}
const MK = {
  poster(f, P, o) { // editorial event poster
    const meta = o.meta.map((m, i) => `<span>${esc(m)}</span>`).join('');
    return mkTile(o.w, '3/4', o.bg,
      `<svg viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true"><circle cx="${o.cx || 222}" cy="${o.cy || 150}" r="${o.r || 92}" fill="${o.dot}"/>${o.bar ? `<rect x="0" y="318" width="300" height="2" fill="${o.ink}" opacity=".9"/>` : ''}</svg>` +
      mkA(6, 4.5, `right:6%;display:grid;grid-template-columns:repeat(4,1fr);gap:2cqw;color:${o.ink}`, `<div class="hv up" style="display:contents;font-size:2.4cqw">${meta}</div>`) +
      mkA(5, o.ty || 22, `right:5%;color:${o.ink}`, `<div class="ff" style="font-family:${f};font-size:${o.fs || 21}cqw;line-height:.92;white-space:normal">${o.title}</div>`) +
      mkA(6, 81, `right:6%;display:grid;grid-template-columns:1.3fr 1fr;gap:4cqw;color:${o.ink}`, `<p class="hv" style="font-size:2.6cqw">${esc(o.body)}</p><div style="text-align:right"><div class="ff" style="font-family:${f};font-size:9cqw">${esc(o.big)}</div><div class="hv up" style="font-size:2.2cqw;margin-top:1cqw">${esc(o.bigcap)}</div></div>`),
      o.cap, o.n, true);
  },
  tee(f, P, o) {
    return mkTile(o.w, '1/1', o.bg,
      `<svg viewBox="0 0 400 400" aria-hidden="true"><path d="M200 10v20" stroke="${o.hook}" stroke-width="3"/><path d="M150 48 C170 70 230 70 250 48 L322 70 L374 136 L332 164 L306 148 L306 368 Q200 380 94 368 L94 148 L68 164 L26 136 L78 70 Z" fill="${o.shirt}"/><path d="M150 48 C170 70 230 70 250 48" fill="none" stroke="rgba(0,0,0,.14)" stroke-width="7"/><path d="M110 200 Q118 280 108 352M292 210 Q284 290 296 352" stroke="rgba(0,0,0,.05)" stroke-width="6" fill="none"/></svg>` +
      mkA(50, o.ty || 34, `transform:translateX(-50%);text-align:center;color:${o.ink}`, `<div class="ff" style="font-family:${f};font-size:${o.fs || 9.5}cqw;line-height:.95">${o.text}</div>${o.sub ? `<div class="hv up" style="font-size:2cqw;margin-top:2.4cqw;opacity:.8">${esc(o.sub)}</div>` : ''}`) +
      mkA(5, 5, `color:${o.capink || P.ink}`, `<div class="hv up" style="font-size:2.3cqw">${esc(o.tag)}</div>`) + mkA(70, 90, `right:5%;text-align:right;color:${o.capink || P.ink}`, `<div class="hv" style="font-size:2.3cqw">${esc(o.tag2)}</div>`),
      o.cap, o.n);
  },
  tote(f, P, o) {
    return mkTile(o.w, '4/5', o.bg,
      `<svg viewBox="0 0 400 500" aria-hidden="true"><path d="M146 172 C146 52 254 52 254 172" stroke="${o.bag}" stroke-width="15" fill="none"/><path d="M146 172 C146 52 254 52 254 172" stroke="rgba(0,0,0,.12)" stroke-width="15" fill="none" stroke-dasharray="2 9"/><rect x="72" y="160" width="256" height="300" rx="5" fill="${o.bag}"/><path d="M72 172h256" stroke="rgba(0,0,0,.08)" stroke-width="3"/></svg>` +
      mkA(50, o.ty || 52, `transform:translate(-50%,-50%);text-align:center;color:${o.ink}`, `<div class="ff" style="font-family:${f};font-size:${o.fs || 11}cqw;line-height:.92">${o.text}</div>${o.sub ? `<div class="hv up" style="font-size:2.4cqw;margin-top:3cqw">${esc(o.sub)}</div>` : ''}`),
      o.cap, o.n);
  },
  cup(f, P, o) {
    return mkTile(o.w, '4/5', o.bg,
      `<svg viewBox="0 0 400 500" aria-hidden="true"><ellipse cx="200" cy="452" rx="92" ry="9" fill="rgba(0,0,0,.08)"/><rect x="126" y="62" width="148" height="20" rx="9" fill="${o.lid}"/><rect x="110" y="78" width="180" height="26" rx="10" fill="${o.lid}"/><path d="M120 104 L280 104 L262 444 Q200 454 138 444 Z" fill="${o.cupc}"/><path d="M128 220 L272 220 L265 344 L135 344 Z" fill="${o.sleeve}"/></svg>` +
      mkA(50, 56.4, `transform:translate(-50%,-50%);text-align:center;color:${o.ink};width:34%`, `<div class="ff" style="font-family:${f};font-size:${o.fs || 6.4}cqw;line-height:.92">${o.text}</div>`) +
      mkA(6, 6, `color:${P.ink}`, `<div class="hv up" style="font-size:2.3cqw">${esc(o.tag)}</div>`) + mkA(6, 88, `right:6%;display:flex;justify-content:space-between;color:${P.ink}`, `<span class="hv" style="font-size:2.3cqw">${esc(o.tag2)}</span><span class="hv" style="font-size:2.3cqw">${esc(o.tag3)}</span>`),
      o.cap, o.n);
  },
  ig(f, P, o) {
    return mkTile(o.w, o.ratio || '4/5', o.bg,
      mkA(6, 5, `right:6%;display:flex;justify-content:space-between;color:${o.ink}`, `<span class="hv" style="font-size:2.8cqw;font-weight:600">${esc(o.handle)}</span><span class="hv" style="font-size:2.8cqw">1 / 5</span>`) +
      mkA(6, o.ty || 26, `right:6%;color:${o.ink}`, `<div class="ff" style="font-family:${f};font-size:${o.fs || 14}cqw;line-height:1;white-space:normal">${o.text}</div>`) +
      mkA(6, 88, `right:6%;display:flex;justify-content:space-between;align-items:center;color:${o.ink}`, `<span class="hv" style="font-size:2.8cqw">${esc(o.foot)}</span><span class="hv" style="font-size:2.8cqw">Swipe →</span>`),
      o.cap, o.n);
  },
  stickers(f, P, o) {
    const S = o.items.map(([x, y, w, h, r, bg, fg, txt, fs, rot]) => mkA(x, y, `width:${w}%;height:${h}%;border-radius:${r};background:${bg};color:${fg};display:grid;place-items:center;transform:rotate(${rot}deg);box-shadow:0 0 0 .9cqw #fff`, `<span class="ff" style="font-family:${f};font-size:${fs}cqw">${txt}</span>`)).join('');
    return mkTile(o.w, '4/3', o.bg, S + mkA(5, 6, `color:${P.ink}`, `<div class="hv up" style="font-size:2.1cqw">${esc(o.tag)}</div>`) + mkA(60, 90, `right:5%;text-align:right;color:${P.ink}`, `<div class="hv" style="font-size:2.1cqw">${esc(o.tag2)}</div>`), o.cap, o.n);
  },
  invite(f, P, o) {
    return mkTile(o.w, '4/5', o.bg,
      mkA(14, 9, `right:14%;bottom:9%;background:${o.card};transform:rotate(-2deg);display:grid;align-content:space-between;justify-items:center;padding:7cqw 5cqw;text-align:center;color:${o.ink};box-shadow:0 0 0 1px rgba(0,0,0,.06)`,
        `<div class="hv up" style="font-size:2.2cqw;letter-spacing:.24em">${esc(o.top)}</div><div><div class="ff" style="font-family:${f};font-size:${o.fs || 12}cqw;line-height:1.05">${o.names}</div><div class="hv" style="font-size:2.6cqw;margin-top:4cqw">${o.line}</div></div><div class="hv up" style="font-size:2.2cqw;letter-spacing:.18em;line-height:1.6">${o.foot}</div>`),
      o.cap, o.n);
  },
  jar(f, P, o) {
    return mkTile(o.w, '4/5', o.bg,
      `<svg viewBox="0 0 400 500" aria-hidden="true"><ellipse cx="200" cy="432" rx="104" ry="10" fill="rgba(0,0,0,.1)"/><rect x="132" y="92" width="136" height="44" rx="8" fill="${o.lid}"/><rect x="108" y="128" width="184" height="300" rx="36" fill="${o.glass}"/><rect x="128" y="206" width="144" height="150" rx="4" fill="${o.label}"/></svg>` +
      mkA(50, 56.2, `transform:translate(-50%,-50%);width:32%;text-align:center;color:${o.ink}`, `<div class="hv up" style="font-size:1.7cqw;letter-spacing:.2em">${esc(o.top)}</div><div class="ff" style="font-family:${f};font-size:${o.fs || 7}cqw;line-height:1;margin:2cqw 0">${o.text}</div><div class="hv" style="font-size:1.8cqw">${esc(o.sub)}</div>`),
      o.cap, o.n);
  },
  menu(f, P, o) {
    const rows = o.items.map(([n, d, p]) => `<div style="display:grid;grid-template-columns:1fr auto;gap:2cqw;padding:1.6cqw 0;border-top:1px solid ${o.rule}"><div><div class="ff" style="font-family:${f};font-size:3.6cqw;line-height:1.1;white-space:normal">${esc(n)}</div><div class="hv" style="font-size:2cqw;opacity:.7;margin-top:.6cqw">${esc(d)}</div></div><div class="hv" style="font-size:2.4cqw">${esc(p)}</div></div>`).join('');
    return mkTile(o.w, '7/6', o.bg,
      mkA(6, 7, `right:6%;color:${o.ink};display:flex;justify-content:space-between`, `<span class="hv up" style="font-size:2.1cqw">${esc(o.tag)}</span><span class="hv up" style="font-size:2.1cqw">${esc(o.tag2)}</span>`) +
      mkA(6, 15, `width:42%;color:${o.ink}`, `<div class="ff" style="font-family:${f};font-size:${o.fs || 11}cqw;line-height:1;white-space:normal">${o.title}</div><p class="hv" style="font-size:2.3cqw;margin-top:4cqw;opacity:.8">${esc(o.body)}</p>`) +
      mkA(54, 15, `right:6%;color:${o.ink}`, rows),
      o.cap, o.n);
  },
  sign(f, P, o) {
    return mkTile(o.w, '5/4', o.bg,
      `<svg viewBox="0 0 500 400" aria-hidden="true"><path d="M250 30 L170 120M250 30 L330 120" stroke="${o.string}" stroke-width="3" fill="none"/><circle cx="250" cy="30" r="7" fill="${o.string}"/><rect x="80" y="112" width="340" height="250" rx="6" fill="${o.board}"/></svg>` +
      mkA(22, 34, `right:22%;color:${o.ink}`, `<div class="ff" style="font-family:${f};font-size:${o.fs || 10}cqw;line-height:.9">${o.text}</div>`) +
      mkA(22, 70, `right:22%;display:flex;justify-content:space-between;align-items:end;color:${o.ink}`, `<span class="hv up" style="font-size:2.2cqw">${esc(o.sub)}</span><span class="ff" style="font-family:${f};font-size:8cqw;color:${o.price}">${esc(o.priceT)}</span>`),
      o.cap, o.n);
  },
};

/* photo mockups: free Unsplash photos shipped with the page (img/) */
function mkPhoto(o) {
  const L = o.layers.map(l => `<div class="a" style="left:${l.l}%;top:${l.t}%;${l.w ? `width:${l.w}%;` : ''}color:${l.c};${l.blend ? `mix-blend-mode:${l.blend};` : ''}${l.op ? `opacity:${l.op};` : ''}${l.rot ? `transform:rotate(${l.rot}deg);transform-origin:left top;` : ''}${l.center ? 'text-align:center;' : ''}">${l.hv ? `<div class="hv${l.up ? ' up' : ''}" style="font-size:${l.fs}cqw">${l.text}</div>` : `<div class="ff" style="font-family:${l.f};font-size:${l.fs}cqw;line-height:${l.lh || .95}">${l.text}</div>`}</div>`).join('');
  return `<figure class="mk"><div class="mkc ph" style="aspect-ratio:4/3;--bg:#222"><img src="img/${o.src}.jpg" alt="${esc(o.alt)}" loading="lazy">${L}</div><figcaption><b>${o.cap}</b><span>Photo</span></figcaption></figure>`;
}
function photoSet(e) {
  const f = famCSS(e), nm = esc(e.name || 'Your font');
  const S = {
    'morning-crayon': [
      { src: 'yellow-desk', alt: 'Yellow desk with envelopes, scissors and pencils', cap: 'Handwritten note', layers: [{ l: 7, t: 40, f, fs: 11, c: '#1a1405', blend: 'multiply', rot: -5, text: 'dear<br>grandma,' }, { l: 8, t: 76, hv: 1, fs: 2.4, c: '#3a2a05', blend: 'multiply', rot: -5, text: 'a letter from Mia, age 5' }] },
      { src: 'laptop', alt: 'Person holding a phone in front of a laptop', cap: 'On screen', layers: [{ l: 16, t: 10, w: 45, center: 1, f, fs: 8.5, c: '#fff', text: 'hello,<br>world!' }] },
    ],
    'rogue-loop': [
      { src: 'cafe-window', alt: 'Café interior with tall windows and people at tables', cap: 'Window lettering', layers: [{ l: 30, t: 13, w: 44, center: 1, f, fs: 7.5, c: '#1c1c1a', blend: 'multiply', op: .9, lh: 1.05, text: 'Dusk House' }, { l: 30, t: 27, w: 44, center: 1, hv: 1, up: 1, fs: 1.8, c: '#1c1c1a', blend: 'multiply', op: .8, text: 'coffee · tea · since 2019' }] },
      { src: 'honey', alt: 'Honey dipper resting in a ceramic pot of honey', cap: 'Product label', layers: [{ l: 62, t: 24, f, fs: 6.8, c: '#3a2a12', blend: 'multiply', lh: 1.05, text: 'slow<br>honey' }, { l: 62.5, t: 50, hv: 1, up: 1, fs: 1.7, c: '#3a2a12', text: 'Raw forest honey · 250 g' }] },
    ],
    'market-marker': [
      { src: 'red-coffee', alt: 'Cup of coffee with milk on a red surface, seen from above', cap: 'Ad campaign', layers: [{ l: 6, t: 6, f, fs: 10.5, c: '#f6f1e4', lh: .88, text: 'HOT<br>COFFEE' }, { l: 6, t: 88, hv: 1, up: 1, fs: 2.1, c: '#f6f1e4', text: 'Warung Kopi · open 7 am' }] },
      { src: 'concert', alt: 'Crowd at a concert with stage lights', cap: 'Event key visual', layers: [{ l: 5, t: 62, f, fs: 12.5, c: '#f1d54a', lh: .86, text: 'LOUD NIGHT' }, { l: 5.5, t: 88, hv: 1, up: 1, fs: 2.1, c: '#f1d54a', text: 'Fri 06 Mar · Main St · 7 pm' }] },
    ],
  }[e.id] || [
    { src: 'yellow-desk', alt: 'Yellow desk with envelopes, scissors and pencils', cap: 'Handwritten note', layers: [{ l: 7, t: 40, f, fs: 10, c: '#1a1405', blend: 'multiply', rot: -5, text: `dear<br>${nm},` }] },
    { src: 'cafe-window', alt: 'Café interior with tall windows', cap: 'Window lettering', layers: [{ l: 28, t: 14, w: 48, center: 1, f, fs: 7, c: '#1c1c1a', blend: 'multiply', op: .9, text: nm }] },
  ];
  return S.map(mkPhoto).join('') + `<figure class="mk own"><div class="mkc ph" id="ownBox" style="aspect-ratio:4/3;--bg:var(--soft)"><label class="ownpick" for="ownIn">${icon('camera', 20)}<b>Try it on your own photo</b><span>A billboard, a shop sign, a shirt. The text is draggable.</span></label><input type="file" id="ownIn" accept="image/*" hidden></div><figcaption><b>Your photo</b><span id="ownTools" hidden><button class="lnk" id="ownCol">Colour</button> · <button class="lnk" id="ownBig">Bigger</button> · <button class="lnk" id="ownSmall">Smaller</button> · <button class="lnk" id="ownNew">Change photo</button></span></figcaption></figure>`;
}
function bindOwnPhoto(e) {
  const inp = $('#ownIn'); if (!inp) return;
  const box = $('#ownBox'), cols = ['#ffffff', '#141414', '#f1d54a', '#b4e86f', '#ff5a36']; let ci = 0, fs = 10;
  inp.addEventListener('change', () => {
    const file = inp.files && inp.files[0]; if (!file) return;
    const url = URL.createObjectURL(file);
    box.innerHTML = `<img src="${url}" alt="Your photo"><div class="a ownt" id="ownT" style="left:10%;top:12%;color:${cols[ci]}"><div class="ff" contenteditable="true" spellcheck="false" style="font-family:${famCSS(e)};font-size:${fs}cqw">${esc(e.name)}</div></div>`;
    $('#ownTools').hidden = false;
    const T = $('#ownT'); let drag = null;
    T.addEventListener('pointerdown', ev => { if (ev.target.isContentEditable && document.activeElement === ev.target) return; const r = box.getBoundingClientRect(); drag = { x: ev.clientX, y: ev.clientY, l: parseFloat(T.style.left), t: parseFloat(T.style.top), w: r.width, h: r.height }; T.setPointerCapture(ev.pointerId); });
    T.addEventListener('pointermove', ev => { if (!drag) return; T.style.left = (drag.l + (ev.clientX - drag.x) / drag.w * 100) + '%'; T.style.top = (drag.t + (ev.clientY - drag.y) / drag.h * 100) + '%'; });
    T.addEventListener('pointerup', () => drag = null);
  });
  $('#ownCol').addEventListener('click', () => { ci = (ci + 1) % cols.length; const t = $('#ownT'); if (t) t.style.color = cols[ci]; });
  const size = d => { fs = Math.max(3, Math.min(30, fs + d)); const t = $('#ownT .ff'); if (t) t.style.fontSize = fs + 'cqw'; };
  $('#ownBig').addEventListener('click', () => size(1.5)); $('#ownSmall').addEventListener('click', () => size(-1.5));
  $('#ownNew').addEventListener('click', () => inp.click());
}


/* typographic posters (detail page) */
const PATS = {
  dots: (c, s = 14, r = 1.6) => `${svgPat(s, s, `<circle cx='${s / 2}' cy='${s / 2}' r='${r}' fill='${c}'/>`)} 0 0/${s}px ${s}px`,
  lines: (c, s = 18, t = 1) => `${svgPat(s, s, `<rect y='${s - t}' width='${s}' height='${t}' fill='${c}'/>`)} 0 0/${s}px ${s}px`,
  diag: (c, s = 12, t = 1.4) => `${svgPat(s, s, `<path d='M-2 ${s + 2}L${s + 2} -2M${s - 2} ${s + 2}L${s + 2} ${s - 2}M-2 2L2 -2' stroke='${c}' stroke-width='${t}'/>`)} 0 0/${s}px ${s}px`,
  grid: (c, s = 24) => `${svgPat(s, s, `<path d='M0 .5H${s}M.5 0V${s}' stroke='${c}'/>`)} 0 0/${s}px ${s}px`,
  check: (c, s = 20) => `${svgPat(s, s, `<rect width='${s / 2}' height='${s / 2}' fill='${c}'/><rect x='${s / 2}' y='${s / 2}' width='${s / 2}' height='${s / 2}' fill='${c}'/>`)} 0 0/${s}px ${s}px`,
  waves: (c, s = 40, t = 1.6) => `${svgPat(s, s / 2, `<path d='M0 ${s / 4} Q${s / 4} 0 ${s / 2} ${s / 4} T${s} ${s / 4}' fill='none' stroke='${c}' stroke-width='${t}'/>`)} 0 0/${s}px ${s / 2}px`,
  rings: (c) => `${svgPat(300, 300, Array.from({ length: 14 }, (_, i) => `<circle cx='150' cy='150' r='${12 + i * 11}' fill='none' stroke='${c}' stroke-width='1.2'/>`).join(''))} center/100% 100% no-repeat`,
  plus: (c, s = 22) => `${svgPat(s, s, `<path d='M${s / 2} ${s / 2 - 3}v6M${s / 2 - 3} ${s / 2}h6' stroke='${c}' stroke-width='1.3'/>`)} 0 0/${s}px ${s}px`,
};
const PCOPY = {
  'morning-crayon': { c1: '#c6e878', c2: '#141414', c3: '#f4efe4', acc: '#ff6b4a', qc: '#ff6b4a', nc: '#c6e878', glyph: 'a', stack: 'play', quote: ['draw', 'something', 'silly'], ring: 'crayon club', num: '07', ev: ['Saturday Crayon Club', 'Brooklyn, NY', 'Ages 4 to 9', 'Free entry'] },
  'rogue-loop': { c1: '#121110', c2: '#efe9dc', c3: '#121110', acc: '#ff3fa4', qc: '#ff3fa4', nc: '#ff3fa4', glyph: 'Rg', stack: 'riot', quote: ['break', 'the', 'line'], ring: 'rogue loop', num: '01', ev: ['Basement riot', 'Rogue Hall', 'No dress code', 'From 10 pm'] },
  'market-marker': { c1: '#2b3fd6', c2: '#141414', c3: '#efebe1', acc: '#f1d54a', qc: '#f1d54a', nc: '#2b3fd6', glyph: 'M', stack: 'MARKET', quote: ['LOUD', 'FAIR', 'FRESH'], ring: 'MARKET MARKER', num: '50', ev: ['Sunday market', 'Main Street', '7 to 11 am', 'Bring a bag'] },
};
function posterSet(e) {
  const nm = e.name || 'Your font', first = (nm.match(/[A-Za-z]/) || ['A'])[0];
  const K = PCOPY[e.id] || { c1: '#c6e878', c2: '#141414', c3: '#f4efe4', acc: '#ff6b4a', qc: '#ff6b4a', nc: '#c6e878', glyph: first + first.toLowerCase(), stack: nm.split(' ')[0].toLowerCase(), quote: ['made', 'by', 'hand'], ring: nm, num: '26', ev: [nm, 'Handwritten', 'OpenType', '2026'] };
  const FT = 'var(--fT)', FR = 'var(--fR)', FB = 'var(--fB)', H = (t, s = 2.4, x = '') => `<span class="hv" style="font-size:${s}cqw;${x}">${t}</span>`;
  const tile = (bg, ink, inner, cap) => `<figure class="mk"><div class="mkc pst" style="aspect-ratio:3/4;--bg:${bg};background:${bg};color:${ink}">${inner}</div><figcaption><b>${cap}</b><span>Poster</span></figcaption></figure>`;
  const meta4 = (ink, a) => `<div class="a pgrid" style="left:5%;right:5%;top:4%;border-top:.5cqw solid ${ink}">${a.map(x => H(esc(x), 2.1, 'font-weight:600;text-transform:uppercase;letter-spacing:.04em')).join('')}</div>`;
  const P = [];
  // 1 giant glyph
  P.push(tile(`${PATS.dots(K.c2 + '33')},${K.c1}`, K.c2,
    meta4(K.c2, ['No. 01', nm, 'Thin / Black', '2026']) +
    `<div class="a ff nofit" style="left:-3%;bottom:-4%;font-family:${FB};font-size:66cqw;line-height:.8">${esc(K.glyph)}</div>` +
    `<div class="a ff" style="right:6%;top:14%;font-family:${FT};font-size:9cqw;text-align:right;line-height:1">${esc(nm)}</div>` +
    `<div class="a" style="right:6%;top:26%;width:34%;text-align:right">${H('A handwritten typeface. Every glyph drawn from a few written letters, then built out to 355 characters.', 2.3)}</div>`, 'Giant glyph'));
  // 2 weight stack
  const rows = [[FT, 100], [FR, 400], [FB, 900], [FR, 400], [FT, 100]];
  P.push(tile(`${PATS.lines(K.c2 + '1f', 22)},${K.c3}`, K.c2,
    `<div class="a" style="left:5%;right:5%;top:5%;display:flex;justify-content:space-between">${H('Weights', 2.4, 'font-weight:700')}${H(esc(nm), 2.4)}</div>` +
    `<div class="a" style="left:5%;right:5%;top:12%;display:grid">${rows.map(([f, w], i) => `<div style="display:flex;justify-content:space-between;align-items:end;border-top:${i === 2 ? '1.4cqw' : '.4cqw'} solid ${K.c2};padding:1.4cqw 0 .8cqw"><span class="ff" style="font-family:${f};font-size:${i === 2 ? 19 : 14}cqw;line-height:.9">${esc(K.stack)}</span>${H(String(w), 2.4, 'font-weight:700')}</div>`).join('')}</div>` +
    `<div class="a" style="left:5%;bottom:4%;right:5%;display:flex;justify-content:space-between">${H('Thin · Regular · Black', 2.2)}${H('FFFonts', 2.2, 'font-weight:700')}</div>`, 'Weight stack'));
  // 3 brutal grid
  const cells = [...(K.glyph + K.stack).replace(/\s/g, '')].slice(0, 12);
  while (cells.length < 12) cells.push(cells[cells.length % 3] || 'a');
  P.push(tile('#ffffff', '#111',
    `<div class="a bgrid" style="left:4%;right:4%;top:4%;bottom:4%;--b:${'#111'}">
      <div class="bh" style="grid-column:1/-1">${H(esc(nm).toUpperCase(), 3.3, 'font-weight:800;letter-spacing:-.01em')}${H('Specimen', 2.2)}</div>
      ${cells.map((c, i) => `<div class="bc" style="${i === 4 ? `grid-column:span 2;grid-row:span 2;background:${PATS.check(K.c2 + '24', 18)},${K.c1};` : i === 9 ? `background:${K.acc};` : ''}"><span class="ff" style="font-family:${i % 2 ? FT : FB};font-size:${i === 4 ? 30 : 13}cqw;line-height:1">${esc(c)}</span>${H(String(i + 1).padStart(2, '0'), 1.7, 'position:absolute;left:1.4cqw;top:1cqw')}</div>`).join('')}
    </div>`, 'Brutalist grid'));
  // 4 quote with contrast
  P.push(tile(`${PATS.waves(K.c3 + '22', 44)},${K.c2}`, K.c3,
    `<div class="a" style="left:6%;top:6%">${H('Vol. 03 — Notes', 2.2, 'font-weight:600')}</div>` +
    `<div class="a" style="left:6%;right:12%;top:18%;display:grid;gap:1cqw">${K.quote.map((w, i) => `<span class="ff" style="font-family:${i % 2 ? FT : FB};font-size:${i % 2 ? 15 : 17}cqw;line-height:.95;${i === 1 ? `color:${K.qc};padding-left:8cqw` : ''}">${esc(w)}</span>`).join('')}</div>` +
    `<div class="a" style="right:2%;top:50%;transform:rotate(90deg) translateX(-50%);transform-origin:right top">${H(`Set in ${esc(nm)} and Helvetica Neue`, 2.1, 'white-space:nowrap;letter-spacing:.06em;text-transform:uppercase')}</div>` +
    `<div class="a" style="left:6%;bottom:5%;width:15cqw;height:15cqw;border-radius:50%;border:.4cqw solid currentColor;display:grid;place-items:center;text-align:center">${H('New<br>font', 2.4, 'font-weight:700;line-height:1.05')}</div>`, 'Quote poster'));
  // 5 ring / repeat
  P.push(tile(`${PATS.rings(K.c2 + '2a')},${K.c1}`, K.c2,
    ['top', 'bottom'].map(s => `<div class="a" style="left:0;right:0;${s}:2.5%;overflow:hidden;white-space:nowrap;text-align:center">${Array(6).fill(`<span class="ff" style="font-family:${FT};font-size:5cqw;margin:0 2cqw">${esc(K.ring)}</span>`).join('')}</div>`).join('') +
    `<div class="a" style="left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;width:88%"><div class="ff" style="font-family:${FB};font-size:20cqw;line-height:.9">${esc(K.stack)}</div><div style="margin-top:3cqw">${H('Handwritten · OpenType · 355 glyphs', 2.3, 'font-weight:600')}</div></div>`, 'Repeat'));
  // 6 event number, outline vs solid
  P.push(tile(`${PATS.grid(K.c2 + '1a', 26)},${K.c3}`, K.c2,
    meta4(K.c2, K.ev) +
    `<div class="a ff nofit" style="left:5%;top:14%;font-family:${FB};font-size:54cqw;line-height:.85;color:${K.nc}">${esc(K.num)}</div>` +
    `<div class="a ff nofit" style="left:9%;top:17%;font-family:${FT};font-size:54cqw;line-height:.85;color:transparent;-webkit-text-stroke:.35cqw ${K.c2}">${esc(K.num)}</div>` +
    `<div class="a" style="left:5%;right:5%;bottom:5%;display:grid;grid-template-columns:1fr 1fr;gap:4cqw;border-top:.5cqw solid ${K.c2};padding-top:2cqw">${H(`${esc(nm)} pairs a bold hand with a hairline twin. Helvetica Neue keeps the details quiet.`, 2.3)}<span class="ff nofit" style="font-family:${FR};font-size:5.4cqw;text-align:right;line-height:1.05;white-space:normal">${esc(K.ev[0])}</span></div>`, 'Event poster'));
  return P;
}

/* type specimen layouts (detail page, after the user's references) */
const PK = {
  'morning-crayon': { acc: '#c6e878', sub: 'Wobbly crayon print', lines: ['RECESS', 'SNACK TIME', 'ART CLUB', 'NAP TIME', 'HOME RUN'], hum: ['Drawing', 'suns', 'on every page of', 'the notebook'], big: ['Pure', 'Play'], vert: ['Draw', 'Loud@2026'], st: ['HAPPY CRAYON', ['SATURDAY', 'ART CLUB', 'FREE', 'CRAYONS'], 'WOW'] },
  'rogue-loop': { acc: '#ff3fa4', sub: 'Raw swash brush', lines: ['Out of line', 'Basement tapes', 'No rules', 'Stay loud', 'Get lost'], hum: ['Noise', 'from the', 'back of', 'the room'], big: ['Rogue', 'Loop'], vert: ['Stay loud', 'Riot@2026'], st: ['NO RULES CLUB', ['STAY', 'LOUD', 'STAY', 'WEIRD'], 'XX'] },
  'market-marker': { acc: '#f1d54a', sub: 'Fat felt-tip display', lines: ['FRESH MANGO', 'TWO FOR ONE', 'OPEN LATE', 'NO REFUNDS', 'SOLD OUT'], hum: ['Prices', 'written', 'in a hurry on', 'cardboard'], big: ['Loud', 'Market'], vert: ['Big Sale', 'Open@2026'], st: ['MARKET DAY', ['FRESH', 'FAIR', 'CHEAP', 'DAILY'], 'SALE'] },
};
const SPAL = { 'morning-crayon': ['#2d3cff', '#c8f560', '#f4f1ea', '#141414'], 'rogue-loop': ['#ff3fa4', '#121110', '#efe9dc', '#121110'], 'market-marker': ['#ff4b1f', '#f2ff5c', '#f6f4ee', '#1b1bd6'] };
const lumOf = c => { const n = parseInt(c.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255; return .2126 * r + .7152 * g + .0722 * b; };
function specimenSet(e) {
  const nm = e.name || 'Your font', NM = nm.toUpperCase(), I = e.res ? e.res.info : { glyphCount: 355 };
  const K = PK[e.id] || { acc: '#c6e878', sub: 'Handwritten by you', lines: [NM, 'MADE BY HAND', 'MY OWN FONT', 'NO TWO ALIKE', 'HELLO WORLD'], hum: ['Letters', 'you wrote', 'once, now', 'everywhere'], big: ['Pure', 'Hand'], vert: ['Your hand', 'Made@2026'], st: [NM, ['WRITTEN', 'BY ME', 'IN', '2026'], 'YAY'] };
  const FT = 'var(--fT)', FR = 'var(--fR)', FB = 'var(--fB)';
  const H = (t, s = 1.6, x = '') => `<span class="hv" style="font-size:${s}cqw;${x}">${t}</span>`;
  const F = (t, f, s, x = '', cls = '') => `<span class="ff ${cls}" style="font-family:${f};font-size:${s}cqw;${x}">${t}</span>`;
  const [pA, pB, pC, pD] = SPAL[e.id] || ['#7b5cff', '#d6ff3a', '#f3f0ea', '#111111'];
  const G = c => `${GRAIN(lumOf(c) < .4, lumOf(c) < .4 ? .2 : .26, .9)} 0 0/180px 180px,${c}`, INK = c => lumOf(c) < .4 ? pC : pD;
  const DARK = G(pD), PAPER = G(pC), CONC = `${GRAIN(false, .3, .75)} 0 0/220px 220px,${svgPat(240, 240, `<path d='M0 .5H240M.5 0V240' stroke='${pD}33' stroke-width='1.5'/>`)} 0 0/240px 240px,${pB}`;
  const tile = (span, ratio, bg, ink, inner, cap) => `<figure class="mk ${span}"><div class="mkc sp2" style="aspect-ratio:${ratio};background:${bg};color:${ink}">${inner}</div><figcaption><b>${cap}</b><span>${ratio.replace('/', ':')}</span></figcaption></figure>`;
  const bars = Array.from({ length: 46 }, (_, i) => { const w = [1, 1, 2, 1, 3, 1, 2][(i * 7 + 3) % 7]; return w; });
  let bx = 0; const barcode = `<svg viewBox="0 0 120 40" style="width:100%;height:100%"><rect width="120" height="40" fill="#e9e8e4"/>${bars.map((w, i) => { const r = i % 2 ? '' : `<rect x="${4 + bx}" y="3" width="${w * .9}" height="26" fill="#111"/>`; bx += w * 1.05; return r; }).join('')}<text x="60" y="37" text-anchor="middle" font-size="7" font-family="Helvetica Neue,Arial" fill="#111">40181 700982</text></svg>`;
  const ring = (txt, r, fs, f, col, id) => `<defs><path id="${id}" d="M50 50 m-${r} 0 a${r} ${r} 0 1 1 ${r * 2} 0 a${r} ${r} 0 1 1 -${r * 2} 0"/></defs><text style="font-family:${f};font-size:${fs}px" fill="${col}" textLength="${(2 * Math.PI * r - 4).toFixed(0)}" lengthAdjust="spacingAndGlyphs"><textPath href="#${id}" textLength="${(2 * Math.PI * r - 4).toFixed(0)}" lengthAdjust="spacingAndGlyphs">${esc(txt)}</textPath></text>`;
  const T = [];
  // 1 intro hero
  T.push(tile('s6', '16/9', DARK, pC,
    `<div class="a" style="left:6%;top:9%;width:13%;aspect-ratio:3/1">${barcode}</div>
     <div class="a" style="left:6%;top:19%;display:flex;align-items:center;gap:.8cqw">${F('100%', FB, 3.2, `line-height:1;color:${pA === pD ? pB : (lumOf(pA) < .2 ? pB : pA)}`)}${H('PURE<br>HANDWRITING', 1.15, 'font-weight:800;line-height:1')}</div>
     <div class="a" style="left:3.2%;top:66%;transform:rotate(-90deg);transform-origin:left top">${H('INTRODUCING', 1.1, 'font-weight:700;font-style:italic;letter-spacing:.06em')}</div>
     <div class="a" style="left:6%;right:6%;top:30%;text-align:center">${F(esc(nm), FB, 12, `line-height:.86;display:block;white-space:normal;letter-spacing:-.01em;color:${pB}`)}</div>
     <div class="a" style="left:8%;top:68%;display:flex;align-items:baseline;gap:1.4cqw">${F(esc(K.sub).toUpperCase(), FR, 3.4)}${H('BY', 1.1, 'font-weight:700;font-style:italic')}${F('FFFonts', FB, 2.8)}</div>
     <div class="a" style="left:6%;bottom:7%;border:.15cqw solid currentColor;border-radius:.6cqw;padding:.6cqw 1.4cqw;text-align:center">${F(String(I.glyphCount), FB, 3.4, 'display:block;line-height:.9')}${H('GLYPHS', 1, 'font-weight:800;letter-spacing:.1em')}</div>
     <div class="a" style="left:22%;bottom:8%;display:flex;gap:2cqw;align-items:stretch">${H('UPPERCASE<br>LOWERCASE<br>NUMBERS', 1.1, 'font-weight:700;font-style:italic;line-height:1.25')}<span style="width:1px;background:currentColor;opacity:.5"></span>${H('PUNCTUATION<br>25 LANGUAGES<br>ALTERNATES', 1.1, 'font-weight:700;font-style:italic;line-height:1.25')}</div>
     <svg class="a" viewBox="0 0 100 100" style="right:7%;top:7%;width:13%;transform:rotate(14deg);opacity:.75"><circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="50" cy="50" r="27" fill="none" stroke="currentColor" stroke-width="1"/>${ring('FFFONTS • HANDWRITTEN • OPENTYPE • ', 36, 8.4, 'Helvetica Neue, Arial', 'currentColor', 'rg1' + e.id)}<text x="50" y="49" text-anchor="middle" font-size="7" font-family="Helvetica Neue,Arial" font-weight="700" fill="currentColor">No. 26</text><text x="50" y="58" text-anchor="middle" font-size="5" font-family="Helvetica Neue,Arial" fill="currentColor">VERSION 1.0</text></svg>`, 'Introducing'));
  // 2 three weights on paper panels
  const ab = ['ABCDEF', 'GHIJKL', 'MNOPQ', 'RSTUV', 'WXYZ.', 'abcdef', 'ghijklm', 'nopqrst', 'uvwxyz'];
  T.push(tile('s6', '16/9', G(pA), pD,
    `<div class="a" style="left:7%;right:7%;top:5%;bottom:5%;display:grid;grid-template-columns:repeat(3,1fr);gap:4%">${[FT, FR, FB].map((f, k) => `<div style="background:${GRAIN(false, .26, .9)} 0 0/160px 160px,${[pC, pB, pC][k]};color:${pD};padding:2.2cqw 2.6cqw;display:grid;align-content:space-between;position:relative"><div style="display:grid">${ab.map(l => F(l, f, 4.4, 'line-height:1.04;display:block', 'nofit')).join('')}</div>${(k === 2 ? `<span class="hv wbl" style="font-size:1.2cqw;font-weight:700;margin-top:1cqw">Heavy</span>` : H(['Thin — 100', 'Regular — 400'][k], 1.2, 'font-weight:700;margin-top:1cqw'))}</div>`).join('')}</div>`, 'Three weights'));
  // 3 Y2K poster
  T.push(tile('s3', '3/4', PAPER, pD,
    `<div class="a" style="left:5%;right:5%;top:3.5%;display:grid;grid-template-columns:1fr 1.4fr 1.1fr;gap:2cqw">${H(`<b style="font-size:3cqw">FFF</b>™-made`, 2.3, 'font-weight:700')}${H('The future was never meant to be perfect.', 2.3, 'font-weight:700;line-height:1.1')}${H('Stay weird. Write more.', 2.3, 'font-weight:700;text-align:right')}</div>
     <div class="a" style="left:6%;right:6%;top:11%;text-align:center;color:${lumOf(pA) < .5 ? pA : pD}">${F(K.big[0], FB, 27, 'display:block;line-height:.82')}${F(K.big[1], FB, 27, 'display:block;line-height:.82')}</div>
     <div class="a" style="left:5%;right:5%;top:58%;display:grid;grid-template-columns:1fr 1.5fr 1.4fr;gap:2cqw;align-items:start">${H('Unfiltered™<br>Mood.', 2.3, 'font-weight:700;line-height:1.1')}<div style="text-align:center;transform:rotate(-5deg)">${F(esc(nm), FR, 8, 'display:block;line-height:.9;white-space:normal')}<svg viewBox="0 0 100 14" style="width:100%;height:3cqw"><path d="M2 8 Q15 2 28 8 T54 8 T80 8 T98 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></div>${H('“Every imperfect curve makes the message more human.”<br><br>@2026', 2.1, 'font-weight:700;line-height:1.15')}</div>
     <div class="a" style="left:5%;right:5%;top:77%;display:grid;grid-template-columns:.5fr 2fr 1.3fr;gap:2cqw">${H('No.26™', 2.1, 'font-weight:700')}${H('Celebrates the messy side of handwriting: the wobbly lines, the uneven loops, the notes written in a hurry.', 2.1, 'font-weight:700;line-height:1.15')}${H('We stopped chasing perfection® a long time ago.', 2.1, 'font-weight:700;line-height:1.15')}</div>
     <div class="a brk" style="left:8%;right:8%;bottom:3%;text-align:center">${F('good hands,<br>better type', FR, 7.4, 'display:block;line-height:.9;white-space:normal')}</div>`, 'Y2K poster'));
  // 4 vertical type
  T.push(tile('s3', '3/4', G(pB), INK(pB),
    `<div class="a" style="left:5%;top:3.5%">${H('FFF™', 3, 'font-weight:700')}</div>
     <div class="a" style="left:17%;width:34%;top:3.5%">${H('The best letters rarely come from playing it safe.', 3, 'font-weight:500;line-height:1.08')}</div>
     <div class="a" style="right:5%;top:3.5%;text-align:right">${H('Made® for<br>Bold Hands.', 3, 'font-weight:500;line-height:1.08')}</div>
     <div class="a" style="left:17%;width:34%;top:33%">${H('They begin with a pen, a scrap of paper and the confidence to write something that feels unmistakably yours.', 3, 'font-weight:500;line-height:1.08')}</div>
     <div class="a" style="left:17%;width:34%;top:66%">${H('Good type isn’t about looking expensive. It’s about making people feel something before they read a word.', 3, 'font-weight:500;line-height:1.08')}</div>
     <div class="a" style="left:5%;bottom:3.5%">${H('Different<br>by Hand.', 3, 'font-weight:500;line-height:1.08')}</div>
     <div class="a" style="left:97%;top:15%;transform:rotate(90deg);transform-origin:left top;white-space:nowrap">${F(esc(K.vert[0]), FB, 14.5, 'display:block;line-height:.86', 'nofit vfit')}${F(esc(K.vert[1]), FB, 14.5, 'display:block;line-height:.86', 'nofit vfit')}</div>`, 'Vertical poster'));
  // 5 solid + outline
  const OL = `color:transparent;-webkit-text-stroke:.16cqw ${INK(pA)}`;
  T.push(tile('s6', '16/9', G(pA), INK(pA),
    `<div class="a" style="left:8%;right:8%;top:11%;display:grid">
      <div>${F(esc(K.hum[0]), FB, 10, 'line-height:.92;margin-right:.28em')}${F(esc(K.hum[1]), FR, 10, 'line-height:.92;' + OL)}</div>
      <div>${F(esc(K.hum[2]), FR, 10, 'line-height:.92;' + OL)}</div>
      <div>${F(esc(K.hum[3]), FB, 10, 'line-height:.92')}</div></div>
     <div class="a" style="left:57%;right:6%;top:84%;display:grid;grid-template-columns:auto 1fr;gap:1.4cqw">${H('(R)eadable.', 1.55, 'font-weight:700')}${H(`Set in ${esc(nm)} Black and Regular outline. Chunky strokes, hand-drawn curves and a voice no typeface can fake.`, 1.55, 'font-weight:700;line-height:1.15')}</div>`, 'Solid and outline'));
  // 6 stacked lines
  T.push(tile('s3', '4/3', G(pD), lumOf(pB) > .5 ? pB : pC,
    `<div class="a" style="left:6%;right:6%;top:7%;bottom:7%;display:grid;align-content:center;justify-items:center;text-align:center">${K.lines.map((l, i) => F(esc(l), FB, 9.6, `display:block;line-height:.95;transform:rotate(${i % 2 ? 1.2 : -1}deg)`)).join('')}</div>`, 'Line-up'));
  // 7 stickers
  const A = pB, A2 = pA;
  T.push(tile('s3', '4/3', G(pC), pD,
    `<svg class="a" viewBox="0 0 100 100" style="left:4%;top:12%;width:36%"><circle cx="50" cy="50" r="48" fill="${pC}" stroke="${pD}" stroke-width="2.4"/>${ring(K.st[0] + ' • ' + K.st[0] + ' • ', 37, 8.6, FB, pD, 'rg2' + e.id)}<circle cx="50" cy="50" r="27" fill="${pD}"/><text x="50" y="61" text-anchor="middle" style="font-family:${FB};font-size:32px" fill="${A}">${esc((nm.match(/[A-Za-z]/) || ['A'])[0])}</text></svg>
     <div class="a" style="left:33%;top:26%;width:46%;aspect-ratio:2/1;transform:rotate(-7deg);background:${A};border-radius:1.6cqw;padding:1.4cqw;display:grid;grid-template-columns:.75fr 1.25fr;gap:1.2cqw;box-shadow:inset 0 0 0 .5cqw ${pD}">
       <div style="display:grid;place-items:center;border:.4cqw solid ${pD};background:${A2};color:${INK(A2)}">${F('★', FB, 11, '', 'nofit')}</div>
       <div style="background:${pC};border:.4cqw solid ${pD};padding:1cqw 1.4cqw;display:grid;align-content:center">${K.st[1].map(w => F(esc(w), FR, 4.2, 'display:block;line-height:1', 'nofit')).join('')}</div></div>
     <svg class="a" viewBox="0 0 100 90" style="right:4%;top:44%;width:30%;transform:rotate(12deg)"><path d="M50 4 L97 86 L3 86 Z" fill="${pD}" stroke="${pD}" stroke-width="5" stroke-linejoin="round"/><path d="M50 14 L88 80 L12 80 Z" fill="none" stroke="${pC}" stroke-width="1.6" stroke-linejoin="round"/><text x="50" y="72" text-anchor="middle" style="font-family:${FB};font-size:17px" fill="${A}">${esc(K.st[2])}</text></svg>`, 'Sticker set'));
  // 8 specimen sheet
  const pairs = 'AaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQqRrSsTtUuVvWwXxYyZz'.match(/../g);
  T.push(tile('s3', '4/3', CONC, pD,
    `<div class="a" style="left:6%;right:6%;top:5%;display:grid;justify-items:center;text-align:center;gap:1.4cqw">${F(esc(NM), FB, 4.4, 'line-height:.9;white-space:normal')}
      ${H('UPPERCASE &amp; LOWERCASE', 1.5, 'font-weight:700;letter-spacing:.04em;margin-top:1.4cqw')}
      <div>${[pairs.slice(0, 7), pairs.slice(7, 14), pairs.slice(14, 20), pairs.slice(20)].map(r => F(r.join(' '), FB, 5.2, 'display:block;line-height:1.08', 'nofit')).join('')}</div>
      ${H('WEIGHTS', 1.5, 'font-weight:700;letter-spacing:.04em;margin-top:1cqw')}
      <div style="display:flex;gap:2.4cqw;align-items:baseline">${F('Thin', FT, 5.4, '', 'nofit')}${F('Regular', FR, 5.4, '', 'nofit')}${F('Black', FB, 5.4, '', 'nofit')}</div>
      ${H('NUMBERS &amp; PUNCTUATION', 1.5, 'font-weight:700;letter-spacing:.04em;margin-top:1cqw')}
      ${F('1234567890', FB, 6.4, 'line-height:1', 'nofit')}${F('!?&amp;@#%*()[]{}+-=/:;.,’”', FR, 3.6, 'line-height:1', 'nofit')}</div>`, 'Specimen sheet'));
  return T;
}


/* editorial layouts: handwriting over clean Helvetica grids */
const EDK = {
  'morning-crayon': { names: ['Mia & Leo', 'Art Club', 'Mr. Brown'], notes: [['Crayon jam / 9am - 12pm', 'Bring old shirts and', 'your loudest colors.'], ['Story time / 4pm', 'Juice boxes and a', 'very long nap after.']], dinner: ['sunday', 'crayon', 'pop up', 'party'], quote: ['Every drawing', 'is a little', 'letter to', 'tomorrow.'], cal: ['The day we', 'learned to write'], vibe: ['draw', 'with', 'us', 'kids'] },
  'rogue-loop': { names: ['Juno Vex', 'Rafe Kole', 'Mika Grey'], notes: [['Zine swap / 9pm - late', 'Bring the pages', 'nobody would print.'], ['Noise jam / 11pm', 'Amps, tape and', 'zero rehearsal.']], dinner: ['loud', 'late', 'night', 'supper'], quote: ['Some of the best', 'ideas start as', 'a mistake you', 'kept making.'], cal: ['The night it', 'all fell apart'], vibe: ['who', 'we', 'break', 'for'] },
  'market-marker': { names: ['MR. HARRIS', 'MS. LOPEZ', 'BIG JOE'], notes: [['FRESH MANGO / 7AM', 'TWO KILOS FOR', 'THE PRICE OF ONE.'], ['NIGHT MARKET / 6PM', 'TACOS, MUSIC AND', 'A PACKED STREET.']], dinner: ['NIGHT', 'MARKET', 'POP UP', 'STALL'], quote: ['GOOD PRICES', 'ARE WRITTEN', 'BY HAND', 'IN A HURRY.'], cal: ['THE DAY THE', 'MARKET OPENS'], vibe: ['WHO', 'WE', 'SELL', 'TO'] },
};
function scribble(cx, cy, rx, ry, seed = 1, turns = 1.12, rot = -8) {
  const r = rng(seed), pts = []; const n = 64 * turns;
  for (let i = 0; i <= n; i++) { const a = i / 64 * Math.PI * 2, k = 1 + (r() - .5) * .035 + i / n * .06; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
  return `<path d="M${pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}" transform="rotate(${rot} ${cx} ${cy})"/>`;
}
const rng = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const EDK2 = {
  'morning-crayon': { dj: 'ART CLUB DJS', big: ['THE', 'SATURDAY', 'CRAYON UP!'], tag: 'your after-school spot', place: 'AT THE PARK', house: ['CRAYON', 'PARTY'], date: '3/09', time: '3pm - 6pm', music: 'Story Hour', drinks: 'juice boxes by mom', extra: 'cookies & milk', food: 'pizza' },
  'rogue-loop': { dj: 'ROGUE LOOP DJS', big: ['THE', 'BASEMENT', 'RIOT!'], tag: 'your loudest bad idea', place: 'AT THE OLD GARAGE', house: ['NOISE', 'CLUB'], date: '13/03', time: '10pm - late', music: 'punk & dub', drinks: 'cheap beer by Juno', extra: 'zines & tapes', food: 'late fries' },
  'market-marker': { dj: 'MARKET DJS', big: ['THE', 'FRIDAY', 'MARKET UP!'], tag: 'YOUR LATE-NIGHT BITE', place: 'AT MAIN STREET', house: ['NIGHT', 'MARKET'], date: '6/03', time: '6PM - LATE', music: 'BIG JOE', drinks: 'COLD BREW BY MS. LOPEZ', extra: 'TAP BEER & SODA', food: 'TACOS' },
  mine: { dj: 'MY FRIENDS', big: ['THE', 'WEEKEND', 'WRITE UP!'], tag: 'written by my own hand', place: 'AT MY PLACE', house: ['HOUSE', 'PARTY'], date: '9/03', time: '4pm - 8pm', music: 'my playlist', drinks: 'lemonade by me', extra: 'chips & dips', food: 'snack menu' },
};
function editorialSet(e) {
  const nm = e.name || 'Your font', K = EDK[e.id] || { names: [nm, 'Made by hand', 'Written by me'], notes: [['Writing night / 7pm', 'Bring a pen and', 'your own handwriting.'], ['Open studio / 3pm', 'Make a font from', 'six little letters.']], dinner: ['my', 'own', 'hand', 'writing'], quote: ['Every letter', 'I write is a', 'little piece', 'of me.'], cal: ['The day my', 'handwriting became a font'], vibe: ['made', 'by', 'my', 'hand'] };
  const FR = 'var(--fR)', FB = 'var(--fB)', HV = "'Helvetica Neue',Helvetica,Arial,sans-serif";
  const H = (t, s, x = '') => `<span class="hv" style="font-size:${s}cqw;${x}">${t}</span>`;
  const F = (t, s, x = '', f = FR, cls = '', mx = '') => `<span class="ff ${cls}" ${mx ? `data-max="${mx}"` : ''} style="font-family:${f};font-size:${s}cqw;${x}">${t}</span>`;
  const G = (c, light) => `${GRAIN(light, light ? .16 : .22, .9)} 0 0/180px 180px,${c}`;
  const tile = (bg, ink, inner, cap) => `<figure class="mk s2"><div class="mkc sp2" style="aspect-ratio:4/5;background:${bg};color:${ink}">${inner}</div><figcaption><b>${cap}</b><span>4:5</span></figcaption></figure>`;
  const T = [];
  // 1 kitchen party: big blue sans, red rules, circled dates, handwritten names
  { const R = '#e2231a', B = '#5aa6e6';
    T.push(tile(G('#f7f6f2', false), R,
      `<div class="a" style="left:6%;top:4%;display:flex;flex-direction:column;line-height:1">${F(esc(nm), 5, 'line-height:1', FR)}${H('STUDIO', 3.2, 'font-weight:800;letter-spacing:.02em')}</div>
       <div class="a" style="right:6%;top:4.5%;text-align:right">${H('SUNDAY<br>KITCHEN PARTY', 3.2, 'font-weight:800;line-height:1.05')}</div>
       <div class="a" style="left:4%;right:4%;top:12%;bottom:8%;display:grid;align-content:space-between;text-align:center;color:${B};font-family:${HV};font-weight:800;font-size:27cqw;line-height:.82;letter-spacing:-.03em;transform:scaleX(.6);transform-origin:center">${['SUNDAY', 'KITCHEN', 'PARTY'].map(w => `<span>${w}</span>`).join('')}</div>
       <svg class="a" viewBox="0 0 100 125" preserveAspectRatio="none" style="left:0;top:0;width:100%;height:100%" fill="none" stroke="${R}" stroke-width=".35"><rect x="12" y="14" width="76" height="40"/><rect x="12" y="58" width="76" height="45"/>
        <ellipse cx="31" cy="23" rx="16" ry="6"/><ellipse cx="68" cy="23" rx="16" ry="6"/><ellipse cx="31" cy="66" rx="16" ry="6"/><path d="M28 30L34 16M65 30L71 16M28 73L34 59"/></svg>
       ${[[31, 18.4, '09/02'], [68, 18.4, '09/03'], [31, 61.4, '09/04']].map(([x, y, d]) => `<div class="a" style="left:${x}%;top:${y}%;transform:translateX(-50%);font-family:${HV};font-weight:500;font-size:7.6cqw;letter-spacing:-.02em;color:${R};transform:translateX(-50%) scaleX(.85)">${d}</div>`).join('')}
       <div class="a" style="left:16%;top:34%;transform:rotate(-14deg)">${F(esc(K.names[0]), 7.5, 'line-height:1', FR)}</div>
       <div class="a" style="left:52%;top:40%;transform:rotate(-14deg)">${F(esc(K.names[1]), 7.5, 'line-height:1', FR)}</div>
       <div class="a" style="left:46%;top:82%;transform:rotate(-14deg)">${F(esc(K.names[2]), 7.5, 'line-height:1', FR)}</div>
       <div class="a" style="left:6%;right:6%;bottom:2.4%;text-align:center">${H('09/02 &amp; 09/03 featuring two home cooks, noon to 9 pm · 09/04 open kitchen, until sold out · Design FFFonts 2026', 1.6, 'font-weight:700')}</div>`, 'Kitchen party'));
  }
  // 2 upcoming events: rust, cream Helvetica, dotted rows, handwritten notes, line drawings
  { const BG = '#b23a1f', C = '#f4e9dc', days = ['WED', 'THU', 'FRI', 'SAT', 'SUN'];
    const glass = (x, y, s, r) => `<svg class="a" viewBox="0 0 40 60" style="left:${x}%;top:${y}%;width:${s}%;transform:rotate(${r}deg)" fill="none" stroke="${C}" stroke-width="1.3" stroke-linecap="round"><path d="M4 6 Q20 2 36 6 Q30 24 20 26 Q10 24 4 6Z"/><path d="M20 26 L19 50"/><path d="M10 52 Q19 48 28 52 Q19 56 10 52"/><path d="M12 10 Q14 16 16 18"/></svg>`;
    T.push(tile(G(BG, true), C,
      `<div class="a" style="left:6%;top:4%">${H('UPCOMING<br>EVENTS', 5.6, 'line-height:.95;font-weight:400')}</div><div class="a" style="right:6%;top:2.6%">${H('APR', 15, 'font-weight:500;letter-spacing:-.03em;line-height:1')}</div>
       <div class="a" style="left:6%;right:6%;top:20%;bottom:10%;display:grid;grid-template-rows:repeat(5,1fr)">${[12, 13, 14, 15, 16].map((d, i) => `<div style="display:flex;justify-content:space-between;align-items:start;border-top:${i ? '.35cqw dotted ' + C : '0'};padding-top:.8cqw">${H(String(d), 13, 'font-weight:500;letter-spacing:-.04em;line-height:.9')}${H(days[i], 3.2, 'margin-top:1.4cqw')}</div>`).join('')}</div>
       <div class="a" style="left:24%;top:35%;transform:rotate(-5deg)">${K.notes[0].map(l => F(esc(l), 4.1, 'display:block;line-height:1.25')).join('')}</div>
       <div class="a" style="left:38%;top:65%;transform:rotate(-5deg)">${K.notes[1].map(l => F(esc(l), 4.1, 'display:block;line-height:1.25')).join('')}</div>
       ${glass(81, 37, 8, 0)}${glass(27, 63, 8, -12)}
       <div class="a" style="left:6%;right:6%;bottom:3%;display:flex;justify-content:space-between">${H(esc(nm.toUpperCase()) + '<br>WINE BAR', 2.8, 'letter-spacing:.06em;line-height:1.1')}${H('123 MAIN STREET<br>BROOKLYN, NY', 2.8, 'letter-spacing:.06em;line-height:1.1;text-align:right')}</div>`, 'Event calendar'));
  }
  // 3 pop up dinner: grey paper, solid block, big handwritten words overlapping
  { const BG = '#e4e1db', RD = '#c43d22', BLK = '#262626';
    T.push(tile(G(BG, false), BLK,
      `<div class="a" style="left:3%;top:9%;width:56%;height:68%;background:${G(BLK, true)}"></div>
       <div class="a" style="left:10%;top:9.5%;transform:translateY(-120%)">${H('AT MOTHER’S KITCHEN', 2.3, `color:${RD}`)}</div>
       <div class="a" style="right:6%;top:4%;text-align:right">${H('<b>TABLE</b> SERIES <b>VOL.6</b><br>WITH <b>CHEF MAYA</b>', 2.5, 'line-height:1.15')}</div>
       <div class="a" style="left:26%;right:0;top:17%;color:${RD};display:grid">${K.dinner.map((w, i) => F(esc(w), 15, `display:block;line-height:1.02;margin-left:${[2, -14, 4, -2][i]}cqw`, FR, 'nofit')).join('')}</div>
       <div class="a" style="left:6%;bottom:4%">${H('<b>6 courses</b> tasting menu<br>$45 pp w/ <b>welcome drink</b><br><b>12 Jan //</b> 7:30 – 10 pm<br><b>limited spots</b> · book in advance', 2.6, 'line-height:1.25')}</div>
       <div class="a" style="right:6%;bottom:4%">${F('@ ' + esc(nm.toLowerCase().replace(/\s+/g, '')), 3.6, `color:${RD}`)}</div>`, 'Pop-up dinner'));
  }
  // 4 notebook page: torn holes, Helvetica header, red handwritten quote, two columns
  { const RD = '#e3261c', INK = '#1a1a1a', PG = '#f8f7f4';
    T.push(tile(G(PG, false), INK,
      `<div class="a" style="left:2%;top:1.5%;right:2%;bottom:1.5%;background:${PG};box-shadow:0 0 0 1px rgba(0,0,0,.08)"></div>
       <div class="a" style="left:3.2%;top:3%;bottom:3%;width:4%;display:flex;flex-direction:column;justify-content:space-between">${Array.from({ length: 22 }, () => `<i style="display:block;width:3.4cqw;height:2cqw;border-radius:2cqw;background:${INK}1a"></i>`).join('')}</div>
       <div class="a" style="left:12%;right:6%;top:7%;display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:2cqw">${H('( The Place )<br><br>' + esc(nm) + ' Club<br>“More than words”', 3.1, 'line-height:1.15')}${H('April 2026<br>Le Dîner', 2.1, 'line-height:1.2')}${H('Lisbon<br>(Portugal)', 2.1, 'line-height:1.2')}</div>
       <div class="a" style="left:16%;right:8%;top:30%;color:${RD};transform:rotate(-5deg)">${K.quote.map((l, i) => F(esc(l), 8.6, `display:block;line-height:1.12;margin-left:${[0, 2, 0, 3][i]}cqw`)).join('')}</div>
       <div class="a" style="left:52%;top:70%">${H('In handwriting<br>we trust<br><br>Vol. 001', 2.1, 'line-height:1.2')}</div>
       <div class="a" style="left:12%;right:6%;bottom:5%;display:grid;grid-template-columns:1fr 1fr;gap:4cqw">${H('A font made from a few written letters. It keeps the wobble, the uneven loops and the pressure of a real pen, so every page still feels like it was written by someone.', 1.8, 'line-height:1.3')}${H('Set the headline in the hand and the details in Helvetica Neue. One voice talks, the other keeps time. Together they read like a note left on the table.', 1.8, 'line-height:1.3')}</div>`, 'Notebook page'));
  }
  // 5 calendar: beige, handwritten line, day grid, scribbled circle
  { const BG = '#e2ded6', BL = '#1b2bb8', GR = '#2a2a2a', days = ['TUESDAY', 'WEDNESDAY', 'THURSDAY'];
    T.push(tile(G(BG, false), GR,
      `<div class="a" style="left:10%;right:10%;top:13%;text-align:center;color:${BL}">${F(esc(K.cal[0]), 8, 'display:block;line-height:1.1')}${F(esc(K.cal[1]), 8, 'display:block;line-height:1.1')}<svg viewBox="0 0 100 4" style="display:block;width:44%;margin:.4cqw 0 0 50%;height:1.2cqw" fill="none" stroke="${BL}" stroke-width="1.2"><path d="M0 2.6 Q50 .6 100 1.4"/></svg></div>
       <div class="a" style="left:0;right:0;top:40%;height:24%;border-top:1px solid rgba(0,0,0,.2);border-bottom:1px solid rgba(0,0,0,.2)"></div>
       <div class="a" style="left:0;right:0;top:44%;border-top:1px solid rgba(0,0,0,.2)"></div>
       <div class="a" style="left:18%;right:18%;top:40%;height:24%;display:grid;grid-template-columns:repeat(3,1fr)">${['31', '01', '02'].map((d, i) => `<div style="border-left:1px solid rgba(0,0,0,.2);${i === 2 ? 'border-right:1px solid rgba(0,0,0,.2);' : ''}padding:0 2cqw"><div style="height:16.6%;display:grid;place-items:center">${H(days[i], 1.8)}</div>${H(d, 7.5, 'font-weight:300;display:block;margin-top:1.4cqw;letter-spacing:-.02em')}${i === 1 ? H(esc(nm.toUpperCase()) + '<br>LAUNCH<br>DAY', 2.3, 'font-weight:700;display:block;margin-top:1cqw;line-height:1.05') : ''}</div>`).join('')}</div>
       <svg class="a" viewBox="0 0 100 125" preserveAspectRatio="none" style="left:0;top:0;width:100%;height:100%" fill="none" stroke="${BL}" stroke-width=".55" stroke-linecap="round">${scribble(50, 55, 13, 12.5, 7, 1.14, -12)}</svg>
       <div class="a" style="left:0;right:0;bottom:7%;text-align:center">${H(esc(nm.toLowerCase()), 5.4, `font-weight:700;color:${BL};letter-spacing:-.02em`)}</div>`, 'Launch calendar'));
  }
  // 6 who we vibe with: big tilted handwriting, bold Helvetica paragraph on top
  { const BG = '#e9e9e7', BL = '#2f3df0', INK = '#1b1b1b';
    T.push(tile(G(BG, false), INK,
      `<div class="a" style="left:6%;right:6%;top:4.5%;display:flex;justify-content:space-between">${H('EST.', 2.1, 'font-weight:700')}${H('BRANDING ✱ HANDWRITTEN TYPE', 2.1, 'font-weight:700')}${H('2026', 2.1, 'font-weight:700')}</div>
       <div class="a" style="left:-2%;top:28%;color:${BL};transform:rotate(-8deg)">${F(esc(K.vibe[0]), 24, 'line-height:1', FB, 'nofit', .46)}</div>
       <div class="a" style="left:58%;top:24%;color:${BL};transform:rotate(-8deg)">${F(esc(K.vibe[1]), 24, 'line-height:1', FB, 'nofit', .46)}</div>
       <div class="a" style="left:-4%;top:66%;color:${BL};transform:rotate(-8deg)">${F(esc(K.vibe[2]), 24, 'line-height:1', FB, 'nofit', .46)}</div>
       <div class="a" style="left:56%;top:60%;color:${BL};transform:rotate(-8deg)">${F(esc(K.vibe[3]), 24, 'line-height:1', FB, 'nofit', .46)}</div>
       <div class="a" style="left:0;right:0;top:27%;text-align:center">${H('WHO WE WRITE FOR', 2.4, 'font-family:ui-monospace,Menlo,monospace;letter-spacing:.06em')}</div>
       <div class="a" style="left:22%;right:22%;top:40%;text-align:center">${H('Makers, parents, small brands with big personality, the ones who sign birthday cards by hand and keep the notes their kids leave on the fridge.', 3.4, 'font-weight:600;line-height:1.08;letter-spacing:-.02em')}</div>
       <div class="a" style="left:0;right:0;bottom:4.5%;text-align:center">${H(esc(nm.toUpperCase()), 2.4, 'font-weight:800')}</div>`, 'Manifesto'));
  }
  // 7 yellow gig poster: heavy condensed Helvetica, red details, handwritten tagline
  { const Y = '#f3ef6a', BK = '#141414', RD = '#e0261b', T2 = EDK2[e.id] || EDK2.mine;
    T.push(`<figure class="mk s3"><div class="mkc sp2" style="aspect-ratio:4/5;background:${G(Y, false)};color:${BK}">
      <div class="a" style="left:5%;right:5%;top:4%;display:flex;justify-content:space-between">${H(esc(nm.toUpperCase()) + ' <small style="font-size:.6em">×</small> FRIENDS', 2.6, 'font-weight:800;letter-spacing:-.01em;transform:scaleX(.85);transform-origin:left')}${H('PRESENT', 2.6, 'font-weight:800;transform:scaleX(.85);transform-origin:right')}</div>
      <div class="a" style="left:5%;top:11%;display:grid;grid-template-columns:auto auto;gap:0 9cqw;color:${RD}">${H('FREE<br>ICED COFFEE<br>4PM - 5PM', 1.9, 'line-height:1.12')}${H('$5 TAP<br>COCKTAILS &amp; BEER<br><br>$4<br>SNACKS', 1.9, 'line-height:1.12')}</div>
      <div class="a" style="right:7%;top:20%;width:22%;aspect-ratio:2/1;border:.3cqw solid ${BK};border-radius:50%;display:grid;place-items:center;text-align:center">${H('FEAT.<br>' + esc(T2.dj), 2.2, 'line-height:1.05')}</div>
      <div class="a" style="left:4%;right:4%;top:34%;font-family:${HV};font-weight:900;font-size:21cqw;line-height:.86;letter-spacing:-.03em;transform:scaleX(.62);transform-origin:left top;width:161%">${T2.big.map(w => `<div>${esc(w)}</div>`).join('')}</div>
      <div class="a" style="left:7%;top:83%;color:${RD};transform:rotate(-4deg)">${F(esc(T2.tag), 7.4, 'line-height:1', FR, '', .8)}</div>
      <div class="a" style="left:5%;right:5%;bottom:3.5%;display:flex;justify-content:space-between">${H('EVERY SATURDAY', 2.3)}${H('4PM TILL LATE', 2.3)}${H(esc(T2.place), 2.3)}</div>
    </div><figcaption><b>Gig poster</b><span>4:5</span></figcaption></figure>`);
  }
  // 8 house party: laid out on the reference's A-size grid (675 x 955), own illustration and copy
  { const CR = '#ece6d8', GN = '#1f9a45', BK = '#151515', T2 = EDK2[e.id] || EDK2.mine;
    const hv = `font-family:'Helvetica Neue',Helvetica,Arial,sans-serif`, hw = `font-family:${FR}`;
    const word = (w, y) => `<text x="44" y="${y}" style="${hv};font-weight:500;font-size:152px;letter-spacing:-5px" fill="${GN}" textLength="${Math.min(590, 101 * w.length)}" lengthAdjust="spacingAndGlyphs">${esc(w)}</text>`;
    const cell = (x, y, t, max) => `<text x="${x}" y="${y}" style="${hw};font-size:25px" fill="${BK}" ${t.length > max ? `textLength="${max * 14}" lengthAdjust="spacingAndGlyphs"` : ''}>${esc(t.toUpperCase())}</text>`;
    const lab = (x, y, t) => `<text x="${x}" y="${y}" style="${hv};font-weight:500;font-size:13px" fill="${GN}">${t}</text>`;
    const hand = `<path d="M30 602 Q25 505 30 410 Q32 384 60 382 L150 380 Q200 378 214 396 Q222 414 200 424 L162 426 L232 432 Q262 438 256 456 Q250 470 222 466 L244 470 Q274 478 266 497 Q258 510 230 504 L248 510 Q272 518 262 537 Q252 549 226 542 L234 548 Q252 558 242 573 Q232 583 206 576 L134 574 Q118 576 118 592 L120 612 Q70 620 30 602 Z" fill="${CR}" stroke="${BK}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M162 426 Q192 446 222 466 M172 476 Q202 490 230 504 M178 514 Q206 528 226 542 M182 554 Q196 566 206 576" fill="none" stroke="${BK}" stroke-width="2.4" stroke-linecap="round"/>`;
    T.push(`<figure class="mk s3"><div class="mkc sp2" style="aspect-ratio:675/955;background:${G(CR, false)};color:${GN}">
      <svg viewBox="0 0 675 955" style="position:absolute;inset:0;width:100%;height:100%">
        ${word(T2.house[0], 150)}${word(T2.house[1], 288)}
        <g transform="rotate(-16 588 142)" fill="none" stroke="${GN}"><circle cx="588" cy="142" r="56" stroke-width="3"/><path d="M536 124 H640 M536 160 H640" stroke-width="2"/>
          <defs><path id="hpT${e.id}" d="M546 142 A42 42 0 0 1 630 142"/><path id="hpB${e.id}" d="M542 146 A46 46 0 0 0 634 146"/></defs>
          <text style="${hv};font-size:15px;letter-spacing:2px" fill="${GN}" stroke="none"><textPath href="#hpT${e.id}" startOffset="50%" text-anchor="middle">${esc(T2.house[0].slice(0, 6))}</textPath></text>
          <text style="${hv};font-size:15px;letter-spacing:2px" fill="${GN}" stroke="none"><textPath href="#hpB${e.id}" startOffset="50%" text-anchor="middle" dominant-baseline="hanging">${esc(T2.house[1].slice(0, 6))}</textPath></text>
          <text x="566" y="148" style="${hv};font-size:10px" fill="${GN}" stroke="none">VOL#</text><text x="598" y="156" style="${hw};font-size:40px" fill="${GN}" stroke="none">1</text></g>
        <g><circle cx="262" cy="330" r="106" fill="${BK}"/>
          <path d="M200 262 Q232 246 262 252 M178 300 Q190 280 214 270 M300 410 Q326 398 344 372 M320 286 Q338 300 346 330 M222 402 Q246 418 286 414" fill="none" stroke="${CR}" stroke-width="7" stroke-linecap="round" opacity=".85"/>
          <circle cx="262" cy="330" r="32" fill="${CR}" stroke="${BK}" stroke-width="3"/><circle cx="262" cy="330" r="5" fill="${BK}"/></g>
        <g fill="none" stroke="${BK}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M372 288 Q372 404 440 408 Q508 404 508 288 Z" fill="${CR}"/><path d="M375 330 Q388 400 440 404 Q492 400 505 330 Q440 340 375 330 Z" fill="${BK}" stroke="none"/><ellipse cx="440" cy="288" rx="68" ry="9"/><path d="M440 408 L440 612"/><path d="M402 616 Q440 606 478 616"/></g>
        ${hand}<g transform="translate(675 0) scale(-1 1)">${hand}</g>
        <text x="612" y="702" text-anchor="end" style="${hv};font-weight:500;font-size:128px;letter-spacing:-5px" fill="${GN}">${esc(T2.date)}</text>
        <text x="50" y="768" style="${hv};font-weight:500;font-size:22px" fill="${GN}" textLength="560" lengthAdjust="spacingAndGlyphs">GOOD DRINKS — GOOD TUNES — GOOD FOOD</text>
        <g fill="none" stroke="${GN}" stroke-width="2"><rect x="47" y="790" width="563" height="116"/><path d="M47 830 H610 M47 868 H610 M328 790 V830 M328 868 V906"/></g>
        ${lab(56, 814, 'TIME')}${lab(337, 814, 'MUSIC BY')}${lab(56, 853, 'DRINKS')}${lab(337, 892, 'FOOD')}
        ${cell(118, 818, T2.time, 13)}${cell(420, 818, T2.music, 12)}${cell(128, 857, T2.drinks, 30)}${cell(56, 896, T2.extra, 18)}${cell(392, 896, T2.food, 14)}
        <text x="47" y="932" style="${hv};font-weight:800;font-size:13px;letter-spacing:-.3px" fill="${GN}">${esc(nm.toUpperCase())}</text>
        <text x="610" y="934" text-anchor="end" style="${hv};font-size:17px" fill="${GN}">After Hours</text>
      </svg></div><figcaption><b>House party</b><span>A-size</span></figcaption></figure>`);
  }
  return T;
}

async function loadContrast(e) {
  const box = $('#dpanel'); if (!box || DET !== e) return; const fam = famCSS(e);
  ['--fT', '--fR', '--fB'].forEach(k => box.style.setProperty(k, fam));
  const note = $('#mkNote');
  try {
    const base = e.st.pen || 40, heavy = ['Black', 'Bold', 'SemiBold', 'Medium'].map(n => WEIGHTS.find(w => w.name === n)).find(w => base * w.f <= 150) || WEIGHTS.find(w => w.name === 'Medium');
    for (const W of [WEIGHTS.find(w => w.name === 'Thin'), heavy]) {
      const r = await buildWeight(e, W); if (!box.isConnected || DET !== e || $('#detail')._closing) return;
      $('#dpanel').style.setProperty(W.name === 'Thin' ? '--fT' : '--fB', `'${r.family}', var(--ui)`); if (W.name !== 'Thin') $$('#dpanel .wbl').forEach(x => x.textContent = W.name + ' — ' + W.cls);
      if (typeof fitPosters === 'function') fitPosters();
    }
    if (note) note.textContent = 'Thin and Black weights loaded.';
  } catch (x) { console.error(x); if (note) note.textContent = ''; }
}

function mockupSet(e) {
  const f = famCSS(e), id = e.id, nm = esc(e.name || 'Your font');
  if (id === 'morning-crayon') { const P = MK_PAL[id]; return [
    MK.poster(f, P, { w: 'w7', bg: P.a3, ink: P.ink, dot: P.a2, title: 'Saturday<br>Crayon<br>Club', meta: ['No. 07', 'Brooklyn', 'Sat 21 Feb', 'Ages 4–9'], body: 'A slow morning of drawing, glue and too much glitter. Bring an old shirt. We bring the paper, snacks and good music.', big: '9:30', bigcap: 'Free entry', fs: 15.5, bar: true, cap: 'Workshop poster', n: 1 }),
    MK.tee(f, P, { w: 'w5', bg: P.paper, shirt: P.a1, hook: '#9a9a9a', ink: P.ink, text: 'little<br>artist', sub: 'est. 2026', tag: 'Kids tee · lime', tag2: 'Screen print, 1 colour', fs: 11, cap: 'Kids T-shirt', n: 2 }),
    MK.stickers(f, P, { w: 'w5', bg: P.bg, tag: 'Name labels', tag2: 'Die-cut vinyl · 6 per sheet', items: [[8, 18, 40, 26, '999px', P.a1, P.ink, 'Mia', 9, -6], [54, 14, 38, 30, '50%', P.a2, '#fff', 'Hi!', 10, 8], [10, 52, 46, 24, '18px', P.ink, P.a1, 'made by me', 6.4, 4], [60, 54, 32, 30, '50%', P.a3, P.ink, 'art club', 5.4, -10]], cap: 'Sticker sheet', n: 3 }),
    MK.ig(f, P, { w: 'w4', bg: P.a2, ink: '#fff', handle: '@saturdaycrayon', text: 'draw something silly today', foot: 'Daily prompt', fs: 15, ty: 28, cap: 'Instagram post', n: 4 }),
    MK.tote(f, P, { w: 'w3', bg: P.a1, bag: '#f3ead6', ink: P.ink, text: 'made by<br>small<br>hands', fs: 9.5, cap: 'Tote bag', n: 5 }),
  ]; }
  if (id === 'rogue-loop') { const P = MK_PAL[id]; return [
    MK.invite(f, P, { w: 'w5', bg: P.a2, card: P.paper, ink: P.ink, top: 'Together with their families', names: 'Ayu<br>&amp; Bima', line: 'invite you to celebrate their wedding', foot: 'Saturday, 14 March 2026<br>Lisbon · 4 pm', fs: 13, cap: 'Wedding invitation', n: 1 }),
    MK.jar(f, P, { w: 'w4', bg: '#e7dcc6', glass: '#2a2a22', lid: '#b49a64', label: P.paper, ink: P.ink, top: 'Hand poured', text: 'Fig &amp;<br>Dusk', sub: 'Soy candle · 220 g', fs: 7.2, cap: 'Candle label', n: 2 }),
    MK.ig(f, P, { w: 'w3', bg: P.ink, ink: P.paper, handle: '@slowletters', text: 'write it down, slowly', foot: 'Sunday note', fs: 15, ty: 30, cap: 'Instagram post', n: 3 }),
    MK.menu(f, P, { w: 'w7', bg: P.ink, ink: P.paper, rule: 'rgba(247,242,230,.18)', tag: 'Dusk House', tag2: 'From 6 pm', title: 'Evening<br>Menu', body: 'Small plates and slow drinks, written fresh on the board every night.', items: [['Tempe crisps', 'chili lime, kaffir leaf', '38'], ['Burnt corn', 'miso butter, scallion', '42'], ['Grilled fish', 'sambal matah, rice', '86'], ['Pandan panna cotta', 'palm sugar, coconut', '45']], fs: 12, cap: 'Café menu board', n: 4 }),
    MK.cup(f, P, { w: 'w5', bg: '#e9e1d0', lid: '#2a2a22', cupc: P.paper, sleeve: P.a1, ink: P.paper, text: 'slow<br>mornings', tag: 'Takeaway cup · 12 oz', tag2: 'Kopi Senja', tag3: 'Since 2019', fs: 6, cap: 'Coffee cup', n: 5 }),
  ]; }
  if (id === 'market-marker') { const P = MK_PAL[id]; return [
    MK.poster(f, P, { w: 'w7', bg: P.a2, ink: P.a1, dot: P.a3, title: 'LOUD<br>NIGHT', meta: ['Vol. 12', 'Main Street', 'Fri 06 Mar', '19:00 →'], body: 'Four bands, one tiny room, zero dress code. Doors open at seven, first set at eight. Bring earplugs and a friend.', big: '50K', bigcap: 'At the door', fs: 30, ty: 24, r: 70, cx: 236, cy: 300, bar: true, cap: 'Gig poster', n: 1 }),
    MK.sign(f, P, { w: 'w5', bg: P.bg, board: '#1d1d1b', string: '#8a7d63', ink: '#f6f3ec', text: 'FRESH<br>MANGO', sub: 'Harum manis · per kg', priceT: '25K', price: P.a2, fs: 10.5, cap: 'Market price sign', n: 2 }),
    MK.tote(f, P, { w: 'w4', bg: P.a1, bag: '#efe6d2', ink: P.ink, text: 'MARKET<br>DAY', sub: 'Every Sunday · 7–11', fs: 12, cap: 'Tote bag', n: 3 }),
    MK.cup(f, P, { w: 'w4', bg: P.paper, lid: '#141414', cupc: '#fff', sleeve: P.a3, ink: '#fff', text: 'HOT<br>COFFEE', tag: 'Paper cup · 8 oz', tag2: 'Warung Kopi', tag3: 'No. 03', fs: 6, cap: 'Coffee cup', n: 4 }),
    MK.ig(f, P, { w: 'w4', bg: P.a1, ink: P.a2, handle: '@marketmarker', text: 'NEW DROP THIS FRIDAY', foot: 'Limited run', fs: 15, ty: 24, cap: 'Instagram post', n: 5 }),
  ]; }
  const P = MK_PAL.mine; return [
    MK.tee(f, P, { w: 'w5', bg: P.paper, shirt: P.a1, hook: '#9a9a9a', ink: P.ink, text: nm, sub: 'handwritten', tag: 'Kids tee', tag2: 'Your handwriting, printed', fs: 9, cap: 'T-shirt', n: 1 }),
    MK.poster(f, P, { w: 'w7', bg: P.a3, ink: P.ink, dot: P.a2, title: 'hello,<br>this is<br>my hand', meta: ['No. 01', 'Made with', 'FFFonts', '2026'], body: `Every letter on this poster is set in ${e.name || 'your font'}, built from a few letters written by hand.`, big: 'Aa', bigcap: 'OpenType', fs: 15, bar: true, cap: 'Poster', n: 2 }),
    MK.stickers(f, P, { w: 'w5', bg: P.bg, tag: 'Name labels', tag2: 'Die-cut vinyl', items: [[8, 18, 42, 26, '999px', P.a1, P.ink, nm, 6, -6], [56, 14, 36, 30, '50%', P.a2, '#fff', 'Hi!', 10, 8], [10, 52, 46, 24, '18px', P.ink, P.a1, 'made by me', 6.4, 4], [60, 54, 32, 30, '50%', P.a3, P.ink, 'yay', 8, -10]], cap: 'Sticker sheet', n: 3 }),
    MK.ig(f, P, { w: 'w4', bg: P.a2, ink: '#fff', handle: '@myhand', text: 'a font made from my own handwriting', foot: 'New font', fs: 12, ty: 26, cap: 'Instagram post', n: 4 }),
    MK.tote(f, P, { w: 'w3', bg: P.a1, bag: '#f3ead6', ink: P.ink, text: 'written<br>by hand', fs: 9.5, cap: 'Tote bag', n: 5 }),
  ];
}

/* ================= detail (full-screen view) ================= */
const LANGS = ['Indonesian', 'Malay', 'Javanese and Sundanese (Latin)', 'English', 'Dutch', 'German', 'French', 'Spanish', 'Portuguese', 'Italian', 'Swedish', 'Norwegian', 'Danish', 'Finnish', 'Polish', 'Czech', 'Slovak', 'Hungarian', 'Romanian', 'Turkish', 'Croatian', 'Slovenian', 'Latvian', 'Lithuanian', 'Esperanto'];
const TABS = [['test', 'Test'], ['weights', 'Weights'], ['mockups', 'Mockups'], ['custom', 'Customize'], ['glyphs', 'Glyphs'], ['metrics', 'Metrics'], ['features', 'Features'], ['languages', 'Languages'], ['specs', 'Specs'], ['use', 'How to use'], ['license', 'License']];
let DET = null, disposeCustom;
const detailObservers = [];
function releaseDetail() {
  for (const observer of detailObservers.splice(0)) observer.disconnect();
  window.fitPosters = null; disposeCustom?.(); disposeCustom = null;
}
let MORPH = null;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function coverRect(id) { const c = $(`#fan .fcard[data-f="${id}"] .cov`); if (!c || $('#stage').dataset.mode !== 'home') return null; const r = c.getBoundingClientRect(); return r.width ? r : null; }
function morphOpen(D, from) {
  $('#dScrim').hidden = false;
  if (calm()) return;
  if (!from || !from.el.isConnected || !from.el.offsetWidth) { $('#dScrim').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 }); return; }
  const r = from.el.getBoundingClientRect(), d = D.getBoundingClientRect(), C = COVER[from.id];
  const ghost = document.createElement('div'); ghost.className = 'dghostw';
  ghost.style.cssText = `left:${d.left}px;top:${d.top}px;width:${d.width}px;height:${d.height}px`;
  const gi = document.createElement('div'); gi.className = 'cov dghost'; gi.style.cssText = `background:${C.bg};color:${C.ink};position:absolute;left:0;top:0;width:${r.width}px;height:${r.height}px;transform-origin:0 0;transform:scale(${d.width / r.width},${d.height / r.height})`; gi.innerHTML = C.html(famCSS(from.id === 'draft' ? draft : FONTS.get(from.id)));
  ghost.append(gi); document.body.append(ghost);
  const T = `translate(${r.left - d.left}px,${r.top - d.top}px) scale(${r.width / d.width},${r.height / d.height})`;
  const ease = 'cubic-bezier(.22,.9,.24,1)', opt = { duration: 360, easing: ease };
  D.animate([{ transform: T, borderRadius: '60px' }, { transform: 'none', borderRadius: '28px' }], opt);
  ghost.animate([{ transform: T, borderRadius: '60px' }, { transform: 'none', borderRadius: '28px' }], opt);
  ghost.animate([{ opacity: 1 }, { opacity: 1, offset: .3 }, { opacity: 0 }], { duration: 360, easing: 'ease-out', fill: 'forwards' }).onfinish = () => ghost.remove();
  $('#dScrim').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
}
function morphClose(D, id, done) {
  const r = id && coverRect(id), C = COVER[id];
  if (calm()) { done(); return; }
  const sc = $('#dScrim').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' });
  if (calm() || !r || !C) { const a = D.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.98)' }], { duration: calm() ? 1 : 220, fill: 'forwards' }); a.onfinish = () => { a.cancel(); sc.cancel(); done(); }; return; }
  const d = D.getBoundingClientRect();
  const ghost = document.createElement('div'); ghost.className = 'cov dghost'; ghost.style.cssText = `background:${C.bg};color:${C.ink}`; ghost.innerHTML = C.html(famCSS(id === 'draft' ? draft : FONTS.get(id))); D.append(ghost);
  ghost.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'forwards', easing: 'ease-in' });
  const a = D.animate([{ transform: 'none', borderRadius: '28px' }, { transform: `translate(${r.left - d.left}px,${r.top - d.top}px) scale(${r.width / d.width},${r.height / d.height})`, borderRadius: '60px' }], { duration: 260, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' });
  a.onfinish = () => { a.cancel(); sc.cancel(); ghost.remove(); done(); };
}
function openDetail(id) { closePanels(); if (location.hash !== '#font-' + id) location.hash = 'font-' + id; else route(); }
function closeDetail() {
  const D = $('#detail'); if (D.hidden || D._closing) return; D._closing = true; releaseDetail(); const id = DET ? DET.id : null;
  if (location.hash.startsWith('#font-')) history.replaceState(null, '', location.pathname + location.search);
  morphClose(D, id, () => { D.hidden = true; D._closing = false; $('#dScrim').hidden = true; DET = null; D.replaceChildren(); if (location.hash.startsWith('#font-')) route(); });
}
function route() { const h = location.hash.slice(1); if (h.startsWith('font-')) showDetail(h.slice(5)); else if (!$('#detail').hidden) closeDetail(); }
window.addEventListener('hashchange', route);
$('#dScrim').addEventListener('click', closeDetail);
$('#logo').addEventListener('click', () => { closeAll(); setMode('home'); renderList(); });
async function showDetail(id) {
  const D = $('#detail'); if (D._closing) return; releaseDetail(); const wasHidden = D.hidden; D.hidden = false; if (wasHidden) { const hb = headBg({ id, color: (PRESETS.find(p => p.id === id) || MINE.find(r => r.id === id) || {}).color }); D.innerHTML = `<div class="dhead" style="background:${hb.bg};color:${hb.ink};min-height:150px"></div>`; morphOpen(D, MORPH && MORPH.id === id ? MORPH : null); } MORPH = null;
  if (id !== 'draft' && !FONTS.get(id) && !storeReady) { D.innerHTML = `<div class="dpanel"><p>Loading font…</p></div>`; await storeP; }
  if (id === 'draft' && isReady()) await flushDraft();
  const e = id === 'draft' ? (draft.family ? draft : null) : FONTS.get(id) || await openMine(id);
  if (location.hash !== '#font-' + id) return;
  if (!e) { D.innerHTML = `<button class="dclose" id="dBack" aria-label="Close details">${icon('x', 17)}</button><div class="dhead" style="background:var(--soft)"><h2>Font not found</h2><p class="muted">It may have been deleted, or saved in another browser.</p></div>`; $('#dBack').addEventListener('click', closeDetail); return; }
  if (!e.full) { const hb = headBg(e); D.innerHTML = `<button class="dclose" id="dBack" aria-label="Close details">${icon('x', 17)}</button><div class="dhead" style="background:${hb.bg};color:${hb.ink}"><p style="font-size:22px">Preparing ${esc(e.name)}…</p></div>`; $('#dBack').addEventListener('click', closeDetail); }
  try { await ensureFull(e); } catch (err) { if (location.hash !== '#font-' + id) return; console.error(err); D.innerHTML = `<button class="dclose" id="dBack" aria-label="Close details">${icon('x', 17)}</button><div class="dhead" style="background:var(--soft)"><h2>This font could not be built</h2></div>`; $('#dBack').addEventListener('click', closeDetail); return; }
  if (location.hash.slice(1) !== 'font-' + id) return;
  DET = e; renderDetail(e); $('#dBack').focus({ preventScroll: true });
}
function headBg(e) { const C = COVER[e.id]; return C ? { bg: C.bg, ink: C.ink } : { bg: e.color || '#e7f7d2', ink: '#141414' }; }
function makeMyVersion(e) {
  closeDetail(); setMode('home'); closePanels();
  S.base = e.st.base || 'print'; S.over = { wobble: e.st.wobble, texture: e.st.texture, width: e.st.width }; S.editingId = null;
  if (e.st.pen > 95) S.pen = 'spidol'; else if (e.st.pen < 45) S.pen = 'pensil'; else S.pen = 'pulpen';
  renderPens(); changed(); renderAll();
  enterWrite();
  toast(`Write your own letters. Gaps get filled in ${e.name}'s style.`);
}
const minPt = pen => Math.ceil(0.8 / (pen / 1000 * 0.3528));
function glyphGroups(res) {
  const have = new Set(); for (const n of res.names) { const g = res.glyphs[n]; if (g && g.uni && g.uni.length) have.add(g.ch); }
  const f = arr => arr.filter(c => have.has(c)), punct = TK.ASCII.filter(c => !/[A-Za-z0-9]/.test(c)).concat(TK.PUNCT);
  return [['Capitals', f(UP)], ['Lowercase', f(LOW)], ['Numbers', f(DIG)], ['Punctuation and symbols', f(punct)], ['Accented and special letters', f(TK.LATIN1.concat(TK.EXTA))]].filter(g => g[1].length);
}
const gName = (res, ch) => res.names.find(n => res.glyphs[n] && res.glyphs[n].ch === ch && !n.includes('.alt'));
function renderDetail(e) {
  const r = e.res, i = r.info, isMine = e.kind === 'mine';
  $('#detail').innerHTML = `<button class="dclose" id="dBack" aria-label="Close details" title="Close">${icon('x', 17)}</button><div class="dscroll" id="dscroll">
  <div class="dhead${/^#(f1ead2|b4e86f)$/i.test(headBg(e).ink) ? ' dk' : ''}" style="background:${headBg(e).bg};color:${headBg(e).ink};--hk:${headBg(e).ink}">
    <div><h1 class="dname" style="font-family:${famCSS(e)}">${esc(e.name)}</h1><p class="dmeta">Handwritten font · by ${esc(e.designer || 'FFFonts')} · ${isMine ? 'made ' + fdate(e.created || Date.now()) + ' · ' : ''}version 1.000 · 6 weights · ${num(i.glyphCount)} glyphs</p></div>
    <div class="dact"><button class="pill acc" id="dTryIt">${icon('type', 14)}Try it</button><button class="pill" id="dCust">${icon('sliders', 14)}Customize</button>${isMine ? `<button class="pill" id="dEdit">${icon('pen', 14)}Edit letters</button>` : e.id === 'draft' ? `<button class="pill" id="dTry">${icon('save', 14)}${S.editingId ? 'Update saved font' : 'Save font'}</button>` : `<button class="pill" id="dMine">${icon('pen', 14)}Make my version</button>`}<span class="dsep"></span><button class="pill ghost" id="dDl">${icon('download', 14)}.otf</button><button class="pill ghost" id="dPdf">${icon('file', 14)}PDF guide</button>${isMine ? `<button class="pill ghost" id="dDel">${icon('trash', 14)}Delete</button>` : ''}</div>
  </div>
  <div class="dbody"><nav class="dnav" aria-label="Font sections">${TABS.map(([k, l], n) => `<button data-tab="${k}" aria-current="${n === 0}"><i>${String(n + 1).padStart(2, '0')}</i>${l}</button>`).join('')}</nav>
  <div class="dpanel" id="dpanel"></div></div></div>`;
  $('#dBack').addEventListener('click', closeDetail);
  const goTab = t => { const s = $('#ds-' + t); if (s) s.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); };
  $('#dTryIt').addEventListener('click', () => { goTab('test'); const ta = $('#tArea'); if (ta) { ta.focus({ preventScroll: true }); ta.select(); } });
  $('#dCust').addEventListener('click', () => goTab('custom'));
  if ($('#dMine')) $('#dMine').addEventListener('click', () => makeMyVersion(e));
  $('#dDl').addEventListener('click', () => downloadOTF(e.id, $('#dDl')));
  $('#dPdf').addEventListener('click', () => makePDF(e, $('#dPdf')));
  if (isMine) {
    $('#dEdit').addEventListener('click', () => { closeDetail(); editFont(e.id); });
    $('#dDel').addEventListener('click', () => { $('#cfText').textContent = `${e.name} will be removed from My fonts. Any .otf you already downloaded stays on your device.`; $('#cfOvl').hidden = false; $('#cfYes').onclick = async () => { $('#cfOvl').hidden = true; await store.del(e.id); MINE = MINE.filter(x => x.id !== e.id); if (e.face) document.fonts.delete(e.face); FONTS.delete(e.id); if (S.editingId === e.id) { S.editingId = null; saveDraftSoon(); } if (CUR === e.id) { CUR = PRESETS[0].id; setMode('home'); } renderAll(); updateCounts(); toast('Font deleted.'); closeDetail(); }; });
  } else if ($('#dTry')) $('#dTry').addEventListener('click', () => { closeDetail(); openSave(); });
  $$('.dnav [data-tab]').forEach(b => b.addEventListener('click', () => goTab(b.dataset.tab)));
  showAll(e);
  const io = new IntersectionObserver(ents => { for (const en of ents) if (en.isIntersecting) { const k = en.target.dataset.sec; $$('.dnav [data-tab]').forEach(x => x.setAttribute('aria-current', x.dataset.tab === k)); } }, { root: $('#dscroll'), rootMargin: '-30% 0px -60% 0px' });
  $$('.dsec').forEach(s => io.observe(s));
  const mo = new IntersectionObserver(ents => { if (ents.some(x => x.isIntersecting)) { mo.disconnect(); loadContrast(e); } }, { root: $('#dscroll'), rootMargin: '400px 0px' }); mo.observe($('#ds-mockups')); detailObservers.push(io, mo);
}
function showAll(e) {
  const r = e.res, i = r.info, st = e.st, fam = famCSS(e), isMine = e.kind === 'mine', P = $('#dpanel');
  const typoAsc = Math.round(Math.max(st.asc, TK.CAP) + 160), typoDesc = Math.round(st.desc - 90), mp = minPt(st.pen);
  const css = `@font-face {\n  font-family: "${st.family}";\n  src: url("${fileBase(st.family)}-Regular.otf") format("opentype");\n  font-display: swap;\n}\n\nh1, .handwritten {\n  font-family: "${st.family}", cursive;\n  font-feature-settings: "calt" 1, "kern" 1;\n}`;
  const preset = PRESETS.find(p => p.id === e.id);
  const H = {
    test: () => `<div class="tester">
      <div class="tctl">${[{ k: 'Size', ic: 'type', label: 'Size', min: 14, max: 160, step: 1, f: v => v + ' px', v: 64 }, { k: 'Track', ic: 'spacing', label: 'Tracking', min: -0.1, max: 0.4, step: 0.01, f: v => (+v).toFixed(2) + ' em', v: 0 }, { k: 'Lead', ic: 'menu', label: 'Leading', min: 0.8, max: 2, step: 0.05, f: v => (+v).toFixed(2), v: 1.2 }].map(t => tuneCtl(t, t.v, 't' + t.k, 't' + t.k + 'V', t.v, false)).join('')}
        <div class="tune"><span class="tlb">${icon('sparkle', 15)}<span>Features</span></span><div class="tsw"><label class="chipt"><input type="checkbox" id="tCalt" checked><span>Alternates</span></label><label class="chipt"><input type="checkbox" id="tKern" checked><span>Kerning</span></label></div></div></div>
      <textarea class="tarea" id="tArea" spellcheck="false" aria-label="Test text" style="font-family:${fam}">${esc(e.desc && isMine ? e.name + '\n' + e.desc : e.name + '\n' + (preset ? preset.line : 'I love writing letters to Grandma.'))}</textarea>
      <div class="water">${[14, 18, 24, 32, 48, 72].map(s => `<div><span>${s} px</span><p style="font-family:${fam};font-size:${s}px">A short sentence to see ${esc(e.name)} at this size.</p></div>`).join('')}</div></div>`,
    weights: () => `<p class="lede">Six weights from the same hand, Thin to Black. Each is its own .otf, so apps group them as one family.</p>
      <div class="dwlist">${WEIGHTS.map(W => `<div class="dwrow" data-dw="${W.name}"><span class="dwn"><b>${W.name}</b><small>${W.cls}</small></span><span class="dws wait">Building…</span><button class="ib" data-dwdl="${W.name}" aria-label="Download ${W.name} .otf" disabled>${icon('download', 16)}</button></div>`).join('')}</div>
      <div class="stack" style="margin-top:14px;flex-direction:row;flex-wrap:wrap"><button class="pill acc" id="dwZip" disabled>${icon('zip', 14)}Download family (.zip)</button></div>`,
    custom: () => `<div class="cust"><div class="cctl">${TUNE.map(t => { const v = st[t.k] ?? (t.k === 'width' || t.k === 'spacing' ? 1 : 0); return tuneCtl(t, v, 'cu-' + t.k, 'cv-' + t.k, v, false); }).join('')}
      <div class="stack" style="margin-top:6px"><button class="pill acc" id="cuDl">${icon('download', 14)}Download this version</button><button class="pill ghost" id="cuReset">${icon('undo', 14)}Reset</button></div><p class="pdesc" id="cuNote">Changes stay here until you download. The original ${esc(e.name)} is untouched.</p></div>
      <div class="cprev"><textarea id="cuArea" spellcheck="false" aria-label="Preview text" style="font-family:${fam}">${esc(e.name)}
The quick brown fox jumps over the lazy dog.
AaBbCcDdEe 0123456789</textarea></div></div>`,
    mockups: () => `<div class="mkgrid2">${editorialSet(e).join('')}</div>`,
    glyphs: () => `<p class="lede">${num(i.glyphCount)} glyphs, including ${i.alternates} alternates for lowercase letters. ${i.fromSamples ? `Written by hand: <b style="color:var(--ink)">${esc(i.sampleChars)}</b>.` : ''} Pick a character to see its measurements.</p>
      <div class="gwrap"><div>${glyphGroups(r).map(([t, a]) => `<div class="gsub">${t}</div><div class="ggrid">${a.map(c => `<button data-g="${esc(c)}" aria-pressed="false" style="font-family:${fam}" aria-label="Character ${esc(c)}">${esc(c)}</button>`).join('')}</div>`).join('')}</div><aside class="insp" id="insp" aria-live="polite"></aside></div>`,
    metrics: () => `<p class="lede">All values in font units. One em is 1,000 units, so at 100 px one unit is 0.1 px.</p><div class="metric" id="metric"></div>
      <div class="two" style="margin-top:18px"><div><div class="big-fig acc">${Math.round(st.xH / TK.CAP * 100)}%</div><p class="muted">lowercase height compared with capitals (x-height ${num(st.xH)} : cap height ${num(TK.CAP)})</p></div><div><div class="big-fig">${Math.round(st.pen)} units</div><p class="muted">average stroke weight, ${(st.pen / 10).toFixed(1)}% of the em</p></div></div>`,
    features: () => `<div class="two">
      <div class="demo"><div class="hd"><b>Contextual alternates (calt)</b><label class="small"><input type="checkbox" id="fCalt" checked> on</label></div><div class="txt" id="fCaltT" style="font-family:${fam}">aaaa eeee nnnn</div><p class="small muted">Each lowercase letter has 3 versions. Repeated letters switch versions automatically, so writing looks natural. On by default in browsers, Word, Canva, Figma and Adobe apps.</p></div>
      <div class="demo"><div class="hd"><b>Kerning (kern)</b><label class="small"><input type="checkbox" id="fKern" checked> on</label></div><div class="txt" id="fKernT" style="font-family:${fam}">AVATAR Tofu Ya</div><p class="small muted">${num(i.kernPairs)} letter pairs are tightened or loosened automatically, based on their shapes.</p></div></div>`,
    languages: () => `<div class="two"><div class="bars">${TK.charsets(r).map(s => `<div class="bar"><b><span>${s.name}</span><span>${s.n} of ${s.of}</span></b><i><s style="width:${(s.n / s.of * 100).toFixed(1)}%"></s></i></div>`).join('')}</div>
      <div><p>The character set covers these languages:</p><div class="langs">${LANGS.map(l => `<span>${l}</span>`).join('')}</div></div></div>`,
    specs: () => `<div class="scroll"><table class="spec"><thead><tr><th>Property</th><th>Value</th><th>Where it lives</th></tr></thead><tbody>
      ${[['Family name', esc(st.family), 'name IDs 1 and 16'], ['Weights', 'Thin, Regular, Medium, SemiBold, Bold, Black', 'usWeightClass 100 to 900, one .otf each'], ['PostScript name', esc(fileBase(st.family).replace(/-/g, '')) + '-Regular', 'name ID 6'], ['Version', '1.000', 'name ID 5'], ['Format', 'OpenType CFF (.otf)', 'Works on macOS, Windows, iOS, Android and the web'],
        ['Units per em', '1,000', 'head.unitsPerEm'], ['Cap height', num(TK.CAP), 'OS/2 sCapHeight'], ['x-height', num(st.xH), 'OS/2 sxHeight'], ['Ascender', num(st.asc), 'height of b, d, h, k, l'], ['Descender', num(st.desc), 'depth of g, j, p, q, y'],
        ['Vertical metrics', `typo ${num(typoAsc)} / ${num(typoDesc)}, line gap 0`, 'hhea equals typo, USE_TYPO_METRICS on, win covers every glyph'], ['Glyph count', num(i.glyphCount), 'includes .notdef and space'], ['Kerning pairs', num(i.kernPairs), 'GPOS PairPos format 2, class-based'], ['Contextual alternates', `${i.alternates} glyphs`, 'GSUB calt, 3-step cycle'],
        ['Letter style', st.base === 'script' ? (st.join === 'semi' ? 'Semi-latin, partly joined' : 'Latin, fully joined') : 'Casual', ''], ['Slant', Math.round(Math.atan(st.slant) * 180 / Math.PI) + '°', ''], ['Embedding', 'Installable', 'OS/2 fsType 0'], ['Vendor', 'FFFN', 'OS/2 achVendID']].map(rw => `<tr><td>${rw[0]}</td><td>${rw[1]}</td><td class="muted">${rw[2]}</td></tr>`).join('')}
      </tbody></table></div>`,
    use: () => `<div class="guide">
      <div><b>Mac</b><ol><li>Download the .otf file.</li><li>Double-click it.</li><li>Click Install in Font Book.</li><li>Reopen your design app and look for "${esc(st.family)}".</li></ol></div>
      <div><b>Windows</b><ol><li>Download the .otf file.</li><li>Right-click it and choose Install for all users.</li><li>Reopen Word, PowerPoint or Photoshop.</li></ol></div>
      <div><b>Canva, Figma and phones</b><ol><li>Canva Pro: Brand Kit, then Upload a font.</li><li>Figma: install it on your computer, then use it through the Figma desktop app or font installer.</li><li>iPhone and Android: install with a font manager app, or upload it to Canva.</li></ol></div></div>
      <div class="two" style="margin-top:16px"><div><b>For t-shirts and screen printing</b><p class="muted" style="margin-top:6px">So lines don't break up in print, use at least <b style="color:var(--ink)">${mp} pt</b>. At that size the stroke is about 0.8 mm and capitals are ${(0.7 * mp * 0.3528 / 10).toFixed(1)} cm tall. Before sending to a printer or DTF shop, convert text to outlines (Create Outlines in Illustrator, Outline Stroke or Flatten in Figma) so the font can't be swapped.</p></div>
      <div><b>For websites</b><div class="codebox"><pre><code>${esc(css)}</code></pre><button class="pill" id="copyCss">Copy</button></div></div></div>`,
    license: () => `<p style="max-width:70ch">${isMine ? `This font belongs to ${esc(e.designer || 'its maker')}. You're free to use it for personal and commercial work, including shirts you sell, and to share the file with whoever you choose.` : `${esc(e.name)} is free for personal and commercial use, including printed shirts, packaging and social media.`} The automatically built letter skeletons are derived from the Hershey Fonts by Dr. A. V. Hershey (U.S. National Bureau of Standards), which may be used for any purpose as long as that origin is credited. This credit is already stored inside the font file.</p><p class="small muted" style="margin-top:10px">This isn't legal advice. For trademarks or large production runs, ask an intellectual property lawyer.</p>`,
  };
  P.innerHTML = TABS.map(([k, l]) => `<section class="dsec" id="ds-${k}" data-sec="${k}"><h2 class="dsh">${l}</h2><div>${H[k]()}</div></section>`).join('');
  for (const tab of TABS.map(t => t[0])) {
  if (tab === 'mockups') {
    let raf;
    const fit = window.fitPosters = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (!P.isConnected) return;
        const items = $$('.mk .vfit, .mk [data-max], .mk .ff:not(.nofit)', P);
        for (const el of items) { el.dataset.fs ??= el.style.fontSize; el.style.fontSize = el.dataset.fs; }
        const sizes = items.map(el => {
          const card = el.closest('.mkc'), width = el.scrollWidth;
          const limit = el.matches('.vfit') ? card.clientHeight * .82 : card.clientWidth * +(el.dataset.max || .88);
          return width > limit ? (parseFloat(getComputedStyle(el).fontSize) * limit / width).toFixed(1) + 'px' : null;
        });
        items.forEach((el, i) => { if (sizes[i]) el.style.fontSize = sizes[i]; });
      });
    };
    const resize = new ResizeObserver(fit);
    const visible = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      visible.disconnect(); resize.observe($('#dscroll')); fit();
    }, { root: $('#dscroll'), rootMargin: '400px' });
    visible.observe($('#ds-mockups')); detailObservers.push(resize, visible);
  }
  if (tab === 'custom') {
    paintTune($('.cctl'));
    const base = { ...st }, V = { id: e.id + '-custom', kind: 'remix', name: e.name + ' Custom', samples: e.samples, st: { ...st, family: e.name + ' Custom' } };
    const controls = $$('.cctl input[type=range]'), area = $('#cuArea'), note = $('#cuNote');
    const initialNote = note.textContent;
    let timer, version = 0, busy = false, disposed = false;
    disposeCustom = () => {
      disposed = true; clearTimeout(timer);
      if (V.face) document.fonts.delete(V.face);
    };
    const rebuild = async () => {
      if (busy || disposed || !version) return;
      const current = version;
      busy = true;
      try {
        const { otf } = await compileEntry({ ...V, st: { ...V.st } }, false);
        if (disposed || current !== version) return;
        await setFace(V, otf);
        if (disposed) { document.fonts.delete(V.face); return; }
        if (current !== version) return;
        area.style.fontFamily = famCSS(V);
        note.textContent = 'Preview updated. Download includes accents.';
      } catch {
        if (current === version) note.textContent = 'Preview unavailable. Adjust a slider or reset to try again.';
      } finally {
        busy = false;
        if (current !== version && version && !disposed) { clearTimeout(timer); timer = setTimeout(rebuild, 120); }
      }
    };
    let sequence = 0;
    for (const inp of controls) inp.addEventListener('input', () => {
      const t = TUNE.find(x => x.k === inp.dataset.k);
      V.st[t.k] = +inp.value;
      $('#cv-' + t.k).textContent = t.f(+inp.value);
      version = ++sequence; note.textContent = 'Updating preview…';
      clearTimeout(timer); timer = setTimeout(rebuild, 180);
    });
    $('#cuReset').addEventListener('click', () => {
      clearTimeout(timer); version = 0;
      V.st = { ...base, family: e.name + ' Custom' };
      for (const inp of controls) {
        const t = TUNE.find(x => x.k === inp.dataset.k);
        inp.value = inp.defaultValue; $('#cv-' + t.k).textContent = t.f(+inp.value);
      }
      paintTune($('.cctl')); area.style.fontFamily = fam; note.textContent = initialNote;
    });
    $('#cuDl').addEventListener('click', async event => {
      const b = event.currentTarget, old = b.innerHTML, st = { ...V.st };
      b.disabled = true; b.textContent = 'Building…';
      try {
        const { otf } = await compileEntry({ ...V, st }, true, true);
        await saveFile(fileBase(st.family) + '-Regular.otf', otf, 'otf');
      } catch { toast('Could not export this version. Try again.'); }
      finally { b.disabled = false; b.innerHTML = old; }
    });
  }
  if (tab === 'weights') {
    const sample = e.name;
    const section = $('#ds-weights');
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      (async () => {
        for (const W of WEIGHTS) {
          if (!P.isConnected || DET !== e || $('#detail')._closing) return;
          const row = section.querySelector(`[data-dw="${W.name}"]`), sp = row.querySelector('.dws');
          try {
            const w = await buildWeight(e, W);
            sp.classList.remove('wait'); sp.style.fontFamily = `'${w.family}'`; sp.textContent = sample;
            row.querySelector('button').disabled = false;
          } catch { sp.textContent = 'Reopen to retry'; }
        }
        section.querySelector('#dwZip').disabled = !WEIGHTS.every(w => e.wts[w.name]);
      })();
    }, { root: $('#dscroll'), rootMargin: '120px' });
    observer.observe(section); detailObservers.push(observer);
    $('#ds-weights').addEventListener('click', async ev => {
      const d = ev.target.closest('[data-dwdl]'); if (d) { const W = WEIGHTS.find(x => x.name === d.dataset.dwdl); await saveFile(fileBase(st.family) + '-' + W.name + '.otf', e.wts[W.name].otf.slice(0), 'otf'); return; }
      if (ev.target.closest('#dwZip')) { const zip = makeZip(WEIGHTS.map(W => ({ name: fileBase(st.family) + '/' + fileBase(st.family) + '-' + W.name + '.otf', data: new Uint8Array(e.wts[W.name].otf) }))); await saveFile(fileBase(st.family) + '-Family.zip', zip.buffer, 'zip'); }
    });
  }
  if (tab === 'test') {
    const ta = $('#tArea'); const upd = () => { ta.style.fontSize = $('#tSize').value + 'px'; $('#tSizeV').textContent = $('#tSize').value + ' px'; $('#tTrackV').textContent = (+$('#tTrack').value).toFixed(2) + ' em'; $('#tLeadV').textContent = (+$('#tLead').value).toFixed(2); ta.style.letterSpacing = $('#tTrack').value + 'em'; ta.style.lineHeight = $('#tLead').value; ta.style.fontFeatureSettings = $('#tCalt').checked ? '"calt" 1' : '"calt" 0'; ta.style.fontKerning = $('#tKern').checked ? 'normal' : 'none'; };
    ['tSize', 'tTrack', 'tLead', 'tCalt', 'tKern'].forEach(k => $('#' + k).addEventListener('input', upd)); upd(); paintTune($('.tctl'));
  }
  if (tab === 'glyphs') {
    $('.gwrap').addEventListener('click', event => {
      const b = event.target.closest('[data-g]'); if (!b) return;
      $('.ggrid [aria-pressed=true]')?.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-pressed', 'true'); inspect(e, b.dataset.g);
    });
    const first = $('.ggrid [data-g="a"]') || $('.ggrid [data-g]'); if (first) { first.setAttribute('aria-pressed', 'true'); inspect(e, first.dataset.g); }
  }
  if (tab === 'metrics') drawMetric(e);
  if (tab === 'features') { $('#fCalt').addEventListener('change', ev => $('#fCaltT').style.fontFeatureSettings = ev.target.checked ? '"calt" 1' : '"calt" 0'); $('#fKern').addEventListener('change', ev => $('#fKernT').style.fontKerning = ev.target.checked ? 'normal' : 'none'); }
  if (tab === 'use') $('#copyCss').addEventListener('click', async () => { try { await navigator.clipboard.writeText(css); toast('CSS copied.'); } catch { toast('Could not copy. Select the text and copy it manually.'); } });
  }
}
function inspect(e, ch) {
  const r = e.res, st = e.st, n = gName(r, ch), g = n && r.glyphs[n]; if (!g) return;
  const top = st.asc + 220, bot = st.desc - 140, H = top - bot, adv = g.adv, x0 = Math.min(-60, g.bbox[0] - 40), x1 = Math.max(adv + 60, g.bbox[2] + 40), W = x1 - x0;
  const lines = [[0, 'baseline'], [st.xH, 'x-height'], [TK.CAP, 'cap height'], [st.asc, 'ascender'], [st.desc, 'descender']], y = v => top - v;
  $('#insp').innerHTML = `<svg viewBox="${x0} 0 ${W} ${H}" role="img" aria-label="Character ${esc(ch)} with metric lines"><rect x="0" y="0" width="${adv}" height="${H}" fill="var(--soft)"/>${lines.map(([v]) => `<line x1="${x0}" x2="${x1}" y1="${y(v)}" y2="${y(v)}" stroke="var(--muted)" stroke-width="${W / 300}" ${v === 0 ? '' : `stroke-dasharray="${W / 60} ${W / 80}"`} opacity=".6"/>`).join('')}<path d="${TK.polysToD(g.polys, 0, top)}" fill="var(--ink)"/></svg>
  <dl><dt>Character</dt><dd>${esc(ch)} · U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}</dd><dt>Source</dt><dd>${r.info.sampleChars.includes(ch) ? 'written by hand' : 'built in your style'}</dd><dt>Advance width</dt><dd>${num(adv)} units</dd><dt>Left / right bearing</dt><dd>${num(Math.round(g.bbox[0]))} / ${num(Math.round(adv - g.bbox[2]))}</dd>${lines.map(([v, l]) => `<dt>${l}</dt><dd>${num(Math.round(v))}</dd>`).join('')}</dl>`;
}
function drawMetric(e) {
  const r = e.res, st = e.st, top = st.asc + 120, bot = st.desc - 80;
  let x = 0, paths = ''; for (const c of 'Hxgpd') { const n = gName(r, c); if (!n) continue; paths += `<path d="${TK.polysToD(r.glyphs[n].polys, x, top)}" fill="var(--ink)"/>`; x += r.glyphs[n].adv; }
  const W = x + 900, H = top - bot, y = v => top - v, fs = H / 16;
  let last = -1e9;
  const lines = [[st.asc, 'ascender'], [TK.CAP, 'cap height'], [st.xH, 'x-height'], [0, 'baseline'], [st.desc, 'descender']].map(([v, l]) => { let ly = y(v) + fs * 0.35; if (ly - last < fs * 1.15) ly = last + fs * 1.15; last = ly; return [v, l, ly]; });
  $('#metric').innerHTML = `<svg viewBox="-40 0 ${W + 40} ${H}" role="img" aria-label="Font metrics diagram">${lines.map(([v, l, ly]) => `<line x1="-40" x2="${x + 40}" y1="${y(v)}" y2="${y(v)}" stroke="${v === 0 ? '#6dbb2e' : 'var(--muted)'}" stroke-width="${H / 260}" ${v === 0 ? '' : `stroke-dasharray="${H / 50} ${H / 70}"`} opacity=".8"/><text x="${x + 80}" y="${ly}" font-size="${fs}" fill="var(--ink)" font-family="Helvetica Neue, Helvetica, Arial, sans-serif">${l} <tspan fill="var(--muted)">${num(Math.round(v))}</tspan></text>`).join('')}${paths}</svg>`;
}

/* ================= PDF guide ================= */
const scriptLoads = new Map();
function loadScript(src) {
  if (!scriptLoads.has(src)) scriptLoads.set(src, new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = error => { scriptLoads.delete(src); script.remove(); reject(error); };
    document.head.append(script);
  }));
  return scriptLoads.get(src);
}
function wrapText(x, text, X, Y, maxW, lh) { const words = String(text).split(/\s+/); let line = ''; for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { x.fillText(line, X, Y); Y += lh; line = w; } else line = t; } if (line) { x.fillText(line, X, Y); Y += lh; } return Y; }
async function makePDF(e, btn) {
  const old = btn.innerHTML; btn.disabled = true; btn.textContent = 'Making PDF…';
  try {
    await ensureFull(e);
    await loadScript('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js');
    await document.fonts.ready;
    const PW = 1240, PHh = 1754, M = 96, ui = '"Helvetica Neue", Helvetica, Arial, sans-serif', hf = `"${e.family}"`;
    const r = e.res, st = e.st, i = r.info, pages = [];
    const page = (bg = '#ffffff') => { const c = document.createElement('canvas'); c.width = PW; c.height = PHh; const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, PW, PHh); x.fillStyle = '#14172a'; pages.push(c); return x; };
    const foot = (x, n) => { x.font = `500 20px ${ui}`; x.fillStyle = '#5a5f77'; x.fillText(`${st.family} · font guide · page ${n} · FFFonts`, M, PHh - 56); x.fillStyle = '#14172a'; };
    const fit = (x, text, max, size, family) => { let s = size; do { x.font = `${s}px ${family}`; s -= 4; } while (x.measureText(text).width > max && s > 20); return s + 4; };
    let x = page(e.color);
    x.font = `600 26px ${ui}`; x.fillText('Handwritten font', M, M + 20);
    const s1 = fit(x, e.name, PW - 2 * M, 230, hf); x.font = `${s1}px ${hf}`; x.fillText(e.name, M, 520);
    x.font = `500 30px ${ui}`; x.fillText(`by ${e.designer || 'FFFonts'}`, M, 600);
    x.font = `400 26px ${ui}`; const yy = wrapText(x, e.desc || '', M, 680, PW - 2 * M, 38);
    x.font = `150px ${hf}`; x.fillText('Aa Bb Cc', M, Math.max(yy + 190, 1050));
    x.font = `64px ${hf}`; x.fillText('This morning I wrote', M, 1250); x.fillText('with a brand new pencil.', M, 1340);
    x.font = `500 24px ${ui}`; x.fillText(`Version 1.000 · ${num(i.glyphCount)} glyphs · ${num(i.kernPairs)} kerning pairs${e.kind === 'mine' ? ' · ' + fdate(e.created || Date.now()) : ''}`, M, PHh - 120);
    x = page(); x.font = `400 70px ${hf}`; x.fillText('Characters', M, M + 60);
    x.font = `400 24px ${ui}`; x.fillStyle = '#5a5f77'; x.fillText('Every character you can type. Lowercase alternates appear automatically as you type.', M, M + 110); x.fillStyle = '#14172a';
    const all = glyphGroups(r).flatMap(g => g[1]), cols = 16, cw = (PW - 2 * M) / cols;
    all.forEach((c, k) => { const cx = M + (k % cols) * cw, cy = M + 170 + Math.floor(k / cols) * cw; x.fillStyle = '#f2f3f8'; x.fillRect(cx + 2, cy + 2, cw - 4, cw - 4); x.fillStyle = '#14172a'; x.font = `${cw * 0.5}px ${hf}`; const w = x.measureText(c).width; x.fillText(c, cx + (cw - w) / 2, cy + cw * 0.66); });
    foot(x, 2);
    x = page(); x.font = `400 70px ${hf}`; x.fillText('Sizes', M, M + 60);
    let y3 = M + 150;
    for (const s of [18, 24, 36, 48, 72, 110]) { x.font = `500 18px ${ui}`; x.fillStyle = '#5a5f77'; x.fillText(s + ' px', M, y3); x.fillStyle = '#14172a'; x.font = `${s}px ${hf}`; const t = ['My handwriting became a real font', 'My handwriting became a font', 'My handwriting', 'Hello'].find(v => x.measureText(v).width <= PW - 2 * M - 90) || 'Aa'; x.fillText(t, M + 90, y3); y3 += s * 1.25 + 26; }
    x.font = `40px ${hf}`; y3 = wrapText(x, 'Yesterday I went to the market with Dad. We bought mangoes, bread and a pair of blue sandals. On the way home it started to rain, so we waited under a roof and ate boiled peanuts.', M, y3 + 30, PW - 2 * M, 54);
    x.font = `600 22px ${ui}`; x.fillText('Contextual alternates: the same letter never looks stamped', M, y3 + 50);
    x.font = `80px ${hf}`; x.fillText('aaaa eeee nnnn', M, y3 + 160);
    foot(x, 3);
    x = page(); x.font = `400 70px ${hf}`; x.fillText('Info and guide', M, M + 60);
    const rows = [['Family name', st.family], ['Format', 'OpenType CFF (.otf)'], ['Units per em', '1,000'], ['Cap height', num(TK.CAP)], ['x-height', num(st.xH)], ['Ascender / descender', `${num(st.asc)} / ${num(st.desc)}`], ['Glyphs', num(i.glyphCount)], ['Kerning pairs', num(i.kernPairs)], ['Alternates (calt)', i.alternates + ' glyphs'], ['Stroke weight', Math.round(st.pen) + ' units'], ['Written by hand', i.sampleChars || 'none, built from skeletons']];
    let y4 = M + 140; for (const [k, v] of rows) { x.font = `500 24px ${ui}`; x.fillStyle = '#5a5f77'; x.fillText(k, M, y4); x.fillStyle = '#14172a'; x.font = `600 24px ${ui}`; x.fillText(String(v), M + 380, y4); x.fillStyle = '#dcdeea'; x.fillRect(M, y4 + 14, PW - 2 * M, 1.5); x.fillStyle = '#14172a'; y4 += 46; }
    const k = 0.32, base = y4 + 60 + st.asc * k; let mx = M + 20, lastLY = -1e9;
    for (const [v, l] of [[st.asc, 'ascender'], [TK.CAP, 'cap height'], [st.xH, 'x-height'], [0, 'baseline'], [st.desc, 'descender']]) { let ly = base - v * k + 7; if (ly - lastLY < 26) ly = lastLY + 26; lastLY = ly; x.strokeStyle = v === 0 ? '#6dbb2e' : '#9a9a9a'; x.lineWidth = 2; x.setLineDash(v === 0 ? [] : [10, 8]); x.beginPath(); x.moveTo(M, base - v * k); x.lineTo(PW - M - 210, base - v * k); x.stroke(); x.setLineDash([]); x.font = `500 20px ${ui}`; x.fillStyle = '#5a5f77'; x.fillText(`${l} ${num(Math.round(v))}`, PW - M - 195, ly); }
    x.fillStyle = '#14172a';
    for (const c of 'Hxgpd') { const n = gName(r, c); if (!n) continue; x.fill(new Path2D(TK.polysToD(r.glyphs[n].polys, mx, base, k))); mx += r.glyphs[n].adv * k; }
    let y5 = base - st.desc * k + 80;
    x.font = `600 26px ${ui}`; x.fillText('Installing', M, y5); x.font = `400 22px ${ui}`;
    y5 = wrapText(x, 'Mac: double-click the .otf and click Install. Windows: right-click the file and choose Install for all users. Canva Pro: Brand Kit, then Upload a font. Reopen your apps after installing.', M, y5 + 40, PW - 2 * M, 32);
    x.font = `600 26px ${ui}`; x.fillText('For t-shirts and screen printing', M, y5 + 30); x.font = `400 22px ${ui}`;
    y5 = wrapText(x, `Use at least ${minPt(st.pen)} pt so strokes are about 0.8 mm thick. Convert text to outlines before sending files to a printer or DTF shop.`, M, y5 + 70, PW - 2 * M, 32);
    x.font = `600 26px ${ui}`; x.fillText('License', M, y5 + 30); x.font = `400 22px ${ui}`;
    wrapText(x, `Free for personal and commercial use${e.kind === 'mine' ? ' by its owner, ' + (e.designer || '') : ''}. Automatically built letter skeletons are derived from the Hershey Fonts by Dr. A. V. Hershey (U.S. National Bureau of Standards).`, M, y5 + 70, PW - 2 * M, 32);
    foot(x, 4);
    const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
    pages.forEach((c, n) => { if (n) pdf.addPage(); pdf.addImage(c.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 210, 297); });
    pdf.setProperties({ title: `${st.family} font guide`, author: e.designer || 'FFFonts', creator: 'FFFonts' });
    await saveFile(fileBase(st.family) + '-guide.pdf', pdf.output('arraybuffer'), 'pdf');
  } catch (err) { console.error(err); toast('The PDF could not be made. Check your connection and try again.'); }
  finally { btn.disabled = false; btn.innerHTML = old; }
}

/* ================= init ================= */
let storeReady = false, storeP;
function setRMin(on) { $('#frame').classList.toggle('rmin', on); $('#rMin').innerHTML = icon('pclose', 17); try { localStorage.setItem('fffonts.rmin', on ? '1' : ''); } catch { } renderRail(); }
function renderRail() {
  const R = $('#rRail'); if (!R || !$('#frame').classList.contains('rmin')) return;
  const guide = $('#rightP').classList.contains('rguide'), btn = (k, ic, tip, cur) => `<button class="rb" data-r="${k}" data-tip="${tip}" aria-label="${tip}" ${cur ? 'aria-current="true"' : ''}>${icon(ic, 17)}</button>`;
  let h = btn('open', 'popen', 'Expand panel') + '<span class="rsep"></span>';
  if (guide) {
    const c = counts(), n = Math.min(3, c.up) + Math.min(3, c.low), C = 2 * Math.PI * 16;
    h += `<button class="rb ring" data-r="open" data-tip="${n} of 6 letters written" aria-label="${n} of 6 letters written"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="none" stroke="var(--line)" stroke-width="3"/><circle cx="20" cy="20" r="16" fill="none" stroke="var(--lime)" stroke-width="3" stroke-linecap="round" stroke-dasharray="${(C * n / 6).toFixed(1)} ${C.toFixed(1)}"/></svg><b>${n}/6</b></button>`;
    h += btn('write', 'pen', 'Write your font') + btn('photo', 'camera', 'Use a photo');
    if (isReady()) h += btn('go', 'sparkle', SEEN_SAFE() ? 'Open your font' : 'Generate font');
  } else {
    const e = curEntry();
    h += `<button class="rb" data-r="open" data-tip="${esc(entryName(e))}" aria-label="${esc(entryName(e))}"><span class="rtile" style="background:${patOf(e.id, e.color)};color:${INK[e.id] || 'var(--ink)'};font-family:${famCSS(e)}">Aa</span></button>`;
    h += btn('style', 'sliders', 'Style', RTAB === 'style') + btn('w', 'weight', 'Weights', RTAB === 'w') + btn('info', 'info', 'Info', RTAB === 'info') + '<span class="rsep"></span>' + btn('otf', 'download', 'Export .otf') + btn('det', 'upright', 'Details page');
  }
  R.innerHTML = h;
}


/* ================= home hover: a glitchy ASCII trail that lights the background grid ================= */
(() => {
  const CONFIG = { cellSize: 24, color: '#ff5a1f', glyphColor: 'rgba(255,241,232,.92)', radius: 1.7, radiusMax: 2.6, minLife: 180, maxLife: 650,
    scrambleMin: 60, scrambleMax: 120, edgeProbability: 0.45, font: '600 12px "JetBrains Mono","IBM Plex Mono",ui-monospace,Menlo,monospace' };
  const POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:;.,_-#@[]><\/=+*?!';
  const cv = $('#trail'), frame = $('#frame'); if (!cv || !frame) return;
  const ctx = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = $('#stage'), detail = $('#detail'), S = CONFIG.cellSize;
  const atlas = document.createElement('canvas');
  let cols, rows, tile, left, top, exp, nxt, on, act;
  let px = null, py, lx = null, ly, lt, raf = 0, timer = 0;
  function size() {
    const r = frame.getBoundingClientRect();
    left = r.left; top = r.top;
    tile = Math.round(S * Math.min(2, devicePixelRatio || 1));
    cv.width = Math.round(r.width * tile / S);
    cv.height = Math.round(r.height * tile / S);
    cols = Math.ceil(r.width / S); rows = Math.ceil(r.height / S);
    exp = new Float64Array(cols * rows);
    nxt = new Float64Array(cols * rows);
    on = new Uint8Array(cols * rows);
    act = []; px = lx = null;
    // Rasterize each symbol once at the canvas resolution.
    atlas.width = tile * POOL.length; atlas.height = tile;
    const g = atlas.getContext('2d');
    g.scale(tile / S, tile / S);
    g.fillStyle = CONFIG.color;
    g.fillRect(0, 0, S * POOL.length, S);
    g.fillStyle = CONFIG.glyphColor; g.font = CONFIG.font;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < POOL.length; i++) g.fillText(POOL[i], (i + .5) * S, S / 2 + 1);
  }
  function light(cx, cy, rad, now) {
    const S = CONFIG.cellSize, c0 = Math.floor(cx / S), r0 = Math.floor(cy / S), R = Math.ceil(rad);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const c = c0 + i, r = r0 + j; if (c < 0 || r < 0 || c >= cols || r >= rows) continue;
      const d = Math.hypot((c + .5) * S - cx, (r + .5) * S - cy) / S; if (d > rad) continue;
      if (d > rad * .55 && Math.random() > CONFIG.edgeProbability * (1.2 - d / rad)) continue;
      const k = r * cols + c, life = calm.matches ? CONFIG.minLife * .7 : CONFIG.minLife + Math.random() * (CONFIG.maxLife - CONFIG.minLife);
      if (!on[k]) { on[k] = 1; act.push(k); nxt[k] = 0; }
      exp[k] = Math.max(exp[k], now + life);
    }
  }
  function frameTick(now) {
    raf = 0;
    if (px != null) {
      if (lx != null) {
        const dx = px - lx, dy = py - ly, dist = Math.hypot(dx, dy);
        const v = dist / Math.max(1, now - lt);
        const rad = Math.min(CONFIG.radiusMax, CONFIG.radius + v * .5) * (calm.matches ? .7 : 1);
        const steps = Math.ceil(dist / (S / 2));
        if (dist > .5) for (let s = 1; s <= steps; s++) light(lx + dx * s / steps, ly + dy * s / steps, rad, now);
      }
      lx = px; ly = py; lt = now; px = null;
    }
    let wake = Infinity, count = 0;
    for (const k of act) {
      const x = (k % cols) * tile, y = (k / cols | 0) * tile;
      if (exp[k] <= now) {
        on[k] = 0;
        ctx.clearRect(x, y, tile, tile);
        continue;
      }
      act[count++] = k;
      if (nxt[k] <= now) {
        const symbol = Math.floor(Math.random() * POOL.length);
        ctx.drawImage(atlas, symbol * tile, 0, tile, tile, x, y, tile, tile);
        nxt[k] = calm.matches ? Infinity : now + CONFIG.scrambleMin + Math.random() * (CONFIG.scrambleMax - CONFIG.scrambleMin);
      }
      wake = Math.min(wake, exp[k], nxt[k]);
    }
    act.length = count;
    // With a stationary pointer, wake only for the next symbol change or expiry.
    if (count) timer = setTimeout(kick, Math.max(0, wake - performance.now()));
  }
  function kick() {
    if (raf) return;
    clearTimeout(timer);
    raf = requestAnimationFrame(frameTick);
  }
  frame.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || stage.dataset.mode !== 'home' || !detail.hidden || frame.dataset.open) { px = lx = null; return; }
    px = e.clientX - left; py = e.clientY - top; kick();
  }, { passive: true });
  frame.addEventListener('pointerleave', () => { px = lx = null; });
  frame.addEventListener('pointerdown', () => { lx = ly = null; }, { passive: true });
  addEventListener('resize', () => { clearTimeout(size.t); size.t = setTimeout(size, 120); });
  size();
})();
async function init() {
  hydrateIcons(); { let m = false; try { m = localStorage.getItem('fffonts.rmin') === '1'; } catch { } setRMin(m); $('#rMin').addEventListener('click', () => setRMin(true));
    $('#rRail').addEventListener('click', ev => { const b = ev.target.closest('[data-r]'); if (!b) return; const k = b.dataset.r;
      if (k === 'open') setRMin(false); if (['style', 'w', 'info'].includes(k)) { setRMin(false); setRTab(k); }
      if (k === 'write') enterWrite(); if (k === 'photo') $('#photoIn').click(); if (k === 'go') $('#goBtn').click(); if (k === 'otf') downloadOTF(CUR, null); if (k === 'det') openDetail(CUR); }); } paintThemeBtn(); $('#thmBtn').addEventListener('click', () => setTheme(isDark() ? 'light' : 'dark'));
  dlCap();
  storeP = (async () => { await store.init(); MINE = await store.list(); storeReady = true; renderAll(); updateCounts(); warmMine(); })();
  for (const p of PRESETS) FONTS.set(p.id, { id: p.id, kind: 'preset', name: p.name, designer: p.designer, desc: p.desc, color: p.color, st: presetStyle(p) });
  const d = lsGet('tulisku.draft.v1');
  if (d) { S.rows = d.rows && d.rows.up ? d.rows : S.rows; S.rows.dig = S.rows.dig || []; S.pen = d.pen || S.pen; S.nib = d.nib || 'round'; S.ink = d.ink || 'smooth'; S.base = d.base || 'print'; S.over = d.over || {}; S.alts = d.alts !== false; S.editingId = d.editingId || null; S.dname = d.dname || ''; S.samples = await deserSamples(d.samples); }
  if (isReady()) dirty = true;
  setSize(64); renderPens(); renderRows(); renderAll(); paintBase();

  if (location.hash.startsWith('#font-')) route();
  for (const p of PRESETS) {
    try { await ensureFull(FONTS.get(p.id)); } catch (err) { console.error(err); continue; }
    if (curEntry() === FONTS.get(p.id)) renderRight();
  }
  await storeP;
  if (dirty) await flushDraft();

}
init();
}
