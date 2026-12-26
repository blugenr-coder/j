# #21 "Never Stop Pushing" - STAGING (design part, 2026-12-26)

Replaces #20's STAGING. Story: `docs/SCRIPT.md` (THE WORDS DO NOT CHANGE). Assets: `docs/ASSETS.md`. Narration:
`build/timing.json` (37 lines, 147.1 s). Every cue is a WORD key `W(line, 'word')` (a repeated word = `'word#1'`, 0-based),
never seconds; the onsets quoted in brackets only size the shots. The design block-in lives in `web/story/m21/street21.js`
(NOT yet wired into `sets.js`: the sets part imports it and calls `street21(E, SET, MAP)`); the proof test is `web/test/design21.js`.

## 0. Grammar (#15 + #13 + #18 + #19 + #20)

- **The camera never sits still**: every sub-shot is an eased move (push / drift / arc / crane); the giant shots move 2-6 m.
  Crash-ins on the peak words (0.18 s ease-out to ~60 % distance + a 1-frame shake): `W(0,'fall')`, `W(1,'pancake')`,
  `W(3,'BOOM')`, `W(13,'BOOM')`, `W(17,'BOOM')`, `W(19,'HARDER')`, `W(20,'BOOM')`, `W(24,'CRACK')` (all three),
  `W(25,'snapped')`, `W(28,'STOP')`, `W(30,'BONK')`. Each BOOM = the 0.3 s notch drop starting 0.3 s BEFORE the word (so the hard
  stop lands ON the word) + 0.4 s shake + pebble rain. BONK = the giant shake + the dust ring, then dead still air.
- fov 85; shot median ~2-2.3 s; cut on SENTENCE starts (`W(i, firstWord)` - 0.04 s). Exceptions: the METER shot keeps its own
  lens (below), the book close-ups fov 40-50.
