# CAMERA_DIAG: why the camera in `golden_ticket_final.mp4` "seems weird"

Compared with the 4 reference videos frame by frame, in motion. Tags: **[M]** measured with cv2 (LK + RANSAC similarity per frame,
the same method as `refv/work_diag/scripts/measure.py`), **[E]** read from the engine itself (the live specs and camera state via
`?lab=1`), **[O]** observed by eye on strips, contact sheets and A/B renders, **[I]** inferred.

Evidence images are in `docs/camera_diag/`. Scripts are in `docs/camera_diag/scripts/` (copies of the scratch ones in
`/tmp/claude-0/s/949951425115/scratchpad/camdiag/`).

## 0. Verdict in one paragraph

Our **temporal** camera numbers already match the references: the share of moving shots, the push size, linearity, roll
rates and pan speeds are all inside the reference range. The weirdness is **spatial**: the lens and where the camera stands. The
engine films everything with a **46° vertical fov**, the median of the shot means is 44.5° [E]. Roblox films with **70°** [I: the Roblox
default `FieldOfView`; the references look like it, and §3.1 has the A/B]. Our authors placed the camera at Roblox-like distances
(median r = 3.9 units = 9.6 studs), but through a lens 1.65x longer. Every shot therefore comes out about **1.6x tighter than a Roblox
shot** from the same spot: head size median **14.5% of the frame height, against about 9.4% in v4**. The background turns into a flat
wall, and the hero's own limbs and the bystanders' limbs fill the frame. On top of that there are 4 smaller problems:
1. pushes that are too fast and half lens-zoom (`zm 0.5`);
2. too many moves combined at once (push + roll in half the shots);
3. odd vantage points (under beds and cars, inside blankets and crowds, canted overheads with tiny figures, a sign cropped past the frame);
4. heads framed at the centre line instead of the upper third.

Fix the lens first. **The single change `fov 46 -> 70` with the same `r` turns 8 of the 10 tested shots into reference-looking
frames** (`camera_diag/ab_same.jpg`).

## 1. Global numbers, ours vs refs (same method, same crop) [M]

| | v1 | v2 | v3 | v4 | **ours** |
|---|---|---|---|---|---|
| shots (median length) | 128 (1.17 s) | 133 (1.10) | 108 (1.37) | 109 (1.33) | **121 (1.07)** |
| moving camera | 96% | 94% | 94% | 100% | **98%** |
| zoom ≥ 3% (push / pull) | 84% (65/19) | 77% (56/21) | 89% (72/17) | 98% (94/5) | **95% (84/11)** |
| push size, median | 14.2% | 11.5% | 11.0% | 11.0% | **13.4%** |
| push rate, median | 12.2 %/s | 9.8 | 8.0 | 8.2 | **12.7** |
| pure push (one axis): rate q25/50/75 | 8.3/11.8/13.4 | 8.4/9.8/16.2 | 6.8/10.4/12.2 | 6.0/8.1/11.4 | **8.4/12.4/23.5** |
| pure pushes faster than 15 %/s | 17% | 29% | 22% | 12% | **45%** |
| pan ≥ 8% W / tilt ≥ 8% H | 20/24% | 37/20% | 25/16% | 8/5% | **21/11%** |
| image rotation ≥ 2° (≥ 5°) | 75% (53%) | 78% (49%) | 41% (23%) | 20% (9%) | **53% (28%)** |
| ≥ 2 components at once | 72% | 75% | 44% | 20% | **62%** |
| rotation + zoom together | 62% | 63% | 38% | 19% | **51%** |
| linearity R² of the dominant move (median) | 0.93 | 0.93 | 0.93 | 0.995 | **0.966** |
| thirds of the dominant move (median) | .36/.34/.30 | .34/.34/.29 | .35/.31/.33 | .33/.35/.32 | **.34/.33/.33** |
| starts slow (v first 3 frames < 0.5 x mean) | 14% | 15% | 17% | 3% | **22%** |
| ends slow (v last 3 frames < 0.5 x mean) | 32% | 32% | 22% | 2% | **23%** |
| shots with ≥ 10° rotation: rate, median | 12.7 °/s | 11.8 | 14.9 | 8.3 | **11.8** |
| same-angle restart cuts | 2% | 2% | 0% | 2% | **2%** |

Notes:
- The "image rotation" in v1 and v2 is mostly not a Dutch roll. It is the image rotation that an orbit around a vertical axis
  produces when the camera looks down, plus parallax (REFERENCE_V2 §2.1). The fair comparison for a true roll is **v3/v4: 20-41%.
  Ours is 53%**. Of our 64 measured rotation shots, 25 are authored `roll` and 39 come from orbits, trucks and top-down spins [E].
