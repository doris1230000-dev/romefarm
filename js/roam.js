/* 藏寶圖、野外小事件、流星雨、拿材料換東西 */
"use strict";
I('it_tmap', c => {
  sh(c, poly([[12, 20], [34, 14], [60, 21], [85, 14], [82, 48], [86, 78], [62, 84], [36, 78], [11, 85], [15, 52]]), '#f0d9a0', { sh: ['#d9b777', poly([[60, 10], [92, 6], [92, 92], [60, 90]])] });
  c.setLineDash([7, 6]); ln(c, [[24, 68], [34, 52], [50, 58], [60, 42]], '#8a5a2c', 5); c.setLineDash([]); ln(c, [[58, 26], [74, 42]], '#c4402e', 8); ln(c, [[74, 26], [58, 42]], '#c4402e', 8);
});
def('o_dig', 96, 60, .7, c => { sh(c, el(48, 36, 38, 17), '#a9794a', { lw: 5, sh: ['#8a5e36', el(56, 44, 34, 12)] }); [[22, 30, 6], [70, 28, 5], [50, 22, 5]].forEach(([x, y, r]) => sh(c, el(x, y, r, r * .7), '#c99a66', { lw: 3 })); ln(c, [[37, 28], [59, 44]], '#e9d9b8', 6); ln(c, [[59, 28], [37, 44]], '#e9d9b8', 6); });

/* ---------- 野外共用：找一個走得到、附近沒有別的東西的地方 ---------- */
const spotIn = (W, near, a, b) => {
  const free = (x, y) => ![[0, 0], [36, 0], [-36, 0], [0, 36], [0, -36]].some(([e, f]) => W.bad(x + e, y + f)), M = W.M, L = W.mobs.filter(m => !m.D.boss && !m.D.tale && !W.bad(m.hx, m.hy)); if (!L.length) return null;
  for (let i = 0; i < 160; i++) {
    const m = pickOne(L), q = Math.random() * 6.283, r = rnd(.8, 3.6) * T, x = m.hx + Math.cos(q) * r, y = m.hy + Math.sin(q) * r, d = Math.hypot(x - near.x, y - near.y) / T; if (d < a || d > b || !free(x, y)) continue;
    if (W.mobs.some(o => Math.hypot(o.hx - x, o.hy - y) < (o.D.boss ? 7 : .9) * T) || M.acts.some(o => Math.hypot(o.x * T - x, o.y * T - y) < 2.4 * T) || M.exits.some(e => Math.hypot((e.x + e.w / 2) * T - x, (e.y + e.h / 2) * T - y) < 4 * T) || W.nodes.some(o => Math.hypot(o.x - x, o.y - y) < 1.2 * T) || W.npcs.some(o => Math.hypot(o.x - x, o.y - y) < 2 * T)) continue;
    const p = W.route(near.x, near.y, x, y), e = p[p.length - 1]; if (!e || Math.hypot(e.x - x, e.y - y) > 24) continue; return { x: +(x / T).toFixed(1), y: +(y / T).toFixed(1) };
  }
  return null;
};
const addAct = (W, a) => { W.M = { ...W.M, acts: [...W.M.acts, a] }; return a; }, cutAct = (W, a) => { W.M = { ...W.M, acts: W.M.acts.filter(q => q !== a) }; };

/* ---------- 藏寶圖：S.tq = { m 地圖, x, y, d 撿到的日子 } ----------
   DIGS 是事先挑好的地點，都確定走得到（故事還沒打開的地方不放） */
