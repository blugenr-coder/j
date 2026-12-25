# #18 "Don't Move When The Music Stops" - STAGING (design part, 2026-12-25)

Per line: action, R6 poses, camera idea, look. Grammar = #15 + #13 + #17 (docs/shotlist_15_ref.md, shotlist_13_ref.md,
shotlist_17_ref.md; reference sheets `/tmp/claude-0/s/949951425115/scratchpad/s18frost/setup/ref_s15_final.jpg`,
`ref_s13_final.jpg`, `ref_s17_final.jpg`): the camera is NEVER still (eased dolly / orbit / drift on every sub-shot), crash-ins /
snap zooms on the peak words (**SCOOP** x4, **PLUG** x3, **CRUNCH**, **glasses** x2, **stops / stopped**), fov 85, shots median
~2.0-2.3 s, cut on sentence starts, a cut thump, one-word lower-case captions ONLY (no title, no labels, no counters). Eyes in the
top 30-45 % of the frame; named faces 15-35 % of the frame height; WIDE enough to read characters + environment (the user's
zoomed-out rule: no tight head crops except the 3 planned close-ups: 15 the eye, 17 Mia's lip, 37 the cherry).
EVERY key is `W(line, 'word')` / `at: 'word'` (the voice is the Piper placeholder; the user records tomorrow). Line start times
below are the PLACEHOLDER's, for orientation only.

**THE MUSIC-CUT BEAT** (every cut: lines 0, 11/12, 14, 16, 18, 24, 26, 30, 37): (1) the truck PARKS first: brake squeak, the body
pitches forward ~3 deg and settles back (2 damped cycles, 0.6 s); (2) the music hard-cuts (audio); the headlight eyes flick on;
(3) the camera STOPS dead for 0.3 s (no drift, no shake: the only still moment in the film); (4) slow push-in (5-8 % over 1.5-2
s, ease in-out) while the red circle sweeps. The jingle's return = a bright cut back to a moving camera.

**THE RULE ON SCREEN** (the light is the trigger): anything moving INSIDE the red circle is scooped; nothing outside it is. Every
near miss is staged with the moving thing visibly OUTSIDE the circle edge; every scoop happens INSIDE it. Big soft scoop
SHADOW on the target before every scoop. Every scoop leaves a sprinkles puddle + a few falling sprinkles.

Looks (sets.js LOOKS; placeholder values held up in the design stills, mean luma 129-163): **fday** (the sunny pastel street:
sun high from the south-east, blue sky + puffy clouds), **froom** (house / school interiors by day), **fgold** (golden hour
33-37a: the sun LOW in the WEST (-X) so Main Street's shadows run east along the road and Maple Ave's across it; warm orange
key, long shadows), **fdark** (37b: the red cherry in darkness). Mean luma >= 80 in every day frame; the red circle must stay
readable on concrete / asphalt (it is additive: it reads on the pale walk best; on dark asphalt widen the bright rim).

## 1. Town layout (local town coords, `SET.tw(x, y, z)`, origin `SET.MAP.Town` = world (0, 0, -400); x EAST, z SOUTH)

```
 z -112 ...........................................................  [Maple Ave north end]   houses E x 110 (face -X)
                                                                     | C3 third stop (97,-62) | houses W x 80 (face +X),
 z  -44 ...........................................................  | C2 stop 2   (97,-40)  | z -44 .. -104 every 12
 z  -31   . . . . . . . . . . . . . . . . . . . . . . [CORNER HOUSE 78,-31 faces +X]
 z  -24   trees behind the north row (z -26..-32, x < 66)    +----------yard----------+ C1 stop 1 (97,-18)
 z  -15.5  N houses x -60 .. 50 every 10;  OURS = x 0         | SPRINKLER (79,-14)     |B  Maple Ave road x 91..99
 z  -9.4   porches                                            | washline, swing        |   walks x 88.4..91 / 99..101.6
 z  -7.3   fences + gates + mailboxes ....................... A=========FENCE A=======+ (B = FENCE B, x 88)
 z -6.6..-4 north walk (0.12)  [HOPSCOTCH x 1..5.2, z -5.3]                    corner x 88.4
 z  -4..4   MAIN STREET (asphalt, yellow dashes) x -110 .. 91   CROSSWALK x 60.5..63.5 (zebra)
            truck lane: SOUTH lane z +2.0, driving EAST            T-junction with Maple Ave at x 91..99
 z  4..6.6  south walk (x -110 .. 101.6)
 z   7.3    fences;  z 15.5 S houses x -60 .. 90 every 10 (face -Z)
    x:  -60   -40(P1)  -22(P0)   0 OURS  6.5(P2)   26(P3)   44(P4)  56.4(P5) 62 XWALK   70..88 YARD   95 MAPLE
```

- **Our house** `t17_house_e` (mint walls) at (0, -15.5): door x +1.55, porch to z -9.4, path to the walk, fence gap at the path,
  mailbox. The hopscotch is on the north walk right in front of it (x 1.0 .. 5.2, z -5.3; square 7 at (4.05, -5.63); HOME arc
  east). The dog + doghouse (7) go on our side lawn (x -4.5, z -11).
- **The truck's route**: enters from the west (x -110) in the SOUTH lane (z +2.0) driving east, parks at P0 .. P5 in turn (each
  park = the beat above), drives on east to the T-junction, turns LEFT (north) into Maple Ave (turn centre ~ (95, 0): a quarter
  circle r 2 from (93, 2.0) to (97, -2), then north in the east lane x 97), parks at C1, C2, C3. Its LEFT side (speaker, PLUG)
  faces our north sidewalk on Main Street and the road centre on Maple Ave.
