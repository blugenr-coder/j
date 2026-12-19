# lib/moves.js: integration

`web/lib/moves.js` holds locomotion and big full-body actions for the R6 rigs. It is a pure ES module with no globals and no
THREE import. Every move is a function of local time that returns a **move descriptor** (plain data).
`applyMove()` writes that descriptor into the pose buffer `ch.B` and the root group `ch.g`, using scene.js's own `clip / aim / rot`.

## API

```js
import * as MV from './lib/moves.js';
// descriptor: { base:[[clip,time,w,s,only]], aim:[[bone,x,y,z,w]], rot:[[bone,x,y,z]], hip, body:{x,y,z,rx,ry,rz,pivot},
//               fwd, side, lift, yaw, face, mouth }
MV.applyMove(B, g, m, H, w = 1, root = null)   // H = { THREE, clip, aim, rot, CLIPS }; root = {x,y,z,ry} or null (add to g as S() left it)
MV.mix(a, b, u)        // cross-fade two moves (u 0 -> a, 1 -> b)
MV.layer(...ms)        // stack moves (walk legs + point on top)
MV.strideOf(CLIPS, 'walk', sc, s) / MV.natSpeed(CLIPS, 'walk', sc, 0.88)   // the speed that gives the reference 0.88 s walk cycle
MV.RIG                 // { torsoY: 3, hipY: 2, legLen: 2, armReach: 1.5 } (studs)
```

| function | what it does | key options (defaults) |
|---|---|---|
| `walkCycle(o)` | the R6 walk clip, stride locked to the ground covered, head counter-sway, bob. `w` < 1 blends to idle (starts and stops) | `dist` (scene units walked), `sc`, `ph`, `clips`, `amp` 0.75, `sad`, `t`, `w` |
| `sprint(o)` | a procedural run or sprint: legs split ±A with a flight phase, arms pumping opposite the legs, a forward lean from the feet, bob and shoulder twist. The cadence comes from the ground speed. At 7 u/s a cycle takes about 0.5 s (Roblox run: 0.53 s) | `dist`, `sc`, `ph`, `amp` 1 (0.6 = jog), `lean` 1, `flight`, `w` |
| `pathWalk(pts, t, o)` | position on a polyline `[[x,z],...]` with rounded corners. The speed ramps in and out. `dist` is the arc length of the smoothed curve, so the stride lock holds through turns (foot-slide error under 0.0005 u per frame) | `speed` 1.6, `t0`, `round` 0.8, `accel` 0.25. Returns `{x,z,ry,dist,s,moving,done,u,len,T}` |
| `turn(t, o)` | a fast body turn (180° in 0.5 s, v3) with a step in place, the head leading | `t0`, `dur` 0.5, `angle` π |
| `jump(t, o)` | a 0.18 s crouch anticipation (hips drop, arms swing back), then a parabolic arc of `dur`. A jump that travels becomes a **leap**: legs split, arms thrown forward, body pitched in (v1 36.3 s). An in-place jump puts the arms straight up and tucks the legs. It ends in a landing squash (knee-less squat, 2 frames down, then a spring back) | `t0` (take-off), `h` 0.9, `fwd`, `dur` 0.6, `crouch` 0.18, `leap` (auto from `fwd`), `squash` 1 |
| `fall(t, o)` | arms windmill for `teeter` s on the edge, then a rigid-body arc under gravity from `y0` (rotating about the centre of mass, `spin` extra flips, limbs flailing). It lands flat on its back or front with one bounce, and the limbs slap out | `t0`, `y0` 3, `fwd` 1.5 (negative = backward), `v0` 1.2, `g` 13, `spin` 0, `land` 'back'/'front', `sc`, `teeter` 0.35, `airFace` 'scared', `endFace` 'closed' |
| `stumble(t, o)` | walking, then a trip at `t0`: the body pitches over the planted foot, the arms fly out, the back leg kicks up. A catch step follows and the walk resumes. Includes the walk; `m.fwd` = ground covered since t = 0 | `t0`, `speed` 1.6, `sc`, `ph`, `clips`, `face` 'shock' |
| `crawl(t, o)` | on hands and knees (a diagonal gait, head up), or `belly: 1`: an army crawl where the arms reach ahead and sweep out in the ground plane, the chest rolls and the legs scissor | `dist`, `sc`, `ph`, `belly`, `w` (blend down) |
| `kneel(t, o)` | both knees down (shins fold out of sight behind) and/or a bow at the hips (`deep` takes the hands toward the ground). `t1` stands back up. `kneel: 0` gives a standing bow | `t0`, `dur` 0.5, `kneel` 1, `bow` 0, `bowT`, `deep` 0, `t1` |
| `slump(t, o)` | a death without gore (v3): the legs give, the body drops onto its seat with the legs out, the head bows, the arms go limp. `side` 0.6 keels over sideways; `back` leans against a wall | `t0`, `dur` 0.55, `side` 0, `back` 0, `lean` 0.22, `headDrop` 0.35, `endFace` 'closed' |
| `recoil(t, o)` | a frightened jump back: a 2-frame dip, the face snaps, a hop back `back` u with the arms flung up in front of the face (spring overshoot), the body leaning away, then a cowering squat with a tremble | `t0`, `back` 0.7, `h` 0.18, `turn` 1, `face` 'scared' |
| `pointShout(t, o)` | the arm snaps along `dir` (character-local `[right, up, forward]`) in about 0.15 s with overshoot. The body leans in and the other fist pulls back. The mouth flaps at `hz` (4.5) for `dur` s and the arm jabs on each flap | `t0`, `dur` 1.2, `dir` [0,0.2,1], `hz` 4.5, `arm` 'R', `faceOpen` 'shock', `faceShut` 'worried' |
| `cheer(t, o)` | fists pump overhead at 2.3 Hz (per-person rate and phase), with a hop on each pump and the head up | `t0`, `ph`, `hz` 2.3, `jump` 1, `alt`, `face` 'happy' |
| `lookAround(t, o)` | **1-frame** head snaps (v4 39.0 s) to hashed targets, each held 0.35-0.8 s; the chest follows 25% on a quick spring. Layer it over `base` | `t0`, `seed`, `amp` 1, `body` 0.25, `base` (a move, e.g. `idleBase(t)`), `face` |
| `idleBase(t, o)` | the idle clip (for layering) | `ph` |

