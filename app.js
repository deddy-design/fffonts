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
// 18 × 20 square cells at 19 units each. Keep drawing and export at the same scale.
const CW = 342, CH = 380, GD = { top: 70, x: 171, base: 285, desc: 350 };
const PENS = [{ id: 'fine', w: 4.5, label: 'Fine' }, { id: 'pensil', w: 7, label: 'Pencil' }, { id: 'pulpen', w: 11, label: 'Pen' }, { id: 'spidol', w: 18, label: 'Marker' }, { id: 'krayon', w: 27, label: 'Crayon' }];

const PRESETS = [
  { name: 'Lunetta', tags: ['Script', 'Pointed pen'], color: '#62182a', ink: '#ffedd1', accent: '#ee7970',
    line: 'Letters in the moonlight.', words: ['Under', 'a velvet', 'moon.'],
    desc: 'A connected evening hand. Fine upstrokes give way to dark downstrokes and a sweeping capital L.',
    st: { base: 'script', pen: 68, maxPen: 142, xH: 418, asc: 768, desc: -278, slant: .16, width: 1.14, wobble: .22, texture: .08, spacing: 1, nib: 'pointed' } },
  { id:'smooth', name:'Smooth', designer:'FFFonts · after Dx Burst', external:true,
    tags:['Brush','Painted script'], color:'#ff5900', ink:'#232221', accent:'#282726',
    line:'Move at your own speed.', words:['Make','it look','easy.'],
    desc:'Wide brush marks lean forward, with a sweeping S, open joins and a low, fast crossbar on the t.' },
  { name: 'Rivet', tags: ['Condensed', 'Square tip'], color: '#ff6336', ink: '#ffffff', accent: '#ffb06e',
    line: 'Platform 07, North Station.', words: ['NORTH', 'BOUND', '07:45'],
    desc: 'Upright, narrow lettering with squared terminals. Look for the low bar of the A, the bent leg of the R and the crossed seven.',
    st: { base: 'print', pen: 54, xH: 536, asc: 748, desc: -208, slant: .025, width: .64, wobble: .31, texture: .12, spacing: .84, nib: 'square' } },
  { name:'Ballpointe', tags:['Ballpoint','Fine tip'], color:'#e2ff00', ink:'#121212', accent:'#e2ff00',
    line:'A handwritten note, tucked between the pages.', words:['Notes','from the','road.'],
    desc:'A light ballpoint hand with uneven edges, quick joins and a forward lean.',
    st:{base:'script',pen:49,maxPen:96,xH:454,asc:728,desc:-269,slant:.12,width:.94,
      wobble:.73,texture:.37,spacing:.96,ink:'ball',join:'semi',alts:true} },
  { name: 'Kobar', tags: ['Brush', 'Forward slant'], color: '#2038be', ink: '#fff595', accent: '#5164ef',
    line: 'Fast ink, faster nights!', words: ['After', 'the last', 'train!'],
    desc: 'A loaded brush pulled forward at speed. Tapered tips, a high kick on the K and a long cross stroke on the t carry the line.',
    st: { base: 'print', pen: 94, maxPen: 145, xH: 443, asc: 795, desc: -312, slant: .36, width: .99, wobble: .83, texture: .51, spacing: .75, nib: 'brush' } },
  { name: 'Tinta', tags: ['Calligraphy', 'Broad nib'], color: '#163e33', ink: '#f3e9cb', accent: '#70a787',
    line: 'An atlas of forgotten gardens.', words: ['Wild', 'olive', 'groves.'],
    desc: 'A broad nib held at an angle gives this book hand its cut edges. Wide capitals and a looped g leave a dark, measured impression.',
    st: { base: 'print', pen: 85, maxPen: 156, xH: 437, asc: 744, desc: -242, slant: -.115, width: 1.14, wobble: .36, texture: .12, spacing: .94, nib: 'obl' } }
].map(p => p.external ? p : ({ ...p, id: p.name.toLowerCase(), designer: 'FFFonts', st: { ...p.st, design: p.name, alts: true } }));
const LOOSE = {
  id:'loose', name:'Loose', designer:'FFFonts', external:true,
  color:'#191918', ink:'#fffaf0', accent:'#ece4d4', tags:['Script','Cut edges'],
  line:'Efficiency Is Not the Same as Beauty', words:['Letters','gone','Loose'],
  desc:'Connected brush lettering with heavy downstrokes, angular turns and an uneven baseline.'
};
// Preload only the hand-drawn Regular cover. The other cuts load with the specimen.
async function resolveLoose() {
  const cuts = ['Regular','Round','Blur','Textured','Round Textured','Blur Textured'];
  const styles = Object.fromEntries(cuts.map(style => {
    const slug = style.toLowerCase().replaceAll(' ', '-');
    return [style, new FontFace('Loose-'+style.replaceAll(' ', ''), 'url("previews/loose/loose-'+slug+'.woff2")')];
  }));
  try { await styles.Regular.load(); }
  catch (error) { console.warn('Loose cover unavailable', error); return; }
  for (const face of Object.values(styles)) document.fonts.add(face);
  PRESETS.push({...LOOSE, styles, family:styles.Regular.family, full:true});
}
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
async function resolveSmooth() {
  const preset = PRESETS.find(p => p.id === 'smooth');
  const face = new FontFace('Smooth', 'url("previews/smooth.woff2")');
  try {
    await face.load();
    document.fonts.add(face);
    Object.assign(preset, {family:face.family, styles:{Regular:face}, full:true});
  } catch (error) {
    console.warn('Smooth preview unavailable', error);
    PRESETS.splice(PRESETS.indexOf(preset), 1);
  }
}
async function resolveBallpointe() {
  // Resolve the same face files on every host, including Vercel.
  const e=PRESETS.find(p=>p.id==='ballpointe');
  const styles = await Promise.all(['Cursive','Print'].map(async style => {
    const family = 'Belmonte-' + style;
    const face = new FontFace(family, 'url("local-fonts/belmonte-' + style.toLowerCase() + '.woff2")');
    await face.load();
    return [style, face];
  })).catch(error=>{
    console.warn('Ballpointe web fonts unavailable. Using the bundled FFFonts design.',error);
    return null;
  });
  if (!styles) return;
  Object.assign(e,{designer:'Typeheist',external:true,tags:['Ballpoint','Cursive + Print'],
    desc:'Textured ballpoint lettering by Typeheist. Try the connected Cursive hand or the more separated Print style.'});
  for (const [, face] of styles) document.fonts.add(face);
  e.styles = Object.fromEntries(styles);
  e.family = e.styles.Cursive.family;
  e.full = true;
}
async function ensureFull(e) {
  if (e.external) return e;
  if (e === draft && !await flushDraft()) throw new Error('Draft not ready');
  if (!e.full) { if (!e._fullP) e._fullP = buildEntry(e, true).finally(() => e._fullP = null); await e._fullP; } return e; }

