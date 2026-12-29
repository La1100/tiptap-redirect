"""BHT kartice za tisak: jedna stranica PDF-a = jedna kartica (sve u krivuljama).
python3 kartice.py IZLAZ   -> <lokal>.pdf, linija-reza.pdf, popis-linkova.xlsx
Mjere u mm. Gotova kartica 80 x 80, radijus 21, napust (bleed) 3 mm sa svake strane."""
import re, sys, os, io
import uharfbuzz as hb, segno, cairosvg
from pypdf import PdfWriter, PdfReader
from pypdf.generic import RectangleObject
D = os.path.dirname(os.path.abspath(__file__))
LX = 9.2                    # lijevi rub svih natpisa na Q Clubu i Brooklynu
S, R, B, RUB = 80, 21, 3, 8   # RUB = bijeli rub ispod kartice s oznakom

_f = {}
def font(ime, w):
    if (ime, w) not in _f:
        face = hb.Face(hb.Blob.from_file_path(f'{D}/fontovi/{ime}.gf.ttf')); f = hb.Font(face)
        f.set_variations({'wght': w}); _f[ime, w] = (f, face.upem)
    return _f[ime, w]

def tekst(t, x, y, vel, ime='Manrope', w=700, boja='#fff', sidro='l', razmak=0, sirina=None, op=1):
    """tekst kao krivulje; razmak = razmak slova u mm, sirina = najveća (za 'fit') širina u mm"""
    f, upem = font(ime, w); b = hb.Buffer(); b.add_str(t); b.guess_segment_properties()
    hb.shape(f, b, {'lnum': True, 'kern': True}); k = vel / upem; pen = 0; d = []
    if any(i.codepoint == 0 for i in b.glyph_infos): raise SystemExit(f'font {ime} nema znak u "{t}"')
    p = hb.DrawFuncs(); P = []
    p.set_move_to_func(lambda X, Y, c: c.append(('M', X, Y))); p.set_line_to_func(lambda X, Y, c: c.append(('L', X, Y)))
    p.set_quadratic_to_func(lambda a, e, X, Y, c: c.append(('Q', a, e, X, Y)))
    p.set_cubic_to_func(lambda a, e, g, h, X, Y, c: c.append(('C', a, e, g, h, X, Y))); p.set_close_path_func(lambda c: c.append(('Z',)))
    for n, (i, q) in enumerate(zip(b.glyph_infos, b.glyph_positions)):
        P = []; f.draw_glyph(i.codepoint, p, P)
        for c in P:
            d.append(c[0] + ' '.join(f'{(v + (pen + q.x_offset if j % 2 == 0 else 0)) * k * (1 if j % 2 == 0 else -1):.3f}' for j, v in enumerate(c[1:])))
        pen += q.x_advance + (razmak / k if n < len(b.glyph_infos) - 1 else 0)
    L = pen * k; m = min(1, sirina / L) if sirina else 1; L *= m
    x -= {'l': 0, 'c': L / 2, 'r': L}[sidro]
    return f'<path transform="translate({x:.3f} {y:.3f}) scale({m:.4f})" d="{"".join(d)}" fill="{boja}" fill-opacity="{op}"/>'

def logo(v, x, y, w=None, h=None, boja='#fff', sidro='l'):
    s = open(f'{D}/logo-{v}.svg').read(); vb = [float(a) for a in re.search(r'viewBox="([^"]+)"', s)[1].split()]
    k = w / vb[2] if w else h / vb[3]; x -= {'l': 0, 'c': vb[2] * k / 2}[sidro]
    u = re.sub(r'^<svg[^>]*>|</svg>$', '', s).replace('currentColor', boja)
    return f'<g transform="translate({x:.3f} {y:.3f}) scale({k:.5f}) translate({-vb[0]} {-vb[1]})">{u}</g>'

def qr(url, desno, dolje, boja, t=11.6):
    """kod u boji kartice na tamnoj podlozi, kao na Larijevoj slici (malo veći radi čitanja)"""
    M = [list(r) for r in segno.make(url, error='m', micro=False, boost_error=False).matrix]; n = len(M); m = t / n
    x, y = desno - t, dolje - t; e = .012   # mrvica preklopa da se ne vide spojevi redova
    d = ''.join(f'M{x + a * m:.3f} {y + r * m - e:.3f}h{z * m:.3f}v{m + 2 * e:.3f}h{-z * m:.3f}z' for r in range(n) for a, z in nizovi(M[r]))
    return f'<path d="{d}" fill="{boja}"/>', x, t