Conventions: `fwd/side/lift` are in **scene units** along the character's heading. `body` is in **studs**, in the rig-root frame
(+y up, −z forward). Rotations are in radians (`rx` < 0 pitches forward, as the Torso joint does). Face keys are scene.js
base keys (`scared`, `shock`, `closed`, `worried`, `happy`, `sad`), so `ch.setFace` maps them through each avatar's `fmap`.

## Changes to scene.js

1. Import, at the top next to the other imports:
```diff
 import { Reflector } from 'three/addons/objects/Reflector.js';
+import * as MV from './lib/moves.js';
```

2. Pass the helpers in, right after `function aim(...)` (about line 677):
```diff
+const MVH = { THREE, clip, aim, rot, CLIPS }; // helpers lib/moves.js applies its moves with
```

3. A `mv` pose option in `pose()`, just before `// --- authored head direction on top ---` (about line 853), after the
   arm actions, so a move wins over the shorthand flags but authored `headX/headY` still go on top:
```diff
+  // --- big body moves (lib/moves.js): p.mv = one move descriptor or an array (applied in order, each with its own m.w) ---
+  if (p.mv) for (const m of [].concat(p.mv)) if (m) {
+    MV.applyMove(B, g, m, MVH, m.w ?? 1);
+    if (m.face && !p.face) ch.setFace(m.face);       // the move's face snaps on its beat (1 frame); an authored p.face wins
+    if (m.mouth) ch.faceVar('m');                    // mouth-open flap (no-op when the face has no variant)
+  }
   // --- authored head direction on top ---
```
   pose()'s idle layer and glances run earlier. A move with base clips (walkCycle, stumble, idleBase) overwrites them at
   w = 1. Additive-only moves (lookAround without `base`, cheer, recoil...) sit on top of the idle, which is intended.

4. Optional helpers (put them next to `walk()`, about line 993):
```js
// walk (or o.run: sprint) along a polyline, the stride locked, the corners rounded; o.mv adds moves on top (e.g. a point)
function walkPath(id, pts, t, o = {}) {
  const ch = CH[id], q = MV.pathWalk(pts, t, o);
  const loco = o.run ? MV.sprint({ dist: q.dist, sc: ch.sc, ph: ch.ph, amp: o.amp ?? 1, w: q.moving })
                     : MV.walkCycle({ dist: q.dist, sc: ch.sc, ph: ch.ph, clips: CLIPS, t, w: q.moving, sad: o.sad, amp: o.amp });
  return S(id, v3(q.x, o.y ?? 0.16, q.z), q.ry, { t, ...o, mv: [loco, ...[].concat(o.mv || [])] });
}
// a move that carries its own root motion, from a fixed start (jump, fall, recoil, stumble...)
function M_(id, pos, ry, m, o = {}) { return S(id, pos, ry, { t: CUR.lt, ...o, mv: [].concat(m) }); }
```
   Do not also pass `walk:` / `run:` in the same `S()` call as a locomotion move: pose()'s own walk layer would add a
   second bob.

Nothing else changes: resetChar() already resets `g.position/rotation`, and `applyMove` only touches `rotation.y`
(whole-body pitch and roll go through the Torso joint, which is the rig root), so `lie` and the reflection twins keep working.

## Usage in shot terms

