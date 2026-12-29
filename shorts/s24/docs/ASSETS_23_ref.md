# #23 "Never Look Back": ASSETS (design part)

Story: /home/user/j/shorts/stories/r12/s23 (lines.json, 37 lines; the words never change). Staging: docs/STAGING.md.
Proof stills: docs/design23/*.jpg (made with TEST=design23, see "Design proof" in STAGING.md).
LIB = an existing library asset (assets/*.glb or web/story/m12..m22). NEW = built for #23 (web/story/m23/*, assets/t23_*).
TODO tags at the end say which part (models / props / world / cast / acts) still owes what.

## 0. Units and frames
- Real scale: R6 Daniel 2.24 m (measured), Mia 1.73, the Pike stand-in ('dad' rig) 2.94 m. The t19_bus is 12.2 m long and 3.3 m high (the "bigger than a bus" yardstick).
- The town frame is `SET.tn(x, y, z)` = world (0,0,-3000) + (x, y, z). x is east, -z is north (uphill, to the church), +z is south (downhill, to Daniel's house).
- Ground height is `gh23(z)` (exported): a plateau of 4.5 m for z < -16, a smoothstep ramp down to 0 at z 28, then flat (Bakery Street).
- GLB fronts face +z. ry = PI/2 faces +x (the west row), ry = -PI/2 faces -x (the east row).

## 1. Sets
| Set | Lines | Provided by | LIB / NEW |
|---|---|---|---|
| THE SQUARE (cobbles x -26..26, z -40..-14, y 4.5) | 1, 4, 6, 7, 16, 36 | town23.js ground + cobble_col.jpg | NEW (layout), LIB textures |
| CHURCH + STEEPLE at (0, 4.5, -60), scale 1.7; the spire is clamped so the tower top is a flat parapet platform at (0, 26.9, -42) | 0, 1, 6, 7, 9, 15, 21, 23, 33, 34 | t17_church.glb (vertex clamp in town23.js) + a stone parapet | LIB + NEW edit at load |
| THE NEST on the tower top (r 7.0, inner r 5.0, floor y 27.7) | 1, 7, 15, 33 | town23.js: 1180 instanced bark twigs, a mud base, a lining floor (a registered walkable floor), T23.nestInside | NEW |
| NEST INTERIOR: 5 quilt blankets as solid blocks, pillows, boules and baguettes; no eggs, no rocks | 33 | town23.js T23.nestInside (hidden by default) + t14_prop_boule / t14_prop_baguette | NEW + LIB props |
| HILL ROAD (z -14..28) with stone-plinth houses at z -6, 6, 18 | 3, 4, 36 | displaced strips + t17_house_* | LIB houses |
| BAKERY STREET (hero; road x -5..5, z 28..122; walks; kerbs; retaining walls at x ±8.4) | 0, 2, 3, 5, 8-14, 18-32, 34, 35 | town23.js (road ShapeGeometry with 15 real cover holes) | NEW |
| Street houses: west lots z 36..116 and east lots, x ±13.7, two storeys with lit upstairs rooms | street lines | t22_house_open_a..e | LIB |
| THE BAKERY at (13.9, 0, 66), ry -PI/2, scale 1.25: striped awning, a glazed shop window (ShopPane, ShopBack22 glows) | 0, 2, 12, 19, 35 | t22_bakery.glb | LIB |
| DANIEL'S HOUSE at (0, 0, 130), ry PI (faces north, straight up the street), left upstairs room = his bedroom | 8, 9 | t22_house_open_e + bedroom dressing in town23.js | LIB + NEW dressing |
| DANIEL'S BEDROOM: rug, nightstand + lamp, 2 posters, toy box + bear, shelf; the ceiling lamp is hidden (it blocked the lens) | 8, 9 | town23.js, placed relative to the WinL / RoomL_back world positions (SET.MAP.Win23 / Room23) | NEW |
| ROOFTOPS holding the net (houses at lots z 96, x ±13.7) | 18, 24, 25 | t22_house_open_* roofs; townsfolk lie flat on them | LIB |
| UNDER THE STREET: never a set; only the pit under each cover | 26-27, 34 | town23.js pit: a stone cylinder 4 m deep, black bottom | NEW |
| Far hills, back rows (x ±32), row NN (z -74), lanes at z 86 | all wides | town23.js | NEW layout, LIB houses |

## 2. Props
| Prop | Lines | Provided by | LIB / NEW |
|---|---|---|---|
| DRAIN COVER x15 (z 33.8 .. 117.8, step 6): a frame ring, a Lid (a disc with a slot-grid "DRAIN" texture plus an edge), the pit. States: closed 0, ajar 0.1 (a 0.22 m crescent), open 1 (slid 2.4 m). `SET.cover23(z, state, dir)`, `SET.coverC23(z)` | 0, 10, 13, 19, 26, 30, 34, 35 | town23.js | NEW |
| Named covers: Pike 45.8, Mia 57.8, Zoe 87.8, Daniel 105.8 | | LAYOUT23.named | NEW |
| IRON BARS bolted over every cover | 35 | not built | TODO(props) |
| THE NET: a rigid rope block (InstancedMesh rope, knots, edge, floats), 44 x 28 cells, olive rope. `SET.net23({c, ry, sag, dome, lift, visible})`. Strung: sag 1.2 at y 7.0 across x ±9.6, z 90..102, anchor poles at x ±9.9. Dropped: a dome over the parrot (dome 4.6), lumped | 16, 18, 24, 25, 31, 32 | town23.js | NEW |
| A loose fishing net on a wall (Grandpa rips it off) | 16 | reuse SET.net23 small (c near a wall, sag 0) or a new prop | TODO(props) |
| DON'T TURN signs: a red sign, a white parrot silhouette crossed out, "DON'T" / "TURN" (spelled right), on poles at the lane corners, the hill foot, the street foot, the top of the street and the square corners | 4, 19 | town23.js canvas texture on a modelled pole + plate | NEW |
| BANNER "NEVER LOOK BACK" across the street at z 30, y 7.2, between poles at x ±7.3; two back-to-back faces (readable from both sides, never mirrored) | 0 (in-world title), 2, 18 | town23.js | NEW |
| TOWN SIGN: a wooden billboard at (-8.8, gh, -11): "WHEN THE PARROT / CALLS YOUR NAME, / TURN AROUND / AND WAVE" + a painted parrot. Hidden by default; `SET.townSign23(1)` | 36 | town23.js | NEW |
| RED MAILBOX at (7, 0.12, 74) | 19 | st_postbox.glb recoloured | LIB |
| Street lamps every 20 m | street | st_lamp_classic.glb | LIB |
| Mr. Pike's briefcase (spins on the cobbles) | 0, 2 | a briefcase prop from the library (check m12..m22) or new | TODO(props) |
| Zoe's pink backpack (drops) | 8-11 | backpack prop (library) recoloured pink | TODO(props) |
| Mia's stuffed bunny | 5, 12 | gd_plush_bunny.glb (0.91 m: scale to ~0.45 for Mia's hand) | LIB |
| Mia's small yellow shoe | 13, 14, 17 | new small shoe block (t23_shoe) | TODO(props) |
| Mom's paper bread bag | 12 | new or t14 bag prop | TODO(props) |
| Grandpa's neck brace + cane | 4, 6, 16 | cast layer (a cylinder collar is fine only if modelled: a rolled-edge brace) | TODO(cast) |
| Brooms for the townsfolk | 16 | library broom (check) | TODO(props) |
| The biggest loaf (the baker holds it up) | 35 | t14_prop_boule scaled 2.5 | LIB |
| Sparks particles + CLANG | 0, 10, 13 | engine sparks (check m19-m22 fx) | TODO(acts) |
| Sound-wave lines flowing up to the steeple (in-world 3D ribbons, NOT a UI overlay) | 6 | new fx ribbons | TODO(acts) |
| Voice "bubbles" (SCRIPT.md): NOT drawn as UI. The voice is audio only; the parrot's beak opening (and an optional in-world sound-wave ribbon from the beak) carries it | 2, 9, 12, 21, 36 | | rule decision |

## 3. Characters
| Character | Lines | Provided by | LIB / NEW |
|---|---|---|---|
| Daniel (12, narrator): glasses ALWAYS, blue hoodie, dark hair, jeans, sneakers | 3, 5, 8, 9, 12-14, 17-33, 36 | cast 'dan' | LIB (verify glasses + dark hair every shot) |
| Mia (7): yellow outfit, two solid pigtails, bunny, loses one shoe | 3, 5, 12-15, 33, 36 | cast 'mia' (needs the yellow outfit + pigtails + a one-shoe variant) | LIB + TODO(cast) |
| Mom: green cardigan, brown bun, bread bag | 12 | cast 'mom' | LIB + TODO(cast) outfit |
| Grandpa: white hair, cardigan, NECK BRACE, cane | 4, 6, 16, 18, 24 | cast 'gpa' | LIB + TODO(cast) brace |
| Mr. Pike: tall, brown coat, flat cap, briefcase | 0, 2, 30, 33, 34, 35 | no rig yet: the design stills use 'dad' (2.94 m) as a stand-in | TODO(cast) |
| His wife, the baker: white apron, baker's hat | 0, 2, 35 | cast 'baker' | LIB |
| Zoe: purple hoodie, ponytail, pink backpack | 8-11, 33 | no rig yet | TODO(cast) |
| Townsfolk on the rooftops / walking kids | 3, 16, 18, 24, 25 | v0-v35, k1-k8 | LIB |
| THE PARROT | 0, 1, 6, 7, 9, 10, 13-15, 21, 23-25, 29, 31-36 | web/story/m23/parrot23.js `parrot23(E)` -> SET.PAR23 | NEW |
| THE WORM (unnamed) | 26, 27, 31, 32, 34 | web/story/m23/worm23.js `worm23(E)` -> SET.WORM23 | NEW |

## 4. Creature contracts
### THE PARROT (parrot23.js, detailed three.js, rounded boxes with canvas scallop-feather textures)
- Measured (log D23): perched height 10.4 m at rest pose (8.1 m with the head level in the scale view; target 8.6), spread span 25.8 m (target 24), length about 15 m with the tail. Daniel reaches about the top of its tarsus.
- Look: red body, green wings with blue flight feathers, six long yellow tail feathers with red coverts, a white face patch with feather lines, black block eyes with a cream iris and glint, a big hooked black beak (8 segments) and jaw with a tongue, grey scaly legs, four thick toes per foot with dark claws.
- Nodes: Root > Body (pelvis y 2.1) > Neck > Head > BeakU / Jaw (+ Tongue) / LidL / LidR; Body > WingL/R (mirror wrappers) > Arm > Fore > Hand (sec / pri feather groups); Body > Tail (6 feathers); Body > LegL/R > Hip > Tarsus > Foot > Toe1..4 > b > Claw.
- API: `reset()`, `pose(o)` with p, ry, lift, pitch (rest 0.32, + nose down), roll, neck [pitch, yaw], head [p, y, r], beak 0..1, eye {L, R} 0..1, wing / wings {L, R} spread 0..1, flap, sweep, tail {pitch (rest 1.25; PI/2 = in line with the body), fan}, legs {L|R: {pitch, out, bend, foot, curl, open}}. Helpers: beakTip(), headC(), foot(k), clawTips(k), toeSamples(k) (for contact checks), box().
- Wings fold in their own plane against the flank (arm back, forearm forward, hand back, feathers to the tail) and spread straight out with the primaries fanned.
- Grab contract (13, 14, 31-32): the toes close around the torso; `legs.out` swings the legs apart so the torso sits between the feet. Design measure (view 8): best fit p 0.5, curl 0.9, out 0.55 gives min toe-to-body -0.006 m on bounding boxes (touching, not deep). The act must re-measure with real mesh samples and hold >= 0.

### THE WORM (worm23.js)
- WORM23 = {height 12.9, radius 0.95, segLen 0.52, segs 36}; risen top 14.0-14.3 m above the street (1.4-1.7x the parrot, script asks 1.5x).
- Chalk-white lathe rings with soft vertex-colour creases (no black bands: the colour ramp is clamped), a pink saddle (segs 8-11), small dark bristles on every other ring, no eyes. Head: a collar, 18 blocky lip blocks, a gum ring, a dark throat disc, 3 rings of blocky teeth [16 / 13 / 10].
- API: `reset()`, `pose(o)` with base (the hole centre), rise 0..1.2, lean v3, aim + bend + reach (a CubicBezier spine from deep in the pit to the head), mouth 0..1, sway, depth. Helpers: mouthC(), box(). It always grows out of a cover hole (the pit hides the rest).

## 5. Looks
- fdusk (orange-purple dusk, windows glow 0.95), fsunset (the crossing; windows 0.55), fday (35), froom (bedroom; 0.4). `SET.frame23(look)` drives the window glow (window materials only glow at night in the engine).
- Measured mean luma of the design stills (540x960): dusk 119-123, sunset 123-131, day 151, bedroom 122, nest 104. All above the bar (night >= 60, day >= 80).
- Known: fsunset still reads close to fdusk. TODO(world): warmer, lower sun and longer shadows for 18-32.

## 6. Files
- NEW: web/story/m23/town23.js (exports T23_OWN, LAYOUT23, gh23, town23), web/story/m23/parrot23.js, web/story/m23/worm23.js, web/test/design23.js (views 0-16), docs/design23/*.jpg.
- No assets/t23_*.glb were written: every new asset is detailed three.js geometry; library GLBs are only read and placed.

## 7. TODO by part
- TODO(models): the parrot head-level perched pose for 1 / 7 at 8.6 m; a talon-strike pose with sparks; confirm the parrot reads from the front in the hook (its head is turned away in the current hook still).
- TODO(props): iron bars for 35; the briefcase, the pink backpack, the yellow shoe, the bread bag, brooms, the wall net for 16.
- TODO(world): a more distinct fsunset; net anchors on the two rooftops at z 96 (the design uses poles at x ±9.9 at roof-edge height); the bedroom lamp cord still shows at the top of the window shot.
- TODO(cast): Mr. Pike, Zoe; Mia's outfit, pigtails, one-shoe variant; Grandpa's neck brace and cane; Mom's outfit.
- TODO(acts): all 37 lines (act1-3 are stubs). Use STAGING.md, LAYOUT23 and the creature APIs.
