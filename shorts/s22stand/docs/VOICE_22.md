# Voice #22 ("We Sleep Standing Up")

## NOW: a PIPER PLACEHOLDER (not for shipping)
The user records their own voice later. Every camera key / action in the acts and every sound cue MUST be keyed to words
(`W(line, 'word', n)` on `E.TIMING.timing[i].words`), never to absolute seconds, so the edit follows the new voice once
`build/voice.wav` + `build/timing.json` are replaced by the steps below. The line starts listed here WILL MOVE: never type them
into a shot.

## The placeholder (made in setup, 2026-12-26), exactly as #19 did it
- `LS=0.52 GAP=0.40 SENT=0.37 COMMA=0.30 python3 src/voice_draft.py` (= `VOICE=draft ./build.sh ...`, whose defaults are these
  knobs). s19's script (via s21push), changed for #22 only in: the header, NAMES (Mia, Daniel, Danny, Dad, Mom), the Whisper name
  prompt, and `"I'M"` -> `"I'm"` before the ALL-CAPS-to-words pass (so "I'M SCARED TOO!" is read as words). WHISPER_X 1.06 on the
  lines tagged `whispers` in tags.json (10, 13, 17, 25, 27, 35); voices/en_US-ryan-high.onnx; pauses.json kept as the EXTRA over a
  0.18 s base gap (gap = GAP + (p - 0.18)). Caches in `build/lines/cache` (a re-run with the same knobs is seconds; a new LS
  re-reads every unit through Piper + faster-whisper, ~7 min). Log: `/tmp/claude-0/s/949951425115/scratchpad/s22stand/setup/voice_draft.log`.
- PACE: same knobs as #19, whose placeholder (3.09 w/s) matched the user's real pace (#19 user 142.6 s; #21 user 147.1 s for 440
  words). #22: **timing.json total 141.37 s (2:21), voice 140.77 s, 440 words, 188 wpm over the voice.** To re-pace faster toward
  ~2:05: `LS=0.45 GAP=0.24 SENT=0.25 COMMA=0.27 python3 src/voice_draft.py`; every shot is word-keyed, nothing else changes.
- How the shouted / one-word sentences are read: ALL-CAPS words are read as words ("CRASH." "DOWN." "HER" "MIA! TELL THE TRUTH!"
  "OKAY! GRANDPA PAINTED IT! TO SELL BOARDS!" "AT NIGHT, IF YOU LIE." -> crash / down / her / Mia, tell the truth / ...); runs of
  short sentences are read as one comma list (Piper swallows a one-word sentence read alone). The script's spelling and case come
  back in build/timing.json (align_words.py), so keys work on either voice.
- W keys: `normW` = lower case, everything but a-z 0-9 and the apostrophe stripped. So `W(20, 'crash')`, `W(18, 'thud')`,
  `W(19, 'yep')`, `W(26, 'down')`, `W(31, 'down')`, `W(0, 'down')`, `W(12, 'her')`, `W(28, 'truth')`, `W(28, 'mia')`,
  `W(32, 'tap')`, `W(33, 'grandpa')`, `W(30, 'awning')`; repeats are 0-based: `W(29, 'scared', 1)` (the 2nd "SCARED!"),
  `W(29, 'really', 1)`, `W(27, 'lying', 1)` ("They were lying." - the reveal word), `W(36, 'lie', 1)` (the last word);
  apostrophes stay: `W(1, "he's")`, `W(6, "mia's")`, `W(10, "mia's")`, `W(14, "friend's")`, `W(25, "didn't")`, `W(27, "weren't")`,
  `W(23, "i'm")`; quotes / dots go: `W(23, 'fine')` ("fine.\""), `W(12, 'me')` ("me..."), `W(19, 'asleep')`.
- NB the line-start keys: a W on a line's first word is the line start; `E.shotStart(i)` too.

## Placeholder result
- `build/voice.wav` 140.77 s, `build/timing.json` total **141.37 s**, 37/37 lines `src == 'piper'`, 440 words, every line's words
  equal lines.json word for word (0 mismatched lines). Squeezed (< 60 ms): only line 17 "I" in "Mia and I lay" (0.04 s; do not key
  a beat on `W(17, 'i')`). Copy kept in `build/piper_backup/` (voice.wav + timing.json).
