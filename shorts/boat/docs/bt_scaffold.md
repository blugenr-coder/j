# bt_scaffold: the story layer of video #5 "Dad's New Boat" (the act-module contract)

The golden ticket content in `web/story/` has been replaced (the GT files are backed up at
`/tmp/claude-0/s/949951425115/scratchpad/btscaf/gt_story_backup/`; the originals are also in `/home/user/j/shorts/roles/web/story/`).
`web/scene.js` and `web/lib/*` were not touched. The story lives in `web/story/`:

| file | owns | lines (0-based) | time (provisional voice) |
|---|---|---|---|
| `story/common.js` | the bt_ sets, frames, ground height, cast, crowds, looks, the flat sea, the fleet, movable / hand props, the boat + tarp helpers, the per-frame reset, `placeholder()` | - | - |
| `story/act1.js` | `SUB` / `SHOTS` / `SPK` for its lines, plus `events()` | **0-15**: the rule, "it was me", the hook, the broken boat, Mia in bed and the promise, the pancakes, the tarp | 0.00-41.47 s |
| `story/act2.js` | same | **16-34**: Picking Day on the dock: the bowl, "Daniel", the bite, "I'm sorry", the throw, the water, DANIEL, the deal, "My parents did" | 41.47-84.54 s |
| `story/act3.js` | same | **35-58**: the shape under him, the rope, Mia on the boat, the jaws, the knife, the sail, Dad yelling for his boat, the sunset, "And Mia is eight" | 84.54-end (133.56 s + 1.6) |
| `story/sound.js` | the music arc (`mus` states for `src/audio.py`) | - | - |

Natural beats: act 1 ends on "he pulled the tarp down fast" (the last clue before Picking Day); act 2 runs from "At noon" to the
twist explained ("That's why the mayor didn't need the bowl"); act 3 starts on "Then something huge moved under my feet". Shot
numbers in `docs/bt_shotlist.md`: act 1 = shots 1-39, act 2 = 40-76, act 3 = 77-117.

Boot (unchanged in scene.js): `common.js` and the three acts are imported, `ASSETS` / `AVATARS` are loaded, `C = common.build(E)`
runs, then `act.install(E, C)` for each act. Timing is `build/timing.json` (provisional voice, 59 lines, 133.56 s). `CAM_V2` is on.

## The contract for an act module
```js
export const FIRST = 16, LAST = 34;               // inclusive; touch only these lines (the own(i) guard throws otherwise)
export function install(E, C) {                   // runs once at boot
  E.SPK[22] = 'mom';                              // the speaker of the quoted words (an id, or one per quoted stretch)
  E.SUB[22] = [{ tag: 'a', mv: 'push', L: [...], a, e, r, push: 0.08 }, { at: 'sorry', tag: 'b', ... }];
  E.SHOTS[22] = (u, t) => { C.LOOK.day(C.A.danDock); E.S('mom', pos, ry, { t, face: C.FACE('mom').sad }); };
}
export function events(E, C) { return [{ t: 62.1, id: 'splash', g: 0.8 }]; }   // sound cues, absolute seconds, source on screen
```
- `E` is the engine API (`demoAPI()` in scene.js, ENGINE_V2.md): `S`, `walkPath`, `M_`, `IX`, `MV`, `FC`, `crowd`, `FXS`, `look`,
  `wd`, `subT`, `faceTo`, `sitY`, `handPos`, `armTo`, ... plus `CUR`, `CH`, `FRAMES`, `WALLS`, `STAGE_RESET`, `CAP_COL`, `LOOKS`.
- A shot is stateless. Every frame starts from nothing: characters and crowds hidden, every registered pivot back at rest, every
  movable thing hidden, all morph influences 0, the Glow* materials back to their own emissive, the underwater shell hidden, the
  sea back to the day colour, `CUR.capY` / `CUR.keep` / `CUR.noSun` cleared. The harbor fleet bobs on its own (absolute time).
- Do not change `common.js` from an act. Something two acts need goes into `common.js` (say so here). Act-local props can be
  built in `install()`; hide them with your own `E.STAGE_RESET.push(() => ...)`.
