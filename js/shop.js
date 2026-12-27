/* 斜角房間（餐廳、家）：房間座標、可以買來擺放的家具、佈置模式 */
"use strict";
/* 房間用斜角地磚當格子：u 往右下、v 往左下，一格一塊磚。人物走位照樣用畫面座標 */
const ROOMS = {
  /* n 格數；fixed 不能擺東西的格子；door 大門前要留空；in 進門站的位置；must 一定要走得到的地方 */
  shop: { id: 'shop', k: 1.5, ox: 20, oy: 20, x: 558.6, y: 149.85, a: 34, b: 17.17, n: 15, fixed: [[0, 0, 9, 6], [2, 6, 2, 1], [0, 6, 2, 3], [11, 0, 2, 2]], door: [13, 8, 3, 3], in: [14.3, 9.2], must: [3, 6.6], list: () => S.room },
  home: { id: 'home', k: .6, ox: 20, oy: 20, x: 961, y: 457, a: 80, b: 40, n: 11, fixed: [[0, 4, 3, 1], [6, 0, 1, 5], [9, 5, 2, 1]], door: [6, 9, 2, 2], in: [7.1, 10.2], list: () => S.home,
    /* 牆面不能掛的地方：[哪面牆, 從, 到, 這段最高能掛到哪]（柱子、窗戶、橫樑） */
    wall: [[0, 4.4, 5.1, 0], [0, 3.2, 4.5, 150], [1, 1.95, 4.7, 0], [1, 4.6, 5.8, 150], [1, 5.7, 6.5, 0]], z0: 76, z1: 200 },
};
let RM = ROOMS.shop; const cu = () => RM.a * RM.k, RL = () => RM.list();        // 現在在哪個房間、那個房間擺了什麼
const XY = (u, v) => ({ x: (RM.x + (u - v) * RM.a) * RM.k + RM.ox, y: (RM.y + (u + v) * RM.b) * RM.k + RM.oy });
const UV = (x, y) => { const p = (x - RM.ox) / RM.k - RM.x, q = (y - RM.oy) / RM.k - RM.y; return { u: (p / RM.a + q / RM.b) / 2, v: (q / RM.b - p / RM.a) / 2 }; };
/* s 是圖片縮放，w×h 是佔幾格，c 是氣氛分數 */
const FURN = {
  table_red: { n: '紅格桌', t: 'seat', g: 'table', cost: 220, s: 1.12, w: 2, h: 2, c: 2 }, table_lamp: { n: '燭台桌', t: 'seat', g: 'table', cost: 260, s: 1.12, w: 2, h: 2, c: 3 },
  chair_red: { n: '紅墊椅', t: 'seat', g: 'chair', cost: 70, s: .68, w: 1, h: 1, c: 0 }, chair_green: { n: '綠墊椅', t: 'seat', g: 'chair', cost: 70, s: .7, w: 1, h: 1, c: 0 }, chair_blue: { n: '藍墊椅', t: 'seat', g: 'chair', cost: 70, s: .7, w: 1, h: 1, c: 0 }, chair_white: { n: '白墊椅', t: 'seat', g: 'chair', cost: 70, s: .73, w: 1, h: 1, c: 0 },
  stool_red: { n: '紅圓凳', t: 'seat', g: 'chair', cost: 45, s: .78, w: 1, h: 1, c: 0 }, stool_blue: { n: '藍圓凳', t: 'seat', g: 'chair', cost: 45, s: .78, w: 1, h: 1, c: 0 },
  planter: { n: '花台隔欄', t: 'deco', cost: 150, s: 1.08, w: 3, h: 1, c: 4 }, flowerbox: { n: '花箱', t: 'deco', cost: 110, s: .84, w: 1, h: 1, c: 3 }, veggie: { n: '香草箱', t: 'deco', cost: 130, s: .9, w: 2, h: 1, c: 3 },
  plant: { n: '大盆栽', t: 'deco', cost: 60, s: .9, w: 1, h: 1, c: 2 }, plant2: { n: '開花盆栽', t: 'deco', cost: 70, s: .85, w: 1, h: 1, c: 2 }, plant3: { n: '小盆栽', t: 'deco', cost: 50, s: .8, w: 1, h: 1, c: 1 },
  sign: { n: '黑板菜單', t: 'deco', cost: 90, s: .82, w: 1, h: 1, c: 2 }, lamp: { n: '木柱路燈', t: 'deco', cost: 180, s: .95, w: 1, h: 1, c: 4 }, banner: { n: '旗幟燈柱', t: 'deco', cost: 220, s: .92, w: 1, h: 1, c: 5, ox: .33 },
  barrel: { n: '木桶', t: 'deco', cost: 80, s: .9, w: 1, h: 1, c: 1 }, cask: { n: '酒桶', t: 'deco', cost: 160, s: .95, w: 1, h: 1, c: 3 }, winerack: { n: '酒架', t: 'deco', cost: 260, s: .95, w: 1, h: 1, c: 5 }, winebar: { n: '酒水台', t: 'deco', cost: 380, s: 1.05, w: 2, h: 2, c: 7 },
  shelf: { n: '高餐櫃', t: 'deco', cost: 240, s: .92, w: 2, h: 1, c: 4 }, hutch: { n: '大餐櫃', t: 'deco', cost: 320, s: 1, w: 3, h: 1, c: 6 }, jars: { n: '果醬架', t: 'deco', cost: 160, s: .9, w: 2, h: 1, c: 3 }, bread: { n: '麵包桌', t: 'deco', cost: 200, s: .98, w: 2, h: 1, c: 4 }, cakes: { n: '蛋糕櫃', t: 'deco', cost: 420, s: .95, w: 2, h: 1, c: 8 },
  oven: { n: '石窯', t: 'deco', cost: 600, s: 1.08, w: 2, h: 2, c: 10 }, desk: { n: '接待櫃台', t: 'deco', cost: 150, s: .84, w: 1, h: 1, c: 2 }, crate_apple: { n: '蔬果箱', t: 'deco', cost: 50, s: .98, w: 1, h: 1, c: 1 }, crate_orange: { n: '橘子箱', t: 'deco', cost: 50, s: .98, w: 1, h: 1, c: 1 },
  /* 餐廳的高級家具（lux），圖在 furn2 */
  l_table: { n: '花瓶白桌', t: 'seat', g: 'table', lux: 1, cost: 900, s: .94, w: 2, h: 2, c: 8 }, l_candle: { n: '燭光白桌', t: 'seat', g: 'table', lux: 1, cost: 1100, s: .94, w: 2, h: 2, c: 10 },
  l_chair: { n: '酒紅雕花椅', t: 'seat', g: 'chair', lux: 1, cost: 320, s: .87, w: 1, h: 1, c: 1, bk: 'l_chair_back' }, l_chairg: { n: '墨綠雕花椅', t: 'seat', g: 'chair', lux: 1, cost: 320, s: .87, w: 1, h: 1, c: 1, bk: 'l_chairg_back' },
  l_planter: { n: '雕花花台', t: 'deco', lux: 1, cost: 700, s: 1.04, w: 1, h: 3, c: 10 }, l_desk: { n: '雕花接待台', t: 'deco', lux: 1, cost: 650, s: .88, w: 1, h: 1, c: 7 }, l_sofa: { n: '酒紅等候椅', t: 'deco', lux: 1, cost: 900, s: 1, w: 1, h: 2, c: 9 }, l_sign: { n: '立式菜單板', t: 'deco', lux: 1, cost: 360, s: .92, w: 1, h: 1, c: 5 },
  l_bar: { n: '啤酒吧台', t: 'deco', lux: 1, cost: 1800, s: .94, w: 2, h: 2, c: 14 }, l_cake: { n: '金框甜點櫃', t: 'deco', lux: 1, cost: 2000, s: .88, w: 1, h: 2, c: 16 }, l_oven: { n: '紅磚烤窯', t: 'deco', lux: 1, cost: 1600, s: 1.1, w: 2, h: 2, c: 14 }, l_prep: { n: '備料長桌', t: 'deco', lux: 1, cost: 800, s: .7, w: 2, h: 1, c: 8 },
  l_leaf: { n: '青花瓷盆栽', t: 'deco', lux: 1, cost: 300, s: 1, w: 1, h: 1, c: 5 }, l_orchid: { n: '蝴蝶蘭', t: 'deco', lux: 1, cost: 420, s: 1, w: 1, h: 1, c: 6 }, l_palm: { n: '大棕櫚盆栽', t: 'deco', lux: 1, cost: 380, s: 1, w: 1, h: 1, c: 6 }, l_rug: { n: '酒紅宮廷地毯', t: 'rug', lux: 1, cost: 1000, s: .72, w: 2, h: 3, c: 10 },
  /* 海風系列（圖在 furn3） */
  s_table: { n: '海風花瓶桌', t: 'seat', g: 'table', cost: 460, s: 1.08, w: 2, h: 2, c: 5 }, s_candle: { n: '海風燭光桌', t: 'seat', g: 'table', cost: 540, s: 1.08, w: 2, h: 2, c: 6 }, s_dine: { n: '海風餐盤桌', t: 'seat', g: 'table', cost: 500, s: 1.08, w: 2, h: 2, c: 5 },
  s_chair: { n: '海風木椅', t: 'seat', g: 'chair', cost: 150, s: .95, w: 1, h: 1, c: 1, bk: 's_chair_back' },
  s_planter: { n: '海風花台', t: 'deco', cost: 320, s: 1.3, w: 2, h: 1, c: 5 }, s_fence: { n: '木板隔欄', t: 'deco', cost: 180, s: 1.2, w: 2, h: 1, c: 3 }, s_desk: { n: '海風接待台', t: 'deco', cost: 360, s: .84, w: 1, h: 1, c: 5 }, s_bench: { n: '木製長椅', t: 'deco', cost: 380, s: 1.15, w: 1, h: 2, c: 5 },
  s_cask: { n: '橡木酒桶', t: 'deco', cost: 260, s: .95, w: 1, h: 1, c: 4 }, s_wine: { n: '酒瓶木桶', t: 'deco', cost: 300, s: 1.05, w: 1, h: 1, c: 5 }, s_bread: { n: '麵包籃', t: 'deco', cost: 160, s: 1.05, w: 1, h: 1, c: 3 }, s_cake: { n: '海風蛋糕櫃', t: 'deco', cost: 1100, s: 1, w: 1, h: 2, c: 12 },
  s_prep: { n: '海風備料桌', t: 'deco', cost: 520, s: .88, w: 2, h: 1, c: 6 }, s_side: { n: '碗盤小餐台', t: 'deco', cost: 480, s: 1.1, w: 1, h: 2, c: 6 }, s_mat: { n: '藍條紋小地毯', t: 'rug', cost: 180, s: .97, w: 1, h: 2, c: 3 }, s_rug: { n: '藍條紋大地毯', t: 'rug', cost: 420, s: 1.07, w: 2, h: 3, c: 6 },
  s_port: { n: '黃銅舷窗', t: 'wall', home: 1, side: 0, cost: 360, s: 1.05, c: 6 }, s_net: { n: '漁網掛飾', t: 'wall', home: 1, side: 0, cost: 240, s: .9, c: 5 }, s_pans: { n: '紅銅鍋架', t: 'wall', home: 1, side: 1, cost: 260, s: 1, c: 5 }, s_uten: { n: '罐子層架', t: 'wall', home: 1, side: 0, cost: 280, s: 1, c: 5 },
  /* 森林系列（圖在 furn4） */
  g_table: { n: '森林花瓶桌', t: 'seat', g: 'table', cost: 460, s: 1, w: 2, h: 2, c: 5 }, g_candle: { n: '森林燭光桌', t: 'seat', g: 'table', cost: 540, s: 1, w: 2, h: 2, c: 6 }, g_dine: { n: '森林餐盤桌', t: 'seat', g: 'table', cost: 500, s: 1, w: 2, h: 2, c: 5 },
  g_chair: { n: '綠葉木椅', t: 'seat', g: 'chair', cost: 150, s: .93, w: 1, h: 1, c: 1, bk: 'g_chair_back' }, g_log: { n: '樹幹花台', t: 'deco', cost: 360, s: 1, w: 2, h: 1, c: 6 }, g_bench: { n: '樹枝長椅', t: 'deco', cost: 380, s: 1.05, w: 1, h: 2, c: 5 },
  g_desk: { n: '藤蔓接待台', t: 'deco', cost: 360, s: .88, w: 1, h: 1, c: 5 }, g_fern: { n: '蕨類盆栽', t: 'deco', cost: 120, s: 1, w: 1, h: 1, c: 3 }, g_mat: { n: '苔色地毯', t: 'rug', cost: 180, s: .95, w: 1, h: 2, c: 3 }, g_glass: { n: '樹葉彩繪窗', t: 'wall', home: 1, side: 0, cost: 420, s: 1.05, c: 7 },
  /* 星月系列（圖在 furn5） */
  m_candle: { n: '星月燭光桌', t: 'seat', g: 'table', cost: 620, s: .95, w: 2, h: 2, c: 7 }, m_map: { n: '星圖桌', t: 'seat', g: 'table', cost: 680, s: .95, w: 2, h: 2, c: 7 }, m_dine: { n: '星月燭台桌', t: 'seat', g: 'table', cost: 620, s: .95, w: 2, h: 2, c: 7 },
  m_chair: { n: '星月雕花椅', t: 'seat', g: 'chair', cost: 180, s: .95, w: 1, h: 1, c: 1, bk: 'm_chair_back' }, m_planter: { n: '星燈花台', t: 'deco', cost: 460, s: .97, w: 1, h: 3, c: 8 }, m_shelf: { n: '魔法書櫃', t: 'deco', cost: 900, s: .72, w: 1, h: 2, c: 12 },
  m_desk: { n: '星紋接待台', t: 'deco', cost: 420, s: .74, w: 1, h: 1, c: 6 }, m_bench: { n: '深色長椅', t: 'deco', cost: 400, s: .95, w: 1, h: 2, c: 5 }, m_palm: { n: '長葉盆栽', t: 'deco', cost: 120, s: 1, w: 1, h: 1, c: 3 },
  m_rug: { n: '太陽紋地毯', t: 'rug', cost: 520, s: .78, w: 3, h: 2, c: 8 }, m_mat: { n: '月亮小地毯', t: 'rug', cost: 220, s: .78, w: 1, h: 2, c: 4 },
  m_window: { n: '星空彩繪窗', t: 'wall', home: 1, side: 0, cost: 480, s: .95, c: 8 }, m_book: { n: '書本鍋具架', t: 'wall', home: 1, side: 1, cost: 300, s: .9, c: 5 }, m_tome: { n: '魔法書架', t: 'wall', home: 1, side: 1, cost: 280, s: .95, c: 5 },
  /* 家裡用的（home），t：hf 家具、hk 廚房、hd 擺飾、wall 掛牆上（side 原圖是哪一面牆）；act 點了會做什麼 */
  h_bed: { n: '木床', t: 'hf', home: 1, cost: 500, s: 1.1, w: 2, h: 3, c: 10, act: 'sleep', r: 2 }, h_sofa: { n: '雙人沙發', t: 'hf', home: 1, cost: 320, s: .95, w: 1, h: 2, c: 7, act: 'rest', r: 1.6 }, h_dine: { n: '餐桌椅', t: 'hf', home: 1, cost: 280, s: 1.1, w: 2, h: 2, c: 6 },
  h_arm: { n: '單人沙發', t: 'hf', home: 1, cost: 200, s: .9, w: 1, h: 1, c: 5, act: 'rest', r: 1.4 }, h_tea: { n: '茶几', t: 'hf', home: 1, cost: 140, s: 1, w: 1, h: 2, c: 4 }, h_desk: { n: '書桌', t: 'hf', home: 1, cost: 260, s: .88, w: 1, h: 2, c: 6 }, e_chair: { n: '會晃的椅子', t: 'hf', home: 1, gift: 1, cost: 0, s: .95, w: 1, h: 1, c: 15, act: 'rest', r: 1.4 }, h_chair: { n: '木椅', t: 'hf', home: 1, cost: 60, s: .95, w: 1, h: 1, c: 1 },
  /* 競技場的獎盃：贏了才有 */
  cup1: { n: '銅盃', t: 'hd', home: 1, gift: 1, keep: 1, cost: 0, s: .42, w: 1, h: 1, c: 8 }, cup2: { n: '銀盃', t: 'hd', home: 1, gift: 1, keep: 1, cost: 0, s: .42, w: 1, h: 1, c: 12 }, cup3: { n: '金盃', t: 'hd', home: 1, gift: 1, keep: 1, cost: 0, s: .42, w: 1, h: 1, c: 18 },
  h_crib: { n: '搖籃', t: 'hf', home: 1, gift: 1, keep: 1, cost: 0, s: .52, w: 2, h: 2, c: 10, act: 'baby', r: 1.9 },
  h_robe: { n: '衣櫃', t: 'hf', home: 1, cost: 300, s: 1.12, w: 1, h: 2, c: 5 }, h_night: { n: '床頭櫃', t: 'hf', home: 1, cost: 120, s: 1, w: 1, h: 1, c: 4 }, h_books: { n: '書櫃', t: 'hf', home: 1, cost: 220, s: 1.1, w: 1, h: 2, c: 5, act: 'book', r: 1.6 },
  h_stove: { n: '鑄鐵爐', t: 'hk', home: 1, cost: 380, s: .9, w: 1, h: 1, c: 6, act: 'cook', r: 1.4 }, h_counter: { n: '料理台', t: 'hk', home: 1, cost: 300, s: .92, w: 1, h: 2, c: 5, act: 'cook', r: 1.6 },
  h_fire: { n: '石砌壁爐', t: 'hd', home: 1, cost: 800, s: 1, w: 1, h: 2, c: 12 }, h_logs: { n: '柴堆', t: 'hd', home: 1, cost: 50, s: .9, w: 1, h: 1, c: 1 }, h_fern: { n: '大蕨盆栽', t: 'hd', home: 1, cost: 70, s: 1, w: 1, h: 1, c: 2 }, h_fern2: { n: '小蕨盆栽', t: 'hd', home: 1, cost: 60, s: 1, w: 1, h: 1, c: 2 }, h_leaf: { n: '高葉盆栽', t: 'hd', home: 1, cost: 70, s: 1, w: 1, h: 1, c: 2 }, h_leaf2: { n: '綠葉盆栽', t: 'hd', home: 1, cost: 60, s: 1, w: 1, h: 1, c: 2 },
  h_bag: { n: '旅行背包', t: 'hd', home: 1, cost: 80, s: .85, w: 1, h: 1, c: 2 }, h_basket: { n: '紙卷籃', t: 'hd', home: 1, cost: 50, s: 1, w: 1, h: 1, c: 1 }, h_pot: { n: '陶罐', t: 'hd', home: 1, cost: 50, s: 1, w: 1, h: 1, c: 1 },
  h_shelf: { n: '雙層架', t: 'wall', home: 1, side: 0, cost: 160, s: .9, c: 4 }, h_pans: { n: '鍋具掛架', t: 'wall', home: 1, side: 0, cost: 120, s: .9, c: 3 }, h_plank: { n: '單層板', t: 'wall', home: 1, side: 0, cost: 60, s: .9, c: 1 }, h_tap: { n: '織布掛飾', t: 'wall', home: 1, side: 1, cost: 90, s: 1, c: 3 }, h_paint: { n: '風景畫', t: 'wall', home: 1, side: 1, cost: 220, s: 1.05, c: 6 }, h_lamp: { n: '壁燈', t: 'wall', home: 1, side: 1, cost: 130, s: 1, c: 4 },
  h_rug: { n: '織紋地毯', t: 'rug', home: 1, cost: 220, s: 1.2, w: 2, h: 3, c: 6 }, h_mat: { n: '門墊', t: 'rug', home: 1, cost: 60, s: .95, w: 1, h: 2, c: 1 },
  /* 高級家具（lux），圖在 homefurn2 */
  x_bed: { n: '貴族雙人床', t: 'hf', home: 1, lux: 1, cost: 2800, s: .83, w: 3, h: 2, c: 20, act: 'sleep', r: 2 }, x_sofa: { n: '酒紅絨布沙發', t: 'hf', home: 1, lux: 1, cost: 1600, s: .7, w: 1, h: 2, c: 13, act: 'rest', r: 1.6 }, x_arm: { n: '墨綠高背椅', t: 'hf', home: 1, lux: 1, cost: 950, s: .75, w: 1, h: 1, c: 9, act: 'rest', r: 1.4 }, x_dine: { n: '燭光餐桌', t: 'hf', home: 1, lux: 1, cost: 1500, s: .82, w: 2, h: 2, c: 12 },
  x_tea: { n: '雕花茶几', t: 'hf', home: 1, lux: 1, cost: 720, s: .76, w: 1, h: 2, c: 8 }, x_desk: { n: '船長書桌', t: 'hf', home: 1, lux: 1, cost: 1300, s: .72, w: 1, h: 2, c: 12 }, x_robe: { n: '雕花衣櫃', t: 'hf', home: 1, lux: 1, cost: 1400, s: .9, w: 1, h: 2, c: 10 }, x_night: { n: '檯燈床頭櫃', t: 'hf', home: 1, lux: 1, cost: 620, s: .8, w: 1, h: 1, c: 8 }, x_books: { n: '桃木書櫃', t: 'hf', home: 1, lux: 1, cost: 1100, s: .83, w: 1, h: 2, c: 10, act: 'book', r: 1.6 },
  x_stove: { n: '黑鐵大爐', t: 'hk', home: 1, lux: 1, cost: 1700, s: .8, w: 1, h: 1, c: 12, act: 'cook', r: 1.4 }, x_counter: { n: '大理石料理台', t: 'hk', home: 1, lux: 1, cost: 1400, s: .84, w: 1, h: 2, c: 10, act: 'cook', r: 1.6 },
  l_range: { n: '銅鍋雙爐大灶', t: 'hk', home: 1, lux: 1, cost: 2200, s: .7, w: 1, h: 2, c: 14, act: 'cook', r: 1.6 },
  x_fire: { n: '大理石壁爐', t: 'hd', home: 1, lux: 1, cost: 3600, s: .74, w: 1, h: 3, c: 24 }, x_plants: { n: '溫室盆栽組', t: 'hd', home: 1, lux: 1, cost: 560, s: .78, w: 2, h: 2, c: 7 },
  x_shelf: { n: '玻璃瓶層架', t: 'wall', home: 1, lux: 1, side: 0, cost: 640, s: .8, c: 8 }, x_paint: { n: '金框風景畫', t: 'wall', home: 1, lux: 1, side: 0, cost: 900, s: .95, c: 11 }, x_mini: { n: '金框小畫', t: 'wall', home: 1, lux: 1, side: 0, cost: 420, s: .95, c: 6 }, x_pans: { n: '鑄鐵鍋具架', t: 'wall', home: 1, lux: 1, side: 1, cost: 380, s: .85, c: 6 }, x_herbs: { n: '乾燥花草', t: 'wall', home: 1, lux: 1, side: 0, cost: 300, s: .85, c: 5 },
  x_rug: { n: '宮廷地毯', t: 'rug', home: 1, lux: 1, cost: 1200, s: .74, w: 3, h: 2, c: 12 },
  /* 雪屋家具（homefurn3）、遺跡小物（homefurn4） */
  y_bed: { n: '拼布雙人床', t: 'hf', home: 1, lux: 1, cost: 2600, s: .8, w: 3, h: 2, c: 19, act: 'sleep', r: 2 }, y_sofa: { n: '毛毯紅沙發', t: 'hf', home: 1, lux: 1, cost: 1500, s: .72, w: 1, h: 2, c: 12, act: 'rest', r: 1.6 }, y_arm: { n: '藍絨單人椅', t: 'hf', home: 1, lux: 1, cost: 900, s: .65, w: 1, h: 1, c: 8, act: 'rest', r: 1.4 }, y_dine: { n: '冬夜餐桌', t: 'hf', home: 1, lux: 1, cost: 1600, s: .7, w: 2, h: 2, c: 13 },
  y_tea: { n: '熱茶小桌', t: 'hf', home: 1, lux: 1, cost: 700, s: .69, w: 2, h: 1, c: 8 }, y_desk: { n: '雪屋書桌', t: 'hf', home: 1, lux: 1, cost: 1200, s: .72, w: 1, h: 2, c: 11 }, y_robe: { n: '花瓶衣櫃', t: 'hf', home: 1, lux: 1, cost: 1300, s: .78, w: 1, h: 2, c: 10 }, y_night: { n: '提燈床頭櫃', t: 'hf', home: 1, lux: 1, cost: 600, s: .8, w: 1, h: 1, c: 7 }, y_books: { n: '矮書櫃', t: 'hf', home: 1, lux: 1, cost: 1000, s: .85, w: 1, h: 2, c: 9, act: 'book', r: 1.6 },
  y_stove: { n: '煙囪鐵爐', t: 'hk', home: 1, lux: 1, cost: 1600, s: .8, w: 1, h: 1, c: 12, act: 'cook', r: 1.4 }, y_counter: { n: '烘焙料理台', t: 'hk', home: 1, lux: 1, cost: 1300, s: .75, w: 1, h: 2, c: 10, act: 'cook', r: 1.6 }, y_fire: { n: '松枝石壁爐', t: 'hd', home: 1, lux: 1, cost: 3400, s: .8, w: 1, h: 3, c: 23 }, y_plant: { n: '松果盆栽', t: 'hd', home: 1, lux: 1, cost: 260, s: .95, w: 1, h: 1, c: 4 }, y_logs: { n: '柴堆', t: 'hd', home: 1, lux: 1, cost: 220, s: .85, w: 1, h: 1, c: 4 }, y_pot: { n: '仙人掌陶甕', t: 'hd', home: 1, lux: 1, cost: 180, s: .75, w: 1, h: 1, c: 3 }, y_bag: { n: '旅行背包', t: 'hd', home: 1, lux: 1, cost: 240, s: .75, w: 1, h: 1, c: 4 },
  y_shelf: { n: '果醬層架', t: 'wall', home: 1, lux: 1, cost: 620, s: .75, side: 0, c: 8 }, y_uten: { n: '廚具掛架', t: 'wall', home: 1, lux: 1, cost: 340, s: .8, side: 0, c: 5 }, y_herbs: { n: '風乾香草', t: 'wall', home: 1, lux: 1, cost: 280, s: .85, side: 0, c: 5 }, y_pans: { n: '平底鍋掛架', t: 'wall', home: 1, lux: 1, cost: 340, s: .85, side: 1, c: 5 }, y_paint: { n: '雪景畫', t: 'wall', home: 1, lux: 1, cost: 880, s: .95, side: 1, c: 11 },
  y_wreath: { n: '松枝花圈', t: 'wall', home: 1, lux: 1, cost: 420, s: .8, side: 1, c: 7 }, y_lamp: { n: '雪屋提燈', t: 'wall', home: 1, lux: 1, cost: 320, s: .8, side: 0, c: 5 }, y_pine: { n: '松枝提燈', t: 'wall', home: 1, lux: 1, cost: 360, s: .8, side: 1, c: 6 }, y_window: { n: '結霜小窗', t: 'wall', home: 1, lux: 1, cost: 700, s: .65, side: 0, c: 9 }, y_rug: { n: '雪屋紅毯', t: 'rug', home: 1, lux: 1, cost: 900, s: .7, w: 1, h: 2, c: 9 }, y_mat: { n: '花紋腳踏墊', t: 'rug', home: 1, lux: 1, cost: 260, s: 1, w: 2, h: 1, c: 4 },
  z_torch: { n: '遺跡火把', t: 'wall', home: 1, lux: 1, cost: 420, s: .8, side: 0, c: 7 }, z_lamp: { n: '古鐵提燈', t: 'wall', home: 1, lux: 1, cost: 360, s: .8, side: 1, c: 6 }, z_flag: { n: '遺跡旗幟', t: 'wall', home: 1, lux: 1, cost: 480, s: .8, side: 1, c: 7 }, z_urn: { n: '雙耳古甕', t: 'hd', home: 1, lux: 1, cost: 320, s: .8, w: 1, h: 1, c: 5 },
  rug_red: { n: '紅地毯', t: 'rug', cost: 180, s: 1.2, w: 3, h: 2, c: 4 }, rug_big: { n: '大花地毯', t: 'rug', cost: 260, s: 1.02, w: 2, h: 4, c: 6 }, rug_small: { n: '方地毯', t: 'rug', cost: 120, s: 1.55, w: 2, h: 2, c: 3 }, rug_tan: { n: '米色地毯', t: 'rug', cost: 150, s: 1.45, w: 3, h: 2, c: 3 },
};
const sumC = L => { const n = {}; return (L || []).reduce((a, f) => { n[f.k] = (n[f.k] || 0) + 1; return a + (n[f.k] <= 3 ? FURN[f.k].c : 0); }, 0); };   // 同一種最多算三件
/* 家的牆壁和地板：買了就一直有，隨時可以換。t：wa 牆、fl 地板、rm 整間餐廳 */
const SKIN = {
  r0: { n: '木造餐廳', t: 'rm', c: 0 }, rl: { n: '貴族餐廳', t: 'rm', cost: 15000, c: 20, f: ['room2', 'counter2', 'island2', 'hatch2'], z: '2', at: [521, 183, 362, 185, 446, 235] }, rs: { n: '海風餐廳', t: 'rm', cost: 12000, c: 18, f: ['room3', 'counter3', 'island3', 'hatch3'], z: '3', at: [521, 183, 364, 183, 439, 240] }, rf: { n: '森林餐廳', t: 'rm', cost: 12000, c: 18, f: ['room4', 'counter4', 'island4', 'hatch4'], z: '4', at: [521, 183, 364, 183, 439, 240] }, rm: { n: '星月餐廳', t: 'rm', cost: 14000, c: 20, f: ['room5', 'counter5', 'island5', 'hatch5'], z: '5', at: [521, 183, 364, 183, 439, 240] },
  w0: { n: '灰泥木板牆', t: 'wa', c: 0 }, wa: { n: '金紋壁紙牆', t: 'wa', cost: 6000, c: 25, f: ['home_a', 'hq1', 'hq2', 'hq3'] }, wb: { n: '白底鑲金牆', t: 'wa', cost: 9000, c: 35, f: ['home_b', 'hq1', 'hq2', 'hq3'] },
  wc: { n: '雪屋木板牆', t: 'wa', cost: 8000, c: 32, f: ['home_c', 'hr1', 'hr2', 'hr3'], at: [580, 553, 1047, 475, 1252, 894] }, wd: { n: '遺跡石牆', t: 'wa', cost: 8500, c: 33, f: ['home_d', 'hs1', 'hs2', 'hs3'], at: [580, 552, 1047, 478, 1252, 894] },
  f0: { n: '原木地板', t: 'fl', c: 0 }, fw: { n: '人字拼木地板', t: 'fl', cost: 4500, c: 20, f: ['floor_w'] }, fm: { n: '大理石地磚', t: 'fl', cost: 7500, c: 30, f: ['floor_m'] }, fo: { n: '淺橡木地板', t: 'fl', cost: 5000, c: 22, f: ['floor_o'] }, fr: { n: '符文石板地', t: 'fl', cost: 7000, c: 28, f: ['floor_r'] },
};
const skinOn = t => { const k = (S.skin || {})[t]; return SKIN[k] ? k : { wa: 'w0', fl: 'f0', rm: 'r0' }[t]; }, skinHas = k => !SKIN[k].cost || (S.skins || []).includes(k);
/* 大張的裝潢圖用到才載入，手機比較省記憶體 */
async function skinLoad(k) { const L = (SKIN[k].f || []).filter(f => !ART['r_' + f]); await Promise.all(L.map(async f => { const p = await loadImg('assets/shop/' + f + '.webp'); if (p) { ART['r_' + f] = cut(p, [0, 0, p.width, p.height]); DEFS['r_' + f] = { s: 1, res: 1 }; } })); return (SKIN[k].f || []).every(f => ART['r_' + f]); }
const maxTable = () => starOf() >= 8 ? 12 : 9, charm = () => sumC(S.room) + SKIN[skinOn('rm')].c, cozy = () => sumC(S.home) + SKIN[skinOn('wa')].c + SKIN[skinOn('fl')].c, restOf = () => Math.min(25, Math.floor(cozy() / 5));   // 舒適度：睡醒後整天少耗幾 % RP
const flat = k => FURN[k].t === 'rug' || FURN[k].t === 'wall';
const foot = f => { const D = FURN[f.k]; return f.f && D.g !== 'chair' ? [D.h, D.w] : [D.w, D.h]; };
/* 一開始只有兩張桌子（各配兩張椅子），其他都要到家具行買 */
function firstRoom(n) {
  const L = [], t = (k, u, v, ...c) => { L.push({ k, u, v }); c.forEach(([a, b]) => L.push({ k: 'chair_' + (k === 'table_red' ? 'red' : 'white'), u: a, v: b })); };
  [['table_red', 3, 9, [2, 9], [4, 8]], ['table_lamp', 8, 9, [7, 9], [9, 8]], ['table_red', 10, 3, [9, 3], [11, 2]], ['table_lamp', 3, 13, [2, 13], [4, 12]]].slice(0, n).forEach(a => t(...a)); return L;
}
/* 家裡一開始只有床、沙發、餐桌椅 */
const firstHome = () => [{ k: 'h_bed', u: 8, v: 0 }, { k: 'h_dine', u: 2, v: 1 }, { k: 'h_sofa', u: 0, v: 7 }];
/* 舊存檔整理：家具原本誤放在出荷箱的欄位，搬到自己的倉庫；上一版免費送的東西收回，只留兩桌（買過的都保留） */
function roomFix() {
  S.furn = S.furn || {}; for (const k in S.box) if (FURN[k]) { S.furn[k] = (S.furn[k] || 0) + S.box[k]; delete S.box[k]; } for (const k in S.ship) if (FURN[k]) delete S.ship[k];
  if (!S.home) S.home = firstHome(); if (S.rv === 2) return; S.rv = 2; if (!S.room) { S.room = firstRoom(2 + clamp((S.tables || 4) - 4, 0, 2)); return; }
  /* 免費的排在前面、買的在後面，所以收回的是前面那幾件 */
  const drop = (k, nth, near) => { if (S.furn[k]) { if (!--S.furn[k]) delete S.furn[k]; return null; } const L = S.room.filter(f => f.k === k), o = (near && L.find(f => Math.hypot(f.u - near.u - .5, f.v - near.v - .5) < 2.3)) || L[Math.min(nth, L.length - 1)]; if (o) S.room.splice(S.room.indexOf(o), 1); return o; };
  [['table_red', 'chair_red'], ['table_lamp', 'chair_white']].forEach(([t, c]) => { const o = drop(t, 1); drop(c, 2, o); drop(c, 2, o); }); ['rug_big', 'plant', 'plant', 'plant2', 'sign', 'planter'].forEach(k => drop(k, 0));
}
const hit4 = (a, b) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
const KITCHEN = [[-1, -1, 2.05, 7], [-1, -1, 9.7, 1.85], [5.1, -1, .85, 3.05], [2.2, 2.1, 2.2, 1.35], [-1, 5, 3.4, .85], [3.7, 5, 5.05, .85], [7.8, 0, .95, 5.85]];
const DOOR = [17, 9.2];

