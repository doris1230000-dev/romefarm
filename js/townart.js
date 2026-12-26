/* 風鈴鎮的佈置：廣場的圓形鋪石、門口的踏石、花圃、小池塘、果樹、路燈。
   貼地的東西都畫進地面，只有大樹和路燈是獨立的物件，走路不會變慢。 */
"use strict";
def('o_tlamp', 70, 170, 1, c => {
  shadow(c, 35, 158, 22, 6); sh(c, rr(24, 146, 22, 14, 4), '#7d7f8c', { lw: 4 }); ln(c, [[35, 148], [35, 56]], INK, 11); ln(c, [[35, 148], [35, 56]], '#5d6074', 5); [70, 132].forEach(y => sh(c, rr(28, y, 14, 7, 3), '#8b8fa6', { lw: 3 }));
  c.save(); c.shadowColor = '#ffe08a'; c.shadowBlur = 16; sh(c, p => { p.moveTo(20, 26); p.lineTo(50, 26); p.lineTo(45, 56); p.lineTo(25, 56); p.closePath(); }, '#ffe7a0', { lw: 4, hi: ['#fffbe0', el(35, 40, 6, 9)] }); c.restore(); sh(c, p => { p.moveTo(14, 27); p.lineTo(35, 10); p.lineTo(56, 27); p.closePath(); }, '#5d6074', { lw: 4 }); sh(c, el(35, 9, 4, 4), '#d9b04a', { lw: 3 });
});
const TOWN_LAMP = [[9.6, 12.8], [20.4, 12.8], [9.6, 17.4], [20.4, 17.5], [13.3, 21.7], [16.7, 21.7], [13.3, 6.2], [16.7, 6.2], [1.7, 12.7], [29, 12.7], [41.8, 12.8], [28.4, 22.6], [36, 15.9], [42.6, 16.4]];
/* 花圃：x, y, 寬, 高, 花（輪流種） */
const TOWN_BED = [[3.2, 15.75, 4.4, .95, '玫瑰叢 薰衣草'], [21.6, 15.75, 4.6, .95, '鳶尾 玫瑰叢'], [1.3, 10.7, 1.5, 1.3, '野花1 野花2'], [8.3, 10.9, 1.1, 1.3, '野花0'], [26.6, 10.6, 2, .95, '野花1 野花0'], [3.6, 25, 5.6, .72, '野花2 野花3 野花0'], [20.6, 25, 5.6, .72, '野花1 野花0 野花2'], [18.4, 4.4, 3.6, 1, '薰衣草'], [22.8, 4.4, 3.6, 1, '玫瑰叢'], [18.4, 6.1, 3.6, .95, '野花2 野花1'], [22.8, 6.1, 3.6, .95, '鳶尾'], [28.6, 9.9, 1.2, 2.1, '野花2 野花3'], [35.2, 10, .9, 1, '野花0']];
{
  const M = MAPS.town, H = [M.w, M.h];
  fill(M.g, 'w', [3, 3, 5, 2], [4, 2, 3, 1], [4, 5, 3, 1]); fill(M.g, 'd', [26, 23, 5, 2]);
  const old = ['p_樹0', 'p_樹1', 'p_樹2', 'p_灌木0', 'p_灌木1', 'p_蕨類', 'p_蕨類1'], keep = M.props.filter(([k, x, y]) => !(old.includes(k) && x > 1.7 && x < H[0] - 1.7 && y > 2.6 && y < H[1] - 1.7));
  M.props = [...keep, ...TOWN_LAMP.map(([x, y]) => ['o_tlamp', x, y]),
    ['p_樹開0', 9.2, 9.7], ['p_樹花1', 11.9, 8.6], ['p_樹花2', 20.3, 8.6], ['p_樹開2', 18.2, 8], ['p_樹花0', 2, 17.3], ['p_樹開1', 28, 17.6], ['p_樹大1', 2.2, 7.3], ['p_樹開3', 27.6, 8.4], ['p_樹大0', 10.6, 5.6], ['p_樹花2', 28.6, 5.6],
    ['p_灌木開0', 8.8, 12.6], ['p_灌木開1', 21, 12.5], ['p_灌木開2', 12.9, 19.9], ['p_灌木開1', 17, 19.9], ['p_灌木花', 7.6, 18.2], ['p_灌木開0', 22.3, 18.4], ['p_灌木開2', 2.2, 12.2], ['p_花推車', 13, 22.9], ['p_陶罐', 8.3, 22.7], ['p_木箱', 7.3, 21.4], ['p_提籃', 19.5, 12], ['p_蘆叢', 3, 5.9], ['p_香蒲', 7.9, 3.7], ['p_鳶尾', 7.6, 5.9], ['p_苔岩0', 3.1, 3], ['p_長椅', 5.4, 7], ['p_長椅', 22.4, 7.8], ['p_樹花0', 30, 20.4], ['p_灌木開1', 29.6, 25.4], ['p_樹開0', 36, 8.4], ['p_樹花1', 30.2, 8.2], ['p_樹大2', 41.4, 7], ['p_灌木開0', 35.6, 5.4], ['p_灌木花', 39.6, 5], ['p_樹開2', 33, 5.6], ['p_野花1', 37.4, 6], ['p_野花0', 31.4, 6.4], ['p_野花2', 38.2, 6.4]];
  const R = rng(41); TOWN_BED.forEach(([x, y, w, h, ks]) => { ks = ks.split(' '); const big = /玫瑰|薰衣|鳶尾/.test(ks[0]), sx = big ? .82 : .56, n = Math.max(1, Math.round(w / sx)), m = h > 1.6 ? 4 : big ? 1 : h > .9 ? 2 : 1; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) M.back.push(['p_' + ks[(i + j) % ks.length], x + (i + .5) * w / n + (R() - .5) * .1, y + (j + 1) * h / m - (m > 1 ? .08 : .14) + (R() - .5) * .06]); });
  [['p_睡蓮1', 4.9, 4], ['p_睡蓮0', 6.4, 4.7], ['p_睡蓮2', 5.6, 3.1]].forEach(q => M.back.push(q));
  TOWN_GLOW.push(...TOWN_LAMP.map(([x, y]) => [x, y - 2, 0xffe0a0]));
  M.after = (c, s) => {
    const G = GP, q = rng(97), g = (x, y) => (M.g[Math.floor(y)] || [])[Math.floor(x)], snow = s === 3, oval = (x, y, a, b, f, r = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x * G, y * G, a * G, b * G, r, 0, 7); c.fill(); };
    /* 草地深淺 */
    c.save(); c.beginPath(); M.g.forEach((r, y) => r.forEach((t, x) => !/[sw]/.test(t) && c.rect(x * G, y * G, G, G))); c.clip(); for (let i = 0; i < 70; i++) { const x = q() * M.w, y = q() * M.h, r = 1.6 + q() * 2.6, d = c.createRadialGradient(x * G, y * G, 0, x * G, y * G, r * G), l = i % 2; d.addColorStop(0, l ? 'rgba(255,248,170,.15)' : snow ? 'rgba(120,150,180,.1)' : 'rgba(24,84,58,.1)'); d.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = d; c.fillRect((x - r) * G, (y - r) * G, r * 2 * G, r * 2 * G); } c.restore();
    /* 房子的影子 */
    [[5.5, 11, 2.7], [5, 22.2, 2.5], [10.4, 22.2, 2.4], [19.6, 22.2, 2.4], [25, 22.2, 2.3], [24, 11, 2.4]].concat(EAST.has('book') ? [[32.6, 11.3, 2.2]] : []).forEach(([x, y, r]) => { oval(x, y, r, .55, 'rgba(38,50,24,.16)'); oval(x, y, r * .85, .4, 'rgba(38,50,24,.14)'); });
    /* 踏石 */
    const stone = (x, y, a, b) => { oval(x, y + .05, a, b, 'rgba(60,50,34,.45)', q() * .5); oval(x, y, a, b, snow ? '#d3dbe4' : ['#c9c2b2', '#bdb5a4', '#d2ccbd'][Math.floor(q() * 3)]); oval(x - a * .2, y - b * .3, a * .6, b * .4, 'rgba(255,255,255,.22)'); };
    const way = (x, y, x2, y2) => { const n = Math.max(2, Math.round(Math.hypot(x2 - x, y2 - y) / .52)); for (let i = 0; i <= n; i++) stone(x + (x2 - x) * i / n + (i % 2 ? .13 : -.13), y + (y2 - y) * i / n, .29 + q() * .05, .19 + q() * .03); };
    [[6.7, 11.6, 6.7, 12.9], [3.9, 22.3, 3.9, 22.9], [11.4, 22.3, 11.4, 22.9], [18.2, 22.4, 18.2, 22.9], [25.6, 22.3, 25.6, 22.9], [23, 11.7, 23, 12.9], [13.7, 6.8, 8.6, 6.8], [8.2, 6.7, 6.6, 6.4], [16.3, 5.75, 27, 5.75], [22.4, 5.4, 22.4, 7.6]].concat(EAST.has('book') ? [[33.4, 12, 33.4, 12.9]] : [], EAST.has('spa') ? [[39.7, 12, 39.7, 12.9]] : []).forEach(a => way(...a));
    /* 花圃 */
    TOWN_BED.forEach(([x, y, w, h]) => { c.save(); c.beginPath(); c.roundRect(x * G, y * G, w * G, h * G, 16); c.fillStyle = 'rgba(50,40,24,.35)'; c.translate(0, 5); c.fill(); c.translate(0, -5); c.fillStyle = snow ? '#c5c3c4' : '#7a5334'; c.fill(); c.clip(); for (let i = 0; i < w * h * 26; i++) oval(x + q() * w, y + q() * h, .03, .02, i % 2 ? 'rgba(40,22,10,.35)' : 'rgba(214,170,120,.35)'); c.restore(); const P = 2 * (w + h), n = Math.round(P / .3); for (let i = 0; i < n; i++) { let d = i * P / n, X = x, Y = y; if (d < w) X += d; else if ((d -= w) < h) { X += w; Y += d; } else if ((d -= h) < w) { X += w - d; Y += h; } else Y += h - (d - w); stone(X, Y, .15, .1); } });
    /* 廣場的圓形鋪石 */
    const X = 15, Y = 14.1, ring = (r0, r1, n, cols, o) => { for (let i = 0; i < n; i++) { const a = (i + o) / n * 6.2832, b = (i + 1 + o) / n * 6.2832 - .016; c.beginPath(); c.ellipse(X * G, Y * G, r1 * G, r1 * G * .86, 0, a, b); c.ellipse(X * G, Y * G, r0 * G, r0 * G * .86, 0, b, a, true); c.closePath(); c.fillStyle = cols[i % cols.length]; c.fill(); c.strokeStyle = 'rgba(74,62,50,.5)'; c.lineWidth = 2.5; c.stroke(); } };
    const w = snow ? .55 : 1; c.save(); c.globalAlpha = .92 * w; ring(3.02, 3.4, 40, ['#b8a78c', '#c9b99c'], 0); ring(2.5, 2.98, 24, ['#d9cdb4', '#d0c2a6', '#dfd5be'], .5); ring(2.14, 2.46, 28, ['#9fb0b4', '#8da2a8'], 0); ring(1.3, 2.1, 16, ['#ded3bb', '#cfc2a8'], .5); ring(0, 1.26, 8, ['#b9c6c6', '#d9cdb4'], 0); c.restore();
    /* 東街的廣場 */
    if (EAST.has('fount')) { c.save(); c.globalAlpha = .85 * w; [[2.14, 2.38, 34, ['#9fb0b4', '#b4c2c4']], [1.72, 2.1, 26, ['#d9cdb4', '#cdbfa4']]].forEach(([a, b, n, cs]) => { for (let i = 0; i < n; i++) { const t = i / n * 6.2832, u = (i + 1) / n * 6.2832 - .02; c.beginPath(); c.ellipse(33.5 * G, 19.75 * G, b * G, b * G * .72, 0, t, u); c.ellipse(33.5 * G, 19.75 * G, a * G, a * G * .72, 0, u, t, true); c.closePath(); c.fillStyle = cs[i % 2]; c.fill(); c.strokeStyle = 'rgba(74,62,50,.45)'; c.lineWidth = 2.5; c.stroke(); } }); c.restore(); }
  };
}
