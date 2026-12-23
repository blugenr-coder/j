## act1 glitch hunt h1 (lines 0-15), web/story/act1.js only (no set / cast / dragon file edits)
Stills at 0.2/0.5/0.8 of every cut-shot of lines 0-15 + the hook (0.2-3.6 s), a 360x640 clip of 0-51.6 s (every frame's luma checked),
and a camera-inside-a-mesh scan every 0.1 s over 0-51.6. Scratch: /tmp/claude-0/s/949951425115/scratchpad/s14/hunt1/ (r1 = before, final/fin2 = after).
Page errors 0. Lowest luma after the fixes: 67.9 (hook), 68.9 (line 0 sign).
- 0 hook (2.0-2.7): luma 65.2 on the clip, right at the floor. FIXED: hook lift 1.2 (was 1.12), sign shot lift 1.08 (was 1; 65.7 at 50 %).
- 3 S07 swing (12.3-14.8): the melted swing set was a speck 16 u away behind a kerb lantern post, and the push went to the base L (the house). FIXED: the lens
  is in the swing yard (-9, 1.8, -9.6), opening on the charred house south of the yard + the glowing mountain, then a whip to the swing and an explicit
  move toward it. The D0 wander orbits around the far L and carried the lens 4 u east into the lantern post at (-5.2, -10), so this sub-shot gets a small drift.
- 4/6/7 Dad + basket: hold:1 raised BOTH arms straight out (zombie arms), while the basket hangs from the right hand only. FIXED: the left arm is down
  (freeArm, a small sway; it swings on the S12 walk).
- 5 S10 kiss (19.2-22.4): from the room's foot the kiss was tiny. My first closer lens (by the window wall) drifted into the curtain + wall: grey frames,
  luma 50. FIXED: the lens is at the foot of Mia's bed on its window side (1.4 clear of the wall), with drift DD and the "peanut" push 0.8.
- 6 S11 window (22.4-24.3): the window showed the neighbour's lit house + oak. The window mountain (BedroomMountain) was 34 deg off frame. FIXED: the lens
  is on the window axis at y 1.55, so the glowing peak + its roar flare sit in the panes, with Daniel beside it.
- 8 S15 warm feet (29.6-32.4): the rig's chair + stool stood in the kitchen table and its chair. warmFeet places its chair at ry + PI, but SET.chair's ry is the
  sitter's facing, so the BACKREST stood between Dad and Mia and its post went through his legs. The lens also looked along the table. FIXED: moved to
  the clear floor east of the table (333.6, 0, 2.6), Dad facing -X, chair:false + the chair placed here at ry. Profile lens from the open side.
  Mia's arms are back (the raised near arm covered her face). OPEN (cast14 rig): her soles rest on his forearms but only ~0.3 from his chin. With
  handUp -0.7 the clash loop leaves her soles 0.7 above his hands, and with lean -0.3 his legs lift. Both were reverted. warmFeet's `ry + PI` chair is a cast14 bug for any
  caller (not edited here).
- 9 S16 "not once" whip: it landed on the toy-box corner, not the empty doorway. FIXED: whip to the door (local -0.3, 0.2).
- 10 S17 bakery: the lens sat 0.2 from the kerb lantern post at (5.2, 14) (scan hit). FIXED: P17 (5.95, 2.1, 14.2); OVEN BROKEN still reads left of Daniel
  (at (5.6, 12.9) a porch post hid the sign).
- 13 S20 (42.9-45.6): Daniel "sat up" on air past the foot of his bed (sp local (-3.6, -2.2), between the beds). FIXED: sitting up IN his bed (on the mattress,
  legs along it toward the foot); glasses read.
- 14 S21 footprints: at 0.9 up and looking level, the prints were one lone blot. FIXED: lower, tipped down along the trail, the TURN BACK sign in the top third.
  The prints now read as a trail to the sign (still faint: props14 opacity 0.62 is not touched).
- 14 S22 (47.9-49.4): Mia's feet were on E.gy, 0.1 under the path ribbon, and the 0.75 stride on the 17 deg slope read as a leg lying on the path (kneeling).
  FIXED: on the ribbon top, amp 0.38, the teddy arm down at her side.
- 7 S14 laugh: the 0.85 push from 3.4 u put her kicking leg at the lens. FIXED: P 4.2 out.
- OPEN 6 S12: the kitchen's back wall is bare: Dad comes "in at the back door" but no door mesh is in frame (MAP.KitchenDoor is a point).
- OPEN 6/11/12: outside the bedroom window, the mhome key light lights the garden and the neighbours' houses like dusk/day.
- Checked OK: Daniel's glasses on every frontal human shot (4, 9, 12, 13, 15); dragon silhouette scale (line 1, one model); no T-poses; no camera in a mesh
  (scan: none after the fixes); line 15 (act2) flashlight shot.


## act3 glitch hunt r3 (lines 29-42), web/story/act3.js only (no set / cast / dragon edits)
Stills at 0.2/0.5/0.8 of every line plus 360x640 clips of 29, 31 and 36 (scratch: /tmp/claude-0/s/949951425115/scratchpad/s14/hunt3/).
- 37 "knew" (122.4-123.8): Mom's head was turned to Dad, so the lens saw the back of her head. FIXED: she now faces Daniel / the lens (glasses + smile read).
- 38 tuck (124.7-127.5): the low south lens saw the top of Daniel's head, with no face or glasses. FIXED: the lens is higher (BD0+(0.4,2.9,2.7)), so his face and glasses on the pillow read, with Dad bending over him.
- 41/42 bread: the burnt loaf was smaller than the R6 hand block, so it read as a brown stain on a face-on hand. At the crash on "burnt" the hand filled the left third of the frame (a hand close-up). FIXED: loaf scale 1.2. In 42 it is held up beside his shoulder (fwd 0.9, right 1.55, up 0.5), and the lens aims 0.38 toward it, so the crash keeps his face and the loaf.
- 33 "step": mean luma 128-136 (porch blown out at night). Exposure is down a bit (lift 0.82); it still reads about 130. That is not against the rules, but it is hot.
- 39: luma near the end was 66.9 (close to the 65 floor). Lift is now 1.2 (was 1.12); 70-74 now.
- OPEN 35: the town Dad is "tucking in" cannot be read: it is 250 u below and dark. I tried 6 lenses over and behind him; they drop below luma 65 or lose Dad, so the r1 lens is kept.
- OPEN 36 ride: Mia is still mostly behind Daniel's raised head (known).

## act2 glitch hunt h1 (lines 15-29), web/story/act2.js only (no set / cast / dragon file edits)
Stills at 0.2/0.5/0.8 of every shot S23-S45, plus 360x640 clips of the slip + catch (60.3-64.6), the eruption + flashback
(73.6-79.2) and the river through to the wings (78.9-92.4). Scratch: /tmp/claude-0/s/949951425115/scratchpad/s14/hunt/ (r0 = before, r1 = after).
Page errors 0. Every hunt still after the fixes has mean luma 65 or more (lowest 67.1, S35 at 50 %).
- 16 "sky turned red" (52.7-54.0): the sky stayed blue with a purple horizon, because world14's red dome is a low additive band. FIXED: act2 adds its own red
  gradient dome, registered with sets.js home(o, false) so reset() hides it every frame. It fades in on S24 only, from "sky" to "red"+0.25 s.
- 18 "cracked" (60.8-61.3): the 3.2 u glowing crack strip stuck out past the slab into the air (a floating plank). FIXED: after SET.edgeCrack the strip is
  scaled x 0.6 each frame (found once by its 3.2 x 0.09 PlaneGeometry; edgeCrack sets its scale each call, so nothing carries over).
- 18/19 "slipped" -> "caught" (61.4-63.0): Mia rode the falling slab and dropped 7 + 5 u. By 62.0 her torso was 14 u under the lava, she was out of frame on
  "slipped", she waited under the surface through S29, and then she popped 7 u up into the claw at k 0.55. FIXED: one continuous fall
  (miaFall, a pure function of T0). She tips off the slab point at TSL and falls slowly out over the lava (feet stay >= ~0.7 above it, as probed),
  stays in frame in S28 and falls in the S29 foreground. From TC-0.45 the claw scoops her: her torso blends into the palm seat, the group slerps, and the limbs switch at w 0.5.
- 21 "It was Dad" (68.6-69.9): Daniel's blue hoodie bleached grey-white. Lowering the lift to 1.05 dropped the wide frame to luma 55, so the 1.5 lift is
  kept and the warm key is now 4.0 and moon-white (E.warm.color, which look() resets every frame). The hoodie still reads pale: NOT FULLY FIXED.
- 24 flashback (76.1-79.0): (a) the kid's 'wave' act read as arms at his sides from behind. FIXED: his right arm is raised and swaying (SET.aim). (b) the 0.8 push on
  "look" ran the lens into the kid's head (78.4-78.97). FIXED: push 0.94 / 0.6 s.
- 25 "where Mom was sleeping" (80.8-82.0): the lens at the bed's foot framed her jeans and duvet, with her face cut off at the edge. FIXED: the lens is now over her chest, looking
  up the bed, so her sleeping face + glasses on the pillow and the bed head read. (The window is no longer in frame; the red glow shows on the ceiling and walls.)
- OPEN 26 S39 (82.0-83.6): the river's front lobe crosses the street in front of Dad and flows under his feet; the ribbon behind it reads as a dark-red stain at
  this low angle, so "gulped" shows little lava. A town14 roof/fence corner blurs the lower-right corner (4.7 u from the lens, not inside it).
- Checked OK: dragon scale (one Dad model, no act scaling), Daniel's glasses on every human shot (15, 16, 17, 21, 27, 28), the flashlight in hand, Mia
  seated in the claw (19-22), the eruption shake only on "blew", the wings sprouting, line 29 (act3: the blue dragon with eye-rings).

## act3 W1 (lines 31-42), web/story/act3.js only (no set / cast / dragon file edits)
Stills at 0.15/0.5/0.85 of lines 31-42, before + after: /tmp/claude-0/s/949951425115/scratchpad/s14/a3w/{before,after,r7}/. Page errors 0.
After the fixes the lowest mean luma is 75.0 (L39 at 15 %).
- 31: the gulps happened on the pavement beside the river, with the back of his head to the lens. FIXED: he lands IN the river by the east bank (DG31 (1.6,0,17.6),
  facing west), dip 1, his mouth down in the lava, the throat/belly glow pulsing on each gulp. The gulp lens is in front of him over the river (DD drift).
  Line 32's DGP is unchanged.
- 33: the lobe filled the low lenses. FIXED: higher lenses look down over the front to the step + door (the gap reads in 'step'); lavaCool 0.1 -> 0.4 (steam), lift 0.85.
- 35 (OPEN since r1): FIXED by restaging. Dad stands in the middle of the lit night town (0,0,6) facing the lens, wings spread out over the roofs, head bowed (dip 0.35).
  There is a push on "night" and a pull-out + crane on "tucking". No erupt() in this shot.
- 36 ride (OPEN): Daniel's head dips (look [0, 0.75]) so Mia's laughing face reads above it.
- 37 porch: closer lens (Mom's laughing face + glasses read).  38 tuck: the lens is at bedside height, so Dad's face + Daniel's glasses both read. The "first" push is 0.93
  (at 0.85 the duvet filled the frame).
- 39: no silhouette (sil 0); a warm lava key (warm 8) and a closer lens: both dragons' faces read (luma 75-81).
- 40: the loaves were specks. For this shot only they are scaled x2.3, each pair spread +-0.34 apart on its stone (registered with home(), so reset puts them
  back every frame). The lens is low over the slab; warm 2.6. They still read a little egg-like/peach under the warm light.
- 41: the lens is on Mia (front, her face + the warm steaming loaf at her mouth on "warm"); Daniel is out of frame until 42 (unchanged).

## act1 fix pass a1fix (lines 0-14), web/story/act1.js only (no set / cast / dragon file edits)
Stills 0.15/0.5/0.85 of every line before/after + a 360x640 clip 0-49.4 s (page errors 0). Scratch: /tmp/claude-0/s/949951425115/scratchpad/s14/a1fix/.
- 0 hook: Daniel now faces the lens (lookAt cam, worried -> scared on "roars"), glowing mountain behind; lens closer, steadier drift; lift 1.38 / sign 1.3 (luma 62 -> 72-80).
- 1 dragon: SET.plume(T0, 0.22) after roarFlare (the smoke smeared the frame).
- 2 S05: lens (10,26,14) -> (-26,0,-36) over the town, the old river front 0.6 -> 1 from "and" so the lava pours into the west-half houses; a
  `mflashLava` look (mflash with sat 0.95, exp x1.12) added to E.LOOKS on that sub only (mflash turned the lava mud-brown).
- 3: the "swing" push shortened so the whole melted swing set stays in frame.
- 5 kiss: lens over Mia's headboard looking down the bed: her face on the pillow + Dad's face/apron as he rises. PARTIAL: at the kiss itself his
  bent head shows its crown (the kissGoodnight bend points his face down).
- 7 laugh: tighter two-shot (both faces); Dad's brows are the burnt patches (no brows).
- 8 warm feet RESTAGED (warmFeet rig not used): Mia sits on a pool chair at (333.5, 1.05, 2.8) facing +X, legs out and apart, laughing; Dad stands
  at her feet (bend 0.2), hands on her soles, glowHands 0.75. Residual: arm/torso self-overlap ~0.13 at Dad's shoulders (R6 arms angled in), arm-leg contact 0.02.
- 9: closer over Daniel's sad face. 10: the r1 lens kept, Daniel right of the OVEN BROKEN sign turned 3/4 to the lens, right hand pointing at it.
- 11: Daniel faces the lens, puzzled (f_c_sus) + shrug, mountain behind. 12: he is 3/4 to the lens, smoke puff scale 1.6.
- 14: a darker, larger copy of the footprints (Footprints2, same instance matrices, home(.., false): hidden by reset, shown on the 'prints' sub only).

## act2 fix pass a2 (lines 15-28), web/story/act2.js only (no set / cast / dragon file edits)
Stills 0.15/0.5/0.85 of lines 15-28 at 540x960, 360x640 clips of 23 (73.6-76.2) and 27-29 (85.5-96.0); page errors 0; lowest mean luma 66 (21 "Dad"
crest), clip minima 81 (23) and 73 (27-29). Scratch: /tmp/claude-0/s/949951425115/scratchpad/s14/a2/ (r0 = before, st/ = final stills, c23/c27 clips).
- 18 slip: the 'crack' lens tracks Mia (trk 0.55) + a 0.8 push on "slipped" (crane 22 -> 12), so she tips off the slab in frame.
- 19 catch: the push lands on "caught" (0.62, was 0.85 on "claw") and the lens tracks Mia (trk 0.6): she is centred in the closing claw.
- 21 THE REVEAL: three sub-shots. 'brows' the whole head (no eyebrows); on "flour" in close on the flour patch; from "chest" a slow move UP the
  chest (RHD - RCH) + a 1.6 pull back, landing on the whole face by "It was"; the cut to Daniel is now ON "dad" (was "it") with a short
  crash, shock face held to dad + 0.5. Daniel's lens there uses mcraterDan (act2 look: mcrater with a moon-white key from the lens side and
  a neutral sky fill; custom looks get no orange env), the crater light x0.3 and ANTI (see below): his black hair + blue hoodie read.
- 22 "behind him, the lava bubbled up": the lens is IN FRONT of Dad, the pool behind him, and the pool beat is pulled onto the words
  (SET.eruptPool(max(rig k, "lava" -> "up" + 0.3)); the rig's own k ran 70.7-72.9, past the words).
- 23 "it blew": summit in the upper middle with sky above (L [0,100,-236]), lens at the street centre [1.5,6,-8] (the old lens's "volcano"
  push ran through the porch of the house on the right once L was lowered), crash 0.78 on "blew". The rig is led by 0.12 s for this shot
  only (SET.erupt(tr + 0.12)): the flash lights the slope on "it", the column is out on "blew" and fills by 75.5. Nothing else moved.
- 24 flashback: a sepia look mflash24 (mcrater base, sat 0.34, amber key + fog, defined in act2) and two beats: the kid's FACE waving on
  the rim (lookAt cam, lift 1.45) until "dragon", then over his shoulder the dragon turning from the lava to him ("dragon" -> "away" + 0.2).
- 25 river: a high lens over the back of our house straight up the street [7,21,47] -> [0,4,-62]: the glowing river runs down the slope
  and the street toward the roof in the foreground, push on "straight". Mom: inside her room from the bed's foot, high (face + glasses
  read); the lava glow pours in (warm 22*k orange inside the window, lift 0.7). From outside the glass (MAP.MomHouse) her body hid her
  face; from beside the bed her face read upside down. The window itself is not in this frame.
- 26 gulps: raised + upstream [-7.5,9.5,-12.5] -> [0.2,3.6,1.5]: the front lobe glows in the street between the lens and his face.
- 27: smoke out on "sneezed" (k from 0.42). 'fire' lens moved to the +X side (from -X at 4.4 u it sat inside Dad's body), jet 50 deg to
  screen right, out ON "fire" (k from 0.5, scale 2.3); his 3/4 face left of centre. A head-up variant sent the jet out of frame (reverted).
- 21/27/28 Daniel's hair: the brown came from the eruption's 420 u blast light (8e3 at the summit lights the whole town orange), the river
  front light and the crater lights. coolDan(k, kc, ka) scales, this frame only, the rig lights that erupt14 SETS every frame and reset()
  restores (river front / mid 34/40 u 0xff6a24, blast 420 u, SET.craterLight) and shows ANTI, an act2 PointLight copy of world14's
  static crater light pl2 with NEGATIVE intensity, registered with home(.., false) so reset() hides it every frame. Plus a cool warm()
  colour 0xcfdcff + CUR.fill 1.5. Static lights (pl2, lanterns) are never written.
- OPEN 27: the fire jet is a soft sprite burst (dragons14 puff): it reads as an orange burst beside his face, not a long flame.
- OPEN 24: mflash24 is a desaturated amber look, not a true sepia filter (the 2D grade has no sepia outside POST.legacyGrade).
- OPEN 28 'wings': from behind (his face is not visible; the wings are).

## final check (after the a1/a2/a3 polish)
All 43 lines at FRAC 0.5 in one stills call + 0.2/0.8 of 2,3,5,7,8,21,23,25,27,28,33,35,36,39 (540x960): page errors 0, lowest mean
luma 67 (27 at 0.5); 68 (27 at 0.8). Scratch: /tmp/claude-0/s/949951425115/scratchpad/s14/final/ (m50, m0.2, m0.8, c12 clip).
- 12 (web/story/act1.js only, one number): DR.sneeze rate /1.6 -> /2.3: the smoke puff had faded before "smoke comes out" (k 0.89 on
  "smoke"); now it drifts across the frame through "little / smoke / comes". Clip 39.2-43.0: page errors 0, min luma 101.
- out/sheet_1..3.jpg remade from m50 (label: line + mean luma, the word at 0.5). build/par_plan.json: 4035 = ceil(134.495*30), contiguous.
- STILL WEAK: 5 kiss (Dad's crown fills the frame, Mia's face upside down; side lenses tried, worse), 27 fire (soft orange burst at the
  frame edge, Daniel small), 28 wings from behind, 21/27/28 Daniel's hair + trousers read brown under the lava light.
