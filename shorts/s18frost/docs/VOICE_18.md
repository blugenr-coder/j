# Voice #18 ("Don't Move When The Music Stops")

## NOW: a PIPER PLACEHOLDER (not for shipping)
The user records their own voice in the morning. Every camera key / action in the acts and every sound cue MUST be keyed to words
(`W(line, 'word', n)` on `E.TIMING.timing[i].words`), never to absolute seconds, so the edit follows the new voice once
`build/voice.wav` + `build/timing.json` are replaced by the steps below. The line starts listed here WILL MOVE: never type them
into a shot.

## The placeholder (made in setup, 2026-12-25)
- `LS=0.45 GAP=0.24 SENT=0.25 COMMA=0.27 python3 src/voice_draft.py` (s17's script: header, NAMES (Mia, Daniel, Dad, Grandma, Mom)
  and the Whisper name prompt updated for #18; WHISPER_X 1.06 = the lines tagged `whispers` in tags.json read a little slower;
  voices/en_US-ryan-high.onnx, pauses.json kept as the EXTRA over a 0.18 s base gap). Caches in `build/lines/cache` (a re-run
  with the same LS is ~5 s; a new LS re-reads every unit through Piper + faster-whisper, ~7 min on the shared cores).
  Logs: `/tmp/claude-0/s/949951425115/scratchpad/s18frost/setup/voice_draft*.log` (1st run LS 0.50 / GAP 0.30 / SENT 0.32 =
  135.1 s, kept in `.../setup/v1/`; 2nd LS 0.45 / GAP 0.26 / SENT 0.27 = 126.3 s; 3rd = this one).
