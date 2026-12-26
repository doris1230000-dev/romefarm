/* 魔物競技場：微風草原北邊的空地。付錢和材料蓋起來，分三級；帶自己的魔物和鎮民的魔物比試。
   S.ar：{ lv 等級 0-3, b { lv 蓋到幾級, d 哪天完工 }, c { 盃賽: 拿過幾次冠軍 }, cd { 盃賽: 最近一次拿冠軍的日子 }, w 勝場, n 場數, pr { d 日子, n 今天領過幾次練習賽獎金 }, tk 還沒說的門票收入 }
   第一部終章（m7）隔天才開放；已經蓋好的存檔照常能用。
   魔物：p.ax 競技經驗。地圖用 tools/build_arena.py 產生。 */
"use strict";
const AR_LV = [null,
  { n: '草地擂台', cost: 3000, need: { it_wood: 30 }, d: '一對一。可以打練習賽、新人盃、銅盃' },
  { n: '小鎮競技場', cost: 12000, need: { it_wood: 60, it_ore: 30 }, d: '看台、報名攤位、三對三的銀盃和金盃，每天有一點門票收入', tk: 40 },
  { n: '風鈴大競技場', cost: 40000, need: { it_bless: 5 }, d: '評審台、更多觀眾、風鈴冠軍盃，還有一位傳說中的對手', tk: 80 }];
/* 盃賽：lv 要幾級場地、n 派幾隻、r 每一輪 [對手, 強度]、g 第一次的獎品、again 之後的獎金 */
const AR_CUP = {
  rook: { n: '新人盃', lv: 1, k: 1, r: [['dolly', 1], ['popo', 2], ['liv', 3]], g: { coin: 600, it_snack: 3 }, again: 200 },
  bronze: { n: '銅盃', lv: 1, k: 1, r: [['ceres', 4], ['liv', 5], ['leon', 6]], g: { coin: 1500, it_bless: 1 }, cup: 'cup1', again: 500, pre: 'rook' },
  silver: { n: '銀盃', lv: 2, k: 3, r: [['dolly', 6], ['ceres', 7], ['dune', 8]], g: { coin: 4000, it_bless: 2, it_snack: 3 }, cup: 'cup2', again: 1200, pre: 'bronze' },
  gold: { n: '金盃', lv: 2, k: 3, r: [['popo', 9], ['vera', 10], ['barton', 11]], g: { coin: 8000, it_bless: 3 }, cup: 'cup3', again: 2000, pre: 'silver' },
  champ: { n: '風鈴冠軍盃', lv: 3, k: 3, r: [['liv', 12], ['dune', 13], ['vera', 14], ['leon', 15]], g: { coin: 15000, it_bless: 5 }, again: 3000, pre: 'gold', x: '夥伴在野外的攻擊 +15%' },
  legend: { n: '傳說的對手', lv: 3, k: 3, r: [['g_4', 18]], g: { coin: 20000, it_bless: 5 }, again: 3000, pre: 'champ', x: '夥伴在野外的攻擊再 +10%' },
};
/* 對手的隊伍 [魔物, 名字]、[賽前, 對手贏, 對手輸] */
const AR_MAN = {
  liv: { t: [['bee', '蜜蜜'], ['shroom', '燈燈'], ['duck', '水芹']], s: ['蜜蜜是在花店門口撿到的！今天請多多指教！', '蜜蜜妳看，我們贏了耶！', '牠跟你好有默契喔。賽後可以讓我抱一下嗎？'] },
  leon: { t: [['wolf', '小號'], ['boar', '衝鋒'], ['snow', '哨兵']], s: ['小號，暖身五圈。……牠在跟你搖尾巴。算了，開始吧。', '贏了。回去加餐，不加練。', '好配合。是我只教牠往前衝，忘了教牠回頭看。'] },
  vera: { t: [['fox', '逗點'], ['shroom', '句點'], ['deer', '刪節號']], s: ['逗點昨天把我的筆記吃了一頁。……牠現在懂一點點魔法。', '我沒有算到會贏。這樣比較好玩。', '你們停下來互相看的時候，比我的咒語還快。'] },
  ceres: { t: [['duck', '泡泡'], ['slime', '點滴'], ['deer', '薄荷']], s: ['受傷的話，賽後兩邊我都會看喔。所以，放心比吧。', '泡泡，做得好。獎品是蘿蔔片。', '好漂亮的一場。來，大家都過來喝水。'] },
  dune: { t: [['beetle', '鉚釘'], ['lava', '爐火'], ['iron', '鐵砧']], s: ['……鉚釘。', '……嗯。鉚釘，好。', '……好。下次，再來。'] },
  popo: { t: [['hen', '清倉'], ['slime', '大特價'], ['ferret', '限量']], s: ['各位觀眾！今天的比賽由波波雜貨贊助！參賽的也是波波雜貨！', '贏了贏了！今天全店九九折！', '輸了也沒關係！大家都記住牠叫「清倉」了對吧！'] },
  barton: { t: [['cow', '花花'], ['boar', '老石'], ['iron', '門栓']], s: ['花花今天早上多吃了一捆草。牠知道要出門。', '花花走得慢，可是牠不退。', '你把牠養得很好。看眼睛就知道。'] },
  dolly: { t: [['sheep', '棉棉'], ['hen', '扣子'], ['fox', '亮片']], s: ['「小布說，棉棉的圍巾是昨天織的！」……要、要小心，不要扯到喔。', '「贏了！」……棉棉，我們真的贏了。', '「輸了……」……可是棉棉跑得好開心。謝謝你。'] },
  g_4: { t: [['iron', '時針'], ['snow', '分針'], ['fox', '秒針']], s: ['哼。三十年前，這塊草地上也有擂台。我拿過三次冠軍。……看什麼，表演賽而已。', '慢了半秒。回去把牠的爪子剪一剪，再來。', '……準得很。這塊錶，我修了一輩子，沒走得這麼準過。'] },
};
const AR_OFF = () => !S.ar || !S.ar.lv;   // 還沒蓋好：草原北邊的路被柵欄擋著
const cupDay = d => d % 7 === 6, nextCup = d => { while (!cupDay(d)) d++; return d; };
const alv = p => Math.min(20, 1 + Math.floor(Math.sqrt((p.ax || 0) / 9)));

