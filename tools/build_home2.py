"""高級裝潢：從使用者給的「家的升級版」完成圖做出兩種牆、兩種地板（家具擦掉、遮住的地方補好），再切高級家具圖集。
用法：python3 -I tools/build_home2.py <上傳資料夾> <遊戲資料夾> [預覽資料夾]　　座標和 build_home.py 完全一樣"""
import sys, os, json, glob
import numpy as np, cv2
from PIL import Image, ImageDraw
U, R = sys.argv[1:3]; A = os.path.join(R, 'assets/shop'); src = lambda k: Image.open(glob.glob(os.path.join(U, k + '*'))[0]); PV = sys.argv[3] if len(sys.argv) > 3 else None
rng = np.random.RandomState(5); im = src('ea909fbe').convert('RGB').crop((180, 10, 1170, 750)).resize((1980, 1480), Image.LANCZOS); W, H = im.size; org = np.asarray(im).astype(float); yy, xx = np.mgrid[0:H, 0:W].astype(float)
OX, OY, TA, TB, N = 985, 485, 80, 40, 11; P = lambda u, v, h=0: (OX + (u - v) * TA, OY + (u + v) * TB - h)
fu = ((xx - OX) / TA + (yy - OY) / TB) / 2; fv = ((yy - OY) / TB - (xx - OX) / TA) / 2; base = OY + np.abs(OX - xx) * .5; ht = base - yy; ss = np.abs(xx - OX)
def mask(*ps):
    m = Image.new('L', (W, H)); d = ImageDraw.Draw(m); [d.polygon([tuple(q) for q in p], fill=255) for p in ps]; return np.asarray(m) > 0
blur = lambda a, s: cv2.GaussianBlur(a.astype(np.float32), (0, 0), s); noise = lambda s: (lambda n: n / (n.std() + 1e-6))(blur(rng.randn(H, W), s)); INK = np.array([70, 40, 26.]); GOLD = np.array([206, 160, 84.])
ff = np.zeros((H + 2, W + 2), np.uint8); o8 = np.asarray(im).copy()
for p in ((3, 3), (W - 4, 3), (3, H - 4), (W - 4, H - 4)): cv2.floodFill(o8, ff, p, 0, (4,) * 3, (4,) * 3, 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8))
al = cv2.morphologyEx(np.where(cv2.dilate(ff[1:-1, 1:-1], np.ones((3, 3))) > 0, 0, 255).astype(np.uint8), cv2.MORPH_OPEN, np.ones((7, 7))); al = cv2.morphologyEx(al, cv2.MORPH_CLOSE, np.ones((9, 9)))
c_, _ = cv2.findContours(al, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); OUT = cv2.approxPolyDP(max(c_, key=cv2.contourArea), 7, True); al = np.zeros_like(al); cv2.fillPoly(al, [OUT], 255); al = cv2.GaussianBlur(cv2.erode(al, np.ones((3, 3))), (0, 0), .8)      # 外緣拉直
out = org.copy(); top = lambda x: 75 + abs(OX - x) * .512
# 簷口和上面的大理石邊：藤蔓、煙囪擋住的地方從乾淨的那段平移過來
def strip(x0, x1, c0, c1, up=30, dn=52):
    n = c1 - c0
    for x in range(x0, x1):
        t = (x - x0) % (2 * n); s = c0 + (t if t < n else 2 * n - 1 - t); y0 = int(round(top(x))); z0 = int(round(top(s))); a = np.arange(-up, dn); out[np.clip(y0 + a, 0, H - 1), x] = org[np.clip(z0 + a, 0, H - 1), s]