- **Hook, frame 0, mid-action**: the meter's wide version (line 0) is already moving: townsfolk mid-shove on the poles, dust
  falling off the chins, a pebble mid-air; cut at `W(0,'Because')` to the low street wide (king a's face, the poles converging).
- One-word lower-case captions only. NO other UI (the SCRIPT's title text "NEVER STOP PUSHING" and the "outline pulse" are
  dropped: no UI). In-world text only: the report card "PUSHING: C", the trophy, shop signs.
- Eyes in the top 30-45 % of the frame; named faces 15-35 % of frame height; zoomed-out readable framing.
- **Kings loom in every exterior shot** with their poles, at the notch angle of that line (`SET.notchAngle21(t)` from the
  NOTCH table, section 2), dust trickling; the creak until the BONK.
- Quality bar (zero tolerance): feet on the floor (`SET.groundFeet`), no T-poses, nothing through anything (the poles end ON
  the robe: `SET.aimPoles21()` every frame; the robe touches roofs only as specified in 1c; the crowns touch at the meet, never
  overlap), hands ON the pole shaft (`SET.pushBar` grip on the shaft line), Daniel's glasses on, dark hair, day luma >= 80,
  night >= 60.

Looks: `fdusk` (THE look of the town until line 32; tuned this pass: fog 70..620 `0xbcaeb2` = the dust haze in the air, the sun
low from the WEST-north-west `[-0.76, 0.22, -0.6]` matching the sky's SUN_DUSK, so king a's face is rim-lit and king b's is
front-lit), `fnight` (night shift 11-13, Dad asleep 9), `froom` (kitchen, classroom), `fstorm` (hail 16-17), `fsun` (32-35,
haze 0), `fnight` + window lights (35-36).

The sky: `SET.sky21({ zen, haze })` per shot. A gradient ZENITH CAP (covers the engine sky's pinched zenith swirl, which the meter
looks straight into) + THE DUST HAZE (two soft noise sheets at y 108 and 126, above the crowns). `haze: 1` every shot until
`W(32,'settled')`, then it fades to 0 over 1.2 s (the only time it moves), `fsun` from `W(32,'Then')`.

## 1. Layout (world = `S0` + these; `S0` = [0, 0, -1000]; x along the street, king a WEST, king b EAST; z + = south)

### 1a. The street
- Road: cobbles z -5..5. Walks z +-5..+-7.5. Front yards to the house fronts at z +-9.5. Lots every 13 m: x = -53.5, -40.5,
  -27.5, -14.5, 0, 14.5, 27.5, 40.5, 53.5 (north row z -17.5 centre, south row z +17.5).
- King pivots (the hem FRONT edge) at **x = +-66.82** (`X0`), on plazas x +-60..112, z +-34 (setts). Street end to end between
  the hem fronts: 133.6 m. Combined king height 175 m > 133.6 m: they MEET at 50 deg above the street middle (0, 56.3, 0).

| row | x -53.5 | -40.5 | -27.5 | -14.5 | 0 | 14.5 | 27.5 | 40.5 | 53.5 / 51.5 |
|---|---|---|---|---|---|---|---|---|---|
| NORTH | family GARDEN (swing set) | **FAMILY** `t17_house_e` | SCHOOL | house | CHURCH (flagpole) | house | TOWN HALL x1.3 (crate at x 27.5 z -6.4) | house | POLE BARN (spare poles; robe scrape) |
| SOUTH | **MR. GARY** (pancake, mailbox at x -51 z 6.6, old fingertip at x -59 z 13) | house | BARBER | **GRANDMA** | house | house | house | house | **BAKERY** x 51.5 |

- MAP keys (street21.js): `MeterP`, `MeterL`, `Family`, `FamilyDoor` (-38.5, 0.585, -12.95), `FamilySteps`, `FamilyPoleButt`
  (-38.5, 0.12, -9.0), `Backyard`, `Grandma`, `Bakery`, `Church`, `TownHall`, `Crate`, `Gary`, `Mailbox`, `OldTip`, `PoleBarn`,
  `Middle` (0, 0.02, 0).

### 1b. The poles
- Every lot but the GARDEN, GARY (his pole lies broken on the pancake) and the CHURCH (gets the flagpole in line 18) has a pole.
  The butt sits in a chock on the front walk (z +-8.6), the tip on the robe front at a contact solved for a ~36 deg rise,
  the lateral contact spread so no two shafts cross (`SET.poleClear21()`: the worst pole-pole clearance logged per view, 1.25 m;
  pole-house rays: no hits).
- **The family pole** is the exception: a steep prop (~79 deg) from the porch steps up into king a's LEFT SHOULDER (u 56 m, the
  mantle front) - Daniel leans his back on it at the porch, Dad puts a shoulder into it (proof: `final/a_street_wide.jpg` panel 3,
  `final/e_extras.jpg` panel 3).
- Contact u (height on the stone) by lot: middle lots 39 m (chest), 30 m, 23 m, 15 m, the end lots 8-9 m (the hem).

### 1c. Robes, arms and the roofs
- The robe front plane at angle th crosses roof height (12.3 m) at x = +-(66.82 - 0.6 - 12.3 tan th) = 60.5 (25), 59.1 (30),
  57.6 (35), 55.9 (40); the hem side flare reaches the end lots (x +-53.5, wall faces at +-48.2..58.8). So: at 25-30 the robes
  hang over the end lots with clearance (0.3 m at 30 over the back wall top: tight but clear); at 35 (line 18) the robe crosses the end houses' BACK roof slope (x 57.6..58.8):
  the POLE BARN (and its south twin, nothing: GARY is flat, the BAKERY already flattened) MUST swap to the scraped variant
  (back slope stripped, shingles flying) from `W(17,'BOOM')` on, or the stone cuts the roof; at 40 (21) the end houses are DENTED (crushed-roof swap) - the
  "walked bent in half" street. Every other lot is clear at every angle up to the meet (the robe front at 50 deg is at y 12.3 at
  x +-51.5: the 40.5 lots stay clear by 5.7 m).
