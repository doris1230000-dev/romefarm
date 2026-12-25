/* 收藏冊和成就：在手冊裡打開。
   S.hv 收成過的作物和水果、S.tm 捕捉過的魔物、S.ab 每一頁領到第幾個獎勵、S.ac 成就（1 達成、2 領過獎） */
"use strict";
const ACH = {
  farm: ['農場', [['第一次收成', '收成 1 次作物', () => S.stat.harvest, 1, { coin: 50 }], ['有模有樣的農夫', '收成 100 次', () => S.stat.harvest, 100, { coin: 500 }], ['大地的朋友', '收成 500 次', () => S.stat.harvest, 500, { coin: 2000, it_bless: 2 }], ['千次的汗水', '收成 1500 次', () => S.stat.harvest, 1500, { coin: 5000, it_bless: 3 }], ['一片果園', '種滿 4 棵果樹', () => Object.keys(S.trees || {}).length, 4, { coin: 800 }], ['好大的田', '把農田擴建到最大', () => S.fd, 3, { coin: 3000, it_bless: 2 }], ['名產', '有一種作物升到 10 級', () => Math.max(0, ...Object.keys(CROPS).map(cropLv)), 10, { coin: 2000, it_bless: 1 }]]],
  adv: ['冒險', [['踏出第一步', '打倒 10 隻魔物', () => S.stat.kill, 10, { it_red: 2 }], ['森林的常客', '打倒 100 隻魔物', () => S.stat.kill, 100, { coin: 800, it_bless: 1 }], ['守護者', '打倒 500 隻魔物', () => S.stat.kill, 500, { coin: 3000, it_bless: 2 }], ['百戰百勝', '打倒 1500 隻魔物', () => S.stat.kill, 1500, { coin: 8000, it_bless: 4 }], ['野豬王讓路', '打敗野豬王', () => S.kills.king, 1, { coin: 500 }], ['驅散暗影', '打敗暗影狼王', () => S.kills.shade, 1, { coin: 1500, it_bless: 1 }], ['有伴同行', '捕捉 1 隻魔物', () => S.stat.tame, 1, { it_snack: 3 }], ['熱鬧的小屋', '捕捉 12 隻魔物', () => S.stat.tame, 12, { coin: 1200, it_snack: 10 }], ['神兵利器', '有一把武器強化到 +5', () => Math.max(0, ...Object.values(S.up || {})), 5, { coin: 1500, it_bless: 1 }], ['採集高手', '在野外採集 200 次', () => S.stat.gather, 200, { coin: 1000 }], ['心意相通', '有一隻夥伴把招式練到極意', () => Math.max(0, ...S.pets.map(p => PETM.rank(p))), 3, { coin: 2000, it_snack: 10 }]]],
  town: ['小鎮', [['你好，風鈴鎮', '認識 8 位居民', () => Object.keys(S.met).filter(v => S.met[v]).length, 8, { coin: 200 }], ['好幫手', '完成 10 件委託', () => S.stat.req, 10, { coin: 600 }], ['大家都找你', '完成 50 件委託', () => S.stat.req, 50, { coin: 3000, it_bless: 2 }], ['知心好友', '有一位居民到 10 顆心', () => Math.max(0, ...Object.keys(S.met).map(v => VIL[v] ? hearts(v) : 0)), 10, { coin: 1500, it_bless: 1 }], ['說好的約會', '約會 1 次', () => S.stat.date, 1, { it_frose: 1 }], ['甜蜜的日常', '約會 20 次', () => S.stat.date, 20, { coin: 2000, it_frose: 3 }], ['我們的家', '結婚', () => S.spouse ? 1 : 0, 1, { coin: 2000, it_bless: 2 }], ['第三張椅子', '家裡多了一個孩子', () => kidNamed() ? 1 : 0, 1, { coin: 2000, it_milk: 5 }], ['小夜的好朋友', '和小夜到 10 顆心', () => wolfH(), 10, { coin: 1500, it_bless: 1 }]]],
  fest: ['節日', [['湊熱鬧', '參加 1 次節日活動', () => S.stat.fair, 1, { coin: 200 }], ['一起逛', '和喜歡的人逛 1 次節日', () => S.stat.walk, 1, { it_frose: 1 }], ['掌聲響起', '拿到 1 面金牌', () => S.stat.gold, 1, { coin: 500 }], ['整年都過節', '九個節日都參加過', () => Object.keys(S.medal || {}).length, 9, { coin: 3000, it_bless: 3 }], ['金牌收藏家', '拿到 8 種金牌', () => Object.keys(S.medal || {}).filter(k => k !== 'f9' && S.medal[k] === 4).length, 8, { coin: 8000, it_bless: 5 }]]],
  shop: ['餐廳', [['開張大吉', '餐廳營業 1 次', () => S.stat.open, 1, { coin: 100 }], ['老字號', '餐廳營業 60 次', () => S.stat.open, 60, { coin: 3000, it_bless: 2 }], ['說到做到', '完成 5 張特別訂單', () => S.stat.ord, 5, { coin: 600 }], ['使命必達', '完成 40 張特別訂單', () => S.stat.ord, 40, { coin: 4000, it_bless: 3 }], ['傳說中的餐廳', '餐廳升到 10 級', () => starOf(), 10, { coin: 8000, it_bless: 5 }], ['小富翁', '身上有 50000 元', () => S.coin, 50000, { it_bless: 3 }]]],
};
const ALB = (() => {
  const dates = v => DATING.LIST.filter(s => s.dv === v && S.sc[s.id]).length;
  /* 每一頁：l 有哪些、has 拿到了沒、g 一半和全部的獎勵 */
  const PAGE = {
    crop: { n: '作物', l: () => Object.keys(CROPS), ic: k => 'it_' + k, nm: k => CROPS[k].name, has: k => (S.hv || {})[k], tip: k => k === 'frose' || CROPS[k].fl ? '種子在花店' : CROPS[k].se.map(s => SEASON[s]).join('、'), g: [{ coin: 800 }, { coin: 3000, it_bless: 2 }] },
    tree: { n: '水果', l: () => Object.keys(TREES), ic: k => 'it_' + k, nm: k => TREES[k].name, has: k => (S.hv || {})[k], tip: () => '種果樹', g: [{ coin: 400 }, { coin: 1500, it_bless: 1 }] },
    dish: { n: '料理', l: () => DISHES.map(d => d.id), ic: k => k, nm: k => ITEMS[k].name, has: k => COOK.known(k), tip: () => '試試不同食材', g: [{ coin: 1000 }, { coin: 5000, it_bless: 3 }] },
    mob: { n: '打倒過', l: () => Object.keys(MOBS).filter(k => !MOBS[k].tale), ic: k => 'mob_' + k, nm: k => MOBS[k].name, has: k => S.kills[k], tip: () => '還沒遇過', g: [{ coin: 1000 }, { coin: 4000, it_bless: 2 }] },
    pet: { n: '夥伴', l: () => Object.keys(MOBS).filter(k => !MOBS[k].tale && !MOBS[k].boss && MOBS[k].pet), ic: k => 'mob_' + k, nm: k => MOBS[k].name, has: k => (S.tm || {})[k], tip: () => '還沒捕捉', g: [{ coin: 1500, it_snack: 5 }, { coin: 6000, it_bless: 3 }] },
    date: { n: '約會', l: () => Object.keys(DATE_S).flatMap(v => Object.keys(DATE_S[v]).map(k => `dt_${v}_${k}`)), ic: k => 'face_' + k.split('_')[1], nm: k => S.sc[k] ? DATING.LIST.find(s => s.id === k).t : DATE_PL[k.split('_')[2]].n.replace('的', ''), has: k => S.sc[k], tip: () => '還沒去過', g: [{ coin: 3000, it_bless: 2 }, { coin: 9000, it_bless: 5 }] },
    fest: { n: '獎牌', l: () => FEST.map(f => f.id).filter(k => FAIRS[k]), ic: k => 'md_' + ((S.medal || {})[k] || 0), nm: k => FEST.find(f => f.id === k).name, has: k => (S.medal || {})[k], tip: k => { const a = FEST.find(f => f.id === k).at; return `${SEASON[a[0]]} ${a[1]} 日`; }, g: [{ coin: 1500, it_bless: 1 }, { coin: 5000, it_bless: 3 }] },
  };
  const all = () => Object.keys(ACH).flatMap(c => ACH[c][1].map((a, i) => ({ id: c + i, t: a[0], x: a[1], v: () => Math.floor(a[2]() || 0), n: a[3], g: a[4] }))), got = p => PAGE[p].l().filter(k => PAGE[p].has(k)).length, need = p => { const n = PAGE[p].l().length; return [Math.ceil(n / 2), n]; }, stage = p => (S.ab || {})[p] || 0, can = p => stage(p) < 2 && got(p) >= need(p)[stage(p)];
  /* 舊存檔：從出貨、背包、田裡、養過的魔物補回紀錄 */
  function fix() {
    if (!S.hv) { S.hv = {}; const c = k => { if (CROPS[k] || TREES[k]) S.hv[k] = S.hv[k] || 1; }; for (const o of [S.ship, S.inv, S.box]) for (const k in o || {}) if (/^it_/.test(k)) c(k.slice(3)); for (const k in S.cl || {}) if (S.cl[k]) c(k); for (const id in S.plots) if (S.plots[id].was) c(S.plots[id].was); if (S.day === 1) S.hv = {}; }
    if (!S.tm) { S.tm = {}; S.pets.forEach(p => { S.tm[p.k] = 1; }); }
    if (S.sk) for (const k in S.sk) if (/^dish_/.test(k)) { (S.sold = S.sold || {})[k] = (S.sold[k] || 0) + (+S.sk[k] || 0); delete S.sk[k]; }   // 有一版把賣出的份數記錯地方
    if (!S.ac) { S.ac = {}; check(1); }
  }
  function check(quiet) { if (!S || !S.ac) return; for (const a of all()) if (!S.ac[a.id] && a.v() >= a.n) { S.ac[a.id] = 1; if (!quiet) { UI.toast(`成就「${a.t}」達成！到手冊的收藏冊領獎`, 1); SFX.win(); } } }
  const n = () => S.ac ? Object.values(S.ac).filter(q => q === 1).length + Object.keys(PAGE).filter(can).length : 0;
  let pg = 'ach';
  function open(p, keep) {
    fix(); check(1); if (p) pg = p; const { show, head, btn, li, sm, tabs } = UI._x; let h = '';
    if (pg === 'ach') { const A = all(), d = A.filter(a => S.ac[a.id]).length; h = `<div class="rep"><i style="width:${d / A.length * 100}%"></i><span>達成 ${d} / ${A.length}</span></div>` + Object.keys(ACH).map(c => `<h3>${ACH[c][0]}</h3><div class="list ach">${ACH[c][1].map((_, i) => { const a = A.find(q => q.id === c + i), s = S.ac[a.id] || 0, v = Math.min(a.n, a.v()); return `<div class="li ${s === 2 ? 'done' : ''}"><div class="tx"><b>${a.t}</b>${sm(a.x + (s ? '' : `（${v} / ${a.n}）`))}${sm('獎勵：' + giftText(a.g))}</div>${s === 1 ? btn('領獎', 'alba:' + a.id, 'g') : s === 2 ? '<em class="od">已領</em>' : ''}</div>`; }).join('')}</div>`).join(''); }
    else { const P = PAGE[pg], L = P.l(), g = got(pg), N = need(pg), s = stage(pg); h = `<div class="rep"><i style="width:${g / L.length * 100}%"></i><span>${g} / ${L.length}</span></div><div class="row">${s >= 2 ? '<p class="mut">這一頁的獎勵都領完了。</p>' : `<p class="mut">收集 ${N[s]} 種：${giftText(P.g[s])}</p>${btn('領獎', 'albp:' + pg, 'g', !can(pg))}`}</div><div class="dex alb">${L.map(k => { const o = P.has(k); return `<div class="${o ? '' : 'no'}">${ico(P.ic(k))}<b>${o || pg === 'date' || pg === 'fest' ? P.nm(k) : '？？？'}</b><small>${o ? pg === 'fest' ? RANK[S.medal[k] - 1] : pg === 'mob' ? `打倒 ${S.kills[k]}` : pg === 'date' ? VIL[k.split('_')[1]].name : '' : P.tip(k)}</small></div>`; }).join('')}</div>`; }
    const dot = p => (p === 'ach' ? Object.values(S.ac).includes(1) : can(p)) ? '<u class="dot"></u>' : ''; show(head('收藏冊') + tabs([['ach', '成就' + dot('ach')], ...Object.keys(PAGE).map(k => [k, PAGE[k].n + dot(k)])], pg, 'alb').replace('class="tabs"', 'class="tabs wrap"') + h + `<div class="row">${btn('回手冊', 'albx')}</div>`, { keep });
  }
  function acts(a) {
    a.alb = p => { SFX.step(); open(p || 'ach'); }; a.albx = () => UI.bag();
    a.alba = id => { const q = all().find(z => z.id === id); if (S.ac[id] !== 1) return; S.ac[id] = 2; for (const k in q.g) give(k, q.g[k]); SFX.coin(); save(); UI.hud(); UI.toast(`收到${giftText(q.g)}`); open(0, 1); };
    a.albp = p => { if (!can(p)) return; const s = stage(p), g = PAGE[p].g[s]; (S.ab = S.ab || {})[p] = s + 1; for (const k in g) give(k, g[k]); SFX.win(); save(); UI.hud(); UI.toast(`收到${giftText(g)}`, 1); open(0, 1); };
  }
  return { open, acts, fix, check, n, PAGE, all, got };
})();
/* 獎牌：0 還沒有、1 參加、2 銅、3 銀、4 金 */
['#cbb992', '#b9d3b0', '#c98a5a', '#cfd6df', '#f3c544'].forEach((col, i) => def('md_' + i, 96, 96, .6, c => { sh(c, poly([[30, 8], [48, 8], [56, 44], [38, 50]]), i ? '#d8503f' : '#b7a98a', { lw: 5 }); sh(c, poly([[66, 8], [48, 8], [40, 44], [58, 50]]), i ? '#4f86b8' : '#c7ba9b', { lw: 5 }); sh(c, el(48, 62, 25), col, { lw: 6 }); if (i) sh(c, poly(Array.from({ length: 10 }, (_, q) => { const a = -1.571 + q * .6283, r = q % 2 ? 6 : 14; return [48 + Math.cos(a) * r, 62 + Math.sin(a) * r]; })), '#fff6d8', { lw: 3 }); }));
