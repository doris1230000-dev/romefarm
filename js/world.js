/* 遊戲世界：移動、種田、戰鬥、餐廳營業（Phaser 場景） */
"use strict";
let WORLD = null, GAME = null;
const FONT = '"Huninn","PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif';
class World extends Phaser.Scene {
  constructor() { super('world'); }
  init(d) { this.mapId = d.map || 'farm'; this.fromMap = d.from; }
  create() {
    WORLD = this; const M = this.M = MAPS[this.mapId];
    for (const k in ART) if (k !== 'pics' && !this.textures.exists(k)) this.textures.addCanvas(k, ART[k]);
    if (!this.textures.exists('o_rock_plain')) this.textures.addCanvas('o_rock_plain', ART.o_rock);
    const gk = 'ground_' + this.mapId;
    if (!this.textures.exists(gk)) { const c = document.createElement('canvas'); c.width = M.w * GP; c.height = M.h * GP; M.paint(c.getContext('2d')); this.textures.addCanvas(gk, c); }
    this.add.image(0, 0, gk).setOrigin(0).setScale(T / GP).setDepth(-1000);
    this.cameras.main.setBackgroundColor(M.bg);
    this.solids = M.solid.map(r => r.map(v => v * T)); this.mobs = []; this.nodes = []; this.shots = []; this.picks = []; this.fx = []; this.plots = {}; this.hold = []; this.sv = null; this.busy = false; this.stop = 0; this.gate = null;
    M.props.forEach(([k, x, y, z]) => { const o = this.put(k, x * T, y * T); if (z) o.setDepth(z > 0 ? y * T + z * T : z); if (k === 'b_house' || k === 'b_shop') (this.wins = this.wins || []).push(o); });
    // 夜晚窗光
    this.glow = []; if (this.mapId === 'farm') [[3.78, 4.6], [6.22, 4.6], [11.6, 4.3], [14.4, 4.3], [8, 5.7]].forEach(([x, y]) => this.glow.push(this.add.image(x * T, y * T, 'fx_glow').setScale(1.5).setBlendMode('ADD').setDepth(90001)));
    // 名牌
    M.acts.forEach(a => { a.tag = this.add.text(a.x * T, (a.y + (a.ny || .75)) * T, a.name, { fontFamily: FONT, fontSize: '20px', color: '#5a3318', backgroundColor: '#fff6e0', padding: { x: 9, y: 4 } }).setOrigin(.5).setDepth(80000).setResolution(3).setScale(.85); });
    this.mark = this.add.graphics().setDepth(-500); this.arc = this.add.graphics().setDepth(70000); this.bars = this.add.graphics().setDepth(80001);
    this.night = this.add.rectangle(0, 0, 10, 10, 0x17204d, 1).setDepth(90000).setAlpha(0);
    // 主角
    const s = (M.from && M.from[this.fromMap]) || M.start;
    this.p = { x: s.x * T, y: s.y * T, r: 15, fx: 0, fy: this.mapId === 'farm' ? 1 : -1, dir: this.mapId === 'farm' ? 'down' : 'up', left: 1, walk: 0, inv: 0, dodge: 0, dcd: 0, atk: null, acd: 0, ch: 0, kx: 0, ky: 0 };
    this.p.spr = this.put('hero_down', this.p.x, this.p.y); this.wpn = this.add.image(0, 0, S.w).setOrigin(.5, .92).setVisible(false);
    if (this.mapId === 'farm') this.syncPlots();
    if (this.mapId === 'forest') { M.mobs.forEach(m => this.addMob(...m)); this.addMob('boss_toast', 8, 6.4); M.nodes.forEach(([k, x, y]) => { const o = { k, x: x * T, y: y * T, hp: 3, spr: this.put(k, x * T, y * T), box: [x * T - 26, y * T - 26, 52, 30] }; this.nodes.push(o); this.solids.push(o.box); }); }
    this.resize(); this.cam(1); this.cameras.main.fadeIn(260, 40, 26, 14);
    UI.mode(this.mapId); UI.hud(); UI.hot(); UI.quest(); UI.boss(0);
  }
  put(k, x, y) { const d = DEFS[k] || DEFS.o_rock, o = this.add.image(x, y, k).setOrigin(.5, .95).setScale(d.s / d.res).setDepth(y); o.base = d.s / d.res; if (k === 'o_rock_plain') o.setTint(0xb9d0b4); return o; }

  /* ---------- 鏡頭 ---------- */
  resize() { const c = this.cameras.main, w = this.scale.width, h = this.scale.height, dpr = GAME.dpr || 1; c.setSize(w, h); const cw = w / dpr, ch = h / dpr; let px = clamp(Math.sqrt(cw * ch / 74), 38, 92); if (this.mapId === 'shop') px = Math.max(Math.min(cw / 9, 92), Math.min(ch / 11.5, cw / 9)); c.setZoom(px * dpr / T); }
  cam(snap) {
    const c = this.cameras.main, vw = c.width / c.zoom, vh = c.height / c.zoom, W = this.M.w * T, H = this.M.h * T, p = this.p;
    const tx = W <= vw ? W / 2 : clamp(p.x + p.fx * 24, vw / 2, W - vw / 2), ty = H <= vh ? H / 2 : clamp(p.y - 24 + p.fy * 24, vh / 2, H - vh / 2);
    if (snap) { this.cx = tx; this.cy = ty; } else { this.cx += (tx - this.cx) * .12; this.cy += (ty - this.cy) * .12; } c.centerOn(this.cx, this.cy);
    this.night.setPosition(this.cx, this.cy).setSize(vw + 80, vh + 80);
  }

