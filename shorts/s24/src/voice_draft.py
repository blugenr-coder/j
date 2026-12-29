# PLACEHOLDER narration for s23 ("Never Look Back", video #23): the Piper draft voice until the user
# records theirs (docs/VOICE_23.md), and the fallback/base build/timing.json for src/voice_user.py (stories/r12/s23/lines.json).
# (forked from s22stand's: the header, NAMES, the Whisper name prompt, "Mr." kept inside its sentence, and ALL-CAPS
#  contractions ("DON'T") read as one word changed for #23)
# Forked from s17's voice_draft.py (s15's + WHISPER_X); only this header, NAMES and the Whisper name prompt changed.
# Re-paced to the r8 reference (refs/r8/STYLE_REF8.md 2.5: ~194 wpm, 0.36 s after sentences, 0.34 s after commas); target
# ~200-215 wpm overall with Piper's own speed (length_scale LS), no atempo:
#   * Piper (voices/en_US-ryan-high.onnx, local, offline) reads each sentence of a line on its own (Piper splits a text into
#     sentences and reads them one by one anyway, so the tune is the same). Runs of short sentences ("Pillow. Backpack. Shoe.
#     Shoe.") are read as one comma list at LS*SHORT_X, because Piper swallows a word read alone ("Shoe." -> "duh");
#   * the sentences of a line are joined with SENT s (0.36) of silence, the lines with GAP s (0.36) + the story's dramatic
#     pauses.json kept as the same EXTRA over the base gap (pauses.json was written over a 0.18 s base: gap = GAP + (p - 0.18));
#   * every word gets a time from faster-whisper small.en (cached, offline: HF_HUB_OFFLINE=1), src/align_words.py swaps in the
#     SCRIPT's spelling; each comma (also ; :) gets COMMA s (0.30): the silence Piper left there is found in the audio and cut
#     to length in its middle; where Piper left none, the sentence is read again as two pieces split at that comma (Piper reads
#     "...pizza boxes," alone with the same rising comma tune; short pieces at LS*PIECE_X) and joined with exactly COMMA s;
#     the list commas inside a short-sentence list are cut to SENT s the same way. Word times are snapped to every pause.
# Out: build/voice.wav + build/timing.json  ({lines, timing: [{i, start, end, words: [{w, s, e}], src: 'piper'}], total}),
#      the same format as boat2's (the user's cut voice) and as src/voice_user.py writes. Caches in build/lines/cache.
# Usage (from the project root): python3 src/voice_draft.py
#        (s23 placeholder: see docs/VOICE_23.md for the knobs used; WHISPER_X=1.06 on the [whispers] lines)
#        (LS=0.55 SHORT_X=1.3 PIECE_X=1.35 SENT=0.36 COMMA=0.30 GAP=0.36 TEMPO=1.0 to change the pace)
import hashlib, json, os, re, subprocess, sys
import numpy as np, soundfile as sf
os.environ.setdefault('HF_HUB_OFFLINE', '1')
SR = 44100; LEAD = 0.15; TAIL = 0.6  # TAIL: timing total = end of the voice + TAIL (the engine adds 1.6 s)
OLD_GAP = 0.18                       # the base gap pauses.json was authored over
E = lambda k, d: float(os.environ.get(k, d))
LS, SHORT_X, PIECE_X, TEMPO = E('LS', 0.55), E('SHORT_X', 1.3), E('PIECE_X', 1.35), E('TEMPO', 1.0)
GAP, SENT, COMMA = E('GAP', 0.36), E('SENT', 0.36), E('COMMA', 0.30)
LINES = json.load(open('lines.json'))
PAUSE = {int(k): v for k, v in json.load(open('pauses.json')).items() if k.isdigit()}
def gap_after(i): return GAP + max(0.0, PAUSE[i] - OLD_GAP) if i in PAUSE else GAP
D = 'build/lines'; C = f'{D}/cache'; os.makedirs(C, exist_ok=True)

def sh(*a): subprocess.run(a, check=True, capture_output=True)
def sentences(line):  # split after . ! ? (and a closing quote), before the next word
    # s23: never split after "Mr." ("Mr. Pike")
    return [s for s in re.split(r'(?<!Mr\.)(?:(?<=[.!?])|(?<=[.!?]["\u201d]))\s+', line.strip()) if s]
