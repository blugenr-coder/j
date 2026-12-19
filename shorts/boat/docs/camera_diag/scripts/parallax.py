# zoom vs dolly: between u=0.1 and u=0.9 of a push shot, fit a similarity per 3x4 grid cell; parallax index = MAD of cell log-scales / |global log-scale|
import json, cv2, numpy as np
B='/tmp/claude-0/s/949951425115/scratchpad/'
S=json.load(open(B+'camdiag/shots_all.json'))
for v in ['v1','v2','v3','v4','gt']:
    cap=cv2.VideoCapture(B+('camdiag/small_gt.mp4' if v=='gt' else f'refv/work_diag/small_{v}.mp4')); P=[]
    for s in S[v]:
        z=np.expm1(s['zoom'])
        if z<0.08 or s['n']<15 or abs(s['pan'])>0.1: continue
        a=int(round((s['t0']+0.1*s['dur'])*30)); b=int(round((s['t0']+0.9*s['dur'])*30))
        cap.set(cv2.CAP_PROP_POS_FRAMES,a); ok,f0=cap.read(); cap.set(cv2.CAP_PROP_POS_FRAMES,b); ok2,f1=cap.read()
        g0=cv2.cvtColor(f0[50:440],cv2.COLOR_BGR2GRAY); g1=cv2.cvtColor(f1[50:440],cv2.COLOR_BGR2GRAY)
        p0=cv2.goodFeaturesToTrack(g0,800,0.005,4)
        if p0 is None or len(p0)<80: continue
        p1,st,_=cv2.calcOpticalFlowPyrLK(g0,g1,p0,None,winSize=(21,21),maxLevel=4); m=st.ravel()==1
        A=p0[m].reshape(-1,2); Bq=p1[m].reshape(-1,2)
        M,inl=cv2.estimateAffinePartial2D(A,Bq,method=cv2.RANSAC,ransacReprojThreshold=2)
        if M is None: continue
        gs=np.log(np.hypot(M[0,0],M[1,0]))
        cs=[]
        for gx in range(3):
            for gy in range(4):
                sel=(A[:,0]>=gx*90)&(A[:,0]<(gx+1)*90)&(A[:,1]>=gy*97.5)&(A[:,1]<(gy+1)*97.5)
                if sel.sum()<10: continue
                Mc,_=cv2.estimateAffinePartial2D(A[sel],Bq[sel],method=cv2.RANSAC,ransacReprojThreshold=1.5)
                if Mc is not None: cs.append(np.log(np.hypot(Mc[0,0],Mc[1,0])))
        if len(cs)<6 or gs<0.04: continue
        cs=np.array(cs); P.append((np.median(np.abs(cs-np.median(cs)))/gs, float((cs.max()-cs.min())/gs)))
    P=np.array(P)
    print(f"{v}: push shots {len(P)}  parallax index (MAD cell scale / global) median {np.median(P[:,0]):.2f}  range/global median {np.median(P[:,1]):.2f}  (0 = pure zoom)")
