/* 存檔、背包、能力、任務、換日、音效 */
"use strict";
let S = null;
const $ = s => document.querySelector(s);
const rnd = (a, b) => a + Math.random() * (b - a), rint = (a, b) => Math.floor(rnd(a, b + 1)), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pickOne = a => a[Math.floor(Math.random() * a.length)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function rng(seed) { seed = (seed % 2147483646) + 1; return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

/* ---------- 存檔 ---------- */
let saveOK = true;
function validSave(j) { return !!(j && j.v === 2 && j.inv && j.plots && Array.isArray(j.own) && Array.isArray(j.pets) && j.day > 0); }
/* 釣魚拿掉了：舊存檔裡的魚換成金幣，跟魚有關的委託取消 */
const GONE = { it_carp: 18, it_trout: 32, it_rainbow: 90, it_can: 1, dish_fish: 70 };
function unfish(s) { for (const k in GONE) for (const o of [s.inv, s.box, s.ship]) if (o && o[k]) { if (o !== s.ship) s.coin += GONE[k] * o[k]; delete o[k]; } s.rq = (s.rq || []).filter(r => !(r.k in GONE)); return grown(s); }
/* 新劇本以前的存檔：看過最後一段個人故事的，如果只有一位，就是戀人；開店天數用上菜數估 */
function grown(s) { if (!Array.isArray(s.lovers)) { const l = ['leon', 'liv', 'vera', 'ceres', 'dune', 'xilo', 'ewan'].filter(v => (s.sc || {})[v + '3']); s.lovers = [...new Set([...l, s.lover, s.wed, s.spouse].filter(Boolean))]; delete s.lover; } if (s.stat && s.stat.open == null) s.stat.open = Math.floor((s.stat.serve || 0) / 10); return s; }
function readSave() { try { const j = JSON.parse(localStorage.getItem(SAVE_KEY)); return validSave(j) ? unfish(Object.assign(newSave(), j)) : null; } catch (e) { return null; } }
function save() { if (!S) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); saveOK = true; } catch (e) { saveOK = false; } }
/* 手動存檔：三個欄位，跟自動存檔分開放 */
const SLOTS = 3, slotKey = i => SAVE_KEY + '_slot' + i;
function readSlot(i) { try { const j = JSON.parse(localStorage.getItem(slotKey(i))); return j && validSave(j.s) ? { t: j.t, s: unfish(Object.assign(newSave(), j.s)) } : null; } catch (e) { return null; } }
function writeSlot(i) { try { localStorage.setItem(slotKey(i), JSON.stringify({ t: Date.now(), s: S })); return true; } catch (e) { return false; } }
function saveCode() { return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
function readCode(t) { try { const j = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); return validSave(j) ? unfish(Object.assign(newSave(), j)) : null; } catch (e) { return null; } }

/* ---------- 背包 ---------- */
const has = k => S.inv[k] || 0;
function give(k, n = 1) { if (k === 'coin') S.coin += n; else S.inv[k] = has(k) + n; UI.hud(); UI.hot(); }
function take(k, n = 1) { S.inv[k] = has(k) - n; if (S.inv[k] <= 0) delete S.inv[k]; UI.hot(); }
/* 食材代替：沒有雞蛋時鴨蛋也可以（餐廳也會自動用）；黃金蛋和高品質鮮奶要自己放進鍋子，會多做 2 份 */
const ALT = { sub: { it_duckegg: 'it_egg' }, rich: { it_goldegg: 'it_egg', it_honeymilk: 'it_milk' }, more: (use, r) => Object.keys(ALT.rich).some(k => use[k] && r.need[ALT.rich[k]] && !use[ALT.rich[k]]) ? 2 : 0 };
const useOf = r => { const o = {}; for (const k in r.need) { const a = has(k) >= r.need[k] ? null : Object.keys(ALT.sub).find(q => ALT.sub[q] === k && !r.need[q] && has(q) >= r.need[k]); o[a || k] = r.need[k]; } return o; };
const canMake = r => Object.entries(useOf(r)).every(([k, n]) => has(k) >= n || (r.or && r.or.some(o => has(o) >= n)));
const payFor = r => Object.entries(useOf(r)).forEach(([k, n]) => { const u = has(k) >= n ? k : (r.or || []).find(o => has(o) >= n); take(u, n); });
const itemName = k => k === 'coin' ? '金幣' : (ITEMS[k] || GEAR[k]).name;
const giftText = g => Object.keys(g).map(k => itemName(k) + '×' + g[k]).join('、');

