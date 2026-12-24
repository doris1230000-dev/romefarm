"""作物、水果圖示、果樹、飼料：從一張整理好的圖集切出來。
用法：python3 -I tools/build_crops.py <圖集.png> <farm 資料夾>    需要 numpy、opencv-python-headless、Pillow"""
import sys, os
import numpy as np, cv2
from PIL import Image
SRC, R = sys.argv[1:3]; A = os.path.join(R, 'assets/art')
a = np.asarray(Image.open(SRC).convert('RGBA')).astype(np.float32); a[..., 3] = np.clip((a[..., 3] - 70) * 255 / 160, 0, 255); a = a.astype(np.uint8)   # 去掉光暈，主體補成不透明
def cut(x0, y0, x1, y1, small=5):
    b = a[y0:y1, x0:x1].copy(); n, l, s, _ = cv2.connectedComponentsWithStats((b[..., 3] > 90).astype(np.uint8), connectivity=8); keep = np.zeros(b.shape[:2], np.uint8)
    for i in range(1, n):
        if s[i][4] >= small: keep |= (l == i).astype(np.uint8)
    b[cv2.dilate(keep, np.ones((3, 3))) == 0] = 0; return Image.fromarray(b)
def trim(m): return m.crop(m.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox())
def save(m, k): m.save(os.path.join(A, k + '.png'), optimize=True)
def big(m, z): return m.resize((round(m.width * z), round(m.height * z)), Image.LANCZOS)
def icon(m, k, n=128):
    m = trim(m); m = big(m, (n - 8) / max(m.size)); o = Image.new('RGBA', (n, n)); o.alpha_composite(m, ((n - m.width) // 2, (n - m.height) // 2)); save(o, k); return o
# 1) 作物
CROP = {'cucumber': [(55, 136, 142, 209), (196, 80, 298, 209), (348, 62, 470, 209)], 'corn': [(690, 126, 762, 209), (782, 76, 864, 209), (877, 56, 974, 209)],
        'pumpkin': [(42, 318, 152, 392), (160, 286, 320, 392), (326, 262, 492, 393)], 'radish': [(570, 319, 644, 392), (698, 275, 822, 392), (852, 256, 990, 393)]}
for k, L in CROP.items():
    for b, st in zip(L, ('sprout', 'grow', 'ripe')): save(big(trim(cut(*b)), 1.35), f'crop_{k}_{st}')
# 2) 圖示
ic = {}
for k, b in dict(cucumber=(46, 484, 124, 562), strawberry=(156, 486, 228, 562), corn=(260, 484, 340, 562), pumpkin=(363, 484, 447, 562), radish=(470, 482, 553, 562), cherry=(580, 483, 658, 562), peach=(688, 489, 768, 562), apple=(798, 484, 868, 562), orange=(904, 484, 976, 562)).items(): ic[k] = icon(cut(*b), 'it_' + k)
for k in ('cherry', 'peach', 'apple', 'orange'): m = trim(ic[k]); save(m.resize((round(m.width * 56 / m.height), 56), Image.LANCZOS), 'ft_' + k)
# 草莓：圖集裡是開花的樣子 → 長大中。小苗只留葉子，收成時掛上紅草莓
g = cut(552, 142, 656, 209); w = np.asarray(g).copy(); hsv = cv2.cvtColor(w[..., :3], cv2.COLOR_RGB2HSV)
save(big(trim(g), 1.35), 'crop_strawberry_grow')
L = g.crop((0, 0, 42, 67)); L = Image.fromarray(np.where(np.dstack([(np.add.outer(np.arange(67) * -.0, np.arange(42)) < 36)] * 4), np.asarray(L), 0).astype(np.uint8)); s = Image.new('RGBA', (72, 67)); s.alpha_composite(L, (0, 0)); s.alpha_composite(L.transpose(Image.FLIP_LEFT_RIGHT), (30, 0)); s.alpha_composite(g.crop((31, 45, 76, 67)), (15, 42)); save(big(trim(s), 1.35), 'crop_strawberry_sprout')
z = big(g, 1.35); o = Image.new('RGBA', (z.width, z.height + 10)); o.alpha_composite(z, (0, 0)); f = trim(ic['strawberry'])
for x, y, h, r in ((26, 47, 32, 14), (84, 45, 31, -16), (54, 54, 36, 0)): q = big(f, h / f.height).rotate(r, Image.BICUBIC, expand=True); o.alpha_composite(q, (x, y))
save(trim(o), 'crop_strawberry_ripe')
# 3) 果樹：四棵的樹是同一棵，逐點取四張裡最一致的顏色，就得到沒有果子的樹
B = {'cherry': 231, 'peach': 431, 'apple': 628, 'orange': 825}; W, H = 172, 176; ref = None; T = {}
for k, x in B.items():
    c = np.asarray(cut(x - 5, 643, x - 5 + W, 643 + H)).astype(np.float32)
    if ref is None: ref = c
    best = min(((np.abs(np.roll(c, (dy, dx), (0, 1))[120:170, 50:120] - ref[120:170, 50:120]).mean(), dy, dx) for dy in range(-6, 7) for dx in range(-6, 7))); T[k] = np.roll(c, best[1:], (0, 1)); print(k, best)
st = np.stack(list(T.values())); D = np.abs(st[:, None] - st[None]).sum(-1); near = np.sort(D, 1)[:, 1]; pair = near.argmin(0); bare = np.take_along_axis(st, pair[None, ..., None], 0)[0]
def leafy(v): return (v[..., 3] < 90) | ((v[..., 1] >= v[..., 0] * 1.02) & (v[..., 1] >= v[..., 2])) | (v[..., :3].max(-1) < 46)
yy, xx = np.mgrid[:H, :W]; trunk = (yy > 100) & (xx > 52) & (xx < 118); calm = lambda v: (v[..., 0] - v[..., 1] < 62) & (v[..., 0] < 215)
ok = leafy(st) | (trunk[None] & calm(st)); D = np.where(ok[:, None] & ok[None], D, 1e6); near = np.sort(D + np.eye(4)[..., None, None] * 1e7, 1)[:, 0]; pair = near.argmin(0); bare = np.take_along_axis(st, pair[None, ..., None], 0)[0]
bad = (near.min(0) > 90) & (st[..., 3].max(0) > 90); bad = cv2.dilate(cv2.morphologyEx(bad.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2))), np.ones((3, 3))) > 0; bad &= ~(trunk & calm(bare)); bare8 = bare.astype(np.uint8).copy(); left = bad.copy()
for dy, dx in ((-4, 26), (-4, -26), (-22, 0), (-20, 16), (-20, -16), (-30, 0)):       # 四棵都被果子擋住的地方，用旁邊的葉子補
    v = np.roll(bare8, (-dy, -dx), (0, 1)); good = left & ~np.roll(bad, (-dy, -dx), (0, 1)) & (v[..., 3] > 200) & ~np.roll(trunk, (-dy, -dx), (0, 1)); bare8[good] = v[good]; left &= ~good
