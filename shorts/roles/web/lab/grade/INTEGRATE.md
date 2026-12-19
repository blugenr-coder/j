# grade: measured looks, light events, frame meter (`web/lib/looks.js`)

Replaces the warm-everywhere grade (`GRADE` with sepia and saturate 1.2-1.34, the screened brown `LIFT`, the brown vignette,
night at exposure 1.38) with the looks measured on the 4 references (REFERENCE_V2 §5). Pure ES module with no three.js import:
colours are ints, directions are arrays, and `buildLooks(v3)` / `skyPaints(v3)` take the scene's own `v3`.

Lab: `web/lab/grade/scene.js` is scene.js with exactly these hooks (full diff: `web/lab/grade/scene_lab.diff`; the lines marked
"lab only" are the `?map=` look override, `LAB_LIGHTS` and `window.LOOKNAME`; leave them out).

## 1. API

| export | what |
|---|---|
| `buildLooks(v3)` | the new `LOOKS` table. Keys: `day hope morning cold dusk night suspense interior interiorDay`, plus the old names as aliases: `indoor`→interior, `office`→interiorDay, `fog`→cold (so every existing `look('indoor')` keeps working). Each look keeps the old fields (`sky fog hemi sun exp night indoor water`) and adds `stars windows lamps prac fill css bloom tone lift vig wl target`. |
| `skyPaints(v3)` | `paintSky()` option objects for 4 new skies: `day2` (clear blue, white cumulus, no peach band), `night2` (blue-black, 1400 stars, cold moon halo), `dark` (overcast black-blue, few stars: the suspense act), `cold` (white-grey overcast). |
| `applyRig(L, R)` | sets sky, fog (re-uses the Fog object), hemi, sun colour, intensity and direction, exposure, stars and moon. `R = { scene, THREE, hemi, sun, renderer, skyMat, SKIES, stars, moon, focus }`. |
| `cssFor(L)` | the 2D copy filter (saturate 0.85-1.04, contrast 1.04-1.14, **no sepia anywhere**). |
| `gradePass(ctx, W, H, L, { dim, vig })` | split tone (soft-light), optional lift, vignette, optional dim. **No flashes, no end fade** (REFERENCE_V2 rule 3 / §10.1). |
| `mixLooks(a, b, k)` | blends two looks (names or objects) for an in-shot change ("then the lights went out"). |
| `lightLevel(track, lt, wd, base)` | 0..1 level of a light track at shot-local time `lt`. Keys snap in one frame like v2's floodlights; `flick` stutters, `ramp` fades. |
| `staggerLevel(track, lt, wd, base, i, n, spread)` | the same, delayed for element i of n (windows coming on house by house). |
| `lightState(spec, lt, wd, L)` | resolves a shot's `lights` spec into `{ windows, lamps, prac, key, dim, look }`. |
| `flicker(t, seed, depth, { fail, hz })` | a continuous torch or candle wobble, with drop-outs for a failing bulb (`fail: 0.2`). It can replace scene.js `flick()`. |
| `frameStats(ctx, W, H, step)`, `checkLook(stats, name)` | in-browser meter (same definitions as REFERENCE_V2 §5) and the list of targets missed. For QA renders, e.g. log every shot's mid-frame. |
| `TARGETS`, `ALIAS`, `LOOK_NAMES`, `lookData(name)` | data: target ranges and reference medians per look. |

