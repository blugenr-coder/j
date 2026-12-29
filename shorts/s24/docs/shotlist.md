# #24 "#24 "Get To The Bank" (alt titles: "Don't Be Last", "The Ram Takes You", the third only if the first two underperform). Files are in /home/user/j/shorts/stories/r12/s24/ (SCRIPT.md, lines.json with 38 lines, TITLE.md, ELEVENLABS.txt, tags.json, pauses.json). The script runs about 436 words, roughly 2:05-2:15 at speed 1.0." shot list

- **Runnable:** `web/test/sl24.js` (`TEST=sl24`). It builds the real #24 pieces and stages every line on them, so framing, light and blocking can be judged on a still:
  - the world: `m24/world24.js` (sets, door24 / boom24 / awning24 / gate24 / truck24 / fx24, the looks fdusk / fnight / fday);
  - the GLB Ram: `m24/creature24.js` (`ram24g`: gait, charge, hook, toss, buttAt, buttLoop, skid, noseTo, sniffAt, snort, walkHome, glance, yawnAt, lie);
  - the cast24 pose helpers (run24, runHand24, tripYank24, wipe24, wheel24, gapArm24, haul24, bang24, nook24, phonesOff24, glare24, shove24, tumble24, jumpYank24, cower24, ledgeSit24, paint24, fly24).
  - Every time is a word key `W(line,'word',n)` (n = 0-based occurrence) or a line start / end from `build/timing.json`. That file is the USER'S REAL RECORDING (`docs/VOICE_24_INSTALLED.md`) and was not touched. There are no absolute seconds.
  - The acts part copies `LN[i]` (stage + subs) into act1.js / act2.js / act3.js.
- **Stills (one per shot, 540x960, at the middle of the shot):** `OUT=<dir> FRAC=0.5 node /tmp/claude-0/s/949951425115/scratchpad/s24/shotlist/shots24.js` (it uses `src/page.js`; `SEGS=1,5,..` renders only those shots). Contact sheets + per-shot luma: `python3 /tmp/claude-0/s/949951425115/scratchpad/s24/shotlist/sheet.py <dir>`.
- **Clips:** `TEST=sl24 T0= T1= node src/render_range.js video 360 640 24`. **QA probe:** `TEST=sl24 LINES=a-b STEP=0.0333 node src/qa22.js` (NOT run yet, see section 6).
- **Format reference:** `docs/shotlist_23_ref.md`.
- **Acts (by thirds of the 38 lines):** act1 = lines 0-12 · act2 = lines 13-25 · act3 = lines 26-37 (as the stubs).
- **Totals (render `r6`, plus re-renders `r7` / `r8` of S37 and S56):**
  - 64 camera segments, one per sub-shot;
  - shot length median 1.98 s, mean 1.97 s. That is a little under the 2-2.3 s target; the three 0.4-0.6 s count whips (L12, L18) pull it down;
  - 11 crash-ins;
  - page errors 0 in every render;
  - luma min 92.7 (S62, dusk) and max 146.6 (S27). The dusk shots are all >= 92, the night shots (S17, S46) are 97-99 (target >= 60), and the day shots (S59-S61) are 128-135 (target >= 80).
  - Contact sheets: `/tmp/claude-0/s/949951425115/scratchpad/s24/shotlist/r6/sheet_1.jpg` .. `sheet_4.jpg`; the stills are `r6/S01_50.jpg` .. `r6/S64_50.jpg`. The current S37 is `r7/S37_50.jpg` and the current S56 is `r8/S56_50.jpg`. Frame 0 itself is `r7f0/S01_0.jpg`.

## 1. Global rules

### 1.1 Camera
- Every sub-shot has a lens function `(A, t) -> {P, L}` that is solved every frame and written into the segment before `cam()`. Base moves are eased (`eio`) between word keys. The engine's deterministic drift rides on top:
  - D0: general;
  - DF: slow wides;
  - DS: tracking;
  - DD: close.
  - So the camera is never still.
