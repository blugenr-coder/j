# The Golden Ticket (#4): props and vehicles (`gt_props.py`)

Script: `src/models/gt_props.py` (Blender 5 bpy, the same chunky kit as `hollow_props.py`). Run it with
`python3 src/models/gt_props.py [car truck ticket steth juice ext sign letter peel garbage blanket bag alarm]`. With no
arguments it builds everything (about 40 s). The GLBs go to `assets/` (the lake/assets symlink). The baked textures go to
`build/tex_street/gt_*.jpg`, and they are packed into the GLBs.

Previews are in `build/gt_props_preview/` (one PNG per asset, plus the posed shots `car_doors_open_mia.png`,
`car_daniel_under.png`, `truck_night_kid_in_hopper.png`, `truck_dump.png`, `blanket_hood_on_girl.png` and `mia_bag_on_mia.png`).
The posing preview is `web/lab/gt_props/index.html` with its runner `web/lab/gt_props/run.js`. It is portable: it uses Playwright
`page.route`, so it needs no server and no port. It loads a real avatar, applies pivot rotations and attaches a prop to the Torso:

```
node web/lab/gt_props/run.js out.png "f=assets/gt_gold_car.glb&pose=DoorRR:y:-1.25;DoorRL:y:1.25&av=assets/rbx/av2_sophie.glb&avh=0.84&avp=1.95,0,-2.05&avr=0,1.5708,0&cams=7,3.5,7,0,1.2,0|0,9,0.01,0,0,0"
node web/lab/gt_props/run.js out.png "f=assets/gt_mia_bag.glb&av=assets/rbx/av2_sophie.glb&avh=0.84&attach=1&night=1"
```

## Conventions (every asset)

- Blender Z-up, 1 unit = 1 scene unit. The FRONT faces -Y in Blender, which is **+Z in three.js** (the way a character at
  `ry = 0` faces). The axis map is X -> X, Z -> Y (up), -Y -> Z. The rotation signs carry over: Blender rot Z = three
  `rotation.y`, and Blender rot X = three `rotation.x`, with the same sign. **All the pivot values below are three.js values.**
- **Vehicles have the nose at +Z (three).** Place them with the same `ry` you would give a character walking that way.
- The glow names follow the `GLOWS` rule in scene.js. `LampGlass` is used for the head lamps and beacons, `Glow` for the red
  tail lights, and `AlarmGlass` for the alarm dome (it matches `/glass/`). The window glass is called `Tint`, not "glass", so
  that it does **not** glow. `Tint`, `Tape`, `BottlePlastic`, `AlarmGlass` and `AlarmBeam` are exported with alphaMode BLEND.
- Gold: the paint is `GoldPaint`, linear (1.0, 0.56, 0.10), metalness 0.35, roughness 0.2. It reads as gold with no env map.
  The cast kit's `GtGold` is (1.0, 0.72, 0.18), metalness 0.9, so retint one of the two if they sit side by side.
- Saturation: the truck is a dull grimy green and off-white, the bags are black, the blanket is pale lilac-white, and Mia's bag
  is a muted coral. Only the gold car and the ticket compete with Daniel's blue hoodie, so keep them out of his hero frames, or
  let them sit darker in the night look.

## Canvas-text materials (the 3 text inserts)

| asset | material | default text (baked into the GLB) | canvas aspect |
|---|---|---|---|
| `gt_golden_ticket` | `TicketFace` (front), `TicketBack` | "GOLDEN / TICKET", stars, "ADMIT ONE CHILD" | 1024 x 540 |
| `gt_bed_sign` | `SignText` | red hospital header with a cross, "NEW HEART: / TOMORROW", a rule, "FROM: MIA" (in red) | 1024 x 720 |
| `gt_letter` | `LetterText` | lined paper: "DEAR NEXT / YEAR'S KID," "DON'T / TAKE THE / TICKET!" (red crayon), a heart, "- MIA" | 768 x 1024 |

