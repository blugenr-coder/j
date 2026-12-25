# #17 "Silent After Dark" shot list

- **Runnable:** `web/test/sl17.js` (`TEST=sl17`). It replaces `T.SUB[i]` and `T.SHOTS[i]` for all 36 lines. Every shot, cut and beat is
  keyed `W(line,'word')` against `build/timing.json` (Piper placeholder: 36 lines, 130.82 s). There are no absolute seconds, so a re-timed voice
  keeps working. Re-render the stills with
  `OUT=<dir> FRAC=0.5 node /tmp/claude-0/s/949951425115/scratchpad/s17hark/shotlist/shots17.js` (one chromium, 540x960), or
  `STILLS=<dir> SHOTS=<lines> FRAC=0.5 TEST=sl17 node src/render.js stills 540 960`.
- **Format reference:** `docs/shotlist_15_ref.md`. The story is `stories/r12/s17` (the words are unchanged), and staging follows `docs/STAGING.md`.
- **Acts:** act1 = L0-L11 (0.00-47.07), act2 = L12-L23 (47.24-87.54), act3 = L24-L35 (87.83-130.82).
- **Totals (final run `final/`):**
  - 65 shots, median 1.91 s, mean 2.03 s, shortest 0.80 s (S54, the "I let go" snap).
  - 15 crash-ins and 15 shakes (see section 5).
  - Page errors 0. Still luma min 67.2 (S33); every shot is >= 65.

## 1. Global rules

### 1.1 Camera (#15 + #13 grammar)
- **fov and movement:** fov 85. The camera is never still: every sub-shot has an eased drift.
  - `D0`/`DF`/`DD` are bounded "wander" drifts for close and medium lenses.
  - `DS` is for far-look street lenses: mostly yaw, almost no crane, so the look point 15-30 m away cannot swing the lens into the road.
  - The install loop also clamps the lens to ground + 0.35 m after `cam()`.
- **Cuts:** on sentence starts only. Cut words use the line's n-th occurrence ('her#2', 'the#1', 'three#1'). The gap before a line's first word
  stays with the previous segment, and is staged and lensed by the line that owns that tag. This fixed the L12 "five" lens looking into a
  house wall.
- **Crash-ins:** on peak words, `B.crashIn(word, k, {lead})` (list in section 5). Pushes on "seven", "turned", "gulped", "purple", "mask",
  "pressed", "deeper" and "lid".
- **Hook:** frame 0 is mid-action. The Hark is already mid-hop over the church nave toward the lens, and the lens is already pushing in
  (see section 3).
- **Framing:**
  - Eyes in the top 30-45 % of the frame. Named faces fill 15-35 % of it (S25, S28, S46, S52 are the close exceptions on purpose: cheeks,
    mask, glasses, idea).
  - Zoomed out the rest of the time: characters plus the roofs/street readable.

### 1.2 Continuity (hard rules)
- **No UI except the one-word caption.** No "hic" pops, roof counter, titles or timers. The countdown is told only by the voice, the THUMP
  and the Hark physically on a nearer roof. In-world signs (bakery sign, no-crunch sign, bus-stop sign) are fine.
- **Glasses and faces:** Daniel's glasses are always on (S46 has the fingers brushing the lenses, and they stay on). Faces are always upright.
- **Physical contact:** feet on floors and roofs (`SET.gy` / `groundFeet`). The Hark lands squashed (1.8 s settle) and never hovers except
  mid-hop. Nobody passes through anything.
- **Mia's position:**
  - Line 25: on Daniel's back (piggyRun with the hand over her mouth). The `frontCarry` version clashes, so it is not used.
  - L26: she slides off at the rim.
  - L27-L28: she stands at the well rim (`MIAW` st(34.75,0,0.0)), with Daniel behind her (`DANW` st(35.55,0,0.55)).
- **Countdown positions:** the spoken number is the roof the Hark lands on (`harkList()` in sl17.js). The roof keys are `SET.ROOFS`, x in the
  street frame:

