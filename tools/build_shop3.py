"""海風餐廳：把完成圖前場的桌椅、花台擦掉，留下地板和貝殼地磚，再把家具圖切成一件一件。
用法：python3 -I tools/build_shop3.py <上傳資料夾> <遊戲資料夾>　　座標和 build_shop.py、build_shop2.py 完全一樣"""
import sys, os, glob, json
import numpy as np, cv2
from PIL import Image, ImageDraw
U, R = sys.argv[1:3]; A = os.path.join(R, 'assets/shop'); src = lambda k: Image.open(glob.glob(os.path.join(U, k + '*'))[0]).convert('RGBA')
full, sheet = src('21fe02a3'), src('84574c78'); W, H = full.size; fa = np.asarray(full); F = fa[..., :3].astype(np.float32); out = F.copy(); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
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
# 1) 要擦掉的東西（含影子）
OBJ = [[(140, 380), (170, 378), (195, 398), (240, 385), (275, 372), (308, 372), (308, 415), (340, 442), (260, 488), (175, 452), (145, 450)], [(305, 325), (345, 330), (360, 325), (385, 316), (422, 316), (422, 388), (398, 402), (385, 398), (370, 420), (350, 414), (340, 424), (308, 412)],
    [(366, 274), (440, 300), (482, 330), (482, 382), (455, 382), (368, 332)], [(425, 255), (500, 255), (502, 328), (425, 328)], [(404, 418), (425, 418), (440, 398), (480, 396), (492, 382), (520, 384), (522, 458), (505, 462), (470, 482), (460, 474), (447, 490), (403, 470)], [(290, 468), (310, 460), (345, 443), (375, 430), (406, 430), (404, 503), (357, 536), (340, 526), (325, 536), (291, 516)],
    [(400, 502), (425, 490), (455, 503), (480, 490), (512, 491), (514, 594), (487, 601), (465, 596), (455, 596), (400, 574)], [(513, 448), (545, 438), (575, 450), (600, 438), (634, 443), (632, 514), (607, 524), (580, 542), (545, 550), (513, 534)], [(498, 350), (530, 338), (590, 358), (616, 390), (618, 452), (590, 454), (498, 410)], [(636, 416), (660, 406), (700, 420), (740, 455), (760, 470), (760, 532), (740, 526), (636, 482)],
    [(641, 513), (700, 475), (740, 463), (762, 468), (762, 540), (665, 579), (641, 574)], [(506, 578), (560, 552), (600, 530), (624, 533), (624, 599), (530, 644), (506, 644)], [(562, 632), (700, 560), (708, 562), (784, 602), (784, 662), (702, 692), (655, 680)], [(808, 413), (895, 366), (926, 390), (848, 436)], [(876, 478), (925, 488), (948, 503), (974, 525), (967, 574), (940, 574), (876, 552)],
    [(940, 438), (972, 428), (1005, 438), (1054, 468), (1054, 529), (1010, 534), (1000, 529), (940, 494)], [(1040, 383), (1070, 373), (1100, 383), (1125, 403), (1157, 410), (1155, 479), (1090, 476), (1040, 444)], [(1150, 380), (1195, 380), (1196, 452), (1155, 454)]]
obj = dl(mask(*OBJ), 5); bot = 423 - np.abs(766.7 - xx) * .505; kit = (xx > 472) & (xx < 962) & (yy <= bot + 1.5); obj &= ~kit
UP = lambda sl, a, b, w: [(dx, int(round(dx * sl)) + q) for dx in range(a, b) for q in range(-w, w + 1)]
# 貝殼地磚和石頭路：用旁邊同樣花色的補
T0, T1, TU = 6.14, 7.64, 11.73; S0, S1, SU = 8.2, 9.95, 11.2
tile = (fu > .12) & (fv > T0) & (fv < T1) & (fu < TU) & ~kit; stone = (fv > S0) & (fv < S1) & (fu > SU) & (yy < 640)
tl = F.sum(2); ok_ = tile & ~obj; sc = []
for dx in np.arange(20, 34, .25):
    q = [np.abs(tl[ys, xs] - tl[ys + int(round(n * dx * .505)), xs + int(round(n * dx))])[ok_[ys + int(round(n * dx * .505)), xs + int(round(n * dx))]].mean() for ys, xs in [np.nonzero(ok_ & (xx < 640))] for n in (1, 2, 3)]; sc.append((np.mean(q), dx))
