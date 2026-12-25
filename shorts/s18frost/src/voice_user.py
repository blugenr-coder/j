# Builds the narration from the USER's own recording, cut down to the condensed script.
# In:  build/user/src.wav (their recording), build/user/tr.json (Whisper words), build/user/cuts.json (src/cut_user_voice.py)
#      lines without a cut fall back to the Piper placeholder lines build/lines/pNN.wav (+ their word times)
#      s15: build/user/partial.json ({line: {user, missing}}, from cut_user_voice.py) = a line the recording stops inside
#      (line 41: "But only toward each other." was NOT recorded). That line is the user's audio for the recorded part, then
#      PART_GAP s, then ONLY the missing words cut from the Piper placeholder build/lines/pNN.wav: marked in timing.json as
#      'placeholder_tail' (TO BE REPLACED when the user sends the missing words; docs/VOICE_15.md).
# Out: build/user/voice.wav, build/user/timing.json (same format as build/timing.json)
import json, subprocess, os, re
import numpy as np, soundfile as sf
D = 'build/user'; SR = 44100
src, sr0 = sf.read(f'{D}/src.wav'); assert sr0 == SR
TR = [(s, e, w.strip()) for seg in json.load(open(f'{D}/tr.json')) for (s, e, w) in seg['w']]
CUTS = json.load(open(f'{D}/cuts.json'))
PARTIAL = {int(k): v for k, v in (json.load(open(f'{D}/partial.json')) if os.path.exists(f'{D}/partial.json') else {}).items()}
PART_GAP = 0.36  # the same sentence pause the Piper placeholder uses (voice_draft.py SENT)
old = json.load(open('build/timing.json'))
LINE_GAP, LEAD = 0.18, 0.15
PAUSE = {int(k): v for k, v in json.load(open('pauses.json')).items() if k.isdigit()}
IN_MAX = 0.45  # longest pause kept inside a line (the speaker's own pause, trimmed to this)
TEMPO = float(os.environ.get('TEMPO', '1.0'))  # speed-up, pitch kept (atempo); 1.05 for slow human reads
# speech/silence from the signal: 10 ms RMS frames, silent = 30 dB under the loud speech level
HOP = int(0.01 * SR); env = np.sqrt(np.convolve(src ** 2, np.ones(HOP) / HOP, 'same')[::HOP] + 1e-12)
dB = 20 * np.log10(env); THR = np.percentile(dB, 95) - 30
def snap(t0, d, reach=0.45, need=0.05, fail=None):
    # walk from t0 in direction d until 'need' seconds of continuous silence are found; cut in the middle of that silence
    i = int(t0 / 0.01); run = 0; lim = int(reach / 0.01)
    for k in range(lim):
        j = i + d * k
        if j < 0 or j >= len(dB): break
        run = run + 1 if dB[j] < THR else 0
        if run >= int(need / 0.01): return (j - d * run // 2) * 0.01
    return t0 + d * 0.05 if fail is None else fail
def fade(x, n=int(0.012 * SR)):
    x = x.copy(); r = np.linspace(0, 1, n); x[:n] *= r; x[-n:] *= r[::-1]; return x
out = [np.zeros(int(LEAD * SR))]; t = LEAD; timing = []; CP = []
for i in range(len(old['timing'])):
    start = t; words = []
    rngs = CUTS[i] if i < len(CUTS) else []
    if rngs:
        for k, (a, b, _) in enumerate(rngs):
            # snap to real silence, but never swallow a whole neighbouring (unwanted) word:
            # Whisper often stretches word ends, so only the neighbour's START/END are trusted here
            prv = [w for w in TR if w[1] <= a + 0.005 and w[0] < a - 0.005]; nxt = [w for w in TR if w[0] >= b - 0.005 and w[1] > b + 0.005]
            a0 = snap(a, -1); b0 = snap(b, +1)
            # s15: a 50 ms gap is often only a stop closure INSIDE a word ("back" = ba..k, "blue" = b..lue): end the line at the
            # first 100 ms silence instead when there is one before the next word (keeps the "k" release), and never start a
            # line before the end of the word before it (the 50 ms snap backwards landed inside "back."/"blue." and the next
            # line opened on a repeat of it: heard as "back. Back." / "blue. Blue." in the s15 listen check)
            b1 = snap(b, +1, need=0.1, fail=False)
            if b1 is not False and b0 < b1 < b + 0.3 and (not nxt or b1 < nxt[0][1] - 0.15): b0 = b1  # Whisper stretches the next word's START back over the gap: trust its end
            if prv and a0 < prv[-1][1]:
                a1 = snap(prv[-1][1], +1, need=0.1, fail=False)
                a0 = a1 if a1 is not False and a1 < a + 0.3 else max(a0, prv[-1][1])
            # no silence before the start because Whisper glued this line's first word onto the previous word's end
            # ("lift. Me?", "two. It"): the real gap is just AFTER a, so cut there, or the line opens on the previous word's tail
            w1 = next((w for w in TR if w[0] >= a - 0.01), None)
            if snap(a, -1, fail=False) is False and w1:
                f = snap(a, +1, fail=False)
                if f is not False and f < w1[1] - 0.1: a0 = f
            quiet = lambda t0, t1: (int(t0 / 0.01) + int(np.argmin(dB[int(t0 / 0.01):max(int(t0 / 0.01) + 1, int(t1 / 0.01))]))) * 0.01
            # no clean silence before the next/previous word (the voice runs lines together): cut at the quietest 10 ms between them
            if prv and a0 <= prv[-1][0] + 0.05: a0 = quiet(max(prv[-1][1] - 0.05, a - 0.45), a)
            if nxt and b0 >= nxt[0][1] - 0.05: b0 = quiet(b, min(nxt[0][0] + 0.05, b + 0.45))
            seg = fade(src[int(a0 * SR):int(b0 * SR)]); out.append(seg); CP.append((i, round(a0, 3), round(b0, 3)))
            for (s, e, w) in TR:
                if a - 0.01 <= s and e <= b + 0.01:
                    # merge whisper's split "p" ".m." tokens
                    if words and re.fullmatch(r"\.?m\.?[,.]?", w) and words[-1]['w'].lower() == 'p': words[-1]['w'] = 'PM'; words[-1]['e'] = round(t + e - a0, 3); continue
                    words.append({'w': w, 's': round(t + max(s, a0) - a0, 3), 'e': round(t + e - a0, 3)})
            t += len(seg) / SR
            if k < len(rngs) - 1:
                g = min(IN_MAX, max(0.1, rngs[k + 1][0] - b - 0.08))
                if i == 37 and k == len(rngs) - 2: g = max(g, 1.2)  # s18: the held beat on the cherry before the whispered "don't move."
                out.append(np.zeros(int(g * SR))); t += g
        src_kind = 'user'
        if i in PARTIAL:  # the recording stops inside this line: the missing words from the Piper placeholder (TO BE REPLACED)
            miss = PARTIAL[i]['missing']; nm = len(miss.split())
            x, s2 = sf.read(f'build/lines/p{i:02d}.wav'); assert s2 == SR
            o = old['timing'][i]; ow = o['words'][-nm:]
            assert ' '.join(w['w'] for w in ow).lower().strip('.') == miss.lower().strip('.'), (ow, miss)
            c0 = max(0.0, ow[0]['s'] - o['start'] - 0.02)  # Piper's own sentence join is exact silence: cut just before
            out.append(np.zeros(int(PART_GAP * SR))); t += PART_GAP; ts = t
            seg = fade(x[int(c0 * SR):]); out.append(seg)
            words += [{'w': w['w'], 's': round(t + w['s'] - o['start'] - c0, 3), 'e': round(t + w['e'] - o['start'] - c0, 3)} for w in ow]
            t += len(seg) / SR
            tail = {'text': miss, 's': round(ts, 3), 'e': round(t, 3), 'word0': len(words) - nm, 'src': 'piper_placeholder',
                    'note': 'NOT RECORDED by the user: Piper placeholder, TO BE REPLACED when the user sends these words'}
    else:  # placeholder: previous edge-tts line
        x, s2 = sf.read(f'build/lines/p{i:02d}.wav'); assert s2 == SR
        o = old['timing'][i]; out.append(x)
        words = [{'w': w['w'], 's': round(t + w['s'] - o['start'], 3), 'e': round(t + w['e'] - o['start'], 3)} for w in o['words']]
        t += len(x) / SR; src_kind = 'placeholder'
    timing.append({'i': i, 'start': round(start, 3), 'end': round(t, 3), 'words': words, 'src': src_kind})
    if src_kind == 'user' and i in PARTIAL: timing[-1]['placeholder_tail'] = tail
    g = PAUSE.get(i, LINE_GAP); out.append(np.zeros(int(g * SR))); t += g
y = np.concatenate(out).astype(np.float32)
sf.write(f'{D}/raw.wav', y, SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{D}/raw.wav', '-af', f'atempo={TEMPO},highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-15:TP=-1.5', '-ar', str(SR), '-ac', '1', f'{D}/voice.wav'], check=True)
for tm in timing:  # timings follow the speed-up
    tm['start'] = round(tm['start'] / TEMPO, 3); tm['end'] = round(tm['end'] / TEMPO, 3)
    for w in tm['words']: w['s'] = round(w['s'] / TEMPO, 3); w['e'] = round(w['e'] / TEMPO, 3)
    if 'placeholder_tail' in tm: pt = tm['placeholder_tail']; pt['s'] = round(pt['s'] / TEMPO, 3); pt['e'] = round(pt['e'] / TEMPO, 3)
t /= TEMPO
for tm in timing:  # Whisper sometimes doubles a word ("Sophie. Sophie."): keep one for the captions
    tm['words'] = [w for k, w in enumerate(tm['words']) if not (k and re.sub(r'\W', '', w['w']).lower() == re.sub(r'\W', '', tm['words'][k - 1]['w']).lower() and w['s'] - tm['words'][k - 1]['e'] < 0.05 and w['w'].lower().startswith('sophie'))]
lines = [' '.join(w['w'] for w in tm['words']) for tm in timing]
json.dump({'lines': lines, 'timing': timing, 'total': round(t + 0.8, 3)}, open(f'{D}/timing.json', 'w'), indent=1)
print('total %.1fs  user lines %d  placeholder lines %d' % (t, sum(x['src'] == 'user' for x in timing), sum(x['src'] != 'user' for x in timing)))
for x in timing:
    if 'placeholder_tail' in x: print('  line %d: user audio + PIPER PLACEHOLDER TAIL %.2f-%.2fs %r (TO BE REPLACED)' % (x['i'], x['placeholder_tail']['s'], x['placeholder_tail']['e'], x['placeholder_tail']['text']))
json.dump(CP, open('build/user/cutpoints.json', 'w'))
