# ENGINE V2: how to write a shot

`web/scene.js` now imports seven modules from `web/lib/`. Each one is a pure function of time, so rendering stays deterministic
(any frame can be rendered alone, in any order). This page is for story builders. The module authors' full notes are in
`web/lab/<module>/INTEGRATE.md`.

| capability | module | handle in scene.js | used through |
|---|---|---|---|
| faces on beat words, mouth flaps, blinks, one gesture per line | `lib/faces.js` | `FC` | `S(id, pos, ry, { faces, say, blink })` |
| looks (day, night, suspense...), light events, 2D grade | `lib/looks.js` | `LKS`, `LOOKS` | `look(name)`, the sub-shot keys `look:` and `lights:` |
| camera grammar v2 | `lib/camera.js` | `CAMV2` | SUB spec `mv: ...` |
| locomotion and big body moves | `lib/moves.js` | `MV` | `walkPath()`, `M_()`, the pose option `mv:` |
| two-person interactions | `lib/interact.js` | `IX`, `applyIX` | `IX.run(S, CH, spec, t, wd)`, the pose option `ix:` |
| crowds in role colours | `lib/crowd.js` | `CROWDS`, `crowd()` | `crowd(name, TL)` |
| particles, the Grey crust, turn-to-stone, healing light | `lib/fx.js` | `FXS`, `CRUST` | `FXS.*(...)`, `CRUST.set(...)` |

The demo reel uses every capability once. It is `web/demo.js` (`?demo=1`), and it is the best worked example to copy from.
Render it with `node src/render_demo.js --demo`, which writes `build/demo.mp4` at 540x960 and 30 fps. The script is portable: it
uses Playwright `page.route` interception, so there is no server and no port. `--jobs 3` splits the frames over 3 browsers, and
`--times 1,2.5 --frames DIR` renders stills. `--w 1080 --h 1920` gives the final size.

## 0. The shape of a shot (unchanged)

A narration line `i` has `SUB[i]`, the camera list, and `SHOTS[i] = (u, t) => {...}`, the staging. `t` is shot-local seconds. `wd('word')`
gives the shot-local time of a word, and `'word#1'` gives its second occurrence. Every frame starts from nothing: a shot only
shows what it asks for, and the crowds, FX pools and crust are all reset in `stage()`.

```js
SUB[12] = [ { tag: 'a', ...camera... }, { at: 'ran', tag: 'b', ...camera... } ];   // cuts land one frame before the word
SPK[12] = 'dan';                                                                     // who says the quoted words in line 12
SHOTS[12] = (u, t) => { look('day', FOCUS); /* people, crowd, fx */ };
```

`CAM_V2` is on for the demo and must be on for the new story: set `CAM_V2 = true` at boot when the new story is installed, the
same way the demo does it. The old story keeps the legacy camera unless the page is opened with `?camv2=1`. A spec that has `mv`
always uses v2. `legacy: true` or `trkW` forces the old path.

## 1. Camera (`SUB` specs, `lib/camera.js`)

Updated by FIX_PLAN package A (CAMERA_DIAG.md): the old camera had the right timing but the wrong lens and the wrong place.

**Defaults now.** Lens **70°** vertical (`CAMV2.FOV`, the Roblox default; allowed 60-75, 50-55 only for the key MCU or an
insert, at most 1 shot in 8). **Pure dolly**: `zm` defaults to 0, so a push moves the camera (parallax) and never zooms the lens;
`fov1` is only for a deliberate lens move. **Headroom**: the look-at point `L` is framed at `head` (default `CAMV2.HEAD_Y` = 0.40)
of the frame height from the top instead of the centre, so with `L` at the neck/head the head centre lands at about 0.36 (refs
0.33-0.42) and never in the caption band. Keep the authored `r`: at 70° the GT distances give a head of ~9% of the frame height,
the reference shot size.

The fields `L, L1, a, e, r, P, P1, pan, de, fov, fov1` keep their meanings. Azimuth 0 puts the camera on +Z of `L`, 90 on +X.

