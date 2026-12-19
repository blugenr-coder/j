# MODEL_DIAG: golden ticket video, every model problem, root causes, fixes, new style rules

Source video: `/home/user/j/shorts/roles/out/golden_ticket_final.mp4`.
Frames at full resolution, one every 0.5 s: `/tmp/claude-0/s/949951425115/scratchpad/mdiag/frames/fNNN.jpg`. Frame NNN shows time (NNN-1)*0.5 s, so t seconds is frame 2t+1. Contact sheets are in `.../mdiag/sheets/s01-s22.jpg`.
QA sheets and json for all 41 `gt_*` GLBs: `/tmp/claude-0/s/949951425115/scratchpad/mdiag/qa/gt_*_sheet.jpg|.json`. The full suite log is `.../mdiag/qa_all.log`.
Reference contact sheets: `.../mdiag/ref/v1-4.jpg`.

Overall verdict: 17 of 41 models FAIL the automated QA. Almost all fail for z-fighting, plus a few for scale or degenerate triangles. Every model gets the WARNs "all double-sided" and "metallic without env map". What viewers see is worse than the FAIL count suggests, because most problems come from the material choices and the *style*. The models use organic tubes, blobs and grunge textures where Roblox uses clean, flat-shaded plastic parts.

---------------------------------------------------------------------------------------------------

## 1. Ranked problems (most visible first)

| # | Problem | Where in the video (frame) | Kind |
|---|---------|----------------------------|------|
| 1 | **Gold renders brown, ochre or black everywhere.** Affects the car, stethoscope, gate lock, lamps and trims. "Golden" items look like mud or cardboard. | car f112 (0:55.5), f115, f125, f145; steth f062 (0:30.5); gate lock f009, f025, f070, f246 | style / material |
| 2 | **Gate doors are a black void.** The rich-side gate reads as a black rectangle from the poor side and from above. | f001 (0:00), f024 (0:11.5), f251-f253 (2:05-2:06) | material |
| 3 | **The stethoscope is wrong.** It is gold where it should be a black tube with silver. The earpieces are only ~0.15 u apart against a head ~0.5 u wide, so the tubes stab through the face and glasses. The tube ends are faceted. The neck version reads as a gold hoop. | f060-f063 (0:29.5-0:31), f187 (1:33) | wrong shape/scale + glitch |
| 4 | **The gold car reads as a cage or golf cart, not a limo.** The rod pillars are thin round tubes and the door holes are open frames. The glass is translucent BLEND, and seen from below the car is gold instead of black (z-fight). | f112-f115, f125, f145-f146 (1:12-1:13), underside f128-f133 (1:03.5-1:06) | wrong shape + z-fight |
| 5 | **The trash heap is a camo quilt.** The garbage texture is a patchwork of triangles. The bags are spheres with a cone knot that read as bombs or cats. The banana peels are pale starbursts. There is a dark grey ground patch at the edge. | f217-f227 (1:48-1:53) | wrong shape + texture |
| 6 | **Alarm light.** The transparent BLEND dome shows internal facets and sorting errors. The 6 u beam cones cast shadows, so dark diagonal bands sweep the walls. The silhouette is low-poly. | f199 (1:39), f197-f205 | glitch (shadow, alpha) |
| 7 | **Hospital bed and blanket.** The rails and IV pole clip through the blanket. The blanket is a flat brown slab with Mia's hair poking through it. The pillows are octagonal. Daniel clips into the bed corner. The top text of the bed sign is cut off by its frame. | f161, f165 (1:20-1:22), f171 (1:25), f173-f175 (1:26-1:27), f179-f183 (1:29-1:31) | intersect + low-poly |
| 8 | **Lane puddles are flat grey hard-edged 17-gons** lying on the dirt (Puddle mat rough 0.04, colour (0.06,0.07,0.09)). They read as holes or plates. | f001-f003 (0:00-0:01) | wrong shape |
| 9 | **Mia's pink arm cone pokes out during hugs** (arm corner interpenetration). | f100 (0:49.5), f230 (1:54.5), f236 (1:57.5) | pose/intersection (interact.js) |
| 10 | **Mia's little bag** reads as brown stacked blocks or a teddy. In turnaround its straps are floppy tube loops sticking out (`gt_mia_bag_sheet.jpg`). | f095 (0:47) | wrong shape |
| 11 | **The 0:18 shack prop** reads as a microwave or CRT on a post. | f037 (0:18) | wrong reading |
| 12 | **The blanket-hood girl** reads as a white puffy sweater with a stick on her chest. The blanket has a floating Collar part. | f073-f081 (0:36-0:40) | wrong shape + floating |
| 13 | **The sprinkler water** is a chain of translucent spheres that reads as a glass tube. | f139 (1:09) | wrong shape / alpha |
| 14 | **Trash truck:** the rear step and lights float, the Hazard stripe texture is 100% stretched, and the glass is a BLEND tint. | f207-f215 (1:43-1:47) | floating + stretch |
| 15 | **A tree intersects the elders' heads.** | f249 (2:04) | placement |
| 16 | **The juice box floats** off the hand near the knee. | f154 (1:16.5) | hold/attach |
| 17 | **The letter has a wrong apostrophe** ("YEAR'S KID'"). | f246 (2:02.5) | texture text |
| 18 | **The gate "lock" is a flat dull-gold half-disc prism** split down the door seam. It reads as cardboard. | f009, f025, f070, f246 | wrong shape |
| 19 | **Clothesline garments are zero-thickness planes**, which are invisible edge-on. | lane shots | low quality |
| 20 | **All textures are low-res, mushy and blotchy** (12-26 px/stud: Dirt 12.5, LaneMud 12.6, ShackBlock 13). Rust and plaster have large blotches, and the colour grade desaturates everything. The references use crisp, saturated Roblox materials at stud scale. | whole video | style |

