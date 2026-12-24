/* 新地圖：湖畔、花田、菇洞、雪山、熔岩坑道，還有魔物小屋的室內。每張地圖住不同的魔物 */
"use strict";
/* 這張地圖現在看起來是哪一季（室內和洞窟固定，雪山永遠是冬天） */
const seaIn = M => M.sea != null ? M.sea : M.indoor || M.dark ? 1 : seaOf();

/* 岩漿：把水面磚塊換成橘紅色，岸邊換成焦黑的岩石 */
const lavaTile = (() => {
  const done = {}, ramp = [[96, 18, 14], [214, 62, 20], [250, 150, 40], [255, 226, 130]];
  return k => {
    if (!/^水/.test(k)) return TILE[k]; if (done[k]) return done[k]; const s = TILE[k], c = done[k] = canvas(s.width, s.height), x = c.getContext('2d'); x.drawImage(s, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) { const l = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / 255; if (p[i + 2] > p[i]) { const t = clamp((l - .42) / .5, 0, 1) * 2.99, a = Math.floor(t), f = t - a; for (let j = 0; j < 3; j++) p[i + j] = ramp[a][j] + (ramp[Math.min(3, a + 1)][j] - ramp[a][j]) * f; } else { p[i] = 40 + l * 70; p[i + 1] = 32 + l * 52; p[i + 2] = 34 + l * 50; } }
    x.putImageData(d, 0, 0); return c;
  };
})();
/* 洞窟：房間和通道以外都是岩壁 */
function caveMap(w, h, rooms, ways, pool = []) {
  const wall = (x, y) => !inRects(rooms, x, y) && !inRects(ways, x, y), g = mkGrid(w, h, '#'), back = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!wall(x, y)) g[y][x] = 'c'; fill(g, 'w', ...pool);
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w; x++) if (wall(x, y) && !wall(x, y + 1)) back.push(['p_城牆下' + (x + y) % 2, x + .5, y + 1, 1.02]); return { w, h, g, wall, back, solid: pool };
}
const wash = (M, col, mode = 'multiply') => c => { c.globalCompositeOperation = mode; c.fillStyle = col; c.fillRect(0, 0, M.w * GP, M.h * GP); c.globalCompositeOperation = 'source-over'; };

/* ---------- 漣漪湖畔：小鴨、史萊姆 ---------- */
(() => {
  const w = 30, h = 26, ponds = [[8, 3, 6, 7], [6, 5, 9, 4], [20, 3, 4, 7], [19, 4, 6, 5], [6, 15, 9, 6], [8, 14, 5, 8], [19, 15, 7, 4], [20, 14, 5, 6]], g = mkGrid(w, h); fill(g, 'd', [0, 11, 28, 2], [16, 3, 2, 20]); fill(g, 'w', ...ponds);
  const wall = (x, y) => y < 2 || y > 23 || x > 27 || (x < 2 && (y < 10 || y > 13)), W = woods(w, h, wall, 53);
  MAPS.lake = {
    name: '漣漪湖畔', w, h, g, bg: '#5d8a45', start: { x: 1.6, y: 12 }, wall, back: W.back, dungeon: 1, solid: ponds, way: '風鈴鎮往東到微風草原，再往東走',
    props: [...W.front, ['p_長椅', 5.2, 10.6], ['p_蕨類', 15.7, 6], ['p_蕨類1', 6.4, 9.9], ['p_蕨類1', 18.3, 8.6], ['p_蕨類', 25.8, 7.4], ['p_蕨類1', 15.6, 20.8], ['p_蕨類', 5.2, 18.6], ['p_蕨類1', 18.2, 18.2], ['p_石頭2', 13, 13.9], ['p_石頭', 22.4, 10.8], ['p_樹1', 3.6, 6.4], ['p_樹0', 26.6, 22], ['p_盆栽0', 4.2, 10.6], ['o_sign', 2.9, 10.7]],
    acts: [{ x: 2.9, y: 10.5, r: 1.2, hit: [2.4, 9.5, 1.1, 1.3], fn: () => UI.toast('漣漪湖畔　西：微風草原', 1) }],
    exits: [{ x: -1.3, y: 10.5, w: 2, h: 3, to: 'meadow' }], from: { meadow: { x: 1.7, y: 12, f: 2, r: 1 } },
    mobs: [['duck', 16.6, 6.4], ['duck', 4.8, 7.2], ['duck', 14, 13.6], ['duck', 17.4, 16.4], ['duck', 26.6, 12.4], ['duck', 9.6, 22.8], ['duck', 21.6, 21.4], ['slime', 21, 11.8], ['slime', 24, 12.8], ['slime', 16.8, 20.4], ['slime', 4, 20], ['slime', 26.4, 9.8]],
    nodes: [['wild', 4.6, 4.2], ['wild', 17, 3.4], ['wild', 26.2, 3.8], ['wild', 12, 22.9], ['wild', 24.6, 21.8], ['herb', 15.8, 10.4], ['herb', 3.2, 15.6], ['herb', 27, 16.4], ['mush', 5, 22.8], ['stump', 11, 10.8], ['rock', 26.4, 13.6], ['rock', 3, 8.6]],
  };
})();