- Per frame, `P.y` is clamped to at least the ground + 0.3 m (gyRay24), and `L` is clamped to `lmax` (7 m by default; the wides set 12-30) so the drift cannot swing a far target.
- fov is the engine's 85 unless a shot sets one: 84 for the hook lens, 50-66 for close faces and the gap, 55-62 for the steel and the reflection, 30-32 for the telephoto end shots, 60-72 for the overhead and top-down.
- Cuts land on sentence or word starts (0.04 s lead, `cutOffset` 0.03). Crash-ins use `B.crashIn([line,'word'], k, {lead:-0.02, dur:0.2})` on peak words.
- Rumble lines (2, 15, 16, 19, 20, 32 THWUMP) add `SET.rumble24(t, amp)` to P.
- The Ram is huge (11 m to the horn tops, 15.5 m long). Shots that hold the whole Ram keep it 13-22 m away. The two banner poles (x -3.4 and 7.8 at z 170.2) and the plaza lamps (±16, z 146 / 160) are lens traps, and every plaza lens was checked against them.
- NO UI: only the engine's one-word lower-case captions. The in-world text is the banner GET TO THE BANK, the shop signs, MOUNTAIN GATE and the town sign NOBODY POLISHES THE BANK DOOR (checked spelled right and readable in S63). The world24 mirror hides text in the steel, so the reflection is never mirrored text.

### 1.2 World state per frame
- Every frame starts by resetting the look saturation, `SET.worldReset24()` (chained qaReset22), hide-all, `RAM.reset()`, `qaHeldBy = null`, phones / keys / cape off and the truck `crush 1`.
  - The truck is crushed "last summer", so it is crushed in every line. The only exception is the line-28 flash, which shows it shiny, then the crunch.
- Then the line's `stage(t, tag)` places everything. Nothing carries over from one frame to the next, so any t renders alone (deterministic).
- **The door mirror:**
  - Before line 26 it is SUBTLE: `refl 0.3, warp 0.6, blur 0.5`, a dark warped shape only.
  - From line 26 it is CLEAR: `refl 0.92, warp 0.25, blur 0`, and a glint is allowed.
  - The dent from line 1's BOOM stays from line 2 on (`dent 1`). In the hook replays it comes from `boom24(tau - HIT)`.
- **Story clock for the hook:** `hookAt(tau)`. Lines 0-1 run at tau = t.
  - Line 7: tau = t - (ST(7) - (HC - 0.5)) for the scoop, and tau = t - (W(7,'slams') - HIT) for the slam.
  - Line 28 flash 1: tau = HIT + 0.05 + u.
  - Line 34: tau = t - (W(34,'mrs') + 0.1 - HC).
  - Here HC = W(0,'takes') and HIT = W(1,'steps').

### 1.3 Looks
- fdusk is everything except the following.
  - fnight: L8 'night', L9 and L28 flash 2.
  - fday: L35 and L36.
- Flashbacks (L7, L28 flashes, L29 rag, L34) lower the look's `sat` for that frame only: A.flash 0.35-0.5 lerps to 0.25.
- L25 'shadow' only: the dusk sun is put low behind the Ram, up the street, so its shadow slides over the kids.

### 1.4 Contact / hand-over beats (helper and its eased timing)

