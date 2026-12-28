# #21 "Never Stop Pushing" - ASSETS (design part, 2026-12-26)

Story: `docs/SCRIPT.md` (THE WORDS DO NOT CHANGE). Staging + layout: `docs/STAGING.md`. Engine: the s20door fork.
LIB = an existing asset in `assets/` (reused, maybe recoloured / scaled). NEW = modelled for #21 (bpy GLB under
`src/models/t21_*.py`, or detailed three.js in `web/story/m21/`). Owner = the part that builds / finishes it.

Status key: **DONE** = built and seen in a proof still (design part). **TODO(part)** = specified here, built by that part.

## 1. The new #21 assets (contracts)

### t21_king_a.glb / t21_king_b.glb - THE LEANERS (DONE, `src/models/t21_king.py`)
- Run: `python3 src/models/t21_king.py` (bpy 5.3; also writes the vertex facts to `design/king_verts.json` in scratch).
  a = bearded (10150 tris), b = clean-shaven (9526 tris). Twins, not clones.
- Units: metres, unscaled in-engine (`HS` = 1.3 is the human scale factor of the cast, NOT applied to the kings).
  **Total height 87.57 m** (crown tip) = ~40x a 2.2 m R6 adult. Robe hem 52 m wide x 30.6 m deep at the base.
- **ORIGIN = THE PIVOT = the hem's FRONT-BOTTOM EDGE** (centre of it). The model faces +Z (glTF), so in three: x = the king's
  LEFT, y up, z FORWARD. The robe front is ONE flat vertical plane at z = -0.6 behind the pivot (flare goes only sideways and into
  a back train), so a tip about the front edge never pushes stone through the street (domino physics).
- Parts (glTF node names, each a separate mesh so the act part can animate / detach them):
  - `Body` = ONE joined mesh: robe (frustum + hem bands + pleats), belt, torso, V collar, mantle, neck; `Head` (brow, nose,
    CLOSED carved lids with curved lash lines, mouth groove, ears, hair; a: beard + moustache + sideburns, b: a chin).
  - `Crown` (solid band 16.9 m square, rims, 5 cone points + balls, the bezel) and **`Jewel`** (8-sided red gem, a separate node;
    its origin is the bezel top (0, -0.35, 80.3) Blender, so it can hinge or be detached).
  - Arms: `Arm{L,R}` (shoulder + upper arm, from (+-21.5, 8.6, 58) Blender) > **`Elbow{L,R}`** (the elbow CAP, separate) >
    `Fore{L,R}` (45 deg forward) > `Hand{L,R}` (wrist at (+-21.5, -2.36, 33.04)) > `Fing{L,R}0-3` > **`Tip{L,R}0-3`** (separate
    fingertip boxes) + `Thumb{L,R}`.
  - Empties: `CrownTip` (0, 0.625, 87.57), `JewelC`, `Chest` (0, 0.6, 44), `HemFront`, `TrainBack` (0, 30.6, 0).
- Materials: `KingMarble` (polished grey-white with a numpy vein texture, UV box-projected 1/9 m; veins darkened this pass so
  they read at 540 px), `KingCarve` (the lid / mouth lines), `KingGold` (metallic crown), `KingJewel` (red).
  No moss, no cracks, no glow, no open eyes.
