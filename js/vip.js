/* 指名貴客：美食評論家和旅行貴族，先寄信說哪天來，指定一道料理和想要的裝潢氣氛。
   S.vp：{ d 哪天來, v 誰, k 指定料理, m 氣氛代號, n 氣氛要多少, r 招待結果 0～3（還沒來是 undefined）, on 已經進門 }
   S.vn 下一封信最早哪天寄、S.vr 每位的紀錄 { n 來過幾次, g 大滿足幾次 }、S.vb 美食專欄的效果到哪一天 */
"use strict";
const VIPS = {
  v_crit: { name: '方先生', job: '美食評論家', star: 3, base: 400, moods: ['charm', 'light', 'wood', 'sweet', 'green'],
    letter: '「聽說貴店的料理值得走一趟。我會準時到，請不用特別準備……不，還是準備一下好了。」',
    hi: ['我是方某。不用緊張，照平常的樣子就好。', '又來打擾了。筆記本，我換了新的。', '今天，我只帶了筆和肚子。'],
    no: '沒有{d}嗎？那就請主廚推薦吧。', say: ['嗯……這一頁，我先空著。下次再寫。', '有用心的地方，我記下來了。', '好店。我會多寫半頁。', '這家店，請大家排隊也要來。'],
    end: ['「今天，我就不寫了。不是不好，是我相信你們能更好。下次，請讓我把筆拿出來。」', '「味道裡有誠意，可是還差一點點。我寫了三行，剩下的，等下次。」', '「很好的一頓晚餐。我少寫了一個缺點，因為回到家才想起來。」', '「我寫了二十年的評論，今天第一次忘記做筆記。……這篇專欄，標題已經想好了：風鈴鎮，有一盞值得繞路的燈。」'], gone: '「等候也是料理的一部分。今天這一道，有點太長了。」' },
  v_noble: { name: '伊莎小姐', job: '旅行貴族', star: 5, base: 800, moods: ['grand', 'grand', 'light', 'green', 'charm2'],
    letter: '「我正在旅行，下一站是風鈴鎮。請替我留一張桌子。不需要紅毯……有的話，也很好。」',
    hi: ['晚安。管家在外面等，我說今天要自己走進來。', '又見面了。這條路，我現在不用看地圖。', '不用行禮。今天，我是客人。'],
    no: '沒有{d}呀？那，你最喜歡哪一道？', say: ['謝謝你們。下次，我再來看看。', '很溫馨的一餐。我會記得。', '比宮廷的晚宴，還要好吃。', '這樣的晚上，我想帶回家。'],
    end: ['「旅行就是這樣，不是每一站都剛剛好。……可是門口的鈴聲很好聽，我會再來。」', '「我吃得很開心。只是心裡想的那個畫面，還差一點點。」', '「家裡的餐桌有二十公尺長，說話要用喊的。今天這張小桌子，我很喜歡。」', '「我去過十一個國家，每一站都寄明信片回家。今天這張，我只寫了一句：『我找到了，不用再找了。』」'], gone: '「馬車在等我了。真可惜，香味都聞到了。」' },
};
/* 氣氛：v 目前多少、n 至少要多少、t 說明。用擺在店裡的家具來算 */
const VMOOD = (() => {
  const cnt = l => S.room.filter(f => l.includes(f.k)).length, set = (n, x, base, l) => ({ n, base, t: q => `擺 ${q} 件${x}`, v: () => cnt(l) });
  return {
    green: set('綠意', '盆栽、花台或花箱', 3, ['planter', 'flowerbox', 'veggie', 'plant', 'plant2', 'plant3', 'l_planter', 'l_leaf', 'l_orchid', 'l_palm', 's_planter', 's_desk', 'g_log', 'g_fern', 'g_desk', 'm_planter', 'm_palm', 'm_desk']),
    light: set('溫暖的燈光', '燈柱、星燈花台或點蠟燭的桌子', 2, ['table_lamp', 'lamp', 'banner', 'l_candle', 's_candle', 'g_candle', 'm_candle', 'm_map', 'm_dine', 'm_planter']),
    wood: set('木頭和酒桶的味道', '木桶、酒架、吧台或餐櫃', 2, ['barrel', 'cask', 'winerack', 'winebar', 'shelf', 'hutch', 'l_bar', 's_cask', 's_wine', 's_fence', 's_bench', 'g_bench', 'm_bench', 'm_shelf']),
    sweet: set('麵包店的香味', '麵包桌、蛋糕櫃、果醬架或烤窯', 2, ['bread', 'cakes', 'jars', 'oven', 'l_cake', 'l_oven', 's_cake', 's_bread']),
    grand: { n: '貴族氣派', base: 3, t: q => `換上「貴族餐廳」裝潢，或擺 ${q} 件高級家具`, v: () => skinOn('rm') === 'rl' ? 9 : S.room.filter(f => FURN[f.k].lux).length },
    charm: { n: '漂亮的店', base: 14, up: 4, t: q => `餐廳氣氛 ${q} 以上`, v: () => charm() },
    charm2: { n: '高雅的店', base: 25, up: 5, t: q => `餐廳氣氛 ${q} 以上`, v: () => charm() },
  };
})();
const VIP = (() => {
  const now = () => S.vp && S.vp.r == null && S.vp.d >= S.day ? S.vp : null, today = () => { const p = now(); return p && p.d === S.day ? p : null; }, rec = v => (S.vr || {})[v] || { n: 0, g: 0 };
  const moodOk = p => VMOOD[p.m].v() >= p.n, dishOk = p => has(p.k) > 0 || canMake(RECIPES.find(r => r.id === p.k)), whenT = p => p.d === S.day ? '今天晚上' : p.d === S.day + 1 ? '明天晚上' : `${dateText(p.d)}晚上`;
  /* 寄信：餐廳 3 級、會做四道料理以後開始 */
  function invite() {
    const st = starOf(), D = DISHES.filter(d => COOK.known(d.id) && RECIPES.some(r => r.id === d.id)).sort((a, b) => a.price - b.price); if (st < 3 || D.length < 4 || (S.stat.open || 0) < 5) return null;
    const vs = Object.keys(VIPS).filter(v => st >= VIPS[v].star), last = S.vp && S.vp.v, v = pickOne(vs.length > 1 ? vs.filter(q => q !== last) : vs), V = VIPS[v], L = v === 'v_noble' ? D.slice(Math.floor(D.length / 2)) : D.slice(Math.floor(D.length / 4)), old = S.vp && S.vp.k, P = L.filter(d => d.id !== old), m = pickOne(V.moods), M = VMOOD[m];
    return S.vp = { d: S.day + 2, v, k: pickOne(P.length ? P : L).id, m, n: M.base + (M.up ? M.up * Math.max(0, st - V.star) : st >= 8 ? 1 : 0) };
  }
  /* 換日：沒開店就改天再約；時間到了寄下一封 */
  function night(R) {
    const p = S.vp; if (p && p.d < S.day) { if (p.r == null) R.notes.push(`昨天餐廳沒有招待${VIPS[p.v].name}，對方說改天再來`); if (!S.vn || S.vn <= p.d) S.vn = p.d + rint(3, 5); }
    if (!now() && S.day >= (S.vn || 0)) { const q = invite(); if (q) { const V = VIPS[q.v]; R.notes.unshift(`收到${V.job}${V.name}的信：後天晚上會來，想吃${ITEMS[q.k].name}，喜歡${VMOOD[q.m].n}`); return; } }
    const q = now(); if (q) { const V = VIPS[q.v], l = [dishOk(q) ? '' : `還沒準備${ITEMS[q.k].name}`, moodOk(q) ? '' : `還要${VMOOD[q.m].t(q.n)}`].filter(Boolean).join('、'); R.notes.unshift(`${q.d === S.day ? '今晚' : '明晚'}${V.job}${V.name}會來${l ? '。' + l : '，都準備好了'}`); }
  }
  const row = (ok, t, x) => `<li class="${ok ? 'ok' : ''}"><b>${ok ? '✓' : '☆'}</b> ${t}<small>${x}</small></li>`;
  function html() {
    const { li, sm } = UI._x, p = now(), st = starOf(); let h = '<h3>指名貴客</h3>';
    if (p) { const V = VIPS[p.v], M = VMOOD[p.m], v = Math.min(M.v(), p.n); h += `<div class="list">${li(p.v, '', `${V.name}<em class="od ${p.d === S.day ? 'now' : ''}">${whenT(p)}</em>`, sm(V.job) + sm(V.letter))}</div><ul class="gls vq">${row(dishOk(p), `指定料理：${ITEMS[p.k].name}`, has(p.k) ? '做好的會自動留一份' : dishOk(p) ? '食材夠，點餐後可以現做' : '還缺食材，或先在家裡做好')}${row(moodOk(p), `喜歡的氣氛：${M.n}`, `${M.t(p.n)}（現在 ${v}）`)}${row(0, '不要讓客人等太久', '帶位、點餐、上菜都快一點。現做又完美起鍋，獎勵多一半')}</ul>`; }
    else h += `<p class="mut">${st < 3 ? '餐廳 3 級以後，美食評論家會來。5 級以後，旅行貴族也會來。' : S.vp && S.vp.d === S.day && S.vp.r != null ? '今天的貴客已經招待好了。過幾天會收到新的信。' : '現在沒有預約的貴客。過幾天早上，會收到信。'}</p>`;
    const L = Object.keys(VIPS).filter(v => rec(v).n); if (L.length) h += `<div class="list">${L.map(v => li(v, '', VIPS[v].name, sm(VIPS[v].job) + sm(`來過 ${rec(v).n} 次，大滿足 ${rec(v).g} 次`))).join('')}</div>`; if ((S.vb || 0) >= S.day) h += `<p class="mut">美食專欄刊出來了：餐廳收入多 20%，到${dateText(S.vb)}。</p>`; return h;
  }
  /* 點餐：有指定的料理就點它 */
  function want(W, g) { const p = g.q; p.on = 1; const L = W.avail(), ok = ORD.free(p.k) > 0 || canMake(RECIPES.find(r => r.id === p.k)); if (ok) return p.k; if (L.length) W.remark(g, { hi: 1, t: VIPS[p.v].no.replace('{d}', ITEMS[p.k].name) }); return null; }
  const marks = g => { const p = g.q, f = g.sat.reduce((a, b) => a + b, 0) / g.sat.length; return { dish: g.want === p.k, mood: moodOk(p), fast: f >= .5 }; }, grade = g => Object.values(marks(g)).filter(Boolean).length;
  const review = g => { const n = grade(g); return { s: n + 2, t: VIPS[g.v].say[n] }; };
  /* 裝潢禮物：大滿足的時候送一件，優先送還沒有的 */
  function present(v) { const own = k => (S.furn[k] || 0) + S.room.filter(f => f.k === k).length, L = Object.keys(FURN).filter(k => !FURN[k].home && !FURN[k].g && FURN[k].t !== 'wall' && (v === 'v_noble' ? FURN[k].lux : !FURN[k].lux && FURN[k].cost >= 150)), n = L.filter(k => !own(k)); const k = pickOne(n.length ? n : L); S.furn[k] = (S.furn[k] || 0) + 1; return k; }
  function judge(W, g) {
    const p = g.q, V = VIPS[p.v], m = marks(g), n = grade(g), sv = W.sv, k = V.base * (1 + starOf() * .15) * [.25, .6, 1.2, 2][n] * (g.perf ? 1.5 : 1), c = Math.round(k / 10) * 10, G = { coin: c }, rp = [0, 4, 8, 15][n] + (g.perf ? 3 : 0); if (n >= 2) G.it_bless = n - 1; p.r = n; for (const q in G) give(q, G[q]); sv.rep += rp;
    const R = (S.vr = S.vr || {})[p.v] = { n: rec(p.v).n + 1, g: rec(p.v).g + (n === 3 ? 1 : 0) }; count('vg'); let x = ''; if (n === 3) { count('vgg'); const f = present(p.v); x = `還送來一件「${FURN[f].n}」，放在餐廳倉庫。`; if (p.v === 'v_crit') { S.vb = S.day + 3; x += '美食專欄會讓接下來三天的餐廳收入多 20%。'; } }
    S.vn = S.day + rint(4, 6); sv.vr = `${V.name}：${['下次再加油', '還不錯', '很滿意', '大滿足'][n]}，${giftText(G)}`; n >= 2 ? SFX.win() : SFX.ok(); save(); UI.hud(); const ok = (a, t) => `<span class="vk ${a ? 'ok' : ''}">${a ? '✓' : '✗'} ${t}</span>`;
    UI.say(V.name, p.v, `${V.end[n]}<br>${ok(m.dish, '指定料理')}${ok(m.mood, VMOOD[p.m].n)}${ok(m.fast, '招待速度')}${g.perf ? ok(1, '完美起鍋') : ''}<br><small>收到${giftText(G)}，評價 +${rp}。${x}</small>`, [{ t: '謝謝光臨', main: 1, fn: UI.close }], V.job); return R;
  }
  function gone(W, g) { const p = g.q, V = VIPS[p.v]; if (p.r != null) return; p.r = 0; (S.vr = S.vr || {})[p.v] = { n: rec(p.v).n + 1, g: rec(p.v).g }; S.vn = S.day + rint(4, 6); W.sv.vr = `${V.name}等不及離開了`; save(); UI.toast(`${V.name}：${V.gone}`, 1); }
  return {
    now, today, night, html, want, judge, gone, review, grade, invite, moodOk, dishOk, rec, dot: () => !!now(),
    hold: k => { const p = now(); return p && !p.on && p.k === k ? 1 : 0; }, hi: g => { const V = VIPS[g.v]; return rec(g.v).n ? pickOne(V.hi.slice(1)) : V.hi[0]; },
    boost: () => (S.vb || 0) >= S.day ? 1.2 : 1, goal: () => { const p = today(); return p && S.opened !== S.day ? `<b>貴客</b>今晚${VIPS[p.v].name}會來，想吃${ITEMS[p.k].name}` : ''; },
  };
})();
