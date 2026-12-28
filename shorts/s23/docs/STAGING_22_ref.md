# #22 "We Sleep Standing Up" - STAGING (design part, 2026-12-26)

Replaces #21's STAGING. Story: `docs/SCRIPT.md` (THE WORDS DO NOT CHANGE). Assets: `docs/ASSETS.md`. Narration: `build/timing.json`
(37 lines, 141.4 s, a PIPER PLACEHOLDER: the user's recording replaces it). **Every cue is a WORD key `W(line, 'word')`** (a repeated
word = `'word#1'`, 0-based), never seconds; the onsets in brackets only size the shots and WILL move. The design block-in:
`web/story/m22/town22.js` (NOT yet wired into `sets.js`: the sets part imports it and calls `town22(E)` in `cast()` after the cast,
then removes the STUB set). The proof test: `web/test/design22.js` (section 3).

## 0. Grammar (#15 + #13 + #18 + #19 + #20 + #21)

- **The camera never sits still**: every sub-shot is an eased move (push / drift / arc / crane, `eio`), 0.3-1.5 m in rooms, 2-6 m
  on the Long Man and the flight. fov 85 (the bedroom close-ups may go 60-70 when the room would otherwise enter the frame edge).
- Shots: median ~2-2.3 s, cut on SENTENCE starts (`W(i, firstWord) - 0.04`), never inside a word.
- **Crash-ins / snap zooms** (0.18 s ease-out to ~60 % distance + a 1-frame 2 % shake) on the peak words: `W(0,'takes')`,
  `W(8,'pulled')`, `W(15,'smashed')`, `W(18,'Thud')`, `W(20,'CRASH')`, `W(20,'grabbed')`, `W(21,'yanked')`, `W(24,'squeezed')`,
  `W(26,'DOWN')`, `W(27,'lying#1')` (the reveal: "They were LYING"), `W(28,'TRUTH')`, `W(30,'opened')`, `W(32,'Tap')`,
  `W(33,'GRANDPA')`.
- **Hook, frame 0, ALREADY mid-action**: a long black hand is sliding through an open upstairs window toward a man strapped
  to his board, the Long Man's whole height readable in the same frame (low lens across the street, he fills the top 70 %).
- One-word lower-case captions only. NO other UI (SCRIPT.md's title text and line 13's "diagram-style shot" are done with the set
  and the lens). In-world text only: the carved stone + the painted DOWN, BOARDS FOR SALE, TRIPLE STRAPS, CLEAR YOUR DESK, shop
  signs.
- Framing: eyes in the top 30-45 % of the frame; named faces 15-35 % of the frame height on character lines; **zoomed out**:
  characters + environment readable, a head NEVER cut by the frame edge (wides of two R6 kids on boards are ~9-12 % faces: use
  them for the set-up beats, tighter singles for the faces).
- Looks: `fnight` (moonlit exteriors, luma >= 60, faces lit), `fbed` (the night bedroom: the test's `fbed22`), `fflight` (the high
  night flight: exposure 1.2), `fdawn` (pre-dawn deep blue; the ORANGE SUNRISE FLOOD of line 12 = a warm low key + window glow
  ramping in over 0.6 s from `W(12,'sun')`), `fday` (the square: luma >= 80), `fdusk` (line 7).
- **R6 limits** (cast22 clamps them, stage for them anyway): turn the BODY to the lens, not the head; no deep bend seen head-on;
  arms never through the torso (cast22 net); lying characters seen from the FEET end so faces read upright.
- **QA every line range** with `LINES=a-b node src/qa22.js` and declare the contacts in the shot functions (section 2's "contact"
  column): `SET.qaState22(id, 'back', board)` (strapped), `'lie'` (on the floor / a bed / the awning), `'air'` (grabbed / dangling
  / falling), `SET.qaAllow22('dan', 'mia', { parts: ['ArmL', 'ArmR'] })` (the ankle grab, the hug), `SET.qaRoom22(SET.qaRoomBox22)`
  in the bedroom, `LM.root.userData.qaProp = true` + `qaHeldBy` for the held one.

## 1. Layout (town-local `SET.tn(x, y, z)` round `SET.MAP.Town22` = world (0, 0, -2000); x EAST, y up, z SOUTH)

