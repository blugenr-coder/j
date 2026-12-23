# #15 "Every Raindrop = 1 Year": ASSETS (design r1)

What every line needs on screen, which existing asset provides it, and what is NEW for #15. The world layout, the coordinates
and the staging per line (action, R6 poses, rain, age stage, camera) are in `docs/STAGING.md`. #14's and #12's own asset notes
are `docs/ASSETS_14_ref.md` / `docs/ASSETS_12_ref.md`; #13's set contract is `/home/user/j/shorts/s13/docs/SETS_13.md`.

Status words: **REUSE** = exists and is already loaded / called. **CRIB** = copy the approach or code from another project into
s15 (never edit the source). **BLOCKOUT** = built in design r1 (`web/story/m15/*`), shape and API final in intent, the sets /
cast / models parts refine it. **NEW** = not built yet.

Design proof (all 540x960, page errors 0, `TEST=design15`, lenses in `web/test/design15.js`):
- (a) the rain at drizzle / storm on the covered street at night + lightning + puddle ripples + the layout:
  `/tmp/claude-0/s/949951425115/scratchpad/s15/design/r6/proof_a_rain.jpg`
- (b) the age stages lineup + face to face at 22 + the drop-hits-skin shimmer in three steps:
  `/tmp/claude-0/s/949951425115/scratchpad/s15/design/r6/proof_b_age.jpg`
- (c) the bedroom window with drops running down (drizzle / storm / storm + flash):
  `/tmp/claude-0/s/949951425115/scratchpad/s15/design/r6/proof_c_window.jpg`
- single stills `shot00-14.jpg` in the same folder (mean luma 97.9-133.0, all >= 65).
Run: `TEST=design15 STILLS=<dir> SHOTS=0,1,2,3,4,5,6,7,8,9,10,11,12,13,14 FRAC=0.5 node src/render.js stills 540 960`.

---

## 1. Built in design r1 (wired into `web/story/sets.js`)

| file | what | handles |
|---|---|---|
| `web/story/m15/world15.js` | THE WORLD: #13's night town (town13, read only) + COVERED SIDEWALKS on both sides of the whole street (arcade roofs kerb to fence, striped canvas per ~10 m, posts, gutters, valances, warm bulbs = practicals, a slot round each street lamp), a roofed garden path to every front door, THE SHELTER blockout on the west side opposite the home (concrete bunker + earth mound + heavy steel door + SHELTER sign + red lamp), the wet look on the street / square / sidewalks, 7 puddles, lamp reflection streaks; #13's interiors (home13: bedroom + kitchen) | `world15(E, ST)`; `SET.MAP.*` (STAGING 0); `SET.arcade[]`; `SET.HZ` (the home's z); `SET.townHouses[]` |
| `web/story/m15/rain15.js` | THE RAIN, a pure function of story time + this frame's camera: streaks (world-periodic field that follows the lens; near clamp), drizzle..storm blend, splashes (crowns), ripples (rings; 18 % in puddles), drip curtains off every gutter, roofs stop the rain, no rain in interiors, warm-lit streaks near practicals, wet-street reflection streaks, lightning envelope + sky bolt, DROPS ON WINDOW GLASS | `SET.rain15.draw({k, wind, r})`, `.lightning(dt, {seed, az})`, `.lightK(dt)`, `.glass({c, n, w, h, seed}).set(k)`, `.cover()`, `.edge()`, `.puddle()`, `.reflect()`, `.wet()`, `.floor(x, z)`, `.open(x, z)` |
| `web/story/m15/age15.js` | THE AGE STAGES (one height curve for both twins) + THE AGING EFFECT (shimmer ring + core flash + 6 sparkles; the body pulse 6 % + a cold glow 0.4 s) + Daniel's adult extras (sleeves ride up, hem, ripped sneakers / toes, mustache) | `SET.age15(id, age, {hit})`, `SET.shimmer15(p, dt, {s})`, `SET.AGE_H(age)` |
| `web/test/design15.js` | the proof lenses (15 views) | `TEST=design15` |
| `web/story/rain15.js` (FX part) | SET.fx15: THE AGE CURVES on words (Mia 17 -> 18 'hit' arm, 19-22 the four neck drops on 29; Daniel 13-17 on 'one'..'five', 18-20 'tight' / 'cracked' / 'ripped', 21 'nine', 22 'ten'; miaBaby 1 -> 6 on 21) + `aging(id)` (size + pulse + falling drop + shimmer at the contact point), `hit(id, dt, part)`, `point(id, part)`; THE UMBRELLA (`umbrella(key).hold / .at / .fly`: open 0..1, inside out, flying away down-wind; rain stops under it); THE COAT (`coat({ in, out, k })`: a cloth draped over the heads / torsos / raised arms, never through a head, `clear` = min gap); storm GUSTS (`wind`, `gust`; the rain uses them); `flashAt` lightning on word times; RAIN ON GLASS shader on every `rain15.glass` pane; `coverDyn` | `TEST=fx15`, `TEST=fx15b` (web/test) |
| `web/story/sets.js` (edited) | the stub set block replaced by `world15(E, ST)`; `boot()` calls `age15(E, ST)`; `after()` now runs `ST.after13` (the 12-practical pool of props13: it was never lit before) and `ST.after15` (the rain flush); `SET.bodyH(id)` measures characters made later on demand | |