const DIGS = {
  meadow: [[6, 18], [13, 12], [21, 4.5], [20.5, 13], [27.5, 10], [7, 5.5], [17.5, 20.5]],
  lake: [[16, 27.5], [21, 13.5], [11, 12.5], [6, 33.5], [5, 15.5], [5, 27.5], [15, 21.5]],
  flower: [[3.5, 5.5], [4, 28], [4, 11.5], [11, 4], [17, 13.5], [4, 18], [10, 20.5]],
  forest: [[8, 28], [3.5, 34], [16, 20.5], [18.5, 33.5], [22, 22.5], [20, 9], [5, 22.5]],
  cave: [[18.5, 32], [20, 20], [11, 26.5], [9, 20.5], [14, 13]],
  snowy: [[21, 28], [7.5, 5.5], [20, 13.5], [10, 24.5], [8, 30.5], [15.5, 18], [16, 32]],
  mine: [[22, 9.5], [21.5, 20.5], [8, 32], [22.5, 32], [10.5, 26.5], [17, 16.5], [10, 16.5]],
  ruins: [[15.5, 21.5], [10, 18], [10.5, 27.5], [17, 27.5], [11, 33.5], [20, 13], [5.5, 11.5]],
  deepwood: [[15.5, 11], [17, 18], [20.5, 30.5], [23, 24], [9, 26], [12, 32], [16.5, 37]],
  under: [[17.5, 18.5], [17.5, 33], [14, 25.5], [16, 11.5], [23.5, 35], [9, 35], [23, 26.5]],
  port: [[13.5, 4.5], [10, 11], [21, 18], [5.5, 18.5], [11.5, 26.5], [16.5, 22], [16, 12]],
  hill: [[10, 12.5], [15, 24], [12.5, 34], [15.5, 15], [17.5, 30], [10.5, 19.5]],
};
const TMAP = (() => {
  const open1 = m => ({ deepwood: () => did('king'), ruins: () => did('king'), under: () => did('shade'), port: () => S.sc.p16b, hill: () => S.sc.h0 }[m] || (() => 1))() && (!(MAPS[m].hard > 0) || power() >= MAPS[m].hard * .75);
  const make = () => { const L = Object.keys(DIGS).filter(m => open1(m) && m !== (S.tq || {}).l); const m = pickOne(L.length ? L : ['forest']), [x, y] = pickOne(DIGS[m]); return S.tq = { m, x, y, d: S.day }; };
  /* 一天最多撿到一張，手上有圖的時候不會再掉 */
  function find(W, x, y, p) { if (has('it_tmap') || S.tqd === S.day || !S.sc.m1 || S.day < 4 || Math.random() > (did('dig') ? p : p * 2)) return; S.tqd = S.day; make(); W.drop('it_tmap', x, y, 1); setTimeout(() => UI.toast('撿到一張藏寶圖！打開背包看看', 1), 900); }
  const q = () => { if (!has('it_tmap')) return null; const t = S.tq; return t && DIGS[t.m] ? t : make(); };
  function pic(t) {
    const R = 3.6, n = 420, c = canvas(n, n), x = c.getContext('2d'), P = PAINTED[t.m], z = P.img.width / P.w; x.fillStyle = '#e9cf95'; x.fillRect(0, 0, n, n);
    x.drawImage(P.img, (t.x - R) * z, (t.y - R) * z, 2 * R * z, 2 * R * z, 0, 0, n, n); x.globalCompositeOperation = 'saturation'; x.globalAlpha = .62; x.fillStyle = '#808080'; x.fillRect(0, 0, n, n); x.globalAlpha = 1; x.globalCompositeOperation = 'multiply'; x.fillStyle = '#f3dba6'; x.fillRect(0, 0, n, n); x.globalCompositeOperation = 'source-over';
    const g = x.createRadialGradient(n / 2, n / 2, n * .32, n / 2, n / 2, n * .72); g.addColorStop(0, 'rgba(240,217,160,0)'); g.addColorStop(1, 'rgba(236,208,146,1)'); x.fillStyle = g; x.fillRect(0, 0, n, n);
    x.lineCap = 'round'; for (const [col, w] of [['#fff3d0', 24], ['#c4402e', 13]]) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(n / 2 - 24, n / 2 - 24); x.lineTo(n / 2 + 24, n / 2 + 24); x.moveTo(n / 2 + 24, n / 2 - 24); x.lineTo(n / 2 - 24, n / 2 + 24); x.stroke(); } return c.toDataURL('image/jpeg', .86);
  }
  function open() {
    const t = q(), { show, head, btn } = UI._x; if (!t) return;
    const go = () => { const old = S.day - t.d; show(head('藏寶圖') + `<img class="tmap" src="${pic(t)}" alt="畫著某個地方的地圖"><p>紅色叉叉的地方埋著東西。${old > 0 ? `看久了，覺得很像是<b>${MAPS[t.m].name}</b>。` : '這裡是哪裡呢？'}</p><p class="mut">${old > 0 ? '走到附近，地上會閃閃發光。' : '認出來就走過去，附近的地上會閃閃發光。認不出來的話，明天再看一次就會想起來。'}</p><div class="row">${btn('收起來', 'close', 'g')}</div>`); };
    if (PAINTED[t.m].img) go(); else { UI.toast('正在攤開地圖'); loadMap(t.m).then(go); }
  }
  const LOOT = () => { const s = Math.min(3, 1 + Math.floor(power() / 14)); return pickOne([{ coin: 500 * s, it_bless: 1 }, { coin: 350 * s, it_crystal: 2 }, { coin: 350 * s, it_truffle: 2 }, { coin: 300 * s, it_rune: 1 }, { coin: 300 * s, it_goldegg: 2, it_red: 3 }, { coin: 300 * s, it_bellbit: 1, it_amber: 1 }]); };
  function spawn(W) {
    W.dig = null; const t = q(); if (!t || t.m !== W.mapId) return; let x = t.x * T, y = t.y * T; if (W.bad(x, y)) { const n = W.kidSpot({ x, y }, 2.4); if (!n) return; x = n.x; y = n.y; }
    const o = W.put('o_dig', x, y + 10).setDepth(-640).setAlpha(0), a = addAct(W, { x: x / T, y: y / T, top: 1, r: 1.1, hit: [x / T - .8, y / T - .8, 1.6, 1.5], fn: () => {
      if (o.alpha < .3) return; cutAct(W, a); W.dig = null; take('it_tmap'); S.tq = { l: t.m }; count('dig'); W.pose(.5); SFX.hoe ? SFX.hoe() : SFX.pop(); const g = LOOT();
      for (let i = 0; i < 9; i++) W.part('fx_puff', x + rnd(-26, 26), y - 6, rnd(-60, 60), rnd(-120, -40), .6, .35);
      W.time.delayedCall(420, () => { o.destroy(); const b = W.put('o_chest2', x, y + 6); SFX.chest(); SFX.win(); W.ring(x, y, 70, 0xffd84a); for (const k in g) W.drop(k, x, y + 8, g[k]); UI.toast(`挖到寶藏了！得到${giftText(g)}`, 1); W.tweens.add({ targets: b, alpha: 0, delay: 5000, duration: 900, onComplete: () => b.destroy() }); save(); UI.quest(); });
    } }); W.dig = { o, x, y, said: 0 };
  }
  function tick(W) {
    const g = W.dig; if (!g) return; const d = Math.hypot(W.p.x - g.x, W.p.y - g.y) / T; g.o.setAlpha(clamp((4.6 - d) / 1.6, 0, 1)); if (d < 7 && Math.random() < .6) W.part('fx_glow', g.x + rnd(-30, 30), g.y - rnd(0, 40), 0, -30, .8, .16); if (d < 3 && !g.said) { g.said = 1; SFX.ting(); UI.toast('就是這裡！點一下地上的叉叉', 1); }
  }
  return { find, open, spawn, tick, q, make, pic, open1, LOOT };
})();

