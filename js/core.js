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
function unfish(s) { for (const k in GONE) for (const o of [s.inv, s.box, s.ship]) if (o && o[k]) { if (o !== s.ship) s.coin += GONE[k] * o[k]; delete o[k]; } s.rq = (s.rq || []).filter(r => !(r.k in GONE)); return s; }
function readSave() { try { const j = JSON.parse(localStorage.getItem(SAVE_KEY)); return validSave(j) ? unfish(Object.assign(newSave(), j)) : null; } catch (e) { return null; } }
function save() { if (!S) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); saveOK = true; } catch (e) { saveOK = false; } }
function saveCode() { return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
function readCode(t) { try { const j = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); return validSave(j) ? unfish(Object.assign(newSave(), j)) : null; } catch (e) { return null; } }

/* ---------- 背包 ---------- */
const has = k => S.inv[k] || 0;
function give(k, n = 1) { if (k === 'coin') S.coin += n; else S.inv[k] = has(k) + n; UI.hud(); UI.hot(); }
function take(k, n = 1) { S.inv[k] = has(k) - n; if (S.inv[k] <= 0) delete S.inv[k]; UI.hot(); }
const canMake = r => Object.keys(r.need).every(k => has(k) >= r.need[k] || (r.or && r.or.some(o => has(o) >= r.need[k])));
const payFor = r => Object.keys(r.need).forEach(k => { const u = has(k) >= r.need[k] ? k : (r.or || []).find(o => has(o) >= r.need[k]); take(u, r.need[k]); });
const itemName = k => k === 'coin' ? '金幣' : (ITEMS[k] || GEAR[k]).name;
const giftText = g => Object.keys(g).map(k => itemName(k) + '×' + g[k]).join('、');

/* ---------- 能力等級 ---------- */
const lv = k => (S.sk[k] || { l: 1 }).l;
function exp(k, n) {
  const o = S.sk[k] || (S.sk[k] = { l: 1, x: 0 }); if (o.l >= 20) return; o.x += n;
  while (o.x >= expNeed(o.l) && o.l < 20) { o.x -= expNeed(o.l); o.l++; if (k === 'fight') { S.mhp += 6; S.hp += 6; } else { S.mrp += 2; S.rp += 2; } UI.toast(`${ABI[k].name}升到 ${o.l} 級！`, 1); SFX.win(); UI.hud(); }
}
/* 行動耗 RP；RP 不夠時改扣 HP（雙倍）。回傳是否成功執行 */
let warned = 0;
function spend(n, k) {
  n = Math.max(.5, n * (1 - (lv(k) - 1) * .03)); if (S.rp >= n) { S.rp -= n; if (S.rp < 1 && warned !== S.day) { warned = S.day; UI.toast('RP 用完了，再做下去會扣 HP！', 1); } UI.hud(); return true; }
  const lack = (n - S.rp) * 2; S.rp = 0; S.hp -= lack; UI.hud(); UI.flash(); if (S.hp <= 0) { S.hp = 0; WORLD.down('太勞累昏倒了'); return false; } return true;
}
const rate = (k, hard) => clamp(.62 + lv(k) * .04 - hard * .07, .25, .99);           // 製作成功率

function eat(k) {
  const it = ITEMS[k]; if (!it || !(it.hp || it.rp) || !has(k)) return false;
  if (S.hp >= S.mhp && (!it.rp || S.rp >= S.mrp) && !it.buff) { UI.toast('HP 和 RP 都是滿的，先留著吧'); return false; }
  take(k); S.hp = Math.min(S.mhp, S.hp + (it.hp || 0)); S.rp = Math.min(S.mrp, S.rp + (it.rp || 0)); if (it.buff) S.buff = { k: it.buff, t: BUFFS[it.buff].t };
  SFX.eat(); UI.hud(); UI.toast(`吃了${it.name}` + (it.hp ? `，HP +${it.hp}` : '') + (it.rp ? `，RP +${it.rp}` : '') + (it.buff ? `，${BUFFS[it.buff].name}` : '')); WORLD && WORLD.heal(); return true;
}
const buffed = k => S.buff && S.buff.k === k;
const weapon = () => GEAR[S.w] || FIST;
const cards = () => Object.keys(S.cards).length;
const power = () => weapon().atk * (1 + (S.up[S.w] || 0) * .2) * (1 + (lv('fight') - 1) * .06) * (1 + cards() * .03) * (buffed('atk') ? 1.3 : 1);

/* ---------- 主線目標 ---------- */
function count(k, n = 1) { S.stat[k] = (S.stat[k] || 0) + n; checkQuest(); }
function checkQuest() {
  let q = QUESTS[S.q];
  while (q && (S.stat[q.k] || 0) >= q.n) { const g = q.gift; S.q++; for (const k in g) give(k, g[k]); UI.toast('目標完成！獲得 ' + giftText(g), 1); SFX.win(); q = QUESTS[S.q]; }
  UI.quest();
}

