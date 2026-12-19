import sys,os,json,colorsys
import numpy as np
from PIL import Image
def R(a,b,s=2): return list(range(a,b+1,s))
SETS={
'v1 day town (blue sky)':('f/v1',R(1,9)+R(21,29)+R(51,79)+R(91,109)),
'v1 cold fog day':('f/v1',R(153,213)),
'v1 night fog + hand':('f/v1',R(115,151)),
'v1 gold door / sand plaza':('f/v1',R(31,47)+R(221,291,3)),
'v2 night street':('f/v2',R(9,45)+R(75,83)+R(95,99)+R(121,131)+R(153,159)),
'v2 warm interior (shop)':('f/v2',R(55,73)+R(85,93)),
'v2 night porch/lamps':('f/v2',R(101,119)+R(141,151)),
'v2 stadium floodlit':('f/v2',R(245,295,5)+[225,230,250,260,265]),
'v3 beige fog day':('f/v3',R(81,111)+R(117,155)),
'v3 night blue':('f/v3',[113,115,157,159,205,211,31,355]),
'v3 dusk red':('f/v3',R(235,255,3)+[85,91,97,103]),
'v4 night street/porch':('f/v4',R(1,65)),
'v4 warm interior':('f/v4',R(109,127)+R(135,139)+R(149,155)+R(184,192,4)),
'v4 overcast day street':('f/v4',R(91,107)+[141]),
'r5 golden-hour square':('../qa/ref',None),
'GT poor side day':('f/gt',R(9,23)+R(33,69)),
'GT rich side day':('f/gt',[5,7,27,29,31,137,139,141,115,117,119]),
'GT interior poor':('f/gt',R(95,103)),
'GT hospital interior':('f/gt',R(149,171)),
'GT night':('f/gt',[93,105,107]+R(173,197)+R(211,221)),
'GT red alarm':('f/gt',R(199,209)),
}
def load(p):
    im=Image.open(p).convert('RGB'); im=im.resize((240,int(240*im.height/im.width)),Image.BILINEAR)
    a=np.asarray(im,dtype=np.float32); h=a.shape[0]
    return np.concatenate([a[int(.09*h):int(.58*h)],a[int(.78*h):int(.96*h)]]).reshape(-1,3)
def st(px):
    r,g,b=px[:,0],px[:,1],px[:,2]; Y=.2126*r+.7152*g+.0722*b
    mx=px.max(1); mn=px.min(1); S=np.where(mx>0,(mx-mn)/np.maximum(mx,1),0)
    rg=r-g; yb=.5*(r+g)-b; cf=np.sqrt(rg.std()**2+yb.std()**2)+.3*np.sqrt(rg.mean()**2+yb.mean()**2)
    d=mx-mn; H=np.zeros_like(mx); m=d>0
    H=np.where(mx==r,((g-b)/np.maximum(d,1))%6,np.where(mx==g,(b-r)/np.maximum(d,1)+2,(r-g)/np.maximum(d,1)+4))*60
    w=(S>0.2)&(mx>50); hist=np.histogram(H[w],bins=12,range=(0,360),weights=(S*mx)[w])[0]
    return dict(Y=Y.mean(),p2=np.percentile(Y,2),p50=np.percentile(Y,50),p98=np.percentile(Y,98),S=S.mean()*100,S90=np.percentile(S,90)*100,cf=cf,RB=(r-b).mean(),dark=(Y<40).mean()*100,hi=(Y>215).mean()*100,vivid=((S>.5)&(mx>120)).mean()*100,hist=hist)
out={}
for k,(d,idx) in SETS.items():
    fs=sorted(os.listdir(d)) if idx is None else ['%04d.jpg'%i for i in idx]
    px=np.concatenate([load(os.path.join(d,f)) for f in fs if os.path.exists(os.path.join(d,f))])
    s=st(px); h=s.pop('hist'); h=h/max(h.sum(),1); top=np.argsort(-h)[:3]
    s={a:round(float(b),1) for a,b in s.items()}; s['n']=len(fs); s['hue']=' '.join('%d-%d:%d%%'%(t*30,t*30+30,h[t]*100) for t in top); out[k]=s
json.dump(out,open('stats.json','w'),indent=1)
print('| set | n | Y mean | p2 | p50 | p98 | sat mean | sat p90 | colourful | R-B | dark% | bright% | vivid% | top hues |');print('|'+'---|'*14)
for k,s in out.items(): print(f"| {k} | {s['n']} | {s['Y']:.0f} | {s['p2']:.0f} | {s['p50']:.0f} | {s['p98']:.0f} | {s['S']:.0f} | {s['S90']:.0f} | {s['cf']:.0f} | {s['RB']:+.0f} | {s['dark']:.0f} | {s['hi']:.0f} | {s['vivid']:.0f} | {s['hue']} |")