| Beat | Helper | Timing (all eased >= 0.25 s) |
|---|---|---|
| Bags let go (frame 0 mid-air) | cast24 `fly24('groc')` x2, ballistic, land and settle | released at tau -0.35, so they are in the air at frame 0 and down by ~0.8 s |
| Horn scoops Mrs. Dove | the creature24 hook recipe: `attach34` (bisection of the run-in distance so the torso clears the horn by 0.02 m), `hornHold` rigid in the R-horn frame, `RAM.hook(u)` | contact at W(0,'takes'); held until tR = HC + 1.53 s |
| Toss + flip onto its back | `RAM.toss` + `flight34` + `seatSolve`, a lift table `kTable` (max 0.17 m, smoothed) | 2.4 s from tR, so she lands ~W(1,'took')+; seat blend sm(0.25..1) |
| Arms over the horn | `armsOver` (slerped in and out) | up from HC over 0.6 s, out before the landing |
| Ram brakes, lunges, BUTTS the door | `ramBase`: gallop to a stop (distance is a function of t, no slide), lunge 2.5 m, `buttOver` (RAM.buttAt) | stop at HC + 1.7; lunge from HIT - 0.55; forehead on the door AT W(1,'steps'); recoil 0.3 s |
| BOOM | `boom24(age)` shake + the new dent, `fx24.ring` | from W(1,'steps') |
| Turn + bound home | `RAM.boundHome(arcPath r 5, ang PI)` mixed in | `ramp(TURN, 0.45)`, TURN = W(1,'bank') - 0.1 |
| Haulers pull the door shut | `haul24` x2 on the disc's free edge | open eases 0.11 to 0.05 over 3 s |
| Platt wipes | `wipe24` with the rag flat on the steel (the doorPt raycast) | continuous circles |
| Half-haircut cape | `cape24(true)` + run24 | whole shot |
| Library: phones off | `phonesOff24` | 0.4 s from W(14,'now') - 0.1 |
| Daniel bangs the glass | `bang24` (palms on the real glass plane, from outside) | whole line 14 |
| Books fall | `libBooks24(age)` | from W(15,'jumps') - 0.1 |
| Gate bursts | `gateBurst24(age)` + bleat-roar blend | W(15,'bursts'); bleat sm 0.3 in / 0.35 out |
| Hand grab | `runHand24` (the clasp from its own ease) | from W(17,'grab') - 0.1 |
| Trip + yank | `tripYank24` | trip W(20,'trips') - 0.1, yank W(20,'yank') - 0.1 |
| Book flies + is stomped | `fly24('book')` aimed so it lands exactly ON a planted FR hoof spot of the gallop (`RAM.plants`); it flattens to 0.14 over 0.25 s when that hoof lands | landing 64.77, stomp 65.86 (after 'book' 65.52) |
| Platt turns the wheel | `wheel24` (hands on the rim, angle 0.9 rad/s) | from W(21,'starts'); door open 0.55 to 0.3 |
| Dad's arm in the gap | `gapArm24` (the proven cast24v view-19 call, depth 0.2) | door 0.3 to 0.055 eased over ±0.3 s round W(22,'jams') |
| Shove into the alley | `shove24` (his palm flat on her arm, `herAt` = the tumble) | from W(31,'shove') - 0.1 |
| Mia tumbles onto the boxes | `tumble24` onto `boxTop` (gyRay24 top) | same t0 |
| Jump + yank the latch rope | `jumpYank24` | from W(31,'jump') - 0.15; latch creak 5 % ramp(W(31,'yank'), 0.5) |
| Dash under + cower | E.walk then `cower24` with planes (canvas + steel) | walk from W(31,'awning') - 0.2 (mix22 0.3 s), cower from tDrop + 0.25 (mix22 0.35 s) |
| Awning slams flat | `awningDrop24(age)` (0.4 s drop + bounce) | tDrop = W(32,'slams') - 0.35 |
| Skid + sparks | `RAM.skid` / `skidFrom` / `sparks`, v0 11 m/s, 1.0 s | from W(33,'skids') - 0.15; mix sm 0.3 |
| Nose on the canvas | `noseTo` + `noseSolve` (bisection of the head pitch to 0.015 m from the canvas plane) | sm over 0.45 s to W(33,'nose') + 0.1 |
| Sniff, snort | `RAM.sniffAt`, `RAM.snort` | W(33,'sniff'), W(33,'snort') |
| Walk home | back off 2.8 m (walk gait), then `walkHome(arcPath r 6.5)` | from W(33,'it') - 0.35, calm blend over 0.95 s |
| Dove on the ledge with a banana | `ledgeSit24` (seat searched flat on the ledge top) | whole line 35 |
| Paint the door | `paint24` (the roller nap on the door) | band 0.45 to 0.7 over line 36 |
| Final glance, yawn, lie down | `RAM.glance`, `yawnAt`, `lie` | glance ST(37) + 0.1 (0.6 in / 0.4 out); yawn W(37,'door') - 0.2 for 1.5 s; lie from W(37,'door') + 0.9 over 1.4 s |

## 2. Shots per line

Format: `S## tag @ word (length)`, then set / look; who and pose; camera P → L, eased; beats. The coordinates are in the town frame `tn(x, y, z)`: x east, z south (downhill toward the bank), the bank door at (0, 4.3, 176).

### ACT 1 (lines 0-12)

