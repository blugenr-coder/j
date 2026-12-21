# QA_STORY - s8 "Mia's Guards", first-time-viewer story read

Pass date: 2026-12-21. Line numbers are 0-based, as in lines.json, timing.json and docs/QA_LOOK.md. SCRIPT.md counts from 1, so
line 10 here is SCRIPT #11. Acts: act1 = lines 0-13, act2 = 14-27, act3 = 28-41.

The narration is still the Piper placeholder (build/voice.wav + build/timing.json). Every cut and motion below is line- or
word-relative. **No final 1080x1920 30 fps render was made, and no audio was listened to.**

## Method

- **Page:** the normal engine page (src/page.js, the same scene code as the final render), driven by a scratch copy of the
  look-QA shoot tool (`/tmp/claude-0/s/949951425115/scratchpad/s8/qs/shoot.js`; `PRE` hook to try camera specs live).
- **Stills:** 15 / 50 / 85 % of all 42 lines (126 stills), before (r0) and after (r1) the fixes. They are laid out in contact
  sheets of 6 lines, each cell labelled with the line text, the word being spoken at that instant, the sub-shot and the head
  sizes. Sheets: `qa_story/before_s_00..06.jpg`, `qa_story/after_s_00..06.jpg`.
- **Strips** at 5 fps, read with the words, of the key beats (`qa_story/strip_A_*`, `strip_B_*`, before the fixes):
  - 0, 1, 2 (the rule), 4 (three seconds), 5, 6 (pizza boxes), 7 ("trip over everything")
  - 10 (the promise / crossed fingers), 11 (the guards path, plant), 13 ("every two steps"), 14 (duck, everything thrown
    on her bed), 16 (sunset, both on their beds, the floor goes black), 19 (bed by the door)
  - 25 (throwing his stuff), 26 (the jumps), 28 (stuck halfway), 29 (the last shoe, 1... 2...), 31, 32 (each throw and jump),
    33, 34 (the bear lands short and sinks), 35 (the biggest jump), 36 (crash), 38 (the twist), 39, 41 (last line)
- **Dense strips:** 15 fps of line 26 (`qa_story/jumps_26.jpg`) and 10 fps of 32, to count the jumps and see where each item
  lands. 10 fps before/after grids of every line I changed: `qa_story/before_|after_10, 25, 32.jpg`.
- I also looked at several frames at full size (540x960, line 10 at 1080x1920) where the sheet was too small.
- **Checks after every reload:** page errors, the cues.js boot report, and head sizes with `heads.py`.

## What did not read, and the fixes

Each fix is a minimal edit in the act file that owns the shot, marked `QA_STORY` in the code. No fov was changed, PULL stays 1,
and no shared engine code was touched.

| line | did not read on one watch (before) | fix | file |
|---|---|---|---|
| **10** "I promised. With my fingers crossed." (the clue paid off by 41 "No crossed fingers.") | In 10b, from behind him, the HandCrossed overlay was huge (scale 0.75, as long as his arm) and hung about 0.35 u off his arm block. It showed as a loose blob cut by the right edge, so the crossed fingers did not read. The payoff hand in 41 reads, so the mirror fell flat. | The crossed hand is scale 0.6 and moved to just under the end of his arm block. The 10b look is 0.2 lower (L y 0.95 -> 0.75, the same camera position), so the hand sits above the caption. Now: Mia smiling at the left, his back, and the crossed fingers clear against his dark trousers on "fingers" / "crossed". Head is 17.8-18.4 % (the back of his head), as before. | act1.js shot 10, sub 10b |
| **25** "...out the door. Pillow. Backpack. Two shoes." | 25b was an OTS from inside his room. His bed foot hid the pillow's landing spot, so on "Pillow." the only thing to see was the red backpack in the air, which reads as the pillow. On "Backpack." the shoe was in the air. | 25b is now high from the hall back to his door (P 11.0, 3.6, 1.5 -> L 4.0, 0.45, 0, fov 40 as before). He throws from his doorway. The pillow is on the water on "Pillow.", the backpack lands on "Backpack.", and both shoes land on "Two shoes." It is the same line of four that 26 jumps across. Daniel is 7.4-7.6 % here (a wide of the line). His face is at 19 % in 25a just before. | act2.js sub 25b |
| **32** "Bunny. Jump. Frog. Jump." | 32b was low by the frog. His head was cut by the top, and his legs were a black block coming down over the frog, so the second jump did not read. | 32b is from Mia's end of the hall on the window side (P 15.9, 2.6, 1.7 -> L 11.0, 1.5, 0, fov 40 as before). In one frame: the duck behind, him landing on the bunny, the frog plopping down one jump ahead, then him jumping. Whole body in frame, head 12-17 %. | act3.js sub 32b |