per = min(sc)[1]; print('tile period', per); fill(obj & tile, ok_, [(int(round(n * per)) + a, int(round(n * per * .505)) + b) for n in range(-14, 15) if n for a in (-1, 0, 1) for b in (-1, 0, 1)]); fill(obj & stone, stone & ~obj, [(a, b) for a in range(-150, 160, 5) for b in range(-80, 81, 3)])
# 木地板：照原圖的木板寬度、顏色、紋路整片重鋪，才不會有擦掉的痕跡
SS = 3; YY, XX = np.mgrid[0:H * SS, 0:W * SS].astype(np.float32) / SS; U_ = ((XX - OX) / HW + (YY - OY) / HH) / 2; V_ = ((YY - OY) / HH - (XX - OX) / HW) / 2
def boards(a, b, bw, seed):
    """a 橫跨木板的方向、b 順著木板的方向"""
    r = np.random.default_rng(seed); i = np.floor(a / bw).astype(int) + 60; off = r.uniform(0, 5, 400)[i]; ln = 3.1; k = np.floor((b + off) / ln).astype(int) + 20; tone = r.uniform(-1, 1, (400, 60))[i, np.clip(k, 0, 59)]
    g = cv2.GaussianBlur(r.normal(0, 1, (700, 160)).astype(np.float32), (0, 0), sigmaX=2.2, sigmaY=.8); g /= g.std(); G = cv2.remap(g, ((b * 5 + off * 9) % 158).astype(np.float32), ((a / bw * 9 + np.floor(a / bw) * 3) % 698).astype(np.float32), cv2.INTER_LINEAR)
    w = cv2.GaussianBlur(r.normal(0, 1, (90, 90)).astype(np.float32), (0, 0), 3); w /= w.std(); G2 = cv2.remap(w, ((a * 3) % 88).astype(np.float32), ((b * 2.2) % 88).astype(np.float32), cv2.INTER_LINEAR)
    da = np.minimum(a % bw, bw - a % bw); db = np.minimum((b + off) % ln, ln - (b + off) % ln); return tone, G, G2, da, db
wc = F[(yy > 395) & (yy < 450) & (xx > 845) & (xx < 935) & ~obj]; lum = wc.sum(1); mid = np.median(wc[(lum > np.percentile(lum, 30))], 0); ink = np.array([112, 80, 56]); print('wood', mid)
def plank(a, b, bw, seed):
    tone, G, G2, da, db = boards(a, b, bw, seed); c = mid + (tone * 7 + G * 3.4 + G2 * 3)[..., None] * np.array([1, 1.02, 1.05]); k = np.clip(1.25 - da * 2 * HH * SS * .45 / 1.0, 0, 1) * .85; k = np.maximum(k, np.clip(1.25 - db * 2 * HH * SS * .45, 0, 1) * .7); return c * (1 - k[..., None]) + ink * k[..., None]
flo = plank(U_ + .13, V_, .364, 5)
def band(m, a, b, seed):
    c = plank(a, b, .9, seed) * .97; flo[m] = c[m]
def edge(m, w=.03):
    e = cv2.morphologyEx(m.astype('uint8'), cv2.MORPH_GRADIENT, np.ones((3, 3), 'uint8')) > 0; flo[e] = ink * .9