/* ================= samples ================= */
const S = { samples: {}, rows: { up: ['H', 'O', 'A'], low: ['n', 'o', 'a'], dig: [] }, pen: 'pulpen', nib: 'round', ink: 'smooth', base: 'print', over: {}, alts: true, editingId: null, ver: 0 };
const INKC = { rough: '1', grain: 'g', dry: 'd', blot: 'b', ball: 'p', chalk: 'c', dots: 't', bristle: 's', spray: 'y' }, INKD = Object.fromEntries(Object.entries(INKC).map(([k, v]) => [v, k]));
const encStroke = s => s.w + (s.n && s.n !== 'round' || s.r ? ',' + (s.n || 'round') + ',' + (INKC[s.r] || '0') : '') + '|' + s.pts.map(p => Math.round(p[0]) + ',' + Math.round(p[1]) + (p[2]==null?'':','+p[2].toFixed(3))).join(' ');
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
function stampPath(ctx, s, k) { const ink = s.r === true ? 'rough' : s.r || ''; TK.inkStroke(ctx, s.pts.map(p => [p[0] * k, p[1] * k,p[2]]), s.w * k, s.n || 'round', ink, s.pts.length); }
function strokePath(ctx, s, k) {
  if ((s.n && s.n !== 'round') || s.r || s.pts.some(p=>p[2]!=null)) return stampPath(ctx, s, k);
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
// The browser draft and the named font are separate snapshots.
let pendingUpdate = false, comparedRecord, comparedVersion, differentLetters;
function syncDraftStatus() {
  const rec = S.editingId && MINE.find(r => r.id === S.editingId);
  if (!rec) {
    pendingUpdate = false;
    comparedRecord = null;
    return;
  }
  // Only compare the potentially large photo and stroke data after a
  // sample change. Sliders and name edits only need the style metadata.
  if (rec !== comparedRecord || S.ver !== comparedVersion) {
    const sorted = samples => JSON.stringify(Object.keys(samples).sort().map(ch => [ch, samples[ch]]));
    differentLetters = sorted(serSamples(S.samples)) !== sorted(rec.samples);
    comparedRecord = rec;
    comparedVersion = S.ver;
  }
  const style = r => JSON.stringify([r.base || 'print', r.nib || 'round', r.ink || 'smooth', r.alts !== false, r.over || {}]);
  pendingUpdate = differentLetters || S.dname !== rec.name || style(S) !== style(rec);
}
function saveDraftSoon() {
  const previous = pendingUpdate;
  syncDraftStatus();
  if (previous !== pendingUpdate) {
    renderSteps();
    if (CUR === 'draft') $('#rKind').textContent = pendingUpdate ? 'Draft · Update to save' : 'Your font · live';
  }
  clearTimeout(draftT);
  draftT = setTimeout(flushStorage, 500);
}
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
  if (u.all) { S.samples = u.all; if (u.rows) S.rows = u.rows; renderRows(); changed(); return; }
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
      <div class="szt"><input type="range" class="slider" id="edSize" min="0" max="${PENS.length - 1}" step="1" value="${idx}" aria-label="Pen size" aria-valuetext="${PENS[idx].label}"></div></div></div>`
    + `<div class="lab">Nib</div>${pick('nib', nib, penSwatchWide({ n: S.nib, r: pv.r }, Math.max(14, p.w)))}`
    + `<div class="lab">Texture</div>${pick('ink', ink, penSwatchWide({ n: S.nib, r: pv.r }, Math.max(14, p.w)))}`;
  paintSize();
  const fly = $('#penFly'); if (fly && !fly.hidden) openFly(fly.dataset.kind, true);
}
function paintSize() {
  const inp = $('#edSize'); if (!inp) return; const i = +inp.value, q = PENS[i];
  paintSlider(inp);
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
function cellHTML(ch) { return `<div class="cell" data-ch="${esc(ch)}"><canvas role="button" tabindex="0" aria-label="Select ${esc(ch)} to write"></canvas></div>`; }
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
  const pad = el.id === 'pad', s = S.samples[ch];
  if (pad) {
    guide(/[acegmnopqrsuvwxyz]/.test(ch) ? GD.x : 133, [5, 5], .24);
    guide(GD.base, [], .48);
  }
  if (!hasInk(ch)) {
    x.save(); x.fillStyle = ink; x.globalAlpha = pad ? .27 : .95;
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.font = `${pad ? 400 : 500} ${Math.round((pad ? 212 : 205) * ky)}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
    const m = x.measureText(ch);
    x.fillText(ch, w / 2, pad ? GD.base * ky : (h + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    x.restore();
  }
  el.classList.toggle('has', hasInk(ch));
  if (pad) el.querySelector('.tag').textContent = s?.kind === 'p' ? 'Photo' : '';
  else cv.setAttribute('aria-label', ch + (hasInk(ch) ? ', written' : ', empty'));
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
  el.addEventListener('click', () => setActive(ch));
  el.querySelector('canvas').addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActive(ch); }
  });
}
/* the big writing pad in the middle */
let ACTIVE = null;
const allLetters = () => [...S.rows.up, ...S.rows.low, ...S.rows.dig];
function activeLetter() { const all = allLetters(); if (!ACTIVE || !all.includes(ACTIVE)) ACTIVE = all.find(c => !hasInk(c)) || all[0]; return ACTIVE; }
const KIND = ch => /[A-Z]/.test(ch) ? 'capital' : /[a-z]/.test(ch) ? 'lowercase' : /[0-9]/.test(ch) ? 'number' : 'character';
function updatePadStatus(c = counts()) {
  const ch = activeLetter();
  $('#padClear span').textContent = 'Clear ' + ch;
  $('#padClear').disabled = !hasInk(ch);
  const empty = !Object.keys(S.samples).length;
  $('#resetBtn').disabled = empty;
  $('#padHint').textContent = empty && undo.at(-1)?.reset ? 'All cleared. Undo to restore.' : 'Write in your own style on the line';
  $('#wSub').innerHTML = c.up >= 3 && c.low >= 3 ? '<strong>Ready to generate</strong>' :
    `<span>Capitals <strong>${Math.min(3,c.up)}/3</strong></span><i aria-hidden="true"></i><span>Lowercase <strong>${Math.min(3,c.low)}/3</strong></span>`;
}
function setActive(ch) {
  if ($('.pad.drawing')) return;
  ACTIVE = ch; const p = $('#pad'); if (!p) return; p.dataset.ch = ch;
  const all = allLetters(), i = all.indexOf(ch), c = counts();
  $('#wTitle').textContent = `Write the ${KIND(ch)} ${ch}`;
  updatePadStatus(c);
  $$('#cells .cell').forEach(x => {
    const selected = x.dataset.ch === ch;
    x.classList.toggle('act', selected);
    x.querySelector('canvas').setAttribute('aria-pressed', selected);
  });
  const active = cellEl(ch);
  if (active && $('#stage').dataset.mode === 'write') {
    const strip = $('#cells'), bounds = strip.getBoundingClientRect(), rect = active.getBoundingClientRect();
    if (rect.left < bounds.left) strip.scrollLeft += rect.left - bounds.left;
    else if (rect.right > bounds.right) strip.scrollLeft += rect.right - bounds.right;
    if (document.activeElement.matches('.cell canvas')) active.querySelector('canvas').focus({ preventScroll: true });
  }
  $('#pad canvas').setAttribute('aria-label', 'Writing pad for ' + ch);
  $('#wPrev').disabled = i <= 0; $('#wNext').disabled = i >= all.length - 1;
  drawCellInto(p, ch);
}
function stepLetter(d) { const all = allLetters(), i = all.indexOf(activeLetter()); const n = all[i + d]; if (n) setActive(n); }
(function bindPad() {
  const el = $('#pad'), cv = el.querySelector('canvas'); let cur = null, raf = 0;
  let rect, pointer;
  const pt = e => {
    const p = [(e.clientX-rect.left)/rect.width*CW, (e.clientY-rect.top)/rect.height*CH];
    if (e.pointerType === 'pen' && e.pressure > 0) p.push(e.pressure);
    return p;
  };
  cv.addEventListener('pointerdown', e => {
    if (cur || e.button > 0) return;
    const ch = el.dataset.ch;
    if (S.samples[ch]?.kind === 'p') toast('Photo replaced. Undo restores the original letter.');
    rect = cv.getBoundingClientRect(); pointer = e.pointerId;
    e.preventDefault(); cv.setPointerCapture(e.pointerId);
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
  $('#padClear').addEventListener('click', () => { const ch = el.dataset.ch; if ($('.pad.drawing') || !S.samples[ch]) return; pushUndo(ch); delete S.samples[ch]; redrawCell(ch); changed(); });
  $('#wPrev').addEventListener('click', () => stepLetter(-1)); $('#wNext').addEventListener('click', () => stepLetter(1));
  $('#wClose').addEventListener('click', () => { setMode('home'); });
  new ResizeObserver(() => drawCellInto(el, el.dataset.ch)).observe(el);
  document.addEventListener('keydown', e => { if (e.defaultPrevented || $('.qg, .ovl:not([hidden]), .menu:not([hidden]), .pad.drawing') || $('#stage').dataset.mode !== 'write' || e.target.closest('input,textarea,[contenteditable=true]') || !$('#detail').hidden) return; if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); doUndo(); return; }
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight' || (e.key === 'Enter' && !e.target.closest('button,[role=button]'))) { e.preventDefault(); stepLetter(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); stepLetter(-1); } });
})();
/* ================= editor (right panel while writing) + quick guide ================= */
$('#edName').addEventListener('input', ev => { S.dname = ev.target.value.trim(); saveDraftSoon(); renderList(); if (isReady()) scheduleRebuild(900); });
$('#edHelp').addEventListener('click', quickGuide);
function paintEditor() { const n = $('#edName'); if (document.activeElement !== n) n.value = S.dname || ''; }
const QG = [
  { sel: ['#pad'], t: 'Draw here', p: 'Write one letter at a time and sit it on the line. Use the arrows or the strip below to move between letters.' },
  { sel: ['#edPenSec', '#penBtn'], t: 'Pick your pen', p: 'Size sets the stroke, Nib shapes the tip, Ink adds texture. Choose before you write and keep the same pen for every letter.' },
  { sel: ['#padActions'], t: 'Undo or start over', p: 'Clear removes the current letter. Reset all removes every sample. Undo reverses the last change.' },
  { sel: ['#edOut', '.wstyle'], t: 'Choose the output', p: 'Casual keeps letters apart, Semi-latin joins some, Latin joins every lowercase letter like real cursive. Name your font right above it.' },
];
function quickGuide() {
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
function enterWrite(ch) {
  if ($('#stage').dataset.mode==='home') setRMin(false);
  paintBase(); paintEditor(); closePanels(); setMode('write'); renderRows();
  setActive(ch && allLetters().includes(ch) ? ch : activeLetter());
  $('#pad canvas').focus({preventScroll:true});
}
function finishIntro() { $('#frame').classList.remove('arriving'); }
$('#fan').addEventListener('animationend', event => { if (event.animationName==='deckIn') finishIntro(); });
$('#frame').addEventListener('pointerdown', finishIntro, {once:true});
document.addEventListener('keydown',finishIntro,{once:true});
$('#homeCreate').addEventListener('click', async () => {
  const hero = $('.hero');
  if (hero.inert) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return enterWrite();
  finishIntro();
  hero.inert = true;
  const exit = (el, end) => el.animate([{}, end], {
    duration: 210, easing: 'cubic-bezier(.45,0,.72,.4)', fill: 'forwards'
  });
  const outgoing = [
    exit($('.homeBrand'), {opacity:0, transform:'translateY(-12px)'}),
    exit($('#fan'), {transform:'translateY(120%)'}),
    ...$$('.hero > :not(#fan)').map(el => exit(el, {opacity:0, transform:'translateY(-16px)'}))
  ];
  try {
    await Promise.allSettled(outgoing.map(a => a.finished));
    if ($('#stage').dataset.mode === 'home' && $('#detail').hidden) enterWrite();
  } finally {
    outgoing.forEach(a => a.cancel());
    hero.inert = false;
  }
});
$('#homePhoto').addEventListener('click', () => $('#photoIn').click());
$('#writeBtn').addEventListener('click', () => enterWrite());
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
  if ($('#pad').dataset.ch) updatePadStatus(c);
  const action = $('#goBtn');
  action.hidden = !isReady();
  action.setAttribute('aria-describedby', 'needMsg');
  $('#goLbl').textContent = SEEN_SAFE() ? 'Open preview' : 'Generate font';
  if (typeof renderSteps === 'function' && $('#stepsCard')) renderSteps();
  if ($('#rightP') && $('#rightP').classList.contains('rguide')) { renderGuide(); renderRail(); }
}
function SEEN_SAFE() { try { return SEEN; } catch { return false; } }
function editingName() { const r = MINE.find(f => f.id === S.editingId); return r ? r.name : 'font'; }
function changed() { S.ver++; saveDraftSoon(); updateCounts(); scheduleRebuild(); }
function hasDraft() { return !!(S.dname || Object.keys(S.samples).length || Object.keys(S.over).length); }
function newFont(message = 'Start a new font and discard the current draft? Fonts in Saved will stay there.') {
  if (hasDraft() && !confirm(message)) return false;
  SEEN = false; ACTIVE = null;
  S.dname = ''; S.samples = {}; S.over = {}; S.editingId = null;
  S.rows = { up: ['H', 'O', 'A'], low: ['n', 'o', 'a'], dig: [] };
  S.base = 'print'; S.pen = 'pulpen'; S.nib = 'round'; S.ink = 'smooth'; S.alts = true;
  undo.length = 0; $('#undoBtn').disabled = true;
  renderPens(); renderRows(); changed();
  return true;
}
$('#undoBtn').addEventListener('click', doUndo);
$('#resetBtn').addEventListener('click', () => {
  if ($('.pad.drawing') || !Object.keys(S.samples).length) return;
  undo.push({ all: S.samples, reset: true });
  if (undo.length > 80) undo.shift();
  $('#undoBtn').disabled = false;
  S.samples = {}; SEEN = false; renderRows(); changed();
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
    if (!SEEN && (dirty || draftJob || !draft.family)) await generateWith(draft, prepare);
    else await prepare();
    select('draft');
  } catch { toast('Could not build the preview. Check your letters and try again.'); }
  finally { generating = false; updateCounts(); }
});
/* generating sequence */
/* generating: the same orange ASCII tiles as the home hover, sweeping across the grid with the progress */
const gridCell = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--grid-cell'));
const genFX = (() => {
  const S = gridCell, POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:;.,_-#@[]><\/=+*?!';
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
    act = keep; ctx.fillStyle = '#fff'; ctx.font = '500 9.6px "JetBrains Mono","IBM Plex Mono",ui-monospace,Menlo,monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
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
  $('#gBar').style.width = '35%';
  $('#gStep').textContent = 'Building your preview…';
  const { up, low, dig } = counts();
  $('#gCount').textContent = (up + low + dig) + ' samples';
  const start = performance.now();
  if (!calm) genFX.start(() => Math.min(95, (performance.now() - start) / 12));
  let err; try { await fn(); } catch (x) { err = x; }
  if (err) { genFX.stop(); g.classList.remove('on'); g.setAttribute('aria-hidden', 'true'); throw err; }
  $$('#gGlyphs b').forEach(b => b.style.fontFamily = famCSS(e));
  const n = e.res ? e.res.info.glyphCount : 0;
  $('#gBar').style.width = '100%'; $('#gCount').textContent = num(n) + ' glyphs'; $('#gStep').textContent = `Done. ${num(n)} glyphs, ${num(e.res ? e.res.info.kernPairs : 0)} kerning pairs`; $('#gBadge').textContent = 'Ready';
  g.classList.add('done'); genFX.finish();
  await sleep(calm ? 0 : 280);
  g.classList.remove('on'); g.setAttribute('aria-hidden', 'true'); genFX.stop();
}
/* menus */
function toggleMenu(m, btn) { const open = m.hidden; $$('.menu').forEach(x => x.hidden = true); m.hidden = !open; btn.setAttribute('aria-expanded', open); }
$('#plusBtn').addEventListener('click', e => {
  e.stopPropagation(); toggleMenu($('#plusMenu'), $('#plusBtn'));
  if (!$('#plusMenu').hidden) $('#plusMenu button').focus();
});
document.addEventListener('click', e => { if (!e.target.closest('.menu')) $$('.menu').forEach(x => x.hidden = true); });
$('#mAdd').addEventListener('click', () => { $('#plusMenu').hidden = true; openPicker(); });
$('#mPhoto').addEventListener('click', () => { $('#plusMenu').hidden = true; $('#photoIn').click(); });
$('#mNew').addEventListener('click', () => { $('#plusMenu').hidden = true; if (newFont() !== false) enterWrite(); });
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
$('#pkCancel').addEventListener('click', () => $('#pkOvl').hidden = true);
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
  x.font = `500 ${fs}px system-ui`;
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
paintSlider($('#phSens'));
$('#phSens').addEventListener('input', event => paintSlider(event.target));
$('#phSens').addEventListener('change', procPhoto);
$('#phCancel').addEventListener('click', () => { $('#phOvl').hidden = true; PH = null; });
$('#phUse').addEventListener('click', () => {
  const labs = phLabels(), use = PH.boxes.map((b, i) => [b, labs[i]]).filter(p => p[1]);
  const existing = use.filter(([, ch]) => hasInk(ch)).map(([, ch]) => ch);
  if (existing.length && !confirm('Replace the current samples for ' + existing.join(', ') + '?')) return;
  // An import is a single action even when it replaces multiple letters.
  undo.push({ all: { ...S.samples }, rows: structuredClone(S.rows) });
  if (undo.length > 80) undo.shift();
  $('#undoBtn').disabled = false;
  const maxH = Math.max(...use.map(([b]) => b.y1 - b.y0 + 1)), f = Math.min(1, 190 / maxH);
  for (const [b, ch] of use) {
    const w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1, set = new Set(b.ids);
    const full = document.createElement('canvas'); full.width = w; full.height = h; const fx = full.getContext('2d'); const id = fx.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (set.has(PH.lab[(b.y0 + y) * PH.W + b.x0 + x])) id.data[(y * w + x) * 4 + 3] = 255;
    fx.putImageData(id, 0, 0);
    const o = document.createElement('canvas'); o.width = Math.max(1, Math.round(w * f)); o.height = Math.max(1, Math.round(h * f)); const ox = o.getContext('2d'); ox.imageSmoothingQuality = 'high'; ox.drawImage(full, 0, 0, o.width, o.height);
    S.samples[ch] = { kind: 'p', png: o.toDataURL('image/png'), src: PH.id, img: o };
    const r = S.rows[rowOf(ch)]; if (!r.includes(ch)) r.push(ch);
  }
  $('#phOvl').hidden = true; PH = null; changed(); enterWrite(allLetters().find(c => !hasInk(c))); if (!isReady()) toast(`${use.length} letter${use.length > 1 ? 's' : ''} added from your photo.`);
});

/* ================= preview & panels ================= */
let CUR = PRESETS[0].id;
const draft = { id: 'draft', kind: 'draft', name: 'Your font', color: '#e7f7d2', st: null, samples: [] };
const curEntry = () => CUR === 'draft' ? draft : FONTS.get(CUR) || draft;
const entryName = e => e.id === 'draft' ? (S.dname || (S.editingId ? editingName() : 'Your font')) : e.name;
function setMode(m) {
  finishIntro();
  $('#stage').dataset.mode = m;
  $('#rEdit').hidden = m !== 'write';
  $('#tray').classList.toggle('w', m === 'write');
  if (m==='home') { closePanels(); $('#homeCreate').focus({preventScroll:true}); }
  if (m==='preview') {
    const label=CUR==='draft'?'Edit letters':'Create your font';
    $('#writeBtn span').textContent=label;
    $('#writeBtn .shortLabel').textContent=CUR==='draft'?'Edit':'Create';
    $('#writeBtn').setAttribute('aria-label',label);
  }
  setTimeout(() => { if ($('#stage').dataset.mode !== m) return; renderRight(); renderList(); if (m === 'home') fitCovers(); });
}
async function select(id) {
  if (id !== 'draft' && !FONTS.has(id) && !(await openMine(id))) return;
  const selected = FONTS.get(id);
  if (selected?.external && !selected.full) {
    try { await ensureFull(selected); } catch { openDetail(id); return; }
  }
  if (id === 'draft') {
    if (!draft.family) return;
    SEEN = true;
  }
  CUR = id; setMode('preview'); closePanels(); renderAll();
  if (id !== 'draft') prepareSelection(id);
}
async function prepareSelection(id) {
  try {
    const entry = FONTS.get(id) || await openMine(id);
    if (!entry || CUR !== id) return;
    await ensureFull(entry);
    if (CUR === id) renderRight();
  } catch {
    if (CUR === id) toast('Could not load the font. Select its name again to retry.');
  }
}
function renderAll() { renderList(); renderFan(); renderPreview(); renderRight(); renderSteps(); }
let SEEN = false;
const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M5 12l4 4 10-10"/></svg>';
function renderSteps() {
  const saved = !!S.editingId && !pendingUpdate && isReady();
  const c = counts(), dl = saved && lsGet('fffonts.dl.' + S.editingId);
  const st = [
    ['up', 'pen', 'Write 3 capitals', `${Math.min(3, c.up)} of 3 written`, c.up >= 3], ['low', 'type', 'Write 3 lowercase', `${Math.min(3, c.low)} of 3 written`, c.low >= 3],
    ['see', 'sparkle', 'Generate your font', 'Build and preview it', (SEEN || !!S.editingId) && isReady()], ['save', 'save', pendingUpdate ? 'Update saved font' : 'Save it', pendingUpdate ? 'Changes in draft' : 'Name it, keep it', saved], ['dl', 'download', 'Download .otf', 'Install anywhere', dl && !!S.editingId],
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
const PAT = { draft: '#141414', [LOOSE.id]:LOOSE.color, ...Object.fromEntries(PRESETS.map(p => [p.id,p.color])) };
const INK = { draft: '#ff5a1f', [LOOSE.id]:LOOSE.ink, ...Object.fromEntries(PRESETS.map(p => [p.id,p.ink])) };
const patOf = (id, color) => PAT[id] || `${DOTS('rgba(0,0,0,.13)', 10, 1.1)} 0 0/10px 10px,${color || '#e7f7d2'}`;
function glTile(e, color) { return `<span class="gl" style="background:${patOf(e.id, color)};color:${INK[e.id] || 'var(--ink)'};font-family:${famCSS(e)}">Aa</span>`; }
function renderList() {
  const it = (id, e, color, sub, det) => `<button class="item" data-f="${esc(id)}" aria-current="${CUR === id && $('#stage').dataset.mode === 'preview'}">${glTile(e, color)}<span class="nm"><b>${esc(entryName(e))}</b><i>${esc(sub)}</i></span><span class="go" data-det="${esc(id)}" role="button" tabindex="0" aria-label="Open details page for ${esc(entryName(e))}" title="Details page">${icon('upright', 14)}</span><span class="more" data-more="${esc(id)}" role="button" tabindex="0" aria-haspopup="menu" aria-label="Actions for ${esc(entryName(e))}">${icon('dots', 17)}</span></button>`;
  let h = draft.family && isReady() ? `<div class="lh">Your font</div>` + it('draft', draft, '', `${draft.res ? draft.res.info.fromSamples : 0} letters from your hand`, false) : '';
  const W = $('#stage') && $('#stage').dataset.mode === 'write';
  h += `<div class="lh">Ready-made <span>${PRESETS.length}</span></div>` + (W ? `<div class="lcovs">${PRESETS.map(p => { const C = COVER[p.id], e = FONTS.get(p.id) || p; return `<button class="lcov" data-cov="${p.id}" aria-label="Open ${esc(p.name)}"><div class="cov" style="background:${C.bg};color:${C.ink}">${C.html(famCSS(e))}</div></button>`; }).join('')}</div>` : '') + (W ? '' : PRESETS.map(p => it(p.id, FONTS.get(p.id) || p, p.color, p.tags.join(' · '), true)).join(''));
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
let fanFirst = true;
const series = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
const motifs = {
  lunetta: series(10, i => '<ellipse cx="300" cy="200" rx="340" ry="' + (102+i*9) + '" transform="rotate(' + (-28+i*2) + ' 300 200)" fill="none" stroke="currentColor" stroke-width="2"/>'),
  smooth: series(7, i => '<path d="M32 298 Q195 140 485 77 Q515 69 491 87 Q251 163 32 298Z" fill="currentColor" transform="translate('+ (i*8) +' '+ (i*28-72) +')"/>'),
  rivet: series(36, i => '<path d="M' + (20+16*i) + ' 0v' + (i%3 ? 52 : 82) + 'm0 400v-110" stroke="currentColor" stroke-width="6"/>'),
  ballpointe: '',
  // A single halftone spiral, tapered towards its outer edge.
  loose: '<g fill="currentColor">' + series(144, i => {
    const t = Math.sqrt(i / 144), angle = i * Math.PI * (3 - Math.sqrt(5));
    const x = 300 + 176 * t * Math.cos(angle), y = 200 + 176 * t * Math.sin(angle);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(11 - 8 * t * t).toFixed(1)}"/>`;
  }) + '</g>',
  kobar: series(8, i => '<path d="M' + (i*49+198) + ' -10l-260 420" stroke="currentColor" stroke-width="' + (5+i*4) + '"/>'),
  tinta: series(12, i => '<ellipse cx="300" cy="200" rx="210" ry="90" transform="rotate(' + (i*15) + ' 300 200)" fill="none" stroke="currentColor" stroke-width="3"/>')
};
const COVER = Object.fromEntries([...PRESETS,LOOSE].map((p,i) => [p.id, {
  bg: p.color, ink: p.ink,
  html: f => '<svg aria-hidden="true" class="motif" viewBox="0 0 600 400" style="color:'+p.accent+'">'+motifs[p.id]+'</svg>' +
    '<span class="c tl">FF / 0'+(i+1)+'</span><span class="c tr">'+p.tags[1]+'</span>' +
    '<div class="mid"><b class="nm" style="font-family:'+f+';font-size:'+ [26,24,31,21,25,26,27][i] +'cqw">'+(p.id==='rivet'?'RIVET':p.name)+'</b></div>' +
    '<span class="c bl">'+p.tags[0]+'</span><span class="c br">Aa – 09</span>'
}]));
let fitFrame;
function fitCovers() {
  if (fitFrame) return;
  fitFrame = requestAnimationFrame(() => {
    fitFrame = 0;
    const sizes = $$('.lcov .cov .nm, .lcov .cov .sub').map(el => {
      const box = el.closest('.lcov').clientWidth * (el.classList.contains('nm') ? .86 : .8);
      const width = el.scrollWidth;
      return [el, width > box ? 'scale(' + (box / width).toFixed(3) + ')' : ''];
    });
    for (const [el, transform] of sizes) el.style.transform = transform;
  });
}
addEventListener('resize', () => fitCovers());
// Evenly spaced seats along one arc. Wrap only beyond the clipped edges.
const fanLoop = (() => {
  const fan = $('#fan'), stage = $('#stage'), detail = $('#detail');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 600px)');
  const desktop = matchMedia('(min-width: 1001px)');
  let cards=[], phase=.5, speed=1, frame=0, last=0, hover, focus, drag, suppress=false;
  let pitch = 7.85;
  const step = () => compact.matches ? 23 : pitch;
  function measurePitch(){
    // Keep the same overlap when the available height constrains book width.
    pitch=desktop.matches && cards[0]?.offsetWidth
      ? 8.65 * cards[0].offsetWidth / (innerWidth * .1584) : 7.85;
  }
  // The button stays on its orbit. Centre the open spine over the original cover.
  function placeSpread(card) {
    const r=card.getBoundingClientRect(), width=card.offsetWidth, height=card.offsetHeight;
    if (!width || !height) return;
    const angle=new DOMMatrix(card.style.transform || 'none');
    const top=reduce.matches ? 12 : $('.homeActions').getBoundingClientRect().bottom+16;
    const bottom=innerHeight-(desktop.matches && !reduce.matches ? Math.min(36,innerHeight*.03)+60 : 16);
    const scale=Math.min(1.15,(bottom-top)/height,(innerWidth-32)/(2*width));
    const inset=width*scale+16;
    const cx=r.left+r.width/2, cy=r.top+r.height/2;
    const spine=Math.max(inset,Math.min(innerWidth-inset,cx));
    const dx=spine-cx+width*scale/2;
    const dy=Math.max(top+height*scale/2,Math.min(cy-18,bottom-height*scale/2))-cy;
    card.style.setProperty('--lift','rotate('+(-Math.atan2(angle.b,angle.a))+'rad) translate('+dx+'px,'+dy+'px) scale('+scale+')');
  }
  function draw() {
    const n=cards.length;
    cards.forEach((card,i)=>{
      const offset=((i+phase)%n+n)%n-n/2;
      // Stack by position, so a card wraps behind its neighbour offscreen.
      const layer=n-Math.floor(offset+n/2);
      if(card._layer!==layer){
        card._layer=layer;
        card.style.setProperty('--layer',layer);
      }
      // Carry the last sliver of a tall cover past the viewport before it wraps.
      const edge = compact.matches || desktop.matches ? 0 : Math.max(0, Math.abs(offset)-2.4);
      const angle = offset*step() + Math.sign(offset)*edge*edge*9;
      card.style.transform='rotate('+angle.toFixed(4)+'deg)';
    });
  }
  function tick(now) {
    frame=0;
    const elapsed=Math.max(0,now-last)/1000, dt=Math.min(.08,elapsed);
    last=now;
    const target=hover || focus || drag ? 0 : 1;
    speed+=(target-speed)*(1-Math.exp(-elapsed*(target?6:18)));
    if(Math.abs(speed-target)<.008) speed=target;
    phase=(phase+dt*speed/4.8)%cards.length;
    draw();
    if(!speed && hover) placeSpread(hover);
    if(speed || target) frame=requestAnimationFrame(tick);
  }
  function sync() {
    const active=!reduce.matches && !document.hidden && detail.hidden && stage.dataset.mode==='home';
    if(!active || !cards.length) {
      cancelAnimationFrame(frame); frame=0;
      if(reduce.matches) cards.forEach(c=>c.style.removeProperty('transform'));
      return;
    }
    if(!frame){last=performance.now();frame=requestAnimationFrame(tick);}
  }
  function reveal(card) {
    if(reduce.matches) return;
    const i=cards.indexOf(card);
    if(i<0) return;
    const offset=((i+phase)%cards.length+cards.length)%cards.length-cards.length/2;
    const limit=compact.matches ? .45 : 1.3;
    phase+=Math.max(-limit,Math.min(limit,offset))-offset;
    draw();
  }
  fan.addEventListener('focusin',e=>{
    if(e.target.matches(':focus-visible')){focus=e.target; speed=0; reveal(focus);placeSpread(focus);sync();}
  });
  fan.addEventListener('focusout',()=>{focus=null;sync();});
  fan.addEventListener('pointerdown',e=>{
    suppress=false;
    if(e.pointerType==='mouse'||reduce.matches||!e.isPrimary) return;
    drag={x:e.clientX,phase,width:fan.clientWidth};
    speed=0;sync();
  });
  fan.addEventListener('pointermove',e=>{
    if(!drag||!e.isPrimary) return;
    const dx=e.clientX-drag.x;
    if(!suppress && Math.abs(dx)<6) return;
    if(!suppress) fan.setPointerCapture(e.pointerId);
    suppress=true;
    phase=drag.phase+dx/drag.width*180/Math.PI/step()/(compact.matches ? 1.02 : desktop.matches ? 1.192 : 1.49);
    draw();
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture']) fan.addEventListener(event,()=>{drag=null;sync();});
  fan.addEventListener('click',e=>{
    if(suppress && e.detail){e.stopImmediatePropagation();suppress=false;}
  },true);
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',mount);
  desktop.addEventListener('change',mount);
  compact.addEventListener('change',sync);
  window.addEventListener('resize',()=>{
    measurePitch();
    if(focus) { reveal(focus);placeSpread(focus); }
    if(hover) placeSpread(hover);
  });
  const observer=new MutationObserver(()=>{measurePitch();sync();});
  observer.observe(stage,{attributes:true,attributeFilter:['data-mode']});
  observer.observe(detail,{attributes:true,attributeFilter:['hidden']});
  // A second run keeps both edges filled as the smaller books cross the viewport.
  function mount(){
    fan.querySelectorAll('[data-repeat]').forEach(el=>el.remove());
    const books=Array.from(fan.children);
    const repeat=desktop.matches && !reduce.matches;
    if(repeat) for(const book of books){
      const copy=book.cloneNode(true);
      copy.dataset.repeat='';
      copy.tabIndex=-1;
      copy.setAttribute('aria-hidden','true');
      fan.append(copy);
    }
    cards=Array.from(fan.children);
    hover=focus=drag=null;
    for(const card of cards){
      card.classList.remove('inspecting','closing');
      if(card._bound) continue;
      card._bound=true;
      card.addEventListener('pointerenter',e=>{
        if(e.pointerType==='touch') return;
        hover=card;
        card.classList.remove('closing');
        placeSpread(card);
        card.classList.add('inspecting');
        sync();
      });
      card.addEventListener('pointerleave',()=>{
        if(hover!==card) return;
        hover=null;
        card.classList.remove('inspecting');
        // Keep the returning cover above its neighbours until it lies flat.
        const turn=card.querySelector('.leaf').getAnimations().find(a=>a.transitionProperty==='transform');
        if(turn){
          card.classList.add('closing');
          const done=()=>card.classList.remove('closing');
          turn.finished.then(done,done);
        }
        sync();
      });
    }
    measurePitch();
    if(!reduce.matches) draw();
    sync();
  }
  return mount;
})();

const cardNotes = {
  lunetta:'Fine pen script', smooth:'Painted brush', rivet:'Bold square tips',
  ballpointe:'Ballpoint script', kobar:'Fast brush strokes', tinta:'Broad nib script', loose:'Cut-edge script'
};
// Use the ink bounds of each face, so the baseline and surrounding copy stay fixed.
const heroWord = (() => {
  const host=$('#heroLetters'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const svgNS='http://www.w3.org/2000/svg';
  const label = host.textContent;
  let timer, index=0, words=[];
  function sync(){
    clearInterval(timer);
    if(words.length<2 || reduce.matches || document.hidden || !$('#detail').hidden || $('#stage').dataset.mode!=='home') return;
    timer=setInterval(()=>{
      words[index].classList.remove('current');
      index=(index+1)%words.length;
      words[index].classList.add('current');
    },2400);
  }
  const observer=new MutationObserver(sync);
  observer.observe($('#stage'),{attributes:true,attributeFilter:['data-mode']});
  observer.observe($('#detail'),{attributes:true,attributeFilter:['hidden']});
  reduce.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  return cards=>{
    if(!cards.every(c=>c.e.family)) return;
    const svg=document.createElementNS(svgNS,'svg');
    // The SVG bottom edge shares the heading baseline. Keep y=0 for every hand.
    svg.setAttribute('viewBox','0 -100 302 100');
    svg.setAttribute('preserveAspectRatio','none');
    svg.setAttribute('aria-hidden','true');
    const ctx=document.createElement('canvas').getContext('2d');
    words=cards.map(({e},i)=>{
      ctx.font='100px "' + e.family + '"';
      const m=ctx.measureText(label);
      const w=m.actualBoundingBoxRight+m.actualBoundingBoxLeft;
      const k=Math.min(302/w,82/m.actualBoundingBoxAscent);
      const x=(302-w*k)/2+m.actualBoundingBoxLeft*k;
      const word=document.createElementNS(svgNS,'text');
      word.setAttribute('font-family',e.family);
      word.setAttribute('font-size','100');
      word.setAttribute('transform','translate('+x+' 0) scale('+k+')');
      word.textContent=label;
      if(i===index)word.classList.add('current');
      svg.append(word);
      return word;
    });
    host.replaceChildren(svg);
    sync();
  };
})();
const specimenLines = ['The quick brown', 'fox jumps over', 'the lazy dog', '0123456789'];
function bookCover(p, i, entry) {
  const family = famCSS(entry);
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = entry.family ? '100px "' + entry.family + '"' : '100px sans-serif';
  const widest = Math.max(...specimenLines.map(line => ctx.measureText(line).width));
  const size = Math.min(17, 7900/widest).toFixed(2) + 'cqw';
  // Centre the visible ink, including swashes that extend beyond the advance width.
  const title = p.id === 'rivet' ? 'RIVET' : p.name;
  const m = ctx.measureText(title);
  const bounds = [-m.actualBoundingBoxLeft, -m.actualBoundingBoxAscent,
    m.actualBoundingBoxRight+m.actualBoundingBoxLeft, m.actualBoundingBoxAscent+m.actualBoundingBoxDescent];
  const art = p.id === 'ballpointe'
    ? '<path d="M32 310C206 245 581 -20 494 46S-10 406 126 339S570 78 491 151S183 377 286 330L560 219" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>'
    : motifs[p.id];
  const pattern = `<svg aria-hidden="true" class="motif" viewBox="0 0 600 400" style="color:${p.id==='ballpointe'?p.ink:p.accent}">${art}</svg>`;
  return `<div class="book" style="--hand:${family}">
    <div class="samplePage">
      <div class="sampleText" style="font-size:${size}">${specimenLines.map(line=>`<span>${line}</span>`).join('')}</div>
      <span class="cardNote"><b>${p.name}</b><span>${cardNotes[p.id]}</span></span>
    </div>
    <div class="leaf">
    <div class="endpaper">${pattern}</div>
    <div class="cov">
    <span class="c tl">FF / 0${i+1}</span><span class="c tr">${p.tags[1]}</span>
    <svg class="mid" viewBox="${bounds.join(' ')}" aria-hidden="true"><text>${title}</text></svg>
    ${pattern}
    <span class="c bl">${p.tags[0]}</span><span class="c br">Aa – 09</span>
  </div></div></div>`;
}
function renderFan() {
  const cards = PRESETS.map(p => ({ p, e: FONTS.get(p.id) || p }));
  const fan = $('#fan'), key = cards.map(c => c.e.family || '').join('|');
  if (fan._key === key) return;
  fan._key = key;
  const focused = document.activeElement.closest('#fan [data-f]')?.dataset.f;
  fan.classList.toggle('anim', fanFirst);
  fan.innerHTML = cards.map(({ p, e }, n) => {
    return `<button class="fcard" style="--i:${n};--paper:${p.color};--ink-color:${p.ink}" data-f="${p.id}" aria-label="Preview ${p.name}, ${p.tags.join(', ')}">
      <div class="cardSheet">${bookCover(p,n,e)}</div></button>`;
  }).join('');
  heroWord(cards);
  fanLoop();
  if (focused) fan.querySelector('[data-f="' + focused + '"]')?.focus({ preventScroll: true });
  fitCovers();
  if (fanFirst && cards.some(c => c.e.family)) { fanFirst = false; setTimeout(() => fan.classList.remove('anim'), 1600); }
}
$('#fan').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; MORPH = { el: b.querySelector('.book'), id: b.dataset.f }; openDetail(b.dataset.f); });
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
  { k: 'width', ic: 'width', h: 'Narrow or wide letters', label: 'Letter width', min: 0.6, max: 1.6, step: 0.01, f: v => Math.round(v * 100) + '%' },
  { k: 'spacing', ic: 'spacing', h: 'Room between letters', label: 'Spacing', min: 0.6, max: 1.6, step: 0.01, f: v => Math.round(v * 100) + '%' },
  { k: 'wobble', ic: 'wobble', h: 'Hand-made jitter in the lines', label: 'Wobble', min: 0, max: 1, step: 0.01, f: v => Math.round(v * 100) + '%' },
  { k: 'texture', ic: 'brush', h: 'Rough, crayon-like edges', label: 'Edge texture', min: 0, max: 1, step: 0.01, f: v => Math.round(v * 100) + '%' },
];

// Preserve native range controls for touch, keyboard and assistive technology.
function tuneCtl(t, v, id, vid, def, hint) {
  return `<div class="tune tk">
    <label class="tlb" for="${id}"${hint ? ` title="${t.h}"` : ''}>${t.label}</label>
    <b class="tv" id="${vid}">${t.f(v)}</b>
    <button type="button" class="trs" data-def="${def}" aria-label="Reset ${t.label}" title="Reset ${t.label}">${icon('undo', 14)}</button>
    <input type="range" class="slider" id="${id}" data-k="${t.k}" min="${t.min}" max="${t.max}" step="${t.step}" value="${v}">
  </div>`;
}
function paintSlider(input) {
  const fraction = (input.valueAsNumber - Number(input.min)) / (input.max - input.min);
  input.style.setProperty('--fill', fraction * 100 + '%');
}
function paintControl(tk) {
  const input = tk.querySelector('input'), reset = tk.querySelector('.trs');
  paintSlider(input);
  input.setAttribute('aria-valuetext', tk.querySelector('.tv').textContent);
  reset.disabled = Math.abs(input.valueAsNumber - reset.dataset.def) < input.step / 2;
}
function paintTune(root) { $$('.tk', root).forEach(paintControl); }
document.addEventListener('input', event => {
  const tk = event.target.closest('.tk');
  if (tk) paintControl(tk);
});
document.addEventListener('click', event => {
  const reset = event.target.closest('.tk .trs');
  if (!reset) return;
  const input = reset.parentElement.querySelector('input');
  input.value = reset.dataset.def;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.focus({ preventScroll: true });
});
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
    <p class="pdesc">${ready ? 'Preview your handwriting. Download the full character set as an .otf file.' : 'Draw 3 capitals and 3 lowercase letters, one at a time. FFFonts builds the rest from your strokes.'}</p></div>
    <div class="lets" aria-label="Letters written">${lets.map(ch => `<span class="${hasInk(ch) ? 'on' : ch === next ? 'nx' : ''}">${hasInk(ch) ? icon('check', 14) : esc(ch)}</span>`).join('')}</div>
    <div><div class="sh" style="margin-bottom:10px">What you get</div><div class="gl">
      ${g('grid', 'A full character set', 'Letters, numbers, punctuation and accents')}
      ${g('kern', 'Spacing and kerning', 'Measured from your letter shapes')}
      ${g('shuffle', 'Natural variation', 'Optional alternates for repeated letters')}
      ${g('weight', 'Six weights', 'Thin to Black, one .otf each or a zip')}</div></div>
    <div class="tips"><b>Tips</b><p>Use the same pen for every letter.</p><p>Sit each letter on the line.</p><p>Letters on paper? Use a photo from the tray.</p></div>
    <p class="pdesc">Choose a cover to explore a font, or select its name in Fonts to test your own text.</p>
  </div>`;
}
function renderRight() {
  const guide = $('#stage').dataset.mode !== 'preview'; $('#rightP').classList.toggle('rguide', guide); $('#rightP').setAttribute('aria-label', guide ? 'Getting started' : 'Style');
  $('#openR span').textContent = guide ? ($('#stage').dataset.mode === 'write' ? 'Editor' : 'Guide') : 'Style';
  $('#rBarT').textContent = guide ? ($('#stage').dataset.mode === 'write' ? 'Editor' : 'Getting started') : 'Font'; setTimeout(renderRail);
  if (guide) { renderGuide(); return; }
  const e = curEntry(); if (RTAB === 'w') setTimeout(renderWeights);
  const editable = CUR === 'draft' && !!draft.st, st = editable ? draft.st : (e.st || {});
  $('#rTitle').textContent = entryName(e);
  const rt = $('#rTile'); rt.style.background = patOf(e.id, e.color); rt.style.color = INK[e.id] || 'var(--ink)'; rt.style.fontFamily = famCSS(e);
  $('#rKind').innerHTML = CUR === 'draft' ? (draft.family ? (pendingUpdate ? 'Draft · Update to save' : '<i class="live"></i>Your font · live') : 'Your font · not started') : e.kind === 'mine' ? 'Saved font' : 'Ready-made font';
  $('#saveBtn').hidden = CUR !== 'draft'; $('#saveBtn').innerHTML = icon('save', 15) + (S.editingId ? 'Update' : 'Save'); $('#saveBtn').disabled = !draft.family || !isReady();
  $('#exportBtn').hidden = !!e.external;
  $('#rtW').lastChild.textContent = e.external ? 'Styles' : 'Weights';
  $('#exportBtn').disabled = !e.family && !e.external; $('#rDet').disabled = !e.family;
  paintBase(); $('#altsBtn').setAttribute('aria-checked', S.alts);
  $('#tuneNote').textContent = 'measured from your letters';
  for (const id of ['#baseSec', '#tuneHead', '#altsWrap', '#resetTune']) $(id).hidden = !editable;
  if (e.external) {
    $('#rKind').textContent = e.designer + ' · Preview';
    $('#tgrid').innerHTML = '<p class="pdesc">' + esc(e.desc) + '</p><button class="pill" id="seeStyles">Compare styles</button>';
    if (Object.keys(e.styles || {}).length===1) $('#seeStyles').textContent = 'View specimen';
    $('#seeStyles').onclick = () => openDetail(e.id, 'styles');
    $('#rInfo').innerHTML = '<div class="sec"><p class="pdesc">' + esc(e.desc) + '</p></div>';
    return;
  }
  $('#tgrid').innerHTML = CUR !== 'draft' ? `<div class="locked">${icon('sliders',16)}<span>Adjust a copy of ${esc(entryName(e))}. The original stays unchanged.</span></div><button class="pill" id="adjustCopy">Customize a copy</button>` : !editable ? `<div class="locked">${icon('lock', 16)}<span>Style controls appear once you write 3 capitals and 3 lowercase letters.</span></div>` :
    TUNE.map(t => { const v = st[t.k] ?? (t.k === 'width' || t.k === 'spacing' ? 1 : 0); return tuneCtl(t, v, 'tu-' + t.k, 'tv-' + t.k, tuneDef(e, t.k), true); }).join('');
  $('#adjustCopy')?.addEventListener('click', () => openDetail(e.id, 'custom'));
  if (editable) paintTune($('#tgrid'));
  for (const id of ['#altsBtn', '#resetTune']) $(id).disabled = CUR !== 'draft'; $$('#baseSec [data-base]').forEach(b => b.disabled = CUR !== 'draft');
  const i = e.res && e.res.info, preset = PRESETS.find(p => p.id === e.id);
  const stat = (ic, v, l) => `<div class="stat">${icon(ic, 16)}<b>${v}</b><span>${l}</span></div>`;
  $('#rInfo').innerHTML = i ? `${preset ? `<div class="sec"><p class="pdesc">${esc(preset.desc)}</p></div>` : ''}<div class="sec"><div class="stats">${stat('grid', num(i.glyphCount), CUR === 'draft' && !draft.full ? 'glyphs in preview' : 'glyphs')}${stat('kern', num(i.kernPairs), 'kerning pairs')}${stat('shuffle', i.alternates, 'alternates')}${stat('globe', '25', 'languages')}</div></div>
    ${i.fromSamples ? `<div class="sec"><div class="sh">Written by hand <span>${i.fromSamples} letters</span></div><div class="handchips">${[...i.sampleChars].map(c => `<span>${esc(c)}</span>`).join('')}</div></div>` : ''}
    ${i.hand ? `<div class="sec"><div class="sh">How you write <span>used for every other letter</span></div><div class="htraits">${[['Stroke contrast', i.hand.weights && i.hand.variable ? 'varies by direction' : 'even'], ...(i.hand.force ? [['Pressure','from stylus']] : []), ['Vertical lines', i.hand.bowV ? `bowed ${i.hand.bowV > 0 ? 'right' : 'left'} ${Math.round(Math.abs(i.hand.bowV) * 100)}%` : 'straight'], ['Horizontal lines', i.hand.tilt ? `${i.hand.tilt > 0 ? 'rising' : 'falling'} ${Math.abs(i.hand.tilt)}°` : 'level'], ['Curves', i.hand.corner > .5 ? 'angular, with corners' : i.hand.corner < .2 ? 'very smooth' : 'smooth'], ['Loops', i.hand.ring ? 'from your sample' : i.hand.gap > .02 ? 'left slightly open' : 'closed'], ['Line jitter', i.hand.jitter > .006 ? 'shaky' : i.hand.jitter > .002 ? 'a little' : 'steady']].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div></div>` : ''}
    ${i.derivedChars ? `<div class="sec"><div class="sh">Rebuilt from your strokes <span>${i.derivedChars.length} letters</span></div><p class="pdesc" style="margin-bottom:8px">Cut and reassembled from your own stems, bowls and arches, so they share your anatomy.</p><div class="handchips">${[...i.derivedChars].map(c => `<span>${esc(c)}</span>`).join('')}</div></div>` : ''}
    <div class="sec"><div class="stack">${CUR === 'draft' ? `<button class="pill acc" data-act="det">${icon('upright', 15)}Open details page</button><button class="pill" data-act="save">${icon('save', 15)}${S.editingId ? 'Update saved font' : 'Save font'}</button>` : `<button class="pill acc" data-act="det">${icon('upright', 15)}Open details</button><button class="pill" data-act="pdf">${icon('book', 15)}PDF guide</button>`}<button class="pill" data-act="otf">${icon('download', 15)}Download .otf</button></div>${CUR === 'draft' ? `<p class="muted" style="font-size:11.5px">The preview holds the basic set. Saving or exporting builds the full font with accents.</p>` : ''}</div>` : `<div class="sec"><div class="locked">Preparing font…</div></div>`;
}
$('#rInfo').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act; if (a === 'save') openSave(); if (a === 'det') openDetail(CUR); if (a === 'pdf') makePDF(curEntry(), b); if (a === 'otf') downloadOTF(CUR, b); });
const panelTabs = [$('#rtStyle'), $('#rtW'), $('#rtInfo')];
panelTabs.forEach((tab, i) => {
  tab.tabIndex = i ? -1 : 0;
  tab.addEventListener('keydown', e => {
    const next = { ArrowRight: (i+1)%3, ArrowLeft: (i+2)%3, Home: 0, End: 2 }[e.key];
    if (next == null) return;
    e.preventDefault();
    panelTabs[next].click(); panelTabs[next].focus();
  });
});
function setRTab(t) { RTAB = t;
  panelTabs.forEach((tab,i) => tab.tabIndex = ['style','w','info'][i] === t ? 0 : -1); $('#rtStyle').setAttribute('aria-selected', t === 'style'); $('#rtW').setAttribute('aria-selected', t === 'w'); $('#rtInfo').setAttribute('aria-selected', t === 'info'); $('#rStyle').hidden = t !== 'style'; $('#rW').hidden = t !== 'w'; $('#rInfo').hidden = t !== 'info'; if (t === 'w') renderWeights(); }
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
function paintBase() { $$('.bsel [data-base]').forEach(b => b.setAttribute('aria-pressed', b.dataset.base === S.base)); }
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
  $('#frame').dataset.open = side;
  $('#closeL').hidden = $('#closeR').hidden = !isNarrow();
  const suffix = side === 'left' ? 'L' : 'R';
  $('#open' + suffix).setAttribute('aria-expanded','true');
  $('#close' + suffix).focus({ preventScroll: true });
}
function closePanels() {
  const side = $('#frame').dataset.open;
  if (!side) return;
  const button = side === 'left' ? $('#openL') : $('#openR');
  button.setAttribute('aria-expanded','false');
  if ($('#' + side + 'P').contains(document.activeElement)) button.focus({ preventScroll: true });
  delete $('#frame').dataset.open;
}
document.addEventListener('pointerdown', event => {
  if (isNarrow() && $('#frame').dataset.open && !event.target.closest('.panel, .ovl, .menu, .qg, #penFly')) closePanels();
}, true);
addEventListener('resize', () => { if (!isNarrow()) { closePanels(); $('#closeL').hidden = $('#closeR').hidden = true; } });
$('#openL').addEventListener('click', () => openPanel('left')); $('#openR').addEventListener('click', () => openPanel('right'));
$('#closeL').addEventListener('click', closePanels); $('#closeR').addEventListener('click', closePanels);

// Sample canvases are replaced on each edit. Slider changes reuse their analysis.
let analysisCache;
function styleFor(smp, base, over, alts, meta) {
  const semi = base === 'semi', mode = semi ? 'script' : base;
  if (analysisCache?.mode !== mode || analysisCache.samples.length !== smp.length ||
      smp.some(({ch,img,src},i) => {
        const old=analysisCache.samples[i];
        return old.img!==img || old.ch!==ch || old.src!==src;
      })) analysisCache = {mode, samples:smp, style:TK.analyze(smp,mode)};
  const st = { ...analysisCache.style };
  if (semi) st.join = 'semi';
  if (!st.hand && st.base === 'script') st.slant = Math.max(st.slant || 0, semi ? 0.1 : 0.24); // joined hands lean forward, the way they're taught
  for (const k of Object.keys(over || {})) if (over[k] != null && TUNE.some(t => t.k === k)) st[k] = over[k];
  st.alts = alts !== false; st.seed = 'tulisku';
  st.nib ||= meta.nib || 'round';
  st.ink ||= meta.ink || 'smooth';
  const inkTex = { grain: .1, rough: .2, dry: .2, blot: .05, chalk: .25, ball: .04 }[st.ink]; if (inkTex && !(over && over.texture != null)) st.texture = Math.max(st.texture || 0, inkTex);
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
  try {
    const smp = engineSamples(), rec = MINE.find(f => f.id === S.editingId) || {};
    draft.samples = smp; draft.st = styleFor(smp, S.base, S.over, S.alts, { name: S.dname || rec.name || 'My Font', designer: rec.designer, desc: rec.desc, nib: S.nib, ink: S.ink });
    draft.name = draft.st.family; draft.designer = draft.st.designer;
    draft.full = false;
    await buildEntry(draft, false); draft.bst = { ...draft.st };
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
  toast('Download started: ' + name); return true;
}
const fileBase = n => (String(n || 'MyFont').normalize('NFD').replace(/[^A-Za-z0-9 _-]/g, '').trim().replace(/\s+/g, '-') || 'MyFont');
function markDownloaded(e) {
  if (e === draft && pendingUpdate) return;
  const id = e === draft ? S.editingId : e.id;
  if (id) lsSet('fffonts.dl.' + id, true);
  renderSteps();
}
async function saveFontFile(e, name, data, ext) {
  if (await saveFile(name, data, ext) && (e === draft || e.kind === 'mine')) markDownloaded(e);
}
async function downloadOTF(id, btn) {
  const e = id === 'draft' ? draft : (FONTS.get(id) || await openMine(id));
  if (e?.external) return;
  if (!e) return; const old = btn ? btn.innerHTML : ''; if (btn) { btn.disabled = true; btn.textContent = 'Building…'; }
  try { await ensureFull(e); await saveFontFile(e, fileBase(e.st.family) + '-Regular.otf', e.otf.slice(0), 'otf'); }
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
  async del(id) {
    if (this.db) {
      try { await this.col().doc(id).delete(); } catch { return false; }
    }
    try {
      const local = JSON.parse(localStorage.getItem('tulisku.fonts.v1') || '[]');
      return !local.some(r => r.id === id) || lsSet('tulisku.fonts.v1', local.filter(r => r.id !== id));
    } catch { return false; }
  },
};
function releaseEntry(id) {
  const entry = FONTS.get(id);
  if (!entry) return;
  if (entry.face) document.fonts.delete(entry.face);
  for (const w of Object.values(entry.wts || {})) if (w.face) document.fonts.delete(w.face);
  entry.wts = null;
  FONTS.delete(id);
}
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
  if (S.editingId === id) {
    closeAll(); enterWrite();
    if (pendingUpdate) toast('Resumed your draft with its latest changes.');
    return true;
  }
  if (hasDraft() && !confirm('Load ' + rec.name + ' and replace your current draft?')) return false;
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
  m.innerHTML = mi('preview', 'eye', 'Preview') + mi('details', 'upright', 'Open details page') + (FONTS.get(id)?.external ? '' : mi('otf', 'download', 'Download .otf') + mi('weights', 'weight', 'Weights & zip')) +
    (isD ? '<hr>' + mi('rename', 'edit', 'Rename') + mi('save', 'save', S.editingId ? 'Update saved font' : 'Save font') + mi('restart', 'trash', 'Start over', 'danger') :
      mi('share', 'link', rec ? 'Copy link for this browser' : 'Copy link') + (rec ? '<hr>' + mi('rename', 'edit', 'Rename') + mi('edit', 'pen', 'Edit letters') + mi('delete', 'trash', 'Delete', 'danger') : ''));
  m.trigger = anchor; m.dataset.id = id; $$('.menu').forEach(x => x.hidden = true); m.hidden = false;
  const r = anchor.getBoundingClientRect(), h = m.offsetHeight, w = m.offsetWidth;
  m.style.left = Math.min(innerWidth - w - 8, r.right - 8) + 'px'; m.style.top = Math.max(8, Math.min(innerHeight - h - 8, r.top - 6)) + 'px';
  m.querySelector('button').focus();
}
$('#ctx').addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b) return; e.stopPropagation(); const id = $('#ctx').dataset.id, a = b.dataset.a; $('#ctx').hidden = true;
  if (a === 'preview') select(id);
  if (a === 'details') openDetail(id);
  if (a === 'otf') downloadOTF(id, null);
  if (a === 'weights') { await select(id); setRTab('w'); setTimeout(openRightPanel); }
  if (a === 'save') openSave();
  if (a === 'restart' && newFont()) enterWrite();
  if (a === 'share') { const url = location.href.split('#')[0] + '#font-' + id; try { await navigator.clipboard.writeText(url); toast('Link copied.'); } catch { toast(url); } }
  if (a === 'rename') { const rec = id === 'draft' ? { name: entryName(draft) } : MINE.find(r => r.id === id); $('#rnName').setCustomValidity(''); $('#rnName').value = rec.name; $('#rnOvl').hidden = false; $('#rnOvl').dataset.id = id; $('#rnName').select(); }
  if (a === 'edit') { await editFont(id); }
  if (a === 'delete') askDelete(id);
});
for (const menu of [$('#ctx'), $('#plusMenu')]) menu.addEventListener('keydown', e => { const items = $$('button:enabled', menu), i = items.indexOf(document.activeElement); if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); } if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); } });
$('#fontList').addEventListener('keydown', e => { const dd = e.target.closest('[data-det]'); if (dd && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); openDetail(dd.dataset.det); return; } const d = e.target.closest('[data-more]'); if (d && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); openCtx(d.dataset.more, d); } });
function openRightPanel() { if (isNarrow()) openPanel('right'); }
function askDelete(id) {
  const rec = MINE.find(r => r.id === id); if (!rec) return;
  $('#cfText').textContent = 'Delete ' + rec.name + ' from Saved? This cannot be undone. Downloaded files and the current draft will stay on this device.';
  $('#cfOvl').hidden = false;
  const btn = $('#cfYes');
  btn.onclick = async () => {
    $('#cfOvl').setAttribute('aria-busy', 'true');
    $('#cfNo').disabled = btn.disabled = true; btn.textContent = 'Deleting…';
    const removed = await store.del(id);
    $('#cfOvl').removeAttribute('aria-busy');
    $('#cfNo').disabled = btn.disabled = false; btn.textContent = 'Delete';
    if (!removed) { toast('Could not delete the font. Check browser storage and try again.'); return; }
    $('#cfOvl').hidden = true;
    MINE = MINE.filter(x => x.id !== id);
    releaseEntry(id);
    if (S.editingId === id) { S.editingId = null; saveDraftSoon(); }
    if (CUR === id) { CUR = PRESETS[0].id; setMode('home'); }
    renderAll(); updateCounts(); toast('Removed ' + rec.name + ' from Saved.');
    if (DET?.id === id) closeDetail();
  };
}
$('#rnOvl').addEventListener('click', e => { if (e.target.id === 'rnOvl' || e.target.closest('[data-close]')) $('#rnOvl').hidden = true; });
function validName(field, id) {
  const name = field.value.trim();
  const sameName = r => r.name.toLowerCase() === name.toLowerCase();
  const unchanged = MINE.some(r => r.id === id && sameName(r));
  const clash = !unchanged && (MINE.some(sameName) || PRESETS.some(sameName));
  field.setCustomValidity(!name ? 'Enter a font name.' : clash ? 'A font already has this name. Choose a different name.' : '');
  return field.reportValidity();
}
for (const field of [$('#rnName'), $('#svName')]) field.addEventListener('input', () => field.setCustomValidity(''));
$('#rnName').addEventListener('keydown', e => { if (!e.isComposing && e.key === 'Enter') { e.preventDefault(); $('#rnGo').click(); } });
$('#rnGo').addEventListener('click', async () => {
  const target = $('#rnOvl').dataset.id;
  if (!validName($('#rnName'), target === 'draft' ? S.editingId : target)) return;
  if ($('#rnOvl').dataset.id === 'draft') { const nmv = $('#rnName').value.trim(); if (!nmv) return; if (S.editingId) { $('#rnOvl').dataset.id = S.editingId; } else { S.dname = nmv; paintEditor(); saveDraftSoon(); $('#rnOvl').hidden = true; renderAll(); scheduleRebuild(30); toast('Renamed.'); return; } }
  const id = $('#rnOvl').dataset.id, rec = MINE.find(r => r.id === id), name = $('#rnName').value.trim(); if (!rec || !name) return;
  const nr = { ...rec, name, updated: Date.now() }; if (!await store.save(nr)) { toast('Could not rename. Try again.'); return; }
  MINE = MINE.map(r => r.id === id ? nr : r);
  if (S.editingId === id) { S.dname = name; paintEditor(); saveDraftSoon(); scheduleRebuild(); }
  releaseEntry(id);
  $('#rnOvl').hidden = true;
  try {
    const ne = await openMine(id);
    await ensureFull(ne);
    toast('Renamed to ' + name + '.');
  } catch {
    toast('Renamed. Select the font again to reload the preview.');
  }
  renderAll();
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
  const st = { ...e.st, pen: weightPen(e.st.pen || 40, W, e.st.maxPen), weight: { name: W.name, cls: W.cls } };
  const weights = e.wts;
  const { otf } = await compileEntry({ samples: e.samples, st }, true, true);
  if (weights !== e.wts) throw new Error('Font changed during build');
  const fam = 'fffw' + (++faceSeq); const ff = new FontFace(fam, otf.slice(0)); await ff.load(); document.fonts.add(ff);
  return (e.wts[W.name] = { otf, family: fam, face: ff });
}
let WBUSY = false;
function weightPen(base, W, cap = 200) { // heavy pens would clamp Bold and Black to the same stroke; spread them up to the cap instead
  const top = WEIGHTS[WEIGHTS.length - 1].f;
  if (W.f <= 1 || base * top <= cap) return Math.max(10, Math.min(cap, base * W.f));
  return Math.round(base + (cap - base) * (W.f - 1) / (top - 1));
}
function renderWeights() {
  const focus = document.activeElement.closest('#rW [data-w], #rW [data-wdl], #wAll');
  const e = curEntry(), box = $('#rW'); if (!e || !e.family) { box.innerHTML = `<div class="locked">${icon('lock', 17)}<span>Write 3 capitals and 3 lowercase letters to make weights.</span></div>`; return; }
  if (e.external) {
    box.innerHTML = '<div class="sec">' + styleSamples(e) + '</div>';
    return;
  }
  const w = e.wts || {}, done = WEIGHTS.filter(W => w[W.name]).length;
  box.innerHTML = `<div class="sec"><p class="pdesc">Six weights from the same hand. Each one is a full .otf with its own name, so apps group them as one family.</p></div>
  <div class="sec"><div class="wtools"><span>${WSEL.size} of 6 selected</span><button id="wAll" ${WBUSY ? 'disabled' : ''}>${WSEL.size === 6 ? 'Select none' : 'Select all'}</button></div>
  <div class="wlist">${WEIGHTS.map(W => `<div class="wrow"><input type="checkbox" data-w="${W.name}" ${WSEL.has(W.name) ? 'checked' : ''} aria-label="Include ${W.name}"><span class="wn"><b>${W.name}</b><small>${W.cls}</small></span><span class="ws ${w[W.name] ? '' : 'wait'}" style="${w[W.name] ? `font-family:'${w[W.name].family}'` : ''}">${w[W.name] ? 'Handgloves' : 'Not built yet'}</span><button class="ib sm" ${WBUSY ? 'disabled' : ''} data-wdl="${W.name}" aria-label="Download ${W.name}" title="Download ${W.name}">${icon('download', 14)}</button></div>`).join('')}</div></div>
  <div class="sec"><div class="stack"><button class="pill" id="wGen" ${WBUSY || done === 6 ? 'disabled' : ''}>${icon('sparkle', 14)}${done === 6 ? 'All weights built' : WBUSY ? 'Building… ' + done + '/6 ready' : 'Build all weights'}</button><button class="pill acc" id="wZip" ${!WSEL.size || WBUSY ? 'disabled' : ''}>${icon('zip', 14)}Download ${WSEL.size === 1 ? [...WSEL][0] : WSEL.size + ' weights'} ${WSEL.size === 1 ? '.otf' : '(.zip)'}</button></div><p class="pdesc" style="margin-top:8px">Each weight takes a few seconds to build.</p></div>`;
  if (focus) {
    const selector = focus.id ? '#' + focus.id : focus.dataset.w ? '[data-w="' + focus.dataset.w + '"]' : '[data-wdl="' + focus.dataset.wdl + '"]';
    box.querySelector(selector)?.focus({ preventScroll: true });
  }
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
    if (d) { const W = WEIGHTS.find(x => x.name === d.dataset.wdl); await buildSome(e, [W]); await saveFontFile(e, fileBase(e.st.family) + '-' + W.name + '.otf', e.wts[W.name].otf.slice(0), 'otf'); return; }
    if (ev.target.closest('#wZip')) {
      const list = WEIGHTS.filter(W => WSEL.has(W.name)); if (!list.length) return;
      await buildSome(e, list);
      if (list.length === 1) { await saveFontFile(e, fileBase(e.st.family) + '-' + list[0].name + '.otf', e.wts[list[0].name].otf.slice(0), 'otf'); return; }
      const zip = makeZip(list.map(W => ({ name: fileBase(e.st.family) + '/' + fileBase(e.st.family) + '-' + W.name + '.otf', data: new Uint8Array(e.wts[W.name].otf) })));
      await saveFontFile(e, fileBase(e.st.family) + '-' + (list.length === 6 ? 'Family' : list.length + 'Weights') + '.zip', zip.buffer, 'zip');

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
for (const id of ['howOvl', 'pkOvl', 'svOvl', 'cfOvl']) $('#' + id).addEventListener('click', e => { if (e.target.id === id && !e.target.hasAttribute('aria-busy')) $('#' + id).hidden = true; });
$('#cfNo').addEventListener('click', () => $('#cfOvl').hidden = true);
$('#svOvl').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.isComposing && e.target.matches('input')) { e.preventDefault(); $('#svGo').click(); }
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
      if (!$('.ovl:not([hidden])') && (document.activeElement === document.body || layer.contains(document.activeElement))) {
        let target = previous;
        // FontFace swaps replace gallery buttons while details are open.
        if (!target?.isConnected && target?.dataset?.f) {
          const selector = '[data-f="' + CSS.escape(target.dataset.f) + '"]';
          target = $('#fan ' + selector) || $('#fontList ' + selector);
        }
        if (!target?.getClientRects().length || target === document.body) {
          const mode = $('#stage').dataset.mode;
          target = mode === 'write' ? $('#pad canvas') : mode === 'preview' ? $('#pvText') : $('#homeCreate');
        }
        target?.focus({ preventScroll: true });
      }
      return;
    }
    if (!layer.contains(document.activeElement)) previous = document.activeElement;
    if (!layer.contains(document.activeElement)) ($$(focusable,layer).find(el => el.getClientRects().length) || layer).focus({ preventScroll: true });
  }).observe(layer, { attributes: true, attributeFilter: ['hidden'] });
}
document.addEventListener('keydown', e => {
  const side = $('#frame').dataset.open;
  const dialog = $('.qg, .ovl:not([hidden])') || $('#detail:not([hidden])');
  const modal = dialog || $('.menu:not([hidden])') || (side && $('#' + side + 'P'));
  if (e.key === 'Tab' && modal) {
    const items = $$(focusable, modal).filter(el => el.getClientRects().length);
    const first = items[0], last = items.at(-1);
    if (!modal.contains(document.activeElement) || document.activeElement === (e.shiftKey ? first : last)) {
      e.preventDefault(); (e.shiftKey ? last : first)?.focus();
    }
  }
  if (e.key !== 'Escape' || $('.qg') || $('#genx').classList.contains('on')) return;
  if (modal?.classList.contains('ovl')) { if (!modal.hasAttribute('aria-busy')) modal.hidden = true; return; }
  const menu = $('.menu:not([hidden])');
  if (menu) { menu.hidden = true; if (menu.id === 'ctx') menu.trigger?.focus(); if (menu.id === 'plusMenu') $('#plusBtn').focus(); if (menu.id === 'penPop') $('#penBtn').focus(); return; }
  if (!$('#detail').hidden) closeDetail();
  else if ($('#frame').dataset.open) closePanels();
  else if ($('#stage').dataset.mode !== 'home') setMode('home');
});
function closeAll() { $('#howOvl').hidden = true; closePanels(); closeDetail(); }
/* save */
function openSave() { if (!isReady()) { toast('Write three capitals and three lowercase letters first.'); return; } const rec = MINE.find(r => r.id === S.editingId); $('#svTitle').textContent = rec ? 'Update your font' : 'Save your font';
  $('#svGo').textContent = rec ? 'Update' : 'Save';
  $('#svName').setCustomValidity(''); $('#svName').value = S.dname || rec?.name || ''; $('#svBy').value = rec ? rec.designer || '' : ''; $('#svDesc').value = rec ? rec.desc || '' : ''; $('#svOvl').hidden = false; }
$('#svCancel').addEventListener('click', () => $('#svOvl').hidden = true);
$('#svGo').addEventListener('click', async () => {
  if (!validName($('#svName'), S.editingId)) return;
  const name = $('#svName').value.trim(), designer = $('#svBy').value.trim() || 'Anonymous', desc = $('#svDesc').value.trim();
  $('#svOvl').setAttribute('aria-busy','true');
  const btn = $('#svGo'), label = btn.textContent; $('#svCancel').disabled = btn.disabled = true; btn.textContent = 'Saving…';
  try {
    const old = MINE.find(r => r.id === S.editingId);
    const id = old ? old.id : 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), now = Date.now();
    const rec = { id, name, designer, desc, created: old ? old.created : now, updated: now, base: S.base, over: { ...S.over }, alts: S.alts, nib: S.nib, ink: S.ink, color: old ? old.color : PALETTE[MINE.length % PALETTE.length], samples: serSamples(S.samples), v: 1 };
    if (store.db && JSON.stringify(rec).length > 250000) { toast('These samples are too large to store. Use fewer photo letters.'); return; }
    const where = await store.save(rec); if (!where) { toast('Could not save. Check available browser storage or download the .otf to keep a copy.', 6000); return; }
    MINE = MINE.filter(r => r.id !== id).concat([rec]);
    releaseEntry(id);
    S.editingId = id; S.dname = name; lsSet('fffonts.dl.' + id, false);
    saveDraftSoon(); flushStorage(); scheduleRebuild(0); updateCounts(); renderAll();
    $('#svOvl').hidden = true; closePanels();
    toast(where === 'db' ? 'Font saved.' : 'Font saved in this browser.');
    openDetail(id);
  } catch (err) { console.error(err); toast('Save interrupted. Check Saved before trying again. Your draft is still here.'); }
  finally { $('#svOvl').removeAttribute('aria-busy'); $('#svCancel').disabled = btn.disabled = false; btn.textContent = label; }
});


/* ================= detail (full-screen view) ================= */
const LANGS = ['Indonesian', 'Malay', 'Javanese and Sundanese (Latin)', 'English', 'Dutch', 'German', 'French', 'Spanish', 'Portuguese', 'Italian', 'Swedish', 'Norwegian', 'Danish', 'Finnish', 'Polish', 'Czech', 'Slovak', 'Hungarian', 'Romanian', 'Turkish', 'Croatian', 'Slovenian', 'Latvian', 'Lithuanian', 'Esperanto'];
const TABS = [['test', 'Test'], ['weights', 'Weights'], ['lockup', 'Lockup'], ['mockups', 'Mockups'], ['custom', 'Customize'], ['glyphs', 'Glyphs'], ['metrics', 'Metrics'], ['features', 'Features'], ['languages', 'Languages'], ['specs', 'Specs'], ['use', 'How to use'], ['license', 'License']];
let DET = null, disposeCustom, flight;
const detailObservers = [];
function releaseDetail() {
  flight?.stop(); flight=null;
  for (const observer of detailObservers.splice(0)) observer.disconnect();
  disposeCustom?.(); disposeCustom = null;
}
let MORPH = null;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function coverRect(id) {
  if ($('#stage').dataset.mode !== 'home') return null;
  const matches = $$(`#fan .fcard[data-f="${id}"] .book`);
  return matches.map(el=>el.getBoundingClientRect()).find(r=>r.width && r.right>0 && r.left<innerWidth);
}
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
let requestedSection;
function openDetail(id, section) { requestedSection = section && { id, section }; closePanels(); if (location.hash !== '#font-' + id) location.hash = 'font-' + id; else route(); }
function closeDetail() {
  const D = $('#detail'); if (D.hidden || D._closing) return; D._closing = true; releaseDetail(); const id = DET ? DET.id : null;
  if (location.hash.startsWith('#font-')) history.replaceState(null, '', location.pathname + location.search);
  morphClose(D, id, () => { D.hidden = true; D._closing = false; $('#dScrim').hidden = true; DET = null; D.replaceChildren(); if (location.hash.startsWith('#font-')) route(); });
}
function route() {
  if (location.hash === '#font-mallow') history.replaceState(history.state, '', '#font-smooth');
  if (location.hash === '#font-belmonte') history.replaceState(history.state, '', '#font-ballpointe');
  const h = location.hash.slice(1);
  if (h.startsWith('font-')) showDetail(h.slice(5));
  else if (!$('#detail').hidden) closeDetail();
}
window.addEventListener('hashchange', route);
$('#dScrim').addEventListener('click', closeDetail);
$('#logo').addEventListener('click', () => { closeAll(); setMode('home'); renderList(); });
async function showDetail(id) {
  const D=$('#detail');
  if(D._closing) return;
  releaseDetail();
  const wasHidden=D.hidden;
  D.hidden=false;
  const pending=document.createElement('div');
  pending.className='detailPending';
  pending.setAttribute('role','status');
  const current=()=>pending.isConnected && !D._closing && location.hash==='#font-'+id;
  D.innerHTML='<button class="dclose" id="dBack" aria-label="Close details">'+icon('x',17)+'</button>';
  D.append(pending);
  $('#dBack').addEventListener('click',closeDetail);
  const source=MORPH?.id===id ? MORPH : null;
  if(wasHidden && source && FONTS.has(id) && !calm() && typeof bookTunnel==='function') {
    const scrim=$('#dScrim');
    scrim.hidden=false;
    flight=bookTunnel(D,scrim,FONTS.get(id),gridCell);
  }
  if(wasHidden && !flight) morphOpen(D,source);
  MORPH=null;
  let e=FONTS.get(id);
  const timer=setTimeout(()=>{
    if(!current()) return;
    const pixels=document.createElement('i');
    pixels.setAttribute('aria-hidden','true');
    pending.append(pixels, 'Loading '+(e?.name || 'font')+'…');
  },300);
  try {
    if(id==='draft') {
      await flushDraft();
      e=isReady() && draft.family ? draft : null;
    } else if(!e) {
      if(!storeReady) await storeP;
      e=await openMine(id);
    }
    if(!current()) return;
    if(e) await ensureFull(e);
    if(e?.id === 'loose') await Promise.all(Object.values(e.styles).map(face=>face.load()));
  } catch (err) { if (!current()) return; flight?.stop(); console.error(err); D.innerHTML = `<button class="dclose" id="dBack" aria-label="Close details">${icon('x', 17)}</button><div class="dhead" style="background:var(--soft)"><h2>${e.external ? esc(e.name) + ' is unavailable on this device' : 'This font could not be built'}</h2>${e.external ? '' : '<p>Your other fonts are still available.</p>'}<button class="pill" id="retryDetail">Try again</button></div>`; $('#dBack').addEventListener('click', closeDetail); $('#retryDetail').onclick = () => showDetail(id); return; }
  finally { clearTimeout(timer); if(current()) flight?.finish(); }
  if(!current()) return;
  if (!e) { D.innerHTML = `<button class="dclose" id="dBack" aria-label="Close details">${icon('x', 17)}</button><div class="dhead" style="background:var(--soft)"><h2>Font not found</h2><p class="muted">It may have been deleted, or saved in another browser.</p></div>`; $('#dBack').addEventListener('click', closeDetail); return; }
  DET = e; renderDetail(e); $('#dBack').focus({ preventScroll: true });
}
function headBg(e) { return { bg: PAT[e.id] || e.color || '#e7f7d2', ink: INK[e.id] || '#141414' }; }
function makeMyVersion(e) {
  if (!newFont('Start a new draft inspired by ' + e.name + '? This replaces your current draft. Saved fonts will stay available.')) return;
  closeDetail();
  S.base = e.st.join === 'semi' ? 'semi' : e.st.base;
  S.over = { wobble: e.st.wobble, texture: e.st.texture, width: e.st.width };
  S.nib = e.st.nib || 'round'; S.ink = 'smooth'; S.alts = true;
  S.pen = e.st.pen > 95 ? 'spidol' : e.st.pen < 45 ? 'pensil' : 'pulpen';
  renderPens(); changed(); enterWrite();
  toast('Write six letters using settings inspired by ' + e.name + '.');
}
const minPt = pen => Math.ceil(0.8 / (pen / 1000 * 0.3528));
function glyphGroups(res) {
  const have = new Set(); for (const n of res.names) { const g = res.glyphs[n]; if (g && g.uni && g.uni.length) have.add(g.ch); }
  const f = arr => arr.filter(c => have.has(c)), punct = TK.ASCII.filter(c => !/[A-Za-z0-9]/.test(c)).concat(TK.PUNCT);
  return [['Capitals', f(UP)], ['Lowercase', f(LOW)], ['Numbers', f(DIG)], ['Punctuation and symbols', f(punct)], ['Accented and special letters', f(TK.LATIN1.concat(TK.EXTA))]].filter(g => g[1].length);
}
const gName = (res, ch) => res.names.find(n => res.glyphs[n] && res.glyphs[n].ch === ch && !n.includes('.alt'));
function styleSamples(e) {
  if (e.id === 'smooth') return ['ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz','0123456789 &?!@#$%'].map((line,i) =>
    `<div class="sec"><b>${['Uppercase','Lowercase','Numbers & symbols'][i]}</b><p style="font:400 clamp(30px,4vw,56px)/1.35 Smooth;overflow-wrap:anywhere">${esc(line)}</p></div>`).join('');

  return Object.entries(e.styles).map(([style, face]) =>
    `<div class="sec"><b>${style}</b><p style="font-family:${face.family};font-size:clamp(28px,4vw,56px);overflow-wrap:anywhere">${esc(e.name)}<br>Letters from home, 0123456789</p></div>`).join('');
}
function renderDetail(e) {
  const sectionsList = e.external ? [['test','Test'],['styles','Styles'],['lockup','Lockup'],['mockups','Mockups'],['license','License']] : TABS;
  const i = e.res?.info, isMine = e.kind === 'mine';
  $('#detail').innerHTML = `<button class="dclose" id="dBack" aria-label="Close details" title="Close">${icon('x', 17)}</button><div class="dscroll" id="dscroll">
  <div class="dhead${headBg(e).ink.startsWith('#f') ? ' dk' : ''}" style="background:${headBg(e).bg};color:${headBg(e).ink};--hk:${headBg(e).ink}">
    <div><h1 class="dname" style="font-family:${famCSS(e)}">${esc(e.name)}</h1><p class="dmeta">Handwritten font · by ${esc(e.designer || 'FFFonts')} · ${isMine ? 'made ' + fdate(e.created || Date.now()) + ' · ' : ''}${e.external ? (Object.keys(e.styles).length>2 ? Object.keys(e.styles).length+' styles' : Object.keys(e.styles).join(' & ')) : `version 1.000 · 6 weights · ${num(i.glyphCount)} glyphs`}</p></div>
    <div class="dact"><button class="pill acc" id="dTryIt">${icon('type', 14)}Try it</button>${e.external ? '' : `<button class="pill" id="dCust">${icon('sliders', 14)}Customize</button>${isMine ? `<button class="pill" id="dEdit">${icon('pen', 14)}Edit letters</button>` : e.id === 'draft' ? `<button class="pill" id="dTry">${icon('save', 14)}${S.editingId ? 'Update saved font' : 'Save font'}</button>` : `<button class="pill" id="dMine">${icon('pen', 14)}Start a similar font</button>`}<span class="dsep"></span><button class="pill ghost" id="dDl">${icon('download', 14)}Download .otf</button><button class="pill ghost" id="dPdf">${icon('file', 14)}PDF guide</button>${isMine ? `<button class="pill ghost" id="dDel">${icon('trash', 14)}Delete</button>` : ''}`}</div>
  </div>
  <div class="dbody"><nav class="dnav" aria-label="Font sections">${sectionsList.map(([k, l], n) => `<button data-tab="${k}" aria-current="${n === 0}"><i>${String(n + 1).padStart(2, '0')}</i>${l}</button>`).join('')}</nav>
  <div class="dpanel" id="dpanel"></div></div></div>`;
  $('#dBack').addEventListener('click', closeDetail);
  const goTab = t => { const s = $('#ds-' + t); if (s) s.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); };
  $('#dTryIt').addEventListener('click', () => { goTab('test'); const ta = $('#tArea'); if (ta) { ta.focus({ preventScroll: true }); ta.select(); } });
  $('#dCust')?.addEventListener('click', () => goTab('custom'));
  if ($('#dMine')) $('#dMine').addEventListener('click', () => makeMyVersion(e));
  $('#dDl')?.addEventListener('click', () => downloadOTF(e.id, $('#dDl')));
  $('#dPdf')?.addEventListener('click', () => makePDF(e, $('#dPdf')));
  if (isMine) {
    $('#dEdit').addEventListener('click', () => editFont(e.id));
    $('#dDel').addEventListener('click', () => askDelete(e.id));
  } else if ($('#dTry')) $('#dTry').addEventListener('click', () => { closeDetail(); openSave(); });
  $$('.dnav [data-tab]').forEach(b => b.addEventListener('click', () => goTab(b.dataset.tab)));
  showAll(e, sectionsList);
  const test = $('#tArea'), custom = $('#cuArea');
  if (!e.external && !i.alternates) {
    $('#tCalt').closest('label').hidden = true;
    $('#fCalt').closest('.demo').hidden = true;
  }
  let customEdited = false;
  if (custom) {
    test.addEventListener('input', () => { if (!customEdited) custom.value = test.value; });
    custom.addEventListener('input', () => { customEdited = true; });
  } else if (e.external && Object.keys(e.styles).length>1) {
    const chooser = document.createElement('div');
    chooser.className = 'segc';
    chooser.setAttribute('role', 'group');
    chooser.setAttribute('aria-label', e.name + ' style');
    chooser.innerHTML = Object.keys(e.styles).map((style,i) =>
      `<button aria-pressed="${i===0}">${esc(style)}</button>`).join('');
    test.before(chooser);
    chooser.onclick = event => {
      const selected = event.target.closest('button');
      if (!selected) return;
      for (const btn of chooser.children) btn.setAttribute('aria-pressed', btn === selected);
      const family = e.styles[selected.textContent].family;
      for (const el of $$('#ds-test textarea, #ds-test .water p')) el.style.fontFamily = family;
    };
  }
  const scroll = $('#dscroll'), nav = $('.dnav'), sections = $$('.dsec'), tabs = $$('[data-tab]', nav);
  let active = -1, frame;
  function trackSection() {
    frame = 0;
    const top = scroll.getBoundingClientRect().top + Math.min(115, scroll.clientHeight / 3);
    const bottom = scroll.scrollTop + scroll.clientHeight >= scroll.scrollHeight - 2;
    const next = bottom ? tabs.length - 1 : Math.max(0, sections.findLastIndex(s => s.getBoundingClientRect().top <= top));
    if (active === next) return;
    active = next;
    tabs.forEach((tab,i) => tab.setAttribute('aria-current', String(i === active)));
    const tab = tabs[next];
    if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = tab.offsetLeft - (nav.clientWidth - tab.offsetWidth) / 2;
    if (nav.scrollHeight > nav.clientHeight) nav.scrollTop = tab.offsetTop - (nav.clientHeight - tab.offsetHeight) / 2;
  }
  const onScroll = () => { if (!frame) frame = requestAnimationFrame(trackSection); };
  const io = new ResizeObserver(onScroll);
  io.observe(scroll);
  scroll.addEventListener('scroll', onScroll, { passive: true });
  detailObservers.push({ disconnect() { scroll.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); } });
  if (requestedSection?.id === e.id) goTab(requestedSection.section);
  requestedSection = null;
  const {bg, ink} = headBg(e);
  const brightness = hex => .2126*parseInt(hex.slice(1,3),16) + .7152*parseInt(hex.slice(3,5),16) + .0722*parseInt(hex.slice(5),16);
  const [dark, light] = brightness(bg)<brightness(ink) ? [bg,ink] : [ink,bg];
  const preset = PRESETS.find(p => p.id === e.id);
  const brand = {dark, light, name:e.name, color:bg, ink, accent:bg,
    words:['Written','by','hand.'], line:'Every letter leaves a mark.', ...preset};
  detailObservers.push(io, Lockup.mount($('#dscroll'), e, brand, WEIGHTS, buildWeight), Mockups.mount($('#dscroll'), e.family, brand));
}
function showAll(e, sectionsList) {
  const r = e.res, i = r?.info, st = e.st, fam = famCSS(e), isMine = e.kind === 'mine', P = $('#dpanel');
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
      <div class="dwlist">${WEIGHTS.map(W => `<div class="dwrow" data-dw="${W.name}"><span class="dwn"><b>${W.name}</b><small>${W.cls}</small></span><span class="dws wait">Waiting…</span><button class="ib" data-dwdl="${W.name}" aria-label="Download ${W.name} .otf" disabled>${icon('download', 16)}</button></div>`).join('')}</div>
      <div class="stack" style="margin-top:14px;flex-direction:row;flex-wrap:wrap"><button class="pill acc" id="retryWeights" hidden>Retry failed weights</button><span id="weightStatus" role="status" class="muted"></span><button class="pill acc" id="dwZip" disabled>${icon('zip', 14)}Download family (.zip)</button></div>`,
    custom: () => `<div class="cust"><div class="cctl">${TUNE.map(t => { const v = st[t.k] ?? (t.k === 'width' || t.k === 'spacing' ? 1 : 0); return tuneCtl(t, v, 'cu-' + t.k, 'cv-' + t.k, v, false); }).join('')}
      <div class="stack" style="margin-top:6px"><button class="pill acc" id="cuDl">${icon('download', 14)}Download this version</button><button class="pill ghost" id="cuReset">${icon('undo', 14)}Reset</button></div><p class="pdesc" id="cuNote" role="status">Changes stay here until you download. The original ${esc(e.name)} is untouched.</p></div>
      <div class="cprev"><textarea id="cuArea" spellcheck="false" aria-label="Preview text" style="font-family:${fam}">${esc(e.name)}
The quick brown fox jumps over the lazy dog.
AaBbCcDdEe 0123456789</textarea></div></div>`,
    lockup: Lockup.markup,
    mockups: () => `<div class="mkgrid2">${Mockups.markup()}</div>`,
    glyphs: () => `<p class="lede">${num(i.glyphCount)} glyphs, including ${i.alternates} alternates for lowercase letters. ${i.fromSamples ? `Written by hand: <b style="color:var(--ink)">${esc(i.sampleChars)}</b>.` : ''} Pick a character to see its measurements.</p>
      <div class="gwrap"><div>${glyphGroups(r).map(([t, a]) => `<div class="gsub">${t}</div><div class="ggrid">${a.map(c => `<button data-g="${esc(c)}" tabindex="-1" aria-pressed="false" style="font-family:${fam}" aria-label="Character ${esc(c)}">${esc(c)}</button>`).join('')}</div>`).join('')}</div><aside class="insp" id="inspector"><button class="lnk" id="glyphDetails" aria-controls="insp" aria-expanded="false">Show all measurements</button><div id="insp" aria-live="polite"></div></aside></div>`,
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
  if (e.external) {
    H.styles = () => styleSamples(e);
    H.license = () => e.id === 'loose'
      ? '<p>Loose is a manual lettering study based on the ATP Paper Glass specimens. The six cuts were drawn for FFFonts. This preview contains no original ATP font files.</p>'
      : e.id === 'smooth'
      ? '<p>Smooth is a hand-traced lettering study based on the <a href="https://www.behance.net/gallery/245318903/Dx-Burst-Free-to-Try-Font" target="_blank" rel="noopener">Dx Burst specimens</a> by Dirtyline Studio. For the original typeface and licensing, see the project page.</p>'
      : '<p>' + esc(e.name) + ' is the display name for Belmonte Ballpoint by ' + esc(e.designer) +
      '. This preview does not include a license to redistribute the font files.</p>';
  }
  P.innerHTML = sectionsList.map(([k, l]) => `<section class="dsec" id="ds-${k}" data-sec="${k}"><h2 class="dsh">${l}</h2><div>${H[k]()}</div></section>`).join('');
  for (const tab of sectionsList.map(t => t[0])) {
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
    const retry = $('#retryWeights'), status = $('#weightStatus');
    async function prepareWeights() {
      retry.hidden = true;
      let done = 0;
      for (const W of WEIGHTS) {
        if (!section.isConnected || $('#detail')._closing) return;
        const row = section.querySelector('[data-dw="' + W.name + '"]'), sp = row.querySelector('.dws');
        sp.textContent = 'Preparing…';
        try {
          const w = await buildWeight(e, W);
          sp.classList.remove('wait'); sp.style.fontFamily = "'" + w.family + "'"; sp.textContent = sample;
          row.querySelector('button').disabled = false;
          done++;
        } catch { sp.textContent = 'Unavailable'; }
        status.textContent = done + ' of ' + WEIGHTS.length + ' weights ready';
      }
      retry.hidden = done === WEIGHTS.length;
      section.querySelector('#dwZip').disabled = !retry.hidden;
    }
    retry.onclick = prepareWeights;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      prepareWeights();
    }, { root: $('#dscroll'), rootMargin: '120px' });
    observer.observe(section); detailObservers.push(observer);
    $('#ds-weights').addEventListener('click', async ev => {
      const d = ev.target.closest('[data-dwdl]'); if (d) { const W = WEIGHTS.find(x => x.name === d.dataset.dwdl); await saveFontFile(e, fileBase(st.family) + '-' + W.name + '.otf', e.wts[W.name].otf.slice(0), 'otf'); return; }
      if (ev.target.closest('#dwZip')) { const zip = makeZip(WEIGHTS.map(W => ({ name: fileBase(st.family) + '/' + fileBase(st.family) + '-' + W.name + '.otf', data: new Uint8Array(e.wts[W.name].otf) }))); await saveFontFile(e, fileBase(st.family) + '-Family.zip', zip.buffer, 'zip'); }
    });
  }
  if (tab === 'test') {
    const ta = $('#tArea'); const upd = () => { ta.style.fontSize = $('#tSize').value + 'px'; $('#tSizeV').textContent = $('#tSize').value + ' px'; $('#tTrackV').textContent = (+$('#tTrack').value).toFixed(2) + ' em'; $('#tLeadV').textContent = (+$('#tLead').value).toFixed(2); ta.style.letterSpacing = $('#tTrack').value + 'em'; ta.style.lineHeight = $('#tLead').value; ta.style.fontFeatureSettings = $('#tCalt').checked ? '"calt" 1' : '"calt" 0'; ta.style.fontKerning = $('#tKern').checked ? 'normal' : 'none'; };
    ['tSize', 'tTrack', 'tLead', 'tCalt', 'tKern'].forEach(k => $('#' + k).addEventListener('input', upd)); upd(); paintTune($('.tctl'));
  }
  if (tab === 'glyphs') {
    const grid = $('.gwrap'), glyphs = $$('[data-g]', grid), toggle = $('#glyphDetails');
    const selectGlyph = button => {
      const last = $('[data-g][aria-pressed=true]', grid);
      if (last) { last.tabIndex = -1; last.setAttribute('aria-pressed', 'false'); }
      button.tabIndex = 0;
      button.setAttribute('aria-pressed', 'true');
      inspect(e, button.dataset.g);
    };
    toggle.onclick = () => {
      const expanded = $('#inspector').classList.toggle('expanded');
      toggle.setAttribute('aria-expanded', expanded);
      toggle.textContent = expanded ? 'Show less' : 'Show all measurements';
    };
    grid.addEventListener('click', event => {
      const button = event.target.closest('[data-g]');
      if (button) selectGlyph(button);
    });
    grid.addEventListener('keydown', event => {
      const button = event.target.closest('[data-g]');
      if (!button || event.altKey || event.ctrlKey || event.metaKey) return;
      const cols = getComputedStyle(button.parentElement).gridTemplateColumns.split(' ').length;
      const i = glyphs.indexOf(button);
      const next = { ArrowLeft: i-1, ArrowRight: i+1, ArrowUp: i-cols, ArrowDown: i+cols,
        Home: 0, End: glyphs.length-1 }[event.key];
      if (next == null) return;
      event.preventDefault();
      const target = glyphs[Math.max(0, Math.min(glyphs.length-1, next))];
      selectGlyph(target); target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'nearest' });
    });
    selectGlyph(glyphs[0]);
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
  <dl><dt>Character</dt><dd>${esc(ch)} · U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}</dd><dt>Source</dt><dd>${e.kind === 'preset' ? 'Ready-made' : r.info.sampleChars.includes(ch) ? 'Sample' : 'Generated'}</dd><dt>Advance width</dt><dd>${num(adv)} units</dd><dt>Left / right bearing</dt><dd>${num(Math.round(g.bbox[0]))} / ${num(Math.round(adv - g.bbox[2]))}</dd>${lines.map(([v, l]) => `<dt>${l}</dt><dd>${num(Math.round(v))}</dd>`).join('')}</dl>`;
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
    h += btn('write', 'pen', 'Create your font') + btn('photo', 'camera', 'Use a photo');
  } else {
    const e = curEntry();
    h += `<button class="rb" data-r="open" data-tip="${esc(entryName(e))}" aria-label="${esc(entryName(e))}"><span class="rtile" style="background:${patOf(e.id, e.color)};color:${INK[e.id] || 'var(--ink)'};font-family:${famCSS(e)}">Aa</span></button>`;
    h += btn('style', 'sliders', 'Style', RTAB === 'style') + btn('w', 'weight', e.external ? 'Styles' : 'Weights', RTAB === 'w') + btn('info', 'info', 'Info', RTAB === 'info') + '<span class="rsep"></span>' + (e.external ? '' : btn('otf','download','Download .otf')) + btn('det', 'upright', 'Details page');
  }
  R.innerHTML = h;
}


