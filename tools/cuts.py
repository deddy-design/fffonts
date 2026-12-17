"""Build separated print specimens with fontTools and brotli.

Ballpointe uses its native files. Generated scripts are shaped by engine.js.
"""
from pathlib import Path
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1] / 'previews'


def build(path):
    font = TTFont(path, recalcTimestamp=False)
    dest = root / 'cuts'
    dest.mkdir(exist_ok=True)
    names = {g: chr(cp) for cp, g in reversed(list(font.getBestCmap().items()))}
    for name, ch in names.items():
        glyph = font['glyf'][name]
        if ch.isalpha() and glyph.numberOfContours:
            glyph.coordinates.translate((22 - glyph.xMin, 0))
            font['hmtx'][name] = (glyph.xMax - glyph.xMin + 48, 22)
    for tag in ['GSUB', 'GPOS']:
        if tag in font:
            del font[tag]
    font.save(dest / ('print-' + path.name))


if __name__ == '__main__':
    build(root / 'smooth.woff2')
    for path in (root / 'loose').glob('*.woff2'):
        build(path)