**L0 "In this town, when the Ram comes down the mountain, it takes whoever's outside."**
- **S01 hook @0 (2.40 s). FRAME 0 MID-ACTION.**
  - Set and look: plaza, fdusk.
  - Who:
    - Mrs. Dove (lilac coat, grey bun) is mid-sprint downhill, looking back, arms flailing. Her two grocery bags are in the air and oranges are scattered.
    - The Ram gallops behind her, head LOWERED (`charge`).
    - Two townsfolk (v3, v8) on the platform haul the round steel door shut.
  - Camera: HOOKLENS rides with the Ram's head, P = headC + (-3.4, 2.1, -2.6) → L = headC + (-0.9, -1.2, 14). The west horn curl is in the left foreground; Mrs. Dove is in the middle ~6 m ahead; the door, the haulers and the in-world banner GET TO THE BANK are beyond.
  - The tiny dark warped Ram in the steel (DIM mirror) is there but never framed or pushed on.
- **S02 takes @'it' (2.13 s).**
  - Set and look: plaza, fdusk.
  - Who and action: the horn scoops her from behind under the arms at 'takes'.
  - Camera: high three-quarter from the north-west, (-14, 9, 150) → (-13, 8.4, 152), L (-1, 4, 167). The Ram is side-on at full size, Mrs. Dove is on the right horn and the door is behind.
  - Beat: crash-in on 'takes' (0.55).

**L1 "It's bigger than a bus. Last week it took Mrs. Dove, ten steps from the bank."**
- **S03 bus @0 (2.84 s).**
  - Who and action: the Ram side-on, braking to a stop, with Mrs. Dove flipping high over it and landing on its back. The bags lie on the cobbles; townsfolk on the platform give scale.
  - Camera: from the west plaza edge, (-21, 4.5, 170) → (-21, 5, 168), L (0, 7, 162) → (0, 6.5, 164).
- **S04 boom @'steps' (1.48 s).**
  - Who and action: the lunge, and the forehead INTO the door at 'steps' (BOOM, a new dent, the ring and a shudder). It recoils, then at 'bank' turns and bounds home with her clinging on.
  - Camera: low east three-quarter, (14, 3.5, 161) → (13, 3.8, 160), L (0, 5.5, 174).
  - Beat: crash-in on 'steps' (0.6).

**L2 "Now the mountain's rumbling again. And my little sister Mia is still at the library."**
- **S05 rumble @0 (1.56 s).**
  - Set and look: PRESENT DAY, dusk.
  - Who and action: up Main Street from the plaza to the mountain; townsfolk run DOWN toward the lens to the bank, pebbles bounce, the lens shakes.
  - Camera: P (-2.5, 3.2, 150) → (-2.4, 3.6, 147.5) looking up the street.
- **S06 family @'and' (2.54 s).**
  - Who: the family on the bank platform in front of the open door. Dad (plaid) and Mom (looking round; the lookAround24 search reads as "where's Mia") with Daniel between them.
  - Camera: arcs 200° → 185° at 7 → 6.2 m.

**L3 "I'm Daniel. And I'm running the wrong way."**
- **S07 dan @0 (2.62 s).**
  - Who and action: Daniel (glasses, dark hair, blue hoodie) on the platform facing up the street, his face 20 %. At 'running' - 0.2 he jumps off the steps and sprints UP the street toward the lens.
  - Camera: the lens trucks back, keeping him framed.

**L4 "Everyone's running down Main Street to the bank. One guy has half a haircut."**
- **S08 crowd @0 (2.00 s).**
  - Who and action: tracking ahead of Daniel as he runs up against the crowd, which runs down past him with 0.8 m+ clearances. The bank is small behind.
- **S09 half @'one' (1.56 s).**
  - GAG: the half-haircut man (`half`, in the rigid barber cape) runs past, arms flailing.
  - Camera: from above-front so the half head reads.
  - Beat: crash-in on 'haircut' (0.7).

**L5 "The bank's the strongest building in town. Its round door has never broken."**
- **S10 over @0 (1.77 s).**
  - Who and action: low, past Daniel running toward the lens, down the street to the stone bank and its huge round door, with people streaming in.
- **S11 door @'its' (1.98 s).**
  - Camera: a slow push from the plaza onto the door (open 0.85) as the last townsfolk run in.

