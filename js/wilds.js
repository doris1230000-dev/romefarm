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

/* ---------- 手繪地圖：地面是一整張圖，能走的範圍在 js/painted.js（半格一個） ---------- */
const TRUNK = { 樹: .2, 苔岩: .8, 倒木: .84, 木箱: .8, 貨堆: .9, 蜂箱: .8, 立石: .8, 花推車: .8, 提籃: .6 };
function painted(k, M) {
  const P = PAINTED[k], H = P.blk, foot = M.props.filter(q => WILD_ART[q[0].slice(2)]).flatMap(([n, x, y, z]) => { const t = Object.keys(TRUNK).find(t => n.startsWith('p_' + t)), w = t && WILD_ART[n.slice(2)][4] / T * TRUNK[t]; return !t || z < 0 ? [] : [[x - w / 2, y - .42, w, .36]]; });
  return MAPS[k] = { ...M, w: P.w, h: P.h, g: P.g.map(r => [...r]), half: H, wall: (x, y) => ((P.g[y] || '')[x] || '#') === '#', solid: [...foot, ...(M.solid || [])], back: [], dungeon: 1, col: { b: '#dd93b4' }, q: 1.5, paint(c, s) { inked(c, MAPS[k], s, (x, G, W, H) => x.drawImage(P.img, 0, 0, W, H)); SEAS.scatter(c, P.g.map(r => [...r]), s); } };
}
/* 會跟著故事改變的地圖：每次進來時，把固定的東西和「現在該有的」合在一起
   gate：被石頭擋住的地方 [x, y, 走近時的說明]
   deco：故事裡會動的物件 [名字, 圖, x, y, 設定]　folk：不會攻擊、只是待在那裡的動物 */
const live = more => M => { const B = M.base0 = M.base0 || { props: M.props || [], solid: M.solid || [], acts: M.acts || [] }; for (const k in B) M[k] = more[k] ? B[k].concat(more[k]()) : B[k]; M.deco = more.deco ? more.deco() : []; M.folk = more.folk ? more.folk() : []; M.gate = more.gate ? more.gate() : null; if (more.glow) M.glow = more.glow(); };
const doing = id => { const W = WORLD, p = W && W.pend; return !!p && p.sc.id === id; }, nightUp = () => !!S.sc.p14b && S.day % 4 === 0 && S.min < OPEN_AT;   // 小夜偶爾上山找小晨睡覺
/* 風鈴鎮第一雜貨攤・分店：熱水不用錢，一天一次 */
function postRest() { if (!S.sc.t11b) return UI.toast(S.sc.p11c ? '舊驛站，牆壁還會漏風' : '一間舊驛站'); if (S.gone.post === S.day) return UI.toast('今天已經喝過熱水了，明天再來', 1); S.gone.post = S.day; S.hp = Math.min(S.mhp, S.hp + Math.round(S.mhp * .5)); S.rp = Math.min(S.mrp, S.rp + Math.round(S.mrp * .5)); SFX.drink(); UI.hud(); UI.toast('喝了一杯分店的熱水，HP 和 RP 恢復一半', 1); save(); }
const CAVE_ROCK = '大石頭擋住了路，現在搬不動。主線第十章才能進去', MINE_ROCK = '大石頭擋住了路，現在搬不動。主線第十二章才能進去';
const FLAT = -600, sign = (x, y, t) => ({ x, y: y - .2, r: 1.2, hit: [x - .6, y - 1.5, 1.2, 1.7], fn: () => UI.toast(t, 1) });

