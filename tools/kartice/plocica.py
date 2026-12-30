"""UV pločica preko broja 12 na gotovoj seriji: samo mali dio u donjem lijevom kutu, ostatak kartice se ne tiska.
Mjere u mm od gornjeg lijevog kuta kartice, izmjerene na fotografiji gotovih kartica (30. 12.)."""
import cairosvg, io, sys, os
from pypdf import PdfWriter, PdfReader
import kartice as K
# Sadržaj je u istoj ravnini s QR blokom kartice (Lario, 30. 12.): broj počinje i završava točno gdje i QR kod, a "Broj stola" je na istoj
# crti kao "Skeniraj". Pločica ima jednak višak iznad QR koda i ispod natpisa. Sama pločica ne može završiti točno na vrhu QR koda jer
# stara 12 počinje do 1 mm iznad njega. Pločica je umanjena kartica, s istim omjerom kuta (21 mm na 80 mm).
# Mjere s obje fotografije gotovih kartica (razlika među njima do 0,1 mm): vrh i dno QR koda, crta natpisa "Skeniraj", dno slova j.
QR = {'q-club': (59.6, 69.0, 72.75, 73.3), 'kafanica': (57.22, 66.63, 70.4, 70.9), 'bure-bar': (57.25, 66.65, 70.45, 70.95), 'brooklyn': (60.08, 69.63, 73.4, 73.9)}
STR = 17   # stranica pločice; veća ne stane između starog natpisa i zlatne linije na Bure Baru (ondje je samo 1,1 mm)
LIJEVO = {'q-club': 6.3, 'kafanica': 10.05, 'bure-bar': 10.15, 'brooklyn': 7.65}   # lijevi rub pločice
def _polje(v):
    return LIJEVO[v], (QR[v][0] + QR[v][3] - STR) / 2, STR, STR, STR * K.R / K.S
KVADRAT = {v: _polje(v) for v in QR}
# Druga verzija (Lario, 30. 12.: "možemo napraviti i krugove"): krug sa središtem na sredini QR bloka. Broj je niži od QR koda jer u krug ne stane cijele visine.
# lokal: (središte x, promjer), izračunato tako da je razmak do starog tiska i do zlatne linije jednak.
_K = {'q-club': (14.15, 19.4), 'kafanica': (18.45, 20.0), 'bure-bar': (17.65, 18.8), 'brooklyn': (15.95, 19.6)}
KRUG = {v: (x - d / 2, (QR[v][0] + QR[v][3] - d) / 2, d, d, d / 2) for v, (x, d) in _K.items()}
POLJE = dict(KVADRAT)
def oblik(ime): POLJE.update({'square': KVADRAT, 'circle': KRUG}[ime])
BOJA = {'q-club': '#101014', 'kafanica': '#140d08', 'bure-bar': '#120c07', 'brooklyn': '#2a1310'}

def visok(t, m, y0, y1, sir, ime, w, boja):
    """broj čija je nula točno od y0 do y1 (kao QR kod); ako je preširok, znakovi se malo približe pa stisnu"""
    f, upem = K.font(ime, w); b = K.hb.Buffer(); b.add_str('0'); b.guess_segment_properties(); K.hb.shape(f, b, {'lnum': True}); e = f.get_glyph_extents(b.glyph_infos[0].codepoint)
    g, d = e.y_bearing / upem, (e.y_bearing + e.height) / upem; vel = (y1 - y0) / (g - d); yb = y1 + d * vel; rz = -.35
    a, z = K.tinta(t, vel, ime, w, rz); k = min(1, sir / (z - a))
    if k < .75: n = k / .75; yb = (y0 + y1) / 2 + (yb - (y0 + y1) / 2) * n; vel *= n; rz *= n; a, z = K.tinta(t, vel, ime, w, rz); k = .75   # 46B: niži, ali na istoj sredini
    return f'<g transform="translate({m:.3f} 0) scale({k:.4f} 1)">' + K.tekst(t, -(a + z) / 2, yb, vel, ime=ime, w=w, boja=boja, razmak=rz) + '</g>'

def plocica(v, broj, natpis='Broj stola', rub=True, boja=None):
    x, y, w, h, r = POLJE[v]; c = K.LOK[v]; f = boja or BOJA[v]; m = x + w / 2; d = .15
    o = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}"/>'
    ox, s = x + .55, w - 1.1; q0, q1, cr, _ = QR[v]
    if rub: o += f'<rect x="{ox}" y="{y + .55}" width="{s}" height="{s}" rx="{r - .55}" fill="none" stroke="{c["akc"]}" stroke-width=".25"/>'
    kur = v in ('kafanica', 'brooklyn'); F = dict(ime='PlayfairDisplay-Italic' if kur else 'Manrope')
    def sred(t, yy, vel, sir=None, **k):
        q = {a: k[a] for a in ('ime', 'w', 'razmak') if a in k}; a, b = K.tinta(t, vel, **q)
        if sir and b - a > sir: vel *= sir / (b - a); a, b = K.tinta(t, vel, **q)
        return K.tekst(t, m - (a + b) / 2, yy, vel, **k)
    if v == 'brooklyn':   # most je na sredini pločice, dakle i na sredini QR bloka
        o += f'<g transform="translate({m} {y + h / 2 + 1.8}) scale({.4 if r == w / 2 else .36})">{K.most(-17.5, 0, 35, c["akc"]).replace(".17", ".32").replace(".32", ".64").replace(".55", ".95")}</g>'
    elif broj in ('BAR', 'VIP'): o += sred(broj, y + h / 2 + 1.75, 5, 11.4, w=700, boja=c['akc'], razmak=.6, **F)
    else:
        if r == w / 2: q0, q1 = (q0 + q1) / 2 - 3.8, (q0 + q1) / 2 + 3.8
        o += visok(broj, m, q0, q1, 10.2 if r == w / 2 else 12.2, w=800, boja=c['sv'], **F)
        o += sred(natpis, cr, 2.7 if natpis == 'VIP' else 2.15, 9.8 if r == w / 2 else 11, w=700, boja=c['akc'], razmak=.45 if natpis == 'VIP' else .12)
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
