"""貴族餐廳：前場用使用者給的空房間圖，牆面、廚房和櫃台用完成圖（把人擦掉），再把家具圖切成一件一件。
用法：python3 -I tools/build_shop2.py <上傳資料夾> <遊戲資料夾>　　座標和 build_shop.py 完全一樣"""
import sys, os, glob, json
import numpy as np, cv2
from PIL import Image, ImageDraw
U, R = sys.argv[1:3]; A = os.path.join(R, 'assets/shop'); src = lambda k: Image.open(glob.glob(os.path.join(U, k + '*'))[0]).convert('RGBA')
full, empty, sheet = src('9625b9b0'), src('bc5fb1ee'), src('4b28ce79'); W, H = full.size; fa, ea = np.asarray(full), np.asarray(empty); F, E = fa[..., :3].astype(np.float32), ea[..., :3].astype(np.float32); out = E.copy(); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
OX, OY, HW, HH = 668.6, 174.85, 34., 17.17; P = lambda u, v: (OX + (u - v) * HW, OY + (u + v) * HH)
def mask(*ps):
    m = Image.new('L', (W, H)); d = ImageDraw.Draw(m); [d.polygon([tuple(q) for q in p], fill=255) for p in ps]; return np.asarray(m) > 0
K = lambda *p: [(465 + x / 3, 70 + y / 3) for x, y in p]; dl = lambda m, n=3: cv2.dilate(m.astype('uint8'), np.ones((n, n), 'uint8')) > 0
# 1) 牆面：腰板以上用完成圖（金線壁板、壁燈、掛畫、花窗），腰板以下用空房間圖
base = 455 - np.minimum(xx - 120, 1225 - xx) * .505; plants = mask([(150, 366), (194, 366), (194, 400), (150, 400)], [(1150, 366), (1195, 366), (1195, 400), (1150, 400)])
wall = (yy < base - 49) & ~plants; out[wall] = F[wall]
# 2) 廚房和櫃台
bot = 423 - np.abs(766.7 - xx) * .505; kit = ((xx > 472) & (xx < 962) & (yy <= bot + 1.5)) & ~((xx > 868) & mask(K((1215, 400), (1500, 400), (1500, 720), (1440, 600), (1400, 540), (1330, 555), (1240, 590), (1210, 650)))); out[kit] = F[kit]
people = dict(chef=K((420, 500), (425, 480), (500, 480), (500, 540), (503, 662), (440, 640), (385, 610), (385, 590), (425, 560)), cash=K((875, 815), (885, 760), (890, 720), (930, 688), (965, 710), (972, 740), (960, 775), (970, 790), (1025, 822), (985, 850), (900, 875), (890, 850)), wait2=K((1115, 625), (1125, 560), (1160, 548), (1205, 570), (1205, 620), (1207, 690), (1200, 715), (1165, 700), (1142, 735), (1118, 720), (1125, 660)))
C = {k: dl(mask(v), 3) for k, v in people.items()}; C['wait2'] &= ~mask(K((1140, 760), (1145, 735), (1165, 712), (1190, 698), (1215, 708), (1232, 740), (1235, 770)))
def fill(todo, ok, dxs, dys, n=9, tol=.25):
    """整塊平移：找邊緣最接得起來的位置，補不滿的再找下一塊"""
    todo = todo.copy(); ok = ok & ~todo
    for _ in range(12):
        ys, xs = np.nonzero(todo)
        if not len(ys): return
        ring = dl(todo, n) & ok; ry, rx = np.nonzero(ring); best = None
        for dx in dxs:
            for dy in dys(dx):
                if abs(dx) + abs(dy) < 6: continue
                a, b = np.clip(ys + dy, 0, H - 1), np.clip(xs + dx, 0, W - 1); g = ok[a, b]
                if g.mean() < tol: continue
                c, d = np.clip(ry + dy, 0, H - 1), np.clip(rx + dx, 0, W - 1); k = ok[c, d]; e = np.abs(out[ry[k], rx[k]] - out[c[k], d[k]]).mean() if k.sum() > 8 else 60
                e += (1 - g.mean()) * 45
                if best is None or e < best[0]: best = (e, a, b, g)
        if best is None:
            if tol < .05: break
            tol /= 2; continue
        _, a, b, g = best; out[ys[g], xs[g]] = out[a[g], b[g]]; todo[ys[g], xs[g]] = False
    if todo.any(): print('inpaint', todo.sum()); out[:] = np.where(todo[..., None], cv2.inpaint(np.clip(out, 0, 255).astype('uint8'), todo.astype('uint8'), 3, cv2.INPAINT_TELEA), out)
