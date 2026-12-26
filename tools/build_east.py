"""東街的建築：噴水池、書店、溫泉館、夜市四個攤位、施工中（去白底），和露天溫泉地圖。
用法 python3 -I tools/build_east.py 噴水池 書店 溫泉館 露天溫泉 夜市 施工中"""
import sys, json
import numpy as np, cv2
from PIL import Image, ImageFilter
A = sys.argv[1:7]
def cut(a, lo=212, hole=90, share=.3):
    """白底去掉；燈籠外圍的光暈變成半透明"""
    mn = a.min(2).astype(np.float32); near = (mn > lo).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(near, connectivity=4); edge = set(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    pure = np.bincount(lab[mn > 250].ravel(), minlength=n); bg = np.isin(lab, [j for j in range(1, n) if j in edge or (st[j][4] > hole and pure[j] > st[j][4] * share)])
    al = np.where(bg, np.clip((250 - mn) / 62, 0, 1), 1).astype(np.float32); soft = cv2.GaussianBlur((~bg).astype(np.float32), (0, 0), .7); al = np.where(bg, np.maximum(al * .9, np.clip((soft - .5) * 2, 0, 1)), np.clip(soft * 1.5 - .25, 0, 1))
    al[al < .05] = 0; f = a.astype(np.float32); k = np.maximum(al, .25)[..., None]; rgb = np.where(bg[..., None], np.clip((f - 252 * (1 - k)) / k, 0, 255), f); return Image.fromarray(np.dstack([rgb.astype(np.uint8), (al * 255).astype(np.uint8)]))
def save(im, name, w, clean=300):
    al = np.asarray(im.getchannel('A')).copy(); n, lab, st, _ = cv2.connectedComponentsWithStats((al > 30).astype(np.uint8), connectivity=8); keep = np.isin(lab, [j for j in range(1, n) if st[j][4] > clean]); al[~keep] = 0; im.putalpha(Image.fromarray(al)); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
    im = im.convert('RGBa').resize((w, round(im.height * w / im.width)), Image.LANCZOS).convert('RGBA').filter(ImageFilter.UnsharpMask(1.1, 40, 2)); im = im.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG); im.save(f'assets/art/{name}.png', optimize=True); print(name, im.size)
load = lambda p: np.asarray(Image.open(p).convert('RGB'))
save(cut(load(A[0])), 'o_fount', 400, 12); save(cut(load(A[1])), 'b_book', 460); save(cut(load(A[2])), 'b_spa', 520); save(cut(load(A[5])), 'b_work', 500)
m = load(A[4])
for i, (x, y) in enumerate([(0, 0), (512, 0), (0, 512), (512, 512)]): save(cut(m[y:y + 512, x:x + 512]), f'b_yata{i}', 330)
W, H = 26, 39
im = Image.open(A[3]).convert('RGB').resize((W * 52, H * 52), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.4, 50, 2)); im.save('assets/maps/spa.webp', quality=86, method=6)
def ok(x, y):
    if 10 < x < 16 and y > 22.6: return True                                         # 木棧道
    if 10.9 < x < 15.4 and 16.6 < y < 23: return True                                 # 石階
    if 6.4 < x < 20.2 and 17.2 < y < 18.9: return True                               # 池邊的泥土地
    if 5.6 < x < 18.4 and 26.2 < y < 28.7: return True                               # 左右的木板
    return 16 < x < 21.4 and 25.2 < y < 26.4                                          # 冰櫃前面
b = [''.join('.' if ok(x / 2 + .25, y / 2 + .25) else '#' for x in range(W * 2)) for y in range(H * 2)]
g = [''.join('#' if sum(b[2 * y + j][2 * x + i] == '#' for j in (0, 1) for i in (0, 1)) > 2 else 's' for x in range(W)) for y in range(H)]
s = open('js/painted.js', encoding='utf8').read(); i = s.index('{'); P = json.loads(s[i:s.rindex('}') + 1]); P['spa'] = dict(w=W, h=H, blk=b, g=g); open('js/painted.js', 'w', encoding='utf8').write(s[:i] + json.dumps(P, indent=1, ensure_ascii=False) + s[s.rindex('}') + 1:])
