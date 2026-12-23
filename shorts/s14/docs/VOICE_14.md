# Voice #14 ("Never Climb the Mountain")
FINAL: the USER'S OWN RECORDING (already cut upstream, 43/43 lines), installed in s14 setup the s13 way (docs of s13: VOICE_13.md).

- Source: `/tmp/claude-0/s/949951425115/scratchpad/s14voice/user/{src.wav,tr.json,cuts.json}` -> `build/user/`
  (recording `in/rec.mp4`, 138.1 s; cuts 43/43; line 38 was cut by hand at 127.12-130.40 s of the source because Whisper wrote
  "6 a.m."; see `/tmp/claude-0/s/949951425115/scratchpad/s14voice/README.md`).
- Base timing: the Piper placeholder (`python3 src/voice_draft.py`, header + Whisper name prompt updated for #14) made
  `build/timing.json` (43 lines, 135.96 s of voice, 464 words, 205 wpm); voice_user.py only reads its line count / fallback.
  Kept for reference ONLY in `build/piper_backup/` (voice.wav + timing.json): never restore it, never ship it.
- Then: `TEMPO=1.05 python3 src/voice_user.py` (total 133.7 s, user lines 43, placeholder lines 0),
  `cp build/user/voice.wav build/user/timing.json build/`, `python3 src/align_words.py build/timing.json` (aligned 43 lines,
  no "not heard" words).
- Result: `build/voice.wav` 133.67 s (mean -16.2 dB, peak -1.5 dB), `build/timing.json` total **134.495 s** (= the engine
  timeline, render_range reports 134.50 s); every entry `src == 'user'` (43/43); 464 words, and every line's words equal the
  script's (lines.json) word for word (checked after align_words: 0 mismatched lines).
- Listen check: `build/voice.wav` re-transcribed with faster-whisper small.en (src/transcribe.py, name prompt updated) and
  compared with lines.json: **99.8 % word match** (466 script tokens / 467 heard; the only difference is "a.m." heard as "a m").
  Transcript: `/tmp/claude-0/s/949951425115/scratchpad/s14/setup/listen_tr.json`.
- Re-cut: `VOICE=user ./build.sh ...` (TEMPO=1.05 is in build.sh). DO NOT run `VOICE=draft`: it overwrites build/voice.wav
  with Piper.
- Line starts (s): 0 0.14 | 1 5.41 | 2 6.89 | 3 10.71 | 4 14.81 | 5 17.62 | 6 22.35 | 7 26.17 | 8 29.59 | 9 32.41 | 10 35.03 |
  11 37.35 | 12 39.27 | 13 42.89 | 14 45.61 | 15 49.40 | 16 51.56 | 17 53.99 | 18 59.17 | 19 62.14 | 20 64.39 | 21 65.76 |
  22 69.89 | 23 73.67 | 24 76.04 | 25 78.94 | 26 82.00 | 27 85.60 | 28 89.81 | 29 91.97 | 30 96.27 | 31 98.26 | 32 101.59 |
  33 104.22 | 34 107.18 | 35 111.09 | 36 115.48 | 37 119.08 | 38 123.76 | 39 127.49 | 40 129.01 | 41 130.54 | 42 132.74
  (full word table: build/timing.json).