/* ---------- 花蜜花田：蜂球，偶爾有星屑小狐 ---------- */
(() => {
  const w = 26, h = 26, g = mkGrid(w, h); fill(g, 'd', [12, 4, 2, 22], [4, 13, 18, 2]);
  const beds = [[3, 4, 8, 3], [3, 8, 8, 4], [15, 4, 8, 3], [15, 8, 8, 4], [3, 16, 8, 3], [3, 20, 8, 3], [15, 16, 8, 3], [15, 20, 8, 3]], wall = (x, y) => y < 2 || x < 2 || x > 23 || (y > 23 && (x < 11 || x > 14)), W = woods(w, h, wall, 67);
  const HUE = [['#ff9ec4', '#e5679c'], ['#ffd34e', '#ef9f27'], ['#c9a2f2', '#9468d2'], ['#ff8f6b', '#e05a3c'], ['#ffffff', '#ffd7e6'], ['#8fc4ff', '#5a8fe0'], ['#ffb84e', '#ec7f2c'], ['#f59ad8', '#c95fae']], ICE = [['#ffffff', '#cfe4f7'], ['#d8e8ff', '#a6c4ec'], ['#efe6ff', '#c8b4ea'], ['#ffe6ee', '#eab6c8']];
  MAPS.flower = {
    name: '花蜜花田', w, h, g, bg: '#5d8a45', start: { x: 13, y: 23.8 }, wall, back: W.back, dungeon: 1, solid: [], way: '從微風草原往北走',
    after(c, sea) {   /* 一區一種顏色的花 */
      const R = rng(9); beds.forEach(([a, b, u, v], n) => { const [p1, p2] = sea === 3 ? ICE[n % 4] : HUE[n]; for (let y = 0; y < v * 3; y++) for (let x = 0; x < u * 3; x++) { if (R() < .16) continue; const X = (a + (x + .5 + (R() - .5) * .6) / 3) * GP, Y = (b + (y + .5 + (R() - .5) * .6) / 3) * GP, r = 3.6 + R() * 1.8; c.fillStyle = sea === 3 ? '#7f9c94' : '#4c8a3c'; c.fillRect(X - 1, Y, 2.4, 11); c.fillRect(X - 5, Y + 6, 10, 2.4); for (let k = 0; k < 5; k++) { const t = k * 1.257 + n; c.fillStyle = k < 3 ? p1 : p2; c.beginPath(); c.arc(X + Math.cos(t) * r, Y + Math.sin(t) * r, r * .82, 0, 7); c.fill(); } c.fillStyle = '#fff0a8'; c.beginPath(); c.arc(X, Y, r * .55, 0, 7); c.fill(); } });
    },
    props: [...W.front, ['p_樹2', 11.3, 12.4], ['p_樹2', 14.8, 12.4], ['p_長椅', 10.8, 16], ['u_flowerbox', 11.3, 4.4], ['u_flowerbox', 14.7, 4.4], ['p_木柵欄0', 10.5, 23.4], ['p_木柵欄1', 9.5, 23.4], ['p_木柵欄2', 15.5, 23.4], ['p_木柵欄0', 16.5, 23.4]], acts: [],
    exits: [{ x: 11, y: 25.3, w: 4, h: 2, to: 'meadow' }], from: { meadow: { x: 13, y: 23.8, f: 1 } },
    mobs: [['bee', 6, 6], ['bee', 9, 10.4], ['bee', 18, 5.6], ['bee', 21, 10], ['bee', 5.4, 18], ['bee', 9.4, 21.4], ['bee', 17, 21.8], ['bee', 21.4, 17.6], ['fox', 13, 6, foxDay]],
    nodes: [['wild', 3, 3.4], ['wild', 22.8, 3.4], ['wild', 2.9, 14], ['wild', 22.8, 14.2], ['herb', 6, 7.5], ['herb', 19, 7.5], ['herb', 8, 19.5], ['herb', 20, 19.5], ['stump', 22.6, 23], ['mush', 3, 23]],
  };
})();

