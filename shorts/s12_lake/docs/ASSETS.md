# s12 "You Go, I Go": ASSETS (design)

Story: `/home/user/j/shorts/stories/r7/y_1/SCRIPT.md` (the words do not change). Line numbers below are the SCRIPT's (#1-42);
`idx` = the 0-based index used by build/timing.json, pauses.json and the acts (`idx = # - 1`).

Rule for this video: every model, set, character and look comes from video #1 (the lake), i.e. `/home/user/j/shorts/lake/assets`
(s12/assets/*.glb are symlinks into it: copy before changing). New models: only the purple crayon (built at runtime, no GLB).
The paper slips are an EXISTING asset retextured (gt_golden_ticket), the slip pile is copies of it.

Tests behind this document (real 540x960 stills, page errors 0):
- `web/test/design12.js` (TEST=design12): the two NOTES.md risks. Contacts (labelled, mean luma under each):
  `/tmp/claude-0/s/949951425115/scratchpad/s12/design/contact_monster.jpg`, `.../design/contact_mia.jpg`, stills in `.../design/final/`.
- `web/test/design12b.js` (TEST=design12b): kitchen, bedroom, square, shore, dock with the cast. Contact `.../design/contact_land.jpg`,
  stills in `.../design/land/`.

## 1. Measured sizes (scene units; the GLB scene box, `glbsize.py` in the scratchpad)
| Asset | Size x / y / z | Notes |
|---|---|---|
| Cast standing height (measured in the engine) | dan 2.15, mia 1.90, mom 2.49, dad 2.74, mayor 3.12 (top hat) | R6, AV_SCALE 0.407. Keep these: never scale a character per shot. |
| `sit` clip | hips at 0.77 (dan) / 0.68 (mia); thighs horizontal; **bottom of the thighs = feet-origin + 0.57 (dan), 0.51 (mia), 0.68 (mom), 0.72 (dad)** | seat a character with `y = seatTop - that`. R6 has no knees: legs stick straight forward 0.77 (dan) / 0.68 (mia). |
| `fs_rowboat` (THE boat) | 3.64 x 0.91 x 1.41 at scale 1 | **use at scale 1.8 everywhere** (6.55 x 1.64 x 2.54): at 1 Daniel's shoulders are wider than the hull. Local: floorboards top y 0.05, thwarts top 0.30 (stern x -1.39..-1.0, middle x -0.19..0.05, bow x 0.92..1.18), gunwale top 0.56-0.64, transom at x -1.75, bow +X. It has a built-in pair of oars (material `Oar`): hide that sub-mesh (Daniel holds bt_oar). |
| `bt_oar` | 0.28 x 2.29 x 0.11 | Grip node at y 2.14 |
| `bt_lantern` | 0.26 x 0.56 x 0.26 | Grip (handle) at y 0.50, LightSpot 0.175. Material `GlowLantern` is NOT matched by the engine GLOWS rule: set its emissive (= colour, ~1.4) yourself (boat/common.js did the same). |
| `bt_monster_eye` | 3.0 x 2.04 x 2.42 (mound), sclera faces +Z | `LidTop` node = the lid (rotateX ~0.55 = squint, more = blink). Material `GlowEye` needs the same emissive fix. |
| `bt_monster_jaws` | 3.82 x 6.29 x 5.85, native = snout UP, halves split along Z | `JawUpper` / `JawLower` (hinge at the base, native rotation.x -/+0.3), `Water` node (hide it), `SnapSpot`. |
| `dock` (lake #1's dock) | 2.31 x 2.77 x 7.2, deck top 0.45 | the stub places it at (0, 0, -11): deck from z -7.5 to -14.6 |
| `bt_dock` (boat story) | 11.8 x 17.4 x 40.6 | NOT used: a sea-harbour set (40 long, piles to -10) that does not fit lake #1's round lake. |
| `bt_kitchen` | room x +-5.5, z +-4.5 (the GLB box is 240 wide because of the outside backdrop) | nodes SeatDaniel (0, 0.7, -1.15), SeatMia (-1.95, 0.7, 0.3), SeatMom (0, 0.7, 1.75), SeatDad (1.95, 0.7, 0.3), TableCentre (0, 1.15, 0.3), LampSpot (0, 3.94, 0.3), WindowSpot, DoorOut |
| `bt_bedroom` | room x +-4.5, z +-4 | BedDanielEdge (-2.2, 0.75, -1.6), BedDanielLie, BedMiaLie, LampSpot (-1.65, 1.7, -3.55), WindowSpot, Door |
| `bt_name_bowl` | 0.84 x 0.86 x 0.84 | glass bowl already full of folded paper (PaperMass / Paper / PaperInk); SlipTop (0, 0.75, 0), GripL/GripR |
| `gt_golden_ticket` | 0.48 x 0.25 x 0.02 | TicketFace / TicketBack quads + TicketEdge: **the paper slip** (retexture, below) |
| `bt_glasses` | 0.5 x 0.19 x 0.38 | for #38 only |
| `cl_square_clock` | 2.31 x 10.18 x 1.5 | HourHand / MinuteHand (+ B side) nodes: set both to 12 for #2, #19 |
| `townhall` | 6.74 x 10.75 x 5.56 | bell tower, clock face |
| `fs_lantern_string` | 10.1 x 1.7 x 0.5 | paper lanterns across the square (lake #1's festival look) |
| `fs_torch` | 0.3 x 2.46 x 0.34 | tiki torches (LAMP_FX flicker + pool) along the shore / dock |
| `ho_party` | 5.8 x 4.0 x 2.1 | balloon bunches: the birthday in #5 (no cake model exists; do not build one) |
| `cl_pie` | 0.47 x 0.11 x 0.46 | a pie on the table for the birthday (#5); no candle |
| `in_poster` | 1.0 x 1.36 x 0.05 | the LAKE NIGHT poster (#5), texture by the engine `poster()` helper |

## 2. RISK TESTS (NOTES.md 2 and 3): what works

### (a) The eye and the jaws at boat size, Daniel seated, night, lantern light: WORKS, with rules
Stills: `.../design/final/shot00-04.jpg`, contact `.../design/contact_monster.jpg`.
- Boat `fs_rowboat` x1.8 at `BP = (0, 0, -40)` (lake centre (0, 0, -45), r 32; the dock end is 26 u away), ry 0 (bow +X).
- Eye `bt_monster_eye` **x2.0** (6.0 wide = "big as our boat", the boat is 6.55 long) at `(0.4, -2.2 + 3.6 * rise, -50.5)`, ry 0
  (the eye looks +Z at the boat); risen = centre y 1.4 (the mound's lower 0.6 stays under water: it never floats).
- Jaws `bt_monster_jaws` **x1.3**, `rx = +PI/2` (snout toward the boat, upper jaw on top), at `(0.4, -0.55 - 3 * (1 - up), -47.3)`,
  `Water` node hidden. Open: `JawUpper.rotation.x = -0.5 * open`, `JawLower.rotation.x = 0.2 * open` (open 0.6 for #26, 1.0 for #33).
  "Slid closer" (#33) = eye + jaws z +2.0 over the line (the snout then ends ~1.5 u from the hull: keep >= 1 u, never touching).
- Squint (#32): `LidTop.rotateX(0.55 * k)` from its rest quaternion: works (shot04). Blink (#37): rotateX ~1.2 for 2 frames.
- Sink (#37): eye and jaws y -= 4 over 1.2 s + ring ripples (SET.ring) + bubbles (SET.bubbles). Rising (#25): the reverse + rings.
- Angles that work: **over Daniel's shoulder from the bow** (shot00, Y 65: the eye reads at once, glowing slit), **high 3/4 behind
  the boat** (shot03: eye above the open mouth = one face, the kids small in the boat in front: the best picture for #29 / #33),
  **wide profile at water level** (shot01: boat small, jaws + eye beside it: #26). The low front angle with Daniel standing
  (shot02, #30) works for Daniel; the eye is half hidden behind the upper jaw shell: close the jaws (open 0) for #30-31.
- Problems found:
  1. **Close on the eye (#32) with the jaws up: the upper-jaw shell fills the lower half of the frame** (shot04). For #32 drop the
     jaws 1.5 u (or open 0) and frame the eye from above the jaw line (camera y >= 3).
  2. **Luma: the wide lake shots measure Y 48-54** (shot01 48, shot03 54, the side views 47) with lakeNight (exp 1.4). Exp 1.9 +
     hemi 1.45 only reaches 58-64 (`.../design/lift/`). The water + sky fill these frames; the look owner must lift the water
     palette / sky (or add the lanterns' warm wash on the water) to pass the >= 65 bar. Close and medium boat shots pass (65-107).
  3. The monster is moonlit slate: it reads, but give it a warm fill from the boat side (SET.lantern 1 at eye + (0, 3, +7),
     k 2.4, as in the test) and in #36 ramp the town's light (lanterns 2-5 on the eye) so "every light on it" shows.
  4. Low angles at the water line: the Reflector shows the occupants' bodies under the hull's reflection (shot02 bottom).
     Use `noRefl` on characters in the boat for low angles, or keep the camera >= 1.5 u above the water.

### (b) Mia hidden under the back seat, fully inside the hull: WORKS, staged as "lying face up, legs under the back seat"
Stills: `.../design/final/shot05-11.jpg`, contact `.../design/contact_mia.jpg`.
- Literally *under* the seat is impossible with R6 Mia: the clearance between floorboards and the stern thwart is 0.34 u at
  scale 1.8, her thinnest pose (lying flat) is 0.79 thick, the `sleep` clip 0.86 (and its legs lift into the seat), `crouch` 1.6.
- What works (measured, no intersection): **Mia lies face up on the floorboards, feet against the transom, legs and hips under
  the back seat, head toward Daniel** (`lie` pose; root = her feet at boat-local x -3.0 / 1.8 => world `BP.x - 3.0`, y 0.28,
  `g.rotation.order = 'YXZ'; g.rotation.set(PI/2, PI/2, 0)` (face up, head +X), headX 0.3, her hair tail `MiaHairTail`
  hidden while she lies). Her body spans x -3.01..-1.09; Daniel (seated, hip at BP.x + 0.05) ends at -0.72: 0.37 u gap.
- The back seat is raised by **0.05 local (9 cm)** (runtime vertex shift of fs_rowboat's `Thwart` sub-mesh for x < -0.9, y > 0.15;
  `raiseSeat()` in the test): her highest point under the seat is 0.481, the seat underside 0.531 (5 cm clear). Invisible change.
- From the side / stern at the water line she is completely hidden by the hull (shot07, shot11) -> lines 19-21 can show the boat
  without her. From Daniel's POV with the lantern lifted (shot05) she is lit, face up, looking at him: the #22 reveal.
- Remaining flaw (hidden, but reported): the head's ponytail accessory reaches y -0.11, i.e. 0.2 u below the floorboards top
  (0.09), into the bilge under the boards. Not visible from any angle above the water (floorboards + hull), but it IS geometry
  inside geometry. Do not frame below the floorboards (no under-the-boat shots while she lies there).
- #23 (Mia sits on the back seat facing him): `sit`, y = seat top (0.30 + 0.05) * 1.8 - 0.51, x BP.x - 2.15, ry -PI/2: works
  (shot08), her legs end 0.75 u before his.
- #28 both seated, eyes shut (shot10) and #31 both standing on the floorboards (shot09) work. Standing in the boat: feet y = floor
  0.09 (boat-local 0.05 * 1.8), never on the thwarts.

## 3. Sets (all lake assets; positions = the stub world of sets.js unless noted)
| Set | Lines | Assets (exact) | Lights / look |
|---|---|---|---|
| A. Town square at night (KEY) | #1, 11-15, 39-42 | cobbles (engine disc, cobble_col.jpg) at SQ (0, 0, 9); `townhall` x1.6 at SQ + (0, 0, 15); `cl_square_clock` (hands at 12); `fs_lantern_string` (2-3 strings across, as lake #1); `fs_banner_pole` x2; `st_lamp_classic` ring of 6; `fs_picnic_table` with `bt_name_bowl` on it (SET.bowl); `st_bench_park`; `house_a-d` ring; `nt_*` trees; crowd `av_crowd_*` | lakeNight; the lantern strings + lamps glow (windowMats, LAMP_FX); a warm SET.lantern at the table on the mayor's face. Test: `.../design/land/shot03.jpg` Y 94. |
| A'. Square by day | #10 | same set | lakeDay |
| B. Kitchen | #5, 7-9 | `bt_kitchen` at FRAMES.KIT (400, 0, 0); seats SeatDaniel / SeatMia; table top 1.15; `ho_party` balloons + `cl_pie` (#5 birthday); slip pile + crayon on the table (#7-9) | kitNight (shot00 Y 122, shot01 Y 105): one lamp (LampSpot) warm. |
| C. Bedroom | #6 | `bt_bedroom` at FRAMES.BED (460, 0, 0); Daniel at BedDanielEdge | bedNight (Y 99) |
| D. The dock with torches + the shore | #3, 16-18, 35-36, 38 | `dock` (0, 0, -11), deck top 0.45; `fs_torch` x6 along the shore; `fs_lifebuoy_post`; `nt_reeds`, `nt_rocks_shore`; `fs_rowboat` x1.8 moored at the dock end; the town as a row on the shore sand (z ~ -7.6, backs to the lake = ry PI) and Mom / Dad / the mayor on the deck; `bt_lantern` per townsperson (#36) | lakeNight + torches. From the water (`land/shot04`) Y 57: needs the lift (risk (a) 2). On the dock (`land/shot05`) Y 67. |
| E. The boat on the black lake (KEY) | #2, 4, 19-34, 37 | `fs_rowboat` x1.8 at BP (0, 0, -40) (oar sub-mesh hidden, back seat +0.05); `bt_oar` in Daniel's hands; `bt_lantern`; `bt_monster_eye` x2 + `bt_monster_jaws` x1.3 (section 2a); ring ripples / bubbles (SET.ring / SET.bubbles; no new VFX) | lakeNight; SET.lantern 0 = the held lantern (k 2.4), 1 = the fill on the monster. |
| F. The far shore from the boat | #3, 18, 29, 35-36 | set D seen from the lake: the row of av_crowd_* with bt_lantern, torches, the town hall lit behind | as D |
| G. Next year | #39-42 | set A again (same night look, more lanterns); the bowl holds ONE slip | lakeNight |

## 4. Cast
| Who | Avatar | Rule |
|---|---|---|
| Daniel (12) | `av2_daniel`, `makeChar('dan', { glasses: true })` (dg_ faces = glasses drawn on every face) | glasses on in every shot except #38 (the hug: they fall). For #38 add `makeChar('danNG', { av: 'av2_daniel' })` (no glasses) and swap at the fall, + the bt_glasses prop on the dock planks (y 0.45). Note: under lakeNight / kitNight his hair renders BROWN and the hoodie light blue; under bedNight it is BLACK / mid blue, which is how lake #1 shows him (lakeref lake_03/04). The look owner should check this (env fill / exposure). |
| Mia (7) | `av2_sophie` ('mia'), miaHair fix kept | own clothes (no pajamas). Lying in the boat: hide `MiaHairTail`. Medium / wide shots only. |
| Mom | `av2_mom` | |
| Dad | `av2_dad` | #13 "went white": face 'f_c_terror' + his head material lerped toward white (a tint, no new model) |
| The mayor | `av2_mayor` (top hat, 3.12 tall) | |
| Townspeople | `av_crowd_*` (00-45 exist in assets/rbx) | the stub loads 8 (c0-c7): load ~20 for #18 / #35-36 (sets.js RBX_ASSETS + cast). Stand, turn in place, raise a lantern only. |

## 5. Props
| Prop | Asset | Lines |
|---|---|---|
| Name bowl | `bt_name_bowl` (already full of folded paper) | 1, 10-12, 39-41 |
| Paper slip (readable "Daniel" / "Nobody") | **`gt_golden_ticket` retextured** (TicketFace / TicketBack -> off-white paper canvas texture with the word in purple crayon strokes, TicketEdge -> paper white). Scale 1.6 for the readable reveals (0.77 x 0.4). Not a new model. | 7-8, 10-12, 40-42 |
| Slip pile | 20-40 copies of the slip, flat, jittered, on the kitchen table (grows over #7) and tipped into the bowl (#10) | 7, 10 |
| **Purple crayon (the only NEW model)** | runtime three.js: CylinderGeometry r 0.035 l 0.26 (purple wax) + a paper band (cylinder r 0.037, l 0.16, darker purple) + ConeGeometry tip 0.05. No GLB. | 8, 14, 20-21, 23, 31 |
| Lantern | `bt_lantern` (held from the Grip: hand palm = ArmR along 1.9, lantern origin = palm - (0, 0.5, 0), kept upright) | 16, 19, 22, 27, 30, 35-36 |
| Oar | `bt_oar` | 16, 19 |
| Glasses | `bt_glasses` | 38 |
| Boat | `fs_rowboat` x1.8 | 2, 16, 19-34 |
| Eye / jaws | `bt_monster_eye` x2, `bt_monster_jaws` x1.3 | 25-26, 29-33, 37 |
| Birthday | `ho_party` (balloons), `cl_pie` | 5 |
| Poster | `in_poster` + engine poster() texture "LAKE NIGHT" | 5 |
| Torches, lantern strings, lamps | `fs_torch`, `fs_lantern_string`, `st_lamp_classic` | all night exteriors |

Not available and NOT to be built: a cake / candle (use balloons + pie), a row clip (see STAGING), a kneel clip, cloth, a creature
body, splashes beyond rings / bubbles.

## 6. Per line: what is on screen and the exact asset
| # (idx) | On screen | Set | Assets |
|---|---|---|---|
| 1 (0) | night over the town, lantern strings; the mayor lifts a slip out of the bowl; Daniel in frame 1 (hook) | A | townhall, fs_lantern_string, bt_name_bowl, slip, av2_mayor, av2_daniel |
| 2 (1) | clock at 12; the empty rowboat with one lantern drifting out on the black lake | A -> E | cl_square_clock, fs_rowboat x1.8, bt_lantern |
| 3 (2) | the town on the shore, backs to the water; a kid in a boat, eyes shut | F, E | av_crowd_*, dock, fs_torch; fs_rowboat + dan (face 'closed') |
| 4 (3) | still black water, one ripple | E | SET.ring |
| 5 (4) | Daniel in the kitchen; Mia's birthday (balloons, pie); the LAKE NIGHT poster | B | bt_kitchen, ho_party, cl_pie, in_poster, dan, mia |
| 6 (5) | Daniel in his room, points at himself | C | bt_bedroom, dan |
| 7 (6) | Daniel writing slips at the table, pile grows | B | bt_kitchen, slip pile |
| 8 (7) | Mia next to him with the purple crayon | B | crayon, slips, mia |
| 9 (8) | the copy triple (scratch, yawn, glasses push) | B | dan, mia |
| 10 (9) | by day Daniel tips the pile into the bowl, Mia proud | A' | bt_name_bowl, slip pile |
| 11 (10) | Lake Night: square full of lanterns + people, the mayor's hand to the bowl, clock near 12 | A | crowd, bt_name_bowl, cl_square_clock |
| 12 (11) | the slip turned to the crowd: DANIEL in purple crayon | A | slip x1.6 |
| 13 (12) | Mom pulls Daniel to her side; Dad goes white | A | mom, dan, dad |
| 14 (13) | Mia looks at her crayon, then at Daniel | A | mia, crayon (medium shot) |
| 15 (14) | Mia runs off into the dark street; Mom reaches after her | A | mia (run), mom |
| 16 (15) | dock at night, torches; the mayor hands Daniel a lantern and an oar; boat waiting | D | dock, fs_torch, bt_lantern, bt_oar, fs_rowboat |
| 17 (16) | Mom bends to Daniel, whispering (two-shot) | D | mom, dan |
| 18 (17) | wide from the water: the town turns its back one by one, Mom last | F | crowd, mom, dad, mayor |
| 19 (18) | clock hits 12; Daniel rows away, lantern on the floor | A, E | cl_square_clock; fs_rowboat, bt_oar, bt_lantern |
| 20 (19) | low in the boat: something rolls to his shoe; he freezes | E | crayon, dan (Mia out of frame / hidden) |
| 21 (20) | the crayon on the floorboards in lantern light | E | crayon, bt_lantern |
| 22 (21) | lantern up: Mia under the back seat, looking at him | E | section 2b |
| 23 (22) | Mia sits up on the back seat facing him, crayon up | E | mia sit, crayon |
| 24 (23) | wide: bubbles and rings round the boat | E | SET.bubbles, SET.ring |
| 25 (24) | the eye rises beside the boat | E | bt_monster_eye x2 |
| 26 (25) | the jaws open at the water line, boat tiny | E | bt_monster_jaws x1.3 |
| 27 (26) | Daniel stiff, eyes shut, lantern in his lap | E | dan face 'closed' |
| 28 (27) | he peeks: Mia in his exact pose, shaking | E | both seated |
| 29 (28) | pull back: boat beside the eye, the town's backs on the far shore | E, F | high 3/4 |
| 30 (29) | Daniel stands, lantern high at the eye (low hero angle) | E | dan standing on the floor |
| 31 (30) | Mia stands and copies, crayon up | E | mia standing |
| 32 (31) | the eye squints | E | LidTop (jaws lowered) |
| 33 (32) | eye + jaws slide closer, jaws wider, boat rocks | E | open 1.0, z +2 |
| 34 (33) | Mia screams toward the shore | E | mia face 'f_c_scream' |
| 35 (34) | on the dock one lantern turns: Mom's | D/F | mom + bt_lantern |
| 36 (35) | Dad's, then the whole town's; light across the water onto the eye | F, E | crowd + lanterns; SET.lantern 2-5 on the eye |
| 37 (36) | the eye blinks, sinks; water flat | E | LidTop, rings |
| 38 (37) | the hug on the dock; Daniel's glasses drop onto the planks | D | danNG, bt_glasses, mom, mia, dad |
| 39 (38) | next year: the mayor carries the bowl to the table | G | bt_name_bowl in hands (GripL/GripR) |
| 40 (39) | one slip with purple crayon in the bowl; Mia grinning in the crowd | G | slip, mia, dan |
| 41 (40) | the mayor unfolds it; the crowd leans in | G | slip |
| 42 (41) | NOBODY in purple crayon; lanterns all over the lake, nobody rowing | G, E | slip x1.6; lake with lantern lights, empty boat moored |