### 1a. The square (day 4-5, 9, 16; before sunrise 31-33; the bonfire 34; seen from above 22, 26)
- Cobbles x -22..22, z -24..18 (y 0.02 top 0.04). A concrete walk along the north row (z -27..-24, y 0.12).
- **THE STONE** at (0, 0, -6), facing +z (south), tilted back 10 deg: step 5.6 x 3.0, plinth 4.4 x 2.0 (top y 0.635), slab 3.4 w x
  3.8 h. The carved front's centre ~(0, 2.55, -5.5). Lenses: the square shots look NORTH at it (the north row behind it), the
  flight looks down on it from the south.
- **THE MAYOR'S STALL** at (11, 0, 3) facing -x (west, toward the stone): canopy, BOARDS FOR SALE, the display boards, the GOLD board.
- **THE CRATE** (the Mayor's speech, 16) at (-6.5, 0, -2.5): the Mayor faces +z, the crowd stands at z 2..10 facing north.
  Line 16's pan goes from him up and right across THE SEVEN.
- **THE SEVEN** (north row, line 16): `t17_house_a..d` at z -33, x -28.5, -19, -9.5, 0, 9.5, 19, 28.5, fronts +z. Each has its
  upstairs window dark + a buckled strap hanging inside (TODO(world): darken their `Window` glass, hang a strap loop at each).
- **THE BAKERY** at (31, 0, -4) x 1.3 facing -x: its LIB awning measures x 24.7..26.3, y 3.21..4.18, z -7.6..-2.7 (only 1.6 m deep:
  the deeper `t22_awning` is TODO); the flour sack on the ground at (23.6, 0.02, -3.5). The baker's upstairs window = the bakery's front
  gable window (line 8 lens from the square, low, south-west of it).
- The town hall at (-33, 0, -2) facing +x; the well (-14, -14); benches (+-12, 10); lamps at (+-18, 12) and (+-18, -18); oaks /
  bushes round the edge.

### 1b. Main Street (night 0-1, 7, 8, 14, 21, 35 outside)
- Runs south from the square: cobble road x -5..5, z 20..170; walks x +-5..+-7.5 (y 0.12). Lots every 15 m: z 32, 47, 62, 77, 92,
  107, 122, 137, 152. WEST row house centres x -16 (fronts +x), EAST row x +16 (fronts -x); back rows x -34 / +34. Lamps every 20 m
  each side (staggered), trees in the gaps.
- **THE FAMILY HOUSE** = west row z 62 (`t17_house_e`, sage). The kids' window = its `BedSash` (upstairs front-left): centre
  **(-12.4, 4.0, 63.6)** (`SET.MAP.FamWin22`), the sash slides up 0.68 to open. The front door / porch (line 7) on the same front.
- **THE HOOK WINDOW** (line 0) = west row z 47 (a neighbour; its window + a man on his board). **THE FRIEND'S HOUSE** = east row z 92
  (line 14).
- The Long Man walks the road's middle (x -2..2), strides along z; he stops abreast of a house and turns to it (ry +-PI/2).

### 1c. The bedroom (6, 10-13, 17-20, 25, 34-36; redressed for 2, 3, 15)
- World (300, 0, -2000), room-local `SET.bd(x, y, z)`. 7.6 w x 5.6 d x 3.4 h. Back wall z -2.8 (inner face), side walls x +-3.8,
  open at z +2.8 (the lens side). Floor y 0 (planks, registered). `SET.qaRoomBox22` for the room probe.
- **WINDOW**: x -0.75..0.75, **sill top y 1.45**, head 2.75, glass at z -2.9 (`bed22_glass`). `SET.MAP.BedSill22` = the sill
  front-centre.
- **BOARDS**: Daniel x -1.75, Mia x +1.6 (plank fronts z -2.66; footrest tops y 0.14 reach z -2.44). Mom at z -1.0 and Dad at z +1.3
  on the left wall (plank fronts x -3.66, facing +x). The dog board at x 3.35 on the back wall.
- **THE FLOOR UNDER THE SILL** (17-20): the kids lie PARALLEL to the back wall, heads toward +x: **Mia centre (0, 0, -1.85)**
  (her body box x -0.94..0.80, z -2.51..-1.19: clear of the footrests), **Daniel centre (0.05, 0, -0.42)** (x -1.11..1.14,
  z -1.30..0.46). Lenses on them come from the FEET end (-x) so the faces read upright.
- **Outside**: houses 4.6 m below the floor at z -27..-33, pines at z -42: through the window = rooftops + the moon sky.
  **The Long Man outside** (12, 18, 20, 35): he stands in the street behind the back wall (room-local z ~ -12..-16, y -3.9) facing
  +z; for 18 `LM.poseHeadAt({ ry: PI, hip 1.05, spine 0.6 ... }, bd(0, 2.1, -5.0))` puts his head centre 2 m outside the glass:
  the head fills the window, never through it (measured, section 3).

### 1d. The flight (21-30): over the rooftops, the stone below, down onto the awning
- `SET.flight22(u)`: just outside the family window (-11.4, 4.2, 63.6) -> (-9, 18, 54) -> (-5, 32, 34) -> (0, 35, 12) -> (14, 30, -2)
  -> (23, 14, -5) -> the awning top (25.5, 4.45, -5.1) (centripetal Catmull-Rom). The kids ride the hand: the Long Man walks north along
  Main Street into the square with his right arm raised (wrist ~30 m up), then over the square (line 26: the stone is straight
  below at u ~0.55), the fingers open over the bakery (30): the fall is ~8 m onto the awning.
- The proof pose (still d): the Long Man at (-12, 0, 15) ry PI/2 - 0.35, wrist at (-2.2, 30.5, 6.5), the loop round Mia's hips,
  Daniel hanging under her holding her left ankle with both hands, the stone 35 m below-ahead.

## 2. Per line (action / R6 poses / camera / look / CONTACT)

CONTACT marks every beat that needs measured contact (QA declare + a human 0.25x check): **[board]** strapped (back + heels on
the board, straps over the front), **[floor]** lying on the floor, **[grab]** in the fingers, **[ankle]** hanging from an ankle,
**[awning]** landing on the awning, **[bed]** lying in bed, **[tap]** a fingertip touching a point.

| # | words (placeholder s) | action / poses | camera (start -> end, eased) | look | contact |
|---|---|---|---|---|---|
| 0 | In this town, if you lie down at night, the Long Man takes you. (0.15-2.97) | FRAME 0 mid-action: the Long Man (lean 0.4 + spine 0.3, right arm down, fingers straight `curl 0.1`) has his fingertips INSIDE the open window of the z-47 house; a neighbour strapped to his board inside, eyes snap open. From `W(0,'takes')` the curl closes (0.35 s) round man + board and the arm pulls back out (board and all). | low across the street (6, 1.6, z+14) looking up-left: window bottom-left third, his head top-right; slow push-in 2 m; crash-in on 'takes'. | fnight | [board] the neighbour; [grab] from 'takes' (the board is held, the man stays strapped) |
| 1 | He's four houses tall. His fingers slide through windows and pull you out. (3.79-6.65) | a: he straightens up and walks past (upright, stride, THUD on a foot plant), scale vs the row of houses; b (`W(1,'His')`): close on the fingers sliding under a window frame (inside view), his eyeless head against the moon beyond. | a: the low wide up the street (-4, 1.6, z+28) tilting up as he passes; b: inside the hook room at the window, a drift right. | fnight | feet planted (no slide) |
| 2 | So nobody lies down. Ever. We sleep standing up, strapped to boards. (7.37-11.40) | a neighbour family asleep upright on 3 boards (Dad snoring: 0.3 Hz chest rise, moustache flap), Mom, a kid; `W(2,'We')` cut to a wider dolly along the boards. | bedroom-redress, slow lateral dolly 1.2 m at chest height, eyes 35 % from top. | fbed | [board] x3 |
| 3 | Even our dog has a tiny board. Babies nap in hanging backpacks. (11.80-14.63) | a: the family dog strapped on its tiny board, grumpy; b (`W(3,'Babies')`): three babies in backpacks on wall hooks, kicking. | a: push-in on the dog board (bedroom corner); b: a slow pan along the hook rail. | fbed | [board] dog; backpacks hang FROM the hooks (hook through the strap loop, measured) |
| 4 | The rule is carved on the big stone in the square. (15.25-16.87) | THE STONE (paint 1): two servants with the white paint bucket + brush "cleaning" it (CLUE 1, NOT narrated), hold >= 1 s on the DOWN. | square lens looking north: rise from the plinth to the full carving (the still c framing), 1.5 m crane. | fday | brushes touch the stone face (within 2 cm) |
| 5 | The Mayor sells the boards. His own is gold. (17.59-19.63) | the stall: the Mayor (top hat, sash) gestures at the boards; `W(5,'His')`: he pats the GOLD board (hand ON the board face). | stall front, slow arc 15 deg; cut on 'His' to a closer two-shot (Mayor + gold board). | fday | [tap] the pat lands on the board face |
| 6 | I'm Daniel. My little sister Mia's board is right next to mine. (20.15-22.78) | THE BEDROOM: Daniel + Mia strapped either side of the window (still a), Daniel awake, looks at the lens (turn the BODY 10 deg, not the head), Mia asleep with her bunny. | the still-a framing, slow push 0.6 m; `W(6,'My')` pan-right to Mia. SAME framing reused in 34. | fbed | [board] x2 |
| 7 | Monday night, the baker waved green, fuzzy bread at us. "Fresh today!" (23.18-26.68) | the family's porch at dusk: the beaming baker waves the bright green fuzzy loaf (flies), Dad holds it at arm's length (CLUE 2, hold 1 s on 'Fresh'). | porch two-shot, slow drift; crash-in on the loaf at `W(7,'Fresh')`. | fdusk | the loaf in the baker's hand (grabProp22), then Dad's (handOver22, eased) |
| 8 | An hour later, a giant hand pulled him out. Board and all. (27.20-30.14) | the bakery's upstairs window at night: the hand slides in, closes on the baker + board (`W(8,'pulled')`), pulls out; 'Board and all': the board in the fist, his toque spiralling down. | low on the square looking up at the bakery gable; crash-in on 'pulled'; cut on 'Board' to a wider showing the whole arm. | fnight | [board] then [grab] |
| 9 | Next morning, the Mayor said, "His strap was loose." Then sold everyone triple straps. (30.96-35.10) | the morning square: the Mayor holds up a snapped strap, shakes his head; `W(9,'Then')`: the TRIPLE STRAPS banner unrolls (eased 0.6 s), a queue forms (6 extras walking in). | medium on the Mayor at the stall -> cut on 'Then' to the queue wide. | fday | feet planted (walkers on the cobbles) |
| 10 | Tuesday night, Mia's board rattled. "I'm not scared, Danny." (35.72-38.76) | late night (deep blue horizon in the window): Mia trembling (6 Hz 1 cm body shake + the board rattle 2 mm), lip shaking, whispering; she is NOT scared? her eyes say otherwise. | close single on Mia on her board (face 25 %), a slow push. | fbed (deeper blue) | [board] |
| 11 | Then my strap snapped. I fell flat on the floor. (39.28-41.23) | Daniel's chest strap snaps (`W(11,'snapped')`: the band splits, ends whip down: the snapped variant swapped over 2 frames with the ends animated), he tips forward and drops FLAT on his back (`W(11,'fell')`: an eased 0.45 s fall arc, then `SET.lieFlat`). | wide two-shot from the room, then a top-down on him landing. | fbed | [board] -> [floor] (land frame: body bottom ON the planks, no bounce through) |
| 12 | The Long Man walked past me... tapped HER window... and the sun came up. (41.63-44.60) | Daniel's POV from the floor: the Long Man's LEGS walk past outside at window level; one fingertip taps Mia's window (`W(12,'tapped')`, tik); `W(12,'sun')`: orange sunrise light floods in, the legs stride away. (CLUE 3: AT NIGHT) | floor-level lens under the boards looking up at the window; a slight tilt up on 'tapped'. | fbed -> fdawn flood | [tap] the fingertip ON the glass (outside face) |
| 13 | I got it. He only looks in windows. The boards hold us right there. (45.42-48.39) | MISDIRECT with the set: a lens that lines the window band up with both board heads (heads exactly in the window's height band), Daniel on the floor below the sill narrowing his eyes up at the boards. | low lens from the floor (Daniel in the foreground lower third), the window + the two empty boards' head rests above; slow rise. | fbed | [floor] |
| 14 | Wednesday night, my friend's dad yelled from his window, "Big promotion today!" (49.11-52.38) | the friend's house (east row z 92): his dad leans out of the upstairs window, big grin, thumbs up; under his arm the CLEAR YOUR DESK box (CLUE 4, the note readable). | street lens looking up at the window, push-in; cut on 'Big' to the box close (note >= 12 % of the frame width). | fnight | the box held (grabProp22), his torso on the sill (no float) |
| 15 | His window smashed. Board gone. Straps still buckled. (52.78-55.60) | `W(15,'smashed')` the glass explodes outward; cut to his bedroom: the board GONE, the empty buckled straps swinging on the brackets (hold 1 s). | crash-in on 'smashed' (exterior), then inside a slow push on the straps. | fnight -> fbed | straps hang from the brackets (pendulum, pure in t) |
| 16 | Thursday, the Mayor shouted, "Nobody standing gets taken!" I counted the empty windows. Seven. (56.32-61.07) | the square by day: the Mayor on the crate with the megaphone, the crowd; `W(16,'I')`: a slow pan across THE SEVEN dark windows, a strap hanging in each; 'Seven.' lands on the 7th. | low on the Mayor -> the pan right along the north row (7 windows in 2.5 s, eased). | fday | the Mayor's feet ON the crate top |
| 17 | That night, I broke the rule. Mia and I lay flat under the window. (61.99-64.87) | Daniel unbuckles Mia's straps (`W(17,'I#0')`, hands ON the buckle), helps her down; `W(17,'Mia')`: both lie flat under the window (1c), Mom + Dad asleep upright behind. | a: two-shot at the boards; b: the still-5 framing from the feet end, descending 0.5 m. | fbed | [board] -> [floor] x2 |
| 18 | Thud. His eyeless head filled the glass. It looked around... and moved on. (65.59-69.12) | `W(18,'Thud')` a floor shake; the faceless head rises into the window (poseHeadAt), fills the glass, turns left / right (head yaw +-0.5 over 1.6 s), slides away. Near-silence. | floor POV (still 6 framing) with a crash-in on 'Thud'; a slow push while he looks. | fbed | head >= 1.5 m outside the glass (never through) |
| 19 | "Mia, you asleep?" Her eyes were wide open. "Yep." (69.94-72.71) | close on Mia lying: eyes HUGE and wide open, a tiny "Yep". One beat of silence. | top-down close from her feet end (face 30 %), a 0.3 m drift. | fbed | [floor] |
| 20 | CRASH. The glass exploded. Black fingers grabbed her right off the floor. (73.13-76.31) | `W(20,'CRASH')`: the window explodes inward (shards fly in, pure ballistic in t); the fingers reach DOWN past the sill, close round Mia (`W(20,'grabbed')`: curl 0.1 -> 1.5 over 0.35 s, she is lifted only AFTER the loop closes); Daniel beside her untouched. | crash-in on CRASH (floor lens), whip-pan to the hand on 'Black', crash-in on 'grabbed'. | fbed | [grab] Mia; Daniel [floor] (fingers flagged if they touch him) |
| 21 | I grabbed her ankle. The hand yanked us both up over the rooftops. (76.83-79.50) | Daniel dives, both hands close on Mia's left ankle (`W(21,'grabbed')`); `W(21,'yanked')`: up through the window (the frame cleared first) and over the rooftops. | inside: low on the dive; cut on 'The' to outside: the arm sweeps up past the lens, the kids dangling, rooftops dropping away. | fbed -> fflight | [grab] Mia; [ankle] Daniel (qaAllow22 dan/mia hands-ankle) |
| 22 | Below, the town watched from their boards. Nobody moved. (80.02-82.78) | WIDE high over the town: the kids dangling from the fist; below, lit windows, townsfolk strapped on their boards looking up (window cut-ins). | the flight wide (from the side, kids 10 %), then a cut on 'Nobody' to a window of strapped neighbours looking up. | fflight | [grab] [ankle]; [board] the neighbours |
| 23 | "Mia! Are you okay?" She squeaked, "I'm... fine." (83.40-86.42) | close on Mia in the loop: tears, a forced smile. | close two-shot from below-front (Daniel's POV up at her), slow drift. | fflight | [grab] |
| 24 | The fingers squeezed. My hands were slipping. (86.94-88.74) | `W(24,'squeezed')`: curl 1.5 -> 1.7 (the loop touches her hips), Daniel's hands slide 0.15 m down the ankle (eased). | crash-in on 'squeezed' (the hand), cut on 'My' to Daniel's hands on the ankle. | fflight | [grab] [ankle] (hands stay ON the leg while sliding) |
| 25 | I was on the floor too. He didn't even look at me. (89.46-91.47) | flashback 0.5 s (desaturated): the bedroom floor, the hand reaching past Daniel to Mia; back to Daniel's confused face in the air. | the floor lens of 20 (cooler grade), then a close on Daniel dangling. | fbed -> fflight | [floor] / [ankle] |
| 26 | Far below, the moon lit the stone. One crooked word glowed white. DOWN. (92.29-95.98) | Daniel looks down: the stone straight below, a cool spot on it, `W(26,'glowed')` the DOWN glow ramps 0 -> 1 (0.5 s); crash-in on `W(26,'DOWN')`. | his POV straight down (the still-d axis, then a long-lens 45 push onto the stone). | fflight | - |
| 27 | Fresh today. Big promotion. I'm not scared. I'm fine. They weren't lying down. They were lying. (96.70-102.12) | 0.3 s flash cuts on each phrase: the green bread, the CLEAR YOUR DESK box, Mia shaking, Mia's "I'm fine" face; then close on Daniel's glasses with the stone reflected; music cuts to silence on `W(27,'They#1')`; snap zoom on `W(27,'lying#1')`. | flash cuts (no move inside them), then the slow push on his face. | mixed | - |
| 28 | "MIA! TELL THE TRUTH!" I screamed. "I'M SCARED TOO!" (103.04-106.00) | Daniel screams up at Mia, his own face scared + honest. | crash-in on `W(28,'TRUTH')` (low, looking up past him to Mia + the fingers), hold. | fflight | [grab] [ankle] |
| 29 | She sobbed, "I'M SCARED! I'M REALLY, REALLY SCARED!" (106.52-109.67) | Mia ugly-crying, both hands over her face (hands 8 cm in front of the face, free:true + checked). | close on Mia from Daniel's side, slight shake. | fflight | [grab] |
| 30 | The fingers opened. We dropped. I hugged her all the way down, onto the bakery awning. (110.39-114.51) | `W(30,'opened')`: the fingers freeze, then open (curl -> 0.2 over 0.3 s, outward); they fall (ballistic, ~8 m); Daniel hugs Mia mid-air (qaAllow22); `W(30,'onto')`: they land ON the awning (BOING: the awning dents 0.3 m, they bounce 0.4 m), roll off onto the flour sack. | crash-in on 'opened'; a falling lens with them; the landing from the square (low, the bakery front). | fnight | [grab] -> [air] -> [awning] -> the sack (body bottom ON the canvas / sack, measured) |
| 31 | Before sunrise, I scratched the stone. DOWN was just paint. Underneath: AT NIGHT, IF YOU LIE. (115.33-120.60) | pre-dawn: Daniel scrapes the DOWN with his thumbnail (hand ON the decal plane), paint 1 -> 0.25 over the line (eased, chips fall); 'Underneath': the carved line + the empty gap readable. | close on his hand + the paint (fov 60), then pull back to the whole carving. | fdawn | [tap] his thumb on the stone face (0-2 cm) |
| 32 | The Mayor yawned, "Never seen that paint." Tap. A black finger, on his shoulder. (121.22-125.50) | the Mayor in a nightcap waves it off, yawning; `W(32,'Tap')`: a long black finger from the dark taps his shoulder (tik), he freezes. | medium on the Mayor by the stone; crash-in on 'Tap' (the fingertip on his shoulder in frame). | fdawn | [tap] fingertip ON the shoulder top (zero speed at contact) |
| 33 | "OKAY! GRANDPA PAINTED IT! TO SELL BOARDS!" The finger slid away. (126.02-129.35) | the Mayor shrieks, hands up; the finger slides back into the dark. | crash-in on `W(33,'GRANDPA')`, then hold on his face as the finger withdraws past him. | fdawn | the finger never passes through him (cleared path) |
| 34 | That night, the town burned every board. Mia and I lay down in real beds. (130.07-133.44) | the BONFIRE in the square: boards piled high, the GOLD board on top, the dog running circles, the town round it; `W(34,'Mia')`: THE BEDROOM, same framing as line 6, now with two flat beds. | a slow crane up the bonfire; then the line-6 lens (exact match). | fnight + fire / fbed | [bed] x2 (bodies ON the mattresses under the covers) |
| 35 | "I'm a little scared." "Me too." The Long Man walked right past. (134.16-137.25) | Mia + Daniel under the covers whispering; through the window the Long Man's legs walk past without stopping. | close two-shot over the beds; a rack to the window on 'The'. | fbed | [bed] |
| 36 | In this town, we finally lie down. We just never lie. (138.07-140.77 + 1.7 tail) | overhead: both asleep lying flat, smiling; hold 1.5 s (raise `CAM.tail` if needed). | top-down, a very slow rise 0.4 m. | fbed | [bed] |

## 3. Design proof (web/test/design22.js)

Run: `TEST=design22 STILLS=<dir> SHOTS=0,1,2,3,4,5,6,7,8 FRAC=0.5 node src/render.js stills 540 960` (one page, ~4 min).
Stills: `/tmp/claude-0/s/949951425115/scratchpad/s22stand/design/` (see the final report section below for the round used).

Final round r10 (0 page errors). Stills: `/tmp/claude-0/s/949951425115/scratchpad/s22stand/design/r10/shot00.jpg` ..
`shot08.jpg`, labelled contact sheet `/tmp/claude-0/s/949951425115/scratchpad/s22stand/design/r10/sheet_labeled.jpg`
(PIL + DejaVuSans-Bold). The one-word caption on each still comes from the STUB timeline, not from the line shown.

| view | what | look | luma | measured |
|---|---|---|---|---|
| 0 (a) | bedroom at night, Daniel + Mia strapped on their boards either side of the window | fbed22 | 108 | strap gaps back 0.006 / feet 0.004 (both kids), pillow gaps 0.09 / 0.12 |
| 1 (b) | Main Street at night, the Long Man (block-out, 29 m) leaning in to the family window, fingertips at the glass | fnight | 69 | the window open (sash hidden); index + middle tips 0.55 m inside, every finger sample past the wall plane >= 0.10 m inside the opening (y 3.64-4.38, z 1.2 wide); ring + little curled OUTSIDE the house; arm reach 14.2 of 17.0 m; all of him above the ground (box min y 0.02) |
| 2 (c) | the stone by day, the carving + the crooked painted DOWN readable | fday | 146 | - |
| 3 (d) | the flight at night over the rooftops, Mia in a two-finger hold, Daniel on her ankle, the stone below | fflight22 | 78 | finger surface to body box min +0.016 m (no sink); Daniel's hands at the ankle -0.04 |
| 4 | the bedroom wide, all four strapped | fbed22 | 110 | four strap gap sets 0.006 / 0.004 |
| 5 | the kids lying flat under the sill (17-19) | fbed22 | 100 | body bottoms y 0.007 / 0.009 on the planks; Mia z -2.51..-1.19, Daniel z -1.30..0.46 |
| 6 | the head filling the window (18), floor POV | fbed22 | 107 | head box room-local z -6.86..-3.14 (0.22 m OUTSIDE the wall's back face), y 0.39..3.81 covers the glass 1.45..2.75 |
| 7 | the stone scraped (31): paint 0.25, the gap shows | fdawn | 85 | - |
| 8 | the Long Man walking Main Street | fnight | 78 | auto hip drop 0.99 m for the long stride, both feet on the road |

**Known open in the proofs (not shippable as is, all on the build list):**
- The Long Man is a BLOCK-OUT (rounded boxes + rim); `t22_longman` (bpy, ASSETS 1.1) replaces it. His head is a plain block (the
  "eyeless head" needs its modelled shape), his hand in (d) reads, but the thumb pose is rough.
- (a) is a WIDE of two boards in portrait: the faces are ~6 % of the frame and the outer board edges touch the frame sides.
  Line 6 uses the push + pan in section 2, not this framing; the singles go closer.
- View 4's left-wall boards (Mom, Dad) are cut by the frame edge: that framing is not for use.
- (b) needs the window-room insert (ASSETS 1.6) behind the open window and a slid-up sash (the proof hides the sash); the giant's
  hand is wider than a 1.2 m window, so only TWO fingers ever go in (the rule for every window shot).
- The fdawn look on 7 reads as night (deep blue + moon): line 31 needs the pre-dawn sky gradient (TODO(world)).

