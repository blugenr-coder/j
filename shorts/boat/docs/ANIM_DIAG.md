# ANIM_DIAG: why our character animation looks "weird" (golden_ticket_final.mp4 vs the references)

Method: 15 fps strips of 26 of our action moments and 23 matching reference moments, plus 30 fps strips for timings, read frame
by frame at full resolution. Strips (time stamps are shot-local, the file name gives the moment):
- ours: `/tmp/claude-0/s/949951425115/scratchpad/anim_diag/ours/*.jpg` (absolute start times are in the table at the end)
- refs: `/tmp/claude-0/s/949951425115/scratchpad/anim_diag/ref/*.jpg`
- side-by-side cadence sheet: `/tmp/claude-0/s/949951425115/scratchpad/anim_diag/CMP_cadence.jpg`
- strip tool: `/tmp/claude-0/s/949951425115/scratchpad/anim_diag/tools/strip.sh video start dur out [fps] [cols]`

Our numbers matched the refs (share of shots with motion, median shot length), so how much moves is fine. **How it moves is not.**
The refs are plain Roblox. They use the default Animate clips played fast, and pose-to-pose actions that snap in 2-9 frames and
then hold dead still. Heads stay locked to the torso. Ours plays the same clips in slow motion, layers springy procedural motion
on top, twists heads on their own, and often stages the action where it cannot be read.

---

## 1. Reference timings (measured)

All the timings are read at 15 or 30 fps from the strips above. "f" = frames at 30 fps.

| action | ref moment | timing | how it moves |
|---|---|---|---|
| walk cycle (2 steps) | v3 19.6-20.6 (Abernathy); v4 48.8-50.4 (two kids) | **0.87 s** (v3, matches the autocorrelation); about 0.8 s (v4) | default R6 walk. Seen from the front the arms hang flush and barely swing; the legs swing modestly; the head never turns; no visible bob |
| sprint cycle | v3 91.5-92.1 ("he ran") | **about 0.40 s** (a leg comes up every 0.2 s) | the same R6 locomotion played fast: arms pump forward at chest height, a small lean |
| 180° turn while walking | v3 131.43-131.83 | **0.40 s (12 f)** | the whole body turns as one rigid piece; the legs keep cycling; the head stays with the torso |
| head turn | v4 39.0 | **1 frame** | a snap, small angle |
| punch | v4 59.78-59.85 | **2 f (0.07 s)** to reach the face, a 0.2 s hold, the face swaps in 1 frame on impact | effectively Constant/Linear; no wind-up |
| arm raise (asking) | v4 56.7 | about 0.3 s | linear, then held |
| hug | v1 130.77-130.97 | approach **about 0.2-0.3 s (6-9 f)**, then **a hold of 1.1 s with zero body motion** (only the camera pushes and rolls) | hugger's arms straight forward at shoulder height; the bodies overlap and pass through each other, and it still reads because the silhouette is clear from a 3/4 high angle |
| push | v1 133.33-133.73 | contact about 0.13 s, then the victim flies back over **0.27 s (8 f)**, linear | victim's arms flung out in a T; then a hard cut |
| jump across a gap | v1 36.23-37.3 | about 0.6 s in the air (the analysis says 0.6; on this strip it is 0.6-1.0 with the cut) | R6 jump pose (arms up), legs straight, no squash |
| talking | v4 23.2-24.5 | mouth decal swaps every 2-3 frames at 15 fps (**4-5 Hz**) | the body is completely still; the arms hold ONE pose (crossed) for the whole line |
| talking (v3) | v3 152.1-153.5 | face cycling at 3-4 swaps per second | walks or stands, no gestures |
| crowd cheer | v2 131.2-134.0 | arms pump up and down with a **period of about 0.5 s**, the phase loosely shared | the two front characters hold a V cheer |
| face swap | everywhere | **1 frame**, on the beat word | - |

