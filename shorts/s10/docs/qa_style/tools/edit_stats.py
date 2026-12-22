# editing + framing stats from dump.json (engine cut list + dense head pass) and build/timing.json
import json, sys, statistics as st, re
D = json.load(open(sys.argv[1])); T = json.load(open('/home/user/j/shorts/s10/build/timing.json'))
TOTAL = D['TOTAL']; cuts = D['CUTS']
ct = [c['t'] for c in cuts]; b = [0] + ct + [TOTAL]
dur = [b[i+1]-b[i] for i in range(len(b)-1)]
shots = [{'i': i+1, 'start': b[i], 'end': b[i+1], 'dur': dur[i]} for i in range(len(dur))]
json.dump(shots, open(sys.argv[2], 'w'))
q = lambda xs, p: sorted(xs)[min(len(xs)-1, int(p*len(xs)))]
print(f"total {TOTAL:.2f}  shots {len(dur)}  mean {st.mean(dur):.2f} median {st.median(dur):.2f} p10 {q(dur,.1):.2f} p90 {q(dur,.9):.2f} max {max(dur):.2f}  >=3.97 s: {sum(d>=3.97 for d in dur)}  cuts/s {len(ct)/TOTAL:.3f}")
dis = [c for c in cuts if c.get('dis')]
print('dissolves', len(dis), [(round(c['t'],2), c['dis']) for c in dis])
# words / sentences
words = []
for ln in T['timing']:
    for w in ln['words']: words.append(dict(w, line=ln['i']))
sent_start = [True] + [bool(re.search(r'[.!?]["”\']?$', words[k-1]['w'])) for k in range(1, len(words))]
sents = []; cur = None
for k, w in enumerate(words):
    if sent_start[k]: cur = {'s': w['s'], 'pe': words[k-1]['e'] if k else 0, 'words': []}; sents.append(cur)
    cur['words'].append(w); cur['e'] = w['e']
on_sent = 0; on_word = 0; mid = []; offs = []
for c in ct:
    k = min(range(len(words)), key=lambda j: abs(words[j]['s'] - c)); offs.append(c - words[k]['s'])
    if abs(c - words[k]['s']) <= 0.1: on_word += 1
    # analyst rule: sentence start if a sentence's first word starts within [-0.15, +0.2] of the cut (cut up to +0.2 after onset) or cut in the gap before it
    ok = False
    for s in sents:
        prev_end = s['pe']
        if (prev_end - 0.05 <= c <= s['s'] + 0.2): ok = True; break
    if ok: on_sent += 1
    else: mid.append((round(c, 2), words[k]['w']))
inside = sum(1 for s in sents if any(s['s'] + 0.2 < c < s['e'] - 0.02 for c in ct))
print(f"cuts {len(ct)}: on a word onset (+-0.1 s) {on_word} = {100*on_word/len(ct):.0f} %  on a sentence start {on_sent} = {100*on_sent/len(ct):.0f} %  cut - nearest onset median {st.median(offs):+.3f}")
print(f"mid-sentence cuts: {mid}")
print(f"sentences {len(sents)}; with no cut inside {len(sents)-inside} = {100*(len(sents)-inside)/len(sents):.0f} %; sentences per shot {len(sents)/len(dur):.2f}")
lstart = [ln['start'] for ln in T['timing']]
lc = sum(1 for s in lstart[1:] if any(abs(c - s) < 0.3 for c in ct))
print(f"line starts with a cut: {lc}/{len(lstart)-1}")
# heads (largest unoccluded live head per sample)
H = []; none = 0
for sm in D['samp']:
    hs = [c['head'] for c in sm['chars'] if not c['occ'] and c['dist'] < 60]
    if hs: H.append(max(hs))
    else: none += 1
n = len(D['samp'])
print(f"head samples {n}: no live head {100*none/n:.0f} %  median {100*st.median(H):.1f} %  p25 {100*q(H,.25):.1f} p75 {100*q(H,.75):.1f} p90 {100*q(H,.9):.1f}  like-for-like (>=4 %) median {100*st.median([h for h in H if h>=0.04]):.1f} %")
cls = [('WS<3.5', 0, .035), ('FS', .035, .07), ('MS', .07, .13), ('MCU', .13, .22), ('CU', .22, .38), ('ECU', .38, 9)]
print('runtime mix: none %.0f %% ' % (100*none/n) + '  '.join(f"{k} {100*sum(lo<=h<hi for h in H)/n:.1f} %" for k, lo, hi in cls))
