# #12 "You Go, I Go" shot list

The authored cut for #12 (Lake Night): **54 shots over 118.49 s**, act 1 = lines 0-13, act 2 = 14-27, act 3 = 28-41 (line numbers are
0-based `idx`, as in `build/timing.json`; SCRIPT.md's # = idx + 1). It replaces any older `docs/shotlist.md` from the s11 fork.

- **Runnable form:** every camera key below is in **`web/test/sl12.js`** (`TEST=sl12`), as the `SUB[0..41]` sub-shot lists, on top of a
  STAND-IN staging (the minimum needed to judge framing, light and blocking; the shot functions there are not the acts). Act authors copy
  the `SUB` lists into act1-3.js and stage for real with docs/STAGING.md and the `E.SET.C` helpers. The stand-in staging is a useful
  starting point (positions, facings, lantern lights per shot) but it skips several actions (see section 5).
- **Timing:** the Piper PLACEHOLDER voice (docs/VOICE_12.md), total 118.0 s + tail. Every cut and beat is keyed on a WORD (`'mom'`,
  `'not#1'`, `"kid's"`, `"don't"`), so the user's recording moves the cut with it. Word keys are lower case with punctuation stripped
  (`"grown-ups."` -> `grownups`, `"MOM!"` -> `mom`, `"Mom's."` -> `mom's`). Times below are the placeholder's, as the engine cut them.
- **Coordinates:** world (no `fr`), from web/story/sets.js: square SQ (0,0,9), table + bowl (0,0.94,13.5), mayor behind it (0,0,14.9);
  dock deck y 0.45, z -7.5..-14.6, |x| < 1.15; shore row z -7.4; moored boat (0.4,0,-16.2); boat on the lake BP (0,0,-40) bow +X;
  eye EP (0.4,y,-50.5); kitchen KIT (400,0,0); bedroom BED (460,0,0). Facing: ry 0 faces -Z, ry PI faces +Z (the town), PI/2 faces -X.

## 1. Global rules

- **Lens:** fov 85 on every shot (`CAM.fov` in sets.js). Roll 0. No zoom: crash-ins are dollies (`B.crashIn`).
- **Drift presets** (top of sl12.js), always on:

  | Preset | Value | Use |
  |---|---|---|
  | `D0` | `{v:0.25, yaw:0.4, pitch:0.15, push:0.25, mode:'wander'}` | L within ~4 u (most shots) |
  | `DF` | `{v:0.2, yaw:0.12, pitch:0.08, push:0.2, mode:'wander'}` | far L, high wides, long lens travel |
  | `DR` | `{v:0.07, yaw:0.5, pitch:0.2, push:0.3, mode:'wander'}` | dread holds: S03, S07, S28, S38, S41, S48 |

- **Moves:** an eased beat about every 2 s on top of the drift (86 beats on 54 shots, 0.6-0.9 s each; pushes 0.6-1.4 s). Beat makers:
  `crashIn` 0.5 s inOut, `pullOut` 0.6-0.8 s out (snap), `orbit` 0.7-0.8 s, `crane` 0.6-0.8 s out, `whipTo`/`whip` 0.6-0.9 s,
  `push` 0.5-1.4 s, `{P, lookTo}` lens travels 0.8-0.85 s inOut. Never crane or orbit round a far L: the lens travels with `P`.
- **Crash-ins: 7**, x0.42-0.6 (= x1.7-2.4 closer) on peak words, each followed by a snap pull-out in the same or next shot:
  **never** (S03), **purple** (S16, the DANIEL slip), **Mia** (S30, under the seat), **eye** (S33), **looked** (S39), **MOM** (S44),
  **Nobody** (S54). "MY" (S10) is a push only.
- **Cuts:** line cuts at the first word + `CAM.cutOffset`; mid-line cuts (`at:` a word) at word - 0.04. All cuts are on sentence starts
  except S02 (on "midnight", the hook's end, a motivated cut to the clock). **Recommend `CAM.cutOffset = 0.03` in sets.js** (it is the
  engine default -0.05 now, i.e. one frame before the word; the reference cuts 0-2 frames after).
- **Hook:** S01, 0.00-5.70 s unbroken, Daniel lit and in frame from frame 1 (checked at t 0.05).
- **Dissolves: 7**, 0.15-0.18 s, each landing on a move: S06 (10.59), S12 (25.14), S21 (42.68), S26 (52.15), S38 (81.29), S46 (99.90),
  S50 (108.20). No dissolve is a time skip (the day -> night and next-year jumps are hard cuts).
- **Shake: exactly one**, `shakeAt: 'wider'` on S43 ("The jaws opened wider", 94.54), with `riser: 0.45` and `thump: 1.4` on its cut.
- **Captions:** the engine's one-word lower-case captions (no SFX caption in this film). The readable slips (DANIEL S16, NOBODY S51/S54)
  are framed ABOVE the caption baseline (66 % height): L is aimed 0.4 below the slip.
