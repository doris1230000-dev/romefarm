# 餐廳貴客的走路圖：拿現有客人的圖換衣服顏色，再畫上帽子、頭冠、圍巾。
# 用法：python3 tools/build_vip.py .
import sys, os, re, json
import numpy as np
from PIL import Image, ImageDraw
import cv2
R = sys.argv[1]; FW, FH = 199, 188; INK = (62, 38, 28, 255); Z = 4
def shift(a, sel, hue, sat, val, close=0, y0=0, y1=FH):  # 把選到的顏色換成另一個色相，明暗保留。y0～y1 是每一格裡的範圍，close 補掉零星漏選的點
    h = cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2HSV).astype(np.float32); y = (np.arange(a.shape[0]) % FH)[:, None]; m = sel(h) & (a[..., 3] > 40) & (y >= y0) & (y < y1)
    if close: m = (cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((close, close), np.uint8)) > 0) & (h[..., 2] > 70) & (a[..., 3] > 40)
    h[..., 0][m] = hue; h[..., 1][m] = np.clip(h[..., 1][m] * sat[0] + sat[1], 0, 255); h[..., 2][m] = np.clip(h[..., 2][m] * val[0] + val[1], 0, 255)
    a[..., :3] = cv2.cvtColor(h.astype(np.uint8), cv2.COLOR_HSV2RGB)
def head(f):                                            # 頭頂的位置、頭的寬度
    m = np.asarray(f)[..., 3] > 90; ys = np.nonzero(m.any(1))[0]; t = ys[0]; b = m[t + 14:t + 46]; xs = np.nonzero(b.any(0))[0]; return t, xs[0], xs[-1]
def beret(d, r, t, x0, x1):
    c = (x0 + x1) / 2; w = x1 - x0; s = {0: 1, 1: -1, 2: -1, 3: 1}[r]; c += s * 2
    P = lambda *q: [v * Z for v in q]
    t += 5; w *= .94
    d.ellipse(P(c - w * .54 + s * 4, t - 9, c + w * .54 + s * 4, t + 17), fill=(150, 38, 52, 255), outline=INK, width=2 * Z)
    d.ellipse(P(c - w * .32 + s * 6, t - 6, c + w * .1 + s * 6, t + 3), fill=(188, 66, 78, 255))
    d.rounded_rectangle(P(c - w * .43, t + 9, c + w * .43, t + 17), 4 * Z, fill=(112, 26, 40, 255), outline=INK, width=2 * Z)
    d.line(P(c + s * 4, t - 8, c + s * 7, t - 14), fill=INK, width=4 * Z)
def tiara(d, r, t, x0, x1):
    c = (x0 + x1) / 2; w = (x1 - x0) * (.42 if r != 2 else .34); P = lambda *q: [v * Z for v in q]; y = t + 11
    pts = [(c - w / 2, y), (c - w / 2 - 1, y - 11), (c - w / 4, y - 6), (c, y - 17), (c + w / 4, y - 6), (c + w / 2 + 1, y - 11), (c + w / 2, y)]
    d.polygon([(a * Z, b * Z) for a, b in pts], fill=(247, 205, 84, 255)); d.line([(a * Z, b * Z) for a, b in pts + pts[:1]], fill=INK, width=2 * Z, joint='curve')
    d.rounded_rectangle(P(c - w / 2 - 1, y - 2, c + w / 2 + 1, y + 4), 2 * Z, fill=(231, 172, 52, 255), outline=INK, width=round(1.6 * Z))
    if r != 1: d.ellipse(P(c - 3.2, y - 10, c + 3.2, y - 3.6), fill=(214, 60, 92, 255), outline=INK, width=round(1.2 * Z))
def make(src, out, recolor, hat):
    a = np.asarray(Image.open(os.path.join(R, 'assets/pack', src + '.png')).convert('RGBA')).copy(); recolor(a); im = Image.fromarray(a)
    for r in range(4):
        for k in range(4):
            box = (k * FW, r * FH, (k + 1) * FW, (r + 1) * FH); f = im.crop(box); t, x0, x1 = head(f); L = Image.new('RGBA', (FW * Z, FH * Z)); hat(ImageDraw.Draw(L), r, t, x0, x1); f.alpha_composite(L.resize((FW, FH), Image.LANCZOS)); im.paste(f, box)
    im.quantize(255, method=Image.Quantize.FASTOCTREE).save(os.path.join(R, 'assets/pack', out + '.png'), optimize=True)
# 橄欖綠西裝 → 深藍；粉紅外套 → 寶石藍，頭髮 → 金棕
def crit(a): shift(a, lambda h: (h[..., 2] < 172) & (h[..., 1] > 40), 112, (.3, 85), (.86, 0), 0, 107, 166); shift(a, lambda h: (h[..., 0] >= 14) & (h[..., 0] <= 45) & (h[..., 1] > 75) & (h[..., 2] < 150), 112, (.3, 85), (.86, 0), 0, 94, 107)
def noble(a):
    shift(a, lambda h: ((h[..., 0] >= 172) | (h[..., 0] <= 4)) & (h[..., 1] > 60) & (h[..., 2] > 135), 134, (.55, 60), (.9, 0), 5, 100, 146)
make('g_4', 'v_crit', crit, beret); make('g_3', 'v_noble', noble, tiara)
p = os.path.join(R, 'js/pack.js'); s = open(p, encoding='utf8').read()
if '"v_crit"' not in s: s = s.replace('"g_5":[199,188,4,4],', '"g_5":[199,188,4,4],"v_crit":[199,188,4,4],"v_noble":[199,188,4,4],', 1); open(p, 'w', encoding='utf8').write(s)