for v0, v1, u0, u1 in ((T0 - .24, T0, 0, TU + .24), (T1, T1 + .24, 0, TU + .24), (S0 - .24, S0, SU - .24, 17), (S1, S1 + .24, SU - .24, 17)): m = (V_ > v0) & (V_ < v1) & (U_ > u0) & (U_ < u1); band(m, V_ - v0 + .02, U_, int(v0 * 10)); edge(m)
for u0, u1, v0, v1 in ((TU, TU + .24, T0 - .24, T1 + .24), (SU - .24, SU, S0 - .24, S1 + .24)): m = (V_ > v0) & (V_ < v1) & (U_ > u0) & (U_ < u1); band(m, U_ - u0 + .02, V_, int(u0 * 10)); edge(m)
flo = cv2.resize(flo.astype(np.float32), (W, H), interpolation=cv2.INTER_AREA)
bl = 441 - (xx - 148) * .497; br = 387.5 + (xx - 1083.8) * .506; bs = np.where(xx < 668, bl, br); mat = dl(mask([(934, 361), (970, 342), (1021, 368), (995, 392)]), 3); inn = mask([(975, 225), (1048, 262), (1046, 370), (975, 336)])
wood = (yy > bs) & (fu > -.6) & (fv > -.6) & ~kit & ~tile & ~stone & (fu < 15.72) & (fv < 15.72) & ~mat & ~inn & (xx > 143) & (xx < 1200) & ~((xx < 276) & (xx > 258) & (yy < bs + 6)) & ~((xx > 1068) & (xx < 1084) & (yy < bs + 6))
wood &= ~((xx < 381) & (xx > 364) & (yy < 340)); a = cv2.GaussianBlur(wood.astype(np.float32), (0, 0), .5)[..., None]; out[:] = out * (1 - a) + flo * a
sh = np.clip(1 - (yy - bs) / 9, 0, 1) * wood * .16; out *= (1 - sh)[..., None]; sh = np.clip(1 - (yy - bot) / 8, 0, 1) * (wood | tile) * (xx > 474) * (xx < 890) * (yy > bot) * .2; out *= (1 - sh)[..., None]
# 牆：桌椅擋住的腰板照沒擋住的部分重畫，腰板上面的藍牆補平
def wains(x0, x1, c0, c1):
    top = (lambda x: np.where(x < 668, 45, 42 + (x - 1083.8) * .0215)); t = (bs - yy) * 45 / top(xx); cl = (xx >= c0) & (xx < c1) & ~obj; pr = {}
    for q in range(0, 47): m = cl & (np.abs(t - q) < .6); pr[q] = np.median(F[m], 0) if m.sum() > 4 else None
    ks = [q for q in pr if pr[q] is not None]; A_ = np.stack([np.interp(np.clip(t, 0, 46), ks, [pr[q][c] for q in ks]) for c in range(3)], -1); lines = (t > 8) & (t < 38); d = np.abs((xx - x0 + 3) % 10.2 - 5.1); k = np.clip(1.1 - d, 0, 1) * lines * .75; A_ = A_ * (1 - k[..., None]) + np.array([88, 58, 40]) * k[..., None]
    m = (xx >= x0) & (xx < x1) & (t >= 0) & (t < 45.6); out[m] = A_[m]
sky = dl(mask([(150, 378), (190, 378), (192, 400), (150, 400)], [(1156, 378), (1194, 378), (1194, 400), (1156, 400)]), 13) & (bs - yy > 44) & (xx > 149) & (xx < 1194); out[:] = np.where(sky[..., None], cv2.inpaint(np.clip(out, 0, 255).astype('uint8'), sky.astype('uint8'), 5, cv2.INPAINT_TELEA), out)
for m, p in ((sky & (xx < 668), [(172, 370), (196, 362), (196, 372), (172, 380)]), (sky & (xx > 668), [(1140, 372), (1156, 368), (1156, 378), (1144, 378)])): out[m] = out[m] * .25 + np.median(F[mask(p)], 0) * .75
wains(149, 258, 205, 236); wains(276, 364, 205, 236); wains(380, 472, 205, 236); wains(1084, 1194, 1086, 1108)
q = (xx >= 364) & (xx < 380) & (yy > 279) & (yy < 338); ys, xs = np.nonzero(q); out[ys, xs] = F[np.clip(ys + 53, 0, H - 1), xs - 106]
LN = [((474, 278), (767, 424)), ((767, 424), (890, 363))] + [(P(.13, v), P(TU, v)) for v in (T0, T1)] + [(P(TU, T0), P(TU, T1))] + [(P(SU, v), P(15.75, v)) for v in (S0, S1)] + [(P(SU, S0), P(SU, S1))]
for x0, x1 in ((149, 258), (276, 364), (380, 470), (1084, 1194)):
    B = lambda x, q: (441 - (x - 148) * .497 - q) if x < 668 else (387.5 + (x - 1083.8) * .506 - q * (42 + (x - 1083.8) * .0215) / 45)
    LN += [((x0, B(x0, q)), (x1, B(x1, q))) for q in (0, 8.5, 38, 45.5)]
