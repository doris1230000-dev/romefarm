"""雪屋：從使用者給的冬季小屋完成圖做出白木板牆（松枝、積雪留著）和淺橡木地板，再切一套雪屋家具圖集。
用法：python3 -I tools/build_home3.py <上傳資料夾> <遊戲資料夾>　　座標和 build_home2.py 完全一樣"""
import sys, os, json, glob
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
U, R = sys.argv[1:3]; A = os.path.join(R, 'assets/shop'); src = lambda k: Image.open(glob.glob(os.path.join(U, k + '*'))[0])
dl = lambda m, n: cv2.dilate(m.astype(np.uint8), np.ones((n, n), np.uint8)) > 0; rng = np.random.RandomState(5); im = src('9552dae2').convert('RGB').crop((180, 10, 1170, 750)).resize((1980, 1480), Image.LANCZOS); W, H = im.size; org = np.asarray(im).astype(float); yy, xx = np.mgrid[0:H, 0:W].astype(float)
OX, OY, TA, TB, N = 985, 485, 80, 40, 11; P = lambda u, v, h=0: (OX + (u - v) * TA, OY + (u + v) * TB - h)
fu = ((xx - OX) / TA + (yy - OY) / TB) / 2; fv = ((yy - OY) / TB - (xx - OX) / TA) / 2; base = OY + np.abs(OX - xx) * .5; ht = base - yy; ss = np.abs(xx - OX)
def mask(*ps):
    m = Image.new('L', (W, H)); d = ImageDraw.Draw(m); [d.polygon([tuple(q) for q in p], fill=255) for p in ps]; return np.asarray(m) > 0
blur = lambda a, s: cv2.GaussianBlur(a.astype(np.float32), (0, 0), s); noise = lambda s: (lambda n: n / (n.std() + 1e-6))(blur(rng.randn(H, W), s)); INK = np.array([70, 40, 26.]); GOLD = np.array([206, 160, 84.])
ff = np.zeros((H + 2, W + 2), np.uint8); o8 = np.asarray(im).copy()
for p in ((3, 3), (W - 4, 3), (3, H - 4), (W - 4, H - 4)): cv2.floodFill(o8, ff, p, 0, (3,) * 3, (3,) * 3, 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8))
STONE = [(434, 1258), (466, 1238), (546, 1197), (575, 1204), (770, 1306), (781, 1316), (781, 1338), (735, 1366), (664, 1403), (655, 1400), (598, 1366), (545, 1341), (500, 1318), (434, 1284)]
low = [(30, 522), (30, 956), (985, 1444), (1936, 952), (1936, 518), (1936, 0), (30, 0)]      # 門口地上的雪和腳印不要，只留房子和石階
al = np.where(cv2.dilate(ff[1:-1, 1:-1], np.ones((3, 3))) > 0, 0, 255).astype(np.uint8); al[~(mask(low) | mask(STONE))] = 0; al = cv2.morphologyEx(al, cv2.MORPH_OPEN, np.ones((7, 7))); al = cv2.morphologyEx(al, cv2.MORPH_CLOSE, np.ones((9, 9)))
c_, _ = cv2.findContours(al, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); q = np.zeros_like(al); cv2.fillPoly(q, [cv2.approxPolyDP(max(c_, key=cv2.contourArea), 5, True)], 255); q = cv2.erode(q, np.ones((9, 9))); c_, _ = cv2.findContours(q, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); OUT = cv2.approxPolyDP(max(c_, key=cv2.contourArea), 2, True); al = np.zeros_like(al); cv2.fillPoly(al, [OUT], 255); al = cv2.GaussianBlur(al, (0, 0), .8)      # 外緣收進來一點，再重畫描線
out = org.copy(); top = lambda x: 75 + abs(OX - x) * .512
# 簷口和上面的大理石邊：藤蔓、煙囪擋住的地方從乾淨的那段平移過來
def strip(x0, x1, c0, c1, up=30, dn=52):
    n = c1 - c0
    for x in range(x0, x1):
        t = (x - x0) % (2 * n); s = c0 + (t if t < n else 2 * n - 1 - t); y0 = int(round(top(x))); z0 = int(round(top(s))); a = np.arange(-up, dn); out[np.clip(y0 + a, 0, H - 1), x] = org[np.clip(z0 + a, 0, H - 1), s]
