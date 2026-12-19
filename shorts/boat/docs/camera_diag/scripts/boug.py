# focal from the fundamental matrix (Bougnoux 1998), principal point = frame centre, square pixels; median over shots
import json, cv2, numpy as np, sys
B='/tmp/claude-0/s/949951425115/scratchpad/'
S=json.load(open(B+'camdiag/shots_all.json'))
def boug(F):
    p=np.array([0,0,1.0]); I3=np.diag([1,1,0.0])
    U,s,Vt=np.linalg.svd(F.T); e2=Vt[-1]  # epipole in image 2: F^T e2 = 0
    ex=np.array([[0,-e2[2],e2[1]],[e2[2],0,-e2[0]],[-e2[1],e2[0],0]])
    num=-(p@ex@I3@F@p)*(p@F.T@p); den=(p@ex@I3@F@I3@F.T@p)
    return num/den if den!=0 else np.nan
for v in sys.argv[1:]:
    src=B+('camdiag/small_gt.mp4' if v=='gt' else f'refv/{v}/v.mp4')
    cap=cv2.VideoCapture(src); out=[]
    for s in S[v]:
        if s['n']<20: continue
        a=int(round((s['t0']+0.12*s['dur'])*30)); b=int(round((s['t0']+0.88*s['dur'])*30))
        cap.set(cv2.CAP_PROP_POS_FRAMES,a); ok,f0=cap.read(); cap.set(cv2.CAP_PROP_POS_FRAMES,b); ok2,f1=cap.read()
        if not (ok and ok2): continue
        h,w=f0.shape[:2]; y0,y1=int(h*0.1),int(h*0.9)
        g0=cv2.cvtColor(f0[y0:y1],cv2.COLOR_BGR2GRAY); g1=cv2.cvtColor(f1[y0:y1],cv2.COLOR_BGR2GRAY)
        p0=cv2.goodFeaturesToTrack(g0,1500,0.003,5)
        if p0 is None or len(p0)<100: continue
        p1,st,_=cv2.calcOpticalFlowPyrLK(g0,g1,p0,None,winSize=(21,21),maxLevel=4); m=st.ravel()==1
        A=p0[m].reshape(-1,2)-[w/2,h/2-y0]; Bq=p1[m].reshape(-1,2)-[w/2,h/2-y0]
        A/=h; Bq/=h
        if np.median(np.linalg.norm(A-Bq,axis=1))<0.01: continue
        H,hin=cv2.findHomography(A,Bq,cv2.RANSAC,0.002)
        F,inl=cv2.findFundamentalMat(A,Bq,cv2.FM_RANSAC,0.0015,0.999)
        if F is None or F.shape!=(3,3): continue
        ni=int(inl.sum())
        if ni<80: continue
        # need real parallax: fundamental inliers clearly more than homography inliers
        if hin is not None and hin.sum()>0.8*ni: continue
        f2=boug(F)
        if not np.isfinite(f2) or f2<=0: continue
        f=np.sqrt(f2); vfov=2*np.degrees(np.arctan(0.5/f))
        if 15<vfov<130: out.append((round(s['t0'],2),round(float(vfov),1)))
    vf=np.array([o[1] for o in out])
    print(v,'n',len(vf),'vfov median',np.median(vf) if len(vf) else '-', 'IQR',np.percentile(vf,[25,75]) if len(vf) else '-')
    print('  ',out[:25])
