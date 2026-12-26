# #17 "Silent After Dark" - ASSETS (design part, 2026-12-24)

Every set, prop and character per line: which library asset provides it, and what is NEW (and which part builds it). Rules:
every new thing is a real modelled asset (bpy `src/models/t17_*.py` -> `assets/t17_*.glb`, or careful detailed three.js), never
bare primitives; textured ground everywhere; NO UI but the one-word captions (no hic pops, no roof counter, no title, no echo
text: in-world signs only). #15's ASSETS.md is kept as `ASSETS_15_ref.md`.

Status keys: **DONE** = built by the design part and proven in a still; **BLOCK** = block-out in place, final model by the named
part; **NEW** = still to build; **LIB** = existing library asset, used as is.

## 1. Built by the design part (this pass)

| asset | file | status | contract |
|---|---|---|---|
| row houses a-d | `src/models/t17_town.py house(a..d)` -> `assets/t17_house_a..d.glb` (~11k tris each) | DONE | 7.0 x 7.0, eaves 5.6, SIDE GABLE ridge along X (= along the street) top y **8.4**, brick chimney ON the ridge with an OPEN dark flue 0.62 x 0.5 (flue top ~9.3), full-width porch (deck 0.45, 1.8 deep, shed roof 3.35 -> 3.0), shingle courses, trims, shutters, flower boxes, lamps, lit 'Window' + unlit 'WindowDark' glass. Nodes Body / Roof / Chimney / Porch. Front = +Z in three. |
| OUR house | `t17_house_e` | DONE | as above, sage siding, brown shingles, chimney x +1.2. The kids' bedroom = upstairs front LEFT window (x -1.6, sill 3.65) right above the porch roof; its lower sash is node **BedSash** (slide +Y to open, line 20). |
| church (roof 7) | `t17_church` | DONE | stone nave 9 x 16, ridge ACROSS the street (along Z) y **11.8**, buttresses, 9 pointed warm windows, front tower 3.6 sq to 13.2 with louvred belfry, slate spire to 22.4. Nodes Body / Roof / Tower. |
| bus stop | `t17_busstop` | DONE | flat roof 4.4 x 2.0, top **2.92** (the Hark's feet: corners +-1.75, +-0.68), 4 posts, back + side glass, bench, BUS sign pole, timetable. |
| the old well | `t17_well` | DONE | stone ring r 0.72 / 1.02 h 0.85 (4 staggered courses), rim, a 4 m dark shaft (the ground has a hole under it), **Lid** node (iron disc r 0.84 + ring + rusty straps + rivets; origin = centre on the rim, y 0.85) and **Screw** node (threaded post + nut + T handle; origin on the axis: rotate about Y to screw, lift with the thread pitch 0.05 / turn), **TINY POINTED WOODEN ROOF** on two posts (x +-1.25) with knee braces, eaves 2.55, ridge along X top **3.6**, shingles. |
| bakery | `t17_bakery` | DONE (unrendered close) | 6 x 6 front-gable shop: big shop window, glazed door, striped awning, **SOFT BREAD ONLY** board, **CRUNCHY TOAST / ILLEGAL** poster with the red circle + slash (PIL, DejaVuSans-Bold), chimney. |
| bedroom fireplace | `t17_fireplace` | DONE | brick breast 1.9 x 0.7 x 3.0, firebox 1.1 x 0.95 x 0.6 (soot), mantel, hearth, cold logs + andirons; the flue gap behind the lintel is where the arm appears. |
| the street | `web/story/m17/street17.js` | DONE (block-in at final coordinates) | layered textured ground (grass / asphalt with dashes + kerb bands / concrete walks / cobble square with the well hole), 9 north + 10 south lots, picket fences with gate gaps, concrete paths, a mailbox per lot (three.js: post, rounded box, red flag), 12 street lamps (engine halo + pool), pines / oaks behind both rows, hedges, bench, flowerbed, the bakery's bread stall, trash cans in the alley. `SET.st()`, `SET.ROOFS`, `SET.roofY()`, `SET.well`. |
| the bedroom | `web/story/m17/room17.js` | DONE (block-in) | gd_upstairs Daniel's room at (300, 0, 300): two beds, fireplace between them, closet (in_wardrobe, Door_L / Door_R), bookshelf, toy box, rug, table lamp, plush; outside the window: t17_house_e's Porch (its roof just under the sill), yard, road, opposite houses, lamps, pines. |
| the Hark | `web/story/m17/hark17.js` | BLOCK (Hark part makes the final meshes, keeps the API) | see 3. |

## 2. Per line: what provides it

| line | set / look | from the library | NEW (part) |
|---|---|---|---|
| 0 hook | street, knight | t17 street, church, st_lamp_classic | the Hark on the church roof, ear swivel (Hark); a dog yip: optional dog.glb on a porch (LIB) |
| 1 mailman | south-row porch, kday flash -> morning | t17 houses, villager av (EXTRAS v*) as the mailman | mailman cap + mail bag (cast), **sneeze pose** (cast), **the empty socks + cap on the porch** (props: t17_socks, t17_cap bpy) |
| 2 the Hark hero | roof 1 / our chimney, knight | t17 houses | Hark hero pose, arm into a chimney (Hark) |
| 3 Daniel + Mia | bedroom, kroom | room17 | Mia's **yellow pajamas + pigtails** (cast), **hiccup whole-body jerk** (cast pose) |
| 4 Hic / ear turns | church far + street, knight | street17 | ear swivel toward our street (Hark) |
| 5 THUMP 7 roofs | church -> roof 6, knight | street17, fog17 billboards | jump arc + land squash + **dust puff off the shingles** (Hark + fx) |
| 6 sign language / socks | street + hallway, knight / kroom | villagers, in_shoe_rack (LIB) | **sign-language hand poses** (cast), **shoe rack with only socks** (props: t17_sock_rack), family tiptoe in socks (cast: shoes hidden, sock feet) |
| 7 bakery | bakery front, knight | t17_bakery, t14_town_breadstall, t14_prop_loaf / boule (LIB) | squishy-loaf extras in the window (props) |
| 8 Dad lids the well | well square, **kdusk** sunset | t17_well Lid / Screw | Dad's beard + flannel (cast), screw-turning pose (cast) |
| 9 the well talks back | well, kday flash | t17_well | little Daniel (av scale 0.75, cast); NO echo text: the voice carries it, an echo sound bed (sound) |
| 10 Mom's cure / water | kitchen, kroom | cw_kitchen_room + bt2_kitchen_counter (as #13) | **TILE floor** over its floor (three.js canvas tile, sets), **glass of water** (props: t17_glass, + water) |
| 11 the catch | kitchen | | Daniel catching the glass on his sock foot (cast pose + prop attach) |
| 12 Smash | kitchen + window | | **glass shards** (props: t17_shards), two THUMPs seen through the kitchen window (Hark on roofs 6 -> 5) |
| 13 hold breath | bedroom / kitchen | | Mia's cheek puff + red -> purple face (cast faces: tint) |
| 14 HIC | | | burst pose (cast), THUMP 4 (Hark) |
| 15 gorilla mask | bedroom closet | in_wardrobe Door_L / R | **gorilla mask** on Daniel (cast prop, bpy t17_gorilla_mask) |
| 16 giggles 3-2-1 | bedroom | | giggle pose x3 (cast), three THUMPs outside the window (Hark 3 -> 1) |
| 17 next door | bedroom window POV + street | room17 window, street17 roof 1 | ear pressed to the neighbour's chimney (Hark) |
| 18 THUMP our roof | bedroom | room17 | **dust raining from the ceiling** (fx: fog17 billboards / particles), lamp sway |
| 19 arm down the chimney | bedroom | t17_fireplace | arm out of the firebox, fingers feeling (Hark arm rig) |
| 20 pillow / window | bedroom + porch roof + street | gd_pillow (SET.miaPillow), t17_house_e BedSash + Porch | pillow pat (Hark), climb-out (cast: SET.climb / mantle), sock feet on the walk |
| 21 Hic Hop | street (ours -> E1 -> E2) | street17 | piggy run (SET.piggyRun), roof-to-roof hops over the kids (Hark) |
| 22 CRASH | alley | st_trashcan x3 | **the cat** (bpy t17_cat, orange, blocky) + trash can tip-over + lid roll (props) |
| 23 bus stop | bus stop | t17_busstop | Hark on the flat roof (Hark) |
| 24 glasses | bus stop | | finger brush on Daniel's glasses (Hark fingers + cast) |
| 25 hand over mouth | street -> square | street17 | hand-over-mouth carry run (cast) |
| 26 Squeak | well | t17_well Screw + Lid | unscrew + lift (props anim), Hark on the tiny roof (Hark) |
| 27 ear in Mia's face | well | | the Hark crouch pose: legs folded high, torso pitched forward, ear down to 1.4 m (Hark) |
| 28-29 idea / hic down the well | well | t17_well shaft | lean over the rim (cast) |
| 30 hundred echoes | well | | NO text: the sound + the ear twitching to each echo (Hark), dust from the shaft (fx) |
| 31 the dive | well | t17_well shaft (hole in the ground) | arm first, ear, legs fold like an umbrella (Hark) |
| 32 slam + screw | well | Lid / Screw | slam + crank (props anim, cast) |
| 33 cured | well square | | Mia signs "scared" (cast hand pose), Daniel pushes up his glasses |
| 34 montage | street at night, porches | villagers, t14 props | noisy shoes (cast: shoes back on), toast crunch kid (props: t17_toast), the mailman's socks (props) |
| 35 the lid jumps | well, knight | t17_well Lid | lid hop per hic (props anim) + a faint pink ear edge under the lid (Hark, optional) |

## 3. The Hark (Hark part: FINAL meshes + rig, 2026-12-24)

- Model: `src/models/t17_hark.py` -> `assets/t17_hark.glb` (loaded via sets.js ASSETS `'t17_hark'`), ~37k tris of rig PARTS:
  Torso (bevelled matte box 2.6 x 2.0 x 1.7, lid slab + shadow gap, seam band, 4 hip blocks, 2 shoulder blocks, collar), Ear
  (voxel-remeshed clay ear: rolled C helix, crus, Y antihelix, tragus, antitragus, FAT ROUND LOBE, deep concha + canal pit;
  vertex-colour shading ridges light / grooves dark / pit deep rose / back mid pink; black swivel stalk), Thigh / Shin (square
  fence posts 5.0, end bands), Knee (cube), Foot (post-cap pad), Shoulder / Elbow (cubes), Palm, FingerA / FingerB / Knuckle.
  The ear is drawn x1.3 (4.7 h x 3.0 w) in hark17.js (EAR_S). No teeth, no face, no armour.
- Rig: `web/story/m17/hark17.js` (API documented in its header). Pure functions of time. Legs = 2-bone IK onto the roof
  (pads aligned to the shingle normal via SET.roofHit); arms = one tapered tube per arm along a filleted path of fixed length
  13.8 with the elbow cube at 6.9 (2-bone IK arms for rest, path arms for chimney / room / sweep / well); 4 two-segment fingers.
  Helpers: `stance(key)`, `stand`, `jump(A, B, t, tLand)` (crouch, arc, tuck, landing squash + settle + SET.harkDust), `track`
  (a countdown list), `earTo` (swivel + overshoot + cup), `reachChimney(S, chim, u)`, `roomArm(fb, target, u, t, {pat})`,
  `sweep`, `brush`, `earDown(S, face, u, {lat, tip, gap, lean})`, `dive(S, wellTop, u, t)`. Old `pose()` fields still work
  (design17.js array arms).
- Test sheet: `TEST=hark17t` (web/test/hark17t.js), lines 0-15 replaced by fixed lenses (see its header).
- Staging notes: earDown puts the torso up on the side opposite `lat` (default +1 = the ear's tip toward fwd x up): keep the
  other kid out of that side and frame over Mia's shoulder. All key times are absolute: pass W(line, 'word') values.

## 4. Still to build (other parts)

- **cast**: Mia's yellow pajamas + pigtails, the hiccup jerk, sign-language hands, Dad's beard + flannel + the gorilla mask, the
  mailman (cap, bag, sneeze), sock feet for everyone (shoes hidden; back on in 34), hand-over-mouth carry, glass on the foot.
- **props** (bpy t17_*): socks pair + cap (1, 34), sock rack (6), glass + water + shards (10-12), the cat (22), toast (34),
  padded front door (6, line beat), tipping trash can + rolling lid (22).
- **sets**: the kitchen (cw_kitchen_room + a TILE floor, the window onto the street), the hallway shoe rack + padded door, the
  daytime / sunset dressing, south-row porch for the mailman, a few more lit / dark window variations, chimney smoke.
- **Hark**: final meshes (bpy t17_hark_*), the rig functions above.

## 5. World part (2026-12-24): web/story/m17/world17.js + src/models/t17_props.py

Installed in sets.js build() right after fog17 (needs SET.billboards). Every helper is a pure function of the arguments (story time
+ word times from W(line, 'word')); every moved object is registered with ST.home. API + contracts: the header of world17.js.

| asset / helper | status | notes |
|---|---|---|
| t17_trashcan (Can + Lid) x3 in the alley, `SET.trashCrash(t, { at })` | DONE | the tipping can at st(21.75, 0, -7.7) (the alley mouth between the fence end x 21.2 and the bus stop post x 22.45): tips toward the road, lands ON `at`, the lid flies, rolls on its rim onto the sidewalk in front of the bus stop, falls flat by at + 1.6. MAP.TrashCan. The library st_trashcans are hidden. |
| t17_cat (Body/Head/Tail/4 legs) | DONE | sits on the lid washing a paw, crouches at at - 0.7, leaps at at - 0.45 (pushes the can), lands inside the alley, bolts off behind the bus stop. MAP.Cat (per frame). |
| well lid + screw `SET.well.pose / at` | DONE | turns (0.05 m / turn, spins), open (arc over the rim, rests leaning against the BACK of the ring on its edge), slam (bounce), screw, hops + rattle (line 35), dusk plant (Dad screws it on). `SET.well.screwTop()` for hand IK. |
| dust `SET.dust / harkDust / ceilingDust`, `SET.smoke(t)` | DONE | grey puffs + shingle grit off the roof at each foot; bedroom ceiling dust (line 18); chimney smoke on roofs 6, 4, 3, 1, E2. |
| bedroom `SET.bedroom.window(u) / closet(u) / pillowPat(t, times)` | DONE | t17_sash inside the end-wall window (lower sash up 0.85), wardrobe doors 100 deg, pillow dent per pat. MAP.BedroomSill. |
| kitchen at MAP.Kitchen (340, 0, 300) | DONE | cw_kitchen_room + canvas TILE floor (cream / slate checker, grout), counter + sink, fridge, table + 2 chairs, a night street outside the window; THE HALL WALL: t17_padded_door (quilted red, buttons, felt knob, draught snake; `SET.kitchen.door(u)`) in the hall doorway, t17_sock_rack (only socks, "SOCKS ONLY" card), a coat rack, a mat. MAP.KitchenFloor / KitchenWindow / FrontDoor / SockRack / KitchenTable. |
| glass `SET.kitchen.glass(t, { hand, slip, foot, caught, flip, smash, floor })` | DONE | t17_glass (x1.25) held / falling / balanced on the foot / flipped / t17_shards fly out + puddle spreads + droplets. hand / foot may be functions of t (the cast part passes Daniel's foot top). |
| t17_socks (the mailman's empty socks + cap on a doormat) `SET.mailSocks` | DONE | south row porch x -46.5 at the steps; hidden unless a shot sets .visible. MAP.MailPorch / MailDoor. |
| `SET.sunset(on)` | DONE | kdusk dressing (windows off, no smoke). |
| set sheet | | `TEST=world17 STILLS=<dir> SHOTS=0,...,17 FRAC=0.5 node src/render.js stills 540 960` (web/test/world17.js; views 18-21 are clip views with fixed event times). |
