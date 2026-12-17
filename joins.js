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
  // Pen centre lines, y up, 100 units per x-height. Each stroke starts
  // with a move, followed by cubic handles and endpoints. Change the
  // ductus before applying the writer's nib, pressure and slant.
  function skeleton(ch, form, h, lean, scale=1) {
    const i=form<0 ? 0 : form;
    const loop=[[-8,47, 51,83,72,183,25,177, -4,172,3,64,5,9],
      [19,145, 4,130,0,38,6,9],
      [-14,61, 17,87,61,171,23,189, -12,206,-37,123,7,9],
      [-15,51, 57,112,78,158,40,159, -11,161,-2,75,5,9],
      [37,169, -10,174,12,53,4,9]][i];
    const oval=[78,72, 53,126,-10,78,5,27, 15,-9,64,10,78,72];
    const foot=[78,91, 74,29,68,-11,108,20];
    const down=[78,91,78,22,94,-85,45,-72,9,-63,64,-9,105,14];
    let paths;
    if(ch==='b') {
      const bowls=[
        [5,9, 20,96,83,115,75,57, 69,11,28,-5,5,9],
        [6,9, 36,100,116,99,99,47, 90,18,53,4,27,17, 8,27,37,46,61,22, 77,6,98,8,119,25],
        [7,9, 35,112,101,118,87,68, 76,22,27,2,7,9, 35,6,65,7,102,22],
        [5,9, 28,-6,81,24,78,67, 76,110,38,98,43,67, 49,37,80,29,105,46],
        [4,9, 14,65,38,106,74,95, 116,82,79,-8,5,10]
      ];
      paths=[loop,bowls[i]];
    } else if(ch==='a') {
      paths=[
        [oval,foot],
        [[91,66, 77,107,-6,86,4,31, 14,-18,84,17,94,88, 91,45,77,-6,122,18]],
        [[69,81, 53,126,1,83,3,30, 5,-20,68,31,78,104],[76,92, 72,24,86,-8,116,23]],
        [[67,75, 32,124,-7,60,6,21, 17,-8,61,31,73,78, 85,128,52,102,60,39, 65,4,80,1,96,15]],
        [[88,83, 45,105,-9,50,8,13, 27,-20,77,51,88,83, 67,12,94,-10,125,30]]
      ][i];
    } else {
      // Keep the source hand in two contexts. Contrast it with a looped,
      // a forward-running and a compact cursive construction.
      if(form<0 || i===1 || i===4) return null;
      const high=i===0, narrow=i===3;
      const arch=[5,10, 15,82,76,126,78,66, 79,24,67,-6,103,19];
      const start=[-9,54, 13,109,12,104,5,10];
      const stem=[-7,54, 25,118,17,87,11,45, 4,1,24,1,48,23];
      const dot=[15,132, 17,134,18,136,19,139];
      const hook=[6,87, 4,35,-8,8,18,9, 42,10,69,53,78,91];
      switch(ch) {
        case 'c': paths=[[65,66, 83,122,6,94,4,37, 3,2,37,-4,82,31]]; break;
        case 'd': paths=[oval,loop.map((n,k)=>k%2 ? n : n+72),[77,9,82,5,91,6,103,19]]; break;
        case 'e': paths=[[-5,35, 67,51,82,99,46,94, 3,88,-14,6,32,7, 49,7,68,17,84,31]]; break;
        case 'f': paths=[loop,[5,9,13,-104,75,-66,31,-12,9,14,15,24,64,32]]; break;
        case 'g': paths=[oval,down]; break;
        case 'h': paths=[loop,arch]; break;
        case 'i': paths=[stem,dot]; break;
        case 'j': paths=[[-8,54,18,94,22,107,20,68,17,-18,21,-91,-19,-70,-46,-53,-9,-8,48,18],dot]; break;
        case 'k': paths=[loop,[5,29,68,164,108,52,21,47,55,48,50,-17,90,22]]; break;
        case 'l': paths=[loop,[5,9,10,4,27,4,49,28]]; break;
        case 'm': paths=[start,[5,10,26,113,76,123,66,13,85,108,140,124,130,52,125,18,131,0,155,19]]; break;
        case 'n': paths=[start,arch]; break;
        case 'o': paths=[oval,[78,72,80,24,32,59,57,70,67,74,87,48,105,54]]; break;
        case 'p': paths=[[0,85,14,42,6,-30,0,-70],[6,37,45,138,108,87,66,28,37,-12,-2,24,35,24,60,23,66,1,95,21]]; break;
        case 'q': paths=[oval,[78,91,75,39,71,-25,95,-70,117,-44,93,-4,77,7]]; break;
        case 'r': paths=[[-9,38,47,102,6,124,8,86,10,66,72,97,58,65,39,24,44,2,83,20]]; break;
        case 's': paths=[[-6,35,15,63,38,114,39,89,40,69,84,22,39,9,14,1,-4,26,19,26,43,26,49,1,81,19]]; break;
        case 't': paths=[[18,148,12,51,-6,-26,56,22],[-13,89,14,93,38,95,58,99]]; break;
        case 'u': paths=[hook,foot]; break;
        case 'v': paths=[[-9,57,17,129,12,64,28,10,56,17,94,112,65,89,51,76,72,49,94,57]]; break;
        case 'w': paths=[hook,[78,91,61,-40,133,6,141,84,143,109,103,61,165,51]]; break;
        case 'x': paths=[[-5,69,51,138,29,-21,90,19],[78,95,48,72,28,26,0,5]]; break;
        case 'y': paths=[hook,down]; break;
        case 'z': paths=[[-6,56,19,110,85,112,21,35,99,94,79,-68,18,-69,-26,-70,60,3,95,16]]; break;
        default: return null;
      }
      if(narrow) {
        // Low entry and a turning foot instead of a straight stem.
        if('imnruvwxy'.includes(ch)) paths[0]=[-26,28,-4,31,-3,93,...paths[0]];
        if(ch==='i'||ch==='j') paths[paths.length-1]=[2,120,6,128,18,139,30,146];
        if(ch==='t') paths[1]=[-22,73,0,64,42,90,82,87];
        if(ch==='c') paths[0]=[57,64,29,49,33,109,63,88,82,74,-6,99,6,27,11,-6,65,7,87,32];
        if(ch==='e') paths[0]=[-8,26,119,81,51,125,15,76,-24,20,41,-17,93,28];
        if(ch==='o') paths=[oval,[71,84,55,52,98,9,107,51]];
      } else if(!high) {
        if('gjy'.includes(ch)) paths[ch==='j'?0:1]=ch==='j'
          ? [-7,34,45,132,10,111,20,6,24,-65,0,-95,-38,-60]
          : [78,91,63,-5,110,-120,11,-54];
        if('mnhr'.includes(ch)) paths[0]=ch==='h' ? loop : [-19,37,3,66,30,149,8,11];
        if(ch==='r') paths.push([8,28,44,146,75,87,67,54]);
        if(ch==='o') paths=[oval,[47,91,69,100,88,43,108,68]];
        if(ch==='v'||ch==='w') paths[paths.length-1]=[6,91,22,2,62,-32,99,95].map((n,k)=>n+(ch==='w' && k%2===0 ? 72 : 0));
      }
      scale*=high ? .93 : narrow ? .85 : 1.12;
    }
    const shear=lean+[-.15,.02,.28,-.07,.09][i];
    const crown=[1.07,.94,.99,.92,1.04][i];
    return paths.map(path=>{
      const points=[];
      for(let k=2;k<path.length;k+=6) {
        for(let step=k===2?0:1;step<=16;step++) {
          const t=step/16,u=1-t;
          const at=j=>u**3*path[j-2]+3*t*u*u*path[j]+3*t*t*u*path[j+2]+t**3*path[j+4];
          const x=at(k), y=at(k+1);
          const arc=Math.sin(Math.PI*clamp(y/100,0,1));
          const X=x*scale+shear*y+arc*[-3,3,6,-7,1][i];
          const Y=y*crown+arc*(x-40)*[.04,-.06,.08,.14,-.1][i];
          points.push([X*h/100,Y*h/100]);
        }
      }
      return points;
    });
  }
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
  // A cross stroke or a returning descender needs room to finish before
  // a new attack. High shoulders can carry into stems more easily than
  // closed bowls. Keep contextual shapes even when the pen lifts.
  const liftAfter = [
    'fqxz',          // tall stems
    'bfijkopqrsuvwxyz', // closed or rounded entry
    'fqsvwxz',       // arches
    'fqtxz',         // short stems
    'bcfgjkopqrstvwxyz' // low or diagonal entry
  ];
  function penLift(ch,form) {
    return form>=0 && liftAfter[form].includes(ch.normalize('NFD')[0]);
  }

  // Measure each actual pair, including the contextual form of its second
  // glyph. A descender or an overhanging crossbar may need extra clearance.
  function liftSpacing(glyphs,h) {
    const edges=glyphs.map(({id,ch,form,polys,advance})=>{
      const left=[],right=[];
      for(let band=-18;band<=41;band++) {
        const xs=slice(polys,1,band*h/20);
        left.push(xs[0] ?? Infinity);
        right.push((xs[xs.length-1] ?? -Infinity)-advance);
      }
      return {id,ch,form,left,right};
    });
    const pairs=[];
    for(const a of edges) {
      if(!penLift(a.ch,a.form)) continue;
      for(const b of edges) {
        if(group(b.ch)!==a.form) continue;
        let correction=0;
        for(let k=1;k<a.right.length-1;k++) {
          const entry=Math.min(b.left[k-1],b.left[k],b.left[k+1]);
          correction=Math.max(correction,a.right[k]+.065*h-entry);
        }
        if(correction>0) pairs.push([a.id,b.id,Math.ceil(correction)]);
      }
    }
    return pairs;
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
    if(penLift(ch,form)) {
      // Preserve a short optical gap at the baseline and let high strokes
      // overhang it without borrowing the neighbouring letter's ink.
      let edge=right+dx;
      for(const poly of polys) for(const [u,v] of poly)
        if(v>=-.1*h && v<=1.1*h) edge=Math.max(edge,u+dx-.28*Math.max(0,v-.4*h));
      return {index,dx,lift:true,adv:Math.round(edge+.11*h)};
    }
    const run=form<0 ? .45 : forms[form][6];
    const gap=clamp(run*h+width*.55-y*.22,.30*h,.68*h);
    return {index,dx,h,x,y,width,slope,adv:Math.round(form<0 ? Math.max(x+gap,adv*.72) : x+Math.max(gap*.5,width))};
  }

  function joins(p,i) {
    if(p.lift || p.index<0 || i<0) return [];
    const {x,y,width,h,slope}=p;
    const [,height,tangent]=profiles[i];
    const end=p.adv+.05*h, target=h*height, span=end-x;
    // Cubic handles follow the departing stroke and approach the next
    // letter from below. Limit the lift for an already high exit (o, v, w).
    const [run,lift,pressure,swing]=forms[i].slice(6);
    const a=span*Math.min(run,.42), b=Math.min(span*.42, (lift*h+Math.max(0,target-y)*.35)/tangent);
    const swingHeight=Math.min(h,span)*.48;
    const x1=x+a, y1=y+a*clamp(slope,-.5,.32+Math.max(0,target-y)/span), x2=end-b, y2=target-b*tangent;
    const lower=[],upper=[];
    for(let k=0;k<=20;k++) {
      const t=k/20,u=1-t;
      const px=u**3*x+3*u*u*t*x1+3*u*t*t*x2+t**3*end;
      const py=u**3*y+3*u*u*t*y1+3*u*t*t*y2+t**3*target+16*swing*swingHeight*t*t*u*u;
      const vx=u*u*a+2*u*t*(x2-x1)+t*t*b;
      const vy=u*u*(y1-y)+2*u*t*(y2-y1)+t*t*(target-y2)+32/3*swing*swingHeight*t*u*(1-2*t);
      const r=width*(.55-(.55-.4*pressure)*Math.sin(Math.PI*t)**2)/Math.hypot(vx,vy);
      lower.push([px+vy*r,py-vx*r]);
      upper.push([px-vy*r,py+vx*r]);
    }
    return [lower.concat(upper.reverse())];
  }
  return {group,plan,joins,reshape,forms,skeleton,penLift,liftSpacing};
})();
if(typeof module!=='undefined') module.exports=PenJoins;
