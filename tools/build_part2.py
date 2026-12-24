"""第二部的圖：葛爺爺、小晨、回音菇王、吞鐵野豬王、山頂驛站、山鈴、石柱，還有菇洞、雪山、坑道、魔物小屋的地面。
用法：python3 -I tools/build_part2.py <上傳資料夾> <專案資料夾>"""
import sys, os, glob, json
import numpy as np, cv2
from PIL import Image, ImageFilter
U, R = sys.argv[1:3]; src = lambda h: Image.open(glob.glob(os.path.join(U, h + '-*'))[0]); PK = os.path.join(R, 'assets/pack/'); AR = os.path.join(R, 'assets/art/'); SZ = {}
def resize(a, z):
    a = a.astype(np.float32); s = (max(1, round(a.shape[1] * z)), max(1, round(a.shape[0] * z))); a[..., :3] *= a[..., 3:] / 255; o = cv2.resize(a, s, interpolation=cv2.INTER_AREA if z < 1 else cv2.INTER_CUBIC); q = np.clip(o[..., 3:], 1, 255); o[..., :3] = o[..., :3] * 255 / q; return np.clip(o, 0, 255).astype(np.uint8)
def save(a, f, q=255): Image.fromarray(a).quantize(q, method=Image.Quantize.FASTOCTREE).save(f, optimize=True)
def key(h):   # 綠底去背，邊緣的綠色反光一起拿掉
    a = np.asarray(src(h).convert('RGB')).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = np.maximum(r, b); al = np.clip(1 - (g - m - 24) / 110, 0, 1); a[..., 1] = np.minimum(g, m + 6 + 0 * g) * (al < 1) + g * (al >= 1); return np.dstack([a, al * 255]).clip(0, 255).astype(np.uint8)
