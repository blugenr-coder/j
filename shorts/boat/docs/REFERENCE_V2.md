# REFERENCE_V2.md: the "In this town / In this world" style, measured from real motion

This replaces `hollow/docs/REFERENCE_STYLE.md`. That file was built from one mid-shot still per shot of an older reference, so
every claim about motion in it was a guess. This file is built from frame-by-frame measurement of the 4 reference videos the user
supplied (v1 to v4), cross-checked by a second, identical measurement pass (`diagnosis.md`) that also measured our video #3.

**Sources.** Per-video analyses: `refv/v1..v4/analysis.md` (data and scripts in `refv/work_a1..a4/`). Cross-video and video #3
measurement: `refv/diagnosis.md` (`refv/work_diag/`). Story research: `refv/research.md`. My own spot checks are in
`refv/work_spec/` (all paths under `/tmp/claude-0/s/949951425115/scratchpad/`; that folder is temporary, so the numbers that matter
are copied here).

**The 4 references.**
| id | premise (craft reference only, never to be copied) | story length | words | shots |
|---|---|---|---|---|
| v1 | "In this world, you're chained to one person" | 161.3 s | 724 | 139 |
| v2 | "In this town, the monsters burn in the light" | 163.3 s | 725 in the story (755 in the recording) | 146 |
| v3 | "In this world, everyone has to keep walking" | 163.8 s (the recording then loops) | 688 in the story (766 in the recording) | 128 |
| v4 | the giant that answers every question | 148 s | 637 | 111 |

**Tags.** [M] = measured (pixels, optical flow, audio, word times). [O] = observed in frame strips or contact sheets.
[I] = inferred. "Holds in" lists the videos where a rule was measured to hold. **OLD WRONG** marks where REFERENCE_STYLE.md said
something different.

**Spot checks I re-ran myself** (`work_spec/wc.py`, frame grabs):
- word counts and rates from tr.json: v1 724 / 269 wpm, v2 755 / 268, v3 766 / 252, v4 637 / 259; total gaps over 0.25 s are
  9.8 / 10.2 / 12.4 / 9.3 s; there are only 1-2 pauses over 0.5 s per video [M]. All of these match the analyses.
- caption position at 40 s in each video: v1 about 77% of the frame height, v2/v3/v4 about 70-74%; small, white, no box [O].
- the v1 "crash zoom" (+329%, 27.1 s) is a fast forward fly-through, with the bunting passing the lens, so parallax inflates the
  number; the summit door grows roughly 2x. The v3 reveal pull (142.3 to 144.3 s) is real: a wall of teeth becomes a whole mouth [O].

---

## 0. The ten rules that matter most

1. **One clause, one shot.** Median shot 1.07-1.30 s (all 4). Cut 1-3 frames **before** the first word of a sentence or clause.
   0 mid-word cuts in v1-v3.
2. **Every shot moves.** In 58-95% of shots the move is a **constant-speed** push-in. It is already moving on frame 1 and is still
   moving at the cut. Truly static shots: 0-9%.
3. **No flashes, fades, dissolves, freeze frames, speed ramps, zoom-punch overlays or screen shake.** The only transition is one
   motion-blur whip at the loop seam (all 4).
4. **Big moves are rare and linear.** Each video has 1-6 moves of 30% or more. They are fast straight dollies on reveal words,
   plus 1-2 big **pull-outs** for "huge" and "alone".
5. **Characters act with their whole body** (walk, run, jump, fall, carry, hug, sit, turn). Face decals snap on the beat word, in
   1 frame. 48-72% of shots have visible in-frame motion (v1-v3).
6. **The hero is in the frame and readable.** 1-3 characters, centred, MED/FULL, against a simple, low-detail ground. Reaction
   words get the reacting face, front-on. Close-ups are kept for emotional beats.
7. **The grade follows the story.** Day is bright, night is truly dark and blue, warmth marks hope or home, and the darkest frames
   carry the twist. Saturation is moderate (20-39% highly saturated pixels).
8. **Captions are one word, hard-swapped, with no pop.** They sit at 70-78% of the height, 2.4-3.7% cap height, white for
   narration, **one colour per speaker** for dialogue.
9. **The voice never stops.** 252-269 wpm, a continuous music bed 3-9 dB under the voice, no silence, and only 1-2 deliberate
   pauses of 0.5-0.7 s (before the twist or on the stakes).
10. **One simple rule with a physical cost**, a loved person named in the first 6 s, 3 planted oddities that are explained away, a
    twist at 80-90% that re-reads them, and a last line that calls back an earlier phrase or loops into the first line.

---

## 1. Editing

### 1.1 Shot length [M]
| | v1 | v2 | v3 | v4 | **target #4** |
|---|---|---|---|---|---|
| shots / story length | 139 / 161.3 s | 146 / 163.3 s | 128 / 163.8 s | 111 / 148 s | **130-140 / ~160 s** |
| median | 1.10 | 1.07 | 1.17 | 1.30 | **1.15 s** (1.05-1.25) |
| mean | 1.16 | 1.12 | 1.28 | 1.34 | 1.15-1.25 |
| p10 / p90 | 0.76 / 1.58 | 0.70 / 1.58 | 0.73 / 1.93 | 0.80 / 1.83 | 0.72 / 1.75 |
| shots under 0.8 s | 14% | 21% | 13% | 8% | 10-18%, in runs (counts, lists, action) |
| shots of 2 s or more | 2% (3 shots) | 1.4% (2) | 8% (10) | about 9% (≥1.9 s) | **≤ 6%**, on creature reveals and the payoff |
| longest shot | 3.03 | 3.27 | 2.63 | 2.57 | **≤ 3.3 s, once** (the creature reveal or the final line) |
| words per shot | median 5 | median 5 | median 5 | median 5 | **median 5** (p10 3, p90 8) |

- Holds in all 4: no shot is longer than 3.3 s, and long shots go to the **creature beat or the emotional payoff**. Examples:
  v1 3.03 s, "a giant hand came out of the fog"; v3 2.57 s on the mouth; v4 2.57 s on "Yes."; v2 3.27 s on the final line.
- **OLD WRONG:** "shots ≥ 2.0 s 10-13%", "4 holds of 3 s or more", and "fast-fast-HOLD" as a device. In fact holds are rare, and
  a "hold" is a slow push of at most 3.3 s, never a freeze.
- **OLD roughly right:** median about 1.3 s. That is v4's value; the other three are faster (1.07-1.17).

### 1.2 Pace curve over the runtime [M]
- **Cuts per 10 s:** v1 7-11 (mean 8.6), v2 6-12 (about 9), v3 6-11 (7.7), v4 6-9 (7.4). **Target 8-9 per 10 s**, never below 6
  or above 11 in any 10-s window.
- The pace is **flat within ±25-35%**. The narration sets it: one clause per shot.

| part of the story | what the pace does | holds in |
|---|---|---|
| hook + rule (first 10-14 s) | **fastest**: median 0.87-0.92 s | v1, v2 (v3 and v4 are not faster here) |
| world rules / customs | normal: 1.1-1.4 s | all |
| suspense set piece (waiting, hiding, the dark walk, the false hope) | **slowest**: median 1.32-1.60 s | v1 (door 1.47), v2 (dark walk 1.44), v3 (false hope 1.60) |
| attrition / count montage (one shot per number or loss) | **fastest**: 0.43-0.63 s shots, about 10 cuts per 10 s | v3 |
| climax | not faster in cut count; v4 doubles the **camera speed** instead (median push 15.8%/s against 6-9%/s elsewhere) | v4 (v1 and v2 flat) |
| reveal | short 0.7-0.9 s cuts (turn, feet, faces), then the longest shots of the film on the creature | v2, v3 |
| sting / last line | slightly slower (1.17-1.26 s), ending on a 1-3.3 s push | all |