**Easing in the refs.** Not one of the 23 moments shows **overshoot, anticipation or a springy settle**. The locomotion is the
baked R6 clip data, which we already have in `anims/r6.json`. Each keyed action (Moon Animator style) is a few poses: the change
happens in 2-9 frames at a near-constant speed (Linear, or at most a Quad/Sine Out), and then the pose **holds exactly still**
until the next one or the cut. Roblox's own Animate script cross-fades clips in **0.1 s** (the `fadeTime` of walk, idle, jump
and the emotes) and the fall in 0.3 s. The walk and run play at `speed / 14.5`, so the cadence comes from the WalkSpeed. The
feet are **not** locked to the ground, and they visibly skate. Nobody minds.

---

## 2. Ranked problems (ours), with frame refs and the cause in the code

Frame refs: strip name plus the shot-local time printed on each tile (the absolute start time is in the table in section 4).

### P1. Every walk and run plays in slow motion (the biggest "weird") [measured]
- Daniel's walk, `a_walk` 0.0-1.3 (abs 0.0-1.3): one arm stays forward for 7 frames at 15 fps. A **full cycle takes about 1.6 s**
  (1.7 s by the code). **The ref takes 0.87 s, so ours is 1.9x slower.** See row 1 against row 2 of `CMP_cadence.jpg`.
- The old man's "fast jog", `f_jogjacks` (abs 12.67): the legs cross every 0.57 s, so a **full cycle takes 1.13 s. The ref sprint
  takes 0.40 s, so ours is 2.8x slower.** The legs split wide (about 54°) at a slow cadence, which reads as moon-bounding.
- Daniel's sprint, `s_sprint` (abs 105.6): a cycle of about 0.8 s, 2x slow.
- **Cause.** The cadence is locked to the ground covered (`scene.js:740`, `moves.js walkCycle/sprint`), and the shots move
  people far too slowly. Story speeds are mostly **1.1-2.6 scene units/s, which is 2.7-6.4 studs/s** (`AV_SCALE` 0.407). Roblox
  walks at **16 studs/s (6.5 u/s)**. The refs' cadence implies about 11-12 studs/s for a walk and about 24 for a sprint. The
  crowd defaults are slow too: walk 1.35 u/s and run 3.6 u/s (`crowd.js:251`).
- The walk clip covers 6.74 studs per cycle (2.74 u for an adult). For a 0.85 s cycle the ground speed must be **about 3.2 u/s
  (8 studs/s) at the minimum, and 4.5 u/s is better**.

### P2. Heads twist on their own, and the necks look broken [observed]
- `a_walk` 0.53-1.33: Daniel's torso and hoodie pocket face the lens while his head turns about 90°, until **we see the back of
  his hair** (the `lookAt` up at the wall behind him, `lookW` up to 0.75, act1.js line 0).
- `r_pullrun` 0.07-1.13: the body runs toward camera-left and the head faces away.
- `n_shove` 0.33-0.8: the body is side-on and the face looks at the camera.
- The refs **never** turn the head on its own. A turn is the whole body (v3: 0.4 s for 180°) or a small head snap in 1 frame (v4).
- **Cause.** `lookPass` (`scene.js` about line 873) allows ±1.15 rad (66°) of yaw. It slerps the head toward targets behind
  the body and adds 0.2x the yaw to the torso. Under that, the idle `glance` layer (`scene.js` about line 771) swings the head up
  to ±1.1 rad every 2.4-4.6 s on a spring. The listener head-turns in `lifePass` add another springy turn. Seen from a moving
  camera, these stack into the broken-neck look.

### P3. The motion is springy and drifting, never a snap and a hold [observed + code]
- `k_standpoint` 0.93-1.73: the doctor's raised arm never stops moving; it keeps drifting for 0.8 s.
- `h_talkpat`: the head nods on every word.
- Gestures "spring in" with overshoot. `spr(x, 6, 0.45)` overshoots by **about 20%**, and the glance spring `spr(dt, 2.2, 0.55)`
  by about 13% with a 0.27 s rise. `pop()` adds an anticipation dip. The clip cross-fade `XFADE` is **0.2 s**; Roblox uses 0.1 s.
- The refs show **2-9 frame transitions, Linear or Quad-Out, no overshoot, then a dead hold**. Our motion is the reverse: soft in,
  wobbly out, never still. That reads as "floaty" and "not Roblox".

