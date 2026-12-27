/* 節日活動：每個節日有一位主持人在會場等，點主持人就能參加，也能找喜歡的人一起逛。
   S.fz：{ 節日代號: { y 第幾年, r 今年的名次 3 金 2 銀 1 銅 0 參加, n 玩了幾次, w 跟誰逛過 } }、S.medal：{ 節日代號: 歷年最好 }
   加新節日：在 data.js 的 FEST 加一筆，再到這裡的 FAIRS 加同一個代號 */
"use strict";
const FAIRS = {
  f1: { v: 'barton', pl: 'town', t: [540, 1080], g: 'sow', n: '播種比賽', how: '地上冒出種子就點一下，石頭不要點。25 秒內播越多越好。', hi: '今天是播種日。來比一比，誰的手腳快。輸的人，要幫我刷牛。' },
  f2: { v: 'liv', pl: 'town', t: [540, 1080], g: 'pick', n: '花束比賽', kind: 'flower', cnt: 3, how: '選三朵花綁成一束。種類不一樣、又是當季的花，分數比較高。花店可以買花。', hi: '花祭開始囉！今天的主角是花，還有拿著花的你！要不要綁一束來參加？' },
  f3: { v: 'popo', pl: 'town', t: [1080, 1400], g: 'pick', n: '料理大賽', kind: 'dish', cnt: 1, how: '拿出一道料理讓評審試吃。越難的料理、做過越多次、清涼的料理，分數越高。', hi: '夏日祭料理大賽，馬上開始！評審是我……的肚子！還有另外兩位。' },
  f4: { v: 'leon', pl: 'forest', t: [1200, 1420], g: 'memo', n: '提燈試膽', how: '燈籠會照順序亮起來。記住順序，再照著點一次。每過一關，就多一盞。', hi: '人到齊了。規則很簡單，記住燈籠亮的順序，就能走出來。……我站在這裡。不是害怕，是在守門。' },
  f5: { v: 'ceres', pl: 'lake', t: [1140, 1400], g: 'stack', n: '疊月見糰子', how: '糰子會左右移動，點一下就放下去。疊歪了會倒，看能疊多高。', hi: '月亮出來了，好圓喔。我蒸了好多糰子，來疊疊看好不好？倒了也沒關係，倒了就吃掉。' },
  f6: { v: 'barton', pl: 'town', t: [540, 1080], g: 'pick', n: '作物評比', kind: 'crop', cnt: 1, how: '拿出最得意的作物或水果。當季、等級高、長得久的，分數比較高。', hi: '豐收祭。讓大家看看，你這一年種出了什麼。……大的不一定贏，用心的才會。' },
  f7: { v: 'dune', pl: 'smith', t: [540, 1080], g: 'beat', n: '打鐵比賽', how: '記號走到金色區域時，敲下去。一共八下，越準分數越高。', hi: '爐火節。……鎚子，拿著。聽鐵的聲音。準的時候，敲。' },
  f8: { v: 'vera', pl: 'town', t: [1140, 1400], g: 'star', n: '接流星', how: '流星劃過就點下去。小顆的一分，又快又亮的三分。一共 25 秒。', hi: '今晚的星星，會掉下來很多。……不是我弄的。去接吧，接到的，算你的。' },
  f9: { v: 'leon', pl: 'town', t: [1200, 1435], g: 'fire', n: '跨年煙火', how: '選三發煙火送上天，再許一個新年的願望。', hi: '最後一天了。煙火由你來放。……去年是我放的，大家說太整齊了，像在訓練。' },
};
const FAIR_PL = { smith: { n: '鐵匠鋪前面', map: 'town', hero: [8.6, 24.2], cast: [6.8, 23.6] } }, fairPl = f => FAIR_PL[f.pl] || DATE_PL[f.pl];
const FAIR_GOAL = { sow: [8, 14, 20], star: [10, 18, 28], beat: [8, 13, 18], memo: [1, 3, 5], stack: [3, 6, 9] }, FAIR_GIFT = [{ coin: 100 }, { coin: 250 }, { coin: 500, it_bless: 1 }, { coin: 1000, it_bless: 2 }], RANK = ['參加獎', '銅牌', '銀牌', '金牌'];
/* 一起逛：o 會場的樣子、c 兩個選項和結果、k 孩子在場時說的話、其他是每個人在這個節日說的話 */
const FAIR_S = {
  f1: { t: '種下今年', o: '廣場上排滿了種子袋。大家的指甲縫裡，都有一點新鮮的土。', c: [['一起挑一包種子', '你們挑了一包，沒有寫名字的種子。長出來是什麼，到時候才知道。'], ['在空盆裡種一顆', '兩隻手同時去撥土，碰在一起，誰都沒有先收回去。']], k: '我的種子要種在門口！這樣它一長大，就會跟我說早安！',
    leon: '土要壓平，但是不能太用力。……跟教學生一樣。', liv: '♪你聽，種子在袋子裡面沙沙沙的，它們也在興奮喔！', vera: '這一顆，會開得很好。……這不是預言。是看到你種，才這樣想。', ceres: '種下去以後，就是等了。跟照顧病人一樣，要相信它自己會好。', dune: '鏟子。……新的。把手，照你的手做的。', xilo: '山上種什麼都不長。所以我每年下山，都會看別人的田看很久。', ewan: '種子的間隔，剛好七公分。……是你擺的？真是太好了。' },
  f2: { t: '花都在看', o: '整個小鎮都是花。連告示板都被插了一枝小雛菊。', c: [['幫對方別上一朵花', '別好以後，誰都沒有說話。旁邊的人倒是都笑了。'], ['一起撒花瓣', '花瓣飛得很高，慢慢地落下來，落了滿頭滿肩。']], k: '這朵花給{par}，這朵給{sp}，這朵……這朵是我的！',
    leon: '這束，給你。……莉芙幫我挑的。不過，錢是我自己存的。', liv: '♥今天每一朵花都很漂亮。可是我一直在看你，怎麼辦！', vera: '我不適合拿花。……是嗎。那，就拿到花祭結束。', ceres: '好香喔。如果診所也能是這個味道，大家就不會怕打針了。', dune: '花。……太小。怕捏壞。你幫我拿。……我拿你的手。', xilo: '♪山上一年只有兩種顏色，白的跟更白的。這裡，也太過分了吧。', ewan: '這裡的花，沒有一盆是對齊的。……我今天，覺得很好看。' },
  f3: { t: '夏天的聲音', o: '燈籠一盞接一盞亮起來。烤玉米的香味，從這頭飄到那頭。', c: [['分一根烤玉米', '一人咬一邊，咬到中間的時候，兩個人都停了一下。'], ['找個好位置看煙火', '第一朵煙火開的時候，你看到的，是對方眼睛裡的那一朵。']], boom: 1, k: '好大聲！可是好漂亮！再一個！再一個！',
    leon: '人很多。手給我。……不是怕你走丟。好吧，是怕我走丟。', liv: '♪煙火好像會飛的花喔！一開就謝，可是大家都記得它！', vera: '我可以讓風停一下。這樣，煙會散得比較慢。……只有這裡。', ceres: '♪今天診所只收到兩個吃太多的。所以，我可以待到最後！', dune: '火。……飛上去的火。我打的火，都往下掉。這個，好看。', xilo: '我第一次在下面看煙火。以前都是從山頂往下看，像地上長了花。', ewan: '那朵是圓的。那朵，也是圓的。……做的人，非常用心。' },
  f4: { t: '不害怕的理由', o: '森林入口只點了一盞燈。樹影搖搖晃晃，像有人在招手。', c: [['我走前面', '走了十步，你發現後面的人緊緊抓著你的衣角。'], ['我們一起走', '並肩走的時候，連影子都只有一個。']], k: '我才不怕！……{par}的手借我。不是我怕，是手怕。',
    leon: '有聲音。……是貓頭鷹。我知道是貓頭鷹。我只是，站近一點。', liv: '哇！……啊，是葉子。對不起喔葉子，我叫得太大聲了。', vera: '這裡沒有鬼。我看過了。……有的話，它也會先怕我。', ceres: '我、我帶了繃帶。跌倒的話，不用擔心……呀！什麼東西碰到我！', dune: '黑。……看不到。你說話。我跟著你的聲音走。', xilo: '森林的晚上不可怕。會怕的是沒有腳印的路。……這裡有你的腳印。', ewan: '我一點都不害怕。……因為我根本不知道，我們走到哪裡了。' },
  f5: { t: '兩個月亮', o: '月亮有兩個，一個在天上，一個在湖裡。', c: [['一起吃糰子', '最後一顆推來推去，最後剝成兩半，一人一半。'], ['靜靜地看月亮', '誰都沒有說話。蟲聲、水聲，還有很近的呼吸聲。']], k: '月亮掉進水裡了！{sp}快撈！……啊，它又回去了。',
    leon: '月亮很亮。今晚不用點燈，也看得清楚你的臉。', liv: '♥月亮好像在笑喔。它一定也覺得，今天坐在這裡很幸福！', vera: '滿月的時候，魔法最不聽話。……我也是。今晚的話，不要太當真。……要當真。', ceres: '你看，糰子跟月亮一樣圓。我捏了一整個下午，偷偷藏了一顆愛心形的給你。', dune: '月亮。像剛磨好的盾。……沒有人舉過它。大家都平安。', xilo: '山頂看月亮比較近。可是比較冷，而且旁邊沒有人。……還是這裡好。', ewan: '這是我看過最圓的東西。沒有量，我就知道。……跟你一起看，更圓了。' },
  f6: { t: '滿滿的籃子', o: '南瓜、玉米、地瓜，堆得像一座小山。每一籃都寫著名字。', c: [['交換籃子裡的東西', '換來換去，最後你拿到的，都是對方最喜歡的。'], ['跟大家一起跳舞', '踩錯了三次，笑了四次。沒有人在算拍子。']], k: '這顆南瓜比我還大！我可以住進去嗎？',
    leon: '這些，都是你種的。……我以前守著鎮，不知道守的是什麼。現在看到了。', liv: '♪每一顆都長得好好喔！大家辛苦了！啊，你也辛苦了！', vera: '今年的風，都很聽話。……因為我跟它們說，那邊是你的田。', ceres: '大家的臉色都好好。有好好吃飯的一年，就是最好的一年。', dune: '鋤頭。用了一年。……沒壞。因為你，用得很好。', xilo: '好重！這一籃，在山上可以吃一個冬天。……不是，我今天就想吃完。', ewan: '堆得很高，卻沒有倒。……這是很好的結構。而且，看起來很好吃。' },
  f7: { t: '爐子旁邊', o: '鐵匠鋪的爐火燒得很旺。外面下著雪，裡面暖得想睡覺。', c: [['一起烤火', '四隻手排成一排，伸向同一個爐子。'], ['在鐵片上刻名字', '兩個名字，刻得有點歪。杜恩說，歪的，才認得出來是誰刻的。']], k: '火在跳舞！我也會跳！……好燙好燙，用看的就好。',
    leon: '這把劍，也是在這裡重新打過的。……修過的地方，反而最不容易斷。', liv: '好暖喔！花店冬天冷冷的，我可以把花都搬來這裡嗎？', vera: '這種火，沒有魔法。……可是，比我的暖。真不甘心。', ceres: '暖呼呼的……。啊，不行，會睡著。你要跟我說話喔。', dune: '今天。爐火的節日。……火，我顧。你，坐這裡。最暖的位置。', xilo: '驛站的爐子跟這個比，像一根蠟燭。……我決定了，今天晚上不回去。', ewan: '火焰沒有一刻是整齊的。……可是，看著很安心。跟你一樣。' },
  f8: { t: '第七顆流星', o: '雪停了。天空黑得很乾淨，星星多得快要滿出來。', c: [['一起許願', '你問對方許了什麼。對方說，說出來就不用實現了，因為已經有了。'], ['蓋同一條毯子', '毯子有點小。所以，要靠得很近。']], k: '我許願了！我說……不能說！可是跟布丁有關！',
    leon: '我不太會許願。……以前許的，都是「大家平安」。今年，多加了一個名字。', liv: '♪一顆、兩顆、三顆……哇，數不完！那就把全部都送給你！', vera: '♥我出生在有流星的晚上。大家說那是不好的兆頭。……你說呢？', ceres: '以前這個時間，我都在準備明天的藥。原來，天上一直都這麼漂亮。', dune: '星星。……打鐵的火花，飛上去，沒掉下來的。一定是。', xilo: '那顆是我的，那顆也是我的。……好吧，那顆最亮的，給你。', ewan: '星星的位置，沒有一顆是亂放的。……你也是。剛好在這裡。' },
  f9: { t: '最後一分鐘', o: '全鎮的人都到了廣場。大家抬著頭，一起倒數。', c: [['新年快樂', '第一句「新年快樂」，你們同時說了出來。'], ['明年也請多指教', '對方點點頭，把這句話，也一字一字還給你。']], boom: 1, k: '我沒有睡著！我一直、一直……都有醒著……呼。',
    leon: '新的一年。……我的目標跟去年一樣。站在你旁邊。', liv: '♥去年的今天，我一個人跟花說新年快樂。今年，第一個跟你說！', vera: '明年會發生什麼，我沒有看。……我想跟你一起，第一次知道。', ceres: '♥這一年，謝謝你照顧我。……咦，平常是我說「照顧」的。原來可以反過來。', dune: '一年。過得很快。……明年。也一起。後年。也是。', xilo: '以前跨年，我都跟雪人說新年快樂。它不回話。……你回一句嘛。', ewan: '秒針對齊的那一刻，我一向最期待。今年，我忘了看錶。……我在看你。' },
};
const FAIR = (() => {
  const X = () => UI._x, year = () => Math.floor((S.day - 1) / 120) + 1, cur = () => { const f = festOf(S.day); return f && FAIRS[f.id] ? { ...f, ...FAIRS[f.id], T: f.name } : null; }, rec = f => { S.fz = S.fz || {}; const o = S.fz[f.id]; return o && o.y === year() ? o : S.fz[f.id] = { y: year(), r: -1, n: 0, w: '' }; };
  const live = f => f && S.min >= f.t[0] && S.min < f.t[1], host = f => [f.v, 'leon', 'liv', 'ceres', 'popo'].find(v => S.met[v] && S.mate !== v && !DATING.at(v)) || f.v;
  /* 主持人現在該站在哪張地圖 */
  const at = v => { const f = cur(); return live(f) && S.met[host(f)] && host(f) === v ? fairPl(f).map : ''; };
  const is = v => { const f = cur(); return !!at(v) && WORLD && WORLD.mapId === fairPl(f).map; };
  function spawn(W) {
    const f = cur(); if (!f || W.cine || W.pend || fairPl(f).map !== W.mapId || S.wed) return; if (!W.flags) deco(W, f); if (!live(f)) return; const v = host(f); if (!S.met[v] || W.npcs.some(o => o.v === v && o.fair)) return;
    const i = W.npcs.findIndex(o => o.v === v); if (i >= 0) W.npcs.splice(i, 1).forEach(o => [o.spr, o.sh, o.mk].forEach(q => q.destroy())); const c = fairPl(f).cast, p = { x: c[0] * T, y: c[1] * T }, q = W.bad(p.x, p.y) || Math.hypot(p.x - W.p.x, p.y - W.p.y) < 50 ? W.kidSpot(p, 2.5) || p : p; W.npc(v, [q.x / T, q.y / T]); W.npcs[W.npcs.length - 1].fair = 1;
  }
  /* 會場的彩旗和燈籠 */
  function deco(W, f) { W.flags = []; const p = f.pl === 'smith' ? [[4.2, 24.4]] : W.mapId === 'town' ? [[12.4, 13.2], [15, 12.4], [17.6, 13.2]] : [[DATE_PL[f.pl].cast[0] - 2.4, DATE_PL[f.pl].cast[1] - 1.6], [DATE_PL[f.pl].cast[0] + 1.4, DATE_PL[f.pl].cast[1] - 1.8]]; p.forEach(([x, y], i) => { const s = W.add.image(x * T, y * T - 110, W.tex(f.t[0] > 1000 ? 'o_lamps' : 'o_flags')).setDepth(y * T + 400); s.setScale(2.7 * T / s.width); W.flags.push(s); }); }
  /* 煙火 */
  const COL = { red: [0xff6f7d, '紅色'], gold: [0xffd45e, '金色'], blue: [0x7fc4ff, '藍色'], green: [0x9be38a, '綠色'], pink: [0xffa8d8, '粉色'] };
  function boom(cols, gap = 650) {
    const W = WORLD; if (!W) return; (cols || ['gold', 'pink', 'blue', 'red']).forEach((c, n) => W.time.delayedCall(n * gap + 100, () => {
      const v = W.cameras.main.worldView, x = v.x + v.width * rnd(.22, .78), y = v.y + v.height * rnd(.2, .38), up = W.add.image(x, y + 420, W.tex('fx_puff')).setDepth(98000).setScale(.18).setTint(0xfff2c0); SFX.fire();
      W.tweens.add({ targets: up, y, duration: 480, ease: 'Sine.easeOut', onComplete: () => { up.destroy(); SFX.pop(); for (let r = 0; r < 2; r++) for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + r * .2, d = (r ? 90 : 165) + rnd(-10, 10), q = W.add.image(x, y, W.tex('fx_puff')).setDepth(98000).setScale(.3).setTint(r ? 0xfff6d8 : (COL[c] || COL.gold)[0]).setBlendMode('ADD'); W.tweens.add({ targets: q, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d + 34, scale: .05, alpha: 0, duration: 1250, ease: 'Cubic.easeOut', onComplete: () => q.destroy() }); } } });
    }));
  }
  /* ---------- 主持人的選單 ---------- */
  const say = (f, t, c) => { const v = host(f); UI.say(VIL[v].name, 'face_' + v, t, c, f.T); }, one = f => f.g === 'pick' || f.g === 'fire';
  function open(v) {
    const f = cur(); if (!is(v)) return false; const o = rec(f), left = one(f) ? 1 - o.n : 3 - o.n, hi = v === f.v ? f.hi : `今天是${f.T}！${f.n}開始了，要參加嗎？`, L = lovers(f);
    say(f, o.n ? o.r >= 0 && f.g !== 'fire' ? `你今年的成績是${RANK[o.r]}。${left > 0 ? '還可以再挑戰。' : '明年再來吧。'}` : '今天很開心吧。還有時間，慢慢逛。' : hi, [{ t: left > 0 ? `參加${f.n}${one(f) ? '' : `（剩 ${left} 次）`}` : `${f.n}已經參加過了`, main: 1, wide: 1, off: left <= 0, fn: () => intro(f) }, { t: o.w ? `和${VIL[o.w].name}逛過了` : '找人一起逛', off: !!o.w || !L.length, fn: () => who(f, L) }, { t: '聊別的事', fn: () => NPC.open(v, 1) }, { t: '離開', fn: UI.close }]); return true;
  }
  const lovers = f => Object.keys(MATE).filter(v => S.met[v] && (S.spouse ? S.spouse === v || hearts(v) >= 4 : hearts(v) >= 4)).sort((a, b) => (b === S.spouse) - (a === S.spouse) || hearts(b) - hearts(a));
  function who(f, L) { UI.say(called('{n}'), 'face_hero', '要找誰一起逛呢？一年只能和一個人逛。', L.slice(0, 7).map(v => ({ t: VIL[v].name, fn: () => { const o = rec(f); o.w = v; UI.close(); const sc = LIST.find(s => s.fv === v && s.fid === f.id); delete S.sc[sc.id]; if (!STORY.play(sc)) o.w = ''; } })).concat({ t: '再想想', fn: UI.close }), f.T); }
  const LIST = Object.keys(FAIR_S).flatMap(id => { const Q = FAIR_S[id], F = FAIRS[id], P = F.pl === 'smith' ? DATE_PL.town : DATE_PL[F.pl]; return Object.keys(DATE_W).map(v => ({ id: `fs_${id}_${v}`, t: Q.t, fv: v, fid: id, fs: 1, who: () => v, at: P.map, hero: P.hero, cast: { [v]: P.cast }, min: F.t[0] > 1000 ? 1260 : 840, wx: 'sun', s: ['*: ' + Q.o, () => { if (Q.boom && WORLD && WORLD.cine) boom(); return 0; }, DATING.line(v, Q[v]), () => S.spouse === v && kidBig() ? '*: ' + kidText(`${kidName()}在旁邊跳來跳去：「${Q.k}」`) : 0, { q: Q.c.map(([a, b]) => [a, 40, ['*: ' + b]]) }, () => { if (Q.boom && WORLD && WORLD.cine) boom(['red', 'green', 'gold']); return 0; }, () => DATING.line(v, DATE_W[v][isLove(v) ? 'l' : 'f'])] })); });
  /* ---------- 比賽 ---------- */
  function intro(f) {
    if (f.g === 'pick') return choose(f, []); if (f.g === 'fire') return fire(f, []); const G = FAIR_GOAL[f.g], u = { sow: '分', star: '分', beat: '分', memo: '關', stack: '顆' }[f.g], { show, head, btn } = X();
    show(head(f.n) + `<p>${f.how}</p><ul class="gls">${[3, 2, 1].map(r => `<li>${RANK[r]}　${G[r - 1]} ${u}　${giftText(FAIR_GIFT[r])}</li>`).join('')}</ul><p class="mut">一共可以玩三次，用最好的一次算成績。</p><div class="row">${btn('先不要', 'close')}${btn('開始', 'fgo', 'g')}</div>`);
  }
  let G = null, raf = 0;
  /* 小遊戲共用的外框。G：{ f, t 剩幾秒, sc 分數, step(秒), html } */
  function begin() {
    const f = cur(); if (!f) return; const o = rec(f); if (o.n >= 3) return UI.close(); G = { f, sc: 0, t: 25, e: 0 }; GAME_[f.g](G); X().show(`<h2 class="fh">${f.n}</h2><p class="fs2"><span id="fgt"></span><b id="fgs"></b></p><div id="fg" class="fg ${f.g}">${G.html || ''}</div>`, { lock: 1, cls: 'fgame' }); G.el = document.querySelector('#fg'); G.el.addEventListener('pointerdown', e => { e.preventDefault(); if (G && !G.over && !(G.cd > 0)) G.tap(e.target.closest('[data-i]'), e); }); if (G.init) G.init(); hud(); if (!SHOW.fast) G.cd = 2.1; let last = performance.now(); const my = G; cancelAnimationFrame(raf);
    const loop = n => { if (G !== my || my.over) return; step(clamp((n - last) / 1000, 0, .05)); last = n; raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop);
  }
  const hud = () => { const a = document.querySelector('#fgt'), b = document.querySelector('#fgs'); if (a) { a.textContent = G.msg || `剩 ${Math.ceil(G.t)} 秒`; b.textContent = G.st || `${G.sc} 分`; } };
  /* 開始前倒數三、二、一 */
  function count3(dt) { const a = Math.ceil(G.cd / .7); G.cd -= dt; const b = Math.ceil(G.cd / .7); let e = G.el.querySelector('.cd3'); if (!e) { e = document.createElement('div'); e.className = 'cd3'; G.el.append(e); } if (b !== a || !e.textContent) { e.innerHTML = b > 0 ? `<b>${b}</b>` : '<b>開始！</b>'; b > 0 ? SFX.step() : SFX.bell(); } if (G.cd <= 0) { G.cd = 0; const q = e; setTimeout(() => q.remove(), 450); } }
  function step(dt) { if (!G || G.over) return; if (G.cd > 0) return count3(dt); G.e += dt; if (!G.msg) G.t -= dt; G.step(dt); if (G && !G.over) { hud(); if (G.t <= 0) end(); } }
  function end() { if (!G || G.over) return; G.over = 1; const f = G.f, s = G.sc, r = FAIR_GOAL[f.g].filter(n => s >= n).length; setTimeout(() => result(f, r, `${f.g === 'memo' ? `走過 ${s} 關` : f.g === 'stack' ? `疊了 ${s} 顆` : `${s} 分`}`), G.fast ? 0 : 700); }
  /* 算成績：同一年再挑戰，只補更好名次的差額 */
  function result(f, r, line, body = '', cast) {
    const o = rec(f), old = o.r, { show, btn } = X(), g = {}; o.n++; S.min = Math.min(S.min + 30, 1435); if (r > old) { for (const k in FAIR_GIFT[r]) { const n = FAIR_GIFT[r][k] - (old >= 0 && FAIR_GIFT[old][k] || 0); if (n > 0) { g[k] = n; give(k, n); } } o.r = r; S.medal = S.medal || {}; S.medal[f.id] = Math.max(S.medal[f.id] || 0, r + 1); }
    if (o.n === 1) { count('fair'); exp('social', 5); } if (r === 3) count('gold'); const n = one(f) ? 0 : 3 - o.n; save(); UI.hud(); UI.tick();
    const hv = host(f), O = { title: `${f.T}　${f.n}`, name: f.n, host: hv, hn: VIL[hv].name, r, rank: RANK[r], line, ...cast }; SHOW[cast ? 'pick' : 'award'](O, () => { r >= 2 ? SFX.win() : SFX.ok(); show(`<div class="dawn"><p>${f.T}　${f.n}</p><h2>${RANK[r]}</h2><p class="sum rk${r}">${line}</p>${body}<ul>${Object.keys(g).length ? `<li>得到${giftText(g)}</li>` : '<li>成績沒有比之前好，獎品已經領過了</li>'}</ul><div class="row">${n > 0 ? btn(`再玩（剩 ${n}）`, 'fgo') : ''}${btn('好', 'fend', 'g xl')}</div></div>`, { lock: 1 }); if (r === 3) boom(['gold', 'red', 'blue']); });
  }
  const GAME_ = {
    sow(g) {
      g.html = Array.from({ length: 9 }, (_, i) => `<button data-i="${i}"><img src="" alt="" hidden></button>`).join(''); g.h = Array(9).fill(null); g.n = .3;
      const set = (i, k) => { const m = g.el.children[i].firstChild; m.hidden = !k; if (k) m.src = iconURL(k); g.el.children[i].className = ''; };
      g.step = dt => { g.h.forEach((q, i) => { if (q && (q.t -= dt) <= 0) { g.h[i] = null; set(i, 0); } }); if ((g.n -= dt) <= 0) { g.n = Math.max(.42, .8 - g.e * .016); const fr = g.h.map((q, i) => q ? -1 : i).filter(i => i >= 0); if (fr.length) { const i = pickOne(fr), k = Math.random() < .22 ? 'o_rock' : pickOne(['it_potato', 'it_wheat', 'it_strawberry', 'it_corn', 'it_tomato', 'it_pumpkin']); g.h[i] = { k, t: Math.max(.75, 1.35 - g.e * .02) }; set(i, k); } } };
      g.tap = b => { if (!b) return; const i = +b.dataset.i, q = g.h[i]; if (!q) return; g.h[i] = null; set(i, 0); const bad = q.k === 'o_rock'; g.sc = Math.max(0, g.sc + (bad ? -2 : 1)); b.className = bad ? 'no' : 'ok'; bad ? SFX.no() : SFX.pick(); hud(); };
    },
    star(g) {
      g.l = []; g.n = .2; g.id = 0;
      g.step = dt => { if ((g.n -= dt) <= 0) { g.n = Math.max(.38, .85 - g.e * .018); const big = Math.random() < .2, d = Math.random() < .5 ? 1 : -1, e = document.createElement('button'), q = { i: g.id++, e, big, x: d > 0 ? rnd(-5, 50) : rnd(50, 105), y: -8, vx: d * rnd(14, 26) * (big ? 1.7 : 1), vy: rnd(26, 40) * (big ? 1.7 : 1) }; e.dataset.i = q.i; e.className = big ? 'big' : ''; e.innerHTML = '<span>★</span>'; e.setAttribute('aria-label', '流星'); g.el.append(e); g.l.push(q); } g.l = g.l.filter(q => { q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > 104 || q.x < -14 || q.x > 114) { q.e.remove(); return false; } q.e.style.left = q.x + '%'; q.e.style.top = q.y + '%'; return true; }); };
      g.tap = b => { const q = b && g.l.find(z => z.i === +b.dataset.i); if (!q) return; g.sc += q.big ? 3 : 1; q.e.remove(); g.l = g.l.filter(z => z !== q); q.big ? SFX.win() : SFX.ding(); hud(); };
    },
    beat(g) {
      g.html = '<div class="bar2"><i class="z"></i><i class="z2"></i><u></u></div><p class="bt2">準備</p><button data-i="0" class="hit">敲！</button>'; g.k = 0; g.x = 0; g.d = 1; const zone = () => { g.z = rnd(18, 82); g.w = Math.max(7, 15 - g.k); }, draw = () => { const [a, b, u] = g.el.querySelectorAll('i,u'); a.style.cssText = `left:${g.z - g.w}%;width:${g.w * 2}%`; b.style.cssText = `left:${g.z - g.w * .35}%;width:${g.w * .7}%`; u.style.left = g.x + '%'; };
      zone(); g.msg = '第 1 下，共 8 下'; g.init = draw; g.step = dt => { g.x += g.d * (62 + g.k * 9) * dt; if (g.x > 100) { g.x = 100; g.d = -1; } if (g.x < 0) { g.x = 0; g.d = 1; } draw(); };
      g.tap = b => { if (!b) return; const a = Math.abs(g.x - g.z), p = a <= g.w * .35 ? 3 : a <= g.w ? 2 : 0; g.sc += p; g.el.querySelector('.bt2').textContent = ['空了', '', '不錯！', '剛剛好！'][p]; p ? SFX[p === 3 ? 'win' : 'ding']() : SFX.no(); g.k++; if (g.k >= 8) { g.msg = '打好了'; hud(); return end(); } g.msg = `第 ${g.k + 1} 下，共 8 下`; zone(); hud(); };
    },
    memo(g) {
      g.html = ['紅', '黃', '藍', '綠'].map((n, i) => `<button data-i="${i}" class="l${i}" aria-label="${n}燈籠"></button>`).join(''); g.q = []; const lit = (i, on) => g.el.children[i].classList.toggle('on', on); g.sc = 0; const next = () => { while (g.q.length < g.sc + 3) g.q.push(rint(0, 3)); g.p = 0; g.w = .9; g.k = -1; g.st = `第 ${g.sc + 1} 關`; g.msg = '記住順序'; g.show = 1; };
      next(); g.step = dt => { if (g.off && (g.off -= dt) <= 0) { g.off = 0; [0, 1, 2, 3].forEach(i => lit(i, false)); } if (!g.show || (g.w -= dt) > 0) return; g.k++; if (g.k >= g.q.length) { g.show = 0; g.msg = '換你了'; return; } [0, 1, 2, 3].forEach(i => lit(i, false)); lit(g.q[g.k], true); SFX.note(); g.off = .42; g.w = Math.max(.5, .75 - g.sc * .04); };
      g.tap = b => { if (!b || g.show) return; const i = +b.dataset.i; [0, 1, 2, 3].forEach(z => lit(z, false)); lit(i, true); g.off = .2; if (i !== g.q[g.p]) { SFX.no(); g.msg = '走錯路了'; g.st = `走過 ${g.sc} 關`; hud(); return end(); } SFX.ding(); if (++g.p >= g.q.length) { g.sc++; SFX.win(); if (g.sc >= 7) { g.msg = '全部走完了！'; hud(); return end(); } next(); } hud(); };
    },
    stack(g) {
      g.html = '<div class="tw"></div><i class="mv"></i>'; g.b = []; g.x = 0; g.d = 1; g.msg = '點一下放糰子'; g.st = '0 顆'; const col = i => ['p', 'w', 'g'][i % 3], base = () => Math.max(0, g.b.length - 4);
      const draw = () => { g.el.firstChild.innerHTML = g.b.map((x, i) => i < base() ? '' : `<i class="${col(i)}" style="left:${50 + x}%;bottom:${8 + (i - base()) * 13}%"></i>`).join(''); }; g.init = draw;
      g.step = dt => { g.x += g.d * (46 + g.b.length * 7) * dt; if (g.x > 38) { g.x = 38; g.d = -1; } if (g.x < -38) { g.x = -38; g.d = 1; } const m = g.el.lastChild; m.className = 'mv ' + col(g.b.length); m.style.left = 50 + g.x + '%'; };
      g.tap = () => { const top = g.b.length ? g.b[g.b.length - 1] : 0, off = g.x - top; if (Math.abs(off) > (g.b.length ? 9.5 : 26)) { SFX.sad(); g.el.classList.add('fall'); g.msg = '倒掉了！'; g.sc = g.b.length; hud(); return end(); } g.b.push(g.x); g.sc = g.b.length; g.st = g.sc + ' 顆'; Math.abs(off) < 3 && g.sc > 1 ? SFX.win() : SFX.put(); draw(); if (g.sc >= 12) { g.msg = '疊滿了！'; hud(); return end(); } hud(); };
    },
  };
  /* 拿東西出來評分 */
  let sel = [];
  const KINDS = { flower: k => ITEMS[k].flower, dish: k => isDish(k) && ITEMS[k].cat !== '失敗品', crop: k => { const c = k.slice(3); return /^it_/.test(k) && (CROPS[c] && !CROPS[c].fl || TREES[c]); } };
  function choose(f, l) {
    sel = l; const ks = Object.keys(ITEMS).filter(k => has(k) - l.filter(q => q === k).length > 0 && KINDS[f.kind](k)), { show, head, btn } = X(), full = l.length >= f.cnt; show(head(f.n) + `<p>${f.how}</p><div class="slots pk">${Array.from({ length: f.cnt }, (_, i) => l[i] ? `<button class="slot" data-a="fdel:${i}" aria-label="拿掉${ITEMS[l[i]].name}">${ico(l[i])}</button>` : '<span class="slot"></span>').join('')}</div><h3>背包裡的</h3>${ks.length ? `<div class="slots">${ks.map(k => `<button class="slot" data-a="fadd:${k}" aria-label="${ITEMS[k].name}" ${full && f.cnt > 1 ? 'disabled' : ''}>${ico(k)}<b>${has(k) - l.filter(q => q === k).length}</b></button>`).join('')}</div>` : `<p class="mut">沒有可以參加的${{ flower: '花', dish: '料理', crop: '作物' }[f.kind]}。現在去準備還來得及，${Math.floor(f.t[1] / 60)}:${String(f.t[1] % 60).padStart(2, '0')} 才結束。</p>`}<div class="row">${btn('先不要', 'close')}${btn('就是這個', 'fsub', 'g', !full)}</div>`, { keep: 1 });
  }
  const score = (f, l) => { const u = rnd(0, 6); let s; if (f.kind === 'dish') { const k = l[0]; s = 34 + ITEMS[k].price * .14 + Math.min(16, (S.book && S.book[k] || 0) * 1.6) + (atOf(k) === 'cold' ? 12 : 0) + lv('cook'); } else if (f.kind === 'crop') { const c = l[0].slice(3), C = CROPS[c]; s = C ? 38 + C.days * 4 + (inSea(c) ? 12 : 0) + cropLv(c) * 6 : 58 + (TREES[c].se === seaOf() ? 14 : 0) + lv('farm'); } else s = 42 + [0, 0, 11, 21][new Set(l).size] + l.filter(k => ITEMS[k].flower.includes(seaOf())).length * 6 + l.reduce((a, k) => a + ITEMS[k].price, 0) * .05; return Math.min(100, Math.round(s + u)); };
  const SAID = { dish: ['「這……是料理吧？」波波很努力地笑著。', '「好吃！再多一點特色就更好了。」', '「哇，這個我可以吃三份！」', '評審們都沒有說話。因為嘴巴停不下來。'], crop: ['「還小呢。多照顧幾天，會更好。」', '「長得很健康。看得出來有每天澆水。」', '「這個好。拿在手上，沉甸甸的。」', '巴頓看了很久，摘下帽子，點了點頭。'], flower: ['「花都很努力喔！下次幫它們找更多朋友！」', '「配在一起很溫柔，我喜歡！」', '「好漂亮！我想擺在店門口！」', '莉芙抱著花束，捨不得還給你。'] };
  function submit() {
    const f = cur(); if (!f || sel.length < f.cnt || rec(f).n) return; const l = sel.slice(); sel = []; l.forEach(k => take(k)); const me = score(f, l), Y = Math.min(8, (year() - 1) * 3), rv = ['leon', 'vera', 'ceres', 'dune', 'liv', 'popo', 'barton', 'dolly'].filter(v => S.met[v] && v !== f.v && v !== host(f)).sort(() => Math.random() - .5).slice(0, 3); while (rv.length < 3) rv.push('g_' + (rv.length + 1));
    const T_ = [[rint(76, 84) + Y, 0], [rint(64, 74) + Y, 1], [rint(50, 62) + Y, 2]].map(([s], i) => [rv[i], s]).concat([['me', me]]).sort((a, b) => b[1] - a[1] || (a[0] === 'me' ? -1 : 1)), pos = T_.findIndex(q => q[0] === 'me'), r = 3 - pos; result(f, r, `${me} 分`, `<p>${SAID[f.kind][r]}</p><ol class="rkl">${T_.map(([v, s]) => `<li class="${v === 'me' ? 'me' : ''}">${ico(v === 'me' ? 'face_hero' : RESTO.face(v))}<b>${v === 'me' ? called('{n}') : RESTO.who(v)}</b><em>${s} 分</em></li>`).join('')}</ol>`, { kind: f.kind, pool: POOL[f.kind](), rows: T_.map(([v, s]) => ({ v, s, n: v === 'me' ? '' : RESTO.who(v), items: v === 'me' ? l : 0 })) });
  }
  const POOL = { flower: () => ['it_fpink', 'it_firis', 'it_fdaisy'].filter(k => ITEMS[k]).concat(Object.keys(ITEMS).filter(KINDS.flower)), dish: () => RECIPES.map(r => r.id).filter(KINDS.dish), crop: () => Object.keys(ITEMS).filter(KINDS.crop) };
  /* 跨年煙火和願望 */
  let fw = []; const WISH = [['作物大豐收', { seed_strawberry: 5, seed_corn: 5, seed_pumpkin: 5 }, '願望裡，有新鮮的土的味道。'], ['生意興隆', { coin: 800 }, '波波在旁邊說：「這個願望我也要！」'], ['大家都平安', { it_red: 3, it_blue: 3, it_bless: 1 }, '賽絲聽見了，悄悄把手合得更緊。'], ['和大家更親近', {}, '說完，你發現大家都站得離你更近了一點。']];
  function fire(f, l) { fw = l; if (l.length < 3) return UI.say(called('{n}'), 'face_hero', `第 ${l.length + 1} 發，要放什麼顏色？`, Object.keys(COL).map(c => ({ t: COL[c][1], fn: () => { SFX.ok(); fire(f, l.concat(c)); } })), f.T); UI.close(); boom(l, 900); UI.toast('三、二、一……新年快樂！', 1); const my = WORLD; my.time.delayedCall(4200, () => { if (WORLD === my && !my.leaving) wish(f); }); const o = rec(f); o.n = 1; o.r = 3; S.medal = S.medal || {}; S.medal[f.id] = 4; count('fair'); give('coin', 300); save(); }
  function wish(f) { UI.say(called('{n}'), 'face_hero', '新的一年，要許什麼願望？', WISH.map(([t, g, x], i) => ({ t, fn: () => { for (const k in g) give(k, g[k]); if (i === 3) Object.keys(VIL).forEach(v => S.met[v] && love(v, 30, 1)); SFX.love(); save(); UI.hud(); UI.say(called('{n}'), 'face_hero', x, [{ t: '新年快樂', main: 1, fn: UI.close }], f.T); UI.toast(`收到 300 元${i === 3 ? '，和大家的好感都變好了' : `、${giftText(g)}`}`, 1); } })), f.T); }
  function acts(a) { a.fgo = () => { UI._x.close(1); begin(); }; a.fend = () => { G = null; UI._x.close(1); }; a.fadd = k => { const f = cur(); if (!f) return; SFX.pick(); choose(f, f.cnt === 1 ? [k] : sel.length < f.cnt ? sel.concat(k) : sel); }; a.fdel = i => { SFX.step(); choose(cur(), sel.filter((_, j) => j !== +i)); }; a.fsub = submit; }
  const goal = () => { const f = cur(); if (!f || S.min >= f.t[1] || rec(f).n || !S.met[host(f)]) return ''; const h = f.t[0]; return `<b>${f.T}</b>${live(f) ? `${VIL[host(f)].name}在${fairPl(f).n}等你` : `${h / 60}:00 ${fairPl(f).n.replace('風鈴鎮的', '').replace('低語森林的', '森林')}有${f.n}`}`; };
  const done = sc => { const f = cur(), v = sc.fv; if (f) { rec(f).w = v; S.min = Math.min(S.min + 60, 1435); } count('walk'); };
  return { LIST, spawn, at, is, open, acts, goal, done, boom, cur, live, rec, step, score, get G() { return G; }, host };
})();
def('o_flags', 260, 90, 1, c => { ln(c, [[4, 12], [70, 30], [130, 36], [190, 30], [256, 12]], INK, 5); ['#d8503f', '#f0b13c', '#5fa84a', '#4f86b8', '#e58fb0', '#f0b13c', '#d8503f'].forEach((col, i) => { const x = 24 + i * 35.5, y = 16 + 20 * (1 - Math.pow((x - 130) / 126, 2)); sh(c, p => { p.moveTo(x - 13, y); p.lineTo(x + 13, y); p.lineTo(x, y + 32); p.closePath(); }, col, { lw: 4 }); }); });
def('o_lamps', 260, 90, 1, c => { ln(c, [[4, 10], [70, 26], [130, 32], [190, 26], [256, 10]], INK, 5); [40, 100, 160, 220].forEach((x, i) => { const y = 14 + 20 * (1 - Math.pow((x - 130) / 126, 2)); c.save(); c.shadowColor = '#ffd77a'; c.shadowBlur = 22; sh(c, el(x, y + 24, 17, 20), i % 2 ? '#f4c04e' : '#e8664f', { lw: 4 }); c.restore(); ln(c, [[x - 9, y + 6], [x + 9, y + 6]], INK, 5); ln(c, [[x - 9, y + 43], [x + 9, y + 43]], INK, 5); }); });
