# s7 "THE CLAW": asset inventory (lake engine, boat2 look, camera ~50 % farther out)

The law: `docs/FORMAT.md`, `docs/LAKE_STYLE.md` and `docs/ENGINE.md` (all copied from or written for boat2). The look is boat2's
(`../boat2/out/boat2_final.mp4`) on the lake engine. **The one change: every camera is about 50 % farther from its subject,
with the same lens** (option B on `../boat2/out/zoom_test.jpg`). Target: Daniel's median head about 13-15 % of frame height,
close-ups no bigger than ~20 %, at most 2-3 extreme close-up inserts, wide shots allowed, faces >= ~8 % when a face matters.

Story: `docs/SCRIPT.md` + `lines.json` (52 lines; `#` below is the 1-based line number, `i` the 0-based index the engine uses).
Acts: act1 = i 0-16, act2 = i 17-33, act3 = i 34-51.

New s7 models: Blender 5 bpy scripts `s7/src/models/cw_*.py` (prefix **cw_** = claw), built on boat2's `bt2kit.py`
(lake `kit.py`, `kit_street.py`, `kit_festival.py`, `houses.py`, `waterfront.py` helpers). They export **real files** into
`/home/user/j/shorts/s7/assets/cw_*.glb`, next to the symlinks. Never write into `../lake/assets` or `../boat2/assets`.

---------------------------------------------------------------------------------------------------------------------

## 0. Verdict in one screen

* **Reuse as is (lake / boat2 / closest / hollow style, textured, proven on screen):** the lake houses `house_a..d`, `townhall`,
  `st_*` street kit (lamps, benches, planters, trash cans, fences, gate, hedge, hydrant, postbox, sign, crates, bicycle),
  `nt_*` trees and bushes, `fs_picnic_table` (Kyle's table), `fs_banner_pole` / `fs_lantern_string` (new banner text),
  `fs_stall`, `cl_square_clock` (its hands are separate nodes, so it can show 12:00), `shoe` (the dropped sneaker), boat2's
  kitchen kit `bt2_kitchen_counter`, `bt2_kitchen_table`, `bt2_raincoat_hook`, `bt2_barrels`, `in_*` interior pieces, `door`,
  `in_window_frame`, `ho_shop` (as a second shop on the square, new sign text), and the cast `av2_daniel`, `av2_sophie`,
  `av2_mom` plus the 46 `av_crowd_*` bodies with their own textures.
* **Do not use:** every `bt_*` and `kv3_*` GLB (the boat-v2 kit_v3 toy models the user disliked), the `gt_*` set (the same
  kit_v3 toolchain: `gt_fountain` is a smooth untextured white plastic tiered fountain, `gt_hospital` flat boxes), and the raw
  Roblox catalogue meshes `assets/rbx/m_*.glb` (unscaled, 51 u houses, flat `rbx_solid` colour). `chair.glb` is an office
  swivel chair, not a kitchen chair.
* **The big gaps (section 5, in this order):** the giant sky claw, the hero fountain, the storm cloud, Daniel's 3D hood + the
  empty hoodie + his T-shirt body, the buttered yellow raincoat (Mia and the crowd kids), the arcade claw machine + teddy bears
  in tiny hoodies, the square's landmark buildings (clock tower, Pizza Pete's, the flat-roof school), a big arcade room, a
  big kitchen room, Kyle (avatar + backpack + hot dogs), the cow, kitchen hand props, porch dressing, a few new faces.
* **Because the camera is farther out, every set needs more dressed surroundings than boat2** (section 1): roughly 40 % more
  frame width and height around each subject, so walls, floors, the ring of the square and the sky are in frame far more.
  Interiors must be about 16 x 14 u, not the lake's 12 x 10 `room()`.

---------------------------------------------------------------------------------------------------------------------

## 1. Scale, and what the zoomed-out camera puts in frame

