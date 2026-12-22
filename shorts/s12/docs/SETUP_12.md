# s12 setup ("The Fog Below", video #12)

Project: `/home/user/j/shorts/s12`, a fresh fork of `/home/user/j/shorts/s11` (video #11, the latest r8 engine). Story:
`/home/user/j/shorts/stories/r8/trees` (the user's own idea; SCRIPT.md, lines.json, pauses.json, tags.json): the words do not change.

## 0. The old s12
The previous `/home/user/j/shorts/s12` (a fork of s11 made for an abandoned lake story) was moved, untouched, to
`/home/user/j/shorts/s12_lake`.

## 1. What was copied (from s11, with `cp -a`)
- Everything in s11 except `build/`, `out/`, `docs/`. Symlinks are kept as symlinks: `node_modules -> lake/node_modules`,
  `voices -> lake/voices`, `assets/rbx -> lake/assets/rbx`, and many `assets/*.glb` -> lake / boat2 / s7 assets. **Before
  changing an asset that is a symlink, copy it into s12/assets and replace the link** (`ls -la assets/<name>.glb`), so the
  originals are never edited.
- `music/user_bg.wav` (the user's music), `fonts/`, `faces/`, `anims/` (r6.json), `sfx/`, `textures/`, `src/` came with it.
  Empty `build/` and `out/` created.
- docs kept (engine / lens / look / format reference; they still describe #8 / #11's sets in places): `ENGINE.md`,
  `ENGINE_R8.md`, `FORMAT.md`, `LAKE_STYLE.md` (+ `lake_style/`), `LENS_R8.md` (+ `lens_r8/`), `LOOK_R8.md` (+ `look_r8/`).
  Not copied (s11-specific, read them in s11): ASSETS, FIX_NOTES_R8, QA_LOOK, QA_STORY, QA_STYLE (the #11 measure: the camera
  grammar the user liked is in `/home/user/j/shorts/s11/docs/QA_STYLE.md`), QA_STYLE_R8, SCRIPT (#8's), SETUP_11, SOUND_11,
  STAGING, USER_VOICE_R8, VOICE_11, shotlist*, and all `docs/qa_*` image folders.
- `docs/SCRIPT.md` = the story's SCRIPT.md (per-line on-screen beats), copied for reference.
- `lines.json`, `pauses.json`, `tags.json` = the story's (43 lines, 406 words).

## 2. Voice (placeholder): docs/VOICE_12.md
`build/voice.wav`, `build/timing.json` (aligned words): Piper via `src/voice_draft.py` (+ `src/align_words.py`), **124.05 s of
voice, timing total 124.65 s, 406 words, 197 wpm**. The engine timeline is 125.11 s. `src/voice_user.py`,
`src/cut_user_voice.py`, `src/transcribe.py`, `src/retime_user_voice.md` (updated for s12) are ready for the user's recording.
Edits: `src/voice_draft.py` header + Whisper name prompt (Daniel, Mia, Mom, Dad, the fog, tree house, branches, yellow
bracelet); `src/transcribe.py` name prompt; `build.sh` header + output names (`out/s12_draft.mp4`, `out/s12_final.mp4`).

## 3. Story files (stubs)
- `web/story/stub.js`: one placeholder shot per line: Daniel standing on the stub plank platform (`SET.MAP.Stub`, world
  (0, 0, 2.2)), an r8 sub-shot (fov 85, head ~9 %, eased orbit + drift). Storm lines also call `SET.rain()`.
- `web/story/act1.js` (lines 0-10: the town, the rule, Mom's fall, Dad saving Daniel), `act2.js` (11-23: storm, three nights,
  "Jump", the let-go, the fall, the catch), `act3.js` (24-42: the village, Mom, "DAD! JUMP!", forever below): SETUP STUBS through
  stub.js. Looks per line: tnight, tday (4-5), tstorm (11-21), below (22-42). Nothing in them is meant to survive.
- `web/story/cues.js`: stub; only `ambience()` (look -> the night / day / dusk beds src/audio.py knows). The engine still writes
  footsteps, beds and the r8 cut thumps. No dry()/beats() yet (no hook rumble / climax boom / risers: the sound part).
- `web/story/sets.js`: **s11's sets were s8's ("Mia's Guards") and are gone** (town ring, upstairs, living room, kitchen, black
  floors, guards, nightlight, shaft, bubbles, neighbour, Mia's pajamas). Kept: `CAM { fov: 85 }`, the r8 look templates
  (NIGHT / WARM / DAY) -> placeholder looks `tnight`, `tday`, `tdusk`, `tstorm` (exp 1.48 so it stays >= 65 luma), `below`;
  `home()` + reset(); the PMREM image-based fill per look; the r8 world desaturation (now `SET.desatWorld()`, call it again
  after adding sets); the night softening of bluish act lights; the cast: `dan` (av2_daniel, glasses on every face), `mia`
  (av2_sophie + the r8 hair fix), `mom` (av2_mom), `dad` (av2_dad, hat / satchel hidden) and `SET.crowd(id, av)` + 4 extras
  x1-x4 (av_crowd_02 / 10 / 12 / 22). ASSETS lists the lake kit to reuse (house_a..d, bt_lantern, bt_lantern_post,
  fs_lantern_string, bridge, bt_ladder, bt_rope_coil, tree, nt_*).
- **The rain**: s11's rain was not in sets.js (it lived in s11's act1.js / act3.js as the cry-cloud streaks). It is ported into
  sets.js as `SET.rain({ c, r, h, n, k, wind, spd, floor })`: a frame-gated InstancedMesh of up to 3000 slanted streaks,
  deterministic in E.T (verified on the storm stills 11 / 16 / 20 / 21). cues.js' rainSystems() finds it.
- `SET.stubPlatform` (planks on a brick trunk at the origin) is setup-only: replace it with the tree kit.
- The s11 originals of the replaced story files: `/home/user/j/shorts/s11/web/story/` and
  `/tmp/claude-0/s/949951425115/scratchpad/s12t/setup/s11_story_orig/`.
- Not changed: `web/scene.js`, `src/render.js`, `src/render_range.js`, `src/page.js`, `src/audio.py`.

## 4. Verified
- `STILLS=<dir> SHOTS=0,2,4,6,9,11,16,20,21,24,29,34,40,42 FRAC=0.5 node src/render.js stills 540 960`: **page errors 0**
  (warnings only SwiftShader "GPU stall due to ReadPixels"). Mean luma 66-140 (storm 66.5 / 67.3 after the exp bump).
  Contact sheet: `/tmp/claude-0/s/949951425115/scratchpad/s12t/setup/stills_contact.jpg` (storm re-check: `setup/stills2/`).
- `T0=0 T1=3 node src/render_range.js video 360 640 24` -> build/preview.mp4 (video + audio 3.0 s), page errors 0.

## 5. References extracted
- Lake (the favourite, `lake/out/lake_final.mp4`), 12 frames, day / warm interior / night:
  `/tmp/claude-0/s/949951425115/scratchpad/s12t/lakeref/` + `contact.jpg`. (The lake is mostly a night film: 4 day frames,
  2 warm interiors, 6 nights.)
- s10 fog (`s10/out/s10_final.mp4`), 6 frames incl. two high views over the fog bank:
  `/tmp/claude-0/s/949951425115/scratchpad/s12t/fogref/` + `contact.jpg`. The fog itself is code in
  `/home/user/j/shorts/s10/web/story/sets.js` (the Fog block; docs `/home/user/j/shorts/s10/docs/FOG_R10.md`); `ch_fog.glb`
  only holds anchor empties, so it was not copied.

## 6. Not done here (for the next parts)
- No #12 sets: the tree kit (trunks, branches, plank platforms, rope bridges, the breakable branch), the bead bracelet, the fog
  layer (above: a soft sea; below: a glowing ceiling), the lower village, the storm set; no cast staging, shots, sound design.
- The looks are placeholders (only checked for luma on the stub platform).
- The kept docs are not rewritten for #12.