### P4. Legs freeze mid-stride while the body glides [observed]
- `g_hug` 1.07-1.73: last year's winner holds one leg far forward, in the air, for 0.7 s while she "mimes writing".
- `m_grabtalk` 0.67-1.53: Mom and Mia walk off with their legs nearly frozen in a stride; the bodies slide.
- `n_shove` 0.13-0.8: Daniel's legs stay locked in a step while the push moves him.
- `s_sprint` 0.0-0.27: Mia's legs are static while she travels.
- **Cause.** `S(id, .., { walk: 0, dist: q.dist })` (for example act1 shot 2) and walks whose `dist` stops growing keep the walk
  clip at full weight on a phase that no longer advances. This freezes the stride pose: the walk branch is taken whenever
  `p.walk !== undefined` (`scene.js:734`). `pathWalk`'s `moving` blend fades the weight, but the clip phase can stop with the legs
  apart. Inside interactions (IX hands, push) the root moves with no ground distance at all.

### P5. Too many simultaneous micro-motions [code + observed]
- One talking or standing character carries all of these at once:
  - breathing (torso and shoulders);
  - a slow weight shift;
  - idle head glances;
  - a nod on every spoken word;
  - a gesture on about every third word, alternating arms and shapes;
  - listener head turns toward the speaker;
  - blinks;
  - in a walk, a head counter-sway (0.06 rad) and a body bob.
- The refs use **one** of these at a time:
  - v4: mouth flaps at 4-5 Hz and the body still, with one held arm pose for the line;
  - v1: a face swap plus one gesture;
  - v3: face cycling while walking.
- The busy layering looks "alive" in a game engine and wrong in Roblox, where an idle body is nearly a statue.

### P6. Hands and props do not connect [observed]
- The golden ticket floats free of the hand: `d_jumpcheer` 1.33-1.8 (the ticket is centred above the head while the fist is off
  to the right), and `e_miajump` 0.07-0.47 (the ticket sits top-left, away from both hands).
- The juice box floats beside Mia's hand: `p_slump` 0.07-0.8.
- `j_kneel` 0.2-1.4: the doctor **never kneels**. His huge forearm sweeps through the kid's head and chest in front of the lens,
  and then the next kid pops in within one frame (1.40-1.47).
- `u2_kneelhug` 0.0-1.0: Mom does not kneel. Her arm sticks out level **through Mia's head** and holds there.
- `n_shove` 0.13-0.47: the guard's hand is buried inside Daniel's chest.
- The refs overlap bodies too (v1 hug), but the props are welded to the hand (Roblox Tool grip), and the pose that reads is the
  one that was asked for.

### P7. Unnatural held silhouettes [observed]
- `p_slump` 0.0-0.8: Mia sits with **both arms held straight out** (zombie arms) while she "sips". During the slump (1.07-1.53)
  the arms stay splayed at about 45° as she tips over. A sleeping body's arms must drop.
- Daniel's walk, `a_walk` 0.53-1.33 and `w_step`: the arms ride out from the body (abducted). In the ref walk (v3, v4) the arms
  hang flush. Check the hoodie arm meshes and any z-raise left on the arms during locomotion.
- `g_hug` 0.0-0.53: a frozen hug is fine (the ref holds too), but ours is shot from behind at mid height, so it reads as two
  blocks touching. The ref shoots it 3/4 from high.

### P8. The action is staged where it cannot be read [observed]
This is a camera problem that the user perceives as an animation problem.
- **Foreground limbs fill the lens:** `j_kneel`, `k_standpoint` 0.93-1.73, `n_shove`, `u2_kneelhug`.
- **The action is hidden behind an object:**
  - `o_sprintslide`: the whole sprint and slide happens behind a wheel (0.13-1.4);
  - `q2_crawl`: the crawl is a log sliding under the bed, with no limbs visible;
  - `t_tumble`: the bodies pop up out of the truck bed at 1.0 with no visible launch.
- **The action is too small to see:** `a2_stop`, where the head-tilt beat happens with Daniel a few pixels tall.
- In the refs the doer is unobstructed, at full body or MED, 3/4 and slightly high, and the verb happens in the middle of the frame
  (v1 hug and push, v1 jump, v3 turn, v4 punch).

