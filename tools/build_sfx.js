/* 把 js/sfx.js 裡即時合成的聲音，預先算成 AAC（m4a）和 MP3 檔。
   iPhone 開「封閉模式」時沒有 Web Audio，也不收 WAV，只能播這些檔案。改過 sfx.js 的聲音就重跑一次：
   node tools/build_sfx.js <專案資料夾> [只做哪幾種…]      （需要 playwright 和 ffmpeg） */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const root = path.resolve(process.argv[2] || '.'), out = path.join(root, 'assets/sfx'), SR = 44100;
/* 有參數的聲音要做哪幾種；帶隨機成分、又常聽到的多做幾個版本 */
const ARG = { foot: ['grass', 'dirt', 'stone'], hit: [0, 1], charge: [1, 2, 3], growl: ['slime', 'wolf', 'boar'], talk: [110, 150, 170, 190, 210, 250, 290, 330, 360, 390, 430, 470, 520, 610] };
const MORE = { foot: 3, talk: 2, drip: 3, bub: 3, mine: 2, clang: 2, crack: 2, water: 2, sow: 2, crumble: 2, thunder: 2 };
const WALK = { walk_grass: 'grass', walk_dirt: 'dirt', walk_stone: 'stone' };   /* 連續的腳步聲，備用播放走路時整段循環 */
const LEVEL = { walk_grass: [1], walk_dirt: [1], walk_stone: [1], rain: [.01, .015, .032, .05], wind: [.05, .13], sizzle: [.022, .044, .066, .088] };
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), src = fs.readFileSync(path.join(root, 'js/sfx.js'), 'utf8');
  const render = (job) => p.evaluate(async ({ src, job, SR }) => {
    const len = job.loop ? 7 : 7.5, off = new OfflineAudioContext(1, SR * len, SR);
    const api = new Function('AC', 'S', src.replace(/window\.AudioContext/g, 'AC').replace(/^"use strict";/m, '') + '\nreturn SFX;')(function () { return off; }, { sound: 1 });
    api.unlock(); if (job.loop) api.loop(job.k, job.v); else api.F[job.k](job.n);
    let d = (await off.startRendering()).getChannelData(0);
    if (job.loop) { d = d.slice(SR * 2, SR * 7); const f = Math.floor(SR * .03); for (let i = 0; i < f; i++) { d[i] *= i / f; d[d.length - 1 - i] *= i / f; } }
    else { let e = d.length; while (e > 1 && Math.abs(d[e - 1]) < .0006) e--; d = d.slice(0, Math.min(d.length, e + 400)); }
    const q = new Int16Array(d.length); let m = 0; for (let i = 0; i < d.length; i++) { m = Math.max(m, Math.abs(d[i])); q[i] = Math.max(-1, Math.min(1, d[i])) * 32767; }
    const u = new Uint8Array(q.buffer); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return { d: btoa(s), m };
  }, { src, job, SR });
  const keys = await p.evaluate(src => Object.keys(new Function(src.replace(/^"use strict";/m, '') + '\nreturn SFX;')().F), src);
  const only = process.argv.slice(3); if (!only.length) fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true }); const list = {}, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sfx')); let quiet = [];
  const skip = k => only.length && !only.some(o => k.startsWith(o)), foot = async n => { const N = 24, gap = Math.round(SR * 2 / 9), o = Buffer.alloc(N * gap * 2); let m = 0; for (let i = 0; i < 8; i++) { const r = await render({ k: 'foot', n }), b = Buffer.from(r.d, 'base64'); m = Math.max(m, r.m); for (let s = i; s < N; s += 8) b.copy(o, s * gap * 2, 0, Math.min(b.length, gap * 2)); } return { d: o.toString('base64'), m }; };
  const save = async (name, job) => { if (skip(name)) return; const r = await (job.walk ? foot(job.walk) : render(job)), f = path.join(tmp, 'a.raw'); if (!(r.m > .02)) quiet.push(name + ' ' + r.m.toFixed(3)); fs.writeFileSync(f, Buffer.from(r.d, 'base64')); const i = ['-v', 'error', '-y', '-f', 's16le', '-ar', SR, '-ac', 1, '-i', f, '-map_metadata', -1, '-fflags', '+bitexact'].map(String); execFileSync('ffmpeg', [...i, '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', path.join(out, name + '.m4a')]); execFileSync('ffmpeg', [...i, '-c:a', 'libmp3lame', '-b:a', '64k', path.join(out, name + '.mp3')]); };
  for (const k of keys) for (const n of ARG[k] || [null]) { const id = k + (n == null ? '' : '_' + n), c = MORE[k] || 1; list[id] = c; for (let i = 0; i < c; i++) await save(id + '-' + i, { k, n }); }
  for (const k in LEVEL) for (const v of LEVEL[k]) await save(`${k}-${v}`, WALK[k] ? { walk: WALK[k] } : { k, v: v * .45, loop: 1 });
  const keep = new Set(['none', ...Object.keys(list).flatMap(k => Array.from({ length: list[k] }, (_, i) => k + '-' + i)), ...Object.keys(LEVEL).flatMap(k => LEVEL[k].map(v => `${k}-${v}`))]); fs.readdirSync(out).forEach(f => { if (!keep.has(f.replace(/\.\w+$/, ''))) fs.unlinkSync(path.join(out, f)); });   // 拿掉不再用的聲音
  const f = path.join(tmp, 'z.raw'); fs.writeFileSync(f, Buffer.alloc(SR / 10 * 2)); for (const e of ['m4a', 'mp3']) execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', SR, '-ac', '1', '-i', f, path.join(out, 'none.' + e)].map(String));
  fs.writeFileSync(path.join(root, 'js/sfx-list.js'), `/* 由 tools/build_sfx.js 產生：assets/sfx 裡每個聲音有幾個版本，以及持續聲音有哪幾種音量 */\n"use strict";\nconst SFX_LIST = ${JSON.stringify(list)}, SFX_LEVEL = ${JSON.stringify(LEVEL)};\n`);
  fs.rmSync(tmp, { recursive: true }); console.log(Object.keys(list).length, '種', fs.readdirSync(out).length, '檔', '太小聲：', quiet.join('、') || '無'); await b.close();
})();