/* ---------- 燈籠菇洞：燈籠菇精 ---------- */
(() => {
  const M = caveMap(26, 35, [[15, 14, 8, 8], [4, 13, 8, 9], [12, 3, 10, 8], [3, 25, 9, 7], [15, 25, 8, 7]], [[23, 17, 3, 3], [12, 16, 3, 3], [17, 11, 3, 3], [6, 22, 3, 3], [12, 27, 3, 3]], [[17, 5, 3, 3], [6, 28, 3, 2]]);
  const caps = [[16, 14.9], [21.8, 15.2], [22, 21.2], [5, 14.4], [10.8, 15], [4.8, 21], [13, 4.6], [21, 4.4], [13.2, 9.8], [20.8, 9.8], [4, 26.2], [11, 26.4], [4.2, 31.2], [16, 26.4], [22, 26.2], [22, 31.2], [16.2, 31]];
  MAPS.cave = {
    name: '燈籠菇洞', ...M, bg: '#1d2036', start: { x: 24, y: 18.6 }, dungeon: 1, dark: .3, way: '低語森林的西側小路進去', glowC: 0x9fd8ff, glowOn: .75, glow: caps.map(([x, y]) => [x, y - .3]), after: c => wash(M, '#a9b4ea')(c),
    props: [...caps.map(([x, y]) => ['it_cap', x, y]), ['p_石頭', 20.4, 17], ['p_石頭2', 8, 17.4], ['p_石頭2', 18.4, 29.6], ['p_蕨類1', 15.8, 21.4], ['p_蕨類1', 11, 21.4]], acts: [],
    exits: [{ x: 25.3, y: 16.5, w: 2, h: 4, to: 'forest' }], from: { forest: { x: 24.2, y: 18.6, f: 2 } },
    mobs: [['shroom', 18, 16.6], ['shroom', 20.6, 19.8], ['shroom', 7, 15.6], ['shroom', 9.6, 19], ['shroom', 15, 7], ['shroom', 20.8, 7.6], ['shroom', 5, 27], ['shroom', 10, 30.4], ['shroom', 18, 27], ['shroom', 20.6, 30]],
    nodes: [['mush', 16.4, 20.6], ['mush', 22, 17], ['mush', 5, 18], ['mush', 10.6, 13.9], ['mush', 14, 4.2], ['mush', 21, 6.4], ['mush', 15.6, 10], ['mush', 9.8, 26], ['mush', 5, 30.8], ['mush', 16.4, 29], ['mush', 21.8, 28.4], ['rock', 19, 14.8], ['rock', 4.8, 16], ['rock', 21.4, 10], ['rock', 19.4, 31]],
  };
})();

/* ---------- 霜白山道：銀狼、雪狼，一年四季都是雪 ---------- */
(() => {
  const w = 28, h = 35, rooms = [[2, 25, 11, 8], [15, 19, 10, 8], [3, 11, 11, 8], [12, 3, 12, 7]], ways = [[0, 28, 3, 3], [12, 25, 5, 5], [13, 16, 6, 4], [11, 8, 5, 4], [23, 5, 5, 3]], ice = [[19, 22, 4, 3], [5, 13, 4, 3]];
  const wall = (x, y) => !inRects(rooms, x, y) && !inRects(ways, x, y), g = mkGrid(w, h); fill(g, 'd', [0, 28, 17, 2], [15, 16, 2, 14], [12, 16, 5, 2], [12, 6, 2, 12], [12, 6, 16, 2]); fill(g, 'w', ...ice); const W = woods(w, h, wall, 91);
  MAPS.snowy = {
    name: '霜白山道', w, h, g, bg: '#cfdbe6', sea: 3, start: { x: 1.8, y: 29.5 }, wall, back: W.back, dungeon: 1, solid: ice, hard: 14, way: '低語森林的東側小路進去',
    props: [...W.front, ['p_石頭', 5, 32], ['p_石頭2', 23.6, 20.4], ['p_石頭', 12.6, 12.4], ['p_石頭2', 14, 9.4], ['p_木柵欄0', 20.5, 4.4], ['p_木柵欄1', 21.5, 4.4], ['p_木柵欄2', 22.5, 4.4]], acts: [],
    exits: [{ x: -1.3, y: 27.5, w: 2, h: 4, to: 'forest' }, { x: 27.3, y: 4.5, w: 2, h: 4, to: 'mine' }], from: { forest: { x: 1.8, y: 29.5, f: 2, r: 1 }, mine: { x: 26, y: 6.6, f: 2 } },
    mobs: [['wolf', 7, 27], ['wolf', 10.4, 30.6], ['wolf', 17, 21], ['wolf', 21, 20.6], ['snow', 24, 26], ['snow', 11.6, 13], ['wolf', 6, 17.4], ['snow', 10.4, 17], ['snow', 15, 5], ['snow', 19.6, 8.4]],
    nodes: [['wild', 4, 26.4], ['wild', 11.8, 31.6], ['wild', 16.4, 25.8], ['wild', 24, 23], ['wild', 4.2, 12], ['wild', 13.2, 4.4], ['stump', 3.4, 31.6], ['stump', 23.8, 19.9], ['rock', 9.4, 26], ['rock', 16, 19.9], ['rock', 12.8, 17.8], ['rock', 22.6, 9.2], ['herb', 17.6, 4], ['mush', 9.6, 11.9]],
  };
})();

