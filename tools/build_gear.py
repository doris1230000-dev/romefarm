"""新武器與盾牌：把一排三件的圖切成去背圖示。
用法：python3 tools/build_gear.py <上傳資料夾> <farm 資料夾>"""
import sys, os, glob
import numpy as np, cv2
from PIL import Image
U, R = sys.argv[1:3]
JOBS = {'ecbf1ae4': (600, 60, ['gear_shield', 'gear_tower', 'gear_jelly']), 'efb9ec7b': (572, 110, ['gear_short', 'gear_knight', 'gear_dew'])}   # 圖檔開頭：(文字上緣, 透明門檻, 由左到右的名字)
for f, (cut, th, names) in JOBS.items():
    a = np.asarray(Image.open(glob.glob(os.path.join(U, f + '*'))[0]).convert('RGBA')).copy(); a[cut:] = 0; a[..., 3] = np.clip((a[..., 3].astype(float) - th) * 255 / (235 - th), 0, 255)
    W = a.shape[1] // 3
    for i, k in enumerate(names):
        b = a[:, i * W:(i + 1) * W].copy(); n, l, s, _ = cv2.connectedComponentsWithStats((b[..., 3] > 90).astype(np.uint8)); big = 1 + int(np.argmax(s[1:, 4])); keep = cv2.dilate((l == big).astype(np.uint8), np.ones((5, 5))); near = np.zeros_like(keep)
        for j in range(1, n):
            if s[j][4] > 40: near |= (l == j).astype(np.uint8)
        b[(keep | near) == 0] = 0; m = Image.fromarray(b); m = m.crop(m.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()); z = 122 / max(m.size); m = m.resize((round(m.width * z), round(m.height * z)), Image.LANCZOS)
        o = Image.new('RGBA', (128, 128)); o.alpha_composite(m, ((128 - m.width) // 2, (128 - m.height) // 2)); o.save(os.path.join(R, 'assets/art', k + '.png'), optimize=True)