/* ---------- 換日 ---------- */
const dateText = d => SEASON[Math.floor((d - 1) / 30) % 4] + ' ' + ((d - 1) % 30 + 1) + ' 日';
function rollWx(day) { if (day < 3) return 'sun'; if (day === 3) return 'rain'; const r = Math.random(); return r < .6 ? 'sun' : r < .9 ? 'rain' : 'storm'; }
function nextDay(faint) {
  const R = { ripe: {}, dead: 0, dry: 0, lost: 0, pay: 0, pets: [], notes: [] };
  // 出荷箱結帳
  for (const k in S.box) { R.pay += sellOf(k) * S.box[k]; S.ship[k] = (S.ship[k] || 0) + S.box[k]; } S.box = {}; S.coin += R.pay;
  // 作物成長
  for (const id in S.plots) { const p = S.plots[id]; if (p.c && !p.x) { const d = CROPS[p.c].days; if (p.g < d) { if (p.w) { p.d = 0; p.g++; if (p.g >= d) R.ripe[p.c] = (R.ripe[p.c] || 0) + 1; } else { p.d = (p.d || 0) + 1; if (p.d >= 2) { p.x = 1; R.dead++; } else R.dry++; } } } p.w = 0; }
  S.day++; S.min = DAY_START; S.wx = S.wn; S.wn = rollWx(S.day + 1); S.buff = null; S.opened = 0; S.talk = {}; S.gift = {};
  if (S.wx === 'storm') for (const id in S.plots) if (S.plots[id].c && Math.random() < .28) { S.plots[id].c = null; S.plots[id].g = 0; S.plots[id].x = 0; R.lost++; }
  if (S.wx !== 'sun') for (const id in S.plots) S.plots[id].w = 1;
  // 沒翻的地會長雜草、掉樹枝
  let jn = Object.keys(S.junk).length; for (let i = 0; i < 3 && jn < 8; i++) { const id = rint(FIELD.x, FIELD.x + FIELD.w - 1) + ',' + rint(FIELD.y, FIELD.y + FIELD.h - 1); if (!S.plots[id] && !S.junk[id] && Math.random() < .6) { S.junk[id] = Math.random() < .65 ? 'weed' : 'twig'; jn++; } }
  // 魔物夥伴
  S.pets.forEach((p, i) => {
    p.day = 0; if (p.job === 'farm') { let n = 0; for (const id in S.plots) if (S.plots[id].c && !S.plots[id].x && !S.plots[id].w && n < 8) { S.plots[id].w = 1; n++; } if (n) R.pets.push(`${p.n}幫忙澆了 ${n} 格`); }
    else if (p.job === 'rest') { const k = { slime: 'it_gel', lava: 'it_gel', wolf: 'it_tail', snow: 'it_tail', boar: 'it_mushroom', iron: 'it_ore' }[p.k]; give(k, 1 + Math.floor(p.f / 5)); R.pets.push(`${p.n}送來${itemName(k)}`); }
  });
  if (S.mate) { love(S.mate, 20); R.notes.push(`${VIL[S.mate].name}陪你冒險了一天，好感變好了`); S.mate = null; }
  if (S.spouse) { const g = pickOne(['dish_bakedpotato', 'dish_soup', 'dish_tomatoegg', 'it_red']); give(g); R.notes.push(`${VIL[S.spouse].name}準備了${itemName(g)}`); }
  S.hp = faint ? Math.round(S.mhp * .5) : S.mhp; S.rp = faint ? Math.round(S.mrp * .5) : S.mrp; save(); return R;
}

/* ---------- 音效（即時合成，不需音檔） ---------- */
const SFX = (() => {
  let ac = null; const on = () => S && S.sound;
  const ctx = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); } if (ac.state === 'suspended') ac.resume().catch(() => {}); return ac; };
  function tone(f0, f1, d, type = 'square', v = .05, at = 0) { if (!on()) return; const a = ctx(); if (!a) return; const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02); }
  function noise(d, v = .05, f = 1200) { if (!on()) return; const a = ctx(); if (!a) return; const n = a.sampleRate * d, b = a.createBuffer(1, n, a.sampleRate), q = b.getChannelData(0); for (let i = 0; i < n; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = a.createBufferSource(), l = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; l.type = 'bandpass'; l.frequency.value = f; g.gain.value = v; s.connect(l).connect(g).connect(a.destination); s.start(); }
  const seq = (ns, st, type, v) => ns.forEach((n, i) => tone(n, n, st * 1.6, type, v, i * st));
  return { unlock: ctx, swing: () => noise(.12, .09, 1800), hit: () => { tone(320, 90, .1, 'square', .06); noise(.07, .1, 700); }, hurt: () => tone(260, 70, .22, 'sawtooth', .06), pop: () => tone(300, 900, .12, 'sine', .09), dig: () => noise(.13, .16, 420), water: () => { noise(.22, .1, 2600); tone(900, 1500, .14, 'sine', .025); }, pick: () => tone(700, 1200, .09, 'triangle', .08), coin: () => seq([988, 1319], .07, 'square', .035), eat: () => seq([500, 620, 780], .06, 'triangle', .07), no: () => tone(200, 150, .14, 'square', .035), ok: () => seq([660, 880], .06, 'triangle', .07), win: () => seq([523, 659, 784, 1047], .09, 'triangle', .08), roll: () => noise(.16, .06, 900), boom: () => { tone(120, 35, .35, 'sawtooth', .1); noise(.3, .16, 260); }, bell: () => seq([1319, 1047], .12, 'sine', .07), magic: () => seq([700, 930, 1240], .05, 'sine', .07), arrow: () => { noise(.08, .08, 3000); tone(900, 400, .08, 'triangle', .04); }, step: () => tone(520, 600, .04, 'sine', .03), bite: () => seq([1400, 1800, 1400], .05, 'square', .05), love: () => seq([659, 784, 988, 1319], .13, 'sine', .08) };
})();
