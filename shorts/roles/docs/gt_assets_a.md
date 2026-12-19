# gt_assets_a: THE WALL + GATE, guard booth, the poor side (video #4 "The Golden Ticket")

Script: `src/models/gt_sets_a.py` (Blender 5 bpy, run `python3 src/models/gt_sets_a.py [gate seg booth lane heap peel home]`,
no args = all; lane ~1.5 min, heap ~3-4 min). GLBs in `assets/` (= `lake/assets`). Kit style = `kit_street` / `houses` /
`hollow_props` (chunky boxes, numpy textures packed into the GLB, no external texture files).

**Axes.** Every number below is in **three.js** coordinates (Y up, +Z toward the default viewer) unless marked "Blender".
Blender (x, y, z) -> three (x, z, -y). Front of every asset = three +Z. Origin = ground centre unless stated.

**Scale (checked in previews against `rbx/av2_daniel` at AV_SCALE 0.407 x 0.94 = 2.14 tall).** Kid ~1.6-1.9, adult ~2.5.
The wall is 28 tall = 13 Daniels; the gate opening is 15 tall = 7 Daniels; a Daniel on the walkway is a speck from the ground.

**Glow materials** (picked up by `GLOWS` / `setWindows` in scene.js): `Window` (shack, booth and house windows: warm at night),
`LampGlass` (floodlight faces, tunnel ceiling strips, lane bulbs, booth beacon, kitchen bulb). Everything else is lit only.
Daniel's hoodie stays the most saturated thing: the concrete is neutral grey, the mud grey-brown, laundry is faded pastels,
the gold (crest, railing caps) is the only strong colour and it is the rich side's.

---

## 1. `gt_wall_gate`: the gate section (60 wide, x -30..30), ~25k tris

| what | where (three) |
|---|---|
| wall core | x -30..30, poor face at **z = +3.5**, rich face at **z = -3.5**, height 27.4 + coping |
| walkway (top) | **y = 28**, between railings at z = +-3.85 (walk/stand at z in -3.3..+3.3); paver texture |
| poor-side railing | z = +3.85, h 1.15, gold cap, spikes leaning out; razor-wire coil outside it at z ~ +4.5, y 28.1 |
| rich-side railing | z = -3.85 |
| gate opening | x -6..6, y 0..15, tunnel z -3.5..+3.5 (ceiling y 15, 3 `LampGlass` strips) |
| jamb towers | x +-6..+-9, protrude to z = +5.3; yellow/black hazard paint y 0..2.6 |
| lintel band + rivets | y 15..16.4, z ~ +3.9 |
| gold sun crest | centre **`CrestCentre`** (0, 20.8, 4.0); radius ~3.6 with rays; a smaller one on the rich face |
| road | asphalt x -5.5..5.5, z -13..+17 (through the gate), stop line at z = +7.5, edge lines |
| rich face | cream ashlar blocks, gold band at y ~25.6, plinth |
| poor face | grey poured-concrete panels (seams, tie holes, drip stains under the coping, mud splash at the base), stepped buttresses at x = +-15, +-25 |

**Gate pivots** (the leaves swing INTO the tunnel, toward the rich side; at ~1.45 they lie against the tunnel walls):
- `GateL` at (-5.5, 0, +2.75): child mesh `GateLeafL` (5.5 wide, 15 tall, 0.45 thick). **Open: `GateL.rotation.y = +a`**
- `GateR` at (+5.5, 0, +2.75): child `GateLeafR`. **Open: `GateR.rotation.y = -a`**
- a = 0 closed, 0.5 "cracked open for the truck", 1.35-1.45 wide open (verified in renders). Each leaf carries half of a gold disc
  at the meeting edge, so the crest visibly splits when it opens. Ribs + rivets + 3 hinge barrels per leaf.

**Empties:**
- `Flood_0..3` (light position, on the lamp glass) and `FloodAim_0..3` (ground point it aims at): 0/1 = the two big lamps over the
  gate (x -4.5 / 4.5, aim z = +20), 2/3 = wall lamps at x -20 / 20 (aim z = +18). Use them for SpotLights at night.