- **Rule for #4:** fastest in the hook (median ≤ 0.95 s for the first 12 s); slowest in the one suspense set piece (median
  1.4-1.6 s); one count/attrition run of 0.45-0.65 s shots if the story has a count; at the climax, raise the camera speed, not the
  cut rate.

### 1.3 Cuts against words [M]
| | v1 | v2 | v3 | v4 |
|---|---|---|---|---|
| cut time minus next word onset | median −0.06 s (p10 −0.01, p90 −0.14) | median −0.05 s | median −0.033 s (79% of cuts before the onset) | median −0.08 s |
| mid-word cuts | 0 | 0 | 0 | 7 of 109 (6%) |
| cuts on a sentence start | 57% | 67% | 72% | 26 at the start + 48 in the pause before a word = 68% |
| sentences that open on a new shot | | 85% | 75% | 63% |

- Holds in all 4: **the cut leads the word by 1-3 frames** (33-80 ms) and lands on a sentence or comma-clause start.
- Mid-clause cuts land on the **key noun or verb**, which then gets its own picture ("monsters", "fences", "flashlight", "Snap!").
  In v1, "and" opens 23% of shots, because the editor cuts on every "and" clause.
- **One-word sentences get their own shot** ("Crunch.", "Nothing.", "Snap!"). 54 of v2's 116 sentences are 4 words or fewer.
- Dialogue + tag = one shot ("You go! I yelled.").
- Jump cuts and punch-ins: v1 has one 0.2 s punch-in on the same object (on "it" in "nothing can break it") and 3 same-angle jump
  cuts. **Use at most 2 per video.**
- **OLD partly wrong:** "cut one frame before the noun, on story beats only". In fact the cut is on **every** clause start.
  `buildSubs()` subtracts 0.04 s; **use 0.06 s** (2 frames).

### 1.4 Transitions [M]
- **Hard cuts only**, all 4. 0 dissolves, 0 fades, 0 white or black flash frames. All 14 large luma jumps in v1 are on cuts.
- **One motion-blur whip at the loop seam** (v1 161.8 s; v2 3.6 and 166.8 s; v3 a spin-blur with a low boom at 0.3 and 163.8 s;
  v4 147.9 s). It is 3-8 frames, a smeared copy of the first shot. The last shot whips out and the first whips in.
- **OLD WRONG:** "≤ 2 single-frame white flashes, optional". There are none. Our #3 had white flashes at 46.3, 47.4, 48.0, 69.8 and
  118.6 s; they read as render glitches.
- Light changes inside a shot are **events, not cuts** (v2 floodlights popping on, flicker).
- Time jumps are a cut with a visible change. There are no title cards.

---

## 2. Camera

### 2.1 Motion classes [M]
| class | v1 | v2 | v3 | v4 | diagnosis, same method on all 4 | **target #4** |
|---|---|---|---|---|---|---|
| push-in | 58% (≥4%) | 65% (≥3%) | 64% (≥5%) + 5% fast | **95%** | 53-92% (≥3%) | **65-80%** |
| median push per shot | +17.5% | +12.8% | +15.0% | +11.5% | +11 to +15% | **+13%** |
| median push speed | 15%/s | 10.9%/s | 12.7%/s | 8.5%/s | | **11%/s** (8-15) |
| pull-out | 17% | 16% | 14% + 1% fast | 4% | | **12-16%** |
| near-static | 21% (but they still drift or roll) | **0%** | 9% | **0%** | **2-11%** | **≤ 5%**, only on deliberate beats |
| pan of 8% of the width or more | 34% | 53% (≥5%) | 17% | 8% | 10-31% | **20-25%** |
| tilt of 8% of the height or more | 25% | 27% (≥5%) | 9% | 8% | 7-28% | 10-15% |
| roll of 3° or more | most of it is orbit or parallax | 66% (alternating sign, median 7°) | 16% (≥5°) | 20% (≥2°) | | **25-30% at 2-8°**, sign alternating |
| linear speed curve | 62% | 73% | 93% | 95% | | **≥ 85% linear** |

- Holds in all 4: **the default shot is a slow, linear push-in toward the frame centre.** It is a real dolly with parallax, not a 2D
  zoom (v4: expansion is larger in the foreground, and sharpness is unchanged).
- **Easing [M]:** in v1 the median share of the push done by mid-shot is 0.53; in v3 the share done at 1/3 and 2/3 is 0.35 and 0.64.
  So there is **no ease-in, no settle and no hold at the end**, and each cut lands on a new camera that is already moving.
- **OLD WRONG:** "nearly static 18-24%: dialogue A/B, number reads, endings". Measured: 0-9%. Our #3 had 27% static shots, the
  most dead frames of all 5 videos. Dialogue is shot with a push.
- **OLD roughly right:** push about 55-65% at about +13%; linear default; pans 18-22%; roll 30%.

### 2.2 Big moves [M]
| video | moves of 30% or more | what they are |
|---|---|---|
| v1 | about 8, plus 1 fly-through | the summit fly-through on "climb to, the top" (ease-in-out; the only eased one); a crane up the chain, +71% in 1.1 s; a top-down swing to a close-up, about 60° of rotation; +45% pushes on "one person from every pair" and on the hero framed by teeth; **pull −50% in 1.17 s on "the door closed"** |
| v2 | 1 fast dolly, plus big pulls | a fly-through of the monster rows, over +100% in 0.73 s; **pull −40%** (the floodlight tower, scale); **pull −26% on the reveal "every seat was full"**; +42% into the foot before "Snap!" |
| v3 | 6 fast linear pushes, 2 fast pulls | +51% in 1.23 s on "912!"; +33 to +43% on a death; **pull −64% over 2.03 s, the teeth becoming a mouth "as big as a mountain"**; **crane-up pull −73% in 0.87 s on "I'm the only one left"** |
| v4 | 6 | a **tilt-up height reveal** from the giant's legs to its face, 825 px in 0.97 s (slow for 0.35 s, a snap to about 2300 px/s, then a slowdown); +36% onto the porch light (a memory object); +52% on the skin text; +38% on the hero's key line; +40% and +52% in the paper storm |

- Rules for #4:
  - **4-7 big moves in the whole video**, each on a story word: the first sight of the creature, the hero's ritual moment, the
    hero's key line, and the reveal. They are **linear** fast dollies of +30 to +70% (`push` 0.30-0.70), not eased crash hits.
  - **At most 1 eased move:** the creature's height reveal (v4 style) or a fly-through to the goal (v1 style).
  - **2-3 big pull-outs** of −40 to −75%: one to show how huge the threat is, and one to show the hero alone.
- **OLD WRONG:** "2-3 eased `crash` hits", "no fast pull whoosh; pulls slow, −4 to −27%". Measured: eased crashes are almost absent;
  fast big pulls exist (v1 −50% in 1.17 s, v3 −73% in 0.87 s) and carry the scale and loneliness beats.

### 2.3 Special moves [M + O]
- **Top-down or high-angle orbit.** v2's top-down inserts **yaw 12-25° while pushing** (a slow turntable): the battery crate, the
  crowd, the field. v3's overheads rotate 18-32°. v1 uses straight-down overheads for heights and falls. **Target: 8-12% of shots
  are high or top-down, and half of them rotate 10-25°.**
