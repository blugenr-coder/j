# Voice #17 ("Silent After Dark")

## NOW: a PIPER PLACEHOLDER (not for shipping)
The user will record their own voice. Every camera key / action in the acts and every sound cue MUST be keyed to words
(`W(line, 'word')` on `E.TIMING.timing[i].words`), never to absolute seconds, so the edit follows the new voice once
`build/voice.wav` + `build/timing.json` are replaced by the steps below. The line starts listed here WILL MOVE: never type them
into a shot.

## The placeholder (made in setup)
- `LS=0.50 GAP=0.30 SENT=0.32 python3 src/voice_draft.py` (s15's script; header, NAMES (+ Hark) and the Whisper name prompt updated for #17;
  NEW knob `WHISPER_X` (default 1.06): the lines tagged `whispers` in tags.json are read with length scale x 1.06, a little
  slower; voices/en_US-ryan-high.onnx, SENT 0.32, COMMA 0.30, GAP 0.30 + pauses.json as the extra over a 0.18 base gap).
  Caches in `build/lines/cache` (a re-run with the same settings is fast). Log:
  `/tmp/claude-0/s/949951425115/scratchpad/s17hark/setup/voice_draft.log`.
- PACE NOTE: the brief asks for ~2.7-2.9 words/s AND a total of ~1:55-2:05; for 434 words these conflict (2.7-2.9 w/s =
  150-161 s; 1:55-2:05 = 3.5-3.8 w/s). The user's own reads were 3.45 w/s (#13, #14, #16: 131 s for 438 words), so the
  placeholder hits the 1:55-2:05 TOTAL (engine timeline 123.13 s = 2:03) at 3.54 w/s, which is also near the user's own pace
  (what the cut will meet when the recording comes in). First runs: LS 0.53 / GAP 0.36 / SENT 0.36 = 129.5 s, LS 0.50 = 127.1 s
  (Piper's speed knob moves little: the pauses dominate), so the sentence / line gaps were trimmed 0.36 -> 0.32 / 0.30. To re-pace: `LS=0.62 GAP=0.40 SENT=0.40 python3 src/voice_draft.py` (slower, toward ~2.9 w/s, ~2:30);
  every shot is word-keyed, so nothing else changes.
- How the shouted / one-word sentences are read: voice_draft.py reads ALL-CAPS words as words ("THUMP." "HIC!" "CRASH!" ->
  thump / hic / crash) and reads runs of short sentences as one comma list ("Hic. Hop. Hic. Hop." -> "Hic, hop, hic, hop.",
  the list commas cut back to SENT 0.36 s), because Piper swallows a one-word sentence read alone. The script's spelling and
  case come back in build/timing.json (align_words.py), so `W(18, 'THUMP.')`-style keys work on either voice.

## Installing the user's recording (the #13 / #14 / #15 / #16 steps; all from /home/user/j/shorts/s17hark)
The user reads `docs/story17/ELEVENLABS.txt` (= lines.json; the bracketed delivery tags [whispers] [scared] ... are NOT spoken),
one take, in order.

1. Keep the placeholder as the fallback base (voice_user.py reads the CURRENT build/timing.json line count and falls back to
   `build/lines/pNN.wav` for any line the recording lacks, so do NOT delete build/lines or overwrite build/timing.json first):
   `mkdir -p build/piper_backup && cp build/timing.json build/voice.wav build/piper_backup/`
2. The recording -> 44.1 kHz mono (voice_user.py asserts 44100):
   `mkdir -p build/user && ffmpeg -y -i /path/to/recording.(wav|mp3|m4a|mp4) -ac 1 -ar 44100 build/user/src.wav`
   (several takes: concat them in script order first, e.g.
   `ffmpeg -i a.wav -i b.wav -filter_complex "[0][1]concat=n=2:v=0:a=1" -ac 1 -ar 44100 build/user/src.wav`;
   a retake after the original: cut_user_voice takes the first match, so cut the bad take out first).
3. Word transcript (faster-whisper small.en, offline; the #17 name prompt: Daniel, Mia, Mom, Dad, the Hark, hic, hiccups,
   hiccupped, thump, roof, chimney, the well, sign language, socks, crunchy toast, gorilla mask, squeak, crash):
   `HF_HUB_OFFLINE=1 python3 src/transcribe.py build/user/src.wav build/user/tr.json` -- check the whole story is there
   (the printout lists every segment with its start time).
4. Map the script onto the words:
   `cd build/user && python3 ../../src/cut_user_voice.py tr.json ../../lines.json; cd ../..` -> build/user/cuts.json
   (+ partial.json: `{}` when every line was found whole).
   Fix every `NOT FOUND` (80 % of a line's words must match in order): add Whisper's spelling to `words_of()` in
   src/cut_user_voice.py (the s17 alias table is the line `t = {'hick': 'hic', ...}`). LIKELY VARIANTS for #17:
   - "Hic." (lines 4, 18, 21 x2) -> Whisper: "Hick." / "Hik" / "Hic!" / "Hiccup" / a cough-like token it drops entirely
     ("hick", "hik" are ALREADY aliased to "hic"). A dropped "Hic" is fine for line 21 (4 short words, 80 % rule) only if at most
     one is missing; if the line is NOT FOUND, add the spelling Whisper used, or re-record line 21 a bit more clearly.
   - "HIC!" (line 14) -> "Hick!" / "Hic!" (aliased); "HICCUP" would NOT match: re-read "hic".
   - "THUMP." (lines 5, 18) -> "Thump." / "Thump!" (punctuation and case are ignored: matches); "Thumb" would not: add
     `'thumb': 'thump'` to the alias table if Whisper hears that.
   - "Hark" (lines 2, 23, 26, 31, 35) -> "Hawk" / "Harke" (aliased to "hark"), "Hark's", "Hearth" / "Heart" (NOT aliased: add
     `'heart': 'hark'` only if it shows up; the script has no "heart").
   - "CRASH!" (22) -> "Crash!" (fine). "Squeak." (26) -> "Squeak" / "Squeek" (add if needed).
   - "hiccupped" (29, 30) -> "hiccuped" / "hiccupt" (aliased). "hiccups" fine.
   - "Six. Five." (12), "Three. Two. One." (16), "Seven" (5), "Four." (14) -> "6", "5", "3, 2, 1" (digits are mapped to words by
     say()); "a hundred" (9, 30) -> "100" -> say(100) = "one hundred": NOT the script's "a hundred": if line 9 / 30 is NOT FOUND,
     the 80 % rule usually still passes (one word of 13); if not, add a digit rule.
   - "time... straight" (29), "night... the Hark" (35): the ellipses are ignored by the matcher.
   A line the user changed or skipped falls back to Piper (audible): re-record it, or edit lines.json AND the shots that key on
   its words.
5. Cut, clean, speed and time it (TEMPO=1.05 as #13-#16), then put the script's spelling on the recorded word times:
   `TEMPO=1.05 python3 src/voice_user.py && cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json && python3 src/align_words.py build/timing.json`
   (= `VOICE=user ./build.sh draft` without the render). voice_user.py keeps the speaker's pauses up to 0.45 s inside a line,
   0.18 s between lines + pauses.json, highpass + compressor + loudnorm -15, the s15 line-boundary fix (a line ends at the first
   100 ms silence, never starts inside the previous word). align_words prints `not heard:` for squeezed words.
6. Checks:
   - every entry `src == 'user'` (36/36) and the words match lines.json:
     `python3 -c "import json;t=json.load(open('build/timing.json'));L=json.load(open('lines.json'));print(t['total'],[x['src'] for x in t['timing']].count('user'),[i for i,x in enumerate(t['timing']) if [w['w'] for w in x['words']]!=L[i].split()])"`
   - the short / shouted lines first (the peak words the crash-ins and THUMPs key on): 4 "Hic.", 5 "THUMP.", 12 "Smash. Six. Five.",
     14 "HIC! Four.", 16 "Three. Two. One.", 18 "Hic. THUMP. Our roof.", 21 "Hic. Hop. Hic. Hop.", 22 "CRASH!", 26 "Squeak.":
     `python3 -c "import json;t=json.load(open('build/timing.json'));[print(i,[(w['w'],w['s']) for w in t['timing'][i]['words']]) for i in (4,5,12,14,16,18,21,22,26)]"`
     (each word must have its own time, not a squeezed 0.05 s slot: a squeezed peak word makes its crash-in / THUMP land wrong).
   - listen check: re-transcribe build/voice.wav with src/transcribe.py and compare with lines.json (#15: 99.8 %, #16: 100 %).
   - stills + clips on the new timing (`STILLS=... SHOTS=... FRAC=0.5 node src/render.js stills 540 960`,
     `T0= T1= node src/render_range.js video 360 640 24`): page errors 0; the engine warns `no shot for line i` if lines
     changed, and word keys fall back to a line fraction when a word is missing (look for "cut word missing" / "beat word
     missing" in the log).
   - then `VOICE=user ./build.sh final` (re-cuts with TEMPO=1.05) -> out/s17_final.mp4. After the install, NEVER run
     `VOICE=draft` (it overwrites build/voice.wav with Piper).
Never use any ElevenLabs / Roblox credentials from here: the user exports the audio file themselves.

## Placeholder result (setup, 2026-12-24)
- `build/voice.wav` 122.12 s, `build/timing.json` total **122.716 s** (engine timeline **123.13 s** = 2:03), 36/36 lines
  `src == 'piper'`, 432 words (the script's tokens), every line's words equal lines.json word for word (0 mismatched lines),
  no squeezed word (< 60 ms), 213 wpm over the voice = 3.54 words/s. pauses.json respected (extra over the base gap).
  Copy kept in `build/piper_backup/` (voice.wav + timing.json).
- Listen check (faster-whisper small.en on build/voice.wav vs lines.json): **96.8 %** (432 script words, 418 matched). Misses are
  Piper slurs, harmless for a placeholder: "Mom says" -> "Mount says", "cures" -> "cues", "went red" -> "would red", "Its ear" ->
  "it's here", "Feeling" -> "failing", the 2nd "Hic." of line 21 -> "thit", "hiccupped" -> "hiccup(ed)", "a sound" -> "it sound".
  Transcript: `/tmp/claude-0/s/949951425115/scratchpad/s17hark/setup/listen.txt` (+ listen_tr.json).
- Peak words (placeholder times, they WILL MOVE): 4 "Hic." 15.6, 5 "THUMP." 20.84, 14 "HIC!" 51.93, 18 "Hic." 65.12 / "THUMP." 65.73,
  21 "Hic. Hop. Hic. Hop." from 74.5, 22 "CRASH!" 80.23, 26 "Squeak." 90.88, 32 "slammed" 110.24.
- Line starts (s, placeholder): 0 0.15 | 1 3.87 | 2 7.78 | 3 12.39 | 4 15.59 | 5 18.59 | 6 22.80 | 7 26.20 | 8 29.20 | 9 32.05 |
  10 35.97 | 11 39.81 | 12 43.55 | 13 47.81 | 14 50.85 | 15 53.34 | 16 57.04 | 17 62.13 | 18 65.12 | 19 67.49 | 20 71.39 |
  21 74.46 | 22 78.64 | 23 81.05 | 24 83.64 | 25 87.46 | 26 89.73 | 27 93.17 | 28 96.27 | 29 99.85 | 30 102.91 | 31 106.25 |
  32 110.15 | 33 112.09 | 34 115.60 | 35 118.43. THESE WILL MOVE: never type them into a shot.

## INSTALLED: the user's recording (2026-12-24 ~17:15 UTC, by the main session)
- Upload mp4 -> scratchpad s17voice/user/raw.wav (159.3 s), trimmed 2.9-135.6 s -> src.wav; transcribed (complete, 36/36 lines).
- cut_user_voice.py: all 36 lines found whole (partial.json {}), no new aliases needed. TEMPO=1.05 voice_user.py: 36 user lines, 0 placeholder.
- build/voice.wav 130.97 s, build/timing.json total 131.79 s; words == lines.json for every line. Listen check 428/432 (99.1 %).
- The Piper placeholder is in build/piper_backup/. Acts/cues must still key on W(line,'word') only.
