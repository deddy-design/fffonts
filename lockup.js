// All the lettering in a plate comes from the active family.
const Lockup = (() => {
  const prints = [
    ['Brand lettering study', wordmark],
    ['Uppercase, lowercase, numerals, accents and punctuation', alphabet],
    ['Display lettering', poster],
    ['Stroke weights from Thin to Black', weights]
  ];
  function markup() {
    return '<div class="mkgrid2">' + prints.map(([label], i) =>
      '<figure class="mk s2"><div class="mkc" style="aspect-ratio:4/5;--bg:#eeeae0">' +
      '<img data-print-index="'+i+'" alt="'+label+'" width="960" height="1200" style="display:block;width:100%;height:100%;visibility:hidden">' +
      '</div></figure>'
    ).join('') + '</div>';
  }

  // Scale the visible ink uniformly, preserving each hand's proportions.
  function tools(c, e, p) {
    const supported = !e.external && new Set(e.res.names.flatMap(n => e.res.glyphs[n]?.uni || []));
    function type(text, x, y, w, h, color, angle = 0, family = e.family) {
      if (supported) text = [...text].filter(ch => ch === ' ' || supported.has(ch.codePointAt(0))).join('');
      c.save();
      c.font = '200px "' + family + '"';
      const m = c.measureText(text);
      const width = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      const height = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      if (width && height) {
        c.translate(x, y);
        c.rotate(angle * Math.PI / 180);
        const k = Math.min(w / width, h / height);
        c.scale(k, k);
        c.fillStyle = color;
        c.fillText(text, m.actualBoundingBoxLeft - width / 2, m.actualBoundingBoxAscent - height / 2);
      }
      c.restore();
    }
    function rule(y, color) {
      c.fillStyle = color;
      c.fillRect(66, y, 828, 2);
    }
    return { c, type, rule, e, p };
  }

  // Each family doubles as a fictional brand. Lines use optical centres
  // and maximum ink bounds in the 960 × 1200 print coordinate system.
  const identities = {
    loose: {lines: [
      ['Letters',410,300,733,227,-7],
      ['Gone',535,530,618,230,-7],
      ['Loose',462,815,824,312,-7],
      ['Ink on paper',480,1100,374,70]
    ]},
    lunetta: {
      lines: [
        ['Dal 1962',480,108,230,53],
        ['Caffè',290,357,393,172,-12],
        ['Lunetta',480,566,870,300,-12],
        ['Roma',718,766,310,117,-12],
        ['Via della Luna, 8',480,1080,468,72]
      ]
    },
    mallow: {
      lines: [
        ['Fresh daily',213,112,296,62], ['7am - 3pm',751,112,289,62],
        ['Mallow',480,375,829,242],
        ['bread',480,617,710,213],
        ['club',480,851,511,197],
        ['Sourdough & butter',480,1090,540,68]
      ]
    },
    rivet: {
      lines: [
        ['RIVET',480,234,841,357],
        ['AUTO',195,554,264,100], ['SERVICE',195,673,264,100],
        ['24',641,715,518,496],
        ['OPEN',192,907,258,102],
        ['HOURS',645,1075,490,130], ['NYC',190,1075,245,130]
      ]
    },
    ballpointe: {
      lines: [
        ['Typeheist',480,113,315,78],
        ['Ballpointe',480,562,869,365,-8],
        ['Aa  Bb  01',480,835,346,97],
        ['Cursive & Print',480,1090,455,83]
      ]
    },
    kobar: {
      lines: [
        ['MOTOR SPORT',240,112,376,62], ['1986',793,112,194,62],
        ['Kobar',402,381,713,251,-13],
        ['Racing',490,603,819,262,-13],
        ['Team',622,828,563,186,-13],
        ['Jakarta, Indonesia',480,1095,544,66]
      ]
    },
    tinta: {
      lines: [
        ['LISBOA',480,112,274,64],
        ['Casa',353,373,570,243],
        ['Tinta',482,629,830,237],
        ['Livraria',647,865,472,132],
        ['Livros raros e antigos',480,1092,627,65]
      ]
    }
  };

  function wordmark({ type, p }) {
    const design = p.id==='ballpointe' && !p.external ? null : identities[p.id];
    if (design) {
      for (const [text,x,y,w,h,angle] of design.lines) type(text,x,y,w,h,p.ink,angle);
      return;
    }
    const name = /[a-z0-9]/i.test(p.name) ? p.name : 'Handwriting';
    type('Studio', 276, 340, 383, 148, p.ink, -8);
    type(name, 480, 580, 825, 256, p.ink, -8);
    type('Original', 702, 810, 325, 106, p.ink, -8);
    type('Letters by hand', 480, 1082, 467, 65, p.ink);
  }

  function alphabet({ type, rule, p }) {
    const dark = p.dark;
    type('A to Z', 480, 100, 500, 98, dark);
    rule(190, dark);
    ['ABCDEFG', 'HIJKLMN', 'OPQRST', 'UVWXYZ'].forEach((row,i) => {
      type(row, 264, 293+i*147, 371, 105, dark);
      type(row.toLowerCase(), 697, 293+i*147, 388, 106, dark);
    });
    rule(836, dark);
    type('0123456789', 480, 937, 813, 119, dark);
    type('Été Ångström Ñandú  &?!@%', 480, 1090, 812, 90, dark);
  }

  function poster({ c, type, p }) {
    if (p.id === 'rivet') {
      type(p.name, 166, 105, 210, 78, p.color);
      type(p.words[2], 740, 105, 303, 92, p.color);
      c.fillStyle = p.color;
      c.fillRect(68, 190, 824, 6);
      type(p.words[0], 480, 401, 816, 337, p.color);
      type(p.words[1], 480, 785, 816, 337, p.color);
      for (let i = 0; i <= 50; i++) c.fillRect(68+i*16.4, 1000, 4, i%5 ? 24 : 46);
      type(p.line, 480, 1110, 820, 77, p.color);
      return;
    }
    if (p.id === 'tinta') {
      c.strokeStyle = p.color;
      c.lineWidth = 3;
      for (const r of [410,425]) {
        c.beginPath();
        c.ellipse(480,600,r,r+119,0,0,2*Math.PI);
        c.stroke();
      }
      type(p.name, 480, 204, 300, 65, p.color);
      type(p.words[0], 480, 392, 555, 210, p.color);
      type(p.words[1], 480, 604, 714, 177, p.color);
      type(p.words[2], 480, 828, 644, 192, p.color);
      type(p.line, 480, 983, 472, 52, p.color);
      return;
    }
    const angle = { Lunetta: -6, 'Ballpointe': -11, Kobar: -12 }[p.name] || 0;
    const offsets = { Mallow: [-40,45,-28], 'Ballpointe': [-18,0,35] }[p.name] || [34,-30,12];
    c.save();
    c.translate(480, 590);
    c.rotate(angle * Math.PI / 180);
    p.words.forEach((word,i) => type(word, offsets[i], (i-1)*286, 797, 258, p.color));
    c.restore();
    type(p.name, 480, 87, 326, 58, p.color);
    type(p.line, 480, 1113, 788, 60, p.color);
  }

  function weights({ type, rule, p, e }, cuts) {
    if (e.external) {
      if (e.id==='loose') {
        const styles = Object.entries(e.styles);
        const row = 1050/styles.length;
        styles.forEach(([style,face],i) => {
          const y=75+row*(i+.5);
          type(style,480,y,824,Math.min(row*.68,240),p.ink,0,face.family);
          if(i) rule(y-row/2,p.ink);
        });
        return;
      }
      if (Object.keys(e.styles).length===1) {
        ['Mallow', 'Aa  Bb  Cc', 'Moonlit', '0123456789', 'Letters & flourishes'].forEach((line,i)=>
          type(line,480,150+i*225,820,192,p.ink));
        return;
      }
      Object.entries(e.styles).forEach(([style, face], i) => {
        type(style, 480, 123 + 580*i, 360, 88, p.ink, 0, face.family);
        type('On paper', 480, 352 + 580*i, 835, 248, p.ink, 0, face.family);
      });
      rule(600, p.ink);
      return;
    }
    type(p.name, 480, 105, 690, 122, p.ink);
    cuts.forEach(({ name, cls }, i) => {
      const y = 290 + i*156;
      rule(y-79, p.ink);
      type(String(cls), 134, y, 132, 53, p.ink);
      type(p.words[0], 480, y, 466, 124, p.ink, 0, e.wts[name]?.family);
      type(name, 814, y, 155, 48, p.ink);
    });
    rule(1150, p.ink);
  }

  let grain;
  function texture(c) {
    if (!grain) {
      grain = document.createElement('canvas');
      grain.width = grain.height = 192;
      const g = grain.getContext('2d'), tile = g.createImageData(192,192);
      for (let i = 0; i < tile.data.length; i += 4) {
        const v = Math.random() * 255;
        tile.data.set([v, v, v, 14], i);
      }
      g.putImageData(tile, 0, 0);
    }
    c.fillStyle = c.createPattern(grain, 'repeat');
    c.fillRect(0, 0, 960, 1200);
  }

  function mount(root, e, preset, cuts, buildWeight) {
    const p = preset, identity = p.id==='ballpointe' && !p.external ? null : identities[p.id];
    const tint = 'color-mix(in srgb, '+p.light+' 66%, white)';
    const papers = [p.color, tint, p.ink, p.color];
    const title = root.querySelector('#ds-lockup [data-print-index="0"]');
    if (title && identity) title.alt = identity.lines.map(line => line[0]).join(', ');
    const urls = new Map();
    let closed = false;
    function render(target, study = false) {
      const index = +target.dataset.printIndex;
      const canvas = document.createElement('canvas');
      canvas.width = 960; canvas.height = 1200;
      const c = canvas.getContext('2d');
      c.fillStyle = papers[index]; c.fillRect(0, 0, 960, 1200);
      if (study) {
        const { type } = tools(c, e, p);
        for (let i = 0; i < 6; i++) type(p.name, 480, 150+i*180, 810-i*100, 158, p.ink);
      } else prints[index][1](tools(c, e, p), cuts);
      texture(c);
      const revision = target.revision = (target.revision || 0) + 1;
      canvas.toBlob(blob => {
        if (revision !== target.revision || closed || !target.isConnected) return;
        if (urls.has(target)) URL.revokeObjectURL(urls.get(target));
        if (blob) {
          target.src = URL.createObjectURL(blob);
          urls.set(target, target.src);
        } else target.src = canvas.toDataURL();
        target.style.visibility = 'visible';
      }, 'image/webp', .94);
    }
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (e.external && target.dataset.printIndex === '3') {
          target.alt = e.name + ' in ' + Object.keys(e.styles).join(' and ');
          render(target);
        } else if (target.dataset.printIndex !== '3') render(target);
        else (async () => {
          if (!cuts.every(w => e.wts[w.name])) {
            target.alt = 'Family name at descending sizes';
            render(target, true);
          }
          // Share the weight builder with the download panel.
          try {
            for (const w of cuts) {
              if (closed) return;
              await buildWeight(e, w);
            }
          } catch { return; }
          if (!closed) {
            target.alt = prints[3][0];
            render(target);
          }
        })();
      }
    }, { root, rootMargin: '650px 0px' });
    root.querySelectorAll('#ds-lockup img').forEach(img => observer.observe(img));
    return { disconnect() {
      closed = true; observer.disconnect();
      urls.forEach(url => URL.revokeObjectURL(url));
    } };
  }
  return { markup, mount };
})();
