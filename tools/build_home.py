"""家：從使用者給的完成圖做出「空房間」（擦掉家具、重鋪地板與牆裙），再切家具圖集。
用法：python3 tools/build_home.py <上傳資料夾> <farm 資料夾>"""
import sys, os, json, glob
import numpy as np, cv2
from PIL import Image, ImageDraw
U, R = sys.argv[1:3]; A = os.path.join(R, 'assets/shop'); src = lambda k: Image.open(glob.glob(os.path.join(U, k + '*'))[0])
rng = np.random.RandomState(7)
im = src('4466671d').convert('RGB').crop((180, 10, 1170, 750)).resize((1980, 1480), Image.LANCZOS); W, H = im.size
org = np.asarray(im).astype(float); out = org.copy(); yy, xx = np.mgrid[0:H, 0:W].astype(float)
OX, OY, TA, TB, N = 985, 485, 80, 40, 11                       # 地磚座標：u 往右下、v 往左下
P = lambda u, v, h=0: (OX + (u - v) * TA, OY + (u + v) * TB - h)
fu = ((xx - OX) / TA + (yy - OY) / TB) / 2; fv = ((yy - OY) / TB - (xx - OX) / TA) / 2
def mask(*ps):
    m = Image.new('L', (W, H)); d = ImageDraw.Draw(m)
    for p in ps: d.polygon([tuple(q) for q in p], fill=255)
    return np.asarray(m) > 0
blur = lambda a, s: cv2.GaussianBlur(a.astype(np.float32), (0, 0), s)
noise = lambda s, k=1: (lambda n: n / (n.std() + 1e-6) * k)(blur(rng.randn(H, W), s))
INK = np.array([74, 42, 26.])
# 去背：從四角倒水
ff = np.zeros((H + 2, W + 2), np.uint8); o8 = np.asarray(im).copy()
for p in ((3, 3), (W - 4, 3), (3, H - 4), (W - 4, H - 4)): cv2.floodFill(o8, ff, p, 0, (9,) * 3, (9,) * 3, 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8) | cv2.FLOODFILL_FIXED_RANGE * 0)
bg = cv2.dilate(ff[1:-1, 1:-1], np.ones((3, 3))) > 0
# 2) 灰泥牆：整面重上，邊緣留一點陰影
win = mask([(1145, 232), (1165, 235), (1350, 322), (1350, 345), (1339, 350), (1339, 552), (1294, 547), (1290, 508), (1196, 464), (1192, 484), (1152, 471), (1159, 380), (1160, 262), (1145, 252)])
bays = [[(114, 652), (181, 531), (283, 474), (458, 384), (462, 388), (505, 364), (589, 412), (589, 575), (114, 812)], [(627, 396), (668, 349), (700, 358), (728, 346), (728, 312), (672, 286), (698, 259), (905, 160), (967, 218), (967, 390), (627, 560)],
        [(1003, 217), (1066, 165), (1368, 316), (1395, 347), (1352, 369), (1352, 403), (1380, 413), (1402, 401), (1447, 463), (1447, 600), (1003, 378)], [(1492, 472), (1562, 409), (1785, 532), (1858, 652), (1858, 806), (1492, 620)]]
mott = noise(26, 1); fine = noise(1.2, 1); big = noise(70, 1)
for i, b in enumerate(bays):
    m = mask(b) & ~win; c = np.array([240, 222, 186.]) if i < 2 else np.array([243, 228, 197.]); e = cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 5)
    t = c[None, None] * (1 + .018 * mott + .012 * big + .008 * fine)[..., None]; st = np.clip(mott - 1.1, 0, 1)[..., None] * .35; t = t * (1 - st) + np.array([214, 186, 146.]) * st; sh = np.clip(1 - e / 22, 0, 1)[..., None] ** 2 * .2; t *= 1 - sh; out[m] = t[m]
# 1) 煙囪擋住的橫樑：從右邊那段平移過來
top = lambda x: 503 - (x - 150) * .512
for x in range(262, 458):
    s = x + 172 if x + 172 < 588 else x + 120
    d = (top(s) - top(x)); y0, y1 = int(top(x) - 5), int(top(x) + 43); ys = np.arange(y0, y1); sy = np.clip(np.rint(ys + d).astype(int), 0, H - 1); out[ys, x] = org[sy, s]
