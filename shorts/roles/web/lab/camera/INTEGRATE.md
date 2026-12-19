# camera.js: camera grammar v2, integration notes

Module: `web/lib/camera.js`. It is a pure ES module: no THREE import, no globals, no state. Vectors are `[x, y, z]` arrays.
Every number in it comes from REFERENCE_V2 §2 or from my own per-frame reads of `work_diag/m_v*.json`, which hold the
measure.py output for the references. Lab: `web/lab/camera/` holds `scene.js` (a copy with the hook below), `index.html`,
`run.js` (Playwright with page.route, no port), `tests.js`, `integ_tests.js` and `helpers.js`.

## API

```js
import * as CAMV2 from './lib/camera.js';
const c = CAMV2.shotCam(spec, lt, dur, ctx); // -> { pos:[x,y,z], target:[x,y,z], up:[x,y,z], fov (deg, vertical), roll (deg) }
CAMV2.applyCam(camera, c);                   // up, position, lookAt, rotateZ(roll), fov, updateProjectionMatrix
```
- `lt` is the time since the cut in seconds (`CUR.st`). `dur` is the sub-shot length (`o.t1 - o.t0`).
- `ctx = { t: absolute seconds (drives the shake), i: shot index (picks the default move), pos(id) -> [x,y,z] (follow fallback) }`.
- Helpers:
  - `ease(name, u)` with names `'lin'`, `'fly'`, `'snap'`, `'out'`, `'io'`, `'in'`. `CURVES` holds the measured tables.
  - `shake(t, amp)` returns a screen offset.
  - `linPath(a, b, t0, t1)` and `polyPath(pts, speed, t0)` give extrapolating paths for the follow-cam.
  - `lagged(path, t, tau, lead)` is a critically damped lag computed by convolution, so the result does not depend on the
    order frames are rendered in.
  - `defaultMove(i)` returns the "never static" default.
  - `lintShots(specs)` checks a whole SUB list against the §2 targets (`TARGETS`).

### Spec fields (a superset of the current SUB fields, same conventions)
`L, L1, a, e, r, P, P1, pan, de, roll:[r0,r1], fov, fov1` mean what they mean in today's `cam()`. Azimuth 0 is +Z and 90 is +X.

The new fields:
| field | meaning |
|---|---|
| `mv` | the move class: `push` (default), `pull`, `dolly`, `fly`, `reveal`, `crane`, `orbit`, `follow`, `truck`, `panf`, `ots`, `scale`, `whip`, `static` |
| `push` | the **subject's** scale change. Half of it is dolly and half is lens zoom (`zm`, default 0.5; `fly` uses `zm: 0`). Reason: a pure dolly of +13% measures only +6% of frame scale on our street, because the background dominates the measurement. With the 0.5 split, `push: 0.18` measures the reference **+13%**. On our sets, measured frame scale ≈ 0.7 x push. |
| `ez` | the easing. Linear by default. `fly`, `snap` and `out` are the fitted curves. |
| `dy` | a camera height change (crane) |
| `shake` | 0-1.5. Peril shots only, at most 3 per video. |
| `path` or `who` | follow modes: the subject's path as a function of local time (prefer `linPath` with the same a/b you give `walk()`) |
| `lag`, `lagT` | camera and look-at lag in seconds (defaults: follow 0.35/0.08, truck 0.15/0.08, panf –/0.18). `rel: false` makes `a` a world azimuth rather than one relative to the direction of travel. |
| `off` | the look-at offset on the subject, `[0, 1.6, 0]` by default |
| `fg` | `ots`: the listener's head. `L` is the speaker's head. `side` ±1, `lat`, `back`, `rise` (all scale with the head-to-head distance). The fov is automatic when omitted. |
| `kid`, `top` | `scale`: the people's ground point and the top of the threat. `az` swings the camera off the kid–threat line, `r`, `camY`. `feetY` 0.86 and `topY` 0.08 are frame fractions from the top. The pitch and fov are solved at the start; the push or pull then travels along the view line. |
| `auto: false` | turns off the default move on a spec that has no move fields |

