# #22 "We Sleep Standing Up": final steps (user's voice -> par plan -> 1080 render -> audio -> mux)

Run every command from `/home/user/j/shorts/s22stand`. Every cut, camera key, action and sound cue is keyed to words
(`W(line, 'word')` / `'word#n'` on build/timing.json): docs/shotlist.md, web/story/act1-3.js, web/story/cues.js and the Long Man
rig (`T22.LM`). To change the voice, run step 1 and then measure a new par plan (step 3). Nothing in the acts or in cues.js changes.

STATE AT VERIFY (2026-12-27): **the narration is still the PIPER PLACEHOLDER.** build/voice.wav is 140.77 s. build/timing.json has
37 lines, all `src == 'piper'`, and a total of 141.37 s. The last word ("lie.") ends at 140.727 s. The **engine timeline is
142.427 s**: the last word end + CAM.tail 1.7 s. That gives N = ceil(142.427 x 30) = **4273** frames on the current timing.
None of these exist yet: build/par_plan.json, build/par_measure.json, a 1080 render.
build/mix.wav exists from the verify pass. It was made from the 360/540 page's whole-film events (`window.EVENTS`, saved as
build/events_page.json). The 1080 render writes the same cues to build/events.json, and step 5 remakes the mix from that file.
Step 1 changes the timeline. Once it has run, the numbers in this paragraph are stale: re-read them with step 2.

## The end (read once)
SCRIPT.md wants "We just never lie." and then a hold on the two kids asleep in their real beds.
- L36 `top` (act3) is the high foot-end two-shot of both beds. It holds to the end.
- `web/story/sets.js`: `CAM = { fov: 85, tail: 1.7 }`, so TOTAL = max(timing total, last word end + 1.7).
- `src/render_par.js` and `src/par_measure.js` (`FILM_TAIL = 1.7`) and `src/par_plan.py` (`+ 1.7`) all use the same film total.
  If you change CAM.tail, change those three files too.
- There is no black card. The last frame is the beds.

## 1. Install the user's voice (docs/VOICE_22.md has the details and the s22 matcher tables)
The user reads `docs/story22/ELEVENLABS.txt` (= lines.json; the bracketed tags are not spoken), in one take, in order.
```bash
cd /home/user/j/shorts/s22stand
mkdir -p build/piper_backup && cp -n build/timing.json build/voice.wav build/piper_backup/      # already done once: keeps the fallback
mkdir -p build/user && ffmpeg -y -i /path/to/recording.wav -ac 1 -ar 44100 build/user/src.wav  # mp3 / m4a / mp4 work too; trim chatter with -ss / -to after -i
#   several takes, in script order: ffmpeg -i a.wav -i b.wav -filter_complex "[0][1]concat=n=2:v=0:a=1" -ac 1 -ar 44100 build/user/src.wav
HF_HUB_OFFLINE=1 python3 src/transcribe.py build/user/src.wav build/user/tr.json                # offline faster-whisper small.en, the #22 name prompt (~1-2 min)
```
**Check the short and shouted words in build/user/tr.json before you cut.** Whisper drops these or glues them to the next word:
- "CRASH." (20), "Thud." (18), "Yep." (19), "DOWN." (26, the last word of its line), "Tap." (32), "Ever." (2), "Seven." (16),
  "Board and all." (8), "OKAY!" (33), "I'm... fine." (23), "HER" (12), "Me too." (35), "lie." (36, the very last word).

If a word is missing, insert it at its real onset: a `[start, end, " Crash."]` entry in that segment's `w` list, in time order.
Use this to find it (it lists the loud 10 ms frames between t0 and t1; a shouted word is a 0.25-0.5 s loud run between two gaps):
```bash
python3 -c "import soundfile as sf,numpy as np;x,sr=sf.read('build/user/src.wav');a,b=<t0>,<t1>;s=x[int(a*sr):int(b*sr)];r=[20*np.log10(np.sqrt(np.mean(s[k:k+441]**2))+1e-9) for k in range(0,len(s)-441,441)];print(' '.join(f'{a+k*0.01:.2f}:{v:.0f}' for k,v in enumerate(r) if v>-35))"
ffmpeg -y -ss <t0> -t 3 -i build/user/src.wav -filter_complex showwavespic=s=1200x200 /tmp/claude-0/s/949951425115/scratchpad/s22stand/wave.png   # look at it
```
Cut, then retime and align:
```bash
(cd build/user && python3 ../../src/cut_user_voice.py tr.json ../../lines.json)    # -> cuts.json: needs 37 lines, partial.json {}, 0 NOT FOUND
#   NOT FOUND / PARTIAL: add Whisper's spelling to words_of() (the alias tables), a two-word spelling to JOIN, one-for-two to SPLIT,
#   a multi-word mishearing to SEQ (src/cut_user_voice.py; docs/VOICE_22.md step 5 lists the s22 entries already in).
#   "ALIGNED i (k/n words in order)" lines used the s22 difflib fallback: listen to those lines after the next command.
TEMPO=1.05 python3 src/voice_user.py && cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json \
  && python3 src/align_words.py build/timing.json                                     # = VOICE=user ./build.sh without the render
```
After this, NEVER run `VOICE=draft ./build.sh`: it overwrites build/voice.wav with Piper.

