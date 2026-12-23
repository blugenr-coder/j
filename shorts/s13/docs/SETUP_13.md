# s13 setup ("Don't Blink", video #13)

Project: `/home/user/j/shorts/s13`, a fork of `/home/user/j/shorts/s12` (video #12, the one the user loved). Story:
`/home/user/j/shorts/stories/r9/blink` (lines.json 43 lines / 482 words, pauses.json, tags.json; TITLE.md, ELEVENLABS.txt,
DRAFT1.txt copied to `docs/story13/`): the words do not change.

## 1. What was copied (from s12, `cp -a`)
- Everything except `build/`, `out/`, `docs/`: anims, assets (337 symlinks into lake / boat2 / s7 assets kept as symlinks, none
  points into s12; **before changing an asset that is a symlink, copy it into s13/assets and replace the link**), faces, fonts,
  music (`user_bg.wav`), sfx, textures (incl. #12's bark), src (incl. `render_par.js`, `models/` = #12's Blender model scripts),
  web (incl. `web/story/m12/*`, `kit12.js`, `cast12.js`), node_modules / voices symlinks, package.json, .gitignore, build.sh.
  Empty `build/`, `out/` created.
- docs kept: ENGINE.md, ENGINE_R8.md, FORMAT.md, LAKE_STYLE.md, LENS_R8.md, LOOK_R8.md, MODELS_12.md, PARALLEL_RENDER.md,
  ASSETS.md (#12's asset notes), and #12's shot list as `docs/shotlist_12_ref.md` (the camera grammar reference). No image
  folders (read them in s12/docs). Not copied: SCRIPT, SETUP_12, VOICE_12, SOUND_12, CAST_NOTES, HUNT_NOTES, STAGING, shotlist12/.
- `lines.json`, `pauses.json`, `tags.json` = the story's.

## 2. Voice: docs/VOICE_13.md
The user's recording, 43/43 lines `src == 'user'`, timing total **139.562 s** (voice 138.74 s).

## 3. Story files
- `web/story/sets.js` (rewritten from s12's): s12's story sets are **gone** (tree town, giant trees, home branches, storm
  branch / ladder, lower village, hands field, destruction rigs, rain, Mom / Dad / villagers / townsfolk). Kept: CAM fov 85;
  `kit12.js buildKit(E, ST)` = all the #12 kit modules and helpers with no set (SET.kit.* trunks / roots / branches / crowns /
  decks / planks / ropes / ladders / rope bridges / lantern strings, SET.aim / hand / reach / prone / piggy / silhouette /
  bracelet / wind) + the fog layer (built but OFF: no s13 look is in ST.fogLook); `SET.lantern` (= ST.lantern, the glowing
  bt_lantern_post with halo / pool fx); `export LIB` = the s12 set builders, importable, NOT called (buildVillage, buildHome,
  buildTownHouses, buildGiants, buildDestruct, buildHands, townSchool / Shop / Party). Do not call buildHands in s13 (it makes
  the fog pass hide lamp fx above y 16). buildDestruct needs s12's sets: crib its baked-solver approach for the tower collapse.
  Kept engine glue: home(), the PMREM image fill per look, SET.desatWorld(), the night softening of bluish lights, reset /
  after / surface (surface: placeholder 'grass').
- Looks (PLACEHOLDERS, only luma-checked on the stub): `bnight` (town street at night, from #12's tnight, exp 1.34), `bwoods`
  (woods at night, exp 1.36), `bhome` (bedroom at night, warm), `bday` (kitchen / town by day), `bdawn` (the last morning).
- ASSETS: the lake kit (houses a-d, lanterns, bridge, ladder, rope coil, trees, nature, street props, barrels, crates,
  fs_bell_post) + #12's t12_* models (village props, cabins, school / shop / party). RBX_ASSETS: av2_daniel, av2_sophie;
  `EXTRAS` ([[id, av]]) for guards / townspeople / kids (empty).
- Cast: `dan` = av2_daniel, glasses on every face (blue hoodie). `mia` = **PLACEHOLDER av2_sophie at MIA_H 1.0**
  (cast12.js, was 0.76 for #12's 7-year-old): ~2.3 tall vs Daniel 2.15. The cast part must pick a teen avatar from
  assets/rbx that reads older than Daniel (and drop miaHair() if it is not av2_sophie). cast12.js castSetup otherwise unchanged
  (round faces, f_c_* redirects, crowd stances for ids `v*`/`x*`, the pose / contact helpers).
- `web/story/stub.js` + `act1.js` (lines 0-10), `act2.js` (11-23), `act3.js` (24-42): SETUP STUBS, one shot per line: Daniel
  (+ Mia on her lines) at SET.MAP.Stub (0,0,0) on a stub ground disc with house_a, a lake tree and a lantern post, look per
  place (STUB_TABLE), r8 sub-shot (fov 85, head 9 %, eased orbit). Replace wholesale.
- `web/story/cues.js`: stub, only ambience() (bday/bdawn -> tree_day, bhome -> tree_dusk, bnight/bwoods -> tree_night: s12's
  beds in src/audio.py). No dry() / beats() (the bell, digging, tower drop, crack: the sound part).
- s12 originals of the replaced files: `/tmp/claude-0/s/949951425115/scratchpad/s13/setup/s12_story_orig/` (and s12 itself).
- `build.sh`: s13 names (`out/s13_draft.mp4` / `out/s13_final.mp4`), VOICE=user re-cut with TEMPO=1.05.
- Not changed: web/scene.js, src/render*.js, src/page.js, src/audio.py, kit12.js, m12/*.

## 4. Verified
- `STILLS=... SHOTS=0,1,2,5,9,15,19,24,31,36,40,42 FRAC=0.5 node src/render.js stills 540 960`: **page errors 0** (4 warnings:
  SwiftShader "GPU stall due to ReadPixels"). Mean luma 66.9-123 (lowest: line 0 bnight 66.9, line 36 bwoods 74.5).
  Contact: `/tmp/claude-0/s/949951425115/scratchpad/s13/setup/stills_contact.jpg` (stills in `.../setup/stills2/`).
- `T0=0 T1=3 node src/render_range.js video 360 640 24` -> build/preview.mp4 (video + audio 3.0 s), page errors 0, timeline
  139.56 s.

## 5. Not done here (next parts)
Every s13 set (night town, home bedroom / kitchen, woods, dig site, bell tower, tunnel, collapse + bell crack rig), the cast
(Mia's teen avatar, guards with helmets / earmuffs / lanterns / sacks, ~50 sleepwalkers, ~50 kids, wide-eyed / blink / tear
faces, wax), the looks, all staging / shots / sound.
