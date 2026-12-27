/* 居民：個性、對話、送禮、委託（依賴）、約會、結婚。日常台詞在 talk.js，個人故事在 tale.js */
"use strict";
/* day / eve：白天與傍晚的位置（小鎮格子座標） */
const VIL = {
  leon: { name: '里昂', job: '學校教官', love: 1, day: [7.6, 12.2], eve: [12, 16.4], like: ['dish_bakedpotato', 'dish_pizza', 'dish_gratin', 'it_tusk', 'it_red', 'it_orange', 'it_milk', 'it_fblue', 'it_frose'], best: ['dish_soup'],
    hi: '新來的農場主人？我是教官里昂。森林裡有魔物，空手進去太危險了。' },
  liv: { name: '莉芙', job: '花店主人', love: 1, day: [12.2, 23.4], eve: [17.6, 16.4], like: ['it_pearl', 'it_coral', 'dish_strawcake', 'dish_smoothie', 'it_tomato', 'it_herb', 'it_cucumber', 'it_doll', 'it_cherry', 'it_strawberry', 'it_wildberry', 'it_firis', 'it_frose', 'it_fdaisy'], best: ['it_berry', 'dish_pancake'],
    hi: '你好！我是花店的莉芙。農場又有人住了，土壤一定很高興。' },
  vera: { name: '薇拉', job: '天氣魔法師', love: 1, day: [17.8, 23.4], eve: [16.6, 14], like: ['dish_cheesecake', 'dish_glowstew', 'it_gel', 'it_blue', 'it_herb', 'it_peach', 'it_pumpkin', 'it_icedust', 'it_plume', 'it_flav', 'it_frose', 'it_fblue'], best: ['it_mushroom', 'dish_soup'],
    hi: '我是薇拉，負責看管天氣祭壇。想換個天氣的話，可以來找我。' },
  ceres: { name: '賽絲', job: '診所服事', love: 1, day: [23.2, 23.4], eve: [18.6, 13.4], like: ['it_seastar', 'it_scallop', 'dish_peachtart', 'dish_custard', 'dish_fruittea', 'it_cucumber', 'it_herb', 'it_egg', 'it_milk', 'it_apple', 'it_doll', 'it_spring', 'it_fdaisy', 'it_frose', 'it_flav'], best: ['dish_pancake'],
    hi: '歡迎來到小鎮，我是診所的賽絲。受傷了就來找我，不要硬撐。' },
  dune: { name: '杜恩', job: '鐵匠', love: 1, day: [6.8, 23.4], eve: [10.4, 14.8], like: ['dish_cornbread', 'dish_radishcake', 'it_ore', 'it_potato', 'it_tusk', 'it_corn', 'it_radish', 'it_shell', 'it_gear', 'it_fsun', 'it_frose'], best: ['dish_salad'],
    hi: '杜恩，打鐵的。帶材料來，我就幫你做。' },
  popo: { name: '波波', job: '旅行商人', day: [15.9, 12.2], eve: [15.9, 12.2], like: ['it_pearl', 'it_bottle', 'dish_icecream', 'dish_potatoball', 'it_wheat', 'it_cucumber', 'it_bless', 'it_doll', 'it_wool', 'it_bellbit', 'it_fgold', 'it_fsun'], best: ['dish_tomatoegg'],
    hi: '哈囉哈囉！我是波波，種子、藥水、零食樣樣有，看看不用錢！' },
  barton: { name: '巴頓', job: '牧場主人', day: [25.4, 13.1], eve: [20.6, 16.9], like: ['it_corn', 'it_wool', 'it_apple', 'dish_corn', 'dish_cornsoup', 'dish_cornbread', 'it_moss', 'it_fsun', 'it_fdaisy'], best: ['it_honeymilk', 'it_milk', 'dish_pumpkin'],
    hi: '我是巴頓，以前在東邊的草原養牛。看到雞、牛、羊，不要急著揮劍，牠們不會先動手。這包零食你拿著，靠近以後按「捕捉」。' },
  dolly: { name: '朵莉', job: '布偶裁縫', day: [9, 15.6], eve: [14.3, 16.9], like: ['it_seastar', 'it_scallop', 'it_strawberry', 'it_cherry', 'dish_toast', 'dish_strawmilk', 'dish_cookie', 'dish_strawcake', 'dish_cherrypie', 'it_snowfur', 'it_fur', 'it_fpink', 'it_fdaisy'], best: ['it_fluff', 'it_wool', 'dish_applepie'],
    hi: '……（她把布偶舉到臉前面）「你好！我是小布！她是朵莉，她會做布偶，可是她很怕生！」' },
};
/* 生日：[當天遇到時, 收到禮物時, 主角生日時] */
const HB = {
  leon: ['今天？沒什麼特別的。……你怎麼知道是我生日？', '學生只送過我卡片。……這個，我會放在桌上最看得到的地方。', '生日快樂{c}。今天的巡邏，我會多繞去你家一圈。'], liv: ['今天的花開得特別好，因為是我的生日！嘿嘿。', '哇——！我可以現在打開嗎？可以嗎？謝謝你！最喜歡了！', '生日快樂{c}！我把店裡最早開的那一朵留給你了！'],
  vera: ['我早就預見你今天會來。……因為是我的生日。', '……我沒有預見到這個。真的沒有。謝謝你。', '生日快樂{c}。今天的天氣，是我挑過最好的一天。'], ceres: ['咦，你記得我的生日？我自己都差點忘了，今天病人好多。', '等一下，我手上有藥水……好了。可以抱一下禮物嗎？謝謝你。', '生日快樂{c}！今天不准受傷，這是醫生的命令。'],
  dune: ['……生日。嗯。今天。', '……給我的？……沒收過。謝謝。', '生日。你的。鎚子今天為你敲。生日快樂{c}。'], popo: ['今天全店……不打折！但是壽星本人會對你笑！', '我賣過好多禮物，好久沒有人送我了……這個，我不賣！多少錢都不賣！', '生日快樂{c}！壽星今天可以摸我的背包三下，會帶來好運！'],
  barton: ['生日？牛不過生日，我也就不過了。……不過，今天牠們多吃了一把草。', '給我的？……風大，眼睛進沙子。謝謝。', '生日快樂{c}。今天早上，母雞下了三顆蛋，都算你的。'], dolly: ['「今天是朵莉的生日！」……小布，不要那麼大聲。', '……真的是給我的？我、我可以抱一下它嗎？謝謝你。……這句是我自己說的。', '「生日快樂{c}！」……生日快樂。我們兩個，都練習了。'],
};
/* 每位居民的三件專屬依賴 */
const REQ = {
  leon: [{ t: '試試身手', x: '森林的史萊姆變多了，去幫忙趕走 3 隻。', type: 'kill', k: 'slime', n: 3, gift: { it_red: 2, coin: 60 } }, { t: '夜裡的狼嚎', x: '灰狼靠近小鎮了，請你打倒 3 隻。', type: 'kill', k: 'wolf', n: 3, gift: { it_snack: 3, coin: 100 } }, { t: '教官的便當', x: '巡邏完想喝一碗熱湯……不勉強。', type: 'item', k: 'dish_soup', n: 1, gift: { it_bless: 1 } }],
  popo: [{ t: '進貨缺口', x: '麵包店催我要小麥，救救我！', type: 'item', k: 'it_wheat', n: 5, gift: { seed_tomato: 3, coin: 90 } }, { t: '木箱不夠用', x: '貨太多沒箱子裝，給我一些木材吧。', type: 'item', k: 'it_wood', n: 6, gift: { it_blue: 3 } }, { t: '傳說的炒蛋', x: '聽說你的蕃茄炒蛋一絕，我要兩份！', type: 'item', k: 'dish_tomatoegg', n: 2, gift: { coin: 280 } }],
  liv: [{ t: '生病的盆栽', x: '有盆花沒精神，需要森林的草藥。', type: 'item', k: 'it_herb', n: 3, gift: { seed_berry: 3 } }, { t: '蕃茄比賽', x: '我想畫蕃茄的花，借我 4 顆觀察。', type: 'item', k: 'it_tomato', n: 4, gift: { coin: 150 } }, { t: '夕陽色的藍莓', x: '外婆的食譜要用新鮮藍莓。', type: 'item', k: 'it_berry', n: 4, gift: { it_bless: 1 } }],
  vera: [{ t: '實驗材料', x: '史萊姆黏液，四份，不要搖。', type: 'item', k: 'it_gel', n: 4, gift: { it_blue: 3 } }, { t: '月光蘑菇', x: '占卜用的蘑菇，要剛採的。', type: 'item', k: 'it_mushroom', n: 5, gift: { coin: 180 } }, { t: '森林的騷動', x: '野豬王讓天氣也不安定，去讓牠冷靜。', type: 'kill', k: 'king', n: 1, gift: { it_bless: 1 } }],
  ceres: [{ t: '藥箱補給', x: '草藥快用完了，可以幫我採一些嗎？', type: 'item', k: 'it_herb', n: 4, gift: { it_red: 3 } }, { t: '清爽的病人餐', x: '病人沒什麼胃口，新鮮的小黃瓜最好了。', type: 'item', k: 'it_cucumber', n: 4, gift: { coin: 200 } }, { t: '溫暖的早餐', x: '診所的孩子說，好想吃藍莓鬆餅。', type: 'item', k: 'dish_pancake', n: 1, gift: { it_bless: 1 } }],
  dune: [{ t: '爐子餓了', x: '木材。五根。', type: 'item', k: 'it_wood', n: 5, gift: { it_ore: 4 } }, { t: '好鐵難求', x: '想試新的打法，需要礦石。', type: 'item', k: 'it_ore', n: 6, gift: { coin: 220 } }, { t: '野豬牙刀柄', x: '野豬牙當刀柄最順手，幫我找三根。', type: 'item', k: 'it_tusk', n: 3, gift: { it_bless: 1 } }],
  barton: [{ t: '草原的早餐', x: '年紀大了，彎腰撿蛋腰會痛。幫我帶六顆雞蛋來。', type: 'item', k: 'it_egg', n: 6, gift: { it_snack: 4, coin: 80 } }, { t: '史萊姆佔了水槽', x: '水槽被史萊姆當浴缸，去勸牠們走。三隻就好。', type: 'kill', k: 'slime', n: 3, gift: { it_milk: 2, coin: 120 } }, { t: '冬天的飼料', x: '玉米曬乾，牛冬天就不會瘦。五根。', type: 'item', k: 'it_corn', n: 5, gift: { it_bless: 1 } }],
  dolly: [{ t: '小布的新衣服', x: '「我要新衣服！」……需要兩團羊毛。', type: 'item', k: 'it_wool', n: 2, gift: { it_doll: 1, coin: 120 } }, { t: '紅色的顏料', x: '……草莓的紅色，染出來最漂亮。可以給我四顆嗎？', type: 'item', k: 'it_strawberry', n: 4, gift: { coin: 260 } }, { t: '最小的箱子', x: '「朵莉要做展示用的小房子！」……木材，六根。', type: 'item', k: 'it_wood', n: 6, gift: { it_bless: 1 } }],
};
const hearts = v => Math.min(10, Math.floor((S.f[v] || 0) / 100));
/* 越熟，日常互動（聊天、送禮、委託、約會）加得越慢；看故事和生日禮物（full）不隨熟悉度變慢，只打 STORY_X 折。
   同一天對同一個人加超過 DAY_FULL，後面的只算三成。每天很勤勞也要一個半季節才到 9 顆心，一般玩法約三季。REQ_LOVE：完成一件委託　BD_X：生日禮物的倍數 */