### P9. The run style is wrong as well as slow [observed + code]
- Our procedural `MV.sprint` swings the legs up to about 0.95 rad with a flight bob of 0.42 and a counter-twist. At our slow
  cadence this is big floating bounds.
- The Roblox run is the R6 walk clip at a high rate, with the arms pumping forward and **small** legs (v3 sprint strip).

### P10. The crowd cheer is slow and uniform in shape [observed]
- Our cheer is the 1.04 s clip on a 1.25-1.75 s loop (`scene.js:815`), so the arms move slowly.
- The ref pump has a period of about 0.5 s. `l_crowdcheer` is mostly too far away to judge.

What already works:
- `u_hug` (the mutual hug) reads.
- Mom's mouth flaps in `h_talkpat` are close to v4.
- Mia's hop in `e_miajump` and the boy's cheer in `d_jumpcheer` 0.4-1.0 are fine in shape (but not in props).

---

## 3. Concrete engine fixes (in priority order)

1. **Roblox cadence, everywhere (P1, P9, P10).**
   - Add `ROBLOX_SPEED = { walk: 4.6, jog: 6.5, run: 9.0 }` in scene units/s (11 / 16 / 22 studs/s). Make them the defaults of
     `walk()`, `walkPath()`, `MV.pathWalk` and `crowd.js` (walk 1.35 → 4.6, run 3.6 → 8, flee 4.2 → 9).
   - Add a lint that fails a shot whose walk cycle is longer than 0.95 s or whose run cycle is longer than 0.55 s
     (period = `stride / speed`).
   - When a shot needs a short travel, **cut the path short or start the walk off frame. Never slow the speed.**
   - Alternative, closer to Roblox: drive the cadence by time, `cyc = t * rate / c.len` with `rate = speedStuds / 14.5`, and
     accept the foot skate.
   - Sprint: replace the procedural `MV.sprint` legs with the R6 `walk` clip at rate 1.6-1.8 (or the `run` clip at rate 1.1), plus
     a lean of 0.15 and arms pumping at chest height. Cut `A` to about 0.6 and the flight bob to 0.15.
   - Crowd cheer: loop the up-pump part of the cheer clip with a 0.5 s period.
2. **Lock the heads to the torsos (P2).**
   - `lookPass`: clamp the yaw to **±0.45 rad** and the pitch to ±0.3. When the target is beyond about 0.6 rad, **rotate the whole
     body** toward it (an S() yaw tween of 0.25-0.4 s, linear) instead of the neck.
   - Never look at a point behind the torso plane.
   - Set the idle `glance` to 0 by default (opt in per shot), and make the listener head-turn a 1-frame snap of at most 0.4 rad,
     or nothing.
   - Remove the walk head counter-sway.
3. **Tweens, not springs (P3).**
   - Add `tw(t, t0, d, style = 'quadOut')` with the Roblox `EasingStyle` set (Linear, Quad, Sine, Back In/Out/InOut; Constant =
     step). Use it for every gesture, reach, turn and IX pose.
   - Defaults for one action: **d = 0.07-0.3 s** (punch, point, raise, head snap: 2-9 frames), turn 180° = 0.4 s, hug approach =
     0.25 s, push flight = 0.27 s.
   - Then **hold the exact pose** (no drift, no breathing on the posed limb) until the next key or the cut.
   - Remove `spr()` and `pop()` from all body poses (keep them for props and FX if wanted). Set `XFADE` to 0.1.
4. **Stop on idle, not mid-stride (P4).**
   - In `pose()`, when `p.walk === 0` or the ground speed is below 0.05 u/s for more than 0.1 s, cross-fade (0.1 s) to `idle`
     at the clip's nearest contact phase, with the legs together.
   - Any root motion inside an IX (a pull, a push, walking hand in hand) must feed `dist`, or play `idle` on the legs.
   - Add a lint: a character whose root moves more than 0.3 u/s with `dist` not growing = sliding.
