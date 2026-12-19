# MODEL_KIT_V3: building Roblox-style models that pass the gate

`src/models/kit_v3.py` is the model kit for every new or rebuilt GLB (FIX_PLAN C3). It is plain Blender Python (`import bpy`,
run with `python3 src/models/<script>.py`) and it writes nothing to `assets/` unless the model passes the QA gate.

Examples: `src/models/kit_v3_demo.py` (kv3_padlock, kv3_crate, kv3_stethoscope, kv3_lamp_post), `src/models/gt_v3_props.py`
(gt_alarm_light, gt_stethoscope_hand, gt_stethoscope, gt_gold_car), `src/models/gt_v3_heap.py` (gt_trash_heap),
`src/models/gt_v3_gate.py` (gt_wall_gate, gt_wall_seg).

## 1. The rules (what the gate enforces)

| Rule | Why |
|---|---|
| SmoothPlastic only: every material opaque, metallic 0, backface culling on | metal reads brown or black in the engine; double-sided faces hide inverted normals and fight |
| Gold is plastic `#EDA617` (dark `#BF7F0E`), silver is `#C8CDD3` | the engine grade turns bright gold to butter and metal gold to brown |
| Glass is an opaque dark tint `#2E3A48` (`glass()`) | no alpha sorting, no visible inner faces |
| Alpha only on `Beam*` nodes (`beam_mat`) and `Card*` / `Leaf*` / `Cloth*` sheets (`card_mat`, the only double-sided material) | |
| Emissive parts are `Glow*` nodes with a `Glow*` material (`glow_mat`) | the engine casts no shadow from Beam* / Glow* and leaves them out of the size check |
| No coplanar faces: abutting parts overlap by `EPS` = 2 mm (`attach()`), decals sit 2 mm proud (`decal()`), ground parts 1 mm up (`on_ground()`) | z-fighting |
| Round things have >= 24 segments (`cyl`, `ball`, `torus` >= 24 x 16), tubes >= 16 sides (`tube`); hard parts are flat-shaded | smooth-shaded low-poly cylinders smear; Roblox parts are crisp |
| Textures are crisp tiling Roblox materials (`rmat`, 64 px/stud) or text/sign PNGs (`text_tex`); >= 32 px/stud, no grunge clouds, no UV stretch > 4:1 | noise textures read as dirt |
| Hand props have a `Grip` empty (`grip()`) | the weld puts the fist on it (FIX_PLAN interface 1) |
| Sizes in studs (`STUD` = 0.407 u) against the avatar (`AV['H']` = 2.28 u); `scale_check(expect)` | wrong-scale props |

## 2. API

