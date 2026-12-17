"""Validate contextual forms in web cuts and exported Cursive OTFs (fontTools, uharfbuzz)."""
from pathlib import Path
from io import BytesIO
import sys
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import RecordingPen


def check(path):
    f = TTFont(path)
    f.flavor = None
    binary = BytesIO()
    f.save(binary)
    face = hb.Font(hb.Face(binary.getvalue()))
    glyphs = f.getGlyphSet()

    def shape(text, enabled=True):
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(face, buf, {'calt': enabled})
        return [g.codepoint for g in buf.glyph_infos]

    def path_of(gid):
        pen = RecordingPen()
        glyphs[f.getGlyphName(gid)].draw(pen)
        return repr(pen.value)

    for cp in f.getBestCmap():
        ch = chr(cp)
        if ch.isspace():
            continue
        forms = [shape(ch+after)[0] for after in 'bcniv']
        assert len(set(forms)) == 5, (path, ch, forms)
        assert len(set(map(path_of, forms))) == 5, (path,ch,'duplicate contours')
        assert shape(ch+' b')[0] not in forms, (path,ch,'space')
    assert shape('abc') == [shape('ab')[0],shape('bc')[0],shape('c')[0]]
    assert shape('ab',False)[0] == shape('a')[0]
    print(path, 'OK',flush=True)


if __name__ == '__main__':
    for p in sys.argv[1:] or [*Path('previews/cuts').glob('joined-*'),*Path('local-fonts').glob('joined-*')]:
        check(p)
