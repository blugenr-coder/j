# Cut the user's narration recording to the script in lines.json (one entry per line).
# Usage (from build/user): python3 ../../src/cut_user_voice.py tr.json ../../lines.json
# Each line = list of phrases; each phrase is located in the Whisper word stream (in order)
# and the source range [first word start, last word end] is kept.
import json, re, sys
TR = sys.argv[1] if len(sys.argv) > 1 else 'tr.json'
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def say(n):  # 212 -> two hundred twelve (how the script spells numbers)
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('' if n % 10 == 0 else ' ' + ONES[n % 10])
    return ONES[n // 100] + ' hundred' + ('' if n % 100 == 0 else ' ' + say(n % 100))
def words_of(tok):  # one transcript/script token -> list of normalized words ("11:30" -> eleven thirty, "212" -> two hundred twelve)
    t = tok.lower().replace('$', '')
    m = re.fullmatch(r"\W*(\d{1,2})[:.](\d{2})\W*", t)
    if m: return [*say(int(m[1])).split(), *([] if m[2] == '00' else say(int(m[2])).split())]
    m = re.fullmatch(r"\W*(\d{1,3})\W*", t)
    if m: return say(int(m[1])).split()
    t = re.sub(r"[^a-z0-9']", '', t.replace('-', ' '))
    t = {'fen': 'fenn', 'mister': 'mr', 'bongs': 'bong'}.get(t, t)  # s16: Whisper spellings ("Mr. Fen", "Mister"); "chime 11" -> eleven via say()
    if t.endswith("'ve"): return [t[:-3], 'have']  # would've == would have
    return t.split() if ' ' in t else ([t] if t else [])
W = [(s, e, x) for seg in json.load(open(TR)) for (s, e, w) in seg['w'] for x in words_of(w.replace('-', ' ').strip())]
norm = lambda t: [x for tok in t.replace('-', ' ').split() for x in words_of(tok)]
# the script, one entry per line, each line kept as ONE range: the voice's own pauses inside a line stay
# untouched (splitting into sentences cut into words the voice runs together, e.g. "Go, run" -> chopped "Go")
LINES = [[l] for l in json.load(open(sys.argv[2] if len(sys.argv) > 2 else '../../lines.json'))]
LAUGH_LEAD = {31}
pos = 0; out = []
for li, phrases in enumerate(LINES):
    rngs = []
    for ph in phrases:
        q = norm(ph); n = len(q); best = None
        for i in range(pos, len(W) - n + 1):
            sc = sum(1 for k in range(n) if W[i + k][2] == q[k])
            if sc >= n * 0.8 and (best is None or sc > best[1]): best = (i, sc)
            if best and sc == n: break
        if not best: print('NOT FOUND', li, ph); continue
        i = best[0]; i0 = i
        # s16: the [laughs] tag before line 31 came out as a real "Ha ha!" in the recording: keep that laugh INSIDE line 31
        # (the line starts on the laugh; align_words keeps the script's words, so W(31,'Leo') etc. still land on the words)
        while li in LAUGH_LEAD and i0 > pos and W[i0 - 1][2] in ('ha', 'haha', 'hah'): i0 -= 1
        if i0 != i: print('line', li, 'starts on the laugh:', ' '.join(w[2] for w in W[i0:i]))
        rngs.append([W[i0][0], W[i + n - 1][1], ' '.join(w[2] for w in W[i0:i + n])]); pos = i + n
    out.append(rngs)
json.dump(out, open('cuts.json', 'w'), indent=0)
tot = sum(e - s for r in out for s, e, _ in r)
print('lines', len(out), 'speech kept %.1fs' % tot, ' + pauses ~%.1fs' % (0.12 * sum(len(r) for r in out) + 0.25 * len(out)))
