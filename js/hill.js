/* 月見丘：風鈴鎮南邊的小山丘，月亮風鈴掛在丘頂。
   傍晚小夜會上來守著；晚上湖面有月光、螢火蟲。每天可以對風鈴許一個願（S.wish 哪一天許的、S.wk 許了什麼） */
"use strict";
const MOON = { x: 12.4, y: 14.5, k: 1.24 };                       // 木架的位置；k：和原本的圖比放大多少（要跟 art-list.js 的寬度一致）
const moonAt = up => [['bell', 'o_moonchime', MOON.x + .711 * MOON.k, MOON.y, { hang: 187 * MOON.k - (up ? 62 : 0) }]];
/* 小夜現在在哪張地圖：修好風鈴以後，傍晚就上山丘守著 */
const wolfMap = () => !S.sc.m6 || nightUp() ? '' : S.sc.m7 && S.min >= OPEN_AT ? 'hill' : 'town';
painted('hill', {
  name: '月見丘', bg: '#a9c9bd', start: { x: 12.8, y: 37.4 }, mini: 1, way: '從風鈴鎮廣場往南走', props: [['o_moonpost', MOON.x, MOON.y]], solid: [[MOON.x - .8, MOON.y - .7, 1.6, .7]],
  prep: live({
    deco: () => S.sc.m7 || doing('m7') ? moonAt(doing('m7')) : [],
    glow: () => [[8.3, 20, 0xffd890], [12.9, 20.4, 0xffd890], [8.5, 36.4, 0xffd890], [16.8, 36.5, 0xffd890], ...(S.sc.m7 ? [[MOON.x + .9, 12.1, 0x8f7038], [MOON.x + .95, 11.9, 0x4f86c0]] : [])],
  }),
  acts: [
    { x: MOON.x + .5, y: MOON.y + .3, r: 1.7, hit: [MOON.x - 1, 10, 2.8, 4.9], name: '月亮風鈴', ty: MOON.y + .55, fn: () => STORY.bell() },
    { x: 18, y: 14.2, r: 1.4, hit: [18.2, 11.9, 2, 2.8], name: '長椅', ty: 15.1, fn: () => HILL.bench() }, { x: 8, y: 14.2, r: 1.4, hit: [5.7, 11.9, 2, 2.8], fn: () => HILL.bench() },
  ],
  exits: [{ x: 9, y: 38.3, w: 8, h: 2, to: 'town' }], from: { town: { x: 12.8, y: 37.4, f: 1 } }, mobs: [], nodes: [],
});
MAPS.hill.dungeon = 0;
{ /* 春夏用原圖的顏色；秋冬把季節色淡淡疊上去，保留水彩的感覺 */
  const P = MAPS.hill.paint, W = 26 * GP, H = 39 * GP;
  MAPS.hill.paint = (c, s) => { c.drawImage(PAINTED.hill.img, 0, 0, W, H); if (s < 2) return; const t = canvas(W, H); P(t.getContext('2d'), s); c.globalAlpha = s === 2 ? .3 : .72; c.drawImage(t, 0, 0); c.globalAlpha = 1; t.width = 1; c.globalCompositeOperation = 'soft-light'; c.fillStyle = s === 2 ? 'rgba(255,150,70,.42)' : 'rgba(225,238,255,.4)'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; };
}

/* 第一次走上來 */
SIDE.push({ id: 'h0', t: '月見丘', on: 'hill', at: 'hill', now: 1, if: () => S.sc.m1, eye: [13, 24], hero: [12.9, 17.6], cast: {}, get min() { return S.min; }, get wx() { return S.wx; }, s: [
  '*: 過了石橋，風的味道就變了。有花，還有一點點水的味道。', ['eye', [8.6, 8.6]], '*: 一棵好大的紫藤。花開得像一場不會停的雨。', ['eye', [18.6, 9]], '*: 湖面很平，把整片天空都裝了進去。', ['eye', [13, 13.4]],
  () => S.sc.m7 ? '*: 丘頂上，月亮風鈴輕輕晃著。木頭小狼坐在柱子上，看著它。' : '*: 丘頂上有一根木架。木頭小狼坐在柱子上，看著空空的鉤子。', ['eye'], 'me: 這裡……好美。', () => ['card', '風鈴鎮的南邊', '月見丘', S.sc.m7 ? '每天傍晚，鈴聲從這裡傳到鎮上，也傳進森林。' : '十年前，月亮風鈴就掛在這裡。']] });

