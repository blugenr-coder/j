# #20 "I Was Too Big For The Door": final steps (voice -> par plan -> 1080 render -> audio -> mux)

All commands run from `/home/user/j/shorts/s20door`. Every shot, camera key and sound cue is keyed to words
(`W(line, 'word')` / `'word#n'` on build/timing.json; docs/shotlist.md, web/story/act1-3.js, web/story/cues.js). A new voice
needs only step 1, then a new par plan (step 3). Nothing in the acts or in cues.js changes.

STATE AT VERIFY (2026-12-26 ~07:20 UTC): **the user's real recording is ALREADY INSTALLED** (docs/VOICE_20.md). build/voice.wav is
137.56 s, and build/timing.json has a total of 138.381 s. All 38 lines are `src == 'user'`, and the words match lines.json.
The last word ("creaking.") ends at 137.314 s. The **engine timeline is 139.014 s**: the last word end + CAM.tail 1.7 s.
The black card starts at TM[37].end + 1.0, which is 138.43 s. There is no Piper placeholder in this project.
**There is no build/par_plan.json yet.** Measure it on this timing (step 3). No 1080 render has been made.
build/mix.wav exists from the verify pass. It was made from the 360 page's whole-film events, which are the same cues the 1080 render
writes. Step 5 remakes it from build/events.json.
Never run `VOICE=draft ./build.sh`: there is no draft voice in #20, and the voice is the user's recording.

## The end (read once)
SCRIPT.md wants "...and it started creaking.", then the nail PING, then a 1 s hold on Mia's grin with no narration, then black.
- act3 L37 `ping`: the creak is at 136.22 s and the PING (`ping20`) at 137.18 s. A `tink20` (the nail on the cobbles) follows at 137.73 s.
- The black card (act3 `A3Black`) is drawn from `TM[37].end + 1.0`.
- `web/story/sets.js` sets `CAM = { fov: 85, tail: 1.7 }`. So TOTAL = max(timing total, last word end + 1.7).
- `src/render_par.js`, `src/par_plan.py` and `src/par_measure.js` count the same `filmTotal()` (FILM_TAIL = 1.7).
  If you change CAM.tail, change FILM_TAIL in those three files too.
- Frame count N = ceil(TOTAL x 30) = **4171** on the current timing (139.014 s).

## 1. (Only for a NEW take) Install the user's voice
Skip this step unless the user records again. The current take is installed. For a retake, follow docs/VOICE_20.md "Re-cutting":
```bash
cd /home/user/j/shorts/s20door
mkdir -p build/user_backup && cp -n build/timing.json build/voice.wav build/user/cuts.json build/user/tr.json build/user_backup/ 2>/dev/null || true
ffmpeg -y -i /path/to/take.wav -ac 1 -ar 44100 build/user/src.wav                 # mp3 / m4a / mp4 work too; trim chatter with -ss/-to
HF_HUB_OFFLINE=1 python3 src/transcribe.py build/user/src.wav build/user/tr.json    # offline faster-whisper with the #20 name prompt
```
**Check the short shouted words in build/user/tr.json before cutting:**
- "DOOR!" (line 13)
- "Ping." (18)
- "RUN!" (27)
- "FIFTH" (30)
- "Half" (16), "Full" (24) and "Brick," (10). Whisper pinned these first words late or zero-length in the first take.

A missing or 0-length word: put in its real onset, read off the 10 ms RMS of src.wav, as a `[start, end, " Ping."]` entry in that
segment's `w` list, in time order (docs/VOICE_20.md step 2; s19chair/docs/VOICE_19.md step 4 has a loud-frame finder).
```bash
(cd build/user && python3 ../../src/cut_user_voice.py tr.json ../../lines.json)     # -> cuts.json: needs 38 lines, partial.json {}, 0 NOT FOUND
#   a "NOT FOUND" / "PARTIAL": add Whisper's spelling to the alias table in cut_user_voice.py words_of() (s20 aliases already in: roll/rule ->
#   role, bonk/bunked/... -> bonked, pinged/pling/... -> ping, stamper/stompa -> stomper, kile/kylie/... -> kyle, "stomp ers" -> stompers)
TEMPO=1.05 python3 src/voice_user.py && cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json \
  && python3 src/align_words.py build/timing.json                                    # = VOICE=user ./build.sh without the render
```

