"""Build contextual web specimens for Loose, Smooth and Ballpointe from their original outlines.
Requires Node.js, fontTools, brotli and Shapely 2."""
from pathlib import Path
from math import sin, pi, hypot
from shapely.geometry import Polygon, Point, box
from shapely.geometry.polygon import orient
from shapely import get_parts
import unicodedata
import json
import subprocess
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString

ROOT = Path(__file__).resolve().parents[1] / 'previews'
# Entry height and slope by stroke family, in 1000 UPM.
ENTRIES = [('bfhkl',269,1.35), ('cdeoq',198,.92), ('mnpr',239,1.18),
           ('ijtu',212,1.45), ('agsvwxyz',167,.8)]
# Exit height and departure slope follow the original terminals. The two
# drawings differ substantially, especially on descenders and brush flicks.
SMOOTH = [(18,-.8),(107,.6),(169,.38),(5,-.6),(63,.7),(149,.25),
          (0,.65),(109,.04),(37,-.55),(25,-.4),(27,-.48),(95,.8),
          (123,.47),(90,-.65),(127,.75),(140,.55),(13,-.6),(268,-.45),
          (30,.7),(158,.95),(57,-.75),(313,.55),(58,-.6),(23,-.45),
          (13,.58),(111,.36)]
LOOSE = [145,125,135,122,133,146,124,138,115,127,148,126,140,
         123,132,146,125,135,112,128,135,186,197,117,129,142]


class Outline(BasePen):
    """Intersect glyph curves at the chosen join heights, including off-curve points."""
    def __init__(self, font, name):
        super().__init__(font.getGlyphSet())
        self.edges = []
        self.rings = []
        self.glyphSet[name].draw(self)

    def _moveTo(self, p):
        self.first = self.prev = p
        self.rings.append([p])

    def _lineTo(self, p):
        self.rings[-1].append(p)
        self.edges.append((self.prev, p))
        self.prev = p

    def _qCurveToOne(self, control, end):
        start = self.prev
        for j in range(1, 13):
            t = j/12
            self._lineTo(tuple((1-t)**2*a + 2*t*(1-t)*b + t*t*c
                               for a,b,c in zip(start,control,end)))

    def _closePath(self):
        self._lineTo(self.first)

    def shape(self, dx):
        ink = Polygon()
        for ring in self.rings:
            if len(ring) >= 4:
                ink = ink.symmetric_difference(Polygon([(a+dx,b) for a,b in ring]).buffer(0))
        return ink

    def replace(self, rings):
        self.rings=rings
        self.edges=[(a,b) for ring in rings for a,b in zip(ring,ring[1:])]

    def anchor(self, y, side, inset):
        hits = sorted(x+(u-x)*(y-v)/(w-v) for (x,v),(u,w) in self.edges if (v<y)!=(w<y))
        if not hits:
            raise ValueError(f'No {side} at {y}')
        if side=='exit':
            return hits[-1]-min(inset, (hits[-1]-hits[-2])*.5)
        return hits[0]+min(inset,(hits[1]-hits[0])*.5)


def stroke(x, y, slope, end, height, tangent, width, motion):
    # Follow the stroke centre with a pressure-dependent normal, tapering
    # in the upstroke and recovering weight just inside the next letter.
    span = end-x
    # Let the pen swing below the landing before accelerating up into the stem.
    run,dip,pressure,swing=motion
    a = span*run
    b = span*(.55-run*.45)
    lift = min(tangent*b, max(30, (height-y)*.55 + dip*210))
    p = [(x,y),(x+a,y+a*slope),(end-b,height-lift),(end,height)]
    left, right = [], []
    for j in range(37):
        t=j/36
        u=1-t
        px,py = [sum(c*k for c,k in zip(axis,(u**3,3*u*u*t,3*u*t*t,t**3))) for axis in zip(*p)]
        vx,vy = [u*u*(q-v)+2*u*t*(r-q)+t*t*(s-r) for v,q,r,s in zip(*p)]
        # A quartic lift changes the swing without changing either end tangent.
        py += 16*swing*span*t*t*u*u
        vy += 32/3*swing*span*t*u*(1-2*t)
        radius = width*(.5-(.5-.445*pressure)*sin(pi*t)**2-.19*t**3-.09*u**3)/hypot(vx,vy)
        left.append((px-vy*radius,py+vx*radius))
        right.append((px+vy*radius,py-vx*radius))
    path=Polygon(left+right[::-1]).buffer(0)
    return path.union(Point(x,y).buffer(width*.41)).union(Point(end,height).buffer(width*.31))


def connected(ink, path, x, y, loose, ball):
    # Round the shoulders of the actual union, confined to the outgoing
    # stroke so the ink texture and the counters elsewhere are unchanged.
    shape=ink.union(path)
    area=box(x-64,y-112,x+112,y+112)
    radius=19 if ball else 37 if loose else 46
    soften=7 if ball else 14
    patch=shape.intersection(area.buffer(80))
    patch=patch.buffer(radius).buffer(-radius).buffer(-soften).buffer(soften)
    shape=shape.difference(area).union(patch.intersection(area))
    pen=TTGlyphPen(None)
    for part in get_parts(shape.simplify(1.25, preserve_topology=True)):
        if part.geom_type!='Polygon' or part.area<260:
            continue
        poly=orient(part,sign=-1)
        for ring in [poly.exterior,*poly.interiors]:
            if Polygon(ring).area<260:
                continue
            points=list(ring.coords)[:-1]
            # Quadratic fillets keep the shoulders tangent at display sizes.
            def toward(a,b):
                length=hypot(a[0]-b[0],a[1]-b[1]) or 1
                k=min(.5,(7 if ball else 10 if loose else 17)/length)
                return tuple(round(c+(d-c)*k) for c,d in zip(a,b))
            for i,v in enumerate(points):
                start=toward(v,points[i-1])
                end=toward(v,points[(i+1)%len(points)])
                (pen.lineTo if i else pen.moveTo)(start)
                pen.qCurveTo(tuple(map(round,v)),end)
            pen.closePath()
    return pen.glyph()