/* ---------- 野外小事件：一天最多一件，S.ro = { d 日子, t 種類, m 地圖, x, y, s 0 還沒 1 進行中 2 結束, … } ---------- */
const ROAM = (() => {
  const RUN = ['g_1', 'g_2', 'g_5'], NM = { g_1: '旅行的青年', g_2: '趕路的客人', g_5: '背著大包的旅人' };
  const HI = { cub: '附近好像有小魔物在哭……', hurt: '好像有人坐在路邊', fan: '有個旅人在東張西望', raid: '有人在喊救命！魔物把他圍住了' };
  const started = () => !!TODAY.goals(), land = W => AREAS.includes(W.mapId) && W.M.dungeon && !W.M.maze && !/hall$/.test(W.mapId);
  const mats = () => Object.keys(ITEMS).filter(k => ITEMS[k].cat === '素材' && has(k) >= 2 && ITEMS[k].sell >= 6 && ITEMS[k].sell < 200 && !/ore$|wood$/.test(k));
  function make(W) {
    const R = rng(S.day * 83 + 29); R(); R(); const no = { d: S.day, s: 2 }; if (R() > .8) return no;
    const kinds = [...new Set(W.mobs.filter(m => !m.D.boss && !m.D.tale && MOBS[m.k].pet).map(m => m.k))], foe = kinds.filter(k => !MOBS[k].calm), L = [...(kinds.length ? ['cub', 'cub'] : []), 'hurt', 'fan', ...(foe.length && TODAY.strong(W.mapId) ? ['raid', 'raid'] : [])].filter(t => t !== S.rol), t = L[Math.floor(R() * L.length)], a = spotIn(W, W.p, 7, 22); if (!a) return null;
    const w = { d: S.day, t, m: W.mapId, x: a.x, y: a.y, s: 0, g: RUN[Math.floor(R() * RUN.length)] };
    if (t === 'cub') { w.k = kinds[Math.floor(R() * kinds.length)]; const b = spotIn(W, { x: a.x * T, y: a.y * T }, 9, 20); if (!b) return null; w.x2 = b.x; w.y2 = b.y; }
    if (t === 'raid') w.k = foe[Math.floor(R() * foe.length)];
    if (t === 'fan') { const l = mats(); w.k = l.length ? l[Math.floor(R() * l.length)] : pickOne(W.mobs.filter(m => !m.D.boss).flatMap(m => m.D.drop.map(q => q[0])).filter(k => ITEMS[k] && ITEMS[k].sell < 200).concat('it_herb')); w.c = Math.round(ITEMS[w.k].sell * 2.5); }
    return w;
  }
  const mine = W => { const w = S.ro; return w && w.d === S.day && w.m === W.mapId && w.s < 2 ? w : null; };
  function man(W, w, x, y) { const sh1 = W.add.image(x, y - 3, 'shade_').setDepth(-500).setScale(.9), sp = W.add.sprite(x, y, w.g, 0).setOrigin(.5, .955).setScale(HV.npc).setDepth(y); return { x, y, spr: sp, sh: sh1, mk: mark(W, x, y) }; }
  const mark = (W, x, y) => W.add.text(x, y - 122, '！', { resolution: 2, fontFamily: FONT, fontStyle: 'bold', fontSize: '34px', color: '#ffd84a', stroke: '#4a2f1d', strokeThickness: 7 }).setOrigin(.5).setDepth(79001);
  function beast(W, k, x, y, z, fl) { const D = MOBS[k], P = PACK.sheets['m_' + k]; return { D, z, x, y, fr: 0, sh: W.add.image(x, y, 'shade_').setDepth(-500).setScale(D.r / 30 * z), spr: W.add.sprite(x, y, 'm_' + k, 0).setOrigin(.5, P[4] || .96).setScale(D.s * z).setFlipX(!!fl).setDepth(y) }; }
  const gone = (W, ...l) => l.forEach(o => { if (!o) return; if (o.mk) o.mk.destroy(); W.tweens.add({ targets: [o.spr, o.sh], alpha: 0, delay: 900, duration: 900, onComplete: () => { o.spr.destroy(); o.sh.destroy(); } }); });
  function end(W, w, t) { w.s = 2; S.rol = w.t; count('help'); W.star2 = null; save(); UI.quest(); if (t) UI.toast(t, 1); }
  function spawn(W) {
    W.ro = W.star2 = null; if (W.cine || W.sv || !S) return; TMAP.spawn(W); if (!land(W) || !started()) return;
    if (!S.ro || S.ro.d !== S.day) { const w = make(W); if (!w) return; S.ro = w; } const w = mine(W); if (!w) return;
    const x = w.x * T, y = w.y * T, r = W.ro = { w, hi: 0 }; W.star2 = [w.x, w.y];
    if (w.t === 'cub') {
      const X = w.x2 * T, Y = w.y2 * T; r.big = beast(W, w.k, X, Y, 1.05, X > x); const at = w.s ? { x: W.p.x - 40, y: W.p.y + 8 } : { x, y }; r.cub = beast(W, w.k, at.x, at.y, .58); if (w.s) W.star2 = [w.x2, w.y2]; else { r.cub.mk = mark(W, x, y + 34); r.act = addAct(W, { x: w.x, y: w.y, top: 1, r: 1.3, hit: [w.x - .8, w.y - 1.2, 1.6, 1.6], fn: () => cub(W) }); }
      return;
    }
    r.man = man(W, w, x, y); r.act = addAct(W, { x: w.x, y: w.y, top: 1, r: 1.4, hit: [w.x - .7, w.y - 1.8, 1.4, 2.1], fn: () => ({ hurt, fan, raid })[w.t](W) });
    if (w.t === 'raid') { r.foes = [0, 1, 2].map(i => { const a = i * 2.09 + .5; let q = { x: x + Math.cos(a) * 1.7 * T, y: y + Math.sin(a) * 1.4 * T }; if (W.bad(q.x, q.y)) q = W.kidSpot({ x, y }, 2) || { x, y: y + 40 }; const m = W.mkMob(w.k, q.x, q.y, { hp: 1.4, dmg: 1, s: 1.1, coin: 2, exp: 1.5, pre: '搗蛋的', set: { raid: 1 } }); m.add = 1; W.mobs.push(m); return m; }); }
  }
  const say = (w, t, c) => UI.say(NM[w.g], w.g, t, c), bye = { t: '先離開', fn: () => UI.close(1) };
  function cub(W) {
    const r = W.ro, w = r.w, n = MOBS[w.k].name, o = r.cub; if (w.s) return;
    UI.say(`迷路的小${n}`, 'mob_' + w.k, '牠縮成一小團，一邊發抖一邊看著你。家人好像在別的地方。', [{ t: '帶牠去找家人', main: 1, wide: 1, fn: () => { UI.close(1); w.s = 1; cutAct(W, r.act); o.mk.destroy(); o.mk = null; W.star2 = [w.x2, w.y2]; SFX.love(); for (let i = 0; i < 4; i++) W.part('fx_heart', o.x + rnd(-20, 20), o.y - rnd(20, 50), 0, -60, .8, .4); UI.toast('小魔物跟著你了！家人在小地圖的星星那裡', 1); save(); UI.quest(); } }, bye]);
  }
  function home(W) {
    const r = W.ro, w = r.w, D = MOBS[w.k], X = r.big.x, Y = r.big.y, g = { [D.out || 'it_herb']: 2 }, rare = [].concat(D.rare || [])[0]; if (rare && Math.random() < .5) g[rare] = 1; g.it_snack = 1; end(W, w); SFX.win(); for (let i = 0; i < 8; i++) W.part('fx_heart', X + rnd(-40, 40), Y - rnd(20, 70), 0, -60, 1, .45);
    r.cub.x = X + (r.cub.x < X ? -46 : 46); r.cub.y = Y + 6; r.cub.spr.setPosition(r.cub.x, r.cub.y).setFlipX(r.cub.x > X); r.cub.sh.setPosition(r.cub.x, r.cub.y); for (const k in g) W.drop(k, X, Y + 20, g[k]); exp('tame', 8); UI.toast(`小${D.name}找到家人了！牠們留下${giftText(g)}給你`, 1); gone(W, r.cub, r.big); W.ro = null;
  }
  function hurt(W) {
    const r = W.ro, w = r.w, food = Object.keys(S.inv).filter(k => has(k) && isDish(k) && ITEMS[k].hp).sort((a, b) => ITEMS[a].price - ITEMS[b].price)[0], pay = (k, txt) => () => {
      const c = Math.round((120 + power() * 6) / 10) * 10, g = Math.random() < .35 ? { it_homemap: 1 } : Math.random() < .5 ? { it_ore: 4 } : { it_honey: 2 }; take(k); give('coin', c); for (const q in g) give(q, g[q]); SFX.love(); cutAct(W, r.act); gone(W, r.man); end(W, w, `收到 ${c} 元和${giftText(g)}`); W.ro = null; say(w, txt, [{ t: '路上小心', main: 1, fn: () => UI.close(1) }]);
    };
    say(w, '哎呀……剛才跑太快，扭到腳了。肚子也好餓。你身上有什麼可以分我嗎？', [{ t: `給紅色藥水（有 ${has('it_red')}）`, wide: 1, main: 1, off: !has('it_red'), fn: pay('it_red', '呼，好多了！這是一點心意，請收下。你救了我一整天。') }, { t: food ? `給${ITEMS[food].name}（有 ${has(food)}）` : '給料理（沒有帶）', wide: 1, off: !food, fn: food && pay(food, '好好吃！吃完覺得腳都不痛了。你在哪裡開店？我一定去！') }, { t: `給草藥（有 ${has('it_herb')}）`, wide: 1, off: !has('it_herb'), fn: pay('it_herb', '敷一敷就不腫了。謝謝你！這個給你，別跟我客氣。') }, bye]);
  }
  function fan(W) {
    const r = W.ro, w = r.w, n = Math.min(5, has(w.k)), it = ITEMS[w.k];
    say(w, `我在收集${it.name}！平常 ${it.sell} 元，我出 ${w.c} 元，最多收五個。${n ? '' : '你沒有嗎？今天我都在這裡。'}`, [{ t: n ? `賣 ${n} 個（${w.c * n} 元）` : `還沒有${it.name}`, wide: 1, main: 1, off: !n, fn: () => { take(w.k, n); give('coin', w.c * n); SFX.register(); cutAct(W, r.act); gone(W, r.man); end(W, w, `收到 ${w.c * n} 元`); W.ro = null; say(w, '太棒了！每一個都不一樣。我要回去慢慢看！', [{ t: '再見', main: 1, fn: () => UI.close(1) }]); } }, bye]);
  }
  function raid(W) {
    const r = W.ro, w = r.w; if (r.foes.some(m => W.mobs.includes(m) && m.st !== 'die')) return say(w, '快、快幫幫我！牠們想搶我的包包！', [{ t: '交給我', main: 1, fn: () => UI.close(1) }]);
    const c = Math.round((240 + power() * 12) / 10) * 10, g = pickOne([{ it_bless: 1 }, { it_crystal: 1 }, { it_truffle: 1 }, { it_red: 2, it_blue: 2 }]); give('coin', c); for (const q in g) give(q, g[q]); SFX.win(); cutAct(W, r.act); gone(W, r.man); end(W, w, `收到 ${c} 元和${giftText(g)}`); W.ro = null; say(w, '得救了！包包裡是要帶回家的禮物，一個都沒少。這些請你收下！', [{ t: '平安就好', main: 1, fn: () => UI.close(1) }]);
  }
  /* 每一格畫面：小魔物跟著走 */
  function up(W, dt) {
    stars(W, dt); const r = W.ro; if (!r) return; const w = r.w; for (const o of [r.cub, r.big, r.man]) if (o && o.mk) o.mk.setAlpha(.75 + Math.sin(performance.now() / 220) * .25);
    if (w.t !== 'cub' || !w.s) return; const o = r.cub, p = W.p, dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy); if (d > 7 * T) { o.x = p.x - 30; o.y = p.y + 6; } const mv = d > 74; if (mv) { const v = Math.min(260, 90 + d); W.shift(o, dx / d * v * dt, dy / d * v * dt); if (Math.abs(dx) > 4) o.fl = dx < 0; o.fr += dt * 9; }
    o.spr.setPosition(o.x, o.y + 4).setDepth(o.y).setFrame(mv ? Math.floor(o.fr) % 4 : 0).setFlipX(!!o.fl); o.sh.setPosition(o.x, o.y); if (Math.hypot(p.x - r.big.x, p.y - r.big.y) < 2.3 * T) home(W);
  }
  function tick(W) {
    TMAP.tick(W); night(W); const r = W.ro; if (!r) return; const w = r.w, [x, y] = W.star2 || [w.x, w.y], d = Math.hypot(W.p.x / T - x, W.p.y / T - y); if (!r.hi && !w.s && (r.n = (r.n || 0) + 1) > 8 && !UI.busy()) { r.hi = 1; UI.toast(HI[w.t], 1); }
    if (d < 10 && Math.random() < .35) W.part('fx_glow', x * T + rnd(-30, 30), y * T - rnd(0, 60), 0, -26, .7, .15); if (w.t === 'raid' && !r.ok && !r.foes.some(m => W.mobs.includes(m) && m.st !== 'die')) { r.ok = 1; UI.toast('趕跑魔物了！跟旅人說說話', 1); SFX.ok(); }
  }

  /* ---------- 流星雨：晴朗的晚上偶爾會有，18:30 開始，走過去就能撿到星星的碎片。S.mt = { d, n 撿了幾顆 } ---------- */
  const meteor = (d = S.day) => { const R = rng(d * 71 + 5); R(); R(); return R() < .2 && !festOf(d); }, sky = W => !W.M.indoor && !W.M.dark && !W.M.room && W.mapId !== 'arena', showers = () => started() && meteor() && S.wx === 'sun' && S.min >= 1110;
  function night(W) {
    if (!showers() || !sky(W) || UI.busy()) { return; } if (!S.mt || S.mt.d !== S.day) { S.mt = { d: S.day, n: 0 }; UI.toast('下流星雨了！去撿掉在地上的星星', 1); SFX.ting(); save(); }
    if (S.mt.n >= 15 || (W.st = W.st || []).length > 5 || Math.random() > .16) return; const p = W.p, v = W.cameras.main.worldView; for (let i = 0; i < 14; i++) { const x = rnd(v.x + 50, v.right - 50), y = rnd(v.y + 160, v.bottom - 170); if (W.bad(x, y) || W.bad(x + 30, y) || W.bad(x - 30, y) || Math.hypot(x - p.x, y - p.y) < 1.6 * T) continue; const rt = W.route(p.x, p.y, x, y, 0, 900), e = rt[rt.length - 1]; if (!e || Math.hypot(e.x - x, e.y - y) > 24) continue; fall(W, x, y); break; }
  }
  function fall(W, x, y) { const o = W.add.image(x + 190, y - 420, 'fx_glow').setScale(.5).setBlendMode('ADD').setDepth(90001).setTint(0xfff0b0), s = { x, y, o, t: 16, on: 0, w: 0 }; W.st.push(s); W.tweens.add({ targets: o, x, y: y - 8, duration: 620, onUpdate: () => { if ((s.w = s.w ^ 1) && o.active) { const q = W.part('fx_glow', o.x, o.y, 0, 0, .4, .22, 0xbfe4ff); if (q && q.setDepth) q.setDepth(90001); } }, onComplete: () => { s.on = 1; o.setScale(.75); SFX.ting(); W.ring(x, y, 40, 0xffe89a); } }); }
  function stars(W, dt) {
    if (!W.st || !W.st.length) return; W.st = W.st.filter(s => { if (!s.o.active) return false; s.t -= dt; if (s.t <= 0) { s.o.destroy(); return false; } if (!s.on) return true; s.o.setAlpha(Math.min(1, s.t / 2) * (.75 + Math.sin(performance.now() / 160 + s.x) * .25)); if (Math.hypot(W.p.x - s.x, W.p.y - s.y) > 1 * T) return true;
      const r = Math.random(), g = r < .5 ? ['coin', rint(25, 60)] : r < .72 ? ['it_dew', 1] : r < .9 ? ['it_starfur', 1] : r < .97 ? ['it_crystal', 1] : ['it_rune', 1]; S.mt.n++; count('mstar'); W.drop(g[0], s.x, s.y, g[1]); W.ring(s.x, s.y, 34, 0xffe89a); s.o.destroy(); if (S.mt.n === 15) UI.toast('流星雨慢慢停了。今晚撿了 15 顆星星', 1); return false; });
  }
  function todo(add) {
    const w = S.ro; if (w && w.d === S.day && w.s < 2) add(w.t === 'cub' ? 'mob_' + w.k : 'it_snack', { cub: w.s ? `帶小${MOBS[w.k].name}去找家人（${MAPS[w.m].name}）` : `${MAPS[w.m].name}有隻迷路的小魔物`, hurt: `${MAPS[w.m].name}有個受傷的旅人`, fan: `${MAPS[w.m].name}有人高價收${w.t === 'fan' ? ITEMS[w.k].name : ''}`, raid: `${MAPS[w.m].name}有旅人被魔物圍住` }[w.t]);
    if (TMAP.q()) add('it_tmap', S.day > S.tq.d ? `藏寶圖畫的好像是${MAPS[S.tq.m].name}` : '背包裡有一張藏寶圖，打開看看是哪裡'); if (started() && meteor() && S.wx === 'sun' && !(S.mt && S.mt.d === S.day && S.mt.n >= 15)) add('it_starfur', S.min < 1110 ? '今晚 18:30 會有流星雨' : '正在下流星雨，去外面撿星星');
  }
  return { spawn, up, tick, todo, make, meteor, fall, home, end };
})();

