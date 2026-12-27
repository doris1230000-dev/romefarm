"""遺跡石屋：從使用者給的石造小屋完成圖做出古石牆（藤蔓、青苔留著）和苔石地板，再切火把、旗子、陶罐。
用法：python3 -I tools/build_home4.py <上傳資料夾> <遊戲資料夾>　　座標和 build_home2.py 完全一樣"""
import sys, os, json, glob
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
U, R = sys.argv[1:3]; A = os.path.join(R, 'assets/shop'); src = lambda k: Image.open(glob.glob(os.path.join(U, k + '*'))[0])
dl = lambda m, n: cv2.dilate(m.astype(np.uint8), np.ones((n, n), np.uint8)) > 0; rng = np.random.RandomState(11); im = src('3a976f1a').convert('RGB').crop((180, 10, 1170, 750)).resize((1980, 1480), Image.LANCZOS); W, H = im.size; org = np.asarray(im).astype(float); yy, xx = np.mgrid[0:H, 0:W].astype(float)
OX, OY, TA, TB, N = 985, 485, 80, 40, 11; P = lambda u, v, h=0: (OX + (u - v) * TA, OY + (u + v) * TB - h)
fu = ((xx - OX) / TA + (yy - OY) / TB) / 2; fv = ((yy - OY) / TB - (xx - OX) / TA) / 2; base = OY + np.abs(OX - xx) * .5; ht = base - yy; ss = np.abs(xx - OX)
def mask(*ps):
    m = Image.new('L', (W, H)); d = ImageDraw.Draw(m); [d.polygon([tuple(q) for q in p], fill=255) for p in ps]; return np.asarray(m) > 0
blur = lambda a, s: cv2.GaussianBlur(a.astype(np.float32), (0, 0), s); noise = lambda s: (lambda n: n / (n.std() + 1e-6))(blur(rng.randn(H, W), s)); INK = np.array([70, 40, 26.]); GOLD = np.array([206, 160, 84.])
bg = (org.min(2) > 206).astype(np.uint8); n_, l_ = cv2.connectedComponents(bg, connectivity=4); bg = np.isin(l_, [v for v in np.unique(np.concatenate([l_[0], l_[-1], l_[:, 0], l_[:, -1]])) if v]) & (bg > 0)      # 底色（連到邊邊的淺色）
al = np.where(cv2.dilate(bg.astype(np.uint8), np.ones((5, 5))) > 0, 0, 255).astype(np.uint8); al = cv2.morphologyEx(al, cv2.MORPH_OPEN, np.ones((9, 9))); c_, _ = cv2.findContours(al, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); al = np.zeros_like(al); cv2.fillPoly(al, [max(c_, key=cv2.contourArea)], 255); al = np.clip((cv2.GaussianBlur(al, (0, 0), 1.8).astype(float) - 118) * 3 + 90, 0, 255).astype(np.uint8)
out = org.copy(); top = lambda x: 75 + abs(OX - x) * .512; lift = lambda c: np.clip(c, 0, 255)
for x in range(262, 458): s_ = x + 396; y0, z0 = int(round(top(x))), int(round(top(s_))); a_ = np.arange(-6, 46); out[np.clip(y0 + a_, 0, H - 1), x] = org[z0 + a_, s_]      # 煙囪擋住的牆頭石
PL_ = mask([(543, 250), (590, 229), (641, 256), (641, 275), (626, 280), (626, 392), (636, 395), (632, 412), (629, 560), (579, 560), (579, 412), (576, 400), (580, 390), (580, 290), (543, 262)]); PR_ = mask([(1435, 310), (1485, 285), (1535, 308), (1530, 318), (1498, 336), (1498, 372), (1494, 385), (1494, 445), (1497, 460), (1492, 466), (1492, 520), (1441, 520), (1443, 466), (1438, 458), (1440, 445), (1443, 350), (1435, 318)])
BEAM = mask([(604, 278), (629, 269), (724, 314), (724, 342), (699, 356), (604, 302)], [(603, 403), (604, 370), (632, 339), (663, 331), (686, 348), (649, 359), (629, 381), (629, 395)], [(1353, 375), (1453, 325), (1473, 334), (1473, 359), (1378, 409), (1353, 398)], [(1406, 403), (1437, 431), (1450, 456), (1470, 456), (1470, 423), (1448, 398), (1431, 389)])
WIN = mask([(1146, 236), (1160, 234), (1211, 262), (1225, 252), (1242, 250), (1270, 258), (1290, 278), (1298, 298), (1352, 330), (1350, 344), (1337, 350), (1338, 560), (1294, 560), (1296, 541), (1216, 496), (1191, 482), (1190, 495), (1172, 489), (1157, 478), (1151, 464), (1158, 390), (1158, 262), (1146, 250)])
def post(x0, x1, ya, yb, y0):                                         # 柱子下半截被家具擋住，用上面乾淨的木紋接下去
    for x in range(x0, x1):
        b = int(OY + abs(OX - x) * .5) + 3; n = yb - ya
        for y in range(y0, b): t = (y - y0) % (2 * n); c = min(1, (y - y0) / 14); out[y, x] = out[y, x] * (1 - c) + org[ya + (t if t < n else 2 * n - 1 - t), x] * c
        out[b - 2:b + 1, x] = INK