After the fixes the line 25 and 32 object cues still play: the cues.js boot report is unchanged (see Checks).

## Line-by-line read (after the fixes)

**Reads on one watch:** 0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28,
29, 30, 31, 32, 33, 34, 36, 37, 38, 39, 40, 41.

**The key visuals:**

- **The night floor.** It reads at once:
  - 0b: the living-room floor turns glossy black.
  - 1: a ring and bubbles, then still.
  - 3-4: floaters, and the robot's sneaker sinking with the black creeping up.
  - 6: the pizza boxes sinking behind the neighbour.
  - 16c, 20: the moonlit hall as a black mirror.
  - 25-35: items bobbing and dipping, rings, bubbles under a foot.
  - 41c: the black spreads under the finished line of guards.
- **The guards path.**
  - 11c: the plant. A high frame down the hall, about nine toys evenly spaced on the runner from his door to hers, Mia at
    the far end.
  - 13: he trips over a toy every couple of steps.
  - 38: the twist. The outlines light one by one door to door, all evenly spaced; then the ghost Daniel hops them.
  - 39: rings on the morning runner.
  - 41c: the ending.

**Counts and positions, checked against the words:**

- **4:** 1 / 2 / 3 come on "three / seconds / then". With Piper's fast read, the "1" is on screen only about 0.18 s.
- **25:** four items in a line toward the window: pillow 1.2, backpack 3.0, shoe 4.8, shoe 6.6. Each lands on its word (after
  the fix).
- **26:** the 15 fps strip shows exactly four hops, each landing on its word:
  - bed -> pillow on "Pillow."
  - pillow -> backpack on "Backpack."
  - backpack -> shoe on the first "Shoe."
  - shoe -> shoe on the second "Shoe."
- **27-29:** he is on the last shoe. In 28a he has turned round to his door side, and the shoe behind him (in his direction
  of travel) is going under in front of the lens. That agrees with "Behind me, everything sank". 29: the sneaker ECU, then
  "1...", "2...".
- **31:** the duck lands one jump in front of him, and he jumps on "Jump."
- **32:** the bunny lands on "Bunny." and he jumps on "Jump"; the frog lands ahead and he jumps again. 32c: from above, the
  rings on the duck, bunny and frog, evenly spaced, with the dotted arcs.
- **33:** the bear flops down short in front of him, inside one jump.
- **34:** from above, a long black gap (about two jumps) to her bed; then the bear sinking under him.
- **35-36:** one long jump onto her bed.
- No contradiction found between the words and the picture on counts or on which item lands where.

**Weak but readable.** Left as they are, because fixing them would mean redesigning the shot:

- **2:** "a family yanks their feet up" is not readable as a motion at this size; it reads as the parents sitting on the
  couch at sunset, then the kid on the chair. "TILL MORNING" rests on the words.
- **6b:** the neighbour asleep on the fridge is a top-down view and takes a beat to read. The light is warm, not clearly
  dawn.
- **7c:** the imagined "I'd sink on the first box". A pizza box under his feet sinks with rings. It reads, but nothing
  marks it as imagined.
- **16b:** "I was on my bed": he stands on his bed against the striped wall. The bed itself is mostly below the frame.
- **20b:** Mia crawling is small (6.8-10 %) at the far end of the long lens. 21a carries the beat right after.
- **33b:** the bear landing short is dim (the look QA added a cool key); it reads.
- **35** "Biggest jump of my life" does not fully read:
  - 35a is a side wide. He is small, and neither the gap nor her bed is in the frame.
  - 35b flies him at the lens from her bed.
  - The jump reads, but "over the long black gap" rests on 34a.
