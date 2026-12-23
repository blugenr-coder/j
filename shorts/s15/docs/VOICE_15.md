# Voice #15 ("Every Raindrop = 1 Year")

**NOW: a PLACEHOLDER draft voice (Piper), NOT the user's.** The user has not recorded #15 yet. Everything (cuts, camera,
actions, sound cues) must be keyed on WORDS (`web/story/words.js` `W(line, 'word')`, sub-shot `at: 'word'`), never absolute
seconds, so the user's recording can be swapped in with only a re-check. NEVER ship the placeholder.

## The placeholder (setup, 2026-12-23)
- `python3 src/voice_draft.py` (Piper `voices/en_US-ryan-high.onnx`, offline; faster-whisper small.en word times, offline;
  forked from s14's: header, Whisper name prompt (Daniel, Mia, Mom, Mr. Hobbs, raindrop, umbrella, ...), NAMES + Hobbs / Mr,
  no sentence split and no sentence pause after "Mr.", default **LS 0.54** (s14 used 0.55) to land near the user's pace).
- Then `python3 src/align_words.py build/timing.json` (aligned 42 lines; every line's words == lines.json word for word, 0
  mismatched lines; word times monotonic).
- Result: `build/voice.wav` 138.21 s, `build/timing.json` total **138.807 s** (engine timeline 139.26 s), 42 lines, 476 words,
  207 wpm over the voice, every entry `src == 'piper'`. (#14 for comparison: the user took 134.5 s for 464 words with TEMPO 1.05;
  at that pace #15 = ~138 s.)
- Copy kept: `build/piper_backup/` (voice.wav + timing.json). The LS 0.55 first pass (140.19 s, and a wrong sentence pause after
  "Mr.") is in `/tmp/claude-0/s/949951425115/scratchpad/s15/setup/voice_ls055/` (not used).
- Listen check: `build/voice.wav` re-transcribed (src/transcribe.py) vs lines.json: 97.9 % word match; the only differences are
  Whisper writing numerals (22, 12, 10) and Piper's "Hobbs got" -> "hod scott", "drags" -> "jags", "rain" -> "reign" (Piper
  diction, placeholder only). Transcript: `/tmp/claude-0/s/949951425115/scratchpad/s15/setup/listen_tr.json`.
- Line starts (s, placeholder): 0 0.15 | 1 3.63 | 2 7.54 | 3 10.41 | 4 16.43 | 5 20.14 | 6 23.08 | 7 26.24 | 8 30.39 | 9 32.84 |
  10 36.32 | 11 40.63 | 12 43.58 | 13 45.55 | 14 48.39 | 15 50.77 | 16 52.82 | 17 55.02 | 18 57.59 | 19 60.04 | 20 62.15 |
  21 64.39 | 22 69.91 | 23 73.18 | 24 76.08 | 25 79.94 | 26 84.18 | 27 85.81 | 28 89.25 | 29 91.62 | 30 94.59 | 31 98.92 |
  32 101.38 | 33 103.47 | 34 107.29 | 35 110.77 | 36 114.99 | 37 118.29 | 38 121.54 | 39 124.82 | 40 130.22 | 41 134.75
  (full word table: build/timing.json). These WILL move with the user's voice: do not write them into any act.

## SWAPPING IN THE USER'S RECORDING (exact steps; as #13 / #14: docs of s14 VOICE_14.md, s13 VOICE_13.md)
All from the project root `/home/user/j/shorts/s15` unless noted. The scratch dir is `$V`
(e.g. `V=/tmp/claude-0/s/949951425115/scratchpad/s15voice`).

1. **Keep the placeholder** (voice_user.py reads the CURRENT build/timing.json for the line count and falls back to
   `build/lines/pNN.wav` + its word times for any line the recording lacks: do not delete build/lines, do not overwrite
   build/timing.json before step 5):
   ```
   mkdir -p build/piper_backup && cp build/voice.wav build/timing.json build/piper_backup/
   ```
2. **The recording -> 44.1 kHz mono** (voice_user.py asserts 44100):
   ```
   mkdir -p $V/user build/user
   ffmpeg -y -i /path/to/rec.mp4 -ac 1 -ar 44100 $V/user/src.wav
   ```
   Several takes: join them first (ffmpeg concat) in script order; cut_user_voice.py takes the first match after the previous line.
3. **Word transcript** (faster-whisper small.en, offline; the #15 name prompt is already in src/transcribe.py):
   ```
   HF_HUB_OFFLINE=1 python3 src/transcribe.py $V/user/src.wav $V/user/tr.json
   ```
   Check the printed segments: the whole story must be there.
4. **Map the script onto the words -> cuts.json.** `cut_user_voice.py` writes `cuts.json` in the CURRENT directory, so run it
   IN THE SCRATCH DIR (never in the project root):
   ```
   cd $V/user && python3 /home/user/j/shorts/s15/src/cut_user_voice.py tr.json /home/user/j/shorts/s15/lines.json; cd /home/user/j/shorts/s15
   ```
   It must print `lines 42`; fix every `NOT FOUND` (a Whisper spelling: add it to `words_of()` in src/cut_user_voice.py, or set
   that line's range in cuts.json by hand from tr.json, as #14 did for its line 38). Likely trouble spots in #15: "Mr. Hobbs",
   the numbers ("twelve", "seventeen", "twenty-two", "six-year-old's": numerals are handled by words_of), the count
   "One. Two. Three. Four. Five..." / "...Nine. Ten." (lines 33 / 35), the shouted "Not again!" / "The shelter! Run!".
5. **Cut, clean, time** (TEMPO 1.05 as #13 / #14; the line gaps + pauses.json):
   ```
   cp $V/user/src.wav $V/user/tr.json $V/user/cuts.json build/user/
   TEMPO=1.05 python3 src/voice_user.py          # prints: total ..s  user lines 42  placeholder lines 0
   cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json
   python3 src/align_words.py build/timing.json   # aligned 42 lines; any 'not heard:' word = check it
   ```
   (= `VOICE=user ./build.sh ...`, which runs the same three commands before rendering; after the swap NEVER run
   `VOICE=draft`: it overwrites build/voice.wav with Piper.)
6. **Check**: every `timing[i].src == 'user'` (42/42); every line's words == lines.json
   (`python3 -c "import json;T=json.load(open('build/timing.json'));L=json.load(open('lines.json'));print([i for i,x in enumerate(T['timing']) if [w['w'] for w in x['words']]!=L[i].split()])"` -> `[]`);
   total and pace (`python3 -c "import json;t=json.load(open('build/timing.json'));print(t['total'])"`); optionally the listen
   check (transcribe build/voice.wav, compare with lines.json).
7. **Re-check the edit** on the new timing: stills of every line (`STILLS=<dir> SHOTS=<lines> FRAC=0.5 node src/render.js stills 540 960`),
   360x640 clips of the busy lines (`T0= T1= node src/render_range.js video 360 640 24`): page errors 0 (a keyed word that is
   missing throws in words.js W()), cuts on sentence starts still, shot lengths still ~2-2.3 s median, crash-ins on their words,
   the count 1..10 growth still on its words, luma >= 65. Then update this file (FINAL: the user's recording) with the numbers.