/* ---------- 低語森林：中間是神木，最北邊的石柱廣場有野豬王 ---------- */
painted('forest', {
  name: '低語森林', bg: '#3d6a3a', start: { x: 13, y: 42.6 }, way: '從農場往北走', props: [['o_sign', 2.8, 24.5], ['o_sign', 23.4, 24.9]],
  acts: [sign(2.8, 24.5, '西：燈籠菇洞'), sign(23.4, 24.9, '東：霜白山道，魔物很強，準備好再去')],
  exits: [{ x: 9, y: 44.3, w: 8, h: 2, to: 'farm' }, { x: -1.3, y: 24, w: 2, h: 4.4, to: 'cave' }, { x: 25.3, y: 24.4, w: 2, h: 4, to: 'snowy' }], from: { farm: { x: 13, y: 42.6, f: 1 }, cave: { x: 1.8, y: 26.3, f: 2, r: 1 }, snowy: { x: 24.2, y: 26.4, f: 2 } },
  mobs: [['slime', 13, 38.2], ['slime', 9.6, 37], ['slime', 17.4, 37.2], ['slime', 5, 33.4], ['slime', 20.8, 33.6], ['wolf', 5.4, 29.4], ['wolf', 4, 26.4], ['boar', 21, 29.6], ['slime', 22.6, 26.4], ['boar', 21, 23.4], ['wolf', 5.4, 22], ['boar', 17.4, 19.8], ['slime', 12.8, 17.4], ['wolf', 9.6, 17.6], ['shroom', 8.2, 29, dusk], ['shroom', 17.6, 29, dusk], ['king', 12.8, 8.4]],
  nodes: [['stump', 10, 41], ['stump', 18, 28.6], ['stump', 4, 20.6], ['stump', 22.4, 34.4], ['stump', 17.8, 11.4], ['herb', 16.2, 38.8], ['herb', 3.4, 29.4], ['herb', 22.4, 30.9], ['herb', 9.4, 15.6], ['herb', 12.6, 35.2], ['herb', 6.8, 22.6], ['rock', 10.5, 39.8], ['rock', 22.2, 20.4], ['rock', 16.6, 18.4], ['rock', 8, 8], ['rock', 22.8, 32.6], ['rock', 6.8, 38.2],
    ['mush', 17.4, 38.8], ['mush', 7.6, 30], ['mush', 6.5, 24], ['mush', 15.4, 15.4], ['mush', 10.9, 43], ['mush', 8.8, 35], ['mush', 19.2, 27.6], ['mush', 19.7, 24.4], ['mush', 6, 18.6], ['wild', 11, 40.6], ['wild', 17.4, 34.8], ['wild', 3.2, 32], ['wild', 19.6, 26.2], ['wild', 10.9, 5.4], ['wild', 16.6, 12]],
});
MAPS.forest.q = 1.40625;                                  // 地圖很長，寬高都留在 4096 以內

/* ---------- 微風草原：雞牛羊、野生果樹、季節野菜。小鴨在湖畔，蜂球和星屑小狐在花田 ---------- */
(() => {
  const F = [[13.4, 4], [21.8, 6], [26.8, 7.9], [17.4, 13.2], [6.8, 12.6], [21.2, 22]], say = t => () => UI.toast(t, 1);
  painted('meadow', {
    name: '微風草原', bg: '#5d8a45', start: { x: 1.7, y: 14.5 }, way: '風鈴鎮往東走', solid: F.map(([x, y]) => [x - .3, y - .25, .6, .35]), props: F.map(([x, y], i) => ['p_樹' + i % 3, x, y]),
    acts: [{ x: 13.6, y: 8, r: 1.3, hit: [13, 6.6, 1.3, 1.5], fn: say('北：花蜜花田　東北：競技場　東：漣漪湖畔') }, { x: 12.3, y: 16, r: 1.3, hit: [11.7, 14.5, 1.4, 1.7], fn: say('西：風鈴鎮　往上走：花蜜花田、競技場、漣漪湖畔') }],
    exits: [{ x: -1.3, y: 13.4, w: 2, h: 2.4, to: 'town' }, { x: 15.4, y: -1, w: 3, h: 1.8, to: 'flower' }, { x: 27, y: .6, w: 2.6, h: 2.3, to: 'arena' }, { x: 31.3, y: 7.3, w: 2, h: 3.2, to: 'lake' }], from: { port: { x: 7.4, y: 15, f: 0 }, town: { x: 1.7, y: 14.5, f: 2, r: 1 }, flower: { x: 16.4, y: 2, f: 0 }, arena: { x: 27.5, y: 3.7, f: 0 }, lake: { x: 30, y: 9, f: 2 } },
    /* 刻著鈴的石柱：第八章找到以後才看得到 */
    prep: M => live({ deco: () => [...(S.sc.p8b || doing('p8b') ? [['pillar', 'o_pillar', 13, 19.4, doing('p8b') ? { down: 1 } : {}]] : []), ...(doing('p16a') ? [['cart', 'o_wagon', 5.2, 15.7, { flip: 1 }]] : S.sc.p16a ? [['cart', 'o_wagon', 6, 17.5, { flip: 1 }]] : [])], folk: () => S.sc.p16a && !doing('p16a') ? [['cow', 8.7, 17.6, {}]] : [],
      props: () => AR_OFF() ? [['p_木柵欄0', 26.9, 3.6], ['p_木柵欄1', 27.9, 3.6], ['o_sign', 26.8, 4.8], ...(S.ar && S.ar.b ? [['p_木箱', 25.6, 5.1], ['o_stump', 28, 4.7]] : [])] : [],
      solid: () => [...(AR_OFF() ? [[26, 1, 3.6, 2.6], [26.5, 4.4, .6, .3]] : []), ...(S.sc.p8b ? [[12.4, 18.7, 1.2, .6]] : []), ...(S.sc.p16a && !doing('p16a') ? [[4.6, 16.8, 2.8, .6], [8.1, 17.2, 1.2, .4]] : [])],
      acts: () => [...(AR_OFF() ? [{ x: 26.9, y: 4.9, r: 1.6, hit: [26, 2, 3, 3], name: S.ar && S.ar.b ? '施工中' : '北邊的空地', ty: 5.2, fn: () => ARENA.lot() }] : []), ...(S.sc.p16a ? [{ x: 6.4, y: 17.5, r: 1.8, hit: [4.2, 14.9, 5.4, 2.8], name: '牛車', ty: 18.1, fn: () => ride('port') }] : []), ...(S.sc.p8b ? [{ x: 13, y: 19.4, r: 1.4, hit: [12.2, 17.1, 1.6, 2.5], fn: say('石柱上刻著一口鈴和一個箭頭：「往水邊走。鈴會在水裡。」') }] : [])] })(M),
    mobs: [['hen', 5.6, 6.2], ['hen', 8, 7.2], ['hen', 7, 11], ['hen', 11.4, 18], ['hen', 21.4, 10.4], ['sheep', 13.6, 5.6], ['sheep', 20.6, 12], ['sheep', 6, 18.2], ['sheep', 24.6, 21.6], ['cow', 27.6, 7.6], ['cow', 21.6, 9.8], ['cow', 16, 21.8], ['cow', 14.4, 2.6]],
    nodes: [...F.map(([x, y]) => ['ftree', x, y]), ['wild', 5.4, 5.7], ['wild', 11.4, 4], ['wild', 19.4, 4], ['wild', 28.2, 11.6], ['wild', 15.8, 15.6], ['wild', 13.6, 22.4], ['wild', 11.4, 20.8], ['wild', 19.2, 22.2], ['wild', 14.6, 17], ['herb', 11.8, 8.2], ['herb', 22.6, 12.8], ['stump', 21, 8.2], ['stump', 8.6, 11.8], ['rock', 23.6, 5.4]],
  });
})();

