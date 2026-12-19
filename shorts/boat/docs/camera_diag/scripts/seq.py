import cv2, numpy as np, sys
src,t0,t1,step,out=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
cap=cv2.VideoCapture(src); tiles=[]
f0=int(t0*30); f1=int(t1*30)
cap.set(cv2.CAP_PROP_POS_FRAMES,f0)
for fi in range(f0,f1):
    ok,f=cap.read()
    if not ok: break
    if (fi-f0)%step: continue
    f=cv2.resize(f,(180,320)); cv2.putText(f,f"{fi/30:.2f}",(3,12),0,0.4,(0,255,255),1); tiles.append(f)
cols=12
while len(tiles)%cols: tiles.append(np.zeros_like(tiles[0]))
cv2.imwrite(out,np.vstack([np.hstack(tiles[i:i+cols]) for i in range(0,len(tiles),cols)]),[cv2.IMWRITE_JPEG_QUALITY,82])
