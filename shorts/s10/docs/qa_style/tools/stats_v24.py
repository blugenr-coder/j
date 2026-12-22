"""Per-frame camera speed + per-shot stats from flow_v.py output (verifier).
usage: python3 -I stats_v.py flow.json shots.json out.json
shots.json: list of {start,end} in seconds (frame k at k/30 s).
speed = |t| (fw/s) + |dlnS/dt| * halfdiag (in fw), median filtered over 5 frames.
"""
import sys, json, os, numpy as np
FPS = float(os.environ.get("FPS", "30"))
F = json.load(open(sys.argv[1])); S = json.load(open(sys.argv[2]))
W, H = F['W'], F['H']
P = F['pairs']
N = len(P) + 1
tx = np.zeros(N); ty = np.zeros(N); ls = np.zeros(N); inl = np.zeros(N); mad = np.zeros(N)
for r in P:
    k = r['k']
    mad[k] = r['mad']
    if 'tx' in r:
        tx[k] = r['tx']; ty[k] = r['ty']; ls[k] = r['ls']; inl[k] = r['inl']
# duplicates from screen recorder: near-identical frame -> share next pair's motion
dup = (mad < 0.25)
for k in range(1, N - 1):
    if dup[k] and not dup[k + 1]:
        for a in (tx, ty, ls):
            v = a[k + 1] / 2; a[k] = v; a[k + 1] = v
hd = 0.5 * np.hypot(1, H / W)
vx = tx / W * FPS; vy = ty / W * FPS; z = ls * FPS
sp = np.hypot(vx, vy) + np.abs(z) * hd
cut_frames = []
for s in S:
    cut_frames.append(int(round(s['start'] * FPS)))
out = {'shots': [], 'frames': []}
allsp = []; allz = []
for i, s in enumerate(S):
    k0 = int(round(s['start'] * FPS)) + 2; k1 = int(round(s['end'] * FPS)) - 1
    if s.get('dissolve_in'):
        k0 += 4
    if s.get('dissolve_out'):
        k1 -= 4
    ks = np.arange(k0, k1)
    ks = ks[(ks > 0) & (ks < N)]
    if len(ks) < 5:
        out['shots'].append(None); continue
    from scipy.ndimage import median_filter  # noqa
    spf = median_filter(sp[ks], 5, mode='nearest')
    zf = median_filter(z[ks], 5, mode='nearest')
    vxf = median_filter(vx[ks], 5, mode='nearest')
    vyf = median_filter(vy[ks], 5, mode='nearest')
    net = float(np.exp(ls[ks].sum()))
    allsp += list(spf); allz += list(zf)
    # fast events: >=1 fw/s for >=3 frames
    fast = spf >= 1.0
    ev = []
    j = 0
    while j < len(fast):
        if fast[j]:
            e = j
            while e < len(fast) and fast[e]:
                e += 1
            if e - j >= 3:
                ev.append((round(ks[j] / FPS, 2), round(ks[e - 1] / FPS, 2), round(float(spf[j:e].max()), 2)))
            j = e
        else:
            j += 1
    # merge events < 0.15 s apart
    m = []
    for e in ev:
        if m and e[0] - m[-1][1] < 0.15:
            m[-1] = (m[-1][0], e[1], max(m[-1][2], e[2]))
        else:
            m.append(e)
    out['shots'].append(dict(i=i + 1, t0=s['start'], t1=s['end'], n=len(ks), sp_med=round(float(np.median(spf)), 3),
                             sp_max=round(float(spf.max()), 2), cv=round(float(spf.std() / max(spf.mean(), 1e-6)), 2),
                             net_scale=round(net, 3), net_x=round(float(tx[ks].sum() / W), 2), net_y=round(float(ty[ks].sum() / W), 2),
                             still003=round(float((spf < 0.03).mean()), 3), below01=round(float((spf < 0.1).mean()), 3),
                             fast=m, inl_med=round(float(np.median(inl[ks])), 2),
                             sp_series=[round(float(v), 3) for v in spf], vx=[round(float(v), 3) for v in vxf], vy=[round(float(v), 3) for v in vyf], z=[round(float(v), 3) for v in zf], k0=int(ks[0])))
a = np.array(allsp); zz = np.array(allz)
sh = [x for x in out['shots'] if x]
nets = np.array([x['net_scale'] for x in sh])
tot = sum(x['n'] for x in sh) / FPS
nev = sum(len(x['fast']) for x in sh)
out['summary'] = dict(frames=len(a), med=round(float(np.median(a)), 3), p75=round(float(np.percentile(a, 75)), 3), p90=round(float(np.percentile(a, 90)), 3),
                      below003=round(float((a < 0.03).mean() * 100), 1), below01=round(float((a < 0.1).mean() * 100), 1), ge1=round(float((a >= 1).mean() * 100), 1),
                      zoom_in_pct=round(float((zz > 0.05).mean() * 100), 1), zoom_out_pct=round(float((zz < -0.05).mean() * 100), 1),
                      net_gt15=round(float((nets > 1.5).mean() * 100), 1), net_lt08=round(float((nets < 0.8).mean() * 100), 1),
                      net_095_125=round(float(((nets >= 0.95) & (nets <= 1.25)).mean() * 100), 1),
                      fast_events=nev, fast_per_min=round(nev / tot * 60, 1), shots_with_fast=round(100 * np.mean([len(x['fast']) > 0 for x in sh]), 1),
                      cv_med=round(float(np.median([x['cv'] for x in sh])), 2), in_shot_s=round(tot, 1))
json.dump(out, open(sys.argv[3], 'w'))
print(json.dumps(out['summary']))
