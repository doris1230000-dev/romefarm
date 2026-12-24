/* 斜角餐廳：房間座標、可以買來擺放的家具、佈置模式 */
"use strict";
/* 房間用斜角地磚當格子：u 往右下、v 往左下，一格一塊磚。人物走位照樣用畫面座標 */
const RM = { k: 1.5, ox: 20, oy: 20, x: 558.6, y: 149.85, a: 34, b: 17.17 }, CU = RM.a * RM.k, CV = RM.b * RM.k;
const XY = (u, v) => ({ x: (RM.x + (u - v) * RM.a) * RM.k + RM.ox, y: (RM.y + (u + v) * RM.b) * RM.k + RM.oy });
const UV = (x, y) => { const p = (x - RM.ox) / RM.k - RM.x, q = (y - RM.oy) / RM.k - RM.y; return { u: (p / RM.a + q / RM.b) / 2, v: (q / RM.b - p / RM.a) / 2 }; };
/* s 是圖片縮放，w×h 是佔幾格，c 是氣氛分數 */
const FURN = {
  table_red: { n: '紅格桌', t: 'seat', g: 'table', cost: 220, s: 1.12, w: 2, h: 2, c: 2 }, table_lamp: { n: '燭台桌', t: 'seat', g: 'table', cost: 260, s: 1.12, w: 2, h: 2, c: 3 },
  chair_red: { n: '紅墊椅', t: 'seat', g: 'chair', cost: 70, s: .68, w: 1, h: 1, c: 0 }, chair_green: { n: '綠墊椅', t: 'seat', g: 'chair', cost: 70, s: .7, w: 1, h: 1, c: 0 }, chair_blue: { n: '藍墊椅', t: 'seat', g: 'chair', cost: 70, s: .7, w: 1, h: 1, c: 0 }, chair_white: { n: '白墊椅', t: 'seat', g: 'chair', cost: 70, s: .73, w: 1, h: 1, c: 0 },
  stool_red: { n: '紅圓凳', t: 'seat', g: 'chair', cost: 45, s: .78, w: 1, h: 1, c: 0 }, stool_blue: { n: '藍圓凳', t: 'seat', g: 'chair', cost: 45, s: .78, w: 1, h: 1, c: 0 },
  planter: { n: '花台隔欄', t: 'deco', cost: 150, s: 1.08, w: 3, h: 1, c: 4 }, flowerbox: { n: '花箱', t: 'deco', cost: 110, s: .84, w: 1, h: 1, c: 3 }, veggie: { n: '香草箱', t: 'deco', cost: 130, s: .9, w: 2, h: 1, c: 3 },
  plant: { n: '大盆栽', t: 'deco', cost: 60, s: .9, w: 1, h: 1, c: 2 }, plant2: { n: '開花盆栽', t: 'deco', cost: 70, s: .85, w: 1, h: 1, c: 2 }, plant3: { n: '小盆栽', t: 'deco', cost: 50, s: .8, w: 1, h: 1, c: 1 },
  sign: { n: '黑板菜單', t: 'deco', cost: 90, s: .82, w: 1, h: 1, c: 2 }, lamp: { n: '木柱路燈', t: 'deco', cost: 180, s: .95, w: 1, h: 1, c: 4 }, banner: { n: '旗幟燈柱', t: 'deco', cost: 220, s: .92, w: 1, h: 1, c: 5, ox: .33 },
  barrel: { n: '木桶', t: 'deco', cost: 80, s: .9, w: 1, h: 1, c: 1 }, cask: { n: '酒桶', t: 'deco', cost: 160, s: .95, w: 1, h: 1, c: 3 }, winerack: { n: '酒架', t: 'deco', cost: 260, s: .95, w: 1, h: 1, c: 5 }, winebar: { n: '酒水台', t: 'deco', cost: 380, s: 1.05, w: 2, h: 2, c: 7 },
  shelf: { n: '高餐櫃', t: 'deco', cost: 240, s: .92, w: 2, h: 1, c: 4 }, hutch: { n: '大餐櫃', t: 'deco', cost: 320, s: 1, w: 3, h: 1, c: 6 }, jars: { n: '果醬架', t: 'deco', cost: 160, s: .9, w: 2, h: 1, c: 3 }, bread: { n: '麵包桌', t: 'deco', cost: 200, s: .98, w: 2, h: 1, c: 4 }, cakes: { n: '蛋糕櫃', t: 'deco', cost: 420, s: .95, w: 2, h: 1, c: 8 },
  oven: { n: '石窯', t: 'deco', cost: 600, s: 1.08, w: 2, h: 2, c: 10 }, desk: { n: '接待櫃台', t: 'deco', cost: 150, s: .84, w: 1, h: 1, c: 2 }, crate_apple: { n: '蔬果箱', t: 'deco', cost: 50, s: .98, w: 1, h: 1, c: 1 }, crate_orange: { n: '橘子箱', t: 'deco', cost: 50, s: .98, w: 1, h: 1, c: 1 },
  rug_red: { n: '紅地毯', t: 'rug', cost: 180, s: 1.2, w: 3, h: 2, c: 4 }, rug_big: { n: '大花地毯', t: 'rug', cost: 260, s: 1.02, w: 2, h: 4, c: 6 }, rug_small: { n: '方地毯', t: 'rug', cost: 120, s: 1.55, w: 2, h: 2, c: 3 }, rug_tan: { n: '米色地毯', t: 'rug', cost: 150, s: 1.45, w: 3, h: 2, c: 3 },
};
const MAX_TABLE = 9, charm = () => { const n = {}; return S.room.reduce((a, f) => { n[f.k] = (n[f.k] || 0) + 1; return a + (n[f.k] <= 3 ? FURN[f.k].c : 0); }, 0); };   // 同一種最多算三件
const foot = f => { const D = FURN[f.k]; return f.f && D.g !== 'chair' ? [D.h, D.w] : [D.w, D.h]; };
/* 一開始只有兩張桌子（各配兩張椅子），其他都要到家具行買 */
function firstRoom(n) {
  const L = [], t = (k, u, v, ...c) => { L.push({ k, u, v }); c.forEach(([a, b]) => L.push({ k: 'chair_' + (k === 'table_red' ? 'red' : 'white'), u: a, v: b })); };
  [['table_red', 3, 9, [2, 9], [4, 8]], ['table_lamp', 8, 9, [7, 9], [9, 8]], ['table_red', 10, 3, [9, 3], [11, 2]], ['table_lamp', 3, 13, [2, 13], [4, 12]]].slice(0, n).forEach(a => t(...a)); return L;
}
/* 舊存檔整理：家具原本誤放在出荷箱的欄位，搬到自己的倉庫；上一版免費送的東西收回，只留兩桌（買過的都保留） */
function roomFix() {
  S.furn = S.furn || {}; for (const k in S.box) if (FURN[k]) { S.furn[k] = (S.furn[k] || 0) + S.box[k]; delete S.box[k]; } for (const k in S.ship) if (FURN[k]) delete S.ship[k];
  if (S.rv === 2) return; S.rv = 2; if (!S.room) { S.room = firstRoom(2 + clamp((S.tables || 4) - 4, 0, 2)); return; }
  /* 免費的排在前面、買的在後面，所以收回的是前面那幾件 */
  const drop = (k, nth, near) => { if (S.furn[k]) { if (!--S.furn[k]) delete S.furn[k]; return null; } const L = S.room.filter(f => f.k === k), o = (near && L.find(f => Math.hypot(f.u - near.u - .5, f.v - near.v - .5) < 2.3)) || L[Math.min(nth, L.length - 1)]; if (o) S.room.splice(S.room.indexOf(o), 1); return o; };
  [['table_red', 'chair_red'], ['table_lamp', 'chair_white']].forEach(([t, c]) => { const o = drop(t, 1); drop(c, 2, o); drop(c, 2, o); }); ['rug_big', 'plant', 'plant', 'plant2', 'sign', 'planter'].forEach(k => drop(k, 0));
}
/* 不能擺東西的格子：廚房、櫃台小門前、固定的酒桶、大門 */
const FIXED = [[0, 0, 9, 6], [2, 6, 2, 1], [0, 6, 2, 3], [11, 0, 2, 2]], DOORWAY = [13, 8, 3, 3], hit4 = (a, b) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
const KITCHEN = [[-1, -1, 2.05, 7], [-1, -1, 9.7, 1.85], [5.1, -1, .85, 3.05], [2.2, 2.1, 2.2, 1.35], [-1, 5, 3.4, .85], [3.7, 5, 5.05, .85], [7.8, 0, .95, 5.85]];
const DOOR = [17, 9.2];

