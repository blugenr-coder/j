# Dad's New Boat (video #5): sets

Builder: `src/models/bt_sets.py` (kit_v3, Blender 5 bpy). Run `python3 src/models/bt_sets.py [dock town mouth shed trawler skiff kitchen bedroom seabed shape shadow flat]`.
Every GLB below was exported through the kit_v3 gate (`model_qa_geo.py --gate`) and then `node src/model_qa.js --gate --look`: **all 12 PASS**. I looked at every turntable sheet (`build/qa/<name>_sheet.jpg`) and at close views of the kitchen, the bedroom and the town street. The gate wrote `assets/<name>.qa.json` for each one.

Axes are three.js: Y is up, the front of a model faces +Z, and `ry` is a rotation about Y. **Sea level is y = 0 in every outdoor set.** Anything under the water (piles, quay walls, rocks, hull bottoms) goes down to the seabed at y = -10.2, so you can't see "floating" bottoms through the water. 1 u = 1 three unit, and the avatar is H = 2.28 u tall.

## 1. World frames (proposal: place every outdoor set at these positions with ry 0)

| GLB | world pos | what |
|---|---|---|
| bt_town | (0, 0, 0) | quay + street + 3 rows of houses on terraces + headlands + hills |
| bt_dock | (0, 0, 0) | the pier runs out from the quay edge to z = +40 |
| bt_boat_shed | (40, 0, 0) | fills the town's gap at x 34..46 (empty `ShedLot` in the town) |
| bt_harbor_mouth | (0, 0, 95) | breakwaters + lighthouse + black rocks; the arms run back to world z ≈ 27 |
| bt_seabed | (0, 0, 0) | sand at y -10.2, x ±260, z -10..260 |
| bt_kitchen | (-1600, 0, 0) | interior, far from the harbor |
| bt_bedroom | (-1700, 0, 0) | interior, far from the harbor |
| bt_sea_flat | (0, 0, 0) | fallback sea quad, only if the engine water is not used |

Ground heights (world): street/cobbles 1.50, quay coping 1.53, dock deck **1.55**, shed floor 1.51, terrace 1 = 9.55, terrace 2 = 17.55, breakwater top 2.2 (at z 95). Kitchen and bedroom floors are at y 0.

## 2. bt_dock (45k tris, 11.8 x 17.4 x 40.4)
- Nodes: `Dock` (planks, beams, piles, bollards, cleats, 2 lamps, crates, barrels, ladder, life ring, MayorCrate), `FloatFoam` (foam rings at the piles, y 0), **`Bunting`** (group: 6 white poles at x ±4.6, z 11/24.2/37.5, plus coloured flags. Hide it before the ceremony is set up if needed).
- The deck spans x -5..5 and z -0.4..40, top y 1.55. The mayor's crate (podium) is at (0, ·, 35.5), 1.7 x 0.85 x 1.3.
- Empties: `DockRoot` (0,1.55,0) · `DockEnd` (0,1.55,40) · `MayorSpot` (0,2.4,35.5) ry π (stands on the crate, faces the crowd) · `DanielSpot` (0,1.55,31.6) · `CrowdMin` (-4.1,1.55,8) / `CrowdMax` (4.1,1.55,29), the crowd box · `EdgeSpot` (3.4,1.55,39.5) · `SplashSpot` (4.6,0,43.5) · `NewBoatMoor` (8,0,33), the waterline origin for the new boat · `MoorBollard` (4.3,2.25,28.5) and `MoorCleat` (4.68,1.79,34.6), rope ends · `BoardSpot` (4.5,1.55,33) ry π/2 · `FleetA` (-8.2,0,14) / `FleetB` (-8.2,0,27) ry π, fleet boats moored on the west side · `DadRunStart` (0,1.55,2.5) → `DadRunEnd` (3.9,1.55,37) · `LadderTop` (-4.6,1.55,36) ry -π/2 → `LadderWater` (-5.6,0,36).
- Night glow: `LampGlass` (2 lamps at (-4.35,·,3.4) and (4.35,·,18.2)).