/* ---------- 能力等級 ---------- */
const lv = k => (S.sk[k] || { l: 1 }).l;
function exp(k, n) {
  const o = S.sk[k] || (S.sk[k] = { l: 1, x: 0 }); if (o.l >= 20) return; o.x += n;
  while (o.x >= expNeed(o.l) && o.l < 20) { o.x -= expNeed(o.l); o.l++; if (k === 'fight') { S.mhp += 6; S.hp += 6; } else { S.mrp += 2; S.rp += 2; } UI.toast(`${ABI[k].name}升到 ${o.l} 級！`, 1); SFX.level(); UI.hud(); }
}
/* 行動耗 RP；RP 不夠時改扣 HP（雙倍）。回傳是否成功執行 */
let warned = 0;
function spend(n, k) {
  n = Math.max(.5, n * (1 - (lv(k) - 1) * .03) * (S.a === 'gear_charm' ? .85 : S.a === 'gear_scarf' ? .92 : S.a === 'gear_rain' && S.wx !== 'sun' ? .8 : 1) * (S.hat === 'hat_cloth' ? .94 : S.hat === 'hat_straw' && k === 'farm' ? .8 : S.hat === 'hat_chef' && k === 'cook' ? .75 : 1) * (S.full > 0 ? .9 : 1) * (1 - (S.rest || 0) / 100) * fest('rp')); if (S.rp >= n) { S.rp -= n; if (S.rp < 1 && warned !== S.day) { warned = S.day; UI.toast('RP 用完了，再做下去會扣 HP！', 1); } UI.hud(); return true; }
  const lack = (n - S.rp) * 2; S.rp = 0; S.hp -= lack; UI.hud(); UI.flash(); if (S.hp <= 0) { S.hp = 0; WORLD.down('太勞累昏倒了'); return false; } return true;
}
const rate = (k, hard) => clamp(.62 + lv(k) * .04 - hard * .07 + (k === 'forge' ? fest('forge', 0) : k === 'cook' ? (S.a === 'gear_apron' ? .08 : 0) + (S.hat === 'hat_chef' ? .05 : 0) : 0), .25, .99);           // 製作成功率

/* 回家地圖：從鎮上或野外直接回到家門口。人已經在農場（和農場的屋子裡）就不用 */
const atHome = m => ['farm', 'home', 'shop', 'barn'].includes(m);
function goHome() {
  const W = WORLD, k = 'it_homemap'; if (!W || W.leaving || W.cine || !has(k)) return false; if (atHome(W.mapId)) { UI.toast('已經在農場了，不用打開地圖'); return false; }
  take(k); W.p.inv = 9; W.cmd = null; W.p.path = null; SFX.magic(); W.ring(W.p.x, W.p.y, 1.8 * T, 0xffe89a); W.go('farm', 'home'); return true;
}
function eat(k) {
  const it = ITEMS[k]; if (!it || !(it.hp || it.rp) || !has(k)) return false;
  if (S.hp >= S.mhp && (!it.rp || S.rp >= S.mrp) && !it.buff) { UI.toast('HP 和 RP 都是滿的，先留著吧'); return false; }
  take(k); S.hp = Math.min(S.mhp, S.hp + (it.hp || 0)); S.rp = Math.min(S.mrp, S.rp + (it.rp || 0)); S.full = Math.min(100, (S.full || 0) + (it.full || 0)); if (it.buff) S.buff = { k: it.buff, t: it.bt || BUFFS[it.buff].t };
  const po = it.cat === '道具'; SFX[po ? 'drink' : 'eat'](); UI.hud(); UI.toast(`${po ? '喝了' : '吃了'}${it.name}` + (it.hp ? `，HP +${it.hp}` : '') + (it.rp ? `，RP +${it.rp}` : '') + (it.buff ? `，${BUFFS[it.buff].name}` : '')); WORLD && WORLD.heal(); return true;
}
const buffed = k => S.buff && (S.buff.k === k || (S.buff.k === 'all' && k !== 'regen'));
const weapon = () => GEAR[S.w] || FIST;
const cards = () => Object.keys(S.cards).length;
const power = () => weapon().atk * (1 + (S.up[S.w] || 0) * .2) * (1 + (lv('fight') - 1) * .06) * (1 + cards() * .03) * (buffed('atk') ? 1.3 : 1) * (weapon().night && (S.min >= 1080 || WORLD && WORLD.M && WORLD.M.dark) ? weapon().night : 1);

