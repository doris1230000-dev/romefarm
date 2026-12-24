"""手繪地圖：放大地圖圖片，並產生可以走的範圍（js/painted.js）。
每格 = 原圖 32 像素，半格一個節點。用法：python3 -I tools/build_maps.py <上傳資料夾> <專案資料夾> [檢查圖資料夾]"""
import sys, os, glob, json
import numpy as np, cv2
from PIL import Image
U, R = sys.argv[1:3]; DBG = sys.argv[3] if len(sys.argv) > 3 else None
MAPS = {
    'lake': dict(src='bba96681', water=1, walk=[(350,0),(350,80),(330,108),(290,128),(240,138),(150,172),(100,190),(98,300),(62,345),(62,415),(98,480),(104,508),(140,520),(140,560),(100,575),(72,598),(0,606),(0,664),(60,672),(92,700),(98,722),(150,728),(148,775),(138,830),(98,838),(98,880),(62,925),(64,965),(94,1010),(98,1072),(160,1092),(200,1150),(250,1182),(310,1208),(326,1248),(508,1248),(530,1206),(590,1186),(655,1172),(668,1135),(712,1108),(766,1095),(748,1072),(704,1066),(704,1032),(738,1018),(748,985),(770,945),(778,880),(772,800),(752,772),(702,768),(702,722),(742,712),(738,668),(692,652),(678,612),(680,560),(684,470),(735,440),(742,400),(782,362),(744,300),(738,240),(768,205),(756,185),(715,172),(664,146),(640,122),(560,112),(500,108),(486,72),(486,0)], solid=[]),
    'flower': dict(src='e0400c33', water=0, walk=[(368,0),(368,95),(335,122),(250,128),(245,152),(145,152),(120,140),(92,176),(66,215),(86,300),(88,420),(66,470),(88,560),(90,690),(62,740),(88,800),(92,900),(64,960),(72,1080),(110,1122),(150,1150),(250,1150),(330,1160),(352,1180),(352,1248),(482,1248),(482,1180),(505,1160),(590,1150),(690,1150),(722,1122),(760,1080),(768,960),(746,900),(744,800),(768,740),(746,690),(744,560),(768,470),(744,420),(744,300),(766,215),(740,176),(712,140),(690,152),(585,152),(580,126),(500,122),(468,95),(468,0)],
        solid=[[165,172,180,128],[112,215,235,90],[155,300,100,52],[487,172,180,110],[487,215,235,90],[575,300,90,52],[112,422,140,130],[112,465,235,85],[155,545,190,58],[575,422,145,130],[487,465,235,90],[487,550,175,52],[160,680,185,130],[112,722,235,85],[112,805,135,55],[487,680,180,110],[487,722,235,85],[575,805,145,55],[112,935,140,130],[112,980,235,85],[155,1060,190,55],[575,935,145,130],[487,980,235,85],[487,1060,175,52]]),
}
out = {}
for k, M in MAPS.items():
    im = Image.open(glob.glob(os.path.join(U, M['src'] + '*'))[0]).convert('RGB'); a = np.asarray(im).astype(int); H, W = a.shape[:2]; r, g, b = a[..., 0], a[..., 1], a[..., 2]
    walk = np.zeros((H, W), np.uint8); cv2.fillPoly(walk, [np.array(M['walk'], np.int32)], 1); wat = np.zeros((H, W), np.uint8)
    if M['water']:
        m = ((b > r + 12) & (b > g - 34)).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((31, 31))); n, l, s, _ = cv2.connectedComponentsWithStats(m)
        for i in range(1, n):
            if s[i][4] > 12000: wat |= (l == i).astype(np.uint8)
        print(k, '水池', [tuple(int(v) for v in q) for q in s[1:] if q[4] > 12000]); wat &= walk
    bad = (1 - walk) | cv2.dilate(wat, np.ones((9, 9)))
    for x, y, w, h in M['solid']: bad[y:y + h, x:x + w] = 1
    c = lambda m, n: m[:H // n * n, :W // n * n].reshape(H // n, n, W // n, n).mean((1, 3))
    blk = c(bad.astype(float), 16) > .5; dirt = ((r > g + 8) & (g > b + 25) & (r > 150)).astype(float); D = c(dirt, 32); G = c(wat.astype(float), 32); w32 = c(walk.astype(float), 32)
    sol = np.zeros((H, W));
    for x, y, w, h in M['solid']: sol[y:y + h, x:x + w] = 1
    B = c(sol, 32)
    rows = [''.join('w' if G[j, i] > .5 else 'b' if B[j, i] > .5 else '#' if w32[j, i] < .4 else 'd' if D[j, i] > .55 else '.' for i in range(W // 32)) for j in range(H // 32)]
    out[k] = dict(w=W // 32, h=H // 32, blk=[''.join('#' if v else '.' for v in q) for q in blk], g=rows)
    big = im.resize((W * 2, H * 2), Image.LANCZOS); q = np.asarray(big).astype(np.float32); q = np.clip(q + (q - cv2.GaussianBlur(q, (0, 0), 1.6)) * .55, 0, 255); Image.fromarray(q.astype(np.uint8)).save(os.path.join(R, 'assets/maps', k + '.webp'), quality=84, method=6)
    if DBG:
        d = a.copy()
        for j in range(blk.shape[0]):
            for i in range(blk.shape[1]):
                if blk[j, i]: d[j * 16:j * 16 + 16, i * 16:i * 16 + 16] = d[j * 16:j * 16 + 16, i * 16:i * 16 + 16] * .5 + np.array([120, 0, 40])
        for t in range(0, W, 32): d[:, t] = d[:, t] * .7 + (70 if t % 160 else 0)
        for t in range(0, H, 32): d[t] = d[t] * .7 + (70 if t % 160 else 0)
        Image.fromarray(np.clip(d, 0, 255).astype(np.uint8)).save(os.path.join(DBG, 'mask_' + k + '.png'))
open(os.path.join(R, 'js/painted.js'), 'w').write('/* 由 tools/build_maps.py 產生：手繪地圖的可走範圍（半格）與地面種類（整格） */\nwindow.PAINTED = ' + json.dumps(out, indent=1) + ';\n')
