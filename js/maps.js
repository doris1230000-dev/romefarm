/* 地圖：地面磚塊、擺設、障礙、出入口。座標單位都是「格」 */
"use strict";
const GP = 64;                                            // 地面畫布每格像素（素材磚塊原尺寸）
const FIELD = { x: 3, y: 12, w: 8, h: 6 };                // 農地範圍（格）
const POND = { x: 15, y: 13, w: 6, h: 4 };
const mkGrid = (w, h, f = '.') => Array.from({ length: h }, () => Array(w).fill(f));
const fill = (g, t, ...rs) => { rs.forEach(([x, y, w, h]) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j] && g[j][i] !== undefined) g[j][i] = t; }); return g; };

/* 依照四周自動挑接邊的磚塊。g：. 草地　d 泥土　w 水　s 石板　c 碎石　# 牆外 */
function paintTiles(c, g) {
  const h = g.length, w = g[0].length, R = rng(w * 131 + h), at = (x, y) => g[clamp(y, 0, h - 1)][clamp(x, 0, w - 1)], r = n => Math.floor(R() * n);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const t = g[y][x], put = k => c.drawImage(TILE[k], x * GP, y * GP, GP, GP), side = f => [f(at(x, y - 1)), f(at(x, y + 1)), f(at(x + 1, y)), f(at(x - 1, y))];
    if (t === 'w') { const [N, S_, E, W] = side(q => q !== 'w'), k = (N ? 'N' : S_ ? 'S' : '') + (E ? 'E' : W ? 'W' : ''); put('水_' + (k || r(3))); }
    else if (t === 'd') {
      const G = q => q === '.', [N, S_, E, W] = side(G);
      if (N && W) put('草土外角_BR'); else if (N && E) put('草土外角_BL'); else if (S_ && W) put('草土外角_TR'); else if (S_ && E) put('草土外角_TL');
      else if (N) put('草土邊緣_N' + r(2)); else if (S_) put('草土邊緣_S' + r(2)); else if (E) put('草土邊緣_E' + r(2)); else if (W) put('草土邊緣_W' + r(2));
      else if (G(at(x - 1, y - 1))) put('草土內角_TL'); else if (G(at(x + 1, y - 1))) put('草土內角_TR'); else if (G(at(x - 1, y + 1))) put('草土內角_BL'); else if (G(at(x + 1, y + 1))) put('草土內角_BR'); else put('泥土_' + r(2));
    } else if (t === 's') { put('石板地_' + r(4)); const [N, S_, E, W] = side(q => q === '.'), k = (N ? 'N' : S_ ? 'S' : '') + (E ? 'E' : W ? 'W' : ''); if (k) put('石板邊框_' + k); }
    else if (t === 'c') put('碎石地_' + r(6));
    else if (t === '#') { put('碎石地_' + r(6)); c.fillStyle = 'rgba(22,20,34,.78)'; c.fillRect(x * GP, y * GP, GP, GP); }
    else put('草地_' + [0, 1, 2, 3, 3, 3, 4, 5][r(8)]);
  }
}
/* 樹林：靠近走道的做成可遮擋的物件，深處直接畫在地面上 */
function woods(w, h, wall, seed) {
  const R = rng(seed), front = [], back = [], S0 = (x, y) => x < 0 || y < 0 || x >= w || y >= h || wall(x, y);
  for (let y = 0; y < h + 1; y++) for (let x = 0; x < w; x++) {
    if (y < h && !wall(x, y)) continue; let near = 9; for (let j = -3; j <= 3; j++) for (let i = -2; i <= 2; i++) if (!S0(x + i, y + j)) near = Math.min(near, Math.max(Math.abs(i), Math.abs(j)));
    const up1 = !S0(x, y - 1), up2 = !S0(x, y - 2);
    if (up1) { if (R() < .9) front.push([R() < .6 ? 'p_灌木0' : 'p_灌木1', x + .5, y + 1 + R() * .15]); }
    else if (up2) { if (R() < .5) front.push(['p_蕨類', x + .5, y + .9]); }
    else if ((x + y) % 2 === 0 || (near === 1 && R() < .3)) (near > 2 ? back : front).push(['p_樹' + Math.floor(R() * 3), x + .5 + (R() - .5) * .3, y + .95]);
  }
  return { front, back };
}
const inRects = (rs, x, y) => rs.some(([a, b, w, h]) => x >= a && y >= b && x < a + w && y < b + h);
const MAPS = {};

