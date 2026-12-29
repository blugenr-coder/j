# #24 voice: the USER'S REAL RECORDING is installed (2026-12-28, setup part)

build/voice.wav and build/timing.json are the user's own recording (38/38 lines, all `src: 'user'`, 0 placeholder lines).
**NEVER replace, regenerate, re-cut or overwrite build/voice.wav or build/timing.json. No Piper / TTS voice for #24, ever.**
(Do not run `VOICE=draft ./build.sh`, src/voice_draft.py, src/tts_*.py. `VOICE=user ./build.sh` only re-runs the same install;
it is not needed.) Every camera key / action / cue keys on W(line, 'word') against this timing.

Source: /home/user/j/shorts/voice_in/s24/src.wav (already trimmed) + tr.json (checked upstream: all 38 lines match, partial {}),
copied to build/user/ (src.wav sha256 8609877963295c3b99d46b620d0b81c0d942d8f2202769c8f9c75207b6a8500c).

Install, exactly as run (from /home/user/j/shorts/s24):
    mkdir -p build/user && cp /home/user/j/shorts/voice_in/s24/src.wav /home/user/j/shorts/voice_in/s24/tr.json build/user/
    (cd build/user && python3 ../../src/cut_user_voice.py tr.json ../../lines.json)   # -> "lines 38 speech kept 107.5s"; partial.json = {}
    TEMPO=1.05 python3 src/voice_user.py                                               # -> "total 124.3s  user lines 38  placeholder lines 0"
    cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json
    python3 src/align_words.py build/timing.json                                       # -> "aligned 38 lines"
    python3 src/widen_words.py build/timing.json

Result (checked):
- build/timing.json total **125.133 s** (voice.wav 124.31 s); line 37 ends 124.162 s.
- 436 words == lines.json word for word (all 38 lines), no overlaps, **shortest word 0.085 s** (line 33 "The"): none < 0.08 s.
- sha256 build/voice.wav c2254d89186bf0f3f435e47b2e320c645e127139db107bac523828df9138ac38,
  build/timing.json 0b870677f053fb2f6861d30912755f26185a2417f97f52e9cce2dd461424aeb0.