def most(x, y, w, boja):
    """osječki pješački most iz profila: viseći most jednog raspona, dva pilona, kose vješaljke (structurae.net, Osijek Footbridge).
    x = lijevi rub, y = razina vode; visina je malo naglašena da crtež bude čitljiv."""
    a, b, vrh = x + w * .13, x + w * .87, y - 10.6; sr, pol = x + w / 2, (b - a) / 2
    hod = lambda q: y - 2.3 - .75 * (1 - ((q - sr) / (w / 2)) ** 2)            # hodnik, blago izbočen
    uze = lambda q: hod(sr) - .75 + (vrh - hod(sr) + .75) * ((q - sr) / pol) ** 2   # nosivo uže
    linija = lambda f, p, k, n=40: 'M' + 'L'.join(f'{p + (k - p) * i / n:.3f} {f(p + (k - p) * i / n):.3f}' for i in range(n + 1))
    N = 17; k = (b - a) / N
    vj = ''.join(f'M{a + i * k:.3f} {hod(a + i * k):.3f}L{a + (i + .5) * k:.3f} {uze(a + (i + .5) * k):.3f}L{a + (i + 1) * k:.3f} {hod(a + (i + 1) * k):.3f}' for i in range(N))
    pil = ''.join(f'M{q - .5} {y - .5}L{q - .24} {vrh}H{q + .24}L{q + .5} {y - .5}Z' for q in (a, b))
    voda = lambda yy, p, k: f'M{p} {yy}' + ''.join(f'q.75 -.55 1.5 0t1.5 0' for _ in range(int((k - p) / 3)))
    return (f'<g fill="none" stroke="{boja}" stroke-linecap="round" stroke-linejoin="round"><path d="{vj}" stroke-width=".17" stroke-opacity=".85"/>'
            f'<path d="{linija(uze, a, b)}M{a} {vrh}L{x} {hod(x):.3f}M{b} {vrh}L{x + w} {hod(x + w):.3f}" stroke-width=".32"/><path d="{linija(hod, x - .6, x + w + .6)}" stroke-width=".55"/>'
            f'<path d="{voda(y + .9, x + 1.5, x + w - 1)}{voda(y + 2.2, x + 7, x + w - 6)}" stroke-width=".26" stroke-opacity=".6"/></g><path d="{pil}" fill="{boja}"/>')

def tinta(t, vel, ime='Manrope', w=700, razmak=0):
    """vidljivi lijevi i desni rub teksta u mm (bez praznog ruba koji font ostavlja oko slova)"""
    f, upem = font(ime, w); b = hb.Buffer(); b.add_str(t); b.guess_segment_properties(); hb.shape(f, b, {'lnum': True, 'kern': True}); k = vel / upem; pen = 0; L, D_ = [], []
    for i, q in zip(b.glyph_infos, b.glyph_positions):
        e = f.get_glyph_extents(i.codepoint)
        if e and e.width: L.append((pen + q.x_offset + e.x_bearing) * k); D_.append(L[-1] + e.width * k)
        pen += q.x_advance + razmak / k
    return min(L), max(D_)

def lijevo(t, x, y, vel, sirina=None, **o):
    """tekst čiji je VIDLJIVI lijevi rub točno na x. Uz sirina: vidljiva širina je točno tolika
    (najprije razmakom između znakova, a tek ako je i dalje preširok, manjim slovima)"""
    m = {k: o[k] for k in ('ime', 'w') if k in o}; rz = o.pop('razmak', 0)
    if sirina and len(t) > 1:
        a, b = tinta(t, vel, **m); rz = (sirina - (b - a)) / (len(t) - 1)
        if rz < -.35:
            vel *= sirina / (b - a - .35 * (len(t) - 1)); a, b = tinta(t, vel, **m); rz = (sirina - (b - a)) / (len(t) - 1)
    return tekst(t, x - tinta(t, vel, razmak=rz, **m)[0], y, vel, razmak=rz, **o)

def nizovi(r):
    o = []; a = None
    for i, v in enumerate(list(r) + [0]):
        if v and a is None: a = i
        if not v and a is not None: o.append((a, i - a)); a = None
    return o

