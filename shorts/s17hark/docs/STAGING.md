# #17 "Silent After Dark" - STAGING (design part, 2026-12-24)

Per line: action, R6 poses, camera idea, look. Grammar = #15 + #13 (docs/shotlist_15_ref.md, shotlist_13_ref.md; reference frame
sheets `/tmp/claude-0/s/949951425115/scratchpad/s17hark/setup/ref_s15_final.jpg`, `ref_s13_final.jpg`): the camera is never still,
eased moves, crash-ins / snap zooms on the peak words (**Hic, THUMP, Smash, HIC, CRASH, glasses, ear, slammed**), fov 85, shots
median ~2.0-2.3 s cut on sentence starts, one-word lower-case captions only, a cut thump, music flat ~10 dB under the voice. Eyes in
the top 30-45 % of the frame, named faces 15-35 % of the frame height, wide enough to read characters + the set (the user's
zoomed-out rule). EVERY key is `W(line, 'word')` / `at: 'word'` (the voice will be swapped). NO UI: the countdown is the voice +
the THUMP sounds + the Hark physically one roof nearer each time (ALWAYS show it on the new roof after each THUMP).

Looks: **knight** (street night: moon key from the north (-Z) over the north row, blue fill, warm windows + lamps; tuned exp 1.95,
hemi 1.35: design stills 66-86), **kroom** (bedroom / kitchen night: warm lamp, blue window; 91), **kdusk** (line 8 only),
**kday** (the flashes 1, 9, 10). Mean luma >= 65 every frame: a frame with the black Hark filling a dark sky is the risk (56
before the tune): keep lamp-lit ground or lit windows in the lower third of every Hark shot.

## 1. Street layout (local street coords, SET.st(x, y, z), origin SET.MAP.Street = world (0, 0, -300); x east, z south)

```
 z  -26 . . . [CHURCH 7]                                                      pines / oaks behind the row (z -27 .. -33)
 z  -14       |  6   |  5   |  4   |  3   |  2   |  1   | OURS |  E1  |  E2  |alley| . . . . WELL SQUARE (cobbles x 27..47)
    x:  -64     -51   -42.5  -34   -25.5  -17    -8.5    0     8.5    17   21.2 cans+cat       (hedges, bench, lamps)
 z -6.9  fences + gates + mailboxes ..........................................   BUS STOP x 24.5 z -5.45 (flat roof 2.92)
 z -6.5..-4  north sidewalk (concrete)                                                  WELL (35, 0, -1.5): tiny roof 3.6
 z -4..4     the road (asphalt, dashed centre) from x -82 to 27
 z 4..6.5    south sidewalk
 z 14        south row x -55 .. 21.5 every 8.5; THE BAKERY x -29.5 (front z 10.5, bread stall z 8.7)
```

- Roof numbers = the countdown: **7 church, 6 .. 1 houses (1 = NEXT DOOR, x -8.5), 0 = OUR ROOF (x 0)**; E1 / E2 = the two
  hops of line 21; then the bus stop (23) and the well's tiny roof (26). Lots are 8.5 apart: one jump = 8.5 m (12.9 from the
  church to roof 6).
- Our house `t17_house_e` at (0, 0, -14): door x +1.55, the kids' window upstairs front left x -1.6 (sill y 3.65) over the porch
  roof (y 3.0-3.35, z -10.5 .. -8.7), chimney on the ridge x +1.2.
- The moon (engine MOON_AT) is NORTH, 20 deg up: looking north from the street the roofs, chimneys and the Hark read against it;
  looking west (the hook) the church steeple + the Hark sit at the end of the street with the lamps leading the eye.
- **The route (lines 20-26)**: the window (-1.6, 3.65, -10.5) -> out onto the porch roof -> down the left porch post (climb) to
  the yard (-1.6, 0, -8.3) -> through the gate (1.55, 0, -6.9) -> east along the north sidewalk z -5.3 -> past E1, E2 (x 8.5,
  17) -> the alley + cans (x 21, CRASH) -> pressed under the bus stop (24.5, -5.2) -> diagonal across the square -> the well
  (35, -1.5). Sidewalk run 0 -> 24.5 = ~25 m, + ~11 m to the well (~36 m in all; ~9 s at a piggyback run).
- Bedroom (MAP.Bedroom (300, 0, 300), room local x -11 .. -0.2, z -6 .. 6): Mia's bed x -8.9 by the window (end wall x -11),
  the fireplace x -6.2 on the back wall (MAP.Fireplace), Daniel's bed x -3.5, the closet (in_wardrobe) x -9 on the front wall,
  the door x -0.2. Outside the window: our porch roof under the sill, the road, the opposite row.

## 2. Per line

