# 餐廳：從整張完成圖做出「空房間」＋櫃台前景，再從家具圖集切出每件家具。
# 用法：python3 tools/build_shop.py <上傳資料夾> .     需要 numpy、opencv-python-headless
import sys, os, glob, json
import numpy as np, cv2
from PIL import Image, ImageDraw
U, R = sys.argv[1:3]; A = os.path.join(R, 'assets/shop'); src = lambda h: Image.open(glob.glob(os.path.join(U, h + '-*'))[0]).convert('RGBA')
OX, OY, HW, HH = 668.6, 174.85, 34., 17.17            # 地磚格線：x 往右下、y 往左下
P = lambda u, v: (OX + (u - v) * HW, OY + (u + v) * HH)
im = src('eadb48f0'); W, H = im.size; a = np.asarray(im).copy(); rgb = a[..., :3].astype(np.float32)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); fu = ((xx - OX) / HW + (yy - OY) / HH) / 2; fv = ((yy - OY) / HH - (xx - OX) / HW) / 2
def mask(polys):
    m = Image.new('L', (W, H)); d = ImageDraw.Draw(m); [d.polygon([tuple(q) for q in p], fill=255) for p in polys]; return np.asarray(m) > 0
q2 = lambda *p: [(100 + x / 1.5, 150 + y / 1.5) for x, y in p]; q1 = lambda *p: [(470 + x / 3, 60 + y / 3) for x, y in p]
q3 = lambda *p: [(560 + x / 3, 350 + y / 3) for x, y in p]; q7 = lambda *p: [(480 + x / 3, 175 + y / 3) for x, y in p]
box = lambda x0, y0, x1, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
# 要擦掉的東西
dirty = mask([q2(*box(70, 330, 140, 455)), q2((140, 355), (230, 310), (320, 320), (385, 440), (235, 515), (145, 480)), q2(*box(305, 225, 480, 412)), q2((400, 195), (500, 160), (590, 185), (645, 200), (645, 310), (575, 350), (400, 270)),
    q2(*box(450, 325, 632, 505)), q2(*box(285, 420, 460, 572)), q2(*box(448, 512, 622, 672)), q2(*box(622, 412, 795, 612)), q2((608, 295), (640, 295), (775, 360), (775, 435), (740, 432), (608, 345)), q2(*box(803, 395, 992, 642)), q2(*box(605, 578, 790, 742)),
    q2(*box(660, 200, 745, 322)), q2(*box(732, 258, 826, 392)), q2(*box(832, 270, 914, 396)), q2((1070, 380), (1200, 325), (1245, 350), (1110, 425)), q2(*box(1262, 330, 1650, 575)), q2(*box(1378, 255, 1465, 375)), q2(*box(1545, 330, 1645, 455)),
    q2(*box(1160, 485, 1312, 635)), q2((818, 725), (900, 720), (965, 680), (1040, 620), (1085, 640), (1100, 745), (1030, 755), (900, 815), (885, 838), (820, 838))])