- **PARK spots** (`SET.T18.park(k)` -> { p, yaw }; truck origin = midway between the axles, length 7.2):

| spot | truck at | heading | used by | what is where |
|---|---|---|---|---|
| P0 | (-22, 2.0) | east | 0 hook, 4 park plant | frozen street: man watering the lawn of the south house x -20, a cat on the south walk, kids on the north walk x -18 .. -14 |
| P1 | (-40, 2.0) | east | 1 paperboy | his bike on its kickstand at the SOUTH kerb (-37, 0, 4.4); the waving neighbour on the porch of south house x -40 |
| P2 | (6.5, 2.0) | east | 2, 3, 8 insert, 11-13 | across the north lane from the hopscotch (6.5 m to Mia on square 7); a parked car at x -12 south lane, x 16.5 north lane (scale) |
| P3 | (26, 2.0) | east | 14-15 bee | Daniel on the north walk at (27, -5.2) |
| P4 | (44, 2.0) | east | 16-17 balloon | Mia on the north walk at (45, -5.3) with her cone + balloon |
| P5 | (56.4, 2.0) | east | 18-22 crosswalk | front bumper x 60.0 just before the zebra; Dad mid-crossing northbound at (62, -0.6) (north half: not in the truck's lane); the kids on the north-walk corner (64.5, -5.3) |
| C1 | (97, -18) | north | 24a chase stop 1 | kids just over FENCE B, frozen mid-sprint on the road at (92.5, -13) .. (93.6, -14.2), 4-5 m behind-left of the truck |
| C2 | (97, -40) | north | 24b-25 stop 2, the SNIFF | kids frozen at (93.8, -36.5); the scoop hovers inches from Daniel's glasses |
| C3 | (97, -62) | north | 26-34 | the kids frozen against the truck's LEFT side by the plug (the plug at world-local ~(95.3, 1.16, -60.6): truck yaw +PI/2 = facing north), then the truck rolls ~2-3 m north while it folds (32: two feet from Daniel's face), the cone lands ~(96, -65); golden hour 33-34 here |
| G1 | (6.5, 2.0) | east | 35-36 golden hour | the NEW truck by our hopscotch, a line of kids on the north walk x 2 .. 10 |

