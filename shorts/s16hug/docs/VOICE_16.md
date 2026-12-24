# Voice #16 ("Hug Before Midnight")

## NOW: THE USER'S OWN RECORDING (installed 2026-12-24, the s14 / s15 way)
Every one of the 36 lines is the user's voice (`src == 'user'` 36/36). The Piper placeholder is kept for reference ONLY in
`build/piper_backup/` (voice.wav + timing.json, 133.64 s): never restore it, never ship it.

- **Script change**: the user rewrote the hook. `lines.json` + `tags.json` were copied from `stories/r12/s16/` (tags.json was
  unchanged). Lines 0-1 are now "In this town, at midnight on New Year's, if you're not in a hug, you turn to ice. Forever." /
  "Frost climbs up you with every chime. Twelve chimes, and you're a statue." (old copy: scratchpad s16hug/voice/lines_old.json).
  The hook in web/story/act1.js (S01-S05) and the line 0-1 cues in web/story/cues.js were rebuilt on the new words.
- **Source**: `scratchpad/s16voice/user/{src.wav,tr.json}` (133.0 s, 44.1 kHz mono, already trimmed; faster-whisper words,
  complete) -> copied to `build/user/src.wav`, `build/user/tr.json`.
- **Steps run** (from the project root):
  1. `cd build/user && python3 ../../src/cut_user_voice.py tr.json ../../lines.json` -> cuts.json, 36 entries, 0 NOT FOUND.
     cut_user_voice.py changes (s16): aliases in words_of() `fen -> fenn` ("Mr. Fen", line 33), `mister -> mr`, `bongs -> bong`
     ("chime 11" -> eleven, "chain hug" -> chain-hug were already handled by say() / the hyphen split); **LAUGH_LEAD = {31}**:
     the [laughs] tag came out as a real "Ha ha!" before line 31, so line 31's range starts on the laugh (the laugh audio is INSIDE
     line 31; align_words keeps the script's words, the laugh is an extra recorded token, so W(31, 'leo') still lands on "Leo").
  2. `TEMPO=1.05 python3 src/voice_user.py` -> build/user/voice.wav + timing.json. voice_user.py = s15's version (its line-boundary
     fix: a line ends at the first 100 ms silence, never starts inside the previous word; partial.json support, unused here).
  3. `cp build/user/voice.wav build/user/timing.json build/ && python3 src/align_words.py build/timing.json` (aligned 36 lines,
     no "not heard" words).
  (= `VOICE=user ./build.sh draft` without the render. NEVER run `VOICE=draft` now: it overwrites build/voice.wav with Piper.)
- **Result**: `build/voice.wav` 130.57 s; `build/timing.json` total **131.39 s**; 36/36 `src == 'user'`; 435 words; every line's
  words equal lines.json word for word (0 mismatched lines).
- **Listen check**: build/voice.wav re-transcribed with faster-whisper small.en (src/transcribe.py) against lines.json:
  **100.0 % word match** (437 script tokens, 439 heard, 437 matched; the only difference is the intended "ha ha" laugh at the
  start of line 31). Transcript: scratchpad s16hug/voice/listen_tr.json (+ listen.txt).
- **Word keys**: every W(line, 'word') / sub-shot `at:` in act1-3.js and every cue anchor in cues.js resolves on the new timing
  (static check scratchpad s16hug/voice/wcheck.js: 186 act keys + 131 cue anchors, 0 missing; the stills log no
  "cut word missing" / "beat word missing" / cue fall-backs).
- Line starts (s, user voice): 0 0.14 | 1 5.44 | 2 9.59 | 3 13.52 | 4 18.19 | 5 22.67 | 6 27.72 | 7 30.31 | 8 34.91 | 9 37.51 | 10 42.15 | 11 44.36 | 12 51.51 | 13 55.67 | 14 59.57 | 15 62.44 | 16 66.51 | 17 71.58 | 18 73.85 | 19 78.45 | 20 81.03 | 21 83.73 | 22 87.99 | 23 90.80 | 24 93.43 | 25 95.46 | 26 99.32 | 27 101.73 | 28 105.07 | 29 108.20 | 30 112.51 | 31 115.58 | 32 119.56 | 33 124.58 | 34 126.60 | 35 129.03. Still: never type them into a shot.

---
## (history) the Piper placeholder, as made in setup

WAS (until 2026-12-24): a **PIPER PLACEHOLDER** (not for shipping). The user will record their own voice; every camera key / action in the acts
and every sound cue MUST be keyed to words (`W(line, 'word')` on `E.TIMING.timing[i].words`), never to absolute seconds, so the
edit follows the new voice once `build/voice.wav` + `build/timing.json` are replaced by the steps below.

## The placeholder (made in setup)
- `python3 src/voice_draft.py` (s14's script; header, NAMES (+ Leo, Fenn) and the Whisper name prompt updated for #16;
  voices/en_US-ryan-high.onnx, LS 0.55, SENT 0.36, COMMA 0.30, GAP 0.36 + pauses.json as the extra over a 0.18 base gap).
  13.7 min on the shared CPU. Caches in `build/lines/cache` (a re-run with the same settings is fast).
- Result: `build/voice.wav` 133.04 s, `build/timing.json` total **133.636 s** (engine timeline 134.07 s), 36/36 lines
  `src == 'piper'`, 438 words, every line's words equal lines.json word for word (align_words: 0 mismatched lines),
  198 wpm over the voice = 3.28 words/s overall. pauses.json respected (gaps after the paused lines 0.48-0.88 s, else 0.36 s).
