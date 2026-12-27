/* 遊戲數值都在這裡，想調難度改這個檔就好 */
"use strict";
const T = 64;                       // 一格的世界單位
const SAVE_KEY = 'chef_farm_save';
const MIN_PER_SEC = 2.2;            // 現實 1 秒 = 遊戲 2.2 分鐘（一天約 8 分鐘，開面板時暫停）
const OPEN_AT = 17 * 60, DAY_START = 6 * 60, DAY_END = 24 * 60;
const SEASON = ['春', '夏', '秋', '冬'];
const seaOf = d => Math.floor(((d || (typeof S !== 'undefined' && S ? S.day : 31)) - 1) / 30) % 4;      // 0–3：春夏秋冬
const WX = { sun: '晴天', get rain() { return seaOf() === 3 ? '下雪' : '雨天'; }, get storm() { return seaOf() === 3 ? '暴風雪' : '颱風'; } };

/* se：當季（0–3 春夏秋冬）。當季收成多 1 個；其他季節也能種 */
/* regrow：收成後隔幾天再長；cuts：同一株總共可以收幾次，收完就枯掉，要重新播種 */
const CROPS = {
  potato: { name: '地瓜', days: 2, yield: 2, seed: 10, se: [2, 3] },
  wheat: { name: '小麥', days: 2, yield: 3, seed: 8, se: [0, 3] },
  tomato: { name: '蕃茄', days: 3, yield: 2, seed: 25, regrow: 1, cuts: 5, se: [1] },
  cucumber: { name: '小黃瓜', days: 3, yield: 3, seed: 20, regrow: 1, cuts: 5, se: [0, 1] },
  berry: { name: '藍莓', days: 4, yield: 2, seed: 45, regrow: 2, cuts: 4, se: [1, 2] },
  strawberry: { name: '草莓', days: 3, yield: 2, seed: 35, regrow: 2, cuts: 4, se: [0] },
  corn: { name: '玉米', days: 4, yield: 2, seed: 30, regrow: 2, cuts: 3, se: [1], tall: 112 },
  pumpkin: { name: '南瓜', days: 5, yield: 1, seed: 50, se: [2] },
  radish: { name: '白蘿蔔', days: 2, yield: 1, seed: 15, se: [3] },
  /* 花：種子在莉芙的花店買 */
  fdaisy: { name: '小雛菊', days: 2, yield: 2, seed: 8, se: [0, 1, 2, 3], fl: 1, tall: 56 },
  fpink: { name: '櫻草花', days: 3, yield: 2, seed: 18, se: [0], fl: 1 },
  firis: { name: '鳶尾花', days: 3, yield: 2, seed: 25, se: [0, 1], fl: 1, tall: 88 },
  flav: { name: '薰衣草', days: 4, yield: 2, seed: 28, regrow: 2, cuts: 4, se: [1], fl: 1, tall: 86 },
  fsun: { name: '向日葵', days: 4, yield: 2, seed: 30, se: [1, 2], fl: 1, tall: 108 },
  fgold: { name: '金盞花', days: 3, yield: 2, seed: 18, se: [2], fl: 1 },
  fblue: { name: '藍星花', days: 3, yield: 2, seed: 22, se: [3], fl: 1 },
  frose: { name: '玫瑰', days: 6, yield: 1, seed: 80, regrow: 2, cuts: 4, se: [0, 1, 2, 3], fl: 1, tall: 78 },
};
/* 果樹：樹苗佔 2×2 格，不用澆水，長大後一直結果。當季每天結 2 個，其他季節每 3 天結 1 個 */
const TREE_DAYS = 6, TREE_MAX = 6;
const TREES = { cherry: { name: '櫻桃', se: 0, price: 380, art: 2 }, peach: { name: '桃子', se: 1, price: 420, art: 1 }, apple: { name: '蘋果', se: 2, price: 350, art: 0 }, orange: { name: '橘子', se: 3, price: 400, art: 1 } };
/* 野外每一季長出來的東西：[草叢裡的, 樹上的, 比較少見的] */
const WILD = [['strawberry', 'cherry', 'radish'], ['berry', 'peach', 'corn'], ['potato', 'apple', 'pumpkin'], ['radish', 'orange', 'wheat']];
/* 野外採集點每天長出來的比例（1 是全部）：季節野菜、草藥、蘑菇、莓叢、野生果樹、樹樁、礦石 */
const GROW = { wild: .4, herb: .4, mush: .4, bush: .5, ftree: .5, stump: .65, rock: .65 };
const inSea = k => CROPS[k].se.includes(seaOf());
/* cat：出荷箱分類；hp/rp：吃了恢復多少 */
const ITEMS = {
  /* 花店的花。flower：哪幾季有賣；圖片取自野外圖集（art.js 的 FLOWER_PIC） */
  it_fdaisy: { name: '小雛菊', cat: '作物', price: 25, sell: 10, flower: [0, 1, 2, 3], from: '小小的白花，看著心情就變好' }, it_frose: { name: '玫瑰', cat: '作物', price: 120, sell: 48, flower: [0, 1, 2, 3], from: '送給喜歡的人' }, it_fpink: { name: '櫻草花', cat: '作物', price: 45, sell: 18, flower: [0], from: '春天第一個開的花' }, it_firis: { name: '鳶尾花', cat: '作物', price: 65, sell: 26, flower: [0, 1], from: '莉芙的外婆最喜歡的花' },
  it_flav: { name: '薰衣草', cat: '作物', price: 60, sell: 24, flower: [1], from: '放在枕頭邊，會睡得很好' }, it_fsun: { name: '向日葵', cat: '作物', price: 70, sell: 28, flower: [1, 2], from: '跟著太陽轉的花' }, it_fgold: { name: '金盞花', cat: '作物', price: 45, sell: 18, flower: [2], from: '顏色像剛出爐的麵包' }, it_fblue: { name: '藍星花', cat: '作物', price: 55, sell: 22, flower: [3], from: '在冷冷的天氣裡開得最好' },
  it_potato: { name: '地瓜', cat: '作物', sell: 20, hp: 8, rp: 6 }, it_wheat: { name: '小麥', cat: '作物', sell: 10 }, it_tomato: { name: '蕃茄', cat: '作物', sell: 18, hp: 10, rp: 8 }, it_cucumber: { name: '小黃瓜', cat: '作物', sell: 13, hp: 9, rp: 9 }, it_berry: { name: '藍莓', cat: '作物', sell: 25, hp: 8, rp: 12 },
  it_strawberry: { name: '草莓', cat: '作物', sell: 22, hp: 8, rp: 12 }, it_corn: { name: '玉米', cat: '作物', sell: 26, hp: 14, rp: 8 }, it_pumpkin: { name: '南瓜', cat: '作物', sell: 95, hp: 18, rp: 12 }, it_radish: { name: '白蘿蔔', cat: '作物', sell: 28, hp: 12, rp: 6 },
  it_cherry: { name: '櫻桃', cat: '作物', sell: 24, hp: 8, rp: 14 }, it_peach: { name: '桃子', cat: '作物', sell: 28, hp: 16, rp: 14 }, it_apple: { name: '蘋果', cat: '作物', sell: 24, hp: 14, rp: 12 }, it_orange: { name: '橘子', cat: '作物', sell: 26, hp: 10, rp: 18 },
  it_milk: { name: '牛奶', cat: '素材', sell: 28, hp: 25, rp: 15, from: '蜜露乳牛' }, it_honeymilk: { name: '高品質鮮奶', cat: '素材', sell: 95, hp: 70, rp: 45, from: '蜜露乳牛，好感 4 以上' }, it_wool: { name: '羊毛', cat: '素材', sell: 40, from: '雲絮綿羊' }, it_fluff: { name: '蓬鬆絨毛', cat: '素材', sell: 110, from: '雲絮綿羊，好感 4 以上' },
  it_goldegg: { name: '黃金蛋', cat: '素材', sell: 130, hp: 80, rp: 60, from: '晨曦咕咕雞，好感 4 以上' }, it_duckegg: { name: '鴨蛋', cat: '素材', sell: 18, hp: 12, from: '漣漪小鴨' }, it_feather: { name: '防水羽毛', cat: '素材', sell: 60, from: '漣漪小鴨，好感 4 以上' }, it_honey: { name: '蜂蜜', cat: '素材', sell: 38, hp: 20, rp: 35, from: '琥珀蜂球' }, it_amber: { name: '琥珀蜂蜜', cat: '素材', sell: 125, hp: 50, rp: 90, from: '琥珀蜂球，好感 4 以上' }, it_wax: { name: '蜂蠟', cat: '素材', sell: 28, from: '琥珀蜂球，好感 4 以上' }, it_purewax: { name: '純淨蜂蠟', cat: '素材', sell: 95, from: '琥珀蜂球，好感 4 以上' },
  it_spore: { name: '發光孢子', cat: '素材', sell: 26, from: '燈籠菇精，或燈籠菇洞的發光菇' }, it_cap: { name: '夜光菇傘', cat: '素材', sell: 90, from: '燈籠菇精，好感 4 以上' }, it_starfur: { name: '星屑狐毛', cat: '素材', sell: 85, from: '星屑小狐' }, it_rune: { name: '幸運符文石', cat: '素材', sell: 220, from: '星屑小狐，好感 4 以上' },
  it_dew: { name: '純淨露珠', cat: '素材', sell: 22, rp: 25, from: '晶露史萊姆' }, it_icecore: { name: '霜王冰核', cat: '素材', sell: 500, from: '冰冠洞窟的霜冠雪怪' }, it_lavacore: { name: '熔岩之心', cat: '素材', sell: 600, from: '熔核爐心的熔核岩巨像' }, it_crystal: { name: '水之結晶', cat: '素材', sell: 140, from: '晶露史萊姆，很少見' }, it_fang: { name: '銳利獸牙', cat: '素材', sell: 26, from: '霜牙銀狼' }, it_claw: { name: '霜牙結晶', cat: '素材', sell: 160, from: '霜牙銀狼，很少見' }, it_bristle: { name: '硬質鬃毛', cat: '素材', sell: 20, from: '岩鬃野豬' }, it_truffle: { name: '松露', cat: '素材', sell: 150, hp: 20, rp: 20, from: '岩鬃野豬，會自己挖' }, it_root: { name: '地下塊根', cat: '素材', sell: 32, hp: 18, rp: 10, from: '岩鬃野豬，會自己挖' }, it_wolfclaw: { name: '狼王之爪', cat: '素材', sell: 220, from: '雪狼、暗影狼王' }, it_doll: { name: '羊毛布偶', cat: '道具', sell: 160, from: '朵莉做的' },
  it_egg: { name: '雞蛋', cat: '素材', sell: 8, from: '收服的雞，雜貨攤也有賣' }, it_mushroom: { name: '蘑菇', cat: '素材', sell: 12, from: '森林採集' }, it_herb: { name: '草藥', cat: '素材', sell: 10, hp: 15, from: '森林採集' },
  it_wood: { name: '木材', cat: '素材', sell: 6, from: '森林樹樁' }, it_ore: { name: '鐵礦石', cat: '素材', sell: 12, from: '森林礦石' }, it_bless: { name: '祝福礦石', cat: '素材', sell: 150, from: '頭目或委託' },
  it_gel: { name: '史萊姆黏液', cat: '素材', sell: 10, from: '晶露史萊姆' }, it_tusk: { name: '野豬大牙', cat: '素材', sell: 18, from: '岩鬃野豬' }, it_tail: { name: '銀狼毛皮', cat: '素材', sell: 24, from: '霜牙銀狼' },
  it_red: { name: '紅色藥水', cat: '道具', sell: 20, hp: 60 }, it_blue: { name: '藍色藥水', cat: '道具', sell: 20, rp: 50 }, it_pow: { name: '力量藥水', cat: '道具', sell: 45, hp: 30, buff: 'atk', bt: 180 }, it_grd: { name: '守護藥水', cat: '道具', sell: 45, hp: 30, buff: 'def', bt: 180 }, it_win: { name: '疾風藥水', cat: '道具', sell: 40, hp: 30, buff: 'spd', bt: 180 }, it_elx: { name: '萬能藥水', cat: '道具', sell: 80, hp: 150, rp: 100 },
  it_moss: { name: '霜苔草', cat: '素材', sell: 20, hp: 12, from: '鈴霧苔鹿' }, it_fur: { name: '細毛皮', cat: '素材', sell: 28, from: '鈴霧苔鹿' }, it_spring: { name: '清泉水', cat: '素材', sell: 16, rp: 25, from: '鈴霧苔鹿' }, it_bellbit: { name: '銅鈴碎片', cat: '素材', sell: 120, from: '鈴霧苔鹿，很少見' }, it_talis: { name: '鈴路護符胚', cat: '素材', sell: 180, from: '鈴霧苔鹿，很少見' },
  it_rust: { name: '生鏽鐵片', cat: '素材', sell: 14, from: '鏽鐵甲蟲，鐵匠鋪可以拆成鐵礦石' }, it_rivet: { name: '舊鉚釘', cat: '素材', sell: 12, from: '鏽鐵甲蟲，鐵匠鋪可以拆成鐵礦石' }, it_shell: { name: '硬甲殼', cat: '素材', sell: 38, from: '鏽鐵甲蟲' }, it_gear: { name: '齒輪零件', cat: '素材', sell: 130, from: '鏽鐵甲蟲，很少見' }, it_slag: { name: '耐熱礦渣', cat: '素材', sell: 140, from: '鏽鐵甲蟲，很少見' },
  it_snowfur: { name: '雪白毛皮', cat: '素材', sell: 34, from: '冰晶雪鼬' }, it_icedust: { name: '冰晶粉', cat: '素材', sell: 24, from: '冰晶雪鼬' }, it_wildberry: { name: '野果', cat: '素材', sell: 18, hp: 10, rp: 12, from: '冰晶雪鼬' }, it_plume: { name: '寒霜尾羽', cat: '素材', sell: 160, from: '冰晶雪鼬，很少見' }, it_iceberry: { name: '發光冰果', cat: '素材', sell: 150, hp: 60, rp: 90, from: '冰晶雪鼬，很少見' },
  it_scallop: { name: '粉扇貝', cat: '素材', sell: 26, from: '泡泡海獺' }, it_pearl: { name: '珍珠', cat: '素材', sell: 190, from: '泡泡海獺和珊瑚小海龜，很少見' }, it_kelp: { name: '海帶', cat: '素材', sell: 18, from: '泡泡海獺' }, it_salt: { name: '海鹽', cat: '素材', sell: 22, from: '信差海鷗' },
  it_gullf: { name: '海鷗羽毛', cat: '素材', sell: 30, from: '信差海鷗' }, it_bottle: { name: '漂流瓶', cat: '道具', sell: 60, open: 'bottle', from: '信差海鷗，好感 4 以上也會帶回來' }, it_coral: { name: '珊瑚枝', cat: '素材', sell: 45, from: '珊瑚小海龜' }, it_seastar: { name: '小海星', cat: '素材', sell: 38, from: '珊瑚小海龜' },
  it_tmap: { name: '藏寶圖', cat: '道具', sell: 0, open: 'tmap', from: '打倒魔物或開寶箱，偶爾會撿到' },
  it_homemap: { name: '回家地圖', cat: '道具', sell: 25, home: 1, from: '在外面用，馬上回到農場的家門口，用一次少一張' },
  it_snack: { name: '寵物零食', cat: '道具', sell: 12, from: '捕捉魔物用' },
  it_hay: { name: '牧草飼料', cat: '道具', sell: 3, feed: 1, from: '餵魔物，好感 +1' }, it_feed: { name: '優質飼料', cat: '道具', sell: 22, feed: 2, from: '餵魔物，好感 +2' }, it_mfeed: { name: '魔物飼料', cat: '道具', sell: 18, feed: 1, more: 1, from: '餵魔物，好感 +1，隔天產物變多' }, it_ring: { name: '訂婚戒指', cat: '道具', sell: 0 },
};
Object.keys(CROPS).forEach(k => { ITEMS['seed_' + k] = { name: CROPS[k].name + '種子', cat: '種子', seed: k, sell: Math.floor(CROPS[k].seed / 2) }; });
Object.keys(TREES).forEach(k => { ITEMS['tree_' + k] = { name: TREES[k].name + '樹苗', cat: '種子', tree: k, sell: Math.floor(TREES[k].price / 2) }; });
const isDish = k => ITEMS[k].cat === '料理', sellOf = k => ITEMS[k].sell == null ? Math.round(ITEMS[k].price * .6) : ITEMS[k].cat === '作物' ? Math.round(ITEMS[k].sell * (1 + (cropLv(k.slice(3)) - 1) * .15)) : ITEMS[k].sell;
/* 背包分類。食材：素材裡能下鍋或能直接吃的 */
const BAGS = { all: '全部', crop: '作物', food: '食材', dish: '料理', tool: '道具', seed: '種子', mat: '素材' };
const bagOf = k => { const c = ITEMS[k].cat; return { 作物: 'crop', 種子: 'seed', 料理: 'dish', 失敗品: 'dish', 道具: 'tool' }[c] || (ITEMS[k].hp || ITEMS[k].rp || Object.values(FOOD).includes(k) ? 'food' : 'mat'); };
/* 可以放進快捷列的東西：吃的、喝的、回家地圖、寵物零食。S.hk 是自訂的格子，沒設定過就是自動 */
const HOTS = 5, canHot = k => !!ITEMS[k] && (ITEMS[k].hp > 0 || ITEMS[k].rp > 0 || !!ITEMS[k].home || k === 'it_snack'), hotKeys = () => (S.hk || []).filter(k => k && canHot(k));
/* 用鐮刀留種會提升作物等級，等級越高賣得越貴。農具等級決定蓄力能做多大範圍 */
const cropLv = c => Math.min(10, 1 + Math.floor(((S && S.cl && S.cl[c]) || 0) / 3));
const TOOLS = { hoe: { name: '鋤頭' }, can: { name: '澆水壺' }, sic: { name: '鐮刀' }, seed: { name: '種子' } };
const AREA = [[[0, 0]], [[-1, 0], [0, 0], [1, 0]], [-1, 0, 1].flatMap(y => [-1, 0, 1].map(x => [x, y])), [-1, 0, 1].flatMap(y => [-2, -1, 0, 1, 2].map(x => [x, y]))], AREA_T = ['1 格', '一排 3 格', '3×3 格', '5×3 格'];
const toolUp = t => S.tl[t] >= 3 ? null : { need: S.tl[t] === 1 ? { it_ore: 3, it_wood: 4 } : { it_ore: 8, it_bristle: 3 }, coin: S.tl[t] === 1 ? 200 : 700 };
const BUFFS = { atk: { name: '攻擊 +30%', t: 90 }, def: { name: '受傷減半', t: 90 }, spd: { name: '跑速 +25%', t: 90 }, regen: { name: 'HP 慢慢恢復', t: 90 }, all: { name: '攻擊、防禦、跑速都提升', t: 120 } };
const RECIPES = [
  { id: 'it_snack', need: { it_potato: 1, it_wheat: 1 }, lv: 1, n: 2 }, { id: 'it_feed', need: { it_wheat: 2, it_corn: 1 }, lv: 1, n: 3 }, { id: 'it_mfeed', need: { it_wheat: 1, it_herb: 2 }, lv: 1, n: 3 },
  /* 藥水：在鎮上的魔法屋或農場爐灶調製 */
  { id: 'it_red', need: { it_herb: 2, it_gel: 1 }, lv: 0, brew: 1 },
  { id: 'it_blue', need: { it_herb: 1, it_gel: 2 }, lv: 0, brew: 1 },
  { id: 'it_pow', need: { it_tusk: 1, it_herb: 1 }, lv: 1, brew: 1 },
  { id: 'it_grd', need: { it_ore: 1, it_gel: 1, it_herb: 1 }, lv: 1, brew: 1 },
  { id: 'it_win', need: { it_tail: 1, it_herb: 1 }, lv: 1, brew: 1 },
  { id: 'it_elx', need: { it_herb: 3, it_mushroom: 2, it_gel: 2 }, lv: 3, brew: 1 },
];
/* 武器決定主角的造型、攻擊方式與兩個招式 */
const GEAR = {
  gear_sword: { name: '鐵劍', look: 'sword', job: '劍士', atk: 9, reach: 1.25, cd: .5, kb: 260, fr: [1, 2, 3], sk: ['sk_slash', 'sk_rush'], desc: '近身連斬' },
  gear_short: { name: '木柄短劍', look: 'sword', job: '劍士', atk: 7, reach: 1.15, cd: .34, kb: 170, fr: [1, 2, 3], sk: ['sk_slash', 'sk_rush'], desc: '很輕，出手比鐵劍快', need: { it_wood: 4, it_ore: 2 }, coin: 80 },
  gear_knight: { name: '鐵刃騎士劍', look: 'sword', job: '劍士', atk: 12, reach: 1.4, cd: .54, kb: 330, fr: [1, 2, 3], sk: ['sk_slash', 'sk_rush'], desc: '砍得遠，擊退力道強', need: { it_ore: 8, it_wood: 3, it_fang: 2 }, coin: 320 },
  gear_dew: { name: '露水長劍', look: 'sword', job: '劍士', atk: 17, reach: 1.45, cd: .48, kb: 260, slow: 1.4, el: 'ice', fr: [1, 2, 3], sk: ['sk_slash', 'sk_rush'], desc: '沾著晨露的劍，砍中會讓怪變慢', need: { it_gel: 8, it_dew: 4, it_ore: 6, it_bless: 1 }, coin: 700 },
  gear_bow: { name: '獵弓', look: 'bow', job: '弓箭手', atk: 7, reach: 4.6, cd: .62, kb: 120, fr: [0, 1, 2], shot: 'fx_arrow', sk: ['sk_double', 'sk_rain'], desc: '遠距離射擊', need: { it_wood: 6, it_tail: 3 }, coin: 150 },
  gear_staff: { name: '星辰法杖', look: 'staff', job: '法師', atk: 8, reach: 4.2, cd: .8, kb: 90, fr: [0, 2, 2], shot: 'fx_ice', sk: ['sk_fire', 'sk_bolt', 'sk_nova', 'sk_gale', 'sk_meteor'], desc: '冰彈會讓怪變慢', need: { it_wood: 4, it_gel: 5 }, coin: 200 },
  gear_mace: { name: '聖光權杖', look: 'mace', job: '服事', atk: 8, reach: 1.25, cd: .56, kb: 240, fr: [2, 2, 2], sk: ['sk_heal', 'sk_holy'], desc: '能打也能補血', need: { it_ore: 5, it_tusk: 2 }, coin: 180 },
  gear_fang: { name: '獠牙劍', look: 'sword', job: '劍士', atk: 14, reach: 1.35, cd: .5, kb: 280, fr: [1, 2, 3], sk: ['sk_slash', 'sk_rush'], desc: '野豬大牙磨成的利劍，有機會打暈敵人', stun: .15, need: { it_tusk: 6, it_ore: 4, it_fang: 2 }, coin: 400 },
  gear_wolf: { name: '狼牙弓', look: 'bow', job: '弓箭手', atk: 11, reach: 5, cd: .56, kb: 130, fr: [0, 1, 2], shot: 'fx_arrow', sk: ['sk_double', 'sk_rain'], desc: '射得更遠更快', need: { it_tail: 8, it_wood: 6, it_tusk: 2 }, coin: 400 },
  gear_gel: { name: '凝膠法杖', look: 'staff', job: '法師', atk: 12.5, reach: 4.4, cd: .76, kb: 90, fr: [0, 2, 2], shot: 'fx_ice', sk: ['sk_fire', 'sk_bolt', 'sk_nova', 'sk_gale', 'sk_meteor'], desc: '冰彈會讓怪變慢', need: { it_gel: 10, it_herb: 4, it_ore: 3 }, coin: 400 },
  gear_herb: { name: '百草權杖', look: 'mace', job: '服事', atk: 12.5, reach: 1.35, cd: .54, kb: 250, fr: [2, 2, 2], sk: ['sk_heal', 'sk_holy'], desc: '能打也能補血', need: { it_herb: 8, it_ore: 5, it_gel: 4 }, coin: 400 },
  /* 頭目的專屬武器：打贏會掉，也能用核心打造。特殊效果在 boss.js 的 BOSS.hit */
  gear_frostbow: { name: '霜冠長弓', look: 'bow', job: '弓箭手', atk: 17, reach: 5.4, cd: .54, kb: 130, el: 'ice', fr: [0, 1, 2], shot: 'fx_arrow', sk: ['sk_double', 'sk_rain'], desc: '冰屬性，箭會穿過敵人，還會讓怪變慢', need: { it_icecore: 2, it_snowfur: 4, it_bless: 2 }, coin: 1800 },
  gear_froststaff: { name: '霜冠法杖', look: 'staff', job: '法師', atk: 18, reach: 4.8, cd: .74, kb: 90, el: 'ice', fr: [0, 2, 2], shot: 'fx_ice', sk: ['sk_fire', 'sk_bolt', 'sk_nova', 'sk_gale', 'sk_meteor'], desc: '冰屬性，冰彈打中會炸開，凍慢旁邊的怪', need: { it_icecore: 2, it_dew: 5, it_bless: 2 }, coin: 1800 },
  gear_magma: { name: '熔核巨劍', look: 'sword', job: '劍士', atk: 23, reach: 1.55, cd: .56, kb: 340, el: 'fire', fr: [1, 2, 3], sk: ['sk_slash', 'sk_rush'], desc: '火屬性，每砍三下會噴出一片熔岩', need: { it_lavacore: 2, it_ore: 10, it_bless: 2 }, coin: 2200 },
  gear_maul: { name: '熔核戰鎚', look: 'mace', job: '服事', atk: 19, reach: 1.45, cd: .6, kb: 360, el: 'fire', fr: [2, 2, 2], sk: ['sk_heal', 'sk_holy'], desc: '火屬性，每敲三下會震開四周並打暈小怪', need: { it_lavacore: 2, it_slag: 4, it_bless: 2 }, coin: 2200 },
  gear_tusk: { name: '獠牙盾', def: .38, desc: '受到的傷害減少 38%', need: { it_tusk: 5, it_ore: 5 }, coin: 350 },
  gear_cloak: { name: '狼毛披風', acc: 1, desc: '跑速加快 12%', need: { it_tail: 6 }, coin: 220 },
  gear_charm: { name: '凝膠護符', acc: 1, desc: '做任何事少耗 15% RP', need: { it_gel: 8, it_ore: 2 }, coin: 220 },
  gear_star: { name: '星屑護符', acc: 1, desc: '打倒魔物時掉寶率提高 30%', need: { it_starfur: 3, it_rune: 1, it_purewax: 1 }, coin: 500 },
  gear_claw: { name: '狼王爪墜', acc: 1, desc: '會心一擊機率 +12%，有兩成機會追加冰霜傷害', need: { it_wolfclaw: 1, it_claw: 1, it_fang: 4, it_tail: 2 }, coin: 500 },
  gear_aqua: { name: '水晶墜飾', acc: 1, desc: '攻擊會讓敵人變慢，RP 慢慢恢復', need: { it_crystal: 2, it_dew: 6, it_gel: 4 }, coin: 500 },
  gear_talis: { name: '鈴路護符', acc: 1, desc: '魔物要靠得很近才會發現你', need: { it_talis: 1, it_bellbit: 1, it_fur: 3, it_moss: 4 }, coin: 420 },
  gear_cog: { name: '齒輪腰扣', acc: 1, def: .1, desc: '受到的傷害減少 10%，敲礦石多拿 1 個', need: { it_gear: 1, it_slag: 1, it_rivet: 4, it_shell: 3 }, coin: 420 },
  gear_plume: { name: '寒霜羽飾', acc: 1, desc: '跑速加快 6%，有兩成機會把魔物凍住一下', need: { it_plume: 1, it_snowfur: 3, it_icedust: 5 }, coin: 420 },
  gear_glow: { name: '夜光菇燈', acc: 1, desc: '晚上和遺跡裡看得更清楚', need: { it_cap: 1, it_spore: 5, it_wax: 3 }, coin: 260 },
  gear_rain: { name: '羽毛雨衣', acc: 1, desc: '下雨、下雪時跑速 +15%，少耗 20% RP', need: { it_feather: 3, it_wool: 3 }, coin: 260 },
  gear_sachet: { name: '草藥香囊', acc: 1, desc: 'HP 會慢慢恢復', need: { it_herb: 6, it_mushroom: 3 }, coin: 220 },
  /* 頭飾：戴了會直接出現在主角頭上。圖示 assets/art/hat_*.png，戴起來的樣子由 tools/build_hats.py 產生 */
  gear_scarf: { name: '雪山圍巾', acc: 1, buy: 480, desc: '不會被寒氣拖慢，做任何事少耗 8% RP' },
  hat_cloth: { name: '布帽', hat: 1, desc: '暖暖的，做任何事少耗 6% RP', need: { it_tail: 3 }, coin: 60 },
  hat_leather: { name: '冒險者皮盔', hat: 1, def: .12, desc: '受到的傷害減少 12%', need: { it_tail: 4, it_tusk: 2 }, coin: 180 },
  hat_wreath: { name: '草藥花冠', hat: 1, desc: '增加的好感多 20%', need: { it_herb: 6, it_mushroom: 2 }, coin: 90 },
  hat_miner: { name: '礦工頭燈帽', hat: 1, def: .06, desc: '照亮晚上和遺跡，敲礦石多拿 1 個', need: { it_ore: 6, it_gel: 2 }, coin: 220 },
  hat_slime: { name: '史萊姆帽', hat: 1, desc: '收服魔物的成功率提高 35%', need: { it_gel: 10 }, coin: 200 },
  gear_shield: { name: '圓木盾', def: .25, desc: '受到的傷害減少 25%', need: { it_wood: 5, it_ore: 3 }, coin: 100 },
  gear_jelly: { name: '膠質緩衝圓盾', def: .3, kb: 0, safe: 1.5, desc: '減傷 30%，不會被撞飛，受傷後的無敵時間更長', need: { it_gel: 12, it_ore: 4 }, coin: 380 },
  gear_tower: { name: '鐵邊塔盾', def: .48, kb: .35, spd: .93, desc: '減傷 48%，幾乎撞不動，但走路慢 7%', need: { it_ore: 10, it_wood: 6, it_bristle: 4 }, coin: 520 },
  /* 看完第一部終章（m7）以後，杜恩才會做的裝備。圖示由 tools/build_gear2.py 切出來 */
  gear_vine: { at: 'm7', name: '花藤弓', look: 'bow', job: '弓箭手', atk: 13, reach: 4.9, cd: .46, kb: 110, leech: .2, fr: [0, 1, 2], shot: 'fx_arrow', sk: ['sk_double', 'sk_rain'], desc: '射得很快，打中時偶爾會補一點 HP', need: { it_wood: 8, it_herb: 6, it_tail: 3 }, coin: 800 },
  gear_moon: { at: 'm7', name: '月光法杖', look: 'staff', job: '法師', atk: 14, reach: 4.5, cd: .74, kb: 90, night: 1.3, fr: [0, 2, 2], shot: 'fx_ice', sk: ['sk_fire', 'sk_bolt', 'sk_nova', 'sk_gale', 'sk_meteor'], desc: '晚上 18:00 以後和昏暗的地方，威力多 30%', need: { it_wood: 6, it_ore: 5, it_gel: 8, it_bless: 1 }, coin: 900 },
  gear_lamp: { at: 'm7', name: '暖爐權杖', look: 'mace', job: '服事', atk: 14, reach: 1.35, cd: .54, kb: 250, el: 'fire', heal: 1.5, fr: [2, 2, 2], sk: ['sk_heal', 'sk_holy'], desc: '火屬性，治癒術多補 50% HP', need: { it_ore: 8, it_wood: 4, it_tusk: 4 }, coin: 900 },
  gear_chime: { at: 'm7', name: '風鈴短劍', look: 'sword', job: '劍士', atk: 11.5, reach: 1.2, cd: .3, kb: 160, crit: .15, fr: [1, 2, 3], sk: ['sk_slash', 'sk_rush'], desc: '出手最快，會心一擊機率 +15%', need: { it_ore: 8, it_tail: 3, it_bless: 1 }, coin: 900 },
  gear_sunny: { at: 'm7', name: '向日葵盾', def: .36, desc: '減傷 36%，白天會慢慢補 HP', need: { it_fsun: 2, it_wood: 6, it_ore: 5 }, coin: 500 },
  gear_compass: { at: 'm7', name: '指南針', acc: 1, desc: '野外的小地圖會標出所有採集點，沒走過的地方也看得到', need: { it_ore: 6, it_gel: 4 }, coin: 420 },
  gear_clover: { at: 'm7', name: '幸運草胸針', acc: 1, desc: '採集時有三成機會多拿 1 個', need: { it_herb: 8, it_ore: 3 }, coin: 420 },
  gear_apron: { at: 'm7', name: '主廚圍裙', acc: 1, desc: '料理成功率 +8%', need: { it_tail: 4, it_herb: 4 }, coin: 420 },
  gear_boots: { at: 'm7', name: '防水長靴', acc: 1, desc: '跑速加快 10%，下雨、下雪時加快 20%', need: { it_tail: 5, it_gel: 6 }, coin: 420 },
  hat_straw: { at: 'm7', name: '農夫草帽', hat: 1, desc: '翻土、澆水、收割少耗 20% RP', need: { it_wheat: 6, it_wood: 2 }, coin: 260 },
  hat_chef: { at: 'm7', name: '廚師帽', hat: 1, desc: '料理成功率 +5%，做菜少耗 25% RP', need: { it_tail: 4, it_egg: 3 }, coin: 260 },
  hat_cat: { at: 'm7', name: '貓耳帽', hat: 1, desc: '摸魔物或餵飼料時，有三成機會好感多 +1', need: { it_tail: 5, it_mushroom: 3 }, coin: 300 },
};
const FIST = { name: '空手', look: 'novice', job: '初心者', atk: 3, reach: 1.05, cd: .5, kb: 200, fr: null, sk: [] };
const SKILLS = {
  sk_slash: { name: '強力斬', rp: 8, cd: 3 }, sk_rush: { name: '衝鋒', rp: 10, cd: 5 }, sk_double: { name: '二連矢', rp: 8, cd: 3 }, sk_rain: { name: '箭雨', rp: 15, cd: 7 },
  sk_fire: { name: '火球術', rp: 10, cd: 3 }, sk_bolt: { name: '雷暴術', rp: 18, cd: 8 }, sk_nova: { name: '冰霜新星', rp: 16, cd: 8 }, sk_gale: { name: '旋風術', rp: 14, cd: 9 }, sk_meteor: { name: '隕石雨', rp: 28, cd: 14 }, sk_heal: { name: '治癒術', rp: 14, cd: 5 }, sk_holy: { name: '聖光彈', rp: 9, cd: 3 },
};
const guard = () => 1 - [S.s, S.hat, S.a].reduce((m, g) => m * (1 - (g && GEAR[g].def || 0)), 1), slotOf = G => G.atk ? 'w' : G.acc ? 'a' : G.hat ? 'hat' : 's';
/* 餐廳：員工、桌子、星級 */
const STAFF = {
  mia: { hi: '以前這裡是葛爺爺在管的，現在換你了。我會好好幫忙的！', say: ['今天的桌子我都擦過兩遍了，亮晶晶的。', '客人說湯很好喝的時候，我也會跟著高興。', '要是累了就坐一下，我泡杯熱茶給你。', '今天的客人比昨天多！我有信心，忙得過來！'], name: '米亞', job: '服務生', role: 'floor', hire: 0, wage: 0, desc: '帶位、點餐、送餐、結帳都會' },
  noa: { hi: '請多指教。端盤子這種事，交給我就好。', say: ['三個杯子一次端，祕訣是不要看杯子。', '客人走進來的樣子，大概就知道想坐哪裡。', '下班前我會把圍裙燙好，習慣了。', '今日預約已確認。靠窗座位，保留給熟客。'], name: '諾亞', job: '服務生', role: 'floor', hire: 400, wage: 40, desc: '第二位服務生，客人多時快很多' },
  erin: { hi: '嗨！我是姊姊艾琳。菜單我昨天晚上就背好了！', say: ['有人認錯我和艾瑪的話，看頭髮長的就是我！', '客人越多我越有精神，今天也坐滿吧！', '這本點單夾是我們第一次領薪水買的。', '姊姊我今天精神滿滿！客人多一點也沒問題！'], name: '艾琳', job: '服務生', role: 'floor', hire: 900, wage: 50, desc: '雙胞胎姊姊，桌子變多時請她來幫忙' },
  emma: { hi: '我是妹妹艾瑪。桌號和順序，我都會記下來。', say: ['點單我都寫兩份，一份給廚房，一份自己留。', '姊姊負責熱鬧，我負責不要送錯。', '今天賣得最好的菜，我幫你記在本子上了。', '今日庫存已核對。請不要讓姊姊私自加點。'], name: '艾瑪', job: '服務生', role: 'floor', hire: 1200, wage: 50, desc: '雙胞胎妹妹，坐滿客人也不會亂' },
  ruby: { hi: '廚房就是我的舞台！想吃什麼，儘管說！', say: ['湯要先聞再嘗，嘗之前先笑一下，會比較好喝。', '蘑菇別洗太久，香味會跑掉喔！', '這支湯勺跟了我五年，比我還會煮。', '今天的湯底很棒！我有預感會賣光！'], name: '露比', job: '廚師', role: 'cook', hire: 600, wage: 60, desc: '看到點單就自動下廚，你可以不進廚房' },
};
/* 餐廳等級：累積評價到了就升級。升級時送錢和東西，6 級以後慢慢開放新的好處 */
const STARS = [0, 12, 35, 70, 120, 220, 380, 600, 900, 1300], STAR_UP = [null, null, { coin: 150 }, { coin: 250 }, { coin: 400, it_bless: 1 }, { coin: 700, it_bless: 1 }, { coin: 1200, it_bless: 2 }, { coin: 2000, it_bless: 2 }, { coin: 3000, it_bless: 3 }, { coin: 4000, it_bless: 3 }, { coin: 8000, it_bless: 5 }];
const STAR_TX = ['', '', '料理價錢 +5%', '料理價錢再 +5%', '料理價錢再 +5%', '料理價錢再 +5%', '開始有貴客上門，付雙倍的錢', '一次可以端 3 份料理', '桌子最多可以擺 12 張', '客人更有耐心，多等 20%', '傳說中的餐廳：貴客變多，小費 +20%'], starPay = () => .72 * (1 + .05 * (Math.min(5, starOf()) - 1) + .03 * Math.max(0, starOf() - 5)), dineP = k => Math.round(ITEMS[k].price * starPay()), handMax = () => starOf() >= 7 ? 3 : 2;
const starOf = () => STARS.filter(n => (S.rep || 0) >= n).length, trainCost = l => 120 * l;
const COST = { till: 3, water: 1, attack: 1, dash: 2, cook: 4, brew: 4, craft: 6, gather: 2, school: 6 };
/* 能力：體技省 RP、頭腦提高製作成功率、特殊系影響交流與收服 */
const ABI = {
  farm: { name: '農耕', g: '體技' }, fight: { name: '戰鬥', g: '體技' }, gather: { name: '採集', g: '體技' },
  cook: { name: '料理', g: '頭腦' }, brew: { name: '調藥', g: '頭腦' }, forge: { name: '鍛造', g: '頭腦' },
  social: { name: '交際', g: '特殊系' }, tame: { name: '訓獸', g: '特殊系' },
};
const ABG = { 體技: '等級越高，消耗的 RP 越少', 頭腦: '等級越高，製作越容易成功', 特殊系: '等級越高，好感與收服率越好' };
const expNeed = l => 8 + l * 7;
/* out：收服後每天會產的東西；out2：好感 4 以上多產的；rare：好感 4 以上有機會產的稀有品
   calm：不會主動攻擊；pet：帶去冒險的本領（說明在 PETS）；f8：有受擊、睡覺、特色動作圖 */
