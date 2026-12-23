# AUDIT 14 — "Never Climb the Mountain" (s14_final.mp4, 134.5 s)

I re-checked every one of the 102 incoming findings against freshly extracted frames: a 4 fps full pass at 540x960, 0.1 s strips at key beats, and full-res crops. I merged duplicates. I rejected findings that the frames contradict, and rewrote the ones that were only partly true.
The voice and story (build/timing.json, SCRIPT.md) stay. Everything here is visual.

Sheets in this folder:
- `audit_sheet_1.jpg`: hero models (dragons, reveal props)
- `audit_sheet_2.jpg`: staging, clipping, camera
- `audit_sheet_3.jpg`: story readability and lazy sets
- `compare_sheet.jpg`: #12 | #13 | #14 on equivalent shots (opening house, town street, emotional close-up, hero set, parent and child)

Severity: **H** = breaks the story beat or is an obvious bug. **M** = clearly cheap or wrong. **L** = polish.

## Root cause (H, whole film)
- **No new modelled assets.** `diff -rq s13/assets s14/assets` is empty: the two folders are identical. Everything good-looking in #14 (home, bedroom, kitchen, bakery, street) is inherited from #12/#13. Everything new (volcano, crater rocks, both dragons, lava, swing, flashlight, footprints, bread) is code primitives. **Status after redo: FIXED: m14 bpy GLBs for the village, volcano, props and both dragons.**
- **Empty town.** `cast14.js` TOWN has 6 extras, and I could not find a single townsperson in any frame of the 4 fps pass. #12 and #13 put crowds, lanterns and greenery in most exterior shots (see compare_sheet rows 2 and 4). **Status after redo: FIXED: 36 villagers + the TOWN extras in the exterior shots (L0, L2, L23, L25, L34); final pass adds crowd SFX in L23 / L34.**
- **Flat ground planes everywhere outside.** Lilac path ribbon, sage or olive lawn, grey ash plane, beige plane at the horizon edge. Rocks are faceted dodecahedron "dice". Clouds are blurred sphere clumps. **Status after redo: IMPROVED: photo grass, pavers, a scorched plate with frayed edges, modelled rocks.**