```js
SHOTS[40] = (u, t) => {           // "Daniel RAN. Behind him, the Grey ate the street."
  const tR = wd('ran', 0, 0.1);
  walkPath('dan', [[0, 0], [6, 0], [9, -4]], t, { t0: tR - 0.25, speed: 7, run: 1, round: 1.2, face: 'scared' });
};
SHOTS[41] = (u, t) => {           // "Mia jumped the crack"
  M_('mia', v3(2, 0.16, 0), -PI / 2, MV.jump(t, { t0: wd('jumped', 0, 0.3), h: 0.8, fwd: 1.6 }));
};
SHOTS[42] = (u, t) => {           // "...and he fell off the wall."  (on the wall top: y = wall height)
  const W = 2.4; M_('dan', v3(-0.5, W, 0), PI / 2, MV.fall(t, { t0: wd('fell', 0, 0.3), y0: W, fwd: -1.6, spin: 0, sc: CH.dan.sc }));
};
SHOTS[43] = (u, t) => {           // "Every grown-up in town knelt."  (crowd: per-person stagger, one group state)
  CROWD.forEach((id, k) => M_(id, POS[k], RY[k], MV.kneel(t, { t0: wd('knelt', 0, 0.4) - 0.1 + 0.05 * (k % 5), bow: 1 })));
};
SHOTS[44] = (u, t) => {           // "Old Mr Hale just sat down."  (death: no body, no gore)
  M_('hale', v3(0, 0.16, 0), 0.3, MV.slump(t, { t0: wd('sat', 0, 0.4) - 0.1 }));
};
SHOTS[45] = (u, t) => {           // '"THERE!" Mia pointed at the wall.'  (mouth flaps 4.5 Hz on the quoted word)
  M_('mia', v3(0, 0.16, 0), 0.4, MV.pointShout(t, { t0: wd('there', 0, 0.2) - 0.05, dur: 0.6, dir: [-0.5, 0.3, 1] }));
};
SHOTS[46] = (u, t) => {           // "He looked left. Right. Nothing."
  S('dan', P0, 0, { t, mv: MV.lookAround(t, { seed: 4 }), face: 'worried' });
};
SHOTS[47] = (u, t) => {           // "The whole square cheered" (crowd group state)
  CROWD.forEach((id, k) => S(id, POS[k], RY[k], { t, mv: MV.cheer(t, { t0: wd('cheered', 0, 0.3), ph: CH[id].ph }) }));
};
// combining: walk legs + a point on top; a cross-fade from walking into a recoil over 0.15 s
S('dan', p, ry, { t, mv: MV.layer(MV.walkCycle({ dist, sc, ph, clips: CLIPS, t }), MV.pointShout(t, { t0: 0.4, dir: [1, 0.2, 0.5] })) });
S('dan', p, ry, { t, mv: MV.mix(MV.walkCycle({ dist, sc, ph, clips: CLIPS, t }), MV.recoil(t, { t0: tS }), (t - tS) / 0.15) });
```

Timing rules taken from REFERENCE_V2 §3.2: walk cycle 0.85-0.9 s (`MV.natSpeed(CLIPS,'walk',sc)` gives the matching speed);
gesture or arm snap about 0.3 s; head turn 1 frame; 180° turn 0.5 s; jump arc 0.6 s; drop about 0.5 s. Start each action
0.05-0.1 s **before** its beat word, so the key pose lands on the word.

## Test bed and strips

The test bed is lean: `web/lab/moves/test.html` and `harness.js`, with the R6 rig code (`loadClips`, `clip`, `rot`, `aim`,
`spr`, the joint lookup from `makeChar`) copied verbatim from scene.js, `av2_daniel` plus `av_crowd_07`, and a checker ground.
I did not hook it into a full copy of scene.js. That copy needs the whole town, timing and all the shots to load, which is
too heavy for 60-frame tests on a shared CPU.

Render a strip with `node web/lab/moves/strip.cjs <test> <t0> <t1> <n> <outdir>`. It serves files through Playwright
`page.route` interception, so it uses no port. Make a sheet with `web/lab/moves/sheet.sh <test> <t0> <t1> <n> <cols>`.
Tests: run jog path jump fall stumble crawl belly kneel bow slump slumpside recoil point cheer look.

Strips (270x480 frames, 180x320 sheets) are in `/tmp/claude-0/s/949951425115/scratchpad/refv/eng_moves/`:
- `<test>/` frames and `<test>_sheet.jpg` for every test above
- side by side with the reference (reference row on top): `cmp_jump.jpg` (v1 36.2 s), `cmp_sit.jpg` (v3 45.2 s), `cmp_run.jpg`
  (v3 93.0 s), `cmp_fall.jpg` (v1 40.5 s), `cmp_crawl.jpg` (v2 15.1 s), combined in `cmpA.jpg`, `cmpB.jpg`, `cmpC.jpg`
  (cmpC: the revised leap and slump)
- `t2.mjs` is a node check: every move × 90 time samples through `applyMove` gives finite values, and `pathWalk`'s
  stride lock holds.
