"""把兩張「5 合 1」白底料理圖切成 10 張去背 PNG。
用法：python3 tools/build_dishes.py <上傳資料夾> <farm 資料夾>
做法：裁掉文字 → 從四邊倒水找出白底 → 白底與蒸氣改成半透明 → 依空白欄位切成五份 → 依固定順序命名"""
import sys, os, glob
import numpy as np, cv2
from PIL import Image
U, R = sys.argv[1:3]
SETS = {'96515875': ['bakedpotato', 'soup', 'toast', 'garden', 'salad'], '5b2e01e8': ['tea', 'pie', 'jelly', 'pasta', 'medley']}
for f, names in SETS.items():
    a = np.asarray(Image.open(glob.glob(os.path.join(U, f + '*'))[0]).convert('RGB'))[190:484].astype(np.uint8); H, W = a.shape[:2]
    lum = a.min(2).astype(int); sat = a.max(2).astype(int) - lum; pale = ((lum > 196) & (sat < 34)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(pale, connectivity=4); edge = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]); out = np.isin(lab, list(edge - {0})) & (pale > 0)
    body = cv2.morphologyEx((~out).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3))) > 0
    soft = cv2.GaussianBlur(lum.astype(np.float32), (0, 0), .8); al = np.where(body, 255, np.clip((246 - soft) * 7, 0, 190)).astype(np.float32)
    rim = body & (cv2.erode(body.astype(np.uint8), np.ones((3, 3))) == 0); al = np.where(rim, np.clip((250 - lum) * 2.2, 0, 255), al); c = a.astype(np.float32); k = np.maximum(al / 255, .25)[..., None]; un = np.clip((c - 255 * (1 - k)) / k, 0, 255); c = np.where(rim[..., None], un, c)
    im = np.dstack([c, al]).astype(np.uint8); nn, lb, s2, _ = cv2.connectedComponentsWithStats((im[..., 3] > 24).astype(np.uint8), connectivity=8)
    for i in range(1, nn):
        if s2[i][4] < 22: im[lb == i, 3] = 0
    big = [i for i in range(1, nn) if s2[i][4] > 6000]; xs = sorted((s2[i][0], s2[i][0] + s2[i][2]) for i in big); assert len(xs) == 5, xs
    cuts = [0] + [(xs[i][1] + xs[i + 1][0]) // 2 for i in range(4)] + [W]
    for i, k in enumerate(names):
        p = Image.fromarray(im[:, cuts[i]:cuts[i + 1]]); m = Image.fromarray((np.asarray(p)[..., 3] > 40).astype(np.uint8) * 255); p = p.crop(m.getbbox()); z = 156 / max(p.size); p = p.resize((round(p.width * z), round(p.height * z)), Image.LANCZOS); q = Image.new('RGBA', (160, 160)); q.alpha_composite(p, ((160 - p.width) // 2, (160 - p.height) // 2 if p.height < 120 else 158 - p.height)); q.save(os.path.join(R, 'assets/art/dish_%s.png' % k), optimize=True); print(k, p.size)
