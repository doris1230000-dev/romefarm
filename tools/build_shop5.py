"""星月餐廳：做法和 build_shop3.py 一樣，木地板整片重鋪，地上的星盤照原圖貼回去（被花台擋住的用另一半補）。
用法：python3 -I tools/build_shop5.py <上傳資料夾> <遊戲資料夾>　　座標和前面幾間完全一樣"""
import sys, os, glob, json
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
U, R = sys.argv[1:3]; A = os.path.join(R, 'assets/shop'); src = lambda k: Image.open(glob.glob(os.path.join(U, k + '*'))[0]).convert('RGBA')
full, sheet = src('fb1bee64'), src('9c5108c0'); W, H = full.size; fa = np.asarray(full); F = fa[..., :3].astype(np.float32); out = F.copy(); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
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
# 1) 要擦掉的東西：家具圖和全景圖的位置一樣，直接拿來當範圍
bot = 423 - np.abs(766.7 - xx) * .505; kit = (xx > 472) & (xx < 962) & (yy <= bot + 1.5); shelf = mask([(258, 230), (366, 180), (366, 345), (274, 385), (258, 385)])
obj = dl(np.asarray(sheet)[..., 3] > 60, 7) & ~kit & ~shelf
UP = lambda sl, a, b, w: [(dx, int(round(dx * sl)) + q) for dx in range(a, b) for q in range(-w, w + 1)]
bl = 441 - (xx - 148) * .497; br = 387.5 + (xx - 1083.8) * .506; bs = np.where(xx < 668, bl, br)
SS = 3; YY, XX = np.mgrid[0:H * SS, 0:W * SS].astype(np.float32) / SS; U_ = ((XX - OX) / HW + (YY - OY) / HH) / 2; V_ = ((YY - OY) / HH - (XX - OX) / HW) / 2
def boards(a, b, bw, seed):
    """a 橫跨木板的方向、b 順著木板的方向"""
    r = np.random.default_rng(seed); i = np.floor(a / bw).astype(int) + 60; off = r.uniform(0, 5, 400)[i]; ln = 3.1; k = np.floor((b + off) / ln).astype(int) + 20; tone = r.uniform(-1, 1, (400, 60))[i, np.clip(k, 0, 59)]
    g = cv2.GaussianBlur(r.normal(0, 1, (700, 160)).astype(np.float32), (0, 0), sigmaX=2.2, sigmaY=.8); g /= g.std(); G = cv2.remap(g, ((b * 5 + off * 9) % 158).astype(np.float32), ((a / bw * 9 + np.floor(a / bw) * 3) % 698).astype(np.float32), cv2.INTER_LINEAR)
    w = cv2.GaussianBlur(r.normal(0, 1, (90, 90)).astype(np.float32), (0, 0), 3); w /= w.std(); G2 = cv2.remap(w, ((a * 3) % 88).astype(np.float32), ((b * 2.2) % 88).astype(np.float32), cv2.INTER_LINEAR)
    da = np.minimum(a % bw, bw - a % bw); db = np.minimum((b + off) % ln, ln - (b + off) % ln); return tone, G, G2, da, db
wc = F[(yy > 410) & (yy < 460) & (xx > 880) & (xx < 940) & ~obj]; lum = wc.sum(1); mid = np.median(wc[(lum > np.percentile(lum, 30))], 0); ink = np.array([66, 43, 30]); print('wood', mid)
def plank(a, b, bw, seed):
    tone, G, G2, da, db = boards(a, b, bw, seed); c = mid + (tone * 7 + G * 3.4 + G2 * 3)[..., None] * np.array([1, 1.02, 1.05]); k = np.clip(1.25 - da * 2 * HH * SS * .45 / 1.0, 0, 1) * .85; k = np.maximum(k, np.clip(1.25 - db * 2 * HH * SS * .45, 0, 1) * .7); return c * (1 - k[..., None]) + ink * k[..., None]
