"""風鈴鎮的手繪地圖：地面、大樹的遮罩（走到樹後面會被擋住）、東街還沒蓋時的草地。
用法 python3 -I tools/build_town.py 原圖 四倍圖（四倍圖用 tools/upscale.py 產生，讓線條清楚）"""
import sys, json
import numpy as np, cv2
from PIL import Image, ImageFilter
W, H, Z, HI = 44, 27, 52, 92; CX, CY = 1248 / 44, 30.1
im = Image.open(sys.argv[1]).convert('RGB'); im = im.crop((0, 0, im.width, round(CY * H * im.height / 832)))
im4 = Image.open(sys.argv[2]).convert('RGB').crop((0, 0, im.width * 4, im.height * 4))
# 偏黃的草地往綠色拉一點點，換季時才認得出是草
def green(p):
    q = np.asarray(p).astype(np.float32).copy(); r, g, b = q[..., 0], q[..., 1], q[..., 2]; m = (g > r * .945) & (g > b * 1.16); q[..., 0] = np.where(m, np.minimum(r, g * .955), r); return Image.fromarray(q.astype(np.uint8))
big = im.resize((W * Z, H * Z), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.4, 55, 2)); big = green(big); green(im4.resize((W * HI, H * HI), Image.LANCZOS)).save('assets/maps/town.webp', quality=82, method=6)
a = np.asarray(im)[:, :, ::-1].copy()
# 大樹：x0, y0, x1, y1（原圖像素），樹幹底部
TREES = [(24, 114, 104, 221), (257, 64, 344, 168), (219, 187, 303, 292), (304, 175, 372, 262), (473, 135, 558, 241), (540, 178, 610, 262), (776, 90, 846, 168), (744, 150, 824, 252), (823, 162, 890, 248), (894, 64, 978, 169), (980, 150, 1062, 252), (1130, 108, 1218, 212), (752, 425, 834, 531), (816, 532, 884, 616), (22, 440, 92, 524)]
hsv = cv2.cvtColor(a, cv2.COLOR_BGR2HSV); mask = np.zeros(a.shape[:2], np.uint8); out = []
for x0, y0, x1, y1 in TREES:
    p = 10; X0, Y0, X1, Y1 = max(0, x0 - p), max(0, y0 - p), min(a.shape[1], x1 + p), min(a.shape[0], y1 + p); s = a[Y0:Y1, X0:X1]; h, w = s.shape[:2]; m = np.full((h, w), cv2.GC_BGD, np.uint8)
    cx, tw, th = (x0 + x1) / 2 - X0, x1 - x0, y1 - y0; cv2.ellipse(m, (int(cx), int(y0 - Y0 + th * .39)), (int(tw * .54), int(th * .42)), 0, 0, 360, cv2.GC_PR_FGD, -1); cv2.ellipse(m, (int(cx), int(y0 - Y0 + th * .38)), (int(tw * .36), int(th * .26)), 0, 0, 360, cv2.GC_FGD, -1); cv2.rectangle(m, (int(cx - tw * .17), int(y0 - Y0 + th * .7)), (int(cx + tw * .17), y1 - Y0), cv2.GC_PR_FGD, -1); cv2.rectangle(m, (int(cx - tw * .04), int(y0 - Y0 + th * .6)), (int(cx + tw * .04), y1 - Y0 - 6), cv2.GC_FGD, -1)
    cv2.grabCut(s, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK); f = np.isin(m, (1, 3)).astype(np.uint8); f = cv2.morphologyEx(f, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(f); f = (lab == 1 + st[1:, 4].argmax()).astype(np.uint8)
    ys, xs = np.nonzero(f); q = mask[Y0:Y1, X0:X1]; r = [X0 + xs.min() - 2, Y0 + ys.min() - 2, X0 + xs.max() + 3, Y0 + ys.max() + 3]; out.append([round(r[0] / CX, 2), round(r[1] / CY, 2), round((r[2] - r[0]) / CX, 2), round((r[3] - r[1]) / CY, 2)]); q[f > 0] = len(out)
# 每棵樹自己一張遮罩，排成一列
S = 40; strip = Image.new('RGBA', (sum(round(t[2] * S) + 2 for t in out), max(round(t[3] * S) for t in out)), (0, 0, 0, 0)); x = 0
for i, t in enumerate(out):
    w, h = round(t[2] * S), round(t[3] * S); r = (t[0] * CX, t[1] * CY, (t[0] + t[2]) * CX, (t[1] + t[3]) * CY); m = Image.fromarray(((mask == i + 1) * 255).astype(np.uint8)).transform((w, h), Image.EXTENT, r, Image.BICUBIC).filter(ImageFilter.GaussianBlur(.8)); k = Image.new('RGBA', (w, h), (0, 0, 0, 255)); k.putalpha(m); strip.paste(k, (x, 0)); t += [x, 0, w, h]; x += w + 2
strip.save('assets/maps/town_trees.webp', lossless=True)
# 草地：從乾淨的草地剪小塊，羽化後拼起來
SRC = [(640, 66, 768, 96), (1060, 225, 1200, 262), (1000, 60, 1080, 140), (1080, 190, 1130, 262), (140, 352, 176, 398), (60, 530, 180, 588), (490, 345, 570, 295), (680, 520, 744, 588), (580, 560, 815, 590), (460, 620, 490, 690), (780, 620, 870, 700), (870, 758, 1200, 786), (260, 545, 340, 590)]
a4 = np.asarray(im4)[:, :, ::-1]; SRC = [s for s in SRC if s[3] > s[1] and s[2] - s[0] > 40 and s[3] - s[1] > 26]; R = np.random.default_rng(5); F = 4; SRC = [tuple(v * F for v in s) for s in SRC]; gw, gh = round(13.2 * CX * F), round(11.1 * CY * F); acc = np.zeros((gh, gw, 3), np.float32); wt = np.zeros((gh, gw, 1), np.float32); mean = np.mean([a4[s[1]:s[3], s[0]:s[2]].reshape(-1, 3).mean(0) for s in SRC], 0)
for _ in range(3200):
    s = SRC[R.integers(len(SRC))]; w, h = min(84 * F, s[2] - s[0]), min(58 * F, s[3] - s[1]); x, y = R.integers(s[0], s[2] - w + 1), R.integers(s[1], s[3] - h + 1); p = a4[y:y + h, x:x + w].astype(np.float32); p += (mean - p.reshape(-1, 3).mean(0)) * .8
    if R.random() < .5: p = p[:, ::-1]
    X, Y = R.integers(-w // 2, gw - w // 2), R.integers(-h // 2, gh - h // 2); k = np.minimum(np.minimum(np.arange(w) + 1, w - np.arange(w))[None] / 14 / F, np.minimum(np.arange(h) + 1, h - np.arange(h))[:, None] / 14 / F).clip(0, 1)[..., None]; x0, y0, x1, y1 = max(0, X), max(0, Y), min(gw, X + w), min(gh, Y + h); k = k[y0 - Y:y1 - Y, x0 - X:x1 - X]; acc[y0:y1, x0:x1] = acc[y0:y1, x0:x1] * (1 - k) + p[y0 - Y:y1 - Y, x0 - X:x1 - X] * k; wt[y0:y1, x0:x1] = np.maximum(wt[y0:y1, x0:x1], k)
acc = Image.fromarray(acc.clip(0, 255).astype(np.uint8)[:, :, ::-1]); L = green(acc.resize((round(13.2 * Z), round(11.1 * Z)), Image.LANCZOS)); L4 = green(acc.resize((round(13.2 * HI), round(11.1 * HI)), Image.LANCZOS))
# 左右兩邊碰到樹的地方要留空，不然樹會被草地切掉
o = np.asarray(big)[round(14.6 * Z):][:L.height, round(30.4 * Z):][:, :L.width].astype(np.float32); k = np.zeros((L.height, L.width), np.float32); lum = o @ [.3, .59, .11]; t = ((lum < 128) & (o[..., 1] > o[..., 0] * 1.02)).astype(np.uint8); t = cv2.morphologyEx(t, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); t = cv2.morphologyEx(t, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(t); t = np.isin(lab, [j for j in range(1, n) if st[j][4] > 260]); k[:t.shape[0], :t.shape[1]] = t; k[:, :round(12.1 * Z)] = 0
ks = cv2.resize((mask == 14).astype(np.uint8), None, fx=big.width / a.shape[1], fy=big.height / a.shape[0], interpolation=cv2.INTER_LINEAR)[round(14.6 * Z):, round(30.4 * Z):]; k[:, :80] = ks[:k.shape[0], :80]
# 左、上、下的邊緣不要一直線：用雜訊做成自然的草邊
yy, xx = np.mgrid[:L.height, :L.width]; nz = cv2.GaussianBlur(R.random((L.height, L.width)).astype(np.float32), (0, 0), 7); nz = (nz - nz.mean()) / nz.std(); e = np.clip((np.minimum(np.minimum(xx, yy + 3), L.height - 1 - yy) - 13 - nz * 5) / 7, 0, 1); k = 1 - (1 - cv2.GaussianBlur(k, (0, 0), 1.2)) * e
L4.putalpha(Image.fromarray(((1 - k) * 255).clip(0, 255).astype(np.uint8)).resize(L4.size, Image.BICUBIC)); L4.save('assets/maps/town_lawn.webp', quality=82, method=6)
print('TOWN_TREE =', json.dumps(out).replace('], [', '],['))
