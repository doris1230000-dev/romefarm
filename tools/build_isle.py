"""燈塔島的兩個室內：瑟雅的屋子（用現有的房間和家具圖拼）、燈塔頂樓（海、木地板用現有地圖的材質，燈和欄杆用程式畫）
   輸出 assets/maps/cabin.webp、tower.webp，並把能走的格子寫進 js/painted.js（連同 isle、tide）"""
import json, re, math, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
A = 'assets/'; LINE = (52, 36, 28, 255)
pk = {}
for k in ('home', 'home2'): pk[k] = json.loads(re.search(r'PACK\.%s = (\{.*?\});' % k, open('js/homefurn.js', encoding='utf8').read())[1])
im = {'home': Image.open(A + 'pack/homefurn.webp').convert('RGBA'), 'home2': Image.open(A + 'pack/homefurn2.webp').convert('RGBA')}
def furn(k):
    a = 'home' if k[0] == 'h' else 'home2'; x, y, w, h = pk[a][k]; return im[a].crop((x, y, x + w, y + h))
# ---------- 瑟雅的屋子 ----------
W, H = 19, 15; OX, OY, Z = 12, 40, 1464 / (W * 64)     # 房間圖的像素 → 世界
cab = Image.new('RGBA', (1464, round(H * 64 * Z)), (47, 32, 25, 255)); room = Image.open(A + 'shop/home.webp').convert('RGBA')
r = np.array(room).astype(float); hsv = np.array(room.convert('RGB').convert('HSV')); yy, xx = np.mgrid[0:room.height, 0:room.width]
wall = (hsv[..., 1] < 78) & (hsv[..., 2] > 170) & (yy < 700)      # 灰泥牆換成海邊的淡藍色
for c, m in enumerate((.86, .97, 1.13)): r[..., c] = np.where(wall, np.clip(r[..., c] * m, 0, 255), r[..., c])
cab.alpha_composite(Image.fromarray(r.astype('uint8')), (OX, OY))
def put(k, x, y, flip=0, s=1):
    f = furn(k); f = f.transpose(Image.FLIP_LEFT_RIGHT) if flip else f; f = f.resize((round(f.width * s), round(f.height * s)), Image.LANCZOS)
    cab.alpha_composite(f, (round(OX + x - f.width / 2), round(OY + y - f.height)))
for a in [('h_rug', 740, 760, 0, 1.7), ('h_mat', 470, 870, 0, .9), ('h_shelf', 405, 425, 0, 1), ('x_herbs', 560, 330, 0, 1), ('h_paint', 1200, 420, 0, 1), ('h_pans', 230, 480, 0, 1), ('h_robe', 820, 470, 1, 1), ('h_books', 630, 480, 0, 1), ('h_stove', 455, 610, 0, 1.1), ('h_logs', 345, 640, 0, .9), ('h_counter', 250, 720, 0, 1.05),
          ('h_night', 940, 525, 0, .95), ('h_bed', 1095, 700, 0, 1.15), ('h_fern', 1300, 720, 0, 1), ('h_basket', 720, 440, 0, 1)]: put(*a)
cab = cab.resize((W * 64, H * 64), Image.LANCZOS); cab.convert('RGB').save(A + 'maps/cabin.webp', quality=88)
w = lambda x, y: ((x + OX) / Z / 64, (y + OY) / Z / 64)
def inside(px, py, poly):
    c = False; n = len(poly)
    for i in range(n):
        (x1, y1), (x2, y2) = poly[i], poly[i - 1]
        if (y1 > py) != (y2 > py) and px < (x2 - x1) * (py - y1) / (y2 - y1) + x1: c = not c
    return c
FLOOR = [w(*p) for p in [(722, 505), (1130, 735), (1330, 735), (722, 1005), (520, 905), (470, 930), (400, 895), (430, 855), (190, 735), (330, 720), (540, 600)]]
def grid(W, H, f):
    b = [''.join('.' if f(x / 2 + .25, y / 2 + .25) else '#' for x in range(W * 2)) for y in range(H * 2)]
    return b
