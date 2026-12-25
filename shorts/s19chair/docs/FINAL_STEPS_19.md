# #19 "Never Sit Down": final steps (voice install -> par plan -> 1080 render -> audio -> mux)

All commands run from `/home/user/j/shorts/s19chair`. Every shot, camera key and sound cue is keyed to words
(`W(line, 'word', n)` on build/timing.json; docs/shotlist.md, web/story/act1-3.js, web/story/cues.js), so a new voice needs only
steps 1-2 and a fresh par plan (step 3). Nothing in the acts or in cues.js changes.

STATE AT VERIFY (2026-12-25 ~23:00 UTC): the narration is the **PIPER PLACEHOLDER** (docs/VOICE_19.md): build/voice.wav 141.72 s,
build/timing.json total 142.316 s, 38/38 lines `src == 'piper'`, and the words match lines.json. The **engine timeline is 143.38 s**:
last word end + CAM.tail 1.7 s (see "The end" below). A copy of the placeholder is in build/piper_backup/. The user records their
own voice: do step 1. **There is no build/par_plan.json yet.** It must be measured on the user's timing (step 3). No 1080 render
has been made. After the install NEVER run `VOICE=draft ./build.sh`, because it overwrites build/voice.wav with Piper.

## The end (fixed in the verify pass: read this once)
SCRIPT.md: cut to black on "Which way is it up?", hold 0.5 s, then a 1 s SCRAPE over the black. The black card (act3 `A3Black`) is
drawn from `TM[37].end + 0.04`. The end scrape (cues.js `endScrape`) starts 0.5 s later and ends 1.54 s after the last line's
end. The engine default tail (1.1 s after the last word) cut the film 0.5 s into that scrape, and render_par.js / par_plan.py
counted frames on the bare timing.json total, which is shorter still. Fixed:
- `web/story/sets.js`: `CAM = { fov: 85, tail: 1.7 }`. TOTAL = max(timing total, last word end + 1.7) = 143.38 s on the placeholder.
- `src/render_par.js`, `src/par_plan.py`, `src/par_measure.js`: these count `filmTotal()` = the same max(timing total, last word
  end + 1.7). The frame count is N = ceil(TOTAL x 30), the same as src/render.js and the mix length (audio.py uses events.json
  `total` = TOTAL). If you change CAM.tail, change FILM_TAIL in those three files too.
- `CAPCFG.holdLast 0.06` (sets.js): the last caption ("up") goes off at the cut to black instead of staying up over the black.

## 1. Install the user's voice
The user reads `docs/story19/ELEVENLABS.txt` (= lines.json) in one take, in order. The bracketed delivery tags ([laughs] [shouting]
[scared] [whispers] [sad] [excited] [sighs]) are NOT spoken. Full notes and the likely Whisper spellings: docs/VOICE_19.md,
"Installing the user's recording".
```bash
cd /home/user/j/shorts/s19chair
# keep the placeholder as the fallback base (voice_user.py falls back to build/lines/pNN.wav for a missing line; do NOT delete
# build/lines and do NOT overwrite build/timing.json by hand first)
mkdir -p build/piper_backup && cp -n build/timing.json build/voice.wav build/piper_backup/ 2>/dev/null || true
# NB build/user/ currently holds the cut_user_voice REHEARSAL on the Piper audio (src.wav = Piper): it is overwritten here
mkdir -p build/user && ffmpeg -y -i /path/to/recording.wav -ac 1 -ar 44100 build/user/src.wav        # mp3 / m4a / mp4 work too
#   several takes: ffmpeg -i a.wav -i b.wav -filter_complex "[0][1]concat=n=2:v=0:a=1" -ac 1 -ar 44100 build/user/src.wav
#   chatter before / after: add -ss <start> -to <end> after -i
HF_HUB_OFFLINE=1 python3 src/transcribe.py build/user/src.wav build/user/tr.json                     # word transcript (offline, ~1-2 min)
```
**Check the sound words before cutting.** Whisper can drop a shouted sound word or glue it to the next word: "GULP." (lines 1, 9, 18),
"SCRAPE." (8, 16, 24 x2), "THOOM." (32). Also check "Flip. Flip. Flip." (30, three words), the quiet "Mia... flip it." (29) and
"...Nope." (14). If one is missing from build/user/tr.json, insert it at its real time as a `[start, end, " Gulp."]` entry in that
segment's `w` list, in time order. docs/VOICE_19.md step 4 has a loud-frame finder and a waveform-picture command for this.
```bash
(cd build/user && python3 ../../src/cut_user_voice.py tr.json ../../lines.json)                      # -> cuts.json (+ partial.json {})
#   fix every "NOT FOUND" / "PARTIAL": add Whisper's spelling to the alias table in src/cut_user_voice.py words_of(), a two-word
#   spelling to JOIN, or a one-word-for-two to SPLIT (aliases already in: glup/gulped -> gulp, scraped/scrap -> scrape,
#   boom/thum/doom/thume/... -> thoom, maya/mya -> mia, "nineteen eighty-seven" -> 1987, "100 years" -> a hundred,
#   "whoever is" -> whoever's, "every one" split on line 30). Line 32 "THOOM. Upside down, ..." is 9 words: only 1 miss allowed.
TEMPO=1.05 python3 src/voice_user.py && cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json \
  && python3 src/align_words.py build/timing.json                                                     # script spelling on the word times
```