5. **One acting layer at a time (P5).**
   - `talk`: no per-word nods. **One gesture per line**, tweened in over 0.2 s and held for the line, chosen per line (not every
     third word).
   - Mouth flaps at 4-5 Hz (v4) or face cycling at 3-4 Hz (v3), chosen per character.
   - Halve the breathing and switch it off in MCU and closer.
   - Switch off the weight shift while a clip or pose is held.
6. **Weld the props, check the contacts (P6).**
   - Attach a held prop (the ticket, the juice box, the stethoscope head, the letter) to the hand part at the R6 grip, offset
     (0, -1, 0) studs from the arm centre, every frame, after the pose. Never place it in world space.
   - Add a debug lint: the hand-to-prop distance must stay under 0.15 u in every frame of a "holding" shot.
   - Reach and hug targets must sit on the other body's surface (shoulder or back), not inside the head. Clamp the IK target out
     of the other body's bbox.
   - Verify that `MV.kneel` actually fires in shot 23 and shot 103 (the doctor and Mom both stay standing).
7. **Clean the rest silhouettes (P7).**
   - `sit` and `slump`: drop both arms to `aim(Arm, 0, 0, 0)` over 0.3 s as the body tips; the hand holding a prop rests on the lap.
   - Walk: check for any outward z-raise left on the arms during locomotion (the life layer's shoulder breathing should be off
     while walking, as coded, but check the hoodie meshes and the gtDress arm scale).
8. **Stage the verb (P8).** Add two checks to the camera lint (`CAMV2.lintShots`):
   - (a) In a shot with a body verb, the acting character's whole bbox must be on screen, at least 25% of the frame height for
     full-body verbs (walk, run, kneel, fall, hug, push) and 15% for MED gestures.
   - (b) No part of any character within 1.2 u of the camera, and no occluder between the camera and the acting bbox centre (a
     raycast).
   - Default coverage for body verbs: full body or MED, 3/4, 10-25° high (v1 hug and push, v4 punch, v3 turn).
9. **Quick QA loop** for every act before the full render:
   - render the action moments at 540x960;
   - run `strip.sh` at 15 fps;
   - compare against the ref strips in `anim_diag/ref`;
   - check by eye: cadence (one walk cycle in 12-13 frames at 15 fps), the head with the torso, snap and hold, no floating
     props, the verb unobstructed.

---

## 4. Index of the strips we looked at
Ours: `golden_ticket_final.mp4`, abs start (s), the strip name in `anim_diag/ours/`:
- **walks and runs:**
  - 0.00 `a_walk`
  - 1.32 `a2_stop`
  - 2.52 `b_jog`
  - 3.30 `c_kidsrun`
  - 12.67 `f_jogjacks`
  - 21.73 `i_crowdwalk`
  - 58.37 `w_step`
  - 62.15 `o_sprintslide`
  - 101.78 `r_pullrun`
  - 105.61 `s_sprint`
- **jumps, falls and body actions:**
  - 4.83 `d_jumpcheer`
  - 7.85 `e_miajump`
  - 25.46 `j_kneel`
  - 31.54 `k_standpoint`
  - 75.73 `p_slump`
  - 81.01 `q_recoil`
  - 84.09 `q2_crawl`
  - 107.48 `s2_jump`
  - 111.09 `t_tumble`
- **hugs, contact and talking:**
  - 16.22 `g_hug`
  - 19.35 `h_talkpat`
  - 42.85 `m_grabtalk`
  - 60.18 `n_shove`
  - 114.42 `u_hug`
  - 117.24 `u2_kneelhug`
- **crowd:** 33.44 `l_crowdcheer`

Refs, in `anim_diag/ref/`:
- **v1:** `v1_jump`, `v1_hug`, `v1_push`, `v1_didit`, `v1_grab`, `v1_floor`
- **v2:** `v2_crawl`, `v2_cheer`, `v2_knock`, `v2_lever`
- **v3:** `v3_walk`, `v3_turn`, `v3_sprint`, `v3_hug1`, `v3_hug2`, `v3_sit`, `v3_carry`, `v3_talk`
- **v4:** `v4_talk`, `v4_walktalk`, `v4_punch` (+`v4_punch30`), `v4_raise` (+`v4_raise30`), `v4_lift`