for x in range(262, 459):
    y = int(round(top(x) + 41)); out[y:y + 3, x] = INK
def crack(p, col=(150, 122, 92), w=2):
    d = Image.new('L', (W * 2, H * 2)); ImageDraw.Draw(d).line([(x * 2, y * 2) for x, y in p], fill=255, width=w * 2, joint='curve'); a = np.asarray(d.resize((W, H), Image.LANCZOS)).astype(float)[..., None] / 255 * .75; out[:] = out * (1 - a) + np.array(col, float) * a
for p in ([(232, 520), (238, 545), (262, 552), (258, 574)], [(488, 386), (494, 410), (484, 424), (492, 446)], [(560, 560), (556, 540), (574, 528), (587, 505)], [(120, 742), (142, 738), (150, 756), (172, 752)], [(840, 208), (852, 222), (868, 214), (876, 232)], [(1062, 268), (1070, 284), (1066, 300)], [(1425, 500), (1412, 516), (1420, 534)], [(1700, 514), (1712, 540), (1738, 548), (1746, 572)], [(1520, 580), (1532, 566), (1528, 548)]): crack(p)
# 3) 牆裙與踢腳板
GR = noise(1, 1)
def wains(x0, x1, sgn, hc):
    for x in range(x0, x1):
        b = OY + abs(OX - x) * .5; n = (x - x0) // 26; e = (x - x0) % 26; k = 1 + .05 * ((n * 7) % 5 - 2) / 2
        for y in range(int(b) - hc - 1, int(b) + 1):
            if win[y, x]: continue
            h = b - y; g = 1 + .035 * GR[(y * 3) % 40 + 200, x]
            if h > hc - 1: c = INK
            elif h > hc - 6: c = np.array([196, 142, 88.])
            elif h > hc - 19: c = np.array([170, 116, 69.])
            elif h > hc - 21: c = INK * 1.05
            elif h > hc - 30: c = np.array([138, 90, 54.]) * k * .84
            elif h < 2: c = INK
            elif h < 13: c = np.array([158, 106, 64.])
            elif h < 15: c = INK * 1.1
            else: c = np.array([158, 104, 62.]) * k * (.6 if e < 2 else 1.09 if e == 2 else 1) * (1 - .12 * (1 - min(1, h / 60)))
            out[y, x] = c * g
wains(112, 590, 1, 118); wains(626, 968, 1, 118); wains(1002, 1450, -1, 131); wains(1490, 1860, -1, 131)
# 4) 柱子往下接到地板
def post(x0, x1, ya, yb, y0):
    for x in range(x0, x1):
        b = int(OY + abs(OX - x) * .5) + 3; n = yb - ya
        for y in range(y0, b): t = (y - y0) % (2 * n); out[y, x] = org[ya + (t if t < n else 2 * n - 1 - t), x]
        out[b - 2:b + 1, x] = INK
