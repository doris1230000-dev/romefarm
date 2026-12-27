"""森林餐廳：做法和 build_shop3.py 一樣。年輪地板有固定的花樣，擦掉的地方就用隔壁一樣的年輪補。
用法：python3 -I tools/build_shop4.py <上傳資料夾> <遊戲資料夾>　　座標和前面幾間完全一樣"""
import sys, os, glob, json
import numpy as np, cv2
from PIL import Image, ImageDraw
U, R = sys.argv[1:3]; A = os.path.join(R, 'assets/shop'); src = lambda k: Image.open(glob.glob(os.path.join(U, k + '*'))[0]).convert('RGBA')
sea = src('84574c78'); full, sheet = src('da68b7ed'), src('64c7cb79'); W, H = full.size; fa = np.asarray(full); F = fa[..., :3].astype(np.float32); out = F.copy(); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
OX, OY, HW, HH = 668.6, 174.85, 34., 17.17; P = lambda u, v: (OX + (u - v) * HW, OY + (u + v) * HH); fu = ((xx - OX) / HW + (yy - OY) / HH) / 2; fv = ((yy - OY) / HH - (xx - OX) / HW) / 2; INK = (62, 38, 26)
def mask(*ps):
    m = Image.new('L', (W, H)); d = ImageDraw.Draw(m); [d.polygon([tuple(q) for q in p], fill=255) for p in ps]; return np.asarray(m) > 0
K = lambda *p: [(465 + x / 3, 70 + y / 3) for x, y in p]; dl = lambda m, n=3: cv2.dilate(m.astype('uint8'), np.ones((n, n), 'uint8')) > 0
rng = np.random.default_rng(3)
def fill(todo, ok, cand, n=7):
    """整塊平移：抽樣比對邊緣，找最接得起來的位置，補不滿的再找下一塊"""
    todo = todo.copy(); ok = ok & ~todo
    tol = .3
    for r in range(60):
        ys, xs = np.nonzero(todo)
        if len(ys) < 1: return
        ry, rx = np.nonzero(dl(todo, n) & ok); i = rng.choice(len(ry), min(700, len(ry)), False) if len(ry) else []; j = rng.choice(len(ys), min(400, len(ys)), False); ry, rx = ry[i], rx[i]; best = None
        for dx, dy in cand:
            g = ok[np.clip(ys[j] + dy, 0, H - 1), np.clip(xs[j] + dx, 0, W - 1)].mean()
            if g < tol: continue
            c, d = np.clip(ry + dy, 0, H - 1), np.clip(rx + dx, 0, W - 1); k = ok[c, d]; e = np.abs(out[ry[k], rx[k]] - out[c[k], d[k]]).mean() if k.sum() > 25 else 60; e += (1 - g) * 40
            if best is None or e < best[0]: best = (e, dx, dy)
        if best is None:
            if tol < .02: break
            tol /= 2; continue
        _, dx, dy = best; a, b = np.clip(ys + dy, 0, H - 1), np.clip(xs + dx, 0, W - 1); g = ok[a, b]; out[ys[g], xs[g]] = out[a[g], b[g]]; todo[ys[g], xs[g]] = False; ok[ys[g], xs[g]] = True
    if todo.any(): print('inpaint', todo.sum()); out[:] = np.where(todo[..., None], cv2.inpaint(np.clip(out, 0, 255).astype('uint8'), todo.astype('uint8'), 3, cv2.INPAINT_TELEA), out)