- Listen check (faster-whisper small.en via src/transcribe.py on build/voice.wav vs lines.json): **94.8 %** (440 words, 417
  matched). Misses are Piper slurs, harmless for a placeholder but audible: "He's" -> "His", "Babies nap in hanging backpacks" ->
  "Baby's nap and hanging back decks", "square" -> "swear", "green, fuzzy bread" -> "green. For the bread", "Danny" -> "Dang",
  "Straps" -> "Shats", "Below," -> "Hello?", "onto the bakery awning" -> "and to the bakery yawning", "DOWN was" -> "That almost",
  "Tap." -> "Ta.", "TO SELL" -> "The cell", "lay down" -> "laid out", "the Long Man" (35) -> "the lawman". Transcript:
  `/tmp/claude-0/s/949951425115/scratchpad/s22stand/setup/listen/listen.txt` (+ tr.json).
- INSTALL REHEARSAL (the steps below run on the placeholder's own transcript): cut_user_voice.py finds **37/37 lines** (35 by the
  plain positional match, 7 and 30 by the new s22 alignment fallback), 1 PARTIAL (15: Piper's "Shats" for "Straps" leaves 6/8
  words), 0 NOT FOUND; voice_user.py (TEMPO=1.05) + align_words.py then give 37/37 `src: 'user'`, words == lines.json, total
  132.0 s. Rehearsal dir: `/tmp/claude-0/s/949951425115/scratchpad/s22stand/setup/rehearse/` (log `.../listen/rehearsal.txt`).
- Peak words (placeholder times, they WILL MOVE): 0 "lie" 1.25 / "Long Man" 2.28; 1 "slide" 5.25; 7 "Fresh" 26.09 (the bread);
  8 "giant" 28.17; 11 "snapped." 39.75 / "flat" 40.62; 12 "tapped" 42.99 / "HER" 43.14 / "sun" 44.14; 15 "smashed." 53.05;
  16 "Seven." 60.71; 18 "Thud." 65.59 / "eyeless" 66.37; 19 "Yep." 72.49; 20 "CRASH." 73.13 / "exploded." 74.00 / "grabbed" 75.22;
  21 "ankle." 77.28 / "yanked" 78.17; 24 "squeezed." 87.19; 26 "DOWN." 95.72; 27 "lying." 101.83 (the reveal); 28 "TRUTH!" 103.86 /
  "SCARED TOO!" 105.53; 29 "SCARED!" 107.42; 30 "opened." 110.68 / "dropped." 111.52 / "awning." 114.20; 31 "scratched" 116.44 /
  "LIE." 120.26; 32 "Tap." 123.27; 33 "GRANDPA" 126.70; 35 "past." 136.96; 36 "lie." 140.53 (last word).
- Line starts (s, placeholder): 0 0.15 | 1 3.79 | 2 7.37 | 3 11.80 | 4 15.25 | 5 17.59 | 6 20.15 | 7 23.18 | 8 27.20 | 9 30.96 |
  10 35.72 | 11 39.28 | 12 41.63 | 13 45.42 | 14 49.11 | 15 52.78 | 16 56.32 | 17 61.99 | 18 65.59 | 19 69.94 | 20 73.13 |
  21 76.83 | 22 80.02 | 23 83.40 | 24 86.94 | 25 89.46 | 26 92.28 | 27 96.70 | 28 103.04 | 29 106.52 | 30 110.39 | 31 115.33 |
  32 121.22 | 33 126.02 | 34 130.06 | 35 134.16 | 36 138.07. THESE WILL MOVE: never type them into a shot.
- Line 36's ending: SCRIPT.md wants a 1.5 s overhead hold on the two kids asleep after "We just never lie.". The engine's timeline
  ends CAM.tail (1.7 s, sets.js) after the last word; timing total = voice end + 0.6 s (voice_draft.py TAIL) / + 0.8 s
  (voice_user.py). The act / sound part checks the hold fits (render_par / par_plan count N = ceil(total x 30)).
- Line 19's "Yep." gag: pauses.json gives line 19 only 0.2 s after (SCRIPT: one beat, do not kill the danger).

