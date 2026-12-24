/* 地圖：地面繪製、擺設、障礙、出入口 */
"use strict";
const GP = 80;                                            // 地面畫布每格像素
function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
const FIELD = { x: 3, y: 9, w: 10, h: 6 };                // 農地範圍（格）

function grass(c, w, h, a, b, d, seed) {
  const R = rng(seed), W = w * GP, H = h * GP; c.fillStyle = a; c.fillRect(0, 0, W, H);
  if (ART.pics.tile_grass) { c.fillStyle = c.createPattern(ART.pics.tile_grass, 'repeat'); c.fillRect(0, 0, W, H); return; }
  for (let i = 0; i < w * h * .5; i++) { c.globalAlpha = .5; sh(c, el(R() * W, R() * H, 40 + R() * 70, 24 + R() * 36, R()), R() < .5 ? b : d, { lw: 0 }); } c.globalAlpha = 1;
  for (let i = 0; i < w * h * .9; i++) { const x = R() * W, y = R() * H, k = R() < .5 ? b : d; ln(c, [[x - 7, y - 9], [x - 2, y]], k, 4); ln(c, [[x, y - 13], [x, y]], k, 4); ln(c, [[x + 7, y - 9], [x + 2, y]], k, 4); }
}
function flowers(c, pts) { pts.forEach(([x, y, k]) => { x *= GP; y *= GP; for (let i = 0; i < 5; i++) { const a = i * 1.257; sh(c, el(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 5.4), k, { lw: 0 }); } sh(c, el(x, y, 4.4), '#ffd35c', { lw: 0 }); }); }
function road(c, lines, wd, a = '#f0d59d', b = '#d6b172', R = rng(5)) {
  const go = (col, w) => lines.forEach(l => ln(c, l.map(q => q.map(v => v * GP)), col, w * GP));
  go(b, wd + .16); go(a, wd);
  lines.forEach(l => { for (let i = 1; i < l.length; i++) { const [x0, y0] = l[i - 1], q = l[i], x1 = q[q.length - 2], y1 = q[q.length - 1], n = Math.hypot(x1 - x0, y1 - y0) * 2; for (let j = 0; j < n; j++) { const t = R(), x = (x0 + (x1 - x0) * t + (R() - .5) * wd * .8) * GP, y = (y0 + (y1 - y0) * t + (R() - .5) * wd * .8) * GP; sh(c, el(x, y, 4 + R() * 6, 3 + R() * 3), b, { lw: 0 }); } } });
}