| `mv` | what it does | typical spec |
|---|---|---|
| (none) | the seeded default, one idea per shot: a **creep** (+5..+10%) on ~67%, a slow pull (-6..-10%) on ~15%, an **arc** on ~18% (sign alternating; demoted to a creep if the head would be > 13% H). No stand-alone roll, no pan outside an arc. | `{ L, a, e: 4..10, r: 3.5..6 }` |
| `push` | the creep: a linear dolly-in, default push 0.08 (3-8 %/s). 45-55% of shots | `{ L, a, e, r, push: 0.08 }` |
| `npush` | the narrative push, default 0.13 (0.10-0.16) | `{ mv: 'npush', L, a, e, r }` |
| `pull` | a linear pull, default -0.10 | `{ mv: 'pull', L, a, e, r }` |
| `dolly` | a big linear push 0.3-0.7 (default 0.6) on a beat word, 6-8 per video | `{ mv: 'dolly', L, a, e, r, push: 0.5 }` |
| **`arc`** | **the only roll**: orbit yaw `pan` + `roll` + dolly `push` on ONE linear curve (a camera swinging on an arc). Defaults pan ±8, roll ±6 (total, centred on the mid frame; `[r0, r1]` also works), push 0.08; the sign alternates with the shot index when not given. MS or wider, ≤ 20% of shots | `{ mv: 'arc', L, a, e, r, pan: -8, roll: -6 }` |
| `fly` | the one eased fly-through per video | `{ mv: 'fly', L, a, r }` |
| `reveal` | a tilt-up height reveal (snap curve), `L` to `L1` | `{ mv: 'reveal', L: feet, L1: head, a, r }` |
| `crane` | a crane-up pull of -0.73 (the v3 "only one left" crane; a pure dolly, so the camera ends ~3.7x as far) ("alone", "everyone cheered") | `{ mv: 'crane', L, a, r }` |
| `orbit` | overhead turntable (e 84). The turn is capped at **10 °/s** (`|pan| ≤ 10 × dur`), default pan 10. ≤ 8% of shots; the hero's head must stay ≥ 4% H; a canted top-down (`up` set) needs `cant: true` | `{ mv: 'orbit', L, a, r, pan: 12 }` |
| `follow` | rides with a runner, a/e relative to the direction of travel. Defaults now `lag 0.15`, `lagT 0.08`, `lead: true` (no late start) | `{ mv: 'follow', path, a: 30, e: 7, r: 6.5, off: [0, 1.2, 0] }` |
| `truck` | alongside a walker or runner (a 90 / -90), same lag defaults | `{ mv: 'truck', path, a: -90, r: 5 }` |
| `panf` | a fixed camera `P` that pans after the subject (lagT 0.15) | `{ mv: 'panf', P, path }` |
| `ots` | over the shoulder: `fg` = the listener's head, `L` = the speaker's face; the auto lens is clamped to 50-80 | `{ mv: 'ots', fg: [...], L: [...] }` |
| `scale` | a huge thing over small people (`kid`, `top`); the solved lens is clamped to 50-80; `head` is not applied | `{ mv: 'scale', kid, top, r, az: 20, push: -0.45 }` |
| **`insert`** | a prop insert: the whole prop box inside the frame with `margin` (default 0.10 per side) at the end of the shot, a creep of 0.05 in to it, fov 55. `prop` = an Object3D (or a function returning one, or a box `[[x0,y0,z0],[x1,y1,z1]]`); scene.js turns it into `box`. Direction from `a`/`e` | `{ mv: 'insert', prop: () => scene.getObjectByName('BedSign'), a: 0, e: 8 }` |
| `whip`, `static` | a whip pan, and a deliberate hold (5% of shots at most) | |

