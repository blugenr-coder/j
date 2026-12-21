# Head-size lint for the "Zoomed-out camera" rule (docs/ENGINE.md). Reads the output of the lake_style measure tool:
#   node docs/lake_style/tools/measure.js /home/user/j/shorts/s7 8771 /tmp/.../s7_measure.json 270 480
#   python3 src/head_size.py /tmp/.../s7_measure.json            (add -v for every sub-shot)
# head = the head mesh's angular height (no hair or hat) / the frame height, the metric LAKE_STYLE.md uses
# (lake: Daniel median 15 %; boat2: 21.6 %). Target here: median 13-15 %, close-ups <= ~20 % (2-3 ECU inserts allowed),
# a face that matters >= ~8 %. The main character of a sample = the largest unoccluded head in frame (as analyze.py).
import json, sys, statistics as st, collections
D = json.load(open(sys.argv[1])); V = '-v' in sys.argv
hw = collections.defaultdict(list)
for sh in D['out']:
    for sm in sh['samp']:
        for c in sm['chars']: hw[c['av']].append(c['hw'])
rest = {k: sorted(v)[max(0, int(len(v) * 0.05) - 1)] for k, v in hw.items()}  # head-tilt correction (5th percentile height)
main, dan, occ, rows = [], [], [], []
for sh in D['out']:
    hs = []
    for sm in sh['samp']:
        cs = [dict(c, head=c['head'] * rest[c['av']] / c['hw']) for c in sm['chars'] if c['inFrame'] and c['dist'] < 60]
        ok = [c for c in cs if not c['occ']]
        if ok: m = max(ok, key=lambda c: c['head']); main.append(m['head']); hs.append(m['head'])
        for c in cs:
            if c['id'] == 'dan': dan.append(c['head'])
            if c['occ'] and c['head'] > 0.06: occ.append((sh['i'], sh['k'], c['id'], round(c['head'], 3)))
    rows.append((sh['i'], sh['k'], round(sh['b'] - sh['a'], 2), round(st.median(hs), 3) if hs else None))
pct = lambda xs, f: sum(1 for x in xs if f(x)) / max(1, len(xs)) * 100
print(f'sub-shots {len(D["out"])}  samples {len(main)}')
if main: print(f'main head: median {st.median(main) * 100:.1f} %   > 20 %: {pct(main, lambda x: x > 0.2):.0f} % of samples   < 8 %: {pct(main, lambda x: x < 0.08):.0f} %   max {max(main) * 100:.1f} %')
if dan: print(f'Daniel head (when in frame): median {st.median(dan) * 100:.1f} %  (p10 {sorted(dan)[len(dan) // 10] * 100:.1f}, p90 {sorted(dan)[len(dan) * 9 // 10] * 100:.1f})')
big = [r for r in rows if r[3] and r[3] > 0.2]
print('sub-shots with a head > 20 % (keep these to 2-3 inserts):', [(i, k, h) for i, k, _, h in big] or 'none')
print('occluded heads (raycast from the lens hits something first):', occ or 'none')
if V:
    for r in rows: print('line %2d.%d  %5.2fs  head %s' % (r[0], r[1], r[2], '-' if r[3] is None else f'{r[3] * 100:.1f} %'))