strip(92, 120, 745, 962, 52, -6); strip(118, 588, 745, 962); strip(1024, 1150, 1152, 1350, 40); strip(1360, 1447, 1152, 1350, 40); strip(1492, 1846, 1152, 1350, 40); strip(1846, 1870, 1152, 1350, 44, -4)
beam = mask([(585, 240), (727, 306), (727, 352), (690, 356), (668, 352), (650, 364), (636, 384), (627, 410), (627, 560), (585, 560)], [(1351, 362), (1466, 312), (1495, 318), (1495, 520), (1447, 520), (1447, 462), (1438, 432), (1424, 412), (1404, 402), (1351, 402)])
win = mask([(1143, 226), (1165, 230), (1352, 322), (1352, 346), (1341, 350), (1341, 552), (1294, 549), (1290, 512), (1218, 478), (1198, 468), (1192, 484), (1150, 471), (1157, 380), (1160, 262), (1143, 252)])
# 遮罩邊緣沾到的舊壁紙（米色、連著邊界的）去掉，窗玻璃有窗框隔著不會被吃掉
def trim(m):
    cream = (org[..., 0] > 205) & (org[..., 1] > 172) & (org[..., 2] > 118) & (org[..., 0] - org[..., 2] < 105) & m; n, l = cv2.connectedComponents(cream.astype(np.uint8), connectivity=4); rim = m & ~(cv2.erode(m.astype(np.uint8), np.ones((5, 5))) > 0); bad = np.isin(l, [i for i in np.unique(l[rim & cream]) if i]); q = m & ~(cv2.dilate(bad.astype(np.uint8), np.ones((3, 3))) > 0); return cv2.morphologyEx(q.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5))) > 0
beam, win = trim(beam), trim(win); out[beam | win] = org[beam | win]
def post(x0, x1, ya, yb, y0):
    for x in range(x0, x1):
        b = int(OY + abs(OX - x) * .5) + 3; n = yb - ya
        for y in range(y0, b): t = (y - y0) % (2 * n); out[y, x] = org[ya + (t if t < n else 2 * n - 1 - t), x]
        for y in range(b - 15, b - 1): out[y, x] = np.array([150, 98, 58.]) * (1.1 if y == b - 14 else 1)
        out[b - 16, x] = out[b - 2:b + 1, x] = INK
post(586, 628, 450, 540, 540); post(968, 1002, 135, 200, 200); post(1446, 1493, 492, 512, 512)
PIL = (xx < 120) | (xx > 1846)                                      # 兩端的大理石柱照原圖
wallm = (ht > 0) & (yy > 75 + ss * .512 + 50) & ~PIL & ~beam & ~win & ~((xx >= 586) & (xx < 628)) & ~((xx >= 968) & (xx < 1002)) & ~((xx >= 1446) & (xx < 1493))
bays = [(120, 586), (628, 968), (1002, 1446), (1493, 1847)]; mott, fine, big = noise(26), noise(1.2), noise(70); HC = 125
# 緞紋：菱形骨架裡一朵卷草，畫一格再鋪滿
def damask(tw=72, th=108, z=4):
    m = Image.new('L', (tw * z, th * z)); d = ImageDraw.Draw(m)
    def flower(cx, cy):
        g = lambda dx, dy: ((cx + dx) * z, (cy + dy) * z); ov = lambda x, y, a, b: d.ellipse([g(x - a, y - b), g(x + a, y + b)], fill=255)
        t = np.linspace(0, 1, 30); L = [(-13 * np.sin(np.pi * q) * (1 - .35 * q), 24 - 50 * q) for q in t]; d.polygon([g(*p) for p in L] + [g(-x, y) for x, y in L[::-1]], fill=255); L = [(-7 * np.sin(np.pi * q), 15 - 30 * q) for q in t]; d.polygon([g(*p) for p in L] + [g(-x, y) for x, y in L[::-1]], fill=0); ov(0, 2, 3, 7)
        for s in (-1, 1):
            for x, y, r, a0, a1 in ((13, 18, 8, 150, 420), (17, -4, 7, 100, 380), (9, -26, 5, 60, 340)): d.arc([g(s * x - r, y - r), g(s * x + r, y + r)], *((a0, a1) if s > 0 else (180 - a1, 180 - a0)), fill=255, width=3 * z)
            ov(s * 13, 19, 2.4, 2.4); ov(s * 24, 9, 2, 4)
        ov(0, 31, 3, 4); ov(0, -33, 2.4, 5)
    for cx, cy in ((tw / 2, th / 2), (0, 0), (tw, 0), (0, th), (tw, th)): flower(cx, cy)
    return np.asarray(m.resize((tw, th), Image.LANCZOS)).astype(np.float32) / 255