Other keys: `head` (screen y of `L`, 0 = top; `false` = centre; applied to push, npush, pull, dolly, arc, follow, truck, panf,
ots, static, never to overheads, scale or inserts), `headH` (opt-in: the hero's head-centre height above the ground, Daniel 1.74,
adults ~2.0; then the *head* above `L` is put at `head`, using the ground height `gy`), `ez` (`'lin'` by default), `dy` (crane
height), `shake` (0-1.5, peril only, at most 3 shots), `zm` (zoom share, 0 by default: leave it), `auto: false` (no default move),
`lag`/`lagT`/`lead` (follow family), `who`/`hero` (the hero id for the lint), `fg: 'threat' | 'crowd'` (an allowed foreground
occluder), `ecu: true` (an allowed ECU / head cut), `low: true` (an allowed low angle), `back: true` (an allowed back view),
`look`, `lights` (§4), `keepNear` and `clearR`. `roll` outside an `arc` still renders but the lint reports it as an error.

**Lint (run on every act; it must be green).**
- `node src/lint_cam.js [--lines 20-40] [--times 25.5,41.6] [--json out.json] [--v]` (portable Playwright, no port, no render):
  poses every sub-shot at u = 0.02 / 0.5 / 0.98 and calls `window.CAMLINT(t)` from scene.js. Per shot: head size (% of H), head
  y, head cut by the frame edge, the hero facing away (> 110°, `back: true` to allow) or in profile (warn), occluders (12 rays to the hero's
  head and torso; FAIL if one blocks a face ray or ≥ 4 rays and covers > 12% of the frame), characters within 1.2 u of the lens,
  through-geometry (> 8% of rays hit within 0.6 u, or a frustum corner within 0.4 u), void (> 3% of rays see nothing on an
  interior look), overhead readability, the insert box, low angles and a camera far below the head. Summary gates: head median
  ≤ 0.12 (target 0.08-0.11), ECUs ≤ 6%, head y median 0.34-0.40. Exit code 1 on any FAIL.
- `CAMV2.lintShots(items)` (also printed by lint_cam.js, or `window.CAMLINT.shots()` in the page): the shot grammar on
  `{ s, d, i }` items (`window.CAMSHOTS()`), measured on the **subject growth** per second: creep median 3-8 %/s, pure pushes
  faster than 15 %/s ≤ 20%, combined moves (≥ 2 of push/pan/roll/de, arcs and follows excluded) ≤ 15%, arcs ≤ 20% with
  alternating signs, rotation shots 15-35%, overheads ≤ 8% at ≤ 10 °/s, lenses < 60° ≤ 1 in 8, pulls 8-25%, bigMoves 4-8,
  bigPulls 2-3, eased ≤ 2, shake ≤ 3. Errors: roll outside an arc, an overhead faster than 10 °/s. Warnings: zoom inside a shot,
  fov outside 50-80, e < -5 without `low`, combined moves.
- `clearLens()` (hiding an extra that sits on the lens) is now a last resort: every hide is logged once per sub-shot to the
  console and to `window.CAMHIDES`. Fix the staging instead.

**Paths for follow, truck and panf.** `path(st)` must give `[x, y, z]` at any sub-shot-local time `st`, because the lag is a
convolution over neighbouring times. Use the same function that moves the character. The idiom from the demo is:

```js
const subStart = () => CUR.lt - CUR.st;
const RUN = [[-27, 4.6], [9, 4.6]], runO = () => ({ speed: 7.2, t0: wd('ran') - 0.25 });
SUB[2] = [{ tag: 'run', mv: 'follow', path: st => { const q = MV.pathWalk(RUN, st + subStart(), runO()); return [q.x, gy(q.x, q.z), q.z]; }, a: 30, e: 7, r: 6.5 }];
SHOTS[2] = (u, t) => { walkPath('dan', RUN, t, { ...runO(), run: 1 }); };
```

If the character stops on the way (a crouch, a jump), write one function for the whole trajectory and use it in both places
(`miaRun()` in `demo.js`). A spec value that depends on the shot can be a getter, for example
`get L() { return [tripAt().x, 1.2, -5.2]; }`.

Lint a whole cut with `node src/lint_cam.js` (above), or the grammar alone with `CAMV2.lintShots(window.CAMSHOTS())` in the page.