const ARENA = (() => {
  const X = () => UI._x, st = () => S.ar = S.ar || { lv: 0, b: null, c: {}, cd: {}, w: 0, n: 0, pr: { d: 0, n: 0 } }, won = k => st().c[k] || 0, nm = v => (VIL[v] || GUESTS[v]).name, fc = v => VIL[v] ? 'face_' + v : v, left = () => st().b ? st().b.d - S.day : 0;
  const qt = t => /^「/.test(t) ? t : `「${t.replace(/「/g, '『').replace(/」/g, '』')}」`;
  const reach = [13, 14.7, 4, 2.6];   // 擂台中間、對打時能走到的範圍（格）

  /* ---------- 蓋房子 ---------- */
  const lot = () => { const a = st(); if (a.lv) return; if (!a.b && !(S.sc.ar0 && S.sc.m7)) return UI.toast('一大片空地，草長得比膝蓋還高。牌子上寫著：「地主：巴頓牧場」', 1); build(); };
  function build() {
    const a = st(), { show, head, btn, li, sm } = X(), n = a.lv + 1, L = AR_LV[n]; if (a.b) { show(head('競技場') + `<p><b>${AR_LV[a.b.lv].n}</b>正在施工。${left() > 1 ? `還要 ${left()} 天` : '明天早上就會好'}。</p><p class="mut">杜恩負責打樁，木工是尤安畫的圖。${a.lv ? '施工的時候，照樣可以比賽。' : ''}</p><div class="row">${btn('知道了', 'close', 'g')}</div>`); return; }
    if (!L) return UI.toast('已經是最大的競技場了'); const ok = S.coin >= L.cost && Object.keys(L.need).every(k => has(k) >= L.need[k]);
    show(head(a.lv ? '擴建競技場' : '蓋競技場') + `<h3>${n} 級　${L.n}</h3><p>${L.d}。</p><div class="list">${li('fx_coin', '', `${L.cost} 元`, sm(`你有 ${S.coin} 元`))}${Object.entries(L.need).map(([k, c]) => li(k, '', `${itemName(k)} ×${c}`, sm(`你有 ${has(k)} 個`))).join('')}</div><p class="mut">付錢以後要兩天蓋好。</p><div class="row">${btn('再想想', 'close')}${btn('動工', 'arbuild', 'g', !ok)}</div>`);
  }
  function pay() { const a = st(), n = a.lv + 1, L = AR_LV[n]; if (!L || a.b || S.coin < L.cost || !Object.keys(L.need).every(k => has(k) >= L.need[k])) return SFX.no(); S.coin -= L.cost; for (const k in L.need) take(k, L.need[k]); a.b = { lv: n, d: S.day + 2 }; SFX.build ? SFX.build() : SFX.coin(); save(); UI.hud(); UI.close(); UI.toast(`開始動工了！後天早上，${L.n}就會蓋好`, 1); }
  /* 換日 */
  function night(R) {
    const a = S.ar; if (!a) return; if (a.lv && AR_LV[a.lv].tk) { S.coin += AR_LV[a.lv].tk; R.notes.push(`競技場的門票收入 ${AR_LV[a.lv].tk} 元`); }
    if (a.b && S.day >= a.b.d) { a.lv = a.b.lv; a.b = null; for (const k in MAPS) if (k === 'arena' || k === 'meadow') MAPS[k].fresh = 1; R.notes.unshift(`${AR_LV[a.lv].n}蓋好了！從微風草原往北走`); }
    if (a.lv && cupDay(S.day) && cups().some(k => open1(k))) R.notes.push('今天是競技場的盃賽日'); else if (a.lv && cupDay(S.day + 1)) R.notes.push('明天是競技場的盃賽日');
  }

  /* ---------- 報名 ---------- */
  const cups = () => Object.keys(AR_CUP).filter(k => st().lv >= AR_CUP[k].lv), open1 = k => (!AR_CUP[k].pre || won(AR_CUP[k].pre)) && st().lv >= AR_CUP[k].lv && st().cd[k] !== S.day;
  let tb = 'cup', pick = null, sel = [];
  function desk() {
    const a = st(), { show, head, btn, li, sm, tabs } = X(), d = nextCup(S.day), on = d === S.day; if (!a.lv) return;
    const cup = () => `<p>${on ? '今天是盃賽日！輸了也可以再報名，不用再付錢。' : `盃賽在每週六，還有 ${d - S.day} 天。`}魔物不會受傷，賽後都會恢復。</p><div class="list">${Object.keys(AR_CUP).map(k => { const C = AR_CUP[k], lk = a.lv < C.lv ? `場地要 ${C.lv} 級` : C.pre && !won(C.pre) ? `要先拿下${AR_CUP[C.pre].n}` : '', w = won(k), G = w ? { coin: C.again } : C.g;
      return li(C.cup ? 'u_' + C.cup : k === 'champ' ? 'u_cup3' : k === 'legend' ? 'mob_iron' : 'it_snack', '', C.n + (w ? `<em class="sea s1">冠軍 ${w} 次</em>` : ''), sm(lk || `${C.k > 1 ? '三對三' : '一對一'}，連打 ${C.r.length} 場`) + (lk ? '' : sm(`冠軍：${giftText(G)}${!w && C.cup ? `、${FURN[C.cup].n}一座` : ''}${!w && C.x ? '、' + C.x : ''}`)), lk ? '' : btn(a.cd[k] === S.day ? '下週再來' : '報名', 'arpick:' + k, 'g', !on || a.cd[k] === S.day)); }).join('')}</div>`;
    const pr = () => { const n = a.pr.d === S.day ? a.pr.n : 0, B = Math.max(1, top()); return `<p>每天都可以打，前 3 場有獎金（今天領了 ${n} 次）。</p><div class="list">${[['輕鬆', -2, .6], ['差不多', 0, 1], ['挑戰看看', 2, 1.6]].map(([t, q, m], i) => li('mob_' + ['duck', 'wolf', 'snow'][i], '', t, sm(`對手大約 ${Math.max(1, B + q)} 級`) + sm(n < 3 ? `贏了 ${prize(B + q, m)} 元` : '今天只有經驗'), btn('一對一', `arpick:p${i}1`, 'g') + (a.lv > 1 && S.pets.length > 2 ? btn('三對三', `arpick:p${i}3`) : ''))).join('')}</div>`; };
    const mine = () => S.pets.length ? `<p>贏越多場，魔物的競技等級越高。好感越高也越強。</p><div class="list">${S.pets.slice().sort((x, y) => power1(y) - power1(x)).map(p => li('mob_' + p.k, '', p.n, sm(`競技 ${alv(p)} 級，好感 ${p.f}`) + `<span class="abar"><i style="width:${bar(p)}%"></i></span>`)).join('')}</div>` : '<p>還沒有魔物夥伴。</p>', site = () => `<h3>${a.lv} 級　${AR_LV[a.lv].n}</h3><p>${AR_LV[a.lv].d}。</p><p class="mut">比了 ${a.n} 場，贏了 ${a.w} 場。${AR_LV[a.lv].tk ? `門票每天 ${AR_LV[a.lv].tk} 元。` : ''}</p>${a.lv < 3 ? `<div class="row">${btn(a.b ? '看施工進度' : `擴建成${AR_LV[a.lv + 1].n}`, 'arsite', 'g')}</div>` : ''}`;
    show(head('競技場報名處') + tabs([['cup', '盃賽'], ['pr', '練習賽'], ['mine', '我的魔物'], ['site', '場地']], tb, 'artab') + ({ cup, pr, mine, site })[tb]());
  }
  const bar = p => { const l = alv(p); return l > 19 ? 100 : Math.round(((p.ax || 0) - 9 * (l - 1) ** 2) / (9 * (2 * l - 1)) * 100); }, prize = (l, m) => Math.round((40 + Math.max(1, l) * 12) * m / 10) * 10, top = () => { const l = S.pets.map(q => alv(q) + Math.round((q.f - 3) / 2)).sort((a, b) => b - a); return l[0] || 1; };
  /* 選要上場的魔物 */
  function choose(k) {
    if (!S.pets.length) { UI.toast('還沒有魔物夥伴。先到野外收服一隻吧'); return; }
    let C; if (AR_CUP[k]) { if (!cupDay(S.day) || !open1(k)) return SFX.no(); C = { id: k, n: AR_CUP[k].n, k: AR_CUP[k].k, r: AR_CUP[k].r }; }
    else { const i = +k[1], q = [-2, 0, 2][i], l = Object.keys(AR_MAN).filter(v => v !== 'g_4' && S.met[v] && v !== S.wed), v = pickOne(l.length ? l : ['barton']); C = { n: '練習賽', k: +k[2], r: [[v, Math.max(1, top() + q)]], pr: [.6, 1, 1.6][i] }; }
    pick = C; sel = S.pets.map((p, i) => i).sort((a, b) => power1(S.pets[b]) - power1(S.pets[a])).slice(0, C.k); team();
  }
  function team() {
    const C = pick, { show, head, btn, li, sm } = X(), v = C.r[0][0]; show(head(C.n) + `<div class="info">${ico(fc(v))}<p><b>第一位對手：${nm(v)}</b><br>帶${AR_MAN[v].t.slice(0, C.k).map(t => t[1]).join('、')}上場，大約 ${C.r[0][1]} 級</p></div><h3>派誰上場？<small>${sel.length} / ${C.k}</small></h3><div class="list">${S.pets.map((p, i) => { const q = sel.indexOf(i), M = PMOVE[p.k]; return li('mob_' + p.k, '', p.n + (q >= 0 ? `<em class="sea s1">第 ${q + 1} 個</em>` : ''), sm(`競技 ${alv(p)} 級，好感 ${p.f}`) + sm(`招式：${M ? M.n : '撞擊'}${M && M.el ? `（${ELEM[M.el]}）` : ''}`), btn(q >= 0 ? '換下' : '派出', 'arsel:' + i, q >= 0 ? '' : 'g', q < 0 && sel.length >= C.k && C.k > 1)); }).join('')}</div><div class="row">${btn('回報名處', 'ardesk')}${btn('上場', 'argo', 'g', !sel.length)}</div>`, { keep: 1 });
  }
  function toggle(i) { i = +i; const q = sel.indexOf(i); if (q >= 0) sel.splice(q, 1); else { if (pick.k === 1) sel = []; if (sel.length < pick.k) sel.push(i); } SFX.step(); team(); }

  /* ---------- 對打 ---------- */
  const calc = (D, f, l) => { const m = (1 + .05 * f) * (1 + .05 * (l - 1)); return { hp: Math.round((150 + Math.min(D.hp, 120) * .7) * m), atk: (9 + Math.min(D.dmg, 22) * .28) * m, cd: 2.5 * Math.pow(90 / D.spd, .35) }; }, power1 = p => { const s = calc(MOBS[p.k], p.f, alv(p)); return s.hp * s.atk; };
  const mk = (k, n, f, l, p) => { const s = calc(MOBS[k], f, l); return { k, n, D: MOBS[k], p, l, f, r: p ? Math.max(1, PETM.rank(p)) : l > 13 ? 3 : l > 6 ? 2 : 1, hp: s.hp, mhp: s.hp, atk: s.atk, cd0: s.cd, en: 0 }; };
  let B = null; const $q = q => document.querySelector(q);
  function start() {
    const W = WORLD; if (!pick || !sel.length || W.mapId !== 'arena') return; UI.close(); count('arena'); W.p.path = null; W.follow = false; W.cmd = null;
    B = { C: pick, i: 0, T: [], F: [], W, crowd: [], back: { x: W.p.x, y: W.p.y } }; W.ar = B; $q('#app').classList.add('arena'); people(W); round();
  }
  const man = (W, k, x, y, f, fl) => { const one = PACK.sheets[k][2] === 1, s = W.add.sprite(x * T, y * T, k, one ? 0 : f).setOrigin(.5, one ? .985 : .96).setScale(one ? .44 : HV.npc).setFlipX(!!fl).setDepth(y * T); const h = W.add.image(x * T, y * T, 'shade_').setDepth(-500); return { s, h, y: y * T, t: rnd(0, 6), kill() { s.destroy(); h.destroy(); } }; };
  /* 觀眾：場地越大越多人 */
  function people(W) {
    const lv = st().lv, L = Object.keys(VIL).filter(v => S.met[v] && PACK.sheets['n_' + v] && !B.C.r.some(r => r[0] === v)).map(v => 'n_' + v).concat(['g_1', 'g_2', 'g_3', 'g_5']), P = [[9, 8.7], [17, 8.7], [11, 8.3], [15, 8.3], [13, 8.1], [8, 9.3], [18, 9.3], [10, 7.6], [16, 7.6], [12, 7.4], [14, 7.4]], R = rng(S.day * 17 + 3); R();
    P.slice(0, [0, 3, 7, 11][lv]).forEach(([x, y]) => { if (!L.length) return; const k = L.splice(Math.floor(R() * L.length), 1)[0]; if (SHEET[k]) B.crowd.push(man(W, k, x, y, 0)); });
  }
  function round() {
    const [v, l] = B.C.r[B.i], M = AR_MAN[v]; B.v = v; B.T.concat(B.F).forEach(gone); if (B.man) B.man.kill();
    B.T = sel.map(i => { const p = S.pets[i]; return mk(p.k, p.n, p.f, alv(p), p); }); B.F = M.t.slice(0, B.C.k).map(([k, n]) => { const o = mk(k, n, Math.min(10, 2 + Math.round(l * .5)), l); o.hp = o.mhp = Math.round(o.hp * 1.12); o.atk *= 1.06 + l * .018; return o; }); B.a = B.F && 0; B.b = 0; B.st = 'talk'; B.t = 0; B.end = 0; B.cd = { hit: 0, dodge: 0, swap: 0 };
    const W = B.W; B.man = man(W, VIL[v] ? 'n_' + v : v, 17.3, 12.9, 8, false); W.p.x = 8.7 * T; W.p.y = 12.9 * T; W.p.face = 2; W.p.flip = true; W.ps.setPosition(W.p.x, W.p.y).setDepth(W.p.y).setFrame(8).setFlipX(true); W.wear(8, true); W.psh.setPosition(W.p.x, W.p.y);
    enter('T', 0); enter('F', 0); ui(); cam(1); UI.say(nm(v), fc(v), called(M.s[0]), [{ t: '開始比賽', main: 1, wide: 1, fn: () => { UI.close(); B.st = 'ready'; B.t = 1.1; SFX.ok(); big('準備……'); } }], `${B.C.n}${B.C.r.length > 1 ? `　第 ${B.i + 1} 場` : ''}`);
  }
  const gone = o => { if (o.spr) { o.spr.destroy(); o.sh.destroy(); o.spr = null; } }, me = () => B.T[B.a], foe = () => B.F[B.b];
  function enter(k, i) { const W = B.W, o = B[k][i], L = k === 'T' ? -1 : 1; if (k === 'T') B.a = i; else B.b = i; o.side = L; o.x = (13 + L * 3.6) * T; o.y = 14.6 * T; o.st = 'move'; o.t = rnd(.6, 1.2); o.cd = o.cd0 * rnd(.7, 1); o.fr = 0; o.hurt = 0; o.safe = 0; o.jump = 0; o.want = null; o.sh = W.add.image(o.x, o.y, 'shade_').setDepth(-500).setScale(o.D.r / 24); o.spr = W.add.sprite(o.x, o.y, 'm_' + o.k, 0).setOrigin(.5, PACK.sheets['m_' + o.k][4] || .96).setScale(o.D.s * 1.28); }
  const big = t => { const e = $q('#arbig'); if (!e) return; e.textContent = t; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); };

  /* 介面 */
  function ui() {
    let e = $q('#ar'); if (!e) { e = document.createElement('div'); e.id = 'ar'; $q('#app').append(e); e.addEventListener('pointerdown', q => { const b = q.target.closest('[data-c]'); if (b) { q.preventDefault(); SFX.unlock(); cmd(b.dataset.c); } }); }
    const side = (k, l) => `<div class="as ${k}"><b></b><span class="hp"><i></i></span>${k === 'T' ? '<span class="en"><i></i></span>' : ''}<p>${l.map(() => '<u></u>').join('')}</p></div>`;
    e.innerHTML = `<div class="atop">${side('T', B.T)}${side('F', B.F)}</div><div id="arbig"></div><div id="artip"></div><div class="abtn">${B.T.length > 1 ? '<button data-c="swap" class="sw"><b>換手</b></button>' : ''}<button data-c="dodge" class="do"><b>閃開</b></button><button data-c="hit" class="hi"><b>進攻</b></button><button data-c="move" class="mv"><b></b><i></i></button></div>`; B.el = {}; hud();
  }
  const set = (q, f, v) => { if (B.el[q + f] === v) return; B.el[q + f] = v; const e = $q('#ar ' + q); if (!e) return; if (f === 't') e.textContent = v; else if (f === 'w') e.style.width = v; else e.classList.toggle(f, v); };
  function hud() {
    for (const [k, o] of [['T', me()], ['F', foe()]]) { set(`.${k} b`, 't', `${o.n} ${o.l} 級`); set(`.${k} .hp i`, 'w', Math.max(0, Math.round(o.hp / o.mhp * 100)) + '%'); set(`.${k} .hp`, 'low', o.hp < o.mhp * .3); B[k].forEach((q, i) => { set(`.${k} u:nth-child(${i + 1})`, 'ko', q.hp <= 0); set(`.${k} u:nth-child(${i + 1})`, 'on', q === o); }); }
    const m = me(); set('.T .en i', 'w', Math.round(m.en) + '%'); set('.mv b', 't', moveName(m)); set('.mv i', 'w', Math.round(m.en) + '%'); set('.mv', 'full', m.en >= 100); const go = B.st === 'fight', f = foe(); set('.hi', 'cool', !go || B.cd.hit > 0); set('.do', 'cool', !go || B.cd.dodge > 0); set('.mv', 'cool', !go || m.en < 100); if (B.T.length > 1) set('.sw', 'cool', !go || B.cd.swap > 0 || !B.T.some(q => q !== m && q.hp > 0)); set('.do', 'now', go && f.st === 'wind'); set('.hi', 'now', go && f.st === 'open');
    set('#artip'.replace('#', '#'), 't', !go ? '' : f.st === 'wind' ? '對手要出大招了，按「閃開」！' : f.st === 'open' ? '有破綻，快「進攻」！' : m.en >= 100 ? '力氣滿了，可以用招式！' : '');
  }
  const moveName = o => PMOVE[o.k] ? PMOVE[o.k].n : '用力一撞';
  function cmd(c) {
    if (!B || B.st !== 'fight') return; const m = me(), f = foe(); if (m.hp <= 0 || !m.spr || m.st === 'ko') return;
    if (c === 'dodge') { if (B.cd.dodge > 0) return; B.cd.dodge = 1.15; m.st = 'dodge'; m.t = .5; m.jump = .5; m.safe = f.st === 'wind' ? 1 : 0; m.dir = m.x <= f.x ? -1 : 1; SFX.swing(); }
    else if (c === 'hit') { if (B.cd.hit > 0 || m.safe || m.st === 'dodge' || m.st === 'lunge' || m.st === 'cast') return; B.cd.hit = f.st === 'open' ? .7 : 1.35; lunge(m, .85, f.st === 'open'); }
    else if (c === 'move') { if (m.en < 100 || m.st === 'cast') return; m.en = 0; cast(m, f); }
    else if (c === 'swap') { if (B.cd.swap > 0) return; const n = B.T.length; for (let i = 1; i < n; i++) { const j = (B.a + i) % n; if (B.T[j].hp > 0) { puff(m); gone(m); enter('T', j); B.cd.swap = 5; SFX.ok(); big(`${me().n}上場！`); break; } } }
    hud();
  }
  const puff = o => { for (let i = 0; i < 6; i++) B.W.part('fx_puff', o.x, o.y - 24, rnd(-90, 90), rnd(-70, 20), .4, .2); };
  /* 看到「！」就按閃開，那一下一定閃得過 */
  const dodged = t => { const y = t.safe || t.st === 'dodge' && t.t > 0; if (t.safe) { t.safe = 0; if (t.st !== 'dodge') { t.jump = .5; t.push = (t.side) * 260; } } return y; };
  function lunge(o, m, crit, heavy) { o.st = 'lunge'; o.t = heavy ? .5 : .42; o.pw = m; o.crit = crit; o.heavy = heavy; o.done = 0; if (heavy) SFX.swing(); }
  const other = o => o.side < 0 ? foe() : me();
  function hurt(o, by, m, el, crit) {
    if (o.hp <= 0) return; if (o.st === 'dodge' && o.t > 0) { B.W.num(o.x, o.y - 80, '閃過', '#cfeaff'); return 0; }
    const wk = el && o.D.weak === el, d = Math.max(1, Math.round(by.atk * m * rnd(.9, 1.1) * (crit ? 1.9 : 1) * (wk ? 1.35 : 1))); o.hp = Math.max(0, o.hp - d); o.hurt = .22; o.push = (o.x > by.x ? 1 : -1) * (crit || m > 1.3 ? 300 : 150); o.en = Math.min(100, o.en + 7); B.W.num(o.x, o.y - o.spr.displayHeight * .8, (crit ? '漂亮！' : wk ? '弱點！' : '') + d, o.side < 0 ? '#ff9c86' : crit ? '#ffd23f' : '#fff'); SFX.hit ? SFX.hit() : SFX.pick(); if (crit) { B.W.cameras.main.shake(120, .005); cheer(); }
    if (o.hp <= 0) ko(o); return d;
  }
  const cheer = () => B.crowd.forEach(c => { c.j = .5 + rnd(0, .3); });
  function ko(o) { o.st = 'ko'; o.t = 1.1; const w = other(o); w.st = 'move'; w.t = 1; if (o.side < 0) SFX.no(); else { SFX.win(); cheer(); } big(`${o.n}累倒了`); }
  /* 招式：和冒險時同一招的圖案與屬性 */
  function cast(o, t) {
    const W = B.W, K = PMOVE[o.k] || { c: 0xffffff }, pw = [0, 2.5, 3.1, 3.8][o.r], b = B; o.st = 'cast'; o.t = .95; SFX.magic(); big(`${o.n}：${moveName(o)}`); W.ring(o.x, o.y, .9 * T, K.c);
    const n = K.hit || 1, later = (ms, f) => W.time.delayedCall(ms, () => { if (B === b && WORLD === W && b.st === 'fight' && o.hp > 0 && t.hp > 0 && t.spr && o.spr) f(); });
    for (let i = 0; i < n; i++) later(350 + i * 130, () => { const X0 = t.x + rnd(-24, 24), Y0 = t.y - t.D.r * .6; if (K.fx) { const s = W.add.image(K.t === 'rain' ? X0 - 60 : o.x, K.t === 'rain' ? Y0 - 220 : o.y - 40, K.fx).setScale(K.fx === 'fx_glow' ? .3 : .45).setDepth(70001); W.tweens.add({ targets: s, x: X0, y: Y0, duration: 170, onComplete: () => s.destroy() }); } else if (K.t === 'combo') W.arc(t.x, t.y - t.D.r * .7, i % 2 ? Math.PI : 0, 1.2, K.c); if (i === n - 1 || !K.fx) W.ring(t.x, t.y, (K.fx ? 1 : 1.5) * T, K.c); hurt(t, o, pw / n * (i === n - 1 ? 1.15 : 1), K.el); });
    if (K.x === 'heal' || K.heal) later(700, () => { const h = Math.round(o.mhp * .1); o.hp = Math.min(o.mhp, o.hp + h); W.num(o.x, o.y - 100, '+' + h, '#a8f0a0'); }); cheer();
  }
  const think = (o, dt) => {
    const t = other(o), W = B.W, dx = t.x - o.x, dy = t.y - o.y, d = Math.hypot(dx, dy) || 1, mine = o.side < 0, near = (o.D.r + t.D.r) * 1.1 + 34; o.cd -= dt; o.t -= dt; o.fl = dx < 0; let v = 0; o.en = Math.min(100, o.en + dt * (mine ? 3 : 2.2 + o.l * .12));
    if (o.st === 'open') { if (o.t <= 0) { o.st = 'move'; o.t = .3; } }
    else if (o.st === 'dodge') { const s = 470 * Math.max(0, o.t) * 2; o.x += o.dir * s * dt; if (o.t <= 0) { o.st = 'move'; o.t = .2; } }
    else if (o.st === 'wind') { if (o.t <= 0) { if (o.big) { o.en = 0; o.big = 0; if (dodged(t)) miss(o, t); else cast(o, t); } else lunge(o, 2.3, false, 1); } }
    else if (o.st === 'cast') { if (o.t <= 0) { o.st = 'move'; o.t = .3; } }
    else if (o.st === 'lunge') {
      if (!o.done) { if (d > near * .72) { const s = Math.min(d, (o.heavy ? 980 : 860) * dt); o.x += dx / d * s; o.y += dy / d * s; v = 1; if (o.t < -.25) o.done = 1; } else { o.done = 1; o.t = .2; if (dodged(t)) { if (o.heavy) miss(o, t); else W.num(t.x, t.y - 80, '閃過', '#cfeaff'); } else { W.arc(t.x, t.y - t.D.r * .7, dx < 0 ? Math.PI : 0, o.heavy ? 1.5 : 1.05, o.heavy ? 0xffb08a : 0xffffff); const c = o.crit && t.st === 'open'; hurt(t, o, o.pw, null, c); o.en = Math.min(100, o.en + (c ? 26 : 13)); } } }
      else if (o.t <= 0 && o.st === 'lunge') { o.st = 'move'; o.t = .5; }
    } else {
      const want = near + 46, s = o.D.spd * 1.15 * dt; o.wb = (o.wb || 0) + dt; if (d > want + 14) { o.x += dx / d * s; o.y += dy / d * s; v = 1; } else if (d < want - 26) { o.x -= dx / d * s * 1.3; v = 1; } else { o.y += Math.sin(o.wb * 1.5 + (mine ? 0 : 2)) * s * .5; v = .6; }
      if (o.cd <= 0 && d < want + 90 && t.st !== 'ko' && !o.safe) { if (mine) { o.cd = o.cd0 * rnd(1.05, 1.35); lunge(o, .55, false); } else { const hard = clamp(.34 + o.l * .012, .34, .56); o.cd = o.cd0 * rnd(.85, 1.15); if (o.en >= 100) { o.st = 'wind'; o.big = 1; o.t = 1.1 - o.l * .015; warn(o); } else if (Math.random() < hard) { o.st = 'wind'; o.t = .95 - o.l * .018; warn(o); } else lunge(o, .8, false); } }
    }
    if (o.push) { o.x += o.push * dt; o.push *= Math.pow(.004, dt); if (Math.abs(o.push) < 8) o.push = 0; }
    const u = (o.x / T - reach[0]) / reach[2], w = (o.y / T - reach[1]) / reach[3], r = Math.hypot(u, w); if (r > 1) { o.x = (reach[0] + u / r * reach[2]) * T; o.y = (reach[1] + w / r * reach[3]) * T; } o.x += (13 * T - (o.x + t.x) / 2) * dt * .8; o.fr += dt * (v ? 10 : 4); o.mv = v;
  };
  const warn = o => { SFX.no && o.big ? SFX.lift() : 0; B.W.num(o.x, o.y - o.spr.displayHeight * .95, o.big ? '！！' : '！', '#ffd23f'); }, miss = (o, t) => { o.st = 'open'; o.t = 1.5; t.en = Math.min(100, t.en + 20); B.cd.hit = 0; B.W.num(t.x, t.y - 90, '閃得好！', '#8fe0ff'); SFX.ting(); cheer(); };
  function draw(o, dt) {
    if (!o.spr) return; const C = o.D.cols, z = o.D.s * 1.28; let up = o.D.fly && o.st !== 'ko' ? o.D.fly + Math.sin(performance.now() / 170) * 5 : 0, fr; if (o.jump > 0) { o.jump -= dt; up += Math.sin(Math.max(0, o.jump) / .5 * Math.PI) * 46; } o.hurt -= dt;
    if (o.st === 'ko') fr = C * 2 + clamp(Math.floor((1.1 - o.t) / .16), 0, o.D.die - 1); else if (o.st === 'lunge' || o.st === 'cast') fr = C + 1; else if (o.st === 'open') fr = o.D.f8 ? 10 : 0; else if (o.st === 'wind') fr = 0; else fr = Math.floor(o.fr) % (o.mv || C === 5 ? 4 : 1);
    const sh = o.st === 'wind' ? Math.sin(performance.now() / 28) * 3 : o.hurt > 0 ? Math.sin(performance.now() / 16) * 4 : 0, q = o.st === 'wind' ? 1 + (o.big ? .14 : .08) : 1; o.spr.setPosition(o.x + sh, o.y + 4 - up).setDepth(o.y).setFlipX(!!o.fl).setFrame(fr).setScale(z * q, z * (o.st === 'wind' ? 2 - q : 1)); o.sh.setPosition(o.x, o.y);
    if (o.st === 'open' && Math.random() < .25) B.W.part('fx_puff', o.x + rnd(-14, 14), o.y - o.D.r * 1.8, 10, -30, .6, .1, 0xc9b8ff);
    if (o.st === 'wind') B.W.warn.fillStyle(o.big ? 0xff5a3c : 0xffa23c, .3).fillEllipse(o.x, o.y, o.D.r * 4.4, o.D.r * 2.6);
  }
  function cam(now, dt = 1 / 60) { const W = B.W, c = W.cameras.main, w = c.width / GAME.dpr, h = c.height / GAME.dpr, z = clamp(Math.min(w / 10.2, h / 12), 35, 62) / T * GAME.dpr, m = me(), f = foe(), tx = clamp((m.x + f.x) / 2, 12.7 * T, 13.3 * T), ty = 13.9 * T; if (now) { B.cx = 13 * T; B.cy = ty; c.setZoom(z); } else B.cx += (tx - B.cx) * (1 - Math.pow(.94, dt * 60)); c.centerOn(B.cx, B.cy + 20); }
  /* 每一幀（world.js 的 update 會呼叫）。回傳 true 表示比賽中，其他東西先停住 */
  function up(W, dt) {
    if (!B || B.W !== W) { W.ar = null; return false; } W.warn.clear(); W.bars.clear(); W.mark.clear();
    B.crowd.concat(B.man || []).forEach(c => { c.t += dt; if (c.j > 0) c.j -= dt; c.s.y = c.y - (c.j > 0 ? Math.abs(Math.sin(c.t * 11)) * 13 : 0); });
    if (B.st === 'ready') { B.t -= dt; if (B.t <= 0) { B.st = 'fight'; big('開始！'); SFX.ting(); } } if (B.st === 'fight') {
      for (const k in B.cd) if (B.cd[k] > 0) B.cd[k] -= dt; const m = me(), f = foe();
      if (m.st === 'ko' || f.st === 'ko') { const o = m.st === 'ko' ? m : f; o.t -= dt; if (o.push) o.x += o.push * dt * .6; if (o.t <= 0) { const k = o === m ? 'T' : 'F', n = B[k].findIndex(q => q.hp > 0); puff(o); gone(o); if (n < 0) { B.st = 'end'; B.t = .9; B.win = k === 'F'; big(B.win ? '獲勝！' : '差一點點'); if (B.win) { SFX.win(); cheer(); } } else { enter(k, n); big(`${B[k][n].n}上場！`); } } }
      else { think(m, dt); if (f.hp > 0 && m.hp > 0) think(f, dt); }
      B.T.concat(B.F).forEach(o => draw(o, dt)); hud();
    } else { B.T.concat(B.F).forEach(o => { o.fr = (o.fr || 0) + dt * 4; draw(o, dt); }); if (B.st === 'end') { B.t -= dt; if (B.t <= 0) { B.st = 'done'; result(); } } }
    cam(0, dt); return true;
  }

  /* ---------- 結果 ---------- */
  function result() {
    const C = B.C, a = st(), win = B.win, [v, l] = C.r[B.i], last = B.i === C.r.length - 1, L = []; a.n++; if (win) { a.w++; count('arw'); } const gain = Math.round((12 + l * 4) * (win ? 1 : .4) * (C.k > 1 ? 1.15 : 1));
    B.T.forEach(o => { const x = alv(o.p); o.p.ax = (o.p.ax || 0) + gain; const y = alv(o.p); if (y > x) L.push(`${o.p.n}升到競技 ${y} 級`); if (win && o.p.ad !== S.day && o.p.f < 10) { o.p.ad = S.day; PETM.up(o.p, 1); L.push(`${o.p.n}的好感提高了（${o.p.f}）`); } });
    if (C.pr && win) { if (a.pr.d !== S.day) a.pr = { d: S.day, n: 0 }; if (a.pr.n < 3) { a.pr.n++; const c = prize(l, C.pr); give('coin', c); L.unshift(`獎金 ${c} 元`); } } if (win && VIL[v] && S.met[v] && a['m' + v] !== S.day) { a['m' + v] = S.day; love(v, 15); }
    let cup = 0; if (C.id && win && last) { const K = AR_CUP[C.id], first = !won(C.id), G = first ? K.g : { coin: K.again }; for (const k in G) give(k, G[k]); L.unshift(`得到${giftText(G)}`); if (first && K.cup) { S.furn[K.cup] = (S.furn[K.cup] || 0) + 1; L.push(`一座${K.n}送到家裡的倉庫了，可以擺出來`); } if (first && K.x) L.push(K.x); a.c[C.id] = won(C.id) + 1; a.cd[C.id] = S.day; cup = 1; count('arcup'); }
    exp('tame', win ? 6 : 3); S.min = Math.min(1435, S.min + 15); save(); UI.hud(); UI.tick(); ALB.check(); B.cup = cup;
    const { show, btn } = X(), next = win && C.id && !last; show(`<div class="dawn con"><p>${C.n}${C.r.length > 1 ? `　第 ${B.i + 1} 場` : ''}</p><h2>${cup ? `${C.id === 'legend' ? '打敗了傳說的對手' : C.n + '冠軍'}！` : win ? '獲勝！' : '差一點點'}</h2>${cup ? `<div class="acup">${ico('u_' + (AR_CUP[C.id].cup || 'cup3'))}</div>` : ''}<p class="q">${nm(v)}：${qt(called(AR_MAN[v].s[win ? 2 : 1]))}</p><ul>${L.map(t => `<li>${t}</li>`).join('')}${win ? '' : `<li>大家都累了，可是沒有受傷。每隻得到競技經驗 ${gain}</li><li>${C.id ? '休息一下，可以再報名一次' : '看到「！」就按閃開，再趁破綻進攻'}</li>`}</ul><div class="row">${next ? btn('下一場', 'arnext', 'g xl') : btn('好', 'arend', 'g xl')}</div></div>`, { lock: 1 }); if (cup) FAIR.boom(['gold', 'pink', 'blue']);
  }
  function next() { if (!B) return; UI.close(); B.i++; round(); }
  function end() {
    if (!B) return UI.close(); const b = B, W = b.W; b.T.concat(b.F).forEach(gone); b.crowd.forEach(c => c.kill()); if (b.man) b.man.kill(); B = null; W.ar = null; const e = $q('#ar'); if (e) e.remove(); $q('#app').classList.remove('arena'); W.p.x = b.back.x; W.p.y = b.back.y; W.p.path = null; W.warn.clear(); W.resize(); W.cam(1); UI.close(); UI.hud(); UI.quest(); STORY.enter('arena');
  }
  const acts = a => { a.arbuild = pay; a.artab = t => { tb = t; SFX.step(); desk(); }; a.arpick = choose; a.arsel = toggle; a.argo = start; a.ardesk = desk; a.arsite = build; a.arnext = next; a.arend = end; };
  const bonus = () => S.ar ? 1 + (won('champ') ? .15 : 0) + (won('legend') ? .1 : 0) : 1;
  const nextGoal = () => { const a = S.ar; if (!a || !a.lv && !(S.sc.ar0 && S.sc.m7)) return ''; if (!a.lv) return a.b ? '' : `在微風草原北邊蓋一座競技場（${AR_LV[1].cost} 元）`; const k = Object.keys(AR_CUP).find(q => !won(q)); if (!k) return ''; return a.lv < AR_CUP[k].lv ? `擴建成${AR_LV[a.lv + 1].n}，挑戰${AR_CUP[k].n}` : `拿下競技場的${AR_CUP[k].n}`; };
  return { st, lot, desk, build, night, up, acts, bonus, nextGoal, open1, cups, won, get B() { return B; }, cmd, test(c, t) { pick = c; sel = t; start(); } };
})();