/* ---------- 暗影遺跡：左右房間、大廳、兩個側廳，最北邊的月亮廣場有暗影狼王 ---------- */
painted('ruins', {
  name: '暗影遺跡', hard: 16, bg: '#1d2338', start: { x: 13, y: 37.2 }, way: '風鈴鎮往北走，要先打敗低語森林的野豬王', props: [], acts: [], dark: .05,
  solid: [[7.35, 7, 1.2, .6], [17.45, 7, 1.2, .6], [6.45, 12.1, 1.35, .6], [18.3, 12.1, 1.25, .6]], glowC: 0x9fe0ff, glowOn: .55, glow: [[5.4, 8], [20.5, 7.8], [4.4, 12.3], [21.3, 12.5], [10.6, 15.6], [16.9, 17.1], [18, 31], [5.6, 33.6], [20.4, 34]],
  exits: [{ x: 9, y: 38.3, w: 8, h: 2, to: 'town' }], from: { town: { x: 13, y: 37.2, f: 1 } },
  mobs: [['lava', 7.4, 28.6], ['lava', 8.2, 26.2], ['snow', 5, 27.2], ['iron', 19, 27.4], ['snow', 21.8, 27.2], ['lava', 18, 28.6], ['snow', 10.6, 19.6], ['iron', 15, 19], ['lava', 13, 17.6], ['shade', 13, 8.8]],
  nodes: [['rock', 10.9, 35], ['rock', 15.2, 34.2], ['rock', 6.4, 29.5], ['rock', 19.2, 29.2], ['rock', 22.8, 20.4], ['rock', 4, 20.6], ['rock', 20, 8.2], ['mush', 15, 30.6]],
});