/* ================= home hover: a glitchy ASCII trail that lights the background grid ================= */
(() => {
  const CONFIG = { cellSize: gridCell, color: '#ff5a1f', glyphColor: '#fff', radius: 1.7, radiusMax: 2.6, minLife: 180, maxLife: 650,
    scrambleMin: 60, scrambleMax: 120, edgeProbability: 0.45, font: '500 9.6px "JetBrains Mono","IBM Plex Mono",ui-monospace,Menlo,monospace' };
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
  // Cache the padded content bounds, including the spaces between rows.
  const hero = $('.hero'), content = $$('.hero > :not(#fan)');
  let safe;
  function measureContent() {
    const boxes = content.map(el => el.getBoundingClientRect()).filter(r => r.width);
    safe = {
      left: Math.min(...boxes.map(r => r.left)) - left - 20,
      right: Math.max(...boxes.map(r => r.right)) - left + 20,
      top: Math.min(...boxes.map(r => r.top)) - top - 16,
      bottom: Math.max(...boxes.map(r => r.bottom)) - top + 16
    };
  }
  function invalidateContent() {
    safe = null;
    px = lx = null;
    if (act?.length) {
      ctx.clearRect(0, 0, cv.width, cv.height);
      act.length = 0;
      on.fill(0);
    }
  }
  const resize = new ResizeObserver(invalidateContent);
  for (const el of [...content, $('.center')]) resize.observe(el);
  $('.center').addEventListener('scroll', invalidateContent, {passive:true});
  new MutationObserver(invalidateContent).observe(stage, {attributes:true, attributeFilter:['data-mode']});
  function light(cx, cy, rad, now) {
    const S = CONFIG.cellSize, c0 = Math.floor(cx / S), r0 = Math.floor(cy / S), R = Math.ceil(rad);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const c = c0 + i, r = r0 + j; if (c < 0 || r < 0 || c >= cols || r >= rows) continue;
      if (cols*S > 1001 && (r+1)*S > cv.height*S/tile-96 && Math.abs(c+.5-cols/2)*S < 90) continue;
      if ((c+1)*S > safe.left && c*S < safe.right && (r+1)*S > safe.top && r*S < safe.bottom) continue;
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
    if (frame.classList.contains('arriving') || hero.inert) { px = lx = null; return; }
    if (!safe) measureContent();
    const x = e.clientX - left, y = e.clientY - top;
    if (x >= safe.left && x <= safe.right && y >= safe.top && y <= safe.bottom) {
      px = lx = null;
      return;
    }
    px = x; py = y; kick();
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
      if (k === 'write') enterWrite(); if (k === 'photo') $('#photoIn').click(); if (k === 'otf') downloadOTF(CUR, null); if (k === 'det') openDetail(CUR); }); } paintThemeBtn(); $('#thmBtn').addEventListener('click', () => setTheme(isDark() ? 'light' : 'dark'));
  dlCap();
  renderFan(); // Show the covers even while storage and font files are loading.
  storeP = (async () => { await store.init(); MINE = await store.list(); storeReady = true; syncDraftStatus(); renderAll(); updateCounts(); warmMine(); })();
  await Promise.all([resolveSmooth(),resolveBallpointe(),resolveLoose()]);
  for (const p of PRESETS) FONTS.set(p.id, { ...p, kind: 'preset', st: presetStyle(p) });
  const d = lsGet('tulisku.draft.v1');
  if (d) { S.rows = d.rows && d.rows.up ? d.rows : S.rows; S.rows.dig = S.rows.dig || []; S.pen = d.pen || S.pen; S.nib = d.nib || 'round'; S.ink = d.ink || 'smooth'; S.base = d.base || 'print'; S.over = d.over || {}; S.alts = d.alts !== false; S.editingId = d.editingId || null; S.dname = d.dname || ''; S.samples = await deserSamples(d.samples); S.ver++; syncDraftStatus(); }
  storeP.then(() => {
    if (S.editingId && !MINE.some(r => r.id === S.editingId)) S.editingId = null;
    syncDraftStatus(); renderSteps();
  });
  if (isReady()) dirty = true;
  setSize(64); renderPens(); renderRows(); renderAll(); paintBase();

  if (location.hash.startsWith('#font-')) route();
  // Keep the gallery cheap. Build outlines, kerning data and export files
  // only when a visitor opens or selects the corresponding family.
  await Promise.all(PRESETS.map(async p => {
    const e = FONTS.get(p.id);
    if (e.external) return;
    try {
      const face = new FontFace('cover-' + p.id, 'url("previews/' + p.id + '.woff")');
      await face.load();
      if (e.full || e._fullP) return;
      document.fonts.add(face);
      e.face = face;
      e.family = face.family;
    } catch {
      try { await ensureFull(e); } catch (err) { console.error(err); }
    }
  }));
  renderAll();
  if (dirty) await flushDraft();

}
init();
}
