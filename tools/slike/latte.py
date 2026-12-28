#!/usr/bin/env python3
"""Latte art kao prava tekućina, po uzoru na Lariovu sliku (28. 12.).

Crtež se ne crta kistom: svaka kap mlijeka ili kreme razgurne sve što je već u šalici,
a na kraju se vrč povuče kroz sredinu. Tako tanke linije nastanu same, kao u pravoj šalici.
Izlaz: tools/bar3d/latte-slike.js (lijeva polovica = mlijeko, desna = kad se taj dio natoči).
Pokretanje: python3 tools/slike/latte.py
"""
import base64, io, os
import numpy as np
from PIL import Image, ImageFilter

N, SS = 768, 2
IZLAZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bar3d', 'latte-slike.js')


def kap(x, y, r, m, e=1.0):
    return ('kap', x, y, r, m, e)


def sloj(x, y, n, mlijeko, krema, e=1.0, pomak=0.0):
    o = []
    for i in range(n):
        if i:
            o.append(kap(x, y + pomak * i, krema, 0, e))
        o.append(kap(x, y + pomak * i, mlijeko, 1, e))
    return o


def rozeta():
    g, q, u, vrh = .25, .105, 1.3, .34
    o = [kap(.02, .2, .30, .40, 1.1), kap(0, .2, .24, 0, 1.1), kap(-.02, .2, .10, .46, 1.1), kap(0, .22, .17, 0, 1.1)]
    o += sloj(.01, .36, 8, .185, q, u, -.010)
    o += [kap(0, .02, g, 0, u), kap(-.03, -.30, vrh, 0)] + sloj(0, .12, 4, .18, q * .9, u, -.012)
    o += [kap(0, -.15, g * .85, 0, u), kap(.03, -.42, vrh * .8, 0)] + sloj(0, -.10, 3, .155, q * .7, 1.1, -.01)
    o += [kap(0, -.38, g * .6, 0)] + sloj(0, -.36, 2, .13, q * .55)
    o += [kap(0, -.61, .08, 0)] + sloj(.005, -.61, 1, .105, .03)
    return o + [('vuci', .15, .05, -.88)]


def srce():
    o = [kap(0, .05, .22, .42), kap(0, .05, .2, 0)] + sloj(0, .10, 3, .24, .12, 1, -.03)
    o += [kap(0, -.06, .22, 0)] + sloj(0, -.08, 2, .24, .11, 1, -.02)
    o += [kap(0, -.14, .18, 0)] + sloj(0, -.16, 1, .30, .1)
    return o + [('vuci', .42, .17, -1.2)]


def natoci(ops, mjera, val, sjeme, dy):
    """Unatrag od gotove šalice: za svaku točku nađi kap iz koje je došla."""
    n = N * SS
    y, x = np.mgrid[0:n, 0:n].astype(np.float32)
    x, y = (x + .5) / n * 2 - 1, (y + .5) / n * 2 - 1
    X, Y = x * mjera[0], y * mjera[1] + dy
    X = X + val * (np.sin(Y * 5.1 + sjeme) + .6 * np.sin(X * 7.3 + Y * 4 + 2))
    Y = Y + val * (np.sin(X * 4.3 + 1.3 * sjeme) + .5 * np.sin(Y * 8.1 - X * 3))
    boja, kad, gotovo = np.zeros_like(X), np.zeros_like(X), np.zeros(X.shape, bool)
    for i in range(len(ops) - 1, -1, -1):
        o = ops[i]
        if o[0] == 'vuci':
            _, jako, siroko, od = o
            Y = Y - jako * np.exp(-np.abs(X) / siroko) / (1 + np.exp(-(Y - od) / .05))
            continue
        _, cx, cy, r, m, e = o
        dx, dy_ = X - cx, (Y - cy) * e
        d2 = dx * dx + dy_ * dy_
        tu = (d2 < r * r) & ~gotovo
        boja[tu], kad[tu] = m, i / len(ops)
        gotovo |= tu
        k = np.sqrt(np.maximum(0, 1 - r * r / np.maximum(d2, 1e-9)))
        k[gotovo] = 1
        X, Y = cx + dx * k, cy + dy_ * k / e
    return boja, kad


def slika(a, zamuti=0):
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).resize((N, N), Image.BOX)
    return im.filter(ImageFilter.GaussianBlur(zamuti)) if zamuti else im


def ispeci(*arg):
    boja, kad = natoci(*arg)
    m = np.asarray(slika(boja, 1.3)) / 255.
    # gdje su linije guste, mlijeko se malo pomiješa s kremom; široki dijelovi ostaju bijeli
    gusto = np.asarray(slika(boja, 9)) / 255.
    m = m * (.74 + .26 * np.clip((gusto - .45) / .45, 0, 1))
    a = Image.new('L', (2 * N, N))
    a.paste(slika(m.repeat(SS, 0).repeat(SS, 1)), (0, 0))
    a.paste(slika(kad, 3), (N, 0))
    b = io.BytesIO()
    a.save(b, 'WEBP', quality=72, method=6)
    print(len(b.getvalue()) // 1024, 'KB')
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()


if __name__ == '__main__':
    r = ispeci(rozeta(), (1.02, 1.17), .016, 3, .045)
    s = ispeci(srce(), (1.0, 1.12), .02, 2, .13)
    with open(IZLAZ, 'w') as f:
        f.write('/* izrada: python3 tools/slike/latte.py */\nexport const LATTE = {\n  rozeta: \'%s\',\n  srce: \'%s\'\n};\n' % (r, s))