Per frame: reset() runs `ST.reset13` (rain15 hides everything, age15 puts every touched character back to its cast size / look), the
shot asks (`SET.rain15.draw`, `SET.age15`, `SET.shimmer15`, `pane.set`), after() writes the rain instances with this frame's camera.
A shot that does not ask gets no rain and the cast default ages (Daniel 12, Mia 17).

## 2. The library (reused, and from where)

| need | source | status |
|---|---|---|
| R6 cast: Daniel (av2_daniel, glasses on every face, blue hoodie), Mia (#13's big sister: av_crowd_22 + Daniel's skin, 1.14 x Daniel), Mom (av2_mom) | sets.js `cast()` + cast12.js `castSetup` + the r13 faces | REUSE |
| R6 clips (`anims/r6.json`): idle, look, walk, run, sneak, crouch, sit, chair, sleep, hold, point, wave, hello, cheer, clap, laugh, biglaugh, whoa, relief, confused, fall, jump, takel, sadwalk, eat, drink | engine `pose()` + `E.act` / `E.poseSeq` | REUSE |
| pose / contact helpers: `SET.aim`, `SET.hand`, `SET.reach`, `SET.prone`, `SET.piggy` (kit12); `SET.hug`, `SET.pullArm`, `SET.clash` / `selfClash` (exact R6 box contact check), `SET.reach2` (cast12); `SET.tuckIn`, `SET.run13`, `SET.hug13`, `SET.sitOn` (cast13: crib, not called) | kit12.js / cast12.js / cast13.js | REUSE / CRIB |
| the night street (cobbles, kerbs, houses both sides with lit windows, front gardens + fences, 6 street lamps with halos + pools, paper-lantern strings, the well square, bench, postbox, trash can, back-garden trees, the woods ring) | m13/town13.js | REUSE (called by world15) |
| the bedroom (gd_upstairs, Daniel's + Mia's beds, nightstand + table lamp = practical, night light, rug, wardrobe, bookshelf, toy box, plushies, the WEST WINDOW with a town view outside), the kitchen (cw_kitchen_room, table + 2 chairs, fridge, wall clock) | m13/home13.js | REUSE (called by world15). #14's home14 (bedroom + wall clock + Mom's window house) = CRIB if needed |
| practical lights: `SET.prac13` (static), `SET.light13` (one frame): the 12 nearest the lens are lit | m13/props13.js | REUSE (called; now lit by after()) |
| held-prop pattern (a prop through both hand ends, pools reset per frame) | m13/props13.js holdShovel / holdLantern | CRIB for the umbrella |
| the rigid "pure function of rig time" rigs | m12/destruct.js, m14/erupt14.js | CRIB for the ROOF RIG |
| one-frame flash + lightning envelope | sets.js `SET.flash(k)`, m12/fog.js `lightningK` | REUSE (rain15.lightK is the same curve) |
| baked photos (render a set-up to a texture at boot) | engine `E.bakePhoto` | REUSE for the baby photos |
| Mr. Hobbs' hat | `assets/ho_tophat.glb` (a top hat) | REUSE (add to ASSETS) + NEW water fill |
| Mom's raincoat | `assets/cw_raincoat_flat.glb` / `cw_raincoat_kid.glb` / `bt2_raincoat_hook.glb` (a coat on a hook by the door) | REUSE the hook for "grabbed her raincoat"; the coat ON Mom = NEW (cast part) |
| picture frames / hallway | `assets/frame.glb`, `gd_living_room.glb`, `in_poster.glb` | REUSE (frames for the baby photos) |
| doors | `assets/door.glb` | REUSE (the shelter's inner door / house door) |
| looks: rnight / rhome / rshelter / rflash / rgrey (placeholders) | sets.js LOOKS | REUSE; rnight + rhome luma-proven with rain (97-133); rshelter / rflash / rgrey still to tune |
| ambience / sfx ids 'rain', 'thunder', 'radio' | src/audio.py | REUSE (sound part) |

No umbrella, radio, baby or crawling asset exists in any project (searched all `*/assets`): they are NEW below.

## 3. New for #15 (still to build)

| asset | owner | status | notes |
|---|---|---|---|
| **UMBRELLA** (closed / open / held / flying away) | models + cast | NEW | procedural: 8 ribs, a canopy of 8 curved panels (dark red or navy, one per family member: Mom's big black one is THE umbrella), a hook handle. `SET.umbrella(k, id, o)` like props13's holdLantern: the shaft through the right hand end, canopy centre 0.9 above the hand, open 0..1 (ribs fold). Held over two kids: canopy r 1.05 (covers both heads, nothing through: the canopy rim clears both heads by >= 0.15). Flying away (28): a free rig `umbrellaFly(u)`: turns inside out (ribs flip past 90 deg in 0.25 s), then tumbles up and away on a curve (pure function of u) |
| **EVERYONE'S UMBRELLAS** (hook / lines 2, 5) | sets | NEW | the same model on extras walking the arcades (closed, hooked on an arm) and 2-3 open on the open street crossings |
| **Mr. HOBBS' HAT filling with rain** (3) | sets | NEW (ho_tophat + fill) | the top hat lying UPSIDE DOWN on the wet street at MAP.Hat (crown on the ground, the opening up, slightly tipped), so the rain fills it: a dark water disc inside rising (0.1 -> 0.85 of the inner depth over the line, keyed on 'filling'), ripples on that disc, drops splashing off the brim; a puddle beside it (exists: world15 puddle 0) |
| **the AGING of the extras** (hook 0-1: drop -> older; drizzle -> beard) | cast | NEW (age15 pattern) | an extra (av_crowd_*) at 3 stages: young / grey hair (hair tint) / BEARD (a beard mesh on the head front: the mustache geometry made big, grey) + the shimmer on the face |
| **"A storm, and you're gone"** (1) | sets | NEW | a figure in the storm fading in a cascade of shimmers to nothing, its umbrella falling (silhouette far, never a close-up death) |
| **Mia's age stages 18 / 22** | cast | BLOCKOUT (height) | heights done (age15). r1 lacks a "more adult" look for Mia 22: a new hair (av hair swap, longer / tied) or face plan; keep her outfit + skin (consistent) |
| **Daniel 12 -> 22** (32-35) | cast | BLOCKOUT | height + sleeves + hem + sneakers + mustache done as blockouts; refine: sleeves as a texture/skin region instead of a box band; the hoodie TIGHT (torso x 1.04 depth over k?), the sneakers' torn flap; the VOICE CRACK is sound |
| **THE COAT over both heads** (29-35) | cast | NEW | Mia's long coat as a cloth-like tent: a curved shell (a lofted surface) from Mia's raised arms over both heads to their backs, never through a head (clearance >= 0.08 above each head top); Daniel's head pokes out of its front edge on 31-35 |
| **THE FAT DROP** (16-17) | sets | NEW | one big drop (a stretched sphere 0.12, glass-like + highlight) falling from the crack to Daniel's face; a pure function of rig time: falls 2.4 m in ~0.7 s (keyed on 'fell' .. 'face'), hits Mia's arm at 17 'hit' (shimmer there) |
| **CEILING CRACK** over Daniel's bed (15) | sets | NEW | the bedroom ceiling (gd_upstairs room) gets a crack decal that grows (a canvas line texture revealed by k) + 2 plaster flakes falling + one drip forming at the crack; MAP.BedDan.p + (0, ceiling, 0). Needs: check gd_upstairs has a ceiling over Daniel's bed (else add a ceiling slab with the room's paint) |
| **THE ROOF RIPPED OFF** (26) | sets / rig | NEW (crib destruct.js) | TWO views: (1) outside, t12_home's roof (its roof meshes split by material / y) lifts at the front edge, peels back, breaks in 3-4 rigid panels that tumble away up-wind; (2) inside, the bedroom ceiling + roof gone: the storm sky + rain pouring into the room (lift the interior cover box for those frames: `SET.rain15.covers` entry of the bedroom -> y 0 above the bed area). Pure function of rig time; THE ONE SHAKE |
| **THE SHELTER** door + interior (27-28, 36-41) | sets | BLOCKOUT (exterior) / NEW (interior) | the heavy door must OPEN (hinge rig, `SET.shelterDoor(k)`); interior at MAP.ShelterIn (420, 0, 0): a dry concrete room, benches, shelves of jars / blankets, a warm bulb + a lantern (rshelter), a small high window with rain; the inside of the same door; no rain falls inside (cover box exists) |
| **THE RADIO** (13) | models | NEW | a small 50s kitchen radio (rounded box, speaker grille, dial with a glowing needle, 2 knobs) on the kitchen counter / nightstand; a pulse on its dial light when it talks |
| **BABY PHOTOS** (11-12, 24) | cast + sets | NEW | frames on the hallway / bedroom wall (frame.glb or a box frame) with images BAKED at boot (`E.bakePhoto`) from the 3D babies: baby Daniel (av2_daniel at body h 0.95: big head, crawling / sitting) + the "little girl" = Mia at her 6-year-old body (1.55) holding his hand, in a garden / birthday / bath setting, warm tint + vignette. 3 photos; the zoom (24) pushes into one |
| **THE BABIES** (20-21 flashback) | cast | NEW | baby Daniel and baby Mia = the twins at age 1 (h 0.95, head x 1.25 of the body ratio), a CRAWL cycle (no clip: SET.prone + alternating arm / leg aims, a pure function of t), Mia lying ON Daniel (body on body, prone, her chest over his back, contact-checked with SET.clash), then Mia growing 1 -> 6 under 5 drops (5 shimmers, 5 steps of SET.age15('mia', 1..6)) |
| **THE FLASHBACK LOOK** (20-21) | sets | placeholder (rflash) | the front garden at MAP.FlashYard in light rain, desaturated (sat 0.55), a soft vignette, warmer key; a "film" flicker? NO (keep it clean): a short white dissolve in and out |
| **Mom's RAINCOAT** (27) | cast | NEW | a yellow raincoat over av2_mom (a shell on the torso + arm sleeves, a hood down): the "grabbed her raincoat" from the hook (bt2_raincoat_hook) |
| **Mia's COAT** (her outfit) | cast | NEW | Mia wears a long coat over her sweater from line 26 (so she can throw it); before that she is in #13's look |
| **SOAKING WET look** (36-39) | cast | NEW | wet hair / clothes = darker albedo x 0.75 + higher gloss on the characters' materials (rain15.wet pattern on the cast), a few drip streaks falling from the sleeves / hair (rain15 streak instances emitted at points) |
| **TEETH / KEYS / BEDTIME props** (8-10) | models | NEW | a tiny baby tooth (white rounded box) in Mia's palm (NO hand close-up: framed at mid-shot, the tooth is shown by a bright glint + Mia's grin with a gap tooth face), the car keys on a hook Mom takes away, the wall clock at 9:00 (ho_clock_wall + SET.bedClock pattern from home14) |
| **big on-screen NUMBERS** for the count (33, 35) | captions | NEW? | the captions are one lower-case word each: "one", "two" ... are the captions; no extra number graphics (the one-word caption IS the number) |
| **the ending** (40-41) | sets | NEW | a grey rainy day (rgrey) on the arcade: the twins side by side under one roof edge, rain in front, nobody in front |
| **sound**: rain bed by intensity, thunder on each flash, the radio voice, roof rip, umbrella whoosh, door clang, voice crack | sound | NEW | events keyed on the same words as the picture |

## 4. Per line: what is on screen and where it comes from

Line times are the PLACEHOLDER draft voice (build/timing.json, total 138.81 s); every action is keyed on WORDS (web/story/words.js).

| # | line (short) | place / sets | characters (age) | rain | new things |
|---|---|---|---|---|---|
| 0 | every raindrop that touches your skin -> one year older | street, east arcade (MAP.ArcadeEast) | Daniel (12) under the roof, an extra steps out | drizzle | extra aging + shimmer |
| 1 | drizzle on your face: a beard; a storm: you're gone | open street | extra (beard), a far figure in the storm | drizzle -> storm + lightning | beard mesh, the fading figure |
| 2 | everyone carries an umbrella; every sidewalk has a roof | the arcades both sides, wide | extras with umbrellas | drizzle | umbrellas, the arcade (BLOCKOUT) |
| 3 | Mr. Hobbs caught without his umbrella; his hat filling with rain | MAP.Hat, open street, puddle | nobody | storm-ish rain on the hat (rain15 draw k 0.7) | the hat + water fill |
| 4 | I'm Daniel, twelve; my big sister Mia, seventeen | arcade | Daniel 12, Mia 17 (heights read) | drizzle beyond the roof | — |
| 5 | one cloud and she drags me inside by my hood | the street by day-dusk? (rnight) -> home door | Mia 17 drags Daniel 12 (SET.pullArm adapted: her hand at his hood) | none (one cloud) | — |
| 6 | when it rains she always stands in front of me | arcade edge | Mia in front (street side), Daniel behind | drizzle | — |
| 7 | at night I count the drops on my window | bedroom window (MAP.BedroomWindow) | Daniel 12 at the window | drizzle on the pane (pane.set('drizzle')) | the pane (BLOCKOUT) |
| 8 | Mia's weird: still loses baby teeth | bedroom / kitchen | Mia 17 (tooth gap face), Daniel | — | tooth glint, gap-tooth face |
| 9 | "Who loses baby teeth at seventeen?" "Late bloomer" | kitchen | Mia, Daniel | — | — |
| 10 | she can't drive; bedtime nine like mine | kitchen (keys) -> bedroom (clock 9:00) | Mom takes the keys, both in beds | — | keys, clock 9:00 |
| 11 | in my baby photos a little girl always holding my hand | hallway / bedroom wall | Daniel looking at the photos | — | the baked photos |
| 12 | Mom says she's the neighbor's kid | the photos | Mom (passing) | — | — |
| 13 | the radio warned: biggest storm in a hundred years | kitchen, radio | Mom, Mia, Daniel | rain starts outside the window | the radio |
| 14 | that night thousands of drops hit my window | bedroom window | Daniel | storm on the pane | pane storm (BLOCKOUT) + lightning |
| 15 | my ceiling cracked right over my bed | bedroom, Daniel in bed | Daniel 12 | storm (window) | ceiling crack |
| 16 | one fat drop fell straight at my face | bedroom | Daniel 12 (lying) | — | THE FAT DROP |
| 17 | Mia jumped on top of me; it hit her arm instead | bedroom | Mia 17 over Daniel | — | shimmer on her arm |
| 18 | she got a little older; eighteen now | bedroom | Mia 17 -> 18 (pulse) | — | age step |
| 19 | Mom ran in and screamed "Not again!" | bedroom door | Mom, Mia 18, Daniel 12 | — | — |
| 20 | when you were one you crawled into the rain | FLASHBACK: front garden MAP.FlashYard (rflash) | baby Daniel (1) | drizzle | babies, crawl |
| 21 | Mia crawled after, lay on top; five drops; five years in one second | flashback | baby Mia 1 -> 6 over baby Daniel | drizzle | 5 shimmers + 5 age steps |
| 22 | she's not your big sister, she's your twin | bedroom | Mom, Mia 18, Daniel 12 | storm outside | — |
| 23 | we never told you so you'd never think it was your fault | bedroom | Mom, Mia | — | — |
| 24 | the girl in my baby photos was Mia: one year old in a six-year-old's body | the photo zoom | (photo) | — | photo push |
| 25 | the baby teeth, the bedtime; taking my rain since babies | montage: tooth / clock / arcade (Mia in front) | Mia, Daniel | drizzle (the arcade shot) | — |
| 26 | the wind ripped our whole roof off | the home from the street + the bedroom open to the sky | all three | storm + lightning | ROOF RIG + THE SHAKE |
| 27 | Mom grabbed her raincoat, gave us the umbrella: "The shelter! Run!" | the home's door / garden path | Mom (raincoat), Mia 18 + Daniel 12 under the umbrella | storm | raincoat, umbrella open |
| 28 | three steps from the door the umbrella flew away | the open street in front of the shelter (MAP.ShelterDoor - 3 steps) | Mia 18, Daniel 12 | storm | umbrella flies (inside out) |
| 29 | Mia threw her coat over us; four drops hit her neck | the same spot | Mia 18 -> 22 (4 shimmers on her neck) | storm | THE COAT tent |
| 30 | she was twenty-two now; I was still twelve; ten years, all for me | under the coat (tight two-shot) | Mia 22, Daniel 12 | storm around | — |
| 31 | I stuck my head out from under the coat: "My turn." | the coat's front edge | Daniel's head out | storm | — |
| 32 | I counted out loud, like at my window | Daniel's face in the rain (no hand close-up) | Daniel 12 | storm | — |
| 33 | "One. Two. Three. Four. Five..." | Daniel's face; a shimmer per number | Daniel 12 -> 17 | storm | count rig (age = 12 + n on each number word) |
| 34 | hoodie tight; voice cracked; sneakers ripped open | full-figure lenses (hoodie / sneakers; NOT hands) | Daniel 17 -> 20 | storm | adult extras |
| 35 | "...Nine. Ten." ducked back in; both twenty-two | the coat | Daniel 21 -> 22, Mia 22 | storm | — |
| 36 | Mom yanked us inside; soaking wet; face to face | the shelter door -> inside (MAP.ShelterIn, rshelter) | Mom, Mia 22, Daniel 22 | rain outside the door only | door rig, wet look |
| 37 | for the first time, exactly the same height | inside, the profile two-shot (proof b1/b2 lens) | Mia 22 = Daniel 22 (2.46) | — | — |
| 38 | she cried, then laughed: "You've got a mustache." | inside | Mia 22 (cry_closed -> laugh), Daniel 22 (mustache) | — | — |
| 39 | Mom hugged us: "You gave up ten years!" "No, Mom. I caught up." | inside | Mom hugs both (SET.hug x2 / hug13) | — | — |
| 40 | which one is older? "Neither. We're twins." | rgrey day, the arcade | Mia 22, Daniel 22 | drizzle | — |
| 41 | when it rains nobody stands in front; we stand side by side | the arcade edge, wide -> rain in front | Mia 22 + Daniel 22 side by side | drizzle | — |

---

## 5. SETS part r1 (built: `web/story/m15/sets15.js`, `roof15.js`, `shelter15.js`; wired from `world15.js`)

Everything is a pure function of its argument (rig time / level); ST.reset13 hooks put the rest state back every frame. Sheet lenses:
`web/test/sets15.js` (`TEST=sets15`). APIs (full notes in each file's header):

| set | API / anchors | notes |
|---|---|---|
| Mr. Hobbs' hat | `SET.hat15(fill 0..1, { k })`, `MAP.Hat` (0.5, 0, -12.75), `MAP.HatTop` | ho_tophat UPSIDE DOWN on the cobbles by puddle 0; dark water rising inside + rain ripples (E.T). Rest fill 0.35, no ripples |
| ceiling crack | `SET.crack15(dt)` (dt = s since 'cracked'), `MAP.Crack` | ordered-alpha crack grows 0.7 s, damp stain, 3 plaster flakes fall BESIDE the bed (floor), a drop swells from 0.6 s |
| the fat drop | `SET.fatDrop15(dt, { to, dur 0.9 })` -> `{ p, u, done }`, `MAP.FatDropTo` | hangs + swells (dt -0.9..0), falls on a gravity curve, stretched; hidden when done (o.to = Mia's arm on 17) |
| the roof rig (26) | `SET.roof15(u)` outside -> `{ k }`; `SET.roofIn15(u)` the bedroom; `SET.ROOF15.panelAt(i, u)` | t12_home's Roof node plane-clipped into 6 panels (2 slopes x 3 bays); front eave lifts, peels on the ridge, tumbles up + away down-wind (+X); back slope 0.3 s later; 48 shingles; the attic floor revealed. Inside: 12 ragged ceiling tiles rip away (u 0.05-0.6), a torn border stays, `SET.coverDan15` lifted (rain pours in). u = T - W(26,'ripped') |
| the shelter | `SET.shelterDoor15(k, { rattle })`, `SET.shelterPane15(k)`; `MAP.Shelter`, `ShelterDoor` (outside), `ShelterDoorIn`, `ShelterIn` (room centre, now IN THE TOWN behind the door, not at 420), `ShelterBenchL/R`, `ShelterHinge` | bunker x -15.1..-6.9, z HZ+-2.9, inner ceiling 3.3; the door swings OUT (~105 deg); a lens inside sees the real street through the door; benches, shelves, jars, blankets, crates, barrels, water cans, first-aid box, caged bulb + lantern practicals, a high window with drops, wet patch |
| living room | `MAP.Living` (360, 0, 0), `MAP.LivingBox`, `MAP.LivingCouch`, `MAP.Photos[0..2]` ({ p, n, w, h }), `MAP.Radio` | gd_living_room at 0.75; sideboard under 3 frames; the room's own s8 photos hidden; rain in the front yard outside its windows |
| baby photos | `SET.photos15 = { stage[3], tex[], set(i, tex), bake(i), baked[] }` | baked at boot by `ST.boot15` (sets.js boot(), after cast15): Daniel at 1 (glasses) + Mia at 6 hand in hand (garden / stoop / arcade), look rgrey, colour prints. The cast part can replace `stage[i]` in cast15() (a stage poses + returns { cam, at, look }) |
| radio | `SET.radio15(k, { talk })`, `MAP.Radio` (living room), `MAP.RadioKitchen` | 50s arched cabinet, grille, glowing dial (+ a small warm light when k > 0) |
| porch | `MAP.CoatHook`, `MAP.UmbrellaStand`, `SET.coatHook` | bt2_raincoat_hook on the home's front wall left of the door, an umbrella stand on the stoop, a porch lamp |
| umbrellas everywhere | `MAP.Walk15` [{ a, b, open, side }] | furled umbrellas hung on ~1/3 of the arcade posts + stands at the garden gates (static); the held / open / flying umbrella = SET.fx15.umbrella |
| flashback yard | `SET.flashYard15(on)`, `MAP.FlashCrawl { a, b }` | baby blanket, rubber duck, ball, bucket (hidden unless asked); look `rflash` = a soft rainy DAY, sat 0.5 (sets.js LOOKS) |
