"""月亮風鈴：從一張透明背景的圖切出立架（o_moonpost）和風鈴（o_moonchime）。用法 python3 -I tools/moon.py 原圖"""
import sys, numpy as np
from PIL import Image
a = np.array(Image.open(sys.argv[1]).convert('RGBA'))
p = a[48:708, 190:542].copy(); p[..., 3] = np.clip((p[..., 3].astype(int) - 120) * 255 // 135, 0, 255)   # 立架不要光暈：掛上風鈴才發光
c = a[48:706, 846:1166].copy()
for n, q, z in (('o_moonpost', p, .8), ('o_moonchime', c, .6)):
    f = q.astype(float); f[..., :3] *= f[..., 3:] / 255; h, w = q.shape[:2]; s = (round(w * z), round(h * z))   # 先乘透明度再縮，邊緣不會髒
    ch = [np.array(Image.fromarray(f[..., i].astype('float32')).resize(s, Image.LANCZOS)) for i in range(4)]; al = np.clip(ch[3], 0, 255)
    o = np.stack([np.clip(k * 255 / np.maximum(al, 1), 0, 255) for k in ch[:3]] + [al], -1); o[al < 3] = 0
    Image.fromarray(o.astype('uint8')).save(f'assets/art/{n}.png', optimize=True); print(n, s)
