# 第四批素材：診所、魔物小屋、雜貨攤、立繪、圖示
# 用法：python3 -I tools/build_art4.py <上傳資料夾> . <勇者大陸素材資料夾>
import sys, os
from PIL import Image
code = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build_art2.py'), encoding='utf8').read()
exec(code.replace('sys.argv[1:3]', 'sys.argv[1:3]').split("b = src('801d138b')")[0])
b = src('452b9f45')
for k, x0, x1 in [('b_clinic', 0, 342), ('b_barn', 342, 690), ('b_stall', 690, 1024)]: save(trim(b, (x0, 300, x1, 700), 60), k)
p = src('6f1a4ceb')
# new_* 還沒有角色使用，先留著
for k, x0, x1 in [('por_dune', 0, 344), ('new_doll', 358, 676), ('new_beard', 680, 1024)]: save(trim(p, (x0, 150, x1, 832)), k, 250)
save(p.crop((92, 205, 322, 435)).resize((128, 128), Image.LANCZOS), 'face_dune')
m = Image.open(os.path.join(sys.argv[3], '角色', '商人.png')).convert('RGBA'); m = trim(m, (0, 0) + m.size); save(m.crop((0, 0, m.width, round(m.height * .6))), 'por_popo', 250); print(m.size)
i = src('7f831965')
for k, bx in {'dish_soup': (60, 30, 480, 432), 'dish_pancake': (530, 100, 980, 432), 'it_wood': (50, 580, 480, 908), 'it_ore': (560, 580, 960, 908)}.items(): save(icon(trim(i, bx, 90)), k)
