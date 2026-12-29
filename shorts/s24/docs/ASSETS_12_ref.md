# #12 "The Fog Below": ASSETS (design part)

The story and its words do not change (`stories/r8/trees`, `docs/SCRIPT.md`). This file lists every set, character and prop,
what each line must show, and the exact asset or new kit piece that provides it. The staging (who stands where, in which pose)
is in `docs/STAGING.md`.

- (models pass) The kit is now split into `web/story/m12/*.js` (trees, bridges, houses, village, fog, destruct), with the
  same behaviour; see `docs/MODELS_12.md` section 4. kit12.js imports them.
- Code: `web/story/kit12.js` holds everything new: the tree kit, the fog layer, the bracelet, the sets, the hands field and the
  contact helpers. `web/story/sets.js` calls `buildKit` and `buildSets` in `build()`, and `buildHands` in `boot()`. It also has
  the per-frame resets.
- Check views: `web/test/design12.js`. Run them with
  `TEST=design12 STILLS=<dir> SHOTS=0,...,20 FRAC=0.5 node src/render.js stills 540 960` (page errors 0).
- Check sheets (all images were looked at): `docs/design12/design_check.jpg`, `hang_contact.jpg`, `bark.jpg`, and
  `first_pass_before_fixes.jpg` (the first pass, before the fixes listed in "Tests").

## 0. The rule for this film

The user said "the models were bad ... A LOT of mistakes" about #10 and #11, and liked only the camera. So:

- **Characters, animation and the night look come from the lake.** The cast is av2_daniel, av2_sophie, av2_mom, av2_dad and
  av_crowd_*. Faces come from `faces/`, and animation uses only the real R6 clips in `anims/r6.json`. Lighting is moonlight
  plus warm lanterns and windows.
- **The only new models are simple primitives.** The tree kit, the bead bracelet and the fog layer are built from code.
  There is no new cloth, no creatures and no hand models.
- **The lake kit is reused** for the houses, lanterns, lantern strings, small trees, bushes and props.

## 1. World layout (Y up; one unit = one scene unit)

| y | what |
|---|---|
| 0 | the **lower village** floor: grass 860 x 860, a cobble square (r 20) round the catch spot, and the root flares of the giant trunks |
| 16 .. 30 | **THE FOG** (`Y_FB` 16, `Y_FT` 30). The top billows by ±~5 and the underside hangs in lobes of ±~4. It is opaque from either side. |
| 40 | the **storm branch** on tree T1, 10 units above the fog top |
| 50 .. 82 | the **town's decks**: storm deck 50, shop 58, home 62, party 66, school 70, neighbours 50 / 54 / 64 / 74 / 78 |
| 0 .. 150+ | the **giant trunks**. One set of trees serves both the town and the village: each trunk goes down through the fog into the village. Leaf blocks start at about 120. |

- **Sizes.** Measured from `meta_cast_v2` heights × the engine's 0.407: Daniel is 2.15 tall, Mia 1.92, Mom 2.56 and Dad 2.70.
  Villagers are 2.1-2.6.
- **The trunks.** Radius 5.5-7.5, so a trunk is 11-15 across, 5-7 times Daniel's height. From the decks they read as giant
  (`design_check` 00 / 01 / 03).
- **The camera far plane is 900 and the sky sphere 500.** The fog is integrated out to 700 units.

### The trees (`SET.T`, `SET.trees`)

| id | x, z | r | role |
|---|---|---|---|
| T0 | 0, 0 | 6.5 | **HOME** tree: the family's tree house, the walk branch, the crack branch |
| T1 | -30, 22 | 6.0 | **STORM** tree: the storm branch, the fork, the storm deck and its rope ladder |
| T2 | 38, -16 | 7.5 | SCHOOL |
| T3 | -40, -26 | 6.5 | SHOP |
| T4 | 8, -52 | 7.0 | PARTY |
| T5-T9 | (46, 30) (-2, 68) (-74, 8) (80, -50) (-62, -70) | 5.5-7.5 | neighbours' tree houses |
| far ring | 18 trunks at 120-280 from the origin | 6-9 | the forest: trunks into the fog in every wide |

## 2. The sets

### 2.1 TOWN: tree-town canopy at night (lines 0-3, 5, 8-10; `tnight`) and by day (line 4; `tday`)