### Class defaults and what the test renders measure (cv2 LK + RANSAC, measure.py, 270x480)
| class | default | our render | reference |
|---|---|---|---|
| `push` (default) | push 0.18, linear | **+12.3%, 10.3 %/s, thirds 0.33/0.67** | +13%, 11 %/s, thirds 0.35/0.64 (v3) |
| `dolly` | 0.6, linear | +40% in 1.2 s, thirds 0.32/0.66 | +30..+70%, linear (v1 +45%, v3 +51%) |
| `crane` | -0.9, `out`, de +50 | **-68% in 0.87 s, half done 0.87** | v3 155 s: -73% in 0.87 s, half done ~0.85 |
| `reveal` | 0.7, `snap`, L to L1 | tilt 0.91 of the frame height, +40%; tilt curve 0 .005 .009 .013 .022 .027 .110 .319 .540 .766 1 | v4 2.1 s: 0.96 of the height, +35%; 0 .008 .013 .019 .031 .038 .164 .407 .615 .814 1 |
| `scale` | -0.4 (test -0.55) | -43% in 1.33 s, linear; giant in the top 40%, kid at the bottom centre | v2 floodlight pull -40% |
| `orbit` | e 84, pan 18, push 0.16 | +15%, roll 17° | v2/v3 top-downs: yaw 12-32° while pushing |
| `ots` | push 0.09, auto fov | +6.4%, linear | v4 porch OTS +7% over 1.83 s |
| `shake: 1` | 5-9 Hz band | **jitter 3.15 / 7.82 px (x/y)** | v1 91.9 s: 3.50 / 7.01 px, peak ~7.5 Hz |
| `follow` (front 3/4) | lag 0.35, lead | runner stays centred, street streams at 11 px/frame | "the camera travels with them" |
| `follow` with e 78 (overhead) | | whip-track, pan 1.7 widths in 1.2 s | v3 93.1 s overhead whip-track, about 1.2 widths |
| `truck` | a 90 relative to travel, e 0-2 | background at about 9 px/frame | v3 leg truck about 5 px/frame (at 270 wide) |
| `panf` | a fixed P | pan 2.7 widths in 1.2 s | v2 crawl follow-pan about 1 width per second (a slower subject; the pan speed is the subject's angular speed) |
| `fly` | 3.0, `fly` curve, pure dolly | +139% measured (test push 4); curve thirds 0.29/0.65 | v1 +266% measured (inflated by bunting parallax; the door itself grows about 2x) |
| `defaultMove(i)` | push 86% (subject +13..+23%), pull 14%, pan 23%, roll 2-8° on 28% (alternating sign) | | §2.1 targets |

## Code changes scene.js needs

1. Import the module (top of the file, after the other imports):
```diff
 import { Reflector } from 'three/addons/objects/Reflector.js';
+import * as CAMV2 from './lib/camera.js';
+const CAM_V2 = true; // the new story: every sub-shot goes through camera grammar v2
```
2. In `cam()`, add a branch between the `if (!o)` fallback and the legacy `else`. This is exactly what the lab copy
   `web/lab/camera/scene.js` runs (there it is gated by `?camv2=1`). Shots that use the watch insert (`trkW`) or set
   `legacy: true` keep the old path.
```diff
   if (!o) { // fallback ...
     ...
-  } else {
+  } else if (CAM_V2 && !o.s.trkW && !o.s.legacy) { // ---- camera grammar v2 (lib/camera.js) ----
+    const s = o.s, O = frameOf(s.fr), A = a => a && (O ? [a[0] + O.x, a[1] + O.y, a[2] + O.z] : a);
+    const spec = { ...s, L: A(s.L), L1: A(s.L1), P: A(s.P), P1: A(s.P1), fg: A(s.fg), kid: A(s.kid), top: A(s.top) };
+    if (s.trk) { const ch = s.trk[0] === 'dog' ? { g: dog } : CH[s.trk[0]], of = s.trk[1] || [0, 1.5, 0], w = s.trk[2] ?? 1, p = ch.g.position; spec.L = (spec.L || [p.x, p.y, p.z]).map((x, j) => lerp(x, [p.x, p.y, p.z][j] + of[j], w)); }
+    const c = CAMV2.shotCam(spec, CUR.st, Math.max(0.01, o.t1 - o.t0), { t: curT, i: CUR.i * 7 + CUR.k, pos: id => { const p = (id === 'dog' ? dog : CH[id].g).position; return [p.x, p.y, p.z]; } });
+    CAMV2.applyCam(camera, c); _c0.set(c.target[0], c.target[1], c.target[2]); return;
+  } else {
     const s = o.s, su = CUR.su, O = frameOf(s.fr);
```
   (`_c0` is set because `renderFrame` reads it for the `macro` shadow test.) The old `shake` sine and the `crash` zoom are
   left alone on the legacy path; under v2 they are replaced by `shake:` and `mv:'dolly'`/`'fly'`.
3. Remove or relax the now-inert defaults. Under v2, a sub-shot with no move fields gets `defaultMove()`, so nothing is
   static unless `mv: 'static'` (≤ 5%, deliberate beats only).
4. Optional lint in the build: `CAMV2.lintShots(Object.values(SUB).flat())` reports fails against §2 (push share 65-80%,
   pulls 12-16%, pans 20-25%, rolls 25-30%, 4-7 big moves, 2-3 big pulls, ≤ 1 eased move, ≤ 3 shake shots).
5. A follow-cam needs a path that is valid at every frame time. Give the same endpoints and time window as the `walk()` call
   in `SHOTS[i]`. A helper keeps the two in sync:
   `const RUN = CAMV2.linPath([-6,0.16,4.2], [26,0.16,4.2], 0, 2.0)` defined at the SUB, used in both places.

## Usage in SUB terms (the new story)

```js
const RUN = CAMV2.linPath([-6, 0.16, 4.2], [26, 0.16, 4.2], 0, 2.0);   // Daniel sprints to the Stone
SUB[12] = [
  { tag: 'sq', L: [0, 2, 0], a: 160, e: 6, r: 10 },                       // no move given -> default push/pan/roll
  { at: 'run', tag: 'run', mv: 'follow', path: RUN, a: 35, e: 6, r: 6, off: [0, 2, 0] },  // ride ahead of him, 3/4 front
  { at: 'faster', tag: 'over', mv: 'follow', path: RUN, a: 200, e: 78, r: 9, off: [0, 0.5, 0] }, // overhead whip-track
];
// SHOTS[12]: if (tagIs('run', 'over')) walk('dan', v3(-6,0.16,4.2), v3(26,0.16,4.2), CUR.lt / 2.0, CUR.lt, { speed: 16 });
SUB[20] = [ { tag: 'mia', mv: 'ots', fg: MOM_HEAD, L: MIA_HEAD } ];                      // dialogue: OTS + push 9%
SUB[31] = [ { tag: 'grey', mv: 'reveal', L: [x, 3, z], L1: [x, 24, z], a: -90, e: 4, r: 12 } ]; // first sight of the Grey's height
SUB[32] = [ { tag: 'huge', mv: 'scale', kid: [22, 0.16, 4], top: [29, 26, 4], az: 20, push: -0.55 } ]; // "as tall as the wall"
SUB[60] = [ { tag: 'alone', mv: 'crane', L: MIA_FEET, a: -70, e: 8, r: 4 } ];            // "I'm the only one left"
SUB[44] = [ { tag: 'crack', L: [20, 1.8, 4.2], a: -70, e: 10, r: 5, push: 0.25, shake: 1 } ]; // the one peril beat (≤ 3 shots)
SUB[50] = [ { tag: 'stone', mv: 'dolly', L: STONE, a: 180, e: 2, r: 6 } ];               // reveal word, +40% linear
SUB[5]  = [ { tag: 'town', mv: 'orbit', L: SQUARE, a: -70, r: 16 } ];                   // top-down turntable on the crowd
```

## Test strips (all 270x480, ≤ 48 frames, at /tmp/claude-0/s/949951425115/scratchpad/refv/eng_camera/)
- Final pass `r4/` (every class): `<name>.mp4`, `<name>_strip.jpg`, `<name>_vs.jpg` (reference strip on top, ours below),
  `m_<name>.json` (per-frame measurement). Names: push, dolly, crane, reveal, scale, follow, followo, truck, panf, orbit, shake, fly.
- OTS after its final geometry: `r9/ots_vs.jpg`.
- Integration through the real `cam()` hook on the old story's SUB lists: `r5/integ_shot0_strip.jpg`, `r5/integ_shot5_strip.jpg`.
- Contact sheets: `r2/vsA.jpg`..`vsC.jpg`, `r3/vsD.jpg`, `r4/vsE.jpg`, `r5/vsF.jpg`.
- Re-run: `node web/lab/camera/run.js web/lab/camera/tests.js <outdir> 270 480 [names]`. For integration add
  `CAMV2=1` and use `integ_tests.js`. Measure with
  `python3 measure.py x.mp4 m.json; python3 summ.py m.json`; the scripts are in
  `/tmp/claude-0/s/949951425115/scratchpad/eng_camera_scripts/`, and side-by-sides come from `side.py <dir>`.

## Known limits
- `ots`: R6 shoulders are wide. With the defaults, the listener's arm is a left-edge strip of about 25-30% of the width.
  That is the v4 porch level (about 25%), above the doc's 15% rule. Raise `lat` for a thinner edge.
- The `truck` measurement on leg close-ups is unreliable: the walkers fill the frame and RANSAC locks onto them. The same
  problem is noted for v3. Verify trucks by eye.
- Follow and pan speeds follow the subject's speed and distance. Keep runners at least about 10 studs from a `panf` camera
  to stay near the reference pan rate of about 1 width per second.
- The lab boots with `hollow/build/timing.json`, read only, because `roles/build/timing.json` does not exist yet.