MAPS.shop = {
  name: '餐廳', w: 27, h: 17.5, cs: 16, bg: '#2f2019', indoor: 1, room: 1, solid: [], props: [], tables: [], wall: () => false,
  start: { x: XY(14.3, 9.2).x / T, y: XY(14.3, 9.2).y / T }, exits: [{ x: 1200 / T, y: 890 / T, w: 4, h: 3, to: 'town' }], from: {},
 
  dep(x, y) { const { u, v } = UV(x, y); return u < 8.25 && v < 5.42 ? y - 3000 : y; },
  blocked(x, y) {
    const { u, v } = UV(x, y), p = .16; if (u > 15 && v > 7.7 && v < 10.7) return u > 17.5; if (u < .3 || v < .3 || u > 15.35 || v > 15.35) return true;
    const inn = ([a, b, w, h], q) => u > a - q && u < a + w + q && v > b - q && v < b + h + q;
    if (KITCHEN.some(r => inn(r, .12)) || inn([0, 6.7, 2, 2.1], .1) || inn([11.4, 0, 1.3, 1.6], .1)) return true;
    return S.room.some(f => FURN[f.k].t !== 'rug' && inn([f.u, f.v, ...foot(f)], p));
  },
  stove: [[1.62, 2.75, 588, 128], [2.9, 1.42, 748, 128]].map(([u, v, x, y]) => ({ u, v, ...XY(u, v), bx: (x - 110) * RM.k + RM.ox, by: (y - 25) * RM.k + RM.oy })),
  pass: [4.25, 5.05, 5.85, 6.65].map(u => { const p = XY(u, 5.5); return { x: p.x, y: p.y - 52 }; }),
};
{
  const M = MAPS.shop, c = XY(5.3, 5.4), busy = f => () => WORLD.sv ? f() : UI.openShop();
  M.acts = M.stove.map((s, i) => ({ x: s.x / T, y: s.y / T, r: .75, hitf: w => Math.abs(w.x - s.bx) < 84 && w.y > s.by - 50 && w.y < s.by + 160, fn: busy(() => WORLD.useStove(i)) }));
  M.acts.push({ x: c.x / T, y: c.y / T, r: 1.7, hitf: w => { const { u, v } = UV(w.x, w.y + 30); return u > .2 && u < 8.9 && v > 4.3 && v < 6; }, fn: busy(() => WORLD.pickup()) });
}

