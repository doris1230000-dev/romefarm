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
/* 翻過的土：方格相連、淡淡的犁溝；種子是一格四點 */
const patch = (base, dk, hi) => c => { c.fillStyle = dk; c.globalAlpha = .45; c.fill(mk(rr(2, 2, 76, 76, 12))); c.globalAlpha = 1; c.fillStyle = base; c.fill(mk(rr(5, 5, 70, 70, 9))); for (let i = 0; i < 4; i++) { const y = 15 + i * 17; ln(c, [[11, y + 3], [26, y, 40, y + 3], [56, y + 6, 69, y + 3]], dk, 4); ln(c, [[12, y - 2], [26, y - 5, 40, y - 2], [56, y + 1, 68, y - 2]], hi, 1.6); } };
def('soil_dry', 80, 80, .8, patch('#916439', '#7b522d', '#a67846'));
def('soil_wet', 80, 80, .8, patch('#5b3c25', '#48301d', '#6b4a30'));
/* 小黃瓜、枯掉的作物、雜草、樹枝 */
const cuke = (c, x, y, r, z = 1) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(z, z); ln(c, [[0, -17], [5, 0, 0, 17]], INK, 17); ln(c, [[0, -17], [5, 0, 0, 17]], '#4f9a3a', 11); ln(c, [[-2, -14], [2, 0, -2, 12]], '#93d36a', 3); c.restore(); };
const flower5 = (c, x, y, r) => { sh(c, star(x, y, r, .5), '#ffd63f', { lw: 4, ink: '#a8741a' }); sh(c, el(x, y, r * .26, r * .26), '#f39a2c', { lw: 0 }); };
const vine = (c, n) => { [[70, -2.5, 30], [66, -.65, 30], [46, -2.15, 32], [42, -1, 30], [24, -1.6, 24]].slice(0, n).forEach(([y, r, l], i) => leaf(c, 48, y + 14, l + 6, 26, r, i % 2 ? '#5fae45' : '#74c255', '#3f8332')); };
def('crop_cucumber_sprout', 96, 70, .5, c => { ln(c, [[48, 66], [48, 40]], INK, 9); ln(c, [[48, 66], [48, 40]], '#5fae45', 5); leaf(c, 48, 44, 34, 20, -2.6, '#8bd467', '#4f9a3a'); leaf(c, 48, 44, 34, 20, -.55, '#8bd467', '#4f9a3a'); });
def('crop_cucumber_grow', 96, 96, .64, c => { vine(c, 5); flower5(c, 30, 52, 12); flower5(c, 62, 38, 13); flower5(c, 66, 72, 10); });
def('crop_cucumber_ripe', 96, 96, .64, c => { vine(c, 5); cuke(c, 26, 66, .25); cuke(c, 68, 62, -.3); cuke(c, 50, 42, .1, .8); flower5(c, 74, 34, 8); });
def('crop_dead', 96, 80, .6, c => { [[-22, -.5], [18, .45], [0, 0]].forEach(([x, r]) => { ln(c, [[48, 74], [48 + x * .4, 44], [48 + x, 28]], INK, 9); ln(c, [[48, 74], [48 + x * .4, 44], [48 + x, 28]], '#9a7b4c', 4); leaf(c, 48 + x, 34, 26, 13, 1.4 + r * 2, '#b3935a', '#7f6237'); }); });
def('j_weed', 96, 80, .6, c => { [[-26, -2.5], [26, -.6], [-14, -2.05], [14, -1.1], [0, -1.57]].forEach(([x, r], i) => leaf(c, 48 + x * .2, 74, 46, 15, r, i % 2 ? '#e79a4a' : '#d97c33', '#a85622')); });
def('j_twig', 96, 60, .6, c => { ln(c, [[10, 46], [84, 24]], INK, 14); ln(c, [[10, 46], [84, 24]], '#a07045', 7); ln(c, [[46, 36], [58, 10]], INK, 11); ln(c, [[46, 36], [58, 10]], '#a07045', 5); leaf(c, 58, 12, 20, 11, -.4, '#7dbb57', '#4d8a38'); });
def('crop_seeds', 80, 80, .8, c => { [[22, 23], [58, 23], [22, 59], [58, 59]].forEach(([x, y]) => { sh(c, el(x, y + 3, 11, 9), 'rgba(50,28,12,.45)', { lw: 0 }); sh(c, el(x, y, 9.5, 9), '#efd08a', { lw: 3, ink: '#8a6230', sh: ['#cfa759', el(x + 3, y + 5, 9, 5)], hi: ['#fff3c8', el(x - 3, y - 3, 3.2, 2.6)] }); }); });

