/* 所有圖都先用程式畫（暫用圖）。
   要換成真的圖：把 PNG 放進 assets/art/，檔名（不含 .png）加進 js/art-list.js，就會自動取代同名的暫用圖。 */
"use strict";
const INK = '#5a3318';
const DEFS = {};      // key -> {w,h,s,res,fn}
const ART = {};       // key -> canvas
const ICON = {};      // key -> dataURL 快取
/* w,h：設計尺寸；s：放進遊戲世界的縮放（1 格 = 64）；res：畫布解析度倍率 */
function def(key, w, h, s, fn, res = 1) { DEFS[key] = { w, h, s, res, fn }; }

/* ---------- 畫圖小工具 ---------- */
const el = (x, y, rx, ry, r = 0) => p => p.ellipse(x, y, rx, ry == null ? rx : ry, r, 0, 7);
const rr = (x, y, w, h, r) => p => p.roundRect(x, y, w, h, r);
const poly = pts => p => { pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); };
/* 通過各中點的平滑封閉曲線 */
const cv = pts => p => {
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = pts.length;
  const s = m(pts[n - 1], pts[0]); p.moveTo(s[0], s[1]);
  pts.forEach((q, i) => { const e = m(q, pts[(i + 1) % n]); p.quadraticCurveTo(q[0], q[1], e[0], e[1]); });
  p.closePath();
};
function mk(fns) { const p = new Path2D(); (Array.isArray(fns) ? fns : [fns]).forEach(f => { const q = new Path2D(); f(q); p.addPath(q); }); return p; }
/* 描邊＋填色＋陰影（sh）＋亮面（hi）。fns 可給多個形狀，會合併成一塊 */
function sh(c, fns, fill, o = {}) {
  fns = Array.isArray(fns) ? fns : [fns];
  const lw = o.lw == null ? 8 : o.lw;
  c.lineJoin = c.lineCap = 'round';
  if (lw) { c.lineWidth = lw; c.strokeStyle = o.ink || INK; fns.forEach(f => c.stroke(mk(f))); }
  c.fillStyle = fill; fns.forEach(f => c.fill(mk(f)));
  [['sh', o.sh], ['hi', o.hi]].forEach(([, v]) => {
    if (!v) return;
    fns.forEach(f => { c.save(); c.clip(mk(f)); c.fillStyle = v[0]; v.slice(1).forEach(g => c.fill(mk(g))); c.restore(); });
  });
}
function ln(c, pts, col, w) { c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach((q, i) => i ? (q.length > 2 ? c.quadraticCurveTo(...q) : c.lineTo(q[0], q[1])) : c.moveTo(q[0], q[1])); c.stroke(); }
function lg(c, y0, y1, a, b) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
function eyes(c, x1, x2, y, r = 1, mad = 0) {
  [x1, x2].forEach((x, i) => {
    sh(c, el(x, y, 5.6 * r, 7.6 * r), '#4a2812', { lw: 0 }); sh(c, el(x + 1.8 * r, y - 3 * r, 2.2 * r, 2.8 * r), '#fff', { lw: 0 });
    if (mad) { const d = i ? 1 : -1; ln(c, [[x + d * 9 * r, y - 15 * r], [x - d * 7 * r, y - 9 * r]], '#4a2812', 4.4 * r); }
  });
}
function cheeks(c, x1, x2, y, r = 1) { c.globalAlpha = .55; [x1, x2].forEach(x => sh(c, el(x, y, 7 * r, 4.4 * r), '#ff8f86', { lw: 0 })); c.globalAlpha = 1; }
function shadow(c, x, y, rx, ry) { sh(c, el(x, y, rx, ry), 'rgba(60,40,10,.2)', { lw: 0 }); }
function leaf(c, x, y, l, w, r, col, dk) { c.save(); c.translate(x, y); c.rotate(r); sh(c, p => { p.moveTo(0, 0); p.quadraticCurveTo(l * .5, -w, l, 0); p.quadraticCurveTo(l * .5, w, 0, 0); }, col, { lw: 5, sh: [dk, p => { p.moveTo(0, 0); p.lineTo(l, 0); p.quadraticCurveTo(l * .5, w, 0, 0); }] }); c.restore(); }
function star(x, y, r, k = .5) { return poly([...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * k : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; })); }

