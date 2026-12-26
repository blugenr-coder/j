# #20 "I Was Too Big For The Door" - STAGING (design part, 2026-12-26)

Replaces #19's STAGING. Story: `docs/SCRIPT.md` (THE WORDS DO NOT CHANGE). Assets: `docs/ASSETS.md`. The narration is the user's
real recording (`build/timing.json`, 38 lines, 138.4 s), but every cue below is still a WORD key `W(line, 'word')` (a repeated
word = `'word#1'`, 0-based), never seconds. Line starts are given only to size the shots.

## 0. Grammar (#15 + #13 + #18 + #19)

- **The camera never sits still**: every sub-shot is an eased move (push / drift / arc / crane, 0.4-1.2 m over the shot, more
  for the giant shots); on the PEAK words a crash-in (0.18 s ease-out to ~60 % distance + a 1-frame shake): `W(0,'Stompers')`,
  `W(1,'stepped')`, `W(11,'bonked')`, `W(13,'DOOR')`, `W(18,'Ping')`, `W(21,'buried')`, `W(25,'shattered')` (+ each of the
  4 clauses), `W(26,'grabbed')`, `W(27,'RUN')`, `W(28,'huge')`, `W(30,'FIFTH')`, `W(31,'exploded')`, `W(32,'crop')`,
  `W(37,'creaking')`. Stomper footsteps = a 0.25 s shake each (`W(24,'Five')`: four of them).