All decks come from `kit.deck`: plank strips cut round the trunk, a beam frame, braces down to the trunk, and rope rails on posts
with gaps where bridges land. The bridges come from `kit.bridge` (plank steps on foot ropes, hand ropes, suspenders, and
`at(u)` for walkable points).

| deck | centre, top y, size | on it (asset, scale) | anchor |
|---|---|---|---|
| **HomeDeck** (T0) | (0, 62, 13), 15 × 14 | `house_c` 0.8 (door 2.3 tall, facing +Z), 2 × `bt_lantern_post` 1.2 | `MAP.HomePorch` (0, 62, 17), `MAP.HomeDeckW/E` (∓5.5, 62, 18.5) |
| SchoolDeck (T2) | (38, 70, 1.5), 22 × 16 | `cw_school` 0.5, `fs_bell_post` 1.2, 2 lanterns | `MAP.School` (38, 70, 8.5) |
| ShopDeck (T3) | (-40, 58, -12), 16 × 14 | `ho_shop` 0.85, `fs_stall` 1.0, `st_crates` 0.8, a lantern | `MAP.Shop` (-40, 58, -6.5) |
| PartyDeck (T4) | (8, 66, -38), 18 × 14 | `ho_party` (balloons), 2 × `fs_picnic_table`, `fs_lantern_string` 1.4, 2 × `fs_banner_pole` 0.9 | `MAP.Party` (8, 66, -34) |
| neighbours | T5 (46, 54, 44) · T6 (-2, 74, 82) · T7 (-60, 50, 8) · T8 (80, 78, -36) · T9 (-62, 64, -56); each 14 × 13 | `house_a / b / d` 0.75, a lantern each | none |
| StormDeck (T1) | (-27, 50, 27.5), 9 × 8 | none (the homeStorm bridge lands here) | `SET.ladderStorm` hangs from (-26.5, 50, 31.4) down 10 to the storm branch's top |

**Bridges** (`SET.bridges.*`; `at(u)` gives the plank top): homeSchool, homeShop, homeStorm (to the storm deck), schoolParty,
shopParty, homeT5.

**Branches on T0:**
- `SET.walkBranch`: toward -X, top 58, length 15, width 1.8. Used for line 9-10's slip.
- `SET.crackBranch`: the breakable one, angle π/2 + 0.35, top 57, length 14, breaks at u 0.55.
  `snap(k)`: 0 intact; 0-0.3 a dark zig-zag crack opens across the top and down both sides while the outer part sags up to 6°;
  0.3-1 it snaps and swings down 75°, showing pale splinters; above 1 it falls away (k - 1 seconds of free fall).
  `reset()` snaps every breakable back to 0 each frame. Check view: `design_check` 06.

**Lanterns:**
- `bt_lantern_post`'s glass is made emissive. It is renamed `LampGlass` so the engine's lamp fx give it a halo.
- Village lanterns also get a warm ground pool. Town lanterns get only a halo, because the engine puts pools at y 0.
- These additive fx are hidden while the lens is on the other side of the fog. Seen through the fog, they showed as white
  spots (`ST.lowFx` / `ST.highFx`).

### 2.2 THE FOG SEA from above (lines 1-3, 15-17, 20; every town wide)

- **What it is.** A slab of drifting 3D-noise fog integrated along every view ray. It uses s10's technique
  (`/home/user/j/shorts/s10/docs/FOG_R10.md`) turned on its side. Code: `kit12.js` FOG_GLSL.
  - THREE's fog step is patched, so every fogged material is covered by the amount of slab between the lens and the fragment:
    trunks sink into it, and the village under it disappears.
  - A back-face box (`SET.fogSlab`, 900 × 52 × 900) draws the same integral against the sky.
- **From above** it is a bright, soft, billowing sea. Lit tops shade into darker valleys, with a soft moon glint, and it reaches
  the horizon (`design_check` 02, 08, 13).
