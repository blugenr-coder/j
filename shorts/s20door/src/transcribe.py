# Word-level transcript of the user's narration for src/cut_user_voice.py
# Usage: python3 src/transcribe.py build/user/src.wav build/user/tr.json
import json, sys
import numpy as np, soundfile as sf, subprocess
from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8')
pcm = subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout
segs, _ = m.transcribe(np.frombuffer(pcm, np.float32), word_timestamps=True, beam_size=5, vad_filter=False,
                       initial_prompt="Daniel, Kyle, Mia, Mom, the Mayor. The Old Door. The Stompers come down the mountain. Brick, Stilt, Stretch, Puff. I bonked my head. He got DOOR! Ping. Three-quarter moon. DOOR BOY, RUN! THE FIFTH ONE DIDN'T FIT! My role was too big for the door.")
out = [{'t': s.text, 'w': [[round(w.start, 3), round(w.end, 3), w.word] for w in s.words]} for s in segs]
json.dump(out, open(sys.argv[2], 'w'), indent=0)
print('\n'.join(f"{s['w'][0][0]:7.2f} {s['t']}" for s in out if s['w']))
