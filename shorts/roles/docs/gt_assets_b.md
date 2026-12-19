# gt assets B: the rich side and the hospital (video #4 "The Golden Ticket")

Script: `src/models/gt_sets_b.py`. Run `python3 src/models/gt_sets_b.py [street house fountain playground hospital lobby hall room ext]`
(no args = all; about 3 s). GLBs go to `assets/` (the lake/assets symlink); readable textures go to `textures/gt_*`.
Preview: `node web/lab/gtsetsb/run.js <shots.json> <outdir> 270 480`. It is portable (`page.route`, no port). The shot specs and
contact sheets are in `build/gt_sets_b_preview/` (`sheet*.png`, `shots*.py`), and each spec composes the sets with `av2_daniel` at 0.407 for scale.

**All coordinates below are three.js** (x right, y up, +z towards the default camera). Blender (X, Y, Z) maps to three (X, Z, -Y).
Every model's front faces +z. Origin = the ground centre.
**Scale:** Daniel (av2_daniel × 0.407) is 2.28 tall, an adult is about 2.5, and Mia is about 1.85. Doors are 2.7 high. The hospital is 28 high.
**Colour:** whites, creams, pale greys, low-saturation lawns, and gold only on roofs, lamps and trim. No set material is blue or
saturated, so Daniel's hoodie stays the most saturated thing in the frame (checked in the previews). The exceptions are small accents: the red extinguisher, red alarm lamps and the green exit block.
**Night glow (scene.js `GLOWS`):** the materials `Window`, `LampGlass` and `Glow` light up with `setWindows`. No other material name
contains "glass" or "neon". The door window is `DoorPane` and the shards are `ShardPane`, so neither glows.
**No text anywhere** except the bed sign (shotlist rule): the hospital sign is a gold heart with a heartbeat line, the monitor shows only a line, and the door plates are blank.

| GLB | size (x × y × z) | tris |
|---|---|---|
| gt_rich_street | 80 × 4.2 × 52 (z -40..12) | 9.4k |
| gt_rich_house_a / _b | 15.3 × 12.1 × 14 / 27.3 × 13.1 × 15 | 1.1k / 2.1k |
| gt_fountain | 6.4 × 4.75 × 6.4 | 2.3k |
| gt_playground | 9.8 × 3.3 × 6.7 | 0.7k |
| gt_hospital | 72 × 31 × 78 (building 48 × 28 × 22) | 8.3k |
| gt_hosp_lobby | 16.4 × 4.75 × 12.4 | 1.5k |
| gt_hosp_hall | 28.4 × 3.75 × 4.8 | 2.5k |
| gt_hosp_room | 9.4 × 3.75 × 8.7 | 3.4k |
| gt_extinguisher | 0.26 × 0.65 × 0.37 | 0.6k |

---

## 1. gt_rich_street: the rich-side block (one GLB, the other rich pieces placed on its empties)
- **Road** along X at z = 0, 8 wide, top y = 0.05, with white centre dashes. **Kerbs** at z = ±4.175 (top 0.2). **Sidewalks** (cream pavers) run over
  |z| 4.35..7.25 (top 0.2). **Lawns** have 2.5-wide mowing stripes (`LawnA`/`LawnB`, top 0.16): a front strip over z 7.25..12 with a low hedge at z = 11.6,
  and the back field over z -7.25..-40 with a 2.6-tall hedge at z = -39.4. A low box hedge runs at z = -7.65, with gaps at the three walks.
- **Joggers' path:** a terracotta track 2.2 wide with a white centre line, top y = 0.2, following `z = -(10 + 1.4·sin(x/7))` for x -40..40.
  The empties `Jog_00..Jog_20` are path points every 4 units of x (from -40). Use them directly as a `walkPath` list:
  `[[p.x, p.z], ...]`. The truck/follow camera runs alongside it on the lawn.
