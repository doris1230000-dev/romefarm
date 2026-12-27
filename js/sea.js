/* 海邊的魔物：泡泡海獺、信差海鷗、珊瑚小海龜，還有漂流瓶。
   潮音港和燈塔島的很溫和，不會主動攻擊；潮洞裡的會。漣漪湖畔偶爾有一隻從海邊游上來的海獺 */
"use strict";
def('fx_bub', 96, 96, .5, c => { c.globalAlpha = .55; sh(c, el(48, 48, 36), '#bfeaff', { lw: 0 }); c.globalAlpha = 1; c.lineWidth = 6; c.strokeStyle = '#4f9fd0'; c.beginPath(); c.arc(48, 48, 36, 0, 7); c.stroke(); sh(c, el(35, 34, 10, 7, -.6), '#ffffff', { lw: 0 }); });
const SEASIDE = ['port', 'isle', 'tide'], seaArea = () => SEASIDE.filter(m => S.sc[{ port: 'p16b', isle: 'p19b', tide: 'p20b' }[m]]), huntable = m => !!(MAPS[m].dungeon || (MAPS[m].hunt && seaArea().includes(m)));
{
  const on = k => () => !!S.sc[k], put = (m, k, l, v) => { MAPS[m].mobs = [...MAPS[m].mobs, ...l.map(([q, x, y]) => [q, x, y, on(k), v])]; MAPS[m].hunt = 1; };
  put('port', 'p16b', [['otter', 7.4, 18.2], ['gull', 17.6, 16.6], ['otter', 18.2, 20.2], ['gull', 9.4, 20.8], ['gull', 12.2, 16.8]]);
  put('isle', 'p19b', [['turtle', 8.4, 30.4], ['turtle', 20, 30.6], ['otter', 16.6, 27], ['gull', 9.8, 21.6], ['gull', 18, 20.6], ['turtle', 12.6, 24.6], ['otter', 6.8, 18.2]]);
  put('tide', 'p20b', [['turtle', 7, 9], ['otter', 18.6, 11.4], ['otter', 10.4, 7.4], ['turtle', 14.6, 12.4], ['otter', 9.4, 18], ['turtle', 14.4, 21.6], ['otter', 17, 25.8], ['turtle', 10.6, 28.4]], { hp: 1.8, dmg: 1.3, coin: 1.8, exp: 1.6, pre: '洞裡的', set: { calm: 0 } });
  MAPS.lake.mobs.push(['otter', 21.4, 15.8]);
}

/* ---------- 漂流瓶：打開會有一封信，裡面夾著東西 ---------- */
const BOTTLE = [
  ['給撿到的人', '你好。我在一艘很大的船上。這裡看出去，每一邊都是海。你那邊，看得到樹嗎？', '船上的人'],
  ['今天的日記', '釣到一隻靴子。昨天也是。我現在有一雙了。', '不太會釣魚的人'],
  ['給十年後的我', '你有沒有學會吹口哨？如果沒有，也沒關係。我只是問問。', '九歲的我'],
  ['拜託', '如果你撿到一頂紅色的帽子，請幫我跟它說，我買了新的。可是我還是想它。', '頭有點冷的人'],
  ['一個祕密', '島上的餅乾，是我吃掉的。全部。我一直說是海鷗。', '不是海鷗'],
  ['食譜（一半）', '海帶洗三次，鹽放一點點，然後最重要的是……紙不夠寫了。', '廚師'],
  ['給媽媽', '我很好。真的很好。我寫了三次「很好」，妳不要數。', '下個月就回去的人'],
  ['天氣', '今天的雲，長得像一條魚。下午的時候，長得像吃飽的魚。', '看雲的人'],
  ['問題', '海的另一邊，有人在丟瓶子嗎？我丟了十二個，還沒有人回信。', '第十二個瓶子'],
  ['生日快樂', '不知道你是誰，可是每天都有人生日。說不定就是今天。生日快樂！', '先說先贏的人'],
];
const openBottle = () => {
  if (!has('it_bottle')) return; take('it_bottle'); const n = S.btl = (S.btl == null ? rint(0, 9) : S.btl + 1) % BOTTLE.length, [t, x, by] = BOTTLE[n]; let g;
  if (!has('it_tmap') && Math.random() < .4) { TMAP.make(); g = { it_tmap: 1 }; } else g = pickOne([{ it_pearl: 1 }, { coin: 260 }, { it_seastar: 2, coin: 80 }, { it_coral: 2, coin: 60 }, { it_bless: 1 }]);
  for (const k in g) give(k, g[k]); count('bottle'); SFX.page(); save(); UI._x.show(`<div class="letter"><h3>${t}</h3><p>${x}</p><i>${by}</i><p class="mut">瓶子裡還有${giftText(g)}。</p>${UI._x.btn('收好', 'close', 'g')}</div>`, { cls: 'dlg' });
};
ACH.adv[1].push(['海的回信', '打開 10 個漂流瓶', () => S.stat.bottle, 10, { coin: 2000, it_pearl: 2 }]);
