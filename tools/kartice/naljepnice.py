"""Okrugle naljepnice preko broja 12, za domaću tiskaru: python3 -B naljepnice.py IZLAZ
Isti natpisi kao UV krug (plocica.py), ali bez tankog ruba: rez smije pobjeći do 0,5 mm, pa bi rub uz sam kraj bio vidljivo nejednak.
Brooklyn je 1 mm širi nego kod UV-a jer ondje ima mjesta, a naljepnica se lijepi rukom."""
import sys, os, io
from collections import Counter
import cairosvg
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject as N, ArrayObject as Ar, DictionaryObject as Di, FloatObject as Fl, NumberObject as Nu, DecodedStreamObject
import plocica as P
from plocice_sve import RASPORED_UV, IME
P._K['brooklyn'] = (15.95, 20.6); P.POLJE.update({v: (x - d / 2, (P.QR[v][0] + P.QR[v][3] - d) / 2, d, d, d / 2) for v, (x, d) in P._K.items()})
NAPUST, KOR = 2, 26; MM = 72 / 25.4
VISAK = {'BAR': 3, '00': 2, 'VIP': 2, '': 8}      # svaki drugi natpis ima jednu rezervu, jer se krivo zalijepljen broj ne može zamijeniti drugim

# Nijanse prema fotografiji od 30. 12. (snimljeno odozgo): Kafanica i Bure Bar su u stvarnosti crni, ne smeđi kao u dizajnu, a Brooklyn je
# prigušeno smeđ. A = zadana za glavne arke; C kod Kafanice, Bure Bara i Brooklyna je boja iz dizajna.
BOJE = {'q-club': ('#0b0b0d', '#131317', '#1c1c21'), 'kafanica': ('#101012', '#19191c', '#170e09'), 'bure-bar': ('#101012', '#19191c', '#150e08'), 'brooklyn': ('#241817', '#33201c', '#33120d')}
QRX = {'q-club': 61.5, 'kafanica': 58.6, 'bure-bar': 59.3, 'brooklyn': 60.1}   # lijevi rub QR koda; širina = visina
# bez "Broj stola" (Lario, 30. 12.); uz 35 i 31 ostaje mali VIP
def natpis(v, t):
    b, _, n = t.partition(' '); s = P.plocica(v, b, n); return s[s.index('/>', s.index('/>') + 2) + 2:]   # bez podloge i ruba
def naljepnica(v, t, cx, cy, k=0, napust=NAPUST):
    x, y, d, _, r = P.POLJE[v]; return f'<circle cx="{cx:.3f}" cy="{cy:.3f}" r="{r + napust:.3f}" fill="{BOJE[v][k]}"/><g transform="translate({cx - x - r:.3f} {cy - y - r:.3f})">{natpis(v, t)}</g>'
def tekst(t, x, y, vel=3.2, boja='#444'): return P.K.tekst(t, x, y, vel, w=600, boja=boja)

def krug_put(cx, cy, r, H):
    q = .5522847498 * r; Y = lambda y: H - y; f = lambda *a: ' '.join(f'{z * MM:.4f}' for z in a)
    return (f'{f(cx + r, Y(cy))} m {f(cx + r, Y(cy - q), cx + q, Y(cy - r), cx, Y(cy - r))} c {f(cx - q, Y(cy - r), cx - r, Y(cy - q), cx - r, Y(cy))} c '
            f'{f(cx - r, Y(cy + q), cx - q, Y(cy + r), cx, Y(cy + r))} c {f(cx + q, Y(cy + r), cx + r, Y(cy + q), cx + r, Y(cy))} c h S\n')
def pravokutnik_put(x, y, w, h, r, H):
    q = .4477152502 * r; Y = lambda b: H - b; f = lambda *a: ' '.join(f'{z * MM:.4f}' for z in a); X, B = x + w, y + h
    return (f'{f(x + r, Y(y))} m {f(X - r, Y(y))} l {f(X - q, Y(y), X, Y(y + q), X, Y(y + r))} c {f(X, Y(B - r))} l {f(X, Y(B - q), X - q, Y(B), X - r, Y(B))} c '
            f'{f(x + r, Y(B))} l {f(x + q, Y(B), x, Y(B - q), x, Y(B - r))} c {f(x, Y(y + r))} l {f(x, Y(y + q), x + q, Y(y), x + r, Y(y))} c h S\n')