- **Gold lamps** (`GoldLamps`, glass `LampGlass`) stand every 12 units (x -36..36) on both sidewalks at z = ±6.9. The empties `LampTop_k` sit at the lamp heads.
- **Sprinklers** (the sound source for the sprinkler hiss): pivots `Sprinkler_0..7` at y 0.3, at (-33,-14) (-22,-15) (-4,-14) (4,-14) (22,-15) (28,-13)
  (-20, 9.6) (8, 9.6). Each has a head and a white jet arc (`SprinklerSpray_k`, material `Spray`, translucent) along its local +x, landing
  about 3.6 out. **Spin `Sprinkler_k.rotation.y`** (an impulse sweep: ±1.2 rad back and forth, or a full turn).
- `Benches` (white, gold legs) face the path at x -20, 6, 20.
- **Empties to place the other pieces on:** `HouseLot_0..2` (-26 / 0 / 26, 0.16, -26). Put house_a on 0 and 2 and house_b on 1, or mix them.
  `FountainSpot_0/1` (±13, 0.18, -16.5). `PlaygroundSpot` (35, 0.16, -16).
```js
const st = place('gt_rich_street', v3(0, 0, 0)); const at = n => st.getObjectByName(n).getWorldPosition(v3(0, 0, 0));
place('gt_rich_house_a', at('HouseLot_0')); place('gt_rich_house_b', at('HouseLot_1')); place('gt_rich_house_a', at('HouseLot_2'));
place('gt_fountain', at('FountainSpot_0')); place('gt_fountain', at('FountainSpot_1')); place('gt_playground', at('PlaygroundSpot'));
```
- Shot notes: the line 4/14/108 truck shots run along the path at z ≈ -10, with the houses and sprinklers behind. The gold car (`gt_gold_car`) drives the
  road at z = 0. The "empty park" crane goes over the playground at x 35.

## 2. gt_rich_house_a / gt_rich_house_b: the mansions
- White walls, a **gold hip roof** (`GoldRoof`, eaves `Gold`), grey shutters, `Window` panes (warm at night), a white portico with four columns and a gold
  pediment, and three stone steps. Variant a is a 14 × 10 block, 12.1 tall. Variant b is a 12 × 11 centre (13.1 tall) plus two 7 × 8 wings with gold roofs.
- Pivot **`Door`** sits on the hinge at the left jamb: a (-0.95, 0.5, 5.16), b (-0.95, 0.5, 5.66). The leaf (`DoorMesh`, gold, 1.9 × 3.0) extends +x.
  `rotation.y = +1.2` opens it inward, a negative value opens it outward.

## 3. gt_fountain
- A three-tier white stone fountain (`FountainStone`) with a gold finial. Its basin has radius 3.2 and a rim at 0.8. `FountainWater` holds the three translucent discs (pool y 0.62,
  bowl 2.19, top 3.26). `Spray` holds the falling sheets off both bowls plus the top jet (translucent `Spray`). You can animate it by scaling `Spray`
  slightly (y 0.97-1.03) or by adding particles at `Jet_0` (0, 4.7, 0). `Pool` (0, 0.62, 0) is the water level.

## 4. gt_playground: EMPTY
- Smooth, untouched sand (no footprints), a wooden border, a swing set (yellow, two swings), a slide (coral) and one bucket left in the sand.
- Pivots **`Swing_0`** (-2.8, 3.12, 0.8) and **`Swing_1`** (-1.2, 3.12, 0.8) sit on the top bar, with the seats hanging 2.48 below (seat y ≈ 0.64).
  **Sway with `rotation.x`** (±0.25, about 1.6 s per cycle) for "one empty swing still SWAYS". The slide platform top is at about (1.6, 1.66, -0.6).

## 5. gt_hospital: the giant white hospital and its grounds
**Building:** x ±24, z ±11 (front face at z = +11, back face at z = -11), 28 tall (with rooftop plant up to 31). It has 7 floors of grey bands and 2 × 2.4 windows
(15 columns front and back, 7 on each side). About 45% of the panes are `Window` (they glow warm at night); the rest are `HospPane` (grey-blue, never lit).
A big **3D gold heart** is mounted over the entrance at y ≈ 13 (with no text), and below it `HospitalSign` (a dark panel with a gold heart and a heartbeat line) at y 8.6.
There is a white entrance canopy (y 4.3-4.85) on two columns.

