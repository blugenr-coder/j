import json, numpy as np
B='/tmp/claude-0/s/949951425115/scratchpad/'
R={v:json.load(open(B+(f'refv/work_diag/m_{v}.json' if v!='gt' else 'camdiag/m_gt.json'))) for v in ['v1','v2','v3','v4','gt']}
S=json.load(open(B+'camdiag/shots_all.json'))
for v in S:
    st=[];en=[];acc=[];fs=[]
    for s in S[v]:
        a=int(round(s['t0']*30)); n=s['n']
        if n<18: continue
        seg=R[v][a+1:a+1+n]
        comp={'zoom':np.log([r.get('s',1) for r in seg]),'pan':np.array([r.get('tx',0) for r in seg])/270,'tilt':np.array([r.get('ty',0) for r in seg])/390}
        d=s['dom']; x=comp[d]; tot=x.sum()
        if abs(tot)<{'zoom':0.05,'pan':0.1,'tilt':0.1}[d]: continue
        m=tot/n
        st.append(x[:3].mean()/m); en.append(x[-3:].mean()/m)
        # quadratic fit of cumulative vs u -> accel share
        c=np.cumsum(x)/tot; u=np.arange(1,n+1)/n
        A=np.polyfit(u,c,2); acc.append(A[0])
    st=np.array(st);en=np.array(en);acc=np.array(acc)
    print(f"{v}: moving shots {len(st)}  start speed/mean median {np.median(st):.2f} (<0.5: {np.mean(st<0.5)*100:.0f}%)  end speed/mean {np.median(en):.2f} (<0.5: {np.mean(en<0.5)*100:.0f}%)  quad coeff median {np.median(acc):+.2f} |q|>0.4 {np.mean(np.abs(acc)>0.4)*100:.0f}%")
