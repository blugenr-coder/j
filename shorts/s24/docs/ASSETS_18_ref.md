# #18 "Don't Move When The Music Stops" - ASSETS (design part, 2026-12-25)

Every set, prop and character per line: which library asset provides it, and what is NEW (and which part builds it). Rules
(standing): every new thing is a real modelled asset (bpy `src/models/t18_*.py` -> `assets/t18_*.glb`, or careful detailed
three.js), never bare primitives; textured ground everywhere (asphalt / concrete / grass, never flat colour); NO UI but the
one-word lower-case captions (no title card (SCRIPT.md line 0 "Title text" is OFF), no "ALWAYS PARKS FIRST" label (line 4: OFF),
no counters, no labels, no icons). In-world set text is fine: "MR. FROSTY" on the truck, the "BEST STATUE" plaques, the
hopscotch numbers 1-8 + HOME, the TV scoreboard. #17's ASSETS is `docs/ASSETS_17_ref.md`.

Status keys: **DONE** = built by the design part and proven in a still; **BLOCK** = block-out in place at the final size with
its API, final model by the named part; **NEW** = still to build; **LIB** = existing library asset, used as is (or recoloured).

Scale (measured in the design stills): Daniel 2.23 tall, Mia 1.73, Dad 2.72, villager adults ~2.3, kids v28+ ~1.7; t17 car 1.86
tall x 5.5 long; picket fence 1.25 (= waist / chest height on the kids: vaultable); MR. FROSTY box roof 3.02 (1.6 x the car),
cone tip 5.35, cherry lens ~6.2.

## 1. Built by the design part (this pass) - code in `web/story/m18/`, proof `web/test/design18.js`

| asset | file | status | contract |
|---|---|---|---|
| THE PASTEL TOWN | `web/story/m18/street18.js` `street18(E, ST)` | DONE (block-in at final coordinates) | layered textured ground (grass 0 / asphalt 0.012 / RAISED concrete sidewalks 0.12 with kerb faces, registered with `SET.addFloor` so `SET.gy` / `SET.groundFeet` stand people ON them), Main Street + Maple Ave (T-junction), yellow dashed centre lines, 12 north + 16 south + 6 + 9 Maple lots: t17_house_a-e / t15_cottage_a-d with PASTEL walls (pink, mint, baby blue, lemon, lavender, peach, aqua, rose) + tinted roofs, porch paths, picket fences with gate gaps, mailboxes (three.js: post, rounded box, flag), street lamps every 20 m, trees behind the rows, hydrants, bikes, a bench, postbox, stop sign, 5 parked cars (none on a park spot). `SET.tw(x,y,z)`, `SET.T18 { PARK, park(k) }`, `MAP.Town / Ours / OurDoor / Hop / Crosswalk / FenceA / FenceB / Sprinkler`. |
| HOPSCOTCH | street18.js (canvas chalk decal, polygon offset over the walk) | DONE | north walk in front of our house, x 1.0 .. 5.2, z -5.3; squares 0.66: 1, 2, 3, 4/5, 6, 7/8, HOME arc; square **7** has a pink chalk star; pastel chalk fills. `MAP.Hop['1'..'8', 'home']` = world square centres (y = walk top). |
| CROSSWALK | street18.js | DONE | zebra x 60.5 .. 63.5, 7 stripes 3.0 x 0.55 across the whole road + a stop line per lane (x 59.6 south lane, x 64.4 north lane). `MAP.Crosswalk`. |
| THE CORNER YARD (the chase) | street18.js | DONE (block-in) | lawn x 70 .. 88, z -7.3 .. -24; **FENCE A** continuous along z -7.3 (x 70 .. 88, from Main Street) and **FENCE B** continuous along x 88 (z -7.3 .. -24, onto Maple Ave): no gates (the kids vault them, `MAP.FenceA/B.vault`); low side fence x 70; corner house (t17_house_c) at (78, -31) facing Maple Ave; t12_washline, t14_prop_swing, 2 flowerbeds, an oak. |
| SPRINKLER + water arcs | street18.js `SET.sprinkler18(t, on)` | DONE (three.js: red sled base, brass riser + 2-arm rotor, green hose (tube) to the house, 220 instanced drops on ballistic arcs trailing the rotation, 2 arc tubes, a wet ring on the lawn) | at `MAP.Sprinkler` (79, -14); a PURE function of t (rotor 2.4 rad/s). Water reads in the 540 still; the fx part may add a mist billboard (fog17 `SET.billboards`). |
| MR. FROSTY block-out + RIG CONTRACT | `web/story/m18/frosty18.js` `frosty18(E, ST)` -> `SET.frosty` | BLOCK (truck part makes `src/models/t18_frosty.py` -> `assets/t18_frosty.glb` with the same node names + keeps `pose()`) | see 3. |
| LIVING ROOM | `web/story/m18/rooms18.js` `rooms18(E, ST)` | DONE (block-in) | gd_living_room at `MAP.Living18` (300, 0, -400) (x -8 .. 8, z -6.5 .. 6.5; its FloorWater reflector hidden, floor registered); gd_couch (blue, z -0.6 facing the TV), gd_coffee_table, in_rug (pink), in_lamp_floor, in_bookshelf_full, in_plant_pot; gd_tv_stand at z 6.0 with a ball-game picture on the screen (canvas: pitch, players, "2 - 2  89:59" scoreboard) `SET.tvOn18(k)`; the WALL SOCKET (plate 0.48 x 0.7, x +1.75, y 0.55 on the front wall), the cord from the TV's back + the white PLUG: `SET.livPlug.pull(k, handWorld)` (0 in, 1 out at her hand). `MAP.LivCouch / LivMia / LivTV`. |

