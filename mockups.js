// Coordinates are in the original photograph's pixel space. Each canvas keeps
// the original aspect ratio and receives the FontFace from the open detail.
const Mockups = (() => {
  const templates = [
    ['ambre', 736, 1050, 'Ambre', 'Cocktail card'],
    ['coffee', 736, 920, 'Coffee thoughts', 'Note'],
    ['basement', 736, 920, 'Basement Bakery', 'Menu'],
    ['arcto', 736, 981, 'Arcto', 'Coffee & food'],
    ['buum', 1080, 1350, 'Buum Films', 'Identity'],
    ['brera', 735, 920, 'Milano Brera', 'Store opening'],
    ['mallorca', 736, 920, 'Mallorca', 'Invitation'],
    ['night', 1200, 1600, 'The place', 'Poster'],
    ['agency', 1200, 1500, 'Diez Agency', 'Branding'],
    ['shirt', 736, 981, 'Arcto', 'T-shirt'],
    ['beans', 828, 1035, 'P(u)blica', 'Coffee packaging'],
    ['cup', 736, 981, 'Arcto', 'Takeaway cup']
  ];

  function markup() {
    return templates.map(([id, w, h, title, caption]) =>
      `<figure class="mk s2"><div class="mkc" style="aspect-ratio:${w}/${h}">
        <canvas data-mockup="${id}" role="img" aria-label="${title} · ${caption}" style="display:block;width:100%;height:100%"></canvas>
      </div><figcaption><b>${title}</b><span>${caption}</span></figcaption></figure>`
    ).join('');
  }

  // Within the specified print areas only, use the paper on either side
  // of each ink run as the backing layer for the new lettering.
  function paper(ctx, x, y, width, height, isInk, axis = 'x') {
    const pixels = ctx.getImageData(x, y, width, height), data = pixels.data;
    const horizontal = axis === 'x', length = horizontal ? width : height;
    const step = horizontal ? 4 : width * 4;
    for (let line = 0; line < (horizontal ? height : width); line++) {
      const offset = horizontal ? line * width * 4 : line * 4;
      const ink = t => {
        const k = offset + t * step;
        return isInk(data[k], data[k + 1], data[k + 2]);
      };
      for (let i = 0; i < length; i++) {
        if (!ink(i)) continue;
        const start = Math.max(0, i - 2);
        // Merge adjacent strokes before sampling either edge.
        let last = i;
        while (i < length && i - last < 8) {
          if (ink(i)) last = i;
          i++;
        }
        i = last + 1;
        const end = Math.min(length, i + 2);
        const left = start ? start - 1 : Math.min(end, length - 1);
        const right = end < length ? end : left;
        for (let j = start; j < end; j++) {
          const f = (j - start + 1) / (end - start + 1);
          for (let c = 0; c < 3; c++) {
            const a = offset + c;
            data[a + j * step] = data[a + left * step] * (1 - f) + data[a + right * step] * f;
          }
        }
        i = end - 1;
      }
    }
    ctx.putImageData(pixels, x, y);
  }

  // Map ink and paper separately. Keep photographic areas outside the prints intact.
  function tone(ctx, key, p) {
    const {width:w,height:h}=ctx.canvas;
    const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
    const bg=rgb(p.color), ink=rgb(p.ink);
    const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
    const dark=rgb(p.dark), light=rgb(p.light);
    const shadow=dark[1]>80?mix(dark,[28,14,6],.53):dark;
    const paper=mix(light,[255,255,255],.62);
    function print(low,high,min,max,x=0,y=0,W=w,H=h,mask=null) {
      const pixels=ctx.getImageData(x,y,W,H), data=pixels.data;
      const lut=Array.from({length:256},(_,i)=>mix(low,high,Math.max(-.12,Math.min(1.12,(i-min)/(max-min)))));
      for(let j=0,i=0;j<H;j++) for(let k=0;k<W;k++,i+=4){
        if(mask && !mask(x+k,y+j)) continue;
        const c=lut[(data[i]*3+data[i+1]*6+data[i+2]) / 10 | 0];
        if(key==='shirt'){
          const alpha=Math.max(0,Math.min(1,(202-data[i+1])/100));
          for(let channel=0;channel<3;channel++) data[i+channel]+=(c[channel]-data[i+channel])*alpha;
        } else {data[i]=c[0];data[i+1]=c[1];data[i+2]=c[2];}
      }
      ctx.putImageData(pixels,x,y);
    }
    switch(key) {
      case 'coffee': print(ink,bg,35,242,166,246,404,404); break;
      case 'basement':
        print(ink,bg,6,118,43,168,312,601);
        print(dark,paper,12,247,381,170,311,600); break;
      case 'ambre':
        print(dark,paper,25,255,137,96,473,815,(x,y)=>x<150||x>=597||y<109||y>=668);
        break;
      case 'arcto':
        print(dark,paper,5,255,48,186,629,624,(x,y)=>
          (x>=48+(y-203)*.06 && x<344+(y-187)*.06 && y>=204-(x-48)*.056 && y<795-(x-84)*.057) ||
          (x>=380-(y-204)*.046 && x<676-(y-217)*.046 && y>=204+(x-380)*.045 && y<795+(x-353)*.047));
        break;
      case 'night': print(bg,ink,19,202,0,0,w,h,(x,y)=>x<430||x>=770||y<604||y>=996); break;
      case 'brera': print(bg,ink,48,232); break;
      case 'mallorca': print(ink,bg,26,108); break;
      case 'buum':
        print(dark,paper,0,235,0,0,w,h,(x,y)=>x<641-y*.36 || y>648+x*.365);
        print(ink,bg,0,207,0,0,w,h,(x,y)=>x>=641-y*.36 && y<=648+x*.365);
        break;
      case 'agency': print(bg,ink,54,234); break;
      case 'beans': print([247,247,245],[20,20,20],29,220); break;
      case 'cup': break; // Keep the original white cup and neutral shadows.
      case 'shirt':
        // Feather the fabric tint below the collar.
        ctx.save();
        ctx.globalCompositeOperation='source-atop';
        const fabric=ctx.createLinearGradient(0,245,0,640);
        fabric.addColorStop(0,'transparent');
        fabric.addColorStop(1,'rgba('+light.join(',')+',.15)');
        ctx.fillStyle=fabric;
        ctx.fillRect(0,245,w,h-245);
        ctx.restore();
        print(shadow,[245,245,245],56,245,0,382,w,275);
        break;
    }
  }

  function draw(canvas, image, family, brand) {
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(image, 0, 0);
    const dark = (r,g) => g < 214;
    const rect = (color, x,y,w,h) => { ctx.fillStyle = color; ctx.fillRect(x,y,w,h); };
    const patch = (x,y,w,h,fromX,fromY) => ctx.drawImage(image,fromX,fromY,w,h,x,y,w,h);
    function clip(points, paint) {
      ctx.save(); ctx.beginPath();
      for (const [x,y] of points) ctx.lineTo(x,y);
      ctx.closePath(); ctx.clip(); paint(); ctx.restore();
    }

    // Fit visible ink, not side bearings. Ascenders, swashes and descenders
    // vary substantially between handwriting samples.
    function type(text, x, y, width, height, angle, color, outline = false) {
      ctx.save();
      ctx.font = '200px "' + family + '"';
      const m = ctx.measureText(text);
      const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      if (!w || !h) { ctx.restore(); return; }
      ctx.translate(x, y); ctx.rotate(angle * Math.PI / 180);
      ctx.scale(width / w, height / h);
      const dx = (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2;
      const dy = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
      if (outline) {
        ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = color;
        ctx.strokeText(text, dx, dy); ctx.fillStyle = '#fff';
      } else ctx.fillStyle = color;
      ctx.fillText(text, dx, dy);
      ctx.restore();
    }
    function print(text, x, baseline, width, font, color) {
      ctx.save();
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.fillStyle = color;
      ctx.translate(x, baseline);
      ctx.scale(width / ctx.measureText(text).width, 1);
      ctx.fillText(text, 0, 0);
      ctx.restore();
    }

    switch (canvas.dataset.mockup) {
      case 'beans': {
        // The original signature crosses the printed copy on both surfaces.
        const copy = [
          'The Drink Has A Rich, Creamy Taste, Which Smoothly Turns Into Sweet Notes Of Caramel And',
          'Vanilla. This Combination Creates A Feeling Of Coziness And Comfort. In The Aroma, You Can',
          'Catch Light Fruity Shades That Make The Taste More Multifaceted And Interesting.'
        ];
        const ink = '#1d1d1b', white = '#e6e5e2';
        // Sample the unprinted paper below the label, following its folds.
        ctx.drawImage(image,222,485,388,77,222,385,388,98);
        ctx.drawImage(image,318,485,192,30,318,355,192,31);
        // The upright of the old b intersects the right parenthesis.
        ctx.save();
        ctx.translate(658,0); ctx.scale(-1,1);
        ctx.drawImage(image,282,298,29,71,282,298,29,71);
        ctx.restore();
        patch(374,329,4,26,372,301);
        print('Coffee Brand',414,380,158,'500 25px Helvetica, Arial',ink);
        copy.forEach((line,i) => print(line,414,395+i*9,i===2?305:366,'600 8px Helvetica, Arial',ink));
        type('beans',408,462,267,90,-6,ink);

        patch(293,715,57,22,355,715);
        patch(293,737,57,17,355,737);
        rect('#1d1d1d',60,754,706,265);
        copy.forEach((line,i) => print(line,408,854+i*18,i===2?579:670,'16px Helvetica, Arial',white));
        type('beans',400,944,483,141,-5,white);
        break;
      }
      case 'cup': {
        // Keep the oversized, pale lettering behind the tapered cup.
        clip([[0,376],[195,376],[225,709],[0,749]], () => {
          rect('#fff',0,376,225,373);
          type('arcto',364,529,931,198,-14,'#e7e7e7');
        });
        clip([[522,350],[736,350],[736,664],[494,664]], () => {
          rect('#fff',490,350,246,314);
          type('arcto',364,529,931,198,-14,'#e7e7e7');
        });
        // Continue the cylindrical shading down the cup instead of covering
        // the print with a flat grey panel.
        paper(ctx,215,478,28,69,(r,g) => g < 153,'y');
        for (let y = 396; y < 550; y++) {
          const edge = (y - 396) * .08;
          ctx.drawImage(image,218+edge,397,288-2*edge,1,218+edge,y,288-2*edge,1);
        }
        print('Designed For Daily',348,423,192,'24px Helvetica, Arial','#151515');
        print('Rhythm',349,449,85,'24px Helvetica, Arial','#151515');
        type('arcto',361,503,266,77,-13,'#090909');
        break;
      }

      case 'ambre':
        paper(ctx, 293, 564, 262, 104, (r,g) => g < 198);
        rect('#fff', 353, 668, 74, 55);
        type('before', 420, 635, 216, 100, -5, brand.dark);
        break;
      case 'coffee':
        paper(ctx, 172, 316, 393, 257, (r,g) => g < 211);
        type('Your urgency', 358, 371, 305, 61, -6, '#12236c');
        type("isn’t always", 365, 433, 270, 57, -6, '#12236c');
        type('their emergency.', 367, 511, 368, 66, -5, '#12236c');
        break;
      case 'basement':
        patch(112,228,182,67,112,302);
        patch(134,216,15,4,131,301);
        for (let y = 608; y < 750; y += 17) patch(387,y,300,17,387,598);
        type('Bakery', 200, 256, 152, 49, 3, '#090500');
        type('Menu', 537, 681, 283, 107, 3, '#040404');
        break;
      case 'arcto':
        clip([[355,721],[511,705],[520,696],[622,705],[653,702],[649,808],[354,794]], () => {
          rect('#fff', 350,690,310,125);
          type('arcto', 513, 750, 264, 59, -6, '#070707', true);
        });
        clip([[78,688],[206,682],[229,695],[265,674],[374,677],[379,776],[85,793]], () => {
          rect('#fff', 76,656,310,140);
          type('arcto', 227, 736, 255, 58, -10, '#070707', true);
        });
        break;
      case 'buum':
        clip([[0,468],[471,463],[425,645],[319,661],[328,702],[0,754]], () => {
          rect('#ebebdf',0,454,490,320);
          type('Buum',216,599,537,143,-12,'#000');
        });
        clip([[790,937],[1080,1043],[1080,1260],[1032,1263],[934,1167],[930,1163],[718,1058],[687,1039],[801,1021]], () => {
          rect('#1b1b1b',660,920,425,350);
          type('Buum', 938, 1072, 318, 75, 28, '#918e85');
        });
        clip([[351,778],[643,0],[1080,0],[1080,1043]], () => {
          clip([[501,386],[727,171],[1080,314],[1080,558],[1005,552],[979,588],[696,481]], () => {
            rect('#d9c3f1',480,160,610,450);
            type('Buum', 868, 458, 628, 151, 16, '#05020a');
          });
        });
        break;
      case 'brera':
        patch(26,314,687,166,26,688);
        patch(483,289,103,33,480,517);
        patch(265,293,22,23,269,523);
        patch(194,311,20,9,194,527);
        type('Milano Brera', 369, 383, 645, 132, -5, '#f7ead4');
        break;
      case 'mallorca':
        patch(186,343,198,66,186,225);
        patch(420,398,260,62,420,238);
        patch(561,453,41,26,553,334);
        patch(397,444,32,18,391,273);
        patch(183,489,157,75,183,631);
        patch(169,539,42,26,192,631);
        type('Mallorca',284,378,175,42,3,'#271215');
        type('Son Mayol',549,431,227,45,-4,'#271215');
        type('Porsche',259,522,143,47,-5,'#271215');
        break;
      case 'night': {
        // Extend the original dark paper under the type. Preserve the folds.
        for (let y = 0; y < 1600; y += 132) {
          for (let x = 0; x < 1200; x += 408) patch(x, y, 408, 132, 30, 8);
        }
        const glow = ctx.createRadialGradient(820,670,55,820,670,920);
        glow.addColorStop(0, 'rgba(185,77,20,.21)');
        glow.addColorStop(1, 'rgba(21,0,0,.13)');
        rect(glow,0,0,1200,1600);
        for (let y = 0; y < 1600; y += 186) patch(592,y,16,186,592,8);
        for (let x = 0; x < 1200; x += 140) {
          patch(x,493,140,24,354,493);
          patch(x,1092,140,22,452,1092);
        }
        const mint = '#bcd2c7';
        type('The place',510,288,1085,306,-11,mint);
        type('where the',562,599,1110,276,-10,mint);
        type('night stays',598,996,1270,372,-11,mint);
        type('with you',677,1342,951,350,-10,mint);
        ctx.drawImage(image,430,604,340,392,430,604,340,392);
        break;
      }
      case 'agency': {
        const blue = (r,g,b) => b > r + 28;
        rect('#eaeaea',0,305,1200,996);
        patch(450,409,300,42,450,409);
        patch(263,610,674,376,263,610);
        paper(ctx,263,610,674,376,blue);
        rect('#eaeaea',895,901,72,45);
        const ink = '#3037e7';
        type('who',217,517,426,207,-21,ink);
        type('we',918,493,304,175,-17,ink);
        type('vibe',208,1103,552,243,-15,ink);
        type('with',928,1070,643,241,-23,ink);
        break;
      }
      case 'shirt':
        paper(ctx,117,543,205,108,dark);
        paper(ctx,279,508,152,69,dark);
        paper(ctx,369,386,168,162,dark);
        paper(ctx,509,380,130,91,dark);
        paper(ctx,413,503,125,65,dark);
        type('arcto',364,509,475,91,-24,'#38383b');
        break;
    }
    tone(ctx,canvas.dataset.mockup,brand);
    canvas.dataset.family = family;
  }

  // Keep the photo order intact. A typographic print completes an odd row
  // without downloading another asset or duplicating a photograph.
  function balanceGallery(grid, family, brand) {
    const count = grid.querySelectorAll('[data-mockup]').length;
    const needed = count === 0 ? 2 : count % 2;
    const prints = grid.querySelectorAll('[data-print]');
    for (let i = needed; i < prints.length; i++) prints[i].remove();
    const editions = [
      ['After hours', 'Music poster', brand.color, brand.ink, 'LATE NIGHT JAZZ', 'After', 'hours', 'FRIDAY     /     22:00'],
      ['Slow mornings', 'Coffee label', brand.ink, brand.color, 'HOUSE BLEND', 'Slow', 'mornings', 'WHOLE BEAN     /     250 G']
    ];
    for (let i = prints.length; i < needed; i++) {
      const [title, caption, bg, fg, top, first, second, bottom] = editions[i];
      const card = document.createElement('figure');
      card.className = 'mk s2';
      card.dataset.print = title;
      card.innerHTML = `<div class="mkc" style="aspect-ratio:4/5">
        <svg viewBox="0 0 720 900" role="img" aria-label="${title}" fill="${fg}" font-family="Helvetica,Arial,sans-serif">
          <rect width="720" height="900" fill="${bg}"/>
          <path d="M42 105H678M42 795H678" stroke="${fg}" stroke-width="2"/>
          <g font-size="24" font-weight="600" letter-spacing="1">
            <text x="44" y="76">${top}</text><text x="676" y="76" text-anchor="end">Nº 0${i+1}</text>
            <text x="44" y="853">${bottom}</text><text x="676" y="853" text-anchor="end">FFF</text>
          </g>
          <g class="handwriting" transform="rotate(-9 360 450)" font-size="194">
            <text x="66" y="414" textLength="540" lengthAdjust="spacingAndGlyphs">${first}</text>
            <text x="66" y="625" textLength="600" lengthAdjust="spacingAndGlyphs">${second}</text>
          </g>
        </svg></div><figcaption><b>${title}</b><span>${caption}</span></figcaption>`;
      card.querySelector('.handwriting').style.fontFamily = family;
      grid.append(card);
    }
  }

  function mount(root, family, brand) {
    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        const image = new Image();
        image.src = 'mockups/' + target.dataset.mockup + '.jpg';
        image.decode().then(() => {
          if (target.isConnected) draw(target, image, family, brand);
        }).catch(() => {
          if (!target.isConnected) return;
          const grid = target.closest('.mkgrid2');
          target.closest('figure').remove();
          balanceGallery(grid, family, brand);
        });
      }
    }, { root, rootMargin: '500px 0px' });
    root.querySelectorAll('[data-mockup]').forEach(canvas => observer.observe(canvas));
    return observer;
  }

  return { markup, mount };
})();