/* ---------- 拿材料換東西：比較少用到的材料，找對的人就有用 ---------- */
const SWAP = {
  popo: [['it_scallop', 4, { it_homemap: 1, coin: 60 }], ['it_pearl', 1, { it_bless: 1, coin: 60 }], ['it_gullf', 3, { it_win: 2 }]],
  ceres: [['it_kelp', 3, { it_red: 3 }], ['it_coral', 2, { it_grd: 2 }], ['it_seastar', 3, { it_blue: 4 }]],
  barton: [['it_wildberry', 3, { it_snack: 2 }], ['it_root', 1, { it_mfeed: 3 }], ['it_moss', 3, { it_hay: 10 }], ['it_bristle', 6, { it_milk: 2 }]],
  dolly: [['it_fluff', 1, { it_doll: 2 }], ['it_fur', 4, { it_doll: 1 }], ['it_feather', 2, { it_doll: 1, coin: 60 }]],
  vera: [['it_goldegg', 2, { it_bless: 1 }], ['it_starfur', 2, { it_crystal: 1 }], ['it_icedust', 5, { it_blue: 3 }], ['it_spore', 5, { it_red: 3 }]],
  ewan: [['it_fluff', 2, { x_arm: 1 }, { it_wood: 10 }], ['it_fluff', 4, { x_sofa: 1 }, { it_wood: 20 }], ['it_fluff', 7, { x_bed: 1 }, { it_wood: 30 }]],
};
const SWAP_T = { popo: ['拿海邊的東西換', '海邊的東西！客人最喜歡了！來來來，我跟你換！'], ceres: ['拿海邊的東西換藥', '這些都可以做成藥。給我的話，我做好就還你喔。'], barton: ['拿材料換飼料', '牧場用得到。拿來，我換給你。'], dolly: ['拿絨毛換布偶', '……軟軟的。可以塞進布偶裡面。'], vera: ['拿材料換東西', '放在你那裡會睡著。放在我這裡，會醒過來。'], ewan: ['用絨毛訂做家具', '有這麼好的絨毛，我可以做出最舒服的椅子。'] };
const swapUI = (v, keep) => {
  const { show, head, li, btn, sm } = UI._x, nm = g => Object.keys(g).map(k => (FURN[k] ? FURN[k].n : itemName(k)) + ' ×' + g[k]).join('、'), all = r => ({ [r[0]]: r[1], ...(r[3] || {}) });
  show(head(SWAP_T[v][0]) + `<p>${SWAP_T[v][1]}</p><div class="list">${SWAP[v].map((r, i) => li(FURN[Object.keys(r[2])[0]] ? 'u_' + Object.keys(r[2])[0] : Object.keys(r[2])[0], '', nm(r[2]), sm('要 ' + Object.keys(all(r)).map(k => `${ITEMS[k].name} ×${all(r)[k]}（有 ${has(k)}）`).join('、')), btn('換', `swap:${v}:${i}`, 'g', !Object.keys(all(r)).every(k => has(k) >= all(r)[k])))).join('')}</div>${v === 'ewan' ? '<p class="mut">做好的家具會送到家裡的倉庫，在家裡按「佈置」擺出來。</p>' : ''}<div class="row">${btn('下次再換', 'swapx:' + v)}</div>`, { keep });
};
const swapDo = (v, i) => { const r = SWAP[v][+i], n = { [r[0]]: r[1], ...(r[3] || {}) }; if (!Object.keys(n).every(k => has(k) >= n[k])) return SFX.no(); for (const k in n) take(k, n[k]); for (const k in r[2]) if (FURN[k]) S.furn[k] = (S.furn[k] || 0) + r[2][k]; else { give(k, r[2][k]); UI.got(k, r[2][k]); } if (v === 'ewan') UI.toast(`${FURN[Object.keys(r[2])[0]].n}送到家裡的倉庫了`, 1); count('swap'); SFX.win(); save(); swapUI(v, 1); };
/* 背包裡看得到每樣材料可以拿來做什麼 */
const usesOf = k => {
  const it = ITEMS[k]; if (!it || !/素材|作物|水果/.test(it.cat)) return ''; const L = [], who = Object.keys(SWAP).filter(v => SWAP[v].some(r => r[0] === k)); who.forEach(v => { const r = SWAP[v].find(q => q[0] === k), g = Object.keys(r[2])[0]; L.push(`找${VIL[v].name}換${FURN[g] ? '家具' : itemName(g)}`); });
  const g = Object.keys(GEAR).filter(q => (GEAR[q].need || {})[k] && !S.own.includes(q)); if (g.length) L.push(`打造${GEAR[g[0]].name}${g.length > 1 ? '等裝備' : ''}`); if (SCRAP.some(q => q[0] === k)) L.push('找杜恩拆成礦石'); if (ALT.rich[k]) L.push(`煮飯時代替${ITEMS[ALT.rich[k]].name}，多做 2 份`); else if (ALT.sub[k]) L.push(`沒有${ITEMS[ALT.sub[k]].name}時可以代替`);
  const d = RECIPES.filter(r => !r.brew && ((r.need || {})[k] || (r.opt || []).includes(k))); if (d.length) L.push('加進料理'); if (RECIPES.some(r => r.brew && r.need[k])) L.push('調藥水'); return L.slice(0, 3).join('、');
};
ACH.adv[1].push(['X 的下面', '挖到 1 次寶藏', () => S.stat.dig, 1, { coin: 300 }], ['尋寶獵人', '挖到 15 次寶藏', () => S.stat.dig, 15, { coin: 4000, it_bless: 3 }], ['路過的好心人', '幫忙野外的人和魔物 10 次', () => S.stat.help, 10, { coin: 1500, it_bless: 1 }], ['摘星星的人', '撿到 40 顆流星碎片', () => S.stat.mstar, 40, { coin: 2500, it_bless: 2 }]);