o8 = np.clip(out, 0, 255).astype('uint8').copy()
q = (xx > 362) & (xx < 374) & (yy > 336.5) & (yy < 344); o8[q & (yy > bs)] = np.clip(flo * .93, 0, 255).astype('uint8')[q & (yy > bs)]
for a, b in LN: cv2.line(o8, *[tuple(int(round(v * 16)) for v in p) for p in (a, b)], (84, 56, 40), 1, cv2.LINE_AA, 4)
# 櫃台出入口的檯面清空（托盤和夾子拿走）
ctop = mask([(556, 251), (690, 319), (690, 338), (556, 285.5)]) & (yy < 286.5 + (xx - 560) * .505) & (yy > 254.5 + (xx - 560) * .505); it = dl(mask([(566, 281), (586, 270), (613, 285), (613, 289), (596, 297), (591, 297)], [(607, 296), (614, 291), (625, 299), (615, 306), (607, 304)]), 5); out[:] = o8
it = dl(it, 7) & (xx < 624); ac = np.rint(yy - (xx - 560) * .505 - 250); cl = ctop & ~it & (xx < 622); pf = np.array([np.median(out[cl & (np.abs(ac - q) < 3)], 0) if (cl & (np.abs(ac - q) < 3)).sum() > 8 else (nan := np.full(3, np.nan)) for q in range(40)]); gd = ~np.isnan(pf[:, 0]); pf = np.stack([np.interp(range(40), np.nonzero(gd)[0], pf[gd, c]) for c in range(3)], -1); pf[6:29] = np.median(pf[5:11], 0); pf = cv2.GaussianBlur(pf.astype(np.float32), (1, 9), 2)
m = it & ctop; out[m] = pf[np.clip(ac[m], 0, 39).astype(int)] + rng.normal(0, 1.5, (m.sum(), 1))
o8 = np.clip(out, 0, 255).astype('uint8')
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
cask, wine = piece(243, 462, 340, 562), piece(1035, 440, 1118, 572); put(cask, 456, 322, 66); put(wine, 1047, 400, 47); o8 = np.asarray(o8.convert('RGB')).copy()
# 3) 外輪廓、櫃台出入口（小門關著是一整條，有人經過會掀開）
nw = (np.abs(fa[..., :3].astype(int) - 255).max(2) > 14).astype('uint8') * 255; ed = cv2.morphologyEx(nw, cv2.MORPH_OPEN, np.ones((5, 5))); cs, _ = cv2.findContours(ed, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); ed[:] = 0
cv2.fillPoly(ed, [cv2.approxPolyDP(max(cs, key=cv2.contourArea), 1.3, True)], 255, cv2.LINE_AA); EDGE = cv2.GaussianBlur(cv2.erode(ed, np.ones((3, 3))), (0, 0), .6)
GP = 2.35, 3.75, 4.84, 5.86, 33; u0, u1, v0, v1, h = GP; X = lambda u, v, z=0: (P(u, v)[0], P(u, v)[1] - z); gap = mask([X(u0, v0, h), X(u1, v0, h), X(u1, v1, h), X(u1, v1), X(u0, v1), X(u0, v1, h)]); gap &= ~mask([(626, 290), (650, 290), (650, 330), (626, 330)])
res0 = Image.fromarray(np.dstack([o8, EDGE])); HB = (525, 215, 700, 350); hat = np.asarray(res0).copy(); hat[~gap] = 0; hat = Image.fromarray(hat); hb = hat.getbbox(); hatch = hat.crop(hb); o8 = o8.copy()
face = np.median(o8[mask([(600, 245), (625, 235), (625, 262), (600, 262)])], 0); g2 = np.minimum(np.minimum(fu * 2 % 1, 1 - fu * 2 % 1), np.minimum(fv * 2 % 1, 1 - fv * 2 % 1)); o8[gap] = face; o8[gap & (g2 < .045)] = face * .78; sh = gap & (fv > 5.7); o8[sh] = (np.array(face) * .72); cv2.line(o8, tuple(int(round(v)) for v in P(u0, v1)), tuple(int(round(v)) for v in P(u1, v1)), INK, 2, cv2.LINE_AA)
res = Image.fromarray(np.dstack([o8, np.asarray(res0)[..., 3]])); Z = 4; big = Image.new('RGBA', (175 * Z, 135 * Z)); d = ImageDraw.Draw(big); u = lambda *p: tuple((q - o) * Z for q, o in zip(X(*p), HB)); I = INK + (255,)
d.polygon([u(u0, v0), u(u0, v1), u(u0, v1, h), u(u0, v0, h)], fill=(133, 98, 70, 255), outline=I, width=5); d.line([u(u1, v0, h), u(u1, v1, h), u(u1, v1)], fill=I, width=6); res.alpha_composite(big.resize((175, 135), Image.LANCZOS), HB[:2])
# 4) 家具
items = dict(s_planter=piece(373, 398, 484, 531), s_fence=piece(233, 345, 362, 475), s_cask=cask, s_wine=wine, s_prep=piece(620, 258, 802, 404), s_side=piece(1190, 262, 1330, 406, [(1190, 330), (1210, 321), (1212, 313), (1238, 306), (1256, 304), (1256, 293), (1273, 288), (1273, 268), (1290, 263), (1309, 268), (1310, 293), (1330, 298), (1330, 380), (1236, 406), (1190, 386)]), s_desk=piece(960, 584, 1110, 732), s_bench=piece(800, 608, 936, 732, [(800, 666), (812, 662), (835, 658), (838, 650), (862, 645), (920, 604), (936, 604), (936, 732), (800, 732)]), s_bread=piece(1097, 280, 1182, 362),
    s_mat=piece(858, 480, 1022, 570), s_rug=piece(622, 590, 866, 724, [(622, 590), (866, 590), (866, 642), (850, 643), (832, 650), (801, 668), (770, 724), (622, 724)]), s_port=piece(508, 84, 582, 174), s_net=piece(383, 106, 510, 248, [(383, 154), (396, 154), (440, 106), (510, 106), (510, 214), (470, 214), (440, 248), (383, 248)]), s_pans=piece(1080, 38, 1166, 138), s_uten=piece(584, 42, 678, 150))