| beat (word) | roof key | x (street) | where |
|---|---|---|---|
| L0-L4 (before the count) | 7, back of the nave | -64 | church, far end of the street |
| L5 "THUMP" -> "Seven roofs" | 7, front edge (shift 4.0) | -64 | church front, facing us |
| L12 "Six" / "five" | 6 / 5 | -51 / -42.5 | north row |
| L14 "Four" | 4 | -34 | north row (bakery block) |
| L16 "Three" / "Two" / "One" | 3 / 2 / 1 | -25.5 / -17 / -8.5 | 1 = next door |
| L17 (ear to their chimney) | 1 | -8.5 | ear pressed to the next-door chimney |
| L18 "Thump! Our roof." | 0 | 0 | ours: the dust falls in the bedroom |
| L21 "Hop!" / "Hop!" | E1 / E2 | 8.5 / 17 | over our heads, east |
| L23 "landed" | bus | 24.5 | bus stop roof, right above us |
| L26 "landed" | well | 35 | the well's tiny roof |

  Each hop is physically nearer to the lens of its own shot: the lenses step east with the roofs.

### 1.3 Crowds
- **L6 S12/S13:** the sign-language pair and the tiptoeing family, all in socks.
- **L34 S63:** five townsfolk out after dark in shoes, on the sidewalk in front of our row.
- **The street is otherwise empty at night:** that is the point.

