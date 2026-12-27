# Word-level transcript of the user's narration for src/cut_user_voice.py
# Usage: python3 src/transcribe.py build/user/src.wav build/user/tr.json
import json, sys
import numpy as np, soundfile as sf, subprocess
from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8')
pcm = subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout
segs, _ = m.transcribe(np.frombuffer(pcm, np.float32), word_timestamps=True, beam_size=5, vad_filter=False,
                       initial_prompt="Daniel, Mia, Danny, Mom, Dad, the Mayor, the baker. The Long Man: four houses tall. Strapped to boards. Fresh today! Triple straps. I'm not scared, Danny. Big promotion today! Nobody standing gets taken! Thud. His eyeless head. Mia, you asleep? Yep. CRASH. I'm... fine. DOWN. MIA! TELL THE TRUTH! I'M SCARED TOO! The bakery awning. AT NIGHT, IF YOU LIE. Tap. OKAY! GRANDPA PAINTED IT! TO SELL BOARDS!")
out = [{'t': s.text, 'w': [[round(w.start, 3), round(w.end, 3), w.word] for w in s.words]} for s in segs]
json.dump(out, open(sys.argv[2], 'w'), indent=0)
print('\n'.join(f"{s['w'][0][0]:7.2f} {s['t']}" for s in out if s['w']))