post(588, 627, 440, 540, 540); post(984, 1003, 235, 365, 365); post(969, 984, 276, 304, 238); post(1447, 1492, 475, 508, 508)
# 5) 木地板
EX = .09; fl = (fu > -.02) & (fv > -.02) & (fu < N + .09) & (fv < N + EX) & (yy >= np.floor(OY + np.abs(OX - xx) * .5)); rw = .46; I = np.floor(fu / rw).astype(int); ru = fu / rw - I; L = 3.1; off = rng.rand(64) * L; J = np.floor((fv + off[np.clip(I, 0, 63)]) / L).astype(int); rv = (fv + off[np.clip(I, 0, 63)]) / L - J
tone = rng.uniform(-1, 1, (64, 16)); hue = rng.uniform(-1, 1, (64, 16)); I_, J_ = np.clip(I, 0, 63), np.clip(J, 0, 15); t = tone[I_, J_]; q = hue[I_, J_]
gn = cv2.resize(cv2.GaussianBlur(rng.randn(900, 90).astype(np.float32), (0, 0), 1.2), (900, 900)); gn = cv2.GaussianBlur(rng.randn(1400, 1400).astype(np.float32), (0, 0), sigmaX=26, sigmaY=1.1); gn /= gn.std()   # 順著木板的木紋
gr = cv2.remap(gn, ((fv + J * .7) * 105 % 1399).astype(np.float32), ((fu + J * .37) * 120 % 1399).astype(np.float32), cv2.INTER_LINEAR)
c = np.array([205, 150, 96.])[None, None] * (1 + .055 * t + .05 * gr * .8)[..., None] + q[..., None] * np.array([3, 0, -4.]); st = np.clip(gr - 1.35, 0, 1)[..., None] * .4; c = c * (1 - st) + np.array([158, 104, 62.]) * st
ao = np.exp(-np.minimum(fu, fv).clip(0) / .55) * .24 + np.exp(-(N - np.maximum(fu, fv)).clip(0) / .3) * .1; c *= (1 - ao)[..., None]
gl = np.exp(-(((fu - 4.3) / 2.6) ** 2 + ((fv - 4.2) / 3.) ** 2)) + .55 * np.exp(-(((fu - 6.5) / 3.) ** 2 + ((fv - 8.5) / 2.8) ** 2)); c = c * (1 + .1 * gl)[..., None] + gl[..., None] * np.array([12, 9, 2.])
lw = lambda d, w: np.clip((w - d) / .9 + .5, 0, 1)
e1 = lw(np.minimum(ru, 1 - ru) * rw * 72, 1.05); e2 = lw(np.minimum(rv, 1 - rv) * L * 72, 1.05); e = np.maximum(e1, e2)[..., None] * .72; c = c * (1 - e) + np.array([112, 68, 40.]) * e; ei = lw(np.minimum(np.abs(N + .08 - fu), np.abs(N + .08 - fv)) * 72, 1.6)[..., None]; c = c * (1 - ei) + INK * ei; out[fl] = c[fl]
# 右前方門檻被矮牆擋住的一段：從旁邊平移
m = mask([(1430, 1085), (1505, 1050), (1505, 1165), (1430, 1172)]) & ~fl; ys, xs = np.nonzero(m); out[ys, xs] = org[np.rint(ys - 95 * .492).astype(int), xs + 95]
al = cv2.morphologyEx(np.where(bg, 0, 255).astype(np.uint8), cv2.MORPH_OPEN, np.ones((7, 7))); al = cv2.GaussianBlur(cv2.erode(al, np.ones((3, 3))), (0, 0), .8)
# 6) 矮隔間牆：自己畫，三面體＋木紋
Z = 2
class Pen:
    def __init__(s): s.im = Image.new('RGBA', (W * Z, H * Z)); s.d = ImageDraw.Draw(s.im)
    def face(s, pts, col, grain=None, ink=3):
        q = [(x * Z, y * Z) for x, y in pts]; s.d.polygon(q, fill=tuple(int(c) for c in col) + (255,))
        if grain:
            a, b, c_, d_ = [np.array(p) for p in (q if grain == 1 else q[1:] + q[:1])]; n = max(4, int(np.hypot(*(d_ - a)) / 7))
            for i in range(1, n):
                t = (i + rng.uniform(-.3, .3)) / n; p0 = a + (d_ - a) * t; p1 = b + (c_ - b) * t; s0, s1 = sorted(rng.uniform(0, 1, 2)); k = rng.choice([.86, .9, 1.07]); s.d.line([tuple(p0 + (p1 - p0) * s0), tuple(p0 + (p1 - p0) * s1)], fill=tuple(int(min(255, c * k)) for c in col) + (255,), width=2)
        s.d.line(q + q[:2], fill=(62, 36, 24, 255), width=ink * Z // 1, joint='curve')
    def box(s, u0, v0, u1, v1, z0, z1, cols, g=(1, 1, 1)):       # 左前面（v1）、右前面（u1）、上面
        s.face([P(u0, v1, z1), P(u1, v1, z1), P(u1, v1, z0), P(u0, v1, z0)], cols[0], g[0]); s.face([P(u1, v1, z1), P(u1, v0, z1), P(u1, v0, z0), P(u1, v1, z0)], cols[1], g[1]); s.face([P(u0, v0, z1), P(u1, v0, z1), P(u1, v1, z1), P(u0, v1, z1)], cols[2], g[2])
    def done(s): return s.im.resize((W, H), Image.LANCZOS)
WOOD = [(150, 100, 60), (180, 126, 76), (206, 154, 98)]; PLA = [(226, 206, 170), (238, 220, 184)]; STN = [(178, 164, 142), (196, 183, 160), (216, 205, 184)]
p1 = Pen(); v0, v1 = 4.5, 4.92; p1.box(0, v0, 2.8, v1, 0, 88, [PLA[0], PLA[1], WOOD[2]], (0, 0, 0)); p1.box(0, v1 - .02, 2.8, v1 + .03, 0, 14, WOOD); p1.box(-.02, v0 - .05, 2.82, v1 + .06, 88, 106, WOOD); p1.box(2.62, v0 - .1, 3.1, v1 + .08, 0, 128, WOOD, (2, 2, 1))
for a in ([(.4, 70), (.52, 52), (.72, 46), (.7, 30)], [(1.9, 74), (1.82, 60), (2.02, 48)]): p1.d.line([tuple(c * Z for c in P(u, v1, h)) for u, h in a], fill=(160, 132, 100, 255), width=3, joint='curve')
p2 = Pen(); u0, u1 = 6.02, 6.46; prof = [(0, 236), (.45, 226), (.8, 206), (1.15, 186), (1.5, 170), (1.9, 150), (2.3, 134), (2.7, 124), (3.1, 118)]                # 石頭牆頭往外慢慢變矮
face = [P(u1, v, h) for v, h in prof] + [P(u1, 4.7, 112), P(u1, 4.7, 0), P(u1, 0, 0)]; p2.face(face, PLA[1], 0)
for a in ([(.6, 150), (.8, 128), (.72, 104), (.95, 90)], [(2.6, 90), (2.45, 70), (2.62, 52)], [(3.7, 80), (3.9, 62), (3.82, 44)]): p2.d.line([tuple(c * Z for c in P(u1, v, h)) for v, h in a], fill=(170, 142, 108, 255), width=3, joint='curve')
p2.face([P(u1 + .04, 0, 14), P(u1 + .04, 4.7, 14), P(u1 + .04, 4.7, 0), P(u1 + .04, 0, 0)], WOOD[1], 1)
for (a, h0), (b, h1) in zip(prof, prof[1:]): k = rng.uniform(.95, 1.04); p2.face([P(u0, a, h0 + 4), P(u0, b, h1 + 4), P(u1, b, h1 + 4), P(u1, a, h0 + 4)], [c * k for c in STN[2]], 0, 2); p2.face([P(u1, a, h0 + 4), P(u1, b, h1 + 4), P(u1, b, h1 - 8), P(u1, a, h0 - 8)], [c * k for c in STN[1]], 0, 2)
p2.box(u0 - .05, 3.1, u1 + .06, 4.75, 100, 120, WOOD); p2.box(u0 - .08, 4.5, u1 + .08, 4.98, 0, 148, WOOD, (2, 2, 1))
p3 = Pen(); v0, v1 = 5.1, 5.5; p3.box(9.4, v0, 11, v1, 0, 96, [PLA[0], PLA[1], WOOD[2]], (0, 0, 0)); p3.box(9.4, v1 - .02, 11, v1 + .03, 0, 14, WOOD); p3.box(9.3, v0 - .05, 11, v1 + .06, 96, 116, WOOD); p3.box(9.1, v0 - .08, 9.55, v1 + .08, 0, 146, WOOD, (2, 2, 1)); p3.box(10.72, v0 - .08, 11.12, v1 + .08, 0, 132, WOOD, (2, 2, 1))
p3.d.line([tuple(c * Z for c in P(u, v1, h)) for u, h in [(9.9, 84), (10.05, 62), (10.3, 58), (10.36, 36)]], fill=(160, 132, 100, 255), width=3, joint='curve')
room = Image.fromarray(np.dstack([np.clip(out, 0, 255).astype(np.uint8), al])); parts = [p.done() for p in (p1, p2, p3)]
if len(sys.argv) > 3:
    t = Image.new('RGBA', (W, H), (47, 32, 25, 255)); t.alpha_composite(room); [t.alpha_composite(p) for p in (parts[1], parts[0], parts[2])]; t.convert('RGB').save(sys.argv[3])
K = .75; CR = (24, 28, 1948, 1452); sz = lambda i: i.resize((round(i.width * K), round(i.height * K)), Image.LANCZOS); sz(room.crop(CR)).save(os.path.join(A, 'home.webp'), quality=90, method=6); meta = {'home': [CR[0], CR[1]]}
for k, p in zip(('hp1', 'hp2', 'hp3'), parts): b = p.getbbox(); b = (b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2); sz(p.crop(b)).save(os.path.join(A, k + '.webp'), quality=92, method=6); meta[k] = [b[0], b[1]]
print(json.dumps(meta))
# 7) 家具圖集
sh = src('0173433d').convert('RGBA'); a = np.asarray(sh).copy(); n, lab, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 150).astype(np.uint8), connectivity=8); C = {}
BOX = dict(h_fire=(160, 28, 312, 252), h_logs=(362, 148, 480, 230), h_stove=(522, 38, 645, 252), h_counter=(690, 74, 860, 248), h_shelf=(912, 92, 1036, 230), h_pans=(1090, 94, 1182, 212), h_dine=(150, 266, 324, 422), h_sofa=(360, 270, 530, 418), h_arm=(560, 281, 685, 410), h_tea=(716, 281, 848, 404), h_rug=(866, 296, 1062, 402), h_robe=(1084, 248, 1200, 428), h_bed=(147, 424, 364, 614), h_night=(412, 459, 491, 588), h_desk=(543, 429, 726, 600), h_chair=(776, 456, 858, 588), h_books=(915, 449, 1040, 590), h_bag=(1106, 490, 1180, 568), h_fern=(148, 616, 246, 722), h_fern2=(252, 638, 335, 722), h_leaf=(361, 612, 434, 722), h_leaf2=(446, 633, 508, 722), h_mat=(528, 639, 684, 720), h_plank=(699, 630, 813, 707), h_tap=(835, 616, 885, 712), h_paint=(908, 617, 990, 720), h_lamp=(1013, 636, 1058, 697), h_basket=(1088, 662, 1145, 720), h_pot=(1152, 638, 1198, 717))
for k, (x0, y0, x1, y1) in BOX.items():
    keep = np.zeros(n, bool)
    for i in range(1, n):
        x, y, w, h, m = st[i]; cx, cy = x + w / 2, y + h / 2
        if x0 <= cx <= x1 and y0 <= cy <= y1 and w < 260 and m > 6: keep[i] = True
    b = a[y0:y1, x0:x1].copy(); m = keep[lab[y0:y1, x0:x1]]; m = cv2.dilate(m.astype(np.uint8), np.ones((3, 3))) > 0; al_ = b[..., 3].astype(float); b[..., 3] = np.where(m, np.clip((al_ - 90) * 255 / 130, 0, 255), 0); i2 = Image.fromarray(b); C[k] = i2.crop(i2.getbbox())
X = Y = row = 0; pos = {}; at = Image.new('RGBA', (1024, 1600))
for k, i2 in sorted(C.items(), key=lambda t: -t[1].height):
    if X + i2.width + 2 > 1024: X = 0; Y += row + 2; row = 0
    at.paste(i2, (X, Y)); pos[k] = [X, Y, i2.width, i2.height]; X += i2.width + 2; row = max(row, i2.height)
at = at.crop((0, 0, 1024, Y + row)); at.save(os.path.join(R, 'assets/pack/homefurn.webp'), quality=92, method=6); open(os.path.join(R, 'js/homefurn.js'), 'w').write('/* 居家家具圖集座標（tools/build_home.py 產生） */\nPACK.home = ' + json.dumps(pos) + ';\n'); print(pos)
