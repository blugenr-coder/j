# Glitch hunt notes (#17 "Silent After Dark")

## act2 hunt (lines 12-23, shots S22-S44) - hunt2 agent
Shared files edited: **none**. Every fix is in `web/story/act2.js` (search for `hunt`). Stills at 0.2 / 0.5 / 0.8 of every shot and a
360x640 24 fps clip of 47.1-88.0 s were checked (scratchpad hunt2/). Page errors 0. Every new time is a word time W(line, 'word').

| line | time (s) | shot | glitch | fixed |
|---|---|---|---|---|
| L5-L12 | 49.6-50.7 | S23 | act2's `harkList` still had the old roof-7 stances (`shift [0, 4.0]` = torso inside the steeple); the "Six" hop took off from inside the steeple. Mirrored act1's fix (`shift [0, -5]` back of nave, then `stance(7)` on L5 THUMP). | y |
| L12 | 47.3-49.9 | S22 | Mia half out of the left edge (face cut) while the glass flips / smashes; and the act1 -> act2 cut (47.30, "Then") kept act1's L11 angle, so it read as a stutter. Re-framed: L toward Mia, lens ~25 deg round to Daniel's side (both faces + the glass readable). | y |
| L13 | 51.6-52.7 | S24 | Eyes at ~45-60 % of frame height, Mia's face tiny under Daniel's arm. L dropped 0.5, lens 0.2 lower: eyes ~30 %. | y |
| L14 | 54.5-56.0 | S26 | Daniel half out of the right edge (on the HIC crash-in his face was cut). L toward him, 1.25x wider. | y |
| L16 | 60.7-63.4 | S30 | Daniel's masked head cut by the right edge. Same re-frame (1.2x). | y |
| L16 | 64.5-65.3 | S31 | On "One" the Hark (landing on roof 1) left the frame top-right. The lens now pans with the hops (L x -17 -> -12 between 'two' and 'one'). | y |
| L17 | 66.8-68.2 | S33 | "Its ear pressed to their chimney" but the ear stayed ~6 m above the chimney top (plain stand pose). From the 'its' cut the Hark crouches over roof 1 and lays its ear against the chimney top (`H.earDown`, the well solver; 'its' -> 'pressed'), L lowered to the chimney. | y |
| L20 | 75.5-76.9 | S38 | The patting fingers were invisible: they followed the arm's end tangent down INTO the pillow. The hand now sits 0.3 higher with the fingers laid along the pillow top; lens higher + closer. | y |
| L20 | 76.9-78.6 | S39 | The porch / white siding read as daylight (luma 125-132 at exp 0.62). Exposure trim 0.5 (luma ~115). | y (partly: still the brightest act2 shot) |
| L21 | 79.0-80.7 | S40 | The running kids were cut by the left edge from 79.5 s on (L ran 3.5 m ahead of them). L x + 2.0. | y |
| L23 | 85.0-87.9 | S43/S44 | Mia (piggyback) completely hidden behind Daniel: he stood square to both lenses (ry PI). He now stands 40 deg turned (ry PI - 0.7) and the 'right' lens moved 1 m east: Mia over his shoulder in both shots. | y |

