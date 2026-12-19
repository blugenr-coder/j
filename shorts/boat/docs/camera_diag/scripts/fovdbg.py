import json, cv2, numpy as np
exec(open('/tmp/claude-0/s/949951425115/scratchpad/camdiag/scripts/fov.py').read().split("out={}")[0])
v='v4'; src=B+f'refv/{v}/v.mp4'; cap=cv2.VideoCapture(src); c=0
for s in S[v]:
    mag=abs(s['pan'])+abs(s['tilt'])
    if mag<0.12 or s['n']<12: continue
    a=int(round(s['t0']*30))+2; b=min(a+8,int(round((s['t0']+s['dur'])*30))-2)
    cap.set(cv2.CAP_PROP_POS_FRAMES,a); ok,f0=cap.read(); cap.set(cv2.CAP_PROP_POS_FRAMES,b); ok2,f1=cap.read()
    h,w=f0.shape[:2]; y0,y1=int(h*0.1),int(h*0.92)
    g0=cv2.cvtColor(f0[y0:y1],cv2.COLOR_BGR2GRAY); g1=cv2.cvtColor(f1[y0:y1],cv2.COLOR_BGR2GRAY)
    p0=cv2.goodFeaturesToTrack(g0,600,0.01,6)
    p1,st,_=cv2.calcOpticalFlowPyrLK(g0,g1,p0,None); m=st.ravel()==1
    A=p0[m].reshape(-1,2)-[w/2,h/2-y0]; Bp=p1[m].reshape(-1,2)-[w/2,h/2-y0]
    H,inl=cv2.findHomography(A,Bp,cv2.RANSAC,1.0)
    fs=np.exp(np.linspace(np.log(0.3*h),np.log(4*h),200)); errs=np.array([rot_err(H,f) for f in fs]); k=int(errs.argmin())
    print(s['t0'],len(A),int(inl.sum()),k,errs[k],2*np.degrees(np.arctan(h/2/fs[k])), H.round(3).tolist())
    c+=1
    if c>6: break