/* ---------- 漣漪湖畔：小鴨、史萊姆 ---------- */
painted('lake', {
  name: '漣漪湖畔', bg: '#2d5a34', start: { x: 1.7, y: 19.9 }, way: '風鈴鎮往東到微風草原，再往東走',
  props: [['p_睡蓮0', 7.6, 12.6, FLAT], ['p_睡蓮1', 18.6, 12.4, FLAT], ['p_睡蓮2', 19.6, 25.4, FLAT], ['p_睡蓮0', 9, 32.6, FLAT], ['p_棧橋', 14.6, 25.3, FLAT], ['p_踏石0', 12.7, 11.4, FLAT], ['p_踏石1', 15.6, 30.6, FLAT], ['p_踏石0', 11.6, 25.7, FLAT],
    ['p_樹大1', 4.3, 7.4], ['p_樹花0', 22.3, 6.6], ['p_樹大3', 5.4, 23.2], ['p_樹花1', 20.8, 34.2], ['p_樹花2', 15.7, 17.2], ['p_樹大2', 20.6, 17],
    ['p_香蒲', 11.2, 16.2], ['p_蘆叢', 5.6, 33.9], ['p_枯蘆0', 21.9, 14.1], ['p_枯蘆1', 17.4, 29.4], ['p_灌木花', 9.2, 6.6], ['p_灌木大', 3.7, 28.2], ['p_灌木蘆', 22.4, 28.6], ['p_蕨類大', 22, 20.3], ['p_蕨類大', 3.4, 11.4], ['p_小草花0', 10.4, 23.4], ['p_小草花1', 17.7, 7.2], ['p_小草苗', 18.8, 19.6], ['p_小草花1', 12.2, 34.6],
    ['p_苔岩0', 14.7, 38], ['p_倒木', 12, 37.7], ['p_苔岩2', 21.6, 22.6], ['p_苔岩1', 8, 21.8], ['p_木箱', 12.9, 23.1], ['p_提籃', 13.6, 23.4], ['p_長椅', 17.6, 18.4], ['p_箭牌', 3.5, 18.8], ['p_路牌', 14.5, 5.2], ['p_路牌', 13.6, 36.4]],
  prep: M => live({ deco: () => doing('p9b') ? [['bell', 'o_bellbody', 8.2, 15.8, { mirror: 1 }], ['cap', 'it_cap', 8.2, 16.4, { hide: 1 }]] : [] })(M),
  solid: [[10, 36.9, 6, 2.1]], acts: [sign(3.5, 18.8, '西：微風草原　北：花蜜花田'), sign(14.5, 5.2, '北：花蜜花田'), sign(13.6, 36.4, '南邊的路被倒木擋住了，過不去')],
  exits: [{ x: -1.3, y: 18.9, w: 2, h: 1.9, to: 'meadow' }, { x: 11, y: -1, w: 4, h: 1.8, to: 'flower' }], from: { meadow: { x: 1.7, y: 19.9, f: 2, r: 1 }, flower: { x: 13, y: 2, f: 0 } },
  mobs: [['duck', 7.4, 7.4], ['duck', 13.4, 8.4], ['duck', 22.6, 8.6], ['duck', 9.4, 19], ['duck', 5, 24.6], ['duck', 12.4, 27.4], ['duck', 21.4, 30.6], ['duck', 11, 35.2], ['slime', 17.4, 16.2], ['slime', 19.4, 6], ['slime', 8, 24.4], ['slime', 17.6, 32.8], ['slime', 19.8, 19.6]],
  nodes: [['wild', 5.9, 6.2], ['wild', 21, 7.6], ['wild', 7, 23.2], ['wild', 21.4, 31.8], ['wild', 8.6, 36], ['herb', 12.4, 9.8], ['herb', 2.9, 13.6], ['herb', 22.6, 24.2], ['herb', 15.6, 34.6], ['mush', 7, 35], ['mush', 6.6, 18.2], ['bush', 17.2, 5], ['bush', 9.6, 22.4], ['stump', 11.4, 21.6], ['rock', 18.8, 16.4], ['rock', 23.4, 26.6], ['rock', 5, 19]],
  tex: { herb: ['p_採草0', 'p_採草1'], rock: ['p_碎石0', 'p_碎石1'] },
});

/* ---------- 花蜜花田：蜂球，偶爾有星屑小狐 ---------- */
painted('flower', {
  name: '花蜜花田', bg: '#2d5a34', start: { x: 13, y: 36.8 }, way: '從微風草原往北走',
  props: [['p_花架', 13, 3.5], ['p_樹開0', 2.6, 13], ['p_樹開1', 23.4, 13], ['p_樹開2', 2.6, 20.9], ['p_樹開3', 23.4, 20.9], ['p_樹開3', 2.6, 28.9], ['p_樹開0', 23.4, 28.9],
    ['p_蜂箱0', 20.6, 12.7], ['p_蜂箱1', 19.1, 12.6], ['p_陶罐', 17.9, 12.6], ['p_蜜罐', 18.3, 12.8], ['p_貨堆', 5.4, 20.8], ['p_花推車', 7.6, 28.7], ['p_澆水壺', 9, 28.8], ['p_立石2', 5, 12.6], ['p_立石1', 21, 28.7], ['p_立石0', 10.3, 4.9],
    ['p_向日葵', 16.3, 20.8], ['p_向日葵', 17.3, 20.6], ['p_薰衣草', 10.6, 28.6], ['p_玫瑰叢', 10.4, 12.7], ['p_鳶尾', 16, 28.6], ['p_野花1', 11.1, 20.7], ['p_野花0', 15.2, 12.6], ['p_野花3', 9.8, 20.8], ['p_野花2', 16.8, 28.8],
    ['p_花柵0', 9.9, 36.1], ['p_花柵1', 16.2, 36.1], ['p_灌木開0', 7.8, 36.2], ['p_灌木開1', 18.3, 36.2], ['p_灌木開2', 4.4, 5.2], ['p_花牌0', 14.9, 36.2], ['p_花牌1', 15.5, 4.9]],
  solid: [[9, 35.7, 1.8, .3], [15.3, 35.7, 1.8, .3]],
  acts: [sign(14.9, 36.2, '南：微風草原　北：漣漪湖畔'), sign(15.5, 4.9, '北：漣漪湖畔'), { x: 19.8, y: 12.7, r: 1.5, hit: [18.4, 11.1, 3, 1.8], fn: () => { if (S.gone.hive === S.day) return UI.toast('今天的蜂蜜已經採過了，明天再來', 1); S.gone.hive = S.day; give('it_honey', 2); UI.got('it_honey', 2); SFX.pluck(); save(); } }],
  exits: [{ x: 11, y: 38.2, w: 4, h: 2, to: 'meadow' }, { x: 11.4, y: -1, w: 3.3, h: 1.8, to: 'lake' }], from: { meadow: { x: 13, y: 36.8, f: 1 }, lake: { x: 13, y: 4.4, f: 0 } },
  mobs: [['bee', 7.6, 12.2], ['bee', 16.6, 12], ['bee', 8, 20.2], ['bee', 19.6, 20.2], ['bee', 5, 28.2], ['bee', 18.8, 28.2], ['bee', 13, 10], ['bee', 13, 25], ['fox', 13, 17, foxDay]],
  nodes: [['wild', 7.4, 4.6], ['wild', 18, 4.6], ['wild', 3, 24.6], ['wild', 23.2, 24.6], ['herb', 8.8, 12.2], ['herb', 21.8, 12.2], ['herb', 7, 20.3], ['herb', 21.4, 20.3], ['herb', 13.8, 31.4], ['stump', 22.4, 35.8], ['mush', 3.4, 35.6], ['bush', 21, 4.7]],
  tex: { herb: ['p_香草0', 'p_香草1'] },
});

