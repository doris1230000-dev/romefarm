"""新居民（巴頓、朵莉）的走路圖、頭像，和四道新料理的圖示。
用法：python3 tools/build_new.py <上傳資料夾> <farm 資料夾>"""
import sys, os, glob, json, colorsys
import numpy as np, cv2
from PIL import Image
U, R = sys.argv[1:3]; src = lambda h: Image.open(glob.glob(os.path.join(U, h + '-*'))[0]).convert('RGBA'); FW, FH, FOOT = 199, 188, 180
def resize(im, size):
    a = np.asarray(im).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; o = np.stack([np.asarray(Image.fromarray(a[..., i]).resize(size, Image.LANCZOS)) for i in range(4)], -1); al = np.clip(o[..., 3:], 1, 255); o[..., :3] = np.clip(o[..., :3] * 255 / al, 0, 255); return Image.fromarray(np.clip(o, 0, 255).astype(np.uint8))
def person(h, k, tall):
    im = src(h); a = np.asarray(im).copy(); al = a[..., 3].astype(np.float32); print(k, im.size, 'alpha', np.percentile(al, [0, 25, 50, 75, 100])); al = np.clip((al - 150) * 255 / 90, 0, 255); q = im.width / 4; s = Image.new('RGBA', (FW * 4, FH * 4)); C = []
    for r in range(4):
        for i in range(4):
            y0, x0 = round(r * q), round(i * q); b = a[y0:round(y0 + q), x0:round(x0 + q)].copy(); m = al[y0:round(y0 + q), x0:round(x0 + q)].copy(); n, l, st, _ = cv2.connectedComponentsWithStats((m > 90).astype(np.uint8), connectivity=8); big = 1 + int(np.argmax(st[1:, 4])); m[cv2.dilate((l == big).astype(np.uint8), np.ones((3, 3))) == 0] = 0; b[..., 3] = m.astype(np.uint8); x, y, w, hh, _ = st[big]; C.append((r, i, Image.fromarray(b), x, y, w, hh))
    z = tall / max(c[6] for c in C if c[0] == 0); foot = {r: max(c[4] + c[6] for c in C if c[0] == r) for r in range(4)}
    for r, i, c, x, y, w, hh in C: c = resize(c, (round(c.width * z), round(c.height * z))); f = Image.new('RGBA', (FW, FH)); f.paste(c, (round(FW / 2 - c.width / 2), round(FOOT - foot[r] * z))); s.paste(f, (i * FW, r * FH))
    s.quantize(255, method=Image.Quantize.FASTOCTREE).save(os.path.join(R, 'assets/pack', k + '.png'), optimize=True)
person('b9d29df7', 'n_barton', 146); person('69841b1b', 'n_dolly', 139)
A = os.path.join(R, 'assets/art')
for o, k, box in (('new_beard', 'barton', (8, 0, 232, 224)), ('new_doll', 'dolly', (22, 0, 292, 270))):
    p = os.path.join(A, o + '.png'); q = os.path.join(A, 'por_' + k + '.png')
    if os.path.exists(p): os.replace(p, q)
    Image.open(q).convert('RGBA').crop(box).resize((128, 128), Image.LANCZOS).save(os.path.join(A, 'face_' + k + '.png'), optimize=True)
def hue(k, out, rule):
    a = np.asarray(Image.open(os.path.join(A, k + '.png')).convert('RGBA')).copy(); h = cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2HSV).astype(np.float32); yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]; rule(h, xx / a.shape[1], yy / a.shape[0]); a[..., :3] = cv2.cvtColor(np.clip(h, 0, 255).astype(np.uint8), cv2.COLOR_HSV2RGB); Image.fromarray(a).save(os.path.join(A, out + '.png'), optimize=True)
blue = lambda h: (h[..., 0] > 95) & (h[..., 0] < 170) & (h[..., 1] > 45)
def pie(h, x, y): m = blue(h); h[..., 0][m] = 4; h[..., 1][m] = np.clip(h[..., 1][m] * 1.15 + 40, 0, 235); h[..., 2][m] = np.clip(h[..., 2][m] * 1.5 + 20, 0, 240)
def jelly(h, x, y): m = (h[..., 0] > 84) & (h[..., 0] < 170) & (h[..., 1] > 40); d = h[..., 2] < 150; h[..., 0][m] = 15; h[..., 1][m] = np.clip(h[..., 1][m] * 1.1, 0, 230); h[..., 2][m & d] = np.clip(h[..., 2][m & d] * 1.6, 0, 235)
def soup(h, x, y): m = (((x - .505) / .37) ** 2 + ((y - .455) / .165) ** 2 < 1) & (h[..., 1] < 105) & (h[..., 2] > 150) & (h[..., 0] < 34); h[..., 0][m] = 15; h[..., 1][m] = np.clip(120 + h[..., 1][m] * .9, 0, 215); h[..., 2][m] = np.clip(h[..., 2][m] * 1.02, 0, 250)
hue('dish_pie', 'dish_applepie', pie); hue('dish_jelly', 'dish_orange', jelly); hue('dish_soup', 'dish_pumpkin', soup); hue('dish_stew', 'dish_radish', lambda h, x, y: h.__setitem__((((((x - .5) / .4) ** 2 + ((y - .4) / .2) ** 2 < 1) & ((h[..., 0] < 12) | (h[..., 0] > 170)) & (h[..., 1] > 110)), 1), np.minimum(h[(((x - .5) / .4) ** 2 + ((y - .4) / .2) ** 2 < 1) & ((h[..., 0] < 12) | (h[..., 0] > 170)) & (h[..., 1] > 110)][:, 1] * .28, 70)))
f = os.path.join(R, 'js/pack.js'); t = open(f).read(); i = t.index('{'); P = json.loads(t[i:t.rindex('}') + 1]); S = P['sheets']; S['n_barton'] = S['n_dolly'] = [FW, FH, 4, 4]
open(f, 'w').write(t[:i] + json.dumps(P, ensure_ascii=False, separators=(',', ':')) + ';\n')
