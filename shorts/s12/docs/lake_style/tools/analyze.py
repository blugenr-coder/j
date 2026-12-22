# usage: node measure.js <projectDir> <port> <name>_measure.json ; python3 analyze.py <name>
import json, sys, numpy as np, collections
name = sys.argv[1]
D = json.load(open(name + '_measure.json')); S = D['out']
# head-tilt correction: the head mesh AABB grows when the head pitches/turns; scale every head by rest height / measured height
_hw = collections.defaultdict(list)
for _sh in S:
    for _sm in _sh['samp']:
        for _c in _sm['chars']: _hw[_c['av']].append(_c['hw'])
_rest = {k: np.percentile(v, 5) for k, v in _hw.items()}
for _sh in S:
    for _sm in _sh['samp']:
        for _c in _sm['chars']: _c['head'] = _c['head'] * _rest[_c['av']] / _c['hw']
def main(sm):
    c = [x for x in sm['chars'] if x['inFrame'] and x['dist'] < 60 and abs(x['camDy']) < 30 and not x['occ']]
    if not c: return None, c
    return max(c, key=lambda x: x['head']), c
def cls(m):
    if m is None: return 'none'
    h = m['head']; vt = m['visTop']
    # vertical 9:16 frame: classes by the head's angular height (head mesh, no hair) as a fraction of the frame height
    if h >= 0.38: return 'ECU'
    if h >= 0.22: return 'CU'
    if h >= 0.13: return 'MCU'
    if h >= 0.07: return 'MS'
    if h >= 0.035: return 'FS'
    return 'WS'
LOOK = {'eccaa0': 'day', '16233f': 'night', '7a5260': 'dusk', 'b4bec4': 'fog'}
def lookname(sm):
    if sm.get('look'): return sm['look']
    f = sm.get('fog'); 
    if f in LOOK: return LOOK[f]
    if f == '000000': return 'indoor' if sm.get('exp', 0) > 1.2 else 'office'
    return f
rows = []
for sh in S:
    mid = sh['samp'][1]; m, c = main(mid); dur = sh['b'] - sh['a']
    a0, _ = main(sh['samp'][0]); a1, _ = main(sh['samp'][2])
    zoom = None
    if a0 and a1 and a0['id'] == a1['id'] and a0['head'] > 0.005: zoom = a1['head'] / a0['head'] - 1
    readable = [x for x in c if x['head'] >= 0.03 and not x['occ']]
    ots = False
    if len(c) >= 2:
        cs = sorted(c, key=lambda x: x['dist'])
        fg, bg = cs[0], cs[1]
        if bg['dist'] >= 1.4 * fg['dist'] and (abs(fg['hx']) > 0.3 or fg['head'] > 0.25) and not bg['occ']: ots = True
    rows.append(dict(i=sh['i'], k=sh['k'], dur=dur, cls=cls(m), head=m['head'] if m else None, main=m['id'] if m else None, av=m['av'] if m else None,
                     camDy=m['camDy'] if m else None, pitch=mid['pitch'], fov=mid['fov'], n=len(c), nread=len(readable), ots=ots, zoom=zoom,
                     look=lookname(mid), face=m['face'] if m else None, hy=m['hy'] if m else None, hx=m['hx'] if m else None,
                     dan=max([x['head'] for x in c if x['av'] == 'av2_daniel'] or [0])))
json.dump(rows, open(name + '_rows.json', 'w'))
N = len(rows); T = sum(r['dur'] for r in rows)
def pct(f): return f'{100*sum(r["dur"] for r in rows if f(r))/T:.0f}%t/{100*sum(1 for r in rows if f(r))/N:.0f}%n'
print(name, 'shots', N, 'total', round(T, 1))
for k in ['ECU', 'CU', 'MCU', 'MS', 'FS', 'WS', 'none']: print(' ', k, pct(lambda r, k=k: r['cls'] == k))
H = np.array([r['head'] for r in rows if r['head'] is not None]); print(' head pct (main, shots with a char) n=%d median %.1f p25 %.1f p75 %.1f p10 %.1f p90 %.1f' % (len(H), *(np.percentile(H, [50, 25, 75, 10, 90]) * 100)))
print('  head >=15%:', pct(lambda r: r['head'] and r['head'] >= .15), ' head<6%:', pct(lambda r: r['head'] is not None and r['head'] < .06))
Dn = [r for r in rows if r['dan'] > 0]; Hd = np.array([r['dan'] for r in Dn]); print('  daniel in frame', pct(lambda r: r['dan'] > 0), 'head median %.1f p25 %.1f p75 %.1f' % tuple(np.percentile(Hd, [50, 25, 75]) * 100))
wc = [r for r in rows if r['camDy'] is not None]
print('  cam vs eye: low(<-0.25)', pct(lambda r: r['camDy'] is not None and r['camDy'] < -0.25), 'eye', pct(lambda r: r['camDy'] is not None and abs(r['camDy']) <= 0.25), 'high', pct(lambda r: r['camDy'] is not None and r['camDy'] > 0.25))
print('  camDy median %.2f' % np.median([r['camDy'] for r in wc]))
P = np.array([r['pitch'] for r in rows]); print('  pitch: up(>3)', pct(lambda r: r['pitch'] > 3), 'level', pct(lambda r: abs(r['pitch']) <= 3), 'down(<-3)', pct(lambda r: r['pitch'] < -3), 'steep down(<-35)', pct(lambda r: r['pitch'] < -35), 'median %.1f' % np.median(P))
print('  OTS (auto)', pct(lambda r: r['ots']))
F = np.array([r['fov'] for r in rows]); print('  fov at mid: median %.1f p10 %.1f p90 %.1f min %.1f max %.1f' % (np.median(F), *np.percentile(F, [10, 90]), F.min(), F.max()))
nn = collections.Counter(min(r['n'], 6) for r in rows); print('  chars in frame (head centre in frame):', dict(sorted(nn.items())))
nr = collections.Counter(min(r['nread'], 6) for r in rows); print('  readable (head>=3%, unoccluded):', dict(sorted(nr.items())))
Z = np.array([r['zoom'] for r in rows if r['zoom'] is not None]); print('  head growth 12->88 pct of shot: n=%d median %+.0f push(>+3) %.0f hold %.0f pull(<-3) %.0f' % (len(Z), np.median(Z) * 100, 100 * (Z > .03).mean(), 100 * (abs(Z) <= .03).mean(), 100 * (Z < -.03).mean()))
lk = collections.defaultdict(float)
for r in rows: lk[r['look']] += r['dur']
print('  looks (share of time):', {k: f'{100*v/T:.0f}%' for k, v in sorted(lk.items(), key=lambda x: -x[1])})
fc = collections.Counter(r['face'] for r in rows if r['face']); print('  main-char faces at mid:', fc.most_common(14))
HY = np.array([r['hy'] for r in rows if r['hy'] is not None]); print('  head centre screen y (0 top,1 bottom): median %.2f p25 %.2f p75 %.2f' % tuple((1 - np.percentile(HY, [50, 75, 25])) / 2))
HW=[c['hw'] for sh in S for sm in sh['samp'] for c in sm['chars'] if c['id'] in ('dan',)]
print('  daniel head mesh world height', np.median(HW) if HW else None)
dur=collections.defaultdict(list)
for r in rows: dur[r['cls']].append(r['dur'])
print('  median dur by class', {k: round(float(np.median(v)),2) for k,v in dur.items()})