/* ---------- 人物（主角、村民、客人共用） ---------- */
function chibi(c, o) {
  o = Object.assign({ dir: 'down', step: 0, hair: '#8d5630', hairD: '#6f3f1f', hairL: '#a96d40', skin: '#ffe0c4', skinD: '#f5c39d', top: '#ffffff', topD: '#dbe4ee', bot: '#5aa9ea', botD: '#3d86ca', shoe: '#8a4a2a', hat: 'chef', style: 'overall' }, o);
  const side = o.dir === 'side', up = o.dir === 'up', T = { lw: 6 };
  shadow(c, 80, 180, 38, 9);
  // 腳
  const la = o.step ? -7 : 0, lx = side ? (o.step ? 13 : 5) : 13;
  [[80 - lx, la], [80 + lx, 0]].forEach(([x, dy], i) => {
    if (side && o.step) dy = i ? 0 : -4;
    sh(c, rr(x - 8, 156 + dy, 16, 18, 5), o.botD, T);
    sh(c, el(x + (side ? 3 : 0), 175 + dy, 11, 7), o.shoe, T);
  });
  // 手（後層）
  const sw = o.step ? 4 : 0;
  if (!side) { [[-1, sw], [1, -sw]].forEach(([d, y]) => { sh(c, el(80 + d * 33, 155 + y, 8, 8), o.skin, T); sh(c, el(80 + d * 28, 142 + y * .6, 11, 16, -d * .42), o.top, { lw: 6, sh: [o.topD, el(80 + d * 31, 150 + y, 11, 10)] }); }); }
  // 身體
  const bx = side ? 60 : 54, bw = side ? 40 : 52;
  sh(c, rr(bx, 120, bw, 48, 17), o.top, { lw: 6, sh: [o.topD, rr(bx + bw * .7, 118, 40, 60, 4)] });
  if (o.style === 'overall') {
    c.save(); c.clip(mk(rr(bx, 120, bw, 48, 17)));
    sh(c, rr(bx - 2, 146, bw + 4, 30, 4), o.bot, { lw: 0, sh: [o.botD, rr(bx + bw * .7, 140, 40, 40, 2)] });
    if (up) { ln(c, [[66, 120], [94, 150]], o.bot, 8); ln(c, [[94, 120], [66, 150]], o.bot, 8); }
    else { const w = side ? 24 : 32; sh(c, rr(side ? 74 : 64, 130, w, 24, 5), o.bot, { lw: 0 }); if (!side) { ln(c, [[68, 133], [61, 120]], o.bot, 7); ln(c, [[92, 133], [99, 120]], o.bot, 7); sh(c, rr(72, 141, 16, 10, 3), o.botD, { lw: 0 }); } sh(c, el(side ? 92 : 68, 134, 2.8), '#ffd35c', { lw: 0 }); if (!side) sh(c, el(92, 134, 2.8), '#ffd35c', { lw: 0 }); }
    c.restore();
  } else if (o.style === 'dress') sh(c, poly([[62, 128], [98, 128], [112, 166], [48, 166]]), o.bot, { lw: 6, sh: [o.botD, rr(90, 120, 40, 60, 2)] });
  else if (o.style === 'apron') { sh(c, rr(62, 134, 36, 34, 6), o.bot, { lw: 4, sh: [o.botD, rr(88, 120, 40, 60, 2)] }); }
  if (side) { const ax = 78 + (o.step ? 6 : 0); sh(c, el(ax + 6, 156, 8, 8), o.skin, T); sh(c, el(ax, 143, 10, 16, -.3), o.top, { lw: 6, sh: [o.topD, el(ax + 2, 152, 10, 8)] }); }
  // 頭
  const H = { lw: 7 };
  if (o.hat === 'bunny') [[-1, 58], [1, 102]].forEach(([d, x]) => { sh(c, el(x, 34, 12, 34, d * .16), o.skin, H); sh(c, el(x, 38, 5, 22, d * .16), '#ffb3ae', { lw: 0 }); });
  if (o.hat === 'bun') sh(c, el(80, 36, 17, 15), o.hair, H);
  if (o.long && !up) sh(c, rr(33, 80, 94, 58, 26), o.hairD, H);
  if (up) {
    sh(c, [el(34, 98, 7, 9), el(126, 98, 7, 9)], o.skin, H);
    sh(c, cv([[32, 100], [36, 56], [80, 42], [124, 56], [128, 100], [118, 128], [98, 126], [80, 133], [62, 126], [42, 128]]), o.hair, { lw: 7, sh: [o.hairD, el(108, 118, 40, 24)], hi: [o.hairL, el(58, 74, 13, 7, -.5)] });
    ln(c, [[64, 112], [68, 122, 66, 128]], o.hairD, 4); ln(c, [[90, 108], [94, 120, 90, 128]], o.hairD, 4);
  } else if (!side) {
    sh(c, el(80, 88, 48, 42), o.hair, H);
    if (o.hat !== 'bunny') sh(c, [el(34, 99, 8, 9), el(126, 99, 8, 9)], o.skin, H);
    sh(c, el(80, 95, 43, 35), o.skin, { lw: 0, sh: [o.skinD, p => { p.ellipse(80, 95, 43, 35, 0, 0, 7); p.ellipse(76, 90, 44, 35, 0, 0, 7, true); }] });
    if (o.hat !== 'bunny') sh(c, poly([[33, 100], [35, 62], [80, 44], [125, 62], [127, 100], [115, 86], [106, 95], [96, 78], [84, 92], [74, 76], [62, 93], [52, 80], [43, 96]]), o.hair, { lw: 0, sh: [o.hairD, el(120, 80, 14, 30)], hi: [o.hairL, el(60, 64, 16, 6, -.4)] });
    eyes(c, 62, 98, 101); cheeks(c, 50, 110, 113);
    if (o.beard) sh(c, cv([[46, 108], [62, 114], [80, 110], [98, 114], [114, 108], [108, 134], [80, 142], [52, 134]]), o.hair, { lw: 5 });
    sh(c, p => { p.arc(80, 111, 7, 0, Math.PI); p.closePath(); }, '#d8503f', { lw: 3.5 });
    if (o.glasses) { c.lineWidth = 3.5; c.strokeStyle = '#6b4a35'; c.stroke(mk([el(62, 101, 13), el(98, 101, 13)])); ln(c, [[75, 100], [85, 100]], '#6b4a35', 3.5); }
  } else {
    sh(c, el(78, 88, 47, 42), o.hair, { lw: 7, sh: [o.hairD, el(44, 112, 30, 26)], hi: [o.hairL, el(60, 62, 16, 7, -.4)] });
    sh(c, cv([[70, 74], [118, 66], [128, 92], [129, 106], [118, 128], [86, 130], [68, 114]]), o.skin, { lw: 0, sh: [o.skinD, el(82, 130, 30, 10)] });
    sh(c, el(68, 100, 8, 9), o.skin, { lw: 4 });
    sh(c, poly([[60, 90], [66, 56], [98, 48], [122, 62], [128, 92], [116, 80], [106, 90], [96, 76], [86, 90], [76, 82]]), o.hair, { lw: 0 });
    eyes(c, 110, 110, 101); cheeks(c, 98, 98, 114); ln(c, [[114, 114], [119, 117, 123, 112]], '#b8483a', 4);
  }
  // 帽子
  if (o.hat === 'chef') {
    const dx = side ? -3 : 0;
    sh(c, [el(55 + dx, 32, 20, 18), el(105 + dx, 32, 20, 18), el(80 + dx, 23, 25, 20)], '#ffffff', { lw: 7, sh: ['#dfe5ee', el(110 + dx, 46, 26, 16), el(84 + dx, 48, 40, 9)] });
    sh(c, rr(48 + dx, 42, 64, 19, 8), '#ffffff', { lw: 7, sh: ['#e3e8f0', rr(94 + dx, 40, 30, 24, 2)] });
  } else if (o.hat === 'straw') { sh(c, el(80, 60, 60, 15), '#f3cf78', { sh: ['#dcae50', el(80, 70, 60, 10)] }); sh(c, p => { p.moveTo(46, 58); p.quadraticCurveTo(48, 18, 80, 18); p.quadraticCurveTo(112, 18, 114, 58); p.closePath(); }, '#f9da8c', { sh: ['#e3b95c', el(108, 46, 16, 34)] }); ln(c, [[47, 54], [80, 62, 113, 54]], '#e2574a', 8); }
  else if (o.hat === 'cap') { sh(c, p => { p.moveTo(36, 66); p.quadraticCurveTo(38, 28, 80, 28); p.quadraticCurveTo(122, 28, 124, 66); p.closePath(); }, o.capC || '#ef6a55', { sh: ['#cf4d3c', el(120, 50, 18, 34)] }); sh(c, el(80, 68, 34, 9), o.capC || '#ef6a55', {}); sh(c, star(80, 48, 9), '#ffe08a', { lw: 0 }); }
  else if (o.hat === 'bow') sh(c, [poly([[80, 44], [58, 30], [58, 58]]), poly([[80, 44], [102, 30], [102, 58]]), el(80, 44, 7)], '#ff8aa5', { lw: 6 });
}
const HERO = {};
[['down', 0], ['down', 1], ['up', 0], ['up', 1], ['side', 0], ['side', 1]].forEach(([d, s]) => def('hero_' + d + (s ? '_walk' : ''), 160, 192, .52, c => chibi(c, { ...HERO, dir: d, step: s })));
def('npc_shop', 160, 192, .52, c => chibi(c, { hat: 'straw', hair: '#c98a4a', hairD: '#a86c32', hairL: '#e0a868', beard: true, top: '#fff2d8', topD: '#e8d3ab', bot: '#6fae5c', botD: '#548e44', style: 'overall' }));
def('guest_1', 160, 192, .52, c => chibi(c, { hat: 'bow', hair: '#f0b75a', hairD: '#d1933a', hairL: '#ffd48a', long: true, top: '#fff', bot: '#ff9db0', botD: '#e67a92', style: 'dress' }));
def('guest_2', 160, 192, .52, c => chibi(c, { hat: 'cap', hair: '#4b3a36', hairD: '#34272a', hairL: '#6c5650', top: '#ffd76b', topD: '#e6b645', bot: '#4f7f9e', botD: '#3a647f' }));
def('guest_3', 160, 192, .52, c => chibi(c, { hat: 'bun', hair: '#cfcbd6', hairD: '#aaa5b6', hairL: '#ebe8f0', glasses: true, top: '#c3a5dd', topD: '#a486c2', bot: '#f5efe2', botD: '#ddd2bb', style: 'apron' }));
def('guest_4', 160, 192, .52, c => chibi(c, { hat: 'bunny', skin: '#fffaf2', skinD: '#ecdccb', hair: '#fffaf2', hairD: '#ecdccb', hairL: '#fff', top: '#7cc9b8', topD: '#5aa997', bot: '#5e7fb8', botD: '#48659a', style: 'plain' }));