  /* ---------- 碰撞移動 ---------- */
  hitSolid(x, y, r) {
    const M = this.M; if (x < r || y < r || x > M.w * T - r || (y > M.h * T - r && this.mapId !== 'forest')) return true;
    if (M.cell) for (const [a, b] of [[-r, -r * .6], [r, -r * .6], [-r, r * .4], [r, r * .4]]) if (M.cell(Math.floor((x + a) / T), Math.floor((y + b) / T))) return true;
    for (const s of this.solids) if (x + r > s[0] && x - r < s[0] + s[2] && y + r * .4 > s[1] && y - r * .6 < s[1] + s[3]) return true;
    return !!(this.gate && y > 12.9 * T - r && y < 14 * T);
  }
  move(e, dx, dy) { let ok = true; const r = e.r > 26 ? 26 : e.r; if (dx) { if (!this.hitSolid(e.x + dx, e.y, r)) e.x += dx; else ok = false; } if (dy) { if (!this.hitSolid(e.x, e.y + dy, r)) e.y += dy; else ok = false; } return ok; }

  /* ---------- 主迴圈 ---------- */
  update(_, ms) {
    const dt = Math.min(ms, 50) / 1000, p = this.p; if (!p) return; pollInput();
    if (UI.busy() || this.busy) { this.cam(); endInput(); return; }
    if (this.stop > 0) { this.stop -= dt; endInput(); return; }
    if (!this.sv) { S.min += dt * MIN_PER_SEC; if (S.min >= DAY_END) { UI.lateNight(); endInput(); return; } }
    if (S.buff) { S.buff.t -= dt; if (S.buff.t <= 0) S.buff = null; }
    this.bars.clear(); this.player(dt); if (this.busy) { endInput(); return; }
    this.mobs.slice().forEach(m => this.mob(m, dt)); this.shotsUp(dt); this.picksUp(dt); this.fxUp(dt); if (this.sv) this.service(dt);
    this.draw(dt); this.cam(); this.light(); UI.tick(); endInput();
  }
  light() { const h = S.min / 60; let a = 0, col = 0x17204d; if (h >= 16.5 && h < 18.5) { a = (h - 16.5) / 2 * .2; col = 0xd9581e; } else if (h >= 18.5) { a = .2 + clamp((h - 18.5) / 2, 0, 1) * .24; } if (this.mapId === 'shop') a *= .25; this.night.setFillStyle(col, 1).setAlpha(a); const g = clamp((h - 17) / 2, 0, 1); this.glow.forEach(o => o.setAlpha(g * .9)); }

  player(dt) {
    const p = this.p, wpn = GEAR[S.w]; p.inv -= dt; p.dcd -= dt; p.acd -= dt;
    let vx = IN.x, vy = IN.y; const mv = Math.hypot(vx, vy);
    if (mv > .15 && !p.atk) { const l = mv; p.fx = vx / l; p.fy = vy / l; if (Math.abs(vx) > Math.abs(vy) * 1.05) { p.dir = 'side'; p.left = vx < 0 ? -1 : 1; } else p.dir = vy < 0 ? 'up' : 'down'; }
    // 閃避
    if (IN.bp && p.dcd <= 0 && S.st > COST.dodge && !this.sv) { p.dodge = .26; p.dcd = .5; p.inv = Math.max(p.inv, .34); S.st -= COST.dodge; p.atk = null; p.ch = 0; SFX.roll(); this.puff(p.x, p.y, 4); UI.hud(); }
    if (p.dodge > 0) { p.dodge -= dt; this.move(p, p.fx * 620 * dt, p.fy * 620 * dt); }
    else { const sp = 246 * (buffed('spd') ? 1.25 : 1) * (p.atk ? .35 : p.ch > .3 ? .5 : 1) * (this.hold.length ? .95 : 1); this.move(p, vx * sp * dt, vy * sp * dt); p.walk = mv > .15 ? p.walk + dt * (4 + mv * 5) : 0; }
    if (Math.abs(p.kx) + Math.abs(p.ky) > 8) { this.move(p, p.kx * dt, p.ky * dt); p.kx *= .86; p.ky *= .86; }
    // 出口
    for (const e of this.M.exits) if (p.x > e.x * T && p.x < (e.x + e.w) * T && p.y > e.y * T && p.y < (e.y + e.h) * T) { if (this.sv) { p.y -= 6; UI.toast('營業中，先把客人招呼完吧'); } else return this.go(e.to); }
    // 動作鍵
    const act = this.act = this.findAct(); UI.action(act ? act.label : '攻擊', act ? act.k : 'atk');
    this.rep = (this.rep || 0) - dt;
    if (IN.ap) { if (act) { act.fn(); this.rep = .34; } else this.attack(); }
    else if (IN.a && act && act.k === 'farm' && this.rep <= 0) { act.fn(); this.rep = .26; }
    if (IN.a && !act && !p.atk && this.mapId === 'forest') { const o = p.ch; p.ch += dt; if (o < .55 && p.ch >= .55) SFX.charge(); } else if (!IN.a && !IN.ar) p.ch = 0;
    if (IN.ar) { if (p.ch >= .55 && !act) this.attack(1); p.ch = 0; }
    if (p.atk) this.swing(dt, wpn);
    if (this.mapId === 'forest' && !this.gate && p.y < 11.2 * T) this.bossStart();
  }

