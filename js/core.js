/* 存檔、背包、任務、音效、輸入 */
"use strict";
let S = null;
const $ = s => document.querySelector(s);
const rnd = (a, b) => a + Math.random() * (b - a), rint = (a, b) => Math.floor(rnd(a, b + 1)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- 存檔 ---------- */
let saveOK = true;
function readSave() { try { const j = JSON.parse(localStorage.getItem(SAVE_KEY)); return validSave(j) ? j : null; } catch (e) { return null; } }
function validSave(j) { return !!(j && j.v === 1 && j.inv && j.plots && Array.isArray(j.own) && j.day > 0); }
function save() { if (!S) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); saveOK = true; } catch (e) { saveOK = false; } }
function saveCode() { return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
function readCode(t) { try { const j = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); return validSave(j) ? j : null; } catch (e) { return null; } }

/* ---------- 背包 ---------- */
const has = k => S.inv[k] || 0;
function give(k, n = 1) { if (k === 'coin') S.coin += n; else S.inv[k] = has(k) + n; UI.hud(); UI.hot(); }
function take(k, n = 1) { S.inv[k] = has(k) - n; if (S.inv[k] <= 0) delete S.inv[k]; UI.hot(); }
const canMake = need => Object.keys(need).every(k => has(k) >= need[k]);
const payFor = need => Object.keys(need).forEach(k => take(k, need[k]));
const itemName = k => k === 'coin' ? '金幣' : (ITEMS[k] || GEAR[k]).name;

/* 工作類消耗：至少留 1 點體力，不會因為種田昏倒 */
function spend(n) { if (S.st <= n) { UI.toast('體力不夠了，吃點東西或回家睡覺'); SFX.no(); return false; } S.st -= n; UI.hud(); return true; }
function eat(k) {
  const it = ITEMS[k]; if (!it || !it.eat || !has(k)) return;
  if (S.st >= S.max && !it.buff) return UI.toast('體力是滿的，先留著吧');
  take(k); S.st = Math.min(S.max, S.st + it.eat); if (it.buff) S.buff = { k: it.buff, t: BUFFS[it.buff].t };
  SFX.eat(); UI.hud(); UI.toast(`吃了${it.name}，體力 +${it.eat}` + (it.buff ? `，${BUFFS[it.buff].name}` : '')); WORLD && WORLD.heal && WORLD.heal();
}
const buffed = k => S.buff && S.buff.k === k;

/* ---------- 任務 ---------- */
function count(k, n = 1) { S.stat[k] = (S.stat[k] || 0) + n; checkQuest(); }
function checkQuest() {
  let q = QUESTS[S.q];
  while (q && (S.stat[q.k] || 0) >= q.n) {
    const g = q.gift; S.q++; for (const k in g) give(k, g[k]);
    UI.toast('任務完成！獲得 ' + Object.keys(g).map(k => itemName(k) + '×' + g[k]).join('、'), 1); SFX.win(); q = QUESTS[S.q];
  }
  UI.quest();
}

/* ---------- 換日 ---------- */
function nextDay(faint) {
  const ripe = {}; let dry = 0;
  for (const id in S.plots) {
    const p = S.plots[id]; if (p.c) { if (p.w) { if (p.g < CROPS[p.c].days) { p.g++; if (p.g >= CROPS[p.c].days) ripe[p.c] = (ripe[p.c] || 0) + 1; } } else if (p.g < CROPS[p.c].days) dry++; }
    p.w = 0;
  }
  S.day++; S.min = DAY_START; S.st = faint ? Math.round(S.max * .6) : S.max; S.opened = 0; S.buff = null; save();
  return { ripe, dry };
}