strip(236, 456, 745, 962, 26); w = np.clip((xx - 236) / 26, 0, 1)[..., None]; out = org * (1 - w) + out * w
beam = mask([(585, 240), (727, 306), (727, 352), (690, 356), (668, 352), (650, 364), (636, 384), (627, 410), (627, 560), (585, 560)], [(1351, 362), (1466, 312), (1495, 318), (1495, 520), (1447, 520), (1447, 462), (1438, 432), (1424, 412), (1404, 404), (1376, 412), (1351, 399)])
win = mask([(1143, 226), (1165, 230), (1352, 322), (1352, 346), (1333, 350), (1334, 445), (1336, 552), (1326, 555), (1318, 552), (1312, 555), (1301, 546), (1292, 539), (1294, 524), (1219, 488), (1189, 473), (1188, 479), (1178, 484), (1168, 485), (1158, 478), (1152, 464), (1157, 380), (1160, 262), (1143, 252)])
# 遮罩邊緣沾到的舊壁紙（米色、連著邊界的）去掉，窗玻璃有窗框隔著不會被吃掉
def trim(m):
    cream = (org[..., 0] > 205) & (org[..., 1] > 172) & (org[..., 2] > 118) & (org[..., 0] - org[..., 2] < 105) & m; n, l = cv2.connectedComponents(cream.astype(np.uint8), connectivity=4); rim = m & ~(cv2.erode(m.astype(np.uint8), np.ones((5, 5))) > 0); bad = np.isin(l, [i for i in np.unique(l[rim & cream]) if i]); q = m & ~(cv2.dilate(bad.astype(np.uint8), np.ones((3, 3))) > 0); return cv2.morphologyEx(q.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5))) > 0
beam, win = trim(beam), trim(win) | mask([(1189, 450), (1294, 500), (1294, 522), (1219, 486), (1189, 471)]); out[beam | win] = org[beam | win]
def post(x0, x1, ya, yb, y0):                                         # 柱子下半截被家具擋住，用上面乾淨的木紋接下去
    for x in range(x0, x1):
        b = int(OY + abs(OX - x) * .5) + 3; n = yb - ya
        for y in range(y0, b): t = (y - y0) % (2 * n); c = min(1, (y - y0) / 14); out[y, x] = out[y, x] * (1 - c) + org[ya + (t if t < n else 2 * n - 1 - t), x] * c
        out[b - 2:b + 1, x] = INK
