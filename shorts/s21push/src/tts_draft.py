# Draft narration with the free local Piper voice: one WAV per script line.
import json, subprocess, sys, os
lines = json.load(open('lines.json'))
os.makedirs('build/lines', exist_ok=True)
for i, t in enumerate(lines):
    out = f'build/lines/{i:02d}.wav'
    subprocess.run(['piper', '-m', 'voices/en_US-ryan-high.onnx', '-f', out, '--length_scale', '0.95'],
                   input=t.encode(), check=True, capture_output=True)
print('ok', len(lines))