- fov 85 (the engine's lens); shot median ~2-2.3 s; cut on SENTENCE starts (`W(i, firstWord)` - 0.04 s), never mid-word.
- **Hook frame 0 is mid-action**: a kid is mid-stride THROUGH the Old Door (front foot on the step, back foot still behind the
  plank line), the red flash already at 0.35; a hard cut at `W(0,'every')` to the night ridge: three Stompers standing up
  under a FULL moon; a footstep shake on `W(0,'come#1')`.
- One-word lower-case captions only (the engine's caption track). NO other UI: no title text, no labels, no Zzz bubbles drawn as
  UI, no counters. In-world text is fine: the carving, the WELCOME mat, banners, the marker door on Daniel's forehead.
- Eyes in the top 30-45 % of the frame; named faces 15-35 % of frame height; ZOOMED OUT (never a tight head crop).
- **The mountain ridge with its Stompers is in EVERY outdoor shot** (the lens looks into the north half; exceptions: line 9
  is the bedroom, line 28's shadow shot looks south from the Door - the ridge reflected in nothing, so the Stomper with Kyle is
  the threat in frame - and the line 33 throw looks north anyway). Moon phase per night (section 3).
- Quality bar: feet on the floor (`SET.groundFeet`; Stompers: feet on `SET.ridgeY` / y 0.02), no T-poses, nothing through
  anything (Stompers stay out of house volumes: section 1c), the camera never inside geometry (trees on the meadow: keep
  P > 2 m from any `nt_*` trunk; the crane shots above 15 m), no z-fighting (setts / mats carry a polygon offset), Daniel's
  glasses on every face, his hair blue-black under every look, day mean luma >= 80, night >= 60 with faces lit (`SET.night20(1)`).

Looks (sets.js LOOKS, tuned by this pass): `fday` (the square by day: key light from the SOUTH-east `[0.38, 0.78, 0.5]` so faces
turned to a north-looking lens are lit; fog 160..1100 so the ridge at 280 m reads), `froom` (the bedroom), `fnight` (moonlight,
fog 150..950; + `SET.night20(k)` lamp pools), `fsun` (the morning, fog 160..1100; + `SET.moon20(1, { day: true })` the pale moon).

## 1. Layout (`web/story/m20/square20.js`; town-local, origin S0 = world (0, 0, -1500); `SET.sq(x, y, z)`; x EAST, z SOUTH)

### 1a. Plan (NORTH = -z = the mountain is UP in this drawing)

```
      z -520  back range (blue-grey, 110..170 m) ..........................................................
      z -280  THE CREST  (62..96 m; the saddle / pass at x ~ 4 = where the Stompers stand)   MOON 17.5 deg W, 30 deg up
      z -70   ridge foot ------------------------------------------------------------------------------- meadow + pines
      z -29   ===TOWN WALL x -66..66 (a intact / b half rubble / g gap + a Brick kid)===  sandbags z -26.6, rubble
              (queue of kids waits here, z -14 .. -24, seen through the arch)
      z -18   [FLATTENED HOUSE -33] |                                   | [house b 33]
      z -12   [W row x -33,          |      OLD DOOR (0, 0.02, -12)      |  E row x 33,
      z  -6    faces +X, lots       |      front +Z (out to the square)  |  faces -X ]  [house c 33]
      z   0    z -6, 6, 18]  lane   |----- the sett path ---- lane -----|  lane
      z   6   [house  -33]          |      FOUNTAIN (0, 0.02, 7) r 4.6   | [house a 33: BALCONY]
      z  18   [house  -33]          |  hay cart (-16, 16)                | [house b 33]
      z  26   ---------- square edge: cobbles x -26..26, z -26..26, setts 0.8 wide --------------
      z  34   [S row c -24] [a -12]   SOUTH STREET x -5..5    [b 12] [c 24]   (face -Z, north)
      z  48+  backdrop rows (flat roofs), then the low wooded HILL RING (r 300..460) east / south / west
```

### 1b. Spots (MAP, world coords; `SET.sq` to place more)

| spot | where (town-local) | use |
|---|---|---|
| `MAP.Door` / `MAP.DoorThrough` | (0, 0.02, -12) / the arch centre on the step top y 0.32 | the walk-through (0, 2, 10-12, 37); the step is a registered floor |
| `MAP.DoorBonk` | (0, 3.92, -12) | the arch crown underside: 3.6 m over the step; Daniel (2.23) is 1.4 m short of it, so the BONK (11) is a gag: the frame "lowers" for one frame (props part) |
| `MAP.DoorCarve[1..5]` | panel centres x -1.72, -0.86, 0, 0.86, 1.72 at y 4.97, z -11.5 | carving inserts (8, 29, 35); panel 5 = the two giant feet |
| `MAP.DoorLight` | the Door front, y ~2 | the white-hot light (28) + the column origin (31) |
| `MAP.Fountain` / `FountainWaterY` / `FountainRimY` | (0, 0.02, 7) / 0.57 / 0.77 | the splash (17), the crowd hides behind it (27) |
| `MAP.WallGaps[0..5]` | x -51, -33, -15, 3, 15, 39 at z -29, feet y 0 | the Brick kids IN the wall (7, 16, 21) |
| `MAP.Sandbags[]` | x -14, 9, -38, 30 at z -26.6 | line 21 (Daniel buried: the stack at x 9 has 15 separate bags `Bag00..14`) |
| `MAP.Roofs[]` | every row house roof (y 8.13 two storeys / 11.9 three) | Puff floats kids onto the roof (6) = `MAP.Roofs` west row z 6 |
| `MAP.Balcony` | E-row house a at (33, 0, 6): its BalconySpot, y ~4.3 | the toddler falls (5); Stretch stands at (-14, 0, 4) and reaches 45 m across |
| `MAP.FlatHouse` / `MAP.WelcomeMat` | (-33, 0, -18) / (-28.1, 0.03, -15.8) | line 1 |
| hay cart | (-16, 0.02, 16) | line 25 (the popped Puff drops in) |
| Stomper marks | `MARKS20` (section 3) | every outdoor shot |

### 1c. Scale (measured in the design stills, `VIEW` lines of the log)

- R6: Daniel **2.23** (= 5 studs), Mia 1.72, Dad 2.72; crowd kids ~2.2, adults ~2.3.
- Houses `t20_house_a/c` x 1.3: roof **8.13** (parapet 8.8); `house_b` (3 storeys) 11.9 roof. A 2-storey house is 10.4 x 9.1.
- **Stomper 25.9 m** (= 2.9 x a 2-storey parapet, 3.2 x its roof): shoulders 17.4, head top 25.9, foot 5.6 x 7.6 (the
  flattened house's print), fist cavity fits one R6 (Kyle) with head + one arm out. Its footprint is ~19 x 14 m: in the
  square it stands only in open cobbles (x -18..18 south of the Door, or the meadow), never through a house.
- **Giant Daniel x 25 = 56.0 m**: head 30 m above a Stomper's head (32: "past the Stompers" holds with margin), a fingertip
  pinch (33) = his hand ~4.5 m wide, an R6 Kyle fits between two fingers.
- Old Door: step 0.32, opening 2.2 wide, crown 3.92, lintel top 5.5, cornice 5.7 (5.7 m portal); New Door (37) = x 2 (crown
  7.8, top 11.4): Mia (1.72) walks under it with 6 m to spare.
- Wall 2.4 high (a kid's head shows over a half-rubble run), the gap 1.15 wide (one Brick kid, shoulders 1.0, fills it).
- Stilt legs 7 .. 8.4 m (the hip at a 2-storey roof); Puff ball = 2.5 x the torso height (~2 m) with the head, arms and legs
  moved out onto it; Stretch arms = 10 segments, 1 .. 20 x arm length (20 x = 18 m; line 5 needs ~45 m: the act part sets
  ext ~50 - the chain is per-segment so any length works).

### 1d. Sightlines (stills 06, 08, 09, 12; the line 28 SHADOW itself is not yet visible in a still: ASSETS.md section 5)

- **Shadow shot (28)**: the white-hot Door light LOW at the Door front (0, 0.75, -10.9) (`SET.doorLight20`) BEHIND Daniel;
  Daniel runs from (2, 0, -5) toward the Stomper holding Kyle at (21.5, 0, 6) (east side, facing west); the ray light ->
  Daniel runs SSE and lands on the SOUTH ROW house front at x ~13.7 (house x 12, z 29.5), clear of the fountain (5.9 m from its
  centre) and of the Stomper: magnification 40.4 / 5.9 = 6.8 x, so his 2.2 m body throws a ~11 m shadow from y 0.75 up past
  the 8.8 m parapet. The lens must NOT sit at the light (it would hide the shadow behind him): low (y 1.0) behind the Door and
  2-3 m to its east, (3.2, 1.0, -17.5) looking S to (8, 4.5, 26) (shot09). NB facing south, EAST is screen LEFT. This is the one outdoor shot with NO ridge (it looks south): the threat in frame is the Stomper with Kyle.
- **Kyle's POV from the fist (29)**: the fist at ~(1, 10.5, -1) (the Stomper at (6, 0, 6) facing north, its right arm raised:
  the cavity world point = `CavityR`), looking N at the Door's carving (12.2 m away, slightly down: the five panels read as one
  band), the wall + the ridge + the full moon beyond; pan down to Daniel's shadow feet on the cobbles at (2, 0.02, -3).
- **Hook cut (0)**: the lens crane over the upper slope at (8, 52, -168) (18 m above the ground there) looking N up to the crest: three Stompers stand up
  on the saddle, the FULL moon above their heads to the left.
- **The square reads from the south**: a lens at (3.4, 2.1, -1.2) looking N at the Door has the carving, the wall, the ridge
  and the Stompers in one frame (still 0).

## 2. Per line

`W(i,'w')` = the word's start. Sub-shots are sized ~2-2.3 s. Characters: dan (Daniel, av2_daniel + glasses), mom, mia, kyle =
`v29` (av_crowd_14, red messy hair; black T-shirt by the cast part), mayor (av2_mayor: top hat + sash by the cast part), kids
v28-v35, adults v0-v27. Roles: `SET.role20(id, 'brick' | 'stilt' | 'stretch' | 'puff', o)`.

| line | words (start) | action / poses (R6) | camera idea | look + moon / Stompers |
|---|---|---|---|---|
| 0 | In this town... (0.14) | HOOK. Frame 0: kid v30 mid-step through the Door (walk phase 1.2, front foot on the step), red flash 0.35 -> BRICK skin on at `W(0,'changes')`, he flexes (`cheer`) on `W(0,'body')`; queue behind. `W(0,'every')` HARD CUT: night, three Stompers rise from a crouch on the crest (crouch 1 -> 0 over 1.2 s), cracks 0.3 -> 1.6; `W(0,'come#1')` one step, shake. | A: low 3/4 front of the Door (2.6, 1.55, -7.6) push-in 0.8 m. B: crane at (8, 52, -168) over the upper meadow, tilting up 3 deg to the crest (shot06; closer is better: see ASSETS limits) | fday; then fnight + `SET.moon20(1)` FULL; `marks20('hook')` |
| 1 | Rock giants. (7.73) | `W(1,'One')` a Stomper foot (block-out: the foot alone, sole down) comes down on the house (insert, 0.6 s), `W(1,'Only')` the flattened slab, push to the WELCOME mat. | A: Stomper feet low angle. B: (-22.5, 4.6, -13.8) over the slab, slow push to `MAP.WelcomeMat` | fday; `marks20('day1')` on the ridge behind |
| 2 | The Door gives you... (11.88) | four kids step through one after another: flashes red / green / purple / yellow on `W(2,'one')`, `W(2,'of')`, `W(2,'four')`, `W(2,'bodies')` (each one gets its role on its flash). | the Door from the south, wide, drift right; Stompers sitting on the ridge in frame | fday; day1 |
| 3 | Red is Brick. (13.72) | `W(3,'Boulders')` a boulder (rubble block) hits a Brick kid (v28) and crumbles; he brushes his shoulder. | side-on, crash-in on `W(3,'bounce')` | fday |
| 4 | Green is Stilt. (15.89) | Stilt kid v33 (legs 8.4: hip at the roof) steps over the W-row house (z 6) in one stride (leg joint X swing, the far foot on the lane). | low on the lane looking up past the roof; the ridge behind | fday |
| 5 | Purple is Stretch. (18.05) | toddler (a small kid, x 0.6) slips off `MAP.Balcony` at `W(5,'Rubber')`; Stretch kid v34 at (-14, 0, 4) shoots both arms across (ext 0 -> 50 in 0.4 s), catches at `W(5,'catch')`. | over Stretch's shoulder looking E at the balcony, whip-pan with the arms | fday |
| 6 | Yellow is Puff. (20.52) | Puff kid v35 balloons (ball 1 -> 2.5 over 0.5 s), floats up (float 0 -> 8.3) holding a chain of 3 little kids by the hand, sets them on `MAP.Roofs` W-row z 6. | crane up with them, the ridge rising behind the roofline | fday |
| 7 | Brick kids are our wall. (23.44) | night; Brick kids in `MAP.WallGaps` 2-4, eyes 'closed', one head nodding, a pigeon on one head. | slow track along the wall (z -24), eye level 1.6 | fnight (no moon phase change: it is a "they always" gag: half moon); `marks20('night1')` far |
| 8 | Above the Door... (26.26) | the carving insert: four bodies, then the fifth panel's feet; `W(8,'carver')` an old woman (crowd adult) shrugs beside the Door. | (0.7, 3.5, -6.2) -> (0.15, 4.85, -12.4): slow push to panel 5 on `W(8,'two')`, 1 s hold | fday |
| 9 | I'm Daniel. (31.26) | BEDROOM: Mom holds the huge hoodie on Daniel in front of the standing mirror (sleeves a foot past his hands, hem at the knees: the cast part's BAGGY hoodie), Daniel flat face; Mom beams on `W(9,'grow')`. | over the mirror's shoulder: Daniel + Mom AND their reflection | froom (room17 bedroom) |
| 10 | On my birthday... (35.73) | the line in the square (6 kids + Daniel last), bunting, crowd (Mia waving); Kyle (v29) through: red flash `W(10,'Brick')`, knuckle crack with gravel on `W(10,'Cracking')`. | the line from the side (x -6), drift along; then Kyle 3/4 front, crash-in on 'Brick' | fday; day1 |
| 11 | Then me. (38.97) | Daniel walks to the arch (walk with dist), BONK on `W(11,'bonked')`: head snaps back, glasses fly 0.3 m (props), wood dust puff at `MAP.DoorBonk`. | side-on wide (the arch towering 1.4 m over him: the gag), crash-in on 'bonked' | fday |
| 12 | I came out... (42.23) | Daniel steps out, no flash, sleeves flapping (arm sway), glasses back on; silence. | front, slow push; the ridge behind the Door | fday |
| 13 | Kyle yelled... (45.71) | Kyle points (`point`), mimes walking through a door (walk-in-place + an imaginary door push). | Kyle 3/4, crash-in on `W(13,'DOOR')` | fday |
| 14 | The square cracked up. (49.3) | crowd laughs (bouncing `cheer` 0.5); Mayor laughs hardest, pats Daniel's head on `W(14,'Mayor')`, hands him a MOP on `W(14,'mop')`. | wide over the crowd -> 2-shot Mayor + Daniel | fday |
| 15 | Somebody drew... (52.66) | a kid draws the forehead door (marker); Daniel's trembling lip. | close-ish 2-shot (faces 30 %), then Daniel alone | fday |
| 16 | Half moon. (55.56) | NIGHT 1: a Stomper (at (23, 0, -49) behind the wall, reach 0 -> 0.85) arm over the wall at `W(16,'reached')`; Brick kids push it back; Daniel runs to the wall with the mop. | still 2's lens (12, 1.9, -15) -> push; the HALF moon upper left | fnight + `moon20(0.5)`; `marks20('night1')` |
| 17 | A Puff kid... (58.81) | Puff girl scoops Daniel by the hood (Daniel `carry`-style hang), floats, pats, drops him in the fountain on `W(17,'fountain')` (SPLASH, `MAP.FountainWaterY`). | follow them up, then a high angle on the fountain | fnight, half |
| 18 | The Door creaked. (62.49) | background, behind the fountain: the Door creaks, `W(18,'Ping')` one nail pops (`SET.doorState20({ gone: [7] })` + the nail prop arcs to the Mayor's feet); Mayor shrugs on `W(18,'wood')`. | from the fountain (Daniel dripping, foreground left) to the Door behind | fnight, half |
| 19 | Next day... (67.02) | Daniel mops near the Door; Door bulging (`bulge` 0 -> 1 over the line), leak strips on (`leak` 0.8). Ridge: `marks20('day2')` (lower, closer). | low over the bucket toward the Door, the ridge behind | fday |
| 20 | Warm. Humming. (69.84) | Daniel's palm on the planks, warm glow on the hand; `W(20,'Stilt')` a Stilt leg steps over him + the bucket. | close on the hand (DD drift), then low wide as the leg passes | fday; day2 |
| 21 | Three-quarter moon. (72.93) | NIGHT 2: two Stompers pound the wall (at the wall, reach + stomp); Brick kids cracking (`role20(id,'brick',{crack:1})`); Daniel stacks sandbags at `MAP.Sandbags[1]`; `W(21,'buried')` the stack falls on him (bags = separate nodes), only his glasses poke out. | wide from behind the sandbags looking N (the THREE-QUARTER moon), crash-in on 'buried' | fnight + `moon20(0.75)`; `marks20('night2')` |
| 22 | The Door spat three nails. (77.63) | three nails fire out (`gone: [3, 9, 14]` + props: one sticks in a lamp post), leak pulsing with the footsteps then the heartbeat (`leak = 0.5 + 2 * pulse`). | behind Daniel's buried head toward the Door | fnight, 3/4 |
| 23 | And my sleeves... (81.86) | Daniel digs out, looks at his arms: the sleeves at the wrists (cast part: rig x 1.05). | medium, his face 25 % | fnight, 3/4 |
| 24 | Full moon. Five Stompers. (83.97) | NIGHT 3: five Stompers come down the ridge (`marks20('night3', { t })`, walk), cracks 1.6. Four footstep shakes. | low in the square looking N past the Door: the ridge with all five + the FULL moon | fnight + `moon20(1)` |
| 25 | The wall shattered. (86.14) | 4 hard cuts < 1 s: wall shatters (wall pieces -> rubble, Bricks fly, Kyle tumbling); Stilts fall like pins; two Stretch arms knotted; a swat pops a Puff (ball 2.5 -> 1) into the hay cart. | 4 crash-ins | fnight, full |
| 26 | A Stomper grabbed Kyle. (90.78) | Stomper at (6, 0, 6) facing N: fist (`GripR` closed) around Kyle (at `CavityR`, head + one arm out), lifts toward the mouth (the face crack glow 1 -> 3). | low under the arm, tilt up with the lift | fnight, full; the other four in the square / at the wall |
| 27 | Everyone screamed... (93.74) | crowd behind the fountain screams; Daniel looks at them, beat, then sprints AT the Stomper (`run`), mop dropped on `W(27,'At')`. | from behind the crowd, then a low front of Daniel running | fnight, full |
| 28 | Behind me, the Door blazed. (97.35) | the Door WHITE-HOT (`doorState20({ hot: 1.2, leak: 4, bulge: 0.8 })` + `SET.doorLight20(600, aim)`); Daniel runs from (2, 0, -5) toward the Stomper at (21.5, 0, 6); his shadow climbs the south-row fronts, `W(28,'huge')` crash-in on the shadow. | **section 1d**: low (y 0.7) at the Door step looking SSE; NO ridge (looks south) | fnight, full; the Stomper + Kyle in frame |
| 29 | From that fist... (101.64) | Kyle's POV from the fist: the carving, `W(29,'Two')` push to panel 5, `W(29,'shadow')` pan down to the shadow's feet; match-cut overlay feet onto feet on `W(29,'matching')`. | section 1d (Kyle POV) | fnight, full |
| 30 | "THE FIFTH ONE DIDN'T FIT!" (106.47) | Kyle yells (face 'shock'), snaps off a brick knuckle (gravel), throws: it arcs across the square into the white-hot frame. | Kyle in the fist from beside the Stomper's head; follow the arc down | fnight, full |
| 31 | The Door exploded. (110.29) | `W(31,'exploded')`: Debris visible + flying (props part), the light column bends from the Door to Daniel's chest on `W(31,'chest')`; he rises onto his toes. | wide low from the side: Door left, Daniel right, column between | fnight, full |
| 32 | And I grew. (112.91) | the GROW 1x -> 25x over ~3 s (`scale` lerp; glasses scale with him), hoodie baggy -> fits -> CROP TOP at `W(32,'crop')`; `W(32,'roofs')` past the roofs, `W(32,'Stompers')` his head clears the Stomper's head. | low, tilting up (the lens does not climb: he leaves the frame top, then a wide from the south (5, 2.4, 40) shows him over the Stompers: still 7) | fnight, full |
| 33 | I plucked Kyle out... (117.23) | two-finger pinch at `W(33,'fingers')`, sets Kyle down; `W(33,'Threw')` lifts the Stomper and throws it N over the ridge; dust plume beyond the crest. | wide from the south-west, the ridge + moon behind | fnight, full |
| 34 | The other four... (120.45) | four Stompers look up (head pitch), at each other (head yaw), turn and RUN up the mountain arms pumping (walk phase x 2). | wide past giant Daniel's legs | fnight, full |
| 35 | I didn't get nothing. (123.6) | giant Daniel stands where the wall was (z -29); insert on `W(35,'role')`: the GiantTrace glows up from panel 5 (`GiantTrace` visible, TraceGlow on); sheepish grin, tugs the crop top on `W(35,'grew')`. | wide under the full moon from the square; the carving insert | fnight, full |
| 36 | Now I'm the wall. (128.76) | MORNING: Daniel sits cross-legged at z -40 (just N of the wall line, `sit`), Kyle on his shoulder with a thermos; Stompers tiny far away. | wide from the square looking N: the pale full day moon | fsun + `moon20(1, { day: true })`; `marks20('morning')` |
| 37 | They built a new door. (131.34) | the NEW door (`SET.newDoor20` visible, the old hidden); Mia skips through (no flash) on `W(37,'walked')`; `W(37,'creaking')` the creak, one nail pops (PING); hold 1 s on Mia's grin after 137.43; black. | the Door from the south, Mia front; slow push to her grin | fsun; morning marks |

## 3. Stomper marks + the moon (the clock)

| scene | lines | moon (`SET.moon20`) | Stompers (`SET.marks20(key)`) |
|---|---|---|---|
| hook flashback | 0 (after `W(0,'every')`) | FULL (1) | `hook`: 3 standing on the crest saddle (x -24, 6, 32; z -280 .. -286) |
| day 1 | 0-15 | none (day) | `day1`: 3 on the crest (dormant, glow 0.35) |
| night 1 | 16-18 (+ the line 7 gag) | HALF (0.5), lit on the right | `night1`: 2 on the upper slope (z -228 .. -236) + 1 at the wall (staged) |
| day 2 | 19-20 | none | `day2`: 3 lower (z -188 .. -200) |
| night 2 | 21-23 | THREE-QUARTER (0.75) | `night2`: 1 on the slope (z -140) + 2 at the wall (staged) |
| night 3 | 24-35 | FULL (1) | `night3`: 5 coming down (z -96 .. -150) then into town |
| morning | 36-37 | FULL, pale day moon (`{ day: true }`) | `morning`: 4 far beyond the crest (z -298 .. -312), small |

The moon sits 17.5 deg west of north, 30 deg up (`SET.moon20(k, { az, el })` moves it; the night key light follows it):
any north-looking lens with the pitch 5-20 deg up has it in frame upper-left.

## 4. Design proof (real engine stills, 540x960)

Run: `TEST=design20 STILLS=<dir> SHOTS=0,1,2,3,4,5,6,7,8,9,10,11 FRAC=0.5 node src/render.js stills 540 960` (one chromium).
Final stills: `/tmp/claude-0/s/949951425115/scratchpad/s20door/design/final/` (shot00..11 + contact.jpg). Page errors 0.
See `docs/ASSETS.md` section 5 for the table (luma per still).

## 5. Review 0 corrections (auto model review: world + Door + Stompers + grow; `TEST=rev20_0`, stills in `docs/review20_0.jpg`)

- **Line 0 B (the hook cut)**: the crane at (8, 52, -168) shows a grey mound with three small Stompers on it (luma 66, the
  danger does not read at a glance). Use the lens 58 m in front of the middle hook Stomper, on the side AWAY from the moon,
  at crest height + 12: `a = 21 deg; P = (mx + sin(a) 58, ridgeY(mx, mz) + 12, mz + cos(a) 58)`, `L = (mx - 4, ridgeY(mx, mz) + 21, mz)`
  with `[mx, mz] = MARKS.hook[1]` (rev20_0 view 18): the three stand up against the sky, cracks lit, the FULL moon over their heads.
- **Line 26 (the grab)**: a Stomper at (6, 0, 6) stands IN the fountain (basin r 4.6 at (0, 7): the left foot lands on the rim).
  Stand it at **(13, 0.02, 3) facing N (yaw PI)** with Kyle at (13, 0.02, -6); its feet stay on open cobbles (x 10..16).
- **Line 24 (five coming down)**: from the square at eye level the five are hidden by the pines and grey-on-grey against the
  mountain; tilt the lens up 10-15 deg (L y ~ 30) and/or start them on the open meadow (z -75 .. -110), not behind the trees.
- **The grow**: `SET.grow20` has two forms (dispatched in stompers20.js): cast20's `SET.grow20(id, p, ry, k, t, o)` (poses
  Daniel, tiptoe, hoodie baggy -> fit -> crop by k: USE THIS for line 32) and `SET.grow20(id, k, o)` (scales an already-posed
  R6). At k 1 Daniel is 57.3 m, feet on the cobbles (rev20_0 view 12/13), the crop top + belly + glasses read.
