/* 更大的野外：迷霧密林、遺跡地下街、每次都不一樣的星落迷宮；野外魔物的數量、強壯魔物、再次出現
   S.mz：{ f 現在第幾層, b 走到過最深第幾層, g 打贏過最深的守衛, c 這一層開過的寶箱, r 這一層的地形種子 }；S.bx[地圖+編號]：大地圖的寶箱是哪天開的 */
"use strict";
/* ---------- 圖：迷宮入口、上下樓梯、寶箱 ---------- */
def('o_den_maze', 200, 170, 1.05, c => {
  const R = rng(91), rock = (x, y, r, col) => { const P = Array.from({ length: 9 }, (_, i) => { const q = i / 9 * 6.283 + R() * .3, l = r * (.86 + R() * .26); return [x + Math.cos(q) * l * 1.12, y + Math.sin(q) * l * .92]; }); sh(c, poly(P), col, { lw: 5, hi: ['#b7a9d6', el(x - r * .3, y - r * .42, r * .5, r * .28, -.4)], sh: ['rgba(20,16,30,.28)', el(x + r * .2, y + r * .75, r * 1.1, r * .5)] }); };
  [[62, 44, 32], [104, 34, 36], [142, 48, 31], [36, 82, 31], [164, 86, 30], [84, 62, 26], [124, 62, 25]].forEach(q => rock(...q, '#8a7cae'));
  sh(c, p => { p.moveTo(52, 166); p.lineTo(56, 118); p.lineTo(72, 84); p.lineTo(96, 74); p.lineTo(122, 80); p.lineTo(140, 112); p.lineTo(146, 166); p.closePath(); }, '#1c1838', { lw: 6 }); [[78, 112, 3], [104, 98, 4], [122, 124, 3], [92, 136, 3.5], [112, 148, 2.5], [70, 148, 2.5]].forEach(([x, y, r]) => { c.fillStyle = '#fff2b8'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, l = i % 2 ? r * .7 : r * 2; c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } c.fill(); });
  [[28, 126, 29], [172, 128, 28], [20, 152, 19], [48, 154, 15], [154, 155, 16], [182, 154, 17]].forEach(q => rock(...q, '#8a7cae'));
});
def('o_down', 128, 104, 1, c => { sh(c, rr(8, 14, 112, 84, 12), '#8b8398', { lw: 6 }); sh(c, rr(18, 24, 92, 66, 6), '#1a1628', { lw: 4 }); [['#6d6680', 26, 26], ['#575069', 40, 22], ['#413b52', 53, 18], ['#2c2739', 65, 14]].forEach(([f, y, h], i) => sh(c, rr(24 + i * 5, y, 80 - i * 10, h, 3), f, { lw: 3 })); });
def('o_up', 128, 128, 1, c => { sh(c, p => { p.moveTo(14, 122); p.lineTo(14, 52); p.quadraticCurveTo(64, -14, 114, 52); p.lineTo(114, 122); p.closePath(); }, '#8b8398', { lw: 6 }); sh(c, p => { p.moveTo(28, 120); p.lineTo(28, 58); p.quadraticCurveTo(64, 10, 100, 58); p.lineTo(100, 120); p.closePath(); }, '#fff0bd', { lw: 4 }); ['#fff7dc', '#e3dac6', '#c9bfb0', '#aea496'].forEach((f, i) => sh(c, rr(34 - i * 2, 62 + i * 14, 60 + i * 4, 16, 3), f, { lw: 3 })); });
const chest = open => c => { sh(c, el(64, 98, 46, 10), 'rgba(30,20,40,.3)', { lw: 0 }); if (open) sh(c, rr(18, 14, 92, 34, 14), '#7d4c26', { lw: 6 }); sh(c, rr(16, 46, 96, 52, 8), '#a5662f', { lw: 6, hi: ['#c98a48', rr(16, 46, 96, 12, 4)] }); if (open) sh(c, el(64, 48, 40, 9), '#2b1a10', { lw: 4 }); else sh(c, p => { p.moveTo(14, 52); p.quadraticCurveTo(14, 18, 64, 18); p.quadraticCurveTo(114, 18, 114, 52); p.closePath(); }, '#bf7a3a', { lw: 6, hi: ['#e0a45c', el(50, 32, 28, 7)] }); [26, 92].forEach(x => sh(c, rr(x, open ? 50 : 26, 10, open ? 46 : 72, 2), '#f0c14e', { lw: 3 })); sh(c, rr(54, 46, 20, 22, 5), '#f6d36a', { lw: 4 }); };
def('o_chest', 128, 110, .62, chest(0)); def('o_chest2', 128, 110, .62, chest(1));