def cells(a, cols, rows):
    """每一格取最大的一塊和它附近的碎片（音波、火花），照重心歸到格子"""
    H, W = a.shape[:2]; cw, ch = W / cols, H / rows; n, l, st, ce = cv2.connectedComponentsWithStats((a[..., 3] > 70).astype(np.uint8), connectivity=8); big = {}; own = np.zeros(n, int) - 1
    for j in range(1, n):
        i = int(ce[j][1] // ch) * cols + int(ce[j][0] // cw)
        if i not in big or st[j, 4] > st[big[i], 4]: big[i] = j
    for i, j in big.items(): own[j] = i
    for j in range(1, n):
        if own[j] < 0 and st[j, 4] > 5: own[j] = min(big, key=lambda i: np.hypot(max(st[big[i], 0] - st[j, 0] - st[j, 2], st[j, 0] - st[big[i], 0] - st[big[i], 2], 0), max(st[big[i], 1] - st[j, 1] - st[j, 3], st[j, 1] - st[big[i], 1] - st[big[i], 3], 0)))
    out = []
    for i in range(cols * rows):
        m = cv2.dilate(np.isin(l, np.where(own == i)[0]).astype(np.uint8), np.ones((3, 3))) > 0; b = a.copy(); b[..., 3][~m] = 0; yy, xx = np.where(b[..., 3] > 0); s = st[big[i]]; x0, x1, y0, y1 = xx.min(), xx.max() + 1, yy.min(), yy.max() + 1; out.append(dict(im=b[y0:y1, x0:x1], x0=x0, y0=y0, cx=(s[0] + s[2] / 2), foot=s[1] + s[3], bx=(s[0], s[0] + s[2])))
    return out
def person(h, k, tall):
    F = cells(key(h), 4, 4); FW, FH, FT = 199, 188, 180; z = tall / max(c['im'].shape[0] for c in F[:4]); s = np.zeros((FH * 4, FW * 4, 4), np.uint8); foot = [max(c['foot'] for c in F[r * 4:r * 4 + 4]) for r in range(4)]; q = src(h).width / 4
    for i, c in enumerate(F):
        r = i // 4; g = resize(c['im'], z); b = c['im'][..., 3] > 0; head = np.where(b[:int(b.shape[0] * .3)])[1]; hx = (head.min() + head.max()) / 2 if r != 9 else 0; x = round(FW / 2 - hx * z) + {2: -8, 3: 8}.get(r, 0); y = round(FT - (foot[r] - c['y0']) * z); s[r * FH + y:r * FH + y + g.shape[0], i % 4 * FW + x:i % 4 * FW + x + g.shape[1]] = g
    save(s, PK + k + '.png'); SZ[k] = [FW, FH, 4, 4]
def mob(h, k, z, order=range(12), cx=None):
    F = cells(key(h), 4, 3); foot = [max(c['foot'] for c in F[r * 4:r * 4 + 4]) for r in range(3)]; C = []
    for i in order: c = F[i]; mid = c['cx'] if not cx else c['bx'][0] + cx; C.append((resize(c['im'], z), (mid - c['x0']) * z, (foot[i // 4] - c['y0']) * z))
    hw = max(max(m, g.shape[1] - m) for g, m, _ in C); top = max(f for *_, f in C); bot = max(max(g.shape[0] - f for g, _, f in C), 2); W, H = int(np.ceil(hw * 2)) + 4, int(np.ceil(top + bot)) + 4; s = np.zeros((H * 3, W * 4, 4), np.uint8); base = H - 2 - bot
    for n, (g, m, f) in enumerate(C): x, y = n % 4 * W + round(W / 2 - m), n // 4 * H + max(0, round(base - f)); s[y:y + g.shape[0], x:x + g.shape[1]] = g[:s.shape[0] - y]
    save(s, PK + k + '.png'); SZ[k] = [W, H, 4, 3, round(base / H, 3)]; print(k, SZ[k])
person('ee5526fc', 'n_ge', 140); mob('b96161d0', 'm_dawn', .72); mob('96d50994', 'm_mushking', .86); mob('b3271e4c', 'm_ironking', .86)

# 葛爺爺立繪：上半身，跟其他人一樣的尺寸；頭像從立繪切
P = np.asarray(src('dd4b1e98').convert('RGBA')).copy(); al = P[..., 3].astype(np.float32); P[..., 3] = np.clip((al - 120) * 255 / 110, 0, 255); ys, xs = np.where(P[..., 3] > 60); print('ge', xs.min(), xs.max(), ys.min(), ys.max())
pw, ph = Image.open(AR + 'por_barton.png').size; w = xs.max() - xs.min() + 8; x0 = max(0, xs.min() - 4); y0 = max(0, ys.min() - 6); c = P[y0:y0 + round(w * ph / pw), x0:x0 + w]; save(resize(c, pw / c.shape[1]), AR + 'por_ge.png'); f = P[62:62 + 300, 310:310 + 300]; save(resize(f, 128 / 300), AR + 'face_ge.png')

# 驛站、山鈴、石柱
B = np.asarray(src('312e3dba').convert('RGBA')).copy(); al = B[..., 3].astype(np.float32); B[..., 3] = np.clip((al - 90) * 255 / 130, 0, 255)
def crop(x0, x1):
    q = B[:, x0:x1].copy(); n, l, st, _ = cv2.connectedComponentsWithStats((q[..., 3] > 40).astype(np.uint8), connectivity=8); keep = np.isin(l, [j for j in range(1, n) if st[j, 4] > 260]); q[..., 3][cv2.dilate(keep.astype(np.uint8), np.ones((3, 3))) == 0] = 0; yy, xx = np.where(q[..., 3] > 30); return q[yy.min():yy.max() + 1, xx.min():xx.max() + 1], xx.min() + x0, yy.min()
def art(a, k, w): save(resize(a, min(1, w * 1.6 / a.shape[1])), AR + k + '.png')
post, *_ = crop(0, 596); art(post, 'b_post', 236)
gate, gx, gy = crop(600, 960); art(gate, 'o_bell', 150)
# 鈴拿下來：掛著鈴的部分另外存，架子留空的
m = np.zeros(gate.shape[:2], np.uint8); poly = np.array([[772, 282], [786, 300], [806, 306], [836, 318], [858, 420], [862, 470], [866, 520], [770, 556], [760, 480], [698, 462], [700, 424], [722, 330], [742, 306], [764, 300]]) - [gx, gy]; cv2.fillPoly(m, [poly.astype(np.int32)], 1); e = gate.copy(); e[..., 3][m > 0] = 0; art(e, 'o_hook', 150)
m2 = np.zeros_like(m); poly = np.array([[762, 296], [790, 286], [800, 306], [826, 316], [850, 420], [852, 440], [826, 466], [782, 474], [735, 460], [704, 438], [704, 420], [724, 336], [742, 312]]) - [gx, gy]; cv2.fillPoly(m2, [poly.astype(np.int32)], 1); e = gate.copy(); e[..., 3][m2 == 0] = 0; yy, xx = np.where(e[..., 3] > 30); art(e[yy.min():yy.max() + 1, xx.min():xx.max() + 1], 'o_bellbody', 74)
# 石柱：草原平常沒有雪，雪的地方換成青苔；冬天用原本的
pil, *_ = crop(990, 1300); art(pil, 'o_pillar_3', 104); h = cv2.cvtColor(pil[..., :3], cv2.COLOR_RGB2HSV).astype(np.float32); sn = cv2.GaussianBlur(((h[..., 2] > 178) & (h[..., 1] < 62)).astype(np.float32), (0, 0), 1)[..., None]; q = pil.astype(np.float32); l = q[..., :3].mean(-1, keepdims=True) / 255; g = np.array([128, 156, 84]) * (.35 + .75 * l); q[..., :3] = q[..., :3] * (1 - sn) + g * sn; art(q.clip(0, 255).astype(np.uint8), 'o_pillar', 104)
# 舊爐子：爐灶壓暗
a = np.asarray(Image.open(AR + 'o_stove.png').convert('RGBA')).copy(); h = cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2HSV).astype(np.float32); fire = (h[..., 0] < 28) & (h[..., 1] > 150) & (h[..., 2] > 190); h[..., 2] = np.where(fire, h[..., 2], h[..., 2] * .72); h[..., 1] = np.where(fire, h[..., 1], h[..., 1] * .7); a[..., :3] = cv2.cvtColor(h.clip(0, 255).astype(np.uint8), cv2.COLOR_HSV2RGB); save(a, AR + 'o_furnace.png')

# 地面：從圖裡取很多小塊，沿著差異最小的線接起來，拼成不重複的大片地面。避開立體的蘑菇、石塊、柵欄
G = np.asarray(src('e912106e').convert('RGB')).astype(np.float32)
def quilt(reg, avoid, W, H, B, O, seed):
    rng = np.random.default_rng(seed); S = B - O; out = np.zeros((H + B, W + B, 3), np.float32); x0, y0, x1, y1 = reg
    pos = [(y, x) for y in range(y0, y1 - B + 1, 4) for x in range(x0, x1 - B + 1, 4) if not any(x < c and x + B > a and y < d and y + B > b for a, b, c, d in avoid)]; use = {}
    def seam(e):   # e：差異圖，回傳每一列在哪裡切
        c = e.copy()
        for i in range(1, len(c)): c[i] += np.minimum(np.minimum(np.r_[1e9, c[i - 1, :-1]], c[i - 1]), np.r_[c[i - 1, 1:], 1e9])
        m = np.zeros_like(e); j = int(np.argmin(c[-1]))
        for i in range(len(c) - 1, -1, -1):
            m[i, j:] = 1
            if i: l = max(0, j - 1); j = l + int(np.argmin(c[i - 1, l:j + 2]))
        return m
    for y in range(0, H, S):
        for x in range(0, W, S):
            cur = out[y:y + B, x:x + B]; best = []
            for p in (pos if len(pos) < 500 else [pos[i] for i in rng.choice(len(pos), 500, False)]):
                b = G[p[0]:p[0] + B, p[1]:p[1] + B]; e = (((b[:, :O] - cur[:, :O]) ** 2).mean() if x else 0) + (((b[:O] - cur[:O]) ** 2).mean() if y else 0); best.append((e * (1 + .5 * use.get((p[0] // 24, p[1] // 24), 0)) + rng.random() * 40, p))
            best.sort(key=lambda q: q[0]); p = best[int(rng.integers(0, 3))][1]; use[(p[0] // 24, p[1] // 24)] = use.get((p[0] // 24, p[1] // 24), 0) + 1; b = G[p[0]:p[0] + B, p[1]:p[1] + B]; m = np.ones((B, B), np.float32)
            if x: m[:, :O] = np.minimum(m[:, :O], seam(((b[:, :O] - cur[:, :O]) ** 2).sum(-1)))
            if y: m[:O] = np.minimum(m[:O], seam(((b[:O] - cur[:O]) ** 2).sum(-1).T).T)
            m = cv2.GaussianBlur(m, (0, 0), 1)
            if not x and not y: m[:] = 1
            else:
                if not x: m[O:, 0:O] = 1
                if not y: m[0:O, O:] = 1
            out[y:y + B, x:x + B] = b * m[..., None] + cur * (1 - m[..., None])
    return out[:H, :W]
for k, reg, avoid, W, H, B, O, z in (
    ('cave', (128, 60, 556, 330), [(360, 60, 408, 112), (215, 60, 270, 130), (420, 60, 485, 130), (128, 60, 200, 165), (505, 60, 556, 165), (128, 262, 260, 330), (462, 262, 556, 330)], 640, 640, 88, 28, 2),
    ('snowy', (720, 92, 1300, 345), [(720, 92, 912, 165), (1096, 92, 1300, 150), (720, 280, 875, 345), (1120, 268, 1300, 345)], 640, 640, 92, 30, 2),
    ('mine', (120, 430, 545, 720), [(120, 430, 262, 720), (425, 430, 545, 590), (232, 630, 270, 720), (395, 640, 545, 720)], 640, 640, 80, 26, 2),
    ('barn', (712, 452, 1300, 700), [(712, 452, 735, 700), (1285, 452, 1300, 700), (712, 640, 850, 700), (1175, 640, 1300, 700), (712, 452, 845, 505), (1170, 452, 1300, 530)], 384, 512, 100, 30, 1.5)):
    c = cv2.resize(quilt(reg, avoid, W, H, B, O, 7), None, fx=z, fy=z, interpolation=cv2.INTER_LANCZOS4); c = np.clip(c + (c - cv2.GaussianBlur(c, (0, 0), 1.6)) * .5, 0, 255).astype(np.uint8); Image.fromarray(c).save(os.path.join(R, 'assets/maps/floor_' + k + '.webp'), quality=78, method=6)

# 三隻野外魔物和掉落物
mob('07e9e613', 'm_deer', .6); mob('e3764739', 'm_beetle', .62); mob('4075a8e0', 'm_ferret', .62)
D = np.asarray(src('1e624d5e').convert('RGBA')).copy(); al = D[..., 3].astype(np.float32); D[..., 3] = np.clip((al - 110) * 255 / 120, 0, 255); IC = {}
N = [['it_moss', 'it_fur', 'it_spring', 'it_bellbit', 'it_talis'], ['it_rust', 'it_rivet', 'it_shell', 'it_gear', 'it_slag'], ['it_snowfur', 'it_icedust', 'it_wildberry', 'it_plume', 'it_iceberry']]
for r, (y0, y1) in enumerate(((58, 214), (298, 446), (524, 680))):
    for i, x in enumerate((166, 418, 671, 925, 1178)):
        q = D[y0:y1, x - 100:x + 100].copy(); n, l, st, _ = cv2.connectedComponentsWithStats((q[..., 3] > 60).astype(np.uint8), connectivity=8); big = 1 + int(np.argmax(st[1:, 4])); keep = np.isin(l, [j for j in range(1, n) if st[j, 4] > 90 or j == big]); q[..., 3][cv2.dilate(keep.astype(np.uint8), np.ones((3, 3))) == 0] = 0
        yy, xx = np.where(q[..., 3] > 60); q = q[yy.min():yy.max() + 1, xx.min():xx.max() + 1]; z = 116 / max(q.shape[:2]); q = resize(q, z); s = np.zeros((128, 128, 4), np.uint8); y, X = (128 - q.shape[0]) // 2, (128 - q.shape[1]) // 2; s[y:y + q.shape[0], X:X + q.shape[1]] = q; IC[N[r][i]] = s; save(s, AR + N[r][i] + '.png')
# 用掉落物做的三個飾品：兩個材料疊在一起當圖示
for k, a, b in (('gear_talis', 'it_talis', 'it_bellbit'), ('gear_cog', 'it_gear', 'it_rivet'), ('gear_plume', 'it_plume', 'it_icedust')):
    f = Image.fromarray(IC[b]).resize((62, 62), Image.LANCZOS); s = Image.new('RGBA', (128, 128)); g = Image.fromarray(IC[a]).resize((112, 112), Image.LANCZOS); s.alpha_composite(g, (0, 0)); s.alpha_composite(f, (64, 64)); save(np.asarray(s), AR + k + '.png')

f = os.path.join(R, 'js/pack.js'); t = open(f).read(); i = t.index('{'); q = json.loads(t[i:t.rindex('}') + 1]); q['sheets'].update(SZ); open(f, 'w').write(t[:i] + json.dumps(q, ensure_ascii=False, separators=(',', ':')) + ';\n')
