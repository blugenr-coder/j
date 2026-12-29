# Word-level transcript of the user's narration for src/cut_user_voice.py
# Usage: python3 src/transcribe.py build/user/src.wav build/user/tr.json
import json, sys
import numpy as np, soundfile as sf, subprocess
from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8')
pcm = subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout
segs, _ = m.transcribe(np.frombuffer(pcm, np.float32), word_timestamps=True, beam_size=5, vad_filter=False,
                       initial_prompt="Daniel, Mia, Zoe, Mom, Grandpa, Mr. Pike, Peter!, the baker. The Parrot lives on the church steeple. DON'T TURN sign. A neck brace. Zoe! Dinner! Talons. Mia! Cookies! CLANG! A fishing net. Sunset. Bakery Street. Bakery. Mailbox. Daniel! Help! CRASH! GOT IT! A drain cover. A giant white worm. WHOOSH. My sneakers. The drains are bolted.")
out = [{'t': s.text, 'w': [[round(w.start, 3), round(w.end, 3), w.word] for w in s.words]} for s in segs]
json.dump(out, open(sys.argv[2], 'w'), indent=0)
print('\n'.join(f"{s['w'][0][0]:7.2f} {s['t']}" for s in out if s['w']))
