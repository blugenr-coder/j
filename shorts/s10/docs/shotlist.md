# The Last Street (#10): the authored cut, 51 shots

This file is the authored cut for #10. It replaces the s8 shot list that the fork copied in. `docs/shotlist_r8.md` is kept only as the format reference. Story and words come from `stories/r5/q_1` and are unchanged. Per-line staging and continuity are in `docs/STAGING.md`.

The runnable form of every camera key below is **`web/test/sl_10.js`** (run it with `TEST=sl_10`). It holds:
- all 51 shots as sub-shot lists, `SUB[0..38]` (one list per line; `cont`/`at` split and join the lines);
- stand-in staging per line, `SH[0..38]`, built from STAGING.md positions. Its jump arcs, ring, chimes, crown stack and gate kids exist only so that the cameras can be checked.

Act authors copy the lists into `act1-3.js` (these are still `stubAct`) and replace the stand-in staging with the real staging. Required staging changes are in §5.

- **Timing:** all times come from `build/timing.json` as installed at 21:33. Per `docs/VOICE_10.md` this is the **user's own recording**, total 137.2 s; the Piper take is kept as `voice_piper` and `timing_piper`. Every cut and beat is keyed on a word, so a re-time moves with the voice.
  - The line-cut times below assume **`CAM.cutOffset = 0.03`**: a line cut lands at line start + 0.03, and a mid-line cut at word.s - 0.04. The test sets this value; `web/story/sets.js` CAM is currently `{fov: 85}` only, which gives -0.05. Act authors should set 0.03 in sets.js.
- **Coordinates:** all are world coordinates (board squares 12 u, file x = -42 + 12 f, street z = -42 + 12 (r - 1)), except where a shot says `fr: 'LIV'` (living room frame at (420,0,0)).

## 1. Global rules (apply to every shot)

- **Lens**
  - fov is 85 everywhere. Roll is 0.
  - Faces stay inside the middle 60 % of the width.
- **Head classes** (head height as % of frame height):

  | Class | Head height |
  |---|---|
  | W wide | < 5 % |
  | M medium | 5-12 % |
  | C close | 12-20 % |
  | X crash CU | > 20 %, only at a crash peak |

  Measured over the v3 check stills: 127 faces are ≥ 4 %, with a **median of 6.6 %**. That is below the 8-10 % target, because this story has many lore and map wides (S01-S06, S12-S18, S39-S42, S48). In the character shots the faces are 7-15 %. One face is above 20 % (S35 crash).
- **Drift.** The engine drift (`applyDrift`) orbits the lens around L, and its `push` term scales the camera-to-L distance exponentially. With a far L (a tower, the gate, or a `lookTo` 15-60 u away), the default presets move the lens by units:
  - In S03 the lens went to y -0.95, which gave a black frame.
  - In S25 it went under the board.
  - In S08 it walked through Daniel.

  So there are four presets:

  | Preset | Values | Use |
  |---|---|---|
  | `D0` | v .25, yaw .4, pitch .15, push .25 | Near L (a character within ~6 u). |
  | `DF` | v .2, yaw .12, pitch .08, push .2 | Medium L. |
  | `DR` | v .07, yaw .5, pitch .2, push .3, wander | Holds that must not travel. |
  | `DL` | v .05, yaw .2, pitch .1, push .15, wander | **Any L or lookTo farther than ~12 u.** |

  DL is new; S01, S03, S05, S06, S08, S12-S14, S16, S17, S25, S30, S32, S39, S42, S46, S48 and S51 use it. With DL the camera is never still, but it does not travel.
- **Moves.** There is an eased snap or push about every 2 s, 0.6-0.9 s long (`inOut` or `out`).
  - **7 crash-ins:** S15 "Mia", S26 "ringed", S28 "hit", S35 "jump", S37 "horse", S45 "over" (jump apex, lead -0.25), S50 "didn't". Each is x1.8-2.2 in 0.4-0.5 s, and the next beat is a snap pull-out or a cut.
- **Cuts**
  - Cuts fall on sentence starts. The median shot is **2.69 s** (0.81-5.77 s).
  - The hook S01 is 5.77 s unbroken, with Daniel in frame 1.
  - **7 dissolves**, 0.15 s each and always during a move, never across a time skip: S06, S08, S13, S17, S22, S41, S48. Every other cut is hard and gets a sub thump.
