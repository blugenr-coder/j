# Builds the narration track in the high-pitched fast style and writes line + word timings.
# Input: build/lines/NN.mp3 (+ NN.words.json from edge-tts) or NN.wav (Piper draft).
# Output: build/voice.wav, build/timing.json
import json, subprocess, glob, os
RATE = 1.20     # asetrate factor: raises pitch ~3.2 semitones and speeds up
TEMPO = 0.95    # pulls speed back a bit -> net speed x1.14
K = 1 / (RATE * TEMPO)  # how source seconds map to output seconds
GAP = 0.18      # silence between lines (s)
LEAD = 0.15     # silence before the first line
PAUSE = {int(k): v for k, v in json.load(open('pauses.json')).items() if k.isdigit()}
files = sorted(glob.glob('build/lines/[0-9][0-9].mp3')) or sorted(glob.glob('build/lines/[0-9][0-9].wav'))
def dur(p):
    return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p]))
timing, parts, t = [], [], LEAD
for i, f in enumerate(files):
    wj = f[:-4] + '.words.json'; words = json.load(open(wj)) if os.path.exists(wj) else None
    o = f'build/lines/p{i:02d}.wav'
    trim = ''
    if words:  # cut the silence before the first word and after the last one
        a = max(0, words[0][1] - 0.04); b = words[-1][1] + words[-1][2] + 0.12
        trim = f'atrim=start={a}:end={b},asetpts=PTS-STARTPTS,'
    else:
        trim = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
    subprocess.run(['ffmpeg','-y','-v','error','-i',f,'-af',
        trim + f'aresample=44100,asetrate={int(44100*RATE)},aresample=44100,atempo={TEMPO},'
        'acompressor=threshold=-18dB:ratio=3,loudnorm=I=-15:TP=-1.5','-ac','1','-ar','44100',o],check=True)
    d = dur(o)
    entry = {'i': i, 'start': round(t,3), 'end': round(t+d,3)}
    if words:
        entry['words'] = [{'w': w, 's': round(t + (s - a) * K, 3), 'e': round(t + (s + du - a) * K, 3)} for w, s, du in words]
    g = PAUSE.get(i, GAP); gp = f'build/lines/gap_{int(g*1000)}.wav'
    if not os.path.exists(gp): subprocess.run(['ffmpeg','-y','-v','error','-f','lavfi','-i','anullsrc=r=44100:cl=mono','-t',str(g),gp],check=True)
    timing.append(entry); parts.append((o, gp)); t += d + g
lst = 'build/lines/list.txt'
with open(lst,'w') as fh:
    fh.write("file 'lead.wav'\n")
    for p, gp in parts: fh.write(f"file '{p.split('/')[-1]}'\nfile '{gp.split('/')[-1]}'\n")
subprocess.run(['ffmpeg','-y','-v','error','-f','lavfi','-i','anullsrc=r=44100:cl=mono','-t',str(LEAD),'build/lines/lead.wav'],check=True)
subprocess.run(['ffmpeg','-y','-v','error','-f','lavfi','-i','anullsrc=r=44100:cl=mono','-t',str(GAP),'build/lines/gap.wav'],check=True)
subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',lst,'-ar','44100','build/voice.wav'],check=True)
json.dump({'lines': json.load(open('lines.json')), 'timing': timing, 'total': round(t+0.8,3)}, open('build/timing.json','w'), indent=1)
print('total', round(t,2))