**L6 "Mr. Platt has the key. He wipes that door for fun. Most boring man alive."**
- **S12 wipe @0 (2.66 s).**
  - Who: Mr. Platt (earbuds, keys at the belt) wiping the steel in slow circles (wipe24).
  - Camera: from his west side on the platform.
- **S13 bored @'most' (1.69 s).**
  - Camera: push in to his flat, bored face from the door side (face ~35 %).
  - Beat: crash-in on 'boring' (0.7).

**L7 "The Ram always grabs the last one outside. Then it slams that door."**
- **S14 replay @0 (1.85 s).**
  - REPLAY of the hook, desaturated (flash 0.45), on the S02 lens: the scoop a beat after the line starts.
- **S15 slam @'then' (2.01 s).**
  - REPLAY on the S04 lens: the BOOM lands on 'slams', with Mrs. Dove on its back.
  - Beat: crash-in on 'slams' (0.65).

**L8 "Last spring, everybody made it in. It hit the door until dark."**
- **S16 dents @0 (1.30 s).**
  - Who: the shut door close up, its dents and rivets.
- **S17 night @'it' (2.07 s).**
  - Set and look: NIGHT (fnight).
  - Who and action: the Ram butting the shut door again and again (`buttLoop`, a BOOM every 1.5 s). The plaza is empty and the windows are warm.
  - Camera: from the east plaza.

**L9 "Dad said, "It's angry it missed us.""**
- **S18 dad @0 (2.41 s).**
  - Set and look: NIGHT.
  - Who: Dad's face at the barred bank window, lit from inside, angry.
  - Camera: a slow push.

**L10 "I pass the ice-cream truck, crushed flat. The Ram did that last summer."**
- **S19 truck @0 (3.40 s).**
  - Who: tracking with Daniel as he runs uphill past the crushed truck at the east kerb.
  - Camera: the lens slides along the dent to the chrome panel.

**L11 "Mia says it hates ice cream."**
- **S20 glare @0 (1.88 s).**
  - GAG insert: Mia (pink headphones, yellow overalls) glaring at the truck. It is a stiff-armed huff, not crossed arms.

**L12 "Bakery. Barber. It's the only road off the mountain. Straight to the bank."**
- **S21 bakery @0 (0.40 s)** and **S22 barber @'barber' (0.53 s).**
  - Count whips: the BAKERY window with bread, then the BARBER pole spinning.
- **S23 overhead @"it's" (2.69 s).**
  - OVERHEAD: the street is one ruler-straight line from the mountain gate to the bank.
  - Camera: P (0, 172, 92) slowly descending.

### ACT 2 (lines 13-25)

**L13 "Library. Mia's at the window, headphones on, reading. She hasn't heard a thing."**
- **S24 arrive @0 (1.65 s).**
  - Who and action: Daniel runs up the walk to the big LIBRARY window and stops right outside it.
- **S25 glass @'headphones' (2.19 s).**
  - Who: INSIDE the dressed room (shelves, rug, lamp): Mia on the window-seat cushion, big pink headphones, red book, oblivious. The street and the window are behind her.
  - Camera: room-local (1.9, 2.5, 2.7) → (1.6, 2.4, 2.35).

**L14 ""MIA! OUT! NOW!""**
- **S26 bang @0 (2.07 s).**
  - Who and action: inside, past Mia, Daniel bangs both palms on the glass (bang24). She pulls the headphones off on 'now' (phonesOff24).
  - Beat: crash-in on 'out' (0.7).

**L15 "The ground jumps. At the top of the street, the mountain gate bursts open."**
- **S27 books @0 (0.99 s).**
  - Who and action: inside, books fall off the shelves on 'jumps'. Mia is on her feet, scared, facing the lens; Daniel is behind the glass.
- **S28 gate @'at' (2.63 s).**
  - Who and action: up the street to the MOUNTAIN GATE. It BURSTS on 'bursts' (leaves, bar, dust) and the Ram gallops through, bleat-roaring. Daniel is small in the foreground.
  - Beat: crash-in on 'bursts' (0.55).