MAPS.shop = {
  name: '餐廳', w: 27, h: 17.5, cs: 16, bg: '#2f2019', indoor: 1, room: 1, solid: [], props: [], tables: [], wall: () => false,
  start: { x: XY(14.3, 9.2).x / T, y: XY(14.3, 9.2).y / T }, exits: [{ x: 1200 / T, y: 890 / T, w: 4, h: 3, to: 'farm' }], from: {},
 
  dep(x, y) { const { u, v } = UV(x, y); return u < 8.25 && v < 5.42 ? y - 3000 : y; },
  blocked(x, y) {
    const { u, v } = UV(x, y), p = .16; if (u > 15 && v > 7.7 && v < 10.7) return u > 17.5; if (u < .3 || v < .3 || u > 15.35 || v > 15.35) return true;
    const inn = ([a, b, w, h], q) => u > a - q && u < a + w + q && v > b - q && v < b + h + q;
    if (KITCHEN.some(r => inn(r, .12)) || inn([0, 6.7, 2, 2.1], .1) || inn([11.4, 0, 1.3, 1.6], .1)) return true;
    return S.room.some(f => FURN[f.k].t !== 'rug' && inn([f.u, f.v, ...foot(f)], p));
  },
  /* 三個爐口、烤箱、甜點櫃：站的位置 u v、提示的位置 x y、做哪一類料理 */
  stove: [[1.45, 3.25, 533, 146, 'fire'], [1.5, 2.25, 617, 118, 'fire'], [2.9, 1.42, 701, 122, 'fire'], [4.7, 1.3, 790, 142, 'oven'], [7.45, 1.7, 920, 252, 'cold']].map(([u, v, x, y, at]) => ({ u, v, at, ...XY(u, v), bx: (x - 110) * RM.k + RM.ox, by: (y - 25) * RM.k + RM.oy })),
  pass: [4.25, 5.05, 5.85, 6.65].map(u => { const p = XY(u, 5.5); return { x: p.x, y: p.y - 52 }; }),
};
{
  const M = MAPS.shop, c = XY(5.3, 5.4), busy = f => () => WORLD.sv ? f() : UI.openShop();
  M.acts = M.stove.map((s, i) => ({ x: s.x / T, y: s.y / T, r: .6, hitf: w => Math.abs(w.x - s.bx) < 63 && w.y > s.by - 50 && w.y < s.by + (s.at === 'cold' ? 190 : 160), fn: busy(() => WORLD.useStove(i)) }));
  M.acts.push({ x: c.x / T, y: c.y / T, r: 1.7, hitf: w => { const { u, v } = UV(w.x, w.y + 30); return u > .2 && u < 8.9 && v > 4.3 && v < 6; }, fn: busy(() => WORLD.pickup()) });
}

