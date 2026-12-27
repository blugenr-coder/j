# #12 "The Fog Below": MODELS (audit + upgrade plan + the kit split)

What the user said after the set sheet (`docs/sets12/set_sheet_vs_lake.jpg`): **"make the models A LOT better quality. Make the
bridge and building falling down, make all of the models better."**

This file lists every model you can see in the #12 sets. For each one it says what looks cheap, the upgrade plan, and who owns
it. It also documents the kit split (section 4). This pass upgraded **nothing**. Every image in it was looked at.

## 0. How to check a model (every model agent)

- **The same 20 fixed lenses for before and after:** `web/test/models12.js` (no drift, no sub-shots):
  `TEST=models12 STILLS=<dir> SHOTS=0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19 FRAC=0.5 node src/render.js stills 540 960`.
  The views are: 0 porch, 1 town wide, 2 fog sea, 3 storm hang, 4 school, 5 shop, 6 party, 7 walk branch, 8 homeStorm bridge,
  9 neighbours, 10 village money shot, 11 square, 12 lanes, 13 fog ceiling, 14 hands field, 15 the house falling
  (`homeFall(1.15)`), 16 the crack branch snapping (`snap(0.7)`), 17 Mom + bracelet, 18 village trunk / roots, 19 storm ladder.
- The staging lenses (STAGING.md angles) are in `TEST=sets12` (views 0-20, plus clips 11 and 24-26) and `TEST=design12`.
- Make `before.jpg` / `after.jpg` from the same view numbers at 540x960 and crop the details. Page errors must be 0. Never render
  at 1080.
- Today's views: `docs/models12/audit_views.jpg` (models12), `audit_staging_views.jpg` (sets12), and the crops
  `audit_crop_decks_bridges.jpg` (views 0 / 6 / 9), `audit_crop_fall_crack_hang.jpg` (15 / 16 / 3),
  `audit_crop_roots_ladder_square.jpg` (18 / 19 / 11).

## 1. Fixed things every upgrade must keep (staging depends on them)

- **Fog:** `Y_FB = 16`, `Y_FT = 30` (m12/fog.js). The hands field stands at feet y 27.0-27.5.
- **Trees** (x, z, r): T0 (0, 0, 6.5) home, T1 (-30, 22, 6.0) storm, T2 (38, -16, 7.5) school, T3 (-40, -26, 6.5) shop,
  T4 (8, -52, 7.0) party, and T5-T9 plus the far ring (m12/trees.js `buildGiants`). **The trunk surface must stay within
  r ± 0.15 at every deck and branch height.** Decks are cut round `T.r + 0.08`, and branches start at `T.r - 0.75`.
- **Deck tops** (feet heights): HomeDeck 62, SchoolDeck 70, ShopDeck 58, PartyDeck 66, StormDeck 50, and the neighbours at
  54 / 74 / 50 / 78 / 64. The plank top surface must stay exactly at y.
- **Branches** (`at(u)` = feet points on the top centre line): the walk branch has top 58 and w 1.8. The crack branch has
  top 57, w 1.6, and breaks at u 0.55. The storm branch has top 40, **w 1.6**, and direction 0.25 rad from T1. `SET.hang`
  uses `b.w / 2` as the side face Daniel hangs against. Near u 0.4-0.6, keep the side faces flat at ±0.8 and the top flat
  at 40 over the middle ~1.2.
- **Bridges** (`SET.bridges.*.at(u)` = the plank top) keep their end points, sag and width 1.9. The ladder's `at(u)` stays
  `SET.ladderStorm` (-26.5, 50, 31.4), 10 long.
- **Village:** `MAP.Catch` ≈ (-28.1, 0, 37.0). The floor is y 0. Nothing may be placed within r 9 of the catch spot, or on
  the T1 side (~187°).
- **Exports and names** that sets.js, the acts and the cast use: `SET.kit.{tree, branch, breakBranch, deck, ropeSeg, bridge,
  ladder, rope, lanternString}`, `SET.trees`, `SET.T`, `SET.home` (`g`, `deck`, `house`), `SET.homeFall(k, o)`,
  `SET.homeFallBridges`, `SET.walkBranch`, `SET.crackBranch` (`snap`, `piv`, `crack`, `spl`), `SET.storm`, `SET.stormFork`,
  `SET.stormRope`, `SET.ladderStorm`, `SET.bridges`, `SET.villageHouses`, `SET.fogSlab`, `ST.breakables`, `ST.mats`,
  `ST.lanternMats`, `ST.fogLook`, `ST.fogFrame`, and the MAP anchors.
- **Rigs reset every frame:** reset() in sets.js restores what `home()` registered: breakables (piv / crack / spl), `SET.home.g`,
  the bridges' `g`, the tree crowns, `SET.stormRope` and `SET.braceletLoose`. A new moving part (falling planks, debris, a
  snapped rope) must be registered with `home(o)` or be set completely by its rig every frame. Rigs must be deterministic:
  pure functions of k / E.T and seeded `E.hash`, with no frame-stepped physics.
- **Performance:** a 1080 frame must render in < 2 s. Prefer merged geometry: one mesh per material per model, or
  InstancedMesh for repeats (planks, rungs, leaves). Today there are thousands of small planks and tubes (see 3).

**Any coordinate change must be announced here first.** None so far.

## 2. The audit: every visible model

The style target is the lake's bpy kit (`/home/user/j/shorts/lake/src/models/kit.py` `box(bevel=0.06)`, `houses.py`,
`kit_nature.py`, `kit_festival.py`): bevelled blocks, trims, two or three layered materials per object, and a dark-in-the-
corners / light-on-the-edges baked feel, while staying blocky Roblox. bpy 5.3 imports as a Python module here
(`python3 -c "import bpy"`): write `src/models/t12_*.py` -> `assets/t12_*.glb` like the lake kit, then add the names to
sets.js `ASSETS`.

Priority: **A** = on screen in most shots, or something the user named. **B** = clearly visible. **C** = background.

### 2.1 Trees: `web/story/m12/trees.js`, owner: **the trees part**