## Installing the user's recording (all from /home/user/j/shorts/s22stand)
The user reads `docs/story22/ELEVENLABS.txt` (= lines.json; the bracketed delivery tags [scared] [laughs] [sighs] [whispers]
[shouting] [sad] [excited] are NOT spoken), one take, in order.

1. Keep the placeholder as the fallback base (voice_user.py falls back to `build/lines/pNN.wav` + the CURRENT build/timing.json
   for any line the recording lacks, and for a PARTIAL line's missing words; so do NOT delete build/lines or overwrite
   build/timing.json first): `mkdir -p build/piper_backup && cp -n build/timing.json build/voice.wav build/piper_backup/` (already
   done once in setup).
2. The recording -> 44.1 kHz mono (voice_user.py asserts 44100):
   `mkdir -p build/user && ffmpeg -y -i /path/to/recording.(wav|mp3|m4a|mp4) -ac 1 -ar 44100 build/user/src.wav`
   (several takes: concat them in script order first, e.g.
   `ffmpeg -i a.wav -i b.wav -filter_complex "[0][1]concat=n=2:v=0:a=1" -ac 1 -ar 44100 build/user/src.wav`;
   a retake after the original: cut_user_voice takes the first match, so cut the bad take out first; leading / trailing
   chatter: trim with `-ss` / `-to` after `-i`).