post(579, 630, 430, 545, 545); post(963, 1007, 160, 224, 224); post(1441, 1493, 472, 512, 508)
END = (xx < 122) | (xx > 1843) | mask([(100, 485), (130, 505), (128, 545), (122, 600), (100, 600)], [(1833, 512), (1860, 495), (1860, 610), (1844, 600), (1838, 545)]); COL = ((xx >= 579) & (xx < 630) & (yy > 540)) | ((xx >= 963) & (xx < 1007)) | ((xx >= 1441) & (xx < 1493) & (yy > 505))
wallm = (ht > 0) & (yy > 75 + ss * .512 + 32) & ~END & ~PL_ & ~PR_ & ~BEAM & ~WIN & ~COL
mott, fine, big = noise(26), noise(1.2), noise(70); lw = lambda d, w: np.clip((w - d) / .9 + .5, 0, 1)
# 石塊：一排一排錯開，邊線有點歪，有些地方剝落成一整片
wx = noise(14) * 2.2; wy = noise(17) * 2.; bh = 41.; row = np.floor((ht + wy) / bh).astype(int); T = np.random.default_rng(4); off = T.uniform(0, 90, 40)[np.clip(row, 0, 39)]; bw_ = T.uniform(62, 92, 40)[np.clip(row, 0, 39)]; sx = np.where(xx < OX, ss, ss + 4000); q = (sx + wx + off) / bw_; col = np.floor(q).astype(int); tone = T.uniform(-1, 1, (40, 400))[np.clip(row, 0, 39), col % 400]
dx_ = np.minimum(q % 1, 1 - q % 1) * bw_; dy_ = np.minimum((ht + wy) % bh, bh - (ht + wy) % bh); d = np.minimum(dx_, dy_); bare = np.clip((big + .35 * mott) * 1.6 - 1.2, 0, 1)
t = np.array([176, 168, 149.])[None, None] * (1 + .055 * tone * (1 - bare) + .035 * mott + .02 * big + .016 * fine + .02 * noise(5))[..., None]; k = (lw(d, 1.) * .62 * (1 - bare) * np.clip(1.1 + noise(9) * .35, .25, 1))[..., None]; t = t * (1 - k) + np.array([92, 82, 66.]) * k; k = (np.clip(1 - np.abs(d - 3.2) / 2, 0, 1) * .1 * (1 - bare))[..., None]; t = t * (1 - k) + np.array([222, 214, 194.]) * k
ms = np.clip((noise(20) + .5 * noise(6) + np.exp(-ht / 60) * 1.5 - 2.) * 1.5, 0, 1)[..., None] * .5; t = t * (1 - ms) + np.array([122, 132, 76.]) * (1 + .1 * noise(2))[..., None] * ms
e = cv2.distanceTransform(wallm.astype(np.uint8), cv2.DIST_L2, 5); t *= (1 - np.clip(1 - e / 26, 0, 1) ** 2 * .22)[..., None]; gl = np.exp(-(((xx - 1245) / 130) ** 2 + ((yy - 400) / 170) ** 2)); t = t * (1 + .14 * gl)[..., None] + gl[..., None] * np.array([18, 12, -4.]); k = lw(np.abs(ht - 1), 1.4)[..., None]; t = t * (1 - k) + np.array([62, 52, 42.]) * k
a = (np.clip((yy - 75 - ss * .512 - 32) / 12, 0, 1) * wallm)[..., None]; o = out * (1 - a) + t * a
# 藤蔓
LEAF = mask([(105, 470), (242, 470), (242, 545), (176, 566), (170, 606), (105, 606)], [(478, 270), (572, 270), (572, 345), (545, 400), (500, 400)], [(1040, 90), (1150, 90), (1150, 240), (1130, 275), (1105, 275), (1100, 170), (1040, 142)], [(1366, 255), (1420, 255), (1412, 325), (1395, 352), (1370, 345)], [(1535, 330), (1610, 330), (1660, 370), (1690, 400), (1690, 470), (1735, 478), (1760, 450), (1870, 480), (1870, 540), (1830, 555), (1810, 625), (1770, 625), (1755, 520), (1720, 530), (1640, 505), (1620, 420), (1585, 480), (1560, 480), (1535, 390)], [(690, 200), (725, 200), (725, 300), (690, 300)])
g_ = (org[..., 1] >= org[..., 0] - 3) & (org[..., 1] - org[..., 2] > 34) & LEAF; g_ = cv2.morphologyEx(g_.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3))); lu = org @ np.array([.3, .59, .11]); k = (g_ > 0) | ((cv2.dilate(g_, np.ones((9, 9))) > 0) & (lu < 105) & LEAF); k = cv2.morphologyEx(k.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3))); a = blur(k, .8)[..., None]; out = o * (1 - a) + org * a
def ln_(o, pts, w=3.4):
    q = Image.new('L', (W * 2, H * 2)); ImageDraw.Draw(q).line([(x * 2, y * 2) for x, y in pts], fill=255, width=round(w * 2), joint='curve'); q = np.asarray(q.resize((W, H), Image.LANCZOS)).astype(float)[..., None] / 255; return o * (1 - q) + np.array([66, 44, 32.]) * q