Track format (any light): `{ base: 0, stagger: 0.5, keys: [[at, level, { n, dt, flick, hz, ramp }], ...] }`, or a bare keys
array. `at` is a word (resolved by `wd(word, n)`, plus `dt` seconds) or a number (shot-local seconds). Before its first key a
track sits at `base` (default: the look's own level).

Spec: `lights: { windows, lamps, prac, key, dim, mix: { to: 'suspense', track } }`
- `windows`: window and lamp-glass emissive (all `windowMats`), house by house with `stagger`;
- `lamps`: lamp halos and ground pools (opacity);
- `prac`: multiplies the interior practical;
- `key`: multiplies sun, hemi and the face fill (a whole-scene dim with the sky kept);
- `dim`: a 2D fade to blue-black (0..1);
- `mix`: blends the look toward another one.

## 2. The looks (rig and grade), and what they measured

Measured with `eng_grade/tools/metrics.py`, medians of the 4 test frames per look (the hollow street: 17.3, 28.0, 62.2, 82.8 s;
interiors: shop 2.1, 13.1, 99.4, 121.9 s) against the reference sets (1 fps frames; the sets are listed at the top of looks.js).

| look | use | ref luma / dark / warm / R−B / sat | ours |
|---|---|---|---|
| `day` | ordinary day, blue sky, warm sun | 125 / 8% / 43% / +17 / 16% | 117 / 15% / 29% / +15 / 14% |
| `hope` | home, hope, the lure: the warmest | 133 / 8% / 73% / +55 / 20% | 120 / 16% / 77% / +57 / 41% (*) |
| `cold` | fog, overcast, the grey day | 125 / 9% / 13% / −17 / 11% | 117 / 24% / 8% / −8 / 3% |
| `dusk` | sunset, the act turning | 90 / 26% / 71% / +50 / 36% | 85 / 27% / 69% / +49 / 42% |
| `night` | true night: stars, blue moonlight, warm windows as accents, a key on faces | 57 / 54% / 4% / −11 / 38% | 65 / 44% / 3% / −20 / 37% |
| `suspense` | the darkest act: lights out, the threat, the twist | 39 / 73% / 7% / −16 / 54% | 40 / 63% / 0% / −26 / 57% |
| `interior` | inside by lamp light (night) | 70 / 47% / 38% / +38 / 54% | 62 / 58% / 36% / +39 / 79% (*) |
| `interiorDay` | classroom, office, a shop at noon | (day-like) | not measured separately |

(*) Saturation above the reference comes from the set itself: the hollow shop is orange and green, and the hope test frames are
yellow walls. Our new sets should follow REFERENCE_V2 §5: crowds and grounds in muted colours, the hero the most saturated
thing in the frame.

On video #3's own shots (57 shot mid-frames, old grade vs LOOKS2): mean warm pixels 66% → 37%, highly saturated pixels 62% → 55%,
dark pixels 20% → 43%. The night shots went from luma 108-173 (brighter than the day) to 29-103 (median about 65), R−B from
+40-90 to −24..+45.

Vignette, as measured (corner/centre luma): day and hope references 1.08 (no visible vignette), so the 2D vignette is 0.10-0.14.
Night, suspense and interior references 0.49-0.54, mostly from the lighting, so the vignette is 0.5 there and the rest comes from
the light falloff.

## 3. Exact scene.js changes

```diff
 import { Reflector } from 'three/addons/objects/Reflector.js';
+import * as LKS from './lib/looks.js';
```
After the `SKIES` table:
```diff
+for (const [k, o] of Object.entries(LKS.skyPaints(v3))) SKIES[k] = paintSky(o); // day2 / night2 / dark / cold
 const skyMat = new THREE.MeshBasicMaterial({ map: SKIES.day, ...
```
Replace the whole `const LOOKS = { ... };` table with:
```js
const LOOKS = LKS.buildLooks(v3); // web/lib/looks.js
```
Replace the body of `look()` (a sub-shot can now carry its own `look:`):
```js
function look(name, focus = v3(0, 0, 0)) {
  name = (CUR.sub && CUR.sub.s.look) || name; // sub-shot { look: 'suspense' } overrides the shot's look
  const L = LOOKS[name]; curLook = L; curLookName = name;
  LKS.applyRig(L, { scene, THREE, hemi, sun, renderer, skyMat, SKIES, stars, moon, focus });
  waterLook(L.wl, L);
  setWindows(L.windows);
  lampFx(L.lamps, focus, !!L.indoor, L.prac);
  warm.intensity = 0; red.intensity = 0; warm.color.set(L.indoor ? 0xffc890 : 0xffb060);
}
```
`lampFx`: take the practical level from the look:
```diff
-function lampFx(on, focus, indoor) {
+function lampFx(on, focus, indoor, pk = 3.2) {
 ...
-  if (best && bd < 100) { prac.position.copy(best.glass); prac.intensity = on ? 3.2 : 1.2; }
+  if (best && bd < 100) { prac.position.copy(best.glass); prac.intensity = on ? pk : pk * 0.4; }
```
`bloom()`:
```diff
-  const [b, c, k] = BLOOM[curLookName] || BLOOM.day;
+  const [b, c, k] = curLook.bloom;
```
`grade()`: replace the whole function. This also deletes the white `FLASHES` and the 1.2 s fade to black, as §10.1 asks:
```js
function grade(t, shot, u) { LKS.gradePass(ctx, W, H, curLook, { dim: CUR.dim || 0 }); }
```
Delete `GRADE`, `BLOOM` and `LIFT` (they are dead now). `FLASHES` can stay as an empty array or go.

In `stage()`, the face key now comes from the look (day looks have none; night has a cool key, interior a warm one):
```diff
-  if (curLook.night || CUR.fill) { camera.updateMatrixWorld(); fill.color.set(curLook.indoor ? 0xffd2a8 : 0xffd8b8);
+  if (curLook.fill[1] > 0 || CUR.fill) { camera.updateMatrixWorld(); fill.color.set(curLook.fill[0]);
     fill.position.copy(...); fill.target.position.copy(...);
-    fill.intensity = CUR.fill ?? (curLook.indoor ? 0.45 : 1.0); } else fill.intensity = 0;
+    fill.intensity = CUR.fill ?? curLook.fill[1]; } else fill.intensity = 0;
```
Light events: add this function before `renderFrame` and call it right after `stage(t)`:
```js
function lightEvents() {
  for (const o of LAMP_OBJS) o.material.opacity = 1; CUR.dim = 0; // stateless: undo the last frame's fades
  const spec = CUR.lights || (CUR.sub && CUR.sub.s.lights); if (!spec) return;
  const st = LKS.lightState(spec, CUR.lt, wd, curLook);
  if (st.look !== curLook) { LKS.applyRig(st.look, { scene, THREE, hemi, sun, renderer, skyMat, SKIES, stars, moon, focus: sun.target.position.clone() }); curLook = st.look; }
  if (spec.windows) { const n = windowMats.length, sp = spec.windows.stagger || 0, ord = [...windowMats].sort((x, y) => (x.userData.hx ?? 0) - (y.userData.hx ?? 0));
    ord.forEach((m, k) => { m.emissive.set(0xffc060); m.emissiveIntensity = 1.6 * (sp ? LKS.staggerLevel(spec.windows, CUR.lt, wd, curLook.windows, k, n, sp) : st.windows); }); }
  if (spec.lamps) for (const o of LAMP_OBJS) { o.visible = st.lamps > 0.02; o.material.opacity = st.lamps; }
  if (spec.prac) prac.intensity *= st.prac;
  if (spec.key) { sun.intensity *= st.key; hemi.intensity *= st.key; fill.intensity *= st.key; }
  CUR.dim = st.dim;
}
function renderFrame(t) {
  const { i, u } = stage(t);
  lightEvents();
  ...
-  ctx.filter = (GRADE[curLookName] || GRADE.day) + (CUR.memory ? ...
+  ctx.filter = LKS.cssFor(curLook) + (CUR.memory ? ...
```
A SHOTS function can also set `CUR.lights = {...}` itself; `stage()` should then reset it with the other per-frame fields
(`CUR.lights = undefined;` next to `CUR.fill = undefined`).

Other places that read the look:
- The audio ambience (`amb` near the end of scene.js) switches on `curLookName`. Map the new names:
  `suspense`→`night`, `interior`→`room_night`, `hope`/`cold`/`interiorDay`→`day`. Old alias names still arrive as before.
- `WATER_LOOKS` is now chosen by `L.wl` (`day / dusk / fog / night`), so `WATER_LOOKS.indoor` and `.office` are no longer needed.
- Night-time setters that the shots call (`nightSt`, `inShop`, porch lights, lantern) still add their own practical lights on
  top, so check them against the new exposure. In #3's footage the shop lantern and window read well; `59.65` (the street with a
  near lamp pool) stays at luma 103, bright for night: lower that shot's own prac or set `lights: { lamps: 0.6 }`.
