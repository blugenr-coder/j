# interact: two-person interactions (hug, carry, pull up, push, hold hands, grab arm)

Module: `web/lib/interact.js` (an ES module that imports only `three`). Every function is a pure function of time and returns
**plans**, which are data. A plan is written into the pose buffer by `applyIX()` from one line inside `pose()`. No state is kept
between frames, so rendering stays deterministic. Lab copy with the hook already in it: `web/lab/interact/scene.js` (and `index.html`).

## 1. Changes to scene.js (2 lines, plus 1 optional)

```diff
 import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
 import { Reflector } from 'three/addons/objects/Reflector.js';
+import { applyIX, IX } from './lib/interact.js';
```

In `pose(ch, p)`, after the arm actions and the `p.ride` block, just before the authored head direction:

```diff
     aim(B, 'ArmL', 1.12, -0.1, 0.6, w); aim(B, 'ArmR', 1.12, 0.1, -0.6, w); rot(B, 'Torso', -0.16 * w); rot(B, 'Head', 0.1 * w, 0, (p.rideLean ?? 0.18) * w);
   }
+  if (p.ix) applyIX(ch, B, p.ix); // two-person interactions (lib/interact.js)
   // --- authored head direction on top ---
   if (p.headX || p.headY) rot(B, 'Head', -(p.headX || 0), p.headY || 0, 0);
```

Optional, for lab work: add `IX` to the `window.LAB = { ... }` object.

The new `p.ix` pose option takes a plan. Nothing else changes, and every existing pose option still works under it: the plan
only overrides the joints it names, with its own weights. The walk or idle clip keeps playing on the other joints, and the
`lifePass()` breathing and blinks still go on top.

**Rules for the integrator**
- **Order:** pose the plan's A character first, then B. A carried rider (`carry`) is mounted on the carrier's *real* torso
  matrix, and `reach({ ch, at })` targets read the other body. Both need the other character posed already in this frame.
  `IX.both()` and `IX.run()` keep this order for you.
- Do not give an interacting character `lookAt` (lookPass would turn the head the plan has set), `scared`, `reach`, `hold` or
  `carry`/`ride` (the old piggyback options): those fight over the same arms.
- Faces: plans set a face only if you pass `faceA` / `faceB` in the options (push sets `shock` on B after the hit by default).
  Key face snaps to words as usual: `faceB: lt > wd('pushed') ? 'shock' : undefined`.

## 2. API

All functions use `(A, B, posA, posB, t, opts)`, where A and B are `CH[id]` (only `.sc` is read). Positions are world
`THREE.Vector3`s at the feet. `t` is shot-local seconds, and `opts.at` is the trigger time (a number, or `wd('word')`). Each
function returns `{ a, b }`. Pose each side with `S(id, plan.pos, plan.ry, { t, ...poseOpts, ix: plan })`, or use
`IX.both(S, idA, idB, r, poseA, poseB)`.

