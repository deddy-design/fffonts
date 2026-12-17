// Shared by the browser, font worker and offline specimen builder.
// Each entry family has a landing height, dip and shoulder for the preceding pen.
const PenJoins = (() => {
  const profiles = [
    ['bfhkl', .62, -.18, .18],
    ['cdeoq', .36, -.08, .03],
    ['mnpr', .50, .19, .05],
    ['ijtu', .24, -.19, -.12],
    ['agsvwxyz', .43, .04, -.17]
  ];
  function group(ch) {
    if (!/^\p{L}$/u.test(ch)) return -1;
    const base = ch.normalize('NFD')[0].toLowerCase();
    const index = profiles.findIndex(([letters]) => letters.includes(base));
    return index < 0 ? 4 : index;
  }
  // Find actual ink along the edge, avoiding detached dots and accents.
  function edge(polys, y, side) {
    let best = -Infinity, point;
    for (const poly of polys) for (let i=0; i<poly.length; i++) {
      const [x0,y0] = poly[i], [x1,y1] = poly[(i+1)%poly.length];
      const t = y1 === y0 ? 0 : Math.max(0, Math.min(1,(y-y0)/(y1-y0)));
      const x = x0+t*(x1-x0), v = y0+t*(y1-y0);
      const score = side*x - Math.abs(y-v)*(side<0 ? 8 : 1.45);
      if (score > best) { best=score; point=[x,v]; }
    }
    return point;
  }
  function plan(ch, polys, adv, h, pen) {
    const index = group(ch);
    if (index < 0) return {index,adv,dx:0,h};
    const incoming = profiles[index][1]*h;
    const [left,y] = edge(polys,incoming,-1);
    const [right,exitY] = edge(polys,.22*h,1);
    const dx = Math.round(.08*h-left), exitX = right+dx;
    const width = Math.max(.038*h,Math.min(.125*h,pen*.52));
    const advance = Math.round(Math.max(.34*h,exitX+.22*h,adv*.83));
    return {index,adv:advance,dx,exitX,exitY,width,h,incoming,y};
  }
  function bend(p,i,x,y) {
    const t = Math.max(0,Math.min(1,x/p.adv));
    const k = (i-2)*.017*t;
    return [x+k*(y-.25*p.h),y+k*p.h*Math.sin(4*t+i)];
  }
  function ribbon(x0,y0,x1,y1,dip,rise,w) {
    const bottom=[],top=[];
    for(let j=0;j<=16;j++){
      const t=j/16, u=1-t, x=x0+(x1-x0)*t;
      const y=u*u*u*y0+3*t*u*u*(y0+dip)+3*t*t*u*(y1+rise)+t*t*t*y1;
      const r=w*(.58-.19*Math.sin(Math.PI*t));
      bottom.push([x,y-r]); top.push([x,y+r]);
    }
    return bottom.concat(top.reverse());
  }
  function joins(p,i) {
    if(p.index < 0) return [];
    const {h,width:w} = p, paths=[];
    if(Math.abs(p.y-p.incoming)>w*.25)
      paths.push(ribbon(.06*h,p.incoming,.1*h,p.y,0,0,w));
    if(i>=0) {
      const [,height,dip,rise]=profiles[i];
      const [x,y]=bend(p,i,p.exitX,p.exitY);
      paths.push(ribbon(x-.45*w,y,p.adv+.08*h+.42*w,h*height,h*dip,h*rise,w));
    }
    return paths;
  }
  return {group, plan, bend, joins};
})();
if (typeof module !== 'undefined') module.exports = PenJoins;
