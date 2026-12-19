# focal self-calibration from inter-frame homographies on rotation-dominated shots: H ~ K R K^-1, K = diag(f,f,1) centred.
import json, cv2, numpy as np, sys
B='/tmp/claude-0/s/949951425115/scratchpad/'
S=json.load(open(B+'camdiag/shots_all.json'))
def rot_err(H,f):
    K=np.diag([f,f,1.0]); Ki=np.diag([1/f,1/f,1.0]); M=Ki@H@K
    M=M/np.cbrt(np.linalg.det(M)) if np.linalg.det(M)>0 else M
    U,s,Vt=np.linalg.svd(M); return np.std(s)/np.mean(s)
out={}
for v in sys.argv[1:]:
    src=B+('camdiag/small_gt.mp4' if v=='gt' else f'refv/{v}/v.mp4')
    cap=cv2.VideoCapture(src); est=[]
    for s in S[v]:
        mag=abs(s['pan'])+abs(s['tilt'])
        if mag<0.12 or s['n']<12: continue
        a=int(round(s['t0']*30))+2; b=min(a+8,int(round((s['t0']+s['dur'])*30))-2)
        if b-a<5: continue
        cap.set(cv2.CAP_PROP_POS_FRAMES,a); ok,f0=cap.read(); cap.set(cv2.CAP_PROP_POS_FRAMES,b); ok2,f1=cap.read()
        if not(ok and ok2): continue
        h,w=f0.shape[:2]; y0,y1=int(h*0.1),int(h*0.92)
        g0=cv2.cvtColor(f0[y0:y1],cv2.COLOR_BGR2GRAY); g1=cv2.cvtColor(f1[y0:y1],cv2.COLOR_BGR2GRAY)
        p0=cv2.goodFeaturesToTrack(g0,600,0.01,6)
        if p0 is None or len(p0)<40: continue
        p1,st,_=cv2.calcOpticalFlowPyrLK(g0,g1,p0,None,winSize=(21,21),maxLevel=3); m=st.ravel()==1
        A=p0[m].reshape(-1,2); Bp=p1[m].reshape(-1,2)
        cx,cy=w/2,(h/2-y0)
        A=A-[cx,cy]; Bp=Bp-[cx,cy]
        H,inl=cv2.findHomography(A,Bp,cv2.RANSAC,1.0)
        if H is None or inl.sum()<0.6*len(A): continue
        # rotation angle must be meaningful (>1.5deg) for the estimate to be stable
        fs=np.exp(np.linspace(np.log(0.3*h),np.log(4*h),200)); errs=np.array([rot_err(H,f) for f in fs]); k=int(errs.argmin())
        if k in (0,199) or errs[k]>0.03: continue
        # sharpness of the minimum
        f=fs[k]; vfov=2*np.degrees(np.arctan(h/2/f))
        # rotation size
        K=np.diag([f,f,1.0]); M=np.diag([1/f,1/f,1])@H@K; ang=np.degrees(np.arccos(np.clip((np.trace(M/np.cbrt(np.linalg.det(M)))-1)/2,-1,1)))
        if ang<1.0: continue
        est.append((round(s['t0'],2),round(float(vfov),1),round(float(ang),1),round(float(errs[k]),4)))
    vf=np.array([e[1] for e in est])
    print(v,len(est),'vfov median',np.median(vf) if len(vf) else None,'q25/75',np.percentile(vf,25) if len(vf) else '',np.percentile(vf,75) if len(vf) else '')
    print('  ',est[:30])
    out[v]=est
json.dump(out,open(B+f'camdiag/fov_{"_".join(sys.argv[1:])}.json','w'))
