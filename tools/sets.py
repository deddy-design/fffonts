"""Build on-demand five-set web specimens. Run with fonttools and brotli."""
from pathlib import Path
from copy import deepcopy
from math import sin, pi
from fontTools.ttLib import TTFont
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString

ROOT = Path(__file__).resolve().parents[1]
PROFILES = [(1, -1), (-1, 1), (1, 1), (-1, -1)]


def build(path):
    font = TTFont(path, recalcTimestamp=False)
    glyf, metrics = font['glyf'], font['hmtx'].metrics
    cmap = font.getBestCmap()
    chars = {g: cp for cp, g in reversed(list(cmap.items())) if glyf[g].numberOfContours}
    order = list(font.getGlyphOrder())
    rules = ['languagesystem DFLT dflt;', 'languagesystem latn dflt;',
             '@base = [' + ' '.join(chars) + '];']
    for i, (lean, lift) in enumerate(PROFILES, 1):
        group = []
        for name, cp in chars.items():
            src = name + '.alt' if i == 1 and name + '.alt' in glyf else name
            shape = deepcopy(glyf[src])
            assert not shape.isComposite()
            width, height = max(1, shape.xMax-shape.xMin), max(1, shape.yMax-shape.yMin)
            phase = (cp * 2.4 + i * 1.7) % (2*pi)
            for k, (x, y) in enumerate(shape.coordinates):
                u, v = (x-shape.xMin)/width, (y-shape.yMin)/height
                # Hold the side joins in place. Bend stems and bowls independently.
                t = .18 + .82*sin(pi*u) if 'smooth' not in path.name else 1
                dx = lean*.083*(v-.45) + lift*.038*sin(pi*v) + .021*sin(phase+6*v+2*u)
                dy = lift*.065*v + lean*.064*(u-.5) + .031*sin(phase+5*u+v)
                shape.coordinates[k] = round(x+t*min(width,height*1.4)*dx), round(y+t*min(height,width*2)*dy)
            shape.removeHinting()
            shape.recalcBounds(glyf)
            new = f'{name}.fff{i}'
            glyf[new] = shape
            metrics[new] = metrics[name][0], shape.xMin
            order.append(new)
            group.append(new)
        rules.append(f'@v{i} = [' + ' '.join(group) + '];')
        rules.append(f'feature ss0{i} {{ sub @base by @v{i}; }} ss0{i};')
    font.setGlyphOrder(order)
    rules.append("feature calt { sub @base @base' by @v1; sub @v1 @base' by @v2; "
                 "sub @v2 @base' by @v3; sub @v3 @base' by @v4; } calt;")
    addOpenTypeFeaturesFromString(font, '\n'.join(rules), tables=['GSUB'])
    if path.parent.name == 'local-fonts':
        dest = path.with_name('sets-' + path.name)
    else:
        dest = path.parent / 'sets' / path.name
    dest.parent.mkdir(exist_ok=True)
    font.save(dest)
    print(dest.name, len(chars), flush=True)


if __name__ == '__main__':
    for src in [ROOT/'previews/smooth.woff2', *ROOT.glob('previews/loose/*.woff2'),
                *ROOT.glob('local-fonts/belmonte-*.woff2')]:
        build(src)
