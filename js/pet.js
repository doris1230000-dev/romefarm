/* 夥伴的招式：帶去冒險時會自己放。好感 3 學會、6 變強、9 練到極意。
   t 種類：burst 打一圈、combo 對一隻連打、shots 朝幾隻射出去、rain 從天上落下
   m 每一下的倍率、n 幾下、r 半徑（格）、el 屬性、slow／stun 秒數、kb 擊退、fx 圖案、c 顏色、x 極意多出來的效果：heal 補血、guard 減傷、stun 麻痺、boom 最後再炸一圈 */
"use strict";
const PMOVE = {
  hen: { n: '連環啄', t: 'combo', hit: 5, m: .55, kb: 20, c: 0xfff0b0, x: 'boom', d: '對一隻魔物連啄好幾下' }, duck: { n: '水花彈', t: 'burst', m: 1.7, r: 1.9, el: 'ice', slow: 2.4, kb: 140, c: 0x7cc4ea, x: 'heal', d: '噴出一大圈水花，打傷又變慢' },
  sheep: { n: '毛球衝撞', t: 'burst', m: 1.8, r: 1.6, kb: 320, c: 0xffffff, x: 'guard', d: '縮成毛球撞開周圍的魔物' }, bee: { n: '毒針雨', t: 'rain', fx: 'fx_sting', hit: 4, m: 1, stun: .8, c: 0xffd23f, x: 'stun', d: '毒針從天上落下，打中會麻痺' },
  cow: { n: '鈴聲震盪', t: 'burst', m: 1.6, r: 2.3, kb: 220, stun: .6, c: 0xffe89a, x: 'heal', d: '搖響大鈴鐺，震傷一大圈' }, shroom: { n: '螢光爆發', t: 'burst', m: 1.7, r: 2.1, stun: 1.2, c: 0xb8f06a, x: 'stun', d: '孢子一起炸開，還會讓魔物睡著' },
  fox: { n: '流星雨', t: 'rain', fx: 'fx_glow', hit: 5, m: 1.15, c: 0xd9b8ff, x: 'boom', d: '叫來一陣小流星' }, slime: { n: '水晶泡泡', t: 'burst', m: 1.8, r: 1.8, el: 'ice', slow: 2.6, c: 0x8fe0ff, x: 'guard', d: '把魔物包進冰涼的泡泡裡' },
  wolf: { n: '霜牙連擊', t: 'combo', hit: 4, m: .85, el: 'ice', slow: 1.4, dash: 1, c: 0xcfeaff, x: 'boom', d: '在魔物身邊來回撲咬' }, boar: { n: '獠牙突進', t: 'burst', m: 2.1, r: 1.6, kb: 380, stun: .7, c: 0xd9a066, x: 'stun', d: '用獠牙把魔物頂飛' },
  lava: { n: '熔岩噴發', t: 'shots', fx: 'fx_fire', hit: 3, m: 1.35, el: 'fire', c: 0xff8a5c, x: 'boom', d: '朝魔物噴出火球' }, snow: { n: '暴風雪', t: 'rain', fx: 'fx_ice', hit: 5, m: 1.1, el: 'ice', slow: 2, c: 0xd8f0ff, x: 'stun', d: '冰塊跟著風雪砸下來' },
  iron: { n: '鐵甲踐踏', t: 'burst', m: 2.1, r: 2, stun: 1, kb: 120, c: 0xc9d2dc, x: 'guard', d: '重重踏下去，震暈周圍的魔物' }, deer: { n: '森林鈴聲', t: 'burst', m: 1.3, r: 2.4, c: 0xa8f0a0, heal: 1, x: 'guard', d: '鈴聲打傷魔物，也幫你補 HP' },
  otter: { n: '泡泡連發', t: 'shots', fx: 'fx_bub', hit: 4, m: 1, el: 'ice', slow: 2, c: 0xbfeaff, x: 'heal', d: '吐出一串泡泡，打中會變慢' }, gull: { n: '限時專送', t: 'combo', hit: 4, m: .9, dash: 1, c: 0xffffff, x: 'boom', d: '來回俯衝，一下比一下快' }, turtle: { n: '龜殼旋風', t: 'burst', m: 1.7, r: 1.9, kb: 260, c: 0xc8a4f0, guard: 1, x: 'stun', d: '縮進殼裡轉圈，你也會少受 40% 的傷害 4 秒' },
  beetle: { n: '硬殼守護', t: 'burst', m: 1.5, r: 1.7, kb: 200, c: 0xd08a5a, guard: 1, x: 'stun', d: '張開硬殼撞擊，你也會少受 40% 的傷害 4 秒' }, ferret: { n: '冰晶連射', t: 'shots', fx: 'fx_ice', hit: 4, m: .95, el: 'ice', slow: 1.6, c: 0xbfe8ff, x: 'stun', d: '連續射出冰晶' },
};
const PETM = (() => {
  const AT = [3, 6, 9], xt = K => K.x === 'stun' && !K.stun ? '還會讓魔物停住' : XT[K.x], XT = { heal: '還會幫你補 HP', guard: '還會讓你少受 40% 的傷害 4 秒', stun: '麻痺的時間加倍', boom: '最後再炸開一圈' }, rank = p => AT.filter(n => p.f >= n).length, name = (k, r) => PMOVE[k].n + ['', '', '・強', '・極'][r], cdOf = r => [0, 9, 7.5, 6][r];
  /* 好感變多：學到新的東西就說一聲 */
  function up(p, n) { const a = rank(p); p.f = Math.min(10, p.f + n); const r = rank(p); if (r > a && PMOVE[p.k]) UI.toast(r === 1 ? `${p.n}學會了「${name(p.k, 1)}」！` : `${p.n}的招式變成「${name(p.k, r)}」了！`, 1); ALB.check(); }
  const base = p => (3 + MOBS[p.k].dmg * .45 + p.f + lv('fight') * .4) * (1 + p.f * .04) * ARENA.bonus();
  /* 一起打倒 8 隻魔物，那天好感 +1 */
  function kill() { const p = S.pets[S.go]; if (!p || p.job !== 'go') return; if (!p.kc || p.kc.d !== S.day) p.kc = { d: S.day, n: 0 }; if (++p.kc.n === 8 && p.f < 10) { up(p, 1); UI.toast(`和${p.n}並肩作戰，好感提高了（${p.f}）`, 1); } }
  const aid = (W, o, k, r) => { const p = W.p; if (k === 'heal' && S.hp > 0 && S.hp < S.mhp) { const n = Math.round(5 + o.p.f * 1.5 + S.mhp * .05 * r); S.hp = Math.min(S.mhp, S.hp + n); W.num(p.x, p.y - 100, '+' + n, '#a8f0a0'); W.heal(); UI.hud(); } if (k === 'guard') { W.aidT = 4; W.ring(p.x, p.y, 1.1 * T, 0xffe89a); } };
  function cast(W, o, m) {
    const K = PMOVE[o.p.k], r = rank(o.p); if (!K || !r) return; o.mv = cdOf(r); const x = r > 2 ? K.x : '', dm = base(o.p) * [0, 1, 1.35, 1.7][r] * K.m, R = (K.r || 1.5) * (r > 1 ? 1.2 : 1) * T, n = (K.hit || 1) + (K.hit ? r - 1 : 0), st = (K.stun || (x === 'stun' ? .7 : 0)) * (x === 'stun' ? 2 : 1), live = q => W.mobs.includes(q) && q.st !== 'die', hit = (q, a, b, d, multi) => W.hurtMob(q, d, a, b, K.kb || 60, K.slow || 0, { pet: 1, el: K.el, stun: st, multi }), later = (t, f) => W.time.delayedCall(t, () => { if (WORLD === W && !W.leaving) f(); });
    const near = (q, l) => W.mobs.filter(e => e.st !== 'die' && (e === q || e.seen || e.st !== 'idle') && Math.hypot(e.x - q.x, e.y - q.y) < l * T).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y)), blast = (X, Y, rad, d) => { W.ring(X, Y, rad, K.c); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; W.part(K.el === 'ice' ? 'fx_ice' : K.el === 'fire' ? 'fx_fire' : 'fx_puff', X, Y - 20, Math.cos(a) * rad * 1.7, Math.sin(a) * rad * 1.1, .42, K.el ? .22 : .16, K.el ? 0 : K.c); } W.aoe(X, Y, rad, (q, a, b) => hit(q, a, b, d)); };
    o.a = .5; o.fl = m.x < o.x; W.num(o.x, o.y - o.spr.displayHeight * .8 - 62, name(o.p.k, r), '#ffe9a8'); let end = 300, X = m.x, Y = m.y;
    if (K.t === 'burst') { SFX.magic(); W.ring(o.x, o.y, .8 * T, K.c); later(200, () => { SFX.boom(); W.cameras.main.shake(110, .004); blast(live(m) ? m.x : X, live(m) ? m.y : Y, R, dm); }); }
    else if (K.t === 'combo') { end = n * 120 + 160; for (let i = 0; i < n; i++) later(80 + i * 120, () => { if (!live(m)) return; X = m.x; Y = m.y; o.a = .16; const s = i % 2 ? 1 : -1; if (K.dash) { const x = m.x + s * (m.D.r + 26); if (!W.bad(x, m.y)) { W.part('fx_puff', o.x, o.y - 20, 0, 0, .25, .2, K.c); o.x = x; o.y = m.y; o.fl = s > 0; } } SFX.swing(); W.arc(m.x, m.y - m.D.r * .7, s > 0 ? Math.PI : 0, 1.1, K.c); hit(m, 0, 0, dm, 1); }); }
    else if (K.t === 'shots') { const L = near(m, 4); end = n * 130 + 300; for (let i = 0; i < n; i++) later(80 + i * 130, () => { const q = [L[i % L.length], m].find(live); if (!q) return; o.a = .2; SFX.magic(); W.shoot(K.fx, o.x, o.y - 34, q.x, q.y - q.D.r * .6, dm, { slow: K.slow || 0, s: .34, hit: { pet: 1, stun: st } }); }); }
    else { const L = near(m, 3); end = n * 140 + 320; SFX.magic(); for (let i = 0; i < n; i++) later(80 + i * 140, () => { const q = [L[i % L.length], m].find(live), a = q ? q.x : X + rnd(-60, 60), b = q ? q.y : Y + rnd(-40, 40), s = W.add.image(a - 70, b - 270, K.fx).setScale(K.fx === 'fx_glow' ? .3 : .5).setRotation(1.3).setDepth(70001); if (K.fx === 'fx_glow') s.setTint(K.c); W.tweens.add({ targets: s, x: a, y: b - 16, duration: 180, onComplete: () => { s.destroy(); if (WORLD !== W || W.leaving) return; W.ring(a, b, .8 * T, K.c); if (q && live(q)) hit(q, 0, 0, dm, 1); } }); }); }
    if (K.heal) aid(W, o, 'heal', r); if (K.guard) aid(W, o, 'guard', r); if (x === 'boom') later(end, () => { SFX.boom(); blast(live(m) ? m.x : X, live(m) ? m.y : Y, 1.7 * T, dm * (K.hit ? 1.3 : .6)); }); else if (x && !K[x]) aid(W, o, x, r);
  }
  function text(p) {
    const K = PMOVE[p.k], r = rank(p), nx = AT[r]; if (!K) return ''; const el = K.el ? `${ELEM[K.el]}屬性。` : ''; if (!r) return `招式：好感 ${nx} 學會「${K.n}」`;
    return `招式「${name(p.k, r)}」：${el}${K.d}${r > 2 ? '，' + xt(K) : ''}${nx ? `。好感 ${nx} ${r === 1 ? '會更痛、放得更快' : '練到極意，' + xt(K)}` : ''}`;
  }
  return { cast, up, kill, rank, name, text, AT };
})();
