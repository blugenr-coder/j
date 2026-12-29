# s24 setup ("Get To The Bank", video #24)

Project: `/home/user/j/shorts/s24`, a fork of `/home/user/j/shorts/s23` (the newest engine). It has:
- the cast layers up to **cast23.js** on top of **cast22.js** (`fix22`: reach clamps, eased switches, sit gating, the R6 head clamp,
  groundSafe22, the qa declarations; docs/CAST_22.md, docs/CAST_23.md, docs/QA_22.md);
- the QA probe `src/qa22.js` + `web/qa22probe.js` (docs/QA_22.md), kit12.js, the m12 .. m23 libraries;
- render_par.js, render_chunks.js, par_measure.js / par_plan.py, page.js, captions only, the voice install tools, audio.py
  (default music = the user track music/user_bg.wav).

Story: `/home/user/j/shorts/stories/r12/s24` (lines.json 38 lines / 436 words, pauses.json, tags.json). THE WORDS DO NOT CHANGE.
SCRIPT.md is `docs/SCRIPT.md` (story, sets, characters, designs, sound note, per-line beats, clues -> payoffs); SCRIPT.md +
ELEVENLABS.txt + TITLE.md are in `docs/` and `docs/story24/`. READ SCRIPT.md FULLY.
NO UI except the one-word captions. The title "GET TO THE BANK" (line 0) must be in-world or follow the brief within that rule;
in-world set text is fine (shop signs, the TOWN SIGN "NOBODY POLISHES THE BANK DOOR" in 37).

## 1. What was copied (from s23; symlinks kept as symlinks: 337 links, same as s23, 0 broken)
- Everything except `build/`, `out/` (both start empty, apart from the voice below), `p0/` (none in s23) and `.git`. Copied:
  `.gitignore`, `anims`, `assets` (incl. t12_* .. t23_* GLBs and the symlinks into lake / boat2 / s7: **never write through a
  symlink: to change an asset write a NEW file assets/t24_***), `faces`, `fonts`, `music` (user_bg.wav), `sfx`, `textures`,
  `package.json`, `build.sh`, `src` (all tools + `models/` with the bpy scripts up to t23_*), `web` (scene.js, qa22probe.js,
  story/cast12..cast23.js, kit12.js, m12..m23, rig15.js, dragons14*, proto/, web/test/), `node_modules -> /home/user/j/shorts/lake/node_modules`,
  `voices -> /home/user/j/shorts/lake/voices`. (NB a plain `tar` copy turns these links into files in this sandbox: they were
  re-created with os.symlink from the s23 originals; the tree was diffed equal to s23.)