## 2. Check the timing (fast, no render)
```bash
python3 -c "import json;t=json.load(open('build/timing.json'));L=json.load(open('lines.json'));print(t['total'],[x['src'] for x in t['timing']].count('user'),[i for i,x in enumerate(t['timing']) if [w['w'] for w in x['words']]!=L[i].split()],[x['i'] for x in t['timing'] if 'placeholder_tail' in x])"
#   -> <total> 37 [] []      (37 user lines, no line whose words differ from lines.json, no Piper tail)
python3 -c "import json;t=json.load(open('build/timing.json'));[print(i,[(w['w'],w['s'],round(w['e']-w['s'],2)) for w in t['timing'][i]['words']]) for i in (0,1,8,11,12,15,16,18,19,20,21,24,26,27,28,29,30,31,32,33,35,36)]"
#   every peak word needs its own slot (not a squeezed 0.05 s): 0 "lie" "Long" 1 "slide" 8 "giant" 11 "snapped." "flat" 12 "tapped" "HER"
#   "sun" 15 "smashed." 16 "Seven." 18 "Thud." "eyeless" 19 "Yep." 20 "CRASH." "exploded." "grabbed" 21 "ankle." "yanked" 24 "squeezed."
#   26 "DOWN." 27 "lying" (2nd: the reveal) 28 "TRUTH!" "SCARED" 29 "SCARED!" 30 "opened." "dropped." "awning." 31 "scratched" "LIE."
#   32 "Tap." 33 "GRANDPA" 35 "past." 36 "lie." (the last word)
python3 -c "import json,math;t=json.load(open('build/timing.json'));lw=t['timing'][-1];T=max(t['total'],lw['words'][-1]['e']+1.7);print('film end',T,'frames',math.ceil(T*30))"
HF_HUB_OFFLINE=1 python3 src/transcribe.py build/voice.wav /tmp/claude-0/s/949951425115/scratchpad/s22stand/listen_user.json   # listen check vs lines.json (#21: 99.8 %)
```
Check the pictures on the new timing. Use ONE chromium at a time, at small sizes only. The page boots in about 3 min on the
shared cores.
```bash
STILLS=build/stills_user FRAC=0.5 node src/render.js stills 540 960       # page errors must be 0; look at every still
#   the log must have no "cut word missing" / "beat word missing" / "no shot for line" / "cue words not in the voice"
T0=0 T1=12 OUT=build/v22_hook node src/render_range.js video 360 640 24  # -> build/v22_hook.mp4 (the voice only)
T0=0 T1=<film end> node src/qa22.js                                      # FLAGGED 0, page errors 0 (~4 min; docs/QA_22.md)
```

## 3. The parallel plan: build/par_plan.json (3 lanes, balanced by MEASURED cost)
Measure the plan on the CURRENT timing. render_par.js throws if the ranges do not tile 0..N.
```bash
node src/par_measure.js 2          # ~8-12 min (boot + ~72 samples): a fresh 540x960 page, every 2 s -> build/par_measure.json
python3 src/par_plan.py 3 30       # -> build/par_plan.json: 3 ranges of equal measured cost (outliers clamped to 2.5 x the local median)
python3 -c "import json;p=json.load(open('build/par_plan.json'));print(p['project'],p['total_s'],p['frames'],p['ranges'],p['est_cost_share'])"
#   project s22stand; total_s = the film end of step 2 (142.427 on the placeholder), frames = ceil(total_s x 30) (4273 on the placeholder)
```
Expect these stretches to cost the most in the plan:
- the town wides with the 25-30 m Long Man (L0-L1, L8, L12 'legs', L22 'wide');
- the flight over the rooftops (L21-L30: the whole town below, the giant hand);
- the bonfire (L34, fire + crowd);
- the square with the stone and the crowd (L4-L5, L9, L16, L31-L33).

The bedroom shots are cheap (L2, L6, L10-L13, L17-L20, L25 flash, L34-L36 beds).