Design stills: `/tmp/claude-0/s/949951425115/scratchpad/s18frost/design/final/` (shot00..08 + contact.jpg; earlier passes p1..p4).

## 2. Per line: what provides it

| line | set / look | from the library (LIB) | NEW (part) |
|---|---|---|---|
| 0 hook | Main St at P0, fday | street18, villagers (EXTRAS v*, t1-t6), dog (`dog.glb`) | the truck parked + light sweep (truck); **frozen poses**: a man watering a lawn (garden HOSE + water stream: props), a cat mid-step (t17_cat, LIB), kids mid-hop (cast) |
| 1 paperboy | Main St P1, fday (flashback: same look; the act may grade it +warm) | `cl_bike` / `st_bicycle` (LIB) on its kickstand, a villager on a porch waving | **the paperboy** (cast: av_crowd_* re-dress: striped tee, newspaper satchel, **red baseball CAP worn backwards** = `t18_cap` bpy, props), **sprinkles puddle decal + falling sprinkle particles** (fx: `SET.sprinkles(p, t0, t)`), the scoop's soft shadow decal (fx) |
| 2 rule / pigeon | P2 low angle, fday | street18 | **pigeon** (props: `t18_pigeon` bpy, wings folded / flap poses as nodes), the arm unfolding (truck), sprinkle puff (fx) |
| 3 THE PLUG plant | P2 close-up, fday | - | the speaker horn, coiled cable, socket box + **big yellow PLUG** (truck, in the block-out now: hero close-up needs the GLB's detail: brass dents, the prongs, a rubber collar, the socket's "220" stencil) |
| 4 park plant | Main St west -> P0, fday | street18 | drive path + wheel spin + **brake / park bounce** (truck rig) |
| 5 jogger / Grandma | Main St south walk, fday | villagers | **jogger** (cast: headband (LIB `gt_headband`), one-leg freeze + wobble OUTSIDE the light), **Grandma** (cast: grey bun, cardigan, mid-sneeze face, red tint `SET.tint`, watering eyes) |
| 6 Dad mid-shave | BATHROOM, froom | - | **bathroom mirror set** (sets: tiled wall, mirror (a flipped copy of the room, no Reflector needed: the shot looks AT Dad from the mirror side), sink, razor, foam) + **half-beard Dad** face/beard variant (cast); breakfast table: cw_kitchen_room + bt2_kitchen_table (LIB) |
| 7 trophies / dog | SCHOOL HALLWAY, froom; our front lawn, fday | cw_school exterior (LIB, optional), t14_prop_plaque (LIB, re-textured) | **trophy shelf** (sets / props: `t18_trophies` bpy: 8+ golden cups each topped by a tiny frozen R6 statue, plaques "BEST STATUE" (PIL texture, DejaVuSans-Bold)), **doghouse** (`t18_doghouse` bpy) + **dog seatbelt** (strap from the collar to a buckle on the doghouse: props), dog.glb (LIB) |
| 8 Daniel / Mia + plug insert | kitchen (froom) + P2 curb (fday) | cw_kitchen_room, bt2_kitchen_counter, cw_fridge (LIB, as #13), world17 tile floor (crib) | **toaster with cord + wall socket** (props), Mia's yellow T-shirt + skirt re-dress (cast), Daniel pulls her collar (cast pose) |
| 9 TV mid-game | LIVING ROOM, froom | rooms18 (DONE) | Dad's couch arms-up pose (cast), the TV going black `SET.tvOn18(0)`, Mia's yank `SET.livPlug.pull` (DONE), Mom standing (cast) |
| 10 blender | kitchen, froom | cw_kitchen_room | **blender with cord** (`t18_blender` bpy: jug, lid node, base, cord), **smoothie spray + ceiling splat + drips** (fx), pink smoothie on Mom (cast tint decal) |
| 11-13 hopscotch | P2, fday | street18 hopscotch (DONE) | Mia one-foot on square 7 + wobble + tip onto Daniel's shoulder (cast), the light swing + circle slide (truck), faces lit red (the truck's SpotLight does it) |
| 14-15 bee | P3, fday | street18 | **bee** (`t18_bee` bpy: fuzzy body, wings folded / open), POV through the glasses (a lens-frame overlay = in-world glasses mesh in front of the lens, NOT UI), Daniel's eye close-up + **static tear decal** (cast), scoop snap an inch from the nose (truck), sprinkles on the glasses (fx) |
| 16-17 balloon | P4, fday | street18 | **red balloon on a string** (`t18_balloon` bpy + a string curve, pure in t), Mia's ice cream cone (props: `t18_cone_small`), lip-tremble face (cast) |
| 18-22 crosswalk | P5, fday | street18 crosswalk (DONE) | **two grocery bags + oranges** (`t18_grocery` bpy: paper bag, oranges, a baguette, celery), orange rolling (props, pure in t), Dad's arm tremble + smile + drop (cast), the scoop's huge shadow (fx), one bag left on the stripes + sprinkles (props + fx) |
| 23 chase | Main St north walk -> FENCE A -> corner yard -> FENCE B -> Maple Ave, fday | street18 corner yard + sprinkler (DONE) | **Mia's red wagon on a string handle** (`t18_wagon` bpy: wheels turn by distance, handle node; the leftover grocery bag rides in it), vault poses (cast: SET.mantle / SET.leap from cast15/17), wet hair/clothes optional |
| 24-25 stops 1-2 | Maple Ave C1 / C2, fday | street18 | mid-sprint freezes (Daniel one foot, Mia tongue out: cast face 'tongue'), the wagon rolling to a stop by itself (props, pure), the scoop SNIFF (truck rig) |
| 26-29 third stop | Maple Ave C3, fday | street18 | kids frozen against the truck's left side by the PLUG (cast + truck), red light reflected in Daniel's lenses (cast: a red glint sprite on the glasses), inserts reuse lines 4 / 11 / 18 shots, the mental image (the truck driving with no music: a desaturated insert), the plug YANK out of the moving truck + the cable whipping loose (truck rig: `PLUG` node out to Mia's fist, the cable re-solved) |
| 30-32 self-scoop | C3, fday | street18 | the light settling on the hood, the arm turning 180 deg + eyes wide, the **lawn-chair FOLD** + CRUNCH (truck rig `fold`), the swap to **one little cone** (`t18_cone_prop`: vanilla, cherry glowing faintly), the cable + plug lying on the road (props) |
| 33-34 reunion | C3, **fgold** | street18 | the cone CRACKING open (`t18_cone_prop` crack halves), frost-tinted figures tumbling out (cast: `SET.tint` white-blue fading), pigeon / bee / balloon / orange / paperboy + cap / Dad + **frost eyebrows** (cast), Dad lands IN the wagon (cast + props), stiff hug (cast) |
| 35-36 the new truck | Main St P2 / G1, fgold | street18 | **the NEW truck** (`t18_frosty` variant: no arm, no cherry light, a "FREE" sign is in-world), **Dad's white ice-cream-man cap + pink apron** (cast/props: `t18_cap_ice` bpy + the #14 apron recoloured), a line of kids (villagers v28-v35), Mia's big **red music KNOB** (props), Dad frozen mid-lick with ice cream on his nose (cast) |
| 37 dare | our sidewalk, fgold -> **fdark** | street18 | the extreme close-up of the red cherry in darkness: the truck's Cherry node (or a copy) lit only by its emissive + bloom, black around it (look fdark) |

## 3. MR. FROSTY: the block-out and its rig contract (`web/story/m18/frosty18.js`)

Truck frame: origin on the ground midway between the axles, **forward +X**, **right +Z = kerb side** (serving window + striped
awning), **left -Z = street side** (speaker horn, cable, PLUG). Driving east on Main Street (yaw 0) the left side faces our
(north) sidewalk across the road; driving north on Maple Ave (yaw +PI/2) the left side faces the road centre where the kids are
at the third stop.

Nodes (keep these names in the GLB): `Frosty` (root) > `Body` (pitch / roll for the park bounce) > the body meshes, `Cone` (the
giant vanilla cone on the roof) > `Cherry` (the searchlight head: spins / aims; its `Lens` faces local +Z), `ArmBase` (turntable,
yaw) > `J1` > `Seg1`, `J2` > `Seg2`, `J3` > `Seg3`, `ScoopHead` > `Bowl`, `Lid`, `Lever`; `Speaker` > `Horn`; `Socket` > `Plug`;
`Cable` (the coiled tube; the rig re-solves it when the plug is yanked); 4 wheel groups (rotate about local Z); 2 eye groups
(scale = widen; the `FrostyEye` material's emissive = glow). World-level: `Beam` (soft additive red cone), `RedCircle` (additive
ground ring + fill), a red `SpotLight` (lights faces red inside the circle).

| part | size / place (truck local) | notes |
|---|---|---|
| box body | x -3.6 .. 1.3, pink lower band 0.68 .. 1.72, white upper 1.64 .. 3.02, rounded r 0.2-0.28 | "MR. FROSTY" (Cap 900, pink with a white outline + a blue dot row) on the left side x -1.4 y 2.42; small lettering on the right |
| cab | x 1.3 .. 3.6, hood 1.62, roof 2.55, windshield raked | chrome bumpers front / rear |
| FACE | grille canvas on the front (x 3.61): a big closed smile with white teeth stripes + cheek dimples; headlight EYES at (3.58, 1.42, +-0.92) r 0.24, chrome rims, pupils | never teeth-baring, never a mouth that opens (originality guard) |
| serving window + awning | right side, window 2.2 x 0.95 at x -1.7, shelf, striped pink / white awning with scalloped edge | |
| wheels | r 0.52, x -2.35 / +2.25, z +-1.2, pink fender arches | `wheel` = distance / 0.52 |
| GIANT CONE | holder on the roof at (-0.4, 3.06, +0.45); waffle cone (lattice canvas) h 1.4 r 0.78, rim, 4-tier soft-serve swirl + tip to 5.35 | |
| CHERRY searchlight | sphere r 0.34 at swirl top (+3.2 over the holder), green stem, a glass lens; emissive on when lit | `light: { at, r, k }` aims the Cherry + beam + circle + spot; `{ yaw, pitch }` sweeps |
| SCOOP ARM | ArmBase at (-2.9, 3.06, -0.85) on the roof's left rear; Seg1 2.7, Seg2 2.4, Seg3 1.7 (rounded steel boxes + ribs); J2 / J3 step 0.3 sideways so the folded arm is a FLAT Z-FOLD (segments side by side, nothing through anything); ScoopHead: chrome hemisphere bowl r 0.58 (opening forward along the arm), scraper `Lid`, `Lever` with a red knob | folded default: `a1 0.02, a2 PI-0.06, a3 -(PI-0.08)`; `reach(target, { p, yaw, headDown, lid })` = design 2-link IK (the rig part replaces it); reach ~7.3 m from the base: P2 -> our north walk works |
| SPEAKER | brass mount + a lathe horn (bell r 0.64) on the left REAR upper corner (-3.05, 2.62, -1.36), bell pointing out + back (clear of the lettering) | |
| CABLE | thick black coiled tube (r 0.045, 11 turns) from the horn mount down the rear edge and forward along the pink band to the plug: every point z <= -1.45 (outside the body) | |
| PLUG + socket | socket box 0.86 x 0.8 (grey + cream face plate) at (-1.45, 1.16, -1.35) in the pink band; big YELLOW plug 0.6 x 0.52 x 0.4 + grip collar + two fat prongs in the socket | readable from the wide (stills 3, 7, 8) |

`pose(o)` (pure): `p, yaw, bounce, roll, wheel, eyes (0..1), wide (0..1), light (null | {at, r, k} | {yaw, pitch, r, k}),
arm ({base, a1, a2, a3, head, roll, lid}) `. Returns `{ cherry, circle, head, plug, plugBox }`. `SET.frosty.ground(x, z)` = SET.gy
(the circle lies ON the sidewalk / road / lawn). **Truck part TODO** (not in the block-out): drive along a path (`p, yaw` from a
path by distance), the brake + park bounce curve (`bounce` = damped 2-cycle, 0.6 s), light spin (fast yaw) / sweep / settle,
arm unfold / lower / sniff (head roll +-0.25 at 2 Hz) / snap-scoop 0.25 s / retract, the eyes flick on when the music cuts,
**the self-scoop**: arm stops, ScoopHead turns 180 deg (creak), eyes wide, curls back over the roof, `fold` k: cone in (0 .. 0.3),
roof folds down (0.3 .. 0.55), sides fold in (0.55 .. 0.8, CRUNCH at 0.7), shrink to cone size (0.8 .. 1.0) -> swap to
`t18_cone_prop`; the cable + plug left on the road. Materials named `Frosty*` keep full colour (`SET.desat[name] = 1`).

Known block-out limits (truck part): the bowl / lid are simple; the cab interior is empty (no driver: Dad drives the NEW truck
only); the horn's inside is a flat dark disc; no rust / decals / dents; the beam is a plain additive cone (an fx pass may add
dust motes in it).

