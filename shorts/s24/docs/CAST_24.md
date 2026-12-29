# CAST 24 "Get To The Bank": characters, looks and pose helpers

`web/story/cast24.js` extends cast23 (imported after it in `web/story/sets.js`, 4 lines: import, EXTRAS, `cast24(E)`, `castAfter24(E, t)`).
It keeps every cast12..23 fix and only adds to them. Assets come from `src/models/t24_cast.py` -> `assets/t24_cast.glb`, and the faces from
`src/faces_r24.py` -> `faces/r24_*.png` (+ `dg_` copies).

## Looks

| id | who | look |
|---|---|---|
| dan | Daniel | cast23 as is: glasses ALWAYS, DARK hair, blue hoodie, jeans, sneakers |
| mia | Mia (7) | cast23 yellow + pigtails; adds BIG PINK HEADPHONES (`SET.phones24('mia', on)`) and the red library book (`SET.book24`) |
| mom / dad | Mom / Dad | cast23 (green cardigan + brown bun / plaid + beard) |
| platt | Mr. Platt | av_crowd_03 base, narrowed (thin), grey suit, droopy tie (it renders OLIVE, not red), grey comb-over, white earbuds, key ring at the belt (`SET.keys24`) |
| half | half-haircut man | av_crowd_10: the right half of the head has hair, the left half a shaved stub shell in skin colour; a rigid white barber cape with blue stripes (`SET.cape24`) |
| dove | Mrs. Dove | av_crowd_06: lilac coat, plum shoes; (review 2) her own white bangs are hidden (they covered her eyes + glasses) and a modelled grey combed-back hair shell + coiled bun with a band and two pins (`dove_hair` in t24_cast.glb, worn key `dhair`) replaces them; two paper grocery bags (one with a banana) |

Heights (m): dan 1.95, mia 1.58, mom 2.33, dad 2.45, dove 2.05, platt 2.54, half 2.3.
Faces: r24 `bored`, `glare`, `pant`, `munch`, `hum`, `shove` (+ the earlier sets); `SET.face24(id, mood)`.

## Pose helpers

All of them are pure functions of time (no state between frames) and put feet on the ground (`o.gy` = the ground function; default `SET.gy`).
Hand targets are never inside a torso. `SET.reachX24(id, arm, X)` puts the arm END exactly on X when it is in reach (Gauss-Newton on the two
aim angles; the cast14 armSph centre is not the R6 pivot, which made reach2 miss by up to 13 cm). It keeps one IK branch
(|z| <= pi/2). cast24 also wraps `SET.reach2` once: when its refine lands on the twisted branch (the 2-3 rad frame-to-frame arm flips
qa22 found in the hand-in-hand run and the trip) the untwisted equivalent is kept if it reaches as close.
`SET.gyRay24(x, z[, yFrom])`: the raycast top of the static world (see the notes below).

