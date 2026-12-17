"""Build web-only Print and Cursive cuts with Node, fontTools and brotli."""
from copy import deepcopy
import json
from pathlib import Path
from subprocess import check_output
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates, flagOnCurve

root = Path(__file__).resolve().parents[1]
geometry = """
const pen = require('./joins.js');
const {glyphs,h,width} = JSON.parse(require('fs').readFileSync(0,'utf8'));
const out = glyphs.map(([ch,polys,adv])=>{
  const p = pen.plan(ch,polys,adv,h,width);
  const points = polys.flat().map(([x,y])=>[x+p.dx,y]);
  const forms = [-1,0,1,2,3,4].map(i=>[
    i<0 ? points : points.map(([x,y])=>pen.bend(p,i,x,y)),pen.joins(p,i)
  ]);
  return [p.index,p.adv,forms];
});
process.stdout.write(JSON.stringify(out,(_,v)=>typeof v==='number'?Math.round(v):v));
"""

def contours(g):
    start = 0
    for end in g.endPtsOfContours:
        yield list(g.coordinates[start:end+1])
        start = end+1


def area(poly):
    return sum(x*v-y*u for (x,y),(u,v) in zip(poly,poly[1:]+poly[:1]))


def build(path, width):
    src = TTFont(path, recalcTimestamp=False)
    dest = root/'local-fonts' if path.parent.name=='local-fonts' else root/'previews'/'cuts'
    dest.mkdir(exist_ok=True)
    names = {g:chr(cp) for cp,g in reversed(list(src.getBestCmap().items())) if src['glyf'][g].numberOfContours}
    if dest.name != 'local-fonts':
        printed = deepcopy(src)
        for name, ch in names.items():
            if not ch.isalpha():
                continue
            g = printed['glyf'][name]
            g.coordinates.translate((22-g.xMin,0))
            printed['hmtx'][name] = (g.xMax-g.xMin+48,22)
        for tag in ['GSUB','GPOS']:
            if tag in printed:
                del printed[tag]
        printed.save(dest/('print-'+path.name))
    glyf,metrics = src['glyf'],src['hmtx'].metrics
    groups = [[] for _ in range(5)]
    order = list(src.getGlyphOrder())
    glyphs = [(c,list(contours(glyf[g])),metrics[g][0]) for g,c in names.items()]
    data = dict(glyphs=glyphs,h=glyf[src.getBestCmap()[ord('x')]].yMax,width=width)
    result = json.loads(check_output(['node','-e',geometry],cwd=root,input=json.dumps(data).encode()))
    for name,(group,advance,forms) in zip(names,result):
        original = glyf[name]
        reverse = max(map(area,contours(original)),key=abs)<0
        if group>=0:
            groups[group].append(name)
        for i,(points,joins) in enumerate(forms):
            g = deepcopy(original)
            g.removeHinting()
            g.coordinates = GlyphCoordinates(points)
            for join in joins:
                if reverse:
                    join.reverse()
                g.coordinates.extend(join)
                g.flags.extend([flagOnCurve]*len(join))
                g.endPtsOfContours.append(len(g.coordinates)-1)
                g.numberOfContours+=1
            g.recalcBounds(glyf)
            key = name if not i else f'{name}.join{i}'
            if i:
                order.append(key)
            glyf[key] = g
            metrics[key] = advance,g.xMin
    src.setGlyphOrder(order)
    rules = ['languagesystem DFLT dflt;', 'languagesystem latn dflt;', '@base = ['+' '.join(names)+'];']
    for i,group in enumerate(groups,1):
        rules.append(f'@entry{i} = ['+' '.join(group)+'];')
        rules.append(f'@to{i} = ['+' '.join(f'{n}.join{i}' for n in names)+'];')
    rules.append('feature calt {')
    for i in range(1,6):
        rules.append(f"sub @base' @entry{i} by @to{i};")
    rules.append('} calt;')
    if 'GPOS' in src:
        del src['GPOS']
    addOpenTypeFeaturesFromString(src,'\n'.join(rules),tables=['GSUB'])
    src.save(dest/('joined-'+path.name))
    print(path.name,flush=True)


if __name__=='__main__':
    build(root/'previews/smooth.woff2',98)
    for path in (root/'previews/loose').glob('*.woff2'):
        build(path,110)
    ball = root/'local-fonts/belmonte-cursive.woff2'
    if ball.exists():
        build(ball,55)
