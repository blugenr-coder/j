import json, cv2, numpy as np, sys
B='/tmp/claude-0/s/949951425115/scratchpad/'
S=json.load(open(B+'camdiag/shots_all.json'))
out=sys.argv[1]; items=sys.argv[2:]  # v:idx
rows=[]
for it in items:
    v,i=it.split(':'); i=int(i); s=S[v][i]
    src=(B+'camdiag/small_gt.mp4') if v=='gt' else B+f'refv/{v}/v.mp4'
    cap=cv2.VideoCapture(src); tiles=[]
    for u in [0.03,0.35,0.65,0.97]:
        fi=int(round((s['t0']+u*s['dur'])*30)); cap.set(cv2.CAP_PROP_POS_FRAMES,fi); ok,f=cap.read()
        f=cv2.resize(f,(270,480)); f=f[30:450].copy()
        cv2.line(f,(0,210),(270,210),(0,255,255),1); cv2.line(f,(135,0),(135,420),(0,255,255),1)
        tiles.append(f)
    r=np.hstack(tiles); cv2.putText(r,f"{v}#{i} t{s['t0']:.1f} d{s['dur']:.2f} z{np.expm1(s['zoom'])*100:+.0f}% p{s['pan']*100:+.0f} t{s['tilt']*100:+.0f} r{s['roll']:+.1f}",(4,16),0,0.5,(0,0,255),2)
    rows.append(r)
cv2.imwrite(out,np.vstack(rows),[cv2.IMWRITE_JPEG_QUALITY,85])
