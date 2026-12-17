// Lowercase entry families. Height and tangent are expressed in x-height units.
// Capital initials, numbers and punctuation keep their original pen lifts.
const PenJoins = (() => {
  const profiles = [
    ['bfhkl', .48, 1.45],
    ['cdeoq', .42, 1.2],
    ['mnpr', .51, 1.1],
    ['ijtu', .52, 1.75],
    ['agsvwxyz', .39, .86]
  ];
  const clamp = (x,a,b) => Math.max(a,Math.min(x,b));
  function group(ch) {
    const base=ch.normalize('NFD')[0];
    return profiles.findIndex(([letters])=>letters.includes(base));
  }

  // Intersect the outline rather than its bounding box. A detached dot or
  // crossbar should never decide where a connecting stroke starts.
  function slice(polys,axis,value) {
    const hits=[];
    for(const poly of polys) {
      let a=poly[poly.length-1];
      for(const b of poly) {
        if((a[axis]<value)!==(b[axis]<value)) {
          const t=(value-a[axis])/(b[axis]-a[axis]);
          hits.push(a[1-axis]+t*(b[1-axis]-a[1-axis]));
        }
        a=b;
      }
    }
    return hits.sort((a,b)=>a-b);
  }
  // Each hand has its own proportions and pen movement. The two sides of
  // the shoulder move independently, changing the bowl and counter as well
  // as the outline. Keep ascenders, dots and accents with their stems.
  // width, crown, lean, waist, shoulder, bounce, exit run, lift, pressure, swing
  const forms = [
    [.86, 1.16, -.17, -.08,  .09, -.04, .47, .21, .79, .045], // tall, upright
    [1.16, .94,  .03,  .085, -.05,  .03, .33, .09, 1.08, -.04], // wide bowl
    [1.03, 1.03, .23, -.07, -.11, -.06, .56, .32, .87, .022], // forward sweep
    [.92,  .92, -.10,  .10,  .14,  .08, .38, .37, 1.01, -.065], // raised shoulder
    [1.10, 1.10, .10, -.12,  .04, -.09, .48, .14, .93, .035]  // low return
  ];
  function reshape(polys, ch, h, form, strength=1) {
    const [width,crown,lean,waist,shoulder,bounce] = forms[form];
    let left=Infinity,right=-Infinity;
    for(const poly of polys) for(const [x,y] of poly) {
      if(y<-.05*h || y>1.1*h) continue;
      left=Math.min(left,x); right=Math.max(right,x);
    }
    if(!(right>left)) return polys;
    const span=right-left;
    const bowl='abcdegopq'.includes(ch.normalize('NFD')[0]);
    function point([x,y]) {
      const u=clamp((x-left)/span,0,1), v=y/h;
      const z=clamp(v,0,1);
      const arch=4*z*(1-z);
      const shoulderWeight=z*z*(3-2*z);
      const side=(2*u-1);
      // Reshape mid-strokes most strongly on round letters, and offset
      // the apex of arches on m/n/h. Beyond x-height only carry the offset.
      const mid=waist*arch*(bowl?side:.65*side+.35);
      const dx=(width-1)*(x-left)+lean*h*(z-.38+.38*(v-z))
        +mid*Math.min(span,h)+shoulder*h*shoulderWeight*(bowl ? .38 : 1);
      const dy=h*((crown-1)*shoulderWeight + shoulder*side*shoulderWeight
        +bounce*(1-shoulderWeight)*(.45+.55*u) - .48*waist*arch);
      return [x+.80*strength*dx,y+.70*strength*dy];
    }
    return polys.map(poly=>poly.map(point));
  }
  function plan(ch,polys,adv,h,pen,form=-1) {
    const index=group(ch);
    if(index<0) return {index,adv,dx:0};
    const entry=slice(polys,1,profiles[index][1]*h);
    if(entry.length<2) return {index:-1,adv,dx:0};
    const width=clamp(pen*.78,h*.04,h*.155);
    const dx=Math.round(.05*h-entry[0]-Math.min(width*.36,(entry[1]-entry[0])*.4));
    let right=-Infinity, y=0;
    for(const poly of polys) for(const [u,v] of poly) {
      if(v>=-.04*h && v<=.62*h && u>right) {right=u;y=v;}
    }
    if(!Number.isFinite(right)) return {index:-1,adv,dx:0};
    // Follow the centre of a rising terminal. On a vertical stem roll around
    // its foot instead of drawing a straight line out of its side.
    function terminal(x,near) {
      const hits=slice(polys,0,x);
      let closest=null;
      for(let i=1;i<hits.length;i+=2) {
        const mid=(hits[i-1]+hits[i])/2;
        if(closest===null || Math.abs(mid-near)<Math.abs(closest.y-near))
          closest={y:mid,thick:hits[i]-hits[i-1],bottom:hits[i-1]};
      }
      return closest;
    }
    const inset=Math.min(width*.65,pen*.4);
    const tip=terminal(right-inset,y);
    const back=terminal(right-inset-.1*h,tip?.y ?? y);
    let slope=.35;
    if(tip && tip.thick<pen*2.2 && tip.y<.68*h) {
      y=tip.y;
      if(back) slope=clamp((y-back.y)/(.1*h),-.45,1.55);
    } else if(tip) {
      y=clamp(tip.bottom+width*.6,.035*h,.25*h);
      slope=-.55;
    }
    const x=right+dx-inset;
    const run=form<0 ? .45 : forms[form][6];
    const gap=clamp(run*h+width*.55-y*.22,.30*h,.68*h);
    return {index,dx,h,x,y,width,slope,adv:Math.round(Math.max(x+gap,adv*.72))};
  }

  function joins(p,i) {
    if(p.index<0 || i<0) return [];
    const {x,y,width,h,slope}=p;
    const [,height,tangent]=profiles[i];
    const end=p.adv+.05*h, target=h*height, span=end-x;
    // Cubic handles follow the departing stroke and approach the next
    // letter from below. Limit the lift for an already high exit (o, v, w).
    const [run,lift,pressure,swing]=forms[i].slice(6);
    const a=span*run, b=Math.min(span*.42, (lift*h+Math.max(0,target-y)*.35)/tangent);
    const x1=x+a, y1=y+a*slope, x2=end-b, y2=target-b*tangent;
    const lower=[],upper=[];
    for(let k=0;k<=20;k++) {
      const t=k/20,u=1-t;
      const px=u**3*x+3*u*u*t*x1+3*u*t*t*x2+t**3*end;
      const py=u**3*y+3*u*u*t*y1+3*u*t*t*y2+t**3*target+16*swing*h*t*t*u*u;
      const vx=u*u*a+2*u*t*(x2-x1)+t*t*b;
      const vy=u*u*(y1-y)+2*u*t*(y2-y1)+t*t*(target-y2)+32/3*swing*h*t*u*(1-2*t);
      const r=width*(.55-(.55-.4*pressure)*Math.sin(Math.PI*t)**2)/Math.hypot(vx,vy);
      lower.push([px+vy*r,py-vx*r]);
      upper.push([px-vy*r,py+vx*r]);
    }
    return [lower.concat(upper.reverse())];
  }
  return {group,plan,joins,reshape,forms};
})();
if(typeof module!=='undefined') module.exports=PenJoins;