/* ---------- 農場 ---------- */
(() => {
  const w = 24, h = 22, g = mkGrid(w, h); fill(g, 'd', [3, 7, 21, 2], [12, 0, 2, 9], [2, 11, 10, 8], [8, 8, 2, 4], [14, 12, 8, 6]); fill(g, 'w', [POND.x, POND.y, POND.w, POND.h]);
  const wall = (x, y) => (y < 2 && (x < 11 || x > 14)) || x < 1 || (x > 22 && (y < 6 || y > 9)) || y > 20, W = woods(w, h, wall, 11);
  MAPS.farm = {
    name: '農場', w, h, g, bg: '#5d8a45', start: { x: 6, y: 7.4 }, wall, back: W.back,
    solid: [[3, 2.2, 4, 4.1], [16, 2.2, 4, 4.1], [8.1, 5.7, 1.3, .7], [10.1, 5.8, 1.3, .6], [POND.x, POND.y, POND.w, POND.h], [14.6, 6, .5, .3]],
    props: [...W.front, ['b_house', 5, 6.5], ['b_barn', 18, 6.5], ['o_stove', 8.75, 6.5], ['o_box', 10.75, 6.5], ['o_sign', 14.85, 6.4], ['p_蕨類1', 21.9, 11.6], ['p_灌木1', 1.9, 10.4], ['p_小草', 13, 19.6], ['p_盆栽0', 2.4, 6.9], ['p_長椅', 16, 18.9], ...[3, 4, 5, 6, 7, 10].map(i => ['p_木柵欄' + i % 3, i + .5, 11.25]), ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => ['p_木柵欄' + i % 3, i + .5, 19.6])],
    acts: [
      { x: 6, y: 6, r: 1.5, hit: [2.7, 1.6, 4.6, 5], name: '家', ty: 6.95, fn: () => UI.sleep() }, { x: 17, y: 6, r: 1.5, hit: [15.8, 1.9, 4.4, 4.7], name: '魔物小屋', ty: 6.95, fn: () => UI.barn() },
      { x: 8.75, y: 6.2, r: 1.3, hit: [8, 4.8, 1.5, 1.8], name: '爐灶', ty: 6.9, fn: () => UI.kitchen() }, { x: 10.75, y: 6.2, r: 1.3, hit: [10, 5.2, 1.5, 1.4], name: '出荷箱', ty: 6.9, fn: () => UI.box() },
      { x: 14.85, y: 6.2, r: 1.2, hit: [14.3, 5.2, 1.1, 1.3], fn: () => UI.toast('北：低語森林　東：風鈴鎮', 1) },
    ],
    exits: [{ x: 11.5, y: -1, w: 3, h: 1.7, to: 'forest' }, { x: 23.3, y: 6.5, w: 2, h: 3, to: 'town' }], from: { forest: { x: 13, y: 1.9 }, town: { x: 22, y: 8 } },
    glow: [[3.5, 5.3], [5, 5.3], [6.2, 4], [16, 4.7], [8.75, 6]],
  };
})();

