/* 今天的事：每天鎮上發生一件事（消息）、三個小目標、現在可以做的事。點左上角的提示就會打開。
   S.nw：今天的消息 { d 哪一天, t 種類, v 誰, m 地圖, x y 位置, k 魔物或東西, n 幾個, c 報酬, s 0 還沒 1 撿到了 2 完成 }
   S.dg：今天的小目標 { d 哪一天, l [[種類, 幾個]], b 開始時的數字, ok 完成的, all 三個都做完 }；S.dgs：全部做完過幾天 */
"use strict";
const NEWS_TX = {
  /* lost [掉的東西, 圖, 還回去時說的話]；want 想要東西時說的話；got 收到時說的話；visit 來農場玩時說的話 */
  leon: { lost: ['學生名冊', 'it_talis', '……就是這本。每個名字，都是學生自己寫的。謝謝你。'], want: '今天的練習需要這個。幫個忙。', got: '數量剛好。學生們會高興的。', visit: '巡邏經過。……不，是特地來的。這個給你。' },
  liv: { lost: ['小花鏟', 'it_wood', '啊！是我的小鏟子！你在哪裡找到的？謝謝你！'], want: '我想布置窗台，可是還差一點東西！', got: '哇，好漂亮！你看，窗台馬上變得不一樣了！', visit: '我來看你的田！大家都長得好有精神喔！這個送你！' },
  vera: { lost: ['觀星筆記', 'it_starfur', '……你翻開了嗎？沒有？其實，看了也沒關係。'], want: '調藥還差一味。星星說，你有。', got: '嗯。星星沒有騙我。', visit: '風往這裡吹，我就跟著來了。……這個，順路帶的。' },
  ceres: { lost: ['繃帶包', 'it_wool', '太好了！裡面有我摺好的小花。謝謝你跑這一趟！'], want: '診所的材料快用完了，可以幫我一下嗎？', got: '有這些就安心了。你也要記得休息喔。', visit: '我來看看你有沒有好好喝水！這個給你，要用喔。' },
  dune: { lost: ['小鐵鎚', 'it_ore', '……我的鎚子。找了一早上。……謝謝。'], want: '鋪子。缺這個。', got: '嗯。好的東西。', visit: '……來看看。柵欄。沒有壞。……這個，給你。' },
  popo: { lost: ['帳本', 'it_talis', '我的帳本！你沒看到誰欠我錢吧？……看到了？那也沒關係！'], want: '有客人急著要這個！我出好價錢！', got: '成交！跟你做生意最開心了！', visit: '送貨上門！這個是免費的！對，免費！你沒聽錯！' },
  barton: { lost: ['牛鈴', 'it_bellbit', '花花的鈴鐺。……沒有它，她走路都不對勁。多謝。'], want: '牧場要用。有的話，勻一點給我。', got: '好。都是好東西。', visit: '路過。看看你的田。……長得不錯。這個你拿去。' },
  dolly: { lost: ['小布的帽子', 'it_doll', '「我的帽子！」……小布說，牠好想它。謝謝你。'], want: '……想做新的東西。還差一點點。', got: '……好多。夠做兩個了。一個，會送你。', visit: '……我、我自己走過來的。這個，給你。' },
  ewan: { lost: ['摺尺', 'it_wood', '我的尺！沒有它，我連直線都沒有把握。非常感謝你。'], want: '新家具還差一些材料。請問，你手邊有嗎？', got: '數量正確，品質也很好。謝謝你。', visit: '午安。我本來要去港口。……既然到了，請收下這個。' },
  xilo: { lost: ['嚮導的哨子', 'it_bellbit', '找到啦？我用嘴巴吹了一早上，嘴唇都麻了。謝了。'], want: '驛站的庫存見底了。你有的話，救我一下。', got: '夠了夠了。這次的粥，看得到料。', visit: '下山走走。聽說有人的田比山路還漂亮，我來驗收。這個給你。' },
};
const DGOAL = {
  harvest: ['收成 {n} 格作物', 8], sow: ['播種 {n} 格', 6], cook: ['做 {n} 道料理', 3], gather: ['在野外採集 {n} 次', 6],
  kill: ['打倒 {n} 隻魔物', 10], tough: ['打倒 {n} 隻戴皇冠的強壯魔物', 1], chest: ['打開 {n} 個寶箱', 1], mzd: ['在星落迷宮往下走 {n} 層', 2],
  talk: ['和 {n} 位居民聊天', 4], gift: ['送出 {n} 份禮物', 2], serve: ['餐廳送出 {n} 道料理', 10], goal: ['完成 {n} 個餐廳的今晚目標', 2],
};
const TODAY = (() => {
  const town = () => Object.keys(NEWS_TX).filter(v => S.met[v] && v !== S.spouse && v !== S.mate && v !== S.wed && !!npcAt0(v));
  const npcAt0 = v => v === 'xilo' ? xiHere() && xiTown() : 1;
  const strong = m => { const h = MAPS[m].hard || 0; return h <= 0 || power() >= h * .75; }, wild = () => AREAS.filter(strong).filter(m => m !== 'deepwood' ? m !== 'under' || did('shade') > 0 : did('king') > 0);
  const started = () => !S.wed && (S.q >= 4 || S.day >= 5) && !!S.sc.m1;
  const seaItem = R => { const l = Object.keys(CROPS).filter(k => CROPS[k].se.includes(seaOf()) && !CROPS[k].fl).map(k => 'it_' + k).concat('it_mushroom', 'it_herb', 'it_wood', 'it_ore', 'it_gel'); return l[Math.floor(R() * l.length)]; };
  /* 今天的消息：五種輪流，五天內不重複 */
  function news() {
    if (!S || !started()) return null; if (S.nw && S.nw.d === S.day) return S.nw;
    const R = rng(S.day * 97 + 31), pick = l => l[Math.floor(R() * l.length)], B = rng(Math.floor(S.day / 5) * 41 + 7), l = ['rare', 'lost', 'chest', 'want', 'visit']; R(); R(); B(); B();
    for (let i = 4; i; i--) { const j = Math.floor(B() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } let t = l[S.day % 5]; const who = town(); if (!who.length && ['lost', 'want', 'visit'].includes(t)) t = 'chest'; if (t === 'visit' && S.wx === 'storm') t = 'want'; if (!who.length && t === 'want') t = 'chest';
    const w = { d: S.day, t, s: 0 }; if (['lost', 'want', 'visit'].includes(t)) w.v = pick(who); const foe = m => livesIn(m).filter(k => !MOBS[k].boss && !MOBS[k].calm && k !== 'fox'); if (['rare', 'lost', 'chest'].includes(t)) w.m = pick(wild().filter(m => t !== 'rare' || foe(m).length)); if (t === 'rare') w.k = pick(foe(w.m));
    if (t === 'want') { w.k = seaItem(R); w.n = 3 + Math.floor(R() * 3); w.c = Math.round(Math.max(80, ITEMS[w.k].sell * w.n * 2.5) / 10) * 10; } if (t === 'visit') w.k = pick(['it_red', 'it_honey', 'it_truffle', 'it_ore', 'it_blue', 'it_homemap']);
    return S.nw = w;
  }
  const at = v => { const w = news(); return !!w && w.t === 'visit' && w.v === v && w.s < 2 && S.min < 840; };
  const left = w => w && w.s < 2 && !(w.t === 'visit' && S.min >= 840);
  const text = w => { const n = w.v && VIL[w.v].name, m = w.m && MAPS[w.m].name; return { rare: () => `${m}出現了亮晶晶的${MOBS[w.k].name}`, lost: () => w.s ? `把${NEWS_TX[w.v].lost[0]}拿回去給${n}` : `${n}在${m}弄丟了${NEWS_TX[w.v].lost[0]}`, chest: () => `有人在${m}看到一個寶箱`, want: () => `${n}急著要${ITEMS[w.k].name} ×${w.n}`, visit: () => `${n}來農場找你，14:00 以前都在` }[w.t](); };
  const more = w => ({ rare: '打倒牠會掉很多錢和一顆祝福礦石。小地圖上有星星。', lost: w.s ? '本人在風鈴鎮等你。' : '小地圖上有星星，去撿起來還給本人。', chest: '小地圖上有星星，只有今天。', want: `今天交給本人，報酬 ${w.c} 元。你現在有 ${has(w.k)} 個。`, visit: '到農場找本人說說話。' })[w.t];
  function won(w, t) { w.s = 2; count('news'); save(); UI.quest(); if (t) UI.toast(t, 1); }

  /* 進地圖時把東西放出來；位置挑原本就有魔物走動的地方，一定走得到 */
  function spawn(W) {
    const w = news(); W.star = null; if (!w || W.cine || W.sv) return;
    if (w.t === 'visit') { if (W.mapId === 'farm' && at(w.v) && !W.npcs.some(o => o.v === w.v)) { const p = { x: 14.5 * T, y: 15.4 * T }, q = W.bad(p.x, p.y) ? W.kidSpot(p, 2.5) || p : p; W.npc(w.v, [q.x / T, q.y / T]); } return; }
    if (w.m !== W.mapId || w.s) return;
    if (w.x == null || W.bad(w.x * T, w.y * T)) { const st = W.M.start, l = W.mobs.filter(m => !m.D.boss && !m.D.tale && !W.bad(m.hx, m.hy) && Math.hypot(m.hx / T - st.x, m.hy / T - st.y) > 8 && !W.M.acts.some(a => Math.hypot(a.x - m.hx / T, a.y - m.hy / T) < 3)); if (!l.length) return; const m = pickOne(l); let q = [m.hx, m.hy];
      /* 要撿的東西離魔物遠一點，才不會被擋住點不到 */
      if (w.t !== 'rare') { const n = (x, y) => Math.min(...W.mobs.map(o => Math.hypot(o.hx - x, o.hy - y))); let b = n(...q); for (let i = 0; i < 60; i++) { const a = Math.random() * 6.283, r = rnd(1, 4) * T, x = m.hx + Math.cos(a) * r, y = m.hy + Math.sin(a) * r; if ([[0, 0], [40, 0], [-40, 0], [0, 40], [0, -40]].some(([e, f]) => W.bad(x + e, y + f)) || !W.los(m.hx, m.hy, x, y) || W.M.acts.some(c => Math.abs(c.x * T - x) < 2 * T && c.y * T - y > -T && c.y * T - y < 4 * T)) continue; const d = n(x, y); if (d > b) { b = d; q = [x, y]; } } }
      w.x = +(q[0] / T).toFixed(1); w.y = +(q[1] / T).toFixed(1); }
    const x = w.x, y = w.y; W.star = [x, y];
    if (w.t === 'rare') { const b = W.mkMob(w.k, x * T, y * T, { hp: 3, dmg: 1.25, s: 1.35, coin: 8, exp: 5, pre: '亮晶晶的', set: { gold: 1 } }); W.mobs.push(b); W.gold = b; return; }
    const box = w.t === 'chest', key = box ? 'o_chest' : NEWS_TX[w.v].lost[1], o = box ? W.put(key, x * T, y * T) : W.add.image(x * T, y * T, W.tex(key)).setDepth(y * T); if (!box) o.setScale(DEFS[key].s / DEFS[key].res * 1.1).setOrigin(.5, .9);
    const a = { x, y, star: 1, r: 1.4, hit: [x - .7, y - 1, 1.4, 1.4], fn: () => {
      if (w.s) return; W.star = null; W.M.acts = W.M.acts.filter(q => q !== a);
      if (box) { o.setTexture(W.tex('o_chest2')); WILDS.loot([{ coin: 260, it_bless: 1 }, { it_crystal: 1, it_red: 2 }, { it_truffle: 1, coin: 150 }, { it_bless: 1, it_ore: 5 }], x, y); return won(w); }
      o.destroy(); w.s = 1; SFX.ok(); save(); UI.quest(); UI.toast(`撿到${NEWS_TX[w.v].lost[0]}了，回風鈴鎮還給${VIL[w.v].name}`, 1);
    } }; W.M = { ...W.M, acts: [...W.M.acts, a] };
  }
  /* 亮晶晶的東西偶爾閃一下，遠遠就看得到 */
  function tick(W) { if (!W.star) return; if (W.gold && W.mobs.includes(W.gold)) W.star = [W.gold.x / T, W.gold.y / T]; const [x, y] = W.star; if (Math.hypot(x * T - W.p.x, y * T - W.p.y) < 11 * T && Math.random() < .5) W.part('fx_glow', x * T + rnd(-34, 34), y * T - rnd(0, 60), 0, -26, .7, .16); }
  function gold(W) { const w = news(), g = W.gold; W.star = W.gold = null; if (g) { W.drop('coin', g.x, g.y, 180); W.drop('it_bless', g.x, g.y, 1); } if (w && w.t === 'rare' && w.s < 2) won(w, '亮晶晶的魔物被你找到了！'); }
  const is = v => { const w = news(); return !!w && w.v === v && w.s < 2 && (w.t === 'lost' ? w.s === 1 : w.t === 'want' ? has(w.k) >= w.n : at(v)); };
  /* 對話選單最上面 */
  function talk(v, c, menu) {
    const w = news(); if (!w || w.v !== v || w.s > 1) return; const X = NEWS_TX[v], top = (t, fn) => c.unshift({ t, wide: 1, main: 1, fn });
    if (w.t === 'lost' && w.s) top(`把${X.lost[0]}還給${VIL[v].name}`, () => { love(v, 45); give('coin', 120); won(w, '收到謝禮 120 元'); SFX.win(); menu(X.lost[2]); });
    if (w.t === 'want') { if (has(w.k) >= w.n) top(`交出${ITEMS[w.k].name} ×${w.n}（${w.c} 元）`, () => { take(w.k, w.n); give('coin', w.c); love(v, 40); won(w, `收到 ${w.c} 元`); SFX.register(); menu(X.got); }); else c.unshift({ t: `想要${ITEMS[w.k].name} ×${w.n}（你有 ${has(w.k)}）`, wide: 1, fn: () => menu(X.want) }); }
    if (at(v)) top('你怎麼來了？', () => { give(w.k); love(v, 30); won(w, `收到${ITEMS[w.k].name}`); SFX.love(); menu(X.visit); });
  }

  /* ---------- 三個小目標：田裡和廚房一個、野外一個、鎮上和餐廳一個 ---------- */
  const val1 = k => k === 'talk' ? Object.keys(S.talk).length : k === 'gift' ? Object.keys(S.gift).length : did(k);
  function goals() {
    if (!S || !started()) return null; if (S.dg && S.dg.d === S.day) return S.dg;
    const R = rng(S.day * 61 + 17); R(); R(); const pick = l => l[Math.floor(R() * l.length)], met = Object.keys(VIL).filter(v => S.met[v]).length, crop = Object.values(S.plots).filter(p => p.c).length, big = S.sc.m7 ? 1.5 : 1;
    const l = [pick(['cook', 'gather', 'sow', ...(crop >= 8 ? ['harvest', 'harvest'] : [])]), pick(['kill', 'kill', ...(power() >= 6 && did('king') ? ['tough', 'chest', 'mzd'] : [])]), pick([...(met >= 4 ? ['talk'] : []), ...(met >= 2 ? ['gift'] : []), ...(did('serve') ? ['serve', 'goal'] : [])].concat(met < 2 && !did('serve') ? ['serve'] : []))];
    return S.dg = { d: S.day, l: l.map(k => [k, DGOAL[k][1] > 3 && k !== 'talk' ? Math.round(DGOAL[k][1] * big) : DGOAL[k][1]]), b: Object.fromEntries(l.map(k => [k, k === 'talk' || k === 'gift' ? 0 : did(k)])), ok: [], all: 0 };
  }
  const now1 = (G, i) => Math.min(G.l[i][1], Math.max(0, val1(G.l[i][0]) - G.b[G.l[i][0]])), nameG = ([k, n]) => DGOAL[k][0].replace('{n}', n), pay = () => 40 + starOf() * 10;
  const GIFT = [{ it_red: 2, it_blue: 2 }, { it_bless: 1 }, { it_homemap: 1, it_honey: 1 }, { it_ore: 6, it_wood: 6 }, { it_truffle: 1 }, { it_snack: 3 }, { it_bless: 2, coin: 500 }], gift = () => GIFT[(S.dgs || 0) % 7];
  function check() {
    const G = goals(); if (!G || !WORLD || WORLD.cine) return; G.l.forEach((g, i) => { if (G.ok.includes(i) || now1(G, i) < g[1]) return; G.ok.push(i); S.coin += pay(); SFX.win(); UI.toast(`小目標完成：${nameG(g)}，得到 ${pay()} 元`, 1); });
    if (!G.all && G.ok.length === 3) { G.all = 1; const g = gift(); for (const k in g) give(k, g[k]); S.dgs = (S.dgs || 0) + 1; UI.toast(`今天的小目標都做完了！得到${giftText(g)}`, 1); }
  }

  /* ---------- 現在可以做的事 ---------- */
  function todo() {
    const L = [], add = (p, t) => L.push([p, t]), nm = v => VIL[v].name;
    [DATING, FAIR, CON, VIP].forEach(q => { const g = q.goal(); if (g) add('ui_bag', g.replace(/<\/b>/, '：').replace(/<[^>]*>/g, '')); });
    const e = erNow(); if (e) add('face_' + e.v, STORY.goal().replace(/<\/b>/, '：').replace(/<[^>]*>/g, ''));
    Object.keys(VIL).filter(v => S.met[v] && NPC.born(v) && !S.gift[v]).forEach(v => add('face_' + v, `今天是${nm(v)}的生日，去送禮物`));
    Object.keys(VIL).filter(v => S.met[v] && STORY.nextOf(v)).slice(0, 3).forEach(v => add('face_' + v, `${nm(v)}好像有話想說，去找本人`));
    if (S.sd !== S.day) { const s = SIDE.find(x => !S.sc[x.id] && MAPS[x.on] && (!x.if || x.if())); if (s) add('ui_bag', `${MAPS[s.on].name}好像有什麼動靜，過去看看`); }
    S.rq.filter(reqReady).forEach(r => add('face_' + r.v, `「${r.t}」準備好了，交給${nm(r.v)}`)); if (ORD.n()) add('dish_soup', `有 ${ORD.n()} 張特別訂單可以交`);
    const P = Object.values(S.plots), rp = P.filter(p => p.c && !p.x && p.g >= CROPS[p.c].days).length, dry = P.filter(p => p.c && !p.x && !p.w && p.g < CROPS[p.c].days).length; if (rp) add('it_strawberry', `田裡有 ${rp} 格可以收成`); if (dry) add('ui_can', `田裡有 ${dry} 格還沒澆水`);
    EAST.todo(add); ROAM.todo(add); if (S.ar && S.ar.lv && cupDay(S.day) && ARENA.cups().some(ARENA.open1)) add('u_cup1', '今天是競技場的盃賽日，到微風草原北邊報名'); if (S.pets.some(p => bagN(p))) add('it_egg', '魔物小屋有東西可以收'); if (S.rq.length < 2 && Object.keys(VIL).some(v => S.met[v] && reqOf(v))) add('ui_bag', '鎮上的告示板有新的委託'); if (S.opened !== S.day) add('dish_soup', S.min < OPEN_AT ? `${Math.floor(OPEN_AT / 60)}:00 以後可以開餐廳` : '餐廳可以開店了');
    return L;
  }
  /* 慢慢來的目標 */
  function long() {
    const L = [], star = starOf(), nx = STARS[star]; if (nx) L.push(`餐廳升到 ${star + 1} 星（評價 ${S.rep || 0} / ${nx}）`);
    L.push(!did('king') ? '打敗低語森林最深處的野豬王' : !did('shade') ? '挑戰遺跡深處的暗影狼王' : !did('yeti') ? '找到霜白山道的冰冠洞窟，挑戰裡面的頭目' : !did('golem') ? '繞到熔岩坑道右上角的岩漿池後面，挑戰裡面的頭目' : '');
    if (S.sc.m1) L.push((S.mz || {}).b ? `星落迷宮走到第 ${(Math.floor(S.mz.b / 5) + 1) * 5} 層（最深到過第 ${S.mz.b} 層）` : '到微風草原東邊、池塘的上方，看看星落迷宮'); const v = Object.keys(VIL).filter(q => S.met[q] && q !== S.spouse).map(q => { const s = TALE[q] && STORY.talesOf(q).find(x => !S.sc[x.id]); return s && s.h > hearts(q) ? [q, s.h, s.h - (S.f[q] || 0) / 100] : null; }).filter(Boolean).sort((a, b) => a[2] - b[2])[0]; if (v) L.push(`和${VIL[v[0]].name}變熟到 ${v[1]} 顆心，會有新的故事`);
    L.push(ARENA.nextGoal(), EAST.goal()); return L.filter(Boolean);
  }
  const hint = () => { const m = STORY.nextMain(); return m ? (typeof m.hint === 'function' ? m.hint() : m.hint) : ''; };
  function rest() { const G = goals(), w = news(); return (left(w) ? 1 : 0) + (G ? 3 - G.ok.length : 0); }
  /* 左上角：沒有更要緊的事時顯示這個 */
  function line() { if (!started()) return ''; const w = news(), G = goals(); if (left(w)) return `<b>消息</b>${text(w)}`; const i = [0, 1, 2].find(i => !G.ok.includes(i)); return i != null ? `<b>小目標</b>${nameG(G.l[i])}<i>${now1(G, i)}/${G.l[i][1]}</i>` : hint() ? `<b>故事</b>${hint()}` : `<b>今天</b>小目標都做完了`; }
  const tail = () => started() ? `<em>今天的事${rest() ? `　還有 ${rest()} 件` : '　都做完了'}</em>` : '';
  function open(keep) {
    const { show, head, li, sm } = UI._x, w = news(), G = goals(), m = STORY.nextMain(), row = ([p, t]) => li(p, '', t, ''); if (!G) return UI.toast('先跟著左上角的目標走走看');
    show(head('今天的事') + `<h3>故事</h3><div class="info"><p><b>${m ? m.t : '主線看完了'}</b><br>${m ? hint() : '可以多找居民聊聊，看看每個人的故事。'}</p></div>`
      + (w ? `<h3>今天的消息</h3><div class="list">${li(w.v ? 'face_' + w.v : w.t === 'rare' ? 'it_bless' : 'fx_coin', '', w.s > 1 ? '今天的事解決了' : left(w) ? text(w) : `${VIL[w.v].name}已經回鎮上了`, sm(left(w) ? more(w) : '明天又會有新的消息。'))}</div>` : '')
      + `<h3>今天的小目標<small>${G.ok.length} / 3</small></h3><ul class="gls">${G.l.map((g, i) => `<li>${G.ok.includes(i) ? '✓' : '○'} ${nameG(g)}　${G.ok.includes(i) ? g[1] : now1(G, i)}/${g[1]}</li>`).join('')}</ul><p class="mut">一個 ${pay()} 元。${G.all ? '今天三個都做完了，明天有新的。' : `三個都做完，再送${giftText(gift())}。`}</p>`
      + `<h3>現在可以做</h3><div class="list">${todo().map(row).join('')}</div><h3>慢慢來的目標</h3><ul class="gls">${long().map(t => `<li>${t}</li>`).join('')}</ul>`, { keep });
  }
  const night = R => { const w = news(); if (w) R.notes.unshift(text(w)); };
  return { strong, news, at, is, talk, spawn, tick, gold, goals, check, line, tail, open, night, todo, long, left, text };
})();