D = damask()
def lift(c): return np.clip(c, 0, 255)
def frame(o, x0, x1, h0, h1, col, w=2.2, curl=0):                    # 沿著牆面的方框，角落可以加卷花
    d = Image.new('L', (W * 2, H * 2)); q = ImageDraw.Draw(d); p = lambda x, h: (x * 2, (OY + abs(OX - x) * .5 - h) * 2); q.line([p(x0, h0), p(x1, h0), p(x1, h1), p(x0, h1), p(x0, h0), p(x1, h0)], fill=255, width=int(w * 2), joint='curve')
    if curl:
        for x, sx in ((x0, 1), (x1, -1)):
            for h, sh in ((h0, 1), (h1, -1)):
                for dx, dh, r in ((8, 8, 7), (20, 5, 5), (5, 20, 5), (31, 4, 3), (4, 31, 3)): cx, cy = p(x + sx * dx, h + sh * dh); q.ellipse([cx - r * 2, cy - r * 2, cx + r * 2, cy + r * 2], outline=255, width=5)
    a = np.asarray(d.resize((W, H), Image.LANCZOS)).astype(float)[..., None] / 255 * wallm[..., None]; o[:] = o * (1 - a) + np.array(col, float) * a
def wall(kind):
    o = out.copy(); dk = kind == 'a'; m = wallm & (ht > HC)
    if dk:
        a = cv2.remap(D, (ss % 72).astype(np.float32), ((-ht) % 108).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)[..., None]; t = np.array([246, 232, 202.]) * (1 - a) + np.array([236, 211, 161.]) * a
    else: t = np.broadcast_to(np.array([243, 238, 226.]), org.shape)
    t = t * (1 + .012 * mott + .01 * big + .006 * fine)[..., None]; e = cv2.distanceTransform((m | (wallm & (ht > HC - 6))).astype(np.uint8), cv2.DIST_L2, 5); t = t * (1 - np.clip(1 - e / 20, 0, 1) ** 2 * .2)[..., None]; o[m] = t[m]
    w0 = np.array([132, 82, 50.]) if dk else np.array([236, 229, 214.]); g = noise(1.1); m = wallm & (ht <= HC); c = w0[None, None] * (1 + (.03 if dk else .008) * g + .02 * mott)[..., None]
    rail = ht > HC - 12; foot_ = ht < 15; c[rail] = (w0 * 1.24 if dk else GOLD * 1.12)[None]; c[foot_] = (w0 * 1.16 if dk else np.array([222, 212, 193.]))[None]
    for h in (HC - .8, HC - 12.5, 15.5, .8): c[np.abs(ht - h) < 1.1] = INK if dk else np.array([128, 92, 56.])
    o[m] = c[m]
    for x0, x1 in bays:
        n = max(1, round((x1 - x0) / 96)); w = (x1 - x0) / n
        for i in range(n):
            a, b = x0 + i * w + 11, x0 + (i + 1) * w - 11; frame(o, a, b, 28, 100, INK if dk else [150, 112, 66], 1.6); frame(o, a + 5, b - 5, 33, 95, w0 * 1.42 if dk else GOLD, 2)
        if not dk:
            n = max(1, round((x1 - x0) / 170)); w = (x1 - x0) / n; hi = 485 - 75 - 50 - 14 - max(abs(OX - x0), abs(OX - x1)) * .012
            for i in range(n):
                a, b = x0 + i * w + 16, x0 + (i + 1) * w - 16; frame(o, a, b, HC + 18, hi, [196, 150, 78], 2.6, 1); frame(o, a + 7, b - 7, HC + 25, hi - 7, [222, 192, 134], 1.2)
    # 牆前面的東西重新蓋回去（窗、窗簾、橫樑）
    k = (beam | win)[..., None]; o = np.where(k, out, o); e = Image.new('L', (W * 2, H * 2)); q = [(int(x) * 2, int(y) * 2) for x, y in OUT[:, 0]]; ImageDraw.Draw(e).line(q + q[:2], fill=255, width=16, joint='curve'); e = np.asarray(e.resize((W, H), Image.LANCZOS)).astype(float)[..., None] / 255; return o * (1 - e) + INK * e
# 前緣木框：盆栽、書桌擋住的地方從旁邊平移
def edge(x0, x1, c0, c1):
    sg = .5 if x0 < OX else -.5; n = c1 - c0
    for x in range(x0, x1):
        t = (x - x0) % (2 * n); s = c0 + (t if t < n else 2 * n - 1 - t); b = OY + (2 * N * TB) - abs(OX - x) * .5; q = OY + (2 * N * TB) - abs(OX - s) * .5; a = np.arange(-14, 26); out[np.clip((b + a).round().astype(int), 0, H - 1), x] = org[np.clip((q + a).round().astype(int), 0, H - 1), s]
