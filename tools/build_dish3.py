"""把透明底「4 欄 3 列」料理圖切成 12 張 160×160 的料理圖示。盤子上方的熱氣只留一小段，圖示才不會變小。
用法：python3 tools/build_dish3.py <圖檔> <romefarm 資料夾>"""
import sys, os
import numpy as np, cv2
from PIL import Image
F, R = sys.argv[1:3]
NAMES = ['radishcake', 'cornsoup', 'hotpot', 'gratin', 'sandwich', 'potatoball', 'cherrypie', 'orangecake', 'smoothie', 'fruittea', 'glowstew', 'icebowl']
A = np.array(Image.open(F).convert('RGBA')); H, W = A.shape[0] // 3, A.shape[1] // 4
for i, k in enumerate(NAMES):
    a = A[i // 4 * H:i // 4 * H + H, i % 4 * W:i % 4 * W + W].copy(); n, lab, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 215).astype(np.uint8), connectivity=8)
    x, y, w, h = st[1 + int(np.argmax(st[1:, 4]))][:4]; t = min(y, 26)
    a = a[y - t:y + h + 2, max(0, x - 3):x + w + 3].astype(np.float32); a[:t, :, 3] *= np.linspace(0, 1, t)[:, None]
    p = Image.fromarray(a.astype(np.uint8)).convert('RGBa'); z = 156 / max(p.size); p = p.resize((round(p.width * z), round(p.height * z)), Image.LANCZOS).convert('RGBA')
    q = Image.new('RGBA', (160, 160)); q.alpha_composite(p, ((160 - p.width) // 2, (160 - p.height) // 2 if p.height < 120 else 158 - p.height)); q.save(os.path.join(R, 'assets/art', f'dish_{k}.png'), optimize=True)