```python
from kit_v3 import *
reset()                                        # empty scene, material cache cleared
m  = mat('Body', '#E8E2D4', rough=0.45)        # opaque plastic (col: '#RRGGBB', 0xRRGGBB or linear rgb)
g  = glass('Tint')                             # opaque dark glass
gl = glow_mat('GlowLamp', '#FFE0A0', k=2)      # emissive, for Glow* nodes
bm = beam_mat('BeamCone', '#FF4040', 0.2)      # the alpha FX material, for Beam* nodes
cm = card_mat('CardFlyer', 'textures/x.png')   # double-sided alpha-clip sheet
im = imat('Sign', 'textures/sign.png')         # opaque image material
rm = rmat('Concrete', '#8E8D88', 'WallConcrete')   # WoodPlanks Brick Cobblestone Concrete Asphalt Slate DiamondPlate Fabric Grass Sand Metal
text_tex(path, ['OPEN', '24h'], W=512, H=256)  # fitted sign text inside a safe margin

part(name, (sx, sy, sz), (x, y, z), m, bevel=0.0, rot=(0,0,0), tile=TILE)   # a Part; bevel = flat chamfer (<= 2 segs)
wedge(name, size, loc, m)                      # WedgePart, high at +Y
cyl(name, r, h, loc, m, verts=32, rot=..., r2=None)   # cylinder / cone along Z
ball(name, r, loc, m, segs=32, scale=(1,1,1))  # sphere, dome (scale)
rbox(name, size, loc, m, r=None)               # rounded box (bags, cushions)
tube(name, pts, r, m, sides=16, smooth=True)   # Catmull-Rom tube (hoses, cables, handles)
torus(name, R, r, loc, m, rot=..., maj=32, mino=16)
prism(name, [(x, z), ...], depth, loc, m)      # extruded outline in XZ (signs, stars, petals, rays)
decal(name, w, h, surface_point, m, normal='-Y')   # a quad 2 mm proud
beam(name, r0, r1, length, loc, bm)            # Beam* cone;  glow(name, size, loc, gl, shape='box'|'cyl'|'ball')
attach(a, b)  on_ground(objs)  bbox(o)         # assembly helpers (no shared planes)
empty(name, loc, parent=None)  grip(loc)       # nodes the story uses (pivots, spots, the hand Grip)
group(name, parts, loc=pivot)                  # parts joined under an animatable empty `name` (mesh `name_mesh`)
join(name, parts)                              # parts joined into one mesh `name`
scale_check({'h': (lo, hi)})                   # size in avatar heights (w = X, h = up, d = depth)
export(name, expect=None, hand=False)          # GLB -> build/kit_v3/, gate, PASS -> assets/<name>.glb + assets/<name>.qa.json
```
Blender axes: Z up, the front faces -Y (three.js +Z). Keep the node names, pivots and empties of a model you rebuild: the
story code finds them by name (`C.node('gate', 'GateL')`, `DoorRR`, `Spin`, `LandSpot`, ...).

## 3. The gate

```
node src/model_qa.js --gate assets/foo.glb        # geometry gate + turntable sheet (build/qa/foo_sheet.jpg)
node src/model_qa.js --gate --look assets/foo.glb # the sheet lit with the story day look, PMREM env and the normaliser
node src/model_qa.js --gate --all gt_             # every asset with that prefix
python3 -I src/model_qa_geo.py file.glb --gate --name foo [--hand]   # the numpy checker alone
```
Gate FAILs: metal > 0.3, alpha blend outside Beam*/Card*, double-sided materials, visible z-fighting > 0.01 u², texel density
< 32 px/stud, grunge blotch > 0.2, UV stretch > 25 % of a part, degenerate triangles > 0.5 %, smooth-shaded round parts with
< 16 sides, floating unnamed parts, wrong size against `EXPECT` in model_qa_geo.py, a hand prop (`--hand` or `'grip': True`
in EXPECT) without `Grip`. WARNs (non-manifold, near-coplanar, Beam alpha) do not block. In gate mode a file in `assets/` also
gets `assets/<name>.qa.json` (verdict, sha1, fails, stats).

## 4. Rebuilt Golden Ticket models (gate PASS)

| Asset | Script | What changed |
|---|---|---|
| gt_wall_gate, gt_wall_seg | gt_v3_gate.py | light steel leaves with gold box bars and a chunky gold padlock, crisp Concrete / cream Brick faces, gold sun crest, box-post railings, one razor-wire coil, hazard stripe parts; metal 0, single-sided |
| gt_gold_car | gt_v3_props.py car | a Roblox limo: box body, wedge hood, box pillars, opaque tint glass, solid doors on DoorFL/FR/RL/RR pivots, 32-segment wheels |
| gt_stethoscope_hand, gt_stethoscope | gt_v3_props.py steth | silver chest piece on Grip, 16-sided hose; the worn one a black U over the shoulders, clear of the face |
| gt_alarm_light | gt_v3_props.py alarm | box housing, opaque red Glow dome, Spin pivot with reflector and two Beam* cones (material BeamAlarmBeam) |
| gt_trash_heap | gt_v3_heap.py | stepped terraces with ray-cast junk (bags, crates, tyres, planks, cans, fridge, mattress), a peel pile on LandSpot / LandSpot2 |

The old GLBs are kept in `build/old_glb/` (assets/ is not tracked by git).