**Front (the car arrives, lines 61-62):**
- The raised **plaza** (pavers) has its top at **y = 1.0**, over z 11..20. **Four white steps** run over z 20..22.2 down to the **drop-off drive** (asphalt, top 0.05,
  z 22.2..30.2), with a kerb at z 30.3 and striped lawn beyond to z 42.
- `CarStop` (0, 0.05, 24.8) is where the gold car stops (in the preview the car sits along x there, parked in front of the steps). `StepsBottom` (0, 0.05, 22.6) and
  `StepsTop` (0, 1.0, 20) mark the steps for Mia's walk-up: about 4 steps of 0.25 each, so a walk with a y ramp works. `FrontDoorSpot` (0, 1.0, 12) is at the glass doors.
- **`LobbyDoor_0` / `LobbyDoor_1`** (∓1.0, 1.0, 11.25) are the sliding glass leaves (2 wide each, centred on the pivot). To open them, slide
  `LobbyDoor_0.position.x -= 2` and `LobbyDoor_1.position.x += 2`.
- For the line 62 big pull (`mv: 'scale'`): kid = `StepsBottom`, top = (0, 28, 11).

**Back (the escape, lines 93-95, real blue night):**
- The **service yard** (asphalt with parking lines) runs over z -11..-35 and x ±36, closed by a low white wall at z = -35.2 (2.2 tall).
- **Loading dock:** a concrete platform over x 6..20, z -11..-15, **top y = 1.3** (the `gt_trash_truck` bed is at 1.2, so it lines up). It has a yellow edge
  stripe, four rubber bumpers, concrete steps down on its -x side with a yellow rail, and a white canopy at y 6.2.
  `DockEdge` (13, 1.3, -14.9) is the lip.
- **`DockDoor_0` / `DockDoor_1`** (10 / 16, 5.1, -11.12) are roll-up doors whose pivots sit at the TOP of the opening; the slats hang 3.8 down.
  To roll one up, animate `scale.y` from 1 to 0.05.
- **`BackDoor`** (-3.15, 0.2, -11.2) is the staff door at ground level. The leaf (1.7 × 2.8, small dark window, push bar) extends -x from the hinge.
  **`rotation.y` NEGATIVE swings it OUT into the yard**, so "BURST out the back door" is a 0.15 s snap to -1.4. A step, a small canopy and a
  wall lamp (`LampGlass`) sit above it.
- `BackDoorSpot` (-4, 0.2, -12.2) is just outside the door. `TrashCanSpot_0..2` (-6.6 / -7.7 / -8.8, 0.05, -11.7) hold `st_trashcan` against the back wall.
  `TruckSpot` (13, 0.05, -20) is where the truck stands behind the dock. `YardExit` (-30, 0.05, -23) is where the truck leaves towards the gate (run the truck
  from TruckSpot to YardExit; the kids sprint alongside on the asphalt).

## 6. gt_hosp_lobby: the white lobby (lines 63-65)
- The room spans x ±8, z ±6, and is 4.6 high. It has big pale tiles with a round gold inlay (r 2.6, centred at z 0.5), a mint wainscot and ceiling panels (`Glow`).
- **Front wall** `WallFront` (z = +6) is a `Window` glass wall with mullions and the sliding doors **`LobbyDoor_0/1`** (∓1, 0, 6.05), which slide
  apart by ±2 in x. It matches the exterior doors, so a cut from outside to inside lines up. Hide `WallFront` for shots from the front.
- **Back wall** `WallBack` (z = -6) has a gold heart relief and the reception `Desk` (white, gold top band at y 1.29, centred at x -1, z -3.6). The
  **opening to the hallway** sits at x 4.6..6.8 and is 2.8 high (`HallEntry` (5.7, 0, -5.5)). `NurseDeskSpot` (-1, 0, -4.6) is behind the desk.
- **Chairs:** five mint chairs along the left wall face +x. `ChairSeat_0..4` sit at (-7.1, 0.67, 3.6 / 2.45 / 1.3 / 0.15 / -1.0),
  and **`MiaChairSeat`** = chair 1 (-7.1, 0.67, 2.45). For "Mia SLUMPS sideways asleep", chair 0 is free on her left. The juice box drops to
  y = 0 on the tiles. Use the props agent's `gt_juice_box` (this script no longer makes one).