- Docs kept: ENGINE.md, ENGINE_R8.md, FORMAT.md, LAKE_STYLE.md, LENS_R8.md, LOOK_R8.md, MODELS_12.md, PARALLEL_RENDER.md,
  QA_22.md, CAST_22.md, CAST_23.md, ASSETS_12..22_ref.md, shotlist_12..22_ref.md, HUNT_NOTES_22_ref.md, STAGING_22_ref.md,
  ACT_NOTES_22_ref.md, FINAL_STEPS_22_ref.md.
  New refs from s23: **`docs/shotlist_23_ref.md`** (= s23/docs/shotlist.md), **`docs/ASSETS_23_ref.md`** (= ASSETS.md),
  **`docs/HUNT_NOTES_23_ref.md`** (= HUNT_NOTES.md: what was found + fixed in #23), `docs/STAGING_23_ref.md`,
  `docs/ACT_NOTES_23_ref.md` (how the #23 acts shared world / creature build), `docs/FINAL_STEPS_23_ref.md` (the 1080 par-render
  recipe: reuse it at the end), `docs/VOICE_23_ref.md` (the voice tools).
- Not copied (read in place in /home/user/j/shorts/s23/docs): SETUP_23, VOICE_23_INSTALLED, the s23 SCRIPT / story23, design23,
  review*. The quality audit to read: /home/user/j/shorts/strategy/BUG_AUDIT_19_21.md (+ HUNT_NOTES_22_ref / HUNT_NOTES_23_ref).
- The s23 story files (act1-3, cues, stub, sets) are in `/tmp/claude-0/s/949951425115/scratchpad/s24/setup/s23_story_orig/`;
  the originals are still in s23.
- Reference frame sheets (1 frame / 4 s, 180x320 tiles) in `/tmp/claude-0/s/949951425115/scratchpad/s24/setup/`:
  **`ref_s23_final.jpg`** (new, looked at), `ref_s22_final.jpg`, `ref_s15_final.jpg`, `ref_s13_final.jpg` (copied from s23's setup).

## 2. Renames and tools
- `build.sh`: s24 header, `out/s24_draft.mp4` / `out/s24_final.mp4`. `bash -n` ok. `VOICE=draft` now REFUSES while
  docs/VOICE_24_INSTALLED.md exists (it would overwrite the user's voice with Piper); `VOICE=user` re-runs the same install and
  now also runs widen_words.py (as installed). Neither is needed.
- `src/par_plan.py`: project 's24'.
- `src/cut_user_voice.py`: the s18-s23 alias tables kept + an **s24 alias table** (Platt / Dove / Mrs / Ram spellings, haircut,
  ice cream, barber, bakery, boulders, squeaky, canvas, sniff, snort, dullest, polishes, banana, skids, rumbling, wool,
  headphones, awning; "rams" / "flat" / "rule" left as their own words) and **s24 JOINs** (hair cut, head phones, mountain is,
  dull est, bar ber, ba nana, can vas).
- Unchanged: `src/voice_user.py`, `src/align_words.py`, `src/widen_words.py`, `src/audio.py`, `src/render*.js`, `src/page.js`,
  `src/par_measure.js`, `src/qa22.js`, web/scene.js, web/qa22probe.js, kit12.js, cast12..cast23.js, m12..m23/*, rig15.js, web/test/*.
  (src/voice_draft.py / transcribe.py still carry the #23 name prompts: irrelevant, the voice is the user's.)

## 3. Voice: docs/VOICE_24_INSTALLED.md
**THE USER'S REAL RECORDING is installed** (no Piper): /home/user/j/shorts/voice_in/s24/src.wav + tr.json -> build/user/ ->
cut_user_voice.py (**lines 38**, partial.json **{}**) -> `TEMPO=1.05 voice_user.py` (38 user lines, 0 placeholder) -> build/voice.wav
+ build/timing.json -> align_words.py (aligned 38) -> widen_words.py.
build/timing.json **total 125.133 s** (voice.wav 124.31 s), 436 words == lines.json word for word, all `src: 'user'`, no overlaps,
**shortest word 0.085 s** (line 33 "The"): no word < 0.08 s. NEVER touch build/voice.wav or build/timing.json.
EVERY camera key / action / cue keys on W(line, 'word').

## 4. Story files (web/story)
- **`sets.js`** (from s23's):
  - header rewritten for #24 (what is kept, what to reuse, the cast to-do);
  - NEW lazy `LIB23` (m23/world23, town23, creature23, parrot23, worm23, contact23: not built, not imported at boot). LIB / LIB14 /
    LIB15 / LIB17-LIB22 unchanged (lazy, not called). sets.js never built world23 / creature23 itself (the #23 acts did): with
    the act stubs nothing of the #23 story is built. REUSE: LIB21 street21 / world21 (t17_bakery + STRIPED AWNING), LIB23 town23 /
    world23 (Bakery Street dusk houses, warm windows), LIB18 truck18 (truck base?), creature23 (the GLB creature rig pattern for
    the RAM). Crowd extras: cast14 TOWN + VILLAGERS v0-v35, cast17-23 extras.
  - kept: `CAM { fov: 85, tail: 1.7 }`, buildKit, SET.lantern, fog17 (puff layers: the gate dust burst), the r8 image fill,
    SET.desatWorld, SET.flash, home(), the sky-follows-lens boot() + stub floors + groundAuto22, reset / after / postPose
    (cast22's head clamp + arm net), cast() = cast21 + fix22 + cast23 (its #23 dressing only on request).
  - `CAPCFG.keep` = Daniel, Mia, Mrs, Dove, Mr, Platt, Dad, Ram, Main, Street, I / I'm / I'd / I'll / I've. Seen in the stills:
    "Mrs" capitalised, every other caption lower case.
  - **LOOKS** (PLACEHOLDERS = the s23 values, luma-checked on the stub only): `fdusk` (most of the film), `fnight` (8 "until
    dark"), `fday` (35 the ledge, 36 the painting). fdawn / fgold / fsunset / froom kept for the libraries + tests. The design
    part makes the real orange + purple dusk over the mountain.
  - ASSETS unchanged. STUB SET unchanged (SET.MAP.Stub = (0, 0.12, 0): grass, a COBBLESTONE road, sidewalks, 8 houses, fences, a
    car, an oak, a bush, a hydrant; registered as floors in boot()). Remove it when the real sets come in.
- **`stub.js` + `act1.js` (lines 0-12), `act2.js` (13-25), `act3.js` (26-37)** are SETUP STUBS: one shot per line (Daniel, + Mia /
  Mom / Dad on some lines) at SET.MAP.Stub, the look per line from STUB_TABLE, r8 sub-shot, fov 85, eased orbit. Replace them
  wholesale; real shots key on W(line, 'word').
- **`cues.js`**: a stub with only ambience() (fday -> 'c23_day', everything else -> 'c23_street'); no dry() / beats(). NB
  `src/audio.py` still runs s23's `s23_finish()` in the mix (a no-op without s23's 'look23' event). The sound part replaces it
  with an s24 block (SCRIPT.md sound note: hoof drums, gate bleat-roar, BOOM gong, music cut 26, drone, THWUMP + silence, piano
  34-35, earbud tinny music). No mix was run.

## 5. Verified
- `STILLS=/tmp/claude-0/s/949951425115/scratchpad/s24/setup/stills SHOTS=0,2,8,9,14,22,26,31,35,36,37 FRAC=0.5 node src/render.js stills 540 960`
  - **page errors 0**; 15 warnings (cast-layer height logs + SwiftShader "GPU stall due to ReadPixels"). Log `.../setup/stills.log`.
  - Mean luma: 0 91.7 (see below), 2 127.8, 8 121.1 (fnight), 9 124.3, 14 140.5, 22 128.2, 26 137.8, 31 139.5, 35 168.9 (fday),
    36 162.2 (fday), 37 139.6.
  - Contact sheet `/tmp/claude-0/s/949951425115/scratchpad/s24/setup/stills_contact.jpg` (looked at): glasses on Daniel in every
    still, blue hoodie, hair dark; faces upright; one-word captions ("mountain", "sister", "angry", "out", "yank", "polishes").
  - **Seen: shot 0 as the FIRST grab of a fresh page had its sidewalk / road black (textures not yet loaded: the known s18
    first-grab race noted in src/page.js).** Re-rendered `SHOTS=1,0,3` (`.../setup/stills2/`, contact `stills2_contact.jpg`,
    looked at): shot 0 as a later grab is fully textured, page errors 0. Stills batches should not rely on the first grab
    (put a throwaway shot first) until page.js waits for textures; video renders were not checked for it here.
  - Stub framing is NOT the target (tight, centred, Dad's head near the right edge in 9 / 22).
- `LINES=0-1 node src/qa22.js` -> QA22 0.00-8.77 s (frames 0-262), step 0.25 s, 33 probes, fix22 on, **page errors 0, FLAGGED 0**
  (build/qa22/0.00_8.77/qa.json; log `.../setup/qa_0_1.log`).
- No clip render was made in setup (stills + probe only).

## 6. Not done here (next parts)
Everything of the story (SCRIPT.md + the brief):
- **THE RAM** (bpy `src/models/t24_*.py` -> `assets/t24_*.glb`, word-keyed rig, pure functions of t): blocky giant bighorn bigger
  than a bus, chunky off-white wool blocks, grey legs, boulder black hooves, long grey face, yellow eyes with HORIZONTAL pupils, two
  huge curled ridged brown horns; never looks at people (eyes on the door). Actions: charge / gallop head LOWERED, horn-hook flip +
  carry a rider, headbutt the door (BOOM + new dent; repeated-butts loop for 8), turn + bound up the mountain, burst through the
  gate + bleat-roar, stomp (the book), skid stop + hoof sparks, sniff / snort nose on the canvas, slow calm walk home, glance down /
  yawn / lie down (37). Must read as a creature up close.
- **Sets**: MAIN STREET (straight cobbled slope, gate -> library (window + nook) -> barber (spinning pole) -> bakery (bread) ->
  crushed ice-cream truck -> bank; two-storey shops; mountain; the overhead line for 12), THE BANK (stone, columns, four steps, the
  ROUND STEEL DOOR (bolts, horn dents, spoked wheel; SUBTLE reflection, a dark warped Ram shape only in wides, no glints before
  26), striped AWNING panel + rope latch, ALLEY + flat boxes, dull-brown door variant), MOUNTAIN GATE (double gate, stone wall,
  zig-zag path, burst-open), THE LEDGE (daylight), TOWN SIGN "NOBODY POLISHES THE BANK DOOR". Textured ground everywhere.
- **Cast**: Mrs. Dove (lilac coat, grey bun, grocery bags + banana; sprint + drop bags, cling to the Ram's back, sit cross-legged
  eating the banana), Mr. Platt (thin, grey suit, droopy tie, solid comb-over, white earbuds, grey rag, key ring; wipe circles,
  turn the wheel, paint with a roller), the half-haircut man (rigid barber cape, running), Mia's big pink headphones + red book,
  Dad's arm-in-the-gap pose + bank-window insert, the downhill crowd (no contact).
- **Props / effects**: grocery bags + banana, rag, key ring, earbuds, red book (stomped flat), the crushed pastel ice-cream truck
  (horn dent, chrome side panel) + its shiny pre-crush variant (28), the awning drop (THWUMP), paint roller, box pile, falling
  library books, bouncing pebbles + rumble shake, gate dust burst, the BOOM + dent, hoof sparks, the Ram's shadow, the REFLECTION
  shot (26-27), the 0.3 s flash cuts (28-29), the top-down line diagram, the Second Look replay of shot 0 from behind the horns (34),
  the title "GET TO THE BANK" (0).
- **Looks**: the real orange + purple dusk (>= 60), night cut-in (>= 60), daylight (>= 80); Daniel's hair dark under every one.
- **Shots**: the #23 + #22 + #15 + #13 grammar (docs/shotlist_*_ref.md); frame 0 mid-action (Mrs. Dove mid-sprint dropping her
  bags ~ten steps from the door, people hauling the door shut, the Ram behind her head LOWERED, the tiny warped reflection);
  line 24 repeats that framing, line 34 replays it from behind the Ram.
- **Sound**: an s24 block in audio.py replacing s23_finish + the cues (SCRIPT.md sound note), every cue on a word.