/* ---------- 燈籠菇洞：燈籠菇精 ---------- */
(() => {
  const M = caveMap(26, 35, [[15, 14, 8, 8], [4, 13, 8, 9], [12, 3, 10, 8], [3, 25, 9, 7], [15, 25, 8, 7], [2, 3, 8, 7]], [[10, 5, 2, 3], [23, 17, 3, 3], [12, 16, 3, 3], [17, 11, 3, 3], [6, 22, 3, 3], [12, 27, 3, 3]], [[17, 5, 3, 3], [6, 28, 3, 2]]);
  const caps = [[16, 14.9], [21.8, 15.2], [22, 21.2], [5, 14.4], [10.8, 15], [4.8, 21], [13, 4.6], [21, 4.4], [13.2, 9.8], [20.8, 9.8], [4, 26.2], [11, 26.4], [4.2, 31.2], [16, 26.4], [22, 26.2], [22, 31.2], [16.2, 31], [3, 4.4], [8.8, 4.2], [2.8, 9.2], [8.8, 9.4]];
  MAPS.cave = {
    name: '燈籠菇洞', ...M, floor: 'cave', bg: '#1d2036', start: { x: 24, y: 18.6 }, dungeon: 1, dark: .3, way: '低語森林的西側小路進去', glowC: 0x9fd8ff, glowOn: .75, glow: caps.map(([x, y]) => [x, y - .3]), after: c => wash(M, '#d5dcff')(c),
    /* 最深處的小路：第十章去找朵莉那天才打開 */
    prep: live({ props: () => S.sc.p10a ? [] : [['p_苔岩0', 11, 6.2], ['p_苔岩2', 11.2, 7.4], ['p_苔岩1', 10.9, 8.2]], solid: () => S.sc.p10a ? [] : [[10.5, 4.8, 1, 3.4]], gate: () => S.sc.p10a ? null : [11, 6.8, CAVE_ROCK], acts: () => S.sc.p10a ? [] : [{ x: 11, y: 7, r: 2, hit: [10.2, 4.8, 1.6, 3.8], fn: () => UI.toast(CAVE_ROCK) }], folk: () => S.sc.p10c ? [['mushking', 4.4, 5.4, { s: .42, lie: 1 }]] : [] }),
    caps, props: [['p_石頭', 20.4, 17], ['p_石頭2', 8, 17.4], ['p_石頭2', 18.4, 29.6], ['p_蕨類1', 15.8, 21.4], ['p_蕨類1', 11, 21.4]], acts: [],
    exits: [{ x: 25.3, y: 16.5, w: 2, h: 4, to: 'forest' }], from: { forest: { x: 24.2, y: 18.6, f: 2 } },
    mobs: [['shroom', 18, 16.6], ['shroom', 20.6, 19.8], ['shroom', 7, 15.6], ['shroom', 9.6, 19], ['shroom', 15, 7], ['shroom', 20.8, 7.6], ['shroom', 5, 27], ['shroom', 10, 30.4], ['shroom', 18, 27], ['shroom', 20.6, 30], ['mushking', 4.6, 6.2, () => S.sc.p10b && !did('mushking')]],
    nodes: [['mush', 16.4, 20.6], ['mush', 22, 17], ['mush', 5, 18], ['mush', 10.6, 13.9], ['mush', 14, 4.2], ['mush', 21, 6.4], ['mush', 15.6, 10], ['mush', 9.8, 26], ['mush', 5, 30.8], ['mush', 16.4, 29], ['mush', 21.8, 28.4], ['rock', 19, 14.8], ['rock', 4.8, 16], ['rock', 21.4, 10], ['rock', 19.4, 31]],
  };
})();