c0 = piece(944, 280, 1096, 458, [(944, 330), (985, 310), (1000, 280), (1048, 280), (1096, 340), (1096, 410), (995, 457), (988, 453), (988, 402), (974, 397), (944, 382)]); cc = Image.new('RGBA', (152 * 4, 178 * 4)); d = ImageDraw.Draw(cc); q = [((x - 944) * 4, (y - 280) * 4) for x, y in ((947.5, 370), (992, 393), (992, 454), (947.5, 431))]; d.polygon(q, fill=(96, 112, 126, 255)); d.line(q + q[:1], fill=I, width=6); d.line([(6 * 4, 101 * 4), (47 * 4, 122 * 4)], fill=(120, 138, 152, 255), width=8)
cc = cc.resize((152, 178), Image.LANCZOS); m = Image.fromarray(SA[280:458, 944:1096]).copy(); ma = np.asarray(m).copy(); mm = Image.new('L', (152, 178)); ImageDraw.Draw(mm).polygon([(x - 944, y - 280) for x, y in ((944, 330), (985, 310), (1000, 280), (1048, 280), (1096, 340), (1096, 410), (995, 457), (988, 453), (988, 402), (974, 397), (970, 388), (944, 376))], fill=255); ma[np.asarray(mm) == 0] = 0; cc.alpha_composite(Image.fromarray(ma)); items['s_cake'] = cc.crop(cc.getbbox())
raw = Image.fromarray(SA)
a = np.asarray(items['s_bench']).copy(); a[(a[..., 2].astype(int) > a[..., 0].astype(int) - 4) & (a[..., 0] > 70)] = 0; items['s_bench'] = Image.fromarray(a)
def table(ax, half, side, hid, extra):
    """half 是沒被椅子擋住的那半邊輪廓；另外半邊只有被擋住的地方用翻過去的補"""
    hm = Image.new('L', (W, H)); ImageDraw.Draw(hm).polygon(half, fill=255); hm = np.asarray(hm) > 0; mx = np.clip(np.rint(2 * ax - xx).astype(int), 0, W - 1); Y_ = yy.astype(int); fm = hm | hm[Y_, mx]; R_ = np.asarray(raw); a = R_.copy(); h2 = hid(xx, yy); a[h2] = R_[Y_, mx][h2]; a[~fm & ~mask(extra)] = 0; im = Image.fromarray(a); return im.crop(im.getbbox())
