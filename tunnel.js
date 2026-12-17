// Project a flat sheet of cells onto the four walls of a perspective tunnel.
function bookTunnel(dialog, scrim, preset, cell) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  canvas.setAttribute('aria-hidden','true');
  canvas.className = 'bookTunnel';
  const label = document.createElement('span');
  label.className = 'tunnelStatus';
  label.textContent = 'Loading…';
  label.setAttribute('aria-hidden','true');
  scrim.append(canvas,label);
  const theme = getComputedStyle(document.documentElement);
  const surface = theme.getPropertyValue('--frame').trim();
  const line = theme.getPropertyValue('--muted').trim();
  const accent = theme.getPropertyValue('--acc').trim();
  const darkMode = document.documentElement.dataset.theme === 'dark';
  scrim.classList.add('travelling');
  dialog.classList.add('travelling');

  const mix = (a,b,t) => a+(b-a)*t;
  const clamp = t => Math.min(1, Math.max(0,t));
  const ease = t => clamp(t)**2*(3-2*clamp(t));
  const colors = [preset.color, accent, preset.accent, preset.ink, accent, preset.color];
  // Rasterise lettering once so no text measurement or font work runs per frame.
  const artwork = ['Aa', 'R', '09', 'ff', 'G', '&'].map((text,i) => {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 192;
    const pen = tile.getContext('2d');
    pen.fillStyle = i%2 ? preset.ink : preset.color;
    pen.fillRect(0,0,192,192);
    pen.fillStyle = i%2 ? preset.color : preset.ink;
    pen.font = '150px "' + preset.family + '", sans-serif';
    const m = pen.measureText(text);
    const k = 166/Math.max(m.actualBoundingBoxLeft+m.actualBoundingBoxRight,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent,1);
    pen.translate(96,96); pen.scale(k,k);
    pen.fillText(text,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
    return tile;
  });
  const photos = ['ambre','basement','shirt'].map(name => {
    const img = new Image();
    img.decoding = 'async'; img.fetchPriority = 'low';
    img.src = 'mockups/'+name+'.jpg';
    return img;
  });
  let width, height, cx, cy, cols, rows, count;
  function resize() {
    width=innerWidth; height=innerHeight;
    const ratio=Math.min(1.5, devicePixelRatio, Math.sqrt(2400000/(width*height)));
    canvas.width=Math.round(width*ratio); canvas.height=Math.round(height*ratio);
    cx=Math.round(width/2/cell)*cell+.5;
    cy=Math.round(height/2/cell)*cell+.5;
    ctx.setTransform(ratio,0,0,ratio,cx*ratio,cy*ratio);
    cols=width>=height ? 4 : 2;
    rows=width>=height ? 2 : 4;
    count=Math.ceil(Math.max(width,height)/cell/2)+2;
  }
  resize();
  // Each tile is clipped to its four projected corners. Adjacent tiles share edges.
  function panel(seed,x0,y0,x1,y1,x2,y2,x3,y3) {
    ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1);
    ctx.lineTo(x2,y2); ctx.lineTo(x3,y3); ctx.closePath();
    const index=(seed>>>16)%6;
    if (seed%3===0) {
      ctx.fillStyle=colors[index]; ctx.fill(); return;
    }
    const photo=photos[index%3];
    const img=seed%3===1 && photo.naturalWidth ? photo : artwork[index];
    const x=Math.min(x0,x1,x2,x3),y=Math.min(y0,y1,y2,y3);
    const w=Math.max(x0,x1,x2,x3)-x,h=Math.max(y0,y1,y2,y3)-y;
    const scale=Math.max(w/img.width,h/img.height);
    ctx.save(); ctx.clip();
    ctx.drawImage(img,x+(w-img.width*scale)/2,y+(h-img.height*scale)/2,img.width*scale,img.height*scale);
    ctx.restore();
  }

  function paint(ms) {
    const fold=ease(ms/430), coverage=ease(ms/245);
    const travel=Math.max(0,ms-175)*.0036;
    const near=Math.floor(travel);
    const hw=Math.max(cx,width-cx), hh=Math.max(cy,height-cy);
    ctx.clearRect(-cx,-cy,width,height);
    ctx.globalAlpha=coverage; ctx.fillStyle=surface; ctx.fillRect(-cx,-cy,width,height);
    ctx.strokeStyle=line; ctx.lineWidth=1;
    // The outer square of each successive ring starts exactly on the home grid.
    // Depth is unbounded, so crossing a cell never restarts the animation.
    const start=fold===1 ? near-2 : -count;
    const end=near+24;
    const far=12;
    let prevX,prevY;
    for(let i=start;i<=end;i++){
      const depth=i-travel;
      const scale=1/Math.max(.35,1+depth*.46);
      const layer=Math.max(0,far-i);
      const x=mix((cols+layer)*cell,hw*scale,fold);
      const y=mix((rows+layer)*cell,hh*scale,fold);
      const light=1-ease((depth-1)/10);
      if(i>start && light>0 && fold>.08){
        ctx.globalAlpha=ease((fold-.08)/.8)*light*(darkMode ? .84 : 1);
        for(let side=0;side<4;side++){
          const vertical=side%2, sign=side<2?1:-1;
          const n=vertical?rows:cols;
          for(let j=-n;j<n;j++){
            const key=Math.imul(i*37+side*11+j,0x9e3779b1);
            const seed=Math.imul(key^(key>>>16),0x85ebca6b)>>>0;
            if((seed>>>9)%10>=3) continue;
            const a=j/n,b=(j+1)/n;
            if(vertical) panel(seed,sign*x,a*y,sign*x,b*y,sign*prevX,b*prevY,sign*prevX,a*prevY);
            else panel(seed,a*x,sign*y,b*x,sign*y,b*prevX,sign*prevY,a*prevX,sign*prevY);
          }
        }
      }
      if(i<=far || fold>.04){
        ctx.globalAlpha=mix(.04,.29,fold)*light;
        ctx.strokeRect(-x,-y,2*x,2*y);
      }
      prevX=x;prevY=y;
    }
    if(fold<1){
      ctx.globalAlpha=.045*(1-fold);
      ctx.beginPath();
      for(let i=1;i<=count;i++){
        for(const sign of [-1,1]){
          const x=(cols+i)*cell*sign,y=(rows+i)*cell*sign;
          for(const end of [-1,1]){
            ctx.moveTo(x,Math.abs(y)*end);ctx.lineTo(x,hh*end);
            ctx.moveTo(Math.abs(x)*end,y);ctx.lineTo(hw*end,y);
          }
        }
      }
      ctx.stroke();
    }
    // Straight lines in the flat sheet fan out around the vanishing point.
    for(let axis=0;axis<2;axis++){
      const n=axis?rows:cols, extent=axis?hw:hh, span=axis?hh:hw;
      ctx.beginPath();
      for(let j=-n;j<=n;j++){
        const slope=j/n*span/extent;
        const offset=j*cell*(1-fold);
        const outer=offset+slope*extent*fold,inner=offset+slope*extent*.08*fold;
        for(const sign of [-1,1]){
          if(axis){ctx.moveTo(sign*extent,outer);ctx.lineTo(sign*extent*.08*fold,inner)}
          else {ctx.moveTo(outer,sign*extent);ctx.lineTo(inner,sign*extent*.08*fold)}
        }
      }
      ctx.globalAlpha=.04+.25*fold;ctx.stroke();
    }
    // Fade the ends of the rails into the same shadow as the distant tiles.
    if(fold>0){
      ctx.save();
      ctx.scale(hw,hh);
      const shade=ctx.createRadialGradient(0,0,.12,0,0,.43);
      shade.addColorStop(0,surface);
      shade.addColorStop(1,surface+'00');
      ctx.globalAlpha=fold;
      ctx.fillStyle=shade;
      ctx.fillRect(-.44,-.44,.88,.88);
      ctx.restore();
    }
    ctx.globalAlpha=1;
  }

  let frame, reveal, started, ready=false, stopped=false;
  function stop(){
    if(stopped) return;
    stopped=true;
    cancelAnimationFrame(frame);
    reveal?.cancel();
    removeEventListener('resize',resize);
    canvas.remove(); label.remove();
    artwork.length=photos.length=0;
    dialog.classList.remove('travelling');
    scrim.classList.remove('travelling');
  }
  function tick(now){
    if(stopped) return;
    started ??= now;
    const elapsed=now-started;
    paint(elapsed);
    // Hold the moving grid for the remainder of a one-second minimum.
    const revealMs=340;
    if(ready && !reveal && elapsed>=1000-revealMs){
      label.remove();
      dialog.classList.remove('travelling');
      const timing={duration:revealMs,easing:'cubic-bezier(.24,.76,.22,1)'};
      reveal=dialog.animate([
        {opacity:0,transform:'scale(.12)',transformOrigin:'center'},
        {opacity:1,transform:'scale(.38)',transformOrigin:'center',offset:.3},
        {opacity:1,transform:'scale(1)',transformOrigin:'center'}
      ],timing);
      canvas.animate([{opacity:1,offset:.46},{opacity:0}],{duration:revealMs,fill:'forwards'});
      scrim.classList.remove('travelling');
      reveal.onfinish=stop;
    }
    frame=requestAnimationFrame(tick);
  }
  addEventListener('resize',resize);
  frame=requestAnimationFrame(tick);
  return {stop,finish(){ready=true}};
}
