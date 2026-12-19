import json, numpy as np, sys
B='/tmp/claude-0/s/949951425115/scratchpad/'
R={v:json.load(open(B+(f'refv/work_diag/m_{v}.json' if v!='gt' else 'camdiag/m_gt.json'))) for v in ['v1','v2','v3','v4','gt']}
S=json.load(open(B+'camdiag/shots_all.json'))
def fit(v,i):
    s=S[v][i]; a=int(round(s['t0']*30)); n=s['n']; seg=R[v][a+1:a+1+n]
    C={'scale%':np.log([r.get('s',1) for r in seg]),'panW%':np.array([r.get('tx',0) for r in seg])/270*100,'tiltH%':np.array([r.get('ty',0) for r in seg])/390*100,'roll°':np.array([r.get('rot',0) for r in seg])}
    line=[f"{v}#{i} t={s['t0']:.2f}s dur={s['dur']:.2f}s"]
    for k,x in C.items():
        c=np.cumsum(x); tot=c[-1]
        if k=='scale%': totv=np.expm1(tot)*100
        else: totv=tot
        u=np.arange(1,n+1)/n
        if abs(tot)>1e-6:
            cn=c/tot; r2=1-np.sum((cn-u)**2)/max(1e-9,np.sum((cn-cn.mean())**2)); q=np.polyfit(u,cn,2)[0]
            sm=np.convolve(x,np.ones(3)/3,'same'); m=tot/n; st=sm[1:4].mean()/m; en=sm[-4:-1].mean()/m
            curve=[round(float(np.interp(uu,np.r_[0,u],np.r_[0,cn])),2) for uu in (0.25,0.5,0.75)]
        else: r2=q=st=en=0; curve=[0,0,0]
        rate=totv/s['dur']
        line.append(f"{k} {totv:+.1f} ({rate:+.1f}/s) R2={r2:.3f} q={q:+.2f} v0/vm={st:.2f} v1/vm={en:.2f} c@.25/.5/.75={curve}")
    return line
for it in sys.argv[1:]:
    v,i=it.split(':'); print(' | '.join(fit(v,int(i))))
