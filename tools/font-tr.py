# Bagel Fat One'da ğ Ğ ş Ş İ yok. Fontun kendi parçalarından bu beş harfi üretir (OFL 1.1).
import pathlib
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools import subset
d = pathlib.Path(__file__).resolve().parent.parent / 'site/fonts'
f = TTFont(d / 'bagel-fat-one-latin-400-normal.woff2')
cmap, gs, glyf, hmtx = f.getBestCmap(), f.getGlyphSet(), f['glyf'], f['hmtx']

def contours(ch):
    p = DecomposingRecordingPen(gs); gs[cmap[ord(ch)]].draw(p)
    out = []
    for op in p.value:
        if op[0] == 'moveTo': out.append([])
        out[-1].append(op)
    return out
def bounds(cs):
    b = BoundsPen(None)
    for c in cs:
        for op, a in c: getattr(b, op)(*a)
    return b.bounds
def put(pen, cs, dx=0, dy=0, sx=1, sy=1):
    t = TransformPen(pen, (sx, 0, 0, sy, dx, dy))
    for c in cs:
        for op, a in c: getattr(t, op)(*a)

if __name__ == '__main__':
    # nokta i'den gelir; ç'nin kuyruğu gövdeyle bitişik olduğu için aynı ölçüde yeniden çizilir
    dot = max([[c] for c in contours('i')], key=lambda c: bounds(c)[1])
    def tail(p, cx, y):
        P = lambda *a: [(cx + x, y + v) for x, v in a]
        p.moveTo(*P((-58, 60))); p.lineTo(*P((58, 60))); p.lineTo(*P((58, -30)))
        for c in [((135, -42), (135, -112)), ((135, -203), (5, -203)), ((-98, -203), (-98, -156)), ((-98, -114), (-48, -114)), ((18, -114), (18, -92)), ((18, -72), (-30, -72)), ((-58, -72), (-58, -40))]:
            p.qCurveTo(*P(*c))
        p.closePath()
    def breve(pen, cx, y, w, h, t):  # kalın, yuvarlak uçlu yay
        r = t / 2; L, R = cx - w / 2, cx + w / 2
        pen.moveTo((L, y + h)); pen.qCurveTo((L, y + h + r), (L + r, y + h + r)); pen.qCurveTo((L + t, y + h + r), (L + t, y + h))
        pen.qCurveTo((L + t, y + t), (cx, y + t)); pen.qCurveTo((R - t, y + t), (R - t, y + h))
        pen.qCurveTo((R - t, y + h + r), (R - r, y + h + r)); pen.qCurveTo((R, y + h + r), (R, y + h))
        pen.qCurveTo((R, y), (cx, y)); pen.qCurveTo((L, y), (L, y + h)); pen.closePath()
    def make(name, code, base, extra):
        p = TTGlyphPen(None); put(p, contours(base)); extra(p, bounds(contours(base)))
        glyf[name] = p.glyph(); hmtx[name] = (hmtx[cmap[ord(base)]][0], 0)
        glyf[name].recalcBounds(glyf); hmtx[name] = (hmtx[name][0], glyf[name].xMin)
        for t in f['cmap'].tables: 
            if t.isUnicode(): t.cmap[code] = name
    f.setGlyphOrder(f.getGlyphOrder() + ['sced', 'Sced', 'gbrv', 'Gbrv', 'Idotx'])
    db = bounds(dot)
    mid = lambda b: (b[0] + b[2]) / 2
    make('sced', 0x15F, 's', lambda p, b: tail(p, mid(b), 0))
    make('Sced', 0x15E, 'S', lambda p, b: tail(p, mid(b), 0))
    make('gbrv', 0x11F, 'g', lambda p, b: breve(p, mid(b), b[3] + 45, 330, 75, 105))
    make('Gbrv', 0x11E, 'G', lambda p, b: breve(p, mid(b), b[3] + 40, 350, 75, 105))
    make('Idotx', 0x130, 'I', lambda p, b: put(p, dot, mid(b) - mid(db), b[3] + 40 - db[1]))
    f['maxp'].numGlyphs = len(f.getGlyphOrder())
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = []; o.name_IDs = ['*']
    s = subset.Subsetter(o); s.populate(unicodes=[0x15F, 0x15E, 0x11F, 0x11E, 0x130]); s.subset(f)
    f.flavor = 'woff2'; f.save(d / 'bagel-fat-one-tr.woff2'); print((d / 'bagel-fat-one-tr.woff2').stat().st_size)
