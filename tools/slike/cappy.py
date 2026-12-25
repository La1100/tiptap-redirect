"""Cappy: glatki rubovi i 2x veće slike; crni ribiz i marelica složeni iz iste boce, jer je njihova izvorna slika visoka samo 78 px.
python3 cappy.py <naranca.png> <jabuka.png> <izlazna mapa>"""
import sys, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'


def glatko(p, k=2):
    a = np.asarray(Image.open(p).convert('RGBA')).astype(np.float32) / 255
    al = Image.fromarray((a[..., 3] * 255).astype('uint8')); w, h = al.width * k, al.height * k
    pre = np.dstack([np.asarray(Image.fromarray(a[..., i] * a[..., 3], 'F').resize((w, h), Image.BICUBIC)) for i in range(3)] + [np.asarray(Image.fromarray(a[..., 3], 'F').resize((w, h), Image.BICUBIC))])
    rgb = np.clip(pre[..., :3] / np.maximum(pre[..., 3:], .05), 0, 1)
    pad = Image.new('L', (w + 40, h + 40)); pad.paste(al.resize((w, h), Image.BICUBIC), (20, 20))
    m = np.asarray(pad.filter(ImageFilter.GaussianBlur(3.2)).crop((20, 20, w + 20, h + 20))).astype(np.float32) / 255
    return rgb, np.clip((m - .5) * 3.2 + .35, 0, 1)      # rub malo unutra, bez zubaca


