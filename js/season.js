/* 四季：把同一套素材換成春櫻、秋葉、冬雪。只在需要時才產生，夏天就是原本的樣子 */
"use strict";
const SEAS = (() => {
  const LEAF = /^(p_(樹|灌木|蕨類|草叢|小草|盆栽|尖木柵|長草|蘆叢|香蒲|採草|莓叢|香草|野花|向日葵|薰衣草|玫瑰叢|鳶尾|睡蓮)|ftree_)/, HOUSE = /^(b_|o_|p_)/;
  /* 綠色部分依明暗換成 [暗, 亮]；null 表示不變 */
  const GRASS = [[[70, 128, 62], [176, 220, 116]], null, [[112, 92, 44], [214, 184, 98]], [[150, 172, 196], [246, 250, 254]]];
  const TREE = { 樹0: [[[60, 118, 62], [170, 218, 110]], null, [[122, 44, 22], [240, 146, 56]], 0], 樹1: [[[60, 118, 62], [170, 218, 110]], null, [[112, 32, 28], [226, 96, 60]], 0], 樹2: [[[176, 82, 116], [255, 214, 228]], null, [[128, 84, 20], [248, 208, 88]], 0], 果樹: [[[60, 118, 62], [170, 218, 110]], null, [[104, 92, 34], [216, 186, 92]], 0], 灌木: [[[60, 118, 62], [180, 224, 120]], null, [[112, 74, 30], [220, 168, 78]], 0] }, FROST = [[64, 92, 112], [240, 247, 252]];
  const ramp = (k, s) => { const n = k.slice(2), t = k.startsWith('ftree') ? TREE.果樹 : TREE[n] || (n.startsWith('灌木') ? TREE.灌木 : n.startsWith('樹大') ? TREE.樹0 : n.startsWith('樹') ? TREE.果樹 : null); return s === 3 ? FROST : t ? t[s] : GRASS[s]; };
  function recolor(src, R, snow, white) {
    const c = canvas(src.width, src.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0); const w = c.width, h = c.height, d = x.getImageData(0, 0, w, h), p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      if (p[i + 3] < 10) continue; const r = p[i], g = p[i + 1], b = p[i + 2]; if (R && g > r * 1.03 && g > b * 1.04) { const t = clamp(((r * .3 + g * .59 + b * .11) - 32) / 158, 0, 1); for (let k = 0; k < 3; k++) p[i + k] = R[0][k] + (R[1][k] - R[0][k]) * t; }
      else if (white) for (let k = 0; k < 3; k++) p[i + k] += ([238, 244, 250][k] - p[i + k]) * white;
    }
    if (snow) { const q = rng(w * 7 + h), th = clamp(h * snow, 4, 15); let v = th; for (let i = 0; i < w; i++) { v = clamp(v + (q() - .5) * 3, th * .55, th * 1.35); let y = 0; while (y < h && p[(y * w + i) * 4 + 3] < 140) y++; if (y > h * .8) continue; for (let j = 1; j < v && y + j < h; j++) { const n = ((y + j) * w + i) * 4; if (p[n + 3] < 140) break; const f = j > v - 3 ? .72 : 1; p[n] = 246 * f + 26 * (1 - f); p[n + 1] = 250 * f + 40 * (1 - f); p[n + 2] = 255 * f + 70 * (1 - f); } } }
    x.putImageData(d, 0, 0); return c;
  }
  /* 這張圖在這一季要用哪個名字；第一次用到時才做出來 */
  function key(k, s = seaOf()) {
    if (s === 1 || !ART[k] || k.includes('@') || /^o_(ferry_|petal|isle|mistlamp)/.test(k)) return k; const leaf = LEAF.test(k); if (!leaf && !(s === 3 && HOUSE.test(k))) return k;
    const n = k + '@' + s; if (!ART[n]) { ART[n] = recolor(ART[k], leaf || s === 3 ? ramp(leaf ? k : 'p_', s) : null, s === 3 ? leaf ? .06 : k[0] === 'b' ? .05 : .13 : 0); DEFS[n] = DEFS[k]; } return n;
  }
  /* 手繪地圖換季：草地、樹木、其他（水、路、花）分開處理；夏天是原圖 */
  const PAINT = [{ g: [[74, 132, 66], [184, 226, 122]], t: [[52, 104, 66], [150, 206, 112]], m: null }, null, { g: [[116, 98, 48], [222, 194, 108]], t: [[96, 40, 26], [226, 128, 52]], m: null }, { g: [[142, 164, 190], [246, 250, 254]], t: [[64, 92, 112], [206, 222, 236]], m: [[238, 244, 250], .3] }];
  function paint(c, img, s, w, h) {
    c.imageSmoothingQuality = 'high'; if (img !== c.canvas) c.drawImage(img, 0, 0, w, h); const P = PAINT[s]; if (!P) return; const d = c.getImageData(0, 0, w, h), p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const r = p[i], g = p[i + 1], b = p[i + 2]; const l = r * .3 + g * .59 + b * .11; if (g > r * 1.03 && (g > b * 1.04 && !(b > r * 1.25) || g > b && l < 95)) { const t = clamp((l - 24) / 158, 0, 1), a = clamp((l - 88) / 34, 0, 1), A = P.t, B = P.g; for (let k = 0; k < 3; k++) { const u = A[0][k] + (A[1][k] - A[0][k]) * t, v = B[0][k] + (B[1][k] - B[0][k]) * t; p[i + k] = u + (v - u) * a; } }
      else if (P.m) for (let k = 0; k < 3; k++) p[i + k] += (P.m[0][k] - p[i + k]) * P.m[1];
    }
    c.putImageData(d, 0, 0);
  }
  const tiles = {}; function tile(k, s) { if (s === 1 || /^(石板|碎石)/.test(k) && s !== 3) return TILE[k]; const n = k + s; return tiles[n] || (tiles[n] = recolor(TILE[k], /^水/.test(k) ? GRASS[s] : GRASS[s], 0, s === 3 ? /^水/.test(k) ? .3 : .22 : 0)); }
  /* 地上的小花、落葉、雪堆 */
  function scatter(c, g, s) {
    const R = rng(g.length * 31 + s), dot = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) {
      if (g[y][x] !== '.' && !(s === 2 && g[y][x] === 'd' && R() < .3)) continue; if (R() > [.3, .06, .42, .16][s]) continue; const n = 1 + Math.floor(R() * 3); for (let i = 0; i < n; i++) {
        const X = (x + .15 + R() * .7) * GP, Y = (y + .15 + R() * .7) * GP; if (s === 3) { c.globalAlpha = .7; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(X, Y, 9 + R() * 9, 4 + R() * 3, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
        else if (s === 2) { c.save(); c.translate(X, Y); c.rotate(R() * 6); c.fillStyle = ['#d9662c', '#e8a03a', '#b8402c'][Math.floor(R() * 3)]; c.beginPath(); c.ellipse(0, 0, 5.5, 3, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(70,30,10,.35)'; c.fillRect(-5, -.6, 10, 1.2); c.restore(); }
        else { const f = s === 1 ? '#fff8d8' : ['#ffc4d8', '#ffffff', '#ffe27a'][Math.floor(R() * 3)]; for (let k = 0; k < 4; k++) dot(X + [-3, 3, 0, 0][k], Y + [0, 0, -3, 3][k], 2.6, f); dot(X, Y, 1.8, '#f0a02c'); }
      }
    }
  }
  const SKY = [{ n: 16, c: [0xffc4d8, 0xffe3ec], v: 46, w: 5, h: 3.4 }, null, { n: 13, c: [0xe07a34, 0xe8b04a, 0xb8482c], v: 58, w: 6, h: 3.4 }, { n: 22, c: [0xffffff], v: 40, w: 2.6, h: 2.6 }];
  /* 花瓣、落葉、雪花。heavy：下雪或暴風雪 */
  function sky(g, v, t, s, wx) {
    const K = SKY[s]; if (!K) return; const st = s === 3 && wx !== 'sun', n = st ? wx === 'storm' ? 150 : 80 : K.n, R = rng(5 + s), slant = st && wx === 'storm' ? 190 : 26;
    for (let i = 0; i < n; i++) { const a = R(), b = R(), z = .7 + R() * .7, c = K.c[Math.floor(R() * K.c.length)], y = (b * v.height + t * K.v * z * (st ? 2.2 : 1)) % (v.height + 30) - 15, x = ((a * v.width - t * slant * z + Math.sin(t * 1.3 * z + a * 9) * 22) % (v.width + 30) + v.width + 30) % (v.width + 30) - 15, f = Math.abs(Math.sin(t * 2 * z + b * 9)); g.fillStyle(c, .9).fillEllipse(v.x + x, v.y + y, K.w * 2 * z * (s === 3 ? 1 : .5 + f * .5), K.h * 2 * z); }
  }
  return { key, tile, paint, scatter, sky, grass: ['#93cc6c', '#7fb35a', '#cda85c', '#e6eef4'], bg: ['#7fb65c', null, '#a88a4c', '#cfdbe6'] };
})();
