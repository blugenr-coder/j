# s7 THE CLAW: look QA

Date: 2026-12-20. Scope: all 52 lines, preview stills only (540x960 through the persistent headless page, the same scene code
as the final renderer). No final 1080x1920 render and no audio check was made in this pass.

## Method

- Every line was rendered at FRAC 0.2 / 0.5 / 0.8 (156 stills), before (r0) and after (r2) the fixes, and laid out in numbered
  contact sheets (PIL, DejaVuSans-Bold labels): `qa_look/before_s_00..06.jpg` and `qa_look/after_s_00..06.jpg`.
- Key beats got dense strips (13 frames per line, every 0.08 of the line, about 5 fps for these line lengths):
  `qa_look/strip_9, 13, 14, 16, 19, 33, 39, 48, 49.jpg` (19 and 49 re-shot after their fixes).
- Each fixed line has a before/after row: `qa_look/ba_LL.jpg` (r0 0.2/0.5/0.8 | r2 0.2/0.5/0.8, with head sizes).
- Head size = the head mesh's world bounding-box height / frame height at the camera distance (2 d tan(fov/2)), measured in
  the page, with an occlusion ray test. Main face of a line = Daniel (dan, or a3tee once he is out of the hoodie) when he is
  not occluded, else the largest unoccluded head. Lines whose largest face is under 4 % are counted as inserts or wides.
- Comparison with boat2: `qa_look/vs_boat2.jpg` (boat2 out/fixed_2.jpg cells against s7 after-QA stills). The boat2 head
  sizes there (about 25-40 %) are my estimate by eye, not measured. The fov was not changed anywhere (40-44 deg as in boat2);
  distance was set by hand per camera and PULL stays 1.
- 0 page errors on every reload (about 20 reloads in this pass).

## Head size at FRAC 0.5 (main face)

| | before (r0) | after (r2) | target |
|---|---|---|---|
| median | 14.7 % | 14.6 % | about 13-15 % |
| min | 5.4 % (27, Mom, top-down) | 5.4 % (same) | a face that matters >= about 8 % |
| max | 34.6 % (33b) | 20.1 % (33b, hair ECU) | close-ups <= about 20 % |
| lines over 20 % | 3 (9, 14, 33) | 1 (33, by 0.1) | ECU inserts at most 2-3 |

ECU inserts that stay big on purpose: 12c (the bear by its hood), 21b (the coin slot), 33b (the prong on his hood) and the
39b crash on "ARMS UP" (Mia 22-25 % for about 0.3 s).

Faces under 8 % at 0.5, kept: 24 (Kyle 7.4 %, lifted under the claw: the claw and Kyle are the beat), 27 (Mom 5.4 %, top-down
plunge onto Mia), 32 (Daniel 6.1 %: the claw's POV from above, he is the one blue hoodie among the yellow raincoats; his
glasses read), 50 (aerial). Line 20 is Daniel 8.7 % in the crowd wide.

Per line (35 lines with a face >= 4 %; no-face lines 0-4, 10-12, 21 (at 0.5), 22, 26, 29, 34, 44, 45, 50, 51 are inserts, the
sky or aerials):

