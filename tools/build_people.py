# 餐廳員工與客人的走路圖（每人 4×4：正面、背面、側面朝左、備用），以及用現有圖示組出來的料理、藥水、裝備圖示。
# 用法：python3 tools/build_people.py <上傳資料夾> .
import sys, os, glob, json, colorsys
import numpy as np
from PIL import Image, ImageDraw
U, R = sys.argv[1:3]; src = lambda h: Image.open(glob.glob(os.path.join(U, h + '-*'))[0]).convert('RGBA')
FW, FH, FOOT, TALL = 199, 188, 180, 139                 # 跟其他角色同樣的格子大小、腳底位置、身高
def clean(im):                                          # 去掉半透明的光暈和零星雜點，只留人物本體
    import cv2
    a = np.asarray(im).copy(); al = a[..., 3].astype(np.float32); al = np.clip((al - 110) * 255 / 120, 0, 255); n, lab, st, _ = cv2.connectedComponentsWithStats((al > 60).astype(np.uint8), connectivity=8)
    if n > 1: big = 1 + int(np.argmax(st[1:, 4])); al[cv2.dilate((lab == big).astype(np.uint8), np.ones((3, 3))) == 0] = 0
    a[..., 3] = al.astype(np.uint8); return Image.fromarray(a)
def premul(im, size):
    a = np.asarray(im).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; ch = [np.asarray(Image.fromarray(a[..., i]).resize(size, Image.LANCZOS)) for i in range(4)]; o = np.stack(ch, -1); al = np.clip(o[..., 3:], 1, 255); o[..., :3] = np.clip(o[..., :3] * 255 / al, 0, 255); return Image.fromarray(np.clip(o, 0, 255).astype(np.uint8))
def cells(im, cols, rows):                              # 依空白自動找出每一格
    a = np.asarray(im)[..., 3] > 120; out = []
    for y0, y1 in rows:
        for x0, x1 in cols: c = im.crop((x0, y0, x1, y1)); c = clean(c); out.append(c.crop(c.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()))
    return out
def place(sheet, im, k, r, z, dy=0):
    w, h = round(im.width * z), round(im.height * z); im = premul(im, (w, h)); a = np.asarray(im)[..., 3]; xs = np.nonzero(a[:int(h * .45)].max(0) > 60)[0]; cx = (xs[0] + xs[-1]) / 2 * .5 + w / 2 * .5
    f = Image.new('RGBA', (FW, FH)); f.alpha_composite(im, (max(0, round(FW / 2 - cx)), max(0, FOOT - h + dy))); sheet.paste(f, (k * FW, r * FH))
def legs(im, cut):                                      # 左右腳交換：把裙襬以下（或脖子以下）左右對調
    w, h = im.size; y = round(h * cut); lo = im.crop((0, y, w, h)); xs = np.nonzero((np.asarray(lo)[..., 3] > 60).max(0))[0]; c = (xs[0] + xs[-1]) / 2; m = lo.transpose(Image.FLIP_LEFT_RIGHT); o = Image.new('RGBA', (w, h)); o.paste(im.crop((0, 0, w, y)), (0, 0)); o.alpha_composite(m.crop((max(0, round(w - 1 - 2 * c)), 0, w, h - y)), (max(0, round(2 * c - w + 1)), y)); return o
