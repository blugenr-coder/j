# QA_STYLE_R8: style re-measure of #8 after the glitch / dark-shot fixes

**What was measured:** a 360x640, 24 fps draft of the whole timeline (0-126.48 s, 47 shots), rendered with
`T0=0 T1=126.48 node src/render_range.js video 360 640 24` from the state of 17:27 (after the fix passes). act3.js was
changed by another pass while that render ran, so 84.10-126.48 was rendered again later, and the four shots I changed
(below) were rendered again after each change and spliced in at their cuts. The measured film is
`/tmp/claude-0/s/949951425115/scratchpad/s8fix/style/final_draft.mp4` (with the user's voice) /
`final_frames.mp4` (silent). Page errors: 0 on every render (5 warnings: SwiftShader ReadPixels notes and one
cues.js note, "41:spread(off-screen)").

**Tools** (the reference's own, run with `python3 -I`; copies of my wrappers in `docs/qa_style_r8/tools/`):

- Camera A: `refs/r8/work_camera/flow.py` (mask `0,0,360,640|385,435`) + `pershot.py` (MF=5) + `events.py` patched for 24 fps
  (`tools/events24.py`: only `dt = 1/FPS`). Reference numbers from the same scripts (`pershot_ref30.json`, `events_ref.json`).
- Camera B: `refs/r8/work_vcamera/flow_v.py` (240x426 grey, mask `ours`) + `stats_v.py` patched for 24 fps (`tools/stats_v24.py`).
  Reference numbers from `work_vcamera/stats_ref.json`.
- Shots, dissolves, cuts: the engine's own cut list (`window.CUTS`, 46 cuts, 7 dissolves), dumped by `tools/dump.js`;
  sentence / word stats against `build/timing.json` (`tools/edit_stats.py`). Same rule as the editing report: a cut "on a
  sentence start" lies between the end of the previous sentence and +0.2 s after the sentence's first word.
- Heads: dense pass every 0.5 s (253 samples), the largest unoccluded head mesh in frame / frame height, the same
  definition as `refs/r8` (9:16 values are directly comparable) (`tools/dump.js`).
- Grade: every frame, caption band y 385-435 excluded: BT.709 luma, p2, pixels under 3 %, HSV S on pixels with Y > 0.2,
  Lab a* (`tools/luma.py`, the `report_models.md` definitions).

## 1. Metric table

| metric | reference | new s8 | pass |
|---|---|---|---|
| **Camera** | | | |
| median image speed (A / B) | 0.28 / 0.34 fw/s (target 0.2-0.3) | 0.19 / 0.21 | borderline: at the bottom of the target band, under the reference |
| time below 0.1 fw/s (A / B) | 17.4 / 7.9 % (target 15-20) | 28.9 / 26.7 % | **no** (see §3) |
| truly still, below 0.03 fw/s (B) | 0.1 % | 4.1 % (was 6.3 %) | **no**, improved |
| time at 1 fw/s or more (A / B) | 21.3 / 21.2 % | 11.0 / 13.1 % | no |
| fast moves per minute (A / B) | 27.8 / 26.2 (target 25-30) | 21.8 / 24.9 | borderline |
| shots with a fast move (A / B) | 76 / 73 % | 60 / 64 % | borderline |
| fast-move peak, median / max (A) | 2.44 / 6.43 fw/s | 2.16 / 5.57 | yes |
| speed CV per shot, median (A / B) | 0.93 / 0.80 | 0.95 / 0.84 | yes |
| shots ending > 1.5x tighter (A) | 31 % | 28 % | yes |
| shots ending < 0.8x (A) | 25 % | 21 % | yes |
| zoom-out frames (A / B) | 24 / 26 % | 26 / 26 % | yes |
| near-still shots (median < 0.1 fw/s) | 10-15 % of shots | 7 of 47 = 15 % (S02, S04, S27, S33, S34, S35, S38) | yes (upper edge) |
| **Editing** | | | |
| shots | 51 in 135.8 s | 47 in 126.5 s (= the shotlist) | yes |
| shot length mean / median | 2.66 / 2.30 s | 2.69 / 2.35 s | yes |
| p10 / p90 / max | 1.03 / 5.10 / 7.67 s | 1.43 / 4.24 / 7.77 s | yes |
| shots of 3.97 s or more | 11 | 7 | close |
| cuts per second | 0.37 | 0.36 | yes |
| dissolves | 10 (0.10-0.20 s, during moves) | 7 (0.12-0.18 s) = the shotlist | yes in count; 2 of 7 not during a move (§3) |
| cuts within 0.1 s of a word onset | 86 % | 83 % (cut minus onset median -0.06 s: one frame before) | yes |
| cuts on a sentence start | 80 % (40/50) | 98 % (45/46; the one inside is the S04 dissolve on "wherever you are", authored) | yes |
| sentence boundaries that get a cut | 53 % | 52 % (45 of 87) | yes |
| sentences with no cut inside | 86-88 % | 98 % | yes |
| sentences per shot | 1.5 | 1.87 | yes |
| line starts with a cut | ~53 % of sentence gaps | 34 / 41 | yes |
| **Framing** (9:16, head mesh / frame height) | | | |
| median live head, all character time | 6.0 % | 8.9 % | close (shotlist target 8-10 %) |
| p25-p75 / p90 | 3.8-12.3 / 22.8 % | 6.4-11.4 / 14.4 % | narrower than the reference |
| like-for-like median (faces >= 4 %) | 8.1 % | 9.6 % | yes |
| runtime mix none / WS / FS / MS / MCU / CU / ECU | 40 / 14 / 22 / 12.5 / 4 / 3.7 / 3.7 % | 6 / 4.7 / 25.3 / 49.4 / 10.7 / 3.2 / 0.4 % | no for "none" and MS (story: a character piece; see §3) |
| **Grade** | | | |
| mean luma, median over frames | 136 (night shot #15: 65) | 98.3 (shots 70-139) | yes for the night rule (>= 65) |
| frames with mean luma < 65 | 0 | **1 of 3037** (101.42, mid-whip in S39, Y 58.6) | 1 frame (§3) |
| shots with mean luma < 65 | 0 | **0** (lowest S06 71, S43 75) | yes |
| black p2, median | 37.6 | 14.9 (shots 3-63) | yes for night (>= 7); the black water is the story object |
| pixels below 3 % luma | 0.006 % | 0.41 % (shots up to 13 % where the black floor is big: S26, S33) | yes (< 1 % median) |
| HSV S on Y > 0.2 | 0.25 (target 0.22-0.32) | 0.19 | slightly under (more grey than the reference) |
| HSV S, all pixels | 0.26 | 0.26 | yes |
| Lab a* | +3 (target within ±4) | +2.5 | yes |

Per-shot values (Y mean / min, p2, S, speed, % still, fast moves): `docs/qa_style_r8/pershot_table.md`.
Contact sheets of every shot's middle frame with its mean luma: `docs/qa_style_r8/final_sheet_1.jpg`, `final_sheet_2.jpg`
(all 47 read: no black or unreadable frame).

## 2. What I changed (the clear failures only, smallest change in the owning file)

The worst single defect was locked frames: the reference camera never stops (0.1 % of its time under 0.03 fw/s), and
four shots opened on 1.5-2.4 s of a dead-still frame because their bounded `wander` drift starts near zero speed.

| shot | file | change | before -> after (camera B) | images |
|---|---|---|---|---|
| S23 (line 19, 58.05) | `web/story/act2.js` sub 19 | added `B.push('my', 0.8, 1.8, { ease: 'out' })` as the first beat: a settling push toward Daniel from the cut | median 0.03 -> 0.20 fw/s; still 51 -> 15 % of the shot | `docs/qa_style_r8/s23_before.jpg`, `s23_after.jpg` |
| S34 (line 28, 84.10) | `web/story/act3.js` sub[28] | added `B.crane('behind', 9, { dur: 1.7, ease: 'out' })`: a slow rise over the sinking things. A push was tried first and dropped: it crowded him against the frame edge | still 25 -> 0 %; median 0.055 -> 0.074 | `s34_before.jpg`, `s34_after.jpg` |
| S38 (line 32, 95.42) | `web/story/act3.js` sub[32] | added `B.crane('bunny', 10, { dur: 1.5, ease: 'out' })`. Tried and dropped: a push (his landing was crowded against the top edge), an orbit -6 (it hugged the left wall), an orbit +6 (it lined the frog's throw up on his legs) | still 18 -> 5 %; median unchanged 0.06 (it stays a near-still beat) | `s38_before.jpg`, `s38_after.jpg` |
| S43 (line 36, 109.03) | `web/story/act3.js` shots[36] | `cool.intensity` 1.0 -> 1.6 (the moon fill over her bed) | first frames after the cut Y 64.4 -> 66.2; shot mean 73 -> 75; no clipping | `s43_before.jpg`, `s43_after.jpg` |

I looked at every frame strip: no new clipping, no wall or mattress entry, framing intact; the later beats of each shot
land as before (they are absolute `P` / `lookTo` beats).

Whole-film effect: truly still time fell from 6.3 % to 4.1 %. Below 0.1 fw/s: B 26.5 -> 26.7 %, A 27.5 -> 28.9 %. The small
rise comes from the other pass's act3 re-staging of S34 (it was a 0.28 fw/s shot in the 17:27 state and became a
near-still one); my beats recover part of it.

## 3. Not fixed (honest list)

- **Too much near-still time (27-29 % under 0.1 fw/s, against 8-17 %), too little fast time (11-13 % against 21 %).** This is spread over many
  shots (largest: S34 2.8 s, S38 2.7, S01 2.3, S35 2.0, S23 1.8, S47 1.6, S41 1.6, S07 1.6). The cause is structural: every
  shot uses a bounded `wander` drift with small yaw/pitch shares, chosen on purpose so that a far L does not walk the lens
  through walls (`docs/shotlist_r8.md` §1). Its speed passes through zero, and the phase comes from the global segment index. Raising it would
  move every verified lens position, so it is not a "smallest change". The remaining still holds over 0.4 s are S20
  (1.2 s, two 0.5 s holds between its travels), S38 0.7, S23 0.7 (between the push settling and "leaned"), S47 0.5, S27 0.5, S35 0.5.
- **One dark frame:** 101.42 (S39, the whip down with the bear on "heavy") is Y 58.6 for one frame. The whip passes over the black
  floor. Shot mean 82, the frames on both sides 75 and 70. Left alone: changing the whip path risks the clipping
  that the other passes fixed. `docs/qa_style_r8/s39_dip.jpg`.
- **Two dissolves not during a move:** 62.94 (S23 -> S24: S23 has settled on the hall by then) and 72.90 (S28 -> S29) blend two
  near-still frames (0.01-0.05 fw/s). The reference's 10 all happen during moves. The cut timing is the shotlist's, so
  I left it.
- **Cut offset:** the cuts sit one frame before the word (`CAM.cutOffset = -0.05`). The reference cuts 0-2 frames after.
  The shotlist recommends 0.03. Not changed: it would shift every cut and every beat keyed off the cut.
- **Framing mix:** 6 % of the runtime has no live character (reference 40 %), and 49 % is MS (reference 12.5 %). This comes from the story (a
  two-character piece in one house), not from a camera fault. The median head (8.9 %) is in the shotlist's 8-10 % target.
- **Saturation on lit pixels** is 0.19, slightly greyer than the reference's 0.25 (target 0.22-0.32). Not changed: it is a grade decision (`LOOK_R8`).
- Glitches I saw in the strips that belong to the other passes (not verified in detail, not touched): in S23 at 59.9-60.2,
  his raised right arm reads oddly against the door. In S43 at 109.5, the lion plush sits over his arm on the bed. In S43 at 110.6, he stands
  upright behind the elephant with his trousers as a black block.

## 4. Files

- Changed: `web/story/act2.js` (S23 beat), `web/story/act3.js` (S34 beat, S38 beat, S43 fill light). Every change is marked
  `style QA (docs/QA_STYLE_R8.md)` in a comment. The pre-edit copies are in the scratch dir (`act3.before.js`, `act2.after_s23.js`).
- Data: `docs/qa_style_r8/` (per-shot table, camera B stats json, the A comparison json, the fast-move event list, the luma list,
  the tools). Raw intermediates (frames, flow json): `/tmp/claude-0/s/949951425115/scratchpad/s8fix/style/`.
- Not touched: voice.wav / timing.json, cues.js, sets.js, scene.js. No final render was started.
