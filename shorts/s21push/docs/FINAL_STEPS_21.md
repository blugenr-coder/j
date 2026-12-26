# #21 "Never Stop Pushing": final steps (voice -> par plan -> 1080 render -> audio -> mux)

All commands run from `/home/user/j/shorts/s21push`. Every shot, camera key and sound cue is keyed to words
(`W(line, 'word')` / `'word#n'` on build/timing.json; docs/shotlist.md, web/story/act1-3.js, web/story/cues.js, and the kings21
rig `SET.K21.keys` / `sched`, which are themselves keyed to words). A new voice needs only step 1, then a new par plan (step 3).
Nothing in the acts or in cues.js changes.

STATE AT VERIFY (2026-12-26 ~16:30 UTC): **the user's real recording is ALREADY INSTALLED** (docs/VOICE_21.md). build/voice.wav is
146.32 s, and build/timing.json has a total of 147.143 s. All 37 lines are `src == 'user'`, and the words match lines.json.
The last word ("them.") ends at 146.105 s. The **engine timeline is 147.805 s**: the last word end + CAM.tail 1.7 s.
There is no black card in #21: the last shot (L36 `hands`, the laced stone hands at night) holds to the end.
**There is no build/par_plan.json yet.** Measure it on this timing (step 3). No 1080 render has been made.
build/mix.wav exists from the verify pass. It was made from the 360 page's whole-film events (`window.EVENTS`), which are the same
cues the 1080 render writes. Step 5 remakes it from build/events.json.
Never run `VOICE=draft ./build.sh`: there is no draft voice in #21, and the voice is the user's recording.

## The end (read once)
SCRIPT.md wants "So who holds YOU up? Tag them." then a 1.5 s hold on the laced stone hands.
- The hands lace on the rig keys `W(35,'nights')` -> `W(36,'tag')`; cues.js puts the `lace21` grind there.
- `web/story/sets.js` sets `CAM = { fov: 85, tail: 1.7 }`. So TOTAL = max(timing total, last word end + 1.7) = 147.805 s.
- `src/render_par.js`, `src/par_plan.py` and `src/par_measure.js` count the same `filmTotal()` (FILM_TAIL = 1.7).
  If you change CAM.tail, change FILM_TAIL in those three files too.
- Frame count N = ceil(TOTAL x 30) = **4435** on the current timing (147.805 s).