post(586, 629, 450, 540, 540); post(968, 1002, 172, 214, 200); post(1446, 1494, 470, 506, 506)
CAP = mask([(56, 490), (123, 514), (123, 530), (116, 572), (56, 572)], [(1842, 512), (1920, 500), (1920, 580), (1854, 576), (1845, 540)]); PIL = (xx < 116) | (xx > 1853) | CAP
wallm = (ht > 0) & (yy > 75 + ss * .512 + 46) & ~PIL & ~beam & ~win & ~((xx >= 586) & (xx < 629)) & ~((xx >= 968) & (xx < 1002)) & ~((xx >= 1446) & (xx < 1494))
mott, fine, big = noise(26), noise(1.2), noise(70); HC = 125; lift = lambda c: np.clip(c, 0, 255)
o = out.copy(); m = wallm; t = np.array([240, 232, 215.])[None, None] * (1 + .012 * mott + .012 * big + .006 * fine)[..., None]; e = cv2.distanceTransform(((m & (ht > HC)) | (wallm & (ht > HC - 6))).astype(np.uint8), cv2.DIST_L2, 5); t = t * (1 - (np.clip(1 - e / 24, 0, 1) ** 2)[..., None] * np.array([.12, .13, .15]))
w = np.array([232, 227, 218.])[None, None] * (1 + .007 * noise(1.1) + .01 * mott)[..., None]; ln = lambda d, q: np.clip(q - d + .5, 0, 1)[..., None]; bd = (ss % 19.3); k = ln(np.minimum(bd, 19.3 - bd), 1.) * ((ht > 21) & (ht < HC - 19))[..., None]; w = w * (1 - k * .55) + np.array([128, 112, 98.]) * k * .55; w *= (1 - ln(np.abs(bd - 3), 1.2) * .035); w[ht > HC - 19] = [240, 236, 228]; w[ht < 21] = [238, 233, 224]
for h, a in ((HC, .9), (HC - 7, .35), (HC - 19, .75), (21, .75), (15, .25), (1, .95)): k = ln(np.abs(ht - h), 1.1) * a; w = w * (1 - k) + np.array([92, 72, 56.]) * k
w *= (1 - np.clip(1 - np.abs(ht - HC + 24) / 6, 0, 1) * (ht < HC - 19) * .06)[..., None]; t = np.where((ht > HC)[..., None], t, w); a = (np.clip((yy - 75 - ss * .512 - 46) / 8, 0, 1) * m)[..., None]; o = o * (1 - a) + t * a
# 垂到牆面上的松枝、常春藤：比牆暗的部分留著
LEAF = mask([(108, 500), (222, 486), (222, 534), (174, 549), (150, 572), (118, 576)], [(475, 330), (575, 300), (575, 350), (535, 382), (505, 382), (475, 350)], [(1015, 100), (1050, 90), (1140, 150), (1140, 206), (1112, 196), (1086, 172), (1070, 158), (1056, 158), (1015, 165)], [(1362, 262), (1412, 262), (1412, 330), (1396, 350), (1376, 346), (1362, 310)], [(1510, 355), (1610, 370), (1605, 442), (1580, 474), (1555, 474), (1553, 415), (1510, 398)], [(1612, 380), (1670, 375), (1680, 400), (1672, 460), (1700, 490), (1735, 478), (1740, 520), (1718, 524), (1655, 505), (1636, 470), (1612, 440)], [(1735, 470), (1850, 500), (1838, 560), (1828, 582), (1800, 580), (1750, 540)])
lu = org @ np.array([.3, .59, .11]); a = np.clip((178 - lu) / 32, 0, 1) * LEAF * wallm; a = blur(a, .6)[..., None]; o = o * (1 - a) + org * a
k = (beam | win)[..., None]; out = np.where(k, out, o); g = mask([(1189, 449), (1219, 463), (1219, 487), (1189, 472)]); ys, xs = np.nonzero(g); out[ys, xs] = org[ys + 15, xs + 30]
q = Image.new('L', (W * 2, H * 2)); ImageDraw.Draw(q).line([(x * 2, y * 2) for x, y in [(1153, 465), (1160, 477), (1170, 483.5), (1180, 482), (1189, 477), (1189, 452)]], fill=255, width=5, joint='curve'); q = np.asarray(q.resize((W, H), Image.LANCZOS)).astype(float)[..., None] / 255; out = out * (1 - q) + np.array([72, 40, 34.]) * q
def edge(x0, x1, c0, c1):                                            # 前緣木框：隔間柱子擋住的地方從旁邊平移
    n = c1 - c0
    for x in range(x0, x1): t = (x - x0) % (2 * n); s = c0 + (t if t < n else 2 * n - 1 - t); b = OY + 2 * N * TB - abs(OX - x) * .5; q = OY + 2 * N * TB - abs(OX - s) * .5; a = np.arange(-14, 26); out[np.clip((b + a).round().astype(int), 0, H - 1), x] = org[np.clip((q + a).round().astype(int), 0, H - 1), s]
edge(1430, 1500, 1650, 1721)
e = Image.new('L', (W * 2, H * 2)); q = [(int(x) * 2, int(y) * 2) for x, y in OUT[:, 0]]; ImageDraw.Draw(e).line(q + q[:2], fill=255, width=7, joint='curve'); e = np.asarray(e.resize((W, H), Image.LANCZOS)).astype(float)[..., None] / 255; out = out * (1 - e) + np.array([84, 70, 66.]) * e
fl = (fu > -.02) & (fv > -.02) & (fu < N + .09) & (fv < N + .09) & (yy >= np.floor(base)); mn, mx = np.minimum(fu, fv), np.maximum(fu, fv); lw = lambda d, w: np.clip((w - d) / .9 + .5, 0, 1)
def finish(c):
    ao = np.exp(-mn.clip(0) / .55) * .2 + np.exp(-(N - mx).clip(0) / .3) * .08; c = c * (1 - ao)[..., None]; gl = np.exp(-(((fu - 4.3) / 2.6) ** 2 + ((fv - 4.2) / 3.) ** 2)) + .55 * np.exp(-(((fu - 6.5) / 3.) ** 2 + ((fv - 8.5) / 2.8) ** 2)); c = c * (1 + .06 * gl)[..., None]
    ei = lw(np.minimum(np.abs(N + .08 - fu), np.abs(N + .08 - fv)) * 72, 1.6)[..., None]; return lift(c * (1 - ei) + INK * ei)
