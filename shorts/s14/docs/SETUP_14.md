# s14 setup ("Never Climb the Mountain", video #14)

Project: `/home/user/j/shorts/s14`, a fork of `/home/user/j/shorts/s12` (video #12, which the user loved, with #13). Story:
`/home/user/j/shorts/stories/r10/s14` (lines.json 43 lines / 464 words, pauses.json, tags.json; SCRIPT.md, TITLE.md,
ELEVENLABS.txt, DRAFT1.txt copied to `docs/story14/`, SCRIPT.md also as `docs/SCRIPT.md`): the words do not change.

## 1. What was copied (from s12, `cp -a`)
- Everything except `build/`, `out/`, `docs/`: anims, assets (337 symlinks into lake / boat2 / s7 assets kept as symlinks, none
  points into s12; **before changing an asset that is a symlink, copy it into s14/assets and replace the link**), faces, fonts,
  music (`user_bg.wav`), sfx, textures (incl. #12's bark), src (incl. `render_par.js`, `models/` = #12's Blender model scripts
  t12_*.py), web (incl. `web/story/m12/*` = the #12 library, `kit12.js`, `cast12.js`), node_modules / voices symlinks,
  package.json, .gitignore, build.sh. Empty `build/`, `out/` created.
- docs kept: ENGINE.md, ENGINE_R8.md, FORMAT.md, LAKE_STYLE.md, LENS_R8.md, LOOK_R8.md, MODELS_12.md, PARALLEL_RENDER.md,
  ASSETS.md (#12's asset notes), and #12's shot list as `docs/shotlist_12_ref.md` (the camera grammar reference). No image
  folders (read them in s12/docs). Not copied: SCRIPT (#12's), SETUP_12, VOICE_12, SOUND_12, CAST_NOTES, HUNT_NOTES, STAGING,
  design12/, models12/, sets12/, shotlist12/, lake_style/, lens_r8/, look_r8/.
- `lines.json`, `pauses.json`, `tags.json` = the story's.
- s13 (`/home/user/j/shorts/s13`, built in parallel) was only read: its night town / home pieces are in `web/story/m13/*` and
  `cast13.js` (copy them when they help; not copied in setup).

## 2. Voice: docs/VOICE_14.md
The user's recording, 43/43 lines `src == 'user'`, timing total **134.495 s** (voice 133.67 s), listen check 99.8 % words.
`src/voice_draft.py` / `src/transcribe.py`: #14 header / Whisper name prompt. `build.sh`: s14 names (`out/s14_draft.mp4`,
`out/s14_final.mp4`), VOICE=user re-cut with TEMPO=1.05.

## 3. Story files
- `web/story/sets.js` (rewritten from s12's): s12's story sets are **gone** (tree town, giant trees, home branches, storm
  branch / ladder, lower village, hands field, destruction rigs, rain, villagers / tree-town extras). Kept: CAM fov 85;
  `kit12.js buildKit(E, ST)` = all the #12 kit modules and helpers with no set (SET.kit.*, SET.aim / hand / reach / prone /
  piggy / silhouette / bracelet / wind) + the fog layer (built but OFF: no s14 look is in ST.fogLook); `SET.lantern` (=
  ST.lantern, the glowing bt_lantern_post); `export LIB` = the s12 set builders, importable, NOT called (buildVillage,
  buildHome, buildTownHouses, buildGiants, buildDestruct, buildHands, townSchool / Shop / Party). Do not call buildHands
  (it hides lamp fx above / below the s12 fog heights). buildDestruct needs s12's sets: crib its approach (rig = pure function
  of rig time) for the ERUPTION rig. Kept engine glue: home(), the PMREM image fill per look, SET.desatWorld(), the night
  softening of bluish lights, SET.flash(k), reset / after / surface (surface: placeholder 'grass').
- Looks (PLACEHOLDERS, only luma-checked on the stub): `mnight` (town under the mountain at night, from #12's tnight, exp 1.42),
  `mhome` (bedroom / kitchen at night, warm), `mpath` (mountain path, red sky), `mcrater` (summit, lava light), `mday`
  (bakery / town by day), `mdawn` (sunrise).
- ASSETS: the lake kit (houses a-d, lanterns, bridge, ladder, rope coil, trees, nature, street props, barrels, crates,
  fs_bell_post) + #12's t12_* models (village props, cabins, school / shop / party). RBX_ASSETS: av2_daniel, av2_sophie,
  av2_mom, av2_dad + `EXTRAS` ([[id, av]] for townspeople; empty).
- Cast: `dan` = av2_daniel, glasses on every face (blue hoodie). `mia` = av2_sophie at MIA_H 0.76 (cast12.js) = #12's little
  sister, 7, with the r8 hair fix (miaHair). `mom` = av2_mom. `dad` = av2_dad (hat / satchel hidden; the baker's apron and
  flour are the cast part). cast12.js castSetup unchanged (round faces, f_c_* redirects, crowd stances for ids `v*`/`x*`,
  pose / contact helpers: SET.hug, SET.ridePiggy, SET.clash, ...).
- STUB SET (setup only, in sets.js build()): SET.MAP.Stub (0,0,0) on a ground disc r 60 with house_a, a lake tree, a lantern
  post and a placeholder mountain cone (glowing cap) at (0, 0, -150). Remove it when the real sets come in.
- `web/story/stub.js` + `act1.js` (lines 0-12), `act2.js` (13-26), `act3.js` (27-42): SETUP STUBS, one shot per line: Daniel
  (+ Mia / Dad / Mom on some lines) at SET.MAP.Stub, look per place (STUB_TABLE), r8 sub-shot (fov 85, head 9 %, eased orbit).
  Replace wholesale.
- `web/story/cues.js`: stub, only ambience() (mday/mdawn -> tree_day, mhome/mpath/mcrater -> tree_dusk, mnight -> tree_night:
  s12's beds in src/audio.py). No dry() / beats() (the roar, gulps, eruption, lava, sneeze / fire, wings: the sound part).
- s12 originals of the replaced files: `/tmp/claude-0/s/949951425115/scratchpad/s14/setup/s12_story_orig/` (and s12 itself).
- Not changed: web/scene.js, src/render*.js, src/page.js, src/audio.py, kit12.js, cast12.js, m12/*.

## 4. Verified
- `STILLS=... SHOTS=0,3,5,10,14,17,20,23,28,33,36,37,40,42 FRAC=0.5 node src/render.js stills 540 960`: **page errors 0**
  (4 warnings: SwiftShader "GPU stall due to ReadPixels"). Mean luma 77-122 except line 0 (mnight) 64.8 -> mnight exp
  1.34 -> 1.42 -> re-check SHOTS=0,1,2,34,39: 67.0 / 85.4 / 78.3 / 85.6 / 83.1, page errors 0.
  Contact: `/tmp/claude-0/s/949951425115/scratchpad/s14/setup/stills_contact.jpg` (stills in `.../setup/stills/`, re-check
  `.../setup/stills2/`).
- `T0=0 T1=3 node src/render_range.js video 360 640 24` -> build/preview.mp4 (video + audio 3.0 s), page errors 0, timeline
  134.50 s. Frames: `/tmp/claude-0/s/949951425115/scratchpad/s14/setup/check2.jpg`.

## 5. Not done here (next parts)
Every s14 set (the town under the mountain with the burned half + melted swing set, the bakery with OVEN BROKEN, the family
home: porch / bedroom / Mom's window, the mountain path with TURN BACK + footprints, the summit crater with animated lava, the
eruption rig + the lava river stopping one step from the door), the two dragons (Blender t14_* GLBs or code rigs), Daniel's
transformation, fire / smoke puffs, flashlight, sunrise sky, the cast details (Dad's apron / flour / no eyebrows), the looks,
all staging / shots / sound.
