import json, sys, numpy as np
R = '/home/user/j/shorts/refs/r8/work_camera/'
V = [('ref', R + 'pershot_ref30.json', R + 'events_ref.json', R + '../shots.json'), ('s8new', sys.argv[1], sys.argv[2], sys.argv[3])]
out = {}
for lab, ps, ev, sh in V:
    D = [d for d in json.load(open(ps)) if 'sp_series' in d]; E = json.load(open(ev)); Sx = json.load(open(sh))
    sp = np.concatenate([d['sp_series'] for d in D]); z = np.concatenate([d['z_series'] for d in D])
    dur = np.array([s['dur'] if 'dur' in s else s['end'] - s['start'] for s in Sx]); total = sum(dur)
    nz = np.array([d['net_zoom'] for d in D]); cv = np.array([d['sp_cv'] for d in D])
    fs = len({e['shot'] for e in E['events']})
    out[lab] = dict(speed_med=np.median(sp), below01=100 * E['summary']['hold_s'] / E['summary']['total_s'], ge1=100 * E['summary']['fast_s'] / E['summary']['total_s'],
                    fast_events=E['summary']['n_events'], fast_per_min=E['summary']['n_events'] / total * 60, shots_with_fast=100 * fs / len(Sx),
                    peak_med=np.median([e['peak'] for e in E['events']]) if E['events'] else 0, peak_max=max([e['peak'] for e in E['events']] or [0]),
                    netzoom_gt15=100 * np.mean(nz > 1.5), netzoom_lt08=100 * np.mean(nz < 0.8), zoomout_frames=100 * np.mean(z < -0.05), zoomin_frames=100 * np.mean(z > 0.05), cv_med=np.median(cv))
json.dump({k: {a: float(b) for a, b in v.items()} for k, v in out.items()}, open(sys.argv[4], 'w'), indent=1)
for k in out['ref']: print(f"{k:16s} {out['ref'][k]:8.2f} {out['s8new'][k]:8.2f}")
