# s8 "MIA'S GUARDS": asset inventory (lake engine, s7 look, zoomed-out camera)

The law: `docs/FORMAT.md`, `docs/LAKE_STYLE.md`, `docs/ENGINE.md`; the look is s7's (`../s7/out/s7_final.mp4`, sheets
`../s7/out/sheet_1..3.jpg`) = boat2's look on the lake engine with the camera **about 50 % farther, same lens** (median head
13-15 %, close-ups <= ~20 %, at most 2-3 extreme close-up inserts, faces >= ~8 % when they matter, PULL = 1).
Story: `docs/SCRIPT.md` + `lines.json` (42 lines). `#` below is SCRIPT.md's 1-based line number, `i` the 0-based index the
engine uses. Acts: act1 = i 0-13, act2 = i 14-27, act3 = i 28-41.

New s8 models: Blender 5 bpy scripts `s8/src/models/gd_*.py` (prefix **gd_** = guards), built on `cwkit.py` / `bt2kit.py`
(already copied into `s8/src/models/`; `kit.py`'s `OUT` resolves to `s8/assets`). They export **real files**
`/home/user/j/shorts/s8/assets/gd_*.glb` next to the symlinks.

> **Symlink trap (read before exporting anything):** every existing name in `s8/assets/` is a symlink into lake, boat2 or s7.
> Exporting a GLB under an existing name (e.g. re-running `cw_kitchen.py` to make a night `cw_fridge`) can write *through
> the symlink* into the other project (a plain file write follows the link; I did not test Blender's exporter). Only export **new** names (`gd_*`, `av8_*`). To change an existing model, make a new
> `gd_` variant or do it in code (material swap). Derived avatars go in a new gitignored folder `s8/assets/rbx8/` (real
> folder; add `assets/rbx8/` to `.gitignore`), never into `assets/rbx` or `assets/rbx7` (both symlinks).

---------------------------------------------------------------------------------------------------------------------

## 0. Verdict in one screen

* **Reuse as is (textured, lake/boat2/s7 style, proven on screen):** `bed` (both kids' beds, recoloured), `nightstand`,
  `in_wardrobe`, `in_toy_box`, `in_bookshelf_full`, `in_poster` (its SPACE art fits Daniel's room as is), `in_rug`,
  `in_window_frame`, `curtain`, `door`, `frame` (family photos, new `Photo` canvas), `in_lamp_table`, `in_lamp_floor`,
  `in_ceiling_lamp`, `in_plant_pot`, `in_coat_rack`, `in_shoe_rack`, `ho_slippers` (Mia's bunny slippers: they float at night),
  `shoe` (recoloured, scaled), the neighbour's kitchen from s7 (`cw_kitchen_room`, `cw_fridge` with its notes swapped in code,
  `cw_kitchen_chair`, `bt2_kitchen_counter`, `bt2_kitchen_table`, `cw_pizza_slice`), the lake town for the line-1 aerial
  (`house_a..d`, `nt_*`, `st_*`, optionally `cw_clock_tower`, `cw_school`), and the cast `av2_daniel`, `av2_sophie`,
  `av2_mom`, `av2_dad`, `av_crowd_*`.
* **Do not use:** every `bt_*` / `kv3_*` (boat-v2 kit_v3 toy models; this includes `bt_bedroom`, `bt_kitchen`, `bt_glasses`),
  the `gt_*` set (same kit_v3 toolchain: `gt_blanket`, `gt_home_int`, `gt_kid_bag`, `gt_mia_bag` are tempting names, but no),
  the raw Roblox meshes `assets/rbx/m_*`, `chair` (office swivel chair), `avatar_kid` (plain old Roblox dummy), `desk`
  (executive desk; only as a last resort for Daniel, see 5.10), `cw_bear` (0.3 u arcade teddy in a red hoodie: wrong size and
  an s7 callback), `cw_backpack` (its straps stick out to wrap R6 shoulders: wrong for a backpack floating on water),
  `ho_shop_interior` (8.4 x 7.9 u: too small for the zoomed-out camera), `cw_pizza_petes` (its "ARCADE" claw sign is s7's).
* **The big gaps, in build order (section 5):** (1) the upstairs set `gd_upstairs` = the long hall + Daniel's room + Mia's
  room in ONE model, so the through-door views are real; (2) the black night floor (code: a new water palette, ring ripples,
  bubbles under a foot, sink + black-creep, the "floor turns black" front); (3) the guards: 12 plush animals with a fixed
  path layout; (4) Daniel's throw kit (pillow, backpack, two sneakers) with float / sink nodes; (5) Mia's nightlight and
  11:00 clock; (6) R6 hand overlays (crossed fingers, open hand, pinky hook); (7) the living room with couch and stairs;
  (8) the neighbour (bathrobe body, pizza boxes, pickle jar, fridge blanket); (9) pajamas for Mia and Daniel;
  (10) the town at sunset (port s7's aerial); (11) optional dressing.
* **The story logic the set must obey:** the hall floor between the two doors holds **no furniture, no banister, nothing to
  stand on** (a console, chest, radiator or rail would be an island and break lines 24-35). Everything in the hall hangs on
  the walls. The parents' stairs are downstairs in the living room, not off the hall.
* **Not in this story** (the task's "expect" list mentions them; they are not in SCRIPT.md / lines.json): a school gym with
  floating cushions, a beanbag, a math book. No line needs a gym. Beanbag and math book are listed as optional room
  dressing only (5.11).

---------------------------------------------------------------------------------------------------------------------

## 1. Scale, and what the zoomed-out camera puts in frame

### 1a. Scale (three.js units, Y up, floor y = 0; measured from the GLBs in this pass unless marked)
| thing | size (u) | note |
|---|---|---|
| Daniel `av2_daniel` | **2.14** tall, head 0.46, eye line 1.78 (ENGINE.md) | "D" = 2.14 u; R6 leg / foot footprint 0.38 x 0.38 |
| Mia `av2_sophie` | ~1.90 (s7 ASSETS) | head ~0.41 |
| Mom `av2_mom` / Dad `av2_dad` | ~2.49 / ~2.55 (meta heights 1.12 / 1.18) | Dad's raw GLB 1.63 x 2.31 x 0.89 at 0.407 |
| neighbour proposal `av_crowd_10` | meta height 1.18 (~2.6) | |
| `bed` | 2.57 w x 2.33 h (headboard) x 3.99 long; **mattress top 0.85**, duvet top 1.03, pillow 0.80-1.14 | nodes `Mattress`, `Duvet`, `HeadStar`...; recolour slots `Blanket`, `Sheet`, `Pillow`, `StarYellow`, `BedWood` |
| `door` | 1.51 x 2.80 x 0.26 slab (+ knobs 0.52); **origin at the slab centre** (y -1.4..1.4) | no frame / casing: the set builds the frame; hinge pins at -x |
| `nightstand` | 1.2 x 1.0 x 0.88 | top at 1.0: a good height for the nightlight and the clock |
| `in_window_frame` | 3.04 x 2.70 x 0.6 | sash window, white paint |
| `shoe` | 0.27 x 0.25 x 0.51 (pink kid's sneaker) | **too small for Daniel to stand on** (R6 foot 0.38 wide): scale 1.5 -> 0.4 x 0.38 x 0.77 |
| `cw_kitchen_room` | 21.8 x 5.9 x 15.5: kitchen x -8.3..8.3, z -6.8..6.8, ceiling 5.5, + a short hall x -13.3..-8.3 | nodes `WallFront` (hide), `WallBack/Left/Right`, `Ceiling`, `Floor`, `HallDoor`, `WindowCentre`, `FrontDoorSpot`, `BackDoorSpot`; window card `LitOutside` is a **morning** street |
| `cw_fridge` | 1.4 x 3.0 x 1.33 | the neighbour sleeps on its 1.4 x 1.33 top (he overhangs: good gag); s7 notes `Note_claw`, `Note_list` ("CLAW DAY!") must be swapped |
| `bt2_kitchen_table` / `bt2_kitchen_counter` | 2.42 x 1.53 x 1.4 / 5.04 x 2.77 x 0.87 | |
| `in_toy_box` | 1.44 x 1.21 x 1.03 ("TOYS", a teddy inside) | Mia's room |
| `ho_slippers` | 0.87 x 0.41 x 0.58 (pair, bunny slippers) | Mia's floor: they bob at night |

### 1b. Frame size at the subject (vertical 9:16, fov is vertical)
At fov 40: frame height = 0.728 x distance, width = 0.41 x distance (s7 ASSETS 1b).

| shot | distance (fov 40) | Daniel head | frame at the subject (h x w) |
|---|---|---|---|
| medium (default) | 4.6 | ~14 % | 3.35 x 1.9 |
| two-shot | 5.5-6.5 | 10-12 % | 4.4 x 2.5 |
| full figure | 8-9 | ~7 % | 6.2 x 3.5 |
| **hall wide, door to door** | 16-18 | ~3-4 % | 12-13 x 6.6-7.4 |

What this means for s8:
* **The hall wide (lines 12, 21, 25, 39) sees 12 u of height x 7 u of width at Mia's door**: the whole far end wall, her
  doorway, her bed foot and the ceiling line, and, nearer the lens, mostly **floor**. So the floor is the picture: planks +
  runner by day, the black water at night; the guards must be big enough to read at 10-16 u (0.5-1.2 u tall = 5-12 % of the
  frame height at 12 u) and evenly spaced. The hall's side walls fill the frame edges from 4 u on: wallpaper + wainscot +
  photos + doors + sconces, no flat colour.
* **Medium shots inside the hall need 4.6-6.5 u from the subject along the long axis** (the hall is narrow): cameras sit in
  the hall's long axis, or a side wall is hidden (nodes `HallWallL_*` / `HallWallR_*`, split into 3 segments each so only the
  one behind the lens is hidden). Never put a lens behind a visible wall.
* **Bedrooms:** an actor on the bed 3 u from the back wall and the lens 4.6-6.5 u in front plus 0.5 margin: rooms at least
  **12 x 11 x 5.5 u** with a removable `WallFront` (and removable side walls). The lake `room()` (12 x 10, flat colours) is
  too small and too bare (as s7 found).
* **Low angles see the ceiling:** at 4.6 u and e -6 the top of frame at the far wall is ~4.5-5 u up: crown moulding, the
  pendant lamp, the top of the hall window and the door casings must be dressed.
* **Top-down (line 39, the twist):** from ~14 u up the frame covers ~10 x 5.7 u: half the hall at a time (pan it), or ~24 u up
  for the whole 16 u run in one frame (then the guards are ~2 % each: use the glowing spot outlines, 6).

---------------------------------------------------------------------------------------------------------------------

## 2. Cast (avatars and costume changes)

| who | avatar | looked at | costume / props | notes |
|---|---|---|---|---|
| **Daniel** (12, narrator) | `av2_daniel`, `glasses: true` (`faces/dg_*`) | lake `cast_lineup.png`, my line-ups | blue hoodie always; **pajama bottoms at night** (17-42: `av8_daniel_pj`, 5.9); pillow, backpack, two sneakers (26-30) | readable in every shot he is in: head >= 8 % when his face matters, glasses on every face (also 8, 36, 40: see issues on "glasses flying / lifting / wiping") |
| **Mia** (8) | `av2_sophie` (+ boat2's hair face-window fix, in `sets.js` `cast()`) | `cast_lineup.png` | own yellow striped tee + denim shorts by day (10-16, 41-42); **pajamas at night** (9, 17-38: `av8_mia_pj`, 5.9); the guards; pinky promise | her tee is yellow and so is the duck: in 32 keep the duck against her pajamas (pink), not against the yellow tee |
| **Mom** | `av2_mom` (lilac hoodie, glasses) | `cast_lineup.png`, `lu_nbr.jpg` | none | one shot (24) on the couch, feet up |
| **Dad** | `av2_dad` | `cast_lineup.png`, `lu_nbr2.jpg` | **hide** his yellow sou'wester and the fishing satchel (boat2 accessories) in `cast()` so he reads as a dad at home in a yellow shirt | one shot (24); fallback `av_dad` (yellow shirt, orange hair) |
| **Neighbour** (6-7) | **proposal: `av_crowd_10`** (pizza_guy body, beard, bushy dark hair, meta height 1.18) -> derived `rbx8/av8_neighbor.glb` with a **bathrobe** (5.8) | `lu_nbr2.jpg` | bathrobe, pizza boxes, pickle jar, a pizza slice (`cw_pizza_slice`), blanket on the fridge | the placeholder's `av_crowd_09` is a young person with teal pigtails and a mustard sweater: it does not read as "a grown man in a bathrobe". Other bearded adults: `av_crowd_45` (white shirt + tie), `av_crowd_25` (long beard, plaid) |
| a kid on a kitchen chair (3, one beat) | a kid-height crowd body, e.g. `av_crowd_31` (0.9) or `av_crowd_17` (0.92) | lake `crowd_lineup.png` | none | not Mia, not in blue |
| ghost Daniel (39) | a clone of `dan`, additive cool-white, 35 % opacity (code) | | | |

Faces (`faces/`, 256 x 256; `python3 src/faces_glasses.py` makes the `dg_*`): what exists covers most lines (neutral, talk,
happy, grin, sad, cry, worried, shock, terror, scream, sleep, the `c_*` set incl. `c_brave`, `c_cry_smile`, `c_gasp`,
`c_wail`, `c_tears`, `watch`, `puff`, `soaked`). Missing (5.12): Daniel `dazed` (after the faceplant, 8 / 15), a **crooked
glasses** option in `faces_glasses.py` (lenses tilted ~8 deg, one lower: 8, 15, 36), Mia `salute` (proud, chin up, 13),
Mia `sleepy-scared` peek (9), the neighbour `snore` (mouth open, eyes shut, 7).

---------------------------------------------------------------------------------------------------------------------

## 3. What each line needs (set, light, people, props, effects, surroundings the wider frame shows)

Sets: **TW** town exterior; **NK** neighbour's kitchen (`cw_kitchen_room`); **HA** upstairs hall; **DR** Daniel's room;
**MR** Mia's room (HA / DR / MR are one model, `gd_upstairs`); **LR** living room. Looks: `sunset` (new story look: low
orange sun through the windows, warm), `moonhall` (new story look: night, everything dark except a cool moon shaft from the
hall window and its reflection in the black floor), `dark` (Mia's room after the nightlight dies: only spill from the hall's
moon shaft through her door), `morning` (engine), `evening` (warm orange, before sunset), `dawn` (engine sky).
"BF" = the black floor active in that room (one Reflector at a time).

| # (i) | line (short) | set / look | people | props / effects | surroundings to dress |
|---|---|---|---|---|---|
| 1 (0) | after sunset, every floor turns into black water | TW `sunset` -> LR | none (town tiny) | aerial push-in; lit windows on at sunset; cut (on "floor") to LR through its real front window: the plank floor turns glossy black (BF **spread front**, 6); rule caption card (2D) | 2-3 rings of houses, streets, trees, painted dusk sky; the LR window wall seen from outside (siding, bushes) |
| 2 (1) | touch it, pulls you under, nobody comes back | LR `moonhall`-ish (or HA empty) BF | none | a **ring ripple** spreads and goes still (ring source in the water shader); nothing comes up | an empty corner: baseboard, wall, a dropped sock that drifts (optional) |
| 3 (2) | at sunset you stay there till morning | LR `sunset` + NK `sunset` | Mom, Dad (feet up on the couch); a kid on a kitchen chair | `gd_couch`; floor going black under them (spread front); `cw_kitchen_chair` | LR: couch wall, lamp, window glow; NK: counter, window |
| 4 (3) | furniture safe like islands, small stuff floats | LR `moonhall` BF, high-ish wide | none | couch, `gd_coffee_table`, `in_bookshelf_full` stand dry; **`shoe` (recoloured) and `gd_rubber_duck` bob**; icons FURNITURE = SAFE / SMALL STUFF = FLOATS (2D overlay) | the whole room: the floor is 60 % of the frame |
| 5 (4) | stand on it three seconds, then it sinks | LR BF | none | **`gd_toy_robot`** hops onto the floating sneaker; 1-2-3 (2D); sneaker + robot sink with the **black creep** (6), bubbles | coffee table edge, couch leg in the BG |
| 6 (5) | neighbour hopped to his fridge on pizza boxes | NK `moonhall`-kitchen BF | neighbour (bathrobe) | `gd_pizza_box` x 6 laid across the black floor from `bt2_kitchen_table` to `cw_fridge`; `cw_pizza_slice` in his hand; each box dips under him | the whole kitchen (16 x 13): counter, window (night card), fridge with s8 notes |
| 7 (6) | every box sank; slept on the fridge till morning | NK, then NK `dawn` | neighbour | boxes sink one by one behind him (glug, bubbles); he scrambles up the fridge with **`gd_pickle_jar`**; dawn: asleep on top under **`gd_blanket_drape`**, snoring (snore cue only with him on screen) | fridge to ceiling (5.5): he lies at 3.0-3.6, so the shot sees the upper wall and the ceiling: dressed (crown moulding, top cabinets on the counter) |
| 8 (7) | I'm Daniel, I trip over everything; sink on the first box | HA `morning` (day), then NK insert | Daniel | trips on the flat floor (no flying glasses: crooked-glasses face); name card DANIEL (2D); imagined insert: Daniel on one pizza box wobbling into the black (memory grade) | the hall by day: runner rug, photos, sun shaft |
| 9 (8) | Mia is scared of the dark | MR night (nightlight on) | Mia (pajamas) peeks from her duvet | **`gd_nightlight`** glowing on the nightstand; `bed` (pink) | her room at night: wardrobe, toy box, poster, curtains |
| 10 (9) | she made me promise | HA at Mia's doorway, `evening` | Mia teary holds out her pinky; Daniel crouches | **`gd_hand_pinky`** on both | her doorway casing, her room behind her, the hall |
| 11 (10) | I promised. With my fingers crossed. | HA `evening`, camera behind Daniel | Daniel, Mia | **`gd_hand_crossed`** on Daniel's hand behind his back (must read at a medium, not an ECU insert) | hall walls, her door |
| 12 (11) | Mia lined up stuffed animals down the hall | HA `evening` **wide from Daniel's door** | Mia setting them down | **the guards path (5.3): 9 evenly spaced spots 1.8 u apart** from his door to hers, plush animals on the runner | the whole hall to her open door: the KEY plant shot |
| 13 (12) | "They're guards. For the night." | HA `evening` | Mia (salute), the bunny | **`gd_plush_bunny`** with the paper GUARD badge + paper hat, sat up | the row of guards receding behind her |
| 14 (13) | every morning I tripped over a guard every two steps | HA `morning` | Daniel half asleep | duck, frog, bunny, bear in his path (spots 1-4); each trip a stumble | hall by day |
| 15 (14) | her duck sent me flat; I threw every guard on her bed | HA -> MR `evening` | Daniel | **duck squeak** (duck on screen), faceplant (bodyfall); armfuls flung through her door onto her bed (thrown arcs, code) | her doorway, her bed right inside |
| 16 (15) | "No! They have to stay in the hall!" | HA `evening` | Mia in her doorway, fists, pointing | the empty runner | hall behind / in front |
| 17 (16) | sun went down; on my bed; she on hers | HA `sunset` -> `moonhall` | Daniel on his bed, Mia on hers (the pile beside her) | orange light drains from the hall window; **the hall floor turns black end to end** (spread front along the hall); split screen (6) | both doorways + beds in one wide, or a split |
| 18 (17) | at eleven, her nightlight died | MR night | Mia | **`gd_alarm_clock`** at 11:00 (hand nodes); the nightlight **flickers and dies** (click cue with it on screen) | room goes pitch dark: only the hall's moon spill through her door |
| 19 (18) | "DANNY! too dark! I'm coming to you!" | MR `dark` | Mia sitting up, screaming toward the door | | her doorway bright-ish (moon spill) behind the lens or in frame |
| 20 (19) | my bed is right by my door; leaned over, opened it | DR `moonhall` BF | Daniel, feet tucked | **bed foot end at the doorway**; door knob turn, door swings **out** into the hall (hinge pivot), creak | his room: desk, shelf, poster, window; black water around the bed legs |
| 21 (20) | moonlight lit the black hall; Mia crawling to the edge | HA `moonhall` BF, POV from his door | Mia far end | the moon shaft across the water, its glint; through her open door, her bed foot and Mia on all fours | the whole hall: the most important night wide |
| 22 (21) | she couldn't see where her bed ended | MR `dark` **(ECU insert 1 of 3)** | Mia's hand | hand patting the duvet; the bed edge 0.1 u away; black water right below (one faint glint) | duvet folds, the bed rail |
| 23 (22) | "MIA, STOP!" too loud to hear | DR doorway / MR | Daniel yelling, Mia eyes shut, one hand past the edge | | both doorways |
| 24 (23) | Mom and Dad stuck downstairs | LR `moonhall` BF | Mom, Dad on the couch, feet up | the **stairs** with black treads (5.7); then back to Daniel | living room: couch, lamp off, window moonlight |
| 25 (24) | every guard was on her bed | HA wide BF | none | empty black water door to door; the **pile** of 12 plushies on Mia's bed far end | as 21 |
| 26 (25) | threw my own stuff out the door | DR -> HA | Daniel on his bed | **`gd_pillow`, `gd_backpack_float`, two sneakers** (5.4) land in a line (plop), float and bob | his doorway, the hall beyond |
| 27 (26) | I jumped. Pillow. Backpack. Shoe. Shoe. | HA BF | Daniel hopping | each item dips under him (sink 0.06-0.12 u), bubbles under the foot only, ring ripples | hall walls slide past, window ahead |
| 28 (27) | Mia saw me coming; stopped screaming, froze | MR / HA | Mia at the very edge, hand pulled back | | her bed, the pile |
| 29 (28) | behind me everything sank; halfway, ran out | HA BF, look back then forward | Daniel on one foot on the last sneaker **under the window** | shoe, backpack, pillow sink one by one (black creep, glug) | moon window right above him: the hero frame of the night |
| 30 (29) | my last shoe started sinking. One second. Two. | HA **(ECU insert 2 of 3)** | Daniel's foot | the sneaker going down, black over the laces; 1... 2... (2D) | water surface, ring ripples |
| 31 (30) | "MIA! THE GUARDS! THROW THEM!" | HA BF | Daniel yelling, windmilling | | the far door with Mia small behind him (OTS) |
| 32 (31) | she threw the duck; landed in front of me; jump | MR -> HA | Mia kneeling in the pile hurls the duck; Daniel hops | **`gd_plush_duck`** arc + plop, one jump ahead; shoe goes under | the pile, her doorway |
| 33 (32) | Bunny. Jump. Frog. Jump. one jump ahead | HA | Daniel | bunny, frog land; each dips behind him; a faint dotted arc per jump, all the same size (code) | hall |
| 34 (33) | the big bear, too heavy, landed short | MR -> HA | Mia heaves the bear with both arms; gasps | **`gd_plush_bear`** (big) flops down only ~1 u ahead | |
| 35 (34) | her bed two jumps away; bear sinking | HA BF | Daniel on the bear | black creeping up the bear's sides; a long empty gap of black to her bed | her doorway + bed in frame: the gap must read |
| 36 (35) | biggest jump of my life | HA slow-mo | Daniel airborne, arms windmilling | glasses "lift" = a face variant, not a flying prop; slow-mo | the gap and the door |
| 37 (36) | I crashed onto her bed | MR | Daniel slams on the bed, animals bounce (bodyfall) | the bear goes under behind him (last bubbles) | her room |
| 38 (37) | "They're not guards, Danny. They're a path." | MR `dark` + moon spill | Mia hugging him (teary) | the plushies around them | her room |
| 39 (38) | a guard every two steps. Exactly one jump apart. | HA top-down `moonhall` | ghost Daniel | **glowing spot outlines** light up one by one door to door; the ghost hops them | the hall from above (ceiling hidden), both rooms' door ends |
| 40 (39) | every morning I'd been tripping over a path | HA `morning` | Daniel (wipes his glasses: keep them on, see issues) | outlines over the spots, guards back on them | hall by day |
| 41 (40) | now we line up the guards together; promised again | HA `evening` | Daniel and Mia setting guards down, pinky | the guards path, `gd_hand_pinky` | hall wide |
| 42 (41) | No crossed fingers. | HA `sunset` -> night | Daniel, Mia | **`gd_hand_open`** **(ECU insert 3 of 3)**; the sun sets and the hall turns black around the finished line of guards (spread front) | the whole line of guards to her door |

**Extreme close-up inserts (max 3):** 22 (Mia's hand at the bed edge), 30 (the last sneaker sinking), 42 (the open hand).
Line 11's crossed fingers must read in a **medium from behind** (the hand overlay is sized for that, 5.6).

**Sound-on-screen rule:** duck squeak (14, the duck in frame), plop / bob (any toy landing, the toy in frame), glug + bubble
fizz (a sinking object in frame), nightlight click-out (18, the nightlight in frame), clock tick (only with the clock in
frame), door creak (20), thuds (pillow / backpack landing, 26), bodyfall (15, 37), the neighbour's snore (7, him in frame),
Mia's screams (19, 23: Mia in frame or cut to her on the scream). Ambience: `amb` `room_night` + a slow water lap only while
the black floor is in frame.

---------------------------------------------------------------------------------------------------------------------

## 4. Inventory of what exists, with a verdict for the zoomed-out frame

I rendered the candidates in a scratch line-up (s7's tool pointed at s8: three.js, ACES, one warm key + hemi, Daniel beside
each for scale): `/tmp/claude-0/s/949951425115/scratchpad/s8/lu/lu_bed.jpg`, `lu_kit.jpg`, `lu_props.jpg`, `lu_nbr.jpg`,
`lu_nbr2.jpg` (sizes, triangles and material names printed from the GLBs), measured per-material extents with
`/tmp/claude-0/s/949951425115/scratchpad/s8/lu/meas.py` (bpy), and looked at `../s7/out/sheet_1.jpg`, `sheet_3.jpg`,
`../lake/build/cast_lineup.png`, `../lake/build/crowd_lineup.png`.

### 4.1 Bedroom / hall / living pieces (lake-era interior kit: textured, bevelled, the liked style)
| asset | size (u), tris | use in s8 | verdict |
|---|---|---|---|
| `bed` | 2.57 x 2.33 x 3.99, 35k; mattress top 0.85 | **both beds**: Daniel's (`Blanket` navy/green plaid recolour, star off), Mia's (`Blanket` pink, `Sheet` white, `StarYellow` kept). The 4.0 length points down the hall axis, foot end at the doorway | **KEEP** (hero furniture; 35k tris, two copies fine) |
| `nightstand` | 1.2 x 1.0 x 0.88 | Mia's (nightlight + clock on it), Daniel's (`in_lamp_table`) | KEEP |
| `in_wardrobe` | 1.76 x 2.6 x 0.81 | one per bedroom (recolour `WardrobeWood` white-pink for Mia) | KEEP |
| `in_toy_box` | 1.44 x 1.21 x 1.03 | Mia's room | KEEP |
| `in_bookshelf_full` | 1.48 x 2.2 x 0.5 | Daniel's room and the living room (an "island" in line 4) | KEEP |
| `in_poster` (SPACE) | 1.0 x 1.36 | Daniel's wall as is; Mia's with a new `PosterArt` canvas (rainbow / unicorn) | KEEP |
| `in_rug` | 3.23 x 2.0 | bedrooms and LR by day (under the water at night: it disappears, that is fine) | KEEP |
| `in_window_frame` | 3.04 x 2.7 x 0.6 | the bedroom windows, the LR front windows (seen from inside) | KEEP (the hall window is built into `gd_upstairs`, bigger) |
| `curtain` | 1.39 x 2.6, 37k | pairs at each window (recolour `Curtain`: navy for Daniel, pink for Mia, sage in LR); 37k each, keep to ~6 copies | KEEP |
| `door` | 1.51 x 2.8, origin at centre | every door slab (Daniel's, Mia's, bathroom, parents', front door); hinge pivot is added by the set (`userData.hinge` like `gate()`) | KEEP |
| `frame` | 2.21 x 1.61 | family photos in the hall (new `Photo` canvas: the family at the lake, Mia + Daniel) | KEEP |
| `in_lamp_table`, `in_lamp_floor`, `in_ceiling_lamp` | | bedside / LR / hall pendant (`LAMP_FX` entries exist) | KEEP |
| `in_plant_pot`, `in_coat_rack`, `in_shoe_rack` | | LR by the front door (shoe rack: NOT in the hall) | KEEP |
| `ho_slippers` | 0.87 x 0.41 x 0.58 | Mia's bunny slippers by her bed: at night they bob (a soft cute cue for "small stuff floats") | KEEP |
| `shoe` | 0.27 x 0.25 x 0.51 | Daniel's two sneakers (26-30) and the line-4 sneaker: scale 1.5, recolour `ShoeUpper` red `#c8332e`, `ShoeAccent` white (not blue: blue is Daniel). Fine at mediums; for the ECU insert 30 its 10k-tri laces hold up (seen in `lu_props.jpg`) | KEEP + recolour (or `gd_sneaker` if it still reads girly: 5.4) |
| `in_corkboard` | | its art is a detective board (MISSING posters): wrong; only with a new `BoardItems` canvas | optional |
| `desk` | 3.6 x 1.71 x 1.65 | an executive desk with a banker's lamp: too adult for a 12-year-old | no (5.11) |
| `lamp` (street post), `clipboard`, `cl_pie`, `ho_party` | | no story use | not needed |

### 4.2 s7 / boat2 kitchen (the neighbour's kitchen, lines 3, 6-8)
| asset | verdict |
|---|---|
| `cw_kitchen_room` (21.8 x 5.9 x 15.5, `WallFront` removable, wallpaper + wainscot + backsplash, window over the sink, back door, a short hall with a front door) | **KEEP** for NK. On screen in s7 (sheet_1 lines 5, 7, 8, 15) it reads warm and detailed. At night swap `LitOutside` (morning street) for a night card in code (`canvasTex` or the lake's `outsideBackdrop`), and recolour `Wallpaper` a little (it is the neighbour's, not s7's family kitchen) |
| `cw_fridge` (1.4 x 3.0 x 1.33) | KEEP, but swap `Note_claw` (a claw drawing) and `Note_list` (".. CLAW DAY! quarters") in code with s8 canvases (a pizza menu magnet, "SNACKS" list). Do not re-export it (symlink) |
| `cw_kitchen_chair` (seat 0.75) | KEEP (line 3's kid; NK dressing) |
| `bt2_kitchen_counter`, `bt2_kitchen_table` | KEEP (the neighbour starts on the table: the first island) |
| `cw_pizza_slice` (0.32) | KEEP: the "snack" in his hand (6) |
| `cw_butter_tub`, `cw_spatula`, `cw_raincoat_*`, `cw_hotdogs`, `cw_stool`, `cw_claw_machine`, arcade, cloud, claw, cow, fountain | s7 story props: not used |

### 4.3 Town (line 1 aerial at sunset)
`house_a..d` (12.1-12.6 x 8.6-9.7 x 9.4, shingle roofs with chimneys, `Window` glow material; two storeys: upper windows
read), `nt_oak`, `nt_oak2`, `nt_birch`, `nt_pine_tall`, `nt_bush_*`, `st_lamp_classic`, `st_picket_fence`, `st_hedge`,
`st_postbox`. s7's line-50 aerial (`../s7/out/sheet_3.jpg`, cell 50) is exactly the needed town at this camera distance:
port its ring code (`../s7/web/story/sets.js` ~lines 175-260, the `HM` list and recolours) **without** the claw props,
"CLAW DAY" banners, Pizza Pete's, the fountain and the cloud. `cw_clock_tower` and `cw_school` are neutral landmarks and may
stay on the skyline. `ho_shop` with a new `ShopSign` (a pizza place, the neighbour's boxes) is optional.

### 4.4 Not usable
* `bt_*`, `kv3_*`, `gt_*`: kit_v3 toy models / same toolchain (forbidden by the task / disliked by the user).
* `assets/rbx/m_*`: raw Roblox catalogue meshes (wrong scale, flat `rbx_solid` colour).
* `avatar`, `avatar_kid`: plain old R6 dummies (flat colours, no face plan).

### 4.5 Avatars (`assets/rbx` = symlink to the lake's gitignored folder; never write into it)
* `av2_*` with face plans (`meta_cast_v2.json`): daniel (body `jax`, height 0.94), dad (body `dad_rain`: yellow raincoat,
  sou'wester hat and a fishing satchel from boat2), mayor, sophie, mom, friend.
* `av_*` (`meta.json`) and `av_crowd_00..45` (`meta_crowd.json`: body + hair + height mixes). Bearded adults:
  `crowd_10` (pizza_guy body, `doc_hair` + `beard`, 1.18), `crowd_45` (teacher body, beard, 1.14), `crowd_25` (dex body,
  long beard, 1.15), `crowd_15` (white beard, 1.17), `crowd_19` (dad body, red cap, moustache, 1.2).
* `assets/rbx7/av7_daniel_tee.glb` (s7's T-shirt Daniel): not needed.
* Raw avatar GLBs have no face (the engine puts the face on at runtime), so line-ups show black heads; judge bodies only.
* **Engine note (as s7):** `scene.js` boot only fills `AVMETA` from `meta_crowd.json` and `meta_cast_v2.json`. Derived
  `av8_*` avatars need a small meta loader (`assets/rbx8/meta_s8.json` -> `AVMETA['av8_' + k]`), the way s7 loaded `rbx7`.
  The Town Story Engine avatar library is not on this machine (s7 ASSETS 4.3), so new looks are **repainted atlases** of
  the GLBs that are here (all bodies share the 2048 x 1024 atlas layout) plus 3D overlays. No Roblox credentials.

### 4.6 What `web/scene.js` builds in code (use, do not model)
* `makeWater()` Reflector water (round or rectangle; `WATER_LOOKS` palettes; `waterLook()` takes a look's `waterLook`
  palette), ripples are a fixed sum of travelling sines with fixed amplitudes and speeds, a shore foam band (`foam: 0` turns
  it off). **Each water body is one extra scene render per frame**: make one per room and show only the active one.
* `LOOKS`, `GRADE`, `BLOOM`, `paintSky()` (`night`, `dusk`, `dawn`...), `sun` / `hemi` / `warm` / `prac` / `red` lights,
  `moon` (night glints use `moon.position`), window glow (`Window` material), `LAMP_FX` halos, `GLOWS` (names `Window`,
  `LampGlass`, `Glow`, or /glass|neon/i are glowing).
* `canvasTex()`, `poster()`, `decal()`, `chalk()`: badges, the clock face, photos, the fridge notes, floor outlines.
* `room()`, `windowIn()`, `outsideBackdrop()` (too small for the hero sets; `outsideBackdrop()` is still the night garden
  behind a ground-floor window), `CUR.overlay` (2D cards, the 1-2-3, icons), `FLASHES`, `CUR.memory` (the imagined insert, 8).
* boat2 / s7 story code to port: sprite `splash()` (`../s7/web/story/act2.js` ~252, `../boat2/web/story/act2.js` ~158; scale it
  down to a "plop"), drips, s7's `cues.js` on-screen gate (`SRC`, `srcSeen()`, `ptsSeen()`, `occluded()`), s7's `hideNow`
  for hiding walls per shot.

---------------------------------------------------------------------------------------------------------------------

## 5. Gaps to build, most important first

**Style rules for all of them** (as s7 ASSETS section 5): Blender 5 bpy, `from cwkit import *`; Blender Z up, front faces -Y
(three +Z), origin on the floor unless stated, 1 unit = 1 scene unit; numpy textures packed into the GLB (`wood_arr`,
`fabric_arr`, `paint_arr`, `text_arr`, `fbm`, weathering); bevels on every hard edge (0.02-0.06); readable material names
(recolour slots, `Window`, `LampGlass`, `Glow*`); roughness 0.7-0.9 on wood and fabric, 0.3-0.4 on paint, 0.15-0.25 on
glossy plastic. **No flat untextured colour on anything that fills more than 5 % of a frame.** Tri budgets: props 2-8k,
hero props 10-30k, rooms up to 40k. Check each one the lake way: `node src/preview.js assets/<n>.glb out.png` plus one
in-engine still at 540 x 960 in its look with Daniel at 4.6 u (fov 40) and one at 8-9 u; the hall also at 16-18 u.

### 5.1 `gd_upstairs.glb`: the hall + Daniel's room + Mia's room, one model (KEY SET; lines 8, 10-21, 23, 25-42)
**Why one model:** lines 21, 25 and 35 look from Daniel's doorway down the black hall through Mia's open door onto her bed;
19-20 and 37 cut between the rooms. One coordinate frame makes every through-door view true. Place it at `FRAMES.UP`
(e.g. 300, 0, 0); the hall runs along local **+X**.

**Layout (local coords, floor y 0, ceiling y 5.5):**
* **Hall:** inner x **0 .. 16** (Daniel's door threshold at x 0, Mia's at x 16), z **-2.2 .. +2.2** (4.4 wide: wider than a
  real hall so mediums fit; reads as a generous upstairs landing-hall). Ceiling 5.5.
* **Daniel's room:** x **-11 .. 0**, z **-6 .. 6** (11 x 12). His doorway in the wall x = 0, centred z 0, opening
  **1.8 w x 3.0 h**. **His bed** (`bed`, placed by sets.js) foot end at x -0.3, long axis along X (head against x -4.3),
  centred z 0: bed, doorway and hall in one straight line ("my bed is right by my door", 20). His door is hinged at z +0.9 on
  the **hall side** and swings **out** into the hall to rest flat against the hall wall z +2.2 (it must not hit the bed).
* **Mia's room:** x **16 .. 27**, z -6 .. 6 (11 x 12), doorway in the wall x = 16, 1.8 x 3.0. **Her bed** foot end at
  x 16.3, head against x 20.3 ("right inside the open door, facing down the hall"). Her door swings out and stays folded
  flat against the hall's end wall (open all night).
* **Hall window:** in the side wall z = -2.2, **centre x 7.2**, opening **2.6 w x 2.9 h**, sill at 1.4: a big white sash
  window with a deep sill, curtains tied back. Daniel's last shoe (x ~6.6-7) is right under it (29). Outside (fixed card +
  real geometry 8-30 u out): a night sky with the moon (or the engine sky), the rooftops and chimneys of two neighbour houses
  at upper-storey height, a tree top; by day the same in sun.
* **Path spots (constants exported in the GLB as empties so sets.js reads them):** `Spot_1..9` at x = **1.0 + 1.8 k**
  (k = 0..8 -> 1.0 .. 15.4), z 0: the guards' evening spots, exactly one jump (1.8 u = "two steps") apart.
  Daniel's throw spots `Throw_Pillow` x 1.2, `Throw_Pack` 3.0, `Throw_Shoe1` 4.8, `Throw_Shoe2` 6.6;
  the toss spots `Land_Duck` 8.4, `Land_Bunny` 10.2, `Land_Frog` 12.0, `Land_Bear` 13.0 (short: 1.0 u, not 1.8);
  `MiaBedEdge` x 16.3 (3.3 u from the bear = "two jumps"). Story check: 4 own items then 3 guards = 7 jumps of ~9.5 from bed
  to bed: "halfway there, I ran out of stuff" at x 6.6 of 16.6, under the window.
* **Doors on the hall's side walls (closed, decoration only):** bathroom (z +2.2, x 3.4), parents' room (z +2.2, x 11.8),
  a linen cupboard (z -2.2, x 13.4). Casings, knobs. (`door` slabs placed by sets.js into `DoorFrame_*` empties.)
* **Nothing on the hall floor** (story rule): no console, chest, radiator, plant, banister or stairs. Wall dressing only:
  2-3 `frame` family photos (z -2.2 at x 2.5, 11; z +2.2 at x 7), two wall sconces (`HallSconceA/B`, `Glow` off at night),
  a pendant (`in_ceiling_lamp`) at x 8, a light switch, a kids' height chart on the doorframe of Mia's room (canvas), a
  smoke detector on the ceiling.
* **Surfaces:** walls: a soft blue-grey patterned wallpaper (`HallPaper`, not flat) over a white painted wainscot to 1.2 with
  a chair rail; a tall white **baseboard 0.25** (the black water's waterline shows on it); crown moulding; door casings
  0.12 wide; ceiling white plaster with a faint texture. Floor: **warm oak planks** (`HallFloor`, `wood_arr`, 0.35 u boards
  along X so they run toward the lens in the wides) with a red-and-cream **runner rug** `HallRunner` x 0.5 .. 15.5,
  1.6 wide (by day; hidden at night under the water, or keep: the water is opaque). Bedrooms: Daniel's walls navy-and-white
  stripe paper, Mia's pink with small stars; planks in both.
* **Nodes for the camera (hide per shot):** `HallCeiling` (line 39 top-down), `HallWallL_0/1/2` and `HallWallR_0/1/2` (each
  side wall in three segments x 0-5.3, 5.3-10.7, 10.7-16), `DanWallFront` (z +6), `DanWallSide` (x -11), `MiaWallFront`,
  `MiaWallSide`, `DanCeiling`, `MiaCeiling`. Every hideable wall is a separate mesh with both faces textured (no black
  backfaces when a camera stands just outside).
* **Water anchors:** `FloorWater_Hall` (rectangle x 0..16, z -2.2..2.2), `FloorWater_Dan`, `FloorWater_Mia`: empties with
  size in `extras` so sets.js lays one `makeWater` per room at y 0.05 (doorway gaps covered by the hall body extending
  0.3 into each threshold).
* **Bedroom windows:** one `in_window_frame`-style window per bedroom (opening 2.4 x 2.2) in the back walls
  (Daniel x -11; Mia x 27), night garden / roofs outside.
* Budget ~25-35k tris without the furniture. Light: the moon shaft is code (6).

### 5.2 The black night floor (code, `web/story/sets.js` + a small additive change in `web/scene.js`; lines 1-7, 17-42)
* **Palette:** a story `waterLook` `blackfloor`: `deep 0x010204`, `shallow 0x070a10`, `foam 0x2a3040` with `foam: 0` (no shore
  band against walls), `glint 2.5` (the moon), `fmin 0.55`, `fmax 1.0`. The Reflector must mirror the moon window, the door
  casings and the guards: that gloss is the "reads instantly" part. Grade: keep the black truly black (no lifted blacks in
  `moonhall`'s grade).
* **Slow ripples:** add uniforms `uAmp` (default 1) and `uSpeed` (default 1) to `WATER_FS` (multiply the `wv()` amplitudes and
  `uTime`): the floor uses `uAmp 0.35`, `uSpeed 0.35` (oily, slow). Additive change: every other water keeps 1, 1.
* **Ring ripples:** `uRings[8]` (vec4: x, z, t0, strength) in the shader: concentric rings expanding at 0.6 u/s, fading over
  2.5 s, added to the normal. Fired by the story (a toy lands, a foot lands, line 2's single ring) as a pure function of
  `curT` (deterministic).
* **Bubbles only under a foot / a sinking object:** a small sprite pool (white-blue specks, additive, 0.03-0.06 u) that rise
  0.1 u and pop at the surface, emitted only from the contact patch of whatever is being stood on or is sinking.
* **Floating and sinking objects:** `float(o, t)`: bob (y +-0.02, 0.6 Hz) and tip (x / z rotation +-6 deg, own phase), like
  pool toys; `sink(o, t0, dur)`: under load, y drops 0.06-0.12 u at once, then over `dur` (3 s for "three seconds") sinks
  below the surface with a slight tilt. **Black creep:** each floating material gets an `onBeforeCompile` patch that darkens
  to `#020306` below `waterY + creep` (creep rises 0-0.3 u over the sink), so "black creeping up its sides" reads (5, 7, 30,
  35). Objects below the surface are clipped (clipping plane at the water y) so nothing shows through from beneath.
* **The floor turns black (spread front):** uniform `uFront` + `uFrontDir` / origin: the water mesh `discard`s beyond the front
  and draws a soft glossy lip at it; the plank floor shows ahead of it. Hall (17, 42): the front runs along X from the window
  outward both ways in ~1.2 s; LR (1, 3): radial from the window. Line-relative timing only.
* **One water body per room**, only the active room's visible (each is an extra render).

### 5.3 The guards: 12 plush animals (lines 12-16, 25, 32-37, 39-42)
One script `gd_plush.py`, one GLB per animal so each loads alone and is instanced: `gd_plush_<name>.glb`. Common spec:
fuzzy fabric (`fabric_arr` with a short-pile fur noise, slightly lighter on the tips), visible **seams and stitching**
(normal-map lines), button or embroidered eyes, soft rounded forms (subdivided, no hard edges), a small sewn tag on the
side. Origin at the bottom centre, front -Y. Each has empties `Grip` (where a hand holds it), `Top` (where Daniel's foot
lands), `ThrowAxis`, and a recolour slot `Fur` (+ `FurLight`). Size is **relative to Mia (1.90) and to the R6 foot
(0.38 x 0.38)**: every one must take a foot on its top. 3-8k tris each (the four heroes up to 10k: they are seen at
mediums and in the pile at 4-6 u).
| # | GLB | size (h x w) | colours / details | lines |
|---|---|---|---|---|
| 1 | **`gd_plush_bunny.glb`** (captain) | 0.80 tall with ears up (body 0.55), 0.45 wide | bubblegum pink `#f2a3c0`, cream belly and inner ears, one ear floppy (`EarL` pivot), pink nose, buck-tooth felt; **a paper GUARD badge** pinned on its chest (white paper star or shield 0.22 u, red marker letters "GUARD", a gold-crayon border, a safety pin: `Badge` node, canvas texture, slightly curled) and a **folded newspaper soldier hat** (`PaperHat`, white with crayon); sits up (13): `SitUp` pose = separate `Body` / `Head` pivots | 13, 14, 33 |
| 2 | **`gd_plush_duck.glb`** | 0.55 tall, 0.5 long | sunshine yellow `#f6cf3a` (warmer than Mia's tee), orange felt bill and feet, a blue ribbon bow at the neck (small: blue is Daniel's, keep it navy-small) or a red bow, a **squeaker** node `Squeak` (the squeak cue is placed at its world position) | 14, 15, 32 |
| 3 | **`gd_plush_frog.glb`** | 0.45 tall, 0.55 wide (flat, squat: a good stepping top) | grass green `#58b04a`, pale yellow belly, big round eye bumps with white felt and black buttons, a wide stitched smile, pink cheek circles | 14, 33 |
| 4 | **`gd_plush_bear.glb`** (big) | **1.15 tall** sitting (about 60 % of Mia), 0.85 wide | warm brown `#8a5a34`, tan muzzle and paw pads, a red tartan neck bow, worn patch on one ear (well loved), heavy: Mia heaves it with both arms (`GripL`, `GripR`) | 14, 34-37 |
| 5 | `gd_plush_elephant.glb` | 0.6 | soft grey-lilac, pink inner ears, trunk up | path, pile |
| 6 | `gd_plush_penguin.glb` | 0.55 | black and white, orange feet, a knitted red scarf | path, pile |
| 7 | `gd_plush_lion.glb` | 0.6 | golden with a shaggy orange yarn mane | path, pile |
| 8 | `gd_plush_unicorn.glb` | 0.65 (with horn) | white, pastel rainbow yarn mane, gold horn | path, pile |
| 9 | `gd_plush_puppy.glb` | 0.55 | cream with a brown eye patch, long ears | path, pile |
| 10 | `gd_plush_cat.glb` | 0.5 | grey tabby stripes, pink nose | pile |
| 11 | `gd_plush_turtle.glb` | 0.35 tall, 0.6 long | green shell with felt hexagons, yellow-green body | pile |
| 12 | `gd_plush_owl.glb` | 0.5 | brown and orange, huge felt eyes | pile |

**Path order (fixed in every path shot: 12, 14, 39-42), Spot_1 (Daniel's door) .. Spot_9 (Mia's door):** 1 duck, 2 frog,
3 bunny, 4 bear, 5 elephant, 6 penguin, 7 lion, 8 unicorn, 9 puppy (line 14's "duck, frog, bunny, bear" are the first four).
Cat, turtle and owl stay in Mia's room (her bed, the toy box) so her bed pile in 25 holds all 12. Optional: a small paper
badge on every guard (`Badge` node, off by default) if the plant needs "guards" to read more.

### 5.4 Daniel's throw kit (lines 26-30)
* **`gd_pillow.glb`**: a loose bed pillow **1.2 x 0.75 x 0.25** with a navy-and-white striped case (Daniel's bed linen),
  rounded corners, crease folds; floats flat; `Top` empty. Shape key `Squash` (when he lands on it).
* **`gd_backpack_float.glb`**: a school backpack lying on its back **0.7 x 0.9 x 0.35**, **orange-red and charcoal** canvas
  (not blue), zips, a front pocket, a keychain (a small rubber dinosaur), shoulder straps lying flat on top, a top grab loop;
  `Top` empty; floats slightly tilted. (Not `cw_backpack`: its straps stand out in R6-shoulder shape.)
* **Sneakers:** `shoe` x 2 scaled 1.5 (0.77 long), recoloured red/white (4.1). If the pink kid's-shoe shape reads wrong at
  line 30's ECU, build **`gd_sneaker.glb`**: a boy's high-top 0.78 long, red canvas, white toe cap and sole, white laces with
  the lace bow (the black creeps over the laces in 30), a `Top` empty. One GLB, two copies (`L` / `R` by mirror).
* All three take `float()` / `sink()` / black creep (5.2).

### 5.5 Mia's nightlight and the 11:00 clock (lines 9, 18)
* **`gd_nightlight.glb`**: a crescent-moon nightlight 0.35 tall on a small round base (sits on the nightstand top, y 1.0;
  furniture, so it is "safe" and logical), pale yellow frosted plastic `NightGlow` (emissive, matches `GLOWS` by name
  `Glow`), a tiny smiling sleepy face in relief, a cord to the wall. Code: a warm point light (radius ~3 u) driven by it; at
  "died" (18) a 0.4 s flicker then off with the click cue.
* **`gd_alarm_clock.glb`**: a kids' twin-bell alarm clock 0.32 tall, mint green, white face with big numerals and small
  star decals, `HourHand` / `MinuteHand` pivots (set to 11:00), a faint luminous paint on the hands (`GlowHands`, very low:
  it reads in the dark). No bell sound (it does not ring).

### 5.6 R6 hand overlays: `gd_hands.glb` (lines 10, 11, 41, 42)
R6 hands are the ends of arm blocks: crossed fingers and a pinky hook cannot show on them. One GLB with three groups,
each a stylised cartoon hand in Daniel's / Mia's skin tone (recolour slot `Skin`), sized to cap the end of an R6 arm
(0.38 x 0.38 at Daniel's scale; scale by the character), parented to the arm part by sets.js, origin at the wrist:
* `HandCrossed`: index and middle finger crossed, other fingers curled, 0.42 long. Must read at a medium from behind
  (line 11): slightly oversized fingers, a dark contour line in the texture.
* `HandOpen`: open palm, fingers straight and spread a little (42, the ECU insert): palm lines, nails.
* `HandPinky`: fist with the pinky out and hooked (10, 41; Mia's at her scale); `PinkyTip` empty so two pinkies can hook.

### 5.7 `gd_living_room.glb` + furniture (lines 1-5, 24)
* **Shell 16 x 13 x 5.5** (local x -8..8, z -6.5..6.5), `WallFront` (+Z) removable. Warm cream-and-sage striped wallpaper,
  wainscot, crown moulding, oak plank floor. **The front wall has two real windows** (Glass, alpha) and on its **outside
  face the house siding** (white clapboard, shutters, a flower box), so line 1's push-in ends outside a lit window and looks
  in at the floor going black. **Stairs** to the upper floor along the left wall (x -8), 1.6 wide, rising to the back: each
  tread a separate material slot `StairTread` so the story can make them black water too at night (Mom and Dad are "stuck
  downstairs"; the stairs read as part of the black floor). Front door + `in_coat_rack` + `in_shoe_rack` by it.
* **`gd_couch.glb`**: a three-seat sofa **4.6 w x 1.9 h (back) x 1.8 d**, seat top 0.85 (two adults side by side with their
  feet pulled up), mustard-yellow corduroy or teal velvet (`CouchFabric` recolour), three seat cushions with button tufting,
  two throw pillows, a knitted throw over one arm, wooden feet. Empties `SitL`, `SitR`.
* **`gd_coffee_table.glb`** 2.2 x 0.75 x 1.2 (oak, a magazine, a mug) and **`gd_tv_stand.glb`** (a low cabinet 2.6 wide with an
  old-style flat TV, screen `GlowScreen` off).
* Reuse: `in_bookshelf_full`, `in_lamp_floor`, `in_plant_pot`, `curtain`, `frame`, `in_rug`.
* **Floating smalls (line 4-5):** **`gd_rubber_duck.glb`** (a classic glossy bath duck 0.28 u, bright yellow-orange
  plastic, roughness 0.2: clearly a different object from Mia's fuzzy plush duck), **`gd_toy_robot.glb`** (a tin wind-up
  robot 0.45 tall, red and silver, a wind-up key `Key` pivot, legs `LegL` / `LegR` pivots for the hop), a TV remote
  (`gd_remote.glb`, 0.22). The sneaker is `shoe`.

### 5.8 The neighbour's gag (lines 6-8)
* **`rbx8/av8_neighbor.glb`** (derived, gitignored, + meta): `av_crowd_10` (beard, bushy hair) with the torso and arm strips
  of the atlas repainted as a **terry-cloth bathrobe** (sky blue `#7fb2d8` with a white piping and a darker belt tied at the
  waist, shawl collar, a chest pocket with a toothbrush), the legs as striped pajama pants, plus a 3D **robe skirt**
  `gd_robe_skirt.glb` (a short flared shell from the waist to mid-leg, parented to the torso, so it reads as a robe, not a
  shirt). Face plan from crowd_10's; add the `snore` face (5.12).
* **`gd_pizza_box.glb`**: a pizza box **0.85 x 0.09 x 0.85** at his scale (a foot fits on it), corrugated cardboard edges,
  grease spots, a cartoon print "PIZZA" with a chef moustache (invented, no real brand), states `Closed` and `Open` (`Lid`
  pivot; an open one shows two crusts). Six copies laid across the kitchen floor; each sinks (5.2).
* **`gd_pickle_jar.glb`**: a big glass jar 0.4 tall with green pickles in brine and a red lid. Name its glass material
  exactly `JarGlass`: `GLOWS` treats any other name matching `/glass/i` (e.g. `PickleGlass`) as a glowing window.
* **`gd_blanket_drape.glb`**: a crocheted granny-square blanket draped over the fridge top and hanging down one side
  (1.6 x 1.5, cloth-simmed once in Blender and baked), so he sleeps under it at dawn.
* Fridge notes swap (4.2) and a night window card for `cw_kitchen_room`.

### 5.9 Pajamas (lines 9, 17-38)
* **`rbx8/av8_mia_pj.glb`**: `av2_sophie` with the torso / arm / leg strips repainted as **pink pajamas with small white
  stars and moons** (long sleeves, long pants, white cuffs), same hair (with the face-window fix applied in code as today).
  Night shots use it; day shots keep `av2_sophie`.
* **`rbx8/av8_daniel_pj.glb`**: `av2_daniel` with only the **leg strips** repainted as **grey-and-navy plaid flannel pajama
  pants** (the blue hoodie stays: it is his identity), bare-ish feet (socks, grey). `glasses: true` as always.
* Both need `meta_s8.json` entries (height, skin, face plan copied from the source avatar) and the loader (4.5).

### 5.10 Daniel's and Mia's room dressing (built or placed)
* Daniel (DR): `bed` (navy plaid), `nightstand` + `in_lamp_table`, `in_bookshelf_full`, `in_poster` (SPACE), `in_wardrobe`,
  `curtain` x 2 at his window, `in_rug`, a **kid's desk** `gd_kid_desk.glb` (1.9 x 1.5 x 0.9, white with a pegboard, a desk
  lamp, school books, a pencil cup, a globe; low priority: until it exists, leave the desk out rather than use `desk`),
  posters of a game / a rocket.
* Mia (MR): `bed` (pink), `nightstand` + `gd_nightlight` + `gd_alarm_clock`, `in_toy_box`, `in_wardrobe` (white), `in_poster`
  (new art), `curtain` (pink), `in_rug`, `ho_slippers`, a string of paper bunting (`gd_bunting.glb`, optional), the plush pile
  on the bed (12 guards: posed copies).

### 5.11 Town at sunset (line 1)
No new model: port s7's aerial ring of `house_a..d` (recolours), trees and lamps (4.3) to `sets.js`, with every `Window`
glow on (a sunset look with `night: true` for the windows only, or force the window emissive on). Optional
`gd_house_family`: not needed (the LR front wall carries the family's window, 5.7).

### 5.12 Faces (PNG 256 x 256 in `faces/`, then `python3 src/faces_glasses.py`)
Daniel `dazed` (8, 15), `crooked` glasses option in `faces_glasses.py` (lenses tilted ~8 deg, one lens 6 px lower) for
`terror` / `dazed` / `c_brave` (8, 15, 36), Mia `salute` (13), Mia `peek` (9: eyes wide over the duvet line), neighbour
`snore` (7).

### 5.13 Optional (not in the script)
`gd_beanbag.glb` (Daniel's room corner, 1.3 u, an island at night), `gd_math_book.glb` (a textbook "MATH 6" on his desk),
`gd_bunting.glb`. **No gym and no floating cushions**: SCRIPT.md has no gym.

---------------------------------------------------------------------------------------------------------------------

## 6. Effects (code in `web/story/*.js`, no GLB)
* **Black floor** (5.2): palette, slow ripples, ring ripples, bubbles under a foot, float / bob / tip, sink + black creep +
  clipping, the spread front (1, 3, 17, 42), one Reflector per room.
* **Moonlight (`moonhall` look):** a cool `#a8bce8` spot through the hall window aimed down at x 6-9 (the hero patch of lit
  water and the last shoe), a soft volumetric shaft (additive card, very faint dust), the rest of the hall in deep blue
  shadow; Mia's room only lit by the spill through her door after 18. The water glint uses `moon.position`: put the engine
  moon on the window's side (outside, high) so the glint lands in the hall.
* **Sunset in the hall (17, 42):** an orange key through the window that slides and dims over the line, then `moonhall`.
* **Throws (15, 26, 32-34):** ballistic arcs with a tumble; the toss lands **exactly** on the `Land_*` spots; a ring + plop on
  landing; the dotted arc per jump in 33 (all the same length: the twist's visual rhyme).
* **The twist (39):** glowing spot outlines (soft cyan-white circles, `decal()` on the water at `Spot_1..9`) lighting one by
  one from his door to hers; ghost Daniel hopping them; the same outlines by day in 40 (over the planks).
* **Split screen (17):** the engine has no split view; either two renders composited in `CUR.overlay` (an engine addition) or
  one wide down the hall with both doors open and both kids small (Daniel on his bed in the near doorway, Mia far): the
  through-door layout of 5.1 allows the second without new engine code.
* **Slow motion (36):** stretch the jump over the line (the pose is a pure function of `t`); glasses stay on.
* **Overlays:** the line-1 rule card, line-4 icons, 1-2-3 (5) and 1... 2... (30), the DANIEL name card (8): in the upper
  third, clear of the one-word captions.

---------------------------------------------------------------------------------------------------------------------

## 7. What I verified by looking, and what I did not
* **Looked at:** my line-ups `/tmp/claude-0/s/949951425115/scratchpad/s8/lu/lu_bed.jpg` (bed, nightstand, desk, lamp,
  curtain, door, in_wardrobe, in_toy_box, in_bookshelf_full, in_rug, in_poster, in_window_frame, in_lamp_table,
  in_lamp_floor, in_ceiling_lamp, frame), `lu_kit.jpg` (cw_kitchen_room from outside, cw_fridge, cw_kitchen_chair,
  bt2_kitchen_counter, bt2_kitchen_table, ho_shop_interior, in_coat_rack, in_shoe_rack, in_corkboard, in_plant_pot,
  in_file_cabinet, chair), `lu_props.jpg` (shoe, cw_backpack, cw_bear, ho_slippers, cw_hood_dan, cw_pizza_slice, clipboard,
  cl_pie, cw_stool, dog, avatar_kid, ho_party), `lu_nbr.jpg` / `lu_nbr2.jpg` (av_crowd_09, gary, ben, dex, pizza_guy,
  av2_dad, av2_mom, fogg; crowd 10, 15, 19, 25, 45, 04, av2_dad, av_dad: bodies only, the raw GLBs have no faces),
  `../s7/out/sheet_1.jpg` (the s7 kitchen interior on screen), `../s7/out/sheet_3.jpg` (the line-50 aerial town),
  `../lake/build/cast_lineup.png`, `../lake/build/crowd_lineup.png`.
* **Measured from the GLBs:** sizes, triangle counts and material names of every asset in the line-ups; per-material extents
  of `bed` (mattress top 0.85), `cw_kitchen_room` (node names, the 21.8 u footprint incl. its hall, `LitOutside` window
  card), `door` (origin at the slab centre), `shoe`. Avatar heights and bodies from `meta_crowd.json` / `meta_cast_v2.json`.
* **Not done:** the line-ups use a simple lab light, not the engine's looks, grade or bloom; no candidate was placed in the
  s8 scene or measured with `measure.js`; the kitchen room was only seen from outside in my line-up (its inside only on s7's
  sheet); I did not open `cw_fridge`'s note textures (I read their material names), nor check which `av2_dad` accessory mesh
  is the hat and which the satchel; the jump length 1.8 u is my number from R6 stride (~0.9 u per step) and must be checked
  against the engine's `walk()` stride; no model was built and no code was changed.
