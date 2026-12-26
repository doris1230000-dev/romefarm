"""把手繪圖放大四倍、補清楚線條（Real-ESRGAN x4plus，BSD-3）。需要 pip 套件 ncnn，和 realesrgan-ncnn-py 套件裡的 models 資料夾。
用法 TH=4 python3 -I tools/upscale.py ncnn所在資料夾 models資料夾 realesrgan-x4plus 原圖 輸出.png 4"""
import sys,time; sys.path.insert(0,sys.argv[1])
import ncnn, numpy as np
from PIL import Image
D,model,src,out,sc=sys.argv[2],sys.argv[3],sys.argv[4],sys.argv[5],int(sys.argv[6]); box=[int(v) for v in sys.argv[7].split(',')] if len(sys.argv)>7 else None
net=ncnn.Net(); net.opt.use_vulkan_compute=False; net.opt.num_threads=int(__import__('os').environ.get('TH','4')); net.load_param(f'{D}/{model}.param'); net.load_model(f'{D}/{model}.bin')
im=Image.open(src).convert('RGB'); im=im.crop(box) if box else im; a=np.asarray(im).astype(np.float32)/255; H,W=a.shape[:2]; P=12; TS=160; o=np.zeros((H*sc,W*sc,3),np.float32); t0=time.time(); b=np.pad(a,((P,P),(P,P),(0,0)),'reflect')
for y in range(0,H,TS):
    for x in range(0,W,TS):
        h,w=min(TS,H-y),min(TS,W-x); t=b[y:y+h+2*P,x:x+w+2*P].transpose(2,0,1).copy(); ex=net.create_extractor(); ex.input('data',ncnn.Mat(t)); r=np.array(ex.extract('output')[1]).transpose(1,2,0); o[y*sc:(y+h)*sc,x*sc:(x+w)*sc]=r[P*sc:(P+h)*sc,P*sc:(P+w)*sc]
Image.fromarray((o.clip(0,1)*255+.5).astype(np.uint8)).save(out); print(model,W,H,round(time.time()-t0,1),'s')
