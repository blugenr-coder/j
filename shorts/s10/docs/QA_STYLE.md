# QA_STYLE: style measure of #10 "The Last Street" (360x640 / 24 fps draft of the whole film)

**What was measured**
- Draft 1 ("before"): the state of 2026-12-21 23:59, 53 shots, `T0=0 T1=137.2 node src/render_range.js video 360 640 24`.
  Page errors 0, warnings 5 (SwiftShader ReadPixels notes and one cues.js note: 4 DONG cues off-screen).
- While it rendered, another pass (QA_STORY) changed act1-3.js (3 new cuts and re-aimed beats). So the final measure is
  **draft 2**: the state of 00:24 (56 shots) plus my one change, rendered whole again. Page errors 0. No story file changed
  while draft 2 rendered (checked against a snapshot).
- Voice: `build/voice.wav` / `timing.json` is the user's recording (see VOICE_10.md), total 137.25 s.
- Files: `/tmp/claude-0/s/949951425115/scratchpad/s10/style/full2.mp4` (with the voice) and `full2_frames.mp4`. Draft 1 is
  `full.mp4`.

**Tools.** These are the reference's own tools, the same way `docs/QA_STYLE_R8.md` ran them. My copies are in `docs/qa_style/tools/`, retargeted to s10.
- **Camera A:** `refs/r8/work_camera/flow.py` (mask `0,0,360,640|385,435`), then `pershot.py` (MF=5), then `events24.py`, then `cmp_cam.py`.
- **Camera B:** `refs/r8/work_vcamera/flow_v.py` (240x426 grey, mask `ours`), then `stats_v24.py` (FPS=24).
- **Cut list, dissolves and head sizes:** `dump.js` reads `window.CUTS` and does a dense head pass every 0.5 s. `edit_stats.py` measures these against `build/timing.json`.
- **Luma:** `luma.py`, measured on every frame with the caption band excluded.

## 1. Metric table

