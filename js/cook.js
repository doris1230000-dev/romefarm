/* 料理系統：料理資料表、食材比對、料理圖鑑。要加新料理，在 DISHES 加一列、放一張 assets/art/<id>.png 就好 */
"use strict";
/* 食材代號 → 遊戲裡的物品 id */
const FOOD = { mushroom: 'it_mushroom', herb: 'it_herb', sweet_potato: 'it_potato', blueberry: 'it_berry', slime_gel: 'it_gel', wheat: 'it_wheat', cucumber: 'it_cucumber', tomato: 'it_tomato', egg: 'it_egg', milk: 'it_milk', strawberry: 'it_strawberry', corn: 'it_corn', pumpkin: 'it_pumpkin', radish: 'it_radish', apple: 'it_apple', peach: 'it_peach', cherry: 'it_cherry', orange: 'it_orange', honey: 'it_honey', duck_egg: 'it_duckegg', gold_egg: 'it_goldegg', honey_milk: 'it_honeymilk', dew: 'it_dew', truffle: 'it_truffle', glow_cap: 'it_cap', amber_honey: 'it_amber', root: 'it_root', wildberry: 'it_wildberry', frost_berry: 'it_iceberry', spring_water: 'it_spring', frost_moss: 'it_moss', kelp: 'it_kelp', sea_salt: 'it_salt' };
/* need 必要食材（各 1 份）、opt 可以多加的（成功率提高）、lv 難度、price 餐廳售價、hp／rp／full 恢復 HP／RP／飽食度、buff 效果（見 BUFFS）、bt 秒數。圖示是 assets/art/<id>.png */
const DISHES = [
  { id: 'dish_bakedpotato', name: '烤地瓜', need: ['sweet_potato'], opt: [], lv: 0, price: 45, hp: 30, rp: 25, full: 30 },
  { id: 'dish_soup', name: '奶油蘑菇湯', need: ['mushroom', 'wheat'], opt: ['herb', 'truffle', 'glow_cap'], lv: 1, price: 80, hp: 45, rp: 40, full: 35, buff: 'def', bt: 90 },
  { id: 'dish_toast', name: '藍莓果醬吐司', need: ['blueberry', 'wheat'], opt: ['wildberry', 'honey', 'amber_honey'], lv: 1, price: 88, hp: 38, rp: 50, full: 35, buff: 'spd', bt: 90 },
  { id: 'dish_garden', name: '田園蕃茄燉菜', need: ['tomato', 'mushroom', 'herb'], opt: ['cucumber', 'sweet_potato', 'root'], lv: 2, price: 118, hp: 75, rp: 50, full: 50, buff: 'atk', bt: 120 },
  { id: 'dish_salad', name: '爽脆小黃瓜沙拉', need: ['cucumber', 'tomato'], opt: ['herb', 'egg'], lv: 1, price: 75, hp: 42, rp: 34, full: 25, buff: 'spd', bt: 90 },
  { id: 'dish_tea', name: '草藥回春茶', need: ['herb'], opt: ['blueberry', 'honey', 'amber_honey', 'dew', 'spring_water', 'frost_moss'], lv: 0, price: 40, hp: 25, rp: 30, full: 5, buff: 'regen', bt: 90 },
  { id: 'dish_pie', name: '地瓜藍莓派', need: ['sweet_potato', 'blueberry', 'wheat'], opt: ['wildberry', 'egg', 'honey', 'amber_honey'], lv: 3, price: 145, hp: 70, rp: 80, full: 60, buff: 'spd', bt: 150 },
  { id: 'dish_jelly', name: '史萊姆果凍布丁', need: ['slime_gel', 'blueberry'], opt: ['dew', 'wildberry', 'frost_berry', 'spring_water'], lv: 2, price: 98, hp: 40, rp: 65, full: 25, buff: 'def', bt: 120 },
  { id: 'dish_pasta', name: '彈力蕃茄義大利麵', need: ['wheat', 'tomato', 'slime_gel'], opt: ['mushroom', 'herb'], lv: 3, price: 128, hp: 80, rp: 60, full: 65, buff: 'atk', bt: 150 },
  { id: 'dish_medley', name: '秘傳草藥燉肉風雜燴', need: ['slime_gel', 'herb', 'sweet_potato', 'mushroom'], opt: ['root'], lv: 4, price: 178, hp: 120, rp: 90, full: 80, buff: 'all', bt: 120 },
  { id: 'dish_skewer', name: '烤蘑菇串', need: ['mushroom'], opt: [], lv: 0, price: 42, hp: 28, rp: 22, full: 20 },
  { id: 'dish_tomatoegg', name: '蕃茄炒蛋', need: ['tomato', 'egg'], opt: ['duck_egg', 'gold_egg'], lv: 1, price: 80, hp: 50, rp: 45, full: 40 },
  { id: 'dish_mushegg', name: '蘑菇炒蛋', need: ['mushroom', 'egg'], opt: ['herb', 'duck_egg', 'truffle', 'glow_cap'], lv: 1, price: 78, hp: 48, rp: 40, full: 40 },
  { id: 'dish_stew', name: '蕃茄蘑菇燉鍋', need: ['tomato', 'mushroom'], opt: ['glow_cap', 'root'], lv: 1, price: 92, hp: 58, rp: 45, full: 45, buff: 'atk', bt: 90 },
  { id: 'dish_pancake', name: '藍莓鬆餅', need: ['wheat', 'egg', 'blueberry'], opt: ['wildberry', 'frost_berry', 'honey', 'amber_honey', 'gold_egg'], lv: 3, price: 135, hp: 70, rp: 70, full: 55, buff: 'spd', bt: 120 },
  { id: 'dish_corn', name: '炭烤玉米', need: ['corn'], opt: ['honey', 'amber_honey'], lv: 0, price: 62, hp: 38, rp: 26, full: 30 },
  { id: 'dish_strawmilk', name: '草莓牛奶', need: ['strawberry', 'milk'], opt: ['honey', 'amber_honey', 'honey_milk'], lv: 1, price: 115, hp: 45, rp: 65, full: 20, buff: 'regen', bt: 90 },
  { id: 'dish_radish', name: '蘿蔔蘑菇湯', need: ['radish', 'mushroom'], opt: ['herb', 'glow_cap', 'root'], lv: 1, price: 88, hp: 60, rp: 40, full: 40, buff: 'def', bt: 90 },
  { id: 'dish_orange', name: '橘子果凍', need: ['orange', 'slime_gel'], opt: ['cherry', 'peach', 'dew', 'honey', 'amber_honey'], lv: 2, price: 105, hp: 40, rp: 75, full: 25, buff: 'spd', bt: 120 },
  { id: 'dish_pumpkin', name: '南瓜濃湯', need: ['pumpkin', 'milk'], opt: ['mushroom', 'herb', 'honey_milk', 'truffle'], lv: 2, price: 210, hp: 95, rp: 75, full: 60, buff: 'def', bt: 150 },
  { id: 'dish_applepie', name: '蘋果派', need: ['apple', 'wheat', 'egg'], opt: ['milk', 'cherry', 'honey', 'amber_honey', 'gold_egg'], lv: 3, price: 165, hp: 80, rp: 85, full: 60, buff: 'atk', bt: 150 },
  { id: 'dish_truffle', name: '松露奶油麵', need: ['truffle', 'wheat', 'milk'], opt: ['mushroom', 'duck_egg', 'honey_milk'], lv: 3, price: 360, hp: 130, rp: 110, full: 70, buff: 'all', bt: 150 },
  { id: 'dish_strawcake', name: '草莓蛋糕', need: ['strawberry', 'wheat', 'egg', 'milk'], opt: [], lv: 3, price: 225, hp: 85, rp: 100, full: 50, buff: 'all', bt: 120 },
  { id: 'dish_custard', name: '焦糖布丁', need: ['egg', 'milk', 'honey'], opt: ['amber_honey', 'honey_milk', 'gold_egg', 'duck_egg'], lv: 2, price: 170, hp: 60, rp: 95, full: 30, buff: 'regen', bt: 120 },
  { id: 'dish_cookie', name: '蜂蜜餅乾', need: ['wheat', 'egg', 'honey'], opt: ['milk', 'gold_egg', 'duck_egg'], lv: 1, price: 130, hp: 45, rp: 60, full: 35, buff: 'spd', bt: 120 },
  { id: 'dish_pizza', name: '蕃茄蘑菇披薩', need: ['wheat', 'tomato', 'mushroom', 'milk'], opt: [], lv: 3, price: 190, hp: 110, rp: 60, full: 75, buff: 'atk', bt: 150 },
  { id: 'dish_icecream', name: '草莓冰淇淋', need: ['strawberry', 'milk', 'spring_water'], opt: ['cherry', 'honey', 'frost_berry', 'honey_milk'], lv: 2, price: 175, hp: 50, rp: 100, full: 20, buff: 'spd', bt: 150 },
  { id: 'dish_peachtart', name: '水蜜桃塔', need: ['peach', 'wheat', 'egg'], opt: ['milk', 'honey', 'amber_honey', 'gold_egg', 'duck_egg'], lv: 3, price: 170, hp: 75, rp: 90, full: 55, buff: 'regen', bt: 150 },
  { id: 'dish_pumpkinpie', name: '南瓜派', need: ['pumpkin', 'wheat', 'egg'], opt: ['milk', 'honey', 'amber_honey', 'gold_egg', 'duck_egg'], lv: 3, price: 245, hp: 105, rp: 85, full: 65, buff: 'def', bt: 180 },
  { id: 'dish_cheesecake', name: '櫻桃起司蛋糕', need: ['cherry', 'milk', 'egg'], opt: ['honey', 'strawberry', 'honey_milk', 'gold_egg'], lv: 3, price: 185, hp: 70, rp: 105, full: 45, buff: 'def', bt: 150 },
  { id: 'dish_cornbread', name: '玉米麵包', need: ['corn', 'wheat', 'milk'], opt: ['egg', 'honey', 'duck_egg'], lv: 2, price: 150, hp: 80, rp: 55, full: 60, buff: 'atk', bt: 120 },
  { id: 'dish_honeycake', name: '蜂蜜蛋糕', need: ['wheat', 'egg', 'amber_honey'], opt: ['milk', 'honey_milk', 'gold_egg', 'duck_egg'], lv: 4, price: 330, hp: 120, rp: 130, full: 60, buff: 'all', bt: 150 },
  { id: 'dish_radishcake', name: '香煎蘿蔔糕', need: ['radish', 'wheat'], opt: ['mushroom', 'egg'], lv: 1, price: 95, hp: 62, rp: 38, full: 50, buff: 'def', bt: 100 },
  { id: 'dish_cornsoup', name: '玉米濃湯', need: ['corn', 'milk'], opt: ['herb', 'honey_milk', 'truffle'], lv: 1, price: 125, hp: 70, rp: 60, full: 45, buff: 'regen', bt: 100 },
  { id: 'dish_hotpot', name: '暖冬蔬菜鍋', need: ['radish', 'corn', 'mushroom', 'tomato'], opt: [], lv: 3, price: 195, hp: 130, rp: 75, full: 80, buff: 'def', bt: 180 },
  { id: 'dish_gratin', name: '焗烤地瓜', need: ['sweet_potato', 'milk'], opt: ['egg', 'honey', 'honey_milk'], lv: 1, price: 120, hp: 65, rp: 60, full: 55, buff: 'atk', bt: 100 },
  { id: 'dish_sandwich', name: '小黃瓜蛋三明治', need: ['cucumber', 'wheat', 'egg'], opt: ['tomato', 'gold_egg', 'duck_egg'], lv: 1, price: 112, hp: 65, rp: 45, full: 55, buff: 'spd', bt: 120 },
  { id: 'dish_potatoball', name: '炸地瓜球', need: ['sweet_potato', 'wheat', 'honey'], opt: ['milk', 'amber_honey'], lv: 2, price: 128, hp: 60, rp: 65, full: 45, buff: 'spd', bt: 120 },
  { id: 'dish_cherrypie', name: '櫻桃派', need: ['cherry', 'wheat', 'egg'], opt: ['strawberry', 'honey', 'amber_honey', 'gold_egg', 'duck_egg'], lv: 3, price: 168, hp: 72, rp: 92, full: 55, buff: 'atk', bt: 150 },
  { id: 'dish_orangecake', name: '橘子蛋糕', need: ['orange', 'wheat', 'egg'], opt: ['milk', 'honey', 'amber_honey', 'gold_egg', 'duck_egg'], lv: 3, price: 170, hp: 70, rp: 95, full: 50, buff: 'regen', bt: 150 },
  { id: 'dish_smoothie', name: '蜜桃冰沙', need: ['peach', 'milk', 'spring_water'], opt: ['honey', 'honey_milk', 'frost_berry'], lv: 2, price: 172, hp: 50, rp: 100, full: 20, buff: 'spd', bt: 150 },
  { id: 'dish_fruittea', name: '鮮果茶', need: ['orange', 'apple', 'honey'], opt: ['cherry', 'peach', 'herb', 'spring_water'], lv: 2, price: 158, hp: 48, rp: 90, full: 10, buff: 'regen', bt: 150 },
  { id: 'dish_glowstew', name: '夜光菇燉湯', need: ['glow_cap', 'radish', 'herb'], opt: ['mushroom', 'root', 'truffle'], lv: 4, price: 340, hp: 150, rp: 110, full: 65, buff: 'all', bt: 150 },
  { id: 'dish_eggtart', name: '黃金蛋塔', need: ['gold_egg', 'wheat', 'milk'], opt: ['honey', 'amber_honey', 'honey_milk'], lv: 3, price: 380, hp: 125, rp: 125, full: 50, buff: 'all', bt: 150 },
  { id: 'dish_pannacotta', name: '莓果鮮奶酪', need: ['honey_milk', 'wildberry'], opt: ['strawberry', 'blueberry', 'frost_berry', 'honey'], lv: 2, price: 270, hp: 75, rp: 130, full: 25, buff: 'regen', bt: 150 },
  { id: 'dish_rootveg', name: '烤根菜拼盤', need: ['root', 'sweet_potato', 'radish'], opt: ['sea_salt', 'herb', 'pumpkin'], lv: 2, price: 190, hp: 115, rp: 65, full: 70, buff: 'def', bt: 150 },
  { id: 'dish_kelprice', name: '海帶飯糰', need: ['kelp', 'wheat', 'sea_salt'], opt: ['mushroom', 'cucumber'], lv: 1, price: 150, hp: 90, rp: 55, full: 65, buff: 'atk', bt: 120 },
  { id: 'dish_icebowl', name: '冰果雪花冰', need: ['frost_berry', 'milk', 'spring_water'], opt: ['blueberry', 'strawberry', 'honey', 'honey_milk'], lv: 4, price: 320, hp: 80, rp: 150, full: 25, buff: 'all', bt: 150 },
];
/* 失敗的東西：能吃但沒什麼用，不會出現在餐廳菜單 */
Object.assign(ITEMS, {
  dish_mystery: { name: '謎之料理', cat: '失敗品', sell: 1, hp: 5, full: 10 }, dish_fail: { name: '失敗料理', cat: '失敗品', sell: 1, hp: 3, full: 5 },
});
{
  const L = DISHES.map(d => { const { id, name, price, hp, rp, full, buff, bt } = d; ITEMS[id] = { name, cat: '料理', price, hp, rp, full, buff, bt }; return { id, need: Object.fromEntries(d.need.map(k => [FOOD[k], 1])), opt: d.opt.map(k => FOOD[k]), lv: d.lv }; });
  RECIPES.unshift(...L);
}
const COOK = {
  fallback: 'dish_mystery',      // 沒登記的組合會做出什麼；設成 null 就是什麼都沒有
  burnt: 'dish_fail',            // 登記過的料理煮失敗時得到的東西；同樣可以設成 null
  kinds: 4, max: 8,              // 一鍋最多幾種、最多幾份食材
  optUp: .12,                    // 每加一種可選食材，成功率提高多少
  /* 放進鍋子的食材 → 會做出什麼。順序無關；可以給陣列（可重複、可用代號）或 { 物品: 數量 }
     1. 種類剛好等於某道料理的必要食材　2. 必要食材都有，多出來的都在 opt 裡　3. 都不是 → fallback */
  match(pot) {
    const m = this.match0(pot); if (!m || m.r) return m; const src = {}; if (Array.isArray(pot)) pot.forEach(k => { k = FOOD[k] || k; src[k] = (src[k] || 0) + 1; }); else for (const k in pot) if (pot[k] > 0) src[FOOD[k] || k] = pot[k];
    /* 鴨蛋、黃金蛋、高品質鮮奶當成雞蛋、牛奶，各種換法都試試看 */
    const to = k => ALT.sub[k] || ALT.rich[k], L = Object.keys(src).filter(k => to(k) && !src[to(k)]); let best = null;
    for (let b = 1; b < 1 << L.length; b++) {
      const c = { ...src }, back = {}; let ok = 1; L.forEach((k, i) => { if (!(b >> i & 1)) return; const t = to(k); if (back[t]) ok = 0; back[t] = k; c[t] = c[k]; delete c[k]; }); const q = ok && this.match0(c); if (!q || !q.r || best && best.kinds >= q.kinds) continue;
      const use = {}; for (const k in q.use) use[back[k] || k] = q.use[k]; q.use = use; best = q;
    }
    return best || m;
  },
  match0(pot) {
    const c = {}, add = (k, n) => { k = FOOD[k] || k; if (n > 0) c[k] = (c[k] || 0) + n; }; if (Array.isArray(pot)) pot.forEach(k => add(k, 1)); else for (const k in pot) add(k, pot[k]);
    const ks = Object.keys(c); if (!ks.length) return null; let best = null;
    RECIPES.forEach(r => {
      if (r.brew) return; const N = Object.keys(r.need), extra = ks.filter(k => !r.need[k]); if (!N.every(k => c[k] >= r.need[k]) || !extra.every(k => (r.opt || []).includes(k))) return;
      if (!best || N.length > best.kinds) best = { id: r.id, r, kinds: N.length, extra, n: Math.min(...N.map(k => Math.floor(c[k] / r.need[k]))) };
    });
    if (!best) return { id: this.fallback, r: null, n: 1, extra: [], use: c };
    const use = {}; for (const k in best.r.need) use[k] = best.r.need[k] * best.n; best.extra.forEach(k => { use[k] = 1; }); best.use = use; return best;
  },
  /* 圖鑑：做過（或在餐廳端出去過）就解鎖 */
  known: id => !!(S.book && S.book[id]),
  learn(id, n = 1) { if (!DISHES.some(d => d.id === id)) return; const first = !S.book[id]; S.book[id] = (S.book[id] || 0) + n; if (first) UI.toast(`料理圖鑑新增：${ITEMS[id].name}`, 1); },
  /* 舊存檔：背包或賣過的料理算做過 */
  fix() { if (!S.book) S.book = {}; if (S.bv) return; S.bv = 1; for (const o of [S.inv, S.ship, S.box]) for (const k in o) if (DISHES.some(d => d.id === k)) S.book[k] = S.book[k] || o[k]; },
};
