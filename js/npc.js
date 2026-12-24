/* 居民：個性、對話、送禮、委託（依賴）、約會、結婚。劇情與聊天話題在 story.js */
"use strict";
/* day / eve：白天與傍晚的位置（小鎮格子座標） */
const VIL = {
  leon: { name: '里昂', job: '學校教官', love: 1, day: [7.6, 12.2], eve: [12, 16.4], like: ['dish_bakedpotato', 'it_tusk', 'it_red', 'it_orange', 'it_milk'], best: ['dish_soup'],
    hi: '新來的農場主人？我是教官里昂。森林裡有魔物，空手進去太危險了。', a: ['作物每天都要澆水，跟練劍一樣，偷懶一天就看得出來。', '魔物攻擊前地上會出現紅色範圍，看到就快點走開。', '白天到學校上課，能力升得比較快。'], b: ['你最近的動作俐落多了，我都看在眼裡。', '以前我只想變強，現在覺得有人等著吃飯也不錯。'], c: ['傍晚的廣場很安靜。你在的時候，我不太想結束巡邏。', '下次一起去森林吧，我想站在你旁邊。'] },
  liv: { name: '莉芙', job: '花店主人', love: 1, day: [12.2, 23.4], eve: [17.6, 16.4], like: ['it_tomato', 'it_herb', 'it_cucumber', 'it_doll', 'it_cherry', 'it_strawberry'], best: ['it_berry', 'dish_pancake'],
    hi: '你好！我是花店的莉芙。農場又有人住了，土壤一定很高興。', a: ['蕃茄和藍莓收成以後還會再長，不要急著翻掉喔。', '聽說颱風天作物會被吹走，可以請薇拉幫忙改天氣。', '花跟人一樣，要每天打招呼。'], b: ['你種的菜有陽光的味道，我分得出來。', '我幫你留了一盆最漂亮的花，猜猜是哪一盆？'], c: ['我本來以為自己只喜歡花。', '如果你的農場有一小塊花圃，我可以每天去照顧嗎？'] },
  vera: { name: '薇拉', job: '天氣魔法師', love: 1, day: [17.8, 23.4], eve: [16.6, 14], like: ['it_gel', 'it_blue', 'it_herb', 'it_peach', 'it_pumpkin'], best: ['it_mushroom', 'dish_soup'],
    hi: '我是薇拉，負責看管天氣祭壇。想換個天氣的話，可以來找我。', a: ['明天的天氣，祭壇早就告訴我了。你可以點祭壇看看。', '下雨天不用澆水，是最適合冒險的日子。', '北邊的遺跡有暗影在走動，先打敗野豬王再去吧。', '草藥和魔物的材料別亂丟，拿來我的魔法屋可以調成藥水。'], b: ['我通常不讓人靠近祭壇。你例外。', '你身上有雨後泥土的味道，我不討厭。'], c: ['我偷偷把你收成的那幾天都調成了晴天。', '預言裡沒有你。所以每次見面，我都很期待。'] },
  ceres: { name: '賽絲', job: '診所服事', love: 1, day: [23.2, 23.4], eve: [18.6, 13.4], like: ['it_cucumber', 'it_herb', 'it_egg', 'it_milk', 'it_apple', 'it_doll'], best: ['dish_pancake'],
    hi: '歡迎來到小鎮，我是診所的賽絲。受傷了就來找我，不要硬撐。', a: ['RP 用完還繼續做事會扣 HP，我最近一直在幫這種人包紮。', '森林的草藥可以直接吃，不過煮過的東西更有精神。', '森林的蘑菇很新鮮，做成料理在餐廳賣，客人一定喜歡。', '早睡早起，HP 和 RP 都會補滿。'], b: ['你今天沒有受傷，我居然有點失落……不對，這樣很好。', '我烤了點心，剛好多一份。真的是剛好。'], c: ['我每晚都替你祈禱，後來發現我只是想唸你的名字。', '要是哪天你累了，我這裡永遠有位子。'] },
  dune: { name: '杜恩', job: '鐵匠', love: 1, day: [6.8, 23.4], eve: [11.2, 14], like: ['it_ore', 'it_potato', 'it_tusk', 'it_corn', 'it_radish'], best: ['dish_salad'],
    hi: '杜恩，打鐵的。帶材料來，我就幫你做。', a: ['換一把武器，連穿著和打法都會不一樣。', '木材敲樹樁，礦石敲石頭，森林裡都有。', '武器可以強化，最多五次。', '牙、尾巴、凝膠都是好材料，能做出更利的武器，也能做披風和護符。'], b: ['你的武器我多磨了一遍。不用謝。', '爐火旁邊那張椅子，是留給你的。'], c: ['我打過很多把劍，第一次想打一枚戒指。', '……你今天可以晚一點再走。'] },
  popo: { name: '波波', job: '旅行商人', day: [15.9, 12.2], eve: [15.9, 12.2], like: ['it_wheat', 'it_cucumber', 'it_bless', 'it_doll', 'it_wool'], best: ['dish_tomatoegg'],
    hi: '哈囉哈囉！我是波波，種子、藥水、零食樣樣有，看看不用錢！', a: ['東西丟進農場的出荷箱，隔天早上就會收到錢。', '料理在餐廳賣的價錢最好，出荷箱是備案。', '寵物零食可以收服魔物，記得先把牠打累。'], b: ['你是我在這個鎮上最好的客人，也是最好的朋友。', '我走過很多地方，這裡的蕃茄炒蛋最好吃。'], c: ['我本來只打算待一個月，結果你看，招牌都釘好了。', '有你在，我就不想收攤了。'] },
  barton: { name: '巴頓', job: '牧場主人', day: [25.4, 13.1], eve: [20.6, 16.9], like: ['it_corn', 'it_wool', 'it_apple', 'dish_corn'], best: ['it_honeymilk', 'it_milk', 'dish_pumpkin'],
    hi: '我是巴頓，以前在東邊的草原養牛。看到雞、牛、羊，不要急著揮劍，牠們不會先動手。這包零食你拿著，靠近以後按「捕捉」。', a: ['牠們嘴上不說，誰對牠好，記得一清二楚。每天摸一下。', '魔物跟你熟了，會自己下田幫忙。先是澆水，再來收成、播種。', '野外的果樹跟野菜，每一季都不一樣。多走走。', '果樹苗要四格田。別種太擠，樹也要伸懶腰。'], b: ['你養的那幾隻，毛色很亮。吃得好，睡得好，看就知道。', '以前我一個人吃飯，牛在旁邊吃草。現在……人多一點也不壞。'], c: ['我這輩子沒收過徒弟。你要是想學，我什麼都教。', '等我走不動了，那片草原，交給你我放心。'] },
  dolly: { name: '朵莉', job: '布偶裁縫', day: [9, 15.6], eve: [12.8, 15.2], like: ['it_strawberry', 'it_cherry', 'dish_toast', 'dish_strawmilk'], best: ['it_fluff', 'it_wool', 'dish_applepie'],
    hi: '……（她把布偶舉到臉前面）「你好！我是小布！她是朵莉，她會做布偶，可是她很怕生！」', a: ['「朵莉說，今天的線是天空的顏色！」……嗯，小布說得對。', '「有羊毛的話，拿來給朵莉！三團可以做一隻布偶喔！」', '……壞掉的東西，也可以補。補過的地方，會變成新的花紋。', '「朵莉昨天練習打招呼，對著鏡子練了二十次！」……小布！'], b: ['……今天，我自己走過來跟你說話了。小布在休息。', '你走路的聲音，我認得。……不是偷聽，是認得。'], c: ['我做了一個很小的你。……不可以給別人看。', '以前我覺得，有小布就夠了。現在，想多一個人。……可以嗎？'] },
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
function love(v, n) { const h = hearts(v); S.f[v] = clamp((S.f[v] || 0) + Math.round(n * (1 + (lv('social') - 1) * .05) * (n > 0 && S.hat === 'hat_wreath' ? 1.2 : 1) * (n > 0 ? fest('love') : 1)), 0, 1000); if (hearts(v) > h) { UI.toast(`和${VIL[v].name}的好感變成 ${hearts(v)} 顆心`, 1); SFX.love(); } }
/* 同行冒險：各人的打法。約會：最喜歡的地點與當時說的話 */
const MATE = {
  leon: { d: 9, cd: 1, a: 'hit', c: 0xdfeaff, job: '近身揮劍', go: '走吧，我走你旁邊。危險的時候退到我後面。' }, dune: { d: 13, cd: 1.7, a: 'hit', c: 0xffc27a, job: '重擊，打退魔物', go: '……鎚子帶了。走。' },
  vera: { d: 8, cd: 1.6, a: 'fx_fire', c: 0xffffff, job: '遠遠丟出火球', go: '今天的風向適合冒險。跟緊一點，別被我的火球嚇到。' }, liv: { d: 6, cd: 1.2, a: 'fx_ice', slow: 1.6, c: 0xffd0e8, job: '讓魔物變慢', go: '我也可以去嗎？等我一下，我帶上花粉！' },
  ceres: { d: 6, cd: 1.5, a: 'fx_glow', heal: 1, c: 0xfff2b0, job: '會幫你補血', go: '繃帶、藥水、便當都帶了。我們出發吧！' },
};
const SPOT = ['農場池邊', '小鎮廣場', '低語森林'], DATE = {
  leon: [2, '以前我進森林只看得到魔物。今天才發現，這裡的光這麼漂亮。', '那以後常來看', '你還是盯著魔物比較好'], liv: [0, '你看，水邊開了好多小白花。它們好像是專程來等我們的。', '我也是專程來的', '回去要記得澆水'], vera: [1, '廣場的人都在看我們。……沒關係，讓他們看。', '那就牽著手走', '他們是在看祭壇吧'],
  ceres: [0, '好久沒有這樣坐著，什麼都不用做了。可以借我靠一下嗎？', '靠多久都可以', '你是不是發燒了'], dune: [1, '這張長椅的鐵架是我打的。……坐起來還行嗎？', '比家裡的椅子還舒服', '有一點歪'],
}, DATE_ANY = ['池水好清澈，看得到我們兩個人的影子。', '傍晚的廣場很熱鬧，跟你一起走，好像特別慢。', '聽，風吹過樹葉的聲音。這裡只有我們兩個。'];
const canGo = v => MATE[v] && (hearts(v) >= 3 || S.spouse === v), canDate = v => MATE[v] && hearts(v) >= 4 && (!S.spouse || S.spouse === v) && (!S.wed || S.wed === v);
/* 目前能接的委託：先跑專屬三件，之後每天隨機一件 */
function reqOf(v) {
  if (S.rq.some(r => r.v === v)) return null; const i = S.rd[v] || 0; if (i < 3) return { ...REQ[v][i], v };
  if ((S.rl || {})[v] === S.day) return null; const R = rng(S.day * 97 + Object.keys(VIL).indexOf(v) * 31 + 5); R(); const p = [['it_potato', 4], ['it_wheat', 5], ['it_tomato', 3], ['it_cucumber', 4], ['it_mushroom', 3], ['it_wood', 4], ['it_ore', 3], ['dish_bakedpotato', 2]][Math.floor(R() * 8)];
  return { v, t: '日常小忙', x: `最近需要${ITEMS[p[0]].name}，有空再幫我帶來就好。`, type: 'item', k: p[0], n: p[1], gift: { coin: Math.round((ITEMS[p[0]].price || ITEMS[p[0]].sell) * p[1] * 1.6) } };
}
const reqGoal = r => r.type === 'kill' ? `打倒${MOBS[r.k].name} ×${r.n}` : `交付${ITEMS[r.k].name} ×${r.n}`;
const reqNow = r => Math.min(r.n, r.type === 'kill' ? (S.kills[r.k] || 0) - r.base : has(r.k));
const reqReady = r => reqNow(r) >= r.n;
function acceptReq(r) { if (S.rq.length >= 4) { UI.toast('手上的委託太多了，先完成幾件吧'); return false; } S.rq.push({ ...r, base: r.type === 'kill' ? S.kills[r.k] || 0 : 0 }); SFX.ok(); save(); return true; }
function finishReq(r) { if (r.type === 'item') take(r.k, r.n); S.rq.splice(S.rq.indexOf(r), 1); S.rd[r.v] = (S.rd[r.v] || 0) + 1; (S.rl = S.rl || {})[r.v] = S.day; for (const k in r.gift) give(k, r.gift[k]); love(r.v, 120); exp('social', 6); count('req'); SFX.win(); save(); }
const canWed = v => VIL[v].love && !S.spouse && !S.wed && hearts(v) >= 7 && (S.rd[v] || 0) >= 3;

const ME = (t, btn, fn, sub) => UI.say(called('{n}'), 'face_hero', t, [{ t: btn, main: 1, fn }], sub);

/* 對話主流程 */
const NPC = {
  mark(v) { const r = S.rq.find(q => q.v === v); if (r && reqReady(r)) return '!'; if (S.met[v] && NPC.born(v) && !S.gift[v]) return '禮'; return STORY.nextOf(v) ? '♥' : !S.met[v] || (!r && (S.rd[v] || 0) < 3) ? '?' : ''; },
  open(v) {
    const V = VIL[v], say = (t, c, after) => UI.say(V.name, 'face_' + v, t, c, after), menu = t => NPC.menu(v, t);
    if (!S.met[v]) {
      S.met[v] = 1; love(v, 20); count('meet');
      if (v === 'leon') return say(V.hi, [{ t: '收下鐵劍', fn: () => { S.own.push('gear_sword'); S.w = 'gear_sword'; WORLD.look(); count('weapon'); SFX.win(); say('這把鐵劍給你。點魔物就會自動走過去攻擊，右下角是劍士的招式。', [{ t: '謝謝！', fn: () => menu('還有什麼想問的嗎？') }]); } }]);
      if (v === 'barton') { give('it_snack', 3); give('it_hay', 5); UI.skills(); }
      return say(V.hi, [{ t: '請多指教', fn: () => menu('有什麼事嗎？') }]);
    }
    const r = S.rq.find(q => q.v === v);
    if (r && reqReady(r)) return say(`「${r.t}」已經好了？太感謝你了！`, [{ t: '交付委託', fn: () => { const g = giftText(r.gift); finishReq(r); NPC.event(v, `真的幫了大忙，這是謝禮：${g}。`); } }, { t: '先不要', fn: () => menu('好，不急。') }]);
    if (S.wed === v) return say('明天早上，就在小鎮廣場。我已經緊張到睡不著了。', [{ t: '明天見', fn: UI.close }]);
    if (NPC.born(v) && !S.gift[v]) return menu(HB[v][0]);
    if (myDay() && !S.talk[v]) return menu(HB[v][2]);
    if (STORY.nextOf(v)) return menu('……你現在有空嗎？');
    menu(S.spouse === v ? pickOne(['歡迎回家。今天也辛苦了。', '晚餐想吃什麼？我來準備。', '有你在，農場的早晨特別亮。']) : S.wx !== 'sun' && Math.random() < .4 ? (seaOf() === 3 ? '下雪了，走路小心，別滑倒。' : S.wx === 'rain' ? '下雨了，今天田裡不用澆水呢。' : '颱風天就別走太遠了，注意安全。') : '今天想做什麼{c}？');
  },
  menu(v, t) {
    const V = VIL[v], c = [], r = reqOf(v), act = S.rq.find(q => q.v === v);
    const tale = STORY.nextOf(v); c.push({ t: '聊天', fn: () => NPC.chat(v) }); c.push({ t: S.gift[v] ? '送禮（今天送過了）' : NPC.born(v) ? '送生日禮物' : '送禮', off: !!S.gift[v], fn: () => UI.giftPick(v) });
    if (r) c.push({ t: '問問委託', fn: () => UI.say(V.name, 'face_' + v, `「${r.t}」${r.x}（${reqGoal(r)}，謝禮：${giftText(r.gift)}）`, [{ t: '接下委託', fn: () => { if (acceptReq(r)) NPC.menu(v, '那就拜託你了！'); } }, { t: '改天再說', fn: () => NPC.menu(v, '沒關係，想到再來。') }]) });
    else if (act) c.push({ t: `委託進度 ${reqNow(act)}/${act.n}`, fn: () => NPC.menu(v, `「${act.t}」就麻煩你了，${reqGoal(act)}。`) });
    const own = { leon: ['上課', UI.school], popo: ['買賣', UI.shop], dune: ['打造與強化', UI.bench], ceres: ['治療', UI.clinic], vera: ['看天氣', UI.weather] }[v]; if (v === 'vera') c.unshift({ t: '調製藥水', fn: () => UI.brew(), main: 1 }); if (v === 'dolly') c.unshift({ t: `羊毛換布偶（${has('it_wool')}/3）`, off: has('it_wool') < 3, main: 1, fn: () => { take('it_wool', 3); give('it_doll'); UI.got('it_doll', 1); SFX.win(); save(); NPC.menu(v, '……好了。眼睛縫得有點歪。可是，這樣比較像在笑。'); } }); if (own) c.splice(0, 0, { t: own[0], fn: own[1], main: 1 });
    if (canWed(v)) c.push({ t: has('it_ring') ? '拿出訂婚戒指' : '（需要訂婚戒指才能求婚）', off: !has('it_ring'), fn: () => ME('我想和你一起，把往後的每一天都過好。請收下這個。', '遞出戒指', () => { take('it_ring'); S.wed = v; save(); SFX.love(); UI.say(V.name, 'face_' + v, `……這是給我的嗎？當然，我願意。明天早上，我們在廣場見。`, [{ t: '嗯，明天見', fn: UI.close }]); }) });
    if (S.mate === v) c.push({ t: '今天先到這裡', fn: () => { S.mate = null; WORLD.mateOff(); UI.say(V.name, 'face_' + v, '好，那我先回去了。下次再叫我。', [{ t: '謝謝你', fn: UI.close }]); } });
    else if (MATE[v]) c.push({ t: canGo(v) ? '一起去冒險' : '一起冒險（3 心）', off: !canGo(v), fn: () => { S.mate = v; WORLD.mateOn(v); SFX.love(); UI.say(V.name, 'face_' + v, MATE[v].go, [{ t: '出發！', main: 1, fn: UI.close }], MATE[v].job); } });
    if (canDate(v)) { const w = 3 - (S.day - ((S.dt = S.dt || {})[v] || -9)); c.push({ t: w > 0 ? `約會（${w} 天後）` : '約會', off: w > 0 || S.min >= 21 * 60, fn: () => NPC.date(v) }); }
    if (tale) c.unshift({ t: `♥ ${V.name}好像有話想說`, wide: 1, main: 1, fn: () => { UI.close(); STORY.play(tale); } }); c.push({ t: '離開', fn: UI.close }); UI.say(V.name, 'face_' + v, t, c, `${V.job}　${'♥'.repeat(hearts(v))}${'♡'.repeat(10 - hearts(v))}`);
  },
  /* 每天第一次聊天會聊一個話題，可以選怎麼回答；之後是隨口說的話 */
  chat(v) {
    const V = VIL[v], h = hearts(v), f = 'face_' + v; if (!S.talk[v]) {
      S.talk[v] = 1; love(v, 14); if (fest('red', 0)) { give('coin', fest('red')); UI.toast(`${V.name}給了你一個紅包`, 1); } exp('social', 2); const l = TOPIC[v].map((t, i) => i).filter(i => h >= TOPIC[v][i][0]), old = (S.tp = S.tp || {})[v] || [], fresh = l.filter(i => !old.includes(i)), i = pickOne(fresh.length ? fresh : l), t = TOPIC[v][i]; S.tp[v] = fresh.length > 1 ? old.concat(i) : [i];
      return UI.say(V.name, f, t[1], t.slice(2).map(([a, b, n]) => ({ t: a, wide: 1, fn: () => { love(v, n); SFX.ok(); UI.say(called('{n}'), 'face_hero', a, [{ t: '……', fn: () => NPC.menu(v, b) }]); } })), V.job);
    }
    const now = NOTE[v].filter(n => n[0]() && !(seaOf() === 3 && /雨/.test(n[1]))).map(n => n[1]), pool = h >= 6 ? V.c.concat(V.b) : h >= 3 ? V.b.concat(V.a) : V.a; let t = pickOne(now.length && Math.random() < .5 ? now : pool); if (t === NPC.last) t = pickOne(pool); NPC.last = t; NPC.menu(v, t);
  },
  gift(v, k) { const V = VIL[v]; S.gift[v] = 1; take(k); exp('social', 3); const bd = NPC.born(v); const b = V.best.includes(k), l = V.like.includes(k); love(v, (b ? 80 : l ? 45 : 22) * (bd ? 5 : 1)); if (bd) { SFX.win(); return UI.say(V.name, 'face_' + v, HB[v][1], [{ t: '生日快樂！', main: 1, fn: () => NPC.menu(v, b ? `而且還是${itemName(k)}……我今天真的太幸福了。` : l ? `${itemName(k)}，我很喜歡，你記得呢。` : '我會好好收著的。') }], '生日'); } SFX[b || l ? 'love' : 'ok'](); NPC.event(v, b ? `${itemName(k)}！這是我最喜歡的，你怎麼知道？` : l ? `${itemName(k)}啊，我很喜歡。謝謝你！` : '謝謝你特地帶來。'); },
  event(v, t) { NPC.menu(v, t); },
  born: v => onDay(BDAY[v]),
  /* 約會：選地點，選對了加更多好感 */
  date(v) {
    const V = VIL[v], D = DATE[v], face = 'face_' + v;
    UI.say(called('{n}'), 'face_hero', `今天想跟${V.name}去哪裡呢？`, SPOT.map((s, i) => ({ t: s, fn: () => {
      (S.dt = S.dt || {})[v] = S.day; S.min += 90; const best = i === D[0], end = (n, t) => { love(v, n); exp('social', 4); SFX.love(); UI.hud(); save(); UI.say(V.name, face, t, [{ t: '一起走回去', fn: UI.close }], '約會'); };
      UI.say(V.name, face, best ? D[1] : DATE_ANY[i], best ? [{ t: D[2], main: 1, fn: () => end(110, '……今天是我最近最開心的一天。') }, { t: D[3], fn: () => end(50, '你真是的。不過，跟你在一起很開心。') }] : [{ t: '跟你一起，去哪裡都好', main: 1, fn: () => end(60, '嗯，我也這麼覺得。') }, { t: '下次換你選地方', fn: () => end(50, '說好了喔。') }], SPOT[i]);
    } })).concat({ t: '再想想', fn: () => NPC.menu(v, '沒關係，慢慢想。') }), '約會');
  },
  wedding() { const v = S.wed, V = VIL[v]; S.spouse = v; S.wed = null; S.f[v] = 1000; save(); SFX.wed(); UI.say(V.name, 'face_' + v, '鐘聲響了，全鎮的人都來了。從今天起，請多多指教。', [{ t: '請多多指教', fn: () => ME('我也是。以後農場的早晨，就是兩個人的了。', '牽起手', () => UI.say('旁白', 'it_ring', `你和${V.name}結婚了！${V.name}搬進農場，每天早上會幫你準備東西。`, [{ t: '回農場', fn: () => { UI.close(); WORLD.go('farm'); } }]), '婚禮') }], '婚禮'); },
};
/* 學校小考 */
const QUIZ = [
  ['下雨天的作物需要澆水嗎？', ['不用，雨會幫忙澆', '要，而且要澆兩次', '要先收成'], 0], ['RP 用完還繼續工作會怎樣？', ['會睡著', '會扣 HP', '會扣金幣'], 1], ['哪種作物收成後還會再長？', ['地瓜', '小麥', '蕃茄'], 2], ['怎樣比較容易收服魔物？', ['先把牠的 HP 打低', '大聲唱歌', '站著不動'], 0], ['地上出現紅色範圍代表？', ['有寶藏', '魔物快要攻擊那裡', '可以翻土'], 1], ['放進出荷箱的東西什麼時候會變成錢？', ['馬上', '隔天早上', '冬天'], 1], ['餐廳幾點以後才會有客人？', ['早上 8 點', '中午', '17 點'], 2], ['颱風天要注意什麼？', ['作物可能被吹走', '作物長得更快', '商店打折'], 0], ['頭腦系的能力提高，會怎樣？', ['跑得更快', '製作更容易成功', '背包變大'], 1], ['特殊系能力影響什麼？', ['交流好感與收服', '走路速度', '下雨機率'], 0],
];
