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
    if t.endswith("'ve"): return [t[:-3], 'have']  # would've == would have
    t = {'hick': 'hic', 'hik': 'hic', 'hawk': 'hark', 'harke': 'hark', 'hiccuped': 'hiccupped', 'hiccupt': 'hiccupped'}.get(t, t)  # s17: Whisper spellings
    if t == 'too': return ['two']  # s15: Whisper writes "Too short" for the whistle's "Two short" (lines 10, 21; the script has no "too")
    return t.split() if ' ' in t else ([t] if t else [])
W = [(s, e, x) for seg in json.load(open(TR)) for (s, e, w) in seg['w'] for x in words_of(w.replace('-', ' ').strip())]
norm = lambda t: [x for tok in t.replace('-', ' ').split() for x in words_of(tok)]
# the script, one entry per line, each line kept as ONE range: the voice's own pauses inside a line stay
# untouched (splitting into sentences cut into words the voice runs together, e.g. "Go, run" -> chopped "Go")
LINES = [[l] for l in json.load(open(sys.argv[2] if len(sys.argv) > 2 else '../../lines.json'))]
pos = 0; out = []; PARTIAL = {}
for li, phrases in enumerate(LINES):
    rngs = []
    for ph in phrases:
        q = norm(ph); n = len(q); best = None
        for i in range(pos, len(W) - n + 1):
            sc = sum(1 for k in range(n) if W[i + k][2] == q[k])
            if sc >= n * 0.8 and (best is None or sc > best[1]): best = (i, sc)
            if best and sc == n: break
        if not best:
            # s15: the recording may stop inside a line (line 41: the last sentence "But only toward each other." was not
            # recorded). Try the line's longest run of leading sentences; the rest is written to partial.json and
            # voice_user.py puts the Piper placeholder of ONLY those words after the user's part (TO BE REPLACED).
            ss = [x for x in re.split(r'(?:(?<=[.!?])|(?<=[.!?]["\u201d]))\s+', ph) if x]
            for m in range(len(ss) - 1, 0, -1):
                q = norm(' '.join(ss[:m])); n = len(q)
                for i in range(pos, len(W) - n + 1):
                    sc = sum(1 for k in range(n) if W[i + k][2] == q[k])
                    if sc >= n * 0.8 and (best is None or sc > best[1]): best = (i, sc)
                    if best and sc == n: break
                if best:
                    PARTIAL[li] = {'user': ' '.join(ss[:m]), 'missing': ' '.join(ss[m:])}
                    print('PARTIAL', li, 'recorded:', repr(' '.join(ss[:m])), ' MISSING (Piper placeholder):', repr(' '.join(ss[m:])))
                    break
        if not best: print('NOT FOUND', li, ph); continue
        i = best[0]; rngs.append([W[i][0], W[i + n - 1][1], ' '.join(w[2] for w in W[i:i + n])]); pos = i + n
    out.append(rngs)
json.dump(out, open('cuts.json', 'w'), indent=0)
json.dump(PARTIAL, open('partial.json', 'w'), indent=1)  # {line: {user, missing}}; {} when every line was recorded whole
tot = sum(e - s for r in out for s, e, _ in r)
print('lines', len(out), 'speech kept %.1fs' % tot, ' + pauses ~%.1fs' % (0.12 * sum(len(r) for r in out) + 0.25 * len(out)))