### 1.4 Sound (documented, not built)
- **Voice:** music sits flat about 10 dB under the voice. Every cut gets a soft thump (dropped where a THUMP SFX lands on the cut).
- **Hics:** a small dry "hic" on every spoken Hic (L4, L14, L18, L21 x2) and on the unspoken hiccups (L12 "hiccuped", L13 "burst", L29 "one
  last time").
- **THUMP on every landing:**
  - Distance-scaled: far and dull on 7-4, louder and heavier on 3-1, ceiling creak + dust on 0.
  - Light taps on E1/E2, a metal bang on the bus roof, a wood creak on the well roof.
- **Story SFX:**
  - Mailman sneeze (L1).
  - Glass slip, foot-catch thud and SMASH (L11-L12).
  - Mask rubber squeak (L15).
  - Giggle x3 (L16).
  - Arm scrape down the chimney flue (L19), pillow pats (L20), window creak (L20).
  - Trash-can CRASH + cat yowl (L22), finger brush on glasses (L24).
  - Lid "Squeak!" (L26).
- **Well echo (L30):** the hiccup repeated 100x, each one lower and further (pitch-down + reverb tail ~3 s). The Hark's hiccup echoes back up
  under L35 ("the hark has the hiccups") with the lid hopping.
- **Slam (L32):** lid slam + screw ratchet.

### 1.5 Looks (defined in `sl17.js` / `world17.js`)
- `knight` (blue night street, lamps lit, moon), `kroom` (bedroom / kitchen night interior), `kdusk` (L8 sunset), `kday` / `kdayfb` (L9 day
  flashback, L6-L7 town rules), `kflash` (L1/L2 flashback night), `kmorn` (L1 socks morning).
- Every frame has luma >= 65. Dark corners are opened with the lamp-lit sidewalk in frame rather than with a lift.

## 2. The shots
The columns are: shot, cut word (time), length, still luma at 50 %, lens / content, beats.

### ACT 1 (L0-L11)

#### L0 · 0.14-4.41 (4.27) · "In this town, if you make a sound after dark, the thing on the roofs finds you."
- **Understand:** the rule and the monster in one go.
- **Set/look:** street, knight.
- **On screen:** the church at the end of the row, the Hark mid-hop over the nave.
- **Shots:**
  - S01 @0 (0.00), 2.96 s, luma 85. Low road lens st(-33,1.8,0.8) looking up the row to the church. Push on "sound".
  - S02 'the' (2.96), 1.86 s, luma 73. Closer on the church roof and the Hark. Crash-in on "finds".
- **Sound:** night ambience, a far THUMP under "finds".

#### L1 · 4.79-8.49 · "The mailman sneezed once. Next morning, all that was left were his socks."
- **Shots:**
  - S03 @0, 1.54 s, luma 123. kflash. The mailman on his porch (MailPorch x-46.5), facing the lens. Crash-in + shake on "sneezed".
  - S04 'next', 2.74 s, luma 90. kmorn. The cap and socks pile on the porch (`SET.mailPile`), push.
- **Sound:** sneeze, then morning birds.

#### L2 · 9.07-13.92 · "It's called the Hark. No face, one giant ear, and arms that reach down chimneys."
- **Shots:**
  - S05 @0, 1.21 s, luma 74. The Hark full on the church roof. Crane on "hark".
  - S06 'no', 2.06 s, luma 75. The spire and the ear. Push on "ear" (a gentle push, not a crash, so the ear stays whole in frame).
  - S07 'and', 1.97 s, luma 84. kflash. The Hark at roof 4 reaching an arm down the roof-3 chimney.

#### L3 + L4a · 14.30-17.24 · "I'm Daniel, and tonight, my little sister Mia got the hiccups." / "Hic!"
- **Shots:** S08 @0 (14.33), 3.70 s, luma 89. kroom. A bedroom two-shot: Daniel waves, Mia in pajamas. Push on "mia", crash-in on "Hic"
  (the L4 'dan' cont).
- **Sound:** the first hic.

#### L4 · 17.62-20.51 · "On the church roof, the giant ear turned toward us."
- **Shots:** S09 'on' (18.04), 2.79 s, luma 81. Street. The church far down the row, the Hark at the back of the nave (roof 7). The ear
  turns on "turned" (push).

#### L5 · 20.80-24.63 · "Every sound, it jumps one roof closer. THUMP! Seven roofs."
- **Shots:**
  - S10 @0, 2.44 s, luma 76. Rule shot: the lens under our porch looking west at the church.
  - S11 'thump', 1.86 s, luma 75. The Hark lands on the church front edge (stance 7 shift 4.0). Shake on "thump", push on "seven".
- **Sound:** THUMP 1 (far, dull).

#### L6 · 25.11-28.07 · "We talk in sign language. Nobody wears shoes, only socks."
- **Shots:**
  - S12 @0, 1.21 s, luma 100. kday. Two neighbours signing (signTalk).
  - S13 'nobody', 1.92 s, luma 89. The family tiptoeing in socks. Push on "socks".

#### L7 · 28.24-31.54 · "The bakery only sells soft bread. Crunchy toast is illegal."
- **Shots:**
  - S14 @0, 2.27 s, luma 105. The SOFT BREAD ONLY stall. Push on "bread".
  - S15 'crunchy', 1.32 s, luma 131. The no-crunch sign on the bakery door. Crash-in on "illegal".

#### L8 · 31.83-34.88 · "And every sunset, dad screws an iron lid onto the old well." (THE PLANT)
- **Shots:** S16 @0, 3.22 s, luma 85. kdusk (sunset on). Lens st(31.0,2.0,-3.8): Dad cranks the iron lid on.
  - The **well's tiny roof is whole in frame** (both posts, the ridge, the shingles).
  - The **lid and its crank are in the centre**.
  - The lantern is on the right post.
- **Sound:** a metal screw ratchet.

#### L9 · 35.05-38.73 · "Because the well talks back. Say one word, it says it a hundred times."
- **Shots:**
  - S17 @0, 1.48 s, luma 83. kdayfb. Daniel leans over the open well, Dad beside him.
  - S18 'say', 2.77 s, luma 100. Dad slaps the lid shut. The lid and the tiny roof are both readable again (second plant). Crash-in + shake
    on "it".
- **Sound:** Daniel's "hi" echoing x100 (the rule the payoff uses).

#### L10 · 39.30-43.18 · "Mom says only a really big scare cures hiccups. First, I tried water."
- **Shots:**
  - S19 @0, 2.77 s, luma 86. Kitchen, Mom with her arms out at the front door. Crash-in on "scare".
  - S20 'first', 1.98 s, luma 112. Kitchen: Daniel hands Mia the glass. Push on "gulped" (the L11 cont).

#### L11 · 43.35-47.07 · "Mia gulped. The glass slipped. I caught it on my foot, one inch from the floor."
- **Shots:** S21 'the', 3.18 s, luma 103. Low kitchen-floor lens: the glass slips, Daniel's foot catches it (`SET.kitchen.glass`,
  `footCatch`). Crash-in on "caught".