def oak():
    bw, ln_ = .34, 3.6; r = np.random.default_rng(9); i = np.floor(fu / bw).astype(int) + 60; off = r.uniform(0, ln_, 200)[i]; j = np.floor((fv + off) / ln_).astype(int) + 9; tone = r.uniform(-1, 1, (200, 40))[i, np.clip(j, 0, 39)]
    g = cv2.GaussianBlur(r.normal(0, 1, (1400, 400)).astype(np.float32), (0, 0), sigmaX=12, sigmaY=1.); g /= g.std(); G = cv2.remap(g, ((fv * 34 + off * 90 + 80) % 398).astype(np.float32), ((fu / bw * 13 + i * 5) % 1398).astype(np.float32), cv2.INTER_LINEAR)
    c = np.array([203, 165, 121.])[None, None] * (1 + .05 * tone + .028 * G + .012 * noise(40))[..., None]; da = fu % bw; db = (fv + off) % ln_; e = np.maximum(lw(np.minimum(da, bw - da) * 72, .7), lw(np.minimum(db, ln_ - db) * 72, .7))[..., None] * .7; return finish(c * (1 - e) + np.array([112, 78, 52.]) * e)
Z = 2
class Pen:
    def __init__(s): s.im = Image.new('RGBA', (W * Z, H * Z)); s.d = ImageDraw.Draw(s.im)
    def face(s, pts, col, ink=3):
        q = [(x * Z, y * Z) for x, y in pts]; s.d.polygon(q, fill=tuple(int(min(255, c)) for c in col) + (255,))
        if ink: s.d.line(q + q[:2], fill=(82, 52, 34, 255), width=ink, joint='curve')
    def box(s, u0, v0, u1, v1, z0, z1, k=1.):
        c = np.array([238, 234, 226.]) * k; s.face([P(u0, v1, z1), P(u1, v1, z1), P(u1, v1, z0), P(u0, v1, z0)], c * .93); s.face([P(u1, v1, z1), P(u1, v0, z1), P(u1, v0, z0), P(u1, v1, z0)], c * .98); s.face([P(u0, v0, z1), P(u1, v0, z1), P(u1, v1, z1), P(u0, v1, z1)], np.minimum(c * 1.05, 252))
    def ln(s, p, col=(200, 154, 82), w=4): s.d.line([(x * Z, y * Z) for x, y in p], fill=tuple(col) + (255,), width=w, joint='curve')
    def slats(s, f, a, b, h0, h1, n):                                 # 直木板
        for q in np.linspace(a, b, n + 1): s.ln([f(q, h0), f(q, h1 if not callable(h1) else h1(q))], (172, 160, 148), 3)
    def pier(s, u0, v0, u1, v1, h): s.box(u0 - .04, v0 - .04, u1 + .04, v1 + .04, 0, 16); s.box(u0, v0, u1, v1, 16, h - 14); [s.ln([f(a + .1, 26), f(b - .1, 26), f(b - .1, h - 26), f(a + .1, h - 26), f(a + .1, 26)], (176, 164, 152), 3) for f, a, b in ((lambda a, z: P(a, v1, z), u0, u1), (lambda a, z: P(u1, a, z), v0, v1))]; s.box(u0 - .06, v0 - .06, u1 + .06, v1 + .06, h - 14, h, 1.04)
    def snow(s, u0, v0, u1, v1, z0, z1): s.face([P(u0, v1, z1), P(u1, v1, z1), P(u1, v1, z0), P(u0, v1, z0)], (214, 224, 234)); s.face([P(u1, v1, z1), P(u1, v0, z1), P(u1, v0, z0), P(u1, v1, z0)], (222, 231, 239)); s.face([P(u0, v0, z1), P(u1, v0, z1), P(u1, v1, z1), P(u0, v1, z1)], (246, 249, 252))
    def wood(s, u0, v0, u1, v1, z0, z1): s.face([P(u0, v1, z1), P(u1, v1, z1), P(u1, v1, z0), P(u0, v1, z0)], (134, 92, 60)); s.face([P(u1, v1, z1), P(u1, v0, z1), P(u1, v0, z0), P(u1, v1, z0)], (152, 106, 70)); s.face([P(u0, v0, z1), P(u1, v0, z1), P(u1, v1, z1), P(u0, v1, z1)], (178, 130, 90))
    def done(s): return s.im.resize((W, H), Image.LANCZOS)
