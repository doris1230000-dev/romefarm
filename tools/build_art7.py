# 農具與種子袋。用法：python3 -I tools/build_art7.py <上傳資料夾> .
import sys, os
from PIL import Image
code = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build_art2.py'), encoding='utf8').read()
exec(code.split("b = src('801d138b')")[0])
s = src('1182bb35')
for k, x0, x1 in [('ui_hoe', 0, 340), ('ui_can', 340, 690), ('ui_seed', 690, 1024)]: save(icon(trim(s, (x0, 300, x1, 700), 110)), k)
