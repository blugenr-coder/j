# QA_LOOK: boat2 checked against the lake (video #1), shot by shot

The user liked the first video ("Never look at the lake after dark", `shorts/lake/out/lake_final.mp4`) best. This pass
rendered all of boat2, put it next to the lake's sheets, and fixed the shots that did not read in the lake's grammar
(big readable faces, low angles, warm practicals, readable story objects, no black or blocked frames).

## How it was checked

- **Stills.** One frame per authored sub-shot (the middle of the sub-shot) at 540x960. Before: `r0` (97 sub-shots). After: `r3` (99 sub-shots, because 41 and 50 now have two each; the final state of the files).
  Stills for single lines were also rendered at 0.1 / 0.2 / 0.5 / 0.8 / 0.9 of the sub-shot where a still could land on a flash or miss a beat.
- **Video.** The whole timeline (122.83 s, 3685 frames) at 540x960 and 30 fps, with `src/render_range.js` (the preview renderer, single process).
  Before: `v0`. After: `v1`. Both had 0 page errors and the same 5 warnings (the cues.js report and the GPU ReadPixels stall messages).
  `v1` was rendered before the last fix (3b, the window photo), so 3b's after state was checked on stills only.
  5 fps strips (4 s windows) were cut from both with `docs/lake_style/tools/strips.py`.
- **Lint.** `docs/lake_style/tools/measure.js` + `analyze.py` (head size, angle, lens) on the after state, and `grade.py` (pixel stats) on the videos.
- Scratch outputs are in `/tmp/claude-0/s/949951425115/scratchpad/boat2/qa/` (not in the repo).

Evidence kept in the repo (`docs/qa_look/`):

| file | what |
|---|---|
| `sbs_00..04.jpg` | **side by side**: the lake's sheet N (one frame per authored sub-shot) next to boat2's sheet N after QA |
| `before_after_a.jpg`, `before_after_b.jpg` | the 20 changed sub-shots: before (top row) and after (bottom row), the middle of the same sub-shot |
| `strips_before_a/b.jpg`, `strips_after_a/b.jpg` | 5 fps strips of the key beats (0, 12, 45.5, 55 s and 87, 91, 96, 105 s) |

## What already matched the lake (no change)

On the sheets most of the film already reads as the lake: big low faces (Daniel 2a, 2c, 19c, 24-26, 35a, 38, 46b, 53), golden-hour key
from the side with bloom, the Reflector water with Daniel and his reflection (28a, 30a, 38b), sepia print (30b), one-word captions,
crash zooms on story words, inserts (plaque 0b, bowl 17b, contract 32b, the name 28c), the underwater eye (37).

Lint on the after state (`analyze.py`, 99 sub-shots):

| | lake | boat2 after QA |
|---|---|---|
| main head size, median (p25-p75) | 16.6 % (10.6-23.5) | **21.6 %** (13.8-31.5) |
| head >= 15 % of frame / head < 6 % | 29 % / 4 % of time | 50 % / 8 % |
| Daniel on screen / his head median | 29 % / 15.0 % | 36 % / **19.8 %** |
| camera below the eyes / above | 58 % / 37 % | 50 % / 14 % (10 % eye level) |
| fov at mid-shot, median | 44 | 40 (27.5-50, never 60+) |
| shot sizes (time) | ECU 4, CU 13, MCU 16, MS 19, FS 5, WS 1, none 43 | ECU 6, CU 28, MCU 22, MS 9, FS 1, WS 7, none 26 |
| head centre on screen, median | 0.40 H | 0.46 H |
| head grows over the shot (push) | 91 % | 86 % (median +6 %) |

## Fixed (file that owns it, before -> after)

