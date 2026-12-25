# Voice #19 ("Never Sit Down")

## NOW: a PIPER PLACEHOLDER (not for shipping)
The user records their own voice later. Every camera key / action in the acts and every sound cue MUST be keyed to words
(`W(line, 'word', n)` on `E.TIMING.timing[i].words`), never to absolute seconds, so the edit follows the new voice once
`build/voice.wav` + `build/timing.json` are replaced by the steps below. The line starts listed here WILL MOVE: never type them
into a shot.

## The placeholder (made in setup, 2026-12-25)
- `LS=0.52 GAP=0.40 SENT=0.37 COMMA=0.30 python3 src/voice_draft.py` (s18's script: header, NAMES (Mia, Daniel, Dad, Mom) and the
  Whisper name prompt updated for #19; WHISPER_X 1.06 on the lines tagged `whispers` in tags.json; voices/en_US-ryan-high.onnx;
  pauses.json kept as the EXTRA over a 0.18 s base gap: every listed gap = 0.40 + (p - 0.18), checked). Caches in
  `build/lines/cache` (a re-run with the same LS is ~5 s; a new LS re-reads every unit through Piper + faster-whisper, ~7 min).
  Logs: `/tmp/claude-0/s/949951425115/scratchpad/s19chair/setup/voice_draft2.log` (LS 0.52 / GAP 0.34 / SENT 0.34 = 137.8 s) and
  `.../setup/voice_draft3.log` (this one).
- PACE: the brief asks for ~2.9-3.1 words/s AND a total of ~1:55-2:05; for 440 words these conflict (2.9-3.1 w/s = 142-152 s;
  1:55-2:05 = 3.5-3.8 w/s). #18 chose the total (placeholder 2:04) and the user's real read then came in at **142.6 s
  (3.09 w/s)**; #15 141.1 s (3.19), #17 131.8 s (3.28), #13 139.6 s (3.45). So #19's placeholder matches the user's REAL pace:
  **timing.json total 142.316 s (2:22), 3.09 w/s**, 186 wpm over the voice. The shots planned on it will have about the
  durations the user's voice gives them. To re-pace faster toward 2:05 (the s18 placeholder knobs):
  `LS=0.45 GAP=0.24 SENT=0.25 COMMA=0.27 python3 src/voice_draft.py` (~124 s); every shot is word-keyed, nothing else changes.
