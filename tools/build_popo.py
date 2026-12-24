"""波波的走路圖（4×4：正面、背面、向左、向右）。用法：python3 tools/build_popo.py <圖檔> <專案資料夾>"""
import sys, os, json
import numpy as np, cv2
from PIL import Image
SRC, R = sys.argv[1:3]; FW, FH, FOOT, TALL = 199, 188, 180, 146
def resize(im, size):
    a = np.asarray(im).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; o = np.stack([np.asarray(Image.fromarray(a[..., i]).resize(size, Image.LANCZOS)) for i in range(4)], -1); al = np.clip(o[..., 3:], 1, 255); o[..., :3] = np.clip(o[..., :3] * 255 / al, 0, 255); return Image.fromarray(np.clip(o, 0, 255).astype(np.uint8))
a = np.asarray(Image.open(SRC).convert('RGBA')).copy(); al = np.clip((a[..., 3].astype(np.float32) - 150) * 255 / 90, 0, 255); q = a.shape[1] / 4; C = []
for r in range(4):
    for i in range(4):
        y0, x0 = round(r * q), round(i * q); b = a[y0:round(y0 + q), x0:round(x0 + q)].copy(); m = al[y0:round(y0 + q), x0:round(x0 + q)].copy()
        n, l, st, _ = cv2.connectedComponentsWithStats((m > 90).astype(np.uint8), connectivity=8); big = 1 + int(np.argmax(st[1:, 4])); m[cv2.dilate((l == big).astype(np.uint8), np.ones((3, 3))) == 0] = 0; b[..., 3] = m.astype(np.uint8); x, y, w, h, _ = st[big]; C.append((r, i, Image.fromarray(b), x, y, w, h))
z = TALL / max(c[6] for c in C if c[0] == 0); foot = {r: max(c[4] + c[6] for c in C if c[0] == r) for r in range(4)}; s = Image.new('RGBA', (FW * 4, FH * 4))
for r, i, c, x, y, w, h in C: c = resize(c, (round(c.width * z), round(c.height * z))); f = Image.new('RGBA', (FW, FH)); f.paste(c, (round(FW / 2 - c.width / 2), round(FOOT - foot[r] * z))); s.paste(f, (i * FW, r * FH)); print(r, i, w, h)
s.quantize(255, method=Image.Quantize.FASTOCTREE).save(os.path.join(R, 'assets/pack/n_popo.png'), optimize=True)
f = os.path.join(R, 'js/pack.js'); t = open(f).read(); i = t.index('{'); P = json.loads(t[i:t.rindex('}') + 1]); P['sheets']['n_popo'] = [FW, FH, 4, 4]; open(f, 'w').write(t[:i] + json.dumps(P, ensure_ascii=False, separators=(',', ':')) + ';\n')
