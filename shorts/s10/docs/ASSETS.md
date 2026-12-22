# s10 "THE LAST STREET": asset plan (design step)

Story: `stories/r5/q_1/SCRIPT.md` (copied into this project as `lines.json` / `pauses.json`, 39 lines; the words do not change).
`#` below is SCRIPT.md's 1-based line number and `i` the 0-based index the engine uses (`i = # - 1`). Acts (stub split, keep it):
act1 = i 0-11 (the rules and the lore), act2 = i 12-16 (home, then midnight), act3 = i 17-38 (the twelve chimes).
Style law: `refs/r8/STYLE_REF8.md` sections 2-3 as #8 implemented it (`docs/ENGINE_R8.md`, `LENS_R8.md`, `LOOK_R8.md`,
`QA_STYLE_R8.md`): fov 85, median head 8-10 %, bright soft desaturated light, night lifted (every frame mean luma >= 65),
**no 2D overlays / cards / diagrams** (everything that explains a rule is a thing in the world), no vignette, no motion blur.
Staging per line (poses, contacts, clearances): `docs/STAGING.md`.

New s10 models: Blender bpy scripts `src/models/ch_*.py` (prefix **ch_** = chess; no `ch_*` name exists anywhere yet), built on
`gdkit.py` (s8) -> `cwkit.py` -> `bt2kit.py` (all already in `src/models/`). They export **real files**
`/home/user/j/shorts/s10/assets/ch_*.glb`. Run them as s8 did: `python3 src/models/ch_<x>.py` (bpy is importable by python3).

> **Symlink trap (as s8):** most names in `assets/` are symlinks into lake / boat2 / s7 / s8 (`ls -la assets | grep -c -- '->'`
> = 335). Never export or write under an existing name. Export only new `ch_*` names. Changes to an existing model (sign text,
> hidden nodes, recolours) are done **in code** (material / canvas swap, `visible = false`) in `web/story/sets.js`. Derived
> avatars (if any) go in a new real folder `assets/rbx10/` (gitignored), never into `assets/rbx` / `assets/rbx7` (symlinks).

---------------------------------------------------------------------------------------------------------------------

## 0. Verdict in one screen

* **The world is one set: the board town at the origin** (section 1.2). Everything except the living room happens on it.
  It must carry the rules by itself, because clarity is this story's weak point (cold listeners 7/10):
  - eight streets = eight rows of big black-and-white squares (12 x 12 u each), with a **huge street sign at both ends of
    every street** (1ST ST ... 8TH ST) and the street's number **painted big on the road** at both ends (readable from the
    aerials);
  - **First Street = a row of grown-up houses** (the back row), **Second Street is empty except Mia** at midnight (she is the
    only new six-year-old: she reads instantly as "the newest kid on Second");
  - a **"no going back" traffic sign** (red circle, a back-arrow struck through) on every street-sign post: the pawn rule as a
    world object (replaces the script's "big red X arrow" overlay, which is a 2D card and is not allowed);
  - **the Crown Gate** past Eighth with four piece medallions (Queen, Rook, Bishop, Knight; Knight smallest, on the right);
  - **the Fog's side**: past a low stone balustrade the board continues as **grey, faded squares into a grey cloud bank with
    two faint glowing eyes**; the Fog's stone pawns stand in a row there like the other army. Town (white side) versus Fog (grey
    side) is a chess game you can see in one aerial;
  - the **clock tower** with a **ring of 12 chime lamps** round its face that light one per DONG: the countdown is in the world;
  - the **knight's L** is a **glowing dotted path drawn on the squares** (start square, two squares straight back, one sideways,
    landing square outlined in gold) and **Daniel's flight follows the L in the air** (straight back over the building, then a
    hook sideways into the landing square), so the jump itself draws an L. The dots stay faint after each jump, so by line 39
    the aerial shows the whole zig-zag 8 -> 6 -> 4 -> 2 and back to 4.
* **Reuse as is (proven, textured, lake/s7 style):** `house_a..d` (First Street + the side streets, scale 0.9),
  `ho_shop` (= the bakery: `ShopSign` canvas swapped to BAKERY in code), `cw_clock_tower` (scale 1.3; `ClockFace` canvas swapped,
  hand nodes exist), `st_lamp_classic` (one per open square), `st_cobble_path` (its cobble look for the ring roads; the board
  builds its own tiles), `nt_*` trees, `st_hedge`, `st_picket_fence`, `st_bench_park`, `fs_lantern_string` (New Year's lights on
  the ring roads and the Gate dais), `gd_living_room` + `gd_couch` (hide `KnitThrow`) + `gd_coffee_table` + `gd_tv_stand` +
  `in_rug` + `in_lamp_floor` + `in_bookshelf_full` + `in_plant_pot` + `curtain` + `frame`, `gd_pillow` (recoloured as the
  floor cushion Daniel hops), cast `av2_daniel`, `av2_sophie`, `av2_mom`, `av2_dad`, `av2_friend` (= Kyle), `av_crowd_*`.
