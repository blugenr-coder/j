# Word-level transcript of the user's narration for src/cut_user_voice.py
# Usage: python3 src/transcribe.py build/user/src.wav build/user/tr.json
import json, sys
import numpy as np, soundfile as sf, subprocess
from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8')
pcm = subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout
segs, _ = m.transcribe(np.frombuffer(pcm, np.float32), word_timestamps=True, beam_size=5, vad_filter=False,
                       initial_prompt="Daniel, Mia, Dad, the Big Chair. GULP. SCRAPE. THOOM. Mia, put it back! The porch swing, the bakery stool, the mashed potatoes, the dentist chair, high chairs, a marching band, the mailman from 1987, the official Chair Flipper.")
out = [{'t': s.text, 'w': [[round(w.start, 3), round(w.end, 3), w.word] for w in s.words]} for s in segs]
json.dump(out, open(sys.argv[2], 'w'), indent=0)
print('\n'.join(f"{s['w'][0][0]:7.2f} {s['t']}" for s in out if s['w']))
