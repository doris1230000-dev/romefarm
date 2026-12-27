/* 比賽的過程動畫：在一張畫布上演一小段，演完才公佈成績，隨時可以按「跳過」。
   SHOW.cook 每週料理比賽、SHOW.pick 節日評比（花束、料理、作物）、SHOW.award 小遊戲頒獎。成績在開演前就存好了，中途離開也不會不見 */
"use strict";
const SHOW = (() => {
  const W = 360, H = 400, Z = 2; let C = null, fast = 0;
  const hero = () => { const k = 'c_' + weapon().look; return !S.s && !ART[S.w] ? SHEET[k] : HERO.sheet() || SHEET[k]; };
  const key = v => v === 'me' ? 'me' : /^(g_\d|v_)/.test(v) ? v : PACK.sheets['n_' + v] ? 'n_' + v : 'w_' + v;
  /* ---------- 畫布上的小零件 ---------- */
  function draw(o, x) {
    const by = o.y - (o.base || 0), [w, h, cs] = o.k === 'me' ? [199, 188, 4] : PACK.sheets[o.k], z = .5 * (o.z || 1), one = cs === 1, f = one ? 0 : o.f + (o.to ? Math.floor(o.w) % 4 : 0), up = Math.max(0, o.jy) + (one && o.to ? Math.abs(Math.sin(o.w * 1.6)) * 4 : 0);
    x.fillStyle = 'rgba(30,25,20,.25)'; x.beginPath(); x.ellipse(o.x, by - 1, 19 * (o.z || 1), 6 * (o.z || 1), 0, 0, 7); x.fill();
    const put = (im, sx, sy, sw, sh, dx, dy, dw, dh, fl) => { x.save(); x.translate(o.x, by - up); if (fl) x.scale(-1, 1); x.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh); x.restore(); };
    put(o.k === 'me' ? hero() : SHEET[o.k], f % cs * w, Math.floor(f / cs) * h, w, h, -w * z / 2, -h * z * .955, w * z, h * z, o.fl);
    if (o.k === 'me' && S.hat && PACK.hats[S.hat]) { const v = f >> 2, at = PACK.heads[weapon().look][f], q = PACK.hats[S.hat][v], im = ART['w_' + S.hat + '_' + v]; if (im) put(im, 0, 0, im.width, im.height, (at[0] - 99.5 + q[4] - q[2] / 4) * z, (at[1] + q[5] - h * .955) * z, q[2] * z / 2, q[3] * z / 2, o.fl); }
    if (o.em && o.em.t > 0) bubble(x, o.em.s, o.x + 24, by - 92 * (o.z || 1) - up);
  }
  function bubble(x, s, a, b) { x.fillStyle = '#fffaf0'; x.strokeStyle = '#4a2f1d'; x.lineWidth = 2; x.beginPath(); x.ellipse(a, b, 17, 14, 0, 0, 7); x.fill(); x.stroke(); text(x, s, a, b + 6, 17, s === '♥' ? '#e0526a' : '#4a2f1d', 0); }
  function text(x, s, a, b, z, c = '#fff', lw = 5) { x.font = `bold ${z}px ${FONT}`; x.textAlign = 'center'; if (lw) { x.lineWidth = lw; x.lineJoin = 'round'; x.strokeStyle = '#4a2f1d'; x.strokeText(s, a, b); } x.fillStyle = c; x.fillText(s, a, b); }
  const icon = (x, k, a, b, z, r = 0) => { const im = ART[k]; if (!im) return; const m = z / Math.max(im.width, im.height); x.save(); x.translate(a, b); if (r) x.rotate(r); x.drawImage(im, -im.width * m / 2, -im.height * m / 2, im.width * m, im.height * m); x.restore(); };
  const box = (x, a, b, w, h, r, c, s = '#4a2f1d', lw = 3) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); x.fillStyle = c; x.fill(); if (lw) { x.strokeStyle = s; x.lineWidth = lw; x.stroke(); } };
  function table(x, a, b, w, c) { box(x, a - w / 2 + 6, b + 20, 8, 26, 2, '#7a4d2b'); box(x, a + w / 2 - 14, b + 20, 8, 26, 2, '#7a4d2b'); box(x, a - w / 2, b, w, 14, 5, '#b67c48'); box(x, a - w / 2 + 3, b + 10, w - 6, 20, 4, c); }
  function pot(x, a, b, at, sk) {
    x.save(); x.translate(a + sk, b); x.lineWidth = 3; x.strokeStyle = '#4a2f1d';
    if (at === 'oven') { box(x, -27, -40, 54, 42, 7, '#a35a3c'); box(x, -18, -30, 36, 23, 5, '#3a2017'); x.fillStyle = sk ? '#ffb23e' : '#7a3a1c'; x.fillRect(-13, -14, 26, 5); }
    else { x.beginPath(); x.moveTo(-26, -22); x.quadraticCurveTo(-24, 2, 0, 2); x.quadraticCurveTo(24, 2, 26, -22); x.closePath(); x.fillStyle = at === 'cold' ? '#eaf3f7' : '#56606b'; x.fill(); x.stroke(); x.beginPath(); x.ellipse(0, -22, 26, 7, 0, 0, 7); x.fillStyle = at === 'cold' ? '#c9e6f0' : '#e6b567'; x.fill(); x.stroke(); }
    x.restore();
  }
  /* 背景：現在這張地圖的地面，切一塊下來 */
  function ground() {
    const c = canvas(W * Z, H * Z), x = c.getContext('2d'), m = WORLD ? WORLD.mapId : '', P = PAINTED[m], n = 8.4, p = WORLD ? WORLD.p : { x: 0, y: 0 }; x.fillStyle = '#9cbf77'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high';
    if (P && P.img && MAPS[m].w) { const pw = MAPS[m].w, ph = MAPS[m].h, q = P.img.width / pw, [a, b] = m === 'town' ? [15, 14] : [p.x / T, p.y / T], h = n * H / W, sx = clamp(a - n / 2, 0, pw - n), sy = clamp(b - h / 2, 0, Math.max(0, ph - h)); x.drawImage(P.img, sx * q, sy * q, n * q, h * q, 0, 0, c.width, c.height); }
    const d = S.min >= 1140 ? .42 : S.min >= 1050 ? .2 : 0; if (d) { x.fillStyle = `rgba(24,28,78,${d})`; x.fillRect(0, 0, c.width, c.height); } return c;
  }
  /* ---------- 導演 ---------- */
  function play(title, script, done) {
    if (fast || !WORLD) return done(); const c = C = { A: [], P: [], D: [], E: [], w: [], t: 0, bg: ground(), done, flags: ART[S.min >= 1050 ? 'o_lamps' : 'o_flags'], off: 0 };
    UI._x.show(`<h2 class="fh">${title}</h2><canvas class="stg" width="${W * Z}" height="${H * Z}" role="img" aria-label="${title}的過程"></canvas><p class="cap" aria-live="polite"></p><div class="row">${UI._x.btn('跳過', 'stgskip')}</div>`, { lock: 1, cls: 'fgame' });
    c.cv = document.querySelector('.stg'); c.x = c.cv.getContext('2d'); c.cap = document.querySelector('#box .cap'); let last = 0;
    const loop = n => { if (C !== c) return; if (!c.cv.isConnected) { C = null; return; } step(last ? Math.min(.05, (n - last) / 1000) : .016); last = n; if (C === c) requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    const L = api(c); Promise.resolve(script(L)).then(() => { if (C === c) finish(); });
  }
  function finish() { const c = C; if (!c) return; C = null; c.done(); }
  function api(c) {
    const wait = t => new Promise(r => c.w.push({ t: c.t + t, r }));
    return {
      c, wait, cap: s => { c.cap.textContent = s; },
      actor(v, x, y, o = {}) { const a = { k: key(v), x, y, f: 0, fl: false, w: 0, jy: 0, jv: 0, to: null, ...o }; c.A.push(a); return a; },
      go: (a, x, y, v = 130) => new Promise(r => { a.to = { x, y, v, r }; }),
      jump: (a, v = 150) => { if (a.jy <= 0) { a.jy = .1; a.jv = v; } }, emo: (a, s, t = 1.1) => { a.em = { s, t }; },
      look: (a, d) => { a.f = d === 'l' || d === 'r' ? 8 : d === 'u' ? 4 : 0; a.fl = d === 'r'; },
      puff: (x, y, n, col, o = {}) => { for (let i = 0; i < n; i++) c.P.push({ x: x + rnd(-14, 14), y, vx: rnd(-14, 14), vy: rnd(-46, -24), t: 1, l: rnd(.7, 1.2), r: rnd(4, 8), c: col, ...o }); },
      toss: (k, x0, y0, x1, y1, d = .5) => new Promise(r => c.P.push({ k, x0, y0, x1, y1, e: 0, d, r })),
      paper: () => { for (let i = 0; i < 70; i++) c.P.push({ x: rnd(0, W), y: rnd(-120, -5), vx: rnd(-18, 18), vy: rnd(70, 130), g: 1, t: 1, l: 3.4, r: rnd(3, 5), c: pickOne(['#e8664f', '#f4c04e', '#5fa84a', '#5b9ce0', '#e58fb0']), sq: rnd(0, 6) }); },
      add: (z, fn) => { const o = { y: z, fn, on: 1 }; c.D.push(o); return o; }, top: fn => { const o = { fn, on: 1 }; c.E.push(o); return o; },
      /* 觀眾：背對畫面，一排頭 */
      crowd: skip => { const l = Object.keys(VIL).filter(v => S.met[v] && !skip.includes(v) && PACK.sheets['n_' + v]).concat(['g_1', 'g_2', 'g_3', 'g_5']).sort(() => Math.random() - .5).slice(0, 5); c.crowd = l.map((v, i) => { const a = { k: key(v), x: 36 + i * 72, y: 436 + i % 2 * 8, f: PACK.sheets[key(v)][2] === 1 ? 0 : 4, fl: false, w: 0, jy: 0, jv: 0, to: null, z: 1.1, cr: rnd(0, 6) }; c.A.push(a); return a; }); },
      cheer: () => (c.crowd || []).forEach((a, i) => { a.jy = .1; a.jv = 90 + i * 14; }),
    };
  }
  function step(dt) {
    const c = C, x = c.x; c.t += dt;
    c.w = c.w.filter(q => { if (c.t < q.t) return true; q.r(); return false; });
    c.A.forEach(a => {
      if (a.to) { const dx = a.to.x - a.x, dy = a.to.y - a.y, d = Math.hypot(dx, dy), v = a.to.v * dt; a.w += dt * 9; if (Math.abs(dx) > Math.abs(dy) * .9) { a.f = 8; a.fl = dx > 0; } else { a.f = dy > 0 ? 0 : 4; a.fl = false; } if (d <= v) { a.x = a.to.x; a.y = a.to.y; const r = a.to.r; a.to = null; a.w = 0; a.f = 0; a.fl = false; r(); } else { a.x += dx / d * v; a.y += dy / d * v; } }
      if (a.jy > 0) { a.jy += a.jv * dt; a.jv -= 620 * dt; if (a.jy <= 0) a.jy = 0; } if (a.em) a.em.t -= dt; if (a.cr != null && !a.jy && Math.random() < dt * .25) { a.jy = .1; a.jv = 50; }
    });
    c.P = c.P.filter(p => { if (p.k) { p.e += dt / p.d; if (p.e >= 1) { p.r(); return false; } return true; } p.x += p.vx * dt; p.y += p.vy * dt; if (p.sq != null) p.sq += dt * 5; return (p.t -= dt / p.l) > 0; });
    x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(c.bg, 0, 0); x.setTransform(Z, 0, 0, Z, 0, 0);
    [[92, -4], [268, -4]].forEach(([a, b]) => c.flags && x.drawImage(c.flags, a - 95, b, 190, 190 * c.flags.height / c.flags.width));
    c.A.map(a => ({ y: a.y, fn: () => draw(a, x) })).concat(c.D.filter(o => o.on)).sort((a, b) => a.y - b.y).forEach(o => o.fn(x, c.t));
    c.P.forEach(p => { if (p.k) { const e = p.e; icon(x, p.k, p.x0 + (p.x1 - p.x0) * e, p.y0 + (p.y1 - p.y0) * e - Math.sin(e * 3.14) * 50, 30, e * 5); return; } x.globalAlpha = clamp(p.t * 1.6, 0, p.a || 1); x.fillStyle = p.c; if (p.sq != null) { x.save(); x.translate(p.x, p.y); x.rotate(p.sq); x.fillRect(-p.r, -p.r * .6, p.r * 2, p.r * 1.2); x.restore(); } else { x.beginPath(); x.arc(p.x, p.y, p.r * (1.6 - p.t * .6), 0, 7); x.fill(); } x.globalAlpha = 1; });
    c.E.forEach(o => o.on && o.fn(x, c.t));
  }
  /* 分數牌：會跳著加上去 */
  const board = (L, a, b, w = 74) => { const o = { n: 0, to: 0, plus: '', t: 0, win: 0 }; L.top((x, t) => { if (o.hide) return; o.n += (o.to - o.n) * .16; if (Math.abs(o.to - o.n) < .5) o.n = o.to; box(x, a - w / 2, b - 24, w, 40, 9, o.win ? '#ffe07a' : '#fff6dc'); text(x, Math.round(o.n), a, b + 6, 26, '#4a2f1d', 0); if (o.plus && t - o.t < .8) text(x, o.plus, a + w / 2 - 4, b - 28 - (t - o.t) * 14, 20, '#ffe07a'); }); return o; };

  /* ---------- 每週料理比賽 ---------- */
  const GOOD = ['味道好紮實，會一口接一口。', '一入口，就知道今天的主角是誰。', '好新鮮！這個味道，最近都沒吃到。', '啊……這正是我喜歡的味道。'], WEAK = ['火候可以再練一練。', '食材有點多，主角躲起來了。', '這道，最近好像才吃過呢。', '跟我平常的口味，不太一樣。'], FULL = [40, 25, 20, 15];
  const taste = s => { const r = s.map((n, i) => n / FULL[i]), b = r.indexOf(Math.max(...r)), w = r.indexOf(Math.min(...r)); return r[w] < .55 ? WEAK[w] : GOOD[b]; };
  const cook = (o, done) => play(`料理比賽　${ITEMS[o.item].name}`, async L => {
    const P = [80, 280], Y = 262, me = L.actor('me', -40, Y - 16), fo = L.actor(o.v, W + 40, Y - 16), jd = L.actor(o.j, 180, 158), D = [{ a: me, k: o.k, s: o.me }, { a: fo, k: o.fk, s: o.foe }]; L.crowd([o.v]);
    D.forEach((d, i) => { d.x = P[i]; d.sk = 0; d.at = atOf(d.k); d.need = Object.keys(RECIPES.find(r => r.id === d.k).need); d.pot = 1; L.add(Y, (x, t) => { table(x, d.x, Y - 10, 96, i ? '#e2a9b8' : '#9fc4e0'); if (d.pot) pot(x, d.x, Y - 7, d.at, d.sk ? Math.sin(t * 38) * 1.6 : 0); else { icon(x, d.k, d.x, Y - 26 - Math.abs(Math.sin(t * 2.4)) * 3, 48); } }); });
    L.cap(`${called('{n}')}，對上${o.name}！`); SFX.bell(); await Promise.all([L.go(me, P[0], Y - 16), L.go(fo, P[1], Y - 16)]); L.emo(me, '！', .8); L.emo(fo, '！', .8); await L.wait(.7);
    L.cap('開始料理！'); SFX.bell(); L.cheer(); await L.wait(.4);
    const busy = async (d, i) => { for (const k of d.need) { L.jump(d.a, 90); SFX.chop(); await L.toss(k, d.x + (i ? 44 : -44), Y - 40, d.x, Y - 32, .42); L.puff(d.x, Y - 30, 4, '#ffffff', { a: .4, r: 4 }); await L.wait(.12 + i * .05); } };
    await Promise.all(D.map(busy)); D.forEach(d => { d.sk = 1; }); SFX.loop('sizzle', .6); L.cap(['咕嘟咕嘟，好香的味道飄出來了……', '廣場上的人，都往前站了一步。', '兩邊都不說話，只剩下鍋子的聲音。'][Math.floor(Math.random() * 3)]);
    for (let i = 0; i < 7; i++) { D.forEach(d => { L.puff(d.x, Y - 34, 2, d.at === 'cold' ? '#c9ecff' : '#ffffff', { a: .4, r: 4 }); if (Math.random() < .5) L.jump(d.a, 60); }); await L.wait(.3); }
    SFX.loop('sizzle', 0); D.forEach(d => { d.sk = 0; d.pot = 0; L.puff(d.x, Y - 24, 12, '#fff6d0'); }); SFX.magic(); L.cheer(); L.cap(`${ITEMS[o.k].name}，對上${ITEMS[o.fk].name}！`); await L.wait(1.3);
    for (const [i, d] of [[1, D[1]], [0, D[0]]]) { await L.go(jd, d.x + (i ? -56 : 56), Y - 26, 150); L.look(jd, i ? 'r' : 'l'); SFX.eat(); L.puff(d.x, Y - 40, 4, '#ffe9b0'); await L.wait(.7); const t = taste(d.s), good = GOOD.includes(t); L.emo(jd, good ? '♥' : '…', 1.6); L.cap(`${o.jn}：「${t}」`); if (good) SFX.love(); await L.wait(1.7); }
    await L.go(jd, 180, 158, 150); L.cap('要公佈分數了……'); const B = [board(L, P[0], 124), board(L, P[1], 124)]; await L.wait(.7);
    for (let i = 0; i < 4; i++) { L.cap(['味道', '主題', '新鮮感', '評審口味'][i]); B.forEach((b, q) => { b.to += D[q].s[i]; b.plus = '+' + D[q].s[i]; b.t = L.c.t; }); SFX.note(); await L.wait(i === 2 ? 1.2 : .9); }
    const w = o.win ? 0 : 1; B[w].win = 1; await L.wait(.3); L.cap(o.win ? `獲勝的是，${called('{n}')}！` : `獲勝的是，${o.name}！`); o.win ? SFX.win() : SFX.ok(); L.paper(); L.emo(D[w].a, '♥', 2.4); L.emo(D[1 - w].a, o.win ? '！' : '…', 1.4); for (let i = 0; i < 4; i++) { L.jump(D[w].a, 170); L.cheer(); await L.wait(.6); }
  }, done);

  /* ---------- 節日評比：四個人排一排，主持人一個一個看過去 ---------- */
  const SEE = { flower: ['湊近聞了聞', '輕輕碰了一下花瓣'], dish: ['嚐了一口', '又偷偷多吃了一口'], crop: ['拿起來掂了掂', '敲一敲，聽了聽聲音'] };
  const pick = (o, done) => play(o.title, async L => {
    const X = [48, 136, 224, 312], Y = 282, l = o.rows.slice().sort(() => Math.random() - .5), h = L.actor(o.host, -40, Y - 78); L.crowd(l.map(q => q.v).concat(o.host));
    l.forEach((q, i) => { q.x = X[i]; q.a = L.actor(q.v, X[i], Y - 176); q.it = q.items || [pickOne(o.pool)]; L.add(Y + 2, (x, t) => { table(x, q.x, Y - 6, 78, ['#9fc4e0', '#e2a9b8', '#b9d59a', '#ecd08a'][i]); q.it.forEach((k, j) => icon(x, k, q.x + (j - (q.it.length - 1) / 2) * 20, Y - 20, q.it.length > 1 ? 32 : 40, (j - (q.it.length - 1) / 2) * .22)); }); });
    L.cap(`${o.name}，開始！`); SFX.bell(); await Promise.all(l.map((q, i) => L.wait(i * .12).then(() => L.go(q.a, q.x, Y - 10, 160)))); L.cheer(); await L.wait(.3);
    for (const q of l) { await L.go(h, q.x - (q.x > 60 ? 34 : -34), Y + 34, 210); L.look(h, 'u'); L.cap(`${o.hn}看著${q.v === 'me' ? '你' : q.n}的作品，${pickOne(SEE[o.kind])}。`); o.kind === 'dish' ? SFX.eat() : SFX.rustle(); await L.wait(.6); L.emo(h, q.s >= 76 ? '♥' : q.s >= 62 ? '！' : '…', .9); L.jump(q.a, 80); await L.wait(.75); }
    await L.go(h, 180, Y + 40, 210); L.cap('成績出來了！從第四名開始……'); await L.wait(.9); const R = l.slice().sort((a, b) => a.s - b.s || (a.v === 'me' ? 1 : -1)), top = R[3];
    for (let i = 0; i < 3; i++) { const q = R[i], b = board(L, q.x, 150, 62); b.to = q.s; SFX.note(); L.cap(`第${'四三二'[i]}名，${q.v === 'me' ? called('{n}') : q.n}，${q.s} 分！`); L.jump(q.a, 90); await L.wait(i === 2 ? 1.2 : .95); }
    L.cap('那麼，第一名是……'); for (let i = 0; i < 5; i++) { SFX.step(); await L.wait(.18); } const b = board(L, top.x, 150, 62); b.to = top.s; b.win = 1; L.cap(`${top.v === 'me' ? called('{n}') : top.n}！${top.s} 分！`); SFX.win(); L.paper(); L.emo(top.a, '♥', 2.4); L.puff(top.x, Y - 30, 10, '#ffe07a'); for (let i = 0; i < 4; i++) { L.jump(top.a, 170); L.cheer(); await L.wait(.6); }
  }, done);

  /* ---------- 小遊戲結束：頒獎 ---------- */
  const award = (o, done) => play(o.title, async L => {
    const Y = 300, bh = [0, 18, 30, 44][o.r], me = L.actor('me', -40, Y), h = L.actor(o.host, 280, Y - 4); L.look(h, 'l'); L.crowd([o.host]); const col = ['', '#d99a62', '#dfe6ec', '#ffd25a'][o.r]; let my = -40;
    if (o.r) L.add(Y - 6, x => { box(x, 128, Y - bh, 104, bh + 14, 6, '#e8d3a2'); text(x, '321'[o.r - 1], 180, Y - bh / 2 + 14, Math.min(30, 14 + bh * .5), '#8a5a34', 0); });
    L.cap(`成績是，${o.line}！`); await L.go(me, o.r ? 112 : 170, Y, 150); await L.wait(.2);
    if (!o.r) { L.look(h, 'l'); L.cap(`${o.hn}用力拍手：「很努力了！」`); SFX.ok(); L.emo(h, '♥', 1.4); L.cheer(); await L.wait(1.6); return; }
    L.add(Y + 1, x => { if (my <= -40) return; my = Math.min(my + 5, Y - bh - 32 - me.jy); x.strokeStyle = '#d8503f'; x.lineWidth = 4; x.beginPath(); x.moveTo(170, my - 16); x.lineTo(180, my); x.lineTo(190, my - 16); x.stroke(); x.beginPath(); x.arc(180, my + 7, 10, 0, 7); x.fillStyle = col; x.fill(); x.strokeStyle = '#4a2f1d'; x.lineWidth = 2.5; x.stroke(); });
    SFX.swing(); L.jump(me, 230); me.base = bh; await L.go(me, 180, Y, 190);
    await L.wait(.3); my = 60; SFX.magic(); await L.wait(.9); L.cap(`${o.hn}把${o.rank}掛在你的脖子上。`); SFX.win(); L.emo(h, '♥', 2); L.paper(); for (let i = 0; i < 3; i++) { L.cheer(); L.jump(h, 90); await L.wait(.65); }
  }, done);
  return { cook, pick, award, step, skip: finish, acts(a) { a.stgskip = () => { SFX.step(); finish(); }; }, get on() { return !!C; }, set fast(v) { fast = v; }, get fast() { return fast; } };
})();