- **36:** the first 0.2 s show him upright above the bed end, behind Mia, just before the crash flash. Then he is sprawled on
  the bed and comes up dazed. The crash reads.
- **41** "Mia hooks his pinky" is not shown. The open hand insert and the ending wide carry "No crossed fingers".

## Checks

- **Head sizes:** at FRAC 0.5 the main-face table is identical before and after this pass: median 14.4 %, min 4.2 %, max
  19.3 %, none over 20 %. None of the 0.5 samples fall in the changed sub-shots.
  - At 0.85 the median is 14.2 %. The changed shots:
    - 25b: Daniel 7.6 % (a wide of the line)
    - 32b: 12-17 %
    - 10b: 17.8-18.4 %, the same as before
  - No new close-up. fov, PULL (= 1) and the look are unchanged.
- **Daniel:** glasses and blue hoodie on every frame where his face shows, in the 126 after-stills.
- **Page errors:** 0 on every load.
- **cues.js boot report:** after = before = 5 of 95 object cues not placed (3:tv, 14:plush, 28:glug x2, 36:glug), the same
  list as docs/QA_LOOK.md. The plop cues of 25 and 32 are still placed (their objects are in frame).
- **node --check:** passes on act1.js, act2.js and act3.js.

## Not verified

- No final 1080x1920 30 fps single-process render in this pass. Motion was judged only from 5 / 10 / 15 fps strips; the
  lines without a strip were seen only at 15 / 50 / 85 %.
- No audio listening; cue placement only from the boot report.
- Every timing judgement is on the Piper placeholder. Its very fast reads will change with the real recording:
  - 4: the "1" shows for 0.18 s.
  - 25 and 26 are about 1.4 s each.
  - 32: the frog landing comes after the cut to 32c, so it is seen only from above.
  The shots are all word-relative, but these beats should be looked at again after the re-time.
- Nothing was committed. The edits are in act files written by other agents, each marked `QA_STORY`.

## R8-fix pass (2026-12-21, after the user's wip-still notes)

A first-time-viewer read of the **fixed cut** (after the sets / act1 / act2 / act3 / hunt fixes for the floating Daniel, the dark
shots, the fingers, Mia's duvet and model). The voice is now the user's own recording (build/timing.json, src 'user', 126.48 s);
line numbers stay 0-based.

**Method.** 15 / 50 / 85 % of all 42 lines (126 stills, 540x960, the normal engine page via `src/page.js`), labelled with the word
being spoken and the frame's mean luma. Sheets: `qa_story/r8fix_sheet_00..06.jpg` (taken before the last two act3 tweaks below;
those lines were re-shot). Word-labelled 4 fps strips of 5, 10, 18, 26, 28, 30, 33, 41 and 3 fps of 35-38. Scratch tools:
`/tmp/claude-0/s/949951425115/scratchpad/s8fix/story/{shoot.js,sheet.py,strip.py}`.

### What did not read, and the fixes (all in act3.js, marked `QA_STORY R8`)

| line | did not read (before) | fix | evidence |
|---|---|---|---|
| **28** "Behind me, everything sank." | S34 looked straight back down the line from (9.7, 0.95, 0.55): his body covered the pillow, backpack and first shoe, which sink in a row directly behind him. On "everything sank" nothing was seen sinking. | sub[28]: low from the +Z side (P 9.2, 1.95, 1.75 -> L 3.6, 0.45, -0.75, a small wander). He stands at the right on the last shoe; past his left the first shoe goes under on "sank", the pillow and backpack at his door before it. On "Halfway" a 0.7 s move back up the hall (P 11.6, 2.1, 0.9) to him alone on the last shoe. This replaces the pull-out, which would have put the lens through the +Z wall from the new start. | `qa_story/r8fix_before_28.jpg`, `r8fix_after_28.jpg` |
| **33** "Too heavy. It landed short." | The whip on "heavy" kept the landing spot (x 13, one step ahead of him) straight behind his back. On "landed short" only a brown corner showed at his hip. | sub[33]: from "Too" the lens flies 0.55 s along the -Z wall (z -1.55, clear of him) ahead of the bear and turns back (P 14.8, 2.9, -1.55 -> 12.4, 0.85, 0.2). The bear enters the frame and lands belly-up on the water at his feet with a ring, his terrified face above it. The push on "short" stays. A moon key near the landing (cool light at 13.2, 2.5, -0.9, 1.5) from "Too" + 0.3 s: that frame was luma 64, now 68.7. Mia heaving it reads on "Last, the big bear" before the move. | `r8fix_before_33.jpg`, `r8fix_after_33.jpg`, `r8fix_after_33_85.jpg` |
| **38** "Exactly one jump apart." (the twist) | Two problems. The top-down from 13.5 up made the guards specks, with the garden filling the sides. The three ceilings were hidden for the whole shot, so the low hops down the hall showed night sky over the walls (a set edge). | The top-down is now at 10.6 (P 6.1, 10.6, 0 -> 8.3, 0, 0). It still fits the hall door to door, the guards are about 1.5x bigger, and less garden shows. The x tilt is kept: straight down at 9.9 flipped the frame sideways. The ceilings are hidden only from "Exactly" + 0.28 s, just before the rising lens reaches them. Hiding them later put the lens through the pendant lamp and the ceiling, which gave a white frame. A sliver of sky shows for about 3 frames as the lens rises out of the house. | `r8fix_before_38.jpg`, `r8fix_after_38.jpg`, `r8fix_after_38_rise.jpg` |

