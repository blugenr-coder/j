# QA_STORY: boat2 "Dad's New Boat" watched as a first-time viewer

I looked at each beat once, against the words being spoken at that moment, and asked two questions: does it read on one watch, and does it contradict the words? This pass came after QA_LOOK, so it kept that look: lenses, light, the low angles and the faces it had fixed. Every edit is a small change in the file that owns the shot.

## How it was checked

- **Stills.** 540x960 frames at 15 %, 50 % and 85 % of every line (59 lines, 177 frames) from the page's own `shotStart()` timeline. I made contact sheets of 4 lines each, showing the line text and its sub-shots. Before = `r0`, after = `r1`. Both runs had 0 page errors and the usual 5 warnings.
- **Strips.** 5 fps (one frame every 0.2 s), labelled with the spoken word at each frame. They cover the key beats:
  - the tarp (31.9-37.4 s)
  - the raffle (39.4-45.8 s)
  - the bite and "I looked at Mom" (45.7-50.6 s)
  - the throw (50.5-59.8 s)
  - the reveal, the tarp rip and DANIEL (59.7-66.2 s)
  - the monster (77.3-81.9 s)
  - the rescue (81.8-101 s)
  - the jaws (91.4-95.5 s)
  - the ending (101-122.8 s)

  After the fixes I re-rendered the tarp, raffle, bite, throw, reveal, rescue-2 and ending strips.
- **Sound.** I dumped `window.EVENTS` after the fixes: 191 events, and cues.js still reports 12 of 70 object cues not placed. That is the same count as QA_LOOK. `brush`, `tarp_whump`, `tarp_rip` and `knife_saw` are all placed. **I did not listen to anything.**
- Scratch files (all renders, tools, labs) are in `/tmp/claude-0/s/949951425115/scratchpad/boat2/story/`. Evidence kept in the repo is in `docs/qa_story/`:

| file | what |
|---|---|
| `before_after_a.jpg` | lines 4, 14, 15, 19, 21, 24: the 15/50/85 % stills, before (left 3) and after (right 3) |
| `before_after_b.jpg` | lines 32, 45, 54, 55, 56, same layout |
| `strip_tarp_before.jpg` / `strip_tarp_after.jpg` | 5 fps, lines 14-15 ("painting something under a big blue tarp" / "pulled the tarp down fast") |
| `strip_raffle_before.jpg` / `strip_raffle_after.jpg` | 5 fps, lines 17-19 (the bowl, the hand, "looked right at me", "Daniel") |

## Beats that did not read, or contradicted the words: fixed