/* ---------- 道具圖示 ---------- */
const I = (k, fn) => def(k, 96, 96, .42, fn);
I('it_tomato', c => { sh(c, el(48, 54, 35, 32), '#f0503f', { sh: ['#cc3227', el(64, 74, 34, 24)], hi: ['#ffb3a2', el(32, 42, 9, 6, -.5)] }); sh(c, star(48, 26, 18, .4), G1, { lw: 5 }); ln(c, [[48, 24], [50, 14]], G2, 6); });
I('it_wheat', c => { c.save(); c.translate(48, 50); c.rotate(.3); [-15, 15, 0].forEach(x => { ln(c, [[x * .3, 38], [x, -4]], INK, 9); ln(c, [[x * .3, 38], [x, -4]], '#d9992e', 4); sh(c, [el(x, -30, 6, 10), el(x - 7, -18, 6, 9, -.4), el(x + 7, -18, 6, 9, .4), el(x - 7, -5, 6, 9, -.4), el(x + 7, -5, 6, 9, .4)], '#ffd25e', { lw: 5 }); }); sh(c, rr(-12, 14, 24, 9, 4), '#e2574a', { lw: 5 }); c.restore(); });
I('it_mushroom', c => { sh(c, cv([[34, 48], [62, 48], [66, 78], [60, 88], [36, 88], [30, 78]]), '#fff0d6', { sh: ['#ecd2ab', el(62, 72, 10, 24)] }); sh(c, p => { p.moveTo(10, 54); p.bezierCurveTo(8, 20, 30, 10, 48, 10); p.bezierCurveTo(66, 10, 88, 20, 86, 54); p.quadraticCurveTo(48, 66, 10, 54); }, '#b46acb', { sh: ['#8d48a8', el(78, 50, 24, 18)], hi: ['#e2aef0', el(30, 26, 9, 4, -.5)] }); sh(c, [el(50, 30, 8, 7), el(26, 44, 5), el(70, 44, 6)], '#ffe9f7', { lw: 0 }); });
I('it_chili', c => { sh(c, p => { p.moveTo(26, 26); p.bezierCurveTo(54, 14, 66, 30, 60, 52); p.bezierCurveTo(56, 70, 66, 78, 82, 82); p.bezierCurveTo(50, 94, 26, 78, 26, 50); p.closePath(); }, '#ee4335', { sh: ['#bf2a22', p => { p.moveTo(58, 36); p.bezierCurveTo(50, 80, 60, 80, 82, 82); p.lineTo(90, 90); p.lineTo(90, 30); p.closePath(); }], hi: ['#ffa894', el(36, 48, 4, 12, .1)] }); sh(c, cv([[20, 30], [28, 16], [48, 14], [58, 26], [40, 30]]), G1, { lw: 6 }); ln(c, [[36, 18], [32, 8, 24, 6]], G2, 6); });
I('it_wood', c => { [[30, 66], [66, 66], [48, 40]].forEach(([x, y]) => { sh(c, el(x, y, 18, 17), '#f2cd8f', { lw: 11, ink: INK }); c.lineWidth = 5; c.strokeStyle = '#a9713f'; c.stroke(mk(el(x, y, 18, 17))); c.lineWidth = 2.6; c.strokeStyle = '#cf9a58'; c.stroke(mk([el(x, y, 10, 9), el(x, y, 4)])); }); });
I('it_ore', c => { sh(c, poly([[16, 70], [22, 40], [44, 22], [70, 28], [84, 54], [76, 80], [36, 84]]), '#9aa6b8', { sh: ['#76839a', poly([[50, 90], [58, 50], [84, 40], [96, 90]])], hi: ['#c9d2df', poly([[26, 44], [44, 28], [50, 40], [34, 54]])] }); sh(c, [poly([[38, 60], [46, 52], [54, 60], [46, 68]]), poly([[60, 44], [66, 38], [72, 46], [65, 52]]), poly([[62, 70], [67, 65], [72, 71], [67, 76]])], '#ffd98a', { lw: 0 }); });
function plate(c) { sh(c, el(48, 66, 42, 20), '#fff', { lw: 7, sh: ['#dfe4ee', el(52, 76, 40, 13)] }); sh(c, el(48, 63, 29, 12), '#eef2f8', { lw: 0 }); }
function steam(c) { c.globalAlpha = .85; [[34, 24], [50, 18], [64, 25]].forEach(([x, y]) => ln(c, [[x, y], [x - 6, y - 7, x, y - 13]], '#fff', 5)); c.globalAlpha = 1; }
/* 失敗品：黑炭與冒紫煙的一鍋 */
const smoke = (c, f) => { c.globalAlpha = .8; [[32, 26], [50, 18], [66, 27]].forEach(([x, y]) => ln(c, [[x, y], [x - 7, y - 7, x + 1, y - 14]], f, 6)); c.globalAlpha = 1; };
I('dish_fail', c => { plate(c); sh(c, [el(36, 56, 18, 13), el(58, 54, 20, 14), el(48, 44, 17, 13)], '#4b4047', { lw: 6, sh: ['#2f272d', el(56, 64, 34, 9)], hi: ['#7c6d75', el(42, 38, 8, 4)] }); sh(c, [el(34, 52, 3), el(62, 50, 3.4), el(50, 58, 2.6)], '#e2743a', { lw: 0 }); smoke(c, '#6b6170'); });
I('dish_mystery', c => { sh(c, p => { p.moveTo(8, 48); p.quadraticCurveTo(12, 86, 48, 86); p.quadraticCurveTo(84, 86, 88, 48); p.closePath(); }, '#7a6a86', { sh: ['#5a4b66', el(76, 70, 22, 24)] }); sh(c, el(48, 48, 41, 17), '#a897b4', { lw: 6 }); sh(c, el(48, 48, 34, 12.5), '#6b3f86', { lw: 0, hi: ['#9a5fc0', el(38, 44, 12, 4)] }); sh(c, [el(36, 48, 5), el(58, 45, 7), el(66, 52, 3.4), el(46, 54, 3.4)], '#8fd25a', { lw: 3 }); smoke(c, '#b98be0'); });
I('dish_bakedpotato', c => { plate(c); sh(c, el(48, 52, 34, 17, -.16), '#a84a80', { sh: ['#823061', el(54, 64, 34, 11, -.16)] }); sh(c, el(48, 45, 22, 9, -.16), '#ffb23e', { lw: 0, hi: ['#ffdc7a', el(42, 43, 11, 4, -.16)] }); steam(c); });
I('dish_tomatoegg', c => { plate(c); sh(c, [el(30, 54, 15, 11), el(62, 52, 17, 13), el(46, 42, 17, 13), el(48, 60, 18, 9)], '#ffd95a', { lw: 6, sh: ['#f0b332', el(56, 66, 34, 9)], hi: ['#fff0a5', el(40, 36, 8, 4)] }); sh(c, [el(30, 48, 9, 7, .4), el(60, 60, 9, 6), el(68, 42, 8, 7, -.4), el(46, 54, 7, 5)], '#ee5544', { lw: 0 }); sh(c, [el(40, 44, 3), el(54, 46, 3), el(36, 60, 3), el(62, 50, 2.6)], '#62b34a', { lw: 0 }); });
I('dish_soup', c => { sh(c, p => { p.moveTo(8, 48); p.quadraticCurveTo(12, 86, 48, 86); p.quadraticCurveTo(84, 86, 88, 48); p.closePath(); }, '#ef7a5e', { sh: ['#cd5a42', el(76, 70, 22, 24)] }); sh(c, el(48, 48, 41, 17), '#fff', { lw: 6 }); sh(c, el(48, 48, 34, 12.5), '#f7e2bb', { lw: 0 }); [[36, 46], [58, 50]].forEach(([x, y]) => { sh(c, [el(x, y - 3, 10, 6), rr(x - 3, y - 2, 6, 9, 2)], '#d2a4e0', { lw: 3.4 }); }); sh(c, [el(48, 40, 2.4), el(70, 46, 2.4), el(26, 50, 2.4), el(46, 56, 2.2)], '#62b34a', { lw: 0 }); steam(c); });
I('dish_pancake', c => { plate(c); [[64], [53], [42]].forEach(([y]) => sh(c, el(46, y, 31, 11), '#f4b65c', { lw: 6, sh: ['#d18a35', el(46, y + 7, 32, 7)] })); sh(c, el(46, 39, 25, 7), '#ffdc94', { lw: 0 }); sh(c, p => { p.moveTo(30, 38); p.quadraticCurveTo(46, 28, 62, 38); p.quadraticCurveTo(66, 60, 60, 56); p.quadraticCurveTo(54, 40, 48, 48); p.quadraticCurveTo(42, 56, 38, 46); p.quadraticCurveTo(28, 50, 30, 38); }, '#a65322', { lw: 0 }); [[40, 30], [54, 31], [47, 22], [76, 66], [70, 73]].forEach(([x, y]) => sh(c, el(x, y, 6.4), '#5572d6', { lw: 4, hi: ['#b7c8ff', el(x - 2, y - 2, 2)] })); });
I('it_herb', c => { leaf(c, 48, 84, 46, 15, -2.1, '#8fc46a', '#5f9a45'); leaf(c, 48, 84, 46, 15, -1.05, '#8fc46a', '#5f9a45'); leaf(c, 48, 86, 60, 16, -1.57, '#a9d985', '#6fae52'); sh(c, rr(38, 76, 20, 10, 4), '#c0504a', { lw: 5 }); });
/* 回家地圖：攤開的羊皮紙，虛線通到一間紅屋頂的小房子 */
const FLOWER_PIC = { it_fdaisy: '小草花1', it_frose: '玫瑰叢', it_fpink: '野花0', it_firis: '鳶尾', it_flav: '薰衣草', it_fsun: '向日葵', it_fgold: '野花2', it_fblue: '野花1' };
I('it_homemap', c => {
  sh(c, poly([[10, 22], [34, 14], [62, 24], [86, 14], [86, 76], [62, 86], [34, 76], [10, 84]]), '#f3dfae', { sh: ['#dcbf82', poly([[34, 0], [62, 10], [62, 100], [34, 90]])] });
  c.save(); c.setLineDash([5, 6]); ln(c, [[20, 70], [30, 58], [44, 64], [54, 54]], '#8a5a2e', 4); c.restore(); ln(c, [[15, 62], [23, 74]], '#c0392b', 5); ln(c, [[23, 62], [15, 74]], '#c0392b', 5);
  sh(c, rr(52, 38, 24, 19, 2), '#fff4d8', { lw: 5 }); sh(c, poly([[46, 40], [64, 22], [82, 40]]), '#d9523f', { lw: 5 }); sh(c, rr(60, 46, 8, 11, 1), '#8a5a2e', { lw: 3 });
});
I('gear_scarf', c => {
  sh(c, poly([[56, 50], [78, 54], [74, 90], [54, 86]]), '#a8322c', { lw: 6 }); [58, 64, 70].forEach(x => ln(c, [[x, 76], [x - 1, 88]], '#6e1c1a', 3)); sh(c, poly([[34, 52], [56, 50], [52, 80], [32, 76]]), '#c9453a', { lw: 6 }); [38, 44, 49].forEach(x => ln(c, [[x, 66], [x - 1, 77]], '#7d2320', 3));
  sh(c, el(48, 36, 38, 22), '#c9453a', { lw: 6 }); sh(c, el(48, 30, 24, 10), '#7d2320', { lw: 4 }); [[14, 40], [26, 50], [42, 54], [58, 53], [74, 47]].forEach(([x, y]) => ln(c, [[x, y - 8], [x + 6, y]], '#e88274', 3));
});
I('it_ring', c => { c.lineWidth = 19; c.strokeStyle = INK; c.stroke(mk(el(48, 60, 24, 23))); c.lineWidth = 10; c.strokeStyle = '#e3b23c'; c.stroke(mk(el(48, 60, 24, 23))); sh(c, poly([[48, 8], [64, 20], [48, 42], [32, 20]]), '#a5e4f7', { lw: 6, hi: ['#e4faff', poly([[48, 8], [48, 26], [34, 20]])] }); });
I('dish_salad', c => { plate(c); [[34, 50], [50, 44], [64, 52], [44, 58], [58, 62]].forEach(([x, y], i) => { sh(c, el(x, y, 12, 10), '#4f9a3a', { lw: 4 }); sh(c, el(x, y, 9, 7.5), '#d3ecab', { lw: 0 }); sh(c, [el(x - 3, y, 1.4), el(x + 3, y - 1, 1.4), el(x, y + 3, 1.4)], '#9cc76c', { lw: 0 }); }); [[40, 40], [66, 42], [32, 60]].forEach(([x, y]) => sh(c, el(x, y, 8, 7), '#e2503c', { lw: 4, hi: ['#ffb09a', el(x - 2, y - 2, 2.4, 1.8)] })); });
/* 烹飪與鍛造畫面用的大圖、葉子裝飾 */
def('cook_pan', 200, 200, 1, c => { sh(c, poly([[128, 92], [180, 22], [194, 34], [150, 108]]), '#5b616b', { lw: 7, hi: ['#8b93a0', poly([[136, 90], [180, 30], [184, 33], [141, 95]])] }); sh(c, el(184, 30, 4, 4), '#22252b', { lw: 0 }); sh(c, el(92, 134, 80, 50), '#3b4049', { lw: 7 }); sh(c, el(92, 124, 80, 47), '#8b93a0', { lw: 5 }); sh(c, el(92, 126, 70, 39), '#4b515c', { lw: 0 }); sh(c, el(92, 131, 62, 32), '#5d6470', { lw: 0 }); });
def('cook_pot', 200, 200, 1, c => { sh(c, el(100, 172, 62, 14), 'rgba(0,0,0,.25)', { lw: 0 }); [[52, 158], [148, 158]].forEach(([x, y]) => sh(c, rr(x - 8, y, 16, 22, 5), '#33363f', { lw: 6 })); sh(c, cv([[24, 92], [30, 150], [72, 178], [128, 178], [170, 150], [176, 92], [140, 78], [60, 78]]), '#4d525e', { lw: 7, sh: ['#3a3e49', el(130, 150, 60, 50)] }); sh(c, el(100, 88, 78, 22), '#6b7180', { lw: 7 }); sh(c, el(100, 88, 64, 15), '#8b5fc9', { lw: 0 }); sh(c, el(82, 85, 26, 6), '#b48ae6', { lw: 0 }); [[70, 84, 8], [120, 90, 10], [134, 80, 6]].forEach(([x, y, r]) => sh(c, el(x, y, r), '#d3b4f5', { lw: 3 })); });
def('cook_anvil', 200, 200, 1, c => { sh(c, rr(52, 150, 96, 36, 6), '#7a4d2b', { lw: 7 }); sh(c, poly([[70, 152], [80, 118], [122, 118], [134, 152]]), '#59616d', { lw: 7 }); sh(c, poly([[14, 84], [56, 78], [172, 78], [172, 112], [126, 122], [74, 122], [48, 104]]), '#7d8794', { lw: 7, hi: ['#b8c2ce', poly([[30, 86], [58, 82], [166, 82], [166, 90], [56, 90]])] }); });
def('b_seat', 64, 64, .8, c => { sh(c, rr(14, 6, 26, 32, 6), '#b9743f', { lw: 5 }); sh(c, rr(12, 34, 40, 11, 4), '#d99a5c', { lw: 5 }); [16, 44].forEach(x => sh(c, rr(x, 44, 6, 15, 2), '#8a4f27', { lw: 4 })); });
def('b_note', 64, 64, .8, c => { sh(c, rr(12, 6, 36, 50, 5), '#fffaf0', { lw: 5 }); sh(c, rr(12, 6, 36, 10, 4), '#d8503f', { lw: 4 }); [25, 34, 43].forEach(y => ln(c, [[19, y], [41, y]], '#a98a68', 3)); ln(c, [[34, 52], [56, 26]], INK, 9); ln(c, [[34, 52], [56, 26]], '#f0b13c', 5); });
def('ui_leaf', 96, 60, 1, c => { ln(c, [[6, 54], [90, 8]], INK, 6); sh(c, p => { p.moveTo(8, 52); p.bezierCurveTo(14, 10, 56, 2, 92, 6); p.bezierCurveTo(84, 44, 48, 60, 8, 52); p.closePath(); }, '#6fb3c4', { lw: 5, sh: ['#e9b56a', p => { p.moveTo(50, 62); p.bezierCurveTo(56, 34, 72, 16, 94, 4); p.lineTo(96, 60); p.closePath(); }] }); ln(c, [[10, 50], [84, 11]], '#fdf3d4', 2.5); [[30, 40], [48, 31], [66, 21]].forEach(([x, y]) => { ln(c, [[x, y], [x + 3, y - 14]], '#fdf3d4', 2); ln(c, [[x, y], [x + 14, y + 5]], '#fdf3d4', 2); }); });
I('gear_bow', c => { ln(c, [[26, 14], [84, 24, 74, 82]], INK, 15); ln(c, [[26, 14], [84, 24, 74, 82]], '#a8683a', 7); ln(c, [[26, 14], [74, 82]], '#efe6d2', 3); ln(c, [[66, 34], [60, 40]], '#c0504a', 9); });
I('gear_staff', c => { ln(c, [[24, 86], [60, 36]], INK, 14); ln(c, [[24, 86], [60, 36]], '#8f5a30', 7); ln(c, [[60, 38], [46, 18, 66, 10]], INK, 13); ln(c, [[66, 10], [92, 16, 80, 36]], INK, 13); ln(c, [[60, 38], [46, 18, 66, 10]], '#8f5a30', 6); ln(c, [[66, 10], [92, 16, 80, 36]], '#8f5a30', 6); sh(c, el(68, 27, 11), '#5cb7ec', { lw: 5, hi: ['#d7f2ff', el(65, 23, 4)] }); });
I('gear_mace', c => { ln(c, [[22, 84], [60, 40]], INK, 15); ln(c, [[22, 84], [60, 40]], '#a8683a', 7); c.lineWidth = 16; c.strokeStyle = INK; c.stroke(mk(el(66, 32, 18))); c.lineWidth = 8; c.strokeStyle = '#d9a63a'; c.stroke(mk(el(66, 32, 18))); ln(c, [[66, 12], [66, 52]], '#d9a63a', 6); ln(c, [[46, 32], [86, 32]], '#d9a63a', 6); });
I('wx_sun', c => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ln(c, [[48 + Math.cos(a) * 30, 48 + Math.sin(a) * 30], [48 + Math.cos(a) * 40, 48 + Math.sin(a) * 40]], '#e8952a', 7); } sh(c, el(48, 48, 21), '#ffcf4a', { lw: 6 }); });
const cloud = (c, k) => sh(c, [el(32, 46, 19, 16), el(62, 46, 21, 17), el(46, 34, 20, 18)], k, { lw: 7 });
I('wx_snow', c => { cloud(c, '#eef3fa'); [[26, 72], [48, 80], [70, 72]].forEach(([x, y]) => { for (let i = 0; i < 3; i++) { const a = i * 1.047; ln(c, [[x - Math.cos(a) * 8, y - Math.sin(a) * 8], [x + Math.cos(a) * 8, y + Math.sin(a) * 8]], '#7db6e6', 4); } }); });
I('wx_rain', c => { cloud(c, '#dfe8f2'); [[28, 68], [48, 72], [68, 68]].forEach(([x, y]) => ln(c, [[x + 4, y], [x - 3, y + 16]], '#4f9ede', 6)); }); I('wx_storm', c => { cloud(c, '#9aa4b8'); sh(c, poly([[50, 56], [36, 78], [48, 78], [42, 94], [64, 70], [52, 70], [58, 56]]), '#ffd84a', { lw: 5 }); });
I('ui_hoe', c => { ln(c, [[22, 86], [66, 22]], INK, 15); ln(c, [[22, 86], [66, 22]], '#a8683a', 7); sh(c, poly([[46, 10], [76, 16], [90, 46], [78, 52], [66, 32], [48, 26]]), '#b9c3cf', { lw: 6, sh: ['#8b97a6', poly([[66, 32], [92, 40], [80, 54]])], hi: ['#e8eef4', poly([[50, 14], [70, 18], [66, 22], [52, 20]])] }); });
I('ui_sic', c => { ln(c, [[20, 88], [44, 54]], INK, 16); ln(c, [[20, 88], [44, 54]], '#a8683a', 8); sh(c, p => { p.moveTo(38, 58); p.bezierCurveTo(26, 22, 54, 4, 90, 18); p.bezierCurveTo(62, 20, 48, 34, 52, 56); p.closePath(); }, '#c3cdd8', { lw: 6, sh: ['#93a0af', p => { p.moveTo(46, 60); p.bezierCurveTo(42, 32, 58, 20, 92, 18); p.bezierCurveTo(62, 22, 50, 36, 54, 60); p.closePath(); }] }); });
I('it_cucumber', c => cuke(c, 47, 48, .8, 1.75));
I('ui_can', c => { ln(c, [[62, 40], [92, 26, 84, 66], [70, 72]], INK, 14); ln(c, [[62, 40], [92, 26, 84, 66], [70, 72]], '#4f86b8', 6); ln(c, [[34, 66], [12, 34]], INK, 18); ln(c, [[34, 66], [12, 34]], '#5f9bd0', 9); sh(c, el(12, 30, 11, 7, -.7), '#d9b356', { lw: 6 }); sh(c, rr(30, 40, 42, 44, 9), '#5f9bd0', { sh: ['#41739f', rr(56, 38, 24, 50, 0)], hi: ['#a9d2f3', rr(37, 48, 7, 26, 3)] }); sh(c, el(51, 41, 21, 8), '#8fc3ec', { lw: 6 }); });
I('ui_bag', c => { ln(c, [[34, 30], [48, 4, 62, 30]], INK, 12); ln(c, [[34, 30], [48, 4, 62, 30]], '#8f5a30', 5); sh(c, rr(16, 28, 64, 58, 14), '#b9783f', { sh: ['#96592a', rr(60, 24, 30, 70, 0)] }); sh(c, p => { p.moveTo(16, 34); p.quadraticCurveTo(48, 72, 80, 34); p.lineTo(74, 26); p.lineTo(22, 26); p.closePath(); }, '#d1935a', { lw: 6 }); sh(c, rr(41, 46, 14, 14, 3), '#ecc552', { lw: 5 }); });
def('o_board', 130, 120, .72, c => { shadow(c, 65, 112, 52, 7); [18, 100].forEach(x => sh(c, rr(x, 26, 12, 86, 3), '#8f5a30', { lw: 7 })); sh(c, rr(8, 18, 114, 62, 5), '#b9783f', { sh: ['#96592a', rr(8, 68, 114, 14, 0)] }); [[18, 28, -.06, '#fff8e4'], [54, 26, .05, '#f7e9c4'], [88, 30, -.04, '#fff8e4']].forEach(([x, y, r, k]) => { c.save(); c.translate(x, y); c.rotate(r); sh(c, rr(0, 0, 26, 34, 1), k, { lw: 3 }); [8, 15, 22].forEach(v => ln(c, [[5, v], [21, v]], '#b99b70', 2)); sh(c, el(13, 1, 3), '#c0504a', { lw: 0 }); c.restore(); }); sh(c, poly([[0, 20], [65, 0], [130, 20], [122, 26], [65, 8], [8, 26]]), '#c4573d', { lw: 6 }); });
def('o_box', 110, 96, .62, c => { shadow(c, 55, 86, 48, 7); sh(c, rr(8, 34, 94, 52, 5), '#c08548', { sh: ['#9a6330', rr(8, 72, 94, 16, 0)] }); [38, 72].forEach(x => ln(c, [[x, 36], [x, 84]], '#9a6330', 3)); sh(c, rr(4, 20, 102, 20, 5), '#d9a262', {}); sh(c, poly([[55, 44], [70, 58], [61, 58], [61, 74], [49, 74], [49, 58], [40, 58]]), '#fff3d6', { lw: 4 }); });
def('o_altar', 130, 170, .7, c => { shadow(c, 65, 160, 54, 8); sh(c, rr(14, 134, 102, 26, 4), '#a8a398', { sh: ['#858075', rr(14, 148, 102, 14, 0)] }); sh(c, rr(28, 112, 74, 24, 3), '#bdb8ab', { sh: ['#98937f', rr(80, 110, 30, 30, 0)] }); sh(c, poly([[46, 112], [52, 56], [78, 56], [84, 112]]), '#a8a398', { sh: ['#858075', poly([[68, 50], [90, 50], [90, 116], [70, 116]])] }); sh(c, el(65, 40, 25), '#8fd0ee', { sh: ['#5aa3cf', el(74, 52, 22, 16)], hi: ['#eafaff', el(56, 30, 8, 6, -.5)] }); ln(c, [[60, 74], [65, 84], [70, 74]], '#5cb7ec', 4); ln(c, [[60, 92], [65, 102], [70, 92]], '#5cb7ec', 4); });
/* 種子袋：把作物圖示疊在紙袋上 */
function packet(k) { return c => { sh(c, cv([[18, 14], [78, 14], [80, 50], [80, 90], [16, 90], [16, 50]]), '#f7e6bf', { sh: ['#dfc48c', rr(66, 0, 30, 96, 2)] }); sh(c, rr(18, 14, 60, 13, 4), '#7cc85a', { lw: 5 }); const a = ART[k]; if (a) c.drawImage(a, 24, 32, 48, 48); }; }