g = mask([(1190, 459), (1222, 475), (1222, 499), (1190, 482)]); ys, xs = np.nonzero(g); out[ys, xs] = org[ys + 18, xs + 34]; g = mask([(1168, 466), (1190, 466), (1190, 495), (1172, 489)]); ys, xs = np.nonzero(g); out[ys, xs] = org[464, xs] * (1 - (ys - 466) / 220)[:, None]; out = ln_(out, [(1152, 466), (1158, 479), (1172, 488.5), (1190, 494.5), (1190, 452)], 2.6)      # 燭台擋住的窗台和窗簾
def edge(x0, x1, c0, c1):                                            # 前緣木框：隔間柱子擋住的地方從旁邊平移
    n = c1 - c0
    for x in range(x0, x1): t = (x - x0) % (2 * n); s = c0 + (t if t < n else 2 * n - 1 - t); b = OY + 2 * N * TB - abs(OX - x) * .5; q = OY + 2 * N * TB - abs(OX - s) * .5; a = np.arange(-14, 26); out[np.clip((b + a).round().astype(int), 0, H - 1), x] = org[np.clip((q + a).round().astype(int), 0, H - 1), s]
edge(1408, 1504, 1508, 1605); out = ln_(out, [(1410, 1139), (1411, 1178)], 3)
fl = (fu > -.02) & (fv > -.02) & (fu < N + .09) & (fv < N + .09) & (yy >= np.floor(base)); mn, mx = np.minimum(fu, fv), np.maximum(fu, fv); lw = lambda d, w: np.clip((w - d) / .9 + .5, 0, 1)
def finish(c):
    ao = np.exp(-mn.clip(0) / .55) * .2 + np.exp(-(N - mx).clip(0) / .3) * .08; c = c * (1 - ao)[..., None]; gl = np.exp(-(((fu - 4.3) / 2.6) ** 2 + ((fv - 4.2) / 3.) ** 2)) + .55 * np.exp(-(((fu - 6.5) / 3.) ** 2 + ((fv - 8.5) / 2.8) ** 2)); c = c * (1 + .06 * gl)[..., None]
    ei = lw(np.minimum(np.abs(N + .08 - fu), np.abs(N + .08 - fv)) * 72, 1.6)[..., None]; return lift(c * (1 - ei) + INK * ei)
