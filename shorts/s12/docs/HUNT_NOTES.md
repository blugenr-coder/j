# Glitch hunt: lines 0-15 (act1)
Scratch: /tmp/claude-0/s/949951425115/scratchpad/s12t/hunt1/ (r1 = the stills before the fixes, p1-p6 = the probes after them, clips/)
I changed only web/story/act1.js. sets.js, kit12.js and cast12.js are unchanged. The original act1.js is in the scratch dir (act1.orig.js).

| line | time | glitch | fixed |
|---|---|---|---|
| 2-3 | 8.5-12.4 | a bridge hand-rope ran through Daniel's legs at the porch rail (S03/S04) | yes: rail moved to (-0.8, 62, 18.7) |
| 7 | 23.4-24.9 | "Her hand slipped out of mine": shot from under the stub, Mom's raised hands held nothing and Daniel was hidden by the branch | yes: the lens is now above, on the hang side. Daniel lies on the stub holding Mom's hand, the bracelet is big and yellow, and Mom looks up at him (head rotateX 1.0) before she drops |
| 14 | 48.8-50.2 | "his eyes kept closing": the lens saw the crown/back of Dad's head, so his eyes never showed | yes: side lens at his head height, head turn -1.3; the tired / closed eyes read, and Mia's face too |
| 15 | 50.2-52.2 | back-of-torso close-up of Daniel; the fog and Dad were not readable | yes: higher lens looking down over Daniel hanging from Dad's hand into the fog |

## Hunt lines 15-30 (act2.js; one shared-file change in kit12.js)
- **kit12.js (shared, announced):** the hands field from above (`buildHands`, people `s`) is scaled x0.8. The arms were about 4x
  a cast member's arm, and the near ones were twice the size of Daniel's arm in S28 (55-57 s). "Hundreds" still reads at 57.8 s.
- act2.js `hangStage` (lines 16-20): Dad's head now lifts (rotateX 0.5, +0.13 u). It sank 0.15 u into the branch, face pressed
  down. Mia's head turns out of Dad's back. Both faces now read in S30/S31 (58-64 s). Act1's hang (13-15) is unchanged.
- act2.js SH[21] (the fall): the rain call sat inside a // comment, so the fall above the fog had no rain. It is now live.
- act2.js S44 (line 28): the lens moved to -x and the ring's gap moved with it. Before, Mom's body hid the joined hands and
  Daniel's arm read as poking her.
- act2.js S41 (line 26 "It was above them"): v3's one-hand reach to the bark fell short and read as a salute. Now both arms go
  up the trunk (handsUp).
| 6 | 22.6-23.4 | on "mom" the crash-in plus the mom-track/crane dragged the lens into the stub's bark (frames full of bark, a splinter in the lens) | yes: track and crane removed, crashIn 0.6 -> 0.4; the snap, Mom dropping and the empty stub read |
| 6 | 21.1-22.4 | Daniel is cut off at the left edge (only a blue sleeve shows) | no: minor |
| 7 | 23.4-24.4 | Mom's face reads only partly (glasses) from the lens above | partly |
| 10 | 35.2-37.4 | Daniel's "scared" pose puts both hands at his head while Dad holds his arm | no: it reads as cowering |
| 13 | 45.4-46.9 | "If he let go, we'd fall": Daniel's face is toward the branch and Dad shows only as a yellow sleeve | no |
Clips checked: clips/mom.mp4 (21-28.4 s) and clips/house.mp4 (37.3-43.7 s): the collapse, the shake, the pull and the ladder look clean, and no character floats.

## Hunt: lines 30-42 (act2 30-31, act3 32-42)
No change to sets.js / cast12.js / kit12.js. Edits are in web/story/act2.js (line 31 lens) and web/story/act3.js (each marked `HUNT`).
- 31 hug: the lens behind Mom saw her right hand over Daniel's face -> lens from the side (both faces).
- 33/35/36 tip ladder: it hung off the branch tip between the bare tip forks (Dad's head went through a fork tube; Mia's arms lay
  across Dad's face in every side lens). The ladder now hangs off the branch's +side face at u 0.92; Mia rides lower (ladderRide);
  33 looks down the ladder from the branch (Dad + Mia faces up at the lens, the fog under them; no crane / no trk: both drove the
  lens into the branch / onto Dad); 35 is a far wide over the fog; 36's lens moved out (it sat on top of Dad); the drop now goes
  away from the branch.
- 37 Mom catches Mia: the lens in front of Mom showed the back of Mia's head over Mom's face; lens picked from an 8-way sweep:
  Mom's face + the bracelet + Mia lifted (Mia's own face stays in Mom's shoulder from every side).
- 38 Dad asleep: his face-up head read as a skull from the side / above -> lens at his feet, chin tipped to the lens, Mom + Mia
  kneeling past his head, Daniel moved in (a lantern hung over his face further back).
- 39 family: the lens sat under the lantern string (a black lantern underside + tassel over Mom's face) -> family 9 u out from the
  house (inside the string ring), lens 6.3 u off.
- 40 / 42 hands up: SET.handsUp left Daniel's arms in a 30 deg V, hands below his head top (a shrug) -> armsUp() (reach2 straight up);
  40 raises 0.45 s earlier, the pull-out no longer dollies back (he ended tiny).
- 41 kid: at u 0.7 the dead stub at u 0.66 read as a brown cube floating by the kid's hand -> u 0.77.
