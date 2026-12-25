"""頭目的專屬武器和材料：透明底 3 欄 2 列 → 圖示。冰核外圍有一圈實心的藍光（法杖的光是半透明的，用透明度就能切掉），從外面往內倒水把它去掉。
用法：python3 -I tools/build_boss_gear.py <圖檔> <專案資料夾>"""
import sys, os
import numpy as np, cv2
from PIL import Image
F, R = sys.argv[1:3]; a = np.asarray(Image.open(F).convert('RGBA')).copy(); H, W = a.shape[:2]
N = [['gear_frostbow', 'gear_froststaff', 'it_icecore'], ['gear_magma', 'gear_maul', 'it_lavacore']]
for r in range(2):
    for c in range(3):
        k = N[r][c]; b = a[r * 390:(r + 1) * 390 if r == 0 else H, c * W // 3 + 0:(c + 1) * W // 3].copy(); al = b[..., 3].astype(np.float32); al = np.clip((al - 90) * 255 / 120, 0, 255)
        if k == 'it_icecore':
            rgb = b[..., :3].astype(np.float32); s = cv2.GaussianBlur(rgb, (0, 0), 1); o = b[..., 3] > 200; ring = o & (cv2.erode(o.astype(np.uint8), np.ones((13, 13))) == 0)
            col = np.median(rgb[ring], 0); near = np.linalg.norm(s - col, axis=2) < 46; free = (near | ~o).astype(np.uint8); n, lab = cv2.connectedComponents(free, connectivity=4); keep = {lab[0, 0]}
            cut = np.isin(lab, list(keep)) & (free > 0); cut = cv2.dilate(cut.astype(np.uint8), np.ones((2, 2))) > 0; m = cv2.GaussianBlur((~cut).astype(np.float32), (0, 0), .7); al = np.minimum(al, np.clip((m - .35) * 2.2, 0, 1) * 255)
        n, lab, st, _ = cv2.connectedComponentsWithStats((al > 60).astype(np.uint8), connectivity=8); big = [i for i in range(1, n) if st[i][4] > (150 if 'staff' in k else 1500)]; al[~(cv2.dilate(np.isin(lab, big).astype(np.uint8), np.ones((3, 3))) > 0)] = 0
        b[..., 3] = al; m = Image.fromarray(b); m = m.crop(m.getchannel('A').point(lambda v: 255 if v > 50 else 0).getbbox()); z = 124 / max(m.size); m = m.convert('RGBa').resize((round(m.width * z), round(m.height * z)), Image.LANCZOS).convert('RGBA')
        q = Image.new('RGBA', (128, 128)); q.alpha_composite(m, ((128 - m.width) // 2, (128 - m.height) // 2)); q.save(os.path.join(R, 'assets/art', k + '.png'), optimize=True)