/* ---------- 家 ---------- */
{
  RM = ROOMS.home; const D = XY(7.1, 12.1), I = XY(...RM.in), WALLS = [[0, 4.45, 3.15, .55], [5.95, 0, .6, 5], [9.05, 5, 2, .6]];
  MAPS.home = {
    name: '家', w: 18.7, h: 14.2, cs: 16, bg: '#2f2019', indoor: 1, room: 1, solid: [], props: [], tables: [], acts: [], wall: () => false, start: { x: I.x / T, y: I.y / T }, from: {}, exits: [{ x: D.x / T - 1.2, y: D.y / T - .2, w: 2.4, h: 1.6, to: 'farm' }],
    blocked(x, y) {
      const { u, v } = UV(x, y), inn = ([a, b, w, h], q) => u > a - q && u < a + w + q && v > b - q && v < b + h + q; if (v > 10.75 && u > 6.45 && u < 7.85) return v > 12.8; if (u < .3 || v < .3 || u > 10.75 || v > 10.75) return true;
      return WALLS.some(r => inn(r, .14)) || S.home.some(f => !flat(f.k) && inn([f.u, f.v, ...foot(f)], .12));
    },
  };
  RM = ROOMS.shop;
}
const HOME_ACT = { sleep: () => UI.sleep(), rest: () => UI.rest(), cook: () => UI.kitchen(), book: () => UI.book(), baby: () => KID.baby() };

