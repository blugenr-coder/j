# #18 "Don't Move When The Music Stops": final steps (voice install -> par plan -> 1080 render -> audio -> mux)

All commands run from `/home/user/j/shorts/s18frost`. Every shot, camera key and sound cue is keyed to words
(`W(line, 'word')` on build/timing.json), so a new voice only needs steps 1-2 and a fresh par plan (step 3), nothing in the acts
or in web/story/cues.js.

STATE AT VERIFY (2026-12-25 ~07:40 UTC): the narration is the **PIPER PLACEHOLDER** (docs/VOICE_18.md): build/voice.wav 123.06 s,
build/timing.json total 123.656 s (engine timeline 124.04 s), 38/38 lines `src == 'piper'`, words == lines.json. A copy is in
build/piper_backup/. The user records their own voice in the morning: do step 1. **There is no build/par_plan.json yet** (it
must be measured on the user's timing, step 3). No 1080 render has been made. After the install NEVER run `VOICE=draft ./build.sh`
(it overwrites build/voice.wav with Piper).

## 1. Install the user's voice
The user reads docs/story18/ELEVENLABS.txt (= lines.json; the bracketed delivery tags [whispers] [scared] [laughs] [shouting]
[sad] [excited] are NOT spoken), one take, in order. Full notes + the likely Whisper spellings: docs/VOICE_18.md
"Installing the user's recording".
```bash
cd /home/user/j/shorts/s18frost
# keep the placeholder as the fallback base (voice_user.py falls back to build/lines/pNN.wav for a missing line; do NOT delete
# build/lines and do NOT overwrite build/timing.json by hand first)
mkdir -p build/piper_backup && cp -n build/timing.json build/voice.wav build/piper_backup/ 2>/dev/null || true
mkdir -p build/user && ffmpeg -y -i /path/to/recording.wav -ac 1 -ar 44100 build/user/src.wav        # mp3 / m4a / mp4 work too
#   several takes: ffmpeg -i a.wav -i b.wav -filter_complex "[0][1]concat=n=2:v=0:a=1" -ac 1 -ar 44100 build/user/src.wav
#   chatter before / after: add -ss <start> -to <end> after -i
HF_HUB_OFFLINE=1 python3 src/transcribe.py build/user/src.wav build/user/tr.json                     # word transcript (offline, ~1 min)
(cd build/user && python3 ../../src/cut_user_voice.py tr.json ../../lines.json)                      # -> cuts.json (+ partial.json {})
#   fix every "NOT FOUND" / "PARTIAL": add Whisper's spelling to the alias table in src/cut_user_voice.py words_of()
#   (the line t = {"it's": 'its', 'smoothy': 'smoothie', ...}) or a two-word spelling to the JOIN table under it.
#   Likely #18 variants: Scope/Swoop -> scoop, Maya/Mya -> mia, "hop scotch" / "seat belt" / "eye brows" / "paper boy" /
#   "grand ma" (already joined), It's -> its (already aliased), Crunched (would NOT match: re-record "CRUNCH.").
#   Line 17 "SCOOP. Gone. Her lip shook. She couldn't even cry." is 9 words: only 1 miss allowed.
TEMPO=1.05 python3 src/voice_user.py && cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json \
  && python3 src/align_words.py build/timing.json                                                     # script spelling on the word times
```

## 2. Check the timing (fast, no render)
```bash
python3 -c "import json;t=json.load(open('build/timing.json'));L=json.load(open('lines.json'));print(t['total'],[x['src'] for x in t['timing']].count('user'),[i for i,x in enumerate(t['timing']) if [w['w'] for w in x['words']]!=L[i].split()])"
#   -> total, 38, []   (38 user lines, no line whose words differ from lines.json)
python3 -c "import json;t=json.load(open('build/timing.json'));[print(i,[(w['w'],w['s'],round(w['e']-w['s'],2)) for w in t['timing'][i]['words']]) for i in (0,2,3,4,9,10,12,15,17,19,21,25,26,28,29,32,36,37)]"
#   the peak words each need their own time, not a squeezed 0.05 s slot: 0 "stops," "freeze." 2 "scooped." 3 "Plugged"
#   4 "parks" 9 / 10 "PLUG!" 12 "stopped." 15 / 17 / 19 / 21 "SCOOP." 25 "sniffed" "glasses." 26 / 28 "plug." 29 "Yanked"
#   32 "CRUNCH." 36 "stops" 37 "stops..." "don't" "move."
```
Line 37: the cherry close-up is keyed from W(37,'stops') to the end; the user's natural pause before the whispered "don't move."
is kept by voice_user.py up to 0.45 s inside a line (SCRIPT.md wants ~1.5 s: if the read has a longer pause it is clipped to
0.45 s; that is the voice tool's rule, not the acts').

Picture check on the new timing (ONE chromium, small sizes only; the page needs ~3.2 min to boot on the shared cores):
```bash
STILLS=build/stills_new FRAC=0.5 node src/render.js stills 540 960       # page errors must be 0; look at build/stills_new/contact.jpg
#   the log must have no "cut word missing" / "beat word missing" / "no shot for line"
T0=0 T1=12 OUT=build/v18_hook node src/render_range.js video 360 640 24  # -> build/v18_hook.mp4 (+ _frames.mp4, _events.json)
```

## 3. The parallel plan: build/par_plan.json (3 lanes, balanced by MEASURED cost)
Must be measured on the CURRENT (user) timing: the total and the frame count change with it, and render_par.js throws if the
ranges do not tile 0..N.
```bash
node src/par_measure.js 2          # ~8-10 min (3.2 min boot + 62 samples): fresh 540x960 page, every 2 s -> build/par_measure.json
python3 src/par_plan.py 3 30       # -> build/par_plan.json: 3 ranges of equal measured cost (outliers clamped 2.5 x local median)
python3 -c "import json;p=json.load(open('build/par_plan.json'));print(p['frames'],p['ranges'],p['est_cost_share'])"
```
NB render_par.js / par_plan.py count N = ceil(timing.json total x 30), not the engine's TOTAL (timing total + the 0.38 s tail
on the placeholder); the film therefore ends at the timing.json total, ~0.6 s after "move." on the placeholder (SCRIPT.md wants
0.5 s of silence after it: met). Same as #17.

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
src/page.js waits up to 900 s for READY (raised from 180 s in the #18 verify: the #18 page takes ~190 s to boot here, so every
render / measure with the old 180 s limit died with `page.waitForFunction: Timeout 180000ms exceeded`).