# 1) 要擦掉的東西
FLR = [[(193, 412), (208, 398), (240, 374), (262, 374), (278, 372), (306, 382), (306, 440), (290, 455), (262, 474), (215, 476), (193, 466)], [(308, 318), (337, 318), (355, 325), (390, 318), (420, 324), (418, 384), (410, 402), (372, 420), (330, 422), (306, 408)],
    [(292, 470), (305, 462), (340, 445), (375, 430), (406, 440), (404, 500), (362, 532), (318, 536), (292, 520)], [(403, 422), (418, 418), (455, 398), (492, 383), (520, 392), (518, 450), (478, 484), (430, 486), (403, 472)], [(514, 440), (546, 440), (572, 450), (600, 440), (630, 448), (628, 508), (610, 526), (584, 544), (540, 548), (513, 530)],
    [(400, 492), (430, 492), (455, 508), (480, 492), (512, 500), (512, 592), (490, 600), (455, 594), (400, 560)], [(943, 430), (974, 428), (1000, 438), (1046, 464), (1058, 468), (1056, 532), (1000, 530), (943, 494)], [(1041, 376), (1070, 376), (1100, 385), (1143, 412), (1154, 416), (1152, 478), (1092, 476), (1041, 440)],
    [(808, 414), (890, 366), (926, 390), (846, 434)], [(875, 484), (884, 477), (948, 500), (970, 522), (968, 572), (930, 566), (876, 550)], [(152, 380), (192, 380), (192, 454), (156, 454)], [(1152, 380), (1194, 380), (1190, 454), (1156, 454)], [(1022, 322), (1072, 322), (1074, 405), (1022, 402)], [(372, 286), (424, 256), (494, 256), (496, 328), (480, 332), (478, 376), (450, 378), (372, 338)]]
LOG = [[(499, 390), (500, 366), (510, 345), (532, 334), (560, 344), (606, 378), (618, 402), (614, 432), (602, 442), (588, 440)], [(638, 454), (640, 430), (655, 414), (680, 408), (720, 432), (750, 462), (754, 500), (690, 502), (634, 466)], [(638, 545), (640, 528), (656, 500), (740, 474), (758, 490), (758, 520), (668, 568), (650, 562)]]
DIR = [[(498, 600), (500, 580), (520, 556), (600, 536), (626, 560), (626, 590), (545, 638), (520, 636), (500, 622)], [(681, 638), (770, 603), (780, 606), (776, 662), (716, 692), (684, 682)], [(778, 598), (790, 578), (812, 568), (846, 590), (842, 625), (822, 640), (796, 636)]]
bot = 423 - np.abs(766.7 - xx) * .505; kit = (xx > 472) & (xx < 962) & (yy <= bot + 1.5); obf, obl, obd = (dl(mask(*m), n) & ~kit for m, n in ((FLR, 7), (LOG, 3), (DIR, 3))); obj = obf | obl | obd
UP = lambda sl, a, b, w: [(dx, int(round(dx * sl)) + q) for dx in range(a, b) for q in range(-w, w + 1)]
bl = 441 - (xx - 148) * .497; br = 387.5 + (xx - 1083.8) * .506; bs = np.where(xx < 668, bl, br); fl = (yy > bs) & (fu > -.4) & (fv > -.4) & (fu < 15.72) & (fv < 15.72) & ~kit
path = mask([(478, 296), (545, 308), (767, 426), (800, 430), (850, 470), (868, 500), (872, 540), (900, 562), (935, 572), (850, 606), (800, 596), (762, 572), (742, 556), (755, 500), (750, 455), (690, 420), (640, 412), (620, 380), (560, 345), (500, 345), (478, 370)])
big = mask([(420, 300), (478, 290), (767, 424), (800, 425), (852, 452), (874, 488), (882, 545), (905, 556), (970, 566), (1000, 580), (672, 760), (500, 660), (494, 600), (560, 575), (640, 580), (634, 505), (680, 492), (634, 458), (625, 440), (560, 436), (494, 404), (494, 384), (476, 376), (430, 352)]); near = (yy <= bot + 10) & (xx > 470) & (xx < 895); roots = mask([(110, 400), (150, 430), (165, 470), (110, 470)], [(1180, 452), (1240, 430), (1240, 470), (1180, 470)], [(835, 600), (900, 565), (975, 580), (975, 600), (840, 640)]); mat = mask([(928, 366), (972, 336), (1030, 366), (1028, 372), (1000, 398)])
fill(obl, path & fl & ~obj & ~near, [(a, b) for a in range(-160, 330, 4) for b in range(-150, 200, 3)], 9)
fill(obd & fl, mask([(600, 592), (680, 577), (770, 590), (840, 618), (838, 640), (700, 700), (640, 690), (590, 645)]) & ~obj, [(a, b) for a in range(-160, 180, 4) for b in range(-90, 91, 3)], 9)
# 年輪地板：先量出每一片年輪的中心，再一格一格補
ds = fl & (~big | obf) & ~((fv < 7.9) & (fu < 6)) & ~mat; good = fl & ~big & ~obj & ~roots & ~mat & ~near; g_ = np.clip(F.mean(2), 0, 255).astype('uint8'); T_ = np.full((39, 67), 110, 'uint8'); cv2.ellipse(T_, (33, 19), (27, 14), 0, 0, 360, 185, -1); T_ = cv2.GaussianBlur(T_, (0, 0), 1.2); g_ = cv2.GaussianBlur(np.where(fl & ~kit, g_, 140).astype('uint8'), (0, 0), 1.2); mt = cv2.matchTemplate(g_, T_, cv2.TM_CCOEFF_NORMED); mt[~ds[19:19 + mt.shape[0], 33:33 + mt.shape[1]] | ~np.isfinite(mt)] = -1; pk = []
while True:
    y, x = np.unravel_index(np.argmax(mt), mt.shape)
    if mt[y, x] < .5: break
    pk.append((x + 33, y + 19)); mt[max(0, y - 12):y + 13, max(0, x - 24):x + 25] = -1