def valovi(x, y, k, boja, kut=0, tocka=True, w=.62):
    """lukovi signala kao ispunjeni oblici (bez debljine linije), s oblim krajevima"""
    q, h = .5 ** .5, w / 2; o = ''
    for r, op in ((1.5, 1), (2.6, 1 if tocka else .8), (3.7, 1 if tocka else .6)):
        a, b = (r + h) * q, (r - h) * q
        o += f'<path d="M{a:.3f} {-a:.3f}A{r + h:.3f} {r + h:.3f} 0 0 1 {a:.3f} {a:.3f}A{h} {h} 0 0 1 {b:.3f} {b:.3f}A{r - h:.3f} {r - h:.3f} 0 0 0 {b:.3f} {-b:.3f}A{h} {h} 0 0 1 {a:.3f} {-a:.3f}Z" fill-opacity="{op}"/>'
    return f'<g transform="translate({x} {y}) rotate({kut}) scale({k})" fill="{boja}">{o}' + ('<circle r=".62"/>' if tocka else '') + '</g>'

LOK = {
 'q-club':   dict(poz=('#1b1c23', '#101014', '#0a0a0c'), sv='#f3f2f7', akc='#d9d8e2', sit='#a9a4b4', disk='#1a1b21'),
 'brooklyn': dict(poz=('#662a1f', '#4a1c14', '#2f100b'), sv='#f8ecd9', akc='#f0cf9a', sit='#d9c3ae', disk='#35100c'),
 'kafanica': dict(poz=('#2b1b10', '#1c110b', '#100a06'), sv='#f5ead6', akc='#d3a75c', sit='#cdbfa9'),
 'bure-bar': dict(poz=('#2a1b0e', '#1a110a', '#0e0905'), sv='#f5ead6', akc='#d9a548', sit='#cdbfa9'),
}

def pozadina(boje, cx, cy, r=58, N=232):
    """prijelaz boje kao krugovi jedan na drugom, svaki najviše jednu nijansu svjetliji. Namjerno bez PDF prijelaza (shading):
    MuPDF na 635 dpi kroz njegovo središte nacrta tanku svijetlu crtu, a ne znamo čime tvornica tiska."""
    rgb = [[int(b[i:i + 2], 16) for i in (1, 3, 5)] for b in boje]; o = []; zad = None
    for n in range(N, -1, -1):
        t = n / N; a, b, u = (rgb[0], rgb[1], t / .6) if t <= .6 else (rgb[1], rgb[2], (t - .6) / .4)
        h = '#%02x%02x%02x' % tuple(round(x + (y - x) * u) for x, y in zip(a, b))
        if h == zad: continue
        zad = h; o.append(f'<circle cx="{cx}" cy="{cy}" r="{(n + .5) * r / N:.2f}" fill="{h}"/>' if n < N else f'<rect x="-{B + 1}" y="-{B + 1}" width="{S + 2 * B + 2}" height="{S + 2 * B + 2}" fill="{h}"/>')
    return ''.join(o)

