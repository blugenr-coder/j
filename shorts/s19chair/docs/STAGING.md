# #19 "Never Sit Down" - STAGING (design part, 2026-12-25)

Replaces #18's STAGING. Story: `docs/SCRIPT.md` (THE WORDS DO NOT CHANGE). Assets: `docs/ASSETS.md`. The narration is a
Piper PLACEHOLDER (`build/timing.json`, 142.3 s), so every cue below is a WORD key `W(line, 'word')` (a repeated word =
`'word#1'`, 0-based), never seconds. Placeholder line starts are given only to size the shots.

## 0. Grammar (#15 + #13 + #17 + #18)

- **The camera never sits still**: every sub-shot is an eased move (push / drift / arc / crane, 0.4-1.2 m over the shot); on the
  PEAK words a crash-in (0.18 s ease-out to ~60 % distance + a 1-frame shake): GULP (1, 9, 18), SCRAPE (8, 16, 24), PUT IT BACK
  (7, 10), the button eyes (22), THOOM (32).
- fov ~85 (the engine's lens); shot median ~2-2.3 s; cut on SENTENCE starts (`W(i, firstWord)`), never mid-word.
- Frame 0 is already mid-action: the tired man is mid-sit over the red armchair, the cushion lid already 30 deg open.
- One-word lower-case captions (the engine's caption track) + a cut thump on every cut. NO other UI: no title card
  (SCRIPT beat 0's "NEVER SIT DOWN" title text is OFF), no counters, labels, icons.
- Eyes in the top 30-45 % of the frame; named faces 15-35 % of frame height; ZOOMED OUT: never a tight head crop, never a head
  cut by the frame edge (an over-the-shoulder back of head is fine only when the face it looks at is in frame).
- A chair creeps somewhere in almost every shot (background stool / bench / armchair sliding 1-3 studs per shot, SCRAPE under).
- Quality bar: feet on the floor (`SET.groundFeet`), no T-poses, no clipping, camera never inside geometry, Daniel's glasses on
  every face, his hair dark under every look, faces upright, day mean luma >= 80, night >= 60 with faces lit (`SET.night19(1)`).
- The GULP RULE is literal: butt meets cushion -> lid snaps -> the person is gone that frame -> ONE shoe (sneaker / boot) drops
  out of the seam. Flipped chairs are visibly LIMP (legs up, still, no scrape, lid hanging slightly open).

Looks (sets.js LOOKS): `fday` (exterior day), `froom` (interior, practical = the nearest `in_ceiling_lamp`), `fgold` (late
afternoon: Dad's shift ends, 15-19), `fnight` (MOONLIGHT; + `SET.night19(1)` in the square), `fsun` (SUNRISE, 32-35, 37).

## 1. Layout (world coordinates; y up, three.js)

### 1a. The town (`town19.js`, origin `T0` = (0, 0, -400); `SET.tw(x, y, z)` = T0 + (x, y, z); all below are town-local)

```
            North St (x 96..104, z -24 .. -90)
                         |
  north row houses (z -18, face +Z)   houses facing the square on all 4 sides
  -60 ... 24 [OURS 36] 48 60        +---------------- SQUARE x 76..124, z -24..24 ---------------+
  =====north walk z -6.5 (0.12)=====|  STAGE (92, -15) faces +Z, Squeak plank (92.15, 0.82)     |
  ===== MAIN STREET  x -80..76 =====|        TRAP centre (99, 0) r 9 -> 1.4     BIG CHAIR (108, 0)|== East St x 124..180
  =====south walk z +6.5 (0.12)=====|        SIGN (100.5, 7.6)                   faces WEST (-X)  |
  south row houses (z +18, face -Z)  +--------------------------------------------------------------+
  [BAKERY front 48, 16.6]                        |
                                       South St (x 96..104, z 24 .. 90)
```

- Grass y 0 (lots + belts), asphalt y 0.012 (Main St z -4..4), raised walks y 0.12 (z +-4..+-9, kerbs), paths y 0.016,
  square cobbles y 0.02 (a plaza: the walks step down 10 cm into it). Yellow centre dashes. Lamps every 20 m on both walks.
- North row lots x -60..60 every 12 (houses `t17_house_a..e` x 1.3, front +Z at z -18); south row same at z +18 (front -Z).
  Picket fences at z +-7.3 with gaps at each path. Tree belts behind both rows.
- **OUR HOUSE** `t17_house_e` x 1.3 at (36, 0, -18) (`MAP.Ours`), front door x 38.0. **THE PORCH**: deck y 0.585, z -13.45..-11.11,
  x 31.4..40.6; 3 steps centred x 36 (2 risers + the deck) down to the path foot (36, 0.016, -10.0) = `MAP.PorchSteps`; path
  x 36 from z -10.0 to the north walk (z -9.0). Porch ceiling 3.10 above the deck. No tree in our lot (the porch reads from the
  street).
- **THE PORCH SWING** `MAP.Swing` = (33.4, 0.585, -12.7), facing +Z (the street), hooks in the porch ceiling (3.10 above the deck),
  west of the steps; Dad walks up the path to the steps with the swing to the left of frame.
- **THE PORCH-SWING PATH TO THE SQUARE (line 19)**: off the deck west end -> down the steps (36, -10) -> down the path to the north
  walk (36, 0.12, -6.5) -> EAST along the north walk x 36 -> 76 (40 m: the swing waddles, chains clinking; cut 2-3 times on the
  way, the Big Chair on the skyline at the end of Main Street in every eastward shot) -> down the 10 cm kerb into the square at
  x 76 -> across the cobbles to the trap (99, 0) -> up the Big Chair's front foot onto the seat (x 105.2 front edge) -> tips in.
- **THE BAKERY** facade `t17_bakery` at (48, 0, 16.6) on the south row (front -Z, the BAKERY board); its interior is the separate
  room below (exteriors cut to the interior on the door).
- **THE SQUARE**: cobbles x 76..124, z -24..24 (48 x 48 m); dark sett border; a sett ring r 5.6-6.4 round the Big Chair.
  - **THE BIG CHAIR** (108, 0.02, 0), yaw -PI/2: faces WEST straight down Main Street (on the skyline of every eastward exterior:
    still 1 from the west end, still 6 from our steps). 12 studs = 6.6 m (2.4 x Dad), seat top 2.55, front edge x 105.2.
  - **THE TRAP / circle** centre `MAP.Trap` (99, 0.02, 0) (in front of the Big Chair's mouth), r0 9 (line 24 start) -> r1 1.4 (backs
    touching, line 24 "touched"). After the lean (26) the open mouth is over the trap's east edge.
  - **THE STAGE** `MAP.Stage` (92, 0.02, -15), facing +Z (the trap), deck top 0.82, stairs front-left (`MAP.StageStairs`, x ~88.6).
    **The squeaky plank** `MAP.Squeak` = (92.15, 0.82, -15) (line 22: Daniel steps on it, centre stage).
  - **THE SIGN** (100.5, 0.02, 7.6), yaw -PI/2 - 0.55: reads from Main Street + from the trap. Hungry board by default; the
    Resting board for 35.
  - **The 4 streets** entering (line 23: chairs roll in on all four): Main St from the west (x < 76, z -4..4), East St (x > 124),
    North St (z < -24, x 96..104), South St (z > 24, x 96..104). Each street has its own chair column (couches on Main, benches
    on North, the dentist chair + bus seats on East, high chairs + kitchen chairs on South).
  - 12 lamp posts round the square (`SET.lamps19`), 6 warm light pools on the trap at night (`SET.night19(k)`), 6 benches
    (placeholder `st_bench_park` -> `t19_bench`), 4 planters; 10 houses facing the square with lit windows at night.

### 1b. The interiors (each its own room far from the town; exteriors never see them)

| room | world origin | contents / marks |
|---|---|---|
| LIVING ROOM (0, 20) | `MAP.Living18` (300, 0, -400) (rooms18) | the red armchair on the rug (line 0-1: the tired man), couch, lamp; the front door |
| KITCHEN (5-7) | `MAP.Kitchen18` (330, 0, -400) (copy world18's kitchen block) | the TALL standing dinner table centred, 2 tall kitchen stools (one flipped by Mia), Grandma asleep on a broom by the fridge |
| BATHROOM (14) | `MAP.Bath18` (360, 0, -400) (copy world18's bathroom block) | toilet (lifting seat) + sink |
| SCHOOL HALLWAY (11-12) | `MAP.School19` (400, 0, -400) | 7 x 16 x 3.8 along Z: lockers on -X, classroom doors on +X at z -6 (`MAP.Hall19Door`) and z +6, windows at z -8. Gym exit at the +Z end (Daniel enters from +Z). The 3 FLIPPED chairs by the far door: H(2.75, 0, -3.9 / -4.75 / -7.3) (flipRest rx 2.322, y 0.766). |
| BAKERY (8-10, 36) | `MAP.Bakery19` (430, 0, -400) | room 10 x 8 x 4.2 (x -5..5, z -4..4 local): counter z -2.0 x -3.6..2.0; bread wall z -3.75; kitchen door x 3.6; shop window z +4 x -4.6..1.4 + the window ledge (1.12); front door x 3.2. Red stool `MAP.StoolA19`, the HERO stool `MAP.StoolB19` (the window ledge), Mia's spot `MAP.Mia19Bakery` (at the counter's west end, back to the ledge: the stool slides in behind her knees), baker `MAP.Baker19` (behind the counter). |
| STANDING-DESK CLASSROOM (4, 13) | (460, 0, -400) NEW | 4 x 5 tall desks facing the board at -Z, the teacher's desk front-left, windows on +X, the door to the hallway on -X (a chair creeps in the door window). Class photo setup: the kids lined up in front of the board, photographer at +Z. |
| BUS (5 cutaway) | (500, 0, -400) NEW | a school-bus interior along Z, seats chained to the floor, standing kids holding the straps, the driver standing at the wheel. |

## 2. Per line (placeholder start, look, action + R6 poses, camera)

`D` Daniel, `M` Mia, `Dad`, `Mom`. Cut on the first word of each sentence unless noted. Chairs listed = what creeps in that shot.

| # | t0 | look / set | action + poses | camera |
|---|---|---|---|---|
| 0 | 0.1 | froom, LIVING | FRAME 0: the tired man (extra, socks) mid-sit over the red armchair, knees bent 60 deg, the lid open 30 deg under him. `W(0,'because')` he sinks; `W(0,'eats')` the lid gapes 70 deg. | low 3/4 from the rug, push-in 0.8 m; eyes in the top 40 %; the armchair 30 % of frame |
| 1 | 5.0 | froom, LIVING | `W(1,'gulp')` lid SNAPS, chair squash, the man is gone; `W(1,'all')` ONE SNEAKER drops out of the seam, rolls to rest. The armchair shuffles toward the door. | crash-in on GULP; then low on the shoe (floor level, chair behind it) |
| 2 | 7.5 | fday, MAIN ST montage (3 cuts) | `W(2,'every')` a park bench sidles at a jogger; `W(2,'they')` a cafe stool behind a yawning cashier; `W(2,'whoever's')` an old man with 2 bags, a bench inching behind him. | each a 0.7 s eased slide along the walk, chairs in the foreground third |
| 3 | 10.5 | fday, SQUARE | `W(3,'then')` the armchair waddles across the cobbles, climbs the Big Chair's front foot, tips in; `W(3,'burps')` the Big Chair's cushion pops (BURP). | wide from the trap's west edge (still 2 framing, by day): Big Chair 45 % of the frame height, then tilt up on BURP |
| 4 | 13.6 | froom, CLASSROOM | `W(4,'so')` the class stands at the tall desks; `W(4,'photo')` FLASH: everyone on one leg, arms out, D in the middle, M in front. A chair in the door window behind. | the photographer's lens: a slow push, then a freeze-shake on the flash |
| 5 | 16.6 | froom, KITCHEN (+ BUS cut) | `W(5,'dad')` Dad asleep standing at the tall table, swaying; `W(5,'face')` faceplant into the mashed potatoes (splat). `W(5,'dinner')` a 0.6 s BUS insert is optional (kids standing, the seats chained down) if SCRIPT's beat wants it. Grandma asleep on a broom by the fridge. | side 3/4 at table height, crash-in on "face" |
| 6 | 19.8 | froom, KITCHEN | `W(6,'i'm')` D waves to the lens (glasses glint), `W(6,'mia')` M (red ribbon) grabs the kitchen stool two-handed and spins it upside down: LIMP. | D medium (25 % face), whip-pan to M on "Mia" |
| 7 | 23.1 | froom, KITCHEN | `W(7,'they')` M strokes the flipped stool's leg, pouting; `W(7,'mia')` Mom (in the door) flips it back: `W(7,'back')` it SHIVERS awake. | M low-angle; crash-in on PUT IT BACK onto Mom |
| 8 | 26.5 | froom, BAKERY | `W(8,'at')` M at the counter, D beside her, the baker behind; `W(8,'yawned')` M yawns; `W(8,'scrape')` the mint hero stool SLIDES from the window ledge in behind her knees. | design still 4 (B(4.2, 2.35, 0.9) -> B(-2, 0.95, 0.6)) easing in; crash-in on SCRAPE to the stool at her knees |
| 9 | 30.5 | froom, BAKERY | `W(9,'i')` D grabs M under the arms an inch above the cushion; `W(9,'gulp')` the lid snaps; `W(9,'ribbon')` her red ribbon is GONE (a ribbon tail in the seam), her hair loose. | low on the stool + both, crash-in on GULP |
| 10 | 33.8 | froom, BAKERY | `W(10,'mia')` M flips the stool (limp, mouth up), hands on hips; `W(10,'put')` the baker (offscreen voice) / D: the baker flips it back, SHIVER. | M + stool full figure; crash-in on PUT IT BACK |
| 11 | 37.0 | froom, HALLWAY | `W(11,'after')` D out of the gym end (+Z), jelly-leg wobble; `W(11,'three')` three school chairs slide after him from the door. | design still 5 (H(0.2, 1.85, 6.2) -> H(0.2, 1, -3)): pull back as he comes forward, chairs behind him |
| 12 | 40.4 | froom, HALLWAY | `W(12,'every')` every chair in the hall creeps; `W(12,'except')` push onto the three FLIPPED by the far door, dead still; `W(12,'the#1')` D points. | design still 9 (H(0.4, 1.6, -1.6) -> H(2.6, 0.5, -5.6)) |
| 13 | 44.4 | froom, CLASSROOM | `W(13,'my')` the teacher at her standing desk, sighs; `W(13,'chairs')` behind her, a chair a stud closer. | medium on her (25 %), the chair rack-focus behind |
| 14 | 47.9 | froom, BATHROOM | `W(14,'i')` D leans on the sink, panting; `W(14,'the')` the toilet seat LIFTS by itself; `W(14,'nope')` D backs out. | mirror-side 3/4; a slow push on the seat |
| 15 | 51.2 | fgold, OUR PORCH | `W(15,'then')` Dad up the path (hard hat, work boots, 2 grocery bags), swaying; D + M on the path. The swing to frame left. | design still 0 (P (31.4, 2.3, -6.2) -> L (35.9, 1.85, -12.0)), a slow drift right |
| 16 | 55.4 | fgold, PORCH | `W(16,'behind')` the swing unhooks ChainL, slides across the boards; `W(16,'scrape')` SCRAPE: it's behind Dad. | low on the deck boards, crash-in on SCRAPE |
| 17 | 58.5 | fgold, PORCH | `W(17,'i')` D pulls Dad's arm, `W(17,'mia')` M pulls D (a 3-person chain, leaning back); `W(17,'his')` Dad's knees give. | side wide (all 3 + the swing), eyes in the top 40 % |
| 18 | 61.7 | fgold, PORCH | `W(18,'the')` the swing slides under Dad; `W(18,'gulp')` GULP: gone; `W(18,'just')` his hat on the boards; `W(18,'and')` ONE WORK BOOT drops; groceries roll. | crash-in on GULP; then low on the hat + boot |
| 19 | 66.1 | fgold, MAIN ST -> SQUARE | `W(19,'the')` the swing rolls off the porch, down the steps, east along the north walk (2 cuts), the Big Chair on the skyline; `W(19,'burped')` it climbs in, BURP + the trumpet toot. | design still 6 (from our steps, P (36.6, 2.35, -9.4) -> L (104, 3.2, 0)), then a long lens from the square's west edge |
| 20 | 68.9 | fnight (indoor), LIVING | `W(20,'mia')` M on the couch-arm (standing!) holding Dad's hat; chairs upright creep round her; `W(20,'she')` she doesn't flip one. | slow push from the dark doorway; the window glow + one lamp |
| 21 | 72.2 | fnight, SQUARE | `W(21,'at')` D + M sneak in along the north walk; `W(21,'the#1')` the Big Chair snores (the cushion breathing, a bench twitches). | design still 2 (P (87, 3.1, 10.5) -> L (103, 2.6, -2)) |
| 22 | 75.2 | fnight, the STAGE | `W(22,'i')` D steps on the squeaky plank (centre stage, `MAP.Squeak`); `W(22,'two')` the BUTTON EYES pop open + glint. | design still 7 (behind D on the stage, P (89.4, 3, -16.7)); crash-in on the eyes |
| 23 | 78.1 | fnight, the 4 STREETS | `W(23,'every')` chairs roll in on all 4 streets; `W(23,'couches')` / `'benches'` / `'dentist'` / `'high'` one quick cut each (0.6-0.8 s, the camera at the square's edge looking out down each street). | 4 eased dolly-backs |
| 24 | 83.0 | fnight, the TRAP | `W(24,'scrape')`, `'scrape#1'`: the ring closes (r 9 -> 5 -> 1.4); `W(24,'until')` D + M back-to-back. | crane-down top-ish 3/4 ring -> tight 2-shot (both faces 25 %) |
| 25 | 87.9 | fnight, TRAP | `W(25,'mia's')` M's knees buckle; `W(25,'i')` D holds her up; `W(25,'my')` D's legs shake. A bench an inch closer. | design still 3 (P (97.6, 1.95, 9.2) -> L (103.6, 3, -0.6)), D + M facing the lens, the Big Chair behind |
| 26 | 91.3 | fnight, TRAP + Big Chair | `W(26,'the')` the Big Chair LEANS down, mouth wide; `W(26,'inside')` the pit; `W(26,'dad's')` Dad's hand waving inside; the button eye reflected in D's glasses. | low between D + M looking up into the mouth; insert on the glasses |
| 27 | 96.7 | fnight, TRAP | `W(27,'then')` D sees the bakery hero stool in the ring; `W(27,'and')` flashback inserts (6 / 10 / 12, desaturated); `W(27,'every')` "went still". | rack from D to the stool |
| 28 | 101.2 | fnight insert | `W(28,'a')` the stool's lid opens (mouth = cushion); `W(28,'upside')` it is flipped: the lid snaps at the sky. | clean low insert, the stars behind |
| 29 | 105.1 | fnight, TRAP | `W(29,'mia')` D whispers; `W(29,'flip')` M grins back, cracks her knuckles. | M medium (30 %), push |
| 30 | 106.8 | fnight, TRAP | `W(30,'flip')`, `'flip#1'`, `'flip#2'`: M flips chair after chair (two-handed spins), `W(30,'stool')` / `'bench'` / `'high'` each its own cut; `W(30,'every')` D flips a couch; all LIMP. | whip-pans between flips, cut thumps |
| 31 | 112.2 | fnight, SQUARE | `W(31,'the')` the Big Chair looms; `W(31,'too')` "too big"; `W(31,'the#2')` the town runs in (pajamas, nightcaps, slippers) from the 4 streets; `W(31,'everyone')` D on the stage pointing: 4 teams on the 4 feet. | wide from the stage over D's shoulder (still 7 framing) |
| 32 | 117.0 | fnight -> fsun, SQUARE | `W(32,'thoom')` THOOM: the Big Chair tips onto its back (dust); `W(32,'upside')` it coughs up shoes, coins, a trumpet... | crash-in + shake on THOOM; then wide as stuff arcs out |
| 33 | 120.0 | fsun, SQUARE | `W(33,'a')` a marching band (1925 uniforms) staggers out playing; `W(33,'the')` the mailman from 1987 (mailbag, "1987" letters); `W(33,'and')` Dad, crumbs + lint, Mia's ribbon on his head, still holding a grocery bag. M runs to him. | 3 eased reveals, Dad's 2-shot with M (faces 25 %) |
| 34 | 125.1 | fsun, SQUARE | `W(34,'it')` D picks up coins; `W(34,'like')` dazed people sitting up in the pile. | low over the coins, rack to D |
| 35 | 129.1 | fsun, SQUARE | `W(35,'the')` every chair upside down; the town sits on the flat bottoms; Dad + M on the flipped Big Chair; Grandma lying on a flipped couch; `W(35,'first')` the sign now RESTING SINCE TODAY. | big wide from the trap at sunrise, a slow crane up |
| 36 | 132.7 | froom, BAKERY | `W(36,'mia's')` M with the CHAIR FLIPPER badge; `W(36,'she')` she stands on an upside-down stool reaching a shelf; `W(36,'twitched')` it TWITCHES. | still 4 framing, push to the stool on "twitched" |
| 37 | 136.6 | fsun, SQUARE | `W(37,'now')` D walks toward the lens through the upside-down chairs; `W(37,'so')` stops, looks into the lens; `W(37,'which')` beat; black + 1 s SCRAPE. | slow push to a medium (face 30 %, never tighter) |

## 3. Design proof (real stills, 540 x 960, `TEST=design19`; page errors 0)

`TEST=design19 STILLS=<dir> SHOTS=0,1,2,3,4,5,6,7,8,9 FRAC=0.5 node src/render.js stills 540 960`
Final set: `/tmp/claude-0/s/949951425115/scratchpad/s19chair/design/final/shot00..09.jpg` + `contact.jpg`.

| still | what | look | mean luma | checked |
|---|---|---|---|---|
| 0 (a) | THE PORCH with the swing by day: Dad on the deck (y 0.585), D + M on the path, the honey-oak swing on its chains | fday | 138.7 | feet on deck / path, glasses, swing reads against the white rails |
| 1 | Main Street from the west end: the Big Chair on the skyline | fday | 131.4 | the chair reads red at the end of the street |
| 2 (b) | NIGHT SQUARE block-out: the Big Chair to scale (12 studs = 6.6 m) with D / M / Dad near the trap | fnight + night19 | 91.3 | R6 scale vs the chair (2.4 x Dad), lit faces |
| 3 (b) | night: D + M in the trap facing the lens, the Big Chair + the sign behind | fnight + night19 | 89.0 | faces lit, glasses, hair dark |
| 4 (c) | THE BAKERY: the counter, the bread wall, the window ledge, the red stool + the mint hero stool mid-slide, M + D | froom | 169.9 | both stools read, faces in the top 40 % |
| 5 (d) | THE SCHOOL HALLWAY: three chairs sliding after D | froom | 165.4 | three chairs read behind D |
| 6 | from our steps east down Main Street (line 19) | fday | 151.9 | the Big Chair on the skyline |
| 7 | night, behind D on the stage (squeaky plank, y 0.82) looking at the Big Chair | fnight + night19 | 98.2 | D standing on the deck, not sunk |
| 8 | the layout from above (Main Street, both rows, the square, the 4 streets) | fday | 132.0 | layout |
| 9 (d) | the hallway: the three FLIPPED chairs dead still by the far door | froom | 169.6 | limp, legs up, on the floor (flipRest) |

Measured (log `VIEW` lines): Daniel 2.23-2.24, Mia 1.72-1.73, Dad 2.72-2.73; feet = the floor under them in every view (path 0.016,
walk 0.12, porch 0.585, stage 0.82, square 0.02, rooms 0).

Known limits of the block-out (for the next parts): the Big Chair is small on the long Main Street skyline (still 1: ~4 % of the
frame); shots that need it to read from the street keep fov ~85 and put the camera at x >= 60 (or on the porch steps, still 6). Benches
are `st_bench_park` placeholders. The kitchen / living room / bathroom / classroom / bus are not placed by the design part.