### Line-by-line read (fixed cut)

- **Reads on one watch:** all 42 lines, with the notes below.
- **The rules:**
  - 0-1: the sunset, the floor going glossy black, the yardstick touching it.
  - 3: the parents safe on the sofa island, a duck floating.
  - 4: the robot on a sneaker, sinking.
  - 5-6: the neighbour hopping boxes to the fridge, the boxes sinking behind him, him asleep on the fridge.
- **Mia's danger in the dark.** 17-18: the moon lamp dies and she screams in close-up. 18c: she crawls to the bed foot. 20-21: the
  moonlit black hall, then her at the edge of her bed above the black floor.
- **The jumps:**
  - 25-26: four things on the water, then four hops.
  - 28: they sink behind him (fixed).
  - 29: the last shoe going under.
  - 31: the duck lands right in front of him.
  - 32: the bunny and frog hops.
  - 33: the bear lands short at his feet (fixed).
  - 34: the bear sinking, her bed far beyond.
  - 35: a crouch, then the leap on "Not tonight".
  - 36: the crash face down on her bed.
- **The twist.** 37: the hug and his realisation close-up on "path". 38: one hop per beat over the evenly spaced guards, then the
  top-down, door to door (sharper now). 39: he trips over them in the mornings.
- **The fingers (no hand prop, no hand close-up), as the user asked.**
  - 10: from behind him, his right arm is tucked behind his back, away from Mia, with a guilty grin to the lens on "crossed".
  - 41: he kneels in the evening line with his arms down at his sides and an honest smile, Mia beyond, the guards receding.
  - Both read from face and body. 10 reads as "hiding something" but not literally "crossed fingers"; 41's payoff carries it.
- **Minor, left as is:**
  - 5: the fridge is not in frame on the word "fridge" (16.92). It is first seen opened on "snack". The line still reads.
  - 30c: the crash-in on "THEM!" ends as an eye-and-hair extreme close-up for about 0.3 s. It is by design (CRASH 4).
  - 33: on the 0.55 s fly the bear passes the lower-left corner big for about 2 frames.

### Checks

- **Page errors:** 0 on every load.
- **Mean luma (all 126 stills):** minimum 68 after the line 33 light (it was 64 there once the reverse went in). Line 38's rise
  frames are 84-119.
- **node --check:** passes on act3.js.
- Only act3.js was edited in this pass, in 4 places. The other agents' fixes were not touched.

### Not verified

- No final render, no audio listening.
- The cues.js boot warning (object cues not placed) was not itemised again. Line 28's glugs may now be placed, because their
  sources are on screen.
- The new line 28 / 33 moves were also checked as 360x640 24 fps range clips (read at 8 fps):
  `/tmp/claude-0/s/949951425115/scratchpad/s8fix/story/clip/c28_strip.jpg` and `c33_strip.jpg`.
  - No wall or prop clipping.
  - The 33 fly passes close beside his left shoulder for about 2 frames at its start.
  - The clips went to the default `build/preview*` (no OUT was set).