/* ---------- 強壯的魔物：血多、打得痛、掉兩份東西，抓到的話好感從 3 開始 ---------- */
const vary = (k, o) => { const D = MOBS[k], h = o.hp || 1, d = o.dmg || 1, z = o.s || 1; return { ...D, ...(o.set || {}), name: (o.pre || '') + D.name, hp: Math.round(D.hp * h), dmg: Math.round(D.dmg * d), s: D.s * z, r: Math.round(D.r * Math.min(z, 1.8)), coin: D.coin.map(c => Math.round(c * (o.coin || 1))), exp: Math.round(D.exp * (o.exp || 1)), drop: Array(o.n || 1).fill(D.drop).flat() }; };
const TOUGH = { hp: 2.6, dmg: 1.3, s: 1.3, coin: 3, exp: 3, n: 2, pre: '強壯的', set: { tough: 1 } };

const WILDS = {
  /* 每張舊地圖再多加幾隻；從原本就有魔物的附近找空位，位置天天不同 */
  MORE: { meadow: 5, lake: 7, flower: 7, forest: 12, cave: 9, snowy: 12, mine: 12, ruins: 12 },
  crowd(W) {
    const M = W.M, n = WILDS.MORE[W.mapId]; W.back = []; if (!M.mobs || !M.dungeon) return; W.mobs.forEach(m => { if (!W.bad(m.x, m.y)) return; for (let d = 1; d < 9; d++) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, x = m.x + Math.cos(a) * d * 24, y = m.y + Math.sin(a) * d * 24; if (!W.bad(x, y) && !W.bad(x + 24, y) && !W.bad(x - 24, y)) { m.x = m.hx = x; m.y = m.hy = y; return; } } }); const free = q => !q.D.boss && !q.D.tale, R = rng(S.day * 53 + W.mapId.length * 7 + 3); R(); R();
    if (n) { const L = W.mobs.filter(free), B = W.mobs.filter(q => !free(q)), P = W.p; for (let i = 0, t = 0; i < n && t < 400 && L.length; t++) { const m = L[Math.floor(R() * L.length)], a = R() * 6.283, l = (2.4 + R() * 3.6) * T, x = m.hx + Math.cos(a) * l, y = m.hy + Math.sin(a) * l; if ([[0, 0], [30, 0], [-30, 0], [0, 30], [0, -30]].some(([e, f]) => W.bad(x + e, y + f)) || !W.los(m.hx, m.hy, x, y) || Math.hypot(P.x - x, P.y - y) < 6 * T || L.some(q => Math.hypot(q.hx - x, q.hy - y) < 1.8 * T) || B.some(q => Math.hypot(q.hx - x, q.hy - y) < 8 * T) || W.npcs.some(q => Math.hypot(q.x - x, q.y - y) < 4 * T) || M.exits.some(e => Math.hypot((e.x + e.w / 2) * T - x, (e.y + e.h / 2) * T - y) < 5 * T)) continue; const k = m.k, o = W.mkMob(k, x, y); W.mobs.push(o); L.push(o); i++; } }
    /* 每十二隻有一隻特別強壯 */
    if (!M.maze) { const L = W.mobs.filter(q => free(q) && !q.D.calm); for (let i = 0, c = Math.floor(L.length / 12); i < c; i++) WILDS.tough(W, L.splice(Math.floor(R() * L.length), 1)[0]); }
  },
  tough(W, m) { const D = m.D = vary(m.k, TOUGH); m.hp = D.hp; m.spr.setScale(D.s); m.sh.setScale(D.r / 26); },
  /* 打倒或收服以後，過一陣子、離得夠遠時再出現一隻 */
  gone(W, m) { if (W.M.maze || !W.back || m.D.boss || m.D.tale || m.D.gold || m.add) return; W.back.push({ v: m.vr, k: m.k, x: m.hx, y: m.hy, t: rnd(45, 75) }); },
  tick(W) {
    const M = W.M, p = W.p; if (W.back && W.back.length) W.back = W.back.filter(q => { q.t -= .2; if (q.t > 0 || Math.hypot(p.x - q.x, p.y - q.y) < 10 * T) return true; W.mobs.push(W.mkMob(q.k, q.x, q.y, q.v)); return false; });
    /* 大地圖的樹很多，看不到的先不畫，手機比較不會頓 */
    if (M.big) { const v = W.cameras.main.worldView, a = v.x - 330, b = v.right + 330, c = v.y - 330, d = v.bottom + 460; W.trees.forEach(o => { const s = o.x > a && o.x < b && o.y > c && o.y < d; if (o.visible !== s) o.setVisible(s); }); }
  },
  /* 大地圖的寶箱，每天可以開一次 */
  box(id, x, y, L) { return { x, y, r: 1.4, hit: [x - .7, y - 1, 1.4, 1.4], fn: () => { S.bx = S.bx || {}; if (S.bx[id] === S.day) return UI.toast('空空的，明天再來看看', 1); S.bx[id] = S.day; WILDS.loot(L, x, y); const o = WORLD.deco[id]; if (o) o.setTexture(WORLD.tex('o_chest2')); save(); } }; },
  boxes: (m, l) => () => l.map(([x, y], i) => [m + i, (S.bx || {})[m + i] === S.day ? 'o_chest2' : 'o_chest', x, y, {}]),
  loot(L, x, y) { count('chest'); SFX.chest(); SFX.win(); const g = pickOne(L); for (const k in g) WORLD.drop(k, x * T, y * T + 20, g[k]); UI.toast(`打開寶箱，得到${giftText(g)}`, 1); TMAP.find(WORLD, x * T, y * T + 20, .2); },
  /* 在房間裡平均撒魔物：[房間編號, 種類…] */
  put(rooms, l, seed) { const R = rng(seed), out = []; l.forEach(([i, ...ks]) => { const [x, y, w, h] = rooms[i]; ks.forEach(k => { for (let t = 0; t < 30; t++) { const a = x + 1.2 + R() * (w - 2.4), b = y + 1.6 + R() * (h - 2.6); if (out.some(q => Math.hypot(q[1] - a, q[2] - b) < (t < 20 ? 2 : 1.2))) continue; out.push([k, +a.toFixed(1), +b.toFixed(1)]); break; } }); }); return out; },
};