items['s_table'] = table(1221.5, [(1222, 432), (1212, 434), (1176, 454), (1155, 463), (1152, 476), (1148, 494), (1151, 499), (1157, 499), (1157, 527), (1170, 528), (1171, 511), (1212, 529), (1215, 534), (1214, 554), (1222, 558)], 0, lambda x, y: (x > 1221) & ((x > 1264) | (y > 499)), [(1205, 418), (1238, 418), (1238, 442), (1205, 442)])
items['s_candle'] = table(127.5, [(128, 592), (118, 597), (82, 617), (61, 626), (58, 640), (55, 656), (58, 661), (63, 660), (63, 687), (76, 690), (76, 669), (118, 688), (121, 695), (121, 716), (128, 719)], 0, lambda x, y: (x > 127) & ((x > 170) | (y > 662)), [(118, 586), (138, 586), (138, 610), (118, 610)])
items['s_dine'] = table(126, [(125, 62), (136, 65), (174, 86), (193, 95), (197, 108), (199, 124), (196, 130), (190, 130), (190, 156), (178, 157), (178, 140), (136, 157), (133, 162), (133, 183), (125, 187)], 1, lambda x, y: (x < 126) & ((x < 74) | (y > 133)), [(110, 48), (140, 48), (140, 72), (110, 72)])
b = piece(1240, 462, 1316, 568, [(1242, 516), (1248, 511), (1269, 502), (1272, 486), (1275, 479), (1289, 477), (1298, 474), (1300, 466), (1313, 466), (1313, 480), (1307, 553), (1290, 553), (1287, 566), (1268, 566), (1266, 552), (1242, 555)]); a = np.asarray(b).copy(); a[(a[..., 2].astype(int) > a[..., 0].astype(int) - 4) & (a[..., 0] > 70)] = 0; items['s_chair_back'] = Image.fromarray(a)
Z = 6; cw, ch = 80, 120; c = Image.new('RGBA', (cw * Z, ch * Z)); d = ImageDraw.Draw(c); pg = lambda pts, f, w=7: (d.polygon([(x * Z, y * Z) for x, y in pts], fill=f), d.line([(x * Z, y * Z) for x, y in pts + pts[:2]], fill=INK, width=w, joint='curve')); WD, WL, WK = (112, 78, 52), (146, 106, 74), (92, 64, 44)
pg([(38, 52), (45, 50), (46, 84), (40, 86)], WD); pg([(68, 70), (75, 67), (74, 97), (68, 99)], WD); pg([(36, 86), (43, 86), (43, 115), (36, 116)], WL); pg([(10, 88), (38, 101), (38, 105), (10, 92)], WD, 5); pg([(43, 101), (69, 89), (69, 93), (43, 105)], WK, 5)
pg([(8, 70), (41, 86), (41, 93), (8, 77)], WL); pg([(41, 86), (76, 69), (76, 76), (41, 93)], WD); pg([(8, 70), (43, 53), (76, 69), (41, 86)], (196, 152, 108)); [d.line([(x0 * Z, y0 * Z), (x1 * Z, y1 * Z)], fill=(168, 124, 84), width=4) for x0, y0, x1, y1 in ((18, 72, 45, 59), (27, 76, 55, 62), (36, 80, 64, 67))]
c = c.resize((cw, ch), Image.LANCZOS); fr = Image.new('RGBA', (W, H)); fm = Image.new('L', (W, H)); ImageDraw.Draw(fm).polygon([(1132, 412), (1146, 412), (1158, 405), (1160, 399), (1171, 399), (1178, 452), (1176, 456), (1144, 470), (1146, 502), (1132, 503)], fill=255); fr.paste(raw, (0, 0), fm); c.alpha_composite(fr.crop((1132, 400, 1212, 510)), (0, 0)); items['s_chair'] = c.crop(c.getbbox())
X_ = Y = row = 0; W2 = 1024; pos = {}; at = Image.new('RGBA', (W2, 2000))
for k, i2 in sorted(items.items(), key=lambda t: -t[1].height):
    if X_ + i2.width + 2 > W2: X_ = 0; Y += row + 2; row = 0
    at.paste(i2, (X_, Y)); pos[k] = [X_, Y, i2.width, i2.height]; X_ += i2.width + 2; row = max(row, i2.height)