| line | before (r0) | after (r2) |
|---|---|---|
| 5 | mom 16.2 | mom 16.2 |
| 6 | kyle 15.7 | kyle 15.7 |
| 7 | dan 15.1 | dan 15.1 |
| 8 | mia 18.1 | mia 18.1 |
| 9 | dan 29.9 | dan 13.7 |
| 13 | dan 11.9 | dan 9.7 |
| 14 | dan 20.4 | dan 15.1 |
| 15 | mom 16.2 | mom 16.2 |
| 16 | dan 19.1 | dan 19.1 |
| 17 | dan 12.5 | dan 15.2 |
| 18 | dan 13.9 | dan 13.9 |
| 19 | dan 18.9 | dan 14.5 |
| 20 | dan 8.7 | dan 8.7 |
| 23 | kyle 16.2 | kyle 16.2 |
| 24 | kyle 7.4 | kyle 7.4 |
| 25 | kyle 17.3 | kyle 17.3 |
| 27 | mom 5.4 | mom 5.4 |
| 28 | dan 14.6 | dan 14.6 |
| 30 | dan 13.5 | dan 13.5 |
| 31 | c26 11.0 | c26 11.0 |
| 32 | dan 6.1 | dan 6.1 |
| 33 | dan 34.6 | dan 20.1 |
| 35 | dan 11.5 | dan 11.5 |
| 36 | dan 19.7 | dan 19.7 |
| 37 | dan 14.7 | dan 14.7 |
| 38 | dan 17.0 | dan 17.0 |
| 39 | mia 18.5 | mia 18.6 |
| 40 | dan 14.3 | dan 14.3 |
| 41 | dan 11.6 | dan 11.6 |
| 42 | a3tee 14.3 | a3tee 14.3 |
| 43 | a3tee 14.3 | a3tee 14.3 |
| 46 | mia 15.5 | mia 15.5 |
| 47 | a3tee 16.8 | a3tee 16.8 |
| 48 | a3tee 12.7 | mia 13.0 |
| 49 | a3tee 11.4 | a3tee 11.4 |
Notes: 13 now frames Mia (14.4 %) with Daniel 9.7 % facepalming behind her (the line is about Mia clapping). In 48 the lens is
over Daniel's shoulder, so the main face is Mia (13.0 %). 9 is 13.7 % at 0.5 (was 29.9 %).

## What was fixed (file that owns it, evidence)

| line / shot | problem seen (r0) | fix | file | evidence |
|---|---|---|---|---|
| 6, 23, 24, 25, 43 Kyle | Kyle's face blank: the faces f_puff and f_soaked did not exist, so face() cached a featureless canvas; his av_remy fringe also covered his eyes | drew puff.png, soaked.png and watch.png (c_* dot-eye style, src/faces_new.py), registered them in FACE_PNG, re-ran src/faces_glasses.py (dg_ versions); cut a face window in the fringe for Kyle (generic faceWin) | src/faces_new.py, faces/*.png, web/scene.js, web/story/sets.js | ba_06, ba_23 |
| 17, 19, 28, 46 Mia | the raincoat collar rose over her mouth | collar vertices above y 0.98 squashed to 30 % (cw_raincoat_kid CoatBody/ButterTorso) | web/story/sets.js | ba_17, ba_28 |
| 9b | 29.9 %, Daniel's arm and back filled the frame | camera from the machine's right side: Mia 14.7 %, Daniel beside her | web/story/act1.js | ba_09, strip_9 |
| 13 | Mia's skin teal: the teal LED light sat 0.3 m from her face | moved neonT and glowL; 13a camera re-placed (Mia 14.4 %, Daniel 9.5 %) | web/story/act1.js | ba_13, strip_13 |
| 14 / 14b | 20.4 %; Mia looked at the machine, not at him | Mia looks at Daniel; 14b camera re-placed, fov 44 -> 40 (Daniel 16.7 % at the edge, Mia 12 % clear) | web/story/act1.js | ba_14, strip_14 |
| 16a | Mom's face hidden behind Daniel | camera re-placed: Daniel's head in the corner, Mom 9 % centred | web/story/act1.js | strip_16 |
| 14b, 17b, 18 floors | green grass over the arcade carpet and the kitchen planks | 700x700 grass plane z-fought with the indoor floors: lowered to y -0.015 | web/story/sets.js | ba_14, ba_17, ba_18 |
| 17b | Mia started hidden behind Daniel | camera moved 3.4 m right | web/story/act2.js | ba_17 |
| 19a / 19b / 19c | his held-up arm boxes and her coat sleeves and collar hid her face | hold 0.85 -> 0.55 (him), 0.6 -> 0.32 (her); 19a 3/4 behind him and raised to y 3.0; 19b 1.3 m farther (18.8 -> 14 %); 19c raised to y 3.4, looking down over the coat | web/story/act2.js | ba_19, strip_19, fix19_after |
| 21b | the quarter read dull grey-brown | brighter metal material with a small emissive | web/story/act2.js | insert21b |
| 33b | 34.6 % (forehead fill) | camera higher and farther: hair about 20-25 %, the prong tips on the hood visible | web/story/act2.js | ba_33, strip_33 |
| 39b | Mia's raised arms covered her face | arms-up V wider (z 2.95 -> 2.5) and camera in front of her up-turned face (18.6 %, 25 % at the crash) | web/story/act3.js | ba_39, strip_39 |
| 48 | side-on: the back of Mia's head and ponytail the whole line | OTS behind Daniel's right shoulder: her face as she climbs in and takes his hand | web/story/act3.js | ba_48, strip_48 |
| 49a | Daniel's raised R6 arm block covered Mia's chin | ST.a49 0.4 m higher and a little back: the arm sits below her face | web/story/act3.js | ba_49, fix49_before/after, strip_49 |