* **Do not use:** every `bt_*` / `kv3_*` / `gt_*` (kit_v3 toy models), raw `assets/rbx/m_*`, `cw_storm_cloud` (s7's claw cloud
  with a coin slot and glow ring: wrong story), `cw_cloud_inside`, `cl_square_clock` (it carries s7's claw arm with fingers),
  `ho_clock_wall` (67k tris, indoor), `cw_school` as is (26.6 x 18.9 u: two squares wide and too deep for a 12 u square; see 5.8),
  `gd_upstairs`, the plush guards, the black water (s8 story props), `gd_hands` (no hand close-ups in this story).
* **The big gaps, in build order (section 7):** (1) `ch_board` (the board, ring roads, painted street numbers, the Fog's grey
  board) + `ch_street_sign`; (2) `ch_stone_pawn`; (3) the kid headwear `ch_pawn_hat`, `ch_queen_crown`, `ch_knight_head`;
  (4) `ch_crown_gate` (+ dais and balustrade); (5) `ch_fog`; (6) `ch_chime_ring` for the clock tower; (7) `ch_school`;
  (8) `ch_chess_clock` (lore monument), `ch_toy_knight`, `ch_bread_sign`; (9) code effects (section 6): the L path, the flight,
  the ring mist, the gold flash, queen streaks, fireworks, frost on frozen grown-ups, chime pulses.
* **Not in this story:** blankets or any cloth on Mia, hand / finger close-ups, capes (Kyle the Queen gets a crown and a
  streak, no cape: cloth was a #8 complaint), snow on the ground (it would wash out the white squares; lights instead).

---------------------------------------------------------------------------------------------------------------------

## 1. Scale, the world map, and what fov 85 puts in frame

### 1a. Scale (three.js units, Y up, ground y = 0; measured from the GLBs with bpy in this pass)
| thing | size (u) | note |
|---|---|---|
| Daniel `av2_daniel` (meta 0.94) | **2.14** tall; head cube 0.46 (x +-0.23, y 1.49-1.95); hair (`Accessory`) to 2.14; torso 0.76 w x 0.38 d, shoulders y 1.53, hips y 0.77; arm / leg blocks 0.38 x 0.38 | "D" = 2.14 u; eye line 1.78; glasses sit ~1.70-1.84 |
| Mia `av2_sophie` (meta 0.84) | 1.91 at scale 1; **for age 6 use x0.88 -> 1.68 tall**, head 0.36, torso 0.60 w | hair `Swirly Playful Ponytail` x +-0.47, y 0.72-1.91 (x0.88: top 1.68); keep s8's `miaHair()` fix |
| Kyle `av2_friend` (meta 0.97) | 2.14 at scale 1; **x1.08 -> 2.31 tall** ("big kid") | hair `blach hair` top 2.14 (x1.08: 2.31), x +-0.33; `gv` accessory = glasses: **hide** (Daniel is the glasses kid) |
| Mom `av2_mom` | 2.49 tall, head 0.54 | glasses + messy bun (x +-0.41, top 2.49) |
| Dad `av2_dad` | 2.72 with hat; 2.53 without | **hide** `Rain Protection Hat` and the `Mailman Bag` (as s8) |
| crowd kids `av_crowd_*` height <= 1.04 | 2.0-2.2 | see 2b |
| `house_a..d` | 12.1-12.6 w x 8.6-9.7 h x 9.4-9.5 d (incl. porch); door 1.3 x 2.4 | **use at x0.9**: 11.3 w x 7.8-8.7 h x 8.5 d, door 2.16 (still taller than Daniel) |
| `ho_shop` (bakery) | 6.75 w x 9.08 h x 8.10 d | fits a 12 square at x1.0 |
| `cw_clock_tower` | 5.03 x **22.74** x 5.03; hands `HourHand_N/E/S/W`, `MinuteHand_*` | x1.3 -> 29.6 tall, the tallest thing in town |
| `st_lamp_classic` | 0.88 x 4.50 x 0.68 | one per open square |
| `st_cobble_path` | 2.0 x 0.11 x 2.0 tile | texture reference for the ring roads |
| `fs_lantern_string` | 10.1 long, hangs y 2.3-4.1 | ring roads / dais only (never over the board: jumps and Kyle pass there) |
| `gd_living_room` | 28 x 6.7 x 24.7 incl. front yard; interior x -8..8, z -6.5..6.5, ceiling 5.5 | s8's, with stairs and two front windows |
| `gd_couch` | 4.78 x 1.90 x 1.80, seat 0.85; empties `SitL`, `SitR`, `FeetL`, `FeetR` | hide `KnitThrow` (a red blanket over the arm: no blankets near Mia) |
| `gd_coffee_table` | 2.20 x 0.89 x 1.20 | the toy knight lies on it (15) |
| `gd_pillow` | 1.19 x 0.29 x 0.74 | the floor cushion for Horsey (recolour `PillowCase` to the couch mustard) |

### 1b. The world map (world coordinates; replaces s8's town at the origin; the living room stays at `LIV` (420, 0, 0))

**Axes:** streets run along **X**; "forward" (toward Last Street, the Gate and the Fog) is **+Z**. A kid facing forward has
`rotY = PI` (the R6 rig faces -Z at rotY 0).

**The board** (`ch_board`): 8 x 8 squares, **square S = 12 u**, x and z in **[-48, +48]**.
* Files a..h (columns, left to right seen from First Street looking +Z): centre **x = -42 + 12 f** ->
  a -42, b -30, c -18, **d -6**, **e +6**, f +18, g +30, h +42.
* Streets 1..8 (rows): centre **z = -42 + 12 (r - 1)** -> 1ST -42, 2ND -30, 3RD -18, 4TH -6, 5TH +6, 6TH +18, 7TH +30, 8TH +42.
* Light squares: (file + street) odd, as on a real board (a1 is dark). Square names `Sq_<file><street>` are empties in the GLB.
* A brass inlay border 0.6 wide round the board (x / z +-48 .. +-48.6) and a 0.12 curb down to the ring road.

**Around the board:**
* **Ring road** 10 u wide all round (|x| or |z| 48.6 .. 58.6), cobbles; the street number painted big on it at both ends of
  every street (text 6 u tall "1ST" ... "8TH", white road paint, readable from the aerials); the street-sign posts stand on the
  board corner of each street end (x = +-50, z = the street centre - 4).
* **-X and +X sides:** a sidewalk (58.6 .. 61) and a row of `house_a..d` (x0.9) facing the board, one per street (8 per side), front
  lawns, `nt_oak` / `nt_birch` between them, a second row of roofs 15 u behind (silhouettes for the aerials).
* **-Z side (behind First Street):** First Street's own houses sit ON the board (see below); behind the board the ring road,
  back gardens, another row of houses and trees to z -110 so the aerials never see an edge.
* **+Z side (Last Street's far end):**
  - z 48.6 .. 58: **the Gate dais** (`ch_crown_gate`): a raised pale stone platform 0.35 high, x -16..16, steps down to the
    board; the Crown Gate stands on it centred at **(0, 0.35, 53)**, its opening facing -Z (the town). `fs_lantern_string`s along
    its front edge. The ring road continues left and right of the dais.
  - z 58: a **low stone balustrade** (1.2 high) across the whole width: the edge of the town.
  - z 58 .. 120: **the Fog's board**: the same 12 u squares continuing, but grey, cracked, mossy, fading into mist
    (part of `ch_board`, node `FogBoard`). The Fog's **row of stone pawns** stands on it at z 66 (x -42 .. 42, one per file +
    4 spares = 12 pawns, 7 u apart) before midnight.
  - z 78 .. 140: **the Fog** (`ch_fog`), a grey cloud bank 220 wide x 45 tall that hides the horizon; two faint eyes at
    height ~24, x +-9, front face at **z 78** (line 36 moves it to z 90: "slid back a street").
  - **Clock tower** `cw_clock_tower` x1.3 at **(34, 0, 56)** on the dais' right wing (right of the Gate, seen from the town), main
    face toward -Z (the town). It is seen behind Daniel at the Gate and down the whole board from Second Street.
  - **Chess clock monument** `ch_chess_clock` at **(-24, 0.35, 54)** on the dais' left wing, facing -Z, its "Fog" plunger on the
    +Z side (lines 8-9).

**What stands ON the board** (everything else is open paving where kids stand):
| square | what | why |
|---|---|---|
| a1 .. h1 (all of First Street) | 8 grown-up houses (`house_a..d` x0.9, varied recolours), **set back**: origin at z -44.5 facing +Z, porch to ~z -40; a narrow front lawn strip z -40 .. -37 with flower boxes; the grown-ups stand at z ~-37.5 | "Grown-ups live on First Street, the back row" |
| **e7** (6, 30) | **the bakery** = `ho_shop` x1.0 facing -Z (toward First), `ShopSign` = BAKERY canvas, + `ch_bread_sign` on its roof ridge (a big loaf, readable from above and in the jump wide) | #30 "Back to Sixth, over the bakery" |
| **d5** (-6, 6) | **the school** `ch_school` (5.8) | #31 "Back to Fourth, over the school" |
| a7, g7, b6, h5, a4, g3 | small houses (`house_c` / `house_b` x0.9) on the squares, facing -Z | "houses sit on the squares"; none of these is on a jump, Kyle's diagonal, the pawns' route or a kid square |
| every other square | open paving; **one `st_lamp_classic` per open square at the square's (-X, -Z) inner corner (corner + 1.4, + 1.4)** | "streetlamps on every square"; a corner lamp is 1.98 u off Kyle's diagonal (the diagonal passes exactly through square corners) and 8.5 u from a square centre (jumps and the ring are clear) |

**The routes (fixed; every shot must agree with them, see STAGING.md):**
* Daniel before midnight: **f7** (18, 30); DONG 1: steps to **f8** (18, 42); then walks along Eighth to the Gate, stands at
  **(3, 0, 46.5)** (on e8, a step in front of the dais).
* Jump 1 (DONG 8): **e8 -> e7 -> e6, hook -> d6** (start (6, 42), corner (6, 18), land (-6, 18)), over the bakery on e7.
* Jump 2 (DONG 9): **d6 -> d5 -> d4, hook -> e4** (land (6, -6)), over the school on d5.
* Jump 3 (DONG 10): **e4 -> e3 -> e2, hook -> d2** (land inside the ring next to Mia, (-6 + 0.9, -30)), over Kyle lying on e3,
  then over the ring's east side.
* Escape (DONG 11): **d2 -> d3 -> d4, hook -> c4** (land (-18, -6)), Mia on his back, over the ring's north side.
* Mia: **d2** (-6, -30) from line 10 on (only kid on Second at midnight). Mom: **d1 front lawn (-6, 0, -37.5)**, Dad beside
  her at e1 (6, 0, -37.5).
* Kyle at midnight: on the +X ring road at **(54, 0, 30)**; DONG 2 he zooms down the **diagonal i7 -> h6 -> g5 -> f4 -> e3**
  (a straight line: queens zoom in straight lines; all four squares are open), hits the ring's north-east side and bounces
  back onto **e3**, lying at **(5.5, 0, -16.5)**, head toward +Z.
* The stone pawns at DONG 1 (#19): out of the Fog over the balustrade's west end, down the **-X ring road** (x -53), then
  in along **Second Street** from a2 to d2 (a2, b2, c2 are open), and lock into the ring round Mia.

### 1c. Frame size at the subject (fov 85 vertical, 9:16): frame height = 1.833 x distance, width = 1.031 x distance
| shot | distance | Daniel head | frame at the subject (h x w) | what it sees on this set |
|---|---|---|---|---|
| close (crash-in target) | 1.7-2.1 | 12-15 % | 3.1-3.9 x 1.8-2.2 | a face, glasses, the hat / horse head whole |
| medium (median) | 2.8-3.4 | 8-9 % | 5.1-6.2 x 2.9-3.5 | one figure head to knees, half a square behind |
| full figure / two-shot | 4.2-6.3 | 4-6 % | 7.7-11.5 x 4.3-6.5 | one square, the next street's lamp and kids |
| street wide | 12-20 | 1.3-2 % | 22-37 x 12-21 | 1.5-3 squares across, 2-4 streets deep at a low angle |
| **down-the-board** (behind First, high, looking +Z) | 60-110 | < 1 % | 110-200 x 62-113 | the whole board in depth: streets stacked as bands up the frame, 1ST at the bottom, the Gate, tower and Fog at the top. **The key explanatory angle** for a vertical frame (lines 1, 3, 29, 39) |
| top-down over a jump | 35-45 up | < 1 % | 64-82 x 36-46 | 3 streets x 3 files: a whole L with its dots and both buildings |

What this means:
* **Readability is carried by big things**: 12 u squares, 6 u painted street numbers, 4.4 u sign blades, the 12 u Gate, the
  30 u tower, the 45 u Fog. Kids in the wides are specks; give every important person a strong marker visible at 1-2 % head:
  the white pawn hat ball, Kyle's gold crown + gold streak, the white horse head, the grey ring, Mia's lilac-pink outfit
  against the empty Second Street.
* **Medium shots** see half a square of paving behind the subject: the square texture must hold up at 3 u (stone flags with
  joints, polish, wear; no flat colour), and the next street's lamp, kids and sign give depth.
* **Low angles see a lot of sky**: night sky lifted (s8 `NIGHT` look family), fireworks from #35, the tower and the Fog fill the
  top of frame when looking +Z; looking -Z the First Street houses with lit windows fill it.
* **No set edges**: from any angle used, the frame must end in houses, trees, the Fog or sky. The -Z / +-X house rows and the Fog
  bank exist for this; the world grass in `scene.js` is inside x/z +-250 (keep).

---------------------------------------------------------------------------------------------------------------------

## 2. Cast (avatars, costumes, headwear)

### 2a. Named cast
| who | avatar | scale | costume / headwear | faces | notes |
|---|---|---|---|---|---|
| **Daniel** (12, narrator) | `av2_daniel`, `glasses: true` (every face drawn with glasses, `dg_*`) | 1.0 (2.14) | blue hoodie always; **`ch_pawn_hat`** (#1-27; hides his hair) -> **`ch_knight_head`** from #28 (rigid, one piece); holds 3 `ch_queen_crown` stacked (#7, #24), puts them down (#26) | neutral, talk, happy, grin, c_brave (determined, #26-27), worried (#25), new **`dg_laugh`** (#13-14) | in every act; glasses never leave his face, never covered by the hat brim (hat rim >= y 1.86, glasses top ~1.84) |
| **Mia** (6) | `av2_sophie` + s8 `miaHair()` fix | **0.88** (1.68) | her yellow striped tee + denim shorts by day and at home; **at midnight** the s8 lilac pajama trousers are NOT used (it is outdoors): a **lilac winter coat recolour** of the torso / arm strips (code material, as `miaPajamas()` swaps legs) so she does not vanish against the white squares; small **`ch_pawn_hat`** (x0.8) seated on her hair crown (her hair stays) | happy, talk, grin, worried, shock, new **`laugh`** | WIDE and MEDIUM only; no hands in frame larger than a medium; piggyback (#13-14, #33-37) per STAGING 0.4 |
| **Kyle** (12) | `av2_friend` (Benji's avatar elsewhere: purple tee, dark skin, black hair), `gv` glasses hidden | **1.08** (2.31) | **`ch_queen_crown`** on his hair (gold, tall); a gold **speed streak** behind him when he zooms (code, 6.5) | grin, talk, shock, new **`dazed`** (#21-22: swirly eyes or squint, mouth wobbly) | queen pose: lean forward, arms back, feet together gliding on the ground (STAGING 0.3) |
| **Mom** | `av2_mom` | 1.0 | as is (lilac hoodie, glasses) | happy, talk, neutral (frozen) | #7 gives a crown; #17 frozen mid-wave on d1; #36 runs to Mia |
| **Dad** | `av2_dad`, hat + bag hidden | 1.0 | yellow shirt | happy, neutral (frozen) | #7 gives a crown; frozen on e1 at midnight |
| **the Fog** | `ch_fog` | | grey cloud bank, two faint eyes (`FogEye` glow) | | never touches anyone |
| **stone pawns** | `ch_stone_pawn` x 12 | 2.3 tall | granite, faint carved kid faces | | ring radius 3.4 (open) / 2.55 (closed) round Mia's square centre |

`makeChar` has no scale option: add `o.scale` (multiplies `inner.scale` and `ch.sc`) in `web/scene.js` (additive, default 1).

### 2b. Crowd (`av_crowd_*`, `meta_crowd.json`; faces by the engine; pick by height and silhouette, `../lake/build/crowd_lineup.png`)
* **Kids (pawn hats; hair hidden under the hat except long back hair):** crowd_00 (1.00), 01 (0.95, red beanie: hide), 07
  (0.95), 09 (0.90), 11 (1.00), 14 (1.00), 17 (0.92), 18 (1.02), 23 (0.98), 24 (0.93), 31 (0.90), 32 (0.97), 33 (0.95),
  35 (0.98), 36 (1.02), 37 (0.96), 38 (1.00, red cap: hide), 41 (0.98). 18 kids; none in Daniel's blue hoodie (crowd_?? in
  blue: none of these is a blue hoodie; check in a still).
* **Queens (older kids, crowns, on the ring roads and the dais):** 6 of the taller kids (crowd_00, 18, 36, 14, 11, 23 at x1.05)
  with `ch_queen_crown` (code recolour: gold; 2 of them silver-gold for variety). Never the same avatar as a pawn kid in the same
  frame.
* **Grown-ups on First (frozen at midnight):** crowd_02, 03, 04, 05, 08, 10, 13, 16, 19, 20, 22, 25, 29, 34, 40, 42, 43, 44,
  45 (heights 1.04-1.18), 8-10 in frame at most; Mom and Dad among them.
* **Eighth Street kids (#24 chant, #28 silence):** 5 kids on a8, b8, c8, g8, h8 + 3 more on the dais steps (all pawn hats,
  they have not been through the Gate yet tonight).
* **Line 2's six-year-old:** crowd_31 (0.90) at x0.88.
* Hair under hats: the pawn hat hides every hair `Accessory` whose bbox top is above the hat seat (the bt2 `hat()` rule in
  `boat2/web/story/sets.js` ~263-271: copy, do not import), except Mia (her hair stays, the hat sits on it).
* Performance: <= ~30 active characters per frame (s8 never had more than ~8; test frame time with the full board).

### 2c. Faces to add (PNG 256 x 256 in `faces/`, then `python3 src/faces_glasses.py` for the `dg_*`)
`laugh` (eyes closed in arcs, wide open smile; Daniel #13-14, Mia #14-15, #37), `dazed` (Kyle #21-22: one eye squinting, wobbly
mouth, no blood or bruise), `frozen` (grown-ups at midnight: neutral face, eyes open, a pale frost tint is code, see 6.8).
Everything else exists (`c_gasp`, `shock`, `c_shock` for the silent kids at #28; `c_brave` for Daniel #26-27; `worried` for
Mia #25).

---------------------------------------------------------------------------------------------------------------------

## 3. What each line needs (set, time, people, props, effects, surroundings)

Sets: **BD** the board town (1.2); **GT** the Gate dais / clock tower / Fog edge (part of BD at z > 40); **LR** the living room
(`gd_living_room` at `LIV`). Looks: `day` (bright soft daylight, s8 `DAY` family, sun from +X high), `greyday` (new: overcast,
lifted, for the lore lines 8-12: soft light, the Fog darker than the sky but never black), `evening` (warm, LR), `midnight`
(new, from s8's `NIGHT`: moon key from -X high, lifted hemi, every lamp, window and the Gate glowing; mean luma >= 65 on every
frame; fireworks from #35 add light). Squares named as in 1.2.

| # (i) | line (short) | set / look | people | props / effects (all in-world) | what the wider frame must show |
|---|---|---|---|---|---|
| 1 (0) | streets are a giant chessboard, every kid a pawn | BD `day` | many kids in pawn hats on rows 2-7; grown-ups on First | **down-the-board aerial** pushing down onto a street of kids; the painted street numbers and the signs; HOOK 5-6 s unbroken **with Daniel in frame 1** (he is the nearest kid at the bottom of frame on f7, hat ball catching the sun, looking up at the lens) | the whole board, First Street houses at the bottom, the Gate, tower and grey Fog at the top: the premise in one picture |
| 2 (1) | grown-ups on First; start on Second at six | BD `day` | grown-ups chatting / waving on First (lawn sprinklers ticking, code); the six-year-old (crowd_31) hops from d1's lawn onto d2 | `ch_street_sign` 1ST ST then 2ND ST blades big in frame; the six-year-old already wears her hat | the line of First Street houses; Second Street's squares |
| 3 (2) | New Year's midnight: grown-ups freeze, kids step one forward, never back | BD `midnight` (a past year; same set) | grown-ups frozen mid-gesture (frost tint, 6.8); every kid takes ONE step forward together | tower face at 12 (chime ring all lit); the **"no going back" sign** on a post in the foreground as the kids step past it (camera snaps to it on "Never back") | down-the-board: rows of kids moving up one band in unison |
| 4 (3) | reach Eighth, the Crown Gate turns you into any piece | GT `day` | one kid (crowd_18) walks into the Gate's veil and turns, comes out crowned | `ch_crown_gate` 4 medallions lit softly; `GateVeil` shimmer; the gold flash (6.4) swaps pawn hat -> crown | the Gate whole (12 u tall) with Eighth Street in front and the Fog's grey board behind the balustrade |
| 5 (4) | every kid picks Queen; queens zoom in straight lines | BD / GT `day` | 4 kids in crowns come out of the Gate and zoom away down files in straight lines | gold speed streaks (6.5); feet on the ground, glide pose | the board's straight files leading away: lines read as straight |
| 6 (5) | I'm Daniel; Kyle went Queen last year; tonight I reach Last Street | BD `day` (late afternoon, still bright) | Daniel on **f7**, the **8TH ST** sign one street ahead (post at x 50, z 38); Kyle zooms in along the +X ring road and stops beside him | Kyle's crown + streak | f8 empty in front of Daniel; the Gate up the street |
| 7 (6) | Mom got me a crown. Dad. Kyle. | BD `day`, f7 | Mom, then Dad, then Kyle each hand Daniel a crown (the hand-over is a cut, not a close-up: the crown appears on top of the stack in a medium); end: Daniel holding 3 stacked crowns | 3 x `ch_queen_crown` nested (stack 1.25 tall) held against his chest (STAGING 0.5) | each giver in a medium two-shot on the f7 square |
| 8 (7) | a hundred years ago the town started a chess game against the Fog | GT `greyday` | none | **crane up from the `ch_chess_clock` monument** (old brass plaque, moss) to a high wide: the white board town on the near side, the balustrade, the grey board and **the Fog with its two eyes** on the far side, like two players at one table | the whole width: town left/right edges dressed, Fog covering the horizon |
| 9 (8) | nobody's finished; every New Year's the Fog moves too | GT `greyday` | none | the monument's Fog-side clock face ticks; its plunger presses down (CLACK); the Fog's front rolls forward 2 u and settles | monument + Fog behind it |
| 10 (9) | its stone pawns ring the newest kid on Second; my sister Mia, six | GT -> BD `greyday` -> `day` | the 12 stone pawns in a row on the Fog's grey board; cut to **Mia on d2**, waving (medium-wide, both arms, no hand close-up) | `ch_stone_pawn` row | behind Mia: Second Street, First Street's houses, Mom on the lawn |
| 11 (10) | still in the ring on the twelfth chime? stone for a year | GT `greyday` | none | the tower: the **12th chime lamp glows red** (6.3); then a medium on one stone pawn with a carved kid face (the face reads sad-sleepy, not scary) | the tower against the grey sky; the pawn row |
| 12 (11) | those stone pawns used to be kids; nothing gets through stone | GT `greyday` | (a kid off frame throws) | a red playground ball (code sphere 0.35, rubber stripe texture) hits a pawn and bounces back hard (CLONK) | the row of pawns receding into mist |
| 13 (12) | at home, Mia makes me play Horsey; jump the couch | LR `evening` | Daniel with Mia on his back hopping over the floor cushion (WIDE) | `gd_pillow` recoloured mustard on the rug; `gd_couch` (no throw) behind | the whole room: couch, window (evening street), lamp, shelf |
| 14 (13) | "Horses jump over stuff, Danny! With me on top!" | LR `evening` | Mia on his back, both laughing (MEDIUM, framed chest-up: her arms over his shoulders, no hands in a close framing) | cushion behind them | couch and lamp |
| 15 (14) | "nobody picks the horse, it's the baby piece" / "Again, Danny!" | LR `evening` | Daniel flops sitting on the couch; Mia (WIDE) steps up beside him, ready to climb on | **`ch_toy_knight` lying on its side on `gd_coffee_table`** in the foreground (a medium insert of the table top is fine: it is a toy, not a hand) | couch, table, Mia's full figure |
| 16 (15) | "I'll always come back for you." / "You can't, Danny. Pawns can't go back." | LR `evening` | two-shot on the couch: Daniel smiling, Mia matter-of-fact, she taps the ball of his pawn hat (medium, the tap reads from the hat bobbing, not a hand close-up) | both wear their pawn hats at home | warm lamp light |
| 17 (16) | Midnight. Mia on Second, Mom frozen behind her | BD `midnight` | Mia alone on d2; Mom frozen mid-wave on d1's lawn; Dad frozen beside her | every lamp lit; lantern strings on the ring road; the tower face lit far up the board | empty Second Street both ways (the emptiness IS the clarity) |
| 18 (17) | DONG one; I stepped onto Last Street | BD / GT `midnight` | Daniel steps f7 -> f8 (both feet on paving, a real step); other kids step too | chime lamp 1 lights; tower pulse (6.3); **8TH ST** sign beside him | the Gate glowing ahead of him |
| 19 (18) | stone pawns rolled out and ringed Mia | GT -> BD `midnight` | Mia looks round, scared | the 12 pawns tip over the balustrade, roll on their base rims down the -X ring road, along Second, and **lock into the ring** r 3.4 round d2 (6.6); a faint grey mist band between them | the ring whole with Mia inside, a full step of paving between her and the stone |
| 20 (19) | DONG two; Kyle zoomed down to save her | BD `midnight` | Kyle zooms the diagonal (54, 30) -> e3 | chime 2; gold streak; the diagonal reads straight in a high angle | the board diagonal (the squares' corners line up) |
| 21 (20) | he hit that ring like a bird hits a window | BD `midnight` | Kyle hits the ring's NE pawn, flat-on, bounces back and lands on his back on e3 (shadow under him while airborne) | stone ripple / dust puff (6.6), the pawn does not move; **the one camera shake of the video** | the ring and Kyle in one frame |
| 22 (21) | "A queen goes far... just not through stone" | BD `midnight` | Kyle sitting up on e3, crown crooked (crown rotated 12 deg, still seated on his hair), one arm up rubbing his head (arm to the head side, not through it) | | the ring behind him with Mia inside |
| 23 (22) | DONG three; the Gate lit up: Queen, Rook, Bishop, Knight | GT `midnight` | Daniel at the Gate (3, 0, 46.5) | the 4 medallions light one by one (on each name), **Knight last and smallest** | the whole Gate with Daniel small in front for scale |
| 24 (23) | kids chanted QUEEN | GT `midnight` | Eighth kids pump fists (`cheer`); Daniel holds the 3 crowns | | Daniel among the kids, the Gate behind |
| 25 (24) | DONG 4, 5, 6; "Danny?" | BD / GT `midnight` | far down the board, Mia in the ring, small, looking up toward him | chime lamps 4-6 light (three tower pulses); then a **down-the-board shot from behind Daniel** (fov 85, no zoom): Mia is a speck in the grey ring 76 u away, under a lamp | the whole board between them: the distance is the stake |
| 26 (25) | Horses jump over stuff | GT `midnight` | Daniel's face (close), then he sets the 3 crowns down on the paving | echo of #13: a 0.6 s dissolve to the couch hop (allowed dissolve) | |
| 27 (26) | DONG seven; "Knight," I said; the baby piece | GT `midnight` | Daniel points up at the Knight medallion (arm raised forward-up, STAGING 0.6) | chime 7; Knight medallion flares, gold flash | Gate + Daniel |
| 28 (27) | my pawn hat became a horse head; the chanting stopped | GT `midnight` | REVEAL: gold flash, `ch_pawn_hat` -> `ch_knight_head`; the kids freeze mid-chant, mouths open (`c_gasp`) | swap on the flash peak frame | Daniel full figure with the horse head, kids behind |
| 29 (28) | knights jump in an L: two streets, one house over | BD `midnight`, **top-down / down-the-board** | Daniel (horse head) on e8 crouching to jump | **the dotted L draws itself**: e8 square outlined, dots along e7 to e6, then sideways into d6, d6 outlined in gold (6.1) | e8 .. d6 and the bakery between in one frame |
| 30 (29) | DONG eight; back to Sixth over the bakery | BD `midnight` | the leap e8 -> d6 along the L in the air, clearing the bakery roof by >= 3 u, landing with a shadow (6.2) | chime 8; dots follow him | bakery + both squares; a side angle for the clearance |
| 31 (30) | DONG nine; back to Fourth over the school | BD `midnight` | leap d6 -> e4 over the school (clear by >= 3 u) | chime 9; new L dots | school + both squares |
| 32 (31) | DONG ten; back to Second; over Kyle, over the stone, into the ring | BD `midnight` | leap e4 -> d2: over Kyle (he ducks: flat on his back, arms over his head), over the ring's east wall, lands inside beside Mia | chime 10; L dots | Kyle, the ring, Mia, Mom frozen behind |
| 33 (32) | Mia climbed on my back; "Horsey?" "Horsey." | BD `midnight` WIDE | Mia climbs onto Daniel's back inside the ring (STAGING 0.4) | | the ring all round them |
| 34 (33) | DONG eleven; one jump, back over the stone | BD `midnight` **KEY SHOT, wide** | leap d2 -> c4 with Mia on his back, over the ring's north wall | chime 11; L dots | the ring, the leap, the landing square c4 |
| 35 (34) | DONG twelve; the ring closed on nothing | BD `midnight` | Daniel and Mia on c4 watching | chime 12 (all 12 lamps lit); the pawns slam inward to r 2.55, base rims touching, CLACK, dust puff; fireworks start (6.9) | the closed ring on the empty square; fireworks over the board |
| 36 (35) | first time in a hundred years the Fog took nobody; it slid back a street | GT + BD `midnight` + fireworks | the grown-ups unfreeze (frost fades); Mom runs from d1 to Mia (on c4: across d2's corner, round the closed ring) | `ch_fog` front moves z 78 -> 90; its eyes dim and narrow | high wide: town, balustrade, the Fog sliding back |
| 37 (36) | Mia laughed: "You picked the baby piece, Danny." | BD `midnight` + fireworks | MEDIUM: Mia still on his back, she taps his horse head (her arm along his head's side, contact on the horse's cheek, STAGING 0.4) | | fireworks behind |
| 38 (37) | "I came back, didn't I?" | BD `midnight` + fireworks | Daniel smiling (close / medium) | | fireworks |
| 39 (38) | pawns can't go back; horses can | BD `midnight` aerial | from high above: a small white horse head with a little pawn hat on its back = Daniel carrying Mia on c4; the faint gold dotted Ls from the Gate down to Second and back | fireworks; the lit board | the whole board, then the final cut |

**Peak beats for the x1.7-3 crash-ins (5-7 of them):** #10 "Mia" (onto Mia), #19 "ringed" (onto the ring), #21 "window"
(Kyle's bounce: + the one shake), #25 "Danny?" (onto Daniel's face after the far shot), #28 "horse head" (the reveal), #34
"stone" (the escape), #38 "didn't I?" (Daniel). Snap pull-outs after each.

**Sound-on-screen rule (cues.js):** DONG with the tower or a chime lamp in frame or within 0.3 s of a cut to it (every chime
is also heard off screen: it is the clock of the night, the exception); stone rumble / clack with pawns in frame; BONK at
Kyle's hit; whoosh with Kyle's streak; the gold-flash shimmer with the Gate or the swap in frame; landing thumps on every
landing (feet in frame); fireworks pops from #35; the chant (#24) with kids in frame; ambience `night_town` (crowd murmur,
far fireworks after 35) on BD at midnight, `day_town` by day, `room` in LR.

---------------------------------------------------------------------------------------------------------------------

## 4. Inventory of what exists, with a verdict for this story

I measured every candidate with bpy (`/tmp/claude-0/s/949951425115/scratchpad/s10/design/meas.py`, avatars `meas_av.py`) and
looked at line-ups (`lu_town.jpg`, `lu_home.jpg` in the same folder; the line-up tool's Daniel is mis-scaled, judge sizes from
the numbers), `../lake/build/cast_lineup.png`, `../lake/build/crowd_lineup.png`.

### 4.1 Town pieces
| asset | size (u), tris | use | verdict |
|---|---|---|---|
| `house_a..d` | ~12.3 x 8.6-9.7 x 9.4, 6.5-10.6k; mats `Wall`, `Roof`, `Shutter`, `DoorPaint`, `Window` (glows at night) | First Street (8), the -X / +X / -Z rows (~30), 6 on-board houses; **x0.9**; recolour `Wall` / `Roof` / `Shutter` / `DoorPaint` per copy so neighbours differ | **KEEP** (instanced; ~40 copies x 9k = 360k tris: check frame time; the far rows can use `house_c` (6.5k)) |
| `ho_shop` | 6.75 x 9.08 x 8.10, 8.2k; `ShopSign` (reads "HOLLOW'S": swap), `ShopClapboard` (dark green), `Window` | **the bakery** on e7: `ShopSign` canvas "BAKERY" (cream on dark red, gold border), `PaintGreen` -> warm red, + `ch_bread_sign` | KEEP + code swap |
| `cw_clock_tower` | 5.03 x 22.74 x 5.03, 11.4k; `ClockFace`, hands per face (`HourHand_N/E/S/W`, `MinuteHand_*`) | the town clock, x1.3; hands set to 11:59 by day for the lore (#11 shows 12:00), 12:00 at midnight; `ClockFace` swapped for a lit face at night (canvas, emissive); + `ch_chime_ring` on the -Z face | KEEP |
| `townhall` | 6.74 x 10.75 x 5.56, 32.7k (bell, spire) | optional: on the -X side row as a landmark (not on the board) | optional |
| `st_lamp_classic` | 0.88 x 4.5 x 0.68, 3.2k; `LampGlass` glows | one per open square (~50) + ring roads (~30): instance | KEEP |
| `st_sign` | 1.3 x 3.44 (ELM ST / LAKE RD blades, 1.3 wide) | too small to read in wides | **no**: `ch_street_sign` |
| `st_stopsign`, `fs_warning_sign` | | no story use | no |
| `fs_lantern_string` | 10.1 x 1.7 (y 2.3-4.1), 6.7k, coloured lanterns `LampGlass` | New Year's lights: along the ring roads' outer side and the dais front; **never over the board** | KEEP |
| `fs_banner_pole` | 4.9 tall with a banner | optional dais dressing (banner = cloth: only if it does not flap; skip) | skip |
| `st_cobble_path` | tile 2 x 2 | the ring-road look (`ch_board` builds its own cobble texture in the same style) | reference |
| `nt_oak`, `nt_oak2`, `nt_birch`, `nt_pine_tall`, `nt_bush_round`, `st_hedge`, `st_picket_fence`, `st_bench_park`, `st_postbox`, `st_hydrant`, `st_trashcan` | | side rows and gardens; **none on the board** | KEEP |
| `cw_school` | 26.6 x 10.7 x 18.9, 5.5k | does not fit a 12 u square at a human scale (x0.45 would give 1.3 u doors) | **no** (5.8: `ch_school`, same look) |
| `cl_square_clock` | 2.3 x 10.2, carries s7's claw arm with fingers | no | no |
| `cw_storm_cloud`, `cw_cloud_inside` | s7's claw cloud (coin slot, glow ring) / its inside | wrong shape and story; `cw_cloud.py`'s `puff()` / `paint()` helpers are the starting point for `ch_fog` | **no** (reuse the code, not the GLB) |
| `handbell` | 0.62 x 0.95, 27k | no | no |

### 4.2 Living room (#13-16; `gd_living_room` at `LIV`, s8's)
| asset | use | verdict |
|---|---|---|
| `gd_living_room` (interior 16 x 13 x 5.5, two front windows, stairs, front yard) | the home; evening look (s8 had `a1sunsetLR` / `evening`) | KEEP |
| `gd_couch` (seat 0.85, `SitL`, `SitR`) | Daniel flops (#15), sits (#16); **hide `KnitThrow`** | KEEP |
| `gd_coffee_table` (top 0.89 with a magazine and a mug) | the toy knight lies on it (#15) | KEEP |
| `gd_pillow` | the floor cushion for Horsey: `PillowCase` recolour mustard `#d49a2a`, 1.19 x 0.29 x 0.74 on the rug | KEEP + recolour |
| `gd_tv_stand`, `in_rug`, `in_lamp_floor`, `in_bookshelf_full`, `in_plant_pot`, `curtain`, `frame` | dressing | KEEP |
| `in_window_frame` | (the room has its own windows) | not needed |

### 4.3 Avatars (`assets/rbx` = symlink to the lake; never write into it)
`av2_daniel`, `av2_sophie`, `av2_mom`, `av2_dad`, `av2_friend` (meta `meta_cast_v2.json`), `av_crowd_00..45` (meta
`meta_crowd.json`). **There is no `av2_kyle`** (SCRIPT.md's cast table names one): Kyle = `av2_friend` at x1.08, glasses hidden.
Raw GLBs have no faces (the engine paints them).

### 4.4 What `web/scene.js` already does (use, do not rebuild)
* Pose options (`pose()`, ~line 758): `walk` / `run` (real R6 clips, foot-locked to `p.dist`), `cheer`, `point`, `armsUp`,
  `sit`, `lie`, `fall`, `scared`, `cower`, **`carry` + `ride`** (the piggyback from video #2 'closest': carrier's arms hook back
  under the rider's knees, rider's legs wrap the waist, arms over the shoulders), `lookAt`, `headX/Y`, `act` (R6 clips).
  Watch: `p.float` lifts the whole body (`g.position.y += p.float + ...`): never pass it to a grounded character.
* `LOOKS` / `GRADE` / `BLOOM` / `paintSky('night' | 'day' ...)`, `moon`, window glow (`Window`), `LAMP_FX` halos, `GLOWS`
  (material names `Window`, `LampGlass`, `Glow*`, `/glass|neon/i` glow: name the stone pawns' and the Gate's materials so
  only the intended ones glow, e.g. `GateGlass` glows on purpose, `PawnStone` does not).
* `canvasTex()`, `poster()`, `decal()`: the sign blades, the bakery sign, the clock face, the painted road numbers (or bake them
  in `ch_board`), the L dots.
* `E.headR(head, fov, hm)` distances (fov 85: 8 % = 3.1 u), the r8 camera grammar (drift, snaps, crash-ins, dissolves, the one
  shake) in `ENGINE_R8.md`.
* s8 `sets.js` pieces to keep: `cast()`'s `miaHair()` (Mia's hair fix), the Dad accessory hide, `NIGHT` / `DAY` / `WARM` look
  builders, `HOME` reset, `surface()` for footsteps (return `stone` on the board, `cobble` on roads, `wood` in LR). Remove: the
  black floor, the guards, the upstairs, the kitchen, the neighbour.

---------------------------------------------------------------------------------------------------------------------

## 5. What must be built (`src/models/ch_*.py`)

**Kit style (as s8 ASSETS 5):** Blender bpy, `from gdkit import *` (gives `bx3`, `emp3`, `grp3`, `panel3`, `stripes_arr`,
`plaster_arr`, and through `cwkit` / `bt2kit`: `box`, `cyl`, `sphere_uv`, `decal`, `uvbox`, `ashlar_arr`, `brushed_arr`,
`paint_arr`, `wood_arr`, `fabric_arr`, `text_arr`, `fbm`, `glow`); Blender Z up, front faces -Y (three +Z), origin on the floor
unless stated, 1 u = 1 scene unit; numpy textures packed in the GLB; **bevels on every hard edge (0.02-0.06)**; readable
material names (recolour slots, `*Glow*` only where it must glow); roughness 0.7-0.9 stone/wood/fabric, 0.3-0.4 paint,
0.15-0.25 gold / glossy. **No flat untextured colour on anything that fills > 5 % of a frame.** Tri budgets: props 2-8k, hero
props 10-30k, sets <= 40k. Check each: `node src/preview.js assets/<n>.glb out.png`, then an in-engine 540 x 960 still in its
look with Daniel at 3.1 u (medium) and at 6 u, plus the wide it is in. Every new GLB in `ASSETS` in `sets.js`.

### 5.1 `ch_board.glb` (KEY SET; every BD line)
* **Squares** 12 x 12, 64 separate tiles in two materials **`SquareLight`** (warm ivory marble flagstones, `#e6ddc8`, 3 x 3 flags
  per square with fine joints, soft veining, slight polish, roughness 0.45) and **`SquareDark`** (charcoal-slate flagstones
  `#3a3c40`, NOT black: it must read at night under the lamps, luma of a lit dark square >= 45, roughness 0.55, a faint lighter
  edge wear). Each tile bevelled 0.03 with a 0.02 joint so the grid reads at mediums. Top at y 0.0. Empties `Sq_a1 .. Sq_h8`.
* **Border** brass inlay `BoardBrass` 0.6 wide, then a granite curb 0.12 down to the ring road at y -0.12 (the board is a hair
  raised: kids step "up" onto it from the road, the jumps land on squares). Light-dark contrast at the border must not alias:
  texture mip-friendly, no 1-px lines.
* **Ring road** (|x| or |z| 48.6..58.6) cobbles `RoadCobble` (st_cobble_path's palette, larger scale), a sidewalk `Sidewalk`
  beyond; **painted street numbers** `RoadPaint` (one atlas: "1ST" .. "8TH", white road paint, 6 u tall letters, slightly
  worn) at both ends of every street, reading upright for a camera at the board's centre looking out (and from the aerials);
  "LAST ST" in smaller letters under "8TH".
* **The Fog's board** `FogBoard` (z 58..120, x -60..60): the same tile layout continuing but grey `FogSquareA` / `FogSquareB`
  (two greys 0.45 / 0.32), cracked, moss in the joints, fading (vertex colour) into the mist; a broken edge where the cloud sits.
* **Lot dressing nodes** (empties for sets.js): `House_a1..h1` (First Street origins), `Bakery_e7`, `School_d5`,
  `Cottage_<sq>`, `Lamp_<sq>` (corner +1.4, +1.4), `Sign_<street>_W` / `_E`, `Gate`, `Tower`, `ChessClock`, `PawnRow_1..12`,
  `Ring_d2` (Mia's square centre).
* Budget ~30k tris; textures 1024 for the two square materials (they fill half of every frame).

### 5.2 `ch_street_sign.glb` (16 copies)
A cast-iron post 6.2 tall (dark green paint, a fluted base, a ball finial), a **double blade 4.4 x 1.4** at y 5.0 (`SignBlade`:
green enamel, white border; text is a canvas swapped per copy in code: "1ST ST" ... "7TH ST", "8TH ST" with "LAST STREET" in small
caps under it), letters 0.9 u tall. Under the blade at y 3.6 the **"no going back" sign** `NoBack`: a 1.3 u disc, white face,
red ring, a black U-shaped back-arrow with a red bar across it (canvas baked in the GLB), facing the same way as the blade.
A tiny chess pawn cast in the post's finial (`PostPawn`). Front faces -Z (the sign is read from First Street looking +Z) and
the back blade faces +Z (text on both). ~3k tris. Placement: `Sign_<n>_W` at (-50, 0, z_street - 4), `_E` at (50, 0, z_street - 4).

### 5.3 `ch_stone_pawn.glb` (12 copies; #10-12, #19-22, #32-36)
A chess pawn **2.3 u tall**: round base disc **diameter 1.30** (rim radius 0.65) x 0.25, a second step 1.05 x 0.15, a tapered
body to a collar (diameter 0.95 at y 1.35, 0.1 thick), a neck 0.55, a ball head diameter 0.85 (top at 2.3). Rough grey granite
`PawnStone` (`ashlar`-like speckle, no blocks; lichen spots, chipped rims), roughness 0.9, never glowing. On the ball head a
**faint carved kid face** (`PawnFace` normal/AO relief, three variants `FaceA` (sleepy, eyes closed), `FaceB` (small o-mouth),
`FaceC` (half smile): soft, sad-sweet, not scary; reads at a medium only). Origin at the base centre; empty `Rim` (a point on
the base rim at -Z, the rolling pivot), `Top`. Budget 4k. Ring geometry: 12 pawns at r **3.4** (open: gap between bases 0.46
< any body width, so no one can squeeze through) and r **2.55** (closed: base rims touching).

### 5.4 Kid headwear (all rigid, one mesh group each, origin = the centre of the seat ring, front -Y; built for Daniel's head
(0.46 cube, half width 0.23); sets.js scales each to the wearer's head-mesh width and parents it to `P.HeadMesh` (as bt2 `hat()`)
and hides the hair accessories above the seat (except Mia)):
* **`ch_pawn_hat.glb`**: a white pawn: a soft **skull cap** dome (rim radius 0.27 at local y -0.09 = head y 1.86, above the
  glasses) covering the head top, the pawn **collar disc** diameter 0.62 x 0.06 at y 0.02, a tapered neck (0.30 -> 0.20) to
  y 0.26, the **ball** diameter 0.32 on top (top at y 0.48). Material `PawnHat`: ivory felt-plastic `#f2efe6`, roughness 0.5,
  a faint seam; slightly lighter ball. Total Daniel height with it 2.43. Mia's copy: x0.8 scale and seated on her hair crown
  (measure the hair top at her x0.88 scale = 1.68; seat at hair top - 0.06; check from front, side, back that no hair pokes
  through the cap and the cap does not hover).
* **`ch_queen_crown.glb`**: a chess-queen coronet: a band diameter 0.56 (inner 0.50) x 0.16, 8 points rising to 0.42 each with
  a pearl ball, a small ball-and-cross finial on a central dome up to **0.58** total. `CrownGold` (gold, roughness 0.22, `brushed`
  micro-scratches), `CrownPearl`, `CrownJewel` (red; not named `*Glass*`). Worn on hair (Kyle: seat on the hair top - 0.10,
  ring wide enough for the hair: inner radius >= 0.34 x 1.08). For the stack of 3 (#7, #24-26): empties `StackTop` (where the
  next crown's band sits on this crown's points: y 0.36) so the 3 nest exactly (stack 0.58 + 2 x 0.36 = 1.30 tall), no
  interpenetration (each band's inner rim rests on the points below, 0.01 gap).
* **`ch_knight_head.glb`** (Daniel from #28): a rigid white chess-knight head worn like a tall hat: the same skull cap + collar
  as the pawn hat (so the swap is clean), then the horse's neck rising from the collar, the head leaning forward with the
  muzzle over his brow (muzzle tip at local z -0.30 (front), y 0.62), two ears to y **0.82**, a carved mane down the back of
  the neck (z <= +0.26: it must stay above and inside Mia's head position on his back, STAGING 0.4), big friendly carved eyes,
  flared nostrils. Ivory `KnightIvory` with a faint gold trim `KnightGold` on the collar and mane edge. Total Daniel height 2.76.
  **Must not shade or touch the glasses** (cap rim y >= 1.86 on Daniel), must read as a horse in silhouette from the front
  (ears + muzzle), from the side (the classic knight profile) and from above (#39). 6-8k tris.
* **`ch_toy_knight.glb`**: a wooden toy chess knight 0.34 tall, base diameter 0.16, varnished pale wood `ToyWood` with a darker
  felt base; lies on its side on the coffee table (#15). 2k.

### 5.5 `ch_crown_gate.glb` (+ the dais; #4-5, #23-28)
* **Dais** `GateDais`: pale limestone, x -16..16, z 48.6..58 (local z -4.4..+5), top y 0.35, three steps down to the board at
  its -Z edge, lantern hooks along the front edge. The **balustrade** `Balustrade` (1.2 tall, turned balusters, stone rail)
  runs x -60..60 at z 58 (part of this GLB so the dais and wall share materials), with a gap behind the gate closed by a lower
  iron grille (the Gate does NOT lead into the Fog).
* **The Gate**: a tall gold arch on the dais centre: two pillars (1.4 x 1.4, 9.0 tall, fluted, gold `GateGold` over a white
  marble core `GateMarble`), an arch opening **5.0 wide x 7.2 tall**, a lintel band carrying the **four medallions** in a row
  above the opening (left to right as seen from the town): **Queen** (diameter 1.8), **Rook** (1.6), **Bishop** (1.6),
  **Knight** (1.1, the smallest, at the right end). Each medallion: a gold rim, a glass disc `GateGlass_Q/R/B/N`
  (separate materials so each can light alone; emissive warm gold, 0 when off, a pale idle glow 0.15 by day), a raised gold
  silhouette of the piece in front. On top: a crown of 5 gold points with a ball, total height **12.0**.
* **`GateVeil`**: a plane filling the opening (5.0 x 7.2) 0.02 behind the arch line, additive gold shimmer (code animates a
  noise texture); off except #4-5 and the flashes.
* Empties `Veil` (centre of the opening at y 1.0), `Medallion_Q/R/B/N` (centres, for the camera and Daniel's pointing aim).
* ~20k tris.

### 5.6 `ch_fog.glb` (#8-12, #19, #36, every +Z-looking night shot)
A bank of soft grey cloud **220 wide x 45 tall x 60 deep** (front face at local z 0, at world z 78), built from `cw_cloud.py`'s
`puff()` + vertex-colour `paint()` (dark-to-light greys, `#5c6068` folds to `#b8bcc4` tops, cool, not purple), alpha-faded
`FogMist` cards (6-8) hanging at its foot over the grey board; two **eyes** `FogEyeL` / `FogEyeR` (soft almond shapes 3.0 x 1.2,
x +-9, y 24, z -1, emissive pale yellow-white, low (0.6): faint, more mysterious than scary), each with an `EyeLid` node so
code can narrow them (#36). Node `FogFront` (the whole bank; code drifts its puffs slowly). No hard silhouette edge at the top:
the top puffs fade into the sky. ~40k tris.

### 5.7 `ch_chime_ring.glb` (#3, #11, #17-35)
A brass ring that fits round `cw_clock_tower`'s -Z clock face at x1.3 (measure the `ClockFace` mesh: ring inner radius = face
radius + 0.05, outer + 0.45), with **12 bulbs** at the hour marks, each its own material `ChimeBulb_1..12` (frosted glass, off =
pale cream, on = warm gold emissive; #11's twelfth = red). Origin at the face centre; sets.js places it on the face plane +0.05.
2k tris. (One ring, on the face the town sees.)

### 5.8 `ch_school.glb` (#31; on d5)
s7's `cw_school` look (red `SchoolBrick`, cream trim, tall windows with kids' drawings, flat roof with parapet and vents)
rebuilt by a copy of `cw_landmarks.py`'s `build_school()` with new dimensions: footprint **11.0 x 9.0** (fits the 12 square with
0.5 margins), 2 storeys **8.5 tall** to the parapet, a small white **bell cupola** on the roof centre to **11.0**, the "SCHOOL"
sign over the door on the -Z face (toward First Street), door 1.6 x 2.6, a flagpole (no flag cloth; or a rigid painted metal
pennant) at the corner. The roof must read from above (#31 top-down): vents, a skylight, a painted chess knight on the roof
(the school team's logo, a nice plant). ~8k.

### 5.9 `ch_bread_sign.glb` (#30)
A big baked-loaf sign on a bracket for the bakery's roof ridge: a golden-brown loaf 2.6 long x 1.1 x 1.0 with scored top and
flour dust, on an iron bracket 1.2 tall. `BreadCrust` (painted wood look). Reads "bakery" from above and in the jump wide. 2k.
Plus code: `ho_shop` `ShopSign` canvas "BAKERY", window display (cakes canvas on `WindowDark`), `PaintGreen` -> `#b0453a`.

### 5.10 `ch_chess_clock.glb` (#8-9; lore monument)
A giant old chess clock on a stone plinth: a walnut case 3.6 wide x 2.2 tall x 1.4 deep on a 1.2 plinth (`ClockWalnut`,
`PlinthStone`), two round faces 1.2 diameter (`ChessFaceTown`, `ChessFaceFog`, cream enamel, black numerals, each with hand
pivots `HandTown`, `HandFog`, and a little red flag `FlagTown` / `FlagFog`), two brass **plungers** on top (`PlungerTown`,
`PlungerFog`: pivots so one is down, one up), a brass plaque on the plinth front "THE LONG GAME - BEGUN 1926" (in-world text,
small: it is dressing, not a card), moss on the plinth. Faces -Z (the town); the Fog's face is the right one. 6k.

### 5.11 Code-only props (no GLB)
The red playground ball (#12, sphere 0.35, canvas stripes, rubber roughness 0.6); sprinklers on First Street lawns (#2, a few
sprite droplets); the gold L dots and square outlines (6.1); the ring mist band (6.6); speed streaks (6.5); fireworks (6.9).

---------------------------------------------------------------------------------------------------------------------

## 6. Effects (code in `web/story/*.js`; in-world, never 2D)

### 6.1 The L path (#29-34, kept faint to #39)
Decals on the squares at y 0.015: **start square outline** (a gold square line 0.25 wide inset 0.4), **dots** (soft gold discs
0.5 diameter every 1.5 u) along the L: straight back two squares (24 u), a rounded corner (radius 2), sideways one square (12 u),
an **arrowhead + landing outline** on the landing square. Draws on over 1.0 s (dots appear in order, each with a tiny scale-in
0.15 s, on story time), full brightness during the jump, then fades to 25 % and stays. Emissive warm gold, additive, depth
test on, no z-fight (polygonOffset or y 0.015 over the tiles). The dots of all four Ls together draw the 8 -> 6 -> 4 -> 2 -> 4
zig-zag for the #39 aerial. Colour differs from the Gate gold slightly (paler) so it reads as "a path".

### 6.2 The knight flight (#30-32, #34)
* **Plan path** = the L path itself (6.1), rounded corner: the jump travels straight back over the building for ~70 % of the
  flight, then hooks sideways into the landing square. **Height** = one parabola over the whole flight, apex **13 u** (feet)
  over the straight leg's middle (bakery roof 9.1 + bread sign 1.2 -> clearance 2.7 u; school cupola 11.0 -> clearance 2 u: put
  the apex over the cupola, 13.5 there; #32: over Kyle (0.6 off the ground lying) and over the ring's east pawns (2.3) by >= 4 u,
  apex 10; #34 with Mia: apex 10 over the north pawns). Flight time 1.1-1.3 s, pure function of story time.
* **Pose**: crouch 0.25 s before take-off (knees: legs forward 0.4, torso lean -0.3, arms back), airborne: legs tucked forward
  0.6 / back -0.3 (a stride leap), arms forward-up 0.9 (never straight out sideways), landing: crouch 0.2 s, then stand.
  Feet touch the square exactly at take-off and landing (y 0 under the R6 foot bottoms).
* **Shadow**: a soft dark blob decal on the ground under him through the flight (size and opacity with height), plus the real
  shadow where the lamps cast one. "A jump must read as a jump": crouch + shadow + the arc + dust puff at landing.
* A thin gold trail (ribbon, 0.6 s fade) behind the horse head in the air: optional, it helps the L read in the top-downs.

### 6.3 The clock (#3, #11, #17-35)
Tower hands at 12:00 from #17 (11:59 by day). `ch_chime_ring` bulb k lights at DONG k (on the "DONG" word time from
`build/timing.json`) and stays on; each DONG: the face glow pulses x1.6 for 0.4 s, a soft gold light (point light at the face,
r 40) pulses, lamps on the board flicker +10 % for 0.15 s. #11 (day): bulb 12 alone glows red.

### 6.4 The gold flash (#4, #27, #28)
An additive gold sparkle burst (sprite pool, 0.8 s) at the head of the person changing + a 0.12 s gold light; the headwear swap
happens on the burst's brightest frame (the old piece scales down 1 -> 0.6 behind the burst, the new one 0.6 -> 1 with a small
overshoot). No camera flash, no full-frame white.

### 6.5 Queen speed streaks (#5, #6, #20)
Three thin additive gold ribbons from Kyle's shoulders and crown back along his path, 6 u long, fading; small dust kicked from
the paving at his feet. Queen glide: feet together on the ground (`walk` off), body leaning forward 0.25, arms back 0.5 (not
straight out), crown tilted back by the wind 4 deg. Ground contact kept: y = surface.

### 6.6 The stone ring (#19-22, #32-35)
Roll-in: each pawn tipped 25 deg, rolling on its base rim (rotate about the `Rim` contact point, rim speed = travel), 12 in a
line 3 u apart, down the -X ring road and along Second Street, then they stand up (0.2 s, a stone CLACK) on their ring spots
r 3.4 round d2's centre, in clockwise order. **Ring mist**: a translucent grey band (cylinder r 3.4, 1.6 tall, open top,
alpha 0.25, slow swirling noise) between the pawns so the gaps read closed (depth-write off, rendered after opaque). Kyle's
hit (#21): a grey ripple spreads across the band from the impact point, stone dust puff, the pawn does not move. **Close**
(#35): the 12 pawns slide inward together 3.4 -> 2.55 in 0.25 s (ease-in), CLACK, a dust ring, the mist band shrinks with them
and fades out; the empty square inside shows a pale grey stone circle (the "nothing" it closed on) for a beat.
Clearance: Mia inside stands at the centre (her half-width 0.35 at x0.88): inner free radius 3.4 - 0.65 = 2.75 (2.4 u to the
nearest base rim, "a full step"); with Daniel landing next to her (#32) both stay within r 1.4 of the centre.

### 6.7 The Fog (#8-9, #36)
Slow puff drift (rotation of sub-puffs, +-0.5 u), `FogMist` cards sliding; #9: the front rolls +2 u toward town and back;
#36: `FogFront` moves z 78 -> 90 over 2.5 s with the eyes narrowing (`EyeLid`) and dimming 0.6 -> 0.25; the grey board under
the cleared part lightens a little (the town gained a street).

### 6.8 The midnight freeze (#3, #17-35, thaw #36)
Grown-ups hold a non-T pose (STAGING 0.2) with idle motion off (`calm`, no breathing), the `frozen` face, and a frost tint:
their materials blend 25 % toward pale blue-white with a faint sparkle (a few additive glints that twinkle). Thaw at #36: tint
fades over 0.8 s, breathing resumes.

### 6.9 Fireworks (#35-39)
In-world bursts over the board (sprite particles, 40-80 per burst, gold / white / pale red / teal, 0.8-1.4 s, gravity),
2-3 at a time, high (y 40-70), never in front of a face. They add light: a matching point light per burst (r 80, short).
Pops in the audio follow on-screen bursts.

### 6.10 Night look `midnight` (from s8 `NIGHT`)
Moon key from -X high (so faces at Mia's square are lit from the side), lifted hemi, `exp` tuned until every frame's mean luma
is >= 65 (measure on the darkest planned shots: #17, #19, #25, #33); lamps `LAMP_FX` halos; the Gate's `GateGold` gets a warm
fill light (point at the Gate, r 30); house `Window`s lit; lantern strings lit. Dark squares stay readable (>= 45 luma where
lit). No vignette. Day `day`: s8 `DAY` with `indoor: false`. `greyday` (lore): `DAY` with sat 0.85, a flat overcast key,
the sky light grey-blue, fog colour light grey.

---------------------------------------------------------------------------------------------------------------------

## 7. Build order (each step ends with a still checked by eye)

1. **`ch_board`** + **`ch_street_sign`**, laid out with houses (x0.9), lamps, bakery (`ho_shop` + sign swap), tower (x1.3),
   side rows and trees in `sets.js` `build()`; the `day` and `midnight` looks. Check: the down-the-board aerial (#1), a medium
   of Daniel on f7 (#6), Mia on d2 at midnight (#17) - mean luma, no set edges, signs and painted numbers readable at 540 x 960.
2. **`ch_pawn_hat`**, **`ch_queen_crown`**, **`ch_knight_head`**: fitted on Daniel, Mia (x0.88, hat on hair), Kyle (x1.08, crown
   on hair) and 4 crowd kids; check front / side / back / top at a close and a medium (no hair through, no hovering, glasses
   clear). Add `o.scale` to `makeChar`.
3. **`ch_stone_pawn`** + the ring (6.6), Mia inside; check clearance from above and at her eye level.
4. **`ch_crown_gate`** (+ dais, balustrade) and **`ch_chime_ring`**; medallion lighting; the gold flash and the hat swap.
5. **`ch_fog`** + the Fog's board; the #8 high wide and the #36 slide.
6. **`ch_school`**, **`ch_bread_sign`**; the L path and the flight (6.1-6.2): a 360 x 640 clip of #29-#34 from a top-down and
   a side angle (clearances over the roofs, Kyle, the ring).
7. **Living room** dressing (#13-16): couch throw hidden, cushion, `ch_toy_knight`; the piggyback (STAGING 0.4) checked from 4
   angles before any shot uses it.
8. **`ch_chess_clock`**, Kyle's streak, fireworks, frost, sprinklers, the ball; faces `laugh`, `dazed`, `frozen`.

---------------------------------------------------------------------------------------------------------------------

## 8. What I verified by looking, and what I did not
* **Looked at:** `/tmp/claude-0/s/949951425115/scratchpad/s10/design/lu_town.jpg` (house_a, house_c, ho_shop, cw_school,
  cw_clock_tower, townhall, st_sign, st_lamp_classic), `lu_home.jpg` (gd_living_room from outside, gd_couch with its red
  `KnitThrow`, gd_coffee_table, gd_pillow, fs_lantern_string, cl_square_clock (claw arm visible), ho_clock_wall,
  st_cobble_path), `../lake/build/cast_lineup.png` (av2_friend = purple tee, dark skin, black hair, glasses), 
  `../lake/build/crowd_lineup.png`, the setup stills `/tmp/claude-0/s/949951425115/scratchpad/s10/setup/contact_stub.jpg`.
* **Measured with bpy:** sizes, tris, materials, nodes of every 4.1 / 4.2 asset listed; avatar part boxes of av2_daniel,
  av2_sophie, av2_friend, av2_mom, av2_dad (section 1a). Read `pose()` in `web/scene.js` (carry / ride, the `float` lift),
  `makeChar()` (no scale option), s8 `sets.js` (looks, cast fixes).
* **Not done:** no model was built and no code was changed; no candidate was placed in the s10 scene; the line-up tool's
  Daniel is mis-scaled (sizes come from the bpy numbers, not the pictures); crowd kids' clothes were judged from the lake
  line-up only (check none wears a blue hoodie like Daniel's in a still); the clock face radius of `cw_clock_tower` and the
  hair tops of each crowd kid were not measured (needed by 5.4 / 5.7); frame-time with ~40 houses and ~30 characters is not
  tested; the 13 u jump apex and flight times are my numbers, to be checked in a clip against the chime spacing in
  `build/timing.json`.
