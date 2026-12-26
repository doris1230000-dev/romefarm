/* 孩子：只和伴侶。婚後談過、兩個人都想要，才會來。
   S.kw：談過的結果（'later' 再等等，數字＝決定的那天）
   S.kid：{ d 來到家裡的那天, n 名字, g 'b' 男孩 'g' 女孩, p 怎麼叫主角, f 好感, t 今天聊過, y 今天玩過, e 今天吃過點心, b 今天抱過 }
   前 20 天是搖籃裡的寶寶，之後會在家裡和農場走來走去。{kid} 孩子的名字、{par} 孩子怎麼叫主角、{sp} 孩子怎麼叫伴侶 */
"use strict";
const KID_DAYS = 20, KID_WAIT = 7, KID_AFTER = 10, KID_DAD = ['leon', 'dune', 'xilo', 'ewan'];
const kidNamed = () => !!(S && S.kid && S.kid.n), kidBig = () => kidNamed() && (!!S.sc.kd3 || S.day >= S.kid.d + KID_DAYS + 5), kidName = () => kidNamed() ? S.kid.n : '孩子', kidArt = () => 'kid' + (S && S.kid && S.kid.g === 'g' ? 'g' : 'b');
const kidPar = () => S.kid && S.kid.p || '爸爸', kidSp = () => { const w = KID_DAD.includes(S.spouse) ? '爸爸' : '媽媽'; return S.spouse ? w === kidPar() ? VIL[S.spouse].name + w : w : '爸爸'; };
const kidBorn = () => { const y = (S.kid.d - 1) % 120; return [Math.floor(y / 30), y % 30 + 1]; }, kidBday = () => kidNamed() && S.day > S.kid.d && onDay(kidBorn()), kidAge = () => Math.floor((S.day - S.kid.d) / 120), kidHearts = () => Math.min(10, Math.floor((S.kid.f || 0) / 100));
const kidLove = n => { S.kid.f = Math.min(1000, (S.kid.f || 0) + n); }, kidText = t => String(t).replace(/\{kid\}/g, kidName()).replace(/\{par\}/g, kidPar()).replace(/\{sp\}/g, kidSp()).replace(/(里昂|杜恩)叔叔|(莉芙)姐姐/g, (m, a, b) => S.spouse && VIL[S.spouse].name === (a || b) ? kidSp() : m);
/* 現在該在哪張地圖：早上和傍晚以後在家，天氣好的白天在農場玩 */
const kidAt = () => !kidBig() ? '' : kidJob() === 'barn' && S.min >= 510 && S.min < 1080 ? 'barn' : S.wx === 'sun' && S.min >= 510 && S.min < 1080 ? 'farm' : 'home';

const sp7 = (o, e = '') => () => S.spouse && o[S.spouse] ? S.spouse + e + ': ' + o[S.spouse] : 0, KID_CAST = (a, b) => () => ({ ...(S.spouse && { [S.spouse]: a }), ...b }), KID_ONLY = { kid: 1, who: () => S.spouse };
const kidSay = f => () => { if (!WORLD || !WORLD.cine || WORLD.cine.re) return; f(); };