| # | model | what looks cheap today (views) | upgrade plan | prio |
|---|---|---|---|---|
| T-1 | **giant trunk** (`KIT.tree`: one 28-sided smooth cylinder + a canvas bark texture) | It reads as a plank-wrapped pole or a brick chimney, not a tree. The silhouette is perfectly smooth and straight. The texture is flat paint with no relief: vertical stripes that look like planks (models12 7, 18, 19; sets12 13-15, 19). It never changes along its 150 u. The top just ends inside floating leaf boxes. It is the biggest thing in almost every frame. | bpy `t12_trunk` (3 variants, scaled per r): **geometry** bark of bevelled vertical plates with deep grooves (Roblox blocks, not noise), slight per-plate depth jitter (±0.12, within the r ± 0.15 rule), a few burls / knot holes, a moss band at the fog line, a slow taper and a gentle lean above y 90. Two or three bark tones as vertex colour or a baked texture, with darker grooves and lit plate edges (baked-AO feel). Keep the trunk axis at (x, z) and the radius at deck heights. | A |
| T-2 | **root flare + roots** (a cone frustum + 6 plain boxes, `branchM`) | You can see the seam ring between the flare and the trunk at y 7. The roots are 6 identical straight boxes tilted 0.32 rad. Their cut ends hover over the cobbles, and their texture is the rotated plank bark (models12 18, sets12 12 / 15 / 19). It reads as crates leaning on a pole. | Part of `t12_trunk`: buttress roots that grow out of the flare (one continuous mesh, no seam), each 2-3 tapering bevelled segments bending down into the ground, with a few small roots and stones at the foot. They must stay outside the catch zone (r 9 round MAP.Catch; T1's roots are the nearest: check the r * 2.15 + 1 circle `trunkHit` uses). | A |
| T-3 | **leaf crown** (9 flat-colour boxes floating round the trunk top) | Floating green blocks with no branches holding them. There are only 2 flat colours, so from the town wides they read as cubes stuck on poles (models12 1, 4, 5, 6; sets12 4-7). | bpy `t12_canopy`: thick limbs out of the trunk top, carrying clusters of bevelled leaf blocks (3 greens, a lighter top, a darker underside, a few holes), plus some hanging vines. It keeps the `crown` group pivot (top - 34), so SET.wind still rocks it. Use a few instanced variants. | A |
| T-4 | **branch** (`KIT.branch`: the walk branch, the storm branch, the storm fork, and every deck-less branch) | A long rectangular beam. The bark texture is turned 90° so it reads as planks or a wooden board (models12 3, 7; sets12 9, 10, 17). It goes into the trunk as a box with no collar. The tip is a small box with one green cube. The storm branch, which carries lines 13-20, looks like a plank shelf. | bpy `t12_branch` (or rich three.js): a blocky 8-sided bevelled limb, with a collar flare where it meets the trunk, bark plates running along it, two or three side twigs and leaf tufts, and a tip that splits. **Keep `top` and `w`:** the top centre line stays flat at y (feet), and the storm branch's side faces stay at ±0.8 over u 0.35-0.65 (the hang). Taper only past u 0.75. | A |
| T-5 | **the breakable branch** (`KIT.breakBranch`: inner box, outer box on a pivot, black strip crack, 4 pale splinter boxes) | Same box look as T-4. The crack is thin flat black strips. The snapped faces are flat pale boxes. The outer part swings down as one rigid box with a green cube on it (models12 16, sets12 5-7). It is a rotating plank, not a branch breaking. | Upgrade the trees part's geometry: the same limb as T-4, split at u 0.55 into two meshes with **jagged interlocking fracture ends** (pale inner wood, long splinters). The crack opens as real notch geometry plus a decal. The **break/fall motion** goes to destruct.js (D-3). Keep `snap(k)`'s meaning and `piv` / `crack` / `spl` (reset). | A (user: "make the ... falling down") |
| T-6 | **far forest** (18 trunks out to r 240) | The same flat cylinders, which is fine at distance. The canopies are the same floating boxes. | They get T-1 / T-3 automatically. Use the cheapest variant (no roots, few plates). | C |

### 2.2 Bridges, decks, ladders, ropes: `web/story/m12/bridges.js`, owner: **the bridges part**

| # | model | what looks cheap today | upgrade plan | prio |
|---|---|---|---|---|
| B-1 | **plank decks** (`KIT.deck`: HomeDeck, School, Shop, Party, Storm, 5 neighbours) | Every plank is the same height, width and colour, from one tiling canvas texture, with no gaps, nails or bevels. The rim beams are plain boxes. The posts are bare 0.24 sticks with a thin tube rail between them (crop `audit_crop_decks_bridges`: porch, party). The underside braces are single boxes that stop in the air. The deck edge is a flat slab with no trim board. | Per-plank variation from a seeded hash: tone ±6 %, length offsets, 0.03 gaps, bevelled ends, nail dots, worn edges. A fascia trim board round the edge. Visible joists underneath. Posts with caps and a rope wrapped 2-3 turns where the rail ties on. A thicker twisted hand rope (texture or a twisted tube). Braces that go into the bark with a bracket, plus a hanging lantern hook. **The top surface stays at y.** One merged mesh per deck (performance). | A |
| B-2 | **rope bridges** (`KIT.bridge`: homeSchool, homeShop, homeStorm, schoolParty, shopParty, homeT5) | Identical evenly spaced planks. Smooth untextured rope tubes. A suspender on every 3rd plank. **The ropes start and end in mid-air at the deck edge with no anchor posts** (crop: party bridge). There are no knots or lashings. | Anchor posts on both decks with the ropes wrapped round them. A lashing knot (small bevelled torus or box wrap) at every plank and both foot ropes. A twisted rope texture. Seeded plank variation: tone, ±2° tilt, a few cracked or **missing** planks (never at the u values staging walks on: check STAGING lines 4, 12). Netting or side ropes between the hand rope and the foot rope. Keep `at(u)` (plank top). One InstancedMesh for planks and lashings per bridge. | A |
| B-3 | **rope ladder** (`KIT.ladder`, SET.ladderStorm) | Two thin smooth cylinders and flat box rungs. It hangs in front of the trunk as if pasted on (models12 19). | Twisted side ropes, round bevelled rungs with a knot at each end, a tie-off round a deck post at the top, and a slight sway (wind). Keep `at(u)`. | B |
| B-4 | **hanging rope** (`KIT.rope`, SET.stormRope) | A plain cylinder. | A twisted rope with 3-4 hand knots, frayed at the end. Keep the origin at the top (it swings from there). | C |
| B-5 | **rope rail segments** (`KIT.ropeSeg`) | Smooth tubes. | The same twisted rope look as B-2. | B |

### 2.3 Tree houses: `web/story/m12/houses.js`, owner: **the houses part**

| # | model | what looks cheap today | upgrade plan | prio |
|---|---|---|---|---|
| H-1 | **the family's tree house** (lake `house_c` at 0.8 on HomeDeck, two lantern posts) | The house itself is a good lake model. But it is a suburban brick house set down on a plank slab, with nothing that makes it a tree house (models12 0, 17; sets12 0). Behind it the trunk is just a smooth pole. | Tree-house dressing, all inside `SET.home.g` so homeFall carries it: a plank skirt hiding the house base, support struts from the deck to the trunk, a branch reaching over the roof with leaves, a rope pulley with a bucket, window boxes, a hanging lantern string on the porch, a doormat, a rope coil (`bt_rope_coil`), and a small water barrel. Keep `MAP.HomePorch` (0, 62, 17), the DeckW / DeckE points, and the open south gap. | A |
| H-2 | **school / shop / party / 5 neighbours** (cw_school, ho_shop, ho_party + props, house_a/b/d) | Good lake / s7 GLBs, but the same "house on a slab" look. The neighbours' decks are bare round the house (models12 4, 5, 6, 9; sets12 4). | The same dressing kit as H-1 (struts, skirt, branch-over-roof, lanterns). The party deck gets bunting between trunk and posts. The school deck gets a rope swing. | B |
| H-3 | **SET.homeFall** (the rigid deck + house tip and drop) | **The user asked for this:** "make the building falling down". Today the whole group tips round the back edge as one rigid piece and drops, and the bridges swing down rigidly about their far end, planks and hand ropes staying straight (models12 15, sets12 8). Nothing breaks. | Moves to destruct.js: D-1 and D-2. The houses part only makes the house and deck **breakable**: separate named pieces (deck halves, posts, porch, roof, chimney) so that D-1 can move them. | A |

### 2.4 Lower village + lanterns: `web/story/m12/village.js`, owner: **the village part**

| # | model | what looks cheap today | upgrade plan | prio |
|---|---|---|---|---|
| V-1 | **floor** (grass plane 860 + a cobble circle r 17 + a backdrop ring) | The cobble disc has a hard circular edge on the grass. There are no paths to the houses, and the grass is uniform (models12 10-12). | Cobble paths and lanes from the square to every house door, a kerb ring of stones round the square, grass tufts (`nt_grass_tuft`), flower beds, fences (lake `kit_street` / `kit_festival`), a well, and a cart. Nothing inside r 9 of the catch spot. | B |
| V-2 | **trunks in the village** | T-1 / T-2 (they dominate views 10, 11, 13, 18). The trunk tops fade into the ceiling as a dark smear. | T-1 / T-2. In the village, add lanterns nailed to the trunks, a door in one trunk, and a ladder stub going up into the fog (a hint). | A |
| V-3 | **lantern strings** (`KIT.lanternString`: plain cylinders, a cap, and a tassel) | Plain cylinders. They read well at night, but as tin cans up close (models12 13). | Ribbed paper lanterns (lathe with 6-8 ribs, as in `kit_festival.py`), a little inner glow gradient, small rope knots on the string. | B |
| V-4 | **lantern posts** (lake `bt_lantern_post`), **houses** (lake house_a-d), **small trees** (lake `tree`), **bushes**, **picnic table**, **crates** | Lake models. These are the quality bar and are fine. | Keep them. Add more variety (lake `kit_nature`: `nt_oak`, `nt_pine_tall`, already in ASSETS), benches, and washing lines between houses. | C |

### 2.5 Fog: `web/story/m12/fog.js`, owner: **the fog part**

| # | model | what looks cheap today | upgrade plan | prio |
|---|---|---|---|---|
| F-1 | **the fog layer** (volume slab + the patched fog chunk) | From above it reads well (a bright soft sea: models12 1, 2). Where a trunk enters it there is a hard horizontal soft band at the same height on every trunk (models12 2, 4, 8). **From below the ceiling reads as a flat blue sky:** no lobes and no glow structure (models12 13, sets12 11 / 14 / 15 / 19). | Stronger, larger underside lobes from below, plus the village's warm glow pooling under it. Short soft "god-ray" sheets where the lanterns light it. Break up the trunk-entry band with per-trunk noise offsets. Optional: a few slow drifting fog wisps (a fogged sprite layer) at the square. Keep Y_FB / Y_FT. | A |

### 2.6 Kept in kit12.js

| # | model | note | owner |
|---|---|---|---|
| K-1 | **yellow bead bracelet** (15 beads on the arm block) | It reads in the medium shot (models12 17). Fine. | cast part (only if asked) |
| K-2 | **hands field** (160 instanced dark arms-up villager silhouettes) | From above it reads as scattered dark debris on the fog (models12 14, sets12 10), not as hands reaching. | cast part (`buildHands`), with the fog part (its crisp top `sfH.w`) |
| K-3 | **storm wind** (`SET.wind`) | Not a model. Bridges rock rigidly. | bridges part (bridge sway shape), when B-2 is done |

### 2.7 Destruction: `web/story/m12/destruct.js` (empty today), owner: **the destruction part**

The user explicitly asked: **"Make the bridge and building falling down."**

| # | rig | plan |
|---|---|---|
| D-1 | **the tree house falls** (line 11, `SET.homeFall(k)`) | Keep the signature and the k phases (0-0.25 the supports crack: a sag plus splinters popping; 0.25-1 it tips; > 1 it falls). Add: the braces snap one by one (seeded order), with pale fracture ends. The deck **splits in two** along a plank seam. The house slides and tilts off the outer half. Debris falls with seeded spin and free fall: planks, shingles, a lantern, a chimney top. Dust and leaf bursts are optional. It must be a pure function of k. Every piece is registered with `home()` or reset by the rig. Keep the rule from sets12 8: nothing passes through a bridge. |
| D-2 | **the bridges fall** (homeSchool, homeShop, homeT5 on line 11, `SET.homeFallBridges`) | Today: a rigid swing about the far end. New: the home-end anchor snaps, and the bridge becomes a **hanging chain** from its far end. Each plank follows a deterministic swinging catenary (a pendulum chain parameterised by k, `at` per plank). The hand ropes flail. 2-4 planks break loose and fall into the fog, spinning. Keep `homeStorm` intact (the family is on it). |
| D-3 | **the branch snaps** (lines 5-7, 10, `crackBranch.snap(k)`) | The crack grows with real notch geometry (T-5). At 0.3 the fracture opens with splinters bending. The outer part swings on the fracture and falls (k > 1) with bark chips and leaves trailing. Keep `snap(k)`'s meaning (STAGING lines 5, 6, 7, 10 rely on it; Mom rides `piv` in 6). |

## 3. Performance notes for the upgrades

- Frame time was not profiled in this pass (the first 540 still, with shader compile, logs ~4 s). Decks and bridges are
  many separate meshes (one per plank, post, rope segment and suspender). An upgrade that adds detail should merge
  per material (`BufferGeometryUtils.mergeGeometries`, or bpy-side joins) or use InstancedMesh. Do not add more draw calls.
- Only the 360x640 clip and 540x960 still routes are allowed here. Estimate 1080 cost from the 540 frame time (x ~3).

## 4. THE KIT SPLIT (done this pass): `web/story/kit12.js` -> `web/story/m12/`

The kit was cut into modules with **identical behaviour**. Code was moved verbatim, and the scene-graph build order is
unchanged.

| file | what | exports |
|---|---|---|
| `m12/util.js` | `M()` / `mesh()` helpers | `kitUtil(E)` |
| `m12/trees.js` | bark / branch / leaf / crack materials, `KIT.tree`, `KIT.branch`, `KIT.breakBranch`; the sets: T0-T9 + far forest, walk + crack branches, storm branch / fork / rope | `kitTrees`, `buildGiants`, `buildHomeBranches`, `buildStormBranch` |
| `m12/bridges.js` | plank / beam / rope materials, `KIT.deck`, `KIT.ropeSeg`, `KIT.bridge`, `KIT.ladder`, `KIT.rope`; the town bridges + StormDeck, the storm ladder | `kitBridges`, `buildTownBridges`, `buildStormLadder` |
| `m12/houses.js` | the family's tree house + `SET.homeFall`; school, shop, party, neighbours | `buildHome`, `buildTownHouses` |
| `m12/village.js` | `KIT.lanternString`, the glowing lantern post helper, the lower village | `kitVillage`, `lanternKit`, `buildVillage` |
| `m12/fog.js` | THE FOG LAYER | `Y_FB`, `Y_FT`, `buildFog` |
| `m12/destruct.js` | empty: the falling rigs go here (2.7) | `buildDestruct` (no-op, called last in buildSets) |
| `kit12.js` | imports the modules; `buildKit` (kit modules, `ST.mats`, SET.wind, the bracelet, **the arm / leg aims + contact rigs: the cast part's section, untouched**, the silhouette tint, then `buildFog`); `buildSets` (calls the set builders in the original order); `buildHands` (unchanged) | `buildKit`, `buildSets`, `buildHands`, `Y_FB`, `Y_FT` (unchanged for sets.js) |

**The order inside buildKit** is: kitTrees, kitBridges, ST.mats, kitVillage, wind, bracelet, aims, silhouette, buildFog.
**The order inside buildSets** is: lanternKit, buildGiants, buildHome, buildHomeBranches, buildTownHouses, buildTownBridges,
buildStormBranch, buildStormLadder, buildVillage, buildDestruct. (The only reordering is the kit materials' creation order:
the tree materials come before the plank / beam / rope ones. It made no pixel difference.)

**Verified (byte-identical JPEGs, page errors 0):** a frozen snapshot of s12 was rendered with the old single-file kit and with
the split kit. Each was 540x960, FRAC 0.5:
- `TEST=models12` views 0-19: 20 / 20 identical (max pixel diff 0)
- `TEST=sets12` views 0-20: 21 / 21 identical
- `TEST=design12` views 0-20: 21 / 21 identical

The live project was then split with the same generator, and its files are identical to the verified snapshot.
`TEST=models12` on the live project matches the pre-split images 20 / 20 byte for byte. Plain stills 0, 11, 16, 24, 40 and
`TEST=sets12` 0, 3, 10, 15 also render with page errors 0. Scratch: `/tmp/claude-0/s/949951425115/scratchpad/s12t/models/`:
`before/`, `after/`, `ts_before/`, `ts_after/`, `td_before/`, `td_after/`, `live_views/`. The generator is
`tool/split.py`, and the single-file kit as it was before the split is `kit12.orig.js` there.

**Rules for the module owners:** each part edits only its own module. kit12.js's aims section belongs to the cast part (with
cast12.js). A new GLB goes in sets.js `ASSETS`, which is shared: add a name, never remove one. Coordinate changes go in
section 1 first.

## 5. TREES part (web/story/m12/trees.js): what was upgraded

Only `web/story/m12/trees.js` was changed. No GLB was added and nothing was added to sets.js `ASSETS`. Everything is
procedural three.js geometry, a pure function of `E.hash` seeds. **No coordinate or export changed.** T0-T9, the far ring,
`top`, the crown pivot (top - 34), `SET.trees` / `SET.T`, `KIT.tree / branch / breakBranch` signatures and return fields,
`at(u)`, `b.w` / `b.h`, `snap(k)` and its `piv` / `crack` / `spl` / `capO` / `outer` all stay the same. New:
`KIT.leafClump(parent, pos, radius, seed, blocks)` is a blocky leaf cluster that other parts can use, for example for a branch
over a roof. Also new: `kitTrees` returns `barkVM` / `leafVM` (the vertex-colour bark and leaf materials) as well as the old
materials.

Each model is one merged BufferGeometry per material. The faces are flat-shaded and carry per-vertex colours for a baked-AO
look (dark plate feet and side faces, lit ledges and tops), multiplied by a mottled grain map.

- **Trunk:** a dark inner core (the furrows) wrapped in staggered bark plates.
  - The plates have uneven widths, random lengths and cross gaps. Each one has a lit ridge facet, a shaded facet and two dark
    bevel sides, and the plates spiral slightly round the trunk.
  - **The surface stays within r ± 0.15 from y 14 to y 92.** The plates sit between r - 0.08 and r + 0.11.
  - Below y 12 it flares out to 1.62 r at the ground; the old flare was 1.55 r and it is now one surface, with no seam. Above
    y 92 it tapers to 0.8 r at the top.
  - Moss shows (sparingly) round the fog line and at the foot. There are burls with dark knot holes at the village foot and
    the upper trunk. There are no flush holes in the deck band: in round 1 they looked like hex nuts.
  - Hero trees have 3 climbing vines: flush in the deck band, with ivy clusters only below y 14 and above y 92.
- **Roots:** 8 buttress roots on each hero tree and 5 on each far tree. Each is one tapering loft out of the flare that bends
  into the ground, with bark ridges on top, and the hero trees have stones between the roots. The furthest reach is 2.0 r,
  inside the village's `r * 2.15 + 1` circle. **No root or stone ends within 10.5 of MAP.Catch**, so T1 has no roots on its
  catch side (village view 18).
- **Crown:** 6 limbs (4 on far trees) grow out of the trunk top and fork. They carry clusters of bevelled leaf blocks in
  5 greens, with lit tops and dark undersides. A big top dome and a ring of masses hide the trunk top. Vines and grey moss
  beards hang from the limbs.
- **Branch (walk / storm / fork):** a bevelled 12-point section.
  - **The top is flat at y over the whole length**, split into 3 bark strips in the plane, so nothing pokes up. **The side
    faces are flat at ±w/2 out to u 0.75.** The hang and slip rigs are unchanged.
  - There is a collar flare at the trunk (sideways and downward only), and raised bark ridges underneath. There are side
    ridges only below u 0.22 and above u 0.8. It tapers past u 0.75 and ends in a forked tip.
  - Leafy branches have twigs at u 0.9 / 0.97 that point out and down (clear of the kid at u 0.85 in sets12 20), leaf tufts and
    moss beards. Bare branches (the storm branch and its fork) get dead stubs low on the side instead.
- **Breakable branch:** the same limb, with an inner and an outer part that end in 4 x 3 interlocking pale wood teeth. The
  teeth are hidden inside the limb while it is whole and show as the wedge opens.
  - The crack is a jagged dark line, widest in the middle, across the top and down both sides, with pale fibres lifting
    along it.
  - The `spl` / `capO` groups now hold 9 + 9 long bent pale splinters, one set on each fracture end.
  - The motion of `snap(k)` is unchanged. Destruct (D-3) can wrap it.
- **Performance:** the far forest (18 trees) casts no shadows. A 20-still models12 run took 22.8 s before and about 27-29 s
  after, on 4 shared cores with startup included, so roughly +0.2 s per 540 frame. No 1080 frame was rendered (that is not
  allowed here), so **< 2 s at 1080 is not proven.**

Images (540x960 stills, FRAC 0.5, rendered on a frozen snapshot with only trees.js swapped, page errors 0 on every run):
- `docs/models12/trees_before_after.jpg`: models12 views 1, 2, 4, 7, 3, 14, 16, 18.
- `trees_crop_trunk_roots.jpg`: views 4 and 18, cropped.
- `trees_crop_crown_crack.jpg`: views 1 and 16.
- `trees_sets12_before_after.jpg`: sets12 views 0-20. Views 5, 6, 7 and 20 are from the final version; the others are from
  the version just before the twig move.
- Scratch: `/tmp/claude-0/s/949951425115/scratchpad/s12t/trees/` (`before/`, `a1`..`a6/`, `sb/`, `sa/`, and `trees.orig.js`,
  the file as it was before this pass).

Two rounds. After round 1 these were the cheapest-looking details, and each was fixed:
1. Bright green moss stripes everywhere: less moss, duller.
2. Vine leaves read as ladder rungs: they are now sparse, irregular ivy clusters.
3. Flush knot holes read as hex nuts: removed, and the burls are now irregular 11-point shapes.
4. The village flare read as brick: long plates that follow the flare.
5. The canopy was too sparse: bigger, denser masses.

After round 2 I also fixed a cactus-spotted leaf texture and a leaf clump that blocked the camera in sets12 view 20.

**Still weak / not done:**
- From mid distance the trunk still reads partly as vertical boards, a better version of the old look rather than a
  different one.
- The branch tops are smooth tone strips, because they have to stay flat for walking.
- No leaves are lit by lanterns.
- No lean on the upper trunk, because the crown pivot is fixed.
- Leaf blocks near a wide lens look like rounded "pickles".
- The 1080 frame time has not been measured.


## 6. HOUSES PART (done, round 1 + 2): `web/story/m12/houses.js`, `src/models/t12_houses.py`

**New bpy kit** `src/models/t12_houses.py` (`python3 src/models/t12_houses.py [-- home a b c]`) builds 4 GLBs in lake house units
from the lake `houses.py` parts (window, door, lamp, railing, gable, textures), placed at **scale 1.2** (`HOUSE_S` in
houses.js) so the doors are 1.56 x 2.88 and fit Dad (2.70):
- `t12_home` (the family's tree house, ~14k tris, 48 primitives): a log cabin (round-log texture with chinking, stacked
  log-end corners, a timber sill), a red shingle roof with real stepped shingle courses, rafter tails, purlin ends and a
  ridge cap, a front cross-gable with a round attic window, shuttered windows with curtains and flower boxes, a hooded door
  on timber knee brackets with two lanterns, a plank stoop + doormat, two warm bulb strings under the front eave (LampGlass:
  they glow at night), a fieldstone chimney (W), a hay-loft door + a pulley beam + wheel + rope + bucket (E, the bucket hangs
  just outside the deck edge, x ~8), and two pairs of knee braces from the back wall into T0 (ends at z ~5.3, 0.7 inside
  the bark).
  Separate nodes for the falling rig: **`SET.home.parts.{body, roof, stoop, chimney, pulley, braces}`** (three Groups under
  `SET.home.house`). `SET.homeFall` itself is unchanged (still the rigid tip/drop): the destruction part (D-1) can move these.
- `t12_cabin_a` (A-frame, green roof, balcony on brackets, pulley), `t12_cabin_b` (two-storey blue board cabin, a balcony on
  3 brackets, stone chimney), `t12_cabin_c` (wide log cabin, shed-roof porch on posts with railings, lean-to woodshed with a
  log stack, stone chimney). Nodes: Body, Roof (a, c: in Body/Extra), Extra.

**houses.js changes:** `house_c` -> `t12_home` at (0, 62, 11.1), ry 0, scale 1.2. The 5 neighbours use the cabins
(T5 c, T6 a, T7 b, T8 a, T9 b) at 1.2 and now **face away from their trunk** (the lake houses faced into it), set 0.5 off the
deck centre: `SET.cabins = [{ g, P, ry, name }]`. School / shop / party are untouched. sets.js `ASSETS` += the 4 names.

**Coordinates kept:** HomeDeck, MAP.HomePorch / HomeDeckW / HomeDeckE, the open S gap, bridge ends. The home's footprint in world
units: front wall z 13.9 (as house_c), stoop to z 14.6 only for |x| < 1.4, side walls x +-5.1 (+ log ends 5.5), chimney to
x -6.3 at z 10.0-11.6 (behind the homeShop landing at z 13.5), the back wall z 8.4. The hook staging (Dad x 2.2-2.6 z 15.4-15.5,
Mia x -2.6 z 15.8, Mom z 15.5) stays clear. **No coordinate change.**

**Check views:** new `web/test/houses12.js` (`TEST=houses12`, views 0-8: home front night, E side + pulley, W side + chimney,
back braces, roof, cabins c / a / b, family on the porch). Images: `docs/models12/houses_before.jpg` /
`houses_after.jpg` (models12 views 0, 1, 9, 15, 17), `docs/models12/houses_close_after.jpg`. Page errors 0 on models12,
sets12 (0, 1, 8) and houses12.

**Round 2 (the 5 cheapest details after round 1, fixed and re-checked):** (1) the chimney read as a pale grey column ->
irregular fieldstone in 5 dark warm tones over near-black mortar (linear colour factors were the cause); (2) the door hood
was oversized and its brackets read as hanging sticks -> a smaller hood on post + diagonal knee brackets, lanterns moved out;
(3) the bucket hung under the deck, invisible -> it hangs at rail height outside the deck edge, plus a hay-loft door and a
rope cleat; (4) the bulb strings were hidden inside the soffit -> moved under the real eave line (z 2.74 hu) and enlarged;
(5) white soffit slivers of the cross-gable poked through the main roof -> soffit off.

**Not done (houses part):** school / shop / party keep their lake / s7 models (no tree-house dressing added by me);
`SET.homeFall` breaking apart is the destruction part's (it can use `SET.home.parts`); perf: +~65 draw calls in total for the
6 cabins (home 48 primitives vs house_c 23), not profiled at 1080.

## 5. BRIDGES, DECKS, LADDERS, ROPES + PLATFORM DRESSING (bridges part, done): `web/story/m12/bridges.js`

All rich three.js geometry built in code (no new GLB: every bridge / deck has its own end points, sag and size, so the
pieces are generated to fit). Deterministic (seeded `E.hash`), merged per material per model or instanced.

**What changed (B-1 .. B-5 + the dressing):**
- **Look kit:** a chamfered (bevelled) box generator, box-projected UVs, a drawn wood-grain texture (grain lines, knots) used as
  map + bump, a twisted 3-strand rope texture (map + bump) on every rope, and baked vertex colours on every piece: dark at the
  bottom (AO), lighter chamfer edges, dark undersides, darker board sides (so the gaps read from below without a brick look).
- **Decks (B-1):** staggered boards of seeded length (2.4-4.2), tone and weathering (grey / reddish boards), 0.05 gaps, bevelled
  ends, nail heads; fascia trim boards round the edge (N / S run past the corners); joists (along Z, every ~2.1) and girders
  (along X) underneath; a fan of 3 braces into the trunk from bolted brackets on the bark, iron straps; rail posts *outside* the
  fascia (not on the walkable surface) with caps, rope wraps, two twisted hand ropes with sag. One merged mesh per material.
- **Openings:** every bridge end and the ladder top calls `KIT.openAt`: the deck it lands on gets an opening (no rail across the
  bridge mouth any more - before, homeSchool / homeShop / homeStorm had the deck rail rope straight across their mouths), tall
  lashed anchor posts on both sides and a hanging iron lantern (glass material in `ST.lanternMats`). Per bridge end:
  `o.endA / o.endB = { anchor: 'tall' | 'short' | 'none', lantern }`. **homeStorm and homeT5 leave the porch edge right under
  the hook lens (sets12 0, camera (1.6, 63.6, 21.6)): their home ends have no posts and no lantern (the ropes are lashed round
  the fascia), so nothing blocks the hook** (checked: `hook.jpg` in the scratch dir).
- **Rope bridges (B-2):** plank units = one InstancedMesh each for planks, lashings (2 rope wraps per end round plank + foot rope)
  and nails; seeded roll +-2 deg, yaw, side shift, width / depth and tone. Twisted foot and hand ropes, vertical side ropes every
  2nd plank with knots, zigzag netting between them, ends tied to the anchor posts. No missing planks (staging walks every u).
- **Rope ladder (B-3):** twisted side ropes, round rungs with knot wraps, knotted frayed ends, the ropes run over the deck edge to
  a header board on the deck; a hatch notch in the StormDeck's south edge so the ropes do not pass through boards. No sway (the
  climb clip holds the rungs). **Storm rope (B-4):** twisted, top wraps, 3 hand knots, end knot + frayed strands; origin at the
  top as before. **ropeSeg (B-5):** twisted rope.