def flag():                                                       # 不規則的石板，縫裡長青苔
    r = np.random.default_rng(6); S = 1.02; n = 16; jx, jy = r.uniform(.16, .84, (2, n, n)); wu, wv = fu + noise(16) * .035 + noise(5) * .012, fv + noise(16) * .035 + noise(5) * .012; I, J = np.floor(wu / S).astype(int) + 2, np.floor(wv / S).astype(int) + 2; D = []
    for a in (-1, 0, 1):
        for b in (-1, 0, 1): i, j = np.clip(I + a, 0, n - 1), np.clip(J + b, 0, n - 1); D.append((np.hypot(wu / S + 2 - i - jx[i, j], wv / S + 2 - j - jy[i, j]), i * n + j))
    ds = np.stack([q[0] for q in D]); ix = np.stack([q[1] for q in D]); o_ = np.argsort(ds, 0)[:2]; d1, d2 = np.take_along_axis(ds, o_, 0); id_ = np.take_along_axis(ix, o_[:1], 0)[0]; g = (d2 - d1) * 36; tn = r.uniform(-1, 1, n * n)[id_]; hu = r.uniform(-1, 1, n * n)[id_]
    c = np.array([166, 161, 145.])[None, None] * (1 + .07 * tn + .03 * noise(20) + .018 * noise(1.2) + .025 * noise(5))[..., None] + hu[..., None] * np.array([4, 0, -6.]); k = np.clip(1 - g / 9, 0, 1)[..., None] * .2; c = c * (1 - k) + np.array([96, 90, 76.]) * k; k = (np.clip(1 - np.abs(g - 5.5) / 2, 0, 1) * .13)[..., None]; c = c * (1 - k) + np.array([214, 210, 194.]) * k
    k = lw(g, 1.9)[..., None]; ms = np.clip(noise(30) * .8 + .5, 0, 1)[..., None]; c = c * (1 - k) + (np.array([112, 118, 72.]) * ms + np.array([88, 80, 64.]) * (1 - ms)) * k; k = np.clip((noise(12) + noise(34) * .8 - 1.7) * 1.2, 0, 1)[..., None] * .38 * np.clip(1.4 - g / 16, .2, 1)[..., None]; c = c * (1 - k) + np.array([128, 140, 80.]) * k
    # 發光的符文：從原圖取下來
    G = [[[(0, -1), (0, 1)], [(-.6, -.4), (0, -1), (.6, -.4)], [(-.6, .5), (0, 0), (.6, .5)]], [[(-.6, -.8), (.5, -.4), (-.5, .2), (.6, .8)], [(-.7, .9), (-.2, .9)]], [[(.6, -.8), (-.2, -.9), (-.6, -.3), (0, 0), (.6, .3), (.2, .9), (-.6, .8)]], [[(-.6, -.8), (-.6, .3), (0, .9), (.6, .3), (.6, -.8)], [(0, -.5), (0, .2)]], [[(0, -1), (.7, 0), (0, 1), (-.7, 0), (0, -1)], [(-.25, 0), (.25, 0)]]]
    for (i, j), g_, co in zip([(8, 7), (6, 8), (8, 9), (6, 10), (8, 11)], (0, 1, 2, 3, 4), ((128, 232, 228),) * 4 + ((246, 196, 108),)):
        cu, cv_ = (i - 2 + jx[i, j]) * S, (j - 2 + jy[i, j]) * S; k = id_ == i * n + j; cu, cv_ = cu + np.average(fu[k] - cu), cv_ + np.average(fv[k] - cv_); q = Image.new('L', (W, H)); d_ = ImageDraw.Draw(q); [d_.line([P(cu + (a + b) * .2, cv_ + (b - a) * .2) for a, b in l], fill=255, width=6, joint='curve') for l in G[g_]]; q = np.asarray(q).astype(float) / 255; h = np.clip(blur(q, 9) * 1.1, 0, 1)[..., None]; c = c * (1 - h * .55) + np.array(co) * h * .62; k = blur(q, .8)[..., None]; c = c * (1 - k) + (np.array(co) * .92 + 16) * k
    return finish(c)