const REQ_LOVE = 60, BD_X = 3, STORY_X = .6, DAY_FULL = 60;
const SLOW = [.55, .36, .25, .17, .125, .095, .075, .06, .05, .042];
const dayLove = (v, n) => { const D = S.lvd && S.lvd.d === S.day ? S.lvd : S.lvd = { d: S.day, v: {} }, was = D.v[v] || 0, a = Math.min(n, Math.max(0, DAY_FULL - was)); D.v[v] = was + n; return a + (n - a) * .3; };
function love(v, n, full) { if (n > 0 && !full) n = dayLove(v, n); const h = hearts(v), k = n > 0 ? full ? STORY_X : SLOW[Math.min(9, h)] : 1; S.f[v] = clamp(Math.round(((S.f[v] || 0) + n * k * (1 + (lv('social') - 1) * .05) * (n > 0 && S.hat === 'hat_wreath' ? 1.2 : 1) * (n > 0 ? fest('love') : 1)) * 10) / 10, 0, 1000); if (hearts(v) > h) { UI.toast(`和${VIL[v].name}的好感變成 ${hearts(v)} 顆心`, 1); SFX.love(); } }
/* 同行冒險：各人的打法。約會在 date.js */
const MATE = {
  leon: { d: 9, cd: 1, a: 'hit', c: 0xdfeaff, job: '近身揮劍', go: '走吧，我走你旁邊。危險的時候退到我後面。' }, dune: { d: 13, cd: 1.7, a: 'hit', c: 0xffc27a, job: '重擊，打退魔物', go: '……鎚子帶了。走。' },
  vera: { d: 8, cd: 1.6, a: 'fx_fire', c: 0xffffff, job: '遠遠丟出火球', go: '今天的風向適合冒險。跟緊一點，別被我的火球嚇到。' }, liv: { d: 6, cd: 1.2, a: 'fx_ice', slow: 1.6, c: 0xffd0e8, job: '讓魔物變慢', go: '我也可以去嗎？等我一下，我帶上花粉！' },
  ceres: { d: 6, cd: 1.5, a: 'fx_glow', heal: 1, c: 0xfff2b0, job: '會幫你補血', go: '繃帶、藥水、便當都帶了。我們出發吧！' },
};
/* 可以同時和好幾位交往（S.lovers），結婚只能一位（S.wed 明天結婚、S.spouse 伴侶）。loverOf：最親近的那一位；wedOther：已經和別人結婚或訂婚 */
const lovers = () => S.lovers || [], loverOf = () => S.spouse || S.wed || lovers().slice(-1)[0] || null, isLove = v => S.spouse === v || S.wed === v || lovers().includes(v), addLove = v => { if (!isLove(v)) S.lovers = lovers().concat(v); }, wedOther = v => !!(S.spouse || S.wed) && S.spouse !== v && S.wed !== v;
const itm = (t, k) => (typeof t === 'function' ? t(k) : t).replace('{i}', itemName(k));
const canGo = v => MATE[v] && (hearts(v) >= 3 || S.spouse === v), canDate = v => MATE[v] && hearts(v) >= 4;
/* 目前能接的委託：先跑專屬三件，之後每天隨機一件 */
function reqOf(v) {
  if (S.rq.some(r => r.v === v) || xiMiss(v)) return null; const i = S.rd[v] || 0; if (i < 3) return { ...REQ[v][i], v };
  if ((S.rl || {})[v] === S.day) return null; const R = rng(S.day * 97 + Object.keys(VIL).indexOf(v) * 31 + 5); R(); const p = [['it_potato', 4], ['it_wheat', 5], ['it_tomato', 3], ['it_cucumber', 4], ['it_mushroom', 3], ['it_wood', 4], ['it_ore', 3], ['dish_bakedpotato', 2]][Math.floor(R() * 8)];
  return { v, t: '日常小忙', x: `最近需要${ITEMS[p[0]].name}，有空再幫我帶來就好。`, type: 'item', k: p[0], n: p[1], gift: { coin: Math.round((ITEMS[p[0]].price || ITEMS[p[0]].sell) * p[1] * 1.4) } };
}
const reqGoal = r => r.type === 'kill' ? `打倒${MOBS[r.k].name} ×${r.n}` : `交付${ITEMS[r.k].name} ×${r.n}`;
const reqNow = r => Math.min(r.n, r.type === 'kill' ? (S.kills[r.k] || 0) - r.base : has(r.k));
const reqReady = r => reqNow(r) >= r.n;
function acceptReq(r) { if (S.rq.length >= 4) { UI.toast('手上的委託太多了，先完成幾件吧'); return false; } S.rq.push({ ...r, base: r.type === 'kill' ? S.kills[r.k] || 0 : 0 }); SFX.ok(); save(); return true; }
function finishReq(r) { if (r.type === 'item') take(r.k, r.n); S.rq.splice(S.rq.indexOf(r), 1); S.rd[r.v] = (S.rd[r.v] || 0) + 1; (S.rl = S.rl || {})[r.v] = S.day; for (const k in r.gift) give(k, r.gift[k]); love(r.v, REQ_LOVE); exp('social', 6); count('req'); SFX.win(); save(); }

