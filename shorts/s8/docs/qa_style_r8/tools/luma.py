# per-frame and per-shot grade stats on a 360x640 draft (caption band y 385-435 excluded), against shots json
# usage: luma.py video.mp4 shots.json out.json
import sys, json, cv2, numpy as np
cap = cv2.VideoCapture(sys.argv[1]); fps = cap.get(cv2.CAP_PROP_FPS); S = json.load(open(sys.argv[2]))
rows = []; k = 0
while True:
    ok, f = cap.read()
    if not ok: break
    m = np.ones(f.shape[:2], bool); m[385:435] = False
    rgb = f[..., ::-1].astype(np.float32)
    Y = 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]
    y = Y[m]
    hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV); s = hsv[..., 1][m] / 255.0
    lab = cv2.cvtColor(f, cv2.COLOR_BGR2LAB).astype(np.float32); a = lab[..., 1][m] - 128
    br = y > 0.2 * 255
    rows.append(dict(k=k, t=k / fps, Y=float(y.mean()), p2=float(np.percentile(y, 2)), p50=float(np.median(y)), dark=float(100 * np.mean(y < 0.03 * 255)),
                     S=float(s.mean()), S_br=float(s[br].mean()) if br.any() else 0.0, a=float(a.mean())))
    k += 1
res = []
for sh in S:
    r = [x for x in rows if sh['start'] + 0.1 <= x['t'] < sh['end'] - 0.1] or [x for x in rows if sh['start'] <= x['t'] < sh['end']]
    g = lambda key: float(np.median([x[key] for x in r]))
    res.append(dict(i=sh['i'], start=sh['start'], end=sh['end'], Y=g('Y'), Ymin=min(x['Y'] for x in r), tYmin=min(r, key=lambda x: x['Y'])['t'], p2=g('p2'), dark=g('dark'), S=g('S'), S_br=g('S_br'), a=g('a')))
json.dump(dict(frames=rows, shots=res), open(sys.argv[3], 'w'))
A = lambda key: float(np.median([x[key] for x in rows]))
print(f"frames {len(rows)}: median Y {A('Y'):.1f}  p2 {A('p2'):.1f}  <3% px {A('dark'):.2f} %  S {A('S'):.2f}  S(Y>0.2) {A('S_br'):.2f}  a* {A('a'):+.1f}  frames with Y<65: {sum(x['Y']<65 for x in rows)} ({100*np.mean([x['Y']<65 for x in rows]):.1f} %)  min Y {min(x['Y'] for x in rows):.1f}")
for s in res:
    fl = ' <-- shot Y<65' if s['Y'] < 65 else (' <- a frame <65' if s['Ymin'] < 65 else '')
    print(f"S{s['i']:02d} {s['start']:6.2f}-{s['end']:6.2f} Y {s['Y']:5.1f} (min {s['Ymin']:5.1f} @{s['tYmin']:.2f}) p2 {s['p2']:5.1f} dark {s['dark']:5.2f}% S {s['S']:.2f} S_br {s['S_br']:.2f} a* {s['a']:+.1f}{fl}")
