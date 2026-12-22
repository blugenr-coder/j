# s11 "RAINY MIA": asset inventory and set design (r8 engine, fov 85)

Story: `/home/user/j/shorts/stories/r6/g_1/SCRIPT.md` + `lines.json` (39 lines; words fixed). `#` below = SCRIPT.md's
1-based line number, `i` = the 0-based index the engine uses (i = # - 1). Acts (stubs): act1 = i 0-12, act2 = i 13-25,
act3 = i 26-38. Companion: `docs/STAGING.md` (per line action, poses, positions, contacts).

Style law: `../refs/r8/STYLE_REF8.md` 2-3, and how #8 did it: `docs/ENGINE_R8.md`, `LENS_R8.md`, `LOOK_R8.md`,
`shotlist_r8.md`, `QA_STYLE_R8.md` (all copied into s11/docs). Fov 85 (vertical), bright soft desaturated daylight, no 2D
overlays or cards (SCRIPT.md asks for a name card DANIEL, caption pops RAINY MIA / NOT ONE DROP / RAINY DANNY, a shaking
caption at 31: **all dropped**; only the one-word lower-case captions, no pop, no shake).

New s11 models: Blender 5 bpy scripts `s11/src/models/rm_*.py` (prefix **rm_** = rainy mia), built on `cwkit.py` /
`gdkit.py` / `kit_festival.py` (already in `s11/src/models/`; `kit.py`'s `OUT` resolves to `s11/assets`). They export
**real files** `/home/user/j/shorts/s11/assets/rm_*.glb`.

> **Symlink trap (as s8):** most names in `s11/assets/` are symlinks into lake, boat2, s7 or s8's real files (`gd_*` are
> s8's). Only export **new** names (`rm_*`). To change an existing model, make an `rm_` variant or change it in code
> (material swap, hide nodes). `assets/rbx` and `assets/rbx7` are symlinks: derived avatars, if any, go in a new real folder
> `s11/assets/rbx11/` (gitignored). The `fs_*` festival GLBs are lake's: re-running `kit_festival.py` inside s11 would
> write through the link; make `rm_` variants with their builder functions instead (5.4).

---------------------------------------------------------------------------------------------------------------------

## 0. Verdict in one screen

* **The whole picture is one rule:** a small grey cloud over one person, rain only inside its column, everyone else dry
  in sun. That VFX (section 6.1, model `rm_cry_cloud`) is in about 25 of 39 lines and is built and tested FIRST.
* **Reuse as is:** the s8 town (cobbled square, the street z 30-92, `house_a..d`, `townhall`, `ho_shop`, `cw_school`,
  `cw_clock_tower`, `st_*`, `nt_*`) for lines 1, 5, 6, 9-15, 27 (flashback), 39; the s8 living room (`gd_living_room`,
  `gd_couch`, `gd_coffee_table`, `gd_tv_stand`, `in_lamp_*`, `in_rug`, `in_plant_pot`) for 7-8; `cl_bike` / `cl_bike_down`
  (the 'closest' bike, with the engine's `pedal` pose) for 12; `fs_lantern_string`, `fs_banner_pole`, `fs_picnic_table`,
  `fs_stall` (dressing) for the fair; `gt_juice_box` (8); `bt2_knife` (2, the onion farmer); `cw_raincoat_kid` shells scaled
  for the onion farmer's yellow raincoat (2); `bt2_guard_cap` (mall guard, 4); `dog.glb` (rendered into the TV ad picture,
  8); `cw_cloud.py`'s cloud material and puff / paint functions (the s7 cloud look) for every cry cloud.
* **Cast:** Daniel `av2_daniel` with `glasses: true` (every shot), Mia `av2_sophie` at **x0.82** (she is 6 now, not 8),
  Mom `av2_mom`, Dad `av2_dad` (sou'wester and satchel hidden, as s8), Kyle `av2_friend` x1.08 with his glasses hidden
  (as s10), the maze man and gag extras from `av_crowd_*` (section 2).
* **Do not use:** every `bt_*` / `kv3_*` / `gt_*` kit_v3 model except `gt_juice_box` (s8 rule; `gt_guard_cap` is kit_v3: use
  `bt2_guard_cap`), `cw_storm_cloud` (151 u wide sky storm) and `cw_cloud_inside` (44 u interior shell) as models (their
  *material and functions* are reused, their meshes are 100x too big), `gd_upstairs`, the plushies, the pizza / pickle /
  bathrobe props (s8 story), `st_bicycle` (adult bike), the s8 night water floor code (keep it switched off).
* **The big gaps, in build order (section 5):** (1) `rm_cry_cloud` + the rain / puddle code; (2) `rm_duck_umbrella` (open and
  closed) + `rm_umbrella`; (3) the corn: `rm_corn_clump_a/b/c`, `rm_corn_card`, `rm_corn_canopy`; (4) the fair key pieces:
  `rm_hay_bale` + `rm_hay_stack`, `rm_scarecrow_pole`, `rm_maze_gate`, `rm_corndog_stall`, `rm_corn_dog`; (5) the fair
  set layout in code (`FRAMES.FAIR`, one coordinate frame for the entrance, the hay stack, the pole, the maze rows and Mia's
  clearing, so the pole's view of her cloud is true); (6) fair dressing: `rm_ferris_wheel`, `rm_pumpkin`, `rm_far_hills`;
  (7) the gag sets: wedding (`rm_wedding_arch`, `rm_folding_chair`), bleachers (`rm_bleachers`, `rm_goalpost`), onion
  stand (`rm_onion_crate`, `rm_cutting_board`), mall (`rm_mall`, `rm_clothes_rack`); (8) small props: `rm_radio`,
  `rm_juice_spill`, `rm_phone`, `rm_tv_ad` picture; (9) faces (5.10); (10) looks `fairDay / fairGold / fairOrange /
  fairPink` (6.4).
* **Story logic the sets must obey:** the corn is **taller than Daniel** (2.6 u, he is 2.14) so nobody inside is seen from
  outside; the hay stack top (2.4) puts the searchers' eyes at ~4.2, just over the corn; Mia's clearing is **way off to the
  LEFT of the pole as Daniel faces the field** and far (about 66 u), so only her cloud shows; cry clouds always sit above
  the corn top when their owner is in the corn (cloud base = head top + 1.1: Mia 2.66 > corn 2.6, the cloud body to ~3.5).

---------------------------------------------------------------------------------------------------------------------

## 1. Scale, and what fov 85 puts in frame

### 1a. Scale (three.js units, Y up, ground y = 0)
| thing | size (u) | note |
|---|---|---|
| Daniel `av2_daniel` | **2.14** tall, head 0.46, eye 1.78, shoulders ~1.07 wide | "D" = 2.14; R6 foot 0.38 x 0.38 |
| Mia `av2_sophie` x0.82 | **~1.56** tall, head ~0.34, eye ~1.30 | 6 years old: clearly smaller than Daniel (73 %) |
| Kyle `av2_friend` x1.08 | ~2.3 (measure) | as s10 |
| Mom / Dad | ~2.49 / ~2.55 | |
| crowd adults / kids | meta height x 2.14 (1.0 = Daniel); kids 0.90-0.95 | |
| `cl_bike` | 1.28 long x 0.80 high x 0.63 | a kid's bike: right for Mia at 1.56 (proven with `pedal` in 'closest') |
| `gd_couch` | 4.78 x 1.90 x 1.80, seat top 0.85, `SitL` / `SitR` | Mia sits at x0.82: her seat offset scales (STAGING 0.4) |
| `fs_stall` | 3.24 w x 3.40 h x 2.08 d | |
| `gt_juice_box` | 0.17 x 0.42 x 0.10 | |
| **corn** (new) | stalks **2.4-2.8**, canopy top **2.6** average | taller than Daniel (2.14) and much taller than Mia |
| **hay bale** (new) | **1.6 x 0.8 x 0.8** | a step a R6 avatar can stand on (top 0.8 x 1.6 > foot) |
| **hay stack** (new) | 3 tiers, tops 0.8 / 1.6 / **2.4** | searchers on top: eye 4.2, over the corn by 1.6 |
| **scarecrow pole** (new) | 11.0 tall, rungs 0.4-6.6, step board **7.0** | Daniel's eye on the step: 8.8 (the "highest thing in the field") |
| **cry cloud** (new) | small **1.1 w**, wisp 0.6, big 1.8, thunder 5.0 | base = owner's head top + 1.1 |

### 1b. Frame size at the subject (vertical 9:16, fov 85 vertical = 54.5 horizontal)
Frame height = **1.833 x distance**, width = **1.031 x distance**.

| shot | distance | Daniel head | frame at subject (h x w) |
|---|---|---|---|
| medium (median, head 8-10 %) | **2.6-3.1** | 8-10 % | 4.8-5.7 x 2.7-3.2 |
| two-shot Daniel + Mia | 3.4-4.2 | 6-7.5 % | 6.2-7.7 x 3.5-4.3 |
| full figures with a cloud over them | 3.5-4.5 | 6-7 % | 6.4-8.2 x 3.6-4.6 |
| wide (a group on the hay stack) | 7-10 | 2.5-3.5 % | 13-18 x 7-10 |
| establishing (fair, town street) | 15-30 | - | 27-55 x 15-31 |

What this means for s11:
* **A medium sees ~5 u of height:** a cloud whose base is 1.1 over the head (Daniel: base 3.24, top ~3.9) fits in a medium
  only if the head sits at ~55 % of frame height. Medium shots that must show a cloud frame from slightly low (elevation
  -4..-8 deg) or a little wider (3.2-3.6). Mia's cloud (base 2.66) fits easily.
* **The wide lens sees a lot of sky and ground.** Every exterior has ground to the horizon and a dressed horizon (houses
  and trees in town; the corn sea, a tree line and soft hills `rm_far_hills` at the fair). Pocket sets (wedding, bleachers)
  get backdrops 15-40 u behind (hedges, trees, a fence, the school), and cameras never look toward the void.
* **The corn rows must be 2.2 u wide** (so a lens can sit inside a row 2.6-3.1 from a subject with no stalk through the lens:
  keep 0.4 u clear around the camera; hide or bend clumps within 0.6 of the lens, 6.3). Mia's clearing is **7 u across**.
* **Interiors:** the living room (s8: 16 x 13, removable front wall) works at fov 85 for mediums; wides there sit outside a
  hidden wall. The mall is built 30 x 22 x 8 so a wide inside it needs no hidden wall.

---------------------------------------------------------------------------------------------------------------------

## 2. Cast (avatars and costumes)

Pick the crowd bodies with `node src/render.js` line-ups (lake `build/crowd_lineup.png` is unlabelled; meta from
`assets/rbx/meta_crowd.json`). Faces are the round-eye faces in `faces/` for everyone (s8 `cast()`).

| who | avatar | costume / props | notes |
|---|---|---|---|
| **Daniel** (12, narrator) | `av2_daniel`, `glasses: true` (`dg_*` faces) | blue hoodie always; corn dog (17-18); `rm_phone` (15); matching duck umbrella (39) | glasses on in every shot, incl. 37 (crying: `dg_c_tears` / `dg_cry` keep the glasses) |
| **Mia** (6) | `av2_sophie` **x0.82**, s8's `miaHair()` fix kept, **day outfit only** (do not call `miaPajamas`) | duck umbrella (always with her: open, closed, or hugged); bike (12); scrape decal on her right knee from 12 on (small pink-red patch 0.08 x 0.06 on the knee front) | soaked look (35-38) = rain VFX + material tint: hair x0.75 brightness, top and shorts x0.8, plus a wet sheen (roughness 0.35) and droplet decals; NO outfit change, NO cloth |
| **Mom** | `av2_mom` | none | 20, 32-34, 38 |
| **Dad** | `av2_dad`, hide the sou'wester and satchel (s8 code) | none | 20, 23, 32-34, 38 |
| **Kyle** (12) | `av2_friend` x1.08, glasses hidden (s10 code) | **team jersey shell at 3 only** (code: red box shell over the torso with a white "7" on the back and front, white sleeve stripes; s8's bathrobe-shell method) | 3, 20, 32-34 |
| Kyle's teammates (3) | 6-8 teen crowd bodies (heights 0.95-1.05) in the same red jersey shell | | all crying under ONE shared thundercloud |
| winning fans (3, BG) | 6-8 crowd bodies in blue (code tint of their torso) | | sunny, cheering (`cheer` clip) |
| **Maze man** (26) | proposal **`av_crowd_25`** (dex body, long brown beard, meta 1.15 = ~2.46) | **`rm_straw_hat`** + denim **overall shell** (code: bib box on the torso front, two straps, denim legs tint) | serious, says line 26; also at the gate in 16 BG |
| **Onion farmer** (2) | proposal **`av_crowd_19`** (dad body, red cap, mustache, meta 1.2) | **`cw_raincoat_kid`** shells scaled to him (it is a fitted R6 shell set: Coat_Torso / Coat_ArmL / Coat_ArmR / Coat_Hood; hood up instead of the cap); `bt2_knife` (hand-held at a medium-wide), `rm_cutting_board`, onions | his own drizzle cloud, chopping, deadpan |
| Wedding: groom / bride (2) | groom **`av2_mayor`** with the top hat hidden (black suit); bride a crowd adult woman (e.g. `av_crowd_13`, rosa body, bob) with a **white dress** = s8 `gd_robe_skirt` recoloured white + white torso shell + a rigid flower crown (`rm_flower_crown`) | one big white umbrella (`rm_umbrella` white) shared, both under clouds, happy-crying | no veil (cloth) |
| Wedding guests (2) | 8-12 crowd adults, seated | `rm_umbrella` in 5 colours, open | every guest has a small cloud; umbrellas block it |
| Lost kid (4) | `av_crowd_31` (kid, 0.9) | none | crouched between racks, crying |
| Mall guard (4) | a crowd adult (e.g. `av_crowd_45`, teacher body, beard) | `bt2_guard_cap`; navy shirt tint | spots the cloud, points |
| Street extras (1, 5, 9, 39) | 6-10 crowd bodies | 3 of them with clouds in 5 (a kid with an ice cream dropped, an old man, a teen with a phone) | |
| Fair extras (16-20, 32) | 8-12 crowd bodies | 3-4 of them on the hay stack with the family in 20 | nobody else has a cloud at the fair (it must read as "no cloud anywhere" at 22) |

**Faces** (256 x 256 PNG in `faces/`, then `python3 src/faces_glasses.py` for the `dg_` versions): what exists covers most
lines (`cry`, `c_cry`, `c_wail`, `c_tears`, `c_brave`, `c_sad`, `c_happy`, `c_gasp`, `c_shock`, `c_worried`, `c_smug`,
`c_talk`, `c_scream`, `soaked`). New (5.10): Mia **`c_squeeze`** (eyes squeezed shut, lip bitten: 13, 28), Mia
**`c_lipshake`** (wobbly lip, eyes wet, two frames to flip: 13), Mia **`c_hopeful`** (eyes up, small proud smile: 15),
Daniel **`dg_phone`** (eyes looking down, neutral: 15), Daniel **`dg_crumple`** (brows up, mouth wobble, tears under the
glasses: 37; check the glasses frame stays drawn over the tears).

---------------------------------------------------------------------------------------------------------------------

## 3. What each line needs

Sets: **TW** town (s8 square + street, origin), **WED** wedding lawn pocket, **ON** onion stand (in the FAIR frame's farm
corner), **BL** bleachers pocket, **MALL**, **LR** living room (s8), **FAIR** the fall fair outside the maze, **MZ** inside
the maze (same frame as FAIR). Looks: `day` (s8), `fairDay` (golden afternoon), `fairGold` (low sun), `fairOrange`,
`fairPink` (new, 6.4), `memory` (warm-tinted flashback / imagined insert: `day` + a warm lift, not darker). Cloud sizes:
**W** wisp, **S** small, **B** big (downpour), **T** thunder. "C" = cloud count in frame.

| # (i) | line (short) | set / look | people | props / effects | surroundings the wide lens shows |
|---|---|---|---|---|---|
| 1 (0) | when you cry, a little cloud rains on you. Only on you. | TW `day`, sidewalk of the street (z ~40) | **Daniel in frame 1**, dry; beside him a crying kid (crowd kid) | one S cloud over the kid, rain stops at the column edge 0.3 from Daniel's shoulder; puddle under the kid; Daniel steps half a step away | houses, picket fences, lamp posts, the oak and the square behind; a clear blue sky with soft clouds high up |
| 2 (1) | weddings need umbrellas; the onion farmer wears a raincoat | WED `day` -> ON `day` | groom, bride, 8-12 seated guests; then the farmer | `rm_wedding_arch`, `rm_folding_chair` x12, `rm_umbrella` x10 open, ~12 S clouds (rain hits the canopies, drips off the rims); then onion table: `rm_cutting_board`, `rm_onion_crate`, onions, `bt2_knife`, his S cloud on his raincoat hood | WED: lawn, white aisle runner (rigid), hedges, trees, flower pots; ON: rows of onions in the field, a wooden farm stand, the corn field far behind |
| 3 (2) | Kyle's team lost: thunder over the bleachers | BL `day` | Kyle + 6-8 teammates (red jerseys) in one block, sobbing; winners in blue cheering in the next block | `rm_bleachers` (2 sections), ONE **T cloud** (5 u wide) over the red block only, rain + a lightning flash (`Bolt` node, emissive 1 frame + 2 frames); sunlight on the blue block | the field strip with yard lines, `rm_goalpost`, the school (`cw_school`) or trees behind; a scoreboard is a 2D-ish sign: skip |
| 4 (3) | lost kids are easy to find: look for the cloud | MALL `day` (indoor, skylight) | lost kid crouched between racks; mall guard | `rm_clothes_rack` x6 (1.5 tall), the kid's S cloud pokes 1 u above the racks; guard points | shopfronts, tiled floor, a skylight, planters, a bench |
| 5 (4) | you always know who's sad: just look up | TW `day`, the street wide | 6-8 people walking; 3 with S clouds | 3 clouds at different heights (kid, adult, old man) | the whole street to the square |
| 6 (5) | I'm Daniel. Driest kid in town. | TW `day`, square | Daniel, proud stance | clear sky above him (camera low, the blue sky big); one passer-by with a cloud behind him for contrast | the square, the oak, houses |
| 7 (6) | Mia is six, cries at everything | LR `day` | Mia on the couch sobbing; Daniel on the far end (dry, rolling his eyes) | S cloud over Mia, **puddle on the cushion** (decal on the seat, `rm_puddle`), her duck umbrella leaning on the couch arm | couch wall, windows with sun, rug, lamp |
| 8 (7) | spilled juice. sad songs. dog food commercials. | LR `day`, three set-ups | Mia x3 | (a) `gt_juice_box` tipped on `gd_coffee_table` + `rm_juice_spill`, S cloud; (b) `rm_radio` on the side table, speaker cone pulsing, S->B cloud; (c) TV `gd_tv_stand` screen shows `rm_tv_ad` (a sad puppy with a bowl), **B cloud downpour** on Mia on the couch | the room |
| 9 (8) | always soaked: carries a duck umbrella | TW `day`, street toward the school | Mia walking | **`rm_duck_umbrella` open**, her S cloud raining on it, drips off the rim; dry kids around | street, the school beyond the square |
| 10 (9) | I call her Rainy Mia. | TW `day`, front of a house (path, picket fence) | Daniel pointing at Mia, smirk; Mia glaring under her cloud + umbrella | S cloud | house front, fence, the street |
| 11 (10) | "Be brave. Brave kids don't rain." | TW `day`, same spot | Daniel crouched to her level, coach arm up; Mia nods, cloud shrinks to W | cloud shrink | as 10 |
| 12 (11) | fell off her bike, skinned her knee | TW `day`, sidewalk | Mia on `cl_bike` -> tips over (`cl_bike_down`), sits on the sidewalk | scrape decal appears; bike lying beside her | the street, fences, a lamp post |
| 13 (12) | lip shook; bit it; whispered "Brave kids don't rain." | TW `day`, medium on Mia sitting | Mia | **W cloud forms** (0 -> 0.6 u over 0.6 s), then **fades** as she squeezes her eyes (`c_lipshake` -> `c_squeeze`) | sidewalk, bike, fence |
| 14 (13) | Not one drop. | TW `day`, wide, high | Mia small, sitting | clear blue sky over her, NO cloud; the dry sidewalk | the whole street |
| 15 (14) | looked up for a "good job"; I didn't notice | TW `day` | Mia looks up (`c_hopeful`) -> `c_sad`; Daniel walks past looking at `rm_phone` | | street |
| 16 (15) | the fall fair, the giant corn maze | FAIR `fairDay`, crane wide | crowds; family arrives at the gate (small) | `rm_maze_gate` (GIANT CORN MAZE sign, 3D lettering on a painted board, part of the set, not an overlay), `rm_ferris_wheel` turning, stalls, bunting, pumpkins; **the corn sea to the horizon** (shows "giant") | fair midway, corn field 140 x 150, far hills, tree line |
| 17 (16) | let go of her hand to grab a corn dog | FAIR `fairDay`, wide-medium at the stall | Daniel + Mia hand in hand, then he steps to the counter | `rm_corndog_stall`, a vendor (crowd) | stall, midway, corn edge 8 u behind Mia |
| 18 (17) | turned around: gone, into the corn | FAIR `fairDay` | Daniel with `rm_corn_dog`, turning | the empty spot; **corn stalks swaying** at the gap where she went in (one clump group sways, decaying over 2 s) | corn wall edge |
| 19 (18) | the sun was going down | FAIR `fairGold`, wide over the corn | none (or the hay stack small) | the sun disc low over the corn (west), long shadows | corn sea, ferris wheel silhouette at frame edge |
| 20 (19) | everybody climbed the hay bales, looking for her cloud | FAIR `fairGold` at `rm_hay_stack` | Mom, Dad, Kyle, Daniel + 3-4 fair people, on the tiers, shading eyes | | corn sea in front, fair behind |
| 21 (20) | she'd be pouring | MZ `memory` (imagined), high wide | Mia in the corn (in a row) | **B cloud downpour**, visible from far above the corn | rows, the clearing |
| 22 (21) | Nothing. Not one cloud over the field. | FAIR `fairGold`, POV from the stack top | none | empty orange sky over the corn sea; no clouds at all (the sky clouds of the look are thin and high, never grey) | corn to the horizon |
| 23 (22) | Dad: "Maybe she's not scared." | FAIR `fairGold`, on the stack | Dad shrugging, Daniel beside | | corn behind |
| 24 (23) | she's six, alone in the corn | FAIR `fairOrange` (Daniel) -> MZ `fairOrange` (Mia insert) | Daniel worried; Mia sitting in a row hugging her closed duck umbrella | `rm_duck_umbrella` closed | corn walls towering over her |
| 25 (24) | the sky went orange. Then pink. | FAIR wide, look blend `fairOrange` -> `fairPink` across the line | none (stack small) | sky blend (not darker: exposure lifts as the sun drops) | corn, ferris wheel lights come on (`LampGlass`) |
| 26 (25) | maze man: once it's dark, nobody sees a cloud till morning | FAIR `fairPink` at the gate | maze man; Daniel listening | `rm_maze_gate` | gate, corn, pink sky |
| 27 (26) | remembered her knee; she wasn't not scared | TW `memory` (flashback 13, warm) -> FAIR `fairPink` | Mia biting her lip (as 13); Daniel's eyes widen (`dg_shock`) | the dry sidewalk, no cloud | |
| 28 (27) | being brave, because I told her to | MZ `fairPink` | Mia in the corn, `c_squeeze`, whispering | clear sky above her (the corn opening frames the pink sky) | corn walls |
| 29 (28) | no cloud because of me | FAIR `fairPink`, on the stack | Daniel gut-punched, sits down on the tier | | |
| 30 (29) | climbed the scarecrow pole | FAIR `fairPink`, wide | Daniel climbing rung by rung | `rm_scarecrow_pole` | sunset behind, corn, the stack with the family |
| 31 (30) | yelled "MIA! YOU'RE ALLOWED TO CRY! IT'S OKAY TO RAIN!" | FAIR `fairPink`, on top | Daniel on the step, left hand on the scarecrow's shoulder, yelling | | the corn sea below, pink sky |
| 32 (31) | For a second, nothing. | FAIR `fairPink`, very wide | everyone frozen on the stack; Daniel on the pole | still corn (sway paused) | |
| 33 (32) | way off left, a tiny gray cloud popped up | FAIR `fairPink`, from behind Daniel on the pole | everyone points | Mia's cloud **pops** above the corn far left (66 u; it pops as **B**, 1.8 wide: she is sobbing), rain starts; the camera's crash-in pushes toward it | corn sea, pink sky |
| 34 (33) | we ran straight to it | MZ `fairPink`, inside a row | Daniel, Dad, Mom, Kyle running | corn bends away as they pass; the cloud visible over the corn ahead | corn walls, sky strip |
| 35 (34) | under it, soaked and sobbing: "I was being brave, Danny." | MZ clearing `fairPink` | Mia sitting, soaked, sobbing (`soaked` / `c_wail`) | **B cloud** downpour, puddle around her, closed duck umbrella on the ground beside her | clearing walls of corn, pink sky |
| 36 (35) | hugged her: "You don't have to be brave for me." | MZ clearing | Daniel crouched hugging Mia (she stands) | rain on both of them (Mia's column covers him partly; that is right: he is under her cloud) | |
| 37 (36) | a cloud opened over me | MZ clearing | Daniel crying (`dg_crumple`), Mia looking up (`c_gasp`) | **Daniel's S cloud forms** (grows 0 -> 1.1 over 1 s) and rains | |
| 38 (37) | rained there for an hour: two little clouds, side by side | MZ / FAIR `fairPink`, high wide | Mia + Daniel in the clearing (tiny), Dad / Mom / Kyle arriving at its edge | **two S clouds side by side** over the corn | corn sea, pink sky, the fair lights far |
| 39 (38) | still call her Rainy Mia; now Rainy Danny too | TW `day`, next day | Mia with her open duck umbrella under a small drizzle (happy); Daniel with his matching duck umbrella closed, shrugging and smiling; a kid passes and points | 2nd `rm_duck_umbrella` (same model, x1.15) | the street, sunny |

---------------------------------------------------------------------------------------------------------------------

## 4. Inventory of what exists, with a verdict (sizes measured from the GLBs)

### 4.1 Town (s8 `sets.js` builds it; used as is)
`house_a..d` (12.6 x 9.7 x 9.5, 7 recolour palettes), `townhall` (6.7 x 10.8 x 5.6), `ho_shop` (6.8 x 9.1 x 8.1),
`cw_school` (26.6 x 10.7 x 18.9), `cw_clock_tower` (22.7 tall), `st_lamp_classic` (4.5), `st_picket_fence`, `st_bench_park`
(2.0 x 1.0 x 0.7), `st_hedge` (3.3 x 1.1), `st_hydrant`, `st_postbox`, `st_trashcan`, `st_flowerbed`, `st_planter`,
`nt_oak` (6.5 x 7.3), `nt_oak2`, `nt_birch`, `nt_pine_tall` (8.9), `nt_bush_round`. Verdict: **reuse**. The setup pass
found the square's centre oak hides a subject at the centre: stage town lines on the street (z 30-92) and on the square's
south half (z 8-25), not at x, z ~0. The street (asphalt x +-3, sidewalks x +-4, fences x -5.2 / +7.6) is 66 u long:
enough for 1, 5, 9-15, 39 with different directions and house colours so it does not repeat.

### 4.2 Living room (s8, FRAMES.LIV = 420, 0, 0)
`gd_living_room` (28 x 6.7 x 24.7 incl. the front yard; room x -8..8, z -6.5..6.5, front windows on +z, stairs),
`gd_couch` (4.78 x 1.9 x 1.8, `SitL` / `SitR`, `FeetL/R`) at (0, 0, -3.6), `gd_coffee_table` (2.2 x 0.89 x 1.2, `Top`)
at (0, 0, -1.4), `gd_tv_stand` (2.6 x 1.96 x 0.66, `ScreenCentre`) at (0, 0, 6.0) facing the couch. Verdict: **reuse** in
the `day` look (`a1day`); switch the black-water floor and the night sconces off. Add `rm_radio` on a side table
(`in_lamp_table`'s spot or a new small table).

### 4.3 Festival kit (lake `kit_festival.py`, GLBs symlinked)
`fs_stall` (3.24 x 3.40 x 2.08, striped awning, a "TREATS" sign), `fs_lantern_string` (10.1 long, hangs at 2.3-4.0),
`fs_banner_pole` (4.9 tall), `fs_picnic_table` (2.1 x 0.97 x 1.62). Verdict: **reuse** as fair dressing (2 stalls with
recoloured awnings, 6 lantern strings, 4 banner poles, 4 picnic tables). The corn dog stall is a new **variant** built
with `build_stall()` and `tex_stallsign(text='CORN DOGS')` exported as `rm_corndog_stall` (5.4). `fs_torch`, `fs_rowboat`,
`fs_lifebuoy_post`, `fs_warning_sign`, `fs_bell_post`: lake-story props, not used.

### 4.4 Props that fit
| asset | size | use |
|---|---|---|
| `cl_bike`, `cl_bike_down` | 1.28 x 0.80 x 0.63 | Mia's bike (12-15): ridden with `pedal`, then lying on its side |
| `gt_juice_box` | 0.17 x 0.42 x 0.10 | 8a (tipped) |
| `bt2_knife` | 0.44 long | onion farmer (2), seen at medium-wide only |
| `cw_raincoat_kid` | R6 shells (hood, torso, arms) | onion farmer's yellow raincoat, scaled to his body |
| `bt2_guard_cap` | 0.70 x 0.25 x 0.78 | mall guard |
| `dog.glb` | 0.70 x 1.15 x 1.76 | rendered offline (sad eyes, ears down) into `rm_tv_ad.png` for the TV screen |
| `cw_backpack` | fitted R6 school backpack | optional for Mia walking to school (9); check straps vs her hair |
| `gd_robe_skirt` | s8 flared skirt | the bride's white dress (recolour) |
| `in_plant_pot`, `in_rug`, `in_lamp_floor` | | mall and LR dressing |

### 4.5 Not usable here
`cw_storm_cloud` (151 x 31 x 150: a sky storm) and `cw_cloud_inside` (44 u shell): wrong scale; their **look** (the s7
cartoon cloud: lit puffs with a soft rim, `cloud_mat()`, `puff()`, `paint()` in `src/models/cw_cloud.py`) is the base of
`rm_cry_cloud`. Everything in s8's ASSETS 0 "do not use" list stays unused. `gd_upstairs`, the plushies, `gd_pizza_box`,
`gd_pickle_jar`, `gd_blanket_drape`, `gd_duvet*`: not in this story (no blankets anywhere: production note).

### 4.6 Avatars (`assets/rbx` = symlink to lake; never write into it)
`av2_daniel`, `av2_sophie`, `av2_mom`, `av2_dad`, `av2_friend`, `av2_mayor`, `av_crowd_00..45`. Kyle = `av2_friend` x1.08
(s10 `CAST_NOTES.md`, glasses hidden). RBX_ASSETS in sets.js must list: `av2_daniel, av2_sophie, av2_mom, av2_dad,
av2_friend, av2_mayor` + the chosen crowd bodies.

---------------------------------------------------------------------------------------------------------------------

## 5. Gaps to build, most important first

**Style rules for all of them** (s8 ASSETS 5): Blender 5 bpy, `from cwkit import *` (or `gdkit` / `kit_festival` helpers);
Blender Z up, front faces -Y (three +Z), origin on the ground at the footprint centre unless stated, 1 unit = 1 scene unit;
numpy textures packed into the GLB (`wood_arr`, `fabric_arr`, `paint_arr`, `text_arr`, `fbm`, weathering); bevels on every
hard edge (0.02-0.06); readable material names (recolour slots); roughness 0.7-0.9 on wood, straw and fabric, 0.3-0.4 on
paint, 0.15-0.25 on plastic. **No flat untextured colour on anything that fills more than 5 % of a frame.** Tri budgets:
props 2-8k, hero props 10-30k, sets up to 40k (corn by instancing). Check each the lake way:
`node src/preview.js assets/<n>.glb out.png`, plus one in-engine still at 540 x 960 in its look with Daniel at 2.8 u and
one at 8 u (fov 85). Export only new `rm_*` names.

### 5.1 `rm_cry_cloud.glb` (script `rm_cloud.py`, reuses `cw_cloud.py`'s material and puff / paint; KEY, ~25 lines)
* A **small, soft, cute cumulus**, wider than tall, flat-ish bottom (rain comes from the bottom face), 6-9 lumpy puffs
  (subdivided icospheres, `puff()` amplitude 0.12), painted with `paint()`: **light grey top `#c9ced6`, mid `#9aa2ae`, base
  `#6d7581`** (grey, not black: a cry cloud is sad, not scary). Soft rim (s7 rim) so it reads against blue and pink skies.
  Not glossy (roughness 0.95), receives no shadow; casts a soft shadow only in the B and T sizes (code).
* Variants as separate objects in one GLB (sets.js picks by name), origin at the **bottom centre** of each:
  `Cloud_W` wisp 0.6 x 0.25 x 0.45 (2-3 thin puffs, 60 % opacity material `CloudWisp`); `Cloud_S` **1.1 x 0.55 x 0.8**;
  `Cloud_B` 1.8 x 0.8 x 1.3, darker base `#5d6571`; `Cloud_T` thundercloud **5.0 x 1.6 x 3.0**, base `#4a505c` (dark grey, not
  black), with a `Bolt` child: a zig-zag lightning mesh 0.2 x 2.2 (emissive pale yellow-white `#fff6c8`, material `GlowBolt`,
  hidden by default) under the base.
* Empty `RainDisc` on each (radius in `extras.r`: W 0.2, S 0.42, B 0.7, T 2.2): where the rain column starts.
* 1.5-4k tris each (T 8k).

### 5.2 `rm_duck_umbrella.glb` + `rm_umbrella.glb` (script `rm_umbrella.py`; 9, 21, 24, 28, 35, 39 + wedding)
* **Duck umbrella** (Mia's, rigid): open canopy **1.25 diameter**, 8 panels, sunshine yellow `#f6cf3a` vinyl (roughness 0.3,
  faint panel seams), dome height 0.35; on top, the **duck face** across two front panels: big round eyes (white + black
  vinyl appliqué, raised 0.005), an orange **bill** as a real small shape sticking out 0.12 at the canopy front; the tip is a
  little orange tuft. White plastic ribs ends (8 tips). Shaft 0.85 white; the **handle is a duck head** (yellow, orange bill)
  0.14 long. Objects: `DuckOpen` and `DuckClosed` (closed = furled yellow cone 0.95 long, Velcro strap, the duck eyes visible
  on the fold, the head handle), sets.js shows one. Empties: `Grip` (handle, the hand point), `CanopyTop` (rain floor: centre
  and `extras.r` 0.62), `CanopyRim` ring height for drips. Origin = `Grip`. ~6k tris.
* **Plain umbrella** (`rm_umbrella`, wedding guests, recolour slot `Canopy`): canopy 1.5 diameter, 8 panels, black shaft,
  J-handle; `Open` and `Closed` objects; `Grip`, `CanopyTop` (r 0.75). White variant for the couple: canopy 1.9 via scale.
* Rain must **hit the canopy and drip off the rim**, never pass through it (6.1).

### 5.3 The corn (script `rm_corn.py`; 16-38; the biggest surface in the film)
* **`rm_corn_clump_a/b/c.glb`**: hero clumps, 1.2 x 1.2 footprint, 7-9 stalks each, heights 2.4-2.8, late-summer green
  `#7f9a3a` to straw-gold tips (gradient by height: green low, yellow-green high, tan tassels), **leaves as curved bent
  ribbons** (8-10 per stalk, drooping arcs, slight twist, both sides textured with a vein stripe), 1-2 ears per stalk in
  tan husks, a tassel on top. Origin at the clump's ground centre; vertex colour R = height 0..1 for the sway shader.
  2-3k tris each. Used within ~15 u of any camera.
* **`rm_corn_card.glb`**: mid-distance clump, 4 crossed alpha cards (the hero clump rendered to an atlas) 1.2 x 2.6,
  ~16 tris; used 15-45 u from the camera.
* **`rm_corn_canopy.glb`**: far field tile 20 x 20, a heightfield at 2.4-2.7 with a tassel/leaf-top texture (no gaps,
  dark-green between the tops so it reads as dense), used beyond 45 u and for the crane / POV wides. Its edge facing a
  path is never seen up close.
* Placement is code (6.3): instanced meshes on a 1.0 u grid with jitter, the maze layout from a fixed seed, the LOD bands
  per shot. Corn **edge rows** along the fair side are hero clumps (the fair-side wall is seen in 16-20, 26, 30).

### 5.4 Fair key pieces (script `rm_fair.py`, with `kit_festival.py` helpers)
* **`rm_hay_bale.glb`**: 1.6 x 0.8 x 0.8 rectangular straw bale: straw texture (fbm streaks along the length, gold
  `#d8b35a` with darker `#a88434` gaps), cut-straw ends with protruding wisps (rigid cards), **two twine bands**, slightly
  bulged sides, bevel 0.06. 1.5k tris.
* **`rm_hay_stack.glb`**: the searchers' stack built from bale instances in Blender (one mesh, merged), 3 stepped tiers
  facing north (-Z, toward the corn): tier 1 = 5 x 3 bales (8.0 x 2.4 footprint, top 0.8), tier 2 = 4 x 2 (6.4 x 1.6, top
  1.6), tier 3 = 3 x 1 (4.8 x 0.8, top **2.4**), each tier set back 0.8 so every tier has a 0.8-deep step front. Empties
  `Stand_T1_1..5`, `Stand_T2_1..4`, `Stand_T3_1..3` at the centre of a bale top (y = tier top) where people stand,
  `Sit_T3_2` (Daniel sits on tier 3's front edge at 29). Origin at the bottom front centre. ~15k tris.
* **`rm_scarecrow_pole.glb`**: a weathered wooden pole **0.32 square, 11.0 tall**, set in a little stone-and-straw base;
  **climbing pegs**: round wooden dowels 0.06 thick sticking out 0.28 each side, **one every 0.45 u** from 0.40 to 6.60
  (alternating left / right like a peg ladder; measure the R6 `climb` clip's hand / foot reach and match the pitch to its
  stride: 6.4); a **step board** 1.6 x 0.55 x 0.10 at **7.0** bolted across the pole's north face (Daniel stands on it,
  facing the corn); the **scarecrow** mounted above: crossbar arms at 9.4 (2.8 wide), a straw-stuffed figure (rigid: plaid
  flannel shirt with modelled soft folds, patched denim, rope belt, straw tufts at the cuffs and collar as rigid cards, a
  burlap sack head with a friendly stitched smile and button eyes, a frayed straw hat), its body from 8.2 to 9.9, centred on
  the pole, offset 0.25 north of Daniel's step so his head never meets its legs; `ShoulderL` / `ShoulderR` empties (Daniel's
  left hand target at 31), `Step` (y 7.0), `Peg_00..14`, `Base`. ~12k tris. The scarecrow's arms-out is a prop on a crossbar
  (the T-pose rule is for characters).
* **`rm_maze_gate.glb`**: the maze entrance: two hay-bale gateposts (3 bales stacked, 2.4 tall) 2.6 apart, two rough posts
  3.8 tall, and an arched **painted plank sign "GIANT CORN MAZE"** (4.2 x 1.0, red-orange letters with a cream outline on
  weathered boards, painted corn-cob icons at both ends, `text_arr` with `F_SLAB`) at 3.2-4.2, bunting under it (rigid
  modelled triangles with a gentle sag: soft cloth look). A small chalkboard on a post "OPEN TILL DARK" (optional; a
  diegetic sign, not an overlay). Origin at the gap centre on the ground. ~8k tris.
* **`rm_corndog_stall.glb`**: `build_stall()` variant: red-and-mustard striped awning, sign **"CORN DOGS"**, a counter with
  a mustard and a ketchup bottle, a fryer box, a tray of corn dogs (`rm_corn_dog` x6 instanced in the GLB). `Counter`
  empty (customer stand point), `Vendor` empty. ~10k tris.
* **`rm_corn_dog.glb`**: 0.42 long (on a 0.18 stick), golden-brown battered sausage, bumpy surface; `Grip` at the stick.
  0.8k tris. Seen only at medium-wide (no hand close-ups).
* **`rm_ferris_wheel.glb`**: background hero: **18 u diameter**, hub at 11, white / red trusses, 12 gondolas (pastel
  colours, each its own node `Gondola_00..11` on a pivot so they stay upright as `Wheel` turns), A-frame legs, a ticket booth,
  bulbs as `LampGlass` (lit in `fairOrange` / `fairPink`). ~25k tris. Turns 1 rev / 40 s.
* **`rm_pumpkin.glb`**: 3 variants (0.45, 0.6, 0.9 wide), orange ribbed, curly stems; piles at the stalls and by the gate.
* **`rm_far_hills.glb`**: a ring (radius 320, height 12-28) of soft rolling hills with a tree line, warm painted texture,
  unlit-ish (fog takes it); closes the horizon at the fair from every angle.
* **`rm_straw_hat.glb`** (maze man, also used on the scarecrow), **`rm_flower_crown.glb`** (bride): small rigid hats on
  the head attach point; check no hair pokes through (hide hair under the hat as s10 did with pawn hats).

### 5.5 Gag sets (script `rm_gags.py`; lines 2-4)
* **Wedding (2a):** `rm_wedding_arch` (white wooden arbour 3.2 w x 3.4 h x 0.8 d with a rigid flower garland: white and
  blush roses, greenery), `rm_folding_chair` (white wooden folding chair, seat top **0.85** to match the couch's `SitL`
  height for the sit clip, `Sit` empty, 0.55 x 0.95 x 0.55), an aisle runner (a flat white strip with a slight thickness
  0.01, scattered petals as a decal). Layout: 2 x 3 rows x 2 chairs each side of a 1.6 aisle, the arch at the aisle head.
* **Onion stand (2b):** `rm_onion_crate` (wooden crate 0.6 x 0.35 x 0.4 full of onions), loose onions (`rm_onion`, 0.12),
  `rm_cutting_board` (0.5 x 0.3 with half-cut onions on it), a farm table (reuse `fs_picnic_table` or a simple trestle
  `rm_farm_table` 1.8 x 0.95 x 0.8), onion rows in the field (instanced green-topped bulbs).
* **Bleachers (3):** `rm_bleachers` aluminium stand, **2 sections each 8.0 long**, 5 rows rising 0.45 per row, seat boards
  0.3 deep and foot boards 0.35 at each row (people sit on seat boards with feet on the row below's foot board), a rail at
  the back, `Seat_s_r_k` empties (section, row, place, spacing 1.1). `rm_goalpost` (yellow H, 6 tall) and a 30 x 20 grass
  strip with painted yard lines (texture, not geometry).
* **Mall (4):** `rm_mall` concourse slice **30 x 22 x 8**: polished cream tile floor (roughness 0.3, faint reflections via
  env, not a Reflector), 4 shopfronts per long side with big glass and painted fictional signs (no real brands: "TOP
  THREADS", "SHOE SPOT", "BOOKS & CO", "PLAYTIME TOYS"), a big skylight strip (bright day light inside), 4 planters with
  `nt_bush_round`, two benches, columns; the clothing store front opens into the concourse with a racks area 8 x 6.
  `rm_clothes_rack` (round rack 1.4 dia, 1.5 tall, chrome, with 14-18 hanging shirts and jackets **modelled as soft folded
  shapes** in 5 colours, rigid; they never move). Nodes `WallFront` (hideable) for a reverse wide.

### 5.6 Small props (script `rm_props.py`)
`rm_radio` (retro kitchen radio 0.55 x 0.32 x 0.2, mint and cream, a dial, a cloth speaker grille as a separate node
`Speaker` that pulses in code); `rm_juice_spill` (a glossy orange puddle decal 0.6 x 0.4 with a drip off the table edge,
rigid); `rm_puddle` (a glossy shallow puddle disc, recolourable, scaled per shot, ring-ripple uniform on its material);
`rm_phone` (0.08 x 0.16 x 0.01, dark case, lit screen `GlowScreen`); `rm_tv_ad.png` (PIL picture: `dog.glb` rendered by
`src/preview.js` with sad eyes and ears down next to a dog-food bowl, soft blue backdrop, a fictional brand word on the bowl
only; mapped onto the TV screen material at `ScreenCentre`).

### 5.7 Fair set layout (code in `sets.js`, FRAMES.FAIR; one coordinate frame like s8's `gd_upstairs`)
**FRAMES.FAIR = (-800, 0, 0)** (far from the town grass plane, x +-250, and from the interiors at x >= 288; check the
camera far plane covers 400 u, and the town is never in a fair frame). Local axes: **-Z = north = into the corn field**,
+X = east. The sun sets in the **north-west** (key direction from -X, -Z, low), so looking north over the corn the sky is
bright gold / pink, and Mia's cloud (far left = west) pops up against the bright part of the sky.
* **Ground:** 700 x 700 trampled-grass texture (+ a straw-and-dirt midway area x -40..40, z 4..60), `rm_far_hills` ring.
* **Corn field:** x **-70 .. +70**, z **-150 .. 0** (140 x 150). The **maze**: a fixed path network, rows **2.2** wide,
  generated from a seed, with these hard-placed parts: the **entrance** at (0, 0, 0) going north; Mia's **clearing**
  centred **(-34, 0, -40)**, radius **3.5**; the **run row** (34): a straight row from (-8, 0, -22) north-west to the
  clearing (about 28 u long, so the run reads), with one bend; Mia's slip-in gap at (-8, 0, 0) (she pushes in through the edge row
  between two clumps, not via the gate).
* **Entrance:** `rm_maze_gate` at (0, 0, 0) facing south (+Z, toward the fair); the maze man's spot (1.8, 0, 1.2).
* **Hay stack:** `rm_hay_stack` front at (10, 0, 2), facing north (its tiers step up toward the corn); top tier top **2.4**.
* **Scarecrow pole:** at **(18, 0, 0.8)** on a trampled straw square by the stack's east end, its step board on the north
  face. From the step (eye ~8.8, looking north), the clearing at (-34, -40) is **52 deg to the left** and 66 u away: "way off
  left". At 66 u a 1.8 u B cloud is ~3 % of the frame width at fov 85: it reads as "tiny" but must be clearly grey against
  pink (its base sits 0.06 above the corn tops, its body 0.8 above them). If it does not read in the still, scale only the
  far shots' cloud x1.3 (33, 38); decide by looking.
* **Corn dog stall:** `rm_corndog_stall` at (-12, 0, 11), facing south-east; the hand-let-go spot (-10.5, 0, 8.5);
  the corn edge 8 u north of it.
* **Midway:** 2 recoloured `fs_stall` ("CIDER", "PIES") at (-22, 0, 14) and (22, 0, 16), `fs_lantern_string` x6 between
  poles at z 8-30, `fs_banner_pole` x4, `fs_picnic_table` x4 at z 20-30, pumpkin piles at the gate and stalls,
  `rm_ferris_wheel` at **(34, 0, 52)**, a few `nt_oak` at the field corners, a wooden fence along the field edge east of the
  pole (`st_picket_fence` recoloured raw wood) so the field edge is not a hard line.
* **Onion stand (2b)** in the same frame, south-east farm corner: farm table at (60, 0, 30), onion rows x 54..70,
  z 32..44, the corn field edge 30 u behind (day look).

### 5.8 Town placements (code; TW, origin)
Street lines on the sidewalks x -4 / +4 and the house paths: line 1 at (4.0, 0, 40); 5 looks down the street from (0, 6, 30)
toward z 80; 9 Mia walks from z 70 toward the square; 10-11 at a house front path (house at -11, 0, 51: its path at
(-6, 0, 51)); 12-15 on the east sidewalk around z 60-66 (fences and a lamp post as near frame edges); 39 on the west
sidewalk around z 76 (a different house colour). **WED** pocket at **(-150, 0, 40)** and **BL** pocket at **(-150, 0, -110)**
on the town grass (inside +-250), each with its own backdrop of `nt_*` trees and `st_hedge` 12-30 u behind, cameras aimed
inward. **MALL** interior at **FRAMES.MALL = (540, 0, 0)**.

### 5.9 Costume code (sets.js `cast()`)
Kyle's red jersey shell (3 only), the maze man's overall shell + straw hat, the onion farmer's raincoat shells, the bride's
white dress (`gd_robe_skirt` white) + flower crown, the groom's hidden top hat, the guard's cap + navy tint, Mia's soaked
tint (35-38) and knee scrape (12-15, 27), Dad's hidden sou'wester and satchel. All shells follow s8's bathrobe method
(boxes on R6 parts, 0.04 bigger than the part, both faces textured).

### 5.10 Faces (PNG 256 x 256 in `faces/`, then `python3 src/faces_glasses.py`)
`c_squeeze`, `c_lipshake`, `c_hopeful` (Mia); `dg_phone`, `dg_crumple` (Daniel). Draw them in the existing round-eye style
(same eye size and line weight as `c_brave`, `c_cry`).

---------------------------------------------------------------------------------------------------------------------

## 6. Effects (code in `web/story/*.js`, no GLB)

### 6.1 Cry cloud + rain (`cloud(owner, size, t0)` in sets.js; deterministic, pure function of `curT`)
* **Placement:** the cloud follows the owner's head x/z with a 0.25 s spring lag and a 0.04 u bob; base y = **head top +
  1.1** (Daniel 3.24, Mia 2.66, adults ~3.6). **Inside the corn** the base is never below **2.7** (just over the corn tops, 2.6), whatever the owner's pose: Mia
  sits at 35 (head top ~1.2), and her cloud must still be the thing seen over the field at 33 and 38. Rain columns are
  simply longer there. Forms by scaling 0 -> 1 over 0.5-1.0 s with an overshoot (pop at 33: 0.25 s),
  fades by scale + opacity over 0.6 s (13).
* **Rain:** an InstancedMesh of thin streaks (0.012 x 0.30, pale blue-white `#dfe9f5`, opacity 0.55, additive off) inside a
  cylinder of radius `RainDisc.r`, falling at 9 u/s (S: 120 streaks, B: 320, T: 900), from the cloud base down to the **rain
  floor**: per streak, the highest of (ground y, the owner's head top / shoulder tops where the streak's x/z is over them, an
  umbrella `CanopyTop` within its radius, a couch seat). **No streak ever passes through a head, an umbrella or a seat.**
* **Splashes:** at each streak's floor, a tiny 3-frame splash sprite; on umbrellas, drips fall from 8 rim points (the rib
  tips) in a ring outside the canopy radius; on the ground, `rm_puddle` grows from 0 to r 0.5 (S) / 0.8 (B) over 2.5 s with
  ring ripples, glossy.
* **Hard column edge:** nobody outside the radius gets wet; in 1 the column edge is 0.3 from Daniel's shoulder, and the
  camera sees the dry / wet line on the sidewalk.
* **Thunder (3):** `Cloud_T` over the red block; `Bolt` visible for 1 frame + 2 frames 0.12 s later, a 0.15 s exposure lift
  in the cloud's area only (a point light under the cloud, not a frame flash); thunder sfx with it.
* **Soaked tint** (35-38) on Mia; Daniel gets a damp tint only where he is under her column at 36 (head and shoulders,
  +0.5 s), and under his own cloud at 37-38.

### 6.2 Sway and wind
Corn sway in the vertex shader (vertex colour R = height): 0.03 u at the tips, 0.4 Hz, a slow travelling gust; the gap at
18 sways 0.25 u and settles over 2 s; at 32 the sway stops ("for a second, nothing"), then resumes at 33. Banners and
bunting: rigid models, a small rotation sway (no cloth sim; soft look comes from the modelled folds).

### 6.3 Corn LOD and clearance
Per shot, the LOD bands are measured from the camera: hero clumps < 15 u, cards 15-45 u, canopy beyond. Inside the maze, any
clump within **0.6 u of the camera** is hidden and any within **0.8 u of a running character's path** leans away
(rotation about its base up to 25 deg, springing back) so "corn parts around people, not through them". No stalk ever
crosses a character's body: the path rows are 2.2 wide and the characters run in the row centre.

### 6.4 Looks (new, in `LOOKS`; LOOK_R8 rules: bright, soft, desaturated, every frame mean luma >= 65)
| look | sun (colour, elevation, from) | sky | fill / exposure | used |
|---|---|---|---|---|
| `fairDay` | warm white `#fff0d8`, 28 deg, from W-NW | `day`, soft clouds high | engine day fill | 2b, 16-18 |
| `fairGold` | gold `#ffd9a0`, 14 deg, NW | `dusk`-gold, warm haze low | fill raised, exp 1.15 | 19-23 |
| `fairOrange` | orange `#ffbf80`, 7 deg, NW | orange to peach | fill raised, exp 1.25 | 24-25a |
| `fairPink` | rose-orange `#ffb090`, 3 deg, NW | pink to lilac high up, never blue-grey | strong hemisphere fill (pink sky / warm ground), exp 1.35, ferris lights on | 25b-38 |
| `memory` | `day` + warm grade (+6 a*, +8 b*), slight bloom | | same brightness as `day` | 21, 27 |
The sky clouds of these looks must be thin, high and warm-lit (never a grey puff that could be mistaken for a cry cloud,
especially at 22 and 33).

---------------------------------------------------------------------------------------------------------------------

## 7. Build order (with the check for each)

1. **`rm_cry_cloud` + the rain / puddle code** (5.1, 6.1). Check: TW `day` still, a crowd kid crying under an S cloud with
   Daniel 0.3 outside the column; crop 3x on the column edge and the head (no streaks through the head), and a duck
   umbrella under rain (no streaks through the canopy).
2. **`rm_duck_umbrella`, `rm_umbrella`** (5.2). Check: Mia x0.82 holding it at 2.8 u, front, side and back; the canopy clears
   her hair by >= 0.05.
3. **Corn** (5.3, 6.2, 6.3). Check: a still inside a row at 2.8 u from Daniel (no stalk through the lens or body), a crane
   wide of the whole field at `fairDay`, the stack-top POV at `fairGold` (corn sea to the horizon, no holes, no hard field
   edge), performance (the 360 x 640 clip renders in reasonable time).
4. **Hay stack, scarecrow pole, gate, corn dog stall + corn dog** (5.4). Check: Daniel on every `Stand_*` (feet on the bale
   top, contact shadow), Daniel on `Step` at 7.0 with his left hand at `ShoulderL` (crop the hand and the scarecrow), the climb
   clip against the pegs at 3 points of the climb.
5. **Fair layout** (5.7) + **looks** (6.4). Check: one still per fair line at 540 x 960; luma >= 65 on all of them, esp.
   `fairPink`; from the pole the clearing is left and the S cloud reads.
6. **Ferris wheel, pumpkins, far hills** (5.4). Check: the 16 crane wide and the 19 / 25 sky wides.
7. **Gag sets** (5.5): wedding, onion stand, bleachers, mall. Check: one still each, every umbrella / cloud pair clean.
8. **Small props** (5.6) and **costume code** (5.9).
9. **Faces** (5.10).
10. Line-up still of the cast at s11 scale (Daniel, Mia x0.82, Kyle x1.08, Mom, Dad, maze man, onion farmer, groom, bride,
    guard, lost kid) at 540 x 960, front and 3/4 back, before staging.

## 8. What I verified, and what I did not
Verified by reading files and measuring GLB bounding boxes (python over the glTF accessors): every size quoted in 1a / 4 for
existing assets, the s8 town and living-room placements in `web/story/sets.js`, the engine's pose list (`sit`, `climb`,
`crouch`, `point`, `run`, `cheer`, `pedal`, `hold`, `reach`, `scared`; no hug or kneel clip) and `anims/r6.json` clip names,
the crowd metadata, and the setup contact sheet (all 39 placeholder stills). Looked at `lake/build/crowd_lineup.png` and
`cast_lineup.png`. **Not verified:** which crowd body is which in the unlabelled crowd line-up (the maze man, farmer, bride
and guard picks are proposals from the metadata: render a labelled line-up first), the `climb` clip's stride (the peg pitch
0.45 is an estimate), Kyle's exact height, and how `cw_raincoat_kid`'s shells fit an adult body. Nothing new is built yet.
