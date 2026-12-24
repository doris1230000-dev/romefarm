# 作物去掉土堆，直接長在田格上。用法：python3 -I tools/build_art6.py <上傳資料夾> .
import sys, os, colorsys
from collections import deque
from PIL import Image
code = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build_art2.py'), encoding='utf8').read()
exec(code.split("b = src('801d138b')")[0])
def bare(im, keep=()):
    im = im.copy(); px = im.load(); W, H = im.size; top = 0
    def soil(x, y):
        r, g, b, a = px[x, y]
        if a < 90: return True
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        for x0, x1, y0, y1 in keep:
            if x0 * W <= x < x1 * W and y0 * H <= y < y1 * H: return False
        return (h < .125 or h > .97) and v < .62 and r - g < 75 and (s < .72 or v < .3)
    # 從下緣與兩側往內吃掉土色
    seen = [[False] * W for _ in range(H)]; q = deque()
    lim = int(H * CUT)
    for y in range(lim, H):
        for x in range(W):
            if soil(x, y): seen[y][x] = True
    for y in range(lim, H):
        for x in range(W):
            if seen[y][x]: px[x, y] = (0, 0, 0, 0)
    # 清掉零碎的小塊
    done = [[False] * W for _ in range(H)]
    for y in range(H):
        for x in range(W):
            if done[y][x] or px[x, y][3] < 60: continue
            comp = [(x, y)]; done[y][x] = True; i = 0
            while i < len(comp):
                cx, cy = comp[i]; i += 1
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        u, w = cx + dx, cy + dy
                        if 0 <= u < W and 0 <= w < H and not done[w][u] and px[u, w][3] >= 60: done[w][u] = True; comp.append((u, w))
            if len(comp) < 260:
                for u, w in comp: px[u, w] = (0, 0, 0, 0)
    return trim(im, (0, 0, W, H), 90)
c = src('3a05a19d'); b = src('b2720403'); J = []
for k, y0, y1 in [('potato', 72, 290), ('wheat', 366, 622), ('tomato', 696, 970)]:
    for st, x0, x1 in [('sprout', 30, 310), ('grow', 360, 668), ('ripe', 715, 990)]:
        J.append((k, st, c, (x0, {('potato', 'sprout'): 120, ('wheat', 'sprout'): 470, ('tomato', 'sprout'): 800}.get((k, st), y0), x1, y1)))
for st, x0, x1, y0 in [('sprout', 30, 340, 505), ('grow', 362, 662, 380), ('ripe', 675, 990, 340)]: J.append(('berry', st, b, (x0, y0, x1, 684)))
CUTS = {'sprout': .3, 'grow': .5, 'ripe': .5}
KEEP = {('tomato', 'ripe'): [(.44, .56, 0, .8)], ('tomato', 'grow'): [(.45, .55, 0, .78)], ('tomato', 'sprout'): [(.53, .59, 0, .56)], ('wheat', 'ripe'): [(0, 1, 0, .72)], ('berry', 'grow'): [(.4, .7, .5, .74)]}
for k, st, s, bx in J:
    CUT = CUTS[st]; im = bare(trim(s, bx), KEEP.get((k, st), ())); save(fit(im, 150), f'crop_{k}_{st}', 200)
