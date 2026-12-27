"""海邊的三隻魔物（海獺、海鷗、海龜）和 12 個圖示。用法：python3 -I tools/build_sea.py <上傳資料夾> <專案資料夾>"""
import os, json
A = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build_part2.py'), encoding='utf8').read(); exec(A[:A.index("person('ee5526fc'")])
mob('5b6126c5', 'm_gull', .72); mob('ef5d3a3b', 'm_otter', .72); mob('5f58c1fe', 'm_turtle', .72)
# 海獺第 6 格右邊有泡泡，受傷格有綠色火花：留著沒關係
P = src('9a16edce').convert('RGBA'); P = np.asarray(P).copy(); H, W = P.shape[0] // 3, P.shape[1] // 4
for i, k in enumerate(['it_scallop', 'it_pearl', 'it_kelp', 'it_salt', 'it_gullf', 'it_bottle', 'it_coral', 'it_seastar', 'dish_eggtart', 'dish_pannacotta', 'dish_rootveg', 'dish_kelprice']):
    q = P[i // 4 * H:i // 4 * H + H, i % 4 * W:i % 4 * W + W].copy(); al = q[..., 3].astype(np.float32); hard = (al > 200).astype(np.uint8); n, l, st, _ = cv2.connectedComponentsWithStats(hard, connectivity=8); j = 1 + int(np.argmax(st[1:, 4])); m = cv2.dilate((l == j).astype(np.uint8), np.ones((3, 3)))
    cs, _h = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); full = np.zeros_like(m); cv2.drawContours(full, cs, -1, 1, -1)
    q[..., 3] = np.where(m > 0, np.clip((al - 90) * 255 / 130, 0, 255), 0)
    yy, xx = np.where(q[..., 3] > 30); a = q[yy.min():yy.max() + 1, xx.min():xx.max() + 1]; g = resize(a, 156 / max(a.shape[:2])); o = np.zeros((160, 160, 4), np.uint8); y, x = (160 - g.shape[0]) // 2, (160 - g.shape[1]) // 2; o[y:y + g.shape[0], x:x + g.shape[1]] = g; save(o, AR + k + '.png')
print(json.dumps(SZ))
