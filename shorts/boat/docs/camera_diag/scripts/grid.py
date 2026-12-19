import json, cv2, numpy as np, sys
B='/tmp/claude-0/s/949951425115/scratchpad/'
v=sys.argv[1]; lo=int(sys.argv[2]); hi=int(sys.argv[3]); out=sys.argv[4]
S=json.load(open(B+'camdiag/shots_all.json'))[v]
src=B+('camdiag/small_gt.mp4' if v=='gt' else f'refv/work_diag/small_{v}.mp4')
cap=cv2.VideoCapture(src); tiles=[]
for k,s in enumerate(S[lo:hi]):
    fi=int((s['t0']+s['dur']/2)*30); cap.set(cv2.CAP_PROP_POS_FRAMES,fi); ok,f=cap.read()
    if not ok: continue
    f=f[40:450].copy()
    cv2.putText(f,f"{lo+k} {s['t0']:.1f}",(4,14),0,0.45,(0,255,255),1)
    cv2.putText(f,f"z{np.expm1(s['zoom'])*100:+.0f} p{s['pan']*100:+.0f} t{s['tilt']*100:+.0f} r{s['roll']:+.0f}",(4,402),0,0.4,(0,255,255),1)
    tiles.append(f)
while len(tiles)%8: tiles.append(np.zeros_like(tiles[0]))
rows=[np.hstack(tiles[i:i+8]) for i in range(0,len(tiles),8)]
cv2.imwrite(out,np.vstack(rows),[cv2.IMWRITE_JPEG_QUALITY,85])
