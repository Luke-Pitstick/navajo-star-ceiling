"""Build the self-hosted UI font files in src/ui/fonts from the installed @fontsource packages.

Why this exists: Google/Fontsource subsetting puts the combining acute accent (U+0301) only in the
Cyrillic subset. Diné Bizaad needs it for high-tone nasal vowels (a, e, i, o with ogonek AND acute,
which have no precomposed code points). If the accent comes from a different font file than the
vowel, the browser cannot use the font's mark anchors and the accent lands in the wrong place.

The Gentium Book Plus latin-ext subset contains the `acutecomb` glyph but no cmap entry for it, and the
web subsets carry no mark-attachment anchors and no ccmp feature. So this script:
  1. maps U+0301 -> acutecomb in the latin-ext files, and
  2. adds precomposed glyphs for the ogonek vowels with acute (a e i o, lower and upper case), built as
     composites that copy the accent offset Gentium itself uses for a-acute, e-acute, i-acute, o-acute
     (i-ogonek-acute uses the dotless i, as i-acute does), plus a ccmp ligature that swaps
     "vowel-with-ogonek + U+0301" for the precomposed glyph.
Playpen Sans (the hand-lettered display face) already maps U+0301 in its latin-ext subset and ships
ccmp/mark/mkmk features, so its two subsets are copied unchanged; fonts.css only moves U+0301 into the
latin-ext face's unicode-range so the accent and the ogonek vowel come from the same file.

Run (needs fonttools + brotli):  python3 src/ui/dev/build-fonts.py
"""
import shutil
from pathlib import Path

from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphComponent

# (ogonek vowel code point, reference acute vowel code point in the latin subset)
OGONEK_ACUTE = [
    (0x0105, 0x00E1), (0x0119, 0x00E9), (0x012F, 0x00ED), (0x01EB, 0x00F3),
    (0x0104, 0x00C1), (0x0118, 0x00C9), (0x012E, 0x00CD), (0x01EA, 0x00D3),
]


def component(name, x, y):
    c = GlyphComponent()
    c.glyphName, c.x, c.y, c.flags = name, x, y, 0
    return c


def add_ogonek_acute(ext, latin):
    ecmap, lcmap = ext.getBestCmap(), latin.getBestCmap()
    glyf, hmtx = ext['glyf'], ext['hmtx']
    order = list(ext.getGlyphOrder())
    rules = []
    for ogonek_cp, acute_cp in OGONEK_ACUTE:
        base = ecmap[ogonek_cp]
        ref = latin['glyf'][lcmap[acute_cp]]
        ref_base, ref_accent = ref.components[0].glyphName, ref.components[1]
        bglyph = glyf[base]
        if bglyph.isComposite():
            parts = [(c.glyphName, c.x, c.y) for c in bglyph.components]
        else:
            parts = [(base, 0, 0)]
        # i-acute is built on the dotless i; do the same under the ogonek.
        parts = [((ref_base if n == 'i' else n), x, y) for n, x, y in parts]
        new = f'{base}_acutecomb'
        g = Glyph()
        g.numberOfContours = -1
        g.components = [component(n, x, y) for n, x, y in parts]
        g.components.append(component(ref_accent.glyphName, ref_accent.x, ref_accent.y))
        glyf[new] = g
        hmtx[new] = hmtx[base]
        order.append(new)
        rules.append(f'    sub {base} acutecomb by {new};')
    ext.setGlyphOrder(order)
    glyf.glyphOrder = order
    gdef = ext['GDEF'].table.GlyphClassDef
    for rule in rules:
        gdef.classDefs[rule.split(' by ')[1].rstrip(';')] = 1
    fea = 'languagesystem DFLT dflt;\nlanguagesystem latn dflt;\nfeature ccmp {\n' + '\n'.join(rules) + '\n} ccmp;\n'
    addOpenTypeFeaturesFromString(ext, fea, tables=['GSUB'])

ROOT = Path(__file__).resolve().parents[3]
NM = ROOT / 'node_modules'
OUT = ROOT / 'src' / 'ui' / 'fonts'
GENTIUM = NM / '@fontsource' / 'gentium-book-plus' / 'files'
PLAYPEN = NM / '@fontsource-variable' / 'playpen-sans' / 'files'

OUT.mkdir(parents=True, exist_ok=True)

for style in ('400-normal', '400-italic', '700-normal'):
    shutil.copy(GENTIUM / f'gentium-book-plus-latin-{style}.woff2', OUT / f'gentium-latin-{style}.woff2')
    font = TTFont(GENTIUM / f'gentium-book-plus-latin-ext-{style}.woff2')
    latin = TTFont(GENTIUM / f'gentium-book-plus-latin-{style}.woff2')
    assert 'acutecomb' in font.getGlyphOrder(), 'acutecomb glyph missing'
    for table in font['cmap'].tables:
        if table.isUnicode():
            table.cmap[0x0301] = 'acutecomb'
    add_ogonek_acute(font, latin)
    font.flavor = 'woff2'
    font.save(OUT / f'gentium-latin-ext-{style}.woff2')

for subset in ('latin', 'latin-ext'):
    shutil.copy(PLAYPEN / f'playpen-sans-{subset}-wght-normal.woff2', OUT / f'playpen-{subset}-wght.woff2')

print('fonts written to', OUT)
