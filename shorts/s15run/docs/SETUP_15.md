# s15 setup ("Never Stop Running", video #15)

Project: `/home/user/j/shorts/s15run`, a fork of `/home/user/j/shorts/s14` (the latest engine). Story:
`/home/user/j/shorts/stories/r14/s15` (lines.json 42 lines / 450 words, pauses.json, tags.json; SCRIPT.md, TITLE.md,
ELEVENLABS.txt, DRAFT1.txt copied to `docs/story15/`, SCRIPT.md also as `docs/SCRIPT.md`): THE WORDS DO NOT CHANGE.

## 1. What was copied (from s14, `cp -a`)
- Everything except `build/`, `out/`, `p0/`, `docs/audit14/`, `docs/story14/`, `docs/shotlist14/`, docs/SETUP_14.md,
  docs/VOICE_14.md, docs/review14_*.jpg, `__pycache__`: anims, assets (symlinks kept as symlinks: **copy an asset into
  s15run/assets before changing a symlinked one**), faces, fonts, music (`user_bg.wav`), sfx, textures, src (render.js,
  render_range.js, render_par.js, render_chunks.js (resumable), models/ = the bpy scripts incl. t12_* / t14_*), web (scene.js,
  story/cast14.js with the brows flipY fix, cast12.js, kit12.js, m12/*, m14/*, dragons14.js), node_modules / voices symlinks,
  package.json, .gitignore, build.sh. Empty `build/`, `out/`.
- docs kept (engine): ENGINE.md, ENGINE_R8.md, FORMAT.md, LAKE_STYLE.md, LENS_R8.md, LOOK_R8.md, MODELS_12.md,
  PARALLEL_RENDER.md, ASSETS.md, ASSETS_12_ref.md, HUNT_NOTES.md, STAGING.md (#14's: reference only), shotlist_12_ref.md;
  #14's shot lists renamed `shotlist_14_ref.md` / `shotlist_14v1_ref.md` (camera grammar reference). The #14 audit is read in
  place: /home/user/j/shorts/s14/docs/audit14/ (AUDIT_14.md, REDO_LOG.md).
- s13 (`/home/user/j/shorts/s13/web/story/m13/*`, cast13.js) is NOT copied: copy pieces when they help.
- `lines.json`, `pauses.json`, `tags.json` = the story's.
- `build.sh`: s15 names (`out/s15_draft.mp4`, `out/s15_final.mp4`), VOICE=user re-cut (TEMPO=1.05), header notes the line-41 tail.

## 2. Voice: docs/VOICE_15.md
The user's recording; 42/42 timing entries `src == 'user'`; timing total **141.201 s**; listen check **99.8 %** words.
KNOWN GAP: "But only toward each other." (end of line 41) was not recorded: a marked Piper placeholder tail
(`timing[41].placeholder_tail`, 139.15-140.23 s), TO BE REPLACED. Tools changed: src/voice_draft.py (header, Whisper prompt),
src/transcribe.py (prompt), src/cut_user_voice.py ("too" -> "two" alias, partial-line match -> build/user/partial.json),
src/voice_user.py (the placeholder tail, the line-boundary fix for "back. Back." / "blue. Blue.").

## 3. Story files (web/story)
- `sets.js`: s14's story sets **gone** (buildWorld14 not called: the mountain / crater / lava / eruption rig / s14 town / home
  interiors / painted skies; the dragons not built; ASSETS14 + MTN_ASSETS no longer loaded). Kept and importable:
  CAM fov 85; `buildKit` (kit12: SET.kit.*, aim / hand / reach / prone / piggy / silhouette / bracelet / wind; the fog layer
  OFF); `SET.lantern`; `export LIB` (#12 builders) and **`export LIB14`** = { buildWorld14, ASSETS14, townVillage (the
  subdivided textured village ground + greenery + street dressing + townsfolk + SET.townAfter), props14, burned14, mtnParts /
  mtnScatter (the bpy rock kit), sky14, makeDragon(s) }, none called. Still LOADED: the lake kit, the t12_* models,
  TOWN_ASSETS (the t14_town_* village GLBs + street props) and PROPS14_ASSETS (bread: t14_prop_loaf / loaf_b / boule /
  baguette, basket, ...). Engine glue unchanged: home(), PMREM image fill per look, desatWorld, night softening, SET.flash(k),
  reset / after (lava / redSky / townAfter hooks are guarded: inert unless a set defines them), surface() 'grass'.
- LOOKS (PLACEHOLDERS, only luma-checked on the stub): `rday` (the running town by day, warm reddish light from the cloud),
  `rnight` (the night run, the baker's bread), `rcloud` (inside the cloud: dark red murk, short red fog), `rblue` (the end:
  blue sky). The s14 looks (mnight, mhome, ...) are gone.
- Cast (unchanged from s14): `dan` av2_daniel, glasses on every face, blue hoodie (the RED-TINTED LENSES until line 39 are
  the cast part); `mia` av2_sophie (MIA_H 0.76 + hair fix); `mom`; `dad` av2_dad (hat / satchel hidden; cast14's baker apron
  is #14's: the cast part decides); EXTRAS = cast14 TOWN t1-t6 + town14v VILLAGERS v0..v35. GRANDPA is not cast yet.
- STUB SET (setup only, sets.js build()): SET.MAP.Stub (0,0,0) on a grass-textured (textures/grass_col.jpg) ground disc r 80,
  house_a, a lake tree, a lantern post, and a flat red placeholder wall at z -260 (stands in for the cloud's side). Remove it all
  when the real sets come in.
- `stub.js` + `act1.js` (lines 0-12), `act2.js` (13-29), `act3.js` (30-41): SETUP STUBS, one shot per line (Daniel + Mia / Dad
  on some lines at SET.MAP.Stub, look per place in STUB_TABLE, r8 sub-shot). Replace wholesale.
- `cues.js`: stub, only ambience() (rday -> m_day, rnight -> m_night, rcloud -> m_erupt, rblue -> m_dawn: s14's beds in
  src/audio.py s14_amb). No dry() / beats().
- The s14 originals of the replaced files: `/tmp/claude-0/s/949951425115/scratchpad/s15run/setup/s14_story_orig/`.
- Not changed: web/scene.js, src/render*.js, src/page.js, src/audio.py, kit12.js, cast12.js, cast14.js, m12/*, m14/*.

## 4. Verified
- `STILLS=/tmp/claude-0/s/949951425115/scratchpad/s15run/setup/stills SHOTS=0,5,7,12,14,20,24,33,36,41 FRAC=0.5 node src/render.js stills 540 960`:
  **page errors 0** (5 warnings: SwiftShader "GPU stall due to ReadPixels"). Mean luma: 0 85.2, 5 106.5, 7 110.4, 12 84.0 (rnight),
  14 103.3, 20 91.5 (rcloud), 24 87.0, 33 108.4, 36 117.2 (rblue), 41 131.1. Glasses on Daniel in every still.
  Contact: `/tmp/claude-0/s/949951425115/scratchpad/s15run/setup/stills_contact.jpg`.
- `T0=134 T1=141 node src/render_range.js video 360 640 24` -> build/preview.mp4 (copy:
  `/tmp/claude-0/s/949951425115/scratchpad/s15run/setup/clip_134_141.mp4`), page errors 0, timeline 141.20 s; its audio
  transcribes as "And he smiled now our houses don't have wheels in this town. We still run, but only toward each other"
  (the last 5 words = the Piper placeholder). Frames: `.../setup/clip_frames.jpg`.

## 5. Not done here (next parts)
Everything of the story: the long road over rolling green hills + the steepest hill (s(t) spline, houses ride it, camera
tracks), the houses on wheels (bpy t15_* GLBs: village houses on wooden wheels / axles + push bars, walkable roofs), the running
crowd (R6 run cycle with arm swing, bread eaters, sleepers carried, kids), the huge red dust cloud (billowing wall, base dust,
inside murk + thunder flickers), the dark shape at its edge (Grandpa unrecognisable until line 24), GRANDPA (old R6, white
hair / beard, stick, limp), the baker throwing bread at night, Mia piggyback, the rock, Mia rolling, the whistle, the roof run,
"STOP!", red snow + blue sky, houses without wheels, hugs; Daniel's red-tinted lenses (clear from line 39); the real looks; all
staging / shots / sound; the line-41 tail recording from the user.