**L16 "The Ram. Curled horns. Hooves like boulders."**
- **S29 ram @0 (3.09 s).**
  - One crane through the settling dust: low up to the curled horns and the eye (the creature reads up close: wool, eye, horn rings), then down to a front hoof slamming the cobbles on 'hooves'.
  - Its eyes stay on the street ahead (lookAt = the door).
  - Beat: crash-in on 'curled' (0.5).

**L17 "I grab Mia's hand, and we run."**
- **S30 grab @0 (1.74 s).**
  - Who and action: outside the library, Daniel takes her hand (runHand24) and they run downhill. The Ram is small at the gate behind them.

**L18 "Library. Barber. Bakery."**
- **S31 library @0 (0.63 s), S32 barber @'barber' (0.44 s), S33 bakery @'bakery' (0.62 s).**
  - One whip per word past each front, the kids hand in hand.

**L19 "The hooves get louder. It's coming straight at us."**
- **S34 chase @0 (2.24 s).**
  - Camera: LOW, ahead of the kids, looking up the street. The two run at the lens; the Ram behind them gains, head lowered.
  - Beat: crash-in on 'straight' (0.5).

**L20 "Mia trips. I yank her up. Her book goes flying."**
- **S35 trip @0 (2.70 s).**
  - One side-on track: she trips, he yanks her up, the red book flies, and the Ram's head is right over them. The front hoof lands on the book after the line's last word (the stomp).

**L21 "Down at the bank, Mr. Platt starts turning the big wheel."**
- **S36 wheel @0 (2.29 s).**
  - Camera: from inside the bank hall, through the door opening.
  - Who and action: Mr. Platt on the platform turning the spoked wheel hand over hand (wheel24). The door swings toward shut, with the banner beyond.

**L22 ""WAIT!" Dad jams his arm in the gap. "My kids are out there!""**
- **S37 gap @0 (3.36 s).**
  - Who: the door nearly shut (0.055), with Dad's hand poking out through the gap.
  - Camera: the proven cast24v view-19 lens (-6.4, 3.0, 170) → (-5.9, 3.0, 170.8), L (-2.8, 3, 175.6), fov 50.
  - Beat: crash-in on 'wait' (0.45).
  - KNOWN PROBLEM: only the fingertips read (see section 6). The 'my' sub-shot was dropped (deviation 4.4).

**L23 "Ice-cream truck. The door keeps closing. Mia's breathing like a squeaky toy."**
- **S38 truck @0 (0.70 s).**
  - The truck flashes past the running kids.
- **S39 pant @'the' (2.95 s).**
  - Who: low beside Mia running, panting, with Daniel pulling her. The gap is narrowing ahead.

**L24 "We're the last ones outside. Just like Mrs. Dove."**
- **S40 last @0 (2.84 s).**
  - FRAME 0 REPEATED: the same HOOKLENS beside the lowered horns, the same plaza. Daniel and Mia, hand in hand, run where Mrs. Dove ran, with the round door nearly shut beyond.

**L25 "Its shadow swallows us. It smells like wet wool and rocks."**
- **S41 shadow @0 (1.36 s).**
  - Camera: high from the west.
  - Who and action: the Ram's head and long shadow (the sun low behind it, this sub-shot only) slide over the two kids.
- **S42 glasses @'it' (2.15 s).**
  - Who: close on Daniel running (glasses ON, dark hair, sweat), Mia's arm, and wool behind.

### ACT 3 (lines 26-37)

