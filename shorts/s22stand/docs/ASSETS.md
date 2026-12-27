# #22 "We Sleep Standing Up" - ASSETS (design part, 2026-12-26)

Story: `docs/SCRIPT.md` (THE WORDS DO NOT CHANGE). Staging + layout + per-line beats: `docs/STAGING.md`. Engine: the s21push
fork (`docs/SETUP_22.md`), the root-cause safety layer + QA tool (`docs/QA_22.md`, `web/story/cast22.js`, `src/qa22.js`).
Design block-in: **`web/story/m22/town22.js`** (`town22(E)`, NOT yet wired into `sets.js`), proof test **`web/test/design22.js`**.

LIB = an existing asset in `assets/` (reused, maybe recoloured / scaled). NEW = modelled for #22 (bpy GLB `src/models/t22_*.py` ->
`assets/t22_*.glb`, or detailed three.js in `web/story/m22/`). Status: **BLOCK-IN** = built in town22.js at its final coordinates
and seen in a proof still (it may still be replaced by a GLB); **TODO(part)** = specified here, built by that part.
Parts: models (bpy GLBs), props (small props + their rigs), world (sets, dressing, looks), cast (dressing, faces, poses), acts.

## 0. Hard rules every asset obeys (BUG_AUDIT_19_21 + the user's #22 order "no buggy animations, or models")

