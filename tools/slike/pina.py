"""Piña Colada: s fotografije makne lišće ananasa (Lario, 28. 12.: kriška ide bez lišća).
python3 pina.py <izvorna 213x485.png> <izlaz.png>"""
import sys
import numpy as np
from PIL import Image, ImageFilter
a = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32); r, g, b, al = (a[..., i] for i in range(4)); h, w = r.shape; Y, X = np.mgrid[:h, :w]
list_ = (g > r * .86) & (np.maximum(r, g) < 150) & (Y < 78) & (X > 22) & (X < 133)
m = np.asarray(Image.fromarray((list_ * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5))) > 0
m &= ~((r > g * 1.18) & (r > 95) & (Y > 46)); m |= (Y < 46) & (X < 133)
m |= (X > 97 + np.maximum(0, Y - 55) * .78) & (X < 134) & (Y < 78) & (np.maximum(r, g) < 185)      # sve desno od kriške što nije pjena
m |= (X > 97 + np.maximum(0, Y - 55) * .78) & (X < 130) & (Y < 72)
rub = 63.5 - 1.2 * np.sin(np.clip((X - 105) / 90, 0, 1) * np.pi)      # stražnji rub čaše
van = m & (Y < rub); unutra = m & (Y >= rub)
o = a.copy(); o[..., 3][van] = 0
for y, x in zip(*np.where(unutra)):                                    # pjena iza lišća: boja iz istog retka desno
    xx = x
    while xx < w - 1 and (unutra[y, xx] or m[y, xx]): xx += 1
    o[y, x, :3] = a[y, min(w - 1, xx + 4):min(w, xx + 12), :3].mean(0); o[y, x, 3] = 255
Image.fromarray(o.astype('uint8')).save(sys.argv[2])