/* ---------- 迷霧密林：低語森林最北邊，打敗野豬王以後才能進去 ---------- */
(() => {
  const B = [[8.2, 11.6], [25.6, 11.8], [6.4, 20], [28.4, 27.8]], L = [{ coin: 180 }, { it_red: 2, it_blue: 1 }, { it_truffle: 1 }, { it_dew: 2, it_moss: 2 }, { it_wood: 6, it_ore: 3 }, { it_crystal: 1 }, { it_bless: 1 }];
  /* 大神木前的草地、草地南邊、左上的小路、左邊、下面、右下、右邊、石階下 */
  const rooms = [[7.5, 10.2, 18, 4], [11.6, 13.2, 7.6, 4], [9.6, 16.8, 5, 5.4], [3.2, 24, 4.6, 6.6], [7.4, 30.4, 8, 5.4], [15, 32, 9, 4], [24, 24.4, 4.8, 6.4], [20.4, 19.4, 3.2, 5]];
  painted('deepwood', {
    name: '迷霧密林', bg: '#2f5733', start: { x: 16, y: 40.4 }, hard: 11, way: '低語森林最北邊，打敗野豬王以後再往北走', solid: [], props: [], glowC: 0xffd58a, glow: [[9.9, 14.2], [9.8, 17.6], [11.4, 28.9], [2.3, 28.8], [12.8, 5.9], [13.4, 5.4], [18.5, 5.7]],
    acts: B.map(([x, y], i) => WILDS.box('deepwood' + i, x, y, L)), prep: M => live({ deco: WILDS.boxes('deepwood', B), solid: () => B.map(([x, y]) => [x - .5, y - .4, 1, .4]) })(M),
    exits: [{ x: 13, y: 42.3, w: 6, h: 2, to: 'forest' }], from: { forest: { x: 16, y: 40.6, f: 1 } },
    mobs: WILDS.put(rooms, [[0, 'deer', 'boar', 'boar', 'wolf', 'shroom', 'shroom', 'wolf', 'bee'], [1, 'wolf', 'wolf', 'deer'], [2, 'boar', 'deer', 'slime', 'shroom'], [3, 'wolf', 'wolf', 'slime', 'bee'], [4, 'boar', 'boar', 'slime', 'shroom'], [5, 'slime', 'slime', 'boar'], [6, 'shroom', 'boar', 'slime', 'wolf'], [7, 'bee', 'wolf']], 21).concat([['fox', 21, 11.6, foxDay]]),
    nodes: [['stump', 14.4, 36.4], ['herb', 18, 36], ['mush', 4.2, 26.4], ['rock', 3.8, 29.6], ['wild', 7.2, 28], ['stump', 10.6, 33.2], ['herb', 14.2, 32.4], ['mush', 23.4, 29.4], ['wild', 25.6, 29.8], ['rock', 24.4, 24.6], ['herb', 28.6, 26.2], ['mush', 21.8, 22.8], ['stump', 12.4, 19.2], ['wild', 9.6, 20], ['mush', 13.4, 15.4], ['herb', 18.6, 15.4], ['rock', 23.6, 12.4], ['wild', 20, 13.6], ['herb', 11, 12.2], ['mush', 13.2, 11.6], ['stump', 26, 11], ['wild', 14, 34.6], ['mush', 19.2, 34.4], ['herb', 7.4, 26]],
  });
  MAPS.deepwood.q = 1.4;
  /* 低語森林北邊的路 */
  const F = MAPS.forest; F.exits.push({ x: 11, y: -1, w: 3.4, h: 1.8, to: 'deepwood' }); F.from.deepwood = { x: 12.8, y: 2, f: 0 };
})();

