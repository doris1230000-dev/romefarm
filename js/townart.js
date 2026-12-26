/* 風鈴鎮的手繪地圖（圖用 tools/build_town.py 產生）、大樹、路燈。房子還是原本的物件，疊在地圖上面。 */
"use strict";
PAINTED.town = {}; PAINTED.town_trees = {}; PAINTED.town_lawn = {};
def('o_tlamp', 70, 170, 1, c => {
  shadow(c, 35, 158, 22, 6); sh(c, rr(24, 146, 22, 14, 4), '#7d7f8c', { lw: 4 }); ln(c, [[35, 148], [35, 56]], INK, 11); ln(c, [[35, 148], [35, 56]], '#5d6074', 5); [70, 132].forEach(y => sh(c, rr(28, y, 14, 7, 3), '#8b8fa6', { lw: 3 }));
  c.save(); c.shadowColor = '#ffe08a'; c.shadowBlur = 16; sh(c, p => { p.moveTo(20, 26); p.lineTo(50, 26); p.lineTo(45, 56); p.lineTo(25, 56); p.closePath(); }, '#ffe7a0', { lw: 4, hi: ['#fffbe0', el(35, 40, 6, 9)] }); c.restore(); sh(c, p => { p.moveTo(14, 27); p.lineTo(35, 10); p.lineTo(56, 27); p.closePath(); }, '#5d6074', { lw: 4 }); sh(c, el(35, 9, 4, 4), '#d9b04a', { lw: 3 });
});
const TOWN_LAMP = [[9.6, 12.8], [20.4, 12.8], [9.6, 17.4], [20.4, 17.5], [13.3, 21.7], [16.7, 21.7], [13.3, 6.2], [16.7, 6.2], [1.7, 12.7], [29, 12.7], [41.8, 12.8], [28.4, 22.6], [36, 15.9], [42.6, 16.4]];
/* 大樹：x, y, 寬, 高（格），後面四個是遮罩在 town_trees.webp 裡的位置 */
const TOWN_TREE = [[0.88, 3.75, 2.82, 3.62, 0, 0, 113, 145],[9.03, 2.09, 3.14, 3.55, 115, 0, 126, 142],[7.69, 6.18, 3.07, 3.59, 243, 0, 123, 144],[10.68, 5.75, 2.47, 2.96, 368, 0, 99, 118],[16.71, 4.52, 3.03, 3.49, 469, 0, 121, 140],[19.04, 5.85, 2.64, 2.86, 592, 0, 106, 114],[27.39, 2.99, 2.47, 2.69, 700, 0, 99, 108],[26.16, 4.92, 2.86, 3.52, 801, 0, 114, 141],[29.02, 5.38, 2.43, 2.89, 917, 0, 97, 116],[31.52, 2.16, 2.96, 3.49, 1016, 0, 118, 140],[34.55, 4.88, 2.93, 3.59, 1136, 0, 117, 144],[39.88, 3.62, 3.0, 3.46, 1255, 0, 120, 138],[26.48, 14.12, 3.0, 3.59, 1377, 0, 120, 144],[28.77, 17.67, 2.43, 2.82, 1499, 0, 97, 113],[0.71, 14.58, 2.61, 2.79, 1598, 0, 104, 112]];
{
  const M = MAPS.town;
  fill(M.g, 'w', [3, 3, 5, 2], [4, 2, 3, 1], [4, 5, 3, 1]); fill(M.g, 'd', [26, 23, 5, 2]); M.back = [];
  M.props = [...M.props.filter(q => q[0].slice(0, 2) !== 'p_'), ...TOWN_LAMP.map(([x, y]) => ['o_tlamp', x, y])];
  /* 畫在地圖上的石牆、長椅、木箱、陶罐、花推車，和樹幹 */
  M.solid.push([11.3, 2.6, 2.4, .6], [16.3, 2.6, 2.6, .6], [5, 6.2, .9, .5], [22, 7, .9, .5], [10.9, 16.8, 1, .5], [18.2, 16.8, 1, .5], [6.9, 20.8, .9, .5], [8, 22.3, .6, .4], [12.1, 22.1, 1.5, .6], ...TOWN_TREE.map(t => [t[0] + t[2] / 2 - .32, t[1] + t[3] - .5, .64, .36]));
  TOWN_GLOW.push(...TOWN_LAMP.map(([x, y]) => [x, y - 2, 0xffe0a0]));
  M.paint = (c, s) => {
    const W = M.w * GP, H = M.h * GP, G = GP, t = canvas(W, H), x = t.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(PAINTED.town.img, 0, 0, W, H);
    /* 東街的廣場：還沒蓋的那一半先是草地 */
    const a = EAST.has('fount'), b = EAST.has('market'); if (!a || !b) {
      const X = a ? 35.95 : 30.4, R = b ? 36.05 : 43.6, Y = 14.6, h = 11.1, L = canvas((R - X) * G, h * G), l = L.getContext('2d'); l.drawImage(PAINTED.town_lawn.img, (30.4 - X) * G, 0, 13.2 * G, h * G);
      if (a || b) { const d = l.createLinearGradient(a ? 0 : L.width, 0, a ? 14 : L.width - 14, 0); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, '#000'); l.globalCompositeOperation = 'destination-in'; l.fillStyle = d; l.fillRect(0, 0, L.width, L.height); } x.drawImage(L, X * G, Y * G); L.width = 1;
    }
    /* 房子腳下的影子 */
    const oval = (X, Y, A, B, f) => { x.fillStyle = f; x.beginPath(); x.ellipse(X * G, Y * G, A * G, B * G, 0, 0, 7); x.fill(); };
    [[5.5, 11, 2.7], [5, 22.2, 2.5], [10.4, 22.2, 2.4], [19.6, 22.2, 2.4], [25, 22.2, 2.3], [24, 11, 2.4]].concat(EAST.has('book') ? [[32.6, 11.3, 2.2]] : []).forEach(([X, Y, r]) => { oval(X, Y, r, .5, 'rgba(60,44,20,.14)'); oval(X, Y, r * .85, .36, 'rgba(60,44,20,.12)'); });
    if (s === 1) c.drawImage(t, 0, 0); else SEAS.paint(c, t, s, W, H); t.width = 1;
  };
}
/* 春天有幾棵開成粉紅色，秋天每棵樹的顏色不一樣 */
const townTint = (c, i, s) => {
  const col = s === 0 ? [0, '#f7a8c8', 0, '#ffc4dc', 0][i % 5] : s === 2 ? ['#d8452a', '#e8b030', '#e0762a', 0][i % 4] : 0; if (!col) return; const k = canvas(c.width, c.height), q = k.getContext('2d'), h = c.height; q.drawImage(c, 0, 0);
  const g = q.createLinearGradient(0, h * .6, 0, h * .74), [r, a, b] = [1, 3, 5].map(n => parseInt(col.slice(n, n + 2), 16)); g.addColorStop(0, `rgba(${r},${a},${b},.8)`); g.addColorStop(1, `rgba(${r},${a},${b},0)`); q.globalCompositeOperation = 'color'; q.fillStyle = g; q.fillRect(0, 0, k.width, h); if (s === 0) { q.globalCompositeOperation = 'soft-light'; q.fillStyle = g; q.fillRect(0, 0, k.width, h); q.fillRect(0, 0, k.width, h); } q.globalCompositeOperation = 'destination-in'; q.drawImage(c, 0, 0);
  const x = c.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.drawImage(k, 0, 0); k.width = 1;
};
/* 走到大樹後面會被擋住：樹的樣子直接從地面剪下來，換季時顏色一定一樣 */
const townTrees = W => {
  const M = W.M, on = W.mapId === 'town', end = `_${M.es || ''}_${W.sea}`; W.textures.getTextureKeys().forEach(k => { if (k.startsWith('tt_') && !(on && k.endsWith(end))) W.textures.remove(k); }); if (!on) return; const g = W.textures.get('g_town' + W.sea).getSourceImage(), m = PAINTED.town_trees.img;
  TOWN_TREE.forEach(([x, y, w, h, sx, sy, sw, sh_], i) => { const k = `tt_${i}_${M.es || ''}_${W.sea}`; if (!W.textures.exists(k)) { const c = canvas(Math.round(w * GP), Math.round(h * GP)), q = c.getContext('2d'); q.drawImage(m, sx, sy, sw, sh_, 0, 0, c.width, c.height); q.globalCompositeOperation = 'source-in'; q.drawImage(g, x * GP, y * GP, w * GP, h * GP, 0, 0, c.width, c.height); townTint(c, i, W.sea); W.textures.addCanvas(k, c); } const o = W.add.image(x * T, (y + h) * T, k).setOrigin(0, 1).setDisplaySize(w * T, h * T).setDepth((y + h) * T - 6); W.trees.push(o); });
};
