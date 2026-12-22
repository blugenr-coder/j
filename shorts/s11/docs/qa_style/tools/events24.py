# Fast-move events (speed > thr frame-widths/s) and hold fraction, from pershot json (median-filtered 30 fps series).
# usage: events.py pershot.json out.json [thr_fast=1.0] [thr_hold=0.1]
import sys, json, math
import numpy as np
D = json.load(open(sys.argv[1])); out = sys.argv[2]
TF = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0; TH = float(sys.argv[4]) if len(sys.argv) > 4 else 0.1
ev = []; tot = 0; hold = 0; slow = 0; mid = 0; fast = 0
for d in D:
    if 'sp_series' not in d: continue
    t = np.array(d['t_series']); sp = np.array(d['sp_series']); vx = np.array(d['vx_series']); vy = np.array(d['vy_series']); z = np.array(d['z_series'])
    dt = 1 / float(__import__("os").environ.get("FPS", "30"))
    tot += len(sp) * dt; hold += (sp < TH).sum() * dt; slow += ((sp >= TH) & (sp < 0.4)).sum() * dt
    mid += ((sp >= 0.4) & (sp < TF)).sum() * dt; fast += (sp >= TF).sum() * dt
    on = sp >= TF; j = 0
    while j < len(sp):
        if on[j]:
            k = j
            while k + 1 < len(sp) and on[k + 1]: k += 1
            if k - j + 1 >= 3:  # >= 0.1 s
                seg = slice(j, k + 1)
                ax, ay, az = np.abs(vx[seg]).mean(), np.abs(vy[seg]).mean() * 478 / 360, np.abs(z[seg]).mean() * 0.5 * math.hypot(1, 340 / 360)
                dom = ['pan/truck-x', 'tilt/crane-y', 'zoom/push'][int(np.argmax([ax, ay, az]))]
                zs = float(np.sum(z[seg]) * dt)
                ev.append(dict(shot=d['i'], t0=float(t[j] - dt), t1=float(t[k]), dur=float(t[k] - t[j] + dt), peak=float(sp[seg].max()),
                               mean=float(sp[seg].mean()), dom=dom, net_zoom=float(math.exp(zs)), net_x=float(np.sum(vx[seg]) * dt), net_y=float(np.sum(vy[seg]) * dt),
                               rel_start=float(t[j] - dt - d['start']), rel_end=float(d['end'] - t[k]),
                               # easing inside the event window +-0.3 s: speed before / after
                               sp_before=float(sp[max(0, j - 9):j].mean()) if j > 0 else None, sp_after=float(sp[k + 1:k + 10].mean()) if k + 1 < len(sp) else None))
            j = k + 1
        else: j += 1
summ = dict(total_s=tot, hold_s=hold, slow_s=slow, mid_s=mid, fast_s=fast, n_events=len(ev), thr_fast=TF, thr_hold=TH)
json.dump(dict(summary=summ, events=ev), open(out, 'w'), indent=1)
print(summ)
for e in ev:
    print(f"s{e['shot']:2d} {e['t0']:7.2f}-{e['t1']:7.2f} ({e['dur']:.2f}s) peak {e['peak']:.2f} mean {e['mean']:.2f} {e['dom']:13s} zoom x{e['net_zoom']:.2f} dx {e['net_x']:+.2f} dy {e['net_y']:+.2f}  from-cut {e['rel_start']:.2f} to-cut {e['rel_end']:.2f} before {e['sp_before'] if e['sp_before'] is None else round(e['sp_before'],2)} after {e['sp_after'] if e['sp_after'] is None else round(e['sp_after'],2)}")