- One engine quirk seen while testing (it was there before): the **first frame rendered after boot** uses a stale shadow map
  (the sidewalk is black at 17.0 s). Render one throwaway frame before taking stills (`shoot.js` does).

## 4. Usage in SUB and shot terms (the new story)

```js
// 12 o'clock at the Stone: plain bright day
SUB[3] = [{ tag: 'square', ..., look: 'day' }];
// the Grey creeps in: a cold day, and in this shot the look slides to the darkest one on "stone"
SUB[20] = [{ tag: 'crust', ..., look: 'cold', lights: { mix: { to: 'suspense', track: [['stone', 1, { ramp: 0.6 }]] } } }];
// night over the wall: real night with stars; the windows come on house by house on "home", one lamp sputters on "Mia"
SUB[31] = [{ tag: 'wall', ..., look: 'night',
  lights: { windows: { base: 0, stagger: 0.6, keys: [['home', 1, { flick: 0.25 }]] }, lamps: [['mia', 1, { flick: 0.4, hz: 16 }]] } }];
// "and every light in town went out": snap the windows and lamps off on "out", the scene drops to the suspense look
SUB[44] = [{ tag: 'town', ..., look: 'night',
  lights: { windows: [['out', 0, { flick: 0.3 }]], lamps: [['out', 0, { flick: 0.3 }]], mix: { to: 'suspense', track: [['out', 1, { flick: 0.3 }]] } } }];
// Daniel's house at night, lit by the table lamp; the lamp dims on "gone"
SUB[50] = [{ tag: 'room', ..., look: 'interior', lights: { prac: [['gone', 0.35, { ramp: 0.4 }]] } }];
// the hope / home beat: the warmest look
SUB[60] = [{ tag: 'mom', ..., look: 'hope' }];
```
Rules from §5 to keep while authoring: `night` is for night exteriors (luma 45-75), `suspense` only for the threat and the
twist (the darkest act), `hope` only for the home, hope or lure location (the warmest), and `day` everywhere else by day.
Interiors at night use `interior`. Change the look by act, not by shot.

