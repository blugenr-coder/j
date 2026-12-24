# s16hug setup ("Hug Before Midnight", video #16)

Project: `/home/user/j/shorts/s16hug`, a fork of `/home/user/j/shorts/s14` (video #14: engine with the cast14.js face flip fix,
the m14 village GLBs, render_par.js / render_chunks.js). Story: `/home/user/j/shorts/stories/r12/s16` (lines.json 36 lines /
438 words, pauses.json, tags.json): THE WORDS DO NOT CHANGE. SCRIPT.md (per-line beats, sets, characters) also as
`docs/SCRIPT.md`; SCRIPT.md, ELEVENLABS.txt, TITLE.md, DRAFT1.txt in `docs/story16/`.
READ before building anything: `/home/user/j/shorts/s14/docs/audit14/AUDIT_14.md` and `REDO_LOG.md` (the #14 v1 mistakes:
bare primitives, empty exteriors, flat ground, upside-down faces, camera through heads, the reveal given away).

## 1. What was copied (from s14, `cp -a`, symlinks kept as symlinks)
- Everything except `build/`, `out/`, `p0/`, `docs/`, the s14 lines/pauses/tags: anims, assets (s14's, incl. the m14 / t14_*
  GLBs and the symlinks into lake / boat2 / s7; **before changing an asset that is a symlink, copy it into s16hug/assets and
  replace the link**), faces, fonts, music (`user_bg.wav`), sfx, textures (cobble / asphalt / concrete / grass / bark), src (incl.
  render.js, render_range.js, render_par.js, render_chunks.js, the voice tools, `models/` = the bpy model scripts of earlier
  videos incl. t12_* / t14_*), web (scene.js engine, `web/story/m12/*` #12 library, `m14/*` #14 library, kit12.js, cast12.js,
  cast14.js, dragons14*.js, proto/), node_modules / voices symlinks (-> /home/user/j/shorts/lake), package.json, .gitignore.
  Empty `build/`, `out/` created.
- docs kept: ENGINE.md, ENGINE_R8.md, FORMAT.md, LAKE_STYLE.md, LENS_R8.md, LOOK_R8.md, MODELS_12.md, PARALLEL_RENDER.md,
  ASSETS.md, ASSETS_12_ref.md, shotlist_12_ref.md (#12's shot list = the camera grammar), and s14's `docs/shotlist.md` as
  `docs/shotlist_14_ref.md`. Not copied: audit14/, story14/, shotlist14/, SETUP_14, VOICE_14, HUNT_NOTES, STAGING,
  shotlist_v1, review14 jpgs (read them in s14/docs).
- `lines.json`, `pauses.json`, `tags.json` = the story's (r12/s16).
- #13 (`/home/user/j/shorts/s13/web/story/m13/*`: town13.js night town, tower13.js bell tower, ground13.js, props13.js) is NOT
  copied: copy pieces into s16hug when they help (never edit s13 / s14 / s15run).

## 2. Voice: docs/VOICE_16.md
PIPER PLACEHOLDER, 36/36 lines, `build/timing.json` total **133.636 s** (engine timeline 134.07 s), 438 words, 3.28 words/s,
pauses.json respected, words = lines.json exactly. The pace conflict in the brief (2.6-2.9 w/s vs 1:55-2:05) is explained in
VOICE_16.md, with the LS knob. The steps to install the user's recording later (transcribe -> cut_user_voice.py ->
TEMPO=1.05 voice_user.py -> align_words) are in VOICE_16.md. `src/voice_draft.py` / `src/transcribe.py`: #16 header, NAMES and
Whisper name prompt. `build.sh`: s16 names (`out/s16_draft.mp4`, `out/s16_final.mp4`), VOICE=user re-cut with TEMPO=1.05.
(`src/retime_user_voice.md` is the older s12 write-up of the same steps; VOICE_16.md supersedes it.)