/* ---------- 風鈴鎮 ---------- */
(() => {
  const w = 30, h = 27, g = mkGrid(w, h); fill(g, 'd', [0, 13, 28, 2], [14, 0, 2, 24], [2, 23, 26, 2]); fill(g, 's', [10, 10, 10, 8]);
  const wall = (x, y) => (y < 2 && (x < 13 || x > 16)) || (x < 1 && (y < 12 || y > 15)) || x > 28 || y > 25, W = woods(w, h, wall, 23);
  const B = (k, x, y, hw = 2) => [k, x, y, hw];
  MAPS.town = {
    name: '風鈴鎮', w, h, g, bg: '#5d8a45', start: { x: 1.6, y: 14 }, wall, back: W.back,
    solid: [[3.1, 7.2, 4.8, 3.9], [21.4, 7, 5.6, 4.1], [3, 18.3, 4, 4], [8.4, 18.3, 4, 4], [17.6, 18.3, 4, 4], [23, 18.3, 4, 4], [16.4, 9.7, 3.2, 1.6], [10.6, 11, 1.7, .35], [14.2, 14.2, 1.65, .85], [13, 2.6, .9, .7], [16.1, 2.6, .9, .7]],
    props: [...W.front, ['b_school', 5.5, 11.3], ['b_shop', 24.2, 11.3], ['b_smith', 5, 22.5], ['b_flower', 10.4, 22.5], ['b_magic', 19.6, 22.5], ['b_clinic', 25, 22.5], ['b_stall', 18, 11.5], ['o_board', 11.45, 11.4], ['o_altar', 15, 15.1],
      ['p_城牆柱', 13.45, 3.3], ['p_城牆柱', 16.55, 3.3], ['p_城牆上0', 12.6, 3.25], ['p_城牆上1', 17.4, 3.25], ['p_城牆上1', 11.6, 3.25], ['p_城牆上0', 18.4, 3.25], ['p_長椅', 11.3, 17.5], ['p_長椅', 18.7, 17.5], ['p_盆栽0', 10.4, 10.9], ['p_盆栽0', 19.6, 17.8], ['p_盆栽1', 10.4, 17.8], ['p_盆栽1', 13, 11], ['p_樹0', 9.2, 9.6], ['p_樹2', 20.6, 8.8], ['p_樹1', 28, 17], ['p_樹0', 2, 17.2], ['p_灌木0', 8.9, 12.6], ['p_灌木1', 2.1, 11.9], ['p_灌木0', 27.9, 12], ['p_蕨類', 14.2, 21.6 - 3], ['p_樹2', 11.9, 8.4], ['p_樹1', 18.4, 8.2], ['p_蕨類1', 13, 20.6], ['p_灌木1', 16.8, 20.8]],
    acts: [
      { x: 6.4, y: 11, r: 1.6, hit: [2.9, 6.6, 5.2, 4.8], name: '學校', ty: 11.75, fn: () => UI.school() }, { x: 25.2, y: 11, r: 1.6, hit: [21.7, 6.4, 5.1, 5], name: '餐廳', ty: 11.75, fn: () => WORLD.go('shop') },
      { x: 4, y: 22.2, r: 1.6, hit: [3, 18, 4, 4.6], name: '鐵匠鋪', ty: 22.95, fn: () => UI.bench() }, { x: 11.3, y: 22.2, r: 1.6, hit: [8.2, 17.9, 4.4, 4.7], name: '花店', ty: 22.95, fn: () => UI.toast('花店裡都是花香。莉芙就在門口。') },
      { x: 18.7, y: 22.2, r: 1.6, hit: [17.4, 17.9, 4.4, 4.7], name: '魔法屋', ty: 22.95, fn: () => UI.toast('門上寫著：天氣的事請到廣場祭壇。') }, { x: 25.9, y: 22.2, r: 1.6, hit: [22.8, 17.9, 4.4, 4.7], name: '診所', ty: 22.95, fn: () => UI.clinic() },
      { x: 18, y: 11.2, r: 1.8, hit: [16.2, 8.2, 3.6, 3.4], name: '雜貨攤', ty: 11.85, fn: () => UI.shop() }, { x: 11.45, y: 11.2, r: 1.4, hit: [10.6, 9.8, 1.8, 1.8], name: '告示板', ty: 11.8, fn: () => UI.board() },
      { x: 15, y: 14.8, r: 1.6, hit: [14.2, 12.8, 1.7, 2.4], name: '天氣祭壇', ty: 15.5, fn: () => UI.weather() },
    ],
    exits: [{ x: -1.3, y: 12.5, w: 2, h: 3, to: 'farm' }, { x: 13.5, y: -1, w: 3, h: 1.8, to: 'ruins' }], from: { farm: { x: 1.7, y: 14 }, ruins: { x: 15, y: 2 }, shop: { x: 25.2, y: 12.4 } },
    glow: [[3.4, 9.8], [7.5, 9.5], [24.7, 9.5], [26.3, 8.7], [6.5, 21.4], [9.6, 20.5], [11.8, 20.6], [17.5, 20.1], [21.6, 20], [20.4, 21.2], [25.2, 21.3], [26.4, 20.8], [19.5, 9.6], [15, 13.6]], mini: 1,
  };
})();

