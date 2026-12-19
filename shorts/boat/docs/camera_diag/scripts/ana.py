import json, numpy as np, sys
W=270; H=390; fps=30
B='/tmp/claude-0/s/949951425115/scratchpad/'
def cuts_for(v,R):
    n=len(R)
    if v!='gt':
        c=[int(round(float(l)*fps)) for l in open(B+f'refv/{v}/cuts.txt') if l.strip()]
    else:
        hd=np.array([r.get('hd',0) for r in R]); mad=np.array([r.get('mad',0) for r in R]); ninl=np.array([r.get('ninl',0) for r in R])
        cut=(hd>0.45)|((hd>0.25)&(ninl<40)&(mad>12))|((ninl<25)&(mad>20))
        c=[]
        for i in range(1,n):
            if cut[i] and (not c or i-c[-1]>2): c.append(i)
    b=[0]+[x for x in c if 0<x<n]+[n]
    return b
def shot_series(R,a,c):
    seg=R[a+1:c]
    if len(seg)<3: return None
    S=np.array([r.get('s',1) for r in seg]); TX=np.array([r.get('tx',0) for r in seg]); TY=np.array([r.get('ty',0) for r in seg]); RO=np.array([r.get('rot',0) for r in seg])
    NI=np.array([r.get('ninl',0) for r in seg])
    return np.log(S), TX/W, TY/H, RO, NI
def lin_r2(v):
    c=np.cumsum(v); n=len(c)
    if abs(c[-1])<1e-9: return 1.0
    x=np.linspace(1/n,1,n)*c[-1]
    return 1-np.sum((c-x)**2)/max(1e-12,np.sum((c-c.mean())**2))
def analyze(v):
    R=json.load(open(B+(f'refv/work_diag/m_{v}.json' if v!='gt' else 'camdiag/m_gt.json')))
    b=cuts_for(v,R); out=[]
    for a,c in zip(b[:-1],b[1:]):
        s=shot_series(R,a,c)
        if s is None: continue
        z,px,ty,ro,ni=s; n=len(z); dur=(c-a)/fps
        comp={'zoom':z,'pan':px,'tilt':ty,'roll':ro}
        tot={k:float(np.sum(x)) for k,x in comp.items()}
        # smoothness: per-frame velocity jitter relative to mean |velocity|; use 3-frame median to drop outliers
        jit={}
        for k,x in comp.items():
            if n<6: jit[k]=0; continue
            sm=np.convolve(x,np.ones(5)/5,'same')
            jit[k]=float(np.std(x[2:-2]-sm[2:-2]))
        # reversal: sign changes in 5-frame smoothed velocity of pan/tilt/roll with magnitude
        rev={}
        for k,x in comp.items():
            if n<10: rev[k]=0; continue
            sm=np.convolve(x,np.ones(7)/7,'valid'); thr={'zoom':0.002,'pan':0.002,'tilt':0.002,'roll':0.08}[k]
            sg=np.sign(sm)*(np.abs(sm)>thr); sg=sg[sg!=0]
            rev[k]=int(np.sum(sg[1:]!=sg[:-1])) if len(sg)>1 else 0
        # speed profile: thirds share of the dominant component
        dom=max(['zoom','pan','tilt'],key=lambda k: abs(tot[k])/{'zoom':0.03,'pan':0.08,'tilt':0.08}[k])
        x=comp[dom]; th=[float(np.sum(q)) for q in np.array_split(x,3)]; T=sum(th) or 1e-9
        out.append(dict(t0=a/fps,dur=dur,n=n,**{k:tot[k] for k in tot},jit=jit,rev=rev,dom=dom,thirds=[t/T for t in th],
            r2={k:float(lin_r2(comp[k])) for k in comp}, ninl=float(np.median(ni)),
            first=[float(z[:3].mean()),float(px[:3].mean()),float(ty[:3].mean())], mean=[float(z.mean()),float(px.mean()),float(ty.mean())]))
    return out