Object.assign(World.prototype, {
  /* ---------- 擺出家具 ---------- */
  roomBase() {
    if (RM.id === 'home') {
      const sk = this.skins = this.skins || []; sk.forEach(o => o.destroy()); sk.length = 0; const im = (k, x, y) => { const o = this.add.image((x - 24) * RM.k + RM.ox, (y - 28) * RM.k + RM.oy, 'r_' + k).setOrigin(0).setScale(RM.k / .75); sk.push(o); return o; }, w = skinOn('wa'), f = skinOn('fl'), ok = k => (SKIN[k].f || []).every(q => ART['r_' + q]), W = ok(w) && SKIN[w].f, F = ok(f) && SKIN[f].f;
      [w, f].forEach(k => { if (!ok(k)) skinLoad(k).then(y => { if (y && WORLD && WORLD.mapId === 'home' && !WORLD.leaving) WORLD.roomBase(); }); });
      im(W ? W[0] : 'home', 24, 28).setDepth(-5000); if (F) im(F[0], 24 + 53 / .75, 28 + 340 / .75).setDepth(-4990); this.hatch = null; (this.fs || []).forEach(o => o.ims.forEach(i => i.destroy())); this.fs = [];
      const p = W && SKIN[skinOn('wa')].at || [580, 551, 1047, 478, 1252, 894], H = W ? { hp1: [W[1], p[0], p[1]], hp2: [W[2], p[2], p[3]], hp3: [W[3], p[4], p[5]] } : {};
      /* 矮隔間牆一格切一段，人走到前面後面遮擋才會對 */
      [['hp1', 579, 550, [0, 1, 2], i => XY(i, 4.72), i => XY(i + .5, 4.72)], ['hp2', 1055, 480, [4, 3, 2, 1, 0], i => XY(6.24, i + 1), i => XY(6.24, i + .5)], ['hp3', 1260, 898, [9, 10], i => XY(i, 5.3), i => XY(i + .5, 5.3)]].forEach(([k, x, y, L, edge, mid]) => L.forEach((c, i) => {
        const o = im(...(H[k] || [k, x, y])), z = o.scaleX, W = o.width, a = i ? (edge(c).x - o.x) / z : 0, b = i < L.length - 1 ? (edge(L[i + 1]).x - o.x) / z : W; o.setCrop(a, 0, b - a + .5, o.height).setDepth(mid(c).y);
      })); return this.room();
    }
    const sk = this.skins = this.skins || []; sk.forEach(o => o.destroy()); sk.length = 0; let w = skinOn('rm'); const ok = (SKIN[w].f || []).every(q => ART['r_' + q]), z = ok && SKIN[w].z || '', at = z ? SKIN[w].at : [521, 185, 369, 185, 443, 233];
    if (!ok) skinLoad(w).then(y => { if (y && WORLD && WORLD.mapId === 'shop' && !WORLD.leaving) WORLD.roomBase(); });
    const im = (k, x, y, d) => { const o = this.add.image(x * RM.k + RM.ox, y * RM.k + RM.oy, 'r_' + k + z).setOrigin(0).setScale(RM.k).setDepth(d); sk.push(o); return o; };
    im('room', 0, 0, -5000); im('island', at[0], at[1], XY(3.3, 2.8).y - 3000); im('counter', at[2], at[3], -2000); this.hatch = im('hatch', at[4], at[5], -1999); (this.fs || []).forEach(o => o.ims.forEach(i => i.destroy())); this.fs = []; this.room();
  },
  room() {
    this.fs.forEach(o => o.ims.forEach(i => i.destroy())); const tb = [], at = (a, b) => tb.find(f => a >= f.u && a < f.u + 2 && b >= f.v && b < f.v + 2);
    RL().forEach(f => { if (FURN[f.k].g === 'table') tb.push(f); });
    this.fs = RL().map(f => {
      if (FURN[f.k].t === 'wall') return this.hang(f);
      const D = FURN[f.k], [w, h] = foot(f), L = XY(f.u, f.v + h), R = XY(f.u + w, f.v), B = XY(f.u + w, f.v + h), C = XY(f.u + w / 2, f.v + h / 2), o = { f, D, ims: [], C }; let key = 'u_' + f.k, flip = f.f, s = D.s, X = (L.x + R.x) / 2, dep = C.y;
      if (D.g === 'chair') {
        const d = o.dir = [[1, 0], [0, 1], [-1, 0], [0, -1]].findIndex(([a, b]) => at(f.u + a, f.v + b)), t = d >= 0 ? at(f.u + [1, 0, -1, 0][d], f.v + [0, 1, 0, -1][d]) : null; o.tb = t; flip = d < 0 ? f.f : d % 2;
        if (d > 1 && D.bk) { key = 'u_' + D.bk; dep += 1; } else if (d > 1 && /^chair/.test(f.k)) { key = 'u_chair_back'; s = .75; dep += 1; } else dep -= 1;
        if (d >= 0) { const q = XY(f.u + .5 + [1, 0, -1, 0][d] * .16, f.v + .5 + [0, 1, 0, -1][d] * .16); o.sx = q.x - C.x; o.sy = q.y - C.y; }
      }
      const tx = ART[key], ws = tx.width * s, wd = R.x - L.x, ox = D.ox ? (flip ? 1 - D.ox : D.ox) : .5; key += flip ? '_f' : ''; X += o.sx || 0;
      if (D.t === 'rug') { o.ims.push(this.add.image(C.x, C.y, key).setScale(s).setDepth(-900 + C.y / 100)); return o; }
      const Y = B.y - (D.ox ? 12 : Math.max(-8, (wd - ws) / 4)) + (o.sy || 0), n = Math.max(w, h), mk = d => { const i = this.add.image(X, Y, key).setOrigin(ox, 1).setScale(s).setDepth(d); o.ims.push(i); return i; };
      /* 長家具切成一格一段，前後遮擋才會對 */
      if (w !== h) for (let i = 0; i < n; i++) { const cu = w > h ? f.u + i + .5 : f.u + .5, cv = w > h ? f.v + .5 : f.v + n - 1 - i + .5, a = w > h ? i : i ? i + 1 : 0, b = w > h ? (i === n - 1 ? n + 1 : i + 1) : i + 2, k = tx.width / (n + 1); mk(XY(cu, cv).y).setCrop(a * k, 0, (b - a) * k + .5, tx.height); }
      else mk(dep); return o;
    });
    this.grid(this.M); this.seats(); if (RM.id === 'home') this.M.acts = [...this.fs].filter(o => o.D.act).sort((a, b) => b.ims[0].depth - a.ims[0].depth).map(o => ({ x: o.C.x / T, y: o.C.y / T, r: o.D.r, hitf: w => this.onPix(o, w), fn: HOME_ACT[o.D.act] }));
  },
  /* 掛在牆上的東西：s 哪面牆（0 左、1 右）、p 離牆角幾格、z 離地多高 */
  wsize(f) { const D = FURN[f.k], t = ART['u_' + f.k], W = t.width * D.s; return { w: W / cu(), h: t.height * D.s - W * RM.b / RM.a }; },
  wat(f, dp = 0, dz = 0) { const q = f.s ? XY(f.p + dp, 0) : XY(0, f.p + dp); return { x: q.x, y: q.y - f.z - dz }; },
  wpos(w) { const o = XY(0, 0), s = w.x < o.x ? 0 : 1, p = Math.abs(w.x - o.x) / cu(); return { s, p, z: o.y + p * RM.b * RM.k - w.y }; },
  hang(f) { const D = FURN[f.k], q = this.wat(f, this.wsize(f).w), i = this.add.image(q.x, q.y, 'u_' + f.k + (f.s !== D.side ? '_f' : '')).setOrigin(f.s ? 1 : 0, 1).setScale(D.s).setDepth(-4000 + f.p); return { f, D, ims: [i], C: q }; },
  wfits(f) { const a = this.wsize(f), over = (p, q, r, s) => p < s && q > r; if (!RM.wall || f.p < .3 || f.p + a.w > RM.n - .3 || f.z < RM.z0 || f.z + a.h > RM.z1) return false; if (RM.wall.some(([s, p, q, top]) => s === f.s && over(f.p, f.p + a.w, p, q) && f.z + a.h > top)) return false; return !RL().some(o => { if (o === f || FURN[o.k].t !== 'wall' || o.s !== f.s) return false; const b = this.wsize(o); return over(f.p, f.p + a.w, o.p, o.p + b.w) && over(f.z, f.z + a.h, o.z, o.z + b.h); }); },
  wspot(f) { const c = this.wpos({ x: this.cx, y: this.cy }), L = []; for (const s of [0, 1]) for (let p = .5; p < RM.n; p += .25) for (const z of [112, 94, 76, 130]) { const t = { k: f.k, s, p, z }; if (this.wfits(t)) L.push([Math.abs(p - c.p) + (s === c.s ? 0 : 4) + (s === FURN[f.k].side ? 0 : 1) + Math.abs(z - 112) / 40, t]); } L.sort((a, b) => a[0] - b[0]); return L[0] && L[0][1]; },
  /* 桌邊的椅子就是座位；走不到的不算 */
  flood() { const W = this.gw, H = this.gh, s = this.flo = new Uint8Array(W * H), p = XY(...RM.in), q = [Math.floor(p.y / 16) * W + Math.floor(p.x / 16)]; s[q[0]] = 1; while (q.length) { const n = q.pop(), i = n % W; [i ? n - 1 : -1, i < W - 1 ? n + 1 : -1, n - W, n + W].forEach(m => { if (m >= 0 && m < W * H && !s[m] && !this.blk[m]) { s[m] = 1; q.push(m); } }); } },
  canReach(x, y) { return this.flo[Math.floor(y / 16) * this.gw + Math.floor(x / 16)] === 1; },
  seats() {
    this.flood(); let bad = 0; const L = this.M.tables = [];
    this.fs.forEach(o => {
      if (!o.tb) return; const { f, dir: d } = o, U = [1, 0, -1, 0], V = [0, 1, 0, -1], go = [[d + 2, 0], [d + 1, 0], [d + 3, 0]].map(([k]) => XY(f.u + .5 + U[k % 4], f.v + .5 + V[k % 4])).find(p => this.canReach(p.x, p.y)); if (!go) { bad++; return; }
      const x = o.C.x + o.sx, y = o.C.y + o.sy, q = XY(f.u + .5 + U[d] * 1.02, f.v + .5 + V[d] * 1.02), t = XY(o.tb.u + 1, o.tb.v + 1); L.push({ f, x: x / T, y: y / T, ax: go.x / T, ay: go.y / T, back: d > 1, fx: q.x, fy: q.y - 58, fd: t.y + 2 + q.y / 1e3, dep: o.C.y });
    }); this.badSeat = bad;
  },
  gate() { const inn = o => { const { u, v } = UV(o.x, o.y); return u > 1.9 && u < 4.1 && v > 4.1 && v < 6.7; }; this.hatch.setVisible(!(inn(this.p) || (this.sv && this.sv.crew.some(inn)))); },
  /* ---------- 佈置模式 ---------- */
  editOn() { if (this.sv || this.ed) return; this.cmd = null; this.p.path = null; this.follow = false; this.ed = { sel: null, g: null, cx: this.cx, cy: this.cy }; this.ps.setVisible(false); this.psh.setVisible(false); if (this.hatch) this.hatch.setVisible(true); UI.edit(); },
  editOff() {
    if (!this.ed) return; this.ed.sel = null; this.room(); if (!this.roomOK()) { SFX.no(); UI.edit(); return UI.toast(RM.must ? '往廚房的路被擋住了，先挪開一點' : '走不到床邊了，先挪開一點', 1); }
    this.ed = null; const q = XY(...RM.in); if (this.bad(this.p.x, this.p.y) || !this.canReach(this.p.x, this.p.y)) { this.p.x = q.x; this.p.y = q.y; } this.ps.setVisible(true); this.psh.setVisible(true); this.mark.clear(); this.bars.clear(); save(); SFX.ok(); UI.edit(); UI.hud(); UI.hot();
    if (RM.id === 'home') UI.toast(`佈置好了，舒適度 ${cozy()}`, 1); else if (this.badSeat) UI.toast(`有 ${this.badSeat} 個座位客人走不到，不會有人坐`, 1); else UI.toast(`佈置好了，現在有 ${this.M.tables.length} 個座位`, 1);
  },
  /* 重要的地方走得到嗎：餐廳是廚房門口，家裡是床邊 */
  roomOK() { if (RM.must) { const p = XY(...RM.must); return this.canReach(p.x, p.y); } return !!this.bedside(); },
  bedside() { const b = S.home.find(f => FURN[f.k].act === 'sleep'); if (!b) return null; const [w, h] = foot(b); return [[w + .45, h / 2], [-.45, h / 2], [w / 2, h + .45], [w + .45, h - .4], [-.45, h - .4], [w / 2, -.45]].map(([a, c]) => XY(b.u + a, b.v + c)).find(p => this.canReach(p.x, p.y)); },
  fits(f, u = f.u, v = f.v, skip) { if (FURN[f.k].t === 'wall') return this.wfits(f); const [w, h] = foot(f), a = [u, v, w, h], rug = FURN[f.k].t === 'rug'; if (u < 0 || v < 0 || u + w > RM.n || v + h > RM.n || RM.fixed.some(r => hit4(a, r)) || (!rug && hit4(a, RM.door))) return false; return !RL().some(o => o !== f && FURN[o.k].t !== 'wall' && !(skip && skip.includes(o)) && (FURN[o.k].t === 'rug') === rug && hit4(a, [o.u, o.v, ...foot(o)])); },
  /* 手指有沒有點在這件家具的圖案上 */
  onPix(o, w) { if (o.D.t === 'rug') { const { u, v } = UV(w.x, w.y), [a, c] = foot(o.f); return u > o.f.u && u < o.f.u + a && v > o.f.v && v < o.f.v + c; } const i = o.ims[0], q = this.textures.get(i.texture.key).getSourceImage(), x = (w.x - i.x) / i.scaleX + i.originX * q.width, y = (w.y - i.y) / i.scaleY + q.height; if (x < -6 || y < -6 || x > q.width + 6 || y > q.height + 6) return false; const c = q.getContext('2d'), d = c.getImageData(clamp(Math.round(x), 4, q.width - 5) - 4, clamp(Math.round(y), 4, q.height - 5) - 4, 9, 9).data; for (let k = 3; k < d.length; k += 4) if (d[k] > 60) return true; return false; },
  edDown(sx, sy) {
    const E = this.ed, w = this.toWorld(sx, sy), on = o => this.onPix(o, w); let b = null;
    [...this.fs].sort((p, q) => q.ims[0].depth - p.ims[0].depth).forEach(o => { if (!b && on(o)) b = o; }); if (E.sel) { const o = this.fs.find(q => q.f === E.sel); if (o && on(o)) b = o; }
    if (b && b.D.t === 'wall') { const q = this.wpos(w), f = b.f; E.sel = f; E.g = { p: q.s === f.s ? q.p - f.p : 0, z: q.z - f.z, o: { s: f.s, p: f.p, z: f.z }, ok: true, kids: [] }; SFX.lift(); }
    else if (b) { const p = UV(w.x, w.y); E.sel = b.f; E.g = { u: p.u - b.f.u, v: p.v - b.f.v, u0: b.f.u, v0: b.f.v, ok: true, kids: b.D.g === 'table' ? this.fs.filter(o => o.tb === b.f).map(o => ({ f: o.f, u: o.f.u, v: o.f.v })) : [] }; SFX.lift(); } else { E.pan = { sx, sy, cx: E.cx, cy: E.cy }; E.sel = null; } UI.edit();
  },
  edMove(sx, sy) {
    const E = this.ed; if (E.pan) { const z = this.cameras.main.zoom / GAME.dpr; E.cx = E.pan.cx - (sx - E.pan.sx) / z; E.cy = E.pan.cy - (sy - E.pan.sy) / z; return; } if (!E.g) return; E.at = { sx, sy };
    if (E.g.o) { const f = E.sel, q = this.wpos(this.toWorld(sx, sy)), a = this.wsize(f), p = clamp(Math.round((q.p - E.g.p) * 4) / 4, .25, RM.n - .25 - a.w), z = clamp(Math.round((q.z - E.g.z) / 6) * 6, RM.z0 + 2, RM.z1 - a.h); if (p === f.p && z === f.z && q.s === f.s) return; f.s = q.s; f.p = p; f.z = z; E.g.ok = this.wfits(f); return this.room(); }
    const w = this.toWorld(sx, sy), p = UV(w.x, w.y), f = E.sel, [a, b] = foot(f), u = clamp(Math.round(p.u - E.g.u), 0, RM.n - a), v = clamp(Math.round(p.v - E.g.v), 0, RM.n - b); if (u === f.u && v === f.v) return; f.u = u; f.v = v; const G = [f, ...E.g.kids.map(k => k.f)]; E.g.kids.forEach(k => { k.f.u = k.u + u - E.g.u0; k.f.v = k.v + v - E.g.v0; }); E.g.ok = G.every(o => this.fits(o, o.u, o.v, G)); this.room();
  },
  edUp() { const E = this.ed, g = E.g; E.pan = E.g = E.at = null; if (!g || !E.sel) return; if (g.o) { if (!g.ok) { Object.assign(E.sel, g.o); SFX.no(); UI.toast('這裡掛不了'); this.room(); } else { SFX.put(); save(); } return UI.edit(); } if (!g.ok) { E.sel.u = g.u0; E.sel.v = g.v0; g.kids.forEach(k => { k.f.u = k.u; k.f.v = k.v; }); SFX.no(); UI.toast('這裡放不下'); this.room(); } else if (E.sel.u !== g.u0 || E.sel.v !== g.v0) { SFX.put(); save(); } UI.edit(); },
  /* 離 (cu, cv) 最近、放得下的格子 */
  spot(f, cu, cv, m = 1e9) { const [w, h] = foot(f), L = []; for (let u = 0; u <= RM.n - w; u++) for (let v = 0; v <= RM.n - h; v++) { const d = Math.hypot(u + w / 2 - cu, v + h / 2 - cv); if (d < m && this.fits(f, u, v)) L.push([d, u, v]); } L.sort((a, b) => a[0] - b[0]); return L.length ? (FURN[f.k].t === 'rug' ? L[0] : L.slice(0, 40).find(c => this.clear(f, c[1], c[2])) || L[0]).slice(1) : null; },
  /* 擺在這裡會不會堵住廚房或讓別的座位走不到 */
  clear(f, u, v) { const a = [f.u, f.v], R = RL(), on = R.includes(f); f.u = u; f.v = v; if (!on) R.push(f); this.grid(this.M); this.flood(); const ok = this.roomOK() && this.M.tables.every(t => t.f === f || this.canReach(t.ax * T, t.ay * T)); if (!on) R.pop(); [f.u, f.v] = a; return ok; },
  /* 新椅子優先放到椅子最少的桌子旁邊 */
  byTable(f, c) { const L = []; S.room.forEach(t => { if (FURN[t.k].g !== 'table') return; const n = this.fs.filter(o => o.tb === t).length, d = Math.hypot(t.u + 1 - c.u, t.v + 1 - c.v) / 100; [[-1, 0], [0, -1], [2, 1], [1, 2], [-1, 1], [1, -1], [2, 0], [0, 2]].forEach(([a, b], i) => { if (n < 4 && this.fits(f, t.u + a, t.v + b)) L.push([n + d + i / 1e4, t.u + a, t.v + b]); }); }); const o = L.sort((a, b) => a[0] - b[0]).find(q => this.clear(f, q[1], q[2])); return o && o.slice(1); },
  edAdd(k) {
    const E = this.ed, D = FURN[k]; if (!S.furn[k]) return; if (D.g === 'table' && S.room.filter(f => FURN[f.k].g === 'table').length >= maxTable()) { SFX.no(); return UI.toast(`最多擺 ${maxTable()} 張桌子`); }
    if (D.t === 'wall') { const f = this.wspot({ k }); if (!f) { SFX.no(); return UI.toast('牆上沒有空位了，先收起一些東西'); } if (!--S.furn[k]) delete S.furn[k]; SFX.put(); RL().push(f); E.sel = f; const p = this.wat(f); E.cx += (p.x - E.cx) * .7; E.cy += (p.y - E.cy) * .7; this.room(); save(); return UI.edit(); }
    const c = UV(this.cx, this.cy), f = { k, u: 0, v: 0 }, [w, h] = foot(f), b = (D.g === 'chair' && this.byTable(f, c)) || this.spot(f, c.u, c.v);
    if (!b) { SFX.no(); return UI.toast('沒有空位了，先收起一些東西'); } [f.u, f.v] = b; if (!--S.furn[k]) delete S.furn[k]; SFX.put(); RL().push(f); E.sel = f; const p = XY(f.u + w / 2, f.v + h / 2); E.cx += (p.x - E.cx) * .6; E.cy += (p.y - E.cy) * .6; this.room(); save(); UI.hud(); UI.edit();
  },
  edTurn() { const f = this.ed.sel; if (!f || FURN[f.k].t === 'wall') return; const o = f.f, [a, c] = foot(f); f.f = o ? 0 : 1; const b = this.spot(f, f.u + a / 2, f.v + c / 2, 4); if (!b) { f.f = o; SFX.no(); return UI.toast('轉向的空間不夠'); } [f.u, f.v] = b; SFX.turn(); this.room(); save(); },
  edStore() { const f = this.ed.sel, R = RL(); if (!f) return; if (FURN[f.k].keep) { SFX.no(); return UI.toast('寶寶睡在裡面，不能收起來。可以換個位置'); } const bed = o => FURN[o.k].act === 'sleep'; if (bed(f) && R.filter(bed).length < 2) { SFX.no(); return UI.toast('至少要留一張床，不然沒地方睡'); } R.splice(R.indexOf(f), 1); S.furn[f.k] = (S.furn[f.k] || 0) + 1; this.ed.sel = null; SFX.lift(); this.room(); save(); UI.edit(); },
  edUpd(dt) {
    const E = this.ed, g = this.mark, z = this.cameras.main, W = z.width / z.zoom, H = z.height / z.zoom; if (E.at) { const m = 40, w = z.width / GAME.dpr, h = z.height / GAME.dpr - $('#edbar').offsetHeight, v = 420 * dt; let mv = 0; if (E.at.sx < m) { E.cx -= v; mv = 1; } if (E.at.sx > w - m) { E.cx += v; mv = 1; } if (E.at.sy < m) { E.cy -= v; mv = 1; } if (E.at.sy > h - m) { E.cy += v; mv = 1; } if (mv) this.edMove(E.at.sx, E.at.sy); }
    const lim = (c, a, m) => a >= m ? clamp(c, m / 2 - 90, m / 2 + 130) : clamp(c, a / 2 - 60, m - a / 2 + 60); E.cx = lim(E.cx, W, this.M.w * T); E.cy = clamp(E.cy, Math.min(this.M.h * T * .375, H / 2 - 60), Math.max(this.M.h * T * .77, this.M.h * T - H / 2 + 180)); this.cx = E.cx; this.cy = E.cy; z.centerOn(this.cx, this.cy);
    g.clear(); this.bars.clear(); g.lineStyle(2, 0xffffff, .28); const ln = (a, b, c, d) => { const p = XY(a, b), q = XY(c, d); g.lineBetween(p.x, p.y, q.x, q.y); }; for (let i = 0; i <= RM.n; i++) if (RM.id === 'home') { ln(i, 0, i, RM.n); ln(0, i, RM.n, i); } else { ln(i, i < 9 ? 6 : 0, i, 15); ln(i < 6 ? 9 : 0, i, 15, i); }
    if (E.sel) { const f = E.sel, wl = FURN[f.k].t === 'wall', sz = wl && this.wsize(f), [w, h] = wl ? [sz.w, sz.h] : foot(f), P = [[0, 0], [w, 0], [w, h], [0, h]].map(([a, b]) => wl ? this.wat(f, a, b) : XY(f.u + a, f.v + b)), c = !E.g || E.g.ok ? 0x5fd06a : 0xe5533f; g.fillStyle(c, .5).fillPoints(P, true); this.bars.lineStyle(4, c, .95).strokePoints(P, true, true); const o = this.fs.find(q => q.f === f); if (o) o.ims.forEach(i => { if (E.g && !E.g.ok) i.setTint(0xff9a8a); else i.clearTint(); }); }
  },
});
