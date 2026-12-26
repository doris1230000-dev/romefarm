/* 小鎮建設：風鈴鎮東邊的空地，出錢出材料蓋成「東街」。第一部終章以後開放。
   S.tb：{ b { k 正在蓋什麼, d 哪天完工 }, k { 建築: 哪天蓋好 }, ft 哪天投過幣, sp 哪天泡過湯, mk 哪天喝過牛奶, nb { d 日子, ball/gun 今晚玩過幾次, s 請過棉花糖, t [一起逛過的人] }, bk { 第幾週: [買過的書] }, rd [讀過的故事書] }
   圖和溫泉地圖用 tools/build_east.py 產生。 */
"use strict";
const EASTS = {
  fount: { n: '噴水池', ic: 'o_fount', cost: 8000, need: { it_ore: 20 }, d: 2, x: '一天一次，投一枚硬幣，看看今天的運氣' },
  book: { n: '書店', ic: 'b_book', cost: 15000, need: { it_wood: 60 }, d: 3, x: '賣料理書、技能書，還有風鈴鎮的老故事' },
  spa: { n: '溫泉館', ic: 'b_spa', cost: 25000, need: { it_wood: 80, it_ore: 40 }, d: 4, x: '泡湯能恢復全部體力，出來以後跑得更快、更有力氣' },
  market: { n: '夜市', ic: 'b_yata0', cost: 30000, need: { it_wood: 60, it_bless: 3 }, d: 3, x: '每週五、六、日晚上六點開始，有吃的，也有遊戲' },
};
const EAST_AT = { fount: [33.5, 20.6], book: [32.6, 11.7], spa: [38.8, 11.7], market: [39.5, 21.4] }, YATA = [[37.7, 18.9], [41.2, 18.9], [37.7, 23.1], [41.2, 23.1]];
/* 書店的故事書 */
const TOMES = [
  ['第一任鎮長的外套', '風鈴鎮的第一任鎮長，只有一件外套。\n\n冬天，他把外套借給趕路的人。春天，外套沒有回來，信回來了。信上說：「外套又借給下一個人了。」\n\n後來每年冬天，都有人穿著同一件外套走進鎮上。鎮長每次都說：「這件真好看，在哪裡買的？」'],
  ['會打瞌睡的石橋', '南邊的石橋，中間有一塊石頭是凹的。\n\n老人說，橋蓋好的那天，第一個過橋的是一頭牛。牛走到一半，睡著了。大家不好意思叫醒牠，就在橋上等到天黑。\n\n所以在風鈴鎮，走到橋中間要慢一點。不是怕橋，是怕吵醒牛。'],
  ['沒有人贏的比賽', '很久以前，鐵匠和木匠比賽，看誰做的椅子比較舒服。\n\n評審坐了鐵匠的椅子，說：「好。」坐了木匠的椅子，說：「好。」然後評審就睡著了。\n\n他們等到傍晚，誰也不敢問結果。最後，兩個人把自己的椅子搬過來，坐在旁邊，也睡著了。'],
  ['替風記帳的人', '有一個人，每天記下風從哪裡來。\n\n東風，三次。西風，一次。沒有風，畫一個圈。\n\n別人問：「記這個有什麼用？」那個人說：「沒有用。可是，總要有人記得風來過。」\n\n那本帳記了四十年。最後一頁寫著：「今天有風。很好。」'],
  ['森林裡的郵筒', '低語森林的入口，以前有一個郵筒。沒有人知道是誰放的。\n\n孩子們把寫給魔物的信投進去。「請不要吃我家的蘿蔔。」「你冷不冷？」\n\n隔天早上，郵筒旁邊常常有一根蘿蔔。上面有咬過的痕跡，只咬了一小口。'],
  ['兩分鐘的時鐘', '鎮上的時鐘，每天都會慢兩分鐘。\n\n修鐘的人說，零件沒有壞。換了新的，還是慢兩分鐘。\n\n後來他發現，每天傍晚，都有人坐在鐘的下面，說：「再等一下下。」\n\n他想了想，把工具收起來。「這個，修不好的。」'],
  ['月亮掉下來那晚', '有一年秋天，湖裡有兩個月亮。\n\n漁夫的孩子說：「有一個掉下來了。」就划船去撈。撈了一整個晚上，只撈到滿船的水。\n\n天亮的時候，孩子把水倒進家門口的水缸。\n\n從此以後，那戶人家的水缸裡，每天晚上都有一個月亮。'],
  ['東街的第一塊石頭', '這本書是新的，最後幾頁還是空白。\n\n「從前，這裡是一片長滿草的空地。有一個人走過來，放下一塊石頭，說：『就從這裡開始吧。』」\n\n作者在下面寫了一行小字：\n\n「後面的，請大家自己寫。」'],
];
const EAST = (() => {
  const X = () => UI._x, st = () => S.tb = S.tb || { b: null, k: {} }, has_ = k => !!(S.tb && S.tb.k[k]), open_ = () => !!S.sc.tn0, busy_ = k => !!(S.tb && S.tb.b && S.tb.b.k === k), all = () => Object.keys(EASTS).every(has_);
  const marketDay = d => [5, 6, 0].includes(d % 7), night = () => has_('market') && marketDay(S.day) && S.min >= 1080 && S.min < 1380;

  /* ---------- 建設告示板 ---------- */
  function board() {
    const a = st(), { show, head, btn, li, sm } = X(), left = a.b ? a.b.d - S.day : 0;
    show(head('東街建設') + `<p>${a.b ? `${EASTS[a.b.k].n}正在施工，${left > 1 ? `還要 ${left} 天` : '明天早上就會好'}。蓋好以後，才能再蓋下一個。` : all() ? '四個地方都蓋好了。這裡已經是一條街了。' : '選一個地方來蓋。一次只能蓋一個。'}</p><div class="list">${Object.entries(EASTS).map(([k, E]) => li(E.ic, '', E.n + (a.k[k] ? '<em class="sea s1">蓋好了</em>' : ''), sm(E.x) + (a.k[k] ? '' : sm(`${E.cost} 元、${Object.entries(E.need).map(([q, n]) => `${itemName(q)} ${has(q)}/${n}`).join('、')}，${E.d} 天`)), a.k[k] ? '' : btn(busy_(k) ? '施工中' : '動工', 'tbuild:' + k, 'g', !!a.b || !can(k)))).join('')}</div><p class="mut">你有 ${S.coin} 元。</p>`);
  }
  const can = k => S.coin >= EASTS[k].cost && Object.keys(EASTS[k].need).every(q => has(q) >= EASTS[k].need[q]);
  function build(k) { const a = st(), E = EASTS[k]; if (!E || a.b || a.k[k] || !can(k)) return SFX.no(); S.coin -= E.cost; for (const q in E.need) take(q, E.need[q]); a.b = { k, d: S.day + E.d }; SFX.coin(); save(); UI.hud(); UI.close(); UI.toast(`${E.n}開始動工了！${E.d} 天後的早上就會蓋好`, 1); const W = WORLD; if (W && W.mapId === 'town') { W.after = null; W.go('town', 'board'); } }
  /* 換日 */
  function nightly(R) {
    const a = S.tb; if (!a) return; if (a.b && S.day >= a.b.d) { a.k[a.b.k] = S.day; R.notes.unshift(`東街的${EASTS[a.b.k].n}蓋好了！到風鈴鎮東邊看看`); a.b = null; }
    if (has_('market') && marketDay(S.day)) R.notes.push('今晚六點，東街有夜市');
  }

  /* ---------- 噴水池 ---------- */
  const LUCK = [['大吉', 1, { it_bless: 1 }, '硬幣轉了三圈，剛好停在風鈴的正下方。叮。'], ['中吉', 3, { coin: 150 }, '水花跳得好高。池底有好幾枚硬幣，一起亮了起來。'], ['小吉', 4, { it_honey: 1 }, '硬幣咕嘟一聲，慢慢沉下去。有一隻蜜蜂停在池邊。'], ['末吉', 3, null, '硬幣彈了一下，掉在石階上。你撿起來，又投了一次。']];
  function toss() {
    const a = st(), say = (t, c) => UI.say('噴水池', 'o_fount', t, c, '東街'); if (a.ft === S.day) return UI.toast('今天已經投過了。水聲聽起來很舒服');
    say('水從石頭風鈴上流下來，聲音細細的。要投一枚硬幣嗎？（20 元，一天一次）', [{ t: '投一枚', main: 1, wide: 1, off: S.coin < 20, fn: () => { S.coin -= 20; a.ft = S.day; count('toss'); let r = rnd(0, 11), i = 0; while ((r -= LUCK[i][1]) > 0 && i < 3) i++; const [n, , g, t] = LUCK[i]; if (g) for (const k in g) give(k, g[k]); else S.rp = Math.min(S.mrp, S.rp + 25); SFX.ting(); if (!i) SFX.win(); UI.hud(); save(); say(`${t}今天是「${n}」。`, [{ t: g ? `收下${giftText(g)}` : '深呼吸（RP +25）', main: 1, wide: 1, fn: UI.close }]); } }, { t: '坐一下就好', wide: 1, fn: () => { UI.close(); UI.toast('坐在池邊，看了一會兒水'); } }]);
  }

  /* ---------- 書店 ---------- */
  let tab = 'dish'; const wk = () => Math.floor((S.day - 1) / 7), got = () => { const a = st(); if (!a.bk || a.bk.w !== wk()) a.bk = { w: wk(), l: [] }; return a.bk.l; };
  const SELF = ['dish_peachtart'], dishes = () => { const R = rng(wk() * 97 + 5), l = DISHES.map(d => d.id).filter(k => ITEMS[k].cat !== '失敗品' && !SELF.includes(k)), o = []; R(); while (o.length < 4 && l.length) o.push(l.splice(Math.floor(R() * l.length), 1)[0]); const u = l.filter(k => !COOK.known(k)); while (o.filter(k => !COOK.known(k)).length < 2 && u.length) { const i = o.findIndex(k => COOK.known(k)); if (i < 0) break; o[i] = u.splice(Math.floor(R() * u.length), 1)[0]; } return o; };
  let shelf = null; const week = () => { if (!shelf || shelf.w !== wk() || shelf.s !== S) shelf = { w: wk(), s: S, l: dishes() }; return shelf.l; }, dp = k => 400 + Math.round(ITEMS[k].price * 2.5 / 10) * 10, sp = k => 120 + lv(k) * 60;
  function books(t) {
    if (t) tab = t; const a = st(), { show, head, btn, li, sm, tabs } = X(), g = got(), rd = a.rd || [], L = {
      dish: () => `<p>書裡寫著食材和做法，買回家就學會了。每週一換一批。</p><div class="list">${week().map(k => li(k, '', `《${ITEMS[k].name}的做法》`, sm(COOK.known(k) ? '這道你已經會了' : `可以賣 ${ITEMS[k].price} 元的料理`), COOK.known(k) ? '<small class="mut">會了</small>' : btn(dp(k) + ' 元', 'tbdish:' + k, 'g', S.coin < dp(k)))).join('')}</div>`,
      skill: () => `<p>讀完會增加技能經驗。同一種，一週只進一本。</p><div class="list">${Object.keys(ABI).map(k => li('it_rune', '', `《${ABI[k].name}入門》`, sm(`現在 ${lv(k)} 級`), lv(k) >= 20 ? '<small class="mut">最高級</small>' : g.includes(k) ? '<small class="mut">下週再來</small>' : btn(sp(k) + ' 元', 'tbskill:' + k, 'g', S.coin < sp(k)))).join('')}</div>`,
      tale: () => `<p>風鈴鎮的老故事，讀過 ${rd.length} / ${TOMES.length} 本。${rd.length < TOMES.length ? '全部讀完，舒芸有禮物要給你。' : ''}</p><div class="list">${TOMES.map(([n], i) => li('b_book', '', `《${n}》`, sm(rd.includes(i) ? '讀過了，想看可以再看' : '還沒讀過'), rd.includes(i) ? btn('再讀一次', 'tbread:' + i) : btn('100 元', 'tbread:' + i, 'g', S.coin < 100))).join('')}</div>`,
    };
    show(head('書店') + tabs([['dish', '料理書'], ['skill', '技能書'], ['tale', '故事書']], tab, 'tbtab') + L[tab]());
  }
  function buyDish(k) { if (COOK.known(k) || S.coin < dp(k) || !week().includes(k)) return SFX.no(); S.coin -= dp(k); COOK.learn(k); SFX.page(); count('book'); save(); UI.hud(); books(); }
  function buySkill(k) { const g = got(); if (g.includes(k) || lv(k) >= 20 || S.coin < sp(k)) return SFX.no(); S.coin -= sp(k); g.push(k); SFX.page(); exp(k, Math.round(expNeed(lv(k)) * .45)); count('book'); save(); UI.hud(); books(); }
  function read(i) {
    i = +i; const a = st(), rd = a.rd = a.rd || [], T_ = TOMES[i], { show, btn } = X(); if (!T_) return; if (!rd.includes(i)) { if (S.coin < 100) return SFX.no(); S.coin -= 100; rd.push(i); count('tome'); if (rd.length === TOMES.length) { give('it_bless', 3); give('it_frose', 3); UI.toast('故事書全部讀完了！舒芸送你祝福礦石 ×3、玫瑰 ×3', 1); } save(); UI.hud(); }
    SFX.page(); show(`<div class="letter"><h3>${T_[0]}</h3><p>${T_[1].replace(/\n/g, '<br>')}</p></div><div class="row">${btn('放回書架', 'tbtab:tale', 'g')}</div>`);
  }

  /* ---------- 溫泉 ---------- */
  function spaDoor() { const a = st(); if (a.sp === S.day || a.tk === S.day) return WORLD.go('spa'); UI.say('溫泉館', 'b_spa', '布簾後面，傳來熱水的聲音。門票一天 100 元，魔物夥伴免費。', [{ t: '買票進去', main: 1, wide: 1, off: S.coin < 100, fn: () => { S.coin -= 100; a.tk = S.day; SFX.register(); UI.hud(); save(); UI.close(); WORLD.go('spa'); } }, { t: '下次再來', wide: 1, fn: UI.close }], '東街'); }
  const SOAK = ['水剛剛好。肩膀沉下去的時候，今天的事也一起沉下去了。', '有一片葉子漂過來，在你面前轉了一圈，又漂走了。', '竹筒「叩」的一聲。過了很久，又「叩」的一聲。', '熱氣慢慢往上飄。你看著它，不知不覺，什麼都沒有想。'], SOAKN = ['抬頭就是星星。熱氣飄過去，星星就眨一下眼睛。', '夜裡的水比較安靜。連風都放慢了腳步。'];
  function soak() {
    const W = WORLD, a = st(), p = W.p, b = { x: p.x, y: p.y }, first = a.sp !== S.day, f = W.ps.frame; p.path = null; p.x = 13 * T; p.y = 15.2 * T; W.ps.setFrame(0).setFlipX(false).setPosition(p.x, p.y + 4).setDepth(p.y); W.wear(0, false); W.psh.setVisible(false); W.ps.setCrop(0, 0, W.ps.frame.realWidth, W.ps.frame.realHeight * .66); W.ring(p.x, p.y - 26, T, 0xdff6ff); SFX.splash ? SFX.splash() : SFX.water && SFX.water(); W.cam(1); const pet = S.pets[S.go], go = pet && W.pets.find(o => o.p === pet); if (go) { go.spr.setPosition(p.x + 80, p.y + 6).setDepth(p.y + 6).setCrop(0, 0, go.spr.frame.realWidth, go.spr.frame.realHeight * .7); go.sh.setVisible(false); }
    const out = () => { W.ps.setCrop(); W.psh.setVisible(true); if (go) { go.spr.setCrop(); go.sh.setVisible(true); go.x = b.x + 40; go.y = b.y; } p.x = b.x; p.y = b.y; W.ps.setPosition(p.x, p.y + 4); UI.close(); W.cam(1); };
    const L = S.min >= 1140 ? SOAK.concat(SOAKN) : SOAK, t = L[(S.day * 3 + (first ? 0 : 1)) % L.length];
    UI.say(called('{n}'), 'face_hero', t, [{ t: '好舒服……', main: 1, wide: 1, fn: () => { S.min = Math.min(1435, S.min + 30); if (first) { a.sp = S.day; S.hp = S.mhp; S.rp = S.mrp; S.buff = { k: 'all', t: 480 }; count('spa'); if (pet && pet.f < 10) PETM.up(pet, 1); } out(); UI.hud(); UI.tick(); save(); UI.toast(first ? `體力全滿了！接下來 8 分鐘，攻擊、防禦、跑速都提升${pet ? `。${pet.n}也泡得很開心` : ''}` : '又泡了一會兒，全身都暖暖的', 1); } }], first ? '露天溫泉' : '露天溫泉　再泡一次');
  }
  const MILK = [['原味牛奶', '杯子上有一圈白鬍子。'], ['草莓牛奶', '粉紅色的。喝第一口的時候，忍不住閉上眼睛。'], ['蜂蜜牛奶', '甜甜的。喝完以後，腰自動扠了起來。']];
  function milk() { const a = st(); if (a.mk === S.day) return UI.toast('今天喝過了，再喝肚子會咕嚕咕嚕'); UI.say('冰櫃', 'it_milk', '玻璃瓶排得整整齊齊，瓶身上都是水珠。一瓶 30 元。', [...MILK.map(([n, t], i) => ({ t: n, wide: 1, main: !i, off: S.coin < 30, fn: () => { S.coin -= 30; a.mk = S.day; S.full = Math.min(100, (S.full || 0) + 40); SFX.pick(); UI.hud(); save(); UI.close(); UI.toast(`咕嚕咕嚕……${t}（飽食度 +40）`, 1); } })), { t: '先不要', wide: 1, fn: UI.close }], '露天溫泉'); }
  function sit() { const at = (m, t) => () => { UI.close(); S.min = m; UI.tick(); UI.hud(); save(); UI.toast(t, 1); }, c = []; if (S.min < 1040) c.push({ t: '坐到傍晚', main: 1, fn: at(1040, '茶喝完了，天也慢慢變成橘色') }); else if (S.min < 1200) c.push({ t: '坐到晚上', main: 1, fn: at(1200, '石燈籠一盞一盞亮起來了') }); UI.say(called('{n}'), 'face_hero', '茶還是熱的。旁邊有一張空椅子，像是在等誰。', [...c, { t: '再走走', fn: UI.close }], '露天溫泉'); }

  /* ---------- 夜市 ---------- */
  const nb = () => { const a = st(); if (!a.nb || a.nb.d !== S.day) a.nb = { d: S.day, ball: 0, gun: 0, s: 0, t: [] }; return a.nb; };
  function stall(i) { if (!night()) return UI.toast(marketDay(S.day) && S.min < 1080 ? '還在準備。晚上六點開始' : '夜市在每週五、六、日的晚上六點開始', 1); [grill, ball, candy, gun][i](); }
  const GRILL = [['香菇串', 'atk', '咬下去，湯汁燙得你跳了一下。'], ['玉米串', 'spd', '一粒一粒，排得比隊伍還整齊。'], ['地瓜串', 'def', '外面脆脆的，裡面軟軟的。']];
  function grill() { UI.say('烤串攤', 'b_yata0', '火滋滋地響，整條街都是香味。一串 60 元。', [...GRILL.map(([n, b, t]) => ({ t: `${n}（${BUFFS[b].name}）`, wide: 1, off: S.coin < 60, fn: () => { S.coin -= 60; S.buff = { k: b, t: 360 }; S.full = Math.min(100, (S.full || 0) + 30); SFX.fire(); count('mkt'); UI.hud(); save(); UI.close(); UI.toast(`${t}（${BUFFS[b].name} 6 分鐘）`, 1); } })), { t: '聞聞就好', wide: 1, fn: UI.close }], '夜市'); }
  const near = () => WORLD.npcs.filter(o => o.mk2).map(o => o.v);
  function candy() {
    const n = nb(), l = near(), who = () => UI.say('糖果攤', 'b_yata2', '棉花糖比頭還大。要請誰吃？', [...l.map(v => ({ t: VIL[v].name, fn: () => { S.coin -= 60; n.s = 1; love(v, 40); count('mkt'); SFX.love(); UI.hud(); save(); UI.say(VIL[v].name, 'face_' + v, CANDY[v], [{ t: '好吃嗎？', main: 1, wide: 1, fn: UI.close }], '夜市'); } })), { t: '再想想', fn: UI.close }], '夜市');
    UI.say('糖果攤', 'b_yata2', '蘋果糖亮晶晶的，照得出燈籠。', [{ t: '蘋果糖 40 元（RP +60）', main: 1, wide: 1, off: S.coin < 40, fn: () => { S.coin -= 40; S.rp = Math.min(S.mrp, S.rp + 60); SFX.pick(); count('mkt'); UI.hud(); save(); UI.close(); UI.toast('喀滋。糖的碎片黏在嘴角上', 1); } }, { t: n.s ? '今晚請過棉花糖了' : l.length ? '請人吃棉花糖 60 元' : '棉花糖（附近沒有認識的人）', wide: 1, off: !!n.s || !l.length || S.coin < 60, fn: who }, { t: '看看就好', wide: 1, fn: UI.close }], '夜市');
  }
  const CANDY = { liv: '哇，是粉紅色的！我捨不得吃……啊，它自己變小了！', leon: '……這要從哪裡開始吃？正面攻擊嗎？', vera: '像雲。……嗯，雲原來是甜的。我記下來了。', ceres: '只能吃一點點喔。……好，我全部吃完了。你什麼都沒看到。', dune: '……沒有重量。……好吃。', popo: '這個成本只要三元耶！……可是好好吃喔，值得！', barton: '……黏在鬍子上了。沒關係，晚點再吃。', dolly: '「小布也要一口！」……謝、謝謝你。好軟。', xilo: '山上的雪要是這個味道，我早就把整座山吃完了。', ewan: '形狀每一刻都在改變……這是量不出來的東西呢。真好。' };
  const STROLL = { liv: ['你看你看，燈籠的光照在花上，顏色都不一樣了！', '我想在這邊擺一桶向日葵，讓大家晚上也看得到太陽。'], leon: ['人多的時候，我會站在外側。……習慣了。你走裡面。', '學生說我射擊一定很準。……我剛剛六發都打在牆上。'], vera: ['我本來只想出來五分鐘。……現在，是第三圈了。', '燈籠很好。不用看未來，也看得到腳邊的路。'], ceres: ['吃了烤串，還要喝水喔。這是醫生說的。……我等一下就去喝。', '難得大家晚上出來，不是因為受傷呢。'], dune: ['……攤子的釘子。我打的。', '……熱鬧。……不討厭。'], popo: ['你看這人潮！我每年都說要有夜市，終於有人聽進去了！', '我在考慮賣「夜市限定空氣」。……你那是什麼表情？'], barton: ['花花也想來。我說，妳太大了，會撞到攤子。', '……今晚，月亮不錯。'], dolly: ['「那個布偶在看我們！」……我、我也覺得它在看我們。', '人好多……可是，抓著小布，就走得過來了。'], xilo: ['從山上看，這裡就像有人打翻了一盒星星。我是跟著光走下來的。', '我剛剛幫三個小朋友找到媽媽。帶路嘛，專業的。'], ewan: ['抱歉，我本來要去烤串攤的……這裡是哪裡呢？', '每個攤位的高度都一樣，走起來很舒服。設計的人很用心呢。……啊，是我。'] };
  /* 夜市那晚，鎮上的人會來逛 */
  function spawn(W) {
    if (W.mapId !== 'town' || W.cine || W.pend || S.wed || W.mk2 === W.M) return; if (!night()) return; W.mk2 = W.M; const R = rng(S.day * 29 + 11); R(); const l = W.npcs.filter(o => VIL[o.v] && !o.con && !o.date && !o.fz && !(FAIR.at(o.v) || DATING.at(o.v)) && o.v !== S.mate), P = [[36, 20], [39.4, 19.9], [36, 24], [39.4, 24], [35.4, 16.8]];
    P.forEach(([x, y]) => { if (!l.length) return; const o = l.splice(Math.floor(R() * l.length), 1)[0], i = W.npcs.indexOf(o), p = { x: x * T, y: y * T }, q = W.bad(p.x, p.y) || Math.hypot(p.x - W.p.x, p.y - W.p.y) < 50 ? W.kidSpot(p, 1.6) || p : p; W.npcs.splice(i, 1); [o.spr, o.sh, o.mk].forEach(z => z.destroy()); W.npc(o.v, [q.x / T, q.y / T]); W.npcs[W.npcs.length - 1].mk2 = 1; });
  }
  function talk(v, c, menu) { if (!night() || !WORLD || !WORLD.npcs.some(o => o.v === v && o.mk2) || !STROLL[v]) return; const n = nb(); if (n.t.includes(v)) return; c.unshift({ t: '一起逛夜市', wide: 1, main: 1, fn: () => { n.t.push(v); love(v, 20); count('stroll'); SFX.ok(); save(); menu(STROLL[v][Math.floor(S.day / 7) % STROLL[v].length]); } }); }

  /* 兩個小遊戲共用的外框 */
  let G = null, raf = 0; const PLAY = 50, MAXP = 3;
  function gate(k, n, how) { const c = nb()[k]; UI.say(n, k === 'ball' ? 'b_yata1' : 'b_yata3', how, [{ t: c >= MAXP ? '今晚玩過三次了' : `玩一次 ${PLAY} 元`, main: 1, wide: 1, off: c >= MAXP || S.coin < PLAY, fn: () => { S.coin -= PLAY; nb()[k]++; count('mkt'); save(); UI.hud(); UI._x.close(1); begin(k); } }, { t: '看看就好', wide: 1, fn: UI.close }], `夜市　剩 ${MAXP - c} 次`); }
  const ball = () => gate('ball', '撈水球', '水球浮上來、變大的時候再撈。沉下去的時候撈，紙網會破。有三張網子。'), gun = () => gate('gun', '射擊', '點你想打的地方，軟木塞會飛過去。一共六發，打中什麼就帶走什麼。');
  function begin(k) {
    G = { k, t: k === 'ball' ? 25 : 40, sc: 0, l: [], e: 0, n: k === 'ball' ? 3 : 6, got: {} }; UI._x.show(`<h2 class="fh">${k === 'ball' ? '撈水球' : '射擊'}</h2><p class="fs2"><span id="tgt"></span><b id="tgs"></b></p><div id="tg" class="fg ${k}"></div>`, { lock: 1, cls: 'fgame' }); G.el = document.querySelector('#tg'); const my = G; if (k === 'ball') ballInit(); else gunInit(); info();
    G.el.addEventListener('pointerdown', e => { e.preventDefault(); if (G !== my || my.over) return; const r = my.el.getBoundingClientRect(); tap((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100, r.width / r.height); }); SFX.bell(); let last = performance.now(); cancelAnimationFrame(raf); const loop = n => { if (G !== my || my.over) return; step(clamp((n - last) / 1000, 0, .05)); last = n; raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop);
  }
  const info = () => { const a = document.querySelector('#tgt'), b = document.querySelector('#tgs'); if (a) { a.textContent = `剩 ${Math.max(0, Math.ceil(G.t))} 秒`; b.textContent = G.k === 'ball' ? `撈到 ${G.sc} 顆　網子 ${G.n}` : `軟木塞 ${G.n}`; } };
  const BALLC = ['#e8553f', '#4f86c8', '#5fae5a', '#f0b13c', '#a56bc4', '#ec8fb0'];
  function ballInit() { for (let i = 0; i < 9; i++) { const e = document.createElement('i'); e.className = 'wb'; e.style.setProperty('--c', BALLC[i % 6]); G.el.append(e); G.l.push({ e, x: rnd(12, 88), y: rnd(14, 86), vx: rnd(-9, 9), vy: rnd(-7, 7), p: rnd(0, 6.28), s: rnd(1.5, 2.3) }); } }
  function gunInit() { const T3 = [['it_potato', 'it_apple', 'it_honey', 'it_red'], ['it_snack', 'it_doll', 'it_blue', 'it_wool'], ['it_bless', 'it_truffle', 'it_starfur']]; [0, 1, 2].forEach(r => { const y = [78, 48, 18][r], v = [13, 21, 33][r] * (r % 2 ? -1 : 1), n = [4, 3, 2][r]; for (let i = 0; i < n; i++) { const k = T3[r][Math.floor(Math.random() * T3[r].length)], e = document.createElement('i'); e.className = 'gp'; e.innerHTML = `<img src="${iconURL(k)}" alt="">`; G.el.append(e); G.l.push({ e, k, x: i * 120 / n, y, v, r }); } }); }
  function step(dt) {
    const g = G; g.e += dt; g.t -= dt; if (g.k === 'ball') g.l.forEach(q => { if (q.off > 0) { q.off -= dt; if (q.off <= 0) { q.x = rnd(12, 88); q.y = rnd(14, 86); q.p = 3.6; } else return; } q.x += q.vx * dt; q.y += q.vy * dt; if (q.x < 9 || q.x > 91) { q.vx *= -1; q.x = clamp(q.x, 9, 91); } if (q.y < 11 || q.y > 89) { q.vy *= -1; q.y = clamp(q.y, 11, 89); } q.p += dt * q.s * (1 + g.e * .02); q.up = Math.sin(q.p); q.e.style.cssText = `--c:${q.e.style.getPropertyValue('--c')};left:${q.x}%;top:${q.y}%;transform:scale(${(.78 + q.up * .24).toFixed(2)});opacity:${(.72 + q.up * .28).toFixed(2)}`; });
    else g.l.forEach(q => { if (q.hit) return; q.x += q.v * dt; if (q.x > 110) q.x -= 120; if (q.x < -10) q.x += 120; q.e.style.left = q.x + '%'; q.e.style.top = q.y + '%'; });
    info(); if (g.t <= 0) end();
  }
  function tap(x, y, asp) {
    const g = G; if (g.k === 'ball') { const q = g.l.filter(b => !(b.off > 0)).map(b => [b, Math.hypot(b.x - x, (b.y - y) / asp)]).sort((a, b) => a[1] - b[1])[0]; if (!q || q[1] > 11) return; const b = q[0]; if (b.up > .1) { g.sc++; b.off = .7; b.e.style.opacity = 0; SFX.ding(); } else { g.n--; SFX.no(); g.el.classList.remove('rip'); void g.el.offsetWidth; g.el.classList.add('rip'); if (g.n <= 0) return end(); } return info(); }
    if (g.n <= 0 || g.wait > 0) return; g.n--; const my = g, c = document.createElement('i'); c.className = 'cork'; c.style.left = '50%'; c.style.top = '104%'; g.el.append(c); void c.offsetWidth; c.style.left = x + '%'; c.style.top = y + '%'; SFX.swing(); g.wait = 1; info();
    setTimeout(() => { c.remove(); if (G !== my || my.over) return; my.wait = 0; const q = my.l.filter(o => !o.hit).find(o => Math.abs(o.x - x) < 10 && Math.abs(o.y - y) < 12); if (q) { q.hit = 1; q.e.classList.add('down'); my.got[q.k] = (my.got[q.k] || 0) + 1; my.sc++; SFX.win(); } else SFX.pop(); if (my.n <= 0) end(); }, 190);
  }
  function end() {
    const g = G; if (!g || g.over) return; g.over = 1; let gift = g.got; if (g.k === 'ball') gift = g.sc >= 20 ? { it_bless: 1, it_snack: 2 } : g.sc >= 13 ? { it_snack: 2, it_honey: 1 } : g.sc >= 6 ? { it_snack: 1 } : {}; for (const k in gift) give(k, gift[k]); S.min = Math.min(1435, S.min + 10); save(); UI.hud(); UI.tick(); const n = MAXP - nb()[g.k];
    setTimeout(() => { if (G !== g) return; const { show, btn } = UI._x, ok = Object.keys(gift).length; ok ? SFX.win() : SFX.ok(); show(`<div class="dawn"><p>夜市　${g.k === 'ball' ? '撈水球' : '射擊'}</p><h2>${g.k === 'ball' ? `撈到 ${g.sc} 顆` : `打中 ${g.sc} 個`}</h2><ul><li>${ok ? `得到${giftText(gift)}` : '老闆說：「再來一次，運氣會變好！」'}</li>${g.k === 'ball' && g.sc < 20 ? `<li>${g.sc < 6 ? 6 : g.sc < 13 ? 13 : 20} 顆就有${g.sc < 6 ? '' : '更好的'}獎品</li>` : ''}</ul><div class="row">${n > 0 ? btn(`再玩（剩 ${n}）`, 'tbagain:' + g.k, '', S.coin < PLAY) : ''}${btn('好', 'tbend', 'g xl')}</div></div>`, { lock: 1 }); }, 500);
  }
  function again(k) { if (nb()[k] >= MAXP || S.coin < PLAY) return SFX.no(); S.coin -= PLAY; nb()[k]++; count('mkt'); save(); UI.hud(); begin(k); }

  /* ---------- 畫面 ---------- */
  function dress(W) {
    W.spa = null; if (W.mapId !== 'spa') return; W.add.image(0, W.M.h * T, 'g_spa' + W.sea).setOrigin(0).setDisplaySize(W.M.w * T, W.M.h * T).setFlipY(true).setDepth(-1001);
    /* 沒有出門的魔物也來泡湯 */
    S.pets.filter((p, i) => i !== S.go && p.job !== 'farm').slice(0, 3).forEach((p, i) => { const [x, y] = [[9.2, 13.4], [16.8, 14.4], [12.2, 12]][i], D = MOBS[p.k], s = W.add.sprite(x * T, y * T, 'm_' + p.k, 0).setOrigin(.5, .96).setScale(D.s * .9).setDepth(y * T).setFlipX(i === 1); s.setCrop(0, 0, s.frame.realWidth, s.frame.realHeight * .7); W.tweens.add({ targets: s, y: s.y + 4, duration: 1500 + i * 260, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); });
  }
  let tk = 0;
  function tick(W) {
    spawn(W); tk++; const p = W.p, nr = (x, y) => Math.abs(x * T - p.x) < 7 * T && Math.abs(y * T - p.y) < 11 * T;
    if (W.mapId === 'spa') { if (tk % 2) W.part('fx_puff', rnd(7, 19) * T, rnd(11, 15.6) * T, rnd(-6, 6), -26, 2, .5, 0xffffff); return; } if (W.mapId !== 'town') return;
    if (has_('fount') && nr(33.5, 19)) W.part('fx_glow', (33.5 + rnd(-1.1, 1.1)) * T, rnd(18.6, 19.6) * T, 0, -30, .5, .07, 0xd8f4ff); if (has_('spa') && tk % 3 === 0 && nr(38.8, 9)) W.part('fx_puff', rnd(37.4, 40.4) * T, 8 * T, rnd(-4, 4), -30, 1.8, .4, 0xffffff);
  }
  const acts = a => { a.tbuild = build; a.tbtab = books; a.tbdish = buyDish; a.tbskill = buySkill; a.tbread = read; a.tbagain = again; a.tbend = () => { G = null; UI._x.close(1); }; };
  const goal = () => { if (!open_() || all()) return ''; const a = st(); return a.b ? '' : `在東街蓋${Object.keys(EASTS).filter(k => !a.k[k]).map(k => EASTS[k].n)[0]}（看東街的建設告示板）`; };
  const todo = add => { if (!S.tb) return; if (has_('market') && marketDay(S.day) && S.min < 1380) add('b_yata0', night() ? '東街的夜市開始了' : '今晚六點，東街有夜市'); if (has_('fount') && S.tb.ft !== S.day) add('o_fount', '今天還沒到噴水池投硬幣'); if (has_('spa') && S.tb.sp !== S.day && S.rp < S.mrp * .4) add('b_spa', '有點累了，可以去泡溫泉'); };
  return { st, has: has_, busy: busy_, open: open_, all, board, night: nightly, isNight: night, marketDay, toss, books: () => books(), spaDoor, soak, milk, sit, stall, spawn, talk, dress, tick, acts, goal, todo, week, get G() { return G; }, step, tap, end };
})();

/* ---------- 地圖 ---------- */
/* 小鎮東半邊：蓋了什麼，畫面和路就跟著變。maps.js 的 prep 會呼叫 */
const eastBits = () => {
  const L = { props: [], solid: [], acts: [], glow: [] }, E = EAST, on = E.open(), b = k => E.has(k), site = (k, z = 1) => { const [x, y] = EAST_AT[k]; if (E.busy(k)) { L.props.push(['b_work', x, y]); L.solid.push([x - 2, y - 1.8, 4, 1.7]); L.acts.push({ x, y, r: 2.4, hit: [x - 2.4, y - 4, 4.8, 4], name: '施工中', ty: y + .3, fn: () => E.board() }); } };
  if (on) { L.props.push(['o_board', 35.6, 12.6]); L.solid.push([34.8, 12.2, 1.7, .35]); L.acts.push({ x: 35.6, y: 12.4, r: 1.5, hit: [34.7, 11, 1.8, 1.8], name: '東街建設', ty: 13, fn: () => E.board() }); }
  if (b('book')) { L.props.push(['b_book', 32.6, 11.7]); L.solid.push([30.6, 8.6, 4, 2.7]); L.glow.push([31.6, 9], [33.8, 9], [31.8, 7.4], [34, 7.2]); L.acts.push({ x: 33.1, y: 11.8, r: 1.6, hit: [30.3, 6.6, 4.6, 5.2], name: '書店', ty: 12.05, snd: 'door', fn: () => E.books() }); }
  if (b('spa')) { L.props.push(['b_spa', 38.8, 11.7]); L.solid.push([36.3, 9.4, 5.2, 1.7]); L.glow.push([38, 9.3], [39.4, 9], [40.8, 8.8], [37.2, 10.6]); L.acts.push({ x: 39.4, y: 11.8, r: 1.7, hit: [36.2, 7.8, 5.2, 4], name: '溫泉館', ty: 12.05, snd: 'door', fn: () => E.spaDoor() }); }
  if (b('fount')) { L.props.push(['o_fount', 33.5, 20.6]); L.solid.push([32, 19, 3, 1.4]); L.acts.push({ x: 33.5, y: 20.6, r: 2.2, hit: [31.8, 16.9, 3.4, 3.8], name: '噴水池', ty: 20.9, fn: () => E.toss() }); }
  if (b('market')) YATA.forEach(([x, y], i) => { L.props.push(['b_yata' + i, x, y]); L.solid.push([x - 1.45, y - 1, 2.9, .9]); L.glow.push([x - .7, y - 1.8], [x + .6, y - 2]); L.acts.push({ x, y: y + .3, r: 1.6, hit: [x - 1.6, y - 3.1, 3.2, 3.2], name: ['烤串攤', '撈水球', '糖果攤', '射擊'][i], ty: y + .35, fn: () => E.stall(i) }); });
  Object.keys(EASTS).forEach(k => site(k));
  const free = k => !b(k) && !E.busy(k); if (free('book')) L.props.push(['p_長草石頭0', 31.6, 10.4], ['p_灌木0', 33.6, 8.6], ['p_小草', 32.4, 11.4]); if (free('spa')) L.props.push(['p_石頭2', 38.2, 10.2], ['p_蕨類1', 40.4, 9.2], ['p_野花0', 39.4, 11.2]); if (free('fount')) L.props.push(['p_蕨類', 32.4, 18.6], ['p_野花2', 34.4, 20.4], ['p_長草石頭0', 33.4, 21.6]); if (free('market')) L.props.push(['p_灌木1', 38.2, 18.8], ['p_野花1', 40.6, 20.6], ['p_小草花1', 39.2, 22.6]);
  return L;
};
const eastGround = M => { const s = [EAST.has('fount'), EAST.has('market')].map(Number).join(''); if (M.es === s) return; M.es = s; M.fresh = 1; M.g0 = M.g0 || M.g.map(r => [...r]); M.g = M.g0.map(r => [...r]); if (s[0] === '1') fill(M.g, 's', [31, 15, 5, 10]); if (s[1] === '1') fill(M.g, 's', [36, 15, 7, 10]); };
painted('spa', {
  name: '露天溫泉', bg: '#8fae72', start: { x: 13, y: 37.4 }, mini: 0, way: '風鈴鎮東街的溫泉館', props: [], solid: [],
  acts: [
    { x: 13, y: 18.2, r: 1.9, hit: [5.6, 10, 15, 7.6], name: '泡湯', ty: 17.6, fn: () => EAST.soak() }, { x: 18.6, y: 26, r: 2, hit: [17.4, 21, 4.6, 4.4], name: '牛奶冰櫃', ty: 25.4, fn: () => EAST.milk() },
    { x: 17.8, y: 27.6, r: 2, hit: [17.8, 26.4, 5.2, 3.6], name: '茶桌', ty: 29.6, fn: () => EAST.sit() }, { x: 7, y: 27.4, r: 2, hit: [3.6, 25, 2.8, 4], name: '長椅', ty: 29.3, fn: () => EAST.sit() }, { x: 10.4, y: 25, r: 2.4, hit: [5, 20.4, 5, 4.4], fn: () => UI.toast('毛巾疊得整整齊齊，還有太陽的味道') },
  ],
  glow: [[2.6, 10.8, 0xffd890], [5.9, 34.6, 0xffd890], [20, 34.6, 0xffd890]], exits: [{ x: 9, y: 38.3, w: 8, h: 2, to: 'town' }], from: { town: { x: 13, y: 37.2, f: 1 } }, mobs: [], nodes: [],
});
MAPS.spa.dungeon = 0;
{ const P = MAPS.spa.paint, W = 26 * GP, H = 39 * GP; MAPS.spa.paint = (c, s) => { c.drawImage(PAINTED.spa.img, 0, 0, W, H); if (s < 3) return; const t = canvas(W, H); P(t.getContext('2d'), s); c.globalAlpha = .6; c.drawImage(t, 0, 0); c.globalAlpha = 1; t.width = 1; }; }

/* ---------- 故事 ---------- */
SIDE.push(
  { id: 'tn0', t: '東邊的空地', on: 'town', at: 'town', now: 1, if: () => S.sc.m7 && S.day >= S.sc.m7 + 2 && S.met.popo && S.met.dune && S.met.liv && S.min < 1080, hero: [33.4, 14.2], cast: { popo: [35.6, 13.6], dune: [31.4, 13.6], liv: [33.6, 16] }, s: [
    'popo♪: 來來來！大家看這裡！看到了什麼？', 'dune: ……草。', 'liv: 有小花！那邊還有一隻蝴蝶！', 'popo!: 不對！是「未來」！', 'me?: 未來長得滿像草的。',
    'popo: 鈴聲回來以後，每天都有外地人來。可是他們走一圈，就沒有地方去了。', 'popo…: 昨天有一家人，在祭壇前面吃便當。吃完，就回去了。', 'liv…: ……那不是有點可惜嗎？', '*: 風從東邊吹過來。空地上的草，一整片彎下去，又站起來。',
    { q: [['來蓋一條街吧', { popo: 15, liv: 15 }, ['popo♪: 就等你這句話！', 'dune: ……木頭。我去搬。']], ['先蓋一個可以坐下來的地方', { dune: 15, liv: 15 }, ['dune: ……椅子。好。', 'liv♪: 旁邊要有花！']]] },
    'dune: 錢和材料。你出。', 'dune: 蓋。我來。', 'popo: 我負責……加油！', '*: 傍晚的時候，路邊多了一塊告示板。上面寫著：「東街，準備中。」'], note: '到風鈴鎮東邊的告示板，可以選要蓋什麼' },
  { id: 'tn1', t: '第一枚硬幣', on: 'town', at: 'town', now: 1, if: () => EAST.has('fount') && S.min < 1080, eye: [33.5, 18.6], hero: [33.4, 22.4], cast: () => ({ liv: [35.6, 22], dune: [31, 22.2], ...(S.met.leon && { leon: [36, 23.6] }) }), s: [
    ['eye', [33.5, 18.6]], '*: 水從石頭風鈴的邊緣落下來，一圈一圈，沒有停過。', ['eye'], 'liv♪: 有聲音！水也會唱歌耶！', 'dune: ……風鈴的角度。試了十一次。', 'liv: 我可以投一枚硬幣嗎？我要許願——', 'dune!: 等一下。', '*: 杜恩從口袋裡，拿出一枚有點舊的硬幣。', 'dune…: ……第一枚。我想投。', 'me?: 你許了什麼願？', 'dune: ……說了，就不靈。', '*: 叮。水花很小，可是大家都看到了。'], gift: { it_ore: 5 }, note: '每天可以到噴水池投一枚硬幣' },
  { id: 'tn2', t: '搬了十年的書', on: 'town', at: 'town', now: 1, if: () => EAST.has('book') && S.min < 1080, eye: [32.6, 9.6], hero: [33.4, 13.4], cast: () => ({ g_3: [35.4, 13], ...(S.met.vera && { vera: [31.2, 13.2] }) }), nm: { g_3: '舒芸' }, s: [
    ['eye', [32.6, 9.4]], '*: 綠色的門打開，紙和木頭的味道跑了出來。', ['eye'], 'g_3!: 啊，歡迎光臨！不對，還沒開店……還是歡迎光臨！', 'me: 是妳要開書店？', 'g_3: 對。我寫小說，也存書。搬家十年，每次都有一半的行李是書。', 'g_3…: 搬家的人都問我，這些還會再看嗎？', 'g_3: 我說，會有人看的。只是，還沒遇到。', () => S.met.vera && 'vera: ……最上面那排，左邊數來第三本。', () => S.met.vera && 'g_3?: 咦？那本我找了好久，妳怎麼知道？', () => S.met.vera && 'vera…: ……我站在窗戶外面，看了三天。',
    { q: [['第一本，我買了', 0, ['g_3♪: 真的嗎！那我要把這枚硬幣裱起來！', 'me: ……那妳就沒有賺到錢了。']], ['可以坐在這裡看嗎？', 0, ['g_3♪: 當然。門口的長椅，就是為了這個放的。']]] }, '*: 這天晚上，書店的燈亮到很晚。'], gift: { it_peach: 2 }, note: '書店有料理書、技能書和故事書' },
  { id: 'tn3', t: '水燙不燙', on: 'spa', at: 'spa', now: 1, if: () => EAST.has('spa') && S.min < 1200, eye: [13, 14], hero: [12.4, 18.2], cast: () => ({ dune: [15, 18.2], ...(S.met.ceres && { ceres: [10, 18.2] }), ...(S.met.leon && { leon: [17.4, 18.2] }) }), s: [
    ['eye', [13, 13.6]], '*: 乳白色的水，冒著輕輕的熱氣。竹筒「叩」了一聲。', ['eye'], () => S.met.leon && 'leon: 我先確認安全。……燙！', () => S.met.leon && S.met.ceres && 'ceres: 要先沖水，慢慢進去。我寫在牌子上了。', () => S.met.leon && 'leon…: ……我以為牌子是裝飾。', 'dune: ……鐵匠。每天，都這個溫度。', '*: 杜恩把腳放進水裡，一點表情也沒有。過了一會兒，肩膀慢慢垂了下來。', 'dune♪: ……好。', () => S.met.ceres && 'ceres: 來診所說「腰痛」的人，以後可以先來這裡。', 'me: 魔物也可以一起泡嗎？', 'dune: ……已經，在泡了。', '*: 大家轉過頭。池子的角落，有三個毛茸茸的頭，正瞇著眼睛。'], gift: { it_milk: 3 }, note: '點溫泉館就能買票泡湯' },
  { id: 'tn4', t: '燈籠亮起來', on: 'town', at: 'town', now: 1, min: 1100, if: () => EAST.has('market') && EAST.marketDay(S.day) && S.min >= 1080 && S.min < 1300, eye: [39.4, 19], hero: [37, 20.4], cast: () => ({ popo: [39.4, 19.9], liv: [35.4, 19.6], ...(S.met.dolly && { dolly: [36, 23.8] }), ...(S.met.barton && { barton: [39.6, 24] }) }), s: [
    ['eye', [39.4, 18]], '*: 一盞、兩盞、三盞。燈籠亮起來的時候，有人輕輕「哇」了一聲。', ['eye'], 'popo♪: 各位！風鈴鎮夜市！正式開始！', 'liv♪: 好香！好亮！我要先去哪裡！', () => S.met.dolly && 'dolly: 「小布要那隻布偶！」……它、它說，那是它的表弟。', () => S.met.barton && 'barton: ……以前，太陽下山，大家就關門了。', 'me: 嗯。', () => S.met.barton && 'barton: 現在，是點燈。', 'popo…: ……欸。', 'me?: 怎麼了？', 'popo: 上次在祭壇前面吃便當的那家人，你看，在那邊。', '*: 一個小孩拿著比臉還大的棉花糖，笑得看不見眼睛。', 'popo♪: 今天，他們沒有回去耶。'], gift: { it_snack: 3, coin: 300 }, note: '夜市在每週五、六、日，晚上六點到十一點' },
  { id: 'tn5', t: '東街', on: 'town', at: 'town', now: 1, if: () => EAST.all() && S.sc.tn1 && S.sc.tn2 && S.sc.tn3 && S.sc.tn4 && S.min < 1080, eye: [36, 14], hero: [35.4, 14.4], cast: () => ({ popo: [37.8, 14], dune: [33.2, 13.8], liv: [35.6, 16.4], g_3: [37.6, 15.2] }), nm: { g_3: '舒芸' }, s: [
    'popo: 那個，告示板要換了。上面還寫著「準備中」。', 'g_3: 我帶了筆。要寫什麼？', 'popo♪: 「波波大道」！', 'liv: 「小花路」！', 'dune: ……路。', '*: 三個人一起看著你。', { q: [['就叫「東街」', { popo: 15, dune: 15, liv: 15 }, ['popo: 好普通！', 'dune♪: ……好記。']], ['讓走在上面的人決定', { popo: 15, dune: 15, liv: 15 }, ['g_3♪: 那，我先留一塊空白。', 'liv: 大家都可以寫！']]] },
    '*: 舒芸把「準備中」三個字，輕輕劃掉了。', '*: 下面不知道是誰，用很小的字，寫了一句話。', () => ['card', '風鈴鎮', '東街', '歡迎光臨。今天想先去哪裡？']], gift: { it_bless: 3, coin: 2000 }, note: '小鎮建設全部完成了' },
);
