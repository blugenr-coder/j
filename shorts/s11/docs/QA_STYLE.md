# QA_STYLE: style measure of #11 "Rainy Mia" (360x640 / 24 fps draft of the whole film, all three acts real)

**Final-verify measure, 2026-12-22 ~05:00.** Act 3 (`web/story/act3.js`, 54 KB, 04:27) is now fully authored, so this replaces the
earlier act-1-2-only measure (that one mixed in the 371-byte stub). Same tools and commands as section 5.

**What was measured**
- State: act1.js 02:57, act2.js 03:00, act3.js 04:27, cues.js 04:16, sets.js 19:35 (21 Dec). Nothing in web/ was changed by this pass.
- `T0=0 T1=110.74 OUT=<scratch>/full node src/render_range.js video 360 640 24`: 2658 frames, page errors 0 (warnings 5: SwiftShader
  ReadPixels notes + one three.js toNonIndexed note). `dump.js` page errors 0. Stills of all 39 lines at FRAC 0.2/0.5/0.8 (540x960): page errors 0.
- Voice: `build/voice.wav` / `timing.json` = the user's own recording (VOICE_11.md), total 110.74 s. Not touched.
- Files: `/tmp/claude-0/s/949951425115/scratchpad/s11/verify/` (full_frames.mp4, full_mix.wav, flowA/B, dump.json, luma.json, camprobe.json).
  `out/s11_preview_360.mp4` = these frames + `src/audio.py` mix of the same events (-14.6 LUFS, true peak -1.1 dBTP).

## 1. Metric table

