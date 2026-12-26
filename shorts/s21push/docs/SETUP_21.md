# s21push setup ("Never Stop Pushing", video #21)

Project: `/home/user/j/shorts/s21push`, a fork of `/home/user/j/shorts/s20door` (the newest engine). It has:
- the #15 cast with the face flip fix, plus the #17 / #18 / #19 / #20 cast layers;
- kit12.js and the m12 / m14 / m15 / m17 / m18 / m19 / m20 libraries;
- render_par.js with PAR_WARM, page.js (idle wait + 900 s READY timeout), render_chunks.js, par_measure.js / par_plan.py;
- captions only, and the voice install tools.

Story: `/home/user/j/shorts/stories/r12/s21` (lines.json 37 lines / 440 words, pauses.json, tags.json). THE WORDS DO NOT CHANGE.
SCRIPT.md is `docs/SCRIPT.md`: story, sets, characters, the THREAT build notes for THE LEANERS, the locked crown-gap meter
camera, the sound note, per-line beats, planted details -> payoffs. SCRIPT.md + ELEVENLABS.txt + TITLE.md are also in
`docs/story21/`. READ SCRIPT.md FULLY before building anything.

NO UI except the one-word captions (standing user rule). SCRIPT.md line 0's "Title text NEVER STOP PUSHING" and the optional
"soft white outline pulse on the gap" (line 3) are NOT drawn. In-world text that is part of the set is fine (shop signs, the
report card C, the trophy, the barber pole).

