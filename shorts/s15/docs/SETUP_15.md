# s15 setup ("Every Raindrop = 1 Year", video #15)

Project: `/home/user/j/shorts/s15`, a fork of `/home/user/j/shorts/s14` (the latest engine: render_par PAR_PLAN, page fixes),
with the #13 library copied in. Story: `/home/user/j/shorts/stories/r11/s15` (lines.json 42 lines / 476 words, pauses.json,
tags.json; SCRIPT.md, ELEVENLABS.txt, TITLE.md copied to `docs/story15/`, SCRIPT.md also as `docs/SCRIPT.md`): THE WORDS DO NOT
CHANGE. The user loves #12 and #13: match them (`/home/user/j/shorts/s12/out/s12_final.mp4`, `/home/user/j/shorts/s13/out/s13_final.mp4`).

## 1. What was copied
- From s14 (`cp -a`, everything except `build/`, `out/`, `docs/`): anims, assets (335 symlinks into lake / boat2 / s7 assets
  kept as symlinks, none points into s14; `assets/rbx` -> lake; **before changing an asset that is a symlink, copy it into
  s15/assets and replace the link**), faces, fonts, music (`user_bg.wav`), sfx, textures, src (incl. `render_par.js`,
  `models/` = #12's t12_*.py + #14's), web (incl. `web/story/m12/*`, `kit12.js`, `cast12.js` = the #12 library;
  `web/story/m14/*`, `cast14.js` = the #14 library), node_modules / voices symlinks, package.json, .gitignore, build.sh.
  Empty `build/`, `out/` created.
- From s13: `web/story/m13/*` (util13, props13, ground13, tower13, tunnel13, woods13, town13 = the night town, home13 = the
  bedroom / kitchen), `web/story/cast13.js` (the #13 cast: Mia the BIG sister), `web/story/sets13.js` (the m13 aggregator),
  and the r13 face PNGs s14 lacked (`faces/r_*` / `dg_r_*`: wide, blink, blink_smile, stare*, awake, cry_closed, half*, sus,
  greedy, yell, wide_tear, wide_water; copied with no-overwrite).
- `web/scene.js`: s14's lacked the s13 **texture-wait-before-READY fix** (`TEX_PENDING`: tex() registers a promise, boot()
  awaits them before `window.READY`). s13's scene.js differed from s14's ONLY in those hunks, so s15 has s13's scene.js
  (= s14's + the fix). src/render.js, render_range.js, page.js: identical in s13 / s14. render_par.js, audio.py: s14's.
- docs kept: ENGINE.md, ENGINE_R8.md, FORMAT.md, LAKE_STYLE.md, LENS_R8.md, LOOK_R8.md, MODELS_12.md, PARALLEL_RENDER.md,
  ASSETS_12_ref.md, shotlist_12_ref.md (the #12 camera grammar), and s14's ASSETS.md as `ASSETS_14_ref.md` (what m14 /
  cast14 provide). No image folders, no s14 story docs (SCRIPT, SETUP_14, VOICE_14, STAGING, HUNT_NOTES, shotlist.md,
  shotlist14/, story14/, review jpgs): read them in s14/docs. #13's docs (SETS_13.md = the m13 contract, STAGING, shotlist):
  read them in `/home/user/j/shorts/s13/docs`.
- Removed from the fork: `web/story/dragons14.js` (s14-only) and the s14-only lens tests `web/test/{a2_14, act1chk, cast14,
  design14, dragons14t, erupt14t, review14d, sets14, sl14}.js`. s14 originals of every replaced story file:
  `/tmp/claude-0/s/949951425115/scratchpad/s15/setup/s14_story_orig/` (and s14 itself).
- `lines.json`, `pauses.json`, `tags.json` = the story's.

## 2. Voice: docs/VOICE_15.md
PLACEHOLDER Piper draft (the user has not recorded): `build/voice.wav` 138.21 s, `build/timing.json` total **138.807 s**
(engine timeline 139.26 s), 476 words, 207 wpm, align_words run (0 mismatched lines). VOICE_15.md has the exact swap-in steps
for the user's recording (ffmpeg -> transcribe.py -> cut_user_voice.py in a scratch dir -> voice_user.py TEMPO=1.05 ->
align_words). src/voice_draft.py + src/transcribe.py: #15 header / name prompt; voice_draft: "Mr." is no sentence end.
`build.sh`: s15 names (`out/s15_draft.mp4`, `out/s15_final.mp4`), VOICE=user re-cut with TEMPO=1.05 unchanged.

## 3. Story files
- `web/story/words.js` (NEW): `words(E, who)` -> `{ W, WE, LS, LE }`: `W(line, 'word', n, off)` = the start of the n-th `word`
  in that line (lower-case, punctuation stripped), throws if missing (a page error). **Every act keys every camera move, cut,
  action and beat on words** (W(), sub-shot `at: 'word'`, B.crashIn('word') ...), never absolute seconds.
- `web/story/sets.js` (rewritten from s14's): s14's story sets are **gone** (world14, the dragons, the lava reset, Dad, the
  townspeople, the red sky). Kept: CAM fov 85; `kit12.js buildKit(E, ST)` (SET.kit.*, SET.aim / hand / reach / prone / piggy /
  silhouette / bracelet / wind, fog layer OFF); `SET.lantern`; the engine glue (home(), PMREM image fill per look,
  SET.desatWorld(), the night softening of bluish lights, SET.flash(k) = a one-frame lightning flash, reset / after /
  surface: placeholder 'grass'). LIBRARIES, imported (so they load with 0 errors) and NOT called: `LIB` (#12 set builders,
  incl. buildDestruct = the approach for the ROOF rig: a pure function of rig time), `LIB13` (buildSets13 + every m13 module;
  call as `m(E, ST, util13(E))`; reset() already runs `ST.reset13`), `LIB14` (buildWorld14, home14, town14, props14, lavaMat,
  erupt14, makeDragon). ASSETS = the lake kit + t12_* + ASSETS13 + ASSETS14 (deduped), all loaded. `miaHair` (the av2_sophie
  hair fix) is exported, not called.
- Cast (in sets.js cast(); the cast part may move it to a cast15.js): `dan` = av2_daniel, glasses on every face, blue hoodie;
  `mia` = **#13's big sister: av_crowd_22 with Daniel's skin tone, body height 1.14 x Daniel's** (`MIA_X`; = her 17 stage;
  the 18 / 22 stages are the cast part's); `mom` = av2_mom. No Dad. cast12.js castSetup (round faces, f_c_* redirects, stances,
  SET.hug / clash / reach2 ...) + the r13 faces (short names wide / blink / stare / awake / cry_closed ...). `SET.bodyH(id)`,
  `SET.partMesh(id, k)`. Body heights (feet to head top, no hair): dan 1.95, mia 2.22, mom 2.33. cast13.js / cast14.js are
  NOT called (cast13 builds ~100 extras + wax; crib its helpers: SET.tuckIn, SET.run13, SET.hug13, SET.sitOn ...).
  `RBX_ASSETS` = av2_daniel, av_crowd_22, av2_mom (+ EXTRAS).
- Looks (PLACEHOLDERS, only luma-checked on the stub): `rnight` (the town in the rain at night, exp 1.66), `rhome` (bedroom /
  kitchen at night), `rshelter` (inside the storm shelter, warm), `rflash` (the flashback, sat 0.55), `rgrey` (a rainy grey day,
  the ending).
- STUB SET (setup only, in build()): SET.MAP.Stub (0,0,0) on a ground disc r 60 with house_a, a lake tree and a glowing lantern
  post. Remove it when the real sets come in.
- `web/story/stub.js` + `act1.js` (lines 0-12), `act2.js` (13-25), `act3.js` (26-41): SETUP STUBS, one shot per line: Daniel
  (+ Mia / Mom on some lines) at SET.MAP.Stub, look per place (STUB_TABLE), r8 sub-shot (fov 85, head 9 %, eased orbit); on
  some lines Daniel's face changes ON A WORD via words.js W() (the pattern to keep). Replace wholesale.
- `web/story/cues.js`: stub, only ambience() (rnight / rflash -> 'night', rhome -> 'room_night', rshelter -> 'room_day',
  rgrey -> 'day'). src/audio.py already knows 'rain' (bed), 'thunder', 'radio' (s11 / s12 blocks) for the sound part.
- Not changed: src/render*.js, src/page.js, src/audio.py, kit12.js, cast12.js, cast13.js, cast14.js, m12 / m13 / m14.

## 4. Verified
- `STILLS=... SHOTS=0,4,13,17,20,26,33,36,40 FRAC=0.5 node src/render.js stills 540 960`: **page errors 0** (warnings:
  SwiftShader "GPU stall due to ReadPixels", the cast heights log, one unknown stub face 'laugh' -> fixed to 'smile').
  Contact: `/tmp/claude-0/s/949951425115/scratchpad/s15/setup/stills_contact.jpg`. After rnight exp 1.5 -> 1.66, re-check
  SHOTS=0,4,26,33,38: page errors 0, luma 69.1 / 58.6 / 73.4 / 74.9 / 101.0
  (`/tmp/claude-0/s/949951425115/scratchpad/s15/setup/stills2_contact.jpg`). Line 4's stub framing (Daniel's dark trousers
  big in frame) is 58.6: a stub lens, not tuned (the real acts / looks must hold >= 65).
- `T0=0 T1=3 node src/render_range.js video 360 640 24` -> build/preview.mp4 (video + audio 3.0 s), page errors 0, timeline
  139.26 s; frame luma 61.8-80.0 (stub). Frames: `/tmp/claude-0/s/949951425115/scratchpad/s15/setup/check_clip.jpg`.
  (preview files removed from build/ afterwards.)

## 5. Not done here (next parts)
Everything of #15 itself: the rainy town with awnings on every street, the wet look (dark ground, reflections), the
DETERMINISTIC RAIN (streaks, splashes, puddle ripples, drops on window glass; drizzle / storm), lightning, umbrellas (held /
opened / flying), Mr. Hobbs' hat filling with rain, the home + Daniel's bedroom (window, the ceiling crack + the fat drop), the
radio, the baby photos (renders of the 3D babies), the flashback, the roof rig + the one shake, the storm shelter, Mom's
raincoat, the aging shimmer + the age stages (Mia 17 / 18 / 22, Daniel 12 -> 22 through the count), the looks, all staging,
shots, captions and sound.