def save(im, k): im.quantize(255, method=Image.Quantize.FASTOCTREE).save(os.path.join(R, 'assets/pack', k + '.png'), optimize=True)
names = []
def out(k, s): save(s, k); names.append(k)
# 米亞：四格都有畫
m = src('d58ba73a'); q = 313.5; L = cells(m, [(int(i * q), int(i * q + q)) for i in range(4)], [(int(i * q), int(i * q + q)) for i in range(4)])
s = Image.new('RGBA', (FW * 4, FH * 4)); z = TALL / max(i.height for i in L)
for i, c in enumerate(L): place(s, c, i % 4, i // 4, z)
out('w_mia', s)
# 其他人：正面、背面各一格，側面兩格
p = src('8e0c3448'); X = [0, 163, 318, 480, 655, 838, 995, 1170, 1355, 1536]; Y = [(0, 318), (311, 553), (546, 776), (772, 1024)]
WHO = [('w_erin', .84, .84), ('w_emma', .84, .84), ('w_noa', .56, .56), ('w_ruby', .885, .885), ('g_1', .56, .56), ('g_2', .83, .83), ('g_3', .885, .885), ('g_4', .56, .56), ('g_5', .885, .885)]
Z = TALL / 236                                          # 全部用同一個比例，小孩自然比較矮
for n, (k, a, b) in enumerate(WHO):
    c = cells(p, [(X[n], X[n + 1])], Y); s = Image.new('RGBA', (FW * 4, FH * 4)); print(k, [i.size for i in c])
    for r, cut in ((0, a), (1, b)):
        t = legs(c[r], cut); [place(s, i, j, r, Z, d) for j, (i, d) in enumerate([(c[r], 0), (c[r], -2), (t, 0), (t, -2)])]
    for j in range(4): place(s, c[2 + j % 2], j, 2, Z, -2 * (j % 2)); place(s, c[0], j, 3, Z)
    out(k, s)
f = os.path.join(R, 'js/pack.js'); t = open(f).read(); i = t.index('{'); P = json.loads(t[i:t.rindex('}') + 1])
for k in names: P['sheets'][k] = [FW, FH, 4, 4]
open(f, 'w').write(t[:i] + json.dumps(P, ensure_ascii=False, separators=(',', ':')) + ';\n')

# ---- 圖示 ----
A = os.path.join(R, 'assets/art'); its = Image.open(os.path.join(R, 'assets/pack/items.png')).convert('RGBA')
def I(k):
    if k in P['items']: x, y, w, h = P['items'][k]; return its.crop((x, y, x + w, y + h))
    return Image.open(os.path.join(A, k + '.png')).convert('RGBA')
def hue(im, test, f):
    im = im.copy(); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a: h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255); v = f(h, l, s) if test(h, l, s, x, y) else None
            if a and v: px[x, y] = tuple(round(max(0, min(1, c)) * 255) for c in colorsys.hls_to_rgb(*v)) + (a,)
    return im
trim = lambda im: im.crop(im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox())
def put(b, im, z, x, y, r=0): im = trim(im); im = im.resize((max(1, round(im.width * z)), max(1, round(im.height * z))), Image.LANCZOS).rotate(r, expand=True, resample=Image.BICUBIC); b.alpha_composite(im, (round(x - im.width / 2), round(y - im.height / 2)))
def star(b, x, y, n, c=(255, 255, 255, 255)): d = ImageDraw.Draw(b); d.polygon([(x, y - n), (x + n * .28, y - n * .28), (x + n, y), (x + n * .28, y + n * .28), (x, y + n), (x - n * .28, y + n * .28), (x - n, y), (x - n * .28, y - n * .28)], fill=c)
def icon(k, im): im.save(os.path.join(A, k + '.png'), optimize=True)
red, blue = I('紅色藥水'), I('藍色藥水'); isr = lambda h, l, s, x, y: (h < .04 or h > .93) and s > .35 and y > 36; isb = lambda h, l, s, x, y: .5 < h < .7 and s > .3 and y > 34 and 24 < x < 88
icon('it_pow', hue(red, isr, lambda h, l, s: (.075, min(.95, l * 1.12), min(1, s * 1.1)))); icon('it_win', hue(blue, isb, lambda h, l, s: (.38, l * .92, s * .75))); icon('it_grd', hue(blue, isb, lambda h, l, s: (.13, l, s)))
e = hue(red, isr, lambda h, l, s: (.83, l * 1.12, s * .8)); [star(e, *q) for q in ((22, 30, 9), (92, 66, 7), (86, 24, 5))]; icon('it_elx', e)
mu = I('it_mushroom'); cap = mu.crop((0, 50, 40, 112)); top = Image.new('RGBA', mu.size); m_ = Image.new('L', mu.size); ImageDraw.Draw(m_).polygon([(2, 30), (12, 8), (40, 0), (66, 8), (80, 28), (80, 36), (62, 43), (22, 43), (4, 38)], fill=255); top.paste(mu, (0, 0), m_)
b = Image.new('RGBA', (112, 112)); d = ImageDraw.Draw(b); d.ellipse((4, 62, 108, 108), fill=(74, 44, 22, 255)); d.ellipse((7, 62, 105, 102), fill=(196, 134, 78, 255)); d.ellipse((13, 65, 99, 96), fill=(224, 170, 110, 255))
for dx in (0, 26):
    d.line((14 + dx, 90, 66 + dx, 12), fill=(74, 44, 22, 255), width=6); d.line((14 + dx, 90, 66 + dx, 12), fill=(236, 196, 130, 255), width=3)
    for t in (.24, .5, .76): put(b, top, .44, 14 + dx + 52 * t, 90 - 78 * t, 56 - 90)
