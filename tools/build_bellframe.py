"""風鈴鎮廣場的風鈴木架：把山頂那座鈴架（o_hook）上的積雪去掉。用法：python3 tools/build_bellframe.py"""
import numpy as np, cv2
from PIL import Image
P = 'assets/art/'; a = np.asarray(Image.open(P + 'o_hook.png').convert('RGBA')).copy(); H, W = a.shape[:2]; q = a[..., :3].astype(np.float32); r, g, b = q[..., 0], q[..., 1], q[..., 2]; v = q.max(-1)
snow = ((b > r - 6) & (v > 92) & (a[..., 3] > 30)).astype(np.uint8); snow = cv2.morphologyEx(snow, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); y, x = np.mgrid[:H, :W]
ground = (snow > 0) & (((x < 90) & (y > 226)) | ((x > 150) & (y > 300))); top = cv2.dilate(((snow > 0) & ~ground).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
top &= ~((y > 92) & (y < 200)) | (snow > 0)
l = (v / 255)[..., None]; n = np.sin(y * .9 + x * .45)[..., None] * 6; wood = np.array([172, 126, 84]) * (.5 + .55 * l) + n
q = np.where(top[..., None], wood, q); a[..., :3] = q.clip(0, 255); a[..., 3][ground] = 0
n, l, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 40).astype(np.uint8), connectivity=8); a[..., 3][~np.isin(l, [j for j in range(1, n) if st[j, 4] > 60])] = 0
Image.fromarray(a).quantize(255, method=Image.Quantize.FASTOCTREE).save(P + 'o_frame.png', optimize=True)
