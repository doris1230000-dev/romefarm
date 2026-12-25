"""把弓箭手、法師、服事走路圖上原本的武器擦掉，補好底下的衣服，存成 assets/pack/c_*0.png；js/hero.js 再把目前的武器畫到手上。
用法：python3 tools/build_hold.py　　每格的位置在 tools/hold.json：[握把尾 x, y, 武器頭 x, y, 手 x, y, 畫在身體前面, （弓）往哪一邊彎]"""
import json
import numpy as np, cv2
from PIL import Image
J = json.load(open('tools/hold.json')); W, H = 199, 188; Y, X = np.mgrid[:H, :W].astype(np.float32); K = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
def line(m, ps, w): return cv2.polylines(m, [np.int32([[round(x * 8), round(y * 8)] for x, y in ps])], False, 1, w, cv2.LINE_8, 3)
near = lambda x, y, r: np.hypot(X - x, Y - y) <= r
def mask(k, f, v, c):
    tx, ty, hx, hy, gx, gy, front = v[:7]; m = np.zeros((H, W), np.uint8)
    if k == 'bow':
        M = np.float32([gx, gy]); A, B = np.float32([hx, hy]), np.float32([tx, ty]); C = 2 * M - (A + B) / 2; cv = lambda t: (1 - t) ** 2 * A + 2 * t * (1 - t) * C + t * t * B
        end = 1 if front or f in (7, 13, 14) else .5; line(m, [cv(t) for t in np.linspace(0, end, 24)], 9 if front else 12); line(m, [A, A * .94 + B * .06], 7)
        if f not in (13, 14): line(m, [A, B] if front else [A, A * .5 + B * .5], 4)
        if f == 15: m[(X < 84) & (Y > 138) & (Y < 156)] = 1
        if f in (13, 14): m[np.abs(Y - 102.5) < 5.5] = 0; m[X < 131] = 0
        if f == 12: m[near(gx, gy, 14)] = 0
        if f != 15: m[near(gx, gy, 8)] = 0
        if f == 15: m[near(129, 125, 9)] = 1
    else:
        s = 16 if k == 'staff' else 13; line(m, [(hx, hy), (tx, ty)] if front else [(hx, hy), (gx, gy)], 9)
        if k == 'mace' and f == 12: m[:] = 0; line(m, [(hx, hy), (tx, ty)], 9); s = 15
        m[near(hx, hy, s)] = 1; m[near(tx, ty, 5)] = 1 if front else m[near(tx, ty, 5)]
        if k == 'staff' and 3 < f < 8:       # 背面：杖的下半段有一部分被斗篷擋住，只擦露出來的
            r, g, b = [c[..., i].astype(int) for i in range(3)]; q = np.zeros_like(m); line(q, [(gx, gy), (tx, ty)], 11); q[near(tx, ty, 6)] = 1; w = (q > 0) & (r > b + 12) & (r < 180) & (r > 60); w = cv2.dilate(w.astype(np.uint8), K(3)); m |= w & q
        r, g, b, a = [c[..., i].astype(int) for i in range(4)]; hair = (r > 175) & (g > 110) & (b < 150) & (r - b > 60) & (Y < 110)
        if k == 'staff' and (f < 8 or f == 13): m[cv2.dilate(cv2.morphologyEx(hair.astype(np.uint8), cv2.MORPH_OPEN, K(3)), K(5)) > 0] = 0
        m[near(gx, gy, 6.5)] = 0
    return m
def clean(k):
    src = np.asarray(Image.open(f'assets/pack/c_{k}.png').convert('RGBA')); out = np.zeros((H * 8, W * 4, 4), np.uint8); out[:H * 4] = src
    for f, v in J[k].items():
        f = int(f); y, x = f // 4 * H, f % 4 * W; c = src[y:y + H, x:x + W].copy(); m = mask(k, f, v, c); hand = c.copy(); hand[~near(v[4], v[5], 6.5)] = 0
        glow = k == 'mace' and f == 12; body = ((c[..., 3] > 120) & (m == 0)).astype(np.uint8); n, l, s, _ = cv2.connectedComponentsWithStats(body); body = np.isin(l, [i for i in range(1, n) if s[i][4] > 90]).astype(np.uint8)
        fill = (cv2.morphologyEx(cv2.copyMakeBorder(body, 20, 20, 20, 20, cv2.BORDER_CONSTANT), cv2.MORPH_CLOSE, K(23 if k == 'bow' else 13))[20:-20, 20:-20] > 0) & (m > 0); hole = ((m > 0) | (c[..., 3] < 120)).astype(np.uint8); rgb = cv2.inpaint(c[..., :3].copy(), hole, 3, cv2.INPAINT_TELEA)
        c[m > 0] = 0; c[fill, :3] = rgb[fill]; c[fill, 3] = 255
        al = (c[..., 3] > 30).astype(np.uint8); n, l, s, _ = cv2.connectedComponentsWithStats(al, connectivity=8)       # 擦剩的小碎片
        for i in range(1, n):
            if s[i][4] < 26 and (m[l == i].any() or cv2.dilate(m, K(9))[l == i].any()): c[l == i] = 0
        out[y:y + H, x:x + W] = c
        if v[6]: out[H * 4 + y:H * 4 + y + H, x:x + W] = hand
    Image.fromarray(out).quantize(255, method=Image.Quantize.FASTOCTREE).save(f'assets/pack/c_{k}0.png', optimize=True); return out
if __name__ == '__main__':
    import sys; p = Image.new('RGB', (W * 8, H * 6), (90, 170, 90))
    for r, k in enumerate(('bow', 'staff', 'mace')):
        o = Image.fromarray(clean(k))
        for f in range(16): q = o.crop((f % 4 * W, f // 4 * H, f % 4 * W + W, f // 4 * H + H)); p.paste(q, (f % 8 * W, (r * 2 + f // 8) * H), q)
    if len(sys.argv) > 1: p.save(sys.argv[1])
