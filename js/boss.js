/* 雪山和礦坑深處的頭目：地圖、入口、招式。數值在 data.js 的 MOBS（yeti、golem） */
"use strict";
/* 入口：岩壁上的洞口 */
[['o_den_ice', '#8fa6bd', '#c9dcec', '#1b2d4c', '#9fe0ff'], ['o_den_fire', '#5a4a48', '#83695f', '#2b0f0c', '#ff9a4a']].forEach(([k, a, b, d, g]) => def(k, 200, 170, 1.05, c => {
  const R = rng(k.length * 7 + 3), rock = (x, y, r, col) => { const n = 9, P = Array.from({ length: n }, (_, i) => { const q = i / n * 6.283 + R() * .3, l = r * (.86 + R() * .26); return [x + Math.cos(q) * l * 1.12, y + Math.sin(q) * l * .92]; }); sh(c, poly(P), col, { lw: 5, hi: [b, el(x - r * .3, y - r * .42, r * .5, r * .28, -.4)], sh: ['rgba(20,16,30,.28)', el(x + r * .2, y + r * .75, r * 1.1, r * .5)] }); };
  [[62, 44, 32], [104, 34, 36], [142, 48, 31], [36, 82, 31], [164, 86, 30], [84, 62, 26], [124, 62, 25]].forEach(([x, y, r]) => rock(x, y, r, a));
  sh(c, p => { p.moveTo(52, 166); p.lineTo(56, 118); p.lineTo(72, 84); p.lineTo(96, 74); p.lineTo(122, 80); p.lineTo(140, 112); p.lineTo(146, 166); p.closePath(); }, d, { lw: 6 }); c.globalAlpha = .3; sh(c, el(99, 150, 34, 18), g, { lw: 0 }); sh(c, el(99, 156, 20, 10), g, { lw: 0 }); c.globalAlpha = 1;
  [[28, 126, 29], [172, 128, 28], [20, 152, 19], [48, 154, 15], [154, 155, 16], [182, 154, 17]].forEach(([x, y, r]) => rock(x, y, r, a));
}));
const DEN = (k, x, y, to, t) => ({ x, y: y + .5, r: 1.5, hit: [x - 1.4, y - 2.4, 2.8, 2.8], fn: () => { if (!did('shade')) return UI.toast('裡面有很強的氣息。先打敗暗影遺跡的暗影狼王，再來挑戰', 1); if (S.gone[k] === S.day) UI.toast(`${MOBS[k].name}今天不在，明天會再回來`, 1); else UI.toast(t, 1); WORLD.go(to); } });
{
  const M = caveMap(16, 19, [[2, 3, 12, 11]], [[6, 13, 4, 6]]);
  MAPS.icehall = { name: '冰冠洞窟', ...M, floor: 'snowy', sea: 3, bg: '#22344f', start: { x: 8, y: 16.6 }, dungeon: 1, dark: .1, hard: 24, way: '霜白山道西北邊的雪地，走進山壁上的洞口', glowC: 0x9fe0ff, glowOn: .9, glow: [[3.4, 5], [12.6, 5], [3.4, 11.4], [12.6, 11.4]], after: wash(M, '#cfe2ff'),
    props: [['p_石頭', 3, 13.4], ['p_石頭2', 13.2, 13.3]], acts: [], exits: [{ x: 5, y: 18.1, w: 6, h: 2, to: 'snowy' }], from: { snowy: { x: 8, y: 16.6, f: 1 } }, mobs: [['yeti', 8, 6.4]], nodes: [['rock', 2.9, 4.6], ['rock', 13.1, 4.6], ['rock', 12.9, 12]] };
  const F = caveMap(16, 19, [[2, 3, 12, 11]], [[6, 13, 4, 6]], [[2, 3, 2, 2], [12, 3, 2, 2]]);
  MAPS.corehall = { name: '熔核爐心', ...F, floor: 'mine', bg: '#231417', start: { x: 8, y: 16.6 }, dungeon: 1, dark: .12, lava: 1, hard: 28, way: '熔岩坑道最北邊，走進岩壁上的洞口', tile: lavaTile, glowC: 0xff9a4a, glowOn: .9, glow: [[3, 4], [13, 4], [8, 4]], col: { w: '#f07a2c' },
    props: [['p_石頭2', 3, 13.4], ['p_石頭', 13.1, 13.3]], acts: [], exits: [{ x: 5, y: 18.1, w: 6, h: 2, to: 'mine' }], from: { mine: { x: 8, y: 16.6, f: 1 } }, mobs: [['golem', 8, 6.8]], nodes: [['rock', 2.9, 6.4], ['rock', 13.1, 6.4], ['rock', 3, 11.6]] };
  const s = MAPS.snowy, m = MAPS.mine; s.props.push(['o_den_ice', 11, 12.5]); s.solid = [...s.solid, [10, 11, 2, 1.2]]; s.acts.push(DEN('yeti', 11, 12.3, 'icehall', '洞裡傳來很重的呼吸聲……')); s.from.icehall = { x: 11, y: 13.3, f: 0 }; s.nodes = s.nodes.map(q => q[0] === 'mush' ? ['mush', 4, 17.6] : q); s.props = s.props.filter(q => !(q[1] === 12.6 && q[2] === 12.4));
  m.props.push(['o_den_fire', 17.8, 4.5]); m.solid = [...m.solid, [16.8, 3, 2, 1.2]]; m.acts.push(DEN('golem', 17.8, 4.3, 'corehall', '地面在震動，前面好熱……')); m.from.corehall = { x: 17.8, y: 5.4, f: 0 };
}
AREAS.splice(AREAS.indexOf('ruins') + 1, 0, 'icehall', 'corehall');
const BOSS = {
  /* 掉專屬武器：兩把都沒有的時候一定掉一把，之後三成機會掉另一把 */
  gear(W, l) { const no = l.filter(g => !S.own.includes(g)); if (!no.length || (no.length < l.length && Math.random() > .3)) return; const g = no[Math.floor(Math.random() * no.length)]; S.own.push(g); W.time.delayedCall(900, () => { SFX.win(); UI.got(g, 1); UI.toast(`得到專屬武器「${GEAR[g].name}」！打開背包就能換上`, 1); }); },
  /* 熔核武器的第三下 */
  hit(W, m, G) {
    const p = W.p, mace = G.look === 'mace', x = mace ? p.x : m.x, y = mace ? p.y : m.y, r = (mace ? 2.3 : 1.7) * T; SFX.boom(); W.cameras.main.shake(110, .005); W.ring(x, y, r, 0xff8a3a);
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; W.part('fx_fire', x + Math.cos(a) * r * .5, y - 8 + Math.sin(a) * r * .32, Math.cos(a) * 60, -110, .4, .28); }
    W.aoe(x, y, r, (q, a, b) => W.hurtMob(q, power() * .7, a, b, mace ? 320 : 160, 0, { el: 'fire', stun: mace ? 1.3 : 0 }));
  },
  /* 霜冠法杖的冰彈炸開 */
  frost(W, m, d) { W.ring(m.x, m.y, 1.5 * T, 0x9fe0ff); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; W.part('fx_ice', m.x, m.y - 20, Math.cos(a) * 130, Math.sin(a) * 90 - 30, .3, .2); } W.aoe(m.x, m.y, 1.5 * T, (q, a, b) => { if (q !== m) W.hurtMob(q, d * .6, a, b, 90, 1.6, { el: 'ice' }); }); },
  /* 選招式。w(種類, 預告秒數, 內容) */
  plan(W, m, d, w, low) {
    const p = W.p, t = m.turn = (m.turn || 0) + 1, near = n => Array.from({ length: n }, (_, i) => i ? { x: p.x + rnd(-2.6, 2.6) * T, y: p.y + rnd(-2, 2) * T } : { x: p.x, y: p.y });
    if (m.D.ai === 'yeti') {
      if (m.n > 1) w('line', .4, { len: 5.4 * T, w: 44, v: 660, dur: .5 });
      else if (t % 4 === 0) w('multi', 1, { at: near(low ? 8 : 5), r: .95 * T, fx: 'fx_ice', c: 0x9fe0ff, chill: 1 });
      else if (t % 4 === 2) { m.n = low ? 3 : 2; w('line', .75, { len: 5.4 * T, w: 44, v: 620, dur: .52 }); }
      else w('circle', .9, { x: m.x + clamp(p.x - m.x, -80, 80), y: m.y + clamp(p.y - m.y, -56, 56), r: 1.9 * T, slam: 1, after: { n: low ? 14 : 9, fx: 'fx_ice' } });
    } else {
      if (t % 4 === 0) w('ring', .95, { n: low ? 16 : 11, fx: 'fx_fire', twice: low });
      else if (t % 4 === 2) w('multi', 1.05, { at: near(low ? 8 : 5), r: 1 * T, fx: 'fx_fire', c: 0xff8a5c });
      else if (d < 2.4 * T) w('circle', 1, { x: m.x, y: m.y, r: 2.5 * T, slam: 1 });
      else w('quake', .95, { len: 7 * T, w: 46 });
    }
  },
  warn(W, g, m, f) { const q = m.q; if (q.k === 'multi') q.at.forEach(o => g.fillStyle(0xe5533f, .22).fillEllipse(o.x, o.y, q.r * 2, q.r * 1.4).fillStyle(0xe5533f, .38).fillEllipse(o.x, o.y, q.r * 2 * f, q.r * 1.4 * f)); else if (q.k === 'quake') { g.fillStyle(0xe5533f, .22); W.strip(g, m.x, m.y, q.a, q.len, q.w, 1); g.fillStyle(0xe5533f, .38); W.strip(g, m.x, m.y, q.a, q.len, q.w, f); } },
  act(W, m) {
    const q = m.q, D = m.D, p = W.p, later = (t, f) => W.time.delayedCall(t, () => { if (WORLD === W && !W.leaving && !W.cine) f(); }), alive = () => W.mobs.includes(m) && m.st !== 'die';
    if (q.k === 'multi') q.at.forEach((o, i) => { const s = W.add.image(o.x - 60, o.y - 300, q.fx).setScale(.6).setRotation(1.3).setDepth(70001); W.tweens.add({ targets: s, x: o.x, y: o.y - 14, duration: 200, delay: i * 70, onComplete: () => { s.destroy(); if (WORLD !== W || W.leaving) return; SFX.boom(); W.ring(o.x, o.y, q.r, q.c); if (alive() && Math.hypot(p.x - o.x, (p.y - o.y) * 1.35) < q.r + 6) { W.hurt(D.dmg, o.x, o.y); if (q.chill) p.chill = 2.5; } } }); });
    else if (q.k === 'quake') { SFX.boom(); W.cameras.main.shake(260, .009); const cx = Math.cos(q.a), cy = Math.sin(q.a), n = 8; let hit = 0; for (let i = 1; i <= n; i++) later(i * 55, () => { const x = m.x + cx * q.len * i / n, y = m.y + cy * q.len * i / n; W.ring(x, y, .7 * T, 0xff8a5c); for (let j = 0; j < 2; j++) W.part('fx_fire', x + rnd(-20, 20), y - 10, rnd(-30, 30), -120, .4, .3); if (!hit && alive() && Math.hypot(p.x - x, p.y - y) < q.w + 16) { hit = 1; W.hurt(D.dmg * 1.1, x, y); } }); }
    if (q.after) for (let i = 0; i < q.after.n; i++) { const a = i / q.after.n * 6.283; W.shoot(q.after.fx, q.x, q.y - 24, q.x + Math.cos(a) * 99, q.y - 24 + Math.sin(a) * 99, D.dmg * .6, { foe: 1, v: 230, life: 2 }); }
    if (q.twice) later(420, () => { if (!alive()) return; SFX.magic(); for (let i = 0; i < q.n; i++) { const a = (i + .5) / q.n * 6.283; W.shoot(q.fx, m.x, m.y - 30, m.x + Math.cos(a) * 99, m.y - 30 + Math.sin(a) * 99, D.dmg * .6, { foe: 1, v: 200, life: 2.4 }); } });
  },
};
