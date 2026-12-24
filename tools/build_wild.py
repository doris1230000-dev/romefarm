"""湖畔與花田的物件表：去掉畫進去的灰白棋盤格，切成一張小圖集（assets/pack/wild.png）與位置表（js/wild-art.js）。
用法：python3 -I tools/build_wild.py <上傳資料夾> <專案資料夾>"""
import sys, os, glob, json
import numpy as np, cv2
from PIL import Image
U, R = sys.argv[1:3]
# 名字: (x, y, w, h, 遊戲裡的寬度)
A = {'樹大0': (36,88,200,226,196), '樹大1': (242,88,174,226,172), '樹大2': (428,100,190,214,188), '樹大3': (631,112,162,202,166), '樹花0': (37,328,149,168,150), '樹花1': (191,323,147,173,150), '樹花2': (346,333,144,163,148),
 '灌木大': (37,515,176,112,124), '灌木花': (229,513,183,113,130), '灌木蘆': (430,504,182,123,132), '蘆叢': (625,500,170,127,128), '睡蓮0': (35,643,142,85,92), '睡蓮1': (183,640,137,88,88), '睡蓮2': (329,649,112,76,74), '小草苗': (465,664,60,60,40), '小草花0': (538,654,67,70,46), '小草花1': (617,656,69,68,46), '蕨類大': (688,649,109,76,72),
 '苔岩0': (39,807,155,112,118), '苔岩1': (201,832,104,84,82), '苔岩2': (318,849,88,61,64), '踏石0': (444,822,174,96,112), '踏石1': (630,834,163,83,104), '倒木': (38,928,194,113,150), '箭牌': (254,947,80,94,64), '路牌': (345,941,76,100,62), '香蒲': (515,931,89,112,64), '枯蘆0': (610,949,77,94,56), '枯蘆1': (700,937,89,107,64),
 '採草0': (36,1125,75,81,50), '採草1': (115,1138,69,70,48), '莓叢': (187,1125,87,82,70), '木箱': (290,1127,76,79,58), '提籃': (363,1133,66,74,48), '碎石0': (442,1131,79,75,72), '碎石1': (526,1144,73,62,66), '棧橋': (619,1088,176,132,176)}
B = {'樹開0': (32,177,186,224,182), '樹開1': (226,177,186,224,182), '樹開2': (419,177,185,224,182), '樹開3': (616,177,179,223,176), '灌木開0': (39,420,146,104,104), '灌木開1': (206,417,140,107,102), '灌木開2': (366,416,140,108,102), '花架': (535,446,255,221,236), '向日葵': (44,537,107,131,70), '薰衣草': (166,551,98,116,62), '玫瑰叢': (281,559,114,109,76), '鳶尾': (414,548,98,120,62),
 '花柵0': (41,768,146,101,116), '花柵1': (190,767,148,102,118), '貨堆': (361,748,226,129,180), '蜂箱0': (604,748,102,128,88), '蜂箱1': (695,767,96,108,82), '立石0': (41,895,125,113,92), '立石1': (177,917,106,90,78), '立石2': (297,895,97,116,70), '花推車': (431,892,159,120,132), '花牌0': (605,885,85,127,64), '花牌1': (704,897,81,115,60),
 '野花0': (44,1105,78,96,48), '野花1': (129,1106,75,93,48), '野花2': (210,1103,83,98,48), '野花3': (301,1100,76,100,46), '香草0': (397,1122,71,77,48), '香草1': (475,1117,72,81,48), '澆水壺': (565,1109,70,55,50), '蜜罐': (658,1132,61,69,44), '陶罐': (727,1128,60,73,42)}
def clean(h):
    a = np.asarray(Image.open(glob.glob(os.path.join(U, h + '*'))[0]).convert('RGB')); lo = a.min(-1).astype(int); sat = a.max(-1).astype(int) - lo; w = ((lo > 218) & (sat < 12)).astype(np.uint8); n, l, s, _ = cv2.connectedComponentsWithStats(w, connectivity=4); bg = np.zeros(w.shape, bool)
    for i in range(1, n):
        x, y, ww, hh, ar = s[i]
        if x == 0 or y == 0 or ar > 2000: bg |= l == i
        elif ar >= 14: # 夾在枝葉、欄杆之間的棋盤格：灰白、平坦
            p = a[l == i].astype(int)
            if p.std(0).mean() < 7.5 and abs(p.mean(0) - p.mean()).max() < 2.2: bg |= l == i
    near = (cv2.dilate(bg.astype(np.uint8), np.ones((3, 3))) > 0) & ~bg; al = np.where(bg, 0, 255).astype(np.float32)
    f = a.astype(np.float32); al[near] = np.clip((247 - lo[near]) * 255 / 95, 0, 255); t = np.clip(al / 255, .05, 1)[..., None]; f = np.where(near[..., None], np.clip((f - 245 * (1 - t)) / t, 0, 255), f); al[al < 50] = 0; f[al == 0] = 0
    return np.dstack([f, al]).astype(np.uint8)
def rs(im, size):
    a = np.asarray(im).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; o = np.stack([np.asarray(Image.fromarray(a[..., i]).resize(size, Image.LANCZOS)) for i in range(4)], -1); q = np.clip(o[..., 3:], 1, 255); o[..., :3] = np.clip(o[..., :3] * 255 / q, 0, 255); return Image.fromarray(np.clip(o, 0, 255).astype(np.uint8))
P = []
for h, D in (('4251c4d8', A), ('496f9adc', B)):
    a = clean(h)
    for k, (x, y, w, hh, W) in D.items():
        c = a[max(0, y):y + hh, max(0, x):x + w].copy(); n, l, s, _ = cv2.connectedComponentsWithStats((c[..., 3] > 60).astype(np.uint8), connectivity=8)
        for i in range(1, n):   # 隔壁物件的邊角、零星雜點
            e = s[i][0] == 0 or s[i][0] + s[i][2] == c.shape[1] or s[i][1] == 0 or s[i][1] + s[i][3] == c.shape[0]
            if s[i][4] < 10 or (e and s[i][4] < .12 * s[1:, 4].max()): c[l == i] = 0
        im = Image.fromarray(c); b = im.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox(); im = im.crop(b); P.append([k, im, W])
P.sort(key=lambda q: -q[1].height); X = Y = H = 0; pos = {}; WID = 1024
for k, im, W in P:
    if X + im.width + 2 > WID: X = 0; Y += H + 2; H = 0
    pos[k] = [X, Y, im.width, im.height, W]; H = max(H, im.height); X += im.width + 2
o = Image.new('RGBA', (WID, Y + H)); [o.paste(im, tuple(pos[k][:2])) for k, im, W in P]; o.quantize(255, method=Image.Quantize.FASTOCTREE).save(os.path.join(R, 'assets/pack/wild.png'), optimize=True); print(o.size, len(P))
open(os.path.join(R, 'js/wild-art.js'), 'w').write('/* 由 tools/build_wild.py 產生：湖畔、花田物件在圖集裡的位置 [x, y, 寬, 高, 遊戲裡的寬度] */\nwindow.WILD_ART = ' + json.dumps(pos, ensure_ascii=False, separators=(',', ':')) + ';\n')
