# #15 "Never Stop Running" - ASSETS (design part, 2026-12-23)

Every set, prop and character, per line: which library asset provides it, and what is NEW (and who builds it). The #14 audit rule
holds: every new thing is a real modelled asset (bpy `src/models/t15_*.py` -> `assets/t15_*.glb`, or careful detailed three.js),
never bare primitives; exteriors are never empty; no flat untextured ground. (#14's ASSETS.md is kept as `ASSETS_14_ref.md`.)

Status legend: **DONE** = built and seen in a design still (docs/design15/design15_proof.jpg), **PROTO** = built, works, needs a
polish pass, **NEW** = still to build (owner part in brackets), **LIB** = library asset used as is.

## 1. The world (shared by almost every line)
| piece | source | status |
|---|---|---|
| Road centre line, height profile, arc length, road frame `roadAt(s, x)` | `web/story/m15/motion15.js` (pure math) | DONE |
| Terrain: one sheared grid, the road profile + crown in the corridor, rolling meadows / hills outside | `m15/road15.js buildLand` | DONE |
| Ground shader: photo grass (textures/grass_col.jpg, two scales), DIRT ROAD (asphalt_col.jpg grain tinted red-brown, pebbles, wheel ruts in both lanes, grass middle strip), FRAYED edges, red dust on the verges | `road15.js` | DONE (the sin() hash was replaced: SwiftShader drew black patches) |
| Trees in clumps + tree lines (nt_oak, nt_oak2, nt_pine_tall, nt_birch), round bushes | LIB lake kit via E.inst | DONE |
| Verges: nt_grass_tuft, nt_bush_flower, nt_rocks_shore, nt_mushrooms | LIB | DONE |
| Picket-fence runs (st_picket_fence) at farm fields | LIB | PROTO (orientation not checked close) |
| Farm dressing on the verges: two farmsteads (t12_well, t15_haybales, bt2_barrels, st_crates, t12_washline, t12_cart), finger posts (t14_town_signpost), two hand-painted DON'T STOP boards (t15_signboard), boulders on the steepest hill (t15_rock x1.5-2.8) | `m15/world15.js` + `src/models/t15_world.py` | DONE [world] |
| Painted skies: `dust15` (dusty peach, the cloud's light everywhere), `blue15` (clear blue, the end), `murk15` (flat red, inside) | E.paintSky in web/test/design15.js | PROTO (move into sets.js LOOKS) |
| Looks: `d15day` (rday + dust sky, fog 60-520), `d15cloud` (fog 0x7c2a20 3-40, exp 1.15), `d15blue` | design15.js | PROTO: luma 89-118 day, 97 inside, 137 end |
| Night look for lines 6 / 12 (`rnight` + dust sky at night, the cloud lit by the baker's lantern) | sets.js LOOKS | NEW [sets] |
| Flashback grade for line 9 (Grandpa falls behind, last year): warm desaturated, a soft vignette | sets.js LOOKS | NEW [sets] |

## 2. The town on the road
| piece | source | status |
|---|---|---|
| Undercarriage: plank deck on long + cross beams, iron straps / bolts, leaf springs, axle boxes, front bumper + tow ring + lantern, side ledges with a barrel / crate / bucket, firewood bundle, PUSH BAR (two rails, braces, crossbar with cloth grips at 1.32) | `src/models/t15_wagon.py` -> `t15_wagon.glb` | DONE |
| Dad's long push bar (2.5 reach: Daniel lands inside it on line 33) | -> `t15_wagon_dad.glb` | DONE |
| Wheel: 12 spokes, turned hub, iron tyre + rivets, axle cap; turned by distance / radius every frame | -> `t15_wheel.glb` | DONE |
| Back ladder to the eaves (scaled per house) | -> `t15_ladder.glb` | DONE [world]: on A2 + A3 only, foot on the deck, top at the roof edge found by raycast (W.ladder(id) = foot / top in the house frame) |
| SIX distinct houses (world15 HOUSES15): A1 t12_cabin_a (Dad's, 0.82), B1 t15_cottage_c (white plaster, blue shutters, dormer, stone chimney), A2 t15_cottage_a (sage boards, red roof, ridge along the road), B2 t12_cabin_b (tall blue, 0.89), A3 t15_cottage_b (log cottage + porch: THE LAST HOUSE), B3 t15_cottage_d (THE BAKERY: awning, bay window, BAKERY board, oven chimney). The t15 cottages are real scale (door 2.4) on the 6.7 x 7.3 deck; the lake houses would need 0.54 there (doll houses). Lane B moved: B1 -1.5, B2 -12.5, B3 -23.5 at x +4.6 (see world15.js header: wheel clearance between the lanes) | `src/models/t15_cottages.py` + LIB | DONE [world] |
| House frame on the ground under its four wheels (pitch + roll on the hill) | `m15/convoy15.js frameAt` | DONE |
| Walkable roofs for the roof run: a cleated crawl board along the ridges of A2 / A3 (`t15_roofboard.glb`), W.roofY(id, lz, lx) = the roof height field (raycast, house frame, deck top = 0), W.roofPoint(id, t, lz, lx) the world point, house.ridge = { z0, z1, y0, y1 } | `world15.js` | DONE [world] (acts: Daniel's feet on roofPoint) |
| The baker's bread cart: a new two-wheeled push-cart (`t15_breadcart.glb`: slatted bed, canvas hood, three wicker baskets filled with t14 loaves / boules / baguettes, BREAD boards, lantern pole, push handles at the back, prop leg) on two t15_wheel 0.55 (turning), at CART15 o -32 lane B (the very back); W.cart.handles(t) = the grip points for the baker's hands | `world15.js` | DONE [world] |
| Houses WITHOUT wheels (line 41): W.update(t, { settled: 1 }): the six houses on `t15_footing` plinths (cobble walls, sill, wooden steps) along both sides of the road on the crest meadow (u 378-408, facing the street), no wagons / wheels / bars; per house two wheels leaning on a side wall + three stacked leaning at the back, flower beds, fence pieces, pots; the well, a picnic table, a bench, a washline, lanterns, the bread cart parked at the bakery | `world15.js` | DONE [world] |
| Porch life on the moving houses: laundry lines on the outer side walls of B1, A2, B2, A3 (`t15_laundry.glb`, swaying with the speed), pans + kettle by the walls (`t15_pans.glb`, B1, B3), pots on the stoops (A1, A2), the t14_town_rocker on A3's porch (A1 has no porch; W.houses A3.porch = its seat spot for a dozing grandma) | `world15.js` | DONE [world] |

## 3. The crowd
| piece | source | status |
|---|---|---|
| 42 extras: cast14 TOWN t1-t6 + town14v VILLAGERS v0..v35 (adults + kids) | LIB (already cast) | DONE |
| Pushers: two per bar (Dad alone at A1), arm IK to the grips, run cycle locked to the ground | `convoy15.js` -> cast15 SET.pushBar | DONE [review 2]: convoy15 uses SET.pushBar (lean 0.4 / Dad 0.46, torso square to the bar, each straight arm an arm's length from its grip: hand-to-bar err 0.24 -> 0.08); runners use SET.run (no 27 deg fall-over pitch). docs/review15_1.jpg |
| Runners: slots round the houses, each drifting in its slot, run cycle locked to its own distance; faces scared / worried / normal / closed (the sleepers), some looking back | `convoy15.js` | DONE (stands still, idle, after the stop) |
| Bread eaters: SET.holdBread on ~16 % of runners | cast14 pool | PROTO (pool size limits how many) |
| Sleepers carried: a dad carrying a sleeping kid on his shoulder; a hammock slung between B1 and B2 with two sleeping kids (bpy hammock) | `t15_hammock.glb` + a carry pose | NEW [cast / sets] |
| Crowd faces on "screamed" (L19) and the stop (L34: puzzled, then relief) | cast faces | NEW [acts] |

## 4. The red cloud
| piece | source | status |
|---|---|---|
| Haboob wall: ~1400 instanced billow lobes in the road frame (front wall in two layers with the bulge + receding top, crown, back fill, rolling base), vertex-displaced boiling noise, normal from the displacement gradient, 3-scale cauliflower bumps, wrap light, height / fold / large-shadow darkening, translucent rim, soft noisy alpha edges (sorted back to front), dust veils in front of the lower wall | `m15/cloud15.js buildCloud` | PROTO: reads huge and volumetric in the wide (b); close up (e) the nearest lobes still read as smooth bulbous boulders: needs more small sub-billows at the front, a finer lobe size near the lens, and more dust veils [design r2] |
| Sinking (L36): lobes drop into the ground + dithered dissolve, veils fade | `cloud15.js uSink` | PROTO (not yet seen in a still) |
| Thunder flicker inside (glow deep in the murk + SET.flash) | `cloud15.js buildMurk thunder(t)` | PROTO |
| Inside murk: dust motes round the lens, drifting light / dark veils | `buildMurk` | DONE (c) |
| The DARK SHAPE (L3, L23): Grandpa in full silhouette (SET.silhouette) inside a darker dust swirl, a hood + blanket cloak hiding the white hair, the stick reading as a claw; never a face before L24 | Grandpa avatar + `t15_cloak.glb` + a darker veil set | NEW [cast]; (c) uses Dad as a stand-in silhouette |
| Red snow (L36-38): 5000 soft points falling with flutter round the lens; the ground's uRed dusting | `cloud15.js buildSnow` + land `uRed` | DONE (d) |
| The old real storm (L37 flashback): a grey-blue thunderstorm over the same road, rain streaks, the town's ancestors running | a storm look + cw_storm_cloud.glb (s7) | NEW [sets] |

## 5. Characters
| who | source | notes |
|---|---|---|
| Daniel | av2_daniel, `glasses: true` (dg_ faces), blue hoodie | RED-TINTED LENSES until L39 'glasses', clear after: a second set of glasses faces (`faces/dr_*`, src/faces_glasses.py with a red lens fill) and a switch in cast [cast]. Must never be without glasses. |
| Mia | av2_sophie at MIA_H 0.76 (+ the hair fix) | piggyback (SET.ridePiggy), the tumble (SET.tumble), holding Grandpa's hand |
| Dad | av2_dad, hat / satchel hidden | pushes A1 (long bar); never smiles until L40 (no 'happy' / 'smile' face before 'smiled') |
| Grandpa | NEW [cast]: an old R6 (crowd base av_crowd_04 / av_fogg), white hair + white beard (bpy t15_beard / hair), dusty brown coat, walking stick (t15_stick.glb), a limp walk (left knee stiff), the raspy face (worried / tired / happy), a dust cloak for the silhouette | never seen as a face before L24 'Grandpa' |
| The baker | an extra with cast14's baker apron (SET.apron) + a flour cap | throws bread into the cloud at night (L12) |
| Ancestors (L7 "Grandma's grandma", L37) | extras in a sepia grade | NEW [acts] |

## 6. Props
| prop | source | status |
|---|---|---|
| Bread loaves (thrown, eaten, the cart) | t14_prop_loaf / loaf_b / boule / baguette, cast14 holdBread | LIB |
| The ROCK Daniel's foot hits (L14) | `t15_rock.glb` (lumpy boulder 0.46 high in a dirt ring + pebbles); default at the left road edge beside A3's front at the trip time; W.placeRock(s, x) moves it to Daniel's foot | DONE [world] |
| Walking stick | `t15_stick.glb` (gnarled, a worn knob) | NEW [cast] |
| Whistle (fingers to the mouth, no prop) | pose | NEW [cast] |
| Daniel's glasses cloth / sleeve wipe (L39) | pose | NEW [acts] |
| Dust kicked by feet (L35, L38: "our running feet kicked up a new cloud") | foot puff sprites (deterministic, per footfall from the run phase) | NEW [design r2] |
