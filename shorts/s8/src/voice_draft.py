# PLACEHOLDER narration for s8 ("Mia's Guards") until the user records it (stories/r4/c_6/ELEVENLABS.txt in ElevenLabs).
# Piper (voices/en_US-ryan-high.onnx, local, offline) reads each line of lines.json, the silence around each line is trimmed,
# one global atempo brings the whole read to about 4.2 words/s overall (the user's pace: the boat voice was 120 s for ~500 words),
# lines are joined with 0.18 s gaps + the story's pauses.json, and every word gets a time from faster-whisper small.en
# (cached, offline: HF_HUB_OFFLINE=1), then src/align_words.py swaps in the SCRIPT's spelling so captions and word cuts match.
# Out: build/voice.wav + build/timing.json  ({lines, timing: [{i, start, end, words: [{w, s, e}], src: 'piper'}], total}),
#      the same format as boat2's (the user's cut voice) and as src/voice_user.py writes.
# Usage (from the project root): python3 src/voice_draft.py        (WPS=4.2 LS=0.85 to change the pace / Piper speed)
import json, os, re, subprocess, sys
import numpy as np, soundfile as sf
os.environ.setdefault('HF_HUB_OFFLINE', '1')
SR = 44100; LEAD = 0.15; GAP = 0.18; TAIL = 0.6  # TAIL: timing total = end of the voice + TAIL (the engine adds 1.6 s)
WPS = float(os.environ.get('WPS', '4.2')); LS = os.environ.get('LS', '0.85')
LINES = json.load(open('lines.json'))
PAUSE = {int(k): v for k, v in json.load(open('pauses.json')).items() if k.isdigit()}
D = 'build/lines'; os.makedirs(D, exist_ok=True)

def sh(*a): subprocess.run(a, check=True, capture_output=True)
# 1. Piper, one raw WAV per line (cached: delete build/lines to redo)
for i, t in enumerate(LINES):
    raw = f'{D}/{i:02d}.wav'
    if not os.path.exists(raw):
        subprocess.run(['piper', '-m', 'voices/en_US-ryan-high.onnx', '-f', raw, '--length_scale', LS], input=t.encode(), check=True, capture_output=True)
# 2. trim the silence around each line, 44.1 kHz mono
TR = '-45dB'
for i in range(len(LINES)):
    sh('ffmpeg', '-y', '-v', 'error', '-i', f'{D}/{i:02d}.wav', '-af',
       f'silenceremove=start_periods=1:start_threshold={TR},areverse,silenceremove=start_periods=1:start_threshold={TR},areverse,aresample={SR}',
       '-ac', '1', f'{D}/t{i:02d}.wav')
speech = sum(sf.info(f'{D}/t{i:02d}.wav').duration for i in range(len(LINES)))
fixed = LEAD + TAIL + sum(PAUSE.get(i, GAP) for i in range(len(LINES)))
nw = sum(len(l.split()) for l in LINES)
tempo = min(1.35, max(0.85, speech / max(1.0, nw / WPS - fixed)))
print(f'speech {speech:.1f}s  words {nw}  atempo {tempo:.3f}  -> target total {nw / WPS:.1f}s')
# 3. one tempo for every line (pitch kept), light compression, loudness like voice_user.py
for i in range(len(LINES)):
    sh('ffmpeg', '-y', '-v', 'error', '-i', f'{D}/t{i:02d}.wav', '-af', f'atempo={tempo:.4f},highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-15:TP=-1.5',
       '-ar', str(SR), '-ac', '1', f'{D}/p{i:02d}.wav')
# 4. word times inside each line: faster-whisper (offline) on the processed line
words_of = {}
try:
    from faster_whisper import WhisperModel
    m = WhisperModel('small.en', device='cpu', compute_type='int8')
    for i in range(len(LINES)):
        pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{D}/p{i:02d}.wav', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
        segs, _ = m.transcribe(np.frombuffer(pcm, np.float32), word_timestamps=True, beam_size=5, vad_filter=False,
                               initial_prompt='Daniel, Mia, Danny, Mom, Dad, guards, nightlight, Pillow. Backpack. Shoe. Shoe.')
        words_of[i] = [{'w': w.word.strip(), 's': float(w.start), 'e': float(w.end)} for s in segs for w in s.words]
except Exception as ex:  # no whisper: spread the script's words by syllables
    print('whisper failed, syllable spread:', ex)
def syl(w):
    w = re.sub(r'[^a-z]', '', w.lower()) or 'a'
    n = len(re.findall(r'[aeiouy]+', w)) - (1 if w.endswith('e') and not w.endswith('le') and len(w) > 2 else 0)
    return max(1, n)
# 5. join: lead, line, gap/pause, line, ...
out = [np.zeros(int(LEAD * SR), np.float32)]; t = LEAD; timing = []
for i, line in enumerate(LINES):
    x, _ = sf.read(f'{D}/p{i:02d}.wav', dtype='float32'); d = len(x) / SR
    ws = words_of.get(i)
    if ws:
        words = [{'w': w['w'], 's': round(t + max(0, min(w['s'], d)), 3), 'e': round(t + max(0, min(w['e'], d)), 3)} for w in ws]
    else:
        toks = line.split(); sy = [syl(w) + (0.6 if re.search(r'[,.!?]$', w) else 0) for w in toks]; tot = sum(sy); acc = 0
        words = []
        for w, k in zip(toks, sy): words.append({'w': w, 's': round(t + d * acc / tot, 3), 'e': round(t + d * (acc + k) / tot, 3)}); acc += k
    timing.append({'i': i, 'start': round(t, 3), 'end': round(t + d, 3), 'words': words, 'src': 'piper'})
    out.append(x); t += d
    g = PAUSE.get(i, GAP); out.append(np.zeros(int(g * SR), np.float32)); t += g
y = np.concatenate(out)
sf.write('build/voice.wav', y, SR)
json.dump({'lines': LINES, 'timing': timing, 'total': round(t + TAIL, 3)}, open('build/timing.json', 'w'), indent=1)
print(f'voice {len(y) / SR:.2f}s  lines {len(timing)}  {nw / (len(y) / SR):.2f} words/s overall')
# 6. the script's spelling on the recorded times (captions + word cuts): only when whisper gave the words
if words_of:
    subprocess.run([sys.executable, 'src/align_words.py', 'build/timing.json'], check=True)
# 7. words whisper ran together (align_words squeezes a missed word to 0.05 s on top of its neighbour, e.g. "Me? I'm"):
#    share the pair's span by letters, so the caption shows both words
T = json.load(open('build/timing.json')); nfix = 0
for tm in T['timing']:
    ws = tm['words']
    for k in range(len(ws) - 1):
        a, b = ws[k], ws[k + 1]
        if a['e'] - a['s'] < 0.06 and b['s'] < a['e'] + 0.01 and b['e'] - a['s'] > 0.12:
            la, lb = len(re.sub(r'\W', '', a['w'])) or 1, len(re.sub(r'\W', '', b['w'])) or 1
            s0, e1 = a['s'], b['e']; m = round(s0 + (e1 - s0) * la / (la + lb), 3)
            a['e'], b['s'] = m, m; nfix += 1
json.dump(T, open('build/timing.json', 'w'), indent=1); print('split run-together words:', nfix)