/* ---------- 遺跡地下街：暗影遺跡最深處，打敗暗影狼王以後才能進去 ---------- */
(() => {
  const B = [[4.4, 35.7], [26.4, 34.4], [16, 8.2], [5.7, 8.4], [26, 8.4]], L = [{ coin: 450 }, { it_ore: 6 }, { it_bless: 1 }, { it_claw: 1 }, { it_crystal: 1, it_dew: 2 }, { it_gear: 1, it_rivet: 3 }, { it_red: 3, it_blue: 3 }];
  /* 由下往上，每一層是左、中、右 */
  const rooms = [[3.6, 32.2, 6, 5.4], [13, 31.4, 6, 6.4], [22, 32.2, 5.6, 5], [4.4, 23.4, 6, 4.6], [12.8, 23.8, 6.2, 4.4], [21.4, 23.4, 5, 4], [5.2, 15.2, 5.4, 4.6], [13, 15.2, 5.8, 4.4], [21, 15.2, 5, 4.4], [4.4, 6.6, 4.4, 3.8], [11, 6.8, 10, 4.8], [23, 6.6, 4.4, 3.8]];
  painted('under', {
    name: '遺跡地下街', bg: '#1b2030', start: { x: 16, y: 41 }, dark: .05, hard: 24, way: '暗影遺跡最深處，打敗暗影狼王以後再往北走', glowC: 0xffc27a, glowOn: .6, glow: [[7.7, 6], [24.2, 6], [9.9, 14.5], [14.1, 14.5], [17.8, 14.5], [22.1, 14.5], [5.6, 22.6], [9.3, 22.6], [22.7, 22.6], [26.4, 22.6], [8.5, 31.7], [23.4, 31.7], [27.3, 31.7]],
    solid: [[12.4, 7.8, 1.2, .6], [18.35, 7.8, 1.2, .6], [12.3, 10.7, 1.2, .6], [18.5, 10.7, 1.2, .6]], props: [], acts: B.map(([x, y], i) => WILDS.box('under' + i, x, y, L)),
    prep: q => live({ deco: WILDS.boxes('under', B), solid: () => B.map(([x, y]) => [x - .5, y - .4, 1, .4]) })(q),
    exits: [{ x: 13, y: 42.3, w: 6, h: 2, to: 'ruins' }], from: { ruins: { x: 16, y: 41, f: 1 } },
    mobs: WILDS.put(rooms, [[0, 'snow', 'snow', 'beetle'], [1, 'iron', 'lava'], [2, 'lava', 'lava', 'iron'], [3, 'iron', 'snow', 'beetle'], [4, 'lava', 'snow', 'beetle'], [5, 'beetle', 'ferret'], [6, 'lava', 'lava', 'beetle'], [7, 'iron', 'snow', 'snow'], [8, 'lava', 'beetle'], [9, 'snow', 'ferret'], [10, 'iron', 'iron', 'beetle', 'snow', 'snow', 'lava'], [11, 'ferret', 'iron']], 45),
    nodes: [['rock', 5.6, 37.6], ['rock', 8.6, 36.6], ['rock', 23.2, 36.6], ['mush', 14, 33.4], ['rock', 18.2, 37.6], ['mush', 9.6, 26], ['rock', 5, 26.2], ['rock', 13.6, 27.8], ['rock', 25.6, 25.4], ['mush', 18.4, 25.4], ['rock', 9.4, 19], ['rock', 14, 19.2], ['mush', 18, 16.8], ['rock', 23, 19], ['rock', 7.6, 9.8], ['mush', 11.6, 10.8], ['rock', 20.4, 10.8], ['rock', 24.8, 9.6]],
  });
  MAPS.under.q = 1.4;
  const F = MAPS.ruins; F.exits.push({ x: 12, y: -1, w: 2, h: 1.8, to: 'under' }); F.from.under = { x: 13, y: 2, f: 0 };
})();
AREAS.splice(AREAS.indexOf('forest') + 1, 0, 'deepwood'); AREAS.splice(AREAS.indexOf('ruins') + 1, 0, 'under');