/* ---------- 怪物 ---------- */
def('mob_slime', 132, 118, .5, c => {
  shadow(c, 66, 106, 50, 9);
  sh(c, cv([[14, 108], [24, 60], [34, 24], [66, 18], [98, 24], [108, 60], [118, 108], [66, 112]]), lg(c, 30, 106, '#ffe38a', '#ffc34d'), { sh: ['#f2a93a', el(108, 92, 30, 34)], hi: ['#fff3bf', el(36, 74, 6, 18, .22)] });
  sh(c, p => { p.moveTo(29, 42); p.quadraticCurveTo(34, 17, 66, 17); p.quadraticCurveTo(98, 17, 103, 42); p.quadraticCurveTo(98, 60, 90, 46); p.quadraticCurveTo(82, 40, 78, 54); p.quadraticCurveTo(72, 68, 65, 52); p.quadraticCurveTo(58, 40, 50, 52); p.quadraticCurveTo(38, 62, 29, 42); }, '#a4582a', { lw: 5, sh: ['#86431c', el(98, 40, 14, 16)], hi: ['#cf8450', el(52, 28, 14, 5, -.15)] });
  sh(c, el(66, 13, 9, 9), '#e8483f', { lw: 5, hi: ['#ff9c92', el(63, 10, 3)] });
  eyes(c, 48, 84, 78, 1); cheeks(c, 36, 96, 89); sh(c, p => { p.arc(66, 86, 6, 0, Math.PI); p.closePath(); }, '#c24a36', { lw: 3 });
});
def('mob_mushroom', 136, 140, .5, c => {
  shadow(c, 68, 128, 40, 9);
  sh(c, [el(50, 124, 13, 8), el(86, 124, 13, 8)], '#a9764c', { lw: 6 });
  sh(c, cv([[36, 66], [100, 66], [104, 104], [94, 128], [42, 128], [32, 104]]), '#fff0d6', { sh: ['#ecd2ab', el(98, 104, 18, 40), el(68, 70, 40, 12)] });
  sh(c, p => { p.moveTo(8, 72); p.bezierCurveTo(4, 20, 40, 8, 68, 8); p.bezierCurveTo(96, 8, 132, 20, 128, 72); p.quadraticCurveTo(68, 92, 8, 72); }, lg(c, 8, 80, '#c77bdc', '#9a54bd'), { sh: ['#7f3fa3', el(118, 66, 34, 26)], hi: ['#e2aef0', el(40, 28, 16, 6, -.5)] });
  sh(c, [el(66, 34, 13, 11), el(30, 54, 9, 10), el(102, 52, 11, 12)], '#ffe9f7', { lw: 0 });
  eyes(c, 54, 84, 98, .95, 1); cheeks(c, 42, 96, 108, .9); ln(c, [[62, 113], [69, 107, 76, 113]], '#8a4a2a', 4);
});
def('mob_chili', 116, 148, .5, c => {
  shadow(c, 58, 136, 32, 8);
  sh(c, [el(44, 132, 12, 8), el(74, 132, 12, 8)], '#a92a22', { lw: 6 });
  sh(c, cv([[24, 40], [58, 28], [92, 40], [100, 82], [88, 122], [62, 134], [34, 126], [16, 88]]), lg(c, 30, 130, '#ff6a4a', '#e0392f'), { sh: ['#b9261f', el(96, 98, 22, 44)], hi: ['#ffb199', el(32, 66, 6, 17, .2)] });
  sh(c, cv([[20, 48], [30, 26], [58, 20], [88, 26], [98, 48], [80, 42], [68, 54], [56, 42], [42, 54], [34, 42]]), '#6cb84a', { lw: 6, sh: ['#4c9433', el(92, 36, 16, 16)] });
  ln(c, [[58, 24], [58, 10, 74, 8]], INK, 15); ln(c, [[58, 24], [58, 10, 74, 8]], '#4c9433', 8);
  eyes(c, 42, 74, 80, 1.05, 1); cheeks(c, 30, 88, 94); sh(c, p => { p.moveTo(46, 98); p.lineTo(72, 98); p.quadraticCurveTo(70, 112, 59, 112); p.quadraticCurveTo(48, 112, 46, 98); }, '#7a1712', { lw: 4 }); sh(c, [poly([[49, 99], [56, 99], [52, 105]]), poly([[62, 99], [69, 99], [66, 105]])], '#fff', { lw: 0 });
});
def('boss_toast', 260, 270, .66, c => {
  shadow(c, 130, 252, 84, 14);
  sh(c, [el(96, 244, 24, 14), el(164, 244, 24, 14)], '#6b3d20', {});
  sh(c, [el(28, 164, 18, 26, .5), el(232, 164, 18, 26, -.5)], '#7a4824', {});
  const toast = p => { p.moveTo(52, 236); p.lineTo(50, 128); p.bezierCurveTo(10, 118, 18, 52, 76, 54); p.quadraticCurveTo(130, 40, 184, 54); p.bezierCurveTo(242, 52, 250, 118, 210, 128); p.lineTo(208, 236); p.quadraticCurveTo(130, 252, 52, 236); };
  sh(c, toast, '#6b3d20', { lw: 10, sh: ['#4d2912', el(218, 180, 34, 90)] });
  sh(c, p => { p.moveTo(68, 222); p.lineTo(66, 118); p.bezierCurveTo(36, 108, 42, 70, 82, 70); p.quadraticCurveTo(130, 58, 178, 70); p.bezierCurveTo(218, 70, 224, 108, 194, 118); p.lineTo(192, 222); p.quadraticCurveTo(130, 234, 68, 222); }, lg(c, 66, 226, '#f3bd6c', '#d58a3c'), { lw: 0, sh: ['#a75f24', el(200, 200, 46, 60), el(60, 86, 18, 12), el(168, 224, 40, 14)], hi: ['#ffd998', el(86, 90, 20, 8, -.2)] });
  sh(c, [el(92, 208, 8, 6), el(166, 88, 9, 5), el(180, 172, 6, 8), el(80, 180, 5)], '#8f4d1c', { lw: 0 });
  sh(c, rr(108, 182, 46, 34, 7), '#ffe886', { lw: 6, sh: ['#f2c94c', rr(108, 204, 46, 14, 2)], hi: ['#fff8cf', el(120, 191, 8, 4, -.3)] });
  eyes(c, 98, 162, 132, 2, 1);
  sh(c, p => { p.moveTo(104, 158); p.quadraticCurveTo(130, 148, 156, 158); p.quadraticCurveTo(150, 178, 130, 178); p.quadraticCurveTo(110, 178, 104, 158); }, '#5e1d12', { lw: 5 }); sh(c, [poly([[112, 157], [122, 154], [118, 164]]), poly([[138, 154], [148, 157], [142, 164]])], '#fff', { lw: 0 });
  sh(c, poly([[82, 56], [74, 12], [102, 32], [130, 4], [158, 32], [186, 12], [178, 56]]), lg(c, 8, 56, '#ffe27a', '#f0ad2e'), { sh: ['#d18e1c', rr(156, 0, 40, 60, 2)] });
  sh(c, [el(130, 38, 8), el(98, 42, 5), el(162, 42, 5)], '#ef5a4c', { lw: 4 });
});

