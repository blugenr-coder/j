import cv2, json, sys, numpy as np
video, shotsF, outF = sys.argv[1:4]
shots = json.load(open(shotsF)); cap = cv2.VideoCapture(video); res = []
for (a, b, lab) in shots:
    vals = []
    for f in (0.3, 0.7):
        cap.set(cv2.CAP_PROP_POS_FRAMES, int(round((a + (b - a) * f) * 30))); ok, fr = cap.read()
        if not ok: continue
        fr = cv2.resize(fr, (270, 480), interpolation=cv2.INTER_AREA)
        m = np.ones(480, bool); m[int(480 * .57):int(480 * .76)] = False  # caption band out
        img = fr[m].astype(np.float32)
        B, G, R = img[..., 0], img[..., 1], img[..., 2]
        Y = 0.299 * R + 0.587 * G + 0.114 * B
        hsv = cv2.cvtColor(fr, cv2.COLOR_BGR2HSV)[m]
        rg, yb = R - G, 0.5 * (R + G) - B
        colf = np.sqrt(rg.std() ** 2 + yb.std() ** 2) + 0.3 * np.sqrt(rg.mean() ** 2 + yb.mean() ** 2)
        g = cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY)[m].astype(np.float32)
        hh = (g.shape[0] // 8) * 8; blk = g[:hh].reshape(hh // 8, 8, 270 // 8 * 8 // 8 if False else 33, 8) if False else None
        gg = g[:hh, :264].reshape(hh // 8, 8, 33, 8).transpose(0, 2, 1, 3).reshape(-1, 64)
        fl = gg.std(1) < 2.5; mu = gg.mean(1); flat = float(fl.mean()); flatLit = float((fl & (mu > 50)).mean())
        bright = float((Y > 235).mean())
        vals.append([Y.mean(), np.percentile(Y, 1), np.percentile(Y, 50), np.percentile(Y, 99), Y.std(), hsv[..., 1].mean(), colf, (R - B).mean(), flat, bright, flatLit])
    res.append({'a': a, 'b': b, 'lab': lab, 'v': np.mean(vals, 0).round(3).tolist()})
json.dump(res, open(outF, 'w'))
print(len(res))