chef = mask([q1((375, 610), (405, 580), (405, 515), (475, 512), (480, 590), (492, 640), (485, 712), (440, 690), (430, 665), (375, 640))]); girl1 = mask([q1((862, 800), (872, 725), (945, 722), (955, 800), (985, 835), (985, 858), (935, 872), (912, 900), (875, 890))]); girl2 = mask([q1((1095, 640), (1110, 585), (1180, 583), (1192, 640), (1192, 690), (1188, 765), (1115, 775), (1108, 700))])
LIM = 15.68
floor = (fu > -.02) & (fv > -.02) & (fu < LIM) & (fv < LIM) & ~mask([q3((795, 740), (970, 642), (1080, 698), (1150, 688), (1288, 765), (1288, 800), (990, 960), (843, 870), (843, 838), (905, 799))])
bot = 423 - (766.7 - xx) * .505; top = 386 - (766.7 - xx) * .505; bot2 = 423 - (xx - 766.7) * .505; right_arm = xx > 766.7
counterF = (~right_arm) & (yy > top - 6) & (yy <= bot + 1) & (xx > 478)
kitchen = ((~right_arm) & (yy <= bot + 1) & (xx > 478)) | (right_arm & (yy <= bot2 + 1) & (xx < 962))
dining = floor & ~kitchen
rng = np.random.RandomState(11); out = rgb.copy()
def sample(sx, sy): return cv2.remap(rgb, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_LINEAR)
# 1) 地磚：拿原圖乾淨的磚當樣本，整片重鋪並補上磚縫
DON = [(9, 5), (10, 5), (10, 6), (11, 4), (11, 6), (11, 7), (12, 7), (12, 8), (13, 8), (12, 12)]
I = np.floor(fu).astype(int); J = np.floor(fv).astype(int); ru, rv = fu - I, fv - J; prev = {}
def lay(where, dim=1):
    for i in range(-1, 17):
        for j in range(-1, 17):
            m = (I == i) & (J == j) & where
            if not m.any(): continue
            L = [k for k in range(len(DON)) if k not in (prev.get((i - 1, j)), prev.get((i, j - 1)), prev.get((i - 1, j - 1)))]; k = L[rng.randint(len(L))]; prev[(i, j)] = k; t = DON[k]; A_, B_ = (ru, rv) if rng.rand() < .5 else (rv, ru)
            if rng.rand() < .5: A_ = 1 - A_
            sx, sy = P(t[0] + .09 + .82 * A_, t[1] + .09 + .82 * B_); q = sample(sx, sy); out[m] = q[m] * rng.uniform(.95, 1.03) * dim
    g = np.minimum(np.minimum(ru, 1 - ru), np.minimum(rv, 1 - rv)); w = np.clip((.045 - g) / .03, 0, 1)[..., None] * where[..., None] * .75; out[:] = out * (1 - w) + np.array([132, 84, 56]) * w
lay(dining)
ed = np.minimum(LIM - fu, LIM - fv); al = np.where(LIM - fu < LIM - fv, fv, fu); m = dining & (ed > .1) & (ed < .56) & ~((fu > 15) & (fv > 7.3) & (fv < 10.7)); zig = np.abs(((al * 2.5) % 1) - .5) * 2; inn = np.abs((ed - .33) / .23)
pat = np.where(((np.abs(inn - .85) < .14) | (np.abs(zig - inn * .8) < .17))[..., None], np.array([214, 170, 120.]), np.array([164, 104, 68.])); out[m] = pat[m]
# 2) 牆裙：整段重畫（木板＋橫條＋踢腳）
def wains(x0, x1, base, sgn):
    for x in range(x0, x1):
        b = base(x)
        for h in range(-1, 47):
            y = int(b) - h; n = (x - x0) // 9; e = (x - x0) % 9; c = np.array([128, 82, 50.]) * (1 + .05 * ((n * 7) % 3 - 1)); c = c * (.62 if e == 0 else 1.1 if e == 1 else 1)
            if h >= 38: c = np.array([150, 100, 60.]) * (1.12 if h in (44, 43) else 1); c = c * (.5 if h in (46, 38) else 1)
            elif h <= 7: c = np.array([142, 92, 56.]) * (.5 if h in (7, -1) else 1.1 if h == 6 else 1)
            elif h > 34: c = c * .8
            out[y, x] = c
