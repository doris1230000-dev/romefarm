# 第二批素材：建築、居民、立繪、作物、料理、武器、擺設
# 用法：python3 -I tools/build_art2.py <上傳資料夾> .
import sys, os, glob, colorsys
from PIL import Image, ImageEnhance
U, R = sys.argv[1:3]; A = os.path.join(R, 'assets/art')
src = lambda h: Image.open(glob.glob(os.path.join(U, h + '-*'))[0]).convert('RGBA')
def trim(im, box, t=24):
    im = im.crop(box); return im.crop(im.getchannel('A').point(lambda v: 255 if v > t else 0).getbbox())
def save(im, name, colors=224): im.quantize(colors, method=Image.Quantize.FASTOCTREE).save(os.path.join(A, name + '.png'), optimize=True)
def fit(im, w): return im if im.width <= w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
def icon(im, n=112, rot=0):
    if rot: im = im.rotate(rot, Image.BICUBIC, expand=True); im = im.crop(im.getbbox())
    k = (n - 4) / max(im.size); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); c = Image.new('RGBA', (n, n)); c.paste(im, ((n - im.width) // 2, (n - im.height) // 2)); return c
b = src('801d138b')
for k, x0, x1 in [('b_house', 0, 350), ('b_school', 352, 665), ('b_smith', 667, 1024)]: save(trim(b, (x0, 250, x1, 720)), k)
# 走路圖：放進和其他角色相同的格子（199×188，腳底在 95.5%）
s = src('1e969415'); rows = [(5, 86), (92, 171), (177, 256), (262, 341), (347, 427), (432, 512), (518, 597), (603, 682), (687, 769), (773, 854), (857, 939), (943, 1024)]
for n, k in enumerate(['n_liv', 'n_vera', 'n_ceres']):
    o = Image.new('RGBA', (199 * 4, 188 * 4))
    for r in range(4):
        for c in range(4):
            cx = 383.5 + 85.2 * c; y0, y1 = rows[n * 4 + r]; q = s.crop((round(cx - 42), y0, round(cx + 42), y1)); q = q.crop((0, 0, q.width, q.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()[3]))
            z = 1.78; q = q.resize((round(q.width * z), round(q.height * z)), Image.LANCZOS); o.alpha_composite(q, (c * 199 + (199 - q.width) // 2, r * 188 + 181 - q.height))
    q = o.quantize(224, method=Image.Quantize.FASTOCTREE); q.save(os.path.join(R, 'assets/pack', k + '.png'), optimize=True)
p = src('010e1edc')
for k, x0, x1, hx, hy, hw in [('liv', 0, 374, 196, 290, 230), ('vera', 374, 672, 512, 262, 220), ('ceres', 672, 1024, 838, 262, 220)]:
    save(trim(p, (x0, 250, x1, 771)), 'por_' + k, 250); save(p.crop((hx - hw // 2, hy, hx + hw // 2, hy + hw)).resize((128, 128), Image.LANCZOS), 'face_' + k)
def soil(im, f):                                                    # 土堆變乾、變濕
    im = im.copy(); px = im.load()
    for y in range(int(im.height * .45), im.height):
        for x in range(im.width):
            r, g, bb, a = px[x, y]; h, s_, v = colorsys.rgb_to_hsv(r / 255, g / 255, bb / 255)
            if a and .01 < h < .12 and s_ > .22 and v < .55: px[x, y] = (min(255, round(r * f)), min(255, round(g * f)), min(255, round(bb * f)), a)
    return im
c = src('3a05a19d')
for k, y0, y1 in [('potato', 72, 290), ('wheat', 366, 622), ('tomato', 696, 970)]:
    for st, x0, x1 in [('sprout', 30, 310), ('grow', 360, 668), ('ripe', 715, 990)]:
        top = 120 if (k, st) == ('potato', 'sprout') else 470 if (k, st) == ('wheat', 'sprout') else 800 if (k, st) == ('tomato', 'sprout') else y0
        im = fit(trim(c, (x0, top, x1, y1)), 170); save(soil(im, 1.35), f'crop_{k}_{st}', 128); save(soil(im, .72), f'crop_{k}_{st}_wet', 128)
d = src('b41f1822')
for k, bx in {'dish_bakedpotato': (30, 112, 335, 400), 'dish_fish': (360, 150, 665, 400), 'dish_tomatoegg': (695, 150, 985, 400), 'it_trout': (35, 620, 330, 880), 'it_mushroom': (390, 620, 645, 880), 'it_herb': (715, 620, 975, 880)}.items(): save(icon(trim(d, bx)), k)
t = icon(trim(d, (35, 620, 330, 880)))
def tint(im, hue, sat, val):                                        # 只改銀藍色的魚身，木板和葉子不動
    im = im.copy(); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, bb, a = px[x, y]; h, s_, v = colorsys.rgb_to_hsv(r / 255, g / 255, bb / 255)
            if a and (.42 < h < .95 or s_ < .16): n = colorsys.hsv_to_rgb(hue(x, y), min(1, s_ * .5 + sat), min(1, v * val)); px[x, y] = tuple(round(i * 255) for i in n) + (a,)
    return im
save(tint(t, lambda x, y: .1, .34, .88), 'it_carp'); save(tint(t, lambda x, y: ((x + y * 1.4) / 90) % 1, .42, 1.12), 'it_rainbow')
w = src('5b44dff1')
save(icon(trim(w, (80, 170, 400, 860)), rot=-20), 'gear_bow'); save(icon(trim(w, (405, 170, 640, 860)), rot=-40), 'gear_staff'); save(icon(trim(w, (660, 170, 960, 860)), rot=-40), 'gear_mace')
o = src('4f43cd0b')
for k, x0, x1 in [('o_stove', 30, 350), ('o_box', 370, 660), ('o_board', 680, 1000)]: save(trim(o, (x0, 300, x1, 685)), k)
