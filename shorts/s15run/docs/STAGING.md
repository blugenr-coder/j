# #15 "Never Stop Running" - STAGING (design part, 2026-12-23)

The motion model, the geography, and per line: action, R6 poses, camera idea. (#14's STAGING.md is kept as `STAGING_14_ref.md`.)
Camera grammar = #12 / #13 (docs/shotlist_12_ref.md, shotlist_14_ref.md): camera never still, eased snaps ~2 s, crash-ins on the
peak words (marked **CRASH**), fov 85, shots median ~2-2.3 s cut on sentence starts, eyes in the top 30-45 % of the frame
(captions on chests), named faces 15-35 % of the frame, one-word lower-case captions, cut thumps.

## 0. Design proof (seen, 0 page errors)
`TEST=design15 STILLS=<dir> SHOTS=0,1,2,3,4,5 FRAC=0.5 node src/render.js stills 540 960` (web/test/design15.js builds the m15
pieces itself and hides the setup stub; the story sets are untouched). Contact: `docs/design15/design15_proof.jpg`.
- (a) shot 0 / 5: the wheeled houses + runners for scale (luma 118 / 110). Houses ride their four wheels on the hill, wheels turn.
  The pushers stand at their bars, but their pose reads as a crouch and the hand contact is not verified.
- (b) shot 1: the red cloud behind the running town, wide from ahead (luma 89). It reads huge and volumetric.
- (c) shot 2: inside, dark red murk with motes, Daniel and a dark silhouette readable (luma 97). Dad is the stand-in for Grandpa.
- (d) shot 3: the end, blue sky, red snow falling on the stopped town (luma 137).
- (e) shot 4: the hook lens: the running town, the wheeled houses, the cloud towering, and Daniel + Mia small in the crowd (luma 90).
  The nearest lobes still look like smooth boulders (see ASSETS 4).

## 1. The motion model (`web/story/m15/motion15.js`, pure functions of t; key times from WORDS in build/timing.json)
**The road.** Centre line `X(u) = 20 sin(u/95) + 8 sin(u/41 + 1.3) - c`, `z = -u` (the town runs toward -Z; the cloud is behind
it toward +Z; the key light comes from the front, so faces running at a lens ahead of them are lit and the cloud's face is lit).
s = arc length (s 0 at u 0). Width RW 17: lane A (x -3.9, the roof-run lane) and lane B (x +4.4).
Height profile (u: h): rolling hills (0: 0, 45: 4.5, 95: -0.5, 145: 5.5, 195: 1), the VALLEY FLOOR (232: -1.5, 244: -1.2), THE
STEEPEST HILL (262: 4.5, 285: 13, 312: 21.5, slope up to 0.37 = 20 deg), easing (338: 26), THE CREST MEADOW (362: 28, 385: 28.6).
The land outside the corridor rises into hills (`ground(x, z)`), so the road always runs along a valley or a shoulder.

**The town.** `sTown(t)` = the centre of house A1 (Dad's). `vTown`: 5.5 u/s; a spurt to 6.6 on line 3 "Then we run faster", back
by the end of line 4; from `'steepest' - 1.6 s` it slows to the 1.6 u/s crawl by line 14 'My'; after "STOP!" + 0.2 s Dad digs in,
and it is 0 on line 34 'stopped' (108.3 s) and stays 0. Tabulated at 1/240 s (deterministic).

| t | event | sTown | A1 y | slope | A3 (last house) | cloud front |
|---|---|---|---|---|---|---|
| 0 | hook | 0 | 0 | 0.04 | -23.8 | -52 |
| 15.1 | "run faster" | 83 | 0.3 | -0.12 | 59 | 31 |
| 47.7 | onto the hill (front already climbing) | 267 | 5.0 | 0.35 | 243 | 215 |
| 52.2 | 'rock': Daniel trips (at sTown - 20 = 262, slope 0.3) | 283 | 10.4 | 0.37 | 259 | 231 |
| 55.4 | Mia rolls into the cloud | 288 | 12.1 | 0.34 | 264 | 236 |
| 64.1 | Daniel runs in | 302 | 16.5 | 0.32 | 278 | 250 |
| 80 | inside, mid-dialogue | 327 | 22.9 | 0.19 | 303 | 275 |
| 95.3 | Daniel runs out | 352 | 26.4 | 0.11 | 328 | 300 |
| 100.3 | 'climbed' the last house | 360 | 27.1 | 0.08 | 336 | 308 |
| 108.3 | 'stopped': the town stands | 370.5 | 27.8 | 0.06 | 346.7 | 318.5 |

**Formation** (`FORM`, offsets o along the road from sTown, x across). A1 0 / -3.9 (Dad at the LONG bar), B1 -5.5 / +4.4,
A2 -12.6 / -3.9, B2 -17.5 / +4.4, A3 -23.8 / -3.9 (THE LAST HOUSE), the baker's cart -26.5 / +4.6, runners from +7 (the leaders) to
-34 (the tail: the kids drop back here on the hill). Houses behind A1 brake a beat later (`bunch(t, lag)`: lag 0.35-1.0 s, they
close up by 0.6-1.6 u, never touching: gaps are 3 u). House footprint 7.6 x 7.0, deck 1.45, roof ridge ~6.6, push bar 1.25 (Dad 2.5).

**The cloud.** Front `sCloud(t) = sTown(t) + FORM.tail - GAP` with GAP 18: 52 u behind A1, a FIXED gap, uphill too (it is their
own dust: it keeps their pace exactly; never show it gaining or falling back). It stops when they stop. `sinkK(t)`: 0 until
line 36 'Slowly', 1 at 'blue' + 0.4 (lobes sink into the ground + dissolve). `snowK(t)`: from 'fell' - 0.4 to ~'blue' + 11 s.

**Mia's fall.** Daniel carries Mia piggyback beside A2 / A3 (sTown - 20, x -1). 'rock' (52.2): his foot hits the rock (placed on
the road at that s); 'flew' (52.8): she flies 3 u back-left; 'off' + 0.25 (53.3): lands at ~259 and TUMBLES down the slope
(SET.tumble, rolling about the lateral axis, ~10 u/s, bouncing) into the base dust of the cloud at 'cloud' + 0.15 (55.4, s ~236).
Daniel falls on his hands at ~263, gets up facing back down the hill on "MIA!" (56.2).

**Lines 17-19.** Daniel stays at ~263 (frozen, then looking up the hill at the backs of the town). The town crawls away (+1.6 u/s,
everyone faces uphill: "Nobody turned around"); the cloud front creeps up toward him at the same 1.6 u/s (250 by 64.1). 'turned'
(62.6): he turns to face the cloud. 'town' (64.1): he runs DOWN at 8 u/s and is swallowed at ~250 by 'in' (65.3).

**Inside (lines 20-29).** Everything inside is anchored to the moving cloud front: Daniel at `sCloud(t) - 6` (they walk uphill
at the cloud's 1.6 u/s: a slow walk, Grandpa's limp pace: he has lived inside walking with the town's dust). Grandpa comes out of
the red from `sCloud - 14` toward Daniel between 'dark' (75.0) and 'Grandpa' (78.1), Mia's hand in his. Dialogue 79-95: the three
walk side by side (walk clip, Grandpa's limp: stick on the left foot's beat).

**Out and up (30-33).** 'out' (95.3): Daniel sprints (7.6 u/s) from sCloud - 6 out through the base dust, up the hill, reaches A3's
back ladder at 'climbed' (100.3), climbs (0.8 s), 'ran' (101.7): runs the ridge of A3 (8 u), leaps the 3 u gap over A2's
pushers, runs A2's ridge, and on 'jumped' (103.6) leaps from A2's front eave forward over Dad's head, landing on 'front' (104.1)
in the slot between Dad's crossbar and A1's back wall; 'arms' (104.8): arms out, facing Dad, jogging backward with the house (it
still crawls at 1.6) until "STOP!" (105.6). Dad digs in; A1 is still on 'stopped' (108.3); the rest of the town by 'town' (109.9).

**After (35-41).** Nothing moves along the road again. The cloud sinks (36), red snow (36-38), the sky turns blue on 'blue'.
Grandpa and Mia walk up from the fallen cloud's place (~318) to the tail (~337) on line 40. Line 41: the crest meadow (s 360-400)
some time later, the houses on footings without wheels.

## 2. Per line
Faces: Dad never 'happy' / 'smile' before L40 'smiled'. Daniel always in glasses (red lenses until L39 'glasses').
| line | action | R6 poses | camera idea |
|---|---|---|---|
| 0 "In this town, we never stop running. Even our houses have wheels." | HOOK (5-6 s): the town pours toward the lens over the first rise, the cloud towering behind; on "wheels" a wheel rolls past the lens | runners (run, locked), pushers, Daniel + Mia in the crowd | low lens on the road ahead of the town, slow pull back as they come (**CRASH** "running" onto Daniel's face, glasses red), "wheels": a low side lens on A2's turning wheel |
| 1 "We eat running. We sleep running. The grown-ups push the houses." | three gags: a runner eating bread; a sleeper (closed eyes) running / a kid asleep in the hammock / grandma dozing in the rocker on A1's porch; pushers at a bar | holdBread, face closed, push pose | tracking side lenses, 1 per sentence, ~1 s each |
| 2 "Because behind us is a red cloud as big as the sky. And a monster lives inside." | reveal of the cloud: a tilt up the wall from the town to the crown | runners look back | from ahead, tilt up 60 deg over "as big as the sky"; **CRASH** "monster" into the dark folds of the wall |
| 3 "Sometimes, a dark shape creeps out at the edge of the cloud. Then we run faster." | the dark shape (Grandpa, silhouette + cloak + dark swirl, NO face) steps out of the base dust, the crowd screams, the spurt | shape: limp walk in silhouette; crowd: look back, scared, faster | long lens at the cloud edge (the shape small, dust swirling), cut to the crowd from ahead, speed felt (camera rushing with them) |
| 4 "The rule: never stop. Never turn back. If you stop, the cloud takes you." | rule beat: the crowd from above-front; "takes you": the cloud's base swallowing a dropped bucket / hat on the road | runners | high wide, push in; insert: the base dust rolls over a lost hat |
| 5 "I'm Daniel. My glasses are always red." | Daniel close, running, red-tinted lenses | run, face normal | tracking chest-up 3/4 front, face 20-30 %; "red": a slow push to the lenses |
| 6 "My little sister Mia always asks Dad, 'Why do we run?'" | NIGHT run: Mia beside Dad at A1's bar, looking up at him | Mia run + head up, Dad push | night 3/4 front of A1's bar, both faces, the lantern on the bumper glowing |
| 7 "Dad says, 'Grandma's grandma said run. So we run. That's the rule.'" | Dad answers without looking down; insert: the ancestors running (sepia) on "Grandma's grandma" | Dad push, talk | Dad close (15-25 %), then the sepia insert, back to Dad |
| 8 "Dad pushes the first house. He has never stopped. Not once." | day: A1 at the front of the town, Dad's back to the town, alone at the long bar | Dad push | wide from the side over the whole convoy, then a low lens at Dad's feet driving ("never stopped") |
| 9 "Last year, Grandpa's knee gave out. He fell behind. The cloud swallowed him." | FLASHBACK (warm desat): Grandpa running with a stick, the knee buckles, he limps, the town pulls away, the base dust swallows him (his face IS seen here: he is a known person, the reveal is that he is the SHAPE) | Grandpa limp, stumble; Dad looking back while pushing | the knee insert; wide from ahead: Grandpa getting smaller, the wall swallowing him |
| 10 "Grandpa's secret whistle: two short, one long. 'If you're lost, whistle this.'" | flashback close: Grandpa teaching Daniel the whistle (fingers to lips), little Daniel copying | whistle pose | two-shot, faces 20 %, the "two short, one long" with three cuts |
| 11 "Dad hasn't smiled since." | present: Dad's tired face at the bar | face sad / worried | slow push on Dad's face (25-30 %) |
| 12 "Every night, the baker throws bread into the cloud. 'To keep the monster full.'" | NIGHT: the baker at the back of the town throwing loaves from his cart into the dark wall | baker throw (arm over), loaves arcing | low lens behind the baker, the loaf flying into the red-black wall lit by his lantern |
| 13 "Then came the steepest hill. Mia was riding piggyback." | the town climbs the steep slope, houses tilted; Daniel with Mia on his back | ridePiggy, run uphill (slower), pushers straining | wide from the side to read the slope (20 deg), then Daniel + Mia 3/4 front |
| 14 "My foot hit a rock. Mia flew off." | the trip | foot insert on the rock; Daniel falls on his hands; Mia airborne | low insert on the foot + rock, then a side lens: Mia leaving his back |
| 15 "She rolled down the hill. Right into the cloud." | Mia tumbles down the slope into the base dust | SET.tumble | high lens down the hill: Mia small rolling toward the wall; the dust closes over her on "cloud" |
| 16 "MIA!" | Daniel on his knees, shouting down the hill | yell (yellUp), face shock / scream | **CRASH** on "MIA" into his face (the lenses red) |
| 17 "Nobody stopped. Nobody turned around. Because that's the rule." | the town's backs crawling up the hill; Daniel alone between the town and the cloud | crowd run uphill (no one looks back) | from behind Daniel: the backs; then a reverse: the wall coming |
| 18 "So I did the one thing you never do. I turned around." | Daniel turns from the town to face the cloud | slow turn, face brave | **CRASH** "turned around": the lens swings round with him to the wall |
| 19 "The town screamed as I ran in." | runners at the tail look back, scream; Daniel runs into the base dust | crowd face scream, Daniel run downhill | crowd lens on "screamed", then from behind Daniel as the dust swallows him |
| 20 "Inside, it was dark. Thundering. I couldn't see a thing." | the murk; Daniel groping; thunder flickers | walk slow, arms forward | inside lens close, motes, flashes on "thundering" |
| 21 "So I whistled. Two short. One long." | the whistle | whistle pose | close on Daniel, three cuts with the beats |
| 22 "And something whistled back." | Daniel freezes, listens | head turn | push in, his face |
| 23 "Out of the red came the dark shape. Limping on a stick. Holding Mia's hand." | the shape emerges in silhouette (face NOT readable), the stick, then Mia's hand in his | limp walk (silhouette), Mia walk | long lens: the shape grows out of the murk; insert: stick; insert: the two hands |
| 24 "Grandpa." | the reveal: the silhouette lifts, a thunder flash lights his face: white hair, beard, tired smile | Grandpa face happy / tired | **CRASH** "Grandpa" onto his face (25-30 %) |
| 25 "He'd caught the baker's bread every night. That's how he survived." | insert: a loaf flying out of the red into his hands; the bread bag on his shoulder | catch pose | the catch insert, then Grandpa with the bag |
| 26 "'No monster, Danny,' he rasped. 'Just me.'" | Grandpa kneels to Daniel | kneel, talk | two-shot, both faces |
| 27 "'I lost my voice in there. And nobody hears a whistle over a running town.'" | Grandpa touches his throat; the thunder of the feet above | talk, hand to throat | Grandpa close, then a lens up toward the rumbling murk |
| 28 "'Every time I limped out, you screamed and ran faster.'" | flash: the line-3 shot again, now we know it is him | (reuse L3's staging) | the L3 lens matched, then back to Grandpa's sad face |
| 29 "'Go,' he said. 'You're faster. Make them stop. We'll be right behind you.'" | Grandpa sends Daniel, Mia holding his hand | point, wave | Grandpa + Mia two-shot, Daniel exits frame |
| 30 "I ran out and up the hill." | Daniel bursts out of the base dust into daylight, sprints uphill | run 7.6 u/s | from ahead low, the wall behind him |
| 31 "The town was still pushing the houses uphill. Slowly." | the convoy crawling, pushers straining | push pose heavy, slow | wide from behind the tail up the slope, Daniel small coming up |
| 32 "So I climbed onto the last house and ran across the roofs to the front." | climb A3's ladder, run the ridges, leap over A2's pushers | climb, run on roof, leap | side tracking along the roofline, the gap leap from below |
| 33 "I jumped down in front of Dad, arms out. 'STOP!'" | the leap over Dad, landing in the bar slot, arms out | jump, land, arms out (handsUp), yell | low lens behind Daniel facing Dad; **CRASH** "STOP" |
| 34 "For the first time in his life... Dad stopped. And so did the whole town." | Dad's feet stop; the wheels stop; the whole town stops behind him (bunching) | Dad face shock, stand | insert: Dad's boots; insert: A1's wheel stopping; high wide: the whole town still |
| 35 "And the thunder went quiet. It was never thunder. It was our feet." | silence, everyone still; insert: feet in the dust | idle, look around | the quiet wide; low lens on the feet ("our feet") |
| 36 "Slowly, the cloud sank. It fell like red snow. And the sky turned blue." | the wall sinks, red snow falls, the sky blue | look up, wonder | wide from the town looking back: the wall sinking; close: snow on Daniel's glasses; tilt up to blue |
| 37 "Long ago, a real storm chased this town. It ended. But nobody stopped running." | flashback: the real storm (grey-blue thunderstorm) chasing the ancestors; it clears; they keep running | ancestors run | sepia / blue-grey grade, a wide; the storm clears behind them |
| 38 "Our running feet kicked up a new cloud. Our own dust." | insert: running feet kicking up red dust that rises and joins a wall | run (feet only) | very low lens at the feet, dust rising past the lens (the truth: shown only now) |
| 39 "That's why my glasses were always red." | Daniel wipes his glasses on his hoodie: the lenses go CLEAR on 'glasses' | wipe pose, face smile | close (30 %), the lens change readable |
| 40 "Then, up the hill, came Grandpa and Mia. Dad fell to his knees. And he smiled." | Grandpa + Mia walk up; Dad drops to his knees; Dad smiles | walk, kneel, face happy (first time) | from the town down the hill: the two coming; Dad kneeling; **CRASH** "smiled" on Dad's face |
| 41 "Now our houses don't have wheels. In this town, we still run. But only toward each other." | the crest meadow later: houses on footings, gardens; people running TOWARD each other and hugging (Dad + Grandpa, Daniel + Mia) | run short distances, hug (SET.hug) | wide of the settled village, then the hugs, end on the family |

## 3. Rules for whoever stages
- Never show the dust truth before L35-38: no shot before L35 may show feet kicking up red dust that clearly joins the wall
  (the verges are dusted, that is fine), and the cloud never visibly gains or falls behind.
- Grandpa's face is never readable in the cloud before L24 (silhouette + cloak + dark veil; keep him > 8 u in the murk).
- The camera never enters a lobe from outside except the scripted run-in (L19); inside shots hide the lobes (`hide: true`).
- Every lens: mean luma >= 65 (the proofs: 89-137), no camera under the terrain (`P.y >= ground + 1.2`), runners within 3.5 u of
  the lens hidden (`CV.update(t, { cam })`).
- WORLD part (web/story/m15/world15.js, 2026-12-23): the houses are world15 HOUSES15 (six; convoy15 uses them when buildWorld15
  ran first: `ST.W15`). Lane A unchanged (A1 0, A2 -12.6, A3 -23.8 at x -3.9); lane B is B1 -1.5, B2 -12.5, B3 -23.5 (the bakery)
  at x +4.6, the bread cart CART15 at o -32 / x +4.6 (the baker is the last of the town). Wheel lines (ruts in road15): x -7.82,
  0.02 (lane A), 0.68, 8.52 (lane B): between the lanes there is NO free strip (0.28 between the inner tyres): nobody runs at
  x -0.4..0.9 beside a house. KNOWN CONFLICT for the acts: the Mia-fall slot "sTown - 20, x -1" lies inside lane A at A3's front
  bumper (A3 spans o -27.8..-19.6, x -7.8..0); use the left road edge (x -9.4, where W.rock is by default) or the gap behind
  A3's pushers (o -30..-33), and W.placeRock(s, x) to put the rock under his foot.
- Roof run: A3 / A2 have a ladder at the back wall (W.ladder(id): foot / top in the house frame) and a crawl board along the
  ridge (house.ridge { z0, z1, y0, y1 }); feet on W.roofPoint(id, t, lz, lx) (the raycast roof height field).
- Line 41: W.update(t, { settled: 1 }) (houses on footings along the crest street u 378-408, nothing on wheels).
