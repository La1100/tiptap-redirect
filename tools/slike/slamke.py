"""Šarene slamke na dvjema fotografijama Brooklyna → mat crne (Lario, 28. 12.: u svim lokalima su crne kartonske).
python3 slamke.py <caipiroska.png> <antique.png> <izlazna mapa>   (izvorne slike iz demo/hi)"""
import sys
import numpy as np
from PIL import Image


def ucitaj(p): return np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)
def crna(o, m, L, k=1.):   # tamnosiva s malo sjaja prema izvornoj svjetlini
    for i, c in enumerate((40, 39, 43)): o[..., i] = np.where(m, np.clip(c * (.62 + .75 * L / max(1, np.median(L[m]))) * k, 0, 255), o[..., i])


out = sys.argv[3]
a = ucitaj(sys.argv[1]); r, g, b = a[..., 0], a[..., 1], a[..., 2]; Y, X = np.mgrid[:a.shape[0], :a.shape[1]]; L = a[..., :3].mean(-1); o = a.copy()
crna(o, (b > r + 40) & (b > g + 25) & (Y < 236) & (X < 56) | (Y < 218) & (X < 56), L)
crna(o, (Y < 218) & (X > 56) & (X < 90) | (Y < 232) & (X > 62) & (X < 84) & (g > r * 1.6) & (g > b * 1.4), L)
u = (Y > 222) & (b > r * 1.02) & (g > r * 1.02) & (X > 10) & (X < 90) & (a[..., 3] > 0) & (Y < 468)      # plavi odsjaj slamke u piću → boja limete
k = np.clip((np.maximum(b, g) - r) / 45, 0, 1) * u; G = L * 1.08
for i, c in enumerate((.90, 1.0, .62)): o[..., i] = o[..., i] * (1 - k) + np.clip(G * c, 0, 255) * k
o = o[128:]      # kraće slamke, da čaša na maloj slici bude veća
Image.fromarray(o.astype('uint8')).save(out + '/caipiroska-brooklyn.png')

a = ucitaj(sys.argv[2]); h, w = a.shape[:2]; Y, X = np.mgrid[:h, :w]; o = a.copy(); t = np.clip(Y / 188, 0, 1)
l, d = 177.6 - 27.5 * t, 198.5 - 30 * t; s = (X - l) / (d - l); m = (s > -.06) & (s < 1.06) & (Y < 188); al = np.clip(np.minimum(s + .06, 1.06 - s) * 9, 0, 1) * m
sj = .7 + .75 * np.exp(-((s - .32) / .2) ** 2)
for i, c in enumerate((40, 39, 43)): o[..., i] = o[..., i] * (1 - al) + c * sj * al
v = m & (Y < 126); o[..., 3] = np.where(v, np.minimum(o[..., 3], 255), o[..., 3])
rub = (Y < 124) & (X > 140) & ~((s > 0) & (s < 1)) & (X > 150); o[..., 3][rub] *= np.clip(1 - np.maximum(-s, s - 1)[rub] * 8, 0, 1)
Image.fromarray(np.clip(o, 0, 255).astype('uint8')).save(out + '/antique-brooklyn.png')