b = hue(b, lambda h, l, s, x, y: .3 < l < .97 and y < 84, lambda h, l, s: (h, l * .94, min(1, s * 1.3))); put(b, I('it_herb'), .26, 88, 88, 20); icon('dish_skewer', b)
g = hue(I('dish_tomatoegg'), lambda h, l, s, x, y: (h < .06 or h > .93) and s > .28 and 14 < x < 98 and 16 < y < 78 and l > .3, lambda h, l, s: (.08, .2 + l * .8, .38)); put(g, cap, .52, 40, 32, -18); put(g, cap, .56, 66, 40, 12); put(g, cap, .46, 60, 22, 30); icon('dish_mushegg', g)
w = hue(I('dish_soup'), lambda h, l, s, x, y: ((x - 54) / 46) ** 2 + ((y - 47) / 20) ** 2 < 1 and l > .5 and y < 66, lambda h, l, s: (.035, l * .74, .78)); put(w, cap, .5, 34, 42, -12); put(w, cap, .5, 72, 46, 14); put(w, I('it_tomato'), .26, 54, 52); icon('dish_stew', w)
tusk, tail, gel, herb = I('野豬牙'), I('狼尾巴'), I('史萊姆凝膠'), I('it_herb')
v = hue(I('鐵劍'), lambda h, l, s, x, y: x + (112 - y) > 92 and l > .3, lambda h, l, s: (.1, min(.97, l * 1.12), .42)); put(v, tusk, .34, 34, 64, 64); put(v, tusk, .34, 50, 82, 208); icon('gear_fang', v)
v = hue(I('gear_bow'), lambda h, l, s, x, y: True, lambda h, l, s: (.62, l * 1.15, .22)); put(v, tail, .46, 84, 38, -28); icon('gear_wolf', v)
v = hue(I('gear_staff'), lambda h, l, s, x, y: h < .2, lambda h, l, s: (.47, l * .95, s * .55)); put(v, gel, .44, 78, 30); put(v, I('gear_staff').crop((62, 4, 100, 42)), .8, 78, 20); icon('gear_gel', v)
v = hue(I('gear_mace'), lambda h, l, s, x, y: h < .2 and s > .25, lambda h, l, s: (.33, l * .92, s * .6)); put(v, herb, .42, 66, 38, -10); icon('gear_herb', v)
v = I('盾牌'); put(v, tusk, .62, 36, 48, 18); put(v, tusk.transpose(Image.FLIP_LEFT_RIGHT), .62, 76, 48, -18); icon('gear_tusk', v)
v = Image.new('RGBA', (112, 112)); d = ImageDraw.Draw(v); sh = [(38, 16), (74, 16), (88, 50), (98, 98), (84, 92), (72, 104), (56, 94), (40, 104), (28, 92), (14, 98), (24, 50)]; d.polygon(sh, fill=(96, 104, 132, 255)); d.line(sh + sh[:2], fill=(40, 38, 54, 255), width=5, joint='curve')
[d.line(((56 + (x - 56) * .45, 32), (x, 92)), fill=c, width=5) for x, c in ((28, (120, 130, 160, 255)), (42, (76, 82, 108, 255)), (56, (124, 134, 164, 255)), (70, (76, 82, 108, 255)), (84, (120, 130, 160, 255)))]; put(v, tail, .72, 40, 24, -14); put(v, tail.transpose(Image.FLIP_LEFT_RIGHT), .72, 72, 24, 14); d.ellipse((49, 24, 63, 38), fill=(240, 190, 70, 255), outline=(74, 44, 22, 255), width=3); icon('gear_cloak', v)
v = Image.new('RGBA', (112, 112)); d = ImageDraw.Draw(v); d.ellipse((24, 4, 88, 66), outline=(74, 44, 22, 255), width=7); d.ellipse((26, 6, 86, 64), outline=(205, 150, 74, 255), width=3); d.ellipse((30, 44, 82, 104), fill=(205, 150, 74, 255), outline=(74, 44, 22, 255), width=4); d.ellipse((38, 52, 74, 96), fill=(104, 196, 226, 255), outline=(38, 92, 130, 255), width=3); d.ellipse((44, 58, 56, 72), fill=(226, 248, 255, 255)); put(v, gel, .22, 58, 84); icon('gear_charm', v)
v = hue(I('金幣袋'), lambda h, l, s, x, y: True, lambda h, l, s: (.27, l * .95, s * .55)); put(v, herb, .62, 56, 26); icon('gear_sachet', v)