## 1. (Only for a NEW take) Install the user's voice
Skip this step unless the user records again. The current take is installed. For a retake, follow docs/VOICE_21.md "Re-cutting":
```bash
cd /home/user/j/shorts/s21push
mkdir -p build/user_backup && cp -n build/timing.json build/voice.wav build/user/cuts.json build/user/tr.json build/user_backup/ 2>/dev/null || true
ffmpeg -y -i /path/to/take.wav -ac 1 -ar 44100 build/user/src.wav                 # mp3 / m4a / mp4 work too; trim chatter with -ss/-to
HF_HUB_OFFLINE=1 python3 src/transcribe.py build/user/src.wav build/user/tr.json    # offline faster-whisper with the #21 name prompt
```
**Check the short shouted words in build/user/tr.json before cutting:**
- "BOOM." x4 (lines 3, 13, 17, 20; line 13's BOOM opens the line), "Notch" (13, 17, 20)
- "CRACK." x3 (24), "PUSH HARDER!" (19), "STOP PUSHING!" (28), "BONK." (30)
- "Cheek" (10), "Cups," (14), "Now" (21), "I" + "ran" (28), "Dad" (29), "And" (34), "Tag" (36): Whisper pinned these first words
  late or zero-length in the first take (docs/VOICE_21.md step 2 has the fixed values).

A missing or 0-length word: put in its real onset, read off the 10 ms RMS of src.wav, as a `[start, end, " Bonk."]` entry in that
segment's `w` list, in time order (docs/VOICE_21.md step 2; s19chair/docs/VOICE_19.md step 4 has a loud-frame finder).
```bash
(cd build/user && python3 ../../src/cut_user_voice.py tr.json ../../lines.json)     # -> cuts.json: needs 37 lines, partial.json {}, 0 NOT FOUND
#   a "NOT FOUND" / "PARTIAL": add Whisper's spelling to the s21 alias table in cut_user_voice.py (already in: boom/bum/thoom/.. -> boom,
#   bonked/bunk/bong/.. -> bonk, cracks/crak -> crack, grounds/crowds -> crowns, liners/leaders/.. -> leaners, and the SEQ pass
#   "gotta see" / "got to see" -> "got a c")
TEMPO=1.05 python3 src/voice_user.py && cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json \
  && python3 src/align_words.py build/timing.json                                    # = VOICE=user ./build.sh without the render
```

## 2. Check the timing (fast, no render)
```bash
python3 -c "import json;t=json.load(open('build/timing.json'));L=json.load(open('lines.json'));print(t['total'],[x['src'] for x in t['timing']].count('user'),[i for i,x in enumerate(t['timing']) if [w['w'] for w in x['words']]!=L[i].split()])"
#   -> 147.143 37 []      (total, 37 user lines, no line whose words differ from lines.json)
python3 -c "import json;t=json.load(open('build/timing.json'));[print(i,[(w['w'],w['s'],round(w['e']-w['s'],2)) for w in t['timing'][i]['words']]) for i in (0,3,13,16,17,19,20,24,25,28,30,32,35,36)]"
#   each peak word needs its own time (not a squeezed 0.05 s slot): 0 "Leaners" 3 "BOOM." 13 "BOOM." "Notch" "fingertip" 16 "snapped."
#   17 "BOOM." "elbow" 19 "PUSH" "HARDER!" "split." 20 "BOOM." "jewel" 24 "CRACK." x3 25 "snapped." 28 "STOP" "PUSHING!" "EACH"
#   30 "BONK." 32 "sunshine." 35 "hands." 36 "Tag"
python3 -c "import json;t=json.load(open('build/timing.json'));lw=t['timing'][-1];print('film end', max(t['total'], lw['words'][-1]['e']+1.7))"
#   -> film end 147.805
```
Picture check on a new timing (ONE chromium, small sizes only; the page boots in ~45 s - 3 min on the shared cores):
```bash
STILLS=build/stills_new FRAC=0.5 node src/render.js stills 540 960       # page errors must be 0; look at every still
#   the log must have no "cut word missing" / "beat word missing" / "no shot for line" / "cue words not in the voice"
T0=0 T1=12 OUT=build/v21_hook node src/render_range.js video 360 640 24  # -> build/v21_hook.mp4 (+ _frames.mp4, _events.json)
```

## 3. The parallel plan: build/par_plan.json (3 lanes, balanced by MEASURED cost)
Measure it on the CURRENT timing. render_par.js throws if the ranges do not tile 0..N.
```bash
node src/par_measure.js 2          # ~8-12 min (boot + ~74 samples): a fresh 540x960 page, every 2 s -> build/par_measure.json
python3 src/par_plan.py 3 30       # -> build/par_plan.json: 3 ranges of equal measured cost (outliers clamped to 2.5 x the local median)
python3 -c "import json;p=json.load(open('build/par_plan.json'));print(p['project'],p['total_s'],p['frames'],p['ranges'],p['est_cost_share'])"
#   project s21push; total_s must be the film end printed in step 2 (147.805 now), frames = ceil(total_s x 30) = 4435
```
Costly stretches to expect in the plan: the whole-street pole shots (every house + crew + both kings: L0-L3, L13, L17, L19-L20,
L24-L25), the hailstorm (L16-L17) and the fall / BONK (L29-L31, pebbles + dust billboards). Rooms (L5-L8, L14, L21, L26-L27,
L31 book, L34) are cheap.

## 4. Render 1080x1920 30 fps (resumable chunks)
```bash
rm -rf build/chunks                # only after a re-measure (old .done markers would be reused)
PAR_PLAN=build/par_plan.json node src/render_chunks.js 1080 1920 30 4
#   3 lanes (the plan's ranges) x 4 chunks each, run as src/render_par.js workers (PAR_WARM=2 warm-up frames each);
#   chunk 0 also writes build/events.json. A container restart loses only the chunks in flight: run the same command again.
#   -> build/chunks/c*.mp4 + list.txt -> build/frames.mp4 (concat, no re-encode)
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames,width,height -of csv=p=0 build/frames.mp4
#   -> 1080,1920,4435   (= frames in build/par_plan.json)
```
src/page.js waits up to 900 s for READY.

## 5. Sound mix
```bash
python3 src/audio.py build/events.json build/mix.wav
#   verify-pass values (same timing, the 360 page's whole-film events): "s21: user track gated: 8 windows (120.6 s), rise [87.382,
#   112.163, 3], pure silences [(120.31, 0.81)], megaphone [73.703, 74.309], echo [109.161, 111.583]"; speech rms -15.4 dBFS; music
#   -9.8 dB under it; 81 cut_hit / 81 cut_air; loudness -14.6 LUFS (target -14.5), true peak -1.1 dBTP; "mix ok 147.8 s"
ffmpeg -nostats -i build/mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary      # verify: I -14.6 LUFS, LRA 3.4 LU, peak -1.0 dBFS
python3 -c "import soundfile as sf,numpy as np,json;x,sr=sf.read('build/mix.wav');x=x if x.ndim==1 else x.mean(1);t=json.load(open('build/timing.json'));b=[w for w in t['timing'][30]['words'] if w['w'].startswith('BONK')][0];r=lambda a,c:round(20*np.log10(np.sqrt(np.mean(x[int(a*sr):int(c*sr)]**2))+1e-9),1);print('after BONK',r(b['e']+0.35,b['e']+0.75))"
#   the 0.8 s of TOTAL silence after BONK (SCRIPT.md): verify -180 dBFS (digital zero)
```
NB the log line "music: user track from 0.0 s, looped 2.84 times" is the generic music step (music/user_bg.wav). In #21 the user's
track IS the music: s21_finish() gates it in windows, adds the rise and the BONK silence (audio.py header).

## 6. Mux
```bash
mkdir -p out && ffmpeg -y -v error -i build/frames.mp4 -i build/mix.wav -c:v copy -c:a aac -b:a 192k -shortest out/s21_final.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 out/s21_final.mp4          # = 147.80 (the film end of step 2)
ffmpeg -y -v error -i out/s21_final.mp4 -vf "fps=1/4,scale=216:384,tile=8x5" -frames:v 1 out/s21_final_sheet.jpg   # look at it
ffmpeg -y -v error -sseof -2.2 -i out/s21_final.mp4 -vf "fps=5,scale=180:320,tile=11x1" -frames:v 1 out/s21_end_check.jpg
#   the end: the laced stone hands at night, "tag" / "them" captions, then the hold to the end (no black card in #21)
```
`./build.sh final` does steps 4-6 in ONE process with src/render.js instead. It makes the same frames, ~3x slower.
`VOICE=user` also re-cuts the voice first.

## Verify results (2026-12-26, this pass; the user's voice)
Scratch dir: `/tmp/claude-0/s/949951425115/scratchpad/s21push/verify/` (run1.js = stills + clips on one 540 page and one 360 page,
sheets.py, the logs, the sheets). No project file other than this doc, the sheets, the clips and build/mix.wav was written.

**Stills of all 37 lines at 10 / 50 / 90 %** (540x960, one page, boot ~45 s, 165 s in all):
- **Page errors 0** (540 page) and **0** (360 clip page). Warnings are SwiftShader "GPU stall due to ReadPixels", the acts' one-time
  `ACT` lens logs and the cast height logs.
- Luma minimum over the three fractions: day / dusk / storm / room **90.1** (L16 50 %, the hail); night (L9, L11-L13, L15, L35 night,
  L36) **89.4** (L35 50 %). Every day still is >= 80, every night still >= 60.
- Only the one-word lower-case captions. In-world text: the REPORT CARD / PUSHING / C card.
- Daniel wears his glasses in every still that shows his face; his hair reads black under the dusk, storm, room and moon looks.
- The crown gap closes in the meter shot (L0 / L3 / L15 / L18 / L20 / L25 / L30), the crowns meet at L30 (BONK), the stone A-frame
  at L31 / L32, the sun at L32, the night hands L35-L36.

**Sheets:** `docs/review/final_sheet.jpg` (every line at 50 %, labelled line / luma / time / text) and `out/sheet_1.jpg` ..
`out/sheet_3.jpg` (lines 0-11, 12-24, 25-36). Scratch: `s0.1.jpg`, `s0.5.jpg`, `s0.9.jpg`.

**Clips** (360x640, 24 fps, muxed with build/mix.wav cut to the same range):
- `out/s21_hook_360.mp4` (0-12 s): frame 0 is king a (crowned, bearded) filling the top half with the street's poles jammed into
  him and a pusher in the foreground, mid-push; the street wide with both tipping kings at 'because'; Mr. Gary's pancake house and
  the mailbox; the two kings over the town at 'stone'. Sheets `hook_1fps.jpg`, `hook_first3.jpg`.
- `out/s21_end_360.mp4` (L25 start 95.84 s to 147.80 s, 1248 frames): the bare-hands push, the Mayor's last pole snapping, the
  book halves, STOP PUSHING, Dad pulling Mom + Mia, everyone letting go, the fall and BONK, the A-frame from under, the pebble on
  the Mayor, the sunshine, Gary in the mailbox, Mom at the table, back to back, the night hands lacing to the end. Per-frame luma
  min 88.8 (2 fps sample). Sheet `end_1fps.jpg`.

**Sound** (build/mix.wav from the 360 page's whole-film events): I -14.6 LUFS, LRA 3.4 LU, true peak -1.0 dBFS; 147.80 s; the 0.8 s
after BONK is digital silence (-180 dBFS); the tail after "them." holds at ~-19 dBFS RMS (the lace grind + the user's track).

**Fixes in this pass:** none needed (no page error, no luma failure, no UI).

**Seen, not fixed (judgment calls, not blockers):**
- The median shot length is 1.64 s, below the 2-2.3 s target (known, docs/shotlist.md section 4).
- Frame 0 shows king a only; king b enters at the street wide at ~2.5 s.
- L22 `shook`: Mia's face is half behind the family pole edge at 50 %.
- L23 10 %: Daniel leans far back against Mia, face away from the lens (glasses not visible in that frame).
- L8 90 % `cake`: the birthday kid's face is in the cake; his body is hidden by the table edge (low lens).
- L26 / L31 book inserts sit on a plain white brick wall: clean but bare.