flo = plank(U_ + .13, V_, .364, 5)
flo = cv2.resize(flo.astype(np.float32), (W, H), interpolation=cv2.INTER_AREA)
# 地上的星盤：看得到的照原圖，被擋住的用左右對稱的那半邊
IY, IX = yy.astype(int), xx.astype(int); hide = dl(np.asarray(sheet)[..., 3] > 60, 5)
def seal(m, cx, cy):
    c = F.copy(); h = hide.copy()
    for y2, x2 in ((IY, 2 * cx - IX), (2 * cy - IY, IX), (2 * cy - IY, 2 * cx - IX)): y2, x2 = np.clip(y2, 0, H - 1), np.clip(x2, 0, W - 1); q = h & ~hide[y2, x2] & m; c[q] = F[y2, x2][q]; h &= ~q
    a = cv2.GaussianBlur((m & ~h).astype(np.float32), (0, 0), .6)[..., None]; flo[:] = flo * (1 - a) + c * a
seal(mask([(783, 432), (875, 479), (784, 527), (691, 479)]), 783, 479)
for cx, cy, a_, b_ in ((508, 331, 31.2, 19.2), (638, 398, 35, 20.6)): seal(((xx - cx) / a_) ** 2 + ((yy - cy) / b_) ** 2 < 1, cx, cy)
mat = mask([(933, 362), (969, 341), (1030, 372), (997, 394)]); inn = mask([(975, 225), (1048, 262), (1046, 370), (975, 336)])
wood = (yy > bs) & (fu > -.6) & (fv > -.6) & ~kit & (((fu < 15.72) & (fv < 15.72)) | ((fv > 7.87) & (fv < 10.68) & (fu > 15) & (fu < 17.14))) & ~mat & ~inn & (xx > 143) & (xx < 1200) & ~((xx < 276) & (xx > 258) & (yy < bs + 6)) & ~((xx > 1068) & (xx < 1084) & (yy < bs + 6))
wood &= ~((xx < 381) & (xx > 364) & (yy < 340)); a = cv2.GaussianBlur(wood.astype(np.float32), (0, 0), .5)[..., None]; out[:] = out * (1 - a) + flo * a
sh = np.clip(1 - (yy - bs) / 9, 0, 1) * wood * .2; out *= (1 - sh)[..., None]; sh = np.clip(1 - (yy - bot) / 8, 0, 1) * wood * (xx > 474) * (xx < 890) * (yy > bot) * .24; out *= (1 - sh)[..., None]
# 牆
for p, c in (([(146, 374), (168, 377), (174, 374), (192, 374), (192, 402), (146, 402)], [(179, 362), (186, 360), (186, 372), (179, 375)]), ([(1140, 384), (1166, 378), (1172, 382), (1182, 379), (1185, 368), (1198, 368), (1198, 410), (1140, 410)], [(1159, 362), (1165, 364), (1165, 376), (1159, 374)])):
    a = cv2.GaussianBlur(mask(p).astype(np.float32), (0, 0), 1.2) * ((bs - yy > 44) & (xx > 149) & (xx < 1194)); a = a[..., None]; out[:] = out * (1 - a) + (np.median(F[mask(c)], 0) + rng.normal(0, 1.2, (H, W, 1))) * a
q = mask([(314, 368), (314, 350), (338, 338), (350, 335), (350, 326), (366, 326), (366, 345)]) & (yy <= bs + 1); ys, xs = np.nonzero(q); out[ys, xs] = F[ys + 24, xs - 48]
def wains(x0, x1, c0, c1):
    top = (lambda x: np.where(x < 668, 45, 42 + (x - 1083.8) * .0215)); t = (bs - yy) * 45 / top(xx); cl = (xx >= c0) & (xx < c1) & ~obj; pr = {}
    for q in range(0, 47): m = cl & (np.abs(t - q) < .6); pr[q] = np.median(F[m], 0) if m.sum() > 4 else None
    ks = [q for q in pr if pr[q] is not None]; A_ = np.stack([np.interp(np.clip(t, 0, 46), ks, [pr[q][c] for q in ks]) for c in range(3)], -1); lines = (t > 8) & (t < 38); d = np.abs((xx - x0 + 3) % 10.2 - 5.1); k = np.clip(1.1 - d, 0, 1) * lines * .75; A_ = A_ * (1 - k[..., None]) + np.array([34, 38, 62]) * k[..., None]
    m = (xx >= x0) & (xx < x1) & (t >= 0) & (t < 45.6); out[m] = A_[m]