## 2. Automated QA findings per model (from `node src/model_qa.js --all gt_`)

FAIL (17):
- `gt_alarm_light`:
  - FAIL: scale is 2.67 H, because the beam cones are part of the mesh.
  - WARN: alpha-blend.
- `gt_gold_car`:
  - FAIL: Undercarriage x GoldPaint coplanar 6.49 u². The floor bottom sits at z0 together with the bottoms of the hood, trunk and sides.
  - WARN: Tint windscreen floats; the glass is BLEND.
- `gt_guard_booth`:
  - FAIL: BoothBase x Hazard coplanar 8.37 u².
  - WARN: the desk floats.
- `gt_guard_cap`: FAIL, scale is 0.35 H, which is too big for a cap.
- `gt_home_int`:
  - FAIL: walls and wainscot corners are coplanar.
  - WARN: chair and Misc wood UVs are stretched on 59-99% of their area; NightPane floats.
- `gt_hosp_hall`: FAIL, DoorPale x HallPaneDark 0.65 u².
- `gt_hosp_lobby`: FAIL, Floor/Gold x FloorInlay 18 u² (the inlay sits flush on the floor) and the Desk.
- `gt_hospital`: FAIL, LawnA x Hedge 14.4 u² and HospPane x DarkTrim 7.7 u². The HospitalSign UV is 100% stretched.
- `gt_kid_bag`: FAIL, 4.1% degenerate tris on Flap.
- `gt_playground`: FAIL, Sand x PaleWood 0.73 u².
- `gt_poor_lane`:
  - FAIL: WinFrame x Window 6.16 u², RoofTin x Plaster 2.0 u² and ShackTin self-overlaps.
  - WARN: 11 floating roof sheets; blurry textures; Lane/OldWood UVs 97% stretched.
- `gt_rich_house_a` / `_b`: FAIL, WhiteStone x DarkTrim 6.0 u² and WhiteStone self 18.8 u².
- `gt_rich_street`: FAIL, GoldLamps x Pavers 3.5 u² and Lawn x Hedge 2.5 u².
- `gt_stethoscope_hand`: FAIL, Gold x GoldDark 0.024 u² (the bell ring is flush).
- `gt_wall_gate`:
  - FAIL: Coping x Asphalt 2.75 u², GateLeaf SteelDark self 2.24 u² and SteelDark x Gold 1.97 u².
  - WARN: GateSteel UVs 59% stretched; RazorWire smooth-over-hard-edge 70%.
- `gt_wall_seg`: FAIL, WallRichStone self-overlap 15.8 u².

PASS with WARNs worth fixing:
- `gt_trash_heap`: z-fight WARN; peels smooth-over-hard-edge 34-39%; blurry, grunge and stretched textures.
- `gt_trash_truck`: floating step and light; Hazard 100% stretched; BLEND.
- `gt_hosp_room`: z-fight WARN; alpha.
- `gt_blanket`: floating Collar.
- `gt_extinguisher` / `gt_fire_ext`: floating Chrome.
- `gt_peel`, `gt_peel_hat`, `gt_banana_peel_hat`: UVs 26-53% stretched.
- `gt_mia_bag`: degenerate tris; floppy tube straps.
- `gt_nurse_cap`: z-fight WARN.

