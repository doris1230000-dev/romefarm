/* 特別訂單：客人先預約幾份料理，期限內做好交出去，價錢比店裡高。
   S.ord：手上的訂單 { v 誰, k 料理, n 幾份, d 最晚哪一天, c 報酬, r 評價, g 小禮物, t 原因 }；S.ordt { d 今天, l 已經接過的編號 } */
"use strict";
const ORD_TX = {
  leon: ['夜間訓練結束以後，要給學生們補體力。', '巡邏隊的晚餐。……我說過我請客。'], liv: ['花店要招待常客！大家邊吃邊看花！', '我想辦一個只有朋友的小野餐！'], vera: ['觀星會要準備點心。……會來幾個人，我已經知道了。', '有一位老朋友要來。他嘴很挑。'], ceres: ['有幾位病人說，想吃一點有味道的東西。', '診所值夜班的時候，大家都會餓。'],
  dune: ['鋪子。趕工。……大家要吃飯。', '做好一批貨了。請大家。'], popo: ['我要帶去隔壁鎮賣！……不是，是帶去送禮！', '跟老客戶談生意，肚子飽了才好講價！'], barton: ['牧場來了幾個幫手，不能讓人家餓著。', '以前的老夥伴，要來看我的牛。'], dolly: ['小布的生日會。客人……會有很多。', '娃娃的茶會。真的可以吃的那種。'],
  xilo: ['帶團上山，這次的客人說不想吃我的粥。……我懂。', '山友聚會。我負責帶路，你負責讓大家想來。'], ewan: ['新家具完成了，想請試坐的客人吃點東西。', '木工學徒們的慰勞餐。請分成一樣多。'],
  g_1: ['明天要去探險！冒險隊需要很多補給！'], g_2: ['……想帶去學校，跟大家一起吃。'], g_3: ['讀書會的點心，就拜託您了。'], g_4: ['老朋友要來下棋。……普通的就好。'], g_5: ['鄰居的孩子們要來玩，總要有點好吃的。'],
};
const ORD = (() => {
  const MAX = 3, list = () => S.ord = S.ord || [], hold = k => list().reduce((a, o) => a + (o.k === k ? o.n : 0), 0), free = k => Math.max(0, has(k) - hold(k) - VIP.hold(k));
  /* 今天的新訂單：照日子決定，重開遊戲不會變 */
  function offers() {
    const R = rng(S.day * 131 + 17), pick = l => l[Math.floor(R() * l.length)], out = []; R(); R(); let D = DISHES.filter(d => COOK.known(d.id)); if (D.length < 4) D = D.concat(DISHES.filter(d => d.lv < 1 && !D.includes(d))); const st = starOf(), who = Object.keys(ORD_TX).filter(v => !VIL[v] || S.met[v]), used = [];
    for (let i = 0, N = st >= 5 ? 3 : 2; i < N; i++) { const d = pick(D.filter(q => !used.includes(q.id)).length ? D.filter(q => !used.includes(q.id)) : D), v = pick(who.filter(q => !used.includes(q))), n = 2 + Math.floor(R() * (2 + Math.min(4, st / 2))), dy = 1 + Math.floor(R() * 3), m = 1.5 + R() * .4 + (dy === 1 ? .3 : 0), bl = R() < .12 + st * .03; used.push(d.id, v); const o = { v, k: d.id, n, d: S.day + dy, c: Math.round(d.price * n * m * starPay() / 10) * 10, r: 2 + Math.ceil(n / 2), t: pick(ORD_TX[v]) }; if (bl) o.g = 'it_bless'; out.push(o); }
    return out;
  }
  const taken = () => S.ordt && S.ordt.d === S.day ? S.ordt.l : [], ready = o => has(o.k) >= o.n, left = o => o.d === S.day ? '今天要交' : `還有 ${o.d - S.day} 天`, who = o => VIL[o.v] ? VIL[o.v].name : GUEST.known(o.v) ? GUESTS[o.v].name : '預約的客人';
  function html() {
    const { li, sm, btn } = UI._x, info = o => sm(`${ITEMS[o.k].name} ×${o.n}`) + sm(`報酬 ${o.c} 元，評價 +${o.r}${o.g ? '，' + itemName(o.g) + '×1' : ''}`), t = taken(), L = offers();
    return `<h3>接下的訂單<small>${list().length} / ${MAX}</small></h3><div class="list">${list().map((o, i) => li(o.k, `${Math.min(has(o.k), o.n)}/${o.n}`, `${who(o)}<em class="od ${o.d === S.day ? 'now' : ''}">${left(o)}</em>`, info(o), btn(ready(o) ? '交出' : '準備中', 'ordg:' + i, 'g', !ready(o)))).join('') || '<p class="mut">還沒有接訂單。</p>'}</div><h3>今天的預約<small>明天會換新的</small></h3><div class="list">${L.map((o, i) => t.includes(i) ? '' : li(o.k, '', `${who(o)}<em class="od">${o.d - S.day} 天內</em>`, sm(`「${o.t}」`) + info(o), btn('接下', 'ordt:' + i, 'g', list().length >= MAX))).join('') || '<p class="mut">今天的預約都接完了。</p>'}</div><p class="mut">先在家裡的爐灶把料理做好，放在背包裡就能交。答應的份數會自動留下來，開店時不會賣掉。過期沒交，評價會少 3。</p>`;
  }
  function take_(i) { const o = offers()[i]; if (!o || list().length >= MAX || taken().includes(+i)) return; S.ordt = { d: S.day, l: taken().concat(+i) }; list().push(o); SFX.ok(); save(); UI.toast(`接下訂單：${ITEMS[o.k].name} ×${o.n}，${o.d - S.day} 天內交`); }
  function give_(i) { const o = list()[i]; if (!o || !ready(o)) return; take(o.k, o.n); S.ord.splice(i, 1); give('coin', o.c); if (o.g) give(o.g, 1); S.rep = (S.rep || 0) + o.r; if (VIL[o.v] && S.met[o.v]) love(o.v, 40); count('ord'); exp('cook', 4); SFX.register(); save(); UI.hud(); UI.toast(`${who(o)}收到了！得到 ${o.c} 元${o.g ? '和' + itemName(o.g) : ''}，評價 +${o.r}`, 1); }
  function night(R) { const late = list().filter(o => o.d < S.day); if (late.length) { S.ord = S.ord.filter(o => o.d >= S.day); S.rep = Math.max(0, (S.rep || 0) - 3 * late.length); late.forEach(o => R.notes.unshift(`${who(o)}預約的${ITEMS[o.k].name}沒有準時交，評價 -3`)); } list().filter(o => o.d === S.day).forEach(o => R.notes.push(`今天要交${who(o)}的${ITEMS[o.k].name} ×${o.n}${ready(o) ? '，已經準備好了' : ''}`)); }
  return { html, free, hold, night, take: take_, give: give_, offers, list, n: () => list().filter(ready).length };
})();
