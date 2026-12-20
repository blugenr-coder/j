import cv2, numpy as np, sys, json
src, out = sys.argv[1], sys.argv[2]
cap = cv2.VideoCapture(src)
smalls=[]; stats=[]
i=0
while True:
    ok, f = cap.read()
    if not ok: break
    h,w=f.shape[:2]
    s = cv2.resize(f,(108,192),interpolation=cv2.INTER_AREA)
    smalls.append(s)
    hsv=cv2.cvtColor(s,cv2.COLOR_BGR2HSV)
    y=cv2.cvtColor(s,cv2.COLOR_BGR2GRAY).astype(np.float32)
    stats.append([float(y.mean()), float(np.percentile(y,1)), float(np.percentile(y,50)), float(np.percentile(y,99)), float(hsv[...,1].mean()), float(y.std()),
                  float(s[...,2].mean()), float(s[...,1].mean()), float(s[...,0].mean())])
    i+=1
np.save(out+'_small.npy', np.array(smalls))
np.save(out+'_stats.npy', np.array(stats))
print(i)