pk = np.array(pk, float); c0 = pk[np.argmin(np.abs(pk - (914, 423)).sum(1))]; M_ = np.array([[43., 22.], [43., -22.]])
for _ in range(6):
    ij = np.rint((pk - c0) @ np.linalg.inv(M_)); e = np.abs(pk - c0 - ij @ M_).max(1); k = e < 7; sol = np.linalg.lstsq(np.c_[ij[k], np.ones(k.sum())], pk[k], rcond=None)[0]; M_ = sol[:2]; c0 = sol[2]
print('discs', len(pk), k.sum(), M_.round(2).tolist(), c0.round(1)); IJ = np.stack([xx - c0[0], yy - c0[1]], -1) @ np.linalg.inv(M_); ci = np.rint(IJ).astype(int); src_ = []
for p in pk[k]:
    n = np.rint((p - c0) @ np.linalg.inv(M_)).astype(int); m = (ci == n).all(-1)
    if m.sum() > 1500 and good[m].mean() > .97: src_.append(p)
print('clean discs', len(src_)); fo = out.copy()
for n in np.unique(ci[ds], axis=0):
    m = (ci == n).all(-1) & ds
    c = c0 + n @ M_; p = src_[rng.integers(len(src_))]; fx = rng.choice((-1, 1)); lt = rng.uniform(.965, 1.03); ys, xs = np.nonzero(m)
    fo[ys, xs] = lt * cv2.remap(F, (fx * (xs - c[0]) + p[0]).astype(np.float32), (ys - c[1] + p[1]).astype(np.float32), cv2.INTER_LINEAR).reshape(-1, 3)
out[ds] = fo[ds]
fill(obf & fl & (fv < 7.9) & (fu < 6), path & fl & ~obj & ~near, [(a, b) for a in range(-30, 330, 4) for b in range(-40, 170, 3)], 9)
def moss(pts, w=5):
    """沿著邊界長一排青苔和小草，蓋住接縫"""
    global out
    q = 4; L = Image.new('RGBA', (W * q, H * q)); d = ImageDraw.Draw(L); P_ = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = int(np.hypot(x1 - x0, y1 - y0) / .9); P_ += [(x0 + (x1 - x0) * t + rng.normal(0, w * .55), y0 + (y1 - y0) * t + rng.normal(0, w * .4)) for t in np.linspace(0, 1, n)]
    P_.sort(key=lambda p: p[1]); B = [(x, y, rng.uniform(2.2, w)) for x, y in P_]
    for x, y, a in B: d.ellipse([(x - a - .5) * q, (y - a * .55) * q, (x + a + .5) * q, (y + a * .55 + 1) * q], fill=(92, 88, 46, 255))
    for x, y, a in B: c = [(134, 140, 70), (148, 152, 82), (120, 128, 62), (158, 158, 92)][rng.integers(4)]; d.ellipse([(x - a) * q, (y - a * .55) * q, (x + a) * q, (y + a * .55) * q], fill=c + (255,))
    for x, y, a in B[::2]:
        for _ in range(2): sx = x + rng.normal(0, a * .6); d.line([(sx * q, (y + 1) * q), ((sx + rng.normal(0, 1.2)) * q, (y - rng.uniform(1.5, 4)) * q)], fill=[(98, 108, 48, 255), (170, 172, 100, 255)][rng.integers(2)], width=3)
    b = np.asarray(L.resize((W, H), Image.LANCZOS)).astype(np.float32); m = b[..., 3:] / 255 * (fl & ~kit)[..., None]; out = out * (1 - m) + b[..., :3] * m
