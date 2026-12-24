"""飾品、獠牙系列武器與小東西：從一張整理好的圖集切成圖示。
用法：python3 -I tools/build_gear2.py <圖集.png> <farm 資料夾>"""
import sys, os
import numpy as np, cv2
from PIL import Image
SRC, R = sys.argv[1:3]; a = np.asarray(Image.open(SRC).convert('RGBA')).astype(np.float32); a[..., 3] = np.clip((a[..., 3] - 14) * 255 / 226, 0, 255); a = a.astype(np.uint8)   # 保留柔光，主體補成不透明
B = dict(gear_cloak=(28, 180, 176, 350), gear_charm=(180, 184, 272, 350), gear_star=(288, 184, 396, 350), gear_claw=(410, 186, 514, 350), gear_aqua=(528, 184, 624, 350), gear_glow=(632, 180, 748, 350), gear_rain=(752, 180, 873, 350), gear_sachet=(876, 186, 980, 350),
         gear_fang=(46, 482, 214, 660), gear_wolf=(232, 480, 408, 660), gear_gel=(424, 480, 606, 660), gear_herb=(618, 480, 786, 660), gear_tusk=(802, 486, 986, 656), it_doll=(54, 810, 172, 944), it_ring=(200, 810, 346, 944), it_snack=(374, 812, 494, 942), it_bless=(526, 812, 648, 942))
for k, (x0, y0, x1, y1) in B.items():
    b = a[y0:y1, x0:x1].copy(); m = Image.fromarray(b); m = m.crop(m.getchannel('A').point(lambda v: 255 if v > 50 else 0).getbbox()); z = 124 / max(m.size); m = m.resize((round(m.width * z), round(m.height * z)), Image.LANCZOS)
    o = Image.new('RGBA', (128, 128)); o.alpha_composite(m, ((128 - m.width) // 2, (128 - m.height) // 2)); o.save(os.path.join(R, 'assets/art', k + '.png'), optimize=True)
