# same-angle "restart" cuts: last frame of shot k vs first frame of shot k+1 registers with a similarity transform
import json, cv2, numpy as np
B='/tmp/claude-0/s/949951425115/scratchpad/'
S=json.load(open(B+'camdiag/shots_all.json'))
orb=cv2.ORB_create(1500)
bf=cv2.BFMatcher(cv2.NORM_HAMMING,crossCheck=True)
for v in ['v1','v2','v3','v4','gt']:
    cap=cv2.VideoCapture(B+('camdiag/small_gt.mp4' if v=='gt' else f'refv/work_diag/small_{v}.mp4'))
    def fr(i):
        cap.set(cv2.CAP_PROP_POS_FRAMES,i); ok,f=cap.read(); return cv2.cvtColor(f[50:440],cv2.COLOR_BGR2GRAY) if ok else None
    J=[]; n=0
    for a,b in zip(S[v][:-1],S[v][1:]):
        ia=int(round((a['t0']+a['dur'])*30))-1; ib=int(round(b['t0']*30))+1
        g0=fr(ia); g1=fr(ib)
        if g0 is None or g1 is None: continue
        n+=1
        k0,d0=orb.detectAndCompute(g0,None); k1,d1=orb.detectAndCompute(g1,None)
        if d0 is None or d1 is None or len(k0)<30 or len(k1)<30: continue
        m=bf.match(d0,d1)
        if len(m)<30: continue
        A=np.float32([k0[x.queryIdx].pt for x in m]); Bq=np.float32([k1[x.trainIdx].pt for x in m])
        M,inl=cv2.estimateAffinePartial2D(A,Bq,method=cv2.RANSAC,ransacReprojThreshold=3)
        if M is None: continue
        ni=int(inl.sum()); sc=float(np.hypot(M[0,0],M[1,0]))
        if ni>=40 and ni/len(m)>0.35:
            J.append((round(b['t0'],2),ni,round(sc,2)))
    back=[j for j in J if j[2]<0.95]
    print(f"{v}: cuts {n}  same-angle cuts {len(J)} ({100*len(J)/max(1,n):.0f}%)  of which zoom-back restarts (scale<0.95) {len(back)}  {J[:20]}")