- **Dressing (new, called from buildTownBridges):** school - flag poles with bunting across the front and to the back + a blue
  SCHOOL sign by the bridge; shop - bunting over the front and the stall side + a red MARKET sign; party - a PARTY! gateway sign
  over the south entrance, bunting, 3 balloon clusters. Bunting is >= 2.9 above the deck (Dad is 2.75). Kept off MAP.School /
  Shop / Party and the bridge mouths. Pieces: `KIT.bunting`, `KIT.balloons`, `KIT.signBoard`.

**Coordinates / behaviour (read before staging):**
- Unchanged: every deck top y, every bridge's `at(u)` (A, B, sag, width 1.9), `SET.ladderStorm.at(u)`, the stormRope origin, the
  exports (`kit.deck / ropeSeg / bridge / ladder / rope`, `SET.bridges.*.{g, at, A, B, dir, L}`, `SET.ladderStorm.{g, at}`).
- **Fixed a bug in the cut:** the old deck computed the trunk position with a stale matrix, so no deck was ever cut round its
  trunk (boards, beams and braces ran inside the bark). Now boards, joists and girders are cut at T.r + 0.08 / + 0.1 and the
  braces start at the bark. The visible deck is the same (the trunk covered those boards anyway: the StormDeck's north half,
  where T1 stands in it, the back strip of the HomeDeck, a few cm of the Party / T7 / T9 decks); it only removes hidden
  geometry and the old braces that started in the wrong place.
