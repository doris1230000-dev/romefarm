"""把 tools/upscale.py 放大四倍的圖，做成遊戲用的清楚地圖（每格 96 像素）。
放大工具會讓顏色偏一點點，所以用原圖的顏色校正回來。
用法 python3 -I tools/sharp_maps.py 四倍圖資料夾 原圖資料夾 [地圖名…]　（檔名就是地圖名，例如 lake.png）"""
import sys, os
import numpy as np, cv2
from PIL import Image
SIZE = {'cabin': (19, 15), 'tower': (15, 25), 'forest': (26, 45)}; Z = {'forest': 90}; GREEN = ['forest']   # 偏黃的草往綠色拉一點，換季才認得出來
WATER = {'forest': [[(21, 6.9), (24, 7.4), (24.4, 9), (23, 10.2), (24.6, 11.6), (24, 13.2), (22.6, 14.4), (24, 15), (24.6, 16.4), (23.4, 17.6), (20, 18.2), (17.6, 17.2), (17, 16.2), (18, 15.2), (20.8, 14.8), (21, 13.8), (22.6, 12), (21.6, 10), (22.8, 8.6)]]}
for k in sys.argv[3:] or sorted(f[:-4] for f in os.listdir(sys.argv[1]) if f.endswith('.png')):
    w, h = SIZE.get(k, (26, 39)); n = Z.get(k, 96); im = Image.open(os.path.join(sys.argv[1], k + '.png')).convert('RGB').resize((w * n, h * n), Image.LANCZOS); o = next(p for p in (os.path.join(sys.argv[2], k + e) for e in ('', '.png', '.jpg', '.webp')) if os.path.isfile(p)); z = (w * 32, h * 32); d = np.asarray(Image.open(o).convert('RGB').resize(z, Image.LANCZOS)).astype(np.float32) - np.asarray(im.resize(z, Image.LANCZOS)).astype(np.float32); d = cv2.resize(cv2.GaussianBlur(d, (0, 0), 6), im.size, interpolation=cv2.INTER_LINEAR); q = np.asarray(im).astype(np.float32) + d
    if k in GREEN:
        r, g, b = q[..., 0], q[..., 1], q[..., 2]; m = ((g > r * .945) & (g > b * 1.16)) | ((g > r * .84) & (g > b * 1.6)); r[:] = np.where(m, np.minimum(r, g * .955), r)
        w = np.zeros(r.shape, np.uint8)      # 溪水和水潭：拉回藍色，換季才不會被當成草
        for p in WATER.get(k, []): cv2.fillPoly(w, [np.array([(x * n, y * n) for x, y in p], np.int32)], 1)
        w = (w > 0) & (b > r * .74) & (b > g * .68); b[:] = np.where(w, np.maximum(b, g * 1.015 + 1), b)
    im = Image.fromarray(q.clip(0, 255).astype(np.uint8)); im.save(f'assets/maps/{k}.webp', quality=80, method=6); print(k, im.size, os.path.getsize(f'assets/maps/{k}.webp') // 1024, 'KB')