edge(470, 585, 330, 462); edge(900, 985, 800, 895); edge(985, 1512, 1530, 1800)
fl = (fu > -.02) & (fv > -.02) & (fu < N + .09) & (fv < N + .09) & (yy >= np.floor(base)); mn, mx = np.minimum(fu, fv), np.maximum(fu, fv); lw = lambda d, w: np.clip((w - d) / .9 + .5, 0, 1)
def finish(c):
    ao = np.exp(-mn.clip(0) / .55) * .24 + np.exp(-(N - mx).clip(0) / .3) * .1; c = c * (1 - ao)[..., None]; gl = np.exp(-(((fu - 4.3) / 2.6) ** 2 + ((fv - 4.2) / 3.) ** 2)) + .55 * np.exp(-(((fu - 6.5) / 3.) ** 2 + ((fv - 8.5) / 2.8) ** 2)); c = c * (1 + .08 * gl)[..., None] + gl[..., None] * np.array([9, 7, 2.])
    ei = lw(np.minimum(np.abs(N + .08 - fu), np.abs(N + .08 - fv)) * 72, 1.6)[..., None]; return lift(c * (1 - ei) + INK * ei)
def herring():
    w, n = .3, 4; a, b = fu / w, fv / w; i, j = np.floor(a).astype(int), np.floor(b).astype(int); t = (i - j) % (2 * n); hz = t < n; I, J = np.where(hz, i - t, i), np.where(hz, j, j + t - n); pos = np.where(hz, t + a - i, 2 * n - 1 - t + b - j); cr = np.where(hz, b - j, a - i)
    bd = mn.clip(0) < .62; bd |= mx > N - .62; ou = np.minimum(fu, N - fu) < np.minimum(fv, N - fv); L = 2.6; q = np.where(ou, fv, fu); r = np.where(ou, np.minimum(fu, N - fu), np.minimum(fv, N - fv)); I = np.where(bd, np.floor(q / L).astype(int) + 60, I); J = np.where(bd, np.floor(r / .31).astype(int) + 60 * ou, J); pos = np.where(bd, (q / L % 1) * n, pos); cr = np.where(bd, r / .31 % 1, cr)
    T = rng.uniform(-1, 1, (128, 128)); tn = T[I % 128, J % 128]; hu = T[(I * 7 + 3) % 128, (J * 5 + 11) % 128]; gn = cv2.GaussianBlur(rng.randn(1000, 1000).astype(np.float32), (0, 0), sigmaX=20, sigmaY=1.1); gn /= gn.std(); gr = cv2.remap(gn, ((pos * 30 + tn * 300 + 400) % 999).astype(np.float32), ((cr * 26 + hu * 300 + 400) % 999).astype(np.float32), cv2.INTER_LINEAR)
    c = np.array([188, 126, 74.]) * (1 + .1 * tn + .045 * gr + np.where(hz & ~bd, .035, -.02))[..., None] + hu[..., None] * np.array([4, 0, -4.]); e = np.maximum(lw(np.minimum(cr, 1 - cr) * w * 72, .8), lw(np.minimum(pos, n - pos) * w * 72, .8))[..., None] * .75; c = c * (1 - e) + np.array([98, 56, 32.]) * e
    ins = np.minimum(mn, N - mx)
    for d, w_, col in ((.62, 2.6, GOLD * 1.08), (.62 + .06, .7, INK), (.62 - .06, .7, INK), (.84, 1.2, GOLD * 1.05)): e = lw(np.abs(ins - d) * 72, w_)[..., None]; c = c * (1 - e) + col * e
    for a, b in ((.84, .84), (.84, N - .84), (N - .84, .84), (N - .84, N - .84)): d = np.abs(fu - a) + np.abs(fv - b); e = lw((d - .17) * 72, 1)[..., None]; c = c * (1 - e) + INK * e; e = lw((d - .13) * 72, 1)[..., None]; c = c * (1 - e) + GOLD * 1.15 * e
    return finish(c)