- Two potted topiary balls flank the entrance (`Plants`, `PlantBalls`) at x ±3.2.

## 7. gt_hosp_hall: the hallway (lines 66, 79, 84-87, 91-92)
- The hall runs along **X** over x -14..14, z ±2.2, and is 3.6 high. The floor has pale tiles and a gold way-finding line at z = +0.4. The walls have a mint wainscot (to y 1.1), a white upper
  part, a chair rail, a wooden hand rail at y 0.95 and grey skirting. There are six ceiling panels (`Glow`).
- **`WallFront`** (z = +2.2, the camera side) and **`Ceiling`** are separate objects, so hide them for side truck shots (`mv: 'truck'`, a = ±90, the runner along x).
- Doors: on `WallBack` (z = -2.2) at x -10, -4, 8, and **Mia's doorway at x = 2** (an opening only, framed; the leaf is in the room GLB). On `WallFront`
  at x -7, 5, 11. Each closed door has a small dark window (`HallPaneDark`) and a blank gold plate.
- **End doors:** at x = +14 there are double swing doors **`EndDoorL`** (14.05, 0, 1.2) and **`EndDoorR`** (14.05, 0, -1.2), with a green block above them (no text).
  Open them with `EndDoorL.rotation.y = +1.2` and `EndDoorR.rotation.y = -1.2`, or swap the signs to swing them inward. This is the way out to the back door. The x = -14 end is a plain wall
  with a dark window.
- **Alarm lamps** (`AlarmLamp_0..5`, material `AlarmRed`): above Mia's door, above the doors at x -4 / -7 / 8 / 5, and on the end wall over the double doors.
  To flash them, set `emissive` to red on `AlarmRed` with a 2 Hz square wave, plus the red light event. The props agent's `gt_alarm_light` (the spinning
  beacon) can sit on top of any of them for the line 86 close-up.
- **Extinguisher:** `ExtBracket` (a grey plate and hook, with a plain red square above it, no text) sits right of Mia's door. **`ExtinguisherSpot`** (3.5, 0.92, -2.0)
  is where `gt_extinguisher` stands on the hook. Daniel yanks it off from x ≈ 3.2, z ≈ -1.2 and swings it into the door window, whose centre is at
  (2.06, 1.95, -2.5) in hall space.
- `JuiceCart` (a white cart with six juice boxes) sits at x -11.5 by the front wall, with its top at `JuiceCartTop` (-11.5, 0.98, 1.6). Two mint `Chairs` stand at x -1.5 and -0.5.
- **`MiaRoomOrigin`** (5.0, 0, -6.6): **place `gt_hosp_room` here (ry = 0)**. Its door then sits exactly in the hall's gap at x = 2, wall against wall (hall
  wall z -2.2..-2.4, room wall -2.4..-2.6, and the room's jamb liner runs through both). `MiaDoorHall` (2, 0, -1.6) is in front of that door, in the hall.

