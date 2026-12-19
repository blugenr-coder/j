# crowd.js: integration notes

Module: `web/lib/crowd.js`. It is a pure ES module with no imports. THREE and the scene.js helpers are passed in as arguments.
Lab: `web/lab/crowd/` holds a copy of scene.js with two changes: asset paths use `../../../`, and the `LAB` object also exports
`RBX, AVMETA, clip, rot, aim, headTex, faceVar, world, ...`. The lab reads `timing.json`, copied from hollow/build, because roles/build has none.
Each test runs with `node web/lab/crowd/run.js web/lab/crowd/tests/<x>.js 270 480`. The runner serves the repo through `page.route`, so it uses no port.

This is what the reference says crowds do (REFERENCE_V2 §3.4): a crowd is background texture with **one group state at a time**, and emptying it is a story beat.

## API

```js
import { buildCrowd, crowdFrame, hideCrowd, crowdCentroid, ROLES, STATE_FACE } from './lib/crowd.js';

// build once (at boot, after loadFaces() and buildCast(): it needs the RBX avatars and the face textures)
const C = buildCrowd(D, o);
//   D = { THREE, RBX, AVMETA, headTex, faceVar, parent: world, AV_SCALE }
//   o = { n: 90,                         // people (60-100 tested)
//         layout: { type: 'box', x, z, w, d, heading, spacing = 1.25, spread = 0.35 }   // heading: 0 faces +Z (atan2(dx, dz))
//               | { type: 'ring', x, z, r0, r1, arc?, arcAt? }                        // facing the centre (round the Stone)
//         positions: [[x, z, heading], ...]   // instead of layout
//         roles: { vest: .27, coat: .25, apron_brown: .24, apron_white: .24 } (default mix) | ['vest', 'coat', ...] per person | 'plain'
//         seed, kids: 0..1 (children share, scaled 0.72), exclude: ['av_crowd_37', ...],
//         near = 60 (max real avatars), lodDist = 30 (beyond it: impostors), ground: (x, z) => y, recvShadow = false, accShadow = false }

// every frame the crowd is on screen, after the camera is placed (the LOD reads camera.position)
const stats = crowdFrame(C, lt, TL, camera, { clip, rot, aim, CLIPS });   // -> { near, far, gone }
//   lt = shot-local seconds; TL = [[t0, state, opts], ...] sorted by t0

hideCrowd(C);              // every frame in stage(), as resetChar does for the cast
crowdCentroid(C);          // { x, z, n } of the people still there (for cameras that follow the mass)
```

### States (one at a time; each person enters it after a stagger)
| state | what it does | opts |
|---|---|---|
| `stand` | idle with per-person stance / breathing; blinks | `at` (heads turn to it) |
| `walk` | one direction; per-person phase, speed ±15 %, stride locked to the ground | `dir` (rad) or `to:[x,z]`, `speed`=1.35, `wrap`=length (endless stream that loops round the layout centre) |
| `run` | same with the R6 run clip (walk→run blend by speed) | `dir`, `speed`=3.6, `wrap` |
| `flee` | turns and runs away from a point, glances back over the shoulder, ¼ run with hands up; face `scared` | `from:[x,z]`, `speed`=4.2, `wave`=14 |
| `freeze` | stops dead mid-stride (the stride pose is held), spring jolt: arms out, torso back, head up; face `shock` | `at` (heads snap to it) |
| `cheer` | 4 kinds per person: R6 jump-for-joy, Y arms, alternate fist pumps, double fist pump; 2.2-2.9 Hz with a hop on each pump; `grin`/`happy` mouth flap at 4-5 Hz | `at` |
| `kneel` | one knee (R6 style: thigh forward, other leg back to the ground), head bowed, hands on the knee | `at` (they turn to face it) |
| `bow` | both knees, torso folded forward, arms down | `at` |
| `look` | turn-to-look: the head leads, then the body comes round; face `worried` | `at:[x,y,z]` |
| `part` | opens a path: everyone within `width`+1.4 of the segment backs off to the side and faces the path | `a:[x,z]`, `b:[x,z]`, `width`=1.6 (half width) |
| `empty` | everyone walks (or runs) to the nearest exit and is removed when they reach it | `exits:[[x,z],...]` or `dir`, `run`, `speed`, `gone`=0.8 |

These options work in every state:
- `react`: the largest random per-person delay in seconds. The default is 0.35.
- `from` + `wave`: the state spreads outward from a point at `wave` units/s (default 18). A kneel or a look then ripples through the crowd.
- `face`: one face name, or a list with one entry per person. It overrides `STATE_FACE`.