/* ---------- 作物 ---------- */
const G1 = '#7cc85a', G2 = '#55a43f', G3 = '#a6e07c';
def('crop_sprout', 96, 96, .62, c => { shadow(c, 48, 80, 22, 6); ln(c, [[48, 80], [46, 62, 48, 52]], INK, 10); ln(c, [[48, 80], [46, 62, 48, 52]], G2, 5); leaf(c, 48, 56, 27, 13, -2.6, G1, G2); leaf(c, 48, 56, 27, 13, -.5, G3, G1); });
function bushy(c, n, col, dk) { [[-2.9, 34], [-.25, 34], [-2.35, 38], [-.8, 38], [-1.57, 40]].slice(0, n).forEach(([r, l]) => leaf(c, 48, 82, l, 14, r, col, dk)); }
def('crop_potato_grow', 96, 112, .62, c => { c.translate(0, 14); shadow(c, 48, 82, 30, 7); bushy(c, 5, G1, G2); });
def('crop_potato_ripe', 96, 112, .62, c => {
  c.translate(0, 14); shadow(c, 48, 86, 36, 8); bushy(c, 5, G1, G2); leaf(c, 46, 60, 34, 15, -2, G3, G1); leaf(c, 50, 60, 34, 15, -1.1, G3, G1);
  sh(c, el(28, 80, 17, 11, .35), '#b5548c', { lw: 6, sh: ['#93396f', el(32, 88, 16, 8)], hi: ['#d98bb8', el(24, 75, 6, 2.5, .3)] }); sh(c, el(64, 82, 19, 12, -.25), '#c05f96', { lw: 6, sh: ['#93396f', el(68, 90, 18, 8)], hi: ['#e09bc3', el(58, 77, 7, 2.6, -.2)] });
});
def('crop_tomato_grow', 96, 128, .62, c => { shadow(c, 48, 112, 24, 6); ln(c, [[48, 112], [48, 36]], INK, 9); ln(c, [[48, 112], [48, 36]], '#c08a50', 4); [[96, -2.8], [90, -.3], [72, -2.5], [66, -.6], [50, -2.2], [48, -.9]].forEach(([y, r], i) => leaf(c, 48, y, 30, 13, r, i % 2 ? G3 : G1, G2)); });
def('crop_tomato_ripe', 96, 128, .62, c => {
  shadow(c, 48, 114, 30, 7); ln(c, [[48, 112], [48, 24]], INK, 9); ln(c, [[48, 112], [48, 24]], '#c08a50', 4);
  [[98, -2.9], [96, -.2], [76, -2.6], [70, -.5], [50, -2.4], [48, -.7], [36, -1.8]].forEach(([y, r], i) => leaf(c, 48, y, 34, 15, r, i % 2 ? G3 : G1, G2));
  [[28, 70, 13], [68, 62, 14], [46, 92, 14], [70, 94, 11]].forEach(([x, y, r]) => { sh(c, el(x, y, r, r * .92), '#f0503f', { lw: 5.5, sh: ['#cc3227', el(x + 5, y + 7, r, r * .7)], hi: ['#ffb3a2', el(x - 4, y - 4, 3.4, 2.4, -.5)] }); sh(c, star(x, y - r * .75, 6.5, .42), G2, { lw: 0 }); });
});
function stalks(c, col, dk, head) { [[-26, -.16], [24, .16], [-14, -.08], [13, .08], [0, 0]].forEach(([x, r], i) => { c.save(); c.translate(48 + x, 112); c.rotate(r); const h = 66 + (i % 3) * 8; ln(c, [[0, 0], [0, -h]], INK, 8); ln(c, [[0, 0], [0, -h]], dk, 4); if (head) { sh(c, [el(0, -h - 8, 6, 9), el(-6, -h + 5, 6, 8, -.4), el(6, -h + 5, 6, 8, .4), el(-6, -h + 18, 6, 8, -.4), el(6, -h + 18, 6, 8, .4)], col, { lw: 5 }); ln(c, [[0, -h - 10], [0, -h + 22]], dk, 2.4); } else leaf(c, 0, -h * .5, 26, 7, i % 2 ? -.9 : -2.2, col, dk); c.restore(); }); }
def('crop_wheat_grow', 96, 128, .62, c => { shadow(c, 48, 112, 30, 7); stalks(c, G3, G2, 0); });
def('crop_wheat_ripe', 96, 128, .62, c => { shadow(c, 48, 114, 34, 7); stalks(c, '#ffd25e', '#d9992e', 1); });
function berryBush(c, ripe) {
  shadow(c, 48, 100, 36, 8);
  sh(c, [el(28, 78, 20, 20), el(68, 78, 20, 20), el(48, 58, 25, 24), el(48, 84, 26, 16)], '#64b24f', { sh: ['#468e3a', el(76, 90, 26, 18), el(40, 100, 40, 12)], hi: ['#93d873', el(38, 48, 12, 6, -.5), el(22, 68, 7, 4, -.5)] });
  if (ripe) [[30, 70], [40, 78], [60, 62], [70, 72], [50, 90], [46, 52], [66, 88], [24, 86]].forEach(([x, y]) => { sh(c, el(x, y, 7.4), '#5572d6', { lw: 4, sh: ['#3a51ad', el(x + 3, y + 4, 6, 4)], hi: ['#b7c8ff', el(x - 2.4, y - 2.6, 2.2)] }); });
}
def('crop_berry_grow', 96, 112, .62, c => berryBush(c, 0));
def('crop_berry_ripe', 96, 112, .62, c => berryBush(c, 1));
def('soil_dry', 80, 80, .8, c => { sh(c, rr(4, 4, 72, 72, 16), '#a8713f', { lw: 5, ink: '#855429', hi: ['#bf8850', rr(8, 12, 64, 8, 4), rr(8, 32, 64, 8, 4), rr(8, 52, 64, 8, 4)] }); });
def('soil_wet', 80, 80, .8, c => { sh(c, rr(4, 4, 72, 72, 16), '#74472a', { lw: 5, ink: '#5a351c', hi: ['#875637', rr(8, 12, 64, 8, 4), rr(8, 32, 64, 8, 4), rr(8, 52, 64, 8, 4)] }); });