/* ---------- 霜白山道：銀狼、雪狼，一年四季都是雪 ---------- */
(() => {
  const w = 28, h = 35, rooms = [[2, 25, 11, 8], [15, 19, 10, 8], [3, 11, 11, 8], [12, 3, 12, 7]], ways = [[0, 28, 3, 3], [12, 25, 5, 5], [13, 16, 6, 4], [11, 8, 5, 4], [23, 5, 5, 3]], ice = [[19, 22, 4, 3], [5, 13, 4, 3]];
  const wall = (x, y) => !inRects(rooms, x, y) && !inRects(ways, x, y), g = mkGrid(w, h); fill(g, 'd', [0, 28, 17, 2], [15, 16, 2, 14], [12, 16, 5, 2], [12, 6, 2, 12], [12, 6, 16, 2]); fill(g, 'w', ...ice); const W = woods(w, h, wall, 91);
  MAPS.snowy = {
    name: '霜白山道', w, h, g, floor: 'snowy', bg: '#cfdbe6', sea: 3, start: { x: 1.8, y: 29.5 }, wall, back: W.back, dungeon: 1, solid: ice, hard: 14, way: '低語森林的東側小路進去',
    props: [...W.front, ['p_石頭', 5, 32], ['p_石頭2', 23.6, 20.4], ['p_石頭', 12.6, 12.4], ['p_石頭2', 14, 9.4], ['p_木柵欄0', 20.5, 4.4], ['p_木柵欄1', 21.5, 4.4], ['p_木柵欄2', 22.5, 4.4]], acts: [],
    /* 山頂驛站：跟著小夜才找得到 */
    prep: live({
      glow: () => xiHere() ? [[14, 5.2], [16.8, 5.2]] : [],
      props: () => S.sc.p11b ? [['b_post', 15.4, 5.5]] : [], solid: () => S.sc.p11b ? [[13.9, 3.6, 3, 1.5], [17.7, 4.7, .5, .4], [19.3, 5.2, .5, .4]] : [],
      deco: () => S.sc.p11b ? [['hook', S.sc.p14b ? 'o_bell' : 'o_hook', 18.7, 5.6]] : [],
      folk: () => !S.sc.p11c ? [] : S.sc.p14b ? [['dawn', 20.4, 6.2, { lie: 1 }], ...(nightUp() ? [['snow', 21.9, 6.5, { lie: 1, fl: 1 }]] : [])] : [['dawn', 20.4, 6.6, {}]],
      acts: () => !S.sc.p11b ? [] : [{ x: 15.4, y: 5.4, r: 1.6, hit: [13.6, 2.4, 3.6, 3.2], fn: postRest }, { x: 18.7, y: 5.4, r: 1.4, hit: [17.6, 3, 2.2, 2.6], fn: () => { if (S.sc.p14b) { SFX.windbell(); UI.toast('山鈴響了，聲音傳得很遠', 1); } else UI.toast('門口的掛勾是空的'); } }, ...(S.sc.p11c ? [{ x: 20.4, y: 6.4, r: 1.3, hit: [19.7, 5.2, 1.5, 1.5], fn: () => UI.toast(S.sc.p14b ? '小晨睡得很熟，尾巴輕輕動了一下' : '小晨看著路，沒有離開半步', 1) }] : [])],
    }),
    exits: [{ x: -1.3, y: 27.5, w: 2, h: 4, to: 'forest' }, { x: 27.3, y: 4.5, w: 2, h: 4, to: 'mine' }], from: { forest: { x: 1.8, y: 29.5, f: 2, r: 1 }, mine: { x: 26, y: 6.6, f: 2 } },
    mobs: [['wolf', 7, 27], ['ferret', 10.4, 30.6], ['ferret', 17, 21], ['deer', 21, 20.6], ['snow', 24, 26], ['snow', 12.2, 17], ['ferret', 6, 17.4], ['deer', 10.4, 17], ['snow', 15, 5, () => !S.sc.p11b], ['snow', 19.6, 8.4, () => !S.sc.p11b], ['dawn', 18.6, 7.4, () => S.sc.p11b && !did('dawn')]],
    nodes: [['wild', 4, 26.4], ['wild', 11.8, 31.6], ['wild', 16.4, 25.8], ['wild', 24, 23], ['wild', 4.2, 12], ['wild', 13.2, 4.4], ['stump', 3.4, 31.6], ['stump', 23.8, 19.9], ['rock', 9.4, 26], ['rock', 16, 19.9], ['rock', 12.8, 17.8], ['rock', 22.6, 9.2], ['herb', 23.4, 5.2], ['mush', 9.6, 11.9]],
  };
})();