Transitions are smooth. Velocity approaches its target in about 0.17 s (0.05 s on a freeze), heading turns at 7/s (3.2/s for `look`), and pose weights blend at 7/s.

### Determinism
Every `crowdFrame` call integrates the whole timeline from t = 0 in fixed 1/60 s steps, so a frame is a pure function of (lt, TL). Nothing is carried between frames except a cache of each person's current face texture, which is visual only. The JS cost grows with lt: for 100 people it is 7 ms at lt = 2 s, 34 ms at 10 s and 69 ms at 20 s. Keep lt shot-local.

### Roles and clothes
`buildCrowd` repaints each avatar's body atlas once for each (avatar, role, variant). It rasterises the part meshes' UV triangles, so it knows which atlas pixel belongs to the torso, an arm or a leg, which side it is on, and how high on the part it sits. Skin pixels and shading are kept.
- `vest`: orange hi-vis vest with two silver bands all round and a front zip. Sleeves are grey, white or brown, trousers dark.
- `coat`: navy coat on the torso and arms, three brass buttons, a lighter collar, dark trousers.
- `apron_brown` / `apron_white`: the bib on the front of the torso, neck straps, a waist tie round the back, and the apron carried down the front of the thighs. Shirts are cream, maroon, olive, mustard, green or charcoal.
- `plain`: the avatar's own clothes with every blue pixel turned brown-grey. **No role uses blue**, which stays Daniel's colour.
To change colours, edit `ROLES` before calling `buildCrowd`, for example `ROLES.vest.torso = 0xff6a00`.

### LOD and cost (measured; 1080x1920, SwiftShader, town square with sun shadows, LAB.frame plus bloom)
| config | frame |
|---|---|
| no crowd | 0.85 s |
| 60 people | 0.99 s |
| 100 people (60 real + 40 impostors) | 1.06 s |
| 100 people, near: 20 | 1.04 s |

- **Near** people are the real avatars: their own accessories and a per-person face texture that changes with the state.
- **Far** people (beyond `lodDist`, or past the nearest `near`) are drawn as impostors. There is one `InstancedMesh` for each R6 part, using the real part geometry, and each person gets the average colour of their own repainted part. The head is instanced with a white-skinned `normal` face that the instance colour tints to the person's skin. Hair is a blob in the average colour of the accessory texture. The whole far crowd is 7 draw calls.
- Most of the cost is rasterising the crowd's pixels, not draw calls. With 100 people, impostors and real avatars cost about the same. The main lever is receiving shadows: it costs about 120 ms per frame and barely shows, so it is off by default (`recvShadow: true` turns it back on). Crowds still cast shadows.

## scene.js changes

```diff
 import * as THREE from 'three';
 import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
 import { Reflector } from 'three/addons/objects/Reflector.js';
+import { buildCrowd, crowdFrame, hideCrowd, crowdCentroid } from './lib/crowd.js';
```

```diff
 // ---------- the cast ----------
+const CROWDS = {};                                         // name -> crowd (built in boot)
+const CH_H = { clip, rot, aim, CLIPS };                    // the joint helpers the crowd poses with
+const crowdDeps = () => ({ THREE, RBX, AVMETA, headTex, faceVar, parent: world, AV_SCALE });
+// the group state for this frame (lt = shot-local seconds); call after the shot's camera is set (stage() sets a provisional one)
+function crowd(name, TL) { const C = CROWDS[name]; C.stats = crowdFrame(C, CUR.lt, TL, camera, CH_H); return C; }
```

```diff
 function stage(t) {
   ...
   allChars.forEach(resetChar);
+  for (const k in CROWDS) hideCrowd(CROWDS[k]);
```

```diff
 // boot, after buildCast():
   buildTown(); buildShopInside(); buildRuizRoom(); buildBedroom(); buildCast(); extraProps(); buildLampFx();
+  CROWDS.square = buildCrowd(crowdDeps(), { n: 90, seed: 1, ground: gy, layout: { type: 'box', x: -17, z: 3, w: 12, d: 10, heading: PI } });
+  CROWDS.stone  = buildCrowd(crowdDeps(), { n: 70, seed: 2, ground: gy, layout: { type: 'ring', x: STONE.x, z: STONE.z, r0: 3, r1: 8 } });
```

The crowd avatars are already loaded: boot loads every `av_crowd_*` in `AVN` plus `NAMED`. The crowd draws from whatever `av_crowd_*` keys are in `RBX`, so to keep a named character's avatar out of the crowd, pass `exclude: Object.values(NAMED).map(crowdAv)`.
If `lab` mode is used, also add `CROWDS, crowd` to `window.LAB`.