/* ---------- 低語森林 ---------- */
(() => {
  const w = 26, h = 45, rooms = [[10, 38, 7, 7], [9, 29, 9, 6], [2, 22, 7, 6], [17, 22, 7, 6], [9, 15, 8, 6], [7, 3, 12, 9]], ways = [[12, 34, 3, 5], [4, 27, 3, 6], [4, 30, 6, 3], [17, 30, 5, 3], [19, 27, 3, 6], [4, 16, 3, 7], [4, 16, 6, 3], [19, 16, 3, 7], [16, 16, 6, 3], [12, 11, 3, 5]];
  const wall = (x, y) => !inRects(rooms, x, y) && !inRects(ways, x, y), g = mkGrid(w, h); fill(g, 'd', ...ways, [12, 38, 3, 7], [12, 31, 4, 3], [9, 30, 4, 3], [4, 24, 3, 4], [19, 24, 3, 4], [11, 16, 4, 3], [8, 4, 10, 7]); const W = woods(w, h, wall, 77);
  MAPS.forest = {
    name: '低語森林', w, h, g, bg: '#3d6a3a', start: { x: 13.5, y: 42.6 }, wall, back: W.back, solid: [], dungeon: 1,
    props: [...W.front, ['p_蕨類', 10.8, 40.4], ['p_蕨類1', 16.2, 41.4], ['p_長草石頭0', 10.2, 31.6], ['p_蕨類1', 3, 24], ['p_蕨類', 23, 27], ['p_蕨類1', 16.2, 20.4], ['p_石頭2', 9.7, 17.4]], acts: [],
    exits: [{ x: 9, y: 44.3, w: 9, h: 2, to: 'farm' }], from: { farm: { x: 13.5, y: 42.6 } },
    mobs: [['slime', 13, 33], ['slime', 11, 31], ['slime', 15.6, 30.4], ['slime', 5.6, 25], ['wolf', 7, 23.6], ['wolf', 4, 23], ['boar', 20.6, 24.4], ['slime', 22.4, 23.4], ['boar', 19, 23], ['wolf', 11.4, 18.6], ['boar', 14.6, 17.4], ['slime', 13, 19.6], ['king', 13, 6.6]],
    nodes: [['stump', 11, 39.4], ['herb', 16, 39.6], ['rock', 10, 34], ['mush', 17, 33.6], ['stump', 17.2, 29.8], ['herb', 2.8, 26.8], ['mush', 8, 27], ['stump', 2.7, 22.8], ['mush', 5.6, 22.6], ['rock', 23.2, 22.9], ['rock', 17.8, 26.9], ['herb', 22.8, 26.8], ['stump', 20.6, 22.7], ['rock', 9.6, 20.3], ['mush', 16.2, 15.8], ['herb', 9.7, 15.8], ['rock', 7.8, 11.2], ['stump', 18, 11.2]],
  };
})();

