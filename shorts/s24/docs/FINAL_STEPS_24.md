# #24 "Get To The Bank": final steps (par plan -> 1080 render -> audio -> mux)

Run every command from `/home/user/j/shorts/s24`. Every cut, camera key, action and sound cue is keyed to words
(`W(line, 'word')` / `'word#n'` on build/timing.json): docs/shotlist.md, web/story/act1-3.js, web/story/cues.js and the Ram rig
(web/story/m24/ram24.js + creature24.js). To change the voice, redo step 1 and then measure a new par plan (step 3).
Nothing in the acts or in cues.js changes.

STATE AT VERIFY (2026-12-29): **the narration is the USER'S RECORDING** (docs/VOICE_24_INSTALLED.md). build/voice.wav +
build/timing.json: 38 lines, all `src == 'user'`, timing total 125.133 s; sha256 unchanged by verify
(voice.wav c2254d89..., timing.json 0b870677...). The last word ("door.") ends at 124.048 s. The **engine timeline is
125.748 s** (last word end + CAM.tail 1.7 s; the page's `window.TOTAL` reads 125.748), so N = ceil(125.748 x 30) = **3773** frames.
build/mix.wav exists (made at verify from the 540 page's whole-film events, see step 5). None of these exist yet:
build/par_plan.json, build/par_measure.json, build/events.json, build/frames.mp4, a 1080 render. `/` had 26 GB free at verify.

## The end (read once)
SCRIPT.md ends on "Now, in this town, nobody polishes the bank door." (L37, dusk):
- S62 'walk' (telephoto up the street: Daniel + Mia walk uphill, the Ram far up at the gate glances down), S63 'nobody' (the town
  sign NOBODY POLISHES THE BANK DOOR, spelled right), S64 'door' (the Ram yawns and lies down at the MOUNTAIN GATE). Held 1.7 s
  past the last word.
- `web/story/sets.js`: `CAM = { fov: 85, tail: 1.7 }`, so TOTAL = max(timing total, last word end + 1.7).
- `src/render_par.js` and `src/par_measure.js` (`FILM_TAIL = 1.7`) and `src/par_plan.py` (`+ 1.7`) use the same film total.
  If you change CAM.tail, change those three files too.
- There is no black card. The last frame is the Ram lying at the gate.

## 1. The voice (DONE: the user's recording is installed; only redo for a new take)
docs/VOICE_24_INSTALLED.md has the exact install. For a re-record:
```bash
cd /home/user/j/shorts/s24
mkdir -p build/user && ffmpeg -y -i /path/to/recording.wav -ac 1 -ar 44100 build/user/src.wav
HF_HUB_OFFLINE=1 python3 src/transcribe.py build/user/src.wav build/user/tr.json
(cd build/user && python3 ../../src/cut_user_voice.py tr.json ../../lines.json)    # needs 38 lines, partial.json {}, 0 NOT FOUND
TEMPO=1.05 python3 src/voice_user.py && cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json \
  && python3 src/align_words.py build/timing.json && python3 src/widen_words.py build/timing.json   # = VOICE=user ./build.sh without the render
```
**Check the short and shouted words in build/user/tr.json before you cut.** Whisper drops these or glues them to the next word:
"Bakery. Barber." (12), "Library." (13, 18), "\"MIA! OUT! NOW!\"" (14), "The Ram. Curled horns." (16), "Library. Barber. Bakery." (18),
"\"WAIT!\"" (22), "Ice-cream truck." (23), "The Ram. In the steel." (26), "Sniff. Snort." (33), "Alive." (35), "door." (37, the last word).
NEVER run `VOICE=draft ./build.sh` (build.sh refuses while docs/VOICE_24_INSTALLED.md exists).

## 2. Check the timing (fast, no render)
```bash
python3 -c "import json;t=json.load(open('build/timing.json'));L=json.load(open('lines.json'));print(t['total'],[x['src'] for x in t['timing']].count('user'),[i for i,x in enumerate(t['timing']) if [w['w'] for w in x['words']]!=L[i].split()],[x.get('i') for x in t['timing'] if 'placeholder_tail' in x])"
#   -> 125.133 38 [] []      (38 user lines, no line whose words differ from lines.json, no Piper tail)
python3 -c "import json,math;t=json.load(open('build/timing.json'));lw=t['timing'][-1];T=max(t['total'],lw['words'][-1]['e']+1.7);print('film end',T,'frames',math.ceil(T*30))"
#   -> film end 125.748 frames 3773
```
Pictures on the timing: ONE chromium at a time, small sizes only (the page boots in ~1 min, up to 3 min on busy cores).
```bash
STILLS=build/stills_user FRAC=0.5 node src/render.js stills 540 960       # page errors must be 0; look at every still
#   the log must have no "cut word missing" / "beat word missing" / "no shot for line" / "cue words not in the voice"
T0=0 T1=12 OUT=build/v24_hook node src/render_range.js video 360 640 24  # -> build/v24_hook.mp4 (the voice only)
LINES=0-37 STEP=0.0333 node src/qa22.js                                  # FLAGGED 0, page errors 0 (~13 min, 3772 probes; docs/QA_22.md)
```

## 3. The parallel plan: build/par_plan.json (3 lanes, balanced by MEASURED cost)
```bash
node src/par_measure.js 2          # ~8-12 min: a fresh 540x960 page, every 2 s -> build/par_measure.json
python3 src/par_plan.py 3 30       # -> build/par_plan.json: 3 ranges of equal measured cost
python3 -c "import json;p=json.load(open('build/par_plan.json'));print(p['project'],p['total_s'],p['frames'],p['ranges'],p['est_cost_share'])"
#   project s24; total_s 125.748, frames 3773 (on the current timing)
```
Expect these stretches to cost the most:
- the Main Street wides with the bus-sized block-wool Ram, the crowd and the bank (L0-L2, L4, L15-L19, L24);
- the reflection shots in the steel (L26-L27, L34: the street mirrored with the Ram);
- the overhead street (L12) and the top-down diagram (L29);
- the 0.3 s flash montage (L28: cuts are cheap, but each one is a new set state).
The bank window (L9), the library nook (L13-L14), the ledge (L35) and the singles are cheap.

## 4. Render 1080x1920 30 fps (resumable chunks)
```bash
rm -rf build/chunks                # only after a re-measure (old .done markers would be reused)
PAR_PLAN=build/par_plan.json node src/render_chunks.js 1080 1920 30 4
#   3 lanes x 4 chunks, src/render_par.js workers (PAR_WARM=2); chunk 0 also writes build/events.json.
#   A container restart loses only the chunks in flight: run the same command again.
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames,width,height -of csv=p=0 build/frames.mp4
#   -> 1080,1920,3773
```

## 5. Sound mix
```bash
python3 src/audio.py build/events.json build/mix.wav
#   verify-pass values (the 540 page's whole-film events, 734 events): "s24: user track gated: 8 windows (91.0 s of 126.7), pure
#   silences [(82.4, 1.05), (102.95, 0.74)]"; speech rms -15.9 dBFS; music -9.8 dB under it, flat; 70 cut_hit / 70 cut_air
#   (8 cut sounds dropped under 4 big hits); loudness -14.6 LUFS (target -14.5), true peak -1.1 dBTP; "mix ok 125.75 s"
ffmpeg -nostats -i build/mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary      # verify: I -14.6 LUFS, LRA 3.3 LU, peak -1.1 dBFS
```
The pure silences: 82.4 s (1.05 s: the music cut at L26 "Ten steps from the door, I see it") and 102.95 s (0.74 s: the THWUMP of
the awning in L32, then silence). The music is the user's track (music/user_bg.wav), gated by s24_finish() in audio.py; piano at 34-35.

## 6. Mux
```bash
mkdir -p out && ffmpeg -y -v error -i build/frames.mp4 -i build/mix.wav -c:v copy -c:a aac -b:a 192k -shortest out/s24_final.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 out/s24_final.mp4          # = 125.75
```

## 7. Post-render checks (look at every image)
```bash
ffmpeg -y -v error -i out/s24_final.mp4 -vf "fps=1/4,scale=216:384,tile=8x4" -frames:v 1 out/s24_final_sheet.jpg
ffmpeg -y -v error -i out/s24_final.mp4 -vf "select='lt(n\,90)',scale=180:320,tile=10x9" -frames:v 1 out/s24_hook_check.jpg   # frames 0-89: Mrs. Dove mid-sprint, bags dropping, the Ram's face over her
ffmpeg -y -v error -sseof -2.2 -i out/s24_final.mp4 -vf "fps=5,scale=180:320,tile=11x1" -frames:v 1 out/s24_end_check.jpg    # the Ram lies down at the gate to the end
ffmpeg -v error -i out/s24_final.mp4 -vf "signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=/tmp/claude-0/s/949951425115/scratchpad/s24/verify/yavg_final.txt" -f null -
python3 -c "import re;v=[float(x) for x in re.findall(r'YAVG=([\d.]+)',open('/tmp/claude-0/s/949951425115/scratchpad/s24/verify/yavg_final.txt').read())];print(len(v),'frames, luma min',min(v),'at frame',v.index(min(v)))"
#   frames 3773; luma min >= 60 (dusk / the L8 + L28 night), >= 80 on the daylight L35-L36. Verify stills: min 83.1 (L37 90 %)
```
- Then check 0.25x playback of: L0-L1 (the scoop + toss + carry, the BOOM and the dent), L7 (the grab), L8 (repeated butts),
  L15 (gate burst, dust), L20 (trip, the book stomped flat), L21-L22 (wheel, Dad's arm in the gap), L26-L27 (the reflection),
  L28 (0.3 s flash montage: no single-frame flash outside it), L31-L33 (shove into the box pile, jump + yank, THWUMP, skid sparks,
  nose on the canvas), L34 (the replay from behind the horns), L35 (banana), L36 (the roller), L37 (yawn, lie down).
- Check that no frame shows UI other than the one-word lower-case captions (in-world text: GET TO THE BANK banner, BANK, LIBRARY,
  BAKERY, BARBER, FABRIC, INN, FLOWERS, MARKET, GROCER, POST OFFICE, MOUNTAIN GATE, the L37 sign NOBODY POLISHES THE BANK DOOR).

`./build.sh final` does steps 4-6 in ONE process with src/render.js instead. It makes the same frames, about 3x slower.

## Verify results (2026-12-29, this pass; the user's recording)
Scratch dir: `/tmp/claude-0/s/949951425115/scratchpad/s24/verify/`: `grab_all.js` (one 540 page: all stills + the user screens +
window.EVENTS), `clips.js` (one 360 page, both clips), `sheets.py` (luma + labelled sheets), `qa_all/qa.txt`, `events_page.json`,
`st_10/ st_50/ st_90/`, the logs, `hook_fps3.jpg`, `end_fps1.jpg`, `alley.jpg`.

**Stills of all 38 lines at 10 / 50 / 90 %** (540x960, one page, 114 stills): page errors 0 (20 warnings, all GL driver
"GPU stall due to ReadPixels"); no "cut word missing" / "beat word missing" / "no shot for line" / "cue words not in the voice".
- Luma: min **83.1** (L37 90 %), then L27 (83.7-84.5); daylight L35-L36 min **116.0**. Every still >= 80.
- No UI except the one-word lower-case captions (names keep their capital: Mrs, Dove, Mia, Platt, Dad, Ram). In-world text only.
- Daniel wears his glasses in every still that shows his face; his hair reads dark. Mia's big round eyes are her face, not glasses.
- Sheets: docs/review/final_sheet.jpg (every line at 50 %, line / time / luma / text), out/sheet_1.jpg (10 %), out/sheet_2.jpg (50 %),
  out/sheet_3.jpg (90 %).

**src/qa22.js on the whole film** (`LINES=0-37 STEP=0.0333`, 3772 probes, 793 s): **FLAGGED 0, page errors 0**. Below threshold
(1-3 frame items, 20): crowd v3/v6/v7 leg crossings, dan/mia leg crossings in the run (1-2 fr), 1-3 fr feet floats (v8, v11, v20, dan,
mia), Ram24|dove.LegR prop 2 fr at 4.70 (the carry). Info: autofix mia.ArmL/R 45.8-64.9 (d 0.07-0.09, the book hold), dan.ArmL/R
(d 0.03-0.05), crowd arms (d 0.035); `air dad` 238 samples 34.9-78.9 (d 1.175: Dad standing on the bank's raised floor / insert,
info only). Report: qa_all/qa.txt.

**Clips** (360x640 24 fps, with build/mix.wav cut to the same range): out/s24_hook_360.mp4 (0-12 s), out/s24_end_360.mp4
(94.311-125.748 s, the last quarter). Page errors 0. Single-frame flash scan: none. Luma per frame: hook min 109.3, end min 87.7.

**User screens** (540x960): out/screens_user/01..10 + sheet.jpg: frame 0, "takes", "bursts", "flying", "jams", "steel", "slams",
"huge", "banana", "nobody".

**Sound**: build/mix.wav I **-14.6 LUFS**, LRA 3.3 LU, true peak **-1.1 dBFS**, 125.75 s.

**Shot length**: 75 shots (74 cut_hit events), median **1.75 s** (min 0.19 in the L28 flash montage, max 3.4): below the 2-2.3 s target.

**Seen, NOT fixed (verify does not edit the acts):**
- L31 'alley' (~99.4-99.9 s): Mia lands in the box pile and only her shoe soles show; her head is hidden in the boxes
  (shotlist section 6 item 3). The shove reads, the landing does not.
- L0-L1 3.6-5.2 s: Mrs. Dove on the horn is small and partly behind the banner pole / awning (HUNT_NOTES round 3 open).
- L22 'jams': Dad's gap arm reads only fairly (HUNT_NOTES open).
- L13-L14: Mia's book hold is kept clear only by cast22's arm net (autofix d 0.07-0.09); her hands sit at the book's edges.
- L21: the wheel spokes seem to radiate from Mr. Platt's head (composition).
- Shot median 1.75 s < 2-2.3 s target.
- 1080 render, par plan, build/events.json: not made (verify only).