What else to watch:
- **Footstep SFX:** `buildEvents` reads strides from `allChars`, so crowd walkers are silent. Put a crowd murmur or footstep bed under crowd shots in audio.
- **Water reflections:** the crowd group is not in `tagged`, so it is visible in reflections like any prop.
- **Group transform:** keep `parent: world` at the origin, untransformed. The impostor matrices are world matrices.
- **A hero inside the crowd:** leave a hole in `positions`, or use `part` with a segment along the hero's path. For a hero walking through a frozen crowd, give `part` a short moving segment: rebuild the TL each frame with `a`/`b` at the hero.

## Usage in SUBS / shot terms

```js
// "At twelve, the whole town stops."  walking crowd, freezes on the word "stops", heads snap to the Stone
SHOTS[n] = (u, t) => {
  const tS = wd('stops', 0, 0.6);
  crowd('square', [[0, 'walk', { dir: -PI / 2, wrap: 30 }], [tS, 'freeze', { at: [STONE.x, 1.8, STONE.z], react: 0.12 }]]);
  ...hero / camera...
  shoot(t);
};
// "Mia pulled the hammer. The crowd went wild."  cheer on "wild"
crowd('stone', [[0, 'look', { at: [STONE.x, 1.2, STONE.z] }], [wd('wild'), 'cheer', { at: [STONE.x, 2, STONE.z] }]]);
// "The Grey came over the wall and everyone ran."  flee from the wall point, rippling outward
crowd('square', [[0, 'stand', { at: WALL_PT }], [wd('ran'), 'flee', { from: [WALL_PT.x, WALL_PT.z] }]]);
// "They knelt."  kneel wave from the front row toward the hero
crowd('square', [[0, 'stand', {}], [wd('knelt'), 'kneel', { at: [DAN.x, DAN.z], from: [DAN.x, DAN.z], wave: 6 }]]);
// "The crowd stepped aside."  a path opens for Daniel, who then walks it (walk('dan', A, B, ...))
crowd('square', [[0, 'stand', {}], [wd('aside'), 'part', { a: [A.x, A.z], b: [B.x, B.z], width: 1.3, from: [A.x, A.z] }]]);
// loss beat: "By night, the square was empty."
crowd('square', [[0, 'stand', {}], [0.2, 'empty', { exits: [[-33, 4], [-1, 4]], run: false, react: 0.9 }]]);
```

## Test strips (270x480; `/tmp/claude-0/s/949951425115/scratchpad/refv/eng_crowd/`)
- Town square, 6 frames per state: `fin_walk.jpg`, `fin_run.jpg` (30% kids), `fin_cheer.jpg`, `fin_flee.jpg`, `fin_freeze.jpg`, `fin_part.jpg`, `fin_kneel.jpg`, `fin_look.jpg`, `fin_empty.jpg`. The single frames are in `fin_<state>/f00N.png`, and `fin_rest.jpg` stacks freeze, part, kneel, look and empty.
- Reference against ours: `compare_ref_vs_ours.jpg`. Its rows are v3 3.8-4.6 s walking against our walk, v3 22.3-22.9 s cheering against our cheer, and v3 71.3-71.9 s running against our flee.
- Open-field strips from the first iteration (8 frames each): `s1_walk.jpg … s8_empty.jpg`.
- A ring of 70 round a point, cheering (for the Stone): `fin_ring_cheer.png` (`tests/tring.js`).
- Role line-up from the front and the back: `t2.jpg`. Close-ups of kneel and bow: `k.jpg`.
- LOD, same frame with all 100 real, 60 real + 40 impostors, and all impostors: `tp.jpg`. Shadow receive on against off: `tp6.jpg`.
- Test scripts: `web/lab/crowd/tests/*.js`. `tf.js` makes the fin strips, `tp7.js` is the timing run, `t2.js` the role line-up and `tk.js` kneel/bow.

## Known limits
- People do not avoid each other while moving. `flee` and `empty` stay readable because everyone moves the same way, but two streams crossing would pass through each other.
- `wrap` teleports a walker from one end of the stream to the other. Make `wrap` longer than what the camera sees.
- Kneel and bow use the R6 pose: the rigid leg sticks out as a thigh, and there is no shin.
- Impostors have no accessories apart from the hair blob, and they always show the `normal` face. Keep `lodDist` beyond the distance at which faces stop reading, about 25-30 units with fov 50 at 1080 wide.