/* ---------- 道具圖示 ---------- */
const I = (k, fn) => def(k, 96, 96, .42, fn);
I('it_tomato', c => { sh(c, el(48, 54, 35, 32), '#f0503f', { sh: ['#cc3227', el(64, 74, 34, 24)], hi: ['#ffb3a2', el(32, 42, 9, 6, -.5)] }); sh(c, star(48, 26, 18, .4), G1, { lw: 5 }); ln(c, [[48, 24], [50, 14]], G2, 6); });
I('it_wheat', c => { c.save(); c.translate(48, 50); c.rotate(.3); [-15, 15, 0].forEach(x => { ln(c, [[x * .3, 38], [x, -4]], INK, 9); ln(c, [[x * .3, 38], [x, -4]], '#d9992e', 4); sh(c, [el(x, -30, 6, 10), el(x - 7, -18, 6, 9, -.4), el(x + 7, -18, 6, 9, .4), el(x - 7, -5, 6, 9, -.4), el(x + 7, -5, 6, 9, .4)], '#ffd25e', { lw: 5 }); }); sh(c, rr(-12, 14, 24, 9, 4), '#e2574a', { lw: 5 }); c.restore(); });
I('it_mushroom', c => { sh(c, cv([[34, 48], [62, 48], [66, 78], [60, 88], [36, 88], [30, 78]]), '#fff0d6', { sh: ['#ecd2ab', el(62, 72, 10, 24)] }); sh(c, p => { p.moveTo(10, 54); p.bezierCurveTo(8, 20, 30, 10, 48, 10); p.bezierCurveTo(66, 10, 88, 20, 86, 54); p.quadraticCurveTo(48, 66, 10, 54); }, '#b46acb', { sh: ['#8d48a8', el(78, 50, 24, 18)], hi: ['#e2aef0', el(30, 26, 9, 4, -.5)] }); sh(c, [el(50, 30, 8, 7), el(26, 44, 5), el(70, 44, 6)], '#ffe9f7', { lw: 0 }); });
I('it_chili', c => { sh(c, p => { p.moveTo(26, 26); p.bezierCurveTo(54, 14, 66, 30, 60, 52); p.bezierCurveTo(56, 70, 66, 78, 82, 82); p.bezierCurveTo(50, 94, 26, 78, 26, 50); p.closePath(); }, '#ee4335', { sh: ['#bf2a22', p => { p.moveTo(58, 36); p.bezierCurveTo(50, 80, 60, 80, 82, 82); p.lineTo(90, 90); p.lineTo(90, 30); p.closePath(); }], hi: ['#ffa894', el(36, 48, 4, 12, .1)] }); sh(c, cv([[20, 30], [28, 16], [48, 14], [58, 26], [40, 30]]), G1, { lw: 6 }); ln(c, [[36, 18], [32, 8, 24, 6]], G2, 6); });
I('it_jelly', c => { sh(c, p => { p.moveTo(18, 82); p.lineTo(26, 38); p.quadraticCurveTo(48, 20, 70, 38); p.lineTo(78, 82); p.quadraticCurveTo(48, 92, 18, 82); }, lg(c, 28, 88, '#fff0a8', '#ffcb55'), { sh: ['#efaa38', el(76, 72, 16, 26)], hi: ['#fffbe0', el(34, 56, 4, 12, .2)] }); sh(c, el(48, 34, 21, 8), '#a4582a', { lw: 0 }); });
I('it_wood', c => { [[30, 66], [66, 66], [48, 40]].forEach(([x, y]) => { sh(c, el(x, y, 18, 17), '#f2cd8f', { lw: 11, ink: INK }); c.lineWidth = 5; c.strokeStyle = '#a9713f'; c.stroke(mk(el(x, y, 18, 17))); c.lineWidth = 2.6; c.strokeStyle = '#cf9a58'; c.stroke(mk([el(x, y, 10, 9), el(x, y, 4)])); }); });
I('it_ore', c => { sh(c, poly([[16, 70], [22, 40], [44, 22], [70, 28], [84, 54], [76, 80], [36, 84]]), '#9aa6b8', { sh: ['#76839a', poly([[50, 90], [58, 50], [84, 40], [96, 90]])], hi: ['#c9d2df', poly([[26, 44], [44, 28], [50, 40], [34, 54]])] }); sh(c, [poly([[38, 60], [46, 52], [54, 60], [46, 68]]), poly([[60, 44], [66, 38], [72, 46], [65, 52]]), poly([[62, 70], [67, 65], [72, 71], [67, 76]])], '#ffd98a', { lw: 0 }); });
I('it_butter', c => { [0, 1, 2, 3, 4, 5].forEach(i => { const a = i * Math.PI / 3 + .3; ln(c, [[48 + Math.cos(a) * 36, 48 + Math.sin(a) * 36], [48 + Math.cos(a) * 43, 48 + Math.sin(a) * 43]], '#ffc93c', 5); }); sh(c, poly([[18, 50], [58, 32], [82, 44], [82, 64], [42, 82], [18, 70]]), '#ffd84f', { sh: ['#e8ac2a', poly([[42, 62], [82, 44], [82, 66], [42, 84]])], hi: ['#fff3b0', poly([[18, 50], [58, 32], [82, 44], [42, 62]])] }); sh(c, star(62, 63, 9), '#fff', { lw: 0 }); });
function plate(c) { sh(c, el(48, 66, 42, 20), '#fff', { lw: 7, sh: ['#dfe4ee', el(52, 76, 40, 13)] }); sh(c, el(48, 63, 29, 12), '#eef2f8', { lw: 0 }); }
function steam(c) { c.globalAlpha = .85; [[34, 24], [50, 18], [64, 25]].forEach(([x, y]) => ln(c, [[x, y], [x - 6, y - 7, x, y - 13]], '#fff', 5)); c.globalAlpha = 1; }
I('dish_bakedpotato', c => { plate(c); sh(c, el(48, 52, 34, 17, -.16), '#a84a80', { sh: ['#823061', el(54, 64, 34, 11, -.16)] }); sh(c, el(48, 45, 22, 9, -.16), '#ffb23e', { lw: 0, hi: ['#ffdc7a', el(42, 43, 11, 4, -.16)] }); steam(c); });
I('dish_tomatoegg', c => { plate(c); sh(c, [el(30, 54, 15, 11), el(62, 52, 17, 13), el(46, 42, 17, 13), el(48, 60, 18, 9)], '#ffd95a', { lw: 6, sh: ['#f0b332', el(56, 66, 34, 9)], hi: ['#fff0a5', el(40, 36, 8, 4)] }); sh(c, [el(30, 48, 9, 7, .4), el(60, 60, 9, 6), el(68, 42, 8, 7, -.4), el(46, 54, 7, 5)], '#ee5544', { lw: 0 }); sh(c, [el(40, 44, 3), el(54, 46, 3), el(36, 60, 3), el(62, 50, 2.6)], '#62b34a', { lw: 0 }); });
I('dish_soup', c => { sh(c, p => { p.moveTo(8, 48); p.quadraticCurveTo(12, 86, 48, 86); p.quadraticCurveTo(84, 86, 88, 48); p.closePath(); }, '#ef7a5e', { sh: ['#cd5a42', el(76, 70, 22, 24)] }); sh(c, el(48, 48, 41, 17), '#fff', { lw: 6 }); sh(c, el(48, 48, 34, 12.5), '#f7e2bb', { lw: 0 }); [[36, 46], [58, 50]].forEach(([x, y]) => { sh(c, [el(x, y - 3, 10, 6), rr(x - 3, y - 2, 6, 9, 2)], '#d2a4e0', { lw: 3.4 }); }); sh(c, [el(48, 40, 2.4), el(70, 46, 2.4), el(26, 50, 2.4), el(46, 56, 2.2)], '#62b34a', { lw: 0 }); steam(c); });
I('dish_spicyfries', c => { [[26, -.3], [38, -.14], [50, .04], [62, .2], [32, -.05], [56, .12], [44, 0]].forEach(([x, r], i) => { c.save(); c.translate(x, 56); c.rotate(r); sh(c, rr(-6, -40 + (i % 3) * 6, 12, 48, 3), i % 2 ? '#ffb24a' : '#ff9a36', { lw: 5 }); c.restore(); }); sh(c, [el(34, 32, 3), el(52, 26, 3), el(60, 40, 3), el(42, 42, 3)], '#d8302a', { lw: 0 }); sh(c, poly([[14, 50], [80, 50], [72, 90], [24, 90]]), '#fff7e6', { sh: ['#e9d3a8', poly([[62, 44], [90, 44], [90, 96], [58, 96]])] }); sh(c, [poly([[26, 50], [38, 50], [38, 90], [31, 90]]), poly([[50, 50], [62, 50], [58, 90], [49, 90]])], '#ef5a4c', { lw: 0 }); });
I('dish_pancake', c => { plate(c); [[64], [53], [42]].forEach(([y]) => sh(c, el(46, y, 31, 11), '#f4b65c', { lw: 6, sh: ['#d18a35', el(46, y + 7, 32, 7)] })); sh(c, el(46, 39, 25, 7), '#ffdc94', { lw: 0 }); sh(c, p => { p.moveTo(30, 38); p.quadraticCurveTo(46, 28, 62, 38); p.quadraticCurveTo(66, 60, 60, 56); p.quadraticCurveTo(54, 40, 48, 48); p.quadraticCurveTo(42, 56, 38, 46); p.quadraticCurveTo(28, 50, 30, 38); }, '#a65322', { lw: 0 }); [[40, 30], [54, 31], [47, 22], [76, 66], [70, 73]].forEach(([x, y]) => sh(c, el(x, y, 6.4), '#5572d6', { lw: 4, hi: ['#b7c8ff', el(x - 2, y - 2, 2)] })); });
/* 武器：握把在下、朝上；揮動時會以底部為軸旋轉 */
I('gear_spoon', c => { c.save(); c.translate(48, 48); c.rotate(.6); sh(c, rr(-5, -6, 10, 50, 5), '#c98f4e', { sh: ['#a36c33', rr(1, -6, 10, 50, 2)] }); sh(c, el(0, -22, 16, 20), '#dca45f', { sh: ['#b57d40', el(5, -18, 12, 16)] }); sh(c, el(-1, -23, 9, 12), '#b57d40', { lw: 0 }); c.restore(); });
I('gear_pan', c => { c.save(); c.translate(48, 50); c.rotate(.6); sh(c, rr(-6, 6, 12, 40, 6), '#e2574a', { sh: ['#b93c32', rr(1, 0, 12, 50, 2)] }); sh(c, el(0, -18, 28, 27), '#5c6675', { sh: ['#434b59', el(8, -10, 26, 24)] }); sh(c, el(0, -19, 20, 19), '#758194', { lw: 0, hi: ['#a9b4c5', el(-7, -27, 8, 4, -.5)] }); c.restore(); });
I('gear_pin', c => { c.save(); c.translate(48, 48); c.rotate(.6); sh(c, [rr(-5, -44, 10, 88, 5)], '#b8793f', {}); sh(c, rr(-13, -31, 26, 60, 10), '#eabf80', { sh: ['#c8965a', rr(4, -34, 20, 70, 2)], hi: ['#ffe0ac', rr(-8, -24, 5, 40, 3)] }); c.restore(); });
I('gear_shield', c => { sh(c, el(48, 50, 38, 37), '#9fb0c4', { sh: ['#7b8ca3', el(58, 62, 36, 32)] }); sh(c, el(47, 48, 27, 26), '#c5d1df', { lw: 0, hi: ['#eef4fb', el(36, 36, 11, 5, -.6)] }); sh(c, el(48, 48, 9, 9), '#e2574a', { lw: 6, hi: ['#ff9b8f', el(45, 45, 3)] }); });
/* 種子袋：把作物圖示疊在紙袋上 */
function packet(k) { return c => { sh(c, cv([[18, 14], [78, 14], [80, 50], [80, 90], [16, 90], [16, 50]]), '#f7e6bf', { sh: ['#dfc48c', rr(66, 0, 30, 96, 2)] }); sh(c, rr(18, 14, 60, 13, 4), '#7cc85a', { lw: 5 }); const a = ART[k]; if (a) c.drawImage(a, 24, 32, 48, 48); }; }

