# #19 "Never Sit Down" - ASSETS (design part, 2026-12-25)

Every set, prop and character per line: which library asset provides it, and what is NEW (and which part builds it). Rules
(standing): every new thing is a real modelled asset (bpy `src/models/t19_*.py` -> `assets/t19_*.glb`, or careful detailed
three.js), never bare primitives; textured ground everywhere (asphalt / concrete / grass / cobbles / wood / tile, never flat
colour); NO UI but the one-word lower-case captions: SCRIPT.md beat 0's title text "NEVER SIT DOWN" is OFF, no labels, no
counters, no icons. In-world set text is fine: the Big Chair sign ("THE BIG CHAIR. / HUNGRY SINCE 1925." and the sunrise
"RESTING SINCE TODAY."), the hanging BAKERY board + the chalkboard menu, the "CHAIR FLIPPER" badge, the "1987" on the letters.
#18's ASSETS is `docs/ASSETS_18_ref.md`; the story is `docs/SCRIPT.md` (THE WORDS DO NOT CHANGE).

Status keys: **DONE** = built by the design part and proven in a still; **BLOCK** = block-in at the final size + coordinates with
its API, finished by the named part; **NEW** = still to build; **LIB** = existing library asset, used as is (or recoloured).

Scale (measured in the design stills, `VIEW` lines of the log): Daniel 2.23 tall, Mia 1.73, Dad 2.72 (= 5 studs: **1 stud =
0.544 m**), villager adults ~2.3, kids ~1.7. Houses x 1.3 (eaves 7.3, ridge 10.9; doors ~2.9; our porch deck 0.585, its ceiling
3.10 above the deck: Dad + hat 2.97 clears it). THE BIG CHAIR 12 studs = **6.6 m** back top (2.4 x Dad), seat cushion top 2.55,
arm top 3.7, feet 0.85 (an R6 hugs one). Small chairs: seat tops 0.84-0.86 (an R6's hip height: a sit = butt on the cushion).

## 1. Built by the design part (this pass)

Code: `web/story/m19/town19.js` (the town + the square), `web/story/m19/rooms19.js` (the bakery + the hallway + `flipRest`),
models `src/models/t19_chairs.py`, `src/models/t19_sets.py`; proof `web/test/design19.js`; stills
`/tmp/claude-0/s/949951425115/scratchpad/s19chair/design/final/` (shot00..09 + contact.jpg; passes p1..p5 before it).
Not wired into sets.js build() yet (integration = the sets part: `import { town19 } from './m19/town19.js'; import { rooms19 }
from './m19/rooms19.js';` at the top of sets.js, call both in build() (or in cast() after the cast so SET.addFloor exists; before
the cast the floors go straight onto SET.FLOORS and cast17 keeps them), add the GLB names (T19_OWN / R19_OWN) to ASSETS or let
the modules load them as now, then remove the STUB SET + `stub.js`).

| asset | file | status | contract |
|---|---|---|---|
| THE TOWN (Main Street + 2 rows) | `town19.js` `town19(E, ST)` | DONE (block-in at final coordinates) | grass 0, asphalt 0.012, RAISED concrete walks 0.12 (kerb faces), paths 0.016, every walkable surface registered (`SET.addFloor`) so `SET.gy` / `SET.groundFeet` stand people ON it; 11 lots per row x -60 .. 60 every 12, houses `t17_house_a..e` x 1.3 recoloured pastel (#18 palette), picket fences with gaps at the paths, trees in lots + belts behind the rows, lamps every 20 m, parked cars, hydrants, a bike. `SET.tw(x, y, z)`, `MAP.Town` = world (0, 0, -400). `SET.T19 = { T0, WALK_Y, L: LAYOUT19, HS }`. |
| OUR HOUSE + PORCH | town19.js | DONE | `t17_house_e` x 1.3 at (36, 0, -18) facing +Z (`MAP.Ours`); porch deck y 0.585 (`MAP.PorchDeckY`), z -13.45 .. -11.11, x 31.4 .. 40.6, 3 steps (2 risers + the deck) at x 35.0 .. 37.0 down to z -10.0 (floors registered FIRST in SET.FLOORS: `regTop`), door at x 38.0 (`MAP.OurDoor`), `MAP.Porch` (deck centre), `MAP.PorchSteps` (the path foot). |
| THE PORCH SWING | `t19_porch_swing` (t19_chairs.py) | DONE (model) + placed | honey-oak slatted swing 1.9 wide, striped canvas cushion = **Lid**, seat box = the mouth; **ChainL / ChainR** (real links, Y-split to the arm eyes; ORIGIN = the ceiling hook: rotate about X to swing, hide/drop one = "unhooks one chain"), **HookL / HookR** eye bolts. Hung at `MAP.Swing` = (33.4, 0.585, -12.7) (deck spot), facing +Z, hooks 3.10 above the deck = the porch ceiling. `SET.swing19`. |
| THE SQUARE | town19.js | DONE (block-in) | cobbles x 76 .. 124, z -24 .. 24 at y 0.02 (a plaza at road level: the 4 streets run straight in, the walks step down 10 cm), a dark sett border + a sett ring r 5.6-6.4 round the Big Chair; EAST ST x 124 .. 180, NORTH ST z -24 .. -90 (x 96 .. 104), SOUTH ST z 24 .. 90, all with walks + dashes; 10 houses facing the square (lit windows at night: the engine's 'Window' glow); 12 lamp posts (`SET.lamps19`); 6 benches (PLACEHOLDER `st_bench_park`); 4 planters. `MAP.BigChair`, `MAP.Trap`, `MAP.Stage`, `MAP.Squeak`, `MAP.StageStairs`. |
| NIGHT LIGHT POOLS | town19.js `SET.night19(k)` | DONE | 6 warm point lights (0xffc27a, dist 24, decay 1.3, 14 x k) at the lamps round the trap: faces lit at night (design stills 2 / 3 / 7: mean luma 89-98). Shots call `SET.night19(1)` under fnight (0 by day). |
| THE BIG CHAIR | `t19_big_chair` (t19_chairs.py) | DONE (model) + placed; rig = chairs part | red velvet tufted armchair 6.4 x 5.6 x 6.6: bun feet (lathe, 0.85), gold fringe skirt + band, rolled arms with scroll faces + gold buttons, tufted back (diamond seams + 40 buttons), a sneaker + a work boot (left seam), a brass trumpet bell (right seam), a mailbag corner (back right); **Lid** = the giant LUMPY seat cushion (5 bulges), hinge at its top-back edge (`lid.rotation.x = -a` opens; the pit below goes down to the feet, MouthRed walls, MouthDark floor); **EyeL / EyeR** = covered BUTTON EYES r 0.55 at x -+1.18, y 4.7 on the back (origin = button centre: pop out along local +Z 0.2-0.3; shut = flush). At (108, 0.02, 0) facing WEST (yaw -PI/2): front edge x 105.2. `SET.bigChair19`. |
| THE SIGN | `t19_sign` (t19_sets.py) | DONE | two posts + a framed board 2.6 x 1.3 (bottom 1.5): **SignHungry** "THE BIG CHAIR. / HUNGRY SINCE 1925." (front) and **SignResting** "THE BIG CHAIR. / RESTING SINCE TODAY." (1 cm behind, hidden by default: swap for 35), PIL DejaVuSans-Bold, auto-fit. At (100.5, 0.02, 7.6), yaw -PI/2 - 0.55 (reads from Main Street + the trap). `SET.sign19`. |
| THE STAGE | `t19_stage` (t19_sets.py) | DONE | plank deck 10 x 4.6 x 0.8 (33 planks front-to-back), skirt boards, red / white / blue bunting swag, 4-step stairs front-left, a back rail; **Squeak** = plank 18 (paler, greener, a knot), origin = its top centre (dip 1-2 cm on the step). At (92, 0.02, -15) facing +Z; deck floor registered first (Daniel stands at 0.82 in still 7). `SET.stage19`. |
| BAKERY STOOLS x2 | `t19_stool_bakery` (red) / `t19_stool_hero` (MINT) | DONE (model) + placed | oak 4-leg stool, chrome foot ring, wooden pan = the mouth, puffy vinyl cushion with piping = **Lid** (hinge top-back, r 0.32, seat top 0.86). Placed at the window ledge (`MAP.StoolA19` red, `MAP.StoolB19` hero); `SET.bakeryStools19 = [red, hero]`. |
| SCHOOL CHAIR | `t19_school_chair` | DONE (model) | steel sled frame, moulded teal back with a hand slot, seat tray = the mouth, teal pad = **Lid** (seat top 0.84). Placed only by the test (3 creeping + 3 flipped in the hallway). |
| THE BAKERY ROOM | `t19_bakery` (t19_sets.py) + rooms19.js | DONE | room 10 x 8 x 4.2 at `MAP.Bakery19` (430, 0, -400): pink / cream checker tile, mint beadboard wainscot + pink rail, the DISPLAY COUNTER (z -2.0, x -3.6 .. 2.0: glass front + top, 8 cakes + 24 cupcakes on 2 shelves, register + bell), the BREAD WALL (3 shelves z -3.75: t14 loaves / boules / baguettes placed by rooms19), the kitchen door (x 3.6), THE SHOP WINDOW (z +4, x -4.6 .. 1.4) + the WINDOW LEDGE (oak eat-in ledge at 1.12), the glazed front door (x 3.2), the hanging BAKERY board, the chalkboard menu, 3 pendant lamps (`in_ceiling_lamp`: the practical light). Empties -> `MAP.StoolA19 / StoolB19 / Mia19Bakery / Baker19`. Floor registered. |
| THE SCHOOL HALLWAY | `t18_hallway` (#18, LIB) + rooms19.js | DONE (placed) | at `MAP.School19` (400, 0, -400): 7 x 16 x 3.8 along Z, lockers on -X, classroom doors on +X at z -6 (`MAP.Hall19Door`) and z +6 (`MAP.Hall19Door2`), the window wall at z -8. Floor registered. |
| FLIPPED-CHAIR REST POSE | rooms19.js `flipRest(THREE, keys, com)` | DONE | pure: rotation.x = PI, then rolls the chair about X down to the nearest stable rest on its own key points (seat corners, back top, feet). School chair: rx 2.322, y 0.766 (rests on the back top + the seat front, still 9). Stools: rests flat on the cushion top. |

## 2. Per line: what provides it

| line | set / look | from the library (LIB) | NEW (part) |
|---|---|---|---|
| 0 hook mid-sit | LIVING ROOM (rooms18 `MAP.Living18` (300, 0, -400)), froom | gd_living_room, gd_couch, in_rug, in_lamp_floor, bookshelf (rooms18, LIB) | **red ARMCHAIR** `t19_armchair` (chairs part: velvet, Lid hinge top-back, MouthRed) at the rug; the tired man in socks (cast: an extra, `v*` / s16hug crowd, socks: cast17 `SET.shoes`), mid-sit pose (cast) |
| 1 GULP, one shoe | living room | rooms18 | lid snap + squash (chairs rig), **ONE SNEAKER** `t19_shoe` (props), the armchair waddling to the door (rig) |
| 2 street montage | Main Street (town19), fday | town19 houses / walks / lamps, `st_bench_park` (stand-in) | **park bench** `t19_bench` (chairs), **cafe stool** (= t19_stool_bakery recoloured), **park swing** (t18_swing seat + a t19 lid: chairs part) ; jogger (cast18 `jog`), cashier, old man + bags (extras + t18_grocery) |
| 3 into the Big Chair | THE SQUARE (town19), fday | town19 square, t19_big_chair, t19_sign | the armchair climbing the Big Chair's front foot / arm, tipping in, BURP (rig); a lump moving under the cushion (Lid lumps animated: chairs part) |
| 4 class photo | CLASSROOM, froom | t18_hallway (seen through the door window), `t14_prop_kid_desk` (LIB: raise it on legs) | **standing-desk classroom** `t19_classroom` (sets: tall desks, board, windows, the photo flash), the **class photo frame** on the wall (props); a school chair creeping in the hallway behind the door window (t19_school_chair); kids on one leg (cast pose) |
| 5 Dad's face in the potatoes | KITCHEN, froom | cw_kitchen_room + world18's tile floor + counter / fridge (copy world18's kitchen block, see 4.) | **tall standing dinner table** + **2 kitchen stools** (`t19_kitchen_stool`, chairs part), **mashed potatoes plate** + splat (props), Grandma asleep on a broom (cast18 `gma` + a broom prop); cutaway: **bus interior** `t19_bus` (sets: seats chained to the floor, `t19_bus_seat`, the driver standing) |
| 6 Daniel waves; Mia flips the stool | kitchen | as 5 | the kitchen stool flipped (two-handed spin: cast pose + chairs rig `flip`), LIMP (rig) |
| 7 "MIA, PUT IT BACK!" | kitchen | as 5 | Mom flips it back, it SHIVERS awake (rig) |
| 8 bakery yawn + SCRAPE | BAKERY (rooms19), froom | t19_bakery, t19_stool_hero (DONE) | the hero stool's slide (rig), Mia's yawn face (cast), the baker (cast15's baker, LIB) |
| 9 the catch + ribbon | bakery | t19_bakery | **Mia's big RED HAIR RIBBON** (cast: a bow on her pigtails; a loose-hair variant after 9), the ribbon eaten (props: `t19_ribbon` detached copy) |
| 10 Mia flips it, offended | bakery | t19_bakery | flipped stool LIMP (mouth up) + Daniel's eye insert (cast face), the baker flips it back (rig) |
| 11 jelly legs | SCHOOL HALLWAY (rooms19), froom | t18_hallway | jelly-leg wobble (cast pose), 3 school chairs out of the door at z -6 (t19_school_chair, rig) |
| 12 except the three | hallway | t18_hallway | 3 flipped chairs by the door (flipRest, DONE), all others creeping (rig) |
| 13 the teacher | classroom | t19_classroom | **the teacher** (extra, sweater vest: cast), standing desk, a chair a stud closer behind her |
| 14 toilet seat lifts | BATHROOM (copy world18's bathroom block, `t18_bathroom` LIB) | t18_bathroom | **toilet with a lifting lid** `t19_toilet` (props, Lid hinge = the seat), Daniel leaning on the sink (cast) |
| 15 Dad home, swaying | OUR PORCH (town19), fgold | t17_house_e x 1.3, the porch floors, t18_grocery x2 (LIB) | **Dad's work hat** `t19_hardhat` (yellow) + **work boots** (cast), the sway (cast) |
| 16 the swing creeps | our porch | t19_porch_swing (DONE) | unhook ChainL + slide across the boards (rig) |
| 17 tug of war | our porch | | the 3-person tug pose chain (cast), knees give out (cast) |
| 18 GULP: hat + one boot | our porch | | **the hat + ONE WORK BOOT** on the boards (props `t19_hardhat`, `t19_boot`), spilled groceries (t18_grocery + t18_orange) |
| 19 the swing rolls to the square | Main Street -> the square, fgold | town19 (the Big Chair on the skyline at the end of Main Street: design still 6) | swing waddle (rig), BURP + the trumpet bell toot (rig: the bell is in Frame; a separate `Trumpet` node if it must move) |
| 20 Mia holds the hat | LIVING ROOM at night, fnight (indoor) | rooms18 | chairs upright creeping round her (t19 chairs), Dad's hat in her arms (props + cast) |
| 21 midnight, snore | THE SQUARE, fnight + `SET.night19(1)` | town19 | the Big Chair's cushion breathing (Lid scale-y 1 +- 0.03), a bench twitching (t19_bench) |
| 22 squeaky board, eyes | the square, the stage | t19_stage `Squeak` (DONE), t19_big_chair EyeL / EyeR (DONE) | plank dip, eye pop + glint (rig: a sprite glint) |
| 23 every chair rolls in | the square (4 streets) | | **couch** `t19_couch`, **bench** `t19_bench`, **bus seat** `t19_bus_seat`, **dentist chair** `t19_dentist`, **high chair** `t19_highchair`, kitchen / school chairs, stools (chairs part: ~24 instances, each with a Lid) |
| 24 the shrinking circle | the trap `MAP.Trap` r 9 -> 1.4 | | circle formation (rig: chairs on a ring, closer each cut, backs touching = r 1.4) |
| 25 knees buckle | the trap | | Mia's knee buckle + Daniel holding her under the arms (cast), a bench an inch closer |
| 26 the lean-down, Dad's hand | the trap + the Big Chair | t19_big_chair Lid (DONE) | lean pose (rig: pivot on the front feet, ~30-35 deg + a slide forward), **Dad's waving hand** inside (cast: dad's arm only), **the button eye reflected in Daniel's glasses** (cast: a lens decal / env reflection of EyeL) |
| 27 the bakery stool in the circle | the trap | t19_stool_hero (DONE) | flashback inserts: reuse the 6 / 10 / 12 setups (desaturated) |
| 28 bite the sky | a clean insert | t19_stool_bakery | flip + the lid snapping at the sky (rig) |
| 29 "Mia... flip it." | the trap | | Mia's grin back, knuckle crack (cast) |
| 30 flip montage | the trap | all t19 chairs | flip x N (rig + Mia's two-handed spin), LIMP each; Daniel flips a couch (cast) |
| 31 the town runs in | the square + lit windows | town19 lamps / windows, s16hug + s18 crowd extras (LIB) | **pajamas, slippers, nightcaps** (cast re-dress), 4 teams on the 4 feet (cast poses), Daniel on the stage pointing |
| 32 THOOM + cough-up | the square, fsun begins | t19_big_chair | 180-degree tip (rig), dust (fog17 `SET.billboards`), shoes / coins / trumpet arcs (props: `t19_coin` instanced, the seam shoe / boot / bell as nodes) |
| 33 the band, the mailman, Dad | the square, fsun | | **marching band** (5 extras, 1925 red uniforms + drums / trumpets / tuba: cast + props `t19_drum`, `t19_trumpet`), **the mailman from 1987** (extra + `t19_mailbag` + letters with "1987"), Dad covered in crumbs + lint with Mia's ribbon on his head + a grocery bag (cast) |
| 34 like a couch keeps coins | the square, fsun | | coins in Daniel's hand (props), dazed people sitting up in the pile (cast) |
| 35 the town sits down | the square at SUNRISE, fsun | t19_sign `SignResting` (DONE) | every chair upside down (flipRest per type), people sitting on the flat bottoms (cast sit poses on the flipped chairs), Dad on the flipped Big Chair with Mia, Grandma lying on a flipped couch |
| 36 Chair Flipper + the twitch | bakery, froom | t19_bakery | **"CHAIR FLIPPER" badge** (props, PIL), Mia standing on an upside-down stool reaching a shelf, the stool twitch (rig) |
| 37 which way is it up? | the square at sunrise, fsun | town19 | Daniel to the lens; cut to black + 1 s SCRAPE (audio) |

## 3. THE CHAIR RIG CONTRACT (for the chairs part; all pure functions of story time)

Every t19 chair GLB: **Frame** + **Lid** (+ extras). The rig `SET.chair19(kind, id)` -> an object with `pose({ p, yaw, t, ... })`:
- `lid` 0..1 (0 shut, 1 = 70 deg open: `Lid.rotation.x = -1.22 * lid`), the hinge is the cushion's TOP-BACK edge (never into the
  back). `gulp(t0)`: open 0.2 s before, snap shut in 0.15 s at t0, whole-chair squash (scale y 0.9 / xz 1.06 for 0.12 s, damped).
- `burp(t0)`: lid pops 8 deg and back in 0.25 s (+ a puff `SET.billboards`).
- `creep({ a, b, u })`: translate along a -> b (1-3 studs per cut), a side-to-side rock about the feet (2-3 deg, 3 Hz) + a tiny
  hop of the legs; yaw turns toward the target (the most tired character). SCRAPE SFX under every creep (sound part).
- `flip(t0, dur)`: Mia's two-handed spin: rotation about the chair's X by PI (+ the flipRest roll) over 0.45 s, lands on its rest
  pose; `limp`: legs / lid frozen, a 1 cm settle, no SCRAPE (a soft creak); `shiver(t0)`: when flipped back upright, a 0.4 s
  12 Hz shudder.
- `waddle({ path, u })`, `climb(...)` (onto the Big Chair's front foot + arm, tip forward, empty, climb down): chairs part.
- the BIG CHAIR: `snore(t)` (Lid scale-y 1 + 0.03 sin), `eyes(k)` (EyeL / EyeR pop 0 .. 0.28 along their local +Z + a glint sprite),
  `lean(k)` (rotate about the front-feet axis (x 105.75 world-local) up to 0.6 rad + slide 1.5 m forward so the open mouth is
  over the trap), `tip(u)` (180 deg about the front-feet axis... no: about its centre line along Z, so it lands on its back on the
  cobbles; THOOM at u = 1), `cough(t0)` (Lid flaps 'open downward' 3 x).
- GULP RULE on screen: the butt touches the cushion -> lid snaps -> the person is hidden that frame -> ONE SHOE (sneaker / boot)
  drops out of the seam onto the floor (props pose, a pure arc). People are inside a chair ONLY on the GULP frame.

## 4. Sets still to build (sets part) + where

| set | where (world) | from |
|---|---|---|
| living room (+ red armchair) | `MAP.Living18` (300, 0, -400): call `rooms18(E, ST)` (it does NOT build street18) | rooms18 (LIB) |
| kitchen (tall table + 2 stools) | (330, 0, -400): COPY world18's kitchen block into `m19/world19.js` (do NOT call world18: it builds street18 at the same T0 as town19 unless SET.T18 exists, and its street dressing lands on #18 coordinates) | world18 kitchen (LIB code) |
| bathroom (+ lifting toilet seat) | (360, 0, -400): copy world18's bathroom block | t18_bathroom (LIB) |
| school hallway | (400, 0, -400) DONE (rooms19) | t18_hallway |
| bakery | (430, 0, -400) DONE (rooms19) | t19_bakery |
| standing-desk classroom | (460, 0, -400) NEW | bpy `t19_classroom` |
| bus interior | (500, 0, -400) NEW | bpy `t19_bus` (+ the bus seats chained down) |
| our house by night / sunrise | town19 (fnight / fsun) | the engine's window glow |

## 5. Characters (cast part)

| who | base | #19 dressing (NEW) |
|---|---|---|
| Daniel | av2_daniel (glasses on EVERY face, blue hoodie; hair black: checked under day / night / sunrise in setup and here: stills 3 / 7 read black) | jelly-leg wobble (11-12, 25), the eye reflection (26) |
| Mia | av2_sophie x 0.76 + #17 pigtails, yellow overalls | **big RED HAIR RIBBON** (0-9), loose hair after 9, the two-handed flip spin, knee buckle (25), grin + knuckle crack (29), **CHAIR FLIPPER badge** (36) |
| Dad | av2_dad (plaid + beard) | **yellow hard hat** (or brown cap) + **work boots** + 2 grocery bags (15), sway, asleep standing (5), crumbs + lint + Mia's ribbon on his head (33) |
| Mom | av2_mom | flips the kitchen stool back (7) |
| teacher / baker / bus driver / Grandma | extras (cast15 baker, cast18 gma, s16hug crowd) | sweater vest; apron + chef hat; driver standing; Grandma asleep on a broom, lying on a flipped couch |
| townsfolk | VILLAGERS v0..v35, TOWN t1-t6, s16hug + s18 crowd | pajamas + nightcaps + slippers (31), the 1925 marching band (33), the 1987 mailman (33) |

## 6. THE WORLD (world part, 2026-12-25)

Code `web/story/m19/world19.js` `world19(E, ST)` (called by sets.js build() right after fog17; it builds town19 + rooms19 if not yet
built), models `src/models/t19_world.py` -> `assets/t19_toilet / t19_tall_table / t19_classroom / t19_standing_desk / t19_bus /
t19_dogbed.glb`; proof `TEST=world19` (`web/test/world19.js`, views 0..22), stills
`/tmp/claude-0/s/949951425115/scratchpad/s19chair/world/final/` (contact.jpg), clips `.../world/clip_bus.mp4`, `clip_dust.mp4`.
The full API (every MAP spot + SET helper) is the header of world19.js. In short:
- LIVING ROOM `MAP.Living19` (300, 0, -400) = MAP.Living18: gd_living_room, couch, coffee table, rug, lamps, TV (off), THE DOG'S SPOT
  (`t19_dogbed` + the dog standing in it), `MAP.LivArm19` (+ `LivArmYaw19`) the red armchair's spot on the rug, `LivMan19`, `LivDoor19`
  (the front door, right wall), `LivMia19`, `LivDog19`. Night: look `fnightin` (sets.js LOOKS) + `SET.night19in(1)`.
- KITCHEN `MAP.Kitchen19` (330, 0, -400): world18's kitchen block + `t19_tall_table` (top 1.42 = R6 chest height) at `MAP.KTable19`;
  places `KDad19 / KDan19 / KMom19 / KMia19` (feet) + `K*Plate19` (plates); `SET.potato19(k)` 0 mound .. 1 SPLAT (square face print);
  stool spots `KStoolA19 / KStoolB19`, `KGma19` (by the fridge), `KDoor19` (hall door: Mom, line 7).
- BATHROOM `MAP.Bath19` (360, 0, -400): t18_bathroom + real mirror + `t19_toilet` (Seat / Lid hinged): `SET.toilet19({ lid, seat, t, chatter })`;
  `BathSink19`, `BathDoor19`, `BathToilet19`.
- CLASSROOM `MAP.Class19` (460, 0, -400): `t19_classroom` (board -Z, windows +X, the door -X with a clear window onto a hallway stub, THE
  CLASS PHOTO on the -X wall, teacher's standing desk) + 20 `t19_standing_desk` (top 1.2-1.28); `SET.classDesks19[k] = { p, kid }`,
  `ClassTeacher19`, `ClassDoorOut19` (a chair creeps there, seen through the door window), `ClassDoorIn19`, `ClassPhotoCam19`,
  `ClassLineup19`, `ClassPhoto19`; `SET.classFront19(vis)` hides the front wall (cubbies) for the lens.
- BUS `MAP.Bus19` (500, 0, -400): `t19_bus` (seats chained to the floor + padlocks, straps, the wheel); `SET.bus19({ t })` scrolls the
  street past the windows; `BusDriver19` (standing), `BusAisle19[0..3]`, `BusWheel19`.
- TOWN: `SET.windows19(u)` windows light up house by house (call after look()); `SET.dust19(p, t0, t, o)` THOOM dust cloud, `SET.puff19`
  small puff (both billboard layers, pure in t).

## CHAIRS RIG (chairs part, as built)
- Models: `src/models/t19_chairs.py` (all small chairs + `t19_gulp_shoe` / `t19_gulp_boot`), `src/models/t19_bigchair.py`
  (`t19_bigchair.glb`, also copied to `t19_big_chair.glb` = what town19 places as SET.bigChair19). Every chair = 'Frame' + 'Lid'
  (origin = hinge; `lid.rotation.x = -angle`, 70 deg wide). Big Chair nodes: Frame, Lid, EyeL/EyeR, SeamShoe, SeamBoot, Trumpet,
  Mailbag, Hoard.
- Rig: `web/story/m19/chairs19.js` -> `chairs19(E, ST)` makes SET.chairs19 (full API in its header). NOT YET CALLED by sets.js:
  the sets part adds `import { chairs19 } from './m19/chairs19.js'` and `chairs19(E, ST)` right after `world19(E, ST)`.
- Proof: `TEST=chairs19` (web/test/chairs19.js): stills 2-15 (turnarounds, flipped rests, Big Chair eyes / lean / tip / cough /
  climb / lump, the swing), clips lines 0-1 (creep + GULP + shoe), 23-24 (the circle), 31-32 (tip + cough-up), keyed to the words.
- The tip turns the Big Chair over its left arm about its own centre line (it stays on its spot), lowest point on the cobbles;
  THOOM = tipT(t, W(31,'Grab'), W(32,'THOOM')). Upside-down rest: mouth ~2.5 m up, the seat opening facing down / west.