| call | who keeps / who is solved | timing (spring-driven) | options |
|---|---|---|---|
| `hug(A, B, posA, posB, t, o)` | B stays at posB. A closes the gap from posA to contact; A's arms go over B's shoulders and B's arms round A's back (they swap when A is the smaller one). A hugger more than 20% taller kneels and bends; a much smaller one hugs the waist and looks up | arms open at `at-0.3`, wrap in about 0.3 s (v1 s111); a squeeze with overshoot on contact, then a slow 0.55 Hz sway | `at, mutual (true), sway, squeeze, lift (0..1, catch-and-hug: B comes off the ground, legs kicking), release, zone / zoneB ('neck'\|'chest'\|'waist'\|'legs'), faceA, faceB` |
| `holdHands(A, B, posA, posB\|null, t, o)` | A stays at posA. With `posB = null`, B is placed at the solved side spacing; otherwise B stays at posB. The two hands meet at the lowest point both straight arms reach (`meet()`), which is exact for any pair of heights | hands spring together over about 0.25 s from `at` ("takes his hand"); the joined hands swing with the stride | `ry (pair heading), side ('R': B on A's right), lead (B trails, studs*sc), at, release, ph (stride phase in cycles: pass dist / 0.9), swing, look (0..1: heads turn to each other), ryB` |
| `carry(A, B, posA, t, o)` | A stays at posA / `ry` (A can walk). B is **mounted** on A's real torso, so A's walk bob and lean carry it | hop-on from `at` over about 0.45 s, on an arc from `o.from` (default: behind A for `back`, in front for `arms`); with no `at` B starts mounted | `mode ('back' piggyback: rider's arms over the shoulders, legs round the waist, A's hands under the knees, the rider's head beside A's \| 'arms' cradled: across A's forearms, one arm round the neck, legs over A's right arm), ry, at, from, bounce` |
| `pullUp(A, B, posA, t, o)` | A kneels at posA facing `ry`; the edge is `o.edge` (1.35 studs*sc) ahead at posA's height. B hangs below it against the wall. B's height comes from the joined grips, and A slides along the edge normal so both reaches stay exact (`reachShift()`) | `dt < 0`: hanging (slow leg swing; `struggle` shakes the arms). 0-0.2 s heave, 0.2-0.45 s B dives over the edge while A stands and leans back, then the hands release; 0.45-0.65 s B kneels; about 1.05 s B is standing and A has stepped back (v1 s87-88 is about 0.5-0.7 s) | `ry, at, edge, struggle (0..1), faceA, faceB` |
| `push(A, B, posA, posB, t, o)` | B stays at posB until the hit. A slides in from posA to the contact distance (straight arms on B's chest) from `at-0.7` to `at-0.25` (`solve:false` turns this off) | wind-up 0.18 s, then a thrust spring (0.1 s); 0.12 s in contact (B driven back), then the flight | `mode ('fly': ballistic, flips to horizontal, arms out, lands on the back (land 'lie') or seated (land 'sit'), 0.5 s (v1 s113) \| 'stumble': staggers back about 0.9 units over 0.65 s, arms windmilling, springs upright), at, dist, dur, height, contact, land, faceB` |
| `grabArm(A, B, posA, posB, t, o)` | B stays (pulled toward A if `pull`). B's near arm swings a little toward A and its wrist is the contact point; A's hand lands on it exactly, and A steps in if needed | the hand shoots out in about 0.2 s (v1 s108); the tug follows 0.12 s later; B's head and chest turn to A | `at, hand, arm, tug (0.35), pull (0..1), release, ryA, ryB, faceA, faceB` |
| `reach(side, target, w)` | one arm onto a world point, or onto another body's torso-local point `{ ch, at: [x, y, z] }` (studs, like `[0.6, 0.3, -0.6]` = front of the right chest); push it into any plan's `ik` | | |
| `empty(pos, ry)` | an empty plan to fill by hand (`ik.push(reach(...))`, `bones`, `add`) | | |
| `kneel(k, lean, front)` | bone targets for a one-knee kneel (k 0..1) plus the root drop (`dy` studs: `lift = (0, dy*sc, 0)`) | | |
| `run(S, CH, spec, t, wd)` | spec-driven form (below) | | |

Helpers: `fwd(ry)`, `right(ry)`, `heading(from, to)` (equals `face2() + PI`), `armIK(side, torsoLocal)`, `legAim(dir)`,
`meet()`, `reachShift()`, `body()` (FK model), `R6` (rig constants), `spr` (the same spring as scene.js).

**Contact model.** R6 arms are rigid, with no elbow. An arm swings about torso-local (±1.3, 0.61) studs, which matches
`aim()`'s pivot, and the grip is 1.365 studs from there. `applyIX` solves each `ik` entry against the body's **real** current
torso (after the walk or idle clip and the plan's own torso). The hand then lands on the target whatever the base layer did.
The interaction functions place the bodies so that the target is at arm's length: `meet()` in hold-hands, `reachShift()` in
pull-up and grab, the contact distance in hug and push. Measured in the lab, hold-hands hands are within 0.02 units of each
other (`t_dbg.js`).

## 3. Usage in shot terms (SCRIPT.md lines)

```js
// 36 "Everybody except Mia." Mia runs into frame and takes his hand; they walk on (truck along them)
{ const hd = PI / 2, d = lt * 0.9, pD = v3(-10, 0, 4).add(IX.fwd(hd).multiplyScalar(d));
  const r = IX.holdHands(CH.dan, CH.mia, pD, null, lt, { ry: hd, at: wd('mia'), ph: d / 0.9, look: 0.6 });
  // before the take, Mia runs in on her own path; she arrives at r.b.pos at wd('mia')
  if (lt < wd('mia')) walk('mia', v3(-8, 0, 6), r.b.pos, ease(clamp(lt / wd('mia'))), lt, { speed: 13 });
  else S('mia', r.b.pos, r.b.ry, { t: lt, walk: 0, dist: d, ix: r.b, face: 'c_grin' });
  S('dan', r.a.pos, r.a.ry, { t: lt, walk: 0, dist: d, ix: r.a, face: 'c_happy' }); }

// 41 "Every morning, I held Mom's stone hand." Mia hugs Mom's (statue's) legs, Daniel takes the stone hand
IX.run(S, CH, { kind: 'hug', a: 'mia', b: 'mom', pa: [2, 0, 1.2], pb: [2, 0, 0], at: 0.1, mutual: false, zone: 'legs' }, lt, wd);
{ const p = IX.empty(v3(2.9, 0, 0.6), 0); p.ik.push(IX.reach('R', { ch: CH.mom, at: [1.5, -0.9, -1.4] })); S('dan', p.pos, p.ry, { t: lt, ix: p }); }
//   (mom is posed first; `at` is a point on her torso frame, studs: here roughly her outstretched right hand)

// a push (v1 s113 grammar): the shove lands on the word, the victim flies 0.5 s
IX.run(S, CH, { kind: 'push', a: 'dan', b: 'kid3', pa: [0, 0, 1.2], pb: [0, 0, 0], at: 'pushed', mode: 'fly', faceB: 'shock' }, lt, wd);

// pull-up at the wall (A kneels on the wall top at y = 3, facing out along ry; B hangs on the outside face)
IX.run(S, CH, { kind: 'pull', a: 'dan', b: 'mia', pa: [0, 3, -6], ry: PI, at: 'pulled', struggle: 1 }, lt, wd);

// carrying a stone person / a tired kid down: piggyback while walking (pose A with walk options through poseA)
IX.run(S, CH, { kind: 'carry', a: 'dan', b: 'mia', pa: [x, 0, z], mode: 'back', ry: hd, poseA: { walk: 0, dist: d } }, lt, wd);

// catch-and-hug on "Mom!": Mia runs in, Mom kneels and lifts her
IX.run(S, CH, { kind: 'hug', a: 'mom', b: 'mia', pa: [0, 0, 1], pb: [0, 0, 0], at: 'mom', lift: 0.7, faceB: 'c_cry' }, lt, wd);
```

Shot-table form: put `ix: { kind, a, b, pa, pb, at: 'word', ...opts }` in a sub-shot spec and call `IX.run(S, CH, spec.ix, lt, wd)`
from the shot function. Times given as words go through `wd()`.

## 4. Verified (lab renders at 270x480, sun + plain floor, town hidden)

Side-by-side sheets against the reference moments (top row: reference at 10 fps; bottom row: ours at 10 fps):
- `/tmp/claude-0/s/949951425115/scratchpad/refv/eng_interact/cmp/hug.jpg`: v1 130.2 s "So I hugged him". The arms open, then
  wrap over the shoulders in about 0.3 s, then a held squeeze. Matches.
- `.../cmp/push.jpg`: v1 132.8 s "I pushed him into the light". Shove, about 0.12 s of contact, then a 0.5 s backward flip to
  lying. Ours flies a little lower than the reference.
- `.../cmp/pull.jpg`: v1 97.8 s "He pulled me up". In ours the puller kneels at the edge (the reference puller stands and hauls
  a chain): hanging, heave, dive over the edge, knees, stand, in about 1 s. Same beats, and the hands stay joined the whole way.
- `.../cmp/grab.jpg`: v1 126.4 s "he grabbed my arm". The hand lands in 0.2 s, the arm is tugged, the head turns. Matches.
- `.../cmp/piggy.jpg`: v3 59.5 s "on his back". The rider's arms are over the carrier's shoulders, the head is beside his, and
  the legs are round his waist. Carried while walking.
- `.../cmp/hands.jpg`: v3 65.3 s "we held hands". Walking side by side, the arms angled out and the hands meeting at hip height.
  Matches.

Other strips (contact sheets `*_sheet.jpg`):
- `.../eng_interact/final/` (fhug, fpush, fgrab, fpull, fpiggy, fhands)
- `.../eng_interact/hug/` (hugside, hugq)
- `.../eng_interact/hands/` (hands: Mom and a kid walking; take: the hand-take at t = 0.35)
- `.../eng_interact/carry/` (piggy with hop-on; cradle; ang_back / ang_arms: 5 angles)
- `.../eng_interact/pull/pull_sheet.jpg`
- `.../eng_interact/push/` (push fly; stumble)
- `.../eng_interact/grab/` (grab; hugsz: a small kid hugs Mom; hugtall: Mom hugs a small kid and bends down)

A numeric sweep (`tools/t_nan.js`) ran every interaction from t = -1 to 3 s in steps of 0.07 s, with release, lift, lead, sit,
stumble and hop-on: no NaN and no exceptions. Test harness: `/tmp/claude-0/s/949951425115/scratchpad/refv/eng_interact/tools/`.
`run.js` is Playwright with `page.route` interception and no server or port. `run_t.sh test.js outdir prefix` runs a test.
`common.js` holds the stage. `cmp.py` builds the reference comparisons.

## 5. Known limits
- Rigid R6 limbs: hugs overlap a little, the way the reference rigs do (v1 s111). In a cradle carry the carrier's forearms pass
  slightly into the rider.
- `holdHands` assumes upright bodies. For a hand held in bed or a statue's hand, use `reach()` onto the other body's real torso
  point.
- `pullUp` uses a one-knee kneel at the edge. A standing haul on a rope or chain (the v1 framing) is not built in.
- The Mia rig (`av2_sophie`) is not loaded in this boot, so a small crowd kid (`c9`, sc 0.366) stood in for her in the tests.
  The code reads only `.sc`.