### ACT 2 (L12-L23)

#### L12 · 47.24-51.15 · "Then she hiccuped. It flew off my foot. Smash! Six, five."
- **Shots:**
  - S22 @0, 2.68 s, luma 128. The glass flips off the foot and smashes. Crash-in + shake on "smash".
  - S23 'six', 1.61 s, luma 76. Street from our lamp. The Hark hops 7->6 on "Six" and 6->5 on "five" (shake on "five"), visibly nearer
    and bigger.
- **Sound:** SMASH, THUMP x2 (louder).

#### L13 · 51.53-54.30 · "I made her hold her breath. Her cheeks went red, then purple."
- **Shots:**
  - S24 @0, 1.16 s, luma 91. A bedroom two-shot, Mia puffs (holdBreath).
  - S25 'her#2', 1.78 s, luma 118. Mia's face close. The tint goes red, then purple. Push on "purple".

#### L14 · 54.48-56.52 · "Then it burst out of her. Hic! Four. So"
- **Shots:**
  - S26 @0, 1.51 s, luma 90. The burst. Crash-in + shake on "Hic".
  - S27 'four', 0.92 s, luma 78. Street: the Hark on roof 4 (bakery block).
- **Sound:** hic, THUMP.

#### L15 · 56.91-60.51 · "So I tried mom's cure. Dad's gorilla mask. I jumped out of the closet."
- **Shots:**
  - S28 @0, 2.64 s, luma 82. Daniel in the gorilla mask, close. Push on "mask".
  - S29 'i', 1.14 s, luma 91. He jumps out of the closet (maskJump). Crash-in on "jumped".

#### L16 · 60.69-64.89 · "Mia didn't scream. She giggled. Three times. Three. Two. One."
- **Shots:**
  - S30 @0, 2.72 s, luma 90. Mia giggles at the mask. Push on "giggled".
  - S31 'three#1', 1.87 s, luma 79. A low street lens st(-2.0,1.7,0.6) with lamp light on the road. The Hark hops 3 -> 2 -> 1 (next
    door), each roof nearer. Shake on "one".
- **Sound:** giggle x3, THUMP x3 (the third heavy).

#### L17 · 65.28-68.18 · "Now it was on the roof next door. Its ear pressed to their chimney."
- **Shots:**
  - S32 @0, 1.49 s, luma 72. POV from our roof (st(-0.6,5.0,-7.6)) across to the Hark on roof 1.
  - S33 'its', 1.89 s, luma 67. The ear pressed to the next-door chimney (`H.earTo`). Push on "pressed".

#### L18 · 68.66-70.35 · "Hic! Thump! Our roof."
- **Shots:**
  - S34 @0, 1.01 s, luma 91. Bedroom. Crash-in on "Hic". Shake + 22-degree tilt on "Thump". Ceiling dust (`SET.ceilingDust`).
  - S35 'our', 1.26 s, luma 81. Street: the Hark squashed on our roof (0).
- **Sound:** hic, THUMP (closest, a ceiling creak).

#### L19 · 70.92-75.07 · "A long black arm slid down our chimney. Into our bedroom, feeling for Mia."
- **Shots:**
  - S36 @0, 2.28 s, luma 83. The Hark reaching down our chimney (`reachChimney`).
  - S37 'into', 2.24 s, luma 90. Bedroom: the arm out of the fireplace across the floor toward Mia's bed (`roomArm`). Daniel is moved
    clear of the lens.
- **Sound:** a scrape in the flue.

#### L20 · 75.45-78.56 · "Its fingers patted her pillow. I grabbed Mia and climbed out the window."
- **Shots:**
  - S38 @0, 1.40 s, luma 96. The fingers patting the pillow (`pillowPat`). Mia is out of bed at the left edge.
  - S39 'i', 2.10 s, luma 149. Outside on the porch roof: Daniel climbs out the window with Mia (`climbOut` rider).

