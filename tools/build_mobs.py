"""把一張 8 欄 × 7 列的魔物動作圖（已去背）切成遊戲用的動畫圖。
用法：python3 tools/build_mobs.py <魔物圖.png> <farm 資料夾>
原圖每列：站立、走路 ×3、攻擊、特色動作、受擊、睡覺。遊戲用 4 欄 × 3 列：第 1 列走路，第 2 列攻擊 ×3 + 特色動作，第 3 列受擊 ×2 + 睡覺 ×2"""
import sys, os, json
import numpy as np
from PIL import Image, ImageFilter
import cv2
im = Image.open(sys.argv[1]).convert('RGBA'); R = sys.argv[2]; a = np.asarray(im).astype(np.float32); K = ['cow', 'sheep', 'hen', 'duck', 'bee', 'shroom', 'fox']; Z = 2; al = a[..., 3]
al = np.where(al < 14, 0, al); a[..., 3] = al; prof = (al > 40).sum(1); cut = lambda v, c, r: c - r + int(np.argmin(np.convolve(v, np.ones(3), 'same')[c - r:c + r]))
ys = [0] + [cut(prof, c, 14) for c in (174, 314, 456, 592, 734, 870)] + [1024]; SZ = {}
def up(b, z):
    p = b.copy(); p[..., :3] *= p[..., 3:] / 255; s = (round(b.shape[1] * z), round(b.shape[0] * z)); o = np.stack([np.asarray(Image.fromarray(p[..., i]).resize(s, Image.LANCZOS)) for i in range(4)], -1); q = np.clip(o[..., 3:], 1, 255); o[..., :3] = np.clip(o[..., :3] * 255 / q, 0, 255); m = Image.fromarray(np.clip(o, 0, 255).astype(np.uint8)); s = m.convert('RGB').filter(ImageFilter.UnsharpMask(2, 60, 2)); s.putalpha(m.getchannel('A')); return s
for r, k in enumerate(K):
    row = a[ys[r]:ys[r + 1]]; v = (row[..., 3] > 40).sum(0); xs = [0] + [cut(v, c, 12) for c in (150, 271, 393, 512, 634, 754, 870)] + [1024]; F = []
    n, lab, st, _ = cv2.connectedComponentsWithStats((row[..., 3] > 30).astype(np.uint8), connectivity=8); own = np.zeros(n, int) - 1; bigs = {}
    for j in range(1, n):
        if st[j, 4] > 2200: own[j] = int(np.searchsorted(xs, st[j, 0] + st[j, 2] / 2) - 1); bigs[own[j]] = st[j]
    for j in range(1, n):
        if own[j] < 0: own[j] = 5 if k == 'cow' and 730 < st[j, 0] + st[j, 2] / 2 < 767 else min(bigs, key=lambda i: np.hypot(max(bigs[i][0] - st[j, 0] - st[j, 2], st[j, 0] - bigs[i][0] - bigs[i][2], 0), max(bigs[i][1] - st[j, 1] - st[j, 3], st[j, 1] - bigs[i][1] - bigs[i][3], 0)))
    for i in range(8):
        l, r1 = max(0, xs[i] - 14), min(1024, xs[i + 1] + 14); b = row[:, l:r1].copy(); q = lab[:, l:r1]; X = np.arange(l, r1)[None]; b[..., 3][((q > 0) & (own[q] != i)) | ((q == 0) & ((X < xs[i]) | (X >= xs[i + 1])))] = 0; hard = b[..., 3] > 170; yy, xx = np.where(hard); yf, xf = np.where(b[..., 3] > 0); core = np.where(hard.sum(1) > 6)[0]; F.append((b, xf.min(), yf.min(), xf.max() + 1, yf.max() + 1, float(xx.mean()), core.max() + 1))
    base = max(f[6] for f in F[:4]); hw = max(max(f[5] - f[1], f[3] - f[5]) for f in F); top = max(base - f[2] for f in F); bot = max(max(f[4] - base for f in F), 3); W, H = int(np.ceil(hw * 2 * Z)) + 4, int(np.ceil((top + bot) * Z)) + 4; SZ['m_' + k] = [W, H, 4, 3, round((H - 2 - bot * Z) / H, 3)]; s = Image.new('RGBA', (W * 4, H * 3))
    for n, i in enumerate([0, 1, 2, 3, 4, 4, 4, 5, 6, 6, 7, 7]):
        b, x0, y0, x1, y1, cx, c = F[i]; g = up(b[y0:y1, x0:x1], Z); y = H - 2 - round((bot + base - y0) * Z) + (0 if k == 'bee' or i == 6 else round((base - c) * Z)); f = Image.new('RGBA', (W, H)); f.paste(g, (max(0, round(W / 2 - (cx - x0) * Z)), max(0, y))); s.paste(f, (n % 4 * W, n // 4 * H))
    s.quantize(255, method=Image.Quantize.FASTOCTREE).save(os.path.join(R, 'assets/pack/m_' + k + '.png'), optimize=True); print(k, W, H, 'foot', round((H - 2 - bot * Z) / H, 3))
f = os.path.join(R, 'js/pack.js'); t = open(f).read(); i = t.index('{'); P = json.loads(t[i:t.rindex('}') + 1]); P['sheets'].update(SZ); open(f, 'w').write(t[:i] + json.dumps(P, ensure_ascii=False, separators=(',', ':')) + ';\n')