moss([(428, 332), (455, 342), (482, 358), (488, 382), (518, 392), (526, 412), (562, 430), (608, 435), (636, 438), (640, 462), (668, 480), (690, 492)]); moss([(690, 492), (655, 502), (640, 520), (635, 545), (641, 568), (660, 580)]); moss([(497, 616), (506, 590), (526, 572), (560, 560), (600, 556), (630, 568), (650, 584)], 7); moss([(626, 545), (628, 575)], 7); moss([(836, 590), (842, 608), (836, 630)], 4)
sh = np.clip(1 - (yy - bs) / 9, 0, 1) * (obf & fl & ~big) * .16; out *= (1 - sh)[..., None]
# 牆
sky = dl(mask([(152, 383), (190, 383), (192, 402), (150, 402)], [(1156, 385), (1194, 385), (1194, 406), (1156, 406)]), 5) & (bs - yy > 44) & (xx > 149) & (xx < 1190); out[:] = np.where(sky[..., None], cv2.inpaint(np.clip(out, 0, 255).astype('uint8'), sky.astype('uint8'), 5, cv2.INPAINT_TELEA), out)
def wains(x0, x1, c0, c1):
    top = (lambda x: np.where(x < 668, 45, 42 + (x - 1083.8) * .0215)); t = (bs - yy) * 45 / top(xx); cl = (xx >= c0) & (xx < c1) & ~obj; pr = {}
    for q in range(0, 47): m = cl & (np.abs(t - q) < .6); pr[q] = np.median(F[m], 0) if m.sum() > 4 else None
    ks = [q for q in pr if pr[q] is not None]; A_ = np.stack([np.interp(np.clip(t, 0, 46), ks, [pr[q][c] for q in ks]) for c in range(3)], -1); lines = (t > 8) & (t < 38); d = np.abs((xx - x0 + 3) % 10.2 - 5.1); k = np.clip(1.1 - d, 0, 1) * lines * .75; A_ = A_ * (1 - k[..., None]) + np.array([88, 58, 40]) * k[..., None]
    m = (xx >= x0) & (xx < x1) & (t >= 0) & (t < 45.6); out[m] = A_[m]
sky = dl(mask([(150, 378), (190, 378), (192, 400), (150, 400)], [(1156, 378), (1194, 378), (1194, 400), (1156, 400)]), 13) & (bs - yy > 44) & (xx > 149) & (xx < 1194); out[:] = np.where(sky[..., None], cv2.inpaint(np.clip(out, 0, 255).astype('uint8'), sky.astype('uint8'), 5, cv2.INPAINT_TELEA), out)
for m, p in ((sky & (xx < 668), [(178, 364), (190, 360), (190, 370), (180, 375)]), (sky & (xx > 668), [(1150, 372), (1160, 376), (1160, 384), (1150, 380)])): out[m] = out[m] * .25 + np.median(F[mask(p)], 0) * .75
wains(149, 258, 205, 236); wains(276, 364, 205, 250); wains(380, 472, 205, 250); wains(1084, 1190, 1092, 1140)
q = (xx >= 364) & (xx < 380) & (yy > 279) & (yy < 338); ys, xs = np.nonzero(q); out[ys, xs] = F[np.clip(ys + 53, 0, H - 1), xs - 106]
LN = []
for x0, x1 in ((149, 258), (276, 364), (380, 470), (1084, 1190)):
    B = lambda x, q: (441 - (x - 148) * .497 - q) if x < 668 else (387.5 + (x - 1083.8) * .506 - q * (42 + (x - 1083.8) * .0215) / 45)
    LN += [((x0, B(x0, q)), (x1, B(x1, q))) for q in (0, 8.5, 38, 45.5)]