## 8. gt_hosp_room: Mia's room (lines 67-90)
The room spans x ±4.5, z ±4 (**the beds' heads are against the back wall at z = -4; the door wall is at z = +4**), and is 3.6 high. It has pale tiles, a mint wainscot, four `Glow`
ceiling panels, and a window on the right wall (x = +4.5) showing night (`RoomWindowNight`, dark blue) between white curtains.
Walls: `WallBack`, `WallLeft`, `WallRight`, `WallFront` (with the door hole) and `Ceiling` are separate objects. Hide `WallFront` and `DoorJamb` for wide shots from
outside the room, or put the camera inside (all the room shots in the previews are inside).

**Beds side by side** (both 1.9 × 3.1, heads at z = -3.85, foot rails at z ≈ -0.75):
- **`BedMia`** is centred at x = -1.5, nearer the door. **`BedGirl`** is at x = +2.1. Each groups the frame, the side rails at the head half and the pillow.
  **The mattress top is y = 1.2**, and **the deck's underside is y 0.78**, so `MV.crawl` with `belly: 1` fits under Mia's bed (line 72). Hands and knees does not fit.
- **`LieSpotMia`** (-1.5, 1.2, -3.3) and **`LieSpotGirl`** (2.1, 1.2, -3.3) are the head end of each mattress, at mattress top: lay the character's back
  there with its feet towards +z.
- **`BlanketMia`** (peach) and **`BlanketGirl`** (**grey**, as in the shotlist) are separate blocks 0.42 thick (y 1.0-1.45) over the foot two-thirds of each bed. A lying
  body sinks into them, which hides the legs. Hide a blanket when the character sits up or is pulled out (line 90).
- **The sign holder** on the girl's foot rail is a grey clip frame, **`BedSign`** (0.84 × 0.63, material `BedSign`, UV 0..1 = the whole card,
  texture `textures/gt_bed_sign.png`, 768 × 576), and two strips of tape (`SignTape`) (it is "taped to the girl's bed"). The card faces +z (towards the room and door).
  `BedSignCentre` (2.1, 1.23, -0.63) is the camera target for the two inserts (lines 74-75). The card reads **NEW HEART:** / **TOMORROW** (black), then a rule, then
  **FROM: MIA** (red). For the flutter, wobble `BedSign.rotation.x` (±0.08) around its top edge, or hide `BedSign` and hang the props agent's
  `gt_bed_sign` at `BedSignCentre` instead. The **`AirVent`** grille on the floor right in front of the foot rail (2.1, 0, 0.0) is the on-screen
  source of the vent hum.
- **Heart monitors** `MonitorMia` (x -3.35) and `MonitorGirl` (x 4.0) stand on poles by the bed heads, with their screens (`MonitorScreen`: a green heart line, a small
  heart, no numbers) at y 2.0 facing +z. For "the heart line jumps", scroll the texture offset or give it `emissiveMap = map` so it glows in the dark
  looks. This is the source of the monitor beep.
- **IV stands** `IVMia` (x -0.15) and `IVGirl` (x 3.75): a pole, a translucent bag and a drip chamber. The tube drapes down and **tucks under the blanket edge.
  No needle anywhere.**
- **`PrivacyCurtain`** is a white curtain hanging from the ceiling rail between the beds (x 0.3), from the head end to mid-bed (z -3.6..-2.1). Its pivot (0.3, 3.45,
  -3.75) is on the rail, so sway it with `rotation.x` / `.z` (±0.05) for the "curtain swish" when Daniel ducks behind it (line 71). `CurtainRail` runs along z.
- **Mia's side:** a mint chair (`MiaChairSeat` (-3.6, 0.65, 0.6)) with her little packed bag on it, and a nightstand with `JuiceSpot` (-3.45, 0.95, -2.2).
  The bag is part of the `MiaSide` mesh; if the cast uses `gt_mia_bag`, put that on the chair and ignore it.
  **The girl's side:** a nightstand with a gold vase of pale flowers (`GirlSide`, `GirlFlowers`) by the window. `GirlMomSpot` (3.6, 0, 0.4) is where
  the rich mom stands at the bedside (line 70). `Between` (0.3, 0, -0.2) is the floor between the beds (line 83).
- `AlarmLamp_0` (`AlarmRed`) sits over the door, inside.

**THE DOOR with the small window (lines 66, 79, 84-85):**
- **`RoomDoor`** (-3.66, 0, 4.1) is the hinge on the left jamb (the door centre is at x -3.0, 1.4 × 2.7). The leaf (`DoorLeaf`, pale, with a gold handle and a kick plate) extends +x.
  **`rotation.y` POSITIVE swings it INTO the room** (open is about +1.3). Everything below is parented to `RoomDoor`, so it swings along.
- The **small window** is centred in leaf space at x 0.72 and y 1.95 (world (-2.94, 1.95, 4.1)) and is 0.46 × 0.62: a hole in the leaf with a dark metal frame on both faces.
  Daniel's eyes (y ≈ 1.95) are right at it for the peek (line 66), and the hallway is visible through it from inside the room (line 79).
