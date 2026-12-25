# s19chair setup ("Never Sit Down", video #19)

Project: `/home/user/j/shorts/s19chair`, a fork of `/home/user/j/shorts/s18frost` (the newest engine: the #15 cast with the face
flip fix + the #17 / #18 cast layers, kit12.js, the m12 / m14 / m15 / m17 / m18 libraries, render_par.js with PAR_WARM, page.js
idle wait + 900 s READY timeout, render_chunks.js, par_measure.js / par_plan.py, captions only, the voice install tools).
Story: `/home/user/j/shorts/stories/r12/s19` (lines.json 38 lines / 440 words, pauses.json, tags.json): THE WORDS DO NOT CHANGE.
SCRIPT.md (story, sets, characters, the THREAT build notes for the chairs and THE BIG CHAIR, sound design note, per-line beats,
planted details -> payoffs) is `docs/SCRIPT.md`; SCRIPT.md + ELEVENLABS.txt + TITLE.md also in `docs/story19/`.
READ SCRIPT.md FULLY before building anything.
NOTE: SCRIPT.md beat 0 asks for a title text "NEVER SIT DOWN", and beat 35 a re-lettered sign "RESTING SINCE TODAY": the title is
OFF (standing user rule: no on-screen UI but the one-word captions). In-world text that is part of the set is fine: the Big Chair
sign ("THE BIG CHAIR. HUNGRY SINCE 1925." / the sunrise variant), the bakery sign, the "CHAIR FLIPPER" badge, the "1987" letters.