for x0, x1 in [(150, 261), (276, 366), (380, 479)]: wains(x0, x1, lambda x: 455 - (x - 120) * .505, 1)
for x0, x1 in [(1094, 1209)]: wains(x0, x1, lambda x: 455 - (1225 - x) * .505, 1)
dl = lambda m, n=3: cv2.dilate(m.astype('uint8'), np.ones((n, n))) > 0
plaster = dl(dirty) & (((xx > 150) & (xx < 261) & (yy < 455 - (xx - 120) * .505 - 46) & (yy > 355)) | ((xx > 1094) & (xx < 1209) & (yy < 455 - (1225 - xx) * .505 - 46) & (yy > 355)))
out[:] = cv2.inpaint(np.clip(out, 0, 255).astype('uint8'), plaster.astype('uint8'), 4, cv2.INPAINT_TELEA)
for x0, x1 in ((259, 279), (364, 382)):                 # 柱腳
    m = dl(dirty, 5) & (xx >= x0) & (xx < x1) & (yy < 455 - (xx - 120) * .505 - 1)
    for x in range(x0, x1):
        ys = np.nonzero(m[:, x])[0]
        for y in ys: out[y, x] = out[ys[0] - 3 - (y - ys[0]) % 6, x]
# 3) 廚房裡的人、櫃台正面的人
g1 = dl(girl1, 5); g2 = dl(girl2, 5); ch = dl(chef, 5)
slide_d = dl(dirty, 5) & counterF & ~mask([q7(*box(604, 420, 684, 509))])
def slide(cls, todo, slope, step=12, rx_=300):
    ok = cls & ~todo & ~mask([q7((250, 270), (400, 270), (400, 370), (250, 330)), q7(*box(380, 340, 435, 395)), q7(*box(590, 400, 690, 515)), q7(*box(695, 450, 835, 590))]); xs = np.nonzero(todo.any(0))[0]
    todo = todo.copy()
    for turn in range(6):
        for x in range(xs.min(), xs.max() + 1, step):
            m = todo & (xx >= x) & (xx < x + step); ys, xz = np.nonzero(m)
            if not len(ys): continue
            ring = dl(m, 7) & cls & ~todo; ry, rx = np.nonzero(ring); best = None
            for dx in range(-rx_, rx_):
                if abs(dx) < step: continue
                sx = np.clip(xz + dx, 0, W - 1); sy = np.clip(np.rint(ys + dx * slope).astype(int), 0, H - 1); g = ok[sy, sx]
                if g.mean() < .3: continue
                e = (np.abs(out[ry, rx] - rgb[np.clip(np.rint(ry + dx * slope).astype(int), 0, H - 1), np.clip(rx + dx, 0, W - 1)]).mean() if len(ry) else 0) + abs(dx) * .02 + (1 - g.mean()) * 60
                if best is None or e < best[0]: best = (e, sx, sy, g)
            if best: g = best[3]; out[ys[g], xz[g]] = rgb[best[2][g], best[1][g]]; todo[ys[g], xz[g]] = False
    ys, xz = np.nonzero(todo); print('slide left', len(ys)); mk = todo.astype('uint8'); out[:] = np.where(todo[..., None], cv2.inpaint(np.clip(out, 0, 255).astype('uint8'), mk, 3, cv2.INPAINT_TELEA), out)
slide(counterF, slide_d, .505)
ctop = 362 - (766.7 - xx) * .505; ys, xz = np.nonzero(ch & (yy < ctop)); shot = None    # 主廚：從旁邊的灰地磚平移
def move(m, dx, dy): ys, xz = np.nonzero(m); out[ys, xz] = out[np.rint(ys + dy).astype(int), xz + dx]
kf = ch & (yy < ctop + 1); clean = mask([q7((455, 300), (660, 400), (790, 350), (800, 320), (890, 270), (890, 372), (700, 470), (590, 420), (570, 380), (450, 345), (380, 290), (300, 240), (280, 215), (460, 145), (462, 180), (440, 240))]) & ~ch
cy, cx = np.nonzero(kf); ring = dl(kf, 9) & clean; ry, rx = np.nonzero(ring); fill = np.zeros((H, W), bool)
for part in range(6):
    m = kf & ~fill & (yy >= 225 + part * 13) & (yy < 238 + part * 13)
    while m.any():
        ys, xz = np.nonzero(m); best = None
        for dy in range(-20, 90):
            for dx in range(-60, 170):
                if abs(dx) + abs(dy) < 8: continue
                g = clean[np.clip(ys + dy, 0, H - 1), np.clip(xz + dx, 0, W - 1)].mean()
                if best is None or g > best[0] + .001: best = (g, dx, dy)
        g, dx, dy = best; k = clean[ys + dy, xz + dx]
        if not k.any(): out[ys, xz] = (176, 160, 134); break
        out[ys[k], xz[k]] = rgb[ys[k] + dy, xz[k] + dx]; m[ys[k], xz[k]] = False
