"""把「產出物品」兩張圖（已去背、含文字標題）切成物品圖示。
用法：python3 tools/build_items.py <第一張.png> <第二張.png> <farm 資料夾>"""
import sys, os
import numpy as np, cv2
from PIL import Image
A, B, R = sys.argv[1:4]; N = 160
# 每列：上下範圍、每格中心 x、名稱
BR = [((74, 220), [106, 268, 431, 594, 755, 918], ['it_milk', None, 'it_egg', 'it_goldegg', 'it_duckegg', 'it_honey']),
      ((334, 472), [106, 268, 431, 594, 755, 918], ['it_amber', 'it_truffle', 'it_root', 'it_wool', 'it_fluff', 'it_feather']),
      ((584, 724), [106, 268, 431, 594, 755, 918], ['it_tail', 'it_bristle', 'it_wax', 'it_purewax', 'it_starfur', 'it_crystal']),
      ((838, 960), [78, 186, 296, 402, 512, 620, 728, 836, 944], ['it_fang', 'it_claw', 'it_wolfclaw', 'it_tusk', 'it_rune', 'it_gel', 'it_dew', 'it_spore', 'it_cap'])]
AR = [((104, 236), [186], ['it_honeymilk'])]
for f, rows in ((B, BR), (A, AR)):
    a = np.asarray(Image.open(f).convert('RGBA')).copy()
    for (y0, y1), cs, ks in rows:
        for i, (c, k) in enumerate(zip(cs, ks)):
            if not k: continue
            l = (cs[i - 1] + c) // 2 if i else max(0, c - 80); r = (cs[i + 1] + c) // 2 if i + 1 < len(cs) else min(1024, c + 80)
            if len(cs) == 1: l, r = c - 52, c + 52
            b = a[y0:y1, l:r].copy(); al = b[..., 3]; al[al < 10] = 0; n, lab, st, _ = cv2.connectedComponentsWithStats((al > 60).astype(np.uint8), connectivity=8)
            big = 1 + int(np.argmax(st[1:, 4])); W = b.shape[1]
            for j in range(1, n):   # 去掉隔壁的碎片與雜點
                x, y, w, h, s = st[j]
                if j != big and (s < 6 or x == 0 or x + w == W or y == 0 or y + h == b.shape[0]): al[lab == j] = 0
            ys, xs = np.where(al > 24); b = b[ys.min():ys.max() + 1, xs.min():xs.max() + 1].astype(np.float32); h, w = b.shape[:2]; z = (N - 8) / max(h, w); b[..., :3] *= b[..., 3:] / 255; g = cv2.resize(b, (round(w * z), round(h * z)), interpolation=cv2.INTER_CUBIC); g = np.clip(g, 0, 255); q = np.clip(g[..., 3:], 1, 255); g[..., :3] = np.clip(g[..., :3] * 255 / q, 0, 255); o = Image.new('RGBA', (N, N)); im = Image.fromarray(g.astype(np.uint8)); o.paste(im, ((N - im.width) // 2, (N - im.height) // 2)); o.save(os.path.join(R, 'assets/art', k + '.png'), optimize=True); print(k, w, h, end=' | ')