## MODEL
| t (s) | line | sev | finding | status after redo |
|---|---|---|---|---|
| 6.0–6.9 | 1 | H | A white flour patch is already on the dragon's chest at 6.5 s, which gives away the L21 "flour on its chest… it was Dad" reveal. The dragon just stands there on "lives on top". | FIXED: L1 is a silhouette with flour 0 (flour is 0 before L17 everywhere; checked); the wings open on "lives" |
| 5.5–6.9, 54–57, 127.5–129 | 1/17/39 | H | Crater rim: identical flat-shaded faceted boulders (some as big as the dragon's torso), orange polyhedron shards, and a cone texture of black scribble cracks. A placeholder look. | IMPROVED: modelled crags, rock GLBs (t14_mtn_rocks), scree and a crusted pool; still stylised (asset-side, open) |
| 0–5, 46–53, 74–76, 109–111 | 0/14/23/34 | H | The volcano is one smooth cone with tiled grey texture and black pebbles stuck on like stickers. No ledges, strata or vegetation. Huge empty grey areas. | IMPROVED: terraces, warped strata, a gully, trees round the foot, a hot path; still one big cone in the wides (asset-side, open) |
| 57.0–59.0 | 17 | H | "Gulping it down": the mouth stays closed and no lava goes in. The "gulp" is a glowing ring sliding down a sausage neck (reads as a neck brace). Dark nostril balls sit on top of the head. The material is matte salmon rubber, not "huge red". | FIXED: side lens at jaw height, the lava stream goes into the open mouth, throat glow; one gulp SFX on "gulping" |
| 57.8, 63–66, 112–114 | 17–35 | H | Dad-dragon is built from smooth, slightly translucent super-ellipsoid capsules with ball-joint arm segments and stubby wings. A different style from the blocky R6 world, with no texture. | FIXED: detailed B dragons (dragons14.js over proto/detailed/dragonsB.js), textured, with real claws / wings |
| 66.0–66.5 | 21 | H | "The dragon had no eyebrows": the model has big brow pads above both eyes. The picture contradicts the narration. | FIXED: bald singed brow shelf (singe 0.85), no brow pads; L21 opens on a 3/4 close-up of it |
| 69.0–69.5 | 21 | H | "It was Dad" cuts to a human in Daniel's blue hoodie and glasses, with a forehead bump and brown pants. No moustache, no yellow shirt. Viewers will read it as Daniel, so the reveal fails. | FIXED: the 'memory' insert shows human Dad (moustache, yellow shirt, floury apron) in the L5 kiss pose, then Daniel's reaction |
| 92.5–93.0, 101–104, 118, 129.7 | 29–40 | H | Daniel-dragon's "glasses" are a thick black torus that floats off the face. At 101 and 118 it hangs sideways or upside down with a stick poking out. Brow capsules float above it. Pale lavender-white skin, capsule seams. | FIXED: modelled rings on the face, face-on in L29 / L32 / L36. OPEN (minor): at a few L31 frames the left rim sits slightly off the face |
| 104.5–107.0 | 33 | H | "One step from our front door": the lava is a glossy, hard-edged dome decal several metres from the porch. No crust, steam or glow on the house. | FIXED: crusted stopped front with steam and a door glow; the 'step' lens has the nose, the stoop and the door in one frame |
| 79.5–80.5 | 25 | H | "Lava rolled down": a perfectly straight orange strip ruled down the cone, then one orange blob on the street. | PARTLY: banks, levees and a meandering route, but the river is still a narrow ribbon (erupt14 / world14, open) |
| 129.5–130.5 | 40 | M | "Bread on the hot rocks" is glossy orange ellipsoids in pits, which read as dragon eggs. Dad is only headless legs top right. | FIXED: modelled boules / batards / baguettes with warmCrust + steam, both dragons in frame. OPEN (minor): the claw does not turn a loaf |
| 133.0–134.0 | 42 | M | "Mine's a little burnt": the loaf is the same brown as Mia's and passes through the hand cube. No black crust or smoke. The push-in ends on the face with the loaf out of frame. | FIXED: charcoal crust + smoke wisp; final pass: the loaf is held out in his fist at chest height (it read as floating over his shoulder) |
| 49.5–51.0 | 15 | M | "Grabbed a flashlight": there is no flashlight model, only a white disc at his hand, and the light pool falls away from it. | FIXED: modelled torch (t14_prop_flashlight), aimed down the path |
| 26.2–28.4 | 7 | M | "Eyebrows burned off": the burn is small pink blush strokes that read as rosy cheeks. Dad's apron is a flat slab that floats in front of the torso. | FIXED: singed patches + moustache, apron flush; final pass: L7 framed head + shoulders (the face filled the frame under the caption) |
| 12.6–14.9 | 3 | M | Melted swing: grey tubes with a floating pink disc on flat grey ground with blob decals. A single cabin stands in for "burned houses". | FIXED: modelled melted swing, three modelled burned houses, charred fences, the 1976 plaque read from its front |
| 75.5–76.0 | 23 | H | "And it blew": the cone turns pink and a textured lava pillar stands on the summit. No blast, smoke or shake. | FIXED: plume billows, the blast, one shake + subboom, a panic crowd running at the lens (+ a crowd gasp SFX, final pass) |
| 74.0–75.0 | 23 | M | "The mountain was a volcano": the same cone, a small glow, no plume. | IMPROVED: the summit glow + plume on "volcano" over a crowded street; no big pre-blast change |

## SET / LIGHTING
| t (s) | line | sev | finding | status after redo |
|---|---|---|---|---|
| 3.8–5.5, 6.9–8.7, 48–53 | 0/2/14–16 | M | The path is an untextured mauve ribbon or a floating slab with a thick visible edge across the frame (48.5, 52). The ground below it is a flat sage plane. | FIXED: Path14 with frayed edges on photo-grass slopes; no slab edge in L0 / L14-L16 |
| 46.0–47.5 | 14 | H | Footprints: flat black decal ovals (a huge one in the foreground) on an empty grey-green plane with a hard horizon. | FIXED: shoe-print decals settled on the ground, leading past the TURN BACK sign with the pink bow |
| 54.5–56.5 | 17 | H | The moon is a stretched oval. The sky goes back to blue/purple one beat after "the sky turned red" (53.5). | FIXED: the sky stays red on the path and at the summit (volcano sky) |
| 52–54 | 16 | M | "Rocks got hotter": the slope tints brown/red, but there is no glow, steam or cracks. Daniel is tiny in the wide. | FIXED: hot-path cracks, steam vents, scorched patches (L16) |
| 58–72 | 17–22 | M | Red dragon on orange lava under a red-purple sky: same hue and value, so the silhouette dissolves. | IMPROVED: cool keys and rims separate Dad from the lava in L19-L22; L17 'gulp' still red on red in places |
| 24.3–29.6, 39.5–45.5, 130.5–132.5 | 6–13, 41 | M | Interiors spend 25–35% of the frame on blank brown ceiling and a stretched, wavy wood floor. Kitchen "at sunrise" has no warm light or window shafts. | PARTLY: beams + board ceilings, sunrise light in the kitchen; ceilings still 15-25 % of the frame in L5 'leaves', L7, L8, L12, L41-L42 (open) |
| 81.0–82.0 | 25 | M | Mom sleeping: a top-down block doll lying on top of the bed with no blanket, the room washed salmon-pink, and no threat visible. | FIXED: Mom under her duvet to the shoulders, face readable, glow capped |
| 93.5–96.0 | 29 | M | "Rings around my eyes like glasses" is spoken over a static wide in which the glasses are a few pixels. Background is one lone house on a flat tan plane. | FIXED: L29 close-up on the rings (about 30 % of the frame) |
| 116.0–117.5 | 36 | M | Sunrise flight: two small dragons over the bare cone, and Mia is not visible on Daniel's back. | FIXED: both dragons lit by the sunrise, Mia visible on Daniel's back |
| 5.9, 8.5, 77.5, 112.5 | — | L | Clouds are blurred sphere sprites that look like dirt on the lens. | FIXED: painted cloud banks (sky14) |
| 17.7–19.2 | 5 | L | Clock insert: a lamp top pokes into the bottom edge, and the hands read 12:00 while the caption says 11:59. | FIXED: the clock reads 11:59 with no lamp in the frame |
| 124.0–124.5 | 38 | L | About 1 s of an empty bedroom corner (clock reading six) before the people appear. | FIXED: the L38 clock shot has Daniel's bed beyond, then the tuck |

## STAGING / CAMERA / CLIPPING / ANIMATION
| t (s) | line | sev | finding | status after redo |
|---|---|---|---|---|
| 2.8–3.0 | 0 | H | The push-in goes straight through Daniel's head (2.85–2.95 in the 1/30 s strip) and he vanishes with no cut. "The mountain roars" has no visual roar. | FIXED: no push through a head; the roar shot is over Daniel's shoulder with the crowd flinching |
| 0.0–2.8 | 0 | M | Daniel is framed low, so the word captions sit on his glasses. | FIXED: eyes in the top 30-45 %, captions on the chest |
| 19.2–22.0 | 5 | H | The kiss: top-down behind Dad, so for about 3 s the frame is the back of his black hair. Mia is an upside-down face under the caption, and Dad's arms and apron clip into the bed. | FIXED: window-side 3/4: both faces read, Dad lifts his head on "Night, peanut" |
| 29.6–32.2 | 8 | H | "Warms her feet on his hands": Dad's arm block covers Mia's legs. Hands and feet are hidden in a bloom blob, so only the glow tells the gag. | FIXED: 3/4 front on the glowing hands, then Mia's soles on his hands (both faces) |
| 42.9–44.5 | 13 | M | Sitting up in bed: the legs are one black slab on top of the blanket. | PARTLY: the sit-up duvet is still a flat slab (duvet14, open) |
| 45.0–45.5 | 13 | M | Empty-bed shot: camera near the floor, stretched planks fill the bottom ~45%, and nothing marks the bed as Mia's. | FIXED: framed on Mia's bed with the M-I-A bunting and the thrown-back duvet |
| 48.0–49.0 | 14 | H | Mia climbing: her head is turned about 90° off her torso and the teddy is jammed into her legs. | FIXED: Mia walks up the path facing the lens, the teddy in her arm |
| 59.5–61.0 | 18 | M | Mia stands in a stiff T-pose on a low-poly boulder. The orange wash turns her hair ginger (brown at 48 s). | FIXED: SET.edgePeek on the lip (no T-pose) |
| 61.0–61.5 | 18 | H | "The rock cracked" is a flat yellow strip pasted on the rock top. No split, debris or tilt. "She slipped" is a T-pose slide. | FIXED: crack insert along the break line; final pass: the slip lens is above her face (it saw only her chin) and the key is softer |
| 62.0–62.5 | 19 | H | Mia lies face-down ON the lava like a floor before any catch. The danger is gone and it reads as a bug. No spin is visible. | FIXED: she never lies on the lava; the claw catches her mid-fall |
| 63.0–64.0 | 19 | H | "Caught her in one claw": Mia is tiny in the distance and the claws pass through her body. | FIXED: fist grip (holdMia), her face reads in the catch |
| 64.4–65.6 | 20 | H | "Got you, Peanut": Mia is a few pixels jammed in the fingers. The dragon grins at the camera, not at her. The head is cropped at 65.5. #13 fills the frame with a face at its emotional beat (compare_sheet row 3). | PARTLY: her face reads 2.1 u from his mouth; his eyes look at the lens rather than at her, and she is small (open) |
| 67.5–68.0 | 21 | H | "Flour on its chest": camera under the chin, head cut off, the frame is a pink neck tube, and the flour is a faint pale bubble cluster. | FIXED: chest-up close-up with a warm key: the flour patch reads on the crimson |
| 70.0–73.5 | 22 | H | "The lava bubbled up… he'd stopped gulping": a few faint domes. He was never shown gulping and grins at the camera without worry. | PARTLY: the pool rises behind him and he turns back on "stopped"; the rise is mild (open) |
| 76.5–79.0 | 24 | M | Flashback: the kid waves cheerfully during a disaster memory, and a double exposure muddies 76.0 and 79.0. Hair reads brown at 76.5 and black at 78. | FIXED: the kid is scared with a lantern (no wave); final pass: the grey sepia is now a warm colour grade (director note). OPEN (minor): the kid's eyes bulge |
| 82.5–85.5 | 26 | H | "Dad gulped and gulped": the dragon crouches with its mouth closed beside a lava "log". The top-down wide shows no overwhelming flow. Mia, last seen in his claw, has vanished. | FIXED: Dad wades into the front, two visible streams on the two "gulped", pushed back by "dragon"; Mia on the bakery roof |
| 86.0–87.0 | 27 | M | "I was so scared": Daniel stands calm in a lantern-lit street with arms hanging. The sneeze puff comes off the top of his head (87.0), not his nose. | FIXED: a scared close-up with his head in frame |
| 40.75–41.5 | 12 | M | Sneeze "smoke" is a soft vertical billboard with a hard edge hanging beside his head. A red forehead dot appears. | FIXED: the puff leaves the face forward; no forehead dot |
| 87.5–89.5 | 27 | H | "It wasn't smoke. It was fire": an orange blur next to him (89.0), gone by 89.5. Nothing comes from his mouth. | FIXED: the fire jet comes from his mouth and leaves the frame diagonally |
| 91.5–92.0 | 28 | M | "I grew wings": flat membrane planes on the R6 body, with wing bones through the sleeves. | FIXED: paws, hand flames and wings from the transform; final pass: the wings lens is pulled back (the fire column filled the frame) |
| 92.0–92.5 | 29 | M | Transformation is a white flash ring and a pop, with no morph on screen. | IMPROVED: a fire column transform with the wings reveal, then the hard cut to the dragon |
| 96.5–98.0 | 30 | M | "Dad roared": mouth open, but no breath, shake or head motion. Daniel is cropped by the right edge. | FIXED: final pass: the lens is pulled back so his roaring head is in frame; roar SFX on "roared" |
| 99.5–101.5 | 31 | H | "Dove… Gulp, gulp, gulp": a rigid hover over a rug-like lava decal, then the snout stays shut above the lava. Nothing is swallowed. | FIXED: three gulps with three streams + SFX, the dive comes down on "dove". OPEN (minor): a crust mound fills the lower 30 % of the gulp lens |
| 101.6–104.0 | 32 | M | "Spiciest soup": the only reaction is a static tongue. The push-in ends on a wall of blue plus one torus, so "world" lands on an unreadable frame. | FIXED: tongue, blush, tears, his face fills the frame on "world" |
| 107.2–111.0 | 34 | H | "Dad, gulping the lava so it never spills" plays over a lava river down the entire Main Street. The picture says the opposite and contradicts "the lava stopped" 4 s earlier. Dad's mouth is shut. | FIXED: 'fear' over the crowd, 'dad' Dad roaring over them (+ roar and gulp SFX, final pass), 'rim' Dad gulping at the crater; the street lava is cooled crust, nothing spills |
| 111.5–115.0 | 35 | M | "Tucking in the whole town": a 4 s front-on idle of Dad-dragon in an empty street. No tucking image, no sleeping town. | FIXED: a lit sleeping street with Dad in it + a wing sweep. OPEN (minor): nobody visible behind the windows |
| 115.5 | 36 | M | Ghosted crossfade (two shots overlaid) at the start of the sunrise shot looks unfinished. | FIXED: hard cuts only |
| 118.0–119.0 | 36 | H | Mia is buried waist-deep in Daniel-dragon's neck and her arm goes through the wing root. The glasses ring is flipped with a stick sticking out, and Dad's head is cropped off. | FIXED: Mia sits on his back (rideMia), glasses face-on, Dad in frame |
| 119.5–121.0 | 37 | M | "She just laughed": Mom's laugh is a knee-raise crouch, with her leg through her arm cube and an arm block over her face. | FIXED: hand to her chest, face clear |
| 122.5–123.5 | 37 | M | Wide on the porch: Mom stands stiff, Dad is half hidden with his face turned away, and Mia is missing. | FIXED: Mom 3/4 with arms open, Dad beside her. OPEN (minor): Mia's back is large in the left foreground |
| 125.0–127.5 | 38 | H | "Dad tucked me in": Daniel lies on top of the blanket with his leg blocks sticking up. Dad's arm hovers and his face is cut off at the right edge. #13 (24 s) shows the same bedroom with the child properly covered. | FIXED: final pass: high over the bed's side, Daniel's face on the pillow and Dad 3/4 bending in (the reviewed lens saw the back of Daniel's head) |
| 128.0–129.0 | 39 | M | "Now I work the night shift too": both dragons stand in A-pose on the dice rim and do nothing. | FIXED: both dragons dip and drink, 3/4, with two roars |
| 14.9–17.7, 35–37.4 | 4/10 | L | Dad stands at the family house door, not at a bakery. Daniel's stock wave repeats at 15.5 and 35–37. The "OVEN BROKEN" sign never gets a push-in. | FIXED: Dad at the bakery; the OVEN BROKEN sign gets its own shot with a push; no repeated wave |
| 37.4–39.3 | 11 | L | "Where does the hot bread come from?": Daniel walks toward camera with stiff arms. No question gesture, no look at the mountain. | FIXED: palms-forward shrug, then the turn to the mountain |
| 86, 89, 69 vs 1.2, 42 | — | L | Pants colour continuity: Daniel's legs are dark grey or brown in some shots and black in others. | PARTLY: black in most shots; brownish under the red crater / eruption key in L17 'rim', L21 'dan', L27-L28 (open, minor) |