Also checked in the 24 fps clip: no single-frame flicker in 47.1-88.0 s (the one frame-diff spike, 67.14 s, was the ear press;
it first snapped in 4 frames, now it is linear 'its' -> 'pressed' + 0.4 inside earDown's own easing). Darkest frame luma 70.

Not fixed / judged acceptable (see the hunt report): the act2 -> act3 cut (87.86) changes Daniel's facing (act2 turns him 40 deg,
act3's first shot stages him square; act3 owns that pose). act2's median shot is 1.74 s (the countdown section is cut faster than the
2-2.3 s target on purpose); S40 / S41 show the kids from behind (their faces are not readable while running); S39 still shows
Daniel sitting on the sill with Mia hidden inside the room for ~0.6 s; the S43 'above' shot is a low look-up with the kids in the
bottom 30 % of the frame (it shows the Hark right above them).

## hunt3 - glitch hunt over act3 (lines 24-35)
Edited ONLY `web/story/act3.js` (no shared file). Backup of the file before the hunt:
`/tmp/claude-0/s/949951425115/scratchpad/s17hark/hunt3/act3_orig.js`. Every new time is still a word time (W / SLAM()).
- act3's install loop now applies a per-sub-shot `exp:` trim after look() (the same convention as act2); used once (L24 'glasses' 0.86).
- L32 now has TWO sub-shots: 'slam' (@0) and a new 'screw' insert at 'screwed' (one extra cut, +1 shot: 66 shots in all).
- The lid impact is at `W(32,'slammed') + 0.03` (act3 `SLAM()`, also passed to well.at as K.slam); cues.js slam17 stays at 'slammed' - 0.02.
- L35 poses the lid with its own hop (0.12 m / tilt 0.11, 2.4x world17's) at the same lidHops word times as cues.js HOPS.
- OPEN, shared (not fixed): Mia's r17_huge / r17_hic face textures (faces/r17_huge.png, r17_hic.png) draw two thick black rings
  that touching read as GLASSES on Mia (looks like Daniel's) in every close shot of her; a fix belongs in src/faces_r17.py (thinner
  rims or a gap between the eyes), all acts use them.

| line | time (s) | glitch | fixed |
|---|---|---|---|
| L24 | 89.5-90.6 | The fingers crossed the glasses ~0.26 s BEFORE the 'glasses' crash-in landed (lens empty at the zoom). Brush window re-centred on W(24,'glasses'). | y |
| L24 | 89.5-91.6 | Mia (piggyback) only a scalp behind his head. The lens is now three-quarter and higher, so her face shows over his shoulder. The hand comes from screen-left (the new lens had the palm filling it). Exposure is trimmed 0.86 under the strip light. | y (her hair still reads pale under the strip light) |
| L24 | 87.9-89.5 | The sweep wide was low with half the frame asphalt, and the kids were cut by the right edge. Lens raised and pulled back. | y |
| L25 | 92.3-93.3 | The Hark's resting right hand / arm lay on the kids' run path (the arm crossed Daniel at 'over'). armReach -2. | y |
| L26 | 94.9-96.6 | Mia cut by the left edge in the screw shot. L 25 % toward her, lens 0.35 back. | y |
| L30 | 109.7-110.9 | Mia hidden behind a Hark leg in the echo wide. Lens moved 1.4 m east. | y (partly: her back is to us) |
| L31 | 115.6-116.4 | The folding legs went THROUGH Daniel (the kids stood on the dive path in front of the well). The kids now stand behind the well, and both lenses were re-staged from the east. The dive wide now includes the ear and the arm entering the shaft. The crane -12 on 'all' (sky-only frame) was replaced by a push. | y |
| L32 | 117.39-118.2 | No slam on screen: the lid was already down on the first frame (the ramp started 0.35 s before the word, before the cut). The T-bar's end then sat in Daniel's mouth for 0.7 s. Now the lid is held up and drops at slammed+0.03, a side lens is used, and there is a new 'screw' insert at 'screwed' (T-bar turning, face + glasses above the hand). | y (0.5 s of his face in profile / behind his hand in 'slam') |
| L32 | 117.4 | Mia's head filled half the new side lens. Moved her to his other side. | y |
| L33 | 121.2-122.8 | Mia's signing hand went into Daniel's arm. Kids 0.25 m wider. | y |
| L27 | 100.2-101.9 | The big-scare shot was frozen and read as a still (1.8 s). Push on 'face'. | y |
| L35 | 127.6-131.3 | Lid hops invisible (lid ~10 % of the frame, 0.05 m hop). The lens is closer, and act3 poses its own hop (0.12 m, 2.4x) at the cue word times. | y |
| L27-31 | - | Mia's 'huge' / 'hic' faces read as glasses (shared faces). | n (shared, see above) |
| L28/L32/L35 | - | The well roof's eave shows as a dark band at the frame top in the under-roof lenses (S53, S54, S65 and L32 'slam' at its 20 %). | n (framing, no intersection) |

## hunt1 - glitch hunt over act1 (lines 0-11, shots S01-S21)
I edited only `web/story/act1.js`. No shared file was changed; search for `hunt` and the changed lenses. Backup of the file before
the hunt: `/tmp/claude-0/s/949951425115/scratchpad/s17hark/hunt1/act1_orig.js`. Every new time is a word time
(W(line, 'word') plus small offsets). I checked stills at 0.2 / 0.5 / 0.8 of every shot, plus a 360x640 24 fps clip of 0-47.3 s,
frame by frame around every cut and with a frame-difference scan. Page errors 0. The darkest frame has luma 66 (clip) / 68.7 (final stills).
- One act1 build-time change reaches beyond act1's own shots: act1 hides the mailman's hair accessory
  (`crowd_19_Accessory_(hair)`) once at load. Only act1 uses 'mail'.

| line | time (s) | shot | glitch | fixed |
|---|---|---|---|---|
| L1 | 4.8-6.4 | S03 | The mailman's cap was swallowed by his big curly hair. It popped in only while his head pitched forward in the sneeze (5.3-5.9) and vanished again: a cap flicker, and his cap then turned up in the S04 pile. Hair hidden: the cap now reads the whole shot. | y |
| L1 | 4.8-6.4 | S03 | The lens was 2.4 m from the head: the legs filled the frame, the face sat at the top edge and the sneeze read as a torso. It is now a 3.5 m wide shot with the whole man, his bag and the porch, and the head in the top third. | y |
| L1 | 6.4-9.1 | S04 | The socks read mostly as a cap pile. The lens is a little lower and closer. | partly (navy socks on grey boards are still low contrast; the pile model is shared) |
| L2 | 12.4-14.3 | S07 | The ear was cut by the frame top. The lens is pulled back and the look point raised, so the ear is whole. | y |
| L2 | 12.4-14.3 | S07 | `H.stance(4, { shift: [1.6, 0] })` put two of the Hark's four feet off roof 4, on the street between the houses (raycast: no roof under them). Shift 1.2: all four on roof 4 (probe: 0.00 m above Cube297). | y |
| L3-L4 | 14.3-18.0 | S08 | A high, far two-shot: the rug filled half the frame and the kids were small. On the "mia" push Daniel's head left the frame, and on the "Hic" crash-in Mia's face was cut by the left edge. The lens is now closer and lower, and the look point slides onto Mia on "mia", then onto her face on "Hic" (Daniel's shoulder in frame). | y |
| L5 | 23.3 | S11 | THUMP had only a shake. A snap crash-in on "thump" was added (0.82, 0.3 s). | y |
| L6 | 25.1-26.4 | S12 | The red-haired neighbour's signing forearms covered her face. The lens is higher (2.35 m) and both signers are turned 15 deg more to the lens: hands under the faces. | y |
| L6 | 26.4-28.2 | S13 | The tiptoeing family was tiny, high in frame, over half a frame of empty asphalt, and the socks were unreadable. The lens is closer and level at hip height, and the family is spaced tighter (1.1 m) so all four fit. | y (Mom's face is still half behind her raised arm in profile) |
| L8 | 31.9-35.0 | S16 | The plant: the tiny roof was cut by the frame top, and Dad, bent over the screw, showed only the top of his head. A low look-up lens now shows the whole roof. Dad glances up from the screw (head +0.7 rad), so his face reads. | y (for ~0.4 s mid-crank his arm crosses his face) |
| L9 | 35.0-36.6 | S17 | The open lid stood leaning on the ring in the lens foreground, covering the left third of the frame. Dad was hidden behind a roof post, and Daniel's face looked down into the shaft. Now the lid lies on the cobbles beside the ring, Dad stands behind Daniel clear of the posts, and Daniel looks up grinning at the echo. The lens is the centred front view. | y |
| L9 | 36.6-39.3 | S18 | The slap shot never called `well.pose`, so `lidAt` (the slam target) was whatever the previously drawn frame had left: it depended on render order (non-deterministic). Also, the screw stayed behind on the ring while Dad held the lid up. Now `pose()` runs first every frame, and the screw rides on the lid (backed out 3 turns). Daniel was cut by the right edge: the look point moved toward him. | y |
| L10 | 39.3-42.1 | S19 | Mom's scare was `armsOut` = arms straight out sideways, which read as a T-pose, and Mia was cut by the right edge. Mom now springs out with her arms up and claw hands (BOO), in a wider two-shot. | y |
| L11 | 44.1-47.2 | S21 | The catch: the lens was 3.8 m away and low, so the tiles filled the bottom half and the glass on the foot was a few pixels. The lens is closer, and from "slipped" to "caught" the look point slides onto the glass on the sock foot. | y |

Not fixed / judged acceptable: the S01 hook shows the Hark small (about 6 % of frame height) behind the church nave. It reads
because of the pink ear, and S02 crash-ins on "finds" at 3.0 s. Mia's round-eye face textures read a bit like glasses (shared,
see hunt3). S03 is bright for a night flashback (luma ~135, the kflash grade). The S05/S09/S10 street wides keep the Hark at
about 8-10 % of frame (the countdown is told by distance).