- The hands (static, carved forward) stay 15-30 m up: they never reach a roof. Hence THE FALLING PIECES:

| notch | piece | from (world, S0-relative) | lands on | key |
|---|---|---|---|---|
| one, 30 | king a `TipL3` (left little fingertip) snaps off | (-52.79, 18.39, -24.80) | the swing set at (-52.8, 0, -24.9): a straight 18 m drop, 1.9 s real time cut to ~0.5 s across a cut | `W(13,'fingertip')` lands on `W(13,'crushed')` |
| two, 35 | king b `ElbowL` (left elbow cap) breaks off | ~(51.1, 42, 21.5) | the BAKERY roof (x 51.5, z 9.5-20.5): drops 30 m and rolls the building sideways | `W(17,'elbow')` -> `W(17,'flattened')` |
| three, 40 | king a `Jewel` shears off its bezel and is flung ~13 m south | ~(-15.5, 59, 0) | Grandma's chimney (-14.5, ~11, ~12.5); bricks tumble; it bounces into her yard | `W(20,'jewel')` -> `W(20,'knocked')` |

  This keeps the SCRIPT's "one hit per notch" and "never move except to tip" (they shed parts when they tip). Continuity after
  each: the missing fingertip, the missing elbow cap, the empty jewel bezel (all three visible in later wides). King a's
  `TipR3` is missing from the first frame (it is the "giant stone fingertip" beside Mr. Gary's pancake, line 1).

### 1d. The final frame (35-36)
- After the meet the kings are locked; only the hands move: from `W(35,'nights')` the forearms rotate slowly forward-in
  (~0.3 deg/s) until the hands meet at the street middle ~40 m up and the fingers lace on `W(36,'Tag')` (the crossbar of an "A"
  under the touching crowns). Hold 1.5 s past the end. Soft stone grind only.

### 1e. Interiors and the side sets (position for continuity, separate rooms)
- Kitchen: the family house, ground floor back, window over the sink facing the GARDEN (north-west): through it the swing set
  and the robe hem. The red book on the table (lines 5-7, 14), on the WINDOWSILL from 21. The test puts `bt2_kitchen_table` +
  `t21_book_red` at world (0, 0, -1400) for the book close (proof `final/d_meet_vs_book.jpg`).
- Backyard = the GARDEN lot (north row x -53.5): lawn, fence, oak at the front, the swing set at (-52.8, -24.9), the family
  house's west wall + kitchen window behind it, king a's left hand + fingers looming right above (proof `c_backyard`).
- Classroom: the school lot (-27.5, north), a pole through every window pointing up at king a's chest.

## 2. The kings' angle per story position (both kings equal; b may lead by 3 frames)

| span | angle | event key |
|---|---|---|
| lines 0-12 | 25 (a tiny 1.5 deg demo drop on `W(3,'BOOM')` -> 26.5, shown on the meter) | `W(3,'BOOM')` |
| 13-16 | 30 | `W(13,'BOOM')` |
| 17-19 | 35 | `W(17,'BOOM')` |
| 20-25 | 40 | `W(20,'BOOM')` |
| 25-30 | the FALL 40 -> 50, starts `W(25,'began')`, slow (0.5x feel), ends ON `W(30,'BONK')` | |
| 30-36 | 50, locked | |

`street21.js` has `NOTCH21` / `FALL21` with PLACEHOLDER seconds (18.6, 51.3, 65.4, 77.2, fall 99.4 -> 120.0): the act part
re-keys them with `W()` exactly as in this table.

## 3. THE LOCKED METER CAMERA (lines 0 wide, 3, 15, 18, 20, 25, 30, 32)

- `MAP.MeterP` = S0 + (0, 1.5, 3.0) (street centre, 3 m south of the middle so the church steeple is BELOW the gap, framing it),
  looking north-up at **pitch 67 deg**, **fov 95** (`LAYOUT21.meter`), drift OFF except a 0.2 deg breathing (the meter must not
  move); the notch shake still applies.
- Result (proof `final/b_meter_series.jpg`): both crowns at 26-36 % of the frame height (top third), the gap dead centre
  above the steeple, shrinking 25 -> 30 -> 35 -> 40, the ball points touching at 50. At 25 / 30 the crowns are cut by the
  frame edges (the gap is 60 m / 47 m wide: the price of keeping one lens); from 35 both crowns are whole with their faces.
- Line 0's "wide version": the same position with a wider lens / lower pitch so the poles and townsfolk fill the lower half
  (suggested fov 105, pitch 60: NOT yet proven in a still), then cut to the low street wide.
- Line 32: the same frame with `haze` fading out: the touching crowns crisp against a clear sky (`fsun`).

## 4. Per line (action, R6 poses, camera, look)

| # | key cut | action + poses | camera | look |
|---|---|---|---|---|
| 0 | `W(0,'In')` | meter wide (push 0.5 m up), cut `W(0,'Because')` to the low street wide: king a's face top third, 7 poles converging, crowd in the PUSH POSE (lean 30, both hands on the shaft, legs staggered) | crane down 2 m; crash-in `W(0,'fall')` | fdusk |
| 1 | `W(1,'Mr.')` | the pancake + old fingertip, Gary pops out of the mailbox slot, waves; a pebble plinks | low dolly past the slab, crash-in `W(1,'pancake')`, cut `W(1,'He')` to the mailbox medium | fdusk |
| 2 | `W(2,'Two')` | drone pull-back down the street (both kings + the whole town); cut `W(2,'Every')`: quick pan along the porches, every pole into a king | drone from (6, 62, 128) looking (0, 28, -6), up + back 20 m | fdusk |
| 3 | `W(3,'Watch')` | METER; a family below slips: on `W(3,'BOOM')` the 1.5 deg demo drop, pebble rain; ends on the narrowed gap | locked meter | fdusk |
| 4 | `W(4,"I'm")` | Daniel back to the family pole at the porch, feet braced, reading the red book in both hands, glances at camera | medium 3/4, his face 25 %, the pole + king a's shoulder above | fdusk |
| 5 | `W(5,'I')` | kitchen: he sets the book open face-down: it stands; hold 0.5 s | table level close, fov 45 | froom |
| 6 | `W(6,'Daniel!')` | Mom spins from the stove, spoon pointing; `W(6,'It')` Daniel shrugs, taps the book: it wobbles, stays | over-shoulder pair, cut on the reply | froom |
| 7 | `W(7,'Mia')` | Mia sets her yellow book beside it (two roofs); Mom's head drops on the table; cut `W(7,'Dad')`: Dad at the porch pole nods at the ancestor portrait | 2 shots | froom / fdusk |
| 8 | `W(8,'School')` | classroom: desks face the windows, poles out of each, kids pushing; teacher holds the card `W(8,'C.')`; cut `W(8,'Birthday')`: kid pushes the cake with his forehead, trophy shelf | 2 shots | froom |
| 9 | `W(9,'Dad')` | night: Dad asleep standing against the wall, feet churning; cut `W(9,'Grandma')`: Grandma's walker on a pole (tennis balls) | | fnight |
| 10 | `W(10,'Wedding')` | bride + groom on one pole cheek to cheek, a sideways kiss, guests clap one-handed | street medium, kings + poles above | fdusk |
| 11 | `W(11,'Night')` | night shift: Dad on the couch inside; Daniel + Mia on the family pole; the book in the lit kitchen window behind | porch wide from the walk | fnight |
| 12 | `W(12,'Mia')` | Mia's head droops, asleep standing; `W(12,'The')` her hands slide, the butt skids off the chock | close on hands, then the butt | fnight |
| 13 | `W(13,'BOOM.')` | NOTCH ONE 25 -> 30 ON the word; `W(13,'stone')` the fingertip snaps off and falls; lands on `W(13,'crushed')`, the A-frame folds (swap to `t21_swing_crushed`) | garden from the south-west corner looking at the swing + house + the hand (proof c) | fnight |
| 14 | `W(14,'Cups,')` | slow motion: cups, plates, fruit bowl topple, an apple rolls off; hold on the standing book `W(14,'Only')` | table close, slow push | froom |
| 15 | `W(15,'I')` | Daniel throws his back into the pole, shoves it back onto the chock; cut `W(15,'But')`: METER at 30 | then locked meter | fnight / fdusk |
| 16 | `W(16,'Then')` | hail bouncing on roofs, hands sliding on wet poles; `W(16,'The')` the bakery pole snaps (split swap, splinters) | street low, hail streaks | fstorm |
| 17 | `W(17,'BOOM.')` | NOTCH TWO 30 -> 35; `W(17,'elbow')` king b's elbow cap breaks off, falls on `W(17,'flattened')`: the bakery crunches sideways, the baker clings to his oven, loaves roll | bakery wide from across the street, the elbow entering top of frame | fstorm |
| 18 | `W(18,'We')` | the town drags the church flagpole in (flag flapping, bell rope round the join) and wedges it into king a's chest; `W(18,'Now')`: the end roofs scrape the robes, shingles flying; METER at 35 | 3 shots, ends locked meter | fdusk |
| 19 | `W(19,'The')` | the Mayor on his crate, megaphone: "PUSH HARDER!" crash-in; `W(19,'More')` extra poles jammed side by side; they bow and split `W(19,'They')` | low on the Mayor, then the pole row | fdusk |
| 20 | `W(20,'BOOM.')` | NOTCH THREE 35 -> 40; `W(20,'jewel')` king a's jewel shears off, flung south, clips Grandma's chimney `W(20,'knocked')`, bricks tumble, Grandma ducks with her walker; METER at 40 (a sliver) at the line end | Grandma's yard wide, then locked meter | fdusk |
| 21 | `W(21,'Now')` | everyone walks bent in half under the robe (end lots dented); kitchen: Mom bent double points at the book on the WINDOWSILL `W(21,'Mom')`, Daniel pretends not to hear | street then kitchen | fdusk / froom |
| 22 | `W(22,"Mia's")` | close on Mia at the family pole: arms tremble, lip shakes, eyes wet; whisper `W(22,'I')`; the pole starts to slide | close-medium, her face 30 % | fdusk |
| 23 | `W(23,'So')` | Daniel turns and puts his back against Mia's back; both push; the pole stops `W(23,'It')`. Quiet beat | slow arc round them | fdusk |
| 24 | `W(24,'Then...')` | long lens down the street: the poles split in a chain TOWARD camera, one per CRACK (`W(24,'CRACK')`, `'CRACK#1'`, `'CRACK#2'`), splinters | street axis low, 3 crash-ins | fdusk |
| 25 | `W(25,'We')` | bare hands on the stone, sliding; `W(25,'The')` the last pole snaps in the Mayor's hands, he stares at the stub; `W(25,'Both')` slow fall starts, every face looks up; METER closing | 3 shots, ends locked meter | fdusk |
| 26 | `W(26,'I')` | close on Daniel's glasses (the falling kings reflected); he turns to the book on the windowsill `W(26,'then')`; split match `W(26,'Two')`: the book's halves / the two kings; 0.5 s flashback of line 14 | close, his face 30 % | fdusk |
| 27 | `W(27,'A')` | the book close: two halves leaning; Daniel's eyes go wide `W(27,'because')` | book close fov 40 (proof d), then his face | froom |
| 28 | `W(28,'I')` | Daniel sprints into the street middle under the gap, arms out, shouting up `W(28,'STOP')` (crash-in); crowd stares | tracking low, ends looking up past him at the crowns | fdusk |
| 29 | `W(29,'Crazy?')` | Dad looks at Daniel, a beat; `W(29,'Dad')` pulls his pole out, pulls Mom + Mia onto the walk; `W(29,'Everyone')` the town lets go, ducks | medium on Dad, then street wide | fdusk |
| 30 | `W(30,'The')` | the last of the fall (slow), crowns meet ON `W(30,'BONK')`: the giant shake, the dust ring; dead stop; METER closed | locked meter | fdusk |
| 31 | `W(31,'Forehead')` | wide: the stone A-frame over the whole town (proof d); match cut `W(31,'Exactly')` to the red book on the table | meet wide from the south (3, 22, 150), slow push | fdusk -> froom |
| 32 | `W(32,'One')` | one pebble on the Mayor's top hat; `W(32,'The')` the haze settles (METER: crowns crisp against clear sky); `W(32,'Then')` sunbeams under the A-frame sides; faces shade their eyes; rain runs off the robes, street dry | 3 shots | fdusk -> fsun |
| 33 | `W(33,'For')` | townsfolk lean on the robes and each other, smiling; Mr. Gary climbs out of the mailbox into the light `W(33,'The')` | sunny street, slow crane | fsun |
| 34 | `W(34,'And')` | kitchen: Mom picks up the book, smiles, sets it face-down herself; Daniel grins | kitchen medium | froom (sun through the window) |
| 35 | `W(35,'Now,')` | Daniel + Mia back to back against a robe on the sunny walk; `W(35,'And')` pull wide + up: night, the A-frame with warm window lights; the hands begin to drift together | crane up 40 m | fsun -> fnight |
| 36 | `W(36,'So')` | the fingers lace on `W(36,'Tag')`; hold 1.5 s on the laced hands over the lit town | slow push toward the hands | fnight |

## 5. The design proof (540x960 stills, page errors 0; `TEST=design21`, 15 views)

Scratch `/tmp/claude-0/s/949951425115/scratchpad/s21push/design/final/` (labels: PIL DejaVuSans-Bold, luma in each label):
- `a_street_wide.jpg`: (1) the low street wide at 25 deg, king a looming, the poles ON the robe (luma 134); (2) the drone wide,
  both kings + the town (120); (3) the family shoulder prop (136).
- `b_meter_series.jpg`: the locked meter at 25 / 30 / 35 / 40 / 50 (139-140): the gap shrinks and closes (balls touching).
- `c_backyard_notch_one.jpg`: night, the fingertip block-out falling onto the swing set under king a's hand (81).
- `d_meet_vs_book.jpg`: the stone A-frame over the town at 50 vs the red book face-down (123 / 171).
- `e_extras.jpg`: king b's face, the robe at 35 over the end lot, Dad at the family pole.

## 6. Model review 1 (world + kings + poles + meter, 2026-12-26)
Sheet: `docs/review21_0.jpg` (before / after); screens `out/screens_0/`. Test: `TEST=review21` (web/test/review21.js: street21 +
kings21 + world21, lens from `window.R21V`; driver in the scratchpad `s21push/review/drive.js`).
- Fixed: kings' marble reads as stone (more cloud + one broad vein family, `src/models/t21_king.py` -> both GLBs rebuilt, nodes
  unchanged); BONK dust no longer hides the touching crowns through line 31 (core puff gone by 1.8 s, ring by 4.5 s, kings21.js);
  the lawns get a large-scale mottle so the far fields never read as one flat green (street21.js `M21Grass`).
- Camera recommendations for the act part (proven in stills): line 2 drone **P (0, 74, 168) L (0, 24, 0)** (the STAGING
  (6, 62, 128) cuts both kings at the frame edges); line 31 meet wide **P (0, 12, 92) L (0, 32, 0)** (the (3, 22, 150) leaves the
  A-frame small over 60 % empty lawn). The meter lens stays (0, 28, 105) -> (0, 44, 0) fov 85: gap shrinks visibly 25/30/35/40/touch.
- Known, left: the SCHOOL pole passes 1.25 m in front of the FAMILY prop (reads as an X from the porch: frame Daniel's porch shot
  so the crossing is out of frame or clearly separated in depth); the meter's bottom quarter is the south tree belt.