/* ---------- 主線目標 ---------- */
function count(k, n = 1) { S.stat[k] = (S.stat[k] || 0) + n; checkQuest(); ALB.check(); }
function checkQuest() {
  let q = QUESTS[S.q];
  while (q && (S.stat[q.k] || 0) >= q.n) { const g = q.gift; S.q++; for (const k in g) give(k, g[k]); UI.toast('目標完成！獲得 ' + giftText(g), 1); SFX.win(); q = QUESTS[S.q]; }
  UI.quest();
}

/* ---------- 收成、果樹、魔物幫忙 ---------- */
/* 收一格成熟的作物，回傳 [物品, 數量]。當季多 1 個 */
function reap(id) { const p = S.plots[id], c = p.c, C = CROPS[c], q = C.yield + (inSea(c) ? 1 : 0) + (Math.random() < lv('farm') * .04 ? 1 : 0) + (Math.random() < Math.min(.35, S.pets.reduce((a, p) => a + (p.k === 'bee' && p.job !== 'go' ? p.f * .03 : 0), 0)) ? 1 : 0); p.r = (p.r || 0) + 1; if (C.regrow && p.r < C.cuts) p.g = C.days - C.regrow; else S.plots[id] = { c: null, g: 0, w: p.w, was: c }; give('it_' + c, q); (S.hv = S.hv || {})[c] = (S.hv[c] || 0) + q; return ['it_' + c, q]; }
const treeAt = id => { const [x, y] = id.split(',').map(Number); for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) { const k = (x - a) + ',' + (y - b); if (S.trees[k]) return k; } return null; };
/* 從點到的格子推出 2×2 的位置；四格都空著才能種 */
function treeFit(id) { const [x, y] = id.split(',').map(Number), F = FIELD, u = Math.min(x, F.x + F.w - 2), v = Math.min(y, F.y + F.h - 2); for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) { const k = (u + a) + ',' + (v + b); if (treeAt(k) || S.junk[k] || (S.plots[k] && S.plots[k].c)) return null; } return u + ',' + v; }
/* 夥伴每天產的東西放在 p.bag。綿羊是 3 天剪一次毛 */
const bagN = p => Object.values(p.bag || {}).reduce((a, n) => a + n, 0), shorn = p => p.k === 'sheep' && p.sh != null && S.day - p.sh < 3, rareP = p => p.f < 4 ? 0 : .15 + .04 * (p.f - 4);
/* 三種飼料，由便宜到貴。一隻一天餵一次 */
const FEEDS = Object.keys(ITEMS).filter(k => ITEMS[k].feed);
const catUp = () => S.hat === 'hat_cat' && Math.random() < .3 ? 1 : 0;
function petFeed(p, k) { if (p.fed || !has(k)) return false; take(k); p.fed = k; PETM.up(p, ITEMS[k].feed + catUp()); exp('tame', 2); return true; }
function petMake(p, k) {
  const more = k && ITEMS[k] && ITEMS[k].more ? 1 : 0;
  const D = MOBS[p.k], b = p.bag = p.bag || {}, add = (k, n, m = 4) => { b[k] = Math.min(m, (b[k] || 0) + n); }; if (p.k === 'sheep') { if (!shorn(p) && !bagN(p)) { add('it_wool', 2 + more + (p.job === 'rest' ? 1 : 0) + (p.f >= 6 ? 1 : 0)); if (Math.random() < rareP(p) * (1.8 + more * .7)) add(D.rare, 1); } return; }
  add(D.out, 1 + more + (p.f >= 6 ? 1 : 0) + (p.job === 'rest' ? 1 : 0)); if (D.out2 && p.f >= 4) add(D.out2, 1); if (D.rare && Math.random() < rareP(p) * (1 + more * .5)) add([].concat(D.rare)[rint(0, [].concat(D.rare).length - 1)], 1, 3);
}
/* 收下牠的東西 */
function petTake(p) { const b = p.bag || {}; for (const k in b) if (b[k]) { give(k, b[k]); UI.got(k, b[k]); } if (p.k === 'sheep' && bagN(p)) p.sh = S.day; p.bag = {}; }
/* 帶在身邊的夥伴的本領 */
const goPet = () => { const p = S.pets[S.go]; return p && p.job === 'go' ? MOBS[p.k].pet : ''; };
/* 白天、沒下雨時，做農耕的魔物在田裡；其他時間都在小屋 */
const petOut = p => p.job === 'farm' && p.f >= HELP[0][0] && S.min >= 6 * 60 && S.min < 18 * 60 && S.wx === 'sun';
/* 魔物小屋：S.bn 是擴建次數，最多住幾隻、花多少錢 */
const BARN_N = [12, 18, 24, 30], BARN_COST = [3000, 9000, 20000], petMax = () => BARN_N[(S && S.bn) || 0], HELP = [[1, '澆水'], [3, '收成'], [5, '播種'], [7, '翻土除草']], helpOf = p => HELP.filter(h => p.f >= h[0]).map(h => h[1]), helpN = p => 4 + p.f * 2;
/* 田裡的活，照順序找：[要幾顆心, 名稱, 這一格能不能做, 做]。做完回傳收到的東西 */
const seedBack = q => 'seed_' + q.was, PET_DO = [
  [3, '收成', id => { const q = S.plots[id]; return q && q.c && !q.x && q.g >= CROPS[q.c].days; }, id => reap(id)[0]],
  [3, '摘果子', id => S.trees[id] && S.trees[id].n > 0, id => { const t = S.trees[id]; give('it_' + t.k, t.n); t.n = 0; return 'it_' + t.k; }],
  [1, '澆水', id => { const q = S.plots[id]; return q && q.c && !q.x && !q.w && q.g < CROPS[q.c].days; }, id => { const q = S.plots[id]; q.w = 1; if (q.s == null) q.s = S.min; }],
  [7, '除草翻土', id => !treeAt(id) && (S.junk[id] || (S.plots[id] && S.plots[id].x)), id => { const q = S.plots[id]; delete S.junk[id]; S.plots[id] = { c: null, g: 0, w: S.wx === 'sun' ? 0 : 1, was: q && q.c }; }],
  [5, '播種', id => { const q = S.plots[id]; return q && !q.c && q.was && has(seedBack(q)); }, id => { const q = S.plots[id]; take(seedBack(q)); Object.assign(q, { c: q.was, up: 0, g: 0, r: 0, d: 0, x: 0, s: q.w ? S.min : null }); }]];