/* ---------- 星落迷宮：每一層的地形都是當場排出來的，往下沒有盡頭；每 5 層有一隻守衛 ---------- */
const MZ = (() => {
  const TH = [{ n: '苔洞', floor: 'cave', col: '#d5dcff', gl: 0x9fd8ff, dark: .2, k: ['slime', 'slime', 'shroom', 'boar', 'wolf'], b: ['slime', 'shroom', 'boar'] }, { n: '冰窟', floor: 'snowy', sea: 3, col: '#cfe2ff', gl: 0x9fe0ff, dark: .1, k: ['ferret', 'wolf', 'snow', 'deer'], b: ['snow', 'ferret'] }, { n: '火坑', floor: 'mine', lava: 1, gl: 0xff9a4a, dark: .12, k: ['lava', 'lava', 'beetle', 'iron'], b: ['lava', 'beetle'] }, { n: '遺跡', gl: 0xffc27a, dark: .22, k: ['iron', 'snow', 'beetle', 'lava', 'ferret'], b: ['iron', 'snow'] }];
  const st = () => S.mz = S.mz || { f: 0, b: 0, g: 0, c: [], r: 1 }, th = f => (Math.ceil(f / 5) - 1) % 4, step = f => (f - 1) % 5, guard = f => f % 5 === 0;
  /* 20 層以後：地形照樣輪流，魔物都是最強的那幾種，越深越硬 */
  const DEEP = ['iron', 'snow', 'beetle', 'lava', 'ferret', 'deer'], pow = f => f > 20 ? 1.6 + (f - 20) * .08 : 1 + step(f) * .14, hard = f => f > 20 ? 27 + (f - 20) : [7, 14, 19, 23][th(f)] + step(f);
  const LOOT = [[{ coin: 120 }, { it_red: 2 }, { it_dew: 2 }, { it_ore: 3 }, { it_cap: 1 }], [{ coin: 220 }, { it_icedust: 3 }, { it_blue: 2, it_red: 2 }, { it_moss: 2, it_spring: 1 }, { it_claw: 1 }], [{ coin: 320 }, { it_ore: 6 }, { it_rivet: 3, it_shell: 2 }, { it_bless: 1 }, { it_slag: 1 }], [{ coin: 420 }, { it_bless: 1 }, { it_wolfclaw: 1 }, { it_gear: 1 }, { it_crystal: 2 }]];
  /* 房間排成 3×4 格，先連成一棵樹（一定走得到），再多開幾條小路 */
  function layout(R) {
    const C = 3, N = 4, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), rooms = [], ways = [], link = Array.from({ length: C * N }, () => []); for (let j = 0; j < N; j++) for (let i = 0; i < C; i++) { const w = ri(6, 9), h = ri(6, 9); rooms.push([2 + i * 12 + ri(0, 10 - w), 2 + j * 12 + ri(0, 10 - h), w, h]); }
    const mid = i => [Math.floor(rooms[i][0] + rooms[i][2] / 2), Math.floor(rooms[i][1] + rooms[i][3] / 2)], join = (a, b) => { const [x, y] = mid(a), [u, v] = mid(b); ways.push([Math.min(x, u) - 1, y - 1, Math.abs(u - x) + 3, 3], [u - 1, Math.min(y, v) - 1, 3, Math.abs(v - y) + 3]); link[a].push(b); link[b].push(a); }, nb = i => [i % C ? i - 1 : -1, i % C < C - 1 ? i + 1 : -1, i - C, i + C].filter(q => q >= 0 && q < C * N);
    const s = ri(9, 11), seen = [s], stack = [s]; while (stack.length) { const a = stack[stack.length - 1], l = nb(a).filter(q => !seen.includes(q)); if (!l.length) { stack.pop(); continue; } const b = l[Math.floor(R() * l.length)]; join(a, b); seen.push(b); stack.push(b); } for (let t = 0, n = 0; t < 20 && n < 3; t++) { const a = ri(0, 11), l = nb(a).filter(q => !link[a].includes(q)); if (l.length) { join(a, l[Math.floor(R() * l.length)]); n++; } }
    const D = { [s]: 0 }, q = [s]; while (q.length) { const a = q.shift(); link[a].forEach(b => { if (D[b] == null) { D[b] = D[a] + 1; q.push(b); } }); } const far = Object.keys(D).map(Number).sort((a, b) => D[b] - D[a]); return { rooms, ways, s, e: far[0], side: far.slice(1).filter(i => i !== s && link[i].length === 1).concat(far.slice(1, 4)), mid };
  }
  function build() {
    const z = st(), f = z.f = Math.max(1, z.f), t = th(f), H = TH[t], R = rng(z.r * 7919 + f * 101); R(); R(); const big = guard(f), Y = big ? { rooms: [[4, 4, 14, 13]], ways: [[9, 16, 4, 8]], mid: () => [11, 10] } : layout(R), w = big ? 22 : 39, h = big ? 25 : 51, M = caveMap(w, h, Y.rooms, Y.ways), S0 = big ? [11, 22.6] : (([x, y]) => [x + .5, y + 1.4])(Y.mid(Y.s)), E = big ? [11, 5.9] : (([x, y]) => [x + .5, y + .5])(Y.mid(Y.e)), mobs = [], nodes = [], box = [], p = pow(f), ri = l => l[Math.floor(R() * l.length)];
    const o = { hp: p, dmg: 1 + (p - 1) * .45, coin: 1 + (p - 1) * .5 };
    if (big) mobs.push([ri(f > 20 ? ['iron', 'snow', 'beetle'] : H.b), 11, 9.4, null, { ...o, hp: p * (9 + t * 2 + (f > 20 ? 6 : 0)), dmg: o.dmg * 1.35, s: 2, coin: 12, exp: 8, n: 3, pre: '守衛・巨大', set: { boss: 1, tale: 1, adds: 0, calm: 0, see: 9, ai: t === 0 ? 'mush' : t === 1 ? 'dawn' : t === 2 ? 'jelly' : 'king' } }]);
    else {
      Y.rooms.forEach(([x, y, a, b], i) => { if (i === Y.s) return; const n = 1 + Math.floor(R() * 2) + (a * b > 55 ? 1 : 0) + (i === Y.e ? 1 : 0); for (let j = 0, q = 0; j < n && q < 30; q++) { const u = x + 1 + R() * (a - 2), v = y + 1.4 + R() * (b - 2.2); if (mobs.some(m => Math.hypot(m[1] - u, m[2] - v) < 1.7) || Math.hypot(u - S0[0], v - S0[1]) < 6) continue; mobs.push([ri(f > 20 ? DEEP : H.k), u, v, null, R() < .09 ? { ...TOUGH, hp: p * 2.6, dmg: o.dmg * 1.3 } : o]); j++; } if (R() < .7) nodes.push([ri(t === 0 ? ['mush', 'rock', 'herb'] : ['rock', 'rock', 'mush']), x + 1 + R() * (a - 2), y + 1.2 + R()]); });
      [...new Set(Y.side)].slice(0, 2 + (R() < .4 ? 1 : 0)).forEach(i => { const [x, y, a] = Y.rooms[i]; box.push([x + a / 2 + .8, y + 1.5]); });
    }
    const X = [E, ...box, [S0[0], S0[1] - 1.1]], clear = (x, y) => X.every(q => Math.hypot(q[0] - x, q[1] - y) > 1.7); const N = nodes.filter(q => clear(q[1], q[2])), pools = H.lava && !big ? Y.rooms.filter((_, i) => i !== Y.s && i !== Y.e && R() < .5).map(([x, y, a, b]) => [x + a - 3, y + b - 3, 2, 2]).filter(q => !inRects(Y.ways.map(([x, y, a, b]) => [x - 2, y - 2, a + 3, b + 3]), q[0], q[1]) && clear(q[0] + 1, q[1] + 1)) : []; fill(M.g, 'w', ...pools);
    if (t === 3) Y.rooms.forEach(([x, y, a, b]) => fill(M.g, 's', [x + 1, y + 1, a - 2, b - 2]));
    const deco = [['down', 'o_down', E[0], E[1] + .5, big ? { hide: 1 } : {}], ['up', 'o_up', S0[0], S0[1] - .8, {}], ...box.map(([x, y], i) => ['bx' + i, z.c.includes(i) ? 'o_chest2' : 'o_chest', x, y, {}])];
    return { ...M, name: `星落迷宮 ${f} 層・${H.n}`, floor: H.floor, sea: H.sea == null ? 1 : H.sea, bg: '#191628', q: .75, dungeon: 1, maze: 1, lv: f + '_' + z.r, dark: H.dark, lava: H.lava, hard: hard(f), tile: H.lava ? lavaTile : undefined, col: H.lava ? { w: '#f07a2c' } : undefined, glowC: H.gl, glowOn: .85, glow: [[E[0], E[1]], [S0[0], S0[1] - 1.4], ...box, ...Y.rooms.flatMap(([x, y, a, b]) => [[x + .8, y + .8], [x + a - .8, y + b - .8]])], after: H.col ? wash(M, H.col) : undefined,
      start: { x: S0[0], y: S0[1], f: 0 }, from: {}, exits: [], props: [], mobs, nodes: N, deco, folk: [], solid: [...pools, [S0[0] - .9, S0[1] - 1.9, 1.8, .9], ...box.map(([x, y]) => [x - .5, y - .4, 1, .4])],
      acts: [{ x: E[0], y: E[1] + .2, r: 1.2, hit: [E[0] - 1, E[1] - 1, 2, 1.7], fn: down }, { x: S0[0], y: S0[1] - .6, r: 1.3, hit: [S0[0] - 1, S0[1] - 2.7, 2, 2.1], fn: leave }, ...box.map(([x, y], i) => ({ x, y: y + .2, r: 1.4, hit: [x - .7, y - 1, 1.4, 1.4], fn: () => open(i, x, y) }))] };
  }
  const open = (i, x, y) => { const z = st(); if (z.c.includes(i)) return UI.toast('已經打開過了'); z.c.push(i); const o = WORLD.deco['bx' + i]; if (o) o.setTexture(WORLD.tex('o_chest2')); WILDS.loot(LOOT[th(z.f)], x, y); save(); };
  function down() { const z = st(); if (WORLD.mobs.some(m => m.D.boss)) return UI.toast('先打倒守衛，樓梯才會打開', 1); UI.say('往下的樓梯', 'o_down', `下面是第 ${z.f + 1} 層。${guard(z.f + 1) ? '傳來很重的腳步聲……' : ''}（建議攻擊 ${hard(z.f + 1)}，你現在 ${power().toFixed(1)}）`, [{ t: '往下走', main: 1, fn: () => { UI.close(); count('mzd'); enter(z.f + 1); } }, { t: '再看看', fn: UI.close }], `第 ${z.f} 層`); }
  function leave() { UI.say('往上的樓梯', 'o_up', '要回到地面嗎？下次可以從到過的地方再開始。', [{ t: '回到地面', main: 1, fn: () => { UI.close(); WORLD.go('meadow', 'maze'); } }, { t: '繼續走', fn: UI.close }], `第 ${st().f} 層`); }
  function enter(f) { const z = st(); z.f = f; z.b = Math.max(z.b, f); z.c = []; z.r = rint(1, 99999); for (const k in S.gone) if (/^maze/.test(k)) delete S.gone[k]; delete S.fog.maze; prep(); WORLD.go('maze', 'maze'); }
  /* 每 5 層一個起點 */
  const from = () => { const b = st().b, l = [1]; for (let i = 6; i <= b; i += 5) l.push(i); return l; };
  function gate() { const l = from(), b = st().b; UI.say('星落迷宮', 'o_den_maze', `石頭上刻著星星。裡面每次都長得不一樣，一層一層往下走，每 5 層有一隻守衛。${b ? `（最深到過第 ${b} 層）` : '（往上的樓梯隨時能回來）'}`, l.slice(-5).reverse().map((f, i) => ({ t: `從第 ${f} 層開始（建議攻擊 ${hard(f)}）`, main: !i, wide: 1, fn: () => { UI.close(); enter(f); } })).concat({ t: '下次再來', fn: UI.close }), '迷宮入口'); }
  /* 守衛倒下：樓梯出現，第一次打贏送大獎 */
  function won(W) { const z = st(), f = z.f, d = W.deco.down; if (d) W.tweens.add({ targets: d, alpha: 1, duration: 600 }); const first = f > z.g; if (first) z.g = f; const g = first ? { coin: 300 + f * 60, it_bless: 1 + Math.min(3, Math.floor(f / 10)) } : { coin: 100 + f * 10 }; W.time.delayedCall(1500, () => { for (const k in g) give(k, g[k]); UI.hud(); UI.toast(`${first ? `第一次打贏第 ${f} 層的守衛` : '打贏守衛了'}，得到${giftText(g)}。樓梯打開了`, 1); save(); }); }
  function prep() { const M = build(), old = MAPS.maze; for (const k in old) delete old[k]; Object.assign(old, M, { fresh: 1, prep: q => { if (q.lv !== st().f + '_' + st().r) prep(); q.deco.forEach(o => { const i = +o[0].slice(2); if (/^bx/.test(o[0])) o[1] = st().c.includes(i) ? 'o_chest2' : 'o_chest'; }); } }); }
  MAPS.maze = { name: '星落迷宮', w: 4, h: 4, sea: 1, dungeon: 1, maze: 1, start: { x: 2, y: 2 }, g: mkGrid(4, 4, 'c'), wall: () => false, solid: [], props: [], mobs: [], exits: [], acts: [], prep: () => prep() };
  const F = MAPS.meadow; F.props.push(['o_den_maze', 25.4, 12.3]); F.solid.push([24.2, 10.9, 2.4, 1.2]); F.acts.push({ x: 25.4, y: 12.6, r: 1.7, hit: [24, 9.6, 2.8, 2.8], name: '星落迷宮', ty: 13, fn: gate }); F.from.maze = { x: 25.4, y: 13.1, f: 0 };
  return { won, gate, enter, build, hard, from, note: () => { const b = (S.mz || {}).b; return `<h3>星落迷宮</h3><p class="mut">微風草原的東邊，池塘的上方。每次進去都不一樣，每 5 層有一隻守衛。${b ? `最深到過第 ${b} 層。` : ''}</p>`; } };
})();
