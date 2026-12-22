import numpy as np, sys, json
name=sys.argv[1]; fps=30
D=np.load(name+'_d.npy'); d=D[:,0]; hd=D[:,1]
N=len(d); cuts=[]
for i in range(N):
    lo,hi=max(0,i-6),min(N,i+7)
    nb=np.concatenate([d[lo:i],d[i+1:hi]])
    med=np.median(nb) if len(nb) else 0
    if d[i]>18 and d[i]>4*med+4 and d[i]==d[lo:hi].max() and hd[i]>0.35:
        cuts.append(i+1)  # frame index where new shot starts
cuts=[0]+cuts
t=np.array(cuts)/fps
json.dump([float(x) for x in t],open(name+'_cuts.json','w'))
L=np.diff(np.append(t,N/fps))
print(name,'shots',len(t),'median %.2f mean %.2f p10 %.2f p25 %.2f p75 %.2f p90 %.2f max %.2f'%(np.median(L),L.mean(),*np.percentile(L,[10,25,75,90]),L.max()))