o8 = np.clip(out, 0, 255).astype('uint8').copy()
for a, b in LN: cv2.line(o8, *[tuple(int(round(v * 16)) for v in p) for p in (a, b)], (74, 50, 34), 1, cv2.LINE_AA, 4)
# 櫃台出入口的檯面清空（托盤和夾子拿走）
ctop = mask([(556, 251), (690, 319), (690, 338), (556, 285.5)]) & (yy < 286.5 + (xx - 560) * .505) & (yy > 254.5 + (xx - 560) * .505); it = dl(mask([(566, 281), (586, 270), (613, 285), (613, 289), (596, 297), (591, 297)], [(607, 296), (614, 291), (625, 299), (615, 306), (607, 304)]), 5); out[:] = o8
it = dl(it, 7) & (xx < 624); ac = np.rint(yy - (xx - 560) * .505 - 250); cl = ctop & ~it & (xx < 622); pf = np.array([np.median(out[cl & (np.abs(ac - q) < 3)], 0) if (cl & (np.abs(ac - q) < 3)).sum() > 8 else (nan := np.full(3, np.nan)) for q in range(40)]); gd = ~np.isnan(pf[:, 0]); pf = np.stack([np.interp(range(40), np.nonzero(gd)[0], pf[gd, c]) for c in range(3)], -1); pf[6:29] = np.median(pf[5:11], 0); pf = cv2.GaussianBlur(pf.astype(np.float32), (1, 9), 2)
m = it & ctop; out[m] = pf[np.clip(ac[m], 0, 39).astype(int)] + rng.normal(0, 1.5, (m.sum(), 1))
o8 = np.clip(out, 0, 255).astype('uint8')
# 兩個酒桶：用家具圖那張完整的
SA = np.asarray(sea).copy(); SA[..., 3] = np.where(SA[..., 3] > 200, 255, np.where(SA[..., 3] > 90, SA[..., 3], 0))
def piece(x0, y0, x1, y1, *polys, keep=60):
    b = SA[y0:y1, x0:x1].copy()
    if polys: m = Image.new('L', (x1 - x0, y1 - y0)); dd = ImageDraw.Draw(m); [dd.polygon([(x - x0, y - y0) for x, y in p], fill=255) for p in polys]; b[np.asarray(m) == 0] = 0
    n, l, st, _ = cv2.connectedComponentsWithStats((b[..., 3] > 0).astype('uint8'), connectivity=8)
    for i in range(1, n):
        x, y, w, h_ = st[i][:4]
        if st[i][4] < keep or (i != 1 + np.argmax(st[1:, 4]) and (x < 1 or y < 1 or x + w >= x1 - x0 or y + h_ >= y1 - y0)): b[l == i] = 0
    im = Image.fromarray(b); return im.crop(im.getbbox())
