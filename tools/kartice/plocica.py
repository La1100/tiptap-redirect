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
POLJE = dict(KRUG)
def oblik(ime): POLJE.update({'square': KVADRAT, 'circle': KRUG}[ime])
# v4 (Lario, 30. 12.: "treba nam apple design"): samo krug, jedan tanak rub, puno zraka, ista visina brojeva na svim karticama.
# Podloga je boja kartice na tom mjestu (iz našeg dizajna), malo tamnija, da krug izgleda kao udubljenje, a ne kao naljepnica.
TAMNIJE = .86
def _podloga(v):
    x, d = _K[v]; a, b, c = [[int(q[i:i + 2], 16) for i in (1, 3, 5)] for q in K.LOK[v]['poz']]; cx, cy = (40, 26) if v in ('q-club', 'brooklyn') else (40, 34)
    t = min(1, (((x - cx) ** 2 + ((QR[v][0] + QR[v][3]) / 2 - cy) ** 2) ** .5) / 58); p, q, u = (a, b, t / .6) if t <= .6 else (b, c, (t - .6) / .4)
    return '#%02x%02x%02x' % tuple(round((m + (n - m) * u) * TAMNIJE) for m, n in zip(p, q))
BOJA = {v: _podloga(v) for v in QR}
RUB = dict(uvuk=.15, deb=.2, jak=.6)   # rub je na samom kraju kruga i prigušen, da se ne tuče sa zlatnom linijom kartice; razmak ruba od kraja kruga, debljina i jačina; tanje od 0,2 mm UV tisak možda ne otisne čisto
VIS = 6.9      # visina nule u mm
SIR = 11.6     # najveća širina broja; 46B se zato samo smanji, bez stiskanja

def mijesaj(a, b, k):
    return '#%02x%02x%02x' % tuple(round(int(a[i:i + 2], 16) * k + int(b[i:i + 2], 16) * (1 - k)) for i in (1, 3, 5))

def visok(t, m, ys, ime, w, boja, VIS=VIS, SIR=SIR):
    """broj visok VIS, sredina nule točno na ys; preširok broj se smanji oko iste sredine"""
    f, upem = K.font(ime, w); b = K.hb.Buffer(); b.add_str('0'); b.guess_segment_properties(); K.hb.shape(f, b, {'lnum': True}); e = f.get_glyph_extents(b.glyph_infos[0].codepoint)
    g, d = e.y_bearing / upem, (e.y_bearing + e.height) / upem; vel = VIS / (g - d)
    a, z = K.tinta(t, vel, ime, w, -.03 * vel); vel *= min(1, SIR / (z - a)); a, z = K.tinta(t, vel, ime, w, -.03 * vel)
    return K.tekst(t, m - (a + z) / 2, ys + (g + d) / 2 * vel, vel, ime=ime, w=w, boja=boja, razmak=-.03 * vel)

def plocica(v, broj, natpis='Broj stola'):
    x, y, d, _, r = POLJE[v]; c = K.LOK[v]; f = BOJA[v]; m, n = x + r, y + r; u, q = RUB['uvuk'], RUB['deb']
    o = f'<circle cx="{m}" cy="{n}" r="{r}" fill="{f}"/><circle cx="{m}" cy="{n}" r="{r - u - q / 2}" fill="none" stroke="{mijesaj(c["akc"], f, RUB["jak"])}" stroke-width="{q}"/>'
    q0, q1, cr, _ = QR[v]; kur = v in ('kafanica', 'brooklyn'); ime = 'PlayfairDisplay-Italic' if kur else 'Manrope'
    def sred(t, yy, vel, **k):
        a, b = K.tinta(t, vel, **{z: k[z] for z in ('ime', 'w', 'razmak') if z in k}); return K.tekst(t, m - (a + b) / 2, yy, vel, **k)
    if v == 'brooklyn':   # most je na sredini kruga, dakle i na sredini QR bloka
        o += f'<g transform="translate({m} {n + 1.65}) scale(.37)">{K.most(-17.5, 0, 35, c["akc"]).replace(".17", ".32").replace(".32", ".64").replace(".55", ".95")}</g>'
    elif broj in ('BAR', 'VIP'): o += sred(broj, n + 1.6, 4.6, w=700, boja=c['akc'], razmak=.7, ime=ime)
    elif natpis == 'VIP':   # stol 31 i 35: broj i VIP kao jedna cjelina u sredini kruga, VIP razmaknut na širinu broja (Lario: "clean look")
        vis, cap, raz = 7, 2.4, 2; g = n - (vis + raz + cap) / 2; vel = cap / .72; o += visok(broj, m, g + vis / 2, ime, 700, c['sv'], vis, 13.4)
        a, b = K.tinta(broj, vis / .72, ime, 700, -.03 * vis / .72); sir = min(b - a, 8.4); a, b = K.tinta('VIP', vel, 'Manrope', 700, 0)
        o += sred('VIP', g + vis + raz + cap, vel, w=700, boja=c['akc'], razmak=(sir - b + a) / 2, ime='Manrope')
    elif not natpis: o += visok(broj, m, n, ime, 700, c['sv'], 7.8, 13.4)   # samo broj: veći i točno u sredini kruga
    else:
        o += visok(broj, m, (q0 + q1) / 2, ime, 700, c['sv'])
        o += sred(natpis, cr, 2.15, w=700, boja=c['akc'], razmak=.4 if natpis == 'VIP' else .12)
    return o

def bijelo(v):
    x, y, w, h, r = POLJE[v]; e = .12   # bijela podloga ide i ispod ruba, ali ne viri
   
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
