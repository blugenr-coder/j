## hunt3: GLITCH HUNT lines 25-36 (act3.js only; no shared file changed)
Method: stills at 0.2 / 0.5 / 0.8 of every act-3 shot (r0 before, r1-r5 after), a 360x640 24 fps clip of 95.5-147.8 viewed 5 frames round
every cut + a single-frame flicker scan (only hit: 120.04 = the BONK shake, intended). Page errors 0 on every boot. A temporary dev hook
(window.__A3 / __A3H) was used and is removed. Every change is tagged `hunt3` in web/story/act3.js. Times are story seconds.
| line | t | glitch | fixed |
|---|---|---|---|
| 25 | 95.9-97.3 | hands: flat stone wall over 4 backs, no scale | y (lower, looking up the robe; still 3/4 backs) |
| 25 | 97.9-98.6 | Mayor: his own arm hid his face after the snap | y (faces the lens, lens 4.0-3.5 m) |
| 26 | 100.7-101.8 | Daniel 'up': head tilted back = hair only, face under the caption | y (up 0.22, frontal lens) |
| 26 | 100.7-101.8 | (first fix try) lens inside the house_0_1 pole half; v8 standing in the FAMILY pole half (z -4) | y (Daniel to (-3,0), extras z -1.9..-2.5) |
| 26/30/31/35 | 103.6, 116.9, 121.1, 141.1 | wides at y 10-12 behind the south tree belt: trees filled half the frame | y (y 22-26) |
| 28 | 108-111.6 | Daniel's stop spot (0,0.8) had his feet in the house_0_1 pole half end (0,1.4) | y (STOPX -1.2, STOPZ 0) |
| 28 | 109.1-111.6 | 'STOP PUSHING' arms near horizontal = reads as a T-pose | y (V: 2.7 / 0.42) |
| 28 | 109.17-109.25 | crowd extra v7 (3.2,4.2) filled the lens on the 'stop' crash-in | y (v7 -> (2.6,6.8)) |
| 28 | 109.2-110.9 | lens low behind a lying pole half, crowns not read | y (lens moved; pole now only in the frame corner) |
| 29 | 113.5-115.7 | pull: Dad hidden, Mom side-on | y (az 75-62) ; Mia still mostly hidden by her arm: n |
| 29 | 115.7-116.9 | let go: high lens, heads low in frame, backs | y (eye-level, in front: faces as they turn) |
| 31 | 121.1-124.1 | the BONK dust ring hid the touching crowns; the 'under' shot was all dust / confusing | y (ring 2.5 s on in L31; under = straight up from the street middle) |
| 32 | 125.9-127.4 | Mayor at (3,2): his back in the house_0_1 pole half | y (3,3) |
| 32 | 128.5-131.3 | sun: kings not in frame; Daniel's hand hid his eyes; v6 stood IN a pole half, v7 touched it | y (tilt down from the sunlit A-frame, low lens, extras moved) |
| 33 | 131.3-133.2 | lean: Dad + Mom stood in the GRANDMA pole half (z 4); lens on a pole cap; pairs unreadable | y (restaged on king a's plaza by the hem, heads turned to the lens) |
| 34 | 135.7-136.9 | kitchen wide: faces ~4 % of the frame | y (closer) |
| 35 | 138.6-141.1 | 'back to back' stood in a V, both facing the lens; FAMILY pole half filled the frame bottom | y (truly back to back, heads to the lens, lens over the pole) |
Residual (not fixed): L25 hands still shows backs (Daniel's glasses not visible there); L28 'stop' one-word caption sits on Daniel's face
~109.2-109.7; L32 sun Mom at the left edge, Mia's face behind her squint hand; L33 Mr. Gary waves from inside the mailbox, does not
climb out; L25 the Mayor's stub lies in the yard (not in his hands) after the snap; distant rain streaks in the sun shots (world21 design).

## hunt1: GLITCH HUNT lines 0-11 (act1.js only; no shared file changed)
Method: stills at 0.2 / 0.5 / 0.8 of every act-1 shot (r0 before, r1/r2/fin after), 540x960 frames at 24 fps for 2-3 frames either
side of every cut L0-L12 (cut strips), plus lens sweeps (8 azimuths) for the crew / wedding / night-shift shots. Page errors 0 on
every boot, including the final clean boot (no TEST hook). A temporary dev hook (web/test/h21a1.js + h21a1p.js and a `window.H1OV`
lens override line in act1.js) was used and is removed. Times are story seconds. Act1 now has 28 sub-shots (L3 'slip' was split:
'slip' @ 'every' + 'boom' @ 'boom').
| line | t | glitch | fixed |
|---|---|---|---|
| 0 | 0-2.4 | HOOK: frame 0 was a stone wall (king a frontal, close) with one extra cut by the frame edge: no street, no crowd, no push | y (behind the north crew on house_-14.5_-1: their backs + pole, the family pole, the whole king a + crown, the street; eased pull-back) |
| 0 | 0.6-2.4 | DS drift's push dollied the crew out of the bottom of the frame | y (hook drift push 0) |
| 2 | 10.1-13.1 | drone: kings at the frame edges, half the frame empty grass; a closer try was a twin of THE METER | y (diagonal drone from the south-east: both kings + crowns, the town tiny between) |
| 1 | 8.4-10.1 | Mr. Gary's face ~5 % of frame | y (closer, eyes higher) |
| 3 | 17.4-19.2 | slip: crew tiny at the left edge, the slip unreadable; BOOM was all robe, no head | y (slip: lens on the crew; new 'boom' sub @ 'boom': low under king b, head + crown, pebbles, crash 0.62) |
| 5 | 23.1-24.7 | 'set': the book a few pixels; book later sat under the caption band | y (closer; look point lowered: book above the caption) |
| 6 | 27.80 | 'shrug' cut on "Close **it**!" (1st 'it'), not on "It stands" | y ('it#1', lens keys W(6,'it',1)) |
| 6 | 26.7-27.8 | Mom's free arm out at ~45 deg (T-ish) | y (aim 0.12 / -0.18 after momPoint21) |
| 6 | 28.3-30.2 | shrug: Daniel + book small; later under the caption | y (d 1.15-1.0, look lower) |
| 7 | 30.2-31.4 | Mia's two tiny roofs small / under the caption | y (closer, higher, look lower) |
| 8 | 37.4-39.3 | cake: camera at table height = the kid read as a severed head on the table | y (arc from behind-side: bent body, hands, pole, round to his face on the cake) |
| 10 | 42.2-45.1 | wedding: pole + fence hid both faces (backs, hair) | y (lens ahead on the yard side, heads turned to the lens via couplePush21 `look`; wider 'couple', closer 'kiss') |
| 11 | 45.1-45.9 | night porch: Daniel's free arms up and out (T-ish) | y (arms hang, aim 0.12) |
| 11 | 45.9-46.9 | couch: front view read as zombie arms over a white box | y (side lens: Dad asleep with the paper on his lap) |
| 11 | 46.9-48.3 | hold: from the front Mia hidden; a later try was a jump cut into act2's L12 'nod' | y (east of the pole: Daniel's face, Mia beside; differs from 'nod') |
Residual (not fixed): L5 the book is already standing on the table while Daniel's hands come down (no hand-to-table placement);
L11 hold Mia is seen 3/4 from behind (she pushes facing the pole; her face reads in L12); L9 'sleep' / L11 'couch' night rooms are
bright (luma 150-170, lamp-lit rather than night-dark); L1 pancake shot has no king in frame; L7 Dad's shoulder push on the near
vertical FAMILY pole (street21 aims it at the shoulder 50 m up) reads as "arm up on the pole"; L10 the pole still fills the right
third of the 'kiss' frame; meter (shared SET.meter21) crowns sit close to the frame edges at 25 deg (unchanged, shared).

## hunt2: GLITCH HUNT lines 12-24 (act2.js only; no shared file changed)
Method: stills at 0.2 / 0.5 / 0.8 of every act-2 shot (r1 before, r2/r3 after, `fin` = clean boot without a TEST hook, page errors
0), a 540x960 12 fps pass of 48.28-95.87 (572 frames) looked at 3 frames either side of every cut, and lens sweeps (orbit at 6-8
azimuths) for the shove, nod/slip, flagpole, Mia, back-to-back, kitchen, jewel and BOOM shots. A temporary dev hook (web/test/hunt2dev.js
+ a `window.__OV` lens override line in act2.js) was used and is removed. Every change is tagged `HUNT2` in web/story/act2.js.
Sub-shot tags / `at` words are unchanged, so the cut list is the same. Times are story seconds.
| line | t | glitch | fixed |
|---|---|---|---|
| 15 | 59.1-60.2 | shove: from az 300-322 Daniel read as standing apart from the pole (his shoulder hidden behind it) | y (az 336-352: shoulder on the shaft, face front) |
| 16 | 62.9-63.9 | slippery hands: tight crop, heads at the frame edge | y (4.8-4.3 m, was 3.8-3.4); faces still mostly backs |
| 17 | 65.36-65.45 | BOOM: the first frames before the crash-in had the church's standing flagpole as a white bar across the left of the frame | y (lens moved into the road, z -2); a thin bit of it remains in the top-left corner for 1-2 frames |
| 18 | 69.1-70.7 | flagpole: the 6-person crew stood inside each other (1-17 part clashes per pair) bunched at the butt; the crew was solved on last frame's / the STANDING flagpole (world21 poses it after the stage); a lamp post stood in front of them | y (flagpole posed with SET.W21.flagFrame before reading its grips; two pushers, one each side, 1 hand-hand touch left; the heave starts 1.5 s before L18 and lands on 'jammed'; lens az 100-118) |
| 20 | 77.17-77.25 | BOOM: first frames had a pole, a lamp post over the king and an extra cut by the frame edge | y (lens into the road, z 2.5); an extra at the left edge for 1-2 frames |
| 20 | 78.3-80.3 | jewel: the lamp post stood in front of Grandma; (first fix try further west) the bouncing jewel filled the lens before the cut | y (x -9.4..-10.0: lamp left of her, jewel only clips the top-right corner) |
| 21 | 82.9-85.0 | kitchen: Mom alone against the floor, the book on the sill out of frame (the spoon pointed at nothing) | y (Mom 0.6 m nearer the sill, lens from Daniel's side: the red book at her spoon tip, eyes ~42 %) |
| 22 | 86.3-87.4 | Mia: on "can't" her sliding arm covered her whole face | partly (az 128-146, el 16: eyes read, mouth still behind the arm) |
| 23 | 88.93 | 'turn' (az 48-64) -> 'b2b' (az 56-70): a jump cut; Mia hidden in both | y (turn = the profile, the two backs together; b2b = his face 3/4 front) |
| 24 | 93.92 | 'crack' -> 'chain': both straight down the street axis, a near jump cut | y (chain = the high diagonal from the south-east) |
Residual (not fixed): L12-L15 "night" reads as overcast dusk (shared fnight look, as act1 L11); L12 nod / slip Mia is seen from
behind (she faces the pole; sweeps found no face angle, her face reads in L22); L14 a rolling apple crosses high behind the book;
L19 the Mayor's feet report 0.73 above the street because he stands on the crate (correct); L21 bent walk: Dad reads, Mom and Gary
are small/hidden, a pebble sits in the foreground; L21 the "windowsill" is the white ledge behind the sink, right of the window
(world21, also used by act3); L18 scrape: the robe/roof contact is on the far side of the roof from this lens; L23 b2b Mia's face
never reads (she faces the pole). The browser was killed several times mid-pass (external, not a page error); resumed each time.