/* ---------- 地圖 ---------- */
painted('arena', {
  name: '魔物競技場', bg: '#8fae72', start: { x: 13, y: 37.6 }, mini: 1, way: '從微風草原往北走', props: [], solid: [],
  prep: M => { const l = Math.max(1, S.ar ? S.ar.lv : 1); if (M.at !== l) { M.at = l; M.fresh = 1; } live({ acts: () => [l < 2 ? { x: 15, y: 30.6, r: 1.8, hit: [15.4, 28.9, 2.4, 3.3], name: '報名處', ty: 32, fn: () => ARENA.desk() } : { x: 7, y: 29.4, r: 1.8, hit: [1.6, 21.8, 6.4, 7], name: '報名處', ty: 28.9, fn: () => ARENA.desk() }], glow: () => l < 2 ? [] : l < 3 ? [[5, 25, 0xffd890]] : [[5, 25, 0xffd890], [9.4, 9, 0xffd890], [16.6, 9, 0xffd890], [9.4, 36.8, 0xffd890], [16.6, 36.8, 0xffd890]] })(M); },
  exits: [{ x: 9.5, y: 38.3, w: 7, h: 2, to: 'meadow' }], from: { meadow: { x: 13, y: 37.4, f: 1 } }, mobs: [], nodes: [],
});
MAPS.arena.dungeon = 0;
{ const P = MAPS.arena.paint, W = 26 * GP, H = 39 * GP; MAPS.arena.paint = (c, s) => { const im = PAINTED[MAPS.arena.at > 1 ? 'arena' + MAPS.arena.at : 'arena'].img, o = PAINTED.arena.img; c.drawImage(im, 0, 0, W, H); if (s < 2) return; PAINTED.arena.img = im; const t = canvas(W, H); P(t.getContext('2d'), s); PAINTED.arena.img = o; c.globalAlpha = s === 2 ? .3 : .72; c.drawImage(t, 0, 0); c.globalAlpha = 1; t.width = 1; c.globalCompositeOperation = 'soft-light'; c.fillStyle = s === 2 ? 'rgba(255,150,70,.42)' : 'rgba(225,238,255,.4)'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; }; }

