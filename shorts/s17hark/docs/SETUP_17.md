# s17hark setup ("Silent After Dark", video #17)

Project: `/home/user/j/shorts/s17hark`, a fork of `/home/user/j/shorts/s15run` (video #15: cast15.js / cast14.js with the face
flip fix, kit12.js, the m12 / m14 / m15 libraries, render_par.js / render_chunks.js, the captions). Story:
`/home/user/j/shorts/stories/r12/s17` (lines.json 36 lines / 432 words, pauses.json, tags.json): THE WORDS DO NOT CHANGE.
SCRIPT.md (per-line beats, sets, characters, the Hark build notes, the roof countdown, planted details -> payoffs) is also
`docs/SCRIPT.md`; SCRIPT.md, TITLE.md, ELEVENLABS.txt in `docs/story17/`. READ SCRIPT.md FULLY before building anything.
NOTE: SCRIPT.md asks for a "hic" text pop, a roof-counter number, a "THE HARK" title, "HI HI HI" echo text and "squeak" text:
ALL OF THOSE ARE OFF (standing user rule: no on-screen UI but the one-word captions). The countdown is carried by the voice, the
THUMPs and the Hark physically on nearer roofs; in-world signs ("SOFT BREAD ONLY", the crossed-out toast poster) are fine.