- **The chase route (23)**: from P5 the truck drives off east; the kids run east along the north walk from (64.5, -5.3) to
  (73.5, -6.0) -> **vault FENCE A** at (75, -7.3) (fence 1.25: a hand on the top rail, legs swung over: SET.mantle / leap) ->
  diagonally across the corner yard (75, -9) -> (79.5, -12.5) **through the sprinkler** (the arcs sweep over them; Mia's wagon
  bumps over the hose) -> (86.5, -15.5) -> **vault FENCE B** at (88, -16) -> the Maple west walk (89.7, -16) -> into the road
  toward C1. ~30 m; at a sprint ~7 m/s ~4.5 s of montage (line 23 is 3.4 s on the placeholder: 3 cuts: vault A, sprinkler,
  vault B). The wagon is LIFTED over each fence by Mia (both hands) and set down: never through the pickets.
- **Golden-hour ending spot**: lines 33-34 at C3 on Maple Ave (the cone on the road, the frost-tinted figures tumbling out
  between the kids, the low west sun behind the houses at x 80 throws long shadows across the road); lines 35-37a back on Main
  Street at G1 / our hopscotch (the sun low down the street from the west: everyone backlit-warm from frame left when the
  camera looks north); 37b fdark extreme close-up of a cherry (the old truck's Cherry node reused, alone in black).
- Interiors (lit froom): LIVING ROOM `MAP.Living18` (300, 0, -400) (rooms18.js: TV + socket on the front wall z +6.5, couch at
  z -0.6); KITCHEN (sets part) at (330, 0, -400) (cw_kitchen_room as #13 + tile floor: toaster + blender + sockets on the
  counter wall); BATHROOM (sets part) at (360, 0, -400); SCHOOL HALLWAY trophy shelf (sets part) at (400, 0, -400). Use names
  `MAP.Kitchen18 / Bath18 / School18` (NOT `MAP.Kitchen`: cast17's SET.gy reads MAP.Kitchen + MAP.KitchenFloor), register every
  floor with `SET.addFloor` (after `G.updateMatrixWorld(true)`: the floors are measured in world space).

## 2. Per line

`W(i,'w')` = the word's start. "push" = slow push-in; "crash" = a 0.18-0.25 s crash-in / snap zoom (fov 85 -> ~62 or a dolly 40 %
nearer, ease-out); "settle" = the music-cut beat above. Faces: cast17 names ('huge' = frozen wide eyes).

| # | (ph. start) | action + R6 poses | camera (keys) | look |
|---|---|---|---|---|
| 0 | 0.1 | HOOK, ALREADY MID-ACTION at frame 0: the truck PARKED at P0, eyes lit, the cherry spinning, the red circle sweeping along the north walk; the street FROZEN: a man watering his lawn (the hose stream still running: the stream is outside the light), a jogger mid-stride, two kids mid-hop, a cat mid-step, Daniel + Mia far left on the walk. The circle passes over a frozen kid. (No title: OFF.) | frame 0: low wide from the north walk at (-34, 1.2, -6) toward the truck: truck mid-right, circle in the lower third, frozen people readable (design still 08 composition, lower and nearer the circle); already pushing in; on `W(0,'freeze')` a snap 10 % in; on `W(0,'move')` the circle swings toward the lens; `W(0,'takes')` crash onto the scoop head lifting | fday |
| 1 | 5.2 | FLASHBACK P1: the paperboy on his bike at the south kerb, a neighbour waves from a porch, he waves back INSIDE the circle; scoop shadow, SHHK on `W(1,'waved')`+0.4; cut on `W(1,'All')`: his RED CAP in a sprinkles puddle beside the bike on its kickstand | wide 3/4 from the road (paperboy 20 % of frame), arm drops in from frame top; cut to a low close on the cap + bike (the cap readable: hero), slow push; `W(1,'sprinkles')` tilt down onto the puddle, sprinkles still falling | fday (warmer grade for the flashback) |
| 2 | 8.8 | P2 hero from LOW: the cone, the cherry spinning on `W(2,'spins')`, the 3-joint arm UNFOLDING; a pigeon in the circle hops / takes off on `W(2,'moving')`: SCOOP (SFX only, no spoken scoop) on `W(2,'scooped')`, a puff of sprinkles | low angle at the front-left wheel (design still 07), tilt up the cone on `W(2,'cherry')`; whip to the pigeon on `W(2,'Anything')`; crash on `W(2,'scooped')` | fday |
| 3 | 12.4 | PLANT, the hero close-up (by 0:15): the brass horn -> the coiled cable -> the big YELLOW PLUG in its socket; hold 1 s on the plug | crane DOWN the left side from the horn (rear corner) along the cable to the plug (design still 03 framing, nearer: plug 25 % of frame), arrive on `W(3,'Plugged')`, hold + 4 % push to `W(3,'side')`+1.0 | fday |
| 4 | 14.9 | PLANT: the truck DRIVING east past our street (jingle), slows, PARKS at P0 (bounce), only THEN the music cuts on `W(4,'parks')` | tracking shot alongside from the north walk, matching speed (camera moves with it), then the truck brakes and the camera STOPS (the settle beat) on `W(4,'parks')`, push on `W(4,'Always')` | fday |
| 5 | 18.7 | gags in the silence: a jogger frozen on ONE LEG (arms pumping-frozen, slight wobble: OUTSIDE the light at the circle's edge); cut on `W(5,'Grandma')`: Grandma on her porch mid-sneeze (head back, eyes squeezed, face going red, eyes watering) | 2 sub-shots: jogger full body 3/4 with the circle edge in frame; Grandma waist-up from the walk, slow push | fday |
| 6 | 21.3 | bathroom: Dad frozen razor mid-cheek, foam on one side; cut on `W(6,'Half')`: breakfast table, Dad with half a beard, Mom + kids staring | mirror-side view of Dad (eyes upper third), drift; breakfast: wide over the table, push to Dad | froom |
| 7 | 23.4 | school hallway: the trophy shelf, tiny frozen statues on top, plaques "BEST STATUE"; cut on `W(7,'Our#1')` (2nd "Our"): the dog clicks his seatbelt (collar -> doghouse buckle) on our lawn | lateral track along the shelf (plaques readable); dog: low at dog height, the click on `W(7,'seatbelt')` | froom / fday |
| 8 | 26.1 | kitchen: Daniel (glasses, blue hoodie) waves at the lens on `W(8,"I'm")`; Mia walks past grinning and yanks the toaster plug on `W(8,'unplugs')` (the toast pops dead); insert: from the curb at P2, Mia stares wide-eyed at the truck's yellow plug, Daniel pulls her back by the collar (visual only) | Daniel medium-wide (face 25 %), Mia crosses frame; crash on the plug in her fist; insert: over Mia's shoulder to the plug across the road | froom / fday |
| 9 | 28.5 | living room: Dad on the couch, last second of the game, arms up; the TV goes black (`SET.tvOn18(0)` on `W(9,'mid-game')`+0.3); Mia holds the plug up grinning (`SET.livPlug.pull(1, hand)`); Dad AND Mom shout | TV-side reverse onto Dad on the couch; cut on `W(9,'MIA')`: wide with Mia by the socket in the foreground (design still 04 angle), crash on `W(9,'PLUG')` | froom |
| 10 | 31.1 | kitchen: Mom at the blender, Mia yanks the cord, the lid pops, pink smoothie sprays the ceiling (splat) and drips on Mom; everyone shouts | medium on the blender, whip UP to the ceiling on `W(10,'ceiling')`, crash on `W(10,'PLUG')` onto Mia's grin | froom |
| 11 | 34.2 | P2: Mia on hopscotch square 7 on ONE foot (arms out), Daniel beside her on the walk; behind them the truck pulls up and PARKS (bounce) on `W(11,'parked')` | wide from the north walk west of the hopscotch (design still 00 angle, lower): Mia 25 %, the truck arriving across the road behind; settle on `W(11,'parked')` | fday |
| 12 | 37.2 | silence on `W(12,'stopped')` (settle beat); Mia WOBBLES (arms windmill, pigtails bounce) on `W(12,'wobbled')`; the red circle swings across the north lane toward her on `W(12,'swung')`, the arm unfolds, its shadow grows; she TIPS onto Daniel's shoulder (his feet planted) on `W(12,'tipped')` and STOPS a frame before the circle reaches them on `W(12,'stopped#1')` | settle; push; whip with the circle; crash on the tip; final frame: both + the circle edge 0.3 m from Mia's foot | fday |
| 13 | 41.8 | the circle slides over both (faces lit red, total stillness) and away on `W(13,'swept')`; the jingle returns on `W(13,'music')`, both exhale, shoulders drop on `W(13,'breathed')` | low 2-shot (faces 30 %) as the red slides over; on 'music' the camera starts moving again (bright) | fday |
| 14 | 45.0 | P3 (show the PARK on `W(14,'Next')`); silence; POV through Daniel's glasses: a giant blurry bee LANDS on the lens and sits still (wings folded) on `W(14,'sat')`; everything goes red on `W(14,'hit')` | park beat wide; POV: the glasses frame (in-world) in front of the lens, bee macro; red flood | fday |
| 15 | 47.9 | close on Daniel's eye behind the lens, watering (STATIC tear decal); the bee lifts off on `W(15,'flew')` INSIDE the light: SCOOP on `W(15,'SCOOP')`: the scoop head snaps shut an inch from his nose; sprinkles patter onto the glasses on `W(15,'inch')` | eye close-up (planned tight); crash out to a profile 2-shot (Daniel + scoop head) on SCOOP; push to his nose | fday |
| 16 | 51.4 | P4 (PARK on `W(16,'Next')`); Mia with an ice cream cone and a red balloon; the string slips on `W(16,'slipped')`; the balloon floats up into the light on `W(16,'floated')` | medium-wide Mia + truck behind; tilt up with the balloon | fday |
| 17 | 54.1 | SCOOP on `W(17,'SCOOP')` just above her pigtails: gone, sprinkles; close-up: Mia's lip trembles (micro tremble), eyes full, no sound | crash on SCOOP (scoop + Mia in frame); cut on `W(17,'Her')`: Mia close (planned tight), slow push | fday |
| 18 | 57.2 | P5 crosswalk: Dad mid-road with two heavy bags; the truck pulls up beside the crosswalk and PARKS on `W(18,'parked')`; silence | wide from the north-walk corner (design still 01 angle): Dad 20 %, the zebra, the truck arriving; settle | fday |
| 19 | 59.4 | an orange rolls out of a bag, bump bump across the stripes on `W(19,'rolled')`: SCOOP on `W(19,'SCOOP')`; the circle slides onto Dad and stays on `W(19,'settled')`; his arms tremble (growing) on `W(19,'shook')` | low on the stripes with the orange, crash on SCOOP; push on Dad, his arms | fday |
| 20 | 62.9 | Daniel + Mia frozen on the walk, eyes only moving on `W(20,'frozen')`; Dad's eyes slide to them on `W(20,'looked')`; a small soft smile on `W(20,'smiled')` | over the kids' shoulders to Dad in the red; reverse: Dad's face 30 %, slow push | fday |
| 21 | 66.2 | his arm drops on `W(21,'dropped')`; huge scoop shadow; SCOOP on `W(21,'SCOOP')`; wide: the empty crosswalk, one grocery bag standing on the stripes, a puddle of sprinkles on `W(21,'grocery')` | crash on the shadow; cut to a high wide of the crosswalk, push down | fday |
| 22 | 69.9 | the jingle returns bright (cruel) on `W(22,'jingle')`; the truck pulls away east on `W(22,'drove')`; Daniel and Mia alone on the curb, Mia's empty hands | wide from behind the kids, the truck receding (camera rising slowly); Mia's hands insert | fday |
| 23 | 72.7 | CHASE MONTAGE (route above): Daniel sprinting, Mia behind dragging the red wagon (the leftover bag in it); vault FENCE A on `W(23,'Over')`, through the sprinkler arcs on `W(23,'Through')` (design still 05 yard), vault FENCE B, Mia + wagon on `W(23,'Mia')` | 3 fast moving sub-shots: low tracking at the fence (kids mid-air over the pickets), a wide of the yard with the arcs, a dolly with Mia + wagon | fday |
| 24 | 76.4 | C1: the truck PARKS ahead on `W(24,'stop')`; silence; the kids freeze mid-sprint: Daniel on ONE foot (hopscotch callback) on `W(24,'foot')`; C2 cut on `W(24,"Mia's")`: Mia mid-stride, TONGUE OUT; the wagon still rolling... stops by itself just short of the circle | settle on the park; a side-on wide of the frozen sprint (both full body, the circle edge in frame); Mia medium; the wagon low, it stops 0.2 m from the red edge | fday |
| 25 | 79.8 | the scoop swings back and hovers, SNIFFING side to side inches from Daniel's glasses (big shadow on his face) on `W(25,'sniffed')`; the jingle on `W(25,'Music')`: the scoop retracts, the truck drives off; they run again on `W(25,'ran')` | profile 2-shot Daniel + scoop head (glasses readable: crash on `W(25,'glasses')`); release: camera moving again | fday |
| 26 | 82.5 | C3: the truck PARKS right beside them on `W(26,'Third')`; they are frozen against its LEFT side; Daniel's eyes slide down on `W(26,'hand')`: the yellow PLUG in its socket right next to Mia's frozen hand | settle; tilt down Daniel -> the plug + Mia's hand (crash on `W(26,'plug')`) | fday |
| 27 | 86.0 | close on Daniel's eyes, the red light reflected in his lenses; quick inserts on `W(27,'Because')`: the truck parking before every cut (reuse 4 / 11 / 18 frames); on `W(27,'only')`: the mental image (the truck driving with no music, everything frozen, only the truck moving: desaturated) | Daniel face 30 % (eyes upper third); inserts 0.4-0.6 s each; push on `W(27,'truck')` | fday |
| 28 | 90.3 | the jingle starts on `W(28,'jingle')`; the engine rumbles, the wheels start to turn on `W(28,'wheels')`, the truck begins to roll past them; Daniel whispers out of the corner of his mouth on `W(28,'Mia')` | low at the wheel turning; then a tight 2-shot Daniel + Mia with the truck side sliding past behind | fday |
| 29 | 93.4 | Mia's grin on `W(29,'grinned')`; she YANKS the plug out of the moving truck on `W(29,'Yanked')` (the cable whips loose) and FREEZES in the same frame, plug held up in her fist on `W(29,'froze')` | crash on the yank (plug + fist + cable whip); hold on the frozen statue (camera drifting, she does not move) | fday |
| 30 | 95.7 | hard silence on `W(30,'Silence')` while the truck still rolls; the cherry spins wildly, the circle sweeps the whole frozen street (kids, Grandma, jogger) on `W(30,'spun')`, then slides down and settles on the truck's own hood on `W(30,'landed')` | NO settle stop here (the truck is moving: the camera tracks with it - the one cut where the camera does NOT stop): high wide of Maple Ave with the sweeping circle; crash on the hood | fday |
| 31 | 99.3 | the arm stops mid-air; slowly TURNS (creak) on `W(31,'turned')`, the scoop head "looks" down at its own roof; the headlight eyes go WIDE on `W(31,'own')` | low front: eyes + the head turning above (design still 07 angle); push on the eyes | fday |
| 32 | 101.5 | CRUNCH on `W(32,'CRUNCH')`: the arm curls back over the roof and scoops the truck cone-first; it folds like a lawn chair (cone in, roof down, sides in) on `W(32,'Folded')`, two feet from Daniel's frozen face, shrinking to one little cone that plops onto the road on `W(32,'cone')` | crash on CRUNCH (Daniel's profile foreground, the fold behind); follow the cone down to the road, push | fday |
| 33 | 105.2 | GOLDEN HOUR: the cone cracks open on `W(33,'cracked')`; frost-tinted figures tumble out, the tint fading: the pigeon flaps away, the bee buzzes off, the balloon floats up into Mia's hand, the orange rolls out, the paperboy sits up and puts his red cap back on (backwards) on `W(33,'cap')` | low wide at the cone; whip pans with each name word (`pigeon`, `bee`, `balloon`, `paperboy`) | fgold |
| 34 | 109.6 | Dad tumbles out last, lands in Mia's wagon still holding the other bag, frost in his eyebrows on `W(34,'Frost')`; Mia hugs him on `W(34,'hugged')`; Dad stays stiff, whispers from the corner of his mouth, eyes darting on `W(34,'Is')` | medium Dad in the wagon (face 30 %), push in on the whisper | fgold |
| 35 | 113.4 | later, Main Street at G1: the NEW pastel truck (no arm, no cherry light) giving out free cones to a line of kids on `W(35,'free')`; Dad in the driver's seat, white cap + pink apron on `W(35,'Dad')`; Mia in the passenger seat with a big red music KNOB on `W(35,'Mia')` | wide of the line + truck (sun low behind), then a 2-shot through the windshield / serving window | fgold |
| 36 | 117.6 | Mia turns the knob off with a grin on `W(36,'stops')`; Dad freezes mid-lick, ice cream on his nose on `W(36,'freeze')`; Mia giggles, Daniel facepalms, smiling | the settle beat as a GAG (the 0.3 s stop + push on frozen Dad), then Daniel's facepalm wide | fgold |
| 37 | 120.1 | Daniel faces the lens on the walk by the hopscotch, the jingle soft; HARD cut to dead silence on `W(37,'stops')`: 1.5 s extreme close-up of a red cherry light in darkness (fdark), the whispered "don't move." on `W(37,"don't")`; hold 0.5 s; end | Daniel medium (face 30 %, eyes upper third), slow push; the cherry: dead still for 0.3 s then an imperceptible push; the only fully dark frame of the film (by design: the luma floor does not apply to 37b) | fgold -> fdark |

## 3. Design proof (stills, 540 x 960, page errors 0)

`TEST=design18 STILLS=<dir> SHOTS=0,1,2,3,4,5,6,7,8 FRAC=0.5 node src/render.js stills 540 960` (`web/test/design18.js`: builds
street18 + frosty18 + rooms18 at test time (sets.js untouched) and replaces lines 0-8 with fixed lenses). Final set:
`/tmp/claude-0/s/949951425115/scratchpad/s18frost/design/final/` (shot00..08 + contact.jpg; passes p1..p4 before it). Mean luma:
0 153.9, 1 147.1, 2 159.2, 3 146.8, 4 143.2, 5 146.4, 6 129.4, 7 162.5, 8 148.8 (all >= 80).

- (a) 0: the north walk in front of our house: the chalk hopscotch 1-8 with the star on 7, Mia on square 7, Daniel, pastel
  houses, fences, mailboxes, lamps. 1: the zebra crosswalk, Dad mid-crossing, the truck at P5 before the stripes, pastel row.
- (b) 2: the truck parked at P2, the arm reaching over the north lane, the red beam + the red CIRCLE on the sidewalk by the
  hopscotch, frozen kids. 3: the truck's street side: MR. FROSTY lettering, the brass horn on the rear corner, the coiled cable,
  the yellow PLUG in its socket, the arm unfolded. 7: low hero front: the smiling grille, the headlight eyes, the cone + cherry,
  the circle on the road. 8: hook-style wide from the north walk: the parked truck, the circle on the walk with frozen extras.
  Car vs truck scale reads in 2 / 3 / 8 (truck ~1.6 x the car).
- (c) 4: the living room: the TV with the game on, the big wall socket + cord + plug left of the stand, Mia at it.
- (d) 5: the corner yard from Main Street: FENCE A in front, the sprinkler arcs, the swing + washline, the kids mid-yard,
  Maple Ave beyond. 6: the layout from above (Main Street, the crosswalk, the yard, Maple Ave, the truck at P5).

Known issues in the proofs (for the next parts): Mia still wears #17's dotted pajamas (cast); everyone stands in the default /
SET.freeze pose (no one-leg / mid-sprint poses yet: cast); the truck is the three.js block-out (GLB: truck part); the
characters' feet stand on the raised walk (gy 0.120 measured) but the road is not a registered floor (0.012 sink, invisible);
the sprinkler water is thin at 540 (fx may add mist); still 8's bench in the foreground and an extra at the frame edge are a
test-lens issue, not the set; captions sit over the test frames (test only).
