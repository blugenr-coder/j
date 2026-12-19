# gt_scaffold: the story layer of video #4 "The Golden Ticket" (the act-module contract)

`web/scene.js` is now the engine only, at 1352 lines (it was 3408). Video #3's content is gone: the Hollow shop, the ledger, the
clocks, the watches, the party, the bedroom, the #3 cast, SHOTS 0-56 and its sound cues. The story lives in `web/story/`:

| file | owns | lines |
|---|---|---|
| `story/common.js` | sets, frames, ground height, cast, crowds, looks, movable / hand props, per-frame reset, `placeholder()` | - |
| `story/act1.js` | `SUB` / `SHOTS` / `SPK` for its lines, plus optional `events()` | 0-19 |
| `story/act2.js` | same | 20-37 |
| `story/act3.js` | same | 38-58 |
| `legacy/demo_town.js` | the old street and square, used ONLY by the demo reel (`?demo=1`, `web/demo.js`) | - |

Boot (no `?demo`): `common.js` and the three acts are imported dynamically. `ASSETS` / `AVATARS` are loaded, then `C = common.build(E)`
runs, then `act.install(E, C)` for each act. Any line with no shot gets a warning and an empty day shot. Then the captions and SUBS
are built. `CAM_V2` is on. Timing is `build/timing.json` (the user's voice: 59 lines, 128.9 s).

## The contract for an act module
```js
export const FIRST = 20, LAST = 37;               // inclusive; touch only these lines (the own(i) guard throws otherwise)
export function install(E, C) {                   // runs once at boot
  E.SPK[24] = 'mia';                              // the speaker of the quoted words (an id, or one per quoted stretch)
  E.SUB[24] = [{ tag: 'a', mv: 'push', L: [...], a, e, r, push: 0.15 }, { at: 'Danny', tag: 'b', ... }];
  E.SHOTS[24] = (u, t) => { C.LOOK.morning(C.A.gateFront); E.walkPath('mia', ...); C.put('car', pos, ry); };
}
export function events(E, C) { return [{ t: 128.0, id: 'door_open', g: 0.6 }]; }   // optional: sound cues, absolute seconds, source on screen
```
- `E` is the engine API (`demoAPI()` in scene.js): everything in ENGINE_V2.md (`S`, `walkPath`, `M_`, `IX`, `MV`, `FC`, `crowd`,
  `FXS`, `look`, `wd`, `subT`, `tagIs`, ...) plus `armTo`, `fitReach`, `handPos`, `hug`, `after`, `between`, `rx`, `fw`, `sitY`,
  `addRot`, `place`, `std`, `addBox`, `canvasTex`, the lights (`hemi sun warm prac red fill`), `CUR`, `CH`, `PR`, `G`,
  `FRAMES`, `WALLS`, `STAGE_RESET` and `CAP_COL`.
- A shot is stateless. Every frame starts from nothing: characters hidden, crowds hidden, FX begun, every registered pivot back at
  rest, every movable prop hidden, alarm lamps dark, and `CUR.capY` / `CUR.keep` / `CUR.noSun` cleared. A shot shows only what it asks for.
- Do not change `common.js` from an act. If something must be shared by two acts, add it to `common.js` and say so in this file.
  Act-local props can be built inside `install()`: hide them with your own `E.STAGE_RESET.push(() => ...)`.
- Faces: use FC names (`'c_brave'`, `'terror'`...); `C.FACE(id)` is the person's set from gt_cast (`C.FACE('mia').asleep`).

## C (what common.build returns)
- `C.FR` / `E.FRAMES`: the set origins. A SUB spec with `fr: 'G'` is authored in that set's local coordinates.
  `C.V('G', x, y, z)` turns set-local coordinates into world ones.

  | key | set | world origin |
  |---|---|---|
  | P | poor lane (gt_poor_lane) | 0, 0, 0 |
  | G | wall + gate (gt_wall_gate; poor face z -41.5, rich face -48.5, walkway y 28) and wall segs to x ±290 | 0, 0, -45 |
  | R | rich street (houses, fountains, playground on its empties) | 0, 0, -80 |
  | D | trash heap (the dump, poor side) | 70, 0, 12 |
  | H | hospital exterior (front plaza y 1.0, back yard, dock) | 400, 0, 0 |
  | L | hospital lobby | 1600, 0, 0 |
  | A | hospital hall | 1800, 0, 0 |
  | M | Mia's room (on the hall's MiaRoomOrigin) | 1805, 0, -6.6 |
  | K | home kitchen (gt_home_int) | -1600, 0, 0 |

  The gate booth sits at `BoothSpot`. A road strip runs from the gate to the rich street. The grounds are mud on the poor side
  (z > -42), lawn on the rich side, and a lawn at the hospital. The sky sphere now follows the camera.
- `C.S.<set>`: the placed roots (`lane gate booth rich house0-2 fountain0/1 playground heap hospital lobby hall room kitchen`).
- `C.node(set, name)` returns a pivot to animate (`GateL`, `Boom`, `HomeDoor`, `RoomDoor`, `DoorPane`, `PaneShards`, `BackDoor`,
  `Swing_0`, `Sprinkler_3`...) and **registers it for the per-frame reset**. Always get pivots through it.
  `C.at(set, name, dy)` gives a world point.
- `C.A.<anchor>`: world points: `laneMid home gateFront gateCentre wallTop walkway richRoad richWalk playground carStop stepsBottom
  backDoor truckSpot yardExit lobby miaChair nurseDesk hall miaDoorHall extSpot room between lieMia lieGirl signCentre girlMom
  doorRoom kitchen windowInside cot dump dump2 dumpTail`.
