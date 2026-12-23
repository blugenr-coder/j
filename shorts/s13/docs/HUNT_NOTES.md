# Glitch hunt notes (#13)

## Lines 15-29 (act2.js lines 15-28 + act3 line 29), one pass
Shared-file change (announced):
- web/story/cast13.js SET.holdShovel: new optional `o.out` (tilts the planted shovel's top out to the holding side). Default 0:
  every existing caller (act3 rimCrowd / stare) is unchanged.

act2.js fixes (all pure in story time):
- L15 52.8-55.9: the dig freeze after "dirt" used calm 0.3, a ~0.15-stroke snap at TDIRT+0.3; now holds the stroke phase at the
  freeze (UFR), also in line 16's continuation.
- L17-18 59-63.5: Daniel's planted shovel grip covered his right eye; danHold passes out: 0.3 (grip beside his face).
- L19 64.1-66.06: the crash was shot from the guard's back with Mia hidden behind him, and the "Mia" crash-in finished after
  the cut. Now a profile two-shot from the open side behind Daniel, Mia side-steps round the guard on Daniel's side, and the
  crash-in on "Mia" is a per-frame lens move (65.51-65.81) onto her face 3/4, over Daniel's shoulder. The dissolve into line 20
  matches face on face.
- L22 72-75: the lens is 0.25 higher and the dolly is 0.6 (was 0.5): her reaching arm filled the lower frame. L23: faceCam up 0.4.
- L24-25 76.5-82.3: on the bed both kids' arms pointed straight at the lens (stock sit pose); hands now on the thighs (ARMLAP).
- L26 82.5-84.5: the two-shot cut both sitters at the frame edges; the lens is now kp+(0.7,1.35,3.9) aimed at kp+(0.15,1.0,0).
- L27 85.7-89.1: kids k6 / k8 have fringes over their eyes (blink unreadable); swapped for k0 / k4 (eyes clear, blinks read).

## Act 3 glitch hunt (lines 29-42, S44-S67), one pass

All fixes are in web/story/act3.js. No set or cast files were changed. Stills are at 0.2/0.5/0.8 of every shot, plus two
360x640 clips (104.0-116.7 s and 116.6-126.4 s) and the exact blink frames. Page errors 0; every frame has luma >= 71.

| line | time | glitch | fixed |
|---|---|---|---|
| 29 | 93.6-95.2 S44 | the bell close-up: the lens sat level with the sound rings (they swept through the lens as a translucent band), and a tower post stood in front of the bell | y: lens between the front legs, below the rings (they read as ellipses), fill 1.2 |
| 30 | 96.8-99.4 S44b | a low lens behind the guards hid the column ("behind us") | partly: elevation 7 -> 15, the column now shows between their helmets |
| 32 | 105.3-106.0 S50 | the whip to the third kid (k16) turned in place: k16 was small and Daniel's arm was at the lens | y: the whip also trucks the lens to 2.4 m in front of k16 |
| 33 | 106.0-108.0 S51 | the "fifty" crash-in was half covered by a grown-up's sweater; in the pull-out a grown-up (s5) was cut off at the bottom-right of the lens | y: clearAhead corridor from the crash-in kid to the lens + part() round the end lens (constant, pure) |
| 35 | 110.7-112.7 S54 | "for years": the open lid filled the frame and Mia was tiny in the trench | y: lens inside the covered tunnel end, looking out at Mia digging with her shovel and lantern |
| 35 | 112.7-114.9 S55 | D0's push carried the lens 40 % of the way to a far look point: it ran into Mia's raised arm and a bush | y: higher/wider lens, new drift DH (push 0.04) |
| 36 | 116.7-118.2 S57 | the kick: Mia stood 0.58 from Daniel and her arm crossed his body | y: they kick in a V (dir +-), the near arms hang, lens from Daniel's side |
| 37 | 120.1-122.3 S59 | the bell cracking: planks flew across the lens, a fallen tower log lay over it (any side lens is inside the wreck or under the hole's surface) | y: lens above the south rim looking down: the two halves + clapper read; the "stopped" push is 0.97 |
| 38 | 124.3-126.3 S61 | "hundreds": the pull-out ended over the wreck with a dozen far figures | y: from s0's face up to a high lens north of the cart: the whole rim crowd, the wreck, the guards |
| 38 | 126.3-128.2 S62 | "staring at the guards": the lens was behind a grown-up's head and the guards were tiny | y: over two grown-ups' shoulders from the north slope onto the guards' faces and gold sacks (DH drift) |
| 39 | 128.2-130.0 S63 | a planted dig-site shovel (set dressing, not floating) filled the frame; the dropped sacks did not show | y: high lens from the north slope: the dropped sacks, the spilled gold, the guards running off |
| 42 | 137.7-139.6 S67 | "crying" crash-in on Mia's profile | y: 3/4-front lens from Daniel's side, the tears read |

Checked and fine: the blinks (Mia's double blink 101.27/101.57, k10 103.84, k12 104.78, k16 105.50, the town waking at
122.85, Mia's last blink 136.98, then tears). Daniel wears his glasses in every frame he is in. Wax shows in the close-ups.
Sacks and lanterns are in the guards' hands. The tower drop and the shake are in clip 116.6-126.4.
Still open (minor): in S47 (99.4-100.8) Mia does not stand out from the crowd in the high shot. In S50 (104.2) Daniel's
sleeve and leg are at the right edge. In S62 the right grown-up drifts further into frame at the end.

## Act 1 glitch hunt (lines 0-15, S01-S23), one pass
All fixes are in web/story/act1.js (lenses and one extra's mark). No set or cast files were changed. I checked stills at
0.2/0.5/0.8 of S01-S23, the exact blink frames (18.45-18.70, 40.90-41.15) and four 360x640 clips (0-10.5, 15.7-21.3,
29-42.1, 42-56). Page errors 0; the lowest luma is 71 (S02).

| line | time | glitch | fixed |
|---|---|---|---|
| 0 | 3.8-5.4 S01 | "everyone ... asleep": the eased snap ended on an empty sidewalk and a fence. No sleeper and no Daniel were in the frame on "everyone" | y: the lens goes back up the street (1.2,3.5,23.6) looking at (3.9,1.3,7.4). The stiffened street crowd and Daniel at his door are both in. s8 moved from (-0.8,-2.5) to (-2.6,-7), out of the lens path |
| 6 | 24.9-27.1 S10 | tuck-in: a low lens at the foot of the bed. Daniel's black trousers and the duvet edge filled the lower half, and his face was hidden behind the duvet roll | y: the lens is higher and looks down onto both kids (Mia's face and Daniel's glasses read) |
| 6 | 27.1-29.1 S11 | ear squish: a top-down view. Mia's hair covered Daniel's face (her face was upside down) | y: 3/4 from the window side, higher. Both faces read, her hands are on his head and his wax shows |
| 3 | 15.8-18.2 S06 | the guard's raised lantern arm reads as a loose dark-blue slab across the sleeper's face | partly: wider and turned toward the guard. The arm is still a big shape in the right third, but the lantern now shows from 17.0 on |
| 0-14 | all | Daniel's hair is brown in S01 (av2_daniel) and black in later shots. It is the same mesh (one geometry uuid), so this is a lighting change (warm key vs. moon) | n: probes show one model. A warm key at 1.0 made the hook too dark (L73), so I kept it at 2.6 |
| 10 | 40.3-42.0 S17 | a dark smudge under Daniel's chin (the hoodie collar's shadow) looks like a beard at 540 | n: it is the hoodie texture, not a face glitch |
| 13 | 47.9-49.3 S21 | a waist-up shot of a digger's torso. The shovel and splinters read, the face is half off frame | n: OK by the brief (no hand close-up); the shovel shaft is in his fists |
| 14 | 49.3-51.3 S22 | the guards' sack read | n: checked from the side; the sack sits at the fists, nothing through the body |
| 4 | 18.48 S07 | the blink is readable: the eyes are closed for 2 frames in a close medium, then the gasp | n: OK |
| 10 | 40.95 S17 | Daniel's blink on "wins" is readable (eyes closed 40.97-41.05, glasses on) | n: OK |

Daniel wears his glasses in every frame I checked; his wax is in his ears and not floating. No T-poses and no props popping in the
four clips.