## 1. What was copied (from s15run, `cp -a`, symlinks kept as symlinks)
- Everything except `build/`, `out/`, `p0/`, `docs/`, `__pycache__`: anims, assets (s15's, incl. t12_* / t14_* / t15_* GLBs and
  the symlinks into lake / boat2 / s7 ...: **before changing an asset that is a symlink, copy it into s17hark/assets and replace
  the link**), faces, fonts, music (`user_bg.wav`), sfx, textures (cobble / asphalt / concrete / grass / bark), src (render.js,
  render_range.js, render_par.js, render_chunks.js, the voice tools, `models/` = the bpy scripts of earlier videos), web
  (scene.js engine, story/cast12.js, cast14.js, cast15.js, kit12.js, m12/*, m14/*, m15/*, rig15.js, dragons14*.js, proto/,
  web/test/), node_modules -> /home/user/j/shorts/lake/node_modules and voices -> /home/user/j/shorts/lake/voices (symlinks),
  package.json, .gitignore, build.sh. Empty `build/`, `out/` created.
- docs kept (engine): ENGINE.md, ENGINE_R8.md, FORMAT.md, LAKE_STYLE.md, LENS_R8.md, LOOK_R8.md, MODELS_12.md,
  PARALLEL_RENDER.md, ASSETS.md, ASSETS_12_ref.md, ASSETS_14_ref.md, shotlist_12_ref.md, shotlist_14_ref.md; NEW refs:
  **`docs/shotlist_15_ref.md`** (= s15run/docs/shotlist.md) and **`docs/shotlist_13_ref.md`** (= s13/docs/shotlist.md): the
  camera grammar the user asked for (#15 + #13). Not copied: s15's SETUP / VOICE / story15 / review / design / STAGING /
  ACT_NOTES / HUNT_NOTES (read them in place in /home/user/j/shorts/s15run/docs).
- Reference frame sheets of the two films to match (1 frame / 4 s):
  `/tmp/claude-0/s/949951425115/scratchpad/s17hark/setup/ref_s15_final.jpg`, `.../setup/ref_s13_final.jpg`.
- `lines.json`, `pauses.json`, `tags.json` = the story's (r12/s17).
- `build.sh`: s17 names (`out/s17_draft.mp4`, `out/s17_final.mp4`), header says the voice is the Piper placeholder,
  VOICE=user re-cut with TEMPO=1.05 (unchanged).

## 2. From s16hug
- **Captions-only switch** in `web/scene.js` drawCaption(): `const sx = null` (s16's exact change): the CAPS SFX captions
  (E.sfxCap) are recorded but NEVER drawn; only the one-word lower-case captions show.
- **Face-avoiding breath fog** -> `web/story/m17/fog17.js` (NEW, self-contained, lifted from s16hug m16/world16.js): `fog17(E, ST)`
  installs `SET.breath(id, t, o)` (s16 maths unchanged: puffs curl to the side of the view when the head faces the lens, fade
  between the lens and any face), `SET.billboards(name, MAX, o)` (the soft-puff instanced layer: use it for the Hark's dust puffs
  off the shingles and chimney smoke; layers are cleared every frame) and `SET.puffTex`. Installed in sets.js build();
  `ST.fogReset()` in reset(), `ST.fogAfter()` in after() (after the lens + cast of the frame). Not exercised by a shot yet.
- NOT copied (crib when needed, never edit s16hug): the night square (m16/square16.js), crowd16.js, snow16.js, s16's lit house
  windows / string lights.

## 3. Voice: docs/VOICE_17.md
PIPER PLACEHOLDER, 36/36 lines, `build/timing.json` total **122.716 s** (engine timeline **123.13 s** = 2:03), 432 words,
3.54 words/s, pauses.json respected, words = lines.json exactly, no squeezed words; listen check 96.8 % (Piper slurs only).
Run: `LS=0.50 GAP=0.30 SENT=0.32 python3 src/voice_draft.py` (new knob WHISPER_X 1.06: the [whispers] lines a little slower).
The pace conflict in the brief (2.7-2.9 w/s vs 1:55-2:05 for 432 words) is explained there: the TOTAL won, which is also near the
user's own pace. The install steps for the user's recording (transcribe -> cut_user_voice.py -> TEMPO=1.05 voice_user.py ->
align_words) + the likely Whisper variants (Hic/hick, HIC, THUMP, Hark/Hawk, numbers, "a hundred") are in VOICE_17.md.
Tools changed: `src/voice_draft.py` (header, NAMES + Hark, Whisper prompt, WHISPER_X), `src/transcribe.py` (Whisper prompt),
`src/cut_user_voice.py` (aliases hick / hik -> hic, hawk / harke -> hark, hiccuped / hiccupt -> hiccupped; align_words.py reuses
them). Copy of the placeholder: `build/piper_backup/`.

## 4. Story files (web/story)
- `sets.js` (from s15run's): s15 had no story set in sets.js (its world was m15/world15.js + rig15.js, called by the acts); those
  are not called now (`LIB15.rig15` is a lazy import, library only). Kept and importable: CAM fov 85; `buildKit` (kit12, fog layer
  OFF); `SET.lantern`; `LIB` (#12: buildHome / buildTownHouses = #12's night town houses, buildVillage, ...); `LIB14` (#14:
  townVillage, props14 = bread loaves for the bakery, sky14 = painted night sky + moon, mountain kit, dragons); engine glue
  (home(), PMREM image fill per look, desatWorld, night softening, SET.flash, reset / after, guarded lava / redSky / townAfter
  hooks). Still LOADED: the lake kit, the t12_* models (incl. t12_well), TOWN_ASSETS (t14_town_* + street props: st_lamp_classic,
  st_trashcan, st_postbox ...) and PROPS14_ASSETS (t14_prop_loaf / boule / ...). `surface()` -> 'stone' placeholder.
- LOOKS (PLACEHOLDERS, luma-checked on the stub only): `knight` (the night street: moon key, blue fill, exp 1.7), `kroom`
  (bedroom / kitchen at night, warm), `kdusk` (the sunset well plant, line 8), `kday` (daytime flashes: mailman, little Daniel
  at the well, Mom's scare). The s15 looks (rday / rnight / rcloud / rblue) are gone.
- Cast: `cast()` unchanged from s15 (dan av2_daniel, glasses on every face, blue hoodie; mia av2_sophie x 0.76 + hair fix (her
  YELLOW PAJAMAS + pigtails are the cast part's: the stills show her yellow striped top); mom; dad av2_dad (hat / satchel hidden;
  beard + flannel + gorilla mask = cast part); EXTRAS = cast14 TOWN t1-t6 + VILLAGERS v0..v35 (the mailman, signing neighbours);
  cast15 -> cast14 -> cast12: faces, brows flip fix, the pose helpers (SET.run, piggyRun, climb, mantle, leap, kneel, armsOut,
  stopDead ...). **cast15.js edit (s17):** Daniel's red-tinted lenses are OFF (`tClear = -1e9`): #15 cleared them at line 39
  'glasses', which #17 does not have, so they would have stayed red all film. Grandpa (gpa) + the baker are still created by
  cast15 (unused, never staged).
- STUB SET (setup only, sets.js build()): SET.MAP.Stub (0,0,0) on a cobble-textured disc r 60 (cobble_col.jpg, repeat 64: the
  stones read big), lake houses a / b / c, t12_well, two glowing lantern posts. Remove it all when the real sets come in.
- `stub.js` + `act1.js` (lines 0-9), `act2.js` (10-21), `act3.js` (22-35): SETUP STUBS, one shot per line (Daniel + Mia / Dad on
  some lines at SET.MAP.Stub, look per place in STUB_TABLE, r8 sub-shot fov 85). Replace wholesale; real shots key on
  W(line, 'word').
- `cues.js`: stub, only ambience() (knight / kroom -> s14 bed m_night (NB: it has the #14 "mountain grumbling far off": the sound
  part should make an s17 bed), kdusk / kday -> m_day). No dry() / beats().
- The s15 originals of the replaced files: `/tmp/claude-0/s/949951425115/scratchpad/s17hark/setup/s15_story_orig/` (and s15run).
- Not changed: src/render*.js, src/page.js, src/audio.py, src/voice_user.py, src/align_words.py, kit12.js, cast12.js, cast14.js,
  m12/*, m14/*, m15/*, rig15.js.

## 5. Verified
- `STILLS=/tmp/claude-0/s/949951425115/scratchpad/s17hark/setup/stills SHOTS=0,1,3,8,12,17,21,26,31,35 FRAC=0.5 node src/render.js stills 540 960`:
  **page errors 0** (8 warnings = SwiftShader "GPU stall due to ReadPixels"). Mean luma: 0 83.2 (knight), 1 110.2 (kday),
  3 119.2 (kroom), 8 94.7 (kdusk), 12 105.5, 17 92.1, 21 93.8, 26 85.4, 31 91.3, 35 93.4. Glasses on Daniel in every still,
  lenses CLEAR (the red-lens fix works), faces upright, captions one-word lower case.
  Contact: `/tmp/claude-0/s/949951425115/scratchpad/s17hark/setup/stills_contact.jpg`.
- `T0=14 T1=19 node src/render_range.js video 360 640 24` -> build/preview.mp4 (video + audio 5.0 s, 120 frames), page errors 0,
  total timeline 123.13 s. Copy `/tmp/claude-0/s/949951425115/scratchpad/s17hark/setup/clip_14_19.mp4`, frames
  `.../setup/clip_frames.jpg` (captions "mia / hiccups / roof / turned / us" on the Piper words).

## 6. Not done here (next parts)
Everything of the story: the night street of 10+ detailed blocky houses with shingled roofs + chimneys (trims, windows lit warm,
porches, fences, mailboxes, streetlights, moon), the church + steeple at the far end, the bus stop with a flat roof, metal trash
cans + the cat, the old stone well on its square (stone ring, round iron lid + turning screw handle, TINY POINTED WOODEN ROOF on
two posts; t12_well is only a stand-in), the bakery front (soft loaves, SOFT BREAD ONLY sign, crossed-out toast poster), the
bedroom (two beds, window onto the porch roof, fireplace + chimney opening, closet), the tiled kitchen + glass + shards, the sock
shoe rack, the padded front door, the sunset street; THE HARK (t17_* bpy GLB or careful three.js + its rig as pure functions of
time: roof-to-roof jump arcs, landing squash, dust puffs (SET.billboards), ear swivel, chimney arm reach, finger brush, the well
dive arm -> ear -> legs); the mailman + sneeze + empty socks, Dad (beard, flannel) + gorilla mask, Mia's yellow pajamas +
pigtails + whole-body hiccup jerk, sign-language hands, the glass caught on Daniel's sock foot, the lid jumping; the real looks
(mean luma >= 65 on every frame); all staging, shots (#15 + #13 grammar, hook already mid-action at frame 0), sound (THUMPs,
hiccups, smash, CRASH, squeak, the hundred echoes, an s17 night bed), music; the user's recording.