move(ch & (yy >= ctop + 1) & (yy < 289), -44, -22)
face = mask([q7((1060, 262), (1168, 203), (1168, 304), (1060, 358))]); move(face & (g2 | (xx > 480 + 1060 / 3)), -30, 15.6)
lay(mask([q7((778, 446), (893, 374), (965, 410), (1085, 347), (1168, 304), (1168, 405), (1092, 430), (1040, 458), (1000, 478), (850, 552), (800, 522), (778, 500))]), .95)
HX = lambda u, v, h=0: (P(u, v)[0], P(u, v)[1] - h)
u0, u1, v0, v1, h = 2.35, 3.75, 4.72, 5.66, 36; gap = mask([[HX(u0, v0, h), HX(u1, v0, h), HX(u1, v1, h), HX(u1, v1), HX(u0, v1), HX(u0, v1, h)]])    # 櫃台缺口：有人經過時小門會打開
lay(gap); gg = gap & (fv < 4.9); e2 = np.minimum(np.minimum(fu * 2 % 1, 1 - fu * 2 % 1), np.minimum(fv * 2 % 1, 1 - fv * 2 % 1)); out[gg] = (187, 176, 152); out[gg & (e2 < .06)] = (150, 134, 110)
o8 = np.clip(out, 0, 255).astype('uint8').copy(); cv2.line(o8, (478, 277), (766, 423), (62, 38, 26), 2, cv2.LINE_AA)
for c0, c1, col, t in (((848, 554), (1094, 431), (70, 42, 28), 1), ((768, 448), (893, 374), (128, 92, 66), 1)): cv2.line(o8, tuple(int(round(v)) for v in q7(c0)[0]), tuple(int(round(v)) for v in q7(c1)[0]), col, t, cv2.LINE_AA)
res = Image.fromarray(np.dstack([o8, np.where(a[..., 3] > 128, 255, 0).astype('uint8')])); INK = (58, 34, 22, 255); Z = 4; big = Image.new('RGBA', (W * Z // 4, H * Z // 4)); d = ImageDraw.Draw(big)
# 4) 櫃台掀板門：廚房出入口
big = Image.new('RGBA', (170 * Z, 130 * Z)); d = ImageDraw.Draw(big); up = lambda u, v, h=0: ((P(u, v)[0] - 530) * Z, (P(u, v)[1] - h - 220) * Z); q = lambda *p, **k: d.polygon([up(*t) for t in p], **k, width=5); u0, u1, v0, v1, h = 2.35, 3.75, 4.72, 5.66, 36
q((u0, v0, h), (u1, v0, h), (u1, v1, h), (u0, v1, h), fill=(186, 130, 80, 255), outline=INK); q((u0 + .12, v0 + .12, h), (u1 - .12, v0 + .12, h), (u1 - .12, v1 - .12, h), (u0 + .12, v1 - .12, h), fill=(203, 148, 95, 255), outline=(140, 92, 54, 255))
q((u0, v1, h), (u1, v1, h), (u1, v1, 0), (u0, v1, 0), fill=(112, 70, 42, 255), outline=INK); q((u0 + .12, v1, h - 5), (u1 - .12, v1, h - 5), (u1 - .12, v1, 5), (u0 + .12, v1, 5), fill=(158, 106, 64, 255), outline=INK); d.line([up((u0 + u1) / 2, v1, h - 5), up((u0 + u1) / 2, v1, 5)], fill=INK, width=5); [d.line([up(u, v0 + .12, h), up(u, v1 - .12, h)], fill=(160, 108, 64, 255), width=4) for u in (2.8, 3.3)]; [d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=(236, 190, 90, 255), outline=INK) for x, y in [up(2.93, v1, 18), up(3.17, v1, 18)]]
hatch = big.resize((170, 130), Image.LANCZOS); hb = hatch.getbbox(); big = Image.new('RGBA', (170 * Z, 130 * Z)); d = ImageDraw.Draw(big)
q((u0, v0, 0), (u0, v1, 0), (u0, v1, h), (u0, v0, h), fill=(104, 64, 38, 255), outline=INK); d.line([up(u1, v0, h), up(u1, v1, h), up(u1, v1, 0)], fill=INK, width=6); res.alpha_composite(big.resize((170, 130), Image.LANCZOS), (530, 220))
# 5) 家具圖集
S = [src('4a1c0771'), src('65ea53e1')]
def comps(im):
    al = (np.asarray(im)[..., 3] > 200).astype('uint8'); c, l, s, _ = cv2.connectedComponentsWithStats(al, connectivity=4); r = []
    for i in range(1, c):
        x, y, w, h, n = s[i]
        if n > 500: b = np.asarray(im)[y:y + h, x:x + w].copy(); b[..., 3] = np.where(l[y:y + h, x:x + w] == i, 255, 0); r.append(Image.fromarray(b))
    return r
C = [comps(x) for x in S]
def paste(im, k, x, y): im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); res.alpha_composite(im, (round(x - im.width / 2), round(y - im.height)))
paste(C[1][7], .78, 445, 330); paste(C[0][66], .56, 1046, 398)
PICK = dict(chair_red=(0, 3), chair_green=(0, 5), chair_blue=(0, 4), chair_white=(0, 6), table_red=(0, 8), table_lamp=(0, 9), planter=(0, 69), flowerbox=(0, 60), veggie=(1, 30), plant=(1, 44), plant2=(1, 46), plant3=(0, 53), sign=(0, 72), stool_red=(0, 88), stool_blue=(0, 90), shelf=(0, 77), hutch=(0, 79), winerack=(0, 70), winebar=(1, 31), cakes=(0, 49), bread=(1, 34), lamp=(0, 14), banner=(0, 82), barrel=(0, 66), cask=(1, 7), crate_apple=(0, 73), crate_orange=(0, 74), oven=(1, 12), jars=(1, 18), rug_red=(0, 76), rug_big=(1, 49), rug_small=(1, 51), rug_tan=(0, 78), desk=(0, 71))
back = im.crop((1000, 460, 1070, 540)); m_ = Image.new('L', (1120, 1280)); ImageDraw.Draw(m_).polygon([(480, 335), (520, 315), (755, 215), (765, 165), (855, 180), (850, 300), (830, 480), (808, 965), (785, 990), (735, 985), (712, 950), (718, 760), (545, 850), (545, 1095), (515, 1120), (465, 1100), (450, 915), (280, 860), (285, 985), (245, 1000), (205, 980), (200, 650), (460, 525)], fill=255)
items = {k: C[a_][b_] for k, (a_, b_) in PICK.items()}; bk = back.resize((140, 160), Image.LANCZOS); bk.putalpha(m_.resize((140, 160), Image.LANCZOS)); items['chair_back'] = bk.crop(bk.getbbox()); X = Y = row = 0; W2 = 1024; pos = {}; at = Image.new('RGBA', (W2, 2000))
for k, im2 in sorted(items.items(), key=lambda t: -t[1].height):
    if X + im2.width + 2 > W2: X = 0; Y += row + 2; row = 0
    at.paste(im2, (X, Y)); pos[k] = [X, Y, im2.width, im2.height]; X += im2.width + 2; row = max(row, im2.height)