def nwords(s): return len(s.split())
NAMES = ('Mia', 'Daniel', 'Zoe', 'Peter', 'Pike', 'Mr', 'Mom', 'Grandpa', 'Parrot', 'Bakery')
def units(line):
    """Piper swallows a sentence of one or two words read alone ("Shoe." -> "duh", "Jump." -> "yeah", "MIA!" -> "the"), but reads
    the same words well inside a comma list. So: a run of >= 2 short sentences (<= 2 words) is read as ONE comma list
    ("Pillow, backpack, shoe, shoe."), a lone one-word sentence is read on the end of the sentence before it (or the start of
    the one after); the list commas are cut back to SENT s afterwards. Returns [(piper text, [script sentences])]."""
    ss = sentences(line); g = []
    for sn in ss:
        if g and nwords(sn) <= 2 and all(nwords(x) <= 2 for x in g[-1]): g[-1].append(sn)
        else: g.append([sn])
    out = []
    for grp in g:  # a lone one-word sentence: onto its neighbour
        if len(grp) == 1 and nwords(grp[0]) == 1 and (out or len(g) > 1):
            if out: out[-1].append(grp[0]); continue
        out.append(grp)
    if len(out) > 1 and len(out[0]) == 1 and nwords(out[0][0]) == 1: out[1:2] = [out[0] + out[1]]; out = out[1:]
    def spoken(grp):
        t = []
        for k, sn in enumerate(grp):
            # ALL CAPS shouts: the same words, read as words (names keep their capital)
            sn = re.sub(r"\bI'M\b", "I'm", sn)  # s22: "I'M SCARED TOO!" (the shouted contraction, read as a word)
            sn = re.sub(r"\b[A-Z]+'[A-Z]+\b", lambda m: m[0].lower(), sn)  # s23: "DON'T TURN" -> "don't" (one word, not "don'T")
            sn = re.sub(r'\b[A-Z]{2,}\b', lambda m: m[0].capitalize() if m[0].capitalize() in NAMES else m[0].lower(), sn)
            q = len(sn) - len(sn.lstrip('"\u201c'))
            if k and not re.match(r"(I\b|I'|%s)" % '|'.join(NAMES), sn[q:]): sn = sn[:q] + sn[q].lower() + sn[q + 1:]
            if not k: sn = sn[:q] + sn[q].upper() + sn[q + 1:]
            if k < len(grp) - 1: sn = re.sub(r'[.!?](["\u201d]?)$', r',\1', sn)
            t.append(sn)
        return ' '.join(t)
    return [(spoken(grp), grp) for grp in out]
def pieces(line, split=frozenset()):
    """The units of a line, cut further after the script words (global index in the line) in `split`, if both sides keep
    >= 2 words. Returns [(piper text, length_scale factor, kind of the join after it: 'comma' | 'sent')]."""
    out, g0 = [], 0
    for text, grp in units(line):
        short = all(nwords(x) <= 2 for x in grp); toks = text.split(); cut = [0]
        for k in range(len(toks) - 1):
            if g0 + k in split and k + 1 - cut[-1] >= 2 and len(toks) - k - 1 >= 2: cut.append(k + 1)
        cut.append(len(toks))
        for a, b in zip(cut, cut[1:]):
            piece = ' '.join(toks[a:b])
            f = SHORT_X if short else PIECE_X if len(cut) > 2 and b - a <= 3 else 1.0
            out.append((piece, f, 'sent' if b == len(toks) else 'comma'))
        g0 += len(toks)
    return out
def splittable(line, k):  # can pieces() split after word k?
    return len(pieces(line, frozenset([k]))) > len(pieces(line))
# 1. Piper per unit (cached by text + speed), trimmed, 44.1 kHz mono, optional tempo
TR = '-45dB'
def unit_audio(text, f):
    ls = LS * f
    key = hashlib.md5(f'{text}|{ls:.4f}|{TEMPO:.4f}'.encode()).hexdigest()[:12]
    raw, trm = f'{C}/{key}_raw.wav', f'{C}/{key}.wav'
    if not os.path.exists(trm):
        subprocess.run(['piper', '-m', 'voices/en_US-ryan-high.onnx', '-f', raw, '--length_scale', f'{ls:.4f}'],
                       input=text.encode(), check=True, capture_output=True)
        af = (f'silenceremove=start_periods=1:start_threshold={TR},areverse,silenceremove=start_periods=1:start_threshold={TR},areverse,'
              f'aresample={SR}' + (f',atempo={TEMPO:.4f}' if abs(TEMPO - 1) > 1e-4 else ''))
        sh('ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', af, '-ar', str(SR), '-ac', '1', trm); os.remove(raw)
    return key, trm