Each text face is one UV quad from 0 to 1. To redraw it at runtime, swap the map. The canvas top is the top of the sign:
```js
o.traverse(n => { if (n.isMesh && n.material.name === 'SignText') { n.material = n.material.clone();
  n.material.map = canvasTex(1024, 720, (g, w, h) => { /* draw */ }); n.material.map.flipY = false; n.material.needsUpdate = true; } });
```
(glTF UVs need `flipY = false`, the same as `HEADS` in scene.js.) The defaults are already final, so a story can use the GLBs
as they are. The sign is paper with 4 tape strips, which fits "the sign taped to the girl's bed". `gt_hosp_room` (from
gt_sets_b) has its own `BedSign` holder on the foot rail with an empty `BedSignCentre`. Put `gt_bed_sign` there for the
insert and its punch-in. The paper is 0.72 x 0.5, and the holder is 0.84 x 0.63.

## 1. `gt_gold_car`: the long gold limo (24k tris, 640 KB)

Size 3.14 (with the wheels) x 2.47 x 10.17. The origin is the ground centre, and the nose points to +Z. The body is 2.5 wide.
The floor's underside is at y 0.75 and the roof at 2.36. Front axle z +3.75, rear axle z -3.85, wheel radius 0.52. The wheels sit
outboard under gold fender flares.

| node | what | how to drive it (three.js) |
|---|---|---|
| `DoorFL`, `DoorFR` | front doors (driver), hinged at the front edge, z +1.85 to +0.75 | `DoorFR.rotation.y = -1.2` opens it (right = +X); `DoorFL.rotation.y = +1.2` |
| `DoorRL`, `DoorRR` | rear passenger doors, z -1.35 to -2.75 (**Mia gets in here**) | `DoorRR.rotation.y = -1.25`, `DoorRL.rotation.y = +1.25` |
| `WheelFL/FR/RL/RR` | wheels, the pivot on the axle | `rotation.x = +dist / 0.52` rolls forward (towards +Z) |
| `SeatSpot` | hips of a kid on the rear bench, facing +Z (0, 1.40, -2.95) | `S('mia', seatSpot, ry, { sit })`, using `sitY` |
| `DoorStepR`, `DoorStepL` | the ground point 0.6 outside each rear door | where Mia stands before she climbs in (face -X / +X) |
| `HangSpot` | Daniel's torso centre, lying face-up under the floor (0, 0.36, 0) | avatar `rotation.x = +PI/2` (head to the nose); this is the clear space between the axles, z -2.9 to +3.0 |
| `GrabBar` | the height of two chrome rails under the floor (x = +-0.38, y 0.66, z -2.9 to +3.0) | put his hands up to the rails (IK reach) for "I slid under the gold car" |

The interior is a red carpet and cream leather: a front seat with a steering wheel, a long side bench, a gold minibar and the
rear bench. The windows are dark `Tint` at alpha 0.72, so you can see Mia's silhouette inside. The hood ornament is a gold star,
the rich side's emblem (the truck door carries the same star). I checked it with Mia (av2_sophie 0.84) at the open rear door: the
door opening is 1.45 tall (y 0.85 to 2.3), so she ducks a little as she climbs in. Daniel (0.94) fits lying under the car with a gap of about 0.1 to the rails (see
`car_daniel_under.png`).

## 2. `gt_trash_truck`: rear-hopper garbage truck (33k tris, 970 KB)

Size 3.3 x 3.94 x 10.53, nose at +Z. It has a white grimy cab with a gold-star door emblem, a dull green container, hazard
stripes, amber `LampGlass` beacons, red `Glow` tail lights and a hazard-striped rear step.