const HILL = (() => {
  const WISH = [
    ['grow', '希望田裡的作物快點長大', '夜裡，月光悄悄照進田裡。明天早上，會有幾格作物多長一天。'], ['luck', '希望明天有好事發生', '水晶閃了一下，像是在說「知道了」。明天早上，會有小禮物。'], ['rest', '希望大家今晚都睡得好', '風輕輕吹過來，肩膀一下子鬆開了。HP 和 RP 恢復三成。'],
  ];
  const say = (t, c) => UI.say('月亮風鈴', 'o_moonchime', t, c, '月見丘');
  function bell() {
    if (S.wish === S.day) return UI.toast('月亮輕輕晃了一下，水晶叮的一聲響了。今天的願望，它已經收到了');
    say('月亮輕輕晃了一下，水晶叮的一聲響了。要對它許一個願嗎？（每天一次）', [...WISH.map(([k, t, r], i) => ({ t, wide: 1, main: !i, fn: () => { S.wish = S.day; if (k === 'rest') { S.hp = Math.min(S.mhp, S.hp + Math.round(S.mhp * .3)); S.rp = Math.min(S.mrp, S.rp + Math.round(S.mrp * .3)); UI.hud(); } else S.wk = k; UI.close(); SFX.ting(); UI.toast(r, 1); save(); } })), { t: '聽聽聲音就好', wide: 1, fn: () => UI.close() }]);
  }
  /* 換日時，讓昨天的願望實現（core.js 的 nextDay 會呼叫） */
  function night(R) {
    const k = S.wk; if (!k) return; S.wk = null;
    if (k === 'luck') { const g = pickOne(['it_honey', 'it_fpink', 'it_fdaisy', 'it_wool', 'it_milk', 'it_herb', 'it_ore']); give(g, 2); return R.notes.push(`昨天的願望實現了：門口放著${itemName(g)} ×2`); }
    const l = Object.values(S.plots).filter(p => p.c && !p.x && p.g < CROPS[p.c].days); let n = 0; for (; n < 5 && l.length; n++) { const p = l.splice(rint(0, l.length - 1), 1)[0]; p.g++; if (p.g >= CROPS[p.c].days) R.ripe[p.c] = (R.ripe[p.c] || 0) + 1; }
    R.notes.push(n ? `昨天的願望實現了：月光讓 ${n} 格作物多長了一天` : '昨天的願望，月亮聽見了。可是田裡沒有正在長的作物');
  }
  function bench() {
    const at = (m, t) => () => { UI.close(); S.min = m; S.rp = Math.min(S.mrp, S.rp + Math.round(S.mrp * .15)); UI.hud(); UI.tick(); save(); UI.toast(t, 1); }, c = [{ t: '坐一會兒', main: 1, fn: at(Math.min(S.min + 30, DAY_END - 20), '看了一會兒湖，RP 恢復了一點') }];
    if (S.min < 1040) c.push({ t: '坐到傍晚', fn: at(1040, '天空慢慢變成粉橘色。傍晚了') }); else if (S.min < 1200) c.push({ t: '坐到晚上', fn: at(1200, '天黑了。湖上有月光，草叢裡有小小的光') });
    UI.say(called('{n}'), 'face_hero', '長椅曬得暖暖的。從這裡，可以看到整片湖。', [...c, { t: '再走走', fn: () => UI.close() }]);
  }
  /* 湖面的月光、螢火蟲、紫藤花瓣：數量固定，只動位置，不會拖慢 */
  function dress(W) {
    W.hillFx = null; if (W.mapId !== 'hill') return; const tx = W.textures, dot = (k, w, h, f) => { if (!tx.exists(k)) { const c = canvas(w, h); f(c.getContext('2d')); tx.addCanvas(k, c); } };
    dot('hill_moon', 220, 150, x => { for (let i = 0; i < 13; i++) { const y = 8 + i * 11, w = (i < 5 ? 30 + i * 8 : 62 - (i - 5) * 3) * (i % 2 ? .72 : 1); x.fillStyle = `rgba(255,244,206,${(.75 - i * .045).toFixed(2)})`; x.beginPath(); x.ellipse(110 + (i % 3 - 1) * 5, y, w, i < 5 ? 5 : 3, 0, 0, 7); x.fill(); } });
    dot('hill_petal', 14, 10, x => { x.fillStyle = '#d3b2ea'; x.beginPath(); x.ellipse(7, 5, 6, 3.4, .4, 0, 7); x.fill(); });
    W.add.image(0, W.M.h * T, 'g_hill' + W.sea).setOrigin(0).setDisplaySize(W.M.w * T, W.M.h * T).setFlipY(true).setDepth(-1001);   // 地圖最下面再接一段，不會露出底色
    const F = W.hillFx = { moon: W.add.image(18.4 * T, 8.6 * T, 'hill_moon').setDepth(90001).setAlpha(0), fly: [], pet: [] };
    if (W.sea !== 3) for (let i = 0; i < 9; i++) F.fly.push({ o: W.add.image(0, 0, 'fx_glow').setScale(.28).setTint(0xe6ff9a).setBlendMode('ADD').setDepth(90001).setAlpha(0), x: [4, 8, 21, 6, 19, 16, 10, 22, 7][i], y: [19, 21, 19, 28, 28, 20, 31, 33, 34][i], s: i * 1.7 });
    if (W.sea !== 3) for (let i = 0; i < 7; i++) F.pet.push({ o: W.add.image(0, 0, 'hill_petal').setDepth(89000), s: i / 7, x: 5 + i * 1.5 });
  }
  function tick(W, t, k, wx) {
    const F = W.hillFx; if (!F) return; F.moon.setAlpha(wx === 'sun' ? k * (.62 + Math.sin(t * 1.3) * .1) : 0).setScale(1 + Math.sin(t * .9) * .03, 1);
    F.fly.forEach(q => { const a = wx === 'sun' ? k * Math.max(0, Math.sin(t * 1.1 + q.s)) : 0; q.o.setAlpha(a); if (a) q.o.setPosition((q.x + Math.sin(t * .4 + q.s) * 1.3) * T, (q.y + Math.cos(t * .53 + q.s * 2) * .8) * T); });
    F.pet.forEach(q => { const p = (t * .055 + q.s) % 1; q.o.setPosition((q.x + p * 4.5 + Math.sin(t * .9 + q.s * 9) * .35) * T, (6.5 + p * 9.5) * T).setAngle(t * 40 + q.s * 360).setAlpha(Math.min(1, p * 6, (1 - p) * 5) * .9); });
  }
  return { bell, night, bench, dress, tick };
})();