const MOBS = {
  hen: { name: '晨曦咕咕雞', hp: 16, dmg: 4, spd: 84, see: 4, ai: 'hop', calm: 1, s: .33, cols: 4, die: 3, f8: 1, r: 20, coin: [2, 5], drop: [['it_egg', .6]], tame: .5, exp: 2, out: 'it_egg', rare: 'it_goldegg', pet: 'crow' },
  duck: { name: '漣漪小鴨', hp: 18, dmg: 4, spd: 78, see: 4, ai: 'hop', calm: 1, s: .32, cols: 4, die: 3, f8: 1, r: 20, coin: [2, 5], drop: [['it_duckegg', .6]], tame: .48, exp: 2, out: 'it_duckegg', rare: 'it_feather', pet: 'splash' },
  sheep: { name: '雲絮綿羊', hp: 34, dmg: 8, spd: 66, see: 5, ai: 'charge', calm: 1, s: .48, cols: 4, die: 3, f8: 1, r: 30, coin: [5, 9], drop: [['it_wool', .5]], tame: .36, exp: 3, out: 'it_wool', rare: 'it_fluff', pet: 'guard' },
  bee: { name: '琥珀蜂球', hp: 24, dmg: 6, spd: 88, see: 5, ai: 'spit', shot: 'fx_sting', calm: 1, s: .33, cols: 4, die: 3, f8: 1, fly: 16, r: 20, coin: [4, 8], drop: [['it_honey', .5]], tame: .34, exp: 3, out: 'it_honey', out2: 'it_wax', rare: ['it_amber', 'it_purewax'], pet: 'sting' },
  cow: { name: '蜜露乳牛', hp: 60, dmg: 13, spd: 72, see: 5, ai: 'charge', calm: 1, s: .58, cols: 4, die: 3, f8: 1, r: 36, coin: [8, 14], drop: [['it_milk', .6]], tame: .28, exp: 5, out: 'it_milk', rare: 'it_honeymilk', pet: 'bell' },
  shroom: { name: '燈籠菇精', hp: 40, dmg: 9, spd: 58, see: 4.5, ai: 'spore', s: .36, cols: 4, die: 3, f8: 1, r: 24, coin: [6, 11], drop: [['it_spore', .7], ['it_cap', .06]], tame: .3, exp: 4, out: 'it_spore', rare: 'it_cap', pet: 'spore' },
  fox: { name: '星屑小狐', hp: 90, dmg: 14, spd: 124, see: 5, ai: 'pounce', calm: 1, s: .42, cols: 4, die: 3, f8: 1, r: 26, coin: [25, 40], drop: [['it_starfur', .7], ['it_rune', .08]], tame: .12, exp: 9, out: 'it_starfur', rare: 'it_rune', pet: 'star' },
  slime: { name: '晶露史萊姆', hp: 22, dmg: 7, spd: 62, see: 5, ai: 'hop', s: .56, cols: 5, die: 4, r: 24, coin: [3, 6], drop: [['it_gel', .8], ['it_dew', .2], ['it_crystal', .03]], tame: .5, exp: 2, out: 'it_gel', out2: 'it_dew', rare: 'it_crystal', pet: 'slow' },
  wolf: { name: '霜牙銀狼', hp: 34, dmg: 11, spd: 118, see: 6, ai: 'pounce', s: .62, cols: 4, die: 4, r: 28, coin: [5, 10], drop: [['it_tail', .7], ['it_fang', .35], ['it_claw', .03]], tame: .32, exp: 3, out: 'it_tail', out2: 'it_fang', rare: 'it_claw', pet: 'fang' },
  boar: { name: '岩鬃野豬', hp: 46, dmg: 14, spd: 78, see: 6, ai: 'charge', s: .62, cols: 4, die: 3, r: 32, coin: [7, 12], drop: [['it_tusk', .7], ['it_bristle', .45], ['it_truffle', .05]], tame: .28, exp: 4, out: 'it_bristle', out2: 'it_tusk', rare: ['it_truffle', 'it_root'], pet: 'dig' },
  lava: { name: '熔岩史萊姆', hp: 60, dmg: 14, spd: 66, see: 6, ai: 'spit', shot: 'fx_fire', weak: 'ice', s: .62, cols: 5, die: 4, r: 26, coin: [10, 16], drop: [['it_gel', 1], ['it_ore', .5], ['it_crystal', .06]], tame: .25, exp: 6, out: 'it_gel', out2: 'it_ore', rare: 'it_crystal', pet: 'slow' },
  snow: { name: '雪狼', hp: 78, dmg: 18, spd: 128, see: 6.5, ai: 'pounce', weak: 'fire', s: .66, cols: 4, die: 4, r: 30, coin: [12, 20], drop: [['it_tail', 1], ['it_fang', .6], ['it_claw', .06], ['it_wolfclaw', .04]], tame: .2, exp: 7, out: 'it_tail', out2: 'it_fang', rare: ['it_claw', 'it_wolfclaw'], pet: 'fang' },
  iron: { name: '鐵甲野豬', hp: 110, dmg: 21, spd: 80, see: 6.5, ai: 'charge', s: .68, cols: 4, die: 3, r: 34, coin: [15, 25], drop: [['it_tusk', 1], ['it_ore', .8], ['it_bristle', .8], ['it_truffle', .1]], tame: .16, exp: 9, out: 'it_ore', out2: 'it_bristle', rare: 'it_truffle', pet: 'dig' },
  deer: { name: '鈴霧苔鹿', hp: 82, dmg: 11, spd: 92, see: 5.5, ai: 'mist', weak: 'fire', s: .86, cols: 4, die: 4, r: 32, coin: [12, 20], drop: [['it_moss', .7], ['it_fur', .5], ['it_spring', .45], ['it_bellbit', .06], ['it_talis', .03]], tame: .2, exp: 7, out: 'it_moss', out2: 'it_fur', rare: ['it_bellbit', 'it_talis'], pet: 'bell' },
  beetle: { name: '鏽鐵甲蟲', hp: 96, dmg: 17, spd: 56, see: 5, ai: 'charge', weak: 'ice', arm: .4, s: .7, cols: 4, die: 4, r: 32, coin: [12, 20], drop: [['it_rust', .8], ['it_rivet', .6], ['it_shell', .4], ['it_gear', .05], ['it_slag', .05]], tame: .2, exp: 8, out: 'it_rust', out2: 'it_rivet', rare: ['it_gear', 'it_slag'], pet: 'dig' },
  ferret: { name: '冰晶雪鼬', hp: 48, dmg: 13, spd: 146, see: 6, ai: 'pounce', weak: 'fire', s: .64, cols: 4, die: 4, r: 24, coin: [9, 16], drop: [['it_icedust', .7], ['it_snowfur', .5], ['it_wildberry', .5], ['it_plume', .04], ['it_iceberry', .05]], tame: .24, exp: 6, out: 'it_icedust', out2: 'it_snowfur', rare: ['it_plume', 'it_iceberry'], pet: 'slow' },
  /* 海邊的，見 js/sea.js */
  otter: { name: '泡泡海獺', hp: 72, dmg: 12, spd: 84, see: 5, ai: 'spit', shot: 'fx_bub', calm: 1, s: .56, cols: 4, die: 3, f8: 1, r: 24, coin: [12, 20], drop: [['it_scallop', .7], ['it_kelp', .5], ['it_pearl', .05]], tame: .26, exp: 7, out: 'it_scallop', out2: 'it_kelp', rare: 'it_pearl', pet: 'splash' },
  gull: { name: '信差海鷗', hp: 60, dmg: 13, spd: 128, see: 5.5, ai: 'pounce', calm: 1, s: .48, cols: 4, die: 3, f8: 1, fly: 18, r: 24, coin: [12, 20], drop: [['it_gullf', .7], ['it_salt', .5], ['it_bottle', .1]], tame: .24, exp: 7, out: 'it_gullf', out2: 'it_salt', rare: 'it_bottle', pet: 'wind' },
  turtle: { name: '珊瑚小海龜', hp: 130, dmg: 15, spd: 46, see: 4.5, ai: 'charge', calm: 1, arm: .3, s: .6, cols: 4, die: 3, f8: 1, r: 30, coin: [14, 24], drop: [['it_coral', .6], ['it_seastar', .5], ['it_pearl', .06]], tame: .24, exp: 8, out: 'it_coral', out2: 'it_seastar', rare: 'it_pearl', pet: 'shell' },
  king: { name: '野豬王', hp: 560, dmg: 18, spd: 86, see: 7, ai: 'king', s: .82, cols: 4, die: 3, r: 52, coin: [300, 300], drop: [['it_bless', 1], ['it_tusk', 1], ['it_tusk', 1]], boss: 1, exp: 30 },
  shade: { name: '暗影狼王', hp: 1500, dmg: 25, spd: 130, see: 7, ai: 'shade', s: .95, cols: 4, die: 4, r: 48, coin: [600, 600], drop: [['it_bless', 1], ['it_bless', 1], ['it_wolfclaw', 1], ['it_wolfclaw', .5]], boss: 1, exp: 60 },
  yeti: { name: '霜冠雪怪', gear: ['gear_frostbow', 'gear_froststaff'], hp: 2400, dmg: 27, spd: 78, see: 8, ai: 'yeti', adds: 0, weak: 'fire', s: 1.02, cols: 4, die: 4, r: 54, coin: [900, 900], drop: [['it_icecore', 1], ['it_bless', 1], ['it_bless', 1], ['it_snowfur', 1], ['it_claw', .5], ['it_plume', .5]], boss: 1, exp: 80 },
  golem: { name: '熔核岩巨像', gear: ['gear_magma', 'gear_maul'], hp: 2700, dmg: 31, spd: 60, see: 8, ai: 'golem', adds: 0, weak: 'ice', arm: .2, s: 1.08, cols: 4, die: 4, r: 58, coin: [1200, 1200], drop: [['it_lavacore', 1], ['it_bless', 1], ['it_bless', 1], ['it_ore', 1], ['it_slag', 1], ['it_gear', .5]], boss: 1, exp: 95 },
  /* 第二部的對手：只在故事裡出現一次。tale 不進圖鑑、不給卡片；duel 是比試，分出勝負就停手 */
  mushking: { name: '回音菇王', hp: 1300, dmg: 22, spd: 58, see: 8, ai: 'mush', adds: 'shroom', s: .92, cols: 4, die: 4, r: 50, coin: [500, 500], drop: [['it_spore', 1], ['it_spore', 1], ['it_cap', 1]], boss: 1, tale: 1, exp: 50 },
  lampjelly: { name: '提燈水母', hp: 2300, dmg: 27, spd: 66, see: 9, ai: 'jelly', tint: 0xffe48a, adds: 0, s: .82, cols: 4, die: 4, r: 52, coin: [800, 800], drop: [['it_dew', 1], ['it_dew', 1]], boss: 1, tale: 1, exp: 80 },
  bellcrab: { name: '背鈴蟹', hp: 2700, dmg: 29, spd: 84, see: 9, ai: 'crab', tint: 0xffdf8a, adds: 0, s: .86, cols: 4, die: 4, r: 54, coin: [900, 900], drop: [['it_ore', 1], ['it_ore', 1], ['it_ore', 1]], boss: 1, tale: 1, exp: 90 },
  seal: { name: '小潮', hp: 1, dmg: 0, spd: 40, see: 0, ai: 'hop', s: .62, cols: 4, die: 4, r: 30, coin: [0, 0], drop: [], tale: 1, calm: 1, exp: 0 },
  dawn: { name: '小晨', hp: 1500, dmg: 20, spd: 128, see: 8, ai: 'dawn', tint: 0xffe2a0, s: .78, cols: 4, die: 4, r: 38, coin: [0, 0], drop: [], boss: 1, tale: 1, duel: 1, exp: 50 },
  ironking: { name: '吞鐵野豬王', hp: 2100, dmg: 28, spd: 92, see: 8, ai: 'king', adds: 0, s: .98, cols: 4, die: 4, r: 56, coin: [700, 700], drop: [['it_ore', 1], ['it_ore', 1], ['it_ore', 1], ['it_tusk', 1]], boss: 1, tale: 1, exp: 70 },
};
/* 弱點：打中會多 50% 傷害。火：火球術、薇拉的火球；水：法杖冰彈、露水長劍、莉芙的花粉。arm：硬殼，沒打中弱點時少受多少傷害 */
const ELEM = { fire: '火', ice: '水' }, SHOT_EL = { fx_fire: 'fire', fx_ice: 'ice' };
/* 鐵匠鋪拆解：舊零件換鐵礦石 */
const SCRAP = [['it_rust', 3, 'it_ore', 2], ['it_rivet', 4, 'it_ore', 2], ['it_shell', 2, 'it_ore', 3]];
/* 夥伴的本領：帶去冒險時、留在牧場時 */
const PETS = {
  crow: { go: '連續啄擊，你的跑速加快 12%', farm: '清晨啼叫，作物有機會多長一天' }, splash: { go: '潑水讓敵人變慢，水邊和雨天動作快一倍' }, guard: { go: '替你擋住擊飛，傷害減少 20%', farm: '剪一次毛要 3 天才長回來' },
  sting: { go: '從遠處射針，有機會麻痺敵人', farm: '傳花粉，作物有機會多收 1 個' }, bell: { go: '撞退敵人，受傷時搖鈴幫你補 HP' }, spore: { go: '照亮暗處，撒孢子讓附近的敵人睡著' }, star: { go: '召喚幻影迷惑敵人，掉寶率提高 35%' },
  wind: { go: '乘著海風飛，你的跑速加快 12%' }, shell: { go: '用龜殼幫你擋，傷害減少 20%' },
  slow: { go: '黏住敵人，讓牠變慢' }, fang: { go: '三成機率打出會心一擊' }, dig: { go: '走在野外時會挖出松露、地下塊根、蘑菇或礦石' },
};
const GOODS = [...Object.keys(CROPS).filter(k => !CROPS[k].fl).map(k => ['seed_' + k]), ...Object.keys(TREES).map(k => ['tree_' + k, TREES[k].price]), ['it_homemap', 80], ['it_snack', 30], ['it_hay', 8], ['it_feed', 45], ['it_mfeed', 40], ['it_egg', 15], ['it_milk', 50], ['it_red', 45], ['it_blue', 45]];
const priceOf = g => g[1] || Math.ceil(CROPS[ITEMS[g[0]].seed].seed * fest('seed'));
const QUESTS = [
  { t: '用鋤頭翻土，種下 3 格作物', k: 'sow', n: 3, gift: { coin: 30 } },
  { t: '往東走到小鎮，認識 3 位居民', k: 'meet', n: 3, gift: { it_snack: 2 } },
  { t: '找學校前的教官里昂拿武器', k: 'weapon', n: 1, gift: { it_red: 2 } },
  { t: '從農場北邊進森林，打倒 3 隻怪', k: 'kill', n: 3, gift: { coin: 60 } },
  { t: '在農場爐灶做 1 道料理', k: 'cook', n: 1, gift: { it_egg: 2 } },
  { t: '看小鎮告示板，完成 1 件委託', k: 'req', n: 1, gift: { seed_tomato: 3 } },
  { t: '17:00 後到農場的餐廳開店，送出 3 道料理', k: 'serve', n: 3, gift: { coin: 80 } },
  { t: '在野外按「捕捉」，收服 1 隻魔物', k: 'tame', n: 1, gift: { it_snack: 2 } },
  { t: '白天到學校上 1 堂課', k: 'class', n: 1, gift: { it_blue: 2 } },
  { t: '找鐵匠杜恩打造 1 件裝備', k: 'craft', n: 1, gift: { seed_berry: 3 } },
  { t: '打敗森林最深處的野豬王', k: 'king', n: 1, gift: { coin: 200 } },
  { t: '挑戰小鎮北邊遺跡的暗影狼王', k: 'shade', n: 1, gift: { it_bless: 1 } },
];
/* 日曆：一年四季，每季 30 天。[季, 日]，季 0–3 是春夏秋冬 */
const BDAY = { liv: [0, 12], mia: [0, 20], leon: [1, 8], erin: [1, 15], emma: [1, 15], popo: [1, 24], ceres: [2, 9], noa: [2, 17], ruby: [2, 25], vera: [3, 3], dune: [3, 21], barton: [2, 13], dolly: [0, 26], xilo: [3, 12] };
/* 特殊日子：效果只在當天有用。seed 種子價、love 好感、shop 餐廳收入、drop 掉落、rp 消耗、ship 出荷、forge 打造成功率、red 紅包 */
const FEST = [
  { id: 'f1', at: [0, 8], name: '播種日', x: '波波的種子全部半價', go: '白天到風鈴鎮走走', seed: .5 }, { id: 'f2', at: [0, 22], name: '花祭', x: '聊天、送禮增加的好感變兩倍', go: '白天到風鈴鎮走走', love: 2 }, { id: 'f3', at: [1, 10], name: '夏日祭', x: '餐廳收入多 50%', go: '18:00 以後，風鈴鎮有攤位', shop: 1.5 },
  { id: 'f4', at: [1, 28], name: '試膽夜', x: '魔物掉落的素材變兩倍', go: '20:00 以後，在低語森林入口集合', drop: 2 }, { id: 'f5', at: [2, 6], name: '月見夜', x: '月亮很圓，做任何事少耗 30% RP', go: '19:00 以後，到漣漪湖畔賞月', rp: .7 }, { id: 'f6', at: [2, 20], name: '豐收祭', x: '放進出荷箱的東西多賣 50%', go: '白天到風鈴鎮走走', ship: 1.5 },
  { id: 'f7', at: [3, 10], name: '爐火節', x: '打造和強化的成功率多 20%', go: '白天到杜恩的鐵匠鋪前面', forge: .2 }, { id: 'f8', at: [3, 24], name: '星夜祭', x: '聊天、送禮增加的好感變兩倍', go: '19:00 以後，到風鈴鎮看星星', love: 2 }, { id: 'f9', at: [3, 30], name: '除夕', x: '跟每位居民聊天都會拿到 100 元紅包', go: '20:00 以後，到風鈴鎮一起跨年', red: 100 },
];
const onDay = (a, d = S.day) => !!a && (d - 1) % 120 === a[0] * 30 + a[1] - 1, festOf = d => FEST.find(f => onDay(f.at, d)), fest = (k, no = 1) => { const f = festOf(S.day); return f && f[k] || no; };
const bornOn = d => Object.keys(BDAY).filter(k => onDay(BDAY[k], d) && (VIL[k] ? S.met[k] : S.staff[k])), myDay = d => onDay(S.bday, d), bdText = a => a ? `${SEASON[a[0]]} ${a[1]} 日` : '還沒設定';
const whoName = k => (VIL[k] || STAFF[k]).name, called = t => String(t).replace(/\{c\}/g, S && S.name ? '，' + esc(S.name) : '').replace(/\{n\}/g, S && S.name ? esc(S.name) : '你').replace(/\{(kid|par|sp)\}/g, m => kidText(m));   // {c}：帶逗號的稱呼，{n}：名字
const newSave = () => ({
  v: 2, staff: { mia: 1 }, rep: 0, off: {}, day: 1, min: DAY_START, hp: 100, mhp: 100, rp: 80, mrp: 80, coin: 150, tool: 'hoe', tl: { hoe: 1, can: 1 }, cl: {}, junk: { '8,14': 'weed', '4,16': 'twig', '9,17': 'weed' }, inv: { seed_potato: 5, seed_wheat: 4, it_potato: 10 }, plots: {}, own: [], w: null, s: null, a: null, hat: null, up: {}, q: 0, stat: {}, seed: 'seed_potato', opened: 0, buff: null, best: 0, sound: 1,
  sk: {}, wx: 'sun', wn: 'sun', f: {}, met: {}, talk: {}, gift: {}, rq: [], rd: {}, kills: {}, cards: {}, box: {}, ship: {}, pets: [], go: -1, spouse: null, wed: null, hd: {}, school: 0, ev: {}, gone: {}, fog: {}, rl: {}, book: {}, full: 0, home: null, rest: 0, name: '', bday: null, sc: {}, sd: 0, vd: {}, tp: {}, trees: {}, fd: 0, pv: 0, cn: {}, mn: {}, er: {},
});
