"""月見丘：手繪地圖放大成 assets/maps/hill.webp，並把能走的範圍寫進 js/painted.js。用法 python3 -I tools/build_hill.py 原圖"""
import sys, json
from PIL import Image, ImageFilter
W, H = 26, 39
im = Image.open(sys.argv[1]).convert('RGB').resize((W * 64, H * 64), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 55, 2)); im.save('assets/maps/hill.webp', quality=90, method=6)
def inside(px, py, poly):
    c = False
    for i in range(len(poly)):
        (x1, y1), (x2, y2) = poly[i], poly[i - 1]
        if (y1 > py) != (y2 > py) and px < (x2 - x1) * (py - y1) / (y2 - y1) + x1: c = not c
    return c
WAY = [[(10, 39.5), (15.4, 39.5), (15, 37.5), (14.9, 36), (15.4, 34.5), (16.6, 32.8), (18, 31), (18.8, 29.3), (18.7, 28), (18, 27), (17.1, 25.7), (14.8, 26.3), (15.8, 28), (15.6, 29.3), (14.6, 31), (13.2, 32.5), (11.7, 34), (10.7, 35.6), (10.2, 37.3)],   # 下段石板路
       [(14.8, 26.4), (17.2, 25.9), (16.9, 25), (15.8, 23.6), (14.6, 22.7), (13.2, 22.1), (11.2, 22.4), (12.4, 23), (13.6, 23.8), (14.4, 24.8)],                                                                                       # 石拱橋
       [(11.3, 23), (10.1, 21.9), (9.3, 20.9), (9.3, 20), (10, 19), (11, 18.2), (11, 16.4), (15, 16.4), (15, 18), (14.1, 18.6), (13.1, 19.4), (12, 20.2), (11.8, 21), (12.6, 21.9), (13.6, 22.6)]]                                   # 上段和台階
OFF = [(0, 0, 9.9, 12.7), (0, 0, 7.6, 14.7), (0, 14.7, 9.5, 20), (0, 15.8, 10.8, 18), (15.1, 15.8, 26, 18), (16.5, 14.8, 26, 18), (18.4, 0, 26, 14.8)]   # 樹根、長椅、花叢
def ok(x, y): return any(inside(x, y, p) for p in WAY) or (((x - 13) / 7.3) ** 2 + ((y - 14.2) / 2.75) ** 2 < 1 and not any(a <= x < c and b <= y < d for a, b, c, d in OFF))
b = [''.join('.' if ok(x / 2 + .25, y / 2 + .25) else '#' for x in range(W * 2)) for y in range(H * 2)]
g = [''.join('#' if sum(b[2 * y + j][2 * x + i] == '#' for j in (0, 1) for i in (0, 1)) > 2 else 's' for x in range(W)) for y in range(H)]
s = open('js/painted.js', encoding='utf8').read(); i = s.index('{'); P = json.loads(s[i:s.rindex('}') + 1]); P['hill'] = dict(w=W, h=H, blk=b, g=g)
open('js/painted.js', 'w', encoding='utf8').write(s[:i] + json.dumps(P, indent=1, ensure_ascii=False) + s[s.rindex('}') + 1:]); print('\n'.join(b))
