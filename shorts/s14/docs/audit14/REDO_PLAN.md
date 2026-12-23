# REDO PLAN #14 "Never Climb the Mountain": #12/#13 quality, same voice and story

The user's note: "I love 13, and 12, don't like 14. Lot of mistakes, laziness in the models, repeat 14 like 13 and 12."

What stays: the recorded voice and the line timing (`build/timing.json`, 43 lines, 134.5 s), and the story (`docs/story14/SCRIPT.md`).
Everything visual can be redone: models, sets, lighting, staging, camera and animation.

Sources for this plan:
- `AUDIT_14.md` and its sheets in this folder (the confirmed findings, with timestamps).
- The why-12/13 comparison in `/tmp/claude-0/s/949951425115/scratchpad/audit14/why1213/sheets/`. I looked at `anim14.jpg`, `compare_sheet.jpg`, `audit_sheet_1.jpg` and `audit_sheet_3.jpg` again for this plan.
- The code: `web/story/dragons14.js`, `cast14.js`, `m14/world14.js`, and `docs/MODELS_12.md`.
- The bpy library pattern: `src/models/bt2_monster.py` (a creature built from named pivot parts), `kit.py` `box(bevel=)`, and bpy 5.3.1, which imports here.

Line numbers below (L0 to L42) are `timing.json` indices.

## 0. Why #14 failed

#14 added **zero new modelled assets**. `s14/assets` is identical to `s13/assets`.
- The shots that look fine (home, bedroom, kitchen, bakery, street houses, R6 cast) are inherited from #12/#13.
- Every story-specific hero element is a three.js primitive with flat or vertex colour: the volcano, the crater, the rocks, both dragons, the lava, the swing, the bread and the flashlight.
- #12 and #13 put their effort exactly there: the hero set pieces, crowds, faces that fill the frame, and a signature sky and palette. #14 spent nothing there.

The redo spends the effort on four things:
1. bpy GLBs for every hero model.
2. Populated worlds.
3. Readable lenses on the story beats.
4. A lighting look that is not all orange plus navy.

**Rule for every step:** no new primitive-built hero object. If it is on screen for more than 1 s and the narration names it, it is a bpy GLB.

---

## 1. The dragons: options and recommendation

The dragons are on screen for about 60 of the 134 s (L17 to L39), so they decide the film. The current ones (dragons14.js) read as smooth, translucent vinyl toys:
- The parts are super-ellipsoid capsules with no texture.
- The "gulp" ring looks like a neck brace.
- Dad has brow pads, although the line is "no eyebrows".
- Daniel's glasses are a black torus floating off his face.
- Dad's red body dissolves on the red lava (audit_sheet_1: 57.5, 66.0, 101.0, 103.75, 129.5).
- They are in a different style from the blocky, bevelled R6 world they stand in.

### Option A: a Roblox-style blocky dragon built from bevelled parts (bpy)
Build each dragon like a Roblox catalog or UGC creature: rigid, bevelled, chunky parts, each parented to an Empty named after the existing joint in `J` (body, hips, torso, chest, neck0..N, head, jaw, armL/R, foreL/R, handL/R, fing*, thumb*, thighL/R, shinL/R, footL/R, tail0..N, wingL/R, eyeL/R).
- This is the same pattern as `bt2_monster` (Seg_0..9 pivots, JawUpper/JawLower) and as the R6 avatars: rigid parts, no skinning.
- A loader (`m14/dragonGLB.js`) attaches each GLB part node under the matching `J[name]` group. `pose()`, `palm()`, `back()`, `mouth()`, `holdMia`, `rideMia`, `flyAlong` and `transform` keep their signatures, so the act files keep working.

Pros:
- Same visual language as the R6 cast and the lake kit.
- Textures and baked AO the way #12's library does them.
- No skin weights to break.
- The existing pose code drives it on day 1.
- Easy to fix part by part after the user's notes.

