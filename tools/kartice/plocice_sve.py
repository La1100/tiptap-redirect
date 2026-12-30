"""UV pločice za svih 220 gotovih kartica: jedna stranica = jedna kartica, redom po kodovima.
python3 -B plocice_sve.py IZLAZ     Za drukčiji raspored promijeniti samo RASPORED_UV."""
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
    I = sys.argv[1]; os.makedirs(I, exist_ok=True)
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