res={v:analyze(v) for v in ['v1','v2','v3','v4','gt']}
json.dump(res,open(B+'camdiag/shots_all.json','w'))
def pct(m): return f"{100*np.mean(m):.0f}%"
for v,S in res.items():
    d=np.array([s['dur'] for s in S]); z=np.array([s['zoom'] for s in S]); p=np.array([s['pan'] for s in S]); t=np.array([s['tilt'] for s in S]); r=np.array([s['roll'] for s in S])
    ez=np.expm1(z)
    zm=np.abs(ez)>=0.03; pm=np.abs(p)>=0.08; tm=np.abs(t)>=0.08; rm=np.abs(r)>=2
    ncomp=zm.astype(int)+pm+tm+rm
    rr=np.abs(r)/d
    jz=np.array([s['jit']['zoom'] for s in S]); jp=np.array([s['jit']['pan'] for s in S]); jt=np.array([s['jit']['tilt'] for s in S]); jr=np.array([s['jit']['roll'] for s in S])
    revr=np.array([s['rev']['roll'] for s in S]); revp=np.array([s['rev']['pan'] for s in S]); revz=np.array([s['rev']['zoom'] for s in S])
    mv=ncomp>0
    print(f"== {v}: shots {len(S)}  med dur {np.median(d):.2f}")
    print(f"  moving {pct(mv)}  zoom>=3% {pct(zm)} (push {pct(ez>=0.03)} pull {pct(ez<=-0.03)})  pan>=8% {pct(pm)}  tilt>=8% {pct(tm)}  roll>=2deg {pct(rm)}  roll>=5 {pct(np.abs(r)>=5)}")
    print(f"  combined (>=2 comps) {pct(ncomp>=2)}  (>=3) {pct(ncomp>=3)}   roll+pan {pct(rm&pm)} roll+zoom {pct(rm&zm)}")
    print(f"  |roll| on roll shots: med {np.median(np.abs(r[rm])) if rm.any() else 0:.1f} deg, rate med {np.median(rr[rm]) if rm.any() else 0:.1f} deg/s, max {np.abs(r).max():.1f}")
    print(f"  roll sign alternation among consecutive roll shots: {np.mean(np.sign(r[rm][1:])!=np.sign(r[rm][:-1])) if rm.sum()>2 else 0:.2f}")
    print(f"  push rate med {np.median(ez[ez>=0.03]/d[ez>=0.03])*100:.1f}%/s  push med {np.median(ez[ez>=0.03])*100:.1f}%   pan speed med {np.median(np.abs(p[pm])/d[pm])*100 if pm.any() else 0:.0f}%W/s  tilt speed med {np.median(np.abs(t[tm])/d[tm])*100 if tm.any() else 0:.0f}%H/s")
    print(f"  jitter per-frame (std of vel minus 5f mean): zoom {np.median(jz)*1e3:.2f}e-3  pan {np.median(jp)*1e3:.2f}e-3W  tilt {np.median(jt)*1e3:.2f}e-3H  roll {np.median(jr):.3f}deg   p90 pan {np.percentile(jp,90)*1e3:.2f} tilt {np.percentile(jt,90)*1e3:.2f} roll {np.percentile(jr,90):.3f}")
    print(f"  reversals/shot: zoom {revz.mean():.2f} pan {revp.mean():.2f} roll {revr.mean():.2f}; shots with any pan/roll reversal {pct((revp>0)|(revr>0))}")
    th=np.array([s['thirds'] for s in S if (abs(np.expm1(s['zoom']))>=0.05 or abs(s['pan'])>=0.1 or abs(s['tilt'])>=0.1) and s['n']>=15])
    if len(th): print(f"  thirds of dominant move (moving shots >=0.5s) median {np.round(np.median(th,axis=0),2)}  first-third <0.2 (ease-in) {pct(th[:,0]<0.2)}  last-third<0.2 (settle) {pct(th[:,2]<0.2)}")
    r2=np.array([s['r2'][s['dom']] for s in S if (abs(np.expm1(s['zoom']))>=0.05 or abs(s['pan'])>=0.1 or abs(s['tilt'])>=0.1) and s['n']>=15])
    if len(r2): print(f"  linearity R2 of dominant move median {np.median(r2):.3f}  <0.9 {pct(r2<0.9)}")