const ME = (t, btn, fn, sub) => UI.say(called('{n}'), 'face_hero', t, [{ t: btn, main: 1, fn }], sub);

/* 對話主流程 */
const NPC = {
  mark(v) { if (FAIR.is(v)) return '祭'; if (CON.is(v)) return S.ct.r == null ? '賽' : ''; if (DATING.now(v) && WORLD && WORLD.npcs.some(o => o.v === v && o.date)) return '♥'; const e = erNow(); if (e && e.v === v && (!erOn(e) || erReady(e)) || heard(v)) return '!'; if (!VIL[v]) return ''; if (TODAY.is(v)) return '!'; if (CALL.is(v)) return '客'; const r = S.rq.find(q => q.v === v); if (r && reqReady(r)) return '!'; if (S.met[v] && NPC.born(v) && !S.gift[v]) return '禮'; return STORY.nextOf(v) ? '♥' : !S.met[v] || (!r && (S.rd[v] || 0) < 3) ? '?' : ''; },
  /* 葛爺爺、海瑟、米亞：聊天和拜託（資料在 story3.js 的 HELLO） */
  hello(v, t) { const H = HELLO[v], l = H.say(), n = S.er.hi = S.er.hi || {}, i = ((n[v] == null ? -1 : n[v]) + (t ? 0 : 1)) % l.length; if (!t) n[v] = i; const c = [{ t: '再聊一下', fn: () => NPC.hello(v) }, { t: '離開', fn: UI.close }]; NPC.errand(v, c, q => NPC.hello(v, q)); UI.say(H.name, 'face_' + v, t || l[Math.max(0, i)], c, H.job); },
  /* 章間的拜託：放在對話選單最上面 */
  errand(v, c, menu) {
    CALL.talk(v, c, menu); TODAY.talk(v, c, menu); EAST.talk(v, c, menu); const e = erNow(), top = (t, fn) => c.unshift({ t, wide: 1, main: 1, fn }); if (!e) return;
    if (heard(v)) top('昨天的鈴聲，你聽見是從哪裡來的？', () => { (S.er.ask = S.er.ask || {})[v] = 1; SFX.ok(); save(); UI.quest(); menu(HEARD[v]); if (erReady(e)) UI.toast('五個人都問完了，回去找薇拉', 1); });
    if (e.v !== v) return; if (!erOn(e)) top(`有事想拜託你：${e.t}`, () => { UI.close(); STORY.play(e.ask); }); else if (erReady(e)) top(`交付：${e.t}`, () => { UI.close(); STORY.play(e.end); }); else c.unshift({ t: `${e.t}：${erText(e)}`, wide: 1, off: 1 });
  },
  open(v, plain) {
    if (HELLO[v]) return NPC.hello(v); if (v === 'kid') return KID.open(); if (v === 'snow') return WOLF.open(); if (S.met[v] && (DATING.meet(v) || (!plain && (FAIR.open(v) || CON.open(v))) || DATING.sorry(v))) return; const V = VIL[v], say = (t, c, after) => UI.say(V.name, 'face_' + v, t, c, after), menu = t => NPC.menu(v, t);
    if (!S.met[v]) {
      S.met[v] = 1; love(v, 20); count('meet');
      if (v === 'leon') return say(V.hi, [{ t: '收下鐵劍', fn: () => { S.own.push('gear_sword'); S.w = 'gear_sword'; WORLD.look(); count('weapon'); SFX.win(); say('這把鐵劍給你。點魔物就會自動走過去攻擊，右下角是劍士的招式。', [{ t: '謝謝！', fn: () => menu('還有什麼想問的嗎？') }]); } }]);
      if (v === 'barton') { give('it_snack', 3); give('it_hay', 5); UI.skills(); }
      return say(V.hi, [{ t: '請多指教', fn: () => menu('有什麼事嗎？') }]);
    }
    const r = S.rq.find(q => q.v === v);
    if (r && reqReady(r)) return say(`「${r.t}」已經好了？太感謝你了！`, [{ t: '交付委託', fn: () => { const g = giftText(r.gift); finishReq(r); NPC.event(v, `${SAY[v].r[1]}（謝禮：${g}）`); } }, { t: '先不要', fn: () => menu('好，不急。') }]);
    if (S.wed === v) return say(SAY[v].eve, [{ t: '明天見', fn: UI.close }]);
    if (NPC.born(v) && !S.gift[v]) return menu(HB[v][0]);
    if (myDay() && !S.talk[v]) return menu(isLove(v) ? SAY[v].me : HB[v][2]);
    const nw = chapNew(v); if (nw) return menu(nw);
    if (STORY.nextOf(v)) return menu(SAY[v].q);
    menu(S.spouse === v ? NPC.home(v) : S.wx !== 'sun' && Math.random() < .4 ? wxSay(v) : freshOf(v, isLove(v) && Math.random() < .6 ? SAY[v].l : SAY[v].o));
  },
  menu(v, t) {
    const V = VIL[v], c = [], r = reqOf(v), act = S.rq.find(q => q.v === v);
    const tale = STORY.nextOf(v); c.push({ t: '聊天', fn: () => NPC.chat(v) }); c.push({ t: S.gift[v] ? '送禮（今天送過了）' : NPC.born(v) ? '送生日禮物' : '送禮', off: !!S.gift[v], fn: () => UI.giftPick(v) });
    if (r) c.push({ t: '問問委託', fn: () => UI.say(V.name, 'face_' + v, `「${r.t}」${r.x}（${reqGoal(r)}，謝禮：${giftText(r.gift)}）`, [{ t: '接下委託', fn: () => { if (acceptReq(r)) NPC.menu(v, SAY[v].r[0]); } }, { t: '改天再說', fn: () => NPC.menu(v, '沒關係，想到再來。') }]) });
    else if (act) c.push({ t: `委託進度 ${reqNow(act)}/${act.n}`, fn: () => NPC.menu(v, `${SAY[v].r[0]}（${reqGoal(act)}）`) });
    const own = { leon: ['上課', UI.school], popo: ['買賣', UI.shop], liv: ['買花', () => UI.flora()], dune: ['打造與強化', UI.bench], ceres: ['治療', UI.clinic], vera: ['看天氣', UI.weather], xilo: ['驛站補給', UI.post], ewan: ['看家具', () => UI.furn()] }[v]; if (v === 'vera') c.unshift({ t: '調製藥水', fn: () => UI.brew(), main: 1 }); if (v === 'dolly') c.unshift({ t: `羊毛換布偶（${has('it_wool')}/3）`, off: has('it_wool') < 3, main: 1, fn: () => { take('it_wool', 3); give('it_doll'); UI.got('it_doll', 1); SFX.win(); save(); NPC.menu(v, '……好了。眼睛縫得有點歪。可是，這樣比較像在笑。'); } }); if (own) c.splice(0, 0, { t: own[0], fn: own[1], main: 1 }); if (SWAP[v]) c.push({ t: SWAP_T[v][0], fn: () => swapUI(v) });
    if (S.mate === v) c.push({ t: '今天先到這裡', fn: () => { S.mate = null; WORLD.mateOff(); UI.say(V.name, 'face_' + v, '好，那我先回去了。下次再叫我。', [{ t: '謝謝你', fn: UI.close }]); } });
    else if (MATE[v]) c.push({ t: canGo(v) ? '一起去冒險' : '一起冒險（3 心）', off: !canGo(v), fn: () => { S.mate = v; WORLD.mateOn(v); SFX.love(); UI.say(V.name, 'face_' + v, MATE[v].go, [{ t: '出發！', main: 1, fn: UI.close }], MATE[v].job); } });
    if (canDate(v)) c.push(DATING.button(v));
    if (KID.wantAsk(v)) c.unshift({ t: '♥ 聊聊孩子的事', wide: 1, main: 1, fn: () => KID.ask(v) });
    if (tale) c.unshift({ t: tale.prop ? `♥ 向${V.name}求婚（只能和一位結婚）` : `♥ ${V.name}好像有話想說`, wide: 1, main: 1, fn: () => { UI.close(); STORY.play(tale); } }); c.push({ t: '離開', fn: UI.close }); NPC.errand(v, c, t => NPC.menu(v, t)); UI.say(V.name, 'face_' + v, t, c, `${V.job}　${'♥'.repeat(hearts(v))}${'♡'.repeat(10 - hearts(v))}`);
  },
  /* 每天第一次聊天會聊一個話題，可以選怎麼回答；之後是隨口說的話，偶爾會再聊起沒聊過的話題（一天最多三個，後面的好感加得少） */
  chat(v) {
    const V = VIL[v], h = hearts(v), f = 'face_' + v, T0 = +S.talk[v] || 0, more = T0 > 0 && T0 < 3 && Math.random() < .4 && (p => p.length - ((S.tp || {})[v] || []).filter(i => p.includes(i)).length)(TOPIC[v].concat(FLIRT[v] || []).map((t, i) => h >= t[0] ? i : -1).filter(i => i >= 0)) > 1; if (!T0 || more) {
      S.talk[v] = T0 + 1; if (!T0) { love(v, 14); if (fest('red', 0)) { give('coin', fest('red')); UI.toast(`${V.name}給了你一個紅包`, 1); } exp('social', 2); } const P = TOPIC[v].concat(FLIRT[v] || []), l = P.map((t, i) => i).filter(i => h >= P[i][0]), old = (S.tp = S.tp || {})[v] || [], fresh = l.filter(i => !old.includes(i)), i = pickOne(fresh.length ? fresh : l), t = P[i]; S.tp[v] = fresh.length > 1 ? old.concat(i) : [i];
      return UI.say(V.name, f, t[1], t.slice(2).map(([a, b, n]) => ({ t: a, wide: 1, fn: () => { love(v, more ? Math.ceil(n / 4) : n); SFX.ok(); UI.say(called('{n}'), 'face_hero', a, [{ t: '……', fn: () => NPC.menu(v, b) }]); } })), V.job);
    }
    const kd = KID.spouse(v); if (kd) return NPC.menu(v, kd); const now = NOTE[v].filter(n => n[0]() && !(seaOf() === 3 && /雨/.test(n[1]))).map(n => typeof n[1] === 'function' ? n[1]() : n[1]), pool = NPC.pool(v), cs = chapSay(v); if (cs) now.push(cs, cs); const un = L => L.some(t => !(SAID[v] || []).includes(t)), nn = un(now), pp = un(pool); NPC.menu(v, freshOf(v, nn && (!pp || Math.random() < .45) ? now : pp ? pool : now.concat(pool)));
  },
  /* 目前的關係可以說的話 */
  pool(v) { const V = SAY[v], h = hearts(v); if (S.spouse === v) return V.w.d.concat(V.w[S.min < 720 ? 'm' : S.min >= OPEN_AT ? 'n' : 'd']); if (isLove(v)) return V.l.concat(V.s, V.c); return h >= 6 ? V.c.concat(V.b, V.s || []) : h >= 3 ? V.b.concat(V.a) : V.a; },
  home(v) { const w = SAY[v].w, kd = KID.spouse(v); return kd || pickOne(festOf(S.day) ? w.f : S.min < 720 ? w.m : S.min >= OPEN_AT ? w.n : w.d); },
  gift(v, k) { const V = VIL[v]; S.gift[v] = 1; take(k); exp('social', 3); const bd = NPC.born(v); const b = V.best.includes(k), l = V.like.includes(k); love(v, (b ? 80 : l ? 45 : 22) * (bd ? BD_X : 1), bd); if (bd) { SFX.win(); return UI.say(V.name, 'face_' + v, HB[v][1], [{ t: '生日快樂！', main: 1, fn: () => NPC.menu(v, itm(SAY[v].g[b ? 0 : l ? 1 : 2], k)) }], '生日'); } SFX[b || l ? 'love' : 'ok'](); NPC.event(v, itm(SAY[v].g[b ? 0 : l ? 1 : 2], k)); },
  event(v, t) { NPC.menu(v, t); },
  born: v => onDay(BDAY[v]),
  /* 婚禮：誓言與最後一句每位伴侶不同 */
  wedding() {
    const v = S.wed, V = VIL[v], W = SAY[v], sp = (t, b, fn) => UI.say(V.name, 'face_' + v, t, [{ t: b, main: 1, fn }], '婚禮'); addLove(v); S.spouse = v; S.wed = null; S.f[v] = 1000; save(); SFX.wed();
    UI.say('旁白', 'it_ring', S.sc.m7 ? '風鈴響了。全鎮的人都來到廣場，花瓣落得到處都是。' : '全鎮的人都來到廣場，花瓣落得到處都是。', [{ t: `看向${V.name}`, main: 1, fn: () => sp(W.vow, '牽起手', () => ME('我也是。往後的每一天，請多多指教。', '交換戒指', () => sp(W.end, '一起回家', () => UI.say('旁白', 'it_ring', `你和${V.name}結婚了！${V.name}搬進農場，每天早上會幫你準備東西。`, [{ t: '回農場', main: 1, fn: () => { UI.close(); WORLD.go('farm'); } }])), '婚禮')) }], '婚禮');
  },
};
/* 學校小考 */
const QUIZ = [
  ['下雨天的作物需要澆水嗎？', ['不用，雨會幫忙澆', '要，而且要澆兩次', '要先收成'], 0], ['RP 用完還繼續工作會怎樣？', ['會睡著', '會扣 HP', '會扣金幣'], 1], ['哪種作物收成後還會再長？', ['地瓜', '小麥', '蕃茄'], 2], ['怎樣比較容易收服魔物？', ['先把牠的 HP 打低', '大聲唱歌', '站著不動'], 0], ['地上出現紅色範圍代表？', ['有寶藏', '魔物快要攻擊那裡', '可以翻土'], 1], ['放進出荷箱的東西什麼時候會變成錢？', ['馬上', '隔天早上', '冬天'], 1], ['餐廳幾點以後才會有客人？', ['早上 8 點', '中午', '17 點'], 2], ['颱風天要注意什麼？', ['作物可能被吹走', '作物長得更快', '商店打折'], 0], ['頭腦系的能力提高，會怎樣？', ['跑得更快', '製作更容易成功', '背包變大'], 1], ['特殊系能力影響什麼？', ['交流好感與收服', '走路速度', '下雨機率'], 0],
];
