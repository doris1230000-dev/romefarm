/* 地圖：地面磚塊、擺設、障礙、出入口。座標單位都是「格」 */
"use strict";
const foxDay = () => S.day * 7 % 10 < 3, dusk = () => S.min >= 17.5 * 60;
const GP = 64;                                            // 地面畫布每格像素（素材磚塊原尺寸）
/* 農地範圍（格）。可以花錢往南擴建：S.fd 是擴建次數，每次多 3 排 */
const FD_COST = [2000, 6000, 15000], FD_ROW = 3, FIELD = { x: 3, y: 12, w: 8, get h() { return 6 + FD_ROW * ((S && S.fd) || 0); } };
const POND = { x: 15, y: 16, w: 6, h: 3 };
const mkGrid = (w, h, f = '.') => Array.from({ length: h }, () => Array(w).fill(f));
const fill = (g, t, ...rs) => { rs.forEach(([x, y, w, h]) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j] && g[j][i] !== undefined) g[j][i] = t; }); return g; };

/* 依照四周自動挑接邊的磚塊。g：. 草地　d 泥土　w 水　s 石板　c 碎石　# 牆外 */
function paintTiles(c, g, s = 1, tile = SEAS.tile) {
  const h = g.length, w = g[0].length, R = rng(w * 131 + h), at = (x, y) => g[clamp(y, 0, h - 1)][clamp(x, 0, w - 1)], r = n => Math.floor(R() * n);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const t = g[y][x], put = k => c.drawImage(tile(k, s), x * GP, y * GP, GP, GP), side = f => [f(at(x, y - 1)), f(at(x, y + 1)), f(at(x + 1, y)), f(at(x - 1, y))];
    if (t === 'w') { const [N, S_, E, W] = side(q => q !== 'w'), k = (N ? 'N' : S_ ? 'S' : '') + (E ? 'E' : W ? 'W' : ''); put('水_' + (k || r(3))); if (!k && !tile.dry) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { if (at(x + a, y + b) === 'w') return; const X = (x + (a + 1) / 2) * GP, Y = (y + (b + 1) / 2) * GP; c.save(); c.beginPath(); c.rect(x * GP, y * GP, GP, GP); c.clip(); [[19, 'rgba(236,250,252,.85)'], [13, s === 3 ? '#cdbf9e' : '#cfa56c']].forEach(([q, f]) => { c.fillStyle = f; c.beginPath(); c.arc(X, Y, q, 0, 7); c.fill(); }); c.restore(); }); }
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
  SEAS.scatter(c, g, s);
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
const farmMap = lv => {
  const n = lv * FD_ROW, w = 24, h = 22 + n, g = mkGrid(w, h); fill(g, 'd', [3, 7, 21, 2], [12, 0, 2, 9], [2, 11, 10, 8 + n], [8, 8, 2, 4], [13, 9, 2, 5], [13, 14, 9, 6]); fill(g, 'w', [POND.x, POND.y, POND.w, POND.h]);
  const wall = (x, y) => (y < 2 && (x < 11 || x > 14)) || x < 1 || (x > 22 && (y < 6 || y > 9)) || y > 20 + n;
  return {
    lv, prep: farmFit, name: '農場', w, h, g, bg: '#5d8a45', start: { x: 6, y: 7.4 }, wall, back: [], q: 1.5, paint(c, s) { farmPaint(c, s, this); },
    solid: [[3, 2.2, 4, 4.1], [16, 2.2, 4, 4.1], [15.2, 9.7, 5.6, 4], [8.1, 5.7, 1.3, .7], [10.1, 5.8, 1.3, .6], [POND.x, POND.y, POND.w, POND.h], [14.6, 6, .5, .3], [12.2, 11.7, .6, .3], ...(lv > 0 ? [[16.8, 22.2, 1.6, .4]] : []), ...(lv > 1 ? [[16.4, 25.4, 3.2, .4]] : []), ...(lv > 2 ? [[20.7, 27.4, 1, .4], [17.1, 28.1, 1, .4]] : []), [13.5, 17, 1, .4]],
    props: [['o_board', 12.5, 12.1], ['b_house', 5, 6.5], ['b_barn', 18, 6.5], ['b_shop', 18, 13.9], ['o_stove', 8.75, 6.5], ['o_box', 10.75, 6.5], ['o_sign', 14.85, 6.4]],
    acts: [
      { x: 6, y: 6, r: 1.5, hit: [2.7, 1.6, 4.6, 5], name: '家', ty: 6.95, fn: () => WORLD.go('home') }, { x: 17, y: 6, r: 1.5, hit: [15.8, 1.9, 4.4, 4.7], name: '魔物小屋', ty: 6.95, fn: () => WORLD.go('barn') },
      { x: 19, y: 13.6, r: 1.6, hit: [15.5, 9, 5.1, 5], name: '餐廳', ty: 14.35, fn: () => WORLD.go('shop') },
      { x: 8.75, y: 6.2, r: 1.3, hit: [8, 4.8, 1.5, 1.8], name: '爐灶', ty: 6.9, fn: () => UI.kitchen() }, { x: 10.75, y: 6.2, r: 1.3, hit: [10, 5.2, 1.5, 1.4], name: '出荷箱', ty: 6.9, snd: 'chest', fn: () => UI.box() },
      { x: 14.85, y: 6.2, r: 1.2, hit: [14.3, 5.2, 1.1, 1.3], fn: () => UI.toast('北：低語森林　東：風鈴鎮　南：餐廳', 1) },
      { x: 12.5, y: 12, r: 1.3, hit: [11.7, 10.6, 1.6, 1.7], name: '農田擴建', ty: 12.6, fn: () => UI.field() },
    ],
    exits: [{ x: 11.5, y: -1, w: 3, h: 1.7, to: 'forest' }, { x: 23.3, y: 6.5, w: 2, h: 3, to: 'town' }], from: { forest: { x: 13, y: 1.9 }, town: { x: 22, y: 8 }, shop: { x: 19, y: 15 }, home: { x: 6, y: 7.1 }, barn: { x: 17, y: 7.1, f: 0 } },
    glow: [[3.5, 5.3], [5, 5.3], [6.2, 4], [16, 4.7], [8.75, 6], [18.5, 12.1], [20.1, 11.3]],
  };
};
/* 進農場前，照存檔的擴建次數換成對的地圖 */
function farmFit(M) { const lv = (S && S.fd) || 0; if (M.lv !== lv) Object.assign(M, farmMap(lv), { fresh: 1 }); }
MAPS.farm = farmMap(0);