Z = 2
class Pen:
    def __init__(s): s.im = Image.new('RGBA', (W * Z, H * Z)); s.d = ImageDraw.Draw(s.im)
    def face(s, pts, col, ink=3):
        q = [(x * Z, y * Z) for x, y in pts]; s.d.polygon(q, fill=tuple(int(min(255, c)) for c in col) + (255,))
        if ink: s.d.line(q + q[:2], fill=(82, 52, 34, 255), width=ink, joint='curve')
    def box(s, u0, v0, u1, v1, z0, z1, k=1.):
        c = np.array([184, 178, 160.]) * k; s.face([P(u0, v1, z1), P(u1, v1, z1), P(u1, v1, z0), P(u0, v1, z0)], c * .93); s.face([P(u1, v1, z1), P(u1, v0, z1), P(u1, v0, z0), P(u1, v1, z0)], c * .98); s.face([P(u0, v0, z1), P(u1, v0, z1), P(u1, v1, z1), P(u0, v1, z1)], np.minimum(c * 1.05, 252))
    def ln(s, p, col=(200, 154, 82), w=4): s.d.line([(x * Z, y * Z) for x, y in p], fill=tuple(col) + (255,), width=w, joint='curve')
    def slats(s, f, a, b, h0, h1, n):                                 # 直木板
        for q in np.linspace(a, b, n + 1): s.ln([f(q, h0), f(q, h1 if not callable(h1) else h1(q))], (172, 160, 148), 3)
    def pier(s, u0, v0, u1, v1, h): s.box(u0 - .04, v0 - .04, u1 + .04, v1 + .04, 0, 16); s.box(u0, v0, u1, v1, 16, h - 14); [s.ln([f(a + .1, 26), f(b - .1, 26), f(b - .1, h - 26), f(a + .1, h - 26), f(a + .1, 26)], (128, 120, 102), 3) for f, a, b in ((lambda a, z: P(a, v1, z), u0, u1), (lambda a, z: P(u1, a, z), v0, v1))]; s.box(u0 - .06, v0 - .06, u1 + .06, v1 + .06, h - 14, h, 1.04)
    def snow(s, u0, v0, u1, v1, z0, z1): s.face([P(u0, v1, z1), P(u1, v1, z1), P(u1, v1, z0), P(u0, v1, z0)], (214, 224, 234)); s.face([P(u1, v1, z1), P(u1, v0, z1), P(u1, v0, z0), P(u1, v1, z0)], (222, 231, 239)); s.face([P(u0, v0, z1), P(u1, v0, z1), P(u1, v1, z1), P(u0, v1, z1)], (246, 249, 252))
    def wood(s, u0, v0, u1, v1, z0, z1): s.face([P(u0, v1, z1), P(u1, v1, z1), P(u1, v1, z0), P(u0, v1, z0)], (134, 92, 60)); s.face([P(u1, v1, z1), P(u1, v0, z1), P(u1, v0, z0), P(u1, v1, z0)], (152, 106, 70)); s.face([P(u0, v0, z1), P(u1, v0, z1), P(u1, v1, z1), P(u0, v1, z1)], (178, 130, 90))
    def done(s): return s.im.resize((W, H), Image.LANCZOS)
