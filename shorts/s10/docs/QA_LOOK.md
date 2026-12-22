# s8 "Mia's Guards": look QA

Date: 2026-12-21. Scope: all 42 lines (acts 1-3), done the way s7's QA_LOOK.md was. Everything was checked on preview stills
(540x960) from the persistent headless page, using the same scene code as the final renderer. The voice is still the Piper
placeholder (build/voice.wav + build/timing.json). **No final 1080x1920 30 fps render was made, and no audio was listened to.**

## Method

- **Stills:** every line at FRAC 0.2 / 0.5 / 0.8, i.e. 126 stills per pass, rendered before the fixes (r0) and after them (r3).
  They are laid out in numbered contact sheets (PIL, DejaVuSans-Bold). Each cell is labelled with the line + fraction, the
  sub-shot (`iL.k`), the fov, the caption word on screen and every head in frame (head % and screen y, plus OCC when a raycast
  from the lens hits something first). Sheets: `qa_look/before_s_00..06.jpg` (r0) and `qa_look/after_s_00..06.jpg` (r3);
  each sheet holds 6 lines.
- **Strips** of the key beats at 4-5 fps:
  - before: `qa_look/strip_before_*.jpg` (lines 0, 1, 5, 6, 8, 14, 17, 18, 19, 21, 26, 28, 33, 34, 35, 36, 41)
  - after: `qa_look/strip_after_*.jpg` (lines 6, 8, 17, 19, 21, 26, 28, 33, 36, 39, 41; then 17, 28, 39 again after their
    last tweaks)
- **Before/after rows** for every fixed line (r0 0.2/0.5/0.8 | r3 0.2/0.5/0.8, with head sizes): `qa_look/ba_a.jpg`
  (6, 8, 16, 17, 19), `qa_look/ba_b.jpg` (21, 26, 28, 33, 34) and `qa_look/ba_c.jpg` (36, 39, 41, 3).
- **Head size**, as in s7:
  - Size = the HeadMesh's world bounding-box height divided by the frame height at the camera distance
    (2 d tan(fov/2)), measured in the page.
  - Occlusion = a ray test from the lens to the head centre.
  - The main face of a still is Daniel when he is in frame, unoccluded and at least 4 %; otherwise it is the largest
    unoccluded head.
  - A still whose largest face is under 4 % counts as an insert or a wide.
  - Caveat: for a character lying down or tilted (17 before the fix, 36), the bounding-box height overstates the head.
- **Tools** (scratch, not in the project): `/tmp/claude-0/s/949951425115/scratchpad/s8/qa/shoot.js`, a copy of act1's shoot
  tool with a `PRE` hook that changes `SUBS[i][k].s` live to try camera variants without editing files, plus `mksheet.py`,
  `mkstrip.py`, `mkba.py` and `heads.py`.
- **Page errors:** 0 on every load in this pass (about 45 loads). The warnings are the SwiftShader "GPU stall due to
  ReadPixels" driver note and the cues.js placement report.
- **Lens rules:** no fov was widened (all changed shots keep 36-44). PULL stays 1. Every changed camera was placed by hand
  and tried on stills; every timing is still line-relative or word-relative (`at:` words, `W()`/`wd()`, sub-shot fractions).

## Head size at FRAC 0.5 (main face)