/* ---------- 建築與場景 ---------- */
function tiles(c, x, y, w, h, r, a, b) { for (let j = 0; j * r < h + r; j++) for (let i = -1; i * r * 2 < w + r * 2; i++) { c.fillStyle = (i + j) % 2 ? a : b; c.beginPath(); c.ellipse(x + i * r * 2 + (j % 2 ? r : 0), y + j * r, r, r * 1.1, 0, 0, Math.PI); c.fill(); } }
function win(c, x, y, w, h) { sh(c, rr(x, y, w, h, 8), '#b87a42', { lw: 6 }); sh(c, rr(x + 6, y + 6, w - 12, h - 12, 4), lg(c, y, y + h, '#cdeeff', '#8ccbf0'), { lw: 0, hi: ['rgba(255,255,255,.75)', poly([[x + 8, y + h * .6], [x + w * .5, y + 6], [x + w * .7, y + 6], [x + 8, y + h * .85]])] }); ln(c, [[x + w / 2, y + 5], [x + w / 2, y + h - 5]], '#b87a42', 5); ln(c, [[x + 5, y + h / 2], [x + w - 5, y + h / 2]], '#b87a42', 5); }
function awning(c, x, y, w, h, n, a, b) { const s = w / n; c.save(); for (let i = 0; i < n; i++) { const X = x + i * s; sh(c, p => { p.moveTo(X, y); p.lineTo(X + s, y); p.lineTo(X + s, y + h); p.arc(X + s / 2, y + h, s / 2, 0, Math.PI); p.closePath(); }, i % 2 ? a : b, { lw: 6 }); } for (let i = 0; i < n; i++) { const X = x + i * s; sh(c, p => { p.moveTo(X, y); p.lineTo(X + s, y); p.lineTo(X + s, y + h); p.arc(X + s / 2, y + h, s / 2, 0, Math.PI); p.closePath(); }, i % 2 ? a : b, { lw: 0, sh: ['rgba(120,40,20,.13)', rr(X, y + h * .72, s, h, 0)] }); } c.restore(); }
/* 小鎮建築：用參數變化屋頂、牆面、招牌 */
function bldg(o) {
  return c => {
    const { roof, dark, wall = '#f3e3c3', wd = '#d9c096', door = '#8f5a30', sign, chim, w = 320 } = o, x0 = 44, x1 = w - 44, R = [[12, 172], [70, 62], [w - 70, 62], [w - 12, 172]];
    shadow(c, w / 2 + 8, 312, w * .47, 14);
    if (chim) { sh(c, rr(w - 94, 30, 34, 70, 4), '#a9907c', { sh: ['#87705f', rr(w - 74, 26, 20, 80, 0)] }); sh(c, rr(w - 100, 22, 46, 14, 4), '#c0a893', {}); }
    if (o.bell) { sh(c, rr(w / 2 - 28, 8, 56, 62, 4), wall, { sh: [wd, rr(w / 2 + 8, 0, 30, 80, 0)] }); sh(c, poly([[w / 2 - 42, 16], [w / 2, -14 + 6], [w / 2 + 42, 16]]), roof, {}); sh(c, [el(w / 2, 40, 12, 13), rr(w / 2 - 16, 48, 32, 6, 3)], '#e3b23c', { lw: 5 }); }
    sh(c, rr(x0, 150, x1 - x0, 160, 6), wall, { sh: [wd, rr(x0, 146, x1 - x0, 34, 0), rr(x1 - 34, 150, 60, 170, 0)] });
    [x0 + 2, x1 - 14].forEach(x => sh(c, rr(x, 170, 12, 138, 2), '#9a6a3c', { lw: 5 })); sh(c, rr(x0, 286, x1 - x0, 24, 5), '#a59b8c', { lw: 6, sh: ['#887e70', rr(x0, 300, x1 - x0, 12, 0)] });
    sh(c, poly(R), roof, { lw: 9 }); c.save(); c.clip(mk(poly(R))); tiles(c, 6, 58, w, 120, 15, roof, dark); c.fillStyle = 'rgba(255,235,200,.22)'; c.fill(mk(poly([[12, 172], [70, 62], [w * .4, 62], [w * .3, 172]]))); c.restore();
    sh(c, rr(4, 164, w - 8, 16, 6), '#9a6a3c', { lw: 7 });
    const D = w / 2; sh(c, p => { p.moveTo(D - 30, 308); p.lineTo(D - 30, 238); p.arc(D, 238, 30, Math.PI, 0); p.lineTo(D + 30, 308); p.closePath(); }, door, { sh: ['rgba(50,25,10,.25)', rr(D + 10, 200, 30, 110, 0)] }); sh(c, el(D + 20, 270, 4.6), '#e8c04a', { lw: 3.5 });
    win(c, x0 + 20, 206, 48, 48); win(c, x1 - 68, 206, 48, 48);
    if (o.flower) [[x0 + 16], [x1 - 72]].forEach(([x]) => { sh(c, rr(x, 254, 56, 15, 4), '#9a6a3c', { lw: 5 }); [8, 24, 40].forEach((d, i) => { sh(c, el(x + d, 250, 8), '#6b9c4c', { lw: 0 }); sh(c, el(x + d, 247, 5.4), i % 2 ? '#f2cf5b' : '#e88a9d', { lw: 0 }); }); });
    if (sign) { sh(c, el(D, 128, 30, 28), '#ead6a8', { lw: 7 }); sign(c, D, 128); }
  };
}
const sgCross = (c, x, y) => sh(c, [rr(x - 5, y - 16, 10, 32, 2), rr(x - 16, y - 5, 32, 10, 2)], '#c0504a', { lw: 0 }), sgHammer = (c, x, y) => { ln(c, [[x - 10, y + 14], [x + 6, y - 4]], '#7a4c28', 6); c.save(); c.translate(x + 6, y - 6); c.rotate(.75); sh(c, rr(-13, -8, 26, 14, 3), '#7c8797', { lw: 3 }); c.restore(); }, sgFlower = (c, x, y) => { for (let i = 0; i < 5; i++) { const a = i * 1.257 - 1.57; sh(c, el(x + Math.cos(a) * 10, y + Math.sin(a) * 10, 7.6), '#e88a9d', { lw: 0 }); } sh(c, el(x, y, 6), '#f2cf5b', { lw: 0 }); }, sgStar = (c, x, y) => sh(c, star(x, y, 18), '#e3b23c', { lw: 3 }), sgBook = (c, x, y) => { sh(c, [poly([[x, y - 8], [x - 18, y - 13], [x - 18, y + 9], [x, y + 14]]), poly([[x, y - 8], [x + 18, y - 13], [x + 18, y + 9], [x, y + 14]])], '#fffaf0', { lw: 4 }); ln(c, [[x, y - 8], [x, y + 13]], '#8d6a4c', 3); };
def('b_house', 320, 330, .9, bldg({ roof: '#c4573d', dark: '#ad4831', chim: 1, flower: 1 }), 1.5);
def('b_school', 380, 330, .9, bldg({ roof: '#49709f', dark: '#3d608c', bell: 1, sign: sgBook, w: 380 }), 1.5);
def('b_smith', 320, 330, .9, bldg({ roof: '#6d6a72', dark: '#5c5962', wall: '#cfc3b2', wd: '#aea08c', chim: 1, sign: sgHammer }), 1.5);
def('b_clinic', 320, 330, .9, bldg({ roof: '#4f9a92', dark: '#42857e', sign: sgCross, flower: 1 }), 1.5);
def('b_flower', 320, 330, .9, bldg({ roof: '#c46a86', dark: '#ad5873', sign: sgFlower, flower: 1 }), 1.5);
def('b_magic', 320, 330, .9, bldg({ roof: '#6a5399', dark: '#5a4585', wall: '#ddd3e4', wd: '#bbaecb', sign: sgStar }), 1.5);
def('b_barn', 320, 330, .9, bldg({ roof: '#9a5a35', dark: '#864c2b', wall: '#b9713f', wd: '#9c5b30', door: '#6f3f20' }), 1.5);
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
def('o_rock', 104, 92, .6, c => { shadow(c, 52, 80, 42, 8); sh(c, poly([[10, 76], [16, 42], [38, 18], [68, 16], [90, 44], [96, 76]]), '#a4afbf', { sh: ['#7f8ba0', poly([[56, 84], [62, 40], [78, 20], [110, 40], [110, 90]])], hi: ['#d0d8e2', poly([[22, 44], [40, 24], [54, 32], [36, 54]])] }); sh(c, [poly([[40, 60], [48, 50], [56, 60], [48, 70]]), poly([[68, 48], [74, 41], [80, 49], [74, 56]])], '#ffd98a', { lw: 4 }); });
def('o_stump', 104, 88, .6, c => { shadow(c, 52, 76, 42, 8); sh(c, cv([[14, 80], [20, 50], [20, 28], [84, 28], [84, 50], [92, 80], [52, 84]]), '#a9683a', { sh: ['#834a22', el(86, 60, 18, 40)] }); sh(c, el(52, 32, 33, 15), '#f2cd8f', { lw: 6 }); c.lineWidth = 3; c.strokeStyle = '#cf9a58'; c.stroke(mk([el(52, 32, 21, 9), el(52, 32, 10, 4)])); });
def('fx_coin', 48, 48, .5, c => { sh(c, el(24, 24, 18), '#ffce45', { lw: 6, sh: ['#e6a526', el(29, 31, 16, 12)] }); sh(c, star(24, 24, 10), '#fff3b8', { lw: 0 }); });
def('fx_heart', 48, 48, .5, c => { sh(c, p => { p.moveTo(24, 40); p.bezierCurveTo(-4, 20, 12, 2, 24, 16); p.bezierCurveTo(36, 2, 52, 20, 24, 40); }, '#ff6f7d', { lw: 6, hi: ['#ffc0c6', el(15, 17, 4, 3)] }); });
def('fx_puff', 48, 48, .6, c => { sh(c, el(24, 24, 20), '#fff', { lw: 0 }); });
def('fx_leaf', 32, 32, .5, c => leaf(c, 4, 20, 24, 9, -.4, G1, G2));
def('fx_glow', 128, 128, 1, c => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,214,120,.6)'); g.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });

