# CAST_22: the cast of #22 "We Sleep Standing Up" (cast part)

Code: `web/story/cast22.js`. The ROOTS fixes (fix22) are unchanged, and `cast22(E)` is called at the end of fix22.
Faces: `src/faces_r22.py` writes `faces/r22_*.png` and the `dg_r22_*` glasses versions.
Proof: `web/test/cast22t.js`. Run it with `TEST=cast22t STILLS=<dir> SHOTS=0,...,28 FRAC=0.5 node src/render.js stills 540 960`
and `TEST=cast22t LINES=0-28 node src/qa22.js`.
Every helper is a pure function of its arguments. Call it from a shot every frame. Per-frame state (board rattle, the
nightcap, blankets, dogs, opened straps) is reset by `SET.qaReset22`, which sets.js reset() calls.
The full API, with every option, is in the header comment above `cast22(E)` in cast22.js. This page is the short form.

## Who
| id | look | notes |
|---|---|---|
| dan | Daniel 12: glasses on every face (dg_ automatic, the r22 faces too), dark hair, blue hoodie, jeans | moods: calm friendly, scared fright, realise realise, determined brave, happy happy, honest (28), whisper (35) |
| mia | Mia 7: yellow, pigtails | fake (10, 23: tears with a wobbly smile), fright, sob (29), grin, yep (19: eyes wide), whisper |
| mom / dad | sleepers on boards | `SET.sleepOn22` |
| baker | white chef's jacket + toque | face `flour` (beaming, flour smudges), `SET.waveLoaf22` (returns the grip for the loaf) |
| groom = `SET.FRIENDDAD22` | the friend's dad: black suit; the cast21 bow tie + boutonniere are hidden and a red LOOSENED TIE is added | `SET.leanOut22`, `SET.thumbsUp22` |
| mayor | top hat, red sash, moustache | `SET.nightcap22(true)` for the frame: a striped nightcap replaces the top hat. Faces `yawn`, `shriek`, `huge` |
| dog | LIB assets/dog.glb | `SET.dog22`, `SET.dogRun22` (trot, tail wag, paws grounded), `SET.dogGrump22` (brows; needs EyeL/EyeR nodes) |

Blankets (`SET.blanket22`) are marked `userData.qaNoSurf`: a blanket lies over the sleeper and is never a support surface for the probe.

`SET.face22(id, mood)` maps a mood to a face name (the `MOOD22` table).

## Poses (measured contacts; each one declares its QA state)
- `SET.sleepOn22(id, B, t, {awake, lookAt, rattle, tremble, face, pillow})`: strapped to board B. The back is ON the plank (6 mm), the heels ON
  the footrest (4 mm), the arms down under the straps, the head tilted. It wraps the props part's `SET.strapOn22`, and then re-seats the body by its
  real vertices: strapOn22's loose rotated boxes held Dan 4 cm off the plank. The R6 head is deeper than the torso, so on a board the neck
  settles the head forward until it is flush with the back (`SET.headFlush22`). Hoods, buns, bows and nightcaps are pressed flat against the
  plank (`SET.squashBack22`, vertex copies that are restored each frame). State 'back'.
- `SET.strapFall22(id, B, t, tSnap, {dur, floor, lookAt})`: line 11. Before tSnap the child is awake and strapped. From tSnap the chest strap
  is snapped, the lower straps hang open, and the child falls flat on the back (0.5 s, accelerating), with a SAT check against the footrest, lands at
  +4 mm, and settles once (3 cm, never below the floor). State 'air', then 'lie'.
- `SET.floorLie22(id, c, dir, t, {face, turn|lookAt, surf})`: flat on the floor under the sill. The R6 blocks rest at +4 mm, and soft hair or hoods
  may press in up to 2.5 cm (`SET.lowLie22`). Back accessories are squashed flat.