def kartica(v, kod, broj, natpis, url):
    c = LOK[v]; o = []; A = o.append; r1 = v in ('q-club', 'brooklyn')
    cx, cy = (40, 26) if r1 else (40, 34)
    A(pozadina(c['poz'], cx, cy))
    br = dict(ime='PlayfairDisplay-Italic', w=800, vel=12.5) if v in ('brooklyn', 'kafanica') else dict(ime='Manrope', w=800, vel=12.4)
    if r1:
        A(logo(v, 9, 6.9, w=34, boja='#f3d9ab') if v == 'brooklyn' else logo_q())
        A(lijevo('Prisloni', LX, 35.5, 6.5, w=700, boja=c['sv'])); A(lijevo('mobitel', LX, 42.6, 6.5, w=700, boja=c['sv']))
        A(lijevo('Tap your phone', LX, 47.9, 2.7, w=500, boja=c['sit']))
        X, Y = 59.8, 34.8
        A(f'<circle cx="{X}" cy="{Y}" r="14.9" fill="none" stroke="{c["akc"]}" stroke-width=".22" stroke-opacity=".5"/><circle cx="{X}" cy="{Y}" r="12.3" fill="{c["poz"][2]}" fill-opacity=".55"/><circle cx="{X}" cy="{Y}" r="11.4" fill="{c["disk"]}" stroke="{c["akc"]}" stroke-width=".32"/>')
        A(f'<g transform="translate({X - 1.1} {Y + 1.4}) rotate(-15)" fill="none" stroke="{c["sv"]}" stroke-width=".55" stroke-linecap="round"><rect x="-3.1" y="-5.4" width="6.2" height="10.8" rx="1.35"/><path d="M-1 -4H1"/></g>')
        A(valovi(X + .6, Y - 4.6, 1.25, c['akc'], -45, False))
        lx, by, ly, dx = LX, 67.8, 72, 71
        A(tekst('tiptap', 40, 77, 2.1, w=700, boja=c['akc'], sidro='c', op=.85))
    else:
        i, r = 4.1, R - 4.1; e = S - i; g = 5.6
        A(f'<path d="M{40 - g} {e}H{i + r}A{r} {r} 0 0 1 {i} {e - r}V{i + r}A{r} {r} 0 0 1 {i + r} {i}H{e - r}A{r} {r} 0 0 1 {e} {i + r}V{e - r}A{r} {r} 0 0 1 {e - r} {e}H{40 + g}" fill="none" stroke="{c["akc"]}" stroke-width=".3"/>')
        A(logo(v, 40, 8.2, h=16.4, boja='#ddb163' if v == 'bure-bar' else c['akc'], sidro='c') if v == 'bure-bar' else logo(v, 40, 8.2, w=34, boja=c['akc'], sidro='c'))
        A(f'<path d="M31.4 28.5H38.6M41.4 28.5H48.6" stroke="{c["akc"]}" stroke-width=".3"/><path d="M40 27.4L41.1 28.5L40 29.6L38.9 28.5Z" fill="{c["akc"]}"/>')
        A(valovi(38.6, 33.6, .62, c['akc']))
        A(tekst('Prisloni mobitel', 40, 43.3, 8.1, ime='BigShouldersDisplay', w=800, boja=c['sv'], sidro='c') if v == 'bure-bar' else tekst('Prisloni mobitel', 40, 43.2, 6.2, ime='PlayfairDisplay', w=700, boja=c['sv'], sidro='c'))
        A(tekst('Tap your phone', 40, 48.1, 2.7, w=500, boja=c['sit'], sidro='c'))
        lx, by, ly, dx = 11.4, 65.8, 70, 69
        A(tekst('tiptap', 40, e + .7, 2.1, w=700, boja=c['akc'], sidro='c'))
    vip = broj.endswith(' VIP'); broj = broj.removesuffix(' VIP')   # stol s brojem koji je ujedno VIP
    q, qx, qt = qr(url, dx, by + .1, c['akc']); A(q)
    # broj i natpis ispod čine jedan blok, s istim lijevim i istim desnim rubom. Brojke su na svim karticama
    # jednako visoke i prirodno razmaknute, a natpis se razmakom slova prilagodi širini broja.
    NV = 2.5; a, b = tinta(broj, br['vel'], br['ime'], br['w']) if broj else (0, 0); n0, n1 = tinta('Broj stola', NV)
    blok = min(max(b - a, n1 - n0 + .2), 15.4)
    # šank je nenametljiv: manja, tanja i razmaknuta slova u boji natpisa (Lario, 29. 12.)
    if broj == 'BAR': A(lijevo(broj, lx, by, 5.4, ime='PlayfairDisplay-Italic' if v == 'kafanica' else 'Manrope', w=600, boja=c['akc'], razmak=.7, op=.9))
    elif broj: A(lijevo(broj, lx, by, br['vel'], sirina=blok if natpis else None, ime=br['ime'], w=br['w'], boja=c['sv']))
    else: A(most(lx + .3, by + .8, 40.5, c['akc']))
    if vip: A(lijevo('VIP', lx + blok + 2.6, by, 5.4, ime='PlayfairDisplay-Italic' if v == 'kafanica' else 'Manrope', w=600, boja=c['akc'], razmak=.7, op=.9))
    if natpis: A(lijevo(natpis, lx, ly, NV, w=700, boja=c['akc'], **(dict(sirina=blok) if natpis == 'Broj stola' else dict(razmak=.2))))
    A(tekst('Skeniraj', qx + qt / 2, ly, NV, w=700, boja=c['akc'], sidro='c'))
    # oznaka za uparivanje čipa: na bijelom rubu stranice, izvan reza i napusta (na kartici se ne tiska)
    W = S + 2 * B; A(f'<rect x="-{B}" y="{S + B}" width="{W}" height="{RUB}" fill="#fff"/>' + tekst(kod, -B + 1, S + B + 5.6, 4, w=800, boja='#000')
      + tekst(url, W - B - 1, S + B + 3.4, 2.3, w=600, boja='#000', sidro='r') + tekst('Not printed: outside the cut line, for NFC pairing only', W - B - 1, S + B + 6.6, 1.9, w=500, boja='#000', sidro='r'))
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}mm" height="{W + RUB}mm" viewBox="-{B} -{B} {W} {W + RUB}">{"".join(o)}</svg>'

def logo_q():
    return logo('q-club', *Q_LOGO, boja='#f3f2f7')
Q_LOGO = (4.5, 6.4, None, 15.4)