## 5. Sound mix
```bash
python3 src/audio.py build/events.json build/mix.wav
#   prints: s18: jingle 12 windows (-10.0 dB re speech near), silences 11, ...; speech rms; music -9.8 dB under it, flat;
#   62 cut_hit / 62 cut_air; loudness -14.5 LUFS (target -14.5), true peak <= -1.0 dBTP; "mix ok <total> s"
ffmpeg -nostats -i build/mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -A12 Summary
```

## 6. Mux
```bash
mkdir -p out && ffmpeg -y -v error -i build/frames.mp4 -i build/mix.wav -c:v copy -c:a aac -b:a 192k -shortest out/s18_final.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 out/s18_final.mp4          # = build/timing.json total
ffmpeg -y -v error -i out/s18_final.mp4 -vf "fps=1/4,scale=216:384,tile=8x4" -frames:v 1 out/s18_final_sheet.jpg   # look at it
```
(`VOICE=user ./build.sh final` does steps 1 (the voice_user.py part) + 4-6 in ONE process with src/render.js instead: same frames,
~3x slower.)

## Verify results on the placeholder timing (2026-12-25, this pass)
- Stills of all 38 lines at 10 / 50 / 90 % (540x960, one page: `/tmp/claude-0/s/949951425115/scratchpad/s18frost/verify/stills3.js`):
  **page errors 0** on every run (52-54 warnings = SwiftShader "GPU stall due to ReadPixels"). Luma: day / interior shots min
  **102.5** (L28), golden hour L33 82.0 / 84.4 / 113.7 (the darkest day still, >= 80), L34 104.7-111.6; the final cherry close-up
  (L37 50 % / 90 %) **88.1 / 94.8** after the fix below (it was 27.6 / 27.9). Only the one-word lower-case captions on screen (in-world
  text: MR. FROSTY, SOFT SERVE, 220, BEST STATUE, hopscotch numbers, FREE). Glasses on Daniel in every shot he faces the lens.
  No floats / T-poses / scoop-through-body seen. Sheets: **docs/review/final_sheet.jpg** (every line at 50 %, labelled line /
  luma / time / text), **out/sheet_1.jpg .. out/sheet_3.jpg** (lines 0-12, 13-25, 26-37); 10 % / 90 % sheets in the scratch
  verify dir (`0.1a-c.jpg`, `0.9a-c.jpg`).
- Clips with the placeholder voice + the full mix (360x640 24 fps): **out/s18_hook_360.mp4** (0-12 s, per-frame luma min 123.6,
  frame 0 = the parked truck, the red circle, the frozen kids) and **out/s18_end_360.mp4** (lines 27-37, 85.95-124.04 s; per-frame
  luma min 86.4 in the day / golden part, 91.6-97.7 on the cherry; the only frame-to-frame luma jumps > 12 are cuts / the cherry
  hard cut); the mix is silent from 123.0 s (after "move.") to the end. 1 fps sheets: verify dir `hook_1fps.jpg`, `end_1fps.jpg`.
- **build/mix.wav** (python3 src/audio.py build/events.json build/mix.wav, events = the page's whole-film cues written by the
  render_range run, the same as render.js / render_par chunk 0 write): 124.04 s mono 44.1 kHz; integrated **-14.4 LUFS**
  (audio.py: -14.5, target -14.5), true peak **-1.1 dBTP**, LRA 2.0 LU; speech RMS -15.0 dBFS, music flat 9.8 dB under it, jingle
  12 windows at -10 dB re speech, 11 silences (74.9 s), 62 cut_hit + 62 cut_air. (Placeholder voice: re-run on the user's.)
- Fixes in this pass: `src/page.js` READY timeout 180 s -> 900 s (the page boots in ~190 s: the first stills run died on the
  timeout); `web/story/act3.js` L37 'cherry' lens 0.5 m down the beam (was 1.25 m: luma 28, the lower 35 % the black cone
  silhouette): the glowing cherry fills the frame, darkness around it; `web/story/act2.js` L23 'mia' dolly aim 0.5 m back toward
  the wagon (the wagon she drags was cut off at the left edge on "wagon"). Pre-fix copies: verify dir `act2_before.js`,
  `act3_before.js`.
- Seen, not fixed (minor): L11 90 % Daniel cut at the right edge (head out of frame, Mia on one foot reads); L5 10 % the jogger's
  forward arm hides his face; L23 Daniel half out at the right edge on "Mia"; L28 wheel roll weak; L30 the far kids small.