3. TRANSCRIBE (faster-whisper small.en, offline; the #22 name prompt in src/transcribe.py: Daniel, Mia, Danny, the Mayor, the
   baker, the Long Man, Fresh today!, triple straps, Big promotion today!, Thud, eyeless, Yep, CRASH, I'm... fine, DOWN, TELL THE
   TRUTH!, I'M SCARED TOO!, the bakery awning, AT NIGHT, IF YOU LIE, Tap, OKAY! GRANDPA PAINTED IT! TO SELL BOARDS!):
   `HF_HUB_OFFLINE=1 python3 src/transcribe.py build/user/src.wav build/user/tr.json` -- check the whole story is there (the
   printout lists every segment with its start time; ~1-2 min for 2:20 of audio).
4. **THE SHORT / SHOUTED WORDS (check before step 5).** Whisper can DROP a short shouted word or glue it to its neighbour. For
   #22 check in build/user/tr.json: "CRASH." (20), "Thud." (18), "Yep." (19), "DOWN." (26, the last word of the line), "Tap." (32),
   "Ever." (2), "Seven." (16), "Board and all." (8), "OKAY!" (33), "I'm... fine." (23), "HER" (12), "Me too." (35). If a word is
   missing, find it in the waveform and INSERT it into tr.json at its real time (a `[start, end, " Crash."]` entry in that
   segment's `w` list, in time order). To find it:
   - the printout of step 3 gives the segment start; the word sits in the gap Whisper left before / after its neighbours;
   - `python3 -c "import soundfile as sf,numpy as np;x,sr=sf.read('build/user/src.wav');a,b=<t0>,<t1>;s=x[int(a*sr):int(b*sr)];r=[20*np.log10(np.sqrt(np.mean(s[k:k+441]**2))+1e-9) for k in range(0,len(s)-441,441)];print(' '.join(f'{a+k*0.01:.2f}:{v:.0f}' for k,v in enumerate(r) if v>-35))"`
     lists the loud 10 ms frames between t0 and t1 (a shouted word is a ~0.25-0.5 s loud run between two quiet gaps);
   - or render the stretch as an image: `ffmpeg -y -ss <t0> -t 3 -i build/user/src.wav -filter_complex showwavespic=s=1200x200 /tmp/claude-0/s/949951425115/scratchpad/s22stand/wave.png`
     and look at it.
5. CUT: map the script onto the words:
   `cd build/user && python3 ../../src/cut_user_voice.py tr.json ../../lines.json; cd ../..` -> build/user/cuts.json
   (+ partial.json: `{}` when every line was found whole). Fix every `NOT FOUND` / `PARTIAL` (80 % of a line's words must match
   in order): add Whisper's spelling to `words_of()` in src/cut_user_voice.py (the alias tables), a two-word spelling to the `JOIN`
   table, a one-word-for-two to `SPLIT`, a multi-word mishearing to `SEQ`.
   s22 changes to the matcher (already in):
   - the s22 alias table: longman / longmen / lawman -> "long man"; yup / yap / yip / yeep -> yep; ok / okey -> okay;
     grampa / granpa / gramps / grandad / granddad / grandpas -> grandpa; crashed / crashes / krash / crush -> crash;
     thudd / thuds / thug / thut -> thud; taps -> tap; dany / dani / danni / denny / dang -> danny; mias / maya's -> mia's;
     eyless -> eyeless; awnings / owning / yawning -> awning (the script has "yawned", never "yawning"); cell / sel -> sell;
     baby's / babys -> babies; backpack -> backpacks;
   - JOIN: eye less / i less -> eyeless, under neath, no body, sun rise, roof tops, every body, o k -> okay, back packs, on to ->
     onto, long men -> long man;
   - NEW alignment fallback: when the positional match fails (ONE inserted / dropped word shifts the rest of the line: "green,
     fuzzy bread" heard as "green. For the bread"), the line is aligned in order (difflib) against a window of n+3 transcript words
     starting on the line's first or second word; >= 80 % must match; printed as `ALIGNED i (k/n words in order)`. Check those
     lines by ear after step 6.
   - NB the older tables stay (script and transcript go through the same maps): s20's 'rule' -> 'role' maps the script's "rule"
     (4, 17) the same way (harmless); s21's boom / bonk / crack entries do not occur in #22.
   - Known matcher limit: a line's range ends on its n-th matched transcript word; if Whisper splits the LAST word in two
     ("backpacks" -> "back decks"), the range can stop before the second half. After step 6 listen to line ends (3, 26 "DOWN.",
     36 "lie.") and, if clipped, fix the word in tr.json (merge the two tokens) and re-run step 5.
   A line the user changed or skipped falls back to Piper (audible): re-record it, or edit lines.json AND the shots that key on
   its words (THE WORDS DO NOT CHANGE without the user's say-so).
6. TEMPO + ALIGN: cut, clean, speed and time it (TEMPO=1.05 as #13-#21), then put the script's spelling on the recorded word times:
   `TEMPO=1.05 python3 src/voice_user.py && cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json && python3 src/align_words.py build/timing.json`
   (= `VOICE=user ./build.sh draft` without the render). voice_user.py keeps the speaker's pauses up to 0.45 s inside a line,
   0.18 s between lines + pauses.json, highpass + compressor + loudnorm -15, the s15 line-boundary fix. align_words prints
   `not heard:` for squeezed words.
7. Checks:
   - every entry `src == 'user'` (37/37) and the words match lines.json:
     `python3 -c "import json;t=json.load(open('build/timing.json'));L=json.load(open('lines.json'));print(t['total'],[x['src'] for x in t['timing']].count('user'),[i for i,x in enumerate(t['timing']) if [w['w'] for w in x['words']]!=L[i].split()],[x['i'] for x in t['timing'] if 'placeholder_tail' in x])"`
   - the peak words the crash-ins and the SFX key on (each must have its own time, not a squeezed 0.05 s slot):
     `python3 -c "import json;t=json.load(open('build/timing.json'));[print(i,[(w['w'],w['s'],round(w['e']-w['s'],2)) for w in t['timing'][i]['words']]) for i in (0,1,8,11,12,15,16,18,19,20,21,24,26,27,28,29,30,31,32,33,35,36)]"`
   - listen check: re-transcribe build/voice.wav with src/transcribe.py and compare with lines.json (#15 99.8 %, #16 100 %,
     #17 99.1 %, #21 99.8 %).
   - stills + clips on the new timing (`STILLS=... SHOTS=... FRAC=0.5 node src/render.js stills 540 960`,
     `T0= T1= node src/render_range.js video 360 640 24`): page errors 0; the engine warns `no shot for line i` if lines changed,
     and word keys fall back to a line fraction when a word is missing (look for "cut word missing" / "beat word missing").
   - then the par plan + 1080 render as /home/user/j/shorts/s21push/docs/FINAL_STEPS_21.md (par_measure.js -> par_plan.py ->
     render_chunks.js; out/s22_final.mp4). After the install, NEVER run `VOICE=draft` (it overwrites build/voice.wav with Piper).
Never use any ElevenLabs / Roblox credentials from here: the user exports the audio file themselves.
