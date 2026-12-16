// Four print studies. Render with the loaded face so the browser applies
// its kerning and alternates, including those in a newly saved font.
const Lookup = (() => {
  const prints = [
    ['Uppercase A and lowercase a in overlapping ink', '#641a25', specimen],
    ['Echo repeated in a receding blue sequence', '#eeeae0', echo],
    ['Time after time around a midnight clock', '#181918', midnight],
    ['What remains unsaid, a study in negative space', '#d4dec4', verse]
  ];

  function markup() {
    return '<div class="mkgrid2">' + prints.map(([label, paper], i) =>
      `<figure class="mk s2"><div class="mkc" style="aspect-ratio:4/5;--bg:${paper}">
        <img data-print-index="${i}" alt="${label}" width="960" height="1200" style="display:block;width:100%;height:100%;visibility:hidden">
      </div></figure>`
    ).join('') + '</div>';
  }

  // Anchor by visible ink bounds rather than advances. Handwritten letters
  // can extend far outside their nominal line box.
  function tools(c) {
    function type(text, x, y, w, h, color, angle = 0) {
      const m = c.measureText(text);
      const width = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      const height = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      if (!width || !height) return;
      c.save();
      c.translate(x, y);
      c.rotate(angle * Math.PI / 180);
      c.scale(w / width, h / height);
      c.fillStyle = color;
      c.fillText(text, m.actualBoundingBoxLeft - width / 2, m.actualBoundingBoxAscent - height / 2);
      c.restore();
    }
    function rule(x, y, endX, endY, color, weight = 2) {
      c.beginPath(); c.moveTo(x, y); c.lineTo(endX, endY);
      c.strokeStyle = color; c.lineWidth = weight; c.stroke();
    }
    return { c, type, rule };
  }

  function specimen({ c, type, rule }) {
    const ivory = '#f5e9d2', coral = '#ff7552';
    type('Letterforms', 190, 85, 246, 44, ivory);
    type('01 / 04', 816, 85, 153, 40, ivory);
    rule(64, 148, 896, 148, ivory);
    type('A', 370, 560, 665, 715, ivory);
    c.globalCompositeOperation = 'screen';
    type('a', 658, 770, 500, 490, coral);
    c.globalCompositeOperation = 'source-over';
    rule(64, 1062, 896, 1062, ivory);
    type('Uppercase', 169, 1125, 210, 46, ivory);
    type('Lowercase', 790, 1125, 212, 41, coral);
  }

  function echo({ c, type }) {
    const blue = '#203bbf';
    type('Sound studies', 200, 84, 274, 48, blue);
    type('02 / 04', 818, 84, 158, 41, blue);
    c.save();
    c.translate(480, 580);
    c.rotate(-.18);
    let top = -385;
    for (let i = 0; i < 7; i++) {
      const height = 202 * Math.pow(.775, 6 - i);
      const x = 146 - i * 36;
      c.globalAlpha = .38 + .62 * i / 6;
      type('Echo', x, top + height / 2, height * 4.05, height, blue);
      top += height + 24;
    }
    c.restore();
  }

  function midnight({ c, type, rule }) {
    const white = '#eee9de', amber = '#ffa957';
    c.save(); c.translate(480, 585);
    for (let i = 0; i < 60; i++) {
      const major = i % 5 === 0;
      rule(0, -311, 0, major ? -275 : -298, major ? amber : '#888881', major ? 4 : 2);
      c.rotate(Math.PI / 30);
    }
    const phrase = 'TIME AFTER TIME  /  '.repeat(2);
    const widths = [...phrase].map(ch => c.measureText(ch).width + 35);
    const arc = 360 / widths.reduce((a, b) => a + b, 0);
    let start = -90;
    [...phrase].forEach((ch, i) => {
      const turn = widths[i] * arc;
      c.save(); c.rotate((start + turn / 2) * Math.PI / 180);
      type(ch, 0, -385, turn * 4.95, 74, white);
      c.restore(); start += turn;
    });
    type('00:00', 0, 0, 484, 154, amber);
    c.restore();
    type('Midnight', 154, 1115, 184, 51, white);
    type('03 / 04', 820, 1115, 154, 41, white);
  }

  function verse({ type, rule }) {
    const ink = '#183429';
    type('04 / 04', 140, 82, 154, 39, ink);
    type('What', 535, 256, 674, 247, ink);
    rule(62, 441, 898, 441, ink);
    type('remains', 480, 578, 830, 182, ink);
    rule(62, 715, 898, 715, ink);
    type('unsaid', 357, 857, 585, 206, ink);
    type('stays', 782, 1052, 160, 57, ink);
    type('with us.', 779, 1120, 230, 52, ink);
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

  function mount(root, family) {
    const urls = [];
    let closed = false;
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        const [, bg, compose] = prints[target.dataset.printIndex];
        const canvas = document.createElement('canvas');
        canvas.width = 960; canvas.height = 1200;
        const c = canvas.getContext('2d');
        c.fillStyle = bg; c.fillRect(0, 0, 960, 1200);
        c.font = '200px "' + family + '"';
        compose(tools(c));
        texture(c);
        canvas.toBlob(blob => {
          if (closed || !target.isConnected) return;
          if (blob) {
            target.src = URL.createObjectURL(blob);
            urls.push(target.src);
          } else target.src = canvas.toDataURL();
          target.style.visibility = 'visible';
        }, 'image/webp', .94);
      }
    }, { root, rootMargin: '600px 0px' });
    root.querySelectorAll('#ds-lookup img').forEach(img => observer.observe(img));
    return { disconnect() {
      closed = true; observer.disconnect();
      urls.forEach(url => URL.revokeObjectURL(url));
    } };
  }
  return { markup, mount };
})();