- `BoothSpot` (-9.4, 0, +9.5): put `gt_guard_booth` here with rotation 0; its boom then spans the road (x -7.2 .. +5.3).
- `GateCentre` (0, 0, +4.5): ground point just in front of the closed gate. `WalkwayCentre` (0, 28, 0).

## 2. `gt_wall_seg`: straight wall, 40 wide (x -20..20), ~12k tris
Same section (faces, walkway, railings, razor wire, buttresses at x = -15, -5, 5, 15). One floodlight `Flood_0`/`FloodAim_0` at x = 0.
**Tiling:** place copies at x = +-50, +-90, +-130 ... next to the gate section (buttress rhythm stays 10). Same z as the gate.
For the far "wall to the horizon" shots, chain 6-10 segments each side; the floods give a row of lights at night.

## 3. `gt_guard_booth`: guard booth + boom barrier, ~0.8k tris
Booth 2.6 x 2.2, roof y ~3.2, glass band on the front and left (`Window`), desk + monitor (`Screen`) + stool inside, beacon
(`LampGlass`) and a camera on the roof, hazard-striped base.
- `GuardSpot` (0.2, 0.25, -0.1): where the guard stands/sits inside.
- `BoothDoor` (hinge, right side x = 1.3, z = +0.55): child `BoothDoorLeaf`. `BoothDoor.rotation.y = -a` swings it open outward.
- `Boom` (2.2, 1.15, 0): child `BoomArm` (12.5 long along +X, red/white). **Lift: `Boom.rotation.z = +a`** (0 down, 1.2-1.4 up; verified).
  `BoomRest` (fork post at x = 14.9) and `BoomPost` are static.

## 4. `gt_poor_lane`: the poor side, ~28k tris
A muddy lane along Z with cramped shacks on both sides, a second row behind, and the open end facing the wall.
- Lane: x -4..4 (house fronts at x = +-4), runs from **z = +32 (`LaneStart`) to z = -18 (`LaneEnd`)**; mud with tyre ruts, 11 dark
  `Puddle` patches (rough 0.04: they catch reflections), dirt ground 60 x 70 around it.
- **Recommended placement of the wall:** gate section at lane-local (0, 0, -45) (the gate is centred on the lane axis, its poor
  face 23.5 beyond the lane end), wall segments at x = +-50. Looking down the lane from z ~ +30 at eye height, the wall fills the top
  of the frame behind the laundry (see preview `lane.png`).
- Shacks: mismatched walls (corrugated tin, old planks, cracked plaster with bare-brick patches, cinder block), rusty mono-pitch tin
  roofs with tyres/rocks on them, small `Window`s (some boarded, some with a cloth), plank or curtain doors, pallet steps, barrels,
  crates, plastic chairs, gas bottles, tarp awnings, stove pipes; ~40% have a small upper room.
- Utility poles every 9 along the lane edge with sagging wires and drop wires; **`LaneLamp_0..2`** = bare bulbs (`LampGlass`) at
  y 4.95 for warm night pools (positions = the empties).
- **Laundry:** 4 lines across the lane at z ~ +22.5, +12, +3, -6, height y 4.3-4.7 (above a kid and an adult), each tied to a pole.
  **Garments are separate meshes `Cloth_0..18` (19) with the origin ON the line:** swing them with `rotation.x` (small sine,
  0.05-0.15 rad, per-item phase) for wind; shirts, pants, sheets, towels, a small dress; faded colours.
- **Daniel and Mia's house `HomeShack`** (right side, x ~ 6.7, z ~ -8.3, the shack nearest the wall, faces -X onto the lane): mint
  cracked plaster, potted plant + little flowers, a bench by the door.
  - `HomeDoor` hinge pivot (child `HomeDoorLeaf`); its rest `rotation.y` is -pi/2; **add +a to open it inward**.
  - `HomeFront` = ground point 1.5 in front of the door (for the "leaves the house at night" shot).
  - `HomeWindowOut` = outside of the side window that faces the wall/gate (-Z). This is the window of `gt_home_int`.