| node | what | how to drive it |
|---|---|---|
| `Bed` | the whole container and hopper, hinged at the rear bottom (0, 1.2, -4.35) | `Bed.rotation.x = -0.7` tips it up to dump (the front rises about 4.5) |
| `Tailgate` | child of Bed, the rear wall hinged at its top edge | `Tailgate.rotation.x = +1.2` swings it open (do it with the tip) |
| `Garbage` | child of Bed, the fill: 16 bags, 10 peels, cans, boxes, paper, bottles, overflowing to about y 2.3 | animate it separately (slide it out along -Z on the dump), or hide it |
| `RideSpot0/1` | **Bed-local** hips of the 2 kids sunk in the garbage (world about (+-0.5, 2.3, -2.95)) | parent the kids to Bed, or read `getWorldPosition` each frame so they tip with it |
| `StepSpot` | the rear step top (0, 0.77, -4.75): the take-off for "we jumped into the trash truck" | jump from here; the tailgate top is at y 2.5, the garbage top about 2.3 |
| `DumpSpot` | the ground 2.6 behind the truck: where the kids and the garbage land | put `gt_garbage_pile` here |
| `WheelF_L/R`, `WheelR1_L/R`, `WheelR2_L/R` | 6 wheels, radius 0.6 | `rotation.x = +dist / 0.6` |

The hopper's side walls slope from 3.75 down to 2.55 at the rear, so the kids show from the chest up when they ride in it (see
`truck_night_kid_in_hopper.png`, which uses the real blue night look).

## 3. Hand props

Attach them to a hand the way scene.js does: `prop.position.copy(handPos(id, 'R'))`, or parent them to `ch.P.ArmR` at
(0, -1.9, 0) with `scale = 1 / AV_SCALE`.

| asset | size (w x h x d) | origin | empties / materials |
|---|---|---|---|
| `gt_golden_ticket` | 0.48 x 0.25 x 0.012 | the grip, bottom centre (held up in a fist) | `Grip`, `FaceCentre`; `TicketFace`, `TicketBack`, `TicketEdge` |
| `gt_stethoscope_hand` | 0.30 x 0.67 x 0.22 | the **contact face** of the chest piece (the face points +Z): put it on the kid's chest | `Grip` (the stem); the tube dangles and loops to the earpieces |
| `gt_juice_box` | 0.16 x 0.24 (0.42 with the straw) x 0.10 | bottom centre | `Grip` (mid-height), `StrawTip`; an orange "JUICE" label |
| `gt_fire_ext` | 0.20 x 0.74 x 0.29 | **the carry handle** (the grip); the body hangs 0.68 below | `Grip`, `Bottom` (the smash end); `ExtRed`, a "FIRE" label |
| `gt_letter` | 0.42 x 0.56 (slight curl) | bottom centre | `Grip`; `LetterText`, `PaperBack` (the back is blank, not mirrored) |
| `gt_bed_sign` | 0.72 x 0.50 (+ tape) | the centre of the sheet (taped to a flat surface) | `Centre`; `SignText`, `PaperBack`, `Tape` |

Window smash: swing `gt_fire_ext` by its `Grip` and lead with `Bottom`. It needs no glass asset: `gt_hosp_room` already has
`ShardPane` and `PaneShards`, and `FXS.chips` gives the flying bits.

## 4. Worn props (Torso)

These are built for a height-1 R6, and the **origin is the neck base (the top centre of the torso)**. Attach them like the
watch. The R6 GLB faces -Z, so the prop needs the same `rotation.y = PI`:
```js
const a = new THREE.Object3D(); a.position.set(0, 1, 0); a.scale.setScalar(1 / AV_SCALE); a.rotation.y = PI; ch.P.Torso.add(a); a.add(G.gt_mia_bag.scene.clone(true));
```
The avatar height scale is inherited (I checked them on av2_sophie 0.84 and the doctor at 1.2).

| asset | what | notes |
|---|---|---|
| `gt_mia_bag` | Mia's little coral backpack (body, front pocket, flap, zip, a gold charm), two straps over the shoulders | `BagCoral`, `BagDark`, `BagZip`; 3.5k tris |
| `gt_blanket_hood` | a long quilted lilac-white wrap from the shoulders to the shins, open at the front, rolled hems, plus a separate `Hood` mesh | `Blanket` (quilt texture), `BlanketEdge`; hide `Hood` for a bare-head shot; long hair pokes through the hood (`hideHair`), and when she points, the arm comes out of the wrap |
| `gt_steth_neck` | a gold stethoscope worn round the neck, the earpieces down the left and the chest piece down the right | `BellSpot` |

