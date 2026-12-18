// Checks page-read.js on a synthetic page with known answers. Run: node tools/page_read_test.js
const assert = require('assert');
const PR = require('../page-read.js');

const CH = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const DESC = 'gjpqy', ASC = 'bdfhklt';

// A tilted page: 4 lines, x-height 30px, baseline rising 2px per 100px, slanted letter gaps.
const TEXT = 'The quick brown fox jumps over\nthe lazy dog near Kobar Hotel\nPack my box with five dozen jugs\nSphinx of black quartz judge 2026';
const XH = 30, CAP = 44, LETTER_GAP = 6, WORD_GAP = 22, SLOPE = -0.02;
const boxes = [], truth = [];
TEXT.split('\n').forEach((line, li) => {
  let x = 40; const base0 = 120 + li * 110;
  for (const w of line.split(' ')) {
    for (const ch of w) {
      const wide = /[mwMW]/.test(ch) ? 34 : /[il1]/.test(ch) ? 8 : 22;
      const h = /[A-Z0-9]/.test(ch) || ASC.includes(ch) ? CAP : XH;
      const base = base0 + SLOPE * (x + wide / 2) + (rnd() - 0.5) * 2;
      const y1 = DESC.includes(ch) ? base + 14 : base - 1, y0 = DESC.includes(ch) ? base - XH : base - h;
      // Classifier: right 70% of the time, otherwise a random wrong letter; mask = noisy one-hot-ish.
      const scores = {}; for (const c of CH) scores[c] = rnd() * 2;
      const right = rnd() < 0.7; scores[right ? ch : CH[Math.floor(rnd() * CH.length)]] += 6;
      const mask = Array.from({ length: 400 }, (_, k) => ((k * (ch.charCodeAt(0) + 3)) % 17 < 6 ? 1 : 0) * (0.85 + rnd() * 0.3));
      boxes.push({ x0: Math.round(x), x1: Math.round(x + wide), y0: Math.round(y0), y1: Math.round(y1), line: li, scores, mask });
      truth.push(ch);
      x += wide + LETTER_GAP + (rnd() - 0.5) * 2;
    }
    x += WORD_GAP - LETTER_GAP;
  }
});
// Damage: a stray mark, and two touching letters merged into one box.
boxes.splice(5, 0, { x0: 160, x1: 163, y0: 100, y1: 103, line: 0, scores: Object.fromEntries([...CH].map(c => [c, rnd()])) }); truth.splice(5, 0, '');
const m = 40; boxes[m] = { ...boxes[m], x1: boxes[m + 1].x1 }; boxes.splice(m + 1, 1); truth.splice(m + 1, 1);

const page = PR.analyzePage(boxes, TEXT);
const { labels } = page.read;
const correct = labels.filter((l, i) => l && l === truth[i]).length, labelled = labels.filter(Boolean).length;
console.log(`labelled ${labelled}/${boxes.length}, correct ${correct} (${(100 * correct / labelled).toFixed(1)}%)`);
assert(correct / labelled > 0.95, 'alignment should be right for >95% of labelled boxes');
assert.strictEqual(labels[5], '', 'the stray mark stays unlabelled');

const L0 = page.lines[0];
console.log('line 0 slope', L0.slope.toFixed(4), 'x-height', L0.xh);
assert(Math.abs(L0.slope - SLOPE) < 0.006, 'baseline slope recovered');
assert(Math.abs(L0.xh - (XH + 1)) <= 2, 'x-height recovered');

const sp = page.spacing;
console.log('letter gap', sp.gap, 'word gap', sp.word, 'pairs', Object.keys(sp.pairs).length);
assert(Math.abs(sp.gap - LETTER_GAP / (XH + 1)) < 0.05, 'letter spacing in x-heights');
assert(Math.abs(sp.word - WORD_GAP / (XH + 1)) < 0.12, 'word spacing in x-heights');

const v = page.variants.chosen;
console.log('variants', Object.entries(v).map(([c, i]) => c + i.length).join(' '));
assert(v.o && v.o.length >= 3 && v.o.length <= 5, 'several variants for a common letter');
assert(Object.values(v).every(a => a.length <= 5), 'never more than 5');

// No transcript: falls back to the classifier's guesses.
assert.strictEqual(PR.analyzePage(boxes.map(b => ({ ...b, suggestion: 'a' })), '').read.labels[0], 'a');
console.log('ok');
