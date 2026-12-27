/* 餐廳：各種料理在哪裡做、客人的表情和評價、今晚目標、里程碑。營業流程在 world.js
   S.rvs 評價簿（最新的在前面）、S.gl 今晚目標 { d 哪一天, l 目標代號 }、S.sold 賣過的料理份數、S.ms 里程碑做到第幾階 */
"use strict";
const COOK_AT = { dish_bakedpotato: 'oven', dish_toast: 'oven', dish_pie: 'oven', dish_applepie: 'oven', dish_salad: 'cold', dish_jelly: 'cold', dish_orange: 'cold', dish_strawmilk: 'cold',
  dish_strawcake: 'oven', dish_cookie: 'oven', dish_pizza: 'oven', dish_peachtart: 'oven', dish_pumpkinpie: 'oven', dish_cornbread: 'oven', dish_honeycake: 'oven', dish_custard: 'cold', dish_icecream: 'cold', dish_cheesecake: 'cold',
  dish_gratin: 'oven', dish_cherrypie: 'oven', dish_orangecake: 'oven', dish_sandwich: 'cold', dish_smoothie: 'cold', dish_fruittea: 'cold', dish_icebowl: 'cold', dish_eggtart: 'oven', dish_rootveg: 'oven', dish_pannacotta: 'cold', dish_kelprice: 'cold' }, atOf = k => COOK_AT[k] || 'fire';
