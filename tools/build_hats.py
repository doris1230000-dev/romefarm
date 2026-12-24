"""頭飾：把帽子圖示做成正面／背面／側面三張小圖，並量出主角每一格的頭頂位置，遊戲裡直接疊上去。
用法：python3 tools/build_hats.py <上傳資料夾> <farm 資料夾> [預覽圖]"""
import sys, os, json, glob
import numpy as np, cv2
from PIL import Image, ImageDraw
U, R = sys.argv[1:3]; src = lambda k: Image.open(glob.glob(os.path.join(U, k + '*'))[0]); Z = 2
ic = src('d4c89fdb').convert('RGBA'); a = np.asarray(ic).copy(); a[..., 3] = np.clip((a[..., 3].astype(float) - 110) * 255 / 120, 0, 255); a[480:] = 0; H, W = a.shape[:2]; OY = 220
def poly(ps, oy=OY): m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon([(x, y + oy) for x, y in ps], fill=255); return np.asarray(m) > 0
def trim(b): i = Image.fromarray(b.astype(np.uint8)); return i.crop(Image.fromarray(((np.asarray(i)[..., 3] > 60) * 255).astype(np.uint8)).getbbox())
def only(x0, x1): b = a.copy(); b[:, :x0] = 0; b[:, x1:] = 0; n, l, s, _ = cv2.connectedComponentsWithStats((b[..., 3] > 90).astype(np.uint8)); [b.__setitem__(l == i, 0) for i in range(1, n) if s[i][4] < 30]; return b
def cutout(b, ps): c = b.copy(); c[poly(ps)] = 0; return c
V = {}; ICON = {}
# 布帽：直接從走路圖剪三個方向
sh = np.asarray(src('7cb5e186').convert('RGB')); CL = [[(150, 158), (190, 88), (280, 33), (372, 70), (414, 108), (410, 130), (414, 170), (426, 188), (417, 252), (398, 254), (388, 230), (340, 205), (280, 195), (215, 200), (165, 215), (145, 256), (120, 240), (123, 180)], [(630, 180), (643, 130), (690, 58), (772, 26), (852, 53), (900, 120), (907, 150), (918, 180), (909, 250), (860, 276), (772, 288), (690, 276), (630, 247)], [(1084, 112), (1128, 106), (1168, 58), (1250, 34), (1352, 53), (1421, 118), (1414, 157), (1382, 166), (1390, 220), (1400, 240), (1382, 287), (1364, 283), (1310, 246), (1240, 216), (1170, 191), (1110, 181), (1080, 180)]]
def cloth(i):
    ox, oy = ((50, 20), (50, 280), (60, 535))[i]; m = Image.new('L', (560, 520)); ImageDraw.Draw(m).polygon([((x - 500 * i) / 3.5 * 4, y / 3.5 * 4) for x, y in CL[i]], fill=255); q = sh[oy:oy + 130, ox:ox + 140]; c = Image.fromarray(q).resize((560, 520), Image.LANCZOS); f = cv2.copyMakeBorder((q.min(2) > 205).astype(np.uint8), 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=1); cv2.floodFill(f, None, (0, 0), 2); w = cv2.dilate((f[1:-1, 1:-1] == 2).astype(np.uint8), np.ones((2, 2))); w = np.asarray(Image.fromarray(255 - w * 255).resize((560, 520), Image.BILINEAR)); c.putalpha(Image.fromarray(np.minimum(np.asarray(m), np.clip((w.astype(int) - 110) * 3, 0, 255).astype(np.uint8)))); return c.crop(c.getbbox())