o8 = Image.fromarray(o8).convert('RGBA'); dr = ImageDraw.Draw(o8)
def put(im, cx, by, w): im = im.resize((round(w), round(w * im.height / im.width)), Image.LANCZOS); s2 = Image.new('RGBA', (W, H)); ImageDraw.Draw(s2).ellipse([cx - w * .5, by - w * .24, cx + w * .5, by + w * .06], fill=(60, 40, 25, 70)); o8.alpha_composite(s2); o8.alpha_composite(im, (round(cx - w / 2), round(by - im.height)))
cask, wine = piece(243, 462, 340, 562), piece(1035, 440, 1118, 572); put(cask, 456, 322, 66); put(wine, 1047, 400, 47); o8 = np.asarray(o8.convert('RGB')).copy()
SA = np.asarray(sheet).copy(); SA[..., 3] = np.where(SA[..., 3] > 200, 255, np.where(SA[..., 3] > 90, SA[..., 3], 0))
# 3) 外輪廓、櫃台出入口（小門關著是一整條，有人經過會掀開）
nw = (np.abs(fa[..., :3].astype(int) - 255).max(2) > 14).astype('uint8') * 255; ed = cv2.morphologyEx(nw, cv2.MORPH_OPEN, np.ones((3, 3))); cs, _ = cv2.findContours(ed, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); ed[:] = 0
cv2.fillPoly(ed, [cv2.approxPolyDP(max(cs, key=cv2.contourArea), .8, True)], 255, cv2.LINE_AA); EDGE = cv2.GaussianBlur(cv2.erode(ed, np.ones((3, 3))), (0, 0), .6)
GP = 2.35, 3.75, 4.84, 5.86, 33; u0, u1, v0, v1, h = GP; X = lambda u, v, z=0: (P(u, v)[0], P(u, v)[1] - z); gap = mask([X(u0, v0, h), X(u1, v0, h), X(u1, v1, h), X(u1, v1), X(u0, v1), X(u0, v1, h)]); gap &= ~mask([(626, 290), (650, 290), (650, 330), (626, 330)])
res0 = Image.fromarray(np.dstack([o8, EDGE])); HB = (525, 215, 700, 350); hat = np.asarray(res0).copy(); hat[~gap] = 0; hat = Image.fromarray(hat); hb = hat.getbbox(); hatch = hat.crop(hb); o8 = o8.copy()
out = o8.astype(np.float32); fill(gap, mask([(570, 252), (632, 232), (632, 272), (690, 302), (742, 292), (770, 272), (776, 300), (715, 330), (690, 312), (640, 288)]) & ~gap, [(a, b) for a in range(-60, 230, 3) for b in range(-110, 80, 2)], 9); o8 = np.clip(out, 0, 255).astype('uint8').copy(); sh = gap & (fv > 5.7); o8[sh] = (104, 78, 54); cv2.line(o8, tuple(int(round(v)) for v in P(u0, v1)), tuple(int(round(v)) for v in P(u1, v1)), INK, 2, cv2.LINE_AA)
res = Image.fromarray(np.dstack([o8, np.asarray(res0)[..., 3]])); Z = 4; big = Image.new('RGBA', (175 * Z, 135 * Z)); d = ImageDraw.Draw(big); u = lambda *p: tuple((q - o) * Z for q, o in zip(X(*p), HB)); I = INK + (255,)
d.polygon([u(u0, v0), u(u0, v1), u(u0, v1, h), u(u0, v0, h)], fill=(133, 98, 70, 255), outline=I, width=5); d.line([u(u1, v0, h), u(u1, v1, h), u(u1, v1)], fill=I, width=6); res.alpha_composite(big.resize((175, 135), Image.LANCZOS), HB[:2])
# 4) 家具
raw = Image.fromarray(SA); HALF = [(0, -2), (10, 1), (79.5, 38), (79.5, 47), (73.5, 50), (73.5, 101), (66, 103), (60, 100), (57, 77), (57, 62), (45, 83), (24, 79), (6.5, 104), (6.5, 132), (0, 137)]
def table(ax, ty, side, extra):
    """side：1 右半邊完整、-1 左半邊完整；被椅子擋住的地方用完整的那邊翻過去補"""
    fm = mask([(ax + x, ty + y) for x, y in HALF], [(ax - x, ty + y) for x, y in HALF]); mx = np.clip(np.rint(2 * ax - xx).astype(int), 0, W - 1); Y_ = yy.astype(int); rx, ry = -(xx - ax) * side, yy - ty; h2 = (rx > 0) & (((rx > 54) & (ry > 36)) | ((rx > 25) & (ry > 74)) | (rx > 70))
    a = SA.copy(); a[h2] = SA[Y_, mx][h2]; a[~(fm | mask(extra))] = 0; im = Image.fromarray(a); return im.crop(im.getbbox())