/* ---------- 風鈴鎮 ---------- */
const TOWN_GLOW = [[3.4, 9.8], [7.5, 9.5], [22.2, 9.6], [6.5, 21.4], [9.6, 20.5], [11.8, 20.6], [17.5, 20.1], [21.6, 20], [20.4, 21.2], [25.2, 21.3], [26.4, 20.8], [19.5, 9.6], [15, 13.6]];
(() => {
  const w = 44, h = 27, g = mkGrid(w, h); fill(g, 'd', [0, 13, 44, 2], [14, 0, 2, 27], [2, 23, 26, 2]); fill(g, 's', [10, 10, 10, 8]);
  const wall = (x, y) => (y < 2 && (x < 13 || x > 16)) || (x < 1 && (y < 12 || y > 15)) || (x > 42 && (y < 12 || y > 15)) || (y > 25 && (x < 13 || x > 16)), W = woods(w, h, wall, 23);
  const B = (k, x, y, hw = 2) => [k, x, y, hw];
  MAPS.town = {
    name: '風鈴鎮', w, h, g, bg: '#5d8a45', start: { x: 1.6, y: 14 }, wall, back: W.back,
    solid: [[3.1, 7.2, 4.8, 3.9], [3, 18.3, 4, 4], [8.4, 18.3, 4, 4], [17.6, 18.3, 4, 4], [23, 18.3, 4, 4], [16.4, 9.7, 3.2, 1.6], [10.6, 11, 1.7, .35], [14.2, 14.2, 1.65, .85], [13, 2.6, .9, .7], [16.1, 2.6, .9, .7], [22, 8.2, 4, 2.8]],
    props: [...W.front, ['b_school', 5.5, 11.3], ['b_smith', 5, 22.5], ['b_flower', 10.4, 22.5], ['b_magic', 19.6, 22.5], ['b_clinic', 25, 22.5], ['b_stall', 18, 11.5], ['b_furn', 24, 11.3], ['u_sign', 21.3, 11.3], ['o_board', 11.45, 11.4], ['o_altar', 15, 15.1], ['o_sign', 17.1, 25.2],
      ['p_城牆柱', 13.45, 3.3], ['p_城牆柱', 16.55, 3.3], ['p_城牆上0', 12.6, 3.25], ['p_城牆上1', 17.4, 3.25], ['p_城牆上1', 11.6, 3.25], ['p_城牆上0', 18.4, 3.25], ['p_長椅', 11.3, 17.5], ['p_長椅', 18.7, 17.5], ['p_盆栽0', 10.4, 10.9], ['p_盆栽0', 19.6, 17.8], ['p_盆栽1', 10.4, 17.8], ['p_盆栽1', 13, 11], ['p_樹0', 9.2, 9.6], ['p_樹2', 20.6, 8.8], ['p_樹1', 28, 17], ['p_樹0', 2, 17.2], ['p_灌木0', 8.9, 12.6], ['p_灌木1', 2.1, 11.9], ['p_灌木0', 27.9, 12], ['p_蕨類', 14.2, 21.6 - 3], ['p_樹2', 11.9, 8.4], ['p_樹1', 18.4, 8.2], ['p_蕨類1', 13, 20.6], ['p_灌木1', 16.8, 20.8], ['o_sign', 27.6, 12.9]],
    prep: M => live({ deco: () => [...(doing('p10a') ? [['doll', 'it_doll', 11.3, 17.1]] : doing('p11a') ? [['shut', 'u_sign', 17.6, 12.5]] : [])], props: () => (M.eb = eastBits()).props, solid: () => M.eb.solid, acts: () => M.eb.acts, glow: () => TOWN_GLOW.concat(M.eb.glow) })(M) || eastGround(M),
    acts: [
      { x: 6.4, y: 11, r: 1.6, hit: [2.9, 6.6, 5.2, 4.8], name: '學校', ty: 11.75, snd: 'door', fn: () => UI.school() },
      { x: 4, y: 22.2, r: 1.6, hit: [3, 18, 4, 4.6], name: '鐵匠鋪', ty: 22.95, snd: 'door', fn: () => UI.bench() }, { x: 11.3, y: 22.2, r: 1.6, hit: [8.2, 17.9, 4.4, 4.7], name: '花店', ty: 22.95, snd: 'door', fn: () => UI.toast('花店裡都是花香。莉芙就在門口。') },
      { x: 18.7, y: 22.2, r: 1.6, hit: [17.4, 17.9, 4.4, 4.7], name: '魔法屋', ty: 22.95, snd: 'door', fn: () => UI.brew() }, { x: 25.9, y: 22.2, r: 1.6, hit: [22.8, 17.9, 4.4, 4.7], name: '診所', ty: 22.95, snd: 'door', fn: () => UI.clinic() },
      { x: 23.6, y: 11.1, r: 1.6, hit: [21.8, 7, 4.5, 4.4], name: '家具行', ty: 11.8, snd: 'door', fn: () => UI.furn() },
      { x: 18, y: 11.2, r: 1.8, hit: [16.2, 8.2, 3.6, 3.4], name: '雜貨攤', ty: 11.85, snd: 'chest', fn: () => UI.shop() }, { x: 11.45, y: 11.2, r: 1.4, hit: [10.6, 9.8, 1.8, 1.8], name: '告示板', ty: 11.8, fn: () => UI.board() },
      { x: 27.6, y: 12.7, r: 1.2, hit: [27.1, 11.7, 1.1, 1.3], fn: () => UI.toast('東：微風草原　西：農場　北：暗影遺跡　南：月見丘', 1) },
      { x: 15, y: 14.8, r: 1.6, hit: [14.2, 12.8, 1.7, 2.4], name: '天氣祭壇', ty: 15.5, fn: () => UI.weather() }, { x: 17.1, y: 25, r: 1.2, hit: [16.6, 24, 1.1, 1.3], fn: () => UI.toast('南：月見丘', 1) },
    ],
    exits: [{ x: -1.3, y: 12.5, w: 2, h: 3, to: 'farm' }, { x: 13.5, y: -1, w: 3, h: 1.8, to: 'ruins' }, { x: 43.3, y: 12.5, w: 2, h: 3, to: 'meadow' }, { x: 13, y: 26.3, w: 4, h: 2, to: 'hill' }], from: { hill: { x: 15, y: 25.1, f: 1 }, spa: { x: 39.7, y: 12.6 }, board: { x: 35.6, y: 13.5 }, meadow: { x: 41.8, y: 14 }, farm: { x: 1.7, y: 14 }, ruins: { x: 15, y: 2 } },
glow: TOWN_GLOW, mini: 1,
  };
})();

/* 餐廳在 shop.js */
