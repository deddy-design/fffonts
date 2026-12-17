"""Build contextual web specimens for Loose and Smooth from their original outlines."""
from pathlib import Path
from math import sin, pi, hypot
import unicodedata
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString

ROOT = Path(__file__).resolve().parents[1] / 'previews'
# Entry height and slope by stroke family, in 1000 UPM.
ENTRIES = [('bfhkl',235,1.65), ('cdeoq',172,1.15), ('mnpr',212,1.1),
           ('ijtu',194,1.9), ('agsvwxyz',145,.83)]
# Exit height and departure slope follow the original terminals. The two
# drawings differ substantially, especially on descenders and brush flicks.
SMOOTH = [(18,-.8),(107,.6),(169,.38),(5,-.6),(63,.7),(149,.25),
          (0,.65),(126,.2),(37,-.55),(25,-.4),(27,-.48),(95,.8),
          (150,.6),(90,-.65),(127,.75),(140,.55),(13,-.6),(268,-.45),
          (30,.7),(158,.95),(57,-.75),(313,.55),(58,-.6),(23,-.45),
          (13,.58),(111,.36)]
LOOSE = [145,125,135,122,133,146,124,138,115,127,148,126,140,
         123,132,146,125,135,112,128,135,186,197,117,129,142]


class Outline(BasePen):
    """Intersect glyph curves at the chosen join heights, including off-curve points."""
    def __init__(self, font, name):
        super().__init__(font.getGlyphSet())
        self.edges = []
        self.glyphSet[name].draw(self)

    def _moveTo(self, p):
        self.first = self.prev = p

    def _lineTo(self, p):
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

    def anchor(self, y, side, inset):
        hits = sorted(x+(u-x)*(y-v)/(w-v) for (x,v),(u,w) in self.edges if (v<y)!=(w<y))
        if side=='exit':
            return hits[-1]-min(inset, (hits[-1]-hits[-2])*.5)
        return hits[0]+min(inset,(hits[1]-hits[0])*.5)


def stroke(x, y, slope, end, height, tangent, width, loose):
    # Follow the stroke centre with a pressure-dependent normal, tapering
    # in the upstroke and recovering weight just inside the next letter.
    span = end-x
    a,b = span*.39, min(span*.36, (48+max(0,height-y)*.54)/tangent)
    p = [(x,y),(x+a,y+a*slope),(end-b,height-b*tangent),(end,height)]
    left, right = [], []
    for j in range(21):
        t=j/20
        u=1-t
        px,py = [sum(c*k for c,k in zip(axis,(u**3,3*u*u*t,3*u*t*t,t**3))) for axis in zip(*p)]
        vx,vy = [u*u*(q-v)+2*u*t*(r-q)+t*t*(s-r) for v,q,r,s in zip(*p)]
        radius = width*(.51-(.10 if loose else .17)*sin(pi*t))/hypot(vx,vy)
        left.append((round(px-vy*radius),round(py+vx*radius)))
        right.append((round(px+vy*radius),round(py-vx*radius)))
    return left+right[::-1]


def build(path):
    font = TTFont(path,recalcTimestamp=False)
    loose = path.stem.startswith('loose-')
    width = 72 if loose else 85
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
        y,slope=(LOOSE[n],.62 if ch not in 'vw' else -.38) if loose else SMOOTH[n]
        outline=Outline(font,name)
        entry=outline.anchor(height,'entry',26)
        x=outline.anchor(y,'exit',39)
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
        advance=round(max(x+(65 if loose else 136),edge+(4 if loose else 42)))
        metrics[name]=(advance,g.xMin)
        data[name]=(x,y,slope,advance)
        groups[idx].append(name)

    order=list(font.getGlyphOrder())
    rules=['@letters = ['+' '.join(data)+'];']
    for i,(_,height,tangent) in enumerate(ENTRIES):
        variants=[]
        for name,(x,y,slope,advance) in data.items():
            end=advance+(86 if loose else 108)
            contour=stroke(x,y,slope,end,height,tangent,width,loose)
            key=f'{name}.stroke{i}'
            pen=TTGlyphPen(None)
            pen.moveTo(contour[0])
            for point in contour[1:]:
                pen.lineTo(point)
            pen.closePath()
            glyf[key]=pen.glyph()
            metrics[key]=(advance,min(a for a,b in contour))
            variant=f'{name}.join{i}'
            pen=TTGlyphPen(glyf)
            for ref in [name,key]:
                pen.addComponent(ref,(1,0,0,1,0,0))
            glyf[variant]=pen.glyph()
            metrics[variant]=metrics[name]
            order.extend([key,variant])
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
