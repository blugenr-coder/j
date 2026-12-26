# #12 "The Fog Below" shot list

The authored cut for #12: **60 shots (S01-S60)**. Every time below comes from the user's real recording
(`build/timing.json`, src 'user', 122.75 s). Every cut and beat is keyed on a word, so a re-time moves with the voice.

- **Runnable form:** `web/test/sl12.js` (`TEST=sl12`). It holds every sub-shot list `SUB[0..42]`. It also holds a minimal
  staging per line (sets, cast rigs, destruction rigs, looks, warm key), so each shot's framing can be judged on a still.
  The act authors copy the `SUB` lists into `act1.js` (lines 0-15), `act2.js` (16-31) and `act3.js` (32-42). The staging is
  the minimum the camera needs. `docs/STAGING.md` is still the pose authority except where noted here ("Differs from
  STAGING").
- **Shot numbers:** the engine's segment order (`window.SEGS`).
- **Check stills:** one per shot at 540x960, with page errors 0 on every run.
  - `docs/shotlist12/contact_r4.jpg`: all 60 shots at mid-shot, with the mean luma printed. Yellow means ≥ 65.
  - `docs/shotlist12/frames_r3.jpg`: 10 / 50 / 90 % frames of S01, S05, S13, S16, S25, S27, S32, S35, S36, S48, S54, S55.
  - `docs/shotlist12/fix_S27_S55.jpg`: the last re-framing of those two shots.
  - The scratch tool that renders one still per shot is `/tmp/claude-0/s/949951425115/scratchpad/s12t/shotlist/shots.js`
    (`OUT=<dir> SEGS=1,5 FRAC=0.1,0.5,0.9`). It writes `segs.json` (every segment and cut).
- **Coordinates:** world, from `SET.MAP` and the rigs.
  - `st(a, b, h, u)` = `SET.storm.at(u)` + side·a + dir·b + up·h. The side is (-0.97, 0, 0.25), Daniel's hang side.
  - `cbp(u, a, h)` = the crack branch at u + its side·a + h.
  - `wbp(u, a, h)` = the walk branch, the same way.
  - `c(dx, y, dz)` = `MAP.Catch` (-27.6, 0, 36.87) + (dx, y, dz).
  - `pol(deg, r, y)` = polar round the catch spot.
  - `tl(u)` = the new tip ladder (see S49).

## 1. Global rules

- **Lens:** fov 85 everywhere (`CAM.fov`). Roll 0.
  - **Recommend `CAM.cutOffset = 0.03` in sets.js.** sl12.js sets it; the default is -0.05.
- **Drift:** bounded wander presets, as in sl_r8:

  | Preset | Value | Use |
  |---|---|---|
  | `D0` | `{v:0.25, yaw:0.4, pitch:0.15, push:0.25, mode:'wander'}` | near L |
  | `DF` | `{v:0.2, yaw:0.12, pitch:0.08, push:0.2, mode:'wander'}` | far L |
  | `DR` | `{v:0.07, yaw:0.5, pitch:0.2, push:0.3, mode:'wander'}` | dread creep |

  The fall (S34) uses 0.08. Mom's fall (S13) uses 0.1.
- **Shot lengths:** median **1.99 s**, mean 2.05 s (target 2.0-2.3). 60 cuts in 122.9 s.
  - Almost every cut lands on a sentence start (counted by hand, not measured).
  - Mid-sentence cuts: S10 "A lot." (a sentence of its own), S07 / S08 (the three one-word cut-ins), S51 "DAD!"
    (inside the quote).
  - The hook S01 is **6.16 s unbroken** (0.00 → "And" at 6.20), with Daniel in frame 1.
- **Crash-ins: 7.** All are physical dollies (`B.crashIn`, k 0.42-0.6 = x1.7-2.4, 0.5 s inOut).

  | # | Word | Time | Shot |
  |---|---|---|---|
  | 1 | never | 11.63 | S04 |
  | 2 | mom | 22.90 | S11 |
  | 3 | Jump | 54.10 | S27 |
  | 4 | let | 66.04 | S33 |
  | 5 | bracelet | 91.28 | S45 |
  | 6 | JUMP | 103.93 | S51 |
  | 7 | catch | 121.40 | S60 |

  Snap pull-outs: "fall" (S04), "trees" (S01, x7.5 + crane 14), "go" (S33), "fog" (S37, the reveal, x6.5 + crane 16),
  "Hundreds" (S29), "dozens" (S35), "stand" (S58), "forever" (S57).
- **Fast moves:** 0.5-0.9 s whips, cranes and orbits about every 2 s on top of the drift. Every shot has at least one beat or
  an eased base move. No shot is still.
- **Dissolves: 7**, all landing during a move:

  | Time | Into | Length |
  |---|---|---|
  | 6.16 | S02 | 0.15 |
  | 17.17 | S08 | 0.12 |
  | 50.17 | S26 | 0.15 |
  | 77.05 | S38 | 0.15 |
  | 86.89 | S43 | 0.15 |
  | 109.48 | S56 | 0.18 |
  | 114.57 | S58 | 0.15 |

- **THE ONE SHAKE:** S19, `shakeAt: 'fell'` (39.76): the tree house going. There is no other shake. Daniel's let go (S33)
  is a crash + snap pull-out instead.
- **Captions:** the engine's one-word lower-case captions. No SFX caption.
- **Sound:**
  - A cut thump on every hard cut (engine).
  - Music `music/user_bg.wav` flat, about 10 dB under the voice.
  - Story SFX only while the source is on screen (listed per shot).
  - Suggested: `thump: 1.4` + `riser: 0.45` on S19 (the collapse) and on S37 (the reveal).
- **Looks:** `tnight` (the town), `tday` (4-5), `tdusk` (the flashback 6-7), `tstorm` (11-21 and 32-36 above the fog, with
  rain), `below` (22-31, 34, 37-40, 42).
  - The fall S34 switches from `tstorm` to `below` when the lens is under y 15.5.
  - Every shot sets a warm key near the subject (`E.warm`, 2.5-6) and `CUR.fill` 0.6-1.25, the lake's faces-lit rule.
- **Head classes** (head height / frame height): W < 5 %, M 5-12 %, C 12-20 %, X > 20 % (crash peaks only). The heads were
  estimated from the stills, not measured.
- **The bracelet:** `SET.bracelet('mom')` in every frame she is on screen (S11-S13, S43-S47, S50, S54-S57).

## 2. The shots

Each shot gives:
- **Header:** the time span, the words and the head class.
- **Set / cast:** what the staging in sl12.js does.
- **Camera:** the keys, as `P` / `L` (`P1` = end, `trk` = follow), the base ease and the beats.
- **Sound** and **Luma** (mean luma of the 50 % still, r4).

### ACT 1 (lines 0-15)

**S01 HOOK** · 0.00-6.16 · lines 0 + 1 to "And" ("In this town ... Below us is the fog.") · M → W → W
- **Set / cast:** `tnight`, HomeDeck.
  - Daniel on the porch `MAP.HomePorch` (0,62,17) facing the lens (ry π+0.15). Face normal, then worried from "Nobody";
    the `look` clip from "ever".
  - Dad (3.2,62,15.2), Mia (-2.8,62,15.6) and x1 (7,62,18.2) idle on the deck behind him.
- **Camera:** P porch+(0.9,1.7,3.3), L porch+(0,1.75,0). Drift D0, ease out.
  - Frame 1 is a medium on Daniel with the house behind (`frames_r3` S01_10).
  - "trees" (lead -0.15): `pullOut` x7.5 with a crane of 14, 0.85 s. The town wide: the trunk, the house and the bridges
    over the fog sea.
  - "ground" (lead -0.2): `whipTo` (-8,31,46), 0.8 s, down to the fog sea.
  - Line 1 `cont`: "fog" `push` 0.75 over 0.9 s, out.
- **Sound:** night wind, distant wind chimes, the fog's low hiss from "fog". No thump at frame 1.
- **Luma:** 92 (frame 1: 94).

**S02** · 6.16-8.47 · "And at night, the fog chants names." · W (no characters)
- **Set / cast:** grazing just over the fog top at night. Dissolve 0.15 in, mid-move.
- **Camera:** P (16,36.5,46) → P1 (8,35.2,36), L (-12,31,6). Ease inOut, DF.
- **Sound:** the first whispered chant under the voice. A low choir of "...niel" mixed into the fog bed.
- **Luma:** 137.

**S03** · 8.47-10.73 · "Daniel... Daniel..." · M
- **Set / cast:** Daniel at the S rail (0.4,62,19) looking down, `headX` 0.45, face worried_open, the `look` clip at 0.2.
- **Camera:** from outside the rail, below his eye line. P rail+(1.1,0.9,2.6), L rail+(0,1.75,0). DR (dread creep), base
  push 0.12, inOut.
- **Sound:** the whisper "Daniel" twice, panned, from below.
- **Luma:** 72.

**S04** · 10.73-12.45 · "The rule: never fall." · M → X
- **Set / cast:** Daniel at the rail, face sad.
- **Camera:** P rail+(-1.6,1.5,3.4), L rail+(0,1.7,0). D0, out.
  - **CRASH 1** "never" (k 0.42, lead -0.06).
  - "fall": `pullOut` x1.9, 0.5 s.
- **Sound:** cut thump, the wind drops out on "never".
- **Luma:** 82.

**S05** · 12.45-14.61 · "If you fall, you never come back." · W (no characters)
- **Set / cast:** looking straight down the home trunk into the fog.
- **Camera:** P (10.5,58.5,8.5), L (5.5,31,5.5). Ease in, DF.
  - "never" (the 2nd, 13.42): crane -14.
  - "back": push 0.78 / 0.7 s.
- **Sound:** a long falling wind, the fog hiss up.
- **Luma:** 130.

**S06** · 14.61-16.35 · "So we do everything by climbing." · M (`tday`)
- **Set / cast:** Daniel climbing `SET.ladderStorm` (u 0.45 → 0.33), Mia below him (u 0.82 → 0.72), `climbOn`, faces
  happy.
- **Camera:** P lp+(4.6,-0.6,3.6), L lp+(0,0.6,0.4), with lp = ladder.at(0.5). Out.
  - "climbing": crane 12, 0.8 s.
- **Sound:** rope creak, birds (day).
- **Luma:** 103.

**S07** · 16.35-17.17 · "School." · W (`tday`)
- **Set / cast:** SchoolDeck. x1 waves; x2, x4 and Daniel walk the homeSchool bridge (u 0.42-0.92, `walkOn` with path).
- **Camera:** P (17,74,21), L (33,69.5,4). Push 0.85 / 0.8 s at 0.
- **Sound:** the school bell.
- **Luma:** 139.

**S08** · 17.17-18.76 · "Groceries. Even birthday parties." · W (`tday`)
- **Set / cast:**
  - The shop: x3 at the stall (`hold` 0.8), Daniel passing.
  - The party deck: x5-x8 cheer / clap / dance, and Mia cheers.
- **Camera:** dissolve 0.12 in. P (-26,62.5,2.5), L (-38,59.3,-5.5), out.
  - "birthday" (lead -0.12): `whipTo` the party deck (6,67,-32), 0.6 s.
- **Sound:** a crate thud, then party noise and a party horn on "parties".
- **Luma:** 160.
- **Open:** the shop half of the shot shows the deck only small.

**S09 BRIDGE COLLAPSE** · 18.76-20.23 · "And the branches here break." · W (`tday`)
- **Set / cast:** `SET.fx.bridge('homeShop', T - 18.91)`: the rig starts on "branches", so the tear (0.38) lands just before
  "break". x4 and x2 on the home deck by the bridge end, x4 with `whoa` on "break".
- **Camera:** P (-43,58.5,12), L (-19,54,2) (the NW lens from MODELS_12). DF, out.
  - "break": push 0.82.
- **Sound:** the rope snap (whip crack), wood splintering, planks clattering.
- **Luma:** 162.

**S10** · 20.23-21.07 · "A lot." · W (`tday`)
- **Set / cast:** the same rig, continuous in time. From the home deck end along the torn bridge: the planks tumbling into
  the fog.
- **Camera:** P (-5.6,66.4,18.6), L (-22,46,-2). Crane -10 at 0.1.
- **Sound:** plank knocks fading down into the fog.
- **Luma:** 155.

**S11 MOM'S BRANCH** · 21.07-23.44 · "Last spring, a branch snapped under my mom." · M → C (`tdusk`)
- **Set / cast:**
  - Mom on the crack branch at u 0.64 facing Daniel at u 0.36, faces happy.
  - `SET.fx.branch(crackBranch, T - (snapped - 0.55))`: the snap lands on "snapped" (22.21). Mom rides the outer part (her
    matrix x rig M(t)·M(0)⁻¹), with `whoa` + terror from "snapped".
  - Daniel: the `lunge` clip + `reach` 1 on "snapped".
- **Camera:** P cbp(0.5,6.2,2.4), L cbp(0.56,0,1.4) with `trk` Mom 0.6. D0, out.
  - **CRASH 2** "mom" (k 0.45, lead -0.08).
- **Sound:** a crack (3 jolts), the big snap, the branch tearing free.
- **Luma:** 146.

**S12** · 23.44-24.90 · "Her hand slipped out of mine." · M
- **Set / cast:**
  - The stub (rig t 4.4: the outer part is gone).
  - Daniel prone on it (`hangFrom` = SET.hang's maths on any branch) with his right arm down over the side. Mom hangs below
    by her LEFT hand (the bracelet hand).
  - "slipped" + 0.3 s: the hands part. She falls `y = 55.2 - 3.1 τ²`, with `tumble` (reach 0.25).
- **Camera:** P cbp(0.3,4.6,-0.6), L cbp(0.45,0.9,-1.0). D0, out.
  - "slipped": push 1.25 (a small pull back).
- **Sound:** a wrist slip, a gasp.
- **Luma:** 146.
- **Open:** Mom is mostly seen from behind. Daniel's face is on top, small.

**S13 THE BRACELET FALLS** · 24.90-28.36 · "The yellow bracelet my sister Mia made her... gone into the fog." · M → W
- **Set / cast:** Mom tumbling with her arms up, bracelet big.
  - Her height is tied to the lens: lens y − 3.4, then dropping away after 45 % of the shot.
  - She enters the fog at about "gone" (26.94).
- **Camera:** P cbp(0.47,3.2,-1.6) → P1 cbp(0.47,3.6,-22.6) (stops above the fog), `trk` Mom. Ease smooth, drift 0.1.
  - The medium with the bracelet is at 10-40 % of the shot.
- **Sound:** wind rush, then the fog swallows it (low-pass).
- **Luma:** 204 (the dusk fog: bright, never dark).

**S14** · 28.36-31.55 · "Since then, it's just Dad, me, and Mia." · M (`tnight`)
- **Set / cast:** HomeDeck. Dad, Mia and Daniel `sad` in a row with an empty place.
- **Camera:** P porch+(3.4,1.6,6.6), L porch+(-0.6,1.3,0.6). inOut.
  - "dad": `move` (-2.2,0,0) over 1.4 s, a truck past the three.
- **Sound:** night quiet, one wind chime.
- **Luma:** 102.

**S15** · 31.55-33.80 · "I'm Daniel. And Dad is always saving me." · M
- **Set / cast:** the walk branch. Daniel at u 0.3 facing the lens, Dad at u 0.17 behind him (`hold` 0.25).
- **Camera:** P wbp(0.5,1.2,1.9), L wbp(0.3,0,1.6). Out.
  - "dad": push 1.35 (ease out, pull back).
- **Luma:** 74.

**S16** · 33.80-35.17 · "When I slip, he grabs me." · M
- **Set / cast:** `SET.slipGrab(k)`, k 0 → 1 from "slip" over 0.55 s (Dad flat across the branch holding his wrist).
- **Camera:** P wbp(0.75,4.8,-0.8), L wbp(0.56,1.4,-1.2). Out.
  - "grabs": crane -10.
- **Sound:** a bark scrape, a grunt.
- **Luma:** 104.

**S17** · 35.17-37.40 · "When a branch cracks, he's already there." · M
- **Set / cast:**
  - Daniel on the crack branch u 0.47, scared.
  - `fx.branch` from "cracks", clamped at rig 0.45: it cracks but does not snap.
  - Dad at u 0.33 beside him, his `ArmL` reaching to Daniel's shoulder.
- **Camera:** P cbp(0.42,5.6,1.1), L cbp(0.47,0,0.9).
  - "already": push 0.8.
- **Sound:** 3 crack jolts.
- **Luma:** 83.

### ACT 2 (lines 11-21 storm; act2.js = 16-31 per the file split, but the storm block starts at 11)

**S18** · 37.40-38.64 · "Then the big storm came," · W (`tstorm`, rain)
- **Set / cast:** the town wide in the storm. Lightning on "storm" (`SET.lightningK`).
- **Camera:** P (26,71,54), L (0,58,12). DF.
  - "came": push 0.8.
- **Sound:** a thunder clap, rain, wind gusts.
- **Luma:** 92.

**S19 THE TREE HOUSE FALLS** · 38.64-40.30 · "and our tree house cracked and fell." · W
- **Set / cast:**
  - `SET.fx.house(T - 38.70, { bridges: ['homeSchool','homeShop','homeT5','homeStorm'] })`. homeStorm goes too: it tears
    at the home end and swings down off the StormDeck. This avoids the hanging-end caveat in MODELS_12.
  - **The bake reads `o` on the first call only.** Every shot that calls the house rig must pass the same `o`.
  - Rig times: tip 0.7 at 39.40, break 1.5 at 40.20.
  - A second lightning on "fell".
- **Camera:** P (-15,63.5,39), L (0,57,14). DF, out.
  - "cracked": push 0.82.
  - **`shakeAt: 'fell'` (THE ONE SHAKE).**
- **Sound:** wood groan, the deck braces tearing, crash + thunder on "fell", `thump: 1.4`, `riser: 0.45`.
- **Luma:** 82.

**S20** · 40.30-42.64 · "Dad carried Mia on his back and pulled me by the arm," · M
- **Set / cast:**
  - The StormDeck. `SET.pullArm('dad','dan', (-23.6,50,27.2) → (-24.2,50,31.0), k, { rider: 'mia' })`.
  - The house rig keeps running behind them (rig t 1.6-3.9: roof, walls, the platform swinging).
- **Camera:** P (-31.5,52.8,35.5), L (-14,55.5,20). The house debris is upper frame.
  - "pulled": `whipTo` the hands (-24.4,51.2,29.4), 0.7 s.
- **Sound:** rain, the house breaking up behind, footsteps on planks.
- **Luma:** 69.

**S21** · 42.64-43.62 · "branch to branch." · M
- **Set / cast:** Dad climbing down `ladderStorm` with Mia riding (u 0.55 → 0.65), Daniel above him (u 0.12 → 0.22).
- **Camera:** P lp+(4.2,1.6,4.4), L lp+(0,-0.2,0.3).
  - Crane -10 at 0.2.
- **Luma:** 65 (fill 1.25).

**S22** · 43.62-45.35 · "For three nights, he never slept." · W
- **Set / cast:** `SET.hang` (Dad tired, Daniel scared, Mia sad), rain 0.7.
- **Camera:** P st(9.5,-6,1.5), L st(1.2,0,-1.2). DF.
  - "slept": push 0.85 / 1.0 s.
- **Sound:** rain, the wind, the branch creaking.
- **Luma:** 98.

**S23** · 45.35-46.94 · "If he let go, we'd fall." · M
- **Set / cast:** the hang.
- **Camera:** from below. P st(3.2,-3.2,-4.8), L st(0.8,-0.4,-0.6).
  - "fall": crane 8.
- **Luma:** 78.

**S24** · 46.94-48.81 · "On the third night, his arms were shaking." · M
- **Set / cast:** the hang with `shake: 1` (Dad's arm trembles).
- **Camera:** P st(3.6,2.6,0.9), L st(0.9,0.3,-0.4).
  - "shaking": push 0.85.
- **Luma:** 87.

**S25** · 48.81-50.17 · "His eyes kept closing." · C
- **Set / cast:** the hang. Dad's head is turned toward Daniel (`P.Head.rotateY(-0.9)`) and his face runs
  `SET.tiredFace` (lids closing).
- **Camera:** P st(2.4,1.6,0.45), L st(0.4,0.9,0.5). DR, base push 0.2. His face is in profile.
- **Luma:** 70.
- **Differs from STAGING 14:** it asks for the head turn; this is it.

**S26** · 50.17-52.20 · "And the fog was louder than ever." · W
- **Set / cast:** the hang. Dissolve 0.15 in.
- **Camera:** P st(2.6,-1.0,1.2), L st(2.6,1.5,-12), straight down into the fog past Daniel's arm. Ease in, DR.
  - "louder": push 0.7.
- **Sound:** the chant swells ("...niel ... niel"), rain under it.
- **Luma:** 114.

**S27** · 52.20-54.84 · ""Daniel. Daniel. Jump."" · M → C
- **Set / cast:** the hang, Daniel shock from "Jump". A few hands (`SET.hands(0.15)`) from the second "Daniel".
- **Camera:** P st(3.0,-2.6,-2.2), L st(1.1,0.25,-1.2), from below and outside.
  - **CRASH 3** "jump" (k 0.5), `dof`.
- **Sound:** the chant clear: "Daniel. Daniel. Jump."
- **Luma:** 72.
- **Open:** Daniel faces the branch, so his face cannot be seen from any lens that is not inside the branch. The crash lands
  on his back and arms.

**S28** · 54.84-57.35 · "I looked down. Hands were reaching up out of the fog." · W
- **Set / cast:** over his feet down to the fog. `SET.hands(0.25)`, then 1 from "Hands".
- **Camera:** P st(-0.6,-3.8,4.2), L st(2.4,4.0,-9.5).
  - "hands": crane -10.
  - "fog": push 0.85.
- **Luma:** 106.

**S29** · 57.35-58.20 · "Hundreds of them." · W
- **Set / cast:** a high wide over the hands field, `hands(1, 0.4)` (rising).
- **Camera:** P st(14,-14,14), L c(0,27.5,0).
  - `pullOut` x1.25 with crane 6 at 0.05.
- **Luma:** 105.

**S30** · 58.20-59.95 · "Dad couldn't carry both of us anymore." · M
- **Set / cast:** the hang, shake. Dad tears, Mia sad.
- **Camera:** P st(1.8,4.2,1.3), L st(0.5,0.4,0.2), from the tip side.
  - "carry": push 0.85.
- **Luma:** 69.

**S31** · 59.95-63.83 · "If I let go, he could hold Mia with both arms. He could finally rest." · M → C
- **Set / cast:** the hang. Daniel's face goes sad → brave on "rest". Dad's face runs tiredFace from "He".
- **Camera:** P st(3.0,-2.4,-2.4), L st(1.1,0.2,-1.3).
  - "He" (62.43): `whipTo` Dad st(0.3,0.6,0.5), 0.8 s.
  - "rest": push 0.85.
- **Luma:** 78.

**S32** · 63.83-65.79 · "So I told him, "Close your eyes, Dad."" · M
- **Set / cast:** the hang. Dad's face `closed` from "Close".
- **Camera:** P st(0.95,2.9,-0.9), L st(1.1,0.35,-0.8). Along the branch, at Daniel's height. DR.
  - "eyes": push 0.8.
- **Luma:** 71.
- **Open:** as S27, his face is turned to the branch (a profile of his back).

**S33 LET GO** · 65.79-67.14 · "And I let go." · M → X → W
- **Set / cast:** the hang. From "go" (66.17) Daniel drops on `fallY`: 37.2 → 3.4 at 70.37 (`x^1.4`), with `tumble` and a
  brave face.
- **Camera:** from above over Dad's arm. P st(0.2,-2.0,2.3), L st(1.3,0.3,-1.6).
  - **CRASH 4** "let" (k 0.5).
  - "go" + 0.1: `pullOut` x2.2 with crane 10, so he falls away.
- **Sound:** a grip release, the rain gone quiet. Not the shake: see S19.
- **Luma:** 105.

**S34 THE FALL** · 67.14-70.40 · "I fell through the fog. Cold. Loud. Blind." · M (white-out mid-shot)
- **Set / cast:**
  - Daniel tumbling on `fallY`.
  - The lens P c(-1.8,41.5,3.2) → P1 c(-2.4,8.5,4.6), linear, `trk` Daniel (0,-1.6,0): a 33 u vertical move.
  - The look is `tstorm` above y 15.5 and `below` under it. Rain above y 28.
  - The ring of villagers (arms up) shows once the lens is under the fog.
- **Sound:** wind roar, then muffled white noise (Cold / Loud), then silence on "Blind", the village murmur coming up.
- **Luma:** 142 (inside the fog).
- **Open:** only a mid-shot still was checked; no clip was rendered. Render
  `T0=67.1 T1=70.4 TEST=sl12 node src/render_range.js video 360 640 24` to judge the exit from the fog.

### ACT 3 (lines 22-42)

**S35 THE CATCH** · 70.40-72.34 · "Then hands caught me. Dozens of them." · M
- **Set / cast:**
  - `SET.catchBy('dan', Catch, +X, [v3 v4 v6 v8 v11 v14 v13 v15])`, with lift 0 → 1 in 0.35 s.
  - The other villagers ring him with arms up (`handsUp`, call faces). The ceiling is above.
- **Camera:** P c(-0.8,3.9,-4.0), L c(0,1.8,0).
  - "dozens": `pullOut` x1.4 with crane 8.
- **Sound:** a soft thud of arms, a gasp of voices.
- **Luma:** 96.

**S36** · 72.34-74.82 · "Soft. Warm. Real." · C
- **Set / cast:** in their arms, face shock → gasp on "Real".
- **Camera:** P c(-2.0,4.4,-1.6), L c(0,2.2,0). inOut, base push 0.15.
- **Luma:** 95.
- **Open:** a crowded frame. Catchers' heads cut into the lower half.

**S37 THE MONEY SHOT** · 74.82-77.05 · "Under the fog, there was a village." · M → W
- **Set / cast:** Daniel standing at the catch spot looking up (`headX` -0.4, shock), 30 villagers round the square.
- **Camera:** P pol(25,3.4,1.3), L c(0,2.4,0). DF.
  - "fog" (lead -0.12): `pullOut` x6.5 with crane 16, 0.85 s: the square, the lanterns, the trunk rising into the glowing
    ceiling.
  - "village": crane 6.
- **Sound:** `thump: 1.4`, a warm pad swell, the village murmur and lantern crackle.
- **Luma:** 118.

**S38** · 77.05-78.70 · "Lights. Houses. People." · W
- **Set / cast:** dissolve 0.15 in. Low along the lanes.
- **Camera:** P pol(-35,18.5,1.7), L pol(-35,-6,8.5).
  - "houses": whip 26.
  - "people": whip -40.
- **Luma:** 126.

**S39** · 78.70-81.11 · "Everyone who ever fell. Alive." · M
- **Set / cast:** the villagers turned to Daniel, waving (wave / hello / relief / cheer). Daniel from behind.
- **Camera:** P c(1.6,1.7,-4.4), L c(-0.6,1.6,2.4).
  - "alive": orbit -14.
- **Luma:** 106.

**S40** · 81.11-82.25 · "The fog wasn't below us." · W
- **Set / cast:** the storm trunk T1 rising into the ceiling.
- **Camera:** P c(8,1.6,6), L (T1, y 10).
  - "wasn't": tilt 18, 1 s.
- **Luma:** 118.

**S41** · 82.25-84.77 · "It was above them, and they couldn't climb back through it." · M
- **Set / cast:** v3 at the T1 root flare with a hand on the bark (`SET.reach`), looking up. The others look up
  (`headX` -0.5).
- **Camera:** P root+(3.4,1.3,2.6), L root+(-0.4,3.2,-0.6).
  - "climb": crane 14.
- **Luma:** 71.

**S42** · 84.77-86.89 · "So every night, they called our names and reached up," · W
- **Set / cast:** 30 villagers `handsUp` (k 0.4 → 1 on "reached"), call faces.
- **Camera:** P pol(160,13,1.3), L pol(160,-4,7.5), low and wide on the ceiling.
  - "reached": crane 10.
- **Sound:** the calls (names) from the crowd, now warm, not a whisper.
- **Luma:** 131.

**S43** · 86.89-88.70 · "to tell us it was safe to jump." · M
- **Set / cast:** dissolve 0.15 in. Daniel among them, sad → happy on "safe".
- **Camera:** P c(-0.8,1.9,-3.0), L c(0,1.7,0). Base push 0.1.
- **Luma:** 106.

**S44** · 88.70-90.82 · "Then one hand held mine longer than the rest." · M
- **Set / cast:** hand in hand (Mom's ArmL to Daniel's ArmR, `reach2`; her hand rests on his wrist block). Mom's back is to
  the lens. The others' arms drop from "held".
- **Camera:** P c(1.2,2.6,4.4), L c(0,1.5,0.6), over her shoulder.
  - "longer": push 0.82.
- **Luma:** 75.

**S45 THE BRACELET** · 90.82-92.33 · "It had a yellow bracelet." · M → C (never a hand close-up)
- **Set / cast:** Mom's left forearm raised toward Daniel (`SET.aim('mom','ArmL',1.35,0,0.05)`), the bracelet big and
  yellow. Daniel gasps.
- **Camera:** P c(-1.6,2.6,-1.9), L c(0.05,2.15,1.05).
  - **CRASH 5** "bracelet" (k 0.6).
- **Luma:** 109.
- **Differs from STAGING 28-29:** her face is visible here (a medium over her arm). Reframe P further behind her if her
  face must stay hidden until 30.

**S46** · 92.33-93.53 · ""Mom?"" · C
- **Set / cast:** over Mom's shoulder onto Daniel. Gasp → tears 0.25 s after "Mom".
- **Camera:** P c(1.5,2.4,3.5), L c(-0.25,1.75,0). DR.
- **Luma:** 82.

**S47** · 93.53-95.98 · "She'd been calling my name every single night." · M
- **Set / cast:** `SET.hug('mom','dan')`, villagers round them.
- **Camera:** P c(-2.6,1.8,-1.0), L c(0,1.55,0.2).
  - "every": orbit 16, 1 s.
- **Luma:** 99.

**S48** · 95.98-98.20 · "Then I heard Dad above us, screaming my name." · M (`tstorm`, above)
- **Set / cast:** Dad kneeling (`crouch` 0.7) on the storm branch u 0.62, scream face, `headX` 0.35. Mia riding
  (`ridePiggy`, terror).
- **Camera:** P st(4.2,1.6,0.9,0.62), L st(0.4,0,1.2,0.62).
  - "screaming": push 0.8.
- **Sound:** rain, Dad's scream (an SFX layer under the voice).
- **Luma:** 66 (warm 6, fill 1.25).

**S49** · 98.20-101.68 · "He thought I was gone. He was climbing down after me, still holding Mia." · M
- **Set / cast:**
  - A NEW rope ladder off the storm branch tip: `SET.kit.ladder(storm.at(0.985), 6.5, atan2(dir))`, built in sl12.js and
    visible on lines 33-36 only.
  - Dad climbs it (u 0.12 → 0.57) with Mia riding.
- **Camera:** P tl(0.25)+side·4.2+dir·2.6+0.6, L tl(0.3), `trk` Dad 0.7.
  - "climbing": crane -12.
- **Luma:** 90.
- **Note:** the act author must build this ladder once (and gate it to these lines), or ask the sets part to add it.

**S50** · 101.68-103.36 · "So I yelled up through the fog," · M
- **Set / cast:** `SET.yellUp('dan')`, Mom and villagers behind him looking up.
- **Camera:** P c(1.4,0.7,-4.6), L c(0,4.0,0), low on the ceiling.
  - "fog": crane 6.
- **Luma:** 72.

**S51** · 103.36-104.38 · ""DAD! JUMP!"" · C → X
- **Set / cast:** the yell.
- **Camera:** P c(0.6,1.4,-2.6), L c(0,2.05,0).
  - **CRASH 6** "jump" (k 0.5), `dof`.
- **Sound:** the yell echoes up into the fog (reverb send).
- **Luma:** 124.

**S52** · 104.38-106.53 · "He couldn't see us. He only heard my voice." · M (above)
- **Set / cast:** Dad still on the low rungs (u 0.8), `headX` 0.5 into the fog, Mia riding.
- **Camera:** P tl(0.85)+side·3.4+dir·1.8-0.6, L tl(0.8)+0.6. DR.
  - "voice": push 0.85.
- **Luma:** 88.

**S53** · 106.53-107.57 · "And he jumped." · M → W (above)
- **Set / cast:** from "jumped", Dad + Mia drop 6.5 τ² off the ladder into the fog (the climb pose carried down).
- **Camera:** P tl(0.55)+side·2.4+dir·1.6+1.8, L tl(1.0)-2.2.
  - `pullOut` x1.6 at 0.05.
- **Luma:** 125.
- **Differs from STAGING 36:** STAGING asks for the hug rig in the air (Dad holding Mia in front). This drops them in the
  ladder / piggy pose.

**S54** · 107.57-108.35 · "We caught him." · M
- **Set / cast:** `catchBy('dad', …, TALL)`, lift in 0.3 s, Dad's face tired.
- **Camera:** P c(-0.8,3.9,-4.2), L c(0,2.0,0).
  - "caught": push 0.85.
- **Luma:** 96.

**S55** · 108.35-109.48 · "Mom caught Mia." · M
- **Set / cast:** `SET.hug('mom','mia', c(-3.2,0,4.0), lift: true)`, Daniel beside them at c(-0.3,0,3.7).
- **Camera:** P c(-1.5,2.3,1.5), L c(-2.9,1.7,3.6).
- **Luma:** 103-111.
- **OPEN, BLOCKED:** a catcher of S54 stands in the lens's right half and Mia's face is hidden (`fix_S27_S55.jpg`). Fix:
  stage this hug 3-4 u further out on the open side (away from the catch line and the ring), and re-aim.

**S56** · 109.48-112.00 · "That night, Dad finally slept." · M
- **Set / cast:** dissolve 0.18 in.
  - Dad `lieAlong` (face closed) on the grass by `MAP.Picnic`.
  - Mia and Mom kneel (`crouch` 0.7) by him; Daniel stands.
- **Camera:** P sleep+(1.6,2.6,-3.0), L sleep+(0,0.4,0). DR, base push 0.15.
- **Luma:** 148.

**S57** · 112.00-114.57 · "Now Mia and Dad live down here with Mom. Forever." · M
- **Set / cast:** the four in front of `MAP.VillageHome`, facing the square. Mia does `hello`.
- **Camera:** P fam+out·6.2+1.8, L fam+1.6.
  - "forever": `pullOut` x1.8 with crane 8.
- **Luma:** 135.

**S58** · 114.57-117.67 · "And me? Every night, I stand under the fog with my hands up." · M → W
- **Set / cast:** dissolve 0.15 in. Daniel alone at the catch spot, `handsUp` k 0 → 1 from "hands", brave face.
- **Camera:** P c(-1.0,1.5,-4.6), L c(0,1.9,0).
  - "stand": `pullOut` x2.2 with crane 12.
  - "fog": tilt 14.
- **Luma:** 97.

**S59** · 117.67-120.72 · "Because somewhere up there, a kid is holding on too tight." · M (`tnight`, above)
- **Set / cast:** x4 clinging under the storm branch u 0.7 (`SET.cling`).
- **Camera:** P st(3.6,0.2,-1.6,0.7), L st(0,0,-1.6,0.7).
  - "tight": push 0.82.
- **Luma:** 98.

**S60** · 120.72-122.86 (+ tail) · ""Jump. I'll catch you."" · M → C
- **Set / cast:** Daniel `handsUp` looking into the lens, happy, the ceiling above.
- **Camera:** P c(0.2,1.3,-4.4), L c(0,2.2,0).
  - **CRASH 7** "catch" (k 0.55).
- **Luma:** 127.

## 3. What is not done / open

- **Faces under the branch (S27, S32):** the hang rig has Daniel facing the branch side face, so no lens shows his face.
  For a readable face the rig needs his head turned out (rotate `P.Head` like Dad's in S25) or his body hung at about 60°
  to the branch.
- **S55:** blocked (see above).
- **S36:** crowded.
- **S12:** Mom is mostly seen from behind.
- **S08:** the shop half is small.
- **No 360x640 clips were rendered.** Only stills (60 mid-shot stills plus 10 / 50 / 90 % frames of 12 shots). The moves,
  dissolves, the shake and the fall have not been judged in motion.
- **The looks were changing while this was written** (fog.js, bridges.js, destruct.js, houses.js, sets.js were edited by
  other parts at 16:19-16:23).
  - Between the first and later runs, the ceiling from below went from white to the cloudy lilac seen in `contact_r4.jpg`.
  - The lumas above are from the r4 run. Every shot is ≥ 65 there (minimum 65.3 at S21, 66.2 at S48).
  - Re-check after the fog / look work settles.
- **The house rig option:** `bridges` includes `homeStorm`. This must match in every call (the bake is cached on the first
  call).
- **The tip ladder (S49-S53)** exists only in sl12.js.
- **Sounds** are suggestions. `cues.js` has none of them yet.
