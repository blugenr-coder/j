# Package A camera lint: GT story, before vs after (camera changes only)

Same probe (`window.CAMLINT`, `src/lint_cam.js`) on both trees: `before` = the engine as it rendered golden_ticket_final.mp4 plus the probe; `after` = only package A applied (camera.js + the camera functions of scene.js). 113 sub-shots, 3 probes each (u 0.02/0.5/0.98). Full output: `lint_before.txt`, `lint_after.txt`.

| metric | before | after | target |
|---|---|---|---|
| head size median (% H) | 0.147 | 0.09 | 0.08-0.11 |
| head size q25 / q75 | 0.091 / 0.192 | 0.055 / 0.116 | |
| ECU share (head > 20% H) | 0.21 | 0.038 | <= 0.06 |
| head > 12% H | 0.59 | 0.219 |  |
| head centre y median | 0.444 | 0.365 | 0.34-0.40 |
| heads in the caption band | 6 | 3 | 0 |
| heads cut by the frame | 14 | 1 | 0 |
| sub-shots flagged: occluder | 38 | 38 | 0 (builders fix) |
| sub-shots flagged: lens | 6 | 10 | 0 (builders fix) |
| sub-shots flagged: through | 1 | 2 | 0 (builders fix) |
| sub-shots flagged: void | 5 | 6 | 0 (builders fix) |
| sub-shots flagged: offFrame | 8 | 7 | 0 (builders fix) |

The probe reproduces CAMERA_DIAG on the old engine (head median 0.147 vs 0.145 measured there, ECUs 21% vs 20%, head y 0.44 vs 0.47), so the after numbers are comparable.

## Shot grammar after (CAMV2.lintShots, subject growth)

| | value | target |
|---|---|---|
| staticShare | 0 | 0-0.05 |
| pullShare | 0.088 | 0.08-0.25 |
| creepRate | 6.504 | 3-8 %/s |
| fastPushMax | 0.471 | <= 0.20 |
| comboMax | 0.31 | <= 0.15 |
| arcMax | 0 | <= 0.20 |
| rotShare | 0.354 | 0.15-0.35 |
| overheadMax | 0.071 | <= 0.08 |
| narrowMax | 0.035 | <= 0.125 |
| bigMoves | 8 | 4-8 |
| bigPulls | 5 | 2-3 |
| easedMax | 5 | <= 2 |
| shakeShotsMax | 3 | <= 3 |

Grammar errors: 32 (all "roll outside an arc": authored `roll` on 32 GT sub-shots). The fails left (fast pushes 47%, combined 31%) are **authored** GT values (push 0.14-0.22 in ~1 s, roll on pushes); the new defaults give creep 6.4 %/s, 0% fast, 0% combined, 15-18% arcs (unit run on 40 unauthored shots). The next story must be written to §12.1, not the GT numbers.

## Flagged sub-shots after (for the builders)

- **occluder**: L3.2@11.7, L5.0@16.2, L8.1@23.1, L9.1@25.5, L10.0@26.9, L11.1@30.4, L17.1@42.9, L20.1@49.1, L23.1@55.7, L24.0@57.2, L26.1@62.2, L27.0@63.6, L28.0@65.6, L28.1@66.3, L29.0@67.9, L29.1@68.9, L30.1@70.7, L34.1@78.1, L35.1@80.1, L35.2@81.0, L36.0@81.6, L37.0@84.1, L38.0@86.2, L38.1@87.4, L40.0@90.9, L41.0@91.9, L44.1@98.3, L46.0@100.7, L46.1@101.2, L47.0@103.0, L48.0@105.1, L49.0@107.5, L49.1@108.4, L50.0@109.4, L50.1@110.5, L51.0@111.1, L53.1@117.3, L56.0@122.6
- **lens**: L7.1@20.2, L11.1@30.4, L20.0@47.8, L25.0@59.1, L34.0@77.3, L36.0@81.6, L37.1@84.9, L38.2@88.0, L40.0@90.9, L42.1@94.9
- **through**: L11.1@30.4, L22.0@53.3
- **void**: L7.0@19.4, L20.0@47.8, L20.1@49.1, L34.0@77.3, L35.0@79.0, L35.2@81.0
- **offFrame**: L14.0@34.7, L21.1@51.7, L25.0@59.1, L26.1@62.2, L29.1@68.9, L45.0@99.2, L51.0@111.1

CAMERA_DIAG §3.3 cases: doctor arm 25.5-28 s -> L9.1/L10.0 occluder; purple arm 41-43 s -> L17.1; teddy/table 46-48 s -> not flagged by the probe in either tree (the teddy is a prop near the frame edge; at fov 70 it no longer fills the frame, see ab.jpg 46.9); under-car 60-62 s -> L26.1 occluder + head off frame; under-bed 84.1 s -> L37.0 (Floor occludes); blanket 91 s -> L40.0; garbage truck 108-111 s -> L49.1/L50.0/L50.1; the 86.5 s sign shot is not flagged as void (the ab.jpg after frame shows a wall behind the sign); L7.0, L20, L34, L35 show set edges on interior looks (void).

Known limit: the occluder rays go to the hero (`who`, else the in-frame character nearest `L`). In a 2-shot where the hero is in profile behind a partner (25.5 s), changing the azimuth alone can turn the lint green while the face is still hidden; the profile warning flags it, and the fix is re-staging (`occluder_restage.jpg`).