- **Look:** `lakeNight` outdoors at night, `kitNight` / `bedNight` inside, `lakeDay` for S14 only. Every night shot has a warm
  `SET.lantern` within ~2 u of the faces on the camera side (listed per shot as "lights"); the boat sits in `SET.pool(0, ...)`.
  No vignette, flash, motion blur. `dof` is not used.
- **Sound:** music/user_bg.wav flat ~10 dB under the voice (engine default); a sub thump (`cut_hit`) + `cut_air` on every hard cut
  (engine, from the cut list); S16 and S54 `thump: 1.3`, S43 `thump: 1.4` + riser. Beds: `night` (square / dock), the lake lap bed near
  the water, `room_night` inside (cues.js `ambience`). Story one-shots suggested per shot for the sound owner (cues.js), only while the
  source is on screen.
- **Head classes** (head mesh height / frame height): **W** < 5 %, **M** 5-12 %, **C** 12-20 %, **X** > 20 % (crash peaks only).
  Per shot below = the main face at the checked still, measured in-page (`heads.json`; partly-cut edge heads ignored).
- **Faces:** Daniel always `dan` (glasses) except S49 after "glasses" (`danNG`). Mia, Mom, Dad, mayor as cast. Face swaps per shot.

## 2. The shots

Each entry: time (s) / length, lines (keyed words), in (C = hard cut, D x = dissolve), head class; set + cast + poses; camera
(P position, L target, beats as `word -> move`); sound; verified (still at the shot's middle, mean luma Y).

### ACT 1 (lines 0-13): S01-S19

**S01 HOOK** 0.00-5.70 (5.70) | L0 + L1 to "midnight" | in: frame 1 | M -> C -> M
- Square at Lake Night. Crowd c0-c13 in two rows (z 8.2 / 6.0) facing the table; front row Dad (-2.9,0,10.4), Mom (-1.0), **Daniel
  (0.9,0,10.6)**, Mia (3.0) all ry PI, face 'worried', lookAt the mayor's head. Mayor at (0,0,14.9) ry 0: ArmR 0.6 -> 1.6 into the bowl
  and up with a folded slip on "pulls" (2.69-3.6). Lights: lantern 0 (1.3,2.8,12.4), 1 (0.4,3.0,13.0), 2 (-1.8,2.8,12.2).
- Camera: P (2.0,1.95,12.6) L (0.9,1.8,10.6), D0, ease out. "town" orbit +14 (0.8 s) | "the" (2.49, lead -0.05) lens travels to
  (2.3,2.6,8.5) and turns onto the mayor (0,2.2,14.6), 0.85 s inOut (rises over Mia's head, 1.1 u clear of Daniel) | "one" push x0.88
  (0.8 s, out) | L1 "rows" crane +18 (0.8 s).
- Sound: square night bed + crowd murmur; no thump at frame 1.
- Verified: t 0.05 Daniel medium, lit, Y101; 3.6 / 4.6 the mayor lifting the slip over the bowl, Y102; 5.5 craned, Y108.
  Mid-frame 2.85 is mid-travel (houses), Y81.

**S02** 5.70-6.43 (0.73) | L1 "midnight." | C | none
- The square clock at 12:00 (`SET.clockAt(12, 0)`). Camera P (5.0,6.4,13.0) L (7.4,8.2,15.2), D0, push x0.8 at +0.05 s (0.7 s out).
- Sound: one low bell toll on the cut (clock). Verified Y88.

**S03** 6.43-7.59 (1.16) | L1 "And never comes back." | C | none
- The empty rowboat (ry PI/2 + 0.2) drifting -Z away from the dock, 0.6 u/s, the lantern on its floorboards (`lanternFloor`).
- Camera P (4.6,2.6,-18.5) L (0.6,0.4,-27.5), DR. **"never" crashIn x0.45** (lead -0.05).
- Sound: thump ducked ~half (dread), lake lap. Verified Y111 (boat + lantern pool readable).

**S04** 7.59-9.49 (1.90) | L2 "The rule: nobody looks." | C | M
- The shore at night: shore row c0-c11 (x -13.5..13.5, z -7.4/-6.9) ry PI (backs to the lake), face 'closed'; Mom (-1.0,0,-6.6),
  Dad (1.2,0,-6.4), mayor (-3.0,0,-5.6) also 'closed'. Lights 0 (0,3.0,-4.2), 1/2 (+-4,2.6,-4.6).
- Camera from the town side: P (0.8,2.2,-1.6) L (0,1.5,-8.2), DF, ease out. "nobody" push x0.75 (0.8 s) | "looks" whip -10 (0.65 s).
- Verified Y97: eyes-shut faces, the lake behind them.

**S05** 9.49-10.59 (1.10) | L2 "Not the grown-ups." | C | C
- Same staging. Camera P (-0.2,1.95,-3.2) L (0,2.1,-6.6), D0. "grownups" orbit +14. Verified Y98 (Mom + Dad, eyes shut).

**S06** 10.59-11.42 (0.83) | L2 "Not the kid." | **D 0.15** | C
- Daniel seated on the middle thwart (`C.sitOn`, ry PI/2, face 'closed'), lantern on his lap (`C.lantern(..,{lap:true})`), hands on
  thighs. Boat at BP. Lights 0 (-1.4,2.0,-38.6), fill 1 (-2.2,2.4,-38.2), pool 0 r 4.
- Camera P (-2.6,1.8,-37.0) L (-0.2,1.25,-40), D0. "kid" push x0.8 (0.7 s out). Verified Y81, head 12 %.

**S07** 11.47-13.60 (2.18) | L3 "Nobody knows what happens if you look." | C | none
- Still black water at BP, two faint rings (`SET.ring` 11.9 / 12.4) and a dim pool. Nobody.
- Camera P (3.2,2.2,-33.0) L (0,0.2,-40), DR. "what" push x0.82 (1.4 s, in). Lens >= 1.5 u above the water, not straight down.
- Sound: thump half, lake lap, then the 0.6 s hook pause. Verified Y86.

**S08** 13.60-16.96 (3.36) | L4 "I'm Daniel. This year, my little sister Mia turned seven." | C | C
- Kitchen night, birthday on (`SET.birthday(true)`: cake with lit candles, pie, balloons). Mia at SeatMia (sit, ry -PI/2-0.5, face
  'happy', clap 15.9-17.0). Daniel standing at (398.9,0,-1.2) beyond the table corner, ry PI-0.4 (toward the lens / Mia), face 'happy',
  lookAt Mia.
- Camera P (399.9,2.0,2.6) L (398.6,1.5,-0.4), D0, ease out. "sister" orbit -12 | "turned" push x0.8 (0.8 s).
- Verified Y119: Mia + the cake in front, Daniel behind the table. Heads 19-22 % (C/X: tight kitchen; the act may pull P back 0.5).

**S09** 16.96-18.34 (1.38) | L4 "Old enough for the bowl." | C | M
- Daniel turns to the LAKE NIGHT poster (ry -> -0.70 over 0.5 s), face 'worried' (smile drops on "Old").
- Camera OTS behind him onto the poster: P (398.1,2.4,0.6) L (401.6,1.85,-4.3), D0. "bowl" push x0.8 (lead -0.2).
- Verified Y104. **The poster prints MIRRORED from this side** ("LAKE NIGHT" reads backwards): sets owner, see section 6.

**S10** 18.34-21.88 (3.54) | L5 "But if the bowl was stuffed with MY name, it would pick me, not her." | C | M
- Bedroom night: Daniel standing at BedDanielEdge + (0.4,0,1.2), ry PI+0.3, face 'worried' -> 'f_c_brave' on "MY" with a small nod.
  NO hand on the chest (rigid R6 arms go through the torso) and NOT the point clip (T-pose).
- Camera P (459.6,1.95,2.6) L (458.2,1.7,-0.4), D0, ease out. "my" push x0.82 (lead -0.08) | "pick" orbit -16.
- Verified Y105, head 13 %.

**S11** 21.88-25.14 (3.26) | L6 "Every night at the kitchen table, I wrote "Daniel" on slip after slip." | C | C
- Kitchen night, no party. Daniel `C.write` at SeatDaniel (ry PI), forearms on the table, face 'normal'; the slip pile grows 6 -> 20
  (`SET.pile`) at the table centre.
- Camera P (401.9,2.25,1.4) L (400.0,1.45,-0.9), D0. "i" crane -10 | "slip" push x0.82. Medium; no hand close-up. Verified Y116.

**S12** 25.14-28.43 (3.29) | L7 "And Mia sat next to me with her purple crayon, writing "Daniel" too." | **D 0.15** | C
- Both writing; Mia `C.write` at SeatMia (ry -PI/2) with the purple crayon (`SET.prop.crayon`) in her right hand. Pile 24.
- Camera P (399.6,2.2,2.6) L (398.9,1.45,0.1), D0. "mia" orbit +14 | "purple" push x0.8 | "writing" orbit -12. Verified Y112.

**S13** 28.43-29.99 (1.56) | L8 "She copies everything I do." | C | C
- The copy gag (only one beat fits 1.56 s): Daniel pushes his glasses up (ArmR reach to the face at 28.9, 0.55 s), Mia copies 0.25 s
  later with nothing on her face. Pile 30. (Head-scratch and yawn beats of SCRIPT.md do not fit the line.)
- Camera P (400.9,2.0,2.4) L (399.2,1.55,-0.3), D0. "everything" push x0.78. Verified Y107.

**S14** 29.99-31.90 (1.91) | L9 "Then I dumped our whole pile into the bowl." | C | M
- Square by DAY (`lakeDay`). Daniel (-0.5,0,12.0) ry PI facing the table, reach 0.6; Mia (1.3,0,11.9) 'happy', armsUp 0.3. The pile on
  the table empties 18 -> 0 (30.3-31.2). (Slips falling into the bowl are NOT staged here: the act adds 8-12 falling slip copies.)
- Camera from behind the bowl: P (1.6,2.4,16.4) L (0,1.3,12.6), D0, ease out. "pile" crane -10 | "bowl" push x0.8. Verified Y121.

**S15** 31.90-34.20 (2.30) | L10 "On Lake Night, the mayor pulled out one slip." | C | W
- Square at Lake Night, full (crowd + family + mayor), clock 11:58; mayor's ArmR into the bowl on "pulled".
- Camera high wide from OUTSIDE the lantern strings: P (2.4,6.5,2.0) L (0,1.4,13.0), DF, ease out. "mayor" push x0.8 (0.85 s) | "slip"
  crane -6. The lens stays at z < 5 (the first string is at z 5.6): it never crosses a string.
- Verified Y97 (v5). The nearest string's lanterns brush the bottom edge at the end of the push: fine, but do not push further.

**S16** 34.20-36.65 (2.45) | L11 "It was in purple crayon. "Daniel."" | C, thump 1.3 | C -> X -> C
- Mayor holds the slip up at chest height (ArmR 1.5), DANIEL in purple crayon turned to the crowd / lens; crowd + family face 'shock'.
- Camera P (0.5,2.2,10.4) L (0,1.8,14.4), D0. **"purple" crashIn x0.55** (lead -0.05) | "daniel" pullOut x1.5 + crane 6 (0.7 s).
  DANIEL readable 35.58-36.65 (> 1 s) above the caption.
- Verified Y140 (DANIEL readable, upright, after the slip workaround in section 6).

**S17** 36.65-37.69 (1.04) | L12 "Mom grabbed me." | C | C
- `C.grab('mom','dan', (-0.6,0,10.6), PI, w)` with **side -1** (Daniel to her +X side, away from Dad), w 0 -> 1 over 36.75-37.1,
  Daniel 'scared'. Mayor still holds the slip.
- Camera P (1.8,1.9,13.0) L (0.1,1.55,10.4), D0. "grabbed" orbit -14. Verified Y105.

**S18** 37.69-38.69 (1.00) | L12 "Dad went white." | C | C
- Dad (-2.9,0,10.4) ry PI-0.3, face 'shock' -> 'f_c_terror' on "went" (the act adds the pale head tint).
- Camera P (-2.4,2.55,12.6) L (-2.9,2.45,10.4), D0. "white" push x0.8 (0.6 s out). Verified Y126.

**S19** 38.69-41.43 (2.74) | L13 "Mia stared at her crayon. She thought it was her fault." | C | C
- Mia (3.0,0,10.6) ry PI-0.6 (toward Daniel), crayon2 in her right hand at chest, headX 0.45 'sad' -> lookAt Daniel 'f_c_cry' on
  "She". Light 3 (3.6,2.6,12.6).
- Camera P (1.5,1.75,12.9) L (2.8,1.45,10.6), D0, ease out. "crayon" crane -8 | "she" orbit +16 | "fault" push x0.8. Verified Y100.

### ACT 2 (lines 14-27): S20-S37

**S20** 41.43-42.68 (1.25) | L14 "She ran off crying." | C | W
- Mia runs (`C.run`, R6 run clip) from (1.6,0,6) out of the square to the dark street (-14,0,-3.5); Mom reaches after her, Daniel scared.
- Camera P (3.4,2.4,8.4) L (-3.5,0.9,2.5), DF. "off" whipTo (-10.5,0.9,-2.8) 0.8 s out (follows her into the street).
- Verified Y86 (Mia small, running away). Run clip: a foot dips up to 0.09 at some phases (cast notes): wide only.

**S21** 42.68-44.41 (1.73) | L14 "Mom said she'd hide at home." | **D 0.15** | C
- Mom (-0.6,0,9.4) and Dad (-2.4,0,9.8) facing each other, Mom 'worried', Dad 'f_c_terror'. Light 3 (-1.5,2.8,7.4).
- Camera P (-1.6,2.2,13.6) L (-1.3,1.9,9.6), D0. "hide" orbit -14. Verified Y99.

**S22** 44.41-46.70 (2.29) | L15 "At the dock, they gave me a lantern and an oar." | C | C
- Dock night, boat moored. Daniel (0.25,0.45,-13.2) ry PI-0.2, mayor (-0.35,0.45,-11.2) ry -0.15. Lantern in the mayor's hand, to
  Daniel's right hand on "lantern"; the oar into Daniel's left hand at its middle (`at = (0,1,0)`) on "oar". Lights 0 (1.2,2.4,-11.6), 1.
- Camera profile two-shot from over the water: P (2.6,2.0,-12.6) L (0,1.6,-12.2), D0, ease out. "lantern" push x0.8 | "oar" crane -8.
- Verified Y87 (dock post in the lower frame).

**S23** 46.70-48.44 (1.74) | L16 "Mom whispered, "Sit still."" | C | C
- Mom (-0.35,0.45,-11.4) ry -0.6 and Daniel (0.2,0.45,-12.9) ry PI+0.6, both cheated 0.6 toward the lens; Mom headX 0.25 (leaning
  down to him), Daniel headX -0.25 looking up, lantern low in his hand.
- Camera P (2.4,2.0,-12.3) L (-0.1,1.9,-12.1), D0. "still" push x0.82. Verified Y87 (both faces).

**S24** 48.44-50.32 (1.88) | L16 ""Close your eyes. Don't look."" | C | C
- Same staging. Reverse OTS over Mom's shoulder onto Daniel: P (-2.2,3.1,-10.4) L (0.2,1.6,-12.9), D0. "don't" push x0.8.
- Verified Y99.

**S25** 50.32-52.15 (1.83) | L17 "Then every grown-up turned their back." | C | W
- From the water: shore row turns ry 0 -> PI in place (`C.turn`, staggered 0-1 s from 50.45), Dad 50.9, Mom (on the dock) last 51.2,
  all to 'closed'. Daniel on the dock end. Lights 0 (0.2,2.6,-15.2), 1/2 (+-5,2.6,-9.5).
- Camera P (1.6,3.8,-19.5) L (0,1.6,-8.5), DF. "turned" pullOut x1.35 + crane 6 (0.8 s). The moored boat fills the lower edge.
- Verified Y88.

**S26** 52.15-55.54 (3.39) | L18 "At midnight, I rowed out onto the black lake, my lantern low." | **D 0.15** | M
- The boat (ry PI/2, bow to -Z) leaves the dock end at 0.9 u/s; Daniel rows (`C.row`, oar `C.OAR_S` through both palms over the right
  gunwale, ph = 2PI t / 1.8), lantern on the floorboards, rings at the oar.
- Camera stern-high 3/4: P (-4.4,3.2,-20.4) L (0.3,1.0,-21.5), DF, ease out. "rowed" orbit +18 | "lantern" push x0.8.
- Verified Y80 (the row pose reads; oar vs gunwale checked by eye only, cast notes).

**S27** 55.54-58.09 (2.55) | L19 "Something rolled along the boat's bottom and hit my shoe." | C | C
- Boat at BP. Daniel seated (hands on thighs), 'worried' -> 'shock' + headX 0.4 on "hit"; the crayon rolls on the floorboards from the
  stern (local x -1.0) to his shoe (x -0.45), spinning, 55.7-57.1; Mia lying under the back seat (`C.miaUnder`), half seen.
- Camera from outside the hull, above the gunwale: P (-0.6,2.6,-36.9) L (-0.5,0.4,-40.0), D0. "hit" whipTo (-0.3,0.35,-39.75) |
  "shoe" push x0.82. Verified Y101.

**S28** 58.09-59.52 (1.43) | L20 "A purple crayon." | C | C
- The crayon at rest by his shoe in the lantern pool; Daniel looking down 'shock'.
- Camera P (-1.6,2.3,-37.6) L (-0.7,0.3,-39.8), DR. "purple" push x0.85 (0.7 s out). Floor level object, not a hand.
- Verified Y108 (crayon small but readable in the pool: the push lands on it).

**S29** 59.52-60.74 (1.22) | L21 "I lifted my lantern." | C | M
- Daniel lifts the lantern (`C.lantern` lift 0.15 -> 0.75 over 59.7-60.3), light 0 follows it. Mia under the seat.
- Camera P (-3.2,1.85,-37.6) L (-0.2,1.6,-40), D0. "lantern" crane +10. Verified Y83.

**S30** 60.74-62.62 (1.88) | L21 "Under the back seat... was Mia." | C | X at the crash
- Daniel's POV over the raised lantern: Mia lying under the back seat, face up, 'worried', looking at the lantern.
- Camera P (0.1,3.0,-39.0) L (-2.3,0.5,-40.0) (over his head, 0.9 above it), D0. **"mia" crashIn x0.6** (lead -0.06).
- Verified Y84 (Mia under the seat, fully inside the hull).

**S31** 62.62-65.99 (3.37) | L22 ""You go, I go," she whispered. "I copy you."" | C | M -> C
- Mia sits on the back seat facing him (ry -PI/2, `C.sitOn`), 'f_c_brave', crayon2 in her right hand, raised up-out on "I#1" (the
  lantern-high arm, clear of her face); Daniel seated, lantern half up. Light 2 (-1.6,2.3,-41.2).
- Camera P (-1.0,2.3,-35.4) L (-1.2,1.4,-40.0), D0. "go#1" orbit -14 | "copy" push x0.8 (0.6 s out).
- Verified Y77 (two-shot). The Mia close-up on "I copy you" (P (0,2.6,-41.2) L (-2.1,1.4,-40), checked Y100, `.../v5/S32.jpg`) was cut
  to keep 7 dissolves and a ~2 s median; the act may put it back as a hard cut on "i#1".

**S32** 65.99-67.33 (1.34) | L23 "The water started bubbling." | C | W
- Both seated, 'scared', heads turned to -Z; `SET.churn(0,-40, 66.0, 2.5, 4.5)` bubbles + rings round the boat.
- Camera P (7.5,3.6,-30.5) L (0,0.4,-41), DF. "bubbling" push x0.82. Sound: bubbling. Verified Y90.

**S33** 67.33-70.59 (3.26) | L24 "A giant eye, big as our boat, rose up beside us." | C | M -> X -> W
- Monster rise 0 -> 1 (69.3-70.3; a first glimpse at 67.6), churn at the eye. Kids 'f_c_terror' looking at it.
- Camera over the boat: P (3.4,2.7,-33.6) L (0.3,1.8,-47), D0. **"eye" crashIn x0.5** | "big" pullOut x2.0 + crane 8 (shows the boat
  next to it: "big as our boat") | "rose" crane +6. Sound: deep water swell under the rise. Verified Y90.

**S34** 70.59-73.48 (2.89) | L25 "Under it, jaws with teeth like fence posts slid open." | C | W
- Jaws up 0 -> 1 (70.7-71.6), open 0 -> 0.6 on "slid" (72.5-73.1). Kids terror.
- Camera wide profile: P (14.5,2.0,-40) L (0,1.5,-45), DF. "teeth" push x0.85 | "open" crane +4. Verified Y74.

**S35** 73.48-76.95 (3.47) | L26 "I did what Mom said. I sat still. I closed my eyes." | C | C
- Daniel seated, lantern on his lap, 'scared' -> 'closed' on "closed"; Mia seated behind. Monster up (open 0.6).
- Camera P (-2.9,1.8,-37.4) L (-0.1,1.35,-40), D0, ease out. "sat" push x0.85 | "closed" push x0.85. Verified Y82.

**S36** 76.95-78.12 (1.17) | L27 "Then I peeked at Mia." | C | M
- Daniel 'closed' -> 'normal' 77.2-77.7 (one peek) -> 'closed'.
- Camera P (-2.6,1.9,-36.8) L (-0.3,1.45,-40), D0. "mia" whip -14 (onto her). Verified Y80.

**S37** 78.12-81.29 (3.17) | L27 "She sat exactly like me. Eyes shut. Shaking." | C | C
- Mia on the back seat in exactly his pose: 'closed', hands on thighs, a small shake from "Shaking" (torso z 0.03 sin 40t).
- Camera OTS over Daniel's head onto her: P (0.2,2.6,-38.7) L (-2.1,1.3,-40.0), D0. "exactly" push x0.85 | "shaking" push x0.85.
- Verified Y114.

### ACT 3 (lines 28-41): S38-S54

**S38** 81.29-84.99 (3.70) | L28 "Every kid before us must have sat like this, while the town looked away." | **D 0.18** | W
- Both seated, eyes shut, lantern in his lap; monster up (open 0.3); the shore row far away with its back turned.
- Camera high 3/4: P (-1.4,6.5,-32.0) L (0.2,1.0,-42.5), DR, ease out. "before" pullOut x1.25 + crane 6 (1.4 s inOut) | "town" whipTo
  the shore (0,2.0,-12) (0.9 s). Verified Y69 (the darkest shot of the film, still >= 65).

**S39** 84.99-88.24 (3.25) | L29 "So I stood up, lifted my lantern, and looked right at it." | C | M -> X
- Daniel stands up (`C.standUp` k 0 -> 1 over 85.2-85.7, feet on the floorboards at BP + (-0.2,0.09,0.25)), lantern up (lift 0.3 -> 1,
  86.0-86.5), 'f_c_brave'; jaws closed (open 0) so the eye is clear; Mia still seated.
- Camera low hero: P (-3.4,1.6,-35.4) L (-0.1,2.0,-40), D0. "stood" crane +8 | **"looked" crashIn x0.5**. Verified Y80.

**S40** 88.24-90.08 (1.84) | L30 "And Mia stood up and did it too." | C | W
- Mia stands (88.5-89.0) and raises her crayon like a lantern (89.0-89.4); both standing, 0.9 apart, inside the hull.
- Camera P (-2.0,2.2,-33.2) L (-0.6,1.9,-40), D0. "stood" pullOut x1.4 + crane 4 (the snap pull-out after "looked") | "too" orbit -10.
- Verified Y79.

**S41** 90.08-92.31 (2.23) | L31 "The eye stopped. It squinted in our light." | C | none
- The eye alone, jaws down (`jaws: 0`, rule from SETS_12), squint 0 -> 1 on "squinted". Light 3 (0.4,3.0,-44).
- Camera P (0.4,3.4,-42.0) L (0.4,1.6,-50.5), DR. "squinted" push x0.8. Verified Y85.

**S42** 92.31-93.89 (1.58) | L32 "Then it slid closer anyway." | C | W
- Eye + jaws slide 0 -> 1 (92.6-93.6), squint 0.4; both kids standing.
- Camera high 3/4: P (6.0,3.6,-33.6) L (0.4,1.0,-46), D0. "closer" push x0.8. Verified Y89.

**S43** 93.89-95.21 (1.32) | L32 "The jaws opened wider." | C, riser 0.45, thump 1.4 | W | **THE SHAKE on "wider"**
- Jaws open 0.6 -> 1.0 (94.0-94.5); the boat rocks (roll 0.05 sin, decaying) and the kids rock with it (stage them in boat-local
  coordinates in the act). Slide 1 leaves ~2 u between teeth and hull.
- Camera P (6.5,2.2,-35.5) L (-0.6,1.4,-44.5), D0, `shakeAt: 'wider'`. "opened" push x0.85. Sound: jaw creak + water slap under the
  shake. Verified Y74 (boat + kids at left, the jaws + eye filling the right).

**S44** 95.21-96.95 (1.74) | L33 "Mia screamed, "MOM!"" | C | M -> X
- Mia standing turned to the shore (ry ~PI), both hands cupped at her mouth from "screamed", 'f_c_scream'; Daniel standing, lantern up.
- Camera from the shore side: P (-1.7,2.1,-33.6) L (-1.4,1.9,-40), D0. **"mom" crashIn x0.5**. Verified Y96.

**S45** 96.95-99.90 (2.95) | L34 "On the dock, one lantern turned around. Mom's." | C | M
- Dock: shore row backs turned; Mom on the dock end (-0.3,0.45,-13.8) turns PI -> 0 (97.85) and raises lantern1 (98.5-99.0), light 0 on
  it; Dad (0.8,0.45,-11.2) still turned.
- Camera from the water: P (2.2,2.6,-18.6) L (-0.2,1.8,-13.6), D0. "lantern" push x0.8 | "mom's" crane +6. Verified Y98.

**S46** 99.90-102.05 (2.15) | L35 "Then Dad's. Then the whole town's." | **D 0.15** | W
- Dad turns (99.95) and raises lantern2 (100.4-100.8); the shore row turns staggered from 100.95; `SET.townLight` and
  `SET.lakeLanterns` ramp 0 -> 1 (101.0-102.4).
- Camera P (3.2,3.0,-22.0) L (0,1.4,-10), DF. "whole" pullOut x1.45 + crane 10. Verified Y80.

**S47** 102.05-103.01 (0.96) | L35 "Every light on it." | C | M
- The boat beside the lit eye (town light 1, squint 1, open 0.6, slide 1); both kids standing, lantern + crayon up.
- Camera P (-6.0,3.2,-33.5) L (0.4,1.6,-48), D0. "light" push x0.82. Verified Y99.

**S48** 103.01-106.07 (3.06) | L36 "The eye blinked, sank, and never came back." | C | W
- Blink 103.45-103.62, then eye + jaws sink 0 -> 1 (104.1-105.3) with churn; the water goes flat; lake lanterns on.
- Camera P (4.0,2.6,-36.0) L (0.4,1.0,-48), DR. "sank" crane -6 | "never" push x0.85. Sound: a big slow gulp + water closing.
- Verified Y116.

**S49** 106.07-108.20 (2.13) | L37 "Mom hugged us so hard my glasses fell off." | C | C
- Dock: `C.hug('mom', kid, (-0.1,0.45,-11.9), PI, {back:'mia'})` (Mom facing the shore, Daniel in front of her, Mia hugging her from
  behind), Mom 'cry', Dad behind at (-1.3,0.45,-13.4). On "glasses" swap dan -> **danNG** and drop SET.prop.glasses from his face to the
  planks BESIDE him on the camera side (to (-0.55,0.47,-11.0), 0.4 s), not under Mom's feet.
- Camera 3/4 of Mom from the -X side (no posts in the line): P (-2.4,2.5,-9.4) L (-0.1,1.5,-11.7), D0, ease out. "hard" push x0.85 |
  "glasses" crane -10 (follows the glasses down).
- Verified Y86 / Y80 at 107.5. **Weak**: Mom's arms over Daniel's head read as a tangle from here; the act author should test the cast
  sheet's hug angles (`.../cast/pose/`) with this blocking before the cut.

**S50** 108.20-110.59 (2.39) | L38 "Next year, the mayor still brought out the bowl." | **D 0.18** | W
- Next Lake Night: crowd + family 'happy'/'grin'; the mayor walks (-4.5,0,15.6) -> (0,0,14.9). (Carrying the bowl, GripL/GripR in his
  palms, is NOT staged here: the bowl stays on the table.)
- Camera P (3.2,3.6,6.4) L (-0.8,1.6,14), DF, ease out. "bowl" push x0.82. Verified Y101.

**S51** 110.59-112.71 (2.12) | L39 "Inside was one slip Mia had snuck in." | C | none
- `SET.bowlFill(false)`; one slip inside the bowl, NOBODY in purple crayon (rotated PI so it reads from this side; scale.z -1, section 6).
- Camera from above: P (0.3,3.0,12.6) L (0,1.0,13.5), D0. "slip" push x0.82. Verified Y99 (NOBODY readable inside).

**S52** 112.71-113.81 (1.10) | L39 "Purple crayon." | C | C
- Mia (grin) and Daniel (happy) in the front row.
- Camera P (2.0,2.0,13.4) L (1.95,1.6,10.6), D0. "crayon" orbit +12. Verified Y108.

**S53** 113.81-116.78 (2.97) | L40 "He unfolded it. The whole town held its breath." | C | M
- Mayor raises the slip (ArmR 0.6 -> 1.5 over 114.0-114.5) and reads it; crowd 'f_c_gasp' (the act adds the lean-in, torso x -0.1).
- Camera P (1.6,2.1,11.6) L (0,2.2,14.9), D0. "whole" orbit -12 | "breath" push x0.85. Verified Y91.

**S54** 116.78-118.49 (1.71) | L41 ""Nobody."" | C, thump 1.3 | X -> M
- The slip to the lens: NOBODY; mayor 'happy'; family grins; lake lanterns on.
- Camera P (0.5,2.2,10.4) L (0,1.8,14.4), D0. **"nobody" crashIn x0.55** (lead -0.04) | at +0.75 s pullOut x2.4 + crane 10 to the end.
- Verified Y136 (t 117.3: NOBODY readable above the caption). The SCRIPT's last image (lanterns all over the lake, nobody rowing) does not
  fit 1.7 s; if the act wants it, it needs a second sub-shot after "nobody" (+0.9 s) on the lake (sets12 angle 17) and the cut gets 55.

## 3. Numbers (engine cut list, `TEST=sl12`)

| | value | target |
|---|---|---|
| shots | 54 | 45-55 |
| shot length median / mean / min / max | **2.02 / 2.19 / 0.73 / 5.70 s** | median ~2.0-2.3 |
| hook | 0-5.70 s unbroken, Daniel frame 1 | 5-6 s |
| cuts on a sentence start | 52/53 (S02 "midnight" is the exception) | |
| dissolves | 7 (10.59, 25.14, 42.68, 52.15, 81.29, 99.90, 108.20) | 6-8 |
| crash-ins | 7 (never, purple, Mia, eye, looked, MOM, Nobody) | 6-8 |
| shake | 1 ("wider", S43) | 1 |
| mean luma, still per shot | min **69** (S38), max 140; 0 shots < 65 | >= 65 |
| page errors | 0 on every run | 0 |

## 4. How it was checked

- One 540x960 still at the middle of every shot, from the engine's own `window.SEGS`, with `TEST=sl12`:
  `node /tmp/claude-0/s/949951425115/scratchpad/s12/shotlist/segstills.js <outdir>` (also writes `segs.json` and `heads.json`, the
  head heights in the still; `TIMES=t1,t2 ...` grabs given times), then `contact.py <outdir>` (PIL labels + mean luma).
- Final sheet: `/tmp/claude-0/s/949951425115/scratchpad/s12/shotlist/v6/contact.jpg` (stills `v6/Snn.jpg`, `v6/luma.txt`,
  `v6/segs.json`). Fix rounds v1 -> v6 in the same folder; the hook frames and the slip / Mia / hug re-checks in `v5/` and `slip3/`.
- Found and fixed on the way (in sl12.js staging / camera): Daniel's back to the lens in the kitchen (restaged), the grab putting
  Daniel into Dad (side -1), the lens inside the hull over Mia (S27 / S28 moved outside, above the gunwale), the lifebuoy sign and the
  torch posts blocking the dock two-shots (S22-S24, S49 moved), Mia's raised arm across her face (lantern-high arm), seated arms
  sticking out (hands on thighs), the high wide crossing the lantern strings (S15), the slips reading mirrored (section 6).

## 5. Not done / open (for the act authors)

- This is a camera plan over a stand-in staging. Not staged here: the slips falling into the bowl (S14), the mayor carrying the bowl
  (S50), Dad's pale tint (S18), the crowd lean-in (S53), the boat-local rocking of the kids (S43), the first-glimpse eye timing (S33).
- Not checked: camera speed per minute (fast moves) and drift on clips: only stills were rendered (no 360x640 clip of the whole cut).
  The beats are timed but the in-between frames of the long lens travels (S01 "the", S15) were looked at only at a few times.
- S49 (the hug) reads poorly from every angle tried; S13 has only the glasses beat (no head-scratch / yawn: 1.56 s).
- Head classes are mixed close: the measured median of the main face is ~13-17 % (lake #1's own median is ~15 %, LAKE_STYLE.md),
  tighter than r8's 8-10 %; the kitchen (S08) and the boat interior shots run 19-22 %.

## 6. Notes for the other owners (not changed by this pass)

- **sets.js `SET.slipAt` / slip face: the word is vertically mirrored** (reads upside down with the letters in order; the set sheet's own
  `sets/final/shot30.jpg` shows it too). No rotation fixes a mirror; sl12.js works around it by setting the slip's `scale.z = -s` after
  `slipAt` (`slipFix`), and the single slip in the bowl by `scale.z = -1`. Please fix slipFace / slipAt itself, then drop the workaround.
- **sets.js: the LAKE NIGHT poster in the kitchen prints mirrored** from the room side (S09).
- **sets.js: set `CAM.cutOffset = 0.03`** (now the engine default -0.05).
- cues.js: suggested one-shots: bell toll S02, bubbles S32, swell S33, jaw creak S34 / S43, gulp S48; crowd gasp S16 / S53.