## 3. Story files
- `web/story/sets.js` (rewritten from s14's): s14's story sets are **gone** (no buildWorld14 call: no mountain / crater / lava,
  path, town under the mountain, bakery, home; no dragons; no redSky / lava per-frame hooks). Kept: CAM fov 85; kit12.js
  `buildKit(E, ST)` (SET.kit.*, SET.aim / hand / reach / prone / piggy / silhouette / bracelet / wind; fog layer OFF);
  `SET.lantern` (glowing bt_lantern_post); `export LIB` = importable, NOT called: buildVillage (the #12 lantern-string village),
  buildHome, buildTownHouses, buildGiants, buildDestruct, townSchool / Shop / Party, buildHands (never call), buildWorld14,
  townVillage (#14 street dressing + townsfolk; it sets SET.townAfter, which after() already calls), ASSETS14, PROPS14_ASSETS,
  TOWN_ASSETS (GLB name lists to add to ASSETS when used). Engine glue kept: home(), PMREM image fill per look,
  SET.desatWorld(), the night softening of bluish lights, SET.flash(k), reset / after, surface() = 'stone' placeholder.
- Looks (PLACEHOLDERS, luma-checked on the stub only): `hnight` (the square this year, from #14's mnight, exp 1.88),
  `hflash` (last year: cooler, sat 0.8), `hday` (the square by day, line 13).
- ASSETS: the lake kit (houses a-d, lanterns, lantern string, trees, bench, planter, barrels, crates, fs_bell_post) + t12_* (well,
  cart, lanterns, market stall, kerb, cabins). RBX_ASSETS: av2_daniel, av2_sophie, av2_mom, av2_dad + EXTRAS = cast14 TOWN t1-t6
  + #14 VILLAGERS v0..v35 (adult / kid crowd avatars, available for the New Year crowd).
- Cast (cast(), unchanged from s14): `dan` = av2_daniel, glasses on every face (blue hoodie). `mia` = av2_sophie (MIA_H 0.76,
  r8 hair fix; still the #12/#14 yellow top: the PINK COAT + PINK MITTENS are the s16 cast part's job). `mom` = av2_mom,
  `dad` = av2_dad (hat / satchel hidden). cast14(E) runs (face flip fix, faces, pose / hug helpers); it also gives Dad #14's
  apron / 'burnt' brows by default (BROW_DEF): the s16 cast part must switch those off. No Leo / Mr. Fenn / statues yet.
- STUB SET (setup only, in sets.js build()): SET.MAP.Stub (0,0,0) on a cobbled disc r 60 (cobble_col.jpg, repeat 64), five lake
  houses, four glowing lantern posts, two pines, a bench, a t12 market stall. Remove it when the real square comes in.
- `web/story/stub.js` + `act1.js` (lines 0-13), `act2.js` (14-26), `act3.js` (27-35): SETUP STUBS, one shot per line
  (Daniel + Mia / Dad / Mom on some lines at SET.MAP.Stub, look per place: STUB_TABLE, r8 sub-shot fov 85, head 9 %, eased
  orbit). Replace wholesale; real shots key on W(line, 'word').
- `web/story/cues.js`: stub, only ambience() (hnight -> m_night, hflash -> m_flash, hday -> m_day: the s14 beds in src/audio.py).
  No dry() / beats() (chimes, BONGs, fireworks, CRACK, crowd: the sound part).
- s14 originals of the replaced files: `/tmp/claude-0/s/949951425115/scratchpad/s16hug/setup/s14_story_orig/` (and s14 itself).
- Not changed: web/scene.js, src/render*.js, src/page.js, src/audio.py, kit12.js, cast12.js, cast14.js, m12/*, m14/*.

## 4. Verified
- `STILLS=... SHOTS=0,5,7,13,15,20,27,29,35 FRAC=0.5 node src/render.js stills 540 960`: page errors 0 (warnings = SwiftShader
  "GPU stall due to ReadPixels"). Faces upright, glasses on. hnight lines were 56-60 luma -> exp 1.5 -> 1.72 -> 1.88 and the
  cobble repeat 24 -> 64 (stones were huge); re-check SHOTS=0,5,12: 65.5 / 68.1 / 70.4, page errors 0. hflash 79-83, hday 107.
  Contacts: `/tmp/claude-0/s/949951425115/scratchpad/s16hug/setup/stills_contact.jpg`, `.../setup/stills2_contact.jpg`
  (stills in `.../setup/stills/`, `stills2/`, `stills3/`).
- `T0=0 T1=3 node src/render_range.js video 360 640 24` -> build/preview.mp4 (video + audio 3.0 s, 72 frames), page errors 0,
  timeline 134.07 s. Frames: `/tmp/claude-0/s/949951425115/scratchpad/s16hug/setup/clip_frames.jpg`.

## 5. Not done here (next parts)
Everything of the story: the night square (clock tower with readable face + moving hands 11:58 -> 12:00, bell, string lights,
lanterns, stalls, benches, snowy trees, lit houses, cobble + snow ground with frayed edges), the dense New Year crowd pairing
into hugs, the ice statues (man on phone, lady mid-sneeze, Mr. Fenn + restroom door + toilet paper, Leo pointing-pose with the
ambiguous pink blob -> mitten), the ice material + the frost-climb param, fireworks + smoke, the flashback look, the day
square, the golden warmth through the chain, Leo's crack-out shards, breath fog, the chime numbers, Mia's pink coat / mittens
(one lost in the flashback), Leo + Mr. Fenn characters, Dad without the #14 apron, all t16_* Blender models, staging, shots,
sound, the real looks (mean luma >= 65 on every frame).
