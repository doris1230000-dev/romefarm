/* 餐廳：各種料理在哪裡做、客人的表情和評價、今晚目標、里程碑。營業流程在 world.js
   S.rvs 評價簿（最新的在前面）、S.gl 今晚目標 { d 哪一天, l 目標代號 }、S.sold 賣過的料理份數、S.ms 里程碑做到第幾階 */
"use strict";
const COOK_AT = { dish_bakedpotato: 'oven', dish_toast: 'oven', dish_pie: 'oven', dish_applepie: 'oven', dish_salad: 'cold', dish_jelly: 'cold', dish_orange: 'cold', dish_strawmilk: 'cold',
  dish_strawcake: 'oven', dish_cookie: 'oven', dish_pizza: 'oven', dish_peachtart: 'oven', dish_pumpkinpie: 'oven', dish_cornbread: 'oven', dish_honeycake: 'oven', dish_custard: 'cold', dish_icecream: 'cold', dish_cheesecake: 'cold' }, atOf = k => COOK_AT[k] || 'fire';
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
  ok: { t: n => `送出 ${n} 份料理`, n: () => lvN(4, 1), v: v => v.ok }, perf: { t: n => `端出 ${n} 份完美料理`, n: () => 2 + Math.ceil(starOf() / 3), v: v => v.pf }, miss: { t: () => '至少送出 5 份，而且沒有客人等不及離開', n: () => 5, v: v => v.miss ? 0 : v.ok, end: 1 },
  kind: { t: n => `賣出 ${n} 種不同的料理`, n: () => starOf() > 4 ? 4 : 3, v: v => Object.keys(v.sold).length, if: L => L.length >= 3 }, money: { t: n => `營業額達到 ${n} 元`, n: () => lvN(250, 110), v: v => v.money + v.tip }, five: { t: n => `得到 ${n} 個五星評價`, n: () => 2 + Math.floor(starOf() / 3), v: v => v.rv.filter(r => r.s === 5).length },
  oven: { t: n => `賣出 ${n} 份烤箱料理`, n: () => 2, v: v => soldN(v, 'oven'), if: L => L.some(k => atOf(k) === 'oven') }, cold: { t: n => `賣出 ${n} 份冰涼料理`, n: () => 2, v: v => soldN(v, 'cold'), if: L => L.some(k => atOf(k) === 'cold') }, tip: { t: n => `收到 ${n} 元小費`, n: () => lvN(60, 30), v: v => v.tip },
};
/* 里程碑：做到就會在打烊時收到獎勵 */
const MILE = {
  serve: { n: '服務客人', u: '位', v: () => S.stat.serve || 0, l: [[30, { coin: 300 }], [100, { coin: 800, it_bless: 1 }], [300, { coin: 2000, it_bless: 2 }], [600, { coin: 4000, it_bless: 3 }], [1200, { coin: 9000, it_bless: 5 }]] }, perf: { n: '完美料理', u: '份', v: () => S.stat.perf || 0, l: [[15, { coin: 300 }], [60, { coin: 1000, it_bless: 1 }], [200, { coin: 3000, it_bless: 2 }], [500, { coin: 7000, it_bless: 4 }]] },
  five: { n: '五星評價', u: '個', v: () => S.stat.five || 0, l: [[10, { coin: 300 }], [50, { coin: 1000, it_bless: 1 }], [150, { coin: 3000, it_bless: 2 }], [400, { coin: 7000, it_bless: 4 }]] }, kind: { n: '賣過的料理', u: '種', v: () => Object.keys(S.sold || {}).length, l: [[5, { coin: 300 }], [10, { coin: 800, it_bless: 1 }], [16, { coin: 2000, it_bless: 2 }], [22, { coin: 6000, it_bless: 4 }]] },
  goal: { n: '完成今晚目標', u: '個', v: () => S.stat.goal || 0, l: [[5, { coin: 300 }], [20, { coin: 1200, it_bless: 1 }], [60, { coin: 3500, it_bless: 2 }], [150, { coin: 8000, it_bless: 4 }]] }, best: { n: '一晚營業額', u: '元', v: () => S.best || 0, l: [[500, { coin: 200 }], [1500, { coin: 600, it_bless: 1 }], [3500, { coin: 1500, it_bless: 2 }], [7000, { coin: 4000, it_bless: 3 }]] },
};
const RESTO = {
  goalCoin: () => 60 + starOf() * 40,
  goals(W) { if (S.gl && S.gl.d === S.day) return S.gl.l; const L = W.avail(), ks = Object.keys(GOALS).filter(k => !GOALS[k].if || GOALS[k].if(L)), l = []; while (l.length < 3) l.push(ks.splice(rint(0, ks.length - 1), 1)[0]); const g = l.map(k => [k, GOALS[k].n()]); if (W.sv) S.gl = { d: S.day, l: g }; else if (S.min >= OPEN_AT && L.length) S.gl = { d: S.day, l: g }; else return null; return g; },
  /* 評價：依照等了多久、有沒有完美、是不是貴客，給 1～5 顆星 */
  review(sv, g, gone) {
    const f = gone ? 0 : g.sat.reduce((a, b) => a + b, 0) / g.sat.length, s = gone ? 1 : clamp(Math.round(1.1 + f * 3.4 + (g.perf ? .7 : 0) + Math.min(.4, charm() / 100)), 2, 5), P = []; if (gone) P.push('gone'); else { if (g.vip) P.push('vip', 'vip'); if ((VIL[g.v] || GUEST.known(g.v)) && s > 2) P.push(g.v, g.v); if (GUEST.known(g.v) && s > 2 && g.want === GUESTS[g.v].like) P.push('fav', 'fav', 'fav'); if (g.perf) P.push('best'); if (s >= 5) P.push('fast', 'best'); if (s >= 4) P.push('good', atOf(g.want)); if (s >= 4 && charm() >= 20) P.push('deco'); if (s === 3) P.push('ok'); if (s === 2) P.push('slow'); }
    const L = RV[pickOne(P)].filter(t => !sv.rv.slice(-6).some(r => r.t === t)), t = pickOne(L.length ? L : RV[gone ? 'gone' : s >= 4 ? 'good' : s === 3 ? 'ok' : 'slow']), r = { v: g.v, k: gone && !g.want ? '' : g.want || '', s, t, d: S.day }; sv.rv.push(r); (S.rvs = S.rvs || []).unshift(r); S.rvs.length = Math.min(30, S.rvs.length); if (s === 5) count('five'); return r;
  },
  check(sv, end) { sv.gls.forEach(o => { const G = GOALS[o.k]; if (o.ok || (G.end && !end) || G.v(sv) < o.n) return; o.ok = 1; const c = RESTO.goalCoin(); S.coin += c; sv.gc += c; count('goal'); if (!end) { SFX.win(); UI.toast(`完成目標：${G.t(o.n)}，得到 ${c} 元`, 1); UI.hud(); } }); if (sv.gls.length === 3 && sv.gls.every(o => o.ok) && !sv.ga) { sv.ga = 1; give('it_bless', 1); sv.rep += 3; } },
  miles() { const out = []; S.ms = S.ms || {}; for (const k in MILE) { const M = MILE[k]; while (M.l[S.ms[k] || 0] && M.v() >= M.l[S.ms[k] || 0][0]) { const [n, g] = M.l[S.ms[k] || 0]; S.ms[k] = (S.ms[k] || 0) + 1; for (const i in g) give(i, g[i]); out.push(`${M.n} ${n} ${M.u}，收到${giftText(g)}`); } } return out; },
  avg: () => { const l = S.rvs || []; return l.length ? (l.reduce((a, r) => a + r.s, 0) / l.length).toFixed(1) : ''; }, who: v => VIL[v] ? VIL[v].name : GUEST.name(v), face: v => VIL[v] ? 'face_' + v : v,
};
RESTO.world = {
  /* 爐灶、烤箱、甜點櫃提示要放在哪裡：在畫面外就貼著邊緣，彼此不重疊 */
  stAt(i) {
    const v = this.cameras.main.worldView, z = this.cameras.main.zoom / GAME.dpr, h = v.height * z, S0 = this.M.stove, P = S0.map(s => ({ x: clamp(s.bx, v.x + 64, v.right - 64), y: clamp(s.by, v.y + Math.min(150, h * .26) / z, v.bottom - Math.min(190, h * .42) / z) })), hit = (a, b) => Math.abs(a.y - b.y) < 112, N = P.length;
    for (let a = 1; a < N; a++) for (let b = 0; b < a; b++) if (hit(P[a], P[b])) P[a].x = Math.max(P[a].x, P[b].x + 124); for (let a = N - 1; a >= 0; a--) { P[a].x = Math.min(P[a].x, v.right - 64); for (let b = a + 1; b < N; b++) if (hit(P[a], P[b])) P[a].x = Math.min(P[a].x, P[b].x - 124); }
    const s = S0[i], q = P[i]; q.ar = Math.hypot(q.x - s.bx, q.y - s.by) < 90 ? '' : Math.abs(q.y - s.by) > Math.abs(q.x - s.bx) ? (q.y > s.by ? '↑' : '↓') : q.x > s.bx ? '←' : '→'; return q;
  },
  /* 客人的表情，等得越久越難看 */
  mood(o, f, x, y) { const i = f > .5 ? -1 : f > .25 ? 2 : 3; if (i < 0) { if (o.fc) o.fc.setVisible(false); return; } if (!o.fc) o.fc = this.add.image(0, 0, 'fc_' + i).setDepth(80004); if (o.fk !== i) { o.fk = i; o.fc.setTexture(this.tex('fc_' + i)); } o.fc.setVisible(true).setPosition(x + 30, y - 32 + (i === 3 ? Math.sin(this.sv.ck * 18) * 3 : 0)).setScale(38 / o.fc.width); },
  /* 離開時頭上的一句話 */
  remark(o, r) {
    if (o.fc) o.fc.destroy(); const i = r.s >= 4 ? 0 : r.s === 3 ? 1 : r.s === 2 ? 2 : 3; o.fc = this.add.image(0, 0, this.tex('fc_' + i)).setDepth(80006); o.fc.setScale(46 / o.fc.width); o.fk = 9; o.st5 = 4.5;
    o.tx = this.add.text(0, 0, r.t, { fontFamily: FONT, fontStyle: 'bold', fontSize: '24px', color: '#3b2718', backgroundColor: '#fff8e2', padding: { x: 18, y: 9 }, align: 'center', wordWrap: { width: 280, useAdvancedWrap: true } }).setOrigin(.5, 1).setDepth(80005).setResolution(2);
    if (document.fonts) document.fonts.load('700 24px "LXGW WenKai TC"', r.t).then(() => { if (o.tx && o.tx.active) o.tx.updateText(); }).catch(() => 0);
  },
  remarkUp(o, dt) { if (!o.tx) return; o.st5 -= dt; if (o.st5 <= 0) return this.faceOff(o); const v = this.cameras.main.worldView, w = o.tx.width / 2, x = clamp(o.x, v.x + w + 30, v.right - w - 12), y = Math.max(o.y - 128, v.y + v.height * .2 + o.tx.height); o.tx.setPosition(x, y); o.fc.setVisible(true).setPosition(x - w - 8, y - o.tx.height + 2); },
  faceOff(o) { ['fc', 'tx'].forEach(k => { if (o[k]) { o[k].destroy(); o[k] = null; } }); },
};
