# DAD'S NEW BOAT: props and vehicles (bt_*)

**Script:** `src/models/bt_props.py` (Blender 5 bpy as a python module, kit_v3). Rebuild one or more assets with `python3 src/models/bt_props.py [names]`, or all of them with no names.

**Names:** boat_new tarp boat_old boat_broken oar anchor rope_coil rope_throw rope_moor knife bowl pancakes paint_can brush monster_back monster_eye monster_jaws monster_shadow fish_crate crate fish lantern lantern_post ladder key contract glasses wallet sign.

**Output:**
- `assets/bt_*.glb` plus `.qa.json`. export() only copies a GLB that passes the gate.
- Generated textures: `textures/bt_name_daniel.png`, `textures/bt_contract.png`, `textures/bt_sign_deal.png`.
- QA sheets: `build/qa/bt_<name>_sheet.jpg`, from `node src/model_qa.js --gate --look --all bt_`.

**QA status:**
- All 29 GLBs PASS and I looked at every sheet. The final run came after the EXPECT sizes were added.
- **EXPECT:** sizes for every asset here are in `src/model_qa_geo.py`, in an `EXPECT.update({...})` block right after the main table (REFERENCE_V2 §12.3.6).
- **Not mine:** `bt_dock`, `bt_boat_skiff`, `bt_boat_trawler` and `bt_harbor_mouth` were made by other agents and have no EXPECT entry from me.

## Conventions (read first)

- **Axes:** the coordinates below are three.js (Y up). In the engine, +X is the boat's bow, and the boat's **front side (+Z) faces the camera** in a normal side shot. The DANIEL name is painted on both sides: NameF on +Z and NameB on -Z.
- **Scale:** sizes are in engine units (1 stud = 0.407 u; avatar H = 2.28 u). The kids are scaled 0.8 (Daniel) and 0.7 (Mia).
- **Floating hulls:** the boat origin is the **keel bottom**. To float a hull, place it at `y = waterY - Waterline.y`. The new boat's waterline is at 0.60 and the old boat's at 0.55.
- **Finding nodes:** find nodes by name with `C.node(asset, 'Name')`.
  - Every pivot below is an empty or group node, and its joined mesh is `<Name>_mesh`.
  - Rotate or move the **pivot**, never the `_mesh`.
- **Hand props:** these have a `Grip` empty and go through MV.weld; the body continues past the fist (prop +Y runs up the forearm).
  - oar, knife, name_bowl, paint_brush, paint_can, rope_throw, fish, lantern, boat_key, contract, wallet.
- **Materials:**
  - Glow* materials (lantern glass, monster eye) cast no shadow.
  - Tarp, contract and sign faces stay double-sided under the normaliser.
- **No skinning:** nothing is a SkinnedMesh, because place() clones scenes. All deformation is done with pivots or morph targets, and morph influences are per clone. All morph influences export at **0**.

---

## 1. bt_boat_new.glb: Dad's NEW boat