wains(149, 258, 205, 236); wains(380, 472, 205, 236); wains(1084, 1194, 1088, 1140)
q = (xx >= 364) & (xx < 380) & (yy > 279) & (yy < 338); ys, xs = np.nonzero(q); out[ys, xs] = F[np.clip(ys + 53, 0, H - 1), xs - 106]
m = (xx > 361) & (xx < 384) & (yy > bs + 3.6) & (yy < 348); out[m] = flo[m] * (1 - .2 * np.clip(1 - (yy - bs - 3.6) / 7, 0, 1))[m][:, None]; m = (xx > 314) & (xx < 364) & (yy > bs) & (yy < bs + 5); out[m] = flo[m] * .84
LN = [((315, 358.6), (364, 334.2)), ((474, 278), (767, 424)), ((767, 424), (890, 363))]
for x0, x1 in ((149, 258), (380, 470), (1084, 1194)):
    B = lambda x, q: (441 - (x - 148) * .497 - q) if x < 668 else (387.5 + (x - 1083.8) * .506 - q * (42 + (x - 1083.8) * .0215) / 45)
    LN += [((x0, B(x0, q)), (x1, B(x1, q))) for q in (0, 8.5, 38, 45.5)]
o8 = np.clip(out, 0, 255).astype('uint8').copy()
for a, b in LN: cv2.line(o8, *[tuple(int(round(v * 16)) for v in p) for p in (a, b)], (40, 34, 44), 1, cv2.LINE_AA, 4)
# 櫃台出入口的檯面清空（水槽、卷軸、磨藥缽拿走）
ctop = mask([(550, 248), (690, 319), (690, 338), (550, 282.5)]) & (yy < 286.5 + (xx - 560) * .505) & (yy > 254.5 + (xx - 560) * .505); it = dl(mask([(566, 281), (586, 270), (613, 285), (613, 289), (596, 297), (591, 297)], [(583, 259), (592, 259), (594, 296), (585, 296)], [(607, 296), (616, 280), (625, 280), (624, 301), (614, 308), (607, 304)], [(554, 276), (558, 269), (572, 259), (577, 263), (574, 270), (559, 280)]), 5) & (xx < 625); out[:] = o8
fill(it & ~ctop & (yy < 254.5 + (xx - 560) * .505), mask([(560, 238), (632, 232), (650, 292), (700, 318), (690, 322), (560, 254)]) & ~it & (yy < 251 + (xx - 560) * .505), [(a, b) for a in range(-50, 90, 1) for b in range(-40, 50, 2)], 5)
ac = np.rint(yy - (xx - 560) * .505 - 250); cl = ctop & ~it & (xx > 557) & (xx < 624); pf = np.array([np.median(out[cl & (np.abs(ac - q) < 3)], 0) if (cl & (np.abs(ac - q) < 3)).sum() > 8 else np.full(3, np.nan) for q in range(40)]); gd = ~np.isnan(pf[:, 0]); pf = np.stack([np.interp(range(40), np.nonzero(gd)[0], pf[gd, c]) for c in range(3)], -1)
pf[6:33] = np.median(F[mask([(686, 334), (706, 344), (716, 349), (706, 351), (686, 341)])], 0); pf = cv2.GaussianBlur(pf.astype(np.float32), (1, 9), 2); m = it & ctop; out[m] = pf[np.clip(ac[m], 0, 39).astype(int)] + rng.normal(0, 1.5, (m.sum(), 1)); o8 = np.clip(out, 0, 255).astype('uint8')
# 兩個酒桶：用家具圖那張完整的
SA = np.asarray(sheet).copy(); SA[..., 3] = np.where(SA[..., 3] > 200, 255, np.where(SA[..., 3] > 90, SA[..., 3], 0))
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
cask = piece(424, 256, 494, 330, [(426, 261.2), (465, 261.2), (478, 273.2), (485, 279.2), (489.5, 287.2), (489.5, 304.2), (492, 314.2), (486, 317.2), (470, 322.2), (458, 326.2), (452, 325.2), (449, 321.2), (436, 312.2), (427, 311.2)]); b = np.asarray(src('84574c78')).copy(); b[..., 3] = np.where(b[..., 3] > 200, 255, 0); b[..., :3] = (b[..., :3] * np.array([.9, .87, .86])).astype('uint8'); wine = Image.fromarray(b).crop((1035, 440, 1118, 572)); wine = wine.crop(wine.getbbox()); put(cask, 459, 325, cask.width); put(wine, 1047, 400, 47); o8 = np.asarray(o8.convert('RGB')).copy()
# 3) 外輪廓、櫃台出入口（小門關著是一整條，有人經過會掀開）
nw = (np.abs(fa[..., :3].astype(int) - 255).max(2) > 14).astype('uint8') * 255; ed = cv2.morphologyEx(nw, cv2.MORPH_OPEN, np.ones((5, 5))); cs, _ = cv2.findContours(ed, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); ed[:] = 0
cv2.fillPoly(ed, [cv2.approxPolyDP(max(cs, key=cv2.contourArea), 1.3, True)], 255, cv2.LINE_AA); EDGE = cv2.GaussianBlur(cv2.erode(ed, np.ones((3, 3))), (0, 0), .6)
GP = 2.35, 3.75, 4.84, 5.86, 33; u0, u1, v0, v1, h = GP; X = lambda u, v, z=0: (P(u, v)[0], P(u, v)[1] - z); gap = mask([X(u0, v0, h), X(u1, v0, h), X(u1, v1, h), X(u1, v1), X(u0, v1), X(u0, v1, h)]); gap &= ~mask([(626, 290), (650, 290), (650, 330), (626, 330)])
res0 = Image.fromarray(np.dstack([o8, EDGE])); HB = (525, 215, 700, 350); hat = np.asarray(res0).copy(); hat[~gap] = 0; hat = Image.fromarray(hat); hb = hat.getbbox(); hatch = hat.crop(hb); o8 = o8.copy()
face = np.median(o8[mask([(600, 245), (625, 235), (625, 262), (600, 262)])], 0); g2 = np.minimum(np.minimum(fu * 2 % 1, 1 - fu * 2 % 1), np.minimum(fv * 2 % 1, 1 - fv * 2 % 1)); o8[gap] = face; o8[gap & (g2 < .045)] = face * .78; sh = gap & (fv > 5.7); o8[sh] = (np.array(face) * .72); cv2.line(o8, tuple(int(round(v)) for v in P(u0, v1)), tuple(int(round(v)) for v in P(u1, v1)), INK, 2, cv2.LINE_AA)
res = Image.fromarray(np.dstack([o8, np.asarray(res0)[..., 3]])); Z = 4; big = Image.new('RGBA', (175 * Z, 135 * Z)); d = ImageDraw.Draw(big); u = lambda *p: tuple((q - o) * Z for q, o in zip(X(*p), HB)); I = INK + (255,)
d.polygon([u(u0, v0), u(u0, v1), u(u0, v1, h), u(u0, v0, h)], fill=(133, 98, 70, 255), outline=I, width=5); d.line([u(u1, v0, h), u(u1, v1, h), u(u1, v1)], fill=I, width=6); res.alpha_composite(big.resize((175, 135), Image.LANCZOS), HB[:2])
# 4) 家具（拆開的圖比較小，先放大）
ZM = 1.78; HALF = [(-43.9, 21.3), (-43.9, 27.6), (-41, 30.5), (-40.7, 57.6), (-39, 58.8), (-35.6, 58.8), (-34, 57.6), (-33.8, 34.5), (-31.7, 35.5), (-31.4, 40.6), (-23.4, 49.2), (-12.2, 46.2), (-11.6, 42.6), (-5, 44.6), (-4, 75.6), (0, 77.6), (4, 75.6), (5, 44.6), (11.4, 41.8), (11.6, 51), (23.6, 56.6), (32.9, 40), (33.2, 34.8), (34, 57.6), (35.6, 58.8), (39, 58.8), (40.7, 57.6), (41, 30.5), (43.9, 27.6), (43.9, 21.3)]
def cutp(arr, poly, z=None, ink=()):
    """先放大再裁邊，邊線才會平滑；ink＝要補畫的描邊"""
    z = z or ZM; xs, ys = zip(*poly); x0, y0, x1, y1 = int(min(xs)) - 2, int(min(ys)) - 2, int(max(xs)) + 3, int(max(ys)) + 3; im = up(Image.fromarray(arr[y0:y1, x0:x1]), z); w, h = im.size; sc = lambda p: ((p[0] - x0) * w / (x1 - x0) * 4, (p[1] - y0) * h / (y1 - y0) * 4)
    m = Image.new('L', (w * 4, h * 4)); ImageDraw.Draw(m).polygon([sc(p) for p in poly], fill=255); m = np.asarray(m.resize((w, h), Image.BOX)).astype(float) / 255
    if ink: l = Image.new('RGBA', (w * 4, h * 4)); [ImageDraw.Draw(l).line([sc(p) for p in q], fill=INK + (255,), width=9, joint='curve') for q in ink]; im.alpha_composite(l.resize((w, h), Image.LANCZOS))
    b = np.asarray(im).copy(); b[..., 3] = (b[..., 3] * m).astype('uint8'); im = Image.fromarray(b); return im.crop(im.getbbox())