Cons:
- A rigid-segment neck can show gaps when it bends. Fix: overlapping collar plates (each segment's front lip covers the next one's back lip) and a limit of about 0.35 rad per joint.
- The gulp bulge must become a glow that moves segment by segment plus throat plates that swell (scale y/z of a `throat_k` sub-node), not a smooth deforming bulge.

### Option B: a detailed bpy model with an armature and skinning
An organic, sculpt-style dragon with weight-painted bones, exported as a SkinnedMesh.

Pros: the most "real" creature, with smooth deformation.

Cons:
- It makes the style mismatch WORSE. The core complaint is exactly an organic toy standing in a blocky world.
- Scripted weight painting is error-prone, and it gives candy-wrapper twists at the neck and shoulders.
- `pose()` has to be rewritten for bones, and every palm, back or mouth socket has to be re-derived.
- It costs about twice the hours of A, with more rounds of fixes.
- Nothing like it exists in the #12/#13 library to copy.

### Option C: keep the dragons in shadow or silhouette, with close-ups of eyes, claws and teeth
Pros: cheap and moody, and it works for a few beats (a roar at the summit, a wing passing over the moon).

Cons: the narration needs the dragons to read in full light again and again:
- "Huge red dragon gulping it down" (L17).
- "No eyebrows and flour on its chest" (L21).
- "Small, blue, with rings around my eyes like glasses" (L29).
- "Two dragons flew home. Mia rode on my back" (L36).
- "Both dragons" at the bread (L39-40).

You cannot hide a lead character for 60 s, and hiding things is the "laziness" the user is complaining about.

### Recommendation: A, plus C for three beats
Build both dragons as **Roblox-style bevelled part models in bpy** (option A). Use option C staging only where it helps the story:
- **L1 (5.4-6.7):** Dad-dragon as a silhouette on the summit against the glow, eyes only. This also removes the flour spoiler that is visible at 6.5 today.
- **L17 opening (54.0-55.5):** a silhouette that steps into the lava light.
- **L34 (107.2-110.7):** a backlit wide over the town.

Why A: it is the only option that matches the R6 world, keeps the working rig API, and can be reviewed part by part.

Design spec for A (for the review sheet):