const MAPS = {};
/* ---------- 農場 ---------- */
MAPS.farm = {
  w: 24, h: 20, bg: '#7fb84f', start: { x: 5, y: 6.6 },
  paint(c) {
    grass(c, 24, 20, '#a9d86c', '#9bcd5d', '#b9e37f', 11);
    road(c, [[[5, 5.6], [5, 7.4]], [[13, 5.6], [13, 7.4]], [[3.4, 7.4], [21, 7.4]], [[21, 7.4], [21, -1]], [[8, 7.4], [8, 9]], [[19.6, 7.4], [19.6, 9.6]]], 1.5);
    const F = FIELD, X = (F.x - .12) * GP, Y = (F.y - .12) * GP, W = (F.w + .24) * GP, H = (F.h + .24) * GP, R = rng(3);
    sh(c, rr(X, Y, W, H, 26), '#c99a62', { lw: 12, ink: '#a87a45' });
    for (let i = 0; i < 130; i++) sh(c, el(X + 20 + R() * (W - 40), Y + 16 + R() * (H - 32), 5 + R() * 9, 3 + R() * 4), R() < .5 ? '#b98850' : '#d8ad77', { lw: 0 });
    sh(c, el(18 * GP, 14.6 * GP, 3.25 * GP, 2.3 * GP), '#e9cf98', { lw: 0 }); sh(c, el(18 * GP, 14.6 * GP, 2.95 * GP, 2 * GP), lg(c, 12.6 * GP, 16.6 * GP, '#8ed9f2', '#58b4e2'), { lw: 8, ink: '#4a9cc9' });
    [[16.6, 13.9, 60], [19, 14.6, 80], [17.4, 15.7, 50]].forEach(([x, y, l]) => ln(c, [[x * GP, y * GP], [x * GP + l / 2, y * GP - 9, x * GP + l, y * GP]], 'rgba(255,255,255,.75)', 6));
    [[19.6, 13.4], [16.4, 15.2]].forEach(([x, y]) => { sh(c, p => { p.arc(x * GP, y * GP, 26, .5, 5.8); p.lineTo(x * GP, y * GP); p.closePath(); }, '#7cc85a', { lw: 6, ink: '#4c9438' }); sh(c, el(x * GP + 4, y * GP - 8, 9), '#ffb3cb', { lw: 5, ink: '#d9708f' }); });
    flowers(c, [[1.8, 8, '#fff'], [2.2, 8.4, '#ff9db0'], [7, 7.98 + .7, '#fff'], [16, 9.6, '#ff9db0'], [15.2, 10.4, '#fff'], [22.4, 9, '#ffb0e0'], [22.6, 9.6, '#fff'], [10.5, 16.8, '#fff'], [4.4, 17, '#ff9db0'], [5, 17.4, '#fff'], [14.4, 17.2, '#ffb0e0'], [17, 5.2, '#fff'], [18.2, 4.4, '#ff9db0'], [22.6, 4, '#fff']]);
  },
  solid: [[2.8, 3.4, 4.4, 2.1], [10.3, 3.4, 5.4, 2.1], [7.4, 5, 1.2, .9], [8.9, 5.1, 1.3, .8], [17.9, 7.95, 3.3, .6], [15.4, 13.1, 5.2, 3], [0, 0, 20, 2.7], [22.1, 0, 2, 20], [0, 0, 1.1, 20], [0, 18.6, 24, 1.4], [17.1, 8.55, .7, .35]],
  props: [['b_house', 5, 5.6], ['b_shop', 13, 5.6], ['b_stall', 19.6, 8.6], ['o_stove', 8, 6], ['o_bench', 9.55, 6], ['npc_shop', 17.45, 8.95], ['o_sign', 19.4, 3.4],
    ...[[.6, 4], [.4, 7.4], [.7, 10.6], [.4, 14], [.8, 17.4], [1.8, 3], [8.6, 3.1], [17.3, 3.1], [18.9, 2.4], [23.2, 3], [23.4, 6.4], [23, 11.6], [23.4, 14.6], [23, 18.2], [2.4, 19.7], [5.4, 20], [8.6, 19.6], [11.8, 20], [15, 19.7], [18.2, 20], [21.2, 19.7], [7.5, 1.9], [10, 1.7], [15.4, 1.8], [4, 1.8]].map(([x, y], i) => [i % 4 === 1 ? 'o_tree_fruit' : i % 5 === 3 ? 'o_pine' : 'o_tree', x, y]),
    ...[[16.4, 5.7], [2.3, 5.7], [21.9, 10.6], [14.6, 12.4], [14.4, 16.4]].map(([x, y]) => ['o_bush', x, y]),
    ...[3.4, 4.4, 5.4, 6.4, 9.6, 10.6, 11.6, 12.6].map(x => ['o_fence', x, 8.9]), ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => ['o_fence', 3.5 + i, 15.75])],
  acts: [
    { x: 5, y: 6, r: 1.1, label: '回家睡覺', name: '家', ny: 1.05, fn: () => UI.sleep() },
    { x: 13, y: 6, r: 1.1, label: '進餐廳', name: '餐廳', ny: 1.05, fn: () => WORLD.go('shop') },
    { x: 8, y: 6.3, r: .95, label: '下廚', name: '爐灶', fn: () => UI.kitchen() },
    { x: 9.6, y: 6.3, r: .95, label: '打造裝備', name: '工坊', fn: () => UI.bench() },
    { x: 19, y: 9.1, r: 1.75, label: '買賣', name: '雜貨攤', fn: () => UI.shop() },
  ],
  exits: [{ x: 19.9, y: 0, w: 2.2, h: .95, to: 'forest' }],
  from: { forest: { x: 21, y: 2.2 }, shop: { x: 13, y: 6.7 } },
};
/* ---------- 香料森林 ---------- */
const fcx = y => y < 15 ? 8 : 8 + Math.sin((y - 15) * .42) * 2.2 * Math.min(1, (y - 15) / 4);
const fhw = y => y < 12.5 ? 5.7 : y < 16 ? 1.4 : 3.5 + Math.sin(y * .9) * .6;
const fsolid = (x, y) => y < 3 || Math.abs(x + .5 - fcx(y)) > fhw(y);
MAPS.forest = {
  w: 16, h: 46, bg: '#3f7d50', start: { x: fcx(44), y: 44 }, cell: (x, y) => x < 0 || y < 0 || x > 15 || (y < 46 && fsolid(x, y)),
  paint(c) {
    grass(c, 16, 46, '#86c56b', '#76b65d', '#97d27c', 29);
    const l = []; for (let y = 46; y >= 8; y -= .5) l.push([fcx(y), y]); road(c, [l], 1.7, '#dcc08a', '#bd9a5f');
    sh(c, el(8 * GP, 7.6 * GP, 4.9 * GP, 3.6 * GP), '#bd9a5f', { lw: 0 }); sh(c, el(8 * GP, 7.5 * GP, 4.75 * GP, 3.45 * GP), '#dcc08a', { lw: 0 });
    const R = rng(8); for (let i = 0; i < 26; i++) sh(c, el((8 + (R() - .5) * 8) * GP, (7.5 + (R() - .5) * 5.4) * GP, 6 + R() * 12, 4 + R() * 6), R() < .5 ? '#a97c48' : '#c9a86e', { lw: 0 });
    const f = []; for (let y = 17; y < 45; y += 1.3) f.push([fcx(y) + (R() < .5 ? -1 : 1) * (1.5 + R() * 1.2), y, ['#fff', '#d9b3ff', '#ffb0c8'][Math.floor(R() * 3)]]); flowers(c, f);
  },
  solid: [],
  props: (() => {
    const o = [], R = rng(77), S0 = MAPS_solid();
    for (let y = 1; y < 47; y++) for (let x = 0; x < 16; x++) {
      if (y < 46 && !fsolid(x, y)) continue; if (y >= 46) continue;
      let near = 9; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (!S0(x + i, y + j)) near = Math.min(near, Math.max(Math.abs(i), Math.abs(j)));
      const above = !S0(x, y - 1) || !S0(x, y - 2);
      if (above) { if (near === 1 && !S0(x, y - 1)) o.push([R() < .75 ? 'o_bush' : 'o_rock_plain', x + .5, y + .75]); }
      else if ((x + y) % 2 === 0 || near === 1 && R() < .25) o.push([R() < .38 ? 'o_pine' : 'o_tree_dark', x + .5 + (R() - .5) * .3, y + .9]);
    }
    o.push(['o_sign', fcx(43.4) - 2.2, 43.4]); return o;
  })(),
  acts: [{ x: fcx(43.4) - 2.2, y: 43.6, r: 1, label: '看告示', name: '告示牌', fn: () => UI.toast('往北走越深怪越強。看準怪的預備動作，用「閃避」穿過去！', 1) }],
  exits: [{ x: 0, y: 45.4, w: 16, h: 2, to: 'farm' }],
  from: { farm: { x: fcx(44), y: 44 } },
  mobs: [['mob_slime', 40.5, .8], ['mob_slime', 38, -1.2], ['mob_slime', 35.5, 1], ['mob_slime', 33, -.6], ['mob_mushroom', 31.5, 1.6], ['mob_slime', 29.5, -1.4], ['mob_mushroom', 28, 0], ['mob_mushroom', 25.5, -1.5], ['mob_chili', 24, 1.2], ['mob_chili', 21.5, -1], ['mob_mushroom', 20.5, 1.5], ['mob_chili', 18.8, 0]].map(([k, y, d]) => [k, fcx(y) + d, y]),
  nodes: [['o_rock', 39, 1], ['o_stump', 41.6, -1], ['o_stump', 36.4, -1], ['o_rock', 34, 1], ['o_stump', 30.6, 1], ['o_rock', 30, -1], ['o_rock', 26.6, 1], ['o_stump', 23, -1], ['o_rock', 20, -1], ['o_stump', 18, 1]].map(([k, y, s]) => [k, fcx(y) + s * (fhw(y) - .95), y]),
};
function MAPS_solid() { return (x, y) => x < 0 || x > 15 || y >= 46 ? true : fsolid(x, y); }
/* ---------- 餐廳 ---------- */
MAPS.shop = {
  w: 9, h: 11.5, bg: '#5b3a22', start: { x: 4.5, y: 10.4 },
  paint(c) {
    const W = 9 * GP, wy = 3 * GP;
    c.fillStyle = '#e9b271'; c.fillRect(0, wy, W, 9 * GP);
    for (let r = 0; r < 17; r++) { const y = wy + r * 40; ln(c, [[0, y], [W, y]], '#cf9250', 3); for (let i = 0; i < 4; i++) { const x = ((i * 230 + (r % 3) * 88) % W); ln(c, [[x, y], [x, y + 40]], '#cf9250', 3); if ((r + i) % 3 === 0) sh(c, rr(x + 4, y + 3, 150, 34, 4), 'rgba(255,220,165,.35)', { lw: 0 }); } }
    c.fillStyle = '#fff0d8'; c.fillRect(0, 0, W, wy); for (let j = 0; j < 5; j++) for (let i = -1; i < 9; i++) if ((i * 2 + j * 3) % 5 < 2) sh(c, rr(i * 90 + (j % 2) * 45 + 4, 12 + j * 34, 80, 27, 5), '#f8e0bb', { lw: 0 });
    sh(c, rr(-10, 2.15 * GP, W + 20, .85 * GP, 0), '#b9cf8c', { lw: 0 }); for (let i = 0; i < 24; i++) ln(c, [[i * 32, 2.2 * GP], [i * 32, 2.95 * GP]], '#9fb873', 3); ln(c, [[0, 2.12 * GP], [W, 2.12 * GP]], '#c98545', 13); ln(c, [[0, 2.97 * GP], [W, 2.97 * GP]], '#b87a42', 12);
    [[2.1], [4.5]].forEach(([x]) => { sh(c, p => { p.moveTo((x - .62) * GP, 1.72 * GP); p.lineTo((x - .62) * GP, .9 * GP); p.arc(x * GP, .9 * GP, .62 * GP, Math.PI, 0); p.lineTo((x + .62) * GP, 1.72 * GP); p.closePath(); }, lg(c, 20, 140, '#a9def7', '#dff4ff'), { lw: 18, ink: '#c98545', sh: ['#8ccb6a', el(x * GP - 20, 1.75 * GP, 50, 26), el(x * GP + 36, 1.72 * GP, 34, 32)] }); ln(c, [[x * GP, .3 * GP], [x * GP, 1.72 * GP]], '#c98545', 6); ln(c, [[(x - .6) * GP, 1.02 * GP], [(x + .6) * GP, 1.02 * GP]], '#c98545', 6); });
    sh(c, p => { p.moveTo(6.45 * GP, 2.98 * GP); p.lineTo(6.45 * GP, 1.2 * GP); p.arc(7.2 * GP, 1.2 * GP, .75 * GP, Math.PI, 0); p.lineTo(7.95 * GP, 2.98 * GP); p.closePath(); }, '#c98545', { lw: 14, ink: '#8a4f27' }); sh(c, p => { p.moveTo(6.72 * GP, 1.95 * GP); p.lineTo(6.72 * GP, 1.2 * GP); p.arc(7.2 * GP, 1.2 * GP, .48 * GP, Math.PI, 0); p.lineTo(7.68 * GP, 1.95 * GP); p.closePath(); }, '#cdeeff', { lw: 7 }); sh(c, el(7.72 * GP, 2.2 * GP, 7), '#ffd35c', { lw: 5 });
    sh(c, rr(6.5 * GP, 3.1 * GP, 1.4 * GP, .6 * GP, 10), '#e2574a', { lw: 6, hi: ['#ef7d6c', rr(6.62 * GP, 3.2 * GP, 1.16 * GP, .4 * GP, 6)] });
    sh(c, rr(3.6 * GP, 10.7 * GP, 1.8 * GP, .9 * GP, 10), '#7cc85a', { lw: 6 });
    c.globalAlpha = .3; [[1.6, 4.9], [4.1, 4.9]].forEach(([x, y]) => sh(c, poly([[x * GP, y * GP], [(x + 1) * GP, y * GP], [(x + .5) * GP, (y + 1.3) * GP], [(x - .5) * GP, (y + 1.3) * GP]]), '#fff3b8', { lw: 0 })); c.globalAlpha = 1;
  },
  solid: [[0, 0, 9, 3.05], [.2, 3, 4.5, 1.15], [-1, 0, 1.2, 12], [8.8, 0, 1, 12], [0, 11.2, 3.6, 1], [5.4, 11.2, 4, 1], [1.05, 6.3, 1.9, .75], [6.05, 6.3, 1.9, .75], [1.05, 9, 1.9, .75], [6.05, 9, 1.9, .75], [8.1, 3, .8, .6]],
  props: [['o_counter', 2.45, 4.2], ['d_register', .95, 3.66, 3], ['d_plant', 8.4, 3.75], ['d_art', 3.3, 1.35, -99], ['d_clock', 5.65, 1.2, -99], ['d_table', 2, 7.1], ['d_table', 7, 7.1], ['d_table', 2, 9.8], ['d_table', 7, 9.8]],
  tables: [[2, 7.1], [7, 7.1], [2, 9.8], [7, 9.8]].map(([x, y]) => ({ x, y, sx: x, sy: y - .72 })),
  acts: [{ x: 2.45, y: 4.7, r: 1.7, label: '準備開店', name: '櫃台', ny: -.1, counter: 1, fn: () => UI.openShop() }],
  exits: [{ x: 3.4, y: 11.05, w: 2.2, h: 1, to: 'farm' }],
  from: { farm: { x: 4.5, y: 10.2 } },
};