- **Shake:** exactly one, S47 on "closed" (the ring slamming shut on nothing). It is the climax impact, so it is used here and not on Kyle's hit (S28), which gets a crash-in instead.
- **Look.** Day lines 0-15 are bright desaturated daylight. Lines 16-38 are midnight lifted. Every check still has mean luma ≥ 65 (the lowest across v3-v6 is 84). There is no vignette and no motion blur.
- **No 2D.** There are no cards, overlays, maps or diagrams. The knight's L path is shown only by Daniel's jumps and the camera (S39 aerial). In-world L dots or outlines (ASSETS §5.11) are **not used**: on screen they read as a diagram.
- **Captions:** one word, lowercase.
- **Faces** are per STAGING.md. Characters hold their poses while the camera acts.
- **Sound.** Music sits flat ~10 dB under the voice. Each DONG plays with the tower or the gate in frame where possible (S25, S27, S30, S32, S46, and S40-S42 lamps and tower). The sub thump is on hard cuts; the shake hit is at S47.

## 2. Shots

Format: **Lines / In / Head**, **Set-cast**, **Camera** (P = position, L = look target, `a`/`e`/`head` = orbit framing around L), **Sound**, **Verified** (check stills in `/tmp/claude-0/s/949951425115/scratchpad/s10/sl/`, `v3/t<time>.jpg` unless another dir is named).

### Act 1: lines 0-12, S01-S20

**S01 hook** (line 0, 0.00-5.77, M → W → M)
- Set-cast: Daniel in his pawn hat stands on the plaza square at (18,35), facing the camera; kids are spread on the board.
- Camera: P (18.3,2.85,32.6), L (18,1.95,35), DL. On "town", a 1.15 s inOut rise to the aerial at P (21,40,66) looking at (6,0,6); it holds over "streets are a giant chessboard" (small settle to (19,36,63)). On "every", back down to P (16.4,3.6,27.5) looking at (17.6,1.5,36); push on "hat" x.72.
- Sound: the music starts under the voice; no thump on frame 1.
- Verified: t0.7 (dan 10 %), t2.2/t3.0/t3.4 aerial board (v3), t4.4 (dan 5 %).

**S02 first** (line 1, 5.77-9.57, M)
- Set-cast: First Street porch. Mom and grown-ups stand on the lawn; six-year-old kids walk to Second.
- Camera: P (-0.5,2.1,-29), L (-9,1.9,-38.4). Orbit "back" 10°. On "you", move to P (-2.2,1.35,-30.2) looking at (-6,0.9,-35.2).
- Verified: t6.2 to t9.2 (mom 4-5 %, six 3-5 %).

**S03 freeze** (line 2 to "never", 9.57-13.97, M → W)
- Set-cast: as S02, with grown-ups frozen (frozenPose + frost).
- Camera: P (-0.6,1.5,-33.4), L (-6.8,1.9,-37.6), DL. On "freeze", lookTo (-2,3,10) (0.7 s). On "and", crane to P (-1,30,-36.5) looking at (0,0,4) (1.0 s), so that kids step one street forward across the board.
- Verified: t10.1, t11.2, t11.77 (was black in v2/v3 with D0/DF; fixed with DL in v6, luma 130), t13.5.

**S04 sign** (line 2 "never back", 13.97-14.78, M)
- Set-cast: the Second St sign Sign_r_W; one kid (p7) steps toward it and stops, in stand-in at x -47.6.
- Camera: P (-42,2,-24.2), L (-50.4,2.7,-21.6). Push "back" x.8.
- Verified: t14.1-14.7 (sign clear, no lamp in front).

**S05 gate** (line 3, 14.78-18.78, W)
- Set-cast: the crown gate at (0,0.35,53) with its medallions; a kid walks through it.
- Camera: P (-2,2.8,34), L (0,5.5,53), DL. Push "crown" x.78; crane "any" 6°.
- Verified: t15.3-18.4.

**S06 queens** (line 4, 18.78-22.04, dissolve .15, W)
- Set-cast: queens r0-r5 zooming down files (never together with their pawn avatars).
- Camera: P (0,5,31.5), L (0,1.8,49), DL. Push "picks". On "queens", rise to P (0,26,66) looking at (0,0,14) (1.1 s): the straight lines are seen on the board.
- Verified: t19.2, t20.4, t21.7.

