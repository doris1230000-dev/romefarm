/* 劇情演出：讀 story.js 的劇本，在地圖上走位、換立繪、逐字顯示。
   每段故事開始前切到 sc.at 那張地圖，結束後回到原本站的位置 */
"use strict";
const STORY = (() => {
  const val = f => typeof f === 'function' ? f() : f, SEE = { '!': '！', '?': '？', '…': '…', '♥': '♥', '♪': '♪' }, GAP = 28, SPD = 190;
  const NAME = { me: () => called('{n}'), snow: '小夜', shade: '黑影', slime: '史萊姆', cow: S => S.sc.barton1 ? '花花' : '蜜露乳牛', sheep: '雲絮綿羊', hen: '晨曦咕咕雞' }, PIT = { leon: 210, dune: 170, barton: 150, dolly: 470, cow: 140, sheep: 330, hen: 620, popo: 190, liv: 430, vera: 330, ceres: 390, me: 360, mia: 410, noa: 250, erin: 440, emma: 460, ruby: 350, snow: 520, shade: 110, slime: 600 };
  const nameOf = k => VIL[k] ? VIL[k].name : STAFF[k] ? STAFF[k].name : val(typeof NAME[k] === 'function' ? NAME[k](S) : NAME[k]), faceOf = k => k === 'me' ? 'por_hero' : VIL[k] ? 'por_' + k : STAFF[k] ? (ART['por_' + k] ? 'por_' : 'face_w_') + k : 'mob_' + k;
  let C = null, el = null, typing = null;

  /* ---------- 哪一段可以演 ---------- */
  const nextMain = () => MAIN.find(m => !S.sc[m.id] && !(m.skip && m.skip()));
  const ready = sc => !sc.if || !!sc.if();
  const nextOf = v => { if (!S || !TALE[v] || !S.met[v] || S.spouse === v || S.wed || (S.vd || {})[v] === S.day) return null; const s = TALE[v].find(x => !S.sc[x.id]); return s && hearts(v) >= s.h && !(s.h === 7 && S.spouse && VIL[v].love) ? s : null; };
  function enter(map) {
    if (!api.auto || S.wed) return; const m = nextMain(), hit = sc => (sc.on === map || sc.on === '*') && ready(sc); if (m && hit(m)) return play(m); const s = SIDE.find(x => x.now && !S.sc[x.id] && hit(x)) || (S.sd !== S.day && SIDE.find(x => !S.sc[x.id] && hit(x))); if (s) play(s);
  }
  function play(sc, re) { const W = WORLD; if (!W || W.leaving || W.sv || W.ed || UI.busy()) return false; W.pend = { sc, re, back: { map: W.mapId, x: W.p.x, y: W.p.y, face: W.p.face, flip: W.p.flip } }; W.go(sc.at); return true; }

  /* ---------- 舞台 ---------- */
  const place = (W, a) => { if (!W.M.room) return { x: a[0] * T, y: a[1] * T }; for (let r = 0; r < 6; r += .5) for (let k = 0; k < 12; k++) { const q = XY(a[0] + Math.cos(k / 12 * 6.283) * r, a[1] + Math.sin(k / 12 * 6.283) * r); if (!W.bad(q.x, q.y) && !Object.values(C.act).some(o => Math.hypot(o.x - q.x, o.y - q.y) < 60)) return q; } return XY(a[0], a[1]); };
  function actor(W, k, a) {
    const q = place(W, a), o = { k, x: q.x, y: q.y, f: 0, fl: false, w: 0, al: a[2] ? 0 : 1, to: null };
    if (k === 'me') { o.spr = W.ps; o.sh = W.psh; } else { const key = (VIL[k] ? 'n_' : STAFF[k] ? 'w_' : 'm_') + k, mob = !VIL[k] && !STAFF[k]; o.mob = mob; o.one = PACK.sheets[key][2] === 1; o.sh = W.add.image(o.x, o.y, 'shade_').setScale(mob ? MOBS[k].r / 26 : .9); o.spr = o.one ? W.add.image(o.x, o.y, key).setScale(.44).setOrigin(.5, .985) : W.add.sprite(o.x, o.y, key, 0).setOrigin(.5, mob ? PACK.sheets[key][4] || .96 : .955).setScale(mob ? MOBS[k].s * (k === 'snow' ? 1.15 : 1) : HV.npc); }
    o.a = o.al; return o;
  }
  const look = (o, t) => { const dx = t.x - o.x, dy = t.y - o.y; if (o === t) return; if (o.mob || Math.abs(dx) > Math.abs(dy) * .6) { o.f = 8; o.fl = dx > 0; } else { o.f = dy > 0 ? 0 : 4; o.fl = false; } };
  const drawA = (W, o) => { const d = W.dep(o.x, o.y); if (o.mob) o.spr.setFlipX(!o.fl); else if (!o.one) o.spr.setFrame(o.f + Math.floor(o.w) % 4).setFlipX(o.fl); o.spr.setPosition(o.x, o.y + (o.k === 'me' ? 6 : 0) - (o.one && o.to ? Math.abs(Math.sin(o.w * 1.6)) * 7 : 0)).setDepth(d).setAlpha(o.a); o.sh.setPosition(o.x, o.y - 1).setDepth(W.shd(o)).setAlpha(o.a); if (o.k === 'me') { W.p.x = o.x; W.p.y = o.y; W.wear(o.f + Math.floor(o.w) % 4, o.fl); } };
  function stage(W) {
    const P = W.pend, sc = P.sc; W.pend = null; C = W.cine = { sc, re: P.re, back: P.back, act: {}, gain: {}, min: sc.min || 720, wx: sc.wx || 'sun', wait: null, off: false, who: {} };
    W.npcs.concat(W.mate || []).forEach(o => [o.spr, o.sh, o.mk].forEach(q => q.setVisible(false))); W.mobs.concat(W.pets).forEach(o => { o.spr.setVisible(false); o.sh.setVisible(false); }); if (W.wolf) W.wolf.forEach(q => q.setVisible(false)); UI.boss(0);
    const cast = val(sc.cast); C.act.me = actor(W, 'me', sc.hero); for (const k in cast) C.act[k] = actor(W, k, cast[k]); for (const k in C.act) if (k !== 'me') look(C.act[k], C.act.me); const f = Object.values(C.act).find(o => o.k !== 'me' && o.al); if (f) look(C.act.me, f);
    Object.values(C.act).forEach(o => drawA(W, o)); el = UI.cine(sc.t); $('#app').classList.add('cine'); cam(W, 1); run(C);
  }
  function cam(W, now) {
    const c = W.cameras.main, M = W.M, w = c.width / c.zoom, h = c.height / c.zoom, l = Object.values(C.act).filter(o => o.al), x = l.reduce((s, o) => s + o.x, 0) / l.length, y = l.reduce((s, o) => s + o.y, 0) / l.length, tx = w >= M.w * T ? M.w * T / 2 : clamp(x, w / 2, M.w * T - w / 2), ty = y - 50 + h * .2; if (now) { C.cx = tx; C.cy = ty; } C.cx += (tx - C.cx) * .06; C.cy += (ty - C.cy) * .06; c.centerOn(C.cx, C.cy);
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
  async function line(t) {
    const m = /^(\w+|\*)([!?…♥♪]?):\s*([\s\S]*)$/.exec(t); if (!m) return; const [, k, e, x] = m, o = C.act[k]; el.box.classList.remove('mute'); el.ch.innerHTML = ''; portrait(k); if (o) { for (const q in C.act) if (q !== k && !C.act[q].to) look(C.act[q], o); if (k !== 'me') look(o, C.act.me); emote(k, e); }
    if (k !== '*') SFX.talk(PIT[k] || 300); type(called(x)); await hold({ k: 'line' });
  }
  const OPS = {
    mv: ([, k, x, y]) => { const o = C.act[k]; if (!o) return; el.box.classList.add('mute'); o.to = WORLD.M.room ? XY(x, y) : { x: x * T, y: y * T }; return hold({ k: 'mv', o }); },
    show: ([, k]) => { C.act[k].al = 1; el.box.classList.add('mute'); return hold({ k: 't', t: .9 }); }, hide: ([, k]) => { C.act[k].al = 0; el.box.classList.add('mute'); return hold({ k: 't', t: .9 }); },
    shake: () => { WORLD.cameras.main.shake(380, .007); return hold({ k: 't', t: .4 }); }, howl: () => { SFX.howl(); el.box.classList.add('mute'); return hold({ k: 't', t: 1 }); }, chime: () => { SFX.windbell(); el.box.classList.add('mute'); return hold({ k: 't', t: 2 }); },
  };
  async function pick(q) {
    el.box.classList.remove('mute'); portrait('me'); el.ln.innerHTML = '<span class="ask">要怎麼說？</span>'; el.box.classList.remove('end'); el.ch.innerHTML = q.map((o, i) => `<button data-a="cpick:${i}">${o[0]}</button>`).join('');
    const i = await hold2(); if (C.off) return; const [t, g, s] = q[i]; el.ch.innerHTML = ''; const own = C.sc.v || val(C.sc.who); for (const [v, n] of typeof g === 'number' ? own ? [[own, g]] : [] : Object.entries(g)) C.gain[v] = (C.gain[v] || 0) + n; SFX.ok(); await line('me: ' + t); for (const b of s) { if (C.off) return; await beat(b); }
  }
  const hold2 = () => new Promise(r => { C.wait = { k: 'pick', r: i => r(i) }; });
  async function beat(b) { b = val(b); if (!b || C.off) return; if (typeof b === 'string') return line(b); if (Array.isArray(b)) return OPS[b[0]](b); if (b.q) return pick(b.q); }
  async function run(c) { for (const b of c.sc.s) { await beat(b); if (c.off) break; } finish(c); }
  function finish(c) {
    if (C !== c) return; const W = WORLD, sc = c.sc, first = !c.re && !S.sc[sc.id]; clearInterval(typing); typing = null; C = null; el = null;
    if (first) { S.sc[sc.id] = S.day; if (!sc.v) S.sd = S.day; else (S.vd = S.vd || {})[sc.v] = S.day; if (sc.done) sc.done(); }
    W.after = !first ? null : () => { for (const k in sc.gift) give(k, sc.gift[k]); if (sc.v) c.gain[sc.v] = (c.gain[sc.v] || 0) + 20; const l = Object.keys(c.gain); l.forEach(v => S.met[v] && love(v, c.gain[v])); exp('social', 3); UI.toast(`故事「${sc.t}」收進手冊了${sc.gift ? '，收到' + giftText(sc.gift) : ''}`, 1); SFX.love(); UI.hud(); UI.hot(); save(); };
    W.backAt = c.back; W.go(c.back.map); UI.close(); $('#app').classList.remove('cine');
  }

  /* ---------- 手冊的故事頁 ---------- */
  const li = (pic, t, s, r) => `<div class="li"><div class="pic">${ico(pic)}</div><div class="tx"><b>${t}</b>${s}</div>${r || ''}</div>`, sm = t => `<small>${t}</small>`, again = sc => `<button class="b" data-a="re:${sc.id}">重看</button>`;
  function tab() {
    const nx = nextMain();
    return `<h3>風鈴的故事<small>${MAIN.filter(m => S.sc[m.id]).length} / ${MAIN.length}</small></h3>${nx ? `<div class="info"><p><b>接下來</b><br>${nx.hint}</p></div>` : '<p class="mut">風鈴鎮的主線故事都看完了。</p>'}<div class="list">${MAIN.filter(m => S.sc[m.id]).reverse().map(m => `<div class="li"><div class="tx"><b>${m.t}</b>${sm(dateText(S.sc[m.id]))}</div>${again(m)}</div>`).join('')}</div>`
      + `<h3>居民的故事</h3><div class="list">${Object.keys(TALE).filter(v => S.met[v]).map(v => { const l = TALE[v], n = l.filter(s => S.sc[s.id]).length, s = l[n]; return li('face_' + v, VIL[v].name + `<em class="jb">${n} / 4</em>`, sm(!s ? '四段故事都看完了' : S.spouse === v ? '現在每天都在寫新的故事' : hearts(v) >= s.h ? nextOf(v) ? '好像有話想說，去找本人聊聊' : '明天再去找本人聊聊' : `好感到 ${s.h} 顆心，會有新的故事`) + (n ? `<div class="tale">${l.slice(0, n).map(x => `<button data-a="re:${x.id}">${x.t}</button>`).join('')}</div>` : '')); }).join('') || '<p class="mut">還沒有認識的人。</p>'}</div>`
      + `<h3>小插曲<small>${SIDE.filter(s => S.sc[s.id]).length} / ${SIDE.length}</small></h3><div class="tale">${SIDE.filter(s => S.sc[s.id]).map(x => `<button data-a="re:${x.id}">${x.t}</button>`).join('') || '<p class="mut">多到鎮上、農場和餐廳走走，會遇到居民之間的小故事。</p>'}</div>`;
  }
  const api = {
    auto: true, play, stage, enter, up, nextOf, nextMain, tab, on: () => !!C, list: SCENES,
    next() { if (!C || !C.wait) return; if (typing) return el.fin(); if (C.wait.k === 'line') { SFX.step(); done(); } }, choose(i) { if (C && C.wait && C.wait.k === 'pick') { const q = C.wait; C.wait = null; q.r(+i); } },
    skip() { if (!C) return; C.off = true; const q = C.wait; C.wait = null; if (q) q.r(0); }, replay(id) { const sc = SCENES.find(s => s.id === id); if (!sc) return; if (WORLD.M.dungeon) return UI.toast('先離開這裡，再重看故事'); UI.close(); play(sc, 1); },
  };
  return api;
})();
