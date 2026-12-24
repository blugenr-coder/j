# #17 "Silent After Dark": final steps (voice install -> par plan -> 1080 render -> audio -> mux)

All commands run from `/home/user/j/shorts/s17hark`. Every shot, camera key and sound cue is keyed to words
(`W(line, 'word')` on build/timing.json), so a new voice only needs steps 1-2 and a fresh par plan (step 3), nothing in the acts.

STATE AT VERIFY (2026-12-24 ~21:45 UTC): **the user's recording is ALREADY installed** (docs/VOICE_17.md "INSTALLED", by the main
session at ~17:15): build/voice.wav 130.97 s, build/timing.json total 131.79 s, 36/36 lines `src == 'user'`, words == lines.json.
The Piper placeholder is kept in build/piper_backup/. If that recording is the final one, SKIP step 1 and start at step 2's checks.
NEVER run `VOICE=draft ./build.sh` again (it overwrites build/voice.wav with Piper).

## 1. Install (or re-install) the user's voice
The user reads docs/story17/ELEVENLABS.txt (= lines.json; the bracketed delivery tags are not spoken), one take, in order.
```bash
cd /home/user/j/shorts/s17hark
# keep the current base (voice_user.py falls back to build/lines/pNN.wav for a missing line; do NOT delete build/lines)
mkdir -p build/piper_backup && cp -n build/timing.json build/voice.wav build/piper_backup/ 2>/dev/null || true
mkdir -p build/user && ffmpeg -y -i /path/to/recording.wav -ac 1 -ar 44100 build/user/src.wav        # mp3 / m4a / mp4 work too
HF_HUB_OFFLINE=1 python3 src/transcribe.py build/user/src.wav build/user/tr.json                     # word transcript (offline)
(cd build/user && python3 ../../src/cut_user_voice.py tr.json ../../lines.json)                      # -> cuts.json (+ partial.json {})
#   fix every "NOT FOUND": add Whisper's spelling to the alias table in src/cut_user_voice.py words_of() (see VOICE_17.md
#   for the likely #17 variants: Hic/hick, HIC, THUMP/thumb, Hark/Hawk, Squeak, hiccupped, digits, "a hundred")
TEMPO=1.05 python3 src/voice_user.py && cp build/user/voice.wav build/voice.wav && cp build/user/timing.json build/timing.json \
  && python3 src/align_words.py build/timing.json                                                     # script spelling on the word times
```

## 2. Check the timing (fast, no render)
```bash
python3 -c "import json;t=json.load(open('build/timing.json'));L=json.load(open('lines.json'));print(t['total'],[x['src'] for x in t['timing']].count('user'),[i for i,x in enumerate(t['timing']) if [w['w'] for w in x['words']]!=L[i].split()])"
#   -> total, 36, []   (36 user lines, no line whose words differ from lines.json)
python3 -c "import json;t=json.load(open('build/timing.json'));[print(i,[(w['w'],w['s']) for w in t['timing'][i]['words']]) for i in (4,5,12,14,16,18,21,22,26,32)]"
#   the peak words (Hic, THUMP, Smash, HIC, Three Two One, CRASH, Squeak, slammed) each need their own time, not a 0.05 s slot
```
Optional picture check on the new timing (ONE chromium, small sizes only):
`STILLS=build/stills_new FRAC=0.5 node src/render.js stills 540 960` (page errors must be 0; look at build/stills_new/contact.jpg),
`T0=0 T1=12 OUT=build/v17_hook node src/render_range.js video 360 640 24`.

## 3. The parallel plan: build/par_plan.json (3 lanes, balanced by MEASURED cost)
The plan in build/par_plan.json was measured on the CURRENT timing (user voice). Re-measure whenever build/timing.json changes
(the total and the frame count change with it; render_par.js throws if the ranges do not tile 0..N):
```bash
node src/par_measure.js 2          # ~4 min: fresh 540x960 page, every 2 s: first-visit grab ignored, mean of 2 warm grabs -> build/par_measure.json
python3 src/par_plan.py 3 30       # -> build/par_plan.json: 3 ranges of equal measured cost (outliers clamped 2.5 x local median)
```
(s16hug verify method; the identity of frames across a lane boundary was checked at 540x960: a page that rendered b-4..b+1 in order
and a fresh page starting at b give byte-identical JPEGs; see `identity_check` in the plan.)

