# #20 "I Was Too Big For The Door" - ASSETS (design part, 2026-12-26)

Every set, prop and character per line: which library asset provides it, and what is NEW (and which part builds it). Standing
rules: every new thing is a real modelled asset (bpy `src/models/t20_*.py` -> `assets/t20_*.glb`, or careful detailed three.js),
never bare primitives; textured ground everywhere (cobbles / grass / concrete / wood, never flat colour); NO UI but the one-word
lower-case captions. In-world set text is fine: the carving, the WELCOME mat, banners, the marker door on Daniel's forehead.
#19's ASSETS is `docs/ASSETS_19_ref.md`; the story is `docs/SCRIPT.md` (THE WORDS DO NOT CHANGE); staging `docs/STAGING.md`.

Status keys: **DONE** = built by the design part and proven in an engine still; **BLOCK** = block-in at the final size +
coordinates with its API, finished / animated by the named part; **NEW** = still to build; **LIB** = existing library asset.

Scale (measured in the design stills, `VIEW` lines of the log): Daniel 2.23 tall (an R6 kid ~5 studs), Mia 1.72, Dad 2.72, crowd kids ~2.2. Houses x 1.3: a 2-storey roof 8.13
(parapet 8.8), 3-storey 11.9. **Stomper 25.9 m** (2.9 x a 2-storey house to the parapet). **Giant Daniel x 25 = 56.0 m**
(his head 30 m over a Stomper's). Old Door crown 3.92 over the cobbles (5.7 m portal); New Door = x 2.

## 1. Built by the design part (this pass)

Code: `web/story/m20/square20.js` (the square, the Door, the wall, the ridge, the moon, the Stomper block-outs, the night lights,
the Door light), `web/story/m20/roles20.js` (the four role bodies); models `src/models/t20_door.py`, `t20_stomper.py`,
`t20_town.py`, design preview tool `t20_preview.py` (Cycles CPU, not used by the film); proof `web/test/design20.js`; looks
tuned in `web/story/sets.js` (fday / fnight / fsun fog + the fday key from the south-east). Stills
`/tmp/claude-0/s/949951425115/scratchpad/s20door/design/final/` (shot00..11 + contact.jpg; passes p1..p7 before it;
Blender previews in `.../design/pv/`).

**Not wired into sets.js build() yet** (integration = the sets part): `import { square20 } from './m20/square20.js'; import
{ roles20 } from './m20/roles20.js';` at the top of sets.js; in cast() (after the cast, so `SET.addFloor` exists) call
`square20(E, ST); roles20(E);` (the modules load their own GLBs with a top-level await: `T20_OWN`); in reset() per frame:
`SET.night20(0); SET.doorState20({}); SET.doorLight20(0); SET.marks20(<night key>); SET.moon20(<phase>); SET.ridgeNight20(night ?
0.5 : 1); SET.role20(id, null)` for every role kid not in the shot; then remove the STUB set + `stub.js`.

| asset | file | status | contract |
|---|---|---|---|
| THE SQUARE | `square20.js` `square20(E, ST)` | DONE (block-in at final coordinates) | town-local origin S0 = world (0, 0, -1500), `SET.sq(x, y, z)`, `MAP.Sq`; cobbles (`cobble_col.jpg`) x -26..26, z -26..26 at y 0.02, a dark sett border 0.8 wide + a sett ring round the fountain + a sett path Door -> fountain; grass (`grass_col.jpg`) all round to the hill ring; the south street + two side lanes (cobbles); every walkable surface registered (`SET.addFloor`, the Door step + roofs on top: `regTop`). `SET.S20 = { S0, L: LAYOUT20, HS, MARKS }`. |
| THE OLD DOOR | `t20_door.py` -> `assets/t20_old_door.glb` (12.8k tris) | DONE (model + states a-c, e as switches) | at (0, 0.02, -12), front +Z. Nodes: Step, Stone (ashlar piers), Carving (5 relief panels), Planks (vertical oak planks cut by the arch, iron straps; morph **'Bulge'**), Leak (emissive 'DoorLeak' strips in the gaps, same morph), Nail00..18 (round heads; extras `bulge`, `face`), Debris (Deb00..: copies of planks / straps, hidden), GiantTrace (emissive 'TraceGlow' tubes outlining an 11 m kid with glasses + crop-top hem on the panel-5 feet, hidden), empties Through, BonkTop, LightOut, Panel1..5. **`SET.doorState20({ bulge 0..1, leak (emissive), hot (white-hot oak emissive), gone: [nail indices] })`** (the props part animates: nail pop arcs, pulse curve, debris flight, the light column, GiantTrace reveal). |
| THE CARVING | part of the Door (Carving node) | DONE | lintel panels (left -> right): BRICK (square, arms crossed), STILT (long legs), STRETCH (wavy dotted arms), PUFF (round ball), FIFTH: two giant shoes toe-out with soles + cuffs, the legs running up through the top border to the cornice (cut off by the stone). Readable at 12 m (still 8) and at 6 m (still 1). |
| THE NEW DOOR | `assets/t20_new_door.glb` | DONE (model) | same model, fresh light wood + pale stone; `SET.newDoor20` placed x 2 at the Door spot, hidden (line 37: show it, hide `SET.door20`). |
| THE FOUNTAIN | `cw_fountain` (LIB #13) + a water disc | DONE | (0, 0.02, 7): basin r 4.6, rim 0.77, water 0.57 (`MAP.FountainWaterY`). Spout particles / splash = props part. |
| HOUSES (flat roofs, pastel) | `t20_town.py` -> `t20_house_a` (2 st, balcony), `t20_house_b` (3 st, roof tank), `t20_house_c` (2 st shop, striped awning, blank board) | DONE | x 1.3; materials 'Wall' (recoloured from the #18 pastel palette), 'Roof', 'Trim', 'Window' (night glow via `E.setWindows`); empties RoofSpot, DoorSpot, BalconySpot. W row x -33 (faces +X), E row x 33 (faces -X), lots z -18, -6, 6, 18; S row z 34 (faces -Z), x -24, -12, 12, 24; 10 backdrop houses behind. `SET.houses20`, `MAP.Roofs[]` (roof floors registered), `MAP.Balcony`. |
| THE FLATTENED HOUSE | `t20_town.py` -> `t20_flat_house` | DONE | (-33, 0, -18) (the W row's north lot), the mat toward the square: a 10.4 x 9.2 x 0.9 tar slab with a THREE-TOED footprint pressed 0.35 in (material 'Footprint'), pastel wall debris, the front door lying flat, window frames, splinters, the WELCOME coir mat (PIL texture, in-world text) at the front edge. `MAP.FlatHouse`, `MAP.WelcomeMat`. |
| THE TOWN WALL | `t20_wall_a` (intact), `t20_wall_b` (half rubble, stepped top, crack), `t20_wall_gap` (a 1.15 m kid gap, empty KidSpot) | DONE | z -29, x -66..66: 22 runs of 6 m (pattern `abgbagbbgabgbgabbgbagb`), stone footing + red brick + coping (the Brick kids' skin matches). `MAP.WallGaps[]` (6 Brick-kid spots), `SET.walls20[]` (line 25: the props part swaps runs for flying pieces + rubble). |
| SANDBAGS + RUBBLE | `t20_sandbags` (15 separate bags Bag00..14), `t20_rubble` | DONE | 4 stacks at z -26.6 (`MAP.Sandbags[]`), 5 rubble piles. Line 21: the props part topples the bags of `MAP.Sandbags[1]` (x 9) onto Daniel. |
| THE MOUNTAIN RIDGE | `square20.js` (three.js heightfield) | DONE | `SET.ridgeY(x, z)` (town-local) = the height everything stands on: meadow 0 to z -70, the slope to the CREST at z ~ -280 (62-96 m, a saddle at x ~ 4), the back slope; vertex colours grass -> rock -> pale rock + the concrete texture; a back range (z -560, 110-170 m, haze blue); a ring of low wooded hills (r 300-460) E / S / W; pines on the lower slopes; far grass to the ring. `SET.ridgeNight20(k)` (0.5 under fnight). |
| THE MOON + PHASES | `square20.js` `SET.moon20(k, { day, az, el, scale })` | DONE | the engine's moon disc (`E.moon`) x 2.1 with a drawn phase texture: k = lit fraction, waxing (lit on the right): 0.5 half / 0.75 three-quarter / 1 full; `{ day: true }` = the pale day moon (morning). Placed 17.5 deg W of north, 30 deg up (clears the crest from the meadow); the night key light follows it. |
| STOMPER MARKS | `square20.js` `MARKS20` + `SET.marks20(key, { t, glow })` | DONE (static marks) | hook / day1 / night1 / day2 / night2 / night3 / morning (STAGING section 3): feet on `SET.ridgeY`, cracks glow 0.35 by day, 1.0 at night. |
| NIGHT LIGHT | `SET.night20(k)` | DONE | 9 warm point lights at the lamp heads round the square (faces lit; `E.setWindows` glow is the engine's). |
| THE DOOR LIGHT | `SET.doorLight20(k, aim)` | DONE (light + sightline) | a shadow-casting SpotLight low at the Door front (y 0.75) aimed along Daniel's run (line 28: k 170, aim the south-row fronts (13, 6, 29.5)). |
| THE STOMPER | `t20_stomper.py` -> `assets/t20_stomper.glb` (23.8k tris) | BLOCK (model DONE + a block-out pose; the threat part animates) | 25.9 m: lumpy rock blocks, orange emissive cracks ('StompRock', 'StompFace': the zig-zag mouth + 2 eye cracks), three-toed feet (5.6 x 7.6 = the flattened-house print). Joints: Hips > LegL/R > FootL/R; Hips > Torso > Head; Torso > ArmL/R > ForeL/R > HandL/R (ThumbL/R) > GripL/R (finger block; rotation z 0 = closed fist, the cavity `CavityL/R` holds Kyle) (see the file header). `SET.stompers20[0..4]` (5 instances), `SET.stomperPose20(s, { p, yaw, walk, reach, crouch, scale })`, `SET.stomperGlow20(k)`. |
| THE FOUR ROLE BODIES | `roles20.js` `SET.role20(id, kind, o)` | DONE (look) / BLOCK (power anims: act parts) | after `S()` and before `SET.groundFeet`, every frame. **brick**: a red brick canvas texture over torso / arms / legs (`o.crack` = the night-2 cracked version), the head + hair keep their face; **stilt**: green shirt + darker green legs, the leg joints stretched to `o.leg` m (default 8.4 = the hip at a roof); **stretch**: purple shirt, the arms replaced by 10-segment chains (purple / dark bands + a skin hand) of `o.ext` x the arm length (`o.extL` / `o.extR`); **puff**: yellow, the torso replaced by a ball `o.ball` x the torso height (2.5), head / arms / legs moved out onto it, `o.float` m up. The skins are TWIN meshes (cast19's per-frame `applyDress` re-sets every body part's map, so a swapped material would be overwritten). |

## 2. Library (LIB) used as is

| asset | use |
|---|---|
| `cw_fountain` (#13) | the fountain |
| `st_lamp_classic` | 12 lamp posts round the square + along the Door path (`SET.lamps20`) |
| `fs_lantern_string` | 2 bunting / lantern strings over the square (`SET.lanterns20`; hide them in the low / giant lenses) |
| `st_bench_park`, `st_planter` | square dressing |
| `nt_oak`, `nt_oak2`, `nt_pine_tall`, `nt_bush_round` | the meadow belt beyond the wall, the belts behind the rows, the ridge pines |
| `t15_wagon`, `t15_haybales` | the HAY CART (line 25) at (-16, 0, 16) (+ the hay load: props part) |
| room17 bedroom (`gd_upstairs` at `MAP.Bedroom` (300, 0, 300), m17/room17.js) | Daniel's bedroom (line 9) |
| `av2_daniel` (+ glasses), `av2_mom`, `av2_mia` (pigtails), `av2_dad` | cast (sets.js) |
| `av2_mayor` (assets/rbx) | the Mayor (cast part: the top hat + sash + mustache + belly) |
| crowd `av_crowd_*` (v0-v35) | Kyle = **v29** (av_crowd_14, red messy hair); role kids v28-v35; adults v0-v27 |

## 3. Per line (what is in frame and where it comes from)

| line | sets / props | characters | new (part) |
|---|---|---|---|
| 0 | square + Door (DONE), ridge, `marks20('hook')`, FULL moon | kid v30 through the Door -> BRICK; queue | the red flash (`SET.flash` + a red light: act); the Stomper crouch -> stand (threat) |
| 1 | flattened house + WELCOME mat (DONE); a Stomper foot insert | - | the foot-down insert (threat: the Stomper foot alone) |
| 2 | Door, queue | 4 kids -> brick / stilt / stretch / puff | 4 coloured flashes (act) |
| 3 | square | Brick v28 | a boulder (a `t20_rubble` block thrown: props) + gravel puff |
| 4 | W-row house z 6 | Stilt v33 (`o.leg` 8.4) | the stride over the roof (act) |
| 5 | E-row house a balcony (`MAP.Balcony`) | Stretch v34, a toddler (a small crowd kid x 0.6) | arm shoot ext 0 -> 50 (act) |
| 6 | W-row roof (`MAP.Roofs`) | Puff v35 + 3 little kids | balloon + float (act) |
| 7 | wall at night, `MAP.WallGaps` | Brick kids asleep (face 'closed') | a pigeon on a head (props: NEW, small bpy bird) |
| 8 | the carving | an old woman | - |
| 9 | the bedroom (LIB room17) + a STANDING MIRROR | Daniel, Mom | **NEW**: the standing mirror (a real `Reflector` like world18's bathroom mirror) + the BAGGY hoodie (cast) |
| 10 | square + bunting, the line | Kyle (v29) -> BRICK, Mia waving, crowd | Kyle's black T-shirt + spiky look (cast), gravel on the knuckle crack (props) |
| 11 | Door (`MAP.DoorBonk`) | Daniel | wood dust puff + glasses flying (props) |
| 12 | Door | Daniel (sleeves flapping: the BAGGY hoodie) | - |
| 13 | square | Kyle | - |
| 14 | square | crowd, the Mayor | **NEW**: the MOP (props, bpy) |
| 15 | square | a kid, Daniel | the marker + the forehead door decal 15-22 (cast) |
| 16 | wall night, a Stomper at the wall, HALF moon | Brick kids, Daniel (mop) | the reach-over-wall anim (threat) |
| 17 | fountain | a Puff girl, Daniel | the hood carry + SPLASH (act / props) |
| 18 | Door (nail pop) + fountain | Mayor | the nail prop + its arc (props) |
| 19 | Door bulging + leak (`doorState20`), `marks20('day2')` | Daniel mopping | bucket (props: NEW) |
| 20 | Door close | Daniel, a Stilt leg | hum glow on the hand (act) |
| 21 | wall, sandbags (`MAP.Sandbags[1]`), THREE-QUARTER moon, 2 Stompers at the wall | Brick kids cracking (`o.crack`), Daniel | the sandbag topple (props) |
| 22 | Door (3 nails fire, pulse) | Daniel (buried) | nails in flight + one stuck in a lamp post (props) |
| 23 | sandbags | Daniel (sleeves at the wrists, rig x 1.05) | (cast) |
| 24 | ridge, `marks20('night3')`, FULL moon | - | the walk down (threat) |
| 25 | wall shatter, hay cart | Bricks, Stilts, Stretches (knotted), a Puff popped | wall pieces flying (props), the knot (act) |
| 26 | Stomper in the square | Kyle in the fist (`CavityR`) | the grab + lift (threat) |
| 27 | fountain (crowd hiding) | crowd, Daniel running | - |
| 28 | Door WHITE-HOT + `doorLight20` | Daniel running | the shadow (light DONE: the act part stages it) |
| 29 | the carving from the fist | (Kyle POV) | the match-cut overlay of the feet (act) |
| 30 | the fist + the square | Kyle | the knuckle snap + throw arc (props) |
| 31 | Door EXPLODES (Debris), the light column | Daniel | the column (props: an additive emissive tube that bends, three.js) |
| 32 | square | Daniel 1x -> 25x | the hoodie swap baggy -> fit -> CROP TOP (cast) |
| 33 | square + ridge | giant Daniel, Kyle, a Stomper | the pinch + the throw + a dust plume beyond the crest (threat / props) |
| 34 | ridge | 4 Stompers | the look + run (threat) |
| 35 | where the wall was + the carving | giant Daniel | the GiantTrace reveal (props: TraceGlow intensity) |
| 36 | morning: the wall line, the pale full moon, `marks20('morning')` | giant Daniel sitting, Kyle on his shoulder | a tiny thermos (props: NEW) |
| 37 | the NEW door (`SET.newDoor20`) | Mia | the nail pop + PING (props) |

## 4. Still to build (other parts)

- **cast**: Kyle (v29) black T-shirt + spiky red hair + smirk; the Mayor dressing (top hat, sash, mustache, belly); Daniel's
  BAGGY / NORMAL / CROP-TOP hoodie + the forehead door decal + the line 23 x 1.05; Mom's apron + bun; role kids' faces.
- **threat**: the Stomper rig as pure functions of t (walk, reach-over-wall, stomp + shake, fist-grab, lift-to-mouth, swat,
  knot-tie, get-thrown, look + run), footsteps -> shake + dust; the crack pulse.
- **props**: the Door rig over time (nail pops with arcs, the heartbeat pulse, white-hot, debris flight, the bending light
  column, the GiantTrace reveal), the mop, bucket, marker, thermos, pigeon, flying wall pieces, the sandbag topple, gravel,
  splash, the knuckle throw.
- **sets**: the standing mirror in the bedroom (Reflector), bunting / banners for the birthday (line 10), the morning cleanup
  (rubble cleared, line 36-37), integration (section 1).

## 5. Design proof (real engine stills, 540x960, page errors 0)

`TEST=design20 STILLS=<dir> SHOTS=0,1,2,3,4,5,6,7,8,9,10,11 FRAC=0.5 node src/render.js stills 540 960`; final set in
`/tmp/claude-0/s/949951425115/scratchpad/s20door/design/final/` (contact.jpg labels each still with its mean luma).

| still | what it proves | look | luma |
|---|---|---|---|
| shot00 (a) | the square by day looking N: the Old Door + its carving readable, the wall, the ridge with 3 Stompers on the crest, Daniel + Mia | fday | 138 |
| shot01 | the carving close (line 8): four bodies + the fifth panel's two giant feet | fday | 140 |
| shot02 (b) | NIGHT 1: the wall, a Brick kid IN a gap, sandbags, a Stomper reaching over, a Stomper on the ridge, the HALF moon | fnight | 87 |
| shot03 (c) | a Stomper (25.9 m) beside a 2-storey house + R6s (Daniel, Kyle-brick, Dad, Mia) at its feet for scale | fday | 128 |
| shot04 (d) | the four role bodies side by side: BRICK / STILT / STRETCH / PUFF | fday | 130 |
| shot05 | the hook frame 0 block-in: a kid mid-step through the Door, red flash | fday + flash | 142 |
| shot06 | the hook cut: three Stompers up on the crest under the FULL moon | fnight | 65 |
| shot07 | scale: giant Daniel x 25 (56 m) next to a Stomper + the houses (line 32-35) | fnight | 103 |
| shot08 | Kyle's eye line from the fist height: the Door + carving | fnight | 109 |
| shot09 | the shadow sightline (line 28): low by the Door, the Door light behind Daniel, the shadow toward the south-row fronts | fnight | 101 |
| shot10 | the layout from above (day 2 marks) | fday | 126 |
| shot11 | the flattened house + footprint + WELCOME mat (line 1) | fday | 126 |
| shot12 | a debug lens (high, NW) on the line 28 staging: the Door light pool, Daniel, the Stomper with Kyle, the south row | fnight | 104 |

All day stills >= 125 (bar 80), all night stills >= 65 (bar 60: shot06, the hook ridge, is the darkest). Feet: every R6
within 0.001 of its floor (`VIEW` log), every Stomper's lowest point 0.03-0.25 below `SET.ridgeY` (the rock lumps sink into the
grass, no floating). Glasses on Daniel in every face shot (07: giant Daniel); hair blue-black (cast19).

Known limits (honest, for the next parts):
- **Line 28's giant shadow is NOT proven yet.** The sightline, the staging and the light rig are in place (`SET.doorLight20`, a
  shadow-casting spot low at the Door, aimed past Daniel at the south-row fronts; the ray clears the fountain and the Stomper),
  but in shot09 / shot12 Daniel's shadow does not read on the house fronts (the spot's pool shows near the Door; at 41 m it is
  too weak against the moon + hemi fill, or its shadow map is not landing). The act / props part must prove it: try the hemi
  + moon down to ~30 % for that shot, a stronger spot with decay 2 and a narrower cone, or a projected shadow decal.
- The Stomper poses are BLOCK-OUTS (`SET.stomperPose20`): the line 16 reach-over-the-wall does not read in shot02 (the arm
  goes up out of frame); the threat part writes the real anims.
- The flattened house (shot11) reads as a grey pad with a footprint; the WELCOME mat at its front edge is not visible in this
  lens (check `MatSpot` / the mat plane in the engine; line 1's push-in must end on it), more pastel wall debris on the slab
  would sell "a house".
- Hook / night ridge Stompers are small at 120-280 m (shot06): line 0's cut should use a closer crane (z -200) or the Stompers
  on the near slope.
- The mountain is a smooth heightfield (lumpy, not jagged): a few rock spires on the crest would match SCRIPT's "jagged".
- The bedroom mirror (line 9) is not built (sets part).
- Stilt shoes stay white at the bottom of the stretched legs (cast: tint the shoe part green or leave as the "sneaker").

## World part (web/story/m20/world20.js)
- `world20(E, ST)` builds on square20 (builds it if `!SET.S20`): rock crags + boulders + rock-textured ridge, fountain water
  (droplets / ripples / `SET.splash20`), bunting (3 strings, `SET.bunting20On`), festival banners (`SET.banners20On`), t20_haycart,
  the door rig (`SET.doorRig20 / newDoorRig20 / newDoorOn20`), light column (`SET.column20`), wall states (`SET.wall20`,
  `SET.morning20`), dust / debris / gravel (`SET.dust20 / debris20 / gravel20`), moon halo, Daniel's bedroom + Reflector mirror
  (`MAP.Bedroom20`, `MAP.Mirror20`). Full API in the file header.
- Integration (sets part): call `world20(E, ST)` after the cast (needs `SET.addFloor`), `SET.world20Reset(t)` in reset() and
  `SET.world20After(t)` in after(), with t = ABSOLUTE film time. Set `SET.bunting20On = false` in every lens with a Stomper or the giant
  in the square (the planks of the burst peak under 4.9 m, under the bunting sag, but giants are not).
- fsun (sets.js LOOKS) key now low from the east-south-east `[0.72, 0.3, 0.55]` (it was west / sunset).
- Test: `TEST=world20` (views 0..18; 18 = the animated door arc for a clip at T0=62.5 T1=66.4).

## Review 0 (auto model review: world + Door + Stompers + grow; `web/test/rev20_0.js`, sheet `docs/review20_0.jpg`)
- `t20_door.py` (both doors rebuilt): the carving's FIFTH panel now reads as FEET (it read as two pillars): big boxy R6 shoes in
  profile, toes out, round toe caps, thick soles, heel counters, laces, cuffs, narrower shins running off the top; the
  GiantTrace's foot boxes follow. The panel recesses are darker so all five figures read. The oak texture's stripes now run ALONG
  the vertical planks (before: a tile grid across them).
- `t20_town.py` (`t20_flat_house` rebuilt): the three-toed footprint is a dark cracked pressed-earth texture pressed 0.55 deep (it
  read as a pale grey sheet).
- `stompers20.js`: `SET.grow20` dispatches cast20's 6-argument form (it was overwritten: Daniel went NaN / invisible) and calls
  cast20's `SET.hoodie20(mode, o)` with its own signature.
- `world20.js`: `SET.splash20` / `SET.gravel20` keep cast20's forms (`(id, A, B, k, t, o)` / `(P, t0, t, o)`, dispatched by the
  argument types) next to the world FX forms (they were overwritten when world20 is built after the cast).
