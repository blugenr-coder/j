# QA_STORY - s7 "THE CLAW", first-time-viewer story read

Pass date: 2026-12-20. Line numbers are 0-based (as in lines.json / timing.json; same as docs/QA_LOOK.md).
Acts: act1 = lines 0-16, act2 = 17-33, act3 = 34-51.

## Method

- Page: the normal engine page (src/page.js, 1080x1920 frame, same shot code as the final render) driven through a
  persistent scratch server; voice = Piper placeholder build/voice.wav + build/timing.json. Every time below is a
  fraction of a line, every fix is line/word-relative.
- Stills at 15 / 50 / 85 % of all 52 lines (156 frames), read in contact sheets of 6 lines with the full line text and
  the word being spoken, before (r0) and after (r1) the fixes.
- 13-frame strips (4 % .. 100 % of the line, word labels) of the key beats: 0 (rule), 1, 6, 8, 9, 11, 12 (bear-slip clue),
  15, 16, 17, 23, 25, 28, 29, 31, 32, 33 (midpoint / grab), 34, 36, 37, 39, 40, 41, 42 (climax), 46, 47 (twist), 49, 51
  (last line). Re-rendered the strips of every line I changed.
- Head-size report (head bbox / frame height) per frame, page errors and the cues.js boot report after every reload.

## Fixes (all in s7/web/story, minimal edits, each marked `QA_STORY` in the code)

| line | did not read (before) | fix | file |
|---|---|---|---|
| 11 "...And she never cried." | Mia at the glass was a white blown-out face with dot "watch" eyes: read as another girl, no "never cried" | Mia uses her normal (calm, same as 29-30) face; pink/teal neon moved up and dimmed, warm glow light on her | act1.js shot 11 / sub 11b (camera P also moved so the claw is not over her face) |
| 12 "...the bear slid right out. Arms up." (the planted clue) | claw lifted the bear only ~0.16 m, so the bear landed right under its hoodie, the two overlapped; "slid out" did not read | hub lifts to just under the gantry (+0.42 over hook height); 12c reframed (L +0.45, r 1.65): empty hoodie in the claw, a clear gap, bear below with arms up | act1.js shot 12, sub 12c |
| 16 "...I looked at Mia." | 16b showed Daniel; Mia off screen on "Mia" | 16b from over Mom's head: Daniel looks down at Mia, Mia grins, the one buttered coat on the table (dan ~15 %, mia ~13 %) | act1.js sub 16b |
| 23 "It grabbed Kyle by his backpack." | the crash-in on Kyle's front: no backpack in frame on "backpack" | 23a without crash; new 23b @ "his": from behind, red backpack, prongs closing on it, Daniel watching (Kyle ~16 %) | act2.js sub 23 |
| 31 "Its shadow slid across the square, past Kyle, past Mia..." | low pan from the west basin: claw shadow invisible on the dark plaza, Kyle hidden | soft red additive pool under the shadow (gated with the shadow); 31b top-down pan: shadow crosses the water over Kyle, then to Mia, toward Daniel | act2.js (POOL decal, shadowAt), shot 31, sub 31b |
| 32 "The only kid in the square with no butter." | tight on Daniel: no crowd of yellow coats, so "only kid" did not read | high pull-out from over Daniel to the ring of yellow buttered coats around him (dan ~11 % -> ~5 %), shadow + pool on him | act2.js shot 32, sub 32 |
| 33 "The claw grabbed me by my hood." | 33b key shot half blocked by Mom's pink arm | 33b camera swung (same distance as before, head ~26 % at the end as before): Mom's arm mostly out | act2.js sub 33b |
| 40 "Arms up. Like the bears." (the callback) | 40a bear insert: red hood came down over the bear's face, arms folded into the body (arm rotation used the opposite sign of act 1's cw_bear), the cut on "like" came before the slip finished | 40a starts mid-slip, faster (0.3 s), body drops 0.3 and a little forward, out of the hoodie that stays on the tips; arms rotate up with act 1's sign; framing a bit wider (L y 1.42, e 8, r 1.3). Now: empty red hoodie in the claw, bare bear below, arm up | act3.js shot 40, sub 40 |

Evidence: docs/qa_story/before_NN.jpg and after_NN.jpg (13-frame strips with the line and word labels) for 11, 12, 16,
23, 31, 32, 33, 40.

## Line-by-line read (after fixes)

Good on one watch: 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 30, 31,
32, 33, 34, 35, 37, 38, 39, 40, 42, 43, 44, 45, 46, 47, 48, 49, 50.

Looked at and left (weak but readable, not contradicting the words; fixing would mean redesigning shots):
- 0 "a giant claw": no scale reference next to the claw in the opening; "giant" rests on the words.
- 9 "spent my quarters": the quarter itself is not visible (tried enlarging/lowering it, did not read, reverted). Mia
  playing the machine reads; 14 (lunch money) and 21b (quarter) support it.
- 15 "only enough butter for one raincoat": the empty tub is small; Mom + one coat reads in 16.
- 28 "squeezed her raincoat and slid right off": prongs at the frame edges; the slip reads, the squeeze is brief.
- 29b cuts to a claw POV; fine but the "watched that claw go up" face is short.
- 36 "I hugged that claw tight": reads as clinging to two prongs with arms out rather than a hug.
- 40 insert: the act3 bear is brown/red; act 1's hero bear (12) reads green-furred under the teal arcade light, so the
  memory match is by hoodie + claw, not fur colour.
- 41 "threw my arms straight up": R6 arm blocks beside the head, reads, a little stiff.
- 51 "it got a hoodie": the hoodie is a dark blue shape in the cloud; 44 establishes it, so it reads.

## Checks

- Head sizes (156 stills, r1): median 15.1 % (target ~13-15 %), 10 frames over 20 % - the same 10 as before this pass
  (5, 7, 23, 27, 28, 33, 34, 39 ends: crash/key moments already in QA_LOOK). Line 33 end at ~26 % as before (a mid-pass
  value of 29 % from my first 33b camera was put back to the original distance). Fixed shots: 16 19 % -> 15 %,
  32 6-12 %, 40 Daniel 14.7 %. fov, PULL (=1) and the look unchanged; no new ECU (40a was already the act's insert).
- Page errors: 0 on every reload.
- cues.js boot report: 6 of 98 object cues not placed (sources off screen, so they are dropped, not played):
  15:rumble 19:rumble 21:gasp 30:gasp 32:rattle 35:scream. Before this pass it was 7 (16:tink now has its source in the new
  16b). All 6 are pre-existing.
- Daniel (glasses, blue hoodie) is readable in every line he is meant to be in that I looked at.

## Not verified

- No final 1080x1920 30 fps render was made in this pass (stills/strips only; motion judged from 13-frame strips).
- Audio not listened to; cue placement only from the boot report.
- The 85 % / strip frames are the only look at in-between motion; fast cuts between sampled frames were not checked frame by frame.