## 4. Render 1080x1920 30 fps (resumable chunks)
```bash
PAR_PLAN=build/par_plan.json node src/render_chunks.js 1080 1920 30 4
#   3 lanes (the plan's ranges) x 4 chunks each, run as src/render_par.js workers; chunk 0 also writes build/events.json.
#   A container restart loses only the chunks in flight: run the same command again (chunks with a .done marker are skipped).
#   -> build/chunks/c*.mp4 + list.txt -> build/frames.mp4 (concat, no re-encode)
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames,width,height -of csv=p=0 build/frames.mp4
#   -> 1080,1920,<N = frames in build/par_plan.json>
```
After a re-measure, delete the old chunks first (`rm -rf build/chunks`), or the .done markers of the old ranges are reused.

## 5. Sound mix
```bash
python3 src/audio.py build/events.json build/mix.wav
#   prints: speech rms, music -9.8 dB under it (flat), 60 cut_hit / cut_air, loudness ~-14.5 LUFS, true peak <= -1.0 dBTP
ffmpeg -nostats -i build/mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -A12 Summary
```

## 6. Mux
```bash
mkdir -p out && ffmpeg -y -v error -i build/frames.mp4 -i build/mix.wav -c:v copy -c:a aac -b:a 192k -shortest out/s17_final.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 out/s17_final.mp4          # = build/timing.json total (131.79 s now)
ffmpeg -y -v error -i out/s17_final.mp4 -vf "fps=1/4,scale=216:384,tile=8x5" -frames:v 1 out/s17_final_sheet.jpg   # look at it
```
(`VOICE=user ./build.sh final` does steps 1 + 4-6 in ONE process with src/render.js instead: same frames, ~3x slower.)

## Verify results on the current timing (2026-12-24, this pass)
- Stills of all 36 lines at 10 / 50 / 90 % (540x960): page errors 0, min luma 69.0 (every one >= 65), only the one-word captions
  on screen, glasses on Daniel in every shot he is in (also over the gorilla mask). Sheets: docs/review/final_sheet.jpg (every line
  at 50 %, labelled line / luma / time / text), out/sheet_1.jpg .. out/sheet_3.jpg (lines 0-11, 12-23, 24-35).
- Clips with the current voice + the full mix (360x640 24 fps): out/s17_hook_360.mp4 (0-12 s), out/s17_end_360.mp4 (lines 26-35,
  94.88-131.79 s): per-frame luma min 67.3 / 70.3, page errors 0.
- build/par_plan.json (this timing): N 3954 frames, ranges [0,1446] [1446,2721] [2721,3954], measured cost share 0.333 each
  (equal thirds would be 0.301 / 0.343 / 0.356); warm cost at 540x960 355-866 ms/frame. Identity at the 2 lane + 9 chunk
  boundaries checked (see `identity_check`): needs the worker warm-up added to src/render_par.js in this pass.
- build/mix.wav (python3 src/audio.py build/events.json build/mix.wav): 131.79 s mono 44.1 kHz, integrated **-14.5 LUFS**, true peak
  **-1.1 dBTP**, LRA 2.4 LU (ffmpeg ebur128); speech RMS -15.7 dBFS, music flat 9.8 dB under it; the voice alone -16.0 LUFS.
  60 cut_hit + 60 cut_air (10 cut sounds dropped under 16 big hits), 102 well echoes (17 x 6 flutter).
- Engine changes in this pass: src/render_par.js (worker warm-up PAR_WARM=2), src/page.js (wait for network idle after READY),
  new src/par_measure.js + src/par_plan.py; act2.js L17 (arm through the ear; 2-frame pose pop): docs/ACT_NOTES.md "verify pass".