| # | words (key word) | action / R6 poses | camera idea | look |
|---|---|---|---|---|
| 0 | In this town ... finds you | FRAME 0 ALREADY MID-ACTION: the night street looking west, the Hark on the church roof, its pink ear mid-swivel toward the lens (lamps, lit windows). On "sound" a dog yips on a porch: ear snaps; on "finds" THUMP: it lands on roof 6 (dust). | low street lens (st(5, 1.7, 2.6) -> church), slow push; snap-zoom x0.6 on "finds" onto the ear | knight |
| 1 | The mailman sneezed ... socks | mailman on his south-row porch at dusk, sneezes (ACHOO pose, head whip); cut: morning porch, his neat socks + cap on the mat | MCU porch dolly-in; cut on "Next" to a high top-down push onto the socks | kday / morning |
| 2 | It's called the Hark ... chimneys | hero: the Hark crouched on roof 1, ear rotating, one arm sliding down a chimney | low wide from the street, crane up on "Hark", orbit; insert the arm into the flue on "chimneys" | knight |
| 3 | I'm Daniel ... hiccups | bedroom: Daniel waves at the lens (glasses), Mia beside him; on "hiccups" her whole body jerks | MS two-shot (faces ~20 %), orbit; crash-in x0.6 on Mia's jerk | kroom |
| 4 | Hic. On the church roof ... us | Hic = Mia jerks (cut on it); far wide: the ear on the church turns slowly to our street | crash-in on "Hic"; then a long-lens-feel wide (still fov 85: camera far, at st(-20, 4, 2)) pan to the church | kroom -> knight |
| 5 | Every sound ... THUMP. Seven roofs. | the Hark jumps church -> roof 6: arc, landing squash, dust off the shingles on THUMP | track with the jump, whip down on "THUMP" + shake; hold on it on roof 6 for "Seven" | knight |
| 6 | sign language ... socks | two neighbours signing under a lamp; the shoe rack of socks; a family tiptoeing | quick 3-shot montage, each with a push; cut on "Nobody", "Only" | knight / kroom |
| 7 | soft bread ... illegal | bakery front: SOFT BREAD ONLY board, loaves in the stall; the poster with the crossed-out toast | dolly along the front; snap-in on the poster on "illegal" | knight |
| 8 | every sunset, Dad screws ... well | PLANT, hold it: Dad turns the screw handle on the lid; the tiny pointed roof clearly in frame | wide 3/4 of the well (the roof whole), slow orbit; insert on the turning handle | kdusk |
| 9 | the well talks back ... hundred times | little Daniel shouts into the open well (flash); Dad slaps the lid on | low from inside the rim looking up; cut on "Say"; push on Dad's slap | kday |
| 10 | Mom says ... water | quick: Mom jumps out (flash); kitchen: Daniel hands Mia a glass | MS; cut on "First" | kday -> kroom |
| 11 | Mia gulped ... floor | the glass slips; Daniel's sock foot catches it an inch over the TILES | low floor-level lens, slow push; crash-in on "caught" | kroom |
| 12 | Then she hiccupped ... Smash. Six. Five. | hiccup jerk -> the glass flips off and SMASHES (shards); through the kitchen window: two THUMPs, the Hark on roof 6 then 5 | crash-in on "Smash" + shake; whip to the window for Six / Five | kroom |
| 13 | hold her breath ... purple | cheeks puffed, red -> purple; Daniel counting on fingers | slow push MCU (faces 25-30 %) | kroom |
| 14 | HIC! Four. | the burst: whole-body jerk, hair flies; THUMP: roof 4 through the window | crash-in x0.5 on "HIC" + shake; cut to the street, Hark on 4 | kroom / knight |
| 15 | gorilla mask ... closet | Daniel in the mask leaps out of the wardrobe (doors swing), arms up | from behind Mia, wardrobe in frame; snap-zoom on "jumped" | kroom |
| 16 | giggled ... Three. Two. One. | Mia covers her mouth, 3 giggles; each number = a THUMP: the Hark on 3, 2, 1 seen out of the window | push on Mia; cuts to the window on each number (three quick inserts) | kroom |
| 17 | roof next door ... chimney | POV out of the window: the Hark on roof 1, ear pressed to the neighbour's chimney, slowly turning | over-the-shoulder at the window, slow push | kroom (window) |
| 18 | Hic. THUMP. Our roof. | Mia jerks; THUMP overhead: dust rains from the ceiling, lamp swings | crash-in on "Hic", camera shake + tilt up to the ceiling on "THUMP" | kroom |
| 19 | arm slid down our chimney ... Mia | the long black arm comes out of the firebox, fingers feeling the air, across the floor | low by the hearth, slow push back as it advances | kroom |
| 20 | fingers patted her pillow ... window | fingers pat Mia's pillow (she is on the floor by the bed); Daniel scoops her up, climbs out the window onto the porch roof; sock feet on the walk | insert on the pillow; exterior wide of the porch roof as they climb out (BedSash up) | kroom -> knight |
| 21 | Hic. Hop. Hic. Hop. Roof by roof | piggyback run east; the Hark hops ours -> E1 -> E2 above them, one landing per "Hop" | low tracking lens on the sidewalk, the roofs in the upper half; whip up on each "Hop" | knight |
| 22 | cat ... CRASH! | the orange cat knocks a can over in the alley; Daniel freezes | insert on the cat; crash-in + shake on "CRASH" | knight |
| 23 | bus stop roof ... above us | THUMP: the Hark lands on the flat roof directly above the kids pressed under the shelter | low wide under the shelter looking up (feet on the roof edges in frame) | knight |
| 24 | arm swept ... glasses ... breathe | the arm sweeps the sidewalk; fingers brush Daniel's glasses; his eyes huge | ECU insert (the one allowed tight shot) crash-in on "glasses"; hold | knight |
| 25 | hand over Mia's mouth ... ran | hand-over-mouth carry, sprint across the square | low tracking, push | knight |
| 26 | unscrewed ... Squeak ... tiny roof | screw turns, the lid lifts (squeak SFX, no text); THUMP: the Hark lands on the well's tiny roof | insert on the screw; whip up on "landed" to the Hark on the tiny roof | knight |
| 27 | giant ear came down ... face | the crouch: legs fold high, torso pitches, the ear lowers to 1.4 m in front of Mia; her eyes go huge (the big scare) | over Mia's shoulder, the ear filling the top half; crash-in on "ear" | knight |
| 28 | It always goes to the sound ... well? | Daniel's eyes flick ear -> hole; idea | MCU Daniel (glasses), rack-feel push; insert down the dark shaft | knight |
| 29 | I let go ... down the well | he lifts his hand; Mia leans over the rim and hiccups down | from inside the shaft looking up at her face | knight |
| 30 | the well hiccupped back ... deeper | the echoes: NO text: the ear twitches toward the hole with every echo, dust puffs from the shaft | slow push down into the shaft, cuts on "A hundred", "Each" | knight |
| 31 | went deeper. Arm first ... all of it | the dive: arm, then the ear, then the legs fold like a closing umbrella and vanish | wide on the well, crane down with it | knight |
| 32 | slammed ... screwed it tight | slam the lid (shake), crank the screw | crash-in on "slammed"; insert on the handle | knight |
| 33 | hiccups? Gone ... scare | they wait, stare; Mia grins and signs "scared"; Daniel laughs, pushes up his glasses | two-shot by the well, slow orbit | knight |
| 34 | Now, in this town ... after dark | montage: porches chatting out loud, a kid crunching toast, noisy shoes, the mailman's socks | 3 quick pushes | knight |
| 35 | Just don't open the well ... hiccups | night, the locked well in moonlight, tiny roof; slow push; the lid jumps on each faint hic; cut to black | slow push from st(41, 1.5, 6) to the lid; tiny hops of the lid keyed on the "hic" SFX | knight |