**Size and look:** 6.5 x 2.3 x 6.2 u (L x W x H with the mast), 12k tris.
- Red hull (#C8352E) over a dark blue-grey bottom, with a white boot stripe at the chine.
- Planked deck, white rail posts with a top rail round the bow pulpit, rub rails.
- Aft seat, hatch, bow cleat with a rope coil, wooden mast with shrouds and forestay, red pennant.
- **"DANIEL"** in chunky white brush letters with paint drips, on both sides at mid-hull.

**Nodes and pivots:**

| node | where (three.js) | use |
|---|---|---|
| `Boat` | root | whole hull |
| `NameF` / `NameB` | decals, front (+Z) / back (-Z) | hide both for an unpainted hull before the painting beat; `NameSpotF/B` (-0.5, 1.07, ±1.10) is the centre of the lettering |
| `PaintSpotF` | (-0.5, 1.07, 1.10) | where Daniel's brush touches the hull |
| `Sail` pivot | (0.90, 3.00, 0) at the mast | **rotation.y swings the boom and sail** (±0.6 for tacking). Children: `Boom`, `SailFurled`, `SailFull` (big belly), `SailSlack` (luffing). **All three sails are in the GLB, so hide two:** `SailFurled` under the tarp and on the dock; `SailFull` when sailing; `SailSlack` for the "wind dies" or monster beat. |
| `Tiller` pivot | (-3.02, 1.73, 0) at the stern | **rotation.y steers** (rudder plus tiller together, ±0.5). `TillerSpot` (-1.55, 1.13, 0) is where Dad sits and holds it. |
| `Waterline` | y 0.60 | float height |
| `DeckSpot`, `DeckSpot2` | (0.1, 1.13, 0), (-1.6, 1.13, -0.35) | stand points on deck |
| `RailSpotF` / `RailSpotB` | (0.3, 1.13, ±0.75) | lean on the rail, front or back side |
| `ClimbSpotF` / `ClimbSpotB` | (-0.2, 0.6, ±1.45) | a swimmer or climber grabs the side here |
| `LadderFootF` | (-0.5, 0, 2.0) | foot of bt_ladder when painting the name (on the dock, where the boat is in its cradle or on land) |
| `CleatBow` | (2.40, 1.40, 0) | mooring line end (bt_rope_moor) |
| `BowTip`, `SternTip`, `MastTop` | (3.1, 1.87, 0), (-2.9, 1.61, 0), (0.9, 5.9, 0) | camera targets, monster reach, pennant |

**Animation tips:**
- **Rocking:** rotate the boat root by rotation.x ±0.04 and rotation.z ±0.03 on slow sines.
- **Bob:** y ±0.05.
- **Sailing away:** move along +X and show the bow wave and wake from the scene.

## 2. bt_boat_tarp.glb: the tarp that blows off

**Placement:**
- One cloth mesh `TarpCloth` under a `Tarp` pivot, blue #1F6FD8 with a darker hem, 8k tris.
- **Same origin as bt_boat_new.** Place it with the boat's exact transform, ideally parented to the boat root so it rocks with it.
- At morph weight 0 it hides the whole name, the deck and the furled sail:
  - The hem sits 7 cm outside the hull.
  - There is a tent ridge over the furled boom.
  - The end flaps close the bow and the stern.

**Morph targets** (all 0 at rest; each one is a full shape, so crossfade between them):

| morph | shape | use |
|---|---|---|
| `Lift` | a narrow flap propped out at the stern end of the front side, so only a sliver of red shows | Dad peeks or teases ("not yet!"), keeping the name hidden |
| `Fold` | the whole front side rolled up to the ridge, so the full **DANIEL** name shows | the reveal, or a fallback when the fly-off is not used |
| `Billow` | wind under the front side, which puffs up | the gust starting |
| `Peel` | the front half flipped over the ridge to the far side, so the hull and name show | the tarp coming off |
| `Fly` | a free sheet 3.6–4.4 u up, flattened and lifted | the moment it leaves the boat |
| `FlapA` / `FlapB` | ripple ±0.45 u on y, phases 0 and π/2 | **add on top** of Billow or Fly: `FlapA = 0.5+0.5·sin(ωt)`, `FlapB = 0.5+0.5·cos(ωt)`, with ω ≈ 10–14 rad/s |

**Blow-off recipe** (about 1.6 s):
1. Billow 0→1 over 0.4 s, with the Flap ripple on.
2. Peel 0→1 while Billow goes 1→0 (0.35 s).
3. Fly 0→1 while Peel goes 1→0 (0.3 s), and start moving the **`Tarp` pivot**:
   - +Y 1–3 u and +X/-Z drift;
   - rotation.z tumbling by 0.6–1.2;
   - keep the Flap ripple on.
4. Fly the `Tarp` pivot off-frame, then hide it.

Set `frustumCulled = false` on `TarpCloth_mesh` while a morph is active (three.js does not grow bounds for morphs).

## 3. bt_boat_old.glb / bt_boat_broken.glb: the old boat

**bt_boat_old:** 5.1 x 2.0 x 2.9 u.
- Faded teal hull (#3B8D95) with patch boards and a cream rub rail.
- Wheelhouse with a red roof, glass windows and a door, a roof lamp.
- Outboard motor, green net pile with orange floats.
- Nodes: `OldBoat` (root), `Waterline` (y 0.55), `DeckSpot` (0.3, 0.92, 0), `WheelSpot` (-0.2, 0.92, 0), `BowTip`, `SternTip`.

**bt_boat_broken:** the same boat cracked in two at x ≈ 0.15, with splintered wood and broken-plank caps.
- **Halves:**
  - `HalfStern` is tilted stern-down.
  - `HalfBow` is tilted bow-up and turned away. They are separated by about 1 u, so the split reads at a glance.
- **Moving the halves:** they are separate pivots.
  - To sink one, lower it and rotate it further.
  - To "break" on camera, crossfade from bt_boat_old (same origin and same hull) to bt_boat_broken with a splash, then push the two halves further apart.
- **Empties:** `CrackSpot` (0.22, 0.6, 0) is the centre of the break; `DadSpot` (0.25, 0, 1.6) is where Dad stands sad, in front of the wreck.
- **Placement:** set its origin like the old boat's, at `waterY - 0.55`; the halves sit lower in the water by design.

## 4. Oars, anchor, ropes, knife

**bt_oar:** 2.3 u long, wooden shaft with a red blade tip.
- `Grip` near the top (0, 2.14, 0); the blade hangs down past the fist.
- For rowing, use two oars on the boat's rail and rotate them about the rail.

**bt_anchor:** about 1.9 x 1.2 x 1.2 u, iron #3A4149, with a rope run and a 4-ring coil.
- `RingSpot` (0, 1.12, 0) is where the rope ties on.
- Throw it overboard from the rail, then splash.

**bt_rope_coil:** a coil of rope on the deck or dock. It is static.

**bt_rope_throw:** a hanging rope, 12 chained segments of 0.3 u each.
- **Nodes:** `RopeSeg0` (top, at y 3.72) down to `RopeSeg11`, each one the child of the one above, with a ball at every joint.
  - `Grip` (0, 3.62, 0) is at the top, so Dad holds it like a lasso or hand line.
  - `EndSpot` is a child of the last segment (the knot end).
- **Bending:** rotate RopeSeg pivots in rotation.x/z and the rest of the chain follows.
  - A swing is a travelling sine down the chain.
  - A throw sets all segments to about 0 as the root flies forward.
  - To lie on the water, rotate segments 0 and 1 by ±1.4 and keep the others near 0.
- **Anchor rope:** for "an anchor with a long rope", weld `EndSpot` to bt_anchor `RingSpot`, or place the anchor at EndSpot's world position each frame.

**bt_rope_moor:** the mooring line from the dock bollard to the boat.
- **Layout:**
  - `Bollard` is at the origin.
  - The line runs +X for 2.4 u and sags, ending at `CleatEnd` (2.6, 0.42, 0).
  - `CutPoint` (1.4, 0.23, 0) is mid-line, where the knife cuts.
- **Placement:** put the bollard on the dock edge and turn it so CleatEnd lands on the boat's `CleatBow`, or scale x to fit.
- **The cut:**
  - `RopeDock` pivots at the bollard end (0.2, 0.36, 0) and `RopeBoat` at the cleat end.
  - Each half has a frayed tuft hidden inside the other half until the cut.
  - At the cut, drop the two ends: `RopeDock.rotation.z → -0.9` (falls toward the dock) and `RopeBoat.rotation.z → +0.9` (hangs off the bow).
  - Parent RopeBoat's world transform to the boat, so it leaves with the boat.

**bt_knife:** a small knife with an orange handle and a steel blade.
- `Grip` (0, 0.50, 0); the blade points down out of the fist.
- To cut, bring the blade edge to `CutPoint`.

## 5. Picking-day props

**bt_name_bowl:** the mayor's glass bowl (#A8D8EA, see-through), about 0.84 wide.
- It holds a heap of 40 folded paper slips with ink marks, plus one tall slip.
- **Empties:**
  - `Grip` (foot) for one hand;
  - `GripL` / `GripR` (±0.42, 0.30, 0) to hold it with both hands;
  - `SlipTop` (0, 0.75, 0) is where a hand reaches in and pulls a slip.
- For the pulled slip, use bt_contract scaled down, or a small card from the story kit.

**bt_pancakes:**
- A plate with a blue band and a stack of 7 pancakes, with syrup on top and running down, and a butter pat.
- Breakfast before picking day, Dad's bribe, etc.

**bt_paint_can:**
- A can of white paint with a blue label band and white drips, and a wire bail handle.
- `Grip` is on the bail.

**bt_paint_brush:**
- A red-orange wooden handle, a steel ferrule and bristles with white paint on the tips.
- `Grip`; the bristles point down past the fist.
- Touch the bristles to `PaintSpotF`.

**bt_contract:**
- A paper sheet that reads "PICKING DAY / CHILD: DANIEL / FOR: 1 NEW BOAT", signed DAD / MOM.
- Nodes: `ContractFace` (double-sided), `Grip`.

**bt_sign_deal:** a 2.4 x 1.6 board on posts that reads **"ONE KID = ONE NEW BOAT"**, total height 3.05. Node `SignFace`.

**Small extras:**
- **bt_boat_key:** gold key with a red float tag; `Grip`.
- **bt_wallet:** open brown wallet; `Grip`.
- **bt_glasses:** a loose copy of Daniel's black glasses, 0.5 wide, for when they get knocked off or are held up.
- **bt_ladder:** a wooden ladder, 2.9 tall, with white paint splats; `TopSpot` (0, 2.9, 0). Lean it on the hull at `LadderFootF` for the name-painting shot.

## 6. Sea monster (visible parts only, not gory)

Colours: dark sea teal #1E3640 and #162A33, with a slightly lighter ridge #2C4A57. The eye is yellow, glowing (GlowEye #F5D547) with a black slit pupil. The jaws have cream teeth and a dark purple mouth.

**bt_monster_back:** the huge back rising out of the water, 14 x 5.2 u, rising 3.4 u above the water, plus the fin.
- **Origin = water level** (`Water` empty at y 0): place it at `y = waterY` and raise it from -3.5 to 0 for the "rising" shot.
- **Nodes:**
  - `Back` (root);
  - `Fin` pivot (1.0, 1.4, 0), rotation.z ±0.15 to flex;
  - `Ridges`;
  - `EyeSpot` (5.4, 0.5, 1.2), where to put bt_monster_eye if it should sit on the head.
- **Motion:** slide it along X behind the boat for "something passing under"; roll it by rotation.x 0.05 as it surfaces.

**bt_monster_eye:** one huge eye in a dark mound with a brow, 3.0 wide, facing +Z (toward the camera).
- **Nodes:** `EyeMound`, `GlowSclera`, `Pupil` (0, 0.05, 1.30), and the `LidTop` pivot (0, 0.05, 0.78).
- **Blink:** the lid's rest pose is open. Rotate LidTop rotation.x from 0 to about +2.6 to close it, over 0.12 s, then reopen.
- **Looking around:** move the pupil ±0.25 in x/y, or scale it in x (0.6–1.4) for a pupil that narrows when surprised.
- **Placement:** use it in the water, close up (half under the surface), or on the back at EyeSpot.

**bt_monster_jaws:** the giant mouth coming straight up out of the water. It is 3.8 wide and 5.8 tall in all, with 3 u above water.
- **Nodes:**
  - `JawUpper` (+Z half) and `JawLower` (-Z half), both hinged at y -2.8 below the water line;
  - `SnapSpot` (0, 1.0, 0), the bite point;
  - `Water` (y 0).
- **Rest pose is OPEN:** JawUpper rotation.x = -0.3, JawLower = +0.3. **Setting both to 0 SNAPS SHUT** (12 interlocking teeth per jaw).
- **Recipe:** rise from y -4 to 0 under the old boat, then snap over 0.15 s, then sink. Use it with bt_boat_broken for the "monster bit the old boat" beat (cut on the snap). The teeth are cream cones, nothing gory.

**bt_monster_shadow:** a flat dark silhouette, 17.6 x 5.2, with side fins, #0D1E29.
- Lay it 2–3 cm above the water plane (the origin is its underside) and slide it under the boat.
- Use it for the top-down or high-angle "something huge under us" shot. Fade it in with material opacity.

## 7. Fish crates, fish, lanterns

**bt_crate:**
- A wooden fish crate (1.1 x 0.8 x 0.6), lid on.
- `StandSpot` (0, 0.62, 0), for a kid to stand on to see.

**bt_fish_crate:**
- An open crate with an ice bed and 8 fish (silver, grey and orange kinds).
- `TopSpot` (0, 0.60, 0). Stack two or three on the dock.

**bt_fish:**
- A single fish, 0.52 long, hanging by the tail from `Grip`.
- Dad holds it up proudly, or it flops: rotate the root by rotation.z ±0.3.

**bt_lantern:**
- A hand or deck lantern with a glowing amber `GlowLantern` glass.
- `Grip` is on the bail; `LightSpot` is where a PointLight goes.

**bt_lantern_post:**
- A dock lamp post, 2.76 tall, with a hanging lantern on an arm.
- `LightSpot` (0.6, 2.04, 0) for a PointLight. Use it for night or dusk dock shots.

---

## QA verdicts (final run, `node src/model_qa.js --gate --look --all bt_`)

All 29 GLBs PASS with no FAIL. The remaining WARNs are below; none are visible at story distances.

| asset | tris | WARN |
|---|---|---|
| bt_boat_new | 12.0k | degenerate (tiny slivers in the hull loft), holes (open deck well under the decals) |
| bt_boat_tarp | 8.0k | none |
| bt_boat_old | 4.7k | degenerate, holes |
| bt_boat_broken | 5.0k | degenerate, holes |
| bt_oar, bt_anchor, bt_rope_coil, bt_rope_throw, bt_rope_moor, bt_knife | 0.2k–9.9k | none |
| bt_name_bowl | 3.0k | holes (the open bowl rim), near-coplanar slips |
| bt_pancakes | 1.5k | z-fighting and near-coplanar between the syrup and the top pancake |
| bt_paint_can | 3.0k | near-coplanar (paint surface and rim) |
| bt_paint_brush, bt_contract, bt_sign_deal, bt_boat_key, bt_wallet, bt_glasses, bt_ladder | small | none |
| bt_monster_back | 4.0k | none |
| bt_monster_eye | 7.3k | holes (the cut face of the half-dome sits inside the mound) |
| bt_monster_jaws | 4.2k | holes, smooth-over-hard-edge on the teeth |
| bt_monster_shadow | 0.2k | non-manifold (a flat card by design) |
| bt_crate | 0.3k | z-fighting (tiny, at the lid board ends) |
| bt_fish_crate | 2.3k | near-coplanar (fish on ice) |
| bt_fish, bt_lantern, bt_lantern_post | small | none |

**In-context checks done** in a portable Playwright preview with the engine's day rig, normaliser and a water plane, at 270x480:
- **Tarp:** covered, Lift (name hidden), Fold (name revealed), Billow, Peel, Peel+Billow, Fly+FlapA.
- **Boat:** sailing with the kids on board, name close-up, stern and tiller.
- **Old and broken boats:** the old boat with Dad on deck, and the broken halves.
- **Monster:** the back and fin behind the boat, the jaws next to Daniel, the eye close-up, and the shadow top-down under the boat.
- **Rope:** the bent throw rope.

**Last fix:** renamed the tiller bar part to `TillerBar`, so the pivot node is exactly `Tiller` (it was exporting as `Tiller.001`).
