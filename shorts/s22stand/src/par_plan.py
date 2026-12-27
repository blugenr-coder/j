# build/par_measure.json (src/par_measure.js) -> build/par_plan.json: K ranges of global frames with equal measured cost
# (warm ms per sample, outliers clamped to 2.5 x the 7-sample local median, cost per frame = linear interpolation).
#   python3 src/par_plan.py [K=3] [FPS=30] [IN=build/par_measure.json] [OUT=build/par_plan.json]
import json, math, sys, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
K = int(sys.argv[1]) if len(sys.argv) > 1 else 3
FPS = int(sys.argv[2]) if len(sys.argv) > 2 else 30
IN = sys.argv[3] if len(sys.argv) > 3 else 'build/par_measure.json'
OUT = sys.argv[4] if len(sys.argv) > 4 else 'build/par_plan.json'
M = json.load(open(IN)); TM = json.load(open('build/timing.json'))
# s19 verify (kept for s20): the engine's TOTAL = max(timing total, last word end + CAM.tail 1.7) (web/story/sets.js: the black + the 1 s end SCRAPE)
_lw = TM['timing'][-1]; total = max(TM['total'], (_lw['words'][-1]['e'] if _lw.get('words') else _lw['end']) + 1.7)
ts = sorted(float(k) for k in M['warm']); ws = [M['warm'][k] for k in sorted(M['warm'], key=float)]
cl = []; wc = []
for i, w in enumerate(ws):
    loc = sorted(ws[max(0, i - 3): i + 4]); med = loc[len(loc) // 2]
    if w > 2.5 * med: cl.append(ts[i]); w = 2.5 * med
    wc.append(w)
N = math.ceil(total * FPS)                       # the frame count render_par.js tiles
def cost(f):
    t = f / FPS
    if t <= ts[0]: return wc[0]
    if t >= ts[-1]: return wc[-1]
    j = max(i for i in range(len(ts)) if ts[i] <= t); u = (t - ts[j]) / (ts[j + 1] - ts[j]); return wc[j] * (1 - u) + wc[j + 1] * u
c = [cost(f) for f in range(N)]; C = sum(c)
def share(R): return [round(sum(c[a:b]) / C, 4) for a, b in R]
cuts, acc, k = [0], 0.0, 1
for f in range(N):
    acc += c[f]
    if k < K and acc >= C * k / K: cuts.append(f + 1); k += 1
cuts.append(N); R = [[cuts[i], cuts[i + 1]] for i in range(K)]
eq = [[i * math.ceil(N / K), min(N, (i + 1) * math.ceil(N / K))] for i in range(K)]
plan = {'project': 's22stand', 'W': 1080, 'H': 1920, 'FPS': FPS, 'total_s': total, 'frames': N, 'ranges': R, 'est_cost_share': share(R),
        'equal_thirds_would_be': {'ranges': eq, 'cost_share': share(eq)},
        'measured': {'res': '540x960', 'step_s': M.get('step_s', 2), 'samples': len(ts), 'clamped': cl,
                     'method': 'fresh page; each sample t: grab(t) first (first-visit cost, ignored), then the mean of the WARM grab(t+1/30), grab(t+2/30); warm outliers clamped to 2.5 x the local median (7-sample window); cost per frame = linear interpolation between samples',
                     'warm_ms': {str(int(t) if t == int(t) else t): w for t, w in zip(ts, ws)}, 'page_errors': M.get('page_errors'),
                     'load': f"load avg {M.get('load0', 0):.2f} -> {M.get('load1', 0):.2f}: relative cost, not absolute"},
        'rough_hours_per_worker_at_1080_if_4x': [round(sum(c[a:b]) * 4 / 3.6e6, 2) for a, b in R],
        'how': 'PAR_PLAN=build/par_plan.json node src/render_chunks.js 1080 1920 30 4 (resumable chunks; chunk 0 writes build/events.json) -> build/frames.mp4; then python3 src/audio.py build/events.json build/mix.wav + the build.sh mux'}
json.dump(plan, open(OUT, 'w'), indent=1)
print('frames', N, 'ranges', R, 'share', share(R), 'equal thirds share', share(eq), 'clamped', cl)