- `SET.grabbed22(id, C, ry, t, {anchor, arms:'up'|'limp'|'reach', kick, heldLeg})`: in the giant's fingers. Returns the ankles.
- `SET.ankleHang22(id, held, t, {slide, kick, swing})`: Daniel on Mia's ankle. He hangs on the OUTSIDE of her left leg, facing it.
  His two arm ends clamp the leg front and back (gap 4 mm, SAT 0), and his head is beside her shoe, 2.5 cm clear. `slide` 0..1 lets the grip
  slip onto the shoe (line 24). R6 note: raised R6 arms end BELOW the head top, so he cannot hang directly under the foot.
- `SET.sobArms22(id, t)`: on top of any pose. Hunched, both hands raised in front of the face (clash-free), face 'sob'. R6 rigid
  arms cannot touch the face, so the hands stay about 0.27 m short.
- `SET.lieOn22(id, P, N, dir, t, {lift})`: lying on a tilted surface (the awning: use `SET.planeAt22(meshes, x, z)` for P and N).
  `SET.bounce22(dt)` gives the BOING height. `SET.fallHug22(a, b, C, ry, t)` is the mid-air hug.
- `SET.scratch22(id, {p, n}, t, {gy, scrape})`: scratching the stone. It searches for the standing distance; both arm ends end ON the face
  (6 mm). Stand on the plinth with `gy: SET.gyOn22([T22.stone])`.
- The Mayor: `SET.yawnWave22`, `SET.tapFreeze22(id, p, ry, t, tTap)` (eased 0.25 s), `SET.confess22`.
- `SET.throwBoard22(id, board, p, ry, k, t, {to, apex, spin})`: k 0..0.35 hold, 0.35..0.6 heave, release at 0.6, then ballistic.
- `SET.leanOut22(id, sill, t, {winHalf, wallOff, floorY})`: leaning out of a window. The bend is solved so the torso rests on the sill.
  Nothing below the sill top, and nothing beside the opening, passes the wall. The thumbs-up goes out through the opening. Returns `box`
  (`{p (bottom centre ON the sill), q, w, d, h}`) for the CLEAR YOUR DESK box (props part).
- `SET.bedLie22(id, bed, t)` + `SET.blanket22(key, ids, bed)`: in a real bed under a quilted blanket draped by raycast.
  With `bed.obj`, bedLie22 finds the head end by a ray to the headboard. It then checks every block corner against the bedding below,
  the same way the QA probe does: it re-pitches the head on the pillow and lifts the body until no corner presses more than 1.2 cm in.
  On a high pillow this leaves the body up to 6 cm above the mattress (Mia, view 18). The blanket is dilated over shoe edges, and it
  stops 3 cm short of the sleepers' heads unless `upTo` is given.
- Tools: `SET.armTo22` (clash-free arm aim at a target), `SET.armTouchAng22` (arm end ON a plane), `SET.planeAt22`, `SET.gyOn22`,
  `SET.minAlong22`, `SET.obbDist22`.

## Notes for the other parts
- props: `SET.strapOn22` (town22) creates new strap geometry on every call and never disposes it, so geometry leaks per frame. Cache or dispose it.
- design / props: the Long Man two-finger hold from design22 still cuts Mia. The index finger (F1) is 10 cm into her torso and the thumb
  (F5) 12 cm into her head when she is placed with her torso centre at ring + 0.24, measured as the finger surface against her part box. Open the curl or move C.
- world: the bedroom window (1.5 m) is narrower than an adult R6 (1.94 m with arms). The friend's-house window for line 14 needs an
  OPEN opening at least 2.2 m wide for the arms and the box to be outside, or else he leans with only his head and chest out (`winHalf`).
- dogGrump22 places its brows from EyeL/EyeR nodes. It was checked only on the cast's own LIB dog (assets/dog.glb, view 27). Whether the props part's board dog (line 3) has such nodes was NOT checked: if it has none, dogGrump22 does nothing to it and the props part has to add its brows.