def marble():
    z = 1000; f = sum(cv2.GaussianBlur(rng.randn(z, z).astype(np.float32), (0, 0), s) * s * k for s, k in ((40, 1), (18, .5), (7, .22))); f /= f.std(); f2 = np.roll(f.T, 331, 0); vein = np.exp(-np.abs(f) * 26) * .8 + np.exp(-np.abs(f2 - .3) * 40) * .45; vein = cv2.GaussianBlur(vein, (0, 0), .8); I, J = np.floor(fu).astype(int), np.floor(fv).astype(int); T = rng.uniform(0, 1, (64, 64)); tn = T[I % 64, J % 64]; ox, oy = T[(I + 9) % 64, J % 64] * 700, T[I % 64, (J + 9) % 64] * 700
    sm = lambda a: cv2.remap(a.astype(np.float32), ((fu % 1 * 88 + ox) % (z - 1)).astype(np.float32), ((fv % 1 * 88 + oy) % (z - 1)).astype(np.float32), cv2.INTER_LINEAR); v = sm(vein)[..., None] * .42; c = np.array([236, 229, 215.]) * (1 + .035 * (tn - .5) + .012 * sm(f))[..., None]; c = c * (1 - v) + np.array([196, 180, 158.]) * v
    ru, rv = np.abs(fu - np.round(fu)), np.abs(fv - np.round(fv)); e = lw(np.minimum(ru, rv) * 72, .9)[..., None] * .8; c = c * (1 - e) + np.array([170, 140, 104.]) * e; d = ru + rv; e = lw((d - .15) * 72, 1)[..., None]; c = c * (1 - e) + np.array([128, 86, 50.]) * e; e = lw((d - .115) * 72, 1)[..., None]; c = c * (1 - e) + GOLD * 1.06 * e; return finish(c)
# 矮隔間牆：大理石＋金框，外形和基本款一樣
Z = 2
class Pen:
    def __init__(s): s.im = Image.new('RGBA', (W * Z, H * Z)); s.d = ImageDraw.Draw(s.im)
    def face(s, pts, col, ink=3):
        q = [(x * Z, y * Z) for x, y in pts]; s.d.polygon(q, fill=tuple(int(min(255, c)) for c in col) + (255,))
        if ink: s.d.line(q + q[:2], fill=(82, 52, 34, 255), width=ink, joint='curve')
    def box(s, u0, v0, u1, v1, z0, z1, k=1.):
        c = np.array([240, 232, 217.]) * k; s.face([P(u0, v1, z1), P(u1, v1, z1), P(u1, v1, z0), P(u0, v1, z0)], c * .93); s.face([P(u1, v1, z1), P(u1, v0, z1), P(u1, v0, z0), P(u1, v1, z0)], c * .98); s.face([P(u0, v0, z1), P(u1, v0, z1), P(u1, v1, z1), P(u0, v1, z1)], np.minimum(c * 1.05, 252))
    def ln(s, p, col=(200, 154, 82), w=4): s.d.line([(x * Z, y * Z) for x, y in p], fill=tuple(col) + (255,), width=w, joint='curve')
    def rect(s, f, a, b, h0, h1): s.ln([f(a, h0), f(b, h0), f(b, h1), f(a, h1), f(a, h0), f(b, h0)]); k = .09; s.ln([f(a + k, h0 + 7), f(b - k, h0 + 7), f(b - k, h1 - 7), f(a + k, h1 - 7), f(a + k, h0 + 7)], (224, 198, 146), 2)
    def pier(s, u0, v0, u1, v1, h): s.box(u0 - .04, v0 - .04, u1 + .04, v1 + .04, 0, 16); s.box(u0, v0, u1, v1, 16, h - 14); s.rect(lambda a, z: P(a, v1, z), u0 + .1, u1 - .1, 26, h - 26); s.rect(lambda a, z: P(u1, a, z), v0 + .1, v1 - .1, 26, h - 26); s.box(u0 - .06, v0 - .06, u1 + .06, v1 + .06, h - 14, h, 1.03)
    def done(s): return s.im.resize((W, H), Image.LANCZOS)
