# s12 setup ("You Go, I Go", video #12, Lake Night)

Project: `/home/user/j/shorts/s12`, a fork of `/home/user/j/shorts/s11` (video #11, the latest r8 engine). Story:
`/home/user/j/shorts/stories/r7/y_1` (SCRIPT.md with the per-line on-screen table, lines.json, pauses.json, NOTES.md risks):
the story and the words do not change.

The brief for this video: MODELS, SETS, CHARACTERS, LIGHTING LOOK and CHARACTER ANIMATION come from video #1, the lake
(`/home/user/j/shorts/lake`, final `lake/out/lake_final.mp4`); the CAMERA grammar is #10/#11's (docs/QA_STYLE_11.md,
docs/ENGINE_R8.md, docs/LENS_R8.md, /home/user/j/shorts/refs/r8/STYLE_REF8.md). New models: at most the 2-3 tiny props the
story needs (purple crayon, paper slips, maybe a slip pile), nothing else.

## 1. What was copied
- Everything in s11 except `build/`, `out/`, the `docs/qa_*` image folders and the s11-only docs (ASSETS, STAGING, SCRIPT,
  QA_STORY, QA_LOOK, QA_STYLE_R8, SETUP_11, SOUND_11, VOICE_11, FIX_NOTES_R8, USER_VOICE_R8, shotlist, shotlist_r8).
  Kept as the engine reference: ENGINE.md, ENGINE_R8.md, LENS_R8.md, LOOK_R8.md, FORMAT.md, LAKE_STYLE.md (+ lake_style/,
  lens_r8/, look_r8/ image folders) and s11's camera measure as **docs/QA_STYLE_11.md** (renamed: it measures #11, it is the
  camera grammar to match). They still describe #8 / #11's stories.
- Symlinks kept as symlinks, exactly as in s11 (337): `node_modules -> lake/node_modules`, `voices -> lake/voices`,
  `assets/rbx -> lake/assets/rbx` (the cast), `assets/rbx7 -> s7/assets/rbx7`, and most `assets/*.glb` -> lake / boat2 / s7.
  **Before changing an asset that is a symlink, copy it into s12/assets and replace the link** (`ls -la assets/<name>.glb`),
  so lake / boat2 / s7 / s11 are never edited. Every lake asset the story names exists in s12/assets (checked: townhall,
  cl_square_clock, dock, bt_dock, fs_rowboat, bt_boat_skiff, bt_lantern, bt_lantern_post, fs_lantern_string, fs_torch,
  bt_name_bowl, bt_oar, bt_kitchen, bt_bedroom, bt_monster_eye, bt_monster_jaws, bt_glasses, fs_bell_post, fs_stall,
  fs_banner_pole, house_a-d, nature / street kit; cast av2_daniel, av2_sophie, av2_mom, av2_dad, av2_mayor, av_crowd_00-45).
- `music/user_bg.wav`, `fonts/`, `faces/`, `anims/r6.json` (the real R6 clips), `sfx/`, `textures/` came with the copy.
  Empty `build/` and `out/` created. src/models/ still holds s8 / s11's Blender model scripts (unused; do not build new
  models from them, see the brief).
- `lines.json` and `pauses.json` are the story's (`stories/r7/y_1`): 42 lines, 398 words.
- `build.sh`: header and output names -> s12 (`out/s12_draft.mp4` / `out/s12_final.mp4`).
- s11's story files are kept for reference in `/tmp/claude-0/s/949951425115/scratchpad/s12/setup/s11_story_orig/` (and in s11).

## 2. Voice (placeholder): see docs/VOICE_12.md
`build/voice.wav`, `build/timing.json` (aligned words): Piper (`src/voice_draft.py`, LS 0.63), **117.4 s of voice, timing total
118.0 s, 398 words, 202 wpm**. Copies: `build/voice_piper.wav`, `build/timing_piper.json`. `src/voice_user.py`,
`src/cut_user_voice.py`, `src/transcribe.py` and `src/retime_user_voice.md` (rewritten for s12) are ready for the user's recording.
Changed in `src/voice_draft.py`: header, NAMES (Mia, Daniel, Mom, Dad), the Whisper name prompt, and a 25 ms fade + 0.6 s
silence at the end of voice.wav (the last word "Nobody." was cut mid-decay). `src/transcribe.py`: the Whisper prompt.

## 3. Story files (stubs)
- `web/story/act1.js` (lines 0-13), `act2.js` (14-28), `act3.js` (29-41): SETUP STUBS through `web/story/stub.js` (rewritten):
  one shot per line, Daniel standing on the placeholder square (`sq`) or the dock (`dock`) under a lake look, an r8 sub-shot
  (fov 85, head ~9 %, eased orbit + the default drift), and at night a warm lantern point light (`SET.lantern`) on his face
  from the camera side. Nothing in them is meant to survive. The act split is a suggestion (0-13 rule -> the pick,
  14-28 the dock -> eyes shut, 29-41 he looks -> "Nobody.").
- `web/story/cues.js`: stub. Only maps the ambience to beds src/audio.py knows (the look's `amb`, else night / day /
  room_night / room_day). The engine still writes footsteps, the lake lap bed near water, the crowd murmur and the r8 cut
  sounds (cut_hit thump + cut_air on hard cuts). s11's rain / cloud / umbrella cues are gone.
