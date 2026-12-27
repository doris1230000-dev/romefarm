/* 每週料理比賽：每 7 天一次，在小鎮廣場。指定一種食材，選一位居民對決，比誰的料理分數高。遇到節日就延後一天。
   S.ct：{ d 比賽日, k 指定食材, j 評審, o [輕鬆, 普通, 強敵] 的對手, r 結果 1 贏 0 輸, u { 料理: 上次用它參賽的日子 }, st 連勝, w 總勝場, n 參加次數, ch { k 冠軍料理, d 效果到哪天 } } */
"use strict";
const CON_AT = [600, 1020], CON_PL = { hero: [14.4, 13.2], cast: [13.4, 12.6] }, CON_LV = [['輕鬆', 60, { coin: 250 }, 2], ['普通', 72, { coin: 600 }, 4], ['強敵', 83, { coin: 1200, it_bless: 1 }, 6]];
const conDay = d => d >= 14 && (d % 7 === 0 && !festOf(d) || d % 7 === 1 && !!festOf(d - 1)), nextCon = d => { while (!conDay(d)) d++; return d; };
/* 評審的口味：ok 料理合不合、n 名字（認識的常客叫名字） */
const JUDGE = {
  fire: { v: 'g_4', t: '喜歡鍋子裡熱騰騰的料理', ok: r => atOf(r.id) === 'fire' }, oven: { v: 'g_3', t: '喜歡烤箱烤出來的香味', ok: r => atOf(r.id) === 'oven' }, cold: { v: 'g_2', t: '喜歡冰涼的甜點和沙拉', ok: r => atOf(r.id) === 'cold' },
  many: { v: 'g_5', t: '喜歡食材豐富的料理，三種以上', ok: r => Object.keys(r.need).length >= 3 }, few: { v: 'g_1', t: '喜歡簡單的料理，食材兩種以下', ok: r => Object.keys(r.need).length <= 2 },
};
/* 對手：l 強度、[開場, 對手贏了, 對手輸了] */
const RIVAL = {
  leon: { l: 0, s: ['我只會煎的東西。……不過，今天煎得很認真。', '……贏了？等一下，再算一次。我怕是算錯了。', '輸得很服氣。下次，教我怎麼不要煎焦。'] },
  liv: { l: 0, s: ['我把花瓣放進去了！評審會不會也覺得它很漂亮？', '哇！大家聽到了嗎，我們贏了耶！', '你的好香喔！我輸了，可是我可以吃一口嗎？'] },
  vera: { l: 0, s: ['我沒有偷看結果。……所以，現在有一點緊張。', '意外嗎？我也是。', '預言沒有寫今天的事。輸給你，我不討厭。'] },
  dune: { l: 0, s: ['鍋子。自己打的。……菜，一般。', '……鍋子，好。', '嗯。你的，好吃。'] },
  ceres: { l: 1, s: ['我做的是病人也能吃的味道。清淡，可是很用心喔。', '真的嗎？那我可以跟大家說，健康的也很好吃了！', '好厲害。這個味道，會讓人有精神呢。'] },
  dolly: { l: 1, s: ['「小布說它是副主廚！」……我、我是主廚。', '「贏了贏了！」……小布，小聲一點。……我也很開心。', '「輸了……」……可是，有人說好吃。這樣就夠了。'] },
  xilo: { l: 1, s: ['山上的菜只有一個調味料，叫肚子餓。今天評審都沒吃早餐吧？', '哈哈，看吧！回驛站我可以講一整年。', '輸了。那我吃光你的，不過分吧？'] },
  ewan: { l: 1, s: ['每一塊我都切成兩公分。請您不要笑，這是我唯一的優點。', '……是我贏了嗎？抱歉，我剛才走到隔壁的攤子去了。', '您的擺盤是歪的，卻剛剛好。我要好好想一想。'] },
  barton: { l: 2, s: ['牛奶是今天早上擠的。別的，不用多說。', '材料好，就贏一半。', '……好手藝。改天，拿去給我的牛聞一聞。'] },
  mia: { l: 2, s: ['葛爺爺教過我一道。今天，我不會讓你的喔。', '嘿嘿，老員工也是有兩下子的！', '輸給自己的老闆，好像也很光榮呢。'] },
  ruby: { l: 2, s: ['廚房是我的舞台，今天連廣場也是！放馬過來！', '這就是五年湯勺的實力！明天照樣教你！', '你什麼時候偷練的！……不行，今天回去我要再煮一鍋！'] },
};
const CON = (() => {
  const X = () => UI._x, nm = v => (VIL[v] || STAFF[v]).name, fc = v => VIL[v] ? 'face_' + v : 'face_w_' + v, uses = k => RECIPES.filter(r => isDish(r.id) && ITEMS[r.id].cat !== '失敗品' && r.need[k]), jn = j => GUEST.known(JUDGE[j].v) ? GUESTS[JUDGE[j].v].name : GUESTS[JUDGE[j].v].job;
  const inSe = (k, d) => { const c = k.slice(3), s = seaOf(d); return CROPS[c] ? CROPS[c].se.includes(s) : TREES[c] ? TREES[c].se === s : !/truffle|spring|amber/.test(k); };
  /* 決定這一週的題目：過了比賽日就出下一題，一週前就知道 */
  function cur() {
    if (S.ct && S.ct.d >= S.day) return S.ct; const o = S.ct || {}, d = nextCon(S.day), all = [...new Set(RECIPES.filter(r => isDish(r.id)).flatMap(r => Object.keys(r.need)))].filter(k => uses(k).length >= 2 && k !== o.k && inSe(k, d)), kn = all.filter(k => uses(k).filter(r => COOK.known(r.id)).length >= 2), k = pickOne(kn.length ? kn : all.filter(q => uses(q).some(r => Object.keys(r.need).length === 1)).concat(all.slice(0, 1)));
    const U = uses(k), Kn = U.filter(r => COOK.known(r.id)), js = Object.keys(JUDGE).filter(j => (Kn.length ? Kn : U).some(JUDGE[j].ok) && (U.length < 3 || !U.every(JUDGE[j].ok))), j = pickOne(js.length ? js : Object.keys(JUDGE).filter(q => U.some(JUDGE[q].ok)));
    const who = l => { const L = Object.keys(RIVAL).filter(v => RIVAL[v].l === l && (v === 'mia' || (VIL[v] ? S.met[v] : S.staff[v])) && !(o.o || []).includes(v)); return pickOne(L.length ? L : Object.keys(RIVAL).filter(v => RIVAL[v].l === l && !['xilo', 'ewan', 'ruby'].includes(v))); };
    return S.ct = { d, k, j, o: [who(0), who(1), who(2)], u: o.u || {}, st: o.st || 0, w: o.w || 0, n: o.n || 0, ch: o.ch };
  }
  const live = () => { const c = cur(); return c.d === S.day && S.min >= CON_AT[0] && S.min < CON_AT[1]; }, host = () => ['popo', 'dolly', 'barton', 'liv', 'leon'].find(v => S.met[v] && S.mate !== v && !DATING.at(v)) || '';
  const at = v => conDay(S.day) && live() && host() === v ? 'town' : '', is = v => !!at(v) && !!WORLD && WORLD.mapId === 'town';
  function spawn(W) {
    if (W.mapId !== 'town' || !conDay(S.day) || W.cine || W.pend || S.wed) return; if (!W.cdeco || W.cdeco.w !== W.M) { const c = cur(); if (S.min < CON_AT[1]) deco(W, c); W.cdeco = { w: W.M }; } if (!live()) return; const v = host(); if (!v || W.npcs.some(o => o.v === v && o.con)) return;
    const i = W.npcs.findIndex(o => o.v === v); if (i >= 0) W.npcs.splice(i, 1).forEach(o => [o.spr, o.sh, o.mk].forEach(q => q.destroy())); const p = { x: CON_PL.cast[0] * T, y: CON_PL.cast[1] * T }, q = W.bad(p.x, p.y) || Math.hypot(p.x - W.p.x, p.y - W.p.y) < 50 ? W.kidSpot(p, 2) || p : p; W.npc(v, [q.x / T, q.y / T]); W.npcs[W.npcs.length - 1].con = 1;
  }
  /* 會場：彩旗、寫著這週食材的牌子 */
  function deco(W, c) { [[12.2, 11.6], [15, 11], [17.6, 11.6]].forEach(([x, y]) => { const s = W.add.image(x * T, y * T - 110, W.tex('o_flags')).setDepth(y * T + 400); s.setScale(2.7 * T / s.width); }); const x = 14.9 * T, y = 12.7 * T, b = W.add.image(x, y, W.tex('o_cboard')).setOrigin(.5, 1).setDepth(y); b.setScale(1.5 * T / b.width); const i = W.add.image(x, y - b.displayHeight * .66, W.tex(c.k)).setDepth(y + 1); i.setScale(40 / Math.max(i.width, i.height)); }
  const say = (t, c) => { const v = host() || 'popo'; UI.say(VIL[v].name, 'face_' + v, t, c, '每週料理比賽'); };
  const info = c => `<div class="info">${ico(c.k)}<p><b>指定食材：${ITEMS[c.k].name}</b><br>評審是${jn(c.j)}，${JUDGE[c.j].t}</p></div>`;
  function open(v) {
    if (!is(v)) return false; const c = cur(), done = c.r != null; say(done ? c.r ? '今天的冠軍就是你！下週的題目，早上會寫在通知裡。' : '辛苦了！輸贏不重要，大家吃飽最重要。下週再來！' : v === 'popo' ? `歡迎來到風鈴鎮料理比賽！這週的主角是，${ITEMS[c.k].name}！食材由本人贊助……一點點！` : `今天是料理比賽。這週的食材是${ITEMS[c.k].name}，要參加嗎？`,
      [{ t: done ? '今天已經比過了' : '參加比賽', main: 1, wide: 1, off: done, fn: pickRival }, { t: '怎麼算分？', fn: rule }, { t: '聊別的事', fn: () => NPC.open(v, 1) }, { t: '離開', fn: UI.close }]); return true;
  }
  const RULE = [['味道', 40, '料理越高級、做過越多次，分數越高'], ['主題', 25, '食材種類越少，主角越明顯'], ['新鮮感', 20, '很久沒拿來比賽的料理分數高'], ['評審口味', 15, '合評審的口味就滿分']];
  function rule() { const { show, head, btn } = X(); show(head('比賽怎麼算分') + `<ul class="gls">${RULE.map(([a, n, t]) => `<li><b>${a}</b>　最高 ${n} 分<br><small>${t}</small></li>`).join('')}</ul><p class="mut">每 7 天一次，10:00 到 17:00 在廣場。遇到節日就延後一天。贏了以後，那道料理會變成冠軍料理，一週內在餐廳賣貴三成。</p><div class="row">${btn('知道了', 'close', 'g')}</div>`); }
  function pickRival() { const c = cur(), { show, head, li, sm, btn } = X(); show(head('要跟誰對決？') + info(c) + `<div class="list">${c.o.map((v, i) => li(fc(v), '', `${nm(v)}<em class="od ${i === 2 ? 'now' : ''}">${CON_LV[i][0]}</em>`, sm(qt(RIVAL[v].s[0])) + sm(`贏了：${giftText(CON_LV[i][2])}，餐廳評價 +${CON_LV[i][3]}`), btn('對決', 'conr:' + i, 'g'))).join('')}</div>`); }
  let ri = 0; const dishes = c => uses(c.k).filter(r => has(r.id) > 0), fresh = (c, k) => c.u[k] == null ? 20 : Math.min(20, 5 + Math.floor((S.day - c.u[k]) / 7) * 3);
  function choose(i) {
    ri = +i; const c = cur(), { show, head, btn } = X(), L = dishes(c), J = JUDGE[c.j]; show(head(`對手：${nm(c.o[ri])}`) + info(c) + `<h3>要端哪一道？</h3>${L.length ? `<div class="list">${L.map(r => X().li(r.id, has(r.id), ITEMS[r.id].name, `<span class="tg">${J.ok(r) ? '<i class="ok">合評審口味</i>' : ''}${c.u[r.id] == null ? '<i class="ok">第一次參賽</i>' : fresh(c, r.id) < 14 ? '<i>最近比過</i>' : ''}${S.book && S.book[r.id] >= 8 ? '<i class="ok">拿手</i>' : ''}</span>`, btn('端上去', 'cong:' + r.id, 'g'))).join('')}</div>` : `<p>背包裡沒有用${ITEMS[c.k].name}做的料理。回家用爐灶做一道，17:00 以前再來。</p><p class="mut">可以做：${uses(c.k).filter(r => COOK.known(r.id)).map(r => ITEMS[r.id].name).join('、') || '試試把' + ITEMS[c.k].name + '和別的食材一起放進鍋子'}</p>`}<div class="row">${btn('換對手', 'conb')}</div>`);
  }
  /* 我的分數：[味道, 主題, 新鮮感, 評審口味] */
  const score = (c, k) => { const r = RECIPES.find(q => q.id === k), n = Object.keys(r.need).length; return [Math.min(40, Math.round(8 + ITEMS[k].price * .1 + Math.min(9, (S.book && S.book[k] || 0) * .9) + Math.min(6, lv('cook') * .6) + rnd(0, 3))), [25, 25, 20, 17, 15][n] || 15, fresh(c, k), JUDGE[c.j].ok(r) ? 15 : 5]; };
  function foe(c, i) { const t = Math.min(97, CON_LV[i][1] + Math.min(9, c.w * .4) + rnd(-4, 4)), cap = [40, 25, 20, 15], o = cap.map(m => clamp(Math.round(m * t / 100 + rnd(-1.5, 1.5)), 1, m)), L = uses(c.k), J = L.filter(JUDGE[c.j].ok), k = pickOne(i === 2 && J.length ? J : L).id; return { o, k }; }
  const qt = t => /^「/.test(t) ? t : `「${t}」`;   // 朵莉的台詞自己帶引號
  const sum = l => l.reduce((a, b) => a + b, 0);
  function submit(k) {
    const c = cur(); if (!live() || c.r != null || !has(k)) return; const i = ri, v = c.o[i], me = score(c, k), F = foe(c, i), a = sum(me), b = sum(F.o), win = a >= b; take(k); c.u[k] = S.day; c.r = win ? 1 : 0; c.n++; S.min = Math.min(S.min + 40, 1435); const G = win ? { ...CON_LV[i][2] } : { coin: 80 }; let x = '';
    if (win) { c.w++; c.st++; S.rep = (S.rep || 0) + CON_LV[i][3]; c.ch = { k, d: S.day + 7 }; if (c.st % 3 === 0) { G.coin += 500; G.it_bless = (G.it_bless || 0) + 1; x = `${c.st} 連勝！獎品加倍送`; } } else c.st = 0; for (const q in G) give(q, G[q]); if (VIL[v] && S.met[v]) love(v, 40);
    count('con'); if (win) { count('conw'); if (i === 2) count('conh'); } exp('cook', win ? 10 : 6); exp('social', 3); save(); UI.hud(); UI.tick();
    const { btn } = X(), show = (h, o) => SHOW.cook({ item: c.k, k, fk: F.k, me, foe: F.o, v, name: nm(v), j: JUDGE[c.j].v, jn: jn(c.j), win }, () => { X().show(h, o); if (win) { SFX.win(); FAIR.boom(['gold', 'pink', 'blue']); } else SFX.ok(); }), side = (f, n, d, l, t, w) => `<div class="cs ${w ? 'win' : ''}">${ico(f)}<b>${n}</b>${ico(d)}<small>${ITEMS[d].name}</small><strong>${t}</strong></div>`;
    show(`<div class="dawn con"><p>每週料理比賽　${ITEMS[c.k].name}</p><h2>${win ? '獲勝！' : '差一點點'}</h2><div class="vs">${side('face_hero', called('{n}'), k, me, a, win)}<em>對</em>${side(fc(v), nm(v), F.k, F.o, b, !win)}</div><ul class="bars">${RULE.map(([n, m], q) => `<li><i>${me[q]}</i><span class="l"><u style="width:${me[q] / m * 100}%"></u></span><b>${n}</b><span class="r"><u style="width:${F.o[q] / m * 100}%"></u></span><i>${F.o[q]}</i></li>`).join('')}</ul><p class="q">${nm(v)}：${qt(called(RIVAL[v].s[win ? 2 : 1]))}</p><ul><li>得到${giftText(G)}${win ? `，餐廳評價 +${CON_LV[i][3]}` : ''}</li>${x ? `<li>${x}</li>` : ''}${win ? `<li>${ITEMS[k].name}成為冠軍料理，一週內餐廳售價多三成</li>` : ''}</ul><div class="row">${btn('好', 'conx', 'g xl')}</div></div>`, { lock: 1 });
  }
  function acts(a) { a.conr = i => { SFX.ok(); choose(i); }; a.conb = () => pickRival(); a.cong = k => submit(k); a.conx = () => UI._x.close(1); }
  function night(R) { const c = cur(), n = c.d - S.day; if (!n) R.notes.unshift(`今天 10:00 到 17:00 是料理比賽，食材是${ITEMS[c.k].name}，評審${JUDGE[c.j].t}`); else if (n === 1) R.notes.push(`明天是料理比賽，帶一道用${ITEMS[c.k].name}做的料理到廣場`); else if (S.day > 7 && conDay(S.day - 1)) R.notes.push(`下次料理比賽的食材是${ITEMS[c.k].name}`); }
  return {
    cur, live, host, at, is, spawn, open, acts, night, score, foe, submit, choose, uses,
    goal() { if (!conDay(S.day) || S.min >= CON_AT[1] || !host()) return ''; const c = cur(); return c.r != null ? '' : `<b>料理比賽</b>${live() ? '廣場' : '10:00 廣場'}，用${ITEMS[c.k].name}做的料理`; },
    champ: k => { const h = S.ct && S.ct.ch; return h && h.k === k && h.d >= S.day ? 1.3 : 1; },
    html() { const c = cur(), h = c.ch && c.ch.d >= S.day ? c.ch : null; return `<h3>每週料理比賽<small>${c.d === S.day ? '今天 10:00 到 17:00，廣場' : dateText(c.d) + '，廣場'}</small></h3>${info(c)}<p class="mut">${c.d === S.day && c.r != null ? c.r ? '今天獲勝了。' : '今天比過了，下週再來。' : `可以帶：${uses(c.k).filter(r => COOK.known(r.id)).map(r => ITEMS[r.id].name).join('、') || '還沒學會用它做的料理'}`}　贏過 ${c.w} 次${c.st > 1 ? `，${c.st} 連勝中` : ''}</p>${h ? `<p class="mut">冠軍料理${ITEMS[h.k].name}售價多三成，到${dateText(h.d)}。</p>` : ''}`; },
  };
})();
def('o_cboard', 150, 170, 1, c => { ln(c, [[34, 150], [58, 60]], '#6b4226', 11); ln(c, [[116, 150], [92, 60]], '#6b4226', 11); sh(c, p => { p.rect(14, 12, 122, 100); }, '#8a5a34', { lw: 6 }); sh(c, p => { p.rect(25, 23, 100, 78); }, '#fbf1d6', { lw: 4 }); });
