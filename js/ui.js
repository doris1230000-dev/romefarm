/* 介面：上方資訊、快捷列、各種面板、標題畫面 */
"use strict";
const UI = (() => {
  let open = false, onClose = null, map = 'farm', raf = 0, last = {};
  const panel = $('#panel'), box = $('#box');
  const btn = (t, a, c = '', dis = 0) => `<button class="b ${c}" data-a="${a}" ${dis ? 'disabled' : ''}>${t}</button>`;
  const head = (t, x = 1) => `<header><h2>${t}</h2>${x ? '<button class="x" data-a="close" aria-label="關閉">✕</button>' : ''}</header>`;
  function show(h, o = {}) { cancelAnimationFrame(raf); const top = o.keep ? box.scrollTop : 0; open = true; box.className = o.cls || ''; box.innerHTML = h; panel.hidden = false; onClose = o.onClose || null; panel.dataset.lock = o.lock ? 1 : ''; box.scrollTop = top; IN.keys = {}; IN.a = false; }
  function close(force) { if (!open || (panel.dataset.lock && force !== 1)) return; cancelAnimationFrame(raf); open = false; panel.hidden = true; box.innerHTML = ''; const f = onClose; onClose = null; save(); f && f(); hud(); hot(); }
  const acts = {};
  panel.addEventListener('click', e => { if (e.target === panel) return close(); const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [a, ...v] = b.dataset.a.split(':'); SFX.unlock(); if (a === 'close') close(1); else acts[a] && acts[a](...v); });

  /* ---------- 上方資訊 ---------- */
  function set(id, v) { if (last[id] !== v) { last[id] = v; const e = $(id); if (e) e.textContent = v; } }
  function hud() { if (!S) return; set('#coin', S.coin); const p = clamp(S.st / S.max, 0, 1); $('#stf').style.width = p * 100 + '%'; $('#stf').className = p < .25 ? 'low' : ''; set('#stn', Math.ceil(S.st)); tick(1); }
  function tick() { if (!S) return; const m = Math.floor(S.min / 10) * 10; set('#clock', `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`); set('#day', `第 ${S.day} 天`); const n = S.min >= OPEN_AT ? 'eve' : ''; if (last.sun !== n) { last.sun = n; $('#sun').className = n; } const b = S.buff ? `${BUFFS[S.buff.k].name} ${Math.ceil(S.buff.t)}秒` : ''; if (last.buff !== b) { last.buff = b; $('#buff').textContent = b; $('#buff').hidden = !b; } }
  function quest() { const q = QUESTS[S.q], e = $('#quest'); if (!q) { e.hidden = true; return; } e.hidden = false; e.innerHTML = `<b>目標</b>${q.t}<i>${Math.min(S.stat[q.k] || 0, q.n)}/${q.n}</i>`; }
  function toast(t, big) { const e = $('#toast'), o = document.createElement('p'); o.textContent = t; if (big) o.className = 'big'; while (e.children.length > 1) e.firstChild.remove(); e.append(o); setTimeout(() => o.remove(), big ? 3600 : 2000); }
  const gots = {}; function got(k, n) { const g = $('#got'); let o = gots[k]; if (!o) { o = gots[k] = { n: 0, e: document.createElement('p') }; g.append(o.e); } o.n += n; o.e.innerHTML = ico(k === 'coin' ? 'fx_coin' : k) + '+' + o.n; clearTimeout(o.t); o.t = setTimeout(() => { o.e.remove(); delete gots[k]; }, 1600); }
  function action(l, k) { if (last.act !== l + k) { last.act = l + k; $('#bA').firstElementChild.textContent = l; $('#bA').dataset.k = k; } }
  function boss(v) { $('#boss').hidden = !(v > 0); if (v > 0) $('#bossf').style.width = v * 100 + '%'; }
  function flash() { const f = $('#flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }

  /* ---------- 快捷列 ---------- */
  function hotList() { if (!S) return []; const ks = Object.keys(ITEMS).filter(k => has(k) || (WORLD && WORLD.hold && WORLD.hold.includes(k))); if (map === 'farm') return ks.filter(k => ITEMS[k].seed); if (map === 'shop') return ks.filter(k => ITEMS[k].dish); return ks.filter(k => ITEMS[k].eat).sort((a, b) => ITEMS[b].eat - ITEMS[a].eat); }
  function hot() {
    if (!S) return; const l = hotList(); if (map === 'farm' && !has(S.seed) && l.length) S.seed = l[0];
    const e = $('#hot'), tip = map === 'farm' ? '沒有種子了，去雜貨攤買' : map === 'shop' ? '沒有料理，先到爐灶下廚' : '沒有食物可以補體力';
    e.innerHTML = `<span>${map === 'farm' ? '種子' : map === 'shop' ? '料理' : '吃'}</span>` + (l.length ? l.map((k, i) => `<button data-i="${i}" class="${map === 'farm' && k === S.seed ? 'sel' : ''}" aria-label="${ITEMS[k].name}">${ico(k)}<b>${has(k)}</b></button>`).join('') : `<em>${tip}</em>`);
  }
  function hotPick(i) { const k = hotList()[i]; if (!k || busy()) return; if (map === 'farm') { S.seed = k; SFX.pick(); toast(`選了${ITEMS[k].name}`); hot(); } else if (map === 'shop') { if (WORLD.sv) WORLD.pickDish(k); else toast('到櫃台開店後才能端料理'); } else eat(k); }
  $('#hot').addEventListener('click', e => { const b = e.target.closest('button'); if (b) hotPick(+b.dataset.i); });

  /* ---------- 背包 ---------- */
  let pick = null;
  function bag() {
    if (busy() || !S || (WORLD && WORLD.sv)) return; pick = null; drawBag();
  }
  function drawBag(keep) {
    const ks = Object.keys(ITEMS).filter(has); if (pick && !has(pick)) pick = null; const it = pick && ITEMS[pick];
    show(head('背包') + `<div class="slots">${ks.map(k => `<button class="slot ${k === pick ? 'sel' : ''}" data-a="pick:${k}">${ico(k)}<b>${has(k)}</b></button>`).join('') || '<p class="mut">空空的。</p>'}</div>`
      + `<div class="info">${it ? `<div>${ico(pick)}</div><p><b>${it.name}</b><br>${[it.eat ? `吃了體力 +${it.eat}` : '', it.buff ? BUFFS[it.buff].name + ` ${BUFFS[it.buff].t} 秒` : '', it.price ? `餐廳售價 ${it.price}` : '', it.sell ? `收購價 ${it.sell}` : ''].filter(Boolean).join('，')}</p>${it.eat ? btn('吃掉', 'eat:' + pick, 'g') : ''}` : '<p class="mut">點一樣東西看說明。</p>'}</div>`
      + `<h3>裝備</h3><div class="gear">${S.own.map(g => `<button class="gr ${S.w === g || S.s === g ? 'sel' : ''}" data-a="equip:${g}">${ico(g)}<span><b>${GEAR[g].name}</b><small>${GEAR[g].atk ? '攻擊 ' + GEAR[g].atk : '減傷 ' + GEAR[g].def * 100 + '%'}</small></span></button>`).join('')}</div>`
      + `<div class="row">${map === 'forest' ? btn('回農場', 'home', 'o') : ''}${btn('設定與存檔', 'set')}</div>`, { keep });
  }
  acts.pick = k => { pick = k; SFX.pick(); drawBag(1); }; acts.eat = k => { eat(k); drawBag(1); };
  acts.equip = g => { if (GEAR[g].slot === 'w') S.w = g; else S.s = S.s === g ? null : g; SFX.ok(); drawBag(1); };
  acts.home = () => { close(1); WORLD.gate = null; WORLD.go('farm'); };

  /* ---------- 設定 ---------- */
  acts.set = (m) => show(head('設定與存檔') + `<div class="row">${btn('音效：' + (S.sound ? '開' : '關'), 'snd')}</div><p>遊戲會自動存在這個瀏覽器。${saveOK ? '' : '<b class="bad">目前瀏覽器不允許存檔，請用存檔碼保留進度。</b>'}換手機或想保險一點，可以把存檔碼複製起來。</p><textarea id="code" rows="3" spellcheck="false" aria-label="存檔碼">${esc(saveCode())}</textarea><p class="mut" id="cmsg">${m || '要讀取別的進度，把存檔碼貼進上面的框，再按「讀取」。'}</p><div class="row">${btn('複製存檔碼', 'copy', 'g')}${btn('讀取', 'loadc')}</div><div class="row">${btn('重新開始遊戲', 'reset', 'r')}</div>`);
  acts.snd = () => { S.sound = S.sound ? 0 : 1; SFX.ok(); acts.set(); };
  acts.copy = async () => { const t = $('#code'), m = $('#cmsg'); try { await navigator.clipboard.writeText(t.value); m.textContent = '已複製。'; } catch (e) { t.focus(); t.select(); m.textContent = '已全選，請按複製。'; } };
  acts.loadc = () => { const j = readCode($('#code').value); if (!j) { $('#cmsg').textContent = '這串存檔碼讀不出來，請確認有完整貼上。'; return SFX.no(); } S = j; save(); close(1); WORLD.go('farm'); };
  acts.reset = () => show(head('重新開始？') + `<p>目前第 ${S.day} 天的進度會全部清掉，沒辦法復原。</p><div class="row">${btn('不要', 'close')}${btn('清掉重來', 'reset2', 'r')}</div>`);
  acts.reset2 = () => { S = newSave(); save(); close(1); WORLD.go('farm'); };

  /* ---------- 爐灶 ---------- */
  const needs = n => Object.keys(n).map(k => `<span class="nd ${has(k) >= n[k] ? '' : 'no'}">${ico(k)}${has(k)}/${n[k]}</span>`).join('');
  function kitchen(keep) {
    show(head('爐灶') + `<p class="mut">選一道菜，看準時機起鍋。落在綠色區就多做一份。每次耗 ${COST.cook} 體力。</p><div class="list">` + RECIPES.map(r => { const it = ITEMS[r.id], miss = Object.keys(r.need).filter(k => has(k) < r.need[k]); return `<div class="li"><div class="pic">${ico(r.id)}<i>${has(r.id)}</i></div><div class="tx"><b>${it.name}</b><small>體力 +${it.eat}${it.buff ? '，' + BUFFS[it.buff].name : ''}，售價 ${it.price}</small><div class="nds">${needs(r.need)}</div>${miss.length ? `<small class="how">缺${miss.map(k => ITEMS[k].name + '（' + (ITEMS[k].from || '自己種') + '）').join('、')}</small>` : ''}</div>${btn('下廚', 'cook:' + r.id, 'g', miss.length)}</div>`; }).join('') + '</div>', { keep: keep === 1 });
  }
  let ck = null;
  acts.cook = id => {
    const r = RECIPES.find(q => q.id === id); if (!canMake(r.need)) return; if (!spend(COST.cook)) return; payFor(r.need); const w = 20, x = rnd(30, 74); ck = { id, x, w, v: 0, t0: performance.now(), done: 0 };
    show(head(ITEMS[id].name, 0) + `<div class="cook"><div class="big">${ico(id)}</div><div class="gauge"><i style="left:${x}%;width:${w}%"></i><u id="ndl"></u></div><p id="cres">指針進到綠色區時按下去！</p><div class="row" id="cbtn">${btn('起鍋！', 'done', 'o xl')}</div></div>`, { lock: 1 });
    const go = t => { if (!ck || ck.done) return; const q = ((t - ck.t0) / 1150) % 2; ck.v = (q > 1 ? 2 - q : q) * 100; const n = $('#ndl'); if (n) n.style.left = ck.v + '%'; raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go);
  };
  acts.done = () => { if (!ck || ck.done) return; ck.done = 1; const hit = ck.v >= ck.x - 1 && ck.v <= ck.x + ck.w + 1, n = hit ? 2 : 1, r = RECIPES.find(q => q.id === ck.id); give(ck.id, n); count('cook'); hit ? SFX.win() : SFX.ok(); $('#cres').innerHTML = hit ? '<b class="good">完美！多做出一份</b>' : '做好了，得到一份'; $('#cbtn').innerHTML = btn('回菜單', 'kit') + btn('再煮一份', 'cook:' + ck.id, 'g', !canMake(r.need)); };
  acts.kit = () => kitchen();

  /* ---------- 工坊 ---------- */
  function bench() { show(head('工坊') + `<p class="mut">木材敲樹樁，鐵礦石敲礦石，都在森林裡。</p><div class="list">` + Object.keys(GEAR).filter(g => GEAR[g].need).map(g => { const it = GEAR[g], own = S.own.includes(g); return `<div class="li"><div class="pic">${ico(g)}</div><div class="tx"><b>${it.name}</b><small>${it.atk ? `攻擊 ${it.atk}（現在 ${GEAR[S.w].atk}），` : ''}${it.desc}</small><div class="nds">${own ? '' : needs(it.need)}</div></div>${own ? '<span class="own">已擁有</span>' : btn('打造', 'make:' + g, 'g', !canMake(it.need))}</div>`; }).join('') + '</div>'); }
  acts.make = g => { const it = GEAR[g]; if (!canMake(it.need) || S.own.includes(g) || !spend(COST.craft)) return; payFor(it.need); S.own.push(g); if (it.slot === 'w') S.w = g; else S.s = g; SFX.win(); toast(`做出${it.name}，已經裝備好了`, 1); count('craft'); bench(); };

  /* ---------- 雜貨攤 ---------- */
  let tab = 'buy';
  function shop(keep) {
    const sells = Object.keys(ITEMS).filter(k => has(k) && !ITEMS[k].seed), pr = k => ITEMS[k].sell || Math.round(ITEMS[k].price * .5);
    show(head('雜貨攤') + `<div class="tabs"><button class="${tab === 'buy' ? 'on' : ''}" data-a="tab:buy">買種子</button><button class="${tab === 'sell' ? 'on' : ''}" data-a="tab:sell">賣東西</button><span class="cn">${ico('fx_coin')}${S.coin}</span></div><div class="list">` + (tab === 'buy' ? Object.keys(CROPS).map(c => { const C = CROPS[c], k = 'seed_' + c; return `<div class="li"><div class="pic">${ico(k)}<i>${has(k)}</i></div><div class="tx"><b>${ITEMS[k].name}</b><small>${C.days} 天成熟，一次收 ${C.yield} 個${C.regrow ? `，之後每 ${C.regrow} 天再收` : ''}</small></div><div class="two">${btn(C.seed + ' 元', `buy:${c}:1`, 'g', S.coin < C.seed)}${btn('買 5 包', `buy:${c}:5`, '', S.coin < C.seed * 5)}</div></div>`; }).join('') : sells.map(k => `<div class="li"><div class="pic">${ico(k)}<i>${has(k)}</i></div><div class="tx"><b>${ITEMS[k].name}</b><small>${ITEMS[k].dish ? '在餐廳賣可以賣到 ' + ITEMS[k].price : '一個 ' + pr(k) + ' 元'}</small></div><div class="two">${btn('賣 ' + pr(k), `sell:${k}:1`, 'g')}${btn('全賣', `sell:${k}:${has(k)}`)}</div></div>`).join('') || '<p class="mut">沒有可以賣的東西。</p>') + '</div>', { keep });
  }
  acts.tab = t => { tab = t; SFX.ok(); shop(); };
  acts.buy = (c, n) => { n = +n; const p = CROPS[c].seed * n; if (S.coin < p) return SFX.no(); S.coin -= p; give('seed_' + c, n); SFX.coin(); shop(1); };
  acts.sell = (k, n) => { n = Math.min(+n, has(k)); if (n < 1) return; const p = ITEMS[k].sell || Math.round(ITEMS[k].price * .5); take(k, n); give('coin', p * n); SFX.coin(); shop(1); };

  /* ---------- 睡覺、換日 ---------- */
  function sleep() { const dry = Object.values(S.plots).filter(p => p.c && !p.w && p.g < CROPS[p.c].days).length; show(head('要睡到明天嗎？') + `<p>體力會全滿，遊戲會存檔。${dry ? `<br><b class="bad">還有 ${dry} 格作物沒澆水，今天不會長大。</b>` : ''}${S.min < OPEN_AT && S.opened !== S.day ? '<br>今天還沒開店，17:00 後可以營業。' : ''}</p><div class="row">${btn('再忙一下', 'close')}${btn('睡覺', 'zzz', 'g')}</div>`); }
  function morning(r, msg) { const g = Object.keys(r.ripe).map(c => `${CROPS[c].name} ${r.ripe[c]} 格`).join('、'); show(`<div class="dawn"><h2>第 ${S.day} 天</h2><p>${msg}</p><ul>${g ? `<li>${g}可以收成了</li>` : ''}${r.dry ? `<li>${r.dry} 格沒澆水，沒有長大</li>` : ''}<li>森林的怪物和礦石都回來了</li></ul><div class="row">${btn('起床', 'wake', 'g xl')}</div></div>`, { lock: 1 }); }
  acts.zzz = () => { SFX.bell(); morning(nextDay(), '睡得很飽，體力全滿。'); }; acts.wake = () => { close(1); WORLD.go('farm'); };
  function lateNight() { morning(nextDay(), '忙到半夜睡著了，被雜貨攤老闆扛回家。'); }
  function faint() { WORLD.sv = null; morning(nextDay(1), '體力用完昏倒了，被送回家休息，體力只恢復六成。東西都還在。'); }

  /* ---------- 餐廳 ---------- */
  function openShop() {
    const ds = Object.keys(ITEMS).filter(k => ITEMS[k].dish && has(k)), n = ds.reduce((a, k) => a + has(k), 0), why = S.opened === S.day ? '今天已經營業過了，明天再開。' : S.min < OPEN_AT ? '17:00 才有客人，先去種菜或冒險吧。' : !n ? '還沒有料理，先到爐灶下廚。' : '';
    show(head('準備開店') + `<p>${why || `今晚可以賣 ${n} 份。客人點了什麼，就來櫃台拿，再端到桌邊。送得越快小費越多，一次最多端兩份。`}</p><div class="slots">${ds.map(k => `<div class="slot">${ico(k)}<b>${has(k)}</b><small>${ITEMS[k].price} 元</small></div>`).join('')}</div>${S.best ? `<p class="mut">單日最高營業額：${S.best}</p>` : ''}<div class="row">${why && S.min < OPEN_AT && S.opened !== S.day ? btn('休息到 17:00', 'wait') : ''}${btn('開始營業', 'open', 'g', !!why)}</div>`);
  }
  acts.wait = () => { S.min = OPEN_AT; SFX.bell(); tick(); openShop(); }; acts.open = () => { close(1); WORLD.startService(); };
  function svBar() { const v = WORLD && WORLD.sv; $('#sv').hidden = !v; $('#quest').classList.toggle('off', !!v); if (v) { set('#svm', v.money + v.tip); set('#svo', v.ok); } }
  function svTime(t) { $('#svf').style.width = clamp(t / 90, 0, 1) * 100 + '%'; }
  function serviceEnd(v, rec) { SFX.win(); show(`<div class="dawn"><h2>${rec ? '新紀錄！' : '今晚打烊'}</h2><p class="sum">${v.money + v.tip}<small>元</small></p><ul>${Object.keys(v.sold).map(k => `<li>${ico(k)}${ITEMS[k].name} ×${v.sold[k]}</li>`).join('')}<li>料理 ${v.money} 元，小費 ${v.tip} 元</li><li>${v.miss ? `${v.miss} 位客人等不及走了` : '每位客人都很滿意'}</li></ul><div class="row">${btn('收店', 'close', 'g xl')}</div></div>`, { lock: 1 }); }
  function clear() { show(`<div class="dawn"><h2>試玩版完成！</h2><div class="big">${ico('it_butter')}</div><p>你在第 ${S.day} 天打敗焦黑吐司王，帶回黃金奶油。</p><ul><li>收成 ${S.stat.harvest || 0} 次，下廚 ${S.stat.cook || 0} 次</li><li>打倒 ${S.stat.kill || 0} 隻怪，服務 ${S.stat.serve || 0} 位客人</li><li>單日最高營業額 ${S.best || 0} 元</li></ul><p class="mut">可以繼續玩，吐司王每天都會回來。</p><div class="row">${btn('繼續玩', 'close', 'g xl')}</div></div>`, { lock: 1 }); }

  /* ---------- 標題 ---------- */
  function poster() {
    const cv = $('#poster'), d = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight; cv.width = W * d; cv.height = H * d; const c = cv.getContext('2d'); c.scale(d, d); const u = Math.min(W / 400, H / 560), gy = H * .66;
    c.fillStyle = lg(c, 0, gy, '#5fc3ee', '#d9f4ff'); c.fillRect(0, 0, W, H); c.globalAlpha = .9; [[.16, .3, 1], [.86, .24, 1.2], [.6, .4, .7]].forEach(([x, y, s]) => sh(c, [el(W * x, H * y, 44 * s * u, 15 * s * u), el(W * x - 14 * u * s, H * y - 11 * u * s, 20 * s * u, 15 * s * u), el(W * x + 14 * u * s, H * y - 15 * u * s, 24 * s * u, 19 * s * u)], '#fff', { lw: 0 })); c.globalAlpha = 1;
    sh(c, [el(W * .1, gy + 40 * u, W * .5, 110 * u), el(W * .85, gy + 50 * u, W * .55, 140 * u)], '#9ed8b4', { lw: 0 }); sh(c, [el(W * .5, gy + 90 * u, W * .8, 130 * u)], '#8ccf74', { lw: 0 }); c.fillStyle = lg(c, gy, H, '#a9d86c', '#7fbe4e'); c.fillRect(0, gy + 30 * u, W, H);
    const put = (k, x, y, w) => { const a = ART[k], h = w * a.height / a.width; c.drawImage(a, x - w / 2, y - h * .95, w, h); };
    const X = W / 2; for (let i = -6; i < 7; i++) if (Math.abs(i) > 1) put(i % 2 ? 'o_pine' : 'o_tree_dark', X + i * 62 * u, gy + 22 * u + (i % 3) * 5, 84 * u);
    put('b_shop', X + 88 * u, gy + 66 * u, 216 * u); put('b_house', X - 112 * u, gy + 62 * u, 176 * u); put('o_tree_fruit', X - 218 * u, gy + 82 * u, 116 * u); put('o_tree', X + 226 * u, gy + 88 * u, 116 * u);
    ln(c, [[X + 30 * u, gy + 70 * u], [X + 10 * u, gy + 110 * u, X + 40 * u, H + 40]], '#d6b172', 74 * u); ln(c, [[X + 30 * u, gy + 70 * u], [X + 10 * u, gy + 110 * u, X + 40 * u, H + 40]], '#f0d59d', 64 * u);
    [['crop_wheat_ripe', -186], ['crop_tomato_ripe', -140], ['crop_potato_ripe', -94]].forEach(([k, x]) => { put('soil_wet', X + x * u, gy + 122 * u, 48 * u); put(k, X + x * u, gy + 110 * u, 48 * u); });
    put('hero_down', X + 18 * u, gy + 138 * u, 112 * u); put('mob_slime', X + 112 * u, gy + 126 * u, 66 * u); put('mob_mushroom', X + 172 * u, gy + 112 * u, 62 * u); put('mob_chili', X - 34 * u - 14, gy + 96 * u, 34 * u);
  }
  function title(sv) { $('#load').hidden = true; poster(); $('#tb').innerHTML = (sv ? `<button class="b g xl" id="go1">繼續第 ${sv.day} 天</button><button class="b" id="go0">新遊戲</button>` : '<button class="b g xl" id="go0">開始遊戲</button>'); addEventListener('resize', poster);
    const start = s => { S = s; save(); removeEventListener('resize', poster); $('#title').hidden = true; $('#app').hidden = false; SFX.unlock(); SFX.win(); boot(); };
    $('#go0').onclick = () => { if (sv && !$('#go0').dataset.sure) { $('#go0').dataset.sure = 1; $('#go0').textContent = '會清掉舊進度，再按一次確定'; return; } start(newSave()); }; if (sv) $('#go1').onclick = () => start(sv); }
  const busy = () => open;
  function mode(m) { map = m; last.act = ''; $('#app').dataset.map = m; svBar(); }
  return { busy, close: () => close(), toast, hud, tick, hot, hotPick, quest, got, action, boss, flash, mode, bag, kitchen, bench, shop, sleep, lateNight, faint, openShop, svBar, svTime, serviceEnd, clear, title };
})();

/* ---------- 啟動 ---------- */
function boot() {
  initInput(); const st = $('#cv'), dpr = Math.min(window.devicePixelRatio || 1, 2);
  GAME = new Phaser.Game({ type: Phaser.AUTO, parent: 'cv', backgroundColor: '#7fb84f', banner: false, disableContextMenu: true, scale: { mode: Phaser.Scale.NONE, width: Math.max(1, st.clientWidth * dpr), height: Math.max(1, st.clientHeight * dpr), zoom: 1 / dpr }, input: { keyboard: false, mouse: false, touch: false, gamepad: false }, audio: { noAudio: true }, render: { antialias: true, powerPreference: 'default' }, scene: World });
  GAME.dpr = dpr;
  const fit = () => { const w = st.clientWidth, h = st.clientHeight; if (!w || !h) return; GAME.scale.resize(w * dpr, h * dpr); GAME.canvas.style.width = w + 'px'; GAME.canvas.style.height = h + 'px'; if (WORLD && WORLD.cameras && WORLD.p) { WORLD.resize(); WORLD.cam(1); } };
  const ro = new ResizeObserver(fit); ro.observe(st); GAME.events.once('ready', fit); document.addEventListener('visibilitychange', () => { if (document.hidden && !(WORLD && WORLD.sv)) save(); });
  if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => ({ save: S }));
}
(async () => {
  const bar = $('#loadf'); await Promise.all([buildArt(v => { bar.style.width = v * 100 + '%'; }), document.fonts ? Promise.race([document.fonts.load('20px Huninn', '主廚'), new Promise(r => setTimeout(r, 2500))]).catch(() => {}) : 0]);
  let h = null; try { const c = window.claude && window.claude.hot; h = c && c.data && c.data.save; } catch (e) {} UI.title(readSave() || (validSave(h) ? h : null));
})();
