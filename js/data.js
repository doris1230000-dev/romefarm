/* 遊戲數值都在這裡，想調難度改這個檔就好 */
"use strict";
const T = 64;                       // 一格的世界單位
const SAVE_KEY = 'chef_farm_save';
const MIN_PER_SEC = 3;              // 現實 1 秒 = 遊戲 3 分鐘（一天約 6 分鐘）
const OPEN_AT = 17 * 60, DAY_START = 6 * 60, DAY_END = 24 * 60;

const CROPS = {
  potato: { name: '地瓜', days: 2, yield: 2, seed: 10 },
  wheat: { name: '小麥', days: 2, yield: 3, seed: 8 },
  tomato: { name: '番茄', days: 3, yield: 2, seed: 25, regrow: 1 },
  berry: { name: '藍莓', days: 4, yield: 2, seed: 45, regrow: 2 },
};
const ITEMS = {
  it_potato: { name: '地瓜', sell: 20, eat: 8 }, it_wheat: { name: '小麥', sell: 10 }, it_tomato: { name: '番茄', sell: 18, eat: 10 }, it_berry: { name: '藍莓', sell: 25, eat: 12 },
  it_egg: { name: '雞蛋', sell: 12, from: '布丁史萊姆' }, it_mushroom: { name: '蘑菇', sell: 12, from: '搗蛋蘑菇' }, it_chili: { name: '辣椒', sell: 15, from: '辣椒仔' },
  it_jelly: { name: '布丁凍', sell: 10, from: '布丁史萊姆' }, it_wood: { name: '木材', sell: 6, from: '森林的樹樁' }, it_ore: { name: '鐵礦石', sell: 12, from: '森林的礦石' }, it_butter: { name: '黃金奶油', sell: 200, from: '焦黑吐司王' },
  dish_bakedpotato: { name: '烤地瓜', dish: 1, price: 45, eat: 30 },
  dish_tomatoegg: { name: '番茄炒蛋', dish: 1, price: 80, eat: 50 },
  dish_soup: { name: '蘑菇濃湯', dish: 1, price: 85, eat: 45, buff: 'def' },
  dish_spicyfries: { name: '麻辣地瓜條', dish: 1, price: 80, eat: 35, buff: 'atk' },
  dish_pancake: { name: '藍莓鬆餅', dish: 1, price: 130, eat: 70, buff: 'spd' },
};
Object.keys(CROPS).forEach(k => { ITEMS['seed_' + k] = { name: CROPS[k].name + '種子', seed: k, sell: Math.floor(CROPS[k].seed / 2) }; });
const BUFFS = { atk: { name: '攻擊 +40%', t: 90 }, def: { name: '受傷減半', t: 90 }, spd: { name: '跑速 +25%', t: 90 } };
const RECIPES = [
  { id: 'dish_bakedpotato', need: { it_potato: 1 } },
  { id: 'dish_tomatoegg', need: { it_tomato: 1, it_egg: 1 } },
  { id: 'dish_soup', need: { it_mushroom: 2, it_wheat: 1 } },
  { id: 'dish_spicyfries', need: { it_potato: 1, it_chili: 1 } },
  { id: 'dish_pancake', need: { it_wheat: 1, it_egg: 1, it_berry: 1 } },
];
const GEAR = {
  gear_spoon: { name: '木湯匙', slot: 'w', atk: 5, reach: 1.3, cd: .36, kb: 210, desc: '主廚的第一把武器' },
  gear_pan: { name: '平底鍋', slot: 'w', atk: 10, reach: 1.35, cd: .46, kb: 380, desc: '又重又痛，能把怪打飛', need: { it_ore: 5, it_wood: 2 } },
  gear_pin: { name: '桿麵棍', slot: 'w', atk: 7, reach: 1.8, cd: .28, kb: 170, desc: '揮得快、打得遠', need: { it_wood: 6, it_jelly: 3 } },
  gear_shield: { name: '鍋蓋盾', slot: 's', def: .3, desc: '受到的傷害減少 30%', need: { it_ore: 4, it_jelly: 4 } },
};
const COST = { till: 2, water: 1, attack: 1, spin: 4, dodge: 2, cook: 3, craft: 4 };
const MOBS = {
  mob_slime: { name: '布丁史萊姆', hp: 15, dmg: 8, r: 24, see: 5.5, coin: [3, 6], drop: [['it_egg', .75], ['it_jelly', .6]] },
  mob_mushroom: { name: '搗蛋蘑菇', hp: 20, dmg: 10, r: 24, see: 6.5, coin: [5, 9], drop: [['it_mushroom', 1], ['it_mushroom', .5]] },
  mob_chili: { name: '辣椒仔', hp: 26, dmg: 14, r: 22, see: 5.5, coin: [7, 12], drop: [['it_chili', 1], ['it_chili', .3]] },
  boss_toast: { name: '焦黑吐司王', hp: 170, dmg: 18, r: 56, see: 99, coin: [300, 300], drop: [['it_butter', 1]] },
};
const QUESTS = [
  { t: '到農地鋤地，播下 3 顆種子', k: 'sow', n: 3, gift: { coin: 30 } },
  { t: '幫剛種下的作物澆水', k: 'water', n: 3, gift: { it_egg: 2 } },
  { t: '到爐灶做 1 道料理', k: 'cook', n: 1, gift: { seed_tomato: 3 } },
  { t: '從右上角進森林，打倒 3 隻怪', k: 'kill', n: 3, gift: { coin: 50 } },
  { t: '17:00 後開店，送出 3 道料理', k: 'serve', n: 3, gift: { coin: 80 } },
  { t: '收集木材和礦石，在工坊做 1 件裝備', k: 'craft', n: 1, gift: { seed_berry: 2 } },
  { t: '收成 5 株作物', k: 'harvest', n: 5, gift: { dish_pancake: 1 } },
  { t: '打敗森林深處的焦黑吐司王', k: 'boss', n: 1, gift: { coin: 200 } },
];
const newSave = () => ({ v: 1, day: 1, min: DAY_START, st: 100, max: 100, coin: 120, inv: { seed_potato: 4, seed_wheat: 3, it_potato: 4 }, plots: {}, own: ['gear_spoon'], w: 'gear_spoon', s: null, q: 0, stat: {}, seed: 'seed_potato', opened: 0, buff: null, best: 0, sound: 1 });
