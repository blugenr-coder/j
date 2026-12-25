# s18frost setup ("Don't Move When The Music Stops", video #18)

Project: `/home/user/j/shorts/s18frost`, a fork of `/home/user/j/shorts/s17hark` (the newest engine: the #15 cast with the face
flip fix, kit12.js, the m12 / m14 / m15 / m17 libraries, render_par.js with PAR_WARM, page.js idle wait, render_chunks.js,
par_measure.js / par_plan.py, captions only). Story: `/home/user/j/shorts/stories/r12/s18` (lines.json 38 lines / 440 words,
pauses.json, tags.json): THE WORDS DO NOT CHANGE. SCRIPT.md (story, sets, characters, the MR. FROSTY build notes, sound design
note, per-line beats, planted details -> payoffs) is `docs/SCRIPT.md`; SCRIPT.md + ELEVENLABS.txt + TITLE.md also in
`docs/story18/`. READ SCRIPT.md FULLY before building anything.
NOTE: SCRIPT.md line 0 asks for "Title text" and line 4 mentions an "ALWAYS PARKS FIRST" label: BOTH ARE OFF (standing user rule:
no on-screen UI but the one-word captions). In-world text that is part of the set is fine: "MR. FROSTY" on the truck, the
"BEST STATUE" plaques, the hopscotch numbers 1-8.