print('補葉子', int(bad.sum()), '剩', int(left.sum()))
save(Image.fromarray(bare8), 'ftree_0')
for k, t in T.items():
    df = (np.abs(t - bare8).sum(-1) > 60).astype(np.uint8); df = cv2.morphologyEx(df, cv2.MORPH_OPEN, np.ones((2, 2))); lk = cv2.dilate(df, np.ones((3, 3))); n, l, s, c = cv2.connectedComponentsWithStats(lk); fr = [i for i in range(1, n) if s[i][4] > 150]; fr.sort(key=lambda i: ((i * 7) % 5, c[i][1]))
    print(k, len(fr))
    for j, frac in enumerate((.3, .62, 1)):
        o = bare8.copy(); keep = np.isin(l, fr[:max(1, round(len(fr) * frac))]) if j < 2 else np.ones_like(l, bool); src = t.astype(np.uint8); o[keep] = src[keep]; save(Image.fromarray(o), f'ftree_{k}_{j + 1}')
sp = trim(cut(66, 706, 156, 816)); save(big(sp, 1.35), 'ft_sapling')
for k in B: o = Image.new('RGBA', (128, 128)); m = big(sp, 112 / sp.height); o.alpha_composite(m, (4, 4)); q = trim(ic[k]); q = big(q, 60 / max(q.size)); o.alpha_composite(q, (124 - q.width, 124 - q.height)); save(o, 'tree_' + k)
# 4) 飼料與飼料槽
icon(cut(42, 900, 150, 980), 'it_hay'); icon(cut(170, 898, 276, 980), 'it_feed'); icon(cut(301, 900, 405, 980), 'it_mfeed')
f = cut(170, 898, 276, 980); full = f.resize((212, 164), Image.LANCZOS); save(full, 'o_trough1')
Z = 4; from PIL import ImageDraw
P = lambda L: [((x / 6) * 2 * Z, (y / 6) * 2 * Z) for x, y in L]; X = 640
e = f.copy(); px = np.asarray(e).copy(); n, l, q0, _ = cv2.connectedComponentsWithStats((px[..., 3] > 90).astype(np.uint8)); px[cv2.dilate((l == 1 + int(np.argmax(q0[1:, 4]))).astype(np.uint8), np.ones((3, 3))) == 0] = 0; hh, ww = px.shape[:2]; yy, xx = np.mgrid[:hh, :ww];
lin = lambda x, p, q: p[1] + (x - p[0]) * (q[1] - p[1]) / (q[0] - p[0]); sx = xx * 6. + X; sy = yy * 6.; px[(sx < 925) & (sy < lin(sx, (684, 172), (925, 262)))] = 0; px[(sx >= 925) & (sy < lin(sx, (925, 262), (1244, 146)))] = 0
e = Image.fromarray(px).resize((212, 164), Image.LANCZOS); o = Image.new('RGBA', (212 * Z, 164 * Z)); d = ImageDraw.Draw(o); q = lambda L: P([(x - X, y) for x, y in L])
d.polygon(q([(682, 178), (930, 76), (1246, 150), (925, 286)]), fill='#4a2a16'); d.polygon(q([(692, 178), (930, 84), (1234, 152), (925, 278)]), fill='#a8713f'); d.polygon(q([(728, 182), (930, 104), (1196, 158), (925, 264)]), fill='#4a2a16')
d.polygon(q([(738, 184), (930, 110), (930, 176), (800, 214)]), fill='#7a4c2a'); d.polygon(q([(930, 110), (1186, 160), (1080, 204), (930, 176)]), fill='#8c5a32'); d.polygon(q([(800, 214), (930, 176), (1080, 204), (925, 262)]), fill='#5e3a20')
o = o.resize((212, 164), Image.LANCZOS); o.alpha_composite(e); save(o, 'o_trough0')