- `web/story/sets.js`: rewritten. All of s8 / s11 is gone (upstairs, living room, kitchen, black floors + their shader, guards,
  plush, duvets, nightlight, the neighbour's robe). Kept: `CAM = { fov: 85 }`, the r8 look factories (NIGHT / WARM / DAY) and
  the image-based env fill, HOME (props put back every frame), Mia's hair fix (miaHair) and the pajamas (now opt-in per frame:
  `SET.miaPJ(true)`), the bubbles, reset / after / surface. The r8 world desaturation is kept as an uncalled helper
  (`SET.desatWorld(k)`).
  New, small: a PLACEHOLDER world of lake assets only, so the stubs show the lake look: the round lake (engine `makeWater` +
  `makeShore`, centre (0, 0, -45), r 32), grass with a hole for it, `dock.glb` + `fs_rowboat` placed as lake #1 placed them
  against the waterline, tiki torches, reeds, rocks, a cobbled square at (0, 0, 9) with the town hall, the square clock,
  street lamps, banner poles + a lantern string, a picnic table with `bt_name_bowl` on it, six lake houses and tree rings.
  ASSETS loads every lake asset the story may use (also bt_kitchen, bt_bedroom, bt_monster_eye / jaws, bt_oar, bt_lantern,
  bt_glasses, bt_dock, bt_boat_skiff) so a broken GLB shows at boot; the stub places only some. Cast: dan (av2_daniel,
  glasses on every face), mia (av2_sophie), mom, dad, mayor (av2_mayor), c0-c7 (av_crowd_*). Looks: `lakeNight` / `lakeDay` /
  `lakeDusk` (the engine's lake looks + env fill, lakeNight exposure lifted to 1.4), `kitNight`, `bedNight`, `kitEvening`,
  `roomDay` (r8 factories). New handles: `SET.lantern(i, pos, k)` (6 warm point lights, off every frame), `SET.ring(x, z, t0, k)`
  (additive ring ripples on the lake), `SET.bubbles(...)`. **The design / sets owner replaces build() with the real sets.**
- **Engine fix (web/scene.js)**: `tex()` now records a promise per texture and `boot()` waits for all of them before READY.
  Before, the first frame(s) of a render drew textured ground black (the cobbles of line 0 were not loaded yet; line 0 still
  measured mean Y 54 -> 68 after the fix). Nothing else changed in scene.js, src/render*.js, src/page.js (it still serves the
  project as http://s8.local/: only a route label) or src/audio.py (s11's fixed cue / cut counting is kept).
- Story looks now carry the engine water palette (`wl:` -> `waterLook`): without it a story look name fell back to the DAY
  water (cyan, bright) at night.

## 4. Verified
- `STILLS=<dir> FRAC=0.5 node src/render.js stills 540 960`: all 42 lines render, **page errors 0** (4 warnings, all SwiftShader
  "GPU stall due to ReadPixels"), mean luma 64-110 per still (line 27 = 64.4, the only one under 65: a stub camera drifting
  onto Daniel's back). Contact sheet (labelled, luma in red under 65):
  `/tmp/claude-0/s/949951425115/scratchpad/s12/setup/stills_all/contact_labelled.jpg` (+ the plain `contact.jpg`, shotNN.jpg).
- `T0=0 T1=3 node src/render_range.js video 360 640 24` -> build/preview.mp4 (3.0 s, 360x640, voice + mix), page errors 0,
  timeline 118.49 s, events: amb night / lap / cut_hit / cut_air. Copy + strip:
  `/tmp/claude-0/s/949951425115/scratchpad/s12/setup/clip/`.
- Look reference for everyone: 12 frames of lake_final.mp4 (day, sunset, night, interiors, faces) in
  `/tmp/claude-0/s/949951425115/scratchpad/s12/lakeref/` (lake_NN_tSSS.jpg at 1080x1920, `lake_contact.jpg`, `index.txt` with
  mean luma). Note: the lake's own night frames measure mean Y 25-66 (the clock tower 52-62, the dock 40, the lanterns 28);
  this video's bar is >= 65 on every frame, so match the lake's colours, sky, moon, warm lanterns and lit faces, but lifted.

## 5. Not done here (for the next parts)
- No real sets, staging, poses, props, crayon / slip props, monster scaling, shots, camera grammar or sound design: the acts
  are stubs and the world is a placeholder. In the stubs the drift sometimes turns the camera to Daniel's back (lines 2, 27, 28).
- The interiors (bt_kitchen, bt_bedroom) are loaded but not placed: their QA sizes (240 x 73 x 91 and 340 x 113 x 131 units)
  look like boat-story whole-set scale; the sets owner must measure and place them (FRAMES.KIT (400, 0, 0) / BED (460, 0, 0)
  are reserved).
- The night looks are not tuned against the lake reference (only a first pass: lakeNight stills measure Y 64-81).
- Daniel's glasses falling off at line 37 needs a no-glasses face set for that shot (cast() notes how).
- The kept docs (ENGINE*, LENS_R8, LOOK_R8, QA_STYLE_11) are not rewritten for #12.
