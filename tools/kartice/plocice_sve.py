"""UV pločice za svih 220 gotovih kartica: jedna stranica = jedna kartica, redom po kodovima.
python3 -B plocice_sve.py IZLAZ square|circle     Za drukčiji raspored promijeniti samo RASPORED_UV."""
import sys, os
from collections import Counter
import plocica as P
r = lambda a, b: [f'{n:02d}' for n in range(a, b + 1)]
# Prijedlog od 30. 12. (Kafanicu Lario još nije potvrdio). '35 VIP' = broj i VIP; prva stranica svakog lokala ide na provjeru.
RASPORED_UV = {
 'q-club': [n for n in r(1, 50) if n not in ('28', '30')] + ['46B', 'VIP'] + ['BAR'] * 15 + ['00'] * 12 + ['VIP'] * 3,
 'kafanica': r(1, 34) + ['35 VIP'] + ['BAR'] * 8 + ['33', '34', '34'] + ['00'] * 2 + ['35 VIP'] * 2,
 'bure-bar': r(1, 30) + ['31 VIP'] + ['BAR'] * 11 + ['00'] * 5 + ['31 VIP'] * 3,
 'brooklyn': [''] * 40}
KOM = {'q-club': 80, 'kafanica': 50, 'bure-bar': 50, 'brooklyn': 40}
IME = P.K.IME
for v, l in RASPORED_UV.items(): assert len(l) == KOM[v], (v, len(l))
def crtaj(v, t): b, _, n = t.partition(' '); return P.plocica(v, b, n or 'Broj stola')
if __name__ == '__main__':
    P.oblik(sys.argv[2]); I = sys.argv[1]; os.makedirs(I, exist_ok=True)
    from openpyxl import Workbook
    from openpyxl.styles import Font
    x = Workbook(); t = x.active; t.title = 'Quantities'; s = x.create_sheet('Pages')
    t.append(['Venue', 'Printed on the plate', 'Quantity']); s.append(['PDF file', 'Page', 'Printed on the plate'])
    for v, l in RASPORED_UV.items():
        f = f'{v}-{len(l)}-pages.pdf'; P.pdf([crtaj(v, b) for b in l], f'{I}/{f}'); ime = lambda b: b or 'Bridge drawing'
        for b, k in Counter(l).items(): t.append([IME[v], ime(b), k])
        t.append([IME[v], 'TOTAL', len(l)]); t.cell(t.max_row, 1).font = t.cell(t.max_row, 2).font = t.cell(t.max_row, 3).font = Font(bold=True)
        for n, b in enumerate(l, 1): s.append([f, n, ime(b)])
    t.append(['ALL', 'TOTAL', sum(KOM.values())])
    for q in (t, s):
        q.freeze_panes = 'A2'
        for c in q[1]: c.font = Font(bold=True)
        for k, w in zip('ABC', (24, 24, 22)): q.column_dimensions[k].width = w
    x.save(f'{I}/quantities.xlsx')
    P.pdf([P.bijelo(v) for v in RASPORED_UV], f'{I}/white-underbase-1-page-per-venue.pdf')
    kr = sys.argv[2] == 'circle'
    pol = ''.join(f'{IME[v]:9} {x:5.2f} / {y:5.2f}   ' + (f'diameter {w:.1f}' if kr else f'{w:.1f} x {h:.1f}, corner radius {q:.2f}') + '\n' for v, (x, y, w, h, q) in P.POLJE.items())
    open(f'{I}/README.txt', 'w').write(f"""BHT UV PRINT ON THE 220 FINISHED CARDS - {'CIRCLE' if kr else 'SQUARE'} VERSION (v3)

A small dark {'circle' if kr else 'plate'} covers the old "12" and "Broj stola". Nothing else on the card is printed.

FILES (vector PDF, page = card, 80 x 80 mm, actual size, do not scale)
q-club-80-pages.pdf      Q Club    80 cards
kafanica-50-pages.pdf    Kafanica  50 cards
bure-bar-50-pages.pdf    Bure Bar  50 cards
brooklyn-40-pages.pdf    Brooklyn  40 cards (all the same, bridge drawing, no number)
white-underbase-1-page-per-venue.pdf   White or opaque base, if you need it. Black = base.
                         Same for all cards of a venue. Page order: Q Club, Kafanica, Bure Bar, Brooklyn.
placement-guide-DO-NOT-PRINT.pdf       Page 1 of each venue shown on your photo. Position only.
quantities.xlsx          What is printed, how many times, and page by page.

HOW TO PRINT
1. Separate the cards by venue only. You do NOT need to sort them by QR code or link.
   Any card of a venue can get any number of that venue.
   If the cards are already sorted by code, print the pages in the same order.
2. Print every page exactly once. The same text on several pages is not a mistake.
3. Print page 1 of each venue first and send photos for approval, then print the rest.

POSITION, mm from the left / top edge of the card to the left / top edge of the print
{pol}The vertical middle of the print is exactly the vertical middle of the QR code with "Skeniraj".
"Broj stola" is on the same line as "Skeniraj". Please keep it level with the QR code.
Measured from your photos, so please check it on a real card first.

HOW MUCH IT MAY SHIFT
Q Club, Kafanica, Brooklyn: up to 0.5 mm.
Bure Bar: up to {'0.4' if kr else '0.3'} mm. The space between the old text and the gold line is very small there,
so please set up this one with extra care.
The print must not touch the gold line and the old text must be fully covered.

PLEASE CHECK
- The old "12" must not be visible through the new print, also when the card is tilted to the light.
- Matt finish, like the card.
- The QR code and the NFC chip must stay untouched and working. Do not lock the chips.
""")
