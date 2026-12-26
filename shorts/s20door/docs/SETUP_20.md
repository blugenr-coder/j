# s20door setup ("I Was Too Big For The Door", video #20)

Project: `/home/user/j/shorts/s20door`, a fork of `/home/user/j/shorts/s19chair` (the newest engine: the #15 cast with the face flip
fix + the #17 / #18 / #19 cast layers, kit12.js, the m12 / m14 / m15 / m17 / m18 / m19 libraries, render_par.js with PAR_WARM,
page.js idle wait + 900 s READY timeout, render_chunks.js, par_measure.js / par_plan.py, captions only, the voice install tools).
Story: `/home/user/j/shorts/stories/r12/s20` (lines.json 38 lines / 440 words, pauses.json, tags.json): THE WORDS DO NOT CHANGE.
SCRIPT.md (story, sets, characters, the THREAT build notes for THE STOMPERS, the carving, per-line beats, planted details ->
payoffs) is `docs/SCRIPT.md`; SCRIPT.md + ELEVENLABS.txt also in `docs/story20/`. READ SCRIPT.md FULLY before building anything.
NO UI but the one-word captions (standing user rule): SCRIPT.md's "pinned comment" is for YouTube, not the screen. In-world text
that is part of the set is fine (the carving, the WELCOME mat, banners, the marker door on Daniel's forehead).

## 1. What was copied (from s19chair, `cp -a`, symlinks kept as symlinks)
- Everything except `build/`, `out/` (both empty here but for the voice, below), `p0/` (none in s19) and the s19 story docs:
  `.gitignore`, anims, assets (s19's incl. the t12_* .. t19_* GLBs and the symlinks into lake / boat2 / s7 assets: **before
  changing an asset that is a symlink, copy it into s20door/assets and replace the link**), faces, fonts, music, sfx, textures
  (cobble_col / asphalt_col / concrete_col / grass_col + t12 bark + t19 decals), src (render.js, render_range.js, render_par.js,
  render_chunks.js, page.js, par_measure.js, par_plan.py, preview.js, shot_test.js, the voice tools, audio.py, `models/` = the bpy
  scripts of earlier videos incl. t19_*.py), web (scene.js, story/cast12/14/15/17/18/19.js, kit12.js, m12 / m14 / m15 / m17 /
  m18 / m19, rig15.js, dragons14*.js, proto/, web/test/), `node_modules -> /home/user/j/shorts/lake/node_modules` and
  `voices -> /home/user/j/shorts/lake/voices` (symlinks), package.json, build.sh.
- docs kept (engine + refs): ENGINE.md, ENGINE_R8.md, FORMAT.md, LAKE_STYLE.md, LENS_R8.md, LOOK_R8.md, MODELS_12.md, STAGING.md,
  PARALLEL_RENDER.md, ASSETS_12/14/15/17/18_ref.md, shotlist_12/13/14/15/17/18_ref.md; NEW refs: **`docs/shotlist_19_ref.md`**
  (= s19chair/docs/shotlist.md) and **`docs/ASSETS_19_ref.md`** (= s19chair/docs/ASSETS.md). Not copied (read them in place in
  /home/user/j/shorts/s19chair/docs): SETUP_19, VOICE_19, FINAL_STEPS_19 (the 1080 par-render recipe: reuse it at the end),
  ACT_NOTES, HUNT_NOTES, story19, review*.
- Reference frame sheets of the films to match (1 frame / 4 s, 9 x 4, 180x320 each; all looked at):
  `/tmp/claude-0/s/949951425115/scratchpad/s20door/setup/ref_s19_final.jpg`, `.../setup/ref_s18_final.jpg`,
  `.../setup/ref_s15_final.jpg`, `.../setup/ref_s13_final.jpg` (camera always on the move, characters + set readable, eyes in
  the upper third, one lower-case word caption at ~66 % height, the danger in most backgrounds).
- `lines.json`, `pauses.json`, `tags.json` = the story's (r12/s20), byte-identical.
- `build.sh`: s20 names (`out/s20_draft.mp4`, `out/s20_final.mp4`), header = the real voice (docs/VOICE_20.md); the VOICE=draft
  (Piper) branch removed; VOICE=user re-cut with TEMPO=1.05 (unchanged). `src/par_plan.py`: project 's20door'.
- `src/transcribe.py`: the Whisper name prompt for #20 (Daniel, Kyle, Mia, Mom, the Mayor, the Old Door, Stompers, Brick / Stilt /
  Stretch / Puff, bonked, DOOR, Ping, three-quarter, DOOR BOY RUN, THE FIFTH ONE DIDN'T FIT, role).
  `src/voice_draft.py` is s19's (Piper), unused (there is no placeholder in #20).

## 2. Voice: docs/VOICE_20.md
THE USER'S REAL RECORDING, installed: `build/voice.wav` + `build/timing.json` (total 138.381 s, last word 137.43 s), 38/38 lines
`src: 'user'`, 440 words == lines.json, partial.json `{}`, listen check 100 %. `build/user/` holds src.wav, tr.json (5 word onsets
fixed; Whisper's own: tr_whisper_orig.json), cuts.json, partial.json, cutpoints.json, raw.wav, voice.wav, timing.json.
Tools changed for #20: `src/cut_user_voice.py` (s20 aliases + JOIN: see VOICE_20.md), `src/voice_user.py` (line count from
lines.json, no placeholder needed; the s15 Sophie dedupe removed: no story hacks left), `src/align_words.py` unchanged.
The user's laugh before line 7 is not in the cut (VOICE_20.md says how to restore it).

## 3. Story files (web/story)
Originals (s19) copied to `/tmp/claude-0/s/949951425115/scratchpad/s20door/setup/s19_story_orig/` (act1-3, cues, sets, stub,
cast19).
- `sets.js` (from s19chair's): header rewritten for #20. **world19 is no longer imported or built** (no s19 sets: living room,
  kitchen, bathroom, classroom, bus, bakery, the chair square); NEW `LIB19` lazy imports (`world19`, `town19` = THE #19 TOWN SQUARE
  (cobbles, lamp posts, t17 houses, the stage; T19_OWN lists its GLBs and it loads them itself), `rooms19`, `chairs19` = the chair
  rigs: the model for a rig as pure functions of t). LIB / LIB14 / LIB15 / LIB17 / LIB18 unchanged (lazy / not called). Kept:
  `CAM { fov: 85, tail: 1.7 }`, buildKit, SET.lantern, fog17 (SET.billboards: dust puffs), the r8 image fill, SET.desatWorld,
  SET.flash, home(), the sky-follows-lens boot(), reset / after, cast() = **the #19 cast layer** (cast19 -> cast18 -> cast17 ->
  cast15 -> cast14 -> cast12). `CAPCFG.keep` + 'Kyle' (the caption shows "Kyle", like "Mia" / "Daniel"; "mayor" stays lower case).
  ASSETS unchanged (the lake / #15 / #17 day kit + interiors). The `fnightin` look (s19's living room at night) removed.
- `cast19.js`: the s19 by-story-time dressing defaults switched OFF (Mia's red ribbon until 9 'gulp' + loose hair after, the
  CHAIR FLIPPER badge from 36, Dad's hard hat 15-18 / 34+, Mia's ribbon + lint on Dad from 33, pajamas + nightcaps 31-36, Dad's
  work boots): #20 defaults = Mia's two pigtails (no bow, no badge), Dad plain. The switches (SET.miaLook / SET.dad19 /
  SET.pajamas) still work per frame. Daniel's darkened hair (0.34 blue-black, 0.07 under /^fsun/) kept.
