"""居民的走路圖、立繪、頭像（希洛 xilo、尤安 ewan）。立繪要白底或透明底，走路圖要綠底。
用法：python3 -I tools/build_person.py <立繪> <走路圖> <專案資料夾> <代號> <頭像左上 x,y,邊長> [頭部佔圖高的比例，清髮絲白縫用]"""
import sys, os, json
import numpy as np, cv2
from PIL import Image
POR, WALK, R = sys.argv[1:4]; ID = sys.argv[4]; FX, FY, FS = map(int, sys.argv[5].split(',')); HAIR = float(sys.argv[6]) if len(sys.argv) > 6 else 0; PK = os.path.join(R, 'assets/pack/'); AR = os.path.join(R, 'assets/art/')
def resize(a, z):
    a = a.astype(np.float32); s = (max(1, round(a.shape[1] * z)), max(1, round(a.shape[0] * z))); a[..., :3] *= a[..., 3:] / 255; o = cv2.resize(a, s, interpolation=cv2.INTER_AREA if z < 1 else cv2.INTER_CUBIC); q = np.clip(o[..., 3:], 1, 255); o[..., :3] = o[..., :3] * 255 / q; return np.clip(o, 0, 255).astype(np.uint8)
def save(a, f): Image.fromarray(a).quantize(255, method=Image.Quantize.FASTOCTREE).save(f, optimize=True)
if WALK != '-':   # 走路圖還沒有時填 -，只做立繪和頭像
    # 走路圖：綠底去背，每格取最大的一塊，每列腳底對齊
    a = np.asarray(Image.open(WALK).convert('RGB')).astype(np.float32); m = np.maximum(a[..., 0], a[..., 2]); g = a[..., 1]; al = np.clip(1 - (g - m - 24) / 110, 0, 1); a[..., 1] = np.where(al < 1, np.minimum(g, m + 4), g); a = np.dstack([a, al * 255]).clip(0, 255).astype(np.uint8)
    n, l, st, ce = cv2.connectedComponentsWithStats((a[..., 3] > 70).astype(np.uint8), connectivity=8); big = sorted(sorted(range(1, n), key=lambda j: -st[j, 4])[:16], key=lambda j: (int(ce[j][1] // (a.shape[0] / 4)), ce[j][0])); print([tuple(int(v) for v in st[j]) for j in big])
    FW, FH, FT, z = 199, 188, 180, 146 / max(st[j, 3] for j in big[:4]); s = np.zeros((FH * 4, FW * 4, 4), np.uint8)
    for i, j in enumerate(big):
        r = i // 4; x, y, w, h, _ = st[j]; b = a[y - 2:y + h + 2, x - 2:x + w + 2].copy(); b[..., 3][cv2.dilate((l[y - 2:y + h + 2, x - 2:x + w + 2] == j).astype(np.uint8), np.ones((3, 3))) == 0] = 0
        c = resize(b, z); hd = np.where(b[:int(h * .22), :, 3] > 90)[1]; cx = (hd.min() + hd.max()) / 2 * z; foot = max(st[k, 1] + st[k, 3] for k in big[r * 4:r * 4 + 4]); X = round(FW / 2 - cx); Y = round(FT - (foot - y + 2) * z); s[r * FH + Y:r * FH + Y + c.shape[0], i % 4 * FW + X:i % 4 * FW + X + c.shape[1]] = c
    save(s, PK + 'n_' + ID + '.png'); f = os.path.join(R, 'js/pack.js'); t = open(f).read(); i = t.index('{'); P = json.loads(t[i:t.rindex('}') + 1]); P['sheets']['n_' + ID] = [FW, FH, 4, 4]; open(f, 'w').write(t[:i] + json.dumps(P, ensure_ascii=False, separators=(',', ':')) + ';\n')
# 立繪：白底（或透明底）去背，從外圍往內清，手臂和身體之間的空隙也清掉；切成跟其他人一樣的比例
im = Image.open(POR).convert('RGBA'); p = np.asarray(im).copy(); a0 = p[..., 3].astype(np.float32)
if (a0 < 128).mean() < .02:
    c = p[..., :3].astype(np.int16); w = (c.min(-1) > 238) & (c.max(-1) - c.min(-1) < 6); n, l, st, _ = cv2.connectedComponentsWithStats(w.astype(np.uint8), connectivity=4); edge = set(np.unique(np.concatenate([l[0], l[:, 0], l[:, -1]]))) - {0}
    print('空隙', [tuple(int(v) for v in st[j]) for j in range(1, n) if j not in edge and st[j, 4] > 250]); bg = np.isin(l, [j for j in range(1, n) if j in edge or st[j, 4] > 40]); near = cv2.dilate(bg.astype(np.uint8), np.ones((5, 5))) > 0
    pale = ((c.min(-1) > 205) & (c.max(-1) - c.min(-1) < 16)).astype(np.uint8); Y = np.arange(c.shape[0])[:, None] < c.shape[0] * HAIR   # 髮絲間的白縫（只清頭部）
    l2 = cv2.connectedComponents((((pale > 0) & Y) & ~bg).astype(np.uint8), connectivity=4)[1]
    for _ in range(3): hit = np.unique(l2[cv2.dilate(bg.astype(np.uint8), np.ones((15, 15))) > 0]); bg = bg | np.isin(l2, hit[hit > 0])
    near = cv2.dilate(bg.astype(np.uint8), np.ones((5, 5))) > 0
    al = np.where(bg, 0, 255).astype(np.float32); soft = np.clip((250 - c.min(-1)) * 255 / 110, 0, 255); al = np.where(near & ~bg, np.minimum(al, soft), al); q = np.clip(al[..., None] / 255, .05, 1); col = np.clip((c - 253 * (1 - q)) / q, 0, 255); p[..., :3] = np.where((near & ~bg)[..., None], col, p[..., :3]).astype(np.uint8)
else: al = np.clip((a0 - 215) * 255 / 35, 0, 255)
n, l, st, _ = cv2.connectedComponentsWithStats((al > 60).astype(np.uint8), connectivity=8); k = 1 + int(np.argmax(st[1:, 4])); al[cv2.dilate((l == k).astype(np.uint8), np.ones((3, 3))) == 0] = 0; p[..., 3] = al.astype(np.uint8); x, y, w, h, _ = st[k]; print('por', x, y, w, h)
c = p[max(0, y - 6):y + h, max(0, x - 6):x + w + 6]; save(resize(c, 342 / c.shape[1]), AR + 'por_' + ID + '.png'); f = p[FY:FY + FS, FX:FX + FS]; save(resize(f, 128 / FS), AR + 'face_' + ID + '.png')