**S07 dan** (line 5 to "tonight", 22.04-24.98, M)
- Set-cast: Daniel at (18,35), happy; Kyle glides in with his crown from the east to (20.4,35.8).
- Camera: L (19,1.6,35.4), a 192, e 4, head .09. Orbit "kyle" -26; push "year".
- Verified: t22.4 (dan 11 %), t23.5 (dan 10, kyle 6), t24.7.

**S08 ahead** (line 5 "Tonight...", 24.98-26.54, dissolve .15, M)
- Set-cast: Daniel turns to face the gate, brave.
- Camera: P (20.2,2.4,31.6), L (9,3.5,50), DL. On "reach", ease back to P (20.7,2.9,30.6) (0.9 s).
- Verified (v6): t25.2/25.8/26.4 (dan 6-7 %, OTS onto the gate). The v3 push walked through him.

**S09 mom** (line 6 first sentence, 26.54-28.74, M)
- Set-cast: Mom (offer) holds out a crown to Daniel.
- Camera: L (18,1.75,34.1), a 128, head .075.
- Verified: t26.8-28.5 (dan 6, mom 10-11).

**S10 dad** (28.74-30.42, M)
- Set-cast: Dad offers a crown.
- Camera: L (18,1.85,34.3), a -100.
- Verified: t28.9-30.2 (dan 6-7, dad 9-10).

**S11 kyle** (30.42-31.84, C → M)
- Set-cast: Kyle offers a crown. Daniel hugs the stack of three (hold3 + stack), and Kyle steps aside to (16,33.4).
- Camera: L (18,1.8,34.4), a 142, e 8, head .085. pullOut "crown" x1.7.
- Verified: t30.6 (kyle 13), t31.7 (dan 4, both clear).

**S12 lore** (line 7, 31.84-36.85, W)
- Set-cast: the chess clock ChessClock (-24,0.35,54) and the Fog front beyond the rail.
- Camera: P (-22.6,2.3,47.6), L (-24,2.6,54), DL. "town": move to P (-21,7,42) looking at (-14,4,72). "grey": move to P (-20,13,35) looking at (-10,7,76).
- Verified: t32.4, t34.3, t36.4. The end frames are grey and washed because the Fog fills the frame; that is intended, but the Fog has no readable shape (see §7).

**S13 clock** (line 8, 36.85-39.97, dissolve .15, M-W)
- Set-cast: the chess clock close; its plunger presses on "moves".
- Camera: P (-16,4.5,54), L (-24,2.6,54.5), DL. Push "fog" x.86.
- Verified (v5): t37.2-39.7. The clock is clear; the lamp that stood in front of it from the south was removed from the frame by moving the camera east.

**S14 row** (line 9 to "this", 39.97-42.51, W)
- Set-cast: the stone pawn row at z 66 in the Fog.
- Camera: P (-14,1.4,62.5), L (-3,1.2,66.2), DL. Track on "ring" to (6,1.2,66.2) (1.2 s).
- Verified (v5): t40.3-42.3. Pawns are visible but faint (luma 161-166, Fog heavy at z 66); see §7.

**S15 mia** (line 9 "This year...", 42.51-44.91, M → X)
- Set-cast: Mia (6) waves (waveR) on Second; Mom is behind her.
- Camera: L (-6,1.05,-30.8), a 12, e 6, r 5.2. **crashIn "Mia"** x.45, lead -.1. pullOut "six" x1.6.
- Verified: t42.8 (mia 4), t43.7 (mia 9), t44.7 (mia 10).

**S16 tower** (line 10 to "she", 44.91-46.83, W → M)
- Set-cast: the tower face TowerFace (34,19.62,50.74) at the twelfth chime.
- Camera: P (28.6,13,37), L (34,19.4,50.7), DL. Push "twelfth" x.7.
- Sound: one soft chime.
- Verified: t45.1, t45.9, t46.6, v6 t46.0.

**S17 face** (line 10 "She turns..." to line 11 "those", 46.83-50.43; spans lines 10-11; owned by act 1; dissolve .15, M)
- Set-cast: a stone pawn with a child's face in it, at (3.5,0,66).
- Camera: P (2.6,1.6,62.9), L (3.5,1.45,66), DR. Line 11 continues (`cont`). On "those", move to P (-7,1.5,61.8) looking down the row at (16,1.3,66.2).
- Verified: t47.3, t48.6, t50.1.

