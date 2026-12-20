# "Dad's New Boat" (boat2) - director's shot list, in the lake's grammar

> **The law for this cut is the lake** (`/home/user/j/shorts/lake/docs/FORMAT.md` and `docs/LAKE_STYLE.md`): close and
> medium-close shots with big faces, low angles looking up, over-the-shoulder shots, golden-hour days with a low side key and
> bloom, moonlit blue nights with warm windows and lamp halos, the Reflector water, sepia photos, one-word captions, spring
> pose-to-pose acting, cuts on words, linear push-ins and crash zooms only on story words. Nothing here takes camera, lens,
> framing or light from boat v2 (`../boat/web/story/act*.js` was read only for what happens on each line).
>
> **Hard rule from the user: if a sound comes from an object, that object is on screen when it sounds.** Every object cue
> in the "sound" lines below names the sub-shot where its source is in frame. If an author moves a cut, move the cue with it
> or drop it. Non-diegetic cues (`sting`, `zoom`, `drone`, `boom`, the music) have no source and can go anywhere.

**Numbers of this cut** (computed by the generator from `build/timing.json`, the same way `buildSubs()` does): **96 sub-shots** over 122.83 s · median **1.29 s**, mean 1.28 s, p10 0.79, p90 1.69, min 0.53, max 2.87 (lake: 110 shots, median 1.25, p10 0.67, p90 2.17, max 2.80) · moves: push 66 (69 %), crash 18 (19 %), pan 7 (7 %), pull 5 (5 %) · roll on 20 subs · low / water-level angles on 70 subs, top-downs 4, OTS 9 · Daniel readable (face) 36.7 s = 30 % of the running time, plus 20.4 s (17 %) partial (OTS / back of head / far).