p1 = Pen(); v0, v1 = 4.5, 4.92; p1.box(0, v0, 2.8, v1, 0, 88); p1.slats(lambda a, z: P(a, v1, z), .12, 2.6, 14, 88, 11); p1.box(0, v1 - .02, 2.8, v1 + .03, 0, 14, .97); p1.snow(-.02, v0 - .05, 2.82, v1 + .06, 88, 104); p1.pier(2.62, v0 - .1, 3.1, v1 + .08, 128)
p2 = Pen(); u0, u1 = 6.02, 6.46; t = np.linspace(0, 1, 14); pr = [(3.1 * q, 236 - 118 * (3 * q * q - 2 * q ** 3)) for q in t] + [(4.7, 116)]; hh = lambda v: float(np.interp(v, [a for a, _ in pr], [h for _, h in pr])); p2.face([P(u1, v, h) for v, h in pr] + [P(u1, 4.7, 0), P(u1, 0, 0)], (234, 229, 220)); p2.slats(lambda a, z: P(u1, a, z), .2, 4.4, 14, lambda q: hh(q) - 8, 18); p2.face([P(u1 + .04, 0, 14), P(u1 + .04, 4.7, 14), P(u1 + .04, 4.7, 0), P(u1 + .04, 0, 0)], (228, 222, 212))
p2.face([P(u0, a, h + 9) for a, h in pr] + [P(u1, a, h + 9) for a, h in pr[::-1]], (246, 249, 252)); p2.face([P(u1, a, h + 9) for a, h in pr] + [P(u1, a, h - 8) for a, h in pr[::-1]], (216, 226, 236)); p2.pier(u0 - .08, 4.5, u1 + .08, 4.98, 148)
p3 = Pen(); v0, v1 = 5.1, 5.5; p3.box(9.4, v0, 11, v1, 0, 96); p3.slats(lambda a, z: P(a, v1, z), 9.6, 10.7, 14, 96, 5); p3.box(9.4, v1 - .02, 11, v1 + .03, 0, 14, .97); p3.wood(9.3, v0 - .05, 11, v1 + .06, 96, 114); p3.pier(9.1, v0 - .08, 9.55, v1 + .08, 146); p3.wood(10.72, v0 - .08, 11.12, v1 + .08, 0, 132)
K = .75; CR = (24, 28, 1948, 1452); sz = lambda i: i.resize((round(i.width * K), round(i.height * K)), Image.LANCZOS); parts = [p.done() for p in (p1, p2, p3)]; q = np.asarray(parts[2]).astype(float); wd = (q[..., 0] - q[..., 2] > 40)[..., None]; sk_ = cv2.GaussianBlur(rng.randn(*q.shape[:2]).astype(np.float32), (0, 0), sigmaX=1.6, sigmaY=30); q[..., :3] = lift(q[..., :3] * (1 + wd * (sk_ / sk_.std() * .055)[..., None])); parts[2] = Image.fromarray(q.astype(np.uint8))      # 木柱的木紋
old = Image.open(os.path.join(A, 'home.webp')).convert('RGBA'); FM = sz(Image.fromarray((fl * 255).astype(np.uint8)).crop(CR)); room = sz(Image.fromarray(np.dstack([lift(out).astype(np.uint8), al])).crop(CR)); room.paste(old, (0, 0), FM.point(lambda v: 255 if v > 250 else 0)); room.save(os.path.join(A, 'home_c.webp'), quality=90, method=6)
FB = FM.getbbox(); floor = sz(Image.fromarray(oak().astype(np.uint8)).crop(CR)).convert('RGBA'); floor.putalpha(FM); floor = floor.crop(FB); floor.save(os.path.join(A, 'floor_o.webp'), quality=90, method=6); meta = dict(floor=[FB[0], FB[1]])
for k, p in zip(('hr1', 'hr2', 'hr3'), parts): b = p.getbbox(); b = (b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2); sz(p.crop(b)).save(os.path.join(A, k + '.webp'), quality=92, method=6); meta[k] = [b[0], b[1]]
print(json.dumps(meta)); AR = os.path.join(R, 'assets/art')
for k, s, b in [('sk_wc', room, (60, 300, 260, 500)), ('sk_fo', floor, (560, 380, 760, 580))]:
    q = s.crop(b).resize((112, 112), Image.LANCZOS); m = Image.new('L', (448, 448)); ImageDraw.Draw(m).rounded_rectangle((8, 8, 440, 440), 60, fill=255); m = m.resize((112, 112), Image.LANCZOS); c = Image.new('RGBA', (112, 112)); c.paste(q, (0, 0), m); d = Image.new('RGBA', (448, 448)); ImageDraw.Draw(d).rounded_rectangle((8, 8, 440, 440), 60, outline=(92, 58, 34, 255), width=16); c.alpha_composite(d.resize((112, 112), Image.LANCZOS)); c.quantize(200, method=Image.Quantize.FASTOCTREE).save(os.path.join(AR, k + '.png'), optimize=True)