def big(b, W, H, c): return [''.join('#' if sum(b[2 * y + j][2 * x + i] == '#' for j in (0, 1) for i in (0, 1)) > 2 else c for x in range(W)) for y in range(H)]
out = {}; b = grid(W, H, lambda x, y: inside(x, y, FLOOR)); out['cabin'] = dict(w=W, h=H, blk=b, g=big(b, W, H, 's'))
# ---------- 燈塔頂樓 ----------
W, H = 15, 25; Q = 2; PW, PH = W * 64 * Q, H * 64 * Q; t = Image.new('RGBA', (PW, PH)); d = ImageDraw.Draw(t); HZ = 330
for y in range(HZ): k = y / HZ; d.line([(0, y), (PW, y)], fill=(int(120 + 90 * k), int(176 + 50 * k), int(226 + 14 * k), 255))
sea = Image.open(A + 'maps/isle.webp').convert('RGBA').resize((1664, 2496)).crop((0, 0, 470, 290)); y = HZ; n = 0
while y < PH:                                          # 越遠波紋越細
    h = int(60 + (y - HZ) * .42); s = sea.resize((int(h * 470 / 290 * 1.6), h), Image.LANCZOS); s = s if n % 2 else s.transpose(Image.FLIP_TOP_BOTTOM)
    for i in range(PW // s.width + 2): t.paste(s if (i + n) % 2 else s.transpose(Image.FLIP_LEFT_RIGHT), (i * s.width - n * 137 % s.width, y))
    y += h; n += 1
haze = Image.new('RGBA', t.size); hd = ImageDraw.Draw(haze)
for y in range(HZ, HZ + 420): hd.line([(0, y), (PW, y)], fill=(206, 230, 242, int(190 * (1 - (y - HZ) / 420) ** 1.6)))
t.alpha_composite(haze); d = ImageDraw.Draw(t)
# 遠方的港口：山、小房子、亮著的窗
def hill(p, c): d.polygon(p, fill=c)
hill([(560, HZ + 8)] + [(560 + i * 20, HZ - 20 - 60 * math.sin(i / 42 * math.pi) - 14 * math.sin(i * .9)) for i in range(43)] + [(1410, HZ + 8)], (112, 156, 150, 255))
hill([(700, HZ + 14)] + [(700 + i * 20, HZ - 6 - 34 * math.sin(i / 29 * math.pi) - 6 * math.sin(i * 1.3)) for i in range(30)] + [(1290, HZ + 14)], (92, 136, 106, 255))
for i, (x, c) in enumerate(zip((800, 850, 896, 950, 1006, 1056, 1110, 1160), ('#b8563f', '#4f79a8', '#c98a3f', '#b8563f', '#4f79a8', '#8a5a40', '#c98a3f', '#b8563f'))):
    y = HZ + 2 - (i * 7 % 13); d.rectangle([x - 14, y - 20, x + 14, y], fill='#f1e6cf', outline='#5a4436', width=2); d.polygon([(x - 19, y - 18), (x, y - 36), (x + 19, y - 18)], fill=c, outline='#5a4436'); d.rectangle([x - 5, y - 14, x + 5, y - 5], fill='#ffd76a')
d.line([(740, HZ + 10), (1250, HZ + 10)], fill='#e3d3a6', width=8)
# 平台：塔身、圍邊、木地板
cx, cy, rx, ry = PW // 2, 1390, 800, 640
el = lambda x, y, a, b: [x - a, y - b, x + a, y + b]
for r_, c in ((14, LINE), (0, (236, 230, 216, 255))): d.rectangle([cx - rx - r_, cy, cx + rx + r_, PH], fill=c)
for i in range(60): k = i / 59; a = int(70 * abs(k - .42) ** 1.4 * 2); d.rectangle([cx - rx + 2 * rx * i / 60, cy, cx - rx + 2 * rx * (i + 1) / 60, PH], fill=(236 - a, 230 - a, 216 - int(a * .7), 255))
d.ellipse(el(cx, cy + 40, rx + 34, ry + 34), fill=LINE); d.ellipse(el(cx, cy + 36, rx + 22, ry + 24), fill=(150, 146, 138, 255)); d.ellipse(el(cx, cy, rx + 34, ry + 34), fill=LINE); d.ellipse(el(cx, cy, rx + 22, ry + 22), fill=(214, 208, 194, 255))
for i in range(44): a = i / 44 * 6.283; d.line([(cx + math.cos(a) * (rx - 30), cy + math.sin(a) * (ry - 30)), (cx + math.cos(a) * (rx + 22), cy + math.sin(a) * (ry + 22))], fill=(150, 142, 128, 255), width=5)
deck = Image.open(A + 'maps/ferry.webp').convert('RGBA').resize((1664, 2496)).crop((370, 980, 1330, 1720)).resize((2 * rx, 2 * ry), Image.LANCZOS); m = Image.new('L', deck.size); ImageDraw.Draw(m).ellipse([44, 44, 2 * rx - 44, 2 * ry - 44], fill=255); d.ellipse(el(cx, cy, rx - 36, ry - 36), fill=LINE); t.paste(deck, (cx - rx, cy - ry), m)
sh = Image.new('RGBA', t.size); ImageDraw.Draw(sh).ellipse(el(cx, 1240, 330, 180), fill=(30, 18, 10, 120)); g_ = Image.new('RGBA', t.size); ImageDraw.Draw(g_).ellipse(el(cx, 1230, 620, 420), fill=(255, 226, 140, 90)); t.alpha_composite(g_.filter(ImageFilter.GaussianBlur(110))); t.alpha_composite(sh.filter(ImageFilter.GaussianBlur(16))); d = ImageDraw.Draw(t)
# 欄杆：後半圈先畫，前半圈最後畫
def rail(a0, a1, n):
    P = [(cx + math.cos(a) * (rx - 6), cy + math.sin(a) * (ry - 6)) for a in [a0 + (a1 - a0) * i / n for i in range(n + 1)]]
    fine = [(cx + math.cos(a) * (rx - 6), cy + math.sin(a) * (ry - 6)) for a in [a0 + (a1 - a0) * i / 90 for i in range(91)]]
    for up, w_ in ((70, 12), (138, 22)):
        for c, e in ((LINE, 10), ((150, 98, 56, 255), 0)): d.line([(x, y - up) for x, y in fine], fill=c, width=w_ + e, joint='curve')
        d.line([(x, y - up - w_ * .22) for x, y in fine], fill=(196, 142, 88, 255), width=max(3, w_ // 4), joint='curve')
    for x, y in P: d.rounded_rectangle([x - 17, y - 158, x + 17, y + 8], 8, fill=(136, 86, 48, 255), outline=LINE, width=5); d.rectangle([x - 9, y - 146, x - 2, y - 4], fill=(184, 130, 78, 255)); d.rounded_rectangle([x - 22, y - 172, x + 22, y - 148], 8, fill=(172, 116, 66, 255), outline=LINE, width=5)
rail(math.pi, 2 * math.pi, 11)
# 大燈：石座、銅環、透鏡
def drum(y0, y1, r0, r1, col, hi, lo):
    k = .42; p = [(cx - r1, y1), (cx - r0, y0), (cx + r0, y0), (cx + r1, y1)]
    for e, c in ((7, LINE), (0, col)): d.ellipse([cx - r1 - e, y1 - r1 * k - e, cx + r1 + e, y1 + r1 * k + e], fill=c); d.polygon([(p[0][0] - e, y1), (p[1][0] - e, y0), (p[2][0] + e, y0), (p[3][0] + e, y1)], fill=c)
    for q, c, w_ in ((-.62, hi, .2), (.55, lo, .45)): d.polygon([(cx + r1 * q, y1 + r1 * k * math.sqrt(1 - q * q)), (cx + r0 * q, y0), (cx + r0 * min(1, q + w_), y0), (cx + r1 * min(1, q + w_), y1 + r1 * k * math.sqrt(max(0, 1 - min(1, q + w_) ** 2)))], fill=c)
    d.ellipse([cx - r0 - 7, y0 - r0 * k - 7, cx + r0 + 7, y0 + r0 * k + 7], fill=LINE); d.ellipse([cx - r0, y0 - r0 * k, cx + r0, y0 + r0 * k], fill=hi)
drum(1090, 1230, 200, 236, (176, 170, 158, 255), (222, 216, 202, 255), (136, 130, 122, 255)); drum(1030, 1070, 150, 160, (186, 134, 58, 255), (240, 200, 116, 255), (140, 94, 40, 255))
halo = Image.new('RGBA', t.size); ImageDraw.Draw(halo).ellipse(el(cx, 850, 330, 330), fill=(255, 232, 150, 150)); t.alpha_composite(halo.filter(ImageFilter.GaussianBlur(80))); d = ImageDraw.Draw(t)
L = [(cx + 128 * math.sin(a / 40 * math.pi) ** .5 * s, 690 + a / 40 * 340) for s in (1, -1) for a in (range(2, 39) if s > 0 else range(38, 1, -1))]
d.polygon([(cx + (x - cx) * 1.07, 860 + (y - 860) * 1.045) for x, y in L], fill=LINE); d.polygon(L, fill=(255, 238, 178, 255))
for s, c in ((.78, (255, 226, 136, 255)), (.5, (255, 248, 214, 255)), (.26, (255, 255, 250, 255))): d.polygon([(cx + (x - cx) * s, 860 + (y - 860) * (s * .9 + .06)) for x, y in L], fill=c)
for i in range(1, 9): y = 700 + i * 36; q = 128 * math.sin((y - 690) / 340 * math.pi) ** .5; d.arc([cx - q, y - 24, cx + q, y + 24], 8, 172, fill=(196, 146, 66, 255), width=6)
for q in (-.98, -.5, .5, .98): d.line([(cx + 128 * q * math.sin(a / 40 * math.pi) ** .5, 690 + a / 40 * 340) for a in range(2, 39)], fill=(150, 100, 42, 255), width=8, joint='curve')
drum(690, 706, 60, 78, (186, 134, 58, 255), (240, 200, 116, 255), (140, 94, 40, 255)); d.polygon([(cx - 84, 676), (cx, 590), (cx + 84, 676)], fill=(62, 104, 172, 255), outline=LINE, width=7); d.ellipse(el(cx, 586, 15, 15), fill=(222, 176, 88, 255), outline=LINE, width=5)
rail(0, math.pi, 11)
t.resize((W * 64, H * 64), Image.LANCZOS).convert('RGB').save(A + 'maps/tower.webp', quality=88)
u = 64 * Q; ok = lambda x, y: ((x * u - cx) / (rx - 90)) ** 2 + ((y * u - cy) / (ry - 90)) ** 2 < 1 and y * u < cy + ry - 230 and not (abs(x * u - cx) < 260 and y * u < 1350)
b = grid(W, H, ok); out['tower'] = dict(w=W, h=H, blk=b, g=big(b, W, H, 'd'))
P3 = json.load(open('tools/part3.json'))['maps']
for k, c in (('isle', '.'), ('tide', 's')): b = P3[k]['blk']; out[k] = dict(w=26, h=39, blk=b, g=big(b, 26, 39, c))
for y in range(29, 39): out['isle']['g'][y] = ''.join('d' if q == '.' else q for q in out['isle']['g'][y])
s = open('js/painted.js', encoding='utf8').read(); i = s.index('{'); P = json.loads(s[i:s.rindex('}') + 1]); P.update(out)
open('js/painted.js', 'w', encoding='utf8').write(s[:i] + json.dumps(P, indent=1, ensure_ascii=False) + s[s.rindex('}') + 1:])
