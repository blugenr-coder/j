# #23 "Never Look Back": final steps (par plan -> 1080 render -> audio -> mux)

Run every command from `/home/user/j/shorts/s23`. Every cut, camera key, action and sound cue is keyed to words
(`W(line, 'word')` / `'word#n'` on build/timing.json): docs/shotlist.md, web/story/act1-3.js, web/story/cues.js and the creature
rigs (web/story/m23/creature23.js: the Parrot and the Worm). To change the voice, redo step 1 and then measure a new par plan
(step 3). Nothing in the acts or in cues.js changes.

STATE AT VERIFY (2026-12-28): **the narration is the USER'S RECORDING** (docs/VOICE_23_INSTALLED.md). build/voice.wav +
build/timing.json: 37 lines, all `src == 'user'`, timing total 123.99 s. The last word ("wave.") ends at 122.829 s. The **engine
timeline is 124.529 s** (last word end + CAM.tail 1.7 s; the page's `window.TOTAL` reads 124.529). That gives
N = ceil(124.529 x 30) = **3736** frames.
None of these exist yet: build/par_plan.json, build/par_measure.json, build/events.json, build/frames.mp4, a 1080 render.
The verify mix was made from the 540 page's whole-film events (`window.EVENTS`) and lives in RAM: `/dev/shm/s23_verify/mix.wav`
(+ `events_page.json`), because `/` was full (14 MB free) during verify. Step 5 remakes the mix from build/events.json anyway.
**Free disk space on `/` before step 4**: a 1080 render needs several GB (chunks + frames.mp4).

## The end (read once)
SCRIPT.md ends on "...when the Parrot calls your name, you turn around and wave." over the daylight street (the Second Look town):
- L36 `wave` (act3) is the street two-shot of Daniel and Mia turning and waving up at the steeple and the Parrot. It holds to the end.
- `web/story/sets.js`: `CAM = { fov: 85, tail: 1.7 }`, so TOTAL = max(timing total, last word end + 1.7).
- `src/render_par.js` and `src/par_measure.js` (`FILM_TAIL = 1.7`) and `src/par_plan.py` (`+ 1.7`) all use the same film total.
  If you change CAM.tail, change those three files too.
- There is no black card. The last frame is the wave.

## 1. The voice (DONE: the user's recording is installed; only redo for a new take)
docs/VOICE_23.md has the full install steps and docs/VOICE_23_INSTALLED.md what was done (the hook line spliced in by hand because
Whisper skipped it, "bread" added at 118.90-119.38, "two" -> "too", zero-length words widened). For a re-record:
```bash
cd /home/user/j/shorts/s23
mkdir -p build/user && ffmpeg -y -i /path/to/recording.wav -ac 1 -ar 44100 build/user/src.wav
HF_HUB_OFFLINE=1 python3 src/transcribe.py build/user/src.wav build/user/tr.json
(cd build/user && python3 ../../src/cut_user_voice.py tr.json ../../lines.json)    # needs 37 lines, partial.json {}, 0 NOT FOUND
TEMPO=1.05 python3 src/voice_user.py && cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json \
  && python3 src/align_words.py build/timing.json                                     # = VOICE=user ./build.sh without the render
```
**Check the short and shouted words in build/user/tr.json before you cut.** Whisper drops these or glues them to the next word:
"\"Peter!\"" (2), "Gone." (2), "Choosing." (7), "\"Zoe! Dinner!\"" (9), "Wings. Talons." (10), "CLANG! Talons." (13),
"Sunset." (18), "Bakery. Mailbox." (19), "\"Daniel! Help!\"" (21), "I turn." (22), "CRASH! \"GOT IT!\"" (24), "All mouth." (27),
"WAS" (28), "WHOOSH." (32), "Mia! Zoe! Mr. Pike!" (33), "bread." (35), "wave." (36, the very last word), and the whole hook line 0.
NEVER run `VOICE=draft ./build.sh` now: it overwrites build/voice.wav with Piper (copies of Piper: build/piper_backup, build/piper_timing).

## 2. Check the timing (fast, no render)
```bash
python3 -c "import json;t=json.load(open('build/timing.json'));L=json.load(open('lines.json'));print(t['total'],[x['src'] for x in t['timing']].count('user'),[i for i,x in enumerate(t['timing']) if [w['w'] for w in x['words']]!=L[i].split()],[x['i'] for x in t['timing'] if 'placeholder_tail' in x])"
#   -> 123.99 37 [] []      (37 user lines, no line whose words differ from lines.json, no Piper tail)
python3 -c "import json;t=json.load(open('build/timing.json'));[print(i,[(w['w'],w['s'],round(w['e']-w['s'],2)) for w in t['timing'][i]['words']]) for i in (0,2,7,9,10,13,21,22,24,27,28,31,32,33,35,36)]"
#   every peak word needs its own slot: 0 "takes" 2 "Peter!" "turned." "Gone." 7 "Choosing." 9 "beak" "Zoe!" 10 "Talons." "sparks"
#   13 "grabbed" "CLANG!" 21 "Daniel!" 22 "turn." (2nd) 24 "CRASH!" "GOT" 27 "worm" "mouth." 28 "WAS" 31 "lunges." "grab"
#   32 "WHOOSH." "bites" 33 "alive." 35 "bread." 36 "turn" "wave."
python3 -c "import json,math;t=json.load(open('build/timing.json'));lw=t['timing'][-1];T=max(t['total'],lw['words'][-1]['e']+1.7);print('film end',T,'frames',math.ceil(T*30))"
#   -> film end 124.529 frames 3736
```
Pictures on the timing: ONE chromium at a time, small sizes only. The page boots in about 3 min on the shared cores.
```bash
STILLS=build/stills_user FRAC=0.5 node src/render.js stills 540 960       # page errors must be 0; look at every still
#   the log must have no "cut word missing" / "beat word missing" / "no shot for line" / "cue words not in the voice"
T0=0 T1=12 OUT=build/v23_hook node src/render_range.js video 360 640 24  # -> build/v23_hook.mp4 (the voice only)
LINES=0-36 STEP=0.0333 node src/qa22.js                                  # FLAGGED 0, page errors 0 (~25 min, 3736 probes; docs/QA_22.md)
```

## 3. The parallel plan: build/par_plan.json (3 lanes, balanced by MEASURED cost)
```bash
node src/par_measure.js 2          # ~8-12 min: a fresh 540x960 page, every 2 s -> build/par_measure.json
python3 src/par_plan.py 3 30       # -> build/par_plan.json: 3 ranges of equal measured cost
python3 -c "import json;p=json.load(open('build/par_plan.json'));print(p['project'],p['total_s'],p['frames'],p['ranges'],p['est_cost_share'])"
#   project s23; total_s 124.529, frames 3736 (on the current timing)
```
Expect these stretches to cost the most:
- the town wides of Bakery Street with the bus-sized Parrot and the steeple nest (L0-L2, L7, L10, L23);
- the net + Parrot + Worm shots (L24-L32: the net mesh, the worm rings, the rooftop crowd);
- the nest with the blankets, loaves and the whole cast (L33);
- the overhead replay and the daylight street with the bolted bars (L34-L36).
The bedroom window (L8-L9) and the singles are cheap.

## 4. Render 1080x1920 30 fps (resumable chunks)
```bash
rm -rf build/chunks                # only after a re-measure (old .done markers would be reused)
PAR_PLAN=build/par_plan.json node src/render_chunks.js 1080 1920 30 4
#   3 lanes x 4 chunks, src/render_par.js workers (PAR_WARM=2); chunk 0 also writes build/events.json.
#   A container restart loses only the chunks in flight: run the same command again.
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames,width,height -of csv=p=0 build/frames.mp4
#   -> 1080,1920,3736
```

## 5. Sound mix
```bash
python3 src/audio.py build/events.json build/mix.wav
#   verify-pass values (the 540 page's whole-film events): "s23: user track gated: 10 windows (92.8 s of 125.5), pure silences
#   [(82.49, 1.46), (73.69, 0.23)]"; speech rms -16.2 dBFS; music -9.8 dB under it, flat; 67 cut_hit / 67 cut_air (5 dropped under
#   big hits); loudness -14.6 LUFS (target -14.5), true peak -1.1 dBTP; "mix ok 124.53 s"
ffmpeg -nostats -i build/mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary      # verify: I -14.5 LUFS, LRA 2.7 LU, peak -1.1 dBFS
```
The pure silences: 73.69 s (0.23 s, just before "I turn." on purpose) and 82.49 s (1.46 s, under "right behind my heels, a" in L26: everything
but the voice is off until the drain cover slides). The music is the user's track
(music/user_bg.wav), gated by s23_finish() in audio.py.

## 6. Mux
```bash
mkdir -p out && ffmpeg -y -v error -i build/frames.mp4 -i build/mix.wav -c:v copy -c:a aac -b:a 192k -shortest out/s23_final.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 out/s23_final.mp4          # = 124.53
```

## 7. Post-render checks (look at every image)
```bash
ffmpeg -y -v error -i out/s23_final.mp4 -vf "fps=1/4,scale=216:384,tile=8x4" -frames:v 1 out/s23_final_sheet.jpg
ffmpeg -y -v error -i out/s23_final.mp4 -vf "select='lt(n\,90)',scale=180:320,tile=10x9" -frames:v 1 out/s23_hook_check.jpg   # frames 0-89: Pike half-turned, the Parrot already diving
ffmpeg -y -v error -sseof -2.2 -i out/s23_final.mp4 -vf "fps=5,scale=180:320,tile=11x1" -frames:v 1 out/s23_end_check.jpg    # the wave holds to the end
ffmpeg -v error -i out/s23_final.mp4 -vf "signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=/tmp/claude-0/s/949951425115/scratchpad/s23/verify/yavg.txt" -f null -
python3 -c "import re;v=[float(x) for x in re.findall(r'YAVG=([\d.]+)',open('/tmp/claude-0/s/949951425115/scratchpad/s23/verify/yavg.txt').read())];print(len(v),'frames, luma min',min(v),'at frame',v.index(min(v)))"
#   frames 3736; luma min >= 60 (dusk / sunset), >= 80 on the daylight L35-L36. Verify stills: min 81.9 (L34 50 %), daylight min 115.7
```
- Then check 0.25x playback of the grabs and hand-overs: L0 / L2 / L34 (the talons close on Pike, he goes limp, the briefcase
  spins), L10 (the strike, the sparks, the backpack), L13 (Mia's hand slips out of Daniel's, CLANG), L24 (the net drops as one
  piece), L25 (the claw through the mesh), L27 (the worm rises out of the hole), L31-L32 (the grab of the claw, the burst, the bite
  under his sneakers), L33 (the nest), L35 (the bread to the Parrot).
- Check that no frame shows UI other than the one-word lower-case captions (in-world text: NEVER LOOK BACK banner, DON'T TURN signs,
  BAKERY, the town sign in L36).

`./build.sh final` does steps 4-6 in ONE process with src/render.js instead. It makes the same frames, about 3x slower.

## Verify results (2026-12-28, this pass; the user's recording)
Scratch dir: `/tmp/claude-0/s/949951425115/scratchpad/s23/verify/` (a link to `/dev/shm/s23_verify`, RAM: `/` had 5-14 MB free).
It holds `grab_all.js` (one 540 page: all stills + the user screens + window.EVENTS), `clips.js` (one 360 page, both clips),
`sheets.py` (luma + labelled sheets), `qa_all/qa.txt`, `mix.wav`, `events_page.json`, the logs.

**Stills of all 37 lines at 10 / 50 / 90 %** (540x960, one page, 111 stills): page errors 0; no "cut word missing" / "beat word
missing" / "no shot for line" / "cue words not in the voice" in the log.
- Luma: min **81.9** (L34 50 %, the overhead replay); daylight L35-L36 min **115.7**. Every still >= 80 (so >= 60 / >= 80 hold).
- No UI except the one-word lower-case captions (names keep their capital: Peter, Daniel, Bakery, Parrot, Mr). In-world text only:
  the NEVER LOOK BACK banner, DON'T TURN signs (crossed-out parrot), BAKERY, the L36 town sign "WHEN THE PARROT CALLS YOUR NAME,
  TURN AROUND AND WAVE" (spelled right).
- Daniel wears his glasses in every still that shows his face; his hair reads dark. Mia's yellow shoe is in his pocket from L14.
- Sheets: docs/review/final_sheet.jpg (every line at 50 %, line / time / luma / text), out/sheet_1.jpg (10 %), out/sheet_2.jpg
  (50 %), out/sheet_3.jpg (90 %).

**src/qa22.js on the whole film** (`LINES=0-36 STEP=0.0333`, 3736 probes, 1469 s): **FLAGGED 0, page errors 0**. Below threshold
(1-frame floats): pike 2.77 / 8.00 / 114.10, mia 12.87, zoe 28.83; info: autofix gpa.ArmR 53.27-53.97 (d 0.033). Report:
build/qa22/verify/qa.txt.

**Clips** (360x640 24 fps, with the verify mix cut to the same range): out/s23_hook_360.mp4 (0-12 s), out/s23_end_360.mp4
(93.397-124.529 s, the last quarter). Page errors 0. Single-frame flash scan: none. Luma per frame: hook min 89.2, end min 85.0.
Frame 0: Pike in the street under the NEVER LOOK BACK banner, the Parrot already diving at him wings spread; the talons close by
"takes" (2.8 s); the title banner is in frame from frame 0.

**User screens** (540x960): out/screens_user/01..10 + sheet.jpg (frame 0, "takes", the neck brace, the beak opening, the sparks,
CLANG, CRASH, the worm's mouth, the bite under his sneakers, the wave).

**Sound** (/dev/shm/s23_verify/mix.wav from the page's events; NOT copied to build/mix.wav: `/` full): I **-14.5 LUFS**, LRA 2.7 LU,
true peak **-1.1 dBFS**, 124.53 s; audio.py: speech rms -16.2 dBFS, music -9.8 dB under it, 67 cut_hit / 67 cut_air, user track
gated in 10 windows, pure silences at 73.69 (0.23 s) and 82.49 (1.46 s).

**Shot length**: 73 shots (cut_hit events), median **1.65 s** (min 0.43, max 3.21) on the user's recording: below the 2-2.3 s target.

**Seen, NOT fixed (verify does not edit the acts; each is a bug kind under the zero-tolerance list):**
- **L33 'mr' sub-shot (~108.1-109.6 s, "Mr. Pike! All alive."): Mia's face is cut by the right frame edge** (half her head out of
  frame; also a white blanket block blurred in the left foreground). act3.js LN[33] `sp('pike', 'mr', ...)`: the lens needs to move
  / widen so Mia at NEST (0, -41.8) is whole or fully out.
- Grab toes 2-4.5 cm into Pike's ArmR for 1-3 frames (L0 2.90, L2 9.83, L34 114.20): HUNT_NOTES qagate3 open item, unchanged.
- The worm's first ~0.2 s out of the hole (L27 85.1, L32 104.1) still reads as a pale stub (HUNT_NOTES qagate3 open item).
- L2 'turned' (9.3-9.6 s): a green tree crown sits right behind Pike's cap for a few frames (can read as green hair).
- The wife in the bakery window is not readable in L0 / L2 (shotlist section 6 item 3).
- The in-world NEVER LOOK BACK banner hangs over the waving kids in the last frame (judged irony, flag for the user).
- 1080 render, par plan, build/events.json, build/mix.wav: not made (verify only; disk full).
