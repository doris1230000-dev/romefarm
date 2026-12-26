"""農場的手繪地圖。原圖是最大的農場（24×31 格）；沒擴建的大小用同一張圖上下接起來。
花架、柵欄、長椅等另外做遮罩，角色走到後面會被擋住。
存一張大圖（farm.webp，用 tools/upscale.py 放大四倍的圖做，線條才清楚），每種大小在哪裡接起來寫成 FARM_CUT。
用法 python3 -I tools/build_farm.py 四倍圖"""
import sys, json
import numpy as np, cv2
from PIL import Image, ImageFilter
src = Image.open(sys.argv[1]).convert('RGB')
def load(Z):
    W, H = 24 * Z, 31 * Z; im = src.resize((W, H), Image.LANCZOS); A = np.asarray(im).astype(np.float32).copy()
    r, g, b = A[..., 0], A[..., 1], A[..., 2]; m = (g > r * .945) & (g > b * 1.16); A[..., 0] = np.where(m, np.minimum(r, g * .955), r)
    # 池水偏綠的地方拉回藍色，換季時才不會被當成草
    q = A[int(15.3 * Z):int(19.4 * Z), int(14.7 * Z):int(21.2 * Z)]; w = q[..., 2] > q[..., 0] * 1.04; q[..., 2] = np.where(w, np.maximum(q[..., 2], q[..., 1] * 1.015 + 1), q[..., 2])
    # 農田調淡一點，鋤過的土（比較深）才看得出來
    f = np.zeros((H, W), np.float32); f[int(12 * Z):int(27 * Z), int(3 * Z):int(11 * Z)] = 1; f = np.maximum(cv2.GaussianBlur(f, (0, 0), Z / 17) * (A[..., 0] < 178) * (A[..., 0] >= A[..., 1]), 0)[..., None]; A = A * (1 - f * .5) + np.array([186, 148, 106], np.float32) * f * .5
    return A
HI = load(96); Image.fromarray(HI.clip(0, 255).astype(np.uint8)).save('assets/maps/farm.webp', quality=82, method=6)
Z = 52; W, H = 24 * Z, 31 * Z; A = load(Z); C = lambda v: int(round(v * Z))
def grass(S, x, y, w, h, sx, sy):
    """用乾淨的草地蓋掉一塊"""
    p = S[C(sy):C(sy) + C(h), C(sx):C(sx) + C(w)].copy(); yy, xx = np.mgrid[:p.shape[0], :p.shape[1]]; k = np.clip(np.minimum(np.minimum(xx, p.shape[1] - 1 - xx), np.minimum(yy, p.shape[0] - 1 - yy)) / 4, 0, 1)[..., None]; q = S[C(y):C(y) + p.shape[0], C(x):C(x) + p.shape[1]]; q[:] = q * (1 - k) + p * k
def level(n):
    cut = (3 - n) * 3; S = A.copy()
    if n == 1: grass(S, 16.05, 22.66, 3.9, 1.7, 15.4, .0 + 2.05); grass(S, 13.5, 23.3, 1.6, 1, 20.2, 2.2)
    d = C(cut); D = np.abs(S[:H - d] - S[d:]).mean(2); D = cv2.GaussianBlur(D, (0, 0), 2) + .5; big = 1e6
    for x in range(W):                                    # 每一直行可以下刀的範圍
        c = x / Z; lo, hi = (12.6, 17.4 + 3 * n) if c < 11.8 else (19.75 + 3 * n, 20.5 + 3 * n) if 13.3 < c < 22.2 else (12.6, 20.5 + 3 * n); D[:C(lo), x] = big; D[C(hi):, x] = big
    K = 5; cost = D[:, 0].copy(); back = np.zeros((D.shape[0], W), np.int16)
    for x in range(1, W):
        st = np.stack([np.roll(cost, -k) + abs(k) * 1.2 for k in range(-K, K + 1)]); j = st.argmin(0); back[:, x] = j - K; cost = st[j, np.arange(len(j))] + D[:, x]
    y = int(cost.argmin()); path = np.zeros(W); 
    for x in range(W - 1, -1, -1): path[x] = y; y = int(np.clip(y + back[y, x], 0, D.shape[0] - 1))
    return [round(path[min(W - 1, round(i * .125 * Z))] / Z * 100) for i in range(193)]
CUT = [level(n) for n in range(3)]
# 會擋住人的東西：x, y, 寬, 高（格），從第幾級開始有，擴建時會不會跟著往下移
OBJ = [(2.9, 10.4, 5.2, .95, 0, 0), (9.9, 10.4, 1.2, .95, 0, 0), (1.9, 27.75, 10.15, .95, 0, 1), (13.4, 16.2, 1.2, 1.35, 0, 0), (16.2, 22.7, 3.7, 3.15, 2, 0), (16.45, 21.15, 2.2, 1.65, 1, 0), (20.6, 26, 1.6, 2.05, 3, 0), (17, 27.4, 1.2, 1.3, 3, 0)]
S = 40; strip = Image.new('RGBA', (sum(round(o[2] * S) + 2 for o in OBJ), max(round(o[3] * S) for o in OBJ))); X = 0; out = []
for x, y, w, h, lv, mv in OBJ:
    p = A[C(y):C(y + h), C(x):C(x + w)]; gr = (p.mean(2) > 150) if x == 13.4 else (p[..., 1] > p[..., 0] * 1.03) & (p.mean(2) > 95); t = (~gr).astype(np.uint8); t = cv2.morphologyEx(t, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); k, lab, st, _ = cv2.connectedComponentsWithStats(t); t = np.isin(lab, [j for j in range(1, k) if st[j][4] > 90]).astype(np.uint8); q = Image.fromarray(t * 255).filter(ImageFilter.GaussianBlur(.8)).resize((round(w * S), round(h * S)), Image.LANCZOS); z = Image.new('RGBA', q.size, (0, 0, 0, 255)); z.putalpha(q); strip.paste(z, (X, 0)); out.append([x, y, w, h, X, 0, *q.size, lv, mv]); X += q.width + 2
strip.save('assets/maps/farm_obj.webp', lossless=True); print('const FARM_CUT =', json.dumps(CUT, separators=(',', ':')) + ';'); print('const FARM_OBJ =', json.dumps(out) + ';')
