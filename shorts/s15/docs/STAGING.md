# #15 "Every Raindrop = 1 Year": STAGING (design r1)

What happens in each line: the action, the R6 poses (`anims/r6.json` clips + engine `pose()` options), the rain intensity, the
age stage of every character and the camera idea. Read it with `docs/ASSETS.md` (what is on screen, where it comes from),
`docs/shotlist_12_ref.md` (the #12 camera grammar the user loved), `docs/ENGINE_R8.md`, `docs/LENS_R8.md`,
`/home/user/j/shorts/refs/r8/STYLE_REF8.md`. THE WORDS NEVER CHANGE.

**Times are the PLACEHOLDER draft voice** (build/timing.json, total 138.81 s). The user's own voice comes later: every camera move,
cut, action, drop, shimmer, age step and flash is keyed on a WORD with `W(line, 'word')` (web/story/words.js, like
/home/user/j/shorts/s14/web/story/act1.js), never on absolute seconds. The seconds below are only for orientation.

Proof stills: `/tmp/claude-0/s/949951425115/scratchpad/s15/design/r6/proof_a_rain.jpg`, `proof_b_age.jpg`, `proof_c_window.jpg`
(lenses `web/test/design15.js`).

---

## 0. World layout (`web/story/m15/world15.js`, built by sets.js `build()`)

Units = scene units. Daniel 12 is 1.95 tall (feet to head top), Mia 17 2.22, Mom 2.33, both twins at 22 2.46. North is -Z.
The engine ground is 0 everywhere (flat town). R6 facing: `S(id, p, ry)`, ry 0 faces -Z, PI faces +Z; to face a point c use
`E.face2(p, c) + PI`.

```
                               N (-Z)                    the woods ring (pines r 60-70)
     MAP.Square (0, 0, -31): the well square, OPEN (no arcade), lantern posts, market stall, bench
     ---------------------------------------- z -22.4: the arcades start ---------------------------------------
     WEST row (houses face east, x < -9.5)          |  STREET x -4..4  |      EAST row (houses face west, x > 9.5)
     house_b z -14.1                                 |  cobbles, kerbs  |      t12_cabin_c z -19.8
     west ARCADE x -7.4 .. -4.4 (roof y 3.1-3.5)     |  6 street lamps  |      house_d z -6.3
     t12_cabin_a z -2.1     MAP.ArcadeWest (-6.3,0,-4)| (x +-4.9, every  |      east ARCADE x 4.4 .. 7.4
                                                     |  13 m, alternating)    MAP.ArcadeEast (6.3, 0, 4.93)
     THE SHELTER MAP.Shelter (-9.2, 0, 8.93)         |  MAP.Hat (-1, 0, -12.6) + puddle    THE HOME t12_home (12.74, 0, 8.1)
       door face x -6.9, MAP.ShelterDoor (-6.75,0,8.93)| MAP.StreetMid (0, 0, 8.93)          MAP.HomeDoor (8.1, 0, 8.93)
       (no west arcade z 5.8 .. 12.0: open sidewalk)  |  MAP.Stub (0, 0, -4)                 roofed path x 7.4..9.9 to the door
                                                     |                                       MAP.FlashYard (7.5, 0, 11.53): the
     t12_cabin_b z 23.3, house_a z 35.4               |                                       front garden (OPEN) = the flashback
                                                     |                                       t12_cabin_a z 22.4, house_b z 34.6
     --------------------------------------- z 45.6: the arcades end; house_c closes the south end (0, 0, 56.5) ----
                               S (+Z)
   Interiors (far, no rain inside: rain15 cover boxes y 99):
     BEDROOM MAP.Bedroom (300, 0, 0) (#13 home13): Daniel's bed MAP.BedDan.p (296.4, 0.81, -4.09) ry PI, Mia's bed MAP.BedMia.p
       (291.2, 0.81, -4.09), MAP.Nightstand (293.8, 0.85, -5.25), THE WINDOW MAP.BedroomWindow (289, 2.4, 0) in the west wall
       (glass ~1.9 x 1.9 centred y 2.25; looks WEST at a garden + houses + trees), MAP.BedroomDoor (299.8, 0, 0).
     KITCHEN MAP.Kitchen (330, 0, 0): MAP.KitchenTable.p (329.4, 1.25, 0.6), the radio on the counter (NEW).
     SHELTER INSIDE MAP.ShelterIn (420, 0, 0): NEW room (sets part), its door on the room's +X wall (the same heavy door, inside).
```

- **The run (27-36)**: MAP.HomeDoor (8.1, z 8.93) -> the home's roofed path -> the east arcade -> OFF the kerb at x 4.4 into the open
  street (rain) -> across x 4 .. -4 (8 m) -> the west kerb -> the open sidewalk in front of the shelter (no arcade there) ->
  MAP.ShelterDoor (-6.75). "Three steps from the door" (28) = (-4.2, 0, 8.6): the umbrella flies away there, the coat goes over
  them there, the count happens there; Mom is at the door (-6.6, 0, 9.4) holding it open.
- **The flashback (20-21)**: MAP.FlashYard, the home's front garden, open sky, between the home's path and the fence (x 6.6..9.5).
  The baby crawls from under the roofed path (x 7.5, z 10.4) out into the open garden (z 11.5 .. 12.3).
- **Rain anywhere**: `SET.rain15.draw({ k })` in the shot; it falls only where `SET.rain15.open(x, z)` (arcades, paths, house
  footprints, the shelter canopy and the interiors are covered). Drip curtains hang along every arcade gutter (x +-4.28).
- **The roof rig (26)**: t12_home at MAP.Home (exterior) + the bedroom ceiling (interior): during and after 26 the bedroom's rain
  cover must be lifted over the bed area (rain pours in).

## 1. Global camera + look rules (#12 / #13 grammar)

- Lens fov 85 (CAM.fov). **The camera is never still** (the r8 drift); eased moves ~2 s; shots median ~2-2.3 s; **cut on
  sentence starts** (a line with two sentences = two sub-shots, the cut on the 2nd sentence's first word); short dissolves
  (0.1-0.2) only during moves and into / out of the flashback.
- **Crash-ins (8 peak words)**: `older` (0), `beard` (1), `hat` (3), `twin` (22), `roof` (26), `away` (28), `turn` (31),
  `mustache` (38). Pushes (not crashes) on `eighteen` (18), `twentytwo` (30), `ten` (35), `height` (37), `caught` (39).
- **THE ONE SHAKE**: `ripped` (26) -> through `off`. Nothing else shakes (thunder = flash + sound, never a shake).
- **Hook 0-5.5 s** (lines 0-1): rain AND aging AND Daniel early: open on Daniel's face under the arcade looking up at the drizzle
  (0.15 s, 'In this town'), cut on 'every' to an extra stepping out from the arcade's edge: a drop lands on his cheek, the shimmer
  ring + the pulse, his hair turns grey (crash-in on 'older'); line 1 'A drizzle on your face' the same extra in the open, a beard
  grows in 3 shimmer steps (crash on 'beard'); 'A storm, and you're gone' = the storm lens (lightning on 'storm'), a far figure
  without an umbrella fades in a burst of shimmers, its umbrella-less hat stays (the same hat as line 3).
- Captions: one lower-case word each. A thump on each cut. Music flat ~10 dB under the voice.
- **Mean luma >= 65 on EVERY frame**: the storm night is lit by the arcade bulbs (practicals), the street lamps, warm windows,
  the lightning. Proven: street drizzle 103, storm 113, storm wide 98, puddle 106, bedroom window 111-133. Daniel's dark trousers
  big in frame dropped the stub to 58: never frame below the knees in the dark street without a lamp pool / puddle highlight.
- **No hand close-ups**: the baby tooth, the keys, the umbrella grip, the drop on the arm are shown at mid-shot (waist up or
  wider), the shimmer carries the beat.
- **No camera inside geometry**: the arcade roof is at y 3.1-3.5 over x +-4.4..7.4: a lens on the sidewalk stays below y 2.9; a
  lens crossing a roof edge must go round it. The drip curtain at x +-4.28: a lens there gets streaks at the lens (the near
  clamp fades them, but avoid parking a lens within 0.4 of it).

## 2. Rain intensity + age stages (the two curves every shot reads)

**Rain** (`SET.rain15.draw({ k })`; 'drizzle' = 0.35, 'storm' = 1, numbers blend):
| lines | k | notes |
|---|---|---|
| 0-1 (to 'storm') | drizzle | thin short streaks, few splashes |
| 1 'storm' .. 3 | storm (1 has one lightning on 'storm'; 3 = 0.7 over the hat) | |
| 2, 4, 6 | drizzle beyond the roof | Daniel + Mia stay under the arcade |
| 5 | 0 (one cloud: a single dark cloud in the sky, no rain) | |
| 7 | the pane only: `pane.set('drizzle')` + drizzle outside | |
| 8-12 | 0 (interiors, no window in frame) or drizzle behind a window | |
| 13 | 0.3 rising to 0.6 by 'years' (outside the kitchen window) | |
| 14-19, 22-25 (bedroom) | storm outside, pane 'storm', lightning on 'thousands' (14), 'cracked' (15), 'Not' (19), 'twin' (22) | |
| 20-21 flashback | drizzle (0.4), rflash look | |
| 26-35 | storm, wind slant [0.35, 0.1] (the wind), lightning on 'ripped' (26), 'Run' (27), 'flew' (28), 'Four' (29), 'turn' (31), 'Ten' (35) | |
| 36-39 (shelter inside) | 0 inside; storm only seen through the open door (36) | |
| 40-41 | drizzle, rgrey day | |

**Ages** (`SET.age15(id, age, { hit })` after `S()`; the curve: 1 0.95, 6 1.55, 12 1.95, 17 2.22, 18 2.28, 22 2.46):
| id | lines 0-16 | 17 'arm' | 18-28 | 29 'Four' 'drops' 'hit' 'neck' | 30-41 |
|---|---|---|---|---|---|
| mia | 17 | 17 -> 18 (hit on 'arm') | 18 | 18 -> 19 -> 20 -> 21 -> 22 (4 hits: `W(29,'four')`, 'drops', 'hit', 'neck') | 22 |
| dan | 12 | 12 | 12 | 12 | 33 'one'..'five' = 13..17, 34 = 17 -> 20 (hoodie / voice / sneakers on 'tight' / 'cracked' / 'ripped'), 35 'nine' 21, 'ten' 22; 36-41 = 22 |
| babies (20-21) | dan 1; mia 1 -> 6 on the 5 'drops' / 'years' / 'second' beats of 21 | | | | |
Each step = `hit` 0..0.4 s after its word (the pulse) + `SET.shimmer15(p, dt)` at the skin point (Mia: her arm (17), her neck
(29: the shimmer at the back of her neck, the lens behind / beside her); Daniel: his face (33-35)). Never change a size without a
drop: sizes are constant per stage.

## 3. Per line

`W` = the word the beat is keyed on. Poses: engine `pose()` options (`hold`, `reach`, `scared`, `cower`, `lie`, `sit`, `lookAt`,
`headX`, `walk/run` via `E.walk`) and `act: [[t, clip]]` with the r6.json clips named.

| # | time | action (W = key word) | poses | rain | ages | camera |
|---|---|---|---|---|---|---|
| 0 | 0.15-3.15 | Daniel under the east arcade looks up at the drizzle; W 'every': an extra (av_crowd, ~30) steps off the kerb into the rain; W 'touches': a drop on his cheek, shimmer; W 'older': his hair greys, the pulse | Daniel `lookAt` up (headX -0.3), extra `walk` then `whoa` | drizzle | Daniel 12; extra 30 -> 31 | open MCU Daniel's face (from the street, low, the roof edge + drip curtain in frame) -> cut on 'every' to the extra (MS) -> CRASH-IN on 'older' to his face |
| 1 | 3.63-7.18 | W 'drizzle': the extra in the open, three drops: a beard in 3 shimmer steps; W 'storm': lightning, the street in a storm, a far figure without an umbrella fades in shimmers (W 'gone'), its hat falls | extra `confused` -> hands NOT shown, head down; far figure silhouetted | drizzle -> storm on 'storm' | extra 31 -> 50 (beard) | MCU the extra -> CRASH-IN 'beard' -> cut 'A storm' to the wide street (proof a2 lens), lightning |
| 2 | 7.54-10.05 | W 'everyone': extras under the arcades, umbrellas hooked on arms, two cross the street under open umbrellas; W 'every': the arcade roof down the whole street | extras `walk` | drizzle | — | low wide down the street, a crane up the arcade posts to the roof (from below, never through it) |
| 3 | 10.41-15.65 | W 'Hobbs': a portrait (a framed photo of a cheerful old man with a top hat on a lamp post? or just the hat); W 'left': the upside-down top hat on the empty street; W 'filling': water rising inside, ripples | — | 0.7 over the hat | — | slow push along the wet street to the hat (low, puddle reflections) -> CRASH-IN on 'hat' -> overhead into the hat filling (ripples) |
| 4 | 16.43-19.66 | W 'Daniel': Daniel turns to the lens under the arcade; W 'Mia': Mia (17) beside him, a head taller | Daniel `hello`; Mia `idle` arms crossed (aim) | drizzle beyond | Dan 12, Mia 17 | MS two-shot (proof a0 lens), drift; a short tilt up from Daniel's head to Mia's (the height gap reads) |
| 5 | 20.14-22.72 | W 'cloud': ONE small dark cloud over the street (sky); W 'drags': Mia grabs his hood and drags him into the home's path | Mia `walk` pulling (SET.pullArm, her right hand at Daniel's hood top-back), Daniel walking backward, arms out (`whoa`) | 0 | 12 / 17 | ONE shot (one sentence): wide up at the cloud, tilt down to them on 'drags', a whip pan with them to the door |
| 6 | 23.08-25.88 | rain starts; Mia steps in front of Daniel on the arcade edge, between him and the street; W 'Always': she glances back at him | Mia `idle`, a small arm out (SET.aim ArmL 0.5 sideways) shielding; Daniel peeks round | drizzle | 12 / 17 | from the street, the lens in the rain, Mia in front, Daniel half hidden; push on 'Always' |
| 7 | 26.24-29.71 | night, the bedroom window: Daniel at the window counting drops with a finger (finger NOT in close-up) | Daniel `point` toward the glass, mid-shot | pane drizzle + drizzle outside | 12 | from inside over his shoulder (proof c0 lens) -> W 'Every': the glass close, a drop runs down (pane) |
| 8 | 30.39-32.48 | Mia grins with a tooth gap, holds up a tiny tooth (glint) | Mia `laugh`, face 'grin' gap | 0 | 17 | MS Mia (waist up), the tooth = a glint, no hand close-up |
| 9 | 32.84-35.96 | W 'Who': Daniel's face (deadpan); W 'Late': Mia shrugs | Daniel face 'sus'; Mia `confused` -> 'smile' | 0 | 12 / 17 | cut on 'Late' (the quote start) to Mia |
| 10 | 36.32-40.05 | W 'drive': kitchen, Mia reaches for car keys, Mom takes them; W 'And': the wall clock 9:00, both in their beds, lights off | Mia `reach`, Mom `takel`; both `lie` in beds | 0 | 12 / 17 | MS kitchen -> cut on 'And' to the bedroom wide (both beds), the clock |
| 11 | 40.63-43.22 | the hallway / bedroom wall: three baby photos; W 'girl': the push into one: a little girl holding baby Daniel's hand | Daniel `look` at the wall | 0 | 12 | slow lateral track along the photos, push on 'girl' |
| 12 | 43.58-44.67 | Mom passing with laundry: "the neighbor's kid" | Mom `walk`, face 'smile' | 0 | Mom | MS Mom, whip back to the photo |
| 13 | 45.55-48.03 | the kitchen radio (dial glows on 'warned'); W 'biggest': lightning outside the window | all three `look` at the radio; Mom `worried` | 0.3 -> 0.6 outside | 12 / 17 | ONE shot (one sentence): push in on the radio, then a rack / pan to the family faces on 'biggest' |
| 14 | 48.39-50.19 | the bedroom window covered in drops, lightning on 'thousands' | Daniel in bed, `lie`, looking at the window | storm + pane storm | 12 | the window from the bed (proof c1/c2 lens), a slow push |
| 15 | 50.77-52.46 | W 'cracked': the ceiling crack grows over Daniel's bed; plaster flakes | Daniel `lie`, eyes up ('wide') | storm outside | 12 | from above the bed (the lens BELOW the ceiling, y < ceiling - 0.3) looking down at Daniel -> tilt up to the crack |
| 16 | 52.82-54.66 | W 'fell': ONE fat drop falls from the crack toward his face (0.7 s) | Daniel `lie`, face 'shock' | — | 12 | the drop's POV down / a side profile on the bed: the drop in the air above his face |
| 17 | 55.02-57.23 | W 'jumped': Mia leaps onto him (lies over him, prone, chest over chest, contact-checked: SET.clash 0); W 'arm': the drop hits HER ARM, shimmer | Mia `jump` -> prone over him (SET.prone), Daniel `lie` | — | Mia 17 -> 18 on 'arm' | wide on 'jumped' (she enters the frame) -> cut on 'It' to the arm hit at mid-shot (proof b3-b5 style) |
| 18 | 57.59-59.36 | Mia sits up a little taller; W 'Eighteen': the pulse settled | Mia `sit` on the bed edge, Daniel `sit` up, face 'shock' | — | 18 / 12 | push on 'Eighteen' on Mia |
| 19 | 60.04-61.79 | Mom bursts in the door; W 'Not': "Not again!" | Mom `run` -> `whoa`, face 'yell' | storm outside, lightning on 'Not' | Mom | from inside the room at the door, Mom fills the frame (no crash: save it) |
| 20 | 62.15-64.03 | FLASHBACK (white dissolve in): the front garden years ago, baby Daniel crawls from the roofed path into the drizzle | baby Daniel crawl cycle (NEW) | drizzle 0.4, rflash | baby Dan 1 | low ground-level lens, a slow track beside the baby |
| 21 | 64.39-69.13 | W 'Mia': baby Mia crawls after him; W 'lay': she lies on top of him; W 'Five' (1st): drops hit her back: 5 shimmers on 'Five', 'drops', 'hit', 'her', 'Five' (2nd) = age 1 -> 6 step by step; W 'second': she sits up, a six-year-old | baby Mia crawl -> prone over baby Daniel (SET.clash 0) -> `sit` | drizzle | baby Mia 1 -> 6 | the same low lens, a slow rise over them; each step on its word |
| 22 | 69.91-72.4 | back in the bedroom (white dissolve out); W 'twin': Daniel's face | Mom `sit` on the bed, hand toward Mia; Daniel face 'wide' | storm outside, lightning on 'twin' | Mom, Mia 18, Dan 12 | MS Mom -> cut on 'She's' (2nd sentence) -> CRASH-IN on 'twin' to Daniel |
| 23 | 73.18-75.39 | Mom, sad; Mia looks down | Mom face 'sad'; Mia 'cry_closed' | — | 18 / 12 | two-shot, slow push |
| 24 | 76.08-79.58 | the photo again: the little girl IS Mia (a soft match: Mia's face now, the photo girl's face) | — | — | — | push into the photo -> dissolve to Mia (18) at the same framing |
| 25 | 79.94-83.4 | montage: the tooth glint (W 'teeth'), the clock 9:00 (W 'bedtime'), Mia in front of him at the arcade (W 'taking') | as 8 / 10 / 6 | drizzle on the arcade shot | | three quick cuts on 'The' / 'The' / 'She'd' |
| 26 | 84.18-85.45 | W 'wind': the home from the street in the storm; W 'ripped': THE ROOF peels off and tumbles away; inside: the ceiling gone, the sky | the family inside looking up (`whoa`, 'shock') | storm, wind [0.35, 0.1], lightning on 'ripped' | all | THE SHAKE on 'ripped'; wide exterior -> CRASH-IN on 'roof' up at the open sky |
| 27 | 85.81-88.89 | W 'Mom': Mom grabs her raincoat off the hook; W 'gave': hands Mia the big umbrella (opens over both kids); W 'The': "The shelter! Run!" pointing across the street | Mom `takel` -> `point`; Mia `hold` (umbrella), Daniel tucked under | storm | 18 / 12 | MS at the door -> cut on 'The' to the street wide: the shelter across, its red lamp |
| 28 | 89.25-91.26 | the kids run (Mom ahead, Mia + Daniel under the umbrella); W 'flew': three steps from the door the umbrella turns inside out and flies away | `run` (E.walk run), Mia `hold` -> `whoa` arms up | storm, wind | 18 / 12 | tracking beside them across the street; CRASH-IN on 'away' following the umbrella up |
| 29 | 91.62-94.01 | W 'threw': Mia throws her coat over both heads (the tent); W 'Four'...'neck': 4 drops on her neck, 4 shimmers | Mia arms up holding the coat edges (SET.aim both arms up-forward), Daniel crouched under (`crouch` hold 0.4) | storm | Mia 18 -> 22 (4 steps) | behind / beside Mia at shoulder height: her neck + the shimmers; she visibly grows |
| 30 | 94.59-98.14 | under the coat: Mia (22) and Daniel (12) face to face, the size gap obvious | both under the tent (heads clear of it) | storm outside the coat | 22 / 12 | tight two-shot under the coat (the lens inside the tent's open side, not through it); push on 'twentytwo' |
| 31 | 98.92-101.02 | W 'stuck': Daniel's head out of the coat's front edge into the rain; W 'turn': "My turn." | Daniel `crouch` -> stands taller, face 'brave' | storm | 12 | from outside in the rain, the coat's edge, his head comes out; CRASH-IN on 'turn' |
| 32 | 101.38-103.11 | he lifts his face to the rain, eyes open | Daniel headX -0.4 (looks up), face 'brave' | storm | 12 | a 3/4 MCU from the side, a little below eye level (never under the coat edge) |
| 33 | 103.47-106.93 | the count: 'One'..'Five': a drop + shimmer on his face on each number, he grows a step each | Daniel stays put (his head out, body under the coat: the coat rides up as he grows) | storm | Dan 12 + n (13..17) | one locked-feel MCU (still drifting) per 2 numbers, a micro push on each number; the caption = the number |
| 34 | 107.29-110.19 | W 'hoodie': the hoodie tight (sleeves up); W 'voice': his voice cracks (sound + face 'yell'); W 'sneakers': the sneakers rip (full-figure lens, feet in frame, NOT a hand close-up) | Daniel growing, the coat now short on him | storm | 17 -> 20 | three cuts on 'My' / 'My' / 'My' (sentence starts): torso MS, face MCU, full figure low |
| 35 | 110.77-114.31 | 'Nine', 'Ten' (2 more shimmers); W 'ducked': back under the coat; W 'both': the two of them under the coat, same size | Daniel ducks (`crouch`) back in | storm | 21 -> 22 | MCU -> push on 'Ten' -> cut on 'I' (ducked) to the two under the coat |
| 36 | 114.99-117.71 | W 'yanked': Mom pulls both in through the shelter door (the door clangs shut on 'Soaking'); inside: dripping, face to face | Mom `reach` + pull (SET.pullArm), the twins stumble in, then stand facing each other | storm through the open door, then 0 | Mom, 22 / 22 | from inside the shelter at the door (rshelter look): the rain behind them; cut on 'Soaking' / 'Face' |
| 37 | 118.29-120.76 | the profile two-shot: exactly the same height (proof b1/b2 lens) | both `idle`, facing (ry +-PI/2), faces 'wide' -> 'smile' | 0 | 22 / 22 (2.46 = 2.46) | slow lateral track on the profile, the eyelines level; push on 'height' |
| 38 | 121.54-124.14 | W 'cried': Mia cries; W 'laughed': laughs; W 'mustache': Daniel's mustache | Mia face 'cry_closed' -> `laugh` 'smile'; Daniel face 'happy' | 0 | 22 / 22 | MCU Mia -> CRASH-IN on 'mustache' to Daniel's face (the mustache reads) |
| 39 | 124.82-129.44 | Mom hugs both; "You gave up ten years!" W 'No': Daniel "No, Mom. I caught up." | SET.hug (Mom around both: hug13 pattern); Daniel face 'smile' | 0 | Mom, 22 / 22 | wide three-shot hug -> cut on 'No' to Daniel's MCU; push on 'caught' |
| 40 | 130.22-134.07 | a grey rainy day, the arcade: someone (an extra) asks; W 'Neither': both say it together | both side by side, `idle`, faces 'smile' | drizzle, rgrey | 22 / 22 | MS two-shot from the street (a lens in the rain looking under the arcade) |
| 41 | 134.75-138.21 | W 'nobody': they step to the arcade edge; W 'side': side by side, nobody in front; the rain falls in front of them | both `walk` 2 steps then `idle`, shoulder to shoulder (no overlap: SET.clash 0) | drizzle | 22 / 22 | slow pull back into the rain, wide: the two of them under the striped roof, the drip curtain in front |

## 4. Contact checks every staging must pass (zero tolerance)

- **Nobody floats / sinks**: feet on y 0 (street, sidewalks, gardens, the shelter floor), on the bed mattress top (MAP.BedDan.p.y)
  when lying, on the coat-tent floor = the street. After `SET.age15` the feet stay where S() put them (it scales about the feet).
- **Umbrella in hand**: the shaft through the hand end (props13 holdLantern pattern), canopy clear of every head by >= 0.15.
- **The coat over both heads**: the tent shell clears both head tops by >= 0.08 at every age step (the tent must grow with Daniel:
  its height = max(head tops) + 0.12, a pure function of the two ages).
- **Mia lying over Daniel** (17, 21): SET.prone for both, Mia's chest box above Daniel's chest box, `SET.clash('mia', 'dan')` = 0
  pairs, her arm (the hit) on the side facing the lens.
- **Sizes**: one height per age stage (the curve), never scaled without a drop; Mom 2.33 everywhere.
- **No camera inside geometry**: arcade roof y 3.1-3.5 (|x| 4.4..7.4); house fronts |x| >= 9.5; the shelter box x -11.5..-6.9;
  the bedroom walls (local x -11..-0.2, z -6..6, ceiling); the coat tent.
- **No z-fighting**: the street y 0.025, sidewalks 0.018, puddles +0.035, ripples +0.045, reflections +0.045 with polygon offsets
  (rain15); new decals (crack, signs) must use polygonOffset too.
- **No set holes**: the arcade has slots only round the 6 lamp poles (0.84 m) and the gap at the shelter (z 5.8 .. 12.0); the
  square is open by design. The roof rig must never show the inside of the house shell from outside (cap the cut walls).