## 3. Root causes

1. **Every material is double-sided.**
   - Where: `kit_street.pmat()` (roles/src/models/kit_street.py:141-143) sets `use_backface_culling = False`, and so does `kit_nature.py:162`. The glTF exporter turns that into `doubleSided: true`.
   - Effect: back faces render and shadow-map, so every flush overlap becomes visible from both sides (shadow acne, back-to-back flicker).
   - Fix: `use_backface_culling = True` by default; allow `double=True` only for real cards (leaves, cloth planes).
2. **Metallic materials with no environment map.**
   - The engine (web/scene.js) has no `scene.environment`, so a material with metal > 0.3 reflects nothing and renders brown or black.
   - Examples:
     - GoldPaint 0.35 (gt_props.py:277)
     - Gold 0.4-0.45 (gt_props.py:442, 531, 545)
     - gate Gold 0.9 / GateSteel 0.55 / SteelDark 0.5 (gt_sets_a.py:228-230)
     - gt_sets_b.py:125
   - Fix: metal 0 everywhere and gold as a bright *saturated* plastic (e.g. #FFC93C, rough 0.35). Optionally add a PMREM RoomEnvironment to the engine; that is a separate decision and changes every shot.
3. **BLEND alpha glass and domes.**
   - The car Tint, truck tint, alarm dome, sprinkler water, fountain and bed sign use BLEND, which gives per-object sorting errors and visible internal facets.
   - Fix: opaque tinted glass (dark blue-grey, rough 0.1). For water use opaque light-blue parts or one alpha card with depthWrite and no inner faces.
4. **Parts placed flush: shared bottoms, sides and inlays.**
   - Builders butt boxes together on the same plane:
     - car floor/hood/trunk at z0
     - booth base under the hazard plate
     - lobby floor inlay
     - lawn under the hedge
     - window frame against the pane
     - wall coping against the asphalt
     - house trim against the stone
   - Fix: decals and inlays sit +2 mm proud (or are recessed). Abutting boxes overlap by at least 2 mm into each other, never sharing a face plane. A part that rests on the ground is raised by 1 mm or has no bottom face.
5. **Organic primitives instead of Roblox parts.**
   - The kit uses `tube()` Bezier sweeps (stethoscope, bag straps, car pillars via `rod`), `blob(seg=8, rings=5)` (kit_street.py:183; trash bags, pillows, steth tips) and `rod(verts=8-12)` (kit_street.py:176, kit_interior.py:117).
   - Results: faceted, lumpy, floppy shapes, and smooth normals across hard edges.
   - Fix:
     - Build from boxes, wedges and cylinders with ≥24 segments.
     - Bevel only with a few segments and flat shading.
     - Use tubes only for things that really are tubes, with ≥16 sides and capped ends.
6. **Procedural grunge textures at low texel density.**
   - `tex_garbage` with grid_mesh UVs 0.2 (heap) makes a triangle patchwork. tex_steel, plaster and rust are blotchy at 12-26 px/stud, and box UVs are stretched (Hazard, HospitalSign, OldWood).
   - Fix:
     - Use flat colours, plus a small set of Roblox-style tiling materials: planks, brick, cobble, concrete, metal plate.
     - Keep them at ≥32 px/stud and evenly tiled with box-projected UVs at 1 tile = 1 stud multiple.
     - Grunge blotch < 0.2 (measured by the QA).
7. **Size errors against the avatar.**
   - The stethoscope ear span is 0.15 u against a head 0.5 u wide (gt_props.py:533-536: ears end at x=-0.2/-0.13).
   - The guard cap is 0.35 H.
   - The alarm beams are inside the model (2.67 H).
   - kit.py says "a Roblox avatar here is ~2.3-2.6 tall", but the measured avatar is H = 2.28 with hair, and 5 studs = 2.03 u.
   - Fix: size every hand or head prop against the measured avatar, which the QA tool now checks with its EXPECT table.
8. **Scene placement (common.js / acts).**
   - The beacon is added with `addMov('beacon','gt_alarm_light')` (common.js:121), and the sets are added with `shadow:true` (common.js:52-66), so the beam cones cast shadows.
   - The stethoscope is held by `C.hold('steth','doctor','R')` (act1.js:344/371/400, act3.js:161) with no ear placement, so the tubes go through the face.
   - The juice is held through `C.hold('juice', …)` with an armTo offset (act2.js:321-341); it floats when the arm IK falls short.
   - The tree near the elders and the bed against Daniel are camera/actor positions with no collision check.
   - Fix:
     - `castShadow=false` on any emissive/beam/additive mesh. Beams belong in a separate node named `Beam*` that the engine skips for shadows.
     - Stethoscope earpieces go on Head attachments at ±0.27 u, or keep the props in the hand and away from the face.
     - Add a placement sanity check: actor capsule against set bounding boxes.

## 4. Fix list per model (priority order)

1. **All kits**:
   - pmat → backface culling on, metal 0, no BLEND.
   - Re-export all GLBs and run the QA. Expected effect: most WARNs disappear and the gold reads as gold.
2. **gt_wall_gate**:
   - Doors: light steel-grey plastic (#9AA3AD, metal 0) with gold *bars* made of boxes.
   - Lock: replace the half-disc with a chunky box padlock.
   - Coping: lift it 2 mm off the asphalt; the GateLeaf parts must overlap instead of being coplanar.
3. **gt_gold_car**:
   - Rebuild as a Roblox car: one body box with a wedge hood, box pillars (not rods), solid doors with opaque dark windows, 24-segment wheels.
   - Undercarriage: inset 5 mm, or drop the body bottoms.
   - GoldPaint: #FFC93C, metal 0, rough 0.3.
   - Size: the car is 1.09 H tall, 4.47 H long, which is fine for a limo but it must read as a limo. Add a long box body and a chrome bumper box.
4. **gt_stethoscope / _hand / _neck**:
   - Black rubber tube (#202124) with silver metal-0 headset (#C8CDD3) and chest piece; a few accents may be gold to keep the "gold doctor" idea.
   - Ear span ≥0.55 u, sized against the head.
   - 16-sided tubes with capped ends.
   - Neck version: a U over the shoulders, not a hoop.
5. **gt_trash_heap / gt_garbage_pile / gt_garbage_bag / gt_peel***:
   - Heap: a stepped pile of flat-coloured boxes and wedges (crates, tyres, boxes, bags) instead of the camo texture.
   - Bags: black or green rounded boxes with a twisted-tie box on top.
   - Peels: a yellow 4-petal shape with thickness, flat shaded; fix the UV stretch.
6. **gt_alarm_light**:
   - Dome: opaque red emissive cylinder plus a box housing.
   - Beams: separate `Beam` node, castShadow off, additive, not counted in scale.
7. **gt_hosp_room / gt_blanket**:
   - Pillows: rounded boxes. Blanket: a thick box with rounded edges in a light colour.
   - Rails: outside the blanket bounds, with 5 mm clearance. IV pole: off the bed footprint.
   - Fix the bed sign layout so the text sits inside the frame.
   - Blanket Collar: attach it to the body.
8. **gt_poor_lane**:
   - Roof sheets: snap them onto the walls; 11 are floating.
   - Window frames: proud of the panes.
   - Puddles: very dark-blue, slightly raised (1 mm), rounded with 24 segments, rough 0.1, or remove them.
   - Clothes: thin boxes (0.02 u).
   - Find the "microwave" prop at 0:18 (f037) and make it read as what it is: a mailbox with a slot and flag, or remove it.
9. **gt_hosp_lobby / gt_hospital / gt_rich_* / gt_playground / gt_guard_booth / gt_home_int / gt_hosp_hall / gt_wall_seg**:
   - z-fight pairs from §2: raise inlays and decals 2 mm, overlap the trims, remove duplicate WhiteStone faces.
   - Fix the stretched UVs (HospitalSign, Hazard, chairs).
10. **gt_mia_bag / gt_kid_bag**:
    - Rounded box body with a flap box and 2 flat strap boxes hugging the back.
    - No dangling tubes; remove the degenerate Flap tris.
11. **gt_guard_cap**: scale it to ≤0.25 H.
12. **gt_letter**: fix the text (remove the trailing apostrophe).
13. **Pose and placement**:
    - Hug: the arm corner must stay out of the other torso (interact.js).
    - Juice box: snap it to the hand Grip every frame.
    - Move the tree out of the elders' head height.
    - Keep actors out of the bed footprint.

## 5. New model style rules (MUST pass before a GLB is used)

1. **Roblox parts:**
   - Build from blocks, wedges, cylinders and spheres, flat-shaded with sharp edges.
   - Bevels are optional: 1-2 segments, flat-shaded.
   - Visible curves need ≥24 segments. Tubes need ≥16 sides and capped ends.
   - No lumpy icospheres or noise displacement.
2. **SmoothPlastic look:**
   - Opaque, rough 0.3-0.6, metal 0. Gold = #FFC93C, silver = #C8CDD3, both metal 0.
   - Use saturated, clean colours from a small palette per set.
3. **No alpha blending.** Glass is opaque tinted. If alpha is unavoidable, use one card, depthWrite on, no inner faces.
4. **Backface culling on.** Double-sided only for intentional cards.
5. **Never flush-coplanar:**
   - Decals and inlays sit +2 mm proud.
   - Abutting parts overlap ≥2 mm or are inset.
   - Ground-resting parts are lifted 1 mm or have no bottom face.
6. **Textures:**
   - Flat colour first.
   - Tiling Roblox materials (planks, brick, cobble, concrete, diamond plate, fabric) at ≥32 px/stud, evenly tiled with box UVs at stud multiples.
   - Anisotropy ≤4. Grunge blotch < 0.2. No procedural patchwork.
7. **Scale to the avatar:**
   - Measured avatar: H = 2.28 u with hair; head ≈ 0.5 u wide; 1 stud = 0.407 u.
   - Hand props have a `Grip` empty. Head props fit the head.
   - Add every new model to the EXPECT table in `model_qa_geo.py`.
8. **Light-emitting or additive meshes** (beams, glows) go in a separate `Beam*` / `Glow*` node with castShadow false, and are excluded from scale.
9. **Every part attaches to something.** No floating pieces unless they are named `Float*`.
10. **Polycount** < 250k per set and < 20k per hand prop.
11. **QA gate:** `node src/model_qa.js assets/<name>.glb` must print PASS. Look at the sheet before use; the silhouette must read as the thing from all 4 angles at 270x480.

## 6. QA tool

Files:
- `/home/user/j/shorts/boat/src/model_qa.js`: Node driver.
- `/home/user/j/shorts/boat/src/model_qa_geo.py`: numpy GLB geometry checks, no Blender.
- `/home/user/j/shorts/boat/web/model_qa.html`: three.js turntable page, with the engine daylight rig, a stud-checker ground and the av2_daniel avatar.

Usage (from /home/user/j/shorts/boat):
```
node src/model_qa.js assets/gt_gold_car.glb                 # one model: json + sheet + PASS/FAIL
node src/model_qa.js --all gt_ --out build/qa               # every assets/gt_*.glb (~50 s for 41)
node src/model_qa.js X.glb --no-render                      # geometry only
node src/model_qa.js X.glb --view 135,35,0,0.5,0,4 --overlay # one diagnostic view with red z-fight / yellow floating overlay
python3 -I src/model_qa_geo.py X.glb --json --expect "h=0.9:1.5,max=2.5:5"   # geometry checks alone; exit 1 on FAIL
```

Output files:
- `<out>/<name>.json`: every finding with its part (node/material), area and location.
- `<out>/<name>_sheet.jpg`:
  - 6 panels: front, 3/4, side, back, close-up next to the avatar, issues view with overlay.
  - Interiors have their Ceiling/WallFront/Roof cut away.
  - Big sets get a second avatar placed in the set.
  - The title bar shows the verdict colour, the size in avatar heights and "grid = 1 stud".

Process: SUMMARY table on stdout; exit code 1 if any model FAILs. It uses portable Playwright chromium (swiftshader) through page.route on http://qa.local, so it needs no server and no port.

Checks:

| Check | Verdict |
|---|---|
| Degenerate tris | WARN; FAIL if >2% |
| Non-manifold edges | WARN |
| Holes | WARN |
| Inverted closed parts | WARN |
| Flipped shading normals | WARN |
| Smooth-over-hard-edge | WARN |
| Coplanar overlapping faces of different material or UV (z-fighting) | FAIL; WARN if <0.01 u² |
| Near-coplanar faces (<6 mm) | WARN |
| Back-to-back double-sided | WARN |
| Hidden (pressed against the ground or another face) | INFO |
| Same material and UV | INFO |
| Floating disconnected pieces | WARN |
| UV stretch | WARN |
| Texel density px/stud and mismatch | WARN |
| Grunge blotchiness | WARN |
| BLEND alpha | WARN |
| Metal >0.3 | WARN |
| All-doubleSided | WARN |
| Polycount | WARN |
| Size in avatar heights against the EXPECT table | FAIL |