BAZA = 'https://tiptapreviews.com/'
IME = {'q-club': 'Q Club', 'kafanica': 'Kafanica', 'bure-bar': 'Bure Bar', 'brooklyn': 'Brooklyn'}
# Kodovi po lokalima. U tablici koju tvornica ima BHT076–080 piše Q Club; dani su Kafanici jer joj je falilo kartica (29. 12.).
r = lambda a, b: list(range(a, b + 1))
KODOVI = {'q-club': r(1, 75), 'kafanica': r(81, 130) + r(76, 80), 'bure-bar': r(131, 180), 'brooklyn': r(181, 220)}
# Raspored redom po kodovima: stolovi, BAR, pa dodatne kartice za veće stolove (isti broj, drugi kod). Ostatak je rezerva 00.
# Brojevi stolova odgovaraju Larijevim tlocrtima; Bure Bar: 11 x BAR i 4 kartice za stol 31 traži Lario.
# Nakon promjene pokrenuti: kartice.py, provjera.py, adrese.py. Brooklyn nema brojeva, nego crtež mosta.
RASPORED = {'q-club': [n for n in r(1, 50) if n not in (28, 30)] + ['46B', 'VIP'] + ['BAR'] * 15 + ['VIP'] * 3,
            'kafanica': r(1, 35) + ['BAR'] * 11 + [33, 34, 34, 35, 35],
            'bure-bar': r(1, 31) + ['BAR'] * 11 + [31] * 3}
VIP = {'kafanica': (35,), 'bure-bar': (31,)}   # uz broj piše i VIP (Lario, 29. 12.)

def popis():
    """lokal -> [(kod, veliki natpis, mali natpis, stol ili '', adresa preko api/redirect.js?)]"""
    P = {}
    for v, K in KODOVI.items():
        l = []; bar = 0
        for n in RASPORED.get(v, []):
            if n == 'BAR': l.append(('BAR', '', '', bar > 0)); bar += 1
            elif n == 'VIP': l.append(('VIP', '', 'VIP', False))
            else: l.append(((f'{n:02d}' if isinstance(n, int) else n) + (' VIP' if n in VIP.get(v, ()) else ''), 'Broj stola', str(n), False))
        assert len(l) <= len(K), v
        l += [('00', 'Broj stola', '', True) if v in RASPORED else ('', '', '', False)] * (len(K) - len(l))
        P[v] = [(f'BHT{n:03d}', *k) for n, k in zip(K, l)]
    return P

REZ = f'<rect x="0" y="0" width="{S}" height="{S}" rx="{R}" fill="none" stroke="#ff00ff" stroke-width=".1"/>'
def u_pdf(svgi, put):
    w = PdfWriter(); mm = 72 / 25.4
    for s in svgi:
        p = PdfReader(io.BytesIO(cairosvg.svg2pdf(bytestring=s.encode()))).pages[0]; H = float(p.mediabox.height); W = float(p.mediabox.width)
        t = RectangleObject([B * mm, H - (B + S) * mm, (B + S) * mm, H - B * mm]); p.trimbox = t; p.bleedbox = RectangleObject([0, H - (S + 2 * B) * mm, W, H]); w.add_page(p)
    w.compress_identical_objects(); w.write(put)

if __name__ == '__main__':
    I = sys.argv[1]; os.makedirs(I, exist_ok=True); W = S + 2 * B
    from openpyxl import Workbook
    from openpyxl.styles import Font
    x = Workbook(); t = x.active; t.title = 'Cards'; t.append(['Code', 'Link (QR code and NFC chip)', 'Venue', 'Printed in the corner', 'PDF file', 'Page', 'Note'])
    for v, l in popis().items():
        u_pdf([kartica(v, k[0], k[1], k[2], BAZA + k[0]) for k in l], f'{I}/{v}.pdf'); print(v, len(l))
        for n, k in enumerate(l, 1): t.append([k[0], BAZA + k[0], IME[v], ('00 (spare)' if k[1] == '00' else k[1]) or 'Bridge drawing', v + '.pdf', n, 'Kafanica card. The first order table says Q Club.' if 76 <= int(k[0][3:]) <= 80 else None])
    for c in t[1]: c.font = Font(bold=True)
    for k, w in zip('ABCDEFG', (15, 40, 12, 21, 20, 7, 50)): t.column_dimensions[k].width = w
    t.freeze_panes = 'A2'; x.save(f'{I}/card-list-220.xlsx')
    u_pdf([f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}mm" height="{W}mm" viewBox="-{B} -{B} {W} {W}">{REZ}</svg>'], f'{I}/cut-line-80x80-R21.pdf')