- How the shouted / one-word sentences are read: ALL-CAPS words are read as words ("GULP." "SCRAPE." "THOOM." "MIA, PUT IT BACK!"
  -> gulp / scrape / thoom / Mia, put it back); runs of short sentences are read as one comma list ("Flip. Flip. Flip. Stool.
  Bench." -> "Flip, flip, flip, stool, bench"; "SCRAPE. SCRAPE." likewise), because Piper swallows a one-word sentence read
  alone. The script's spelling and case come back in build/timing.json (align_words.py), so keys work on either voice.
- W keys: `normW` = lower case, everything but a-z 0-9 and the apostrophe stripped. So `W(1, 'gulp')`, `W(8, 'scrape')`,
  `W(24, 'scrape', 1)` (the 2nd), `W(32, 'thoom')`, `W(7, 'back')`, `W(29, 'flip')`, `W(33, '1987')`; hyphens vanish:
  "upside-down" -> `W(12, 'upsidedown')`, "twelve-hour" -> `W(15, 'twelvehour')`; apostrophes stay: `W(2, "whoever's")`,
  `W(17, "dad's")`, `W(36, "mia's")`; quotes go: `W(7, 'they')`, `W(13, 'daniel')`.

## Placeholder result
- `build/voice.wav` 141.72 s, `build/timing.json` total **142.316 s**, 38/38 lines `src == 'piper'`, 440 words, every line's words
  equal lines.json word for word (0 mismatched lines). Squeezed (< 60 ms): only line 6 "Mia" (0.02 s: Piper ran "sister Mia"
  together, as in #18; do not key a beat on `W(6, 'mia')`). Copy kept in `build/piper_backup/` (voice.wav + timing.json).
- Listen check (faster-whisper small.en on build/voice.wav vs lines.json): **95.5 %** (442 normalised words, 422 matched). Misses are
  Piper slurs, harmless for a placeholder but audible: "one shoe" -> "one chew", "square. It burps" -> "swear and burps", "photo" ->
  "toto", "one leg" -> "one like", "Face in the" -> "facing the", "It ate" -> "It ache", "Swaying" -> "Swang", "SCRAPE." (16) ->
  "straight", "opened" -> "open", "leaned" -> "laying", "Grab a leg!" -> "Rabbit light", "THOOM." -> "Thume". Transcript:
  `/tmp/claude-0/s/949951425115/scratchpad/s19chair/setup/listen/listen.txt` (+ tr.json). The same transcript run through
  cut_user_voice.py (a rehearsal of the install below) finds **38/38 lines, 0 PARTIAL, 0 NOT FOUND** after the s19 matcher fixes
  (below).
- Peak words (placeholder times, they WILL MOVE): 0 "down." 1.65 / "eats" 3.87; 1 "GULP." 5.04; 3 "burps." 12.55; 7 "BACK!" 25.59;
  8 "SCRAPE." 28.28; 9 "GULP." 32.07; 10 "BACK!" 36.07; 16 "SCRAPE." 57.63; 18 "GULP." 62.97; 19 "burped." 67.93; 22 "squeaky"
  75.66 / "opened." 77.04; 24 "SCRAPE." 83.03 + 83.86; 29 "flip" 105.60; 30 "Flip." 106.77 / 107.40 / 108.06, "limp." 111.41;
  31 "leg!" 116.20; 32 "THOOM." 117.00; 36 "twitched." 135.54; 37 "up?" 141.54.
- Line starts (s, placeholder): 0 0.15 | 1 5.04 | 2 7.50 | 3 10.51 | 4 13.60 | 5 16.64 | 6 19.83 | 7 23.13 | 8 26.47 | 9 30.46 |
  10 33.80 | 11 37.04 | 12 40.36 | 13 44.39 | 14 47.85 | 15 51.24 | 16 55.35 | 17 58.51 | 18 61.67 | 19 66.10 | 20 68.85 |
  21 72.16 | 22 75.17 | 23 78.10 | 24 83.03 | 25 87.86 | 26 91.25 | 27 96.67 | 28 101.18 | 29 105.05 | 30 106.77 | 31 112.20 |
  32 117.00 | 33 120.00 | 34 125.14 | 35 129.07 | 36 132.72 | 37 136.60. THESE WILL MOVE: never type them into a shot.
- Line 37's ending: SCRIPT.md wants cut to black on "Which way is it up?", hold 0.5 s, then a 1-second SCRAPE over black. Key the
  black on the END of `W(37, 'up')` (word `.e`); the engine's timeline ends CAM.tail after the last word. The 1.5 s (0.5 s black +
  1 s SCRAPE) after "up?" must fit in the timeline: the sound / act part sets the tail (render_par / par_plan count
  N = ceil(timing.json total x 30): timing total = voice end + 0.6 s in voice_draft.py (TAIL), + 0.8 s in voice_user.py; raise the tail or
  pad the timing total if the SCRAPE needs it).
- Line 29 "Mia... flip it." is quiet; pauses.json gives it 0.6 s after (no SCRAPE there, per SCRIPT.md).
- The s18-only line-37 hack in src/voice_user.py (a forced 1.2 s gap before "don't move.") is REMOVED for #19.

## Installing the user's recording (all from /home/user/j/shorts/s19chair)
The user reads `docs/story19/ELEVENLABS.txt` (= lines.json; the bracketed delivery tags [laughs] [shouting] [scared] [whispers]
[sad] [excited] [sighs] are NOT spoken), one take, in order.

1. Keep the placeholder as the fallback base (voice_user.py reads the CURRENT build/timing.json line count and falls back to
   `build/lines/pNN.wav` for any line the recording lacks, so do NOT delete build/lines or overwrite build/timing.json first):
   `mkdir -p build/piper_backup && cp -n build/timing.json build/voice.wav build/piper_backup/` (already done once in setup).
2. The recording -> 44.1 kHz mono (voice_user.py asserts 44100):
   `mkdir -p build/user && ffmpeg -y -i /path/to/recording.(wav|mp3|m4a|mp4) -ac 1 -ar 44100 build/user/src.wav`
   (several takes: concat them in script order first, e.g.
   `ffmpeg -i a.wav -i b.wav -filter_complex "[0][1]concat=n=2:v=0:a=1" -ac 1 -ar 44100 build/user/src.wav`;
   a retake after the original: cut_user_voice takes the first match, so cut the bad take out first; leading / trailing
   chatter: trim with `-ss` / `-to` after `-i`).
3. Word transcript (faster-whisper small.en, offline; the #19 name prompt: Daniel, Mia, Dad, the Big Chair, GULP, SCRAPE, THOOM,
   "Mia, put it back!", the porch swing, the bakery stool, the mashed potatoes, the dentist chair, high chairs, a marching band,
   the mailman from 1987, the official Chair Flipper):
   `HF_HUB_OFFLINE=1 python3 src/transcribe.py build/user/src.wav build/user/tr.json` -- check the whole story is there
   (the printout lists every segment with its start time; ~1-2 min for 2:20 of audio).
4. **THE SOUND WORDS (check before step 5).** Whisper can DROP a shouted sound word entirely ("GULP." lines 1 / 9 / 18,
   "SCRAPE." lines 8 / 16 / 24 x2, "THOOM." line 32), or glue it to the word next to it. #18 lost "CRUNCH." this way. For each of
   those lines, look in build/user/tr.json: if the word is missing, find it in the waveform and INSERT it into tr.json at its real
   time (a `[start, end, " Gulp."]` entry in that segment's `w` list, in time order), as #18 did for "CRUNCH.". To find it:
   - the printout of step 3 gives the segment start; the word sits in the gap Whisper left before / after its neighbours;
   - `python3 -c "import soundfile as sf,numpy as np;x,sr=sf.read('build/user/src.wav');a,b=<t0>,<t1>;s=x[int(a*sr):int(b*sr)];r=[20*np.log10(np.sqrt(np.mean(s[k:k+441]**2))+1e-9) for k in range(0,len(s)-441,441)];print(' '.join(f'{a+k*0.01:.2f}:{v:.0f}' for k,v in enumerate(r) if v>-35))"`
     lists the loud 10 ms frames between t0 and t1 (a sound word is a ~0.25-0.5 s loud run between two quiet gaps);
   - or render the stretch as an image: `ffmpeg -y -ss <t0> -t 3 -i build/user/src.wav -filter_complex showwavespic=s=1200x200 /tmp/claude-0/s/949951425115/scratchpad/s19chair/wave.png`
     and look at it.
   Also check "PUT IT BACK!" (7, 10), "Flip. Flip. Flip." (30: three words, not one), "Mia... flip it." (29, quiet: Whisper may
   miss a whispered line: same fix), "...Nope." (14).
5. Map the script onto the words:
   `cd build/user && python3 ../../src/cut_user_voice.py tr.json ../../lines.json; cd ../..` -> build/user/cuts.json
   (+ partial.json: `{}` when every line was found whole).
   Fix every `NOT FOUND` / `PARTIAL` (80 % of a line's words must match in order): add Whisper's spelling to `words_of()` in
   src/cut_user_voice.py (the alias table `t = {"it's": 'its', ..., 'gulp': 'gulp', 'glup': 'gulp', ...}`), a two-word spelling
   to the `JOIN` table, or a one-word-for-two to the `SPLIT` table under it. s19 changes to the matcher (already in):
   - aliases: glup / gulps / gulped -> gulp; scrapes / scraped / scrap -> scrape; thooom / thum / thoomp / whoom / boom / voom /
     doom / thume / thoum / tume / thewm -> thoom (the script has no boom / doom); maya / mya / mea -> mia; flipers -> flippers;
   - JOIN: "tho om" / "th oom" -> thoom, "whoever is" -> whoever's (line 2), "dent ist" -> dentist;
   - "nineteen eighty-seven" -> 1987 (line 33), "100 years" (say() = "one hundred") -> "a hundred" (line 32);
   - SPLIT: "Everyone went limp" -> every one (line 30; line 31's "Everyone!" stays one word), "facing the" -> face in (line 5);
   - a line with a dropped or merged word no longer swallows the first word of the NEXT line (the rehearsal: line 31's "Grab a
     leg!" heard as "rabbit light" made line 31's window run over line 32's "THOOM.", and 32 was NOT FOUND): trailing words that
     do not match the line's own last words but start the next line's script are given back.
   LIKELY VARIANTS for #19:
   - "GULP." (1, 9, 18) -> "Gulp." / "Gulp!" / "GULP" all match (case + punctuation ignored); "Gulped" aliased. Line 1 is 7 words
     (1 miss allowed). If Whisper drops it: step 4.
   - "SCRAPE." (8, 16, 24 x2) -> "Scrape!" fine; "Scraped" / "Scrap" aliased; "straight" (the Piper slur) is NOT aliased (the
     script has no "straight", but a human "scrape" will not be heard as it). Line 24 "SCRAPE. SCRAPE." must be two words.
   - "THOOM." (32) -> "Thoom" / "Boom" / "Thum" / "Doom" / "Thume" aliased; anything else: add it, or step 4. Line 32 is 9 words:
     only 1 miss allowed.
   - "MIA, PUT IT BACK!" (7, 10) -> "Mia, put it back!" / "Mia! Put it back!" match. "Maya" / "Mya" aliased.
   - "whoever's" (2) -> "whoever's" / "whoever is" (joined). "upside-down" (12) and "Upside down" (28, 32) both -> upside down.
   - "twelve-hour" (15) -> "12-hour" / "twelve hour" fine (say(12) = twelve, the hyphen splits).
   - "1987" (33) -> "1987" or "nineteen eighty-seven" (merged). "a hundred years" (32) -> "100 years" (mapped).
   - "Chair Flipper" (36) -> "chair flipper" fine. "Nope." (14) short: "...Nope." -> "Nope" fine.
   - "High chairs" (23) / "High chair" (30) fine; "highchair" (one word) would cost one word: add a SPLIT if a line fails.
   A line the user changed or skipped falls back to Piper (audible): re-record it, or edit lines.json AND the shots that key on
   its words (THE WORDS DO NOT CHANGE without the user's say-so).
6. Cut, clean, speed and time it (TEMPO=1.05 as #13-#18), then put the script's spelling on the recorded word times:
   `TEMPO=1.05 python3 src/voice_user.py && cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json && python3 src/align_words.py build/timing.json`
   (= `VOICE=user ./build.sh draft` without the render). voice_user.py keeps the speaker's pauses up to 0.45 s inside a line,
   0.18 s between lines + pauses.json, highpass + compressor + loudnorm -15, the s15 line-boundary fix. align_words prints
   `not heard:` for squeezed words.
7. Checks:
   - every entry `src == 'user'` (38/38) and the words match lines.json:
     `python3 -c "import json;t=json.load(open('build/timing.json'));L=json.load(open('lines.json'));print(t['total'],[x['src'] for x in t['timing']].count('user'),[i for i,x in enumerate(t['timing']) if [w['w'] for w in x['words']]!=L[i].split()])"`
   - the peak words the crash-ins and the SFX key on (each must have its own time, not a squeezed 0.05 s slot):
     `python3 -c "import json;t=json.load(open('build/timing.json'));[print(i,[(w['w'],w['s'],round(w['e']-w['s'],2)) for w in t['timing'][i]['words']]) for i in (0,1,3,7,8,9,10,16,18,19,22,24,29,30,32,36,37)]"`
     (0 "eats" 1 "GULP." 3 "burps." 7 / 10 "BACK!" 8 / 16 "SCRAPE." 9 / 18 "GULP." 19 "burped." 22 "squeaky" "opened." 24 "SCRAPE."
     x2 29 "flip" 30 "Flip." x3 "limp." 32 "THOOM." 36 "twitched." 37 "up?")
   - listen check: re-transcribe build/voice.wav with src/transcribe.py and compare with lines.json (#15 99.8 %, #16 100 %,
     #17 99.1 %).
   - stills + clips on the new timing (`STILLS=... SHOTS=... FRAC=0.5 node src/render.js stills 540 960`,
     `T0= T1= node src/render_range.js video 360 640 24`): page errors 0; the engine warns `no shot for line i` if lines
     changed, and word keys fall back to a line fraction when a word is missing (look for "cut word missing" / "beat word
     missing" in the log).
   - then the par plan + 1080 render as /home/user/j/shorts/s18frost/docs/FINAL_STEPS_18.md steps 3-4 (par_measure.js ->
     par_plan.py -> render_chunks.js; out/s19_final.mp4). After the install, NEVER run `VOICE=draft` (it overwrites
     build/voice.wav with Piper).
Never use any ElevenLabs / Roblox credentials from here: the user exports the audio file themselves.
