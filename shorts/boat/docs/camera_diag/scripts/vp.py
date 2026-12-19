# per-shot mid frame: fit the vertical vanishing point from near-vertical segments -> keystone k = (H/2)/(vy-cy) (+ = looking down)
# and the static roll (lean of verticals at the frame centre column, deg, + = clockwise)
import json, cv2, numpy as np, sys
B='/tmp/claude-0/s/949951425115/scratchpad/'
S=json.load(open(B+'camdiag/shots_all.json'))
res={}
for v in ['v1','v2','v3','v4','gt']:
    src=B+('camdiag/small_gt.mp4' if v=='gt' else f'refv/work_diag/small_{v}.mp4')
    cap=cv2.VideoCapture(src); out=[]
    for s in S[v]:
        fi=int((s['t0']+s['dur']/2)*30); cap.set(cv2.CAP_PROP_POS_FRAMES,fi); ok,f=cap.read()
        if not ok: out.append(None); continue
        f=cv2.resize(f[50:440],None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC); h,w=f.shape[:2]; cx,cy=w/2,h/2
        g=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY); e=cv2.Canny(g,60,160)
        L=cv2.HoughLinesP(e,1,np.pi/360,40,minLineLength=45,maxLineGap=4)
        if L is None: out.append(None); continue
        segs=[]
        for x1,y1,x2,y2 in L.reshape(-1,4).astype(float):
            dx,dy=x2-x1,y2-y1
            if abs(dy)<1: continue
            ang=np.degrees(np.arctan2(dx,dy)); ang=(ang+90)%180-90
            if abs(ang)<20: segs.append((x1-cx,y1-cy,x2-cx,y2-cy,np.hypot(dx,dy)))
        if len(segs)<6: out.append(None); continue
        A=np.array(segs)
        # each segment line: points (x1,y1),(x2,y2); VP (vx,vy) lies on it: (y2-y1)*vx - (x2-x1)*vy = (y2-y1)*x1 - (x2-x1)*y1
        a=np.stack([A[:,3]-A[:,1], -(A[:,2]-A[:,0])],1); b=(A[:,3]-A[:,1])*A[:,0]-(A[:,2]-A[:,0])*A[:,1]
        n=np.linalg.norm(a,axis=1); a/=n[:,None]; b/=n
        # robust: RANSAC over pairs, VP in homogeneous form allows infinity -> parametrize by direction of VP from centre
        best=None; rng=np.random.default_rng(0)
        hom=np.stack([a[:,0],a[:,1],-b],1)  # line l: l.(vx,vy,1)=0
        for it in range(300):
            i,j=rng.choice(len(hom),2,replace=False); p=np.cross(hom[i],hom[j])
            if np.linalg.norm(p)<1e-9: continue
            p=p/np.linalg.norm(p)
            # angular error of each segment to the line from its midpoint to p
            mx=(A[:,0]+A[:,2])/2; my=(A[:,1]+A[:,3])/2
            dxp=p[0]-mx*p[2]; dyp=p[1]-my*p[2]
            ang_to=np.arctan2(dxp,dyp); ang_s=np.arctan2(A[:,2]-A[:,0],A[:,3]-A[:,1])
            d=np.abs(((ang_to-ang_s)+np.pi/2)%np.pi-np.pi/2)
            inl=d<np.radians(1.5); sc=(A[inl,4]).sum()
            if best is None or sc>best[0]: best=(sc,p,inl)
        sc,p,inl=best
        if inl.sum()<5: out.append(None); continue
        # keystone: (H/2) * p_z / p_y  (signed: p below centre => + looking down)
        k=(h/2)*p[2]/p[1] if abs(p[1])>1e-12 else 0.0
        if p[1]*p[2]<0 and False: pass
        roll=float(np.degrees(np.arctan2(p[0],p[1])))  # direction of the VP from the centre: lean of the central vertical
        roll=((roll+90)%180)-90
        out.append(dict(k=float(k),roll=roll,n=int(inl.sum())))
    res[v]=out
json.dump(res,open(B+'camdiag/vp.json','w'))
for v,o in res.items():
    o=[x for x in o if x]; k=np.array([x['k'] for x in o]); r=np.array([x['roll'] for x in o])
    print(f"{v}: n={len(o)} keystone k median {np.median(k):+.3f}  q25/q75 {np.percentile(k,25):+.3f}/{np.percentile(k,75):+.3f}  looking down(k>0.03) {np.mean(k>0.03)*100:.0f}%  up(k<-0.03) {np.mean(k<-0.03)*100:.0f}%  level {np.mean(np.abs(k)<=0.03)*100:.0f}% | static dutch |roll| median {np.median(np.abs(r)):.1f}  >=3deg {np.mean(np.abs(r)>=3)*100:.0f}%  >=6 {np.mean(np.abs(r)>=6)*100:.0f}%")