def crack(p, f, *ls): [p.ln([f(*q) for q in l], (112, 102, 84), 3) for l in ls]
def moss(p, *qs):
    r = np.random.default_rng(3)
    for x, y, s_ in qs:
        for _ in range(16): a, b, c = x + r.normal(0, s_ * .5), y + r.normal(0, s_ * .22), r.uniform(1.5, 4); p.d.ellipse([(a - c) * Z, (b - c * .6) * Z, (a + c) * Z, (b + c * .6) * Z], fill=tuple(int(v) for v in np.array([124, 138, 74]) * r.uniform(.85, 1.15)) + (255,))
def caps(p, f0, f1, cuts, h, th, pr):                                # 牆頭一塊一塊的石頭
    r = np.random.default_rng(8)
    for a, b in zip(cuts, cuts[1:]): k = r.uniform(.94, 1.06); x, y = h(a), h(b); p.face([f0(a, x + th), f0(b, y + th), f1(b, y + th), f1(a, x + th)], np.array([204, 199, 180.]) * k); p.face([f1(a, x + th), f1(b, y + th), f1(b, y - pr), f1(a, x - pr)], np.array([172, 166, 147.]) * k)
p1 = Pen(); v0, v1 = 4.5, 4.92; p1.box(0, v0, 2.8, v1, 0, 88); F1 = lambda a, z: P(a, v1, z); crack(p1, F1, [(.3, 74), (.55, 54), (.5, 34), (.8, 12)], [(1.3, 82), (1.5, 60), (1.9, 52), (2.1, 30)], [(.55, 54), (1.0, 50)], [(1.9, 52), (2.4, 66)]); caps(p1, lambda a, z: P(a, v0 - .05, z), lambda a, z: P(a, v1 + .06, z), [-.02, .72, 1.5, 2.2, 2.82], lambda a: 90, 15, 2); p1.pier(2.62, v0 - .1, 3.1, v1 + .08, 128); moss(p1, (*P(.8, v1 + .03, 4), 18), (*P(1.6, v0 + .2, 105), 12), (*P(2.4, v1 + .03, 6), 14))
p2 = Pen(); u0, u1 = 6.02, 6.46; pr = [(0, 236), (.5, 226), (.5, 206), (1.1, 190), (1.1, 168), (1.75, 152), (1.75, 134), (2.5, 122), (2.5, 116), (4.7, 112)]; F2 = lambda a, z: P(u1, a, z); p2.face([F2(v, h) for v, h in pr] + [F2(4.7, 0), F2(0, 0)], (188, 182, 164)); crack(p2, F2, [(.1, 150), (.9, 128), (1.1, 132)], [(.1, 96), (.7, 86), (1.4, 92), (2.1, 74)], [(.7, 86), (.75, 44), (.3, 30)], [(1.4, 92), (1.5, 128)], [(2.9, 104), (2.75, 78), (3.0, 56), (2.8, 30)], [(3.0, 56), (3.6, 50), (4.0, 66)])
for (a, h0), (b, h1) in zip(pr[::2], pr[1::2]): caps(p2, lambda q, z: P(u0, q, z), F2, list(np.linspace(a, b, 2 if b - a < 1 else 4)), (lambda A, B, C, D_: lambda q: B + (D_ - B) * (q - A) / (C - A))(a, h0, b, h1), 6, 9)
p2.pier(u0 - .08, 4.5, u1 + .08, 4.98, 148); moss(p2, (*F2(.5, 6), 22), (*F2(1.9, 5), 18), (*F2(3.6, 5), 20), (*P(6.2, 1.4, 172), 10), (*P(6.2, 3.4, 124), 12))
p3 = Pen(); v0, v1 = 5.1, 5.5; p3.box(9.4, v0, 11, v1, 0, 96); F3 = lambda a, z: P(a, v1, z); [p3.ln([F3(*q) for q in l], (124, 116, 98), 3) for l in ([(9.65, 22), (10.65, 22), (10.65, 84), (9.65, 84), (9.65, 22)], [(9.72, 28), (10.58, 78)], [(9.72, 78), (10.58, 28)], [(10.15, 26), (10.55, 53), (10.15, 80), (9.75, 53), (10.15, 26)])]; caps(p3, lambda a, z: P(a, v0 - .05, z), lambda a, z: P(a, v1 + .06, z), [9.3, 10.1, 11], lambda a: 97, 15, 2); p3.pier(9.1, v0 - .08, 9.55, v1 + .08, 146); p3.box(10.72, v0 - .08, 11.12, v1 + .08, 0, 132); moss(p3, (*F3(10.2, 4), 12), (*P(10.4, 5.3, 112), 9))
K = .75; CR = (24, 28, 1948, 1452); sz = lambda i: i.resize((round(i.width * K), round(i.height * K)), Image.LANCZOS); parts = [p.done() for p in (p1, p2, p3)]
def grain(i):                                                     # 隔間石頭加一點斑駁
    q = np.asarray(i).astype(float); q[..., :3] = lift(q[..., :3] * (1 + .045 * mott + .025 * fine + .03 * noise(6))[..., None]); ms = (np.clip((noise(18) - .9) * .9, 0, 1) * .38)[..., None]; q[..., :3] = q[..., :3] * (1 - ms) + np.array([128, 138, 82.]) * ms; return Image.fromarray(q.astype(np.uint8))