| line | words | what a first-time viewer saw (before) | fix | file |
|---|---|---|---|---|
| 4a | "Everybody here **fishes**." | A red **NO FISHING FROM THE PIER** sign in the middle of the frame, right on "fishes". It contradicts the line. | The harbour sign (the same canvas, named `NoSwimSign`) now says **NO SWIMMING / DEEP WATER**. That fits the sea-monster town. Checked on a crop of the 50 % still. It is also seen in 21. | `sets.js` |
| 14b | "painting something under a big blue tarp" | Dad's back from behind: no brush, no paint, and the tarp was a dark mass at the edge. | The camera is now off the bow end over the water: Dad in profile, the brush in his hand, the lifted **blue** tarp filling the right half (daylight from the side, so it reads blue, not navy). | `act1.js` |
| 15b | "he **pulled** the tarp **down fast**" (the tarp yank) | An OTS shot behind Daniel. His head covered the right half of the frame and the tarp was far away and dark, so the yank never read in the strip. | Same side as 14b, wider: Dad grabs and hauls the blue tarp down beside him, then turns to Daniel with a fake smile on "fast". | `act1.js` |
| 19a | "He just looked **right at me**." | The mayor at a 20 degree angle, looking off-frame to our right. | The camera is on the line from the mayor to Daniel (3.3 u from him, 0.9 u to the side so the bowl is not in front of his face). His smug eyes come into the lens on "right". | `act1.js` |
| 21 | "I looked at **Mom**." | The OTS over Daniel had Mom **completely hidden** behind his head. The only face in frame was **Mia**, so the shot said "I looked at Mia". | The OTS has a wider side offset and the aim leans toward Daniel: his hair and shoulder at the left edge, Mom big in the centre (Dad's hat behind her, Mia small in front). | `act2.js` |
| 24a | "One, two, three!" (Daniel's POV) | For about 1.4 s the fisherman's arm, a tan block, filled two thirds of the frame and his face was cut off at the top edge. | The POV camera is 0.25 u back and 0.15 u lower, aimed at his face instead of 0.25 u under it. The counting face is now big; the arm is in the lower part only. | `act2.js` |
| 32a | "My **parents** did." | Only Dad's face. Mom was a purple block at the edge, her face out of frame or behind Dad's raised arm. | Aimed between both heads, from further to the side, under their eyes. In this sub-shot only, Dad's arm is lower and Mom's head is less bowed: both faces are in frame on "parents". Mom's face is still half under her hair, looking down. | `act2.js` |
| 45b | "and **cut the rope**" | The knife was small in the frame. | The camera is closer: the knife handle and blade sit on the line in the centre of the frame. **This only helps a little; see below.** | `act3.js` |
| 54, 55, 56 (and 52, 58) | "But **she saved me first**." / "just me and **Mia**" / "**Mia** is eight" | Mia's `f_c_happy` decal has its eyes at the very top, under her fringe. Her face read as a black open mouth under hair (54, 56). In 55 it read as **the back of her head**, so "just me and Mia" showed only Daniel. | Mia's `f_c_happy` became `f_c_grin` (the same joy, with the eyes lower, under the fringe). The five uses in act3 are swapped one for one, so the number of faces does not change. Her eyes now read in 54, 55 and 56. In 56 the grin softens to the `f_c_neutral` smile on "eight", as authored. | `act3.js` |

Every "after" in this table was checked by looking at the 540x960 stills, and for 14/15 and 19 also at the 5 fps strips.

## Beats that read on one watch: no change

These read with the words, and some are strong:
- the hook: plaque, Daniel at the edge, the shadow under the boats
- the wreck in the fog (5), the wallet (6)
- Mia in bed (7-10)
- the pancakes, and Mom turning her back (11-12)
- the bowl insert (17)
- the hand off the bowl (18)
- "Daniel" crash + flash (19c)
- Mia screams (20a)
- "I'm sorry" (22)
- the grab and the swing (23)
- the glasses fly off (25)
- the splash and coming up coughing (25-26)
- the tarp rip off the mast (27b)
- "fresh white paint", then DANIEL with its reflection (28)
- the key (29b)
- the photo wall of earlier "winners" (30b)
- the PICKING DAY AGREEMENT "FOR: DANIEL" (32b)
- Mom crying (33, 51)
- the underwater shape, the top-down "bigger than the dock", the eye on "up" (35-37)
- the rope splash (38)
- "Climb, Daniel!" (41)
- the sail filling (46)
- Dad yelling "for his boat" (50)
- the lighthouse and the rocks (52)
- Daniel's promise (53)
- the plaque with the empty 2032 row and Dad's look at the bigger boat (57)
- DANIEL gliding off into the moonlit sea (58)

## Still weak (seen, not fixed)

1. **45 "grabbed Dad's fishing knife and cut the rope that tied the boat to the dock".**
   - In the full-size stills the blade on the line reads. In the 5 fps strip thumbnails it is still hard to see, because her sawing arm is the biggest shape.
   - 45c ("tied the boat to the dock") does not show the line falling free: Mia is small at the cleat and the rope is hard to see.
   - This beat would read best as its own insert: blade on rope, then the rope snapping. That is a new sub-shot, not a small edit.
2. **20b "She bit the guard who grabbed me"**: busy. You see Mia's head at the guard's hand, but it is a scuffle more than a bite (also noted in QA_LOOK).
3. **43-44 the jaws**:
   - 43b "A giant mouth came up" reads as teeth on both sides of the boat with the kids small inside. It reads, but it is not a big "mouth" moment.
   - 44a "snapped shut" is a wall of hide with a row of teeth. It reads as the jaw closing, but only just.
4. **39b / 45a: Mia smiles** (`f_c_brave` is a smirk) while everyone is in danger. It reads as determined rather than wrong, so I left it.
5. **40 "She threw me the rope"**: Daniel already holds the rope when the line starts, and the throw is not shown. The rope was already seen landing in 38, so the story is not broken.
6. **13 "Dad wasn't even home"**: the empty chair carries the line, but the "empty hook" still has a dark coat hanging on it. It is not Dad's yellow raincoat, so it does not contradict the words, but it does not help.
7. **4a "Everybody here fishes"**: now there is no contradiction, but nobody in the shot is actually fishing (no rod or net in hand).
8. **27a "the wind"**: a small, static family group. The gust only reads from the sound and the next cut.
9. **32a**: Mom's face is in frame now, but half under her hair, looking down. Dad's pink bear bag (a costume item) shows in act 2. Act 1 hides it; act 2 never did.

## Not verified

- No 1080x1920 frames, no final render, no full-length video. Stills and strips only, at 540x960.
- No listening. The event list was checked (12 of 70 object cues not placed, the same as before), but not heard.
- The look metrics (`measure.js` / `analyze.py` / `grade.py`) were not re-run after these edits. The changes are framing changes on 8 sub-shots and one face swap.
- Nothing is committed. Before-edit copies of the files are in `/tmp/claude-0/s/949951425115/scratchpad/boat2/story/orig/`.