| metric | reference | #8 (final) | #10 before | #10 after (draft 2) | pass |
|---|---|---|---|---|---|
| **Camera** | | | | | |
| median image speed A / B (fw/s) | 0.28 / 0.34 | 0.19 / 0.21 | 0.09 / 0.085 | **0.14 / 0.128** | no (better, still under #8) |
| time below 0.1 fw/s A / B | 17.4 / 7.9 % | 28.9 / 26.7 % | 52.1 / 53.5 % | **34.8 / 37.3 %** | no (better; see §3) |
| truly still, below 0.03 fw/s (B) | 0.1 % | 4.1 % | 28.6 % | **7.9 %** (5.0 % of it is the two fog shots that the tool cannot read, §3) | close |
| time at 1 fw/s or more A / B | 21.3 / 21.2 % | 11.0 / 13.1 % | 7.0 / 8.1 % | 7.2 / 8.2 % | no |
| fast moves per minute A / B | 27.8 / 26.2 | 21.8 / 24.9 | 12.7 / 15.9 | 13.1 / 15.9 | **no** (§3) |
| shots with a fast move A / B | 76 / 73 % | 60 / 64 % | 43 / 47 % | 41 / 43 % | no |
| fast-move peak, median / max (A) | 2.44 / 6.43 | 2.16 / 5.57 | 2.24 / 7.47 | 2.17 / 7.18 | yes |
| speed CV per shot, median (A) | 0.93 | 0.95 | 0.98 | 0.78 | yes |
| zoom-out frames (A) | 24 % | 26 % | 18 % | 17 % | close |
| **Editing** (engine cut list) | | | | | |
| shots | 51 in 135.8 s | 47 in 126.5 s | 53 | 56 in 137.25 s | yes |
| shot length median / mean | 2.30 / 2.66 s | 2.35 / 2.69 | 2.59 / 2.59 | 2.31 / 2.45 s | yes |
| p10 / p90 / max | 1.03 / 5.10 / 7.67 | 1.43 / 4.24 / 7.77 | 1.25 / 4.09 / 5.77 | 1.17 / 4.03 / 5.77 | yes |
| cuts per second | 0.37 | 0.36 | 0.38 | 0.40 | yes |
| hook: first shot unbroken, Daniel in frame 1 | 5-6 s | 5.8 s | 5.77 s, Daniel head 9.5 % at t=0.25 | same | yes |
| dissolves | 10 (0.10-0.20 s, during moves) | 7 | 7 x 0.15 s | 7 x 0.15 s (18.78, 24.98, 36.85, 46.83, 58.49, 109.52, 124.53) | yes in count; 46.83 is between two near-still fog frames |
| cuts on a sentence start | 80 % | 98 % | 98 % (51/52) | **98 % (54/55)**. The one exception is 95.37 on `"Danny?"`, after "Then, tiny:" (a new voice, authored) | yes |
| cuts within 0.1 s of a word onset | 86 % | 83 % | 73 % | 75 % (median cut-onset -0.04 s) | borderline (§3) |
| sentences with no cut inside | 86-88 % | 98 % | 99 % | 99 % | yes |
| line starts with a cut | ~53 % of sentence gaps | 34/41 | 37/38 | 37/38 | yes |
| **Framing** (head mesh / frame height) | | | | | |
| median live head, all character time | 6.0 % | 8.9 % | 4.7 % | **4.7 %** | **no** against the 8-10 % brief (§3) |
| like-for-like median (heads >= 4 %) | 8.1 % | 9.6 % | 8.0 % | 7.9 % | yes |
| p25-p75 / p90 | 3.8-12.3 / 22.8 % | 6.4-11.4 / 14.4 | 2.4-8.8 / 11.9 | 2.3-8.6 / 11.3 % | wider wides, fewer closes |
| runtime with no live head | 40 % | 6 % | 18 % | 21 % | yes (between #8 and the reference) |
| mix WS / FS / MS / MCU / CU / ECU | 14 / 22 / 12.5 / 4 / 3.7 / 3.7 % | 4.7 / 25.3 / 49.4 / 10.7 / 3.2 / 0.4 | | 30.9 / 22.2 / 18.9 / 5.5 / 1.1 / 0 % | wide-heavy |
| **Grade** | | | | | |
| mean luma, median over frames | 136 | 98 | n/m | 130.6 | yes |
| frames with mean luma < 65 | 0 | 1 of 3037 | n/m | **0 of 3295** (min 82.4 at S50, the tower at night) | **yes** |
| shots with mean luma < 65 | 0 | 0 | n/m | **0** (lowest S50 86, S35 88, S41 92, S54 92) | **yes** |
| p2 / pixels below 3 % | 37.6 / 0.006 % | 14.9 / 0.41 % | | 42.6 / 0.01 % | yes |
| HSV S on lit pixels | 0.25 | 0.19 | | 0.19 | slightly grey (the brief asks for desaturated) |
| Lab a* | +3 | +2.5 | | +1.6 | yes |

The per-shot values are in `docs/qa_style/luma2.txt` and `statsB2.json`. Camera A against the reference is in `cmpA2.json`, and the fast-move list is in `eventsA2.txt`. For draft 1, see `statsB_before.json` and `cmpA_before.json`.

The contact sheet `docs/qa_style/sheet2.jpg` shows the middle frame of each of the 56 shots with its mean luma. I looked at all of them. None is dark or unreadable, and the camera is on the action in each.

## 2. What I changed: one clear failure, the locked camera

Draft 1 had **28.6 % of its in-shot time truly still**, against 0.1 % for the reference and 4.1 % for #8. The cause was the
`DL` / `DR` drift presets (v 0.05 / 0.07), which most of the film uses. Their drift orbits the lens around L. With a far L, the
frame barely moves, and it is dead still where the wander speed passes zero. S03, S05, S13-S19, S25, S26, S30-S32, S34, S38, S41
and S44 were measured as 30-75 % locked.

**The change:** an aim wander for the slow presets only. The look direction turns about the lens, and the lens does not
move. Because of that, it cannot take the camera into geometry or change any verified lens position.
- `web/scene.js`, `applyDrift`, at the end: when `CAM.aimDrift` is set and the sub-shot's drift is `wander` with
  v <= `CAM.aimMaxV` (default 0.07: DL / DR only), the vector L-C is rotated by
  `cap*tanh(aimDrift*hfov*D(6)/cap)` in yaw and 0.6x that in pitch. D is the engine's own unit-RMS wander, which starts at 0 on
  the cut and so does not jump. The offset is soft-capped at `aimCap` = 0.12 frame widths (about 6.5°).
- `web/story/sets.js`: `CAM = { fov: 85, aimDrift: 0.12, aimCap: 0.12 }`. Set `aimDrift: 0` to switch it off.
- Both edits carry a `style QA (docs/QA_STYLE.md)` comment. The pre-edit scene.js is
  `/tmp/claude-0/s/949951425115/scratchpad/s10/style/scene.before.js`.

**Effect, whole film, camera B:**

| metric | before | after |
|---|---|---|
| truly still | 28.6 % | 7.9 % |
| below 0.1 fw/s | 53.5 % | 37.3 % |
| median speed | 0.085 fw/s | 0.128 fw/s |

On camera A, below 0.1 fw/s went from 52 % to 35 %.

**First test, at 0.09 on three ranges** (S03, S44, S38):

| range | median speed, before | median speed, after | still, before | still, after |
|---|---|---|---|---|
| S03 | 0.026 | 0.10 | 53 % | 22 % |
| S44 | 0.022 | 0.10 | 73 % | 14 % |
| S38 | 0.024 | 0.08 | 65 % | 0 % |

The full draft then used 0.12.

**Images:**
- `docs/qa_style/sabc.jpg`: S03, S44 and the S38 / babyN ranges with the wander. The framing is intact, faces stay inside the middle 60 %, and no edge is crowded.
- `docs/qa_style/sheet2.jpg`: every shot.

## 3. Not fixed (honest list)

- **The camera is still too slow and has too few fast moves.** After the fix, the median speed is 0.13-0.14 fw/s (the reference is 0.28 and #8 was 0.19). The film has 13-16 fast moves a
  minute (the reference has 26-28 and #8 had 22-25), and 41-43 % of shots have a fast move (76 % in the reference). The brief's "eased snap about every 2 s" is not met in
  many shots: S02, S05, S06, S07, S09-S12, S20, S22, S24, S25, S27, S29, S30, S31 and S35-S38 have no move of 1 fw/s or more. The
  shotlist's beats are mostly slow pushes (`B.push(..., 0.85-0.93, 0.6-1.0 s)`). Fixing this means adding snaps shot by shot in
  act1-3.js, and those files were being edited by the QA_STORY pass while I measured. It is not a smallest change, so I left it to the act
  owners. Raising `aimDrift` further would only add more float, not snaps.
- **Two shots read as still but are not.** S15 (39.97, a track along the fog pawn row) and S19 (50.43, a push on the pawn) are in thick
  fog. Both flow tools find almost no texture there and read them as 100 % still. The frames show the track and the push
  (`docs/qa_style/fogchk.jpg`). They account for about 4 s of the 7.9 % "truly still".
- **S30** (79.14, Kyle groaning, DF drift v 0.2) is still 39 % locked. This shot is not covered by my change (v > 0.07). In the same
  strip, Kyle's raised hand sits inside the crown at 80.5-81.9. That is a staging contact for the act owner, and I did not touch it.
- **The head size median is 4.7 %**, against the brief's ~8-10 % and 8.9 % for #8. The shotlist itself (§1 head classes) records this: the story
  has many lore, board and map wides. In character shots the like-for-like median is 7.9 %. Fixing it means re-framing many
  shots, which is a story and shotlist decision.
- **Cut offset:** `CAM.cutOffset` is still the engine default, -0.05 (one frame before the word). The shotlist asks for 0.03, the
  reference's 0-2 frames after. As a result, 14 line cuts sit 0.10-0.22 s before their first word (75 % within 0.1 s of an onset; reference 86 %).
  I did not change it, because every line cut and every act beat keyed to a cut would move while the act authors were working.
  It is a one-line change in `sets.js` CAM for whoever owns the acts.
- **Dissolve 46.83** (S17 to S18) blends two near-still fog frames. The other six are during moves (0.1-0.6 fw/s on one side).
- **Shake and crash-ins** were not re-audited one by one. The acts have one `shakeAt` (act3.js, the `closed` sub-shot). The crash-ins measured as
  fast-move peaks (max 7.2 fw/s in S28).

## 4. Files

- **Changed:**
  - `web/scene.js` (applyDrift: the aim wander, off unless `CAM.aimDrift` is set)
  - `web/story/sets.js` (CAM: `aimDrift: 0.12, aimCap: 0.12`)
  - this file
  - `docs/qa_style/` (data, sheets, tools)
- **Not touched:** act1-3.js, cues.js, voice.wav and timing.json, audio. No 1080 render was started.