## 2. Faces and talking (`lib/faces.js`)

```js
S('dan', P, ry, { t, face: 'c_worried',                                   // the base face (any faces/*.png name, or a legacy key)
  faces: [['turned', 'c_gasp'], ['no', 'c_scream'], ['screamed', 'c_terror', null, { x: true }]], // snaps on the word, in 1 frame
  say: { mode: 'flap', gesture: 'raise' },                                // mouth flaps at 5 Hz on HIS quoted words (SPK[i])
  blink: true });                                                         // a blink every 3-5 s (the default)
```
- A `faces` entry is `[at, face, until?, { x: true }?]`. `at` and `until` are words of the current line or shot-local seconds.
  `x` adds a 3-frame blink across the switch, which reads as a double-take.
- `say.mode` can be `'flap'` (v4: closed and open), `'cycle'` (v3: closed, grin, O), or `'swap'` (v1: one face for the line,
  `say.face`). `gesture` can be `beat beatL open raise point fist shrug nod up`, `false`, or a list. One gesture is made per line.
- Who talks: `SPK[i] = 'dan'`, or one id per quoted stretch (`['dan', 'mia']`). Only quoted words are spoken. A line without
  quote marks counts as entirely spoken by its `SPK`.
- The new faces are `c_scream c_gasp c_terror c_wail c_tears c_cry_smile c_brave c_talk_open c_sad_open c_angry_open
  c_worried_open scream cry`. The meanings are mapped in `FC.EXPR`.
- Shots that use the old `talk:` option keep the old mouth code. It now flaps at 4.5 Hz with no head nods, and makes one gesture
  per quoted stretch (tweened in over 0.2 s 0.1 s before the first word, held, out 0.25 s after the last).
- Timing (FIX_PLAN B11, B6): every face switch is a 1-frame snap. The gesture tweens in over 0.2 s (quadOut) starting 0.1 s
  before the line, is HELD to the end of the line (`say.hold`, default `max(0.3, end - start + 0.15)` s) and tweens out over
  0.2 s. There is no fist shake or wobble. `say.nods` is opt-in (default off): a 1-frame dip, not a bob.
- One acting layer at a time: the speaker gets `say: {}` (mouth + one gesture). Listeners do not nod; they snap their head to
  the speaker in 1 frame (`max` 0.4 rad, the body does not follow). Breathing is half amplitude, torso and head only, never
  while walking, lying or posed by a move, and off when the camera is within 2 u of the head (MCU and closer).

## 3. Moves (`lib/moves.js`) and the helpers `walkPath` / `M_`

```js
walkPath('dan', [[0, 0], [6, 0], [9, -4]], t, { t0: wd('ran') - 0.25, speed: 7, run: 1, face: 'c_brave' }); // sprint, stride locked
walkPath('mom', PTS, t, { speed: 1.6 });                                    // walk (natural speed: MV.natSpeed(CLIPS, 'walk', sc))
M_('mia', P, ry, MV.jump(t, { t0: wd('jumped') - 0.18, h: 0.85, fwd: 2.6 })); // a leap (in place when fwd = 0)
M_('dan', TOP, PI, MV.fall(t, { t0, y0: WALL_H, fwd: 1.6, sc: CH.dan.sc, land: 'back' })); // stand him ON the ledge
M_('dan', P, ry, MV.stumble(t, { t0, speed, sc, ph, clips: CLIPS }));
M_('dan', P, ry, MV.kneel(t, { t0: wd('knelt'), bow: 0.3 }));                // kneel, bow, deep bow, t1 = stand up again
M_('x', P, ry, MV.crawl(t, { dist, belly: 1 }));  MV.slump / MV.recoil / MV.pointShout / MV.cheer / MV.lookAround / MV.turn
S('dan', p, ry, { t, mv: MV.layer(MV.walkCycle({...}), MV.pointShout(t, {...})) }); // stack; MV.mix(a, b, u) cross-fades
```
Start each action 0.05-0.1 s before its word, so the key pose lands on the word. Do not pass `walk:` or `run:` in the same `S()`
call as a locomotion move.

