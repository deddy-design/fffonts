"""Build contextual web specimens for Loose and Smooth from their original outlines.
Requires fontTools, brotli and Shapely 2."""
from pathlib import Path
from math import sin, pi, hypot
from shapely.geometry import Polygon, Point, box
from shapely.geometry.polygon import orient
from shapely import get_parts
import unicodedata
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

    def anchor(self, y, side, inset):
        hits = sorted(x+(u-x)*(y-v)/(w-v) for (x,v),(u,w) in self.edges if (v<y)!=(w<y))
        if side=='exit':
            return hits[-1]-min(inset, (hits[-1]-hits[-2])*.5)
        return hits[0]+min(inset,(hits[1]-hits[0])*.5)


def stroke(x, y, slope, end, height, tangent, width, loose):
    # Follow the stroke centre with a pressure-dependent normal, tapering
    # in the upstroke and recovering weight just inside the next letter.
    span = end-x
    # Let the pen swing below the landing before accelerating up into the stem.
    a = span*.36
    b = span*.32
    lift = min(tangent*b, max(32, (height-y)*.64 + 26))
    p = [(x,y),(x+a,y+a*slope),(end-b,height-lift),(end,height)]
    left, right = [], []
    for j in range(37):
        t=j/36
        u=1-t
        px,py = [sum(c*k for c,k in zip(axis,(u**3,3*u*u*t,3*u*t*t,t**3))) for axis in zip(*p)]
        vx,vy = [u*u*(q-v)+2*u*t*(r-q)+t*t*(s-r) for v,q,r,s in zip(*p)]
        radius = width*(.5-.066*sin(pi*t)**2-.19*t**3-.09*u**3)/hypot(vx,vy)
        left.append((px-vy*radius,py+vx*radius))
        right.append((px+vy*radius,py-vx*radius))
    path=Polygon(left+right[::-1]).buffer(0)
    return path.union(Point(x,y).buffer(width*.41)).union(Point(end,height).buffer(width*.31))


def connected(ink, path, x, y, loose):
    # Round the shoulders of the actual union, confined to the outgoing
    # stroke so the ink texture and the counters elsewhere are unchanged.
    shape=ink.union(path)
    area=box(x-64,y-112,x+112,y+112)
    radius=37 if loose else 46
    patch=shape.intersection(area.buffer(80))
    patch=patch.buffer(radius).buffer(-radius).buffer(-14).buffer(14)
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
                k=min(.5,(10 if loose else 17)/length)
                return tuple(round(c+(d-c)*k) for c,d in zip(a,b))
            for i,v in enumerate(points):
                start=toward(v,points[i-1])
                end=toward(v,points[(i+1)%len(points)])
                (pen.lineTo if i else pen.moveTo)(start)
                pen.qCurveTo(tuple(map(round,v)),end)
            pen.closePath()
    return pen.glyph()


def build(path):
    font = TTFont(path,recalcTimestamp=False)
    loose = path.stem.startswith('loose-')
    width = 86 if loose else 98
    groups = [[] for _ in ENTRIES]
    data = {}
    glyf = font['glyf']
    metrics = font['hmtx']
    for cp,name in font.getBestCmap().items():
        ch=unicodedata.normalize('NFD',chr(cp))[0]
        if not 'a'<=ch<='z' or name in data:
            continue
        idx = next(i for i,(letters,_,_) in enumerate(ENTRIES) if ch in letters)
        _,height,_ = ENTRIES[idx]
        n=ord(ch)-97
        y,slope=(LOOSE[n]-37,.74 if ch not in 'vw' else -.38) if loose else SMOOTH[n]
        outline=Outline(font,name)
        entry=outline.anchor(height,'entry',42)
        x=outline.anchor(y,'exit',62)
        # A shared origin within each entry class keeps chained substitutions
        # aligned independently of the preceding and following letters.
        dx=round((86 if loose else 108)-entry)
        g=glyf[name]
        g.coordinates.translate((dx,0))
        g.recalcBounds(glyf)
        x+=dx
        # Reserve space for the returning brush and the overhang of tall strokes.
        edge=max(u+dx-max(0,v-130)*(.28 if loose else .62)
                 for (u,v),_ in outline.edges if 0<=v<=485)
        advance=round(max(x+(145 if loose else 200),edge+(55 if loose else 94)))
        metrics[name]=(advance,g.xMin)
        data[name]=(x,y,slope,advance,outline.shape(dx))
        groups[idx].append(name)

    order=list(font.getGlyphOrder())
    rules=['@letters = ['+' '.join(data)+'];']
    for i,(_,height,tangent) in enumerate(ENTRIES):
        variants=[]
        for name,(x,y,slope,advance,ink) in data.items():
            end=advance+(86 if loose else 108)
            contour=stroke(x,y,slope,end,height,tangent,width,loose)
            variant=f'{name}.join{i}'
            glyph=connected(ink,contour,x,y,loose)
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
    font.save(ROOT/'cuts'/('joined-'+path.name))


if __name__=='__main__':
    build(ROOT/'smooth.woff2')
    for path in sorted((ROOT/'loose').glob('*.woff2')):
        build(path)