def pdf(stranice, put, W=210, H=297):
    """stranice = [(svg, putanje reza)]; rez je posebna boja CutContour (magenta), s preklopnim tiskom"""
    w = PdfWriter()
    for u, rez in stranice:
        s = f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}mm" height="{H}mm" viewBox="0 0 {W} {H}">{u}</svg>'
        p = w.add_page(PdfReader(io.BytesIO(cairosvg.svg2pdf(bytestring=s.encode()))).pages[0]); R = p['/Resources'].get_object()
        fn = Di({N('/FunctionType'): Nu(2), N('/Domain'): Ar([Nu(0), Nu(1)]), N('/C0'): Ar([Nu(0)] * 4), N('/C1'): Ar([Nu(0), Nu(1), Nu(0), Nu(0)]), N('/N'): Nu(1)})
        for k, a, b in (('/ColorSpace', '/Rez', Ar([N('/Separation'), N('/CutContour'), N('/DeviceCMYK'), w._add_object(fn)])), ('/ExtGState', '/RezGS', Di({N('/OP'): P_T, N('/op'): P_T, N('/OPM'): Nu(1), N('/CA'): Nu(1)}))):
            d = R.setdefault(N(k), Di()).get_object(); d[N(a)] = b
        c = p.get_contents().get_data(); st = DecodedStreamObject(); st.set_data(b'q\n' + c + b'\nQ\nq /RezGS gs /Rez CS 1 SCN 0.5 w\n' + ''.join(rez).encode() + b'Q\n'); p[N('/Contents')] = w._add_object(st.flate_encode())
    w.write(put)
from pypdf.generic import BooleanObject; P_T = BooleanObject(True)

def popis(v):
    l = RASPORED_UV[v]; return l + [t for t in Counter(l) for _ in range(VISAK.get(t, 1))]
def arci(v, L, po=7, reda=10):
    S = []; r = P.POLJE[v][4]
    for a in range(0, len(L), po * reda):
        d = L[a:a + po * reda]; o = [tekst(f'{IME[v]}  {a // (po * reda) + 1}/{-(-len(L) // (po * reda))}   krug {2 * r:.1f} mm   100 %', 14, 12)]; rez = []
        for i, t in enumerate(d):
            cx, cy = 14 + KOR / 2 + i % po * KOR, 17 + KOR / 2 + i // po * KOR; o.append(naljepnica(v, t, cx, cy)); rez.append(krug_put(cx, cy, r, 297))
        S.append((''.join(o), rez))
    return S
