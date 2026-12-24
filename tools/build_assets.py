"""把「勇者大陸素材」整理成遊戲用的圖集。
用法：python3 build_assets.py <勇者大陸素材資料夾> <棕髮男孩4x4白底圖> <輸出資料夾 farm>
"""
import sys, os, glob, json, colorsys
from collections import deque
from PIL import Image, ImageFilter
SRC, BOY, OUT = sys.argv[1:4]
A = os.path.join(OUT, 'assets', 'pack'); os.makedirs(A, exist_ok=True)
P = lambda *a: os.path.join(SRC, *a)
info = {'sheets': {}}

def save(im, name, colors=200):
    q = im.quantize(colors, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE) if colors else im
    q.save(os.path.join(A, name), optimize=True); print(name, im.size, os.path.getsize(os.path.join(A, name)) // 1024, 'KB')

def atlas(folder, name, width=1024, scale=1.0, colors=0, up=()):
    m, x, y, row, put = {}, 0, 0, 0, []
    for f in sorted(glob.glob(P(*folder, '*.png'))):
        k = os.path.basename(f)[:-4]; im = Image.open(f).convert('RGBA')
        if any(k.startswith(u) for u in up):            # 小圖放大：先放大再銳化，避免糊掉
            a = im.resize((im.width * 3, im.height * 3), Image.LANCZOS); al = a.getchannel('A').filter(ImageFilter.GaussianBlur(2.2)).point(lambda v: max(0, min(255, (v - 118) * 9)))
            a = a.convert('RGB').filter(ImageFilter.UnsharpMask(3, 90, 2)).convert('RGBA'); a.putalpha(al); im = a
        elif scale != 1: im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
        if x + im.width > width: x, y, row = 0, y + row + 2, 0
        m[k] = [x, y, im.width, im.height]; put.append((im, x, y)); x += im.width + 2; row = max(row, im.height)
    W = Image.new('RGBA', (width, y + row)); [W.paste(i, (a, b)) for i, a, b in put]
    save(W, name + '.png', colors); info[name] = m

atlas(('地圖磚塊',), 'tiles', 660)
atlas(('地圖物件',), 'objs', 1024, up=('樹', '灌木', '蕨類', '草叢', '小草'))
atlas(('圖示', '道具'), 'items', 580); atlas(('圖示', '技能'), 'skills', 580); atlas(('圖示', '職業頭像'), 'faces', 580)
atlas(('圖示', '卡片'), 'cards', 464); atlas(('特效',), 'fx', 240)

# ---------- 角色 ----------
SC = .7
def sheet(im, name, cw, ch, cols, rows, sc=SC, colors=200):
    w, h = round(cw * sc), round(ch * sc); W = Image.new('RGBA', (w * cols, h * rows))
    for r in range(rows):
        for c in range(cols):
            b = (c * cw, r * ch, c * cw + cw, r * ch + ch)
            if b[2] <= im.width and b[3] <= im.height: W.paste(im.crop(b).resize((w, h), Image.LANCZOS), (c * w, r * h))
    save(W, name + '.png', colors); info['sheets'][name] = [w, h, cols, rows]

def white_to_alpha(path):
    im = Image.open(path).convert('RGB'); w, h = im.size; px = im.load(); seen = bytearray(w * h); q = deque([(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)])
    while q:
        x, y = q.popleft()
        if x < 0 or y < 0 or x >= w or y >= h or seen[y * w + x] or min(px[x, y]) < 226: continue
        seen[y * w + x] = 1; q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    a = Image.frombytes('L', (w, h), bytes(0 if s else 255 for s in seen)).filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.6))
    im = im.convert('RGBA'); im.putalpha(a); return im

def recolor(im, rules):
    """rules: [(色相起, 迄, 最低飽和, 最低亮度, 新色相, 飽和倍率, 亮度倍率, 最高亮度, 是否頭髮)]，色相 0–360"""
    im = im.copy(); px = im.load(); memo = {}; ch = im.height // 4
    for y in range(im.height):
        top = y % ch < ch * .56                                             # 上半身才套用頭髮規則
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a < 8: continue
            k = (r >> 2, g >> 2, b >> 2, top); v = memo.get(k)
            if v is None:
                h, s, l = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255); H = h * 360; v = 0
                for lo, hi, ms, mv, nh, ks, kv, xv, hair in rules:
                    if (top or not hair) and lo <= H < hi and s >= ms and mv <= l <= xv: v = tuple(round(c * 255) for c in colorsys.hsv_to_rgb(nh / 360, min(1, s * ks), min(1, l * kv))); break
                memo[k] = v
            if v: px[x, y] = (*v, a)
    return im

job = lambda n: Image.open(P('角色', n + '_4x4.png')).convert('RGBA')
for k, n in dict(novice='初心者', sword='劍士', bow='弓箭手', mace='服事', staff='法師').items(): sheet(job(n), 'c_' + k, 284, 268, 4, 4)
boy = white_to_alpha(BOY)
HAIR = lambda nh, ks, kv: (31, 64, .34, .30, nh, ks, kv, 1, True)                      # 金髮
BLUE = lambda nh, ks, kv: (190, 250, .22, .10, nh, ks, kv, 1, False)
sheet(boy, 'n_leon', 256, 256, 4, 4, SC * 284 / 268)
sheet(recolor(job('初心者'), [HAIR(352, .72, 1.02), BLUE(128, .8, 1.0)]), 'n_liv', 284, 268, 4, 4)
sheet(recolor(job('法師'), [HAIR(215, .22, 1.04)]), 'n_vera', 284, 268, 4, 4)
sheet(recolor(job('服事'), [HAIR(20, .95, .62)]), 'n_ceres', 284, 268, 4, 4)
sheet(recolor(boy, [BLUE(4, 1.15, .95), (16, 42, .34, .30, 222, .4, .52, .78, True)]), 'n_dune', 256, 256, 4, 4, SC * 284 / 268)
m = Image.open(P('角色', '商人.png')).convert('RGBA'); m = m.resize((round(m.width * .6), round(m.height * .6)), Image.LANCZOS); save(m, 'n_popo.png'); info['sheets']['n_popo'] = [m.width, m.height, 1, 1]
# ---------- 怪物 ----------
for k, (n, cw, ch, c) in dict(slime=('史萊姆', 196, 150, 5), lava=('熔岩史萊姆', 196, 150, 5), wolf=('灰狼', 250, 172, 4), snow=('雪狼', 250, 172, 4), shade=('暗影狼王', 250, 172, 4), boar=('野豬', 290, 210, 4), iron=('鐵甲野豬', 290, 210, 4), king=('野豬王', 290, 210, 4)).items():
    sheet(Image.open(P('怪物', n + '.png')).convert('RGBA'), 'm_' + k, cw, ch, c, 3, 1 if k in ('king', 'shade') else .72, 160)
open(os.path.join(OUT, 'js', 'pack.js'), 'w', encoding='utf-8').write('/* 由 tools/build_assets.py 產生：圖集座標 */\nwindow.PACK = ' + json.dumps(info, ensure_ascii=False, separators=(',', ':')) + ';\n')