al = lambda s: lambda dx: (int(round(dx * s)),)
# 櫃台正面：沿著斜線平移
served = dl(mask(K((85, 600), (170, 600), (185, 860), (30, 860), (30, 690)), K((255, 740), (275, 670), (300, 645), (345, 645), (362, 680), (365, 790), (365, 870), (270, 870), (235, 775)), K((375, 850), (415, 850), (405, 800), (440, 765), (490, 765), (505, 800), (500, 840), (555, 830), (555, 870), (500, 1000), (380, 1000)), K((580, 850), (595, 800), (630, 788), (665, 800), (675, 840), (690, 860), (725, 880), (725, 920), (600, 1020))), 3)
ctop = 362 - (766.7 - xx) * .505; band = (xx > 474) & (xx < 766) & (yy > bot - 62) & (yy <= bot + 1.5); t = served & band; lip = yy < bot - 26
for x in range(474, 766, 7): fill(t & lip & (xx >= x) & (xx < x + 7), band & lip & ~served & (xx < 657) & ~mask([(560, 285), (586, 266), (616, 284), (598, 304), (560, 300)]), range(-120, 46), al(.505), 7)
t &= ~lip; band &= ~lip
for x in range(474, 766, 14): fill(t & (xx >= x) & (xx < x + 14), band & ~served, range(-150, 200), al(.505), 7)
# 主廚：後面的地磚、櫃台後緣
bk = 243 + (xx - 540) * .495; tile = mask([(548, 243), (600, 228), (636, 236), (632, 270), (640, 283), (690, 311), (686, 313), (566, 252)], [(740, 285), (776, 270), (776, 300), (715, 322), (700, 300)]) & ~C['chef']
q = C['chef'] & (yy < bk - 1); fu = ((xx - OX) / HW + (yy - OY) / HH) / 2; fv = ((yy - OY) / HH - (xx - OX) / HW) / 2; lum = F.sum(2); best = None
tk = tile & (np.abs(lum - np.median(lum[tile])) < 160)                 # 找出原圖地磚的格線大小和位置，照著重畫
ln = lambda a, p, o: np.abs(((a - o) / p + .5) % 1 - .5) * p
prm = []
for a in (fu, fv): prm.append(min(((lum[tk & (ln(a, p, o) < .03)].mean(), p, o) for p in np.arange(.42, .48, .002) for o in np.arange(0, .48, .02))))
g = np.minimum(ln(fu, *prm[0][1:]), ln(fv, *prm[1][1:])); face = np.median(F[tk & (g > .1)], 0); line = np.median(F[tk & (g < .02)], 0); w = np.clip((.032 - g) / .02, 0, 1)[..., None]; out[q] = (face * (1 - w) + line * w)[q]; print('tile', prm)
e = C["chef"] & (yy >= bk - 1); fill(e, (np.abs(yy - bk) < 14) & ~e & kit, range(-40, 60), al(.495), 5)
# 收銀的店員：木地板、檯面後緣
L1 = 346 + (xx - 750) * .75; L2 = 360.5 - (xx - 766) * .485; floor2 = mask([(752, 335), (790, 312), (800, 315), (838, 296), (838, 311), (822, 313), (816, 324), (816, 331), (800, 339), (770, 355), (750, 344)]) & ~dl(C['cash'], 5) & ~dl(C['wait2'], 5)
q = C['cash']; up = (yy < L1) & (yy < L2); fill(q & up, floor2 & up, range(-60, 90), lambda dx: range(-45, 45)); out[q & up] = out[q & up] * .45 + np.median(F[floor2], 0) * .55; out[q & ~up] = (172, 120, 73)
# 甜點櫃旁的店員：櫃台側面、木地板
q = C['wait2']; s0 = 312.5 - (xx - 800) * .5; side = (xx > 802) & (xx < 868) & (yy > 262 - (xx - 800) * .5) & (yy < s0); m = q & side; fill(m, side & ~q, range(-45, 25), al(-.5), 7); m = q & ~side & (xx >= 866) & (yy < s0 + 4); out[m] = E[m]; fill(q & ~side & ~m, floor2 & (yy > s0 + 2), range(-90, 5), lambda dx: range(-25, 45))
o8 = np.clip(out, 0, 255).astype('uint8').copy(); INK = (62, 38, 26)
for a, b in (((752, 347), (766, 358)), ((766, 358), (822, 332)), ((588, 267), (630, 288))): cv2.line(o8, a, b, INK, 1, cv2.LINE_AA)
cv2.line(o8, (474, 276), (766, 423), INK, 2, cv2.LINE_AA)
# 3) 櫃台出入口：小門關著時是一整條，有人經過會掀開
GP = 2.35, 3.75, 4.72, 5.66, 36; u0, u1, v0, v1, h = GP; X = lambda u, v, z=0: (P(u, v)[0], P(u, v)[1] - z); gap = mask([X(u0, v0, h), X(u1, v0, h), X(u1, v1, h), X(u1, v1), X(u0, v1), X(u0, v1, h)])
ed = cv2.morphologyEx(((fa[..., 3] > 128) & (ea[..., 3] > 128)).astype('uint8') * 255, cv2.MORPH_OPEN, np.ones((5, 5))); cs, _ = cv2.findContours(ed, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); ed[:] = 0; cv2.fillPoly(ed, [cv2.approxPolyDP(max(cs, key=cv2.contourArea), 1.6, True)], 255, cv2.LINE_AA); EDGE = cv2.GaussianBlur(cv2.erode(ed, np.ones((3, 3))), (0, 0), .6)
res0 = Image.fromarray(np.dstack([o8, EDGE])); HB = (525, 215, 700, 350); hat = np.asarray(res0).copy(); hat[~gap] = 0; hat = Image.fromarray(hat); hb = hat.getbbox(); hatch = hat.crop(hb)
fu = ((xx - OX) / HW + (yy - OY) / HH) / 2; fv = ((yy - OY) / HH - (xx - OX) / HW) / 2; o8 = o8.copy(); wood = np.array([150, 98, 60]); o8[gap] = E[gap].astype('uint8')
g2 = np.minimum(np.minimum(fu * 2 % 1, 1 - fu * 2 % 1), np.minimum(fv * 2 % 1, 1 - fv * 2 % 1)); o8[gap] = (196, 180, 152); o8[gap & (g2 < .045)] = (160, 142, 116); sh = gap & (fv > 5.55); o8[sh] = (128, 84, 52); cv2.line(o8, tuple(int(round(v)) for v in P(u0, v1)), tuple(int(round(v)) for v in P(u1, v1)), INK, 2, cv2.LINE_AA)
res = Image.fromarray(np.dstack([o8, np.asarray(res0)[..., 3]])); Z = 4; big = Image.new('RGBA', (W, 200 * Z // 1)); big = Image.new('RGBA', (175 * Z, 135 * Z)); d = ImageDraw.Draw(big); u = lambda *p: tuple((q - o) * Z for q, o in zip(X(*p), HB)); I = INK + (255,)
d.polygon([u(u0, v0), u(u0, v1), u(u0, v1, h), u(u0, v0, h)], fill=(112, 70, 42, 255), outline=I, width=5); d.line([u(u1, v0, h), u(u1, v1, h), u(u1, v1)], fill=I, width=6); res.alpha_composite(big.resize((175, 135), Image.LANCZOS), HB[:2])
# 4) 家具
SA = np.asarray(sheet).copy(); SA[..., 3] = np.where(SA[..., 3] > 200, 255, 0); lab = cv2.connectedComponentsWithStats((SA[..., 3] > 0).astype('uint8'), connectivity=4)
def piece(x0, y0, x1, y1, *polys, keep=300):
    b = SA[y0:y1, x0:x1].copy()
    if polys: m = Image.new('L', (x1 - x0, y1 - y0)); dd = ImageDraw.Draw(m); [dd.polygon([(x - x0, y - y0) for x, y in p], fill=255) for p in polys]; b[np.asarray(m) == 0] = 0
    n, l, s, _ = cv2.connectedComponentsWithStats((b[..., 3] > 0).astype('uint8'), connectivity=4)
    for i in range(1, n):
        if s[i][4] < keep: b[l == i] = 0
    im = Image.fromarray(b); return im.crop(im.getbbox())
S2 = lambda *p: [(x / 1.5, y / 1.5) for x, y in p]; T1 = lambda *p: [(45 + x / 4, 35 + y / 4) for x, y in p]; T2 = lambda *p: [(940 + (x - 880) / 4, 285 + y / 4) for x, y in p]
items = dict(l_planter=piece(308, 34, 512, 236), l_desk=piece(550, 74, 670, 224), l_sofa=piece(712, 74, 860, 224, S2((1060, 100), (1250, 100), (1290, 160), (1292, 210), (1283, 250), (1274, 254), (1268, 235), (1150, 340), (1060, 320))), l_sign=piece(845, 105, 935, 226, S2((1345, 160), (1400, 160), (1400, 340), (1270, 340), (1272, 290), (1292, 235), (1297, 185))),
    l_rug=piece(950, 44, 1320, 240), l_bar=piece(44, 262, 270, 488), l_cake=piece(724, 264, 906, 472), l_oven=piece(48, 500, 232, 712), l_prep=piece(546, 524, 778, 724), l_range=piece(272, 530, 506, 726, S2((400, 1100), (400, 925), (455, 890), (520, 870), (535, 850), (600, 850), (600, 832), (640, 830), (690, 795), (760, 840), (760, 1100))), l_leaf=piece(1088, 618, 1161, 724), l_orchid=piece(1159, 618, 1224, 724), l_palm=piece(1222, 592, 1314, 724))
# 桌子：左半邊沒被擋住，右半邊用左半邊翻過去，桌面上的東西照原圖
tb = piece(940, 285, 1165, 480, T2((1000, 335), (1105, 268), (1140, 245), (1200, 210), (1260, 180), (1262, 120), (1300, 100), (1318, 100), (1318, 745), (980, 745), (978, 440))); ax = 1048.9; full2 = Image.new('RGBA', (W, H))
raw = Image.fromarray(SA); hm = Image.new('L', (W, H)); ImageDraw.Draw(hm).polygon([tuple(p) for p in T2((985, 462), (1000, 335), (1100, 272), (1258, 182), (1314, 160), (1316, 160), (1316, 740), (990, 740))], fill=255); half = Image.composite(raw, Image.new('RGBA', (W, H)), hm)
ha = np.asarray(half).copy(); mx = np.clip(np.rint(2 * ax - xx).astype(int), 0, W - 1); mir = ha[yy.astype(int), mx]; m = (xx > ax); ha[m] = mir[m]; body = Image.fromarray(ha)
def table(poly, off):
    m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon([tuple(p) for p in poly], fill=255); t = Image.composite(raw, Image.new('RGBA', (W, H)), m); o = body.copy(); q = Image.new('RGBA', (W, H)); q.paste(t, off); o.alpha_composite(q); return o.crop(o.getbbox())
items['l_table'] = table(T2((1005, 335), (1245, 195), (1250, 110), (1390, 110), (1385, 195), (1445, 195), (1460, 240), (1610, 330), (1315, 474)), (0, 0))
p1 = T1((172, 352), (398, 232), (400, 145), (480, 145), (485, 226), (512, 235), (515, 150), (570, 150), (575, 272), (728, 352), (450, 508)); q1, q2 = T1((450, 508))[0], T2((1315, 474))[0]; items['l_candle'] = table(p1, (round(q2[0] - q1[0]), round(q2[1] - q1[1])))
# 椅子：背面整張都有；正面的椅背照原圖，被桌子擋住的椅面和椅腳用背面那張翻過來接
cb = items['l_chair_back'] = piece(170, 120, 262, 242, T1((540, 610), (555, 580), (676, 540), (691, 458), (708, 422), (740, 400), (768, 387), (860, 380), (860, 830), (660, 830), (670, 690), (590, 650), (590, 755), (540, 755)))
fr = piece(45, 40, 110, 135, T1((40, 200), (90, 60), (235, 60), (240, 290), (215, 285), (112, 345), (100, 378), (40, 378))); red = np.array([146, 50, 58])
Z = 6; cw, ch = 82, 120; c = Image.new('RGBA', (cw * Z, ch * Z)); d = ImageDraw.Draw(c); pg = lambda pts, f, w=7: (d.polygon([(x * Z, y * Z) for x, y in pts], fill=f), d.line([(x * Z, y * Z) for x, y in pts + pts[:2]], fill=INK, width=w, joint='curve')); WD, WL, WK = (126, 76, 46), (150, 94, 58), (100, 58, 36)
pg([(68, 84), (75, 82), (75, 101), (78, 106), (72, 108), (69, 101)], WD); pg([(8, 80), (15, 82), (13, 104), (6, 104)], WD); pg([(36, 92), (44, 92), (43, 116), (37, 116)], WD)
pg([(8, 78), (40, 94), (40, 101), (9, 86)], WD); pg([(40, 94), (75, 77), (75, 85), (40, 101)], WK); pg([(8, 72), (40, 88), (40, 95), (8, 79)], (122, 38, 48)); pg([(40, 88), (75, 71), (75, 78), (40, 95)], (104, 32, 42)); pg([(8, 72), (43, 56), (75, 71), (40, 88)], (158, 54, 62)); d.line([(14 * Z, 72 * Z), (43 * Z, 59 * Z)], fill=(182, 82, 84), width=6)
c = c.resize((cw, ch), Image.LANCZOS); c.alpha_composite(fr.crop((0, 0, fr.width, min(fr.height, 82))), (2, 0)); items['l_chair'] = c.crop(c.getbbox())
def green(im):
    a = np.asarray(im).astype(float).copy(); h = cv2.cvtColor(a[..., :3].astype('uint8'), cv2.COLOR_RGB2HSV).astype(float); m = ((h[..., 0] > 160) | (h[..., 0] < 5)) & (h[..., 1] > 100); h[..., 0][m] = 76; h[..., 1][m] *= .78; h[..., 2][m] *= .82; a[..., :3] = cv2.cvtColor(h.astype('uint8'), cv2.COLOR_HSV2RGB); return Image.fromarray(a.astype('uint8'))
items['l_chairg'] = green(items['l_chair']); items['l_chairg_back'] = green(cb)
b = items['l_bar']; k = .42; b = b.resize((round(b.width * k), round(b.height * k)), Image.LANCZOS); x, y = P(1.75, 8.6); res.alpha_composite(b, (round(x - b.width * .82), round(y - b.height)))
old = Image.open(os.path.join(R, 'assets/pack/furn.webp')).convert('RGBA').crop((715, 568, 804, 678)); old = old.resize((round(89 * .56), round(110 * .56)), Image.LANCZOS); res.alpha_composite(old, (round(1046 - old.width / 2), 398 - old.height))
X_ = Y = row = 0; W2 = 1024; pos = {}; at = Image.new('RGBA', (W2, 2000))
for k, i2 in sorted(items.items(), key=lambda t: -t[1].height):
    if X_ + i2.width + 2 > W2: X_ = 0; Y += row + 2; row = 0
    at.paste(i2, (X_, Y)); pos[k] = [X_, Y, i2.width, i2.height]; X_ += i2.width + 2; row = max(row, i2.height)
at = at.crop((0, 0, W2, Y + row)); at.save(os.path.join(R, 'assets/pack/furn2.webp'), quality=90, method=6); f = os.path.join(R, 'js/homefurn.js'); t = [l for l in open(f, encoding='utf8').read().splitlines() if not l.startswith('PACK.furn2')]; open(f, 'w', encoding='utf8').write('\n'.join(t) + '\nPACK.furn2 = ' + json.dumps(pos) + ';\n')
# 5) 輸出
for k, r_ in (('sk_r0', Image.open(os.path.join(A, 'room.webp')).convert('RGBA')), ('sk_rl', res.crop((110, 25, 1236, 742)))):
    i2 = Image.new('RGBA', (1126, 1126), (47, 32, 25, 0)); i2.alpha_composite(r_, (0, 204)); i2 = i2.crop((282, 180, 844, 742)).resize((108, 108), Image.LANCZOS); q = Image.new('L', (432, 432)); ImageDraw.Draw(q).rounded_rectangle([4, 4, 427, 427], 48, fill=255); bg = Image.new('RGBA', (108, 108), (47, 32, 25, 255)); bg.alpha_composite(i2); bg.putalpha(q.resize((108, 108), Image.LANCZOS)); bg.save(os.path.join(R, 'assets/art/' + k + '.png'), optimize=True)
CR = (110, 25, 1236, 742); hatch.save(os.path.join(A, 'hatch2.webp'), quality=92, method=6); print('hatch', hb[0] - CR[0], hb[1] - CR[1]); res.crop(CR).save(os.path.join(A, 'room2.webp'), quality=90, method=6)
fg = mask(K((22, 520), (60, 500), (55, 425), (140, 420), (145, 470), (165, 495), (180, 478), (218, 490), (218, 520), (485, 645), (485, 685), (510, 670), (555, 680), (590, 683), (622, 695), (625, 735), (650, 742), (690, 738), (727, 755), (730, 790), (752, 800), (785, 783), (820, 795), (868, 850), (903, 868), (1060, 790), (1065, 760), (1105, 735), (1143, 760), (1145, 735), (1190, 698), (1212, 705), (1212, 640), (1240, 625), (1240, 595), (1262, 585), (1285, 610), (1322, 590), (1325, 560), (1355, 555), (1360, 540), (1388, 545), (1395, 580), (1440, 610), (1470, 660), (1482, 715), (1482, 772), (1290, 872), (905, 1068), (890, 1066), (22, 620)))
isl = mask(K((500, 512), (535, 465), (572, 415), (600, 440), (690, 470), (830, 545), (828, 655), (815, 660), (722, 706), (706, 702), (505, 602)))
for n, m in (('counter2', fg), ('island2', isl)):
    b = np.asarray(res).copy(); b[..., 3] = np.where(m & ~gap, b[..., 3], 0); i2 = Image.fromarray(b); bb = i2.getbbox(); i2.crop(bb).save(os.path.join(A, n + '.webp'), quality=92, method=6); print(n, bb[0] - CR[0], bb[1] - CR[1])