- **`DoorPane`** is the intact pane (`DoorPane`, translucent 0.35, pale).
- **`PaneShards`** is an empty at the pane centre holding **`Shard_00..Shard_26`** (27 pieces, `ShardPane`, 0.024 thick): a radial break around an impact point
  slightly low-left of centre. Their union fills the pane exactly. **Each shard's origin is its own centroid**, so `position`/`rotation` animate it directly
  (in PaneShards space: x along the door, y up, z = the door's normal; **-z points into the room**).
  **Setup: on load set `PaneShards.visible = false`.** On the smash frame, set `DoorPane.visible = false` and `PaneShards.visible = true`, then give each shard
  a burst: velocity mostly -z (into the room, away from the extinguisher) plus a radial part from the impact (-0.03, -0.06), gravity, a spin, and a landing on
  y = 0. Pair it with `FXS.chips` glass for the fine spray. A shard's start position (`shard.position`) is its rest place.
- `DoorJamb` is the liner through both walls, with casings on the room and hall faces. `DoorRoomSide` (-3.0, 0, 3.1) and `DoorHallSide` (-3.0, 0, 5.0) are the stand
  points on either side (in hall space, DoorHallSide = (2, 0, -1.6) = `MiaDoorHall`).

## 9. gt_extinguisher (hand prop)
- A red body (`ExtRed`) 0.13 in radius with a white label band, a chrome valve, a lever and handle, and a black hose clipped down its back. It is 0.65 tall, with the origin at the bottom centre.
  **`Grip`** (0, 0.60, 0.06) is the carry handle. Attach the GLB to the hand so that `Grip` sits at the palm (the GLB offset is -Grip). `Base` (0, 0, 0).
  It hangs on the hall's `ExtinguisherSpot`. For the swing, the heavy end leads: hold it by `Grip` and swing the body into the pane.

## Material names (for recolours and light events)
`HospWhite TrimGrey DarkTrim MintPale Gold GoldRoof GoldDoor Window HospPane Concrete ConcreteDark WhiteStone Kerb LawnA LawnB Hedge JogPath JogLine
Iron Rubber DockYellow DockDoorMetal PaleWood Glow LampGlass FountainWater Spray Sand PlayYellow PlayCoral Chain Pavers RichAsphalt HospTiles FloorInlay
HospSign DoorPale HallPaneDark AlarmRed FireSign ExitSign JuiceBox Mattress Pillow BlanketMia BlanketMiaTrim BlanketGirl BlanketGirlTrim CurtainWhite
IVBag MonitorScreen BedSign Tape DoorPane ShardPane RoomWindowNight MiaBag Flower0-2 ExtRed ExtLabel Chrome`.
Translucent (alpha blend): `FountainWater 0.8, Spray 0.55, DoorPane 0.35, ShardPane 0.55, IVBag 0.75, Tape 0.85`. The shop interior's `NightPane` trick
(opacity, `depthWrite: false`, `renderOrder: 3`) applies to `DoorPane` too if it sorts badly against the hall behind it.

## Checked in the previews (`build/gt_sets_b_preview/`)
- `sheet.png`: the street wide/low, the fountain, the playground, the hospital front, the back at night, the hall, the hall door, the room, the sign, the door from inside, the shards and the props.
- `sheet2.png`: the back by day, the dock, the sign, the shards, the room both ways, the hall reversed, the front entrance and the street top-down.
- `sheet3.png`: the room door opened (+1.2, opens inward), the shards displaced, the back door / dock door, a swing at rx 0.5, the sign, the end doors open.
- `sheet4.png`: the lobby both ways, the room wide (raised beds, curtain, vent, sign), the hospital steps with `gt_gold_car` at CarStop, the street lawn, the curtain.
- `sheet5.png`: night versions: the back lot with `gt_trash_truck` at TruckSpot, the hall, the street (windows and lamps glow). `sheet6.png`: a sprinkler, the jog path.
- Scale: Daniel against the doors (2.7), the beds (1.2), the door window (his eyes at the pane), the steps, the dock (1.3) and the trash truck bed (1.2). It all reads right.