- **Per-look colours** are set in `ST.fogLook` (tnight, tstorm, tday, tdusk, below). Looks without an entry have no fog.
- **Animation.** It is driven by `E.T` only, so it is reproducible.
- `SET.fogK = 0..1` thins it for one frame (the default is 1, and `reset()` restores it).
- **The hands from above (line 17).** `SET.hands(k, rise)` shows the **hands field**: 160 villager figures with their arms up,
  instanced from 4 crowd avatars posed with `armsUp` and merged.
  - They use a dark blue-grey silhouette material and are fogged.
  - They stand on nothing, just under the fog top (feet 26.6-27.3), round the catch spot, out to a radius of 32. Their heads
    stay in the fog, and the raised arms come up out of it in the billow troughs. They sway slowly.
  - This is a cheat that exists only for views from above. From below, the real villagers stand on the ground (`design_check`
    07).
  - `SET.silhouette(id, k)` tints a real character the same way, if a shot needs a hero hand from above.

### 2.3 The family's TREE HOUSE before and after the storm (lines 0, 8, 11)

- **Before:** HomeDeck with `house_c` (lit windows at night), the porch facing +Z, lanterns, and four bridges leaving it.
- **The fall (11):** `SET.homeFall(k)` tips the whole home group (deck, house and lanterns) out about the deck's back edge at the
  trunk, then drops it into the fog.
  - Pivot (0, 61.4, 6.2), axis X.
  - k 0-0.25: the supports give and it sags 5°. 0.25-1: it tips to 40°. Above 1: it falls (k - 1 seconds).
  - `reset()` puts it back every frame (`design_check` 20).
  - The four bridges that land on HomeDeck stay where they are. A shot after the fall should hide them
    (`SET.bridges.homeSchool.g.visible = false`, and the same for homeShop, homeStorm and homeT5) or leave them out of frame.

### 2.4 The STORM BRANCHES where they cling for three nights (lines 12-20; `tstorm`, `SET.rain`)

- **The storm branch.** `SET.storm` = `kit.branch(T1, 0.25, 40, 18, { w 1.6, h 1.2, bare })`, a long bare branch 10 above the
  fog top. `at(u)` gives a point on its top, `dir` its direction. `MAP.Storm = at(0.55)`.
- **The fork.** `SET.stormFork` is a fork above it (top 47.5). `SET.stormRope` (a knotted rope from the fork) is optional for
  line 12; `SET.hang` hides it.
- **The ladder.** `SET.ladderStorm` hangs from the storm deck (y 50) down to the branch level. It is the way down for line 12
  and Dad's climb in line 33.
- **THE HANG.** `SET.hang(t, o)` stages Dad, Mia and Daniel. It is checked numerically: Daniel's torso is 0.23 clear of the
  branch side and his feet are at 38.0 (`design_check` 05 / 07 / 18, `hang_contact.jpg`). Details in STAGING.
- **Rain.** `SET.rain({ c, r, h, n, k, wind })`, s11's streaks. Use the centre `MAP.Storm` with y 30.

### 2.5 THE FALL COLUMN (line 21)

There is no separate set. The fall is the vertical line from Daniel's hang point (about y 38) down through the fog (30 to 16)
to the catch spot `MAP.Catch` (y 0), with T1's trunk and the storm branch beside it for parallax.

- **Inside the fog** the lens sees a grey-white whiteout with Daniel as a ghost ("Cold. Loud. Blind.", `design_check` 12, mean
  luma 161).
- **Below 14** the village and the lantern pools open up under the lit underside.
- There is no geometry between 0 and 38 on that line except the trunks, so the camera cannot go inside anything if it stays
  more than 7 from T1's axis.

### 2.6 THE LOWER VILLAGE under the fog ceiling (lines 22-42; `below`)

**The layout, lights and look below were rebuilt in the sets pass: §8 is current where it differs from this section.**

- **The catch spot.** `MAP.Catch` ≈ (-28.1, 0, 37.0) is right under Daniel's hang point, on the hang side, `MAP.HangSide`.
  Everything else is placed in polar coordinates round it (angle from +Z, radius).
- **Floor:** `VillageFloor` (`textures/grass_col.jpg`, 860 × 860) and the `CatchSquare` cobble disc (`textures/cobble_col.jpg`,
  r 20). The clear middle (r 10) is the catch zone.
- **Houses:** 12 lake houses at scale 1 (`house_a / b / c / d`), facing the square. There are 6 on the inner ring (r 24-28) and
  6 on the lanes (r 46-56). Every position is checked against every trunk's root flare (≥ 0 clear). Windows glow at night.