- PACE NOTE: the brief asks for ~2.9-3.1 words/s AND a total of ~1:55-2:05; for 440 words these conflict (2.9-3.1 w/s =
  142-152 s = 2:22-2:32; 1:55-2:05 = 3.5-3.8 w/s). SCRIPT.md's own target is "~1:55-2:05 with the voice sped up ~5 %" (the
  user's read + TEMPO=1.05), and the user's own pace on #13-#17 was ~3.45 w/s before the 5 % speed-up, so the cut will meet
  ~2:00-2:05 when the recording comes in. The placeholder therefore hits the TOTAL: **timing.json total 123.656 s, engine
  timeline 124.04 s = 2:04**, 3.58 w/s over the voice (215 wpm). (#17 made the same call.) To re-pace slower, e.g. toward
  ~3.0 w/s (~2:25): `LS=0.55 GAP=0.36 SENT=0.36 COMMA=0.30 python3 src/voice_draft.py`; every shot is word-keyed, nothing
  else changes.
- How the shouted / one-word sentences are read: ALL-CAPS words are read as words ("SCOOP." "CRUNCH." "MIA, THE PLUG!" -> scoop
  / crunch / Mia, the plug); runs of short sentences are read as one comma list ("SCOOP. Gone." -> "Scoop, gone."), because Piper
  swallows a one-word sentence read alone. The script's spelling and case come back in build/timing.json (align_words.py), so
  `W(15, 'scoop')`-style keys work on either voice (W normalises: lower case, punctuation stripped; "mid-sprint" -> 'mid-sprint'
  is NOT a key: norm() strips the hyphen -> `W(24, 'midsprint')`; quotes: `W(9, 'plug')`, `W(28, 'mia')`).

## Placeholder result
- `build/voice.wav` 123.06 s, `build/timing.json` total **123.656 s** (engine timeline **124.04 s** = 2:04), 38/38 lines
  `src == 'piper'`, 440 words, every line's words equal lines.json word for word (0 mismatched lines), pauses.json respected
  (every listed gap = 0.24 + (p - 0.18)). Squeezed (< 60 ms): line 6 "a" (0.044 s, harmless), line 8 "Mia" (0.040 s: Piper ran
  "sister Mia" together; do not key a beat on W(8, 'mia')). Copy kept in `build/piper_backup/` (voice.wav + timing.json).
- Listen check (faster-whisper small.en on build/voice.wav vs lines.json): **95.3 %** (444 normalised script words, 423 matched).
  Misses are Piper slurs, harmless for a placeholder but audible: "the PLUG!" (9, 10) -> "the plaid" (Piper's shouted "plug!"
  sounds like "plaid"; respellings did not help), "mid-sneeze" -> "mid's knees", "mid-shave" -> "mid-jave", "hopscotch" ->
  "hubscotch", "swung over" -> "went over", "SCOOP. Gone." -> "Scoop, guy", "lip shook" -> "lips shut", "dragging" -> "driding",
  "Me on one foot" -> "Mia on one foot", "tongue" -> "turned", "Out tumbled" -> "I'll tumble", "balloon" -> "wallera",
  "parks first" (27) -> "parked first". Transcript: `/tmp/claude-0/s/949951425115/scratchpad/s18frost/setup/listen/listen.txt`
  (+ tr.json). The same transcript run through cut_user_voice.py (a rehearsal of the install below) finds 38/38 lines, 3 of them
  PARTIAL (5, 13, 17: the Piper slurs above; a clear human read will not hit that).
- Peak words (placeholder times, they WILL MOVE): 0 "stops," 1.90 / "freeze." 2.64; 2 "scooped." 11.79; 3 "Plugged" 13.75 (the plug
  hero close-up must be on screen by ~0:15: it is, "side." ends 14.6); 4 "parks" 16.86; 9 "PLUG!" 30.59; 10 "PLUG!" 33.35;
  11 "parked" 34.80; 12 "stopped." 37.42 / 40.91; 14 "glasses." 46.32; 15 "SCOOP." 49.57; 17 "SCOOP." 54.08; 18 "parked" 57.45;
  19 "SCOOP." 60.35; 20 "smiled." 65.15; 21 "dropped." 66.49 / "SCOOP." 67.05; 25 "sniffed" 80.01 / "glasses." 80.39; 26 "plug."
  85.22; 28 "plug." 92.59; 29 "Yanked" 94.13 / "froze." 94.86; 32 "CRUNCH." 101.46; 33 "cracked." 105.48; 36 "stops" 117.98;
  37 "stops..." 121.90 / "move." 122.88.
- Line starts (s, placeholder): 0 0.15 | 1 5.24 | 2 8.76 | 3 12.39 | 4 14.92 | 5 18.67 | 6 21.29 | 7 23.41 | 8 26.15 | 9 28.52 | 10 31.09 | 11 34.16 | 12 37.19 | 13 41.84 | 14 45.00 | 15 47.91 | 16 51.44 | 17 54.08 | 18 57.24 | 19 59.37 | 20 62.91 | 21 66.22 | 22 69.91 | 23 72.73 | 24 76.38 | 25 79.76 | 26 82.52 | 27 85.97 | 28 90.31 | 29 93.40 | 30 95.66 | 31 99.31 | 32 101.46 | 33 105.21 | 34 109.56 | 35 113.38 | 36 117.55 | 37 120.10. THESE WILL MOVE: never type them into a shot.
- Line 37's ending: SCRIPT.md wants "...and the music stops..." -> hard cut to silence -> 1.5 s on the cherry light -> the whispered
  "don't move." -> 0.5 s of silence -> end. The placeholder leaves only its natural ~0.45 s between "stops..." and "don't" (the
  user's read will likely pause longer). Key the ECU from W(37, 'stops') to W(37, "don't") whatever that gap is; do not stretch
  the voice in the acts. The engine's timeline ends CAM.tail (1.1 s) after the last word's end (the 0.5 s hold fits inside it).
  NB the placeholder's "move." has a short Whisper slot (122.878-122.938; the audio of the line runs to 123.06).

## Installing the user's recording (the #13-#17 steps; all from /home/user/j/shorts/s18frost)
The user reads `docs/story18/ELEVENLABS.txt` (= lines.json; the bracketed delivery tags [whispers] [scared] [laughs] [shouting]
[sad] [excited] are NOT spoken), one take, in order.

1. Keep the placeholder as the fallback base (voice_user.py reads the CURRENT build/timing.json line count and falls back to
   `build/lines/pNN.wav` for any line the recording lacks, so do NOT delete build/lines or overwrite build/timing.json first):
   `mkdir -p build/piper_backup && cp build/timing.json build/voice.wav build/piper_backup/` (already done once in setup).
2. The recording -> 44.1 kHz mono (voice_user.py asserts 44100):
   `mkdir -p build/user && ffmpeg -y -i /path/to/recording.(wav|mp3|m4a|mp4) -ac 1 -ar 44100 build/user/src.wav`
   (several takes: concat them in script order first, e.g.
   `ffmpeg -i a.wav -i b.wav -filter_complex "[0][1]concat=n=2:v=0:a=1" -ac 1 -ar 44100 build/user/src.wav`;
   a retake after the original: cut_user_voice takes the first match, so cut the bad take out first; leading / trailing
   chatter: trim with `-ss` / `-to` like #17 did).
3. Word transcript (faster-whisper small.en, offline; the #18 name prompt: Daniel, Mia, Dad, Grandma, the ice cream truck, the
   cherry light, scoop, scooped, sprinkles, the plug, hopscotch, paperboy, seatbelt, Best Statue, blender, smoothie, lawn chair,
   crunch):
   `HF_HUB_OFFLINE=1 python3 src/transcribe.py build/user/src.wav build/user/tr.json` -- check the whole story is there
   (the printout lists every segment with its start time; ~1 min for 2 min of audio).
4. Map the script onto the words:
   `cd build/user && python3 ../../src/cut_user_voice.py tr.json ../../lines.json; cd ../..` -> build/user/cuts.json
   (+ partial.json: `{}` when every line was found whole).
   Fix every `NOT FOUND` / `PARTIAL` (80 % of a line's words must match in order): add Whisper's spelling to `words_of()` in
   src/cut_user_voice.py (the s18 alias table is the line `t = {"it's": 'its', 'smoothy': 'smoothie', ...}`), or a two-word
   spelling to the `JOIN` table under it. s18 changes to the matcher (already in): a hyphenated Whisper word is split like the
   script's ("mid-sprint" -> mid, sprint; before, it became one token "midsprint" and shifted the line); the two-word
   spellings "hop scotch", "seat belt", "eye brows", "grand ma", "paper boy" are merged back into the script's one word.
   LIKELY VARIANTS for #18:
   - "SCOOP." (lines 15, 17, 19, 21; "scoop" 25, 31; "scooped" 2, 32) -> "Scoop." / "Scoop!" / "SCOOP" (case and punctuation are
     ignored: all match). "Scooped" fine. "Scoops" / "Scope" / "Swoop" would NOT match: add `'scope': 'scoop'` / `'swoop':
     'scoop'` only if Whisper writes them (the script has no scope / swoop). Line 17 "SCOOP. Gone." is short (9 words: only 1
     miss allowed): if it is NOT FOUND, look at what Whisper wrote for "Gone" / "lip shook".
   - "MIA, THE PLUG!" (9, 10) and "Mia... the plug." (28), "the plug." (26) -> "Mia, the plug!" / "Mia! The plug!" / "Mia the
     plug" (all match: punctuation / case ignored). "Mia, the plugs" / "the plug in" would cost one word (still >= 80 % on 9 / 10:
     7 and 9 words). "Maya" / "Mya" for Mia -> add `'maya': 'mia', 'mya': 'mia'` if it shows up (the name prompt has Mia, so
     rare). Line 9 "Dad's TV, mid-game." -> "Dad's T.V." / "TV" (both -> 'tv'), "midgame" (one token: one miss, still passes).
   - "Mr." / "mister": NOT in the narration (Mr. Frosty is named only by the truck's lettering), nothing to map. If the user
     ad-libs "Mr. Frosty", that line will be PARTIAL / NOT FOUND: re-record it as written.
   - "hopscotch" (11) -> "hop scotch" (merged by JOIN), "hopscotch." fine, "hubscotch" / "hopscotsch" (aliased).
   - "Best Statue." (7) -> "best statue" fine; "best statues" (one miss, passes). "seatbelt" -> "seat belt" (merged).
   - "Grandma, mid-sneeze." (5) -> "Grandma mid sneeze" fine, "Grandmother" / "Granma" (aliased); "mid's knees" would fail only
     in a 9-word line with 2 misses: re-record if so.
   - "paperboy" (1, 33) -> "paper boy" (merged), "paperboys" (aliased).
   - "eyebrows" (34) -> "eye brows" (merged). "...Is it safe to move?" -> "Is it safe to move?" fine.
   - "Its" (2, 3, 31) -> Whisper often writes "It's": aliased to "its" (the script has no "it's").
   - "smoothie" (10) -> "smoothy" (aliased). "lawn chair" fine. "CRUNCH." (32) -> "Crunch!" fine; "Crunched" would not match.
   - Ellipses ("move... the truck", "shoulder... and", "Then... music", "hand... the plug", "us... and smiled", "spun... and",
     "it... just", "truck... and the music stops... don't move.") are ignored by the matcher.
   A line the user changed or skipped falls back to Piper (audible): re-record it, or edit lines.json AND the shots that key on
   its words (THE WORDS DO NOT CHANGE without the user's say-so).
5. Cut, clean, speed and time it (TEMPO=1.05 as #13-#17), then put the script's spelling on the recorded word times:
   `TEMPO=1.05 python3 src/voice_user.py && cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json && python3 src/align_words.py build/timing.json`
   (= `VOICE=user ./build.sh draft` without the render). voice_user.py keeps the speaker's pauses up to 0.45 s inside a line,
   0.18 s between lines + pauses.json, highpass + compressor + loudnorm -15, the s15 line-boundary fix (a line ends at the first
   100 ms silence, never starts inside the previous word). align_words prints `not heard:` for squeezed words.
6. Checks:
   - every entry `src == 'user'` (38/38) and the words match lines.json:
     `python3 -c "import json;t=json.load(open('build/timing.json'));L=json.load(open('lines.json'));print(t['total'],[x['src'] for x in t['timing']].count('user'),[i for i,x in enumerate(t['timing']) if [w['w'] for w in x['words']]!=L[i].split()])"`
   - the peak words the crash-ins, the music cuts and the SCOOP SFX key on (each must have its own time, not a squeezed 0.05 s
     slot): 0 "stops," 2 "scooped." 3 "Plugged" 9 / 10 "PLUG!" 15 / 17 / 19 / 21 "SCOOP." 25 "sniffed" "glasses." 26 / 28
     "plug." 29 "Yanked" 32 "CRUNCH." 37 "stops..." "move.":
     `python3 -c "import json;t=json.load(open('build/timing.json'));[print(i,[(w['w'],w['s'],round(w['e']-w['s'],2)) for w in t['timing'][i]['words']]) for i in (0,2,3,9,10,15,17,19,21,25,26,28,29,32,37)]"`
   - listen check: re-transcribe build/voice.wav with src/transcribe.py and compare with lines.json (#15: 99.8 %, #16: 100 %,
     #17: 99.1 %).
   - stills + clips on the new timing (`STILLS=... SHOTS=... FRAC=0.5 node src/render.js stills 540 960`,
     `T0= T1= node src/render_range.js video 360 640 24`): page errors 0; the engine warns `no shot for line i` if lines
     changed, and word keys fall back to a line fraction when a word is missing (look for "cut word missing" / "beat word
     missing" in the log).
   - then `VOICE=user ./build.sh final` (re-cuts with TEMPO=1.05) -> out/s18_final.mp4 (or the par plan: docs/PARALLEL_RENDER.md,
     src/par_measure.js + src/par_plan.py + src/render_par.js, as #17's FINAL_STEPS_17.md). After the install, NEVER run
     `VOICE=draft` (it overwrites build/voice.wav with Piper).
Never use any ElevenLabs / Roblox credentials from here: the user exports the audio file themselves.