const SPOTS = { fire: { n: '爐灶', go: '下廚', busy: '爐灶都在忙，等一下', ok: '起鍋', t: 4.6 }, oven: { n: '烤箱', go: '烘烤', busy: '烤箱正在用，等一下', ok: '出爐', t: 5.6 }, cold: { n: '甜點櫃', go: '擺盤', busy: '甜點櫃正在用，等一下', ok: '完成', t: 3.4 } };
/* 表情：0 開心 1 普通 2 不耐煩 3 生氣 */
[['#ffd95e', 0], ['#ffe9a8', 1], ['#f6b45a', 2], ['#ef7256', 3]].forEach(([col, i]) => def('fc_' + i, 64, 64, .6, c => {
  sh(c, el(32, 32, 26), col, { lw: 5 }); const eye = (x, y) => { c.fillStyle = INK; c.beginPath(); c.arc(x, y, 3.6, 0, 7); c.fill(); };
  if (i === 0) { ln(c, [[17, 29], [22, 23]], INK, 4); ln(c, [[22, 23], [27, 29]], INK, 4); ln(c, [[37, 29], [42, 23]], INK, 4); ln(c, [[42, 23], [47, 29]], INK, 4); sh(c, p => { p.moveTo(19, 36); p.quadraticCurveTo(32, 58, 45, 36); p.closePath(); }, '#c0483a', { lw: 4 }); } else { eye(23, 29); eye(41, 29); }
  if (i === 1) ln(c, [[23, 43], [41, 43]], INK, 4); if (i === 2) { ln(c, [[22, 45], [29, 41]], INK, 4); ln(c, [[29, 41], [35, 45]], INK, 4); ln(c, [[35, 45], [42, 41]], INK, 4); }
  if (i === 3) { ln(c, [[15, 19], [27, 24]], INK, 5); ln(c, [[49, 19], [37, 24]], INK, 5); ln(c, [[22, 47], [32, 41]], INK, 4); ln(c, [[32, 41], [42, 47]], INK, 4); }
}));
const RV = {
  best: ['火候剛剛好！', '這是今年吃過最好吃的！', '還沒吃完，就想再點一份。', '主廚，請收我當徒弟！', '好吃到忘記說話了。'], fast: ['上菜好快，肚子謝謝你。', '一坐下就有人招呼，真好。', '動作俐落，下次趕時間也來。'],
  good: ['吃得很飽，心情也很好。', '味道很溫柔。', '像家裡的味道。', '下次帶朋友一起來。', '盤子都舔乾淨了，不好意思。'], ok: ['好吃，就是等得有點久。', '味道不錯，再快一點就更好了。', '人好多，可是值得等。'], slow: ['肚子叫了三次，菜才來。', '等到水都喝了四杯……不過好吃。', '差一點就要去啃桌子了。'],
  gone: ['等太久了，我去吃波波的乾糧。', '我都等到睡著了……', '下次請早一點理我。', '肚子餓的人，是不能等的！'], deco: ['店裡好漂亮，捨不得走。', '坐在這裡，心情就變好了。', '這個佈置，我想搬回家。'], vip: ['我走遍各地，這家店值得繞路。', '會寫進我的美食筆記裡。', '名不虛傳。'],
  oven: ['剛出爐的，外皮還會脆脆地響！', '整間店都是烤東西的香味。'], cold: ['冰冰涼涼的，好舒服。', '擺盤好可愛，差點捨不得吃。'], fire: ['熱呼呼的，從胃裡暖起來。', '鍋氣好香！'],
  fav: ['你記得我愛吃這個！', '就是這個味道，我等一整天了。', '每次吃到它，就覺得今天是好日子。'], g_1: ['補給完成！可以再走十里路！', '地圖上，這裡要多畫一顆星星！'], g_2: ['……好吃。明天，還會來。', '我有吃完，一點都沒有剩。'], g_3: ['這一口，我想寫進小說裡。', '吃完這頓，就有力氣改稿了。'], g_4: ['普通。……再來一份。', '哼，火候倒是很準時。'], g_5: ['真好吃。謝謝你呀，孩子。', '這個味道，我好像認識呢。'],
  leon: ['……可以外帶一份給小夜嗎？', '比我煎的好。……好很多。'], liv: ['好好吃喔！花也想吃！', '下次可以放一朵花在旁邊嗎？'], vera: ['……還可以。明天我再來確認一次。', '味道跟預言裡的一樣好。'], ceres: ['營養很均衡，我可以給滿分。', '今天，終於有好好吃晚餐。'], dune: ['好吃。……再一碗。', '嗯。……鍋子，也用得很好。'], xilo: ['有味道耶！我煮的都沒有。', '為了這一餐，下山很值得。'], ewan: ['盤子和桌邊平行。非常好。', '味道剛好，溫度也剛好。'], popo: ['這個拿去賣，一定大賺！', '可以算我批發價嗎？'],
};
/* 今晚目標：每天抽三個。if 今天能不能抽到、n 要多少、v 目前多少 */
const lvN = (a, b) => a + Math.min(9, starOf()) * b, soldN = (v, at) => Object.keys(v.sold).filter(k => atOf(k) === at).reduce((a, k) => a + v.sold[k], 0);
const GOALS = {
  ok: { s: '送出料理', t: n => `送出 ${n} 份料理`, n: () => lvN(4, 1), v: v => v.ok }, perf: { s: '完美料理', t: n => `端出 ${n} 份完美料理`, n: () => 2 + Math.ceil(starOf() / 3), v: v => v.pf }, miss: { s: '沒有客人離開', t: () => '至少送出 5 份，而且沒有客人等不及離開', n: () => 5, v: v => v.miss ? 0 : v.ok, end: 1 },
  kind: { s: '不同料理', t: n => `賣出 ${n} 種不同的料理`, n: () => starOf() > 4 ? 4 : 3, v: v => Object.keys(v.sold).length, if: L => L.length >= 3 }, money: { s: '營業額', t: n => `營業額達到 ${n} 元`, n: () => lvN(200, 70), v: v => v.money + v.tip }, five: { s: '五星評價', t: n => `得到 ${n} 個五星評價`, n: () => 2 + Math.floor(starOf() / 3), v: v => v.rv.filter(r => r.s === 5).length },
  oven: { s: '烤箱料理', t: n => `賣出 ${n} 份烤箱料理`, n: () => 2, v: v => soldN(v, 'oven'), if: L => L.some(k => atOf(k) === 'oven') }, cold: { s: '冰涼料理', t: n => `賣出 ${n} 份冰涼料理`, n: () => 2, v: v => soldN(v, 'cold'), if: L => L.some(k => atOf(k) === 'cold') }, tip: { s: '小費', t: n => `收到 ${n} 元小費`, n: () => lvN(30, 14), v: v => v.tip },
};
/* 里程碑：做到就會在打烊時收到獎勵 */
const MILE = {
  serve: { n: '服務客人', u: '位', v: () => S.stat.serve || 0, l: [[30, { coin: 150 }], [100, { coin: 400, it_bless: 1 }], [300, { coin: 1000, it_bless: 2 }], [600, { coin: 2000, it_bless: 3 }], [1200, { coin: 4500, it_bless: 5 }]] }, perf: { n: '完美料理', u: '份', v: () => S.stat.perf || 0, l: [[15, { coin: 150 }], [60, { coin: 500, it_bless: 1 }], [200, { coin: 1500, it_bless: 2 }], [500, { coin: 3500, it_bless: 4 }]] },
  five: { n: '五星評價', u: '個', v: () => S.stat.five || 0, l: [[10, { coin: 150 }], [50, { coin: 500, it_bless: 1 }], [150, { coin: 1500, it_bless: 2 }], [400, { coin: 3500, it_bless: 4 }]] }, kind: { n: '賣過的料理', u: '種', v: () => Object.keys(S.sold || {}).length, l: [[5, { coin: 150 }], [10, { coin: 400, it_bless: 1 }], [16, { coin: 1000, it_bless: 2 }], [22, { coin: 3000, it_bless: 4 }]] },
  goal: { n: '完成今晚目標', u: '個', v: () => S.stat.goal || 0, l: [[5, { coin: 150 }], [20, { coin: 600, it_bless: 1 }], [60, { coin: 1750, it_bless: 2 }], [150, { coin: 4000, it_bless: 4 }]] }, best: { n: '一晚營業額', u: '元', v: () => S.best || 0, l: [[400, { coin: 100 }], [1200, { coin: 300, it_bless: 1 }], [2500, { coin: 750, it_bless: 2 }], [5000, { coin: 2000, it_bless: 3 }]] },
};
const RESTO = {
  goalCoin: () => 40 + starOf() * 20,
  goals(W) { if (S.gl && S.gl.d === S.day) return S.gl.l; const L = W.avail(), ks = Object.keys(GOALS).filter(k => !GOALS[k].if || GOALS[k].if(L)), l = []; while (l.length < 3) l.push(ks.splice(rint(0, ks.length - 1), 1)[0]); const g = l.map(k => [k, GOALS[k].n()]); if (!W.sv && !L.length) return null; S.gl = { d: S.day, l: g }; return g; },
  /* 營業中左上角的進度 */
  live: sv => sv.gls.map(o => { const G = GOALS[o.k], bad = G.end && sv.miss, v = Math.min(o.n, G.v(sv)); return `<p class="${o.ok ? 'ok' : bad ? 'no' : ''}"><i>${o.ok ? '✓' : bad ? '✗' : '☆'}</i>${G.s}<b>${o.ok ? '完成' : bad ? '失敗' : `${v} / ${o.n}`}</b></p>`; }).join(''),
  /* 評價：依照等了多久、有沒有完美、是不是貴客，給 1～5 顆星 */
  review(sv, g, gone) {
    const f = gone ? 0 : g.sat.reduce((a, b) => a + b, 0) / g.sat.length, V = g.q && !gone ? VIP.review(g) : null, s = V ? V.s : gone ? 1 : clamp(Math.round(1.1 + f * 3.4 + (g.perf ? .7 : 0) + Math.min(.4, charm() / 100)), 2, 5), P = []; if (gone) P.push('gone'); else { if (g.vip) P.push('vip', 'vip'); if ((VIL[g.v] || GUEST.known(g.v)) && s > 2) P.push(g.v, g.v); if (GUEST.known(g.v) && s > 2 && g.want === GUESTS[g.v].like) P.push('fav', 'fav', 'fav'); if (g.perf) P.push('best'); if (s >= 5) P.push('fast', 'best'); if (s >= 4) P.push('good', atOf(g.want)); if (s >= 4 && charm() >= 20) P.push('deco'); if (s === 3) P.push('ok'); if (s === 2) P.push('slow'); }
    const L = RV[pickOne(P)].filter(t => !sv.rv.slice(-6).some(r => r.t === t)), t = V ? V.t : pickOne(L.length ? L : RV[gone ? 'gone' : s >= 4 ? 'good' : s === 3 ? 'ok' : 'slow']), r = { v: g.v, k: gone && !g.want ? '' : g.want || '', s, t, d: S.day }; sv.rv.push(r); (S.rvs = S.rvs || []).unshift(r); S.rvs.length = Math.min(30, S.rvs.length); if (s === 5) count('five'); return r;
  },
  check(sv, end) { sv.gls.forEach(o => { const G = GOALS[o.k]; if (o.ok || (G.end && !end) || G.v(sv) < o.n) return; o.ok = 1; const c = RESTO.goalCoin(); S.coin += c; sv.gc += c; count('goal'); if (!end) { SFX.win(); UI.toast(`完成目標：${G.t(o.n)}，得到 ${c} 元`, 1); UI.hud(); } }); if (S.gl) S.gl.ok = sv.gls.map(o => !!o.ok); if (sv.gls.length === 3 && sv.gls.every(o => o.ok) && !sv.ga) { sv.ga = 1; give('it_bless', 1); sv.rep += 3; } },
  miles() { const out = []; S.ms = S.ms || {}; for (const k in MILE) { const M = MILE[k]; while (M.l[S.ms[k] || 0] && M.v() >= M.l[S.ms[k] || 0][0]) { const [n, g] = M.l[S.ms[k] || 0]; S.ms[k] = (S.ms[k] || 0) + 1; for (const i in g) give(i, g[i]); out.push(`${M.n} ${n} ${M.u}，收到${giftText(g)}`); } } return out; },
  avg: () => { const l = S.rvs || []; return l.length ? (l.reduce((a, r) => a + r.s, 0) / l.length).toFixed(1) : ''; }, who: v => VIPS[v] ? VIPS[v].name : VIL[v] ? VIL[v].name : GUEST.name(v), face: v => VIL[v] ? 'face_' + v : v,
};
/* 對話框的顏色：底、外框、裡面的虛線。0 開心 1 普通 2 不耐煩 3 生氣 4 打招呼 */
const SAYC = [['#fffaf0', '#b9794a', '#f6d9b4'], ['#fffdf6', '#a08a72', '#e8dccb'], ['#fff3dc', '#c98a3a', '#f3d3a0'], ['#ffe9e4', '#c9604f', '#f5bfb4'], ['#fff1f4', '#d0708a', '#fac8d4']];
RESTO.world = {
  /* 爐灶、烤箱、甜點櫃提示要放在哪裡：在畫面外就貼著邊緣，彼此不重疊 */
  stAt(i) {
    const v = this.cameras.main.worldView, z = this.cameras.main.zoom / GAME.dpr, h = v.height * z, S0 = this.M.stove, P = S0.map(s => ({ x: clamp(s.bx, v.x + 64, v.right - 64), y: clamp(s.by, v.y + Math.min(182, h * .3) / z, v.bottom - Math.min(190, h * .42) / z) })), hit = (a, b) => Math.abs(a.y - b.y) < 112, N = P.length;
    for (let a = 1; a < N; a++) for (let b = 0; b < a; b++) if (hit(P[a], P[b])) P[a].x = Math.max(P[a].x, P[b].x + 124); for (let a = N - 1; a >= 0; a--) { P[a].x = Math.min(P[a].x, v.right - 64); for (let b = a + 1; b < N; b++) if (hit(P[a], P[b])) P[a].x = Math.min(P[a].x, P[b].x - 124); }
    const s = S0[i], q = P[i]; q.ar = Math.hypot(q.x - s.bx, q.y - s.by) < 90 ? '' : Math.abs(q.y - s.by) > Math.abs(q.x - s.bx) ? (q.y > s.by ? '↑' : '↓') : q.x > s.bx ? '←' : '→'; return q;
  },
  /* 客人的表情，等得越久越難看 */
  mood(o, f, x, y) { const i = f > .5 ? -1 : f > .25 ? 2 : 3; if (i < 0) { if (o.fc) o.fc.setVisible(false); return; } if (!o.fc) o.fc = this.add.image(0, 0, 'fc_' + i).setDepth(80004); if (o.fk !== i) { o.fk = i; o.fc.setTexture(this.tex('fc_' + i)); } o.fc.setVisible(true).setPosition(x + 30, y - 32 + (i === 3 ? Math.sin(this.sv.ck * 18) * 3 : 0)).setScale(38 / o.fc.width); },
  /* 頭上的對話框：圓角小泡泡，左上角貼表情，底下的小尾巴指著說話的人。整顆畫成一張圖，字才不會糊或跑位 */
  remark(o, r) {
    this.faceOff(o); const i = r.hi ? 4 : r.s >= 4 ? 0 : r.s === 3 ? 1 : r.s === 2 ? 2 : 3, C = SAYC[i], k = 'say_' + (this.sayN = (this.sayN || 0) + 1), z = 2, F = `700 ${24 * z}px ${FONT}`, cv = canvas(10, 10), x = cv.getContext('2d'); x.font = F;
    const ch = [...r.t], rows = Math.ceil(ch.length / 11), per = Math.ceil(ch.length / rows), L = []; let s = ''; ch.forEach((c, j) => { if ([...s].length >= per && !/[，。！？、…」）]/.test(c)) { L.push(s); s = ''; } s += c; }); if (s) L.push(s);
    const tw = Math.max(...L.map(l => x.measureText(l).width)) / z, w = Math.max(84, tw + 44), h = L.length * 32 + 24, W = w + 24, H = h + 24; cv.width = W * z; cv.height = H * z;
    const draw = () => {
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.setTransform(z, 0, 0, z, 0, 0); const R = (X, Y, a, b, q) => { x.beginPath(); x.moveTo(X + q, Y); x.arcTo(X + a, Y, X + a, Y + b, q); x.arcTo(X + a, Y + b, X, Y + b, q); x.arcTo(X, Y + b, X, Y, q); x.arcTo(X, Y, X + a, Y, q); x.closePath(); };
      R(12, 16, w, h, 22); x.fillStyle = C[1]; x.fill(); R(12, 12, w, h, 22); x.fillStyle = C[0]; x.fill(); x.lineWidth = 3.5; x.strokeStyle = C[1]; x.stroke(); R(17, 17, w - 10, h - 10, 17); x.setLineDash([3, 6]); x.lineCap = 'round'; x.lineWidth = 2; x.strokeStyle = C[2]; x.stroke(); x.setLineDash([]);
      x.setTransform(1, 0, 0, 1, 0, 0); x.font = F; x.fillStyle = '#4a3222'; x.textAlign = 'center'; x.textBaseline = 'middle'; L.forEach((l, j) => x.fillText(l, (12 + w / 2) * z, (12 + 12 + 32 * j + 17) * z)); x.setTransform(z, 0, 0, z, 0, 0);
      if (i === 4) { x.save(); x.translate(16, 16); x.rotate(-.25); x.beginPath(); x.moveTo(0, 11); x.bezierCurveTo(-20, -2, -11, -17, 0, -6); x.bezierCurveTo(11, -17, 20, -2, 0, 11); x.closePath(); x.fillStyle = '#f0788c'; x.fill(); x.lineWidth = 3; x.strokeStyle = C[1]; x.stroke(); x.restore(); } else x.drawImage(ART['fc_' + i], 0, 0, 34, 34);
    }; draw(); const T0 = this.textures.addCanvas(k, cv);
    if (document.fonts) document.fonts.load('700 24px "LXGW WenKai TC"', r.t).then(() => { if (o.tx && o.tx.k === k && o.tx.active) { draw(); T0.refresh(); } }).catch(() => 0);
    const tk = 'sayt_' + i; if (!this.textures.exists(tk)) { const c = canvas(48, 40), y = c.getContext('2d'); y.scale(2, 2); y.beginPath(); y.moveTo(3, 0); y.quadraticCurveTo(7, 12, 6, 17); y.quadraticCurveTo(16, 12, 20, 0); y.fillStyle = C[0]; y.fill(); y.lineWidth = 3.5; y.lineCap = y.lineJoin = 'round'; y.strokeStyle = C[1]; y.stroke(); y.fillRect(4, 0, 15, 4); this.textures.addCanvas(tk, c); }
    o.tl = this.add.image(0, 0, tk).setOrigin(.4, 0).setScale(.5).setDepth(79991).setVisible(false); o.tx = this.add.image(0, 0, k).setOrigin(.5, 1).setScale(.3).setDepth(79990).setVisible(false); Object.assign(o.tx, { k, text: r.t, bw: W, bh: H }); this.tweens.add({ targets: o.tx, scale: .5, duration: 200, ease: 'Back.easeOut' }); o.st5 = r.hi ? 3 : 4;
  },
  /* 跟著人走；人在畫面外就不顯示，兩顆會疊到的時候往上讓 */
  remarkUp(o, dt) {
    if (!o.tx) return; o.st5 -= dt; if (o.st5 <= 0) return this.faceOff(o); const v = this.cameras.main.worldView, B = this.sv.says, w = o.tx.bw / 2, h = o.tx.bh, top = v.y + v.height * .15, y0 = o.y - 116; let y = y0; const x = clamp(o.x, v.x + w + 4, v.right - w - 4), a = Math.min(1, o.st5 * 3);
    for (let n = 0; n < 7; n++) { const q = B.find(q => Math.abs(q.x - x) < q.w + w - 8 && y > q.y - q.h && y - h < q.y); if (!q) break; y = q.y - q.h - 2; }
    const ok = o.x > v.x - 10 && o.x < v.right + 10 && o.y > v.y && o.y - 60 < v.bottom && y - h > top; o.tx.setVisible(ok).setPosition(x, y).setAlpha(a); o.tl.setVisible(ok && y === y0).setPosition(clamp(o.x, x - w + 44, x + w - 44), y - 13).setAlpha(a); if (ok) B.push({ x, y, w, h });
  },
  faceOff(o) { ['fc', 'tx', 'tl'].forEach(k => { const q = o[k]; if (q) { o[k] = null; q.destroy(); if (q.k) this.textures.remove(q.k); } }); },
};