## 1. What was copied (from s17hark, `cp -a`, symlinks kept as symlinks)
- Everything except `build/`, `out/`, `p0/`, `docs/` (and `__pycache__`): anims, assets (s17's incl. t12_* / t14_* / t15_* / t17_*
  GLBs and the 335 symlinks into lake / boat2 / s7 assets: **before changing an asset that is a symlink, copy it into
  s18frost/assets and replace the link**; no broken links), faces, fonts, music (`user_bg.wav`), sfx, textures (asphalt / concrete
  / grass / cobble / bark), src (render.js, render_range.js, render_par.js (PAR_WARM), render_chunks.js, page.js (idle wait),
  par_measure.js, par_plan.py, preview.js, shot_test.js, the voice tools, audio.py, `models/` = the bpy scripts of earlier videos
  incl. t17_*.py), web (scene.js engine (captions-only switch from #16), story/cast12/14/15/17.js, kit12.js, m12/*, m14/*, m15/*,
  m17/*, rig15.js, dragons14*.js, proto/, web/test/), node_modules -> /home/user/j/shorts/lake/node_modules and voices ->
  /home/user/j/shorts/lake/voices (symlinks), package.json, .gitignore, build.sh. Empty `build/` (now holds the placeholder
  voice), empty `out/`.
- docs kept (engine): ENGINE.md, ENGINE_R8.md, FORMAT.md, LAKE_STYLE.md, LENS_R8.md, LOOK_R8.md, MODELS_12.md,
  PARALLEL_RENDER.md, ASSETS_12_ref.md, ASSETS_14_ref.md, ASSETS_15_ref.md, shotlist_12_ref.md, shotlist_13_ref.md,
  shotlist_14_ref.md, shotlist_15_ref.md; NEW refs: **`docs/shotlist_17_ref.md`** (= s17hark/docs/shotlist.md) and
  `docs/ASSETS_17_ref.md` (= s17hark/docs/ASSETS.md). Not copied (read them in place in /home/user/j/shorts/s17hark/docs):
  SETUP_17, VOICE_17, FINAL_STEPS_17 (the 1080 par-render recipe: reuse it at the end), STAGING, ACT_NOTES, HUNT_NOTES, story17,
  review*.
- Reference frame sheets of the films to match (1 frame / 4 s, 8 x 4):
  `/tmp/claude-0/s/949951425115/scratchpad/s18frost/setup/ref_s15_final.jpg`, `.../setup/ref_s13_final.jpg`,
  `.../setup/ref_s17_final.jpg` (looked at: camera always on the move, characters + set readable, eyes in the upper third,
  one lower-case word caption at ~60 % height).
- `lines.json`, `pauses.json`, `tags.json` = the story's (r12/s18), byte-identical.
- `build.sh`: s18 names (`out/s18_draft.mp4`, `out/s18_final.mp4`), header points at docs/VOICE_18.md; VOICE=user re-cut with
  TEMPO=1.05 (unchanged). `src/par_plan.py`: project 's18frost'.

## 2. Voice: docs/VOICE_18.md
PIPER PLACEHOLDER, 38/38 lines, `build/timing.json` total **123.656 s** (engine timeline **124.04 s** = 2:04), 440 words,
3.58 words/s, pauses.json respected, words = lines.json exactly; listen check 95.3 % (Piper slurs only; the shouted "PLUG!" of
lines 9 / 10 sounds like "plaid": a placeholder flaw). Run: `LS=0.45 GAP=0.24 SENT=0.25 COMMA=0.27 python3 src/voice_draft.py`.
PACE CONFLICT in the brief (2.9-3.1 w/s = 2:22-2:32 for 440 words vs a 1:55-2:05 total): the TOTAL won (as #17), since SCRIPT.md
targets 1:55-2:05 for the user's read + 5 % and that is where the user's real voice will land. Slower re-pace command in
VOICE_18.md. Copy of the placeholder: `build/piper_backup/`.
Tools changed for #18: `src/voice_draft.py` (header, NAMES, Whisper prompt), `src/transcribe.py` (Whisper prompt),
`src/cut_user_voice.py` (s18 alias table: it's -> its, smoothy, sprinkels, grandmother / granma, hubscotch / hopscotsch,
paperboys; the s17 hic / hark aliases and the s15 too -> two rule removed (no such words in #18); NEW: hyphenated Whisper
words split like the script's, and a JOIN table that merges "hop scotch" / "seat belt" / "eye brows" / "grand ma" / "paper boy"
back into one word). Rehearsed: the listen transcript of the placeholder through cut_user_voice.py finds 38/38 lines (3 PARTIAL
on Piper slurs). `src/align_words.py` unchanged (re-run on the placeholder: identical output).

## 3. Story files (web/story)
- `sets.js` (from s17hark's, the #17 story sets stripped; original copied to
  `/tmp/claude-0/s/949951425115/scratchpad/s18frost/setup/s17_story_orig/`):
  - NOT built any more: m17/street17 (night street), room17 (bedroom), world17 (kitchen / hall / cans / cat / dust), hark17 (the
    Hark). They stay importable as `LIB17.street17()` etc. (lazy imports); `LIB15.world15() / road15() / rig15()` likewise (the
    #15 sunny town library). LIB (#12) / LIB14 (#14) unchanged. **hark17.js is the model for the truck rig** (pose as a pure
    function of t); world17's kitchen tiles / room17 are the interior cribs (with s13's).
  - Kept and installed: `CAM { fov: 85 }`, `buildKit` (kit12), `SET.lantern`, `fog17` (SET.breath / SET.billboards / SET.puffTex:
    use the billboard layer for sprinkle puffs, sprinkler mist, the cone's frost puff), the r8 image fill per look, SET.desatWorld
    (+ `SET.desat[materialName] = 1` to keep the truck pink / cherry red / plug yellow at full colour), SET.flash, home(), the
    sky-follows-lens boot(), reset / after (the Hark hide removed).
  - ASSETS trimmed to a daytime palette: the lake kit (houses a-d, trees, bushes, street props incl. st_picket_fence, st_hedge,
    st_gate, st_bicycle, st_hydrant, st_lamp_classic, st_postbox, st_trashcan, st_stopsign), t15_cottage_a-d, t17_car_a-c (the
    scale reference: MR. FROSTY ~1.5x a car tall), t17_trashcan, the interior kits (gd_upstairs, bed, in_* , cw_kitchen_room,
    bt2_kitchen_counter / table, cw_fridge, cw_kitchen_chair). No longer loaded: the #17 town / Hark / props GLBs, TOWN_ASSETS,
    PROPS14_ASSETS, the #12 village models (add back by name when a set needs one).
  - LOOKS (PLACEHOLDERS, luma-checked on the stub only): `fday` (the sunny pastel street), `froom` (the house / school by day),
    `fgold` (golden hour, 33-36), `fdark` (37: the cherry light in darkness; no moon). The #17 night looks are gone.
  - surface(): placeholder by stub z (road / sidewalks 'stone', the rest 'grass').
  - Cast: `cast()` unchanged = **the #17 cast layer** (cast17 -> cast15 -> cast14 -> cast12): dan (av2_daniel, GLASSES on every
    face, blue hoodie), mia (av2_sophie x 0.76, #17's yellow dotted pajamas + chestnut hair + TWO PIGTAILS with pink ties: re-dress
    as a yellow T-shirt + skirt / overalls), dad (av2_dad: #17's red-black FLANNEL + dark beard: the #18 plaid + brown beard
    almost for free; half-shave, white cap + pink apron = new), mom, 'mail' (cast17's mailman, av_crowd_19: a paperboy candidate
    (striped tee, satchel, red backwards cap = new)), EXTRAS cast14 TOWN t1-t6 + VILLAGERS v0..v35. Known #17 leftovers for the
    cast part: **everybody is in SOCKS by default** (#17: no shoes) -> #18 is outdoors by day: sneakers on (SET.shoes(id, true)
    per frame, or a cast18 default); cast17's `SET.gy` reads SET.MAP.Street / Bedroom / Kitchen (absent -> 0) + SET.FLOORS: the
    s18 sets must register raised floors with `SET.addFloor(mesh)` or override SET.gy in boot() (cast() runs after build()).
    The #17 face set ('hic', 'puff', 'huge', 'relief', 'whisper', ...) and pose helpers (SET.freeze, SET.tiptoe, SET.piggyRun,
    SET.run, SET.leap, SET.mantle, SET.kneel, SET.hands ...) are all available: SET.freeze + a one-leg variant are the start of
    the frozen poses. #16 crowd extras: /home/user/j/shorts/s16hug (copy, never edit).
  - STUB SET (setup only, sets.js build()): SET.MAP.Stub = (0, 0.12, 0) (Daniel's feet on the near sidewalk); a grass disc r 90
    (grass_col), an asphalt road z -1.5..-9.5 (asphalt_col), two concrete sidewalks 0.12 high (concrete_col), 8 houses on the far
    side (lake house_a-d alternating with t15_cottage_a-d), 6 picket fences, a parked t17_car_a, an oak, a bush, a hydrant.
    Remove it all when the real sets come in.
- `stub.js` + `act1.js` (lines 0-12), `act2.js` (13-25), `act3.js` (26-37): SETUP STUBS, one shot per line (Daniel + Mia / Dad /
  Mom on some lines at SET.MAP.Stub, look per place in STUB_TABLE, r8 sub-shot fov 85, eased orbit). Replace wholesale; real
  shots key on W(line, 'word').
- `cues.js`: stub, only ambience() (froom -> s14 'room_day', everything else -> 'm_day': the street by day, birds; NB the sound
  part makes the s18 beds: birds OFF in every silence, the jingle, the hard music cuts, the light's whir, SHHK-PLONK). No dry() /
  beats(). `src/audio.py` unchanged (its s17 block stays: harmless, the sound part adds an s18 block).
- Not changed: src/render*.js, src/page.js, src/par_measure.js, src/audio.py, src/voice_user.py, src/align_words.py, scene.js,
  kit12.js, cast12/14/15/17.js, m12/*, m14/*, m15/*, m17/*, rig15.js.

## 4. Verified
- `STILLS=/tmp/claude-0/s/949951425115/scratchpad/s18frost/setup/stills SHOTS=0,3,6,9,12,18,24,30,33,37 FRAC=0.5 node src/render.js stills 540 960`:
  **page errors 0** (9 warnings = SwiftShader "GPU stall due to ReadPixels"). Mean luma: 0 109.4, 3 158.8, 6 155.0 (froom), 9 155.9,
  12 147.6, 18 141.2, 24 160.9, 30 148.1, 33 131.8 (fgold), 37 154.9 (all >= 80). Contact sheet:
  `/tmp/claude-0/s/949951425115/scratchpad/s18frost/setup/stills_contact.jpg` (looked at: glasses on Daniel in every still, faces
  upright, feet on the sidewalk, textured road / sidewalk / grass, captions one word lower case; the froom lines are shot on the
  stub street, the stub has no interiors; fdark is not exercised by the stub table: line 37 uses fday).
- `T0=12 T1=16 node src/render_range.js video 360 640 24` -> build/preview.mp4 (video + audio 4.0 s, 96 frames), page errors 0,
  total timeline 124.04 s. Copy `/tmp/claude-0/s/949951425115/scratchpad/s18frost/setup/clip_12_16.mp4`, frames
  `.../setup/clip_frames.jpg` (captions "scooped / from / speaker / side / and / stops" on the Piper words).

## 5. Not done here (next parts)
Everything of the story: MR. FROSTY (bpy `src/models/t18_*.py` -> `assets/t18_*.glb`: the pink-and-white box van, awning,
"MR. FROSTY" lettering, painted smiling grille, headlight eyes, the giant cone + cherry SEARCHLIGHT with a visible red cone and
red ground circle, the 3-joint scoop arm + hemisphere scoop head + lever, the brass speaker horn, the coiled cable, the big
yellow plug + socket box) and its rig as pure functions of t (drive along a path + wheel spin, brake + park bounce, light
spin / sweep / settle, arm unfold / lower / sniff / snap-scoop / retract, the self-scoop fold + CRUNCH, the cone prop cracking);
sprinkles decal + particles; the sunny pastel street (hopscotch 1-8, zebra crosswalk, vaultable picket fences, lamp posts,
bikes), the backyard + spinning sprinkler + water arcs, the house interiors (living room TV + wall plug, kitchen + blender + cord +
smoothie splat, bathroom mirror half-shave), the school trophy shelf ("BEST STATUE"), the dog + seatbelt + doghouse, the
golden-hour street + the new truck; props (red wagon on a string, red balloon, bee, pigeon, oranges + grocery bags, the
paperboy's bike + red backwards cap); the cast re-dress (Mia yellow T-shirt / skirt, shoes on, half-beard Dad, Dad's cap +
apron, the paperboy, jogger + headband, Grandma) and frozen poses (one leg, mid-sprint, mid-sneeze, tongue out, lip tremble,
the tear decal); the real looks (day mean luma >= 80); all staging + shots (#15 + #13 + #17 grammar, the hook already
mid-action at frame 0, the music-cut beat: 0.3 s camera stop then slow push-in while the light sweeps); the sound (jingle,
hard cuts, whir, SHHK-PLONK, CRUNCH, cut thumps) and music; the user's recording (docs/VOICE_18.md).