p1 = Pen(); v0, v1 = 4.5, 4.92; p1.box(0, v0, 2.8, v1, 0, 88); p1.box(0, v1 - .02, 2.8, v1 + .03, 0, 14, .95); [p1.rect(lambda a, z: P(a, v1, z), a, b, 24, 78) for a, b in ((.15, 1.25), (1.42, 2.5))]; p1.box(-.02, v0 - .05, 2.82, v1 + .06, 88, 106, 1.03); p1.pier(2.62, v0 - .1, 3.1, v1 + .08, 128)
p2 = Pen(); u0, u1 = 6.02, 6.46; t = np.linspace(0, 1, 14); prof = [(3.1 * q, 236 - 118 * (3 * q * q - 2 * q ** 3)) for q in t] + [(4.7, 116)]; p2.face([P(u1, v, h) for v, h in prof] + [P(u1, 4.7, 0), P(u1, 0, 0)], (236, 228, 213)); p2.face([P(u1 + .04, 0, 14), P(u1 + .04, 4.7, 14), P(u1 + .04, 4.7, 0), P(u1 + .04, 0, 0)], (226, 216, 198))
[p2.rect(lambda a, z: P(u1, a, z), a, b, 24, h) for a, b, h in ((.2, 1.15, 158), (1.35, 2.35, 112), (2.55, 3.4, 92), (3.6, 4.4, 92))]; pr = prof
p2.face([P(u0, a, h + 6) for a, h in pr] + [P(u1, a, h + 6) for a, h in pr[::-1]], (250, 246, 238)); p2.face([P(u1, a, h + 6) for a, h in pr] + [P(u1, a, h - 8) for a, h in pr[::-1]], (243, 236, 224)); p2.ln([P(u1, a, h - 12) for a, h in pr], w=3); p2.pier(u0 - .08, 4.5, u1 + .08, 4.98, 148)
p3 = Pen(); v0, v1 = 5.1, 5.5; p3.box(9.4, v0, 11, v1, 0, 96); p3.box(9.4, v1 - .02, 11, v1 + .03, 0, 14, .95); p3.rect(lambda a, z: P(a, v1, z), 9.68, 10.6, 24, 84); p3.box(9.3, v0 - .05, 11, v1 + .06, 96, 114, 1.03); p3.pier(9.1, v0 - .08, 9.55, v1 + .08, 146); p3.pier(10.72, v0 - .08, 11.12, v1 + .08, 132)
K = .75; CR = (24, 28, 1948, 1452); sz = lambda i: i.resize((round(i.width * K), round(i.height * K)), Image.LANCZOS); parts = [p.done() for p in (p1, p2, p3)]
old = Image.open(os.path.join(A, 'home.webp')).convert('RGBA'); FM = sz(Image.fromarray((fl * 255).astype(np.uint8)).crop(CR)); walls, floors = {}, {}
for k in 'ab':
    w = sz(Image.fromarray(np.dstack([lift(wall(k)).astype(np.uint8), al])).crop(CR)); w.paste(old, (0, 0), FM.point(lambda v: 255 if v > 250 else 0)); w.save(os.path.join(A, f'home_{k}.webp'), quality=90, method=6); walls[k] = w      # 牆換了，地板先是基本款
FB = FM.getbbox(); meta = dict(floor=[FB[0], FB[1]])
for k, f in (('w', herring()), ('m', marble())): q = sz(Image.fromarray(f.astype(np.uint8)).crop(CR)).convert('RGBA'); q.putalpha(FM); q = q.crop(FB); q.save(os.path.join(A, f'floor_{k}.webp'), quality=90, method=6); floors[k] = q
for k, p in zip(('hq1', 'hq2', 'hq3'), parts): b = p.getbbox(); b = (b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2); sz(p.crop(b)).save(os.path.join(A, k + '.webp'), quality=92, method=6); meta[k] = [b[0], b[1]]
print(json.dumps(meta))
if PV:
    for i, (a, b) in enumerate((('a', 'w'), ('b', 'm'))): t = Image.new('RGBA', old.size, (47, 32, 25, 255)); t.alpha_composite(walls[a]); t.alpha_composite(floors[b], (FB[0], FB[1])); [t.alpha_composite(sz(p.crop(CR))) for p in (parts[1], parts[0], parts[2])]; t.convert('RGB').save(os.path.join(PV, f'hp_{i}.png'))
