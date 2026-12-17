"""Check web specimens or exported OTFs with fonttools, brotli and uharfbuzz."""
import io
import sys
from pathlib import Path

import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import RecordingPen


def check(path):
    font = TTFont(path)
    font.flavor = None
    raw = io.BytesIO()
    font.save(raw)
    shaper = hb.Font(hb.Face(raw.getvalue()))
    glyphs = font.getGlyphSet()

    def shape(text, **features):
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(shaper, buf, features)
        return [g.codepoint for g in buf.glyph_infos]

    def outline(gid):
        pen = RecordingPen()
        glyphs[font.getGlyphName(gid)].draw(pen)
        return repr(pen.value)

    auto = any(r.FeatureTag == 'calt' for r in font['GSUB'].table.FeatureList.FeatureRecord)
    for code in font.getBestCmap():
        char = chr(code)
        if char.isspace():
            continue
        forms = [shape(char, calt=False)[0]]
        forms.extend(shape(char, **{f'ss0{i}': True})[0] for i in range(1, 5))
        assert len(set(map(outline, forms))) == 5, (path, char, forms)
        if auto:
            assert shape(char*6) == forms + forms[:1], (path, char, 'cycle')
        for i in range(1, 5):
            assert shape(char*2, **{f'ss0{i}': True}) == [forms[i]]*2, (path, char, i)
    print(path, 'OK', flush=True)


if __name__ == '__main__':
    for source in sys.argv[1:] or [*Path('previews').glob('**/sets/*.woff2'), *Path('local-fonts').glob('sets-*.woff2')]:
        check(source)