## 3. bt_town (57k tris, 560 x 67 x 212)
- Nodes: `Town` (quay wall z -3..0, coping, cobble street to z -20.3, two cliff terraces with grass, paths, white fences, two stairways, headlands at x ±72..±112 running to z +30, flat hill backdrops at z -110/-150), `Houses` (row 1 fronts at z -12 on the street, row 2 at z -26 on T1, row 3 at z -46 on T2, white church with spire at x -32 on T2), `QuayDressing` (bollards at z -1.0, lamps at z -1.7 at x -62,-42,-24,8,27,56, crates, barrels, flower pots, benches, net piles).
- **Daniel's house**: row 1, centre x 20.4, 8 u wide, pale blue `Wall_9FC3D6`, navy roof `Roof_2D4B7A`, red door, flower boxes. Empties `DanielDoor` (18.8,1.75,-11.4) and `DanielWindow` (18.48,6.9,-11.9), the bedroom window seen from outside.
- Other empties: `DockJoin` (0,1.5,-1) · `ShedLot` (40,0,0) · `StreetW` (-60,1.5,-6) / `StreetE` (60,1.5,-6) · `StairBottom` (-50,1.5,-18.9) → `StairTop` (-35,9.55,-19) (ry π/2) · `Terrace1Walk` (0,9.6,-23.4) · `Terrace2Walk` (0,17.6,-43.4) · `QuayBoat_0..3` at (-34,0,3.3), (-20,0,3.3), (16,0,3.2), (58,0,3.3) ry π/2, berths for trawlers/skiffs along the quay · `AerialFocus` (0,6,-18), the look-at point for the establishing aerial.
- Recolour slots: house walls `Wall_<hex>`, roofs `Roof_<hex>`, doors `Door_<hex>`. Night glow: every house `Window` + `LampGlass` on the quay lamps and the church lamps.

## 4. bt_harbor_mouth (7k tris, 153 x 29 x 110), placed at (0,0,95)
- Nodes: `Breakwater` (two L-shaped breakwaters, cores x ±9..±73, z -3..3, top 2.2, with arms at x ±67..73 back to local z -68, parapets, lighthouse at local (12,2.2,0) with white/red bands and a `LampGlass` lantern, green beacon at (-12,2.2,0)), `Rocks` (about 200 dark RockA/B/C blocks along the breakwaters, plus black rock clusters A (-17,16), B (19,21) and C (-5,36) outside the gap), `FloatFoam` (foam strips at y 0.02).
- Empties (local): `MouthGap`/`SailGap` (0,0,0) · `SailIn` (0,0,-30) → `SailOut` (4,0,40) → `SailFar` (14,0,130) is the boat's sailing path out to sea · `WreckSpot` (-14.2,0.2,13) ry 0.6, where the boat hits the rocks · `LighthouseTop` (12,17.2,0) · `BreakwaterWalkE/W` (±40,2.2,-0.5).
- Night glow: `LampGlass` (lighthouse lantern). The green beacon is `BeaconGreen`, which does not glow.

## 5. bt_boat_shed (8.8k tris, 13.1 x 20.9 x 25.75), placed at (40,0,0)
- Nodes: `Shed` (concrete floor top 1.51, slipway ramp from the door down into the water to z 10.9, stone side jetties with copings and bollards, front pillars + header + gable, roof, tie beams, ridge beam, trestles + chocks = the boat cradle), **cut walls** `WallBack`, `WallLeft`, `WallRight` (red `ShedBoards`, side windows use `Window`), `WallFront` (pillars/header/gable), `ShedDressing` (workbench, tool board, paint cans, shelf with buoys, rope coil, hanging net, oars, blue drum, crate, hanging lamp), **`StepLadder`** (group, so it can be moved or hidden).
- Empties: `BoatCradle` (0,2.06,-6.5), the new boat's keel/origin when it sits in the shed · `DadPaint` (2.76,2.89,-6.5) ry -π/2, Dad standing on the ladder step facing the hull · `DanielArrive` (-5,1.53,2) ry π, outside the door looking in · `DanielInDoor` (-3.2,1.51,-1.2) · `ShedFront` (0,1.51,-0.6) · `SlipwayEnd` (0,-0.3,6) · `LampSpot` (0,6.97,-7).
- Night glow: `LampGlass` bulb + `Window`.

