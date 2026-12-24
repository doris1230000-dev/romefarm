# 第五批素材：主角立繪、里昂立繪、小麥、番茄
# 用法：python3 -I tools/build_art5.py <上傳資料夾> .
import sys, os
from PIL import Image
code = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build_art2.py'), encoding='utf8').read()
exec(code.split("b = src('801d138b')")[0])
def tall(im, h): return im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
h = src('c898939f'); l = src('a8fa5ebd'); print(h.mode, h.getchannel('A').histogram()[0] / h.width / h.height)
save(tall(trim(h, (0, 0) + h.size), 760), 'por_hero', 256); save(tall(trim(l, (0, 0) + l.size), 560), 'por_leon', 256)
save(l.crop((225, 55, 625, 455)).resize((128, 128), Image.LANCZOS), 'face_leon')
i = src('25e2c2e9'); save(icon(trim(i, (130, 330, 480, 690), 90)), 'it_wheat'); save(icon(trim(i, (550, 390, 890, 670), 90)), 'it_tomato')
