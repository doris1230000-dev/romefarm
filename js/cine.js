/* 劇情演出：讀 story.js、tale.js 的劇本，在地圖上走位、換立繪、逐字顯示。
   每段故事開始前切到 sc.at 那張地圖，結束後回到原本站的位置 */
"use strict";
const STORY = (() => {
  const val = f => typeof f === 'function' ? f() : f, SEE = { '!': '！', '?': '？', '…': '…', '♥': '♥', '♪': '♪' }, GAP = 28, SPD = 190;
  const NAME = { me: () => called('{n}'), snow: '小夜', shade: '黑影', slime: '史萊姆', cow: S => S.sc.barton1 || S.sc.p8b ? '花花' : '蜜露乳牛', haise: '海瑟', martha: '瑪莎', sheep: '雲絮綿羊', hen: '晨曦咕咕雞', ge: '葛爺爺', old: '老人的聲音', dawn: '小晨', mushking: '回音菇王', ironking: '吞鐵野豬王', lampjelly: '提燈水母', bellcrab: '背鈴蟹', seya: '瑟雅', seal: '小潮', kid: () => kidName(), baby: '寶寶' }, PIT = { kid: 560, baby: 660, leon: 210, xilo: 235, ewan: 225, dune: 170, barton: 150, dolly: 470, cow: 140, sheep: 330, hen: 620, popo: 190, liv: 430, vera: 330, ceres: 390, me: 360, mia: 410, noa: 250, erin: 440, emma: 460, ruby: 350, snow: 520, shade: 110, slime: 600, ge: 150, haise: 385, martha: 290, seya: 340, seal: 420, old: 110, dawn: 470 }, KIND = k => /^g_/.test(k) ? k : k.replace(/\d$/, '');   // boar1、boar2 都是小野豬
  const nameOf = k => C && C.sc.nm && C.sc.nm[k] ? C.sc.nm[k] : /^g_/.test(k) ? C && C.sc.rg && GUESTS[k] ? GUESTS[k].name : '客人' : VIL[k] ? VIL[k].name : STAFF[k] ? STAFF[k].name : val(typeof NAME[k] === 'function' ? NAME[k](S) : NAME[k]), faceOf = k => k === 'old' ? 'it_cap' : k === 'me' ? 'por_hero' : k === 'kid' ? 'por_' + kidArt() : k === 'baby' ? 'face_baby' : VIL[k] || ART['por_' + k] ? 'por_' + k : STAFF[k] ? (ART['por_' + k] ? 'por_' : 'face_w_') + k : /^g_/.test(k) ? 'face_' + k : 'mob_' + k;
  let C = null, el = null, typing = null;

  /* ---------- 哪一段可以演 ---------- */
  /* 照順序往下演：從看過的最後一段接著找。中間沒看過的（劇本後來才加的）不會倒回去，手冊裡可以補看 */
  const ahead = l => l.slice(l.reduce((m, s, i) => S.sc[s.id] ? i : m, -1) + 1), nextMain = () => ahead(MAIN).find(m => !(m.skip && m.skip()));
  const ready = sc => !sc.if || !!sc.if(), talesOf = v => TALE[v].filter(s => !(s.prop && wedOther(v))), tale1 = v => ahead(talesOf(v))[0];
  /* 還缺什麼：回傳手冊的提示，空字串就是可以演了 */
  const lack = (v, s) => hearts(v) < s.h ? `好感到 ${s.h} 顆心，會有新的故事` : s.need && !s.need() ? s.wait + '，再來找本人' : s.prop && !S.sc.m7 ? '先看完主線終章，才能求婚' : s.prop && !has('it_ring') ? '請杜恩打一枚訂婚戒指，帶著戒指來找本人' : '';
  const nextOf = v => { if (!S || !TALE[v] || !S.met[v] || S.spouse === v || S.wed || (S.vd || {})[v] === S.day) return null; const s = tale1(v); return s && !lack(v, s) ? s : null; };
  function enter(map) {
    if (!api.auto || S.wed) return; const m = nextMain(), hit = sc => (sc.on === map || sc.on === '*') && ready(sc); if (m && !m.near && !m.tap && hit(m)) return play(m); const s = SIDE.find(x => x.now && !S.sc[x.id] && hit(x)) || (S.sd !== S.day && SIDE.find(x => !S.sc[x.id] && hit(x))) || (S.sd !== S.day && map === 'shop' && GUEST.ready()); if (s) return play(s); seaMail(map);
  }
  /* 站在原地時間到了也要演（傍晚的主線、晚上的節日）：每半小時看一次，手邊有事、被魔物追的時候先等等 */
  let half = -1, due = false;
  /* 走到某個位置、或戰鬥收拾完才演的主線 */
  function near(W) {
    const m = nextMain(); if (!m || !m.near || m.on !== W.mapId || !api.auto || W.sv || W.ed || W.p.act > 0 || !ready(m)) return false;
    if (m.near === 1 ? W.picks.length || W.mobs.some(q => q.st === 'die') || performance.now() < (W.hush || 0) : Math.hypot(W.p.x / T - m.near[0], W.p.y / T - m.near[1]) > m.near[2]) return false; return play(m);
  }
  let lm = -1, hm = -1;
  function tick(W) {
    /* 終章之後，每天傍晚 17:30 風鈴會響 */
    if (S.sc.m7 && lm >= 0 && lm < 1050 && S.min >= 1050 && S.min < 1062 && !C && !W.pend && !W.sv && !W.M.dungeon && W.mapId !== 'port') { SFX.windbell(); sway(); UI.toast('月亮風鈴響了。天黑了，回家吧。'); } lm = S.min;
    if (S.sc.p22a && W.mapId === 'port' && hm >= 0 && hm < 1080 && S.min >= 1080 && S.min < 1092 && !C && !W.pend) { SFX.toll(); UI.toast('潮鈴響了。潮水漲上來了'); } hm = S.min;
    if (near(W)) return; const h = Math.floor(S.min / 30); if (h !== half) { due = half >= 0; half = h; UI.quest(); } if (!due || W.sv || W.ed || W.cmd || W.queue && W.queue.length || W.p.path || W.p.act > 0 || W.mobs.some(m => m.st !== 'idle' && Math.hypot(m.x - W.p.x, m.y - W.p.y) < 420)) return; due = false; enter(W.mapId); }
  function play(sc, re) { const W = WORLD; if (!W || W.leaving || W.sv || W.ed || UI.busy()) return false; W.pend = { sc, re, back: !re && sc.land ? { map: sc.land[2] || sc.at, x: sc.land[0] * T, y: sc.land[1] * T, face: 2, flip: false } : { map: W.mapId, x: W.p.x, y: W.p.y, face: W.p.face, flip: W.p.flip } }; W.go(sc.at); return true; }

  /* ---------- 舞台 ---------- */
  const place = (W, a) => { if (!W.M.room) { for (let r = 0; r < 2.5; r += .25) for (let k = 0; k < 12; k++) { const q = { x: (a[0] + Math.cos(k / 12 * 6.283) * r) * T, y: (a[1] + Math.sin(k / 12 * 6.283) * r) * T }; if (!W.bad(q.x, q.y)) return q; } return { x: a[0] * T, y: a[1] * T }; } for (let r = 0; r < 6; r += .5) for (let k = 0; k < 12; k++) { const q = XY(a[0] + Math.cos(k / 12 * 6.283) * r, a[1] + Math.sin(k / 12 * 6.283) * r); if (!W.bad(q.x, q.y) && !Object.values(C.act).some(o => Math.hypot(o.x - q.x, o.y - q.y) < 60)) return q; } return XY(a[0], a[1]); };
  function actor(W, k, a) {
    const q = place(W, a), O = a[3] || {}, n = KIND(k), o = { k, lie: O.lie, bk: O.bk, x: q.x, y: q.y, f: 0, fl: false, w: 0, al: a[2] ? 0 : 1, to: null };
    if (k === 'me') { o.spr = W.ps; o.sh = W.psh; } else if (k === 'baby') { o.one = true; o.sh = W.add.image(o.x, o.y, 'shade_').setScale(1.4); o.spr = W.add.image(o.x, o.y, 'u_h_crib').setScale(.5).setOrigin(.5, .92); } else if (ART['o_' + k]) { o.one = true; o.sh = W.add.image(o.x, o.y, 'shade_').setScale(1.9); o.spr = W.put('o_' + k, o.x, o.y); } else { const key = k === 'kid' ? 'n_' + kidArt() : (/^g_/.test(k) ? '' : PACK.sheets['n_' + n] ? 'n_' : STAFF[k] ? 'w_' : 'm_') + n, mob = key[0] === 'm'; o.mob = mob; o.one = PACK.sheets[key][2] === 1; o.sh = W.add.image(o.x, o.y, 'shade_').setScale(mob ? MOBS[n].r / 26 * (O.s ? O.s / MOBS[n].s : 1) : .9); o.spr = o.one ? W.add.image(o.x, o.y, key).setScale(.44).setOrigin(.5, .985) : W.add.sprite(o.x, o.y, key, 0).setOrigin(.5, mob ? PACK.sheets[key][4] || .96 : .955).setScale(mob ? O.s || MOBS[n].s * (k === 'snow' ? 1.15 : 1) : HV.npc * (O.z || 1) * (k === 'kid' ? kidZ() : 1)); }
    o.a = o.al; return o;
  }
  const look = (o, t) => { if (o.bk != null) { o.f = o.bk; o.fl = false; return; } const dx = t.x - o.x, dy = t.y - o.y; if (o === t) return; if (o.mob || Math.abs(dx) > Math.abs(dy) * .6) { o.f = 8; o.fl = dx > 0; } else { o.f = dy > 0 ? 0 : 4; o.fl = false; } };
  const drawA = (W, o) => { const d = W.dep(o.x, o.y); if (o.mob) { const P = PACK.sheets[o.spr.texture.key]; o.spr.setFlipX(!o.fl).setFrame(o.lie ? P[2] * P[3] - 1 : o.to ? Math.floor(o.w) % Math.min(4, P[2]) : 0); } else if (!o.one) o.spr.setFrame(o.f + Math.floor(o.w) % 4).setFlipX(o.fl); o.spr.setPosition(o.x, o.y + (o.k === 'me' ? 6 : 0) - (o.one && o.to ? Math.abs(Math.sin(o.w * 1.6)) * 7 : 0)).setDepth(d).setAlpha(o.a); o.sh.setPosition(o.x, o.y - 1).setDepth(W.shd(o)).setAlpha(o.a); if (o.k === 'me') { W.p.x = o.x; W.p.y = o.y; W.wear(o.f + Math.floor(o.w) % 4, o.fl); } };
  function stage(W) {
    const P = W.pend, sc = P.sc; W.pend = null; C = W.cine = { sc, re: P.re, back: P.back, act: {}, gain: {}, min: sc.min || 720, wx: sc.wx || 'sun', wait: null, off: false, who: {} };
    W.npcs.concat(W.mate || [], W.kid || []).forEach(o => [o.spr, o.sh, o.mk].forEach(q => q.setVisible(false))); W.pets.forEach(o => [o.tg, o.pk].forEach(q => q && q.setVisible(false))); W.mobs.concat(W.mapId === 'barn' ? W.pets.filter(o => o.go) : W.pets).forEach(o => { o.spr.setVisible(false); o.sh.setVisible(false); }); if (W.wolf) W.wolf.forEach(q => q.setVisible(false)); W.folk.forEach(q => q.setVisible(false)); UI.boss(0);
    const cast = val(sc.cast); C.act.me = actor(W, 'me', sc.hero); for (const k in cast) C.act[k] = actor(W, k, cast[k]); for (const k in C.act) if (k !== 'me') look(C.act[k], C.act.me); const f = Object.values(C.act).find(o => o.k !== 'me' && o.al); if (f) look(C.act.me, f);
    Object.values(C.act).forEach(o => drawA(W, o)); el = UI.cine(sc.t); $('#app').classList.add('cine'); cam(W, 1); run(C);
  }
  function cam(W, now) {
    const c = W.cameras.main, M = W.M, w = c.width / c.zoom, h = c.height / c.zoom, l = Object.values(C.act).filter(o => o.al), x = l.reduce((s, o) => s + o.x, 0) / l.length, y = l.reduce((s, o) => s + o.y, 0) / l.length, E = C.eye !== undefined ? C.eye : C.sc.eye, tx = E ? E[0] * T : w >= M.w * T ? M.w * T / 2 : clamp(x, w / 2, M.w * T - w / 2), ty = (E ? E[1] * T : y) - 50 + h * .2; if (now) { C.cx = tx; C.cy = ty; } C.cx += (tx - C.cx) * .06; C.cy += (ty - C.cy) * .06; c.centerOn(C.cx, C.cy);
  }
  function up(W, dt) {
    for (const k in C.act) { const o = C.act[k]; if (o.to) { const dx = o.to.x - o.x, dy = o.to.y - o.y, d = Math.hypot(dx, dy), s = SPD * dt; if (d <= s) { o.x = o.to.x; o.y = o.to.y; o.to = null; o.w = 0; if (k !== 'me') look(o, C.act.me); } else { o.x += dx / d * s; o.y += dy / d * s; o.w += dt * 9; if (o.mob || Math.abs(dx) > Math.abs(dy) * .9) { o.f = 8; o.fl = dx > 0; } else { o.f = dy > 0 ? 0 : 4; o.fl = false; } } } o.a += clamp(o.al - o.a, -dt * 1.6, dt * 1.6); drawA(W, o); if (o.em) { o.em.setPosition(o.x + 22, o.y - (o.mob ? 70 : 122)); if ((o.et -= dt) <= 0) { o.em.destroy(); o.em = null; } } }
    cam(W); const q = C.wait; if (q && q.k === 'mv' && !q.o.to) done(); else if (q && q.k === 't' && (q.t -= dt) <= 0) done();
  }
  const done = () => { const q = C && C.wait; if (q) { C.wait = null; q.r(); } }, hold = o => new Promise(r => { C.wait = { ...o, r }; });
  function emote(k, e) {
    const o = C.act[k], W = WORLD; if (!o || !e) return; const key = 'emo_' + e; if (!W.textures.exists(key)) { const c = canvas(72, 78), x = c.getContext('2d'); x.fillStyle = '#fffaf0'; x.strokeStyle = '#4a2f1d'; x.lineWidth = 4; x.beginPath(); x.moveTo(20, 56); x.lineTo(14, 74); x.lineTo(36, 62); x.arc(36, 34, 29, 1.6, 7.88); x.closePath(); x.stroke(); x.fill(); x.fillStyle = e === '♥' ? '#e0475f' : e === '♪' ? '#3f6ea8' : '#4a2f1d'; x.font = `bold 40px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(SEE[e], 36, 36); W.textures.addCanvas(key, c); }
    if (o.em) o.em.destroy(); o.em = W.add.image(o.x, o.y, key).setOrigin(.3, 1).setDepth(95000).setScale(.2); o.et = 1.7; W.tweens.add({ targets: o.em, scale: .72, duration: 180, ease: 'Back.easeOut' });
  }

  /* ---------- 台詞 ---------- */
  function type(t) { const n = [...t]; let i = 0; clearInterval(typing); const put = () => { el.ln.innerHTML = n.slice(0, i).join('') + `<span>${n.slice(i).join('')}</span>`; el.box.classList.toggle('end', i >= n.length); }; put(); typing = setInterval(() => { i++; put(); if (i >= n.length) { clearInterval(typing); typing = null; } }, GAP); el.fin = () => { clearInterval(typing); typing = null; i = n.length; put(); }; }
  function portrait(k) {
    const me = k === 'me', side = me ? 'l' : 'r', nar = k === '*'; if (!nar) { C.who[side] = k; const e = el[side], f = faceOf(k); if (e.dataset.k !== f) { e.dataset.k = f; e.firstElementChild.src = iconURL(f); e.classList.toggle('sm', !/^por_/.test(f)); } e.hidden = false; }
    el.l.classList.toggle('dim', nar || !me); el.r.classList.toggle('dim', nar || me); el.nm.hidden = nar; el.nm.className = 'nm ' + side; el.nm.textContent = nar ? '' : nameOf(k); el.box.classList.toggle('nar', nar);
  }
  /* 尤安告白前說「您」，告白那一刻起說「你」；補看舊故事時照那時候的說法 */
  const formal = (sc, e) => sc.id === 'ewan3' ? e !== '♥' : sc.v === 'ewan' ? sc.h < 9 : !isLove('ewan');
  async function line(t) {
    const m = /^(\w+|\*)([!?…♥♪]?):\s*([\s\S]*)$/.exec(t); if (!m) return; const [, k, e, x] = m, o = C.act[k]; el.box.classList.remove('mute'); el.ch.innerHTML = ''; portrait(k); if (o) { for (const q in C.act) if (q !== k && !C.act[q].to) look(C.act[q], o); if (k !== 'me') look(o, C.act.me); emote(k, e); }
    if (k !== '*') SFX.talk(PIT[k] || (GUESTS[k] ? GUESTS[k].pit : 300)); type(called(k === 'ewan' && formal(C.sc, e) ? nin(x) : x)); await hold({ k: 'line' });
  }
  /* 月見丘的風鈴晃一晃 */
  const sway = () => { const W = WORLD, q = W && W.mapId === 'hill' && W.deco.bell; if (!q || q.sw || !q.alpha) return; q.sw = 1; W.tweens.chain({ targets: q, tweens: [9, -8, 6, -5, 3, 0].map(a => ({ angle: a, duration: 340, ease: 'Sine.easeInOut' })), onComplete: () => { q.sw = 0; } }); };
  const OPS = {
    mv: ([, k, x, y]) => { const o = C.act[k]; if (!o) return; el.box.classList.add('mute'); o.to = WORLD.M.room ? XY(x, y) : place(WORLD, [x, y]); return hold({ k: 'mv', o }); },
    show: ([, k]) => { C.act[k].al = 1; el.box.classList.add('mute'); return hold({ k: 't', t: .9 }); }, hide: ([, k]) => { C.act[k].al = 0; el.box.classList.add('mute'); return hold({ k: 't', t: .9 }); },
    fade: async ([, t, m]) => { const c = WORLD.cameras.main; el.box.classList.add('mute'); c.fadeOut(420, 20, 18, 30); await hold({ k: 't', t: .5 }); if (C && m) C.min = m; if (!C || C.off || C.jump) return c.fadeIn(200, 20, 18, 30); await line('*: ' + t); c.fadeIn(420, 20, 18, 30); },
    shake: () => { WORLD.cameras.main.shake(380, .007); return hold({ k: 't', t: .4 }); }, howl: () => { SFX.howl(); el.box.classList.add('mute'); return hold({ k: 't', t: 1 }); }, chime: () => { SFX.windbell(); sway(); el.box.classList.add('mute'); return hold({ k: 't', t: 2 }); },
  };
  Object.assign(OPS, {
    toll: ([, far]) => { SFX.toll(far); el.box.classList.add('mute'); return hold({ k: 't', t: far ? 3 : 2.2 }); }, ting: () => { SFX.ting(); return hold({ k: 't', t: .5 }); },
    lie: ([, k]) => { const o = C.act[k]; if (o) { o.lie = 1; el.box.classList.add('mute'); return hold({ k: 't', t: .7 }); } },
    grow: ([, k, s]) => { const o = C.act[k]; el.box.classList.add('mute'); WORLD.tweens.add({ targets: o.spr, scale: s, duration: 900, ease: 'Back.easeOut' }); WORLD.cameras.main.shake(500, .004); return hold({ k: 't', t: 1 }); },
    go: ([, l]) => { let o; el.box.classList.add('mute'); l.forEach(([k, x, y]) => { const a = C.act[k]; if (a) { a.to = WORLD.M.room ? XY(x, y) : place(WORLD, [x, y]); o = a; } }); return hold({ k: 'mv', o }); },
    lift: ([, n]) => { const q = WORLD.deco[n]; if (!q) return; el.box.classList.add('mute'); WORLD.tweens.add({ targets: q, y: q.y - 62, duration: 1500, ease: 'Sine.easeInOut', onComplete: () => SFX.ting() }); return hold({ k: 't', t: 1.9 }); },
    bye: ([, l]) => { el.box.classList.add('mute'); l.forEach(k => { if (C.act[k]) C.act[k].al = 0; }); return hold({ k: 't', t: 1 }); },
    card: async ([, a, b, t]) => { const d = document.createElement('div'); d.className = 'endcard'; d.innerHTML = `<small>${a}</small><b>${b}</b><p>${t}</p><i>點一下繼續</i>`; d.onclick = () => api.next(); $('#app').append(d); el.box.classList.add('mute'); await hold({ k: 'card' }); d.remove(); },
    /* 換場：畫面暗下來，換成晚上，只留下名單裡的人 */
    cut: async ([, l]) => { const W = WORLD, c = W.cameras.main; el.box.classList.add('mute'); c.fadeOut(420, 20, 18, 30); await hold({ k: 't', t: .5 }); if (!C || C.off) return c.fadeIn(200, 20, 18, 30); for (const k in C.act) { const o = C.act[k], a = l[k]; o.to = null; o.al = o.a = a ? 1 : 0; if (o.em) { o.em.destroy(); o.em = null; } if (a) { Object.assign(o, place(W, a)); o.f = 0; o.fl = false; } } C.min = 1320; el.l.hidden = el.r.hidden = true; cam(W, 1); c.fadeIn(420, 20, 18, 30); return hold({ k: 't', t: .6 }); },
    /* 鏡頭帶到某個地方；不給位置就回到人身上 */
    eye: ([, p]) => { C.eye = p || null; if (p) el.l.hidden = el.r.hidden = true; el.box.classList.add('mute'); return hold({ k: 't', t: p ? 1.6 : 1 }); },
    turn: ([, l, n]) => { l.forEach(k => { const o = C.act[k]; if (!o) return; o.bk = n ? 0 : null; if (!n && k !== 'me') look(o, C.act.me); else if (n) look(o, null); }); el.box.classList.add('mute'); return hold({ k: 't', t: .5 }); },
    read: async ([, t]) => { const c0 = C, x = LETTERS.find(l => l[0] === t), d = document.createElement('div'); d.className = 'endcard'; d.innerHTML = `<div class="letter"><h3>${x[0]}</h3><p>${x[1]}</p><i>${x[3] || '葛'}</i></div><i>點一下繼續</i>`; d.onclick = () => api.next(); SFX.page(); $('#app').append(d); el.box.classList.add('mute'); await hold({ k: 'card' }); d.remove(); if (C === c0) el.l.hidden = el.r.hidden = true; },
    /* 船在原地轉一圈：轉鏡頭 */
    spin: () => { const c = WORLD.cameras.main; el.box.classList.add('mute'); SFX.roll(); WORLD.tweens.addCounter({ from: 0, to: 6.283, duration: 1900, ease: 'Sine.easeInOut', onUpdate: q => c.setRotation(q.getValue()), onComplete: () => c.setRotation(0) }); return hold({ k: 't', t: 2.1 }); },
    roll: ([, n, d, e = 0]) => { const q = WORLD.deco[n]; if (q) WORLD.tweens.add({ targets: q, x: q.x + d * T, y: q.y + e * T, duration: Math.hypot(d, e) * T / SPD * 1000, ease: 'Linear', onUpdate: () => { if (e) q.setDepth(q.y); } }); },
    flash: ([, n]) => { const q = WORLD.deco[n]; if (!q) return; el.box.classList.add('mute'); WORLD.tweens.add({ targets: q, alpha: 1, duration: 420, yoyo: true, hold: 160, repeat: 1, repeatDelay: 260 }); return hold({ k: 't', t: 2.3 }); },
    dim: () => { const W = WORLD, c = W.cameras.main; W.add.rectangle(W.M.w * T / 2, W.M.h * T / 2, W.M.w * T + 2000, W.M.h * T + 2000, 0x0c1230, .3).setDepth(94000); SFX.step(); return hold({ k: 't', t: .6 }); },
    deco: ([, n, a]) => { const q = WORLD.deco[n], W = WORLD; if (!q) return; el.box.classList.add('mute'); if (a === 'show' || a === 'hide') W.tweens.add({ targets: q, alpha: a === 'show' ? 1 : 0, duration: 700 }); else if (a === 'stand') { W.tweens.add({ targets: q, angle: 0, duration: 1300, ease: 'Bounce.easeOut' }); SFX.chop(); } else { q.setTexture(W.tex(a)); SFX.ok(); } return hold({ k: 't', t: a === 'stand' ? 1.5 : .8 }); },
    ripple: ([, n]) => { const q = WORLD.deco[n]; if (!q) return; el.box.classList.add('mute'); SFX.drip(); WORLD.tweens.add({ targets: q, x: q.x + 9, scaleX: q.scaleX * 1.08, duration: 150, yoyo: true, repeat: 5, ease: 'Sine.easeInOut' }); return hold({ k: 't', t: 1.6 }); },
  });
  async function pick(q) {
    el.box.classList.remove('mute'); portrait('me'); el.ln.innerHTML = '<span class="ask">要怎麼說？</span>'; el.box.classList.remove('end'); el.ch.innerHTML = q.map((o, i) => `<button data-a="cpick:${i}">${o[0]}</button>`).join('');
    const i = await hold2(); if (!C || C.off) return; const [t, g, s, no] = q[i]; C.said = 1; if (no) C.no = 1; el.ch.innerHTML = ''; const own = C.sc.v || val(C.sc.who); for (const [v, n] of typeof g === 'number' ? own ? [[own, g]] : [] : Object.entries(g)) C.gain[v] = (C.gain[v] || 0) + n; SFX.ok(); const c = C; await line('me: ' + t); for (const b of s) { if (c.off) return; await beat(b); } if (no) c.off = true;
  }
  const hold2 = () => new Promise(r => { C.wait = { k: 'pick', r: i => r(i) }; });
  async function beat(b) { b = val(b); if (!b || C.off) return; if (typeof b === 'string') return line(b); if (Array.isArray(b)) return OPS[b[0]](b); if (b.q) return pick(b.q); }
  async function run(c) { for (const b of c.sc.s) { if (c.jump && !(b && b.q)) continue; c.jump = 0; await beat(b); if (c.off) break; } finish(c); }
  function finish(c) {
    if (C !== c) return; const W = WORLD, sc = c.sc, ok = !c.no || c.re, first = !c.re && !S.sc[sc.id] && ok; if (!ok) (S.vd = S.vd || {})[sc.v] = S.day; if (c.re && !S.sc[sc.id]) { S.sc[sc.id] = S.day; save(); } clearInterval(typing); typing = null; C = null; el = null;
    if (first) { S.sc[sc.id] = S.day; if (sc.dt) DATING.done(sc); else if (sc.fs) FAIR.done(sc); else if (!sc.v && !sc.er) S.sd = S.day; else if (sc.v) (S.vd = S.vd || {})[sc.v] = S.day; if (sc.done) sc.done(); if (sc.conf) addLove(sc.v); if (sc.prop) { take('it_ring'); addLove(sc.v); S.wed = sc.v; S.wedAt = S.day + 1; } if (sc.rep) S.rep = (S.rep || 0) + sc.rep; }
    W.after = !first ? null : () => { for (const k in sc.gift) give(k, sc.gift[k]); if (sc.v) c.gain[sc.v] = (c.gain[sc.v] || 0) + 20; const l = Object.keys(c.gain); l.forEach(v => S.met[v] && love(v, c.gain[v], 1)); exp('social', 3); UI.quest(); if (sc.letter != null) api.letter(sc.letter); if (sc.dt) UI.toast(`和${VIL[sc.dv].name}的約會很開心${sc.id === 'dt_again' ? '' : `。「${sc.t}」收進手冊了`}`, 1); else if (sc.fs) UI.toast(`和${VIL[sc.fv].name}一起過了${FEST.find(f => f.id === sc.fid).name}，收進手冊了`, 1); else if (sc.er && !sc.fin) UI.toast(`接下拜託「${sc.er.t}」，進度看手冊的故事頁`, 1); else UI.toast(`故事「${sc.t}」收進手冊了${sc.gift ? '，收到' + giftText(sc.gift) : ''}${sc.rep ? `，餐廳評價 +${sc.rep}` : ''}${sc.note ? '。' + sc.note : ''}${sc.conf ? `。你和${VIL[sc.v].name}成為戀人了` : ''}${sc.prop ? '。明天早上到風鈴鎮的廣場舉行婚禮' : ''}`, 1); SFX.love(); UI.hud(); UI.hot(); save(); if (sc.then) setTimeout(() => { if (!C && !UI.busy() && !WORLD.leaving) enter(WORLD.mapId); }, 700); };
    W.backAt = c.back; W.go(c.back.map); UI.close(); $('#app').classList.remove('cine');
  }

  /* ---------- 手冊的故事頁 ---------- */
  const li = (pic, t, s, r) => `<div class="li"><div class="pic">${ico(pic)}</div><div class="tx"><b>${t}</b>${s}</div>${r || ''}</div>`, sm = t => `<small>${t}</small>`, again = sc => `<button class="b" data-a="re:${sc.id}">重看</button>`;
  const tale = (l, miss) => l.length || miss.length ? `<div class="tale">${l.map(x => `<button data-a="re:${x.id}">${x.t}</button>`).join('')}${miss.map(x => `<button class="miss" data-a="re:${x.id}">補看　${x.t}</button>`).join('')}</div>` : '', gone = l => { const a = new Set(ahead(l)); return l.filter(s => !S.sc[s.id] && !a.has(s)); };
  function errand() { const e = erNow(); return !e ? '' : `<div class="info">${ico('face_' + e.v)}<p><b>${e.t}</b><br>${!erOn(e) ? `${e.to}有事想拜託你` : erReady(e) ? `都準備好了，回去找${e.to}` : erText(e)}</p></div>`; }
  function tab() {
    const nx = nextMain(), seen = l => l.filter(s => S.sc[s.id]), i = nx ? MAIN.indexOf(nx) : MAIN.length, miss = MAIN.slice(0, i).filter(m => !S.sc[m.id]);
    return `<h3>風鈴的故事<small>${seen(MAIN).length} / ${MAIN.length}</small></h3>${parts()}${nx ? `<div class="info"><p><b>接下來</b><br>${val(nx.hint)}</p></div>` : `<p class="mut">${S.sc.p22c ? '第三部「潮聲裡的鈴」看完了。風鈴鎮、潮音港和燈塔島，都還會繼續過日子。' : '風鈴鎮的主線故事都看完了。'}${xiHere() && !S.met.xilo ? '聽說霜白山道的山頂驛站，晚上亮著燈，好像有人住進去了。' : ''}</p>`}<div class="list">${MAIN.slice(0, i).filter(m => S.sc[m.id]).reverse().map(m => `<div class="li"><div class="tx"><b>${m.t}</b>${sm(dateText(S.sc[m.id]))}</div>${again(m)}</div>`).join('')}</div>${tale([], miss)}`
      + (S.sc.p7b ? `<h3>章間的拜託<small>${ERRAND.filter(e => S.sc[e.id + 'b']).length} / ${ERRAND.length}</small></h3>${errand()}${tale(ERRAND.map(e => e.end).filter(s => S.sc[s.id]), [])}<h3>收到的信<small>${lettersGot().length} 封</small></h3><div class="tale">${lettersGot().map(i => `<button data-a="letter:${i}">${LETTERS[i][0]}</button>`).join('')}</div>` : '')
      + `<h3>居民的故事</h3><div class="list">${Object.keys(TALE).filter(v => S.met[v]).map(v => { const l = talesOf(v), s = ahead(l)[0], w = s && lack(v, s); return li('face_' + v, VIL[v].name + `<em class="jb">${seen(l).length} / ${l.length}</em>`, sm(S.spouse === v ? '現在每天都在寫新的故事' : S.wed === v ? '明天早上，在風鈴鎮的廣場舉行婚禮' : !s ? '故事都看完了' : w ? w : nextOf(v) ? '好像有話想說，去找本人聊聊' : '明天再去找本人聊聊') + tale(seen(l), gone(l))); }).join('') || '<p class="mut">還沒有認識的人。</p>'}</div>`
      + (DATING.LIST.some(s => S.sc[s.id]) ? `<h3>約會回憶<small>${seen(DATING.LIST).length} 段</small></h3><div class="list">${Object.keys(DATE_S).filter(v => DATING.memo(v).length).map(v => li('face_' + v, VIL[v].name, tale(DATING.memo(v), []))).join('')}</div>` : '')
      + (FAIR.LIST.some(s => S.sc[s.id]) ? `<h3>節日回憶<small>${seen(FAIR.LIST).length} 段</small></h3><div class="list">${FEST.filter(f => FAIR.LIST.some(s => s.fid === f.id && S.sc[s.id])).map(f => { const l = FAIR.LIST.filter(s => s.fid === f.id && S.sc[s.id]); return `<div class="li"><div class="tx"><b>${f.name}</b><div class="tale">${l.map(x => `<button data-a="re:${x.id}">和${VIL[x.fv].name}</button>`).join('')}</div></div></div>`; }).join('')}</div>` : '')
      + `<h3>小插曲<small>${seen(SIDE).length} / ${SIDE.filter(s => s.kid ? S.sc[s.id] || S.spouse && (S.kid || s.id === 'kd1') : !s.only || S.spouse === s.only || S.sc[s.id]).length}</small></h3>${tale(seen(SIDE), []) || '<p class="mut">多到鎮上、農場和餐廳走走，會遇到居民之間的小故事。</p>'}${SIDE.filter(s => s.tip && !S.sc[s.id]).slice(0, 2).map(s => `<p class="mut">餐廳的故事：${s.tip}</p>`).join('')}`;
  }
  /* 第一部的目標：修好風鈴，零件找到幾樣 */
  const PARTS = [['月亮碎片', 'm2'], ['繩子', 'm2'], ['第二塊碎片', 'm3b'], ['水晶鈴舌', 'm4'], ['缺角的月亮', 'm6']], parts = () => { if (!S.sc.m1 || S.sc.m7) return ''; const got = k => pastMain(k), n = PARTS.filter(p => got(p[1])).length; return `<div class="info"><p><b>目標：修好鎮上的月亮風鈴（${n}/${PARTS.length}）</b><br>${PARTS.map(p => (got(p[1]) ? '✓ ' : '○ ') + p[0]).join('　')}<br>${n < PARTS.length ? '十年前的暴風雨打碎了它。找回碎片，讓風鈴再響一次。' : '全部找齊了。修好以後，和大家一起掛回月見丘。'}</p></div>`; };
  /* 主線現在能不能演（上方的目標列用） */
  const api = {
    bellDay: () => { const m = nextMain(); return !!m && m.id === 'm7' && ready(m); },
    /* 點月見丘的風鈴木架：終章從這裡開始 */
    bell() {
      const m = nextMain(); if (S.sc.m7) { SFX.windbell(); sway(); return HILL.bell(); } if (!m || m.id !== 'm7') return UI.toast('空空的木架，柱子上坐著一隻木頭小狼。十年前，月亮風鈴就掛在這裡。');
      if (S.day <= (S.sc.m6c || 0)) return UI.toast('杜恩還在補月亮。明天傍晚，再上來月見丘吧。'); if (!ready(m)) return UI.toast('傍晚 17:00 以後，大家會來這裡掛風鈴。');
      UI.say('米亞', 'por_mia', '老闆，杜恩把月亮風鈴修好了！大家都在等你，要一起把它掛回去嗎？', [{ t: '開始吧', main: 1, fn: () => { UI.close(); play(m); } }, { t: '再等一下', fn: () => UI.close() }]);
    },
    letter(i) { setTimeout(() => { if (!UI.busy()) UI.letter(i); }, 500); }, goal() { const e = erNow(), m = nextMain(); if (e && erOn(e)) return `<b>拜託</b>${erReady(e) ? `回去找${e.to}` : erText(e)}`; if (e) return `<b>拜託</b>去找${e.to}`; return m && m.go && ready(m) ? `<b>故事</b>${m.go}` : xiHere() && !S.met.xilo ? '<b>聽說</b>雪山頂的驛站亮了燈，上去看看' : ''; },
    auto: true, play, stage, enter, tick, up, lack, tale1, talesOf, nextOf, nextMain, tab, on: () => !!C, list: SCENES,
    next() { if (!C || !C.wait) return; if (typing) return el.fin(); if (C.wait.k === 'line' || C.wait.k === 'card') { SFX.step(); done(); } }, choose(i) { if (C && C.wait && C.wait.k === 'pick') { const q = C.wait; C.wait = null; q.r(+i); } },
    /* 告白和求婚一定要自己選，跳過只會跳到選項 */
    skip() { if (!C) return; const q = C.wait, key = (C.sc.conf || C.sc.prop) && !C.re && !C.said; if (key) { if (!q || q.k === 'pick') return UI.toast('這一句要自己選'); C.jump = 1; C.wait = null; return q.r(0); } C.off = true; C.wait = null; if (q) q.r(0); }, replay(id) { const sc = SCENES.find(s => s.id === id); if (!sc) return; if (WORLD.M.dungeon) return UI.toast('先離開這裡，再重看故事'); UI.close(); play(sc, 1); },
  };
  return api;
})();