/* ---------- 音效（即時合成，不需音檔） ---------- */
const SFX = (() => {
  let ac = null; const on = () => S && S.sound;
  const ctx = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); } if (ac.state === 'suspended') ac.resume().catch(() => {}); return ac; };
  function tone(f0, f1, d, type = 'square', v = .05, at = 0) { if (!on()) return; const a = ctx(); if (!a) return; const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02); }
  function noise(d, v = .05, f = 1200) { if (!on()) return; const a = ctx(); if (!a) return; const n = a.sampleRate * d, b = a.createBuffer(1, n, a.sampleRate), q = b.getChannelData(0); for (let i = 0; i < n; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = a.createBufferSource(), l = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; l.type = 'bandpass'; l.frequency.value = f; g.gain.value = v; s.connect(l).connect(g).connect(a.destination); s.start(); }
  const seq = (ns, st, type, v) => ns.forEach((n, i) => tone(n, n, st * 1.6, type, v, i * st));
  return { unlock: ctx, swing: () => noise(.12, .09, 1800), hit: () => { tone(320, 90, .1, 'square', .06); noise(.07, .1, 700); }, hurt: () => tone(260, 70, .22, 'sawtooth', .06), pop: () => tone(300, 900, .12, 'sine', .09), dig: () => noise(.13, .16, 420), water: () => { noise(.22, .1, 2600); tone(900, 1500, .14, 'sine', .025); }, pick: () => tone(700, 1200, .09, 'triangle', .08), coin: () => seq([988, 1319], .07, 'square', .035), eat: () => seq([500, 620, 780], .06, 'triangle', .07), no: () => tone(200, 150, .14, 'square', .035), ok: () => seq([660, 880], .06, 'triangle', .07), win: () => seq([523, 659, 784, 1047], .09, 'triangle', .08), roll: () => noise(.16, .06, 900), boom: () => { tone(120, 35, .35, 'sawtooth', .1); noise(.3, .16, 260); }, bell: () => seq([1319, 1047], .12, 'sine', .07), charge: () => tone(400, 800, .2, 'sine', .04) };
})();

/* ---------- 輸入：搖桿、按鈕、鍵盤合在一起 ---------- */
const IN = { x: 0, y: 0, a: false, ap: false, ar: false, bp: false, keys: {}, jx: 0, jy: 0 };
function initInput() {
  const K = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
  addEventListener('keydown', e => {
    if (/INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (UI.busy()) { if (e.code === 'Escape') UI.close(); return; }
    if (K[e.code]) { IN.keys[K[e.code]] = 1; e.preventDefault(); }
    if (e.repeat) return;
    if (e.code === 'KeyJ' || e.code === 'Space') { IN.a = IN.ap = true; e.preventDefault(); if (document.activeElement) document.activeElement.blur(); }
    if (e.code === 'KeyK' || e.code === 'ShiftLeft') IN.bp = true;
    if (e.code === 'KeyI' || e.code === 'KeyB') UI.bag();
    if (/^Digit[1-9]$/.test(e.code)) UI.hotPick(+e.code.slice(5) - 1);
  });
  addEventListener('keyup', e => { if (K[e.code]) delete IN.keys[K[e.code]]; if (e.code === 'KeyJ' || e.code === 'Space') { if (IN.a) IN.ar = true; IN.a = false; } });
  addEventListener('blur', () => { IN.keys = {}; IN.a = false; IN.jx = IN.jy = 0; });
  const joy = $('#joy'), knob = $('#knob'); let id = null, ox = 0, oy = 0;
  const mv = e => { let dx = e.clientX - ox, dy = e.clientY - oy; const l = Math.hypot(dx, dy), m = 46; if (l > m) { dx *= m / l; dy *= m / l; } knob.style.transform = `translate(${dx}px,${dy}px)`; if (l < 9) IN.jx = IN.jy = 0; else { IN.jx = dx / m; IN.jy = dy / m; } };
  joy.addEventListener('pointerdown', e => { id = e.pointerId; try { joy.setPointerCapture(id); } catch (x) {} const r = $('#ring').getBoundingClientRect(); ox = r.left + r.width / 2; oy = r.top + r.height / 2; mv(e); e.preventDefault(); });
  joy.addEventListener('pointermove', e => { if (e.pointerId === id) mv(e); });
  const up = e => { if (e.pointerId !== id) return; id = null; IN.jx = IN.jy = 0; knob.style.transform = ''; }; joy.addEventListener('pointerup', up); joy.addEventListener('pointercancel', up);
  const btn = (el, dn, u) => { el.addEventListener('pointerdown', e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) {} el.classList.add('on'); SFX.unlock(); dn(); }); const f = () => { el.classList.remove('on'); u && u(); }; el.addEventListener('pointerup', f); el.addEventListener('pointercancel', f); el.addEventListener('contextmenu', e => e.preventDefault()); };
  btn($('#bA'), () => { if (!UI.busy()) IN.a = IN.ap = true; }, () => { if (IN.a) IN.ar = true; IN.a = false; });
  btn($('#bB'), () => { if (!UI.busy()) IN.bp = true; });
  $('#bBag').addEventListener('click', () => UI.bag());
}
function pollInput() { const k = IN.keys; let x = (k.r ? 1 : 0) - (k.l ? 1 : 0) + IN.jx, y = (k.d ? 1 : 0) - (k.u ? 1 : 0) + IN.jy; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } IN.x = x; IN.y = y; }
function endInput() { IN.ap = IN.bp = IN.ar = false; }