- LOOKS (s19's, PLACEHOLDERS): `fday` (the square by day), `froom` (Daniel's bedroom), `fgold` (kept: world18 reads it),
  `fnight` (moonlight), `fsun` (the morning, 36-37). NB fnight on the stub is BRIGHT (mean luma 136-139): the design part brings
  it toward a real night (target mean >= 60, faces lit by moon / lamps).
- STUB SET (setup only, sets.js build()): SET.MAP.Stub = (0, 0.12, 0); grass disc, a COBBLESTONE road (cobble_col), concrete
  sidewalks, 8 houses, picket fences, a parked car, an oak, a bush, a hydrant; `SET.gy` = the stub ground (sidewalks 0.12).
  Remove it when the real sets come in.
- `stub.js` + `act1.js` (lines 0-12), `act2.js` (13-25), `act3.js` (26-37): SETUP STUBS, one shot per line (Daniel, + Mia on
  6 / 10 / 37, Mom on 9 / 35) at SET.MAP.Stub, look per line in STUB_TABLE (s20 places: day / night / bedroom / morning), r8
  sub-shot fov 85, eased orbit. Replace wholesale; real shots key on W(line, 'word').
- `cues.js`: stub, only ambience() (fnight -> 'c19_night' (crickets + wind), froom -> 'f18_room', else 'f18_day'). No dry() /
  beats(). NB `src/audio.py` still runs s19's s19_finish() block in the mix (the procedural music19 + scrape beds + its silences):
  the sound part must replace it with an s20 block before any mix (not run in setup).