# 2. word times per unit: faster-whisper (offline), cached next to the audio
_m = None
def unit_words(key, wav, text):
    js = f'{C}/{key}.json'
    if os.path.exists(js): return json.load(open(js))
    x, _ = sf.read(wav, dtype='float32'); d = len(x) / SR
    if nwords(text) == 1: ws = [{'w': text, 's': 0.0, 'e': round(d, 3)}]  # one word: the whole clip
    else:
        global _m
        if _m is None:
            from faster_whisper import WhisperModel
            _m = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=2)
        pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
        pcm = np.concatenate([np.zeros(4000, np.float32), np.frombuffer(pcm, np.float32), np.zeros(4000, np.float32)])  # 0.25 s pads
        segs, _ = _m.transcribe(pcm, word_timestamps=True, beam_size=5, vad_filter=False,
                                initial_prompt="Daniel, Mia, Zoe, Mr. Pike, Peter, Grandpa, the Parrot, the church steeple. Clang. Whoosh. Got it! Zoe, dinner! Mia, cookies! Daniel, help! Bakery. Mailbox. Don't turn sign. A drain cover.")
        ws = [{'w': w.word.strip(), 's': round(min(max(0, w.start - 0.25), d), 3), 'e': round(min(max(0, w.end - 0.25), d), 3)}
              for s in segs for w in s.words]
    json.dump(ws, open(js, 'w')); return ws
# 3. each line: its pieces joined with SENT / COMMA, light compression + loudness like voice_user.py, then the script's words
HOP = 220 / SR  # 5 ms hop, exactly 220 samples (frame f starts at sample f*220)
def env_db(x):  # 20 ms RMS every 5 ms, dB re the line's peak RMS
    r = np.array([np.sqrt(np.mean(x[k:k + 882] ** 2) + 1e-12) for k in range(0, max(1, len(x) - 882), 220)])
    return 20 * np.log10(r / r.max())
def kind(tok):
    t = tok.rstrip('"\'\u201d)')
    if t in ('Mr.', 'mr.', 'Mr', 'mr'): return None  # s23: "Mr. Pike" is no sentence end
    return 'sent' if re.search(r'[.!?]$', t) else 'comma' if re.search(r'[,;:]$', t) else None
def pause_at(db, ws, k):
    """The longest silence (< -40 dB) between the middle of word k and the middle of word k+1 (Whisper stretches a word over
    the pause next to it): (first frame, end frame), or None if shorter than 20 ms."""
    nf = len(db); lo = max(0, int((ws[k]['s'] + ws[k]['e']) / 2 / HOP)); hi = min(nf, int((ws[k + 1]['s'] + ws[k + 1]['e']) / 2 / HOP) + 1)
    if hi <= lo: lo, hi = max(0, lo - 20), min(nf, lo + 20)
    best, run, b0 = (0, 0), 0, 0
    for f, q in enumerate(db[lo:hi] < -40):
        if q:
            if run == 0: b0 = f
            run += 1
            if run > best[1] - best[0]: best = (b0, f + 1)
        else: run = 0
    return (lo + best[0], lo + best[1]) if best[1] - best[0] >= 4 else None
# s17: the [whispers] lines (tags.json) read a little slower (WHISPER_X x the length scale)
WHISPER_X = E('WHISPER_X', 1.06)
try: TAGS = json.load(open('tags.json'))['tags']
except Exception: TAGS = []
def build_line(i, split):
    parts, ws, t, jn, prev, nw_line = [], [], 0.0, {}, None, 0
    fx = WHISPER_X if i < len(TAGS) and TAGS[i] == 'whispers' else 1.0
    for text, f, after in pieces(LINES[i], split):
        key, wav = unit_audio(text, f * fx); x, _ = sf.read(wav, dtype='float32')
        if prev:  # exact pause between two pieces, after word nw_line-1 (piece words == script words, only case/punctuation differ)
            g = SENT if prev == 'sent' else COMMA
            parts.append(np.zeros(int(g * SR), np.float32)); jn[nw_line - 1] = (t, t + g); t += g
        nw_line += nwords(text)
        ws += [{'w': w['w'], 's': round(t + w['s'], 3), 'e': round(t + w['e'], 3)} for w in unit_words(key, wav, text)]
        parts.append(x); t += len(x) / SR; prev = after
    sf.write(f'{D}/j{i:02d}.wav', np.concatenate(parts), SR)
    sh('ffmpeg', '-y', '-v', 'error', '-i', f'{D}/j{i:02d}.wav', '-af', 'highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-15:TP=-1.5',
       '-ar', str(SR), '-ac', '1', f'{D}/q{i:02d}.wav')
    return {'i': i, 'start': 0.0, 'end': round(t, 3), 'words': ws, 'src': 'piper'}, jn