at = at.crop((0, 0, W2, Y + row)); at.save(os.path.join(R, 'assets/pack/furn.webp'), quality=90, method=6)
open(os.path.join(R, 'js/furn.js'), 'w').write('/* 家具圖集座標（tools/build_shop.py 產生） */\nPACK.furn = ' + json.dumps(pos) + ';\n')
CR = (110, 25, 1236, 742); hatch.crop(hb).save(os.path.join(A, 'hatch.webp'), quality=92, method=6); print('hatch', [530 + hb[0] - CR[0], 220 + hb[1] - CR[1]]); room = res.crop(CR); room.save(os.path.join(A, 'room.webp'), quality=90, method=6)
fg = mask([q1((28, 545), (45, 450), (125, 450), (150, 500), (205, 515), (205, 570), (260, 570), (262, 610), (330, 625), (440, 690), (470, 705), (505, 700), (610, 720), (612, 760), (712, 775), (712, 815), (735, 830), (760, 810), (805, 815), (850, 880), (885, 905), (930, 895), (960, 860), (1048, 868), (1050, 835), (1100, 800), (1125, 790), (1120, 760), (1165, 752), (1188, 770), (1192, 670), (1230, 640), (1270, 640), (1300, 590), (1370, 575), (1395, 610), (1440, 660), (1470, 745), (1470, 805), (1275, 908), (890, 1095), (28, 660))])
isl = mask([q1((484, 520), (520, 490), (560, 450), (600, 465), (820, 575), (812, 690), (710, 738), (690, 730), (490, 635))])
for n, m in (('counter', fg), ('island', isl)):
    b = np.asarray(res).copy(); b[..., 3] = np.where(m & ~gap, b[..., 3], 0); im2 = Image.fromarray(b); bb = im2.getbbox(); im2.crop(bb).save(os.path.join(A, n + '.webp'), quality=92, method=6); print(n, [bb[0] - CR[0], bb[1] - CR[1], bb[2] - bb[0], bb[3] - bb[1]])