## 6. Fleet boats (moored / background traffic)
- **bt_boat_trawler** (2.4k tris, 4.07 x 7.65 x 9.04): red `Hull` (recolour slot) with a white `HullStripe`, dark `HullBottom`, `BoatDeck`, white wheelhouse, mast with a `LampGlass` masthead light, net drum, fish boxes, fenders. Origin at the waterline, bow +Z. Empties `Deck` (0,1,-2), `Helm` (0,1,0.8), `Bow` (0,1.45,4.5), `Stern` (0,1.05,-4.4), `MoorPoint` (1.6,1.5,3).
- **bt_boat_skiff** (3.9k tris, 2.25 x 4.7 x 6.31): blue `Hull` (recolour slot), outboard motor, mast with a furled sail, thwarts. Empties `Deck` (0,0.6,-0.2), `Seat` (0,0.78,-1.2), `Bow` (0,0.92,2.95), `Stern` (0,0.62,-2.7).
- Put them at `QuayBoat_*` (town), `FleetA/FleetB` (dock), and recolour `Hull` per instance (#C0392B / #2F6DB5 / #2E8B57 / #E3B23C) so the harbor reads as many boats. Add a slow bob (y ±0.06, roll ±1.5°).

## 7. bt_kitchen (interior, x ±5.5, z ±4.5, ceiling 5.4)
- Nodes: `Room` (floor and the day harbor diorama behind the window: quay, sea, two boats, breakwater with a red lighthouse, headland, sky panel + blocky clouds), **cut walls** `WallBack` (window x -2.9..-0.3, y 1.9..4.1, counter + sink under it), `WallLeft` (coat board + hooks, outside door), `WallRight` (hall door), `WallFront` (picture), `Ceiling` (beams + lamp), `Furniture` (table top y 1.02..1.14 with a red runner, 4 chairs, rugs, teal cabinets, black stove + red oven, jar shelf, cupboard), **`DadCoat`** (group: yellow raincoat + hat on the hook. Hide it when Dad has gone out), **`DoorOut`** (door pivot at (-5.45,0,2.9), with child `DoorOutLeaf`).
- Empties: `SeatDaniel` (0,0.7,-1.15) ry 0 (faces the camera side +Z) · `SeatDad` (1.95,0.7,0.3) ry -π/2 · `SeatMia` (-1.95,0.7,0.3) ry π/2 · `SeatMom` (0,0.7,1.75) ry π · `PlateSpot` (0,1.152,-0.2), the pancakes go here (table top 1.152) · `TableCentre` (0,1.152,0.3) · `StoveSpot` (-4.6,0,-2.9) ry π · `WindowSpot` (-1.6,0,-3.25) ry π (looking out at the harbor) · `CounterSpot` (-1,0,-3.35) ry π · `DoorSpot` (-4.7,0,2.1) ry π/2 · `CoatHook` (-5.2,3.4,-2.3) · `LampSpot` (0,3.94,0.3).
- Door: `DoorOut.rotation.y = -a` swings into the kitchen, `+a` swings outwards.
- Glow: `LampGlass` (ceiling lamp).

## 8. bt_bedroom (interior, x ±4.5, z ±4, ceiling 5), night
- Nodes: `Room` (floor and the night harbor diorama 6 u below the window: street, dock with 2 lamps, **the yellow new boat under the blue tarp**, a fleet boat, breakwater, lighthouse, headland, navy sky, `GlowMoon` disc, 48 `GlowStar`), **cut walls** `WallBack` (window x -0.9..1.1, y 1.5..3.8, curtains), `WallLeft`, `WallRight`, `WallFront`, `Ceiling`, `Furniture` (Daniel's bed at x -4.45..-2.25 against the back-left, Mia's bed at x 2.45..4.45, nightstand + `LampGlass` lamp, rug, bookshelf, toy boat, sea picture), **`Blanket`** (red, Daniel's) and **`BlanketMia`** (pink) as groups so they can be pulled back, **`Door`** (pivot at (4.6,0,3.14), child `DoorLeaf`), `Hall` (a stub corridor x 4.75..8.25 with a lamp).
- Empties: `BedDanielLie` (-3.35,1.16,-2) ry π, lying spot, head toward `PillowDaniel` (-3.35,1.32,-3.38) · `BedDanielEdge` (-2.2,0.75,-1.6) ry π/2, sitting on the edge · `BedMiaLie` (3.45,1.16,-2.3) ry π / `PillowMia` (3.45,1.32,-3.38) · `WindowSpot` (0.1,0,-3.15) ry π, looking out at the boat under the tarp · `DoorSpot` (3.6,0,2.4) ry -π/2 · `HallSpot` (6.6,0,2.4) ry -π/2 · `LampSpot` (-1.65,1.7,-3.55).
- Door: `Door.rotation.y = +a` opens into the room.

## 9. Sea pieces
- **bt_seabed** (1.9k tris): `Seabed` (sand slab, top y -10.2, x ±260, z -10..260, with 36 rocks and 40 kelp clusters). Empty `SeabedCentre` (0,-10.2,60).
- **bt_sea_shape** (6.4k tris, 31 x 7.2 x 55): group **`Beast`** (dark smooth `Beast` #141C2E: body, head, tail, fins, flukes, back ridge cones), head toward +Z. Empties `Mouth` (0,0.3,21.5) and `Centre`. Keep it at y ≈ -1.5..-3 under the water so only a dark mass shows. Lift it to y ≈ -0.3 for a back-ridge breach.
- **bt_sea_shadow** (480 tris, 25 x 49): one double-sided `CardShadow` mesh (5 stacked silhouettes, BLEND alpha 0.2, #060C14). Lay it at y ≈ 0.03 on the water over the shape and move it with the shape: it is the "huge shape moving under the surface".
- **bt_sea_flat**: one quad `SeaFlat` #2E4A5C at y 0 (x ±400, z -60..700). Use it only if the engine water can't be stretched over the harbor.

## 10. Integration requests (coordinator: scene.js / story)
1. **Water**: `makeWater()` is a 16-u-radius lake Reflector centred on LAKE (0,0,-22), and it is never added to the scene. For the harbor, add it with its centre at about (0,0,80), scaled to a radius of about 260 (set `uRadius`/`uCenter` to match so the shore foam ring sits outside the frame), at y 0. Colours: day #2E4A5C, night #0A1522. Use `bt_sea_flat` as an opaque fallback under or instead of it.
2. **CardShadow**: `depthWrite = false`, `renderOrder = 2`, and keep it double-sided. It must draw after the water.
3. **Cut walls**: register `WallFront/WallBack/WallLeft/WallRight/Ceiling` of bt_kitchen and bt_bedroom, and `WallBack/WallLeft/WallRight/WallFront` of bt_boat_shed, in WALLS for interior shots.
4. **Glow**: `GLOWS` only matches `Window`/`LampGlass`/`Glow`. Please also match `/^Glow/` so `GlowMoon` and `GlowStar` in the bedroom window light up at night. Without that change they render as plain pale materials. LAMP_FX halos for the dock and quay `LampGlass` lamps are optional.
5. **Hide/show groups**: `Bunting` (dock), `DadCoat` (kitchen), `StepLadder` (shed), `Blanket`/`BlanketMia` (bedroom), and `Beast` (sea shape).
6. **Moor/boat spots**: the new boat sits at `NewBoatMoor` (dock) or `BoatCradle` (shed). It sails `SailIn → SailGap → SailOut → SailFar` (harbor mouth, +95 z) and hits the rocks at `WreckSpot`. Fleet boats go at `QuayBoat_0..3` and `FleetA/B`.
7. Interiors are self-contained (their dioramas fill the windows). Put them far from the harbor (x ≈ -1600/-1700) so the outdoor sets never show up in interior shots.

All files: `/home/user/j/shorts/boat/src/models/bt_sets.py`, `/home/user/j/shorts/boat/assets/bt_{dock,town,harbor_mouth,boat_shed,boat_trawler,boat_skiff,kitchen,bedroom,seabed,sea_shape,sea_shadow,sea_flat}.glb` (+ `.qa.json`), sheets in `/home/user/j/shorts/boat/build/qa/`. No commits, no pushes, and no coordinator-owned files edited.