- The per-frame jitter metric (std of velocity minus a 5-frame mean) is **not** usable as evidence. It is dominated by big
  moving foreground bodies that pull the tracker (ours: shot 12.7 s alternates between tracking the background and tracking the
  runner). Our real camera has no high-frequency shake.
- Speed curves are not the problem. Ours are as linear as v1-v3, and the push starts on frame 1. Only v4 is cleaner
  (R² 0.995, 2-3% eased).

## 2. Ten reference shots fitted frame by frame [M]

Cumulative scale, translation and rotation per frame, normalised to the shot. `c@` = the share of the move done at
u = 0.25/0.5/0.75 (linear = .25/.50/.75). `v0`, `v1` = the speed in the first and last 3 frames over the mean speed. Translations are % of
the frame width/height.

| # | shot | what it is [O] | move [M] | rate | curve | grammar |
|---|---|---|---|---|---|---|
| 1 | v4 4.37 s, 1.83 s | girl on the porch, full body, monster above right; wide lens, camera above head height | push +6.3%, nothing else | 3.4 %/s | R² .994, c .23/.46/.74, v0 .86 v1 1.00 | **dialogue/reaction creep**: one axis, ~3-6 %/s, linear from frame 1 to the cut |
| 2 | v4 13.27 s, 2.17 s | woman in the porch corridor, full body | push +7.7% | 3.5 %/s | R² .92 | same |
| 3 | v4 39.80 s, 1.90 s | boy at a desk, MS | push +10.9%, pan +7.1%, **roll +11.3°** | 5.7 %/s, 6 °/s | all 3 axes R² > .95, c .19-.23/.44-.50/.72-.82 | **arc**: push, yaw and roll locked together as ONE rigid constant-rate move (a camera swinging on an arc), never a roll stacked on a separate push |
| 4 | v4 56.63 s, 1.93 s | boy with a book, MS | push +11%, pan −10%, roll +11.8° | 6 °/s | roll R² .78 | arc, same as #3 |
| 5 | v4 2.10 s, 2.27 s | giant height reveal | tilt +88% H, pan +60%, push +44% | 39 % H/s | tilt c .16/.97/.98 (the `snap` curve) | the one eased move: creep, a snap, then a stop |
| 6 | v4 132.30 s, 1.57 s | paper storm follow | pan +85% W, push +37%, roll −18° | 54 % W/s | pan R² .96 | fast follow pan with the subject |
| 7 | v3 3.63 s, 1.70 s | crowd walking at the camera | push +35.5% | 21 %/s | **R² .999**, c .24/.51/.77 | big linear dolly into the crowd |
| 8 | v3 1.00 s, 1.27 s | truck along walking legs | pan +101% W, roll −19° | 79 % W/s | pan R² .89 | follow-truck at walking speed |
| 9 | v3 142.27 s, 2.03 s | the "alone" pull | push −63%, tilt +13% | −31 %/s | c .35/.64/.85, v0 1.55 → v1 .43 | big pull, decelerating (ease-out) |
| 10 | v2 15.13 s, 1.07 s | pan with the crawling monster | pan −35% W | 33 % W/s | c .05/.77/.89, v0 .09 | follow pan that starts late (reacts to the monster), then runs |
| 11 | v1 22.30 s, 1.50 s | OTS from behind the chained pair, push to the door | push +40% | 27 %/s | c .15/.33/.79 (accelerating) | dramatic push on "one person from every pair" |
| 12 | v3 30.97 s, 3.37 s | high overhead of the friends | pan +49%, tilt −22%, rotation +18° | 5.4 °/s | rotation lands late | **overheads rotate slowly**: 5-10 °/s over 2-4 s, figures readable |

Seen by eye in the refs on the same strips [O] (`camera_diag/seq_v4.jpg`, `seq_v3.jpg`, `s_roll_ref.jpg`):
- **Lens:** wide, with deep perspective. Corridors, streets and crowds recede, and the environment reads in every shot.
- **Shot size:** the hero is full body or knees-up. In v4 the head is about 9-10% of the frame height (median of 27 hero shots
  measured by eye: 45 px of 480). Close-ups are rare and saved for the threat (monster ECUs in v2 and v4).
- **Head position:** the head centre sits at 0.33-0.42 of the frame height from the top. It never sits at the caption band
  (0.62-0.72).
