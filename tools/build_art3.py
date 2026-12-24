# 第三批素材：餐廳、花店、魔法屋、天氣祭壇、樹樁、礦石、藍莓、杜恩
# 用法：python3 -I tools/build_art3.py <上傳資料夾> .   （共用 build_art2.py 的小工具，單獨跑本檔即可）
import sys, os, re
from PIL import Image
code = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build_art2.py'), encoding='utf8').read()
exec(code.split("b = src('801d138b')")[0]); exec('def soil' + code.split('def soil')[1].split("c = src(")[0])
b = src('09634a30')
for k, x0, x1 in [('b_shop', 0, 362), ('b_flower', 358, 682), ('b_magic', 684, 1024)]: save(trim(b, (x0, 300, x1, 700), 60), k)
o = src('8df3f168')
for k, x0, x1 in [('o_altar', 30, 340), ('o_stump', 342, 680), ('o_rock', 684, 1000)]: save(fit(trim(o, (x0, 310, x1, 662), 60), 240), k)
c = src('b2720403')
for st, x0, x1, y0 in [('sprout', 30, 340, 505), ('grow', 362, 662, 380), ('ripe', 675, 990, 340)]:
    im = fit(trim(c, (x0, y0, x1, 684)), 170); save(soil(im, 1.35), f'crop_berry_{st}', 128); save(soil(im, .72), f'crop_berry_{st}_wet', 128)
p = os.path.join(R, 'assets/pack/n_dune.png'); W, H = re.search(r'"n_dune":\[(\d+),(\d+)', open(os.path.join(R, 'js/pack.js')).read()).groups(); W, H = int(W), int(H)
ln = Image.open(os.path.join(R, 'assets/pack/n_leon.png')).convert('RGBA').crop((0, 0, W, H)).getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox(); print('leon', ln, W, H)
s = src('9a9fa258'); z = (ln[3] - ln[1]) / 232; o = Image.new('RGBA', (W * 4, H * 4)); foot = round(H * .955)
for r in range(4):
    base = max(s.crop((q * 256, r * 256, q * 256 + 256, r * 256 + 256)).getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()[3] for q in range(4))
    for q in range(4):
        i = s.crop((q * 256 + 28, r * 256, q * 256 + 228, r * 256 + base)); i = i.resize((round(i.width * z), round(i.height * z)), Image.LANCZOS)
        cell = Image.new('RGBA', (W, H)); cell.paste(i, ((W - i.width) // 2, foot - i.height)); o.paste(cell, (q * W, r * H))
o.quantize(224, method=Image.Quantize.FASTOCTREE).save(p, optimize=True)