NIJANSE = (('A', 0), ('B', 1), ('C', 2))
# namjerno bez broja 12: na njemu se ne bi vidjelo prosijava li stari
PROBNI = {'q-club': ['08', '46B', 'BAR', 'VIP'], 'kafanica': ['08', '20', '35 VIP', 'BAR'], 'bure-bar': ['08', '20', '31 VIP', 'BAR'], 'brooklyn': [''] * 4}
def probni():
    o = [tekst('PROBNI ARAK   100 %   A, B i C = tri nijanse podloge', 14, 12)]; rez = []; y = 16
    for v, T in PROBNI.items():
        o.append(tekst(f'{IME[v]}   krug {2 * P.POLJE[v][4]:.1f} mm', 14, y + 5))
        for i in range(12):
            z, k = NIJANSE[i // 4]; cx, cy = 14 + 15 + i % 6 * 30, y + 8 + 13 + i // 6 * 30; o.append(naljepnica(v, T[i % 4], cx, cy, k)); rez.append(krug_put(cx, cy, P.POLJE[v][4], 297)); o.append(tekst(z, cx - 1, cy + 15.6, 3))
        y += 69
    return [(''.join(o), rez)]
def sablona():
    """Tisak je na nekim karticama pomaknut prema rubu do oko 0,6 mm (nova fotografija), pa se šablona ne oslanja na rub kartice nego na QR kod:
    ležište je 1,4 mm šire, kartica se pomakne dok QR ne stoji na sredini prozora, a naljepnica je tada točno na svom mjestu."""
    S = []; z = 1.4; m = .6
    for v in RASPORED_UV:
        x, y, d, _, r = P.POLJE[v]; X = 50; p = 15; o = []; rez = []; q0, q1 = P.QR[v][:2]; w = q1 - q0
        for n, Y in ((1, 20), (2, 150)):
            o.append(tekst(f'{IME[v]}   {n}. sloj: ' + ('ležište za karticu' if n == 1 else 'rupa za naljepnicu i prozor za QR kod'), X, Y - 4)); rez.append(pravokutnik_put(X, Y, 110, 110, 4, 297)); o.append(tekst('GORE', X + 50, Y + 9))
            if n == 1: rez.append(pravokutnik_put(X + p - z / 2, Y + p - z / 2, 80 + z, 80 + z, 21 + z / 2, 297))
            else:
                rez.append(krug_put(X + p + x + r, Y + p + y + r, r + .15, 297)); rez.append(pravokutnik_put(X + p + QRX[v] - m, Y + p + q0 - m, w + 2 * m, w + 2 * m, .3, 297))
                o.append(tekst('QR kod mora biti točno na sredini prozora', X + 28, Y + 104, 2.8))
        o.append(tekst('Kontrola: ova crta mora biti točno 100 mm', 55, 274)); o.append('<path d="M55 278H155M55 276V280M155 276V280" stroke="#444" stroke-width=".25" fill="none"/>'); S.append((''.join(o), rez))
    return S
if __name__ == '__main__':
    I = sys.argv[1]; os.makedirs(I, exist_ok=True); red = []
    pdf(probni(), f'{I}/1-PROBNI-ARAK.pdf')
    for n, v in enumerate(RASPORED_UV, 2): L = popis(v); pdf(arci(v, L), f'{I}/{n}-{v}-{len(L)}-naljepnica.pdf'); red.append((v, len(RASPORED_UV[v]), len(L)))
    pdf(sablona(), f'{I}/6-SABLONA-za-lijepljenje.pdf'); print(red)
    ukupno = sum(r[2] for r in red); mj = ''.join(f'  {IME[v]:9} krug {P.POLJE[v][2]:.1f} mm   {b} kom ({a} za kartice + {b - a} rezerva)\n' for v, a, b in red)
    open(f'{I}/OPIS-ZA-TISKARU.txt', 'w').write(f"""NALJEPNICE ZA NFC KARTICE - OPIS ZA TISKARU (verzija 4)

Što je: male okrugle naljepnice koje na gotovim tamnim karticama prekrivaju stari broj.
Lijepe se rukom, na glatku mat plastiku.

KOLIČINA I VELIČINA
{mj}  Ukupno {ukupno} kom. Svaki lokal ima svoj promjer, zato molimo digitalno rezanje po liniji (ploter).

MATERIJAL
- Samoljepljiva folija, trajno ljepilo, što tanja.
- Potpuno neprozirna (block-out, sivo ili crno ljepilo). Ispod je svijetli broj na tamnoj kartici i ne smije se vidjeti ni pod jakim svjetlom.
- Ako imate crnu foliju ili foliju s tamnom jezgrom, najradije nju, da se na rubu kruga ne vidi bijela crta.
- BEZ metala i metaliziranih slojeva: u kartici je NFC čip.
- Mat zaštitni laminat, bez sjaja. Naljepnice će stajati na stolovima u noćnim lokalima:
  moraju podnijeti vlagu, piće, alkohol i svakodnevno brisanje.

DATOTEKE (vektorski PDF, A4, tisak na 100 %, bez prilagodbe stranici)
- Linija reza je posebna boja CutContour (magenta) i NE tiska se. Rezati naljepnicu, ne i podložni papir.
- Napust je {NAPUST} mm oko svakog kruga. Slova su krivulje.
- Boje su RGB. Molimo pretvorbu u CMYK kod vas. Podloga treba biti tamna i jednolična.
- Naljepnice možete presložiti na svoj format, ali veličina mora ostati ista.
- Točnost reza: najbolje do 0,3 mm.

REDOSLIJED
1. Prvo samo 1-PROBNI-ARAK.pdf (48 naljepnica). Na njemu su tri nijanse podloge, A, B i C.
2. Probamo ih na pravim karticama i javimo nijansu i je li veličina dobra.
3. Tek tada datoteke 2 do 5. One su sada u nijansi A.

ŠABLONA (6-SABLONA-za-lijepljenje.pdf), ako je možete izrezati
- Za svaki lokal dva sloja, 110 x 110 mm, plastika oko 1 mm.
- Prvi sloj ne smije biti deblji od kartice. Slojevi se zalijepe jedan na drugi tako da se vanjski rubovi poklope.
- Kartica u ležištu namjerno ima malo mjesta. Pomakne se dok QR kod ne stoji na sredini prozora, pa se tek onda lijepi.
""")
