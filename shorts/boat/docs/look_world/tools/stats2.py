import sys,os,json
import numpy as np
from PIL import Image
sys.argv=['x']; src=open('tools/stats.py').read().split("def load")[0]; exec(src)
def L(p):
    im=Image.open(p).convert('RGB'); im=im.resize((240,int(240*im.height/im.width)),Image.BILINEAR); return np.asarray(im,dtype=np.float32)
print('| set | black p1 | vignette (corners/centre) | edge energy | sky RGB (top band, median) | shadow/lit ground ratio |');print('|---|---|---|---|---|---|')
for k,(d,idx) in SETS.items():
    fs=sorted(os.listdir(d)) if idx is None else ['%04d.jpg'%i for i in idx]
    p1=[];vg=[];ed=[];sky=[]
    for f in fs:
        p=os.path.join(d,f)
        if not os.path.exists(p): continue
        a=L(p); h,w=a.shape[:2]; Y=.2126*a[...,0]+.7152*a[...,1]+.0722*a[...,2]
        body=Y[int(.1*h):int(.96*h)]; p1.append(np.percentile(body,1))
        c=Y[int(.35*h):int(.58*h),int(.3*w):int(.7*w)].mean(); cs=[Y[int(.1*h):int(.22*h),:int(.2*w)],Y[int(.1*h):int(.22*h),int(.8*w):],Y[int(.84*h):int(.96*h),:int(.2*w)],Y[int(.84*h):int(.96*h),int(.8*w):]]
        vg.append(np.mean([x.mean() for x in cs])/max(c,1))
        z=Y[int(.1*h):int(.58*h)]; ed.append((np.abs(np.diff(z,axis=0)).mean()+np.abs(np.diff(z,axis=1)).mean())/2)
        t=a[int(.1*h):int(.2*h)].reshape(-1,3); sky.append(np.median(t,0))
    s=np.median(np.array(sky),0)
    print(f"| {k} | {np.median(p1):.0f} | {np.median(vg):.2f} | {np.median(ed):.1f} | {s[0]:.0f},{s[1]:.0f},{s[2]:.0f} | |")
