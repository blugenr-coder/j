import json, re, statistics as st, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from shots import S
T = json.load(open('/home/user/j/shorts/boat/build/timing.json'))
TL, TOTAL, LEAD = T['timing'], T['total'], 0.06
norm = lambda w: re.sub(r"[^a-z']", '', w.lower().replace('\u2019', "'"))
def onset(line, word):
    w, k = (word.split('#') + ['0'])[:2]; k = int(k); n = 0
    for x in TL[line - 1]['words']:
        if norm(x['w']) == norm(w):
            if n == k: return x['s']
            n += 1
    raise SystemExit(f'cut word not found: line {line} {word}')
rows = []
for i, (ln, cw, fr, cls, cam, act, faces, st_, snd, fl) in enumerate(S):
    t0 = 0.0 if i == 0 else round(onset(ln, cw) - LEAD, 3)
    rows.append(dict(i=i + 1, ln=ln, cw=cw, t0=t0, fr=fr, cls=cls, cam=cam, act=act, faces=faces, set=st_, snd=snd, fl=fl.split()))
for a, b in zip(rows, rows[1:]): a['t1'] = b['t0']
rows[-1]['t1'] = TOTAL
for r in rows: r['d'] = round(r['t1'] - r['t0'], 3)
N = len(rows); D = [r['d'] for r in rows]
errs, warns, rep = [], [], []
def chk(ok, msg, hard=True): (rep.append(('PASS ' if ok else ('FAIL ' if hard else 'WARN ')) + msg)); (None if ok else (errs if hard else warns).append(msg))
q = lambda p: sorted(D)[int(p * (N - 1))]
med = st.median(D)
chk(min(D) >= 0.3, f'min shot {min(D):.2f} s >= 0.30 (no 1-frame glitch shots)')
chk(max(D) <= 3.3, f'longest shot {max(D):.2f} s <= 3.3')
chk(1.05 <= med <= 1.25, f'median shot {med:.2f} s in 1.05-1.25 (refs 1.07-1.30)')
chk(0.65 <= q(.1) <= 0.85 and 1.5 <= q(.9) <= 1.9, f'p10 / p90 {q(.1):.2f} / {q(.9):.2f} (refs 0.70-0.80 / 1.58-1.93)', False)
u08 = sum(d < 0.8 for d in D) / N; o2 = sum(d >= 2 for d in D) / N
chk(0.08 <= u08 <= 0.22, f'shots < 0.8 s: {u08:.0%} (refs 8-21%)', False)
chk(o2 <= 0.06, f'shots >= 2.0 s: {o2:.0%} (<= 6%)')
hook = [r['d'] for r in rows if r['t0'] < 12]
chk(st.median(hook) <= 0.95, f'hook median (first 12 s) {st.median(hook):.2f} s <= 0.95', False)
cuts = [r['t0'] for r in rows[1:]]
win = [sum(1 for c in cuts if w <= c < w + 10) for w in range(0, int(TOTAL) - 9)]
chk(min(win) >= 6 and max(win) <= 11, f'cuts per 10 s window: {min(win)}-{max(win)} (6-11), mean {len(cuts) / TOTAL * 10:.1f} (target 8-9)')
cls = lambda *c: [r for r in rows if r['cls'] in c]
sh = lambda *c: len(cls(*c)) / N
creep = sh('creep', 'insert'); chk(0.45 <= creep <= 0.55, f'creep (push .05-.10 incl. inserts and OTS) {creep:.0%} (45-55%)')
chk(0.15 <= sh('npush') <= 0.20, f'narrative push {sh("npush"):.0%} (15-20%)', False)
big = cls('dolly', 'bigpull', 'scale'); chk(6 <= len(big) <= 8, f'big moves (dolly / crane / big pull / scale) {len(big)} (6-8)')
bp = cls('bigpull', 'scale'); chk(2 <= len(bp) <= 4, f'big pulls {len(bp)} (2-3, plus the creature scale)', False)
arcs = cls('arc'); signs = [1 if re.search(r'pan:\s*\+', r['cam']) else -1 for r in arcs]
chk(sh('arc') <= 0.20, f'arcs {sh("arc"):.0%} (<= 20%)'); chk(all(a != b for a, b in zip(signs, signs[1:])), 'arc signs alternate (+ - + -)')
chk(0.08 <= sh('follow') <= 0.15, f'follow / truck / lead {sh("follow"):.0%} (10-15%)', False)
chk(sh('orbit') + 0.0 <= 0.08, f'overheads (orbit) {sh("orbit"):.0%} (<= 8%; plus crane overheads)')
chk(sh('static') <= 0.05, f'static {sh("static"):.0%} (<= 5%)')
pulls = cls('pull', 'bigpull'); chk(0.08 <= len(pulls) / N <= 0.25, f'pulls (pull + crane / big pull) {len(pulls) / N:.0%} (8-25%)', False)
K = [r for r in rows if 'K' in r['fl']]; chk(len(K) <= N / 8, f'key-MCU lens 55: {len(K)} shots (<= 1 in 8 = {N // 8})')
Sh = [r for r in rows if 'S' in r['fl']]; chk(len(Sh) <= 3, f'shake shots {len(Sh)} (1-3, peril only)')
chk(sum('fly' in r['cam'] for r in rows) <= 1, 'eased fly <= 1')
roll = [r for r in rows if 'roll' in r['cam'] and r['cls'] != 'arc']; chk(not roll, 'no roll outside an arc')
mov = sum('M' in r['fl'] for r in rows) / N; chk(mov >= 0.5, f'shots with visible in-frame motion {mov:.0%} (>= 50%; refs 48-72%)')
ins = sh('insert'); chk(0.06 <= ins <= 0.14, f'inserts {ins:.0%} (~10%)', False)
tx = sum('T' in r['fl'] for r in rows); chk(tx <= 4, f'text inserts {tx} (<= 4)')
hero = sum('H' in r['fl'] for r in rows) / N; rep.append(f'INFO Daniel in frame in {hero:.0%} of shots')
# faces on every beat: a shot that names a face change ('->', 'on "') or a quote flap needs F (3/4-front, MS or closer)
quoted = {i + 1 for i, l in enumerate(T['lines']) if '"' in l}
bad = [r['i'] for r in rows if (('->' in r['faces'] or 'flaps' in r['faces'] or ' on "' in r['faces']) and 'F' not in r['fl'])]
chk(not bad, f'every face change / flap is on a 3/4-front MS-or-closer shot (bad: {bad})')
qmiss = [l for l in quoted if not any(r['ln'] == l and 'flaps' in r['faces'] for r in rows)]
chk(not qmiss, f'every quoted line has a speaker shot with flaps (missing: {qmiss})')
lines_cov = {r['ln'] for r in rows}; chk(lines_cov == set(range(1, 60)), 'all 59 lines covered')
# line starts open on a new shot
starts = sum(1 for l in range(2, 60) if any(r['ln'] == l and abs(r['t0'] - (TL[l - 1]['words'][0]['s'] - LEAD)) < 1e-6 for r in rows))
chk(starts == 58, f'every line opens on a new shot ({starts}/58)')
loc = {}
for r in rows: k = r['set'].split('-')[0]; loc[k] = loc.get(k, 0) + r['d']
for k, v in sorted(loc.items(), key=lambda x: -x[1]): chk(v / TOTAL <= 0.25, f'location {k}: {v:.1f} s = {v / TOTAL:.0%} (<= 25%)')
chk(4 <= len(loc) <= 7, f'{len(loc)} locations (4-6 + the town aerial)', False)
json.dump(rows, open(os.path.join(os.path.dirname(__file__), 'rows.json'), 'w'), indent=1)
print(f'{N} shots, total {TOTAL}')
print('\n'.join(rep)); print('errors', len(errs), 'warnings', len(warns))