#### L21 · 78.94-82.25 · "Hic! Hop! Hic! Hop! Roof by roof, over our heads."
- **Shots:**
  - S40 @0, 1.78 s, luma 79. The kids run east on the sidewalk, the Hark hopping 0 -> E1 -> E2 above them (shakes on "hop" and "hop#1").
  - S41 'roof', 1.70 s, luma 86. A low lens (out of the parked car now): the Hark passing over their heads.
- **Sound:** hic, tap, hic, tap.

#### L22 · 82.42-84.63 · "Then a cat knocked over a trash can. Crash!"
- **Shots:** S42 @0, 2.59 s, luma 118. The cat and the trash can on the south kerb (`SET.trashCrash`). Crash-in + shake on "crash".
- **Sound:** CRASH, cat yowl.

#### L23 · 85.01-87.54 · "The hark landed on the bus stop roof. Right above us."
- **Shots:**
  - S43 @0, 1.91 s, luma 79. The Hark lands on the bus stop. Shake on "landed".
  - S44 'right', 0.91 s, luma 77. Under the bus-stop roof: the kids below, the ear right above.
- **Sound:** a metal bang.

### ACT 3 (L24-L35)

#### L24 · 87.83-91.63 · "Its arms swept the sidewalk. Fingers brushed my glasses. I didn't breathe."
- **Shots:**
  - S45 @0, 1.63 s, luma 95. The arms sweep the sidewalk (`H.sweep`).
  - S46 'fingers', 2.74 s, luma 128. Daniel close. A fingertip brushes the glasses (they stay on). Crash-in on "glasses".

#### L25 · 92.20-94.70 · "I clamped my hand over Mia's mouth and ran for the old well."
- **Shots:** S47 @0, 2.68 s, luma 82. `piggyRun` (mouth:true): Mia on his back, his hand over her mouth, running for the well. The Hark
  behind them. Push on "ran".

#### L26 · 94.88-98.45 · "I unscrewed the lid. Squeak! The hark landed on the well's tiny roof."
- **Shots:**
  - S48 @0, 1.71 s, luma 102. Daniel cranks the lid open, Mia at the rim beside him (screw-up [unscrewed-0.1 .. squeak+0.2]).
  - S49 'the#1', 2.03 s, luma 74. Wide: the Hark lands on the well's tiny roof, the same roof we were shown in L8. Shake on "landed".
- **Sound:** "Squeak!", a wood creak.

#### L27 · 98.62-101.45 · "Its giant ear came down. Right in front of Mia's face."
- **Shots:**
  - S50 @0, 1.50 s, luma 79. The ear coming down past the well roof (`earDown`). Push on "down".
  - S51 'right', 1.80 s, luma 130. A three-quarter front lens from the well side: Mia's face with the ear above her.

#### L28 · 101.92-105.43 · "It always goes to the sound. So what if the sound is at the bottom of a well?"
- **Shots:**
  - S52 @0, 1.64 s, luma 115. Daniel's face, the idea (`faceL`).
  - S53 'so', 2.53 s, luma 93. Over Daniel's shoulder into the open shaft. Push on "bottom".

#### L29 · 106.09-109.46 · "I let go. Mia hiccuped one last time. Straight down the well."
- **Shots:**
  - S54 @0, 0.80 s, luma 107. His hand comes off her mouth (`mouthCover`, then `leanOver`).
  - S55 'mia', 2.74 s, luma 91. From inside the shaft looking up: Mia leaning over the rim, hiccuping down.
- **Sound:** one hic, dry.

#### L30 · 109.63-113.08 · "And the well hiccuped back. A hundred times. Each one deeper down."
- **Shots:**
  - S56 @0, 1.25 s, luma 75. The ear snaps toward the shaft (twitch on each echo).
  - S57 'a', 2.58 s, luma 98. The ear dips over the rim. Push on "deeper".
- **Sound:** hic echo x100, falling.