Every changed camera keeps line- and word-relative timing (at: words, sub-fractions); no absolute seconds were added. Every edit
carries a `QA` comment. Daniel has his glasses in every face frame I looked at.

## Looked at and left as they are

- 21b: a cream trim block (MachineBody CabCream, part of the claw-machine model) covers the lower right of the coin-slot insert.
  I tried 9 other camera angles; all were worse (the plate leaves the frame or the block grows). The slot, "25c", "INSERT COIN"
  and the quarter going in still read.
- 27a top-down: the claw plunging onto Mia reads; Mia is small on purpose.
- 32: the claw's POV from above (see above).
- 45a: Mia's raised arms frame her face; acceptable.
- 18: Daniel's hood-raise arm crosses Mia for about 0.2 s.
- 8a: Mia's arm near her mouth for part of the line.
- 9 (second half): Mia bends over the joystick, face pink-lit and tilted down; still readable at full size.
- 25b Kyle falling (boxy legs, an action beat), 34@0.8 legs-from-below insert, 1b sneaker insert, 11b Mia pale behind the glass.

## Sound placement after the camera changes

cues.js gates object cues on the source being in frame. The boot report went from 6 to 7 cues not placed: 15:rumble, 16:tink,
21:gasp, 30:gasp, 32:rattle, 35:scream (as before) and now 19:rumble, because 19c looks down over Mia's coat and the cloud is
out of the frustum. In the old 19c the cloud was also not visible (the house hid it), so the cue had only passed the frustum
test; dropping it follows the rule "if a sound comes from an object, that object is on screen when it sounds". Not listened to.

## Not verified

- No final render (1080x1920, single process) in this pass; every check is on 540x960 stills from the same scene code.
- No audio listening; cue placement checked only through the boot report.
- Motion between the sampled frames: only the 9 strip lines were sampled densely; the other 43 lines only at 0.2 / 0.5 / 0.8.
- boat2 head sizes are estimated by eye.
- dg_puff (made by faces_glasses.py) has blush inside the lenses and looks odd; Daniel never uses puff, so it is unused.
- The faces/ directory and the whole s7 tree are untracked in git; nothing was committed.

---

# Final check before the render (independent pass, fresh eyes)

**How:** all 52 lines rendered with `src/render.js stills` at FRAC 0.2 / 0.5 / 0.8, 540x960, before (r0) and after (r1) the fixes;
read as 13 chunk sheets (4 lines x 3 fracs, PIL DejaVuSans-Bold labels with the line text and the current caption word) and
full-size frames for the doubtful ones; 8-frame strips of lines 16, 24, 27, 28, 33, 34, 42 (before and after). Head sizes
with `docs/lake_style/tools/measure.js` + `src/head_size.py`. The act sheets (0.5 frame per line, numbered, line text under
each) are **out/sheet_1.jpg** (lines 0-16), **out/sheet_2.jpg** (17-33), **out/sheet_3.jpg** (34-51), made from the r1 stills.
0 page errors on every load (r0, r1, every strip, both measure runs); the only warnings are the SwiftShader "GPU stall due to
ReadPixels" driver notes.