- Write the shots to REFERENCE_V2 §11-§14 and FIX_PLAN: lens 70, creeps 0.05-0.10, Roblox speeds (walk 4.6, run 9 u/s), snap
  then hold, faces seen 3/4-front on every beat, props welded with `C.hold`, nothing between the lens and a face, and
  `node src/lint_cam.js --lines A-B` / `node src/lint_anim.js` green per act.

## C (what common.build returns)
- **Frames** `C.FR` / `E.FRAMES` (a SUB spec with `fr: 'K'` is in that set's local coordinates; `C.V('K', x, y, z)` converts):

  | key | set | world origin | notes |
  |---|---|---|---|
  | T | bt_town (quay, street, 3 rows of houses on 2 terraces, church) | 0, 0, 0 | street y 1.50 (z -20.3..-0.6), coping 1.53, terraces 9.55 / 17.55 |
  | D | bt_dock (pier, bunting, mayor's crate) | 0, 0, 0 | deck y 1.55, x -5..5, z -0.4..40 |
  | B | bt_boat_shed (Dad's shed, slipway, cradle) | 40, 0, 0 | floor 1.51, slipway down to the water at z 10.9 |
  | M | bt_harbor_mouth (breakwaters, lighthouse, black rocks) | 0, 0, 95 | breakwater top 2.2 |
  | K | bt_kitchen | -1600, 0, 0 | floor 0, table top 1.152 |
  | R | bt_bedroom (night harbor diorama in the window) | -1700, 0, 0 | floor 0 |

  Also placed: `bt_seabed` (sand at y -10.2), `bt_sea_flat` (the sea, one flat opaque plane at y 0; its colour is set per look),
  six fleet boats (trawlers / skiffs at `QuayBoat_0..3`, `FleetA/B`, hull colours red / green / yellow), and an underwater shell
  (a down-facing surface + a fog-coloured dome) shown only by `LOOK.under`.
- **Ground** `E.gy(x, z)`: dock 1.55, shed floor 1.51 + the slipway ramp, coping 1.53, street 1.50 (+ the stone stair to T1 at
  x -49..-36), terraces 9.55 / 17.55, breakwater tops 2.2, **0 everywhere else (the sea surface)**. A swimmer sets his own y
  (the placeholders use `dy: -1.45` = chest deep for Daniel).
- `C.S.<set>`: `town dock shed mouth seabed sea kitchen bedroom fleet[]`.
- `C.node(set, name)` returns a pivot and **registers it for the reset** (always get pivots through it): `Bunting`, `DadCoat`,
  `DoorOut`, `StepLadder`, `Blanket`, `BlanketMia`, `Door` are pre-registered. `C.at(set, name, dy)` gives a world point.
- `C.A.<anchor>` (world points):
  `aerial quay quayW quayE danDoor danWindowOut terrace1 quayBoat[0..3]` ·
  `dockRoot dockEnd mayor danDock crowdMin crowdMax edge splash moor board bollard cleat ladderTop ladderWater runStart runEnd fleetA fleetB` ·
  `cradle dadPaint danArrive danInDoor shedFront slipEnd` · `gap sailIn sailOut sailFar wreck lighthouse` ·
  `kitchen seatDan seatDad seatMia seatMom plate table stove kWindow counter kDoor coatHook` ·
  `bedroom bedDan pillowDan bedDanEdge bedMia bWindow bDoor hall`.
- **Movable things** (hidden every frame): `C.put(key, pos, ry, s, { rx, rz })` for
  `boat tarp old broken shape seaShadow mback eye jaws mshadow bowl key contract sign wallet glasses pancakes paint brush ladder
  knife rope moor coil oar anchor crate fishCrate fish lantern lampPost` (= bt_boat_new, bt_boat_tarp, bt_boat_old,
  bt_boat_broken, bt_sea_shape, bt_sea_shadow, bt_monster_back / _eye / _jaws / _shadow, bt_name_bowl, bt_boat_key, bt_contract,
  bt_sign_deal, bt_wallet, bt_glasses, bt_pancakes, bt_paint_can, bt_paint_brush, bt_ladder, bt_knife, bt_rope_throw,
  bt_rope_moor, bt_rope_coil, bt_oar, bt_anchor, bt_crate, bt_fish_crate, bt_fish, bt_lantern, bt_lantern_post). Their named
  sub-nodes (jaws `JawUpper/JawLower`, rope `RopeSeg*`, moor `RopeDock/RopeBoat`, eye `LidTop/Pupil`, ...) are reset too.
  - `C.hold(key, id, side, { flip, ry, s, off })` welds a hand prop's `Grip` to the fist through `MV.weld` (every frame, after the pose).
  - `C.mpt(key, name, dy)`: a world point of an empty inside a movable thing after it was put (`C.mpt('boat', 'RailSpotF')`).
  - `C.floatAt(key, pos, ry)` floats a hull on its waterline (boat 0.60, old / broken 0.55); `{ dry: true }` takes `pos` as the keel point.
  - `C.boat(pos, ry, o)`: Dad's new boat. `o = { dry, t (bob clock), bob, sail: 'furled' | 'full' | 'slack', name: false,
    tarp: true | { Lift, Fold, Billow, Peel, Fly, FlapA, FlapB }, boom, tiller }`. The tarp is a child of the boat (it rocks and
    sails with it); its morphs are reset to 0 every frame. Moored along the dock: `C.boat(C.A.moor, -PI / 2, { t })` (bow +Z;
    NameF faces the dock (-X), NameB the open water (+X)). In the shed: `C.boat(C.A.cradle, 0, { dry: true, tarp: { Lift: 1 } })`.
  - `seaShadow` / `mshadow` are drawn after the sea with no depth write (renderOrder 2). Prefer `mshadow` (crisp card);
    `seaShadow` is a stack of feathered silhouettes and reads soft on its sheet.
- **Walls you can cut away** (`SUB` spec `cut: [...]`): `kitchen.front/back/left/right/ceiling`, `bedroom.*`, `shed.back/left/right`
  (the shed's front pillars are part of `Shed`, not cuttable).
- **Looks per scene** `C.LOOK.<k>(focus)` (the focus is the shadow and key centre). Built in common.js on the engine looks with
  the LOOK_WORLD §5.4 values (lift 0, no day vignette, tone <= 0.07, bloom on emitters only):

  | key | engine look | sea | used for (placeholders) |
  |---|---|---|---|
  | `morning` | btMorning (dawn sky, low warm sun) | day | Dad on the quay (4), the shed and the tarp (14-15) |
  | `day` | btDay (Picking Day noon, sun 48 deg) | day | the dock (2, 16-25, 28-34) |
  | `grey` | btGrey (the grey sea, cool overcast) | grey | the aerial and the shadow (0-1), Daniel in the water, the gust (26-27) |
  | `storm` | btStorm (the dusk storm: dusk sky, violet fog, low sun) | storm | the wreck (5), the monster and the escape (36, 38-51) |
  | `dusk` | btDusk (the open sea at sunset) | dusk | past the rocks to the end (52-58) |
  | `night` | btNight (navy, hard moon, warm windows; Glow* on) | night | night exteriors (none yet) |
  | `bedroom` | btBedroom (lamp-lit interior; GlowMoon / GlowStar lit) | - | 3, 7-10 |
  | `kitchen` | btKitchen (warm interior day, sun through the window) | - | 11-13 |
  | `kitchenNight` | btKitchenNight (lamp key, no sun) | - | 6 |
  | `under` | btUnder (close blue fog, the underwater shell) | - | 35, 37 |

  The look changes by scene, not by shot. The values are starting points, not yet measured against LOOK_WORLD §5.3.
- **Cast** (`web/lib/bt_cast.js`, docs/bt_cast.md): `dan mia mia_pj mom dad mayor fish1 fish2 guard`, built with `btMakeOpts` +
  `btDress`; caption colours `CAP_COL[id] = BT_CAST[id].cap`. `C.FACE(id)` is the person's face set (`C.FACE('mia').scream`);
  **`C.FACE('dan', i)`** gives the `dn_` (glasses) set for lines <= 25 and the plain `c_` set from line 26 on (his glasses fly off
  on line 25). Every face name is checked against `FC.FACE_FILES` at boot (none missing).
- **Crowds**: `CROWDS.dock` (60, the dock box CrowdMin..CrowdMax, facing the mayor +Z), `CROWDS.fishers` (10, on the quay facing the
  sea), `CROWDS.quay` (24 townsfolk on the quay street, for the aerial walk). Pose with `E.crowd(name, TL)` in a shot.
- `C.placeholder(i, { at, look, who: [[id, dx | Vector3 | () => Vector3, dz, ry0 | Vector3 to face, speed, poseOpts]], a, e, r,
  push, ly, cut, crowd, pre, fn, low/ecu/back/fg/fov })` writes one creep push-in (`mv: 'push'`, 0.08). `ry0` 0 faces +Z
  (toward a camera at a = 0). `poseOpts.seat` sits at a seat height, `poseOpts.dy` lifts. `pre(u, t)` runs before the cast (to
  put the boat they stand on). **This fills every line now: replace it with the real shots.**

## Speakers set by the placeholders (SPK)
6 `dad`, 9 `mia_pj`, 10 `dan`, 19 `mayor`, 22 `mom`, 24 `fish1`, 41 `mia`, 47 `mayor` (= script lines 7, 10, 11, 20, 23, 25,
42, 48).

## Text inserts available
- line 28: the DANIEL letters on the hull (`NameF` / `NameB`); line 30: `bt_sign_deal` "ONE KID = ONE NEW BOAT";
  line 32: `bt_contract` "PICKING DAY / CHILD: DANIEL / FOR: 1 NEW BOAT" (held by Dad).

## Sound (sound.js)
Only the music arc for `src/audio.py` (`bed` 0, `bass` on "monster", `bed` at line 3, `still` on "I'm sorry", `bed` at line
23, `drop` on "said" (line 28), `bass` on "Daniel", `run` at line 35, `home` at line 52, `out` at line 55). The acts' `events()`
return `[]`: every one-shot must be added by the act with its source on screen.

## Checks
- Stills at the middle of every line (59 stills, 270x480), with events built: **0 page errors, 0 warnings**; boot 3.3 s,
  40-760 ms per frame. Contact sheet: `build/bt_scaffold_contact.jpg` (looked at in full). Portable script (page.route, no port):
  `node /tmp/claude-0/s/949951425115/scratchpad/btscaf/stills.js OUTDIR` (env `EV=1` builds the events, `W`/`H` set the size).
- Models: all 41 `assets/bt_*.glb` have `assets/<name>.qa.json` verdict **PASS** with the sha1 of the current file, and every
  turntable sheet (`build/qa/bt_*_sheet.jpg`) was looked at (montages in `/tmp/claude-0/s/949951425115/scratchpad/btscaf/sh_grp_0*.jpg`).
  No gt_ / lake / closest / hollow asset is used by this story.

## Known placeholder issues (for the act agents)
- Placeholder framing is not the shot list: one creep per line, no lint run yet. Several frames have obstructions or weak staging:
  line 5 (the wreck reads dark against the black rocks under `storm`), 6 (Dad half behind the chair), 35 / 37 (the shape under
  water is too dark to read), 42 (Daniel climbing sits below the frame), 45 (Mia not in frame at the cleat), 47 (the mayor in
  profile against the dock). Daniel's swim spot in act 3 is on the boat's open-water side (+X), so the boat shots look from the sea.
- Under `storm` and `dusk` the sea reads near-black at 270x480; LOOK_WORLD wants "dark navy water as the dark mass" for the sunset,
  but check it against §5.3 once real shots exist (the sea colours are `SEA` in common.js).
- The `storm` look uses the engine's pink-violet `dusk` sky; if the storm should read grey-violet, it needs a new sky in
  scene.js / looks.js (not story-owned).
- Lying in bed (`lie`) and sitting on the boat are not staged yet; the bedroom placeholders stand / sit at the bed edge.
- The 3D tarp blow-off recipe (Billow -> Peel -> Fly + the `Tarp` pivot) is in docs/bt_assets_props.md §2; line 27 only shows Billow.
- Integration requests (scene.js, not story-owned): `GLOWS` could match `/^Glow/` (common.js lights Glow* itself meanwhile);
  the engine water (`makeWater`) is unused (the flat `bt_sea_flat` plane is the sea, per REFERENCE_V2 §14.15); scene.js line 1
  still names video #4.