How to read an entry (same as the lake's `docs/shotlist.md`):

- **cut @ word (t)**: the sub-shot starts one frame before that word (`word.s - 0.04`, absolute seconds from
  `build/timing.json`); the first sub-shot of a line starts at `start - 0.05`. The last sub-shot runs to the next line's
  shot start; line 58 runs to `TOTAL = total + 1.6 = 122.83` with the 1.2 s fade. In the act files write `at: 'word'`
  exactly as cited (`wd()` / `at` match case-insensitively, punctuation stripped), never a hard-coded time.
- **frame**: shot size (ECU >= 38 % head height, CU 22-38, MCU 13-22, MS 7-13, FS 3.5-7, WS < 3.5: LAKE_STYLE §3) and angle.
- **cam**: `L <target>` = the look-at point, `dan.head` = the character's head centre. `arel` = orbit yaw **relative to the
  subject's facing** (0 = in front of their face, + = toward their left); the act author adds the subject's heading to get
  the engine's world `a`. `e` = elevation (negative = low angle, camera below the eyes), `r` = distance from the target,
  `fov` = vertical lens. `P (...)` = an explicit camera position (world coordinates from the map below). `fr BED / KIT` =
  room-local coordinates. Moves are linear over the sub-shot: `push n %` (image scale), `PULL-OUT`, `pan`, `roll [d0, d1]`,
  `CRASH k` = the 0.22 s eased fov zoom at the cut or at `crashAt`, then hold. `trk` = target follows a character / `TRACK` object.
- **in frame / act / faces**: who is visible, the R6 clip (`anims/r6.json`) or pose option, and the face key (engine keys:
  `normal worried scared shock sad happy talk`, and `f_<file>` for the dot-eye `faces/c_*.png` set). A face change "on
  'word' (wd)" means `t > wd('word')`.
- **props / dress**: asset names exactly as `docs/ASSETS.md` (lake GLBs, `bt2_*` gap assets still to build, the 4 kept `bt_*`
  pieces, and code-built things: rope, paper, banner canvases, `bakePhoto`).
- **reads**: what the viewer must understand from this shot on one watch. If a shot does not deliver its "reads", it is wrong
  however good it looks.

Line numbers are **0-based** (timing.json `i`). `docs/ASSETS.md` §2 numbers the same lines 1-59 (its #1 = line 0 here).

---

## 0. Global direction (applies to every shot)

1. **Lens and size.** Every sub-shot names its `fov` (here 34-48, median 40-42; never 60+). Portraits and inserts 34-40,
   two-shots and moving shots 42-46, places 46-48. Use this table to hit the head size (Daniel's head mesh 0.46 u; Dad's and
   the mayor's read ~20 % bigger, Mia's ~10 % smaller). `r` is measured from the head centre:

   | fov | ECU 45 % | CU 28 % | MCU 18 % | MS 10 % |
   |---|---|---|---|---|
   | 36 | r 1.6 | r 2.5 | r 3.9 | r 7.1 |
   | 40 | r 1.4 | r 2.3 | r 3.5 | r 6.3 |
   | 44 | r 1.3 | r 2.0 | r 3.2 | r 5.7 |
   | 48 | r 1.1 | r 1.8 | r 2.9 | r 5.2 |

   Keep the head centre at 0.30-0.48 H from the top, out of the caption band (0.60-0.72 H).
2. **Angles.** People are shot from **below the eyes** (e -6 to -30, camera 0.3-1 u under the head) unless the entry says
   otherwise. High angles and top-downs are for objects and places (the wallet, the shadow under the pier, the wreck).
   Over-the-shoulder / near-face-plus-far-face two-shots replace "two small figures side by side".
3. **Moves.** Linear push-ins 5-15 % on most shots; crash zooms (0.25-0.45) only on the story words marked **CRASH**;
   pans 6-30 deg with 1-3 deg roll; pull-outs only for distance and emptiness (the shadow bigger than the dock, the town
   receding, the end). No handheld shake; `shake <= 0.04` only on the jaw snap (44a).
4. **Light.** The lake `LOOKS` as they are. Day = golden hour (key 3.9 low from the side, hemi 1.0) even "at noon": it is the
   look the user liked. Dusk from line 35 (the sky turns as the monster comes). Night = moon 1.95 + warm practicals (windows
   1.6, `st_lamp_classic` halos and pools, portholes, the masthead lamp). Indoor night = the bedroom/kitchen lamp as `warm`
   point light near the faces. New looks keep **hemi <= 1.1** and a warm practical near the faces: `under` (underwater,
   lines 35b, 37) = blue-green exponential fog, light shafts from the surface, a bright ripple plane seen from below (the
   Reflector hidden for that pass); `fog` (the wreck, line 5) is the lake's fog look made colder.
5. **Water.** Every outdoor sea shot uses the Reflector water (`SET.sea`, lake shader, `WATER_LOOKS` per look; night
   fmin 0.66). Hero reflection compositions (a character and their reflection together, low over the water, fov 44-52):
   act 1 = 0c (Daniel at the edge, dusk) / act 2 = 28a and 30a (Daniel in the water) / act 3 = 55 and 58 (the boat and the kids).
6. **Acting.** Nobody stands still: every character in frame gets a clip or pose, a look target and, in about a third of the
   lines, a face change on a story word. `talk` nods and mouth flaps on the speaker's quoted words only (Dad 6, Mia 9 and 41,
   Daniel 10, Mom 22, fish1 24, the mayor 19 and 47).
7. **Daniel.** He is the subject of most lines, so his face is readable in his own beats (see the stats: about 30 % of the
   running time with his face readable, plus ~17 % with him partly in frame). (SUPERSEDED: he now keeps his glasses in every line, see the Glasses note at the end and docs/QA_FIXLIST.md) ~~His glasses fly off in 25a~~ (`bt_glasses`):
   from that frame he wears the dot-eye `f_c_*` faces (no drawn glasses), and the blue hoodie + hair keep him readable.
   From 0a to 25a he uses only the round-eye faces (`normal worried scared shock sad happy`).
8. **Faces budget** (the lake used 13): round-eye `normal worried scared shock sad happy` + dot-eye `f_c_terror f_c_worried
   f_c_brave f_c_scream f_c_cry f_c_smug f_c_angry_open f_c_shock` = 14, plus `talk`. Per person: Daniel `normal worried
   scared shock sad happy` then `f_c_terror f_c_worried f_c_brave`; Mia `worried scared happy normal f_c_scream f_c_brave`;
   Mom `sad f_c_cry`; Dad `normal happy sad shock scared f_c_angry_open`; the mayor `normal f_c_smug f_c_angry_open`;
   fishermen, guard `normal f_c_angry_open`; crowd `normal worried f_c_shock`.

## 0.1 World map (proposal for the sets author; three.js units, Y up, **water y = 0**)

The placeholder `sets.js` already has the lake street facing a straight sea shore at z = -6. The cut below assumes this
harbour around it (the sets author owns the final numbers; if they change, keep the relations: the boat is moored at the
pier head behind the mayor, Daniel is thrown off the pier head into open water a few metres from the boat's bow):

| thing | where | notes |
|---|---|---|
| quay edge / land level | z = -6, land and quay deck at **y 1.6** (`bt2_quay` stone wall, steps, iron rings) | the town street, `house_a..d` rows at z 13 / 30 (Daniel's `house_a` at x 8), `townhall` belfry |
| pier (`bt2_pier_seg` x8) | x -4..4, z -6 -> -38, deck y 1.6 | `st_lamp_classic` every 8 u alternating sides, `fs_lifebuoy_post`, dressing 2-4 per segment |
| the plaque (0b, 57a) | `fs_warning_sign` re-texted, on the pier root post (2.8, 1.6, -7) facing +Z | the "every seven years" list of kids |
| banner (7a, 16a, 27a) | `fs_banner_pole` x2 at the pier root (-3.6 / 3.6, 1.6, -6.5) + `fs_lantern_string` | canvas "PICKING DAY" (7a: "PICKING DAY · TOMORROW NOON") |
| pier head (`bt2_pier_head`) | x -8..8, z -38 -> -45, deck y 1.6 | `bt2_podium` at (0, 1.6, -43.8) facing +Z; MayorSpot on it; 2 lamps at the corners |
| **Dad's new boat** (`bt2_boat_new`, NewBoatMoor) | origin (10.6, 0, -41.5), bow toward -Z, port side against the pier head's east face (fenders) | one mooring line from `CleatStern` to `MoorBollard` (7.4, 1.6, -38.4); under `bt2_boat_tarp` until line 27 |
| the crowd on Picking Day | block x -3.6..3.6, z -24..-40 facing -Z; front row z -40 | Daniel DanielSpot (2.2, 1.6, -40.8); Mia (-0.4), Mom (-1.4), Dad (-2.8) at z -40.4; guard behind Daniel; fish1/fish2 at the south-east corner |
| EdgeSpot / SplashSpot | edge (5, 1.6, -45) -> splash (5.5, 0, -48.2) | open water south of the pier head, ~5.5 u from the boat's bow; ClimbSpotF on the port bow; the jaws rise at (8.5, 0, -47.5) |
| fleet | `bt2_trawler` x3 moored on the pier's west side (x -6.5, z -14 / -24 / -32); `fs_rowboat` x4 at the quay steps (x -14..-26) | 57b: the "bigger boat" = the nearest trawler |
| harbour office / photo wall (30b) | `bt2_boathouse` on the quay at (16, 1.6, -2), doors facing -Z; 5 `frame` on its front wall | its door lantern (`LampGlass`) also shows, small, in the 3b window view |
| breakwater, lighthouse, rocks | `bt2_breakwater` at z -100 (gap x -6..6), `bt2_lighthouse` at the east tip (8, 2.2, -100), `bt2_sea_rocks` at (-14, -112), (16, -118), (-4, -130) | the sail-out path: (10.6, -41.5) -> (2, -80) -> gap (0, -100) -> (-8, -140) -> the horizon |
| the wreck (line 5) | a separate far frame `WRECK` (0, 0, -400) in the `fog` look: `bt2_sea_rocks` + `bt2_boat_old` / `bt2_boat_broken` | fog 6-55 hides the town |
| interiors | `BED` (300, 0, 0), `KIT` (340, 0, 0) (the placeholder frames) | the bedroom window backdrop = `bakePhoto(.., { sepia: false, look: night })` of the real harbour from (8, 7.5, 9); the kitchen window = the morning harbour |
| under water | the same pier-head water, camera below y 0 | `bt2_monster_body` at y -3 .. -6; `bt2_monster_eye` rises from y -8 |

## 0.2 Time of day and look per stretch

| lines | look | why |
|---|---|---|
| 0-1 | `dusk` | the hook: the town at sundown, the shadow in the harbour |
| 2 | `day` | flash-forward to Picking Day (same costume, same place as 19) |
| 3 | `indoor` night | the night before; the tarp boat under the pier-head lamp through the window |
| 4 | `day` (golden morning) | before last winter: the quay, Dad on SALLY |
| 5 | `fog` (winter grey) | the wreck |
| 6 | `indoor` (evening) | the kitchen: "we can't fix it" |
| 7 | `night` -> `indoor` | the night before Picking Day |
| 8-10 | `indoor` night | the bedroom |
| 11-13 | `morning` / `office` | the kitchen, morning sun |
| 14-34 | `day` (golden) | the harbour, Picking Day; a cloud shadow and gust from 27 (sun -20 %) |
| 35-51 | `dusk` (+ `under` for 35b, 37) | the sky turns as the monster comes; pier lamps come on |
| 52-56 | `dusk` (sunset at sea) | the escape |
| 57-58 | `night` | Dad alone at the empty mooring; the boat under the moon |

## 0.3 White flashes (`sting`) - 9, all on scare / reveal words

| # | line | word (t) | what is on screen |
|---|---|---|---|
| 1 | 1 | "monster" (4.85) | the shadow under the boats |
| 2 | 2 | "me" (7.35) | crash on Daniel |
| 3 | 5 | "rocks" (13.96) | the broken boat on the rocks |
| 4 | 19 | "Daniel" (44.58) | crash on Daniel |
| 5 | 25 | "hit" (57.07) | the splash |
| 6 | 28 | "DANIEL" (65.38) | the name on the hull |
| 7 | 32 | "sold" (72.68) | the contract |
| 8 | 37 | "up" (81.14) | the eye |
| 9 | 43 | "mouth" (91.96) | the jaws |

The 44a jaw snap gets the shake and `jaws_snap`, not a flash (two flashes 1.5 s apart would blur together). End: 1.2 s fade to black.

## 0.4 Sound rules for this list

- Existing engine cue ids (ENGINE.md): `amb lap step murmur shuffle gasp splash splash_s whoosh zoom sting drone rumble boom
  hit clunk creak door_open chime knock_glass swish tick bodyfall whisper`.
- To port from `../boat/src/audio.py` into boat2's `ONE` / `GAIN` (keep the lake mix): `waves gust boat_creak bubbles
  blanket plate sizzle growl jaws_rise jaws_snap tarp_flap tarp_rip tarp_whump sail_whump rope_slap rope_grab rope_creak
  knife_saw rope_snap`.
- **Not used** (no on-screen source in this cut): gulls, a fog horn, a boat engine, any bell. `bt2_gull` is not needed.
- Object cues are pushed only when `H.inView(objectPos)` is true (cues.js `dry`), and authored at the times given here.
- Beds: `waves` under every outdoor sea shot; `amb` kind per look; `lap` when piles or hulls are in frame.


---

## Act 1 - lines 0-19 (the hook, the family, the night before, the morning, Picking Day up to "Daniel")

### Line 0 - "In this town, every seven years, we throw one kid into the sea." (0.10-3.93, voice 0.15-3.80)

- words: In<sub>0.16</sub> this<sub>0.56</sub> town,<sub>0.70</sub> every<sub>1.34</sub> seven<sub>1.50</sub> years,<sub>1.78</sub> we<sub>2.38</sub> throw<sub>2.44</sub> one<sub>2.64</sub> kid<sub>2.96</sub> into<sub>3.22</sub> the<sub>3.40</sub> sea.<sub>3.54</sub>
- look: `dusk` · set: HARBOUR (whole town) + SEA

**0a** · cut @ start (0.10) · **1.20 s** · WS establishing · high, over the water
- cam: P (34, 16, -70) -> L (0, 3, -20), fov 48 · push 10 %, pan 6 deg left, roll [0, 1.5]
- in frame: nobody close (townsfolk tiny on the quay)
- act / faces: the moored fleet bobs (y +-0.06, roll +-1.5 deg); gulls none
- props / dress: the whole harbour: lake houses `house_a..d` along the quay (windows starting to glow), `townhall` belfry, `bt2_pier_seg` x8 + `bt2_pier_head`, `bt2_trawler` x3 + `fs_rowboat` x4, `bt2_breakwater` + `bt2_lighthouse` (lamp on) at frame top, sunset behind the town
- reads: a fishing town on the sea at sundown. The water is the Reflector (dusk `WATER_LOOKS`), the town and the lighthouse mirror in it.

**0b** · cut @ "every" (1.30) · **1.62 s** · insert (CU prop) · low, 20 deg up
- cam: L plaque centre · arel 0 (face-on) · e -14 · r 1.6 · fov 36 · push 12 %
- in frame: nobody
- act / faces: -
- props / dress: `fs_warning_sign` re-texted as a weathered memorial plaque on the pier root post: "PICKING DAY" carved at the top, then painted years 7 apart with a kid's name each: "1983 TOM · 1990 LILY · 1997 SAM · 2004 JACK · 2011 EMMA · 2018 ROSE", last row "2025 ______" blank. Rope coil (`bt2_rope_coil`) on the post, `st_lamp_classic` halo in the corner
- reads: "every seven years" made literal: a list of kids, one every seven years, and this year's slot is still empty.

**0c** · cut @ "kid" (2.92) · **1.01 s** · MCU · low, from 0.3 above the water · Daniel readable
- cam: L dan.head · arel +25 (his left) · e -16 · r 3.2 · fov 40 · push 8 %, roll [0, -1.5]
- in frame: Daniel (`av2_daniel`) alone at the pier-head edge, sunset sky behind him
- act / faces: `idle` + headX 0.35 (looking down at the water), calm 0.4; face `worried`
- props / dress: pier-head kerb beam and a cleat in the foreground, `fs_lifebuoy_post` (new sign "NO FISHING FROM THE PIER")
- reads: the kid in this story is Daniel, and the sea he is looking into is the thing that takes kids.

- sound: `waves` (port from boat/src/audio.py) bed from 0.0 under the whole harbour; `amb` kind dusk; `boom` g 0.5 at 0.02 (the lake's hook hit, non-diegetic); `drone` from the cut to 0c ("kid") to the end of line 1

### Line 1 - "That way, the sea monster leaves our boats alone." (3.93-6.34, voice 3.98-6.21)

- words: That<sub>3.99</sub> way,<sub>4.17</sub> the<sub>4.61</sub> sea<sub>4.69</sub> monster<sub>4.85</sub> leaves<sub>5.11</sub> our<sub>5.39</sub> boats<sub>5.55</sub> alone.<sub>5.75</sub>
- look: `dusk` · set: HARBOUR water (the moored fleet)

**1a** · cut @ start (3.93) · **2.41 s** · top-down (place) with 2 small men · TOP-DOWN, pitch -80 · **CRASH**
- cam: P (-2, 26, -20) -> L (-2, 0, -21), fov 46 · push 4 %, CRASH 0.30 crashAt "monster", roll [0, 1.5]
- in frame: fish1 + fish2 (beanies, `bt2_beanie`) as two heads at the rail of a moored `bt2_trawler` (frame left), looking down
- act / faces: `bt2_monster_body` (Seg_0..9 undulating, y -3) + `bt_monster_shadow` card (scaled to 40 u) glide under the moored boats from frame bottom to top; the boats rock as it passes (roll spring), then settle on "alone"; the two men lean back from the rail (pop) and relax on "alone"
- props / dress: three `bt2_trawler` (dull red / faded green / cream recolours) + two `fs_rowboat` moored along the pier, `bt2_net_floats` on the rails; the shadow is longer than all of them; dusk Reflector water with the sky in it
- reads: "the sea monster leaves our boats alone": a shape bigger than the boats passes right under them and does nothing. (A held reveal, 2.4 s, the lake's long-tail shot.)

- sound: `boat_creak` (port) as the boats rock (on screen); `zoom` 0.12 s before "monster", `sting` + white flash on "monster" (4.85) **FLASH 1**; `rumble` g 0.6 while the shadow is in frame; `lap` against the hulls on "alone" (boats on screen)

### Line 2 - "This year, it was me," (6.34-7.78, voice 6.39-7.65)

- words: This<sub>6.45</sub> year,<sub>6.53</sub> it<sub>7.15</sub> was<sub>7.23</sub> me.<sub>7.35</sub>
- look: `day` · set: PIER HEAD (Picking Day, flash-forward)

**2a** · cut @ start (6.34) · **1.44 s** · MCU -> ECU (crash) · low, camera 0.6 under his eyes · **CRASH** · Daniel readable
- cam: L dan.head · arel +10 · e -14 · r 3.0 · fov 42 · push 6 %, CRASH 0.45 crashAt "me"
- in frame: Daniel front and centre; a wall of crowd faces behind him (c0-c7, soft, all turned toward him)
- act / faces: Daniel `idle`, breath, face `worried` -> `shock` on "me" (wd); the crowd `look` clip, lookAt dan
- props / dress: `fs_lantern_string` + bunting across the top of frame, the `PICKING DAY` banner (`fs_banner_pole`) out of focus
- reads: "this year it was me": Daniel, picked, everyone staring at him. (A flash-forward to line 19: same costume, same place.)

- sound: `murmur` dur 1.4 (crowd on screen); `zoom` 0.12 s before "me", `sting` on "me" (7.35) **FLASH 2**

### Line 3 - "and this is how I found out who really picked me." (7.78-10.19, voice 7.83-9.84)

- words: And<sub>7.84</sub> this<sub>7.96</sub> is<sub>8.08</sub> how<sub>8.20</sub> I<sub>8.32</sub> found<sub>8.46</sub> out<sub>8.66</sub> who<sub>8.86</sub> really<sub>9.02</sub> picked<sub>9.34</sub> me.<sub>9.56</sub>
- look: `indoor (night)` · set: BED (Daniel's bedroom, night)

**3a** · cut @ start (7.78) · **1.04 s** · MCU · low, from the window sill · Daniel readable
- cam: fr BED · L dan.head at the window · arel -20 · e -10 · r 3.2 · fov 42 · push 8 %
- in frame: Daniel at his bedroom window in pyjama-free hoodie, cold moonlight on one side of his face, warm table lamp on the other
- act / faces: `idle`, hands on the sill, headX 0.25 (looking down and out); face `worried`
- props / dress: lake bedroom as built (`bed`, `nightstand`, `in_lamp_table` on, `curtain` x2 open, `in_poster`); `warm` point light at the lamp, 2.5
- reads: night, Daniel can't sleep, he is looking at something outside.

**3b** · cut @ "who" (8.82) · **1.37 s** · OTS (back of his head) -> the harbour · eye level, behind him · Daniel partial
- cam: fr BED · P behind his right shoulder (0.5 right, 0.2 above head) -> L window centre · fov 40 · push 15 % toward the pier-head lamp
- in frame: Daniel's hair and glasses arm soft in the left third
- act / faces: still
- props / dress: the window backdrop = a `bakePhoto(.., { sepia: false, look: night })` of the REAL harbour from (8, 7.5, 9) toward the pier head: moon, glint path, lit house windows, the pier lamps, and under the pier-head lamp the **tarp-covered new boat** (`bt2_boat_new` + `bt2_boat_tarp` at rest, a fold catching the halo)
- reads: the boat under the blue tarp is planted here, before anybody explains it.

- sound: `amb` kind room_night dur 2.4; no object sounds (the boat is far and silent)

### Line 4 - "Everybody here fishes, my dad too." (10.19-12.27, voice 10.24-12.14)

- words: Everybody<sub>10.28</sub> here<sub>10.48</sub> fishes.<sub>10.80</sub> My<sub>11.44</sub> dad<sub>11.58</sub> too.<sub>11.76</sub>
- look: `day (golden morning)` · set: QUAY (past: before the winter)

**4a** · cut @ start (10.19) · **1.21 s** · MS, crowd of workers · low, 0.8 above the cobbles
- cam: L (-12, 2.4, -4) · arel -40 · e -8 · r 7 · fov 46 · pan 10 deg right, roll [0, 1.5]
- in frame: fishermen c12, c16, c20 (beanies) on the quay; one tosses a `bt2_fish_crate` up from a rowboat, one sells at the `fs_stall` ("FRESH FISH")
- act / faces: `hold` / `lift` beats on pop() springs; faces `normal`; one `laugh`
- props / dress: `bt2_fish_crate` (silver fish on ice), `bt2_lobster_pots`, `bt2_barrels`, `bt2_net_floats`, `fs_stall` FRESH FISH, `st_crates`, cobbles (`st_cobble_path`), quay wall `bt2_quay`
- reads: "everybody here fishes": the whole quay is fishing work, busy and warm.

**4b** · cut @ "My" (11.40) · **0.87 s** · MCU · low, from the deck
- cam: L dad.head · arel +25 · e -14 · r 3.6 · fov 42 · push 8 %
- in frame: Dad (`av2_dad`: yellow sou'wester, raincoat, satchel, moustache) on the deck of his OLD boat
- act / faces: coiling a rope (`hold`, arm loop), looks up and nods proudly on "too" (wd); face `happy`
- props / dress: `bt2_boat_old` "SALLY": faded teal hull, peeling paint, wheelhouse behind him; `bt2_net_floats` pile; the name SALLY on the bow in frame
- reads: this is Dad, and this is his old boat (we need to know it to feel its loss in line 5).

- sound: `amb` kind day (harbour); `waves` low; `clunk` when the fish crate lands on the quay (crate on screen, 4a); `swish` of the rope coil (rope in Dad's hands, 4b)

### Line 5 - "But last winter, his old boat hit the rocks and broke in half." (12.27-15.14, voice 12.32-15.01)

- words: But<sub>12.34</sub> last<sub>12.46</sub> winter,<sub>12.68</sub> his<sub>13.14</sub> old<sub>13.28</sub> boat<sub>13.46</sub> hit<sub>13.66</sub> the<sub>13.82</sub> rocks<sub>13.96</sub> and<sub>14.18</sub> broke<sub>14.36</sub> in<sub>14.54</sub> half.<sub>14.66</sub>
- look: `fog (winter grey)` · set: WRECK (far frame, fog)

**5a** · cut @ start (12.27) · **1.65 s** · MS (the boat) · water level, 0.4 up
- cam: L old boat wheelhouse · arel -50 · e -4 · r 9 · fov 44 · push 10 %, roll [0, 2]
- in frame: Dad small behind the cracked wheelhouse window (face `scared`, lit by a warm `prac` inside)
- act / faces: `bt2_boat_old` pitching in grey swell (pitch +-6 deg, 0.4 Hz); black rocks loom out of the fog dead ahead
- props / dress: `bt2_boat_old`, `bt2_sea_rocks` (12 u cluster) emerging from fog 6-55, foam (`FloatFoam`) around the rocks
- reads: last winter, bad weather, Dad's boat heading straight for the rocks.

**5b** · cut @ "rocks" (13.92) · **1.22 s** · high wide (place) · high, 40 deg down · **CRASH**
- cam: L wreck centre · arel +30 · e +40 · r 12 · fov 44 · CRASH 0.30 on the cut, then roll [0, -1.5]
- in frame: nobody (Dad is not shown hurt)
- act / faces: the cut swaps to `bt2_boat_broken`: bow half up on the rocks, stern half tipped and flooding; a spray burst (splash cards) settles in the first 0.4 s; loose planks + a crate drift
- props / dress: `bt2_boat_broken` lined up on `bt2_sea_rocks` (`WreckSpot`), foam rings, floating planks
- reads: "broke in half": two halves of SALLY on black rocks. Story fact: the family lost its boat.

- sound: `waves` heavy (surf on the rocks on screen); `hit` + `splash` at the cut (13.92) with the spray on screen; `boat_creak` (port) as the halves grind (on screen); `sting` on "rocks" (13.96) **FLASH 3**

### Line 6 - "We can't fix it, dad said, and we can't buy a new one." (15.14-17.98, voice 15.19-17.85)

- words: "We<sub>15.21</sub> can't<sub>15.27</sub> fix<sub>15.61</sub> it,"<sub>15.73</sub> Dad<sub>16.09</sub> said.<sub>16.27</sub> "And<sub>16.85</sub> we<sub>16.97</sub> can't<sub>17.05</sub> buy<sub>17.29</sub> a<sub>17.39</sub> new<sub>17.49</sub> one."<sub>17.63</sub>
- look: `indoor (evening)` · set: KIT (kitchen, evening)

**6a** · cut @ start (15.14) · **1.67 s** · MCU · low, from across the table (table height)
- cam: fr KIT · L dad.head (seated) · arel 0 · e -10 · r 3.4 · fov 40 · push 8 %
- in frame: Dad seated at `bt2_kitchen_table`, sou'wester still on, the ceiling lamp warm above
- act / faces: `sit`, `talk` (nods on words, gesture on "fix"), elbows on the table; face `sad`
- props / dress: `bt2_kitchen_table` (check runner, mugs), `chair`, `in_ceiling_lamp` (prac), a framed sepia print of SALLY on the wall behind him (`frame` + `bakePhoto` of `bt2_boat_old`), dark window
- reads: Dad saying it out loud: the boat can't be fixed.

**6b** · cut @ "And" (16.81) · **1.17 s** · insert (top-down) · TOP-DOWN, pitch -75
- cam: fr KIT · L wallet on the table · e +75 · r 1.4 · fov 36 · push 10 %
- in frame: Dad's hands only
- act / faces: his hand flips the `bt2_wallet` open: empty, two coins slide out; on "new" (wd) he pushes it away
- props / dress: `bt2_wallet` (worn, open, empty), two coins, the check runner, a mug ring
- reads: "we can't buy a new one": no money. (This motive is what makes the twist in line 32 land.)

- sound: `amb` kind room_night; `clunk` g 0.25 on the coins (wallet on screen, 6b)

### Line 7 - "The night before picking day, my little sister Mia climbed into my bed." (17.98-21.08, voice 18.03-20.95)

- words: The<sub>18.04</sub> night<sub>18.14</sub> before<sub>18.26</sub> Picking<sub>18.50</sub> Day,<sub>18.72</sub> my<sub>19.26</sub> little<sub>19.34</sub> sister<sub>19.50</sub> Mia<sub>19.78</sub> climbed<sub>20.00</sub> into<sub>20.30</sub> my<sub>20.48</sub> bed.<sub>20.62</sub>
- look: `night` · set: HARBOUR street, then BED

**7a** · cut @ start (17.98) · **1.48 s** · MS (place) with insert foreground · low, 0.5 above the cobbles
- cam: L Daniel's upstairs window (8, 7.8, 9.4) · from (5.5, 0.9, -1.5) · fov 44 · push 8 %, roll [0, 1]
- in frame: nobody in frame (a light in Daniel's window, a shape passing it)
- act / faces: the `PICKING DAY` banner on its pole flutters gently in the foreground
- props / dress: `fs_banner_pole` x2 with the new canvas "PICKING DAY · TOMORROW NOON" left foreground, `fs_lantern_string` (unlit), `house_a` with warm windows (emissive 1.6), `st_lamp_classic` halo + ground pool, moon over the roof
- reads: "the night before Picking Day": the banner says it, the house says where.

**7b** · cut @ "sister" (19.46) · **1.62 s** · near face (Daniel CU on the pillow) + far face (Mia in the door) · low, pillow height · Daniel readable
- cam: fr BED · L between dan.head (near, bottom-left third) and mia.head (far, door) · from 1.6 u in front of Daniel's face, 0.2 below it · fov 44 · push 10 %
- in frame: Daniel lying in bed, face big and sharp in the bottom-left (glasses on: he is awake); Mia (`av2_sophie`, pyjama tint) in the doorway behind, then crossing to the bed
- act / faces: door opens (door_open on the cut), Daniel's eyes go to the door (face `worried`); Mia `sneak` 3 steps to the bed and climbs in (`climb` 0.4 s) on "climbed" (wd); Mia face `worried`; Daniel lifts the blanket for her
- props / dress: `door`, `bed` (Blanket recolour), moonlight shaft through the `curtain` gap, `in_lamp_table` off
- reads: Mia, the little sister, sneaks into Daniel's bed.

- sound: `amb` kind night (7a) -> room_night (7b); `door_open` at the cut "sister" (door on screen); `step` s wood g 0.3 x3 (Mia's feet on screen); `blanket` rustle (port `blanket`) as she climbs in

### Line 8 - "She's eight, and she was shaking." (21.08-22.64, voice 21.13-22.51)

- words: She's<sub>21.18</sub> eight,<sub>21.38</sub> and<sub>21.78</sub> she<sub>21.88</sub> was<sub>21.98</sub> shaking.<sub>22.12</sub>
- look: `indoor (night)` · set: BED

**8a** · cut @ start (21.08) · **1.56 s** · CU · OTS over Daniel's shoulder, slightly high · Daniel partial
- cam: fr BED · P over Daniel's left shoulder (lying) -> L mia.head on the pillow · fov 38 · push 12 %
- in frame: Mia under the blanket, Daniel's shoulder and ear soft in the foreground
- act / faces: fear tremble (sin 43 t, the lake's 7 Hz) on her head and hands, hands grip the blanket edge at the frame bottom; face `scared`
- props / dress: blanket, moonlight key from the window, cool rim
- reads: she is eight and terrified: she knows she can be picked.

- sound: silence + `amb` room_night (the tremble sells it)

### Line 9 - "What if they pick me, she said." (22.64-24.37, voice 22.69-24.24)

- words: "What<sub>22.70</sub> if<sub>22.82</sub> they<sub>22.90</sub> pick<sub>23.04</sub> me?"<sub>23.22</sub> she<sub>23.78</sub> said.<sub>23.94</sub>
- look: `indoor (night)` · set: BED

**9a** · cut @ start (22.64) · **1.73 s** · CU · low, frontal (from below her chin) · **CRASH**
- cam: fr BED · L mia.head · arel 0 · e -12 · r 2.2 · fov 36 · push 6 %, CRASH 0.25 crashAt "pick"
- in frame: Mia alone, big
- act / faces: `talk` (whisper size gestures), face `worried` -> `scared` on "pick" (wd); eyes to Daniel (lookAt dan)
- props / dress: pillow, moonlight on one cheek, warm rim from the hall light under the door
- reads: her question: "What if they pick me?"

- sound: `whisper` g 0.25 bed under her line (her mouth on screen)

### Line 10 - "Then I'll jump in for you, I said." (24.37-26.01, voice 24.42-25.88)

- words: "Then<sub>24.43</sub> I'll<sub>24.53</sub> jump<sub>24.69</sub> in<sub>24.81</sub> for<sub>24.99</sub> you,"<sub>25.15</sub> I<sub>25.43</sub> said.<sub>25.59</sub>
- look: `indoor (night)` · set: BED

**10a** · cut @ start (24.37) · **1.64 s** · CU · low, past Mia's hair (soft foreground) · Daniel readable
- cam: fr BED · L dan.head · arel +20 · e -10 · r 2.4 · fov 38 · push 8 %
- in frame: Daniel big, Mia's head soft in the bottom-right foreground
- act / faces: `talk`; on "jump" (wd) he puts his arm around her (reach spring, pop()); face `normal`, small nod on "you"
- props / dress: moonlight on his glasses (a glint), lamp off
- reads: Daniel's promise: he will go into the sea instead of her. (Pays off in line 53.)

- sound: none (voice only)

### Line 11 - "In the morning, Mom made my favorite pancakes." (26.01-28.91, voice 26.06-28.78)

- words: In<sub>26.07</sub> the<sub>26.65</sub> morning,<sub>26.75</sub> Mom<sub>27.49</sub> made<sub>27.49</sub> my<sub>27.67</sub> favorite<sub>27.89</sub> pancakes.<sub>28.11</sub>
- look: `morning (office)` · set: KIT (morning sun)

**11a** · cut @ start (26.01) · **1.84 s** · MS · low, from the table edge
- cam: fr KIT · L mom.head at the stove · arel -35 · e -8 · r 5.2 · fov 46 · push 8 %
- in frame: Mom (`av2_mom`) at the stove, back three-quarter to us, then turns with the plate
- act / faces: flips a pancake (pan lift on pop(), on "morning"), turns on "Mom" (wd) with a plate; face `sad` (eyes down)
- props / dress: `bt2_kitchen_counter` (stove + frying pan, kettle, copper pans), window above the sink with the morning harbour (a warm low sun shaft across the room), `bt2_raincoat_hook` on the wall behind with DadCoat **hidden** (empty hook already in frame)
- reads: morning, Mom cooking for Daniel. (Dad's coat is already missing from the hook: a clue for line 13.)

**11b** · cut @ "favorite" (27.85) · **1.06 s** · insert (CU prop) · low, table height, 10 deg up · Daniel partial
- cam: fr KIT · L pancakes · arel 0 · e -6 · r 1.5 · fov 34 · push 12 %
- in frame: Mom's hands set the plate down; Daniel's hoodie and chin at the top of frame, soft
- act / faces: plate lands on "pancakes" (spring settle), steam curls
- props / dress: `bt2_pancakes` (6-stack, syrup, butter, berries, cream plate) on `bt2_kitchen_table`, fork
- reads: "my favorite pancakes": a special breakfast. Something is off about how nice it is.

- sound: `amb` kind room_day; `sizzle` (port) while the pan is in frame (11a); `plate` (port) when the plate lands (11b, on screen)

### Line 12 - "But she wouldn't look at me, not once." (28.91-30.77, voice 28.96-30.64)

- words: But<sub>29.01</sub> she<sub>29.05</sub> wouldn't<sub>29.15</sub> look<sub>29.37</sub> at<sub>29.51</sub> me.<sub>29.61</sub> Not<sub>30.01</sub> once.<sub>30.19</sub>
- look: `morning (office)` · set: KIT

**12a** · cut @ start (28.91) · **1.06 s** · OTS (Daniel) -> Mom MCU · eye level, behind Daniel · Daniel partial
- cam: fr KIT · P behind Daniel's right shoulder (seated) -> L mom.head · fov 42 · push 8 %
- in frame: Daniel's head soft in the left foreground, Mom at the window
- act / faces: Mom turns her face away to the window on "look" (wd), arms folded; face `sad`
- props / dress: the window (morning harbour), the sink
- reads: Mom will not look at him.

**12b** · cut @ "Not" (29.97) · **0.80 s** · CU · low, across the table · Daniel readable
- cam: fr KIT · L dan.head · arel -10 · e -8 · r 2.4 · fov 38 · push 10 %, roll [0, -1]
- in frame: Daniel alone at the table
- act / faces: fork down, looks from the pancakes to Mom (lookAt mom); face `worried`
- props / dress: the untouched pancakes in the bottom of frame
- reads: Daniel notices that something is wrong.

- sound: `amb` room_day

### Line 13 - "Dad wasn't even home." (30.77-31.90, voice 30.82-31.77)

- words: Dad<sub>30.83</sub> wasn't<sub>31.01</sub> even<sub>31.23</sub> home.<sub>31.39</sub>
- look: `morning (office)` · set: KIT

**13a** · cut @ start (30.77) · **1.13 s** · insert (CU props) · eye level
- cam: fr KIT · L Dad's empty chair -> L1 the coat hook · fov 40 · pan 14 deg left, roll [0, 1.5]
- in frame: nobody
- act / faces: -
- props / dress: Dad's chair pushed in with a clean plate, then `bt2_raincoat_hook`: Mom's cardigan, a kid's scarf, and an EMPTY iron hook where DadCoat (yellow raincoat + sou'wester) hangs in lines 4-6
- reads: Dad has already gone out, early, on this day of all days.

- sound: `tick` dur 1.0 (the kitchen wall clock in frame at the pan start; `m_clock` on the wall above the chair)

### Line 14 - "I found him down at the harbor, painting something under a big blue tarp." (31.90-35.02, voice 31.95-34.89)

- words: I<sub>31.97</sub> found<sub>32.05</sub> him<sub>32.23</sub> down<sub>32.37</sub> at<sub>32.51</sub> the<sub>32.61</sub> harbor,<sub>32.73</sub> painting<sub>33.25</sub> something<sub>33.43</sub> under<sub>33.75</sub> a<sub>33.97</sub> big<sub>34.09</sub> blue<sub>34.25</sub> tarp.<sub>34.49</sub>
- look: `day` · set: PIER (walking out to the pier head)

**14a** · cut @ start (31.90) · **1.31 s** · MCU walking · low, frontal, tracking · Daniel readable
- cam: trk dan [0, 1.8, 0] · arel 0 · e -10 · r 3.4 · fov 40 · push 6 % (camera backs away at his pace)
- in frame: Daniel walking out along the pier toward camera; the quay, the houses and the townhall belfry behind him
- act / faces: `walk` stride-locked on the planks, glances left and right (look spring); face `normal` -> `worried` on "harbor" (wd)
- props / dress: `bt2_pier_seg` planks, `st_lamp_classic` posts every 8 u, `bt2_rope_coil`, `bt2_lobster_pots`, a `fs_lifebuoy_post`
- reads: Daniel goes looking for Dad at the harbour.

**14b** · cut @ "painting" (33.21) · **1.81 s** · MS (Dad + the tarped boat) · low, from the pier-head deck
- cam: L dad.head · arel -35 · e -10 · r 5.6 · fov 46 · push 10 %
- in frame: Dad on `bt2_ladder` beside the hull, half under the lifted tarp (lit blue-ish through the canvas); nobody else
- act / faces: Dad brushing in long strokes (`hold` + arm swing on each word); face `normal` (concentrating)
- props / dress: `bt2_boat_new` moored at the pier head under `bt2_boat_tarp` (morph `Lift` 0.6 on the pier side, tented like a workshop), `bt2_paint_can` + lid on the deck, `bt2_paint_brush` in his hand, white drips on the tarp hem; hull names hidden
- reads: "painting something under a big blue tarp": Dad, secretly working on a boat. The tarp is huge and the boat under it is clearly new.

- sound: `step` s wood (Daniel walking on screen, 14a); `lap` under the pier; `swish` g 0.2 per brush stroke (brush on screen, 14b); `tarp_flap` (port) g 0.3 slow (tarp on screen, 14b)

### Line 15 - "When he saw me, he pulled the tarp down fast." (35.02-37.37, voice 35.07-37.12)

- words: When<sub>35.08</sub> he<sub>35.18</sub> saw<sub>35.30</sub> me,<sub>35.48</sub> he<sub>35.82</sub> pulled<sub>35.92</sub> the<sub>36.06</sub> tarp<sub>36.22</sub> down<sub>36.38</sub> fast.<sub>36.60</sub>
- look: `day` · set: PIER HEAD (the boat)

**15a** · cut @ start (35.02) · **0.86 s** · CU · low, under the tarp edge
- cam: L dad.head · arel +15 · e -12 · r 2.6 · fov 38 · push 8 %
- in frame: Dad, blue light from the tarp on him, brush in hand
- act / faces: turns his head to camera-right on "saw" (lookAt dan); face `normal` -> `shock` on "me" (wd)
- props / dress: the tarp fabric fills the top third, white paint on his fingers
- reads: Dad is caught.

**15b** · cut @ "pulled" (35.88) · **1.49 s** · OTS (Daniel) -> Dad + tarp MS · eye level, behind Daniel · Daniel partial
- cam: P behind Daniel's left shoulder -> L the tarp hem by the name area · fov 44 · push 10 %, roll [0, -1.5]
- in frame: Daniel's head and hood soft in the right foreground; Dad yanks the tarp
- act / faces: Dad grabs the hem and pulls hard: tarp morph `PullDown` 0 -> 1 on "down" (snap 6 Hz, overshoot), hiding the painted side; he hides the brush behind his back and puts on a smile (face `happy` on "fast")
- props / dress: `bt2_boat_tarp` PullDown, the tie-down `Tie_0..7` taut, paint can kicked behind his foot
- reads: he hides it from Daniel on purpose: a secret. Daniel saw only the tarp.

- sound: `tarp_whump` (port) on "down" (36.38), tarp on screen; `amb` day

### Line 16 - "At noon, the whole town came to the dock." (37.37-39.48, voice 37.42-39.35)

- words: At<sub>37.43</sub> noon,<sub>37.55</sub> the<sub>38.07</sub> whole<sub>38.17</sub> town<sub>38.39</sub> came<sub>38.69</sub> to<sub>38.89</sub> the<sub>39.03</sub> dock.<sub>39.15</sub>
- look: `day` · set: PIER root -> PIER

**16a** · cut @ start (37.37) · **0.76 s** · insert (banner) · low, 30 deg up
- cam: L banner centre · arel 0 · e -28 · r 4.2 · fov 40 · push 10 %
- in frame: nobody
- act / faces: banner and lantern strings sway
- props / dress: `fs_banner_pole` x2 "PICKING DAY" against the golden sky, `fs_lantern_string` across, the `townhall` belfry behind
- reads: the day has come.

**16b** · cut @ "whole" (38.13) · **1.35 s** · MS -> crowd wall · low, frontal, from the pier head · Daniel partial
- cam: L (0, 2.2, -30) · from (0.6, 1.9, -41) (deck +0.3) · fov 44 · push 8 %
- in frame: the town (c0-c35, fish1, fish2, guard, Mom, Dad with Mia) walking out along the pier toward camera, faces readable in the first rows; Daniel in the second row beside Mom (blue hoodie, small but visible)
- act / faces: `walk` crowd, staggered, `sadwalk` for some; faces `normal` / `worried`; kids hold hands
- props / dress: `bt2_pier_seg` with lamps, bunting, `bt2_net_floats` on the rails
- reads: "the whole town came to the dock": everybody, including Daniel's family.

- sound: `murmur` dur 1.4 + `shuffle` dur 1.4 (crowd on screen, 16b); `step` s wood crowd (on screen)

### Line 17 - "The mayor held up a big bowl full of names," (39.48-41.64, voice 39.53-41.51)

- words: The<sub>39.54</sub> mayor<sub>39.66</sub> held<sub>39.84</sub> up<sub>40.04</sub> a<sub>40.16</sub> big<sub>40.28</sub> bowl<sub>40.46</sub> full<sub>40.76</sub> of<sub>40.94</sub> names.<sub>41.08</sub>
- look: `day` · set: PIER HEAD (the podium)

**17a** · cut @ start (39.48) · **0.76 s** · MS -> MCU · LOW, hero, 35 deg up
- cam: L mayor.head · arel -15 · e -30 · r 4.4 · fov 42 · push 10 %
- in frame: the mayor (`av2_mayor`, top hat, teal band) stepping up on `bt2_podium`; behind him the **tarped boat** at its mooring
- act / faces: steps up (spring), raises both arms (armsUp snap on "held"); face `normal` (solemn)
- props / dress: `bt2_podium` (crate stand, dark green cloth, brass rail), the tarped `bt2_boat_new` right of frame, sky
- reads: the mayor runs the ceremony; Dad's boat sits right behind him (plant).

**17b** · cut @ "big" (40.24) · **1.40 s** · insert (CU prop) · low, 25 deg up · **CRASH**
- cam: L bowl (GripL/GripR midpoint) · arel 0 · e -22 · r 1.8 · fov 36 · push 6 %, CRASH 0.25 crashAt "bowl"
- in frame: the mayor's gloved hands and chest
- act / faces: holds the bowl high, slips shift inside
- props / dress: `bt2_name_bowl` (glass, 80 folded slips, pencil names TOM, LILY, MIA, SAM legible on a few)
- reads: a bowl full of names: a lottery... supposedly.

- sound: `murmur` g 0.4 hushes to silence on "names"; `creak` of the podium planks as he steps up (podium on screen, 17a)

### Line 18 - "but he didn't even put his hand in." (41.64-43.08, voice 41.69-42.95)

- words: But<sub>41.70</sub> he<sub>41.86</sub> didn't<sub>41.94</sub> even<sub>42.08</sub> put<sub>42.24</sub> his<sub>42.36</sub> hand<sub>42.48</sub> in.<sub>42.68</sub>
- look: `day` · set: PIER HEAD

**18a** · cut @ start (41.64) · **1.44 s** · CU (prop + hand) · eye level, slightly high on the bowl rim · Daniel partial
- cam: L bowl rim · arel +20 · e +10 · r 1.6 · fov 36 · push 12 %
- in frame: the mayor's hand hovering over the bowl; Daniel soft in the background crowd, front row
- act / faces: the hand hovers, then rests flat on the rim on "hand" (wd) and stays there; the slips stay untouched
- props / dress: `bt2_name_bowl`
- reads: he does not draw a name. The lottery is fake.

- sound: silence (`murmur` off), `amb` day low

### Line 19 - "He just looked right at me. Daniel, he said." (43.08-45.71, voice 43.13-45.58)

- words: He<sub>43.14</sub> just<sub>43.22</sub> looked<sub>43.34</sub> right<sub>43.58</sub> at<sub>43.76</sub> me.<sub>43.92</sub> "Daniel,"<sub>44.58</sub> he<sub>45.18</sub> said.<sub>45.28</sub>
- look: `day` · set: PIER HEAD

**19a** · cut @ start (43.08) · **0.80 s** · CU · low
- cam: L mayor.head · arel -20 · e -12 · r 3.4 · fov 40 · push 10 %
- in frame: the mayor
- act / faces: eyes slide to Daniel (lookAt dan, head turn spring 2.2 Hz); face `normal` -> `f_c_smug` on "right" (wd)
- props / dress: top hat against the sky, lantern string
- reads: he already knows who.

**19b** · cut @ "me" (43.88) · **0.66 s** · OTS (mayor) -> Daniel MCU · high-ish over the hat brim (he is on the podium) · Daniel readable
- cam: P (mayor right shoulder + 0.4 up) -> L dan.head · fov 44 · push 8 %, roll [0, 1.5]
- in frame: the top hat brim soft in the top-left corner; Daniel in the front row; crowd heads turning to him
- act / faces: crowd lookAt dan (staggered springs); Daniel face `worried`
- props / dress: -
- reads: everyone turns to Daniel.

**19c** · cut @ "Daniel" (44.54) · **1.17 s** · CU (crash) · low · **CRASH** · Daniel readable
- cam: L dan.head · arel +15 · e -8 · r 2.4 · fov 38 · CRASH 0.40 on the cut
- in frame: Daniel
- act / faces: face `shock` -> `scared` at 0.5 of the shot; step back half a pace
- props / dress: -
- reads: "Daniel." He is picked.

- sound: `zoom` 0.12 s before "Daniel", `sting` on "Daniel" (44.58) **FLASH 4**; `gasp` (crowd, mouths on screen in 19b)


---

## Act 2 - lines 20-39 (thrown into the sea, the tarp, DANIEL, the deal, the monster, the rope)

### Line 20 - "Mia screamed. She bit the guard who grabbed me." (45.71-48.25, voice 45.76-48.12)

- words: Mia<sub>45.88</sub> screamed.<sub>45.94</sub> She<sub>46.84</sub> bit<sub>46.94</sub> the<sub>47.10</sub> guard<sub>47.28</sub> who<sub>47.48</sub> grabbed<sub>47.62</sub> me.<sub>47.84</sub>
- look: `day` · set: PIER HEAD (front row)

**20a** · cut @ start (45.71) · **1.09 s** · CU (crash) · low · **CRASH**
- cam: L mia.head · arel +10 · e -14 · r 2.2 · fov 36 · CRASH 0.30 on "screamed" (crashAt "screamed")
- in frame: Mia (day clothes) beside Mom; Mom's hand on her shoulder
- act / faces: face `f_c_scream`, head back, fists down (armsUp 0.3 then down)
- props / dress: -
- reads: Mia screams: she knows what happens to the picked kid.

**20b** · cut @ "She" (46.80) · **1.45 s** · MS (3 people) · low, 0.6 above the deck · Daniel readable
- cam: L guard hand on Daniel's arm · arel +30 · e -10 · r 3.8 · fov 44 · push 10 %
- in frame: the guard (`av_crowd_28` + `bt2_guard_cap`) gripping Daniel's arm, Mia clamped on the guard's other hand
- act / faces: on "bit" (wd) Mia bites the guard's hand; he jerks back (pop) face `f_c_angry_open`; Daniel pulled, face `scared`
- props / dress: -
- reads: a guard grabs Daniel; Mia fights for her brother.

- sound: `f_c_scream` mouth on screen: `gasp` g 0.4 crowd; `hit` g 0.3 on the bite (on screen); `step` s wood scuffle

### Line 21 - "I looked at Mom." (48.25-49.14, voice 48.30-49.01)

- words: I<sub>48.31</sub> looked<sub>48.43</sub> at<sub>48.55</sub> Mom.<sub>48.69</sub>
- look: `day` · set: PIER HEAD

**21a** · cut @ start (48.25) · **0.89 s** · near face (Daniel profile) + far face (Mom) · eye level, beside Daniel · Daniel readable
- cam: P 1.2 u off Daniel's left cheek (his profile + glasses big in the right third) -> L mom.head · fov 42 · push 10 %
- in frame: Daniel in profile, sharp, right third (glasses, hood); Mom 3 u away, front row, smaller
- act / faces: Daniel turns his head to her (lookAt mom, spring); face `scared`; Mom looks back for a beat, face `sad`
- props / dress: -
- reads: Daniel looks to Mom for help.

- sound: silence + `amb` day

### Line 22 - "I'm sorry, she said." (49.14-50.52, voice 49.19-50.39)

- words: "I'm<sub>49.20</sub> sorry,"<sub>49.38</sub> she<sub>49.94</sub> said.<sub>50.10</sub>
- look: `day` · set: PIER HEAD

**22a** · cut @ start (49.14) · **1.38 s** · CU · low
- cam: L mom.head · arel -15 · e -10 · r 2.6 · fov 38 · push 8 %
- in frame: Mom
- act / faces: `talk` (small), face `f_c_cry` (tears) on "sorry" (wd); she lowers her eyes on "said"
- props / dress: lantern string out of focus
- reads: "I'm sorry": she is not going to help. She knew.

- sound: none

### Line 23 - "Two fishermen grabbed my arms and legs and swung me over the edge." (50.52-53.44, voice 50.57-53.31)

- words: Two<sub>50.60</sub> fishermen<sub>50.72</sub> grabbed<sub>50.96</sub> my<sub>51.28</sub> arms<sub>51.50</sub> and<sub>51.74</sub> legs<sub>51.92</sub> and<sub>52.10</sub> swung<sub>52.32</sub> me<sub>52.56</sub> over<sub>52.72</sub> the<sub>52.86</sub> edge.<sub>52.98</sub>
- look: `day` · set: PIER HEAD (south edge)

**23a** · cut @ start (50.52) · **1.76 s** · MS (3 people) · low, deck level · Daniel readable
- cam: L dan.head · arel +35 · e -12 · r 4.2 · fov 44 · push 10 %
- in frame: fish1 + fish2 step in from both sides and lift Daniel (fish1 under the arms, fish2 the legs)
- act / faces: Daniel `kick` + struggle (pose `fall` 0.4), face `scared`; fish1 face `normal`, fish2 `normal`; the lift on "grabbed" on snap()
- props / dress: the pier-head kerb, a cleat, the sea behind
- reads: two fishermen carry Daniel to the edge.

**23b** · cut @ "swung" (52.28) · **1.16 s** · MS from below · LOW from 0.4 above the water, 50 deg up · Daniel readable
- cam: L dan.head (held over the edge) · from the water (5.5, 0.4, -48) · fov 46 · push 10 %, roll [0, 2]
- in frame: Daniel held horizontally over the edge, the two men above, crowd faces along the rail, sky
- act / faces: swing back and forth (pendulum 0.9 Hz, 25 deg) starting on "swung"
- props / dress: the underside of the pier head (piles, cross-bracing, algae band), a ladder
- reads: he is about to be thrown into the sea.

- sound: `step` s wood (on screen); `lap` on the piles (23b, piles on screen); `murmur` crowd

### Line 24 - "One, two, three!" (53.44-55.71, voice 53.49-55.56)

- words: "One,<sub>53.54</sub> two,<sub>54.30</sub> three!"<sub>55.00</sub>
- look: `day` · set: PIER HEAD edge (Daniel's POV)

**24a** · cut @ start (53.44) · **1.52 s** · MCU (POV swing) · Daniel's POV, swinging
- cam: P Daniel's head (he is the camera) -> L fish1.head · fov 46 · pan 30 deg back and forth in step with the swing, roll [-3, 3]
- in frame: fish1 counting, fish2 beside him; the crowd and sky whip past
- act / faces: fish1 `talk` on each count, face `normal`; crowd faces `worried`
- props / dress: -
- reads: "One, two": the count, from Daniel's point of view.

**24b** · cut @ "three" (54.96) · **0.75 s** · ECU (crash) · low · **CRASH** · Daniel readable
- cam: L dan.head · arel +5 · e -10 · r 1.6 · fov 36 · CRASH 0.35 on the cut
- in frame: Daniel
- act / faces: face `scared`, glasses on; the release on "three" (he leaves the frame top-right in the last 0.2 s)
- props / dress: sky
- reads: he is thrown.

- sound: `swish` on each swing (bodies on screen); `whoosh` on the release (55.4)

### Line 25 - "My glasses flew off, and I hit the freezing black water." (55.71-58.46, voice 55.76-58.33)

- words: My<sub>55.77</sub> glasses<sub>55.89</sub> flew<sub>56.21</sub> off,<sub>56.49</sub> and<sub>56.97</sub> I<sub>56.99</sub> hit<sub>57.07</sub> the<sub>57.19</sub> freezing<sub>57.35</sub> black<sub>57.65</sub> water.<sub>57.93</sub>
- look: `day` · set: PIER HEAD -> water

**25a** · cut @ start (55.71) · **1.32 s** · CU (Daniel + glasses) · low, against the sky · Daniel readable
- cam: L dan.head (in the air, falling) · arel 0 · e -20 · r 2.6 · fov 40 · push 6 %, roll [0, 3]
- in frame: Daniel mid-air, arms out
- act / faces: `bt_glasses` fly off his face on "flew" (wd): an arc toward camera, spinning; his face swaps from `scared` (round eyes) to **`f_c_terror`** (dot eyes, no glasses) at the same frame
- props / dress: `bt_glasses` (scale 0.95), the pier-head edge at frame top
- reads: his glasses are gone: from here on Daniel has no glasses (dot-eye faces), but the blue hoodie keeps him readable.

**25b** · cut @ "hit" (57.03) · **1.43 s** · MS (splash) · water level, 0.25 up · **CRASH** · Daniel partial
- cam: L SplashSpot (5.5, 0.4, -48.2) · arel -20 · e -4 · r 4.5 · fov 42 · CRASH 0.30 on the cut
- in frame: Daniel enters the water feet-first; only the splash and his hood for the first 0.3 s
- act / faces: splash cards + foam ring + spray falling; ripples spread in the Reflector; the glasses plop in at 0.5 of the shot
- props / dress: the pier piles behind, the hull of the tarped boat at frame right
- reads: "freezing black water": he is in the sea, right next to Dad's boat.

- sound: `whoosh` as the glasses fly (on screen); `splash` (big) on "hit" (57.07), splash on screen; `splash_s` for the glasses (on screen); `sting` on "hit" **FLASH 5**; `amb` underwater muffle 0.3 s (optional)

### Line 26 - "I came up, coughing." (58.46-59.72, voice 58.51-59.59)

- words: I<sub>58.55</sub> came<sub>58.59</sub> up,<sub>58.79</sub> coughing.<sub>59.19</sub>
- look: `day` · set: water by the pier head

**26a** · cut @ start (58.46) · **1.26 s** · CU · water level, 0.15 above the surface · Daniel readable
- cam: L dan.head (surfacing) · arel +10 · e -3 · r 2.2 · fov 38 · push 8 %
- in frame: Daniel bursts up into frame from below on "up" (wd)
- act / faces: `float` pose, coughing on "coughing" (head jerks x3, pop springs), wet hair flattened; face `f_c_terror` -> `f_c_worried`; water streams off (drip cards)
- props / dress: the pier underside behind him: piles with the wet algae band, cross-bracing; the water mirror in the bottom third
- reads: he is alive, in the water, no glasses.

- sound: `splash_s` on "up" (he breaks the surface on screen); `gasp` on "coughing" (his mouth on screen); `lap` piles

### Line 27 - "And right then, the wind ripped the tarp off Dad's new boat." (59.72-62.49, voice 59.77-62.36)

- words: And<sub>59.78</sub> right<sub>59.88</sub> then,<sub>60.04</sub> the<sub>60.52</sub> wind<sub>60.62</sub> ripped<sub>60.86</sub> the<sub>61.10</sub> tarp<sub>61.28</sub> off<sub>61.46</sub> Dad's<sub>61.64</sub> new<sub>61.94</sub> boat.<sub>62.06</sub>
- look: `day (gust)` · set: PIER HEAD + water

**27a** · cut @ start (59.72) · **1.10 s** · MS (crowd + banner) · low, from the edge
- cam: L banner (0, 4.0, -38) · arel -25 · e -18 · r 6.5 · fov 46 · pan 8 deg right, roll [0, -2]
- in frame: front rows of the crowd grabbing hats and coats; Mom and Dad among them
- act / faces: the gust: `fs_banner_pole` banners and `fs_lantern_string` whip (sway x3 amplitude), coats flap, two hats fly; faces `worried`
- props / dress: banner, lanterns, cloud shadow sweeping across the pier (the sun dims 20 % from here: the start of the weather turn)
- reads: a sudden strong wind.

**27b** · cut @ "ripped" (60.82) · **1.67 s** · OTS (Daniel in the water) -> the boat MS · water level, behind his head · Daniel partial
- cam: P behind Daniel's head at the surface (0.4 behind, 0.25 up) -> L boat midship (10.6, 1.6, -41.5) · fov 46 · push 10 %
- in frame: Daniel's wet hair and hood in the bottom-left foreground; the boat
- act / faces: the tarp ties snap (`Tie_0..7` free, staggered 60 ms), the tarp `Billow` -> `Peel` -> `Fly`: it lifts off and sails up and out of frame top by "boat"; the hull is revealed (green, cream strake) but the name side is still turned away/at a grazing angle
- props / dress: `bt2_boat_tarp` morph sequence, `bt2_boat_new` uncovered, the mast and furled sail
- reads: the wind tears the tarp off Dad's boat, in front of Daniel.

- sound: `gust` (port) under 27a (banners on screen); `tarp_flap` then `tarp_rip` on "ripped" (60.86), tarp on screen; `whoosh` as it flies (on screen)

### Line 28 - "On the side, in fresh white paint, it said, Daniel." (62.49-66.14, voice 62.54-65.49)

- words: On<sub>62.56</sub> the<sub>62.64</sub> side,<sub>62.76</sub> in<sub>63.24</sub> fresh<sub>63.36</sub> white<sub>63.60</sub> paint,<sub>63.84</sub> it<sub>64.32</sub> said...<sub>64.40</sub> DANIEL.<sub>65.38</sub>
- look: `day` · set: water by the boat

**28a** · cut @ start (62.49) · **0.83 s** · MCU · low, water level, looking up past him at the hull · Daniel readable
- cam: L dan.head · arel +30 · e -6 · r 3.2 · fov 42 · push 8 %
- in frame: Daniel treading water, the boat's hull towering behind him
- act / faces: he turns his head up to the hull (lookAt hull); face `f_c_worried`
- props / dress: his reflection broken by ripples (the per-act hero reflection composition), hull fenders
- reads: he looks up at the side of the boat.

**28b** · cut @ "fresh" (63.32) · **1.04 s** · ECU insert (paint) · eye level on the hull
- cam: L hull plank under the name (letter bottoms only) · arel 0 · e 0 · r 1.1 · fov 34 · pan up 6 deg (tilt) toward the letters, stop before they read
- in frame: nobody
- act / faces: fresh white drips run straight down the green planks (drip animation 0.1 u/s, gloss)
- props / dress: `bt2_boat_new` name meshes `NameF_*` (bottom edges + drips in frame), roughness 0.2 wet paint
- reads: "fresh white paint": just painted.

**28c** · cut @ "said" (64.36) · **1.78 s** · insert -> crash on the name · low, 10 deg up, from the water · **CRASH**
- cam: L the name centre · arel -25 · e -10 · r 6 · fov 40 · truck 1.5 u along the hull + push 4 %, CRASH 0.35 crashAt "DANIEL"
- in frame: nobody (the word is the subject)
- act / faces: the letters slide in from frame right D, A, N... at "DANIEL" the crash lands with the full word filling ~80 % of the frame width, upright, readable
- props / dress: **DANIEL** in chunky white brushed capitals on the green hull (acceptance from ASSETS 4.1: reads at 120 px)
- reads: the boat was painted with his name: Dad's new boat is his payment for Daniel.

- sound: `lap` on the hull (on screen); `zoom` 0.12 s before "DANIEL", `sting` on "DANIEL" (65.38) **FLASH 6**; `drone` swell from 28c into line 29

### Line 29 - "That's the deal in this town." (66.14-67.52, voice 66.19-67.39)

- words: That's<sub>66.21</sub> the<sub>66.51</sub> deal<sub>66.61</sub> in<sub>66.79</sub> this<sub>66.93</sub> town.<sub>67.07</sub>
- look: `day` · set: PIER HEAD

**29a** · cut @ start (66.14) · **1.38 s** · MS two-shot (near Dad + far mayor) -> insert · low
- cam: L the key between their hands · arel +40 · e -14 · r 3.0 · fov 40 · push 15 %
- in frame: Dad (near, three-quarter back, sou'wester), the mayor (far, facing us)
- act / faces: the mayor presses `bt2_boat_key` into Dad's palm on "deal" (wd); handshake; mayor face `f_c_smug`, Dad face `normal` (eyes down on the key, never toward the water)
- props / dress: `bt2_boat_key` (brass on a cork float tag) big in the middle of frame
- reads: the deal is closed: the mayor gives Dad the key.

- sound: `chime` g 0.2 (the key jingle, on screen)

### Line 30 - "Give the sea your kid, and the town gives you a brand new boat." (67.52-70.39, voice 67.57-70.26)

- words: Give<sub>67.58</sub> the<sub>67.70</sub> sea<sub>67.86</sub> your<sub>68.00</sub> kid,<sub>68.16</sub> and<sub>68.64</sub> the<sub>68.76</sub> town<sub>68.86</sub> gives<sub>69.06</sub> you<sub>69.22</sub> a<sub>69.36</sub> brand<sub>69.48</sub> new<sub>69.70</sub> boat.<sub>69.90</sub>
- look: `day` · set: water, then QUAY (photo wall)

**30a** · cut @ start (67.52) · **1.30 s** · MS (Daniel + reflection) · low, 0.3 above the water · Daniel readable
- cam: L dan.head · arel -15 · e -4 · r 4.2 · fov 46 · push 8 %
- in frame: Daniel alone in the water, small waves; above him the pier edge lined with the town's faces (silhouettes against the sky)
- act / faces: treads water, face `f_c_worried`; nobody on the edge moves to help
- props / dress: Reflector: his reflection under him (hero reflection composition, act 2)
- reads: "give the sea your kid": the town just gave him to the sea.

**30b** · cut @ "town" (68.82) · **1.57 s** · insert (photo wall) · eye level
- cam: L frame 1 -> L1 frame 5 on the wall · fov 36 · pan 12 deg right + push 6 %, roll [0, 1.5]
- in frame: nobody (people are inside the photos)
- act / faces: -
- props / dress: 5 `frame` on the harbour-office wall (`bt2_boathouse` front wall at the pier root), each a sepia `bakePhoto` of a different crowd father beside a brand-new boat with a painted kid's name: TOM, LILY, SAM, EMMA, ROSE (the same names as the plaque in 0b); the 6th hook is empty
- reads: it has happened every seven years: each family that lost a kid got a new boat with the kid's name on it.

- sound: `lap` + `waves` (sea on screen, 30a); silence on the photos, the `drone` holds

### Line 31 - "The mayor didn't pick me." (70.39-71.48, voice 70.44-71.35)

- words: The<sub>70.45</sub> mayor<sub>70.57</sub> didn't<sub>70.71</sub> pick<sub>70.97</sub> me.<sub>71.11</sub>
- look: `day` · set: PIER HEAD

**31a** · cut @ start (70.39) · **1.09 s** · MCU · low
- cam: L mayor.head · arel +25 · e -14 · r 3.6 · fov 42 · push 8 %
- in frame: the mayor, bowl tucked under one arm
- act / faces: pats the bowl, face `f_c_smug`; the slips still all inside
- props / dress: `bt2_name_bowl` full, untouched
- reads: the mayor never picked.

- sound: none

### Line 32 - "My parents did. They sold me for a boat." (71.48-74.26, voice 71.53-73.71)

- words: My<sub>71.54</sub> parents<sub>71.66</sub> did.<sub>71.96</sub> They<sub>72.56</sub> sold<sub>72.68</sub> me<sub>72.94</sub> for<sub>73.12</sub> a<sub>73.28</sub> boat.<sub>73.40</sub>
- look: `day` · set: PIER HEAD edge (from the water)

**32a** · cut @ start (71.48) · **1.16 s** · near face + far face · LOW from the water, 40 deg up
- cam: L dad.head · from (4, 0.4, -47.8) · fov 42 · push 10 %
- in frame: Dad (near, at the edge) and Mom (farther, a step behind) looking down; a paper in Dad's hand
- act / faces: both still; Dad face `normal`, Mom face `sad`; Dad folds the paper away on "did"
- props / dress: a canvas-texture contract in Dad's hand (`poster()` / `canvasTex`), sky
- reads: "my parents did": his own parents, standing there, a paper in hand.

**32b** · cut @ "sold" (72.64) · **1.62 s** · ECU insert (the paper) · eye level · **CRASH**
- cam: L contract · arel 0 · e +5 · r 0.9 · fov 34 · CRASH 0.30 on the cut
- in frame: Dad's fingers
- act / faces: the paper unfolds in the wind (morph or 2-plane hinge)
- props / dress: contract canvas: "PICKING DAY AGREEMENT · ONE (1) NEW BOAT · FOR: DANIEL" with Dad's signature and the town seal (big, black, legible)
- reads: "they sold me for a boat", in writing.

- sound: `swish` g 0.3 paper (on screen); `sting` on "sold" (72.68) **FLASH 7**

### Line 33 - "That's why Mom wouldn't look at me." (74.26-75.69, voice 74.31-75.56)

- words: That's<sub>74.32</sub> why<sub>74.52</sub> Mom<sub>74.66</sub> wouldn't<sub>74.86</sub> look<sub>75.10</sub> at<sub>75.24</sub> me.<sub>75.36</sub>
- look: `day` · set: water -> PIER HEAD edge

**33a** · cut @ start (74.26) · **1.43 s** · near face (Daniel 3/4, in the water) + far face (Mom on the edge) · LOW, from the surface beside him · Daniel readable
- cam: P 1.4 u off Daniel's right cheek at the surface (his 3/4 face big, bottom-left) -> L mom.head on the edge · fov 40 · push 12 %
- in frame: Daniel's wet face (dot eyes, `f_c_worried`) in the bottom-left; Mom at the edge above
- act / faces: Mom turns her face away from him on "look" (wd), hand to her mouth; face `f_c_cry`
- props / dress: the pier edge, a lamp post
- reads: now he understands why she would not look at him this morning.

- sound: none

### Line 34 - "That's why the mayor didn't need the bowl." (75.69-77.31, voice 75.74-77.18)

- words: That's<sub>75.75</sub> why<sub>75.91</sub> the<sub>76.03</sub> mayor<sub>76.13</sub> didn't<sub>76.35</sub> need<sub>76.57</sub> the<sub>76.71</sub> bowl.<sub>76.85</sub>
- look: `day` · set: PIER HEAD (podium)

**34a** · cut @ start (75.69) · **1.62 s** · MCU -> insert · low
- cam: L bowl on the podium (mayor.head in the top third) · arel -20 · e -12 · r 2.8 · fov 40 · push 12 %
- in frame: the mayor
- act / faces: sets the bowl down on the podium rail without looking at it on "need" (wd), dusts his gloves; face `f_c_smug`
- props / dress: `bt2_name_bowl` full of unused names, `bt2_podium`
- reads: the bowl was only for show.

- sound: `knock_glass` g 0.4 when the bowl touches the rail (on screen)

### Line 35 - "Then something huge moved under my feet." (77.31-79.22, voice 77.36-79.09)

- words: Then<sub>77.37</sub> something<sub>77.49</sub> huge<sub>77.75</sub> moved<sub>78.11</sub> under<sub>78.43</sub> my<sub>78.63</sub> feet.<sub>78.81</sub>
- look: `dusk (the sky turns: a cloud bank swallows the sun)` · set: water -> UNDER

**35a** · cut @ start (77.31) · **0.76 s** · CU · water level · Daniel readable
- cam: L dan.head · arel -10 · e -2 · r 2.2 · fov 38 · push 6 %
- in frame: Daniel in the water, the sky behind him now dark and orange
- act / faces: he freezes, looks down (headX 0.5); face `f_c_worried` -> `f_c_terror` on "moved" (in 35b)
- props / dress: the ripples around him go still
- reads: something is wrong under him.

**35b** · cut @ "moved" (78.07) · **1.15 s** · MS from below · UNDERWATER, looking up 60 deg · Daniel partial
- cam: L dan legs (dan.g + [0, 0.6, 0]) · from 6 u below and 3 u aside · fov 46 · push 10 %
- in frame: Daniel's kicking legs and sneakers silhouetted against the bright rippling surface; the monster body between us and him
- act / faces: `kick` pose; `bt2_monster_body` slides across the frame under his feet (Seg_* undulate), 40 u long, filling frame left to right
- props / dress: `under` look: blue-green exponential fog, light shafts from the surface, the surface seen from below as a bright ripple plane (the Reflector hidden for this pass), rising bubbles
- reads: "something huge moved under my feet": a giant creature right beneath him.

- sound: `rumble` g 0.8 + `drone` (the body on screen, 35b); `bubbles` (port) from his kicking (on screen)

### Line 36 - "It was bigger than the whole dock," (79.22-80.60, voice 79.27-80.47)

- words: It<sub>79.28</sub> was<sub>79.36</sub> bigger<sub>79.46</sub> than<sub>79.68</sub> the<sub>79.84</sub> whole<sub>79.96</sub> dock.<sub>80.18</sub>
- look: `dusk` · set: PIER HEAD from above (place)

**36a** · cut @ start (79.22) · **1.38 s** · top-down (place) · TOP-DOWN, pitch -85
- cam: P (3, 34, -44) -> L (3, 0, -45) · fov 48 · PULL-OUT 10 % (the scale grows)
- in frame: Daniel a small blue dot by the boat; the crowd a ring of heads on the pier head
- act / faces: `bt_monster_shadow` (scaled to 40 u) slides under the pier head and out the other side, longer and wider than the whole pier head; the water darkens over it
- props / dress: the T-shaped pier head, the boat (uncovered, name up), lamps
- reads: "bigger than the whole dock": size comparison in one image.

- sound: `rumble` continues (shadow on screen); `gasp` crowd (heads on screen)

### Line 37 - "and it was coming up." (80.60-81.79, voice 80.65-81.44)

- words: And<sub>80.66</sub> it<sub>80.74</sub> was<sub>80.82</sub> coming<sub>80.92</sub> up.<sub>81.14</sub>
- look: `under` · set: UNDER

**37a** · cut @ start (80.60) · **1.19 s** · ECU (the eye) · UNDERWATER, frontal · **CRASH**
- cam: L eye (GlowEye) · arel 0 · e +5 · r 4.0 · fov 40 · push 15 %, CRASH 0.35 crashAt "up"
- in frame: nobody human
- act / faces: `bt2_monster_eye` rises toward camera out of the dark; LidTop / LidBottom open on "coming" (wd), Pupil narrows (scale x 1 -> 0.4) on "up"; bubbles stream past
- props / dress: `bt2_monster_eye` (amber-green iris, faint emissive), barnacles, fog
- reads: "and it was coming up": it is looking at him and rising.

- sound: `bubbles` (on screen); `growl` (port) low under the eye (eye on screen); `sting` on "up" (81.14) **FLASH 8**

### Line 38 - "Then a rope splashed down right next to me." (81.79-84.16, voice 81.84-84.03)

- words: Then<sub>81.85</sub> a<sub>82.29</sub> rope<sub>82.43</sub> splashed<sub>82.61</sub> down<sub>83.05</sub> right<sub>83.33</sub> next<sub>83.47</sub> to<sub>83.67</sub> me.<sub>83.81</sub>
- look: `dusk` · set: water by the boat

**38a** · cut @ start (81.79) · **0.78 s** · CU · water level · Daniel readable
- cam: L dan.head · arel +20 · e -3 · r 2.2 · fov 38 · push 8 %
- in frame: Daniel
- act / faces: spins in the water looking for the shape; face `f_c_terror`
- props / dress: dark water, foam
- reads: he is panicking.

**38b** · cut @ "splashed" (82.57) · **1.59 s** · MS (rope + Daniel) · water level, 0.3 up · **CRASH** · Daniel readable
- cam: L midpoint Daniel / rope end · arel -30 · e -4 · r 3.4 · fov 42 · CRASH 0.25 on the cut
- in frame: Daniel and the rope end
- act / faces: a rope (code `TubeGeometry` on a sagging curve, `RopeTwist` texture) slaps into the water a metre from him; he grabs it on "next" (wd); the rope rises up out of frame top toward the boat
- props / dress: the rope, a small splash, the boat's bow edge at frame top-right
- reads: "a rope splashed down right next to me": help from somewhere above.

- sound: `rope_slap` (port) + `splash_s` on "splashed" (82.61), rope on screen; `rope_grab` (port) on "next" (his hands on screen)

### Line 39 - "While everyone was watching me, Mia had climbed onto Dad's new boat." (84.16-87.16, voice 84.21-87.03)

- words: While<sub>84.32</sub> everyone<sub>84.32</sub> was<sub>84.60</sub> watching<sub>84.78</sub> me,<sub>85.04</sub> Mia<sub>85.66</sub> had<sub>85.66</sub> climbed<sub>85.82</sub> onto<sub>86.06</sub> Dad's<sub>86.32</sub> new<sub>86.60</sub> boat.<sub>86.74</sub>
- look: `dusk` · set: PIER HEAD edge (from the water) -> the boat

**39a** · cut @ start (84.16) · **1.46 s** · crowd wall · LOW from the water, 35 deg up
- cam: L (2, 2.6, -45) (edge row of heads) · from (4, 0.5, -49) · fov 48 · push 8 %, roll [0, 1.5]
- in frame: a wall of 12 faces at the pier edge looking down (c0-c11, fish1, fish2, the mayor, Mom, Dad)
- act / faces: all lookAt the water near Daniel; faces `f_c_shock` (crowd), Mom `f_c_cry`, Dad `shock`
- props / dress: lamps lit (dusk), halos
- reads: everybody is watching Daniel... (so nobody watches the boat).

**39b** · cut @ "Mia" (85.62) · **1.54 s** · MS -> MCU, the boat rail · LOW from the water, 30 deg up · **CRASH**
- cam: L mia.head at the bow rail (RailSpotF) · arel -20 · e -25 · r 4.0 · fov 42 · CRASH 0.25 on the cut, then 4 % creep
- in frame: Mia leaning over the bow rail of the new boat, rope in both hands
- act / faces: rope tight from her hands down out of frame; hair and sail flutter; face `f_c_brave`
- props / dress: `bt2_boat_new` bow, rail, the DANIEL name readable in the bottom of frame, the furled sail rattling
- reads: Mia sneaked onto the boat and threw him that rope.

- sound: `murmur` crowd (on screen 39a); `boat_creak` (the boat on screen 39b); `rope_creak` (port) as the rope takes his weight (rope on screen)


---

## Act 3 - lines 40-58 (the climb, the jaws, the knife, the escape, the end)

### Line 40 - "She threw me the rope." (87.16-88.15, voice 87.21-88.02)

- words: She<sub>87.28</sub> threw<sub>87.34</sub> me<sub>87.54</sub> the<sub>87.68</sub> rope.<sub>87.76</sub>
- look: `dusk` · set: the boat (bow rail)

**40a** · cut @ start (87.16) · **0.99 s** · OTS (Mia) -> Daniel in the water · high, over her shoulder (on an object/place-like down-shot) · Daniel readable
- cam: P over Mia's right shoulder at the rail -> L dan.head in the water · fov 42 · push 10 %
- in frame: Mia's hair and shoulder soft top-left; Daniel below clutching the rope, face up to us
- act / faces: Mia hauls the rope (pull beats on pop); Daniel face `f_c_brave`
- props / dress: the rope line from her hands to him, the hull side with rub rails
- reads: she is the one on the other end of the rope.

- sound: `rope_creak` (rope on screen)

### Line 41 - "Climb, Daniel! She screamed." (88.15-89.89, voice 88.20-89.76)

- words: "Climb,<sub>88.32</sub> Daniel!"<sub>88.76</sub> she<sub>89.16</sub> screamed.<sub>89.32</sub>
- look: `dusk` · set: water -> the bow

**41a** · cut @ start (88.15) · **1.74 s** · near face (Daniel 3/4, looking up) + far face (Mia) · LOW from the water, 45 deg up · Daniel readable
- cam: P 1.3 u off Daniel's left cheek at the hull -> L mia.head · fov 40 · push 12 %, roll [0, -1.5]
- in frame: Daniel's wet face looking up (`f_c_terror`), bottom-left, rope in his fists; Mia screaming down over the rail against the dark orange sky
- act / faces: Mia face `f_c_scream`, `talk` with big gestures (point down on "Climb"), hair whipping
- props / dress: the rail, the mast
- reads: "Climb, Daniel!"

- sound: none (her voice is the narrator's line)

### Line 42 - "I climbed as fast as I could." (89.89-91.39, voice 89.94-91.26)

- words: I<sub>89.95</sub> climbed<sub>90.03</sub> as<sub>90.31</sub> fast<sub>90.47</sub> as<sub>90.71</sub> I<sub>90.85</sub> could.<sub>90.97</sub>
- look: `dusk` · set: the hull side

**42a** · cut @ start (89.89) · **0.54 s** · MS climbing · LOW from the water along the hull · Daniel readable
- cam: L dan.head on the hull · arel +60 (along the hull) · e -20 · r 4.4 · fov 44 · push 8 %
- in frame: Daniel climbing `ClimbRope` at `ClimbSpotF`, feet on the rub rails
- act / faces: `climb` clip, stride-locked to the rope; water streaming off his hoodie; face `f_c_terror`
- props / dress: hull planks, rub rails, the DANIEL name in the background, water bulging behind him
- reads: he climbs out of the water.

**42b** · cut @ "fast" (90.43) · **0.96 s** · CU from above · TOP-DOWN-ish over the rail, pitch -55 · Daniel readable
- cam: P (above the rail, 1.6 out) -> L dan.head · fov 40 · push 12 %
- in frame: Daniel's face coming up toward camera, Mia's hands entering frame and grabbing his hood
- act / faces: face `f_c_terror`; behind him, far below, the water swells into a dome and starts to foam
- props / dress: rail, foam dome
- reads: he is almost up, and something is surfacing right under him.

- sound: `rope_creak` (on screen); `rumble` swell (the dome on screen)

### Line 43 - "A giant mouth came up out of the water." (91.39-93.30, voice 91.44-93.17)

- words: A<sub>91.52</sub> giant<sub>91.64</sub> mouth<sub>91.96</sub> came<sub>92.26</sub> up<sub>92.44</sub> out<sub>92.60</sub> of<sub>92.72</sub> the<sub>92.78</sub> water.<sub>92.88</sub>
- look: `dusk` · set: water by the bow

**43a** · cut @ start (91.39) · **0.53 s** · MS (place) · water level · Daniel partial
- cam: L foam dome (8.5, 0.5, -47.5) · arel -30 · e -2 · r 9 · fov 44 · push 6 %
- in frame: Daniel's legs at the hull top-right, small
- act / faces: the water bulges, foam rings, small fish jump out
- props / dress: foam, hull
- reads: it is coming up right there.

**43b** · cut @ "mouth" (91.92) · **1.38 s** · low hero (creature) · LOW, water level, 50 deg up · **CRASH** · Daniel partial
- cam: L jaws upper lip · from (4, 0.3, -53) · fov 46 · CRASH 0.40 on the cut
- in frame: Daniel's sneakers at the very top of frame, on the rail
- act / faces: `bt2_monster_jaws` bursts up: JawUpper/JawLower open wide, rows of teeth, `WaterSheet` pouring off the lips, 8 u tall, silhouetted against the dusk sky with a warm rim from the low sun
- props / dress: spray particles, foam ring, the hull at frame right
- reads: "a giant mouth came up out of the water": it is huge and it is right under his feet.

- sound: `jaws_rise` (port) on "mouth" (91.96), jaws on screen; `growl`; `sting` on "mouth" **FLASH 9**; crowd `gasp` is NOT used here (crowd off screen)

### Line 44 - "It snapped shut right where my feet had just been." (93.30-95.42, voice 93.35-95.29)

- words: It<sub>93.37</sub> snapped<sub>93.45</sub> shut<sub>93.75</sub> right<sub>94.05</sub> where<sub>94.25</sub> my<sub>94.39</sub> feet<sub>94.55</sub> had<sub>94.71</sub> just<sub>94.85</sub> been.<sub>94.99</sub>
- look: `dusk` · set: the hull / the deck

**44a** · cut @ start (93.30) · **0.91 s** · MS (jaws + hull) · low, water level · **CRASH** · Daniel partial
- cam: L SnapSpot · arel +20 · e -8 · r 7 · fov 42 · CRASH 0.30 crashAt "snapped", shake 0.04 for 0.25 s at the snap
- in frame: Daniel's legs disappearing over the rail at the top of frame
- act / faces: the jaws snap shut (JawUpper -> 0 in 0.12 s, teeth interlock) on "snapped" (wd) exactly where his sneakers just were; a water blast
- props / dress: `bt2_monster_jaws` closed, spray sheet
- reads: it missed him by a split second.

**44b** · cut @ "where" (94.21) · **1.21 s** · CU (Daniel on deck) + creature behind · low, deck level · Daniel readable
- cam: L dan.head (lying on deck) · arel +15 · e -6 · r 2.6 · fov 40 · push 8 %
- in frame: Daniel sprawled on the deck in the foreground, Mia kneeling beside him; behind the rail the closed jaws sinking
- act / faces: `fall` -> lie, panting; face `f_c_terror`; Mia face `worried`, hand on his shoulder; the jaws sink below the rail by "been"
- props / dress: deck planks, coiled `bt2_rope_coil`, the rail, spray falling like rain
- reads: "right where my feet had just been": he made it on board.

- sound: `jaws_snap` (port) on "snapped" (93.45), jaws on screen; `bodyfall` when he lands on deck (on screen); `splash` as the jaws sink (on screen)

### Line 45 - "Mia grabbed Dad's fishing knife and cut the rope that tied the boat to the dock." (95.42-98.71, voice 95.47-98.58)

- words: Mia<sub>95.53</sub> grabbed<sub>95.67</sub> Dad's<sub>95.93</sub> fishing<sub>96.29</sub> knife<sub>96.45</sub> and<sub>96.69</sub> cut<sub>96.97</sub> the<sub>97.13</sub> rope<sub>97.29</sub> that<sub>97.45</sub> tied<sub>97.61</sub> the<sub>97.77</sub> boat<sub>97.91</sub> to<sub>98.05</sub> the<sub>98.19</sub> dock.<sub>98.29</sub>
- look: `dusk` · set: the boat (stern) + pier-head landing

**45a** · cut @ start (95.42) · **0.99 s** · MCU · low
- cam: L mia.head · arel -25 · e -12 · r 3.0 · fov 40 · push 10 %
- in frame: Mia at the cabin bulkhead
- act / faces: she snatches `bt2_knife` out of its `Sheath` hanging by the tiller on "grabbed" (wd); face `f_c_brave`
- props / dress: `bt2_knife` (wooden handle, brass rivets), the cuddy cabin with warm portholes
- reads: Mia takes Dad's fishing knife.

**45b** · cut @ "knife" (96.41) · **1.46 s** · CU insert (knife + rope) · eye level, slightly high
- cam: L CleatStern (rope on the cleat) · arel +10 · e +15 · r 1.4 · fov 36 · push 10 %
- in frame: Mia's hands; her face at the top edge, gritted
- act / faces: she saws the taut mooring line (code rope from `CleatStern` to `MoorBollard`), fibres popping, from "cut" (wd)
- props / dress: `bt2_knife`, the mooring rope, the brass cleat
- reads: she cuts the boat loose.

**45c** · cut @ "boat" (97.87) · **0.84 s** · MS (the gap) · low, water level between hull and pier
- cam: L the gap between the hull and the pier-head landing · arel 0 · e -6 · r 5 · fov 44 · push 6 %
- in frame: nobody close (legs of the crowd on the pier, blurred)
- act / faces: the line parts on "boat" (wd): the cut end whips back and slaps against the bollard, the hull drifts off, the gap of water widens
- props / dress: `MoorBollard`, the cut rope end, fenders, pier piles
- reads: the boat is free from the dock.

- sound: `knife_saw` (port) from "cut" (96.97), knife on screen; `rope_snap` (port) on "boat" (97.91), rope on screen; `lap` in the widening gap

### Line 46 - "The wind filled the sail, and we started moving." (98.71-101.00, voice 98.76-100.87)

- words: The<sub>98.77</sub> wind<sub>98.93</sub> filled<sub>99.15</sub> the<sub>99.43</sub> sail,<sub>99.63</sub> and<sub>100.07</sub> we<sub>100.13</sub> started<sub>100.23</sub> moving.<sub>100.45</sub>
- look: `dusk` · set: the boat

**46a** · cut @ start (98.71) · **1.38 s** · low hero (sail) · LOW from the deck, 70 deg up the mast
- cam: L sail centre · from the deck (0.6 above) · fov 44 · push 8 %, roll [0, 2]
- in frame: nobody (the sail is the subject)
- act / faces: SailFurled -> SailFull on "filled" (wd) with a cloth crack (morph belly overshoot spring), the boom swings over
- props / dress: `bt2_boat_new` Sail / Boom, masthead `LampGlass` glowing, dusk sky
- reads: the wind fills the sail.

**46b** · cut @ "we" (100.09) · **0.91 s** · MCU two-shot (Daniel near, Mia far) · low, from the bow looking aft · Daniel readable
- cam: L dan.head at the tiller (TillerSpot) · arel +15 · e -10 · r 3.2 · fov 42 · push 8 %
- in frame: Daniel at the tiller (near, big), Mia behind him on the deck; the pier head and its lamps sliding away behind them
- act / faces: Daniel pushes the tiller (both hands), face `f_c_brave`; boat heels 6 deg; bow wave and wake
- props / dress: tiller, wake foam, the pier receding (moving background)
- reads: "we started moving": they are escaping on Dad's boat.

- sound: `sail_whump` (port) on "filled" (99.15), sail on screen; `waves` + bow wash (the bow wave on screen)

### Line 47 - "Stop them! The mayor yelled." (101.00-102.72, voice 101.05-102.59)

- words: "Stop<sub>101.16</sub> them!"<sub>101.36</sub> the<sub>101.90</sub> mayor<sub>102.02</sub> yelled.<sub>102.18</sub>
- look: `dusk` · set: PIER HEAD

**47a** · cut @ start (101.00) · **0.86 s** · CU (crash) · low · **CRASH**
- cam: L mayor.head · arel -10 · e -14 · r 2.6 · fov 38 · CRASH 0.30 on the cut
- in frame: the mayor at the edge
- act / faces: yells, arm `point` at the boat; face `f_c_angry_open`
- props / dress: lamp halo behind his hat
- reads: "Stop them!"

**47b** · cut @ "the" (101.86) · **0.86 s** · OTS (mayor) -> the boat · eye level, behind his hat
- cam: P behind the mayor's right shoulder (top hat soft, top-left) -> L the boat (trk boat) · fov 44 · push 6 %
- in frame: the top hat brim + shoulder foreground; the guard and fish1 running to the edge; the boat sailing off
- act / faces: guard + fish1 `run` to the edge and stop (too late)
- props / dress: pier-head edge, the sailing boat with its lit masthead
- reads: they are too late to stop the boat.

- sound: `step` s wood run (guard + fish1 on screen); `waves`

### Line 48 - "Dad ran down the dock, yelling." (102.72-104.26, voice 102.77-104.13)

- words: Dad<sub>102.78</sub> ran<sub>103.00</sub> down<sub>103.20</sub> the<sub>103.40</sub> dock,<sub>103.50</sub> yelling.<sub>103.78</sub>
- look: `dusk` · set: PIER (long lens)

**48a** · cut @ start (102.72) · **1.54 s** · MS -> MCU (he runs into the lens) · low, frontal
- cam: trk dad [0, 2.0, 0] · arel 0 · e -8 · r 5.0 -> 3.2 (he gains on the camera) · fov 40 · push 12 %
- in frame: Dad running down the pier toward the pier head (and toward camera), yellow raincoat flapping
- act / faces: `run` clip stride-locked on the planks; on "yelling" (wd) he skids to a stop at the edge, mouth open, face `f_c_angry_open`
- props / dress: the lamps lit in a row along the pier (halos, ground pools), bunting
- reads: Dad runs after them, yelling.

- sound: `step` s wood run (on screen)

### Line 49 - "But he wasn't yelling my name." (104.26-105.55, voice 104.31-105.42)

- words: But<sub>104.32</sub> he<sub>104.44</sub> wasn't<sub>104.50</sub> yelling<sub>104.72</sub> my<sub>104.90</sub> name.<sub>105.08</sub>
- look: `dusk` · set: from the boat (stern) -> PIER HEAD

**49a** · cut @ start (104.26) · **1.29 s** · near face (Daniel profile) + far face (Dad) · eye level, beside Daniel at the stern · Daniel readable
- cam: P 1.3 u off Daniel's right cheek at the stern (profile big in the left third) -> L dad.head on the pier-head edge · fov 42 · PULL-OUT 8 % (the distance grows)
- in frame: Daniel in profile, sharp, left third; Dad yelling on the edge, smaller every frame
- act / faces: Dad `talk` yelling, arms out; Daniel still, face `f_c_worried` (sad)
- props / dress: the widening water between them (Reflector, the pier lamps in it)
- reads: Daniel watches his father yell.

- sound: none extra (Dad's yelling is told by the narrator, not voiced)

### Line 50 - "He was yelling for his boat." (105.55-106.82, voice 105.60-106.69)

- words: He<sub>105.61</sub> was<sub>105.71</sub> yelling<sub>105.81</sub> for<sub>106.03</sub> his<sub>106.23</sub> boat.<sub>106.37</sub>
- look: `dusk` · set: PIER HEAD edge (reverse)

**50a** · cut @ start (105.55) · **1.27 s** · OTS (Dad) -> the boat · eye level, behind Dad
- cam: P behind Dad's left shoulder (sou'wester brim top-right) -> L the hull name (trk boat) · fov 40 · push 10 %
- in frame: Dad's reaching arm and hat in the foreground; the boat's hull with **DANIEL** sliding away
- act / faces: Dad reaches both arms toward the boat (not toward the kids on deck), the `bt2_boat_key` swinging from his fist; face `f_c_angry_open` (in profile)
- props / dress: `bt2_boat_key`, the DANIEL name, the cut rope end on the bollard in the bottom of frame
- reads: "he was yelling for his boat": he reaches for the boat, not his son.

- sound: `chime` g 0.2 key jingle (key on screen)

### Line 51 - "Mom just stood there and cried." (106.82-108.41, voice 106.87-108.28)

- words: Mom<sub>106.93</sub> just<sub>107.07</sub> stood<sub>107.25</sub> there<sub>107.51</sub> and<sub>107.69</sub> cried.<sub>107.85</sub>
- look: `dusk` · set: PIER HEAD (under a lamp)

**51a** · cut @ start (106.82) · **1.59 s** · MCU · low
- cam: L mom.head · arel -20 · e -12 · r 3.4 · fov 40 · push 8 %
- in frame: Mom alone under the pier-head lamp (warm `warm` light 3 on her face), the crowd soft behind
- act / faces: she stands still, then covers her mouth; face `f_c_cry`, slight tremble
- props / dress: `st_lamp_classic` halo, the empty `bt2_podium` with the bowl on it behind her
- reads: Mom does nothing; she only cries.

- sound: `amb` dusk low, the `waves`

### Line 52 - "We sailed out past the rocks, and we never went back." (108.41-111.14, voice 108.46-110.79)

- words: We<sub>108.47</sub> sailed<sub>108.65</sub> out<sub>108.87</sub> past<sub>109.09</sub> the<sub>109.25</sub> rocks,<sub>109.45</sub> and<sub>109.79</sub> we<sub>110.01</sub> never<sub>110.09</sub> went<sub>110.31</sub> back.<sub>110.53</sub>
- look: `dusk (sunset at sea)` · set: SEA (breakwater, lighthouse, rocks)

**52a** · cut @ start (108.41) · **1.64 s** · MS (the boat) + place · low, 0.5 above the water
- cam: trk boat [0, 2, 0] · arel -60 · e -4 · r 14 · fov 46 · push 6 %
- in frame: Daniel and Mia on deck (small but the blue hoodie reads), the boat passing the breakwater gap
- act / faces: the boat heels and passes the `bt2_lighthouse` (lamp on, beam cone sweeping), black `bt2_sea_rocks` slide by in the foreground on "rocks" (wd), foam bursting on them
- props / dress: `bt2_breakwater`, `bt2_lighthouse`, `bt2_sea_rocks` silhouettes against the sunset, Reflector water with the sunset path
- reads: "past the rocks": they leave the harbour (the same rocks that broke Dad's old boat).

**52b** · cut @ "never" (110.05) · **1.09 s** · OTS (both kids) -> the town far away · eye level, behind them at the stern · Daniel partial
- cam: P behind Daniel and Mia at the stern -> L the town lights (0, 4, -10) far behind · fov 44 · PULL-OUT 10 %
- in frame: the backs of Daniel's and Mia's heads in the foreground; the harbour far away, lit windows, pier lamps
- act / faces: Mia leans her head on Daniel's shoulder
- props / dress: the wake leading back to the town
- reads: "we never went back": the town gets smaller and they don't turn round.

- sound: `waves` (on screen); `hit` g 0.2 surf on the rocks (rocks on screen, 52a)

### Line 53 - "I promised I'd save Mia," (111.14-112.91, voice 111.19-112.78)

- words: I<sub>111.20</sub> promised<sub>111.66</sub> I'd<sub>112.00</sub> save<sub>112.28</sub> Mia.<sub>112.46</sub>
- look: `dusk (sunset at sea)` · set: the boat at sea

**53a** · cut @ start (111.14) · **1.77 s** · CU · low, warm rim from the sun behind him · Daniel readable
- cam: L dan.head (tiller) · arel +30 · e -10 · r 2.4 · fov 38 · push 10 %, roll [0, 1]
- in frame: Daniel at the tiller, sunset rim light and bloom around his hair
- act / faces: he looks across at Mia on "save" (lookAt mia); face `f_c_worried` (soft, tired)
- props / dress: sail edge, sky
- reads: Daniel remembers his promise (line 10).

- sound: `waves` low

### Line 54 - "but she saved me first." (112.91-114.29, voice 112.96-114.16)

- words: But<sub>112.97</sub> she<sub>113.13</sub> saved<sub>113.29</sub> me<sub>113.55</sub> first.<sub>113.73</sub>
- look: `dusk (sunset at sea)` · set: the boat at sea

**54a** · cut @ start (112.91) · **1.38 s** · CU · low
- cam: L mia.head · arel -20 · e -14 · r 2.4 · fov 38 · push 10 %
- in frame: Mia sitting on the cabin top
- act / faces: grins and holds up Dad's fishing knife (point/lift spring on "saved"); face `happy`
- props / dress: `bt2_knife` catching the sunset, the sail behind
- reads: "but she saved me first": the little sister was the hero.

- sound: none

### Line 55 - "Now it's just me and Mia," (114.29-115.58, voice 114.34-115.45)

- words: Now<sub>114.38</sub> it's<sub>114.52</sub> just<sub>114.70</sub> me<sub>114.82</sub> and<sub>115.02</sub> Mia.<sub>115.16</sub>
- look: `dusk (sunset at sea)` · set: SEA

**55a** · cut @ start (114.29) · **1.29 s** · MS two-shot -> pull-out · low, 0.4 above the water · Daniel readable
- cam: L between the kids on deck · arel +70 · e -4 · r 6 · fov 46 · PULL-OUT 12 %
- in frame: Daniel (tiller) and Mia (cabin top) side by side, the small boat and its reflection, an empty sunset sea
- act / faces: still; the boat rocks gently; Daniel face `normal`, Mia `happy`
- props / dress: the second hero reflection composition (act 3): boat + kids mirrored in the Reflector
- reads: "just me and Mia": two kids alone on the sea.

- sound: `waves`

### Line 56 - "and Mia is eight." (115.58-116.91, voice 115.63-116.46)

- words: And<sub>115.67</sub> Mia<sub>115.75</sub> is<sub>115.93</sub> eight.<sub>116.13</sub>
- look: `dusk (sunset at sea)` · set: the boat at sea

**56a** · cut @ start (115.58) · **1.33 s** · CU · low, slightly closer than 54
- cam: L mia.head · arel +15 · e -8 · r 2.0 · fov 34 · push 15 % (slow, the dread push)
- in frame: Mia
- act / faces: she looks out to sea, still smiling a little; face `happy` -> `normal` on "eight" (wd)
- props / dress: sunset flare, the sail edge
- reads: "and Mia is eight": a fact that sounds sweet and is not (line 57 explains).

- sound: `drone` swell from "Mia"

### Line 57 - "In seven years, Dad would have wanted a bigger boat." (116.91-119.32, voice 116.96-119.19)

- words: In<sub>116.97</sub> seven<sub>117.07</sub> years,<sub>117.33</sub> Dad<sub>117.85</sub> would've<sub>118.09</sub> wanted<sub>118.31</sub> a<sub>118.49</sub> bigger<sub>118.65</sub> boat.<sub>118.83</sub>
- look: `night` · set: PIER (root plaque) -> PIER HEAD (empty mooring)

**57a** · cut @ start (116.91) · **0.90 s** · insert (the plaque) · low, 20 deg up · **CRASH**
- cam: L plaque bottom row · arel 0 · e -14 · r 1.4 · fov 34 · push 4 %, CRASH 0.25 crashAt "seven"
- in frame: nobody
- act / faces: moonlight + the pier lamp halo on the plaque
- props / dress: the `fs_warning_sign` plaque from 0b, now at night: "2025 DANIEL" freshly painted on the blank row, and below it an empty new row "2032 ______"
- reads: "in seven years": the next slot is already waiting, and the kid who would fill it is Mia.

**57b** · cut @ "Dad" (117.81) · **1.51 s** · MCU · low
- cam: L dad.head · arel -25 · e -12 · r 3.6 · fov 40 · push 8 %
- in frame: Dad alone at night on the pier-head landing by the empty mooring
- act / faces: he turns his head slowly to a big trawler moored across the water on "wanted" (wd, lookAt trawler); face `normal` (cold)
- props / dress: `MoorBollard` with the cut rope end hanging, `bt2_boat_key` in his hand, `st_lamp_classic` halo, a big `bt2_trawler` (lit wheelhouse) across the dark water; moon
- reads: "Dad would have wanted a bigger boat": next time he would have sold Mia.

- sound: `amb` kind night; `lap` on the empty mooring (piles on screen)

### Line 58 - "So we took this one." (119.32-122.83, voice 119.37-120.25)

- words: So<sub>119.52</sub> we<sub>119.54</sub> took<sub>119.66</sub> this<sub>119.80</sub> one.<sub>120.00</sub>
- look: `night (moonlit sea)` · set: SEA at night

**58a** · cut @ start (119.32) · **0.64 s** · insert (the name, tracking) · low, 0.4 above the water
- cam: trk boat · L the hull name · arel -90 (beam on) · e -3 · r 5 · fov 40 · the hull slides past: truck along the name
- in frame: nobody visible on deck (the kids are above frame)
- act / faces: the boat glides past, DANIEL reads in moonlight, portholes warm
- props / dress: `bt2_boat_new` name, portholes (`Window` emissive 1.6), the night Reflector (fmin 0.66, a near-mirror) doubling the name
- reads: this is the boat they took.

**58b** · cut @ "one" (119.96) · **2.87 s** · WS (place), the end · low, over the water · Daniel partial
- cam: L the boat (trk boat) · from 0.6 above the water, 30 u behind · fov 44 · PULL-OUT 10 %, then the 1.2 s fade to black
- in frame: Daniel and Mia tiny on deck, silhouettes
- act / faces: the boat sails toward the moon on the glint path, the masthead lamp halo and the warm portholes doubled in the water
- props / dress: moon disc, stars, the town lights a thin line on the horizon behind
- reads: "so we took this one": the end. Fade to black.

- sound: `waves` gentle; no sting; the music carries the fade (TOTAL = total + 1.6)


---

## Continuity

### Time of day, in story order
Dusk hook (0-1) -> flash-forward day (2) -> the night before, at the window (3) -> before last winter, golden morning (4) ->
last winter, fog (5) -> an evening in the kitchen (6) -> **the night before Picking Day** (7-10, moon, bedroom lamp off
except 3) -> **Picking Day morning** (11-13, kitchen sun) -> late morning at the pier (14-15) -> **noon** ceremony (16-34,
the lake's golden day look; cloud shadow and gust from 27) -> the sky turns to **dusk** as the monster rises (35-51,
pier lamps on from 39) -> **sunset at sea** (52-56) -> **night** (57 Dad on the pier, 58 the boat under the moon) -> fade.
The jump from noon to dusk inside one scene is a deliberate stylisation (the light falls with the scare), not a clock;
keep the sun direction consistent (low, from the south-west, behind the pier head from the town's side) so the sky
turning reads as weather, not as a cut to another day.

### Where people stand
- **Act 1.** Daniel: pier-head edge in the hook (0c); front row on the pier head in the flash-forward (2); his bedroom
  window (3); in bed (7-10, Mia on his left, the door side); kitchen table seat facing the window (11-12); walking out
  along the pier (14); behind Dad's shoulder at the boat (15); second row with Mom, Mia and Dad on the walk out (16), then
  the front row at DanielSpot (2.2, 1.6, -40.8) for 17-19. Mia: bedroom (7-10, pyjama tint) -> with Mom in the front row
  (16-20, day clothes). Mom: kitchen stove/window (11-12) -> front row left of Mia. Dad: on SALLY (4), kitchen table (6),
  at the boat under the tarp (14-15), then the front row (16-19, far left). The mayor: on the podium (17-19), facing +Z,
  the tarped boat behind his left shoulder (camera-right in the crowd-side shots).
- **Act 2.** Daniel: front row -> held by the guard (20) -> carried by fish1 (arms) and fish2 (legs) to the south-east
  edge (23-24) -> in the water at SplashSpot, a few metres south-west of the boat's bow (25-39), always below the
  pier-head edge. The guard: behind Daniel (20), then off to the side. Mia: front row (20), then she slips away while
  everybody watches the water (21-38, never in frame), and is at the boat's bow rail at RailSpotF in 39. Mom and Dad: the
  pier-head edge above Daniel (32-33, Dad nearer). The mayor: podium (29-34), hands the key to Dad on the pier head in 29.
  Crowd: lines the south edge looking down (30, 39).
- **Act 3.** Daniel climbs the port bow (42), lands on the foredeck (44), then the tiller (46, 49, 53, 55). Mia at the
  bow rail (40-41), the stern cleat with the knife (45), then the cabin top (54-56). On the pier head: the mayor at the
  edge pointing (47), guard and fish1 running to the edge (47b), Dad runs down the pier (48) to the pier-head edge (49-50),
  Mom under the south-west pier-head lamp (51), Dad alone at the empty mooring at night (57). Screen direction: on the
  boat, the kids look **back toward the town** (camera behind them looks at the pier, 49 and 52b); from the pier, the boat
  leaves **toward -Z / the sea** (47b, 50). Keep the boat moving the same way on screen in 46b-52a (pier behind it).

### The boat's state, per act
| act | lines | `bt2_boat_new` | `bt2_boat_tarp` | name meshes | sail | mooring line |
|---|---|---|---|---|---|---|
| 1 | 3 | at NewBoatMoor, night, under the pier-head lamp | at rest, tied | hidden | furled | tied |
| 1 | 14 | same mooring, day | `Lift` 0.6 on the pier side (a work tent), Dad inside on `bt2_ladder` | **half painted** (D-A-N done, I-E-L pencil) but never in frame: only the drips on the hem show | furled | tied |
| 1 | 15 | | `PullDown` 0 -> 1 on "down" | hidden behind the tarp | furled | tied |
| 1 | 16-19 | behind the mayor in every crowd-side shot | at rest (pulled tight) | (painted, hidden) | furled | tied |
| 2 | 20-26 | | at rest; in 25b the tarp-covered hull is at frame right | hidden | furled | tied |
| 2 | 27 | | ties snap -> `Billow` -> `Peel` -> `Fly` (gone by "boat") | revealed side turned away | furled | tied |
| 2 | 28-39 | uncovered, the name readable on the port side | gone (lying in the water far off, optional) | **DANIEL**, wet gloss, drips | furled (rattling from 35) | tied; Mia boards in 39 (off screen) |
| 3 | 40-45 | Daniel climbs the port bow `ClimbRope` (42), the jaws snap at the bow (44) | - | DANIEL | furled | cut by Mia in 45 (`knife_saw` -> `rope_snap`) |
| 3 | 46-51 | under way, heeling 6 deg, bow wave and wake | - | DANIEL (50: sliding away past Dad) | **SailFull** from "filled" (46a) | the cut end hangs from `MoorBollard` |
| 3 | 52-58 | at sea, past the breakwater and rocks; portholes and masthead lamp lit from 52 | - | DANIEL in moonlight (58a) | full | (57b: the cut end still on the bollard) |

### Other things that must stay consistent
- **Glasses** (SUPERSEDED by the user's rule, see docs/QA_FIXLIST.md): Daniel wears his glasses in EVERY line, 0-58.
  `makeChar('dan', { glasses: true })` draws lenses on every face he gets (faces/dg_*, src/faces_glasses.py), the `f_c_*`
  ones included, and the flying `bt_glasses` prop in 25 is hidden (`FLY_GLASSES = false` in act2.js). A Daniel frame without
  his glasses is the continuity error now.
- **Dad's coat**: on Dad in 4, 6, 14-15, 16-57 (yellow raincoat + sou'wester); the hook in the kitchen is **empty** in
  11 and 13 (DadCoat hidden) because he left early for the boat.
- **The bowl**: full and untouched every time we see it (17b, 18, 31, 34, and on the podium behind Mom in 51).
- **The key** (`bt2_boat_key`): in the mayor's hand until 29, in Dad's hand from 29 to 57.
- **The contract**: in Dad's hand in 32 only (folded into his coat after).
- **The knife** (`bt2_knife`): in its `Sheath` by the tiller until 45a, in Mia's hand from 45a to 54.
- **The plaque**: 0b shows "2025 ______" blank (the hook is the present, before the picking); 57a shows "2025 DANIEL"
  freshly painted and a new blank "2032 ______" row. Same framing family (low, fov 34-36) so the callback reads.
- **The photo wall**: five names TOM, LILY, SAM, EMMA, ROSE on the wall (30b) match five of the plaque's names (0b).
- **Mia's clothes**: pyjama tint only in 7-10; day clothes from 16. Her hair and face plan never change.
- **The weather**: calm 0-26; gust from 27 (banners, coats, hats); wind stays up to the end (sail full from 46).
- **The monster**: only ever shown in pieces: the shadow/body (1, 35b, 36), the eye (37), the jaws (43-44). It is never
  seen after 44 (it sinks in 44b). No gore, nothing red.

## Asset index (what each act needs; names as in `docs/ASSETS.md`)

- **Act 1**: lake `house_a..d`, `townhall`, `st_lamp_classic`, `st_cobble_path`, `st_crates`, `fs_banner_pole` (PICKING DAY),
  `fs_lantern_string`, `fs_warning_sign` (the plaque), `fs_lifebuoy_post` (new sign), `fs_stall` (FRESH FISH), `fs_rowboat`,
  `bed`, `nightstand`, `in_lamp_table`, `curtain`, `door`, `in_poster`, `chair`, `frame`, `in_ceiling_lamp`, `m_clock`;
  gap assets `bt2_pier_seg`, `bt2_pier_head`, `bt2_quay`, `bt2_podium`, `bt2_boat_new`, `bt2_boat_tarp`, `bt2_boat_old`,
  `bt2_boat_broken`, `bt2_sea_rocks`, `bt2_trawler`, `bt2_breakwater`, `bt2_lighthouse`, `bt2_monster_body`,
  `bt_monster_shadow`, `bt2_name_bowl`, `bt2_kitchen_table`, `bt2_kitchen_counter`, `bt2_pancakes`, `bt2_raincoat_hook`,
  `bt2_wallet`, `bt2_ladder`, `bt2_paint_can`, `bt2_paint_brush`, `bt2_fish_crate`, `bt2_lobster_pots`, `bt2_barrels`,
  `bt2_net_floats`, `bt2_rope_coil`, `bt2_beanie`; code: the night-harbour window `bakePhoto` (3b), the SALLY print (6a).
- **Act 2**: + `bt2_guard_cap`, `bt_glasses`, `bt2_boat_key`, `bt2_boathouse` (photo wall front), `frame` x5 with
  `bakePhoto` sepia prints (30b), `bt2_monster_eye`; code: the contract canvas (32b), splash cards, the throw rope (38-41).
- **Act 3**: + `bt2_monster_jaws`, `bt2_knife`, the mooring rope (code), the sail morph/swap, the lighthouse beam cone.
- **Not needed by this cut**: `bt2_gull` (no gull sounds), the boathouse interior and the `bt2_boat_new` `Cradle` group
  (see deviation 1), `bt_sea_shape` (only if `bt2_monster_body` is late), `clipboard`.

## Deviations from `docs/ASSETS.md` §2 (decided here for story clarity)

1. **Dad paints the boat at its mooring at the pier head, under a tarp tented on one side, not on a cradle in the
   boathouse** (ASSETS #15-16). The boat then sits, tarped, behind the mayor during the whole ceremony (17-19: a visible
   plant), and the wind can rip the tarp off it in front of Daniel in the water (27) with no unexplained move from shed to
   pier. `bt2_boathouse` stays as the harbour-office facade (photo wall, lantern) at the pier root.
2. **Line 5 is live, not a sepia photo**: the wreck in the `fog` look (5a heading for the rocks, 5b the broken boat from
   above). The sepia print of SALLY moves to the kitchen wall in 6a, and the sepia photo wall of past "boat families" is 30b.
3. **Line 0 adds the memorial plaque** (`fs_warning_sign` re-texted) for "every seven years", and line 57 calls back to it.
4. **The rope is thrown before Mia is revealed** (38b rope, 39b Mia at the rail), so the reveal lands on "Mia".

## What was checked, and what was not

- Checked: every cut word exists in `build/timing.json` and every time and duration above was computed from it by the
  generator (`/tmp/claude-0/s/949951425115/scratchpad/boat2/gen_shotlist.py`, the same rule as `buildSubs()`); the
  stats in the header come from the same script. I looked at `docs/lake_style/lake_sheet_01.jpg` and `lake_faces.jpg`
  to match sizes, angles and the face set.
- Not checked: nothing here has been rendered. The camera specs are authored numbers against a **proposed** harbour map
  (§0.1) that `sets.js` does not build yet; the act authors must re-aim after the real pier, boat and creature exist, and
  should run `docs/lake_style/tools/measure.js` + `analyze.py` on the result. The head-size table assumes the head centre as
  the orbit target. The shot sizes, angle shares and Daniel screen-time numbers are from my labels, not from a render.