def up(im, z=ZM):
    im = im.resize((round(im.width * z), round(im.height * z)), Image.LANCZOS); return im.filter(ImageFilter.UnsharpMask(1.2, 60, 2))
def table(ax, ty, side, box=9):
    poly = [(ax + x * side, ty + y) for x, y in [(0, -1.8), *HALF]]; mx = np.clip(np.rint(2 * ax - xx).astype(int), 0, W - 1); rx, ry = -(xx - ax) * side, yy - ty; a = SA.copy(); h2 = (rx > 32.7) & (ry > 27) | (rx > 43.4); a[h2] = SA[IY, mx][h2]; k = 1.2 + box / ((43.9 ** 2 + 23.1 ** 2) ** .5) * 23; t = [(ax - box, ty - 1.8 + box * .526), (ax - box, ty - 13), (ax + box, ty - 13), (ax + box, ty - 1.8 + box * .526)]; q = [p for p in poly[1:]]; q = q if side > 0 else q[::-1]; return cutp(a, t + q[::-1])
SA[552:569, 530:541] = 0
items = dict(m_candle=table(461, 402.7, 1, 6), m_map=table(571.7, 462.7, 1), m_dine=table(1096.5, 396, -1), m_planter=up(piece(504, 532, 626, 644, keep=400)), m_desk=up(piece(874, 474, 970, 572)), m_rug=up(piece(774, 538, 968, 644)), m_mat=up(piece(808, 366, 926, 432)), m_palm=up(piece(1150, 378, 1194, 456)), m_book=up(piece(682, 64, 750, 154)), m_tome=up(piece(790, 128, 854, 184)))
items['m_chair_back'] = up(piece(1106, 412, 1156, 480, [(1109, 446), (1127, 438), (1127, 425), (1132, 423), (1144, 421), (1144, 416), (1152, 416), (1152, 428), (1147, 472), (1141, 472), (1135, 478), (1127, 478), (1126, 468), (1110, 468)]))
items['m_bench'] = cutp(SA, [(680 + (x - 900) / 8, 600 + (y - 740) / 8) for x, y in [(934, 1088), (955, 1066), (1112, 1138), (1117, 1060), (1128, 1022), (1155, 1009), (1185, 1018), (1215, 1008), (1345, 900), (1420, 862), (1520, 843), (1585, 820), (1598, 800), (1635, 796), (1653, 812), (1642, 1190), (1620, 1199), (1584, 1187), (1583, 1106), (1171, 1302), (1166, 1430), (1140, 1445), (1109, 1430), (1107, 1360), (1003, 1312), (1001, 1355), (975, 1366), (946, 1350)]])
b = SA.copy(); q = mask([(316, 366), (316, 350), (338, 339), (350, 335), (350, 329), (371, 329), (371, 343)]); ys, xs = np.nonzero(q); b[ys, xs] = SA[ys + 24, xs - 48]; items['m_shelf'] = cutp(b, [(249, 240), (351, 190), (367.5, 198), (367.5, 209), (366, 211), (366, 334.6), (318, 358.8), (270, 383.4), (250, 374)], None, [[(270, 382.8), (318, 358.3), (365.6, 334.2), (365.6, 300)]])
items['m_window'] = cutp(np.dstack([fa[..., :3], np.full((H, W), 255, 'uint8')]), [(187.4, 371.5), (187.4, 322), (191.5, 306), (198.5, 297.5), (206, 294), (214.5, 299), (221.5, 311), (224.4, 322), (224.4, 353)], None, [[(187.6, 371.2), (187.6, 322), (191.8, 306), (198.7, 297.8), (206, 294.4), (214.3, 299.3), (221.2, 311.2), (224, 322), (224, 353), (187.6, 371.2)]])
I = INK + (255,)
Z = 6; cw, ch = 80, 124; c = Image.new('RGBA', (cw * Z, ch * Z)); d = ImageDraw.Draw(c); pg = lambda pts, f, w=7: (d.polygon([(x * Z, y * Z) for x, y in pts], fill=f), d.line([(x * Z, y * Z) for x, y in pts + pts[:2]], fill=INK, width=w, joint='curve')); WD, WL, WK = (86, 56, 38), (112, 74, 50), (70, 44, 32)
pg([(38, 52), (45, 50), (46, 84), (40, 86)], WD); pg([(68, 70), (75, 67), (74, 102), (68, 104)], WD); pg([(36, 86), (43, 86), (43, 120), (36, 121)], WL); pg([(10, 88), (38, 101), (38, 105), (10, 92)], WD, 5); pg([(43, 101), (69, 89), (69, 93), (43, 105)], WK, 5)
pg([(8, 70), (41, 86), (41, 93), (8, 77)], WL); pg([(41, 86), (76, 69), (76, 76), (41, 93)], WD); pg([(8, 70), (43, 53), (76, 69), (41, 86)], (108, 44, 48)); d.polygon([(x * Z, y * Z) for x, y in [(15, 70), (43, 56.5), (69, 69), (41, 82.5)]], fill=(124, 52, 56)), d.line([(x * Z, y * Z) for x, y in [(12.5, 70), (43, 55.3), (71.5, 69)]], fill=(84, 32, 38), width=7), d.line([(x * Z, y * Z) for x, y in [(12.5, 70), (41, 83.8), (71.5, 69)]], fill=(150, 74, 70), width=5)
c = c.resize((cw, ch), Image.LANCZOS); fr = Image.fromarray(np.where(mask([(402, 505), (406, 502), (419, 499), (420, 495), (426, 495), (429, 526), (427, 528), (409, 536), (411, 557), (404, 558)])[..., None], SA, 0).astype('uint8')); c.alpha_composite(up(fr.crop((402, 496, 447, 564))).crop((0, 0, 80, 121)), (0, 0)); items['m_chair'] = c.crop(c.getbbox())
X_ = Y = row = 0; W2 = 1024; pos = {}; at = Image.new('RGBA', (W2, 2000))
for k, i2 in sorted(items.items(), key=lambda t: -t[1].height):
    if X_ + i2.width + 2 > W2: X_ = 0; Y += row + 2; row = 0
    at.paste(i2, (X_, Y)); pos[k] = [X_, Y, i2.width, i2.height]; X_ += i2.width + 2; row = max(row, i2.height)