# 雪屋家具圖集：黏在一起的用多邊形分開
a = np.asarray(src('595ccff7').convert('RGBA')).copy(); al2 = a[..., 3].astype(float); a[..., 3] = np.clip((al2 - 90) * 255 / 130, 0, 255); SH, SW = a.shape[:2]; C = {}
n0, lab0, st0, _ = cv2.connectedComponentsWithStats((a[..., 3] > 100).astype(np.uint8), connectivity=8)
pm = lambda *ps: (lambda m: ([ImageDraw.Draw(m).polygon(p, fill=255) for p in ps], np.asarray(m) > 0)[1])(Image.new('L', (SW, SH)))
def pick(m, src_=None, frac=.5):
    if not isinstance(m, np.ndarray): m = pm(m)
    b = (a if src_ is None else src_).copy(); ok = np.zeros(n0, bool); cnt = np.bincount(lab0[m], minlength=n0); ok[1:] = cnt[1:] > st0[1:, 4] * frac; big_ = [i for i in range(1, n0) if ok[i] and st0[i, 4] > 200]
    keep = cv2.dilate(np.isin(lab0, big_).astype(np.uint8), np.ones((3, 3))) > 0; keep |= np.isin(lab0, [i for i in range(1, n0) if ok[i]]); keep |= (src_ is not None); b[~(m & keep)] = 0; n_, l_, s_, _ = cv2.connectedComponentsWithStats((b[..., 3] > 40).astype(np.uint8), connectivity=8); b[np.isin(l_, [i for i in range(1, n_) if s_[i, 4] < 60 and (src_ is not None or frac < .1)])] = 0; i2 = Image.fromarray(b); return i2.crop(i2.getbbox())
bx = lambda x0, y0, x1, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]; Y_, X_ = np.mgrid[0:SH, 0:SW]; med = lambda *p: np.median(a[bx_(*p)][:, :3], 0); bx_ = lambda x0, y0, x1, y1: (Y_ >= y0) & (Y_ < y1) & (X_ >= x0) & (X_ < x1)
def paint(b, m, col, vary=4): b[m, :3] = np.clip(np.array(col) + rng.normal(0, vary, (m.sum(), 1)), 0, 255); b[m, 3] = 255
def ink(b, *ls, w=5, col=(48, 30, 22, 255)):
    q = Image.new('RGBA', (SW * 3, SH * 3)); [ImageDraw.Draw(q).line([(x * 3, y * 3) for x, y in l], fill=col, width=w, joint='curve') for l in ls]; o_ = Image.fromarray(b); o_.alpha_composite(q.resize((SW, SH), Image.LANCZOS)); return np.asarray(o_).copy()