- **Ladder hatch:** StormDeck south edge strip, x -27.27..-25.83, z ~30.9..31.5 has no boards (the ladder top); y 50 there is the
  hole. Rail posts are now 0.27-0.31 outside each deck edge.
- **homeStorm on the StormDeck:** the bridge's last ~2 units of `at(u)` (u > ~0.9) run over the deck. Planks whose top is less
  than 0.16 above the deck top are left out (no z-fighting with the deck boards), so feet there can be up to 0.16 above the boards.
- New rigs for the destruction part: `bridge.planks = { n, u[], base[] (Matrix4 local to bridge.g), meshes, set(i, m4),
  reset() }`, `bridge.ropes` (one mesh). The instance matrices are not reset by sets.js reset(): a rig that calls `set()` must call
  `planks.reset()` (or set every unit) each frame. Anchor posts belong to the deck's group (they fall with the HomeDeck).
- `ST.mats.plankM / beamM / ropeM` are plain (no vertex colours) copies of the new materials, safe for ordinary geometry.

**Performance:** merged + indexed geometry. Same 20 models12 stills: 68.9 s with the new kit vs 69.0 / 72.9 s with the old one
(other parts identical, same machine load), i.e. no measurable per-frame cost at 540. The first frame (build) is ~3 s slower.

**Checks (page errors 0 everywhere):** `TEST=models12` 0-19, the new `TEST=bridges12` 0-9 (close lenses: bridge walker, deck
edge + lantern, deck underside, ladder top, storm rope, party / shop / school dressing, StormDeck trunk cut, homeFall(0.6)),
`TEST=sets12` 0 3 4 8 9 10 15 17, plain stills 0 4 11 12 16 24 40. Mean luma of the 20 models12 views is unchanged (+-1).
Before / after (before = the same snapshot with only the old bridges.js): `docs/models12/bridges_before_after_models12.jpg`,
`bridges_before_after_close.jpg`, `bridges_after_crops.jpg`; scratch `/tmp/claude-0/s/949951425115/scratchpad/s12t/bridges/`
(`before/`, `after/`, `before_close/`, `after_close/`, `hook.jpg`).

**Two rounds of "the 5 cheapest details":** r1 - nail dots too busy (smaller, lighter), bunting at head height (raised), party
poles clashing with the banner poles (moved), identical bridge planks (width / depth / roll variation), deck vertex count
(indexed merges, smaller tori / knots: ~4x fewer vertices). r2 - deck underside read as a brick wall (darker sides / undersides),
the storm rope's end knot floated below the rope (joined), the hook lens blocked by an anchor post + lantern (no posts at those
two ends), the tied-off hand rope made a loop at the porch edge (rope now rises straight from the fascia), night boards a touch
grey (warmer plank colour).