## 4. Characters (cast part)

| who | base | #18 dressing (NEW) |
|---|---|---|
| Daniel | av2_daniel (glasses on EVERY face, blue hoodie) | sneakers ON outdoors (cast17 put everyone in socks: `SET.shoes`), the tear decal (15), red glint in the lenses (27) |
| Mia | av2_sophie x 0.76 + #17 pigtails | yellow T-shirt + yellow skirt / overalls (NOT #17's dotted pajamas: visible in the design stills), sneakers, the wagon handle in her right hand (23-25), the plug in her fist (29) |
| Dad | av2_dad (#17 flannel = plaid + beard) | half-shaved variant (6), frost eyebrows + frost tint (34), white ice-cream cap + pink apron (35-36), ice cream on his nose (36) |
| Mom | av2_mom | smoothie-splattered variant (10) |
| paperboy | av_crowd (cast17 'mail' or a #16 crowd avatar from s16hug) | striped tee, satchel, RED BACKWARDS CAP (`t18_cap`) |
| jogger / Grandma / extras | VILLAGERS v0..v35, TOWN t1-t6, s16hug crowd (copy) | headband; grey bun + cardigan; frozen poses (one leg, mid-step, mid-wave) |
| animals | `dog.glb`, t17_cat | NEW: pigeon, bee (props) |

## 5. THE WORLD part (2026-12-25): `web/story/m18/world18.js` + `src/models/t18_world.py`

`world18(E, ST)` builds street18 + rooms18 if not built yet, then the rest of the world; every moving prop is a pure function of t
and is registered with sets.js `home(ob, false)` (hidden + reset every frame unless a shot poses it). Full API in the file
header. NOT wired into sets.js build() yet (integration step: `import { world18 } from './m18/world18.js'; world18(E, ST);` then
`SET.desatWorld()`; floors register via SET.addFloor or, before cast(), straight onto SET.FLOORS (cast17 keeps them)).
Proof: `TEST=world18t STILLS=<dir> SHOTS=0,1,2,3,4,5,6,7,8,9,10,11,12 FRAC=0.5 node src/render.js stills 540 960`
(`web/test/world18t.js`), stills `/tmp/claude-0/s/949951425115/scratchpad/s18frost/world/final/` (contact.jpg; luma 104-164),
clip `/tmp/claude-0/s/949951425115/scratchpad/s18frost/world/clip_w18.mp4` (9.5-14.5 s, 360x640).

| asset | status | contract |
|---|---|---|
| bpy GLBs (`python3 src/models/t18_world.py [names]`) | DONE | `t18_wagon` (Tub, Steer > WheelFL/FR + Handle, WheelBL/BR), `t18_balloon`, `t18_bee` (Body, WingL/R), `t18_pigeon` (Body, Head, WingL/R), `t18_grocery` (Bag, Orange1/2), `t18_orange`, `t18_cap` (red 6-panel cap), `t18_blender` (Base, Jug, Smoothie, Lid, CordOut), `t18_toaster` (Toaster, Toast1/2, CordOut), `t18_doghouse` (+ seatbelt buckle receiver, Buckle / DogSpot empties), `t18_trophies` (case, 12 gold cups with frozen R6 statues, "BEST STATUE" plates + 2019-2022 plaques + banner), `t18_hallway` (lockers, doors, board, light panels, window wall), `t18_bathroom` (tiles, vanity + basin, mirror opening, light bar, tub + curtain, towel, door; DadSpot / MirrorCam empties), `t18_razor` |
| KITCHEN `MAP.Kitchen18` (330,0,-400) | DONE | cw_kitchen_room + tile floor + counter / fridge / table, sunny backyard outside the window. `SET.blender18({ t, pull, hand, lid, spray, splat, drip, level })`, `SET.toaster18({ pull, hand, pop })`, MAP.K18Blender / K18Toaster / K18Mom / K18Mia / K18Socket / K18TSocket / K18Ceiling |
| BATHROOM `MAP.Bath18` (360,0,-400) | DONE | real Reflector mirror (one-sided); `MAP.Bath18Cam` (1 m behind the opening, look +Z) / `MAP.Bath18Dad`; `SET.razor18` + `SET.razor18pose(p, q)` |
| SCHOOL HALLWAY `MAP.School18` (400,0,-400) | DONE | trophy case on the right wall facing -X: `MAP.School18Case`, `MAP.School18Track { a, b, look }` |
| DOG + seatbelt | DONE | doghouse on our side lawn `MAP.Doghouse18`, dog at `MAP.Dog18`; `SET.dog18({ t, click, wag, look })` (chest harness + D-ring, the strap + tongue travel into the buckle on the door post) |
| props | DONE | `SET.wagon18.pose / .behind(hand, yaw, o)`, `SET.balloon18.pose`, `SET.bee18.pose`, `SET.pigeon18.pose`, `SET.bag18[0/1].pose`, `SET.orange18.pose / .roll(a, b, u)`, `SET.cap18.pose` (+ `.ob`); default scales: bag 1.4, orange 1.5, pigeon 1.2 |
| SPRINKLES | DONE | `SET.sprinkles(p, t0, t, { r, n, from, fall, seed })`: puddle decal grows 0.4 s + falling / bouncing 3D sprinkles; any number per frame |
| street dressing | DONE | bushes + planters in the lots, 4 more bikes, the paperboy's bike at the south kerb by P1 (`SET.paperBike18`, `MAP.PaperBike18`); textured pastel walls normalised so cottages read pastel too; sprinkler water rewritten (street18) as a pure ballistic spiral of drops (landed drops hidden) |
| GOLDEN HOUR | DONE | `gold18()` (called by world18): LOOKS.fgold sun low in the WEST (-0.9, 0.24, 0.12), warmer key + fill |
| Living room | design part (rooms18) | unchanged except the floor fallback |
