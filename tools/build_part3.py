"""第三部的圖：海瑟、瑟雅、瑪莎的走路圖，小潮、背鈴蟹、提燈水母，劇情道具，潮音港、燈塔島、潮洞、霧海的船。
還沒登場，所以圖的尺寸和可以走的範圍先寫在 tools/part3.json，不進 js（登記進 js/pack.js 就會在開機時載入）。
立繪另外用 build_person.py 做。用法：python3 -I tools/build_part3.py <上傳資料夾> <專案資料夾> <檢查圖資料夾>"""
import os, json
A = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build_part2.py'), encoding='utf8').read(); exec(A[:A.index("person('ee5526fc'")])
DBG = sys.argv[3]; green = key
def magenta(h):   # 洋紅底：綠頭髮的人用
    a = np.asarray(src(h).convert('RGB')).astype(np.float32); e = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]; al = np.clip(1 - (e - 24) / 110, 0, 1); e = np.where(al < 1, np.maximum(e, 0), 0); a[..., 0] -= e; a[..., 2] -= e; return np.dstack([a, al * 255]).clip(0, 255).astype(np.uint8)
person('e2d9468d', 'n_haise', 146); person('de570906', 'n_martha', 140); key = magenta; person('b7164cb8', 'n_seya', 146); key = green
mob('361544de', 'm_seal', .5); mob('a7ff6f98', 'm_bellcrab', .95); mob('aedb4b58', 'm_lampjelly', .95)
# 道具：圖下面的字不要
P = key('af4a5f7e'); PROPS = {}
for i, (k, w) in enumerate([('o_msgboard', 210), ('o_tidegate', 300), ('o_tidegate2', 300), ('o_tidebell', 90), ('o_ferry', 280), ('o_wagon', 230), ('o_crab1', 170), ('o_crab2', 170)]):
    x, (y0, y1) = i % 4 * 336, ((0, 346), (440, 698))[i // 4]; q = P[y0:y1, x:x + 336].copy(); n, l, st, _ = cv2.connectedComponentsWithStats((q[..., 3] > 70).astype(np.uint8), connectivity=8); j = 1 + int(np.argmax(st[1:, 4])); q[..., 3][cv2.dilate((l == j).astype(np.uint8), np.ones((3, 3))) == 0] = 0; yy, xx = np.where(q[..., 3] > 30); q = q[yy.min():yy.max() + 1, xx.min():xx.max() + 1]; q = resize(q, min(1, w * 1.6 / q.shape[1])); save(q, AR + k + '.png'); PROPS[k] = w
# 地圖：座標用原圖 1024×1536 的，縮成 832×1248 以後跟湖畔、花田一樣大（26×39 格）
MAPS = {
    'port': dict(src='38bcf693', walk=[(500,0),(495,370),(470,402),(250,402),(190,412),(150,470),(155,600),(178,640),(180,790),(230,850),(290,890),(420,895),(418,1000),(410,1100),(402,1200),(398,1268),(628,1268),(622,1200),(616,1100),(610,1000),(604,895),(740,895),(800,830),(850,760),(866,640),(848,590),(850,480),(860,430),(750,402),(660,376),(575,368),(565,0)]),
    'tide': dict(src='b8543a47', walk=[(480,1335),(600,1345),(605,1250),(585,1185),(510,1150),(560,1118),(680,1085),(800,1050),(830,1000),(780,960),(740,895),(690,860),(600,815),(520,775),(460,730),(475,670),(560,620),(700,578),(850,535),(960,475),(950,400),(890,315),(800,255),(640,215),(480,200),(330,240),(180,300),(95,365),(90,420),(180,480),(260,530),(385,590),(390,620),(300,660),(240,720),(300,775),(390,820),(490,880),(540,920),(480,985),(380,1025),(290,1080),(270,1140),(330,1200),(400,1240),(445,1290)]),
    'isle': dict(src='42d6e5b4', walk=[(180,430),(300,470),(420,498),(560,520),(660,486),(740,508),(850,500),(880,570),(940,620),(930,690),(850,770),(800,810),(770,900),(730,960),(745,1080),(740,1150),(860,1165),(900,1200),(800,1240),(640,1262),(628,1370),(450,1370),(440,1262),(260,1230),(330,1150),(270,1090),(230,1010),(130,968),(170,945),(330,935),(320,860),(270,800),(180,740),(160,690),(120,620),(130,560),(220,500),(170,460)], solid=[(125,540,168,100),(230,600,175,88),(290,520,155,130),(718,570,182,114)]),
    'ferry': dict(src='9c708420', walk=[(515,165),(640,215),(655,310),(770,372),(830,430),(850,600),(880,800),(900,945),(828,960),(828,1075),(840,1150),(790,1205),(600,1215),(430,1215),(215,1215),(140,1120),(212,1108),(212,1000),(188,905),(135,890),(152,700),(192,590),(212,440),(255,345),(380,308),(424,250),(395,205)]),
}
out = {}
for k, M in MAPS.items():
    im = src(M['src']).convert('RGB').resize((832, 1248), Image.LANCZOS); H, W = 1248, 832; walk = np.zeros((H, W), np.uint8); cv2.fillPoly(walk, [np.round(np.array(M['walk']) * .8125).astype(np.int32)], 1)
    for q in M.get('solid', []): x, y, w, h = [round(v * .8125) for v in q]; walk[y:y + h, x:x + w] = 0
    blk = (1 - walk).reshape(78, 16, 52, 16).mean((1, 3)) > .5
    n, l = cv2.connectedComponents((~blk).astype(np.uint8), connectivity=4); print(k, '可走', int((~blk).sum()), '分成', n - 1, '塊')
    out[k] = dict(w=26, h=39, blk=[''.join('#' if v else '.' for v in q) for q in blk])
    big = src(M['src']).convert('RGB').resize((1664, 2496), Image.LANCZOS); q = np.asarray(big).astype(np.float32); q = np.clip(q + (q - cv2.GaussianBlur(q, (0, 0), 1.6)) * .45, 0, 255); Image.fromarray(q.astype(np.uint8)).save(os.path.join(R, 'assets/maps', k + '.webp'), quality=82, method=6)
    d = np.asarray(im).astype(float); m = np.kron(blk, np.ones((16, 16))) > 0; d[m] = d[m] * .5 + np.array([120, 0, 40]); Image.fromarray(d.clip(0, 255).astype(np.uint8)).save(os.path.join(DBG, 'mask_' + k + '.png'))
json.dump(dict(sheets=SZ, props=PROPS, maps=out), open(os.path.join(R, 'tools/part3.json'), 'w'), ensure_ascii=False, indent=1)
