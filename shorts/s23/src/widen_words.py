"""Widen zero/near-zero-length words in build/timing.json (Whisper gives some words ~0 s).
Usage: python3 src/widen_words.py build/timing.json   (min 0.08 s; borrows from the gap before, then the next word)"""
import json, sys
P = sys.argv[1]; d = json.load(open(P))
for L in d['timing']:
    W = L['words']
    for k, w in enumerate(W):
        if w['e'] - w['s'] >= 0.08: continue
        pe = W[k-1]['e'] if k else L['start']; ns = W[k+1]['s'] if k + 1 < len(W) else L['end']
        w['s'] = round(max(pe, w['s'] - 0.22), 3)
        w['e'] = round(max(w['e'], min(ns, w['s'] + 0.18)), 3)
        if w['e'] - w['s'] < 0.08 and k + 1 < len(W):
            W[k+1]['s'] = round(min(W[k+1]['e'] - 0.06, w['s'] + 0.12), 3); w['e'] = W[k+1]['s']
        print('widened', L['i'], w)
json.dump(d, open(P, 'w'), indent=1)