/* ---------- 暗影遺跡 ---------- */
(() => {
  const w = 26, h = 41, rooms = [[10, 34, 6, 7], [3, 26, 8, 6], [15, 26, 8, 6], [9, 17, 8, 6], [7, 3, 12, 10]], ways = [[12, 28, 2, 7], [10, 28, 6, 2], [6, 19, 2, 8], [6, 19, 4, 2], [18, 19, 2, 8], [16, 19, 4, 2], [12, 12, 2, 6]];
  const wall = (x, y) => !inRects(rooms, x, y) && !inRects(ways, x, y), g = mkGrid(w, h, '#'); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!wall(x, y)) g[y][x] = 'c'; fill(g, 's', [10, 5, 6, 5], [12, 35, 2, 6], [11, 18, 4, 4]);
  const back = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (wall(x, y) && !wall(x, y + 1) && y + 1 < h) back.push(['p_城牆下' + (x + y) % 2, x + .5, y + 1, 1.02]);
  MAPS.ruins = {
    name: '暗影遺跡', w, h, g, bg: '#24212f', start: { x: 13, y: 38.6 }, wall, back, solid: [[9.6, 4.3, .8, .5], [15.6, 4.3, .8, .5], [9.6, 10.5, .8, .5], [15.6, 10.5, .8, .5]], dungeon: 1, dark: .2,
    props: [['p_城牆柱', 10, 4.9], ['p_城牆柱', 16, 4.9], ['p_城牆柱', 10, 11.1], ['p_城牆柱', 16, 11.1], ['p_石頭', 4, 31.5], ['p_石頭2', 22, 27], ['p_長草石頭0', 10, 22.4], ['p_石頭', 17.8, 12.4]], acts: [],
    exits: [{ x: 9, y: 40.3, w: 9, h: 2, to: 'town' }], from: { town: { x: 13, y: 38.6 } },
    mobs: [['lava', 6, 29], ['lava', 9, 27.6], ['snow', 4.6, 27.4], ['iron', 19, 29], ['snow', 21.4, 28], ['lava', 17, 27.4], ['snow', 11, 20.6], ['iron', 14.6, 20], ['lava', 13, 18.4], ['shade', 13, 7]],
    nodes: [['rock', 10.6, 35], ['rock', 15.4, 35], ['rock', 3.7, 31.2], ['rock', 22.4, 31.3], ['mush', 15.6, 31.2], ['rock', 9.6, 17.9], ['rock', 16.3, 22.3], ['rock', 7.7, 12.3]],
  };
})();