- **Lights:**
  - 7 `bt_lantern_post` 1.3 on a ring (r 15) facing in, with halos and warm ground pools. The ring skips the side where the
    T1 trunk stands, about 187° and 15 from C.
  - 2 `fs_lantern_string` 1.6 across the square.
- **Greenery:** 8 small `tree` 1.5-1.8 at r 40-64, and 8 `nt_bush_round` 1.3.
- **Props:** `fs_picnic_table` and `st_crates`.
- **Trunks.** T1 (16 from C) and T0, T6 and others come down out of the ceiling with root flares (6 root blocks). They are the
  visual link to the town above.
- **The ceiling.** Seen from below, the fog is a glowing pale blue-grey ceiling with big soft lobes. It meets
  `VillageBackdrop`, a ring at r 255 in the below look's distance-fog colour, so no horizontal view finds an edge
  (`design_check` 09, 10, 11, 14, 15).
- **The `below` look:** night (stars and moon off, because the ceiling hides the sky). exp 1.22, a cool hemi from the ceiling,
  warm lanterns. Mean luma 105-130.

## 3. Characters

| id | avatar | who | notes |
|---|---|---|---|
| `dan` | av2_daniel | Daniel, the narrator | glasses on every face (engine `glasses: true`), blue hoodie, 2.15 tall |
| `mia` | av2_sophie | Mia, 7 | the r8 hair fix (no strands through her chest when riding / lying), 1.92 |
| `mom` | av2_mom | Mom | **the yellow bracelet** on her LEFT wrist: `SET.bracelet('mom')` every frame she is on screen in lines 6-7 and 28-42 (`reset()` hides it). 2.56 |
| `dad` | av2_dad | Dad | hat and satchel hidden. Faces: worried, then `f_c_tears` / `closed` for the exhaustion, `sleep` at 38. 2.70 |
| `x1`-`x4` | av_crowd_02 / 10 / 12 / 22 | tree-town kids and adults (school, shop, party, line 4) | |
| `v1`-`v16` | av_crowd_00 01 03 04 05 06 07 08 09 11 13 14 15 16 17 18 | the villagers below: the catchers, people at their doors, the crowd round the square | `sets.js VILLAGERS` |

Daniel, Mom, Mia and Dad appear in both worlds. Nobody else crosses the fog, except villagers v1, v4, v7 and v10, whose shapes
make the hands field.

## 4. Props

