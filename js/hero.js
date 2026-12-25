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
  const PIC = { gear_sword: [.37, .64, 1], gear_short: [.37, .655, .9], gear_knight: [.355, .655, 1.14], gear_dew: [.355, .655, 1.18], gear_chime: [.35, .665, .98], gear_fang: [.345, .65, 1.1], gear_magma: [.33, .665, 1.3] };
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
    const G = GEAR[w] || {}, look = G.look || 'novice', sw = PIC[w] && ART[w], src = sw ? strip() : SHEET['c_' + look], c = canvas(W * 4, H * 4), x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    const shield = i => { const q = (look === 'bow' ? BACK : ARM)[i], a = ART[sh], k = q[2] * (wide[sh] || 1), h = k * a.height / a.width / (sh === 'gear_tower' ? .82 : 1); x.save(); x.translate(q[0], q[1]); x.scale(q[3], 1); if (i >= 8 && i < 12) x.scale(-1, 1); x.drawImage(a, -k / 2, -h / 2, k, h); x.restore(); };
    for (let i = 0; i < 16; i++) {
      const ox = i % 4 * W, oy = (i >> 2) * H; x.save(); x.beginPath(); x.rect(ox, oy, W, H); x.clip(); x.translate(ox, oy); const hide = look === 'mace' && i > 11 && i !== 14, q = sh && ART[sh] && !hide ? (look === 'bow' ? BACK : ARM)[i] : null;
      if (q && !q[4]) shield(i); if (sw) { const s = SW[i], [gx, gy, z] = PIC[w], a = ART[w], k = s.l / .84 * z; x.save(); x.translate(s.x, s.y); x.rotate(s.a + Math.PI / 4); x.drawImage(a, -gx * k, -gy * k, k, k * a.height / a.width); x.restore(); }
      x.drawImage(src, ox, oy, W, H, 0, 0, W, H); if (q && q[4]) shield(i); x.restore();
    }
    return c;
  }
  const now = () => (S.w || '') + '|' + (S.s || ''), plain = () => !S.s && !PIC[S.w];
  /* 目前裝備的整張走路圖 */
  function sheet() { if (key !== now()) { key = now(); cv = make(S.w, S.s); } return cv; }
  let on = ''; function texture(tx) { if (plain()) return WORLD.tex('c_' + weapon().look); const k = 'hero|' + now(); if (tx.exists(k)) return on = k; tx.addSpriteSheet(k, sheet(), { frameWidth: W, frameHeight: H }); const old = on; on = k; if (old && old !== k && tx.exists(old)) setTimeout(() => tx.exists(old) && on !== old && tx.remove(old), 0); return k; }
  const pics = {}; function pic() { const k = now(); if (!pics[k]) { const c = canvas(172, 172); c.getContext('2d').drawImage(plain() ? SHEET['c_' + weapon().look] : sheet(), 12, 16, 172, 172, 0, 0, 172, 172); pics[k] = c.toDataURL(); } return pics[k]; }
  return { texture, sheet, pic, make };
})();
