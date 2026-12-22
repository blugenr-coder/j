# s12 "You Go, I Go": STAGING (design)

Per line: the action and every character's pose. Line numbers are the SCRIPT's (#1-42); idx = # - 1 (timing / acts). Sets, assets,
scales and spots: docs/ASSETS.md. The boat and monster numbers below were measured in `web/test/design12.js` (risk stills in
`/tmp/claude-0/s/949951425115/scratchpad/s12/design/final/`, land sets in `.../design/land/`, clip lineup in `.../design/clips3/lineup.jpg`).
Camera grammar (r8: drift + eased snaps, crash-ins, fov 85, cuts on sentence starts) is the act authors' job and is not repeated
here; the shot column only says what the camera must see.

## 0. Rules (zero tolerance list, how to meet each)
- **Facing**: `S(id, pos, ry)` with ry 0 faces -Z; facing direction = (-sin ry, 0, -cos ry). To face a point T from P:
  `ry = E.face2(P, T) + PI`. Check every new spot with a top-down still once.
- **Grounded**: standing feet y = the surface (cobbles / grass 0, dock deck 0.45, boat floorboards BP.y + 0.09, kitchen / bedroom
  floor 0). Seated: `y = seatTop - 0.57` (dan), `0.51` (mia), `0.68` (mom), `0.72` (dad), `0.74` (mayor) with `sit: true`.
  Seats: boat middle thwart top BP.y + 0.54 (hip at BP.x + 0.05), boat back seat top BP.y + 0.63 (raised 0.05 local),
  kitchen SeatDaniel / SeatMia / SeatMom / SeatDad y 0.7, bedroom BedDanielEdge y 0.75.
- **No T-poses / arms out**: the R6 emotes `point`, `cheer`, `hello`, `eat`, `relief`, `whoa` have frames with one or both arms
  straight out sideways (lineup at t 0.5 / 1.2: Daniel's `point` = both arms horizontal; `cheer` = arms out). Do NOT use them.
  Use only: clips `idle` (base), `walk`, `run` (via `walk()`), `sit`, `hold` (arms forward), `clap`; pose options `hold`, `reach`,
  `point` (the procedural one: right arm forward, NOT the clip), `armsUp`, `scared`, `lookAt`, `headX`, `headY`, `calm`, `face`,
  `lie`; and explicit arm rotations after S() (`setRot` / `reachTo` as in s11 act2.js) for the lantern, the oar, the hug, the
  crayon. Any other clip: render it at 3 times first and look.
- **No row clip exists** (anims/r6.json has none; NOTES assumed one). Rowing is procedural (see #19) and is the one untested
  action: block it in a still + a 3 s clip before shooting it; fallback = Daniel seated holding the oar across his lap while the
  boat glides (ripples at the stern), seen wide.
- **Props in hands** (s11 act2.js `inHand`): the palm is ArmR / ArmL local (0, -1.9, 0) (studs along the arm). The lantern hangs
  from its Grip: lantern origin = palm - (0, 0.5, 0), quaternion identity (always upright). Tested in design12.js `lanternUp()`.
  Never frame a hand + prop closer than a medium shot (head >= 9 %).
- **Through nothing**: Daniel's seated legs end at BP.x - 0.72; Mia lying spans BP.x - 3.01..-1.09; seated on the back seat her
  legs end at BP.x - 1.47. Both standing: Daniel BP + (-0.2, 0.09, +0.25), Mia BP + (-1.3, 0.09, -0.35) (0.9 apart, inside the
  hull). The monster stays >= 1 u from the hull. The hug (#38): body centres >= 0.65 apart (torso half-depth 0.3 each).
- **Lit faces at night**: every night shot has a warm SET.lantern within ~2 u of the face(s), on the camera side; the held
  lantern is SET.lantern(0). Mean luma >= 65 per frame (the wide lake shots need the look lift: ASSETS.md 2a.2).
- **Turning in place** (#18, #35-36): ry eased from PI (facing the town, backs to the lake) to 0 (facing the lake) over 0.6-0.8 s,
  feet fixed (no walk clip), staggered 0.15-0.35 s per person, head leads by 0.1 s (headY). Lantern raise after the turn:
  ArmR rot x 0 -> 2.4 over 0.4 s, lantern hung from the palm.

## 1. Per line
Positions: SQ (0, 0, 9) square, table + bowl SQ + (0, 0.94, 4.5); dock deck z -7.5..-14.6 at x 0, top 0.45; shore row z -7.6;
boat BP (0, 0, -40) (fs_rowboat x1.8, bow +X); eye EP (0.4, y, -50.5); kitchen K (400, 0, 0); bedroom R (460, 0, 0).

| # (idx) | Action | Poses (every character in frame) | Shot must see |
|---|---|---|---|
| 1 (0) | HOOK 5-6 s unbroken: night town, lantern strings; Daniel in frame 1 in the crowd at the square; push to the mayor lifting a slip out of the bowl | Daniel standing in the crowd, idle calm, lookAt the mayor, face 'worried'; mayor behind the table, right arm into the bowl then up with the slip (setRot ArmR 1.2 -> 2.0), slip in his palm; crowd idle (their own stances) | Daniel's face lit first frame, then the bowl + mayor |
| 2 (1) | clock at 12; the empty boat with one lantern drifting out | no characters; boat x1.8 at the dock end -> moving -Z 0.6 u/s, lantern on the floorboards (BP.y + 0.09) | the clock face, then the boat small on the black water |
| 3 (2) | the town on the shore, backs to the water; a kid in a boat, eyes shut | crowd + Mom/Dad on shore, ry PI (backs to camera on the water), idle calm; Daniel seated in the boat (sit, face 'closed', lantern in lap) | from the water toward the shore; then medium on Daniel |
| 4 (3) | still black water, a faint ripple | nobody | SET.ring at the boat spot, slow push |
| 5 (4) | Daniel in the kitchen; Mia's birthday (balloons, pie); his smile drops at the LAKE NIGHT poster | Daniel standing by the table (floor 0), face 'happy' -> 'worried', head turns to the poster (lookAt); Mia sitting at SeatMia (sit), face 'happy', clap clip | DANIEL name card; Mia + ho_party |
| 6 (5) | his room, determined, points at himself | Daniel standing at BedDanielEdge (floor 0), face 'f_c_brave'; right arm to his chest by explicit rotation (ArmR x 1.3, z -0.6), NOT the point clip (T-pose, `.../design/land/shot02.jpg`) | medium |
| 7 (6) | every night: Daniel writing slips, the pile grows | Daniel sit at SeatDaniel, ry PI, headX 0.35 (looking at the table), both arms forward (hold 0.6); slip pile copies appear over the line | medium, no hand close-up |
| 8 (7) | Mia beside him with her purple crayon, copying | Mia sit at SeatMia (ry -PI/2) -> or a chair next to him; same headX + hold as Daniel, crayon in ArmR palm; face 'happy' | two-shot, crayon readable at medium |
| 9 (8) | copy triple: he scratches head / she does; he yawns / she does; he pushes his glasses / she pushes nothing | both seated; each gesture = explicit ArmR rotation to the head (x 2.6, z -0.4) 0.5 s, Mia 0.25 s later (staggered copy); yawn = headX -0.3 + face 'f_c_gasp'; glasses push = ArmR to the face (x 2.9) | two-shot, three quick beats |
| 10 (9) | by day: Daniel tips the pile into the bowl, Mia proud | Daniel standing at the table, both arms forward + up (reach 0.6) with the slip pile falling (8-12 slip copies falling into SlipTop); Mia standing next to him, face 'happy', armsUp 0.3 | the bowl + both (lakeDay; `.../design/clips3` shows the bowl on the table by day) |
| 11 (10) | Lake Night: square full of lanterns + people; the mayor's hand into the bowl; clock near 12 | crowd standing in rows facing the table, idle calm, lanterns held by some (hold 0.5 + lantern); family in front: Daniel, Mia, Mom, Dad standing (`land/shot03.jpg` blocking); mayor ArmR into the bowl | wide then the bowl |
| 12 (11) | the slip turned to the crowd: DANIEL in purple crayon. Freeze | mayor holds the slip (x1.6) up at chest height facing the camera (ArmR x 1.6); everyone else still, faces 'shock' | the slip readable >= 1 s |
| 13 (12) | Mom grabs Daniel; Dad goes white | Mom steps 0.5 to Daniel (walk 2 steps), left arm round his shoulders (ArmL x 0.9, z 0.9) with bodies >= 0.65 apart; Daniel face 'scared'; Dad face 'f_c_terror' + head tint toward white | two-shot then Dad's face |
| 14 (13) | Mia looks at her crayon, then up at Daniel, lip shaking | Mia standing, crayon in ArmR palm held at chest (hold 0.5 right only), headX 0.4 -> 0 + lookAt Daniel, face 'sad' -> 'f_c_cry' | medium (no hand close-up) |
| 15 (14) | Mia runs off crying; Mom reaches after her, tells Dad | Mia `walk(... run)` out of the square toward the dark street; Mom reach 0.6 then idle + lookAt Dad | wide |
| 16 (15) | dock, torches: the mayor hands Daniel a lantern and an oar; boat waiting | Daniel on the deck (y 0.45) facing the mayor; mayor (`land/shot05.jpg` blocking) hold 0.8 with lantern; then Daniel takes it (lantern moves to Daniel's palm at the word), oar handed second (bt_oar upright in Daniel's left palm) | medium two-shot, the boat in the background |
| 17 (16) | Mom whispers: "Sit still. Close your eyes. Don't look." | no kneel clip: Mom stands close, headX 0.45 (leaning her head down to him), torso rot x 0.2; Daniel looking up (headX -0.25), face 'worried' | medium two-shot, faces lit by a torch |
| 18 (17) | every grown-up turns their back, one by one, Mom last | the shore row (~20 av_crowd + Dad + mayor) turn in place ry 0 -> PI staggered (rule above), Mom last on the dock | wide from the water (`land/shot04.jpg`) |
| 19 (18) | clock hits 12; Daniel rows out, lantern low | Daniel sit on the middle thwart (ry PI/2: facing the stern, his back to the bow), lantern on the floorboards between his feet (BP + (-0.6, 0.09, 0.3)); **rowing (procedural, test first)**: bt_oar held in both palms across the right gunwale, blade in the water; torso pitch +-0.12 on a 1.8 s cycle, ArmR / ArmL x 0.9 <-> 1.5 with it; the boat moves +X (bow first) 0.8 u/s with ring ripples at the oar | clock, then the boat leaving the dock, wide |
| 20 (19) | something rolls along the bottom and hits his shoe; he freezes | crayon rolls on the floorboards from the stern toward his feet (0.7 s, spinning about its axis); Daniel seated, still, face 'shock', headX 0.4 (looks down). Mia lying under the back seat but out of frame (camera low at his feet, looking +X or across) | low, inside the boat, the crayon + his shoe |
| 21 (20) | "A purple crayon." | the crayon at rest against his shoe in the lantern pool | hold on the crayon (floor-level, it is not a hand close-up) |
| 22 (21) | he lifts the lantern: under the back seat, Mia | Daniel seated, lantern up (ArmR 0.9 -> 2.2 over 0.5 s, lantern hung from the palm, SET.lantern(0) follows it), headX 0.3 (looking down at her), face 'shock'; **Mia lying face up, legs under the back seat** (ASSETS 2b: lie, root BP.x - 3.0, y 0.28, rotation order YXZ (PI/2, PI/2, 0), headX 0.3, MiaHairTail hidden), lookAt the lantern, face 'worried' | Daniel's POV over the lantern (`final/shot05.jpg`) |
| 23 (22) | "You go, I go. I copy you." Mia sits facing him, crayon up | Mia: cut (or a 0.6 s move) to sit on the back seat (y BP.y + 0.63 - 0.51, x BP.x - 2.15, ry -PI/2), crayon in her right palm raised (ArmR x 2.0), face 'f_c_brave'; Daniel seated, lantern half up (ArmR 1.6) | medium two-shot in lantern light (`final/shot08.jpg`) |
| 24 (23) | the water bubbles | both seated, faces 'scared', heads turn (headY) to the -Z side | wide: SET.bubbles + SET.ring round the boat |
| 25 (24) | the giant eye rises beside them | eye rise 0 -> 1 over 1.0 s with rings; kids seated, faces 'f_c_terror', lookAt the eye | over Daniel's shoulder (`final/shot00.jpg`) |
| 26 (25) | the jaws slide open at the water line | jaws up 0 -> 1, open 0 -> 0.6; kids seated, scared 0.6 (procedural fear arms) | wide profile, boat small (`final/shot01.jpg`) |
| 27 (26) | Daniel sits still, eyes shut, lantern in his lap | Daniel sit, face 'closed', lantern on his thighs (palm at lap: ArmR x 0.5), calm (no idle sway) | medium on him |
| 28 (27) | he peeks: Mia sits exactly like him, eyes shut, shaking | Daniel face 'closed' -> one eye ('normal' for 0.4 s); Mia on the back seat, face 'closed', same arms, a small shake (torso rot z 0.03 sin(40 t)) | two-shot (`final/shot10.jpg`) |
| 29 (28) | pull back: the boat beside the eye; the town's backs on the far shore | both seated still; monster up (open 0.3); the shore row ry PI with lanterns | high 3/4 pull-back (`final/shot03.jpg`), the shore lanterns in the top of frame |
| 30 (29) | Daniel stands, lifts the lantern, looks right at it | Daniel stands up on the floorboards (sit -> idle over 0.4 s: the sit clip weight 1 -> 0 while y goes from the seat value to BP.y + 0.09), lantern up (ArmR 2.4), face 'f_c_brave', lookAt the eye; jaws closed (open 0) so the eye is clear | low hero angle (`final/shot02.jpg`) |
| 31 (30) | Mia stands and copies, crayon up like a lantern | Mia stands (same transition, 0.3 s after his), ArmR 2.4 with the crayon, face 'f_c_brave' | both standing (`final/shot09.jpg`) |
| 32 (31) | the eye stops and squints in their light | LidTop squint 0 -> 1 (rotateX 0.55); jaws lowered 1.5 u; both standing still | close on the eye from above the jaw line (camera y >= 3; `final/shot04.jpg` shows the jaw shell problem) |
| 33 (32) | it slides closer anyway; jaws wider; the boat rocks | eye + jaws z +2.0, open 0.6 -> 1.0; boat roll +-0.05 rad (characters are children of nothing: apply the same roll by placing them in boat-local coordinates each frame); kids standing, scared 0.4 | high 3/4 |
| 34 (33) | Mia screams "MOM!" toward the shore | Mia turns to the shore (ry toward +Z), both hands cupped at the mouth (ArmL / ArmR x 2.4, z +-0.5), face 'f_c_scream'; Daniel standing, lantern up | medium on Mia, the shore behind her (the one SHAKE goes here or on #33's jaws) |
| 35 (34) | on the dock one lantern turns around: Mom's | Mom on the dock end turns ry PI -> 0 (first), lantern raised (ArmR 0 -> 2.4) | from the water, Mom's lantern the brightest |
| 36 (35) | Dad's, then the whole town's; every light on it | Dad turns + raises 0.4 s after Mom; then the shore row staggered; SET.lantern 2-5 ramp onto the eye (warm wash) | wide: lanterns across the water, then the lit eye |
| 37 (36) | the eye blinks, sinks, never comes back | LidTop blink (rotateX 1.2, 2 frames), then eye + jaws y -4 over 1.2 s, rings, water flat; kids standing, faces 'shock' -> 'happy' | the eye, then the flat water |
| 38 (37) | the hug: glasses fall onto the planks | on the dock deck (0.45): Mom standing facing the two kids, both arms forward + inward around their shoulders (ArmL x 1.3 z 0.5, ArmR x 1.3 z -0.5); Daniel + Mia facing her 0.7 in front, arms forward (hold 0.4); centres >= 0.65 apart; Dad behind Mom; at "glasses" swap dan -> danNG and drop bt_glasses from his face to the planks (0.4 s, lands flat at y 0.45) | medium-wide two/three-shot, NOT on the glasses in a hand |
| 39 (38) | next year: the mayor carries the bowl to the table | mayor walk (walk()) holding the bowl at chest: bowl GripL / GripR at his palms (hold 1.0); crowd standing with lanterns | wide square |
| 40 (39) | one slip with purple crayon inside; Mia grinning in the crowd, Daniel next to her | bowl on the table with ONE slip (hide PaperMass / Paper / PaperInk sub-meshes, show one slip copy inside); Mia + Daniel standing in the crowd, faces 'grin' / 'happy' | bowl, then the two |
| 41 (40) | the mayor unfolds it; the town holds its breath | mayor holds the slip at chest (hold 0.8); crowd lean in (torso rot x -0.1), faces 'f_c_gasp' | medium |
| 42 (41) | "Nobody." the slip to camera; Mia and Daniel grin; lanterns all over the lake, nobody rowing | slip x1.6 readable; Mia + Daniel 'grin'; last image: the lake with lanterns (bt_lantern copies on the shore / water edge), the empty boat moored | slip >= 1 s, end on the lake |

## 2. Open items for the act authors (not done here)
- Rowing (#19): untested procedural action; block it first (fallback in section 0).
- Standing up from the seat (#30-31): the sit -> idle blend with the y change; render 3 frames of it and check the feet land on
  the floorboards (no sliding through the thwart: Daniel's hip is over the middle thwart, he rises straight up).
- The hug (#38) and the mayor carrying the bowl (#39): explicit arm rotations, untested; render and look before the cut.
- The far-shore lanterns + the warm wash on the eye (#36): SET.lantern has 6 lights; the shore lanterns themselves are bt_lantern
  copies with the Glow emissive (no lights needed for them).
- Daniel's hair reads brown under lakeNight / kitNight but black under lakeDay / bedNight (lake #1's Daniel is black-haired):
  the look owner should check.
