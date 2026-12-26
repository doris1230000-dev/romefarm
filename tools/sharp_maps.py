"""把 tools/upscale.py 放大四倍的圖，做成遊戲用的清楚地圖（每格 96 像素）。
放大工具會讓顏色偏一點點，所以用原圖的顏色校正回來。
用法 python3 -I tools/sharp_maps.py 四倍圖資料夾 原圖資料夾 [地圖名…]　（檔名就是地圖名，例如 lake.png）"""
import sys, os
import numpy as np, cv2
from PIL import Image
SIZE = {'cabin': (19, 15), 'tower': (15, 25)}
for k in sys.argv[3:] or sorted(f[:-4] for f in os.listdir(sys.argv[1]) if f.endswith('.png')):
    w, h = SIZE.get(k, (26, 39)); im = Image.open(os.path.join(sys.argv[1], k + '.png')).convert('RGB').resize((w * 96, h * 96), Image.LANCZOS); o = next(p for p in (os.path.join(sys.argv[2], k + e) for e in ('', '.png', '.jpg', '.webp')) if os.path.isfile(p)); z = (w * 32, h * 32); d = np.asarray(Image.open(o).convert('RGB').resize(z, Image.LANCZOS)).astype(np.float32) - np.asarray(im.resize(z, Image.LANCZOS)).astype(np.float32); d = cv2.resize(cv2.GaussianBlur(d, (0, 0), 6), im.size, interpolation=cv2.INTER_LINEAR); im = Image.fromarray((np.asarray(im).astype(np.float32) + d).clip(0, 255).astype(np.uint8)); im.save(f'assets/maps/{k}.webp', quality=80, method=6); print(k, im.size, os.path.getsize(f'assets/maps/{k}.webp') // 1024, 'KB')
