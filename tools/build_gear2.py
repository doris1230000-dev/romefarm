"""第一部結束後的 12 件新裝備：從三張透明底的圖切出圖示，帽子另外做成正面／背面／側面。
用法：python3 -I tools/build_gear2.py <武器圖> <飾品圖> <帽子圖>   （在 romefarm 資料夾執行）"""
import sys, json
import numpy as np, cv2
from PIL import Image, ImageDraw
A = 'assets/art/'; src = [np.asarray(Image.open(p).convert('RGBA')).copy() for p in sys.argv[1:4]]
def clean(a, lo=0):
    """去掉很淡的髒點和不相連的小碎片；lo 以下的透明度當成沒有（拿掉光暈）"""
    a = a.copy(); al = a[..., 3].astype(np.float32); al = np.clip((al - lo) * 255 / (255 - lo), 0, 255); al[al < 10] = 0
    n, l, s, _ = cv2.connectedComponentsWithStats((al > 10).astype(np.uint8)); keep = [i for i in range(1, n) if s[i][4] > 60]; edge = set(l[:, 0]) | set(l[:, -1]); keep = [i for i in keep if i not in edge]; al[~np.isin(l, keep)] = 0; a[..., 3] = al.astype(np.uint8); return Image.fromarray(a)
def pm(i, f):
    """先乘透明度再縮放、旋轉，邊緣才不會帶到底下的灰色"""
    q = np.asarray(i).astype(np.float32); k = q[..., 3:] / 255; q[..., :3] *= k; ch = [f(Image.fromarray(q[..., n])) for n in range(4)]; o = np.stack([np.asarray(c) for c in ch], -1); al = np.clip(o[..., 3:], 0, 255); o[..., :3] = np.where(al > 0, o[..., :3] * 255 / np.maximum(al, 1), 0); o[..., 3:] = al; return Image.fromarray(o.clip(0, 255).round().astype(np.uint8))
size = lambda i, w, h: pm(i, lambda c: c.resize((w, h), Image.LANCZOS)); turn = lambda i, d: pm(i, lambda c: c.rotate(d, Image.BICUBIC, expand=True))
box = lambda i, t=40: i.crop(Image.fromarray(((np.asarray(i)[..., 3] > t) * 255).astype(np.uint8)).getbbox())
def icon(k, i, N=128, pad=3):
    i = box(i); z = (N - pad * 2) / max(i.size); i = size(i, round(i.width * z), round(i.height * z)); o = Image.new('RGBA', (N, N)); o.paste(i, ((N - i.width) // 2, (N - i.height) // 2)); o.save(A + k + '.png', optimize=True); return o
w, g, h = src; col = lambda a, x0, x1: a[:, x0:x1]
icon('gear_vine', clean(col(w, 60, 450))); icon('gear_moon', clean(col(w, 330, 740))); icon('gear_lamp', clean(col(w, 640, 1015)))
icon('gear_chime', turn(clean(col(w, 965, 1300), 60), -13.4))          # 轉成跟其他劍一樣的 45 度，拿在手上才對
for k, x0, x1 in (('gear_sunny', 30, 290), ('gear_compass', 300, 530), ('gear_clover', 545, 800), ('gear_apron', 815, 1045), ('gear_boots', 1065, 1310)): icon(k, clean(col(g, x0, x1), 0 if k == 'gear_clover' else 60))
def cut(a, pts):
    """正面看得到帽口裡面，戴上去會擋住臉，把那一塊拿掉"""
    m = Image.new('L', (a.shape[1], a.shape[0])); ImageDraw.Draw(m).polygon(pts, fill=255); a = a.copy(); a[np.asarray(m) > 0] = 0; return a
hc = cut(h, [(70, 612), (84, 606), (92, 600), (110, 594), (140, 591), (172, 590), (204, 591), (234, 594), (252, 600), (260, 606), (275, 640), (70, 640)])
hc = cut(hc, [(40, 960), (50, 950), (72, 946), (88, 937), (120, 928), (172, 925), (224, 928), (256, 937), (272, 946), (294, 950), (300, 990), (40, 990)])
ROW = {'hat_straw': (60, 290, [84, 84, 84], [-15, -14, -14], 5), 'hat_chef': (380, 650, [72, 72, 70], [-31, -30, -30], 6), 'hat_cat': (700, 1000, [70, 70, 71], [-26, -22, -26], 15)}
pos = {}; at = Image.new('RGBA', (1400, 260)); X = 0
for k, (y0, y1, W, dy, rot) in ROW.items():
    pos[k] = []; icon(k, clean(h[y0:y1, 0:342], 60))
    for v in range(3):
        i = clean(hc[y0:y1, v * 342:min(1024, (v + 1) * 342)], 60); i = box(turn(i, rot) if v == 2 else i); ww = W[v] * 2; hh = round(i.height * ww / i.width); i = size(i, ww, hh); at.paste(i, (X, 0)); pos[k].append([X, 0, ww, hh, 0, dy[v], 'hats2']); X += ww + 4
at.crop((0, 0, X, max(p[3] for q in pos.values() for p in q))).save('assets/pack/hats2.png', optimize=True)
open('js/hats2.js', 'w', encoding='utf8').write('/* 新頭飾的位置（tools/build_gear2.py 產生） */\nObject.assign(PACK.hats, ' + json.dumps(pos) + ');\n'); print(pos)
