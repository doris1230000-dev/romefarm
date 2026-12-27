/* 遊戲世界（Phaser 場景）：觸碰移動、種田、戰鬥、收服、餐廳營業 */
"use strict";
let WORLD = null, GAME = null;
const FONT = '"LXGW WenKai TC","PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif';
const HV = { hero: .74, npc: .74 };
const BIG = { yeti: 1, golem: 1, lampjelly: 1, bellcrab: 1 };   // 攻擊動作有四格的大頭目
class World extends Phaser.Scene {
  constructor() { super('world'); }
  init(d) { this.mapId = d.map || 'farm'; this.fromMap = d.from; }
  create() {
    WORLD = this; this.flags = null; this.aidT = 0; ALB.fix(); RM = ROOMS[this.mapId] || ROOMS.shop; roomFix(); COOK.fix(); petFix(); const M = this.M = MAPS[this.mapId], tx = this.textures; if (M.prep) M.prep(M); if (M.fresh) { M.fresh = 0; [0, 1, 2, 3].forEach(s => { const k = 'g_' + this.mapId + s; if (tx.exists(k)) tx.remove(k); }); }   // 農田擴建了，地面重畫
    this.texInit();
    if (!tx.exists('shade_')) { const c = canvas(64, 28), x = c.getContext('2d'); x.fillStyle = 'rgba(30,25,40,.3)'; x.beginPath(); x.ellipse(32, 14, 31, 13, 0, 0, 7); x.fill(); tx.addImage('shade_', c); }
    const sea = this.sea = seaIn(M), gk = 'g_' + this.mapId + sea; if (!M.room) { if (!tx.exists(gk)) tx.addImage(gk, this.ground(M)); this.add.image(0, 0, gk).setOrigin(0).setDisplaySize(M.w * T, M.h * T).setDepth(-1000); if (M.under) this.add.image(0, M.h * T, gk).setOrigin(0).setDisplaySize(M.w * T, M.h * T).setFlipY(true).setDepth(-1001); }
    this.cameras.main.setBackgroundColor(SEAS.bg[sea] && !M.dark ? SEAS.bg[sea] : M.bg);
    Object.assign(this, { mobs: [], nodes: [], shots: [], picks: [], fx: [], npcs: [], cells: {}, trs: {}, hold: [], sv: null, stop: 0, cmd: null, follow: false, paintSet: null, mate: null, ed: null, cdA: 0, cool: this.cool || {}, leaving: false, comb: 0, cine: null });
    this.gated = null; this.grid(M); if (M.room) this.roomBase();
    const hides = (k, x, y) => /蕨類|灌木/.test(k) && (M.nodes || []).some(n => Math.abs(n[1] - x) < 1.3 && y > n[2] && y - n[2] < 2);   // 別讓草叢擋住可採集的東西
    this.trees = []; M.props.forEach(([k, x, y, z]) => { if (hides(k, x, y)) return; const o = this.put(k, x * T, y * T); if (z) o.setDepth(z > 0 ? (y + z) * T : z); if (M.big) this.trees.push(o); });
    this.deco = {}; (M.deco || []).forEach(([n, k, x, y, o = {}]) => { const q = this.deco[n] = this.put(k, x * T, y * T); if (o.down) q.setAngle(78).setOrigin(.5, .9).y -= 10; if (o.hide) q.setAlpha(0); if (o.al) q.setAlpha(o.al); if (o.z) q.setScale(q.scale * o.z); if (o.top) q.setDepth(90002); if (o.flip) q.setFlipX(true); if (o.hang) { q.setOrigin(.5, .05).setDepth(q.y + 1); q.y -= o.hang; } if (o.mirror) q.setFlipY(true).setAlpha(.5).setTint(0x9fd8ff).setScale(q.scale * 1.7).setDepth(-590); });
    this.folk = []; (M.folk || []).forEach(([k, x, y, o]) => { const D = MOBS[k], P = PACK.sheets['m_' + k], z = o.s || D.s * (k === 'snow' ? 1.15 : 1); this.folk.push(this.add.image(x * T, y * T, 'shade_').setDepth(-500).setScale(D.r / 26 * z / D.s), this.add.sprite(x * T, y * T, 'm_' + k, o.lie ? P[2] * 2 + D.die - 1 : 0).setOrigin(.5, P[4] || .96).setScale(z).setFlipX(!!o.fl).setDepth(y * T)); });
    this.glows = (M.glow || []).map(([x, y, tint]) => this.add.image(x * T, y * T, 'fx_glow').setScale(1.3).setBlendMode('ADD').setDepth(90001).setAlpha(0).setTint(tint || M.glowC || 0xffffff));
    this.mark = this.add.graphics().setDepth(-700); this.warn = this.add.graphics().setDepth(-650); this.bars = this.add.graphics().setDepth(80001); this.wfx = this.add.graphics().setDepth(90002); this.dark = this.add.rectangle(0, 0, 10, 10, 0x141a44, 0).setOrigin(0).setDepth(90000);
    // 主角
    const f = (M.from || {})[this.fromMap] || M.start; this.p = { x: f.x * T, y: f.y * T, face: f.f != null ? f.f : ['forest', 'ruins', 'shop', 'home'].includes(this.fromMap) ? 0 : 1, flip: !!f.r, w: 0, path: null, inv: 1, act: 0, dash: 0, kx: 0, ky: 0 };
    if (this.mapId === 'farm' && !this.fromMap) this.p.face = 0; if (this.wake && this.mapId === 'home') { const q = this.bedside(); if (q) { this.p.x = q.x; this.p.y = q.y; this.p.face = 0; } } this.wake = 0; if (this.backAt) { Object.assign(this.p, { x: this.backAt.x, y: this.backAt.y, face: this.backAt.face, flip: this.backAt.flip }); }
    this.psh = this.add.image(0, 0, 'shade_'); this.ps = this.add.sprite(0, 0, 'c_novice', 0).setOrigin(.5, .955); this.hatS = this.add.image(0, 0, 'w_hat_cloth_0').setOrigin(.5, 0).setScale(HV.hero / 2); this.lampS = this.add.image(0, 0, 'fx_glow').setScale(2.4).setBlendMode('ADD'); this.look();
    // 居民、魔物、採集點、作物
    Object.keys(VIL).forEach(v => { const a = v !== S.spouse && v !== S.mate && npcAt(v, this.mapId); if (a) this.npc(v, a); }); DATING.spawn(this); FAIR.spawn(this); CON.spawn(this); EAST.spawn(this);
    helloAt(this.mapId).forEach(([v, a]) => this.npc(v, a));
    if (this.mapId === 'farm') { if (S.spouse && S.spouse !== S.mate && !DATING.at(S.spouse) && !FAIR.at(S.spouse)) this.npc(S.spouse, [7.2, 7.6]); for (const id in S.plots) this.cell(id); for (const id in S.junk) this.cell(id); for (const id in S.trees) this.treeSpr(id); }
    (M.mobs || []).forEach(([k, x, y, on, v]) => { if (on && !on()) return; if (!(MOBS[k].boss && S.gone[k] === S.day)) this.mobs.push(this.mkMob(k, x * T, y * T, v)); }); WILDS.crowd(this); TODAY.spawn(this); CALL.spawn(this); ROAM.spawn(this);
    const on = this.growOn(M);
    (M.nodes || []).forEach(([k, x, y], i) => { const id = this.mapId + i; if (S.gone[id] === S.day || !on.has(i)) return; if (k === 'wild' || k === 'ftree') return this.wild(k, x, y, i, id); if (k === 'bush') { this.nodes.push({ k, id, x: x * T, y: (y + .2) * T, spr: this.put('p_莓叢', x * T, (y + .5) * T), hp: 1, item: 'berry' }); return; } const alt = (M.tex || {})[k], tex = alt ? alt[i % alt.length] : { stump: 'o_stump', rock: 'o_rock', mush: 'it_mushroom', herb: 'it_herb' }[k]; const o = this.put(tex, x * T, (y + .5) * T); this.nodes.push({ k, id, x: x * T, y: (y + .2) * T, spr: o, hp: k === 'stump' || k === 'rock' ? 3 : 1 }); });
    /* 洞裡的發光菇：每朵都能採，採過會縮小變暗，3 天後長回來 */
    (M.caps || []).forEach(([x, y], i) => { const id = this.mapId + 'c' + i, o = { k: 'cap', id, x: x * T, y: (y - .3) * T, spr: this.put('it_cap', x * T, y * T), gl: this.glows[i], hp: 1 }; o.z = o.spr.scale; this.capSet(o); this.nodes.push(o); });
    if (this.mapId === 'farm') this.petTime(); this.trough(); this.pets = []; this.penPets(); S.pets.forEach((p, i) => { if (i === S.go && !M.room) this.pets.push(this.mkPet(p, this.p.x - 40, this.p.y + 10, 1)); });
    if (S.mate && !M.room) this.mateOn(S.mate); this.kidOn();
    if (M.dungeon) { const n = Math.ceil(M.w / 2) * Math.ceil(M.h / 2); this.fog = (S.fog[this.mapId] || '').length === n ? S.fog[this.mapId].split('') : Array(n).fill('0'); } else this.fog = null;
    this.resize(); this.cam(1); this.cameras.main.fadeIn(260, 20, 18, 30); UI.mode(this.mapId); UI.hud(); UI.hot(); UI.quest(); UI.skills(); this.last = 0; SFX.loop('sizzle', 0);
    HILL.dress(this); EAST.dress(this); if (wolfMap() === this.mapId) { const D = MOBS.snow, x = (this.mapId === 'hill' ? 14.9 : 16.6) * T, y = (this.mapId === 'hill' ? 14.9 : 15.6) * T; this.wolf = [this.add.image(x, y, 'shade_').setDepth(-500).setScale(1.1), this.add.sprite(x, y, 'm_snow', 0).setOrigin(.5, .96).setScale(D.s * 1.15).setDepth(y)]; this.wolfO = { v: 'snow', x, y: y + 12 }; } else this.wolf = this.wolfO = null; if (/town|hill/.test(this.mapId) && !this.pend && !this.backAt && S.sc.m7 && S.min >= OPEN_AT && S.chime !== S.day) { S.chime = S.day; this.time.delayedCall(700, () => SFX.chime()); }
    if (this.pend) return STORY.stage(this); if (this.backAt) { this.backAt = null; const f = this.after; this.after = null; if (f) this.time.delayedCall(320, f); } else { const at = this.mapId; this.time.delayedCall(420, () => { if (!this.leaving && this.mapId === at && !UI.busy()) STORY.enter(at); }); if (M.dungeon && !S.ev.howto && !S.stat.tame) this.time.delayedCall(1500, () => { if (!this.leaving && this.mapId === at && !UI.busy() && !this.cine) UI.howto(1); }); }
    if (S.wed && S.day >= (S.wedAt || 0) && this.mapId === 'town') this.time.delayedCall(500, () => NPC.wedding());
  }
  /* ---------- 建立 ---------- */
  ground(M) {
    const z = M.q || 1, c = canvas(M.w * GP * z, M.h * GP * z), x = c.getContext('2d'); x.scale(z, z); if (M.paint) { M.paint(x, this.sea); return c; } paintTiles(x, M.g, this.sea, M.tile); if (FLOOR[M.floor]) this.floor(x, M); if (M.after && !M.dark) M.after(x, this.sea); (M.back || []).forEach(([k, a, b, s = 1]) => { const d = DEFS[k], i = ART[SEAS.key(k, this.sea)], w = i.width * d.s * s / d.res, h = i.height * d.s * s / d.res; x.drawImage(i, a * GP - w / 2, b * GP - h, w, h); }); if (M.after && M.dark) M.after(x, this.sea); return c;
  }
  /* 手繪地面：蓋在走得到的地方，邊緣慢慢淡掉（先畫很小的遮罩再放大，就是柔邊） */
  floor(x, M) {
    const f = FLOOR[M.floor], z = 5, a = canvas(M.w * z, M.h * z), m = a.getContext('2d'), Z = M.q || 1, L = canvas(M.w * GP * Z, M.h * GP * Z), l = L.getContext('2d'); m.fillStyle = '#000';
    for (let j = 0; j < M.h; j++) for (let i = 0; i < M.w; i++) if (M.g[j][i] !== 'w' && !M.wall(i, j)) m.fillRect(i * z - 1, j * z - 1, z + 2, z + 2);
    l.imageSmoothingEnabled = true; l.imageSmoothingQuality = 'high'; l.drawImage(a, 0, 0, L.width, L.height); l.globalCompositeOperation = 'source-in'; const p = canvas(L.width, L.height), q = p.getContext('2d'); q.scale(Z, Z); for (let y = 0; y < M.h * GP; y += f.height) for (let X = 0; X < M.w * GP; X += f.width) q.drawImage(f, X, y); l.drawImage(p, 0, 0); x.drawImage(L, 0, 0, M.w * GP, M.h * GP); p.width = L.width = a.width = 1;
    for (let j = 0; j < M.h; j++) for (let i = 0; i < M.w; i++) if (M.g[j][i] === 'w') { const N = (a, b) => (M.g[j + b] || [])[i + a] !== 'w', k = (N(0, -1) ? 'N' : N(0, 1) ? 'S' : '') + (N(1, 0) ? 'E' : N(-1, 0) ? 'W' : ''); x.drawImage((M.tile || SEAS.tile)('水_' + (k || (i + j) % 3), this.sea), i * GP, j * GP, GP, GP); }
  }
  /* 每天只長出一部分採集點，位置天天不同；同一天進出地圖不會變。比例在 GROW（data.js） */
  growOn(M) { const g = {}, on = new Set(), R = rng(S.day * 131 + this.mapId.length * 17 + this.mapId.charCodeAt(0)); R(); R(); (M.nodes || []).forEach(([k], i) => (g[k] = g[k] || []).push(i)); for (const k in g) { const l = g[k], n = Math.max(1, Math.round(l.length * GROW[k])); for (let j = 0; j < n; j++) on.add(l.splice(Math.floor(R() * l.length), 1)[0]); } return on; }
  /* 野外的季節食材與結果子的樹 */
  wild(k, x, y, i, id) {
    const W = WILD[this.sea], X = x * T, Y = y * T; if (k === 'wild') { const f = W[i % 4 === 3 ? 2 : 0], o = this.put('crop_' + f + '_ripe', X, Y + 18); o.setScale(Math.min(54 / o.width, 66 / o.height)); this.nodes.push({ k, id, x: X, y: Y + 8, spr: o, hp: 1, item: f }); return; }
    const f = W[1], q = [[-32, -92], [24, -100], [-4, -72], [36, -66]].map(([a, b]) => { const m = this.add.image(a, b, 'ft_' + f), d = DEFS['ft_' + f]; return m.setScale(d.s / d.res); }); this.nodes.push({ k, id, x: X, y: Y, spr: this.add.container(X, Y, q).setDepth(Y + .5), hp: 1, item: f, up: 62 });
  }
  treeSpr(id) {
    const t = S.trees[id], L = this.trs[id]; if (L) L.forEach(o => o.destroy()); delete this.trs[id]; if (!t) return; const [x, y] = id.split(',').map(Number), X = (x + 1) * T, Y = (y + 2) * T - 14, D = TREES[t.k], o = [this.add.image(X, Y - 6, 'soil_dry').setDisplaySize(T * 1.5, T * .9).setDepth(-899).setAlpha(.75)];
    if (t.g < TREE_DAYS) { const m = this.put('ft_sapling', X, Y); m.setScale(T * (.8 + .75 * t.g / TREE_DAYS) / m.height); o.push(m); }
    else { const n = t.n || 0, m = this.put(n ? `ftree_${t.k}_${n > 4 ? 3 : n > 2 ? 2 : 1}` : 'ftree_0', X, Y + 4); m.setScale(T * 2.35 / m.height); o.push(m); } this.trs[id] = o; o.y = Y; o.x = X;
  }
  put(k, x, y) { k = SEAS.key(k, this.sea); const d = DEFS[k] || { s: 1, res: 1 }; return this.add.image(x, y, k).setOrigin(.5, 1).setScale(d.s / d.res).setDepth(y); }
  npc(v, [x, y]) {
    const k = (PACK.sheets['n_' + v] ? 'n_' : 'w_') + v, one = PACK.sheets[k][2] === 1, o = { v, x: x * T, y: y * T, one, t: rnd(0, 3) }; o.sh = this.add.image(o.x, o.y - 3, 'shade_').setDepth(-500).setScale(.9);
    o.spr = (one ? this.add.image(o.x, o.y, k).setScale(.44).setOrigin(.5, .985) : this.add.sprite(o.x, o.y, k, 0).setScale(HV.npc * (k === 'n_leon' || k === 'n_dune' ? 1.02 : 1)).setOrigin(.5, .955)).setDepth(o.y);
    o.mk = this.add.text(o.x, o.y - 118, '', { resolution: 2, fontFamily: FONT, fontStyle: 'bold', fontSize: '34px', color: '#ffd84a', stroke: '#4a2f1d', strokeThickness: 7 }).setOrigin(.5).setDepth(79001); this.npcs.push(o);
  }
  /* 貼圖用到才放進顯示記憶體；換地圖時把大張的（人物、魔物、室內、別張地圖的地面）放掉，手機才不會越玩越吃記憶體 */
  tex(k) { const tx = this.textures; if (tx.exists(k)) return k; if (ART[k]) tx.addImage(k, ART[k]); else if (SHEET[k]) { const [w, h, c] = PACK.sheets[k]; if (c === 1) tx.addImage(k, SHEET[k]); else tx.addSpriteSheet(k, SHEET[k], { frameWidth: w, frameHeight: h }); } return k; }
  texInit() {
    const A = this.add, tx = this.textures; if (!A.lazy) { A.lazy = 1; for (const f of ['image', 'sprite']) { const old = A[f]; A[f] = (x, y, k, n) => old.call(A, x, y, typeof k === 'string' ? this.tex(k) : k, n); } }
    const now = 'g_' + this.mapId, last = 'g_' + this.fromMap; tx.getTextureKeys().forEach(k => { if (SHEET[k] || /^r_/.test(k) || (/^g_[a-z]/.test(k) && !k.startsWith(now) && !k.startsWith(last)) || (/^g_[a-z]/.test(k) && k.slice(-1) !== String(seaIn(MAPS[k.slice(2, -1)])))) tx.remove(k); });
  }
  lit() { return S.hat === 'hat_miner' || S.a === 'gear_glow' || goPet() === 'spore'; }   // 有帶燈
  wear(fr, fl) {   // 頭飾疊在主角頭上，跟著每一格動作走
    const s = this.ps, h = this.hatS, H = S.hat && PACK.hats[S.hat], on = S.hat === 'hat_miner', lit = this.lit(), glow = (x, y) => { const d = Math.max(this.M.dark || 0, this.M.indoor ? 0 : clamp(((this.cine ? this.cine.min : S.min) - 17.5 * 60) / 130, 0, 1)); this.lampS.setPosition(x, y).setDepth(this.dark.depth + 1).setAlpha(Math.min(.75, d * 1.3)); }; h.setVisible(!!H); this.lampS.setVisible(lit); if (lit && !on) { const o = S.a !== 'gear_glow' && this.pets && this.pets.find(q => q.go); glow(o ? o.x : s.x, (o ? o.y : s.y) - 44); } if (!H) return;
    const row = fr >> 2, v = Math.min(2, row), at = PACK.heads[this.hk.slice(2)][fr], q = H[v], z = HV.hero, f = (row === 3) !== !!fl, X = (at[0] - 99.5 + (row === 3 ? -q[4] : q[4])) * (fl ? -1 : 1);
    h.setTexture(this.tex('w_' + S.hat + '_' + v)).setFlipX(f).setPosition(s.x + X * z, s.y + (at[1] + q[5] - 188 * .955) * z).setDepth(s.depth + .01).setAlpha(s.alpha);
    if (on) glow(s.x + (v === 2 ? f ? 40 : -40 : 0), s.y - (v === 1 ? 110 : 50));
  }
  look() { this.ps.setTexture(HERO.texture(this.textures), 0).setScale(HV.hero); this.hk = 'c_' + weapon().look; UI.skills(); UI.hud(); }
  mkMob(k, x, y, v) { const D = v ? vary(k, v) : MOBS[k], o = { k, D, vr: v, x, y, hx: x, hy: y, hp: D.hp, st: 'idle', t: rnd(0, 2), a: rnd(0, 6), fr: rnd(0, 4), fl: x > this.p.x, kx: 0, ky: 0, slow: 0, cd: rnd(.4, 1.2), n: 0 }; o.sh = this.add.image(x, y, 'shade_').setDepth(-500).setScale(D.r / 26); o.spr = this.add.sprite(x, y, 'm_' + k, 0).setOrigin(.5, PACK.sheets['m_' + k][4] || .96).setScale(D.s); return o; }
  mkPet(p, x, y, go) { const D = MOBS[p.k], o = { p, D, x, y, hx: x, hy: y, go, fr: 0, cd: 1, a: 0, t: rnd(0, 2) }; o.sh = this.add.image(x, y, 'shade_').setDepth(-500).setScale(D.r / 30); o.spr = this.add.sprite(x, y, 'm_' + p.k, 0).setOrigin(.5, PACK.sheets['m_' + p.k][4] || .96).setScale(D.s * (D.f8 ? .95 : .85)); if (!go) { o.work = this.mapId === 'farm'; if (o.work) { o.cd = rnd(.3, 1); o.x = o.hx = (FIELD.x + rnd(2, FIELD.w - 2)) * T; o.y = o.hy = (FIELD.y + rnd(2, FIELD.h - 1.6)) * T; } const pk = Object.keys(p.bag || {}).reverse().find(k => p.bag[k]); if (pk) { const d = DEFS[pk]; o.pk = this.add.image(o.x, o.y - 60, pk).setScale(d.s / d.res * .9); } } return o; }
  cell(id) {
    const [x, y] = id.split(',').map(Number), p = S.plots[id]; let o = this.cells[id]; if (!o) o = this.cells[id] = {}; if (o.s) o.s.destroy(); if (o.c) o.c.destroy(); o.s = o.c = null; if (treeAt(id)) return; const X = (x + .5) * T, Y = (y + .5) * T;
    if (!p) { if (S.junk[id]) o.c = this.put('j_' + S.junk[id], X, Y + 22); return; }
    o.s = this.add.image(X, Y, p.w ? 'soil_wet' : 'soil_dry').setDisplaySize(T, T).setDepth(-900); if (!p.c) return;
    if (p.x) { o.c = this.put('crop_dead', X, Y + 24); return; }
    const st = this.stage(p); if (st === 'seeds') { o.c = this.add.image(X, Y, 'crop_seeds').setDisplaySize(T, T).setDepth(-890); return; }
    /* 沒有土堆，直接長在格子裡：嫩芽、長葉、開花、結果 */
    const k = `crop_${p.c}_${st === 'bud' || st === 'small' ? 'sprout' : st}`, im = o.c = this.put(k, X, Y + 25), w = { bud: p.c === 'wheat' ? 44 : 28, small: p.c === 'wheat' ? 58 : 46, grow: 60, ripe: 64 }[st], z = Math.min(w / im.width, (st === 'ripe' ? CROPS[p.c].tall || 80 : st === 'grow' ? (CROPS[p.c].tall || 72) * .94 : 56) / im.height); im.setScale(z);
  }
  /* ---------- 尋路：半格一個節點 ---------- */
  grid(M) {
    const cs = this.cs = M.cs || 32; if (M.blocked) { const W = this.gw = Math.ceil(M.w * T / cs), H = this.gh = Math.ceil(M.h * T / cs), b = this.blk = new Uint8Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) b[j * W + i] = M.blocked((i + .5) * cs, (j + .5) * cs) ? 1 : 0; return; }
    const W = this.gw = M.w * 2, H = this.gh = Math.ceil(M.h * 2), b = this.blk = new Uint8Array(W * H), pad = .3, ex = M.exits || [];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = (i + .5) / 2, y = (j + .5) / 2; let v = M.half ? M.half[j][i] === '#' : M.wall(Math.floor(x), Math.floor(y)); if (!v) for (const [a, c, w, h] of M.solid) if (x > a - pad && x < a + w + pad && y > c - .12 && y < c + h + pad) { v = true; break; } if (v) for (const e of ex) if (x > e.x && x < e.x + e.w && y > e.y && y < e.y + e.h) v = false; b[j * W + i] = v ? 1 : 0; }
  }
  bad(x, y) { const i = Math.floor(x / this.cs), j = Math.floor(y / this.cs); return i < 0 || j < 0 || i >= this.gw || j >= this.gh || this.blk[j * this.gw + i] === 1; }
  los(x0, y0, x1, y1) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 14), nx = -(y1 - y0) / (d || 1) * 9, ny = (x1 - x0) / (d || 1) * 9; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (this.bad(x + nx, y + ny) || this.bad(x - nx, y - ny)) return false; } return true; }
  /* r：走到多近就好；cap：最多看幾格（手指按著走時只需要大概方向，算太久畫面會頓） */
  route(x, y, tx, ty, r = 0, cap = 1e9) {
    if (Math.hypot(tx - x, ty - y) <= r) return []; if (!r && !this.bad(tx, ty) && this.los(x, y, tx, ty)) return [{ x: tx, y: ty }];
    const cs = this.cs, W = this.gw, H = this.gh, N = W * H, blk = this.blk, g = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), done = new Uint8Array(N), hf = [], hn = [], R = r / cs, gx = tx / cs - .5, gy = ty / cs - .5;
    const s = clamp(Math.floor(y / cs), 0, H - 1) * W + clamp(Math.floor(x / cs), 0, W - 1), hh = (i, j) => { const a = i - gx, b = j - gy, d = Math.sqrt(a * a + b * b) - R; return d > 0 ? d : 0; };
    const push = (n, f) => { let i = hf.length; hf.push(f); hn.push(n); while (i) { const p = i - 1 >> 1; if (hf[p] <= f) break; hf[i] = hf[p]; hn[i] = hn[p]; i = p; } hf[i] = f; hn[i] = n; };
    const pop = () => { const t = hn[0], f = hf.pop(), n = hn.pop(), L = hf.length; if (L) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= L) break; if (c + 1 < L && hf[c + 1] < hf[c]) c++; if (f <= hf[c]) break; hf[i] = hf[c]; hn[i] = hn[c]; i = c; } hf[i] = f; hn[i] = n; } return t; };
    g[s] = 0; push(s, 0); let best = s, bh = 1e9, end = -1;
    while (hf.length) {
      const n = pop(); if (done[n]) continue; done[n] = 1; const i = n % W, j = (n - i) / W, q = hh(i, j); if (q < bh) { bh = q; best = n; } if (q <= .71) { end = n; break; } if (--cap < 0) break;
      for (let b = -1; b < 2; b++) { const v = j + b; if (v < 0 || v >= H) continue; for (let a = -1; a < 2; a++) { const u = i + a, m = v * W + u; if (u < 0 || u >= W || blk[m] || done[m]) continue; if (a && b && (blk[j * W + u] || blk[v * W + i])) continue; const c = g[n] + (a && b ? 1.414 : 1); if (c < g[m]) { g[m] = c; from[m] = n; push(m, c + hh(u, v)); } } }
    }
    let n = end < 0 ? best : end; const pts = []; while (n >= 0 && n !== s) { pts.push({ x: (n % W + .5) * cs, y: (Math.floor(n / W) + .5) * cs }); n = from[n]; } pts.reverse(); if (end >= 0 && !r && !this.bad(tx, ty)) pts.push({ x: tx, y: ty });
    const out = []; let cx = x, cy = y, i = 0; while (i < pts.length) { let k = i; for (let q = pts.length - 1; q > i; q--) if (this.los(cx, cy, pts[q].x, pts[q].y)) { k = q; break; } out.push(pts[k]); cx = pts[k].x; cy = pts[k].y; i = k + 1; } return out;
  }
  /* ---------- 觸碰 ---------- */
  toWorld(sx, sy) { const c = this.cameras.main, d = GAME.dpr; return { x: c.worldView.x + sx * d / c.zoom, y: c.worldView.y + sy * d / c.zoom }; }
  down1(sx, sy) {
    if (this.ar) return;
    if (UI.busy() || this.leaving) return; if (this.ed) return this.edDown(sx, sy); const w = this.toWorld(sx, sy), now = performance.now(), p = this.p;
    const dbl = now - (this.tapT || 0) < 300 && Math.hypot(sx - this.tapX, sy - this.tapY) < 46; this.tapT = now; this.tapX = sx; this.tapY = sy; const t = this.pick(w);
    if (t) { if (t.k === 'cell') { this.paintSet = new Set(); this.queue = []; this.addCell(t); const n = this.todo(t.id); this.chg = this.cmd && this.cmd.id === t.id && ['till', 'sow', 'water'].includes(n) ? { c: t, n, t: 0, s: 0 } : null; } else { this.cmd = t; this.cmd.tries = 0; p.path = null; } this.ping(t.x, t.y, t.k === 'mob' ? 0xe5533f : 0xffd84a, t.k === 'mob' ? t.m.D.r + 8 : 22); return; }
    if (dbl) { this.dash(w.x - p.x, w.y - p.y); return; }
    this.follow = true; this.fw = { sx, sy }; this.walk(w.x, w.y); this.ping(w.x, w.y, 0xffffff, 16);
  }
  move1(sx, sy) { if (this.ed) this.edMove(sx, sy); else if (this.paintSet) { const w = this.toWorld(sx, sy), c = this.fieldCell(w); if (c) { if (this.chg && this.chg.c.id !== c.id) this.chg = null; this.addCell(c); } } else if (this.follow) this.fw = { sx, sy }; }
  up1() { if (this.ed) return this.edUp(); this.follow = false; this.paintSet = null; const h = this.chg; this.chg = null; if (h && h.s && this.cmd && this.cmd.id === h.c.id) this.cmd.area = this.areaOf(h); }
  /* 按住不放蓄力：範圍越來越大，放開時一次做完 */
  areaOf(h) { return AREA[h.s].map(([a, b]) => this.fieldCell({ x: h.c.x + a * T, y: h.c.y + b * T })).filter(c => c && this.todo(c.id) === h.n); }
  charge(dt) { const h = this.chg; if (!h) return; h.t += dt; const m = S.tool === 'seed' ? 2 : S.tl[S.tool] || 1, s = Math.min(m, h.t > 1.35 ? 3 : h.t > .85 ? 2 : h.t > .4 ? 1 : 0); if (s > h.s) { h.s = s; SFX.charge(s); this.ping(this.p.x, this.p.y - 30, 0xffe27a, 34 + s * 8); } }
  doAct() { if (this.faceC && !this.cmd) { this.cmd = this.faceC; this.cmd.tries = 0; this.p.path = null; } }
  walk(x, y, cap) { this.cmd = null; this.queue = null; const M = this.M; x = clamp(x, 6, M.w * T - 6); y = clamp(y, 6, M.h * T - 6); this.p.path = this.route(this.p.x, this.p.y, x, y, 0, cap); }
  ping(x, y, c, r) { this.pg = { x, y, c, r, t: .4 }; }
  pick(w) {
    if (this.sv) { const sv = this.sv, i = sv.stove.findIndex((s, i) => { if (!s ? !sv.need.some(q => q.i === i) : s.e / s.d < .68 || s.t.pre) return false; const q = this.stAt(i); return Math.abs(q.x - w.x) < 66 && w.y > q.y - 48 && w.y < q.y + 80; }); if (i >= 0) { const a = this.M.acts[i]; return { k: 'act', a, x: a.x * T, y: a.y * T, r: a.r * T }; } }
    if (this.sv) { let g = null, gd = 1.05 * T; const ctr = this.M.acts.some(a => a.hitf(w)); this.sv.guests.forEach(o => { if (!['queue', 'order', 'wait', 'pay'].includes(o.st)) return; const q = this.bub(o), d = Math.min(Math.hypot(o.x - w.x, o.y - 50 - w.y), o.tb ? Math.hypot(o.tb.fx - w.x, o.tb.fy - w.y) : 1e9, Math.hypot(q.x - w.x, q.y - w.y) * 1.4) * (ctr ? 1.7 : 1); if (d < gd) { gd = d; g = o; } }); if (g) { if (g.st === 'wait' && !this.hold.includes(g.want)) { UI.toast(`客人在等${ITEMS[g.want].name}`); return null; } return g.st === 'queue' ? { k: 'guest', g, x: g.x, y: g.y, r: 1.2 * T } : { k: 'guest', g, x: g.tb.x * T, y: g.tb.y * T, r: 1.4 * T }; } }
    { const a = !this.sv && this.M.acts.find(q => q.top && w.x > q.hit[0] * T && w.x < (q.hit[0] + q.hit[2]) * T && w.y > q.hit[1] * T && w.y < (q.hit[1] + q.hit[3]) * T); if (a) return { k: 'act', a, x: a.x * T, y: a.y * T, r: a.r * T }; }
    if (this.star) { const a = this.M.acts.find(q => q.star); if (a && Math.abs(w.x - a.x * T) < 48 && w.y > (a.y - 1) * T && w.y < (a.y + .4) * T) return { k: 'act', a, x: a.x * T, y: a.y * T, r: a.r * T }; }
    if (this.mapId === 'hill' && STORY.bellDay()) { const a = this.M.acts.find(q => q.name === '月亮風鈴'), [x, y, ww, h] = a.hit; if (w.x > x * T && w.x < (x + ww) * T && w.y > y * T && w.y < (y + h) * T) return { k: 'act', a, x: a.x * T, y: a.y * T, r: a.r * T }; }
    let b = null, bd = 1e9; this.mobs.forEach(m => { if (m.st === 'die') return; const h = m.D.r * 1.1, d = Math.hypot((m.x - w.x), (m.y - h * .8 - w.y)); if (d < m.D.r + 26 && d < bd) { bd = d; b = m; } }); if (b) return { k: 'mob', m: b, x: b.x, y: b.y - 6 };
    [...this.npcs.filter(o => !(o.call && (o.call.work || o.call.out))), ...(this.mate && !this.M.dungeon ? [this.mate] : []), ...(this.kid ? [this.kid] : []), ...(this.wolfO ? [this.wolfO] : [])].forEach(o => { const d = Math.hypot(o.x - w.x, (o.y - 48 - w.y) * .75); if (d < 46 && d < bd) { bd = d; b = o; } }); if (b) return { k: 'npc', o: b, x: b.x, y: b.y, r: 1.15 * T };
    this.pets.forEach(o => { if (o.go) return; const d = Math.hypot(o.x - w.x, o.y - 24 - w.y), F = FIELD, inF = this.mapId === 'farm' && w.y > F.y * T && w.y < (F.y + F.h) * T && w.x < (F.x + F.w) * T; if (d < (!inF ? 44 : bagN(o.p) || !o.p.day ? 30 : 0) && d < bd) { bd = d; b = o; } }); if (b) return { k: 'pet', o: b, x: b.x, y: b.y, r: 1.1 * T };
    this.nodes.forEach(o => { const d = Math.hypot(o.x - w.x, o.y - (o.up || 8) - w.y); if (d < (o.up ? 66 : 46) && d < bd) { bd = d; b = o; } }); if (b) return { k: 'node', o: b, x: b.x, y: b.y, r: 1.15 * T };
    const a = this.M.acts.find(q => { if (q.hitf) return q.hitf(w); const [x, y, ww, h] = q.hit; return w.x > x * T && w.x < (x + ww) * T && w.y > y * T && w.y < (y + h) * T; }); if (a) return { k: 'act', a, x: a.x * T, y: a.y * T, r: a.r * T };
    const c = this.fieldCell(w); if (c && this.todo(c.id)) return c;
    const f = this.sv ? null : this.pets.find(o => o.go && Math.hypot(o.x - w.x, o.y - 24 - w.y) < 36); if (f && !this.mobs.some(m => m.st !== 'die' && m.st !== 'idle' && Math.hypot(m.x - f.x, m.y - f.y) < 6 * T)) return { k: 'pet', o: f, x: f.x, y: f.y, r: 3 * T };
    if (c) { const tk = treeAt(c.id); if (tk) { const t = S.trees[tk]; UI.toast(t.g < TREE_DAYS ? `${TREES[t.k].name}樹還在長，再 ${TREE_DAYS - t.g} 天會結果` : `${TREES[t.k].name}樹還沒有果子。${TREES[t.k].se === seaOf() ? '當季每天都會結' : '現在不是產季，每 3 天結 1 個'}`); } else if (S.tool === 'seed' && ITEMS[S.seed] && ITEMS[S.seed].tree) UI.toast('果樹要 2×2 共四格空地'); else this.hint(this.need(c.id)); }
    return null;
  }
  fieldCell(w) { if (this.mapId !== 'farm') return null; const x = Math.floor(w.x / T), y = Math.floor(w.y / T), F = FIELD; return x >= F.x && y >= F.y && x < F.x + F.w && y < F.y + F.h ? { k: 'cell', id: x + ',' + y, x: (x + .5) * T, y: (y + .5) * T, r: .95 * T } : null; }
  stage(p) { const d = CROPS[p.c].days; return p.g >= d ? 'ripe' : p.r ? 'grow' : p.g < 1 ? (this.up_(p) ? 'bud' : 'seeds') : p.g / d < .5 ? 'small' : 'grow'; }
  /* 這格現在需要做什麼 */
  need(id) { if (treeAt(id)) return ''; const p = S.plots[id]; if (S.junk[id] || (p && p.c && p.x)) return 'clear'; if (!p) return 'till'; if (!p.c) return has(S.seed) ? 'sow' : ''; if (p.g >= CROPS[p.c].days) return 'pick'; return p.w ? '' : 'water'; }
  /* 手上的工具能對這格做什麼。成熟的作物拿什麼工具都能直接收 */
  up_(p) { return p.s != null && S.min - p.s >= 150; }                 // 澆水後過兩個半小時冒芽
  todo(id) { const tk = treeAt(id); if (tk) return S.tool === 'sic' ? 'chop' : S.trees[tk].n > 0 ? 'fruit' : ''; const n = this.need(id), p = S.plots[id], sd = ITEMS[S.seed]; if (S.tool === 'seed' && sd && sd.tree && n !== 'clear' && n !== 'pick') return has(S.seed) && treeFit(id) ? 'plant' : ''; if (n === 'clear') return n; if (n === 'pick') return S.tool === 'sic' ? 'cut' : n; if (S.tool === 'can') return p && !p.w ? 'water' : ''; return n === { hoe: 'till', seed: 'sow' }[S.tool] ? n : ''; }
  hint(n) { const t = { till: ['hoe', '這格要先用鋤頭翻土'], sow: ['seed', '土翻好了，選種子來播種'], water: ['can', '種好了，換澆水壺澆水'] }[n], w = performance.now(); if (!t) return; UI.nudge(t[0]); if (w - (this.hT || -9e9) > 5000) { this.hT = w; UI.toast(t[1]); } }
  addCell(c) { if (this.paintSet.has(c.id) || !this.todo(c.id)) return; this.paintSet.add(c.id); (this.queue = this.queue || []).push(c); if (!this.cmd || this.cmd.k !== 'cell') { this.cmd = this.queue.shift(); this.cmd.tries = 0; this.p.path = null; } }
  /* ---------- 每幀更新 ---------- */
  update(_, ms) {
    const dt = Math.min(ms, 50) / 1000; if (!S || this.leaving) return; this.weather(dt); if (this.cine) { STORY.up(this, dt); this.fxUp(dt); return; } if (this.ar && !UI.busy() && ARENA.up(this, dt)) { this.fxUp(dt); return; } if (UI.busy()) { this.fxUp(dt); return; } if (this.ed) { this.edUpd(dt); this.fxUp(dt); return; } if (this.stop > 0) { this.stop -= dt; return; }
    if (!this.sv) { S.min += dt * MIN_PER_SEC; if (S.full > 0) S.full = Math.max(0, S.full - dt * MIN_PER_SEC / 6); if (S.min >= DAY_END) return UI.lateNight(); }
    if (S.buff) { S.buff.t -= dt; if (S.buff.t <= 0) S.buff = null; } for (const k in this.cool) if (this.cool[k] > 0) this.cool[k] -= dt;
    this.bars.clear(); this.warn.clear(); this.mark.clear(); this.player(dt); if (this.leaving || UI.busy()) return; this.mobs.slice().forEach(m => this.mob(m, dt)); this.petsUp(dt); this.mateUp(dt); this.npcUp(dt); CALL.up(this, dt); this.kidUp(dt); ROAM.up(this, dt); this.shotsUp(dt); this.picksUp(dt); this.fxUp(dt); if (this.sv) this.service(dt); if (this.hatch && this.M.room) this.gate(); this.marks(dt); if (!this.paintSet) this.cam(0, dt);
    this.last -= dt; if (this.last <= 0) { this.last = .2; UI.tick(); STORY.tick(this); DATING.spawn(this, 1); FAIR.spawn(this); CON.spawn(this); TODAY.tick(this); CALL.tick(this); ROAM.tick(this); const G = this.M.gate; if (G && this.gated !== this.M && Math.hypot(this.p.x / T - G[0], this.p.y / T - G[1]) < 2.4) { this.gated = this.M; UI.toast(G[2]); } if (this.fog) this.see(); WILDS.tick(this); EAST.tick(this); UI.mini(this); }
  }
  /* 前後順序：越下面越前面。餐廳廚房裡的人要排在櫃台後面 */
  dep(x, y) { return this.M.dep ? this.M.dep(x, y) : y; }
  shd(o) { const d = this.dep(o.x, o.y); return d < -500 ? d - 1 : -500; }
  player(dt) {
    const p = this.p; if (p.inv > 0) p.inv -= dt; if (p.act > 0) p.act -= dt; if (this.cdA > 0) this.cdA -= dt; let vx = 0, vy = 0; if (p.chill > 0) p.chill -= dt; const sp = 232 * (p.chill > 0 && S.a !== 'gear_scarf' ? .7 : 1) * (buffed('spd') ? 1.25 : 1) * (S.a === 'gear_cloak' ? 1.12 : S.a === 'gear_boots' ? S.wx !== 'sun' && !this.M.indoor ? 1.2 : 1.1 : S.a === 'gear_plume' ? 1.06 : S.a === 'gear_rain' && S.wx !== 'sun' && !this.M.indoor ? 1.15 : 1) * (/crow|wind/.test(goPet()) && !this.M.indoor ? 1.12 : 1) * (S.s && GEAR[S.s].spd || 1); const rg = (S.a === 'gear_sachet' ? .6 + S.mhp * .004 : 0) + (S.s === 'gear_sunny' && S.min < 1080 ? .5 + S.mhp * .003 : 0) + (buffed('regen') ? 1 + S.mhp * .008 : 0); if (S.a === 'gear_aqua' && S.rp < S.mrp) { const a = Math.floor(S.rp); S.rp = Math.min(S.mrp, S.rp + dt * .35); if (Math.floor(S.rp) !== a) UI.hud(); } if (rg && S.hp < S.mhp) { S.hp = Math.min(S.mhp, S.hp + dt * rg); if ((this.hpT = (this.hpT || 0) - dt) <= 0) { this.hpT = .5; UI.hud(); } }
    this.charge(dt);
    if (p.dash > 0) { p.dash -= dt; vx = p.dx * 620; vy = p.dy * 620; if (Math.random() < .5) this.part('fx_puff', p.x, p.y - 4, 0, -8, .3, .16); if (p.hit) this.mobs.forEach(m => { if (!p.hit.has(m) && Math.hypot(m.x - p.x, m.y - p.y) < m.D.r + 46) { p.hit.add(m); this.hurtMob(m, power() * 1.8, p.dx, p.dy, 340); } }); if (p.dash <= 0) p.hit = null; }
    else {
      if (this.follow) { this.fT = (this.fT || 0) - dt; if (this.fT <= 0) { const w = this.toWorld(this.fw.sx, this.fw.sy), t = performance.now(); if (Math.hypot(w.x - p.x, w.y - p.y) > 26) this.walk(w.x, w.y, 700); else p.path = null; this.fT = clamp((performance.now() - t) * .04, .12, .3); } }
      if (this.cmd) this.doCmd(dt); if (this.leaving || UI.busy()) return;
      if (p.path && p.path.length && p.act <= 0) { const q = p.path[0], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy); if (d < sp * dt + 1) { p.x = q.x; p.y = q.y; p.path.shift(); } else { vx = dx / d * sp; vy = dy / d * sp; } } else if (p.path && !p.path.length) p.path = null;
    }
    if (Math.abs(p.kx) + Math.abs(p.ky) > 8) { vx += p.kx; vy += p.ky; p.kx *= Math.pow(.004, dt); p.ky *= Math.pow(.004, dt); }
    const nx = p.x + vx * dt, ny = p.y + vy * dt; if (!this.bad(nx, p.y) || this.bad(p.x, p.y)) p.x = nx; if (!this.bad(p.x, ny) || this.bad(p.x, p.y)) p.y = ny; p.x = clamp(p.x, 4, this.M.w * T - 4); p.y = clamp(p.y, 4, this.M.h * T - 4);
    const mv = Math.hypot(vx, vy) > 30; if (mv) { if (Math.abs(vx) > Math.abs(vy) * .9) { p.face = 2; p.flip = vx > 0; } else p.face = vy > 0 ? 0 : 1; const st = Math.floor(p.w / 2); p.w += dt * 9; if (!SFX.soft && Math.floor(p.w / 2) !== st && p.dash <= 0) SFX.foot(this.ground_(p.x, p.y)); } else p.w = 0;
    let fr = p.face * 4 + (mv ? Math.floor(p.w) % 4 : 0), fl = p.face === 2 && p.flip; if (p.act > 0 && p.fr && weapon().fr) { fr = 12 + p.fr[Math.min(2, Math.floor((1 - p.act / p.actT) * 3))]; fl = !p.flip; }
    const bob = p.act > 0 && !p.fr ? Math.sin((1 - p.act / p.actT) * Math.PI) * 7 : 0; this.ps.setFrame(fr).setFlipX(fl).setPosition(p.x, p.y + 6 - bob).setDepth(this.dep(p.x, p.y)).setAlpha(p.inv > 0 && p.hurt > 0 && Math.floor(p.inv * 14) % 2 ? .45 : 1); if (p.hurt > 0) p.hurt -= dt; this.psh.setPosition(p.x, p.y + 2).setDepth(this.shd(p)); this.wear(fr, fl);
    this.hold.forEach((k, i) => { if (!this.hs) this.hs = []; if (!this.hs[i]) this.hs[i] = this.add.image(0, 0, k); this.hs[i].setTexture(this.tex(k)).setScale(DEFS[k].s / DEFS[k].res * .95).setVisible(true).setPosition(p.x + (this.hold.length > 1 ? (i ? 22 : -22) : 0), p.y - 118).setDepth(this.dep(p.x, p.y) + 200); }); if (this.hs) for (let i = this.hold.length; i < this.hs.length; i++) this.hs[i].setVisible(false);
    const e = this.M.exits.find(q => p.x > q.x * T && p.x < (q.x + q.w) * T && p.y > q.y * T && p.y < (q.y + q.h) * T); if (e) { if (this.sv) { p.y -= 12; p.x -= 24; p.path = null; } else if (e.to === 'ruins' && !(S.stat.king > 0)) { p.y = 1.2 * T + 10; p.path = null; this.follow = false; UI.toast('遺跡被暗影封住了，先打敗森林的野豬王吧', 1); } else if (e.to === 'deepwood' && !(S.stat.king > 0) || e.to === 'under' && !did('shade')) { p.y = 1.2 * T + 10; p.path = null; this.follow = false; UI.toast(e.to === 'under' ? '前面的階梯被暗影蓋住了，先打敗暗影狼王吧' : '野豬王守著這條路，先打敗牠才能往北走', 1); } else this.go(e.to); }
  }
  ground_(x, y) { const M = this.M; if (M.room) return 'stone'; const c = (M.g[Math.floor(y / T)] || [])[Math.floor(x / T)]; return c === '.' ? 'grass' : c === 'd' ? 'dirt' : 'stone'; }
  turn(x, y) { const p = this.p, dx = x - p.x, dy = y - p.y; if (Math.abs(dx) >= Math.abs(dy) * .7) { p.face = 2; p.flip = dx > 0; } else p.face = dy > 0 ? 0 : 1; return dx; }
  /* 走到目標旁邊，再做對應的事 */
  doCmd(dt) {
    const c = this.cmd, p = this.p; if (c.k === 'mob') return this.fight(c, dt); if (c.k === 'npc' || c.k === 'pet') { c.x = c.o.x; c.y = c.o.y; }
    if (p.act > 0) return; const d = Math.hypot(c.x - p.x, c.y - p.y);
    if (d > c.r && c.tries < 3) { if (!p.path || !p.path.length) { c.tries++; p.path = this.route(p.x, p.y, c.x, c.y, c.r * .8); if (!p.path.length) c.tries = 3; } return; }
    if (d > c.r * 1.5) { this.cmd = null; p.path = null; return; } p.path = null; this.turn(c.x, c.y);
    if (c.k === 'cell') { if (this.chg && this.chg.c.id === c.id) { p.w = 0; return; } return this.farm(c); } if (c.k === 'node') return this.gather(c); this.cmd = null; p.w = 0;
    if (c.k === 'act') { if (c.a.snd) SFX[c.a.snd](); c.a.fn(); } else if (c.k === 'npc') NPC.open(c.o.v); else if (c.k === 'pet') this.petTap(c.o); else if (c.k === 'guest') this.serve(c.g);
  }
  pose(t) { const p = this.p; p.act = p.actT = t; p.fr = null; }
  farm(c) {
    const next = () => { this.cmd = (this.queue && this.queue.shift()) || null; if (this.cmd) this.cmd.tries = 0; }, n = this.todo(c.id); if (!n) return next(); if (n === 'chop') { this.queue = null; this.cmd = null; return UI.chop(treeAt(c.id)); }
    const L = c.area && c.area.length ? c.area : [c], cost = { till: COST.till, water: COST.water, cut: 1 }[n] || 0; if (cost && !spend(L.length > 1 ? Math.max(1, Math.round(cost * L.length * .7)) : cost, 'farm')) return;
    this.pose(.34); if (!['sow', 'pick', 'clear', 'plant', 'fruit'].includes(n)) this.swing('ui_' + S.tool); ({ till: SFX.dig, sow: SFX.sow, water: SFX.water, pick: SFX.harvest, cut: SFX.cut, clear: SFX.rustle, plant: SFX.sow, fruit: SFX.harvest })[n]();
    for (const q of L) { this.work(q, n); this.cell(q.id); } next();
  }
  work(c, n) {
    const pl = S.plots[c.id], puff = (m, col, dy) => { for (let i = 0; i < m; i++) this.part('fx_puff', c.x + rnd(-20, 20), c.y + (dy < 0 ? rnd(-6, 12) : -26), dy < 0 ? rnd(-30, 30) : 0, dy, .33, dy < 0 ? .13 : .08, col); };
    if (n === 'till') { S.plots[c.id] = { c: null, g: 0, w: S.wx !== 'sun' ? 1 : 0 }; exp('farm', 1); puff(4, 0xb98850, -40); }
    else if (n === 'sow') { const s = S.seed; if (!has(s)) return; take(s); Object.assign(pl, { c: ITEMS[s].seed, up: 0, g: 0, r: 0, d: 0, x: 0, s: pl.w ? S.min : null }); exp('farm', 1); count('sow'); if (!has(s)) { this.queue = null; UI.toast(`${CROPS[ITEMS[s].seed].name}的種子用完了`); UI.hot(); UI.hud(); } }
    else if (n === 'water') { pl.w = 1; if (pl.c && pl.s == null) pl.s = S.min; exp('farm', 1); puff(5, 0x7cc4ea, 90); }
    else if (n === 'pick') { const o = pl.c, [k, q] = reap(c.id); UI.got(k, q); if (CROPS[o].regrow && !S.plots[c.id].c && performance.now() - (this.endT || -9e9) > 6000) { this.endT = performance.now(); UI.toast(`這株${CROPS[o].name}收完最後一次了，可以重新播種`); } S.rp = Math.min(S.mrp, S.rp + 3); UI.hud(); exp('farm', 3); count('harvest'); this.part('fx_leaf', c.x, c.y - 20, 30, -60, .6, .6); this.lift(k, c); }
    else if (n === 'plant') { const k = treeFit(c.id), s = S.seed, t = ITEMS[s].tree; if (!k || !has(s)) return; take(s); const [x, y] = k.split(',').map(Number); S.trees[k] = { k: t, g: 0, n: 0 }; for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) { const id = (x + a) + ',' + (y + b); delete S.plots[id]; this.cell(id); } this.treeSpr(k); puff(6, 0xb98850, -40); exp('farm', 4); this.queue = null; UI.toast(`種下${TREES[t].name}樹了，不用澆水，${TREE_DAYS} 天後結果`, 1); UI.hot(); UI.hud(); save(); }
    else if (n === 'fruit') { const id = treeAt(c.id), t = S.trees[id], q = t.n, k = 'it_' + t.k; t.n = 0; give(k, q); (S.hv = S.hv || {})[t.k] = (S.hv[t.k] || 0) + q; UI.got(k, q); exp('farm', 2); count('harvest'); this.treeSpr(id); for (let i = 0; i < 4; i++) this.part('fx_leaf', this.trs[id].x + rnd(-40, 40), c.y - 60, rnd(-20, 20), 50, .7, .6); this.lift(k, c); }
    else if (n === 'cut') { const k = pl.c, a = cropLv(k); S.plots[c.id] = { c: null, g: 0, w: pl.w }; S.cl[k] = (S.cl[k] || 0) + 1; give('seed_' + k, 2); UI.got('seed_' + k, 2); exp('farm', 2); count('harvest'); this.part('fx_leaf', c.x, c.y - 20, 50, -70, .6, .6); this.part('fx_leaf', c.x, c.y - 20, -50, -70, .6, .6); if (cropLv(k) > a) { SFX.level(); UI.toast(`${CROPS[k].name}升到 ${cropLv(k)} 級，賣得更貴了！`, 1); } }
    else if (n === 'clear') { const j = S.junk[c.id]; if (j) { delete S.junk[c.id]; const k = j === 'twig' ? 'it_wood' : Math.random() < .35 ? 'it_herb' : 'it_hay'; if (k) { give(k); UI.got(k, 1); this.lift(k, c); } } else S.plots[c.id] = { c: null, g: 0, w: pl.w }; this.part('fx_leaf', c.x, c.y - 16, 40, -60, .5, .5); }
  }
  /* 拿起來舉過頭，再收進背包 */
  lift(k, c) { const d = DEFS[k], z = d.s / d.res, o = this.add.image(c.x, c.y - 12, k).setScale(z).setDepth(c.y + 220); this.tweens.add({ targets: o, x: this.p.x, y: this.p.y - 112, scale: z * 1.15, duration: 190, ease: 'Quad.easeOut', onComplete: () => this.tweens.add({ targets: o, y: this.p.y - 60, scale: z * .3, alpha: .4, delay: 230, duration: 150, onComplete: () => o.destroy() }) }); }
  /* 揮鋤頭、倒水的小動畫 */
  swing(k) { const p = this.p, d = p.face === 2 ? (p.flip ? 1 : -1) : 1, can = k === 'ui_can', o = this.add.image(p.x + d * 24, p.y - (can ? 34 : 46), k).setScale(DEFS[k].s / DEFS[k].res * 1.05).setFlipX(can ? d > 0 : d < 0).setDepth(p.y + (p.face === 1 ? -1 : 2)).setAngle(can ? 0 : -60 * d); this.tweens.add({ targets: o, angle: can ? (d > 0 ? 32 : -32) : 55 * d, y: o.y + (can ? 0 : 18), duration: 210, ease: 'Quad.easeIn', onComplete: () => this.time.delayedCall(90, () => o.destroy()) }); }
  capSet(o) { const d = S.gone[o.id] ? S.day - S.gone[o.id] : 99; o.hp = d >= 3 ? 1 : 0; o.wait = 3 - d; o.spr.setScale(o.z * (o.hp ? 1 : .55)); if (o.gl) o.gl.setScale(o.hp ? 1.3 : .7); }
  gather(c) {
    if (c.o.k === 'cap' && c.o.hp < 1) { this.cmd = null; return UI.toast(`這朵剛採過，再 ${c.o.wait} 天會長回來`); }
    const o = c.o; if (!this.nodes.includes(o)) { this.cmd = null; return; } if (!spend(COST.gather, 'gather')) return; this.pose(.34); o.hp--; o.spr.x = o.x; this.tweens.add({ targets: o.spr, x: o.x + 5, duration: 45, yoyo: true, repeat: 2 }); if (o.k === 'stump' || o.k === 'rock') { SFX[o.k === 'stump' ? 'chop' : 'mine'](); this.part('fx_puff', o.x, o.y - 14, rnd(-40, 40), -60, .35, .14, o.k === 'rock' ? 0xaab2bd : 0xc08548); }
    if (o.hp > 0) return; const k = o.item ? 'it_' + o.item : { stump: 'it_wood', rock: 'it_ore', mush: 'it_mushroom', herb: 'it_herb', cap: 'it_spore' }[o.k], n = o.k === 'cap' ? 1 : (o.k === 'stump' || o.item ? 2 : 1) + (o.k === 'rock' ? (S.hat === 'hat_miner') + (S.a === 'gear_cog') : 0) + (Math.random() < .25 + lv('gather') * .05 ? 1 : 0) + (S.a === 'gear_clover' && Math.random() < .3 ? 1 : 0); S.gone[o.id] = S.day; if (o.k === 'cap') this.capSet(o); else { o.spr.destroy(); this.nodes.splice(this.nodes.indexOf(o), 1); } this.cmd = null; give(k, n); UI.got(k, n); this.pop(k, o.x, o.y - 10); SFX[{ stump: 'crack', rock: 'crumble' }[o.k] || 'pluck'](); exp('gather', 3); count('gather'); if (o.k === 'wild' && Math.random() < .35) { give('seed_' + o.item); UI.got('seed_' + o.item, 1); }
  }
  /* ---------- 戰鬥：主角 ---------- */
  near(x, y, r) { let b = null, bd = r; this.mobs.forEach(m => { if (m.st === 'die') return; const d = Math.hypot(m.x - x, m.y - y) - m.D.r; if (d < bd) { bd = d; b = m; } }); return b; }
  fight(c, dt) {
    const p = this.p, m = c.m; if (m.st === 'die' || !this.mobs.includes(m)) { const n = this.near(p.x, p.y, 3.2 * T); if (n) { this.cmd = { k: 'mob', m: n }; } else this.cmd = null; p.path = null; return; }
    const W = weapon(), d = Math.hypot(m.x - p.x, m.y - p.y), R = W.reach * T * (W.shot ? 1 : .78) + m.D.r; this.mark.lineStyle(4, 0xe5533f, .9).strokeEllipse(m.x, m.y, m.D.r * 2.5, m.D.r * 1.15);
    if (d > R || (W.shot && !this.los(p.x, p.y, m.x, m.y) && d > T)) { c.t = (c.t || 0) - dt; if (c.t <= 0 || !p.path || !p.path.length) { c.t = .28; p.path = this.route(p.x, p.y, m.x, m.y, Math.max(20, R * .82)); } return; }
    p.path = null; if (this.cdA <= 0 && p.act <= 0) this.strike(m);
  }
  strike(m) {
    const p = this.p, W = weapon(); if (!spend(COST.attack, 'fight')) return; this.cdA = W.cd; const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 1; p.flip = dx > 0; p.face = 2; p.act = p.actT = Math.min(.36, W.cd * .8); p.fr = W.fr;
    if (W.shot) { SFX[W.look === 'bow' ? 'arrow' : 'magic'](); this.time.delayedCall(110, () => this.shoot(W.shot, p.x + (dx > 0 ? 24 : -24), p.y - 44, m.x, m.y - m.D.r * .6, power(), { slow: W.look === 'staff' || W.el ? 1.6 : 0, s: W.night ? .38 : 0, pierce: S.w === 'gear_frostbow', burst: S.w === 'gear_froststaff', tint: S.w === 'gear_frostbow' ? 0x9fe0ff : W.night ? 0xfff0a0 : 0 })); return; }
    this.comb = (this.comb + 1) % 3; const big = this.comb === 0; SFX.swing(); this.arc(p.x + dx / d * 36, p.y - 30 + dy / d * 26, Math.atan2(dy, dx), big ? 1.25 : 1, W === FIST ? 0xffffff : W.el === 'fire' ? 0xff9a4a : W.look === 'mace' ? 0xffe27a : 0xdfeaff);
    this.time.delayedCall(90, () => { let n = 0; this.mobs.slice().forEach(q => { if (q.st === 'die') return; const a = q.x - p.x, b = q.y - p.y, e = Math.hypot(a, b); if (e < W.reach * T + q.D.r && (q === m || (a * dx + b * dy) / (e * d || 1) > .35)) { this.hurtMob(q, power() * (big ? 1.5 : 1), a / (e || 1), b / (e || 1), W.kb * (big ? 1.5 : 1), W.slow); n++; } }); if (big && n && W.el === 'fire' && !W.heal) BOSS.hit(this, m, W); });
  }
  arc(x, y, a, s, c) { const g = this.add.graphics().setDepth(70000).setPosition(x, y).setRotation(a).setScale(s); g.fillStyle(c, .85); g.beginPath(); g.arc(-22, 0, 52, -1.05, 1.05); g.arc(-34, 0, 50, .9, -.9, true); g.closePath(); g.fillPath(); this.tweens.add({ targets: g, alpha: 0, scale: s * 1.25, duration: 170, onComplete: () => g.destroy() }); }
  shoot(k, x, y, tx, ty, dmg, o = {}) { const a = Math.atan2(ty - y, tx - x), v = o.v || 520, s = this.add.image(x, y, k).setDepth(70001).setScale(o.s || (k === 'fx_arrow' ? .3 : .34)).setRotation(k === 'fx_arrow' ? a + Math.PI / 4 : a + (o.rot || 0)); if (k !== 'fx_arrow') s.setFlipX(false); this.shots.push({ s, k, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: o.life || 1, dmg, foe: o.foe, slow: o.slow, blast: o.blast, pierce: o.pierce, burst: o.burst, hit: new Set(), tint: o.tint, o: { ...o.hit, el: SHOT_EL[k] } }); if (o.tint) s.setTint(o.tint); }
  shotsUp(dt) {
    this.shots = this.shots.filter(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.t -= dt; s.s.setPosition(s.x, s.y); let end = s.t <= 0 || this.bad(s.x, s.y + 34) && s.t < .9; const p = this.p;
      if (s.foe) { if (Math.hypot(p.x - s.x, p.y - 34 - s.y) < 34) { this.hurt(s.dmg, s.x, s.y); end = 1; } } else for (const m of this.mobs) { if (m.st === 'die' || s.hit.has(m)) continue; if (Math.hypot(m.x - s.x, m.y - m.D.r * .7 - s.y) < m.D.r + 14) { const d = Math.hypot(s.vx, s.vy); if (s.blast) end = 1; else { s.hit.add(m); this.hurtMob(m, s.dmg, s.vx / d, s.vy / d, 130, s.slow, s.o); if (s.burst) BOSS.frost(this, m, s.dmg); if (!s.pierce) end = 1; } if (end) break; } }
      if (end && s.blast) { SFX.boom(); this.cameras.main.shake(120, .004); this.ring(s.x, s.y + 20, s.blast * T, 0xff9a3c); this.mobs.slice().forEach(m => { const a = m.x - s.x, b = m.y - s.y, d = Math.hypot(a, b); if (m.st !== 'die' && d < s.blast * T + m.D.r) this.hurtMob(m, s.dmg, a / (d || 1), b / (d || 1), 260, 0, s.o); }); }
      if (end) { this.part('fx_puff', s.x, s.y, 0, -10, .25, .22); s.s.destroy(); return false; } return true; });
  }
  dash(dx, dy) { const p = this.p, d = Math.hypot(dx, dy) || 1; if (p.dash > 0 || !spend(COST.dash, 'fight')) return; this.cmd = null; p.path = null; p.dash = .2; p.dx = dx / d; p.dy = dy / d; p.inv = Math.max(p.inv, .36); p.hurt = 0; p.act = 0; SFX.roll(); }
  skill(k) {
    if (k === 'tame') return UI.busy() || this.leaving ? 0 : this.snack();
    const K = SKILLS[k], p = this.p; if (!S || UI.busy() || this.leaving || p.dash > 0) return; if (!huntable(this.mapId)) return UI.toast('招式要到野外才能用'); if (this.cool[k] > 0) return SFX.no();
    const m = (this.cmd && this.cmd.k === 'mob' && this.cmd.m.st !== 'die' && this.cmd.m) || this.near(p.x, p.y, 5.5 * T); if (!m && k !== 'sk_heal') return UI.toast('附近沒有魔物'); if (k === 'sk_nova' && Math.hypot(m.x - p.x, m.y - p.y) > 2.7 * T + m.D.r) return UI.toast('再靠近一點，冰霜新星打的是自己周圍'); if (k === 'sk_heal' && S.hp >= S.mhp) return UI.toast('HP 是滿的'); if (!spend(K.rp, 'fight')) return;
    this.cool[k] = K.cd; UI.skills(); const P = power(), W = weapon(); p.act = p.actT = .4; p.fr = W.fr; if (m) { p.flip = m.x > p.x; p.face = 2; } this.num(p.x, p.y - 130, K.name, '#ffe9a8'); const dx = m ? m.x - p.x : 0, dy = m ? m.y - p.y : 0, d = Math.hypot(dx, dy) || 1;
    if (k === 'sk_slash') { SFX.swing(); this.arc(p.x + dx / d * 40, p.y - 30 + dy / d * 30, Math.atan2(dy, dx), 2, 0xffd27a); this.time.delayedCall(90, () => { this.cameras.main.shake(110, .004); this.mobs.slice().forEach(q => { const a = q.x - p.x, b = q.y - p.y, e = Math.hypot(a, b); if (q.st !== 'die' && e < 2 * T + q.D.r) this.hurtMob(q, P * 2.2, a / (e || 1), b / (e || 1), 380); }); }); }
    else if (k === 'sk_rush') { p.act = 0; p.dash = .3; p.dx = dx / d; p.dy = dy / d; p.inv = .5; p.hit = new Set(); SFX.roll(); }
    else if (k === 'sk_double') [0, 150].forEach(t => this.time.delayedCall(80 + t, () => { SFX.arrow(); this.shoot('fx_arrow', p.x + (dx > 0 ? 24 : -24), p.y - 44, m.x, m.y - m.D.r * .6, P * 1.4, { v: 640, pierce: 1 }); }));
    else if (k === 'sk_rain') { const x = m.x, y = m.y; for (let i = 0; i < 6; i++) this.time.delayedCall(150 + i * 170, () => { SFX.arrow(); for (let j = 0; j < 4; j++) { const ax = x + rnd(-95, 95), ay = y + rnd(-60, 60), s = this.add.image(ax - 60, ay - 260, 'fx_arrow').setScale(.3).setRotation(1.9).setDepth(70001); this.tweens.add({ targets: s, x: ax, y: ay - 14, duration: 170, onComplete: () => { s.destroy(); this.part('fx_puff', ax, ay, 0, -20, .25, .14); } }); } this.mobs.slice().forEach(q => { if (q.st !== 'die' && Math.hypot(q.x - x, q.y - y) < 1.9 * T + q.D.r) this.hurtMob(q, P * .62, 0, 0, 0); }); }); }
    else if (k === 'sk_fire') this.time.delayedCall(140, () => { SFX.magic(); this.shoot('fx_fire', p.x + (dx > 0 ? 26 : -26), p.y - 46, m.x, m.y - m.D.r * .6, P * 2.3, { blast: 1.4, s: .55 }); });
    else if (k === 'sk_bolt') { const L = this.mobs.filter(q => q.st !== 'die' && Math.hypot(q.x - p.x, q.y - p.y) < 6 * T).sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y)).slice(0, 4); L.forEach((q, i) => this.time.delayedCall(160 + i * 110, () => { this.bolt(q.x, q.y); SFX.boom(); this.cameras.main.shake(100, .005); this.hurtMob(q, P * 2.4, 0, 0, 60); })); }
    else if (k === 'sk_nova') this.time.delayedCall(130, () => this.nova(P)); else if (k === 'sk_gale') { const x = m.x, y = m.y; this.time.delayedCall(130, () => this.gale(P, x, y)); } else if (k === 'sk_meteor') { const x = m.x, y = m.y; this.time.delayedCall(130, () => this.meteor(P, x, y)); }
    else if (k === 'sk_heal') { const h = Math.round((30 + S.mhp * .22) * (W.heal || 1)); S.hp = Math.min(S.mhp, S.hp + h); this.num(p.x, p.y - 100, '+' + h, '#a8f0a0'); this.heal(); UI.hud(); if (this.mobs.length) this.ring(p.x, p.y, 1.6 * T, 0xffe89a); }
    else if (k === 'sk_holy') this.time.delayedCall(130, () => { SFX.magic(); for (const a of [-.22, 0, .22]) { const t = Math.atan2(dy, dx) + a; this.shoot('fx_glow', p.x + (dx > 0 ? 26 : -26), p.y - 46, p.x + Math.cos(t) * 400, p.y - 46 + Math.sin(t) * 400, P * 1.1, { s: .36, pierce: 1, v: 480 }); } });
  }
  /* ---------- 範圍魔法 ---------- */
  aoe(x, y, r, f) { this.mobs.slice().forEach(q => { const a = q.x - x, b = q.y - y, d = Math.hypot(a, b); if (q.st !== 'die' && d < r + q.D.r) f(q, a / (d || 1), b / (d || 1), d); }); }
  /* 冰霜新星：自己周圍一圈，凍住 */
  nova(P) {
    const p = this.p, x = p.x, y = p.y, R = 2.7 * T; SFX.magic(); this.ring(x, y, R, 0x9fe0ff); this.time.delayedCall(90, () => this.ring(x, y, R * .7, 0xffffff)); this.cameras.main.shake(130, .004);
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, s = this.add.image(x, y - 24, 'fx_ice').setScale(.26).setRotation(a - 2.4).setDepth(70001); this.tweens.add({ targets: s, x: x + Math.cos(a) * R, y: y - 24 + Math.sin(a) * R * .65, alpha: .2, duration: 340, ease: 'Quad.easeOut', onComplete: () => s.destroy() }); }
    this.aoe(x, y, R, (q, a, b) => { this.hurtMob(q, P * 1.7, a, b, 90, 3, { el: 'ice' }); this.stun(q, 1.7); });
  }
  /* 旋風術：把魔物捲到中間，連續打 */
  gale(P, x, y) {
    const R = 2.7 * T, g = this.add.graphics().setDepth(70002).setPosition(x, y), t0 = this.time.now; SFX.swing(); const draw = () => { const t = (this.time.now - t0) / 1000; g.clear(); for (let i = 0; i < 7; i++) { const w = (.42 + i * .19) * T, h = -i * 22, a = t * (13 - i) + i * 1.3; [[13, 0x2f7f6c, .55], [7, i % 2 ? 0xffffff : 0xa8f0d0, .95]].forEach(([lw, c, al]) => [0, 3.14].forEach(k => { g.lineStyle(lw, c, al); g.beginPath(); for (let j = 0; j <= 12; j++) { const c = a + k + j * .19, X = Math.cos(c) * w, Y = h + Math.sin(c) * w * .4; j ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.strokePath(); })); } };
    const ev = this.time.addEvent({ delay: 16, loop: true, callback: () => { draw(); this.aoe(x, y, R, (q, a, b, d) => { if (q.D.boss || d < 26) return; const v = Math.min(d, 5); if (!this.bad(q.x - a * v, q.y - b * v)) { q.x -= a * v; q.y -= b * v; } }); } });
    for (let i = 0; i < 6; i++) this.time.delayedCall(120 + i * 290, () => { if (i % 2) SFX.swing(); this.ring(x, y, R, 0xc8f5e0); for (let j = 0; j < 4; j++) this.part('fx_puff', x + rnd(-90, 90), y + rnd(-50, 20), rnd(-40, 40), -90, .4, .16, 0xd8ffee); this.aoe(x, y, R, q => { this.hurtMob(q, P * .42, 0, 0, 0, 0, { multi: 1 }); if (!q.D.boss) q.cd = Math.max(q.cd, .4); }); });
    this.time.delayedCall(1850, () => { ev.remove(); g.destroy(); });
  }
  /* 隕石雨：一大片連續落下 */
  meteor(P, x, y) {
    const R = 2.6 * T, g = this.add.graphics().setDepth(-640).setPosition(x, y); g.fillStyle(0xff7a3c, .22).fillEllipse(0, 0, R * 2, R * 1.3).lineStyle(5, 0xff9a5c, .9).strokeEllipse(0, 0, R * 2, R * 1.3); SFX.magic();
    for (let i = 0; i < 7; i++) this.time.delayedCall(250 + i * 210, () => { const a = i * 2.4, e = i ? rnd(.25, .8) : 0, X = x + Math.cos(a) * R * e, Y = y + Math.sin(a) * R * e * .65, s = this.add.image(X + 190, Y - 330, 'fx_fire').setScale(.95).setDepth(70003); this.tweens.add({ targets: s, x: X, y: Y - 18, duration: 230, ease: 'Quad.easeIn', onComplete: () => { s.destroy(); SFX.boom(); this.cameras.main.shake(110, .006); this.ring(X, Y, 1.3 * T, 0xff9a3c); for (let j = 0; j < 4; j++) this.part('fx_puff', X + rnd(-30, 30), Y - 10, rnd(-80, 80), rnd(-110, -40), .4, .2, 0xffb070); this.aoe(x, y, R, (q, c, d) => this.hurtMob(q, P * .72, c, d, 40, 0, { el: 'fire', multi: 1 })); } }); });
    this.time.delayedCall(1850, () => g.destroy());
  }
  bolt(x, y) { const g = this.add.graphics().setDepth(70002), pts = [[x, y]]; let cx = x; for (let i = 1; i < 9; i++) { cx += rnd(-26, 26); pts.push([cx, y - i * 46]); } [[12, 0x9fc8ff, .5], [5, 0xffffff, 1]].forEach(([w, c, a]) => { g.lineStyle(w, c, a); g.beginPath(); pts.forEach(([a1, b], i) => i ? g.lineTo(a1, b) : g.moveTo(a1, b)); g.strokePath(); }); this.tweens.add({ targets: g, alpha: 0, duration: 260, onComplete: () => g.destroy() }); this.ring(x, y, 60, 0xbfdcff); }
  ring(x, y, r, c) { const g = this.add.graphics().setPosition(x, y).setDepth(-600).setScale(.3); g.fillStyle(c, .35).fillEllipse(0, 0, r * 2, r * 1.3).lineStyle(6, c, .9).strokeEllipse(0, 0, r * 2, r * 1.3); this.tweens.add({ targets: g, scale: 1, alpha: 0, duration: 380, onComplete: () => g.destroy() }); }
  heal() { SFX.magic(); const p = this.p; for (let i = 0; i < 8; i++) this.part('fx_puff', p.x + rnd(-30, 30), p.y - rnd(0, 60), 0, -60, .7, .1, 0xb8f5a8); }
  hurt(d, sx, sy) {
    const p = this.p; if (p.inv > 0 || UI.busy() || this.leaving) return; d = Math.max(1, Math.round(d * (1 - guard()) * (buffed('def') ? .5 : 1) * (/guard|shell/.test(goPet()) ? .8 : 1) * (this.aidT > 0 ? .6 : 1) * rnd(.9, 1.1))); S.hp -= d; const G = GEAR[S.s] || {}, K = /guard|shell/.test(goPet()) ? 0 : 320 * (G.kb ?? 1); p.inv = p.hurt = .9 * (G.safe || 1); const a = p.x - sx, b = p.y - sy, e = Math.hypot(a, b) || 1; p.kx = a / e * K; p.ky = b / e * K; SFX.hurt(); UI.flash(); this.cameras.main.shake(140, .006); this.num(p.x, p.y - 100, d, '#ff9a8a'); UI.hud(); if (S.hp <= 0) { S.hp = 0; this.down('在冒險中倒下了'); }
  }
  down(msg) { if (this.leaving) return; this.cmd = null; this.p.path = null; this.follow = false; this.sv = null; UI.svBar(); UI.faint(msg); }
  /* ---------- 戰鬥：魔物 ---------- */
  hurtMob(m, d, dx, dy, kb, slow, o = {}) {
    if (m.st === 'die' || !this.mobs.includes(m)) return; const ch = S.a === 'gear_claw', own = !o.pet && !o.mate, cr = Math.random() < (o.cr || .08) + (ch ? .12 : 0) + (own && weapon().crit || 0); if (own && weapon().leech && S.hp < S.mhp && Math.random() < weapon().leech) { const h = Math.max(2, Math.round(S.mhp * .02)); S.hp = Math.min(S.mhp, S.hp + h); this.num(this.p.x, this.p.y - 100, '+' + h, '#a8f0a0'); UI.hud(); } if (ch && Math.random() < .2) { d *= 1.35; slow = 1.5; this.part('fx_ice', m.x, m.y - m.D.r, 0, -20, .35, .3); } if (S.a === 'gear_aqua') slow = slow || 1.2; if (S.a === 'gear_plume' && !o.pet && Math.random() < .2) { this.stun(m, .9); this.part('fx_ice', m.x, m.y - m.D.r, 0, -20, .35, .3); } const el = o.el || (!o.pet && !o.mate && weapon().el || ''), wk = el && el === m.D.weak; if (wk) d *= 1.5; else if (m.D.arm) d *= 1 - m.D.arm; if (o.stun || (!o.pet && weapon().stun && Math.random() < weapon().stun)) this.stun(m, o.stun || 1.2); d = Math.max(1, Math.round(d * rnd(.88, 1.12) * (cr ? 1.8 : 1))); m.hp -= d; m.seen = 1; m.flash = o.multi ? .04 : .12; if (!m.D.boss) { m.kx = dx * kb; m.ky = dy * kb; if (m.st === 'wind' && Math.random() < .4) { m.st = 'chase'; m.cd = .5; } } if (slow) m.slow = slow; this.num(m.x + rnd(-10, 10), m.y - m.D.r * 2.2, (wk ? '弱點 ' : '') + d + (cr ? '!' : ''), wk ? '#ff8f6a' : cr ? '#ffb03a' : m.D.arm ? '#c9d2dc' : '#ffffff'); SFX.hit(cr); this.stop = .035; this.part('fx_puff', m.x, m.y - m.D.r, 0, 0, .2, .24);
    if (m.hp <= 0) m.D.duel ? this.yield_(m) : this.kill(m); else if (m.D.boss) UI.boss(m.hp / m.D.hp, m.D.name);
  }
  /* 比試結束：對方停下來看著你，不會倒下 */
  yield_(m) { if (!this.mobs.includes(m)) return; this.mobs.splice(this.mobs.indexOf(m), 1); m.spr.clearTint().setFrame(0).setFlipX(this.p.x < m.x).setPosition(m.x, m.y + 4); m.sh.setPosition(m.x, m.y); UI.boss(0); this.cmd = null; this.p.path = null; this.p.inv = 9; this.shots.forEach(s => { s.life = 0; }); exp('fight', m.D.exp); SFX.win(); UI.toast(`${m.D.name}停下來了`, 1); this.hush = performance.now() + 1600; count(m.k); save(); }
  /* 麻痺、睡著：停在原地不能動。頭目不受影響 */
  stun(m, t) { if (m.D.boss || m.st === 'die') return; m.stun = Math.max(m.stun || 0, t); if (m.st !== 'idle') m.st = 'chase'; m.cd = Math.max(m.cd, .5); }
  kill(m) {
    const D = m.D; WILDS.gone(this, m); if (D.gold) TODAY.gold(this); if (!this.ar) TMAP.find(this, m.x, m.y, D.boss || D.tough ? .25 : .035); if (D.tough || D.gold) count('tough'); m.st = 'die'; m.t = .75; m.kx *= .5; SFX.pop(); S.kills[m.k] = (S.kills[m.k] || 0) + 1; exp('fight', D.exp); const c = rint(...D.coin); this.drop('coin', m.x, m.y, c); const lk = (goPet() === 'star' ? 1.35 : 1) * (S.a === 'gear_star' ? 1.3 : 1); D.drop.forEach(([k, r]) => { if (Math.random() < r * lk) this.drop(k, m.x, m.y, fest('drop')); });
    if (!D.tale && !S.cards[m.k] && Math.random() < (D.boss ? 1 : .1)) { S.cards[m.k] = 1; this.time.delayedCall(500, () => { UI.toast(`得到${D.name}卡片，攻擊永久 +3%`, 1); SFX.win(); }); }
    S.rq.forEach(r => { if (r.type === 'kill' && r.k === m.k) UI.toast(reqReady(r) ? `「${r.t}」完成了，回去找${VIL[r.v].name}` : `「${r.t}」${reqNow(r)}/${r.n}`, reqReady(r)); }); count('kill'); PETM.kill();
    if (D.boss && this.M.maze) { UI.boss(0); this.cameras.main.shake(400, .01); SFX.boom(); this.hush = performance.now() + 2200; MZ.won(this); } else if (D.boss) { UI.boss(0); S.gone[m.k] = S.day; if (D.gear) BOSS.gear(this, D.gear); this.mobs.forEach(q => { if (q !== m && q.add) this.kill(q); }); this.cameras.main.shake(400, .01); SFX.boom(); count(m.k); save(); this.hush = performance.now() + 2200; if (!D.tale) this.time.delayedCall(1500, () => UI.clear(m.k)); }
  }
  drop(k, x, y, n) { const o = this.add.image(x, y, k === 'coin' ? 'fx_coin' : k).setDepth(y + 1), d = DEFS[k === 'coin' ? 'fx_coin' : k]; o.setScale(d.s / d.res * .8); this.picks.push({ k, n, o, x, y, vx: rnd(-90, 90), vy: rnd(-60, 40), z: 0, vz: 220, t: 0 }); }
  picksUp(dt) { const p = this.p; this.picks = this.picks.filter(q => { q.t += dt; if (q.t < .5) { q.x += q.vx * dt; q.y += q.vy * dt; q.vz -= 800 * dt; q.z = Math.max(0, q.z + q.vz * dt); } else { const dx = p.x - q.x, dy = p.y - 30 - q.y, d = Math.hypot(dx, dy), v = Math.min(900, 260 + q.t * 420) * dt; if (d < v + 14) { q.o.destroy(); if (q.k === 'coin') SFX.coin(); else SFX.pick(); give(q.k, q.n); UI.got(q.k, q.n); return false; } q.x += dx / d * v; q.y += dy / d * v; } q.o.setPosition(q.x, q.y - q.z - 12); return true; }); }
  mob(m, dt) {
    const D = m.D, p = this.p, s = m.spr, C = D.cols, away = m.st === 'idle' && !m.seen && (Math.abs(p.x - m.x) > 9 * T || Math.abs(p.y - m.y) > 13 * T); if (away !== !!m.off) { m.off = away; s.setVisible(!away); m.sh.setVisible(!away); } if (away) return; m.t -= dt; if (m.flash > 0) m.flash -= dt; if (m.slow > 0) m.slow -= dt; let vx = m.kx, vy = m.ky; m.kx *= Math.pow(.002, dt); m.ky *= Math.pow(.002, dt); let fr = 0;
    if (m.st === 'die') { const f = Math.min(D.die - 1, Math.floor((.75 - m.t) / .55 * D.die)); s.setFrame(C * 2 + Math.max(0, f)).setAlpha(m.t < .2 ? Math.max(0, m.t / .2) : 1); this.shift(m, vx * dt, vy * dt); s.setPosition(m.x, m.y); if (m.t <= 0) { s.destroy(); m.sh.destroy(); this.mobs.splice(this.mobs.indexOf(m), 1); } return; }
    const base = D.fly ? D.fly + Math.sin(performance.now() / 170 + m.hx) * 5 : 0; if (m.stun > 0) { m.stun -= dt; m.fr += dt * 3; this.shift(m, vx * dt, vy * dt); s.setFrame(D.f8 ? 10 : 0).setPosition(m.x, m.y + 4).setDepth(m.y); m.sh.setPosition(m.x, m.y); if (m.flash > 0) s.setTintFill(0xffffff); else s.setTint(0xe6d8ff); if (Math.floor(m.fr) !== Math.floor(m.fr - dt * 3)) this.part('fx_puff', m.x + 14, m.y - D.r * 1.7, 12, -34, .7, .1, 0xc9b8ff); if (m.hp < D.hp) this.bar(this.bars, m.x, m.y - D.r * 2.1, 52, m.hp / D.hp, 0xe5533f); return; }
    const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy) || 1, far = Math.hypot(m.x - m.hx, m.y - m.hy), sp = D.spd * (m.slow > 0 ? .5 : 1), W = this.warn; m.cd -= dt; m.fr += dt * 7;
    if (m.st === 'idle') { if ((!D.calm && d < D.see * T * (S.a === 'gear_talis' && !D.boss ? .5 : 1) && (d < 2 * T || this.los(m.x, m.y, p.x, p.y))) || m.seen) { m.st = 'chase'; m.cd = Math.max(m.cd, .5); if (D.boss) { UI.boss(m.hp / D.hp, D.name); UI.toast(D.name + '出現了！', 1); SFX.roar(); } else SFX.alert(); } else { if (m.t <= 0) { m.t = rnd(1, 3); m.a = far > 90 ? Math.atan2(m.hy - m.y, m.hx - m.x) : rnd(0, 6.3); m.go = Math.random() < .6; } if (m.go) { vx += Math.cos(m.a) * sp * .4; vy += Math.sin(m.a) * sp * .4; m.fl = Math.cos(m.a) < 0; } } fr = Math.floor(m.fr * (m.go ? 1 : .4)) % (C === 5 ? 5 : 4); }
    else if (m.st === 'chase') {
      m.fl = dx < 0; fr = Math.floor(m.fr * 1.3) % (C === 5 ? 5 : 4); if (!D.boss && (far > 8 * T || d > (D.see + 4) * T)) { m.st = 'back'; m.seen = 0; } const want = D.ai === 'spit' ? 3.2 * T : 0; const k = d > want + 10 ? 1 : d < want - 30 ? -.7 : 0;
      if (d > D.r + 30) { if (this.los(m.x, m.y, p.x, p.y)) { vx += dx / d * sp * k; vy += dy / d * sp * k; } else { m.pt = (m.pt || 0) - dt; if (m.pt <= 0 || !m.path) { m.pt = .6; m.path = this.route(m.x, m.y, p.x, p.y); } const q = m.path && m.path[0]; if (q) { const a = q.x - m.x, b = q.y - m.y, e = Math.hypot(a, b) || 1; if (e < 10) m.path.shift(); vx += a / e * sp; vy += b / e * sp; } } }
      if (m.cd <= 0) this.plan(m, d, dx, dy);
    } else if (m.st === 'back') { const a = m.hx - m.x, b = m.hy - m.y, e = Math.hypot(a, b) || 1; vx += a / e * sp; vy += b / e * sp; m.fl = a < 0; fr = Math.floor(m.fr) % 4; if (e < 20) { m.st = 'idle'; m.hp = D.hp; } else if (d < 2.4 * T && !D.calm) m.st = 'chase'; }
    else if (m.st === 'wind') { fr = m.turn && m.t < m.wt * .5 && BIG[m.k] ? C + 1 : C; const f = 1 - m.t / m.wt, q = m.q; m.fl = Math.cos(q.a) < 0; if (q.k === 'line') { W.fillStyle(0xe5533f, .22); this.strip(W, m.x, m.y, q.a, q.len, q.w, 1); W.fillStyle(0xe5533f, .38); this.strip(W, m.x, m.y, q.a, q.len, q.w, f); } else if (q.k === 'circle') { W.fillStyle(0xe5533f, .22).fillEllipse(q.x, q.y, q.r * 2, q.r * 1.4).fillStyle(0xe5533f, .38).fillEllipse(q.x, q.y, q.r * 2 * f, q.r * 1.4 * f); } else BOSS.warn(this, W, m, f); if (m.t <= 0) this.act(m); }
    else if (m.st === 'rush') { const q = m.q; vx = Math.cos(q.a) * q.v; vy = Math.sin(q.a) * q.v; fr = BIG[m.k] ? C + 2 : C + 1 + Math.floor(m.fr * 2) % 2; if (d < D.r + 24) this.hurt(D.dmg, m.x, m.y); if (Math.random() < .4) this.part('fx_puff', m.x, m.y - 4, 0, -14, .3, .16, 0xcdb892); if (m.t <= 0 || this.bad(m.x + vx * .05, m.y + vy * .05)) { if (--m.n > 0) { m.st = 'chase'; m.cd = .22; } else { m.st = 'rest'; m.t = D.boss ? 1.3 : .8; } } }
    else if (m.st === 'rest') { fr = BIG[m.k] && m.t > m.hold ? C + 3 : 0; if (m.t <= 0) { m.st = 'chase'; m.cd = D.boss ? .5 : rnd(.7, 1.4); m.sw = 0; } }
    // 魔物互相推開
    this.mobs.forEach(o => { if (o === m || o.st === 'die') return; const a = m.x - o.x, b = m.y - o.y, e = Math.hypot(a, b) || 1, r = (D.r + o.D.r) * .8; if (e < r) { vx += a / e * 70; vy += b / e * 70; } }); if (m.st !== 'rush' && m.st !== 'wind' && d < D.r + 10 && p.inv <= 0 && m.st === 'chase' && m.cd < .1) this.hurt(D.dmg * .7, m.x, m.y);
    this.shift(m, vx * dt, vy * dt); s.setFrame(D.f8 && m.flash > 0 ? 8 : fr).setFlipX(m.fl).setPosition(m.x, m.y + 4 - base).setDepth(m.y); m.sh.setPosition(m.x, m.y); if (m.flash > 0) s.setTintFill(0xffffff); else if (m.slow > 0) s.setTint(0xa8d4ff); else s.clearTint();
    if (m.hp < D.hp && !D.boss) this.bar(this.bars, m.x, m.y - D.r * 2.1, 52, m.hp / D.hp, 0xe5533f);
    if (D.tough) { const g = this.bars, x = m.x, y = m.y - D.r * 2.1 - 12; [[0x5a3318, 3], [0xffd24a, 0]].forEach(([c, e]) => g.fillStyle(c, 1).fillPoints([[-15 - e, 2 + e], [-17 - e, -13 - e * 1.6], [-8, -6 - e], [0, -17 - e * 1.6], [8, -6 - e], [17 + e, -13 - e * 1.6], [15 + e, 2 + e]].map(([a, b]) => ({ x: x + a, y: y + b })), true)); }   // 強壯的魔物頭上有小皇冠
  }
  strip(g, x, y, a, len, w, f) { const c = Math.cos(a), s = Math.sin(a), l = len * f, nx = -s * w, ny = c * w; g.fillPoints([{ x: x + nx, y: y + ny }, { x: x + c * l + nx, y: y + s * l + ny }, { x: x + c * l - nx, y: y + s * l - ny }, { x: x - nx, y: y - ny }], true); }
  shift(m, dx, dy) { if (!this.bad(m.x + dx, m.y)) m.x += dx; if (!this.bad(m.x, m.y + dy)) m.y += dy; }
  bar(g, x, y, w, f, c) { g.fillStyle(0x3a2417, 1).fillRoundedRect(x - w / 2 - 2, y - 5, w + 4, 10, 5); if (f > .02) g.fillStyle(c, 1).fillRoundedRect(x - w / 2, y - 3, Math.max(4, w * clamp(f, 0, 1)), 6, 3); }
  /* 決定下一招：先預告範圍，再出手 */
  plan(m, d, dx, dy) {
    const D = m.D, a = Math.atan2(dy, dx), w = (k, t, q) => { SFX.growl(/slime|lava|jelly|mush|deer|beetle|shroom|bee|hen|duck/.test(m.k) ? 'slime' : /wolf|snow|shade|fox|dawn|ferret/.test(m.k) ? 'wolf' : 'boar'); m.st = 'wind'; m.t = m.wt = t; m.q = { k, a, ...q }; }, A = D.ai; if (!m.n) m.n = 1; const low = m.hp < D.hp * .5;
    if (A === 'hop' && d < 1.9 * T) w('line', .55, { len: 1.5 * T, w: 24, v: 330, dur: .28 }); else if (A === 'pounce' && d < 3 * T) w('line', .5, { len: 2.9 * T, w: 26, v: 560, dur: .33 }); else if (A === 'charge' && d < 4.4 * T) w('line', .75, { len: 4.4 * T, w: 34, v: 520, dur: .54 });
    else if (A === 'spit' && d < 5.2 * T) { if (d < 1.6 * T) w('line', .5, { len: 1.6 * T, w: 26, v: 350, dur: .28 }); else w('spit', .5, {}); }
    else if (A === 'spore' && d < 2.2 * T) w('circle', .8, { x: m.x, y: m.y, r: 1.75 * T, soft: 1 });
    else if (A === 'king') { m.sw = (m.sw || 0) + 1; m.turn = (m.turn || 0) + 1; if (m.n > 1) w('line', .4, { len: 6 * T, w: 48, v: 640, dur: .6 }); else if (m.turn % 3 === 0) w('circle', .95, { x: m.x, y: m.y, r: 2.5 * T, stomp: 1 }); else { m.n = low ? 3 : 2; w('line', .8, { len: 6 * T, w: 48, v: 600, dur: .62 }); } }
    else if (A === 'mist' && d < 3 * T) w('circle', .9, { x: m.x, y: m.y, r: 2 * T, soft: 1, mist: 1 });
    else if (A === 'mush') { const t = m.turn = (m.turn || 0) + 1; if (t % 3 === 0) w('ring', .8, { n: low ? 14 : 10 }); else if (t % 3 === 1) w('circle', .95, { x: this.p.x, y: this.p.y, r: 1.6 * T }); else w('circle', 1, { x: m.x, y: m.y, r: 2.7 * T, soft: 1, stomp: 1 }); }
    /* 背鈴蟹：橫著衝兩次（沒力氣時三次）、用大鉗子砸、被鈴聲嚇到時震出一圈聲波 */
    else if (A === 'crab') { const t = m.turn = (m.turn || 0) + 1; if (m.n > 1) w('line', .42, { len: 5 * T, w: 48, v: 640, dur: .5 }); else if (t % 4 === 0) { SFX.toll(1); w('ring', .95, { n: low ? 16 : 12 }); } else if (t % 4 === 2) w('circle', .9, { x: this.p.x, y: this.p.y, r: 1.7 * T }); else { m.n = low ? 3 : 2; w('line', .75, { len: 5 * T, w: 48, v: 600, dur: .54 }); } }
    /* 提燈水母：一圈光點、追著人的光、掃過來的觸手，快沒力氣時光點變多、光會連落兩次 */
    else if (A === 'jelly') { const t = m.turn = (m.turn || 0) + 1; if (m.n > 1 || t % 3 === 1) { m.n = low ? m.n > 1 ? 1 : 2 : 1; w('circle', m.n > 1 || low ? .8 : 1, { x: this.p.x, y: this.p.y, r: 1.6 * T, soft: 1 }); } else if (t % 3 === 2) w('ring', .8, { n: low ? 14 : 10 }); else w('line', .75, { len: 5 * T, w: 46, v: 520, dur: .62 }); }
    else if (A === 'dawn') { const t = m.turn = (m.turn || 0) + 1; if (m.n > 1) w('line', .38, { len: 4.6 * T, w: 34, v: 700, dur: .4 }); else if (t % 3 === 0) w('ring', .8, { n: 8 }); else { m.n = low ? 3 : 2; w('line', .65, { len: 4.6 * T, w: 34, v: 660, dur: .42 }); } }
    else if (A === 'yeti' || A === 'golem') BOSS.plan(this, m, d, w, low); else if (A === 'shade') { m.turn = (m.turn || 0) + 1; if (m.n > 1) w('line', .3, { len: 4.6 * T, w: 38, v: 760, dur: .38 }); else if (m.turn % 4 === 0) w('circle', .8, { x: this.p.x, y: this.p.y, r: 1.7 * T, warp: 1 }); else if (m.turn % 4 === 2) w('ring', .7, {}); else { m.n = low ? 4 : 3; w('line', .55, { len: 4.6 * T, w: 38, v: 720, dur: .4 }); } } else m.cd = .25;
  }
  act(m) {
    const q = m.q, D = m.D, p = this.p; if (q.k === 'line') { m.st = 'rush'; m.t = q.dur; SFX.roll(); return; } m.st = 'rest'; m.t = D.boss ? 1.1 : .9; m.n = 0; m.hold = m.t - .5; if (D.ai === 'yeti' || D.ai === 'golem') BOSS.act(this, m);
    if (q.k === 'spit') { SFX.magic(); this.shoot(D.shot, m.x, m.y - 24, p.x, p.y - 34, D.dmg, { foe: 1, v: 250, life: 2.2 }); }
    else if (q.k === 'circle') { if (q.mist) { SFX.ting(); this.mobs.forEach(o => { if (o !== m && o.st !== 'die' && !o.D.boss && o.hp < o.D.hp && Math.hypot(o.x - m.x, o.y - m.y) < 4.5 * T) { const n = Math.min(o.D.hp - o.hp, Math.round(o.D.hp * .2)); o.hp += n; this.num(o.x, o.y - o.D.r * 2.2, '+' + n, '#a8f0a0'); } }); if (Math.hypot(p.x - q.x, (p.y - q.y) * 1.35) < q.r + 8) p.chill = 2; } if (q.warp) { this.part('fx_puff', m.x, m.y - 30, 0, 0, .4, .6, 0x6a4b9c); if (!this.bad(q.x, q.y)) { m.x = q.x; m.y = q.y; } } if (q.soft) { SFX.magic(); this.ring(q.x, q.y, q.r, 0xb8f06a); } else { SFX.boom(); this.cameras.main.shake(220, .009); this.ring(q.x, q.y, q.r, 0xff8a5c); } if (Math.hypot((p.x - q.x), (p.y - q.y) * 1.35) < q.r + 8) this.hurt(D.dmg * 1.2, q.x, q.y); if (q.stomp && D.adds !== 0 && m.hp < D.hp * .65 && this.mobs.length < 4) for (let i = 0; i < 2; i++) { const o = this.mkMob(D.adds || 'slime', m.x + (i ? 130 : -130), m.y + 60); if (this.bad(o.x, o.y)) { o.x = m.x; o.y = m.y; } o.seen = 1; o.add = 1; this.mobs.push(o); } }
    else if (q.k === 'ring') { SFX.magic(); const N = q.n || 10; for (let i = 0; i < N; i++) { const a = i / N * 6.283; this.shoot(q.fx || 'fx_ice', m.x, m.y - 30, m.x + Math.cos(a) * 99, m.y - 30 + Math.sin(a) * 99, D.dmg * .7, { foe: 1, v: 230, life: 2.4, tint: q.fx ? 0 : D.tint || 0xc9a0ff }); } }
  }
  /* ---------- 收服與夥伴 ---------- */
  /* 捕捉成功率：HP 越低越高 */
  tameRate(m) { return clamp(m.D.tame * (S.hat === 'hat_slime' ? 1.35 : 1) * (1 + (1 - m.hp / m.D.hp) * 1.7) * (1 + (lv('tame') - 1) * .07), 0, .97); }
  snack() {
    const p = this.p, m = (this.cmd && this.cmd.k === 'mob' && this.cmd.m.st !== 'die' && this.cmd.m) || this.near(p.x, p.y, 4 * T); if (!m) return UI.toast('靠近魔物再丟零食'); if (m.D.boss) return UI.toast('頭目對零食沒興趣'); if (S.pets.length >= petMax()) return UI.toast(petMax() < BARN_N[3] ? '魔物小屋住滿了，可以到小屋裡花錢擴建' : '魔物小屋住滿了', 1); if (!has('it_snack')) return UI.toast('捕捉要用寵物零食，雜貨攤有賣，爐灶也能做', 1);
    take('it_snack'); UI.skills(); this.cmd = null; p.path = null; this.turn(m.x, m.y); this.pose(.3); const s = this.add.image(p.x, p.y - 60, 'it_snack').setScale(.3).setDepth(70001); SFX.swing();
    this.tweens.add({ targets: s, x: m.x, y: m.y - 20, duration: 320, onComplete: () => { s.destroy(); if (m.st === 'die') return; exp('tame', 3); const r = this.tameRate(m); if (Math.random() < r) { WILDS.gone(this, m); if (m.D.gold) TODAY.gold(this); const n = MOBS[m.k].name + (S.pets.filter(q => q.k === m.k).length + 1); (S.tm = S.tm || {})[m.k] = 1; S.pets.push({ k: m.k, n, f: m.D.tough || m.D.gold ? 3 : 1, job: 'rest', day: 0, bag: {} }); if (S.go < 0) { S.go = S.pets.length - 1; S.pets[S.go].job = 'go'; } for (let i = 0; i < 6; i++) this.part('fx_heart', m.x + rnd(-30, 30), m.y - rnd(20, 60), 0, -70, .9, .5); m.spr.destroy(); m.sh.destroy(); this.mobs.splice(this.mobs.indexOf(m), 1); SFX.love(); UI.toast(`${n}成為夥伴了！${S.go === S.pets.length - 1 ? '會跟著你走，點牠可以叫牠回小屋' : '已經先回魔物小屋了'}`, 1); if (S.go === S.pets.length - 1) this.pets.push(this.mkPet(S.pets[S.go], m.x, m.y, 1)); count('tame'); save(); } else { this.num(m.x, m.y - 80, '沒成功', '#ffd6a8'); SFX.no(); m.seen = 1; } } });
  }
  /* 點農場上的魔物：收牠產的東西，順便摸摸 */
  petTap(o, pat) {
    if (o.p === S.pets[S.go] && !pat) return UI.petMenu(o);
    const p = o.p, k = Object.keys(p.bag || {}).reverse().find(q => p.bag[q]); if (!k && p.day) return UI.barn(S.pets.indexOf(p)); o.sk = 1; if (k) { petTake(p); this.lift(k, { x: o.x, y: o.y }); if (o.pk) { o.pk.destroy(); o.pk = null; } }
    if (!p.day) { p.day = 1; const a = p.f; PETM.up(p, 1 + catUp()); exp('tame', 3); for (let i = 0; i < 4; i++) this.part('fx_heart', o.x + rnd(-24, 24), o.y - rnd(30, 60), 0, -60, .8, .4); const h = HELP.find(q => q[0] === p.f); if (h && p.f > a) UI.toast(`${p.n}好感 ${p.f}，會幫忙${h[1]}了！到魔物小屋選「農耕」`, 1); } SFX.love(); this.tag(o); save();
  }
  /* 叫跟著自己的魔物回小屋 */
  petHome(o) {
    const p = o.p, i = S.pets.indexOf(p); if (i < 0 || i !== S.go) return; S.go = -1; p.job = 'rest'; for (let j = 0; j < 5; j++) this.part('fx_heart', o.x + rnd(-24, 24), o.y - rnd(20, 60), 0, -60, .8, .4);
    this.goPets(); if (this.mapId === 'barn') { this.penPets(); const n = this.pets.find(q => q.p === p); if (n && !this.bad(o.x, o.y)) { n.x = o.x; n.y = o.y; } } SFX.love(); save(); UI.toast(this.mapId === 'barn' ? `${p.n}留在小屋休息了` : `${p.n}先回魔物小屋了`, 1);
  }
  /* 農場只看得到正在下田的；其他都在小屋裡，晚上和雨天全部回小屋 */
  penPets() {
    const farm = this.mapId === 'farm'; if (!farm && this.mapId !== 'barn') return; this.pets = this.pets.filter(o => { if (!o.go) [o.spr, o.sh, o.pk, o.tg].forEach(q => q && q.destroy()); return o.go; });
    S.pets.forEach((p, i) => { if (i === S.go || petOut(p) !== farm) return; const at = stall(i), o = this.mkPet(p, at[0] * T, (at[1] + .12) * T, 0); this.pets.push(o); if (!farm) { o.t = rnd(0, 2.5); o.tg = this.add.text(o.x, o.y + 20, '', { resolution: 2, fontFamily: FONT, fontStyle: 'bold', fontSize: '23px', color: '#fff3d0', stroke: '#3a2417', strokeThickness: 6 }).setOrigin(.5).setDepth(79000); this.tag(o); } });
  }
  /* 農田擴建：舊的地面圖丟掉重畫，人站在原地 */
  fieldUp() { const p = this.p; this.backAt = { map: 'farm', x: p.x, y: p.y, face: p.face, flip: p.flip }; this.after = () => { SFX.win(); UI.toast(`農田變大了！現在有 ${FIELD.w * FIELD.h} 格`, 1); }; this.go('farm'); }
  /* 小屋擴建：重新進門，看看變大的屋子 */
  barnGrow() { const p = this.p; if (this.mapId !== 'barn') return UI.toast(`魔物小屋變大了！可以住 ${petMax()} 隻`, 1); this.backAt = { map: 'barn', x: p.x, y: p.y, face: p.face, flip: p.flip }; this.after = () => { SFX.win(); UI.toast(`魔物小屋變大了！可以住 ${petMax()} 隻`, 1); }; this.go('barn'); }
  /* 回到農場：下田的魔物把你不在時的份補上 */
  petTime() { S.pets.forEach(p => { if (p.job !== 'farm') return; const t = { ...petDay(p).log }; petCatch(p); if (petDay(p).n > Object.values(t).reduce((a, n) => a + n, 0)) this.petRe = 1; }); if (this.petRe) { this.petRe = 0; for (const id in this.cells) this.cell(id); for (const id in S.plots) this.cell(id); for (const id in this.trs) this.treeSpr(id); } }
  /* 下田：走到那一格，做一下，那一格就變了 */
  petWork(o, dt) {
    let j = o.jb; if (!j) { if (o.cd > 0 || !petOut(o.p) || !petLeft(o.p)) return null; j = o.jb = petTask(o.p, o.x / T, o.y / T, this.pets.map(q => q.jb && q.jb.id).filter(Boolean)); if (!j) { o.cd = 1.5; return null; } j.t = 18; }
    if (!petCan(o.p, j)) { o.jb = null; o.cd = .2; return null; }
    const dx = j.x * T - (o.x < j.x * T ? 20 : -20) - o.x, dy = j.y * T + 14 - o.y, d = Math.hypot(dx, dy); j.t -= dt; if (d > 10 && j.t > 0 && !j.on) { const v = Math.min(d * 5, clamp(o.D.spd * 1.1, 80, 125)); return [dx / d * v, dy / d * v]; }
    if (!j.on) { j.on = 1; j.w8 = .55; o.a = .5; o.fl = j.x * T < o.x; } j.w8 -= dt; if (j.w8 > 0) return [0, 0];
    const it = petDo(o.p, j), X = j.x * T, Y = j.y * T, c = { 澆水: 0x7cc4ea, 播種: 0xd9b06a, 除草翻土: 0xb98850 }[j.w]; petDay(o.p).t = Math.max(petDay(o.p).t, S.min); o.jb = null; o.hx = o.x; o.hy = o.y; o.cd = rnd(.5, 1.1);
    if (j.w === '摘果子') this.treeSpr(j.id); else this.cell(j.id); if (it) this.pop(it, X, Y - 20); else for (let i = 0; i < 5; i++) this.part('fx_puff', X + rnd(-20, 20), Y - 20, rnd(-20, 20), c === 0x7cc4ea ? 70 : -30, .35, .08, c); UI.hot(); return [0, 0];
  }
  /* 換了一起冒險的夥伴：馬上換過來 */
  goPets() { const q = S.pets[S.go], o = this.pets.find(o => o.go); if (this.M.room || (o && o.p === q)) return; if (o) { [o.spr, o.sh].forEach(a => a.destroy()); this.pets.splice(this.pets.indexOf(o), 1); } if (q) this.pets.push(this.mkPet(q, this.p.x - 40, this.p.y + 10, 1)); }
  tag(o) { if (o.tg && o.tg.scene) o.tg.setText(`${o.p.n}　♥${o.p.f}`); }
  /* 飼料槽：選一種飼料，餵今天還沒吃的 */
  feedAll(k) {
    const L = S.pets.filter(p => !p.fed); if (!L.length) return; let n = 0, up = 0;
    L.forEach(p => { const a = p.f; if (!petFeed(p, k)) return; n++; up += p.f - a; const o = this.pets.find(q => q.p === p); if (o) { o.sk = 1; this.tag(o); for (let i = 0; i < 3; i++) this.part('fx_heart', o.x + rnd(-24, 24), o.y - rnd(30, 60), 0, -60, .8, .4); } });
    if (!n) return SFX.no(); this.trough(); SFX.sow(); SFX.love(); save(); UI.toast(n < L.length ? `餵了 ${n} 隻，${ITEMS[k].name}不夠了` : `${n} 隻都吃飽了` + (ITEMS[k].more ? '，明天會產更多' : up ? '，好感提高了' : ''), 1);
  }
  /* 今天餵過就是滿的，隔天又空了 */
  trough() { if (this.mapId !== 'barn') return; const k = 'o_trough' + (S.pets.some(p => p.fed) ? 1 : 0); if (this.tro && this.tro.scene) this.tro.destroy(); this.tro = this.put(k, 5.95 * T, 3.98 * T); }
  takeAll() { const n = S.pets.reduce((a, p) => a + bagN(p), 0); if (!n) return UI.toast('今天的東西都收下了，明天再來看看'); S.pets.forEach(petTake); this.pets.forEach(o => { if (o.pk) { o.pk.destroy(); o.pk = null; } }); SFX.pick(); save(); UI.toast(`收下 ${n} 個產物`, 1); }
  /* 附近有水，或正在下雨 */
  wet(x, y) { if (this.M.lava) return false; if (S.wx !== 'sun' && !this.M.indoor && !this.M.dark) return true; const i = Math.floor(x / T), j = Math.floor(y / T); for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if ((this.M.g[j + b] || [])[i + a] === 'w') return true; return false; }
  petsUp(dt) {
    if (this.aidT > 0) this.aidT -= dt;
    const p = this.p, night = S.min >= 20 * 60 || S.min < 5 * 60, c0 = this.cmd && this.cmd.k === 'pet' && this.cmd.o, tagged = c0 || this.pets.reduce((a, o) => { const d = Math.hypot(o.x - p.x, o.y - p.y); return !o.go && d < 2.4 * T && (!a || d < a.d) ? { o, d } : a; }, null); this.pets.forEach(o => {
      let vx = 0, vy = 0; o.t -= dt; o.cd -= dt; if (o.sk > 0) o.sk -= dt; const D = o.D, A = D.pet, live = q => q.st !== 'die' && !(q.stun > 0); let nap = 0;
      if (o.go) {
        const L = this.mobs.filter(q => q.st !== 'die' && q.st !== 'idle' && Math.hypot(q.x - o.x, q.y - o.y) < 4 * T), m = huntable(this.mapId) && ((this.cmd && this.cmd.k === 'mob' && this.cmd.m.st !== 'die' && this.cmd.m) || L.find(live) || L[0]), fast = A === 'splash' && this.wet(o.x, o.y) ? 2 : 1, far = A === 'sting';
        let tx = p.x + (p.flip ? -58 : 58), ty = p.y + 10, stop = 14; if (m) { tx = m.x + (o.x < m.x ? -1 : 1) * (far ? 2.6 * T : m.D.r + 20); ty = m.y; stop = far ? 24 : 10; }
        const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy), dm = (3 + D.dmg * .45 + o.p.f + lv('fight') * .4) * (1 + o.p.f * .04), s = m && m.x < o.x ? -1 : 1; if (Math.hypot(p.x - o.x, p.y - o.y) > 8 * T) { o.x = p.x; o.y = p.y; }
        if (d > stop) { const v = Math.min(d * 5, 235 * (fast > 1 ? 1.5 : 1)); vx = dx / d * v; vy = dy / d * v; }
        if (m && o.cd <= 0 && d < stop + (far ? 70 : 4)) { o.cd = (A === 'crow' ? .5 : 1.3) / fast; o.a = .3; o.fl = s < 0; if (far) { SFX.swing(); this.shoot('fx_sting', o.x, o.y - 44, m.x, m.y - m.D.r * .6, dm, { s: .6, hit: { pet: 1, stun: Math.random() < .3 ? 1.6 : 0 } }); } else this.hurtMob(m, A === 'crow' ? dm * .45 : dm, s, 0, A === 'bell' ? 300 : A === 'crow' ? 40 : 90, A === 'splash' || A === 'slow' ? 1.6 : 0, { pet: 1, cr: A === 'fang' ? .3 : 0 }); if (A === 'splash') for (let i = 0; i < 3; i++) this.part('fx_puff', m.x + rnd(-14, 14), m.y - 10, rnd(-40, 40), -60, .35, .08, 0x7cc4ea); }
        o.mv = (o.mv == null ? 2 : o.mv) - dt; if (m && o.mv <= 0 && m.st !== 'idle' && PETM.rank(o.p) && Math.hypot(m.x - o.x, m.y - o.y) < 3.2 * T) PETM.cast(this, o, m);
        o.ab = (o.ab == null ? 3 : o.ab) - dt; if (o.ab <= 0) {
          if (A === 'bell' && S.hp < S.mhp * .75 && S.hp > 0) { o.ab = 10; o.sk = 1; const n = 6 + o.p.f * 2; S.hp = Math.min(S.mhp, S.hp + n); this.num(p.x, p.y - 100, '+' + n, '#a8f0a0'); SFX.love(); this.heal(); UI.hud(); }
          else if ((A === 'spore' || A === 'star') && this.M.dungeon && L.some(q => live(q) && !q.D.boss)) { o.ab = 9; o.sk = 1.1; SFX.magic(); this.ring(o.x, o.y, 2.6 * T, A === 'spore' ? 0xb8f06a : 0xc9a0ff); L.forEach(q => { if (Math.hypot(q.x - o.x, q.y - o.y) < 3 * T) { this.stun(q, A === 'spore' ? 2.4 : 1.5); if (A === 'star') this.hurtMob(q, dm * .6, 0, 0, 0, 0, { pet: 1 }); } }); }
          else if (A === 'dig' && this.M.dungeon && !m && Math.hypot(vx, vy) > 60) { o.ab = rnd(16, 28); const n = S.dig && Math.floor(S.dig / 10) === S.day ? S.dig % 10 : 0; if (n < 5) { S.dig = S.day * 10 + n + 1; const r = Math.random(), k = r < .12 + o.p.f * .02 ? 'it_truffle' : r < .42 ? 'it_root' : r < .7 ? 'it_mushroom' : 'it_ore'; o.a = .5; SFX.rustle(); for (let i = 0; i < 4; i++) this.part('fx_puff', o.x, o.y, rnd(-50, 50), -40, .4, .12, 0xb98850); this.drop(k, o.x, o.y, 1); if (k === 'it_truffle') UI.toast(`${o.p.n}挖到松露了！`, 1); } }
          else o.ab = .5; }
      } else if (night && D.f8) nap = 1;
      else if (this.mapId === 'barn') {   // 屋裡：挑個地方慢慢走過去，停一下，再走
        const near = Math.hypot(p.x - o.x, p.y - o.y), here = this.cmd && this.cmd.o === o;
        if (o.t <= 0 && !o.to && !here) { for (let i = 0; i < 8 && !o.to; i++) { const x = rnd(1.6, this.M.w - 1.6) * T, y = rnd(4.6, this.M.h - 2.5) * T; if (!this.bad(x, y) && this.los(o.x, o.y, x, y) && !this.pets.some(q => q !== o && Math.hypot(q.x - x, (q.y - y) * 1.4) < 1.3 * T)) o.to = { x, y, t: 7 }; } o.t = o.to ? 0 : 1; o.v = clamp(D.spd * .62, 38, 76); if (D.f8 && Math.random() < .2) o.sk = 1; }
        if (o.to) { const dx = o.to.x - o.x, dy = o.to.y - o.y, d = Math.hypot(dx, dy); o.to.t -= dt; if (here || d < 8 || o.to.t <= 0 || near < 46) { o.to = null; o.t = rnd(1, 5); } else { vx = dx / d * o.v; vy = dy / d * o.v; } }
        this.pets.forEach(q => { const a = o.x - q.x, b = (o.y - q.y) * 1.3, e = Math.hypot(a, b), r = (D.r + q.D.r) * .95; if (q !== o && !q.go && e < r) { const f = (r - e) * 2.4; vx += (e ? a / e : 1) * f; vy += (e ? b / e : 0) * f; } }); if (this.bad(o.x + vx * dt, o.y)) vx = 0; if (this.bad(o.x, o.y + vy * dt)) vy = 0;
      }
      else {
        const near = Math.hypot(p.x - o.x, p.y - o.y), wk = o.work && this.petWork(o, dt); if (wk) { [vx, vy] = wk; o.w = null; o.t = 1; } else if (o.t <= 0) { o.t = rnd(1.5, 4); o.w = Math.random() < (o.work ? .8 : .5) ? rnd(0, 6.3) : null; if (D.f8 && Math.random() < .12) o.sk = 1; if (Math.hypot(o.x - o.hx, o.y - o.hy) > (o.work ? 150 : 60)) o.w = Math.atan2(o.hy - o.y, o.hx - o.x); }
        if (wk) { /* 工作中 */ } else if (A === 'bell' && o.p.f >= 6 && near < 3.5 * T && near > 62) { vx = (p.x - o.x) / near * 80; vy = (p.y - o.y) / near * 80; } else if (o.w != null && near > 40) { vx = Math.cos(o.w) * 26; vy = Math.sin(o.w) * 26; }
      }
      o.x += vx * dt; o.y += vy * dt; if (Math.abs(vx) > 6) o.fl = vx < 0; const mv = Math.hypot(vx, vy) > 8, bald = shorn(o.p); o.fr += dt * (mv ? 8 : 3); if (o.a > 0) o.a -= dt; const up = nap ? 0 : D.fly ? D.fly + Math.sin(performance.now() / 170 + o.hx) * 5 : bald && mv ? Math.abs(Math.sin(o.fr)) * 5 : 0;
      o.spr.setPosition(o.x, o.y + 4 - up).setDepth(o.y).setFlipX(!!o.fl).setFrame(nap ? 10 : bald ? 7 : o.a > 0 ? D.cols + 1 : o.sk > 0 && D.f8 ? 7 : Math.floor(o.fr) % (mv || D.cols === 5 ? 4 : 1)); o.sh.setPosition(o.x, o.y); if (o.tg) o.tg.setPosition(o.x, o.y + 20).setVisible(o === (tagged && tagged.o || tagged)); if (o.pk) o.pk.setPosition(o.x, o.y - o.spr.displayHeight * .86 - 12 - up + Math.sin(performance.now() / 260 + o.hx) * 3).setDepth(79000);
    });
  }
  /* 同行的居民：跟著走，看到魔物會幫忙 */
  mateOn(v) { const at = this.npcs.find(o => o.v === v); if (at) { this.npcs.splice(this.npcs.indexOf(at), 1); [at.spr, at.sh, at.mk].forEach(q => q.destroy()); } this.npc(v, at ? [at.x / T, at.y / T] : [this.p.x / T + .7, this.p.y / T - .1]); const o = this.mate = this.npcs.pop(); Object.assign(o, { cd: 1, hc: 3, a: 0, w: 0, f: 0 }); o.mk.setText(''); }
  mateOff() { const o = this.mate; if (!o) return; this.mate = null; [o.spr, o.sh, o.mk].forEach(q => q.destroy()); const v = o.v, a = v !== S.spouse && npcAt(v, this.mapId); if (a) this.npc(v, a); else if (this.mapId === 'farm' && v === S.spouse) this.npc(v, [7.2, 7.6]); }
  mateUp(dt) {
    const o = this.mate, p = this.p; if (!o) return; const K = MATE[o.v], h = hearts(o.v), dmg = K.d * (1 + h * .07) + lv('fight') * .7; o.cd -= dt; o.hc -= dt; if (o.a > 0) o.a -= dt;
    const m = huntable(this.mapId) && ((this.cmd && this.cmd.k === 'mob' && this.cmd.m.st !== 'die' && this.cmd.m) || this.mobs.find(q => q.st !== 'die' && q.st !== 'idle' && Math.hypot(q.x - o.x, q.y - o.y) < 5 * T)), far = K.a !== 'hit';
    let tx = p.x + (p.flip ? -20 : 20) + (p.face === 2 ? (p.flip ? -46 : 46) : 44), ty = p.y - 16, stop = 12; if (m) { const s = o.x < m.x ? -1 : 1; tx = m.x + s * (far ? 3 * T : m.D.r + 26); ty = m.y + (far ? 6 : 0); stop = far ? 26 : 12; }
    if (Math.hypot(p.x - o.x, p.y - o.y) > 8 * T) { o.x = p.x; o.y = p.y; } const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy); let vx = 0, vy = 0; if (d > stop) { const v = Math.min(d * 5, 245); vx = dx / d * v; vy = dy / d * v; }
    if (m && o.cd <= 0 && d < stop + (far ? 90 : 26)) { o.cd = K.cd; o.a = .28; o.f = 8; o.fl = m.x > o.x; const e = Math.hypot(m.x - o.x, m.y - o.y) || 1, ux = (m.x - o.x) / e, uy = (m.y - o.y) / e; if (far) { SFX.magic(); this.shoot(K.a, o.x + ux * 22, o.y - 44, m.x, m.y - m.D.r * .6, dmg, { slow: K.slow || 0, s: .3 }); } else { SFX.swing(); this.arc(o.x + ux * 34, o.y - 30 + uy * 24, Math.atan2(uy, ux), .9, K.c); this.hurtMob(m, dmg, ux, uy, o.v === 'dune' ? 260 : 120, 0, { mate: 1 }); } }
    if (K.heal && o.hc <= 0 && S.hp < S.mhp * .7) { o.hc = 9; const n = Math.round(12 + S.mhp * .1); S.hp = Math.min(S.mhp, S.hp + n); this.num(p.x, p.y - 100, '+' + n, '#a8f0a0'); this.heal(); UI.hud(); }
    o.x += vx * dt; o.y += vy * dt; const mv = Math.hypot(vx, vy) > 24; if (mv && o.a <= 0) { if (Math.abs(vx) > Math.abs(vy) * .9) { o.f = 8; o.fl = vx > 0; } else { o.f = vy > 0 ? 0 : 4; o.fl = false; } o.w += dt * 9; } else if (!mv) o.w = 0;
    o.spr.setFrame(o.f + Math.floor(o.w) % 4).setFlipX(!!o.fl).setPosition(o.x + (o.a > .14 ? (o.fl ? 8 : -8) : 0), o.y).setDepth(o.y); o.sh.setPosition(o.x, o.y - 3);
  }
  npcUp(dt) { const p = this.p; this.npcs.forEach(o => { o.t += dt; const d = Math.hypot(p.x - o.x, p.y - o.y); if (!o.one) { let f = 0, fl = false; if (d < 1.8 * T) { const dx = p.x - o.x, dy = p.y - o.y; if (Math.abs(dx) > Math.abs(dy)) { f = 8; fl = dx > 0; } else f = dy > 0 ? 0 : 4; } o.spr.setFrame(f).setFlipX(fl); } if ((o.mt = (o.mt || 0) - dt) <= 0) { o.mt = .5; const mk = NPC.mark(o.v); if (o.mk.text !== mk) o.mk.setText(mk); } o.mk.y = o.y - 122 + Math.sin(o.t * 4) * 4; }); }
  /* ---------- 地圖探索 ---------- */
  see() { const W = Math.ceil(this.M.w / 2), H = Math.ceil(this.M.h / 2), x = this.p.x / T / 2, y = this.p.y / T / 2; let c = 0; for (let j = Math.floor(y - 2.6); j <= y + 2.6; j++) for (let i = Math.floor(x - 2.6); i <= x + 2.6; i++) if (i >= 0 && j >= 0 && i < W && j < H && this.fog[j * W + i] === '0') { this.fog[j * W + i] = '1'; c = 1; } if (c) S.fog[this.mapId] = this.fog.join(''); }
  /* ---------- 效果 ---------- */
  part(k, x, y, vx, vy, t, s, c) { const o = this.add.image(x, y, k).setDepth(70000).setScale(s); if (c) o.setTint(c); this.fx.push({ o, vx, vy, t, m: t }); }
  fxUp(dt) { this.fx = this.fx.filter(f => { f.t -= dt; if (f.t <= 0) { f.o.destroy(); return false; } f.o.x += f.vx * dt; f.o.y += f.vy * dt; f.o.setAlpha(f.t / f.m); return true; }); }
  num(x, y, t, c) { const o = this.add.text(x, y, t, { resolution: 2, fontFamily: FONT, fontStyle: 'bold', fontSize: '28px', color: c, stroke: '#3a2417', strokeThickness: 7 }).setOrigin(.5).setDepth(90003); this.tweens.add({ targets: o, y: y - 42, alpha: { from: 1, to: 0 }, duration: 800, ease: 'Cubic.out', onComplete: () => o.destroy() }); }
  pop(k, x, y) { const d = DEFS[k], o = this.add.image(x, y, k).setDepth(70002).setScale(d.s / d.res); this.tweens.add({ targets: o, y: y - 60, alpha: { from: 1, to: 0 }, duration: 700, onComplete: () => o.destroy() }); }
  marks(dt) {
    if (huntable(this.mapId)) { const p = this.p, c = this.cmd, m = (c && c.k === 'mob' && c.m.st !== 'die' && c.m) || this.near(p.x, p.y, 4 * T), on = m && !m.D.boss && m.st !== 'die' && has('it_snack') && S.pets.length < petMax(); if (!this.tmT || !this.tmT.scene) this.tmT = this.add.text(0, 0, '', { resolution: 2, fontFamily: FONT, fontStyle: 'bold', fontSize: '19px', color: '#ffe9a8', stroke: '#3a2417', strokeThickness: 5 }).setOrigin(.5).setDepth(80002); this.tmT.setVisible(!!on); if (this.tmOn !== !!on) { this.tmOn = !!on; const b = document.querySelector('#skills .tame'); if (b) b.classList.toggle('on', this.tmOn); } if (on) { const t = `捕捉 ${Math.round(this.tameRate(m) * 100)}%`; if (this.tmT.text !== t) this.tmT.setText(t); this.tmT.setPosition(m.x, m.y - m.D.r * 2.1 - 20); } }
    for (const id in this.trs) { const L = this.trs[id], p = this.p, a = p.y < L.y && p.y > L.y - 135 && Math.abs(p.x - L.x) < 62 ? .45 : 1; if (L.a !== a) { L.a = a; L.forEach((o, i) => i && o.setAlpha(a)); } }
    const g = this.mark, q = this.pg; if (q) { q.t -= dt; if (q.t <= 0) this.pg = null; else { const f = 1 - q.t / .4; g.lineStyle(4, q.c, 1 - f).strokeEllipse(q.x, q.y, q.r * 2 * (1.5 - f * .5), q.r * 1.3 * (1.5 - f * .5)); } }
    if (this.mapId === 'farm') {
      const mt = Math.floor(S.min / 10); if (mt !== this.mt) { this.mt = mt; for (const id in S.plots) { const q = S.plots[id]; if (q.c && !q.x && q.g < 1 && !q.up && this.up_(q)) { q.up = 1; this.cell(id); } } }
      const p = this.p, F = FIELD, sq = (x, y, a) => g.fillStyle(0x8e3a22, a).fillRect(x * T, y * T, T, T);
      if (p.y > (F.y - 3) * T) { g.lineStyle(2, 0x7a5230, .13); for (let j = 0; j < F.h; j++) for (let i = 0; i < F.w; i++) if (!S.plots[(F.x + i) + ',' + (F.y + j)]) g.strokeRect((F.x + i) * T, (F.y + j) * T, T, T); }
      if (this.chg && this.chg.s) this.areaOf(this.chg).forEach(c => sq(c.x / T - .5, c.y / T - .5, .55)); let act = null;
      const L = (this.queue || []).concat(this.cmd && this.cmd.k === 'cell' ? [this.cmd] : []); L.forEach(c => sq(c.x / T - .5, c.y / T - .5, .5));
      if (!L.length) { const c = this.fieldCell({ x: p.x + (p.face === 2 ? (p.flip ? 1 : -1) * T * .8 : 0), y: p.y - 4 + (p.face === 0 ? 1 : p.face === 1 ? -1 : 0) * T * .8 }); if (c) { sq(c.x / T - .5, c.y / T - .5, .42); if (this.todo(c.id)) act = c; } }
      this.faceC = act; UI.act(act ? this.todo(act.id) : '');
    }
    const P = this.p.path; if (P && P.length && !this.follow) { const e = P[P.length - 1]; g.fillStyle(0xffffff, .5).fillEllipse(e.x, e.y, 14, 9); }
  }
  weather(dt) {
    const tm = this.cine ? this.cine.min : S.min, wz = this.cine ? this.cine.wx : S.wx; SFX.amb(this.M.dark ? 'ruins' : this.mapId, this.sea === 3 && wz === 'rain' ? 'snow' : wz, tm, !!this.M.indoor, dt);
    const v = this.cameras.main.worldView, g = this.wfx, m = tm, k = this.M.indoor ? 0 : m < 17.5 * 60 ? 0 : clamp((m - 17.5 * 60) / 130, 0, 1), wx = this.M.indoor || this.M.dark ? 'sun' : wz, a = Math.max(k * .5, this.M.dark || 0) + (wx === 'sun' ? 0 : wx === 'rain' ? .14 : .24); this.dark.setPosition(v.x - 20, v.y - 20).setSize(v.width + 40, v.height + 40).setFillStyle(k > .1 ? 0x141a4a : 0x26324a, Math.min(.58, a) * (this.lit() ? .6 : 1)); if (this.hillFx) { HILL.tick(this, this.rt || 0, k, wx); const e = wx === 'sun' ? clamp(1 - Math.abs(m - 1070) / 75, 0, 1) : 0; if (e > k) this.dark.setFillStyle(0xff8a6a, e * .2); } this.glows.forEach(o => o.setAlpha(Math.max(this.M.glowOn || 0, k * .8))); g.clear(); this.rt = (this.rt || 0) + dt; if (!this.M.indoor && !this.M.dark && this.sea !== 1) SEAS.sky(g, v, this.rt, this.sea, wx); if (wx === 'sun' || this.sea === 3) return;
    const n = wx === 'rain' ? 60 : 110, sl = wx === 'rain' ? 9 : 34, R = rng(7); g.lineStyle(2, 0xcfe4ff, wx === 'rain' ? .38 : .46); for (let i = 0; i < n; i++) { const s = .8 + R() * .5, y = (R() + this.rt * 1.5 * s) % 1, x = (R() + 1 - (sl / 100) * this.rt * s * 1.4 % 1) % 1; const X = v.x + x * v.width, Y = v.y + y * v.height; g.lineBetween(X, Y, X - sl * .7, Y + 30); }
  }
  /* ---------- 鏡頭與換圖 ---------- */
  resize() { const c = this.cameras.main, w = c.width / GAME.dpr, h = c.height / GAME.dpr, tile = clamp(Math.min(w / 8.2, h / 11), 42, 78), M = this.M; let z = tile / T; if (M.indoor) z = clamp((h - 150) / (M.h * T), w > h ? .46 : .54, 1); c.setZoom(z * GAME.dpr); }
  cam(now, dt = 1 / 60) { const c = this.cameras.main, M = this.M, W = c.width / c.zoom, H = c.height / c.zoom, off = 24, tx = W >= M.w * T ? M.w * T / 2 : clamp(this.p.x, W / 2, M.w * T - W / 2), ty = H >= M.h * T ? M.h * T / 2 + (M.up || (M.indoor ? 10 : 0)) : clamp(this.p.y - 20, H / 2 - 40, M.h * T - H / 2 + 90 / c.zoom * GAME.dpr); if (now || !this.cx) { this.cx = tx; this.cy = ty; } else { const k = 1 - Math.pow(.86, dt * 60); this.cx += (tx - this.cx) * k; this.cy += (ty - this.cy) * k; } c.centerOn(this.cx, this.cy); }
  go(to, door) { if (this.leaving) return; this.leaving = true; this.follow = false; this.cmd = null; const from = this.mapId; UI.boss(0); save(); SFX[[to, from].some(k => MAPS[k].indoor) ? 'door' : 'roll'](); this.cameras.main.fadeOut(200, 20, 18, 30); this.time.delayedCall(220, () => { this.hs = null; this.cx = 0; mapReady(to, () => this.scene.restart({ map: to, from: door || from })); }); }
  /* ---------- 餐廳營業：客人進門→帶位→點餐→下廚→出餐→送餐→結帳 ---------- */
  startService() {
    count('open'); const sv = this.sv = { t: 120, T: 120, next: .4, guests: [], tix: [], stove: this.M.stove.map(() => null), pf: 0, rv: [], gc: 0, gls: [], crew: [], money: 0, tip: 0, ok: 0, miss: 0, sold: {}, seat: this.M.tables.map(() => null), rep: 0, wage: 0, tips: [], ics: [], need: [], ck: 0, bell: 3 }; S.opened = S.day; this.wantT = null; sv.gls = RESTO.goals(this).map(([k, n]) => ({ k, n }));
    let n = 0; for (const k in STAFF) if (S.staff[k]) { const D = STAFF[k], c = { id: k, D, l: S.staff[k], ...(D.role === 'cook' ? XY(1.7, 4.2) : XY(9.7 + n * .9, 7)), f: 0, w: 0, act: 0, wait: .4, job: null, t: null }; if (D.role === 'floor') n++; c.sh = this.add.image(c.x, c.y, 'shade_').setDepth(-500).setScale(.9); c.spr = this.add.sprite(c.x, c.y, 'w_' + k, 0).setScale(HV.npc).setOrigin(.5, .955); sv.crew.push(c); sv.wage += D.wage; } KID.crew(this, sv); sv.vq = VIP.today();
    SFX.open(); UI.toast(S.staff.ruby ? '開店囉！' : '開店囉！有點單就點亮起來的爐灶、烤箱或甜點櫃，金色時再點一次會更美味', 1); UI.hot(); UI.svBar();
  }
  dishes() { return Object.keys(ITEMS).filter(k => isDish(k) && !S.off[k]); }
  /* 現在還能出幾份：做好的料理＋手上食材能煮的 */
  avail() { return this.dishes().filter(k => ORD.free(k) || RECIPES.some(r => r.id === k && canMake(r))); }
  portions() { const v = { ...S.inv }, D = this.dishes(); D.forEach(k => { v[k] = ORD.free(k); }); let n = D.reduce((a, k) => a + (v[k] || 0), 0); for (const r of RECIPES) if (D.includes(r.id)) { const al = k => (v[k] || 0) >= r.need[k] ? k : k === 'it_egg' && (v.it_duckegg || 0) >= r.need[k] ? 'it_duckegg' : 0; while (n < 30 && Object.keys(r.need).every(al)) { Object.keys(r.need).forEach(k => { v[al(k)] -= r.need[k]; }); n++; } } return n; }
  /* 帶位 */
  seatGuest(g) { const sv = this.sv, fr = sv.seat.map((s, i) => s ? -1 : i).filter(i => i >= 0), i = fr.length ? pickOne(fr) : -1; if (i < 0) return UI.toast('客滿了，等一個位子空出來'); sv.seat[i] = g; g.seat = i; const tb = g.tb = this.M.tables[i]; g.sat.push(g.pt / g.pm); g.st = 'walk'; g.path = this.way(g.x, g.y, tb.ax, tb.ay).concat([[tb.x, tb.y]]); SFX.ok(); }
  /* 點餐：料理或食材在這時候就先保留 */
  takeOrder(g) { const vw = g.q && VIP.want(this, g), L = this.avail(); if (!L.length) { UI.toast('食材賣完了，沒辦法點餐'); this.leave(g, 1); return; } const k = g.want = vw || GUEST.want(g.v, L) || pickOne(L), t = { g, k, pre: ORD.free(k) > 0, st: 'new' }; if (t.pre) take(k); else payFor(RECIPES.find(r => r.id === k)); g.tk = t; g.sat.push(g.pt / g.pm); g.st = 'wait'; g.pt = g.pm = 50; this.sv.tix.push(t); SFX.note(); UI.hot(); }
  /* 爐子的提示：有點單在等、爐子又空著，就在爐子上跳「下廚」。爐子在畫面外時貼在畫面邊緣，點提示就會走過去 */
  tip(i, x, y, t, col) {
    const g = this.bars, sv = this.sv, L = sv.tips, o = L[i] || (L[i] = this.add.text(0, 0, '', { resolution: 2, fontFamily: FONT, fontStyle: 'bold', fontSize: '25px', color: '#fffaf0', stroke: '#4a2f1d', strokeThickness: 5 }).setOrigin(.5).setDepth(80003)), b = Math.sin(sv.ck * 7) * 4, w = 118;
    if (o.text !== t) o.setText(t); o.setVisible(true).setPosition(x, y + 53 + b); o.on = 1; g.fillStyle(0x4a2f1d, 1).fillRoundedRect(x - w / 2 - 4, y + 33 + b, w + 8, 40, 14).fillStyle(col, 1).fillRoundedRect(x - w / 2, y + 37 + b, w, 32, 11);
  }
  stoveTip(dt) {
    const sv = this.sv, g = this.bars, ck = sv.crew.some(c => c.D.role === 'cook'), L = sv.tix.filter(t => t.st === 'new'); sv.ck += dt; sv.tips.forEach(o => { if (!o) return; if (!o.on) o.setVisible(false); o.on = 0; }); L.forEach(t => { t.w = (t.w || 0) + dt; });
    const all = L.filter(t => t.w > (ck ? 3 : .2)), nn = {}; let n = 0; sv.need = []; sv.stove.forEach((s, i) => {
      const m = sv.ics[i], at = this.M.stove[i].at, l = all.filter(t => atOf(t.k) === at), c = nn[at] || 0; if (s || !l[c]) { if (m) m.setVisible(false); return; } nn[at] = c + 1; n++; const t = l[c], { x, y, ar } = this.stAt(i), r = 1 + Math.sin(sv.ck * 7) * .07, z = 38 * r; sv.need.push({ i, x, y });
      g.lineStyle(7, 0xffb52e, .55 + Math.sin(sv.ck * 7) * .35).strokeRoundedRect(x - z - 5, y - z - 5, z * 2 + 10, z * 2 + 10, 16).fillStyle(0x4a2f1d, 1).fillRoundedRect(x - z, y - z, z * 2, z * 2, 13).fillStyle(0xfff3c4, 1).fillRoundedRect(x - z + 4, y - z + 4, z * 2 - 8, z * 2 - 8, 10); const q = m || (sv.ics[i] = this.add.image(0, 0, t.k).setDepth(80002)); if (q.k !== t.k) { q.k = t.k; q.setTexture(this.tex(t.k)); } q.setVisible(true).setPosition(x, y - 6).setScale(46 / Math.max(q.width, q.height)); this.tip(i, x, y, ar + SPOTS[at].go + (l.length > c + 1 && !sv.stove.some((a, z) => z > i && !a && this.M.stove[z].at === at) ? `×${l.length - c}` : '！'), 0xd8503f);
    });
    if (!n) sv.bell = ck ? 5 : 3; else if ((sv.bell -= dt) <= 0) { sv.bell = 6; SFX.note(); this.time.delayedCall(170, () => SFX.note()); }
  }
  /* 下廚：空爐子就煮下一張點單；進度變金色時再點一次＝完美 */
  useStove(i) {
    const sv = this.sv, s = sv.stove[i]; if (s) { if (s.t.pre) return UI.toast('正在準備，馬上好'); if (s.e / s.d >= .68) return this.plate(i, 1); return UI.toast('還沒好，變成金色再點'); }
    const at = this.M.stove[i].at, L = sv.tix.filter(t => t.st === 'new' && atOf(t.k) === at), t = L.includes(this.wantT) ? this.wantT : L[0]; this.wantT = null; if (!t) return UI.toast(sv.tix.some(t => t.st === 'new') ? `現在的點單不是在${SPOTS[at].n}做的` : sv.tix.length ? '點單都在處理了' : '還沒有點單'); this.fire(t, i, null);
  }
  fire(t, i, c) { if (!c && !t.pre && !spend(2, 'cook')) return; if (!c) { this.p.face = 1; this.pose(.35); } this.sv.stove[i] = { t, e: 0, d: t.pre ? 1.4 : SPOTS[this.M.stove[i].at].t * (c ? 1.3 / (1 + .16 * (c.l - 1)) : 1), c }; t.st = 'cook'; SFX.fire(); UI.hot(); }
  plate(i, perf) { const sv = this.sv, s = sv.stove[i], t = s.t; sv.stove[i] = null; if (s.ic) s.ic.destroy(); if (!t.pre) { count('cook'); exp('cook', perf ? 5 : 3); } t.st = 'pass'; t.perf = perf; SFX.ding(); if (perf) { sv.pf++; count('perf'); SFX.win(); this.num(this.M.stove[i].bx, this.M.stove[i].by, '完美！', '#ffe27a'); } if (!t.g) { give(t.k); sv.tix.splice(sv.tix.indexOf(t), 1); } UI.hot(); }
  /* 點櫃台：端起做好的料理，一次兩份（7 級以後三份） */
  pickup() { const L = this.sv.tix.filter(t => t.st === 'pass').sort((a, b) => a.g.pt - b.g.pt); if (this.hold.length >= handMax()) return UI.toast('兩手都滿了，先送出去吧'); if (!L.length) return UI.toast('還沒有做好的料理'); L.slice(0, handMax() - this.hold.length).forEach(t => { t.st = 'hero'; this.hold.push(t.k); if (t.im) { t.im.destroy(); t.im = null; } }); SFX.plate(); UI.hot(); }
  pickTix(i) { const sv = this.sv, t = sv.tix[i]; if (!t) return; const go = a => { this.cmd = { k: 'act', a, x: a.x * T, y: a.y * T, r: a.r * T, tries: 0 }; this.p.path = null; }; if (t.st === 'new') { const at = atOf(t.k), s = sv.stove.findIndex((q, z) => !q && this.M.stove[z].at === at); if (s < 0) return UI.toast(SPOTS[at].busy); this.wantT = t; go(this.M.acts[s]); } else if (t.st === 'cook') go(this.M.acts[sv.stove.findIndex(q => q && q.t === t)]); else if (t.st === 'pass') go(this.M.acts[this.M.stove.length]); }
  serve(g) {
    if (g.st === 'queue') return this.seatGuest(g); if (g.st === 'order') return this.takeOrder(g); if (g.st === 'pay') return this.pay(g); if (g.st !== 'wait') return;
    const i = this.hold.indexOf(g.want); if (i < 0) return UI.toast(`客人在等${ITEMS[g.want].name}`); const t = this.sv.tix.find(q => q.st === 'hero' && q.k === g.want && q.g === g) || this.sv.tix.find(q => q.st === 'hero' && q.k === g.want); this.hold.splice(i, 1); this.bring(g, t);
  }
  bring(g, t) {
    const sv = this.sv, own = g.tk; if (own !== t) { const o = t.g; own.g = o; if (o) o.tk = own; } g.tk = null; sv.tix.splice(sv.tix.indexOf(t), 1); if (t.im) { t.im.destroy(); t.im = null; } g.perf = t.perf; g.sat.push(g.pt / g.pm); g.st = 'eat'; g.t = 4; sv.ok++; sv.sold[g.want] = (sv.sold[g.want] || 0) + 1; if (VIL[g.v] && S.met[g.v]) love(g.v, 5);
    g.food = this.add.image(g.tb.fx, g.tb.fy, g.want).setScale(DEFS[g.want].s / DEFS[g.want].res * .85).setDepth(g.tb.fd); SFX.plate(); for (let j = 0; j < 4; j++) this.part('fx_heart', g.x + rnd(-24, 24), g.y - rnd(50, 90), 0, -70, .9, .5); exp('social', 1); COOK.learn(g.want); count('serve'); UI.hot(); UI.svBar();
  }
  pay(g) { const sv = this.sv, f = g.sat.reduce((a, b) => a + b, 0) / g.sat.length, m = Math.round(ITEMS[g.want].price * starPay() * (g.vip ? 2 : 1) * VIP.boost() * CON.champ(g.want) * fest('shop') * (bornOn(S.day).some(k => STAFF[k]) ? 1.2 : 1)), tip = Math.round(m * .28 * f * (g.perf ? 1.6 : 1) * (1 + Math.min(60, charm()) / 100) * (starOf() >= 10 ? 1.2 : 1) * GUEST.tip(g.v)); sv.money += m; sv.tip += tip; sv.rep += g.perf ? 2 : 1; S.coin += m + tip; SFX.register(); this.num(g.tb.fx, g.tb.fy - 40, '+' + (m + tip), '#ffe27a'); if (g.vip) count('vip'); this.leave(g); { const r = RESTO.review(sv, g); this.remark(g, r); GUEST.ate(g, r); if (g.q) VIP.judge(this, g); } RESTO.check(sv); UI.hud(); UI.svBar(); }
  leave(o, bad) {
    const sv = this.sv, t = o.tk; if (o.ic) { o.ic.destroy(); o.ic = null; } if (o.food) { o.food.destroy(); o.food = null; } if (bad) { sv.miss++; sv.rep -= 2; SFX.sad(); this.remark(o, RESTO.review(sv, o, 1)); if (o.q) VIP.gone(this, o); UI.svBar(); }
    if (t) { o.tk = null; t.g = null; if (t.st !== 'cook') { if (t.st === 'new' && !t.pre) { const q = RECIPES.find(z => z.id === t.k).need; for (const k in q) give(k, q[k]); } else give(t.k); if (t.st === 'hero') this.hold.splice(this.hold.indexOf(t.k), 1); if (t.im) t.im.destroy(); t.st = 'off'; sv.tix.splice(sv.tix.indexOf(t), 1); } UI.hot(); }
    if (o.seat != null) sv.seat[o.seat] = null; const tb = o.tb; o.st = 'go'; const dr = XY(...DOOR), D = [dr.x / T, dr.y / T], ax = tb ? tb.ax : o.x / T, ay = tb ? tb.ay : o.y / T; o.path = [[ax, ay], ...this.way(ax * T, ay * T, ...D), D];
  }
  way(x, y, tx, ty) { return this.route(x, y, tx * T, ty * T).map(p => [p.x / T, p.y / T]); }
  /* 需求泡泡；人在畫面外時貼在畫面邊緣，點泡泡一樣會走過去 */
  bub(o) { return o.bp || this.bub0(o); }
  /* 貼在畫面邊緣的泡泡疊在一起時，往下錯開 */
  bubFix() { const v = this.cameras.main.worldView, L = []; this.sv.guests.forEach(o => { o.bp = null; if (!['queue', 'order', 'wait', 'pay'].includes(o.st)) return; const q = this.bub0(o); if (q.x <= v.x + 47 || q.x >= v.right - 47) { for (let n = 0; n < 8; n++) { const h = L.find(e => Math.abs(e.x - q.x) < 70 && Math.abs(e.y - q.y) < 72); if (!h) break; q.y = h.y + 73; } o.bp = q; } L.push(q); this.sv.says.push({ x: q.x, y: q.y + 38, w: 36, h: 76 }); }); }
  bub0(o) { const v = this.cameras.main.worldView, z = this.cameras.main.zoom / GAME.dpr, h = v.height * z; return { x: clamp(o.x, v.x + 46, v.right - 46), y: clamp(o.y - (o.tb ? 142 : 156), v.y + Math.min(182, h * .3) / z, v.bottom - Math.min(190, h * .42) / z) }; }
  bubble(o, k, f) { const g = this.bars, { x, y } = this.bub(o), sz = 30, bx = f < .25 ? rnd(-2, 2) : 0; g.fillStyle(0x4a2f1d, 1).fillRoundedRect(x - sz - 4, y - sz - 4, sz * 2 + 8, sz * 2 + 8, 13).fillStyle(0xfbf1d6, 1).fillRoundedRect(x - sz, y - sz, sz * 2, sz * 2, 10); this.bar(g, x, y + sz - 8, 46, f, f > .5 ? 0x5fa84a : f > .25 ? 0xe8a23a : 0xd8503f); const z = DEFS[k]; if (!o.ic) o.ic = this.add.image(0, 0, k).setDepth(80002); if (o.ick !== k) { o.ick = k; o.ic.setTexture(this.tex(k)); } o.ic.setScale(36 / Math.max(o.ic.width, o.ic.height)).setPosition(x + bx, y - 7); }
  service(dt) {
    const sv = this.sv, g = this.bars; sv.t -= dt; sv.next -= dt; const line = [[14.7, 9.2], [13.6, 8.2], [13.6, 10.2]].map(a => { const p = XY(...a); return [p.x / T, p.y / T]; }), q = sv.guests.filter(o => o.st === 'come' || o.st === 'queue'), pend = sv.guests.filter(o => ['come', 'queue', 'walk', 'menu', 'order'].includes(o.st)).length;
    if (sv.next <= 0 && sv.t > 10 && q.length < 3 && this.portions() > pend) { const who = ['leon', 'liv', 'vera', 'ceres', 'dune', ...['xilo', 'ewan'].filter(v => S.met[v]), 'popo', 'g_1', 'g_2', 'g_3', 'g_4', 'g_5'].filter(v => v !== S.mate && !sv.guests.some(o => o.v === v) && v !== sv.lastV); if (who.length) { const vq = sv.vq, v = vq ? vq.v : pickOne(who), one = !!VIL[v] && PACK.sheets['n_' + v][2] === 1, sp = [0, 1, 2].find(i => !q.some(o => o.sp === i)), o = { v, one, sp, ...XY(...DOOR), st: 'come', path: [line[sp]], sat: [], w: 0, f: 0, fl: false }; sv.lastV = v; sv.vq = null; if (vq) { o.q = vq; o.vip = 1; UI.toast(`${VIPS[v].job}${VIPS[v].name}來了！想吃${ITEMS[vq.k].name}`, 1); SFX.win(); } else o.vip = starOf() >= 6 && Math.random() < (starOf() >= 10 ? .22 : .12); if (o.vip && !vq) { sv.vips = (sv.vips || 0) + 1; UI.toast('貴客上門了！付的錢是兩倍', 1); } const k = VIL[v] ? 'n_' + v : v; o.spr = one ? this.add.image(o.x, o.y, k).setScale(.42).setOrigin(.5, .985) : this.add.sprite(o.x, o.y, k, 0).setScale(HV.npc).setOrigin(.5, .955); sv.guests.push(o); SFX.chime(); } sv.next = Math.max(3.4, rnd(6.8, 9.8) - Math.min(2.8, (sv.crew.length - 1) * .9) - (Math.min(16, sv.seat.length) - 8) * .22 - Math.min(8, starOf()) * .35 - Math.min(60, charm()) * .02); }
    SFX.loop('sizzle', sv.stove.filter((s, i) => s && this.M.stove[i].at === 'fire').length * .022);
    this.stoveTip(dt);
    sv.stove.forEach((s, i) => { if (!s) return; s.e += dt; const f = Math.min(1, s.e / s.d), { x, y, ar } = this.stAt(i), au = f >= .68 && !s.t.pre; if (au) this.tip(i, x, y, ar + SPOTS[this.M.stove[i].at].ok + '！', 0xf1a92f); g.fillStyle(0x4a2f1d, 1).fillRoundedRect(x - 36, y - 36, 72, 72, 13).fillStyle(au ? 0xffe9a0 : 0xfbf1d6, 1).fillRoundedRect(x - 32, y - 32, 64, 64, 10); this.bar(g, x, y + 22, 52, f, au ? 0xf1a92f : 0x5fa84a); if (!s.ic) s.ic = this.add.image(x, y - 7, s.t.k).setDepth(80002); s.ic.setPosition(x, y - 7).setScale(40 / Math.max(s.ic.width, s.ic.height) * (au ? 1 + Math.sin(s.e * 14) * .08 : 1)); if (Math.random() < .12) this.part('fx_puff', x + rnd(-14, 14), y + 70, 0, -40, .6, .16); if (f >= 1) this.plate(i, 0); });
    let n = 0; sv.tix.forEach(t => { if (t.st === 'pass') { const { x, y } = this.M.pass[n % 4]; n++; if (!t.im) t.im = this.add.image(x, y, t.k); t.im.setDepth(-1998).setPosition(x, y).setScale(38 / Math.max(t.im.width, t.im.height)); } });
    sv.says = sv.need.map(q => ({ x: q.x, y: q.y + 76, w: 62, h: 120 })); this.bubFix();
    sv.guests = sv.guests.filter(o => {
      if (['come', 'walk', 'go'].includes(o.st)) { const q = o.path[0], dx = q[0] * T - o.x, dy = q[1] * T - o.y, d = Math.hypot(dx, dy), v = 205 * dt; o.w += dt * 9; if (Math.abs(dx) > Math.abs(dy)) { o.f = 8; o.fl = dx > 0; } else { o.f = dy > 0 ? 0 : 4; o.fl = false; } if (d <= v) { o.x = q[0] * T; o.y = q[1] * T; o.path.shift(); if (!o.path.length) { o.f = 0; o.fl = false; o.w = 0; if (o.st === 'go') { o.spr.destroy(); this.faceOff(o); return false; } if (o.st === 'come') { o.st = 'queue'; o.pt = o.pm = 26; } else { o.st = 'menu'; o.t = 1.1; const hi = o.q ? VIP.hi(o) : GUEST.hi(o.v); if (hi) this.remark(o, { hi: 1, t: hi }); o.f = o.tb.back ? 4 : 0; } } } else { o.x += dx / d * v; o.y += dy / d * v; } }
      else if (o.st === 'menu') { o.t -= dt; if (o.t <= 0) { o.st = 'order'; o.pt = o.pm = 26; SFX.ok(); } }
      else if (o.st === 'eat') { if (o.ic) { o.ic.destroy(); o.ic = null; } o.t -= dt; o.w += dt * 6; if (o.t <= 0) { o.st = 'pay'; o.pt = o.pm = 30; o.w = 0; o.food.destroy(); o.food = null; } }
      else { o.pt -= dt * (S.sc.e2 ? .91 : 1) * (starOf() >= 9 ? .83 : 1) * (o.q ? .75 : 1); this.bubble(o, { queue: 'b_seat', order: 'b_note', pay: 'fx_coin', wait: o.want }[o.st], Math.max(0, o.pt / o.pm)); { const b = this.bub(o); this.mood(o, o.pt / o.pm, b.x, b.y); } if (o.pt <= 0) { if (o.st === 'pay') this.pay(o); else this.leave(o, 1); } }
      if (['walk', 'come', 'go', 'menu'].includes(o.st) && o.ic) { o.ic.destroy(); o.ic = null; } if (o.fc && !o.tx && ['walk', 'menu', 'eat'].includes(o.st)) this.faceOff(o); this.remarkUp(o, dt);
      if (!o.one) o.spr.setFrame(o.f + (['come', 'walk', 'go'].includes(o.st) ? Math.floor(o.w) % 4 : 0)).setFlipX(o.fl); o.spr.setPosition(o.x, o.y + 4 - (o.st === 'eat' ? Math.abs(Math.sin(o.w)) * 4 : 0)).setDepth(o.y);
      const sit = o.tb && ['menu', 'order', 'wait', 'eat', 'pay'].includes(o.st); if (sit) o.spr.setDepth(o.tb.dep); if (sit !== o.sit) { o.sit = sit; if (sit) o.spr.setCrop(0, 0, o.spr.width, o.spr.height * (o.one ? .84 : .82)); else o.spr.setCrop(); }   // 坐下時腳藏在椅子下
      return true;
    });
    sv.crew.forEach(c => this.crewUp(c, dt)); UI.svTime(sv.t / sv.T); if (!sv.guests.length && (sv.t <= 0 || !this.portions())) this.endService();
  }
  /* 店員：自己找最急的事做 */
  crewUp(c, dt) {
    const sv = this.sv, sp = 205 * (1 + .13 * (c.l - 1)), used = x => sv.crew.some(o => o !== c && o.job && (o.job.g === x || o.job.t === x)); let j = c.job, vx = 0, vy = 0; c.act -= dt; c.wait -= dt;
    if (j && !{ queue: () => j.g.st === 'queue' && sv.seat.some(s => !s), order: () => j.g.st === 'order', pay: () => j.g.st === 'pay', pass: () => j.t.st === 'pass', bring: () => c.t === j.t && j.t.st === 'crew' && j.t.g, cook: () => j.t.st === 'new' && !sv.stove[j.i] }[j.a]()) { if (j.a === 'bring') c.t = null; c.job = j = null; }
    if (!j && c.wait <= 0) {
      if (c.D.role === 'cook') { let i = -1; const t = sv.tix.find(q => q.st === 'new' && q !== this.wantT && (i = sv.stove.findIndex((s, n) => !s && this.M.stove[n].at === atOf(q.k))) >= 0); if (t) j = { a: 'cook', t, i, x: this.M.stove[i].x, y: this.M.stove[i].y, r: 22 }; }
      else { let b = 9; const see = (o, v) => { if (v < b) { b = v; j = o; } }; sv.tix.forEach(t => { if (t.st === 'pass' && !used(t)) see({ a: 'pass', t, ...XY(clamp(UV(c.x, c.y).u, 4.3, 7.4), 6.35), r: 40 }, t.g.pt / t.g.pm - .45); }); sv.guests.forEach(g => { if (used(g) || c.D.kid && g.st !== 'queue') return; const f = g.pt / g.pm; if (g.st === 'pay' || g.st === 'order') see({ a: g.st, g, x: g.tb.x * T, y: g.tb.y * T, r: 1.35 * T }, f - (g.st === 'pay' ? .1 : .05)); else if (g.st === 'queue' && sv.seat.some(s => !s)) see({ a: 'queue', g, x: g.x, y: g.y, r: 1.15 * T }, f); }); }
      if (j) { c.job = j; c.path = null; j.n = 0; }
    }
    if (j) {
      const d = Math.hypot(j.x - c.x, j.y - c.y);
      if (d <= j.r * 1.08) { if (!j.on) { j.on = 1; c.act = .4; c.w = 0; if (Math.abs(j.x - c.x) > Math.abs(j.y - c.y)) { c.f = 8; c.fl = j.x > c.x; } else c.f = j.y > c.y ? 0 : 4; } else if (c.act <= 0) { c.job = null; c.wait = .12; if (j.a === 'queue') this.seatGuest(j.g); else if (j.a === 'order') this.takeOrder(j.g); else if (j.a === 'pay') this.pay(j.g); else if (j.a === 'cook') this.fire(j.t, j.i, c); else if (j.a === 'pass') { j.t.st = 'crew'; c.t = j.t; const g = j.t.g; c.job = { a: 'bring', t: j.t, g, x: g.tb.x * T, y: g.tb.y * T, r: 1.35 * T, n: 0 }; c.path = null; UI.hot(); } else if (j.a === 'bring') { const g = j.t.g; c.t = null; this.bring(g, j.t); if (c.D.kid) KID.served(this, c, g); } } }
      else { if (!c.path || !c.path.length) { if (j.n++ > 4) { c.x = j.x; c.y = j.y; } else c.path = this.route(c.x, c.y, j.x, j.y, j.r * .9); } const q = c.path && c.path[0]; if (q) { const a = q.x - c.x, b = q.y - c.y, e = Math.hypot(a, b); if (e < sp * dt + 1) { c.x = q.x; c.y = q.y; c.path.shift(); } else { vx = a / e * sp; vy = b / e * sp; c.x += vx * dt; c.y += vy * dt; } } }
    }
    const mv = Math.hypot(vx, vy) > 20; if (mv) { c.w += dt * 9; if (Math.abs(vx) > Math.abs(vy) * .9) { c.f = 8; c.fl = vx > 0; } else { c.f = vy > 0 ? 0 : 4; c.fl = false; } } else if (!j) { c.w = 0; c.f = c.D.role === 'cook' ? 4 : 0; c.fl = false; }
    c.spr.setFrame(c.f + (mv ? Math.floor(c.w) % 4 : 0)).setFlipX(!!c.fl).setPosition(c.x, c.y + 4).setDepth(this.dep(c.x, c.y)); c.sh.setPosition(c.x, c.y).setDepth(this.shd(c)); if (c.t) { const t = c.t; if (!t.im) t.im = this.add.image(0, 0, t.k); t.im.setScale(40 / Math.max(t.im.width, t.im.height)).setPosition(c.x, c.y - 116).setDepth(c.y + 200); } if (c.tx) this.remarkUp(c, dt);
  }
  endService() { const sv = this.sv; RESTO.check(sv, 1); sv.guests.forEach(o => this.faceOff(o)); for (const k in sv.sold) (S.sold = S.sold || {})[k] = (S.sold[k] || 0) + sv.sold[k]; SFX.loop('sizzle', 0); sv.tix.forEach(t => { give(t.k); if (t.im) t.im.destroy(); }); sv.stove.forEach(s => s && s.ic && s.ic.destroy()); sv.tips.concat(sv.ics).forEach(o => o && o.destroy()); sv.crew.forEach(c => { this.faceOff(c); c.spr.destroy(); c.sh.destroy(); }); KID.paid(sv); this.hold = []; this.sv = null; S.min = Math.min(S.min + 150, 23 * 60); const a = starOf(); S.rep = Math.max(0, (S.rep || 0) + sv.rep); sv.up = starOf() > a; sv.gift = {}; if (sv.up && (S.stm || a) < starOf()) { for (let i = Math.max(S.stm || 0, a) + 1; i <= starOf(); i++) for (const k in STAR_UP[i]) { sv.gift[k] = (sv.gift[k] || 0) + STAR_UP[i][k]; give(k, STAR_UP[i][k]); } S.stm = starOf(); } S.coin = Math.max(0, S.coin - sv.wage); const tot = sv.money + sv.tip, rec = tot > (S.best || 0); if (rec) S.best = tot; sv.mile = RESTO.miles(); sv.talk = GUEST.wait().map(GUEST.name); exp('cook', 2); save(); UI.svBar(); UI.hot(); UI.hud(); UI.serviceEnd(sv, rec && tot > 0); }
}
Object.assign(World.prototype, KID.world, RESTO.world);   // 孩子和搖籃，在 kid.js
