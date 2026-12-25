"""把花店和田裡會用到的花草圖，莖葉之間殘留的白底清成透明（直接改 assets/pack/wild.png）。小雛菊的花瓣本來就是白的，只清大塊的。"""
import json, sys, numpy as np, cv2
root = sys.argv[1] if len(sys.argv) > 1 else '.'
t = open(root + '/js/wild-art.js', encoding='utf8').read(); P = json.loads(t[t.index('{'):t.rindex('}') + 1])
f = root + '/assets/pack/wild.png'; im = cv2.imread(f, cv2.IMREAD_UNCHANGED)
for k in ['玫瑰叢', '野花0', '野花1', '野花2', '野花3', '鳶尾', '薰衣草', '向日葵', '採草0', '採草1', '香草0', '香草1', '小草苗']:
    x, y, w, h, _ = P[k]; a = im[y:y + h, x:x + w]; c = a[..., :3].astype(int); m = ((c.min(2) > 205) & (c.max(2) - c.min(2) < 38) & (a[..., 3] > 0)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8); tot = 0
    for i in range(1, n):
        if st[i, 4] >= 4: a[lab == i] = 0; tot += st[i, 4]
    print(k, tot)
from PIL import Image
Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGRA2RGBA)).quantize(255, method=Image.Quantize.FASTOCTREE).save(f, optimize=True)