## 2. Check the timing (fast, no render)
```bash
python3 -c "import json;t=json.load(open('build/timing.json'));L=json.load(open('lines.json'));print(t['total'],[x['src'] for x in t['timing']].count('user'),[i for i,x in enumerate(t['timing']) if [w['w'] for w in x['words']]!=L[i].split()])"
#   -> total, 38, []   (38 user lines, no line whose words differ from lines.json)
python3 -c "import json;t=json.load(open('build/timing.json'));[print(i,[(w['w'],w['s'],round(w['e']-w['s'],2)) for w in t['timing'][i]['words']]) for i in (0,1,3,7,8,9,10,16,18,19,22,24,29,30,32,36,37)]"
#   each peak word needs its own time, not a squeezed 0.05 s slot: 0 "eats" 1 / 9 / 18 "GULP." 3 "burps." 7 / 10 "BACK!"
#   8 / 16 "SCRAPE." 19 "burped." 22 "squeaky" "opened." 24 "SCRAPE." x2 29 "flip" 30 "Flip." x3 "limp." 32 "THOOM."
#   36 "twitched." 37 "up?"
python3 -c "import json;t=json.load(open('build/timing.json'));lw=t['timing'][-1];print('film end', max(t['total'], lw['words'][-1]['e']+1.7))"
```
Picture check on the new timing. Use ONE chromium at small sizes only. The page boots in ~1-3 min on the shared cores.
```bash
STILLS=build/stills_new FRAC=0.5 node src/render.js stills 540 960       # page errors must be 0; look at every still
#   the log must have no "cut word missing" / "beat word missing" / "no shot for line" / "cues.js: cue words not in the voice"
T0=0 T1=12 OUT=build/v19_hook node src/render_range.js video 360 640 24  # -> build/v19_hook.mp4 (+ _frames.mp4, _events.json)
```

## 3. The parallel plan: build/par_plan.json (3 lanes, balanced by MEASURED cost)
Measure this on the CURRENT (user) timing. The total and the frame count change with it, and render_par.js throws if the
ranges do not tile 0..N.
```bash
node src/par_measure.js 2          # ~5-10 min (boot + ~72 samples): fresh 540x960 page, every 2 s -> build/par_measure.json
python3 src/par_plan.py 3 30       # -> build/par_plan.json: 3 ranges of equal measured cost (outliers clamped 2.5 x local median)
python3 -c "import json;p=json.load(open('build/par_plan.json'));print(p['total_s'],p['frames'],p['ranges'],p['est_cost_share'])"
#   total_s must be the film end printed in step 2 (last word end + 1.7), frames = ceil(total_s x 30)
```