items = dict(g_table=table(865.5, 457, 1, [(850, 440), (884, 440), (884, 470), (850, 470)]), g_candle=table(656, 546.5, -1, [(646, 538), (668, 538), (668, 560), (646, 560)]), g_dine=table(287.3, 331, 1, [(270, 314), (304, 314), (304, 345), (270, 345)]))
items['g_chair_back'] = piece(360, 470, 445, 588, [(366, 474), (377, 473), (394, 480), (408, 490), (409, 497), (410, 515), (442, 527), (442, 569), (411, 582), (399, 584), (370, 568), (370, 530), (365, 482)]).transpose(Image.FLIP_LEFT_RIGHT)
Z = 6; cw, ch = 80, 124; c = Image.new('RGBA', (cw * Z, ch * Z)); d = ImageDraw.Draw(c); pg = lambda pts, f, w=7: (d.polygon([(x * Z, y * Z) for x, y in pts], fill=f), d.line([(x * Z, y * Z) for x, y in pts + pts[:2]], fill=INK, width=w, joint='curve')); WD, WL, WK = (110, 76, 44), (146, 104, 58), (90, 62, 36)
pg([(38, 52), (45, 50), (46, 84), (40, 86)], WD); pg([(68, 70), (75, 67), (74, 102), (68, 104)], WD); pg([(36, 86), (43, 86), (43, 120), (36, 121)], WL); pg([(10, 88), (38, 101), (38, 105), (10, 92)], WD, 5); pg([(43, 101), (69, 89), (69, 93), (43, 105)], WK, 5)
pg([(8, 70), (41, 86), (41, 93), (8, 77)], WL); pg([(41, 86), (76, 69), (76, 76), (41, 93)], WD); pg([(8, 70), (43, 53), (76, 69), (41, 86)], (186, 142, 82)); [d.line([(x0 * Z, y0 * Z), (x1 * Z, y1 * Z)], fill=(152, 110, 60), width=4) for x0, y0, x1, y1 in ((18, 72, 45, 59), (27, 76, 55, 62), (36, 80, 64, 67))]
c = c.resize((cw, ch), Image.LANCZOS); fr = Image.new('RGBA', (W, H)); fm = Image.new('L', (W, H)); ImageDraw.Draw(fm).polygon([(560, 529), (571, 529), (592, 519), (593, 513), (602, 513), (608, 567), (606, 570), (573, 584), (577, 621), (566, 623)], fill=255); fr.paste(raw, (0, 0), fm); c.alpha_composite(fr.crop((561, 514, 641, 624)), (0, 0)); items['g_chair'] = c.crop(c.getbbox())
# 圖上有、但沒有拆開的：從全景裁下來
def snip(poly, *core):
    m = mask(poly); 
    if core:
        x0, y0 = int(min(p[0] for p in poly)) - 14, int(min(p[1] for p in poly)) - 14; x1, y1 = int(max(p[0] for p in poly)) + 14, int(max(p[1] for p in poly)) + 14; g = np.where(m, cv2.GC_PR_FGD, cv2.GC_BGD).astype('uint8'); g[mask(*core)] = cv2.GC_FGD; g = g[y0:y1, x0:x1].copy(); cv2.grabCut(fa[y0:y1, x0:x1, 2::-1].copy(), g, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK); k = ((g == 1) | (g == 3)).astype('uint8'); n, l, st, _ = cv2.connectedComponentsWithStats(k); k = (l == 1 + np.argmax(st[1:, 4])) if n > 1 else k > 0; m = np.zeros((H, W), bool); m[y0:y1, x0:x1] = k
    a = np.dstack([fa[..., :3], np.where(m, 255, 0).astype('uint8')]); im = Image.fromarray(a); im = im.crop(im.getbbox()); im = im.resize((round(im.width * 1.5), round(im.height * 1.5)), Image.LANCZOS); return im
items['g_log'] = snip([(502, 393), (501, 372), (510, 350), (515, 344), (533, 336), (546, 340), (560, 346), (580, 356), (604, 378), (616, 402), (613, 428), (602, 439), (588, 436)], [(504, 390), (504, 372), (530, 372), (560, 390), (600, 392), (612, 404), (610, 426), (600, 435), (588, 432)])
items['g_bench'] = snip([(683, 640), (692, 640), (710, 645), (712, 634), (720, 636), (745, 612), (746, 608), (766, 612), (770, 605), (778, 606), (774, 656), (764, 656), (762, 645), (714, 668), (714, 688), (705, 688), (704, 676), (690, 676), (686, 680), (683, 650)], [(710, 640), (718, 640), (745, 618), (768, 614), (766, 640), (714, 664)], [(706, 664), (713, 664), (713, 686), (706, 686)], [(686, 652), (690, 652), (690, 676), (686, 676)])
items['g_desk'] = snip([(877, 491), (884, 479), (908, 488), (946, 504), (946, 520), (940, 522), (950, 524), (966, 530), (966, 545), (960, 567), (938, 567), (934, 561), (914, 561), (880, 545), (879, 512)], [(880, 493), (945, 508), (936, 555), (916, 559), (882, 543)], [(940, 549), (962, 549), (960, 565), (942, 565)])
items['g_fern'] = snip([(779, 598), (790, 580), (812, 569), (832, 572), (843, 590), (838, 620), (826, 622), (822, 634), (808, 637), (796, 632), (794, 618), (780, 615)], [(796, 616), (824, 616), (820, 632), (800, 632), (812, 580), (812, 600), (796, 600)])
items['g_mat'] = snip([(812, 411), (893, 370), (923, 387), (848, 430)])
items['g_glass'] = snip([(206.8 + 25.2 * np.cos(t) * np.cos(-.35) - 31.5 * np.sin(t) * np.sin(-.35) * -1 * 0 + 0, 332.5) if False else (206.6 + 24.6 * np.cos(t), 332.4 + 28.6 * np.sin(t) - 12.4 * np.cos(t) * .62) for t in np.linspace(0, 2 * np.pi, 60)])
X_ = Y = row = 0; W2 = 1024; pos = {}; at = Image.new('RGBA', (W2, 2000))
for k, i2 in sorted(items.items(), key=lambda t: -t[1].height):
    if X_ + i2.width + 2 > W2: X_ = 0; Y += row + 2; row = 0
    at.paste(i2, (X_, Y)); pos[k] = [X_, Y, i2.width, i2.height]; X_ += i2.width + 2; row = max(row, i2.height)
