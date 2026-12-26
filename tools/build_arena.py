"""魔物競技場：三張手繪地圖（一級、二級、三級）和三個獎盃。用法 python3 -I tools/build_arena.py 一級圖 二級圖 三級圖 獎盃圖"""
import sys, json
import numpy as np, cv2
from PIL import Image, ImageFilter
W, H = 26, 39
for i in (1, 2, 3):
    im = Image.open(sys.argv[i]).convert('RGB').resize((W * 52, H * 52), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.4, 50, 2)); im.save(f'assets/maps/arena{i if i > 1 else ""}.webp', quality=86, method=6)
def ok(x, y):
    if ((x - 13) / 9.9) ** 2 + ((y - 14.5) / 5.1) ** 2 < 1: return True                                   # 場地裡面
    if 11.6 < x < 14.4 and 18 < y < 23: return True                                                         # 柵欄開口
    if 11.7 < x < 14.4 and y > 22: return True                                                              # 路
    return (10.9 < x < 15.2 and y > 28.4) or (6.4 < x < 19.6 and 28.7 < y < 30.7) or (2.6 < x < 8 and 30.7 < y < 34 and False)
b = [''.join('.' if ok(x / 2 + .25, y / 2 + .25) else '#' for x in range(W * 2)) for y in range(H * 2)]
g = [''.join('#' if sum(b[2 * y + j][2 * x + i] == '#' for j in (0, 1) for i in (0, 1)) > 2 else 's' for x in range(W)) for y in range(H)]
s = open('js/painted.js', encoding='utf8').read(); i = s.index('{'); P = json.loads(s[i:s.rindex('}') + 1])
P['arena'] = dict(w=W, h=H, blk=b, g=g)
for k in ('arena2', 'arena3'): P[k] = dict(w=W, h=H, blk=[], g=[])
open('js/painted.js', 'w', encoding='utf8').write(s[:i] + json.dumps(P, indent=1, ensure_ascii=False) + s[s.rindex('}') + 1:])
# 獎盃：從四邊往內把白底清掉，杯子裡的亮光留著
a = np.asarray(Image.open(sys.argv[4]).convert('RGB')); hh, ww = a.shape[:2]; m = np.zeros((hh + 2, ww + 2), np.uint8); q = a.copy()
near = (a.min(2) > 236).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(near, connectivity=4)
bg = np.isin(lab, [j for j in range(1, n) if st[j][4] > 60 and (lab[0, 0] == j or a[lab == j].min() > 236 and st[j][4] > 1200)]); al = cv2.GaussianBlur((~bg).astype(np.float32), (0, 0), .8); al = np.clip((al - .45) * 2.4, 0, 1) * 255
rgba = np.dstack([a, al.astype(np.uint8)]); fg = (al > 60).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(fg, np.ones((9, 9))), connectivity=8)
big = sorted(sorted(range(1, n), key=lambda j: -st[j][4])[:3], key=lambda j: st[j][0]); print([st[j].tolist() for j in big])
for k, j in enumerate(big, 1):
    c = rgba.copy(); c[lab != j, 3] = 0; o = Image.fromarray(c); o = o.crop(o.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()); z = 156 / o.height if o.height > o.width else 156 / o.width; o = o.convert('RGBa').resize((round(o.width * z), round(o.height * z)), Image.LANCZOS).convert('RGBA'); r = Image.new('RGBA', (160, 160)); r.alpha_composite(o, ((160 - o.width) // 2, 158 - o.height)); r.save(f'assets/art/u_cup{k}.png', optimize=True)