## 1. What was copied (from s20door, `cp -a`, symlinks kept as symlinks)
- Everything except `build/`, `out/` (both start empty here, apart from the voice below), `p0/` (none in s20), the s20 story
  docs, and s20's lines / pauses / tags. Copied:
  - `.gitignore`, `anims`, `faces`, `fonts`, `music`, `sfx`, `package.json`, `build.sh`.
  - `assets`: s20's, incl. the t12_* .. t20_* GLBs and the symlinks into lake / boat2 / s7 assets. **Before changing an asset
    that is a symlink, copy it into s21push/assets and replace the link.**
  - `textures`: cobble_col / asphalt_col / concrete_col / grass_col + the t12 bark + the t19 / t20 decals.
  - `src`: render.js, render_range.js, render_par.js, render_chunks.js, page.js, par_measure.js, par_plan.py, preview.js,
    shot_test.js, the voice tools, audio.py, faces_*.py, and `models/` (the bpy scripts of earlier videos incl. t19_* / t20_*).
  - `web`: scene.js, story/cast12/14/15/17/18/19/20.js, kit12.js, m12 / m14 / m15 / m17 / m18 / m19 / m20, rig15.js,
    dragons14*.js, proto/, web/test/ (incl. s20's sl20.js and cast20.js test sheets).
  - `node_modules -> /home/user/j/shorts/lake/node_modules` and `voices -> /home/user/j/shorts/lake/voices` (symlinks).
- Docs kept (engine + refs): ENGINE.md, ENGINE_R8.md, FORMAT.md, LAKE_STYLE.md, LENS_R8.md, LOOK_R8.md, MODELS_12.md,
  STAGING.md, PARALLEL_RENDER.md, ASSETS_12/14/15/17/18/19_ref.md, shotlist_12/13/14/15/17/18/19_ref.md.
  New refs: **`docs/shotlist_20_ref.md`** (= s20door/docs/shotlist.md) and **`docs/ASSETS_20_ref.md`** (= s20door/docs/ASSETS.md).
- Not copied (read them in place in /home/user/j/shorts/s20door/docs): SETUP_20, VOICE_20, FINAL_STEPS_20 (the 1080 par-render
  recipe: reuse it at the end), ACT_NOTES, HUNT_NOTES, story20, review*.
- The s20 story files (act1-3, cues, stub, sets, cast20) are in
  `/tmp/claude-0/s/949951425115/scratchpad/s21push/setup/s20_story_orig/`; the originals are still in s20door.
- Reference frame sheets (1 frame / 4 s, 9 x 4 tiles of 180x320; all looked at) are in
  `/tmp/claude-0/s/949951425115/scratchpad/s21push/setup/`: **`ref_s20_final.jpg`** (new: s20door/out/s20_final.mp4, keyframes
  1 / 4 s), and `ref_s19_final.jpg`, `ref_s18_final.jpg`, `ref_s15_final.jpg`, `ref_s13_final.jpg` (copied from s20's setup).
  What they show:
  - the camera is always moving;
  - characters + set are readable at a wide-ish framing, eyes in the upper third;
  - one lower-case word caption at ~66 % height;
  - the threat is in most backgrounds;
  - #20 uses many low wides with the giant filling the top half.

## 2. Renames and tools
- `build.sh`: s21 header, `out/s21_draft.mp4` / `out/s21_final.mp4`, VOICE=user re-cut with TEMPO=1.05 (unchanged),
  docs/VOICE_21.md.
- `src/par_plan.py`: project 's21push'.
- `src/transcribe.py`: the #21 Whisper name prompt (Daniel, Mia, Mom, Dad, Mr. Gary, the Mayor, the Leaners, crowns, BOOM,
  Notch, Great-great-grandpa, I got a C, PUSH HARDER, CRACK, Main Street, STOP PUSHING, BONK, Tag them).
- `src/cut_user_voice.py`: the s21 alias table + the SEQ pass (docs/VOICE_21.md step 3).
- `src/voice_user.py`: no story hacks (checked; only a comment changed). `src/align_words.py`: unchanged.

## 3. Voice: docs/VOICE_21.md
THE USER'S REAL RECORDING is installed: `build/voice.wav` + `build/timing.json` (total 147.143 s, last word ends 146.105 s).
- 37/37 lines `src: 'user'`, 440 words == lines.json, partial.json `{}`.
- Listen check: 99.8 % (the only difference is "onto" heard as "on to").
- 14 word onsets were fixed from the waveform (the 13 BOOM, BONK, STOP, ...). Whisper's own words are in tr_whisper_orig.json.
- `build/user/` holds src.wav, tr.json, tr_whisper_orig.json, cuts.json, partial.json, cutpoints.json, raw.wav, voice.wav,
  timing.json.

## 4. Story files (web/story)
- **`sets.js`** (from s20door's, which was still the setup version + cast20):
  - The header is rewritten for #21.
  - The #20 set placeholder block is replaced by the #21 to-do list.
  - NEW lazy `LIB20` (world20 / square20 / stompers20 / roles20: not built, not imported at boot). LIB / LIB14 / LIB15 / LIB17 /
    LIB18 / LIB19 are unchanged: lazy, not called. REUSE LIB18 (street18, rooms18 kitchen / classroom) and LIB19 (town19,
    rooms19 bakery, world19) for Main Street / bakery / classroom / kitchen / lamp posts.
  - Kept: `CAM { fov: 85, tail: 1.7 }`, buildKit, SET.lantern, fog17 (SET.billboards: puffs for the base dust + the haze), the r8
    image fill, SET.desatWorld, SET.flash, home(), the sky-follows-lens boot(), reset / after.
  - cast() is the #20 cast layer.
  - `CAPCFG.keep` is now Daniel, Mia, Mom, Dad, Grandma, Gary, Mr, C, Main, Street, Leaners, I / I'm / ... (Kyle and Danny
    removed). "mayor" stays lower case.
  - ASSETS are unchanged.
- **LOOKS** (PLACEHOLDERS, luma-checked on the stub only):
  - NEW `fdusk`: Main Street, permanent dusk (WARM base, hazy pink fog).
  - NEW `fstorm`: the hailstorm, grey.
  - `froom`: interiors.
  - `fnight`: moonlight, the night shift + the final night frame.
  - `fsun`: the first sunshine.
  - `fday` and `fgold` are kept because libraries read them.
  - The design part makes the real dusk (cool blue-orange, the long soft shadow of the kings, lamps on, the grey dust haze), the
    hail, the clear-sky sunbeams, and a real night (target mean >= 60, faces lit; fnight on the stub is BRIGHT, mean 128-140).
- **`cast20.js`**: its #20 by-story-time defaults are switched OFF:
  - hoodMode default 'fit' (Daniel's own hoodie; it was baggy < 23, short + rig x1.05 23-31, crop >= 32);
  - the forehead marker door, default 0 (it was lines 15-22);
  - Kyle's missing knuckle, default 'whole'.
  - The switches (SET.hoodie20 / foreheadDoor20 / kyle20) still work per frame.
  - Daniel's darkened hair (cast19's 0.34 blue-black, 0.07 under /^fsun/) is kept.
  - cast19's defaults were already off in s20.
- STUB SET (setup only, sets.js build()): SET.MAP.Stub = (0, 0.12, 0); a grass disc, a COBBLESTONE road (cobble_col), concrete
  sidewalks, 8 houses, picket fences, a parked car, an oak, a bush, a hydrant. `SET.gy` = the stub ground (sidewalks 0.12).
  Remove it when the real sets come in.
- `stub.js` + `act1.js` (lines 0-12), `act2.js` (13-25), `act3.js` (26-36) are SETUP STUBS (the s20 world20 / roles20 /
  stompers20 acts are gone):
  - one shot per line (Daniel, + Mia on 7 / 11 / 12 / 22 / 23 / 35 / 36, Mom on 6 / 21 / 29 / 34) at SET.MAP.Stub;
  - the look per line comes from STUB_TABLE (s21 places: dusk street / interiors / night shift / hail / sunshine);
  - r8 sub-shot, fov 85, eased orbit.
  - Replace them wholesale; real shots key on W(line, 'word').
- `cues.js`: a stub with only ambience() (fnight -> 'c19_night', froom -> 'f18_room', else 'f18_day'); no dry() / beats().
  NB `src/audio.py` still runs s20's s20_finish() block in the mix (the procedural music20 + its silences). The sound part must
  replace it with an s21 block (the stone CREAK bed until BONK then silence, BOOM x4, CRACK x3 + the chain, BONK, the pebble
  plinks, music21) before any mix. Not run in setup.
- Not changed: src/render*.js, src/page.js, src/par_measure.js, src/audio.py, src/align_words.py, scene.js, kit12.js,
  cast12/14/15/17/18/19.js, m12..m20/*, rig15.js. No dev hooks were added.

## 5. Verified
- `STILLS=/tmp/claude-0/s/949951425115/scratchpad/s21push/setup/stills SHOTS=0,3,5,9,13,16,21,24,30,32,35,36 FRAC=0.5 node src/render.js stills 540 960`
  - **page errors 0**; 12 warnings (cast-layer height logs + SwiftShader "GPU stall due to ReadPixels"). The log is
    `.../setup/stills.log`. cast20 reports "lines 37".
  - Mean luma: 0 137.5 (fdusk), 3 136.1, 5 163.3 (froom), 9 133.2 (fnight), 13 140.1 (fnight), 16 144.6 (fstorm), 21 166.5,
    24 133.8, 30 138.8, 32 144.9 (fsun), 35 145.1, 36 127.9 (fnight).
  - Contact sheet: `/tmp/claude-0/s/949951425115/scratchpad/s21push/setup/stills_contact.jpg`. Looked at:
    - glasses on Daniel in every still, in his own hoodie (no baggy / crop, no forehead door);
    - hair dark under dusk / night / sun;
    - faces upright, feet on the sidewalk;
    - textured cobbles / sidewalk / grass;
    - one lower-case word caption; the dusk pink sky on fdusk; the moon on fnight.
- No clip render was made in setup (stills only).
- Seen in the stub stills, for the next parts (the stub framing is NOT the target):
  - the stub framing is tight: SCRIPT + the user want wider;
  - fstorm still shows the engine's sunny 'day' sky + clouds (the design part needs a storm sky);
  - fdusk's sky is the engine 'dusk' dome (pink clouds): the haze and the kings' shadow are not there yet;
  - Mom is in cast20's cream apron, purple top: #21 wants a GREEN CARDIGAN + wooden spoon.

## 6. Not done here (next parts)
Everything of the story:
- **THE LEANERS**: bpy `src/models/t21_king.py` -> `assets/t21_king*.glb`, two variants (bearded / clean-shaven), as in
  SCRIPT.md's Threat notes:
  - polished marble with light veining, a box robe flaring wide at the hem, blocky shoulders;
  - carved arms with the hands slightly forward (the fingers can lace at the end), a square head with a calm closed-eye face;
  - a gold crown with 5 points + a separate red crown-jewel node that can swing;
  - the pivot at the feet.
- **The notch rig**: 25 / 30 / 35 / 40 / meet ~50 as pure functions of t keyed on W(line, 'boom'); a 0.3 s drop, hard stop,
  0.4 s shake, pebble rain, base dust; the 0.5x slow-motion fall into the meet; the BONK dust ring; the hand-lacing keyframe.
  Combined height > street length, so the crowns meet above the middle of the street.
- **The LOCKED METER SHOT**: one fixed lens, the same in 0, 3, 15, 18, 20, 25, 30, 32.
- **The POLES**: wood grain, iron caps touching the chest / shoulder exactly; a split-into-halves swap with splinters; the church
  flagpole with flag + bell rope.
- **MAIN STREET at permanent dusk with the dust haze** (reuse the #18 / #19 / #20 street, houses, lamp posts):
  - the bakery (striped awning, brick oven), barber pole, school, church + flagpole + bell, town hall + the Mayor's crate;
  - Mr. Gary's pancaked house + the big blue mailbox.
- **Other sets**:
  - the family kitchen (table, cups, plates, fruit bowl, stove, windowsill) + the porch pole + the living-room wall;
  - the backyard with the A-frame swing set (+ crushed variant);
  - the classroom with poles through the windows;
  - Grandma's chimney (+ knocked-off variant);
  - the hailstorm;
  - the sunlit ending (haze gone, sunbeams under the open A-frame sides, rain running off the stone) and the night final frame
    (warm window lights under the A-frame).
- **Props**: the RED book standing open face down (the hero prop), Mia's yellow book, the birthday cake, the report card (C),
  the framed ancestor portrait, the trophy, the megaphone + crate, the walker with tennis balls, wooden spoon.
- **Cast**: Mr. Gary (bald, brown cardigan, slippers, in the mailbox), Grandma + walker, the baker, bride + groom, teacher,
  birthday kid; Mom's green cardigan + bun + spoon; the Mayor's megaphone; the PUSH POSE (lean ~30 degrees, both hands ON the
  pole, legs staggered); Daniel pushing with his BACK while reading; Mia asleep on her feet; back to back; bent in half; Dad
  asleep standing with his feet churning.
- **Looks**: the real looks (dusk >= 80, night >= 60 with faces lit; check Daniel's hair reads black under every one).
- **Shots**: all staging + shots in the #15 + #13 + #18 + #19 + #20 grammar. Frame 0 = the whole street mid-push, the poles
  straining into the two huge tipping kings.
- **Sound**: an s21 block in audio.py replacing s20_finish, plus music.