  /* ---------- 找出動作鍵現在要做什麼 ---------- */
  findAct() {
    const p = this.p; if (p.atk) return null;
    if (this.sv) return this.svAct();
    let best = null, bd = 9; for (const a of this.M.acts) { const d = Math.hypot(a.x * T - p.x, (a.y * T - p.y) * 1.1) / T; if (d < a.r && d < bd) { best = a; bd = d; } }
    this.mark.clear(); if (best) return { label: best.label, k: 'act', fn: () => { SFX.ok(); best.fn(); } };
    if (this.mapId !== 'farm') return null;
    const f = FIELD, at = (x, y) => { const X = Math.floor(x / T), Y = Math.floor(y / T); return X >= f.x && X < f.x + f.w && Y >= f.y && Y < f.y + f.h ? [X, Y] : null; };
    for (const [d, dy] of [[.75, -4], [0, -4]]) { const c = at(p.x + p.fx * d * T, p.y + dy + p.fy * d * T); if (!c) continue; const a = this.farmAct(c); if (a) { this.mark.lineStyle(5, 0xffffff, .95).strokeRoundedRect(c[0] * T + 3, c[1] * T + 3, T - 6, T - 6, 12); return a; } }
    return null;
  }
  farmAct([X, Y]) {
    const id = X + ',' + Y, pl = S.plots[id], cx = (X + .5) * T, cy = (Y + .5) * T, go = (label, fn) => ({ label, k: 'farm', fn });
    if (!pl) return go('鋤地', () => { if (!spend(COST.till)) return; S.plots[id] = { c: null, w: 0, g: 0 }; SFX.dig(); this.puff(cx, cy, 5, 0xc99a62); this.syncPlots(); this.tool(); });
    if (pl.c && pl.g >= CROPS[pl.c].days) return go('收成', () => {
      const C = CROPS[pl.c], n = C.yield; for (let i = 0; i < n; i++) this.drop('it_' + pl.c, cx, cy); if (C.regrow) pl.g = C.days - C.regrow; else pl.c = null; SFX.pop(); this.leaves(cx, cy); count('harvest'); this.syncPlots();
    });
    if (!pl.c) { const sd = S.seed && has(S.seed) ? S.seed : Object.keys(S.inv).find(k => /^seed_/.test(k)); if (!sd) return null; return go('播' + CROPS[ITEMS[sd].seed].name, () => { S.seed = sd; take(sd); pl.c = ITEMS[sd].seed; pl.g = 0; SFX.pop(); this.puff(cx, cy, 3, 0x9ad66c); count('sow'); this.syncPlots(); }); }
    if (!pl.w) return go('澆水', () => { if (!spend(COST.water)) return; pl.w = 1; SFX.water(); for (let i = 0; i < 8; i++) this.part('fx_puff', cx + rnd(-18, 18), cy - 40, rnd(-20, 20), rnd(60, 130), .3, .16, 0x7fd0f5); count('water'); this.syncPlots(); this.tool(); });
    return null;
  }
  tool() { const p = this.p; p.nudge = .12; }
  syncPlots() {
    for (const id in S.plots) {
      const pl = S.plots[id], [X, Y] = id.split(',').map(Number), cx = (X + .5) * T, by = (Y + 1) * T; let o = this.plots[id];
      if (!o) o = this.plots[id] = { soil: this.add.image(cx, by - T / 2, 'soil_dry').setScale(.8).setDepth(-600) };
      o.soil.setTexture(pl.w ? 'soil_wet' : 'soil_dry');
      const k = !pl.c ? null : pl.g >= CROPS[pl.c].days ? `crop_${pl.c}_ripe` : pl.g < 1 ? 'crop_sprout' : `crop_${pl.c}_grow`;
      if (!k) { if (o.crop) { o.crop.destroy(); o.crop = null; } }
      else if (!o.crop) { o.crop = this.put(k, cx, by - 6); o.crop.y0 = by - 6; this.tweens.add({ targets: o.crop, scaleY: { from: o.crop.base * .5, to: o.crop.base }, duration: 260, ease: 'Back.out' }); }
      else if (o.crop.texture.key !== k) { o.crop.setTexture(k); }
      if (o.crop) o.ripe = pl.g >= CROPS[pl.c].days;
    }
  }