## Rejected or corrected on re-check
- 0–3.8 "arms in a near T-pose": rejected. Daniel's arms hang down. The arms-out pose is real for Mia (59–61) and Mom (122.5), not for Daniel here.
- 8.7–10.8 "the lava never covers anything": corrected. At 10.5 the lava does fill the street. The real problem is that the houses are already burned before it arrives.
- 22.25 "teddy floating on the wall": rejected. The teddy sits on top of the toy box.
- 28.5–29.6 "translucent shoes, handle through hand": not confirmed at 4 fps. Dropped.
- 81–82 "the cut comes late, after 'Dad'": rejected. The cut lands at 82.0.
- 90.0–90.5 "the hands are never framed": rejected. The glowing hands are in frame at 90.5, though it is only a generic bloom.
- 91.0 "semi-transparent dragon during the dissolve": rejected. The dragon is solid at 91.0.
- 92.0 "the transformation happens off screen": downgraded to M. There is a flash ring on screen, but no morph.
- 57–57.5 "the moon jumps": not confirmed. Dropped.
- 116 "the sky has banding": not confirmed at this resolution. Dropped.

## Final pass (2026-12-23): status summary
Checked on: 540x960 stills of all 43 lines at FRAC 0.1 / 0.5 / 0.9, two full 360x640 / 24 fps clips (before and after the final-pass
fixes: 0-67 s and 67-134.5 s), frame-to-frame jump and single-frame flicker scans, and stills at word times. Every run: 0 page errors.
- Luma: every line's mean >= 72 (L1, the night silhouette); the darkest single frame is 66 (L1 at 6.67 s); no line under 65.
- Flour on Dad: 0 before L17 (L1 silhouette flour 0; dragons14 defaults to 0 before line 17). Daniel wears his glasses in every human
  shot (dg_ faces) and his rings in every dragon shot.
- Fixed in the final pass: the bedroom / kitchen floors that rendered as grass (the hills' photo grass came up through the interior
  floors; Hills14 now discards fragments inside the interior footprints: L6 sunrise was grass for most of the shot), L7 framing, L18
  Mia's face in the slip, L24 colour grade, L28 wings lens, L30 Dad's head in frame, L34 crowd lens, L38 tuck lens, L41 Dad in the
  kitchen, L42 loaf in the fist; sound: roar + gulp + crowd gasp in L34, a crowd gasp in L23.
- Open (rows marked PARTLY / IMPROVED / OPEN above): the lava river is a narrow ribbon (L25-L26); the volcano / crater are still
  stylised; interior ceilings 15-25 % of the frame; the L13 duvet slab; L20 Dad's gaze at the lens; L22 mild pool rise; pants brownish
  under the red key; small items (L31 rim / mound, L35 empty windows, L37 Mia's back, L40 claw, L24 kid's eyes, L29 'small' lens).