## 5. `gt_trash_heap`: the dump where the truck tips the kids out, ~60k tris (2.5 MB; peels use a low LOD)
Garbage mound ~22 x 16, 5 tall, dirt pad 34 x 26: ~95 bin bags (mostly black / dark green / dark grey), cardboard boxes, tyres, tin
cans, bottles, planks, a striped mattress, a white fridge half buried, a broken chair, ~25 banana peels on the mound and **a soft
landing pile carpeted with ~75 banana peels** in the front-right.
- **`LandSpot` (3.5, ~1.7, +4.5)** and `LandSpot2` (4.6, ~1.5, +5.2): where Daniel and Mia land / sit up covered in peels.
- **`DumpSpot` (11.5, 0, +4.5):** the truck's tail point; the truck stands with its tail toward -X (side-on to a camera at +Z),
  tips, and the kids slide down onto the landing pile.
- `HeapTop` (0, 5, 0).
Note: `gt_garbage_pile` / `gt_garbage_bag` / `gt_peel` from the other props scripts are separate; this heap is self-contained.

## 6. `gt_banana_peel`: one peel (~0.3 x 0.3 at scale 1; use 1.5-2 for readability), ~0.9k tris
`BananaPeel`: stub + cup + 4 drooping petals (yellow outside, darker cream inside, brown tips). For a peel on a head / falling peels.

## 7. `gt_home_int`: Daniel and Mia's kitchen, ~3.4k tris
Room x -3.8..3.8, z -2.8..+2.8, ceiling y 3.4 (low, cramped). Separate wall meshes so the camera can drop the one it shoots through:
`WallFront` (z = +2.9, toward the default camera), `WallBack` (z = -2.9), `WallLeft` (x = -3.9, has the door), `WallRight`,
`Floor`, `Ceiling` (tin, two beams).
- **Back-wall window that sees the gate:** opening x 0.2..2.0, y 1.2..2.5, **no glass** (put the wall/gate or a backdrop
  behind it). `WindowView` (1.1, 1.85, -3.2) = just outside it; `WindowInside` (1.1, 0, -2.0) = floor point where Daniel stands to
  look out. A jar with a flower on the sill. **`Curtain`** = separate mesh, origin on its string (left half of the window): sway with
  `rotation.x`, or slide it on x to "open" it.
- `Door` hinge pivot (-3.82, 0, +1.65), child `DoorLeaf`; **`Door.rotation.y = -a` swings it into the room**. A dark pane behind
  the opening stands in for the night outside.
- `KitchenTable` centre (-0.7, top y 1.05, -0.5): checked cloth, tin plates, cups, bread, jar with wildflowers, folded-paper shim
  under one leg. Bare bulb `Bulb` (empty at (-0.7, 2.37, -0.5)) on a cord (`BulbCord`, `LampGlass`): put a warm PointLight here.
- Chairs are separate (push/pull/fall): `Chair_0` front (seat y 0.72, at (-1.1, 0, +0.45), back toward +Z), `Chair_1` behind the
  table (-0.35, 0, -1.5) facing +Z, `Chair_2` backless stool at the left end. Empties `SeatFront`, `SeatBack` = their ground points.
- `Counter` along the right wall: curtain-front cabinet, enamel basin + bucket, two-burner stove with a kettle, shelf with jars/cans,
  hooks with pans.
- `MiaCot` back-left corner (`CotSpot` (-3.25, 0.75, -1.6)): pillow, purple check blanket, teddy bear. `Drawings` = two crayon
  drawings taped on the left wall (a sun and a house with two kids; the grey wall with a gate and a sun): no text.
- `Misc`: bucket, broom, a grey coat on a nail by the door.

---

## Previews (scratch, temporary)
`/tmp/claude-0/s/949951425115/scratchpad/pv/`: `gate.png` (closed, day), `gate2.png` (open, from the rich side, walkway close-up),
`gate3.png` (night with the floods), `booth.png`, `lane.png`, `heap.png`, `home.png`. Portable Playwright previewer
`pv.js` + `pv.html` (serves files through `page.route`, no ports; config JSON = items, views, `set` [[node, 'y'|'z'|'visible', v]],
`night`, `floods`).