/* ---------- 故事 ---------- */
SIDE.push(
  { id: 'ar0', t: '長草的空地', on: 'town', at: 'town', now: 1, if: () => S.sc.m7 && S.day > S.sc.m7 && S.met.barton && S.pets.length > 0 && S.min < 1020, hero: [23.4, 13.6], cast: { barton: [25.4, 13.2] }, s: [
    'barton: 你來得正好。我那頭花花，最近不肯待在牛舍。', 'me?: 牠生病了嗎？', 'barton: 不是。牠每天跑到草原北邊的空地，跟野豬頂著玩。', 'barton…: 頂完了，兩隻一起躺著曬太陽。', 'me♪: 好像在比賽喔。', 'barton: ……比賽。',
    '*: 巴頓把帽子推高一點，看著北邊看了好久。', 'barton: 那塊地是我的。草長到膝蓋，也沒有人用。', { q: [['蓋一個讓魔物比試的地方', { barton: 25 }, ['barton: 不受傷，不逼牠們。累了就下場。', 'me♪: 那大家都可以來看了！']], ['先問問花花想不想', { barton: 25 }, ['barton♪: 問了。牠把我撞到草堆裡。', 'me: ……那就是想。']]] }, 'barton: 木頭和錢，你出。地，我出。杜恩那邊，我去說。', '*: 微風草原的北邊，多了一塊寫著「待建」的木牌。'], note: '到微風草原最北邊的木牌，可以蓋競技場' },
  { id: 'ar1', t: '第一聲加油', on: 'arena', at: 'arena', now: 1, if: () => S.ar && S.ar.lv >= 1, eye: [13, 15], hero: [12.4, 18.6], cast: () => ({ barton: [14.6, 17.8], ...(S.met.dune && { dune: [10.6, 17.4] }), ...(S.met.liv && { liv: [16, 19] }) }), s: [
    ['eye', [13, 14.4]], '*: 草割得短短的，白線畫了一圈。木頭看台還有新鮮的味道。', ['eye'], () => S.met.dune && 'dune: ……椅子。坐了，不會倒。', 'barton: 白線是用石灰畫的。花花舔了一口，又補了一次。', () => S.met.liv && 'liv♪: 我把花種在柵欄旁邊了！贏的跟輸的，都可以拿一朵！', 'me: 第一場，誰要先上？', '*: 大家互相看了一眼，沒有人說話。', '*: 花花自己走到了圓圈中間，坐下。', 'barton…: ……牠說，牠先。', 'me♪: 加油，花花！', '*: 這是草地擂台的第一聲加油。'], gift: { it_snack: 3 }, note: '在木牌的報名處，可以打練習賽。盃賽在每週六' },
  { id: 'ar2', t: '賣票的攤位', on: 'arena', at: 'arena', now: 1, if: () => S.ar && S.ar.lv >= 2, eye: [13, 15], hero: [11.4, 29.6], cast: () => ({ barton: [14.6, 29.2], ...(S.met.popo && { popo: [8.6, 29.4] }), ...(S.met.leon && { leon: [12.8, 28.9] }) }), s: [
    ['eye', [5, 25]], '*: 路邊多了一個有棚子的攤位，看台也變成了兩排。', ['eye'], () => S.met.popo && 'popo♪: 票在這裡！一張五元！兩張十元！三張只要十五元！', () => S.met.popo && S.met.leon && 'leon?: ……有比較便宜嗎？', () => S.met.popo && 'popo: 有比較熱鬧！', 'barton: 小孩不用錢。老人不用錢。帶狗的，也不用錢。', () => S.met.popo && 'popo!: 那誰要付錢啊！', 'me: ……好像還是有五、六個人。', 'barton: 夠買草料就好。', '*: 傍晚，攤位的抽屜裡有四十元，還有一顆小孩放的彈珠。'], gift: { it_snack: 3, it_feed: 5 }, note: '開放三對三的銀盃和金盃' },
  { id: 'ar3', t: '坐滿的那一天', on: 'arena', at: 'arena', now: 1, if: () => S.ar && S.ar.lv >= 3, eye: [13, 12], hero: [12.4, 18.6], cast: () => ({ barton: [14.6, 17.8], ...(S.met.liv && { liv: [16.2, 18.8] }), ...(S.met.leon && { leon: [10.4, 17.6] }), ...(S.met.dolly && { dolly: [9.6, 19] }) }), s: [
    ['eye', [13, 6]], '*: 評審台上掛著風鈴。風一吹，整座場地都輕輕響了起來。', ['eye'], () => S.met.dolly && 'dolly: 「小布在找我們的位子！」……到處都有人。真的，都有人。', () => S.met.leon && 'leon: 以前大家聽到魔物的聲音，會把門關起來。', 'barton: 嗯。', () => S.met.liv && 'liv♪: 現在是搬椅子出來耶！', 'me: ……這裡以前，只有草。', 'barton: 草也有人躺。只是以前，躺的是一頭牛和一隻野豬。', '*: 看台的最上面，有一位戴眼鏡的老先生。', '*: 老先生看了看懷錶，又看了看擂台，哼了一聲。'], gift: { it_bless: 1, it_snack: 5 }, note: '風鈴冠軍盃開放了' },
  { id: 'ar4', t: '懷錶的主人', on: 'arena', at: 'arena', now: 1, if: () => S.ar && S.ar.c && S.ar.c.champ, hero: [12.4, 18.6], cast: { g_4: [14.8, 17.9], barton: [10.4, 17.6] }, nm: { g_4: '石伯' }, s: [
    'g_4: ……冠軍，是吧。', 'me?: 您是？', 'barton!: 石伯？您不是說，再也不來這種地方了？', 'g_4: 路過。', 'barton: 這裡是草原的最北邊。', 'g_4: ……迷路。', '*: 老先生打開懷錶。蓋子裡面，有一張很舊的照片：三隻魔物，和一個很年輕的人。', 'g_4: 三十年前，這裡也畫過白線。後來路封了，人散了，牠們也老了。', 'me: 照片裡這隻，好神氣。', 'g_4: 那是第一代時針。現在的時針，是牠的孫子。', 'g_4♪: ……牠聽見這裡的聲音，在家裡撞了三天的門。', { q: [['請您帶時針來比一場', 0, ['g_4: 哼。別讓牠。牠會生氣。']], ['我們的椅子，永遠留一張給您', 0, ['g_4…: ……椅子就不用了。我站著看，看得比較清楚。']]] }], gift: { it_bless: 1 }, note: '「傳說的對手」可以報名了' },
);