  /* ---------- 攻擊 ---------- */
  attack(spin) {
    const p = this.p, g = GEAR[S.w]; if (p.atk || p.acd > 0 || p.dodge > 0 || this.sv) return;
    const cost = spin ? COST.spin : COST.attack; if (S.st > cost) S.st -= cost; else if (spin) return;
    // 自動對準附近的怪
    let b = null, bd = g.reach * T * 1.5; [...this.mobs, ...this.nodes].forEach(m => { const dx = m.x - p.x, dy = m.y - 14 - p.y, d = Math.hypot(dx, dy) - (m.r || 20); if (d < bd && (dx * p.fx + dy * p.fy) / (d + 30) > -.3) { bd = d; b = [dx, dy]; } });
    if (b) { const l = Math.hypot(...b) || 1; p.fx = b[0] / l; p.fy = b[1] / l; if (Math.abs(p.fx) > Math.abs(p.fy)) { p.dir = 'side'; p.left = p.fx < 0 ? -1 : 1; } else p.dir = p.fy < 0 ? 'up' : 'down'; }
    p.atk = { t: 0, d: spin ? .36 : Math.min(.22, g.cd), hit: new Set(), spin, s: (p.sw = -(p.sw || 1)) }; p.acd = g.cd * (spin ? 1.5 : 1); SFX.swing(); UI.hud();
  }
  swing(dt, g) {
    const p = this.p, a = p.atk; a.t += dt; const t = Math.min(1, a.t / a.d), base = Math.atan2(p.fy, p.fx), span = a.spin ? Math.PI * 2 : 2.3, ang = base + a.s * (-span / 2 + span * t), hy = p.y - 26, rch = g.reach * T * (a.spin ? 1.15 : 1);
    const d = DEFS[S.w]; this.wpn.setTexture(S.w).setVisible(true).setPosition(p.x + Math.cos(ang) * 16, hy + Math.sin(ang) * 12).setRotation(ang + Math.PI / 2 - .6).setScale(g.reach * .56).setDepth(p.y + (Math.sin(ang) > -.2 ? 6 : -6));
    this.arc.clear(); const a0 = base + a.s * (-span / 2), n = 14; this.arc.fillStyle(0xffffff, .5 * (1 - t * .5)); this.arc.beginPath(); for (let i = 0; i <= n; i++) { const q = Math.max(a0 * 1, 0) * 0 + a0 + (ang - a0) * (i / n); this.arc.lineTo(p.x + Math.cos(q) * rch, hy + Math.sin(q) * rch * .86); } for (let i = n; i >= 0; i--) { const q = a0 + (ang - a0) * (i / n), w = rch * (1 - .34 * (i / n)); this.arc.lineTo(p.x + Math.cos(q) * w, hy + Math.sin(q) * w * .86); } this.arc.closePath(); this.arc.fillPath();
    const pow = g.atk * (buffed('atk') ? 1.4 : 1) * (a.spin ? 2 : 1);
    [...this.mobs, ...this.nodes].forEach(m => {
      if (a.hit.has(m) || m.dead) return; const dx = m.x - p.x, dy = m.y - 16 - (p.y - 12), l = Math.hypot(dx, dy); if (l - (m.r || 22) > rch) return;
      if (!a.spin) { let df = Math.atan2(dy, dx) - base; df = Math.atan2(Math.sin(df), Math.cos(df)); if (Math.abs(df) > 1.35 && l > (m.r || 22) + 14) return; }
      a.hit.add(m); if (m.box) this.hitNode(m); else this.hurtMob(m, Math.round(pow * rnd(.85, 1.15)), dx / (l || 1), dy / (l || 1), g.kb);
    });
    if (a.t >= a.d) { p.atk = null; this.wpn.setVisible(false); this.arc.clear(); }
  }
  hitNode(n) {
    n.hp--; n.sh = .22; SFX.hit(); this.puff(n.x, n.y - 20, 3, n.k === 'o_rock' ? 0xc9d2df : 0xd99a55); this.stop = .03;
    if (n.hp <= 0) { const k = n.k === 'o_rock' ? 'it_ore' : 'it_wood', c = rint(2, 3); for (let i = 0; i < c; i++) this.drop(k, n.x, n.y); n.dead = 1; n.spr.destroy(); this.nodes.splice(this.nodes.indexOf(n), 1); this.solids.splice(this.solids.indexOf(n.box), 1); this.puff(n.x, n.y - 14, 8); SFX.pop(); }
  }
  hurtMob(m, dmg, nx, ny, kb) {
    if (m.k === 'boss_toast' && !this.gate) return;
    m.hp -= dmg; m.fl = .12; SFX.hit(); this.stop = .045; this.num(m.x, m.y - m.spr.displayHeight * .8, dmg, '#fff4c2'); this.puff(m.x - nx * m.r, m.y - 24, 3);
    const w = m.k === 'boss_toast' ? .12 : 1; m.kx = nx * kb * w; m.ky = ny * kb * w; if (w === 1 && m.st !== 'dash') { m.st = 'idle'; m.t = .25; }
    m.aggro = 1; if (m.hp <= 0) this.killMob(m); else if (m.k === 'boss_toast') UI.boss(m.hp / MOBS[m.k].hp);
  }
  killMob(m) {
    const D = MOBS[m.k]; m.dead = 1; this.mobs.splice(this.mobs.indexOf(m), 1); m.spr.destroy(); this.puff(m.x, m.y - 24, 12); SFX.pop();
    D.drop.forEach(([k, c]) => { if (Math.random() < c) this.drop(k, m.x, m.y); }); const n = Math.min(6, Math.ceil(D.coin[0] / 3)); let c = rint(...D.coin); for (let i = 0; i < n; i++) { const v = i === n - 1 ? c : Math.floor(c / (n - i)); c -= v; this.drop('coin', m.x, m.y, v); }
    count('kill');
    if (m.k === 'boss_toast') { this.cameras.main.shake(400, .012); SFX.boom(); UI.boss(0); if (this.gate) { this.gate.forEach(g => g.destroy()); this.gate = null; } this.gateDone = 1; this.shots.forEach(s => s.spr.destroy()); this.shots = []; this.mobs.slice().forEach(o => { if (o.y < 13 * T) this.killMob(o); }); const first = !S.stat.boss; this.time.delayedCall(1500, () => { count('boss'); if (first) UI.clear(); }); }
  }
  hurt(dmg, x, y) {
    const p = this.p; if (p.inv > 0 || this.busy) return; dmg *= (buffed('def') ? .5 : 1) * (S.s ? 1 - GEAR[S.s].def : 1); dmg = Math.max(1, Math.round(dmg)); S.st -= dmg; p.inv = .9; p.atk = null; p.ch = 0; this.wpn.setVisible(false); this.arc.clear();
    const l = Math.hypot(p.x - x, p.y - y) || 1; p.kx = (p.x - x) / l * 430; p.ky = (p.y - y) / l * 430; this.cameras.main.shake(130, .007); SFX.hurt(); this.num(p.x, p.y - 90, '-' + dmg, '#ff8f80'); this.stop = .06; UI.hud(); UI.flash();
    if (S.st <= 0) { S.st = 0; UI.hud(); this.busy = true; p.spr.setAngle(-80 * p.left); this.time.delayedCall(700, () => UI.faint()); }
  }