**Timing is tweens, not springs (FIX_PLAN B4).** Nothing overshoots or settles. Use these for body weights in shot code:
```js
MV.tw(t, t0, d = 0.2, style = 'quadOut')     // 0 -> 1 over d s from t0, then holds 1
MV.twIO(t, t0, t1, dIn = 0.2, dOut = dIn)    // in at t0, held, out at t1
MV.keys(t, [[0, 0], [0.2, 1.2], [0.5, 1]])   // piecewise tween through [time, value] keys
MV.EASE                                      // linear constant quadIn quadOut quadInOut sineIn sineOut sineInOut backIn backOut backInOut
```
`snap(u, a, f)` is now `tw((u - a) * CUR.d, 0, 0.9 / f)` (no overshoot); `spr` is kept only for old shots. `XFADE` (the
cross-fade between acting layers) is 0.1 s and linear.

**Roblox cadence (B1, B2).** The walk clip plays at `WalkSpeed / 14.5` of its rate, as in Roblox's Animate script:
```js
MV.ROBLOX_SPEED            // { walk: 4.6, jog: 6.5, run: 9.0 } scene u/s for an adult (sc 0.407), scaled by sc
MV.cadence({ dist, v, sc, len, gait, ph })   // clip cycles for a distance (scene u) at speed v (u/s); a slower v still gets
                                             // the gait's Roblox rate (the feet skate a little, like Roblox)
MV.cyclePeriod(gait, sc, len)  // walk 0.86 s, jog 0.60 s, run 0.44 s with the R6 walk clip (len 0.667), at any size
```
The run is the WALK clip played fast (legs, torso 0.8; arms 1.0 with +0.15 rad forward), a 0.15 rad lean from the feet and a
`|cos|` bob. There is no head counter-sway or bob in the walk. `walkPath` defaults: 4.6 u/s walking, 9 u/s running, 0.15 s
acceleration, and it returns `v`. A walk stops on the idle pose within 0.1 s at its end, not mid-stride (B5). `walk(id, …)`
passes `v` (default `dist / max(t, 0.3)`), and `S()` takes `v`, `moving` (the walk branch runs only while `moving >= 0.05`) and
`glance` (a 1-frame head snap, at most 0.4 rad; off by default).

**Heads stay with the torso (B3).** `lookPass` clamps the head to yaw ±0.45, pitch ±0.3 in the torso's frame (`lookAt` /
`_lk.max` can lower it). The rest of the yaw turns the whole body (`g.rotation.y`), except while walking or running, lying, or
with `noBody`. Targets behind the character (|yaw| > π/2) are ignored. After the look, a hard limit clamps every head to ±0.5 rad of yaw
from its torso, whatever the shot authored (skipped at a pitch near 90°, a lying body). `MV.lookAround` snaps to targets ≤ 0.6 rad in 1 frame,
`MV.turn` is a linear 0.4 s yaw tween with no head lead.

**Moves, new defaults.** `MV.jump`: 0.06 s linear crouch, arms up in 0.1 s, legs straight, a 2-frame landing dip.
`MV.fall`: landing limbs tween in 0.12 s, `bounce` opt-in. `MV.slump`: a flop tween, arms hang (`hold: 'R'` puts that hand
on the lap). `MV.recoil`: 0.1 s, no tremble. `MV.pointShout`: tween 0.15 s (`d`), no wind-up or jab, head ≤ 0.4.
`MV.cheer`: 2 Hz. `MV.kneel`: 0.3 s quadOut.

**`ch.verb` (interface).** `pose()` sets `ch.verb` each frame to `'walk' 'run' 'kneel' 'fall' 'jump' 'hug' 'push' 'gesture'` or
`null` (from the walk branch, a move's `m.verb`, or an interaction's `ix.verb`), and `ch._posed` when a move drives the body.
`MV.bodyBox(ch, THREE)` returns the character's world `Box3`.

