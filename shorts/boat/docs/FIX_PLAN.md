
> **MANDATORY for every builder (cast, sets, props, acts, polish, QA):** also read and follow `docs/LOOK_CHARS.md` (§13, character/face look) and `docs/LOOK_WORLD.md` (§14, world/material/light look) as soon as they exist. The user's verdict on the last video: "animation not similar at all to the inspirations; do it like them: character appearances, faces, camera, models, everything".
> **Cast agent TODO (from the look study):** register every new face PNG in `web/lib/faces.js` `FACE_FILES` (all names in `faces/` incl. `dn_*` = Daniel with glasses, `c_joy`, `c_stern`, `c_furious`, `c_bored`, `c_closed`, `c_dazed`, `c_squeeze*`, `c_terror_cry`), point Daniel at the `dn_*` faces, fix hair that hides eyes (Mia `av2_sophie` and the crowd avatars listed in LOOK_CHARS.md §5.2), and follow `docs/look_compare.jpg` remaining gaps.
# FIX_PLAN: making the next video look and move like the references

Inputs: `MODEL_DIAG.md`, `ANIM_DIAG.md`, `CAMERA_DIAG.md` (this folder), `/tmp/claude-0/s/949951425115/scratchpad/refv/howmade.md`,
`REFERENCE_V2.md`, `ENGINE_V2.md`. The engine is `/home/user/j/shorts/boat/web` (scene.js + lib/*.js), which is currently
identical to the roles copy that rendered `golden_ticket_final.mp4`. The new builder rules are `REFERENCE_V2.md §12`.

The user said: "The models were worse and glitchy, some were wrong. The animation is still weird, the camera seems weird."
Our temporal numbers already matched (shot length, share of shots that move, push linearity). The defects are in **feel**:
- **Camera:** the lens is 1.6x too long and the camera stands in the wrong places.
- **Animation:** walks play at half speed, heads twist on their own, motion is springy where Roblox snaps and holds,
  and many layers of micro-motion run at once.
- **Models:** metal with no environment map turns gold into mud, BLEND glass shows sorting errors, flush parts z-fight, and the
  props are organic tubes and blobs where Roblox uses parts.

Do not tune any metric back up at the expense of the look. Every item below is verified with eyes on stills or 15 fps strips.

---------------------------------------------------------------------------------------------------------------------------

## 0. Decisions taken here (conflicts between the diagnoses)

| question | CAMERA_DIAG | howmade.md | decision | why |
|---|---|---|---|---|
| default vertical fov | 70 | about 45 (inferred: "70 looks fish-eyed in portrait") | **70**. Allowed range 60-75. **50-55** only for an MCU of the key emotional line or an insert (≤ 1 in 8 shots). Below 50 only for a deliberate telephoto threat shot. | The A/B in `camera_diag/ab_same.jpg` (same r, 46 vs 70) matches the refs on 8 of 10 shots, and the 70 frames show the deep receding sets of v4 (porch corridor) and v3 (street). The head-size maths also lands on the ref median (0.145 x 0.606 = 0.088 vs 9.4%). A 9:16 crop of a 16:9 Roblox capture keeps the full 70° vertical fov. howmade's 45 is an inference with no measurement behind it. |
| textures vs flat colour | flat colour first, a few tiling materials | every surface has a Roblox material texture | **Big surfaces** (floors, roads, walls, roofs, decks, fences, crates) get a crisp tiling Roblox material from the kit_v3 library. **Props and small parts** stay SmoothPlastic flat colour. **No procedural grunge** anywhere. | The refs' sets are textured (WoodPlanks, Brick, Asphalt), and their props and clothing are flat or drawn. What made ours look "worse" was the blotchy 12-26 px/stud grunge, not the presence of texture. |
| environment map | optional, "changes every shot" | Future/Realistic look with specular sheen | **Add a low-intensity PMREM environment** (envMapIntensity 0.25-0.35 on non-metal materials), **and still keep metal at 0**. | It gives the plastic sheen and soft corner fill of Future lighting. Gold reads as gold through a bright saturated base colour, not through metal reflections. |
| procedural idle life | — | Roblox idle = slight arm sway | **One acting layer at a time**; the R6 idle clip is the only idle. | ANIM_DIAG P5. |

---------------------------------------------------------------------------------------------------------------------------

## 1. File ownership (STRICT: 3 agents work in parallel)

Line numbers drift, so ownership in `web/scene.js` is **by function name**. If you need a change in a region you do not own, do
not make it. Write it under "Integration requests" at the end of your hand-back report.

| package | owns (may edit) | may create |
|---|---|---|
| **A, camera** | `web/lib/camera.js`. In `web/scene.js`: `cam()`, `camAt()`, `clearLens()`, `pickSub()`, `subT()`, `buildSubs()` (the camera-spec part only; leave the timing maths), `CAM_V2`, `FRAMES`/`frameOf`, `WALLS`/`cutWalls`, and the `const camera = new THREE.PerspectiveCamera(...)` line. | `src/lint_cam.js`, a `camLint` function in scene.js placed directly under `cam()` and exposed as `window.CAMLINT`, `docs/fix_a/` |
| **B, animation** | `web/lib/moves.js`, `web/lib/interact.js`, `web/lib/faces.js`, `web/lib/crowd.js`. In `web/scene.js`: `spr`, `snap`, `pop`, `XFADE`, `actLayer`, `clipTime`, `clip`, `rot`, `aim`, `MVH`, `CLIP_GLITCH`, `resetChar`, `S`, `face2`, `pose`, `lookPass`, `lifePass`, `quoteWords`/`quoteSegs`/`speakers`, `business`, `moveLean`, `walkPath`, `M_`, `walk`, `crowd()`/`CH_H`, `armTo`, `fitReach`, `handPos`, `watchPos`, `wristUp`, `hug`, `rx`, `fw`, `faceVar`, `face`, `headTex`. | `src/lint_anim.js`, `docs/fix_b/`. Put the prop-weld pass **at the end of `lookPass()`**, so `renderFrame()` is not touched. |
| **C, models and look** | `src/models/kit_v3.py` (new), `src/model_qa.js`, `src/model_qa_geo.py`, `web/model_qa.html`, `web/lib/looks.js`. In `web/scene.js`: the renderer/light setup block at the top (`renderer.*`, `hemi`, `sun`, `warm`, `prac`, `red`, `fill`), `look()`, `std()`, `addBox()`, `GLOWS`, `place()`, `inst()`, and `LAMP_FX`/`buildLampFx`/`lampFx`. | `src/models/kit_v3_demo.py`, `src/models/qa_fix_*.py`, `docs/fix_c/`, regenerated `assets/*.glb` **only through new scripts** (keep the old GLBs: write the fixed ones under new names or overwrite only after a PASS) |
| **nobody** (the coordinator only) | `stage()`, `renderFrame()`, `boot()`, `demoAPI()`, captions, `grade()`/`bloom()`, `web/story/*.js`, `web/demo.js`, `web/lib/fx.js`, `web/lib/gt_cast.js`, `src/render*.js` | — |

**Interfaces between the packages** (agree on these, do not wait for each other):
1. **`Grip` empty (C → B).** Every hand prop GLB has an empty named `Grip` at the point where the fist closes. Its +Y points
   along the forearm away from the hand, its +Z points out of the knuckles. B's weld puts the prop's `Grip` on the R6 grip point
   (0, -1, 0) studs from the arm centre, in arm space. Until C ships the new props, B falls back to the prop's bbox centre.
2. **`Beam*` / `Glow*` / `Card*` / `Float*` names (C, read by the engine).** `Beam*` and `Glow*`: emissive or additive, no
   castShadow, excluded from scale. `Card*`: double-sided and alpha allowed. `Float*`: allowed to float.
3. **Character bounds (B → A).** B exports `MV.bodyBox(ch)` from moves.js, the world AABB of a posed character. A's lint uses
   it. Until it lands, A computes the box itself from `CH[id].g` with `Box3.setFromObject`.
4. **Speeds (B → story builders).** `MV.ROBLOX_SPEED = { walk: 4.6, jog: 6.5, run: 9.0 }` (scene units/s) is exported from
   moves.js.
5. **The camera lint reads character "verbs" (B → A).** B tags a posed character with `ch.verb = 'walk' | 'run' | 'kneel' |
   'fall' | 'hug' | 'push' | 'gesture' | null` inside `pose()`. A's staging lint reads `CH[id].verb`.

**Shared test bed for all three.** In `/home/user/j/shorts/boat`:
```
mkdir -p build && cp ../roles/build/timing.json ../roles/build/events.json build/
# baseline stills (do this BEFORE the first edit and keep them):
node src/render_demo.js --w 540 --h 960 --jobs 1 --png --frames build/ab/<pkg>_before \
     --times 0.5,2.6,4.8,8.6,11.5,12.9,17.2,24.6,27.3,30.6,41.6,46.9,49.5,55.5,62.2,75.7,84.3,86.5,91.0,99.0,105.8,109.0,114.4,117.4
```
This renders the golden ticket story with the boat engine (the gt_* assets are already in `boat/assets`). The times cover
the shots each diagnosis cited. For motion, render a 1.5 s range at 540x960 15 fps and make a strip with
`/tmp/claude-0/s/949951425115/scratchpad/anim_diag/tools/strip.sh`. Keep the render ranges short: 4 cores are shared, and
`--jobs 1` is required. Never use `src/render.js`, `render_range.js`, `shot_test.js` or ports 8123/8124.

---------------------------------------------------------------------------------------------------------------------------

## 2. Package A: camera

Goal: Roblox lens and operator. The hero is knees-up or full body, the head is about 9-10% of the frame height at 0.34-0.40
from the top, the set recedes behind, there is one move idea per shot, nothing is between the lens and the face, and the
camera is never inside geometry.

| # | prio | what | why (diag ref) | how to verify |
|---|---|---|---|---|
| A1 | P0 | **Lens default 70.** In `shotCam`, `s.fov ?? 46` becomes `s.fov ?? 70` (both places, including the `fov1` lerp). In scene.js, the `cam()` default `fov = 50` becomes 70, `camAt()` 45 becomes 70, and the PerspectiveCamera constructor uses 70. **Keep the authored `r`** and do not rescale distances. The OTS auto-lens and the `scale` solver keep their own solve, but clamp it to 50-80. | CAMERA_DIAG §3.1, §5.1, `ab_same.jpg`; decision §0 | Re-render the 24 baseline times. Contact sheet before/after. The head size median (from the A6 lint) goes from 0.145 to 0.08-0.11. By eye: the shots at 17.2, 24.6, 41.6, 11.5 and 8.6 read like `ab_same.jpg` col 2. |
| A2 | P0 | **Pure dolly.** The default `zm` goes from 0.5 to 0. `fov1` only when authored. In `lintShots`, drop the "frame metric must read +13%" target and lint the **subject growth** (the `push` value) instead. | §3.2, §5.2 | Unit check: `shotCam({push:0.1},…)` at u = 0 and u = 1 has the same fov. A 1.2 s strip of a push shows parallax (the background moves at a different rate from the subject). |
| A3 | P0 | **Push table by class.** `MV_DEFAULT.push` 0.18 becomes **0.08** (the creep, 3-8 %/s); add `npush` 0.13 (the narrative push, 0.10-0.16); `dolly` 0.3-0.7 is kept for beats. In `defaultMove`: push 0.05-0.10 (a pull 0.06-0.10 on 20%), **no random roll**, and the pan only as an `arc`. | §3.2, §4, §5.3 | `lintShots` on the GT SUB lists: pure pushes > 15 %/s ≤ 20% (was 45%), creep median 5-8 %/s. |
| A4 | P0 | **New `arc` move; roll only inside it.** `{mv:'arc', pan:±6..12, roll:±4..12, push:0.05..0.11}`: yaw, roll and dolly share ONE `e = ease('lin', u)`. A stand-alone `roll` still renders, but `lintShots` reports it as an error. Lint: arcs ≤ 20% of shots, sign alternating, never with a head > 13% H. | §3.4, §5.4, ref #3/#4 | In `lintShots`, combined moves (≥ 2 of push/pan/roll/de, excluding arc and follow) ≤ 15%, and rotation shots 25-35%. A 15 fps strip of one arc vs `s_roll_ref.jpg`. |
| A5 | P0 | **Aim below the head.** New spec field `head` (default **0.37**): the target screen y of `L` from the top. After pos/target: `drop = (0.5 - head) * 2 * tan(fov/2) * dist`, then `target -= up * drop`. Apply it to push, pull, arc, follow, truck, ots and dolly. Never apply it to overheads (e > 60), `scale` or inserts. | §3.5, §5.5 | A6 lint: the head centre median is 0.34-0.40, and no head in the caption band (0.62-0.72). The stills show headroom like v4. |
| A6 | P1 | **Shot-size lint (no render).** In `src/lint_cam.js` (or `lintShots` with ctx): for every sub-shot at u = 0, 0.5 and 1, project the hero's head (the `who` field, else the nearest CH to `L`). Head size = `0.49/(2 tan(fov/2) d)`. Fail if more than 6% of shots are > 0.20, or if the median is > 0.12. Fail if the head centre y is < 0.12 or > 0.55, or if the head box is cut by a frame edge, unless `ecu:true`. | §5.6 | Run it on the GT SUBs before and after A1/A5 and paste both tables into `docs/fix_a/lint.md`. |
| A7 | P1 | **Occluder lint (render probe).** `window.CAMLINT(t)` in the lab: 9 rays from the camera to a 3x3 grid on the hero's head and upper torso. If any ray hits another mesh first and that mesh's projected bbox covers > 12% of the frame, fail. Allowed with `fg:'threat'|'crowd'`. Also fail if any character part is within 1.2 u of the lens. This replaces the per-frame hiding in `clearLens()`: keep that only as a last resort and log every hide. | §3.3, §5.7; ANIM_DIAG P8; howmade §4.3 | `node src/lint_cam.js --times …` on the GT story flags 25.5-28 s (doctor's arm), 41-43 s (purple arm) and 46-48 s (teddy). Then fix the specs locally in a scratch copy, NOT in story/*.js, to show the lint goes green. |
| A8 | P1 | **Through-geometry and void lint.** Same probe: read the depth buffer at u = 0 and 1. Fail if > 8% of pixels are nearer than 0.6 u, or a frustum-corner ray hits within 0.4 u. Fail if > 3% of pixels show the clear colour or the void above a set (the wider lens shows set edges). | §3.3, §5.8; REFERENCE_V2 §11 | It flags under-car 60-62 s, under-bed 84.1-84.8 s, blanket 91 s, truck 108-111 s, and the black void at 86.5 s with fov 70. |
| A9 | P1 | **Overheads.** In `orbit` with e > 60: cap the rotation at 10 °/s (`|pan| ≤ 10 x dur`), require the hero head ≥ 4% H at u = 0.5, and allow canted top-downs only with `cant:true`. Overheads ≤ 8% of shots. | §3.4, §4, §5.9 | Lint table. A strip of the 21.7 s overhead turns at ≤ 10 °/s. |
| A10 | P1 | **Follow without late start or bounce.** For `follow`/`truck`/`panf`: default `lag 0.15` and `lead true`, root path only (`linPath`/`polyPath` + `lagged`; never a `get L()` that reads an animated bone). | §3.5 (22% slow starts vs v4 3%), §5.11; ref v3 walkers | A 15 fps strip of the 0.0 s walk: the subject scale stays within ±5% and the camera speed in the first 3 frames is ≥ 0.7x the mean. |
| A11 | P2 | **Prop inserts.** `mv:'insert'` frames the prop bbox with an 8-12% margin at u = 1, fov 50-60, a creep of 0.05. Lint: the prop bbox is inside the frame. | §3.3, §5.12 | 86.5 s sign: the whole sign and its text are inside the frame. |
| A12 | P2 | **Camera height rule in the linter.** Warn when e < -5° without `low:true` (the threat or a scale shot), and when the camera is more than 0.3 u below the subject's head on a MS. | §4 "Height" | Lint table. |
| A13 | P2 | **Update `ENGINE_V2.md §1`** with the new defaults (fov 70, zm 0, the push table, arc, head, insert, the lint commands). This is a docs file outside the engine, and A is its only editor for §1. | — | Read-through. |

Not to do: change shot lengths, the cut lead or captions; add any ease-in/ease-out pairs (all moves stay linear; one `fly` per
video); add shake beyond 1-3 peril shots.

---------------------------------------------------------------------------------------------------------------------------

## 3. Package B: animation

Goal: plain Roblox motion. Default R6 clips at Roblox cadence, pose-to-pose actions that snap in 2-9 frames and then hold dead
still, heads locked to the torso, one acting layer at a time, props welded to hands, and contact that touches without passing
through.

| # | prio | what | why (diag ref) | how to verify |
|---|---|---|---|---|
| B1 | P0 | **Roblox cadence.** Export `ROBLOX_SPEED = {walk:4.6, jog:6.5, run:9.0}` u/s from moves.js. Make it the default in `walk()`, `walkPath()`, `MV.pathWalk` and `walkCycle`. In crowd.js: walk 1.35 → 4.6, run 3.6 → 8, flee → 9. **Add `MV.cadence(o)`**: when a shot moves a character less far than the clip needs, drive the clip phase by **time** (`cyc = t * rate / len`, `rate = speedStuds / 14.5`) and accept the foot skate (the refs skate). Never slow the cycle to fit the ground covered. | ANIM_DIAG P1, §3.1; ref walk 0.87 s, sprint 0.40 s | A 15 fps strip of the 0.0 s walk: **one full cycle in 12-13 frames** (was 24). The jog at 12.67 s: one cycle ≤ 0.55 s. `src/lint_anim.js` reports every walk or run whose period is > 0.95 s or > 0.55 s. |
| B2 | P0 | **The run is the R6 clip played fast.** Replace the procedural legs of `MV.sprint` with the R6 `walk` clip at rate 1.7 (or `run` at 1.1), plus a torso lean of 0.15 rad, arms pumping at chest height (an aim on top of the clip), leg amplitude ≤ 0.6 rad and flight bob ≤ 0.15. | P9 | Strip of the 105.6 s sprint vs `ref/v3_sprint.jpg`: small fast legs, pumping arms, no moon bounds. |
| B3 | P0 | **Heads locked to the torso.** In `lookPass`: clamp the yaw to ±0.45 rad and the pitch to ±0.3. When a target lies beyond 0.6 rad, **turn the whole body** (a linear yaw tween of 0.25-0.4 s via `tw`) instead of the neck. Never look at a point behind the torso plane. The idle `glance` defaults to **0** (opt in with `p.glance`). The listener head turn in `lifePass` becomes a 1-frame snap of ≤ 0.4 rad, or nothing. Remove the walk head counter-sway. | P2 | Strips of the 0.53-1.33 s walk and the 101.8 s pull-run: the back of the hair is never visible while the torso faces the lens. `lint_anim.js` samples every 0.1 s and fails if any |head yaw − torso yaw| > 0.5 rad. |
| B4 | P0 | **Tweens, not springs.** Add `tw(t, t0, d, style='quadOut')` to moves.js with the Roblox EasingStyle set (linear, quad/sine/back in/out/inOut, constant = step). Use it for every gesture, reach, turn and IX pose. Defaults: an action takes 0.07-0.3 s (punch 0.07, point/raise 0.2-0.3, head snap 1 frame), a 180° turn 0.4 s, a hug approach 0.25 s, a push flight 0.27 s linear. **Then hold the exact pose**: no breathing or drift on a posed limb. Remove `spr()`/`pop()` from all body poses (keep them for props and FX only). `XFADE` 0.2 → **0.1**. | P3; howmade §3, §4.6 | A strip of the 31.5 s stand-and-point: the arm reaches its pose in ≤ 9 frames at 30 fps and then shows **zero** pixel change on the arm for the hold (diff the arm region between frames). No overshoot frame. |
| B5 | P0 | **Stop on idle, not mid-stride.** In `pose()`: when `p.walk === 0`, or the ground speed is below 0.05 u/s for more than 0.1 s, cross-fade over 0.1 s to `idle` with the legs together (blend to the clip's nearest contact phase). Any root motion inside an IX (pull, push, walking hand in hand) feeds `dist` or plays idle on the legs. Lint: a root moving > 0.3 u/s while the clip phase does not advance = sliding (fail). | P4 | Strips of the 16.2 s hug and the 42.9 s grab-talk: no leg frozen in the air while the body glides. |
| B6 | P1 | **One acting layer at a time.** `talk`: no per-word nods; **one gesture per line**, tweened in over 0.2 s and held for the line. Mouth flaps at 4-5 Hz on quoted words (v4) or face cycling at 3-4 Hz (v3), per character. Breathing at half amplitude, and off in MCU and closer (when the camera is < 2 u from the head). The weight shift is off while a clip or pose is held. Blinks stay. | P5; REFERENCE_V2 §3.3 | A strip of the 19.4 s talk-pat vs `ref/v4_talk.jpg`: the body is still, the arms hold one pose, only the mouth moves. |
| B7 | P1 | **Weld the props.** At the end of `lookPass()`: every held prop (`C.hold` registrations, the ticket, juice, stethoscope, letter) is placed on the hand at the R6 grip using the `Grip` empty (interface 1), **after** all poses, every frame. Never place a held prop in world space. Lint: the hand-to-Grip distance is < 0.15 u on every sampled frame of a holding shot. The stethoscope's earpieces go into the ears only through head attachment points at ±0.27 u (or the prop stays in the hand, away from the face). | P6; MODEL_DIAG §3.8, #16 | Stills at 4.8 s (jump-cheer), 7.9 s (Mia jump) and 75.7 s (juice): the prop is in the fist on every frame of a 1 s strip. |
| B8 | P1 | **Contacts that touch.** In interact.js: hug and reach targets sit on the other body's surface (back or shoulder), and the IK target is clamped out of the other body's box (`MV.bodyBox`, interface 3). The hugger's arms go straight forward at shoulder height (the ref v1 hug), with an approach tween of 0.25 s and a 1.1 s dead hold. The push uses 0.13 s contact, then the victim flies 0.27 s linear with T arms. Fix Mia's pink arm cone in hugs (an arm corner inside the other torso). Make sure `MV.kneel` actually fires (shots 23 and 103: the doctor and Mom stay standing). | P6, P7; MODEL_DIAG #9 | Stills at 49.5, 114.4 and 117.2 s and the 60.2 s shove: no forearm through a head, no hand inside a chest. The kneels kneel. |
| B9 | P1 | **Rest silhouettes.** `sit` and `slump`: both arms drop to `aim(Arm,0,0,0)` over 0.3 s as the body tips; a hand holding a prop rests on the lap. Walk: no outward arm abduction (check the life-layer shoulder breathing while walking, and the arm scale of the hoodie meshes). | P7 | Strip of 75.7 s: no zombie arms. A front strip of the walk: the arms hang flush like `ref/v3_walk.jpg`. |
| B10 | P1 | **Crowd cheer at 0.5 s.** Loop the up-pump part of the cheer clip with a 0.5 s period and a loosely shared phase (±0.1 s); the two front people may hold a V. | P10; ref v2_cheer | Strip of 33.4 s: period 0.45-0.55 s. |
| B11 | P1 | **Faces snap.** Face swaps take effect in 1 frame on the beat word (no cross-fade). Every character in frame has a face set for the beat, listeners included (no smiling while someone is in danger). | REFERENCE_V2 §3.3, §11 | Frame-by-frame check of 2 face changes. |
| B12 | P2 | **`src/lint_anim.js`** (portable Playwright with page.route like render_demo.js, lab mode, samples every 0.1 s): reports the cadence (B1), head-torso yaw (B3), springs or overshoot (B4: a joint angle exceeding its tween target), sliding (B5), prop distance (B7) and interpenetration (B8: an arm-part box inside another torso box by > 0.08 u). | — | Run it on the GT story before and after; paste the counts into `docs/fix_b/lint.md`. |
| B13 | P2 | **Update `ENGINE_V2.md §2, §3, §5, §6`** with `tw`, `ROBLOX_SPEED`, `cadence`, the weld and the new defaults. B is the only editor of those sections. | — | Read-through. |

Not to do: add new procedural layers; IK-bend R6 limbs (they are rigid boxes rotating at the shoulder and hip); lip-sync,
cloth or ragdoll.

---------------------------------------------------------------------------------------------------------------------------

## 4. Package C: model pipeline and look

Goal: models built like Roblox Studio parts (clean, opaque, culled, never coplanar, sized to the R6), crisp Roblox materials on
big surfaces, gold that reads as gold, and a Future/Realistic lighting look. Plus a QA gate the builders cannot skip.

| # | prio | what | why (diag ref) | how to verify |
|---|---|---|---|---|
| C1 | P0 | **Runtime material normaliser** (the fastest win: fixes all 136 existing GLBs without a re-export). `LKS.normalizeMaterials(root, THREE)` in looks.js, called from `place()` and `inst()` on every loaded GLB: `metalness → 0` (a material that was metal > 0.3 and gold-ish in hue gets the base colour `#FFC93C`, rough 0.35; silver-ish gets `#C8CDD3`); `transparent`/BLEND → opaque unless the node or material name is `Glow*`/`Beam*`/`Card*` (glass becomes opaque dark blue-grey `#2E3A48`, rough 0.1); `side → FrontSide` unless `Card*`/`Leaf*`/`Cloth*`; `castShadow = false` for `Beam*`/`Glow*` and for any additive or emissive-only mesh; texture `anisotropy ≤ 4` with mipmaps on. Log what it changed per asset once. | MODEL_DIAG §1 #1, #2, #6, #13; root causes 1-3, 8 | Baseline stills 55.5 s (car), 30.6 s (stethoscope), 0.5 s / 11.5 s (gate), 99 s (alarm light): the gold reads yellow-gold, the gate is no longer a black void, no shadow bands from the beams, no sorting facets. |
| C2 | P0 | **Future-style look.** In `look()`/`applyRig`: a PMREM `RoomEnvironment` built once (`scene.environment`), with `envMapIntensity` 0.25-0.35 on standard materials (set in C1) and 0 on avatars' face decals. Sun elevation 15-35° for day looks, hemi 0.35-0.5, shadow radius about 2-3 (soft but crisp edges), `sun.shadow.normalBias` tuned so flush bottoms do not acne. Night: navy ambient plus warm lamp pools (`LAMP_FX`). Per look, keep the `TARGETS` luma/warm ranges passing (`checkLook`). | howmade §2, §4.11; MODEL_DIAG root cause 2 | Stills of 4 looks (day, interior, night, hope) next to `hm/all.jpg`: plastic sheen on floors, soft AO-like corner fill, saturated colours. `checkLook` passes on each. |
| C3 | P0 | **`src/models/kit_v3.py`**: the only builder kit for new models. It wraps bpy so the rules cannot be broken by accident: <br>• `mat(name, hex, rough=0.45)` → opaque, metal 0, backface culling ON; `card_mat()` is the only double-sided/alpha one. <br>• `rmat(kind, tint)`: a library of crisp tiling Roblox materials generated once to `textures/rbx_*.png` (WoodPlanks, Brick, Cobblestone, Concrete, Asphalt with a painted line variant, Slate, DiamondPlate, Fabric, Grass, Sand) at **≥ 64 px/stud**, with box UVs at 1 tile = 4 studs; no fbm grunge (blotch < 0.1). <br>• `part(name, size, loc, m)` boxes with an optional 1-2 segment flat bevel; `wedge`, `cyl(…, verts≥24)`, `tube(path, r, sides≥16, caps=True)`, `ball(segs≥24)` with flat shading and sharp edges. No `blob`/`ico`/noise. <br>• `attach(a, b)` overlaps abutting parts by 2 mm; `decal(...)` sits +2 mm proud; `on_ground()` lifts by 1 mm. <br>• `grip(loc)` makes the `Grip` empty (interface 1); `beam()`/`glow()` make `Beam*`/`Glow*` nodes. <br>• `glass()` = opaque tint. `text_tex()` for signs, laid out with a safe margin so text never touches the frame. <br>• `STUD = 0.407`, `AV = {H:2.28, head_w:0.5, shoulder:0.81}`; `scale_check(expect)` before export. <br>• `export(name)` runs `model_qa_geo.py` and refuses to write when it FAILs (use `--force` only for debugging). | MODEL_DIAG §3 (root causes 1-7), §5 (rules) | `kit_v3_demo.py` builds 4 test props (a padlock, a crate, a stethoscope, a lamp post) in Blender 5; all 4 PASS the gate, and their sheets read at 270x480. |
| C4 | P0 | **QA gate.** `node src/model_qa.js --gate ...`: everything that is a WARN today and that the style rules forbid becomes a FAIL in gate mode: metal > 0.3; BLEND not on `Glow*`/`Beam*`/`Card*`; all-double-sided; z-fight > 0.01 u²; floating parts not named `Float*`; texel density < 32 px/stud; grunge blotch > 0.2; UV stretch > 25% on a textured part; tubes or round parts with < 16 sides (detect from the ring vertex count); degenerate tris > 0.5%; a hand prop without `Grip`; the size outside the EXPECT range. It writes `assets/<name>.qa.json` (the verdict + a hash of the GLB). Add a **`--look`** option that renders the sheet with the engine's day rig and C1+C2 applied, so the sheet shows what the video will show. | MODEL_DIAG §2, §5.11, §6 | `node src/model_qa.js --gate --all gt_`: the list of FAILs matches §2 of MODEL_DIAG plus the new gate rules. The 4 kit_v3 demo props PASS. |
| C5 | P1 | **Rebuild the worst gt_ models with kit_v3** (as the test of the kit, and because the next video may reuse them): `gt_wall_gate` (light steel doors, gold box bars, a chunky box padlock), `gt_gold_car` (a long box body with a wedge hood, box pillars, solid doors, opaque dark windows, 24-segment wheels, a chrome bumper box), `gt_stethoscope*` (black tube, silver headset, ear span ≥ 0.55 u, U over the shoulders for the neck version), `gt_trash_heap` (stepped boxes, crates, tyres, bags as rounded boxes), `gt_alarm_light` (opaque red emissive cylinder plus box housing, separate `Beam` node). Write them as new scripts (`src/models/gt_v3_*.py`); overwrite a GLB only after it PASSes the gate. | MODEL_DIAG §4 items 2-6 | Gate PASS + sheet for each; the baseline stills at 0.5, 11.5, 30.6, 55.5, 99 and 109 s re-rendered after the swap. |
| C6 | P1 | **Placement sanity in `place()`.** An optional `o.clear` check: warn when a placed asset's bbox intersects a character spawn box or another asset's bbox by more than 5 cm (the tree in the elders' heads, Daniel in the bed corner). It is a warning in the lab only, never at render time. | MODEL_DIAG #15, root cause 8 | The lab console lists the 2.04 s tree and the bed corner. |
| C7 | P2 | **Update `ENGINE_V2.md §4`** and add a `docs/MODEL_KIT_V3.md` usage page (API, rules, gate command). C is the only editor of those. | — | Read-through. |

Not to do: sculpted or smooth-shaded Blender meshes (except a plain grey SmoothPlastic creature if a story has one); textures
made of noise; metal on anything; transparent glass.

---------------------------------------------------------------------------------------------------------------------------

## 5. Order, and what "done" means

**Order inside each package:** the P0 items first, in table order. Each agent starts by rendering its own baseline stills
(§1, "Shared test bed") into `build/ab/<pkg>_before`, and ends with `build/ab/<pkg>_after` and a contact sheet
`docs/fix_<pkg>/ab.jpg` (before | after, the same 24 times). Look at the sheet at full size before handing back.

**Cross-package effects to expect:**
- A1 (fov 70) shows more set, so sky voids and set edges appear (86.5 s). That is reported by the A8 lint and fixed by the
  builders (REFERENCE_V2 §12.3). A does not shrink the lens to hide it.
- C1 and C2 change every frame's colour. A and B judge framing and motion, not colour, on their stills.
- B1 makes characters cover 2-3x more ground per shot. Some old GT shots walk people out of frame; that is expected. The new
  video's shots must be written for the new speeds (§12.2).

**Done when:**
1. A: `lintShots`/`lint_cam.js` on the GT story with the new defaults shows a head-size median 0.08-0.11, ECUs ≤ 6%, the head
   centre median 0.34-0.40, combined moves ≤ 25% (excluding arc and follow), pure pushes > 15 %/s ≤ 20%, and it lists the
   occluder, through-geometry and void shots. The A/B sheet reads like the refs.
2. B: `lint_anim.js` shows every walk cycle ≤ 0.95 s and every run ≤ 0.55 s, no head-torso yaw > 0.5 rad, no overshoot,
   no sliding, and props within 0.15 u of the hand. The strips of the walk, the sprint, the point and the talk read like
   the ref strips in `anim_diag/ref`.
3. C: kit_v3 exists and builds; the gate exists; the rebuilt gt models PASS; C1+C2 make the gold, gate and glass read correctly
   on the baseline stills.
4. Nobody edited a file or function outside their row in §1. Every needed outside change is listed under "Integration
   requests" in the hand-back report.

After the three packages merge, the coordinator renders the 24 baseline times once more with all changes together
(540x960, `--jobs 1`) and checks them before any new story shot is written.