- Real modelled pieces only (bevelled / rounded, textured); no bare primitives in a final frame; textured ground everywhere.
- Every walkable / lie-able surface is registered with `SET.addFloor(mesh)` (the bedroom floor, the square, the walks, the
  awning top, the rooftops the lens skims). Ground meshes carry polygonOffset (`SET.groundSafe22`); props sitting on a floor are
  lifted 1.5 cm (no z-fighting: #19 F04). Decals (the painted DOWN, the CLEAR YOUR DESK note) sit >= 1 cm proud + polygonOffset.
- Every moving / grabbing part has named nodes (below) so contacts can be MEASURED (QA `prop` / `float` / `sink` probes), and every
  state change is a weight eased over >= 0.25 s (`SET.ramp22`), never an `if (t > x)` switch.
- The Long Man's fingers are `qaProp`; the person a hand holds is whitelisted per frame (`SET.qaAllow22` / `qaHeldBy`), everyone
  else is flagged if a finger enters them.
- Daniel: glasses ALWAYS (cast12 `glasses: true` on every face), dark hair under every look.

## 1. The new #22 assets (contracts)

### 1.1 THE LONG MAN - `t22_longman.glb` (TODO(models): `src/models/t22_longman.py`; BLOCK-IN rig: `longMan22()` in town22.js)
- **Height 29.2 m** standing (head top). Houses here are `t17_house_*` at x 1.0 (ridge 8.4-9.5 m): he is 3.1-3.5 houses standing,
  and the low lenses + his lean sell "four houses tall" (line 1). Never shown next to a house at a flattering-to-the-house angle.
- Proportions (block-in, keep them in the GLB): legs 15.4 m (thigh 7.4, shin 7.2, foot 0.5 high x 2.6 long), pelvis 2.4 wide,
  spine 4.2 + chest 4.6 (chest 2.9 wide x 1.3 deep: THIN), neck 1.7 (0.62 thick), head 2.1 w x 3.0 h x 2.3 d (rounded box,
  radius 0.85: smooth, **NO face, no eyes, no mouth**). Arms **8.6 + 8.4 m** (0.62 / 0.54 thick): hanging, his fingertips reach
  ~2 m off the street ("the LONG man": the arm alone reaches an upstairs window while he stands almost upright). Hand: palm
  1.25 x 1.5 x 0.34; **four fingers of three joints 1.45 / 1.3 / 1.15 m** (x 0.88 for the outer two; 0.24 -> 0.18 thick) + a
  2-joint thumb. Very thin, blocky (bevelled boxes), R6-like.
- Material `LongManBlack`: albedo 0x07070a, roughness 0.94, no metal; a **faint blue fresnel rim** (0x6a86d8, k 0.55,
  view-dependent: he reads as a black cut-out with a thin cold edge against the night sky). The GLB keeps the material NAME; the
  rim shader is applied in three (the block-in's `onBeforeCompile` injection, copy it).
- **Node contract** (the block-in uses exactly these; the GLB must too, rest pose = standing, facing -z in three like the cast,
  every limb hanging along its joint's -y): `Root > Hips > Spine > Chest > Neck > Head`; `Chest > ShoulderL/R > UpperArmL/R >
  ForeArmL/R > HandL/R > F1a..F4a > F#b > F#c (+ a tip empty)` and `ThumbLa > ThumbLb` (R the same); `Hips > ThighL/R > ShinL/R >
  FootL/R`. Joint pivots at the segment tops.
- Rig API (block-in, pure in its arguments: the acts call it with word-keyed values): `SET.LM22.pose({ p, ry, drop, hip, spine,
  neck, head: [pitch, yaw], twist, legs: { L, R } (foot targets, 2-bone IK, knees forward), arms: { L|R: { at (wrist target, IK),
  pole, hand: { f (finger direction), n (palm normal) }, curl: [a, b, c], fingerK, spread, thumb } } })`; `poseHeadAt(o, target,
  feetRel)` (solves `drop` + root so the head centre lands on a point: the window look-in); `hand(s)`, `tips(s)`, `box()`, `reset()`.
- Motions the acts need (all pure functions of t, keyed on words; TODO(acts) on top of `pose`): **walk** (slow long strides,
  ~4.5 m stride, 1 stride / 1.6 s, a THUD per foot plant; the planted foot NEVER slides: foot targets are fixed per step, the
  hips travel), **lean-down** (hip 0.4-1.05 rad + knees bend via `drop`), **window reach** (wrist 4-5 m outside the glass,
  fingers straight `curl ~0.1`, the fingertips slide THROUGH the open window: the window glass is broken / open first, never a
  finger through solid glass or a wall), **grab** (curl 0.1 -> 1.5 over >= 0.35 s, the person posed inside the loop: measured
  clearance >= 5 cm, see 1.1a), **squeeze** (1.5 -> 1.7: the loop touches Mia's hips, never enters), **release** (curl -> 0.2
  over 0.3 s, fingers open outward), **one-finger tap** (F2 straight, the others curled 1.5; the tip touches the target point
  (Mia's window glass line 12, the Mayor's shoulder line 32) at ONE frame of zero speed (ease-in-out), a `tik`).
- 1.1b **Design result (r10)**: a 4-finger fist is ~1.5 m tall, taller than a kid's torso, and its knuckles cut her legs. The hold
  that measures clean is TWO fingers (index + middle, curl [1.45, 1.62, 1.45]) round her hips, ring + little almost straight
  (fingerK 0.1 / 0.16), thumb closed, her hips at the ring centre of the two fingers, her arms UP: finger surface to body box +0.016 m.
  Through a window (1.2 m wide, 0.74 high) only two fingers fit too: ring + little curled (fingerK 14 / 12 on curl 0.06-0.12),
  margin to the opening >= 0.10 m. `design22.js` holds both probes (`fingerClear`, `reachClear`): port them to `qa22`.
- 1.1a **The grab loop (measured, block-in)**: palm at the held person's back, fingers along the forearm's heading, palm normal
  toward the person; curls [1.5, 1.5, 1.5] make a loop of inner radius ~0.65 m centred at (f 0.85, n 0.8) from the wrist: Mia's
  torso centre goes THERE (+0.38 m up so the loop is round her hips and her chest + head stay above the fingers). Finger-to-torso
  minimum measured 0.65 m (r1, curls 1.3); the props/acts part re-measures with `SET.limbClash22`-style box tests per frame.

### 1.2 THE STANDING BOARDS - `SET.board22(o)` (BLOCK-IN, three.js in town22.js; TODO(props): finish or bpy `t22_boards.glb`)
- One board = a 0.08 m plank (wood texture `t21_wood_col.png`, two seam inlays), a **footrest ledge** (0.26 deep, its top
  `userData.footTop` = 0.14 above the floor), two iron wall brackets (the plank front is 0.14 off the wall), two iron legs, a
  **pillow block** behind the head (sized every frame to fill the gap plank -> back of the head), **leather straps with brass
  buckles**. Local frame: plank FRONT = z 0 (the sleeper's back touches it), y 0 = the floor, x 0 = the centre.
- Sizes from the measured cast (R6 is WIDE: torso + arms = 0.74 x height): Daniel h 2.24 / w 1.65 -> board 2.56 x 1.77;
  Mia 1.73 / 1.25 -> 2.09 x 1.37; Mom 2.71 / 1.88 -> 3.01 x 2.0; Dad 2.77 / 1.98 -> 3.07 x 2.1.
- Variants (`o`): `straps: 2` (chest + shins) / `3` (+ hips: TRIPLE STRAPS, line 9 on); `snapped` (chest strap torn, two ends
  hanging: line 11 Daniel; line 15 the friend's dad's board is GONE but its straps stay BUCKLED: TODO(props) a "buckled empty
  strap loop" on the bare brackets); `gold` (the Mayor's: gold metal leaf + red VELVET straps + a crest with a red gem: 5, 34);
  `kid` (Mia). Pillows: Daniel BLUE, Mia YELLOW, Mom / Dad white (SCRIPT.md).
- `SET.strapOn22(id, B, t, o)`: the sleeper solved ON the board: **feet on the footrest (gap 0.004 m measured), the torso's back on
  the plank (0.006 m measured)**, the straps rebuilt round the measured body (chest band over both arms, shins, + hips), each band
  2 cm in front of the body at its height, the side pieces back to the board edges. Declares `SET.qaState22(id, 'back', B)`.
- **Dog board** (line 3): a 0.5 x 1.25 board with a 0.3 footrest, the LIB `dog` asset x 0.62 strapped upright (back on the plank,
  two leather bands + buckles at the belly front): BLOCK-IN in the bedroom's back-right corner. TODO(cast/props): the grumpy
  face (brows down: a face decal on the dog's head) for line 3.
- **Hanging baby backpacks** (line 3): TODO(props) `t22_babypack.glb`: a padded canvas backpack (pastel) on a wall hook, a baby
  (R6 toddler `tod` from cast20, x 0.6) sitting in it, head + arms out, legs kicking (pure sine on t). Three in a row on a hook
  rail in the neighbour's nursery (line 3).

### 1.3 THE CARVED STONE - `stone22` (BLOCK-IN, three.js in town22.js; DONE as a design asset, see still c)
- At the square (0, 0, -6) facing +z (south), **tilted back 10 deg** (reads from the square AND from the flight above, line 26).
  Slab 3.4 w x 3.8 h x 0.9 d (rounded, concrete-stone texture) on a plinth 4.4 x 0.62 x 2.0 on a step 5.6 x 0.22 x 3.0.
- The FRONT: a canvas texture (stone grain, weathering, moss at the foot, a bevelled border) with the carving lit from above-left
  (dark groove + light lower lip) and a matching bump map: `AT NIGHT, / IF YOU LIE / [gap] , / THE LONG MAN / TAKES YOU` - the
  real carving, with the comma carved at the END of the blank gap line (so the painted version reads "IF YOU LIE DOWN, THE LONG
  MAN TAKES YOU" and the scraped one "AT NIGHT, IF YOU LIE, THE LONG MAN TAKES YOU", lines 0 / 31).
- **DOWN** = a separate decal (`stone22_DOWN`) 1.2 cm proud + polygonOffset: bright white paint, **rotated 4 deg**, a little too
  big, brush streaks, **a drip under the N** (+ a small one under the O). Variants by `SET.stone22({ paint, glow })`: `paint` 1
  fresh -> 0 scraped (a noise flake mask via alphaTest; the fallen white chips appear on the plinth when paint < 1: line 31);
  `glow` 0..1 (emissive: the moonlit "glowed white" of line 26; pair it with a cool spot on the stone).
- TODO(props): the Mayor's two servants' **white paint bucket + brush** (line 4: a tin bucket with a wire handle, white paint
  drips down its side, a wide brush with a white-tipped bristle block).

### 1.4 THE BEDROOM (night) - `bed22` (BLOCK-IN, three.js in town22.js; world part finishes the dressing)
- Separate interior at **world (300, 0, -2000)** (`SET.MAP.Bed22`, room-local `SET.bd(x, y, z)`). **7.6 w x 5.6 d x 3.4 h**; the
  back wall at z -2.8 faces +z; the lens side (z +2.8) is open (the 4th wall): `SET.qaRoomBox22` = the room + 1.2 m into the open
  side for the `cam-outside-room` probe.
- **THE WINDOW** centred on the back wall: opening x -0.75..0.75, **SILL top y 1.45** (a deep visible ledge 0.3 deep), head y 2.75,
  jambs, mullion + transom, a glass pane `bed22_glass` (TODO(props): the shatter set for line 20: the pane + muntins fly INWARD as
  shards, `t17_shards` LIB is a start), short tied-back curtains INSIDE the opening (never in front of a board), brass tie-backs,
  a rod. The sill height puts both strapped kids' heads INSIDE the window band (Daniel's eyes ~2.0, Mia's ~1.55: line 13's
  "the boards hold us right there") and the floor far below it (17-20).
- Boards: **Daniel x -1.75 (blue pillow), Mia x +1.6 (yellow)** on the back wall either side of the window; **Mom z -1.0 and Dad
  z +1.3** on the LEFT wall (x -3.8, facing +x); the dog board in the back-right corner (x 3.35). Floor: planks (engine `planks()`),
  a navy rug, wallpaper (pale blue stripes + dots), skirting + crown trims, a toy box, a shelf with books, a picture.
- Outside the window: seven LIB houses 3.9 m below the room floor (we are upstairs), pines, a cobble road, grass, the moon sky.
- Lights: look `fbed22` (test-defined; TODO(world): move into sets.js LOOKS as `fbed`): a cool moon key from the lens side (faces
  lit), low blue hemi, no image fill; + `T22.moonS` (a cool spot through the window onto the floor: the moon shaft) + a soft
  blue room fill near the ceiling. Measured luma 108 (design r10 still a) with the faces readable.
- Ending variant (34-36): TODO(world/props): the boards gone (bare brackets / holes), **two real beds** (LIB `bed` x2, duvets
  `gd_duvet` style) along the back wall where the boards were, the same lens as line 6. Through the window: the Long Man's legs
  walk past (line 35).

### 1.5 THE TOWN (BLOCK-IN, town22.js) - see STAGING "1. Layout" for every coordinate
- Ground: grass disc (r 420, `grass_col`), the cobbled SQUARE (x -22..22, z -24..18), the cobbled MAIN STREET (x -5..5,
  z 20..170), concrete walks (x +-5..+-7.5, y 0.12, kerbs), a walk along the north row; far hills.
- Houses: LIB `t17_house_a..d` (x 1.0, pastel `Wall` recolours) in the north row (THE SEVEN), the west / east street rows, two
  back rows, a row behind the north row (density from the flight). `t17_house_e` = THE FAMILY HOUSE (west row z 62; its
  `BedSash` = the kids' window, `SET.MAP.FamWin22` measured (-12.4, 4.0, 63.6) town-local). Window glass registered with the
  engine's night glow (`E.windowMats`).
- **The bakery**: LIB `t17_bakery` x 1.3 at (31, 0, -4) facing -x (onto the square). Its striped **awning** measured: x 24.7-26.3,
  y 3.21-4.18, z -7.6..-2.7 (town-local): only 1.6 m deep. TODO(props): `t22_awning` = a DEEPER (2.6 m) striped canvas awning on
  iron arms over the shop front (same stripes), a soft dent shape key for the BOING (line 30), a flour sack below it.
- The town hall (LIB `townhall` x 1.2) on the west side, lamps (`st_lamp_classic`), benches, the well (`t17_well`), oaks / pines /
  bushes round the square and along the street.
- **The Mayor's stall** (BLOCK-IN): a striped canopy stall at (11, 0, 3) facing -x, the painted sign **BOARDS FOR SALE**, a plain
  board, a TRIPLE-strap board, the **GOLD board** on display; **the crate** LIB `t21_crate` x 1.2 at (-6.5, 0, -2.5) + LIB
  `t21_megaphone`. TODO(props): the **TRIPLE STRAPS** banner (line 9: a cloth banner that unrolls from the stall canopy, eased),
  a **+EXTRA** tag on the double board, the queue's coins.

### 1.6 WINDOW ROOM INSERTS (TODO(world)) - the exterior window shots (0, 8, 14, 15)
- The LIB houses are closed shells: a person "inside the window" needs a small lit room box behind the glass. `t22_winroom` (or
  three.js): a 3 x 2.6 x 2.5 box room (wallpaper, a ceiling lamp OFF + the moon, a board on the back wall 1.2 m behind the glass,
  the sleeper strapped on it) inserted behind a chosen house window, the house's own glass made `bed22`-style transparent (or
  removed when "the glass exploded"). Used for: the hook (line 0, west row z 47), the bakery's upstairs window (8), the friend's
  window (14: his dad leaning OUT over the sill), the smashed window (15, exterior). The lens must never see past the insert's
  walls (QA `cam-outside-room` does not cover inserts: check by eye at 3 frames per shot).

## 2. Characters (cast part: TODO(cast) unless noted)

| who | base (LIB) | #22 additions |
|---|---|---|
| Daniel (12, narrator) | `dan` av2_daniel (cast21 layer: glasses on every face, blue hoodie, jeans, red sneakers, dark hair) | pyjama shorts under the hoodie at night (16-36; optional: the hoodie is the read); faces: closed (asleep on the board), worried, scared, brave, the honest scream (28: mouth open, brows up), happy. **Glasses ALWAYS**. |
| Mia (7) | `mia` av2_sophie x 0.76 (yellow outfit, two pigtails, cast17/miaHair fix) | **stuffed bunny** (`t22_bunny`, props: a grey-white plush, held under one arm in 6, 10, 17, 35); faces: closed, **trembling** (10: a sine shake of the whole body 6 Hz 1 cm + the board rattle), **wide-open eyes "Yep"** (19: huge round eyes + a tiny smile), the forced smile with tears (23), **ugly crying** (29: both hands over the face: hands target the face front + 0.08 m, free:true + checked at 0.25x), happy (35-36). |
| Mom, Dad | `mom` (cast21 green cardigan + bun), `dad` (brown beard, plaid) | asleep upright on their boards (closed faces, Dad's snore = a 0.3 Hz chest rise), background only. Never taken. Dad holds the green bread at arm's length (7). |
| the Mayor | `mayor` (cast20: top hat, red sash, grey moustache, cast21 megaphone) | his **GOLD board** (5, 34 on the bonfire top), **nightcap** + dressing gown (32-33: TODO(cast) a red striped cone cap replacing the top hat), shrieking hands-up (33), a snapped strap in hand (9). |
| the baker | `baker` (cast15 lunchlady: white jacket + toque) | **flour on the face** (white face decal smudges), the **green fuzzy bread** (props `t22_bread_green`: a bright green loaf with a fuzz shell + 6 fly particles circling, pure in t), strapped to his board in the upstairs bakery window (8): the hat floats down (props: a toque falling on an eased spiral). |
| the friend's dad | a crowd extra (cast19 `tman` or cast20 `v29`; TODO(cast) pick + dress) | **loosened tie**, big grin, thumbs up, **the CLEAR YOUR DESK box** under his arm (props `t22_desk_box`: a cardboard box, a potted plant + a stapler sticking out, a white note **CLEAR YOUR DESK** in big black letters, PIL / canvas, readable at 540 px when the box fills >= 12 % of the frame width). |
| the friend | a kid extra (cast20 `k1`) | optional, in the window behind his dad (14). |
| the servants (4) | two crowd extras in waistcoats | a brush + the WHITE PAINT BUCKET (props). |
| townsfolk | cast14 TOWN + VILLAGERS v0-v35, cast17-21 extras | strapped on boards in their windows (22: "the town watched from their boards"), the queue (9), the crowd (16), the bonfire (34). |

## 3. Per line: what provides each set / prop / character

Legend: **N** = NEW (this design or a TODO part), the rest LIB. Looks: `fnight` (moon), `fbed` (night bedroom), `fdawn`
(pre-dawn / sunrise), `fday`, `fdusk`, `fflight` (the high night flight, exposure down).

| line | set | props | characters | look |
|---|---|---|---|---|
| 0 | MAIN STREET at night, a neighbour's upstairs window (west row z 47) | **N** Long Man (reach), **N** a board + sleeper seen through the glass, lamps | an extra strapped on his board (pulled out at the end of the line) | fnight |
| 1 | the same street / a window frame close; the moon | **N** Long Man fingers + head against the moon | - | fnight |
| 2 | a neighbour's bedroom (the **N** bedroom redressed: other wallpaper, three boards) | **N** boards x3 | an extra family (Dad snoring) | fbed |
| 3 | the family bedroom corner (dog board) + a neighbour's nursery | **N** dog board (+ LIB dog), **N** baby backpacks x3 on hooks | LIB dog, cast20 `tod` babies x3 | fbed |
| 4 | THE SQUARE by day | **N** STONE (paint 1), **N** paint bucket + brush | two servants | fday |
| 5 | the square, THE STALL | **N** stall, plain / triple / **GOLD** boards, BOARDS FOR SALE | the Mayor patting the gold board | fday |
| 6 | **N** THE BEDROOM | **N** boards (Daniel blue, Mia yellow) | Daniel + Mia strapped (Daniel looks to the lens) | fbed |
| 7 | the family's front door at dusk (west row z 62, the porch of `t17_house_e`) | **N** green bread + flies | the baker, Dad (+ Daniel, Mia behind) | fdusk |
| 8 | the bakery's upstairs window at night | **N** Long Man hand, a board, the falling toque | the baker strapped | fnight |
| 9 | the square, morning | snapped strap, **N** TRIPLE STRAPS banner, the stall | the Mayor, a queue of 6 extras | fday |
| 10 | THE BEDROOM, late night | boards (Mia's rattles) | Mia trembling, Daniel | fbed (deep blue) |
| 11 | THE BEDROOM | Daniel's **snapped** strap | Daniel falls flat (`SET.lieFlat`), eyes wide | fbed |
| 12 | THE BEDROOM floor POV out of the window | the Long Man's LEGS walking past (outside), ONE fingertip taps Mia's window glass | Daniel on the floor, Mia on her board | fdawn (the orange flood) |
| 13 | THE BEDROOM, the "diagram" lens | (none new) | Daniel on the floor looking up at the boards | fbed |
| 14 | the FRIEND's window at night (east row z 92) | **N** CLEAR YOUR DESK box | the friend's dad leaning out, grinning | fnight |
| 15 | the friend's bedroom (the bedroom redressed) | smashed window, board GONE, **N** buckled empty straps swinging | - | fbed |
| 16 | the square by day -> THE SEVEN windows | crate + megaphone | the Mayor, a crowd of 10 | fday |
| 17 | THE BEDROOM | boards (straps open) | Daniel unbuckles Mia; both lie flat under the window; Mom + Dad asleep upright behind | fbed |
| 18 | THE BEDROOM, floor POV | the Long Man's HEAD outside the glass (`poseHeadAt`) | Daniel + Mia lying | fbed |
| 19 | THE BEDROOM floor close | - | Mia lying, eyes wide open | fbed |
| 20 | THE BEDROOM | **N** the glass shatter, the Long Man's fingers through the window | Mia grabbed off the floor; Daniel untouched beside her | fbed |
| 21 | the window -> the street -> above the rooftops | Long Man arm + hand | Mia in the loop, Daniel holding her ankle | fnight -> fflight |
| 22 | ABOVE THE TOWN, wide | Long Man arm | the kids dangling; townsfolk on boards in lit windows below | fflight |
| 23 | the hand close | - | Mia's forced smile with tears | fflight |
| 24 | the hand close | the squeeze (curl 1.5 -> 1.7) | Daniel's hands slipping down the ankle (eased 0.15 m) | fflight |
| 25 | flashback 0.5 s: THE BEDROOM floor -> Daniel's face in the air | - | Daniel | fbed -> fflight |
| 26 | Daniel's POV straight down at the square | **N** STONE (glow 1 + a cool spot) | - | fflight |
| 27 | 0.3 s flash cuts (bread / box / Mia shaking / "I'm fine") -> Daniel's glasses close with the stone reflected | the props of 7, 14, 10, 23 | Daniel | mixed |
| 28 | the hand close, Daniel screaming up | - | Daniel, Mia | fflight |
| 29 | Mia close | - | Mia sobbing, hands over her face | fflight |
| 30 | the drop -> **N** the bakery AWNING (deeper) -> a flour sack | **N** awning dent, flour sack | Daniel hugging Mia mid-air, the landing | fnight |
| 31 | THE SQUARE before sunrise | **N** STONE scraped (paint 1 -> 0.25), chips | Daniel scratching with his thumbnail | fdawn |
| 32 | the square by the stone | the black finger (tap) | the Mayor in a nightcap, yawning | fdawn |
| 33 | the same | the finger slides back into the dark | the Mayor shrieking, hands up | fdawn |
| 34 | THE SQUARE at night: **N** BONFIRE of boards (gold on top) -> THE BEDROOM with two beds | **N** bonfire (boards stacked, flames: SET.billboards fire puffs + a warm flicker light, pure in t), LIB beds | the town round the fire, the dog running circles | fnight (+ fire light) -> fbed |
| 35 | THE BEDROOM with beds | the Long Man's legs walking past outside | Mia + Daniel under the covers whispering | fbed |
| 36 | THE BEDROOM, overhead | beds | both asleep lying flat, smiling | fbed |

## 4. Still to build (summary)
- models: `t22_longman.glb` (the block-in's proportions + node contract), optionally `t22_boards.glb` (if the three.js board is
  not kept), `t22_awning.glb`, `t22_bed` (or LIB `bed`), `t22_bonfire.glb` (stacked charred boards).
- props: green bread + flies, CLEAR YOUR DESK box, paint bucket + brush, TRIPLE STRAPS banner, +EXTRA tag, baby backpacks, the
  bunny, the falling toque, the window shatter, the buckled empty straps, the flour sack, the bonfire fire.
- world: wire `town22(E)` into sets.js (remove the STUB), the looks (`fbed`, `fflight`, the real `fdawn` sunrise flood + the
  orange window light of line 12, the bonfire light), the neighbour / friend bedroom redresses, the ending bedroom with beds,
  the townsfolk on boards in the windows (22), square dressing (crowd spots, flower beds).
- cast: see section 2.