/* ---------- 熔岩坑道：熔岩史萊姆、鐵甲野豬 ---------- */
(() => {
  const M = caveMap(28, 34, [[2, 23, 9, 8], [14, 22, 11, 9], [3, 12, 9, 8], [15, 11, 10, 8], [8, 3, 13, 6]], [[0, 25, 3, 3], [11, 25, 3, 3], [5, 20, 3, 3], [18, 19, 3, 3], [12, 14, 3, 3], [17, 9, 3, 2]], [[18, 25, 4, 3], [5, 15, 3, 2], [21, 13, 3, 3], [12, 5, 4, 2]]);
  MAPS.mine = {
    name: '熔岩坑道', ...M, bg: '#231417', start: { x: 1.8, y: 26.6 }, dungeon: 1, dark: .12, lava: 1, hard: 18, way: '穿過霜白山道，從山頂往東走', tile: lavaTile, glowC: 0xff9a4a, glowOn: .85, col: { w: '#f07a2c' }, glow: [[19, 26.4], [21, 26.4], [6.5, 16], [22.5, 14.5], [13, 6], [15, 6]], after(c) { c.fillStyle = 'rgba(120,40,24,.2)'; for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) if (M.g[y][x] !== 'w') c.fillRect(x * GP, y * GP, GP, GP); },
    props: [['p_石頭', 4, 24.4], ['p_石頭2', 16, 30], ['p_石頭', 10.4, 13.4], ['p_石頭2', 17, 17.4], ['u_barrel', 9.8, 24.2], ['u_crate_orange', 23.8, 23.6]], acts: [],
    exits: [{ x: -1.3, y: 24.5, w: 2, h: 4, to: 'snowy' }], from: { snowy: { x: 1.8, y: 26.6, f: 2, r: 1 } },
    mobs: [['lava', 6, 25.4], ['lava', 8.6, 29], ['iron', 16, 24], ['lava', 23.4, 29.4], ['iron', 23, 23.6], ['lava', 4.4, 13.6], ['iron', 9.8, 17.6], ['lava', 16.6, 13], ['iron', 19, 17], ['lava', 10, 7.6], ['iron', 18.6, 5], ['lava', 19.4, 7.6]],
    nodes: [['rock', 3, 29.6], ['rock', 9.8, 30], ['rock', 15, 22.9], ['rock', 24, 26], ['rock', 15.2, 29], ['rock', 3.6, 18.6], ['rock', 11, 12.8], ['rock', 15.8, 11.9], ['rock', 24, 17.8], ['rock', 9, 4], ['rock', 20, 3.9], ['rock', 9, 8]],
  };
})();

