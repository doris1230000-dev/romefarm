"""寶寶的搖籃：白底去背，縮小存成 assets/art/u_k_crib.png（家具用）和 por_baby.png、face_baby.png。
用法：python3 -I tools/build_crib.py <圖> <專案資料夾>"""
import sys, numpy as np, cv2
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).copy(); c = a.astype(np.int16); w = (c.min(-1) > 238) & (c.max(-1) - c.min(-1) < 7)
n, l, st, _ = cv2.connectedComponentsWithStats(w.astype(np.uint8), connectivity=4); edge = set(np.unique(np.concatenate([l[0], l[-1], l[:, 0], l[:, -1]]))) - {0}
for j in range(1, n):
    if st[j, 4] > 300 and j not in edge: print('空隙', [int(v) for v in st[j]])
# 木欄杆之間、搖籃底下透出來的白底也清掉；枕頭和被子是米白色，不會被選到
bg = np.isin(l, [j for j in range(1, n) if j in edge or (st[j, 4] > 300)]); near = cv2.dilate(bg.astype(np.uint8), np.ones((5, 5))) > 0
al = np.where(bg, 0, 255).astype(np.float32); soft = np.clip((250 - c.min(-1)) * 255 / 110, 0, 255); al = np.where(near & ~bg, np.minimum(al, soft), al); q = np.clip(al[..., None] / 255, .05, 1); col = np.clip((c - 253 * (1 - q)) / q, 0, 255); a = np.where((near & ~bg)[..., None], col, a).astype(np.uint8)
p = np.dstack([a, al.astype(np.uint8)]); ys, xs = np.where(al > 60); p = p[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; im = Image.fromarray(p); print(im.size)
R = sys.argv[2] + '/assets/art/'
def save(i, f): i.quantize(255, method=Image.Quantize.FASTOCTREE).save(R + f, optimize=True)
save(im.resize((300, round(im.height * 300 / im.width)), Image.LANCZOS), 'k_crib.png')
f = im.crop((int(im.width * .5), int(im.height * .16), int(im.width * .5) + 400, int(im.height * .16) + 340)); save(f.resize((128, 109), Image.LANCZOS), 'face_baby.png')
