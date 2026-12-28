"""Pravi logo Bure Bara (Lariova slika, 28. 12.) umjesto starog crteža iz demo/: cjenik, uvodna animacija, kible,
uprava, hostesa, rezervacije, pregled i izvještaj grupe te sličica kartice u pregledniku."""
import os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SVG = open(os.path.join(HERE, 'live', 'bure-logo.svgpart'), encoding='utf-8').read().strip()
VB, STARI_VB = '40 0 140 160', '0 0 220 160'          # logo je uspravan, pa se maknu prazne strane
Q, LT, GT = r'''(?:\\"|"|')''', '(?:<|%3C)', '(?:>|%3E)'
STARI = re.compile(rf'{LT}g fill={Q}none{Q} stroke={Q}currentColor{Q}[^<>%]*{GT}(?:{LT}g class={Q}l1{Q}{GT})?{LT}path d={Q}M44 8 C26 8.*?H151{Q}/{GT}(?:{LT}/g{GT}){{1,2}}(?:{LT}text [^<>]*>B·A·R</text>)?', re.S)
CSS = '''<style>
.brand .logo{width:46px}
.foot svg{width:52px}
#intro .welcome{top:8vh}
#intro .welcome svg{width:min(28vw,17vh,150px)}
</style>
</head>'''


def zamijeni(s, rel, svg=True):
    if 'M44 8 C26 8' not in s:
        return s, 0
    n = s.count('M44 8 C26 8')

    def nov(m):
        t = m[0]
        if '%3C' in t[:4]:
            return SVG.replace('"', "'").replace('<', '%3C').replace('>', '%3E').replace('#', '%23')
        # unutar JSON niza ili JS niza u jednostrukim navodnicima
        if '\\"' in t[:20]:
            return SVG.replace('"', '\\"')
        # omotač .l1/.l2 u predlošku zatvara se jednom zagradom više nego što je otvoreno
        extra = t.count('</g>') - t.count('<g ')
        return SVG + '</g>' * max(0, extra)
    s, k = STARI.subn(nov, s)
    if k != n or 'M44 8 C26 8' in s:
        sys.exit(f'GREŠKA: logo Bure Bara u {rel}: {k} od {n}')
    if svg:
        s = s.replace(f"viewBox='{STARI_VB}'%3E%3Crect width='220' height='160' rx='30'", "viewBox='20 -10 180 180'%3E%3Crect x='20' y='-10' width='180' height='180' rx='36'")
        s = s.replace(f'viewBox="{STARI_VB}"', f'viewBox="{VB}"').replace(f'"vb": "{STARI_VB}"', f'"vb": "{VB}"').replace(f'"vb":"{STARI_VB}"', f'"vb":"{VB}"')
    return s, k


def run(out):
    uk = 0
    for koji in ('bure-bar', 'grupa'):
        for d, _, ff in os.walk(os.path.join(out, koji)):
            for f in ff:
                if not f.endswith('.html'):
                    continue
                p = os.path.join(d, f); s = open(p, encoding='utf-8').read(); rel = os.path.relpath(p, out)
                s, k = zamijeni(s, rel, koji == 'bure-bar')
                if k and rel == os.path.join('bure-bar', 'index.html'):
                    s = s.replace('</head>', CSS, 1)
                if k:
                    open(p, 'w', encoding='utf-8').write(s); uk += k
    print('logo Bure Bara:', uk, 'mjesta')
