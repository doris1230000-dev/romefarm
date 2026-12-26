/* 風鈴鎮的手繪地圖（圖用 tools/build_town.py 產生）、大樹、路燈。房子還是原本的物件，疊在地圖上面。 */
"use strict";
for (const k of ['farm', 'farm_obj', 'ruins_obj', 'deepwood_obj', 'under_obj']) PAINTED[k] = {};
PAINTED.town = {}; PAINTED.town_trees = {}; PAINTED.town_lawn = {};
/* 手繪地圖用比較高的解析度畫（M.q 倍），線條才不會糊。f(x, G)：G 是每格幾像素 */
const inked = (c, M, s, f) => { const G = GP * M.q, W = Math.round(M.w * G), H = Math.round(M.h * G); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingQuality = 'high'; f(c, G, W, H); if (s !== 1) SEAS.paint(c, c.canvas, s, W, H); c.restore(); };
/* 原圖的顏色保留，把季節色淡淡疊上去（A：每一季疊多少，soft：再加一層暖色或冷色） */
const softly = (c, M, s, img, base, A, soft) => inked(c, M, 1, (x, G, W, H) => {
  x.drawImage(img, 0, 0, W, H); if (!A[s]) return; const t = canvas(W, H), q = t.getContext('2d'); q.scale(M.q, M.q); base.call(M, q, s); x.globalAlpha = A[s]; x.drawImage(t, 0, 0); x.globalAlpha = 1; t.width = 1;
  if (soft) { x.globalCompositeOperation = 'soft-light'; x.fillStyle = s === 2 ? 'rgba(255,150,70,.42)' : 'rgba(225,238,255,.4)'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; }
});
def('o_tlamp', 70, 170, 1, c => {
  shadow(c, 35, 158, 22, 6); sh(c, rr(24, 146, 22, 14, 4), '#7d7f8c', { lw: 4 }); ln(c, [[35, 148], [35, 56]], INK, 11); ln(c, [[35, 148], [35, 56]], '#5d6074', 5); [70, 132].forEach(y => sh(c, rr(28, y, 14, 7, 3), '#8b8fa6', { lw: 3 }));
  c.save(); c.shadowColor = '#ffe08a'; c.shadowBlur = 16; sh(c, p => { p.moveTo(20, 26); p.lineTo(50, 26); p.lineTo(45, 56); p.lineTo(25, 56); p.closePath(); }, '#ffe7a0', { lw: 4, hi: ['#fffbe0', el(35, 40, 6, 9)] }); c.restore(); sh(c, p => { p.moveTo(14, 27); p.lineTo(35, 10); p.lineTo(56, 27); p.closePath(); }, '#5d6074', { lw: 4 }); sh(c, el(35, 9, 4, 4), '#d9b04a', { lw: 3 });
});
const TOWN_LAMP = [[9.6, 12.8], [20.4, 12.8], [9.6, 17.4], [20.4, 17.5], [13.3, 21.7], [16.7, 21.7], [13.3, 6.2], [16.7, 6.2], [1.7, 12.7], [29, 12.7], [41.8, 12.8], [28.4, 22.6], [36, 15.9], [42.6, 16.4]];
/* 大樹：x, y, 寬, 高（格），後面四個是遮罩在 town_trees.webp 裡的位置 */
const TOWN_TREE = [[0.88, 3.75, 2.82, 3.62, 0, 0, 113, 145],[9.03, 2.09, 3.14, 3.55, 115, 0, 126, 142],[7.69, 6.18, 3.07, 3.59, 243, 0, 123, 144],[10.68, 5.75, 2.47, 2.96, 368, 0, 99, 118],[16.71, 4.52, 3.03, 3.49, 469, 0, 121, 140],[19.04, 5.85, 2.64, 2.86, 592, 0, 106, 114],[27.39, 2.99, 2.47, 2.69, 700, 0, 99, 108],[26.16, 4.92, 2.86, 3.52, 801, 0, 114, 141],[29.02, 5.38, 2.43, 2.89, 917, 0, 97, 116],[31.52, 2.16, 2.96, 3.49, 1016, 0, 118, 140],[34.55, 4.88, 2.93, 3.59, 1136, 0, 117, 144],[39.88, 3.62, 3.0, 3.46, 1255, 0, 120, 138],[26.48, 14.12, 3.0, 3.59, 1377, 0, 120, 144],[28.77, 17.67, 2.43, 2.82, 1499, 0, 97, 113],[0.71, 14.58, 2.61, 2.79, 1598, 0, 104, 112]];
{
  const M = MAPS.town; M.q = 1.4375;
  fill(M.g, 'w', [3, 3, 5, 2], [4, 2, 3, 1], [4, 5, 3, 1]); fill(M.g, 'd', [26, 23, 5, 2]); M.back = [];
  M.props = [...M.props.filter(q => q[0].slice(0, 2) !== 'p_'), ...TOWN_LAMP.map(([x, y]) => ['o_tlamp', x, y])];
  /* 畫在地圖上的石牆、長椅、木箱、陶罐、花推車，和樹幹 */
  M.solid.push([11.3, 2.6, 2.4, .6], [16.3, 2.6, 2.6, .6], [5, 6.2, .9, .5], [22, 7, .9, .5], [10.9, 16.8, 1, .5], [18.2, 16.8, 1, .5], [6.9, 20.8, .9, .5], [8, 22.3, .6, .4], [12.1, 22.1, 1.5, .6], ...TOWN_TREE.map(t => [t[0] + t[2] / 2 - .32, t[1] + t[3] - .5, .64, .36]));
  TOWN_GLOW.push(...TOWN_LAMP.map(([x, y]) => [x, y - 2, 0xffe0a0]));
  M.paint = (c, s) => inked(c, M, s, (x, G, W, H) => {
    x.drawImage(PAINTED.town.img, 0, 0, W, H);
    /* 東街的廣場：還沒蓋的那一半先是草地 */
    const a = EAST.has('fount'), b = EAST.has('market'); if (!a || !b) {
      const X = a ? 35.95 : 30.4, R = b ? 36.05 : 43.6, Y = 14.6, h = 11.1, L = canvas((R - X) * G, h * G), l = L.getContext('2d'); l.drawImage(PAINTED.town_lawn.img, (30.4 - X) * G, 0, 13.2 * G, h * G);
      if (a || b) { const d = l.createLinearGradient(a ? 0 : L.width, 0, a ? G * .22 : L.width - G * .22, 0); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, '#000'); l.globalCompositeOperation = 'destination-in'; l.fillStyle = d; l.fillRect(0, 0, L.width, L.height); } x.drawImage(L, X * G, Y * G); L.width = 1;
    }
    /* 房子腳下的影子 */
    const oval = (X, Y, A, B, f) => { x.fillStyle = f; x.beginPath(); x.ellipse(X * G, Y * G, A * G, B * G, 0, 0, 7); x.fill(); };
    [[5.5, 11, 2.7], [5, 22.2, 2.5], [10.4, 22.2, 2.4], [19.6, 22.2, 2.4], [25, 22.2, 2.3], [24, 11, 2.4]].concat(EAST.has('book') ? [[32.6, 11.3, 2.2]] : []).forEach(([X, Y, r]) => { oval(X, Y, r, .5, 'rgba(60,44,20,.14)'); oval(X, Y, r * .85, .36, 'rgba(60,44,20,.12)'); });
  });
}
/* 春天有幾棵開成粉紅色，秋天每棵樹的顏色不一樣 */
const townTint = (c, i, s) => {
  const col = s === 0 ? [0, '#f7a8c8', 0, '#ffc4dc', 0][i % 5] : s === 2 ? ['#d8452a', '#e8b030', '#e0762a', 0][i % 4] : 0; if (!col) return; const k = canvas(c.width, c.height), q = k.getContext('2d'), h = c.height; q.drawImage(c, 0, 0);
  const g = q.createLinearGradient(0, h * .6, 0, h * .74), [r, a, b] = [1, 3, 5].map(n => parseInt(col.slice(n, n + 2), 16)); g.addColorStop(0, `rgba(${r},${a},${b},.8)`); g.addColorStop(1, `rgba(${r},${a},${b},0)`); q.globalCompositeOperation = 'color'; q.fillStyle = g; q.fillRect(0, 0, k.width, h); if (s === 0) { q.globalCompositeOperation = 'soft-light'; q.fillStyle = g; q.fillRect(0, 0, k.width, h); q.fillRect(0, 0, k.width, h); } q.globalCompositeOperation = 'destination-in'; q.drawImage(c, 0, 0);
  const x = c.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.drawImage(k, 0, 0); k.width = 1;
};
/* 走到大樹、柵欄後面會被擋住：樣子直接從地面剪下來，換季時顏色一定一樣 */
const cutouts = (W, tag, list, img, tint) => { const g = W.textures.get('g_' + W.mapId + W.sea).getSourceImage(), G = GP * W.M.q; return list.map(([x, y, w, h, sx, sy, sw, sh_, dy = 0], i) => { const k = tag + i; if (!W.textures.exists(k)) { const c = canvas(Math.round(w * G), Math.round(h * G)), q = c.getContext('2d'); q.drawImage(img, sx, sy, sw, sh_, 0, 0, c.width, c.height); q.globalCompositeOperation = 'source-in'; q.drawImage(g, x * G, (y - dy) * G, w * G, h * G, 0, 0, c.width, c.height); if (tint) tint(c, i, W.sea); W.textures.addCanvas(k, c); } return W.add.image(x * T, (y - dy + h) * T, k).setOrigin(0, 1).setDisplaySize(w * T, h * T).setDepth((y - dy + h) * T - 6); }); };
const paintedBits = W => {
  const M = W.M, tag = W.mapId === 'town' ? `tt_${M.es || ''}_${W.sea}_` : W.mapId === 'farm' ? `tt_f${M.lv}_${W.sea}_` : W.mapId === 'ruins' ? 'tt_ruins_' : W.mapId === 'deepwood' ? `tt_dw_${W.sea}_` : W.mapId === 'under' ? 'tt_under_' : ''; W.textures.getTextureKeys().forEach(k => { if (k.startsWith('tt_') && !(tag && k.startsWith(tag))) W.textures.remove(k); });
  if (W.mapId === 'town') W.trees.push(...cutouts(W, tag, TOWN_TREE, PAINTED.town_trees.img, townTint)); if (W.mapId === 'farm') cutouts(W, tag, FARM_OBJ.filter(o => M.lv >= o[8]).map(o => [...o.slice(0, 8), o[9] ? (3 - M.lv) * FD_ROW : 0]), PAINTED.farm_obj.img); if (W.mapId === 'ruins') W.trees.push(...cutouts(W, tag, RUIN_OBJ, PAINTED.ruins_obj.img)); if (W.mapId === 'deepwood') W.trees.push(...cutouts(W, tag, DEEP_OBJ, PAINTED.deepwood_obj.img)); if (W.mapId === 'under') W.trees.push(...cutouts(W, tag, UNDER_OBJ, PAINTED.under_obj.img));
};
/* 農場：最大的那張圖，沒擴建時把下半部往上接。FARM_CUT 是接縫的高度（每 1/8 格一個，單位 1/100 格） */
const farmPaint = (c, s, M) => inked(c, M, s, (x, G, W) => {
  const im = PAINTED.farm.img, n = M.lv, H = 31 * G; x.drawImage(im, 0, 0, W, H); if (n > 2) return;
  if (n === 1) [[16.05, 22.66, 3.9, 1.7, 15.4, 2.05], [13.5, 23.3, 1.6, 1, 20.2, 2.2]].forEach(([X, Y, w, h, sx, sy]) => {   // 還沒出現的花架頂端，用草地蓋掉
    const p = canvas(w * G, h * G), q = p.getContext('2d'), z = im.width / 24, e = .08; q.drawImage(im, sx * z, sy * z, w * z, h * z, 0, 0, p.width, p.height); q.globalCompositeOperation = 'destination-in';
    [[p.width, 0, w], [0, p.height, h]].forEach(([a, b, l]) => { const g = q.createLinearGradient(0, 0, a, b); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(e / l, '#000'); g.addColorStop(1 - e / l, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(0, 0, p.width, p.height); }); x.drawImage(p, X * G, Y * G);
  });
  [[-.04, .35], [-.015, .5], [.02, 1]].forEach(([o, a]) => { x.save(); x.beginPath(); x.moveTo(0, H); FARM_CUT[n].forEach((y, i) => x.lineTo(i / 8 * G, (y / 100 + o) * G)); x.lineTo(W, H); x.closePath(); x.clip(); x.globalAlpha = a; x.drawImage(im, 0, -(3 - n) * FD_ROW * G, W, H); x.restore(); });
});
/* 花架、柵欄、長椅（tools/build_farm.py）：x, y, 寬, 高, 遮罩位置四個, 第幾級開始有, 會不會跟著擴建往下移 */
const FARM_CUT = [[1423,1423,1423,1402,1402,1404,1410,1442,1458,1462,1442,1404,1404,1404,1404,1404,1404,1402,1392,1369,1356,1363,1356,1358,1363,1385,1385,1385,1383,1383,1383,1383,1383,1383,1344,1337,1337,1335,1325,1325,1323,1323,1331,1337,1337,1337,1337,1338,1338,1335,1333,1335,1338,1350,1350,1350,1350,1371,1419,1446,1485,1485,1490,1512,1512,1531,1533,1533,1533,1540,1540,1531,1531,1531,1531,1531,1531,1531,1531,1540,1540,1540,1540,1540,1563,1577,1596,1610,1602,1602,1602,1623,1638,1683,1719,1787,1844,1873,1879,1883,1887,1902,1902,1902,1902,1927,1963,1998,2002,2002,1998,1998,1998,1998,2000,2000,2008,2027,2027,2027,2004,2000,2000,2000,2006,2031,2048,2048,2048,2046,2025,2025,2027,2027,2021,2000,2000,2000,2000,1998,1998,1998,2000,1998,1998,2000,2000,2000,1998,1998,2000,2002,2002,2000,1998,2002,2002,2002,2000,2000,1996,1996,1998,2000,2002,2002,2002,2002,2023,2023,2019,2013,2013,2037,2040,2040,2010,2000,1998,1987,1933,1879,1854,1844,1842,1888,1908,1919,1898,1892,1873,1875,1875],[1921,1921,1923,1921,1921,1921,1923,1923,1935,1935,1931,1904,1902,1902,1904,1904,1913,1913,1913,1913,1908,1900,1900,1900,1910,1879,1867,1873,1892,1892,1890,1890,1890,1890,1890,1890,1892,1904,1906,1908,1908,1906,1906,1906,1910,1912,1912,1887,1887,1887,1888,1888,1888,1888,1888,1888,1888,1888,1869,1838,1838,1838,1838,1838,1838,1838,1838,1838,1815,1815,1815,1815,1815,1815,1823,1823,1823,1823,1844,1848,1873,1900,1925,1925,1940,1942,1942,1954,1954,1952,1952,1952,1952,1985,2002,2002,2052,2069,2073,2077,2094,2123,2190,2200,2246,2298,2300,2300,2300,2335,2335,2325,2319,2319,2319,2315,2315,2317,2317,2317,2298,2298,2298,2298,2298,2321,2323,2323,2342,2344,2335,2327,2327,2327,2296,2294,2294,2298,2298,2302,2302,2312,2329,2329,2340,2340,2312,2306,2306,2302,2302,2321,2317,2304,2304,2312,2312,2304,2302,2298,2296,2296,2296,2300,2300,2300,2300,2300,2300,2300,2300,2300,2300,2300,2302,2300,2300,2300,2300,2300,2317,2329,2331,2344,2344,2323,2296,2285,2277,2275,2269,2263,2263],[2019,2019,2002,2000,1996,1988,1962,1944,1946,1938,1931,1912,1900,1858,1831,1821,1808,1800,1796,1788,1775,1783,1802,1802,1815,1829,1831,1835,1837,1842,1848,1848,1848,1846,1833,1831,1829,1829,1829,1829,1829,1831,1842,1842,1842,1842,1842,1854,1854,1854,1912,1915,1942,1946,1971,1971,1971,1971,1971,1971,1971,1975,1979,1981,1981,1987,1987,1987,1985,1981,1981,1981,1981,2038,2042,2042,2042,2044,2044,2046,2046,2046,2046,2046,2046,2044,2054,2075,2088,2133,2144,2212,2244,2275,2319,2387,2444,2477,2498,2498,2500,2502,2502,2506,2535,2560,2565,2594,2600,2604,2610,2610,2600,2600,2600,2600,2604,2621,2621,2621,2610,2598,2598,2598,2598,2598,2598,2598,2604,2606,2619,2619,2619,2623,2629,2629,2629,2629,2631,2633,2633,2633,2623,2619,2598,2596,2598,2602,2602,2602,2604,2604,2604,2602,2602,2602,2602,2600,2600,2600,2596,2596,2596,2598,2598,2598,2598,2600,2600,2600,2600,2600,2600,2602,2602,2602,2602,2602,2600,2596,2596,2596,2581,2552,2562,2562,2573,2588,2588,2567,2567,2562,2563]];
const FARM_OBJ = [[2.9, 10.4, 5.2, 0.95, 0, 0, 208, 38, 0, 0], [9.9, 10.4, 1.2, 0.95, 210, 0, 48, 38, 0, 0], [1.9, 27.75, 10.15, 0.95, 260, 0, 406, 38, 0, 1], [13.4, 16.2, 1.2, 1.35, 668, 0, 48, 54, 0, 0], [16.2, 22.7, 3.7, 3.15, 718, 0, 148, 126, 2, 0], [16.45, 21.15, 2.2, 1.65, 868, 0, 88, 66, 1, 0], [20.6, 26, 1.6, 2.05, 958, 0, 64, 82, 3, 0], [17, 27.4, 1.2, 1.3, 1024, 0, 48, 52, 3, 0]];
/* 暗影遺跡的石柱和拱門（tools/build_ruins.py） */
const RUIN_OBJ = [[7.25, 4.37, 1.4, 3.38, 0, 0, 126, 304], [17.3, 4.37, 1.5, 3.38, 128, 0, 135, 304], [6.3, 9.5, 1.65, 3.35, 265, 0, 149, 302], [18.15, 9.4, 1.5, 3.45, 416, 0, 135, 311], [6.8, 15.9, 1.35, 3.85, 553, 0, 122, 347]];
/* 迷霧密林中間的樹（tools/build_deepwood.py） */
const DEEP_OBJ = [[14.4, 16.7, 7.3, 7.5, 0, 0, 438, 450]];
/* 地下街的石柱和拱門（tools/build_under.py） */
const UNDER_OBJ = [[12.4, 5.05, 1.2, 3.45, 0, 0, 72, 207], [18.35, 5.05, 1.2, 3.45, 74, 0, 72, 207], [12.3, 8.6, 1.2, 2.8, 148, 0, 72, 168], [18.5, 8.6, 1.2, 2.8, 222, 0, 72, 168], [14.15, 28.25, 3.75, 3.3, 296, 0, 225, 198], [14.35, 21.05, 3.2, 2.8, 523, 0, 192, 168], [14.55, 12.85, 2.95, 2.9, 717, 0, 177, 174], [5.25, 30.25, 2.8, 2.4, 896, 0, 168, 144], [6.15, 21.15, 2.85, 2.7, 1066, 0, 171, 162], [23.95, 30.25, 2.85, 2.4, 1239, 0, 171, 144], [23.05, 21.15, 2.85, 2.7, 1412, 0, 171, 162]];