Lines 26-29 run in SLOW MOTION (the kids at 0.7 m/s at z ~166, the Ram's root 12 m behind them). From 26 the mirror is CLEAR.

**L26 "Ten steps from the door, I see it. The Ram. In the steel."**
- **S43 pov @0 (1.75 s).**
  - Camera: Daniel's POV, just in front of his eyes.
  - In the steel: the street, the two kids and the Ram behind them, clear for the first time. The first glint.
- **S44 steel @'the#1' (1.95 s).**
  - Camera: a slow push on the reflection.

**L27 "Its head is down. Not at us. At the Ram in the door."**
- **S45 refl @0 (3.04 s).**
  - Close on the reflection: the lowered head and horns fixed on the door, the kids small in front. A second Ram stares back.

**L28 "Rams fight other rams. It's not chasing us. It's chasing the door."**
- **S46 flash @0 (1.09 s).**
  - Flash cuts inside one segment, 0.3 s each, keyed to 'rams':
    - the BOOM after Mrs. Dove (S04 lens);
    - the NIGHT butt (S17 lens);
    - the SHINY truck with a Ram in its chrome, then the CRUNCH.
- **S47 line @"it's" (2.36 s).**
  - Camera: from the north-west plaza.
  - Who: the Ram's lowered head aimed past the kids at the door. They are just on its line.

**L29 "And Mr. Platt wipes it shiny every morning. We're standing right in between."**
- **S48 rag @0 (1.83 s).**
  - Flash: Platt's rag circling the now-shining steel, glint.
- **S49 top @"we're" (1.84 s).**
  - TOP-DOWN diagram: the Ram, Daniel + Mia, the door, all on one straight line; `chargeLine24` fades in.

**L30 "So I break the rule. I don't run inside."**
- **S50 decide @0 (2.21 s).**
  - Who: Daniel stops at the foot of the steps, fists closed, decided (face ~30 %). Mia, panting, pulls toward the door.

**L31 "I shove Mia into the alley, jump, and yank down the bank's big striped awning."**
- **S51 shove @0 (1.36 s).**
  - Who and action: the shove; she tumbles onto the flat box pile in the east alley.
- **S52 jump @'jump' (2.41 s).**
  - Who and action: he jumps to the latch rope on the west column and yanks it on 'yank' (the latch lets go, a creak), then dashes to the middle of the door.

**L32 "It slams flat over the door. The other Ram is gone."**
- **S53 slam @0 (1.46 s).**
  - Who and action: THWUMP, the striped panel drops flat over the whole door, with a shake. Daniel is under it.
  - Beat: crash-in on 'slams' (0.55).
- **S54 gone @'the#1' (1.35 s).**
  - Camera: the wide from the east plaza.
  - What we see: no steel visible anywhere, just canvas. The Ram arrives (horns entering).

**L33 "The Ram skids to a stop, nose on the canvas. Sniff. Snort. It walks home."**
- **S55 skid @0 (2.43 s).**
  - Who and action: the skid with hoof sparks; the nose ends ON the canvas, Daniel cowering under it.
  - Camera: low from the east.
- **S56 sniff @'sniff' (2.35 s).**
  - Who and action: under the head (sniff, snort). Then it backs off, turns and walks calmly home.
  - Camera: rises (current lens in r8; see section 6).

**L34 "Then I saw it again. From behind the Ram, the door grows huge. Mrs. Dove was just in the way."**
- **S57 behind @0 (3.31 s).**
  - THE SECOND LOOK: shot 0 replayed from BEHIND the Ram, over its back and horns (the CLEAR mirror). The door and its own reflection grow huge as it charges.
- **S58 mrs @'mrs' (1.86 s).**
  - The hook replay on the S02 lens, desaturated: Mrs. Dove runs into the middle of the line and is scooped by accident.

**L35 "Next day, we found her on a mountain ledge, eating a banana. Alive."**
- **S59 climb @0 (1.65 s).**
  - Set and look: DAY (fday).
  - Who: the family climbing toward the ledge, looking up.
- **S60 banana @'eating' (1.84 s).**
  - Who: Mrs. Dove sits on the ledge (glasses), munching the banana, annoyed but fine.

**L36 "Mr. Platt painted the door the dullest brown ever. He loves it."**
- **S61 paint @0 (3.29 s).**
  - Set and look: DAY.
  - Who and action: Mr. Platt rolls the round door a flat dull brown (paint24, the band growing). The paint tray is on the platform.
  - Camera: push in to his profile.

**L37 "Now, in this town, nobody polishes the bank door."**
- **S62 walk @0 (1.07 s).**
  - Set and look: dusk.
  - Camera: telephoto (fov 32) up the street from the plaza.
  - Who: Daniel + Mia walk away uphill. Far up at the gate, the Ram glances down at the brown door.
- **S63 sign @'nobody' (0.93 s).**
  - The town sign NOBODY POLISHES THE BANK DOOR, fully in frame and readable.
- **S64 home @'door' (1.97 s).**
  - Back up the street: the Ram yawns and lies down at the gate.
  - Held 1.7 s past the last word.

## 3. Clues → on screen

| Clue / payoff | Where it is visible (never pointed at before 26) |
|---|---|
| The Ram's head is LOWERED at the door, not at people | S01, S02, S28-S29 (lookAt is always the door), S34, S35, S40 |
| A tiny warped Ram in the steel (DIM mirror) | S01 and S40 (small, in the background, never framed or pushed on); S10-S12 door shots; payoff S43-S45 (CLEAR) |
| Platt polishes the door shiny | S12 (L6); payoff S48 |
| The shiny truck got crushed | S19 (crushed); payoff S46 flash (shiny with a Ram in the chrome, then crunch) |
| The night butting of a door with nobody outside | S17 (L8 "until dark"); payoff S46 |
| Everyone safe inside, yet it still attacked the door | S16-S17 |
| Mrs. Dove was ten steps out, on the charge line | S01-S03; payoff S49 top-down + S58 |
| The awning over the door (the fix) | visible in every bank wide from S01 (striped panel); used in S52-S55 |
| The brown, dull door ends it | S61, S62-S64 |

## 4. Deviations
1. The banana on the Ram's back (script beat) is skipped in lines 0-1. Mrs. Dove's banana appears only on the ledge (S60).
2. The chase is time-compressed per shot. Each line has its own stretch of street (17 library ~z 24, 19 ~z 82, 20 ~z 92, 23 the truck z 97-118, 24 z 156, 25 z 163, 26-29 z 166). The Ram only ever gains on screen.
3. From line 30 the Ram is cheated far back (it is the skid's own 11 m/s gallop, out of every lens until S54). In 26-29 it is 12 m behind the kids. The two never share a frame.
4. Line 22 is one shot ('my' dropped). Every lens tried for the reverse through the 0.3 m gap was blocked by Dad, the column or the wall.
5. The BOOM is not repeated in line 34 (S57 is the charge from behind; S58 the scoop).
6. Line 2's library cut-in is dropped (the family on the platform carries "Mia is still at the library": Mom searching).

## 5. Crash-ins
1. [0,'takes'] 0.55
2. [1,'steps'] 0.6
3. [4,'haircut'] 0.7
4. [6,'boring'] 0.7
5. [7,'slams'] 0.65
6. [14,'out'] 0.7
7. [15,'bursts'] 0.55
8. [16,'curled'] 0.5
9. [19,'straight'] 0.5
10. [22,'wait'] 0.45
11. [32,'slams'] 0.55

## 6. OPEN known problems (do NOT ship these as they are)
1. **S37 (L22 gap):** only Dad's fingertips poke out of the gap. The arm does not read on a phone, which breaks "no narrated action too small to read".
   - Tried and failed: depth 0.6 (no change); Dad outside with the arm going in (gapArm24 put his body INSIDE the door plane at z 175.9: interpenetration, rejected).
   - Needs a gapArm24 / door-gap change: a wider stopped gap, e.g. open 0.09, or the solve letting the forearm through.
2. **S56 (L33 sniff → walk home):** at mid-shot the Ram's flank fills the frame as it turns, and the lens is too close for the walk-home to read. Needs a lens that starts under the head and cuts or cranes wide before 'it walks home' (e.g. a cut on 'it' to a plaza wide).
3. **S51 (L31 shove):** Mia lands on the box pile legs-up with her head hidden in the pile. Check `tumble24` vs the box pile for interpenetration with qa22; the lens may need to come round to see her face.
4. **S01 / S40:** Mrs. Dove (and the kids in S40) are ~6-8 % of frame height in the frame-0 framing. They read as a figure with flying bags, but under the 15 % named-face rule. This is accepted for a wide, but review on a phone.
5. **S52 (jump):** at the shot's middle he has already landed. The jump and the yank are on screen only in the first ~1.3 s; confirm on a clip.
6. **S09 (half haircut):** the half head reads only partly from this angle; confirm on a clip.
7. **qa22 has NOT been run** on any line (limbs, contacts, clipping, eased snaps). Above all it needs to cover the hook / toss (0-1, 7, 34), the trip / stomp (20), the gap (22), the shove / tumble / cower (31-33) and the skid nose (33). The stills only check framing, light and blocking.
8. No clips were rendered. The motion was judged only from single stills at FRAC 0.5 (plus frame 0).
