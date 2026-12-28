# #22 "We Sleep Standing Up" shot list

- **Runnable:** `web/test/sl22.js` (`TEST=sl22`). It replaces `T.SUB[i]` and `T.SHOTS[i]` for all 37 lines (L0-L36) on the real #22 pieces: `m22/world22.js` (sets, boards, stone, rooms, looks), `m22/longman22.js` (the GLB Long Man rig `LM`) and the `cast22.js` pose helpers.
  - Every cut and every beat is keyed `W(line,'word')` (or `'word#n'`, the n-th occurrence, 0-based) or a line start / end (`ST(i)` / `EN(i)`) from `build/timing.json` (37 lines, the PIPER PLACEHOLDER). There are no absolute seconds: the user's recording only needs a new `timing.json`.
  - Stills: `OUT=<dir> FRAC=0.5 node /tmp/claude-0/s/949951425115/scratchpad/s22stand/shotlist/shots22.js` (one chromium at 540x960, about 70 s for all 77 shots). Use `SEGS=1,5,..` (1-based shot numbers) for a subset, `FRAC=0.02,0.5,..` for several frames per shot.
  - Contact sheets: `python3 /tmp/claude-0/s/949951425115/scratchpad/s22stand/shotlist/sheet.py <dir>` writes `sheet_N.jpg` (20 shots each) and `stats.txt` (shot, line, cut times, length, mean luma). `pick.py <dir> <out> S01 S04 ..` makes a 360x640 sheet of chosen shots.
  - Clips: `TEST=sl22 T0= T1= node src/render_range.js video 360 640 24`. QA: `TEST=sl22 LINES=a-b node src/qa22.js`. No clip and no qa22 run was made in this pass (section 6).
- **Format reference:** `docs/shotlist_21_ref.md`. Story, beats and clues: `docs/story22/SCRIPT.md`. Bug kinds to avoid: `strategy/BUG_AUDIT_19_21.md`.
- **Acts:** act1 = L0-L11, act2 = L12-L24, act3 = L25-L36. Copy `LN[i]` (stage + subs) from `sl22.js` into `act1.js` / `act2.js` / `act3.js`. The last shot holds 1.5 s past the last word (to 142.43 s).
- **Totals (final stills in `/tmp/claude-0/s/949951425115/scratchpad/s22stand/shotlist/final/`, one 540x960 still per shot at the middle of the shot):**
  - 77 shots. Median 1.78 s, mean 1.85 s, shortest 0.41 s (S42 `20fingers`, the in-between of CRASH and 'grabbed'), longest 4.32 s (S77 `36top`, the hold). Below the 2-2.3 s target: the Piper line lengths with two subs per line give ~1.8 s (section 6).
  - 16 crash-ins (section 5).
  - Page errors 0 in every round (r1, r3-r11, final).
  - Luma: day / dawn / dusk stills min 86.2 (S70 `33confess`), every one >= 80. Night stills min 60.0 (S45 `21yank`), every one >= 60 (after the exposure lift in section 1.3).
  - Contact sheets: `final/sheet_1.jpg` .. `final/sheet_4.jpg` (label: shot, line, length, luma). Per-shot table `final/stats.txt`; lens log `final.log` (lines `SL22 <line><tag> t P L`, plus `tap12` / `tapM` tip-to-target distances, `bed*`, `awn`).

## 1. Global rules