## 4. Render 1080x1920 30 fps (resumable chunks)
```bash
rm -rf build/chunks                # only after a re-measure (old .done markers would be reused)
PAR_PLAN=build/par_plan.json node src/render_chunks.js 1080 1920 30 4
#   3 lanes (the plan's ranges) x 4 chunks each, run as src/render_par.js workers (PAR_WARM=2 warm-up frames each);
#   chunk 0 also writes build/events.json. A container restart loses only the chunks in flight: run the same command again.
#   -> build/chunks/c*.mp4 + list.txt -> build/frames.mp4 (concat, no re-encode)
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames,width,height -of csv=p=0 build/frames.mp4
#   -> 1080,1920,<frames of build/par_plan.json>
```
src/page.js waits up to 900 s for READY.

## 5. Sound mix
```bash
python3 src/audio.py build/events.json build/mix.wav
#   verify-pass values (placeholder timing, the page's whole-film events): "s22: user track gated: 8 windows (105.9 s of 143.4), pure
#   silences [(101.29, 0.3)]"; speech rms -14.8 dBFS; music -9.8 dB under it, flat; 71 cut_hit / 71 cut_air; loudness -14.6 LUFS
#   (target -14.5), true peak -1.1 dBTP; "mix ok 142.43 s"
ffmpeg -nostats -i build/mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary      # verify: I -14.5 LUFS, LRA 1.9 LU, peak -1.1 dBFS
python3 -c "import soundfile as sf,numpy as np,json;x,sr=sf.read('build/mix.wav');x=x if x.ndim==1 else x.mean(1);t=json.load(open('build/timing.json'));w=t['timing'][27]['words'];a=[q for q in w if q['w']=='They'][1]['s'];r=lambda p,q:round(20*np.log10(np.sqrt(np.mean(x[int(p*sr):int(q*sr)]**2))+1e-9),1);print('pure silence before They were lying',r(a-0.28,a-0.02))"
#   the 0.3 s of pure silence (everything but the voice off) just before "They were lying." (SCRIPT.md): verify -180 dBFS
```
NB the log line "music: user track from 0.0 s, looped 2.74 times" comes from the generic music step (music/user_bg.wav). In #22
the user's track IS the music. s22_finish() gates it into 8 windows and drops it for the big beats (audio.py header).

## 6. Mux
```bash
mkdir -p out && ffmpeg -y -v error -i build/frames.mp4 -i build/mix.wav -c:v copy -c:a aac -b:a 192k -shortest out/s22_final.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 out/s22_final.mp4          # = the film end of step 2 (142.43 on the placeholder)
```

## 7. Post-render checks (look at every image)
```bash
ffmpeg -y -v error -i out/s22_final.mp4 -vf "fps=1/4,scale=216:384,tile=8x5" -frames:v 1 out/s22_final_sheet.jpg
ffmpeg -y -v error -i out/s22_final.mp4 -vf "select='lt(n\,90)',scale=180:320,tile=10x9" -frames:v 1 out/s22_hook_check.jpg   # frames 0-89: the hand through the window from frame 0
ffmpeg -y -v error -sseof -2.2 -i out/s22_final.mp4 -vf "fps=5,scale=180:320,tile=11x1" -frames:v 1 out/s22_end_check.jpg   # the beds hold to the end
ffmpeg -v error -i out/s22_final.mp4 -vf "signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=/tmp/claude-0/s/949951425115/scratchpad/s22stand/yavg.txt" -f null -
python3 -c "import re;v=[float(x) for x in re.findall(r'YAVG=([\d.]+)',open('/tmp/claude-0/s/949951425115/scratchpad/s22stand/yavg.txt').read())];print(len(v),'frames, luma min',min(v),'at frame',v.index(min(v)))"
#   frames = ceil(film end x 30); luma min >= 60 (night) - the verify pass: night min 62.2 (L8 90 %), day min 94.2 (stills)
```
- Then check 0.25x playback of the grabs and hand-overs: L8 (the baker pulled out, board and all), L11 (the strap snaps, Daniel
  falls), L12 (the tap), L20 (CRASH -> the grab off the floor), L21 (the ankle grab and the yank), L24 (the squeeze, the hands
  slipping), L30 (the release, the hug, the landing ON the awning), L32 (the tap on the shoulder).
- Check that no frame shows UI other than the one-word lower-case captions.

`./build.sh final` does steps 4-6 in ONE process with src/render.js instead. It makes the same frames, about 3x slower.
`VOICE=user` re-cuts the voice first.

## Verify results (2026-12-27, this pass; the PIPER placeholder)
Scratch dir: `/tmp/claude-0/s/949951425115/scratchpad/s22stand/verify/`. It holds:
- `tools/srv.js`: one page kept open, a request loop, no dev hook in the project;
- `tools/clips.js`: one 360 page, several ranges;
- `tools/sheets.py`, `hc.body` (the head-cut scan), the logs and the sheets.
Original act files before the fixes: `act2_orig.js`, `act3_orig.js`.