**Not done / open:** the bridges do not sway as a chain (wind still rocks each bridge rigidly; homeFall's swing is the
destruction part's). The homeStorm ramp onto the StormDeck still shows 2-3 bridge planks above the deck boards (at(u) is fixed).
Nails read as small dark squares in eye-level close-ups at night. No 1080 timing (not allowed here).

## 8. VILLAGE + FOG PART (done, round 1 + 2): `web/story/m12/village.js`, `web/story/m12/fog.js`, `src/models/t12_village.py`

Coordinates: **none changed.** Y_FB 16 / Y_FT 30, MAP.Catch, HangSide, VillageHome, VillagePosts, Picnic/PicnicRy, the 10 village
houses and SET.villageHouses are where they were (villageHouses entries gained `fw` / `rt` vectors). The fog *shape* moved a little:
near trunks the top rises up to ~3 u and the underside hangs down to ~y 12-13 under lobes / round trunks (seen from below it now
swallows the trunks irregularly instead of a flat cut at y 16).

New GLBs (`python3 src/models/t12_village.py [names]`, added to ASSETS in sets.js together with the st_/nt_/bt2_ props used):
t12_well (stone ring, shingle roof, windlass, bucket, lantern), t12_cart, t12_trunk_lantern (bracket lamp, origin = bark contact),
t12_paper_lantern (ribbed globe + cap + tassel, origin at the hook), t12_washline, t12_market (striped stall + produce + lamp), t12_kerb.

village.js
- `KIT.lanternString(A, B, {n, sag, c0, s})`: rope tube + instanced ribbed paper lanterns (one global pool, cap 900, 3 paper colours, glow
  through ST.lanternMats). Falls back to cylinders without the GLB.
- Occupancy: `free(p, rad, tall)` rejects trunk roots, the catch zone (r < 10 from C), the money-shot corridor (deg -14..26, r < 34, tall
  props only) and anything already placed; `tryAt()` searches nearby. Two barrels log "no room" (harmless).
- Vertex-tinted grass floor, cobble square r17 with a kerb edging ring (stones along the ring, gaps at lanes), cobble lanes to every
  door, lantern posts + strings (posts -> houses, eave-to-eave, ring-2 lane posts), flowerbeds / picket fences / bushes / planters per
  house, well (`SET.villageWell`), 3 market stalls, cart, benches, barrels, crates, 4 washlines, 16 trees (oak/birch mix), grass tufts,
  mushrooms, 3 bracket lanterns on every trunk within 75 u of C.

fog.js
- Volume: billow-noise lobes on the underside (lit edges, darker blue recesses, warm glow from the town under the lobes), strata
  inside the layer, trunk collars (fog swirls round the nearest trunk), tendrils under the ceiling, wisps on top. New look keys:
  `rec, lob, td, sh, shc, st, co, beams`. Sample count adapts to the ray length (15 + 8 max).
- `beams`: 9 cheap additive light shafts under the ceiling round the square (looks with `beams`, lens below the fog).
- Fall: 7 world-locked soft cloud cards inside the slab, visible only while the lens is in the layer (the dive reads as layers).
- Storm: `E.LOOKS.tstorm` is overridden here (darker blue fog/hemi/env, more saturation/contrast); rain streaks near lamp glass are tinted
  warm (`rainLit`), the rest blue-white.
- Lightning cue: `SET.lightning(k, {at, seed})` (flash + a forked bolt placed 240 u ahead of the camera, toward [at]) and
  `SET.lightningK(dt)` (double-flicker envelope for k). Flash tint is cold blue, not white.

Test: `TEST=village12` (16 views: wide, well, market, lane, cart, trunk lamps, ceiling up / between trunks, fog sea, trunk entry,
fall, under the fog, storm hang/house/bridge+lightning, catch square).

Performance (swiftshader, 540x960, 24 frames incl. ~15 s boot): storm bridge view 41 s before -> 56 s now; catch square 28 s -> 44 s.
So roughly +50 % fog cost on the worst views. Not measured at 1080 (not allowed here).

Not done: trunk door / ladder at the village foot (plot risk); the storm sky texture (sets.js) untouched; the ceiling from below
still reads partly as overcast cloud rather than strongly glowing; tendrils are subtle.

## 9. BARK PART (trees, r3: "make the bark look like REAL tree bark"): `web/story/m12/trees.js`, `src/models/t12_bark.mjs`

**Coordinates / exports: unchanged.** T0-T9 and the far ring, `top`, the crown pivot (top - 34), `SET.trees` / `SET.T`,
`KIT.tree / branch / breakBranch / leafClump` and their return fields, `at(u)`, `snap(k)`, the walk / crack / storm / fork branches.
`SET.trees[i]` gained `knots` (list of `{a, y, s, burl}`, used by `web/test/bark12.js`); `kitTrees` also returns `barkM`.
**Trunk surface:** in y 14..92 it stays within **r - 0.65 .. r + 0.10** (plate tops at r + 0.1 minus a slow inward wobble of up
to 0.2; furrow floors 0.42 deeper; knot-eye lips peak at <= r + 0.13). Decks are still cut at r + 0.08: from the deck the bark now
shows small natural gaps at some angles (dark furrows), nothing pokes through boards. Below y 11 the flare is the old R(y) profile
plus a buttress ridge above each root (none within 0.38 rad of village.js's three bracket-lantern angles, so the lamps stay on the
bark). Roots are the same count / angles / reach as before (<= 2.0 r, none within 10.5 of MAP.Catch), now lower and broader.

New files: `src/models/t12_bark.mjs` (node, deterministic, ~5 s) bakes `textures/t12_bark_col.png` (1024x2048 RGBA, A = moss
affinity), `t12_bark_nrm.png` (normal), `t12_bark_h.png` (256x512 blurred height for the vertex displacement); one tile = 10.4 x 20 u.
trees.js loads them with a **top-level await** (createImageBitmap, premultiplyAlpha none, flipY), so the first frame always has them;
if they are missing it warns and falls back to the grain map. Test lenses: `TEST=bark12` (16 views, list in the file header:
close ~2 u / medium ~12 u / wide ~60 u, moonlight, village lamps, day, storm, from above and below, branch, roots, knot eye, burl).

What changed in trees.js:
- **Bark texture**: a periodic, domain-warped, vertically stretched voronoi gives a net of furrows that wander, split and merge
  (interlacing ridges, not parallel strips); world-space edge distance (cross edges stay thin); rounded plate shoulders; uneven,
  partial horizontal cracks that break plates into stacked blocks (each block slightly tilted so light catches the step); fibre
  streaks; warm red-brown plate tones; near-black (sometimes brown) furrows; grey weathered crests; sparse pale-green and yellow
  lichen patches. Shader: a second sample at 3.73x scale adds fine scales to colour + normal (close-ups), and green moss fills
  the crevices first, then the plates, by the per-vertex `moss` (fog line y 21-40 mostly on one side, the foot, patches).
- **Trunk geometry**: one smooth indexed grid per tree (hero: 0.3 u around, 0.4 u rows below y 16, 0.8 u above; far: 0.55 x 1.2),
  displaced by the baked height (furrows are real relief, silhouettes are ragged), buttress ridges into the roots, slow wobble,
  burls (village foot + upper trunk: lumpy bumps), 6 knot eyes per hero tree (lens lip of rolled bark + dark hollow, the furrows
  flow round them). Vertex colour = furrow AO, damp darker base, wetter fog line. Vines / stones as before.
- **Roots**: smooth lofts (16 x 14) with the same bark running along them, displaced, mossy tops, damp near the ground.
- **Crown limbs** and their forks: smooth round bark tubes (Catmull-Rom resampled). **Branches** (walk / storm / fork / crack):
  same 12-point section and flat walk top as before, now with the bark at half scale (continuous uv round the section and along
  the limb), light moss on top; cut ends, teeth, splinters, twigs, beards stay pale / old material (barkVM).

Images (540x960, FRAC 0.5, rendered from two frozen snapshots of the project that differ only in trees.js; page errors 0):
- `docs/models12/bark_before_after_views_a.jpg`, `_b.jpg`: TEST=bark12 views 0-15, before | after
  (views 14 / 15 "before" are a fallback lens: the old trees exported no knots).
- `docs/models12/bark_before_after_models12.jpg`: TEST=models12 views 0 1 2 3 4 5 7 8 9 16 18 19, before | after.
- `docs/models12/bark_after_full_3_11_7_14.jpg` (medium night, medium day, village foot, knot eye at full 540) and
  `bark_texture_col.jpg` (the baked colour tile). Scratch: `/tmp/claude-0/s/949951425115/scratchpad/s12t/bark/`
  (`trees.before.js`, `a1`..`a5`, `bk_snapB/A`, `m_snapB/A`, `proto/`).

Rounds: r1 the first voronoi was isotropic (thick horizontal bands, "stained glass"): world-space edge distance, stretched cells,
cracks inside plates. r2 the trunk grid was wound inward (we saw the far inner wall: trunks looked foggy / lamps floating): winding
is now checked per grid. r3 green moss stripes in every furrow at the foot and on branch sides: moss needs patches + higher
threshold, darker moss. r4 close-ups looked like smooth clay: the 1/4-size detail layer; lichen spots like paint: softer and
clustered. r5 knot eyes were invisible smudges (vertex-displaced holes on a 0.3 u grid): real lip + hollow geometry; brighter
vertex AO (close-up bark luma was ~5 lower).

Performance (swiftshader 540x960, same machine, 20 models12 stills incl. ~15 s boot): 46 s before / 44 s after (noise level);
an 8-still trees-heavy subset 28 s before / ~31 s after with the final grid density (the first dense grid cost 38 s, the
anisotropy 8 -> 4 and the 0.3 x 0.8 grid brought it back). Boot is ~1 s slower (texture upload). Mean luma of the 20 models12 views
100.4 -> 100.2. **1080 not measured** (not allowed here), so < 2 s at 1080 is not proven.

Not done / open: from very far (> 150 u) the far ring still reads as dark striped columns (mip level of the texture); the flare
stretches the bark ~1.6x sideways at the ground (u is per angle); knot eyes read as a drawn lens rather than a deep hole at
medium distance; no bark on the vines; the tile (10.4 x 20 u) repeats 4x round a trunk, visible only if you look for it.

## 10. DESTRUCTION PART (done, round 1): `web/story/m12/destruct.js` (plan: 2.7 D-1..D-3)

Three deterministic rigs. Each is BAKED once on its first call: a fixed-step solver (1/240 s) of rigid boxes with contact points
against trunks / branches / decks / cabins / bridges and each other, plus position-based chains for the bridges and the rope.
The result is recorded at 60 Hz and played back by interpolation. Every call is a pure function of the rig time `t` (seconds
since the rig started; `t < 0` = intact), with the same result every frame and every run. Everything that moves is the upgraded
models' own geometry, never new boxes:
- the t12_home cabin nodes, with walls cut along jagged log lines and given 0.28 thickness, and roof / chimney / braces cut with
  capped fresh-wood faces;
- the HomeDeck boards, beams, braces and iron;
- the lanterns;
- the bridges' plank instances, with the rope mesh skinned on the chain;
- the breakable branch's outer part.

Pieces inside the fog (y < Y_FB + 3) are hidden. **Reset:** `sets.js reset()` calls `snap(0)` on the `ST.breakables` hook
every frame, so a shot that does not call a rig gets the untouched set.

| call | what happens | duration | events (rig seconds) | recommended camera |
|---|---|---|---|---|
| `SET.fx.house(t, o)` (line 11) | jolts + cracks with dust and splinters, the deck braces / brackets tear out, the deck tips, shutters / flower boxes / lanterns / chimney top / pulley come off, the platform swings down on one rope from T0 like a trapdoor (rope rings round T0 at y 70.5), the roof sections slide off, wall panels / door / porch / deck boards break away, the rope snaps and the platform scrapes down the trunk into the fog. The bridges tied to the deck (default `SET.homeFallBridges` = homeSchool, homeShop, homeT5) tear at the home end and swing down from their far ends | 6.5 s (most of the action by 4.5) | `SET.fx.events.house`: jolts 0 / 0.3 / 0.55, braces go 0.35, tip 0.7, break 1.5, roof 1.45-1.9, walls 1.95+, rope snaps 3.5 | wide: P (-22,64,48) to L (0,52,14); E side: (30,62,34) to (0,54,12); close: (4,66,30) to (0,61,12), but that one is dark (mean luma 53): add a lamp / flash |
| `SET.homeFall(k, o)` | **now wraps the rig** (the old one is kept as `SET.homeFallLegacy`): k 0..1 = rig 0..1.5 s, k > 1 = 1.5 + (k - 1) s. STAGING 11's `homeFall(0 -> 0.25 -> 1.6)` = rig 0 -> 0.375 -> 2.1 s | | | |
| `SET.fx.bridge(name, t, o)` | one foot rope snaps (whip + roll), at 0.38 the bridge tears at `o.cut` (u, default 0.5). The halves swing down as flexible chains, slam the trunks and decks under their anchors and swing on (pendulum, ~6 s period), about 40 % of the planks break loose and tumble into the fog (some bounce off branches / bridges below), and the torn rope ends whip. Options: `o.cut` (0 / 1 = an end snaps, the bridge hangs from the other end), `o.side` (±1, the roll side), `o.release` (fraction of planks lost, 0.4), `o.tTear`, `o.seed` | 6.0 s | snap 0, tear 0.38 | homeShop: NW (-43,58,12) to (-18,52,2), or from the home deck along it (-4.5,67,19) to (-24,50,-4). Avoid the SE side: T0 hides the home half when it swings |
| `SET.fx.branch(B, t)` | B = `SET.crackBranch` / `'crack'` (Mom's, line 6) or `SET.crackBranch2` / `'crack2'` (new, line 5). The crack opens in 3 jolts (splinters, bark dust), the branch snaps at 0.55, hinges down on its last fibres (pale fresh-wood fracture faces), tears free at theta ~1 rad and tumbles into the fog. Returns `{ M, free, theta }`: M = the outer part's world matrix, for a rider like Mom on `piv` | 4.5 s | jolts 0 / 0.2 / 0.4, snap 0.55, free `SET.fx.events.branch.free` | side: at(0.55) + (4.8,2,13.2), looking at at(0.55) - (0,3,0); from below: at(0.55) + (-4.1,-4,-11.3); crack2: at(0.58) + (0,1.5,15) |

**New set piece (announced coordinate change):** `SET.crackBranch2 = kit.breakBranch(T2, PI/2, y 62, len 13, 0.58, {w: 1.5})`.
This is a second breakable branch on the east side of T2 (school tree) at y 62, tip about (53, 62, -16). It is away from the
decks and bridges, for line 5 ("the branches here break"). There are no other coordinate changes: Y_FB/Y_FT, platform heights,
the catch spot, tree positions and the storm branch are unchanged. The house rig adds a support rope with two rings round T0 at
y 70.5 (r + 0.2). This rope is visible in the rest pose (t < 0) **only when `fx.house` is called**. Other shots keep the
original home.

**homeStorm is kept intact** (STAGING 11: the family stands on it). Caveat: its home end stays where the deck was, so after the
platform drops (t > 2) that end hangs in the air. Frame line 11 so that end is hidden, or pass
`o.bridges: [..., 'homeStorm']` to drop it too. `o` is read only on the FIRST call (the bake is cached).

**Cost:** the bake runs on the first call. House: 1.36 s (its tied bridges included). Bridge: 0.26 s. Branch: 0.01 s. After
that, drawing one frame costs house 4.5 ms, bridge 1.2 ms, branch 0.07 ms. So the first frame of a shot that uses the house
rig pays about 1.4 s once. A 1080 render that starts inside line 11 should warm it up with `SET.fx.house(-1)` at boot.

**Checks** (all at 360x640 clips / 540x960 stills, page errors 0): `TEST=destruct12` (8 s segments of absolute time:
0 house wide, 1 house E, 2 bridge NW, 3 bridge along, 4 / 5 Mom's branch side / below, 6 crackBranch2, 7 house close; each rig
starts 0.6 s into its segment); `TEST=destruct12s` / `destruct12sb` (after / before stills, one lens + rig time per line).
Images: `docs/models12/destruct_*.jpg`.

## 11. FIT PASS (done): every joint checked on the scene graph, `web/test/fit12.js`, `src/fit12.js`

**The tool.** `node src/fit12.js [out.json]` (about 2 min, `FIT_TOL=0.05`, `FIT_ONLY=<regexp>`, `FIT_RAW=1` prints every
item). It opens the page in lab mode and runs `fitRun(E)` from `web/test/fit12.js` on the rest pose (no rendering). Every
visible mesh in every set (tree town, storm, fall column, village; instanced meshes per instance) is split into connected
pieces, and the tool lists the following:
- **floating**: pieces not connected to the ground through contacts (a 0.05 grid of world triangles; contact = within 0.05,
  edges sampled).
- **penetration**: vertices of one object inside another object's closed pieces, deeper than 0.05 (pieces of one tree are not
  tested against each other).
- **barkNearMiss**: pieces that stop 0.05-0.3 short of a trunk or branch.
- **support**: rays down from each prop's feet. A prop fails if it is sunk or has a gap > 0.05, or if there is nothing under it.
- **ends**: every bridge, ladder and rope end, with the deck or post it ties to and the plank-top height against the deck.
- **zfight**: same-facing faces of two pieces closer than 0.004, overlapping inside a face. Materials with polygonOffset,
  transparency or depthWrite off are skipped, and so are the downward faces an object rests on. Items whose faces all point
  down are marked.
- **ground layers**: the floor, the square and the lanes.

The printed list leaves out the items in `web/test/fit12_ok.json` (a regexp and a reason for each; the JSON output keeps
everything). Visual check: `TEST=fit12p STILLS=<dir> SHOTS=.. FRAC=0.5 node src/render.js stills 540 960`. This renders
fixed close lenses from `build/fit12_pts.json` (`{name, lk, P, L, fx?}`; `fx` calls a destruction rig, e.g.
`"bridge:homeShop:0"`). Only the first 43 entries render in one pass (the story has 43 shot slots), so swap the file for the
rest.

**Result.** The first run listed 1753 open items. The final run lists **0 open**: 2 floating, 141 penetration, 209 near-miss,
295 support and 214 z-fight items are justified (11.4). There are 0 bad ends. Page errors: 0.

### 11.1 What was fixed (file: what)
- `web/story/m12/trees.js`
  - `T.barkR(th, y, hw, hh)`: the real bark radius, the largest bilinear radius of the trunk grid over a patch. Built after
    the trunk mesh.
  - `T.vineAt(th, y)`: true where a vine climbs the bark.
  - Vine stems sit on the bark (`barkR - 0.05`).
  - Vine leaves are placed from their own patch and rotation and set 0.08 into the bark. They floated up to 0.4 off the
    trunk flares.
  - The walk branch's tip foliage hangs lower (`tipLow`): it went 0.3 into the homeShop bridge.
  - The storm rope's top is raised onto the fork's underside (a ray up). It hung 0.6 under the fork. Its bottom (y 40.1) is
    unchanged.
- `web/story/m12/bridges.js`
  - Deck board ends are cut 0.03 clear of the real bark, and 0.16 clear of a vine. Before, boards went up to 0.4 into the
    bark and through the vines.
  - Bracket plates sit on `barkR` (+0.1 over a vine). They floated or were buried 0.1-0.3.
  - The brace heads snap to the nearest girder. On Deck@6/8/9 they ended in the air.
  - At each deck corner the side's last post is now the next side's first post. Before, there were two posts 0.375 apart, and
    their rope wraps went through each other and z-fought.
  - Party balloons: tied on the pole tops and drifting (`o.drift`). The ties were 0.3-0.7 in the air and the balloons were
    in the bunting.
  - School bunting: new poles (11.3).
  - The storm ladder is 10.08 long (11.3).
- `web/story/m12/houses.js`
  - Party banner poles moved (11.3): the lantern string's ends were 0.3 in the air.
  - Cabin and home curtains are set 0.012 back. They were in the window-trim plane and z-fought.
- `web/story/m12/village.js`
  - Kerb instances under another object are dropped.
  - Trunk lanterns sit on `barkR`. They were 0.3 inside or off the bark.
  - Garden bushes now keep clear of the house walls (they went up to 0.39 into the houses). They are placed after the square's
    furniture.
  - Grass tufts no longer grow inside houses.
  - Fences are claimed as segments. A fence that would run into the neighbour's fence is left out (3 of 20).
  - The planter turns end-on and stands between the door line and the flower bed. It is left out where it would still stand
    in the bed (2 of 10). Before, it stood 0.6 in the bed.
  - Lantern strings:
    - The eave strings hang their lanterns along the middle 70 %.
    - A pair of eaves less than 4 apart gets no string (houses 3/4).
    - Strings to a house end where they first meet it.
    - A string whose wire or lanterns would pass through a house is not hung (`o.avoid`; 19 -> 17 strings).
  - Lake-house porch lamps are moved 0.11 back onto the wall, and the curtains 0.012 back (our copy of the symlinked GLB).
  - The barrel fish are let down onto the lid, or onto the ground.
- `web/story/m12/destruct.js`: see 11.2.
- `src/models/t12_village.py` (rebuilt `assets/t12_*.glb`)
  - Well roof shingles now tilt with the slope, rafters are flipped, and the lantern hangs on a chain from the hook.
  - Washing-line towel bands are 0.43 x 0.045. Before, they were coplanar with the towel.
- `src/models/t12_houses.py` (rebuilt t12_home, t12_cabin_a/b/c)
  - Railing balusters start at the rail foot.
  - Flower-box flowers sit on their leaves.
  - Cabin porch lamps are on the wall (they were 0.12 off it).
  - cabin_b's side rails stand on the balcony.
  - cabin_c's log stack sits on its rack.
  - cabin_a's pulley bucket stands on the deck. At -1.2 (a lake-house drop) it hung 1.4 through the tree deck.

### 11.2 Destruction rigs: start state against the static models
Each rig was rendered at rest and at t = 0 from the same camera, and the two images were pixel-diffed (lenses 44-55 in
`build/fit12_pts.json`; `docs/models12/fit_rigpop.jpg`). The rigs checked were: `fx.house(0)`, `homeFall(0)`,
`fx.bridge('homeShop' | 'schoolParty', 0)` and `fx.branch(crack | crack2, 0)`.
- Bridges and branches showed no geometry change. The only differences are the animated fog edge at the trunk feet: the lens
  shots fall at different story times.
- **The house rig popped.** Its support rope (two loops round T0 at y 70.5, down to the deck back) appeared at t = 0. Fix:
  the same rope (the same tube and tori, in the rig's t = 0 pose) is now a static part of the home group
  (`HomeSupportRope`, built in `buildDestruct`). The rig hides the home group when it draws, so its own rope replaces the
  static one exactly. The house rig's lantern split skips it.
- After the fix: house mean diff 0.67, 6 px > 60 (fog). homeFall: 0 px > 60.
- **Visible change, announced:** the support rope and its loops round T0 are now seen in every shot of the home, not only
  during line 11. If the rope should only exist during the collapse, it has to appear before the house rig starts (a cut),
  not at t = 0.

### 11.3 Coordinate changes (announced; Y_FB / Y_FT, platform heights, catch spot, tree positions and the storm branch are unchanged)
- **schoolParty bridge, end A**: (38, 70, -6.5) -> **(29, 70, -6.5)**. It went through T2. The end is now on SchoolDeck's W
  edge.
- **shopParty bridge, end A**: (-40, 58, -19) -> **(-33.6, 58, -19)**. It went through T3. The end is now on ShopDeck's E
  edge.
- **School bunting**: poles at (27.9, 9), (48.1, 9), (27.9, -4.4), (48.1, -4.4), h 4.3. Runs a-b, a-m1, b-m2 (the middle
  pole at (38, -6) and its diagonals through the school roof are gone).
- **Party banner poles**: (-0.2, 66, -32.2) and (16.2, 66, -32.2), scale 1.22 (was z -32.4, scale 0.9). The E pole is turned
  PI to face in.
- **Party balloons**: tied at (2.6, 66.9, -31.7) h 3.7, drift (0, 0, -2); (13.4, 66.9, -31.7) h 3.7, drift (0, 0, -2);
  (16.45, 66.9, -44.35) h 3.7, drift (-0.45, 0, 0.45).
- **Storm rope**: top at max(46.5, fork underside + 0.12) (now 46.7), bottom 40.1 unchanged. `MAP.StormRope` is unchanged.
- **Storm ladder**: 10.0 -> 10.08 long. The top and the rungs are unchanged. The knotted ends now rest on the storm branch.
- **Village props lost to the stricter room checks**: st_crates at -118/14.4 and bt2_barrels at 140/15.2 (both new). The
  barrels at -82/18.6 and 100/18.6 were already missing before this pass. Also left out: 3 fences, 2 planters and 2 lantern
  strings (11.1).

### 11.4 Justified items (`web/test/fit12_ok.json`, each looked at)
- **Built-in embeds**: branch roots grow out of the trunks. Bracket plates, knee braces and girder ends are let 0.06-0.28
  into the bark. The home cabin's knee braces are bolted into T0. Bridge end planks lie on the deck boards, and their ropes are
  wrapped round the anchor posts (0.1-0.3). The ladder ropes are tied round the hatch board. The StormDeck rests on its fork.
  Lantern strings, bunting and sign cords are tied round their poles (0.05-0.12).
- **Crowns**: neighbouring crowns (y 135+) grow into each other. Two far background crowns (tree13 / tree18) each have a leaf
  clump 0.06-0.08 off its limb.
- **Near-misses**: board ends are square-cut 0.03 clear of a round, ridged trunk, so the gap is 0.05-0.3 across the board
  (the brackets carry the deck). Trunk-lantern glass hangs from its arm. Kerbs near the tree flares. The ladder's loose rope
  strands. The rig rope's loop over the bark hollows.
- **Support**: kerbs are set into the ground (-0.075 by design). Washing-line footing stones are bedded 0.07-0.1 into the
  ground. Deck props have a few feet over the 0.02 board gaps or the deck edge (median gap 0-0.02). Cabin and home eaves
  overhang the deck.
- **Two village roofs**: the eaves of houses 3 and 4 cross by 0.097 at y 4.5. House positions are village staging.
- **Z-fight**:
  - Coplanar faces inside one mesh and material (crate plank strips, petals, merged rails): the same colour on both sides.
  - Undersides only.
  - Small overlaps inside other projects' symlinked GLBs (2-40 faces). The visible one, the lake houses' window trim over
    the curtains, is fixed on our copy.
  - The last bridge plank lies flat on the deck (1-2 faces).
  - Cabin_b's pane edges sit flush with the sill and lintel.
  - 1-4-face trim / beam meets in the t12 assets.

### 11.5 Images (540x960 stills, same lens before / after; before = the snapshot from before this pass)
- `docs/models12/fit_joints_0.jpg` ... `fit_joints_6.jpg`: 44 joint lenses, enlarged before | after crops. They cover:
  - bridge ends against the trunks and decks;
  - deck / trunk, bracket plates, board ends against bark and vines;
  - ladder top and bottom, the storm rope top;
  - trunk lanterns, lantern strings on posts and poles, balloons;
  - branch / trunk and root / ground;
  - the well roof and lantern hook, cabin rails, lamps, log stack and flower box;
  - village bushes, kerbs, barrels and fish, fences and planters.
- `docs/models12/fit_rigpop.jpg`: rest | rig t = 0 | diff x4 for the six rigs, after the fix.
- Known lens limit: lens 33 (cabin_c porch lamp) frames the lintel, and the lamp is out of view in both images.

## 12. JUDGE PASS (adversarial review of every model family + two fixes)

**Fixes (no geometry, no coordinate or export change, so the fit pass result still stands):**
- `web/story/m12/trees.js` barkM shader: a close-range fibre layer. It adds wandering vertical fibre ridges, short dark cross
  checks and a matching normal perturbation. It fades in only where the baked tile is magnified (`fwidth`, gone by medium
  distance, so there is no moiré and medium / wide shots are pixel-equal). Roughness 0.93 -> 1.0 removes the clay sheen. The hash
  is sin-free: a sin hash came out constant on swiftshader. Close-ups (bark12 0 / 2 / 10 / 14) used to read as smooth sculpted clay;
  now they read as fibrous redwood bark. `docs/models12/judge_bark_close_before_after.jpg`.
- `web/story/m12/fog.js`: when the lens is below the fog (cy < Y_FB), the march jitter is on (`U.K.w = 1`; it was always 0).
  From the village, the ceiling near the horizon showed hard horizontal stepped bands and a smeared ghost trunk (models12 11 /
  12). These are now a fine static dither. `docs/models12/judge_fog_ceiling_before_after.jpg`.

**Sheets:** `docs/models12/before_after.jpg` (models12 views 0 1 3 4 7 15 18 19, pre-upgrade | now) and
`docs/models12/after_sheet.jpg` (all 20 models12 views, final). Page errors 0 on every run.

**Verdict per family (honest):**
- Trees / bark: A LOT better than before. Close bark is now fixed. Medium bark (~12 u) reads as a dark voronoi net round lit plates:
  real-bark structure, but stylised, a bit "crocodile skin". The village flare still has wide black furrows and stretched plates
  (cone / "volcano" look in models12 10 / 11 / 18), with a few green moss stripes. The far ring (> 150 u) reads as dark striped
  columns. Leaf blocks are Roblox "pickles", on purpose. Close up, the pale lichen spots are blurry blobs.
- Family home + cabins (bpy): as good as the lake houses. **School / shop / party are still the plain lake / s7 "house on a slab"
  models with no tree-house dressing** (models12 4 / 5 / 6): the cheapest buildings left.
- Decks / bridges / ladder / ropes: A LOT better (twisted ropes, lashings, posts, varied planks). From far, the bridge netting
  reads as a stiff triangular truss.
- Destruction (destruct12s 0-5): the house breaks into roof / wall / deck pieces, the bridges tear and hang, and the branch snaps
  with splinters. This reads well. Weak points: the support-rope ring round T0 (y 70.5) sits like a halo in every home shot.
  Flying wall panels show flat brown cut faces. The close house lens is dark.
- Fog: from above it is good. From below it is better but still reads as a grey overcast sky with blurry vertical "beam" smears,
  not a glowing ceiling. In the storm, a near-lens rain streak draws a big white bar over the falling house (models12 15; rain is
  the s11 reuse).
- Not models, seen in passing: the hands field from above still reads as dark debris on the fog (models12 14; cast part).

## 13. ROUND 2 (after the judge pass)

### 13.r2-buildings: SCHOOL / SHOP / PARTY rebuilt (`web/story/m12/townbuildings.js`, `src/models/t12_town.py`)

**What.** The judge's "cheapest buildings left" (models12 4 / 5 / 6: the lake / s7 cw_school, ho_shop, ho_party) are replaced
by three new bpy GLBs in the t12 cabin style (built from the same kit: `from t12_houses import *`, house units, placed at
scale 1.2 like the cabins). Run `python3 src/models/t12_town.py [-- school shop party]` -> `assets/t12_school.glb` (25k tris),
`t12_shop.glb` (46k tris: most of them are the fruit), `t12_party.glb` (9.5k tris).
- **t12_school** (SchoolDeck, at (38, 70, -1.0)): a log schoolhouse (log-end corners) with red plank gables and a blue-teal
  shingle roof. A front cross-gable carries 3D "SCHOOL" letters on a board and a small round window. It has 4 big front windows
  (2 with flower boxes), 2 per side and 3 at the back, a shed porch on posts with two lamps, and round windows in the side
  gables. The **bell cupola** has a red plank base, an open belfry with rails, a bronze bell on a beam, a pyramid roof and a
  weathervane. On the E side there is a **play tower** (striped tent roof, ladder, rails) with a **yellow slide** that runs
  forward (its run-out ends at world z 4.6, x 45.7), and a **rope swing** on a beam from the tower to an A-frame (seat at
  z -3.6). Two knee braces run from the back wall into T2.
  Nodes: Body, Roof, Extra, Cupola, Play.
- **t12_shop** (ShopDeck, at (-43, 58, -14.2)): a two-storey sage plank grocer. It has a **striped awning** with a scalloped
  valance on iron stays, a glazed door, a big shop window and a "GROCERIES" name board. Upstairs there are shuttered windows with
  flower boxes, and the front gable has a round window. **Fruit crates** (slatted, heaped apples / oranges / pears / lemons /
  plums) stand on a slanted stand and on the deck, with a sack. A **hanging blade sign "SHOP"** hangs on an iron bracket. A
  **goods hoist** on the E side has a loft door, a beam + strut, a pulley, a rope + 4-rope bridle, and a pallet with a fruit
  crate and a sack hanging at ~1.4. Its tail rope goes to a cleat. Two knee braces run into T3. Nodes: Body, Roof, Extra, Hoist.
- **t12_party** (PartyDeck, at (8, 66, -40.6)): a hexagonal **gazebo**: a plank floor (0.42 high) + 2 front steps, 6 wooden
  posts with knee brackets, cream rails on 5 sides (the front is open), a spindle frieze, a stepped pink shingle hex roof with
  hip caps, a finial and a pennant, and a lantern hanging on a chain from the apex. Inside: a **cake table** (round table on 4
  legs, a white cloth with a pink scalloped hem, a three-tier cake with 5 candles (`CandleGlass` glows at night) and
  strawberries, plates, cups) and 3 presents. Nodes: Body, Roof, Cake.
  In JS (`townParty`), built with the deck kit's own pieces:
  - **bunting** round the gazebo eave, tied just outside the posts (r 3.12 hu); the flags end ~3.1 above the floor;
  - **paper-lantern strings** (`kit.lanternString`) from the 2 back posts to the back banner poles (16.5 / -0.5, -44.4);
  - **balloons**: tied round the two entrance posts (they drift out past the eave), and to the deck's E rail posts at
    (17.265, 66.96, -40.33) and (-35.67).

**Hook-in (announced; files outside my part, smallest change):**
- `web/story/m12/houses.js` `buildTownHouses`: one import line. The three place() calls (`cw_school`, `ho_shop`, `ho_party`)
  become `townSchool(E)`, `townShop(E)` and `townParty(E, ST)`. Nothing else changed there: the decks, the bell post, the stall,
  st_crates, the picnic tables, the lantern string, the banner poles and every MAP anchor are untouched.
- `web/story/sets.js` `ASSETS`: += `'t12_school', 't12_shop', 't12_party'`. The old names are still listed, so nothing that
  might use them breaks.
- New exports: `SET.school`, `SET.shop`, `SET.gazebo` (the placed Groups).

**No coordinate change.** Decks, deck tops, bridge ends, MAP.School / Shop / Party, the bridges part's dressing (bunting
poles, SCHOOL / MARKET / PARTY! signs, balloons) and the tree positions are unchanged. Footprints, in world units:
- school: x 32-44, z -4.6..2.6 (porch to 3.4), the play set E to x 46.8, z -5.4..4.7;
- shop: x -45.9..-40.1, z -17.2..-11.2 (awning / crates to z -9.0, hoist E to x -38.0);
- gazebo: r 3.5 round (8, -40.6), steps to z -36.7.
The walkways from both school bridge ends (W edge z 1.5, N edge x 29) are clear. The stall, where x3 stands, is untouched. The
bell post (46, 70, 7.5) is 2.6 from the slide run-out.

**Fit** (`FIT_ONLY='t12_school|t12_shop|t12_party' node src/fit12.js`), final:
- floating 0, near-miss 0, ends 0.
- penetration: only the 4 knee braces let 0.37-0.39 into the T2 / T3 bark. This is by design, like the home's braces.
- support: the swing seat and the hoist pallet hang; the braces cross the gap to the trunk.
- z-fight: 3 hidden items of 4-8 faces (the cupola base inside the roof, the lake glass-door panes, a sill against corner trim).
Fixed on the way:
- the swing beam had no cross beam between the tower posts, and the ropes were not under the beam;
- the bell hung 0.12 under its beam;
- the gazebo lantern chain was 0.12 short of the cap;
- crate slats were coplanar with their posts;
- curtains were in the window-trim plane (`curtainsBack` in townbuildings.js, as houses.js does for the cabins);
- the gazebo bunting hung through the spindle frieze;
- the entrance balloons went into the roof eave.

**Check views.** The new `web/test/town12.js` (`TEST=town12`, 16 fixed close lenses):
- school: 0 3/4, 1 play E, 2 back braces, 3 cupola, 4 with the cast;
- shop: 5 front, 6 hoist, 7 back braces, 8 fruit;
- party: 9 gazebo, 10 cake, 11 lantern strings;
- night: 12 party, 13 school, 14 shop;
- 15 a kid at the slide run-out.

**Images:**
- `docs/models12/buildings_before_after.jpg` (models12 4 / 5 / 6, same lens);
- `buildings_before_after_b.jpg` (sets12 4, models12 1 / 9);
- `buildings_close_a.jpg` / `buildings_close_b.jpg` (town12 0-15).
Page errors 0 on models12, sets12 and town12; the warnings are the same 4 village "no room" lines as before.

**Honest notes / not done.**
- The school's SCHOOL letters are small in the medium shot (the cross-gable limits the board to 2.3 hu).
- The GROCERIES letters are low-contrast cream on dark green.
- The swing is behind the play tower from the models12 4 lens.
- The gazebo posts' wood reads plain.
- The cake's plates and cups are tiny.
- The shop is 46k tris (UV-sphere fruit). The scene still renders at the usual speed at 540; there is no 1080 timing (not
  allowed here).
- The bridges part's own SCHOOL / MARKET / PARTY! signs and bunting are kept (not my file), so each deck now has two signs.

### 13.r2-trunks: village trunk bases, far trunks, lichen (`web/story/m12/trees.js` only)

**Coordinates / exports: unchanged.** T0-T9 and the far ring, `top`, the crown pivot, `SET.trees` / `SET.T`, `KIT.*` signatures,
`barkR`, `vineAt`, `knots`, the branches. The trunk surface from y 8 to 92 is the same as before (decks still cut at r + 0.08):
only the radius profile **below y 8** changed (`Rof`: 1.08 r at the ground instead of the 1.62 r cone below y 12). The roots keep
the same count, angles and reach (2.0 r at most, inside the village's `r * 2.15 + 1`), and no root or stone ends within 10.5 of
MAP.Catch. The bracket lanterns follow the bark through `barkR`. No other file was touched (the scratch lens file
`trk.js` lives in the scratch folder only).
- **Base = a tree foot, not a cone.** The trunk wall stays near vertical down to the ground. It has a low ridge above each fin, a
  ring of small root knuckles at the ground line (this includes T1's catch side, which has no fins), and darker crotch / ground
  AO. Each root is now a **buttress fin**, a tall thin wedge loft. Its crest leaves the wall at hF (0.95-1.45 r), drops in a
  concave curve and runs out along the ground as a rounded root that dives into the ground at its reach. The section seam is
  underground. The fin's bark uv is the true arc length from the crest by the per-column length along the fin, at the upper
  trunk's tile size, so it is not stretched. The furrows follow the fin. The hero trees also get **ground roots**, one or two in
  each gap between the fins. They snake out over the cobbles half sunk in the ground, about 40% of them in a long low arch with a
  gap under it, and they dive back in.
- **Moss is patchy.** World-size noise patches set by `mossP` take the place of the per-furrow amounts. Patches sit at the damp
  foot and on the fin tops, with a few round the fog line. In the shader the patch edge is ragged (noise in the threshold) and
  the moss is a textured cushion, not flat paint. Bug found and fixed on the way: the first version leaked patches up the deck band.
  **Vine ivy below y 14**, now in plain view, is sparser and darker.
- **Lichen is crisp.** It uses shader rosettes (`bkLich`): lobed edges anti-aliased by fwidth, a darker rim and small round fruit
  dots, in grey-green and ochre. The rosettes fade out once they are only a few pixels across. The baked soft lichen blobs are
  detected (pale and grey against a mip-5.5 sample) and pulled back to the bark colour where the rosettes show.
- **Far trunks:** the lod trees get broad vertical flutes and lobes in both geometry and vertex tone. Past about 120-220 u the bark
  fades to its blurred tone with broad wandering fissures, at 80% at most, and the normal map flattens by up to 60%.

Images (540x960, FRAC 0.5, a frozen snapshot of the project where only trees.js differs, page errors 0 on every run):
`docs/models12/trunks_village_before_after.jpg` (models12 10 / 11 / 13 / 18), `trunks_models12_before_after.jpg` (all 20),
`trunks_sets12_before_after.jpg` (0-20), `trunks_bark12_before_after.jpg` (0-15), `trunks_roots_far_before_after.jpg` (scratch
lenses: T1 back roots, T0 / T2 / T3 / T4 feet, two day wides of the far ring, T0 roots from above) and `trunks_lichen_crop.jpg`
(bark12 0 / 2 / 8 crops). Scratch: `/tmp/claude-0/s/949951425115/scratchpad/s12t/r2-trunks/` (`trees.orig.js`, `trk_lenses.js`).
Fit check (`node src/fit12.js` on the snapshot): 0 open before and after. Penetration is 141 / 141. Near-miss went from 209 to
230 (lantern plates and kerbs near the new foot, all gaps under 0.3). Support went from 295 to 292, z-fight from 214 to 217
(self-overlaps inside one tree).
Timing: 20 models12 stills took 111 s before and 122 s after. The machine was under load 11-13 (another workflow was running),
so this is noisy, about +10%. 1080 was not measured.

**Still weak:**
- From very close (bark12 10, trk 2 / 3) the fin flanks show long, smooth, fibre-streaked bark.
- The rosettes can be cut by furrows into jagged shapes. On branches (half bark scale) they are small and pale, and could read
  as paint flecks.
- At night the far ring is still mostly dark fogged columns. The change there is subtle: it has form bands now, but no new
  silhouette.
- T1's catch side is a plain wall with knuckles, because nothing may grow toward the catch.

### 13.r2-fog-hands: THE FOG CEILING from below, the HANDS from above, the fall (`web/story/m12/fog.js`, `buildHands` in `web/story/kit12.js`)

**Fog ceiling (from below, look `below`).** The underside is now a real surface: `FogCeiling` is a world-fixed grid (321 x 321,
centred on MAP.Catch, dense near it, out to +-450 u). Its vertex shader displaces it with the same underside function the
volume uses (`sfBotF`).
- **Shape:** round hanging sacks (a bent 2D cell field, ~7.5 u, plus small lumps). About 1 cell in 6 is a deep "drip" lump
  (look key `drip` 3.2). The fog also hangs down round every trunk as a skirt (`skirt`). Below y 9 is clamped. Beyond ~45-120 u
  from the catch spot the sacks flatten out.
- **Shading** (per-pixel normals over 2.2 u, so the relief stays soft):
  - bright white-blue bellies and blue creases, with a slow glow pattern;
  - pale glowing edges where the view grazes a pouch;
  - warm spots over the lantern clusters (village lamps + paper lanterns, made once into 6 u cells; the 16 nearest are used) and
    the square's warm glow;
  - faint soft shadows of the town decks above (the 8 nearest `SET.kit._decks`);
  - an even glow far off, melting into the far colour.
- **Cost:** the mesh is opaque and writes depth, so the slab's sky box is skipped behind it. There is no march on it (no dither,
  no banding).
- **Trunks go INTO it:** on every fogged material, the last ~4 u under the underside fade smoothly into the fog colour
  (`sfCeilFade`, analytic, look `ceil.fade`).
- With the ceiling on, the volume no longer draws its own underside ramp or the collars below it. The `below` look also lost
  its light-beam quads (`beams: 0`, the vertical "beam" smears) and its tendrils (`td: 0`, which were smears too).
- The new look keys on `below`: `drip`, `skirt`, `ceil {core, warm, lampK, lampR, shadow, fd, fade}`.
- Above-fog views are unchanged: the mean pixel diff on models12 1 / 2 / 8 is < 1, because above the fog the old underside
  path is kept (`sfL.z`).

**Hands field (lines 16-17, from above).** `buildHands` is rewritten. It no longer uses villager meshes.
- **The people:** 170 people (7 big ones close under the hang point come first, so `SET.hands(0.3)` shows them), giving 300+
  arms.
- **The arms:** R6 arm blocks in 7 skin tones (sRGB -> linear), about 45 % with a shirt sleeve and cuff. Each ends in a blocky
  open or grasping hand (palm, 4 fingers, thumb), bent back at the wrist so the palm faces up toward Daniel. Each person faces
  the hang point. The arms lean a little out and forward, with a slow reach and sway (E.T).
- **Out of the fog:** in the vertex shader, every arm is placed a fixed depth (0.65-1.0 x scale) under the LOCAL fog top (the
  volume's own top noise), so each one comes out of a billow by the same length.
- **The wrists:** soft camera-facing fog puffs (3 per arm, `HandsFieldPuffs`) wrap each wrist where it breaks the surface.
- **The fog top:** while the field is on, fog.js turns the wisps over the top down to 0.15 (they washed the arms out).
- **Unchanged API:** `SET.hands(k, rise)`, `ST.handsIM` (sets.js reset() hides them all), `ST.handsOn`, `ST.lowFx` /
  `ST.highFx`. The cast's hand helpers are untouched.

**The fall (line 21).** While the lens is inside the layer, the density is no longer cut by 45 %. It is 0.42x within ~2.5 u of
the lens (Daniel reads) and 1.9x beyond ~11 u (blind). sets12 11 at u 0.55 is now a whiteout with Daniel readable; before, the
village showed through.

**Announced (outside my files):** only the 4 images below in `docs/models12/` and this section. There are no coordinate changes:
Y_FB / Y_FT, the tree, deck, catch and storm-branch positions are untouched. New scene objects: `FogCeiling`,
`HandsField0-3`, `HandsFieldSleeves`, `HandsFieldPuffs`. All of them start with Fog / HandsField, so village.js obstacle
scans skip them, and raycast is off on the ceiling.

**Images** (540x960, same lenses; before = the snapshot from before this part):
- `r2_fog_ceiling_before_after.jpg`: models12 10 / 11 / 12 / 13 / 18 and sets12 14 (the money shot) / 15 / 19 / 21 / 22.
- `r2_hands_before_after.jpg` (models12 14, sets12 10 / 24) and `r2_hands_crop_before_after.jpg`.
- `r2_fall_before_after.jpg` (sets12 11 at u 0.3 .. 0.9).

Page errors 0 on every run. Note: some trunk / flare textures differ between before and after because of other parts' work
that ran at the same time.

**Honest verdict / left:**
- From below, it now reads clearly as a low lumpy ceiling right overhead, glowing, with the trunks rising into it. It is a
  stylised **mammatus cloud ceiling**: dramatic, more "cloud" than soft translucent fog.
- Far off (~60-120 u, e.g. models12 12, sets12 22), the small sacks along the horizon can still read a little like a distant
  blue mountain line.
- The warm lantern spots are subtle (a pinkish cast over the square, not distinct pools).
- The trunk entry is a soft blue fringe on the bark, not swirling wisps.
- The hands read as many human arms with hands from above. Close ones in a low lens (sets12 24) can cut the frame edge large.
- **Cost:** 6 below / hands stills took 83-87 s against 68-75 s before (incl. boot, machine load ~6-8). Not measured at 1080.

### 13.r2-collapse-rain: support lashing, house panels, collapse light, rain clamp, netting, homeStorm tear (`web/story/m12/destruct.js`, `web/story/m12/bridges.js`, the rain block of `web/story/sets.js`)

**What changed (judge items 12: halo rope, flat brown panels, dark close lens, rain bar, stiff netting, floating bridge end).**
- **Support rope at y 70.5 (no more halo).** `KIT.lashing(T, y, thC, o)` (new, bridges.js): a rope wrapped `o.turns` (2) times
  round the bark as a helix (bark radius from `T.barkR`), between two bolted iron bracket plates with forged eyes, a hitch knot
  and frayed tails; returns `{meshes, tie, out}`. destruct.js builds the house support rope from it (rope r 0.1, darker wet rope
  material); the static `HomeSupportRope` and the rig use the same geometry, so nothing pops at the cut.
- **New static geometry: homeStorm stay lashing.** `K.bridge(..., { stays: { T, y, u, th } })` adds a `<name>Stays` group: a
  lashing on the tree at height y + two stay ropes to the hand ropes at span u. homeStorm has `stays: { T: T0, y: 76, u: 0.16,
  th: -PI/2 + 0.15 }` (W side of T0, above the deck). It is visible in home shots (thin ropes from the trunk to the bridge
  start, W of the deck). It was first placed facing the bridge at y 78, but it crossed the hook lens (sets12 0), so it was moved;
  the hook lens is clear now. No staging coordinate moved (bridge ends, deck, trees unchanged).
- **homeStorm home end tears and hangs.** `bridgeRig(name, { uPin })` (new option): with `cut: 0` the end follows the platform
  until `release0` and the span from `uPin` onward stays pinned. houseRig adds an `hsR = bridgeRig('homeStorm', { cut: 0, uPin:
  0.16, pinA, release0: T_BREAK + 0.3, release: 0.45, seed: 5 })` (skipped when homeStorm is in `tied` or `o.keep`). The first
  16 % of the span rides the deck down, tears at ~1.8 s and then dangles from the stays (swings, at t 6 hangs to y ~55.7).
  **u >= 0.2 never moves** (STAGING line 11-12: the family stands at u 0.2-0.3 in homeFall and walks u 0.4-0.9; checked with
  them posed on it, collapse12r2 20/21).
- **Wall panels.** `extrude()` rewritten: the inner face uses a canvas tongue-and-groove pine board texture (`InteriorBoards`),
  vertical cuts get log-end rings (`LogEndCut`), other cut edges long grain, with ragged mid-thickness and small splinters on
  the broken (non-corner) edges. Dormer gable prism faces got box UVs (they were flat brown).
- **Collapse light.** Lights in the rig root (off when the rig is hidden): a warm cabin lamp (PointLight 0xffb468, ramps in as
  the walls open from t 1.35, so no light leaks through closed walls), lightning flashes (0xb8c8ff at (6,76,30), on the jolts,
  break and snap; softened on the early jolts) and 2 lantern lights at the platform's anchor-post lanterns (fade in from t 0.9).
  Close lens (4,66,30)->(0,61,12): still t2.3 L54 -> L65; clip mean 65.7 (64-84 while the house is in frame); **after the house is
  gone (rig t > 4.6) only bark is left and the frame is L56-61** (not lit further: nothing is there to light).
- **Rain.** The rain shader scales each streak by clamp(dist/8) and fades it out below 1.2-3.5 m from the lens; streak 0.014
  wide (was 0.02). models12 15: the white bar is gone.
- **Netting.** The bay zigzag (straight 0.026 tubes, read as a truss) is replaced by two crossing sagging diagonals per bay
  (radius 0.017, sag 0.09-0.15) with a knot at the crossing. From far it reads as soft rope net (models12 8 / 1).

**Tests (new files, mine):** `web/test/collapse12r2.js` (stills: TEST=collapse12r2 SHOTS=... node src/render.js stills 540 960;
views 0-21 listed at the top of the file) and `web/test/collapse12r2c.js` (clips: 8 s segments, rig starts 0.6 s in:
`TEST=collapse12r2c T0=8k T1=8k+8 node src/render_range.js video 360 640 24`, k 0 house wide, 1 house E, 2 house close,
3 homeStorm end W, 4 homeStorm end + house from E, 5 homeShop NW, 6 homeShop along). Page errors 0 on all.

**Open.** The torn homeStorm end is a tangle of planks + ropes hanging under the stays (reads as wreckage, not a neat hanging
ladder). The house interior lamp gives the collapse a strong orange cast in the E clip. The rope netting is finer, so from very
far (town wide) it almost disappears. Rig bake time grew a little (one more bridge rig).

### 13.r2-fit: fit check after round 2 (`node src/fit12.js`)

**Run 1, on the round-2 scene as the four r2 parts left it: 44 open, page errors 0.** These were 17 penetration, 17
near-miss, 6 support and 4 z-fight items. Before round 2 there were 0 open (13.r2-trunks). All 44 came from round-2 objects or
from shifted sampling:
- `RopeBridgeStays`, the new homeStorm stays and their lashing on T0 (bridges.js, r2-collapse-rain): 1 real fault and 27
  by-design items.
- `HomeSupportRope`, the new lashing: 3 items in the reverse direction (bark into rope).
- the r2 school, shop and party: 3 penetration, 3 support and 3 z-fight items.
- `Balloons` / `LanternString` on the party deck: 4 items.
- 1 netting knot (z-fight).
- `st_crates` and `cabin:t12_cabin_c`: not changed. Their random support samples moved because the object ids shifted when
  the r2 objects were added. Their min / max gaps are the same as before.

**Fixed (bridges.js, the `o.stays` block only; no staging coordinate, bridge end, `stays.u` / `uPin` or lashing point moved):**
- The near stay rope ran 0.1 through the HomeDeck rail end post at (-7.7, 62.5, 19.5). The hand rope at u 0.16 is lower than
  the rail top, so the nearly straight stay cut through the post. The quadratic is now a cubic with the same 0.18 sag, and its
  lower half bows out along the bridge (`stays.bow`, default 1.7). The rope now comes down outside the post.
- The stay's hitch knot is now on top of the hand rope (it was under it).
- Checked before / after on `collapse12r2` 3 / 4 / 7 (hook lens, unchanged) / 8 / 13 / 16-18 and on the r2-fit lenses. The
  stays now show a slight belly at t 4.5; the torn end still hangs from the same points. Image:
  `docs/models12/r2fit_stays_before_after.jpg`.

**Justified (`web/test/fit12_ok.json`, 12 new entries marked "(r2-fit)").** Each one was looked at on a close lens (sheet
`docs/models12/r2fit_justified_lenses.jpg`):
- the school and shop knee braces, bolted 0.37-0.39 into the T2 / T3 bark;
- balloon strings and party lantern strings tied round the rail posts / pole tops (0.13 / 0.055 wraps);
- the stay lashing turns on T0's bark ridges, and the stay rings round the homeStorm hand ropes;
- bark ridges into the support-rope lashing turns;
- the stay lashing over bark furrows, and its bolts, eyes and tails off the bark (near-miss);
- support:
  - school / shop / gazebo: flush (median 0-0.012). Their 'nothing below' samples are corners on board-gap lines.
  - st_crates / cabin_c: sample shift only.
  - the stays: hanging ropes, not a prop.
- z-fight inside the school / shop GLBs (glass-door panes, a sill, the cupola base; no flicker in crops);
- 1 netting-knot face on a plank edge.

**Final run: 0 open, page errors 0.** Justified items: floating 2, penetration 158, near-miss 259, support 290, z-fight 221.
There are 0 bad ends. The scene has 1121 objects and 2.79 M triangles.

Lenses: scratch `web/test/r2fitp.js` + `build/r2fit_pts.json`, rendered only in snapshot copies under
`/tmp/claude-0/s/949951425115/scratchpad/s12t/r2-fit/snapA|snapB`, so no project test file was added. Tools for the scene
queries are in `.../r2-fit/tools/`.

**Not done / honest notes:**
- The shop / school GLB z-fights (4-8 faces) were justified, not rebuilt. They are inside t12_town.py, the buildings part's
  file.
- The 'nothing below' board-gap samples are a limit of the tool: it casts single-vertex rays.