/* 今天的工作紀錄：做了幾格、做到幾點、各做了什麼 */
const petDay = p => p.dn && p.dn.day === S.day ? p.dn : p.dn = { day: S.day, n: 0, t: 6 * 60, log: {} }, petLeft = p => Math.max(0, helpN(p) - petDay(p).n), petCan = (p, t) => p.f >= PET_DO[t.i][0] && !!PET_DO[t.i][2](t.id);
/* 離 (x, y) 最近、還沒有別隻在做的一格 */
function petTask(p, x, y, busy = []) {
  for (let i = 0; i < PET_DO.length; i++) {
    const [need, w, ok] = PET_DO[i]; if (p.f < need) continue; let best = null; const see = (id, tx, ty) => { if (busy.includes(id) || !ok(id)) return; const d = x == null ? 0 : Math.hypot(tx - x, ty - y); if (!best || d < best.d) best = { i, w, id, x: tx, y: ty, d }; };
    if (w === '摘果子') for (const id in S.trees) { const [a, b] = id.split(',').map(Number); see(id, a + 1, b + 2.15); } else for (let b = FIELD.y; b < FIELD.y + FIELD.h; b++) for (let a = FIELD.x; a < FIELD.x + FIELD.w; a++) see(a + ',' + b, a + .5, b + .5);
    if (best) return best;
  } return null;
}
function petDo(p, t) { const D = petDay(p), it = PET_DO[t.i][3](t.id); D.n++; D.log[t.w] = (D.log[t.w] || 0) + 1; return it; }
/* 你不在農場的時候，每 10 分鐘做一格；回來時補上。睡覺前（all）把今天的份做完 */
function petCatch(p, all) {
  const D = petDay(p), end = Math.min(S.min, 18 * 60); let n = all ? 99 : S.wx === 'sun' ? Math.floor((end - D.t) / 10) : 0; if (p.job !== 'farm') return; if (!all && end > D.t) D.t = end;
  for (let t; n > 0 && petLeft(p) && (t = petTask(p)); n--) petDo(p, t);
}
const petLog = p => Object.entries(petDay(p).log).map(([w, n]) => `${w} ${n} ${w === '摘果子' ? '棵' : '格'}`).join('、');
const petNote = p => { const D = petDay(p), a = D.n ? `今天${petLog(p)}（${D.n}/${helpN(p)}）` : ''; return S.wx !== 'sun' ? a || '今天下雨，待在小屋。田裡的事睡覺前會做完' : !petLeft(p) ? a + '，做完了' : !petTask(p) ? (a ? a + '。' : '') + '田裡現在沒有牠會做的事' : S.min >= 18 * 60 ? (a ? a + '。' : '') + '剩下的睡覺前會做完' : a || '正要去田裡'; };
/* 舊存檔：以前就在澆水的魔物，好感補到可以下田 */
function petFix() { if (S.pv) return; S.pv = 1; S.trees = S.trees || {}; S.pets.forEach(p => { p.f = Math.max(3, p.f); }); }