LT = f'{D}/local_timing.json'
def align(loc):
    json.dump({'lines': LINES, 'timing': loc, 'total': 0}, open(LT, 'w'), indent=1)
    subprocess.run([sys.executable, 'src/align_words.py', LT], check=True)
    return json.load(open(LT))['timing']
splits = [frozenset()] * len(LINES)
built = [build_line(i, splits[i]) for i in range(len(LINES))]
loc = align([b[0] for b in built]); joins = [b[1] for b in built]
# 3b. commas where Piper left no pause: read that sentence again as two pieces split there
redo = []
for i, tm in enumerate(loc):
    x, _ = sf.read(f'{D}/q{i:02d}.wav', dtype='float32'); db = env_db(x); ws = tm['words']
    add = {k for k in range(len(ws) - 1) if kind(ws[k]['w']) == 'comma' and k not in joins[i]
           and pause_at(db, ws, k) is None and splittable(LINES[i], k)}
    if add: splits[i] = splits[i] | add; redo.append(i)
if redo:
    print('read again in pieces (no pause at a comma):', [(i, sorted(splits[i])) for i in redo])
    for i in redo: built[i] = build_line(i, splits[i])
    loc = align([b[0] for b in built]); joins = [b[1] for b in built]
# 4. the pauses inside the pieces: re-cut the silence Piper left (or open one) to COMMA s (SENT s in a list); snap the words
stats = {'sent': 0, 'comma': 0, 'opened': []}
for i, tm in enumerate(loc):
    x, _ = sf.read(f'{D}/q{i:02d}.wav', dtype='float32'); ws = tm['words']; db = env_db(x); nf = len(db)
    spans = dict(joins[i])                        # pauses already exact (between pieces), by the word they follow
    for k in spans:
        if kind(ws[k]['w']) is None: sys.exit(f'line {i}: a piece join after "{ws[k]["w"]}", which has no punctuation')
    cut = {k: SENT if kind(ws[k]['w']) == 'sent' else COMMA for k in range(len(ws) - 1) if kind(ws[k]['w']) and k not in spans}
    stats['sent'] += sum(1 for k in range(len(ws) - 1) if kind(ws[k]['w']) == 'sent')
    stats['comma'] += sum(1 for k in range(len(ws) - 1) if kind(ws[k]['w']) == 'comma')
    stats['found'] = stats.get('found', 0) + len(cut)
    edits = []  # (sample a, sample b, k): replace x[a:b] (silence) by cut[k] s of silence after word k
    for k in sorted(cut):
        pz = pause_at(db, ws, k)
        if pz:   # >= 20 ms of silence; 5 ms of it kept each side
            a, b = pz[0] * 220 + 220, pz[1] * 220 + 440
        else:    # none and no split possible: open one at the quietest point near Whisper's boundary
            c = int((ws[k]['e'] + ws[k + 1]['s']) / 2 / HOP); l2, h2 = max(0, c - 12), min(nf, c + 13)
            a = b = (l2 + int(np.argmin(db[l2:h2]))) * 220 + 441; stats['opened'].append((i, ws[k]['w']))
        edits.append((min(a, len(x)), min(b, len(x)), k))
    for a, b, k in sorted(edits, reverse=True):
        n = int(cut[k] * SR); fd = int(0.004 * SR)
        if a == b and a > fd and a + fd < len(x):  # no silence there: short fades either side of the cut
            x[a - fd:a] *= np.linspace(1, 0, fd); x[a:a + fd] *= np.linspace(0, 1, fd)
        x = np.concatenate([x[:a], np.zeros(n, np.float32), x[b:]])
        ta, tb, dt = a / SR, b / SR, (n - (b - a)) / SR
        for w in ws:
            for key in ('s', 'e'):
                if w[key] >= tb: w[key] = round(w[key] + dt, 3)
                elif w[key] > ta: w[key] = round(ta if key == 'e' else ta + cut[k], 3)
        for kk in spans:
            if spans[kk][0] >= tb - 1e-6: spans[kk] = (spans[kk][0] + dt, spans[kk][1] + dt)
        spans[k] = (ta, ta + cut[k])
    # the pause IS the word boundary: word k ends where its pause starts, word k+1 starts where it ends
    for k in sorted(spans):
        p0, p1 = spans[k]
        if ws[k]['s'] >= p0 - 0.04: ws[k]['s'] = round(max(ws[k - 1]['e'] if k else 0.0, p0 - 0.15), 3)
        ws[k]['e'] = round(p0, 3); ws[k + 1]['s'] = round(p1, 3)
        if ws[k + 1]['e'] <= p1 + 0.04:
            nxt = ws[k + 2]['s'] if k + 2 < len(ws) else len(x) / SR
            ws[k + 1]['e'] = round(max(p1 + 0.04, min(p1 + 0.15, nxt)), 3)
    for k in range(len(ws)):  # keep every word inside the line and in order
        ws[k]['e'] = round(min(ws[k]['e'], len(x) / SR), 3); ws[k]['s'] = round(min(ws[k]['s'], ws[k]['e']), 3)
    tm['x'] = x