- **Follow moves.** v2 tracks a crawling monster (a pan about 100% of the width in 1 s). v3 trucks along walking legs at about
  270 px/s and does an overhead whip-track on a runner. v1 cranes up the chain. **When a character moves through the frame, the
  camera travels with them.**
- **Low angles under the threat.** The creature sits in the top 40% of the frame and the kids are small at the bottom centre (v1
  hand, v4 giant, v2 floodlights, v3 teeth wall).
- **Move-and-hold steps.** These are rare: v3 has 2 shots that hold, then truck, then stop dead. Do not use them as a default.

### 2.4 Shake [M]
- **There is no handheld shake** in normal or dialogue shots. The jitter residual is 0.1-0.9 px, which is estimator noise.
- **v1 only:** a real shake in **1-3 peril shots** ("our chain was rattling", 14 px/frame RMS while tilting down; the hanging
  sequence). v3 has one ambiguous shot (the dad's legs shaking).
- **Rule:** `shake` 0 everywhere, except at most 2-3 shots in the single most physical peril beat.
- **OLD right** about shake 0, but it missed the peril exception.

---

## 3. Animation

### 3.1 How much moves in the frame [M]
- Shots with visible in-frame motion (more than 2 px residual after the camera is removed): **v1 72%, v2 57%, v3 48%, v4 20%. Ours
  (#3): 24%.** v4 gets away with stillness because its monster moves and its staging is clear. Our stillness read as a tableau.
- **Target: ≥ 50% of shots with a character moving visibly** (walk, run, gesture, fall, a crowd moving behind).
- **OLD direction right** ("≥ 70% mid-action"), **but the result was wrong**: our clips were played as held poses. The reference
  motion is locomotion and big full-body actions, not an arm held up.

### 3.2 Acting vocabulary [O]
- **Rigs:** stiff R6, rigid limbs, no squash and stretch. The **camera supplies the energy**; the bodies supply clear verbs.
- **Speeds:**
  - walk cycle about 0.85-0.9 s (v3, measured by autocorrelation); default Roblox walk and run at full speed;
  - a gesture, an arm raise or a punch: about 0.3 s (v4);
  - a head turn: 1 frame (v4);
  - a 180° body turn: about 0.5 s (v3);
  - a jump arc: about 0.6 s; a floor break and drop: about 0.5 s; a push that flips someone through a doorway: about 0.5 s (v1);
  - big creature actions are slow and linear: a lift of about 1.0 s, a claw entering the frame over about 0.7 s (v1, v4);
  - a creature strike is fast: a grab in about 0.5 s; teeth snapping shut in about 0.35 s (v1, v3).
- **Verbs actually used:**
  - v1: jump, fall and tumble, hang, pull up, hug, push, grab an arm;
  - v2: walk with a flashlight, knock, pull a lever, step on a stick, cheer with arms pumping, crawl;
  - v3: walk constantly, sit down (death), piggyback and carry, hug, hold hands, sharp turn, sprint;
  - v4: be lifted off a porch, walk around a house, punch yourself, raise an arm to ask.
- **Between actions, idle holds** (v1, v4). Characters in v3 never stop walking.
- **Deaths:** v3 never shows them: the camera stays on the survivors, the narration says the one-word line "Crunch.", and there is
  a low thump. v1 shows the fall into the fog and the chain stopping. v4 shows the giant lifting the victim away. **None shows gore
  or a body.**

### 3.3 Faces and talking [O]
- **Face-decal swaps land on the beat word, in 1-2 frames, with no tween** (all 4): neutral to angry; an "O" scream mouth on
  "shaking" and "broke"; tears on the loss; happy open mouth on "We did it!"; a smile snapping on exactly the word "good" (v4).
  The monster's scream face snaps back to a calm smile on "the screaming was fake"; pupils appear on "little black dots" (v2).
- **Talking without lip-sync, 3 accepted ways:**
  - v1: a face swap plus one arm gesture per line, no flaps;
  - v3: cycling faces at 3-4 swaps per second while the line plays;
  - v4: mouth flaps at 4-5 Hz, the body still, one gesture per line.
- **Dialogue staging:** the speaker is MED or bust, 3/4 or facing the lens (v3, v4), with a push.
- **OLD WRONG:** "avoid terror and shock; no open-mouth or wide-eyed faces in any of the 115 stills". The motion references use
  scream, crying and shock faces on beat words. Our #3 had these faces in `faces/` and hid them (problem 13 in diagnosis.md).

### 3.4 Crowds [O]
| video | crowd |
|---|---|
| v1 | 6-10 extra pairs in the setup and climb; **none after 75 s**, only the two leads plus the monster |
| v2 | about 300 on the field (walking mass, a "froze" beat, cheering); hundreds of identical monsters in the stands, all standing up in unison |
| v3 | hundreds of walkers fill nearly every frame, all moving one way; the crowd is gone in the last act (loss shown by emptiness) |
| v4 | crowds only in 3 establishing wides |

- Rule: the crowd is **background texture with one group state at a time** (walking, frozen, cheering, running, standing up). It
  never acts individually. **Emptying the crowd is a storytelling beat** (v1, v3).
- **OLD WRONG:** "the H5 wall of faces into the lens". None of the 4 does this.

### 3.5 The creature [O]
- **On screen early in 3 of 4:** v2 at 3.9 s, v4 in shot 1, v1's hand at 60 s (with the threat stated at 12 s and a death at 40 s).
  v3 hides it until 85% of the runtime but makes it present through sound ("heavy breathing", "Crunch").
- **Scale:** a claw is about the size of a kid (v1); the giant bends under porch roofs (v4); the teeth are cliffs (v3).
- **Expressiveness is cheap:** eye or pupil decals, a mouth decal that opens in 2 frames, a slow approach, then a fast strike.
- **Shot share:** creature shots are about 25% of v2's shots, many of v4's, and 4% of v3's (the reveal only).

### 3.6 Props and effects [O]
- **One hero prop gets 10 or more inserts** (v1's chain). Each rule or plot turn about it gets an insert, and its state (tight or
  loose) is shown, not only told.
- **Light as animation** (v2): floodlights pop on bank by bank, flicker, and come on inside a shot, each on a word.
- **A particle spectacle at the climax** (v4: letters peel off and blow down the street like snow).
- **Text inserts are rare:** v2 shows batteries as objects and speaks its numbers. **≤ 4 in-world text inserts, and never a number
  that differs from the spoken one.** (Our #3 had about 22 text inserts, two of them with wrong numbers.)

---

## 4. Framing

### 4.1 Shot sizes [O, by-eye counts]
| | v1 | v3 | v4 | v2 (by type) |
|---|---|---|---|---|
| wide / establishing | 20% | 26% + 5% XWIDE | 22% | establishing 10%, crowd 12% |
| FULL / MED | 43% (2-shots with the chain) | MED 44%, FULL 10% | MED 40%, FULL 11% | hero 20%, townsfolk 15% |
| MCU / CU of a character | 23% | 7% | 20% (about half are the monster) | monster 25% |
| insert | 12% | 4% | 7% | 18% (all objects) |

- **Target #4:** about 20% WIDE, 50% MED/FULL (1-3 characters), 15% MCU/CU (emotion beats and the creature), 10% insert (the hero
  prop), 5% top-down.
- **Hero close-ups exist.** v4's hero MCU fills about 45% of the frame width at the climax and at the payoff; v2's mom about 55%; the
  monster's face fills 80-90%. **OLD WRONG:** "0 face CU; hero heads at 18-25% of the width".
- **The hero is on screen and readable** (diagnosis): in v1's last 60 s the hero is in 41 of 43 shots, centred, facing the lens. Our
  #3 showed Daniel's face in about 4 of 37 climax shots and shot "Mr. Hollow smiled" from behind his hat.
- **Subjects are centred horizontally.** The caption sits over the waist or legs, so faces are in the upper-middle of the frame.

### 4.2 Occluders and clutter [M + O]
- Foreground framing exists, but it is **thin and never covers the subject**: chain links, the narrator's shoulder in v1, a few
  OTS shots, crowd heads at the bottom edge in v3. v4 has OTS or a foreground occluder in about 25% of shots, the monster's shoulder
  in a single porch setup.
- **Backgrounds are simple and low-detail:** fog, sky, a grey road, a dark street. Edge density: v3 5.7%, ours 7.8%.
- **OLD WRONG:** "foreground occluder in 35-45% of shots" (it caused #3's "stacked frame" problem). **Rule: ≤ 20% of shots, under
  15% of the width, never over a face.** Every shot has one subject that is readable as a 160x290 thumbnail.

### 4.3 Angles and scale [O]
- People: eye level or slightly high. The threat: low angle, creature at the top of the frame and kids at the bottom (all 4).
- Straight-down overheads for heights, falls, crowds and props (v1, v2, v3).
- A **planted twist object recurs in the same symmetrical framing** (v1's door, 6 times, first at 4.8 s). v4 reuses about 5 locked
  setups within their locations (the porch OTS 7 times in 21 s).
- **OLD WRONG as applied:** "8 home setups = 50-60% of shots". The references **change location at every story beat** (v1: bridge,
  jump, fog, ledge, door; v4: porches, classroom, bedroom, doorway, street) and reuse a locked framing only **within** a location.
  #3 spent 50 of 60 shots in one shop.
- **Rule: 4-6 locations**, each with its own light and colour; at most 25% of the runtime in any one of them.

---

## 5. Grade and light [M]

| video | section | luma | dark pixels (luma < 40) | warmth |
|---|---|---|---|---|
| v1 | sunny setup / fog-and-hand / golden door / twist | 119 / **72** / 128 / **69** | 12% / 30% / 11% / **43%** | R−B +28 / +5 / **+50** / +15 |
| v2 | night rules / warm backstory interiors / dark walk / reveal | 62 / 63 / **36** / **120** | 47% / 41% / **74%** / 19% | warm pixels 6% / **28%** / 4% / 4% |
| v3 | beige-sepia road / night break / red last act | 91 / 44-49 / 59 | 11% / 50-60% / | R−B +30 / −30 to −40 / +42 to +54 |
| v4 | warm interiors + star-field nights + pink dawn ending | 89 | 22% | warm pixels 57% |
| ours #3 | whole video | 114 (the night section 162) | 4% at night | warm pixels 63%, **highly saturated pixels 60%** |

- Holds in all 4: **the grade changes by act**, and the darkest frames sit on the threat or the twist. Warmth means hope, home or a
  lure (v1's golden "door" was the mouth).
- **True night exists** in v2, v3 and v4, with a star field, a blue-black sky, lamps and windows lit.
- **Saturation:** highly saturated pixels (HSV S > 150) are 20-39% in the references against 60% in ours. Our "brown soup" comes
  from the `GRADE` filters (`saturate(1.2-1.34)` plus `sepia` plus the screened warm `LIFT`).
- **OLD WRONG:** "warm ≥ 60%, night included", "0 night exteriors, no star field", "dark pixels ≤ 25% even at night". These three
  rules made #3's 11:30 pm street brighter than its daytime party.
- **Rules for #4:**
  - day: blue sky, warm sun, luma 110-130;
  - night: luma 45-75, 35-60% dark pixels, blue moonlight, a key light on faces, warm windows only as accents;
  - the suspense set piece: the darkest act (luma 35-60);
  - the hope/lure location: the warmest (R−B ≥ +45);
  - saturation: highly saturated pixels ≤ 40% per shot; **the hero is the most saturated thing in the frame** (Daniel's blue
    hoodie against grey, green or brown grounds, never against a blue crowd).

---

## 6. Captions and on-screen text [M]

| | v1 | v2 | v3 | v4 | our engine today |
|---|---|---|---|---|---|
| words per caption | 1 | 1 (716 of 725) | 1 | 1 | 1 (word mode) |
| timing | 0-2 frames before the onset | on the onset | median lag 0.000 s | median +0.02 s | on the onset |
| animation | **none, hard swap** | none | none | none | **spring pop 0.85 → 1.0** (`drawCaption`) |
| vertical centre | 77% | 71% or 79%, chosen per shot | 72% | 70.5% | 70% |
| cap height | 2.4-3.3% of the height | 3.7% | 2.6% | 3.6% | about 3.4% |
| narration colour | white | white | white | white | white |
| dialogue | **coloured by speaker** (yellow, salmon, cyan) | coloured (light blue, pink, teal/yellow, red) | coloured with an outline (gold, sky blue, pink-red, lavender, teal, orange) | coloured (lavender, yellow, mint, light blue) | **white only** |

- Font: heavy rounded sans (Montserrat ExtraBold / Nunito Black / Gotham Rounded class), a thin dark outline or a soft drop
  shadow, mostly lower case.
- **The colour replaces "he said".** The tag words themselves ("I yelled", "he said") go back to white.
- **Move the caption to 72% or 79% per shot** if it would cover a face or the key prop (v2).
- **Nothing else is overlaid:** no titles, no number cards, no arrows. SFX are spoken as words ("Crunch.", "Snap!") and captioned
  like any other word.
- **OLD partly wrong:** position and size were right; it missed **no pop** and **speaker colours**.

---

## 7. Sound [M]

| | v1 | v2 | v3 | v4 | ours #3 | **target #4** |
|---|---|---|---|---|---|---|
| words per minute | 269 | 268 | 252 | 259 | **205** | **255-265** (4.3-4.4 words/s) |
| total gaps over 0.25 s | 9.8 s | 10.2 s | 12.4 s | 9.3 s | **35.6 s** | **≤ 12 s** |
| pauses over 0.5 s | 1 (0.66 s, the breath before the climax) | 1 (0.58 s, the stakes number) | 2 (longest 0.60 s, "I'm the only one left") | 2 (max 0.6 s) | many (0.70-0.92 s) | **2-3, of 0.5-0.7 s**: before the twist, before the last line, and optionally on the stakes |
| bed under the voice | −8 dB, continuous, tonal | −7 dB, a drone/pad | −3.6 dB; 3 levels (see below) | −9 dB in 0.3-3 kHz, a pad or piano | −7 dB | continuous, −6 to −9 dB, never silent |
| SFX outside speech | ≥18.5 onsets/min | 9/min, no stingers | about 38/min (thumps, booms) | 8/min, soft | | sparse, soft, **on objects that are on screen** |
| shouted lines | +3 to +5 dB | not louder | +2 to +3 dB | not louder | | +2 to +4 dB, by delivery |

- **v3's music arc**, the one to copy: a light bed in the setup; **a heavy bass layer enters at the first death** and stays
  through every loss; **it drops away at the turn** ("I turned around"); a swell under the reveal; **near silence for the last
  10 s**. v4's music fades to digital silence 0.3 s before the loop.
- **No loud stingers** in any of the 4. The level is within ±2 dB around every key moment in v2. Reveals are marked by the music
  **dropping out**, not by a hit.
- A low thump on each death word ("Crunch") and a boom on the loop whip (v3).
- One narrator voice reads every character in all 4. **This suits our pipeline: the user records all the lines.**

---

## 8. Story craft (detail and concepts in `STORY_BRIEF.md`)

| | v1 | v2 | v3 | v4 | **target #4** |
|---|---|---|---|---|---|
| words | 724 | 725 | 688 | 637 | **680-720** |
| story length | 161 s | 163 s | 164 s | 148 s | **155-165 s** |
| rule + stakes | by 6.5 s | by 7 s | 2 rules by 9.8 s | rule by 9.5 s | **rule in sentence 1, stakes in sentence 2, both by 7 s** |
| first visible consequence | 37-44 s (girls fall) | backstory at about 35 s | 49 s ("Crunch") | **21 s** ("then it ate him") | **by 25 s** |
| named characters | 2 + 2 bullies | hero, mom, mayor, Toby, keeper | 5, one trait each | 4 + 4 one-line cases | **≤ 4** |
| dialogue share | 8.8% (64 words, about 20 lines) | about 12 lines | about 9% (60 words) | about 12% (75 words) | **9-12%, lines of 1-8 words, tagged after** |
| planted oddities | 4-6 | 3 (all explained away) | 4 | 3 | **3** |
| twist position | 89% | 82% | 80% | the realisation at 62%, the move at 81% | **80-88%** |
| last line | callback of the promise | the villain says the town's phrase, loop | the mantra, loop | the catchphrase reversed | **a callback of a phrase planted before 30 s, written to loop into line 1** |

---

## 9. What video #3 got wrong, and the rule that prevents it (from diagnosis.md)

| # | what went wrong in #3 (measured) | the rule for #4 | QA gate |
|---|---|---|---|
| 1 | The story was a maths puzzle: 5 numeric rules, and the twist needed arithmetic | **One rule, one sentence, one deadly cost. No rule needs a number to understand it.** | a 10-year-old can retell the rule and the twist after one watch |
| 2 | The threat was never shown; the first proof came at 75% of the runtime | **A visible consequence by 25 s, a bigger one at the midpoint; one expressive creature or "problem" on screen** | the first consequence ≤ 25 s |
| 3 | The hero's face was readable in about 4 of 37 climax shots; "smiled" was shot from behind the hat | **Every reaction or emotion word shows that face, front-on, MED, ≥ 20% of the width. Hero in ≥ 60% of shots after his intro.** | 100% of reaction words; hero face in ≥ 50% of shots |
| 4 | Stacked foreground clutter; 60% highly saturated pixels | **Occluders ≤ 20% of shots and thin; simple backgrounds; one subject per frame** | saturated pixels ≤ 40%; thumbnail test |
| 5 | About 22 text and number inserts; numbers that differed from the spoken ones | **≤ 4 in-world text inserts; a number on screen = the number spoken** | count inserts |
| 6 | Night (luma 162) brighter than day (101); orange soup | **Grade by act; night luma 45-75 with ≥ 35% dark pixels; saturation capped** | per-act luma and dark-share check |
| 7 | Passive hero; Benji solved it | **Daniel acts at the climax, and his mocked trait is the weapon** | the climax verb belongs to Daniel |
| 8 | 3.41 words/s; 35.6 s of gaps | **4.3 words/s; gaps over 0.25 s total ≤ 12 s; 2-3 deliberate pauses** | measure `timing.json` |
| 9 | About 9 named people plus 12 ledger names | **≤ 4 named, each with a one-line visual tag and a distinct silhouette or colour** | count names |
| 10 | 50 of 60 shots in one brown shop | **4-6 locations, a new one per beat, ≤ 25% of the runtime each** | location timeline |
| 11 | 27% static shots; pans 7% | **Every shot moves (≤ 5% static); 20-25% pans; track moving characters** | lint the SUB specs + flow check |
| 12 | 24% in-frame motion; clips held as poses | **≥ 50% of shots with visible body motion; stage verbs, not tableaux** | residual-motion check |
| 13 | Emotion faces existed but were hidden | **A face column in the shotlist for every shot with a character; snap on the beat word** | shotlist review |
| 14 | White flashes and micro-cuts on the same framing | **No flashes; time jumps = a cut with a visible change; whip only at the loop** | `FLASHES` empty |
| 15 | First frame was a cropped sign; the ending was more arithmetic | **First frame = Daniel + the rule's object or threat, readable in 0.5 s; the last line is an emotional callback that loops** | first-frame and last-line review |

Diagnosis also says what was **not** wrong: cut rate, shot-length distribution, share of push-ins, linear moves, hard cuts, one-word
captions and loudness. Keep that grammar; fix what is inside the shots and what the story asks.

---

## 10. Engine implications (`hollow/web/scene.js`, 3369 lines; copy it to `roles/` as the start)

Cost tags: **cheap** = under half a day, mostly parameters or a small function. **costly** = 1-3 days of modelling or code plus
review renders. **not feasible** = not in this engine and render budget. Render budget: about 0.8 s per frame with SwiftShader,
so about 65-70 min for a 160-s final at 30 fps; a 15-s 360x640 preview takes about 3-4 min. Every costly item also needs 2-3
review-render rounds (about 1 h each).

### 10.1 Editing and captions
| change | where | cost |
|---|---|---|
| Captions: **remove the spring pop** (`sc = 0.85 + 0.15*spr(...)` → `sc = 1`) | `drawCaption` | **cheap**, 5 min |
| Captions: **speaker colours**. Colour the words inside quotes by speaker, using the existing `SPK` / `quoteSegs()`; tag words stay white. Palette: Daniel `#7cc8ff` (his hoodie), Mom `#ff9ec4`, the friend in their shirt colour, the creature `#ff6a5a`; any other voice `#b8f0a0` | `buildCaptions` + `drawCaption` | **cheap**, 1-2 h |
| Captions: per-shot height override (`capY: 0.72 / 0.79`) to keep the word off faces | SUB spec → `drawCaption` | **cheap**, 30 min |
| Cut lead 0.04 → **0.06 s** | `buildSubs()` `res()` | **cheap**, 1 min |
| **Delete white flashes and the 1.2 s fade to black** at the end | `grade()`: `FLASHES`, `end < 1.2` | **cheap**, 10 min |
| **Whip-blur loop seam**: 4-6 frames of directional blur on the last and first shots, plus a boom SFX | ffmpeg post step in `build.sh` (tblend or a boxblur ramp), or canvas copies in `grade()` | **cheap**, 2-3 h |
| **SUB lint script**: from the authored SUB lists, report % static (\|push\| < 0.05 and \|pan\| < 3°), % pans, big moves, shots ≥ 2 s, max shot, words per shot; fail the gates in §9 | new `src/lint_subs.js` (reads `SUB` + `timing.json`) | **cheap**, 2-3 h |
| **Flow QA on renders**: re-use `work_diag/scripts/measure.py` on the 360x640 previews (static %, pans, in-frame motion, saturation, luma per act) | copy into `roles/qa/` | **cheap**, 1 h |

### 10.2 Camera grammar
| change | where | cost |
|---|---|---|
| Default every sub-shot to `push` 0.10-0.16 and `roll` drift ±2-4° when the spec has no move (the "never static" default) | `cam()`: default `push`, plus a seeded `roll` | **cheap**, 1 h |
| **Big linear dollies**: these already exist (`push` 0.3-0.7 is linear). Stop using `crash` except once | shotlist rule | **cheap**, 0 h |
| **Big fast pulls** (−0.4 to −0.75 in 0.9-2 s): these already exist as a negative `push`. Note that `push` −0.75 means the distance grows 4x; check that the set extends that far | shotlist + set dressing | **cheap** |
| **Easing option per sub-shot**: `ez: 'lin' / 'snap'` (slow 30%, then fast, then a slowdown; for the v4 height reveal) / `'io'` (the fly-through) applied to `su` | `cam()`: `su → easeFn(su)` | **cheap**, 1 h |
| **Top-down turntable**: `e` 80-88 with `pan` 10-25 already yaws around the target; check the `up` vector does not flip near 90° | test 1 still per variant | **cheap**, 1 h |
| **Crane moves**: `de` (elevation change) exists; add `dy` (camera height change) for crane-ups on "alone" | `cam()` | **cheap**, 1 h |
| **Follow-truck**: `trk` exists (follows a character); add a lateral offset that grows over the shot for trucks along legs and runners | `cam()` | **cheap**, 1-2 h |
| **Peril shake** (2-3 shots only): `shake` exists (a sine pair). Change it to seeded noise at 8-12 Hz, about 0.6% of the frame | `cam()` | **cheap**, 30 min |
| Dolly not zoom: `push` moves the camera (parallax) | already right | — |

### 10.3 Animation
| change | where | cost |
|---|---|---|
| **Face timeline keyed to words**: `faces: [['broke', 'f_terror'], ['safe', 'f_c_cry']]` per character per shot, snapping in 1 frame | `S()` / `pose()` via `wd()` | **cheap**, 2 h |
| Talking: mouth flaps exist (`talk`, `'#m'` variants); set them to 4-5 Hz on quoted words only, with one gesture per line | `pose()` talk block | **cheap**, 1 h |
| **Locomotion as the default for extras** (a walk or run with `walk()` along paths, per-person phase); crowd group states: walk / freeze / cheer / run / kneel | `crowdIn`-style helper for the new sets | **cheap to medium**, half a day |
| **Two-person interactions**: hug, piggyback/carry, pull someone up by the arm, push, hold hands. There are no clips for these in `anims/r6.json`; build them pose-to-pose with `aim()` + `spr()` and attach the carried rig to the carrier's torso | new pose options | **costly**, 1-1.5 days for 4-5 interactions |
| **Falls and tumbles**: the `fall` clip plus a procedural spin and drop (rigid-body arc) for falling off a wall or being thrown | `pose()` + a position arc | **cheap**, 2-3 h |
| **Kneel / bow** (the whole crowd or the animals bowing to Daniel): there is no clip; a pose-to-pose with `aim()` | new option | **cheap**, 2 h |
| **Crowd size**: about 45 crowd avatars plus about 25 named ones exist as separate skinned rigs. 40-80 on screen is feasible (reuse avatars, re-tint shirts). **Hundreds** (v2/v3 level) need instanced rigid R6 parts animated in the vertex shader | crowd system | 40-80: **cheap**. Hundreds: **costly**, 1.5-2 days, and slower renders |
| **The creature** (whatever the story's "problem" is): one big Roblox-style model in Blender (`src/models/*.py`) with rigid parts: body, head, jaw, eye decals (emissive), 2-4 limbs, a tail; a procedural walk, a slow approach, a fast strike (0.35-0.5 s), a bow | Blender script + a `creature()` rig in `scene.js` | **costly**, 2-3 days including review |
| **Animals** (if the story needs them): `dog.glb` exists; each new low-poly blocky animal (ox, hawk, goat...) is a Blender script plus a 2-pose cycle | Blender + rig | **costly**: about half a day each; budget 1.5 days for 3 |
| **Light events**: lamps or windows popping on and off on a word (`setWindows`, `LAMP_FX` exist) | per-shot keys | **cheap**, 1 h |
| **Particles**: one storm or swarm effect (snow, sparks, leaves, embers) with `THREE.Points` (motes and stars exist) | new effect | **cheap to medium**, 3-4 h |
| True lip-sync, cloth, fur, fluid or snow simulation, ragdoll physics | | **not feasible** in this engine and budget; not needed (the references use none) |

### 10.4 Grade, sets and sound
| change | where | cost |
|---|---|---|
| **Re-grade**: drop `sepia`, set `saturate` to 1.0-1.08, remove the screened warm `LIFT` at night, add a cool night grade (blue sky, luma 45-75) and a darkest "suspense" look; choose the look per act | `GRADE`, `LIFT`, `LOOKS`, `grade()` | **cheap**, half a day including stills |
| **Night sky with stars**: the `night` sky has `stars: 120` but is painted dusk-violet with warm clouds; add a blue-black `night2` | `SKIES` | **cheap**, 1 h |
| **4-6 new locations** for the new story (for example a square with the ritual spot, a wall or edge of town, home, one set-piece location, and the climax location). Each is a Blender-scripted or kit-built set with its own look | `src/models`, `scene.js` world section | **costly**: 0.5-1 day each; **3-5 days in total**, the largest single cost |
| **Music arc**: a light bed, a bass layer entering at the first loss, dropping out at the twist, near-silence for the last 8-10 s; a low thump on each loss word; a boom on the whip | `src/audio.py` (bed and ducking exist) | **cheap**, 2-3 h |
| **Voice gate**: `voice_user.py` clamps pauses to 0.10-0.18 s; also fail the build if total gaps over 0.25 s exceed 12 s or the rate is outside 4.1-4.5 words/s; allow 2-3 marked 0.5-0.7 s beats | `src/voice_user.py` | **cheap**, 1 h |

### 10.5 Honest total
- **Cheap engine fixes** (captions, flashes, whip, lint, grade, camera defaults and easing, face timeline, lights, music arc, voice
  gate): about **2.5-3 working days** including test stills.
- **Story-dependent costly work:** sets 3-5 days; the creature 2-3 days; 4-5 interactions 1-1.5 days; animals 0-1.5 days;
  hundreds of extras +1.5-2 days (optional).
- **Shotlist and SUB authoring** for about 135 shots: 1.5-2 days. Previews and fixes: 1-2 days. **The final render: 70 min, plus a
  likely re-render.**
- **Total for #4: about 10-15 working days**, depending mostly on the number of sets and creatures the story needs.
  **Choose the story with that in mind:** one creature, ≤ 5 sets, ≤ 2 animal types, and a crowd of ≤ 80 keep it to about 10 days.

## 11. MUST-FIX lessons from the engine demo review (added after build/demo.mp4 review, see /tmp/claude-0/s/949951425115/scratchpad/refv/eng_review.md)
- **Faces must be SEEN on every beat.** In the demo, mains were shown from behind/profile during almost every emotional beat, so face swaps and mouth flaps were wasted. Rule: on every line with a face change or a quote, the speaker/reactor is 3/4-to-front facing the lens, MED or closer. Back/profile only for travel shots with no beat.
- **Emotion must match the moment** (no smiling while someone is in danger): set the face timeline for every character in frame, including listeners.
- **The camera must never enter geometry**: check every shot's first/last frame and crane paths (no solid-colour frames, no slab covering the frame).
- **No 1-frame glitch shots**: minimum shot 0.3 s unless an intentional staccato count.
- **Hands must touch what they hold / whom they hug**; no limbs through bodies.

## 12. STYLE RULES for video builders (added after the golden_ticket review; see `FIX_PLAN.md`, `MODEL_DIAG.md`, `ANIM_DIAG.md`, `CAMERA_DIAG.md`)

> **MANDATORY for every builder (cast, sets, props, acts, polish, QA):** also read and follow `docs/LOOK_CHARS.md` (§13, character/face look) and `docs/LOOK_WORLD.md` (§14, world/material/light look) as soon as they exist. The user's verdict on the last video: "animation not similar at all to the inspirations; do it like them: character appearances, faces, camera, models, everything".
> **Cast agent TODO (from the look study):** register every new face PNG in `web/lib/faces.js` `FACE_FILES` (all names in `faces/` incl. `dn_*` = Daniel with glasses, `c_joy`, `c_stern`, `c_furious`, `c_bored`, `c_closed`, `c_dazed`, `c_squeeze*`, `c_terror_cry`), point Daniel at the `dn_*` faces, fix hair that hides eyes (Mia `av2_sophie` and the crowd avatars listed in LOOK_CHARS.md §5.2), and follow `docs/look_compare.jpg` remaining gaps.
The user's verdict on golden_ticket_final.mp4: "the models were worse and glitchy, some were wrong; the animation is still
weird; the camera seems weird". The numbers already matched the refs, so these rules are about **feel**. They override any
earlier section that disagrees (for example "MED or closer" in §11 becomes "MS or knees-up, face 3/4 to front").
A shot or model that breaks a MUST rule does not go into the render.

### 12.1 Camera and framing (MUST)
1. **Lens 70° vertical by default** (range 60-75). 50-55 only for the key emotional MCU or an insert, ≤ 1 in 8 shots. Never
   zoom inside a shot (`zm 0`, no `fov1`): a push is a dolly.
2. **Shot size:** the hero is knees-up or full body; the head is 8-11% of the frame height (median about 9-10%). An ECU (head > 20%)
   only for the threat or the hero prop, ≤ 6% of shots. Default sub-shot: `{L: chest point, a, e: 4..10, r: 3.5..6, push: 0.06..0.10}`.
3. **Head at 0.34-0.40 of the frame from the top** (`head: 0.37`, the default). Never in the caption band (0.62-0.72), never cut
   by the frame edge, never with the top of the hair or the glasses cropped.
4. **One idea per shot.** Creep (push 0.05-0.10, linear, ≈ 45-55% of shots), narrative push (0.10-0.16), big dolly or pull on
   beats only (6-8 per video), an `arc` (pan 6-12° + roll 4-12° + push 0.05-0.11 on one linear curve, ≤ 20%, sign alternating,
   MS or wider), follow/lead/truck at the walker's speed, overheads ≤ 8% at ≤ 10 °/s with readable figures (head ≥ 4% H).
   **No roll outside an arc.** Combined axes outside arc/follow ≤ 15%.
5. **Linear moves, already moving on frame 1, still moving at the cut.** No ease-in/ease-out pairs; one `fly` (Sine InOut) per video
   at most; shake on 1-3 peril shots only.
6. **Camera height:** chest to just above head height of the subject (e +3..+12° on a MS). Low angles (e < -5°) only for the threat
   or a `scale` shot.
7. **Where the camera may stand:** where a Roblox player's free-cam could be. Never under furniture or vehicles, inside props,
   blankets, trucks or crowds, and never within 1.2 u of any character part.
8. **Nothing between the lens and the speaker's or reactor's face**, except the threat or a deliberate crowd immersion
   (`fg:'threat'|'crowd'`). A foreground object may pass at the frame edge only. No random adult arm across a hero's face.
9. **Stage the verb:** in a shot with a body verb (walk, run, kneel, fall, hug, push, jump) the doer is unobstructed, whole
   body in frame, ≥ 25% of the frame height, 3/4 and 10-25° high, the verb in the middle of the frame. A gesture shot: MS, ≥ 15%.
10. **The wider lens shows more set.** Every set must extend past what a 70° lens sees from each camera position, with a backdrop,
    sky or wall behind: no black void and no visible set edge (the `lint_cam.js` void check fails > 3%).
11. **Inserts** frame the whole prop with an 8-12% margin; text never runs past the frame.
12. Run `node src/lint_cam.js` (shot size, head y, occluders, through-geometry, void, combinations) on every act. It must be green.

### 12.2 Animation (MUST)
1. **Roblox speeds.** Walk 4.6 u/s (11 studs/s), jog 6.5, run 9.0 (`MV.ROBLOX_SPEED`). One walk cycle ≤ 0.95 s (12-13 frames at
   15 fps), one run cycle ≤ 0.55 s. If a shot needs a short travel, **cut the path short or start the walk off frame. Never slow the
   speed.** Feet may skate; nobody minds.
2. **The run is the R6 walk clip played fast** with arms pumping at chest height and a small lean, not big floating bounds.
3. **Heads move with the torso.** The head yaw is at most ±0.45 rad from the torso. To look further, the whole body turns
   (0.25-0.4 s linear; 180° = 0.4 s). Never look behind the torso plane. No idle glances unless the shot asks (`glance`).
4. **Pose to pose: snap, then hold dead still.** A transition takes 2-9 frames at 30 fps (0.07-0.3 s), linear or Quad/Sine Out,
   with no overshoot, no anticipation dip and no springy settle. Then the pose holds exactly until the next key or the cut.
   Clip cross-fades take 0.1 s.
5. **One acting layer at a time.** Talking = mouth flaps at 4-5 Hz (or face cycling at 3-4 Hz) with ONE held arm pose per line.
   No per-word nods and no gesture every few words. Breathing is half amplitude, and off in MCU. Blinks are fine.
6. **When a character stops, the legs come together** (idle). Nobody glides with a frozen stride. Root motion always plays a walk
   or idle on the legs.
7. **Props are welded to the hand** at the `Grip` on every frame. A prop never floats beside a hand. Head props sit on head
   attachments (stethoscope ear span ≥ 0.55 u, never through the face).
8. **Contact touches; it does not pass through.** Hugs: arms straight forward at shoulder height, a 0.25 s approach, then a
   ~1.1 s dead hold, shot 3/4 from high. Push: 0.13 s contact, then a 0.27 s linear flight with T arms, then a hard cut. No
   forearm through a head, no hand inside a chest. A kneel must actually kneel.
9. **Rest poses read in silhouette.** Sitting or slumped: arms down and in the lap, never held out. Walking: arms hang flush.
10. **Faces swap in 1 frame on the beat word**, and every character in frame has the right emotion (listeners included).
11. Crowd cheers pump with a 0.5 s period. Crowd walks use the Roblox speeds.
12. Run `node src/lint_anim.js` on every act (cadence, head-torso yaw, overshoot, sliding, prop distance, interpenetration). It must
    be green. Then check the action moments by eye on 15 fps strips at 540x960 against `anim_diag/ref`.

### 12.3 Models and look (MUST)
1. **Build with `src/models/kit_v3.py` only.** Roblox parts: blocks, wedges, cylinders (≥ 24 segments), tubes (≥ 16 sides, capped)
   and spheres, flat-shaded with sharp edges; bevel 0 or 1-2 flat segments. No blobs, icospheres, noise displacement or Bezier
   "organic" sweeps. Many small rectangular parts in the right places (balusters, railings, trims), like a Studio build.
2. **SmoothPlastic:** opaque, rough 0.3-0.6, **metal 0 always**. Gold = `#FFC93C`, silver = `#C8CDD3`. A small saturated palette
   per set. Glass is opaque dark tint (`#2E3A48`, rough 0.1). No alpha blending except one `Card*` (depthWrite on, no inner faces).
3. **Big surfaces get crisp Roblox materials** from the kit library (WoodPlanks, Brick, Cobblestone, Concrete, Asphalt, Slate,
   DiamondPlate, Fabric, Grass, Sand) at ≥ 64 px/stud, box-UV at stud multiples. Props stay flat colour. **No procedural grunge,
   no patchwork, no blotchy rust.**
4. **Never flush-coplanar.** Decals and inlays +2 mm proud, abutting parts overlap ≥ 2 mm, ground-resting parts lifted 1 mm.
   Backface culling on; double-sided only for `Card*`/`Leaf*`/`Cloth*`. Cloth and clothesline garments are thin boxes, not planes.
5. **Every part attaches to something** (no floating parts unless named `Float*`). Beams and glows go in `Beam*`/`Glow*` nodes
   (no shadow, not counted in size).
6. **Size against the R6:** H = 2.28 u with hair, head ≈ 0.5 u wide, 1 stud = 0.407 u. Hand props have a `Grip` empty. Put every
   new model in the EXPECT table.
7. **The right object, at a glance.** Use the standard silhouette (a limo is a long box car, a stethoscope is a black Y-tube with
   a silver disc, a padlock is a chunky box with a shackle). The model must read as the thing in under 1 s from all 4 angles at
   270x480 on its QA sheet. If it does not, it is rebuilt or cut from the shot.
8. **Signs and letters:** the text fits inside its frame with a margin, and is spelled right (read it on the sheet).
9. **Placement:** nothing intersects heads or bodies (trees, beds, rails). Bed rails and IV poles stay outside the blanket; actors
   stay out of furniture footprints.
10. **Gate:** `node src/model_qa.js --gate --look assets/<name>.glb` must print PASS, and a person (or agent) must look at the
    sheet before the model is used. Polycount < 250k per set, < 20k per hand prop.
11. **Lighting is one Future-style preset per location** and is not animated within a scene: low sun (15-35°), soft crisp shadows,
    hemisphere fill 0.35-0.5, a low environment sheen, haze from the sky colour, saturated grade. Night = navy ambient with warm lamp
    pools. Beams and emissive parts never cast shadows.

---

## 14. World look rules (added after the world-look study of the 5 inspirations; detail, numbers and pictures in `LOOK_WORLD.md` and `docs/look_world/`)

Measured on every 0.5 s frame of v1-v4, the 115 stills of #5 and golden_ticket (GT). [M] measured, [O] observed, [I] inferred.

**What the study found [M]:** GT blacks are grey (darkest 1%: GT day 17-24, references 0-4). GT has few vivid pixels (S > 0.5 and
V > 120: GT 3-9%, references 14-34% in day, gold and interior scenes) at the same mean saturation, so the palette is the problem,
not the grade. GT day edge energy is half the references' (4.2-4.4 vs 8-9). GT poor-side day median luma is 56 (reference days
105-152); GT rich side has 21% of pixels above 215 (references 2-10%). GT night is 85% one blue with a grey-blue sky (70,78,97);
v2's night is navy (6,14,26) with 22% yellow from windows and lamps.

1. **True black.** Darkest 1% of the frame <= 6 in clear scenes, <= 12 in fog. `lift` = `[0,0,0]` in every look.
2. **Two hue families per scene** (one warm, one cool), each >= 15% of the hue weight.
3. **Vivid accents come from part colours**: 10-30% by day and indoors, 1-8% at night. Roofs, hulls, bunting, doors, clothes.
4. **Day median luma 105-150.** A day set with p50 under 95 gets lighter base colours, not more exposure.
5. **Whites reach 215-240 on <= 10% of the frame.** The sky is never white.
6. **Big surfaces: one crisp kit material at stud scale. Everything else flat colour.** No studs, grunge, stains, puddles, noise.
7. **Sky is flat and graphic:** a plain colour or 2-stop gradient, blocky clouds or none, flat cut-out hills, a hard white moon
   disc, hard star dots. No airbrushed clouds, no bokeh.
8. **No lens vignette by day** (reference corners / centre 0.93-1.08). Night darkness comes from light falloff; `vig.a` <= 0.15.
9. **No whole-frame wash:** soft-light `tone` <= 0.06 alpha; never tint the frame for an alarm or a mood. Use a visible lamp.
10. **Bloom only on emitters** (lamp glass, torch, moon, a glowing doorway). White clothes and sky do not glow.
11. **Fog only when the story has fog**, one flat colour equal to the sky, starting close. Clear scenes are sharp to the back row.
12. **Crisp dark sun shadows**, sun 35-55 degrees up by day, low only at sunset; strong ambient so shaded parts keep their colour.
13. **Sets are small and closed:** one ground material, 3-8 big props in frame, a back row of house fronts or flat hills.
    Doors 1.3-1.5 character heights, toy houses 2 (wall) / 3 (ridge), lamp posts 2-2.5, hand props oversized 1.5-2x. [O]
14. **Effects are parts:** a beam is a hard translucent cone plus a ground ellipse; a lamp is a yellow emissive box; a creature
    is a dark smooth shape with one bright feature (cream claws or teeth, white eyes), shown at low contrast first.
15. **Water is not in any reference [I]:** use one flat plane in one colour (grey day `#2E4A5C`, night `#0A1522`), a few thin
    white box strips as foam, no wave mesh, no reflections.
16. **Acceptance:** each scene's frames land inside its target row in `LOOK_WORLD.md` section 5.3; suggested (not yet rendered)
    `looks.js` values per scene are in section 5.4.

## 13. Character look rules (added after the character and face review; detail and pictures in `LOOK_CHARS.md`, `look_chars/`)

1. **Bodies**: plain R6 blocks and the classic round head for everyone. Clothes are flat drawn textures, 2 colours and at
   most one pattern. No layered 3D pieces wider than the arm.
2. **Hero**: the most saturated, highest-contrast figure in every frame, in one colour nobody else wears (Daniel: blue hoodie,
   black trousers, round wire glasses from the `dn_*` faces). He never changes clothes.
3. **Eyes always visible**: hair sits above the eye line like a cap. An avatar whose hair covers the eyes is not cast
   (`look_chars/heads_all_avatars.jpg`).
4. **One face style**: black marker on skin. Solid oval eyes 0.09 W x 0.16 H at 0.39 down the head, one-stroke mouth at 0.70
   down, stroke 0.04 W. Only red (open mouth), white (scared eyes, scream) and cyan (tears) are added. No teeth, no googly
   eyes, no gradients. Use `faces/*.png` as redrawn by `src/faces/gen_faces_ref.py`; never `*_old.png`.
5. **Expression = a whole-face swap in one frame on the word**, 3 to 6 faces per character per video (table in
   `LOOK_CHARS.md` 4.1). Fear is white eyes plus the tall white mouth. Crying is fat cyan streaks.
6. **Age = uniform scale**: adults 1.0, hero 0.80, little kid 0.70.
7. **Skin**: light cream `#f1dcc0` for the family, flat. A few tan and brown extras.
8. **Crowd**: at least 70% tan, brown, olive, grey or navy; natural hair colours; never the hero's colour.
9. **Villains are creatures or things, not grinning people.** A bad adult is stern (`c_stern`), angry or smug.
