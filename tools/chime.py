"""畫廣場的風鈴（o_chime.png）：青銅鈴罩、四根響管、鈴舌、紙籤。放大 8 倍畫再縮小"""
from PIL import Image, ImageDraw, ImageFilter
import math, random
Z = 8; W, H = 128, 236; im = Image.new('RGBA', (W * Z, H * Z)); LINE = (52, 34, 24, 255)
P = lambda l: [(x * Z, y * Z) for x, y in l]
def shape(pts, col, lw=2.6, lit=None, dark=None):
    """外框＋底色，再把亮面、暗面剪進形狀裡"""
    m = Image.new('L', im.size); ImageDraw.Draw(m).polygon(P(pts), fill=255)
    o = m.filter(ImageFilter.MaxFilter(3))
    for _ in range(int(lw * Z / 8)): o = o.filter(ImageFilter.MaxFilter(9))
    im.paste(LINE, (0, 0), o); c = Image.new('RGBA', im.size, col); d = ImageDraw.Draw(c)
    for q, l in ((dark, 1), (lit, 1)):
        for s, k in q or []: d.polygon(P(s), fill=k)
    im.paste(c, (0, 0), m)
def rope(pts, w=2.2, col=(196, 158, 104, 255)):
    d = ImageDraw.Draw(im); q = P(pts); d.line(q, fill=LINE, width=int((w + 2.6) * Z), joint='curve'); d.line(q, fill=col, width=int(w * Z), joint='curve')
rope([(64, 2), (64, 26)], 3)
for y in range(5, 24, 5): ImageDraw.Draw(im).line(P([(62.4, y + 2), (65.6, y)]), fill=(140, 102, 62, 255), width=Z)
# 響管：長短不一，微微被風帶向右邊
def tube(x, y, l, s):
    r = 4.6; e = x + s; rope([(x, y - 8), (x, y + 2)], 1)
    shape([(x - r, y), (x + r, y), (e + r, y + l), (e + r * .5, y + l + 2.4), (e - r * .5, y + l + 2.4), (e - r, y + l)], (196, 142, 62, 255), 2,
          [([(x - r * .55, y), (x - r * .05, y), (e - r * .05, y + l + 3), (e - r * .55, y + l + 3)], (250, 222, 142, 255))],
          [([(x + r * .3, y), (x + r, y), (e + r, y + l + 3), (e + r * .3, y + l + 3)], (142, 92, 44, 255)), ([(x - r, y), (x + r, y), (x + r, y + 4), (x - r, y + 4)], (112, 70, 36, 255))])
tube(30, 74, 60, 3); tube(98, 74, 54, 4)
tube(46, 77, 80, 3.6); tube(82, 77, 72, 4)
# 鈴舌和紙籤
rope([(64, 66), (66, 126)], 1.2)
shape([(67 + 9 * math.cos(a / 24 * 6.283), 112 + 9 * math.sin(a / 24 * 6.283)) for a in range(24)], (92, 122, 112, 255), 2, [([(61, 106), (67, 104), (66, 109), (62, 111)], (176, 210, 190, 255))], [([(60, 117), (76, 110), (77, 122), (62, 122)], (62, 84, 82, 255))])
rope([(67, 121), (68, 166)], 1.2)
L = [(56 + 3 * math.sin(t / 10 * 3) + t * 1.3, 166 + t * 6.2) for t in range(11)]; R = [(x + 24 - t * .2, y - 1.6) for t, (x, y) in enumerate(L)]
shape(L + R[::-1], (250, 240, 214, 255), 2.2, None, [([(x + 17, y) for x, y in L] + R[::-1], (222, 204, 168, 255))])
d = ImageDraw.Draw(im); g = (92, 146, 96, 255); d.line(P([(L[k][0] + 11, L[k][1]) for k in range(2, 9)]), fill=g, width=int(1.6 * Z))
for k, s in ((3, 1), (4, -1), (5, 1), (6, -1), (7, 1)):
    x, y = L[k][0] + 11, L[k][1]; d.polygon(P([(x, y), (x + s * 4, y - 5), (x + s * 8, y - 4), (x + s * 5, y)]), fill=g)
# 鈴罩：圓圓扁扁的小傘，下緣外翻
def dome(k=1, top=24, bot=74):
    l = []
    for i in range(41):
        a = math.pi * (1 - i / 40); l.append((64 + 40 * k * math.cos(a), bot - (bot - top) * math.sin(a) ** .8))
    return l
shape([(22, 74), (24, 69)] + dome()[2:-2] + [(104, 69), (106, 74), (102, 80), (84, 84), (64, 85), (44, 84), (26, 80)], (186, 130, 58, 255), 2.8,
      [([(32, 66), (36, 50), (46, 37), (56, 32), (50, 42), (43, 54), (41, 68)], (246, 212, 128, 255)), ([(28, 73), (50, 76.5), (50, 79), (27, 76)], (246, 212, 128, 255))],
      [([(76, 20), (110, 20), (110, 90), (84, 90), (90, 70), (88, 48)], (140, 92, 46, 255)), ([(20, 79), (64, 83), (108, 79), (108, 90), (20, 90)], (112, 70, 36, 255))])
d = ImageDraw.Draw(im)
def arc(y, w, sag, col, lw): d.line(P([(64 - w + 2 * w * i / 20, y + sag * math.sin(i / 20 * math.pi)) for i in range(21)]), fill=col, width=int(lw * Z), joint='curve')
arc(68.5, 39, 4, (92, 56, 30, 255), 1.6); arc(56, 34, 4, (92, 56, 30, 255), 1.4)
d.line(P([(33 + i * .62, 64.5 + 3.6 * math.sin(i / 100 * math.pi) - 2.2 * math.sin(i / 100 * 6.283 * 5)) for i in range(101)]), fill=(98, 160, 142, 255), width=int(1.8 * Z), joint='curve')
random.seed(4)
for _ in range(12): x, y = random.uniform(44, 92), random.uniform(38, 53); d.ellipse(P([(x, y), (x + random.uniform(1.4, 4), y + random.uniform(1, 2.4))]), fill=(110, 156, 134, 150))
shape([(57, 27), (59, 21), (69, 21), (71, 27), (68, 30), (60, 30)], (206, 152, 72, 255), 2)
im.resize((W * 2, H * 2), Image.LANCZOS).save('assets/art/o_chime.png')