# Use the same body and movement profiles as the live generator. Batch the
# contours so the build needs only one Node process per family.
RESHAPE = """
const {reshape,forms}=require('./joins.js');
const {masters,h}=JSON.parse(require('fs').readFileSync(0,'utf8'));
const variants=forms.map((form,i)=>Object.fromEntries(
  Object.entries(masters).map(([name,{ch,rings}])=>{
    const source=rings[[0,1,2,0,1][i]] || rings[0];
    const body=reshape(source,ch,h,i,rings.length>1 ? .55 : 1);
    return [name,body.map(poly=>poly.map(([x,y])=>[+x.toFixed(2),+y.toFixed(2)]))];
  })));
process.stdout.write(JSON.stringify({variants,motions:forms.map(f=>f.slice(6))}));
"""


def build(path):
    font = TTFont(path,recalcTimestamp=False)
    loose = path.stem.startswith('loose-')
    ball = path.stem=='belmonte-cursive'
    width = 55 if ball else 86 if loose else 98
    height_scale=.82 if ball else 1
    origin=64 if ball else 86 if loose else 108
    groups = [[] for _ in ENTRIES]
    masters = {}
    glyf = font['glyf']
    metrics = font['hmtx']
    outlines={}
    for cp,name in font.getBestCmap().items():
        ch=unicodedata.normalize('NFD',chr(cp))[0]
        if not 'a'<=ch<='z' or name in masters:
            continue
        idx = next(i for i,(letters,_,_) in enumerate(ENTRIES) if ch in letters)
        outline=Outline(font,name)
        rings=[outline.rings]
        if ball:
            for suffix in ['.ss01','.ss02']:
                rings.append(Outline(font,name+suffix).rings if name+suffix in glyf else None)
        masters[name]=dict(ch=ch,rings=rings,index=idx)
        outlines[name]=outline
        entry=outline.anchor(ENTRIES[idx][1]*height_scale,'entry',width*.47)
        dx=round(origin-entry)
        g=glyf[name]
        g.coordinates.translate((dx,0))
        g.recalcBounds(glyf)
        metrics[name]=(max(metrics[name][0]+dx,g.xMax-18),g.xMin)
        groups[idx].append(name)
    result=subprocess.run(['node','-e',RESHAPE],input=json.dumps(dict(masters=masters,h=450*height_scale)),
                          text=True,cwd=ROOT.parent,capture_output=True,check=True)
    output=json.loads(result.stdout)
    order=list(font.getGlyphOrder())
    rules=['@letters = ['+' '.join(masters)+'];']
    for i,(_,height,tangent) in enumerate(ENTRIES):
        variants=[]
        motion=output['motions'][i]
        for name,master in masters.items():
            ch=master['ch']
            n=ord(ch)-97
            outline=outlines[name]
            outline.replace(output['variants'][i][name])
            entry=outline.anchor(ENTRIES[master['index']][1]*height_scale,'entry',width*.47)
            dx=round(origin-entry)
            y,slope=(LOOSE[n]-37,.74 if ch not in 'vw' else -.38) if loose else SMOOTH[n]
            if ball:
                y,slope=125,.45
            # Select the actual right-hand terminal in a neighbourhood of
            # the intended stroke so the join travels with the reshaped body.
            exit_y=max(((u-(.32 if ball else .84)*abs(v-y),v) for (u,v),_ in outline.edges
                        if -30<=v<=(245 if ball else 300)),default=(0,y))[1]
            y=round(.12*y+.88*exit_y) if ball else round(.7*y+.3*exit_y)
            y=max(y,round(min(v for (u,v),_ in outline.edges))+18)
            x=outline.anchor(y,'exit',width*.65)+dx
            edge=max(u+dx-max(0,v-130)*(.28 if loose or ball else .62)
                     for (u,v),_ in outline.edges if 0<=v<=485)
            gap=(155 if ball else 145 if loose else 200)+(motion[0]-.42)*340
            advance=round(max(x+gap,edge+(35 if ball else 55 if loose else 94)))
            contour=stroke(x,y,slope,advance+origin,height*height_scale,tangent,width,motion)
            variant=f'{name}.join{i}'
            glyph=connected(outline.shape(dx),contour,x,y,loose,ball)
            glyf[variant]=glyph
            glyph.recalcBounds(glyf)
            metrics[variant]=(advance,glyph.xMin)
            order.append(variant)
            variants.append(variant)
        rules.append(f"sub @letters' [{' '.join(groups[i])}] by [{' '.join(variants)}];")
    font.setGlyphOrder(order)
    for tag in ['GSUB','GPOS']:
        if tag in font:
            del font[tag]
    addOpenTypeFeaturesFromString(font,'feature calt {\n'+'\n'.join(rules)+'\n} calt;')
    folder=path.parent if ball else ROOT/'cuts'
    font.save(folder/('joined-'+path.name))


if __name__=='__main__':
    ball=ROOT.parent/'local-fonts'/'belmonte-cursive.woff2'
    if ball.exists():
        build(ball)
    build(ROOT/'smooth.woff2')
    for path in sorted((ROOT/'loose').glob('*.woff2')):
        build(path)