Object.assign(World.prototype, {
  /* ---------- 擺出家具 ---------- */
  roomBase() {
    const im = (k, x, y, d) => this.add.image(x * RM.k + RM.ox, y * RM.k + RM.oy, 'r_' + k).setOrigin(0).setScale(RM.k).setDepth(d);
    im('room', 0, 0, -5000); im('island', 521, 185, XY(3.3, 2.8).y - 3000); im('counter', 369, 185, -2000); this.hatch = im('hatch', 443, 233, -1999); this.fs = []; this.room();
  },
  room() {
    this.fs.forEach(o => o.ims.forEach(i => i.destroy())); const tb = [], at = (a, b) => tb.find(f => a >= f.u && a < f.u + 2 && b >= f.v && b < f.v + 2);
    S.room.forEach(f => { if (FURN[f.k].g === 'table') tb.push(f); });
    this.fs = S.room.map(f => {
      const D = FURN[f.k], [w, h] = foot(f), L = XY(f.u, f.v + h), R = XY(f.u + w, f.v), B = XY(f.u + w, f.v + h), C = XY(f.u + w / 2, f.v + h / 2), o = { f, D, ims: [], C }; let key = 'u_' + f.k, flip = f.f, s = D.s, X = (L.x + R.x) / 2, dep = C.y;
      if (D.g === 'chair') {
        const d = o.dir = [[1, 0], [0, 1], [-1, 0], [0, -1]].findIndex(([a, b]) => at(f.u + a, f.v + b)), t = d >= 0 ? at(f.u + [1, 0, -1, 0][d], f.v + [0, 1, 0, -1][d]) : null; o.tb = t; flip = d < 0 ? f.f : d % 2;
        if (d > 1 && /^chair/.test(f.k)) { key = 'u_chair_back'; s = .75; dep += 1; } else dep -= 1;
        if (d >= 0) { const q = XY(f.u + .5 + [1, 0, -1, 0][d] * .16, f.v + .5 + [0, 1, 0, -1][d] * .16); o.sx = q.x - C.x; o.sy = q.y - C.y; }
      }
      const tx = ART[key], ws = tx.width * s, wd = R.x - L.x, ox = D.ox ? (flip ? 1 - D.ox : D.ox) : .5; key += flip ? '_f' : ''; X += o.sx || 0;
      if (D.t === 'rug') { o.ims.push(this.add.image(C.x, C.y, key).setScale(s).setDepth(-900 + C.y / 100)); return o; }
      const Y = B.y - (D.ox ? 12 : Math.max(-8, (wd - ws) / 4)) + (o.sy || 0), n = Math.max(w, h), mk = d => { const i = this.add.image(X, Y, key).setOrigin(ox, 1).setScale(s).setDepth(d); o.ims.push(i); return i; };
      /* 長家具切成一格一段，前後遮擋才會對 */
      if (w !== h) for (let i = 0; i < n; i++) { const cu = w > h ? f.u + i + .5 : f.u + .5, cv = w > h ? f.v + .5 : f.v + n - 1 - i + .5, a = w > h ? i : i ? i + 1 : 0, b = w > h ? (i === n - 1 ? n + 1 : i + 1) : i + 2, k = tx.width / (n + 1); mk(XY(cu, cv).y).setCrop(a * k, 0, (b - a) * k + .5, tx.height); }
      else mk(dep); return o;
    });
    this.grid(this.M); this.seats();
  },
  /* 桌邊的椅子就是座位；走不到的不算 */
  flood() { const W = this.gw, H = this.gh, s = this.flo = new Uint8Array(W * H), p = XY(14.3, 9.2), q = [Math.floor(p.y / 16) * W + Math.floor(p.x / 16)]; s[q[0]] = 1; while (q.length) { const n = q.pop(), i = n % W; [i ? n - 1 : -1, i < W - 1 ? n + 1 : -1, n - W, n + W].forEach(m => { if (m >= 0 && m < W * H && !s[m] && !this.blk[m]) { s[m] = 1; q.push(m); } }); } },
  canReach(x, y) { return this.flo[Math.floor(y / 16) * this.gw + Math.floor(x / 16)] === 1; },
  seats() {
    this.flood(); let bad = 0; const L = this.M.tables = [];
    this.fs.forEach(o => {
      if (!o.tb) return; const { f, dir: d } = o, U = [1, 0, -1, 0], V = [0, 1, 0, -1], go = [[d + 2, 0], [d + 1, 0], [d + 3, 0]].map(([k]) => XY(f.u + .5 + U[k % 4], f.v + .5 + V[k % 4])).find(p => this.canReach(p.x, p.y)); if (!go) { bad++; return; }
      const x = o.C.x + o.sx, y = o.C.y + o.sy, q = XY(f.u + .5 + U[d] * 1.02, f.v + .5 + V[d] * 1.02), t = XY(o.tb.u + 1, o.tb.v + 1); L.push({ f, x: x / T, y: y / T, ax: go.x / T, ay: go.y / T, back: d > 1, fx: q.x, fy: q.y - 58, fd: t.y + 2 + q.y / 1e3, dep: o.C.y });
    }); this.badSeat = bad;
  },
  gate() { const inn = o => { const { u, v } = UV(o.x, o.y); return u > 1.9 && u < 4.1 && v > 4.1 && v < 6.7; }; this.hatch.setVisible(!(inn(this.p) || (this.sv && this.sv.crew.some(inn)))); },
  /* ---------- 佈置模式 ---------- */
  editOn() { if (this.sv || this.ed) return; this.cmd = null; this.p.path = null; this.follow = false; this.ed = { sel: null, g: null, cx: this.cx, cy: this.cy }; this.ps.setVisible(false); this.psh.setVisible(false); this.hatch.setVisible(true); UI.edit(); },
  editOff() {
    if (!this.ed) return; this.ed.sel = null; this.room(); const p = XY(3, 6.6); if (!this.canReach(p.x, p.y)) { SFX.no(); UI.edit(); return UI.toast('往廚房的路被擋住了，先挪開一點', 1); }
    this.ed = null; const q = XY(14.3, 9.2); if (this.bad(this.p.x, this.p.y) || !this.canReach(this.p.x, this.p.y)) { this.p.x = q.x; this.p.y = q.y; } this.ps.setVisible(true); this.psh.setVisible(true); this.mark.clear(); this.bars.clear(); save(); SFX.ok(); UI.edit(); UI.hud(); UI.hot();
    if (this.badSeat) UI.toast(`有 ${this.badSeat} 個座位客人走不到，不會有人坐`, 1); else UI.toast(`佈置好了，現在有 ${this.M.tables.length} 個座位`, 1);
  },
  fits(f, u = f.u, v = f.v, skip) { const [w, h] = foot(f), a = [u, v, w, h], rug = FURN[f.k].t === 'rug'; if (u < 0 || v < 0 || u + w > 15 || v + h > 15 || FIXED.some(r => hit4(a, r)) || (!rug && hit4(a, DOORWAY))) return false; return !S.room.some(o => o !== f && !(skip && skip.includes(o)) && (FURN[o.k].t === 'rug') === rug && hit4(a, [o.u, o.v, ...foot(o)])); },
  edDown(sx, sy) {
    const E = this.ed, w = this.toWorld(sx, sy); let b = null; const on = o => { if (o.D.t === 'rug') { const { u, v } = UV(w.x, w.y), [a, c] = foot(o.f); return u > o.f.u && u < o.f.u + a && v > o.f.v && v < o.f.v + c; } const i = o.ims[0], q = this.textures.get(i.texture.key).getSourceImage(), x = (w.x - i.x) / i.scaleX + i.originX * q.width, y = (w.y - i.y) / i.scaleY + q.height; if (x < -6 || y < -6 || x > q.width + 6 || y > q.height + 6) return false; const c = q.getContext('2d'), d = c.getImageData(clamp(Math.round(x), 4, q.width - 5) - 4, clamp(Math.round(y), 4, q.height - 5) - 4, 9, 9).data; for (let k = 3; k < d.length; k += 4) if (d[k] > 60) return true; return false; };
    [...this.fs].sort((p, q) => q.ims[0].depth - p.ims[0].depth).forEach(o => { if (!b && on(o)) b = o; }); if (E.sel) { const o = this.fs.find(q => q.f === E.sel); if (o && on(o)) b = o; }
    if (b) { const p = UV(w.x, w.y); E.sel = b.f; E.g = { u: p.u - b.f.u, v: p.v - b.f.v, u0: b.f.u, v0: b.f.v, ok: true, kids: b.D.g === 'table' ? this.fs.filter(o => o.tb === b.f).map(o => ({ f: o.f, u: o.f.u, v: o.f.v })) : [] }; SFX.pick(); } else { E.pan = { sx, sy, cx: E.cx, cy: E.cy }; E.sel = null; } UI.edit();
  },
  edMove(sx, sy) {
    const E = this.ed; if (E.pan) { const z = this.cameras.main.zoom / GAME.dpr; E.cx = E.pan.cx - (sx - E.pan.sx) / z; E.cy = E.pan.cy - (sy - E.pan.sy) / z; return; } if (!E.g) return; E.at = { sx, sy };
    const w = this.toWorld(sx, sy), p = UV(w.x, w.y), f = E.sel, [a, b] = foot(f), u = clamp(Math.round(p.u - E.g.u), 0, 15 - a), v = clamp(Math.round(p.v - E.g.v), 0, 15 - b); if (u === f.u && v === f.v) return; f.u = u; f.v = v; const G = [f, ...E.g.kids.map(k => k.f)]; E.g.kids.forEach(k => { k.f.u = k.u + u - E.g.u0; k.f.v = k.v + v - E.g.v0; }); E.g.ok = G.every(o => this.fits(o, o.u, o.v, G)); this.room();
  },
  edUp() { const E = this.ed, g = E.g; E.pan = E.g = E.at = null; if (!g || !E.sel) return; if (!g.ok) { E.sel.u = g.u0; E.sel.v = g.v0; g.kids.forEach(k => { k.f.u = k.u; k.f.v = k.v; }); SFX.no(); UI.toast('這裡放不下'); this.room(); } else if (E.sel.u !== g.u0 || E.sel.v !== g.v0) { SFX.step(); save(); } UI.edit(); },
  /* 離 (cu, cv) 最近、放得下的格子 */
  spot(f, cu, cv, m = 1e9) { const [w, h] = foot(f), L = []; for (let u = 0; u <= 15 - w; u++) for (let v = 0; v <= 15 - h; v++) { const d = Math.hypot(u + w / 2 - cu, v + h / 2 - cv); if (d < m && this.fits(f, u, v)) L.push([d, u, v]); } L.sort((a, b) => a[0] - b[0]); return L.length ? (FURN[f.k].t === 'rug' ? L[0] : L.slice(0, 40).find(c => this.clear(f, c[1], c[2])) || L[0]).slice(1) : null; },
  /* 擺在這裡會不會堵住廚房或讓別的座位走不到 */
  clear(f, u, v) { const a = [f.u, f.v], on = S.room.includes(f); f.u = u; f.v = v; if (!on) S.room.push(f); this.grid(this.M); this.flood(); const p = XY(3, 6.6), ok = this.canReach(p.x, p.y) && this.M.tables.every(t => t.f === f || this.canReach(t.ax * T, t.ay * T)); if (!on) S.room.pop(); [f.u, f.v] = a; return ok; },
  /* 新椅子優先放到椅子最少的桌子旁邊 */
  byTable(f, c) { const L = []; S.room.forEach(t => { if (FURN[t.k].g !== 'table') return; const n = this.fs.filter(o => o.tb === t).length, d = Math.hypot(t.u + 1 - c.u, t.v + 1 - c.v) / 100; [[-1, 0], [0, -1], [2, 1], [1, 2], [-1, 1], [1, -1], [2, 0], [0, 2]].forEach(([a, b], i) => { if (n < 4 && this.fits(f, t.u + a, t.v + b)) L.push([n + d + i / 1e4, t.u + a, t.v + b]); }); }); const o = L.sort((a, b) => a[0] - b[0]).find(q => this.clear(f, q[1], q[2])); return o && o.slice(1); },
  edAdd(k) {
    const E = this.ed, D = FURN[k]; if (!S.furn[k]) return; if (D.g === 'table' && S.room.filter(f => FURN[f.k].g === 'table').length >= MAX_TABLE) { SFX.no(); return UI.toast(`最多擺 ${MAX_TABLE} 張桌子`); }
    const c = UV(this.cx, this.cy), f = { k, u: 0, v: 0 }, [w, h] = foot(f), b = (D.g === 'chair' && this.byTable(f, c)) || this.spot(f, c.u, c.v);
    if (!b) { SFX.no(); return UI.toast('沒有空位了，先收起一些東西'); } [f.u, f.v] = b; if (!--S.furn[k]) delete S.furn[k]; SFX.step(); S.room.push(f); E.sel = f; const p = XY(f.u + w / 2, f.v + h / 2); E.cx += (p.x - E.cx) * .6; E.cy += (p.y - E.cy) * .6; this.room(); save(); UI.hud(); UI.edit();
  },
  edTurn() { const f = this.ed.sel; if (!f) return; const o = f.f, [a, c] = foot(f); f.f = o ? 0 : 1; const b = this.spot(f, f.u + a / 2, f.v + c / 2, 4); if (!b) { f.f = o; SFX.no(); return UI.toast('轉向的空間不夠'); } [f.u, f.v] = b; SFX.step(); this.room(); save(); },
  edStore() { const f = this.ed.sel; if (!f) return; S.room.splice(S.room.indexOf(f), 1); S.furn[f.k] = (S.furn[f.k] || 0) + 1; this.ed.sel = null; SFX.pick(); this.room(); save(); UI.edit(); },
  edUpd(dt) {
    const E = this.ed, g = this.mark, z = this.cameras.main, W = z.width / z.zoom, H = z.height / z.zoom; if (E.at) { const m = 40, w = z.width / GAME.dpr, h = z.height / GAME.dpr - $('#edbar').offsetHeight, v = 420 * dt; let mv = 0; if (E.at.sx < m) { E.cx -= v; mv = 1; } if (E.at.sx > w - m) { E.cx += v; mv = 1; } if (E.at.sy < m) { E.cy -= v; mv = 1; } if (E.at.sy > h - m) { E.cy += v; mv = 1; } if (mv) this.edMove(E.at.sx, E.at.sy); }
    const lim = (c, a, m) => a >= m ? clamp(c, m / 2 - 90, m / 2 + 130) : clamp(c, a / 2 - 60, m - a / 2 + 60); E.cx = lim(E.cx, W, this.M.w * T); E.cy = clamp(E.cy, Math.min(420, H / 2 - 60), Math.max(860, this.M.h * T - H / 2 + 180)); this.cx = E.cx; this.cy = E.cy; z.centerOn(this.cx, this.cy);
    g.clear(); this.bars.clear(); g.lineStyle(2, 0xffffff, .28); const ln = (a, b, c, d) => { const p = XY(a, b), q = XY(c, d); g.lineBetween(p.x, p.y, q.x, q.y); }; for (let i = 0; i <= 15; i++) { ln(i, i < 9 ? 6 : 0, i, 15); ln(i < 6 ? 9 : 0, i, 15, i); }
    if (E.sel) { const f = E.sel, [w, h] = foot(f), P = [[0, 0], [w, 0], [w, h], [0, h]].map(([a, b]) => XY(f.u + a, f.v + b)), c = !E.g || E.g.ok ? 0x5fd06a : 0xe5533f; g.fillStyle(c, .5).fillPoints(P, true); this.bars.lineStyle(4, c, .95).strokePoints(P, true, true); const o = this.fs.find(q => q.f === f); if (o) o.ims.forEach(i => { if (E.g && !E.g.ok) i.setTint(0xff9a8a); else i.clearTint(); }); }
  },
});
