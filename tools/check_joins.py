"""Validate contextual forms in exported Cursive OTFs (fontTools, uharfbuzz)."""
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

    def recording(gid):
        pen = RecordingPen()
        glyphs[f.getGlyphName(gid)].draw(pen)
        return pen.value

    def path_of(gid):
        points = [pt for _, args in recording(gid) for pt in args if pt is not None]
        left = min(x for x, y in points)
        advance = f['hmtx'][f.getGlyphName(gid)][0]
        # Exclude the connector and ignore any shift of the sidebearing.
        body = tuple((x-left, y) for x,y in points if x < (advance+left)/2)
        exit_path = tuple((x-advance, y) for x,y in points if x >= advance-30)
        return body, exit_path

    for cp in f.getBestCmap():
        ch = chr(cp)
        if not ch.islower():
            assert shape(ch+"b")[0] == shape(ch)[0], (path,ch,"pen lift")
            continue
        if not ch.isascii():
            continue
        forms = [shape(ch+after)[0] for after in 'bcniv']
        assert len(set(forms)) == 5, (path, ch, forms)
        bodies, exits = zip(*map(path_of, forms))
        assert all(bodies) and len(set(bodies)) == 5, (path,ch,'duplicate bodies')
        assert all(exits) and len(set(exits)) == 5, (path,ch,'duplicate exits')
        if ch == 'b':
            # The ascender must change visibly even if the exit is masked.
            tops = [max(pt[1] for _, args in recording(gid) for pt in args if pt) for gid in forms]
            assert max(tops)-min(tops) > .16*max(tops), (path,ch,'similar ascenders',tops)
        assert shape(ch+' b')[0] not in forms, (path,ch,'space')
    assert shape('abc') == [shape('ab')[0],shape('bc')[0],shape('c')[0]]
    assert shape('ab',False)[0] == shape('a')[0]
    print(path, 'OK',flush=True)


if __name__ == '__main__':
    if not sys.argv[1:]:
        sys.exit('Pass one or more exported Cursive OTF paths.')
    for p in sys.argv[1:]:
        check(p)