/* ---------- 建築與場景 ---------- */
function tiles(c, x, y, w, h, r, a, b) { for (let j = 0; j * r < h + r; j++) for (let i = -1; i * r * 2 < w + r * 2; i++) { c.fillStyle = (i + j) % 2 ? a : b; c.beginPath(); c.ellipse(x + i * r * 2 + (j % 2 ? r : 0), y + j * r, r, r * 1.1, 0, 0, Math.PI); c.fill(); } }
function win(c, x, y, w, h) { sh(c, rr(x, y, w, h, 8), '#b87a42', { lw: 6 }); sh(c, rr(x + 6, y + 6, w - 12, h - 12, 4), lg(c, y, y + h, '#cdeeff', '#8ccbf0'), { lw: 0, hi: ['rgba(255,255,255,.75)', poly([[x + 8, y + h * .6], [x + w * .5, y + 6], [x + w * .7, y + 6], [x + 8, y + h * .85]])] }); ln(c, [[x + w / 2, y + 5], [x + w / 2, y + h - 5]], '#b87a42', 5); ln(c, [[x + 5, y + h / 2], [x + w - 5, y + h / 2]], '#b87a42', 5); }
function awning(c, x, y, w, h, n, a, b) { const s = w / n; c.save(); for (let i = 0; i < n; i++) { const X = x + i * s; sh(c, p => { p.moveTo(X, y); p.lineTo(X + s, y); p.lineTo(X + s, y + h); p.arc(X + s / 2, y + h, s / 2, 0, Math.PI); p.closePath(); }, i % 2 ? a : b, { lw: 6 }); } for (let i = 0; i < n; i++) { const X = x + i * s; sh(c, p => { p.moveTo(X, y); p.lineTo(X + s, y); p.lineTo(X + s, y + h); p.arc(X + s / 2, y + h, s / 2, 0, Math.PI); p.closePath(); }, i % 2 ? a : b, { lw: 0, sh: ['rgba(120,40,20,.13)', rr(X, y + h * .72, s, h, 0)] }); } c.restore(); }
def('b_house', 320, 330, .9, c => {
  shadow(c, 168, 312, 150, 14);
  sh(c, rr(226, 34, 34, 70, 4), '#c97b5a', { sh: ['#a75c3e', rr(246, 30, 20, 80, 0)] }); sh(c, rr(220, 26, 46, 14, 4), '#e09a78', {});
  sh(c, rr(44, 150, 232, 160, 8), '#fff1d6', { sh: ['#ecd3a6', rr(44, 146, 232, 34, 0), rr(236, 150, 60, 170, 0)] });
  sh(c, rr(44, 284, 232, 26, 6), '#c8b49a', { lw: 6 });
  sh(c, poly([[12, 172], [70, 62], [250, 62], [308, 172]]), '#ea7350', { lw: 9 });
  c.save(); c.clip(mk(poly([[12, 172], [70, 62], [250, 62], [308, 172]]))); tiles(c, 6, 58, 310, 120, 16, '#ea7350', '#dc6241'); c.fillStyle = 'rgba(255,220,170,.35)'; c.fill(mk(poly([[12, 172], [70, 62], [120, 62], [80, 172]]))); c.restore();
  sh(c, rr(4, 164, 312, 18, 8), '#b87a42', { lw: 7 });
  sh(c, p => { p.moveTo(130, 308); p.lineTo(130, 238); p.arc(160, 238, 30, Math.PI, 0); p.lineTo(190, 308); p.closePath(); }, '#a9683a', { sh: ['#8a4f27', rr(170, 200, 30, 110, 0)] }); sh(c, el(180, 268, 4.6), '#ffd35c', { lw: 3.5 }); sh(c, rr(146, 226, 28, 22, 6), '#cdeeff', { lw: 5 });
  win(c, 62, 206, 50, 50); win(c, 210, 206, 50, 50);
  [[62], [210]].forEach(([x]) => { sh(c, rr(x - 4, 256, 58, 16, 5), '#b87a42', { lw: 6 }); [[8, '#ff8aa5'], [25, '#ffd35c'], [42, '#ff8aa5']].forEach(([d, k]) => { sh(c, el(x + d, 252, 8), G1, { lw: 0 }); sh(c, el(x + d, 249, 5.4), k, { lw: 0 }); }); });
}, 1.5);
def('b_shop', 380, 340, .9, c => {
  shadow(c, 196, 322, 180, 14);
  sh(c, rr(24, 92, 332, 226, 10), '#ffe9c2', { sh: ['#ecc98e', rr(24, 86, 332, 96, 0), rr(320, 92, 50, 240, 0)] });
  for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) if ((i * 3 + j * 5) % 4 === 0) sh(c, rr(40 + i * 44 + (j % 2) * 18, 178 + j * 16, 34, 10, 3), '#f7d8a4', { lw: 0 });
  sh(c, rr(24, 262, 332, 56, 6), '#b9cf8c', { lw: 7 }); for (let i = 1; i < 14; i++) ln(c, [[24 + i * 24, 266], [24 + i * 24, 314]], '#9cb56e', 3);
  sh(c, rr(14, 70, 352, 34, 8), '#c98545', { sh: ['#a96a30', rr(14, 90, 352, 20, 0)] });
  awning(c, 14, 104, 352, 38, 9, '#fff3dc', '#ec5a4b');
  sh(c, rr(110, 18, 160, 66, 18), '#d99a55', { lw: 9, sh: ['#b97838', rr(110, 66, 160, 30, 0)] }); sh(c, rr(120, 28, 140, 46, 12), '#eab574', { lw: 0 });
  sh(c, [el(178, 44, 10), el(202, 44, 10), el(190, 38, 12)], '#fff', { lw: 5 }); sh(c, rr(174, 48, 32, 16, 4), '#fff', { lw: 5 }); [[142], [238]].forEach(([x]) => sh(c, star(x, 52, 13), '#ffd35c', { lw: 5 }));
  win(c, 44, 178, 92, 72); win(c, 244, 178, 92, 72);
  sh(c, p => { p.moveTo(156, 316); p.lineTo(156, 214); p.arc(190, 214, 34, Math.PI, 0); p.lineTo(224, 316); p.closePath(); }, '#b87a42', { sh: ['#95592b', rr(204, 170, 30, 150, 0)] }); sh(c, p => { p.moveTo(168, 256); p.lineTo(168, 214); p.arc(190, 214, 22, Math.PI, 0); p.lineTo(212, 256); p.closePath(); }, '#cdeeff', { lw: 5 }); sh(c, el(214, 274, 5), '#ffd35c', { lw: 4 });
}, 1.5);
def('b_stall', 250, 230, .82, c => {
  shadow(c, 128, 216, 112, 12);
  [[26], [212]].forEach(([x]) => sh(c, rr(x, 60, 13, 152, 4), '#b87a42', {}));
  sh(c, rr(14, 142, 222, 70, 8), '#d99a55', { sh: ['#b97838', rr(14, 188, 222, 30, 0)] }); for (let i = 1; i < 6; i++) ln(c, [[14 + i * 37, 160], [14 + i * 37, 208]], '#b97838', 3);
  sh(c, rr(6, 132, 238, 20, 7), '#f0c48a', {});
  [[24, '#f0503f'], [96, '#ff9d3a'], [168, '#8a62c9']].forEach(([x, k]) => { [[12, 0], [30, 0], [48, 0], [21, -11], [39, -11]].forEach(([a, b]) => { sh(c, el(x + a, 122 + b, 10), k, { lw: 5, hi: ['rgba(255,255,255,.55)', el(x + a - 3, 119 + b, 3)] }); }); sh(c, rr(x, 120, 60, 18, 4), '#c98545', { lw: 6 }); });
  sh(c, rr(8, 18, 234, 26, 8), '#7cc85a', {}); awning(c, 8, 38, 234, 26, 7, '#fff7e4', '#6dbb52');
}, 1.4);
def('o_stove', 140, 160, .56, c => {
  shadow(c, 72, 148, 58, 9);
  sh(c, rr(16, 58, 108, 90, 10), '#e8785a', { sh: ['#c25539', rr(100, 58, 40, 100, 0)] }); sh(c, rr(10, 48, 120, 18, 6), '#fff1d6', {});
  sh(c, p => { p.moveTo(40, 138); p.lineTo(40, 108); p.arc(70, 108, 30, Math.PI, 0); p.lineTo(100, 138); p.closePath(); }, '#5a2b18', { lw: 7 }); sh(c, cv([[50, 138], [54, 112], [62, 122], [70, 98], [80, 120], [86, 114], [92, 138]]), '#ff9d2e', { lw: 0 }); sh(c, cv([[60, 138], [66, 122], [72, 114], [80, 126], [82, 138]]), '#ffe07a', { lw: 0 });
  sh(c, [el(70, 38, 36, 10)], '#4d5665', {}); sh(c, rr(36, 22, 68, 28, 9), '#66717f', { sh: ['#4d5665', rr(84, 20, 30, 34, 0)] }); sh(c, el(70, 22, 34, 9), '#fbe0a8', { lw: 6 }); sh(c, [el(58, 21, 6, 3.4), el(80, 23, 6, 3.4)], '#ef5a4c', { lw: 0 });
});
def('o_bench', 150, 130, .6, c => {
  shadow(c, 76, 118, 62, 8); [[24], [112]].forEach(([x]) => sh(c, rr(x, 66, 16, 52, 4), '#a9683a', {})); sh(c, rr(12, 52, 128, 24, 6), '#d99a55', { sh: ['#b97838', rr(12, 66, 128, 12, 0)] });
  sh(c, poly([[34, 26], [92, 26], [104, 34], [84, 40], [80, 52], [46, 52], [48, 40], [34, 38]]), '#8492a6', { sh: ['#65728a', poly([[34, 36], [104, 34], [84, 44], [80, 56], [40, 56]])] });
  ln(c, [[96, 50], [124, 20]], INK, 13); ln(c, [[96, 50], [124, 20]], '#c98f4e', 6); c.save(); c.translate(124, 20); c.rotate(.78); sh(c, rr(-18, -11, 36, 20, 4), '#9fb0c4', { lw: 6 }); c.restore();
});
def('o_sign', 90, 104, .6, c => { shadow(c, 45, 96, 22, 5); sh(c, rr(39, 40, 12, 56, 3), '#a9683a', { lw: 7 }); sh(c, poly([[10, 16], [66, 16], [82, 33], [66, 50], [10, 50]]), '#eab574', { sh: ['#c98f4e', rr(10, 40, 80, 14, 0)] }); ln(c, [[22, 28], [56, 28]], '#a9683a', 4); ln(c, [[22, 38], [46, 38]], '#a9683a', 4); });
function tree(c, a, b, d, fruit) {
  shadow(c, 90, 208, 52, 11);
  sh(c, cv([[74, 140], [106, 140], [104, 180], [116, 212], [90, 208], [64, 212], [76, 180]]), '#a9683a', { sh: ['#834a22', el(108, 180, 14, 50)] });
  sh(c, [el(48, 104, 40, 38), el(132, 104, 40, 38), el(90, 60, 50, 48), el(90, 118, 52, 38)], a, { sh: [b, el(138, 128, 50, 36), el(80, 158, 70, 22), el(130, 76, 14, 24)], hi: [d, el(68, 36, 22, 12, -.5), el(30, 86, 12, 8, -.6)] });
  if (fruit) [[60, 74], [112, 62], [90, 108], [48, 118], [134, 112]].forEach(([x, y]) => sh(c, el(x, y, 9), fruit, { lw: 5, hi: ['rgba(255,255,255,.7)', el(x - 3, y - 3, 2.6)] }));
}
def('o_tree', 180, 222, .62, c => tree(c, '#7cc458', '#559c3c', '#ade383', 0));
def('o_tree_fruit', 180, 222, .62, c => tree(c, '#7cc458', '#559c3c', '#ade383', '#ff7e56'));
def('o_tree_dark', 180, 222, .66, c => tree(c, '#4e9e6a', '#2f7450', '#7cc78c', 0));
def('o_pine', 160, 230, .64, c => { shadow(c, 80, 216, 44, 10); sh(c, rr(68, 168, 24, 48, 6), '#8a5230', { sh: ['#6a3a1e', rr(82, 160, 20, 60, 0)] }); [[176, 68], [128, 56], [80, 42]].forEach(([y, w]) => sh(c, cv([[80, y - 84], [80 + w * .6, y - 30], [80 + w * 1.15, y + 8], [80 + w * .4, y + 6], [80, y + 14], [80 - w * .4, y + 6], [80 - w * 1.15, y + 8], [80 - w * .6, y - 30]]), '#3f8f68', { sh: ['#2a6a4e', cv([[84, y - 70], [80 + w * 1.4, y - 30], [80 + w * 1.4, y + 30], [80 + w * .2, y + 30]])], hi: ['#6fbf8c', el(80 - w * .35, y - 18, w * .2, 6, -.7)] })); });
def('o_bush', 110, 84, .6, c => { shadow(c, 55, 74, 44, 8); sh(c, [el(30, 54, 24, 20), el(80, 54, 24, 20), el(55, 38, 30, 26)], '#74bd55', { sh: ['#4f9439', el(86, 64, 30, 16), el(50, 74, 44, 8)], hi: ['#a6e07c', el(42, 26, 12, 6, -.5)] }); });
def('o_rock', 104, 92, .6, c => { shadow(c, 52, 80, 42, 8); sh(c, poly([[10, 76], [16, 42], [38, 18], [68, 16], [90, 44], [96, 76]]), '#a4afbf', { sh: ['#7f8ba0', poly([[56, 84], [62, 40], [78, 20], [110, 40], [110, 90]])], hi: ['#d0d8e2', poly([[22, 44], [40, 24], [54, 32], [36, 54]])] }); sh(c, [poly([[40, 60], [48, 50], [56, 60], [48, 70]]), poly([[68, 48], [74, 41], [80, 49], [74, 56]])], '#ffd98a', { lw: 4 }); });
def('o_stump', 104, 88, .6, c => { shadow(c, 52, 76, 42, 8); sh(c, cv([[14, 80], [20, 50], [20, 28], [84, 28], [84, 50], [92, 80], [52, 84]]), '#a9683a', { sh: ['#834a22', el(86, 60, 18, 40)] }); sh(c, el(52, 32, 33, 15), '#f2cd8f', { lw: 6 }); c.lineWidth = 3; c.strokeStyle = '#cf9a58'; c.stroke(mk([el(52, 32, 21, 9), el(52, 32, 10, 4)])); });
def('o_fence', 80, 70, .8, c => { ln(c, [[-6, 28], [86, 28]], INK, 15); ln(c, [[-6, 48], [86, 48]], INK, 15); ln(c, [[-6, 28], [86, 28]], '#eab574', 9); ln(c, [[-6, 48], [86, 48]], '#d99a55', 9); sh(c, p => { p.moveTo(30, 66); p.lineTo(30, 16); p.lineTo(40, 6); p.lineTo(50, 16); p.lineTo(50, 66); p.closePath(); }, '#f3c98d', { lw: 6 }); });
def('o_thorn', 90, 84, .74, c => { sh(c, [el(24, 52, 22, 22), el(66, 52, 22, 22), el(45, 34, 26, 24)], '#8a4a7a', { sh: ['#66325a', el(70, 66, 40, 16)] }); [[12, 30, -2.4], [34, 12, -1.9], [60, 12, -1.2], [80, 32, -.6], [45, 50, -1.5]].forEach(([x, y, r]) => { c.save(); c.translate(x, y); c.rotate(r); sh(c, poly([[0, -6], [20, 0], [0, 6]]), '#ffe0b8', { lw: 5 }); c.restore(); }); });
def('o_counter', 300, 120, .9, c => { sh(c, rr(8, 30, 284, 84, 8), '#c98545', { sh: ['#a96a30', rr(8, 90, 284, 30, 0)] }); for (let i = 0; i < 6; i++) sh(c, rr(20 + i * 45, 50, 36, 52, 5), '#fbe7c0', { lw: 4 }); sh(c, rr(2, 12, 296, 28, 8), '#eab574', { hi: ['#f9d3a0', rr(6, 14, 288, 8, 4)] }); }, 1.4);
def('fx_spore', 48, 48, .6, c => { sh(c, el(24, 24, 17), '#c98be0', { lw: 6, hi: ['#f0d2fa', el(18, 18, 5)] }); });
def('fx_crumb', 48, 48, .6, c => { sh(c, poly([[8, 28], [14, 12], [32, 8], [42, 22], [36, 40], [16, 40]]), '#8f5426', { lw: 6, hi: ['#c98545', el(20, 18, 7, 5)] }); });
def('fx_coin', 48, 48, .5, c => { sh(c, el(24, 24, 18), '#ffce45', { lw: 6, sh: ['#e6a526', el(29, 31, 16, 12)] }); sh(c, star(24, 24, 10), '#fff3b8', { lw: 0 }); });
def('fx_heart', 48, 48, .5, c => { sh(c, p => { p.moveTo(24, 40); p.bezierCurveTo(-4, 20, 12, 2, 24, 16); p.bezierCurveTo(36, 2, 52, 20, 24, 40); }, '#ff6f7d', { lw: 6, hi: ['#ffc0c6', el(15, 17, 4, 3)] }); });
def('fx_puff', 48, 48, .6, c => { sh(c, el(24, 24, 20), '#fff', { lw: 0 }); });
def('fx_leaf', 32, 32, .5, c => leaf(c, 4, 20, 24, 9, -.4, G1, G2));
def('fx_glow', 128, 128, 1, c => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,214,120,.6)'); g.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });

/* ---------- 建立圖庫 ---------- */
/* 沿用早餐小管家的圖（已去背縮小） */
const PHOTOS = { it_potato: 'assets/food/potato.png', it_berry: 'assets/food/berry.png', it_egg: 'assets/food/egg.png', d_table: 'assets/shop/table.png', d_register: 'assets/shop/register.png', d_cabinet: 'assets/shop/cabinet.png', d_plant: 'assets/shop/plant.png', d_art: 'assets/shop/art.png', d_clock: 'assets/shop/clock.png' };
def('it_potato', 96, 96, .42); def('it_berry', 96, 96, .42); def('it_egg', 96, 96, .42);
def('d_table', 200, 150, .62); def('d_register', 150, 114, .62); def('d_cabinet', 200, 128, .62); def('d_plant', 130, 140, .6); def('d_art', 120, 120, .56); def('d_clock', 100, 100, .56);
['potato', 'tomato', 'wheat', 'berry'].forEach(k => def('seed_' + k, 96, 96, .42, packet('it_' + k)));

function loadImg(src) { return new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }); }
async function buildArt(onStep) {
  const jobs = { ...PHOTOS }; (window.ART_FILES || []).forEach(k => { jobs[k] = 'assets/art/' + k + '.png'; });
  const pics = {}, keys = Object.keys(jobs); let n = 0;
  await Promise.all(keys.map(async k => { pics[k] = await loadImg(jobs[k]); onStep && onStep(++n / keys.length); }));
  for (const k in DEFS) {
    const d = DEFS[k], cvs = document.createElement('canvas'); cvs.width = d.w * d.res; cvs.height = d.h * d.res;
    const c = cvs.getContext('2d'); ART[k] = cvs;
    if (pics[k]) { const p = pics[k], q = Math.min(cvs.width / p.width, cvs.height / p.height), w = p.width * q, h = p.height * q; c.imageSmoothingQuality = 'high'; c.drawImage(p, (cvs.width - w) / 2, /^(it|dish|gear|seed)_/.test(k) ? (cvs.height - h) / 2 : cvs.height - h, w, h); }
    else if (d.fn) { c.scale(d.res, d.res); d.fn(c); }
  }
  ART.pics = pics;
}
function iconURL(k) { if (!ICON[k]) { try { ICON[k] = ART[k].toDataURL(); } catch (e) { ICON[k] = PHOTOS[k] || 'assets/art/' + k + '.png'; } } return ICON[k]; }
function ico(k, cls = '') { return `<img class="ico ${cls}" src="${iconURL(k)}" alt="" draggable="false">`; }