| shot | problem seen (before) | fix | file |
|---|---|---|---|
| 3b "who really picked me" (night OTS out of the window) | the only near-black sub-shot (luma < 22): the baked night photo of the harbour behind the glass read black, no boat | the baked window print is lifted (canvas `brightness(2.2)`) after the bake: pier, lamp, bunting and the tarp boat read through the window, still night | `act1.js` |
| **Mia, every close shot** (8, 9, 20a, 39b, 41a, 45a, 54, 56) | Sophie's ponytail hair hangs its bangs over the eyes: Mia's face never read, only a mouth under hair | `cast()` cuts a face window out of Mia's hair mesh (the triangles in front of the face between brow and chin, abs(x) < 0.5). The fringe, side locks and long hair stay. Checked at 23.4, 96.6, 113.6 and 116.3 s | `sets.js` |
| 5a "last winter" | SALLY and Dad a speck in a flat grey fog, a dark rock blob filling the bottom | camera low and close on the path (P 2.4/1.3/-4.2, fov 38): Dad big on SALLY's deck in the fog, her reflection under | `act1.js` |
| 6 (wall print) | the sepia SALLY print was only baked from act1's stand-in, which is not built once `bt2_boat_old` loads | bake from `SET.sally` when there is no stand-in (Dad at its helm) | `act1.js` |
| 13a "Dad wasn't even home" | a black void cube (the stove, unlit) filled the middle of the pan to the hook | the stove is not shown in 13 | `act1.js` |
| 16b "the whole town came" | the wall of faces backlit, dark | warm bounce in front of the crowd (keyLight 9) | `act1.js` |
| 29b key insert | key small, sitting on the caption | closer (r 0.8, fov 34), aimed under it so it sits above the caption band | `act2.js` |
| 33a "wouldn't look at me" | near-Daniel/far-Mom: Daniel out of frame, Mom a small figure | LOW 3/4 on Mom from the water side: crying, hand to her mouth on 'look' | `act2.js` |
| 40a "she threw me the rope" | the thrown rope crossed the lens as a giant dark pole | OTS over her other shoulder | `act3.js` |
| 41 "Climb, Daniel! she screamed" | one near-far frame: Daniel's head on the bottom edge, Mia cut off at the top, a white fender reading as a candle | two sub-shots: 41a LOW CU of Mia screaming over the rail; 41b (on 'she') Daniel's wet face from outboard, the rope and DANIEL on the hull above | `act3.js` |
| fender on `bt2_boat_new` | white cylinder read as a lit candle in close hull shots | that one mesh (`Hull_FenderWhite`) gets a navy material clone; the hull trim stays white | `sets.js` |
| 42b "as fast as I could" | camera behind Mia's head: a hair blob over half the frame | along the hull, clear of her: his face, big | `act3.js` |
| 43b "a giant MOUTH" | camera next to the lower jaw: only a few spikes at the frame edges, the mouth never read | from outside the jaws (P JAWP + (-15.2, 3, -14.4), fov 50, crash 0.22): the open jaws and teeth frame the boat with the kids | `act3.js` |
| 44a "it snapped shut" | camera inside the jaws: a dark wall with water streaks | the same outside angle, crash on 'snapped': the jaws close across the frame | `act3.js` |
| 45b "cut the rope" | the knife never showed. `bt2_knife` has its leather sheath on the blade, and the camera saw the hand behind her arm | the sheath meshes (Leather, Stitch) are hidden on the held knife (the boat keeps its own sheath), the knife is 1.45x, and the camera comes from her right-front: the bare blade on the line | `sets.js`, `act3.js` |
| 47b "the mayor yelled" | OTS behind the mayor: a black backlit mass (he is 1-2 m from the boat) | Mia at the stern on her eyeline to him, defiant | `act3.js` |
| 50 "yelling for his boat" | OTS 2 m behind Dad: his yellow back filled half the frame, the boat a speck | two sub-shots: 50a LOW 3/4 CU of Dad yelling, the key in his fist; 50b (on 'his') the wide OTS to the boat and Daniel | `act3.js` |
| 55 "just me and Mia" | 9.5 m off at y 1.5: two small dark silhouettes; then a black wedge (a sea rock the side camera ran into) covered Mia | 5.2 m off, under their eyes, a warm bounce on the faces, Mia turned to the lens side, the sea rocks hidden in 55 (out at sea there) | `act3.js` |

Sound side effect: with the knife now in frame, cues.js places the `45:knife_saw` object cue (12 of 70 object cues unplaced now, was 13; the rest of the list is unchanged). This follows the rule that an object is on screen when it sounds.

Every after frame above was checked by looking (stills; the strips for motion, see below). Page errors stayed at 0 on every run.

## Still not right (not fixed, by priority)

1. **Brighter and flatter than the lake overall.** `grade.py` on the 540x960 videos (time-weighted, caption band left out): before luma mean 86, p1 3.2, saturation 162, R-B +31, flat-lit 29 %; after 87, 3.3, 163, +32, 30 %.
   Lake: luma 57, saturation 163, flat-lit 16 %. That is mostly because boat2 is a day/dusk story (40 % day, 35 % dusk, 6 % night against the lake's 45 % night), and big lit skies are the flat-lit area. I did not change the looks or the exposure globally: that is a scene.js / look decision.
2. **Act 3 is one palette.** Lines 40-56 are all the same pink-orange dusk with close faces. The lake alternates faces with prop inserts and places (`sbs_03.jpg`: about a third of the lake's frames there are inserts: calendar, bell, clock, sign). Act 3 has almost no inserts (the knife, the rope and the cleat never get one). Not changed.
3. **Faces used**: about 14+ distinct faces (engine set + `f_c_*`), above the lake's "about 13". Not changed.
4. **Motion-only weak spots seen on the strips**: 20b (the guard, Mia and Daniel scuffle is busy and the guard's face is hidden), 23b (Daniel swung sideways reads, but is busy),
   25b-26 (about 1.2 s of nearly black underwater frames with bubbles on "black water". That is on the word, but it is close to a black frame), 27a (the family in the gust is a small group).
5. **43a "giant"**: a wide setup with the kids small. 43b now reads, but Mia and Daniel are small inside the mouth.
6. **45b**: on the 540x960 stills the bare blade and the line read, with Mia's face cropped at the top. On the 5 fps strip thumbnails the knife is hard to see. It would read better as its own insert.
7. **Lake measurements boat2 overshoots**: the camera looks up in 67 % of the time (the lake looked down at objects 46 %). Top-downs are 4 % (lake 9 %).
8. **Not checked**: no 1080x1920 frames (that is the main session's final render), no audio listening (cues were not re-checked after 41/50 got a second sub-shot; cues.js places object sounds by word and on-screen visibility, so it adapts, but I did not listen).
