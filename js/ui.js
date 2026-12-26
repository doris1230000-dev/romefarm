/* 介面：上方資訊、快捷列、招式、小地圖、各種面板、標題畫面 */
"use strict";
const UI = (() => {
  let open = false, onClose = null, map = 'farm', raf = 0, last = {};
  const panel = $('#panel'), box = $('#box'), acts = {};
  const btn = (t, a, c = '', dis = 0) => `<button class="b ${c}" data-a="${a}" ${dis ? 'disabled' : ''}>${t}</button>`;
  const head = (t, x = 1) => `<header><h2>${t}</h2>${x ? '<button class="x" data-a="close" aria-label="關閉">✕</button>' : ''}</header>`;
  const tabs = (l, cur, a, r = '') => `<div class="tabs">${l.map(([k, n]) => `<button class="${k === cur ? 'on' : ''}" data-a="${a}:${k}">${n}</button>`).join('')}${r}</div>`;
  const coin = () => `<span class="cn">${ico('fx_coin')}${S.coin}</span>`;
  const li = (pic, n, t, s, r = '') => `<div class="li"><div class="pic">${ico(pic)}${n === '' ? '' : `<i>${n}</i>`}</div><div class="tx"><b>${t}</b>${s}</div>${r}</div>`, sm = t => `<small>${t}</small>`;
  function show(h, o = {}) { if (!open && !/say|band/.test(o.cls || '')) SFX.page(); SFX.loop('sizzle', 0); cancelAnimationFrame(raf); const top = o.keep ? box.scrollTop : 0; open = true; box.className = o.cls || ''; box.innerHTML = h; panel.hidden = false; panel.className = /^say/.test(o.cls || '') ? 'talk' + o.cls.slice(3) : o.cls === 'band' ? 'bandp' : ''; onClose = o.onClose || null; panel.dataset.lock = o.lock ? 1 : ''; box.scrollTop = top; if (WORLD && WORLD.up1) WORLD.up1(); }
  function close(force) { if (!open || (panel.dataset.lock && force !== 1)) return; SFX.loop('sizzle', 0); if (!/^say/.test(box.className)) SFX.shut(); cancelAnimationFrame(raf); open = false; panel.hidden = true; box.innerHTML = ''; const f = onClose; onClose = null; save(); f && f(); hud(); hot(); quest(); }
  let opened = 0; panel.addEventListener('click', e => { if (performance.now() - opened < 120) return; if (/ cine/.test(box.className) && !e.target.closest('[data-a]')) return STORY.next(); if (e.target === panel) return close(); const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [a, ...v] = b.dataset.a.split(':'); SFX.unlock(); if (a === 'close') close(1); else acts[a] && acts[a](...v); });

  /* ---------- 上方資訊 ---------- */
  function set(id, v) { if (last[id] !== v) { last[id] = v; const e = $(id); if (e) e.textContent = v; } }
  function meter(id, v, m) { const p = clamp(v / m, 0, 1); $(id + 'f').style.width = p * 100 + '%'; $(id + 'f').classList.toggle('low', p < .25); set(id + 'n', Math.ceil(v)); }
  function hud() { if (!S) return; set('#coin', S.coin); meter('#hp', S.hp, S.mhp); meter('#rp', S.rp, S.mrp); const f = 'f_' + weapon().look; if (last.face !== f) { last.face = f; $('#face').src = iconURL(f); } const tl = map === 'farm' ? toolPic() : S.w || 'ui_bag'; if (last.tl !== tl) { last.tl = tl; $('#tool').src = iconURL(tl); } tick(); }
  const toolPic = () => S.tool === 'seed' ? S.seed : 'ui_' + S.tool;
  function bar(t) { set('#place', t); const p = $('#place'); p.classList.remove('go'); void p.offsetWidth; p.classList.add('go'); }
  function tick() { if (!S) return; const m = Math.floor(S.min / 10) * 10; set('#clock', `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`); set('#yr', Math.floor((S.day - 1) / 120) + 1 + '年'); set('#day', `${dateText(S.day).replace(/ 日$/, '').replace(' ', '')}【${'一二三四五六日'[(S.day - 1) % 7]}】`); if (last.wx !== S.wx + seaOf()) { last.wx = S.wx + seaOf(); $('#wx').src = iconURL('wx_' + S.wx); $('#wx').alt = WX[S.wx]; } const b = S.buff ? `${BUFFS[S.buff.k].name} ${Math.ceil(S.buff.t)}秒` : ''; if (last.buff !== b) { last.buff = b; $('#buff').textContent = b; $('#buff').hidden = !b; } if (WORLD && WORLD.cool) for (const k of weapon().sk) { const e = document.querySelector(`#skills [data-k=${k}] u`), c = WORLD.cool[k] || 0; if (e) e.style.height = clamp(c / SKILLS[k].cd, 0, 1) * 100 + '%'; } }
  $('#quest').addEventListener('click', () => { if (WORLD && !WORLD.sv && !WORLD.cine && !WORLD.ed && !WORLD.leaving && !open) TODAY.open(); });
  function quest() { const sv = WORLD && WORLD.sv; $('#quest').classList.toggle('goals', !!sv); if (sv) { const h = '<b>今晚目標</b>' + RESTO.live(sv); if (last.gl !== h) { last.gl = h; $('#quest').innerHTML = h; } $('#quest').hidden = false; return; } last.gl = ''; const q = QUESTS[S.q], e = $('#quest'), n = S.rq.filter(reqReady).length; const g = STORY.goal(), dg = DATING.goal() || FAIR.goal() || CON.goal() || VIP.goal(); TODAY.check(); const tl = TODAY.line(); e.hidden = !q && !n && !g && !dg && !tl; e.innerHTML = (dg ? dg : g && (!q || S.sc.p7a) ? g : q ? `<b>目標</b>${q.t}${q.n > 1 ? `<i>${Math.min(S.stat[q.k] || 0, q.n)}/${q.n}</i>` : ''}` : n ? `<b>委託</b>有 ${n} 件可以交付` : tl) + TODAY.tail(); }
  function toast(t, big) { const e = $('#toast'), o = document.createElement('p'); o.textContent = t; if (big) o.className = 'big'; [...e.children].forEach(c => { if (c.textContent === t) c.remove(); }); while (e.children.length > 1) e.firstChild.remove(); e.append(o); setTimeout(() => o.remove(), big ? 3600 : 2200); }
  const gots = {}; function got(k, n) { const g = $('#got'); let o = gots[k]; if (!o) { o = gots[k] = { n: 0, e: document.createElement('p') }; g.append(o.e); } o.n += n; o.e.innerHTML = ico(k === 'coin' ? 'fx_coin' : k) + '+' + o.n; clearTimeout(o.t); o.t = setTimeout(() => { o.e.remove(); delete gots[k]; }, 1600); }
  function boss(v, n) { $('#boss').hidden = !(v > 0); if (v > 0) { $('#bossf').style.width = v * 100 + '%'; if (n) set('#bossn', n); } }
  function flash() { const f = $('#flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
  function mode(m) { map = m; act(''); $('#app').dataset.map = m; $('#mini').hidden = !(MAPS[m].dungeon || MAPS[m].mini); last.mini = ''; svBar(); const f = festOf(S.day); bar(MAPS[m].name + (f && m === 'town' ? '　' + f.name : MAPS[m].hard && S && power() < MAPS[m].hard ? '　魔物很強' : '')); }

  /* ---------- 小地圖 ---------- */
  const COL = { '.': '#7fb35a', d: '#d8b27c', w: '#5aa5cf', s: '#b9b3a6', c: '#9d978c', '#': '#2a2735' };
  let base = null;
  function mini(W) {
    const e = $('#mini'); if (e.hidden) return; const M = W.M, k = M.dungeon ? 4 : 3, fw = Math.ceil(M.w / 2), c = e.getContext('2d'), key = W.mapId + W.sea + (M.lv || '') + (W.fog ? S.fog[W.mapId] || '' : '');
    if (last.mini !== key || !base) {   /* 地形先畫在另一張，走到新的地方才重畫 */
      if (e.width !== M.w * k || e.height !== M.h * k) { e.width = M.w * k; e.height = M.h * k; } last.mini = key; base = base || document.createElement('canvas'); base.width = e.width; base.height = e.height; const b = base.getContext('2d'); b.fillStyle = '#2a2735'; b.fillRect(0, 0, e.width, e.height);
      for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) { if (W.fog && W.fog[(y >> 1) * fw + (x >> 1)] === '0') continue; if (M.wall(x, y)) { if (M.dungeon) continue; b.fillStyle = '#4d7a3e'; } else b.fillStyle = M.g[y][x] === '.' ? SEAS.grass[W.sea] : (M.col || COL)[M.g[y][x]] || COL[M.g[y][x]]; b.fillRect(x * k, y * k, k, k); }
    }
    c.drawImage(base, 0, 0);
    const dot = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x / T * k, y / T * k, r, 0, 7); c.fill(); }, vis = (x, y) => !W.fog || W.fog[(Math.floor(y / T) >> 1) * fw + (Math.floor(x / T) >> 1)] === '1';
    if (!M.dungeon) { c.fillStyle = '#c4573d'; M.solid.forEach(([x, y, w, h]) => { if (w > 3) c.fillRect(x * k, y * k, w * k, h * k); }); W.npcs.forEach(o => dot(o.x, o.y, 2.6, NPC.mark(o.v) ? '#ffd84a' : '#fff')); } else { W.nodes.forEach(o => o.hp > 0 && (S.a === 'gear_compass' || vis(o.x, o.y)) && dot(o.x, o.y, S.a === 'gear_compass' ? 2.2 : 1.6, '#f3e08a')); W.mobs.forEach(m => m.st !== 'die' && vis(m.x, m.y) && dot(m.x, m.y, m.D.boss ? 5 : 2.4, '#e5533f')); }
    if (W.star) { const X = W.star[0] * k, Y = W.star[1] * k; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 - 1.571, l = i % 2 ? 3 : 7; c.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); } c.closePath(); c.fillStyle = '#ffd84a'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#4a2f12'; c.stroke(); }
    dot(W.p.x, W.p.y, 4.2, '#fff'); dot(W.p.x, W.p.y, 3, '#3f6ea8');
  }

  /* ---------- 快捷列與招式 ---------- */
  const TOOL = { ui_hoe: '鋤頭', ui_can: '澆水壺', ui_sic: '鐮刀' }, ACT = { till: '翻土', sow: '播種', water: '澆水', pick: '拿起', cut: '割下', clear: '清除', plant: '種樹', fruit: '摘果子', chop: '砍樹' };
  function act(n) { if (last.act === n) return; last.act = n; const e = $('#bAct'); e.hidden = !n; if (n) e.lastElementChild.textContent = ACT[n]; }
  const seedBar = k => ITEMS[k].tree ? `${ITEMS[k].name}　要 2×2 共四格空地` : `${ITEMS[k].name}　Lv ${cropLv(ITEMS[k].seed)}${inSea(ITEMS[k].seed) ? '　當季' : ''}`, toolBar = k => TOOL[k] ? TOOL[k] + (k === 'ui_sic' ? '　割下成熟作物留種' : `　Lv ${S.tl[k.slice(3)]}`) : seedBar(k);
  function nudge(t) { document.querySelectorAll('#hot button').forEach(b => { if (t === 'seed' ? ITEMS[b.dataset.k] && !canHot(b.dataset.k) : b.dataset.k === 'ui_' + t) { b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); } }); }
  function hotList() {
    if (!S) return []; const h = WORLD && WORLD.hold || [], ks = Object.keys(ITEMS).filter(k => has(k) || h.includes(k)); if (map === 'farm') return ['ui_hoe', 'ui_can', 'ui_sic', ...ks.filter(k => ITEMS[k].seed || ITEMS[k].tree)]; if (map === 'shop') return ks.filter(isDish); if (hotKeys().length) return hotKeys();
    return ks.filter(k => k === 'it_homemap' ? !atHome(map) : k === 'it_snack' ? MAPS[map].dungeon : (ITEMS[k].hp || ITEMS[k].rp)).sort((a, b) => (b === 'it_snack') - (a === 'it_snack') || (b === 'it_homemap') - (a === 'it_homemap') || (isDish(b) || ITEMS[b].cat === '道具') - (isDish(a) || ITEMS[a].cat === '道具') || (ITEMS[b].hp || 0) - (ITEMS[a].hp || 0));
  }
  const TST = { new: '待煮', cook: '烹煮', pass: '出餐', hero: '端著', crew: '送餐' };
  const hotBtn = k => `<button data-k="${k}" class="${has(k) ? '' : 'none'}" aria-label="${ITEMS[k].name}">${ico(k)}<b>${has(k)}</b></button>`;
  function hot() {
    if (!S) return; const h2 = map === 'farm' ? hotKeys() : []; $('#hot2').hidden = !h2.length; $('#hot2').innerHTML = h2.map(hotBtn).join('');   // 農場下面那排放農具和種子，自訂的快捷放在上面一排
    if (map === 'shop' && WORLD && WORLD.sv) { const l = WORLD.sv.tix; $('#hot').innerHTML = l.length ? l.map((t, i) => `<button data-k="${t.k}" data-i="${i}" class="tix ${t.st}" aria-label="${ITEMS[t.k].name}${TST[t.st]}">${ico(t.k)}<b>${TST[t.st]}</b></button>`).join('') : '<em>等客人點餐，點單會出現在這裡</em>'; return; } const l = hotList(), farm = map === 'farm'; if (farm && !has(S.seed)) { const s = l.find(k => ITEMS[k] && !canHot(k)); if (s) S.seed = s; if (S.tool === 'seed') S.tool = 'hoe'; } const tip = { home: '點床睡覺，點門口出去', barn: '點魔物可以摸摸牠' }[map] || '沒有能吃的東西';
    $('#hot').innerHTML = (map === 'home' ? '<button data-k="deco" class="dec">佈置</button>' : map === 'shop' ? [['open', '營業'], ['crew', '員工'], ['grow', '佈置']].map(([k, t]) => `<button data-k="st_${k}" class="dec">${t}</button>`).join('') : '') + (l.length ? l.map(k => `<button data-k="${k}" class="${farm && k === toolPic() ? 'sel' : ''}${ITEMS[k] ? map !== 'shop' && !has(k) ? ' none' : '' : ' tl'}" aria-label="${TOOL[k] || ITEMS[k].name}">${ico(k)}${ITEMS[k] ? `<b>${has(k)}</b>` : ''}</button>`).join('') : map === 'shop' ? '' : `<em>${tip}</em>`);
  }
  $('#hot2').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || open || !WORLD || WORLD.leaving) return; SFX.unlock(); useHot(b.dataset.k); });
  $('#hot').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || open || !WORLD || WORLD.leaving) return; const k = b.dataset.k; SFX.unlock(); if (k === 'deco') return acts.deco(); if (/^st_/.test(k)) return acts.st(k.slice(3)); if (map !== 'shop' && canHot(k)) useHot(k); else if (map === 'farm') { if (TOOL[k]) S.tool = k.slice(3); else { S.tool = 'seed'; S.seed = k; } SFX.pick(); bar(toolBar(k)); hot(); hud(); } else if (map === 'shop') { if (WORLD.sv) WORLD.pickTix(+b.dataset.i); else toast('點櫃台開店後才能端料理'); } });
  function useHot(k) { if (!has(k)) { SFX.no(); return toast(`${ITEMS[k].name}用完了`); } if (k === 'it_snack') return MAPS[map].dungeon ? WORLD.snack() : toast('零食要在野外，靠近魔物的時候用'); if (k === 'it_homemap') return atHome(map) ? toast('已經在農場了，不用打開地圖') : askHome(); eat(k); }
  /* 先問一句，免得戰鬥中按錯 */
  function askHome() { say('回家地圖', 'it_homemap', `要打開地圖，回到農場的家門口嗎？（還有 ${has('it_homemap')} 張）`, [{ t: '回家', main: 1, fn: () => { close(1); goHome(); } }, { t: '先不要', fn: () => close(1) }]); }
  acts.usemap = () => { close(1); goHome(); };
  function skills() { const d = MAPS[map] && MAPS[map].dungeon, l = d ? weapon().sk : []; $('#skills').classList.toggle('many', l.length > 3); $('#skills').innerHTML = (d ? `<button data-k="tame" class="tame${has('it_snack') ? '' : ' no'}" aria-label="捕捉">${ico('it_snack')}<u></u><i>${has('it_snack')}</i><b>捕捉</b></button>` : '') + l.map(k => `<button data-k="${k}" aria-label="${SKILLS[k].name}">${ico(k)}<u></u><b>${SKILLS[k].name}</b></button>`).join(''); }
  $('#skills').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b && !open && WORLD) { e.preventDefault(); SFX.unlock(); WORLD.skill(b.dataset.k); } });

  /* ---------- 對話 ---------- */
  let ch = [];
  function say(name, face, text, choices, sub) { ch = choices || [{ t: '好', fn: () => close(1) }]; const por = face.replace('face_', 'por_'), big = por !== face && ART[por]; show(`<div class="who ${big ? 'big' : ''}"><img src="${iconURL(big ? por : face)}" alt=""></div><div class="nm"><b>${name}</b>${sub ? `<span>${sub}</span>` : ''}</div><p class="ln">${called(name === '尤安' && !isLove('ewan') ? nin(text) : text)}</p><div class="ch">${ch.map((c, i) => `<button class="${c.main ? 'main' : ''}${c.wide ? ' wide' : ''}" data-a="say:${i}" ${c.off ? 'disabled' : ''}>${c.t}</button>`).join('')}</div>`, { cls: 'say', lock: 1 }); opened = performance.now(); SFX.talk({ 里昂: 210, 杜恩: 170, 波波: 190, 莉芙: 430, 薇拉: 330, 賽絲: 390, 巴頓: 150, 朵莉: 470, 你: 360 }[name] || 290); }
  /* 劇情演出的對話框：左邊主角、右邊對方 */
  function cine(t) { show(`<button class="skip" data-a="cskip">跳過</button><div class="pt l" hidden><img alt=""></div><div class="pt r" hidden><img alt=""></div><div class="nm" hidden></div><p class="ln"></p><i class="nx"></i><div class="ch"></div>`, { cls: 'say cine mute', lock: 1 }); opened = performance.now(); bar(t); const q = s => box.querySelector(s); return { box, l: q('.pt.l'), r: q('.pt.r'), nm: q('.nm'), ln: q('.ln'), ch: q('.ch') }; }
  /* 葛爺爺的信 */
  function letter(i) { SFX.page(); show(`<div class="letter"><h3>${LETTERS[i][0]}</h3><p>${LETTERS[i][1]}</p><i>${LETTERS[i][3] || '葛'}</i><button class="b g" data-a="close">收好</button></div>`, { cls: 'dlg' }); } acts.letter = i => letter(+i);
  acts.cskip = () => STORY.skip(); acts.cpick = i => STORY.choose(i); acts.re = id => STORY.replay(id);
  acts.say = i => { const c = ch[+i]; if (c) c.fn(); };
  let gv = null;
  function giftPick(v) { gv = v; const ks = Object.keys(ITEMS).filter(k => has(k) && !ITEMS[k].seed && !ITEMS[k].tree && k !== 'it_ring'); show(head(`送什麼給${VIL[v].name}？`) + (ks.length ? `<div class="slots">${ks.map(k => `<button class="slot" data-a="gv:${k}" aria-label="${ITEMS[k].name}">${ico(k)}<b>${has(k)}</b></button>`).join('')}</div><p class="mut">每人每天送一次。送到喜歡的東西，好感會多很多。</p>` : '<p class="mut">背包裡沒有可以送的東西。</p>') + `<div class="row">${btn('不送了', 'gb')}</div>`); }
  acts.gv = k => NPC.gift(gv, k); acts.gb = () => NPC.menu(gv, '怎麼了嗎？');

  /* ---------- 手冊：背包、裝備、能力、居民、委託 ---------- */
  let pick = null, bt = 'bag', kc = 'all';
  const eff = it => [it.hp ? `HP +${it.hp}` : '', it.rp ? `RP +${it.rp}` : '', it.full ? `飽食度 +${it.full}` : '', it.buff ? `${BUFFS[it.buff].name} ${it.bt || BUFFS[it.buff].t} 秒` : ''].filter(Boolean).join('、');
  function bag() { if (open || !S || (WORLD && WORLD.sv)) return; pick = null; bt = 'bag'; if (kc !== 'all' && !Object.keys(ITEMS).some(k => has(k) && bagOf(k) === kc)) kc = 'all'; draw(); }
  function draw(keep) {
    let h = ''; const it = pick && has(pick) ? ITEMS[pick] : null;
    if (bt === 'bag') { const own = Object.keys(ITEMS).filter(has), ks = own.filter(k => kc === 'all' || bagOf(k) === kc), hk = S.hk || [], can = it && canHot(pick);
      h = `<div class="cats">${Object.entries(BAGS).map(([c, n]) => { const m = c === 'all' ? own.length : own.filter(k => bagOf(k) === c).length; return `<button class="${c === kc ? 'on' : ''}" data-a="kc:${c}" ${m ? '' : 'disabled'}>${n}<small>${m}</small></button>`; }).join('')}</div>
      <div class="hks${can ? ' go' : ''}"><p><b>快捷列</b><small>${can ? `點一格，放入${it.name}` : hotKeys().length ? '點一格可以拿掉' : '現在是自動。先點下面能吃能用的東西，再點格子'}</small>${hotKeys().length ? '<button data-a="hkauto">恢復自動</button>' : ''}</p><div>${Array.from({ length: HOTS }, (_, i) => { const k = hk[i]; return `<button class="slot${k && !has(k) ? ' none' : ''}" data-a="hk:${i}" aria-label="快捷 ${i + 1}${k ? ' ' + ITEMS[k].name : ''}">${k ? ico(k) + `<b>${has(k)}</b>` : `<em>${i + 1}</em>`}</button>`; }).join('')}</div></div>
      <div class="slots">${ks.map(k => `<button class="slot ${k === pick ? 'sel' : ''}" data-a="pick:${k}" aria-label="${ITEMS[k].name}">${ico(k)}<b>${has(k)}</b></button>`).join('') || '<p class="mut">這一類還沒有東西。</p>'}</div>${S.full > 0 ? `<p class="mut">飽食度 ${Math.ceil(S.full)} / 100，肚子飽飽的，做事少耗 10% RP。</p>` : ''}<div class="info${it ? ' pin' : ''}">${it ? `${ico(pick)}<p><b>${it.name}</b><br>${[eff(it), it.price ? `餐廳售價 ${isDish(pick) ? dineP(pick) : it.price}` : '', `出荷 ${sellOf(pick)}`, it.home && it.from].filter(Boolean).join('，')}</p>${it.hp || it.rp ? btn(it.cat === '道具' ? '喝掉' : '吃掉', 'eat:' + pick, 'g') : it.home ? btn('回家', 'usemap', 'g', atHome(map)) : ''}` : '<p class="mut">點一樣東西看說明。</p>'}</div>`; }
    else if (bt === 'gear') h = `<div class="stat hero"><img class="ph" src="${iconURL('por_hero')}" alt="主角"><img src="${HERO.pic()}" alt=""><p><b>${S.name ? esc(S.name) + '　' : ''}${weapon().job}</b><br>攻擊 ${power().toFixed(1)}，防護 ${guard() ? `減傷 ${Math.round(guard() * 100)}%` : '無'}<br>飾品 ${S.a ? `${GEAR[S.a].name}，${GEAR[S.a].desc}` : '無'}<br>頭飾 ${S.hat ? `${GEAR[S.hat].name}，${GEAR[S.hat].desc}` : '無'}</p></div><div class="list">${S.own.map(g => { const G = GEAR[g], on = [S.w, S.s, S.a, S.hat].includes(g); return li(g, G.atk ? '+' + (S.up[g] || 0) : '', G.name, sm(G.atk ? `${G.job}，${G.desc}` : G.desc) + (G.sk ? sm('招式：' + G.sk.map(k => SKILLS[k].name).join('、')) : ''), btn(on ? (G.atk ? '裝備中' : '脫下') : '換上', 'equip:' + g, on ? '' : 'g', on && !!G.atk)); }).join('') || '<p class="mut">還沒有裝備。去鎮上找教官里昂拿鐵劍，或請鐵匠杜恩打造。</p>'}</div>` + (cards() ? `<h3>魔物卡片（每張攻擊 +3%）</h3><div class="slots">${Object.keys(S.cards).map(k => `<div class="slot card">${ico('cd_' + k)}</div>`).join('')}</div>` : '');
    else if (bt === 'abi') h = ['體技', '頭腦', '特殊系'].map(g => `<h3>${g}<small>${ABG[g]}</small></h3><div class="abi">${Object.keys(ABI).filter(k => ABI[k].g === g).map(k => { const o = S.sk[k] || { l: 1, x: 0 }; return `<div><b>${ABI[k].name}</b><em>Lv ${o.l}</em><span class="bar"><i style="width:${o.x / expNeed(o.l) * 100}%"></i></span></div>`; }).join('')}</div>`).join('');
    else if (bt === 'ppl') h = `<div class="list">${kidNamed() ? li(kidBig() ? 'face_' + kidArt() : 'face_baby', '', kidName() + sm2('孩子'), `<span class="ht">${'♥'.repeat(kidHearts())}<s>${'♥'.repeat(10 - kidHearts())}</s></span>` + sm(`生日 ${bdText(kidBorn())}　${kidBig() ? { farm: '現在在農場玩', home: '現在在家', barn: '現在在魔物小屋' }[kidAt()] : '還是搖籃裡的寶寶'}`), btn('改名字', 'kidre')) : ''}${Object.keys(VIL).filter(v => !xiMiss(v) || xiHere()).map(v => S.met[v] ? li('face_' + v, '', VIL[v].name + sm2(S.spouse === v ? '伴侶' : S.wed === v ? '明天結婚' : isLove(v) ? '戀人' : VIL[v].job), `<span class="ht">${'♥'.repeat(hearts(v))}<s>${'♥'.repeat(10 - hearts(v))}</s></span>` + sm(`${hearts(v) > 9 ? '' : `下一顆心 ${Math.floor((S.f[v] || 0) % 100)}%　`}生日 ${bdText(BDAY[v])}${NPC.born(v) ? '，就是今天' : ''}`) + sm(`依賴 ${Math.min(3, S.rd[v] || 0)}/3　${S.gift[v] ? '今天送過禮' : '今天還沒送禮'}`)) : li('face_' + v, '', '？？？', sm(v === 'xilo' ? '聽說雪山頂的驛站，晚上亮著燈' : '還不認識，到風鈴鎮打招呼吧'))).join('')}</div><p class="mut">里昂、莉芙、薇拉、賽絲、杜恩、尤安${S.met.xilo ? '、希洛' : ''}可以談戀愛：9 顆心會告白，可以同時和好幾位交往。結婚只能選一位：主線終章以後，10 顆心加上訂婚戒指就能求婚。</p>`;
    else if (bt === 'tale') h = STORY.tab();
    else h = reqList() + (ORD.list().length ? ORD.html() : '<p class="mut">餐廳選單的「預約」也有特別訂單可以接。</p>');
    show(head('手冊') + tabs([['bag', '背包'], ['gear', '裝備'], ['abi', '能力'], ['ppl', '居民'], ['tale', '故事'], ['req', '委託']], bt, 'bt') + h + `<div class="row">${btn('餐廳員工', 'st:crew')}${btn('魔物圖鑑', 'dex')}${btn('收藏冊' + (ALB.n() ? '<u class="dot"></u>' : ''), 'alb')}</div><div class="row">${btn('今天的事', 'today')}${btn('日曆', 'cal')}${btn('設定存檔', 'set')}</div>`, { keep, onClose: null });
  }
  const sm2 = t => `<em class="jb">${t}</em>`;
  const reqList = () => S.rq.length ? `<div class="list">${S.rq.map(r => li('face_' + r.v, '', r.t, sm(`${VIL[r.v].name}：${r.x}`) + `<span class="gl ${reqReady(r) ? 'ok' : ''}">${reqGoal(r)}（${reqNow(r)}/${r.n}）</span>`)).join('')}</div>` : '<p class="mut">目前沒有接委託。看鎮上的告示板，或直接問居民有什麼要幫忙。</p>';
  acts.bt = t => { bt = t; SFX.step(); draw(); }; acts.kc = c => { kc = c; if (pick && c !== 'all' && bagOf(pick) !== c) pick = null; SFX.step(); draw(1); };
  /* 快捷列：先點東西再點格子就放進去；放過的會搬到新格子。沒選東西時點格子就拿掉 */
  acts.hk = i => { const h = Array.from({ length: HOTS }, (_, j) => (S.hk || [])[j] || null); i = +i; if (pick && has(pick) && canHot(pick) && h[i] !== pick) { const o = h.indexOf(pick); if (o >= 0) h[o] = h[i]; h[i] = pick; SFX.put(); } else if (h[i]) { h[i] = null; SFX.step(); } else return SFX.no(); S.hk = h.some(Boolean) ? h : null; pick = null; save(); hot(); draw(1); };
  acts.hkauto = () => { S.hk = null; SFX.step(); save(); hot(); draw(1); };
  acts.pick = k => { pick = k === pick ? null : k; SFX.pick(); draw(1); }; acts.eat = k => { eat(k); draw(1); };
  acts.equip = g => { const G = GEAR[g]; const k = slotOf(G); S[k] = S[k] === g && !G.atk ? null : g; SFX.equip(); WORLD.look(); draw(1); };

  /* ---------- 設定 ---------- */
  acts.set = m => show(head('設定存檔') + `<div class="row">${btn('存檔', 'slots:save', 'g')}${btn('讀取', 'slots:load')}</div><div class="row">${btn('音效：' + (S.sound ? '開' : '關'), 'snd')}${btn('試聽', 'hear')}${btn('名字生日', 'me')}</div><p class="mut" id="smsg"></p><p>遊戲會自動存在這個瀏覽器，另外還有三個欄位可以自己存。${saveOK ? '' : '<b class="bad">目前瀏覽器不允許存檔，請用存檔碼保留進度。</b>'}換手機時，把存檔碼複製過去就能接著玩。</p><textarea id="code" rows="3" spellcheck="false" aria-label="存檔碼">${esc(saveCode())}</textarea><p class="mut" id="cmsg">${m || '要讀取別的進度，把存檔碼貼進上面的框，再按「讀取存檔碼」。'}</p><div class="row">${btn('複製存檔碼', 'copy', 'g')}${btn('讀取存檔碼', 'loadc')}</div><div class="row">${btn(newV ? '更新到新版本' : '重新整理', 'renew', newV ? 'g' : '')}${btn('重新開始遊戲', 'reset', 'r')}</div>`);
  /* 手機常常留著舊網頁：回到畫面時看看有沒有新版本。在標題就直接換新，玩到一半只提醒 */
  let newV = ''; const renew = v => location.replace(location.pathname + '?u=' + v);
  async function fresh() {
    try { const m = /VER = '(\w+)'/.exec(await (await fetch('index.html', { cache: 'no-store' })).text()); if (!m || m[1] === window.VER || newV === m[1]) return; newV = m[1]; } catch (e) { return; }
    if (!$('#title').hidden) { if (!location.search.includes('u=' + newV)) renew(newV); } else toast('遊戲有新版本了。到手冊的「設定存檔」按「更新到新版本」', 1);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) fresh(); }); fresh(); acts.renew = () => { save(); renew(newV || Date.now()); };
  acts.snd = () => { S.sound = S.sound ? 0 : 1; SFX.session(); SFX.ok(); acts.set(); save(); };
  acts.hear = () => { if (!S.sound) { S.sound = 1; acts.set(); } SFX.session(); SFX.unlock(); SFX.win(); setTimeout(() => { const m = $('#smsg'), t = SFX.state(); if (m) m.textContent = t === 'running' || t === 'soft' ? '正在播放。如果沒聽到，請調高媒體音量，關掉靜音模式，並看看是不是連著藍牙耳機。' : t === 'none' ? `這支手機的瀏覽器擋住了音效，遊戲還是可以正常玩。（代碼：${SFX.soft ? SFX.soft.why() : '沒有音效功能'}）` : '瀏覽器還沒允許出聲，請再按一次「試聽」。'; }, 700); };
  acts.copy = async () => { const t = $('#code'), m = $('#cmsg'); try { await navigator.clipboard.writeText(t.value); m.textContent = '已複製。'; } catch (e) { t.focus(); t.select(); m.textContent = '已全選，請按複製。'; } };
  acts.loadc = () => { const j = readCode($('#code').value); if (!j) { $('#cmsg').textContent = '這串存檔碼讀不出來，請確認有完整貼上。'; return SFX.no(); } S = j; save(); close(1); WORLD.go('farm'); };
  /* 三個存檔欄位 */
  const slotTx = q => { const d = new Date(q.t), z = n => String(n).padStart(2, '0'); return [`${esc(q.s.name || '主角')}　第 ${Math.ceil(q.s.day / 120)} 年 ${dateText(q.s.day)}`, `金幣 ${q.s.coin}　${d.getMonth() + 1}/${d.getDate()} ${z(d.getHours())}:${z(d.getMinutes())} 存的`]; };
  const inShop = () => WORLD && WORLD.sv ? (toast('餐廳營業中，打烊以後再來'), SFX.no(), 1) : 0;
  const slotAsk = (h, i, q, t, a, b, c) => show(head(h) + `<p><b>欄位 ${i}</b><br>${slotTx(q).join('<br>')}</p><p>${t}</p><div class="row">${btn('不要', 'slots:' + (c || 'save'))}${btn(a, b, 'r')}</div>`);
  acts.slots = (m, msg) => { const sv = m === 'save'; show(head(sv ? '存檔' : '讀取') + `<p class="mut">${msg || (sv ? '選一個欄位，把現在的進度存進去。' : '選一個欄位，回到當時的進度。')}</p><div class="list">${Array.from({ length: SLOTS }, (_, k) => { const i = k + 1, q = readSlot(i), x = q ? slotTx(q) : ['空的', '還沒有存檔']; return `<div class="li"><div class="tx"><b>欄位 ${i}</b>${sm(x[0])}${sm(x[1])}</div>${sv ? btn(q ? '覆蓋' : '存這裡', 'slsave:' + i, 'g') : q ? btn('讀取', 'slload:' + i, 'g') : ''}</div>`; }).join('')}</div><div class="row">${btn(sv ? '改成讀取' : '改成存檔', 'slots:' + (sv ? 'load' : 'save'))}${btn('回設定', 'set')}</div>`); };
  const put = i => { if (inShop()) return; const ok = writeSlot(i); SFX[ok ? 'ok' : 'no'](); acts.slots('save', ok ? `<b>已經存到欄位 ${i}。</b>` : '<b class="bad">這個瀏覽器存不進去，請改用「設定存檔」裡的存檔碼。</b>'); };
  acts.slsave = i => { const q = readSlot(i); if (inShop()) return; if (q) slotAsk('覆蓋這個欄位？', i, q, '這份舊的存檔會換成現在的進度。', '覆蓋', 'slput:' + i); else put(i); }; acts.slput = put;
  acts.slload = i => { const q = readSlot(i); if (!q || inShop()) return; slotAsk('讀取這個欄位？', i, q, '現在的進度會換成這一份。想留著現在的進度，先存到別的欄位。', '讀取', 'slget:' + i, 'load'); };
  acts.slget = i => { const q = readSlot(i); if (!q || inShop()) return; S = q.s; save(); last = {}; close(1); WORLD.go('farm'); toast(`讀取了欄位 ${i}`); };
  acts.reset = () => show(head('重新開始？') + `<p>目前第 ${S.day} 天的進度會全部清掉，沒辦法復原。另外存在三個欄位裡的不會動。</p><div class="row">${btn('不要', 'close')}${btn('清掉重來', 'reset2', 'r')}</div>`);
  acts.reset2 = () => { S = newSave(); save(); close(1); last = {}; WORLD.go('farm'); };

  /* ---------- 製作：時機小遊戲＋能力決定成功率 ---------- */
  const needs = n => Object.keys(n).map(k => `<span class="nd ${has(k) >= n[k] ? '' : 'no'}">${ico(k)}${has(k)}/${n[k]}</span>`).join('');
  const pct = v => Math.round(v * 100) + '%';
  /* 廚房：食譜（直接挑）、自由料理（自己丟食材）、圖鑑、藥水 */
  let ks = null, kb = 0, kt = 1, pot = {}, bk = null;                                  // kb：0 食譜 1 藥水 2 自由料理 3 圖鑑；kt：是否顯示切換頁籤
  const slot = (k, n, a, c = '', nm = '') => `<button class="rfslot ${c}" data-a="${a}" aria-label="${ITEMS[k].name}">${ico(k)}${n ? `<b>${n}</b>` : ''}${nm}</button>`, potN = () => Object.values(pot).reduce((a, b) => a + b, 0);
  const khead = () => head(kt ? '廚房' : '魔法屋') + (kt ? tabs([[0, '食譜'], [2, '自由料理'], [3, '圖鑑'], [1, '藥水']], kb, 'kb') : '');
  function kitchen(keep) {
    if (kb === 2) return freeUI(keep); if (kb === 3) return bookUI(keep);
    const R = RECIPES.filter(r => !!r.brew === !!kb), ab = kb ? 'brew' : 'cook'; if (!ks || !R.some(r => r.id === ks)) ks = (R.find(canMake) || R[0]).id; const r = R.find(q => q.id === ks), it = ITEMS[ks], n = Object.keys(r.need), ok = canMake(r), nw = id => isDish(id) && !COOK.known(id) ? '<em class="new">新</em>' : '';
    show(khead() + `<div class="rfwin"><h4>${kb ? '藥水配方' : '食譜'}</h4><div class="rfs">${R.map(q => slot(q.id, has(q.id), 'ks:' + q.id, `${q.id === ks ? 'sel' : ''} ${canMake(q) ? '' : 'dim'}`, nw(q.id))).join('')}</div></div>
      <div class="paper"><h4>材料</h4><div class="rfs ${n.length > 3 ? 'four' : ''}">${Array.from({ length: Math.max(3, n.length) }, (_, i) => n[i] ? `<div class="rfslot dash ${has(n[i]) >= r.need[n[i]] ? '' : 'dim'}">${ico(n[i])}<b class="${has(n[i]) >= r.need[n[i]] ? '' : 'no'}">${has(n[i])}/${r.need[n[i]]}</b><small>${ITEMS[n[i]].name}</small></div>` : '<div class="rfslot dash"></div>').join('')}</div></div>
      <div class="rfgo"><span><b>${it.name}</b><small>${ok ? `成功率 ${pct(rate(ab, r.lv))}` : '材料不夠'}</small></span><button class="rfok" data-a="cook:${ks}" ${ok ? '' : 'disabled'}>OK</button></div>
      <div class="rfinfo"><b>${it.name}</b>【${it.price ? `售價 ${it.price}` : kb ? '隨身道具' : '收服魔物用'}】【耗 ${COST[ab]} RP】<br>${eff(it) || ''}<br>成功率 ${pct(rate(ab, r.lv))}，${ABI[ab].name} Lv ${lv(ab)}${ok ? '' : `<br><small>${n.filter(k => has(k) < r.need[k]).map(k => `${ITEMS[k].name}：${ITEMS[k].from || (ITEMS[k].cat === '作物' ? '農場種植' : '')}`).join('　')}</small>`}</div>`, { keep: keep === 1, cls: 'rf' });
  }
  /* 自由料理：食材想放什麼就放什麼，順序沒有差別 */
  function freeUI(keep) {
    for (const k in pot) { pot[k] = Math.min(pot[k], has(k)); if (!pot[k]) delete pot[k]; } const P = Object.keys(pot), F = Object.values(FOOD).filter(has), m = COOK.match(pot), kn = m && m.r && (!isDish(m.id) || COOK.known(m.id)), cost = COST.cook + (m ? m.n - 1 : 0);
    show(khead() + `<div class="rfwin"><h4>鍋子<small>點一下拿出來</small></h4><div class="rfs">${Array.from({ length: COOK.kinds }, (_, i) => P[i] ? slot(P[i], pot[P[i]], 'pt:' + P[i]) : '<div class="rfslot none"></div>').join('')}</div></div>
      <div class="paper"><h4>食材<small>點一下放進鍋子</small></h4><div class="rfs">${F.length ? F.map(k => { const l = has(k) - (pot[k] || 0); return slot(k, l || '0', 'pi:' + k, 'dash ' + (l ? '' : 'dim'), `<small>${ITEMS[k].name}</small>`); }).join('') : '<p>還沒有食材。先去收成、到森林採集，或到雜貨攤買雞蛋。</p>'}</div></div>
      <div class="rfgo"><span><b>${m ? kn ? ITEMS[m.id].name + (m.n > 1 ? ` ×${m.n}` : '') : '？？？' : '放食材進鍋子'}</b><small>${kn ? `成功率 ${pct(frate(m))}` : m ? '沒做過的組合' : ''}</small></span><button class="rfok" data-a="free" ${m ? '' : 'disabled'}>OK</button></div>
      <div class="rfinfo">${!m ? `<b>自由料理</b><br>一鍋最多 ${COOK.kinds} 種、共 ${COOK.max} 份。同樣的食材放兩份，就會做出兩份。` : `<b>${kn ? ITEMS[m.id].name + (m.n > 1 ? ` ×${m.n}` : '') : '？？？'}</b>【耗 ${cost} RP】<br>${kn ? `${eff(ITEMS[m.id])}<br>成功率 ${pct(frate(m))}${m.extra.length ? `（加了${m.extra.map(k => ITEMS[k].name).join('、')}，比較不會失敗）` : ''}` : '沒做過的組合，煮煮看才知道。'}`}</div>`, { keep: keep === 1, cls: 'rf' });
  }
  const frate = m => clamp(rate('cook', m.r ? m.r.lv : 0) + m.extra.length * COOK.optUp, .25, .99);
  acts.pi = k => { if (has(k) <= (pot[k] || 0)) return SFX.no(); if ((!pot[k] && Object.keys(pot).length >= COOK.kinds) || potN() >= COOK.max) { SFX.no(); return toast(`鍋子滿了，最多 ${COOK.kinds} 種、共 ${COOK.max} 份`); } pot[k] = (pot[k] || 0) + 1; SFX.put(); freeUI(1); };
  acts.pt = k => { if (!pot[k]) return; if (!--pot[k]) delete pot[k]; SFX.pick(); freeUI(1); };
  /* 料理圖鑑 */
  function bookUI(keep) {
    const d = DISHES.find(q => q.id === bk) || DISHES[0], it = ITEMS[d.id], on = COOK.known(d.id), nm = l => l.map(k => ITEMS[FOOD[k]].name).join('、'); bk = d.id;
    show(khead() + `<div class="rfwin"><h4>料理圖鑑<small>${DISHES.filter(q => COOK.known(q.id)).length} / ${DISHES.length}</small></h4><div class="rfs">${DISHES.map(q => slot(q.id, '', 'bk:' + q.id, `${q.id === bk ? 'sel' : ''} ${COOK.known(q.id) ? '' : 'hid'}`)).join('')}</div></div>
      <div class="rfinfo tall">${on ? `<b>${it.name}</b>【餐廳售價 ${isDish(pick) ? dineP(pick) : it.price}】<br>${eff(it)}<br>食材：${nm(d.need)}${d.opt.length ? `<br>可以多加：${nm(d.opt)}` : ''}<br>做過 ${S.book[d.id]} 份` : `<b>？？？</b><br>提示：要用 ${d.need.length} 種食材，其中有${ITEMS[FOOD[d.need[d.need.length - 1]]].name}。<br>自己做一次，或在餐廳端給客人，就會登記。`}</div>`, { keep: keep === 1, cls: 'rf' });
  }
  acts.bk = k => { bk = k; SFX.page(); bookUI(1); };
  acts.kb = v => { kb = +v; ks = null; SFX.step(); kitchen(); };
  function brew() { if (!S.met.vera) return NPC.open('vera'); kb = 1; kt = 0; ks = null; kitchen(); }
  acts.ks = k => { ks = k; SFX.pick(); kitchen(1); };
  /* 橫幅畫面：進度跑到金色格時按下去就是完美 */
  let ck = null;
  function gauge(o) {
    const w = clamp(15 + lv(o.k) * 1.6, 16, 42), g = Math.round(10 - w / 10 + .2); ck = { ...o, z: g * 10, v: 0, t0: performance.now(), d: rnd(1700, 2500), done: 0 };
    show(`<div class="pan"><img src="${iconURL({ cook: 'cook_pan', brew: 'cook_pot' }[o.k] || 'cook_anvil')}" alt=""><span class="ings ${o.k}" id="ings">${(o.items || [o.icon]).slice(0, 4).map(k => ico(k)).join('')}</span>${o.k === 'forge' ? '' : '<i></i><i></i><i></i>'}</div><h2>${o.title}</h2><div class="prog"><img src="${iconURL('ui_leaf')}" alt=""><div class="seg">${Array.from({ length: 10 }, (_, i) => `<i class="${i >= g ? 'au' : ''}"></i>`).join('')}</div><b id="pc">0%</b><img src="${iconURL('ui_leaf')}" alt=""></div><p id="cres">跑到金色格時按下去！</p><div class="row" id="cbtn">${btn(o.verb, 'done', 'o xl')}</div>`, { lock: 1, cls: 'band' });
    const S_ = box.querySelectorAll('.seg i'), pc = $('#pc'); let beat = 0; if (o.k === 'cook') { SFX.fire(); SFX.loop('sizzle', .06); } const go = t => { if (!ck || ck.done) return; const q = Math.max(0, (t - ck.t0) / ck.d); ck.v = Math.min(100, 100 * (q * .55 + q * q * .45)); const n = Math.floor(ck.v / 10 + .001); S_.forEach((e, i) => e.classList.toggle('on', i <= n && ck.v > i * 10)); pc.textContent = Math.round(ck.v) + '%'; if (o.k !== 'cook' && t - beat > (o.k === 'forge' ? 430 : 210)) { beat = t; SFX[o.k === 'forge' ? 'clang' : 'bub'](); } if (q > 1.22) { ck.late = 1; return acts.done(); } raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go);
  }
  acts.done = () => { if (!ck || ck.done) return; ck.done = 1; SFX.loop('sizzle', 0); SFX[{ cook: 'flip', brew: 'brew' }[ck.k] || 'clang'](); const hit = ck.v >= ck.z && !ck.late, ok = hit || Math.random() < ck.rate; exp(ck.k, ok ? 5 : 3); const g = $('#ings'); if (g) { g.className = 'ings fin ' + (ok ? 'ok' : 'bad'); if (ok) g.innerHTML = ico(ck.icon); else if (ck.k === 'cook' && ck.bad) { g.className = 'ings fin ok'; g.innerHTML = ico(ck.bad); } } ck.end(ok, hit); };
  /* 下鍋：扣 RP 和食材 → 時機小遊戲 → 發東西 */
  const pour = (id, r, use, n, rt, title, again, off) => {
    const ab = r && r.brew ? 'brew' : 'cook', br = ab === 'brew'; if (!Object.keys(use).every(k => has(k) >= use[k]) || !spend(COST[ab] + n - 1, ab)) return; for (const k in use) take(k, use[k]);
    gauge({ k: ab, rate: rt, title, icon: id || COOK.burnt || 'dish_fail', bad: r ? COOK.burnt : id, items: Object.keys(use), verb: br ? '裝瓶！' : '起鍋！', end(ok, hit) {
      const u = br ? '瓶' : '份', q = (r ? (r.n || 1) * n : n) + (r && hit ? 1 : 0); let t;
      if (!r) { if (id) give(id, q); SFX.sad(); t = id ? `做出了奇怪的東西……得到${ITEMS[id].name}<br>這個組合好像不行，換別的試試` : '什麼都沒做出來，這個組合好像不行'; }
      else if (ok) { give(id, q); if (isDish(id)) { COOK.learn(id, q); count('cook'); } hit ? SFX.win() : SFX.ok(); t = hit ? `<b class="good">完美！得到${ITEMS[id].name} ${q} ${u}</b>` : `做好了，得到${ITEMS[id].name} ${q} ${u}`; }
      else { SFX.burnt(); if (!br && COOK.burnt) give(COOK.burnt); t = br ? '冒煙了……材料沒了，多練習就會進步' : `燒焦了……${COOK.burnt ? `只剩${ITEMS[COOK.burnt].name}` : '材料沒了'}，多練習就會進步`; }
      save(); $('#cres').innerHTML = t; $('#cbtn').innerHTML = btn(br ? '回配方' : '回廚房', 'kit') + btn('再做一次', again, 'g', off());
    } });
  };
  acts.cook = id => { const r = RECIPES.find(q => q.id === id), ab = r.brew ? 'brew' : 'cook'; if (canMake(r)) pour(id, r, r.need, 1, rate(ab, r.lv), ITEMS[id].name, 'cook:' + id, () => !canMake(r)); };
  let lastPot = null;
  acts.free = again => { const p = again ? lastPot : pot, m = p && COOK.match(p); if (!m) return; lastPot = { ...p }; const kn = m.r && (!isDish(m.id) || COOK.known(m.id)); pour(m.id, m.r, m.use, m.n, frate(m), kn ? ITEMS[m.id].name : '自由料理', 'free:1', () => !Object.keys(lastPot).every(k => has(k) >= lastPot[k])); };
  acts.kit = () => kitchen();
  const upNeed = g => { const n = (S.up[g] || 0) + 1; return { need: { it_ore: n * 2, ...(n > 2 ? { it_tusk: n - 1 } : { it_gel: n }) }, coin: n * 80 }; };
  let bh = 'wep';
  function bench(keep) {
    if (!S.met.dune) return NPC.open('dune'); const cost = u => `<div class="nds">${needs(u.need)}<span class="nd ${S.coin < u.coin ? 'no' : ''}">${ico('fx_coin')}${u.coin}</span></div>`, can = u => canMake(u) && S.coin >= u.coin, mk = f => Object.keys(GEAR).filter(g => GEAR[g].need && f(GEAR[g]) && (!GEAR[g].at || S.sc[GEAR[g].at] || S.own.includes(g))).sort((a, b) => S.own.includes(a) - S.own.includes(b) || !!GEAR[b].at - !!GEAR[a].at).map(g => { const G = GEAR[g], own = S.own.includes(g); return li(g, '', G.name + (G.at && !own ? '<em class="new">新</em>' : ''), sm(G.atk ? `${G.job}，攻擊 ${G.atk}，${G.desc}` : G.desc) + (own ? '' : cost(G)), own ? '<small class="mut">已擁有</small>' : btn('打造', 'make:' + g, 'g', !can(G))); }).join(''); let h = '';
    if (bh === 'wep') h = mk(G => G.atk); else if (bh === 'arm') h = mk(G => !G.atk && !G.hat) + (has('it_ring') || S.spouse || S.wed ? '' : li('it_ring', '', '訂婚戒指', sm('向戀人求婚用，只能和一位結婚。主線終章以後，好感滿 10 顆心，帶著它去找對方') + cost({ need: { it_bless: 1 }, coin: 500 }), btn('打造', 'ring', 'g', !has('it_bless') || S.coin < 500)));
    else if (bh === 'hat') h = mk(G => G.hat);
    else if (bh === 'scr') h = SCRAP.map(([k, n, to, m], i) => li(k, '', `${ITEMS[k].name} ${n} 個`, sm(`換${ITEMS[to].name} ${m} 個（有 ${has(k)}）`), btn('拆解', 'scrap:' + i, 'g', has(k) < n))).join('') + '<p class="mut">熔岩坑道的鏽鐵甲蟲會掉這些零件。</p>';
    else h = ['hoe', 'can'].map(t => { const u = toolUp(t), n = S.tl[t]; return li('ui_' + t, 'Lv' + n, '強化' + TOOLS[t].name, sm(u ? `按住蓄力：${AREA_T[n]} → ${AREA_T[n + 1]}` : `按住蓄力可做 ${AREA_T[3]}，已經最高`) + (u ? cost(u) : ''), u ? btn('強化', 'tup:' + t, 'g', !can(u)) : ''); }).join('') + S.own.filter(g => GEAR[g].atk).map(g => { const n = S.up[g] || 0, u = upNeed(g); return li(g, '+' + n, '強化' + GEAR[g].name, n >= 5 ? sm('已經強化到最高') : sm(`攻擊再加 ${(GEAR[g].atk * .2).toFixed(1)}`) + cost(u), n >= 5 ? '' : btn('強化', 'upg:' + g, 'g', !can(u))); }).join('');
    show(head('鐵匠鋪') + `<div class="tabs"><span>鍛造 Lv ${lv('forge')}，沒停準的成功率 ${pct(rate('forge', 2))}</span>${coin()}</div>` + tabs([['wep', '武器'], ['arm', '防具'], ['hat', '頭飾'], ['up', '強化'], ['scr', '拆解']], bh, 'bh') + (!S.sc.m7 && 'wep arm hat'.includes(bh) ? '<p class="mut">風鈴修好以後，杜恩會想到更多新裝備。</p>' : '') + `<div class="list">${h}</div>`, { keep: keep === 1 });
  }
  acts.scrap = i => { const [k, n, to, m] = SCRAP[i]; if (has(k) < n) return; take(k, n); give(to, m); got(to, m); SFX.clang(); save(); bench(1); };
  acts.bh = t => { bh = t; SFX.step(); bench(); };
  const forge = (g, u, title, win) => { if (!canMake(u) || S.coin < u.coin || !spend(COST.craft, 'forge')) return; payFor(u); S.coin -= u.coin; gauge({ k: 'forge', rate: rate('forge', 2), title, icon: g, verb: '敲下去！', end(ok, hit) { if (ok) { win(); SFX.win(); } else { SFX.burnt(); for (const k in u.need) give(k, Math.floor(u.need[k] / 2)); S.coin += Math.floor(u.coin / 2); } $('#cres').innerHTML = ok ? `<b class="good">${hit ? '完美一擊！' : ''}${title}完成</b>` : '失敗了，拿回一半的材料和錢'; $('#cbtn').innerHTML = btn('好', 'bench', 'g'); hud(); } }); };
  acts.make = g => forge(g, GEAR[g], GEAR[g].name, () => { S.own.push(g); const G = GEAR[g]; S[slotOf(G)] = g; WORLD.look(); count('craft'); }); acts.upg = g => forge(g, upNeed(g), '強化' + GEAR[g].name, () => { S.up[g] = (S.up[g] || 0) + 1; count('craft'); }); acts.bench = () => bench(); acts.tup = t => forge('ui_' + t, toolUp(t), '強化' + TOOLS[t].name, () => { S.tl[t]++; count('craft'); });
  acts.ring = () => { if (!has('it_bless') || S.coin < 500) return; take('it_bless'); S.coin -= 500; give('it_ring'); SFX.win(); toast('戒指打好了，祝你順利', 1); bench(); };

  /* ---------- 雜貨攤、出荷箱 ---------- */
  let shk = 'seed'; const SHOP = { seed: '種子', tree: '果樹', etc: '道具' }, kindOf = k => ITEMS[k].seed ? 'seed' : ITEMS[k].tree ? 'tree' : 'etc', seaT = a => a.map(i => SEASON[i]).join('');
  function shop(keep) {
    if (!S.met.popo) return NPC.open('popo'); const now = k => ITEMS[k].seed ? inSea(ITEMS[k].seed) : ITEMS[k].tree && TREES[ITEMS[k].tree].se === seaOf(), l = GOODS.filter(g => kindOf(g[0]) === shk || g[0] === 'it_homemap').sort((a, b) => (b[0] === 'it_homemap') - (a[0] === 'it_homemap') || now(b[0]) - now(a[0]));
    show(head('雜貨攤') + tabs(Object.entries(SHOP), shk, 'sht') + `<div class="tabs"><span>${{ seed: '當季作物每次多收 1 個。', tree: `佔 2×2 四格田，不用澆水，${TREE_DAYS} 天後開始一直結果。`, etc: '東西要賣的話，請放進農場的出荷箱。' }[shk]}</span>${coin()}</div><div class="list">` + l.map(g => {
      const k = g[0], it = ITEMS[k], p = priceOf(g), C = it.seed && CROPS[it.seed], D = it.tree && TREES[it.tree], tag = C || D ? `<em class="sea s${(C ? C.se : [D.se])[0]}">${seaT(C ? C.se : [D.se])}${now(k) ? ' 當季' : ''}</em>` : '';
      return li(k, has(k), it.name + tag, sm(C ? `${C.days} 天成熟，一次收 ${C.yield + (now(k) ? 1 : 0)} 個${C.regrow ? `，之後每 ${C.regrow} 天再收，共可收 ${C.cuts} 次` : ''}` : D ? now(k) ? '產季每天結 2 個' : `${SEASON[D.se]}天每天結 2 個，其他季節每 3 天 1 個` : eff(it) || (k === 'it_egg' ? '料理材料' : it.from)), `<div class="two">${btn(p + ' 元', `buy:${k}:1`, 'g', S.coin < p)}${D ? '' : btn('買 5 個', `buy:${k}:5`, '', S.coin < p * 5)}</div>`); }).join('') + '</div>', { keep });
  }
  /* 山頂驛站的補給：希洛賣禦寒用品和回家地圖，也收雪山和坑道撿到的東西 */
  let pt = 'buy'; const postP = k => k === 'it_homemap' ? hearts('xilo') >= 5 ? 60 : 80 : k === 'gear_scarf' ? GEAR[k].buy : 45, postIn = () => [...new Set(['snowy', 'mine'].flatMap(m => MAPS[m].mobs.map(q => q[0])).flatMap(k => (MOBS[k].drop || []).map(d => d[0])))].filter(k => ITEMS[k] && ITEMS[k].cat === '素材'), postS = k => Math.ceil(sellOf(k) * 1.25);
  function post(keep) {
    const l = pt === 'buy' ? ['it_homemap', 'gear_scarf', 'it_red', 'it_blue'].map(k => { const G = GEAR[k], p = postP(k), own = G && S.own.includes(k); return li(k, G ? '' : has(k), (G || ITEMS[k]).name, sm(G ? '飾品，' + G.desc : eff(ITEMS[k]) || ITEMS[k].from), own ? '<small class="mut">已擁有</small>' : `<div class="two">${btn(p + ' 元', `pbuy:${k}:1`, 'g', S.coin < p)}${G ? '' : btn('買 5 個', `pbuy:${k}:5`, '', S.coin < p * 5)}</div>`); })
      : postIn().filter(has).map(k => li(k, has(k), ITEMS[k].name, sm(`一個 ${postS(k)} 元`), `<div class="two">${btn('賣 1', `psell:${k}:1`, 'g')}${btn('全賣', `psell:${k}:999`)}</div>`));
    show(head('驛站補給') + tabs([['buy', '買東西'], ['sell', '賣山上撿的']], pt, 'ptab') + `<div class="tabs"><span>${pt === 'buy' ? hearts('xilo') >= 5 ? '回家地圖算你便宜 20 元。' : '出門前，多帶一張地圖。' : '雪山和坑道魔物掉的東西，比出荷箱多 25%，馬上付錢。'}</span>${coin()}</div><div class="list">${l.join('') || '<p class="mut">身上沒有雪山或坑道的東西。</p>'}</div>`, { keep: keep === 1 });
  }
  acts.ptab = k => { pt = k; SFX.step(); post(); };
  acts.pbuy = (k, n) => { n = +n; const p = postP(k) * n; if (S.coin < p || S.own.includes(k)) return SFX.no(); S.coin -= p; if (GEAR[k]) { S.own.push(k); S.a = k; WORLD.look(); toast(`圍上了${GEAR[k].name}`, 1); } else give(k, n); SFX.coin(); save(); post(1); };
  acts.psell = (k, n) => { n = Math.min(+n, has(k)); if (!n) return; take(k, n); S.coin += postS(k) * n; SFX.coin(); save(); post(1); };
  /* 農場的告示牌：花錢把農田往南擴 */
  function field() {
    const n = S.fd || 0, c = FD_COST[n], a = FIELD.w * FIELD.h, b = a + FIELD.w * FD_ROW;
    show(head('農田擴建') + `<div class="tabs"><span>現在 ${a} 格${n ? `，擴建過 ${n} 次` : ''}</span>${coin()}</div>` + (c ? `<p>往南邊開墾 ${FD_ROW} 排，農田變成 <b>${b} 格</b>。原本種的東西都不會動。</p><p class="mut">還可以擴建 ${FD_COST.length - n} 次，最多 ${FIELD.w * (6 + FD_ROW * FD_COST.length)} 格。${S.coin < c ? `還差 ${c - S.coin} 元。` : ''}</p><div class="row">${btn('先不要', 'close')}${btn(`擴建　${c} 元`, 'fdup', 'g', S.coin < c)}</div>` : `<p>農田已經擴到最大了，附近沒有空地可以開墾。</p><div class="row">${btn('好', 'close', 'g')}</div>`));
  }
  acts.fdup = () => { const c = FD_COST[S.fd || 0]; if (!c || S.coin < c || WORLD.leaving) return SFX.no(); S.coin -= c; S.fd = (S.fd || 0) + 1; SFX.coin(); save(); hud(); close(1); WORLD.fieldUp(); };
  /* 莉芙的花店：鮮花和花種子。每一季的花不一樣，雛菊和玫瑰一直都有。和莉芙熟了會便宜一點 */
  let flk = 'cut'; const floOff = () => hearts('liv') >= 6 ? .9 : 1, floP = k => Math.max(1, Math.round((ITEMS[k].seed ? priceOf([k]) : ITEMS[k].price) * floOff())), likes = k => Object.keys(VIL).filter(v => S.met[v] && VIL[v].like.concat(VIL[v].best).includes(k)).map(v => VIL[v].name);
  function flora(keep) {
    if (!S.met.liv) return NPC.open('liv'); const sd = flk === 'seed', fl = Object.keys(CROPS).filter(c => CROPS[c].fl), l = sd ? fl.map(c => 'seed_' + c).sort((a, b) => inSea(ITEMS[b].seed) - inSea(ITEMS[a].seed)) : fl.map(c => 'it_' + c).filter(k => ITEMS[k].flower.includes(seaOf()));
    show(head('花店') + tabs([['cut', '鮮花'], ['seed', '花種子']], flk, 'flk') + `<div class="tabs"><span>${sd ? '種在田裡，每天澆水。當季每次多收 1 朵。' : '花可以送人，不同的季節有不同的花。'}${floOff() < 1 ? '莉芙算你九折。' : ''}</span>${coin()}</div><div class="list">` + l.map(k => {
      const p = floP(k), C = CROPS[ITEMS[k].seed], w = likes(sd ? 'it_' + ITEMS[k].seed : k), se = sd ? C.se : ITEMS[k].flower, now = se.includes(seaOf()), n = sd ? 5 : 3;
      return li(k, has(k), ITEMS[k].name + `<em class="sea s${se.length > 3 ? seaOf() : se[0]}">${se.length > 3 ? '四季' : seaT(se)}${sd && now ? ' 當季' : ''}</em>`, sm(sd ? `${C.days} 天開花，一次收 ${C.yield + (now ? 1 : 0)} 朵${C.regrow ? `，之後每 ${C.regrow} 天再開，共可收 ${C.cuts} 次` : ''}` : ITEMS[k].from) + (w.length ? sm(`喜歡的人：${w.join('、')}`) : ''), `<div class="two">${btn(p + ' 元', `flbuy:${k}:1`, 'g', S.coin < p)}${btn(sd ? '買 5 個' : '買 3 朵', `flbuy:${k}:${n}`, '', S.coin < p * n)}</div>`); }).join('') + '</div>', { keep: keep === 1 });
  }
  acts.flk = k => { flk = k; SFX.step(); flora(); };
  acts.flbuy = (k, n) => { n = +n; const p = floP(k) * n; if (S.coin < p) return SFX.no(); S.coin -= p; give(k, n); SFX.coin(); save(); flora(1); };
  acts.sht = k => { shk = k; SFX.step(); shop(); };
  function chop(id) { const t = S.trees[id]; if (!t) return; show(head(`要砍掉${TREES[t.k].name}樹嗎？`) + `<p>砍掉以後會空出四格田，拿到 3 個木材。樹苗不會退回來。</p><div class="row">${btn('留著', 'close')}${btn('砍掉', 'chop:' + id, 'r')}</div>`); }
  acts.chop = id => { delete S.trees[id]; WORLD.treeSpr(id); give('it_wood', 3); got('it_wood', 3); SFX.crack(); save(); close(); };
  acts.buy = (k, n) => { n = +n; const p = priceOf(GOODS.find(g => g[0] === k)) * n; if (S.coin < p) return SFX.no(); S.coin -= p; give(k, n); SFX.coin(); shop(1); };
  let bc = '作物'; const CATS = ['作物', '料理', '素材', '道具'];
  function boxUI(keep) {
    const all = Object.keys(ITEMS).filter(k => ITEMS[k].cat === bc && k !== 'it_ring'), ks = all.filter(k => has(k) || S.box[k]), sum = Object.keys(S.box).reduce((a, k) => a + sellOf(k) * S.box[k], 0), rec = all.filter(k => S.ship[k]).length;
    show(head('出荷箱') + tabs(CATS.map(c => [c, c]), bc, 'bc') + `<div class="list">${ks.map(k => li(k, has(k), ITEMS[k].name, sm(`單價 ${sellOf(k)}${S.box[k] ? `，箱裡 ${S.box[k]} 個` : ''}`), `<div class="two h">${btn('放 1', `ship:${k}:1`, 'g', !has(k))}${btn('全放', `ship:${k}:99`, '', !has(k))}${S.box[k] ? btn('拿回', 'unship:' + k) : ''}</div>`)).join('') || `<p class="mut">沒有${bc}可以放。</p>`}</div><div class="info"><p>明天早上會收到 <b class="sumc">${sum}</b> 元</p></div><p class="mut">${bc}圖鑑：出荷過 ${rec}/${all.length} 種${rec ? `（${all.filter(k => S.ship[k]).map(k => ITEMS[k].name).join('、')}）` : ''}</p>`, { keep });
  }
  acts.bc = c => { bc = c; SFX.step(); boxUI(); }; acts.ship = (k, n) => { n = Math.min(+n, has(k)); if (!n) return; take(k, n); S.box[k] = (S.box[k] || 0) + n; SFX.pick(); boxUI(1); }; acts.unship = k => { give(k, S.box[k]); delete S.box[k]; SFX.pick(); boxUI(1); };

  /* ---------- 告示板 ---------- */
  let offers = [];
  function board() { offers = Object.keys(VIL).map(reqOf).filter(Boolean); show(head('告示板') + CON.html() + `<h3>手上的委託 ${S.rq.length}/4</h3>${reqList()}<h3>徵求幫忙</h3><div class="list">${offers.map((r, i) => li('face_' + r.v, '', r.t, sm(`${VIL[r.v].name}：${r.x}`) + `<span class="gl">${reqGoal(r)}</span>` + sm(`謝禮：${giftText(r.gift)}`), btn('接下', 'acc:' + i, 'g', S.rq.length >= 4))).join('') || '<p class="mut">今天沒有新的委託，明天再來看看。</p>'}</div>`, { keep: 1 }); }
  acts.acc = i => { acceptReq(offers[+i]); board(); };

  /* ---------- 學校 ---------- */
  let qz = null;
  function school() {
    if (!S.met.leon) return NPC.open('leon'); const why = S.school === S.day ? '今天的課上完了，明天再來。' : S.min >= OPEN_AT ? '放學了，17:00 以前再來。' : '';
    show(head('風鈴鎮學校') + `<p>${why || `選一門課，答對小考能力升更多。一天一堂，耗 ${COST.school} RP 和 2 小時。`}</p><div class="cls">${['體技', '頭腦', '特殊系'].map(g => `<button data-a="cls:${g}" ${why ? 'disabled' : ''}><b>${g}課</b><small>${Object.keys(ABI).filter(k => ABI[k].g === g).map(k => ABI[k].name).join('、')}</small><small>${ABG[g]}</small></button>`).join('')}</div>`);
  }
  acts.cls = g => { if (S.school === S.day || !spend(COST.school, 'social')) return; S.school = S.day; S.min += 120; const i = rint(0, QUIZ.length - 1), Q = QUIZ[i], o = [0, 1, 2].sort(() => Math.random() - .5); qz = { g, a: Q[2] }; SFX.school(); say('里昂', 'face_leon', `今天是${g}課。小考：${Q[0]}`, o.map(n => ({ t: Q[1][n], fn: () => { const ok = n === Q[2], ks = Object.keys(ABI).filter(k => ABI[k].g === g); ks.forEach(k => exp(k, ok ? 9 : 5)); love('leon', ok ? 12 : 6); SFX[ok ? 'win' : 'ok'](); count('class'); say('里昂', 'face_leon', ok ? `答對了！${ks.map(k => ABI[k].name).join('、')}的經驗 +9。` : `可惜，答案是「${Q[1][Q[2]]}」。沒關係，經驗還是 +5。`, [{ t: '下課', fn: () => close(1) }], '下課了'); } })), g + '課'); };

  /* ---------- 天氣祭壇、診所、魔物小屋 ---------- */
  function weather() {
    if (!S.met.vera) return NPC.open('vera'); const h = hearts('vera'), p = Math.max(1, 3 - Math.floor(h / 3));
    show(head('天氣祭壇') + `<div class="wxr"><div>${ico('wx_' + S.wx)}<p>今天<br><b>${WX[S.wx]}</b></p></div><div>${ico('wx_' + S.wn)}<p>明天<br><b>${WX[S.wn]}</b></p></div></div><p>雨天和颱風天不用澆水。颱風會吹走部分作物，種了很多東西時可以先改掉。</p><p class="mut">改變天氣要獻上史萊姆黏液 ${p} 個（你有 ${has('it_gel')} 個）。和薇拉越熟，需要的越少。</p><div class="row">${['sun', 'rain'].filter(w => w !== S.wn).map(w => btn(`明天改成${WX[w]}`, `wx:${w}:${p}`, 'g', has('it_gel') < p)).join('')}</div>`);
  }
  acts.wx = (w, p) => { if (has('it_gel') < +p) return; take('it_gel', +p); S.wn = w; SFX.magic(); toast(`祭壇發光了，明天會是${WX[w]}`, 1); weather(); };
  function clinic() { if (!S.met.ceres) return NPC.open('ceres'); const n = Math.ceil((S.mhp - S.hp) * .6); show(head('診所') + `<p>${n > 0 ? `賽絲可以把你的 HP 補滿，診療費 ${n} 元。` : '你很健康，不需要治療。'}</p><p class="mut">在外面倒下時，也會被送來這裡。</p><div class="row">${btn('離開', 'close')}${btn('治療', 'cure:' + n, 'g', n <= 0 || S.coin < n)}</div>`); }
  acts.cure = n => { if (S.coin < +n) return; S.coin -= +n; S.hp = S.mhp; SFX.love(); hud(); clinic(); };
  const JOB = { farm: '農耕', go: '跟著我', rest: '待在小屋' };
  /* ---------- 捕捉教學與魔物圖鑑 ---------- */
  const HOW = `<ol class="how"><li><b>準備寵物零食</b>雜貨攤一包 30 元，爐灶用地瓜和小麥也能做。</li><li><b>靠近魔物</b>走到四格以內，牠頭上會出現「捕捉」和成功率。</li><li><b>先打累再捕捉</b>血越少，成功率越高。別把牠打倒了。</li><li><b>按右下角的「捕捉」</b>丟出零食。沒成功可以再丟，每次用掉一包。</li><li><b>捕到以後</b>第一隻會跟著你走，點牠就能叫牠回小屋。之後捕到的會自己回小屋。</li></ol>`;
  function howto(first) { let g = ''; if (first && !S.ev.howto) { S.ev.howto = 1; give('it_snack', 3); g = '<p class="mut">先送你 3 包寵物零食試試看。</p>'; skills(); hot(); save(); } show(head('怎麼捕捉魔物') + HOW + g + `<div class="row">${btn('知道了', 'close', 'g')}</div>`); }
  function dex() {
    show(head('魔物圖鑑') + `<div class="row">${S.pets.length ? btn(`我的魔物（${S.pets.length} 隻）`, 'barnall', 'g') : ''}${btn('怎麼捕捉？', 'howto', S.pets.length ? '' : 'g')}</div>` + AREAS.map(m => { const M = MAPS[m]; return `<h3>${M.name}${M.hard ? `<em class="lv">建議攻擊 ${M.hard}</em>` : ''}</h3><p class="mut">${M.way}。</p><div class="dex">${livesIn(m).map(k => { const D = MOBS[k], n = S.pets.filter(p => p.k === k).length, when = m === 'flower' && k === 'fox' ? '偶爾出現' : m === 'forest' && k === 'shroom' ? '傍晚以後' : ''; return `<div>${ico('mob_' + k)}<b>${D.name}</b><small>${D.boss ? '頭目，不能捕捉' : [when, itemName(D.out), D.weak && `弱${ELEM[D.weak]}`].filter(Boolean).join('，') + (PMOVE[k] ? `<br>會「${PMOVE[k].n}」` : '')}</small>${n ? `<i>${n}</i>` : ''}</div>`; }).join('')}</div>`; }).join('') + MZ.note() + `<p class="mut">你現在的攻擊是 ${power().toFixed(1)}。右上角的數字是你養了幾隻。</p>`);
  }
  acts.dex = () => dex(); acts.howto = () => howto(); acts.barnall = () => barn(-1);
  /* 點跟著自己的魔物 */
  function petMenu(o) {
    const p = o.p, i = S.pets.indexOf(p); say(p.n, 'mob_' + p.k, `${p.n}正跟著你。${PETM.text(p)}。要讓牠做什麼？`, [{ t: '回小屋休息', main: 1, fn: () => { close(1); WORLD.petHome(o); } }, { t: p.day ? '今天摸過了' : '摸摸', off: !!p.day, fn: () => { close(1); WORLD.petTap(o, 1); } }, { t: '看狀態和工作', fn: () => barn(i) }, { t: '繼續一起走', fn: () => close(1) }], '♥'.repeat(p.f) + '♡'.repeat(10 - p.f));
  }
  function barn(one) {
    if (one !== undefined) barn.one = one;
    const sum = S.pets.reduce((a, p) => a + bagN(p), 0), info = p => { const D = MOBS[p.k], P = PETS[D.pet], nx = HELP.find(h => p.f < h[0]), l = [D.out, p.f >= 4 && D.out2, ...(p.f >= 4 ? [].concat(D.rare) : [])].filter(Boolean).map(itemName).join('、'); return sm(`產${l}${p.f < 4 ? '，好感 4 以後會多產稀有的' : ''}${shorn(p) ? `。剛剪過毛，還要 ${3 - (S.day - p.sh)} 天長回來` : bagN(p) ? `。現在有 ${bagN(p)} 個` : ''}`) + sm(PETM.text(p)) + sm(`跟著你時：${P.go}${P.farm ? `<br>留在家時：${P.farm}` : ''}`) + sm(`農耕：會${helpOf(p).join('、')}，一天 ${helpN(p)} 格${nx ? `。好感 ${nx[0]} 學會${nx[1]}` : ''}`) + (p.job === 'farm' ? `<small class="wk">${petNote(p)}</small>` : ''); };
    const only = S.pets[barn.one]; show(head(only ? only.n : '魔物小屋') + (S.pets.length ? `<p class="mut">農耕：晴天 6 點到 18 點會到田裡，一格一格幫你做；你不在的時候也會做。播種只種那一格上次種的東西，要有種子。跟著我：一起走、一起戰鬥，一次一隻。好感 3 會學到自己的招式，6 和 9 再變強；一天一起打倒 8 隻魔物，好感也會 +1。待在小屋：休息，每天多產 1 個。</p>${sum && !only ? `<div class="row">${btn(`全部收下（${sum} 個）`, 'petall', 'g')}</div>` : ''}<div class="list">${S.pets.map((p, i) => only && p !== only ? '' : `<div class="li pet"><div class="pic">${ico('mob_' + p.k)}</div><div class="tx"><b>${p.n}</b><span class="ht">${'♥'.repeat(Math.min(10, p.f))}<s>${'♥'.repeat(Math.max(0, 10 - p.f))}</s></span>${info(p)}<div class="seg">${Object.keys(JOB).map(j => `<button class="${p.job === j ? 'on' : ''}" data-a="job:${i}:${j}">${JOB[j]}</button>`).join('')}</div><div class="hb">${btn(p.day ? '摸過了' : '摸摸', 'pet:' + i, p.day ? '' : 'g', !!p.day)}</div>${p.fed ? sm(`今天吃了${ITEMS[p.fed] ? ITEMS[p.fed].name : '東西'}，吃飽了`) : `<div class="fd">${FEEDS.map(k => `<button data-a="feed:${i}:${k}" aria-label="餵${ITEMS[k].name}" ${has(k) ? '' : 'disabled'}>${ico(k)}<b>${has(k)}</b><small>${ITEMS[k].name}</small></button>`).join('')}</div>`}</div></div>`).join('')}</div>` : '<p>還沒有魔物夥伴。</p>' + HOW) + `<p class="mut">${S.pets.length}/${PETMAX} 隻</p>` + (only && S.pets.length > 1 ? `<div class="row">${btn('看全部的魔物', 'barnall')}</div>` : ''), { keep: 1, onClose: () => { barn.one = -1; if (barn.ch) { barn.ch = 0; WORLD.penPets(); WORLD.goPets(); } } });
  }
  acts.petall = () => { S.pets.forEach(petTake); barn.ch = map === 'farm' || map === 'barn'; SFX.pick(); save(); barn(); };
  acts.feed = (i, k) => { const p = S.pets[+i]; if (!petFeed(p, k)) return; barn.ch = map === 'farm' || map === 'barn'; if (WORLD.trough) WORLD.trough(); SFX.love(); save(); barn(); };
  /* 飼料槽：一次餵全部 */
  function trough() {
    const L = S.pets.filter(p => !p.fed); show(head('飼料槽') + (!S.pets.length ? '<p>小屋裡還沒有魔物。</p>' + HOW : !L.length ? '<p>大家今天都吃飽了，明天再來。</p>' : `<p>還有 ${L.length} 隻沒吃。一隻一天吃一份。</p>`) + `<div class="list">${FEEDS.map(k => li(k, has(k), ITEMS[k].name, sm({ it_hay: '好感 +1。除雜草常會拿到，雜貨攤也有賣', it_feed: '好感 +2。爐灶用小麥和玉米能做', it_mfeed: '好感 +1，隔天產物多 1 個，稀有的也更容易出現。爐灶用小麥和草藥能做' }[k]), btn(L.length > has(k) && has(k) ? `餵 ${has(k)} 隻` : '全部都餵', 'fall:' + k, 'g', !L.length || !has(k)))).join('')}</div>`);
  }
  acts.fall = k => { close(); WORLD.feedAll(k); };
  const petWork = p => { p.job = 'farm'; const D = petDay(p); D.t = Math.max(D.t, S.min); };
  acts.job = (i, j) => { const p = S.pets[+i]; if (j === 'go') { S.pets.forEach(q => { if (q.job === 'go') petWork(q); }); S.go = +i; } else if (S.go === +i) S.go = -1; if (j === 'farm') petWork(p); else p.job = j; barn.ch = 1; SFX.ok(); barn(); }; acts.pet = i => { const p = S.pets[+i]; if (p.day) return; p.day = 1; PETM.up(p, 1); exp('tame', 3); SFX.love(); barn(); };

  /* ---------- 名字與生日 ---------- */
  let pf = null;
  function profile(next) {
    const b = S.bday || [0, 1]; pf = { s: b[0], next }; show(head('你的資料', 0) + `<label class="fld">名字<input id="pfn" maxlength="8" autocomplete="off" placeholder="最多 8 個字" value="${esc(S.name || '')}"></label><p class="fl">生日</p><div class="tabs" id="pfs">${SEASON.map((n, i) => `<button class="${i === pf.s ? 'on' : ''}" data-a="pfs:${i}">${n}</button>`).join('')}</div><label class="fld">日期<select id="pfd">${Array.from({ length: 30 }, (_, i) => `<option value="${i + 1}" ${i + 1 === b[1] ? 'selected' : ''}>${i + 1} 日</option>`).join('')}</select></label><p class="mut">這裡一年有春夏秋冬四季，每季 30 天。生日那天，居民會幫你慶祝。之後可以在「設定存檔」裡修改。</p><div class="row">${btn('決定', 'pfok', 'g xl')}</div>`, { lock: 1 });
  }
  acts.pfs = i => { pf.s = +i; SFX.step(); $('#pfs').querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', j === pf.s)); };
  acts.pfok = () => { S.name = $('#pfn').value.replace(/[<>&"'`{}\\]/g, '').trim().slice(0, 8); S.bday = [pf.s, +$('#pfd').value]; SFX.ok(); save(); const f = pf.next; f ? f() : close(1); }; acts.me = () => profile(() => acts.set('名字與生日改好了。'));

  /* 孩子的名字、男孩女孩、怎麼叫主角 */
  let kf = null;
  function kidForm(re) {
    const k = S.kid; if (!k) return; const two = (id, l, cur) => `<div class="tabs" id="${id}">${l.map(([v, n]) => `<button class="${v === cur ? 'on' : ''}" data-a="${id}:${v}">${n}</button>`).join('')}</div>`; kf = { g: k.g, p: k.p || (KID_DAD.includes(S.spouse) ? '媽媽' : '爸爸'), re };
    show(head(re ? '改名字' : '歡迎來到我們家', re ? 1 : 0) + `<div class="who"><img src="${iconURL(kidBig() ? 'face_' + kidArt() : 'face_baby')}" alt=""></div><label class="fld">孩子的名字<input id="kfn" maxlength="6" autocomplete="off" placeholder="最多 6 個字" value="${esc(k.n || '')}"></label>${re ? '' : '<p class="fl">是男孩還是女孩</p>' + two('kfg', [['b', '男孩'], ['g', '女孩']], kf.g)}<p class="fl">孩子怎麼叫你</p>${two('kfp', [['爸爸', '爸爸'], ['媽媽', '媽媽']], kf.p)}<p class="mut">${re ? '' : '名字之後可以在手冊的「居民」頁修改。'}</p><div class="row">${btn('決定', 'kfok', 'g xl')}</div>`, re ? {} : { lock: 1 });
  }
  const kset = (id, key) => v => { kf[key] = v; SFX.step(); $('#' + id).querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.a === id + ':' + v)); }; acts.kfg = kset('kfg', 'g'); acts.kfp = kset('kfp', 'p'); acts.kidre = () => kidForm(1);
  acts.kfok = () => { const n = $('#kfn').value.replace(/[<>&"'`{}\\]/g, '').trim().slice(0, 6), re = kf.re; if (!n) { SFX.no(); return toast('先幫孩子取個名字吧'); } Object.assign(S.kid, { n, g: kf.g, p: kf.p }); SFX[re ? 'ok' : 'win'](); save(); close(1); toast(re ? `改叫${n}了` : `${n}，歡迎回家。寶寶在搖籃裡，點一下可以抱抱`, 1); };
  function kidSnack() { const ks = Object.keys(ITEMS).filter(k => has(k) && ['food', 'dish'].includes(bagOf(k)) && (ITEMS[k].hp || ITEMS[k].cat === '失敗品')); show(head(`給${kidName()}吃什麼？`) + (ks.length ? `<div class="slots">${ks.map(k => `<button class="slot" data-a="ksn:${k}" aria-label="${ITEMS[k].name}">${ico(k)}<b>${has(k)}</b></button>`).join('')}</div><p class="mut">一天吃一次。最喜歡${KID.fav().slice(0, 3).map(itemName).join('、')}。</p>` : '<p class="mut">背包裡沒有可以吃的東西。</p>') + `<div class="row">${btn('先不要', 'kback')}</div>`); }
  function wolfFood() { const ks = Object.keys(ITEMS).filter(k => has(k) && (k === 'it_snack' || ['food', 'dish'].includes(bagOf(k)))); show(head('給小夜吃什麼？') + (ks.length ? `<div class="slots">${ks.map(k => `<button class="slot" data-a="wfd:${k}" aria-label="${ITEMS[k].name}">${ico(k)}<b>${has(k)}</b></button>`).join('')}</div><p class="mut">一天吃一次。最喜歡${WOLF.FAV.slice(0, 3).map(itemName).join('、')}。</p>` : '<p class="mut">背包裡沒有可以吃的東西。</p>') + `<div class="row">${btn('先不要', 'close')}</div>`); }
  acts.wfd = k => WOLF.feed(k); acts.ksn = k => KID.snack(k); acts.kback = () => KID.menu('嗯？');

  /* ---------- 日曆 ---------- */
  let cs = 0, cd = 1;
  function calendar() { const y = (S.day - 1) % 120; cs = Math.floor(y / 30); cd = y % 30 + 1; drawCal(); }
  const calOf = (s, d) => ({ f: FEST.find(f => f.at[0] === s && f.at[1] === d), b: Object.keys(BDAY).filter(k => BDAY[k][0] === s && BDAY[k][1] === d && !xiMiss(k)), me: S.bday && S.bday[0] === s && S.bday[1] === d, kid: kidNamed() && kidBorn()[0] === s && kidBorn()[1] === d }), calFace = k => ico(VIL[k] ? 'face_' + k : 'face_w_' + k);
  function drawCal() {
    const y0 = Math.floor((S.day - 1) / 120) * 120, lead = (y0 + cs * 30) % 7, now = S.day - y0 - cs * 30, c = calOf(cs, cd), line = (d, i, t, x) => `<div class="li"><div class="pic">${i}</div><div class="tx"><b>${t}</b>${sm(x)}</div><em class="cd">${d} 日</em></div>`, dd = d => y0 + cs * 30 + d, vp = VIP.now(), one = (d, a) => { const q = calOf(cs, d), ct = CON.cur(); return (vp && vp.d === dd(d) ? line(d, ico(vp.v), `${VIPS[vp.v].job}${VIPS[vp.v].name}`, `晚上到餐廳，想吃${ITEMS[vp.k].name}`) : '') + (a && conDay(dd(d)) ? line(d, '<span class="fs">賽</span>', '料理比賽', `10:00 到 17:00，廣場${ct.d === dd(d) ? `。食材是${ITEMS[ct.k].name}` : ''}`) : '') + (q.f ? line(d, '<span class="fs">祭</span>', q.f.name, `${q.f.x}。${q.f.go}，有${FAIRS[q.f.id].n}`) : '') + (q.me ? line(d, ico('face_hero'), '你的生日', '居民會幫你慶祝') : '') + (q.kid ? line(d, ico('face_' + kidArt()), kidName() + '的生日', '來到我們家的那一天') : '') + q.b.map(k => line(d, calFace(k), whoName(k) + '的生日', VIL[k] ? S.met[k] ? `送禮的好感是平常的 3 倍。喜歡${VIL[k].like.slice(0, 2).map(itemName).join('、')}` : '還不認識，先到鎮上打招呼吧' : S.staff[k] ? '當天餐廳收入多 20%' : '還沒有來餐廳工作')).join(''); };
    let g = '<i></i>'.repeat(lead), l = ''; for (let d = 1; d <= 30; d++) { const q = calOf(cs, d), n = q.b.length + (q.me ? 1 : 0) + (q.kid ? 1 : 0); g += `<button data-a="cdd:${d}" class="${d === now ? 'now' : ''} ${d === cd ? 'sel' : ''} ${q.f ? 'fest' : ''}" aria-label="${d} 日${q.f ? '，' + q.f.name : ''}${q.b.map(k => '，' + whoName(k) + '生日').join('')}"><b>${d}</b>${q.me ? ico('face_hero') : q.kid ? ico('face_' + kidArt()) : q.b.slice(0, 1).map(calFace).join('')}${n > 1 ? `<u>+${n - 1}</u>` : ''}${q.f && !n ? '<span>祭</span>' : !n && conDay(dd(d)) ? '<span>賽</span>' : ''}</button>`; l += one(d); }
    show(head('日曆') + tabs(SEASON.map((n, i) => [i, n]), cs, 'cds') + `<div class="cal">${[...'一二三四五六日'].map(t => `<em>${t}</em>`).join('')}${g}</div><h3>${SEASON[cs]} ${cd} 日${cd === now ? '（今天）' : ''}</h3>${one(cd, 1) || '<p class="mut">沒有特別的事，好好過一天。</p>'}<h3>這一季的日子</h3><div class="list">${l}</div>`, { keep: 1 });
  }
  acts.cal = calendar; acts.cds = s => { cs = +s; cd = 1; SFX.step(); drawCal(); }; acts.cdd = d => { cd = +d; SFX.step(); drawCal(); };
  $('.when').addEventListener('click', () => { if (!open && S && WORLD && !WORLD.sv && !WORLD.ed && !WORLD.leaving) calendar(); });

  /* ---------- 睡覺、換日 ---------- */
  function sleep() { const dry = Object.values(S.plots).filter(p => p.c && !p.x && !p.w && p.g < CROPS[p.c].days).length; show(head('要睡到明天嗎？') + `<p>HP 和 RP 會全滿，遊戲會存檔。${restOf() ? `家裡舒適度 ${cozy()}，明天整天少耗 ${restOf()}% RP。` : ''}明天的天氣：${WX[S.wn]}。${dry ? `<br><b class="bad">還有 ${dry} 格作物沒澆水，今天不會長大。</b>` : ''}</p><div class="row">${btn('再忙一下', 'close')}${btn('睡覺', 'zzz', 'g')}</div>`); }
  function morning(r, msg) { const g = Object.keys(r.ripe).map(c => `${CROPS[c].name} ${r.ripe[c]} 格`).join('、'); show(`<div class="dawn">${ico('wx_' + S.wx, 'w')}<h2>${dateText(S.day)}</h2><p>${msg}</p><ul>${r.pay ? `<li>${ico('fx_coin')}出荷收入 ${r.pay} 元</li>` : ''}${g ? `<li>${g}可以收成了</li>` : ''}${r.dry ? `<li>${r.dry} 格沒澆水，沒有長大。明天再不澆就會枯掉</li>` : ''}${r.dead ? `<li class="bad">${r.dead} 格枯掉了，點一下清除</li>` : ''}${r.lost ? `<li class="bad">颱風吹走了 ${r.lost} 格作物</li>` : ''}${r.pets.concat(r.notes).map(t => `<li>${t}</li>`).join('')}${S.wx !== 'sun' ? '<li>今天不用澆水</li>' : ''}${S.wed ? `<li>今天是和${VIL[S.wed].name}的婚禮，到風鈴鎮去吧</li>` : ''}</ul><div class="row">${btn('起床', 'wake', 'g xl')}</div></div>`, { lock: 1 }); }
  acts.today = () => TODAY.open(); acts.zzz = () => { SFX.sleep(); morning(nextDay(), '睡得很飽，精神全滿。'); }; acts.wake = () => { close(1); SFX.dawn(); WORLD.wake = 1; WORLD.go('home'); };
  /* 坐在沙發上休息一小時 */
  function rest() { show(head('坐下來休息？') + `<p>休息 1 小時，HP 和 RP 各恢復 15%。</p><div class="row">${btn('不用了', 'close')}${btn('休息一下', 'rest1', 'g', S.min + 60 >= DAY_END)}</div>`); }
  acts.rest1 = () => { S.min += 60; S.hp = Math.min(S.mhp, S.hp + S.mhp * .15); S.rp = Math.min(S.mrp, S.rp + S.mrp * .15); SFX.love(); close(1); hud(); tick(); toast('坐著休息了一小時，舒服多了'); };
  function lateNight() { morning(nextDay(), '忙到半夜睡著了，被里昂背回家。'); }
  function faint(m) { morning(nextDay(1), `${m}，賽絲把你帶回家照顧。HP 和 RP 只恢復一半，東西都還在。`); }

  /* ---------- 餐廳 ---------- */
  let st = 'open';
  function openShop(keep) {
    if (!keep) st = 'open'; const far = map !== 'shop'; if (far) st = 'crew';   /* 不在餐廳時只能管理員工 */
    const W = WORLD, star = starOf(), nx = STARS[star], tab = tabs([['open', '營業'], ['crew', '員工'], ['grow', '佈置'], ['ord', `預約${ORD.n() ? '<u class="dot"></u>' : ''}`], ['reg', `客人${GUEST.wait().length || VIP.dot() ? '<u class="dot"></u>' : ''}`], ['goal', '目標'], ['rev', '評價']], st, 'st'), top = head(far ? '餐廳員工' : '餐廳') + `<p class="star"><span>${'★'.repeat(star)}${'☆'.repeat(10 - star)}</span><small>${star} 級</small>${coin()}</p><div class="rep"><i style="width:${nx ? Math.min(100, ((S.rep || 0) - STARS[star - 1]) / (nx - STARS[star - 1]) * 100) : 100}%"></i><span>${nx ? `評價 ${S.rep || 0} / ${nx}` : `評價 ${S.rep}，已經是最高級`}</span></div>${nx ? `<p class="mut">升到 ${star + 1} 級：${STAR_TX[star + 1]}，還會收到${giftText(STAR_UP[star + 1])}</p>` : ''}` + (far ? '' : tab); let h = '';
    if (st === 'open') {
      const ds = Object.keys(ITEMS).filter(isDish), n = W.portions ? W.portions() : 0, early = S.min < OPEN_AT && S.opened !== S.day, why = S.opened === S.day ? '今天已經營業過了，明天再開。' : early ? '17:00 才有客人，先去種菜或冒險吧。' : !n ? '沒有料理也沒有食材，先去收成吧。' : !W.M.tables.length ? '店裡沒有座位，先到「佈置」把椅子放在桌子旁邊。' : '';
      const gl = RESTO.goals(W); h = `<p>${why || `大約能出 ${n >= 30 ? '30 份以上' : n + ' 份'}。${S.staff.ruby ? '露比負責下廚，' : '你負責下廚，'}店員會帶位、點餐、送餐和結帳。忙不過來時，點客人或櫃台就能幫忙。`}</p>${gl && S.opened !== S.day ? `<h3>今晚目標<small>每個 ${RESTO.goalCoin()} 元</small></h3><ul class="gls">${gl.map(([k, n]) => `<li>${GOALS[k].t(n)}</li>`).join('')}</ul>` : ''}<h3>今晚菜單<small>點一下可以下架</small></h3><div class="slots">${ds.map(k => { const r = RECIPES.find(q => q.id === k), ok = has(k) || canMake(r); return `<button class="slot pr ${S.off[k] ? 'offm' : ok ? '' : 'dim'}" data-a="off:${k}" aria-label="${ITEMS[k].name}">${ico(k)}${has(k) ? `<b>${has(k)}</b>` : ''}<small>${S.off[k] ? '下架' : ok ? dineP(k) + ' 元' : '缺食材'}</small></button>`; }).join('')}</div>${S.best ? `<p class="mut">單日最高營業額：${S.best}</p>` : ''}<div class="row">${early ? btn('休息到 17:00', 'wait') : ''}${btn('開始營業', 'open', 'g', !!why)}</div>`;
    } else if (st === 'ord') h = ORD.html(); else if (st === 'reg') h = VIP.html() + GUEST.html();
    else if (st === 'goal') { const gl = RESTO.goals(W), sm2 = S.ms || {}; h = `<h3>今晚目標<small>每天三個新目標</small></h3>${gl && S.opened === S.day ? `<ul class="gls">${gl.map(([k, n], i) => `<li>${S.gl.ok && S.gl.ok[i] ? '✓' : '✗'} ${GOALS[k].t(n)}</li>`).join('')}</ul><p class="mut">今晚已經打烊，明天有新的目標。</p>` : gl ? `<ul class="gls">${gl.map(([k, n]) => `<li>${GOALS[k].t(n)}</li>`).join('')}</ul><p class="mut">完成一個得到 ${RESTO.goalCoin()} 元，三個都完成再送祝福礦石和評價 +3。</p>` : '<p class="mut">準備好料理或食材，就會出現今晚的目標。</p>'}<h3>里程碑<small>打烊時領獎勵</small></h3>${Object.keys(MILE).map(k => { const M = MILE[k], i = sm2[k] || 0, q = M.l[i], v = M.v(); return `<div class="mil"><p><b>${M.n}</b><small>${i} / ${M.l.length}</small></p><div class="rep"><i style="width:${q ? Math.min(100, v / q[0] * 100) : 100}%"></i><span>${q ? `${v} / ${q[0]} ${M.u}` : `${v} ${M.u}，全部完成`}</span></div>${q ? `<p class="mut">獎勵：${giftText(q[1])}</p>` : ''}</div>`; }).join('')}${CON.html()}`;
    } else if (st === 'rev') { const L = S.rvs || []; h = L.length ? `<p>最近 ${L.length} 則，平均 ${RESTO.avg()} 顆星</p><div class="list">${L.slice(0, 20).map(rvLi).join('')}</div>` : '<p class="mut">還沒有評價。開店以後，客人吃完會留下一句話。</p>';
    } else if (st === 'crew') h = `<div class="list">${Object.keys(STAFF).map(k => { const D = STAFF[k], l = S.staff[k] || 0, c = l ? trainCost(l) : D.hire, max = l >= 5; return li('face_w_' + k, l ? 'Lv' + l : '', `${D.name}　${D.job}`, sm(D.desc) + sm((D.wage ? `每次營業薪水 ${D.wage}` : '老員工，不收薪水') + (max ? '，已經是最高等級' : l ? `，訓練 ${c} 元，動作更快` : `，聘請 ${c} 元`)), `<div class="two">${l ? btn('聊聊', 'stalk:' + k) : ''}${max ? '' : btn(l ? '訓練' : '聘請', 'staff:' + k, 'g', S.coin < c)}</div>`); }).join('')}</div><p class="mut">聘請以後，餐廳營業時就會自動來上班。</p>`;
    else { const n = S.room.filter(f => FURN[f.k].g === 'table').length, c = charm(); h = `<div class="list">${li('u_table_red', n, `${W.M.tables.length} 個座位`, sm('椅子放在桌子旁邊就是座位。座位越多，同時能坐的客人越多。'))}${li('u_planter', c, '氣氛', sm(`小費 +${Math.min(60, c)}%，客人也來得更快。多擺裝飾就會提高，同一種最多算三件。`))}</div><p class="mut">家具直接用手指拖著移動。先到家具行買家具，買好的會送到餐廳倉庫，再拿出來擺。</p><div class="row">${btn('家具行', 'furn')}${btn('開始佈置', 'deco', 'g')}</div>`; }
    show(top + h, { keep: keep === 1 });
  }
  const rvLi = r => li(RESTO.face(r.v), '', `${RESTO.who(r.v)}<em class="rs">${'★'.repeat(r.s)}${'☆'.repeat(5 - r.s)}</em>`, sm(r.t) + (r.k ? sm(ITEMS[r.k].name) : ''));
  acts.st = t => { st = t; SFX.step(); openShop(2); }; acts.off = k => { if (S.off[k]) delete S.off[k]; else S.off[k] = 1; SFX.pick(); openShop(1); };
  acts.staff = k => { const l = S.staff[k] || 0, c = l ? trainCost(l) : STAFF[k].hire; if (S.coin < c || l >= 5) return; S.coin -= c; S.staff[k] = l + 1; if (!l) (S.hd = S.hd || {})[k] = S.day; SFX.win(); if (l) toast(`${STAFF[k].name}升到 Lv ${l + 1}`, 1); save(); hud(); if (l) openShop(1); else staffSay(k, STAFF[k].hi); };
  const staffSay = (k, t) => say(STAFF[k].name, 'face_' + k, t, [{ t: '一起加油吧', main: 1, fn: () => openShop(1) }], STAFF[k].job); acts.stalk = k => staffSay(k, bornOn(S.day).includes(k) ? '今天是我的生日！能在這裡過，真好。' : (CHAP[chapNow()] || {})[k] && S.cn[k] !== chapNow() ? (S.cn[k] = chapNow(), CHAP[chapNow()][k]) : STAFF[k].say[(S.day + (talked[k] = (talked[k] || 0) + 1)) % STAFF[k].say.length]); const talked = {};
  /* 家具行：買了送到餐廳倉庫 */
  let ft = 'seat', fh = 0;                                       // fh：1＝家裡用的
  const EDS = [{ seat: '桌椅', deco: '擺飾', rug: '地毯', skin: '裝潢' }, { hf: '家具', hk: '廚房', hd: '擺飾', wall: '掛牆', rug: '地毯', skin: '裝潢' }], inHome = () => map === 'home', edk = (h, t) => Object.keys(FURN).filter(k => !!FURN[k].home === !!h && FURN[k].t === t), LUX = '<em class="sea s2">高級</em>', skins = (h, f) => Object.keys(SKIN).filter(k => (SKIN[k].t !== 'rm') === !!h && (!f || f(k)));
  function furn(keep) {
    const n = k => (fh ? S.home || [] : S.room).filter(f => f.k === k).length, bk = map === 'shop' && !(WORLD && WORLD.ed), E = EDS[fh]; if (!E[ft]) ft = Object.keys(E)[0];
    show(head('家具行') + `<div class="tabs"><span>${ft === 'skin' ? '買一次就一直擁有，隨時可以換回來。' : `買好的家具會送到${fh ? '家裡' : '餐廳'}倉庫，在${fh ? '家裡' : '餐廳'}按「佈置」擺出來。`}${ewOff() < 1 ? `<br>尤安給你打 ${ewOff() * 10} 折。` : ''}<br>本週特價：${FURN[saleOf()].home ? '家裡用' : '餐廳用'}的${FURN[saleOf()].n}</span>${coin()}</div>` + tabs([[0, '餐廳用'], [1, '家裡用']], fh, 'fh') + tabs(Object.entries(E), ft, 'ft') + `<div class="list">${ft === 'skin' ? skins(fh).map(k => { const D = SKIN[k], h = skinHas(k), on = skinOn(D.t) === k; return li('sk_' + k, '', D.n + (D.cost ? LUX : ''), sm([{ wa: '牆壁', fl: '地板', rm: '牆壁、地板、廚房整套換新' }[D.t], D.c ? `${fh ? '舒適度' : '氣氛'} +${D.c}` : '原本的樣子', h && D.cost ? '已擁有' : ''].filter(Boolean).join('，')), on ? '<small class="mut">使用中</small>' : btn(h ? '換上' : priceF(k) + ' 元', 'skin:' + k, 'g', !h && S.coin < priceF(k))); }).join('') : edk(fh, ft).filter(k => !FURN[k].gift).sort((a, b) => (b === saleOf()) - (a === saleOf())).map(k => { const D = FURN[k], P = priceF(k), a = n(k), b = S.furn[k] || 0; return li('u_' + k, a + b || '', D.n + (D.lux ? LUX : '') + (k === saleOf() ? '<em class="sea s1">本週特價</em>' : ''), sm([D.c ? `${fh ? '舒適度' : '氣氛'} +${D.c}` : D.g === 'chair' ? '放在桌子旁邊就能坐' : '', D.w * D.h > 1 ? `佔 ${D.w}×${D.h} 格` : '', { sleep: '可以睡覺', rest: '可以坐著休息', cook: '可以下廚', book: '可以看料理圖鑑' }[D.act] || ''].filter(Boolean).join('，')) + (a + b ? sm(`擺出 ${a}，倉庫 ${b}`) : ''), `<div class="two">${btn(P + ' 元', `fbuy:${k}:1`, 'g', S.coin < P)}${D.g === 'chair' ? btn('買 2 張', `fbuy:${k}:2`, '', S.coin < P * 2) : ''}</div>`); }).join('')}</div>${bk ? `<div class="row">${btn('回餐廳選單', 'st:grow')}</div>` : ''}`, { keep: keep === 1, onClose: () => edit() });
  }
  acts.fh = v => { fh = +v; ft = Object.keys(EDS[fh])[0]; SFX.step(); furn(); };
  acts.furn = () => { fh = inHome() ? 1 : 0; furn(); }; acts.ft = t => { ft = t; SFX.step(); furn(); }; acts.fbuy = (k, n) => { n = +n; const c = priceF(k) * n; if (S.coin < c) return SFX.no(); S.coin -= c; S.furn[k] = (S.furn[k] || 0) + n; SFX.coin(); save(); hud(); furn(1); };
  acts.skin = (k, e) => { const D = SKIN[k]; if (!skinHas(k)) { const P = priceF(k); if (S.coin < P) return SFX.no(); S.coin -= P; (S.skins = S.skins || []).push(k); SFX.coin(); toast(`${D.n}裝好了，${D.t === 'rm' ? '氣氛' : '舒適度'} +${D.c}`, 1); } else SFX.put(); (S.skin = S.skin || {})[D.t] = k; save(); hud(); if (map === (D.t === 'rm' ? 'shop' : 'home') && WORLD) WORLD.roomBase(); if (e) edit(); else furn(1); };
  acts.deco = () => { close(1); WORLD.editOn(); };
  let et = 'seat';
  function edit() {
    const E = WORLD && WORLD.ed, e = $('#edbar'), EDT = EDS[inHome() ? 1 : 0]; if (!EDT[et]) et = Object.keys(EDT)[0]; e.hidden = !E; $('#app').classList.toggle('ed', !!E); if (!E) return; const f = E.sel, sc = e.querySelector('.its'), x = sc && sc.dataset.t === et ? sc.scrollLeft : 0;
    e.innerHTML = `<div class="top">${f ? `<b>${FURN[f.k].n}</b>${FURN[f.k].g || FURN[f.k].t === 'wall' ? '' : '<button data-e="turn">轉向</button>'}<button data-e="store">收起</button>` : `<span>${inHome() ? `舒適度 ${cozy()}，睡醒後整天少耗 ${restOf()}% RP` : `氣氛 ${charm()}，座位 ${WORLD.M.tables.length}`}</span>`}<button class="ok" data-e="done">完成</button></div><div class="tb">${Object.keys(EDT).map(k => `<button class="${k === et ? 'on' : ''}" data-e="tab:${k}">${EDT[k]}</button>`).join('')}</div><div class="its" data-t="${et}">${et === 'skin' ? skins(inHome(), skinHas).map(k => `<button data-e="skin:${k}"><img src="${iconURL('sk_' + k)}" alt="" draggable="false"><b>${SKIN[k].n}</b><small class="own">${skinOn(SKIN[k].t) === k ? '使用中' : '換上'}</small></button>`).join('') : edk(inHome(), et).filter(k => S.furn[k]).map(k => `<button data-e="add:${k}"><img src="${iconURL('u_' + k)}" alt="" draggable="false"><b>${FURN[k].n}</b><small class="own">倉庫 ${S.furn[k]}</small></button>`).join('') || `<p>倉庫裡沒有${EDT[et]}</p>`}<button class="buy" data-e="furn"><img src="${iconURL('b_furn')}" alt="" draggable="false"><b>家具行</b><small>去買家具</small></button></div>`; e.querySelector('.its').scrollLeft = x;
  }
  $('#edbar').addEventListener('click', e => { const b = e.target.closest('button'), W = WORLD; if (!b || !W || !W.ed) return; SFX.unlock(); const [a, v] = b.dataset.e.split(':'); if (a === 'tab') { et = v; SFX.step(); edit(); } else if (a === 'furn') { fh = inHome() ? 1 : 0; ft = et; furn(); } else if (a === 'skin') acts.skin(v, 1); else if (a === 'add') W.edAdd(v); else if (a === 'turn') W.edTurn(); else if (a === 'store') W.edStore(); else W.editOff(); });
  acts.wait = () => { S.min = OPEN_AT; SFX.bell(); tick(); openShop(); }; acts.open = () => { close(1); WORLD.startService(); };
  function svBar() { const v = WORLD && WORLD.sv; $('#sv').hidden = !v; $('#app').classList.toggle('sv', !!v); if (v) { set('#svm', v.money + v.tip); set('#svo', v.ok); } quest(); }
  function svTime(t) { $('#svf').style.width = clamp(t, 0, 1) * 100 + '%'; }
  acts.shut = () => { close(1); STORY.enter('shop'); };   // 打烊後可能有員工的故事
  function serviceEnd(v, rec) { SFX.win(); show(`<div class="dawn"><h2>${rec ? '新紀錄！' : '今晚打烊'}</h2><p class="sum">${v.money + v.tip}<small>元</small></p><ul>${Object.keys(v.sold).map(k => `<li>${ico(k)}${ITEMS[k].name} ×${v.sold[k]}</li>`).join('')}<li>料理 ${v.money} 元，小費 ${v.tip} 元</li>${v.wage ? `<li>員工薪水 ${v.wage} 元</li>` : ''}<li>${v.miss ? `${v.miss} 位客人等不及走了` : '每位客人都很滿意'}</li><li>評價 ${v.rep >= 0 ? '+' + v.rep : v.rep}${v.up ? '，餐廳升到 ' + starOf() + ' 級！' : ''}</li>${v.vips ? `<li>招待了 ${v.vips} 位貴客</li>` : ''}${v.up ? `<li>${STAR_TX[starOf()]}${Object.keys(v.gift).length ? `，收到${giftText(v.gift)}` : ''}</li>` : ''}${v.vr ? `<li>${v.vr}</li>` : ''}${v.kn != null ? `<li>${kidName()}今天端了 ${v.kn} 盤</li>` : ''}${v.gls.map(o => `<li>${o.ok ? '✓' : '✗'} ${GOALS[o.k].t(o.n)}</li>`).join('')}${v.gc ? `<li>目標獎勵 ${v.gc} 元${v.ga ? '，全部完成再送祝福礦石×1' : ''}</li>` : ''}${v.mile.map(t => `<li>里程碑：${t}</li>`).join('')}${v.talk.length ? `<li>${v.talk.join('、')}好像有話想說，收店以後在店裡等一下</li>` : ''}</ul>${v.rv.length ? `<h3>客人的評價<small>平均 ${(v.rv.reduce((a, r) => a + r.s, 0) / v.rv.length).toFixed(1)} 顆星</small></h3><div class="list">${v.rv.slice().sort((a, b) => b.s - a.s).filter((r, i, l) => i < 2 || i === l.length - 1).map(rvLi).join('')}</div>` : ''}<div class="row">${btn('收店', 'shut', 'g xl')}</div></div>`, { lock: 1 }); }
  function clear(k) { const s = k === 'shade', n = k === 'yeti' ? '山道的風小了一點。牠明天還會回來，隨時可以再挑戰。' : k === 'golem' ? '地面不再震動了。它明天還會站起來，隨時可以再挑戰。' : ''; if (S.ev['c' + k]) return; S.ev['c' + k] = 1; show(`<div class="dawn"><div class="big">${ico('mob_' + k)}</div><h2>打敗${MOBS[k].name}！</h2><p>${n || (s ? '黑影散開了，後面好像有什麼白白的東西。回鎮上之前，再看一眼吧。' : '森林安靜下來了。風鈴鎮北邊的遺跡解開了封印。')}</p><ul><li>${n ? `得到${ITEMS[k === 'yeti' ? 'it_icecore' : 'it_lavacore'].name}和祝福礦石</li><li>專屬武器可以在背包換上，也能用核心到鐵匠鋪打造另一把` : '得到祝福礦石，可以打造訂婚戒指'}</li><li>${dateText(S.day)}，打倒 ${S.stat.kill || 0} 隻魔物</li>${s ? `<li>服務 ${S.stat.serve || 0} 位客人，完成 ${S.stat.req || 0} 件委託</li>` : ''}</ul><div class="row">${btn('繼續玩', 'close', 'g xl')}</div></div>`, { lock: 1 }); }

  /* ---------- 標題 ---------- */
  let pg = null;
  function poster() {
    const cv = $('#poster'), d = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight; if (!W) return; cv.width = W * d; cv.height = H * d; const c = cv.getContext('2d'), u = clamp(Math.min(W / 420, H / 700), .7, 1.5) * d, t = 56 * u; c.imageSmoothingQuality = 'high'; const cw = Math.ceil(W * d / t / 2) * 2 + 2, chh = Math.ceil(H * d / t) + 1, ox = W * d / 2 - cw / 2 * t, base = Math.round(H * d * .6 / t);
    if (!pg || pg.w !== cw || pg.h !== chh) { const g = mkGrid(cw, chh), m = cw / 2; fill(g, 'd', [0, base + 1, cw, 2], [m - 1, base - 1, 2, chh]); fill(g, 'd', [0, base + 5, m - 1, chh]); const q = canvas(cw * GP, chh * GP); paintTiles(q.getContext('2d'), g, 1); pg = { w: cw, h: chh, q }; }
    c.drawImage(pg.q, ox, 0, cw * t, chh * t); const X = W * d / 2, put = (k, x, y, s = 1) => { const a = ART[k], e = DEFS[k], w = a.width * e.s / e.res / T * t * s, h = w * a.height / a.width; c.drawImage(a, X + x * t - w / 2, y * t - h, w, h); }, spr = (k, f, x, y, s = .74, fl) => { const [w, h, cs] = PACK.sheets[k], z = s / T * t; c.save(); c.translate(X + x * t, y * t); if (fl) c.scale(-1, 1); c.fillStyle = 'rgba(30,25,40,.28)'; c.beginPath(); c.ellipse(0, -3, w * z * .19, h * z * .06, 0, 0, 7); c.fill(); c.drawImage(SHEET[k], f % cs * w, Math.floor(f / cs) * h, w, h, -w * z / 2, -h * z * .955, w * z, h * z); c.restore(); };
    const R = rng(5); for (let y = 0; y < base - 1; y++) for (let x = -cw / 2; x < cw / 2; x++) if ((x + y) % 2 === 0) put('p_樹' + Math.floor(R() * 3), x + .5, y + 1.4, 1.15);
    put('b_school', -2.6, base + .9, .92); put('b_shop', 2.6, base + .9, .9); put('b_magic', 7.6, base + .9, .92); put('b_flower', -7.4, base + .9, .92); put('p_灌木0', 5.2, base + 1); put('p_灌木1', -5, base + 1);
    [['wheat', -3.9], ['tomato', -2.9], ['potato', -1.9]].forEach(([k, x]) => [0, 1, 2].forEach(j => { put('soil_wet', x, base + 6.9 + j); put(`crop_${k}_ripe`, x, base + 6.6 + j); }));
    spr('n_leon', 0, -2.9, base + 2.6); spr('n_vera', 0, -1.6, base + 2.3); spr('n_liv', 0, 1.9, base + 2.4); spr('n_ceres', 0, 3.2, base + 2.7); spr('m_slime', 6, 2.5, base + 4.4, .7, 1); spr('m_wolf', 4, -6.4, base + 2.8, .7); spr('m_boar', 0, 6.6, base + 3, .7, 1); const gr = c.createLinearGradient(0, 0, 0, H * d * .5); gr.addColorStop(0, 'rgba(24,38,66,.82)'); gr.addColorStop(1, 'rgba(24,38,66,0)'); c.fillStyle = gr; c.fillRect(0, 0, W * d, H * d);
  }
  function title(sv) {
    $('#load').hidden = true; poster(); $('#hero').src = iconURL('por_hero'); $('#hero').hidden = false; $('#tb').innerHTML = (sv ? `<button class="b g xl" id="go1">繼續：第 ${Math.ceil(sv.day / 120)} 年 ${dateText(sv.day)}</button><button class="b" id="go0">新遊戲</button>` : '<button class="b g xl" id="go0">開始遊戲</button>'); const sl = Array.from({ length: SLOTS }, (_, k) => readSlot(k + 1)); if (sl.some(Boolean)) $('#go0').insertAdjacentHTML('beforebegin', '<button class="b" id="go2">讀取存檔</button>'); addEventListener('resize', poster);
    const start = (s, fresh) => { S = s; save(); removeEventListener('resize', poster); $('#title').hidden = true; $('#app').hidden = false; SFX.unlock(); SFX.win(); boot(); if (fresh) setTimeout(() => profile(intro), 700); else if (!s.bday) setTimeout(() => { if (!open) profile(() => close(1)); }, 1500); };
    $('#go0').onclick = () => { if (sv && !$('#go0').dataset.sure) { $('#go0').dataset.sure = 1; $('#go0').textContent = '會清掉「繼續」的進度，再按一次'; return; } start(newSave(), 1); }; if (sv) $('#go1').onclick = () => start(sv);
    if ($('#go2')) $('#go2').onclick = () => { $('#tb').innerHTML = sl.map((q, k) => `<button class="b svs" data-s="${k}" ${q ? '' : 'disabled'}><b>欄位 ${k + 1}</b>${q ? slotTx(q).map(t => `<small>${t}</small>`).join('') : '<small>空的</small>'}</button>`).join('') + '<button class="b" id="go3">返回</button>'; $('#go3').onclick = () => { removeEventListener('resize', poster); title(sv); }; $('#tb').querySelectorAll(".svs").forEach(b => { b.onclick = () => { if (sv && !b.dataset.sure) { b.dataset.sure = 1; b.innerHTML = `<b>讀取欄位 ${+b.dataset.s + 1}？再按一次</b><small>「繼續」的進度會換成這一份</small>`; return; } start(sl[b.dataset.s].s); }; }); };
  }
  function intro() { say('旁白', 'face_hero', '你在風鈴鎮旁邊接手了一座荒廢的農場。種菜、下廚、冒險、開餐廳，日子要怎麼過由你決定。', [{ t: '怎麼操作？', main: 1, fn: () => say('旁白', 'face_hero', '點地面就會走過去，按住可以一直走。點人、建築、魔物，會自己走過去互動或攻擊。快速點兩下是閃避。', [{ t: '種田呢？', fn: () => say('旁白', 'face_hero', '下面選農具：先用鋤頭翻土，再選種子播種，最後換澆水壺澆水。滑過去可以做很多格，按住不放會蓄力做一大片。作物熟了直接點就能收；用鐮刀割，會留下種子並提升作物等級。', [{ t: '開始吧', main: 1, fn: () => close(1) }]) }]) }, { t: '我會玩，直接開始', fn: () => close(1) }]); }
  $('#bBag').addEventListener('click', bag); $('#bAct').addEventListener('click', () => { SFX.unlock(); if (!open && WORLD && WORLD.doAct) WORLD.doAct(); });
  FAIR.acts(acts); CON.acts(acts); ARENA.acts(acts); EAST.acts(acts); ALB.acts(acts); acts.ordt = i => { ORD.take(i); openShop(1); }; acts.ordg = i => { ORD.give(i); if (/餐廳/.test(box.querySelector('h2').textContent)) openShop(1); else bag(); };
  return { _x: { show, head, btn, li, sm, tabs, close }, wolfFood, kidForm, kidSnack, field, flora, letter, petMenu, dex, howto, trough, edit, furn: () => { fh = inHome() ? 1 : 0; furn(); }, rest, book: () => { kb = 3; kt = 1; kitchen(); }, busy: () => open, close: () => close(1), toast, hud, tick, hot, nudge, act, quest, got, boss, flash, mode, mini, skills, say, cine, chop, profile, calendar, giftPick, bag, kitchen: () => { kb = 0; kt = 1; pot = {}; kitchen(); }, brew, bench, shop, post, box: () => boxUI(), board, school, weather, clinic, barn: n => barn(n), sleep, lateNight, faint, openShop, svBar, svTime, serviceEnd, clear, title, _acts: acts };
})();

/* ---------- 啟動 ---------- */
function boot() {
  const st = $('#cv'); let dpr = Math.min(window.devicePixelRatio || 1, 2);
  GAME = new Phaser.Game({ type: Phaser.AUTO, parent: 'cv', backgroundColor: '#5d8a45', banner: false, disableContextMenu: true, scale: { mode: Phaser.Scale.NONE, width: Math.max(1, st.clientWidth * dpr), height: Math.max(1, st.clientHeight * dpr), zoom: 1 / dpr }, input: { keyboard: false, mouse: false, touch: false, gamepad: false }, audio: { noAudio: true }, render: { antialias: true, powerPreference: 'default' }, scene: World });
  GAME.dpr = dpr;
  // 觸碰（滑鼠也通用）：點、按住、滑動
  let id = null; const xy = e => { const r = st.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  st.addEventListener('pointerdown', e => { if (id !== null || !WORLD || !WORLD.p || e.button > 0) return; e.preventDefault(); id = e.pointerId; try { st.setPointerCapture(id); } catch (x) {} SFX.unlock(); WORLD.down1(...xy(e)); });
  st.addEventListener('pointermove', e => { if (e.pointerId === id && WORLD) WORLD.move1(...xy(e)); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => st.addEventListener(n, e => { if (e.pointerId === id) { id = null; if (WORLD && WORLD.up1) WORLD.up1(); } }));
  const fit = () => { const w = st.clientWidth, h = st.clientHeight; if (!w || !h) return; GAME.scale.resize(w * dpr, h * dpr); GAME.canvas.style.width = w + 'px'; GAME.canvas.style.height = h + 'px'; if (WORLD && WORLD.cameras && WORLD.p) { WORLD.resize(); WORLD.cam(1); } };
  /* 手機畫不動時自動把畫面細緻度調低一點；調了沒比較順（例如省電模式固定 30 格）就調回來 */
  let n = 0, sum = 0, was = 0, tries = 0; const lap = t => { n = sum = 0; was = t; };
  GAME.events.on('poststep', () => { const t = performance.now(), d = t - was; was = t; if (tries > 2 || d > 250 || !WORLD || !WORLD.p || !WORLD.p.path || UI.busy()) return; sum += d; if (++n < 90) return; const a = sum / n; lap(t); if (GAME.slow && a > GAME.slow * .9) { dpr = GAME.dpr = GAME.was; tries = 9; return fit(); } if (a < 22 || dpr <= 1.25) { tries = a < 22 && !GAME.slow ? 0 : 9; return; } tries++; GAME.slow = a; GAME.was = dpr; dpr = GAME.dpr = dpr > 1.5 ? 1.5 : 1.25; fit(); });
  new ResizeObserver(fit).observe(st); GAME.events.once('ready', fit); document.addEventListener('visibilitychange', () => { if (document.hidden && !(WORLD && WORLD.sv)) save(); }); setInterval(() => { if (!(WORLD && WORLD.sv)) save(); }, 15000);
  if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => ({ save: S }));
}
(async () => {
  const bar = $('#loadf'), msg = $('#loadm');
  try { await Promise.all([buildArt(v => { bar.style.width = v * 100 + '%'; }), document.fonts ? Promise.race([Promise.all([document.fonts.load('700 20px "LXGW WenKai TC"', '風鈴鎮農場')]), new Promise(r => setTimeout(r, 2500))]).catch(() => {}) : 0]); } catch (e) { msg.textContent = '圖片沒有載入完整，請檢查網路後重新整理。'; return; }
  $('#bagi').src = iconURL('ui_bag'); let h = null; try { const c = window.claude && window.claude.hot; h = c && c.data && c.data.save; } catch (e) {} UI.title(readSave() || (validSave(h) ? Object.assign(newSave(), h) : null));
})();
