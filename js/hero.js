/* 主角的裝備：把目前拿的劍和盾牌畫進走路圖。原圖的劍先擦掉，再把裝備圖轉好角度放到手上（畫在身體後面，手才會握住劍柄） */
"use strict";
const HERO = (() => {
  const W = 199, H = 188, d = (x, y, u, v, o) => ({ x, y, a: Math.atan2(v - y, u - x), l: Math.hypot(u - x, v - y), ...o });
  /* 每一格：護手的位置 → 劍尖的位置。old：原圖這一格有畫劍 */
  const SW = [d(65, 142, 28, 173, { old: 1 }), d(66, 142, 28, 173, { old: 1 }), d(66, 143, 28, 174), d(66, 143, 28, 174),
    d(135, 143, 173, 170), d(137, 144, 173, 170, { old: 1 }), d(135, 143, 173, 170), d(137, 144, 173, 170, { old: 1 }),
    d(74, 137, 26, 107, { old: 1 }), d(68, 134, 21, 104), d(77, 137, 27, 106, { old: 1 }), d(80, 140, 32, 110),
    d(126, 135, 174, 104, { old: 1 }), d(80, 77, 31, 47, { old: 1 }), d(138, 119, 191, 115, { old: 1 }), d(123, 137, 174, 110, { old: 1 })];
  /* 每把劍的圖：護手在圖上的比例位置、放大倍率 */
  const PIC = { gear_sword: [.37, .64, 1], gear_short: [.37, .655, .9], gear_knight: [.355, .655, 1.14], gear_dew: [.355, .655, 1.18], gear_chime: [.4, .51, 1.1], gear_fang: [.345, .65, 1.1], gear_magma: [.33, .665, 1.3] };
  /* 弓、法杖、權杖：每一格 [握把尾 x, y, 武器頭 x, y, 手 x, y, 畫在身體前面, （弓）往哪一邊彎]，跟 tools/hold.json 一樣 */
  const HOLD = {staff:{0:[75,178,51,93,62,131,1],1:[75,178,51,93,62,131,1],2:[75,178,51,93,62,131,1],3:[75,178,51,93,62,131,1],4:[122,177,147,95,135,132,0],5:[122,177,147,95,135,132,0],6:[122,177,147,95,135,132,0],7:[122,177,147,95,135,132,0],8:[135,168,47,122,86,144,1],9:[135,168,46,122,74,139,0],10:[135,168,47,122,86,144,1],11:[135,168,47,122,86,144,1],12:[139,156,155,59,147,100,1],13:[76,155,54,59,62,100,1],15:[82,161,162,108,128,128,1]},mace:{0:[86,129,52,157,69,143,0],1:[77,155,55,112,67,136,1],2:[86,129,52,157,69,143,0],3:[86,129,52,157,69,143,0],5:[81,149,51,123,71,141,1],7:[119,148,148,123,130,139,1],8:[114,159,58,125,86,144,1],9:[108,157,53,125,75,139,0],10:[114,159,58,125,86,144,1],11:[110,158,58,125,86,144,1],12:[145,115,143,56,144,85,1],14:[113,147,161,121,132,136,1]},bow:{0:[86,148,159,113,128,143,1,1],1:[86,148,159,113,128,143,1,1],2:[86,148,159,113,128,143,1,1],3:[86,148,159,113,128,143,1,1],4:[110,150,40,113,69,142,0,-1],5:[110,150,40,113,69,142,0,-1],6:[110,150,40,113,69,142,0,-1],7:[110,150,40,113,69,142,0,-1],8:[133,151,50,112,84,145,1,-1],9:[71,148,155,119,117,144,1,1],10:[133,151,50,112,84,145,1,-1],11:[133,151,50,112,84,145,1,-1],12:[88,152,156,105,133,140,0,1],13:[134,161,133,57,152,111,0,1],14:[134,161,133,57,152,111,0,1],15:[62,147,141,112,120,140,0,1]}};
  /* 裝備圖上握把尾和武器頭的比例位置 */
  const TIP = { gear_wolf: [.05, .97, .97, .02], gear_frostbow: [.03, .97, .96, .02], gear_vine: [.21, .96, .81, .03], gear_gel: [.06, .97, .74, .21], gear_froststaff: [.05, .96, .74, .23], gear_moon: [.18, .96, .72, .17], gear_herb: [.08, .96, .7, .27], gear_maul: [.06, .96, .68, .26], gear_lamp: [.2, .95, .66, .26] };
  /* 拉弓的那兩格弦是拉開的，先把圖上的直弦擦掉 */
  const loose = {}; function noString(w) {
    if (loose[w]) return loose[w]; const a = ART[w], c = canvas(a.width, a.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(a, 0, 0); const m = x.getImageData(0, 0, c.width, c.height), p = m.data, [u, v, s, t] = TIP[w].map((q, i) => q * (i % 2 ? c.height : c.width)), l = Math.hypot(s - u, t - v), ex = (s - u) / l, ey = (t - v) / l;
    for (let Y = 0; Y < c.height; Y++) for (let X = 0; X < c.width; X++) { const e = ((X - u) * ex + (Y - v) * ey) / l, n = (X - u) * -ey + (Y - v) * ex; if (e > .07 && e < .93 && n > -l * .008) p[(Y * c.width + X) * 4 + 3] = 0; } x.putImageData(m, 0, 0); return loose[w] = c;
  }
  function held(x, w, look, i) {
    const h = HOLD[look][i]; if (!h) return; const pull = look === 'bow' && (i === 13 || i === 14), a = pull ? noString(w) : ART[w], [u, v, s, t] = TIP[w].map((q, j) => q * (j % 2 ? a.height : a.width)), k = Math.hypot(h[2] - h[0], h[3] - h[1]) / Math.hypot(s - u, t - v), f = h[7] === 1;
    x.save(); x.translate(h[0], h[1]); x.rotate(Math.atan2(h[3] - h[1], h[2] - h[0])); if (f) x.scale(1, -1); x.rotate(-Math.atan2(t - v, s - u)); x.scale(k, k); x.drawImage(a, -u, -v); x.restore();
    if (pull) { x.strokeStyle = '#cfc3a8'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(h[2], h[3]); x.lineTo(108, 105); x.lineTo(h[0], h[1]); x.stroke(); }
  }
  /* 盾牌：[x, y, 寬, 壓扁, 在身體前面] */
  const F = [131, 134, 46, 1, 1], B = [62, 134, 44, .8, 0], ARM = [...[0, 1, 1, 0].map(q => [F[0], F[1] + q, F[2], F[3], 1]), ...[0, 1, 1, 0].map(q => [B[0], B[1] + q, B[2], B[3], 0]), [102, 130, 42, .78, 1], [111, 134, 42, .78, 1], [102, 130, 42, .78, 1], [100, 131, 42, .78, 1], [120, 128, 42, .78, 0], [121, 134, 42, .78, 1], [116, 134, 42, .78, 0], [120, 128, 42, .78, 0]];
  const BACK = Array.from({ length: 16 }, (_, i) => i < 4 ? [100, 112, 66, 1, 0] : i < 8 ? [100, 128, 46, 1, 1] : i < 12 ? [122, 122, 44, .6, 0] : [74, 122, 44, .6, 0]);
  const wide = { gear_tower: .82, gear_tusk: .98, gear_sunny: 1.08 }; let bare = null, key = '', cv = null;
  /* 擦掉原圖的劍 */
  function strip() {
    if (bare) return bare; const s = SHEET.c_sword, c = canvas(s.width, s.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(s, 0, 0); const m = x.getImageData(0, 0, c.width, c.height), p = m.data;
    SW.forEach((q, i) => { if (!q.old) return; const ox = i % 4 * W, oy = (i >> 2) * H, u = Math.cos(q.a), v = Math.sin(q.a); for (let b = 0; b < H; b++) for (let a = 0; a < W; a++) { const X = a - q.x, Y = b - q.y, t = X * u + Y * v, n = Math.abs(X * v - Y * u); if ((t > -4.5 && t < 7 && n < 14) || (t >= 7 && n < 8.5) || (t > 24 && n < 34 && (i !== 0 && i !== 1))) p[((oy + b) * c.width + ox + a) * 4 + 3] = 0; } });
    x.putImageData(m, 0, 0); return bare = c;
  }
  function make(w, sh) {
    const G = GEAR[w] || {}, look = G.look || 'novice', sw = PIC[w] && ART[w], hd = TIP[w] && ART[w] && SHEET['c_' + look + '0'], src = sw ? strip() : hd || SHEET['c_' + look], c = canvas(W * 4, H * 4), x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    const shield = i => { const q = (look === 'bow' ? BACK : ARM)[i], a = ART[sh], k = q[2] * (wide[sh] || 1), h = k * a.height / a.width / (sh === 'gear_tower' ? .82 : 1); x.save(); x.translate(q[0], q[1]); x.scale(q[3], 1); if (i >= 8 && i < 12) x.scale(-1, 1); x.drawImage(a, -k / 2, -h / 2, k, h); x.restore(); };
    for (let i = 0; i < 16; i++) {
      const ox = i % 4 * W, oy = (i >> 2) * H; x.save(); x.beginPath(); x.rect(ox, oy, W, H); x.clip(); x.translate(ox, oy); const hide = look === 'mace' && i > 11 && i !== 14, q = sh && ART[sh] && !hide ? (look === 'bow' ? BACK : ARM)[i] : null;
      if (q && !q[4]) shield(i); const hf = hd && HOLD[look][i] && HOLD[look][i][6]; if (hd && !hf) held(x, w, look, i); if (sw) { const s = SW[i], [gx, gy, z] = PIC[w], a = ART[w], k = s.l / .84 * z; x.save(); x.translate(s.x, s.y); x.rotate(s.a + Math.PI / 4); x.drawImage(a, -gx * k, -gy * k, k, k * a.height / a.width); x.restore(); }
      x.drawImage(src, ox, oy, W, H, 0, 0, W, H); if (hf) { held(x, w, look, i); x.drawImage(hd, ox, oy + H * 4, W, H, 0, 0, W, H); } if (q && q[4]) shield(i); x.restore();
    }
    return c;
  }
  const now = () => (S.w || '') + '|' + (S.s || ''), plain = () => !S.s && !PIC[S.w] && !TIP[S.w];
  /* 目前裝備的整張走路圖 */
  function sheet() { if (key !== now()) { key = now(); cv = make(S.w, S.s); } return cv; }
  let on = ''; function texture(tx) { if (plain()) return WORLD.tex('c_' + weapon().look); const k = 'hero|' + now(); if (tx.exists(k)) return on = k; tx.addSpriteSheet(k, sheet(), { frameWidth: W, frameHeight: H }); const old = on; on = k; if (old && old !== k && tx.exists(old)) setTimeout(() => tx.exists(old) && on !== old && tx.remove(old), 0); return k; }
  const pics = {}; function pic() { const k = now(); if (!pics[k]) { const c = canvas(172, 172); c.getContext('2d').drawImage(plain() ? SHEET['c_' + weapon().look] : sheet(), 12, 16, 172, 172, 0, 0, 172, 172); pics[k] = c.toDataURL(); } return pics[k]; }
  return { texture, sheet, pic, make };
})();
