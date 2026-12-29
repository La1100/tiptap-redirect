"""očita QR sa svake stranice gotovih PDF-ova (300 i 170 dpi) i usporedi s popisom u xlsx: python3 provjera.py MAPA"""
import sys, pymupdf, zxingcpp, openpyxl
from PIL import Image
I = sys.argv[1]; ok = bad = 0; D = {}; svi = set()
for kod, url, lok, kut, f, n, _ in list(openpyxl.load_workbook(f'{I}/card-list-220.xlsx').active.iter_rows(values_only=True))[1:]:
    d = D.setdefault(f, pymupdf.open(f'{I}/{f}')); p = d[n - 1]; svi.add(kod)
    assert url == 'https://tiptapreviews.com/' + kod and not p.get_fonts() and round(p.trimbox.width / 72 * 25.4, 1) == 80.0
    for dpi in (300, 170):
        x = p.get_pixmap(dpi=dpi, colorspace='rgb'); r = zxingcpp.read_barcodes(Image.frombytes('RGB', (x.width, x.height), x.samples))
        if len(r) == 1 and r[0].text == url: ok += 1
        else: bad += 1; print('KRIVO', kod, dpi, [q.text for q in r])
print({f: len(d) for f, d in D.items()}, 'različitih kodova', len(svi), '| očitanja točno', ok, 'krivo', bad)
