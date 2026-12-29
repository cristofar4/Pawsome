"""Cuts Mona Sans (SIL OFL 1.1, Copyright 2022 The Mona Sans Project Authors) down to the one file this site needs.
The cut version carries another name inside, as the licence asks.
usage: python3 tools/fonts.py path/to/mona-sans-latin-standard-normal.woff2"""
import sys, io
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
src, out = sys.argv[1], 'public/fonts/sans.woff2'
U = [*range(0x20, 0x7F), 0xA0, 0xA3, 0xA9, 0xB0, 0xB1, 0xB7, 0xD7, *range(0xC0, 0x100), 0x20A6, 0x20AC, 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x2190, 0x2192, 0x2191, 0x2193, 0x2197, 0x2212, 0xBC, 0xBD, 0xBE]
b = io.BytesIO(); g = instancer.instantiateVariableFont(TTFont(src), {'wdth': (75, 100, 100), 'wght': (400, 400, 900)}); g.flavor = None; g.save(b); b.seek(0); f = TTFont(b)
o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'mark', 'mkmk', 'ccmp', 'tnum', 'liga', 'case', 'frac', 'calt']; o.notdef_outline = True; o.name_IDs = ['*']
s = subset.Subsetter(o); s.populate(unicodes=U); s.subset(f)
for r in list(f['name'].names):
    if r.nameID in (1, 3, 4, 6, 16, 25): f['name'].setName({6: 'PawsomeSans', 25: 'PawsomeSans'}.get(r.nameID, 'Pawsome Sans'), r.nameID, r.platformID, r.platEncID, r.langID)
f.flavor = 'woff2'; f.save(out); print(out, {a.axisTag: (a.minValue, a.defaultValue, a.maxValue) for a in f['fvar'].axes}, 'cap', f['OS/2'].sCapHeight, 'x', f['OS/2'].sxHeight, 'upm', f['head'].unitsPerEm, 'asc', f['hhea'].ascent, f['hhea'].descent)