**The cast kit has the defaults.** `src/models/gt_cast_props.py` (see `docs/gt_cast.md`) exports `gt_stethoscope` (the
doctor's, with its origin at the Torso **joint**, the torso centre), `gt_blanket` and `gt_kid_bag`, and `web/lib/gt_cast.js`
loads them. My worn pieces are alternates under other names: `gt_blanket_hood` gives the creepier hooded silhouette on the
wall, and `gt_mia_bag` is a backpack instead of a purse. Use them only if the story builder wants them. Remember the origin
difference: mine sit at the neck base, the cast kit's at the joint.

## 5. Garbage and peels (the landing)

| asset | what |
|---|---|
| `gt_peel` | one banana peel lying flat (4 curled flaps, a stem nub), 0.48 across; `BananaPeel` is yellow with brown spots and tips |
| `gt_peel_hat` | the same peel draped, with the flaps hanging down. The origin is the bottom of the nub, so put it on top of a head (on `ch.P.Head`, about 1.1 studs above the Head joint, with `scale = 1 / AV_SCALE`) for "covered in banana peels" |
| `gt_garbage_bag` | one tied black bag, lumpy, 0.87 x 0.75 x 0.88, the origin on the ground |
| `gt_garbage_pile` | a heap 4.5 x 3.8, 0.9 tall: a black mound, 22 bags, 24 peels, cans, boxes, newspapers, bottles; `LandSpot0/1` are the hip points of the two kids landing in it (33k tris, 880 KB, so use it only for the dump shots) |

`gt_sets_a.py` also exports a `gt_banana_peel` (for scatter) and a `gt_trash_heap`. They are the sets agent's, and this
script does not touch them.

## 6. `gt_alarm_light`

A red rotating beacon: a dark base 0.32 across, a translucent red `AlarmGlass` dome 0.33 tall, and an emissive `AlarmBulb`.
The pivot `Spin` (rot Z in Blender = three `rotation.y`) carries a chrome reflector and two `AlarmBeam` cones (3.0 long, alpha
0.16, emissive red) pointing at +-X. Spin it at about 2 rev/s: `Spin.rotation.y = t * 4 * PI`. For a ceiling mount, flip the
whole GLB (`rotation.x = PI`). The scene should add a red PointLight that follows the beam angle. Give the beams
`blending = AdditiveBlending` and `depthWrite = false` for the best read at night. The beam cones are 6 wide in total, so they
light up the hallway walls.

## Name changes during this job (collisions with the other agents)

- I first exported `gt_banana_peel` and `gt_extinguisher`. Those names also belong to `gt_sets_a.py` and `gt_sets_b.py`, so mine
  are now **`gt_peel`, `gt_peel_hat` and `gt_fire_ext`**. The sets agents rebuilt theirs after my run, and the files on disk are
  theirs.
- I briefly overwrote the cast kit's `gt_blanket` and `gt_stethoscope`. I restored them by re-running
  `python3 src/models/gt_cast_props.py stethoscope blanket` (they now have the materials BlanketWool, GtGold and so on, as
  documented in gt_cast.md). My versions are now `gt_blanket_hood` and `gt_steth_neck`.
- `gt_props.py` writes only these 16 files: gt_gold_car, gt_trash_truck, gt_golden_ticket, gt_stethoscope_hand, gt_steth_neck,
  gt_juice_box, gt_fire_ext, gt_bed_sign, gt_letter, gt_peel, gt_peel_hat, gt_garbage_bag, gt_garbage_pile, gt_blanket_hood,
  gt_mia_bag, gt_alarm_light.

## Triangle counts

car 24.3k, truck 32.8k, garbage pile 33.0k, blanket_hood 9.9k, mia_bag 3.5k, stethoscope_hand 3.2k, steth_neck 2.3k,
fire_ext 1.3k, alarm 1.2k, peel / peel_hat 0.8k, juice 0.7k, letter 0.5k, garbage bag 0.5k, sign 0.4k, ticket 48.