def izlaz(rgb, al, p): Image.fromarray((np.dstack([np.clip(rgb, 0, 1), al]) * 255).astype('uint8')).save(p)
def hexv(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def natpis(rgb, ime, y0, y1, x0, x1, boja):
    S = 4; o = Image.new('RGB', ((x1 - x0) * S, (y1 - y0) * S), tuple(int(v * 255) for v in boja)); ImageDraw.Draw(o).text((o.width / 2, o.height / 2), ime, font=ImageFont.truetype(FONT, 25 * S), fill=(24, 16, 18), anchor='mm')
    rgb[y0:y1, x0:x1] = np.asarray(o.resize((x1 - x0, y1 - y0), Image.LANCZOS)).astype(np.float32) / 255


def okus(rgb, al, ime, tek, eti, vocka):
    h, w = al.shape; y = np.arange(h)[:, None] * np.ones((1, w)); x = np.arange(w)[None] * np.ones((h, 1)); L = rgb @ np.array([.3, .59, .11], np.float32)
    mx, mn = rgb.max(2), rgb.min(2); sat = (mx - mn) / np.maximum(mx, .02); nar = ss(.35, .6, sat) * (rgb[..., 0] > rgb[..., 2] + .15) * (rgb[..., 0] >= rgb[..., 1] * .98)
    lab = (y > 535) & (y < 845); sok = (~lab) & (y > 112)
    out = rgb.copy(); lo, mid, hi = map(hexv, tek); t = (ss(.77, 1.0, L) ** 1.3)[..., None]; u = np.clip((L - .25) / .5, 0, 1)[..., None]
    c = (lo * (1 - u) + mid * u) * (1 - t) + hi * t; k = (sok * np.clip(ss(.12, .35, sat) + (y > 140) * .9, 0, 1))[..., None]; out = out * (1 - k) + c * k
    e0, e1 = map(hexv, eti); c = e0 * (1 - ss(.35, .75, L)[..., None]) + e1 * ss(.35, .75, L)[..., None]; k = (lab * nar)[..., None]; out = out * (1 - k) + c * k
    im = Image.fromarray((np.clip(out, 0, 1) * 255).astype('uint8')); S = 4; o = Image.new('RGBA', (w * S, h * S)); d = ImageDraw.Draw(o)
    vocka(o, d, S)
    d.rectangle([95 * S, 727 * S, 280 * S, 782 * S], fill=tuple(int(v * 255) for v in e1) + (255,)); f = ImageFont.truetype(FONT, 25 * S); d.text((187 * S, 754 * S), ime, font=f, fill=(24, 18, 22, 255), anchor='mm')
    o = o.resize((w, h), Image.LANCZOS); m = np.asarray(o.split()[3]).astype(np.float32) / 255 * lab; sh = np.interp(np.arange(w) / w, [0, .06, .2, .75, .94, 1], [.72, .92, 1, 1, .9, .7])[None, :, None]
    out = np.asarray(im).astype(np.float32) / 255; oc = np.asarray(o.convert('RGB')).astype(np.float32) / 255 * sh; return out * (1 - m[..., None]) + oc * m[..., None]


def kugla(o, cx, cy, r, svj, tam, sjaj=.5):
    n = int(r * 2) + 2; g = np.mgrid[0:n, 0:n].astype(np.float32); yy, xx = (g[0] - r) / r, (g[1] - r) / r; q = xx ** 2 + yy ** 2; z = np.sqrt(np.clip(1 - q, 0, 1)); l = np.clip(-.45 * xx - .55 * yy + .7 * z, 0, 1)[..., None]
    c = hexv(tam) * (1 - l) + hexv(svj) * l + (l ** 14) * sjaj; a = np.clip((1 - np.sqrt(q)) * r / 2, 0, 1); p = Image.new('RGBA', o.size); p.paste(Image.fromarray((np.dstack([np.clip(c, 0, 1), a]) * 255).astype('uint8')), (int(cx - r), int(cy - r))); o.alpha_composite(p)


def list_(d, x, y, s, S, kut):
    p = [(math.sin(math.pi * i / 20) * .34 * s * (1 if j else -1), (i / 20 - .5) * s) for j in (0, 1) for i in (range(21) if not j else range(20, -1, -1))]; ca, sa = math.cos(kut), math.sin(kut)
    d.polygon([((x + a * ca - b * sa) * S, (y + a * sa + b * ca) * S) for a, b in p], fill=(58, 122, 44, 255)); d.line([((x + .5 * s * sa) * S, (y - .5 * s * ca) * S), ((x - .5 * s * sa) * S, (y + .5 * s * ca) * S)], fill=(120, 176, 84, 255), width=2 * S)


def ribiz(o, d, S):
    R = random.Random(5); d.rectangle([46 * S, 716 * S, 95 * S, 845 * S], fill=(242, 232, 230, 255)); d.rectangle([0, 772 * S, 376 * S, 845 * S], fill=(242, 232, 230, 255)); list_(d, 262, 806, 74, S, 1.0); list_(d, 82, 796, 62, S, -1.0)
    for i in range(44): kugla(o, (12 + i * 8.3 + R.uniform(-5, 5)) * S, (R.choice([806, 824, 842]) + R.uniform(-4, 4)) * S, R.uniform(13, 17) * S, '#5a4a94', '#120a24', .6)


def marelica(o, d, S):
    d.rectangle([46 * S, 716 * S, 95 * S, 845 * S], fill=(246, 236, 230, 255)); d.rectangle([0, 772 * S, 376 * S, 845 * S], fill=(246, 236, 230, 255)); kugla(o, 16 * S, 850 * S, 46 * S, '#ffae40', '#bc5616', .2); kugla(o, 100 * S, 838 * S, 54 * S, '#ffb648', '#c4601a', .25); list_(d, 226, 806, 80, S, 1.15); kugla(o, 318 * S, 842 * S, 56 * S, '#ffae40', '#bc5616', .25)
    kugla(o, 186 * S, 852 * S, 54 * S, '#ffc766', '#e08a2a', .1); d.ellipse([(186 - 40) * S, (852 - 42) * S, (186 + 40) * S, (852 + 42) * S], fill=(255, 196, 92, 255)); kugla(o, 186 * S, 850 * S, 22 * S, '#a8683a', '#5a2c14', .2)


if __name__ == '__main__':
    n, j, out = sys.argv[1:4]; N, NA = glatko(n); J, JA = glatko(j); N0, J0 = N.copy(), J.copy(); natpis(N0, 'Naranča', 732, 780, 98, 278, N[740, 110]); natpis(J0, 'Jabuka', 736, 784, 98, 280, J[744, 110]); izlaz(N0, NA, out + '/cappy-naranca.png'); izlaz(J0, JA, out + '/cappy-jabuka.png')
    izlaz(okus(N, NA, 'Crni ribiz', ('#12080f', '#38162a', '#b9a3b2'), ('#6a4aa8', '#9a7bd8'), ribiz), NA, out + '/cappy-ribiz.png')
    izlaz(okus(N, NA, 'Marelica', ('#a8541a', '#e08a2c', '#ffd9a6'), ('#eb9a1c', '#f7bd3a'), marelica), NA, out + '/cappy-marelica.png')