## 2. Check the timing (fast, no render)
```bash
python3 -c "import json;t=json.load(open('build/timing.json'));L=json.load(open('lines.json'));print(t['total'],[x['src'] for x in t['timing']].count('user'),[i for i,x in enumerate(t['timing']) if [w['w'] for w in x['words']]!=L[i].split()])"
#   -> 138.381 38 []      (total, 38 user lines, no line whose words differ from lines.json)
python3 -c "import json;t=json.load(open('build/timing.json'));[print(i,[(w['w'],w['s'],round(w['e']-w['s'],2)) for w in t['timing'][i]['words']]) for i in (0,11,13,18,21,24,25,27,28,30,31,32,37)]"
#   each peak word needs its own time (not a squeezed 0.05 s slot): 0 "Stompers" 11 "bonked" 13 "DOOR!" 18 "Ping." 21 "footstep"
#   24 "Full" 25 "shattered." 27 "RUN!" "At" 28 "huge." 30 "FIFTH" 31 "exploded." 32 "grew." "crop" 37 "creaking."
python3 -c "import json;t=json.load(open('build/timing.json'));lw=t['timing'][-1];print('film end', max(t['total'], lw['words'][-1]['e']+1.7))"
#   -> film end 139.014
```
Picture check on a new timing (ONE chromium, small sizes only; the page boots in ~3.5-4 min on the shared cores):
```bash
STILLS=build/stills_new FRAC=0.5 node src/render.js stills 540 960       # page errors must be 0; look at every still
#   the log must have no "cut word missing" / "beat word missing" / "no shot for line" / "cue words not in the voice"
T0=0 T1=12 OUT=build/v20_hook node src/render_range.js video 360 640 24  # -> build/v20_hook.mp4 (+ _frames.mp4, _events.json)
```

## 3. The parallel plan: build/par_plan.json (3 lanes, balanced by MEASURED cost)
Measure it on the CURRENT timing. render_par.js throws if the ranges do not tile 0..N.
```bash
node src/par_measure.js 2          # ~8-12 min (boot ~4 min + ~70 samples): a fresh 540x960 page, every 2 s -> build/par_measure.json
python3 src/par_plan.py 3 30       # -> build/par_plan.json: 3 ranges of equal measured cost (outliers clamped to 2.5 x the local median)
python3 -c "import json;p=json.load(open('build/par_plan.json'));print(p['total_s'],p['frames'],p['ranges'],p['est_cost_share'])"
#   total_s must be the film end printed in step 2 (139.014 now), frames = ceil(total_s x 30) = 4171
```
Costly stretches to expect in the plan: the night-3 Stomper scenes (L24-L35, five Stompers + the crowd + the debris) and the
grow (L32-L35, the 25x giant).

## 4. Render 1080x1920 30 fps (resumable chunks)
```bash
rm -rf build/chunks                # only after a re-measure (old .done markers would be reused)
PAR_PLAN=build/par_plan.json node src/render_chunks.js 1080 1920 30 4
#   3 lanes (the plan's ranges) x 4 chunks each, run as src/render_par.js workers (PAR_WARM=2 warm-up frames each);
#   chunk 0 also writes build/events.json. A container restart loses only the chunks in flight: run the same command again.
#   -> build/chunks/c*.mp4 + list.txt -> build/frames.mp4 (concat, no re-encode)
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames,width,height -of csv=p=0 build/frames.mp4
#   -> 1080,1920,4171   (= frames in build/par_plan.json)
```
src/page.js waits up to 900 s for READY.

## 5. Sound mix
```bash
python3 src/audio.py build/events.json build/mix.wav
#   verify-pass values (same timing): "s20: music 22 sections (111.9 s, -10.0 dB re speech), silences 2 (5.1 s, 1 pure), black at
#   138.429"; speech rms -15.1 dBFS; music -9.8 dB under it; 71 cut_hit / 71 cut_air; loudness -14.6 LUFS (target -14.5),
#   true peak -1.1 dBTP; "mix ok 139.01 s"
ffmpeg -nostats -i build/mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary      # verify: I -14.5 LUFS, LRA 3.3 LU, peak -1.1 dBFS
python3 -c "import soundfile as sf,numpy as np,json;x,sr=sf.read('build/mix.wav');e=json.load(open('build/timing.json'))['timing'][-1]['words'][-1]['e'];[print(round(a,2),round(20*np.log10(np.sqrt(np.mean(x[int(a*sr):int(b*sr)]**2))+1e-9),1)) for a,b in ((e,e+0.6),(e+0.6,e+1.1),(e+1.1,e+1.7))]"
#   the PING + tink after "creaking." must be there (verify: -19.5 / -26.1 dBFS RMS), then the black tail is quiet (-39)
```
NB the log line "music: user track from 0.0 s, looped 2.67 times" is the old generic music step (music/user_bg.wav). The s20 block
(s20_finish) replaces it with the procedural music20 sections afterwards (audio.py header: "the user's track is not used in #20").