## 5. Test strips and evidence (`/tmp/claude-0/s/949951425115/scratchpad/refv/eng_grade/`)
- `compare_sheet.jpg`: one row per look (day, hope, cold, dusk, night, suspense, interior). The 3 frames left of the white bar
  are the references, the 4 to the right are ours (the same street frames under each look; shop interiors in the last row).
- `looks_grid.jpg`: the 4 street frames under all 6 exterior looks (rows: day, hope, cold, dusk, night, suspense).
- `night_old_vs_new.jpg`: #3's night shots, old grade on top, LOOKS2 below.
- `strip_demo.jpg` / `ev_demo.mp4`: a light-event test at 15 fps on #3's night street (3 s, 45 frames). The windows come on house by
  house with a flicker, the lamp pools snap off at 1.15 s, the whole key dips at 1.7 s, then everything returns with a stutter.
  Luma per frame: 80 → 66 → 39 → 81.
- `strip_out.jpg` / `ev_out.mp4`: "the lights went out". Night mixes into suspense at 1.2 s with a 0.4 s stutter (luma 82 → 47).
- `ref_v2_lightpop_strip.jpg`: v2 109.4-112.4 s (the floodlights popping on, on the word) for comparison: the references switch
  in one frame, as our keys do by default.
- `ref/targets.json` (the reference medians per look), `tools/metrics.py` (the meter), `tools/compare.py` (the table above),
  `tools/shoot.js` (a renderer with no port, using page.route) and `tools/grid.sh`.