**Zoom-out target (measured, after the fixes):** main-head median **13.0 %** (target 13-15 %), max 19.9 %, no sub-shot over 20 %,
Daniel median 12.6 % (p10 5.7, p90 15.2). The fov was not widened, PULL stays 1, and no new close-up insert was added.
Glasses: Daniel has his glasses in every frame where his face shows (helmet, hood up, crying, in the T-shirt, wet).

## Fixed in this pass (every edit marked `QA_FINAL`)

| line / shot | problem seen | fix | file | evidence |
|---|---|---|---|---|
| 27a "It came straight down at Mia." | the lens was 23 m straight above her, so the claw hub sat between the lens and Mia and hid her; the dark square read as nothing (head 4 %, no yellow raincoat visible) | camera high and to the side over the basin (15 m up, 6 m out), looking down from the claw to Mia; the claw's plunge is now word-relative (it reaches her just before the cut on "Mia", was spread over the whole line so it stayed above the frame). Now: Mom screaming, Daniel running, the claw dropping in from the top onto the yellow raincoat, then the 27b crash on her face (unchanged) | web/story/act2.js | final_before_24_27_34_42 (row 2), final_after_27_28 |
| 34 "My feet left the ground." | the sneakers were never in frame: the lens (y 0.38) sat at r 4.6, inside the basin rim, and the cream fountain step hid his feet the whole line | ST.a34 moved to the plaza on his right (2.1 m, r ~6.2, outside the steps r 5.9), look lowered to the feet, key light lowered: his legs on the stones, then the gap opening under them as he lifts, Mia's raincoat beside him | web/story/act3.js | final_before (row 3), final_after_34 |
| 42 "I slid right out of my hoodie." | for ~0.3 s after "slid" his face showed printed on the front of the empty hoodie: the R6 head is deeper than the torso box, so while he slides down through it the face poked out of the chest | the empty hoodie's body is made 1.5x deeper only from "slid" to just after "out" (HOOD_DEEP, reset on every hoodieAt call so it never sticks); the head now stays inside it, then he drops out of the bottom in his T-shirt | web/story/act3.js | final_before (row 4), final_after_42 (row 2) |

All three keep line- and word-relative timing (W(), wd(), LS()); no absolute seconds were added. The cue report is unchanged:
6 of 98 object cues not placed (15 rumble, 19 rumble, 21 gasp, 30 gasp, 32 rattle, 35 scream), all as before this pass.

## Looked at and left as they are

- 24a "Twelve hot dogs": for the first ~0.3 s Kyle is turned away (backpack and arm in front of his face) before he swings round
  to the lens as written; his face reads from "dogs" on.
- 9: Mia leans over the joystick, face pink-lit and partly behind her raised arm; her face and glasses still read.
- 16b: the upper quarter of the frame is the unlit kitchen wall (near black); the beat (Daniel looks down at grinning Mia, the one
  buttered coat on the table) reads.
- 33b "by my hood": seen from above and behind; the prong tips at his hood read only moderately (left as the earlier passes set it).
- 34: in the first half his right hand's cream block shows at the top-left corner of the insert.
- 8 "Mia": her jumping arm comes at the lens and covers her mouth briefly; eyes and glasses read.
- 27 / 39 / 33: the white flash at the cut is the engine's scare "sting" (scene.js FLASHES), by design.
- Sub-8 % faces kept on purpose: 20 (wide, 6 %), 27a (Mia ~5 %, the plunge), 31/32 (top-down shadow), 39a (his POV down),
  44 (claw going up), 50 (aerial). Each is followed or preceded by a readable face shot.

## Not verified

- No final 1080x1920 30 fps single-process render in this pass; every judgement is on 540x960 stills and 270x480 strips.
- No audio listening; the cue placement is only the boot report.
- Motion between samples: only lines 16, 24, 27, 28, 33, 34, 42 were seen as 8-frame strips; the others only at 0.2 / 0.5 / 0.8.
- The voice is still the Piper placeholder; the fixes were checked only against its timing.