## 6. Mux
```bash
mkdir -p out && ffmpeg -y -v error -i build/frames.mp4 -i build/mix.wav -c:v copy -c:a aac -b:a 192k -shortest out/s20_final.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 out/s20_final.mp4          # = 139.01 (the film end of step 2)
ffmpeg -y -v error -i out/s20_final.mp4 -vf "fps=1/4,scale=216:384,tile=8x5" -frames:v 1 out/s20_final_sheet.jpg   # look at it
ffmpeg -y -v error -sseof -2.2 -i out/s20_final.mp4 -vf "fps=5,scale=180:320,tile=11x1" -frames:v 1 out/s20_end_check.jpg
#   the last ~0.58 s must be black with no caption (the black card is drawn from 138.43 s); Mia + the PING hold before it
```
`./build.sh final` does steps 4-6 in ONE process with src/render.js instead. It makes the same frames, ~3x slower.
`VOICE=user` also re-cuts the voice first.

## Verify results (2026-12-26, this pass; the user's voice)
Scratch dir: `/tmp/claude-0/s/949951425115/scratchpad/s20door/verify/`. It holds stills.js, clips.js, probe*.js, sheets.py,
the logs and the sheets.

**Stills of all 38 lines at 10 / 50 / 90 %** (540x960, one page, boot 221 s):
- **Page errors 0.** The 94 warnings are SwiftShader "GPU stall due to ReadPixels" plus the acts' one-time `ACT1/2/3` camera log
  lines and the cast height logs.
- Luma minimum over the three fractions:
  - Day / room / morning: **106** (L14 at 90 %). Every day still is >= 80.
  - Night (L0 rise, L7, L16-L18, L21-L35): **78.3** (L32 at 50 %). Every night still is >= 60.
- Only the one-word lower-case captions are on screen.
- In-world text: the carving, the WELCOME mat and the forehead door.
- Daniel has his glasses in every shot that shows his face, including the 25x giant.
- His hair reads near-black. The median dark-pixel colour is (26, 26, 27) in the bedroom and (26, 16, 10) under the morning `fsun`
  look: very dark brown, not red.

**Sheets:**
- `docs/review/final_sheet.jpg`: every line at 50 %, labelled line / luma / time / text.
- `out/sheet_1.jpg` .. `out/sheet_3.jpg`: lines 0-12, 13-25 and 26-37.
- Scratch: `s0.1.jpg`, `s0.5.jpg` and `s0.9.jpg`. These were taken before the L36 fix.

**Clips** (360x640, 24 fps, with build/mix.wav):
- `out/s20_hook_360.mp4` (0-12 s):
  - Frame 0: a kid mid-step through the Old Door in the red flash.
  - He comes out a brick kid, arms up.
  - Hard cut to the night crest under the full moon at ~2.8 s, with the Stompers rising.
  - Then the step down, the day-1 Stomper over the flattened house and the WELCOME mat.
  - Per-frame luma min 84.
- `out/s20_end_360.mp4` (L26 start 90.78 s to the end, 139.01 s; 1158 frames, page errors 0):
  - Night frames min luma 80.8; morning / sunrise frames are >= 100.
  - The creak, the PING on the new door and a ~1 s hold on Mia's grin (her face is readable; she is lower in the frame than the
    eyes-in-the-top-45 % rule wants).
  - From 138.43 s every frame is black with no caption.
  - Both clips are muxed with build/mix.wav cut to the same range.
- 1 fps sheets in the scratch dir: `hook_1fps.jpg` and `end_1fps.jpg`.

**Fix in this pass** (the pre-fix copy is `verify/before/act3.js`):
- `web/story/act3.js` L36 `ride` lens.
- The lens sat 6 m in front of Kyle, against the giant's cheek. The frame was a beige slab of face plus hair, and you could not
  read that it was a face.
- It is now a 3/4 front view from the giant's right side, with a slow push.
- The giant's face with glasses and smile reads, and Kyle sits on the shoulder.
- Kyle is still small: ~5 % of the frame height. Any lens nearer Kyle frames only the cheek (probed 20 lenses: verify/probe2-6.jpg).

**Seen, not fixed:**
- L18 `ping`: the Door post fills the frame, and the popped nail is too small to read at 540.
- L27 `scream` / `run`: crowd heads are cut at the left edge.
- L28 `shadow`: the giant shadow does not read (known, docs/shotlist.md section 4).
- L29 90 %: a blurred grey shape (the fist, from Kyle's POV) fills the lower left.
- L32 / L33: the giant's head is cut by the top edge. This is an allowed giant close-up for L32 `crop`, but not for L33.
- L35 `trace`: the gold wire outline reads like a box (known).
- L36 `ride`: Kyle is small.
- The median shot length is 1.72 s, below the 2-2.3 s target (known).
