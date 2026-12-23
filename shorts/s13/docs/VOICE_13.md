# Voice #13 ("Don't Blink")
FINAL: the USER'S OWN RECORDING (already cut upstream, 43/43 lines), installed in s13 setup.

- Source: `/tmp/claude-0/s/949951425115/scratchpad/s13voice/user/{src.wav,tr.json,cuts.json}` -> `build/user/`.
- Base timing: the Piper placeholder (`python3 src/voice_draft.py`, header + Whisper name prompt updated for #13) made
  `build/timing.json` (43 lines, 137.88 s of voice, 210 wpm); voice_user.py only reads its line count / fallback. Kept for
  reference ONLY in `build/piper_backup/` (voice.wav + timing.json): never restore it, never ship it.
- Then: `TEMPO=1.05 python3 src/voice_user.py` (total 138.8 s, user lines 43, placeholder lines 0),
  `cp build/user/voice.wav build/user/timing.json build/`, `python3 src/align_words.py build/timing.json` (aligned 43 lines).
- Result: `build/voice.wav` 138.74 s (mean -16.6 dB, peak -1.5 dB), `build/timing.json` total **139.562 s** (= the engine
  timeline, render_range reports 139.56 s); every entry `src == 'user'` (43/43); 482 words, and every line's words equal the
  script's (lines.json) word for word (checked after align_words).
- Re-cut: `VOICE=user ./build.sh ...` (TEMPO=1.05 is in build.sh). DO NOT run `VOICE=draft`: it overwrites build/voice.wav
  with Piper.
- Line starts (s): 0 0.14 | 5 21.22 | 11 41.99 | 15 52.81 | 19 64.07 | 22 71.97 | 23 75.12 | 24 76.45 | 28 90.72 |
  31 99.37 | 33 105.94 | 36 116.66 | 37 120.03 | 40 129.97 | 42 136.07 (full table: build/timing.json).