**S18 ball** (line 11 "Nothing...", 50.43-51.89, M)
- Set-cast: a ball rolls into a stone pawn and stops. The ball is a code-only prop and not yet built.
- Camera: P (12.7,1.15,62.9), L (10.5,1.2,66). Crane "stone" 6°.
- Verified: t50.6-51.7. The pawn is clear and in fog. The ball is missing in the stills (§7).

**S19 liv** (line 12 to "she", 51.89-54.47, M, `fr: 'LIV'`)
- Set-cast: Mia rides Daniel's back (piggy) in the living room.
- Camera: P (0.4,3,5.6), L (-3,1.1,-0.8), DF. Push "horsey".
- Verified: t52.2-54.2 (dan 4-7, mia 4-6).

**S20 hop** (line 12 "She rides...", 54.47-56.26, M → C, LIV)
- Set-cast: Daniel jumps the couch with Mia on his back.
- Camera: P (0.6,.75,4.2), L (-1.2,1.2,.5). whipTo "jump" to (-0.2,1.4,.5).
- Verified: t54.7-56.1 (dan 6-11).

### Act 2: lines 13-25, S21-S35

**S21 plant** (line 13, 56.26-58.49, C, LIV)
- Set-cast: Mia on his back, arms up, says "With me on top".
- Camera: L (-0.5,1.75,1.6), a -55 (Mia's side), head .1. Push "danny".
- Verified: t56.5-58.3 (dan 11-12, mia 8-9).

**S22 knight** (line 14, 58.49-62.52, dissolve .15, M, LIV)
- Set-cast: the couch. Daniel holds the toy knight (~(420.45,0.97,-2.7)); Mia is next to him.
- Camera: P (1.05,1.22,-1.7), L (0.3,1.1,-4.4). Push "baby". On "again", lookTo (1.1,1.2,-3.6) and P (1.7,1.6,-0.9).
- Verified: t59.0 (mia 10), t60.5, t62.1. The toy knight is still small (§5).

**S23 pact** (line 15, 62.52-66.46, M, LIV)
- Set-cast: they sit side by side; Daniel promises.
- Camera: L (0,1.75,-5.1), a 24, head .08. Push "always" x.88; orbit "you" -40.
- Verified: t63.0-66.1 (dan 6-7, mia 5-6).

**S24 midnight** (line 16, 66.46-69.77, W → M)
- Set-cast: midnight. Mia stands on Second at (-6,-30) in her pawn hat, Mom is frozen behind her, and First Street porches are lit.
- Camera: L (-6,1.25,-31.2), a 26, e 10, r 9, DR. Push "mom" x.7.
- Verified: t66.9-69.4; v3/t69.4 crop shows Mia's face toward the camera.

**S25 step** (line 17, 69.77-72.61, M)
- Set-cast: DONG 1. Daniel steps onto Eighth, with the tower behind.
- Camera: P (15.4,1.2,31.2), L (22,7.5,46), DL. whipTo "stepped" to (18.2,.8,36.6). "last": move to P (16.6,1.5,32.4) looking at (10,5,50).
- Sound: DONG on the tower in frame.
- Verified: t70.1, t71.2, t72.3 (lens no longer under the board).

**S26 ring** (line 18, 72.61-74.59, W → M)
- Set-cast: stone pawns roll in and ring Mia (r 3.4).
- Camera: P (1.5,7.5,-39.5), L (-7,.6,-30). **crashIn "ringed"** x.5.
- Verified: t72.8, t73.6, t74.4 (mia 3, ring in frame).

**S27 kyle** (line 19, 74.59-77.39, M)
- Set-cast: DONG 2. Kyle zooms (glide) down the file.
- Camera: tracks Kyle, a 128, e 16, r 9, DF. Orbit "kyle" -18.
- Verified: t74.9 (tower plus Kyle), t76.0, t77.1.

**S28 hit** (line 20, 77.39-79.14, W → M)
- Set-cast: Kyle bounces off the ring.
- Camera: P (6.5,3.2,-36.5), L (-3,1.4,-27). **crashIn "hit"** x.5. On "bird", dolly 2.2 lookTo (0.6,1,-21.5).
- Verified: t77.6, t78.0, t78.3, t79.0. **Weak:** Kyle is only 2-3 %, because the stand-in hit has no real bounce. Act 2 must time Kyle's impact under the crash (§5).

**S29 groan** (line 21, 79.14-83.27, M)
- Set-cast: Kyle sits on the ground rubbing his head (sitGround + rub), with his crown tilted.
- Camera: L (5.5,.95,-16.5), a -160, e 6, head .085. Push "groaned". On "just", move to P (0.5,2.6,-24) looking at (-6,.8,-30): over the board onto the stone ring.
- Verified: t79.6, t81.2 (kyle 8-10), v5 t81.9, t82.9 (ring pawns plus Mia, no lamp).

**S30 gatelit** (line 22, 83.27-87.58, W → M)
- Set-cast: DONG 3. The gate medallions light up one by one: Q, R, B, N.
- Camera: P (6.2,2,36.6), L (30,18,51), DL. whipTo "gate" to (0,8.5,53). Push "queen", push "bishop". On "knight", lookTo medallion N (-2.97,10.5,52) with dolly .8.
- Verified: t83.8, t85.4, t87.2 (dan 2 % at the gate).

**S31 chant** (line 23, 87.58-90.29, M)
- Set-cast: kids chant "Queen", arms up, in a crowd at (-0.6..-6.4, 44-48). Daniel holds the stack.
- Camera: P (5.6,2.4,43.6), L (-2.5,1.5,46.2) (OTS Daniel onto the kids). Pushes and an orbit per "queen".
- Verified: t87.9, t88.9, t90.0.

**S32 dongs** (line 24 to "then", 90.29-94.23, M)
- Set-cast: the tower face (chimes 4-6).
- Camera: P (26.5,9.5,40), L (34,18.8,50.7), DL. push(0.0, .9, .35); orbit "dong" -10; push "dong#1" .85.
- Sound: three DONGs on frame.
- Verified: t90.8, t92.3, t93.8 (v6 t93.8).

**S33 far** (line 24 "Then tiny", 94.23-95.37, M)
- Set-cast: Daniel with the stack, listening.
- Camera: L (3,1.8,46.5), a 100, e 4, head .075, DR. Push "tiny" x.88.
- Verified: t94.4-95.3 (dan 8). The stack partly covers him (§5).

**S34 tiny** (line 24 "Danny?", 95.37-96.33, W)
- Set-cast: Mia inside the ring, small among pawns.
- Camera: P (-6.2,3.9,-25.6), L (-6,1.35,-30.2), DR.
- Verified: t95.5-96.2 (mia 5, framed by pawns).

**S35 horses** (line 25, 96.33-97.83, M → X)
- Set-cast: Daniel. From "stuff" he puts the stack down (bend) at (3,0,45.9).
- Camera: L (3,1.85,46.5), a 142, e 2, head .075, dof. **crashIn "jump"** x.5.
- Verified (v4): t96.5 (dan 9), t97.1 (dan 22, face side-on), t97.7.

### Act 3: lines 26-38, S36-S51

**S36 seven** (line 26, 97.83-101.15, M)
- Set-cast: DONG 7. Daniel says "Knight" and medallion N flares (2.0).
- Camera: P (6.4,.9,43.6), L (3,.9,46) (low). On "knight", move to P (5.6,1,42.6) looking at (1.6,3.6,49.5). Push "baby" x.9.
- Verified (v4): t98.2, t99.5 (dan 8), t100.8 (dan 14, back of head under the gate). It reads, but act 3 should turn him 3/4 toward the lens (§5).

**S37 reveal** (line 27 first sentence, 101.15-102.73, M → X)
- Set-cast: the pawn hat becomes the knight head.
- Camera: L (3,2,46.5), a 8, e 6, head .07, dof. **crashIn "horse"** x.45, lead -.2.
- Verified: t101.3 (dan 7), t101.9, t102.6 (dan 20).

**S38 silent** (line 27 "The chanting stopped", 102.73-104.02, M)
- Set-cast: the kids freeze mid-chant.
- Camera: P (0.2,2.1,50), L (-5.4,1.5,45.6), DR.
- Verified: t102.9-103.9. A pink kid in the near foreground right; acceptable.

**S39 L** (line 28, 104.02-106.90, M → W)
- Set-cast: Daniel's first L hop.
- Camera: P (9.8,1.7,48.8), L (5.4,1.4,41.5). On "two", aerial to P (3,46,22) looking at (1,0,31): the L is read from the jump itself.
- Verified: t104.4, t105.5, t106.6.

**S40 bakery** (line 29, 106.90-109.52, M-W)
- Set-cast: DONG 8. Daniel jumps back to 6th over the bakery.
- Camera: tracks Daniel (+0.6 y), a 78, e 10, r 7, DF. Orbit "bakery" -14.
- Verified (v4): t107.2, t108.2, t109.3 (dan 3-4). The bakery's back wall is blank grey (§7).

**S41 school** (line 30, 109.52-112.21, dissolve .15, M-W)
- Set-cast: DONG 9. Daniel jumps over the school.
- Camera: tracks Daniel, a -96, e 10, r 7, DF. Orbit "school" 14.
- Verified (v4): t109.8, t110.9, t111.9 (dan 3-4).

**S42 jump3** (line 31, 112.21-116.25, W)
- Set-cast: DONG 10. Daniel jumps over Kyle and over the stone into the ring.
- Camera: P (10.5,8,-35.5), L (-1.5,1.2,-24), DL. Push "over". On "ring", dolly .7 lookTo (-5.5,1.2,-29.5).
- Verified (v3): t112.7, t114.2, t115.8. The ring is clear; figures are 2 %.

**S43 climb** (line 32 to "horsey", 116.25-117.55, M)
- Set-cast: Mia climbs on his back inside the ring.
- Camera: P (-3,7.2,-22.4), L (-6,.9,-30.2). Crane "back" -6.
- Verified: t116.4-117.4 (dan 3-4, mia 2-3, among pawns).

**S44 horsey** (line 32 "Horsey? Horsey.", 117.55-118.71, M)
- Set-cast: piggy with the knight head.
- Camera: P (-8.9,3,-27.7), L (-5.7,1.9,-30). Push "horsey#1".
- Verified: t117.7-118.6 (dan 7, mia 6).

**S45 escape** (line 33, 118.71-121.53, M → X → W)
- Set-cast: DONG 11. One jump back over the stone, with Mia.
- Camera: tracks Daniel (+1.0 y), a -88, e 9, r 9.5, DR, dof. **crashIn "over"** x.55, lead -.25. pullOut "stone" x1.9, crane 6.
- Verified: t119.0, t120.1, t120.8 (apex, dan 6, mia 5), t121.2.

**S46 twelve** (line 34 to "the", 121.53-122.69, M)
- Set-cast: DONG 12, on the tower.
- Camera: P (22,1.8,38.5), L (34,18,51.5), DL. Push "twelve" x.8.
- Verified: t121.7-122.6.

**S47 closed** (line 34 "The ring closed on nothing", 122.69-124.53, W)
- Set-cast: the ring closes to r 2.55 on empty paving, with Mom in the background.
- Camera: P (-1.5,6.5,-23.5), L (-6,.6,-30.4). **shakeAt "closed"**, thump 1.4. Crane "nothing" 16.
- Verified: t122.9, t123.6, t124.3.

**S48 fog** (line 35, 124.53-128.61, dissolve .15, W)
- Set-cast: the whole board. The Fog slides back a street (front z 78 → 90).
- Camera: P (-12,26,-34), L (-2,4,30), DL. Push "fog". On "slid", move to P (-6,22,8) looking at (0,14,84).
- Verified: t125.0, t126.6, t128.2, v6 t127.0. The Fog shape is weak (§7).

**S49 laugh** (line 36, 128.61-131.51, M)
- Set-cast: Mia laughs on his back; Mom thaws behind them.
- Camera: L (-18,1.9,-6), a -82, e 4, head .085. Orbit "you" 16.
- Verified: t129.0-131.2 (dan 7-10, mia 6-8, mom 5).

**S50 came** (line 37, 131.51-133.03, M → C)
- Set-cast: Daniel, smiling.
- Camera: L (-18,2,-6), a -100, head .08, dof. **crashIn "didn't"** x.55.
- Verified: t131.7 (dan 9), t132.3/132.9 (dan 15, mia 11).

**S51 end** (line 38, 133.03-137.25, M → W)
- Set-cast: the family plus Kyle.
- Camera: L (-18,1.7,-6), a 205, e 8, r 6, DF. "town": move to P (-22,14,-22). "horses": move to P (-12,52,-50) looking at (-4,0,12) (1.4 s), the board from above with the knight piece on it.
- Verified: t133.5, t135.1, t136.8.

## 3. Act ownership

A spanning shot belongs to the act where it starts.

| Act | Lines | Shots | Spanning |
|---|---|---|---|
| act1 | 0-12 | S01-S20 | S17 (lines 10-11) |
| act2 | 13-25 | S21-S35 | none |
| act3 | 26-38 | S36-S51 | none |

No shot crosses an act border.

Lines with mid-line cuts: 2 (S03/S04 at "never"), 5 (S07/S08 at "tonight"), 6 (S09/S10/S11 per sentence), 9 (S14/S15 at "this"), 10 (S16/S17 at "she"), 11 (S17 `cont`, S18 at "nothing"), 12 (S19/S20 at "she"), 24 (S32/S33 at "then", S34 at "danny"), 27 (S37/S38 at "the"), 32 (S43/S44 at "horsey"), 34 (S46/S47 at "the").

## 4. Stats

| Item | Value |
|---|---|
| Shots | 51 |
| Duration | 137.25 s |
| Median shot | 2.69 s (0.81-5.77) |
| Hook | 5.77 s unbroken |
| Crash-ins | 7 |
| Dissolves | 7 |
| Shakes | 1 |
| Median head (faces ≥ 4 %) | 6.6 % |
| Lowest still luma | 84 (v3-v6) |
| Page errors in all check runs | 0 |

## 5. Required restaging (act authors)

- **S11:** after the stack reveal, Kyle steps to (16,33.4). Otherwise his back covers Daniel.
- **S22:** the toy knight must be held up near Daniel's chest. On the table it reads as tiny.
- **S28:** time Kyle's impact on the ring to "hit" and give him a visible bounce back toward the lens.
- **S31/S33:** hold3 with the stack hides Daniel's face from the front. The stand-in puts the stack down on "stuff" (line 25) at (3,0,45.9) with a bend, and it stays on the paving for line 26. Keep that.
- **S36:** on "knight", turn Daniel ~40° toward the lens (+X). The stand-in faces the gate, so the shot ends on the back of his head.
- **S04:** a kid walking to the sign must stay at x ≤ -47.6, or it covers the sign.
- **Piggy:** seen 3/4 from the front, the riding pose's arms read as wings. S44/S49 use side angles. Avoid a 3/4 front.
- **The 'sit' clip** shows both arms straight forward (LIV S23). Staging should use a sit with hands on the knees.

## 6. Check method

1. Scripts:
   - `/tmp/claude-0/s/949951425115/scratchpad/s10/sl/shoot.js` (s8r shoot pointed at `s10/src/page.js`; the out dir must be absolute)
   - `segs.json` (51 segments)
   - `times.py` (specs at fractions of each shot)
   - `mk.py` (labelled sheets with S##, time, mean luma red under 65, heads ≥ 1.5 %)
2. Command: `cd /tmp/claude-0/s/949951425115/scratchpad/s10/sl && TEST=sl_10 node shoot.js $PWD/v3 540 960 $(python3 times.py segs.json 0.12,0.5,0.9)`, then `python3 mk.py v3 v3_sheet.jpg 9`.
3. Runs:
   - v3 is the full pass at 3 stills per shot (161 stills).
   - v4-v6 re-check S03, S08, S13, S14, S29, S35, S36, S40, S41 and spot frames.
4. Every sheet was looked at, and suspect stills were cropped (e.g. `crop_mia.jpg`). Page errors were 0 in every run.

## 7. Not done / for others

- **Not built, so stand-ins or absent in the stills:**
  - the ball (S18);
  - Kyle's bounce;
  - the gate flash and medallion light-up animation;
  - fireworks;
  - the ring roll-in motion (pawns placed only);
  - the Fog's slide and its readable front (S12, S14, S48 read as plain grey);
  - mist inside the ring.
- **Set:**
  - The bakery's back wall toward Eighth is blank grey; it shows in S39/S40.
  - The Fog is very dense at the pawn row (z 66), so S14 pawns are faint.
- **Engine:**
  - `CAM.cutOffset` should be 0.03 in sets.js.
  - The drift push term is exponential in distance, so a far L needs `DL`.
- **No clips:** no 360x640 motion clips were made of this cut. Only stills were checked, so motion through moves and crash timing is unverified.
- **Faces are small:** the median face is 6.6 %, under the 8-10 % target, because of the many map and lore wides.