/* ---------- 熔岩坑道：熔岩史萊姆、鐵甲野豬 ---------- */
(() => {
  const M = caveMap(28, 34, [[2, 23, 9, 8], [14, 22, 11, 9], [3, 12, 9, 8], [15, 11, 10, 8], [8, 3, 13, 6], [1, 3, 6, 7]], [[7, 5, 1, 3], [0, 25, 3, 3], [11, 25, 3, 3], [5, 20, 3, 3], [18, 19, 3, 3], [12, 14, 3, 3], [17, 9, 3, 2]], [[18, 25, 4, 3], [5, 15, 3, 2], [21, 13, 3, 3], [12, 5, 4, 2]]);
  MAPS.mine = {
    name: '熔岩坑道', ...M, floor: 'mine', bg: '#231417', start: { x: 1.8, y: 26.6 }, dungeon: 1, dark: .12, lava: 1, hard: 18, way: '穿過霜白山道，從山頂往東走', tile: lavaTile, glowC: 0xff9a4a, glowOn: .85, col: { w: '#f07a2c' }, glow: [[19, 26.4], [21, 26.4], [6.5, 16], [22.5, 14.5], [13, 6], [15, 6]], after(c) { if (FLOOR.mine) return; c.fillStyle = 'rgba(120,40,24,.2)'; for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) if (M.g[y][x] !== 'w') c.fillRect(x * GP, y * GP, GP, GP); },
    props: [['p_石頭', 4, 24.4], ['p_石頭2', 16, 30], ['p_石頭', 10.4, 13.4], ['p_石頭2', 17, 17.4], ['u_barrel', 9.8, 24.2], ['u_crate_orange', 23.8, 23.6]], acts: [],
    /* 師父的舊爐子：第十二章才走得進去 */
    prep: live({
      props: () => [['o_furnace', 3.2, 4.7], ...(S.sc.p12a || doing('p12a') ? [] : [['p_石頭', 7.5, 6.2], ['p_石頭2', 7.4, 7.2], ['p_石頭', 7.6, 8]])], gate: () => S.sc.p12a || doing('p12a') ? null : [7.6, 7, MINE_ROCK], solid: () => [[2.5, 3.9, 1.5, .7], ...(S.sc.p12a || doing('p12a') ? [] : [[7, 4.8, 1, 3.4]])],
      deco: () => S.sc.p12a && !S.sc.p12b || doing('p12b') ? [['body', 'o_bellbody', 5, 4.7]] : [],
      folk: () => S.sc.p12b ? [['ironking', 2.8, 7.4, { lie: 1 }], ['boar', 5, 7.6, { s: .36 }], ['boar', 4.6, 8.9, { s: .33, fl: 1 }], ['boar', 1.8, 9.1, { s: .36, lie: 1 }]] : [],
      acts: () => !S.sc.p12a && !doing('p12a') ? [{ x: 7.5, y: 7.2, r: 2, hit: [6.7, 4.8, 1.6, 3.8], fn: () => UI.toast(MINE_ROCK) }] : S.sc.p12b ? [{ x: 3.2, y: 5, r: 1.4, hit: [2.4, 2.8, 1.7, 2], fn: () => UI.toast('牆上刻著：「給杜恩。剩下的，你會。」', 1) }] : [],
    }),
    exits: [{ x: -1.3, y: 24.5, w: 2, h: 4, to: 'snowy' }], from: { snowy: { x: 1.8, y: 26.6, f: 2, r: 1 } },
    mobs: [['lava', 6, 25.4], ['beetle', 8.6, 29], ['iron', 16, 24], ['beetle', 23.4, 29.4], ['iron', 23, 23.6], ['lava', 4.4, 13.6], ['iron', 9.8, 17.6], ['beetle', 16.6, 13], ['iron', 19, 17], ['lava', 10, 7.6], ['beetle', 11, 5], ['lava', 19.4, 7.6], ['ironking', 4, 7, () => S.sc.p12a && !did('ironking')]],
    nodes: [['rock', 3, 29.6], ['rock', 9.8, 30], ['rock', 15, 22.9], ['rock', 24, 26], ['rock', 15.2, 29], ['rock', 3.6, 18.6], ['rock', 11, 12.8], ['rock', 15.8, 11.9], ['rock', 24, 17.8], ['rock', 9, 4], ['rock', 20, 3.9], ['rock', 9, 8]],
  };
})();