## 3. Design proof (stills, 540 x 960, page errors 0)

`TEST=design17 STILLS=<dir> SHOTS=0,1,2,3,4,5,6 FRAC=0.5 node src/render.js stills 540 960` (web/test/design17.js: fixed lenses on
the design block-in, lines 0-6 replaced). Final set: `/tmp/claude-0/s/949951425115/scratchpad/s17hark/design/p2/` (shot00..06
+ contact.jpg; first pass p1/). Mean luma: 0 73.8, 1 84.2, 2 81.8, 3 91.3, 4 85.6, 5 66.0, 6 66.8.

- (a) 0: the night street looking west: lit windows, lamps, the row, the church steeple + the Hark small on roof 7 (73.8).
  1: the north row under the moon: shingled roofs, ridge chimneys, porches, fences, mailboxes (84.2).
- (b) 2: the Hark block-out on roof 1 next to our house, front feet on the slope, Daniel + Mia on the sidewalk: ~two houses tall.
- (c) 3: the bedroom: fireplace between the beds, the window (porch roof + the opposite row outside), Mia + Daniel.
- (d) 4: the well: stone ring, iron lid + screw handle, the tiny pointed roof on two posts. 5: the Hark on the tiny roof (feet on
  it, legs splayed, scale vs the kids). 6: the Hark on the bus stop roof with the kids under it.
Known issues in the proofs: the Hark is the block-out (Hark part); the arms' control points are hand-set; Mia sometimes hidden
behind Daniel; the captions sit over the kids in 2 (test only).
