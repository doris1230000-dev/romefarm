/* 鎮民來農場作客：好感 3 心以上的人會自己走過來，逛一逛、待一會兒再回去。
   S.call = { d 哪一天, l: [{ v 誰, a 幾點來, b 幾點走, hi 打過招呼, did: [招待過什麼] }] }；S.cl：上次有人來的日子；S.clv：上次來的人；S.cvs：招呼過哪些人 */
"use strict";
/* hi 打招呼　look 自己逛的時候 [田、水池、魔物小屋、餐廳、家門口]　tour 帶去看 [田, 小屋, 家]
   eat [喜歡的, 普通的]　help 答應幫忙　bye 要走了　gift 隔天送來的東西　{c} 作物 {p} 魔物的名字 {h} 家的樣子 */
const CALLS = {
  leon: { hi: ['今天休假。……想不到別的地方可以去。', '巡邏路線改了。以後會經過這裡。'], look: ['{c}長得很直。', '水很靜。', '柵欄……沒問題。', '湯的味道。', '門鎖要記得換油。'], tour: ['{c}排得真整齊。學生列隊的時候，該來看看你的田。', '{p}看到我沒有躲。……牠的站姿不錯。', '你家像{h}。窗戶有兩扇，出口也清楚。很好。……不，我是說，很舒服。'], eat: ['……再一碗。如果還有的話。', '吃飽了。比營地的飯好很多。'], help: '水桶給我。就當作練臂力。', bye: '該回去了。門記得鎖。', gift: ['it_red', 2] },
  liv: { hi: ['我來玩了！走過來的路上，數到十二種小花喔！', '叩叩！有人在嗎？花店公休，我第一個就想到你！'], look: ['{c}，你好呀！', '池子裡有雲耶！', '有小小的打呼聲！', '好香喔……', '這裡可以放一盆花！'], tour: ['哇！{c}都朝著太陽耶！你一定每天都有跟它們說早安！', '我可以摸摸{p}嗎？……牠用鼻子頂我了！好癢！', '你家好像{h}！我可以在窗邊放一盆花嗎？小小的就好！'], eat: ['好好吃！我可以把這個味道帶回去給花聞聞看嗎？', '謝謝招待！在田旁邊吃東西，感覺特別香！'], help: '我最會澆水了！要慢慢倒，它們才來得及說謝謝！', bye: '今天好開心！下次再來玩！', gift: ['it_fpink', 2] },
  vera: { hi: ['星星說今天有人會泡茶。……是你嗎？', '不是迷路。……是風停在這裡。'], look: ['{c}在做夢。', '……水裡有昨天的月亮。', '牠們知道會放晴。', '那個煙，是好的形狀。', '這扇門記得你。'], tour: ['{c}的影子很安穩。這塊地，喜歡你。', '{p}剛才看了我很久。……牠看得見的東西，比人多。', '像{h}。……坐在這裡，聽不到別人的聲音。我不討厭。'], eat: ['……這個，我沒有預見到。很好吃。', '溫的。這樣就很好了。'], help: '我可以叫雨來。……你想要用水桶？那，好吧。', bye: '雲要換位置了。我也是。', gift: ['it_blue', 2] },
  ceres: { hi: ['今天診所沒有病人，我就來看看你。有好好吃飯嗎？', '打擾了！我帶了乾淨的手帕，你擦擦汗。'], look: ['{c}的顏色好健康。', '坐著吹風，真舒服。', '大家都有精神嗎？', '要洗手才能吃喔。', '窗戶要常常打開！'], tour: ['有這麼多{c}，大家冬天就不容易感冒了。你好厲害。', '{p}的眼睛亮亮的，毛也很順。被照顧得很好呢。', '像{h}一樣，一進來就放鬆了。今天你也要早點睡喔。'], eat: ['好好吃……我可以抄下作法嗎？診所的大家也會喜歡的！', '謝謝你。有人煮飯給我吃，好久沒有這樣了。'], help: '我來幫忙！你趁這個時候坐一下。這是醫生說的。', bye: '我要回診所了。水要記得喝喔！', gift: ['it_herb', 3] },
  dune: { hi: ['……嗯。來了。', '爐子熄了。……走路，走到這裡。'], look: ['{c}。壯。', '……有魚嗎。', '門軸。會響。', '餓了。', '這個釘子，我打的。'], tour: ['{c}。……根很穩。鋤頭，好用嗎。鈍了，拿來。', '{p}……不怕我。……再待一下。', '像{h}。……門框，很正。好的家。'], eat: ['…………好吃。三個字以上。真的，很好吃。', '嗯。吃完了。都吃完了。'], help: '水。提得動。全部都行。', bye: '回去了。……謝謝。', gift: ['it_ore', 3] },
  popo: { hi: ['客人不來，我就來找客人！開玩笑的，今天真的是來玩的！', '哈囉哈囉！我聞到好東西的味道，就一路跟過來了！'], look: ['{c}一顆能賣……不算了！', '池子也能賣門票！', '歡迎光……這不是我的店。', '生意好像不錯！', '好門面！大門面！'], tour: ['這片{c}，換成金幣可以排到鎮上！……不過，看著它們長大，比較開心。', '{p}多少錢？不賣？對對對，朋友不能賣！我懂！', '哇，像{h}！這要是旅館，我第一個訂房！朋友有打折嗎？'], eat: ['這個、這個……我出雙倍……不對，這是請我吃的！好感動！', '免費的最好吃！朋友請的，更好吃！'], help: '搬貨我最行！水也是貨！小心輕放！', bye: '太陽要打烊了，我也要回去啦！', gift: ['it_snack', 2] },
  barton: { hi: ['今天牛都餵好了。出來走走，活動膝蓋。', '這條路，以前沒什麼人走。現在走的人多了。好事。'], look: ['{c}，不錯。', '水乾淨，牛會喜歡。', '聽聲音就知道，吃飽了。', '晚上這裡很熱鬧吧。', '屋頂，夏天前看一下。'], tour: ['{c}的葉子厚實。土養得好，人也養得好。', '{p}胖了一點。好。動物胖，代表心裡踏實。', '像{h}。我年輕的時候住帳篷。……你這裡，比較不漏風。'], eat: ['嗯。……這個，跟草原上老伴煮的有點像。多謝。', '熱的東西下肚，膝蓋就不痛了。'], help: '澆水啊。做了一輩子了，交給我。', bye: '該擠牛奶了。回去囉。', gift: ['it_milk', 2] },
  dolly: { hi: ['「我們來玩了！」……小布說的。……我也是，想來。', '……我、我自己走過來的。沒有躲。'], look: ['……{c}，圓圓的。', '「有青蛙！」……沒有啦。', '……毛茸茸。', '……好多人的椅子。', '……好可愛的門。'], tour: ['……{c}。我想做一個，{c}形狀的布偶。可以嗎？', '……{p}讓我抱了。軟軟的。……小布，不要吃醋。', '……像{h}。這裡不會怕。……可以再待一下嗎？'], eat: ['「好吃！」……真的好好吃。這句，是我說的。', '……謝謝。我和小布，一人一半。'], help: '……我可以。水桶，兩隻手拿。「加油！」', bye: '……今天，沒有躲。下次，也來。', gift: ['it_doll', 1] },
  ewan: { hi: ['午安，打擾了。我原本要去木材行，不知不覺就走到這裡。', '您好。這次我有看地圖。……地圖拿反了，但結果很好。'], look: ['{c}的間距很平均。', '這裡適合放長椅。', '這扇門，是好木頭。', '桌腳沒有晃，太好了。', '請問，這裡是出口嗎？'], tour: ['{c}的顏色真美。如果做成桌布的花紋，客人一定會喜歡。', '{p}躺的地方，請讓我量一下。我想替牠做一張小床。', '像{h}，住起來一定很安心。家具能到這樣的家，是它們的福氣。'], eat: ['非常好吃。……失禮了，我沒注意到自己已經吃完了。', '多謝招待。坐在這裡吃飯，時間好像走得比較慢。'], help: '請交給我。水平和距離，我很有把握。……方向的話，請指給我看。', bye: '今天承蒙招待。鎮上……是那個方向，對吧？', gift: ['it_wood', 4] },
  xilo: { hi: ['下山補貨。補完了。所以現在是正式的偷懶。', '喲。我聽說這裡的草地很好躺，來做安全檢查。'], look: ['{c}……跟雪不熟吧。', '這池子不結冰？真好。', '裡面比驛站還暖。', '粥……是真的粥。', '燈有亮。嗯。'], tour: ['{c}長得真好。山上只長得出石頭和冰。還有我的耐性。', '{p}看起來比我有出息。至少牠有人餵。', '像{h}。……不錯啊，有人回來的家，就是長這樣。'], eat: ['等等，這個有味道。原來食物有味道。……再給我一點。', '多謝。欠你一碗粥。喔，不，那算是報復。'], help: '澆水啊。山上的水都是硬的，這種會流的，我很珍惜。', bye: '天黑前要上山。到家記得點燈。', gift: ['it_homemap', 1] },
};
/* 兩個人一起來的時候 */
const DUOS = [
  ['popo', 'dune', [['popo', '我說要走快一點，結果杜恩的一步是我的三步！'], ['dune', '……你可以，坐肩膀。'], ['popo', '真的？多少錢？'], ['dune', '……不用錢。']]],
  ['liv', 'dolly', [['liv', '朵莉今天走在前面喔！是她帶我來的！'], ['dolly', '……我有，記路。左邊有大樹。'], ['liv', '對啊！好厲害！回去也靠你了！'], ['dolly', '「交給我們！」……嗯。交給我。']]],
  ['leon', 'ceres', [['ceres', '里昂的繃帶鬆了，我追著他一路走到這裡。'], ['leon', '我沒有跑。'], ['ceres', '你走得很快。那個就叫做跑。'], ['leon', '……是。']]],
  ['vera', 'xilo', [['xilo', '路上聊天氣。她說會放晴，我說會放晴，聊完了。'], ['vera', '……你漏掉了雲的部分。'], ['xilo', '喔對，還有雲。雲很多。'], ['vera', '今天只有三朵。']]],
  ['barton', 'ewan', [['ewan', '多虧巴頓先生。沒有他，我現在應該在草原上。'], ['barton', '他跟著牛走。牛要回牛舍。'], ['ewan', '牠走得非常有自信，我便相信了。'], ['barton', '……牠也相信你。']]],
  ['liv', 'vera', [['liv', '薇拉說今天的風會吹到農場，我就跟來了！'], ['vera', '我說的是風。沒有說你。'], ['liv', '可是風有吹我啊！'], ['vera', '……有道理。']]],
  ['popo', 'barton', [['popo', '我幫巴頓提牛奶，他請我喝一瓶。這叫互利！'], ['barton', '他喝了三瓶。'], ['popo', '……互利很多次！'], ['barton', '能喝是福。']]],
  ['ceres', 'dolly', [['ceres', '朵莉幫診所做了好多小熊，今天帶她出來散步。'], ['dolly', '……小朋友打針，抱著，就不哭了。'], ['ceres', '是真的喔。上次連里昂都抱了一隻。'], ['dolly', '「那是祕密！」……啊。']]],
];
const CALL = (() => {
  const EXIT = [22.4, 8], hm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, nm = v => VIL[v].name;
  const okV = v => S.met[v] && hearts(v) >= 3 && v !== S.spouse && v !== S.wed && v !== S.mate && !(S.date && S.date.v === v && S.date.d === S.day) && !((erNow() || {}).v === v) && (v !== 'xilo' || xiHere());
  /* 今天誰會來：平均兩天有一次，最久隔三天。下大雨、節日、比賽日不會來 */
  function plan() {
    if (!S || !TODAY.goals()) return []; const w = S.nw && S.nw.d === S.day ? S.nw : TODAY.news(), nv = w && w.t === 'visit' ? w.v : null; let C = S.call; if (C && C.d === S.day) { if (nv && !C.l.some(g => g.v === nv)) { C.l = C.l.filter(g => g.hi); C.l.push({ v: nv, a: 480, b: 840, did: [], nw: 1 }); } return C.l; }
    C = S.call = { d: S.day, l: [] }; const gone = S.day - (S.cl || 0); if (nv) { C.l.push({ v: nv, a: 480, b: 840, did: [], nw: 1 }); S.cl = S.day; S.clv = nv; return C.l; }
    if (S.wx !== 'sun' || festOf(S.day) || conDay(S.day)) return C.l; const R = rng(S.day * 131 + 7); R(); R(); if (gone < 3 && R() > .5) return C.l;
    const L = Object.keys(CALLS).filter(okV).filter((v, i, a) => a.length < 2 || v !== S.clv); if (!L.length) return C.l; const wt = v => (hearts(v) - 1) * (isLove(v) ? 1.6 : 1); let r = R() * L.reduce((a, v) => a + wt(v), 0), v = L[0]; for (const q of L) { v = q; if ((r -= wt(q)) <= 0) break; }
    const a = [540, 600, 780, 840][Math.floor(R() * 4)], add = q => C.l.push({ v: q, a, b: a + 200, did: [] }), D = DUOS.filter(d => d.slice(0, 2).includes(v) && L.includes(d[0]) && L.includes(d[1])); add(v); if (D.length && R() < .4) { const d = D[Math.floor(R() * D.length)]; add(d[0] === v ? d[1] : d[0]); }
    S.cl = S.day; S.clv = v; return C.l;
  }
  const live = () => S && S.call && S.call.d === S.day ? S.call.l.filter(g => S.min >= g.a && S.min < g.b && g.v !== S.mate && g.v !== S.spouse && !DATING.at(g.v)) : [], find = v => live().find(g => g.v === v), at = v => !!find(v), is = v => { const g = find(v); return !!g && !g.hi; };
  /* 站著看風景的地方：都在小路上，不會擋到田 */
  const crops = () => Object.keys(S.plots).filter(id => S.plots[id].c && !S.plots[id].x), cropN = () => { const l = crops(); return l.length ? ITEMS['it_' + S.plots[pickOne(l)].c].name : '泥土'; };
  function spot(W, last) {
    const F = FIELD, L = [[0, F.x + F.w + .6, rnd(F.y + .6, F.y + Math.min(7, F.h - .5))], [1, 12.8, 18.6], [2, rnd(15.8, 18.6), 7.5], [3, rnd(16.4, 18), 14.9], [4, rnd(4.4, 7.4), 7.7]].filter(q => q[0] !== last), [k, x, y] = pickOne(L); let p = { x: x * T, y: y * T }; if (W.bad(p.x, p.y)) p = W.kidSpot(p, 2) || null; return p && { k, ...p };
  }
  const go = (W, o, x, y) => { const c = o.call; c.path = W.route(o.x, o.y, x, y); c.t = 0; };
  function enter(W, g, near) {
    const s = near ? null : spot(W), x = s ? s.x / T : EXIT[0], y = s ? s.y / T : EXIT[1] + (live().indexOf(g) ? .7 : 0); W.npc(g.v, [x, y]); const o = W.npcs[W.npcs.length - 1]; o.call = { g, path: [], k: -1, t: 0, wait: s ? rnd(1, 3) : 0, w: 0 }; const c = o.call; o.mk.once('destroy', () => { if (c.b) c.b.destroy(); });
    if (near && g.said !== 1) { ring(g, ''); say(W, o, '你好！', 2.4); }
  }
  /* 兩個人一起來的話只通知一次 */
  function ring(g, t) { const l = live().filter(q => q.a === g.a && q.v !== g.v && !q.said); if (g.said !== 2) { SFX.ting(); UI.toast(`${t}${[g, ...l].map(q => nm(q.v)).join('和')}來農場作客了！`, 1); } g.said = 1; l.forEach(q => { q.said = 2; }); }
  /* 頭上的小話 */
  function say(W, o, t, sec) { const c = o.call; if (c.b) c.b.destroy(); c.b = W.add.text(o.x, o.y - 148, t, { resolution: 2, fontFamily: FONT, fontSize: '20px', color: '#4a2f1d', backgroundColor: '#fffaf0', padding: { x: 11, y: 7 } }).setOrigin(.5, 1).setDepth(80003); c.bt = sec || 3.2; }
  const spawn = W => { if (W.mapId === 'farm') tick(W); };
  function tick(W) {
    if (W.cine || W.sv || !S) return; plan(); if (W.mapId === 'home' || W.mapId === 'barn') { live().forEach(g => { if (g.said || S.min > g.a + 40 || UI.busy()) return; ring(g, '有人在敲門。'); live().forEach(q => { q.said = 1; }); }); return; }
    if (W.mapId !== 'farm') return; live().forEach(g => { if (!W.npcs.some(o => o.v === g.v)) enter(W, g, g.said !== 1 && S.min < g.a + 20); });
    W.npcs.forEach(o => { if (o.call && !o.call.out && !find(o.v)) { const c = o.call; c.out = 1; c.work = null; go(W, o, EXIT[0] * T, EXIT[1] * T); if (c.g.hi) say(W, o, CALLS[o.v].bye, 4); } });
  }
  const dry = () => Object.keys(S.plots).filter(PET_DO[2][2]);
  function up(W, dt) {
    if (W.mapId !== 'farm') return; let bye = null;
    for (const o of W.npcs) {
      const c = o.call; if (!c) continue; const p = W.p, near = Math.hypot(p.x - o.x, p.y - o.y) < 1.7 * T || (W.cmd && W.cmd.k === 'npc' && W.cmd.o === o); let mv = false;
      if (c.b) { c.b.setPosition(o.x, o.y - 148); if ((c.bt -= dt) <= 0) { c.b.destroy(); c.b = null; } }
      if (c.path.length && (!near || c.work || c.out)) {
        const q = c.path[0], dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy), v = c.work ? 175 : 105, s = Math.min(d, v * dt); if (d < 3) c.path.shift(); else { o.x += dx / d * s; o.y += dy / d * s; mv = true; const h = Math.abs(dx) > Math.abs(dy); o.f = h ? 8 : dy > 0 ? 0 : 4; o.fl = h && dx > 0; c.w += dt * 8; } if (!c.path.length) c.wait = c.work ? .35 : rnd(5, 9);
        if (!c.path.length && !c.work && !c.out && c.k >= 0 && Math.random() < .8) say(W, o, CALLS[o.v].look[c.k].replace('{c}', cropN()));
      } else if (c.out) { if (!c.path.length) bye = o; }
      else if (c.work) { if ((c.wait -= dt) <= 0) job(W, o); }
      else if (!near && (c.wait -= dt) <= 0) { const s = spot(W, c.k); if (s) { c.k = s.k; go(W, o, s.x, s.y); } c.wait = 2; }
      if (mv) o.spr.setFrame(o.f + Math.floor(c.w) % 4).setFlipX(!!o.fl); o.spr.setPosition(o.x, o.y).setDepth(o.y); o.sh.setPosition(o.x, o.y - 3); o.mk.x = o.x;
    }
    if (bye) { W.npcs.splice(W.npcs.indexOf(bye), 1); W.tweens.add({ targets: [bye.spr, bye.sh, bye.mk], alpha: 0, duration: 350, onComplete: () => [bye.spr, bye.sh, bye.mk].forEach(q => q.destroy()) }); }
  }
  /* 幫忙澆水：真的走過去一格一格澆 */
  function job(W, o) {
    const c = o.call, w = c.work; if (w.id) { const [x, y] = w.id.split(',').map(Number); if (PET_DO[2][2](w.id)) { PET_DO[2][3](w.id); W.cell(w.id); for (let i = 0; i < 4; i++) W.part('fx_puff', (x + rnd(.2, .8)) * T, (y + .3) * T, rnd(-20, 20), 40, .35, .16, 0x8fd0ff); w.n--; w.did++; } w.id = null; }
    const l = dry().filter(id => !W.npcs.some(q => q !== o && q.call && q.call.work && q.call.work.id === id)); if (!w.n || !l.length) { c.work = null; c.wait = 3; c.k = 0; say(W, o, w.did ? `澆好 ${w.did} 格了！` : '都澆好了呢。'); save(); UI.quest(); return; }
    const d = id => { const [x, y] = id.split(',').map(Number); return Math.hypot((x + .5) * T - o.x, (y + .5) * T - o.y); }; w.id = l.sort((a, b) => d(a) - d(b))[0]; const [x, y] = w.id.split(',').map(Number); go(W, o, (x + .5) * T, (y + .85) * T); if (!c.path.length) c.wait = .3;
  }
  const houseOf = () => ({ w0: '溫暖的小木屋', wa: '貴族的客廳', wb: '城堡裡的房間', wc: '雪山上的小屋', wd: '古老的遺跡' })[skinOn('wa')], face = (v, t, c) => UI.say(nm(v), 'face_' + v, t, c, '來作客');
  const mateOf = g => live().map(q => q.v).filter(q => q !== g.v).map(q => DUOS.find(d => d.includes(q) && d.includes(g.v))).find(Boolean);
  function done(g, k, n) { g.did.push(k); love(g.v, n); SFX.love(); save(); }
  /* 對話選單最上面 */
  function talk(v, c, menu) {
    if (!WORLD || WORLD.mapId !== 'farm') return; const g = find(v), X = CALLS[v]; if (!g || TODAY.is(v)) return; if (g.hi) return c.unshift({ t: `招待${nm(v)}`, wide: 1, main: 1, fn: () => host(v, menu) });
    c.unshift({ t: '歡迎來玩！', wide: 1, main: 1, fn: () => { g.hi = 1; g.said = 1; love(v, 20); S.cvs = S.cvs || []; if (!S.cvs.includes(v)) S.cvs.push(v); S.cvn = S.cvn || {}; const i = S.cvn[v] = (S.cvn[v] == null ? -1 : S.cvn[v]) + 1; count('host'); SFX.love(); save(); UI.quest(); host(v, menu, X.hi[i % X.hi.length]); } });
  }
  function host(v, menu, t) {
    const g = find(v), X = CALLS[v]; if (!g) return menu('時間差不多了，我該回去了。'); const c = [], has1 = k => g.did.includes(k), D = mateOf(g), back = q => host(v, menu, q), food = Object.keys(S.inv).some(k => isDish(k) && has(k));
    if (D && !g.duo) c.push({ t: '你們是一起來的？', wide: 1, main: 1, fn: () => { g.duo = 1; const o = find(D[0] === v ? D[1] : D[0]); if (o) o.duo = 1; const step = i => i < D[2].length ? face(D[2][i][0], D[2][i][1], [{ t: i < D[2].length - 1 ? '……' : '真好', main: 1, fn: () => step(i + 1) }]) : (done(g, 'duo', 8), love(D[0] === v ? D[1] : D[0], 8), back('今天來對了。')); step(0); } });
    if (!has1('eat')) c.push({ t: food ? '請吃東西' : '請吃東西（沒有帶料理）', off: !food, main: food, fn: () => feast(v, back) });
    if (!has1('field') && crops().length) c.push({ t: '帶去看田', fn: () => { done(g, 'field', 10); back(X.tour[0].replaceAll('{c}', cropN())); } }); if (!has1('barn') && S.pets.length) c.push({ t: '帶去看魔物', fn: () => { done(g, 'barn', 10); back(X.tour[1].replace('{p}', pickOne(S.pets).n)); } }); if (!has1('home')) c.push({ t: '帶去家裡坐坐', fn: () => { done(g, 'home', 10); back(X.tour[2].replace('{h}', houseOf())); } });
    if (!has1('help') && hearts(v) >= 4 && dry().length) c.push({ t: '可以幫我澆水嗎？', wide: 1, fn: () => { const o = WORLD.npcs.find(q => q.v === v && q.call); if (!o) return back('……咦？'); g.did.push('help'); save(); face(v, X.help, [{ t: '拜託你了！', main: 1, fn: () => { UI.close(); o.call.path = []; o.call.work = { n: 2 + hearts(v), did: 0, id: null }; o.call.wait = .2; } }]); } });
    c.push({ t: '說說別的', fn: () => menu('嗯？怎麼了？') }, { t: '慢慢逛', fn: () => UI.close() }); face(v, t || (g.did.length ? '今天來玩，真好。' : `我待到 ${hm(g.b)}。`), c);
  }
  function feast(v, back) {
    const V = VIL[v], sc = k => V.best.includes(k) ? 2 : V.like.includes(k) ? 1 : 0, L = Object.keys(S.inv).filter(k => isDish(k) && has(k)).sort((a, b) => sc(b) - sc(a) || ITEMS[a].price - ITEMS[b].price).slice(0, 5);
    face(v, `（要請${nm(v)}吃什麼呢？）`, [...L.map(k => ({ t: `${ITEMS[k].name}（有 ${has(k)}）${sc(k) && ((S.cvs || []).includes(v) && hearts(v) >= 5) ? '♥' : ''}`, wide: 1, fn: () => { const g = find(v); if (!g) return UI.close(); take(k); SFX.eat(); done(g, 'eat', sc(k) ? 30 : 16); back(CALLS[v].eat[sc(k) ? 0 : 1]); } })), { t: '再想想', fn: () => back() }]);
  }
  /* 換日：昨天招待過的人送來謝禮，再看今天誰會來 */
  function night(R) {
    const C = S.call; if (C && C.d < S.day) C.l.forEach(g => { if (!g.did.length) return; const [k, n] = CALLS[g.v].gift, m = n + (g.did.length > 2 ? 1 : 0); give(k, m); R.notes.push(`${nm(g.v)}說昨天玩得很開心，送來${itemName(k)} ×${m}`); });
    plan().forEach(g => { if (!g.nw) R.notes.push(`${nm(g.v)}說，今天 ${hm(g.a)} 會來農場玩`); });
  }
  function todo(add) { if (!S.call || S.call.d !== S.day) return; S.call.l.forEach(g => { if (S.min < g.b && !(g.nw && !g.hi) && g.v !== S.mate) add('face_' + g.v, S.min < g.a ? `${nm(g.v)} ${hm(g.a)} 會來農場作客` : g.hi ? `${nm(g.v)}在農場玩，待到 ${hm(g.b)}` : `${nm(g.v)}來農場作客了，去打個招呼`); }); }
  return { plan, live, at, is, spawn, tick, up, talk, night, todo, find };
})();
ACH.town[1].push(['門鈴響了', '在農場招呼 1 次來作客的鎮民', () => S.stat.host, 1, { coin: 200 }], ['好客的農場', '在農場招呼 20 次來作客的鎮民', () => S.stat.host, 20, { coin: 2000, it_bless: 1 }], ['大家都來過', '8 位鎮民都來農場作客過', () => (S.cvs || []).length, 8, { it_bless: 2, it_homemap: 3 }]);
