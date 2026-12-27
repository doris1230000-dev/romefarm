"""把 tools/upscale.py 放大四倍的圖，做成遊戲用的清楚地圖（每格 96 像素）。
放大工具會讓顏色偏一點點，所以用原圖的顏色校正回來。
用法 python3 -I tools/sharp_maps.py 四倍圖資料夾 原圖資料夾 [地圖名…]　（檔名就是地圖名，例如 lake.png）"""
import sys, os
import numpy as np, cv2
from PIL import Image
SIZE = {'cabin': (19, 15), 'tower': (15, 25), 'forest': (26, 45), 'meadow': (32, 24), 'deepwood': (32, 43), 'under': (32, 43), 'cave': (27, 36), 'snowy': (28, 37), 'mine': (27, 36), 'icehall': (18, 24), 'corehall': (18, 24)}; Z = {'forest': 90, 'deepwood': 90, 'under': 90}; GREEN = ['forest', 'meadow', 'deepwood']   # 偏黃的草往綠色拉一點，換季才認得出來
WATER = {'forest': [[(21, 6.9), (24, 7.4), (24.4, 9), (23, 10.2), (24.6, 11.6), (24, 13.2), (22.6, 14.4), (24, 15), (24.6, 16.4), (23.4, 17.6), (20, 18.2), (17.6, 17.2), (17, 16.2), (18, 15.2), (20.8, 14.8), (21, 13.8), (22.6, 12), (21.6, 10), (22.8, 8.6)]], 'meadow': [[(16.6, 18), (17.8, 16.7), (19.4, 15.8), (22.4, 14.9), (24, 14.4), (27, 15), (28.4, 16), (29.3, 17.3), (28.6, 18.7), (26, 19.4), (25, 20.3), (22, 20.6), (19.5, 20), (17.6, 19.2)]],
         'deepwood': [[(3, 17), (5, 15.4), (9, 15.2), (10.4, 16.4), (8, 17.8), (5, 18.2)], [(10.4, 28), (12, 26), (15, 25.4), (19, 25.8), (21, 27.4), (20, 29.4), (17, 30), (12, 29.6)], [(24.2, 21.8), (27, 20.9), (30, 21.5), (29.4, 23), (26, 23)], [(3.6, 22), (6.4, 22), (6.4, 23.2), (3.6, 23)], [(9.6, 23.2), (14.6, 23.8), (14, 24.6), (9.6, 24.2)]]}
LEAF = {'deepwood': [[(26.2, 30), (27.6, 28.2), (32, 27.8), (32, 35.4), (24.6, 35), (25.2, 33.2), (26, 32)], [(22.6, 0), (28.6, 0), (28.4, 2), (26, 5.8), (22.8, 5.2)], [(4, 0), (10.4, 0), (10.2, 5), (8, 5.2), (4, 3)], [(28.4, 14), (32, 14), (32, 18), (28.4, 17.6)], [(0, 18), (4.6, 18.6), (4.6, 22), (0, 23)], [(3.6, 11), (6.6, 11), (6.6, 13.4), (3.6, 13)]],
        'meadow': [[(7.3, 0), (10.8, 0), (12.2, 2.4), (7.3, 2.2)], [(21.4, 0), (28.2, 0), (28, 2), (26.6, 3.6), (21.4, 4.4)], [(0, 15), (2, 14.4), (4.4, 16.4), (4.2, 18.8), (0, 20.4)], [(4.8, 20.2), (7, 20.4), (11, 22), (11, 24), (4.8, 24)], [(20.8, 22), (25, 22), (25, 24), (20.8, 24)], [(28.6, 10), (32, 10), (32, 16), (28.6, 16)], [(20.8, 3.2), (23, 3.2), (23, 4.4), (20.8, 4.4)]]}   # 秋天顏色的樹葉：先變回綠色，到了秋天遊戲會自己染紅
for k in sys.argv[3:] or sorted(f[:-4] for f in os.listdir(sys.argv[1]) if f.endswith('.png')):
    w, h = SIZE.get(k, (26, 39)); n = Z.get(k, 96); im = Image.open(os.path.join(sys.argv[1], k + '.png')).convert('RGB').resize((w * n, h * n), Image.LANCZOS); o = next(p for p in (os.path.join(sys.argv[2], k + e) for e in ('', '.png', '.jpg', '.webp')) if os.path.isfile(p)); z = (w * 32, h * 32); d = np.asarray(Image.open(o).convert('RGB').resize(z, Image.LANCZOS)).astype(np.float32) - np.asarray(im.resize(z, Image.LANCZOS)).astype(np.float32); d = cv2.resize(cv2.GaussianBlur(d, (0, 0), 6), im.size, interpolation=cv2.INTER_LINEAR); q = np.asarray(im).astype(np.float32) + d
    if k in GREEN:
        r, g, b = q[..., 0], q[..., 1], q[..., 2]; m = ((g > r * .945) & (g > b * 1.16)) | ((g > r * .84) & (g > b * 1.6)); r[:] = np.where(m, np.minimum(r, g * .955), r)
        w = np.zeros(r.shape, np.uint8)      # 溪水和水潭：拉回藍色，換季才不會被當成草
        for p in WATER.get(k, []): cv2.fillPoly(w, [np.array([(x * n, y * n) for x, y in p], np.int32)], 1)
        w = (w > 0) & (b > r * .74) & (b > g * .68); b[:] = np.where(w, np.maximum(b, g * 1.015 + 1), b)
    if k in LEAF:
        w = np.zeros(q.shape[:2], np.uint8)
        for p in LEAF[k]: cv2.fillPoly(w, [np.array([(x * n, y * n) for x, y in p], np.int32)], 255)
        r, g, b = q[..., 0], q[..., 1], q[..., 2]; t = cv2.GaussianBlur(w, (0, 0), 8).astype(np.float32) / 255 * np.clip((r - b - 38) / 34, 0, 1) * np.clip((r - g * .92) / 14, 0, 1); l = r * .3 + g * .59 + b * .11
        for c, v in ((r, .9), (g, 1.12), (b, .56)) if k == 'meadow' else ((r, .74), (g, .92), (b, .56)): c[:] = c * (1 - t) + l * v * t
    im = Image.fromarray(q.clip(0, 255).astype(np.uint8)); im.save(f'assets/maps/{k}.webp', quality=80, method=6); print(k, im.size, os.path.getsize(f'assets/maps/{k}.webp') // 1024, 'KB')
