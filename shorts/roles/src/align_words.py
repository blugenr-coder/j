# Replace the transcript's words in a timing.json with the SCRIPT's words (lines.json), keeping the
# recorded times. Fixes Whisper spellings ("hands", "Peter's", "eleven thirty" -> "11:30,") so captions
# and the word-keyed cuts in web/scene.js match the script.  Usage: python3 src/align_words.py build/user/timing.json
import json, re, sys, difflib
P = sys.argv[1]
src = open('src/cut_user_voice.py').read(); ns = {'re': re}
exec(src[src.index('ONES ='):src.index('W = [(s, e, x)')], ns)
words_of = ns['words_of']
T = json.load(open(P)); L = json.load(open('lines.json'))
for i, tm in enumerate(T['timing']):
    toks = L[i].split(); sn = [(k, x) for k, t in enumerate(toks) for x in words_of(t.replace('-', ' ')) or [t]]
    wn = [(w, x) for w in tm['words'] for x in words_of(w['w'].replace('-', ' ').strip())]
    sm = difflib.SequenceMatcher(None, [x for _, x in sn], [x for _, x in wn], autojunk=False)
    t_of = [None] * len(sn)
    for tag, a0, a1, b0, b1 in sm.get_opcodes():
        if tag == 'equal' or (tag == 'replace' and a1 - a0 == b1 - b0):
            for k in range(a1 - a0): t_of[a0 + k] = (wn[b0 + k][0]['s'], wn[b0 + k][0]['e'])
        elif tag == 'replace':  # different sizes: spread the block's time evenly
            s0, e0 = wn[b0][0]['s'], wn[b1 - 1][0]['e']
            for k in range(a1 - a0): t_of[a0 + k] = (s0 + (e0 - s0) * k / (a1 - a0), s0 + (e0 - s0) * (k + 1) / (a1 - a0))
    out = []
    for k, tok in enumerate(toks):
        ts = [t_of[j] for j, (kk, _) in enumerate(sn) if kk == k and t_of[j]]
        out.append({'w': tok, 's': round(min(a for a, _ in ts), 3), 'e': round(max(b for _, b in ts), 3)} if ts else {'w': tok, 's': None, 'e': None})
    for k, o in enumerate(out):  # words the transcript missed: squeeze between neighbours
        if o['s'] is None:
            prv = next((p['e'] for p in reversed(out[:k]) if p['s'] is not None), tm['start'])
            nxt = next((p['s'] for p in out[k + 1:] if p['s'] is not None), tm['end'])
            o['s'] = round(prv, 3); o['e'] = round(max(prv + 0.05, nxt), 3)
    miss = [o['w'] for o, k in zip(out, range(len(out))) if not any(t_of[j] for j, (kk, _) in enumerate(sn) if kk == k)]
    if miss: print('line', i, 'not heard:', miss)
    tm['words'] = out
json.dump(T, open(P, 'w'), indent=1); print('aligned', len(T['timing']), 'lines')