### 1.1 Camera (#15 / #13 / #18-#21 grammar)
- **fov 85, the camera is never still.** Every sub-shot has an eased move (`mv`, `arc`, `atCmv`, `danSide`, all eased with `eio`) plus a drift: `D0` medium, `DF` far, `DS` street, `DD` close, `DT` tiny (rooms). Exceptions: L10 `scared` / L23 / L24 (fov 75, close in the room / air), L19 `eyes` (fov 60), L26 `down` (fov 50 long lens straight down on the stone), L36 `top` (fov 90, the two beds are 4.5 m apart).
- **Cuts:** on sentence starts only (`E.CAM.cutOffset` 0.03 s before the word); the first sub of a line starts at the line start. L27 cuts on every phrase (the recap).
- **Crash-ins:** `B.crashIn(W(..), k, { lead: -0.02, dur: 0.2 })` on the peak words (section 5).
- **Framing:** eyes in the top 30-45 %, named faces 15-35 % of the frame height, zoomed out (characters + room / street readable). Lenses aim a little BELOW the head (`head(id) - 0.1..0.35`) so the eyes sit above the middle. Exceptions: the inserts whose prop is the point (green bread, the CLEAR YOUR DESK box, the stone, Mia's eyes).
- **Lens safety:** exteriors clamp `P.y >= ground + 0.35` (install loop). Room lenses stay inside `SET.qaRoomBox22` (all room lenses are `bd()` / `RM.at()` points inside the 7.6 x 5.6 x 3.4 room). Each sub logs `SL22 <line><tag> t P L` once.

### 1.2 World (pure functions of time)
- Per frame the install resets `LM` (hidden, `qaHeldBy` null), the bread, the desk box, `SET.stone22({})`, `SET.bedroom22({})`, the nightcap and the awning dent, then calls the line's `stage(t, tag)`, then the lens.
- `hideCast(keep)` parks every character not in the shot at y -200 (no stray extras inside a set).
- Rooms: `SET.useRoom22(key)` moves the moon shaft + room fill into the active room (`fam` our bedroom, `nb` the neighbours, `nur` the nursery, `fr` the friend's dad's room).

### 1.3 Looks and light
- `NIGHT` fnight (street), `BED` fbed (+ room `fam`), `DAY` fday, `DUSK` fdusk, `DAWN` fdawn (lines 31-33, before sunrise), `FLY` fflight (the air), `FIRE` ffire, `fsunrise` (L12 `sun`).
- The install lifts the exposure: x1.45 on `fflight`, x1.15 on `fnight` for L0 and L21 (the frames are mostly black sky; r8 stills were 48-58 luma, now 60-75). Faces in the air are lit by the moon key of the look. Keep this lift when the acts are written.

### 1.4 Contact / hand-over helpers (every change eased >= 0.25 s)
| beat | helper | timing |
|---|---|---|
| sleepers on boards (backs + feet on the board) | `SET.sleepOn22(id, board, t, { pillow, face, awake, lookAt, rattle, tremble })` | per frame, phase offsets 0.3-1.1 s between sleepers |
| Daniel falls off his snapped board | `SET.strapFall22('dan', BO.dan, t, W(11,'snapped'), { floor, dur: 0.5 })` | snap ON 'snapped', fall 0.5 s, lands +4 mm on the floor |
| lying on the floor | `SET.floorLie22(id, p, dir, t, { surf: floorM, turn })` | Mia at room (0, -1.85), Daniel (0.05, -0.42) under the sill |
| the Mayor's hand on the gold board, Daniel's hands on Mia's buckle | `SET.stIn22(id, p, ry, t, face, { reach: ramp(t, W(..), 0.4..0.5), reachAt })` | reach eased 0.4 s from 'his' (L5), 0.5 s from line start (L17) |
| baker waves the loaf | `SET.waveLoaf22` + `holdBread(grip)` (bread on the grip every frame, `SET.flies22`) | whole line |
| friend's dad leans out, thumbs up, box on the sill | `SET.leanOut22` + `SET.thumbsUp22`; box on `r.box.p` | whole line |
| Long Man window reach (hook, bakery) | `reachHouse(key, side, u)` -> `LM.reachPose` | u eased `sm(ST, W('takes'/'pulled'))`, out `sm(W('board'), ST(next))` |
| the tap (Mia's glass, the Mayor's shoulder) | `LM.tapArm('R', target, n, t, tTouch)` | zero speed at the touch, `tTouch = W(12,'tapped') + 0.05` / `W(32,'tap') + 0.05`; symmetric retract |
| the Mayor freezes on the tap | `SET.tapFreeze22('mayor', p, ry, t, tT)` | eased 0.25 s from the touch |
| the grab off the floor | `bedHold(t, W(20,'grabbed'))`: `LM.holdArm('R', C, n, { close })` | close 0.15 -> 1 over 0.35 s, THEN lift 0.6 s; `grabbed22` only once closed |
| Mia held in the fist | `SET.grabbed22('mia', C, ry, t, { anchor: 'torso' })`, `qaHeldBy = 'mia'` | per frame |
| Daniel on Mia's ankle | `SET.ankleHang22('dan', 'mia', t + 0.4, { slide })` + `SET.qaAllow22('dan','mia', arms/legs)` | slide 0 -> 1 eased `sm(W(24,'my'), EN(24))` |
| the squeeze | `highHold(t, { squeeze: ramp(t, W(24,'squeezed'), 0.35) })` | 0.35 s |
| the release | `release(t, W(30,'opened'))`: open `sm(1.8, 2.15)` (0.35 s), fall `LM.fallY` from +0.13 s | `qaHeldBy` cleared at open > 0.5 |
| the mid-air hug | `SET.fallHug22('dan', 'mia', p, ry, t)` + `qaAllow22` | y eased 6.5 -> 2.4 m above the awning, 'i' -> 'onto' |
| landing ON the awning | `SET.lieOn22(id, AW.P ± 1 m, AW.N, dir, t, { lift: SET.bounce22(t - ta, 0.45) })`, `SET.awning22(dent)` | `ta = W(30,'awning')`, bounce + dent 0.45 s; AW = the measured awning plane (`SET.planeAt22`) |
| the scratch | `SET.scratch22('dan', scratchAt(), t, { gy, scrape })` | paint 1 -> 0.2 eased 'scratched' -> 'underneath' |
| real beds + blankets | `SET.bedLie22(id, bed, t)` + `SET.blanket22` | beds measured once on the first ready frame (`beds()`) |

## 2. Shots per line

Format: `S## tag @ word` (still), set / look, who + pose, camera (P -> L, eased over the sub), beats. Room coordinates are `bd(x, y, z)` (our bedroom, local), town `tn(x, y, z)`.

### ACT 1 (L0-L11)

**L0 "In this town, if you lie down at night, the Long Man takes you."** NIGHT, Main Street, the hook house (`KEYS.hook`, window L lit + open).
- **S01 `hook` @ line start (frame 0, MID-ACTION):** the Long Man (29 m, `reachHouse`) bent over the house, his long arm and fingers already sliding into the lit window, the eyeless head and shoulders in the top of frame; the neighbour ('dad' cast) strapped asleep on his board inside (`sleepOn22`, eyes snap open after 'takes'). Lens: low from the street, 6 -> 5.2 m out and 8 -> 7.2 m to the side of the window, looking 25 % of the way from the window up to his head (scale: house + arm + head in one frame). Reach u 0.55 -> 1.0 eased to 'takes'. Drift DS.
- **S02 `wide` @ 'the':** the wide from up the street, all 29 m of him over the roofs, the moon behind. `tn(-1,9,88)->tn(-9,10,47)` drifting in. Crash-in 0.6 on 'takes'.

**L1 "He's four houses tall. His fingers slide through windows and pull you out."** NIGHT.
- **S03 `walk` @ start:** he walks up Main Street toward the lens (`walkStreet`, `LM.walkPose`, 1.6 s strides, THUD per plant), house rows for scale. Low lens `tn(-3.5,1.6,80)` looking at his chest height.
- **S04 `fingers` @ 'his':** close on the hook window, the fingers sliding in (u 0 -> 0.9 eased 'slide' -> 'out'); fov stays 85, DD drift.

**L2 "So nobody lies down. Ever. We sleep standing up, strapped to boards."** BED.
- **S05 `nb` @ start:** the neighbours' bedroom (`useRoom22('nb')`): Dad (v3, face 'snore'), Mom (v7), the kid (k2) asleep upright on their boards. Slow push.
- **S06 `fam` @ 'we':** OUR bedroom wide: Daniel + Mia by the window, Mom + Dad on the side wall, all strapped (`strapKids`, `strapParents`). This framing is repeated at L34 `beds`.

**L3 GAGS "Even our dog has a tiny board. Babies nap in hanging backpacks."** BED.
- **S07 `dog` @ start:** push-in on the dog strapped to its tiny board in the back-right corner (`dogGrump22`, grumpy brows). Quick (1.5 s).
- **S08 `babies` @ 'babies':** the nursery (`nur`): three babies in smiling hanging backpacks on the hook rail (`packs22`, `packBabies22`, kicking).

**L4 "The rule is carved on the big stone in the square."** DAY. **CLUE 1 (not narrated, held 2.3 s):**
- **S09 `stone` @ start:** low on the plinth craning up to the whole carving: AT NIGHT, IF YOU LIE + the crooked bright white DOWN (paint, drip) + THE LONG MAN TAKES YOU; two of the Mayor's servants (v12, v13) either side "cleaning" it. The white paint bucket is not modelled (section 6).

**L5 "The Mayor sells the boards. His own is gold."** DAY, the stall (front faces -x).
- **S10 `stall` @ start:** BOARDS FOR SALE, plain + double boards, the Mayor in FRONT of the stall beside the gold board, facing the customers. Arc around the gold board az -118 -> -106, 7.4 -> 6.6 m.
- **S11 `gold` @ 'his':** closer (3.6 -> 3.2 m): his near hand ON the gold board (`stIn22` reach eased 0.4 s from 'his'), happy face, red velvet straps readable.

**L6 "I'm Daniel. My little sister Mia's board is right next to mine."** BED.
- **S12 `dan` @ start:** Daniel awake on his board (glasses, blue hoodie, dark hair), looking at the lens.
- **S13 `mia` @ 'my':** pan right past the window to Mia asleep on hers (yellow pillow).

**L7 "Monday night, the baker waved green, fuzzy bread at us. "Fresh today!"** DUSK, the family's front porch. **CLUE 2.**
- **S14 `baker` @ start:** the beaming baker waves the bright green fuzzy loaf (flies) at Dad, who leans back worried.
- **S15 `bread` @ 'fresh':** close on the loaf in the baker's raised hand, Dad's face above it (held 'fresh' -> line end = 1.2 s + the line's tail, > 1 s). Crash-in 0.7 on 'fresh'.

**L8 "An hour later, a giant hand pulled him out. Board and all."** NIGHT, the bakery.
- **S16 `reach` @ start:** from the square, the Long Man's hand slides into the baker's upstairs window (u 0.3 -> 1 eased to 'pulled'), the baker strapped asleep inside (eyes open after 'pulled'). Crash-in on 'pulled'.
- **S17 `out` @ 'board':** wide from 20-22 m out of the bakery window: the arm drawn back out (u 0.6 -> 0), the window dark and empty.

**L9 "Next morning, the Mayor said, "His strap was loose." Then sold everyone triple straps."** DAY. (Daytime lie: safe.)
- **S18 `mayor` @ start:** the Mayor at his stall, arm up (the snapped strap), head shaking (sin, small amplitude), worried.
- **S19 `queue` @ 'then':** TRIPLE STRAPS banner unrolls (`banner22`, eased 0.6 s from 'then'), a queue of six townsfolk at the stall, the Mayor happy.

**L10 "Tuesday night, Mia's board rattled. "I'm not scared, Danny."** BED. **CLUE: she shakes while saying it.**
- **S20 `rattle` @ start:** Mia awake on her rattling board (`rattle: 1, tremble: 1`), face 'fake'; Daniel awake beside.
- **S21 `scared` @ "i'm":** closer on Mia (fov 75), trembling lip.

**L11 "Then my strap snapped. I fell flat on the floor."** BED.
- **S22 `snap` @ start:** Daniel's chest strap snaps ON 'snapped' (`strapFall22`), he tips off the board. Crash-in 0.75 on 'snapped'.
- **S23 `floor` @ 'i':** from above his feet end: flat on his back on the floor, eyes wide, the empty board above him.

### ACT 2 (L12-L24)

**L12 "The Long Man walked past me... tapped HER window... and the sun came up."** BED. **CLUE 3 (AT NIGHT).**
- **S24 `legs` @ start:** floor POV past Daniel's head up at the window: the Long Man's legs stride past outside (`walkPast`).
- **S25 `tap` @ 'tapped':** close inside the glass on Mia's side: ONE fingertip taps (`tapGlass` -> `LM.tapArm`, touch at 'tapped' + 0.05, zero speed). Lens 1.9 m inside the glass, slightly below.
- **S26 `sun` @ 'and':** orange sunrise floods the window (`bedroom22({ dawn })` eased 0.6 s from 'sun'), the legs walk away, Mia's eyes close (relief).

**L13 "I got it. He only looks in windows. The boards hold us right there."** BED. **THE WRONG THEORY (window-height shot).**
- **S27 `think` @ start:** Daniel on the floor below the sill narrowing his eyes ('determined') up at the boards.
- **S28 `band` @ 'the':** the WINDOW-HEIGHT lens, level at y 2.0, square to the back wall: the window band and both board head-rests line up in one horizontal band (Mia asleep in hers, her head inside the band; Daniel's empty board, its pillow in the band); Daniel on the floor is below the sill line.

**L14 "Wednesday night, my friend's dad yelled from his window, "Big promotion today!"** NIGHT. **CLUE 4.**
- **S29 `dad` @ start:** the friend's dad (groom cast) leaning out of his upstairs window, big grin, thumbs up (`leanOut22`, `thumbsUp22`); lens 3.8 -> 3.2 m out, below the sill.
- **S30 `box` @ 'big':** close on the cardboard box on the sill: plant, stapler, the CLEAR YOUR DESK note readable on a phone.

**L15 "His window smashed. Board gone. Straps still buckled."** NIGHT -> fbed `fr`.
- **S31 `smash` @ start:** the glass bursts outward ON 'smashed' (`shatter22`, the light dims 0.3 s), crash-in.
- **S32 `room` @ 'board':** inside his room: board gone, the empty BUCKLED strap loops swinging on the bare brackets (`friendRoom22`), held 2.6 s.

**L16 "Thursday, the Mayor shouted, "Nobody standing gets taken!" I counted the empty windows. Seven."** DAY.
- **S33 `mayor` @ start:** the Mayor on his crate with the megaphone (`megaphonePose21`, feet ON the crate top), crowd of ten below.
- **S34 `seven` @ 'i':** an eased pan along THE SEVEN dark windows of the north row (`seven22`, each with a buckled strap inside), the lens 10 m out of each window, landing on the 7th ON 'seven'.

**L17 "That night, I broke the rule. Mia and I lay flat under the window."** BED.
- **S35 `unbuckle` @ start:** Daniel at Mia's board, both hands ON her chest buckle (`stIn22` reach 0.5 s), Mia awake and scared.
- **S36 `lie` @ 'mia':** both flat on the floor under the sill (`lieKids`), from the feet end; Mom + Dad asleep upright behind.

**L18 "Thud. His eyeless head filled the glass. It looked around... and moved on."** BED.
- **S37 `thud` @ start:** floor POV past the kids' feet up at the window; the head RISES into the glass (target eased 'thud' -> 'his' + 0.3; head >= 2 m outside the glass, `headAt` -> `LM.poseHeadAt`); moon shaft off (he blocks the moon). Crash-in 0.7 on 'thud'.
- **S38 `look` @ 'it':** the head fills the glass, yaws left / right (`LM.lookAround`), slides away sideways from 'moved'.

**L19 ""Mia, you asleep?" Her eyes were wide open. "Yep."** BED. **CLUE: wide-open eyes.**
- **S39 `ask` @ start:** Daniel on the floor whispering, Mia beside, from the feet end.
- **S40 `eyes` @ 'her':** steep top-down from the feet side (face upright), close on Mia: eyes HUGE and wide open (face 'yep'), fov 60.

**L20 "CRASH. The glass exploded. Black fingers grabbed her right off the floor."** BED.
- **S41 `crash` @ start:** low from the feet end at the window: the glass bursts INWARD ON 'crash' (`shatter22` dir -1, sash gone from that frame), crash-in 0.7.
- **S42 `fingers` @ 'black':** the hand through the open window, fingers reaching down past the sill (`bedReach`, u eased 0.55 s around 'black').
- **S43 `grab` @ 'grabbed':** the hold CLOSES round Mia (0.35 s) and only then lifts her off the floor (0.6 s); Daniel flat beside her, UNTOUCHED. Crash-in 0.62 on 'grabbed'. The arm crossing the wall is out of frame (section 6, OPEN 2).

**L21 "I grabbed her ankle. The hand yanked us both up over the rooftops."** NIGHT.
- **S44 `ankle` @ start:** outside the family window: the fist drawing Mia out, Daniel clamped on her LEFT ankle with both hands (`ankleHang22`).
- **S45 `yank` @ 'the':** the high hold (`highHold`, eased up from 6 m lower over 'yanked' -> next line), the rooftops far below. Crash-in 0.65 on 'yanked'.

**L22 "Below, the town watched from their boards. Nobody moved."** FLY / NIGHT.
- **S46 `wide` @ start:** the flight wide from the side: the whole Long Man, the two kids small in his raised fist, the square + the stone below.
- **S47 `window` @ 'nobody':** a lit window: a neighbour (v3) strapped on his board, awake, staring up (lens 3.2 -> 2.7 m from the window).

**L23 ""Mia! Are you okay?" She squeaked, "I'm... fine."** FLY.
- **S48 `ask` @ start:** the two-shot (`danSide`): Mia + the fingers on top, Daniel hanging below (OPEN 1).
- **S49 `fine` @ 'she':** level with Mia's face, 2.6 -> 2.25 m: forced smile + tears (face 'fake'), fov 75.

**L24 "The fingers squeezed. My hands were slipping."** FLY.
- **S50 `squeeze` @ start:** the hand close, squeeze 0 -> 1 eased 0.35 s from 'squeezed' (the loop meets her hips: `holdArm`). Crash-in 0.65.
- **S51 `slip` @ 'my':** Daniel's hands slide down onto her shoe (slide eased over the clause).

### ACT 3 (L25-L36)

**L25 "I was on the floor too. He didn't even look at me."** BED flash -> FLY.
- **S52 `flash` @ start:** FLASHBACK: the bedroom floor, the fingers coming down past Daniel to Mia (the L20 reach, u 0.85 -> 1), Daniel flat and untouched in the foreground. **CLUE: Daniel ignored.**
- **S53 `face` @ 'he':** back in the air, Daniel ('realise') in the two-shot from his left (OPEN 1).

**L26 "Far below, the moon lit the stone. One crooked word glowed white. DOWN."** FLY.
- **S54 `below` @ start:** past Daniel's shoulder straight down at the square, the stone small and lit.
- **S55 `down` @ 'one':** the long-lens look straight down (fov 50) on the stone, the DOWN glow ramping 0.5 s from 'glowed'; crash-in 0.6 on 'down'.

**L27 THE REVEAL "Fresh today. Big promotion. I'm not scared. I'm fine. They weren't lying down. They were lying."** Flash cuts on every phrase:
- **S56 `bread` @ 'fresh':** the L7 bread lens (DUSK). **S57 `box` @ 'big':** the L14 box lens (NIGHT). **S58 `shake` @ "i'm":** Mia shaking on her board (L10). **S59 `fine` @ "i'm#1":** Mia's 'I'm... fine' face (FLY).
- **S60 `real` @ 'they':** Daniel in the air ('realise'), snap zoom (crash-in 0.6) on the second 'lying'.

**L28 ""MIA! TELL THE TRUTH!" I screamed. "I'M SCARED TOO!"** FLY.
- **S61 `scream` @ start:** two-shot level with Daniel's head, 3.6 -> 3.2 m: Daniel ('honest', scared) below, Mia + the fingers above. Crash-in 0.62 on 'truth'.

**L29 "She sobbed, "I'M SCARED! I'M REALLY, REALLY SCARED!"** FLY.
- **S62 `sob` @ start:** Mia ugly-crying in the hand, hands up in front of her face (`sobArms22`).

**L30 "The fingers opened. We dropped. I hugged her all the way down, onto the bakery awning."** NIGHT.
- **S63 `open` @ start:** over the bakery, the fingers open (0.35 s from 'opened'), the fall starts at +0.13 s. Crash-in 0.62.
- **S64 `hug` @ 'i':** the mid-air hug (`fallHug22`), the striped awning below.
- **S65 `land` @ 'onto':** both lying ON the awning canvas (`lieOn22` on the measured plane), BOING dent + bounce from 'awning'. Lens 3.8 -> 3.3 m.

**L31 "Before sunrise, I scratched the stone. DOWN was just paint. Underneath: AT NIGHT, IF YOU LIE."** DAWN.
- **S66 `scratch` @ start:** Daniel on the plinth scraping DOWN with his thumbnail (`scratch22`), the white paint flaking (1 -> 0.2).
- **S67 `under` @ 'underneath':** pull back to the whole carving: AT NIGHT, IF YOU LIE, the empty gap where DOWN was.

**L32 "The Mayor yawned, "Never seen that paint." Tap. A black finger, on his shoulder."** DAWN.
- **S68 `yawn` @ start:** the Mayor in his nightcap by the stone, yawning, waving it off (`yawnWave22`); Daniel beside.
- **S69 `tap` @ 'tap':** the one-finger tap from the dark, the tip ON his shoulder top at zero speed (`tapMayor`, log `tapM tip-target 0`), he freezes (`tapFreeze22`). Crash-in 0.62.

**L33 ""OKAY! GRANDPA PAINTED IT! TO SELL BOARDS!" The finger slid away."** DAWN.
- **S70 `confess` @ start:** the Mayor shrieking, hands up (`confess22`). Crash-in 0.62 on 'grandpa'.
- **S71 `away` @ 'the':** the finger eases back up and out into the dark (tapArm symmetric retract), the giant behind the roofs.

**L34 "That night, the town burned every board. Mia and I lay down in real beds."** FIRE -> BED.
- **S72 `fire` @ start:** the bonfire of boards (`fire22`), ten townsfolk in a ring, the dog running happy circles (`dogRun22`), crane up.
- **S73 `beds` @ 'mia':** THE BEDROOM, the L2 `fam` framing, two real beds, the kids in them (`inBeds`).

**L35 ""I'm a little scared." "Me too." The Long Man walked right past."** BED.
- **S74 `mia` @ start:** single on Mia in bed from her foot end above (face upright, whispering).
- **S75 `dan` @ 'me':** single on Daniel in bed, same grammar (glasses, dark hair).
- **S76 `past` @ 'the':** to the window: his legs walk right past outside without stopping (`walkPast` from `W(35,'the') - 0.8`).

**L36 "In this town, we finally lie down. We just never lie."** BED.
- **S77 `top` @ start:** high from the foot end (fov 90), both kids flat in their beds, a slow rise to EN(36) + 1.5 s.

## 3. Clues -> on screen
- Crooked white DOWN: S09 (day, 2.3 s), S55 (glowing from above), S66-S67 (scratched off).
- Green bread: S14 + S15 (1.2 s close + the wave), S56.
- Mia shaking on "I'm not scared": S20-S21, S58.
- Daniel untouched on the floor: S23-S24 (the legs walk past him), S43 (the hand takes Mia, not him), S52 (flashback).
- CLEAR YOUR DESK box: S30, S57. Buckled straps: S32, S34.
- Wide-open eyes on "Yep": S40.
- The wrong theory: S28 (window band = board head height), S37-S38 (the head looks in and moves on).

## 4. Deviations from SCRIPT.md
- L4: the servants' WHITE PAINT BUCKET is not in the world (no asset); the servants stand at the stone without it.
- L27: the "close on Daniel's glasses with the stone reflected" is replaced by Daniel's face in the air (no reflection material).
- L36: the true overhead two-shot is impossible in this room (the beds are 4.5 m apart); a high foot-end wide replaces it.
- L35: "close two-shot whispering" is two singles cut on 'me' (same reason).

## 5. Crash-ins (16)
L0 'takes', L7 'fresh', L8 'pulled', L11 'snapped', L15 'smashed', L18 'thud', L20 'crash', L20 'grabbed', L21 'yanked', L24 'squeezed', L26 'down', L27 'lying#1', L28 'truth', L30 'opened', L32 'tap', L33 'grandpa'.

## 6. OPEN (known problems, not shipped as-is)
1. **Daniel's face in the air (S48, S53, S60, S61):** `ankleHang22` hangs him on the outside of Mia's leg FACING it, with his face at her shoe and his raised arms either side of his head. Every close lens tried (front, below, 3/4, profile: rounds r4-r7) shows a shoe or a sleeve over his face, and the sole may touch his head. The air beats use a two-shot instead, where his face only partly reads. Fix in `cast22.js`: grip higher up the shin, or swing his body to one side so his head clears the foot, then bring back a close lens.
2. **L20 the arm crossing the wall (S42, S43):** this was flagged in model review 2 (the bedroom grab cannot be staged with the current hand). The lenses keep the arm-through-wall out of frame. Run qa22 on L20 before the acts are written.
3. **The hook (S01) and the bakery (S16):** the sleeper on the board inside the window does not read at 540x960. The arm, the head and the lit window do. Fix: a brighter interior or a second beat inside the room.
4. **S25 tap:** at FRAC 0.5 the finger has already pulled back. The touch is at the start of the shot (log `tap12`). Check it on a clip.
5. **S24 / S76 legs past the window:** the legs read only as a dark diagonal in the glass. Check on clips.
6. **Shot length:** the median is 1.78 s, under the 2-2.3 s target. Re-time the splits after the real recording.
7. **Not run:** no clips and no `src/qa22.js` on `TEST=sl22`. Floor, board and awning contact was judged from stills only. Run `TEST=sl22 LINES=0-36 node src/qa22.js` next.