- **Height:** v4 puts the camera above head height looking down a little: the floor and the tops of heads show. v1 and v2 hero
  shots sit at chest height looking slightly up. The pitch stays within about ±10°, and the horizon and verticals stay level unless
  an arc is rolling.
- **Walkers:** v3 shoots walking people as a lead or truck at their speed. The subject stays the same size, the legs move and the
  ground scrolls. The camera does not bounce with the body.
- **Foreground:** a foreground occluder is always the threat (the monster's arm) or crowd immersion, never a random adult's arm
  across the hero's face.

## 3. What is weird in ours, ranked

### 3.1 The lens is too long (the main cause) [E] [M] [O]
- **fov:** 109 of 113 sub-shots leave `fov` unset, so `camera.js` uses 46 (`s.fov ?? 46`). The live camera fov has a median of
  44.5° and a range of 26-102°: `zm` zooms in further during pushes [E, `camlog.json`]. Only 6% of shots are below 40°.
- **Distance:** r has a median of 3.9 units (9.6 studs), with q25/q75 of 2.8/6.5 [E]. That is a normal Roblox operator distance.
- **Result:** the main head is a median **14.5%** of the frame height (q25/q75 8.9/18.7%), and **20% of shots are ECUs (> 20%)**
  [E, camera state + projection]. The v4 median is about 9.4% [O]. 0.145 x tan(23°)/tan(35°) = 0.088: **the same r at fov 70 lands
  exactly on the reference shot size.**
- **A/B** (`camera_diag/ab_same.jpg`, 540x960 stills, the same frame and the same r, only fov 46 → 70, zm 0, roll off): the
  shots at 17.2, 24.6, 41.6, 11.5 and 8.6 s turn into full-body or knees-up frames with depth behind them, like v4 and v3. The shots
  at 27.3 and 46.9 s keep a foreground occluder, which is an authoring problem (§3.3). The shot at 86.5 s shows **black void above the
  set**: a wider lens needs set extents and backdrops.
- A second A/B (`ab_1.jpg`/`ab_2.jpg` in scratch) kept the subject size instead (fov 70 and r x 0.606). That only widens the
  background, and the shots stay cramped. **So keep r and change the lens.**
- I could not measure the reference fov from pixels. Homography and Bougnoux self-calibration, validated on our own video, gave 80°
  for a true 44.5°, so the method is useless here. "Refs = 70°" is inferred from the Roblox default and from the A/B match.

### 3.2 Pushes too fast, and half of them a lens zoom [M] [E]
- 45% of our pure pushes run faster than 15 %/s (refs 12-29%). Our q75 is 23.5 %/s, against 11-16 in the refs. The v4 dialogue
  creep is 3.4-5.7 %/s, and ours on talking shots is 12-14 %/s (gt 8.8 s: +12.5% in 1.03 s; 9.9 s: +14% in 1.1 s).
- `zm 0.5` (camera.js `shotCam`) turns half of every push into a fov change. It was tuned so that the **frame metric** matched the
  refs (+13%), which is exactly the "matched numbers, wrong feel" trap. A lens zoom has no parallax and reads as a zoom-in on every
  cut. `dolly` with push 3.2 at zm 0.5 shrinks the fov from 46° to about 23° inside one shot.

### 3.3 Things in front of the lens, odd vantage points, tight crops [O]
Counted on all 121 shot mid-frames (`camera_diag/g_gt_c.jpg`; a, b and d sheets in scratch):

| problem | ours | refs (v2/v3/v4 first 32 shots each) |
|---|---|---|
| foreground body or prop between the camera and the hero, ≥ 15% of the frame | **≈ 26 (21%)**: the doctor's arm at 25.5-28 s, the purple arm across Daniel at 41-43 s, the teddy and table at 46-48 s, car frames, the blanket | ≈ 10%, and always the monster or crowd immersion |
| hero head > 20% of the frame or cut by the frame edge | **≈ 20 (17%)** (29-31 s, 46-47 s, 67, 71, 82, 89, 91, 101 s) | about 1 per 30 shots, apart from the monster ECUs |
| camera under or inside geometry | **≈ 8 (7%)**: under the car at 60-62 s, behind the bed legs at 84.1-84.8 s, inside the blanket at 91 s, inside the garbage truck at 108-111 s | 0 |
| canted or overhead frames with tiny, unreadable figures | **≈ 14 (12%)**: 2, 5, 22, 33, 43, 51, 66, 75-76, 86, 89-90, 119 s | about 3% (v3 21-22, v4 2), figures readable |
| prop insert cropped past the frame (the sign text bigger than the frame) | 86-88 s | 0 |

### 3.4 Too many simultaneous moves, and roll in the wrong places [M] [E]
- 62% of our shots combine ≥ 2 components and 51% combine rotation with a push, against v4 20%/19% and v3 44%/38%. Authored `roll`
  is on 32 of 113 sub-shots, and 39 more rotation shots come from orbits and trucks.
- Our rolls sit on close dialogue and reaction shots (gt 26.9 s: a CU with an arm in front, +5.6° while pushing +9%). In v4 a roll
  is only ever part of an arc on a medium shot (§2 #3, #4).
- Our top-down orbits: `orbit` with pan 18-20 at e 84 spins 18° in 1.3 s, a perfectly linear 14 °/s turntable (gt 21.7 s:
  R² 1.000). The reference overheads rotate 5-10 °/s over 2-4 s (v3 31.0 s) or spin while pulling for a long time (v3 34.3 s:
  172° over 8.8 s).

### 3.5 Framing height on the screen [E]
- The main head centre is at a median of **0.47** of the frame height from the top (q25/q75 0.40/0.59; 10% at ≥ 0.67, which is the
  caption band). The refs sit at 0.33-0.42 [O]. Cause: `L` is the head or chest point and the camera aims straight at it, so the
  head lands at the centre.
- Camera height is **fine**: a median of +0.31 units above the main head (q25/q75 +0.02/+0.78). 11% of shots are more than
  0.3 below the head. The median pitch is −6°, and 68% of shots are within ±10°. Static Dutch angle at mid-shot: 19% of shots
  ≥ 2°, 3% ≥ 4° [E]. Height, pitch and static Dutch angle are not the problem.
- Lens distortion: none in either. Both are pinhole and our post has no barrel. Mid-shot pops from `clearLens()` hiding extras:
  2 in the whole video [M], negligible.

## 4. The reference camera grammar (target)

| class | share | move | speed | curve | lens / framing |
|---|---|---|---|---|---|
| **creep** (dialogue, reaction, a held beat) | 45-55% | pure dolly-in, one axis | **3-8 %/s** subject growth (total 5-10%) | linear, full speed on frame 1, still moving at the cut | fov 70; MS/FS (head 8-11% H); head centre at 0.34-0.40 |
| **narrative push** | 15-20% | dolly-in | 8-14 %/s (total 10-16%) | linear | fov 70; FS/WS |
| **big dolly / pull** (beats only) | 6-8 shots / 2-3 min | dolly ±30-75% | 20-35 %/s | linear; pulls may decelerate (v3: .35/.64/.85) | fov 70, constant |
| **arc** (the only roll) | 15-20% | orbit yaw 5-10% W + roll 4-12° + push 5-11%, all locked to one u | roll 4-8 °/s | linear on all axes | MS or wider, never ECU |
| **follow / lead / truck** | 10-15% | camera at the walker's speed: lead backwards, truck sideways, or follow pan | truck 55-80% W/s; lead keeps subject scale ±5% | linear, no bounce: the path is the root path low-passed, never the head | head 0.30-0.35 |
| **overhead** | 5-8% | high or top-down, rotation and/or pull | 5-10 °/s over ≥ 1.5 s | linear | figures readable: head ≥ 4% H |
| **snap reveal** | 1 | tilt/crane | `snap` curve | — | — |
| static | ≤ 5% | — | — | — | — |

Further rules:
- **Height:** the camera sits at chest to just above head height of the subject, so e is +3..+12° on a MS. Low angles (e < −5°)
  only for the threat or `scale` shots.
- **One idea per shot:** at most 25% of shots combine axes, and then only as an arc or a follow.
- **Nothing between the lens and the hero's face** except the threat or a deliberate crowd immersion.

## 5. Concrete engine changes

In `web/lib/camera.js` (the roles copy, which feeds the next video's copy):
1. **Lens default 70.** `shotCam`: `fov = s.fov ?? 70` (now 46). The OTS auto-lens and the `scale` solver keep their own solve. In
   `scene.js` `cam()` change the default argument `fov = 50` to `70`, and `camAt` from `45` to `70`. **Keep the authored r** (§3.1);
   do not rescale distances.
2. **Pure dolly.** Default `zm = 0` (now 0.5). `fov1` only on request. Drop the "frame metric must read +13%" goal in `lintShots`, and
   lint the **subject growth** instead.
3. **Push table by class** (`MV_DEFAULT` + `defaultMove`): `push` (creep) 0.05-0.10 per sub-shot (≈ 3-8 %/s at 1.1-1.5 s), the
   narrative push 0.10-0.16, `dolly` 0.3-0.7 kept for beats. `defaultMove`: drop the random roll; pan 6-10° only as `arc`.
4. **New `arc` move** (replaces stand-alone `roll`): `{ mv: 'arc', pan: ±(6..12), roll: ±(4..12), push: 0.05..0.11 }`. Yaw, roll
   and dolly share the same `e = ease('lin', u)`. Lint: `roll` without `mv: 'arc'` is an error. Arcs go on ≤ 20% of shots, never
   with a head > 13% H, sign alternating.
5. **Framing solver: aim below the head.** New spec field `head: 0.37` (the target screen y of the look-at point, from the top).
   In `shotCam` after `pos`/`target`: `drop = (0.5 - head) * 2 * tan(fov/2) * dist`, then `target -= upv * drop` (only for push,
   pull, arc, follow, truck and ots; never for top-downs). Default 0.37. With fov 70 this puts heads at 0.34-0.40 like v4 and keeps
   faces out of the caption band.
6. **Shot-size lint (no render needed).** For each sub-shot at u = 0, 0.5, 1, project the hero's head (the hero = `who`, else
   the nearest CH to `L`):
   - head size = `0.49 / (2 tan(fov/2) d)`. Fail if > 0.20 (ECU) on more than 6% of shots, or if the median is > 0.12. Target median 0.09-0.10.
   - head centre y: fail if < 0.12 or > 0.55.
   - head box cut by any frame edge: fail unless `ecu: true`.
7. **Foreground-occluder lint.** At u = 0, 0.5, 1 cast 9 rays from the camera to a 3x3 grid on the hero's head and upper torso.
   If any hits another character's or prop's mesh first, and that hit covers > 12% of the frame (by its projected bbox), fail.
   Allow it with `fg: 'threat' | 'crowd'`. This replaces relying on `clearLens()` to hide people (a binary per-frame hide = pop risk).
8. **Through-geometry lint (render QA).** Read the depth buffer once per sub-shot at u = 0 and 1. Fail when more than 8% of pixels
   are nearer than 0.6 units, or when any frustum corner ray hits geometry within 0.4. Catches the under-car, under-bed,
   inside-blanket and inside-truck shots. Also fail when more than 3% of pixels are background clear-colour/void (the wider lens shows set edges).
9. **Overheads:** in `orbit`, cap the rotation rate at 10 °/s (`|pan| ≤ 10 x dur`). Require the hero's head ≥ 4% H at u = 0.5.
   Overheads stay at ≤ 8% of shots, and canted top-downs (up vector not aligned to a set axis) are allowed only with `cant: true`.
10. **Combination cap** (lintShots): shots with ≥ 2 of {push ≥ 0.03, pan ≥ 6°, roll ≥ 2°, de ≥ 5°}, excluding `arc` and the
    follow family, ≤ 15%.
11. **Follow moves without bounce:** `follow`/`truck`/`panf` already low-pass the root path, so keep them on root paths only (the
    5 `get L()` specs that track an animated body should use `path` + `lagged`). Lower the default lag to `lag 0.15` with `lead true`,
    so the camera does not start late (we have 22% slow starts, v4 has 3%).
12. **Prop inserts:** frame the whole object with 8-12% margin (lint: the prop bbox is inside the frame at u = 1).

Authoring rules for the next shot list:
- Default sub-shot: `{ L: chest point, a, e: 4..10, r: 3.5..6, push: 0.06..0.10 }` at fov 70 (= knees-up or full body).
- MCU (head 14-16%) only on the emotional key line, about 1 in 8 shots. ECU only for the threat or the ticket.
- Put the camera where a Roblox player's free-cam could be: never under furniture, inside props or inside the crowd's limbs.

## 6. Expected effect (check after the changes) [I]
- Head size median 0.145 → about 0.09 (×0.606), and ECUs 20% → about 3%, with no change to r.
- Head centre at a median of about 0.37, and nothing in the caption band.
- Combined moves 62% → ≤ 25%, rotation shots 53% → 25-35% (arcs + overheads), pure pushes > 15 %/s 45% → ≤ 20%.
- The temporal metrics (moving share, linearity, cut-on-motion) stay where they are already right.
- Risk: the wider lens exposes set edges and empty sky. Budget set extents and backdrops, plus the void lint (item 8).