/* ---------- 魔物小屋（室內）：魔物在屋裡自由走動，最多 12 隻 ---------- */
/* 進門時各自站的位置，之後就到處走 */
const STALL = Array.from({ length: PETMAX }, (_, i) => [2.4 + (i % 3) * 3.1, 6 + Math.floor(i / 3) * 2.25]);
(() => {
  const w = 11, h = 16.2, H = Math.ceil(h), g = mkGrid(w, H, 'd'), wall = (x, y) => y < 3 || x < 1 || x > 9 || (y > 14 && (x < 4 || x > 6));
  const paint = c => {
    const P = GP, R = rng(5), b = ART['p_木板']; c.fillStyle = '#2b1c14'; c.fillRect(0, 0, w * P, H * P);
    for (let y = 3; y < H; y++) for (let x = 1; x < 10; x++) if (!wall(x, y)) FLOOR.barn ? c.drawImage(FLOOR.barn, (x - 1) * P, (y - 3) * P, P, P, x * P, y * P, P, P) : c.drawImage(b, 7, 4, 54, 58, x * P, y * P, P, P); c.fillStyle = `rgba(92,52,22,${FLOOR.barn ? .06 : .2})`; c.fillRect(P, 3 * P, 9 * P, 13 * P);
    /* 後牆：直條木板、橫樑、兩扇窗 */
    for (let i = 0; i < 27; i++) { const x = P + i * P / 3; c.fillStyle = ['#8a5a34', '#7d5030', '#946239'][i % 3]; c.fillRect(x, .5 * P, P / 3, 2.5 * P); c.fillStyle = 'rgba(40,20,8,.45)'; c.fillRect(x, .5 * P, 2.5, 2.5 * P); }
    const beam = (x, y, a, d) => { c.fillStyle = '#5a3820'; c.fillRect(x, y, a, d); c.fillStyle = 'rgba(255,214,150,.22)'; c.fillRect(x, y, a, 4); c.fillStyle = 'rgba(20,8,2,.4)'; c.fillRect(x, y + d - 4, a, 4); };
    beam(P, .4 * P, 9 * P, 20); beam(P, 2.82 * P, 9 * P, 16); [1, 3.95, 6.8, 9.75].forEach(x => beam(x * P, .4 * P, 17, 2.6 * P));
    [[2.05, 1], [7.7, 1]].forEach(([x, y]) => { beam(x * P, y * P, 1.3 * P, 1.2 * P); const q = c.createLinearGradient(0, y * P, 0, (y + 1.2) * P); q.addColorStop(0, '#bfe4f5'); q.addColorStop(1, '#fbeebc'); c.fillStyle = q; c.fillRect(x * P + 10, y * P + 10, 1.3 * P - 20, 1.2 * P - 20); c.fillStyle = '#5a3820'; c.fillRect((x + .62) * P, y * P + 8, 5, 1.2 * P - 16); c.fillRect(x * P + 8, (y + .57) * P, 1.3 * P - 16, 5); });
    [0, 1].forEach(i => { c.fillStyle = '#4a2d19'; c.fillRect(i ? 10 * P : P - 14, .4 * P, 14, 14.6 * P); }); c.fillStyle = 'rgba(30,14,4,.28)'; c.fillRect(P, 3.05 * P, 9 * P, 14);
  };
  MAPS.barn = {
    name: '魔物小屋', w, h: H, up: -34, g, bg: '#1f140e', indoor: 1, wall, paint, solid: [[1, 2.9, 1.8, .7], [3, 2.9, 1.3, .7], [4.7, 2.9, 2.6, .7], [7.9, 2.9, 2, .7]], start: { x: 5.5, y: 14.9 }, glow: [], back: [],
    props: [['u_barrel', 1.75, 3.75], ['o_board', 3.6, 3.72], ['o_box', 8.5, 3.72], ['u_crate_apple', 9.5, 3.8]],
    acts: [
      { x: 3.6, y: 3.9, r: 1.3, hit: [2.8, 2.2, 1.6, 1.7], name: '魔物圖鑑', ty: 4.25, snd: 'page', fn: () => UI.dex() },
      { x: 5.95, y: 4, r: 1.3, hit: [4.7, 2.4, 2.5, 1.7], name: '飼料槽', ty: 4.25, snd: 'chest', fn: () => UI.trough() },
      { x: 8.5, y: 3.9, r: 1.3, hit: [7.6, 2.4, 2.3, 1.6], name: '產物箱', ty: 4.25, snd: 'chest', fn: () => WORLD.takeAll() },
    ],
    exits: [{ x: 3.8, y: 15.3, w: 3.4, h: 2, to: 'farm' }], from: { farm: { x: 5.5, y: 14.9, f: 1 } },
  };
})();

/* 圖鑑和入口說明用：每張野外地圖有哪些魔物 */
const AREAS = ['meadow', 'lake', 'flower', 'forest', 'cave', 'snowy', 'mine', 'ruins'], livesIn = m => [...new Set(MAPS[m].mobs.map(q => q[0]).filter(k => !MOBS[k].tale))];