**Stills of all 37 lines at 10 / 50 / 90 %** (540x960, one page): page errors 0.
- Luma minimum: night looks (fnight / fbed / fflight / ffire) **62.2** (L8 90 %, the night carry); day / dusk / dawn / sunrise
  **94.2**. Every night still is >= 60 and every day still is >= 80.
- No UI except the one-word lower-case captions. In-world text only: the stone, BOARDS FOR SALE, TRIPLE STRAPS, the CLEAR YOUR DESK box,
  BAKERY.
- Daniel wears his glasses in every still that shows his face. His hair reads dark.

**src/qa22.js on the whole film** (0-142.43 s, STEP 0.25 + the snap check on every frame, after the fixes): FLAGGED 0, page
errors 0. Report: build/qa22/verify/qa.txt.

**Head-cut scan** (every 0.1 s, every named head whose box is partly in frame):

Before the fixes, these heads were cut by the frame edge on resting frames (fixed below):
- L24 Mia 88.0-88.9 s;
- L27-L28 Mia 100.5-105.3 s (4.8 s, top-left corner);
- L27 Daniel 99.6-100.4 s;
- L26 Mia 93.9-94.1 s;
- L35 Mia 136.2-138.1 s.

After the fixes, only these are left:
- the pan entries and exits in L2 / L6;
- 2 frames at 75.2 s (Mom on her board leaves the frame on the grab's snap zoom);
- the kids dropping out of the frame on "dropped" (L30, cut on the action).

**Fixes in this pass** (web/story/act2.js, act3.js; marked `verify:` in the code):
| line / time (s) | problem | fix |
|---|---|---|
| L24 'slip' 88.0-89.5 | "My hands were slipping": the front lens hid both of Daniel's hands behind his head (the narrated action was not on screen), and Mia's face sat cut by the top edge | act2: 3/4 two-shot from Daniel's front-left (Daniel's facing). Both faces are whole (Mia ~10-30 %, Daniel ~45-65 %), and his arm is up ON her shoe until it slips off |
| L26 'below' 93.9-94.1 | Mia's head grazed the right edge | act3: fov 88 |
| L27 'fine' 99.6-100.4 | a sliver of Daniel's head in the bottom-right corner | act3: fov 75 -> 60 |
| L27 'real' + L28 'scream' 100.5-105.3 | Mia's face cut in the top-left corner (Daniel singles) | act3 danLens: lens to his other side, higher (s -0.3, y 0 / -0.15, d 2.15/1.9 and 2.2/1.95): Mia is fully out, and Daniel's face is at 33-53 % |
| L35 'past' 136.2-138.1 | a sliver of Mia's head on the right edge | act3: lens + aim 0.25 m to -x |

**Clips** (360x640, 24 fps, with build/mix.wav cut to the same range): `out/s22_hook_360.mp4` (0-12 s), `out/s22_end_360.mp4`
(L25 start 89.457 s to 142.427 s).
- Page errors: 0.
- Flash check (qa22's algorithm on the clips): no flash frame. Max clip 0.006.
- Luma per frame: hook min 65.8, end min 60.8 (the flight).
- Sheets: verify/`hook_2fps.jpg`, `hook_first3.jpg`, `end_1fps.jpg`. An extra L24 clip (`l24_frames.mp4`, `l24_clip.jpg`)
  checks the new 'slip' lens: it is steady and the arm slips off her shoe.
- Frame 0 of the hook: the long black hand, already inside the lit window, reaching for the sleeper strapped to his board.
- At 2.2 s ("the Long Man takes you"): the whole Long Man striding over the street, four houses tall.
- The captions are one word each and lower case. Names keep their capital (Long, Man, Daniel, Mia, Danny), the same engine rule as
  #19-#21.

**Sound:** build/mix.wav: I -14.5 LUFS, LRA 1.9 LU, true peak -1.1 dBFS, 142.43 s. The 0.3 s before "They were lying." is
digital silence (-180 dBFS). The tail after "lie." holds at about -21 dBFS RMS (the user's track + the room).

**Seen, not fixed (judgment calls, not bug kinds):**
- The median shot length is ~1.8 s, below the 2-2.3 s target. The cuts are on the sentence starts of the faster Piper read, so
  the shots stretch with the user's recording.
- L24 'squeeze': Daniel's face sits low (~80 % of the frame). That shot is about the hand closing on Mia.
- L35 'past': Daniel's face is at the bottom (~75 %) under the big window where the black legs stride past. This is the hunt3
  staging.
- L3: the baby faces in the hanging backpacks are small (the three packs must stay whole in frame).
- Restaged by design (docs/shotlist.md section 4): L27 shows Daniel's face instead of the stone reflected in his glasses; L36 is a
  high foot-end two-shot.