at = at.crop((0, 0, W2, Y + row)); at.save(os.path.join(R, 'assets/pack/furn4.webp'), quality=90, method=6); f = os.path.join(R, 'js/homefurn.js'); t = [l for l in open(f, encoding='utf8').read().splitlines() if not l.startswith('PACK.furn4')]; open(f, 'w', encoding='utf8').write('\n'.join(t) + '\nPACK.furn4 = ' + json.dumps(pos) + ';\n')
# 5) 輸出
CR = (110, 25, 1236, 742); i2 = Image.new('RGBA', (1126, 1126), (47, 32, 25, 0)); i2.alpha_composite(res.crop(CR), (0, 204)); i2 = i2.crop((282, 180, 844, 742)).resize((108, 108), Image.LANCZOS); q = Image.new('L', (432, 432)); ImageDraw.Draw(q).rounded_rectangle([4, 4, 427, 427], 48, fill=255); bg = Image.new('RGBA', (108, 108), (47, 32, 25, 255)); bg.alpha_composite(i2); bg.putalpha(q.resize((108, 108), Image.LANCZOS)); bg.save(os.path.join(R, 'assets/art/sk_rf.png'), optimize=True)
hatch.save(os.path.join(A, 'hatch4.webp'), quality=92, method=6); print('hatch', hb[0] - CR[0], hb[1] - CR[1]); res.crop(CR).save(os.path.join(A, 'room4.webp'), quality=90, method=6)
fg = mask([(474, 244), (487, 238), (488, 226), (482, 214), (485, 208), (490, 209), (495, 213), (500, 209), (511, 208), (512, 216), (507, 229), (513, 230), (517, 225), (522, 230), (528, 231), (537, 236), (538, 246), (546, 252), (553, 251), (557, 252), (628, 288), (633, 293), (645, 293), (652, 299), (668, 298), (674, 305), (674, 311), (684, 316), (692, 315), (704, 317), (708, 324), (708, 328), (716, 334), (723, 331), (737, 336), (738, 344), (767, 359), (842, 321), (842, 317), (861, 309), (866, 311), (866, 285), (879, 279), (882, 271), (895, 271), (897, 274), (906, 270), (906, 259), (913, 256), (916, 259), (916, 253), (924, 250), (928, 254), (929, 258), (944, 266), (950, 277), (959, 306), (960, 330), (895, 362), (888, 360), (767, 425), (474, 279)])
isl = mask([(631, 236), (643, 231), (642, 225), (648, 221), (656, 221), (656, 208), (661, 208), (665, 218), (670, 214), (743, 251), (743, 259), (740, 262), (740, 288), (734, 291), (708, 303), (707, 306), (701, 306), (700, 301), (641, 271), (639, 273), (634, 272), (633, 243)])
for n, m in (('counter4', fg), ('island4', isl)):
    b = np.asarray(res).copy(); b[..., 3] = np.where(m & ~gap, b[..., 3], 0); i2 = Image.fromarray(b); bb = i2.getbbox(); i2.crop(bb).save(os.path.join(A, n + '.webp'), quality=92, method=6); print(n, bb[0] - CR[0], bb[1] - CR[1])
