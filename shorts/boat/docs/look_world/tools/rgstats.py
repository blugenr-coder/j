import sys,os,numpy as np
sys.path.insert(0,'tools')
from PIL import Image,ImageEnhance
from regrade import regrade
def R(a,b,s=2): return list(range(a,b+1,s))
S={'GT poor day':(R(9,23)+R(33,69),(16,245,1.35,1.0)),'GT rich day':([5,7,27,29,31,137,139,141,115,117,119],(24,250,1.45,1.25)),'GT hospital':(R(149,171),(4,215,1.3,1.1)),'GT night':([93,105,107]+R(173,197)+R(211,221),(4,200,1.0,1.15))}
def st(ims):
    px=[]
    for im in ims:
        a=np.asarray(im.resize((240,427)),dtype=np.float32);h=a.shape[0];px.append(np.concatenate([a[int(.09*h):int(.58*h)],a[int(.78*h):int(.96*h)]]).reshape(-1,3))
    px=np.concatenate(px);r,g,b=px.T;Y=.2126*r+.7152*g+.0722*b;mx=px.max(1);mn=px.min(1);Sx=(mx-mn)/np.maximum(mx,1)
    return f"Y {Y.mean():.0f} p2 {np.percentile(Y,2):.0f} p50 {np.percentile(Y,50):.0f} p98 {np.percentile(Y,98):.0f} sat {Sx.mean()*100:.0f} vivid {((Sx>.5)&(mx>120)).mean()*100:.0f}% dark {(Y<40).mean()*100:.0f}% bright {(Y>215).mean()*100:.0f}%"
for k,(idx,p) in S.items():
    ims=[Image.open('f/gt/%04d.jpg'%i).convert('RGB') for i in idx]
    print(k,'| before:',st(ims),'| after',p,':',st([regrade(i,*p) for i in ims]))