parts = [grain(i) for i in parts]
old = Image.open(os.path.join(A, 'home.webp')).convert('RGBA'); FM = sz(Image.fromarray((fl * 255).astype(np.uint8)).crop(CR)); room = sz(Image.fromarray(np.dstack([lift(out).astype(np.uint8), al])).crop(CR)); room.paste(old, (0, 0), FM.point(lambda v: 255 if v > 250 else 0)); room.save(os.path.join(A, 'home_d.webp'), quality=90, method=6)
FB = FM.getbbox(); floor = sz(Image.fromarray(flag().astype(np.uint8)).crop(CR)).convert('RGBA'); floor.putalpha(FM); floor = floor.crop(FB); floor.save(os.path.join(A, 'floor_r.webp'), quality=90, method=6); meta = dict(floor=[FB[0], FB[1]])
for k, p in zip(('hs1', 'hs2', 'hs3'), parts): b = p.getbbox(); b = (b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2); sz(p.crop(b)).save(os.path.join(A, k + '.webp'), quality=92, method=6); meta[k] = [b[0], b[1]]
print(json.dumps(meta))
AR = os.path.join(R, 'assets/art')
for k, s, b in [('sk_wd', room, (100, 300, 300, 500)), ('sk_fr', floor, (560, 380, 760, 580))]:
    q = s.crop(b).resize((112, 112), Image.LANCZOS); m = Image.new('L', (448, 448)); ImageDraw.Draw(m).rounded_rectangle((8, 8, 440, 440), 60, fill=255); m = m.resize((112, 112), Image.LANCZOS); c = Image.new('RGBA', (112, 112)); c.paste(q, (0, 0), m); d = Image.new('RGBA', (448, 448)); ImageDraw.Draw(d).rounded_rectangle((8, 8, 440, 440), 60, outline=(92, 58, 34, 255), width=16); c.alpha_composite(d.resize((112, 112), Image.LANCZOS)); c.quantize(200, method=Image.Quantize.FASTOCTREE).save(os.path.join(AR, k + '.png'), optimize=True)