at = at.crop((0, 0, W2, Y + row)); at.save(os.path.join(R, 'assets/pack/furn3.webp'), quality=90, method=6); f = os.path.join(R, 'js/homefurn.js'); t = [l for l in open(f, encoding='utf8').read().splitlines() if not l.startswith('PACK.furn3')]; open(f, 'w', encoding='utf8').write('\n'.join(t) + '\nPACK.furn3 = ' + json.dumps(pos) + ';\n')
# 5) 輸出
CR = (110, 25, 1236, 742); i2 = Image.new('RGBA', (1126, 1126), (47, 32, 25, 0)); i2.alpha_composite(res.crop(CR), (0, 204)); i2 = i2.crop((282, 180, 844, 742)).resize((108, 108), Image.LANCZOS); q = Image.new('L', (432, 432)); ImageDraw.Draw(q).rounded_rectangle([4, 4, 427, 427], 48, fill=255); bg = Image.new('RGBA', (108, 108), (47, 32, 25, 255)); bg.alpha_composite(i2); bg.putalpha(q.resize((108, 108), Image.LANCZOS)); bg.save(os.path.join(R, 'assets/art/sk_rs.png'), optimize=True)
hatch.save(os.path.join(A, 'hatch3.webp'), quality=92, method=6); print('hatch', hb[0] - CR[0], hb[1] - CR[1]); res.crop(CR).save(os.path.join(A, 'room3.webp'), quality=90, method=6)
fg = mask([(474, 244), (487, 238), (488, 226), (482, 214), (485, 208), (490, 209), (495, 213), (500, 209), (511, 208), (512, 216), (507, 229), (513, 230), (517, 225), (522, 230), (528, 231), (537, 236), (538, 246), (546, 252), (553, 251), (557, 252), (628, 288), (633, 293), (645, 293), (652, 299), (668, 298), (674, 305), (674, 311), (684, 316), (692, 315), (704, 317), (708, 324), (708, 328), (716, 334), (723, 331), (737, 336), (738, 344), (767, 359), (842, 321), (842, 317), (861, 309), (866, 311), (866, 285), (879, 279), (882, 271), (895, 271), (897, 274), (906, 270), (906, 259), (913, 256), (916, 259), (916, 253), (924, 250), (928, 254), (929, 258), (944, 266), (950, 277), (959, 306), (960, 330), (895, 362), (888, 360), (767, 425), (474, 279)])
isl = mask([(631, 236), (643, 231), (642, 225), (648, 221), (656, 221), (656, 208), (661, 208), (665, 218), (670, 214), (743, 251), (743, 259), (740, 262), (740, 288), (734, 291), (708, 303), (707, 306), (701, 306), (700, 301), (641, 271), (639, 273), (634, 272), (633, 243)])
for n, m in (('counter3', fg), ('island3', isl)):
    b = np.asarray(res).copy(); b[..., 3] = np.where(m & ~gap, b[..., 3], 0); i2 = Image.fromarray(b); bb = i2.getbbox(); i2.crop(bb).save(os.path.join(A, n + '.webp'), quality=92, method=6); print(n, bb[0] - CR[0], bb[1] - CR[1])