### 1a. Scale (three.js units, Y up, ground y = 0; measured in this session or taken from boat2's ASSETS.md)
| thing | size (u) | note |
|---|---|---|
| Daniel `av2_daniel` | **2.14** tall, head mesh 0.46, eye line 1.78 | "D" below = 2.14 u (a 12-year-old: 1 u is about 0.7 m) |
| Mia `av2_sophie` | 1.90 | head about 0.41 |
| Mom `av2_mom` | 2.49 | |
| Kyle (proposed `av_remy` body at height 1.04) | about 2.35 | a little bigger than Daniel |
| crowd adults / kids | 2.3-2.7 / scale a crowd body to 0.82-0.9 for kids (1.9-2.1) | |
| R6 parts at Daniel scale | torso 0.765 x 0.765 x 0.38, arm and leg 0.38 x 0.765 x 0.38 | 1 stud = 0.407 x meta height |
| `house_a..d` | 12.1-12.6 wide, 8.6-9.7 tall, 9.4-9.5 deep | rooftops about 9-10 u |
| `townhall` | 6.7 x 10.8 x 5.6 (sets.js places it x1.25: 13.4 tall) | its belfry clock has no hand nodes |
| `cl_square_clock` | 2.3 x **10.2** x 1.5 | post clock, face about 2 u across, `HourHand` / `MinuteHand` (+`B` back face) pivots |
| `st_lamp_classic` | 4.5 tall | |
| `fs_picnic_table` | 2.1 x 0.97 x 1.62 | seats two kids |
| `ho_shop` | 6.75 x 9.1 x 8.1 | material `ShopSign` takes a new canvas |
| `shoe` | 0.51 long (pink kid's sneaker, `ShoeUpper` recolour slot) | |
| `bt2_kitchen_counter` / `_table` / `_raincoat_hook` / `bt2_pancakes` | 5.0 x 2.8 x 0.9 / 2.4 x 1.5 x 1.4 / 2.0 x 1.5 x 0.6 / 1.0 | made in lake scale |

### 1b. Frame size at the subject (vertical 9:16, `fov` is vertical)
At `fov 40`: frame height = 0.728 x distance, frame width = 0.41 x distance. At `fov 44`: 0.81 d x 0.45 d.

| shot | distance (fov 40) | head (Daniel) | frame at the subject (h x w) | frame 10 u behind | frame 20 u behind |
|---|---|---|---|---|---|
| boat2 close-up (for reference) | 3.0 | ~21 % | 2.2 x 1.2 | 9.5 x 5.3 | 16.7 x 9.4 |
| **s7 medium (the default)** | **4.6** | **~14 %** | **3.35 x 1.9** | **10.6 x 6.0** | **18 x 10** |
| s7 two-shot | 5.5-6.5 | 10-12 % | 4.4 x 2.5 | 11.5 x 6.5 | 19 x 11 |
| s7 full figure / small group | 8-9 | ~7 % | 6.2 x 3.5 | 13.5 x 7.6 | 21 x 12 |
| s7 wide establishing | 12-30 | < 5 % | 9-22 tall | | |

What this means for the sets:
* **Behind a medium shot you see a 10 x 6 u slab of whatever is 10 u back** (most of a house front, or a whole interior wall
  with its ceiling line). In boat2 that slab was about half the size. So no flat untextured wall, floor or sky may sit
  behind any subject: walls get wallpaper / wainscot / shelves / posters, floors get planks / carpet / tiles with rugs,
  the square gets a full ring of buildings and props, and the sky gets the cloud.
* **Interiors:** an actor 3 u in front of the back wall, the lens 4.6-6.5 u in front of the actor, plus 0.5 u margin, means
  **at least 12 u from the back wall to the lens**, and side walls at least 8 u apart (the frame is 3-4 u wide at the back
  wall, more for two-shots). Build rooms **about 16 x 14 x 5.5-6.5 u** with the front wall removable (`WallFront` node hidden
  by the shot). The lake `room()` (12 x 10 x 6, flat `std()` colours) is too small and too bare.
* **Low angles see the upper frame:** at 4.6 u and `e -6` the top of frame at the back wall is about 4.5-5 u up, so ceilings,
  upper shelves, light fittings, signs and roof lines must be dressed.
* **Top-down / sky shots (lines 28, 32, 36-45):** from 12-25 u up the frame covers 7-10 u x 12-18 u of the square, so the
  cobble pattern, the fountain from above, bench and lamp tops, crowd heads and the **roofs** of the houses are in frame.
  Roofs need chimneys, vents, aerials, gutters (the lake houses have shingle roofs and chimneys; add roof clutter by hand).
* **Aerials (lines 1, 51):** from 60-100 u away the frame is 40-70 u wide: the square, a second and third ring of houses,
  streets running out, the school, trees, then the painted hills of the sky. That is about 30-40 house copies (the lake
  houses are 6-11k tris each, so about 400k tris: fine).

---------------------------------------------------------------------------------------------------------------------

## 2. Cast (avatars and costume changes)

| who | avatar | looked at | costume / props | notes |
|---|---|---|---|---|
| **Daniel** (12, narrator) | `av2_daniel` (`glasses: true`, `faces/dg_*`) | lake `cast_lineup.png` | blue hoodie (the hood must exist in 3D for line 34: gap 5.4), bike helmet at breakfast (8), hood up (19), **T-shirt body after the slip** (43-50: gap 5.4), soaked (44-50) | must stay readable: head >= 8 % whenever his face matters, glasses on every face |
| **Mia** (8) | `av2_sophie` (+ boat2's hair face-window fix, already in sets.js) | lake `cast_lineup.png` | own yellow striped tee + denim shorts at home and in the arcade (9-15, 17); **buttered yellow raincoat** from line 18 on (gap 5.5); pizza slice (9) | her own shirt is already yellow: the raincoat must read as a different garment (longer, glossy, collar, toggles) |
| **Mom** | `av2_mom` | lake `cast_lineup.png` | lilac hoodie, glasses; butter spatula + tub (6, 16); wet in the fountain (50) | |
| **Kyle** (bully) | **proposed: `av_remy` body** (orange-red graphic hoodie, spiky black hair, brown skin), made into a derived `av7_kyle.glb` at height ~1.04; fallback `av_red` (red tee) | `/tmp/claude-0/s/949951425115/scratchpad/s7/kyle_cands.png`, `kyle_cands2.png` | **backpack** (the prong hooks it, 24: gap 5.10), hot dogs + plate tower (7), soaked (26, 44) | there is no `av2_kyle`; `av2_friend` (purple tee, glasses) is a placeholder and reads as a "nice friend", not a bully. `av_remy` has no face plan and no AVMETA entry (section 4.3) |
| crowd kids (Claw Day) | `av_crowd_*` kid-height bodies (07, 09, 17, 21, 24, 31, 33, 35, 37, 41, 01, 32...) or adults scaled 0.82-0.9 | lake `crowd_lineup.png` | **yellow buttered raincoats** on every kid in 21-46 (gap 5.5) | line 33 needs 30-40 kids in yellow around one blue hoodie |
| crowd adults | the rest of `av_crowd_*` | lake `crowd_lineup.png` | none | keep the lake's hand-picked order (no two neighbours alike) |
| Pizza Pete (optional, no lines) | `av_pizza_guy` (red shirt, red cap, beard) | `kyle_cands.png` | apron (texture tint) | behind the pizza counter in 3, 10-15: makes the arcade feel alive |

Clash rules: if Kyle is the `remy` body, keep `av_crowd_12` and `av_crowd_33` (same body) out of any frame with Kyle, and
avoid `av_crowd_04`, `_31`, `_45` (remy's hair) next to him. Blue stays Daniel's colour: no blue raincoats, blue props or
blue cabinets next to him in 32-34. Faces of Mia and Kyle need `head >= 8 %` in 24-30, 40, 44, 47-50.

---------------------------------------------------------------------------------------------------------------------

## 3. What each line needs (set, light, people, props, effects, and the surroundings the wider frame shows)

Sets: **SQ** town square (fountain, clock, school roof, Pizza Pete's, ring of houses); **SK** the air just above the square
(rooftop height, looking down at the fountain or up at the cloud); **CL** inside the cloud; **AR** Pizza Pete's arcade;
**KI** kitchen; **PO** front porch and main street (Daniel's porch, Kyle's picnic table next door); **AE** aerial over the town.
Looks: `claw` = a new story look for Claw Day under the cloud (not the flat grey `fog` the placeholder uses: dark violet-grey
cloud overhead, a low warm sun still raking in under the cloud's edge, warm lamps on, bloom on the claw's chrome), `day`
(golden, after the cloud breaks), `office`/`morning` (kitchen by day), `arcade` = a new story indoor look (dark room, neon
pink/teal practicals, warm pizza-counter light).

| # (i) | line (short) | set / look | people | props / effects | surroundings to dress (wider frame) |
|---|---|---|---|---|---|
| 1 (0) | giant claw comes down from the clouds | AE `claw` | crowd tiny in the square | **cloud**, **sky claw** lowering on its **cable**; rule caption card (2D overlay) | the whole town: 3 rings of houses, streets out, school, clock tower, Pizza Pete's roof sign, trees, painted hills |
| 2 (1) | pulls you up, never come back | SQ `claw`, low on the stones | none (nobody shown taken) | claw rising into the cloud; **`shoe`** drops and bounces (recolour, kid size) | cobbles, fountain rim, a lamp, house fronts, the cloud overhead |
| 3 (2) | three tries, like the claw machine | AR `arcade` | (Pete behind the counter, optional) | **claw machine** glowing, sticker "3 TRIES - 25c" (canvas), marquee | other cabinets, neon wall strips, carpet, pizza counter |
| 4 (3) | weak grip, they wobble | SQ/SK `claw`, low angle up | none | claw rattling as it rises, prongs loose and floppy (pivots + noise) | rooftops and the clock tower at the frame edges for scale, the cloud |
| 5 (4) | dropped a cow on the school roof | SQ by the school, `day` (last year) | 6-10 kids ducking | claw swings, scoops the **cow**, wobbles, drops it on the **flat school roof**; cow stands, chews, "Moo" (cow on screen) | school front + roof (parapet, vents), schoolyard fence, the square's edge |
| 6 (5) | moms smear butter on our raincoats | KI `office` | Mom | **raincoat laid flat**, **butter tub**, **spatula**, butter shine; **CLAW DAY calendar** (canvas) | the full kitchen wall: counter, window with the morning street, fridge, coat hooks, ceiling lamp |
| 7 (6) | Kyle eats twelve hot dogs | PO `day` | Kyle | `fs_picnic_table`, **hot dogs**, **tower of 12 empty plates**, ketchup + mustard; burp (Kyle on screen) | his front yard: picket fence, house front, bike, lamp, the street and the house across |
| 8 (7) | I wear a helmet to eat cereal | KI `office` | Daniel | **bike helmet** on his head, **cereal bowl + spoon + box**, careful spoon | kitchen table, chairs, counter and window behind |
| 9 (8) | Mia is not careful | KI `office`, full figure | Mia | **pizza slice** in her mouth, runs past, jumps off a **kitchen chair** | the clear floor run and the whole room (she is full-figure here) |
| 10 (9) | spent my quarters on the claw machine | AR `arcade` | Mia on a **stool**, Daniel | **quarter** dropped in the coin slot (coin clink with the slot on screen) | the machine's front, neighbouring cabinets, prize counter |
| 11 (10) | teddy bears in tiny hoodies | AR insert **(ECU insert 1 of 3)** | none | inside the glass: a pile of **teddy bears**, each in a tiny coloured hoodie | the glass box interior, chute, lights |
| 12 (11) | never won, never cried | AR | Mia (calm, eyes on the claw) | screen "TRY AGAIN" (canvas), the **small claw** comes up empty, buzzer (machine on screen) | machine glass + marquee glow on her face |
| 13 (12) | bear slid right out. Arms up. | AR, KEY CLUE through the glass | none | small claw hooks a bear **by its hood**, wobbles, the bear slides out with **arms straight up** and drops; the **empty tiny hoodie** stays in the claw | the prize pile, glass frame edges |
| 14 (13) | Mia clapped like it was her birthday | AR two-shot | Mia (clap, bounce), Daniel (facepalm) | stool | cabinets and neon behind both |
| 15 (14) | "you're cheering for the BEAR?" | AR | Daniel (empty pockets out), Mia (palm up) | **pocket linings** (small cloth tabs on his hoodie, code or tiny GLB) | as 14 |
| 16 (15) | only enough butter for one raincoat | KI `office` | Mom | **empty butter tub** being scraped; one shiny raincoat on the table | kitchen |
| 17 (16) | Mom looked at me. I looked at Mia. | KI | Mom, Daniel, Mia (eating cereal) | cereal bowl | kitchen, OTS framing room |
| 18 (17) | zipped her in, squirted out like soap | KI full figure | Daniel, Mia (raincoat on) | raincoat **zip**, Mia skids across the floor (needs ~8 u of clear floor), squeak | the floor and lower walls (low angle) |
| 19 (18) | I just wore my blue hoodie | KI (or the hall by the front door) | Daniel (**hood up**, shrug), Mia shiny beside him | hood up state | a coat rack / front door behind them |
| 20 (19) | "Stay next to me, and nothing grabs you." | PO `morning` | Daniel kneels, Mia | porch deck, steps, rail, door, mat, plants | the street behind: fences, lamps, houses across, the dark cloud starting |
| 21 (20) | waited by the fountain, sky went dark | SQ `claw` (day -> claw inside the line) | crowd ~40 (kids in raincoats + adults), Daniel, Mia | **fountain**, **cloud swirling over the sun**, **clock at 12:00** (`cl_square_clock` hands) | the whole square ring: houses, Pizza Pete's, school, lamps, benches, banners |
| 22 (21) | from the clouds: CLINK | SQ/sky wide on the cloud | none | CLINK = **flash inside the cloud's funnel, like a coin slot lighting up** (cloud on screen) | rooftops + clock tower silhouette under the cloud |
| 23 (22) | Try one. | SQ | none / crowd | card TRY 1 (2D overlay); claw drops fast out of the cloud (cable whine, claw on screen) | rooftops, cloud |
| 24 (23) | grabbed Kyle by his backpack | SQ | Kyle, crowd | prongs hook the **backpack's top loop**, yank him off the fountain edge | fountain rim, crowd behind |
| 25 (24) | lifted him like a hamster | SQ low angle | Kyle dangling, legs kicking, cheeks puffed | claw, cable | houses and cloud behind him (he is 1-2 u up) |
| 26 (25) | wobbled, dropped him, SPLASH | SQ | Kyle, crowd cheering | claw shake, **splash** in the fountain (fountain on screen), Kyle sits soaked (wet material) | fountain, crowd, square |
| 27 (26) | CLINK. Try two. | SQ/sky | none | cloud flash + card TRY 2, claw drops faster | cloud, rooftops |
| 28 (27) | straight down at Mia | SQ top-down from above the claw | Mia tiny in yellow | the open claw from above (hub top detail), plunging | the square from above: cobble rings, fountain, crowd tops |
| 29 (28) | squeezed her raincoat and slid off | SQ | Mia | prongs squeeze, slip off the shiny coat with a squeak, close on nothing | crowd around, fountain |
| 30 (29) | Mia didn't scream; she watched it go up | SQ | Mia (calm), Daniel behind panicking | empty claw rising | crowd faces, cloud above |
| 31 (30) | CLINK. Last try. | SQ | crowd gasps | cloud flash + card LAST TRY (glowing red) | crowd wall of faces |
| 32 (31) | shadow slid past Kyle, past Mia, stopped on me | SQ top-down | Kyle, Mia, Daniel, crowd | **claw-shaped shadow** gliding over the square (sun shadow of the claw or a decal) | the square from above, roofs at the frame edges |
| 33 (32) | only kid with no butter | SQ wide (high) | 30-40 kids in shiny yellow raincoats, one blue hoodie in the middle | raincoat gloss | the crowd fills the frame, fountain edge |
| 34 (33) | grabbed me by my hood | SQ KEY SHOT | Daniel | prongs close on the **3D hood**, jerk him up | fountain, crowd |
| 35 (34) | my feet left the ground | SQ insert **(ECU insert 2 of 3)** | Daniel's sneakers | his feet lift off the stones at the fountain's edge | fountain rim stones, cobbles |
| 36 (35) | straight up, Mom screaming my name | SQ/SK | Daniel rising, Mom below (arms out, screaming: Mom on screen) | claw, cable | fountain and crowd below |
| 37 (36) | careful kids don't jump; hugged the claw | SK | Daniel looks down, hugs a **prong** (eyes squeezed shut, **glasses crooked**: new faces) | the prong must be huggable (0.28 u thick) | the square far below, rooftops |
| 38 (37) | it wobbled; I held on; up I went | SK | Daniel clinging | claw rattles hard, hood slipping (hood stretch) | rooftops, cloud closer |
| 39 (38) | past the rooftops, cloud closer | SK, down then up | Daniel | **mist cards** under the cloud | **roofs** in detail (chimneys, aerials, gutters), the fountain small and straight below, the town beyond |
| 40 (39) | Mia: "Daniel! Let go! ARMS UP!" | SQ, high angle (his POV) on Mia | Mia, hands cupped, yelling | | crowd around her, fountain |
| 41 (40) | Arms up. Like the bears. | AR insert (re-use 13's bear) then SK | bear; Daniel's eyes go wide | bear arms-up | |
| 42 (41) | let go, threw my arms straight up | SK KEY SHOT | Daniel (arms up pose) | | sky, cloud, rooftops |
| 43 (42) | slid right out of my hoodie | SK | Daniel in his **T-shirt**, falling | **empty hoodie** flips up over his head and stays in the claw | sky, rooftops, square below |
| 44 (43) | SPLASH, next to Kyle | SQ | Daniel, soaked Kyle blinking | big **splash** (fountain on screen) | fountain, crowd |
| 45 (44) | claw went up holding one empty hoodie | SK looking up | none | claw + **hanging hoodie** into the cloud | cloud, rooftops at the bottom edge |
| 46 (45) | three tries, no kid, sky turned blue | SQ (`claw` -> `day` inside the line) | crowd cheers, Mom runs to the fountain | **cloud breaks up**, sunlight floods (sun shafts) | whole square in sunlight |
| 47 (46) | she wanted to see how they got away | SQ `day` | Mia grinning at the fountain edge | **Pizza Pete's sign** across the square behind her (must read at ~25 u) | square, crowd, Pizza Pete's facade |
| 48 (47) | All year. With my lunch money. | SQ `day` | Daniel in the water (T-shirt, glasses dripping), laughs | drips off the glasses (sprites) | fountain, Mia at the edge |
| 49 (48) | climbed into the fountain, took my hand | SQ `day` | Mia (splash in), Daniel | small splash | fountain, crowd |
| 50 (49) | "Stay next to me. Nothing grabs you." | SQ `day` | Mia, Daniel hug, Mom wades in | ripples | fountain, crowd, houses |
| 51 (50) | the claw comes for one kid every year | AE `day` | crowd tiny | aerial pull-back | the whole sunny town (as 1) |
| 52 (51) | This year, it got a hoodie. | CL | none | claw holding the empty hoodie, swinging gently; cut to black | cloud interior (fog, billows, dim inner glow) |

**Extreme close-up inserts (max 3):** 11 (bears in the machine), 35 (sneakers leaving the stones) and one of 13 / 41 (the bear
sliding out). Everything else is medium or wider per the zoom-out rule.

**Sound-on-screen rule:** CLINK (cloud funnel flash on screen: 22, 27, 31), claw rattle / cable whine (claw on screen), squeak
(prongs on the raincoat, 29), splash (fountain, 26, 44, 49), moo (cow, 5), burp (Kyle, 7), coin clink (coin slot, 10),
arcade jingle / buzzer (the machine, 3, 12), Mom's scream (36, Mom on screen), crowd cheer (crowd on screen). No bell from the
townhall belfry or the square clock unless they are in frame.

---------------------------------------------------------------------------------------------------------------------

## 4. Inventory of what exists, with a verdict for the zoomed-out frame

I rendered the candidates in a scratch line-up (three.js, ACES, a warm key, Daniel beside each for scale):
`/tmp/claude-0/s/949951425115/scratchpad/s7/lu_square.jpg`, `lu_int.jpg`, `lu_misc.jpg`, `lu_small.jpg`, `lu_small2.jpg`
(sizes and material names printed from the GLBs), plus `kyle_cands.png` / `kyle_cands2.png` from `src/cast_lineup.js`.

### 4.1 Lake-era / boat2 / closest / hollow GLBs (textured, the liked style)
| asset | size (u) | use in s7 | verdict |
|---|---|---|---|
| `house_a`, `house_b`, `house_c`, `house_d` | 12.1-12.6 x 8.6-9.7 x 9.4 | the ring of the square, the main street, rings 2-3 for the aerials; recolour `Wall` / `Shutter` / `DoorPaint` / `Roof` per copy like the lake. **Daniel's porch = `house_d`** (white-railed porch, line 20); `house_b` also has a porch. Roofs are textured shingles with chimneys (good from above) | **KEEP** |
| `townhall` | 6.7 x 10.8 x 5.6 | the town hall on one side of the square; its bell must stay silent (not in the story); the belfry clock is painted (no hands) | KEEP as a building, not as the 12:00 clock |
| `cl_square_clock` | 2.3 x 10.2 x 1.5 | the square's big post clock: set `HourHand`/`MinuteHand` (and the `B` back face) to 11:59 -> 12:00 for line 21; a strong low-angle silhouette against the cloud | **KEEP** (the hero clock until/unless a clock tower is built) |
| `ho_shop` (hollow) | 6.75 x 9.1 x 8.1 | a second shop on the square (bakery / toy shop) with a new `ShopSign` canvas; recolour `PaintGreen` | KEEP + retexture (not Pizza Pete's: too narrow and the sign too small to read across the square) |
| `fs_picnic_table` | 2.1 x 0.97 x 1.62 | Kyle's table (7) and one or two on the square | KEEP |
| `fs_banner_pole`, `fs_lantern_string`, `fs_stall` | 4.9 tall / 10.1 wide / 3.2 x 3.4 | Claw Day dressing on the square: banners "CLAW DAY" (new `FestivalBanner` canvas), lantern strings between lamps, a raincoat / butter stall (new `StallSign`, swap candy apples) | KEEP + retexture |
| `st_lamp_classic`, `st_bench_park`, `st_planter`, `st_trashcan`, `st_hydrant`, `st_postbox`, `st_sign`, `st_crates`, `st_flowerbed`, `st_hedge`, `st_picket_fence`, `st_gate`, `st_bicycle`, `st_cobble_path` | | square and street dressing (`LAMP_FX` halos already tuned for `st_lamp_classic`) | KEEP |
| `nt_oak`, `nt_oak2`, `nt_birch`, `nt_pine_tall`, `nt_bush_*`, `nt_grass_tuft`, `nt_mushrooms` | | trees between the houses, the porch garden, the aerial's green | KEEP |
| `shoe` | 0.51 long, pink kid's sneaker | the dropped sneaker of line 2 (maybe `ShoeUpper` recolour to a neutral red, scale 1.0-1.2) | KEEP |
| `bt2_kitchen_counter`, `bt2_kitchen_table` (check runner, mugs, milk jug, fruit bowl; `PlateSpot`), `bt2_raincoat_hook` (yellow oilskin coat + cardigan + scarf), `bt2_pancakes`, `bt2_barrels` | see 1a | the kitchen (6, 8, 9, 16-19); the coat hook's oilskin material is the reference for the kids' raincoats | KEEP |
| `door`, `in_window_frame`, `in_ceiling_lamp`, `in_corkboard`, `in_coat_rack`, `in_shoe_rack`, `in_plant_pot`, `in_rug`, `in_poster`, `in_bookshelf_full`, `in_lamp_floor`, `in_lamp_table` | | kitchen and arcade dressing; `in_poster` and `in_corkboard` with new canvas art | KEEP |
| `cl_bike` (green kid's bike), `cl_pie`, `cl_porch_post`, `cl_sign_dollar`, `fs_warning_sign` | | porch / street dressing (bike in Kyle's yard; the warning sign could say "CLAW DAY: BUTTER UP!") | optional |
| `bridge`, `dock`, `fs_rowboat`, `fs_lifebuoy_post`, `bt2_*` harbour pieces, `bed`, `nightstand`, `desk`, `dog`, `handbell`, `fs_bell_post`, `fs_torch` | | no story use (no water but the fountain, no bedroom); `dog` could wander in the crowd (silent) | not needed |
| `chair` | 1.16 x 1.57 x 0.94 | it is an **office swivel chair** (wheels), wrong for a family kitchen | **no** (gap 5.9) |
| `ho_shop_interior`, `ho_clock_wall`, `gt_home_int` | 8.4 x 4.4 x 7.9 / ... | too small for the zoomed-out camera; `gt_home_int` is kit_v3 | no |

### 4.2 Not usable (wrong toolchain or raw)
* `bt_*` and `kv3_*` (boat-v2 kit_v3): forbidden by the task (toy plastic).
* `gt_*` (roles video, same kit_v3 toolchain): looked at `gt_fountain` (smooth white tiers, untextured, a "plastic cake"),
  `gt_hospital`, `gt_home_int`, `gt_kid_bag`: flat colours. Do not use.
* `assets/rbx/m_*.glb` (raw Roblox catalogue meshes: `m_house_main` 51.7 x 21.4 x 61.2, `m_picnic` 10 x 4 x 8.8, flat
  `rbx_solid` materials): wrong scale and look. Do not use.

### 4.3 Avatars (`assets/rbx`, a symlink to the lake's gitignored folder; never write into it)
* `av2_*` main cast with face plans (`meta_cast_v2.json`): daniel, dad, mayor, sophie, mom, friend.
* `av_*` older single avatars (`meta.json`): ben, dex, red, remy, gary, pizza_guy, ivy, tess, skye, zoe, teacher,
  lunchlady, grandma, fogg, doctor, rosa, mom, dad, daniel, sophie, mayor, friend. I looked at 13 of them in two line-ups.
* `av_crowd_00..45` (`meta_crowd.json`, body + hair mixes), seen on `../lake/build/crowd_lineup.png`.
* Every body uses the same 2048 x 1024 body atlas layout (torso strip on the left, arm strips, legs, a skin block;
  checked on Daniel's and Sophie's atlases: `/tmp/claude-0/s/949951425115/scratchpad/s7/bodies.jpg`). So a costume can be a
  **repainted atlas** (T-shirt Daniel, raincoat kids) as well as a 3D overlay.
* Engine note: `scene.js` boot only fills `AVMETA` from `meta_crowd.json` (`av_crowd_*`) and `meta_cast_v2.json` (`av2_*`).
  An `av_remy` or any derived `av7_*` avatar would get the default skin and height. **s7 needs a small loader for its own
  meta** (e.g. `assets/rbx7/meta_s7.json` read in boot into `AVMETA['av7_' + k]`). Derived avatar GLBs go in a new
  **gitignored** folder `/home/user/j/shorts/s7/assets/rbx7/` (they are Roblox-derived like `assets/rbx`); `.gitignore`
  needs an `assets/rbx7/` line.
* The Town Story Engine avatar library that `src/import_cast_v2.py` reads is **not on this machine** (searched), so new
  avatars must be derived from the GLBs that are here (Blender: import, repaint the atlas, add props, export). No Roblox
  credentials are needed or allowed.

### 4.4 Faces (`faces/`, 70 PNGs incl. 35 `dg_*` glasses versions)
Have: neutral, talk, happy, grin, evil, sad, cry, worried, shock, terror, scream, sleep, blank and the `c_*` set (angry,
brave, cry_smile, gasp, scream, sad_open, talk_open, tears, terror, wail, worried_open, smug, sus...). Missing faces are in 5.14.

### 4.5 What `web/scene.js` builds in code (use, do not model)
* `makeWater()` Reflector water (the fountain basin: a round body, `radius` = inner radius), `WATER_LOOKS`.
* `paintSky()` skies (`day`, `dusk`, `night`, `fog`, `dawn`): the `claw` look needs a new painted sky (dark violet-grey
  overcast overhead with a bright warm band low on the horizon) and the cloud GLB in front of it.
* `LOOKS`, `GRADE`, `BLOOM`, the `sun` / `hemi` / `warm` / `prac` / `red` lights, window glow (`Window` material), lamp halos
  (`LAMP_FX`: add the arcade's neon and the claw machine's marquee names), `GLOWS` (materials named `Glow`, `LampGlass`,
  `Window`, or anything matching /glass|neon/i are treated as glowing).
* `canvasTex()`, `poster()`, `chalk()`, `decal()`: signs, calendar, stickers, the machine screen, TRY cards, banners.
* `room()`, `windowIn()`, `outsideBackdrop()`: the lake rooms (too small here; section 1b).
* `bakePhoto()` (not needed in this story), `CUR.overlay` (2D cards), `FLASHES` (the white sting flash).
* boat2's story code has a sprite `splash()` (`../boat2/web/story/act2.js` line ~158), drops and bubbles: port them.

---------------------------------------------------------------------------------------------------------------------

## 5. Gaps to build, most important first

**Style rules for all of them** (as boat2 ASSETS.md section 4): Blender 5 bpy, `from bt2kit import *` (copy `bt2kit.py`
into `s7/src/models/` with `OUT` pointing at `s7/assets`); Blender Z up, front faces -Y (three +Z), origin on the floor
(or as stated), 1 unit = 1 scene unit; numpy textures packed into the GLB (`wood_arr`, `stone_tex`, `brick_tex`,
`shingle_tex`, `tex_canvas`, `fbm`, weathering); bevels on every hard edge (0.02-0.06); readable material names (recolour
slots, `Window`, `LampGlass`, `Glow*`, `Neon*`); roughness 0.7-0.9 on wood and stone, 0.3-0.4 on paint, 0.15-0.25 on chrome
and on anything "buttered" or wet. **No flat untextured colour on anything that fills more than 5 % of a frame.**
Tri budgets like the lake (props 2-8k, hero props 10-30k, buildings 10-30k, rooms up to 40k).
Check each one the lake way: `node src/preview.js assets/<n>.glb out.png` (3 views + close-up) and one in-engine still at
540 x 960 in its look with Daniel beside it at the s7 medium distance (4.6 u, fov 40), plus one at 8-9 u.

### 5.1 `cw_sky_claw.glb`: the giant sky claw (hero; lines 1, 2, 4, 5, 22-45, 52)
* **Design:** a giant silver **arcade claw** (the same design as the small claw in 5.6, so the audience links them): a round
  motor hub with a domed top cap, three curved prongs hanging from hinges on the hub rim, each ending in a hooked,
  rounded tip with a rubber pad.
* **Size vs Daniel:** hub **2.0 u across x 1.5 u tall** (a little under one Daniel); prongs **3.6 u long** (1.7 D),
  **0.28 u thick** (huggable by an R6 kid, line 37), tips curl in 0.6 u. Open span 5.5 u (it can come down over a kid),
  closed span 0.9 u (holds a hood or a backpack loop between the tips). Total height about 5.2 u.
* **Look:** brushed chrome `#c9ccd1` with fine scratches and a dirtier band near the hinges (roughness 0.22, metal 1),
  darker gunmetal hinges and bolts (big hex bolts, rivets), a red top cap `#b8322c` with a ring of small round lights
  (`GlowCap`, for the CLINK pulse), black rubber tip pads, a grime gradient on the underside. It must catch the bloom.
* **Nodes:** `Hub` (origin at the cable attach point on top), `ProngA/B/C` pivots on the hub rim (rotation axis tangent;
  rest = open 38 deg, 0 = closed), optional `ProngA_Tip` second joint for floppiness (line 4), `CableTop` empty, `GrabHood`
  and `GrabBag` empties (between the closed tips), `HugSpot` on `ProngA` at mid-length (Daniel's chest goes here, 37-38),
  `HoodieHang` (where the empty hoodie hangs, 44-45, 52), `CowGrab`.
* **Cable (code):** a braided steel tube from the cloud funnel to `CableTop` (TubeGeometry, 0.12 u radius, a grey braided
  rope texture from `rope_arr` that scrolls with the motion, slight sway). 5k-12k tris for the claw.

### 5.2 `cw_fountain.glb`: the hero fountain (lines 2, 20-50)
* **Size:** a big round stone basin, **outer radius 4.6 u** (9.2 u across: room for Kyle, Daniel, Mia and Mom inside), rim
  wall 0.55 u thick, **rim top 0.75 u** (a kid's sitting height), basin floor 0.05, water at y **0.55** (`makeWater` in code,
  inner radius 4.0). A low two-step stone surround (radii 5.3 and 5.9, 0.15 u each) so the crowd stands on steps around it.
* **Centre piece (kept clear of the landing spots):** octagonal plinth r 0.9 to y 0.9 with four carved fish spouts, column
  to y 2.6, a lower bowl r 1.5 at 2.6, a small upper bowl r 0.6 at 3.5, a pinecone finial at 4.1. Water streams and the
  bowls' sheets of water in code (alpha cards + the fountain trickle ambience).
* **Look:** pale warm sandstone blocks (stone_tex, visible joints, chipped arrises), moss and dark wet band on the inner wall
  at the waterline, darker damp coping, **coins on the basin floor** (copper and silver discs: a quiet echo of the quarters),
  a small brass plaque on the rim. Not white plastic (`gt_fountain`).
* **Nodes:** `Water` (y of the surface), `KyleSplash`, `DanSplash` (side by side at r 2.6-2.9, one sector, "next to Kyle"),
  `KyleSit`, `DanSit`, `MiaEdge` (on the rim, line 47), `MomWade`, `KyleOnRim` (24: Kyle standing on the rim), `DanEdge`
  (35: his feet on the rim stones, the ECU insert). 15-25k tris. Replaces sets.js's placeholder cylinders.

### 5.3 `cw_storm_cloud.glb` (+ `cw_cloud_inside.glb`): the cloud (lines 1, 2, 4, 21-46, 52)
* **The cloud mass:** a huge dark lumpy disc **140 u wide**, underside at **y 32** (the rooftops are at 9-10; Daniel rises
  to ~14), 18 u thick; sculpted from noise-displaced overlapping ellipsoids so the underside reads as heavy bulging
  billows (mammatus) from below. Vertex-colour shading dark slate-violet `#2a2838` in the folds to `#5b5770` on the bulges,
  a thin warm rim `#c89a70` on the edges that face the low sun. Rough 1, no shine.
* **The funnel / coin slot:** a slowly turning vortex funnel in the middle of the underside (12 u wide, 6 u deep) where the
  cable comes out (`CableExit`), and inside it a **slot-shaped glow** 5 x 0.8 u (`GlowSlot`) and a ring `GlowRing`: emissive
  pulses on each CLINK ("like a coin going into a claw machine"), with a point light in code lighting the billows.
* **Moving parts:** `CloudSwirl` (the inner ring of billows, rotates in code over the sun, line 21), `Mist` (alpha cards
  hanging below the funnel, line 39), `Break_0..7` (outer chunks that drift apart and fade, line 46).
* **`cw_cloud_inside.glb`** (line 52): a hollow chamber of billows (inside faces, 30 u across) with a dim violet glow from
  below and wisps; the claw hangs in its middle with the hoodie. Fog in code.

### 5.4 Daniel's hoodie set (lines 19, 33-34, 38, 42-45, 52)
* `cw_hood_dan.glb`: the **3D hood** of his blue hoodie, fitted to `av2_daniel`. Two states as child groups:
  `HoodDown` (the hood bunched on his upper back and shoulders, about 0.6 x 0.35 x 0.3 u at Daniel's scale, with two grey
  drawstrings hanging on his chest) and `HoodUp` (line 19: a soft shell over the head and hair with the face opening at the
  hairline, so the glasses and eyes stay fully visible). Parent: `HoodDown` to the torso part, `HoodUp` to the head part.
  Texture: sampled from `daniel_body` (the blue `#1c6fe6` with its fold shading) so it matches. `GrabHood` empty at the top
  of `HoodDown`; a `Stretch` shape key (the hood pulled up and taut when the claw lifts him, line 38).
* `cw_hoodie_empty.glb`: the **empty blue hoodie** (same texture), hung by its hood: limp body, sleeves hanging,
  drawstrings, pocket; shape keys `Flip` (line 43: turned up over the hood as he slides out, sleeves up) and `Hang`
  (44-45, 52). Origin at the hood top (attaches to `HoodieHang` / `GrabHood` on the claw).
* `rbx7/av7_daniel_tee.glb` (derived, gitignored): `av2_daniel` with the torso and arm strips of the body atlas repainted as
  a **plain white T-shirt** (a small faded print, short sleeves: skin colour below the sleeve hem), the same hair, jeans and
  shoes. Used from the slip (43) to the end. Wet look in code (darker, roughness 0.3, drips).
* Pocket linings (line 15): two small white cloth tabs at the hoodie pocket (`cw_pockets.glb`, or two boxes in code).

### 5.5 The buttered yellow raincoat (lines 6, 16-50; Mia + 30-40 crowd kids)
* `cw_raincoat_kid.glb`: a **3D overlay** fitted to the R6 kid parts, authored in R6 stud space so one GLB fits every kid
  (scaled by the character's own scale): `Coat_Torso` (a shell 2.1 x 2.1 x 1.12 studs over the torso with a flared hem
  0.45 studs below it, a big collar, three black toggles or a chunky zip with a pull `Zip` node for line 18), `Coat_ArmL`,
  `Coat_ArmR` (sleeves over the arm parts, turned-back cuffs), `Coat_Hood` (down, on the back). Parent each part to the
  matching avatar part so it follows the pose.
* **Look:** oilskin yellow `#f2c230` (`Oilskin`, the `bt2_raincoat_hook` material as a model), seams, a darker hem,
  reflective strip optional. A `Butter` mask layer: when buttered, roughness 0.15 with smeared glossy streaks and a few
  butter blobs (bloom catches them). Recolour slot `CoatPaint` (a few kids in a paler lemon or mustard for variety, never
  blue).
* `cw_raincoat_flat.glb`: the same coat laid flat on the kitchen table (lines 6, 16), with the `Butter` layer.
* Cheaper path for far crowd kids: repaint the atlas (yellow coat print) in code or as derived GLBs; keep the 3D coat for
  Mia and every kid nearer than ~10 u.

### 5.6 `cw_claw_machine.glb` + `cw_bear.glb`: the arcade claw machine and its prizes (lines 3, 10-15, 41)
* **Machine size vs a kid:** **1.3 u wide x 1.3 u deep x 2.8 u tall** (a real 1.9 m machine at this scale; taller than
  Daniel). Glass box from y 1.15 to 2.4 (at Mia's eye level when she sits on the stool), prize pile inside, a prize chute
  with a flap at the front-left (`ChuteFlap`).
* **Look:** cabinet in glossy red `#c8282c` and cream with chrome trim, a lit marquee on top "PIZZA PETE'S CLAW" with
  chasing bulbs (`GlowMarquee`, `NeonPink`), LED strips round the glass (`NeonTeal`), a control deck with a joystick
  (`Stick` pivot) and a big red button, a coin slot plate with "25c" (`CoinSlot` empty; coin glow `GlowCoin`), a small
  screen (`Screen`, canvas: "TRY AGAIN", "3 TRIES - 25c" sticker on the glass as a decal), scuffs at kick height, a
  sticker or two. Glass: transparent 0.15, a bright edge highlight.
* **Inside:** gantry rails, a carriage (`GantryX`, `GantryZ`), a cable (`MiniCable`, code-scaled), and the **small claw =
  the sky claw design at 1/13 scale** (`MiniClaw` with `MiniProngA/B/C` pivots, `MiniGrab` empty).
* `cw_bear.glb`: a plush **teddy bear 0.3 u tall** (about 20 cm) with fuzzy fur (fbm fur texture, tan / brown / cream via
  recolour slot `Fur`), stitched muzzle, button eyes, and a **separate tiny hoodie** `Hoodie` (recolour `HoodiePaint`: red,
  green, orange, purple, yellow; with a hood that can be hooked, `HoodGrab` empty) plus `ArmL` / `ArmR` pivots so the bear
  can slide out "arms up" (13, 41). One hero-quality bear for the inserts (5-8k tris) and the same GLB instanced 25-30x in
  the pile. Lines 11 and 13 are the ECU inserts, so the fur, stitching and hoodie hem must hold up at full frame.

### 5.7 The square's landmark buildings (lines 1, 5, 21-51 backgrounds)
* `cw_pizza_petes.glb`: a corner shopfront **12 u wide x 9.5 u tall x 9 u deep** on the square (the arcade is "inside"):
  red brick ground floor with big glowing arcade windows (`Window`, cabinets' glow painted behind), green-white-red striped
  awning, cream upper floor with sash windows, and a **big sign "PIZZA PETE'S" with "ARCADE" below and a neon claw icon**
  (`NeonSign`, letters ~0.9 u tall, ~6 u wide: it must read across the square at ~25 u in line 47), a pizza-slice blade
  sign on a bracket, a sandwich board, two bistro tables outside. Door `Door` pivot.
* `cw_clock_tower.glb` (landmark; lines 1, 21, 39, 51): **22 u tall** (twice the rooftops), a 4 x 4 u brick shaft with stone
  quoins, a clock stage at 15-17 u with **four faces 2.6 u across** (`ClockFace` canvas, `HourHand_N/E/S/W`,
  `MinuteHand_*` pivots), a louvred belfry (no bell sound), a copper-green spire with a weathervane. Until it exists, use
  `townhall` + `cl_square_clock`.
* `cw_school.glb` (line 5, background): a two-storey brick school **26 x 16 u, 9 u tall, with a FLAT tar-and-gravel roof**
  behind a 0.8 u parapet (roof vents, a hatch, an AC box, a skylight), tall windows with kids' drawings, a "SCHOOL" sign over
  the door, a flagpole and a bike rack. `CowSpot` on the roof. Placed where a low angle from the square sees its roof edge.

### 5.8 `cw_arcade_room.glb` (+ dressing): Pizza Pete's inside (lines 3, 10-15, 41)
* **Room shell 20 u wide x 16 u deep x 6.5 u tall** (section 1b), front wall `WallFront` removable, plus `WallBack`,
  `WallLeft`, `WallRight`, `Ceiling` nodes. Dark plum walls with a painted mural band, **neon tube strips** (`NeonPink`,
  `NeonTeal`, `NeonYellow`: all glow), a patterned **arcade carpet** (dark blue-black with confetti shapes, textured), a drop
  ceiling with light panels, a street window at the front with the square outside.
* Dressing: the pizza counter with an oven, menu board (canvas) and a pizza under a lamp (warm `prac`), a prize counter
  with shelves of plush, 3-4 tables with checked cloths and pizza boxes, a gumball machine.
* `cw_arcade_cabinet.glb`: an upright video game cabinet (recolour slot `CabPaint`, glowing screen `GlowScreen` with an
  animated canvas) to line the walls (4-6 copies); optional `cw_skeeball.glb`.
* `cw_stool.glb`: a chrome bar stool with a red vinyl seat, seat at 0.75 u (Mia's stool).
* Layout: the claw machine against the back-left so the camera can stand 7-9 u in front of Mia with cabinets behind her.

### 5.9 `cw_kitchen_room.glb` (+ furniture): the kitchen (lines 6, 8, 9, 16-19)
* **Room shell 16 u wide x 13 u deep x 5.5 u tall**, `WallFront` removable: small-floral wallpaper (cream and sage) over a
  painted wainscot, a tiled backsplash, a window over the sink with the morning street outside (low sun shafts), a back
  door with glass panes, a doorway to the hall with the front door and coat rack beyond (line 19), plank floor (texture)
  with a rug, crown moulding, ceiling lamp. **Clear floor run of ~8 u** for Mia's skid (18).
* Reuse: `bt2_kitchen_counter` (+ the stove, kettle and pan boat2 added), `bt2_kitchen_table`, `bt2_raincoat_hook`.
* `cw_kitchen_chair.glb`: a painted wooden spindle-back chair, seat at 0.75 u, 4 copies (Mia jumps off one in 9). Not
  `chair.glb` (office chair).
* `cw_fridge.glb`: a rounded retro fridge 1.4 x 3.0 x 1.2 u (cream), magnets, kids' drawings (one of a claw), a list.
* The **CLAW DAY calendar** is a canvas on the wall (`poster()`), big enough to read at 4.6 u (0.9 x 1.2 u).

### 5.10 Kyle (lines 7, 23-26, 44)
* `rbx7/av7_kyle.glb` (derived, gitignored, + meta): the `av_remy` body and hair at height ~1.04, with `cw_backpack`
  attached. Face plan: neutral `c_smug` or `neutral`, talk, scared `terror`, plus the new puffed / burp / soaked faces (5.14).
* `cw_backpack.glb`: a kid's backpack **0.55 x 0.65 x 0.3 u** at Kyle's scale, red-and-black canvas (not blue), zips,
  patches, a big **top grab loop** (`GrabLoop` empty: the prong hooks it, line 24), shoulder straps as separate meshes over
  the R6 shoulders. Parent to the torso part.
* `cw_hotdogs.glb`: a hot dog in a bun with a ketchup / mustard zigzag (0.32 u long; `HotDog` group for his hand), a
  **leaning tower of 12 paper plates** with smears (0.7 u tall), squeeze bottles. On `fs_picnic_table`.

### 5.11 `cw_cow.glb`: the cow (line 5)
* A Holstein cow in the Creator-Store style (blocky but detailed): body 2.8 u long, 2.2 u to the head top (about a Daniel),
  painted black-and-white patch texture with soft fur shading, pink muzzle, small horns, yellow ear tags, a collar (no bell
  sound), swishing tail. Big friendly eyes painted in the house face style. Pivots `Head`, `Jaw` (chewing), `Leg_FL/FR/BL/BR`,
  `Tail`; `ClawGrab` empty on the back. 6-10k tris.

### 5.12 Hand props (kitchen and arcade)
* `cw_butter_tub.glb` (6, 16): a big butter tub 0.35 u wide with a yellow "BUTTER" label (canvas) and lid; states `Full`
  (a swirled butter mound) and `Empty` (scraped smears on the walls), `Grip` empty.
* `cw_spatula.glb` (6): 0.4 u, wooden handle, steel blade with butter on it, `Grip`.
* `cw_cereal.glb` (8, 17): a bowl 0.3 u across with milk and cereal rings, a spoon (`Spoon`, `Grip`), a cereal box 0.45 u
  tall with an invented cartoon brand.
* `cw_bike_helmet.glb` (8): a kid's bike helmet fitted to the R6 head (vents, chin strap, stickers), orange or red so it
  does not merge with the hoodie; parent to the head part, must not cover the glasses.
* `cw_pizza_slice.glb` (9, arcade tables): 0.3 u pepperoni slice with a cheese drip, `Bite` / `Grip` empties.
* `cw_quarter.glb` (10): a quarter scaled up a little for readability (0.06 u), ridged edge, eagle-less generic relief.

### 5.13 Porch, main street and outer town dressing (lines 7, 20, 1, 51)
* Daniel's porch = the `house_d` porch: add a welcome mat, a rocking chair (`cw_rocking_chair.glb`, low priority), plant
  pots (`in_plant_pot`, `st_planter`), the mailbox (`st_postbox`), a bike on the lawn (`cl_bike`), fence and gate.
* Kyle's yard next door: `fs_picnic_table`, `cl_bike`, a hedge, a hose (code), a lamp.
* Rings 2-3 of the town for the aerials: recoloured `house_a..d` copies along streets (cobble/asphalt textures), trees,
  `st_lamp_classic` lines; roof clutter by hand (TV aerials, vents) as tiny code boxes or a `cw_roof_bits.glb` set
  (aerial, vent pipe, satellite-free) for the sky shots 37-45.
* Claw Day dressing on the square: "CLAW DAY" banners on `fs_banner_pole`, lantern strings, a butter stall (`fs_stall`
  retextured), a few dropped raincoat hoods, puddles.

### 5.14 Faces (PNG, 256 x 256 in `faces/`; then `python3 src/faces_glasses.py` makes the `dg_*` versions)
* Daniel: `squeeze` (eyes squeezed shut, gritted teeth, 37), **crooked-glasses variants** of `terror` / `squeeze` (37-38:
  a `crooked` option in `faces_glasses.py` that tilts the lenses ~8 deg and shifts one down), `laugh_wet` (48: laughing with
  drops on the lenses; or grin + drip sprites in code).
* Mia: `watch` (calm, focused, slightly narrowed eyes, 12, 30), `yell` (huge open mouth, 40; `c_scream` may do).
* Kyle: `puff` (cheeks puffed, 7, 25), `burp` (7), `soaked` (deadpan half-lids, 44).
* Cow and bear faces are textures on their own models.

---------------------------------------------------------------------------------------------------------------------

## 6. Effects (code in `web/story/*.js`, no GLB)
* **Claw motion:** fast drop with an ease, the rattle (hub roll noise + prong pivot noise, line 4 floppy), squeeze, the
  wobble that tries to drop the load (26, 38), rising with a cable whine. Cable tube from the cloud funnel.
* **CLINK:** `GlowSlot` / `GlowRing` emissive pulse + a point light in the funnel + optional sting flash; cloud in frame.
* **Cards:** "TRY 1", "TRY 2", "LAST TRY" (red glow) and the line-1 rule card in `CUR.overlay`, placed in the upper third so
  they never fight the one-word captions at 0.66 H.
* **Cloud over the sun (21) and breaking up (46):** rotate `CloudSwirl`, blend the `day` and `claw` looks inside the line,
  sun shafts (additive cards) when it breaks, chunks `Break_*` drift and fade.
* **Claw shadow (32):** a claw-silhouette shadow decal gliding over the cobbles (crisper and cheaper than the sun shadow box,
  which only covers +-26 u).
* **Splashes (26, 44, 49):** port boat2's sprite `splash()`, a foam ring and ripple rings on the Reflector, droplets; wet
  characters (darken the body material, roughness 0.3, drip sprites, hair darker).
* **Butter:** gloss on the raincoats, smear streaks, the squeak slide (29), Mia skidding across the floor (18).
* **The slip (42-43):** arms-up pose, swap `dan` to the T-shirt body, the empty hoodie `Flip` -> `Hang` on the claw.
* **Mist under the cloud (39)**, **inside the cloud (52)**: dense violet fog, faint flicker, the hoodie swinging.
* **Arcade:** marquee chase lights (emissive texture scroll), screens (animated canvases), neon halos (`LAMP_FX` entries).
* **Aerials (1, 51):** long camera moves over the dressed town; the painted `claw` / `day` sky behind.

---------------------------------------------------------------------------------------------------------------------

## 7. What I verified by looking, and what I did not
* **Looked at:** `../boat2/out/zoom_test.jpg` (the A / B / C test, B chosen), `../lake/build/cast_lineup.png`,
  `../lake/build/crowd_lineup.png`, `s7/build/contact.jpg` (the placeholder's 52 lines), my scratch line-ups
  `lu_square.jpg` (townhall, cl_square_clock, gt_fountain, house_a-d, ho_shop, fs_picnic_table, cl_porch_post,
  st_lamp_classic, fs_stall), `lu_int.jpg` (bt2 kitchen counter / table / pancakes / raincoat hook, ho_shop_interior,
  ho_clock_wall, gt_home_int, gt_hospital, fs_banner_pole, fs_lantern_string, st_bench_park, bt2_barrels), `lu_misc.jpg`
  (rbx m_house_main / m_house_small / m_picnic / m_clock, cl_bike, fs_warning_sign, st_crates, chair, in_poster, st_sign,
  cl_sign_dollar, bt2_podium), `lu_small2.jpg` (shoe, cl_pie, fs_picnic_table, bt2_pancakes, st_crates, cl_porch_post,
  in_ceiling_lamp, bt2_raincoat_hook), the avatar line-ups `kyle_cands.png` (ben, dex, red, remy, gary, pizza_guy) and
  `kyle_cands2.png` (ivy, tess, skye, zoe, teacher, lunchlady, friend), and the Daniel / Sophie body atlases (`bodies.jpg`).
* **Measured from the GLB files:** sizes, triangle counts and material names of every asset in the line-ups; node names of
  `cl_square_clock` (hand pivots), `townhall` (no hand nodes), `ho_shop` (`ShopSign`), the avatars (part and joint names,
  2048 x 1024 body atlas). Avatar heights come from `meta_*.json` and boat2's ASSETS.md.
* **Not done:** the line-ups use a simple lab light (hemi + one warm key), not the engine's `day` / `claw` looks, grade or
  bloom; no candidate was placed in the s7 scene or measured with `measure.js`; small props in `lu_small.jpg` were partly
  hidden behind the reference Daniel (re-rendered in `lu_small2.jpg`, which shows them); I did not look at the `in_*`
  pieces I did not list, the `nt_*` set, `cl_cast` / `cl_walker` / `cl_mayor_book`, or the remaining `av_*` avatars (grandma,
  fogg, doctor, rosa). The house_d porch depth (for Daniel kneeling, line 20) is judged from the line-up only, not measured.
  No model was built.