/* ---------- 餐廳 ---------- */
MAPS.shop = {
  solid: [], props: [], tables: [],
  name: '餐廳', w: 9, h: 13.9, bg: '#4a2f1d', start: { x: 4.5, y: 12.4 }, wall: () => false,
  gp: 80, paint(c) {
    const GP = 80, W = 9 * GP, wy = 3 * GP;
    c.fillStyle = '#e9b271'; c.fillRect(0, wy, W, 11 * GP);
    for (let r = 0; r < 22; r++) { const y = wy + r * 40; ln(c, [[0, y], [W, y]], '#b9803f', 3); for (let i = 0; i < 4; i++) { const x = ((i * 230 + (r % 3) * 88) % W); ln(c, [[x, y], [x, y + 40]], '#cf9250', 3); if ((r + i) % 3 === 0) sh(c, rr(x + 4, y + 3, 150, 34, 4), 'rgba(255,220,165,.35)', { lw: 0 }); } }
    c.fillStyle = '#fff0d8'; c.fillRect(0, 0, W, wy); for (let j = 0; j < 5; j++) for (let i = -1; i < 9; i++) if ((i * 2 + j * 3) % 5 < 2) sh(c, rr(i * 90 + (j % 2) * 45 + 4, 12 + j * 34, 80, 27, 5), '#f8e0bb', { lw: 0 });
    sh(c, rr(-10, 2.15 * GP, W + 20, .85 * GP, 0), '#b9cf8c', { lw: 0 }); for (let i = 0; i < 24; i++) ln(c, [[i * 32, 2.2 * GP], [i * 32, 2.95 * GP]], '#9fb873', 3); ln(c, [[0, 2.12 * GP], [W, 2.12 * GP]], '#c98545', 13); ln(c, [[0, 2.97 * GP], [W, 2.97 * GP]], '#b87a42', 12);
    [[2.1], [4.5]].forEach(([x]) => { sh(c, p => { p.moveTo((x - .62) * GP, 1.72 * GP); p.lineTo((x - .62) * GP, .9 * GP); p.arc(x * GP, .9 * GP, .62 * GP, Math.PI, 0); p.lineTo((x + .62) * GP, 1.72 * GP); p.closePath(); }, lg(c, 20, 140, '#a9def7', '#dff4ff'), { lw: 18, ink: '#c98545', sh: ['#8ccb6a', el(x * GP - 20, 1.75 * GP, 50, 26), el(x * GP + 36, 1.72 * GP, 34, 32)] }); ln(c, [[x * GP, .3 * GP], [x * GP, 1.72 * GP]], '#c98545', 6); ln(c, [[(x - .6) * GP, 1.02 * GP], [(x + .6) * GP, 1.02 * GP]], '#c98545', 6); });
    sh(c, p => { p.moveTo(6.45 * GP, 2.98 * GP); p.lineTo(6.45 * GP, 1.2 * GP); p.arc(7.2 * GP, 1.2 * GP, .75 * GP, Math.PI, 0); p.lineTo(7.95 * GP, 2.98 * GP); p.closePath(); }, '#c98545', { lw: 14, ink: '#8a4f27' }); sh(c, p => { p.moveTo(6.72 * GP, 1.95 * GP); p.lineTo(6.72 * GP, 1.2 * GP); p.arc(7.2 * GP, 1.2 * GP, .48 * GP, Math.PI, 0); p.lineTo(7.68 * GP, 1.95 * GP); p.closePath(); }, '#cdeeff', { lw: 7 }); sh(c, el(7.72 * GP, 2.2 * GP, 7), '#ffd35c', { lw: 5 });
    sh(c, rr(6.5 * GP, 3.1 * GP, 1.4 * GP, .6 * GP, 10), '#e2574a', { lw: 6, hi: ['#ef7d6c', rr(6.62 * GP, 3.2 * GP, 1.16 * GP, .4 * GP, 6)] });
    sh(c, rr(3.6 * GP, 13.1 * GP, 1.8 * GP, .9 * GP, 10), '#7cc85a', { lw: 6 });
    c.globalAlpha = .3; [[1.6, 6.6], [4.1, 6.6]].forEach(([x, y]) => sh(c, poly([[x * GP, y * GP], [(x + 1) * GP, y * GP], [(x + .5) * GP, (y + 1.3) * GP], [(x - .5) * GP, (y + 1.3) * GP]]), '#fff3b8', { lw: 0 })); c.globalAlpha = 1;
  },
  /* 左上是廚房（兩個爐子、出餐櫃台），右上是大門，下面是座位。桌子數量看擴店進度 */
  prep(M) {
    const tb = [[2, 8.2], [7, 8.2], [2, 10.3], [7, 10.3], [2, 12.4], [7, 12.4]].slice(0, S.tables || 4); M.tables = tb.map(([x, y]) => ({ x, y, sx: x, sy: y - .72 }));
    M.solid = [[0, 0, 9, 3.05], [.2, 3, 3.4, 1.05], [0, 5.35, 4.5, .75], [-1, 0, 1.2, 14], [8.8, 0, 1, 14], [0, 13.6, 3.6, 1], [5.4, 13.6, 4, 1], [8.1, 3, .8, .6], ...tb.map(([x, y]) => [x - .8, y - .7, 1.6, .55])];
    M.props = [['o_stove', 1.05, 4.15], ['o_stove', 2.75, 4.15], ['o_counter', 2.35, 6.15], ['d_register', 4.05, 5.42, 1], ['d_plant', 8.4, 3.75], ['d_clock', 5.65, 1.2, -99], ...tb.map(([x, y]) => ['d_table', x, y])];
  },
  acts: [[1.05, 0], [2.75, 1]].map(([x, i]) => ({ x, y: 4.7, r: .85, hit: [x - .85, 2.3, 1.7, 2.15], fn: () => WORLD.sv ? WORLD.useStove(i) : UI.openShop() })).concat([{ x: 2.35, y: 5.6, r: 1.5, hit: [.1, 4.45, 4.6, 1.8], fn: () => WORLD.sv ? WORLD.pickup() : UI.openShop() }]),
  exits: [{ x: 3.4, y: 13.4, w: 2.2, h: 1.4, to: 'town' }], from: { town: { x: 4.5, y: 12.4 } }, indoor: 1,
};
