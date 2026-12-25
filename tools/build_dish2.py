"""把透明底「5 欄 2 列」甜點圖切成 10 張 160×160 的料理圖示。
用法：python3 tools/build_dish2.py <圖檔> <romefarm 資料夾>"""
import sys, os
import numpy as np, cv2
from PIL import Image
F, R = sys.argv[1:3]
NAMES = ['strawcake', 'custard', 'cookie', 'pizza', 'icecream', 'peachtart', 'pumpkinpie', 'cheesecake', 'cornbread', 'honeycake']
a = np.array(Image.open(F).convert('RGBA')); n, lab, st, ce = cv2.connectedComponentsWithStats((a[..., 3] > 60).astype(np.uint8), connectivity=8)
big = [i for i in range(1, n) if st[i][4] > 6000]; assert len(big) == 10, len(big)
big.sort(key=lambda i: (ce[i][1] > a.shape[0] / 2, ce[i][0]))
for i, k in zip(big, NAMES):
    m = cv2.dilate((lab == i).astype(np.uint8), np.ones((3, 3))); b = a.copy(); b[..., 3] = b[..., 3] * m; x, y, w, h = st[i][:4]
    p = Image.fromarray(b[y - 1:y + h + 1, x - 1:x + w + 1]).convert('RGBa'); z = 156 / max(p.size); p = p.resize((round(p.width * z), round(p.height * z)), Image.LANCZOS).convert('RGBA')
    q = Image.new('RGBA', (160, 160)); q.alpha_composite(p, ((160 - p.width) // 2, (160 - p.height) // 2 if p.height < 120 else 158 - p.height)); q.save(os.path.join(R, 'assets/art', f'dish_{k}.png'), optimize=True)