- `SET.carry24(id, arm, kind, o)`, `SET.prop24(kind, P, Q, o)`, `SET.fly24(kind, P0, Q0, V, t, t0, o)`: props held / placed / ballistic (book flying at 20).
- `SET.run24(id, p0, ry, t, o)`: crowd / half-haircut man running downhill (cape rigid).
- `SET.runHand24(a, b, p0, ry, t, o)` (17): hand in hand, the bodies kept apart (gap = 2 x 0.407 x size + 0.3).
- `SET.doveSprint24(id, p0, ry, t, o)` (0): sprinting while dropping the bags (bags fall ballistically, then rest).
- `SET.flip24(id, A, seat, ry, u, t, o)`, `SET.ride24(id, seat, ry, t, o)`: Dove flipped onto the Ram's back (a cubic arc o.h = 3.4 m over the higher end, so she clears the head + horns) and clinging to it (`seat` = a ray hit on the back; fists in the wool outside her thighs). A must be OUTSIDE the Ram (in front of the horns), and u must run over >= 2.5 s: the arc is ~20 m and qa22's snap rule is 0.5 m per frame.
- `SET.ledgeSit24(id, top, ry, t, o)` (35): (review 2) a Roblox sit on the ledge (legs level out in front, the backs of the thighs on the rock), the left palm on the rock, the right fist brings the banana up under her chin ('munch'). Shoot it from her side / 3/4: from the front the legs hide the torso. `top` must be a point where the whole seat is ON the ledge top (the test view searches one: the ledge GLB has a lower slab near its origin).
- `SET.wipe24(id, D, t, o)` (6/29): the rag flat on the door under the palm (wiping face +3 mm), slow circles; `SET.rag24` = the rag simply held.
- `SET.wheel24(id, W, ang, t, o)` (21): both fists ON the rim of the wheel (lower rim, ±0.5 rad from the bottom), riding with it, hand over hand.
- `SET.paint24(id, D, t, o)` (36): the roller nap on the door going up and down, the handle tilted out and down toward him, the grip in his fist (the stance fixed from the stroke centre, the tilt solved each frame on one continuous root); 'hum'.
- `SET.gapArm24(id, G, dirIn, t, o)` (22): Dad's arm straight through the gap G, the hand `o.depth` past it.
- `SET.lookAround24(id, p, ry, t, o)` (22): Mom looking around (eased head yaw, clamped).
- `SET.haul24(id, A, B, t, o)` (0): townsfolk hauling the door shut, leaning back, fists on the door edge (o.dir = from the edge toward the hauler).
- `SET.stand24(id, p, ry, t, mood, o)`: moods, `o.fists` (30 decided), `o.pant` (23 panting).
- `SET.bang24(id, G, t, o)` (14): both palms banging on the window (palm on the glass +3 mm at contact).
- `SET.nook24(id, seat, ry, t, o)` (13): Mia in the nook reading, legs swinging, phones on. `SET.phonesOff24(id, t, t0, o)` (14): she pulls them off (eased 0.4 s).
- `SET.glare24(id, p, ry, t, o)` (11): Mia's glare. DEVIATION: a stiff-armed huff, not crossed arms (R6 arms crossed go through the torso).
- `SET.tripYank24(a, b, p0, ry, t, tTrip, tYank, o)` (20): she trips, he yanks her up by the hand.
- `SET.tumblePath24(P0, Ptop, t, t0, o)`, `SET.tumble24(id, P0, ry0, Ptop, t, t0, o)`: Mia shoved onto the boxes (31).
- `SET.shove24(a, b, t, t0, o)` (31): his arm ends flat ON the outer face of her near arm (4 mm) at the push (solved on her pose at t0 + 0.12 via `o.herAt`), then follow-through; `o.dir` = push direction.
- `SET.jumpYank24(id, p, ry, rope, t, t0, o)` (31): jump (the real air time for the height), the fist on the rope's side (o.arm overrides) closes on the rope latch at the top, pulls it down. Stand him in the middle of a step tread, not on an edge.
- `SET.cower24(id, p, ry, t, o)` (25/32): kneeling under the dropped canvas, arms straight up over the head, 'squeeze'; `o.planes` [{p, n, clr}] keep him clear of the canvas / door (two planes: centred in the pocket). The pocket is 1.46-1.63 m deep: face the canvas (ry 0) or the door; sideways he is 1.63 m wide (R6 4 studs) and does not fit.
- `SET.palmOn24`, `SET.snap24` / `SET.applySnap24` (pose snapshots for eased blends).

## Notes for the director / set