- Not changed: src/render*.js, src/page.js, src/par_measure.js, src/audio.py, src/align_words.py, scene.js, kit12.js,
  cast12/14/15/17/18.js, m12..m19/*, rig15.js. No dev hooks were added.

## 4. Verified
- `STILLS=/tmp/claude-0/s/949951425115/scratchpad/s20door/setup/stills SHOTS=0,7,9,13,17,24,32,36,37 FRAC=0.5 node src/render.js stills 540 960`:
  **page errors 0** (11 warnings = SwiftShader "GPU stall due to ReadPixels"); log `.../setup/stills.log`. Mean luma: 0 156.1,
  7 137.1 (fnight), 9 166.0 (froom), 13 158.4, 17 135.7, 24 138.8, 32 136.5, 36 142.6 (fsun), 37 137.4. Contact sheet:
  `/tmp/claude-0/s/949951425115/scratchpad/s20door/setup/stills_contact.jpg` (looked at: glasses on Daniel in every still, hair
  dark under day / night, faces upright, feet on the sidewalk, textured cobbles / sidewalk / grass, one lower-case word caption,
  the moon in the night sky).
- After the CAPCFG change: `SHOTS=10,36 FRAC=0.45` -> `.../setup/stills2/` (+ `.../setup/stills2_pair.jpg`): page errors 0,
  the caption reads "Kyle".
- Seen in the stub stills, for the next parts (the stub framing is NOT the target): line 0's orbit ends behind Daniel's shoulder;
  line 37 is tight; under `fsun` (36) Daniel's hair reads DARK BROWN rather than black (check it in the real morning look);
  shot 0 shows a faint pale arc in the upper-left day sky (the sky / cloud layer seen at a steep up-angle: check in the real
  square).
- No clip render was made in setup (stills only).

## 5. Not done here (next parts)
Everything of the story: THE OLD DOOR (bpy `src/models/t20_old_door.py` -> `assets/t20_old_door.glb`: the freestanding dark-oak
arch, iron straps, round-head nail nodes that pop out, the plank bulge morph, emissive light-leak gaps, white-hot, explode into
planks; the carved stone lintel with 5 relief panels, the fifth = two giant feet cut off by the top edge; 7 states per SCRIPT.md),
the town wall half rubble + sandbags, the mountain ridge backdrop, the moon with phase decals (full in the hook, then half ->
three-quarter -> full, a pale full moon in the morning), the flattened house + three-toed footprint + WELCOME mat, the fountain
with water, the new door twice as big; THE STOMPERS (block rock giants, emissive orange cracks, three-toed feet, crack mouth +
eyes; rigs as pure functions of t: walk, reach-over-wall, stomp + shake + dust, fist-grab, lift-to-mouth, swat, knot-tie,
get-thrown, look + turn-and-run); the four ROLE BODIES (Brick texture, Stilt long legs, Stretch segmented arms, Puff ball torso
floating) + their transform flashes; Kyle (spiky red hair, black T-shirt, then Brick), the Mayor (top hat, sash, mustache, belly),
Mom's apron + bun, Mia's yellow + pigtails (cameo + the button); Daniel's hoodie swaps (baggy 9-27, shorter sleeves + 1.05 at 23,
fit, crop top 32-37), the marker door on his forehead (15-22), the GROW 1x -> 25x with the glasses scaling, the giant shadow, the
light column; props (mop, marker, bucket, thermos, nails, hay cart); the #19 town square reused (LIB19.town19) + the bedroom;
the real looks (day >= 80, night >= 60 with faces lit); all staging + shots (#15 + #13 + #18 + #19 grammar; frame 0 a kid mid-step
through the Door with the red flash, hard cut to the Stompers rising under the full moon); the sound (an s20 block in audio.py
replacing s19_finish: BOOM footsteps, BONK, PING, creaks, the hum, the heartbeat, the explosion, cut thumps) and music.