SIDE.push(
  { id: 'kd1', t: '家裡的第三張椅子', on: 'home', at: 'home', min: 1230, ...KID_ONLY, if: () => S.spouse && S.sc.w1 && S.day >= S.sc.w1 + KID_AFTER && S.min >= 1020, hero: [6, 7.6], cast: KID_CAST([5, 5.4]), s: [
    '*: 晚餐後，碗已經洗好了。燈還亮著，誰都沒有急著去睡。',
    sp7({ leon: '今天下課，有個小鬼牽著我的手，走了半條街才發現認錯人。', liv: '今天有個小朋友來買花。他只有一塊錢，我就跟他換了一個笑臉。', vera: '今天觀測的時候，有個孩子問我，星星晚上會不會冷。', ceres: '今天診所來了一個小寶寶。只是打噴嚏而已，全家人都來了。', dune: '今天。有人訂小椅子。很小。', xilo: '今天帶一家人過山道。最小的那個，一路都坐在我背包上唱歌。', ewan: '今天有客人來訂搖籃。我量尺寸的時候，手停了好久。' }),
    sp7({ leon: '他也不怕，就說：「那叔叔再陪我走一下。」', liv: '他把花舉得好高，說要給剛出生的妹妹。', vera: '我說不會，它們有很多同伴。他就放心了。……我想了一整天。', ceres: '五個人圍著一張小床，大家都不敢大聲呼吸。', dune: '做好了。放在店裡看。看了很久。', xilo: '唱得很難聽。……到了山腳，忽然變得好安靜。', ewan: '搖籃要多深、欄杆要多密，我都會算。可是我忍不住想，如果是我們家的呢。' }, '…'),
    'me: ……你在想什麼？',
    sp7({ leon: '我在想，家裡的椅子，是不是還放得下一張小的。', liv: '我在想喔……我們家，會不會也有一個小小的人，跟花說早安呢？', vera: '未來的事，我不想先看。我只想問你。你想過，我們家多一個人嗎？', ceres: '我照顧過好多人的孩子。最近我會想，如果是我們的，會是什麼樣子。', dune: '家裡。還有位置。……小椅子的位置。', xilo: '我在想，如果家裡有個小小的客人，不用趕下山的那種。', ewan: '我們家的餐桌，還有一側是空的。我每天都會看到。……你覺得呢？' }, '♥'),
    { q: [
      ['我也想要有個孩子', 40, [kidSay(() => { S.kw = S.day; }), sp7({ leon: '……真的？我、我先去把門檻磨平。會絆倒的。', liv: '真的嗎！那我要先告訴花……不行，要先抱你一下！', vera: '……嗯。這一次，我真的沒有偷看未來。所以現在，心跳得好快。', ceres: '……太好了。啊，別看我，我只是眼睛有點酸。', dune: '嗯。……嗯。明天，開始做搖籃。', xilo: '好。……等一下，我去外面站一下。不是冷。是太高興了。', ewan: '謝謝你。那麼，我從今晚開始畫圖。這一張，不賣。' }, '♥'), '*: 鎮上有個老習慣。兩個人一起做一座搖籃，在上面掛一顆小鈴。', '*: 哪一天，鈴在沒有風的時候自己響了，孩子就會來到這個家。', 'me♪: 那我們一起做。', '*: 那天晚上，圖紙鋪滿了整張餐桌。']],
      ['現在這樣就很好，再等等', 20, [kidSay(() => { S.kw = 'later'; }), sp7({ leon: '嗯。我也覺得。……我不是失望。跟你兩個人，我已經很滿了。', liv: '好！那我們就先兩個人，每天都說早安！', vera: '那就等。星星不趕時間，我也不趕。', ceres: '嗯，不急喔。我們兩個人，也是一個家。', dune: '好。兩張椅子。剛剛好。', xilo: '沒事。路又不會跑掉。走到了再說。', ewan: '我明白了。空著的位置，留給光也很好。' }, '♥'), '*: 燈熄了，屋子裡很安靜。是很舒服的那一種安靜。']],
    ] }] },
  { id: 'kd2', t: '沒有風的鈴聲', on: 'home', at: 'home', min: 380, now: 1, ...KID_ONLY, if: () => S.spouse && S.kw > 0 && S.day >= S.kw + KID_WAIT, hero: [5.6, 7.8], cast: KID_CAST([3.9, 6.6], { baby: [5.4, 5.6, 1] }), s: [
    '*: 天還沒有全亮。窗戶關得好好的，一點風都沒有。', ['chime'], 'me?: ……剛剛，是搖籃上的鈴嗎？',
    sp7({ leon: '門窗我檢查過了。三次。……沒有風。', liv: '噓——！你聽，還有一個很小很小的聲音！', vera: '沒有風，也沒有魔法。我確定。……我的手在抖。', ceres: '別急，慢慢走過去。……我、我也慢慢走。', dune: '鈴。我沒碰。', xilo: '……我聽過很多風。這個不是風。', ewan: '從左邊傳來的。……這一次，我不會走錯。' }, '!'),
    ['show', 'baby'], '*: 搖籃裡，蜷著一個小小的人。睡得很熟，手握成兩個小拳頭。', 'baby: ……呼……',
    'me…: 好小。', sp7({ leon: '……我扛過最重的東西，是城門的門栓。現在不敢伸手。', liv: '好小喔……你看，手指比花莖還細。早安。早安喔。', vera: '我讀過很多預言。沒有一本，寫過這麼小的手。', ceres: '呼吸很平穩，臉色也好。……對不起，我忘了，今天我不是醫生。', dune: '……鑿子拿得穩。這個，手會抖。', xilo: '你好啊，小客人。一路上辛苦了。粥……你還不能喝。', ewan: '六十一公分。……不對，我說的是搖籃。這個孩子，我不想量。' }, '…'),
    'me: 要一起抱嗎？', '*: 兩個人笨手笨腳地，把那個小小的人抱了起來。', 'baby♪: ……啊。',
    sp7({ leon: '……抓住我的手指了。力氣很大。以後一定很強。……不，不強也沒關係。', liv: '歡迎回家！我們等你好久了！', vera: '看，星星還沒有睡。它們也想看你一眼。', ceres: '歡迎你。以後冷了、餓了、難過了，都有我們。', dune: '家。這裡，是你的家。', xilo: '到了。這裡就是終點，不用再走了。……歡迎回家。', ewan: '餐桌那一側的位置，是你的。我們一直留著。' }, '♥'),
    'me: 我們來想個名字吧。'], done: () => { S.kid = S.kid || { d: S.day, n: '', g: 'b', f: 0 }; }, gift: { it_milk: 3 } },
  { id: 'kd3', t: '三步半', on: 'home', at: 'home', min: 600, now: 1, ...KID_ONLY, if: () => kidNamed() && S.day >= S.kid.d + KID_DAYS, hero: [6.4, 8.6], cast: KID_CAST([3.6, 5.6], { kid: [4.6, 6.2] }), s: [
    '*: 搖籃空了。', 'me!: {kid}？！', sp7({ leon: '噓。別出聲。……你看。', liv: '噓！不要叫，你看你看！', vera: '別動。……這一刻，我不想錯過。', ceres: '沒事，我一直看著。你站在那裡，不要動喔。', dune: '看。', xilo: '別過來。站那裡就好。讓孩子自己走。', ewan: '請站在那裡。距離剛剛好。' }),
    '*: {kid}扶著椅子，搖搖晃晃地站著，看著你。然後，放開了手。', ['mv', 'kid', 5.2, 7], '*: 一步。兩步。三步。', 'kid!: 啊！', ['mv', 'kid', 5.9, 7.9], '*: 最後半步是用撲的。你接住了。',
    'kid♪: {par}！', 'me!: ……剛剛，是在叫我嗎？', sp7({ leon: '……我教了十天「里昂」。沒關係，我沒有在意。……晚點再教一次。', liv: '好好喔！那我呢？我呢！', vera: '我聽見了。很清楚。……我會把今天的星星記下來。', ceres: '三步半。我會寫在紀錄上。不是病歷，是我們家的。', dune: '三步半。……接得好。', xilo: '第一次走路就知道往哪裡走。比很多大人厲害。', ewan: '走得很直。這一點，完全不像我。太好了。' }, '♥'),
    'kid: {sp}！', sp7({ leon: '……咳。沙子跑進眼睛裡。家裡為什麼會有沙子。', liv: '聽到了嗎！再一次！再叫一次嘛！', vera: '……再叫一次，好嗎？', ceres: '……嗯。我在這裡。', dune: '……嗯。', xilo: '……風有點大。我知道，窗戶關著。', ewan: '……是。我在。……我一直都在。' }, '♥'),
    { q: [['慢慢長大就好', 30, ['kid♪: 嘿嘿。']], ['明天一起去田裡玩吧', 30, ['kid♪: 田！地瓜！']]] }, '*: 從這天起，家裡多了一個跑來跑去的小小腳步聲。'], done: () => { kidLove(100); }, note: '白天天氣好會在農場玩，早上和傍晚在家' },
  { id: 'kd4', t: '比人還高的水壺', on: 'farm', at: 'farm', min: 600, now: 1, ...KID_ONLY, if: () => kidBig() && S.sc.kd3 && S.day >= S.sc.kd3 + 6 && S.wx === 'sun', hero: [11.6, 9.4], cast: KID_CAST([7.2, 7.8], { kid: [13.4, 9.2] }), s: [
    '*: 澆水壺在走路。', 'me?: ……水壺？', 'kid!: 是我！', '*: 水壺後面露出一撮翹起來的頭髮。', 'kid: 我要幫忙。我會。', 'me: 很重喔。', 'kid…: 不重。……一點點重。', ['mv', 'kid', 12.4, 9.4], '*: 走一步，灑一點。走一步，灑一點。走到田邊，水壺空了。', 'kid…: ……沒有了。',
    { q: [['沿路的草都喝飽了呢', 30, ['kid!: 草也會渴嗎？', 'me: 會啊。它們今天很高興。', 'kid♪: 那我明天也給它們喝！']], ['我們一起提，一人一邊', 30, ['*: 四隻手提著一個水壺，走得更歪了。', 'kid♪: {par}那邊比較重，因為{par}比較大！']]] },
    sp7({ leon: '姿勢不錯。重心再低一點。……我是說，做得好。', liv: '哇，小花們有新的小園丁了！', vera: '今天本來想下一點小雨。……不需要了。', ceres: '衣服溼了，等一下要換喔。……再玩一下也可以。', dune: '小的水壺。今天做。', xilo: '一次走不完的路，就走兩次。我們家的人，都這樣。', ewan: '提把的高度不對。我今晚做一個小的，剛好是這雙手的大小。' }, '♪'), 'kid♪: 我每天都要幫忙！說好了！'], done: () => { kidLove(80); }, note: '以後在農場找孩子聊天，會幫忙澆水' },
  { id: 'kd5', t: '一根蠟燭', on: 'home', at: 'home', min: 1140, now: 1, ...KID_ONLY, if: () => kidBig() && kidBday() && S.min >= 1020, hero: [6, 7.6], cast: KID_CAST([3.8, 6], { kid: [5.2, 6] }), s: [
    '*: 桌上放著一個小小的蛋糕，插著一根蠟燭。', 'kid?: 為什麼有火？', 'me: 因為今天是你的生日。去年的今天，你來到我們家。', 'kid: 我從哪裡來的？', sp7({ leon: '……這個問題，比打仗難。', liv: '從我們一起掛的那顆鈴鐺裡喔！', vera: '從一個沒有風的早晨來的。', ceres: '從我們每天都在想的地方來的。', dune: '搖籃。鈴響了。你在。', xilo: '走很遠很遠的路來的。所以那天你睡得很熟。', ewan: '從我們留著的那個位置來的。' }),
    'kid…: 那我走的時候，會不會迷路？', { q: [['不會，鈴聲會帶你回家', 40, ['kid♪: 嗯！我聽過！叮——！']], ['迷路了我們就去找你', 40, ['kid♪: 那我就站在原地，不亂跑！']]] }, 'me: 先許個願，再把蠟燭吹熄。', 'kid: 我希望，明年蛋糕大一點！', sp7({ leon: '……願望說出來了。', liv: '哈哈，這個一定會實現！', vera: '這個預言，我可以保證。', ceres: '那要多刷一次牙喔。', dune: '好。大的。', xilo: '這麼小的願望，我們家負擔得起。', ewan: '我會把桌子也做大一點。' }, '♪'), '*: 呼。燭光熄了，屋子裡還是很亮。'], done: () => { kidLove(100); }, gift: { dish_applepie: 1, it_strawberry: 3 } },
  { id: 'kd6', t: '長大以後', on: 'farm', at: 'farm', min: 1070, now: 1, ...KID_ONLY, if: () => kidBig() && S.sc.kd4 && kidHearts() >= 6 && S.min >= 960 && S.min < 1080 && S.wx === 'sun', hero: [12, 9.6], cast: { kid: [13.6, 9.4] }, s: [
    '*: 太陽快下山了。兩個人坐在田邊，影子一長一短。', 'kid: {par}，長大是什麼時候？', 'me: 不知不覺的時候吧。', 'kid: 那我長大以後，要做很多事。', 'kid♪: 早上澆水，中午煮湯，下午跟{sp}一起工作，晚上去掛鈴鐺！', 'me♪: 好忙喔。', 'kid…: ……這樣的話，還有時間跟{par}坐在這裡嗎？',
    { q: [['這裡永遠有你的位置', 50, ['kid♪: 那我長大以後，換我幫你留位置！']], ['那就每天傍晚約在這裡', 50, ['kid♪: 打勾勾！{par}不可以忘記！']]] }, ['toll', 1], '*: 遠遠地，月見丘的風鈴響了。', 'kid♪: 啊，要回家了！', '*: 小小的手伸過來，牽得很緊。'], done: () => { kidLove(60); }, gift: { it_bless: 1 } },
);