| metric | reference | #8 (final) | #11 whole film | #11 act 3 only (70.65-110.75) | pass |
|---|---|---|---|---|---|
| **Camera** | | | | | |
| median image speed A / B (fw/s) | 0.28 / 0.34 | 0.19 / 0.21 | 0.22 / 0.21 | B 0.21 (shot medians) | **yes** (at #8) |
| time below 0.1 fw/s A / B | 17.4 / 7.9 % | 28.9 / 26.7 % | 14.3 / 13.1 % | | **yes** |
| truly still, below 0.03 fw/s (B) | 0.1 % | 4.1 % | 0.6 % | 1.2 % (S41 "IT'S" from behind and S42 "For a second, nothing" are the near-still beats, by design) | **yes** |
| time at 1 fw/s or more A / B | 21.3 / 21.2 % | 11.0 / 13.1 % | 7.3 / 7.5 % | | **no** |
| fast moves per minute A / B | 27.8 / 26.2 | 21.8 / 24.9 | 16.3 / 15.5 | B 13.5 | **no** (about 2/3 of #8) |
| shots with a fast move A / B | 76 / 73 % | 60 / 64 % | 39 / 41 % | B 44 % | **no** |
| fast-move peak, median / max (A) | 2.44 / 6.43 | 2.16 / 5.57 | 1.66 / 7.72 | | yes |
| speed CV per shot, median (A / B) | 0.93 | 0.95 | 0.71 / 0.59 | | lowish |
| zoom-out frames (A) | 24 % | 26 % | 15 % | | low (55 % of frames push in) |
| **Editing** (engine cut list) | | | | | |
| shots | 51 in 135.8 s | 47 in 126.5 s | **51 in 110.75 s** | 18 | yes |
| shot length median / mean | 2.30 / 2.66 s | 2.35 / 2.69 | **2.00 / 2.17 s** | median 2.07 | yes (a bit quicker than both) |
| p10 / p90 / max | 1.03 / 5.10 / 7.67 | 1.43 / 4.24 / 7.77 | 1.12 / 3.69 / 5.00 | max 4.26 (S49, the high wide "two clouds") | yes |
| cuts per second | 0.37 | 0.36 | 0.45 | | yes |
| hook: first shot unbroken, Daniel in frame 1 | 5-6 s | 5.8 s | 5.00 s (0-5.00), Daniel in frame 1 | | yes (low end) |
| dissolves | 10 (0.10-0.20 s, during moves) | 7 | **8**: 6.46, 24.73, 31.74, 57.33, 63.78 (0.15), 66.13 (0.18), 72.14 (0.15, "She", act 3), 102.11 (0.18, "Dad", act 3) | 2 | yes |
| cuts on a sentence start | 80 % | 98 % | **94 % (47/50)**. Exceptions: 31.74 `"Be`, 63.78 "alone" (authored dissolves) and 89.89 "popped" (the authored climax hard cut, cues.js CLIMAX) | | yes |
| cuts within 0.1 s of a word onset | 86 % | 83 % | 88 % (median cut - onset -0.06 s) | | yes |
| sentences with no cut inside | 86-88 % | 98 % | 94 % (58/62) | | yes |
| line starts with a cut | | 34/41 | 37/38 | | yes |
| crash-ins (x1.7-3 dolly) on peak beats | | 5-7 | 8: act 1-2 six (thundered, driest, rainy, gone, pouring, nobody) + act 3 two ("MIA" the yell, with its snap pull-out on "cry"; "corn" the cloud) | 2 | yes (one over the ~7 guide; both act-3 ones are the climax beats) |
| one shake on the biggest impact | 1 | 1 | **1**: act3.js `shakeAt: 'popped'` on the 89.89 hard cut (riser 89.44 -> cut_hit x1.4 + subboom + thunder pop). Acts 1-2 have none | 1 | **yes** |
| **Framing** (head mesh / frame height, dump.js every 0.5 s) | | | | | |
| median live head, all character time | 6.0 % | 8.9 % | **7.6 %** | | borderline (8-10 % asked; act 1-2 alone was 9.6 %, act 3 has many wides: the climb, the field, the stack, the two-cloud high wide) |
| like-for-like median (heads >= 4 %) | 8.1 % | 9.6 % | 8.1 % | | yes |
| p25-p75 / p90 | 3.8-12.3 / 22.8 % | 6.4-11.4 / 14.4 | 5.3-10.2 / 13.8 % | | yes |
| runtime with no live head | 40 % | 6 % | 7 % | | yes |
| mix WS / FS / MS / MCU / CU / ECU | 14 / 22 / 12.5 / 4 / 3.7 / 3.7 % | 4.7 / 25.3 / 49.4 / 10.7 / 3.2 / 0.4 | 10.9 / 28.1 / 42.1 / 10.9 / 0.9 / 0 % | | yes (closer to the reference than act 1-2 alone) |
| **Grade** | | | | | |
| mean luma, median over frames | 136 | 98 | 127.8 | | yes |
| frames with mean luma < 65 | 0 | 1 of 3037 | **0 of 2658** (min 87.0 at 64.83, the line-23 dissolve into Mia's row) | | **yes** |
| shots with mean luma < 65 | 0 | 0 | **0**. Lowest: S17 97 (40.5 s, the kerb), S49 107 (the two clouds), S46 108 (the clearing in the downpour) | | **yes** |
| p2 / pixels below 3 % | 37.6 / 0.006 % | 14.9 / 0.41 % | 37.1 / 0.12 % | | yes |
| HSV S on lit pixels | 0.25 | 0.19 | 0.28 | | yes |
| Lab a* | +3 | +2.5 | +2.8 | | yes (act 3's pink dusk is +7.5..+8.6 in the clearing) |

Per-line mean luma (min / mean over the line's frames, 24 fps): 0:115/125 1:125/128 2:100/117 3:117/143 4:117/131 5:119/121 6:121/123
7:112/128 8:121/139 9:122/133 10:115/134 11:107/122 12:101/117 13:96/99 14:103/111 15:116/146 16:117/121 17:112/129 18:130/136 19:135/142
20:116/140 21:127/133 22:141/153 23:87/125 24:133/140 25:125/129 26:117/138 27:113/115 28:116/128 29:134/138 30:110/125 31:115/144
32:117/132 33:113/125 34:103/108 35:111/115 36:117/125 37:97/106 38:125/130.

Per-shot data: `docs/qa_style/statsB.json` / `statsB.txt` (camera B), `cmpA.json` and `eventsA.txt` (camera A against the reference),
`luma.txt`, `shots1.json`, `cuts1.json`. `docs/qa_style/sheet1.jpg` = the middle frame of each of the 51 shots with its mean luma (looked at:
none dark or unreadable). The older `r27.jpg`, `s07.jpg`, `s08s16.jpg` are from the act-1-2 measure.

## 2. What this pass changed

**Nothing in web/ or src/.** Data files above, `out/sheet_1..3.jpg`, `out/s11_preview_360.mp4`, and this file.

## 3. Not fixed (style, not defects; none blocks the final)

- **Fast moves are still below #8** (15.5-16.3 per minute vs 22-25; 39-44 % of shots with a 1 fw/s move vs 60-64 %). Act 3 lands at the
  same rate as act 1-2 (13.5/min, 44 % of shots). It is authored beat by beat; no smallest change raises it without moving checked end framings.
- **Median live head 7.6 %** (asked 8-10). Like-for-like is 8.1 %. Act 3's wides (the pole climb, the field from the stack, the high wide
  of the two clouds) pull it down; they are story wides.
- **8 crash-ins** (guide ~5-7): both act-3 ones are the climax beats.
- The line-21 POV over Daniel's shoulder (58.25-60.70): the lens comes within 0.45 m of his hair at 59.5-59.6 (probe below); his hair and
  shading hand fill the lower right for ~0.4 s. Not inside geometry.
- Camera-in-geometry probe (`<scratch>/verify/bin/camprobe.js`, every 0.1 s, 1108 samples): the lens is never closer than 0.37 m to any
  character part box (closest: Dad's arm 59.8 s, Daniel's hair 59.5 s); the only surface within 0.25 m is the picket fence at 107.2-107.4
  (0.16 m, the fence at the left edge of the last walk). 0 page errors.

## 4. Files

- **Written:** `docs/QA_STYLE.md` (this file), `docs/qa_style/{statsB.json,statsB.txt,cmpA.json,eventsA.txt,luma.txt,shots1.json,cuts1.json,sheet1.jpg}`.
- **Not touched:** web/scene.js, web/story/*.js, cues.js, voice.wav and timing.json. No 1080 render. Nothing committed.

## 5. To measure again (after act 3 lands)

```
S=/tmp/claude-0/s/949951425115/scratchpad/s11/style; Q=docs/qa_style/tools; R=/home/user/j/shorts/refs/r8
T0=0 T1=<total> OUT=$S/full node src/render_range.js video 360 640 24
node $Q/dump.js $S/dump.json 0.5 && python3 $Q/edit_stats.py $S/dump.json $S/shots.json
ffmpeg -i $S/full_frames.mp4 -q:v 3 $S/f24/%05d.jpg; ffmpeg -i $S/full_frames.mp4 -vf scale=240:426,format=gray -f rawvideo $S/g240.raw
python3 -I $R/work_camera/flow.py $S/f24 24 $S/flowA.json "0,0,360,640|385,435"; MF=5 python3 -I $R/work_camera/pershot.py $S/flowA.json $S/shots.json $S/pershotA.json
FPS=24 python3 -I $Q/events24.py $S/pershotA.json $S/eventsA.json; python3 -I $Q/cmp_cam.py $S/pershotA.json $S/eventsA.json $S/shots.json $S/cmpA.json
python3 -I $R/work_vcamera/flow_v.py $S/g240.raw 240 426 $S/flowB.json ours; FPS=24 python3 -I $Q/stats_v24.py $S/flowB.json $S/shots.json $S/statsB.json
python3 -I $Q/luma.py $S/full_frames.mp4 $S/shots.json $S/luma.json   # sheet.py, strip.py and clipsheet.py read $S/f24
```
