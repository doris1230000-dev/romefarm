"""雪山和礦坑深處的頭目：綠底 4×3 動作圖 → 遊戲用的動作圖。切圖的方法跟 build_part2.py 一樣。
用法：python3 -I tools/build_boss.py <上傳資料夾> <專案資料夾>"""
import os, re, json
A = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build_part2.py'), encoding='utf8').read(); exec(A[:A.index("person('ee5526fc'")])
mob('dbcef60e', 'm_yeti', .9); mob('c87aaec4', 'm_golem', .9)
f = os.path.join(R, 'js/pack.js'); t = open(f, encoding='utf8').read()
for k in SZ:
    v = json.dumps(SZ[k], separators=(',', ':')); t = re.sub(rf'"{k}":\[[^\]]*\]', f'"{k}":{v}', t) if f'"{k}":' in t else t.replace('"m_ironking":', f'"{k}":{v},"m_ironking":', 1)
open(f, 'w', encoding='utf8').write(t)
# 巨像的火花邊緣帶一點綠，拉回橘色
p = PK + 'm_golem.png'; a = np.asarray(Image.open(p).convert('RGBA')).copy(); c = a[..., :3].astype(np.float32); hot = (c.max(-1) - c.min(-1) > 60) & (c[..., 1] > c[..., 0] * .62) & (c[..., 1] > c[..., 2] + 40) & (c[..., 0] < 250); c[..., 0] = np.where(hot, np.maximum(c[..., 0], c[..., 1]), c[..., 0]); c[..., 1] = np.where(hot, np.minimum(c[..., 1], c[..., 0] * .66), c[..., 1]); a[..., :3] = c.clip(0, 255); save(a, p)