own = lambda poly, frac=.1: np.isin(lab0, [i for i in range(1, n0) if (lab0[pm(poly)] == i).sum() > st0[i, 4] * frac])
# 盆栽（葉子縫裡的石頭去掉）、柴堆、壁爐（盆栽擋住的那角補石頭）
PL = pm([(325, 335), (350, 330), (375, 343), (380, 338), (385, 330), (400, 324), (405, 330), (399, 341), (397, 350), (394, 358), (400, 353), (406, 357), (409, 352), (419, 349), (421, 358), (413, 368), (408, 376), (405, 387), (412, 392), (419, 403), (418, 410), (405, 403), (408, 410), (406, 440), (325, 440)])
r_, g_, b_ = [a[..., i].astype(int) for i in range(3)]; gap = PL & (X_ > 386) & (Y_ < 394) & (r_ > g_ + 5) & (r_ - b_ < 46) & (r_ > 74) & (r_ < 175); gap = cv2.morphologyEx(gap.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2))) > 0; b = a.copy(); q = (X_ >= 386) & (X_ < 412) & (Y_ < 389) & (Y_ > 335) & ~((X_ > 396) & (Y_ < 347)); ys, xs = np.nonzero(q); b[ys, xs] = a[ys, 734 - xs]; m = own(bx(325, 335, 386, 440), .02) & (PL & ~gap) & ~((X_ >= 386) & (Y_ < 389)) | q; b[~m] = 0; C['y_plant'] = pick(m, b)      # 右半邊原本壓在壁爐上，用左半邊翻過來
LG = pm([(574, 262), (580, 252), (590, 245), (612, 240), (624, 240), (624, 222), (650, 208), (692, 208), (692, 320), (606, 320), (600, 317), (577, 307), (575, 290), (573, 272)]); a0 = a; a = ink(a, [(574.5, 266), (574.5, 288), (577.5, 306)]); C['y_logs'] = pick(LG, frac=.03); a = a0
b = a.copy(); q = dl(PL, 5) & pm([(390, 318), (433, 318), (433, 384), (427, 382), (390, 363)]); q |= pm([(390, 326), (405, 326), (405, 344), (421, 344), (429, 383), (390, 363)]); ys, xs = np.nonzero(q); b[ys, xs] = a[ys - 215, xs + 23]; b[ys, xs, 3] = 255; q = (dl(PL, 5) | (X_ < 432)) & pm([(388, 362), (427, 381), (446, 391), (446, 402), (388, 372)]); paint(b, q, med(436, 390, 442, 394)); q = pm([(390, 360), (430, 380), (430, 383), (390, 364)]); paint(b, q, (150, 130, 108)); m = own(bx(400, 40, 560, 300)) & bx_(326, 30, 606, 410) & ~LG & ~PL | pm([(390, 318), (433, 318), (433, 384), (446, 391), (446, 401), (388, 372)]); b = ink(b, [(389.5, 318), (389.5, 371.5), (448, 401.5)], [(389.5, 363), (432, 384)]); C['y_fire'] = pick(m, b)
# 沙發、茶几
TE = pm([(520, 370), (620, 370), (620, 418), (640, 430), (654, 440), (656, 430), (662, 426), (682, 426), (689, 432), (688, 444), (686, 456), (696, 463), (724, 470), (724, 566), (520, 566)]); b = a.copy(); b[(X_ > 560) & (X_ < 640) & (Y_ < 381.5 + np.abs(X_ - 598) * .5) & (Y_ < 410), 3] = 0; b[bx_(650, 420, 694, 446) & (b_ >= g_ - 3) & (r_ > g_ + 18), 3] = 0; HL = [(655.5, 447), (656, 437), (661, 431), (669, 429), (679, 430), (686, 434.5), (688, 443), (686.5, 450)]; b = ink(b, HL, w=11); b = ink(b, HL, w=5, col=(122, 80, 54, 255)); C['y_tea'] = pick(TE & ~own(bx(365, 458, 540, 612), .9) , b, frac=.02)
b = a.copy(); q = pm([(648, 405), (692, 425), (692, 441), (648, 417)]) & dl(TE, 3); paint(b, q, (100, 40, 46)); b = ink(b, [(648, 417), (692, 441)]); C['y_sofa'] = pick((own(bx(700, 300, 800, 400), .02) & bx_(622, 290, 852, 500) & ~TE) | q, b)
# 爐子、料理台（爐子和鍋子擋住的那角補起來）
SV = pm([(860, 58), (936, 58), (936, 212), (934, 224), (940, 222), (943, 214), (952, 210), (955, 207), (964, 208), (968, 213), (976, 217), (980, 213), (987, 217), (985, 224), (979, 231), (979, 235), (1002, 246), (1004, 251), (1000, 255), (999, 314), (1003, 322), (1007, 331), (1000, 336), (990, 331), (990, 338), (940, 375), (860, 375)]); C['y_stove'] = pick(SV & ~bx_(934, 196, 944, 210) & ~(bx_(934, 196, 992, 240) & (r_ - b_ < 45) & (g_ > 105) & ((X_ < 948) | (X_ > 970) | (Y_ < 211))) & ~bx_(948, 200, 955, 211), frac=.03)
b = a.copy(); hid = dl(SV, 5); T1, T2, T3 = pm([(948, 206), (972, 194), (1016, 214), (1016, 240)]), pm([(948, 206), (1015, 239.5), (1015, 247), (948, 213.5)]), pm([(952, 215), (1015, 247), (1015, 320), (952, 288)]); md = lambda m: np.median(a[m & ~hid][:, :3], 0); c2, c3 = md(T2 & (X_ > 994) & (X_ < 1011)), np.array(med(1004, 262, 1013, 305)); paint(b, T1 & (hid | (X_ < 960)), med(986, 212, 996, 221), 1); paint(b, T2 & (X_ < 996), c2, 1); paint(b, T3 & hid, c3, 1)
b = ink(b, [(975, 193.5), (948, 206), (948, 213.5), (952, 215.5), (952, 288), (1013, 318.5)], [(948, 213.5), (1000, 239.5)]); C['y_counter'] = pick(((own(bx(1020, 150, 1130, 300), .02) & bx_(930, 130, 1145, 325) & ~SV) | T1 | T2 | T3 | pm([(946, 205), (976, 191), (976, 196)])) & (X_ > 946) & ~((X_ < 1012) & (Y_ > 289.6 + (X_ - 952) * .5)), b)
# 書櫃、陶甕
PO = pm([(940, 412), (975, 412), (978, 448), (986, 449), (993, 455), (992, 466), (996, 476), (999, 488), (994, 505), (980, 520), (940, 520)]); C['y_pot'] = pick(PO, frac=.03); b = a.copy(); q = pm([(986.5, 444), (1000, 450), (1000, 477), (986.5, 469)]) & dl(PO, 5); paint(b, q, med(990, 418, 1002, 445)); b = ink(b, [(986.5, 440), (986.5, 469.5), (1000, 476.5)]); C['y_books'] = pick((own(bx(1010, 340, 1130, 490), .02) & bx_(980, 325, 1140, 505) & ~PO & ~((X_ < 1001) & (Y_ > 470.6 + (X_ - 986.5) * .5))) | q, b)
# 床頭櫃、書桌（右邊桌腳用左邊那支翻過來）
NI = pm([(1201, 616), (1206, 612), (1234, 598), (1234, 555), (1272, 555), (1272, 600), (1302, 616), (1302, 735), (1200, 735), (1200, 668), (1206, 664), (1207, 626), (1201, 621)]); C['y_night'] = pick(NI, frac=.03)
b = a.copy(); D_ = own(bx(1000, 520, 1190, 700), .02) & bx_(984, 485, 1232, 718) & ~NI; b[~D_] = 0; leg = a[628:684, 988:1012][:, ::-1].copy(); y0, x0 = 593, 2210 - 1011; t = b[y0:y0 + 56, x0:x0 + 24]; k = t[..., 3] < 200; t[k] = leg[k]; b[640:, 1150:1199] = 0; C['y_desk'] = pick(bx_(984, 485, 1232, 718), b)
for k, b in dict(y_dine=(46, 450, 338, 724), y_robe=(1164, 236, 1314, 520), y_bag=(904, 650, 980, 730), y_rug=(554, 608, 770, 726), y_mat=(372, 636, 516, 720), y_lamp=(608, 48, 668, 162), y_pine=(208, 50, 266, 160), y_wreath=(282, 88, 367, 182), y_shelf=(718, 54, 852, 210), y_uten=(719, 172, 848, 294), y_herbs=(968, 44, 1048, 152), y_pans=(1060, 34, 1164, 156), y_paint=(1174, 68, 1303, 228)).items(): C[k] = pick(bx(*b))
C['y_bed'] = pick(bx(40, 120, 345, 412), frac=.97); C['y_arm'] = pick(bx(365, 458, 540, 612), frac=.97)
# 結霜小窗：從完成圖切
w = Image.new('L', (W * 2, H * 2)); ImageDraw.Draw(w).polygon([(x * 2, y * 2) for x, y in [(127, 597), (130, 592), (206, 552), (213, 552), (217, 556), (216, 568), (212, 573), (212, 708), (219, 711), (219, 720), (215, 727), (136, 765), (130, 764), (126, 760), (126, 749), (131, 744), (131, 611), (127, 607)]], fill=255); w = w.resize((W, H), Image.LANCZOS); q = Image.fromarray(np.dstack([org.astype(np.uint8), np.asarray(w)])); q = q.crop(q.getbbox()); C['y_window'] = q.resize((round(q.width * .75), round(q.height * .75)), Image.LANCZOS)
X = Y = row = 0; pos = {}; at = Image.new('RGBA', (1024, 2000))
for k, i2 in sorted(C.items(), key=lambda t: -t[1].height):
    if X + i2.width + 2 > 1024: X = 0; Y += row + 2; row = 0
    at.paste(i2, (X, Y)); pos[k] = [X, Y, i2.width, i2.height]; X += i2.width + 2; row = max(row, i2.height)
at = at.crop((0, 0, 1024, Y + row)); at.save(os.path.join(R, 'assets/pack/homefurn3.webp'), quality=92, method=6); f = os.path.join(R, 'js/homefurn.js'); t = [l for l in open(f, encoding='utf8').read().splitlines() if not l.startswith('PACK.home3')]; open(f, 'w', encoding='utf8').write('\n'.join(t) + '\nPACK.home3 = ' + json.dumps(pos) + ';\n'); print(at.size, pos)