# 5. join: lead, line, gap/pause, line, ...
out = [np.zeros(int(LEAD * SR), np.float32)]; t = LEAD; timing = []
for i, tm in enumerate(loc):
    x = tm.pop('x'); d = len(x) / SR
    sf.write(f'{D}/p{i:02d}.wav', x, SR)
    timing.append({'i': i, 'start': round(t, 3), 'end': round(t + d, 3),
                   'words': [{'w': w['w'], 's': round(t + w['s'], 3), 'e': round(t + w['e'], 3)} for w in tm['words']], 'src': 'piper'})
    out.append(x); t += d
    g = gap_after(i) if i < len(loc) - 1 else 0.0
    out.append(np.zeros(int(g * SR), np.float32)); t += g
y = np.concatenate(out)
sf.write('build/voice.wav', y, SR)
T = {'lines': LINES, 'timing': timing, 'total': round(t + TAIL, 3)}
# 6. words whisper ran together (align_words squeezes a missed word to 0.05 s on top of its neighbour, e.g. "Me? I'm"):
#    share the pair's span by letters, so the caption shows both words
nfix = 0
for tm in T['timing']:
    ws = tm['words']
    for k in range(len(ws) - 1):
        a, b = ws[k], ws[k + 1]
        if a['e'] - a['s'] < 0.06 and b['s'] < a['e'] + 0.01 and b['e'] - a['s'] > 0.12:
            la, lb = len(re.sub(r'\W', '', a['w'])) or 1, len(re.sub(r'\W', '', b['w'])) or 1
            s0, e1 = a['s'], b['e']; mm = round(s0 + (e1 - s0) * la / (la + lb), 3)
            a['e'], b['s'] = mm, mm; nfix += 1
# 6b. (s23) a word squeezed to ~0 s while a real gap sits around it (line 5 "Mia": Whisper timed it 18.36-18.48 inside a
#     0.26 s gap, align_words left it 0 s long, so its caption never showed): it takes the gap
nfix0 = 0
for tm in T['timing']:
    ws = tm['words']
    for k, w in enumerate(ws):
        lo = ws[k - 1]['e'] if k else tm['start']; hi = ws[k + 1]['s'] if k + 1 < len(ws) else tm['end']
        if w['e'] - w['s'] < 0.03 and hi - lo >= 0.1: w['s'], w['e'] = round(lo + 0.01, 3), round(hi - 0.01, 3); nfix0 += 1
print('s23 zero-length words given their gap:', nfix0)
json.dump(T, open('build/timing.json', 'w'), indent=1)
nw = sum(nwords(l) for l in LINES); dur = len(y) / SR
print(f'LS {LS} (short x{SHORT_X}, pieces x{PIECE_X}) tempo {TEMPO}  voice {dur:.2f}s (total {T["total"]})  words {nw}  {nw / (dur - LEAD) * 60:.0f} wpm '
      f'over the voice  sentence ends {stats["sent"]}, commas {stats["comma"]}: {stats["sent"] + stats["comma"] - stats["found"]} exact '
      f'joins, {stats["found"]} re-cut in the audio ({len(stats["opened"])} opened where Piper left none: {stats["opened"]}), '
      f'run-together fixed {nfix}')