# 旗子、火把、提燈、雙耳甕：原圖裡沒被擋住的小物
Q = dict(z_torch=[(182, 588), (187, 592), (187, 600), (194, 613), (200, 626), (200, 640), (199, 648), (190, 664), (189, 678), (185, 684), (182, 711), (174, 711), (173, 684), (170, 680), (169, 697), (164, 701), (160, 698), (156, 672), (156, 659), (162, 652), (169, 653), (172, 660), (174, 660), (169, 645), (168, 630), (172, 618), (176, 606), (181, 602)],
  z_lamp=[(1372, 411), (1379, 411), (1382, 426), (1380, 432), (1386, 442), (1403, 455), (1403, 459), (1399, 463), (1394, 494), (1397, 499), (1380, 512), (1380, 521), (1376, 524), (1372, 521), (1372, 512), (1356, 500), (1361, 494), (1355, 463), (1350, 459), (1350, 454), (1365, 443), (1372, 432), (1370, 426)],
  z_flag=[(1785, 635), (1791, 635), (1812, 621), (1815, 621), (1836, 655), (1843, 663), (1837, 667), (1838, 734), (1809, 747), (1807, 746), (1784, 716), (1784, 646), (1781, 641)],
  z_urn=[(1158, 845), (1168, 841), (1179, 842), (1188, 847), (1190, 853), (1197, 856), (1201, 864), (1199, 878), (1202, 890), (1204, 888), (1212, 882), (1222, 885), (1226, 893), (1225, 896), (1230, 906), (1228, 920), (1220, 933), (1208, 934), (1201, 926), (1198, 912), (1190, 924), (1180, 930), (1163, 929), (1150, 917), (1142, 899), (1142, 884), (1146, 876), (1143, 864), (1147, 856), (1155, 852)])
o = Image.new('RGBA', (400, 140)); D = {}; x = 0; src = np.asarray(Image.open(sorted(__import__('glob').glob(os.path.join(sys.argv[1], '3a976f1a*')))[0]).convert('RGB').crop((180, 10, 1170, 750)).resize((W, H), Image.LANCZOS))
for k, p in Q.items():
    m = Image.new('L', (W * 2, H * 2)); d = ImageDraw.Draw(m); d.polygon([(a * 2, b * 2) for a, b in p], fill=255)
    if k == 'z_flag': d.polygon([(a * 2, b * 2) for a, b in [(1795, 636), (1813, 624.5), (1831, 653)]], fill=0)
    if k == 'z_urn': [d.polygon([(a * 2, b * 2) for a, b in q], fill=0) for q in ([(1150, 862), (1155, 859), (1155, 874), (1150, 876), (1148, 869)], [(1190, 860), (1194, 864), (1193, 874), (1189, 872)])]
    m = np.asarray(m.resize((W, H), Image.LANCZOS)).astype(np.float32); s_ = np.clip((blur(m, 1.5) - 118) * 2.4 + 60, 0, 255); m = np.where((yy < 657) & (k == 'z_flag'), blur(m, .6), s_); i = Image.fromarray(np.dstack([src, np.clip(m, 0, 255).astype(np.uint8)])); b = i.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox(); i = i.crop(b); o.paste(i, (x, 0)); D[k] = [x, 0, i.width, i.height]; x += i.width + 3
o.crop((0, 0, x, 130)).save(os.path.join(R, 'assets/pack/homefurn4.webp'), quality=94, method=6)
f = os.path.join(R, 'js/homefurn.js'); t = [l for l in open(f, encoding='utf8').read().rstrip().split('\n') if not l.startswith('PACK.home4')]; open(f, 'w', encoding='utf8').write('\n'.join(t + ['PACK.home4 = ' + json.dumps(D) + ';']) + '\n'); print(D)