| | Dad (red, huge, 12.6 u head top) | Daniel (blue, small, 5.3 u) |
|---|---|---|
| Body value | **dark** crimson-maroon base (~#7c1a14), charcoal scale tops, so he separates from the orange lava by value, not only by hue | cobalt base (~#2f6fd0), lighter sky-blue scale highlights |
| Surface | a 1024 PIL texture made in bpy (like `bt2_monster.skin_arr`): bevelled scale tiles, darker grooves, lit edges, soot smudges on the snout | the same scale texture, cleaner. Hoodie-blue belly plates with a kangaroo-pocket plate and two drawstring tabs (his hoodie) |
| Belly | 7 separate bevelled cream plates with grooves, scorch-darkened at the throat | 6 plates in hoodie blue |
| Head | a blocky Roblox head: square snout, a flat brow shelf with NO brows (two bald pink singed patches + soot texture), modelled nostrils (slots, not balls), interlocking block teeth, a jaw on the `jaw` pivot that opens to 0.75 rad | a big rounded-block head, nub horns, two dark brow tufts (brows 1 → 0 after the lava) |
| Glasses | no | **two flush navy eye-ring plates sunk into the face mesh** (part of `head`, not a floating torus), with a bridge plate over the snout. They read as glasses at 540x960 from 6 u away. |
| Eyes | big Roblox-style eyes (white, iris, highlight), lids as a separate `lid` mesh | bigger eyes, brown iris (Daniel) |
| Flour | a white flour decal plate on the chest, `visible` **only from L17 on** (never in the L1 shot) | no |
| Wings | big: span about 2.2x body height. 4 finger bones as bevelled blocks, membrane as 3-4 flat bevelled panels per wing with a darker inner gradient, a claw at the thumb | wingK 1.45 (bigger relative to body, he carries Mia) |
| Horns, claws, spikes | ivory with a gold-tan gradient, blocky with bevels, a spike ridge down the back to the tail tip | short pale nubs |
| Rim light | a cool blue-white rim (`uRim` toward #9fc8ff) so he reads on lava at night | warm rim at the climax (lava side) |
| Gulp | `throat0..N` plates swell in sequence, and an emissive band runs down the segments; the belly plates glow; a lava stream visibly enters the jaw (see 4) | the same |

Deliverables:
- `src/models/t14_dragon.py` → `assets/t14_dragon_dad.glb`, `assets/t14_dragon_dan.glb`.
- `web/story/m14/dragonGLB.js`, the loader that binds the parts to `J`.
- `web/test/models14.js`: fixed lenses showing a turnaround (front, 3/4, side, back), six poses (stand, dip-gulp, roar, catch with palm up, hover, fly with Mia), and a scale lineup next to R6 Daniel and Mia.

---

## 2. Sets and props to rebuild with #12's Blender library approach

Pipeline: `src/models/t14_*.py` → `assets/t14_*.glb`. Add the names to ASSETS14 in world14.js. Use bevelled blocks, 2-3 layered materials per object, a baked dark-in-the-corners / light-on-the-edges feel, and one merged mesh per material (performance: a 1080 frame must render in under 2 s).

**Keep the anchors** (world14.js): MAP.Mtn (0,0,-240), RR 20, HR 138, LAVA_Y 131, MAP.DragonPool, MAP.Rim, MAP.Edge, MAP.TurnBack (8.6,0,-60.5), MAP.Home (0,0,32), MAP.HomeDoor, MAP.LavaStop (0,0,27.4), MAP.Porch, MAP.Bakery, MAP.Swing. Announce any coordinate change at the top of a new `MODELS_14.md` first, as MODELS_12 does.

| # | asset | what it replaces (audit evidence) | build | prio |
|---|---|---|---|---|
| V1 | **t14_volcano** | a smooth height-field cone, tiled grey, sticker pebbles (0-5, 46-53, 74-76, 109-111 s) | 5-6 stepped ledge tiers with cliff bands and strata (3 rock tones). The **lower third is green on the town side**: scrub, nt_pine_tall / nt_oak / nt_bush instances, a fence line. The burned side is black with charred stumps. Hot cracks with an emissive mask that brightens with height (L16). A switchback path cut into the ledges, wooden posts and a rope rail, two more warning signs, a rock fall. The summit is a broken rim of layered blocks, not dice. | A |
| V2 | **t14_crater** + **t14_rocks_a..f** | flat-shaded dodecahedron "dice" all with one silhouette (55.0, 55.5, 60.5) | A terraced inner bowl wall with glowing seams. 6 bevelled boulder variants (use `bt2_sea_rocks` as the quality reference), crusted at the base. **Mia's ledge** (MAP.Edge) is a separate GLB with a pre-cut crack and two pieces (`ledge_a`, `ledge_b` on pivots) so L18 "the rock cracked" can really split and tilt. | A |
| V3 | **t14_lava_front** + crust plates | hard-edged domes and decals, a pill-ended ribbon (79.5-80.5, 100.0, 105.5) | A lobed flow front with toes, a dark crust rim and cracked crust plates (InstancedMesh) floating on the shader lava. A 3-state front (advancing / slowing / stopped and cooling) as separate lobe sets for L25, L31 and L33. In the shader: uCrust higher, uHeat lower, so the lava stops blowing out to flat orange. | A |
| V4 | **t14_burned** (houses, trees, swing) | grey tubes, a floating pink disc, one cabin (12.6-14.9) | Charred variants of the t12 houses: broken roof rafters, black walls with an ember-orange texture at the window frames, a collapsed porch. Dead trees. **t14_swing**: an A-frame swing set whose top bar sags, seats melted into drips, chains fused. Ash ground with tyre and footprint dents, a burned fence, a cracked "1976" plaque (the 50-years-ago grade). | A |
| V5 | **t14_bread_set** | glossy orange eggs (129.5), the burnt loaf the same brown as Mia's (133) | Scored loaves (3 variants) with a crust gradient and a floury top. **One loaf is clearly burnt**: a black bottom, char spots and a smoke wisp. Flat dark stones on glowing coals (t14_hot_rocks), a wooden bread peel, a cloth-lined basket. | A |
| V6 | **t14_flashlight** | a white disc at the hand (49.5-51) | A rubber-grip torch, a lens, and a SpotLight from the lens socket (the beam cone as a soft additive mesh). | B |
| V7 | **t14_signs** | "OVEN BROKEN" never gets a push-in | An OVEN BROKEN board hung on the t12_shop door with a string, plus a chalk "Back at sunrise" note. The TURN BACK sign stays and gets a second sign weathered by heat. | B |
| V8 | **t14_footprints** | black decal ovals (46.0) | Small shoe-print dents in an ash or dust strip (normal-mapped decal plus slight geometry), with a dropped hair clip near the sign. | B |
| V9 | **t14_plume** + eruption | one textured lava pillar (75.5) | Layered billow smoke meshes (lit from below), a lava fountain of instanced blobs falling in arcs, an ash-fall sprite field, and a camera shake. | A |
| V10 | **sky** | blurred sphere sprites that look like dirt on the lens (5.9, 8.5, 77.5, 112.5) | A painted dome like #12/#13: stars, a moon that is a round disc (not stretched), and soft painterly cloud bands. L16-33: a red ash-cloud underside lit from the crater. L36: a real dawn gradient (peach to blue), with a hard cut, not a dissolve. | A |
| V11 | **town population** | 6 extras, none visible (1.2, 50.3, 85.7, 89.1, 112.5) | Use the 47 `assets/rbx/av_crowd_*` (as #13 cast13 ADULT_AV / KID_AV): 30-40 extras. Opening night: people closing shutters, glancing at the mountain at the roar. L25-26: neighbours running and pointing. L34-35: people asleep in lit windows. L37: neighbours on porches at sunrise. Add lantern strings, st_* props (benches, planters, lamps, fences), and nt_* trees on the living half. | A |
| V12 | **Mia's bed and bedroom** | nothing marks the bed as Mia's (45.0) | Reuse gd_upstairs. Add a pink duvet variant, her teddy's dent in the pillow, the duvet thrown back, an open window with the curtain moving. | B |

Inherited and kept (these already pass): t12_home, t12_shop (bakery), gd_upstairs, cw_kitchen, the lake houses, the R6 cast.

Cast fixes, in code and not as new models:
- Dad human = `av2_dad` (yellow shirt, moustache) with the apron fitted to the torso (today it is a floating slab) and **flour on the apron** from L5 on, so the L21 match cut works.
- Burned brows as a clear bald-brow texture plus soot, not pink blush.
- Daniel's legs black in every shot (continuity).
- Rest pose: arms down, never the 45-degree arms-out pose (15.1, 35.3, 38.7, 85.7, 89.1, 132.8).

---

## 3. Staging and camera per problem line

Rules taken from #12/#13 (compare_sheet rows 2-5):
- Faces fill the frame on the emotional beats.
- Every exterior has life in it (people, trees, lanterns).
- No shot is "a tiny figure on an empty slope".
- Captions sit over the chest, never on the eyes.
- No camera goes through a head.
- No crossfades: hard cuts only, unless a cut is impossible.

| line (s) | today (audit) | new staging |
|---|---|---|
| L0 0.1-5.1 | low framing (captions on his glasses); the push-in goes through Daniel's head at 2.85 | Medium on Daniel on a busy evening street (extras, lanterns), with the volcano (V1) huge behind him. On "roars": a hard cut to a low wide, the summit glow pulses, windows shake, two extras flinch, and a dog runs. The camera stops at 1.8 u from the face. |
| L1 5.4-6.7 | flour already visible on the dragon; he just stands | Silhouette on the summit: two lit eyes, a wing unfolds against the red glow (option C). No flour visible. |
| L2-3 6.9-14.2 | houses already burned before the lava arrives; swing = tubes | L2: an "old photo" grade (sepia, grain): the 50-years-ago kid on the path, then lava pours over the houses in the same shot, with the houses blackening as it passes. L3: a slow dolly through the V4 burned half at night: a charred porch, then the melted swing set in close-up with fused chains, ending on the 1976 plaque. |
| L4 14.8-17.3 | Dad at the family door, not at the bakery; stock wave | Daniel at the bakery window. Dad in apron and flour inside, at a counter with bread. Daniel's intro is a cheerful look to camera, not the repeated stock wave. |
| L5 17.6-22.2 | clock lamp clipping; 12:00 vs "11:59"; kiss shot is the back of Dad's hair | Clock insert at 11:59, clean. Kiss: a 3/4 side angle at bed height: Mia's face up and readable, Dad leaning in, his flour visible. "Night, peanut" on a close two-shot. |
| L6 22.4-26.0 | | The roar: an exterior wide with the window lit and the mountain glowing. Then a hard cut to sunrise in the kitchen with **window light shafts** and Dad putting hot bread down. |
| L7 26.2-29.4 | the burn reads as blush | A close-up of Dad: bald smooth brows with a soot ring, Mia laughing in the foreground (out of focus). |
| L8 29.6-32.2 | arm covers her legs; bloom hides the gag | A side medium: Dad's hands glowing faintly orange under the skin, Mia's socked feet on them, steam curls. No bloom blob. |
| L9 32.4-34.5 | | Daniel alone in bed, his door ajar, a hallway light, Dad's shadow passing without stopping. A slow push to Daniel's face. |
| L10-11 35.0-38.8 | the sign never gets a push-in; stiff walk | A push-in on V7 OVEN BROKEN (the sign fills a third of the frame). On "where does the bread come from": Daniel turns and looks up the street at the mountain (over-the-shoulder). |
| L12 39.3-42.3 | a smoke billboard hanging off his head; a red dot | A close-up on Daniel: a sneeze with a head snap, a small smoke puff **from the nostrils** (sprite at the nose socket), and he looks at his hand, puzzled. |
| L13 42.9-45.4 | slab legs; floor-level empty bed | Daniel sits up (legs under the duvet). A reverse shot: Mia's bed (V12) with the duvet thrown back, teddy gone, curtain moving. |
| L14 45.6-49.2 | decal footprints; Mia's head twisted 90°, teddy jammed in her legs | Footprints (V8) leading past the TURN BACK sign. A cut up the path: Mia small, climbing with her teddy under her arm, head facing the way she walks, lit by the glow. |
| L15-16 49.4-53.5 | no flashlight; tiny Daniel in a big empty wide | Daniel takes the V6 flashlight off a hook by the door. The climb is 2 shots: a medium, flashlight beam across ledges and posts; then a low angle with the hot cracks brightening, steam from the rocks, and the sky going red (and **staying** red). |
| L17 54.0-59.0 | the sky goes back to blue; gulp = a neck brace; mouth closed | Over Daniel's shoulder at the rim: the crater (V2) and lava. The dragon rises as a silhouette, then turns into the light. On "gulping it down": the head dips into the pool, the jaw opens, a lava stream is drawn up into the mouth, throat plates swell, and the belly plates glow. |
| L18 59.2-61.9 | T-pose; the crack is a yellow strip | Mia on the ledge (V2 ledge_a/b), leaning to see, teddy hugged. The crack: a close-up insert of the split running, debris, and ledge_b tilting. "She slipped": arms up, a backward fall. |
| L19 62.1-64.2 | Mia lies flat on the lava; no spin; tiny catch, claws through her | See 4. |
| L20 64.4-65.1 | Mia a few pixels; dragon grins at camera; head cropped | A close two-shot: Dad's huge eye and snout on one side, Mia in the cupped claw on the other, both faces in frame and looking at each other. Soft jaw motion on "peanut". |
| L21 65.8-69.3 | brow pads; flour unreadable; "It was Dad" shows a Daniel clone | Daniel's POV: a push to the bald brow shelf (singed patches, no brows), then a tilt down to the flour plate on the chest. **Match cut** to human Dad's floury apron in the L5 kiss pose (a flash memory, av2_dad). Then back to Daniel's face. |
| L22 69.9-73.5 | faint domes; he was never shown gulping; grins | A wide: Dad holding Mia, looking at her. Behind him the pool rises and boils, crust plates split, the glow climbs his back. Ends on his eyes going wide as he turns. |
| L23 73.7-75.7 | cone turns pink; one pillar | A hard cut to a wide from the town: the V9 eruption (plume, fountain, shockwave ring through the clouds), the camera shakes, and town extras look up. |
| L24 76.0-78.8 | a double exposure; the kid waves cheerfully | A short sepia insert, a hard cut each way: 50 years ago, a kid on the rim, the dragon looks at him, the lava rises. No waving. |
| L25 78.9-81.8 | a ruled orange strip; Mom on top of the bed | The V3 front advancing down the switchbacks, then into the street with steam off the pavement and extras running. Cut: Mom asleep **under** her duvet, the window going orange behind her. |
| L26 82.0-85.2 | crouch beside a lava log; Mia vanished | Dad lands in the street in front of the flow, Mia set down on a roof behind him (seen). He dips and gulps (the L17 gulp action, 3 cycles), but the front pours round both sides of him. A wide shows "too much". |
| L27-33 85.6-106.6 | | See 4. |
| L34 107.2-110.7 | a lava river down Main Street contradicts "stopped" | No flowing lava. A backlit wide: the cooled black flow ending at the door, Dad silhouetted on the volcano rim, gulping (glow in the throat), the town asleep below. |
| L35 111.1-114.8 | a 4 s idle in an empty street | The "tucking in" image: Dad curls his tail and wing around the town as a giant silhouette over the roofs (a forced-perspective wide). The camera passes lit windows with sleeping families (extras in beds). |
| L36 115.5-118.7 | ghosted crossfade; tiny dragons; Mia not visible, buried in the neck | A hard cut to dawn (V10). An air-to-air medium: Daniel-dragon in the foreground with Mia astride his shoulders (`rideMia`, hands on the neck, waving), Dad's wing tip in frame, the town and volcano below. |
| L37 119.1-123.2 | the laugh is a crouch; arms clip; Mia missing | The family landing. Mom on the porch: a proper laugh (head back, hand to mouth, no clipping). A close-up on Daniel's singed bald brows (the payoff). Mom's knowing smile on "She always knew". |
| L38 123.8-126.9 | lying on the blanket; Dad's face cut off | Daniel's bedroom at 6 a.m.: the 6:00 clock in the first frame (no empty corner). Daniel under the duvet. Dad pulls it up to his chin; both faces in frame, Dad's apron dusted with flour. |
| L39 127.5-128.6 | A-poses on the dice rim | Both dragons on the crater rim at night, side by side, gulping in rhythm (offset cycles), Daniel's smaller throat glow. |
| L40-42 129.0-133.5 | eggs; headless legs; the loaf the same brown, out of frame | V5: loaves on the hot rocks, Dad's claw turning them with a peel. Sunrise kitchen: Mia gets a golden loaf. On "a little burnt": Daniel holds up the black-bottomed loaf, it smokes, he shrugs and grins. The loaf stays in frame on the last word. |

---

## 4. The catch, the transformation and the climax

### The catch, L18-L20 (59.2-65.1)
Today (anim14 61.4-63.5): Mia lies face-down on the lava at 62.0-62.6, the dragon never spins, and the catch is tiny in the distance.

New version, in 3 shots, all pure functions of k:
1. **61.0-61.9:** ledge_b tilts. Mia falls backwards with her arms up, teddy flying. Low angle from the lava side, so she falls TOWARD the camera, with the lava below in frame.
2. **62.1-63.0:** a wide: Dad mid-gulp. On "spun": a real spin of the whole body (`twist` 0 → π over 0.5 s with the tail sweeping; add a root yaw, not only the torso), wings flaring for balance, the claw reaching (`DR.catchOpts`). **Mia stays in the air the whole time:** her height is kept 1.5 u or more above the lava surface by a guard in the act (assert it in a test lens).
3. **63.0-64.2:** a medium: the claw closes round her one frame before contact (the fingers wrap her, they do not pass through her: check with `holdMia`'s contact report and a 0.1 s strip). The teddy lands in his other palm (a small gag that keeps the teddy continuity).

### The transformation, L27-L29 (85.6-95.8)
Today: a calm Daniel on a lantern-lit street, an orange blur beside him (89.0), flat wing planes on the R6 body (91.5), and a white flash with no morph (92.0).

New version:
- **L27 85.6-87.6:** Daniel in the street between the lava front and his house, Mom's window behind him. A close-up: frightened eyes, the lava light rising on his face.
- **L27 87.6-89.6 "It was fire":** the sneeze. Head snap, then a **cone of fire from the nose and mouth** (the fire sprite stream at the mouth socket, about 3 u long, lighting his face and the pavement). It scorches a lantern post, which catches.
- **L28 89.8-91.8 "My hands glowed":** an insert on his hands: orange veins glow under the skin, then the fingers become claws (swap hand meshes on the flash frames). **"I grew wings":** from behind, wing bones push out of the hoodie back (bpy wing parts scale from 0, with a hoodie tear decal). No flat membrane planes on the R6 body.
- **L29 92.0-95.8:** the change in 3 quick beats (0.35 s each), each covered by a fire swirl, not a white flash ring: the body grows → the tail appears → the head swap. Then a **close-up of the face** for "rings around my eyes like glasses": the bpy eye-ring plates in sharp focus, filling about 50% of the frame. He blinks, then sees his own claws.

### "Swallow with me, son", L30-L33 (96.3-106.6)
- **L30:** Dad lands beside him (a ground shake), roars with breath vapour and the head thrown forward. A two-shot with both heads in frame. Daniel's eyes go wide.
- **L31 "Dove… gulp, gulp, gulp":** Daniel dives in a real arc (`dive`), then a dip into the front. **On each "gulp" word** (take the word times from the caption track), a lava gob goes up into his jaw, his throat plates swell in sequence, and his belly plates glow brighter. Dad gulps beside him in counter-rhythm. The front visibly shrinks (the V3 lobes scale down per gulp).
- **L32 "Spiciest soup":** a close-up of the face: eyes squeezed, cheeks flush, tongue out, steam from the ears, a fanning claw. The frame ends on the readable face (no wall of blue).
- **L33 "One step from our front door":** a low ground-level shot from the porch step: the doormat in the foreground, the stopped V3 front with its crust rim one step away, the front cooling from orange to black with steam, the porch lantern light. Then tilt up: the two dragons behind it, panting.

---

## 5. Work order, time estimates and review gates

All hours are **rough estimates** for one agent working in this engine. They are not measured.

**Daytime rule:** each MODEL REVIEW sends screenshots (540x960 sheets from the fixed `TEST=models14` lenses, labelled with PIL) to the user for notes **before** any act that uses those models is staged. Acts are not started on unreviewed models.

| step | work | est. h | gate |
|---|---|---|---|
| 0 | `MODELS_14.md` (anchors, names, rules) and `web/test/models14.js` with fixed lenses (dragon turnaround and poses, volcano 4 views, crater, town 3 views, props). Before shots of today's models from the same lenses. | 2 | none |
| 1 | **Dragons** (option A): `t14_dragon.py` (parts, textures, eye rings, belly plates, wings), the `dragonGLB.js` binding to `J`, the gulp throat plates, the sockets re-fitted (palm, back, mouth), a pose test sheet. | 12-16 | **REVIEW 1 (user):** turnaround + 6 poses + scale lineup with R6 Daniel/Mia, on a lava backdrop (value check). |
| 2 | **Volcano, crater, rocks, ledge, lava front, plume** (V1, V2, V3, V9): the lava shader crust/heat pass, sky dome (V10). | 10-13 | **REVIEW 2 (user):** volcano from the town, path close-up, rim with the crater, the front in 3 states, the eruption at 3 k values, the night and dawn skies. |
| 3 | **Burned half, swing, props** (V4-V8, V12) and the cast fixes (Dad's apron and flour, brows, leg colour, rest pose). | 7-9 | **REVIEW 3 (user):** the burned street, swing close-up, bread set (golden vs burnt), flashlight, signs, footprints, Mia's bed, Dad human with apron next to Dad-dragon chest. |
| 4 | **Town population and greenery** (V11): 30-40 av_crowd extras with idle/react/run/sleep poses, lanterns, st_*/nt_* dressing, green lower slopes. | 5-7 | **REVIEW 4 (user):** 3 street views (evening, eruption panic, dawn) and the slope. Steps 3 and 4 can be sent together. |
| 5 | Lens list update: write STAGING14 from section 3 as concrete camera lines, then a `sl14` still-per-line sheet (one still per line, 43 frames). | 3 | **REVIEW 5 (user):** a storyboard sheet of the 43 stills, before the motion work. |
| 6 | **Act 1** (L0-L16): opening, flashback grade, home life, bakery, climb. | 7-9 | internal QA |
| 7 | **Act 2** (L17-L26): crater reveal, gulp, the catch (section 4), flour match cut, eruption, flow, Dad overwhelmed. | 9-11 | internal QA, with 0.1 s strips of the catch |
| 8 | **Act 3** (L27-L42): transformation, gulp climax, stop at the door, tucking in the town, the flight, porch, tuck-in, bread. | 10-12 | internal QA, with 0.1 s strips of the transformation and the gulps |
| 9 | **QA pass:** a 4 fps full pass at 540x960 plus 0.1 s strips, checked against every row of AUDIT_14 (each must be closed or justified); a palette check (a green/yellow band in the town shots, no blown-out lava areas); a clipping check (camera inside heads, hands through bodies). Fix the findings. | 5-7 | none |
| 10 | Final render at 1080, mux with the original voice, then the side-by-side `compare_sheet` against #12/#13. | 2-3 | **FINAL REVIEW (user):** the film and the new compare sheet. |
| | **Total** | **72-92 h** (estimate) | 5 review sends + final |

Critical path: step 1 (the dragons) blocks most of steps 7 and 8. Steps 2-4 can run in parallel with step 1 if separate agents own the files (dragons: `t14_dragon.py` / `dragonGLB.js`; world: `t14_volcano` etc. / `world14.js`; cast: `cast14.js`), with `MODELS_14.md` as the coordination file.

### Done means
- No row of AUDIT_14 is left open.
- A new compare_sheet row 4 ("hero set") puts #14 at the level of the #12 trunks and the #13 dig.
- Mean edge energy is at least about 11.5 (today 9.2; #12 11.8, #13 12.2).
- More than 8% of saturated pixels outside the red/orange/navy band.
- Faces are readable at every story beat that names a face or prop (L5, L7, L12, L20, L21, L29, L32, L37, L38, L42).
