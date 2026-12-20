# FIX_PLAN B12: animation lint, before and after package B

`node src/lint_anim.js` poses the whole GT story (130.5 s) every 0.1 s without drawing (stage + lifePass + lookPass, the same
passes as renderFrame) in a portable Playwright page (page.route, no server, no port) and counts:
cadence (walk cycle <= 0.95 s, run cycle <= 0.55 s, from LegR.x - LegL.x zero crossings, cast and crowds), the head's yaw in
the torso's frame (> 0.5 rad), overshoot (a joint passes the value it then holds by > 0.05 rad), sliding (root > 0.3 u/s with
both legs still, measured over 1/30 s; > 15 u/s counts as a reposition), held-prop distance to the R6 grip (> 0.15 u) and arm
interpenetration (arm axis inside a torso box grown by the arm's half width, > 0.08 u).

Runs (all on the same story files; `--rev 692287c` serves web/ as it was before FIX_PLAN, the commit the `b_before` renders
came from):

```
node src/lint_anim.js --rev 692287c                                                   # before
node src/lint_anim.js --rev 692287c --keep web/lib/moves.js,web/lib/interact.js,web/lib/faces.js,web/lib/crowd.js \
     --scene <692287c scene.js + package-B functions> --weld                          # after, package B alone
node src/lint_anim.js --weld                                                          # the working tree (A + B + C)
```

| check | limit | before (692287c) | after (B only) | working tree |
|---|---|---|---|---|
| walk cycles over | <= 0.95 s | 26 / 40 (worst 2.25 s) | 15 / 161 (worst 1.96 s) | 15 / 161 (worst 1.96 s) |
| run cycles over | <= 0.55 s | 19 / 21 (worst 1.21 s) | 1 / 71 (worst 1.09 s) | 1 / 71 (worst 1.09 s) |
| head-torso yaw | <= 0.5 rad | 226 samples (worst 1.65) | 2 samples (worst 1.58) | 2 samples (worst 1.58) |
| overshoot | none | 13 | 14 | 14 |
| sliding | root > 0.3 u/s, legs still | 72 samples | 76 samples | 76 samples |
| prop to grip | <= 0.15 u | 170 / 170 (worst 0.36 u) | 0 / 170 (worst 0.00 u) | 0 / 170 (worst 0.00 u) |
| arm in own torso | <= 0.08 u | 473 (worst 0.45 u) | 430 (worst 0.41 u) | 430 (worst 0.41 u) |
| arm in another's torso | <= 0.08 u | 207 (worst 0.46 u) | 130 (worst 0.43 u) | 130 (worst 0.43 u) |

What is left, and why (all of it is in story code or the models, outside package B's files):

- **Walk cycles over (15 / 161).** 9 are crowd people in partial cycles while slowing to a stop (`cheer` crowd 54.6-55.4 s,
  0.2-0.9 u/s; the leg weight fades to idle during the cycle), 1 is the `line` crowd wrapping. 5 are the cast: Daniel's
  `sneak: 1` creep at 79-81 s (the sneak clip, a deliberate slow creep), Mia's 0.75 s two-step walk at 48.1 s (shorter than
  one cycle, so the "cycle" includes the stop), and 3 cycles at 0.95-0.97 s that include a start or a stop.
- **Run (1 / 71).** The `line` crowd's wrap jump at 22.4 s (14 u/s), not a run.
- **Head-torso yaw (2 samples, 1.58).** Daniel lying at 70.8-71.8 s (pitch near 90 degrees, where yaw is undefined); the hard
  limit in lookPass skips that case on purpose.
- **Overshoot (14).** Every event is a story-authored `spr()` weight (act1.js 19 calls, act3.js 15, act2.js 1), for example
  Mia's arms at 8.9 s, the doctor's arm at 27.5 s, Daniel's arm at 98.5 and 108.5 s. Package B removed every spring from the
  engine's own poses; the story builders must switch body weights to `MV.tw` / `MV.twIO` (integration request).
- **Sliding (76 samples).** Story shots that move the root with `S()` / `M_()` positions and no walk (Daniel 84.1-84.8 s,
  108.4-111.5 s, 100.7-101.2 s, Mia 57.4-58.1 s and 93.2 s): the builder must give these a walk (`walkPath`, or `S` with
  `dist` / `v`) or hold the root.
- **Arm interpenetration (430 own, 130 other).** Mostly authored arm poses that cross the chest (a1boy 6.1-6.6 s, a1girl
  17.0-17.9 s, Mom 18.0 s), which R6 boxes cannot do without clipping, plus hug contact presses <= 0.13 u (the contact distance
  is 0.92 of the two half depths on purpose). Package B's hug change removed the arm-through-chest cone (207 -> 130, worst 0.46
  -> 0.43 u).
- **Props: 0 / 170 in all three runs.** `handPos()` now returns the true R6 grip, and the weld pass at the end of lookPass
  re-seats any registered prop after the body and head turns. The committed `hold()` already lands on the grip (the no-weld
  working-tree run is also 0 / 170); the `MV.weld` call in `hold()` is still wanted, so a prop follows a body turn made in
  lookPass.