/* ---------- 建立圖庫 ---------- */
/* 沿用早餐小管家的圖（已去背縮小） */
const PHOTOS = { it_potato: 'assets/food/potato.png', it_berry: 'assets/food/berry.png' };
def('it_potato', 96, 96, .42); def('it_berry', 96, 96, .42);
['potato', 'tomato', 'wheat', 'berry', 'cucumber', 'strawberry', 'corn', 'pumpkin', 'radish'].forEach(k => def('seed_' + k, 96, 96, .42, packet('it_' + k)));
/* 素材包裡的圖示 -> 遊戲用代號 */
const PACK_ICON = { items: { it_snack: '寵物零食', gear_shield: '盾牌', it_bless: '祝福礦石', it_red: '紅色藥水', it_blue: '藍色藥水', ui_gold: '金幣袋', gear_sword: '鐵劍' }, faces: { f_novice: '初心者', f_sword: '劍士', f_bow: '弓箭手', f_mace: '服事', f_staff: '法師' }, skills: { sk_slash: '強力斬', sk_rush: '衝鋒', sk_double: '二連矢', sk_rain: '箭雨', sk_fire: '火球術', sk_bolt: '雷暴術', sk_heal: '治癒術', sk_holy: '聖光彈', fx_arrow: '射術修練' }, fx: { fx_fire: '火球', fx_ice: '冰球' }, cards: { cd_slime: '史萊姆卡片', cd_wolf: '灰狼卡片', cd_boar: '野豬卡片', cd_lava: '熔岩史萊姆卡片', cd_snow: '雪狼卡片', cd_iron: '鐵甲野豬卡片', cd_king: '野豬王卡片', cd_shade: '暗影狼王卡片' } };
const FLOORS = ['cave', 'snowy', 'mine', 'barn'], FLOOR = {};     // 洞穴、雪山、坑道、魔物小屋的手繪地面
const SHEET = {}, TILE = {};     // 人物怪物動畫圖、地圖磚塊
function loadImg(src) { return new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }); }
function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
function cut(img, r, k = 1) { const c = canvas(r[2] * k, r[3] * k), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, r[0], r[1], r[2], r[3], 0, 0, c.width, c.height); return c; }
/* 把平滑的暫用圖轉成和素材包接近的像素質感 */
function pixelate(src, w, h) {
  w = Math.round(w); h = Math.round(h); const a = canvas(w, h), x = a.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h), p = d.data; for (let i = 0; i < p.length; i += 4) { p[i + 3] = p[i + 3] < 36 ? 0 : p[i + 3] < 130 ? 60 : 255; const g = p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11, s = .86; p[i] = (g + (p[i] - g) * s) * .98 >> 3 << 3; p[i + 1] = (g + (p[i + 1] - g) * s) * .96 >> 3 << 3; p[i + 2] = (g + (p[i + 2] - g) * s) * .92 >> 3 << 3; }
  x.putImageData(d, 0, 0); const o = canvas(w * 3, h * 3), y = o.getContext('2d'); y.imageSmoothingEnabled = false; y.drawImage(a, 0, 0, w * 3, h * 3); return o;
}
/* 手繪地圖檔案大：開場只等農場和小鎮，其他的在背景慢慢載入；走過去時還沒好就先等一下 */
const MAP_FIRST = /^(farm|town)/, mapLoad = {};
const loadMap = k => mapLoad[k] || (mapLoad[k] = (async () => { for (let n = 0; ; n++) { const i = await loadImg('assets/maps/' + k + '.webp' + (n ? '?r=' + n : '')); if (i) return PAINTED[k].img = i; await new Promise(r => setTimeout(r, Math.min(8000, 800 * (n + 1)))); } })());
async function loadMaps() { for (const k in PAINTED) if (!PAINTED[k].img) await loadMap(k); }
function mapReady(id, fn) { const l = Object.keys(PAINTED).filter(k => (k === id || k.startsWith(id + '_') || id === 'arena' && k.startsWith('arena')) && !PAINTED[k].img); if (!l.length) return fn(); const t = setTimeout(() => UI.toast('地圖載入中，請稍等一下'), 700); Promise.all(l.map(loadMap)).then(() => { clearTimeout(t); fn(); }); }
async function buildArt(onStep) {
  const P = 'assets/pack/', jobs = { ...PHOTOS }; ['tiles', 'objs', 'items', 'skills', 'faces', 'cards', 'fx'].forEach(k => { jobs['@' + k] = P + k + '.png'; }); ['room', 'counter', 'island', 'hatch'].forEach(k => { jobs['@r_' + k] = 'assets/shop/' + k + '.webp'; }); jobs['@furn'] = P + 'furn.webp'; jobs['@home'] = P + 'homefurn.webp'; jobs['@home2'] = P + 'homefurn2.webp'; jobs['@home3'] = P + 'homefurn3.webp'; jobs['@home4'] = P + 'homefurn4.webp'; jobs['@furn2'] = P + 'furn2.webp'; jobs['@furn3'] = P + 'furn3.webp'; jobs['@furn4'] = P + 'furn4.webp'; jobs['@furn5'] = P + 'furn5.webp'; jobs['@hats'] = P + 'hats.png'; jobs['@hats2'] = P + 'hats2.png'; jobs['@wild'] = P + 'wild.png'; Object.keys(PAINTED).filter(k => MAP_FIRST.test(k)).forEach(k => { jobs['@map_' + k] = 'assets/maps/' + k + '.webp'; }); FLOORS.forEach(k => { jobs['@fl_' + k] = 'assets/maps/floor_' + k + '.webp'; }); ['home', 'hp1', 'hp2', 'hp3'].forEach(k => { jobs['@r_' + k] = 'assets/shop/' + k + '.webp'; }); Object.keys(PACK.sheets).forEach(k => { jobs['#' + k] = P + k + '.png'; }); const FILES = window.ART_FILES || {}; Object.keys(FILES).forEach(k => { jobs[k] = 'assets/art/' + k + '.png'; });
  const pics = {}, keys = Object.keys(jobs); let n = 0; await Promise.all(keys.map(async k => { pics[k] = await loadImg(jobs[k]); onStep && onStep(++n / keys.length); }));
  if (keys.some(k => /^[@#]/.test(k) && !pics[k])) throw new Error('素材沒有載入完整');
  Object.keys(PACK.sheets).forEach(k => { SHEET[k] = pics['#' + k]; }); for (const k in PACK.tiles) TILE[k] = cut(pics['@tiles'], PACK.tiles[k]);
  ['room', 'counter', 'island', 'hatch', 'home', 'hp1', 'hp2', 'hp3'].forEach(k => { const p = pics['@r_' + k]; ART['r_' + k] = cut(p, [0, 0, p.width, p.height]); DEFS['r_' + k] = { s: 1, res: 1 }; });
  for (const at of ['furn', 'home', 'home2', 'home3', 'home4', 'furn2', 'furn3', 'furn4', 'furn5']) for (const k in PACK[at]) { const a = ART['u_' + k] = cut(pics['@' + at], PACK[at][k]), b = ART['u_' + k + '_f'] = canvas(a.width, a.height), x = b.getContext('2d'); x.translate(a.width, 0); x.scale(-1, 1); x.drawImage(a, 0, 0); DEFS['u_' + k] = DEFS['u_' + k + '_f'] = { s: (FURN[k] || { s: 1 }).s, res: 1 }; }   // 家具：正反兩面
  for (const f of ['', '_f']) { ART['u_e_chair' + f] = ART['u_h_chair' + f]; DEFS['u_e_chair' + f] = DEFS['u_h_chair' + f]; }   // 尤安十二歲做的椅子，跟木椅同一張圖
  for (const k in PACK.hats) PACK.hats[k].forEach((r, i) => { ART['w_' + k + '_' + i] = cut(pics['@' + (r[6] || 'hats')], r); DEFS['w_' + k + '_' + i] = { s: 1, res: 1 }; });   // 頭飾：正面、背面、側面
  for (const g in PACK_ICON) for (const k in PACK_ICON[g]) { ART[k] = cut(pics['@' + g], PACK[g][PACK_ICON[g][k]]); DEFS[k] = { s: .38, res: 1 }; }
  for (const k in PACK.objs) { ART['p_' + k] = cut(pics['@objs'], PACK.objs[k]); DEFS['p_' + k] = { s: /^(樹|灌木|蕨類|草叢|小草)/.test(k) ? .72 : 1, res: 1 }; }
  for (const k in WILD_ART) { const r = WILD_ART[k]; ART['p_' + k] = cut(pics['@wild'], r); DEFS['p_' + k] = { s: r[4] / r[2], res: 1 }; }   // 湖畔、花田的物件
  for (const k in FLOWER_PIC) { const r = WILD_ART[FLOWER_PIC[k]]; ART[k] = cut(pics['@wild'], r); DEFS[k] = { s: 44 / Math.max(r[2], r[3]), res: 1 }; const c = 'crop_' + k.slice(3), big = /rose|sun/.test(k); [['sprout', big ? '香草1' : '小草苗'], ['grow', big ? '香草0' : k === 'it_fdaisy' ? '採草1' : '採草0'], ['ripe', FLOWER_PIC[k]]].forEach(([s, n]) => { ART[`${c}_${s}`] = ART['p_' + n]; DEFS[`${c}_${s}`] = { s: 1, res: 1 }; }); }   // 花店的花，和種在田裡的樣子
  for (const k in PAINTED) if (pics['@map_' + k]) PAINTED[k].img = pics['@map_' + k];
  FLOORS.forEach(k => { FLOOR[k] = pics['@fl_' + k]; });
  for (const k in FILES) if (pics[k]) { const p = pics[k]; ART[k] = cut(p, [0, 0, p.width, p.height]); DEFS[k] = { s: FILES[k] / p.width, res: 1 }; }
  { const a = ART.u_h_crib = ART.k_crib, b = ART.u_h_crib_f = canvas(a.width, a.height), x = b.getContext('2d'); x.translate(a.width, 0); x.scale(-1, 1); x.drawImage(a, 0, 0); DEFS.u_h_crib = DEFS.u_h_crib_f = { s: FURN.h_crib.s, res: 1 }; }   // 寶寶的搖籃
  for (const c of ['cup1', 'cup2', 'cup3']) { const a = ART['u_' + c], b = ART['u_' + c + '_f'] = canvas(a.width, a.height), x = b.getContext('2d'); x.translate(a.width, 0); x.scale(-1, 1); x.drawImage(a, 0, 0); DEFS['u_' + c] = DEFS['u_' + c + '_f'] = { s: FURN[c].s, res: 1 }; }   // 競技場的獎盃
  for (const k in DEFS) {
    const d = DEFS[k]; if (!d.w) continue; const cvs = canvas(d.w * d.res, d.h * d.res), c = cvs.getContext('2d');
    if (pics[k]) { const p = pics[k], q = Math.min(cvs.width / p.width, cvs.height / p.height), w = p.width * q, h = p.height * q; c.imageSmoothingQuality = 'high'; c.drawImage(p, (cvs.width - w) / 2, /^(it|dish|gear|seed)_/.test(k) ? (cvs.height - h) / 2 : cvs.height - h, w, h); }
    else if (d.fn) { c.scale(d.res, d.res); d.fn(c); }
    if (/^fx_/.test(k)) ART[k] = cvs; else { ART[k] = pixelate(cvs, d.w * d.s, d.h * d.s); d.s = 1; d.res = 3; }
  }
  // 種子袋右下角貼上作物圖，一眼看出是哪一種
  if (pics.ui_seed) Object.keys(CROPS).forEach(k => { const c = canvas(112, 112), x = c.getContext('2d'), b = ART.ui_seed, q = ART['it_' + k], z = 62 / Math.max(q.width, q.height); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, 96, 96); x.drawImage(q, 112 - q.width * z, 112 - q.height * z, q.width * z, q.height * z); ART['seed_' + k] = c; DEFS['seed_' + k] = { s: .38, res: 1 }; });
  ['n_leon', 'n_liv', 'n_vera', 'n_ceres', 'n_dune', 'n_popo'].forEach(k => { if (ART['face_' + k.slice(2)]) return; const [w, h, cols] = PACK.sheets[k]; ART['face_' + k.slice(2)] = cols === 1 ? cut(SHEET[k], [w * .1, 0, w * .74, w * .74], 1.6) : cut(SHEET[k], [w * .23, h * .1, w * .54, w * .54], 2); });
  Object.keys(STAFF).forEach(k => { ART['face_w_' + k] = ART['face_' + k] || cut(SHEET['w_' + k], [48, 38, 104, 104], 1.2); });
  ['slime', 'lava', 'wolf', 'snow', 'boar', 'iron', 'king', 'shade', 'hen', 'cow', 'sheep', 'duck', 'bee', 'shroom', 'fox', 'deer', 'beetle', 'ferret', 'dawn', 'mushking', 'ironking', 'yeti', 'golem', 'lampjelly', 'bellcrab', 'seal', 'otter', 'gull', 'turtle'].forEach(k => { const [w, h] = PACK.sheets['m_' + k]; ART['mob_' + k] = cut(SHEET['m_' + k], [0, 0, w, h]); });
  /* 範圍魔法的圖示：用火球、冰球拼出來，旋風自己畫 */
  { const mk = (k, f) => { const c = canvas(108, 108), x = c.getContext('2d'); f(x); ART[k] = c; DEFS[k] = DEFS.sk_fire; }, im = (x, k, X, Y, z, r = 0) => { const a = ART[k]; x.save(); x.translate(X, Y); x.rotate(r); x.drawImage(a, -a.width * z / 2, -a.height * z / 2, a.width * z, a.height * z); x.restore(); };
    mk('sk_meteor', x => { x.fillStyle = 'rgba(255,140,60,.5)'; x.beginPath(); x.ellipse(50, 88, 44, 14, 0, 0, 7); x.fill(); im(x, 'fx_fire', 78, 32, .5); im(x, 'fx_fire', 26, 36, .5); im(x, 'fx_fire', 56, 58, .78); });
    mk('sk_nova', x => { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; im(x, 'fx_ice', 54 + Math.cos(a) * 32, 54 + Math.sin(a) * 32, .36, a + 3.14 + .7); } x.fillStyle = '#eafaff'; x.strokeStyle = '#4aa8e8'; x.lineWidth = 4; x.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = i % 2 ? 7 : 19; x.lineTo(54 + Math.cos(a) * r, 54 + Math.sin(a) * r); } x.closePath(); x.stroke(); x.fill(); });
    mk('sk_gale', x => { x.lineCap = 'round'; for (const [w, c] of [[15, '#2c6a5a'], [8, '#d9fff0']]) for (let i = 0; i < 5; i++) { x.lineWidth = w - i * .4; x.strokeStyle = c; x.beginPath(); x.ellipse(54 + (i % 2 ? 4 : -3), 88 - i * 17, 12 + i * 7.5, 6 + i * 1.6, -.1, i % 2 ? .3 : 2.6, i % 2 ? 4.6 : 7); x.stroke(); } }); }
  /* 新魔物的卡片：用牠們的圖拼出來 */
  Object.entries({ cow: '#f3b7c0', sheep: '#cfe0f2', hen: '#f7c98a', duck: '#bfe3f0', bee: '#f6d27a', shroom: '#b9b2ec', fox: '#d9cdf5', deer: '#cfe0d0', beetle: '#e6b48e', ferret: '#c4dff0' }).forEach(([k, col]) => { const c = canvas(150, 200), x = c.getContext('2d'), a = ART['mob_' + k], z = Math.min(124 / a.width, 124 / a.height); sh(x, rr(5, 5, 140, 190, 14), '#f7ecd2', { lw: 7, ink: '#5a3a22' }); sh(x, rr(16, 18, 118, 134, 8), col, { lw: 4, ink: '#8a6238' }); x.drawImage(a, 75 - a.width * z / 2, 146 - a.height * z, a.width * z, a.height * z); sh(x, rr(26, 162, 98, 18, 6), '#c9a05a', { lw: 3, ink: '#8a6238' }); ART['cd_' + k] = c; DEFS['cd_' + k] = DEFS.cd_slime; });
}
const HFACE = [.5, .03];   // 主角大頭從立繪剪下來：中心 x、上緣 y（比例）
function iconURL(k) { if (k === 'wx_rain' && typeof S !== 'undefined' && S && seaOf() === 3) k = 'wx_snow'; if (!ICON[k] && /^(g_\d|v_[a-z]+)$/.test(k) && SHEET[k]) { const [w, h] = PACK.sheets[k], c = canvas(120, 120), z = w * .62; c.getContext('2d').drawImage(SHEET[k], (w - z) / 2, h * .1, z, z, 0, 0, 120, 120); ICON[k] = c.toDataURL(); } if (!ICON[k] && k === 'face_hero' && !ART[k] && ART.por_hero) { const s = ART.por_hero, z = s.width * .46, c = canvas(120, 120); c.getContext('2d').drawImage(s, s.width * HFACE[0] - z / 2, s.height * HFACE[1], z, z, 0, 0, 120, 120); ICON[k] = c.toDataURL(); } if (!ICON[k] && ART[k]) ICON[k] = ART[k].toDataURL(); return ICON[k] || ''; }
function ico(k, cls = '') { return `<img class="ico ${cls}" src="${iconURL(k)}" alt="" draggable="false">`; }