| prop | source | use |
|---|---|---|
| **yellow bead bracelet** | NEW, `SET.bracelet(id, on)`: (sets pass r2) 15 beads (r 0.16 stud) that roll round the 1 x 1 arm block (a rounded square, every bead touching the arm, none in it) + a thin cord, two bright yellows, slightly self-lit, a child of the left arm joint at y -1.0 (the wrist; it follows every pose) | Mom in 6-7 and 28-42. It reads in a medium shot (`design_check` 14, 15). |
| loose bracelet | NEW, `SET.braceletLoose` (world, Mom's scale, hidden by default) | only if a shot wants the bracelet alone falling into the fog (7). The story says it went with her, so prefer it on her wrist. |
| breakable branch | NEW, `SET.crackBranch.snap(k)` | 5 (a branch cracks), 6 (Mom's branch, the same piece staged as the flashback branch), 10 |
| tree house fall | NEW, `SET.homeFall(k)` | 11 |
| rope bridges, decks, ladders, ropes | NEW, `kit.bridge / deck / ladder / rope` | the whole town |
| rain | s11 rain, `SET.rain` | 11-20 |
| the hands field | NEW, `SET.hands(k, rise)` | 16-17, 20 (from above) |
| houses | lake `house_a / b / c / d` | tree houses (0.75-0.8) and the village (1.0) |
| lanterns | lake `bt_lantern_post`, `fs_lantern_string` | decks, the village |
| school / shop / party | `cw_school`, `fs_bell_post`, `ho_shop`, `fs_stall`, `st_crates`, `ho_party`, `fs_picnic_table`, `fs_banner_pole` | line 4 |
| small trees, bushes | lake `tree`, `nt_bush_round` | the village |

All `ASSETS` in sets.js are loaded. `bridge.glb`, `bt_ladder`, `bt_rope_coil` and the `nt_*` trees are still listed. They were
not needed: kit bridges, ladders and ropes replace them, and they are free to drop.

## 5. Per line: what must be on screen, and what provides it

Looks: **tnight** (the town at night), **tday** (4-5), **tdusk** (the flashback 6-7 if wanted), **tstorm** (11-21 above the
fog), **below** (22-42).

| # | line | on screen | set / props / cast |
|---|---|---|---|
| 0 | In this town, we all live up in the trees. Nobody ever touches the ground. | THE HOOK: Daniel in frame 1 on the home porch, then the giant trunks, decks and bridges, and the fog sea below with no ground in sight | HomeDeck, house_c, bridges, trunks, fog; `dan` (+ Dad and Mia on the deck) |
| 1 | Because below us is the fog. And at night, the fog chants names. | the fog sea under the town at night, drifting, with trunks going into it; Daniel at the deck rail looking down | fog (tnight), HomeDeck rail |
| 2 | "Daniel... Daniel..." | the fog surface close and low, then Daniel's face as he hears his name | fog, `dan` (`f_c_worried_open`) |
| 3 | The rule: never fall. If you fall, you never come back. | a kid at a deck edge pulled back by a parent; or the drop from a bridge into the fog | a bridge or deck edge, `x1`-`x4` |
| 4 | So we do everything by climbing. School. Groceries. Even birthday parties. | (day) kids on bridges and ladders; School deck; Shop deck; Party deck | tday, SchoolDeck, ShopDeck, PartyDeck, `x1`-`x4`, `dan`, `mia` |
| 5 | And the branches here break. A lot. | the crack branch cracking under a kid's step | `SET.crackBranch.snap`, tday or tnight |
| 6 | Last spring, a branch snapped under my mom. | flashback: Mom on the crack branch, it snaps | crackBranch (snap 0.3 → 1), `mom` with the bracelet, tdusk |
| 7 | Her hand slipped out of mine. The yellow bracelet my sister Mia made her... gone into the fog. | Daniel lying on the branch stub reaching down; Mom hanging, then falling away with the yellow bracelet bright on her wrist; she sinks into the fog | crackBranch (snapped), fog, `mom` + bracelet, `dan` |
| 8 | Since then, it's just Dad, me, and Mia. | the three on the home deck at night, a gap where Mom stood | HomeDeck, `dad`, `dan`, `mia` |
| 9 | I'm Daniel. And Dad is always saving me. | Daniel to camera on the walk branch; Dad behind | walkBranch |
| 10 | When I slip, he grabs me. When a branch cracks, he's already there. | Daniel slips off the walk branch and Dad grabs his wrist; the crack branch cracks and Dad is there | walkBranch, crackBranch (snap 0.2), `SET.reach` |
| 11 | Then the big storm came, and our tree house cracked and fell. | rain; the tree house sags, tips and falls into the fog (**the shake candidate**) | `SET.homeFall`, `SET.rain`, tstorm |
| 12 | Dad carried Mia on his back and pulled me by the arm, branch to branch. | Dad with Mia on his back, pulling Daniel by the hand along a bridge, then down the rope ladder to the storm branch | `SET.piggy`, homeStorm bridge, ladderStorm, storm branch, rain |
| 13 | For three nights, he never slept. If he let go, we'd fall. | THE HANG on the storm branch: Daniel dangling over the fog from Dad's hand | `SET.hang`, rain, fog |
| 14 | On the third night, his arms were shaking. His eyes kept closing. | Dad's tired face, the arm trembling, his eyes closing | `SET.hang({ shake: 1, df })`, Dad's face timeline |
| 15 | And the fog was louder than ever. | the fog close under Daniel's feet, churning | fog, hang |
| 16 | "Daniel. Daniel. Jump." | fog under him; faint arms in it | `SET.hands(0.3)` |
| 17 | I looked down. Hands were reaching up out of the fog. Hundreds of them. | from above past Daniel's feet: the sea of raised arms | `SET.hands(1)`, the hang |
| 18 | Dad couldn't carry both of us anymore. | Dad's shaking arm; Mia on his back | hang |
| 19 | If I let go, he could hold Mia with both arms. He could finally rest. | Daniel looks up at Dad, decides | hang, `dan` face `f_c_brave` |
| 20 | So I told him, "Close your eyes, Dad." And I let go. | Dad's eyes close; Daniel's hand opens and he drops (**or the shake here**) | hang, then Daniel `fall` |
| 21 | I fell through the fog. Cold. Loud. Blind. | THE BIG VERTICAL CAMERA MOVE: falling with him into the fog, whiteout, out of the underside | the fall column, fog (tstorm, then below) |
| 22 | Then hands caught me. Dozens of them. | villagers' arms catching him in the square | `below`, CatchSquare, `v1`-`v16` |
| 23 | Soft. Warm. Real. | close: hands holding him, faces lit by lanterns; set down | village |
| 24 | Under the fog, there was a village. Lights. Houses. People. | THE MONEY SHOT: the fog ceiling above, the warm village below, trunks coming down out of the ceiling | the whole village, the ceiling |
| 25 | Everyone who ever fell. Alive. | the crowd round him, smiling | `v1`-`v16` |
| 26 | The fog wasn't below us. It was above them, and they couldn't climb back through it. | tilt up from the crowd to the ceiling; a trunk rising into it | ceiling, trunk T1 |
| 27 | So every night, they called our names and reached up, to tell us it was safe to jump. | villagers with arms up under the ceiling, calling: the hands from 17, seen from below | `v1`-`v16` `armsUp` |
| 28 | Then one hand held mine longer than the rest. | a villager's hand holds his; medium shot | `mom` (from behind / partly), `dan` |
| 29 | It had a yellow bracelet. | medium: the yellow bracelet on that wrist, big and bright | `SET.bracelet('mom')` |
| 30 | "Mom?" | Daniel's face, then Mom's | `dan`, `mom` |
| 31 | She'd been calling my name every single night. | Mom hugging Daniel | hug rig (STAGING) |
| 32 | Then I heard Dad above us, screaming my name. | up at the ceiling; above it Dad on the branch with Mia, screaming | ceiling; storm branch (tstorm) |
| 33 | He thought I was gone. He was climbing down after me, still holding Mia. | Dad climbing down the rope ladder with Mia on his back | ladderStorm, piggy + climb |
| 34 | So I yelled up through the fog, "DAD! JUMP!" | Daniel shouting up, hands round his mouth, the ceiling above | `dan` `f_c_scream` |
| 35 | He couldn't see us. He only heard my voice. | Dad on the ladder or branch end, looking down into the fog | storm branch, fog |
| 36 | And he jumped. | Dad (holding Mia) drops into the fog | Dad `fall` + Mia held |
| 37 | We caught him. Mom caught Mia. | the crowd catches Dad; Mom with Mia in her arms | catch rig, Mom + Mia hug |
| 38 | That night, Dad finally slept. | Dad asleep on a bench or the grass in the village, lantern-lit | `dad` lie + `sleep` face |
| 39 | Now Mia and Dad live down here with Mom. Forever. | the four together in the village, warm | village, the cast |
| 40 | And me? Every night, I stand under the fog with my hands up. | Daniel in the square with his arms up toward the ceiling | `dan` `armsUp` |
| 41 | Because somewhere up there, a kid is holding on too tight. | above the fog: a kid clinging on a branch at night (the town again) | any branch, `x1`/`x4` |
| 42 | "Jump. I'll catch you." | back to Daniel, arms up, looking into the lens | `dan` |

## 6. Tests (what works, what was fixed)

Every image was looked at, and crops were made of the contacts and faces. Final sheet: `docs/design12/design_check.jpg`
(views 00-20). Page errors were 0 on every run.

### (a) The tree kit's scale against the R6 cast, at night with lanterns
- **What works.**
  - The trunks read as giant: 11-15 across next to a 2.15 Daniel.
  - The decks are walkable (plank tops are exact y). `house_c` at 0.8 sits on HomeDeck, with a door taller than Dad. The rope
    bridges read.
  - Night: moon key, warm lanterns and lit windows; mean luma 94-133 above the fog.
- **Fixed during the test.**
  - The brick bark looked like brick chimneys, so it is now tall bark plates (`bark.jpg`).
  - The crack was a vertical stack of black wedges. It is now a thin zig-zag line across the top and down the sides.
  - The first catch square lay inside a trunk, so the village is now placed round `MAP.Catch` and every house is checked
    against the root flares.
- **The hang** needed three tries:
  - Dad standing: Daniel stood level with the branch.
  - Dad crouching: Daniel's body sat inside the branch face.
  - Dad lying prone along the branch: works. Daniel's torso is 0.23 clear, his feet are 2 below the branch top, and his wrist is
    held by Dad's hand, side by side, not through it.

### (b) The fog
- **From above:** a soft, bright billowing sea to the horizon, with the trunks fading into it (views 02, 08, 13).
- **The hands field:** dark raised arms coming up out of the fog round the branch (view 07). It reads as "hands reaching up".
  Some heads also show in the deepest troughs. Lowering the field further hides them, but too many arms then vanish.
- **From below, 3 angles:** low and wide up to the ceiling (09), medium in the crowd (10), and high across the square (11).
  A glowing pale blue-grey ceiling with big soft lobes, trunks rising into it, and the warm village under it. Luma 105-130.
- **Inside (12):** a whiteout with Daniel as a ghost.
- **Fixed during the test.**
  - Village lantern halos showed as white spots on the fog from above. They are now hidden when the lens is on the other side.
  - The ceiling was flat. Its underside now has lobes and contrast.

### (c) The bracelet on Mom's wrist in a medium shot
- In view 14 (Mom's left forearm raised, medium) the 12 yellow beads read clearly as a bracelet, and in 15 it is visible at her
  side. No finger close-up is needed.

### Not tested here
- The crowd catch (22, 37) and the Mom-Mia / Mom-Daniel hugs. Recipes are in STAGING, and they still need contact checks.
- Line 4's day look in detail (one wide only, view 04, luma 145).
- The tree-house fall in motion (one still, view 20).

## 7. Known limits / for the act authors

- **The village under the ceiling reads as a soft-lit night.** The ceiling is the brightest thing, so it can feel like an
  overcast dusk. If the user wants it darker, lower `below.exp` toward 1.1 and keep mean luma ≥ 65; the lanterns carry it.
- **Lenses must stay out of geometry.** The first pass put two lenses inside a trunk and one inside a branch.
  - Keep lenses more than r + 1 from a trunk axis, and outside branch boxes (half width 0.8-0.9, thickness 1.2-1.5 below
    the top).
  - In the village, keep lenses more than r × 1.6 + 2 from a trunk axis, because of the root flare and roots.
- The decks' gaps line up with the bridges. A new bridge needs a `gaps` entry on its deck.
- `SET.hands` is a cheat for views from above only. Never show it from below or from the side at fog level.


## 8. Sets / props / looks pass (r2)

Check views: `web/test/sets12.js` (one lens per set at the angles STAGING needs, placeholder staging):
`TEST=sets12 STILLS=<dir> SHOTS=0,...,26 FRAC=0.5 node src/render.js stills 540 960` (page errors 0). Views 8 and 11 also
work as clips (`TEST=sets12 T0=28.3 T1=31.2 node src/render_range.js ...`: the tree house falling; `T0=37.4 T1=40.1`: the fall
through the fog). Sheets (all looked at): `docs/sets12/set_sheet.jpg` (24 views, mean luma 69-175),
`docs/sets12/set_sheet_vs_lake.jpg` (next to the lake's frames), `homefall_clip.jpg`, `fall_clip.jpg`, `before.jpg` (the
design pass before r2, same lenses as design12).

What changed (web/story/kit12.js unless noted):

- **The fog** (FOG_GLSL): new uniforms sfF (far colour + distance: from above it melts into the horizon, from below into the
  backdrop), sfG / sfH (a warm glow of the village's lights on the ceiling round `MAP.Catch`, r 80; below only), wisps (thin
  veils drifting just over the top, `wi`), the underside's lobe contrast (`uc`), a soft haze 7 u under the ceiling (trunks and
  houses fade up into it instead of ending in a line). Per look in `ST.fogLook`: tnight is now a moonlit blue sea (it was
  white: it read as snow), tstorm grey-blue, below a deep blue ceiling (it was grey, then lilac).
- **Looks** (sets.js LOOKS): tnight / below move toward the lake night (bluer hemi / env fills, sat 1.12-1.14, con 1.07-1.08,
  bloomK 0.5-0.55); below exp 1.38 (mean luma >= 69 in every check view); the scene fog / VillageBackdrop colour now matches
  the ceiling's far colour (a dark blue horizon band, no grey wall). The world albedo desaturation is 0.88 (was 0.72).
  **tstorm** has its own sky (`SKIES.storm`: low heavy cloud, no moon, no stars; looks with `noMoon` hide the engine's moon).
- **`SET.flash(k)`** (sets.js): a lightning flash for one frame (k 0..1): the sky fill x(1 + 2.2k) and the storm fog lights up.
- **`SET.wind(k, { still })`**: the storm wind for one frame: every tree's leaf crown rocks (trees now have `T.crown`), the rope
  bridges swing about their end-to-end line (except the ones named in `still`, e.g. `['homeStorm']` when people stand on it),
  the hanging rope swings (`kit.rope` now has its origin at the top). Call it after `SET.homeFall` in the same frame.
- **`SET.homeFall(k, { bridges })`**: the bridges tied to the home deck (`SET.homeFallBridges` = homeSchool, homeShop, homeT5;
  not homeStorm, the family's escape) snap at the home end and swing down from their far end (0 -> 78 deg over k 0.25-0.85), so
  the falling deck never passes through a bridge. reset() restores them (they are in home()).
- **The crack branch**: the zig-zag crack lines show only while it cracks (k < 0.3; they floated in the air once it broke); pale
  fresh-wood caps on both broken faces from k 0.3.
- **Bark**: long vertical ridges of uneven width with deep furrows (the plates read as a brick chimney in the village), tile
  3.6 u round x 8 u up, a little lighter (0x7a5236); branches use the same bark along their length.
- **The hands field**: feet 27.0-27.5 (heads in the fog, the raised arms out of it); while `SET.hands` is on, the fog top is
  calmer (billows <= 0.9) and crisper (sfH.w), so every figure is half in it. From straight above they read as raised arms;
  at a low grazing angle use `SET.hands(k, 0.6)` (rise) or they are too faint (`docs/sets12`: tried arms-only figures too: they
  read as floating blocks, so whole figures were kept).
- **THE LOWER VILLAGE** (rebuilt round `MAP.Catch`, angles from +Z): cobble square r 17 (clear catch zone r 9).
  - Houses (lake, scale 1, facing the square): inner ring house_a -15 / house_b -55 / house_d -95 / house_c 78 / house_b 112
    (r 22.5-23); lanes house_c 5 / house_d -40 / house_a -75 / house_d 90 / house_a -150 (r 45-47). Every house and small tree is
    checked at build against every trunk's root reach (r x 2.15 + 1) and the catch zone; a conflict is a page warning
    ("VILLAGE ..."): none now. The T1 side (-171 deg, 15 u) and T6 (40 deg, 40 u) stay open: their trunks are the landmarks.
  - 7 `bt_lantern_post` 1.3 at r 11.5 (-105 .. 105 deg, every 35), facing in, with halos and ground pools (`MAP.VillagePosts`).
  - NEW `kit.lanternString(A, B, { n, sag })`: a sagging rope with warm self-lit paper lanterns (cream / orange / red-orange
    cylinders, dark caps, a red tassel), post to post round the square and from each post to the house behind it.
  - 10 small `tree`, 8 `nt_bush_round`, crates; `MAP.Picnic` / `MAP.PicnicRy` (picnic table at -20 deg, r 15: line 38),
    `MAP.VillageHome` (the front of house_a at -15 deg: line 39).
  - Good lenses (fov 85): the money shot from a lane between houses, e.g. `pol(-35, 18.5, 1.6)` looking at `pol(-35, -6, 9.5)`
    or `pol(95, 18, 1.6)`; high over the roofs `pol(60, 34, 9)`. `pol(22, 21, 1.5)` frames the trunk + lanterns. Never at r 20-28
    on a house angle (inside a house).
- **The bracelet**: see the props table (it was a loose hoop 2x the arm's width).

Not done here: no shots, no cast staging, no sound; the hang rig and the cast helpers are unchanged. The village crowd is the
cast part's (v1-v38).