/* ---------- 換日 ---------- */
const dateText = d => SEASON[Math.floor((d - 1) / 30) % 4] + ' ' + ((d - 1) % 30 + 1) + ' 日';
function rollWx(day) { if (day < 3 || festOf(day)) return 'sun'; if (day === 3) return 'rain'; const r = Math.random(); return r < .6 ? 'sun' : r < .9 ? 'rain' : 'storm'; }
function nextDay(faint) {
  const R = { ripe: {}, dead: 0, dry: 0, lost: 0, pay: 0, pets: [], notes: [] };
  // 出荷箱結帳
  for (const k in S.box) { R.pay += Math.round(sellOf(k) * S.box[k] * fest('ship')); S.ship[k] = (S.ship[k] || 0) + S.box[k]; } S.box = {}; S.coin += R.pay;
  // 下田的魔物把今天的份做完，再換日
  S.pets.forEach(p => { if (p.job !== 'farm') return; petCatch(p, 1); const l = petLog(p); if (l) R.pets.push(`${p.n}昨天幫忙${l}`); }); KID.care(R);
  // 作物成長
  for (const id in S.plots) { const p = S.plots[id]; if (p.c && !p.x) { const d = CROPS[p.c].days; if (p.g < d) { if (p.w) { p.d = 0; p.g++; if (p.g >= d) R.ripe[p.c] = (R.ripe[p.c] || 0) + 1; } else { p.d = (p.d || 0) + 1; if (p.d >= 2) { p.x = 1; R.dead++; } else R.dry++; } } } p.w = 0; }
  S.day++; S.min = DAY_START; S.wx = S.wn; S.wn = rollWx(S.day + 1); S.buff = null; S.full = 0; S.rest = restOf(); S.opened = 0; S.talk = {}; S.gift = {};
  if (S.wx === 'storm') for (const id in S.plots) if (S.plots[id].c && Math.random() < .28) { S.plots[id].c = null; S.plots[id].g = 0; S.plots[id].x = 0; R.lost++; }
  if (S.wx !== 'sun') for (const id in S.plots) S.plots[id].w = 1;
  // 沒翻的地會長雜草、掉樹枝
  let jn = Object.keys(S.junk).length; for (let i = 0; i < 3 && jn < 8; i++) { const id = rint(FIELD.x, FIELD.x + FIELD.w - 1) + ',' + rint(FIELD.y, FIELD.y + FIELD.h - 1); if (!S.plots[id] && !S.junk[id] && !treeAt(id) && Math.random() < .6) { S.junk[id] = Math.random() < .65 ? 'weed' : 'twig'; jn++; } }
  // 果樹
  for (const id in S.trees) { const t = S.trees[id]; t.g++; if (t.g < TREE_DAYS) continue; if (t.g === TREE_DAYS) { t.n = 3; R.notes.push(`${TREES[t.k].name}樹長大了，結了果子`); continue; } const s = TREES[t.k].se === seaOf(); if (s || t.g % 3 === 0) t.n = Math.min(TREE_MAX, (t.n || 0) + (s ? 2 : 1)); }
  // 魔物夥伴：好感夠高的會下田，沒去冒險的每天會產東西
  HILL.night(R); ARENA.night(R); EAST.night(R);
  let outs = 0; const more = (k, w) => S.pets.reduce((a, p) => a + (p.k === k && p.job !== 'go' ? p.f * w : 0), 0), crow = Math.min(.3, more('hen', .02));
  if (crow) { let c = 0; for (const id in S.plots) { const p = S.plots[id]; if (p.c && !p.x && p.g < CROPS[p.c].days && Math.random() < crow) { p.g++; c++; if (p.g >= CROPS[p.c].days) R.ripe[p.c] = (R.ripe[p.c] || 0) + 1; } } if (c) R.pets.push(`咕咕雞的啼叫讓 ${c} 格作物多長了一天`); }
  S.pets.forEach(p => { const fed = p.fed; p.day = 0; p.fed = 0; if (p.job !== 'go') { petMake(p, fed); if (bagN(p)) outs++; } });
  if (outs) R.pets.push(`${outs} 隻魔物夥伴有東西要給你，去魔物小屋收`);
  if (S.mate) { love(S.mate, 20); R.notes.push(`${VIL[S.mate].name}陪你冒險了一天，好感變好了`); S.mate = null; }
  if (S.spouse) { const g = pickOne(['dish_bakedpotato', 'dish_soup', 'dish_tomatoegg', 'it_red']); give(g); R.notes.push(`${VIL[S.spouse].name}準備了${itemName(g)}`); }
  DATING.night(R); ORD.night(R); CON.night(R); VIP.night(R); ALB.check();
  if (kidBday()) R.notes.unshift(`今天是${kidName()}的生日，${kidAge()} 歲了`);
  if (S.day % 30 === 1) R.notes.unshift(['春天到了，櫻花開了。草莓、小麥、小黃瓜正當季', '夏天到了，天氣變熱了。玉米、蕃茄、藍莓正當季', '秋天到了，葉子都變色了。南瓜、地瓜、藍莓正當季', '冬天到了，風鈴鎮下雪了。白蘿蔔、地瓜、小麥正當季'][seaOf()]);
  // 日曆：節日、生日
  const f = festOf(S.day), b = bornOn(S.day), tm = bornOn(S.day + 1), nf = festOf(S.day + 1); if (f) R.notes.unshift(`今天是${f.name}：${f.x}。${f.go}，有${FAIRS[f.id].n}`); b.forEach(k => R.notes.unshift(`今天是${whoName(k)}的生日${VIL[k] ? '，記得送禮物' : '，今晚餐廳收入多 20%'}`)); if (tm.length) R.notes.push(`明天是${tm.map(whoName).join('和')}的生日`); if (nf) R.notes.push(`明天是${nf.name}`);
  if (myDay(S.day)) { const gs = { liv: 'it_berry', leon: 'it_red', vera: 'it_blue', ceres: 'dish_tea', dune: 'it_ore', popo: 'it_snack', barton: 'it_milk', dolly: 'it_doll', xilo: 'it_homemap', ewan: 'dish_orange' }, l = Object.keys(gs).filter(v => S.met[v] && hearts(v) >= 2); l.forEach(v => give(gs[v], 2)); R.notes.unshift(`今天是你的生日，生日快樂${S.name ? '，' + S.name : ''}！` + (l.length ? `門口放著${l.map(whoName).join('、')}送的禮物` : '')); }
  TODAY.night(R); CALL.night(R);
  S.hp = faint ? Math.round(S.mhp * .5) : S.mhp; S.rp = faint ? Math.round(S.mrp * .5) : S.mrp; save(); return R;
}