V['hat_cloth'] = [cloth(i) for i in range(3)]; ICON['hat_cloth'] = trim(only(40, 285))
# 皮盔
L = only(300, 540); ICON['hat_leather'] = trim(L); dome = cutout(L, [(300, 163), (345, 166), (400, 152), (440, 156), (478, 154), (530, 160), (530, 260), (300, 260)])
lf = L.copy(); lf[~poly([(318, 150), (346, 164), (352, 172), (362, 190), (340, 235), (318, 200)])] = 0; f = np.maximum(dome, 0).copy(); t = lf[..., 3] > 90; f[t] = lf[t]
m = lf[:, ::-1]; sft = 330 + 500 - (W - 1 - 318) - 12; mm = np.zeros_like(m); xs = np.arange(W); dx = 500 - (W - 1 - 322); src_x = xs - dx; ok = (src_x >= 0) & (src_x < W); mm[:, ok] = m[:, src_x[ok]]; g = f.copy(); t = (mm[..., 3] > 90) & (g[..., 3] < 90); g[t] = mm[t]
cf = L.copy(); cf[~poly([(414, 148), (478, 148), (476, 205), (450, 246), (414, 240)])] = 0; sd = dome.copy(); t = cf[..., 3] > 90; sd[t] = cf[t]
bk = cutout(L, [(300, 163), (345, 166), (400, 152), (440, 156), (478, 154), (530, 160), (530, 260), (300, 260)]); y0, y1 = OY + 104, OY + 168; pt = bk[y0:y1, 384:430].copy(); bk[y0:y1, 336:382] = np.where(pt[..., 3:] > 90, pt, bk[y0:y1, 336:382]); bx = 412; w = bx - 312; bk[:, bx:bx + w] = bk[:, bx - w:bx][:, ::-1]; bk[:, bx + w:] = 0; V['hat_leather'] = [trim(g), trim(bk), trim(sd)]
# 花冠：後半圈會被頭擋住，拿掉
C = only(540, 800); ICON['hat_wreath'] = trim(C); fr = cutout(C, [(596, 50), (750, 50), (748, 126), (712, 142), (640, 140), (606, 128)]); V['hat_wreath'] = [trim(fr), trim(fr[:, ::-1]), trim(fr)]
# 礦工帽：右半邊鏡射成沒有燈的背面，燈再貼到正中間當正面
M = only(812, 1050); ICON['hat_miner'] = trim(M); dm = cutout(M, [(800, 176), (860, 172), (930, 166), (1000, 166), (1050, 160), (1050, 260), (800, 260)]); ax = 934; b = dm.copy(); w = 1050 - ax; b[:, ax - w:ax] = dm[:, ax:ax + w][:, ::-1]; b[:, :ax - w] = 0
lp = Image.new('L', (W, H)); ImageDraw.Draw(lp).ellipse((843, OY + 72, 921, OY + 154), fill=255); lp = np.asarray(lp) > 0; fr = b.copy(); ys, xs = np.nonzero(lp & (M[..., 3] > 90)); fr[ys, xs + (ax - 882)] = M[ys, xs]; V['hat_miner'] = [trim(fr), trim(b), trim(dm)]
# 史萊姆：背面把臉抹掉
Q = only(1070, 1310); ICON['hat_slime'] = trim(Q); k = np.zeros((H, W), np.uint8)
for x, y, r in ((1133, 139, 17), (1199, 148, 17), (1112, 156, 14), (1216, 170, 16)): cv2.circle(k, (x, y + OY), r, 255, -1)
b = Q.copy(); b[..., :3] = cv2.inpaint(Q[..., :3], k, 5, cv2.INPAINT_TELEA); V['hat_slime'] = [trim(Q), trim(b[:, ::-1]), trim(Q)]
# 三個方向各自的寬度、上下、左右微調（主角圖的像素），sy 直向壓縮
FIT = dict(hat_cloth=[(68, -7, 0, 1), (68, -5, 0, 1), (72, -7, 1, 1)], hat_leather=[(68, -6, 0, .84), (66, -6, 0, .84), (69, -8, 0, .84)], hat_wreath=[(68, 2, 0, .8), (68, 2, 0, .8), (64, 2, 0, .8)], hat_miner=[(72, -8, 0, .88), (72, -8, 0, .88), (70, -8, 0, .88)], hat_slime=[(60, -20, 0, .95), (60, -20, 0, .95), (60, -20, 1, .95)])
X = Y = row = 0; at = Image.new('RGBA', (1024, 600)); pos = {}
for k, vs in V.items():
    pos[k] = []
    for v, (w, dy, dx, sy) in zip(vs, FIT[k]):
        z = w * Z / v.width; i = v.resize((round(v.width * z), round(v.height * z * sy)), Image.LANCZOS)
        if X + i.width + 2 > 1024: X = 0; Y += row + 2; row = 0
        at.paste(i, (X, Y)); pos[k].append([X, Y, i.width, i.height, dx, dy]); X += i.width + 2; row = max(row, i.height)
    i = ICON[k]; z = 104 / max(i.size); i = i.resize((round(i.width * z), round(i.height * z)), Image.LANCZOS); q = Image.new('RGBA', (112, 112)); q.alpha_composite(i, ((112 - i.width) // 2, (112 - i.height) // 2)); q.save(os.path.join(R, 'assets/art/%s.png' % k), optimize=True)
at.crop((0, 0, 1024, Y + row)).save(os.path.join(R, 'assets/pack/hats.png'), optimize=True)
# 量頭的位置
HD = {}; CW, CH = 199, 188
for L_ in ('novice', 'sword', 'bow', 'mace', 'staff'):
    s = np.asarray(Image.open(os.path.join(R, 'assets/pack/c_%s.png' % L_)).convert('RGBA')).astype(int); HD[L_] = []
    for n in range(16):
        c = s[n // 4 * CH:(n // 4 + 1) * CH, n % 4 * CW:(n % 4 + 1) * CW]; r, g, b, al = [c[..., i] for i in range(4)]; h = ((al > 200) & (r > 175) & (g > 115) & (r - b > 75) & (g - b > 25)).astype(np.uint8); h[90:] = 0; h = cv2.morphologyEx(h, cv2.MORPH_OPEN, np.ones((5, 5))); q, l, st, _ = cv2.connectedComponentsWithStats(h); i = 1 + int(np.argmax(st[1:, 4])); top = int(st[i][1]); cols = np.nonzero((l == i)[top + 6:top + 22].any(0))[0]; HD[L_].append([int(round((cols[0] + cols[-1]) / 2)), top - 2])
for q in HD.values():
    for r_ in range(4):
        ty = int(np.median([v[1] for v in q[r_ * 4:r_ * 4 + 4]]))
        for v in q[r_ * 4:r_ * 4 + 4]: v[0] = (99, 98, 98, 99)[r_]; v[1] = v[1] if r_ == 3 and abs(v[1] - ty) > 2 else ty
open(os.path.join(R, 'js/hats.js'), 'w').write('/* 頭飾圖集與主角頭頂位置（tools/build_hats.py 產生）。hats：[x, y, 寬, 高, 左右微調, 上下微調]，依序正面、背面、側面 */\nPACK.hats = ' + json.dumps(pos) + ';\nPACK.heads = ' + json.dumps(HD) + ';\n')
if len(sys.argv) > 3:
    o = Image.new('RGBA', (8 * 150, 5 * 150), (96, 130, 90, 255))
    for r, k in enumerate(pos):
        for ci, (L_, n) in enumerate((('novice', 0), ('novice', 4), ('novice', 8), ('novice', 12), ('sword', 13), ('bow', 4), ('staff', 0), ('mace', 9))):
            s = Image.open(os.path.join(R, 'assets/pack/c_%s.png' % L_)).convert('RGBA').crop((n % 4 * CW, n // 4 * CH, (n % 4 + 1) * CW, (n // 4 + 1) * CH)); v = min(2, n // 4); x, y, w, h, dx, dy = pos[k][v]; i = at.crop((x, y, x + w, y + h)).resize((round(w / Z), round(h / Z)), Image.LANCZOS)
            if n // 4 == 3: i = i.transpose(Image.FLIP_LEFT_RIGHT); dx = -dx
            hx, hy = HD[L_][n]; t = Image.new('RGBA', s.size); t.alpha_composite(s); t.alpha_composite(i, (round(hx - i.width / 2 + dx), hy + dy)); o.alpha_composite(t.crop((25, 15, 175, 165)), (ci * 150, r * 150))
    o.resize((1800, 1125), Image.LANCZOS).convert('RGB').save(sys.argv[3])
