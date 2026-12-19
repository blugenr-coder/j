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

The fields `L, L1, a, e, r, P, P1, pan, de, roll: [r0, r1], fov, fov1` keep their meanings. Azimuth 0 puts the camera on +Z of `L`,
and 90 puts it on +X. The new fields are:

| `mv` | what it does | typical spec |
|---|---|---|
| (none) | the "never static" default: a seeded push of +13 to +23% (or a small pull), a pan on 23% of shots, a roll on 28% | `{ L, a, e, r }` |
| `push` / `pull` | a linear push or pull; `push` is the subject's scale change | `{ L, a, e, r, push: 0.18 }` |
| `dolly` | a big linear push: the crash / reveal word (4-7 per video) | `{ mv: 'dolly', L, a, e, r, push: 0.6 }` |
| `fly` | the one eased fly-through | `{ mv: 'fly', L, a, r }` |
| `reveal` | a tilt-up height reveal (snap curve), `L` to `L1` | `{ mv: 'reveal', L: feet, L1: head, a, r }` |
| `crane` | a crane-up pull of -0.9 ("alone", "everyone cheered") | `{ mv: 'crane', L, a, r }` |
| `orbit` | a top-down turntable (e 84, pan 18) | `{ mv: 'orbit', L, a, r, pan: 22 }` |
| `follow` | rides with a runner, lagged, a/e relative to the direction of travel | `{ mv: 'follow', path, a: 30, e: 7, r: 6.5, off: [0, 1.2, 0] }` |
| `truck` | alongside a walker or runner (a 90 / -90) | `{ mv: 'truck', path, a: -90, r: 5 }` |
| `panf` | a fixed camera `P` that pans after the subject | `{ mv: 'panf', P, path }` |
| `ots` | over the shoulder: `fg` = the listener's head, `L` = the speaker's face, auto lens | `{ mv: 'ots', fg: [...], L: [...] }` |
| `scale` | a huge thing over small people: `kid` = the people's ground point, `top` = the top of the threat | `{ mv: 'scale', kid, top, r, az: 20, push: -0.45 }` |
| `whip`, `static` | a whip pan, and a deliberate hold (5% of shots at most) | |

Other keys: `ez` (`'lin'` by default, or `'fly' | 'snap' | 'out' | 'io' | 'in'`), `dy` (crane height), `shake` (0-1.5, peril only,
at most 3 shots), `zm` (the zoom share of a push, 0.5 by default), `auto: false` (no default move), `look`, `lights` (§4),
`keepNear` and `clearR` (as before).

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

Lint a whole cut against REFERENCE_V2 §2 with `CAMV2.lintShots(Object.values(SUB).flat())`.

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
- Shots that use the old `talk:` option keep the old mouth code.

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