- `SET.gy` does NOT know the bank steps / platform (returns 0.02 there) and sits about 7 cm under the Main Street cobble mesh (every runner sank 7 cm in qa22). Pass `{ gy: SET.gyRay24 }` to the cast24 helpers (the test page replaces SET.gy by it, test only), or the world fixes SET.gy. Acts on the steps must pass `o.gy` (the test harness uses a raycast
  ground `gyB` over the Bank24 group's up faces). World-part issue, reported, not fixed here.
- The bank interior is open (no back walls / roof): a lens inside the bank sees sky. Shoot the door from outside.
- Crowd avatars `v19` and `drv` use av_crowd_10, the same base as `half`: do not put them in a shot with the half-haircut man.

## Test pages

`web/test/cast24t.js` (TEST=cast24t) + `web/test/cast24v.js` (views): 0-2, 26, 27 lineups; 3-7 head close-ups; 8 crowd; 9-28 one pose each
(see the comments in cast24v.js). View 29 (inside the bank) only shows sky (open interior) and is not used.

## qa22 status after review 2 (automatic model review; sheet docs/review24_1.jpg)

Review 2 (round 1-2) fixed, each checked by an in-page qa22 pass of the lines (every frame):
- 10/11 hand in hand + trip: the clasp is a fixed-seed Gauss-Newton solve from a seed pose (no branch flips); Mia goes INTO the trip
  from her run over 0.25 s. 12 Dove: the bags out at her sides (no bag through her); the fling starts from the carry pose; the stride
  change is eased. 13 flip: arc 4.8 m over the higher end (head no longer into the Ram); arms out to the sides.
- 15 ledge: new R6 sit (no float, no arm in torso). 19/29 Mom: arms hang + sway (no arms through her chest).
- 21 library: Daniel steps out from the window's wall base (no float); Mia's reading arms open until clear of her torso.
- 22 gap: Dad grounds only on the bank floor (never on the moving door) and stays behind the front wall; the gap point is where the
  door crosses the frame plane (gapArm err 0.34 -> 0.05).
- 23 shove: his soles settle on the tread under them and he steps back off her crate stack; her flail eases in/out; she lies and sits
  ON the crate top (the ray top, not boxTop()); the test view eases out of the shove.
- 28 jump: the stance ground is fixed per jump (no 0.8 m jumps at take-off / landing).
Full run after review 2 (TEST=cast24t LINES=0-31 STEP=0.0333): FLAGGED 28 (was 83), page errors 0; 13 of the 28 are line 31 (the
library-from-the-street view replaying view 21 over a longer line: the headphones taken off are carried with their on-head offset,
so the far cup passes through her head / torso / legs, and her seat reads as sunk 0.22 m while she holds them). Still open: Mia's free run arm 0.70-0.77 rad on 2-3 single frames (10), Daniel 5 cm
float/sink at the trip (11), the phonesOff arm path through her head at the end of line 21 (5 frames + a 1.2 rad snap), the crowd
view (8) runner overlap 0.30 for 13 frames, and some test lenses (13 old, 23, 24) that frame badly or sit inside geometry (test only).

## (older) qa22 status (TEST=cast24t LINES=0-28 STEP=0.0333) before review 2: NOT CLEAN

Last full run (scratch qa4): FLAGGED 83 (was 174 on the first run), page errors 0. Lineups (0-2, 26, 27), head close-ups, the wipe (16),
the wheel (17) and the paint (18) views are clean or nearly so; re-runs of lines 13-16 after the last fixes: 7 flags left. Still open:
- 10/11 hand in hand + trip: Mia's held arm flips 1-3 rad between frames (cast23 grabHand23 chain) and the two held arms overlap
  0.14-0.16 m for 3-4 frames at a time.
- 12 Dove's sprint: her arms through her torso/head 0.1 m while hugging the bags; one thrown bag passes through her for 7 frames.
- 13 flip: her raised arms clip the Ram for 9 frames early in the arc (A must be further from the Ram / arms lower); 14: one arm flip.
- 15 ledge: the banana arm 0.07-0.1 m into her head/torso.
- 21 library: Daniel floats 0.43 m (his toes over the wall base under the window: SET.gyRay24 lifts him); Mia's reading arms
  through her torso 0.13 m in the nook.
- 23 shove: Daniel 0.28 m float (stance on a step edge), his arms into his torso in the follow-through, Mia lying/sitting 0.17 m
  above the box pile; 24 cower: 0.56 m float + the test lens inside the canvas pocket; 25 pant: the two arms overlap 0.09 m.
- 28 jump: body position jumps 0.6-0.8 m per frame at take-off/landing; the crowd view (8) has one 13-frame runner overlap.