## 4. Render 1080x1920 30 fps (resumable chunks)
```bash
rm -rf build/chunks                # only after a re-measure (old .done markers would be reused)
PAR_PLAN=build/par_plan.json node src/render_chunks.js 1080 1920 30 4
#   3 lanes (the plan's ranges) x 4 chunks each, run as src/render_par.js workers (PAR_WARM=2 warm-up frames each);
#   chunk 0 also writes build/events.json. A container restart loses only the chunks in flight: run the same command again.
#   -> build/chunks/c*.mp4 + list.txt -> build/frames.mp4 (concat, no re-encode)
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames,width,height -of csv=p=0 build/frames.mp4
#   -> 1080,1920,<N = frames in build/par_plan.json>
```
src/page.js waits up to 900 s for READY (the #18 value).

## 5. Sound mix
```bash
python3 src/audio.py build/events.json build/mix.wav
#   prints (placeholder values): s19: music 13 sections (-10.0 dB re speech), silences 3 (2 pure), scrape env ~21 %, end scrape
#   at <TM[37].end + 0.54>; speech rms ~-14.8 dBFS; music -9.8 dB under it; 74 cut_hit / 74 cut_air; loudness -14.4 LUFS
#   (target -14.5), true peak -1.0 dBTP; "mix ok <TOTAL> s"   (TOTAL = the film end of step 2)
ffmpeg -nostats -i build/mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary
python3 -c "import soundfile as sf,numpy as np,json;x,sr=sf.read('build/mix.wav');e=json.load(open('build/timing.json'))['timing'][-1]['end'];s=x[int((e+0.6)*sr):int((e+1.5)*sr)];print('end scrape rms dB',round(20*np.log10(np.sqrt(np.mean(s**2))+1e-9),1))"
#   the 1 s SCRAPE over the black must be there (placeholder: -25 dBFS RMS; -180 = missing)
```

## 6. Mux
```bash
mkdir -p out && ffmpeg -y -v error -i build/frames.mp4 -i build/mix.wav -c:v copy -c:a aac -b:a 192k -shortest out/s19_final.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 out/s19_final.mp4          # = the film end of step 2 (~TOTAL)
ffmpeg -y -v error -i out/s19_final.mp4 -vf "fps=1/4,scale=216:384,tile=8x5" -frames:v 1 out/s19_final_sheet.jpg   # look at it
ffmpeg -y -v error -sseof -2.2 -i out/s19_final.mp4 -vf "fps=5,scale=180:320,tile=11x1" -frames:v 1 out/s19_end_check.jpg
#   the last ~1.6 s must be black with no caption (the scrape plays over it)
```
(`VOICE=user ./build.sh final` does the voice_user.py part of step 1 plus steps 4-6 in ONE process with src/render.js instead. It makes
the same frames, ~3x slower.)

## Verify results on the placeholder timing (2026-12-25, this pass)
Scratch dir: `/tmp/claude-0/s/949951425115/scratchpad/s19chair/verify/` (scripts stills.js / clips.js / sheets.py, logs, sheets).
- Stills of all 38 lines at 10 / 50 / 90 % (540x960, one page, boot 64 s): **page errors 0** on every run (65 warnings = SwiftShader
  "GPU stall due to ReadPixels" plus the acts' one-time `ACT2` / `ACT3` camera log lines; no "cue words not in the voice", no
  "no shot for line"). Luma at 50 % (after the fixes): day / room / sunrise min **100.4**, night (L20-L32) min **78.3** (L28). At 10 / 90 %
  the night min is 77 (L28) and the day min 100 (L19). The only frame under 60 is L37 90 % = the intended black card. Only the
  one-word lower-case captions are on screen. In-world text: BAKERY, the Big Chair sign (HUNGRY SINCE 1925 / RESTING SINCE TODAY),
  the chalkboard, the CHAIR FLIPPER badge, the 1987 letters. Daniel has his glasses in every shot that shows his face.
  Sheets: **docs/review/final_sheet.jpg** (every line at 50 %, labelled line / luma / time / text), **out/sheet_1.jpg .. sheet_3.jpg**
  (lines 0-12, 13-25, 26-37). The 10 % / 90 % sheets are in the scratch dir (`s0.1a-c.jpg`, `s0.9a-c.jpg`, taken before the L33 / L37
  fixes).
- Clips with the placeholder voice and the full mix (360x640 24 fps): **out/s19_hook_360.mp4** (0-12 s, per-frame luma min 116.6;
  frame 0 = the tired man mid-sit on the red armchair, lid lifting behind him; GULP + the sneaker on the rug at ~5 s) and
  **out/s19_end_360.mp4** (L26 start 91.26 s to the end, 143.38 s: night frames min 80.9, day / sunrise min 104.8; from 141.76 s
  every frame is black with no caption; the mix has the end scrape at 142.26-143.26 s, -25 dBFS RMS, then 0.12 s of silence).
  1 fps sheets: scratch `hook_1fps.jpg`, `end_1fps.jpg`.
- **build/mix.wav** (python3 src/audio.py build/events.json build/mix.wav; events = the page's whole-film cues on the new TOTAL):
  143.38 s mono 44.1 kHz; integrated **-14.3 LUFS** (audio.py: -14.4, target -14.5), true peak **-1.0 dBTP**, LRA 2.5 LU; speech
  RMS -14.8 dBFS, music flat 9.8 dB under it (13 sections), 3 silences (2 pure), 74 cut_hit + 74 cut_air. This is the placeholder
  voice: re-run it on the user's voice.
- Fixes in this pass (pre-fix copies are in the scratch dir as `*_before.*`):
  1. **The end**: `web/story/sets.js` CAM.tail 1.7 + CAPCFG.holdLast 0.06. `src/render_par.js`, `src/par_plan.py` and
     `src/par_measure.js` count `filmTotal()` (see "The end" above). Before, the 1 s SCRAPE over black was cut after 0.5 s, and
     the "up" caption stayed up over the black.
  2. **Daniel's hair under the sunrise look**: `web/story/cast19.js` applyDress. Under `fsun` (L33-L35, L37) the hair tint is
     0.07 / 0.076 / 0.105 (it was 0.34 / 0.35 / 0.42 everywhere). At the sunrise the 0.34 tint read clearly BROWN on the L37
     whisper close-up and the L34 coins shot. Every other look keeps 0.34, where the hair reads black.
  3. **L33 group hug** (`web/story/act3.js`, the 'dad' sub-shot): the camera was 2.5-2.9 out and 3.1-3.3 up. The hug read
     top-down: Dad's face tipped up at the lens, Daniel's head cut by the frame edge, the kids' backs filling the frame. It is now
     a 3/4 view from 3.8-4.2 out, 2.0-2.3 to the side and 2.6-2.75 up, aimed at chest height. Dad's face and the ribbon read, and no
     head is cut.
- Seen, not fixed (minor): L6 50 % Daniel's raised waving arm cut at the top edge; L9 50 % Daniel's face hidden while he bends
  for the catch; L31 90 % Daniel half out of frame at the right edge (seen from behind, head inside); L36 Mia standing on the
  upside-down stool's leg tips. Her feet are placed by bbox (`topOf`), and the high camera makes it hard to judge whether they
  touch: her lowest foot point is y 0.928, the stool top was not measured. L33 0.5-0.8 Dad tumbles out lying across the pile.