at = at.crop((0, 0, W2, Y + row)); at.save(os.path.join(R, 'assets/pack/furn5.webp'), quality=90, method=6); f = os.path.join(R, 'js/homefurn.js'); t = [l for l in open(f, encoding='utf8').read().splitlines() if not l.startswith('PACK.furn5')]; open(f, 'w', encoding='utf8').write('\n'.join(t) + '\nPACK.furn5 = ' + json.dumps(pos) + ';\n')
# 5) 輸出
CR = (110, 25, 1236, 742); i2 = Image.new('RGBA', (1126, 1126), (47, 32, 25, 0)); i2.alpha_composite(res.crop(CR), (0, 204)); i2 = i2.crop((282, 180, 844, 742)).resize((108, 108), Image.LANCZOS); q = Image.new('L', (432, 432)); ImageDraw.Draw(q).rounded_rectangle([4, 4, 427, 427], 48, fill=255); bg = Image.new('RGBA', (108, 108), (47, 32, 25, 255)); bg.alpha_composite(i2); bg.putalpha(q.resize((108, 108), Image.LANCZOS)); bg.save(os.path.join(R, 'assets/art/sk_rm.png'), optimize=True)
hatch.save(os.path.join(A, 'hatch5.webp'), quality=92, method=6); print('hatch', hb[0] - CR[0], hb[1] - CR[1]); res.crop(CR).save(os.path.join(A, 'room5.webp'), quality=90, method=6)
fg = mask([(474, 244), (487, 238), (488, 226), (482, 214), (485, 208), (490, 209), (495, 213), (500, 209), (511, 208), (512, 216), (507, 229), (509, 239), (513, 236), (513, 227), (518, 227), (518, 236), (524, 240), (525, 231), (531, 231), (532, 242), (539, 250), (542, 252), (543, 245), (549, 245), (550, 251), (557, 252), (628, 288), (633, 293), (645, 293), (652, 299), (668, 298), (674, 305), (674, 311), (684, 316), (692, 315), (704, 317), (708, 324), (708, 328), (716, 334), (723, 331), (737, 336), (738, 344), (767, 359), (842, 321), (842, 317), (861, 309), (866, 311), (866, 285), (879, 279), (882, 271), (895, 271), (897, 274), (906, 270), (906, 259), (913, 256), (916, 259), (916, 253), (924, 250), (928, 254), (929, 258), (944, 266), (950, 277), (959, 306), (960, 330), (895, 362), (888, 360), (767, 425), (474, 279)])
isl = mask([(631, 236), (643, 231), (642, 225), (648, 221), (656, 221), (656, 208), (661, 208), (665, 218), (670, 214), (743, 251), (743, 259), (740, 262), (740, 288), (734, 291), (708, 303), (707, 306), (701, 306), (700, 301), (641, 271), (639, 273), (634, 272), (633, 243)])
for n, m in (('counter5', fg), ('island5', isl)):
    b = np.asarray(res).copy(); b[..., 3] = np.where(m & ~gap, b[..., 3], 0); i2 = Image.fromarray(b); bb = i2.getbbox(); i2.crop(bb).save(os.path.join(A, n + '.webp'), quality=92, method=6); print(n, bb[0] - CR[0], bb[1] - CR[1])