#### L31 · 113.46-116.98 · "So the hark went deeper. Arm first, then its ear, then all of it."
- **Shots:**
  - S58 @0, 2.05 s, luma 78. The Hark folds down the shaft (`H.dive`): arm first.
  - S59 'then', 1.85 s, luma 94. Ear, then all of it. Crane -12 on "all".

#### L32 · 117.36-119.00 · "I slammed the lid and screwed it tight."
- **Shots:** S60 @0, 2.11 s, luma 124. Daniel slams the lid (slam at W32 slammed) and cranks it tight. Crash-in + shake on "slammed".
- **Sound:** SLAM, ratchet.

#### L33 · 119.48-122.81 · "Mia's hiccups? Gone. Mom was right about the really big scare."
- **Shots:**
  - S61 @0, 1.73 s, luma 89. The kids at the shut well. Mia's relief on "Gone".
  - S62 'mom', 2.18 s, luma 91. Mia signs "scared", Daniel happy.

#### L34 · 123.38-125.87 · "Now, in this town, you can make a sound after dark."
- **Shots:** S63 @0, 2.87 s, luma 94. Five townsfolk out at night in shoes, talking under the lamp.

#### L35 · 126.25-130.82 · "Just don't open the well. Because down there, at night, the hark has the hiccups." (THE PAYOFF)
- **Shots:**
  - S64 @0, 1.27 s, luma 93. Wide: the well alone in the square, lid screwed on, the tiny roof empty.
  - S65 'because', 4.24 s, luma 97. Push on "lid": the lid hops on each muffled hic from below (`lidHops`). The lid and the tiny roof read
    exactly as in L8.
- **Sound:** a muffled giant hic under the lid, echoing.

## 3. The hook (L0, 0.00-4.82)
At frame 0 the Hark is already mid-hop over the church nave and the lens is already pushing up the dark row toward it. The caption says
"in", and the church, the roofs, the lamps and the Hark are all readable in S01. S02 crashes in on "finds". The first 4.8 s therefore carry
the setting, the monster and the rule without a single still frame.

## 4. Stills (one 540x960 per shot, at 50 % of the shot)
- **Final stills:** `/tmp/claude-0/s/949951425115/scratchpad/s17hark/shotlist/final/S01_50.jpg` ... `S65_50.jpg`, timing in
  `final/segs.json`.
- **Contact sheets:** `/tmp/claude-0/s/949951425115/scratchpad/s17hark/shotlist/final_1-33.jpg` and `final_34-65.jpg`. 10/50/90 % sheets
  from the previous round are in `r4_a.jpg`, `r4_b.jpg` and `r4_c.jpg`.
- **Tools:** `shots17.js` (`OUT=<dir> SEGS=.. FRAC=..`), `sheet.py <dir>` (luma table), `sheet3.py` (10/50/90 % sheet) and `camlog.js`
  (lens log), all in the same scratch dir.
- **Lowest lumas:** S33 67, S32 72, S02 73, S05 74, S49 74. All >= 65. The 10/50/90 % check is also >= 65 everywhere except the S06 tail
  (62, the spire filling the frame at the end of the ear push; S06 was softened from a crash to a push for this).

## 5. Beats and known gaps
- **Crash-ins (15):** finds, sneezed, hic (L4), illegal, it (L9), scare, caught, smash, hic (L14), jumped, hic (L18), crash, glasses,
  slammed, and the pushes noted per shot. "THUMP" is a shake + tilt rather than a crash.
- **Shakes:** 15 authored. The engine warns "the reference has exactly one". If the #13 one-shake rule is strict, keep the L18 THUMP and
  turn the rest into pushes.
- **Median shot length is 1.91 s,** under the 2-2.3 s target. The voice is fast. The next merges would be L14 'four' into 'burst', and L23
  'above' into 'bus'.
- **Weak but passing shots:**
  - S04: the socks read mostly as a cap pile.
  - S25: Mia's purple is mild.
  - S38: Mia is at the frame edge.
  - S51: Mia's head is partly under the ear lobe.
  - S53 and S54: these are over-the-shoulder, so the faces are not seen.
  - S57: the ear fills the right half.
- **Not built here:**
  - Sounds are documented only.
  - No 360x640 clips were made of this list (stills only).