| | before (r0) | after (r3) | target |
|---|---|---|---|
| median (36 stills with a face >= 4 %) | 14.8 % | **14.4 %** | about 13-15 % |
| min | 5.7 % (11, Mia, wide of the guards path) | 4.2 % (28b, Mia far, past Daniel's shoulder) | a face that matters >= about 8 % |
| max | 19.7 % (17b, Mia lying, overstated) | **19.3 %** (22b, Daniel, the "STOP" crash) | close-ups <= about 20 % |
| stills over 20 % | 0 | 0 | ECU inserts at most 2-3 |

Across all 126 after-stills (FRAC 0.2 / 0.5 / 0.8), the main-face median is 13.9 / 14.4 / 14.5 %. The only frames over
20 % are crash beats:

| line | FRAC | head | beat |
|---|---|---|---|
| 18a | 0.2 | 21.2 % | "DANNY!" crash |
| 15b | 0.8 | 22.1 % | "No!" crash |
| 22c | 0.8 | 22.3 % | Mia screaming at the edge |

In r0 the over-20 % frames were 15, 22 and 17b, the last at 24.3 % (17b was the lying overhead).

Per line (sub-shot at 0.5, main face):

| line | before (r0) | after (r3) | note |
|---|---|---|---|
| 0 | 0.1 - | 0.1 - | town, then the floor turning black (no face) |
| 1 | 1.0 - | 1.0 - | ring and bubbles, nobody (no face, as written) |
| 2 | dad 14.4 | dad 14.4 | |
| 3 | dad 8.6 | dad 8.6 | the "FURNITURE = SAFE" wide |
| 4 | - | - | robot insert |
| 5 | nbr 13.2 | nbr 13.2 | |
| 6 | nbr 16.1 | nbr 16.1 | |
| 7 | dan 12.7 | dan 12.7 | |
| 8 | mia 13.9 | mia 13.9 | |
| 9 | dan 18.4 | dan 18.4 | |
| 10 | dan 17.8 | dan 17.8 | |
| 11 | mia 5.7 | mia 5.7 | wide of the guards path, kept |
| 12 | mia 16.4 | mia 16.4 | |
| 13 | dan 11.1 | dan 11.1 | |
| 14 | dan 15.0 | dan 15.0 | |
| 15 | mia 17.7 | mia 17.7 | |
| 16 | dan 15.6 | dan 15.6 | |
| 17 | mia 19.7 (lying, overstated) | **mia 13.2** | 17b re-staged |
| 18 | mia 19.0 | mia 19.0 | |
| 19 | dan 17.8 | dan 18.9 | 19a now side-on with his face (was his back) |
| 20 | mia 6.8 | mia 6.8 | long lens down the black hall, kept |
| 21 | - (unreadable ECU) | **mia 17.9** | 21a re-shot |
| 22 | dan 19.3 | dan 19.3 | crash |
| 23 | dad 12.3 | dad 12.3 | |
| 24 | mia 16.2 | mia 16.2 | |
| 25 | dan 19.0 | dan 19.0 | |
| 26 | dan 15.9 | dan 13.3 | side track re-framed |
| 27 | mia 16.2 | mia 16.2 | |
| 28 | dan 11.7 (dark back) | mia 4.2 | 28b past his shoulder: his arm frame right, Mia lit far; 28a 15.2 % (0.2) |
| 29 | - | - | sneaker ECU |
| 30 | mia 13.3 | mia 13.3 | |
| 31 | dan 13.0 | dan 13.0 | |
| 32 | dan 6.1 | dan 6.1 | top-down jump arcs, kept |
| 33 | dan 11.3 (his back) | dan 11.7 (his face) | 33b re-shot |
| 34 | dan 13.3 | dan 13.3 | |
| 35 | dan 14.5 | dan 14.5 | |
| 36 | dan 15.2 (back) | dan 18.5 (lying, overstated; 16-17 % when he comes up) | 36a re-shot |
| 37 | dan 18.5 | dan 18.5 | |
| 38 | - | - | top-down outlines |
| 39 | dan 11.7 | dan 10.1 | 39b higher, so the three rings between them show |
| 40 | dan 15.8 | dan 15.8 | |
| 41 | dan 10.1 (his back) | mia 3.2 | 41c is the ending wide: the path on the black water |

Faces under 8 % that matter, all kept on purpose:

- 11 (Mia 5.7 %, the whole guards path)
- 20 (Mia 6.8 %, long lens down the moonlit black hall)
- 28b (Mia 4.2 %, far end, past his shoulder)
- 32 (Daniel 6.1 %, top-down jump arcs)
- 41c (Mia 3.2 %, the closing wide)

Each one comes right before or after a readable face shot of the same beat.

**Glasses:** Daniel has his glasses in every frame where his face shows, in both passes. I looked for them in every sheet;
I found none missing.

## What was fixed (file that owns it, evidence)

Every edit carries a `QA` comment in the code.

| line / shot | problem seen (r0) | fix | file | evidence |
|---|---|---|---|---|
| **17b** "her nightlight died" | Near-overhead on Mia lying on top of the duvet: two huge leg blocks, hair across her face, the yellow duvet blown out. The nightlight stayed white after "died", so the beat did not read. | Mia sits up against the pillow (18a's pose), eyes on the nightlight, then jerks and looks to the lens on "died" (f_c_terror). New lens past the nightstand (P 18.4, 3.0, -4.5 -> L 19.4, 1.75, -1.15, fov 40) with the crescent in the lower left. The key light is softer (18 -> 9, 5 after "died"). | web/story/act2.js | ba_a row 4; strip_after_17_28_39_final row 1 |
| 17b nightlight off state | The gd_nightlight's NightGlow base colour is white, so with emissive 0 it still read as lit. | The NightGlow colour now scales with the glow (0.3 + 0.7 k), so off reads as a dim grey crescent. | web/story/sets.js (after()) | same |
| **21a** "She couldn't see where her bed ended" | The ECU of her hand read as yellow and white blocks on the wooden footboard (5 earlier tries by act2's agent; I tried 6 more ECU angles, all blocked by her body or the footboard). | Low over the black hall water through her doorway (P 11.4, 0.7, 0.8 -> L 16.1, 1.35, 0.2, fov 36): Mia on all fours at the very end of her bed, eyes shut, wailing, groping blind. | web/story/act2.js | ba_b row 1; strip_after_21_26_28_33 row 1 |
| **19a / 19b** "My bed is right by my door" | 19a was his back in the dark, with the door unreadable. In 19b the opening door slab filled the frame (OCC DoorSlab), and in 19a his lean pushed his head into the closed door. | 19a is side-on from inside his room: he turns to the lens first, the doorway beside him. Less lean (0.35/0.25 -> 0.2/0.15). The door opens in 0.5 s (was 0.7). The 19b lens is 0.8 u farther (P 4.6, 2.1, -2.2), so the slab covers only the left half for a frame or two. | web/story/act2.js | ba_a row 5; strip_after_6_8_17_19 row 4 |
| **26a** "I jumped. Pillow. Backpack. Shoe. Shoe." | The lens followed his body plus 1 u, so the items on the black water were below the frame. His near hand covered his face; at 0.8 his head was cut by the top. | The lens follows x fully but only half of the jump height (TRACK y = 0.55 p.y, trk offset 1.2), and the camera is 0.8 u farther (z 6.2). The arms go forward for balance instead of up and out. The pillow, backpack and shoes now sit under him on the black water with their reflections. | web/story/act2.js | ba_b row 2; strip_after_21_26_28_33 row 2 |
| 16b | The hall wall above his door was blown white by the key (22 from y 4.2). | Key at y 3.4, intensity 15. | web/story/act2.js | ba_a row 3 |
| **28a / 28b** "Behind me, everything sank. Halfway there…" | 28a opened on 0.6 s of black water and then cut his head at the top. 28b was square behind him: his dark back hid the hall and Mia. | 28a: the tilt starts on his legs and the sinking sneaker and ends on his face. 28b: past his shoulder from the window side (P 3.4, 3.0, -1.7 -> L 11.5, 1.0, 0.3): the empty black water ahead, Mia lit in her doorway, his arm frame right. | web/story/act3.js | ba_b row 3; strip_after_17_28_39_final row 2 |
| **33b** "Too heavy. It landed short." | From behind him the bear landed hidden behind his body, in the dark. | Over her shoulder from her bed (P 17.4, 2.2, -0.85 -> L 12.6, 1.2, 0.05): the bear flies in and flops down short in front of him, ring, his face; her sleeve frame left. A cool key on the landing spot. | web/story/act3.js | ba_b row 4; strip_after_21_26_28_33 row 4 |
| 34b "The bear was already sinking" | The bear under his feet was a black lump. | A cool key on the bear (it reads, still dim). | web/story/act3.js | ba_b row 5 |
| **36a** "I crashed onto her bed." | Through her door from the hall: both of them were backs to the lens. | From the head of her bed, with the black hall through the door behind (P 23.3, 3.5, 2.95 -> L 17.5, 1.4, -0.1): he dives in, crashes and comes up dazed with his glasses toward the lens. Mia turns her head to him after the crash (her body still faces the door, so she is seen from behind). | web/story/act3.js | ba_c row 1; strip_after_36_39_41 row 1 |
| **39a** memory side track | His open door leaf (along x 0..1.8) was a black slab over the first ~0.4 s. | His door is pulled to (SET.danDoorOpen(0.08)), as act3 already did for 39b. The duck, frog and bunny on the runner now read from the first frame (and the 39 squeaker cue is now placed). | web/story/act3.js | strip_after_17_28_39_final row 3 |
| **39b** "tripping over a path" (the twist) | At opacity 0.5 the additive outlines vanished on the lit runner: the twist's "path" was not visible. | Outline opacity 1.0 fading to 0.4. The lens is higher (P 8.4, 3.4, -1.1 -> L 2.6, 0.6, 0), so three evenly spaced rings lie between the lens and Daniel. | web/story/act3.js | ba_c row 2 |
| **41c** the ending | From deep in his room: his back filled the doorway and hid the guards. The last 2 s was a dark back. | 11c's high door-to-door frame (P 0.6, 4.4, 1.6 -> L 10, 0, -0.3, fov 44), the callback to the plant: sunset hall with the guards evenly spaced, then the black spreads from under the window and the guards float on it, Mia at the far end, fade. | web/story/act3.js | ba_c row 3; strip_after_36_39_41 row 3 |
| 3b card | "SMALL STUFF = FLOATS" ran under the wave icon and off the card. | Card text shrinks to fit the card. | web/story/act1.js | ba_c row 4 |
| 8b (WS high) | Mia looked at the nightlight, so only the back of her head showed. | In 8b she peers at the dark doorway (the lens side). | web/story/act1.js | after_s_01 (8c cell) |
| 6a | The neighbour's head was at the top edge while he climbed. | Look 0.6 higher. | web/story/act1.js | strip_after_6_8_17_19 row 1 |

### The two key visuals

- **The night floor** reads as glossy black water, in these frames:
  - 0b-0c: it spreads across the living room.
  - 1: rings and bubbles.
  - 3-4: floaters.
  - 16c, 20: the moonlit black hall with the reflection.
  - 26: the items bob on it with their reflections. This one is new; before the fix the floor was out of frame.
  - 28-35: rings and bubbles under a foot or a sinking object.
  - 41c: the spread from the window, the guards floating.
- **The guards path** reads as evenly spaced toys down the hallway:
  - in the plant: 11b and 11c
  - in the twist: 38a and 38b (outlines from above), 39a (the toys on the runner) and 39b (three fading rings, new)
  - in the ending: 41c (new)

## Looked at and left as they are

- **14a:** the sneaker-on-duck insert is dark, and his leg fills the left half. The duck reads.
- **24a:** the empty black hall is dark, and Mia is tiny at the far end. 24b (the pile on her bed) carries the line.
- **5b / 5c:** the neighbour is seen from behind while hopping (his face is in 5a).
- **10b / 10c:** Mia is half cut at the left edge; the crossed fingers read only moderately (act1's note).
- **15b / 22c:** crash frames at 22 %.
- **18a:** Mia's pale skin under the moon spill reads very white. This is the avatar's skin, not blown light.
- **27a:** Mia's head sits at the bottom edge of the OTS, with Daniel 6.6 % far down the hall.
- **34a:** top-down; Daniel is foreshortened, but the two jumps of black water read.
- **35a:** a side wide of the leap; his pose reads only in motion.
- **37b:** Mia's face is half behind Daniel's shoulder in the OTS.
- **40a:** Mia's face is cut by the left edge.
- **The white flashes** on 18, 33 ("short") and 36 ("crashed") are the engine's scare `sting` flashes, by design.
- **36a:** Mia is seen from behind (she faces the door). Daniel's dazed face is the beat.

## Sound placement after the camera changes

cues.js gates every object cue on its source being in frame.

| | cues not placed (of 95) | cues |
|---|---|---|
| before (original files, same boot) | 5 | 3:tv, 14:plush, 28:glug, 36:glug, 39:squeaker |
| after | 5 | 3:tv, 14:plush, 28:glug x2, 36:glug |

- 39:squeaker is now placed: the duck is visible in 39a.
- The second 28 glug is new: the new 28a tilt no longer has the pillow and backpack in frame as they go under (before, they
  were "in frame" but invisible in the black).
- By the rule ("if a sound comes from an object, that object is on screen when it sounds"), dropping these cues is correct.
- 28a still shows the sneaker sinking right in front of him.
- I did not listen to any of it.

## Not verified

- No final 1080x1920 30 fps single-process render in this pass. Every judgement is on 540x960 stills and 4-5 fps strips from
  the same scene code (the grade and bloom of the page are included, since the page renders them).
- No audio listening.
- Motion between samples: only the strip lines were sampled densely. The other lines were seen only at 0.2 / 0.5 / 0.8.
- The fixes were checked only against the Piper placeholder timing. Everything stays word- and line-relative, but the user's
  recording will move the cuts.
- No side-by-side comparison with s7's out/sheet_1..3 in this pass.
- Nothing was committed. The s8 tree is untracked.

## Final check before the render (independent pass, 2026-12-21)

A fresh-eyes pass over all 42 lines after the look QA and the story QA. As before, **no final 1080x1920 30 fps render was
made and no audio was listened to**. Every judgement here is on 540x960 stills and two strips.

### What was rendered and looked at

- **Stills:** all 42 lines at FRAC 0.2 / 0.5 / 0.8 (126 stills), rendered three times:
  - r0 = the state the two QA passes left;
  - r1 = after the glasses fix;
  - r2 = the final state.
  - Tool: the look QA's scratch `shoot.js`, with the output dirs given as absolute paths in the scratchpad.
  - r2 is in the numbered contact sheets `qa_look/final_s_00..06.jpg` (line + fraction, sub-shot, fov, caption word, head
    sizes).
- **Strips:** lines 36 (6 fps) and 37 (4 fps).
- **Act sheets:** **out/sheet_1.jpg** (lines 0-13), **out/sheet_2.jpg** (14-27) and **out/sheet_3.jpg** (28-41), made the
  same way as s7's.
  - Each holds the FRAC 0.5 frame of every line, numbered, with the line text under it (PIL, DejaVuSans-Bold).
  - They are built from r2 by `/tmp/claude-0/s/949951425115/scratchpad/s8/fc/actsheet.py`.
- **Faces at full size:** I cropped every frame where a face is large and looked at each crop enlarged:
  - Daniel: 5, 7, 13, 16, 19, 22, 23, 25, 29, 30, 35, 36, 37, 40
  - Mia: 8, 9, 10, 12, 15, 17, 18, 21, 27, 30, 31, 33
  - Mom and Dad: 2 and 23
  - the neighbour: 5 and 6
- **Page errors:** 0 on every load in this pass (r0, r1, r2, the strips and about 12 variant loads).
- **Sound cues:** the cues.js report is unchanged, 5 of 95 not placed: 3:tv, 14:plush, 28:glug x2, 36:glug.

### Fixes

| what | problem seen | fix | file | evidence |
|---|---|---|---|---|
| **Glasses rule** (Mia, Dad, the neighbour, the kitchen kid) | The lake round-eye faces (neutral, happy, worried, terror, shock, ...: big white eyes in a thick black rim, the two rims nearly touching) read as a pair of glasses at phone size. Mia looked bespectacled in 8, 10, 12, 17b and 40, and Dad in 2 and 3. s7's own QA even wrote "her glasses" about Mia. | New `NOGLASS` face map in sets.js: every round-eye expression becomes its dot-eye `c_*` match from the same Town-Story-Engine set. normal / happy -> c_neutral, talk -> c_talk_open, worried / blank -> c_worried, scared -> c_worried_open, shock -> c_gasp, sad -> c_sad (Mia keeps her plan's c_cry), smile -> c_smug, grin -> c_grin. It is passed as `fmap` to mia, dad and nbr (sets.js cast) and to a1kid (act1.js). Daniel (`glasses: true`) and Mom (whose avatar wears real glasses with temples) are unchanged. | web/story/sets.js, web/story/act1.js | `qa_look/final_glasses_ba.jpg` (r0 top, r2 bottom; the L23 cell is Daniel, kept as a control) |
| **37b** "They're a path" (the twist line, Mia speaking) | Over the whole line Mia's face never read. In 37a she is side-on, in 37b in profile behind her hair (she looked at Daniel's head, square to the lens), and in 37c we see her back. | In 37b only, she looks past his shoulder toward the lens side (lookAt U(19.9, 2.05, -1.05)). Her crying smile (c_cry_smile, with tears) now reads full-face on "path". The camera, fov and timing are unchanged. Mia is 12.8 % (was 14.0 %, half hidden). | web/story/act3.js | `qa_look/final_36_37_ba.jpg` (cells 1-2) |
| **36a** "I crashed onto her bed" | As he came up dazed (the last ~0.25 s), the dark bedpost finial sat on his mouth and chin like a blob. | Lens 0.4 u higher (P y 3.5 -> 3.9). Same target and fov. The finial now sits at his chest. Daniel is 17.9 % (was 18.5 %). | web/story/act3.js | `qa_look/final_36_37_ba.jpg` (cells 3-4) |

Each edit carries a `QA_FINAL` comment. `node --check` passes on act1.js, act3.js and sets.js, and sets.js also imports as an
ES module.

**Head size (main face)** is the same at FRAC 0.2 / 0.5 / 0.8 before and after, apart from lines 36 and 37:

| FRAC | median | max |
|---|---|---|
| 0.2 | 13.9 % | 21.2 % (18a, the "DANNY!" scream) |
| 0.5 | 14.4 % | 19.3 % |
| 0.8 | 14.2 % | 22.3 % (15b and 22c, the crash and scream beats) |

The lens rules are kept: no fov changed and PULL stays 1.

### Checked and OK

- **Stray blob on a face or chin:** none found. Daniel has no T-shirt variant in s8, so s7's beard-like blob cannot occur.
  - The white blocks under his chin in 22 and 25 are his own R6 hands (cupped to shout, or throwing).
  - The dark beard on the neighbour is part of his avatar (av_crowd_10), by design.
  - The dark jagged strands on Mia's cheeks are the edges of boat2's hair face-window (as in s7).
  - The only real blob was the 36a bedpost, fixed above.
- **Glasses:** Daniel has his glasses in every frame where his face shows. After the fix, only Daniel (thin round lenses
  with a bridge) and Mom (her avatar's glasses) read as wearing glasses.
- **The key visuals:**
  - the black night floor: 0b-0c, 1, 3-4, 16c, 20, 26, 28-35, 41c;
  - the evenly spaced guards down the hall: 11b-11c, 13, 38, 39 and 41c. They read in the act sheets too.

### Looked at and left as they are (judgement calls)

- 6b/6c: the neighbour asleep on the fridge, seen from above, is a jumble of robe, boxes and his sideways head. It reads as
  "a man lying on top of the fridge" but not at a glance.
- 10b/10c: Daniel's head is cut by the top edge. The crossed fingers behind his back are the subject and read; Mia smiles at
  the left edge.
- 27a: Daniel far in the doorway (6.6 %) with his face washed out white by the moon key. Mia's reaction carries 27b/27c.
- 41a: the open, uncrossed hand ECU is the payoff of 10 and reads as an insert.
- 17b: Mia's worried face is now the dot-eye c_worried, a little less intense than the old round "worried" eyes. 17c's
  c_terror on "died" is unchanged.
- The rest are as listed in the two earlier passes (14a dark, 24a dark, 33c and 36a sting flashes, and so on).

### Not verified

- No final single-process 1080x1920 30 fps render, and no audio.
- Motion: only lines 36 and 37 were stripped in this pass. The other lines were seen at 0.2 / 0.5 / 0.8 only.
- Timing is still the Piper placeholder. Every change here is line- and word-relative; the one new timed thing is that 37b's
  look uses sub-shot k, which is word-cued.
- The NOGLASS swap changes how Mia, Dad and the neighbour look all through the video. To revert, delete the four `fmap:`
  arguments (mia, dad and nbr in the sets.js cast, and a1kid in act1.js).
- Nothing was committed.
