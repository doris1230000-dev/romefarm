"""發佈前跑一次：依 js 和 css 的內容算出版本號，寫進 index.html。手機看到號碼變了就會抓新檔。
用法：python3 tools/stamp.py"""
import re, os, glob, hashlib
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); h = hashlib.md5()
for f in sorted(glob.glob(R + '/js/*.js')) + [R + '/style.css']: h.update(open(f, 'rb').read())
v = h.hexdigest()[:8]; p = R + '/index.html'; t = open(p).read()
t = re.sub(r'((?:src="js/[\w-]+\.js|href="style\.css))(?:\?v=\w+)?"', rf'\1?v={v}"', t); t = re.sub(r"<script>window\.VER = '\w*';</script>\n", '', t); t = t.replace('<script src="lib/', f"<script>window.VER = '{v}';</script>\n<script src=\"lib/", 1); open(p, 'w').write(t); print(v)