## 1. What was copied (from s18frost, `cp -a`, symlinks kept as symlinks)
- Everything except `build/`, `out/`, `p0/` and the s18 story docs: anims, assets (s18's incl. t12_* / t14_* / t15_* / t17_* /
  t18_* GLBs and the symlinks into lake / boat2 / s7 assets: **before changing an asset that is a symlink, copy it into
  s19chair/assets and replace the link**), faces, fonts, music (`user_bg.wav`), sfx, textures, src (render.js, render_range.js,
  render_par.js, render_chunks.js, page.js, par_measure.js, par_plan.py, preview.js, shot_test.js, the voice tools, audio.py,
  `models/` = the bpy scripts of earlier videos incl. t18_*.py), web (scene.js, story/cast12/14/15/17/18.js, kit12.js, m12/*,
  m14/*, m15/*, m17/*, m18/*, rig15.js, dragons14*.js, proto/, web/test/), node_modules -> /home/user/j/shorts/lake/node_modules
  and voices -> /home/user/j/shorts/lake/voices (symlinks), package.json, .gitignore, build.sh. Empty `out/`; `build/` holds only
  the placeholder voice (below).
- docs kept (engine + refs): ENGINE.md, ENGINE_R8.md, FORMAT.md, LAKE_STYLE.md, LENS_R8.md, LOOK_R8.md, MODELS_12.md, STAGING.md
  (#18's), PARALLEL_RENDER.md, ASSETS_12/14/15/17_ref.md, shotlist_12/13/14/15/17_ref.md; NEW refs: **`docs/shotlist_18_ref.md`**
  (= s18frost/docs/shotlist.md) and **`docs/ASSETS_18_ref.md`** (= s18frost/docs/ASSETS.md). Not copied (read them in place in
  /home/user/j/shorts/s18frost/docs): SETUP_18, VOICE_18, FINAL_STEPS_18 (the 1080 par-render recipe: reuse it at the end),
  ACT_NOTES, HUNT_NOTES, story18, review*.
- Reference frame sheets of the films to match (1 frame / 4 s, 8 x 4, 180x320 each):
  `/tmp/claude-0/s/949951425115/scratchpad/s19chair/setup/ref_s18_final.jpg`, `.../setup/ref_s15_final.jpg`,
  `.../setup/ref_s13_final.jpg` (looked at: camera always on the move, characters + set readable, eyes in the upper third,
  one lower-case word caption at ~60 % height, a creeping / dangerous thing in most backgrounds).
- `lines.json`, `pauses.json`, `tags.json` = the story's (r12/s19), byte-identical.
- `build.sh`: s19 names (`out/s19_draft.mp4`, `out/s19_final.mp4`), header points at docs/VOICE_19.md; VOICE=user re-cut with
  TEMPO=1.05 (unchanged). `src/par_plan.py`: project 's19chair'.

## 2. Voice: docs/VOICE_19.md
PIPER PLACEHOLDER, 38/38 lines, `build/timing.json` total **142.316 s** (2:22), 440 words, **3.09 words/s**, pauses.json respected
(every gap checked), words = lines.json exactly; listen check 95.5 % (Piper slurs only). Run:
`LS=0.52 GAP=0.40 SENT=0.37 COMMA=0.30 python3 src/voice_draft.py`. Copy: `build/piper_backup/`.
PACE CONFLICT in the brief (2.9-3.1 w/s = 2:22-2:32 for 440 words vs a 1:55-2:05 total): the WORDS/S target won this time,
because the user's REAL reads land there: #18 142.6 s (3.09 w/s, its placeholder was 2:04), #15 141.1 s, #17 131.8 s, #13
139.6 s. Planning the shots on 2:22 gives them the durations the user's voice will give them. The faster (2:04) knobs are in
VOICE_19.md.
Tools changed for #19:
- `src/voice_draft.py`: header, NAMES (Mia, Daniel, Dad, Mom), the Whisper name prompt.
- `src/transcribe.py`: the Whisper name prompt (Big Chair, GULP, SCRAPE, THOOM, "Mia, put it back!", porch swing, bakery stool,
  mashed potatoes, dentist chair, high chairs, marching band, mailman from 1987, Chair Flipper).
- `src/voice_user.py`: the s18-only line-37 hack (`if i == 37 and k == len(rngs) - 2: g = max(g, 1.2)`) REMOVED.
- `src/cut_user_voice.py`: the s18 alias table kept (harmless) + s19 aliases (gulp / glup / gulps / gulped, scrape / scrapes /
  scraped / scrap, thoom / thooom / thum / thoomp / whoom / boom / voom / doom / thume / thoum / tume / thewm, maya / mya / mea ->
  mia); JOIN: "tho om" / "th oom" -> thoom, "whoever is" -> whoever's, "dent ist" -> dentist; "nineteen eighty-seven" -> 1987 and
  "one hundred" -> "a hundred"; a new SPLIT table ("Everyone went" -> every one (line 30), "facing the" -> face in (line 5));
  and a matcher fix: a line with a dropped / merged word no longer swallows the first word of the next line (found in the
  rehearsal: "Grab a leg!" heard as "rabbit light" made line 31 eat line 32's "THOOM."). Rehearsed: the listen transcript of the
  placeholder through cut_user_voice.py finds **38/38 lines, 0 PARTIAL, 0 NOT FOUND**; the script itself as a fake transcript
  (with "nineteen eighty-seven", "100", "whoever is") 38/38 exact.
- **Whisper can DROP sound words entirely** ("GULP." / "SCRAPE." / "THOOM."): VOICE_19.md step 4 (check the waveform, insert the
  word into tr.json at its real time, as #18 did for "CRUNCH.").
- `src/align_words.py` unchanged. `src/audio.py` unchanged (its s18 block stays; the sound part adds an s19 block; cues.js's
  stub ambience uses the s18 'f18_day' / 'f18_room' kinds).

## 3. Story files (web/story)
Originals (s18) copied to `/tmp/claude-0/s/949951425115/scratchpad/s19chair/setup/s18_story_orig/`.
- `sets.js` (from s18frost's): header rewritten for #19; NEW `LIB18` lazy imports (`street18` = THE SUNNY PASTEL TOWN: Main
  Street, sidewalks, houses + porches + fences, lamp posts, t18_swing; `rooms18` = the living room; `world18` = kitchen,
  bathroom, school hallway + lockers, street dressing (it imports LOOKS.fgold and `home` from sets.js); `truck18` / `frosty18` =
  a rig as pure functions of t: the model for the chair rigs). Not built. LIB / LIB14 / LIB15 / LIB17 unchanged (lazy / not
  called). Kept: `CAM { fov: 85 }`, buildKit, SET.lantern, fog17 (SET.billboards: the THOOM dust cloud), the r8 image fill,
  SET.desatWorld, SET.flash, home(), the sky-follows-lens boot(), reset / after, cast() = **the #18 cast layer** (cast18 ->
  cast17 -> cast15 -> cast14 -> cast12: dan with GLASSES on every face, blue hoodie, jeans, red sneakers; mia yellow T-shirt +
  overall shorts + two pigtails; dad plaid + beard; mom; the extras pboy / jog / gma (Grandma: reuse) + t1-t6 + v0-v35 + mail).
  ASSETS unchanged (the s18 setup's daytime palette).
- LOOKS (PLACEHOLDERS, luma-checked on the stub only): `fday` (the sunny town), `froom` (interiors by day), `fgold` (the
  evening porch 15-19; kept also because world18's gold18() reads it), **`fnight`** NEW (moonlight blue, NIGHT template, outdoor,
  exp 1.5, bluish sun = the moon: 20-31), **`fsun`** NEW (sunrise, warm, the sun low in the east: 32-37). `fdark` (#18's line-37
  darkness) removed. NB fnight on the stub is BRIGHT (mean luma 116-147, the white sidewalk glows): the design part should bring
  it down toward a real night (target mean >= 60, faces lit by moon / lamps).
- STUB SET (setup only, sets.js build(), unchanged from #18's setup): SET.MAP.Stub = (0, 0.12, 0); grass disc, asphalt road,
  concrete sidewalks, 8 houses, picket fences, a parked car, an oak, a bush, a hydrant. Remove it when the real sets come in.
- `stub.js` + `act1.js` (lines 0-12), `act2.js` (13-25), `act3.js` (26-37): SETUP STUBS, one shot per line (Daniel + Mia / Dad /
  Mom on some lines at SET.MAP.Stub, look per place in STUB_TABLE (s19 places), r8 sub-shot fov 85, eased orbit). Replace
  wholesale; real shots key on W(line, 'word').
- `cues.js`: stub, only ambience() (froom / fnight -> 'f18_room', fday / fsun -> 'f18_day'). No dry() / beats().
- Not changed: src/render*.js, src/page.js, src/par_measure.js, src/audio.py, src/align_words.py, scene.js, kit12.js,
  cast12/14/15/17/18.js, m12/*, m14/*, m15/*, m17/*, m18/*, rig15.js. No dev hooks were added.

## 4. Verified
- `STILLS=/tmp/claude-0/s/949951425115/scratchpad/s19chair/setup/stills SHOTS=0,2,5,8,12,15,18,20,22,26,30,33,37 FRAC=0.5 node src/render.js stills 540 960`:
  **page errors 0** (10 warnings = SwiftShader "GPU stall due to ReadPixels"); log `.../setup/stills.log`. Mean luma: 0 113.7
  (froom), 2 154.7, 5 154.0, 8 157.3, 12 158.6, 15 147.1 (fday), 18 149.1, 20 146.9 (fnight), 22 147.1, 26 121.5, 30 115.8,
  33 127.0 (fsun), 37 140.7. Contact sheet: `/tmp/claude-0/s/949951425115/scratchpad/s19chair/setup/stills_contact.jpg` (looked
  at: glasses on Daniel in every still, his hair reads black under day, night and sunrise light, faces upright, feet on the
  sidewalk, textured road / sidewalk / grass, one lower-case word caption; the stub framing is tight (Dad's head cut on 5 / 15 /
  33): a stub only, NOT the target framing; the interior lines are shot on the stub street).
- No clip render was made in setup (stills only).

## 5. Not done here (next parts)
Everything of the story: THE LIVING CHAIRS (bpy `src/models/t19_*.py` -> `assets/t19_*.glb`: bakery stool x2 with the mint-green
hero cushion, kitchen stool, red armchair, couch, porch swing on chains, park bench, school chair, high chair, dentist chair, bus
seat; each with a HINGED CUSHION LID (pivot at the seat's back edge, dark red inside); rigs as pure functions of t: creep + leg
wobble, turn toward the most tired, lid open / snap shut + squash (GULP), burp pop, waddle, climb + tip + empty into the Big Chair,
flipped = limp, shiver awake); THE BIG CHAIR (red velvet tufted armchair ~12 studs tall, lumpy cushion, shoes / trumpet bell /
mailbag corner in the seams, two round BUTTON EYES that pop out and glint, the snore breathing, lean-down wide open with Dad's hand
inside, the 180-degree tip-over + THOOM + cough-up arcs); the sets (living room, kitchen with the standing-height table, porch +
swing chains, bakery interior + sign, standing-desk classroom + class photo frame, school hallway + lockers, bathroom + lifting
toilet seat, the TOWN SQUARE (cobblestones, wooden stage + the off-colour squeaky plank, the sign, 4 streets, lamp posts, houses
whose windows light up) by night and at sunrise, the bus interior gag); props (one shoe, Dad's hat + work boot, grocery bags,
mashed potatoes plate, Mia's red ribbon, CHAIR FLIPPER badge, marching band instruments, 1987 mailbag + letters, coins); the cast
re-dress (Mia's big RED HAIR RIBBON, loose hair after line 9, the badge; Dad's work hat + work boots + bags, crumbs + lint, the
ribbon on his head; the teacher (sweater vest), the baker, the bus driver, Grandma, townspeople in pajamas + nightcaps, the 1925
marching band, the 1987 mailman, the dog) and poses (jelly-leg wobble, one-leg class photo, asleep standing face in the potatoes,
tug of war, knees buckling, the two-handed flip spin); the real looks (day >= 80, night >= 60 with faces lit); all staging + shots
(#15 + #13 + #17 + #18 grammar, frame 0 already mid-sit on the red armchair with the lid opening); the sound (SCRAPE under every
creeping chair, GULP + lid clack, BURP, snore, button plink, groan, THOOM, cough, cut thumps, the 1 s SCRAPE over black) and music;
the user's recording (docs/VOICE_19.md).