/* ---------- 魔物小屋（室內）：一隻一格，最多 12 隻 ---------- */
const STALL = Array.from({ length: PETMAX }, (_, i) => [2.4 + (i % 3) * 3.1, 6 + Math.floor(i / 3) * 2.25]);
(() => {
  const w = 11, h = 16.2, H = Math.ceil(h), g = mkGrid(w, H, 'd'), wall = (x, y) => y < 3 || x < 1 || x > 9 || (y > 14 && (x < 4 || x > 6));
  const paint = c => {
    const P = GP, R = rng(5), b = ART['p_木板']; c.fillStyle = '#2b1c14'; c.fillRect(0, 0, w * P, H * P);
    for (let y = 3; y < H; y++) for (let x = 1; x < 10; x++) if (!wall(x, y)) c.drawImage(b, 7, 4, 54, 58, x * P, y * P, P, P); c.fillStyle = 'rgba(92,52,22,.2)'; c.fillRect(P, 3 * P, 9 * P, 13 * P);
    /* 後牆：直條木板、橫樑、兩扇窗 */
    for (let i = 0; i < 27; i++) { const x = P + i * P / 3; c.fillStyle = ['#8a5a34', '#7d5030', '#946239'][i % 3]; c.fillRect(x, .5 * P, P / 3, 2.5 * P); c.fillStyle = 'rgba(40,20,8,.45)'; c.fillRect(x, .5 * P, 2.5, 2.5 * P); }
    const beam = (x, y, a, d) => { c.fillStyle = '#5a3820'; c.fillRect(x, y, a, d); c.fillStyle = 'rgba(255,214,150,.22)'; c.fillRect(x, y, a, 4); c.fillStyle = 'rgba(20,8,2,.4)'; c.fillRect(x, y + d - 4, a, 4); };
    beam(P, .4 * P, 9 * P, 20); beam(P, 2.82 * P, 9 * P, 16); [1, 3.95, 6.8, 9.75].forEach(x => beam(x * P, .4 * P, 17, 2.6 * P));
    [[2.05, 1], [7.7, 1]].forEach(([x, y]) => { beam(x * P, y * P, 1.3 * P, 1.2 * P); const q = c.createLinearGradient(0, y * P, 0, (y + 1.2) * P); q.addColorStop(0, '#bfe4f5'); q.addColorStop(1, '#fbeebc'); c.fillStyle = q; c.fillRect(x * P + 10, y * P + 10, 1.3 * P - 20, 1.2 * P - 20); c.fillStyle = '#5a3820'; c.fillRect((x + .62) * P, y * P + 8, 5, 1.2 * P - 16); c.fillRect(x * P + 8, (y + .57) * P, 1.3 * P - 16, 5); });
    [0, 1].forEach(i => { c.fillStyle = '#4a2d19'; c.fillRect(i ? 10 * P : P - 14, .4 * P, 14, 14.6 * P); }); c.fillStyle = 'rgba(30,14,4,.28)'; c.fillRect(P, 3.05 * P, 9 * P, 14);
    /* 乾草窩 */
    STALL.forEach(([x, y]) => { c.fillStyle = 'rgba(60,32,10,.28)'; c.beginPath(); c.ellipse(x * P, (y + .06) * P, 1.24 * P, .66 * P, 0, 0, 7); c.fill(); for (let i = 0; i < 330; i++) { const t = R() * 6.283, d = Math.sqrt(R()), X = x * P + Math.cos(t) * d * 1.14 * P, Y = y * P + Math.sin(t) * d * .56 * P, a = R() * 3.1, l = 7 + R() * 9; c.strokeStyle = ['#e8c468', '#d6a848', '#f4db8e', '#b98a34'][Math.floor(R() * 4)]; c.lineWidth = 2.6; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l * .55); c.stroke(); } });
  };
  const fences = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) for (const d of [-.5, .5]) fences.push(['p_木柵欄' + (i + r) % 3, STALL[r * 3 + i][0] + d, STALL[r * 3][1] - .72]);
  MAPS.barn = {
    name: '魔物小屋', w, h: H, up: -34, g, bg: '#1f140e', indoor: 1, wall, paint, solid: [[1, 2.9, 1.8, .7], [3, 2.9, 1.3, .7], [4.7, 2.9, 2.6, .7], [7.9, 2.9, 2, .7]], start: { x: 5.5, y: 14.9 }, glow: [], back: [],
    props: [...fences, ['u_barrel', 1.75, 3.75], ['o_board', 3.6, 3.72], ['u_veggie', 5.95, 3.95], ['o_box', 8.5, 3.72], ['u_crate_apple', 9.5, 3.8]],
    acts: [
      { x: 3.6, y: 3.9, r: 1.3, hit: [2.8, 2.2, 1.6, 1.7], name: '魔物圖鑑', ty: 4.25, snd: 'page', fn: () => UI.dex() },
      { x: 5.95, y: 4, r: 1.3, hit: [4.7, 2.4, 2.5, 1.7], name: '飼料槽', ty: 4.25, fn: () => WORLD.feedAll() },
      { x: 8.5, y: 3.9, r: 1.3, hit: [7.6, 2.4, 2.3, 1.6], name: '產物箱', ty: 4.25, snd: 'chest', fn: () => WORLD.takeAll() },
    ],
    exits: [{ x: 3.8, y: 15.3, w: 3.4, h: 2, to: 'farm' }], from: { farm: { x: 5.5, y: 14.9, f: 1 } },
  };
})();

/* 圖鑑和入口說明用：每張野外地圖有哪些魔物 */
const AREAS = ['meadow', 'lake', 'flower', 'forest', 'cave', 'snowy', 'mine', 'ruins'], livesIn = m => [...new Set(MAPS[m].mobs.map(q => q[0]))];