- Ground height `E.gy(x, z)`: road 0.05, sidewalks 0.2 and lawns 0.16 on the rich street, the plaza 1.0 and a step ramp at the
  hospital, 0 elsewhere. Use `walkPath(..., { y })` for the wall top (y 28).
- Movable things, hidden every frame: `C.put(key, pos, ry, s, { rx, rz })` for `car truck pile beacon ticket juice ext letter sign
  steth peel hatD hatM`. Their sub-nodes (car doors, wheels, the truck's `Bed` / `Tailgate` / `Garbage`) are reset too: use
  `C.MOV.car.getObjectByName('DoorRR')`.
  - `C.hold(key, id, side, { flip, ry, s })` puts a hand prop on the fist (its `Grip` node, if it has one, sits on the hand). By
    default the prop's up points toward the shoulder; `flip` points it away, for a raised ticket.
  - `C.peelHat('hatD', 'dan')` puts a peel hat on a head.
- Walls you can cut away (`SUB` spec `cut: [...]`, through `E.WALLS` and `cutWalls`): `room.front/back/left/right/ceiling`
  (`room.front` includes the DoorJamb), and the same keys for `kitchen.*`, `hall.*` and `lobby.*`.
- Looks per scene (`C.LOOK.<k>(focus, t0?, t?)`, where focus is the shadow and key centre):

  | key | look | used for |
  |---|---|---|
  | `day` | `day` | the poor side and the gate by day |
  | `rich` | `hope` | the rich side, the warmest look (the lure) |
  | `morning` | `morning` | ticket day, the gold car |
  | `dusk` | `dusk` | evening |
  | `cold` | `cold` | the wall top (the pale girl) |
  | `dawn` | `cold` | the dump |
  | `night` | `night` | real blue night exteriors |
  | `home` | `interior` | the kitchen; warm light on the Bulb, no sun |
  | `hosp` | `interiorDay` | the white hospital; Glow panels lit, practical light over the focus, no sun |
  | `twist` | `suspense` | the sign, "They can't."; no sun |
  | `alarm` | `suspense` | AlarmRed lamps and the red light strobing at 2 Hz from local `t0` |

  The look changes by act, not by shot (REFERENCE_V2 §5).
- Cast: `dan mia mom doctor pale richmom nurse guard1 guard2` are built with `gtMakeOpts` and `gtDress` (props attached, faces
  through `FC.faceKey`). Crowds: `CROWDS.poor` (the lane), `CROWDS.line` (all kids, single file in front of the gate, facing it),
  `CROWDS.cheer` (the gate crowd) and `CROWDS.rich` (16 old people on the jog path, with headbands). Move a crowd with a layout
  in `buildCrowd` only inside common.js. In a shot, give it states with `E.crowd(name, TL)`.
- `C.placeholder(i, { at, look, who: [[id, dx, dz, ry, speed]], a, e, r, push, cut, crowd, fn })` writes a one-sub push-in shot.
  Here `ry` 0 means facing +Z, toward a camera at a = 0. This is what fills every line now. Replace it with real shots.

## Captions (scene.js)
One word per caption, hard swap, no pop. Cap height 4.2% of H, centred at 72% (a shot can set `CUR.capY = 0.79`, or a sub can
set `capY`). Narration is white. Quoted words take `CAP_COL[SPK[i]]`, which is gt_cast's `cap` colour: Daniel `#7CCBFF`,
Mia `#FF92C8`, Mom `#FFB27A`, the doctor `#FFC93C`, guard `#FF6B5E`, rich mom `#C8A8FF`, nurse `#8FE8C8`. The tag words
("Mom said") stay white. Note: gt_shotlist.md lists other colours; gt_cast.js is the source used. The placeholders set SPK on
lines 7, 12, 17, 18, 20, 24, 25, 36, 46, 47 and 53.

## Text inserts in the placeholders (3 of 4)
- line 1: the ticket, in Mia's hand.
- line 38: the room's own `BedSign` card ("NEW HEART: / TOMORROW / FROM: MIA").
- line 56: `gt_letter` on the kitchen table.

## Checks
- Stills at the middle of every line (59 stills, 270x480) render with **0 page errors and 0 warnings**. The frames take 20-600 ms
  at 270x480. Contact sheet: `build/gt_scaffold_contact.jpg`. Portable script: `/tmp/claude-0/s/949951425115/scratchpad/gtscaf/stills.js`
  (`node stills.js OUTDIR [demo]`, page.route, no port).
- The demo reel still renders with 0 errors (`build/gt_scaffold_demo_check.jpg`). `node src/render_demo.js --demo` is unchanged.
- The old scene.js is backed up at `/tmp/claude-0/s/949951425115/scratchpad/gtscaf/scene_orig.js` (scratch, temporary; git has it too).

## Known placeholder issues (for the act agents)
- The gate-front shots (z -35) are dark: the morning sun is behind the wall. Pick a sun direction, or stage the scene further
  from the wall.
- The booth's boom barrier crosses many gate-front frames. Lift it with `C.node('booth', 'Boom').rotation.z = 1.3` or frame around it.
- The placeholder framing is often too close or cropped. None of it follows the shot list yet: see `docs/gt_shotlist.md` (its cut
  words and timing are based on build/timing.json).
- `events()` is empty in all three acts. `buildEvents()` concatenates whatever they return (read by src/audio.py).