  /* ---------- 怪物 ---------- */
  addMob(k, x, y) { const D = MOBS[k]; const m = { k, x: x * T, y: y * T, hx: x * T, hy: y * T, r: D.r, hp: D.hp, st: 'idle', t: rnd(.3, 1.2), kx: 0, ky: 0, z: 0, fl: 0, n: 0 }; m.spr = this.put(k, m.x, m.y); this.mobs.push(m); return m; }
  mob(m, dt) {
    const p = this.p, D = MOBS[m.k], dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy) || 1; m.fl -= dt; m.t -= dt; m.sq = 0; m.wob = 0;
    if (Math.abs(m.kx) + Math.abs(m.ky) > 8) { this.move(m, m.kx * dt, m.ky * dt); m.kx *= .84; m.ky *= .84; }
    const see = d < D.see * T || (m.aggro && d < 9 * T), go = (ax, ay, v) => { const l = Math.hypot(ax, ay) || 1; m.face = ax < 0 ? -1 : 1; return this.move(m, ax / l * v * dt, ay / l * v * dt); };
    if (m.k === 'boss_toast') this.bossAI(m, dt, dx, dy, d);
    else if (m.k === 'mob_slime') {
      if (m.st === 'idle' && m.t <= 0) { m.st = 'pre'; m.t = see ? .32 : .5; }
      else if (m.st === 'pre') { m.sq = .22; if (m.t <= 0) { m.st = 'hop'; m.t = m.d = .46; const a = see ? Math.atan2(dy, dx) + rnd(-.2, .2) : Math.atan2(m.hy - m.y, m.hx - m.x) + rnd(-1.2, 1.2); m.vx = Math.cos(a); m.vy = Math.sin(a); m.v = see ? Math.min(250, d * 2) : 90; } }
      else if (m.st === 'hop') { m.z = Math.sin((1 - m.t / m.d) * Math.PI) * 34; go(m.vx, m.vy, m.v); if (m.t <= 0) { m.z = 0; m.st = 'idle'; m.t = see ? rnd(.35, .7) : rnd(.8, 2); this.puff(m.x, m.y, 2); } }
    } else if (m.k === 'mob_mushroom') {
      if (m.st === 'idle') { if (see) { if (d < 2.8 * T) go(-dx, -dy, 105); else if (d > 4.6 * T) go(dx, dy, 80); else go(-dy * (m.hx % 2 > 1 ? 1 : -1), dx, 46); } if (m.t <= 0) { if (see && d < 7 * T) { m.st = 'pre'; m.t = .5; } else m.t = .6; } }
      else if (m.st === 'pre') { m.sq = .26 * (1 - m.t / .5); if (m.t <= 0) { const a = Math.atan2(dy, dx); [-.3, 0, .3].forEach(o => this.shot('fx_spore', m.x, m.y - 26, a + o, 185, D.dmg)); SFX.pop(); m.st = 'idle'; m.t = rnd(1.8, 2.6); } }
    } else if (m.k === 'mob_chili') {
      if (m.st === 'idle') { if (see && d > 2.4 * T) go(dx, dy, 95); if (m.t <= 0 && see && d < 4.6 * T) { m.st = 'pre'; m.t = .55; } }
      else if (m.st === 'pre') { m.wob = 1; if (m.t <= .12 && !m.lock) { m.lock = 1; m.vx = dx; m.vy = dy; } if (m.t <= 0) { m.st = 'dash'; m.t = .46; m.lock = 0; SFX.roll(); } }
      else if (m.st === 'dash') { if (Math.random() < .5) this.part('fx_puff', m.x, m.y - 14, 0, -20, .35, .35, 0xff9a5a); if (!go(m.vx, m.vy, 540) || m.t <= 0) { m.st = 'tired'; m.t = .9; } }
      else if (m.st === 'tired') { m.sq = .12; if (m.t <= 0) { m.st = 'idle'; m.t = rnd(.3, .8); } }
    }
    if (m.dead) return; if (m.z < 40 && Math.hypot(p.x - m.x, (p.y - m.y) * 1.15) < m.r + p.r && (m.k !== 'boss_toast' || this.gate)) this.hurt(D.dmg, m.x, m.y);
    const b = m.spr.base, br = Math.sin(this.time.now / 260 + m.hx) * .025; m.spr.setPosition(m.x + (m.wob ? rnd(-3, 3) : 0), m.y - m.z).setDepth(m.y).setScale(b * (1 + m.sq - br) * (m.face || 1), b * (1 - m.sq + br + (m.z > 5 ? .08 : 0)));
    if (m.fl > 0) m.spr.setTintFill(0xffffff); else if (m.wob) m.spr.setTint(0xffb0a0); else m.spr.clearTint();
  }
  bossStart() {
    if (this.gateDone) return; const b = this.mobs.find(m => m.k === 'boss_toast'); if (!b) return; this.gate = [7.35, 8.65].map(x => { const o = this.put('o_thorn', x * T, 13.7 * T); this.tweens.add({ targets: o, scale: { from: 0, to: o.base }, duration: 300, ease: 'Back.out' }); return o; });
    b.st = 'idle'; b.t = 1.2; UI.boss(1); UI.toast('焦黑吐司王 出現了！', 1); SFX.boom(); this.cameras.main.shake(300, .008);
  }
  bossAI(m, dt, dx, dy, d) {
    if (!this.gate) { m.sq = .05; return; } const rage = m.hp < MOBS.boss_toast.hp * .5;
    if (m.st === 'idle') { const l = d || 1; this.move(m, dx / l * 62 * dt, dy / l * 62 * dt); m.face = 1; m.z = Math.abs(Math.sin(this.time.now / 170)) * 7; if (m.t <= 0) { const seq = rage ? ['jump', 'ring', 'jump', 'call'] : ['jump', 'ring', 'jump']; m.st = 'pre'; m.nx = seq[m.n++ % seq.length]; m.t = m.nx === 'jump' ? .6 : .7; } }
    else if (m.st === 'pre') { m.sq = .16; m.z = 0; if (m.nx !== 'jump') m.wob = 1; if (m.t <= 0) { if (m.nx === 'jump') { m.st = 'air'; m.t = m.d = .85; m.sx = m.x; m.sy = m.y; const l = Math.max(1, Math.hypot(this.p.x - 8 * T, (this.p.y - 7.6 * T) * 1.35) / (4.4 * T)); m.tx = 8 * T + (this.p.x - 8 * T) / l; m.ty = 7.6 * T + (this.p.y - 7.6 * T) / l; m.tg = this.add.ellipse(m.tx, m.ty, 190, 110, 0xe0392f, .32).setDepth(-400); SFX.roll(); } else if (m.nx === 'ring') { const n = rage ? 14 : 10, o = Math.random(); for (let i = 0; i < n; i++) this.shot('fx_crumb', m.x, m.y - 30, o + i / n * Math.PI * 2, 200, 12); SFX.pop(); m.st = 'idle'; m.t = rage ? 1 : 1.5; } else { [-1, 1].forEach(s => { if (this.mobs.length < 14) { const q = this.addMob('mob_slime', clamp(m.x / T + s * 2, 4, 12), clamp(m.y / T + 1, 5, 11)); q.aggro = 1; this.puff(q.x, q.y, 6); } }); m.st = 'idle'; m.t = 1.6; } } }
    else if (m.st === 'air') { const t = 1 - Math.max(0, m.t) / m.d; m.x = m.sx + (m.tx - m.sx) * t; m.y = m.sy + (m.ty - m.sy) * t; m.z = Math.sin(t * Math.PI) * 170; if (m.t <= 0) { m.z = 0; m.tg.destroy(); m.st = 'land'; m.t = rage ? .7 : 1.1; SFX.boom(); this.cameras.main.shake(220, .012); this.puff(m.x, m.y, 14); if (Math.hypot(this.p.x - m.x, (this.p.y - m.y) * 1.7) < 104) this.hurt(MOBS.boss_toast.dmg, m.x, m.y); } }
    else if (m.st === 'land') { m.sq = .14; if (m.t <= 0) { m.st = 'idle'; m.t = rage ? .7 : 1.2; } }
  }
  shot(k, x, y, a, v, dmg) { const spr = this.add.image(x, y, k).setScale(DEFS[k].s).setDepth(60000); this.shots.push({ spr, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 3, dmg }); }
  shotsUp(dt) { const p = this.p; this.shots = this.shots.filter(s => { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.spr.setPosition(s.x, s.y).setAngle(s.spr.angle + 200 * dt); const h = Math.hypot(s.x - p.x, s.y - (p.y - 26)) < 27; if (h && p.inv <= 0) { this.hurt(s.dmg, s.x - s.vx, s.y - s.vy); s.t = 0; } if (s.t <= 0 || (this.M.cell && this.M.cell(Math.floor(s.x / T), Math.floor((s.y + 20) / T)))) { this.puff(s.x, s.y, 2); s.spr.destroy(); return false; } return true; }); }

  /* ---------- 掉落物與特效 ---------- */
  drop(k, x, y, n = 1) { const key = k === 'coin' ? 'fx_coin' : k, a = rnd(0, 6.28), v = rnd(50, 130); this.picks.push({ k, n, x, y: y - 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, z: 10, vz: rnd(190, 260), t: 0, spr: this.add.image(x, y, key).setScale(k === 'coin' ? .5 : DEFS[key].s) }); }
  picksUp(dt) {
    const p = this.p; this.picks = this.picks.filter(o => {
      o.t += dt; if (o.z > 0 || o.vz > 0) { o.vz -= 780 * dt; o.z = Math.max(0, o.z + o.vz * dt); if (o.z === 0) { o.vz = o.vz < -130 ? -o.vz * .35 : 0; } if (!this.hitSolid(o.x + o.vx * dt, o.y + o.vy * dt, 6)) { o.x += o.vx * dt; o.y += o.vy * dt; } }
      const dx = p.x - o.x, dy = p.y - 10 - o.y, d = Math.hypot(dx, dy); if (o.t > .45 && (d < 105 || o.far)) { const v = 260 + o.t * 260; o.far = 1; o.x += dx / d * Math.min(d, v * dt); o.y += dy / d * Math.min(d, v * dt); }
      if (o.t > .4 && d < 24) { give(o.k, o.n); if (o.k === 'coin') SFX.coin(); else SFX.pick(); UI.got(o.k, o.n); o.spr.destroy(); return false; }
      o.spr.setPosition(o.x, o.y - o.z - 10 - Math.sin(this.time.now / 240 + o.x) * 2).setDepth(o.y); return true;
    });
  }
  part(k, x, y, vx, vy, t, s, tint) { if (this.fx.length > 140) return; const spr = this.add.image(x, y, k).setScale(s).setDepth(65000); if (tint != null) spr.setTint(tint); this.fx.push({ spr, vx, vy, t, d: t, s }); }
  puff(x, y, n, tint) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(30, 120); this.part('fx_puff', x + rnd(-8, 8), y + rnd(-8, 8), Math.cos(a) * v, Math.sin(a) * v - 30, rnd(.25, .5), rnd(.2, .55), tint); } }
  leaves(x, y) { for (let i = 0; i < 8; i++) this.part('fx_leaf', x, y - 20, rnd(-110, 110), rnd(-170, -40), .6, .7); }
  heal() { for (let i = 0; i < 6; i++) this.part('fx_heart', this.p.x + rnd(-26, 26), this.p.y - rnd(20, 70), 0, -60, rnd(.5, .9), rnd(.25, .4)); }
  fxUp(dt) { this.fx = this.fx.filter(f => { f.t -= dt; if (f.t <= 0) { f.spr.destroy(); return false; } f.spr.x += f.vx * dt; f.spr.y += f.vy * dt; f.vx *= .95; f.vy *= .95; f.spr.setAlpha(Math.min(1, f.t / f.d * 1.6)).setScale(f.s * (.6 + .4 * f.t / f.d)); return true; }); }
  num(x, y, t, col) { const o = this.add.text(x, y, t, { fontFamily: FONT, fontSize: '30px', color: col, stroke: '#5a3318', strokeThickness: 7 }).setOrigin(.5).setDepth(85000).setResolution(2); this.tweens.add({ targets: o, y: y - 42, alpha: { from: 1, to: 0 }, ease: 'Cubic.out', duration: 750, onComplete: () => o.destroy() }); }

  /* ---------- 每幀繪製主角、血條、餐廳泡泡 ---------- */
  draw(dt) {
    const p = this.p, s = p.spr, ph = Math.floor(p.walk) % 4, step = p.walk > 0 && ph % 2; const k = 'hero_' + p.dir + (step ? '_walk' : ''); if (s.texture.key !== k) s.setTexture(k);
    const fl = p.dir === 'side' ? p.left : ph === 3 ? -1 : 1, hop = p.walk > 0 ? Math.abs(Math.sin(p.walk * Math.PI / 2)) * 4 : 0, br = p.walk > 0 ? 0 : Math.sin(this.time.now / 330) * .012; p.nudge = Math.max(0, (p.nudge || 0) - dt);
    s.setPosition(p.x + p.fx * p.nudge * 60, p.y - hop + p.fy * p.nudge * 40).setDepth(p.y).setScale(s.base * fl * (1 - br), s.base * (1 + br) * (p.dodge > 0 ? .82 : p.nudge ? .93 : 1)).setAngle(p.dodge > 0 ? p.left * 18 : 0).setAlpha(p.inv > 0 && p.dodge <= 0 && Math.floor(p.inv * 14) % 2 ? .45 : 1);
    const g = this.bars;
    if (p.ch > .2) { const r = clamp((p.ch - .2) / .35, 0, 1); g.lineStyle(6, 0x5a3318, .5).beginPath().arc(p.x, p.y - 30, 44, 0, 6.29).strokePath(); g.lineStyle(6, r >= 1 ? 0xffe27a : 0xffffff, 1).beginPath().arc(p.x, p.y - 30, 44, -1.57, -1.57 + 6.28 * r).strokePath(); }
    this.mobs.forEach(m => { const h = MOBS[m.k].hp; if (m.k !== 'boss_toast' && m.hp < h) this.bar(g, m.x, m.y + 8, 46, m.hp / h, 0xef5a4c); });
    this.nodes.forEach(n => { n.sh = Math.max(0, (n.sh || 0) - dt); n.spr.setX(n.x + (n.sh ? Math.sin(n.sh * 90) * 4 : 0)); });
    for (const id in this.plots) { const o = this.plots[id]; if (o.crop && o.ripe) o.crop.y = o.crop.y0 - Math.abs(Math.sin(this.time.now / 380 + o.crop.x)) * 4; else if (o.crop) o.crop.y = o.crop.y0; }
    this.M.acts.forEach(a => { const d = Math.hypot(a.x * T - p.x, a.y * T - p.y) / T; a.tag.setAlpha(clamp(4.4 - d, 0, 1)); });
    this.handDraw();
  }
  bar(g, x, y, w, v, col) { g.fillStyle(0x5a3318, 1).fillRoundedRect(x - w / 2 - 3, y - 3, w + 6, 12, 6); g.fillStyle(0xfff6e0, 1).fillRoundedRect(x - w / 2, y, w, 6, 3); if (v > .02) g.fillStyle(col, 1).fillRoundedRect(x - w / 2, y, Math.max(4, w * clamp(v, 0, 1)), 6, 3); }
  handDraw() { this.hs = this.hs || []; while (this.hs.length > this.hold.length) this.hs.pop().destroy(); this.hold.forEach((k, i) => { let o = this.hs[i]; if (!o || !o.scene) o = this.hs[i] = this.add.image(0, 0, k); o.setTexture(k).setScale(.5).setPosition(this.p.x + (i - (this.hold.length - 1) / 2) * 44, this.p.y - 112).setDepth(this.p.y + 200); }); }

  /* ---------- 換地圖 ---------- */
  go(map) { if (this.busy) return; this.busy = true; const from = this.mapId; save(); this.hs = []; this.cameras.main.fadeOut(220, 40, 26, 14); this.cameras.main.once('camerafadeoutcomplete', () => { this.wins = null; this.scene.restart({ map, from }); }); }

  /* ---------- 餐廳營業 ---------- */
  startService() { this.sv = { t: 90, next: .8, guests: [], money: 0, tip: 0, ok: 0, miss: 0, sold: {}, seat: this.M.tables.map(() => null) }; S.opened = S.day; SFX.bell(); UI.toast('開店囉！到櫃台拿料理，送到客人桌上', 1); UI.hot(); UI.svBar(); }
  left(k) { return has(k) + this.hold.filter(h => h === k).length - this.sv.guests.filter(g => g.want === k && (g.st === 'walk' || g.st === 'wait')).length; }
  nearCounter() { const p = this.p; return p.y < 5.7 * T && p.x < 5.6 * T; }
  pickDish(k) { if (!this.sv) return; if (!this.nearCounter()) return UI.toast('要站在櫃台前才能拿料理'); if (this.hold.length >= 2) { SFX.no(); return UI.toast('兩隻手都滿了，先送出去吧'); } if (!has(k)) return; take(k); this.hold.push(k); SFX.pick(); UI.hot(); }
  svAct() {
    const p = this.p; this.mark.clear();
    let b = null, bd = 1.75; this.sv.guests.forEach(g => { if (g.st !== 'wait') return; const d = Math.hypot(g.tb.x * T - p.x, (g.tb.y - .25) * T - p.y) / T; if (d < bd) { bd = d; b = g; } });
    if (b) { const i = this.hold.indexOf(b.want); if (i >= 0) return { label: '送上' + ITEMS[b.want].name, k: 'act', fn: () => this.serve(b, i) }; return { label: '要' + ITEMS[b.want].name, k: 'no', fn: () => { SFX.no(); UI.toast('客人點的是' + ITEMS[b.want].name); } }; }
    if (this.nearCounter()) { const w = this.sv.guests.filter(g => g.st === 'wait').map(g => g.want); this.hold.forEach(h => { const i = w.indexOf(h); if (i >= 0) w.splice(i, 1); }); const n = w.find(k => has(k)); if (n && this.hold.length < 2) return { label: '拿' + ITEMS[n].name, k: 'act', fn: () => this.pickDish(n) }; if (this.hold.length) return { label: '放回料理', k: 'act', fn: () => { this.hold.forEach(k => give(k)); this.hold = []; SFX.pick(); UI.hot(); } }; }
    return { label: '招呼客人', k: 'no', fn: () => {} };
  }
  serve(g, i) {
    const sv = this.sv, it = ITEMS[g.want], f = g.pt / g.pm, tip = Math.round(it.price * .5 * f); this.hold.splice(i, 1); g.st = 'eat'; g.t = 3.2; sv.money += it.price; sv.tip += tip; sv.ok++; sv.sold[g.want] = (sv.sold[g.want] || 0) + 1; S.coin += it.price + tip;
    g.food = this.add.image(g.tb.x * T, (g.tb.y - 1.02) * T, g.want).setScale(.5).setDepth(g.tb.y * T + 5); SFX.coin(); this.num(g.tb.x * T, (g.tb.y - 2) * T, '+' + (it.price + tip), '#ffe27a'); for (let j = 0; j < 4; j++) this.part('fx_heart', g.x + rnd(-24, 24), g.y - rnd(50, 90), 0, -70, .9, .42); count('serve'); UI.hud(); UI.hot(); UI.svBar();
  }
  service(dt) {
    const sv = this.sv; sv.t -= dt; sv.next -= dt; const g = this.bars;
    const stock = Object.keys(ITEMS).filter(k => ITEMS[k].dish && this.left(k) > 0), seat = sv.seat.findIndex(s => !s);
    if (sv.next <= 0 && sv.t > 8 && seat >= 0 && stock.length) { const tb = this.M.tables[seat], k = 'guest_' + rint(1, 4), o = { k, tb, seat, x: 7.2 * T, y: 3.5 * T, st: 'walk', want: Phaser.Utils.Array.GetRandom(stock), pm: 26, pt: 26, w: 0 }; o.spr = this.put(k, o.x, o.y); o.path = [[4.7, 4.9], [4.7, tb.sy], [tb.sx, tb.sy]]; if (tb.x > 5 && tb.y < 8) o.path = [[tb.sx, tb.sy]]; sv.seat[seat] = o; sv.guests.push(o); sv.next = rnd(3.6, 6); SFX.bell(); }
    sv.guests = sv.guests.filter(o => {
      if (o.st === 'walk' || o.st === 'go') {
        const q = o.path[0], dx = q[0] * T - o.x, dy = q[1] * T - o.y, d = Math.hypot(dx, dy), v = 175 * dt; o.w += dt * 10; if (d <= v) { o.x = q[0] * T; o.y = q[1] * T; o.path.shift(); if (!o.path.length) { if (o.st === 'go') { o.spr.destroy(); return false; } o.st = 'wait'; o.w = 0; SFX.ok(); } } else { o.x += dx / d * v; o.y += dy / d * v; }
      } else if (o.st === 'wait') {
        o.pt -= dt; const by = o.y - 142, f = o.pt / o.pm; g.fillStyle(0x5a3318, 1).fillRoundedRect(o.x - 37, by - 37, 74, 74, 20); g.fillTriangle(o.x - 12, by + 32, o.x + 12, by + 32, o.x, by + 50); g.fillStyle(0xffffff, 1).fillRoundedRect(o.x - 33, by - 33, 66, 66, 17); g.fillTriangle(o.x - 8, by + 30, o.x + 8, by + 30, o.x, by + 43); this.bar(g, o.x, by + 20, 50, f, f > .5 ? 0x7cc85a : f > .25 ? 0xffb53c : 0xef5a4c);
        if (!o.ic) o.ic = this.add.image(0, 0, o.want).setScale(.5).setDepth(80002); o.ic.setPosition(o.x + (f < .25 ? rnd(-2, 2) : 0), by - 8);
        if (o.pt <= 0) { sv.miss++; SFX.no(); this.num(o.x, o.y - 120, '等太久了…', '#ffb0a0'); this.leave(o); UI.svBar(); }
      } else if (o.st === 'eat') { if (o.ic) { o.ic.destroy(); o.ic = null; } o.t -= dt; o.w += dt * 6; if (o.t <= 0) this.leave(o); }
      o.spr.setPosition(o.x, o.y - Math.abs(Math.sin(o.w)) * 6).setDepth(o.y); return true;
    });
    UI.svTime(sv.t); const more = Object.keys(ITEMS).some(k => ITEMS[k].dish && this.left(k) > 0);
    if ((sv.t <= 0 || !more) && !sv.guests.length) this.endService();
  }
  leave(o) { if (o.ic) { o.ic.destroy(); o.ic = null; } if (o.food) { o.food.destroy(); o.food = null; } this.sv.seat[o.seat] = null; o.st = 'go'; o.path = o.tb.x > 5 && o.tb.y < 8 ? [[7.2, 3.4]] : [[4.7, o.tb.sy], [4.7, 4.9], [7.2, 3.4]]; }
  endService() { const sv = this.sv; this.hold.forEach(k => give(k)); this.hold = []; this.sv = null; S.min = Math.min(S.min + 150, 23 * 60); const tot = sv.money + sv.tip, rec = tot > (S.best || 0); if (rec) S.best = tot; save(); UI.svBar(); UI.hot(); UI.hud(); UI.serviceEnd(sv, rec && tot > 0); }
}