- PACE NOTE: the brief asked for ~2.6-2.9 words/s AND a total of ~1:55-2:05; for 438 words these conflict (2.6-2.9 w/s =
  151-168 s; 1:55-2:05 = 3.5-3.8 w/s). The placeholder sits between (3.28 w/s, 2:14 with the engine tail). The user's own
  reads were 3.45 w/s (#13, #14), i.e. ~2:07 for this script. To re-pace: `LS=0.50 python3 src/voice_draft.py` (faster) or
  `LS=0.62 ...` (slower); every shot is word-keyed, so nothing else changes.
- Copy kept in `build/piper_backup/` (voice.wav + timing.json).
- Line starts (s, placeholder): 0 0.15 | 1 4.22 | 2 9.23 | 3 13.27 | 4 18.50 | 5 22.64 | 6 28.02 | 7 30.09 | 8 34.92 | 9 37.43 |
  10 42.18 | 11 44.52 | 12 52.53 | 13 56.55 | 14 60.27 | 15 63.55 | 16 67.93 | 17 72.52 | 18 74.88 | 19 79.80 | 20 82.44 |
  21 84.92 | 22 89.48 | 23 92.75 | 24 95.68 | 25 97.71 | 26 101.72 | 27 104.14 | 28 107.87 | 29 111.18 | 30 115.31 |
  31 118.28 | 32 121.38 | 33 126.42 | 34 128.87 | 35 131.33. THESE WILL MOVE: never type them into a shot.

## Installing the user's recording (the #13 / #14 steps; all from /home/user/j/shorts/s16hug)
The user reads `docs/story16/ELEVENLABS.txt` (= lines.json; the bracketed delivery tags are not spoken), one take, in order.

1. Keep the placeholder as the fallback base (voice_user.py reads the CURRENT build/timing.json line count and falls back to
   `build/lines/pNN.wav` for any line the recording lacks, so do NOT delete build/lines or overwrite build/timing.json first):
   `cp build/timing.json build/timing_piper.json; cp build/voice.wav build/voice_piper.wav` (also in build/piper_backup/).
2. The recording -> 44.1 kHz mono (voice_user.py asserts 44100):
   `mkdir -p build/user && ffmpeg -y -i /path/to/recording.(wav|mp3|m4a|mp4) -ac 1 -ar 44100 build/user/src.wav`
   (several takes: concat them in script order first; a retake after the original: cut_user_voice takes the first match).
3. Word transcript (faster-whisper small.en, offline; the name prompt has Daniel, Mia, Leo, Mr. Fenn, bong, crack, mitten ...):
   `HF_HUB_OFFLINE=1 python3 src/transcribe.py build/user/src.wav build/user/tr.json` -- check the whole story is there.
4. Map the script onto the words:
   `cd build/user && python3 ../../src/cut_user_voice.py tr.json ../../lines.json; cd ../..` -> build/user/cuts.json.
   Fix every `NOT FOUND` (80 % of a line's words must match in order): add Whisper's spelling to `words_of()` in
   src/cut_user_voice.py. Likely ones here: "Mr." (Whisper: "Mister"), "BONG." ("Bong!" / "Bong, bong"), "CRACK!",
   "chain-hug" (chain hug), the chime numbers ("One." -> "1": already mapped by say()), "mid-sneeze", "then..." and the
   quoted lines 15, 16, 31. A line the user changed or skipped falls back to Piper (audible): re-record it, or edit lines.json
   AND the shots that key on its words.
5. Cut, clean, speed and time it (TEMPO=1.05 as #13 / #14), then put the script's spelling on the recorded word times:
   `TEMPO=1.05 python3 src/voice_user.py && cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json && python3 src/align_words.py build/timing.json`
   (= `VOICE=user ./build.sh draft` without the render). voice_user.py keeps the speaker's pauses up to 0.45 s inside a line,
   0.18 s between lines + pauses.json, highpass + compressor + loudnorm -15. align_words prints `not heard:` for squeezed words.
6. Checks:
   - every entry `src == 'user'` (36/36) and the words match lines.json:
     `python3 -c "import json;t=json.load(open('build/timing.json'));L=json.load(open('lines.json'));print(t['total'],[x['src'] for x in t['timing']].count('user'),[i for i,x in enumerate(t['timing']) if [w['w'] for w in x['words']]!=L[i].split()])"`
   - the short / shouted lines first: 20-28 (the chime counts "BONG. One." ... "Eleven.", "BONG. Twelve."), 30 "CRACK!", 31:
     `python3 -c "import json;t=json.load(open('build/timing.json'));[print(i,[(w['w'],w['s']) for w in t['timing'][i]['words']]) for i in range(20,32)]"`
   - listen check: re-transcribe build/voice.wav with src/transcribe.py and compare with lines.json (#14: 99.8 %).
   - stills + clips on the new timing (`STILLS=... SHOTS=... FRAC=0.5 node src/render.js stills 540 960`,
     `T0= T1= node src/render_range.js video 360 640 24`): page errors 0; the engine warns `no shot for line i` if lines
     changed, and word keys fall back to a line fraction when a word is missing (look for cuts that moved).
   - then `VOICE=user ./build.sh final` (re-cuts with TEMPO=1.05) -> out/s16_final.mp4. After the install, NEVER run
     `VOICE=draft` (it overwrites build/voice.wav with Piper).
Never use any ElevenLabs / Roblox credentials from here: the user exports the audio file themselves.
