"""餐廳員工立繪：白底去背，輸出立繪與頭像。
用法：python3 -I tools/build_staff.py <上傳資料夾> <專案資料夾>"""
import sys, os, glob
import numpy as np, cv2
from PIL import Image
U, R = sys.argv[1:3]
WHO = dict(mia=('c8f29be8', (290, 90, 560, 360)), noa=('ebb2dcd3', (318, 84, 578, 344)), erin=('9305828c', (286, 84, 576, 374)), emma=('3c979335', (290, 90, 570, 370)), ruby=('10d14feb', (276, 100, 640, 464)))
for k, (h, box) in WHO.items():
    a = np.asarray(Image.open(glob.glob(os.path.join(U, h + '*'))[0]).convert('RGB')).copy(); H, W = a.shape[:2]; lo = a.min(-1); w = ((lo > 240) & (a.max(-1).astype(int) - lo < 9)).astype(np.uint8)
    n, l, s, _ = cv2.connectedComponentsWithStats(w, connectivity=4); bg = np.zeros((H, W), bool)
    for i in range(1, n):
        x, y, ww, hh, ar = s[i]; edge = x == 0 or y == 0 or x + ww == W or y + hh == H
        if edge: bg |= l == i
        elif ar > 60 and (lo[l == i].mean() > 251.5 or (k == 'erin' and x < 360 and y < 700 and y > 250)): bg |= l == i; print(k, '清掉內部白塊', tuple(int(v) for v in s[i]))
    near = cv2.dilate(bg.astype(np.uint8), np.ones((5, 5))) > 0; al = np.where(bg, 0, 255).astype(np.float32); al[near & ~bg] = np.clip((252 - lo[near & ~bg].astype(np.float32)) * 255 / 70, 0, 255)
    f = a.astype(np.float32); t = np.clip(al / 255, .02, 1)[..., None]; f = np.where((near & ~bg)[..., None], np.clip((f - 252 * (1 - t)) / t, 0, 255), f)
    n, l, s, _ = cv2.connectedComponentsWithStats((al > 60).astype(np.uint8)); keep = cv2.dilate((l == 1 + int(np.argmax(s[1:, 4]))).astype(np.uint8), np.ones((3, 3))) > 0; al[~keep] = 0; f[al == 0] = 0
    m = Image.fromarray(np.dstack([f, al]).astype(np.uint8)); fc = m.crop(box).resize((128, 128), Image.LANCZOS); fc.save(os.path.join(R, 'assets/art/face_' + k + '.png'), optimize=True)
    b = m.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox(); m = m.crop(b); m = m.crop((0, 0, m.width, round(m.height * .74))); m = m.crop(m.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()); z = 500 / m.height; m = m.resize((round(m.width * z), 500), Image.LANCZOS); m.save(os.path.join(R, 'assets/art/por_' + k + '.png'), optimize=True); print(k, m.size)
