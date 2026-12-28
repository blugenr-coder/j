# s23 setup ("Never Look Back", video #23)

Project: `/home/user/j/shorts/s23`, a fork of `/home/user/j/shorts/s22stand` (the newest engine). It has:
- the #15 cast with the face flip fix, the #17-#21 cast layers (cast21.js active) and the **#22 SAFETY LAYER cast22.js** (`fix22`:
  reach clamps, eased switches, sit gating, the R6 head clamp, groundSafe22, the qa declarations; docs/CAST_22.md, docs/QA_22.md);
- the QA probe `src/qa22.js` + `web/qa22probe.js` (docs/QA_22.md), kit12.js, the m12 .. m22 libraries;
- render_par.js, render_chunks.js, par_measure.js / par_plan.py, page.js, captions only, the voice install tools, audio.py
  (default music = the user track music/user_bg.wav).

Story: `/home/user/j/shorts/stories/r12/s23` (lines.json 37 lines / 433 words, pauses.json, tags.json). THE WORDS DO NOT CHANGE.
SCRIPT.md is `docs/SCRIPT.md` (story, sets, characters, creature + prop designs, sound note, per-line beats, clues -> payoffs);
SCRIPT.md + ELEVENLABS.txt + TITLE.md are also in `docs/story23/` (and ELEVENLABS.txt + TITLE.md in docs/). READ SCRIPT.md FULLY.
NO UI except the one-word captions (standing user rule): SCRIPT.md line 0's 'Title text "NEVER LOOK BACK"' is in the brief as a
title card: the act part decides how (in-world / the brief's title card) within the no-UI rule. In-world text that is part of the
set is fine (DON'T TURN signs, the TOWN SIGN in 36, shop signs).

## 1. What was copied (from s22stand, `cp -a`, symlinks kept as symlinks: 337 links, same as s22stand)
- Everything except `build/`, `out/` (both start empty, apart from the voice below), `p0/` (none in s22), `docs/` (only the
  engine docs + refs below) and s22's lines / pauses / tags. Copied: `.gitignore`, `anims`, `assets` (incl. t12_* .. t22_* GLBs and
  the symlinks into lake / boat2 / s7: **never write through a symlink: to change an asset write a NEW file
  assets/t23_***), `faces`, `fonts`, `music` (user_bg.wav), `sfx`, `textures`, `package.json`, `build.sh`, `src` (all tools +
  `models/` with the bpy scripts t12_* .. t22_*), `web` (scene.js, qa22probe.js, story/cast12..cast22.js, kit12.js, m12..m22,
  rig15.js, dragons14*, proto/, web/test/), `node_modules -> /home/user/j/shorts/lake/node_modules`,
  `voices -> /home/user/j/shorts/lake/voices`.
- Docs kept: ENGINE.md, ENGINE_R8.md, FORMAT.md, LAKE_STYLE.md, LENS_R8.md, LOOK_R8.md, MODELS_12.md, STAGING.md,
  PARALLEL_RENDER.md, QA_22.md, CAST_22.md, ASSETS_12/14/15/17/18/19/20/21_ref.md, shotlist_12/13/14/15/17/18/19/20/21_ref.md.
  New refs: **`docs/shotlist_22_ref.md`** (= s22stand/docs/shotlist.md), **`docs/ASSETS_22_ref.md`** (= ASSETS.md),
  **`docs/HUNT_NOTES_22_ref.md`** (= HUNT_NOTES.md: what was found + fixed in #22), `docs/FINAL_STEPS_22_ref.md` (the 1080
  par-render recipe: reuse it at the end), `docs/ACT_NOTES_22_ref.md` (how the #22 acts shared init / per-frame resets).
- Not copied (read in place in /home/user/j/shorts/s22stand/docs): SETUP_22, VOICE_22, SCRIPT.md / story22, review*.
  The quality audit to read: /home/user/j/shorts/strategy/BUG_AUDIT_19_21.md.
- The s22 story files (act1-3, cues, stub, sets) are in `/tmp/claude-0/s/949951425115/scratchpad/s23/setup/s22_story_orig/`;
  the originals are still in s22stand.
- Reference frame sheets (1 frame / 4 s, 180x320 tiles) in `/tmp/claude-0/s/949951425115/scratchpad/s23/setup/`:
  **`ref_s22_final.jpg`** (new, looked at), `ref_s21_final.jpg`, `ref_s15_final.jpg`, `ref_s13_final.jpg` (copied from s22's setup).

## 2. Renames and tools
- `build.sh`: s23 header, `out/s23_draft.mp4` / `out/s23_final.mp4`, docs/VOICE_23.md; VOICE=draft (`LS=0.52 GAP=0.40 SENT=0.37
  COMMA=0.30 python3 src/voice_draft.py`) and VOICE=user (TEMPO=1.05 voice_user.py + align_words) as #22. `bash -n` ok.
- `src/par_plan.py`: project 's23'.
- `src/voice_draft.py`: #23 header, NAMES (Mia, Daniel, Zoe, Peter, Pike, Mr, Mom, Grandpa, Parrot, Bakery), the #23 Whisper name
  prompt, "Mr." never a sentence end (sentences() and kind()), ALL-CAPS contractions as one word ("DON'T" -> "don't"), NEW step 6b
  (a 0 s word inside a real gap takes the gap). docs/VOICE_23.md.
- `src/transcribe.py`: the #23 Whisper name prompt.
- `src/cut_user_voice.py`: the s18-s22 alias tables kept + an s23 alias table and s23 JOINs (docs/VOICE_23.md step 5; incl. the
  "DON" + "'T" split found in the rehearsal).
- Unchanged: `src/voice_user.py`, `src/align_words.py`, `src/audio.py`, `src/render*.js`, `src/page.js`, `src/par_measure.js`,
  `src/qa22.js`, web/scene.js, web/qa22probe.js, kit12.js, cast12..cast22.js, m12..m22/*, rig15.js, web/test/*.

## 3. Voice: docs/VOICE_23.md
A **PIPER PLACEHOLDER**, made exactly as #22: `build/voice.wav` (134.56 s) + `build/timing.json` (total 135.16 s), 37/37 lines
`src: 'piper'`, 433 words == lines.json word for word; copy in `build/piper_backup/`. Listen check 97.2 %. Install rehearsal on the
placeholder's own transcript: 37/37 lines cut, 0 partial; voice_user + align_words -> 37/37 user lines, words == lines.json.
EVERY camera key / action / cue must be keyed with W(line, 'word'): the timing will move when the user's voice comes in.

## 4. Story files (web/story)
- **`sets.js`** (from s22stand's):
  - header rewritten for #23 (what is kept, what to reuse, the cast to-do);
  - NEW lazy `LIB22` (m22/world22, town22, longman22: not built, not imported at boot). LIB / LIB14 / LIB15 / LIB17-LIB21 unchanged
    (lazy, not called). sets.js never used world22 directly (the #22 acts built it): with the act stubs, nothing of the #22 story
    is built any more. REUSE: LIB18 (street18 houses / lamp posts), LIB19 (town19 square, rooms19 bakery, world19 bedroom /
    kitchen), LIB20 (square20), LIB21 (street21 houses, world21: t17_bakery with its STRIPED AWNING, the church), LIB22 (world22
    square / rooftops; longman22 = a model for a word-keyed creature rig). Crowd extras: cast14 TOWN + VILLAGERS v0-v35, cast17-21.
  - kept: `CAM { fov: 85, tail: 1.7 }`, buildKit, SET.lantern, fog17 (puff layers: the dust puffs of 20), the r8 image fill,
    SET.desatWorld, SET.flash, home(), the sky-follows-lens boot() + stub floors + groundAuto22, reset / after / postPose
    (cast22's head clamp + arm net), cast() = cast21 + fix22.
  - `CAPCFG.keep` = Daniel, Mia, Zoe, Peter, Mr, Pike, Mom, Grandpa, Parrot, Bakery, Street, I / I'm / I'd / I'll / I've. A kept
    word keeps the SCRIPT's case ("Parrot" in 0/35/36, "parrot" elsewhere). Seen in the stills: "Peter", "Grandpa", "Pike"
    capitalised, every other caption lower case.
  - **LOOKS** (PLACEHOLDERS, luma-checked on the stub only): `fdusk` (the dusk: 0-17, 34, 36), NEW `fsunset` (the crossing at
    sunset: 18-33), `fday` (daylight 35), `froom` (the bedroom window 8-9). fnight / fdawn / fgold kept for the libraries + tests.
    The design part makes the real orange + purple dusk with warm windows, the sunset, the daylight.
  - ASSETS unchanged. STUB SET unchanged (SET.MAP.Stub = (0, 0.12, 0): grass, a COBBLESTONE road, sidewalks, 8 houses, fences, a
    car, an oak, a bush, a hydrant; registered as floors in boot()). Remove it when the real sets come in.
- **`stub.js` + `act1.js` (lines 0-11), `act2.js` (12-24), `act3.js` (25-36)** are SETUP STUBS: one shot per line (Daniel, + Mia /
  Grandpa (gpa) / the baker on some lines) at SET.MAP.Stub, the look per line from STUB_TABLE, r8 sub-shot, fov 85, eased orbit.
  Replace them wholesale; real shots key on W(line, 'word').
- **`cues.js`**: a stub with only ambience() (fdusk / fsunset -> 'c22_dusk', fday -> 'c22_day', froom -> 'c22_room'); no dry() /
  beats(). NB `src/audio.py` still runs s22's `s22_finish()` in the mix (the user's track gated by the 'stand22' schedule event,
  which this stub never sends). The sound part must replace it with an s23 block (SCRIPT.md sound note) before any mix. Not run.

## 5. Verified
- `STILLS=/tmp/claude-0/s/949951425115/scratchpad/s23/setup/stills SHOTS=0,2,4,8,12,13,18,24,27,33,35,36 FRAC=0.5 node src/render.js stills 540 960`
  - **page errors 0**; 14 warnings (cast-layer height logs + SwiftShader "GPU stall due to ReadPixels"). Log: `.../setup/stills.log`.
  - Mean luma: 0 138.1, 2 131.7, 4 133.7, 8 158.8 (froom), 12 131.8, 13 138.9, 18 134.7 (fsunset), 24 132.3, 27 136.0, 33 138.1,
    35 170.0 (fday), 36 134.7.
  - Contact sheet `/tmp/claude-0/s/949951425115/scratchpad/s23/setup/stills_contact.jpg` (looked at): glasses on Daniel in every
    still, blue hoodie, hair dark; faces upright; feet on the sidewalk; textured cobbles / sidewalk; one-word captions.
  - Seen in the stub stills (the stub framing is NOT the target): tight framing, Mia cut by the right edge in 33; fsunset reads
    close to fdusk (same 'dusk' sky dome); froom on the outdoor stub shows a day sky. All for the design / act parts.
- `LINES=0-1 node src/qa22.js` -> QA22 0.00-6.64 s (frames 0-198), step 0.25 s, 25 probes, fix22 on, **page errors 0, FLAGGED 0**
  (build/qa22/0.00_6.64/qa.json; log `.../setup/qa_0_1.log`).
- No clip render was made in setup (stills + probe only).

## 6. Not done here (next parts)
Everything of the story (SCRIPT.md + the brief):
- **Creatures** (bpy `src/models/t23_*.py` -> `assets/t23_*.glb`, word-keyed rigs as pure functions of t): THE PARROT (blocky
  giant macaw bigger than a bus: red body, green wings, yellow tail blocks, black curved beak, white face patch, black block eyes,
  four thick grey talons; perch, head tilt + eye narrow, beak open, dive, talon strike + grab + climb carrying, land, tangled in the
  net with one claw through, open reaching claw, burst out + fly with Daniel on a claw, perch on a low roof, idle call) and THE
  WORM (chalk-white segmented, 1.5x the parrot when risen, no eyes, round mouth ringed with blocky teeth; rise out of the hole,
  mouth open, lunge, snap on air, sink). Up close they must read as creatures (shape + surface detail), not pipes / blobs.
- **Sets**: the SQUARE + CHURCH (steeple + twig NEST, red DON'T TURN signs with the crossed-out parrot, the painted TOWN SIGN
  "WHEN THE PARROT CALLS YOUR NAME, TURN AROUND AND WAVE"), BAKERY STREET (hero: houses downhill, warm windows, bakery + striped
  awning + big window, red mailbox, round iron DRAIN COVERS every few metres, the church visible up the street, two facing
  rooftops for the net; dusk / sunset / daylight-with-bars variants), Daniel's bedroom window, the NEST interior (solid blankets,
  loaves, no eggs / rocks). Textured ground everywhere; rooms dressed.
- **Props**: drain cover (closed / ajar crescent / open slid aside), the rigid rope-block net (strung, dropped, lifted at one edge),
  the briefcase (spins), Zoe's pink backpack, Mia's small yellow shoe (in Daniel's hoodie pocket), Mom's bread bag, loaves + the
  baker's biggest loaf, the iron bars (35), the neck brace.
- **Cast**: Grandpa's neck brace + cane, Mr. Pike, Zoe, the baker's apron, Mom's bread bag, Mia's bunny + missing shoe (13 on),
  townsfolk with brooms, robot walk, held-around-the-torso pose, Daniel hanging from the claw, the nest sitters.
- **Effects**: sparks + CLANG (0, 10, 13), the speech bubbles flowing down from the steeple ("Peter!", "Zoe! Dinner!", "Mia!
  Cookies!", "Daniel! Help!", "Daniel!"), sound-wave lines up to the steeple (6), cobble tremble + dust puffs (20), the 0.3-0.5 s
  flash-cuts (28, 30), the overhead replay of shot 0 (34), the title "NEVER LOOK BACK" (0).
- **Looks**: the real dusk / sunset (>= 60) and daylight (>= 80); Daniel's hair dark under every one.
- **Shots**: all staging in the #22 + #21 + #15 + #13 grammar (docs/shotlist_*_ref.md); frame 0 mid-action (Mr. Pike half-turned,
  the parrot already diving, his front foot over the ajar cover, his wife small in the bakery window).
- **Sound**: an s23 block in audio.py replacing s22_finish + the cues (SCRIPT.md sound note), every cue on a word.