# 6) 鎮上的家具行：拿穀倉換成藍屋頂，院子擺上家具
import colorsys
bn = Image.open(os.path.join(R, 'assets/art/b_barn.png')).convert('RGBA'); px = bn.load(); rm = Image.new('L', bn.size); ImageDraw.Draw(rm).polygon([(88, 66), (100, 78), (246, 14), (282, 62), (306, 134), (172, 206), (160, 150), (134, 104), (98, 84)], fill=255); rp = rm.load()
for y in range(bn.height):
    for x in range(bn.width):
        r_, g_, b_, a_ = px[x, y]; h_, l_, s_ = colorsys.rgb_to_hls(r_ / 255, g_ / 255, b_ / 255)
        if rp[x, y] and a_ and .085 < h_ < .17 and s_ > .3 and l_ > .3: r_, g_, b_ = colorsys.hls_to_rgb(.53, l_ * .86, s_ * .62); px[x, y] = (int(r_ * 255), int(g_ * 255), int(b_ * 255), a_)
cv_ = Image.new('RGBA', (350, 330)); cv_.alpha_composite(bn, (0, 4))
for k, z, x, y in [('hutch', .5, 296, 262), ('chair_blue', .52, 193, 292), ('table_red', .72, 252, 326), ('lamp', .5, 322, 306), ('chair_white', .54, 160, 316)]:
    i_ = items[k]; i_ = i_.resize((round(i_.width * z), round(i_.height * z)), Image.LANCZOS); cv_.alpha_composite(i_, (min(350 - i_.width, round(x - i_.width / 2)), y - i_.height))
cv_.quantize(255, method=Image.Quantize.FASTOCTREE).save(os.path.join(R, 'assets/art/b_furn.png'), optimize=True)