- Facts the story uses (vertex-measured, pivots at x = +-X0, **X0 = 66.82**; both kings the same angle):

  | angle | crown gap | crown tip y | lowest crown/jewel y | story |
  |---|---|---|---|---|
  | 25 | 60.05 m | 79.6 | 68.9 | start (lines 0-12) |
  | 30 | 46.55 | 76.2 | 65.7 | notch one (13) |
  | 35 | 33.70 | 72.1 | 62.0 | notch two (17) |
  | 40 | 21.59 | 67.5 | 57.9 | notch three (20) |
  | 50 | **0.01** (balls touch at (0, 56.3, 0)) | 56.8 | 48.4 | the MEET (30-36) |

  The crowns stay >= 36 m above the 12.3 m roofs at every notch (the SCRIPT's rule). Verified in-engine: the closest
  KingGold vertex pair at 50 deg is 0.01 m apart (touching, not interpenetrating; `design21.js` logs `CROWN`).
- Continuity damage is done by DETACHING nodes (no extra GLB): king a `TipR3` missing from the start (it lies at Mr. Gary's),
  king a `TipL3` (notch one), king b `ElbowL` (notch two), king a `Jewel` (notch three).
  TODO(props): a broken-stone face on the stubs left behind (now the detach leaves the plain box face of the finger / arm).

### t21_pole_cap.glb / t21_pole_butt.glb (DONE, `src/models/t21_props.py`)
- The SHAFT is a three.js cylinder (r 0.38 butt -> 0.43, wood-grain `textures/t21_wood_col.png`), rebuilt per frame between the
  butt and the tip, so it never pierces the stone: `SET.aimPoles21()` in `street21.js`.
- `t21_pole_cap`: the iron CAP / shoe that sits ON the robe (+Y = along the pole, the base face flat on the stone, pulled back by
  0.75 tan(angle to the normal) so the rim touches and never cuts in). `t21_pole_butt`: `PoleBand` (iron band) + `Chock` (the
  wooden wedge the butt sits in, on the front walk). TODO(props): split the cap into a shoe + sleeve if a close-up needs it.
- Split version (lines 16, 19, 24, 25): TODO(props) `t21_pole_split` = two halves with a jagged break + splinter particles.

### t21_swing.glb / t21_swing_crushed.glb (DONE)
- A-frame swing set 3.9 m wide x 2.95 m tall (`Frame`, `SwingA`, `SwingB` swing about the top bar), wood texture, red seats.
  The crushed twin: the frame folded flat under a stone imprint. Placed at `LAYOUT21.backyard` (x -52.8, z -24.9) = exactly
  under king a's `TipL3` at 30 deg. TODO(props): the brace length 1.68 (now 1.9: pokes 0.1 m past the leg, invisible at 540).

### t21_book_red.glb / t21_book_yellow.glb (DONE)
- Paperback open FACE-DOWN: `CoverL`, `CoverR`, `Spine`; each half at 38 deg from the table so it stands like a tiny roof (the
  same apex angle as the kings' A-frame at the meet: 90 - 50 = 40 deg, read as the same silhouette). Red = Daniel, yellow
  (smaller, picture book) = Mia. Origin at the table contact (the page edges rest on y 0).

### NEW, TODO (specified here, built by the named part)

| asset | what | lines | owner |
|---|---|---|---|
| `t21_pancake` | Mr. Gary's house flattened: the roof slab lying flat on the ground (0.6 m thick), squeezed-out walls, a door + window sticking out sideways, the old fallen king fingertip (king a's `TipR3` copy, 3 x 3 x 5 m) resting beside it at `MAP.OldTip`; broken pole lying across | 1, 33 | props |
| `t21_mailbox_big` | (or `st_postbox` x1.7 + a cut SLOT large enough for Gary's head + arm: a hole mesh, no clipping) | 1, 33 | props |
| `t21_house_crushed` x2 | t17_house variants with the roof dented / shingles stripped (the robe scrape, 18) and the top floor crushed (40 deg) | 18, 21 | props |
| `t21_bakery_flat` | t17_bakery flattened sideways under king b's elbow cap (the striped awning torn, the brick oven intact, loaves) | 17 | props |
| `t21_chimney` | Grandma's chimney as a separate brick stack + 12 brick chunks (falls in line 20); a stub variant | 20 | props |
| `t21_flagpole` | the church flagpole as a POLE: shaft + cloth flag (sim-free, waving by a pure sin of t) + bell rope wrapped round the join | 18 | props |
| `t21_crate` + megaphone | the Mayor's wooden crate (on `MAP.Crate`, the town hall steps) and his megaphone (cone + handle) | 19, 25, 32 | props |
| `t21_kitchen` | the family kitchen: table (LIB `bt2_kitchen_table`), counter + sink (LIB `bt2_kitchen_counter`), a WINDOWSILL over the sink, stove, cups / plates / fruit bowl / apple (as separate pieces that topple, pure in t), a framed ancestor portrait | 5-7, 14, 21, 26-27, 34 | sets |
| classroom | desks facing the windows, a pole through each window (the glass with a hole), report card "PUSHING: C" (in-world text) | 8 | sets |
| birthday | a cake with candles (pushable), a shelf trophy "STRONGEST SHOULDERS, 3 YEARS RUNNING" (in-world text; LIB `t18_trophies` re-labelled) | 8 | props |
| hail | white ice pellets (instanced, bouncing on roofs, pure in t) + wet poles (darker, glossy) | 16 | fx |
| dust + pebbles | pebble rain on every notch (instanced boxes, roof bounces), constant dust trickle from shoulders/chins until line 32, the ring of dust at the BONK | 0-30 | fx |
| sunbeams + rain off the robes | line 32-33: god rays slanting in UNDER the A-frame sides, rain sheeting off the robes (the street stays dry) | 32-33 | fx |

## 2. Per set / per line

| set | contents (LIB unless NEW) | lines |
|---|---|---|
| MAIN STREET (`web/story/m21/street21.js`, block-in DONE) | cobble road + concrete walks + grass (textured floors); houses `t17_house_a..e` (pastel recolours), `t17_bakery`, `t12_shop` (BARBER: add a striped pole sign, TODO props), `t12_school`, `t17_church`, `townhall` x1.3; `st_lamp_classic`, `st_picket_fence`, `st_hydrant`, `t17_car_a..c`, `nt_oak/oak2/pine_tall/bush_round` belts, far hills; the two king PLAZAS (setts + borders); NEW kings, poles, haze, zenith cap | 0-3, 10, 16-20, 24-25, 28-33, 35-36 |
| MR. GARY's lot (south row, king a's end) | NEW `t21_pancake` + the fallen fingertip; `st_postbox` x1.7 (blue) at `MAP.Mailbox` | 1, 33 |
| FAMILY HOUSE (north row x -40.5) | `t17_house_e` (green), porch, the family pole (u 56 = king a's left shoulder); kitchen NEW interior | 4-7, 11-12, 14-15, 21-23, 26-27, 34 |
| BACKYARD = the family GARDEN (north row x -53.5, open lot) | lawn, picket fence, `nt_oak2`, bushes, NEW `t21_swing` / `t21_swing_crushed`; the house's west wall + kitchen window behind | 11-13 |
| SCHOOL CLASSROOM | interior NEW (sets) on the `t12_school` lot | 8 |
| night street / Grandma | `cl_walker` (tennis balls TODO props), GRANDMA lot (south row x -14.5) | 9, 20 |
| SUNLIT MAIN STREET + night final | the same set, `SET.sky21({ haze: 0 })`, look `fsun` / `fnight` + window lights | 32-36 |

## 3. Characters (R6, cast part)

| who | base (LIB) | must-haves |
|---|---|---|
| Daniel | `av2_daniel` (cast20 layer) | GLASSES ALWAYS, DARK hair under every look, blue hoodie, jeans, sneakers, the red book |
| Mia | cast19/20 girl | yellow outfit, two pigtails, the yellow book |
| Mom | `av2_mom` | GREEN cardigan (recolour), bun, wooden spoon |
| Dad | cast `dad` | brown beard, PLAID shirt, big shoulders (seen in the proofs: plaid reads) |
| Mr. Gary | crowd avatar | bald, brown cardigan, slippers (head + arm out of the mailbox slot) |
| the Mayor | crowd avatar | top hat, red sash (LIB `t17_sash`), megaphone |
| Grandma, baker, bride + groom, teacher, birthday kid, crowd | crowd avatars v3-v30 | the PUSH POSE: `SET.pushBar(id, grip, fwd, t, {axis, lean ~30, gy})` with the grip ON the pole shaft |

## 4. Not built by the design part
Everything marked TODO above; the split poles; the kitchen + classroom interiors; the hail / dust / pebble / sunbeam FX; Daniel's
glasses + hair check under the new `fdusk` (cast part: not yet seen in a #21 still at face size).