# 商店用的小圖：牆、地板各切一塊
AR = os.path.join(R, 'assets/art')
for k, s, b in [('sk_w0', old, (800, 110, 1000, 310)), ('sk_wa', walls['a'], (200, 290, 400, 490)), ('sk_wb', walls['b'], (100, 330, 300, 530)), ('sk_f0', old, (600, 560, 800, 760)), ('sk_fw', floors['w'], (560, 380, 760, 580)), ('sk_fm', floors['m'], (560, 380, 760, 580))]:
    q = s.crop(b).resize((112, 112), Image.LANCZOS); m = Image.new('L', (448, 448)); ImageDraw.Draw(m).rounded_rectangle((8, 8, 440, 440), 60, fill=255); m = m.resize((112, 112), Image.LANCZOS); c = Image.new('RGBA', (112, 112)); c.paste(q, (0, 0), m); d = Image.new('RGBA', (448, 448)); ImageDraw.Draw(d).rounded_rectangle((8, 8, 440, 440), 60, outline=(92, 58, 34, 255), width=16); c.alpha_composite(d.resize((112, 112), Image.LANCZOS)); c.quantize(200, method=Image.Quantize.FASTOCTREE).save(os.path.join(AR, k + '.png'), optimize=True)
# 高級家具圖集
a = np.asarray(src('306b5f11').convert('RGBA')).copy(); n, lab, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 150).astype(np.uint8), connectivity=4); C = {}
# 料理台上方那層架子和檯面黏在一起，用更高的門檻分開後還給層架
n2, l2, s2, _ = cv2.connectedComponentsWithStats((a[..., 3] > 235).astype(np.uint8), connectivity=4); g = lambda s: next(i for i in range(1, n2) if tuple(s2[i, :2]) == s); d1, d2 = [cv2.distanceTransform((l2 != g(s)).astype(np.uint8), cv2.DIST_L2, 5) for s in ((601, 531), (598, 569))]; ci = lab[l2 == g((598, 569))][0]; si = lab[l2 == g((601, 474))][0]; mv = (lab == ci) & (d1 < d2)
SEED = dict(x_fire=(39, 26), x_mini=(117, 18), x_sofa=(332, 55), x_arm=(603, 61), x_rug=(998, 70), x_tea=(795, 92), x_robe=(405, 263), x_bed=(65, 270), x_desk=(819, 278), x_books=(1110, 294), x_night=(633, 301), x_shelf=(600, 474), x_stove=(71, 497), x_pans=(741, 498), x_dine=(292, 521), x_plants=(862, 524), x_paint=(1125, 529), x_counter=(598, 530), x_herbs=(1196, 607))
own = {k: next(i for i in range(1, n) if tuple(st[i, :2]) == s) for k, s in SEED.items()}; ids = np.array(list(own.values())); names = list(own)
lab[mv] = si; dist = np.stack([cv2.distanceTransform((lab != i).astype(np.uint8), cv2.DIST_L2, 5) for i in ids]); near = ids[dist.argmin(0)]; dmin = dist.min(0)             # 火光、熱氣這些小碎片跟著最近的家具
frag = {i for i in range(1, n) if i not in ids and st[i, 4] < 400}
for k, i in own.items():
    m = (lab == i) | ((near == i) & (dmin < 3)) | ((near == i) & np.isin(lab, [j for j in frag]) & (dmin < 30)); q = a.copy(); f = q[..., 3].astype(float); q[..., 3] = np.where(m, np.clip((f - 90) * 255 / 130, 0, 255), 0); i2 = Image.fromarray(q); C[k] = i2.crop(i2.getbbox())
X = Y = row = 0; pos = {}; at = Image.new('RGBA', (1024, 2000))
for k, i2 in sorted(C.items(), key=lambda t: -t[1].height):
    if X + i2.width + 2 > 1024: X = 0; Y += row + 2; row = 0
    at.paste(i2, (X, Y)); pos[k] = [X, Y, i2.width, i2.height]; X += i2.width + 2; row = max(row, i2.height)
at = at.crop((0, 0, 1024, Y + row)); at.save(os.path.join(R, 'assets/pack/homefurn2.webp'), quality=92, method=6); f = os.path.join(R, 'js/homefurn.js'); t = open(f).read().split('PACK.home2')[0]; open(f, 'w').write(t + 'PACK.home2 = ' + json.dumps(pos) + ';\n'); print(at.size, len(pos))
if PV: t = Image.new('RGBA', at.size, (60, 120, 170, 255)); t.alpha_composite(at); t.convert('RGB').save(os.path.join(PV, 'hp_f.png'))
