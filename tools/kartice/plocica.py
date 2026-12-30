"""UV pločica preko broja 12 na gotovoj seriji: samo mali dio u donjem lijevom kutu, ostatak kartice se ne tiska.
Mjere u mm od gornjeg lijevog kuta kartice, izmjerene na fotografiji gotovih kartica (30. 12.)."""
import cairosvg, io, sys, os
from pypdf import PdfWriter, PdfReader
import kartice as K
# Pločica je umanjena kartica: kvadrat s istim omjerom kuta (21 mm na 80 mm; na fotografijama je kut kartice pravi luk od oko 21 mm).
# Pokriva stari broj i natpis i uz pomak od 0,7 mm, a ne dira zlatnu liniju ni rub kartice. x, y, stranica:
POLJE = {v: (x, y, a, a, a * K.R / K.S) for v, (x, y, a) in {'q-club': (5.8, 57.4, 16.8), 'kafanica': (9.1, 54.1, 18.2), 'bure-bar': (8.9, 54.6, 17.4), 'brooklyn': (6.7, 57.7, 17)}.items()}
BOJA = {'q-club': '#101014', 'kafanica': '#140d08', 'bure-bar': '#120c07', 'brooklyn': '#2a1310'}

def plocica(v, broj, natpis='Broj stola', rub=True, boja=None):
    x, y, w, h, r = POLJE[v]; c = K.LOK[v]; f = boja or BOJA[v]; m = x + w / 2; d = .15
    o = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}"/>'
    if rub: o += f'<rect x="{x + .75}" y="{y + .75}" width="{w - 1.5}" height="{h - 1.5}" rx="{r - .75}" fill="none" stroke="{c["akc"]}" stroke-width=".28"/>'
    kur = v in ('kafanica', 'brooklyn'); F = dict(ime='PlayfairDisplay-Italic' if kur else 'Manrope')
    def sred(t, yy, vel, sir=None, **k):
        q = {a: k[a] for a in ('ime', 'w', 'razmak') if a in k}; a, b = K.tinta(t, vel, **q)
        if sir and b - a > sir: vel *= sir / (b - a); a, b = K.tinta(t, vel, **q)
        return K.tekst(t, m - (a + b) / 2, yy, vel, **k)
    if v == 'brooklyn':
        k = .33; o += f'<g transform="translate({m} {y + h / 2 + 2.6}) scale({k + .02})">{K.most(-17.5, 0, 35, c["akc"]).replace(".17", ".3").replace(".32", ".6").replace(".55", ".9")}</g>'
    elif broj in ('BAR', 'VIP'): o += sred(broj, y + h / 2 + 1.75, 5, 12.6, w=700, boja=c['akc'], razmak=.6, **F)
    else:
        o += sred(broj, y + h * .62, h * .565, h * .67, w=800, boja=c['sv'], **F)
        o += sred(natpis, y + h * .815, 2.7 if natpis == 'VIP' else 2.05, 12.6, w=700, boja=c['akc'], razmak=.45 if natpis == 'VIP' else .12)
    return o

def bijelo(v):
    x, y, w, h, r = POLJE[v]; e = .15
    return f'<rect x="{x + e}" y="{y + e}" width="{w - 2 * e}" height="{h - 2 * e}" rx="{r - e}" fill="#000"/>'

svg = lambda u: f'<svg xmlns="http://www.w3.org/2000/svg" width="80mm" height="80mm" viewBox="0 0 80 80">{u}</svg>'
PROBA = [('q-club', 'BHT080', 'VIP', ''), ('kafanica', 'BHT130', '35', 'VIP'), ('bure-bar', 'BHT180', '31', 'VIP'), ('brooklyn', 'BHT220', '', '')]
def pdf(L, put):
    w = PdfWriter()
    for s in L: w.add_page(PdfReader(io.BytesIO(cairosvg.svg2pdf(bytestring=svg(s).encode()))).pages[0])
    w.write(put)
if __name__ == '__main__':
    I = sys.argv[1]; os.makedirs(I, exist_ok=True)
    pdf([plocica(v, b, n) for v, _, b, n in PROBA], f'{I}/1-print-layer.pdf')
    pdf([bijelo(v) for v, *_ in PROBA], f'{I}/2-white-underbase.pdf')