**Held props are welded (B7).** `MV.weld(ob, id, side = 'R', o)` registers a prop for this frame; the weld pass at the end of
`lookPass` (after every head and body turn) puts its `Grip` empty (else its bounding-box centre) on the R6 grip of that arm, the
point (±0.5, -1.5, 0) studs in arm space, with the prop's +Y up the forearm. `o`: `flip`, `ry`, `s`, `off: [x, y, z]` (arm-space
studs). Any parent works. `handPos(id, side)` now returns that same grip point (it was 0.5 stud inside the arm and 0.4 below).
`?lab=1` exposes `window.ANIMLAB` (`CH`, `CLIPS`, `MV`, `welds`: the last frame's weld errors, `poseAt(t)`) for tools.
Check a cut with `node src/lint_anim.js [--rev REV] [--weld] [--md OUT]` (cadence, head-torso yaw, overshoot, sliding, prop
distance, arm interpenetration; see `docs/fix_b/lint.md`).

## 4. Looks and light events (`lib/looks.js`)

`look(name, focus)` accepts `day hope morning cold dusk night suspense interior interiorDay`, plus the old names. A sub-shot can
override the look with `look: 'suspense'`. Rules: `night` is for night exteriors, `suspense` only for the threat and the twist,
`hope` only for home or hope, and the look changes by act, not by shot.
Light events go on a sub-shot (`lights:`), or a shot can set `CUR.lights = {...}`:
```js
lights: { windows: { base: 0, stagger: 0.5, keys: [['back', 1, { flick: 0.25 }]] },  // windows come on house by house
          lamps: [['out', 0, { flick: 0.3 }]], key: [['dark', 0.5, { ramp: 0.3 }]], dim: [...],
          mix: { to: 'suspense', track: [['out', 1, { flick: 0.3 }]] } }
```
The grade has no flashes and no fade to black (REFERENCE_V2 §10.1).

**Material normaliser and environment light (FIX_PLAN C1, C2).** Every GLB goes through `LKS.normalizeMaterials(root, THREE)`
once, on its first `place()` / `inst()` (the first call does all of `G`, so props cloned by `gtDress` or the crowds share the fixed
materials). It sets metalness 0; turns untextured metallic gold-ish colours into plastic `LKS.GOLD` (#EDA617, or `GOLD_DARK`
#BF7F0E for dark ones) and silver-ish ones into `LKS.SILVER` (#C8CDD3); makes transparent glass opaque `LKS.GLASS` (#2E3A48;
names `Window*`, `LampGlass`, `Glow*`, `*neon*` keep their colour); keeps alpha only on `Beam*` / `Glow*` FX and `Card*` cards; turns
backface culling on unless a mesh is a two-sided sheet (`Card* Leaf* Cloth* Flag* Banner* Bunting*`); flags `Beam*` / `Glow*` /
additive meshes `userData.noShadow` (no cast, no receive); caps anisotropy at 4. It logs one `[normalize] <asset>: ...` line per
asset it changed. The scene has a RoomEnvironment PMREM as `scene.environment`; each look sets `scene.environmentIntensity` from
its `env` field (day 0.12, hope 0.10, cold 0.12, dusk 0.08, night 0.03, suspense 0.02, interior 0.05, interiorDay 0.10;
`LKS.ENV_DEFAULT` 0.12; `mixLooks` blends it). Faces get no env light (the head material has its own env intensity 0). The day
and hope suns are lower, from the +x side (`[28, 22, -10]`, `[28, 20, -10]`), so plastic parts get a bright side and a dark
side and the 28-unit wall does not shade the lane. URL switches for A/B stills: `noenv=1` (no environment light), `nonorm=1`
(raw GLB materials).

**Placement sanity (FIX_PLAN C6, lab only).** `place(name, pos, ry, s, rc, { clear: true })` (or `clear: 0.1` for a looser
tolerance in metres) registers the asset when the page runs with `lab=1`: a box overlap > 5 cm with an earlier clear-checked
asset warns at once (`[clear] a overlaps b by N cm`), and `window.CLEARCHECK(t)` after a frame lists every visible character whose
body box sinks into one (`[clear] t=2.04 elder2 inside m_tree by 40 cm`). Nothing happens without `lab=1`.

**Models.** New and rebuilt models come from `src/models/kit_v3.py` and only reach `assets/` through the QA gate
(`node src/model_qa.js --gate`, `--look` for the turntable in the story's day look); see docs/MODEL_KIT_V3.md.

## 5. Interactions (`lib/interact.js`)

```js
IX.run(S, CH, { kind: 'hug',   a: 'mia', b: 'dan', pa: [x, y, z], pb: [x, y, z], at: 'hugged', faceA: 'c_cry_smile' }, t, wd);
IX.run(S, CH, { kind: 'carry', a: 'dan', b: 'mia', pa: [q.x, 0.03, q.z], ry: q.ry, mode: 'back', at: tc, poseA: { walk: 0, dist: q.dist } }, t, wd);
IX.run(S, CH, { kind: 'pull',  a: 'dan', b: 'mia', pa: [x, WALL_H, z], ry: 0, at: 'pulled', struggle: 1 }, t, wd); // A kneels on the edge
IX.run(S, CH, { kind: 'push',  a: 'dan', b: 'ben', pa, pb, at: 'pushed', mode: 'fly' /* | 'stumble' */ }, t, wd);
IX.run(S, CH, { kind: 'hands', a: 'dan', b: 'mia', pa, pb: null, ry, at: 'took', ph: dist / 0.9 }, t, wd);
IX.run(S, CH, { kind: 'grab',  a: 'dan', b: 'mia', pa, pb, at: 'grabbed', tug: 0.35 }, t, wd);
// by hand: one hand onto another body (the healing touch in demo shot 9)
const p = IX.empty(pos, ry); p.ik.push(IX.reach('R', { ch: CH.mia, at: [0.4, 0.4, -0.7] }, w)); S('dan', p.pos, p.ry, { t, ix: p });
```
Contacts touch and hold (FIX_PLAN B8). Every weight is a tween (`IX.tw`); nothing sways or squeezes.
- `hug`: a 0.25 s approach, arms forward at shoulder height reach the other's sides in 0.2 s, then a dead hold (`sway` is
  ignored). The hands go just outside the other's body box, so arms never cross through the chest. A hugger more than 1.12
  times taller kneels (`kneel: true` forces it, `kneel: false` stops it).
- `push`: no wind-up. Contact is 0.13 s (a linear thrust), then B flies 0.27 s in a straight line (height 0.4) with T arms
  (z ±1.45); `stumble` mode leans with a tween. No bounce on landing.
- `hands`: in/out 0.25 s, `swing` 0 by default. `carry`: lift in 0.45 s, `bounce` 0. `grab`: tweens, the head snap ≤ 0.45.
- Interactions set `ix.verb` (`'hug'`, `'push'`, …), which `pose()` copies to `ch.verb`.

`IX.run` poses A first, then B. Do not give interacting characters `lookAt`, `scared`, `reach`, `hold` or `carry`. To change
what a character does after an interaction, call `S` or `M_` again for that character later in the same shot. The last call
wins, because `pose()` rebuilds from scratch (demo shot 6: push, then kneel).

## 6. Crowds (`lib/crowd.js`)

Build crowds at install time (the demo does it in `install()`; the story installer should do the same):
```js
CROWDS.square = buildCrowd(crowdDeps(), { n: 56, seed: 3, ground: gy, kids: 0.25,
  layout: { type: 'box', x, z, w /* ACROSS the heading */, d /* ALONG it */, heading: -PI / 2 } }); // or { type: 'ring', x, z, r0, r1 }
```
In the shot, give one group state at a time:
```js
crowd('square', [[0, 'walk', { dir: -PI / 2, wrap: 30 }], [wd('stop'), 'freeze', { at: STONE_TOP, react: 0.12 }],
                 [wd('cheers'), 'cheer', { at: STONE_TOP }]]);
crowd('wall', [[0, 'look', { at: [x, 2, z] }], [wd('ran'), 'flee', { from: [x, z], wave: 12 }]]);
```
The states are `stand walk run flee freeze cheer kneel bow look part empty`. `crowd(name, TL, lt)` takes an optional third
argument, the clock. Pass `curT` (with absolute TL times) to carry one walk across several shots (demo shots 0-1). The cost grows
with `lt` (about 3.5 ms per second for 100 people), so start the clock at the first shot of the scene. Every `av_crowd_*` avatar
is used. To keep a named character's avatar out, pass `exclude`.

Crowd motion (FIX_PLAN B1, B10): the default speeds are walk 4.6, run 8, flee 9 u/s (story shots that pass `speed` keep it, and the feet step at the Roblox rate anyway), and the walk clip runs at
the Roblox cadence from the distance each person has covered (`p.s.cdist`), so feet and speed always agree. Runs and flees are
the walk clip played fast with the arm pump and lean, as for the cast. Standing people use the idle clip only (no sway), heads
turn at most 0.45 rad toward an `at` target, `freeze` is a tween with no jitter, and there is no glance back while fleeing.
`cheer` pumps between the cheer clip's crouch and arms-up keys (0.5-0.66 s) with a 0.5 s period, each person ±0.1 s out of
phase.

## 7. FX, the Grey, stone and light (`lib/fx.js`)

`FXS` is created in boot. `CRUST` is the Grey's crust group: patch the sets it can reach once, with `CRUST.add(mesh)`. The demo
patches the ground, the square, the wall and the Stone. All times are in the shot's own timebase (`wd()` and `t`).
```js
CRUST.set({ src: [[BREACH, R]], clear: [P, Rc] });            // per frame; drive R from curT so it keeps growing across cuts
FXS.creak(frontPoint, wd('crept'), t);  FXS.land(feet, t0, t, { big: 1.4 });  FXS.hit(STONE_TOP, wd('crack'), t, { dir });
FXS.stone(CH.mia.g, ease(seg(t, t0, t0 + 1.5)), { from: 'feet' });             // turn to stone (or from: Vector3, a touch)
const got = FXS.flow(hand, chest, wd('light'), t, { n: 46 });                  // healing motes; returns 0..1 arrived
FXS.stone(CH.mia.g, 1, { clear: [chest(), 1.8 * ease(got)] });  FXS.peel(CH.mia.g, t0, t, { n: 46 });
const R = FXS.wave(origin, wd('back'), t, { speed: 9 }); CRUST.set({ src, clear: [origin, R] }); // the climax wave
FXS.glow(pos, t, o); FXS.embers(box, t, o); FXS.motes(box, t, o); FXS.chips(pos, t0, t, { kind: 'paper', life: Infinity }); FXS.sparks(...)
```
Positions can be functions (`() => handPos('dan', 'R')`) to follow a moving hand.

## 8. Names that changed while integrating (to avoid clashes)
- `faces.js` is `FC`, not `FX`. The particle system instance is `FXS`, and the crust group is `CRUST`, not `GREY`, because
  `GREY` was already a hair colour in scene.js.
- The old `GRADE`, `BLOOM` and `LIFT` tables were removed. White `FLASHES` are no longer drawn, and there is no fade at the end.
- The moves module's pose option is `mv:`, the same word as the camera's `mv:`. They live in different objects (pose options
  against SUB specs), so they do not collide.
- `resetStory` now honours `ch.o.noWatch`, so the demo hides the old story's watches.
- `makeChar('mia', { av: 'av2_sophie' })` is now part of the cast, and `av2_sophie` is loaded at boot.

## 9. Frame time and checks
- At 1080x1920 (SwiftShader), demo frames measure 0.75-1.21 s, with the heaviest at the crowd freeze and the healing wave.
- To QA motion against the references, run `python3 -I src/motion_qa.py build/demo.mp4 --clip`, or run it on a story render
  with `--words build/timing.json` (see `web/lab/motionqa/INTEGRATE.md`).
