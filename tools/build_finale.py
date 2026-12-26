"""第二十二章的小圖：遠方的燈塔島、插著朵莉旗子的船、海上的白花瓣。用法 python3 -I tools/build_finale.py"""
import random, math
from PIL import Image, ImageDraw, ImageFilter, ImageChops
A = 'assets/art/'
m = Image.open('assets/maps/isle.webp').convert('RGB'); W, H = m.size; k = W / 416
c = m.crop((0, 0, round(416 * k), round(500 * k))).resize((340, 409), Image.LANCZOS).convert('RGBA')
f = Image.new('L', c.size, 0); ImageDraw.Draw(f).ellipse((22, 14, 318, 392), fill=255); ImageDraw.Draw(f).rectangle((128, 4, 184, 120), fill=255)
c.putalpha(f.filter(ImageFilter.GaussianBlur(13))); c = c.resize((250, 301), Image.LANCZOS); c.save(A + 'o_isle.png', optimize=True)
s = Image.open(A + 'o_ferry.png').convert('RGBA'); INK = (74, 47, 29, 255)
def flag(n, col, draw):
    o = Image.new('RGBA', (s.width, s.height + 110)); o.alpha_composite(s, (0, 110)); Z = 4; t = Image.new('RGBA', (120 * Z, 190 * Z)); d = ImageDraw.Draw(t); p = lambda *a: [v * Z for v in a]
    d.rounded_rectangle(p(10, 6, 18, 186), 3 * Z, fill=(139, 94, 60, 255), outline=INK, width=2 * Z)
    pts = [(18, 14), (60, 20), (108, 12), (98, 42), (110, 72), (60, 78), (18, 72)]; d.polygon([(x * Z, y * Z) for x, y in pts], fill=col, outline=INK); d.line([(x * Z, y * Z) for x, y in pts + pts[:1]], fill=INK, width=3 * Z, joint='curve')
    draw(d, p); t = t.resize((120, 190), Image.LANCZOS); o.alpha_composite(t, (150, 0)); o.save(A + n + '.png', optimize=True)
def cow(d, p):
    d.ellipse(p(40, 28, 78, 66), fill=(255, 250, 240, 255), outline=INK, width=8); d.ellipse(p(43, 31, 56, 46), fill=(92, 64, 48, 255)); d.ellipse(p(46, 50, 72, 66), fill=(244, 178, 170, 255), outline=INK, width=6)
    for x in (50, 65): d.ellipse(p(x, 39, x + 4, 45), fill=INK)
    for x in (53, 62): d.ellipse(p(x, 56, x + 3, 60), fill=INK)
def cat(d, p):
    d.polygon(p(42, 44, 44, 26, 56, 36), fill=(74, 60, 66, 255)); d.polygon(p(78, 44, 76, 26, 64, 36), fill=(74, 60, 66, 255)); d.ellipse(p(41, 32, 79, 66), fill=(74, 60, 66, 255))
    for x in (50, 65): d.ellipse(p(x, 44, x + 6, 51), fill=(250, 214, 110, 255))
def mail(d, p): d.rounded_rectangle(p(38, 30, 82, 62), 12, fill=(255, 250, 240, 255), outline=INK, width=8); d.line(p(39, 32, 60, 50, 81, 32), fill=INK, width=8)
def fish(d, p): d.ellipse(p(36, 34, 72, 58), fill=(255, 250, 240, 255), outline=INK, width=8); d.polygon(p(70, 46, 86, 34, 86, 58), fill=(255, 250, 240, 255), outline=INK); d.ellipse(p(44, 41, 49, 47), fill=INK)
flag('o_ferry_cow', (240, 200, 104, 255), cow); flag('o_ferry_mail', (104, 156, 204, 255), mail); flag('o_ferry_cat', (232, 150, 150, 255), cat); flag('o_ferry_fish', (112, 178, 140, 255), fish)
R = random.Random(5)
def petals(n, w, h, cnt):
    Z = 3; t = Image.new('RGBA', (w * Z, h * Z))
    for i in range(cnt):
        L = R.uniform(9, 15) * Z; q = Image.new('RGBA', (round(L * 2.4),) * 2); d = ImageDraw.Draw(q); a = q.width / 2
        d.ellipse((a - L, a - L * .52, a + L, a + L * .52), fill=(255, 253, 250, 255), outline=(188, 204, 226, 255), width=Z); d.ellipse((a - L * .9, a - L * .2, a - L * .2, a + L * .2), fill=(250, 222, 226, 255))
        q = q.rotate(R.uniform(0, 360), Image.BICUBIC); q = q.resize((q.width, round(q.height * .7))); r = i / max(1, cnt) ; x = R.uniform(10 * Z, w * Z - q.width - 10 * Z) if cnt > 1 else (w * Z - q.width) / 2; y = R.uniform(4 * Z, h * Z - q.height - 4 * Z) if cnt > 1 else (h * Z - q.height) / 2
        t.alpha_composite(q, (max(0, round(x)), max(0, round(y))))
    t.resize((w, h), Image.LANCZOS).save(A + n + '.png', optimize=True)
petals('o_petal1', 48, 40, 1); petals('o_petal2', 300, 120, 9); petals('o_petal3', 640, 300, 120)
g = Image.new('RGBA', (160, 160))   # 霧裡的燈光：中間亮、外圍暖黃
for y in range(160):
    for x in range(160):
        r = min(1, math.hypot(x - 79.5, y - 79.5) / 80); e = (1 - r) ** 1.7; k = min(1, max(0, (r - .08) / .3)); g.putpixel((x, y), (255, round(252 - 40 * k), round(226 - 116 * k), round(255 * min(1, e * 1.25))))
g.save(A + 'o_mistlamp.png', optimize=True)