/* ---------- 平常說的話 ---------- */
const KID = (() => {
  const LINES = ['{par}，地瓜為什麼不說話？我叫它好多次了。', '我今天數了羊。一隻，兩隻，好多隻。', '我剛剛跌倒了，沒有哭。……只有一點點。', '你看，這顆石頭長得像里昂叔叔。', '波波叔叔說這個只要九十九元。我說我只有一塊，他就哭了。', '{sp}說不可以把蟲放進口袋。那放進帽子呢？', '我會寫自己的名字了！可是有一筆跑掉了。', '莉芙姐姐給我一朵花。我問它的名字，它說它在睡覺。', '長大以後，我也要跟{par}一樣，走路很快很快。', '我跟影子賽跑，我們平手。', '{par}的手好大。……有泥土的味道，我喜歡。', '杜恩叔叔今天跟我說了三個字！', '我把好吃的留到最後，結果忘記放在哪裡了。', '雲會不會累？它們一直在走。', '我可以養那個圓圓的嗎？……史萊姆。我會餵牠。'];
  const SEA = [['花瓣掉在我的頭上，我沒有動，怕它痛。', '春天的風，聞起來像綠色。'], ['西瓜……我們家為什麼沒有種西瓜？', '太陽好大，我躲在{par}的影子裡。'], ['我踩葉子，它們會說「沙沙」。', '今天撿了七片紅葉。第八片送你。'], ['我吐了一口氣，它變成白白的，跑掉了！', '我堆了一個雪人，叫牠小地瓜。']];
  const HI = ['{par}，你不在的時候，我有幫你看家喔。', '我最喜歡這個家。第二喜歡是地瓜。', '等我長高，換我揹{par}。', '我今天跟鈴鐺說了，要讓{par}早點回來。真的有用耶。'];
  const NOW = [[() => S.min < 600, ['早安！我比太陽早起床！……一點點。', '{par}早安。我的鞋子左右又打架了。']], [() => S.min >= 1140, ['我不想睡……我只是……眼睛休息一下。', '睡覺以前，要說一個故事。要有狼的那種，好的狼。']], [() => S.wx !== 'sun' && seaOf() !== 3, ['雨在敲窗戶，它是不是也想進來？', '今天不能去田裡。那我們當一天的地瓜，躺在被子裡。']], [() => S.wx !== 'sun' && seaOf() === 3, ['下雪了！地板變成一張白紙了！']], [() => festOf(S.day), ['今天是節日！我可以晚一點睡嗎？一點點就好！']], [() => S.pets.length, ['我跟魔物小屋的大家說過早安了。牠們都聽得懂。']], [() => S.mate, ['{par}有朋友一起走，那我就放心了。']], [() => S.hp < S.mhp * .4, ['{par}受傷了嗎？我幫你吹吹。呼——。']], [() => myDay(), ['{par}生日快樂！我畫了你。這個圓圓的是頭，這個也是圓圓的，是地瓜。']], [() => S.spouse && onDay(BDAY[S.spouse]), ['今天是{sp}的生日！我準備了一個祕密。是抱抱。……啊，說出來了。']]];
  const BYSP = { leon: ['{sp}教我站直。站到最後，他自己先睡著了。', '{sp}說怪物不可怕。可是蟑螂跑出來，他叫得比我大聲。'], liv: ['{sp}跟花說話的時候，我就幫花回答。', '{sp}說，每天都要把喜歡說出來。喜歡{par}！'], vera: ['{sp}把一顆小星星放在我房間。說是借的，要還。', '{sp}說她知道明天的天氣，可是不知道我明天要玩什麼。'], ceres: ['{sp}說洗手要唱完一首歌。我唱了最長的那首。', '{sp}聽了我的心跳，說裡面住了一隻小兔子。'], dune: ['{sp}做了一匹木馬。他說「馬」。我說「馬！」', '{sp}的鬍子……沒有鬍子？那刺刺的是什麼？'], xilo: ['{sp}說跟著他的腳印走就不會滑倒。可是他的腳印好大，我要用跳的。', '{sp}煮的粥，我有吃完喔。……加了很多糖。'], ewan: ['{sp}又走到倉庫去了。我牽他回來的。', '{sp}幫我量身高，畫了一條線。他說那是全家最重要的一條線。'] };
  /* 伴侶聊到孩子：寶寶的時候、會走路以後 */
  const SPK = { leon: [['我站在搖籃旁邊站崗。……一整晚沒有動。', '{kid}笑了。我確定是對我笑的。你別告訴我那是打嗝。'], ['{kid}問我劍重不重。我說，沒有抱你重。', '今天教{kid}站姿。結果我陪著玩了一下午。']], liv: [['{kid}今天看到花，眼睛睜得好大！', '我唱外婆的歌，{kid}一下子就睡著了。'], ['{kid}幫每一盆花都取了名字。有三盆叫地瓜。', '{kid}今天送我一朵蒲公英。是最棒的花！']], vera: [['我把搖籃上面的天花板，變成一點點星空。只有一點點。', '{kid}晚上哭的時候，窗外剛好會下小雨。……不是我。大概不是。'], ['{kid}問我星星住哪裡。我說，有一顆住在我們家。', '我不看{kid}的未來。每天猜一點，比較有意思。']], ceres: [['體溫正常，胃口正常，可愛……超出正常值。', '你也去睡一下吧。{kid}我看著，你我也看著。'], ['{kid}幫布偶包了繃帶。包得比我第一次好。', '{kid}今天有乖乖喝水。你呢？']], dune: [['搖籃。不會響的那種木頭。會吵醒，就不好。', '……睡著了。我不敢動。手麻了。'], ['{kid}在鐵匠鋪敲了一根釘子。歪的。我掛在牆上了。', '小椅子。又要做大一點的。……長得真快。']], xilo: [['我跟{kid}說了一整晚的山。一次都沒有打斷我，是很好的客人。', '走路要輕。……我在雪上練過，沒問題。'], ['{kid}說長大要當嚮導。我說，先學會自己穿鞋。', '回家的路上，有人在門口等你。……原來是這種感覺，我懂小夜了。']], ewan: [['我把家裡所有的桌角都包起來了。十四個。', '{kid}哭的時候，我會走過去。……這條路，我一次都沒有走錯。'], ['{kid}牽著我去店裡。現在是我們家最會認路的人。', '門框上的線，又高了一點。我每次都量兩遍，捨不得量太快。']] };
  const GAMES = [
    ['捉迷藏！我躲，{par}找！', [['從一數到十，慢慢數', '你怎麼知道我在桶子後面！……腳跑出來了？'], ['故意找不到', '嘿嘿嘿，我在這裡！{par}好笨喔！']]],
    ['我們來當魔物！{par}當什麼？', [['我當史萊姆', '史萊姆要用滾的！{par}沒有滾！'], ['我當很大的狼', '那我騎在你背上！小夜，出發！']]],
    ['我們來數，看誰先數到一百！', [['認真數', '七十八，七十九，八十……六十一。啊。'], ['讓孩子先數', '一、二、三、一百！我贏了！']]],
    ['幫我蓋一個房子！', [['用樹枝蓋', '地瓜可以住進去了！它說謝謝。'], ['用石頭蓋', '好堅固喔！杜恩叔叔看到會說「嗯」！']]],
    ['{par}，那片雲像什麼？', [['像一隻羊', '那牠旁邊的是牠的小孩。跟我們一樣！'], ['像一鍋湯', '我餓了……']]],
    ['我們來跳舞！轉圈圈的那種！', [['牽著手轉', '哇——！再一次！再快一點！'], ['轉到兩個人都暈了', '房子在動！房子也在跳舞！']]],
  ];
  const FAV = { b: ['dish_bakedpotato', 'dish_corn', 'dish_pancake', 'it_strawberry', 'dish_applepie', 'dish_pizza', 'dish_cookie', 'dish_potatoball'], g: ['dish_strawmilk', 'dish_bakedpotato', 'dish_pancake', 'dish_orange', 'it_cherry', 'dish_icecream', 'dish_strawcake', 'dish_icebowl'] };
  const FIND = [['it_fdaisy', 'it_herb', 'it_berry'], ['it_herb', 'it_berry', 'it_fdaisy'], ['it_mushroom', 'it_potato', 'it_herb'], ['it_wood', 'it_mushroom', 'it_herb']], last = {};
  const one = (l, k) => { let t = pickOne(l); if (l.length > 1) while (t === last[k]) t = pickOne(l); last[k] = t; return t; };
  const talk = () => { const jt = KID.jobTalk(); if (jt && !kidBday()) return jt; const n = NOW.filter(q => q[0]()).flatMap(q => q[1]); if (kidBday()) return '我今天生日！我大一歲了，你看，有沒有變高？'; return one(n.length && Math.random() < .4 ? n : [...LINES, ...SEA[seaOf()], ...(BYSP[S.spouse] || []), ...(kidHearts() >= 5 ? [...HI, ...HI] : [])], 'k'); };
  const say = (t, c, sub) => UI.say(kidName(), 'face_' + kidArt(), kidText(t), c.map(q => ({ ...q, t: kidText(q.t) })), sub || `${'♥'.repeat(kidHearts())}${'♡'.repeat(10 - kidHearts())}`);
  function menu(t) {
    const k = S.kid; say(t, [{ t: '聊天', main: 1, fn: () => menu(talk()) }, { t: k.y === S.day ? '一起玩（今天玩過了）' : '一起玩', off: k.y === S.day, fn: play }, { t: k.e === S.day ? '給點心（今天吃過了）' : '給點心', off: k.e === S.day, fn: () => UI.kidSnack() }, ...(KID.able() ? [{ t: '幫什麼忙', fn: KID.job }] : []), { t: '離開', fn: UI.close }]);
  }
  /* 每天第一次聊天：在農場會幫忙澆幾格水，不然會拿出今天撿到的東西 */
  function open() {
    const k = S.kid; if (k.t === S.day) return menu(talk()); k.t = S.day; kidLove(20); exp('social', 2); let t = talk();
    const dry = S.sc.kd4 && WORLD.mapId === 'farm' ? Object.keys(S.plots).filter(id => { const p = S.plots[id]; return p.c && !p.x && !p.w && p.g < CROPS[p.c].days; }).slice(0, kidHearts() >= 6 ? 6 : 4) : [];
    if (dry.length) { dry.forEach(id => { const p = S.plots[id]; p.w = 1; if (p.s == null) p.s = S.min; WORLD.cell(id); }); SFX.water(); t = one(['我澆了{n}格！鞋子也澆了。', '{par}你看，這{n}格是我澆的！', '我幫了{n}棵。它們說好喝。'], 'w').replace('{n}', ' ' + dry.length + ' '); }
    else if (Math.random() < .6) { const g = pickOne(FIND[seaOf()]); give(g); UI.got(g, 1); SFX.ok(); t = one(['這個給你！我找到的。', '{par}，手伸出來。……給你！', '我藏了一個好東西，只給你看。'], 'g'); }
    save(); UI.hud(); menu(t);
  }
  function play() { const k = S.kid, [t, c] = one(GAMES, 'p'); k.y = S.day; kidLove(30); S.min += 20; save(); say(t, c.map(([a, b]) => ({ t: a, wide: 1, fn: () => { SFX.love(); UI.tick(); menu(b); } })), '一起玩'); }
  function snack(it) { const k = S.kid, D = ITEMS[it], fav = FAV[k.g].includes(it), bad = D.cat === '失敗品'; take(it); k.e = S.day; kidLove(bad ? 5 : fav ? 45 : 20); SFX[bad ? 'ok' : 'love'](); save(); UI.hud(); menu(bad ? '……這個黑黑的，是點心嗎？……我吃一口就好。' : fav ? one([`${D.name}！我最喜歡的！{par}最好了！`, `嗯——！${D.name}！我可以每天都吃嗎？`], 'e') : one([`是${D.name}！謝謝{par}！`, '好吃！一半給你。……小的那一半。'], 'e')); }
  /* 搖籃裡的寶寶 */
  function baby() {
    const k = S.kid, left = Math.max(1, k.d + KID_DAYS - S.day), f = t => UI.say(kidName(), 'face_baby', kidText(t), [{ t: k.b === S.day ? '輕輕搖一搖' : '抱一抱', main: 1, fn: () => { if (k.b !== S.day) { k.b = S.day; kidLove(15); save(); SFX.love(); return f(one(['（{kid}抓住了你的手指，不肯放。）', '（{kid}看著你，咯咯地笑了。）', '（{kid}在你懷裡打了一個小小的呵欠。）'], 'b')); } SFX.ting(); f('（鈴鐺輕輕響了一聲。{kid}睡得很熟。）'); } }, { t: '讓孩子睡吧', fn: UI.close }], `寶寶，大約 ${left} 天後會走路`);
    f(S.min >= 1140 || S.min < 480 ? '……呼……呼……' : one(['啊——。', '噗噗。', '……呼嚕。', '呀！'], 'c'));
  }
  /* 和伴侶再談一次 */
  function ask(v) { const V = VIL[v], y = { leon: '……嗯。我去把門檻磨平。', liv: '真的嗎！我好高興！', vera: '……嗯。我也準備好了。', ceres: '嗯。我們一起。', dune: '嗯。明天做搖籃。', xilo: '好。……我去外面站一下，馬上回來。', ewan: '好的。圖我早就畫好了，放在抽屜裡。' }[v]; UI.say(V.name, 'face_' + v, '家裡多一個孩子的事……你想好了嗎？', [{ t: '我想要有個孩子', main: 1, wide: 1, fn: () => { S.kw = S.day; save(); SFX.love(); UI.say(V.name, 'face_' + v, y, [{ t: '一起做搖籃吧', fn: () => { UI.close(); UI.toast('兩個人開始做搖籃了。過幾天的早上，回家看看', 1); } }]); } }, { t: '再等等', fn: () => NPC.menu(v, '好。不急，什麼時候都可以。') }]); }
  const spouse = v => { if (S.spouse !== v || !kidNamed() || Math.random() > .4 || !SPK[v]) return ''; return kidText(one(SPK[v][kidBig() ? 1 : 0], 's')); };
  const wantAsk = v => S.spouse === v && !!S.sc.kd1 && !S.kid && !(S.kw > 0);

  /* ---------- 在地圖上（world.js 會把這些加進場景） ---------- */
  const world = {
    /* 搖籃：寶寶來了自動擺好，長大以後收走。沒地方放就先放倉庫 */
    crib() {
      if (this.mapId !== 'home' || !S.kid) return; const i = S.home.findIndex(f => f.k === 'h_crib');
      if (kidBig()) { if (S.furn.h_crib) delete S.furn.h_crib; if (i >= 0) { S.home.splice(i, 1); this.room(); } return; } if (i >= 0 || S.furn.h_crib) return;
      const f = { k: 'h_crib', u: 0, v: 0 }, b = this.spot(f, 5, 7); if (b) { [f.u, f.v] = b; S.home.push(f); } else { S.furn.h_crib = 1; this.time.delayedCall(1500, () => UI.toast('家裡沒有空位，搖籃先放在倉庫。按「佈置」就能擺出來')); } this.room();
    },
    kidOn() {
      this.kid = null; this.crib(); if (S.kid && !S.kid.n) this.time.delayedCall(1100, function f() { const W = WORLD; if (!S.kid || S.kid.n || W.leaving || W.cine) return; if (UI.busy()) return W.time.delayedCall(800, f); UI.kidForm(); });
      if (['farm', 'barn'].includes(this.mapId) && S.min >= 720 && !this.cine && !this.pend) this.time.delayedCall(900, () => { if (WORLD === this && !this.leaving) KID.care(); });
      if (kidAt() !== this.mapId) return; const q = this.kidSpot(this.mapId === 'home' ? XY(5, 7) : this.mapId === 'barn' ? { x: 5.5 * T, y: 7.4 * T } : { x: 12.8 * T, y: 9.4 * T }, 3) || { x: this.p.x, y: this.p.y }, k = 'n_' + kidArt(), o = this.kid = { v: 'kid', x: q.x, y: q.y, f: 0, fl: false, w: 0, t: 1.5, path: null }; o.sh = this.add.image(o.x, o.y - 2, 'shade_').setDepth(-500).setScale(.68); o.spr = this.add.sprite(o.x, o.y, k, 0).setScale(HV.npc * kidZ()).setOrigin(.5, .955).setDepth(o.y);
      o.mk = this.add.text(o.x, o.y - 92, '', { resolution: 2, fontFamily: FONT, fontStyle: 'bold', fontSize: '30px', color: '#ffd84a', stroke: '#4a2f1d', strokeThickness: 7 }).setOrigin(.5).setDepth(79001);
    },
    kidSpot(c, r) { for (let i = 0; i < 24; i++) { const a = rnd(0, 6.283), d = rnd(.4, r) * T, x = c.x + Math.cos(a) * d, y = c.y + Math.sin(a) * d * .8; if (!this.bad(x, y) && (!this.M.room || this.canReach(x, y)) && x > T && y > T && x < (this.M.w - 1) * T && y < (this.M.h - 1) * T) return { x, y }; } return null; },
    kidUp(dt) {
      const o = this.kid, p = this.p; if (!o) return; const d = Math.hypot(p.x - o.x, p.y - o.y), near = d < 1.9 * T || this.cmd && this.cmd.o === o; if ((o.c = (o.c || 0) - dt) <= 0) { o.c = .5; const m = kidAt() === this.mapId && S.kid.t !== S.day ? '♪' : ''; if (o.mk.text !== m) o.mk.setText(m); if (kidAt() !== this.mapId && d > 6 * T) { [o.spr, o.sh, o.mk].forEach(q => q.destroy()); this.kid = null; return; } }
      if (near) { o.path = null; o.w = 0; o.t = rnd(.6, 1.6); const dx = p.x - o.x, dy = p.y - o.y; if (Math.abs(dx) > Math.abs(dy)) { o.f = 8; o.fl = dx > 0; } else { o.f = dy > 0 ? 0 : 4; o.fl = false; } }
      else if (o.path && o.path.length) { const q = o.path[0], dx = q.x - o.x, dy = q.y - o.y, e = Math.hypot(dx, dy), s = 104 * dt; if (e <= s) { o.x = q.x; o.y = q.y; o.path.shift(); if (!o.path.length) { o.w = 0; o.t = rnd(1, 3.5); } } else { o.x += dx / e * s; o.y += dy / e * s; o.w += dt * 9; if (Math.abs(dx) > Math.abs(dy) * .9) { o.f = 8; o.fl = dx > 0; } else { o.f = dy > 0 ? 0 : 4; o.fl = false; } } }
      else if ((o.t -= dt) <= 0) { const h = this.mapId === 'farm' && Math.hypot(o.x - 12.8 * T, o.y - 9.4 * T) > 9 * T ? { x: 12.8 * T, y: 9.4 * T } : o, q = this.kidSpot(h, this.M.room ? 3 : 4.5); o.path = q ? this.route(o.x, o.y, q.x, q.y, 0, 1500) : null; o.t = 1; }
      o.spr.setPosition(o.x, o.y).setDepth(o.y).setFrame(o.f + Math.floor(o.w) % 4).setFlipX(o.fl); o.sh.setPosition(o.x, o.y - 2); o.mk.setPosition(o.x, o.y - 96 + Math.sin(performance.now() / 250) * 4);
    },
  };
  return { world, open, menu, snack, baby, ask, spouse, wantAsk, fav: () => FAV[S.kid.g], text: kidText, all: { LINES, SEA, HI, NOW, BYSP, SPK, GAMES, FAV, FIND } };
})();
