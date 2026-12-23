# REDO LOG #14 (shared-file edits, announced)

## VOLCANO / CRATER / LAVA / SKY part (2026-12-23)
Own files (new or rewritten): `web/story/m14/mountain14.js`, `crater14.js`, `sky14.js`, `lava14.js`, `erupt14.js` (the eruption rig),
`src/models/t14_mtn_kit.py`, `t14_mtn_rocks.py`, `t14_mtn_sign.py`, `t14_mtn_ledge.py`, `t14_mtn_lava.py` (-> `assets/t14_mtn_*.glb`:
run each script with `python3`), test lenses `web/test/mtn14.js` (`TEST=mtn14 ... SHOTS=0..15`).

**Shared-file edit: `web/story/m14/world14.js` (8 lines, nothing removed):**
1. imports `mountain14.js` / `crater14.js` / `sky14.js`;
2. `ASSETS14` ends with `...MTN_ASSETS` (the four `t14_mtn_*` GLBs);
3. `mtnH()` calls `mtnD(x, z, h, u, a)` before its return (the terraces), `mtnD` made right after `n1` (`ST.mtnPathD`, `ST.mtnN1`);
4. before `return W`: `mountain14(E, ST, W); crater14(E, ST, W); sky14(E, ST);`.

**Coordinate note:** the terraces change slope heights by about ±2.5 at most, on the mid-slope only. They fade to zero at the rim
(r < ~37), at the foot (the town stays at y 0) and along the path corridor. MAP.Rim, MAP.Edge, MAP.EdgeTop, MAP.DragonPool, MAP.TurnBack,
MAP.LavaStop and the lava route keep their positions. Anything that already uses `SET.mtnY` / `SET.slopeY` / `SET.path.at` follows
the new ground automatically. Hard-coded act cameras on the mid-slope may sit up to ~2.5 closer to the ground or further from it.

**Runtime mutations (no file edit):** `E.SKIES.night` / `E.SKIES.sunrise` are repainted, `E.SKIES.volcano` is new, and
`LOOKS.mpath.sky` / `LOOKS.mcrater.sky` are set to `'volcano'` (the sky stays red on the path and at the summit). The sky dome, moon
and red-sky dome follow the camera, through `scene.onBeforeRender` (it chains any previous handler; `ST.frameHooks`).
world14's dodecahedron instanced meshes, its path ribbon ('Path'), its path cracks and the old TURN BACK board are hidden or removed
at build. The `SET.*` names stay.

**New SET API:** `SET.mtnHeat(k)` (a per-shot multiplier on the hot cracks; reset to 1 every frame), `SET.craterWisps(t,k)`,
`SET.makeWisps(n, seed)`, `SET.signHot`, `SET.signDanger`. `SET.plume(t, k)` keeps its signature (it now draws modelled billows).
The `SET.erupt*` / `lavaRiver` / `lavaCool` / `edgeCrack` / `edgeTilt` signatures are unchanged.

## BURNED HALF + PROPS + CAST FIXES part (2026-12-23)
Own files: `web/story/m14/burned14.js` (new), `web/story/m14/props14.js`, `web/story/m14/home14.js`, `src/models/t14_prop_kit.py`,
`t14_prop_bread.py`, `t14_prop_flashlight.py`, `t14_prop_swing.py`, `t14_prop_burned.py`, `t14_prop_bakery.py`, `t14_prop_bedroom.py`
(-> `assets/t14_prop_*.glb`: run each script with `python3`; `t14_prop_bakery.py` imports `t14_prop_bread.py`), test lenses
`web/test/props14t.js` (`TEST=props14t ... SHOTS=0..10`).

**Shared-file edit: `web/story/sets.js` (3 lines):** imports `PROPS14_ASSETS` from `m14/props14.js` and spreads it into `ASSETS`
(after `...TOWN_ASSETS`, before the de-duplicating filter); right after `buildWorld14(E, ST)` it calls `SET.settleFootprints()` (Mia's
prints dropped by raycast onto the final ground: the path / village paving are built after props14, and act1 copies the prints'
matrices into 'Footprints2' at build). If a `t14_prop_*` GLB is missing the boot fails like any other asset:
run the scripts.

**Shared-file edit: `web/story/cast14.js` (announced, API unchanged):**
1. `dressLoaf`: a burnt loaf in a hand trails a thin dark-grey smoke wisp (`o.smoke` 0..1, default 1 when `o.burnt`); the same steam
   sprites, recoloured (warm white again for gold loaves).
2. the basket pool uses `t14_prop_basket` (same frame: origin = handle top) when loaded; `g.userData.loaves` is empty then.
3. the flashlight pool uses the `t14_prop_flashlight` body (scaled so its lens sits at z 0.352 like before; the lens gets the same
   unlit `lensM`); the beam cone + SpotLight are untouched.
4. `makeBrow('burnt')`: no pink patch and no brow-shaped line; bare skin, a soft grey soot cloud drifting up the forehead, three tiny
   curled singed hairs at each old brow, char flecks, a smoke curl.
5. Dad's apron: twill + a floury handprint in the speckle texture; the bib / waist panels sit flush (0.04 thick, `fz` = torso front
   - 0.022, pocket at `fz - 0.035`).

**props14.js:** `SET.bread(o)` keeps its contract (origin bottom centre, long along X, 0.46 long) but returns the modelled loaf
(`t14_prop_loaf` / `_loaf_burnt`), and `SET.breadGeo` / `SET.breadMats` point at it (so the cast's held loaf, the kitchen and the hot
rocks all use it). New: `o.kind` 'loaf_b' | 'boule' | 'baguette'. The burnt material is darkened (colour x0.6). The hot-rock loaves use a
matte, slightly deeper crust. `SET.footprints` stays the same InstancedMesh (act1 clones its material + matrices) with a new decal
(a child's shoe print pressed into the dirt: dent, pale rim, tread). `SET.deadTree` places `t14_prop_dead_tree` when loaded.
props14 now calls `burned14(E, ST)` at its end.

**burned14.js (the burned half):** the blockout's charred house clones (`SET.townHouses` with `burned: true`) are HIDDEN and their
entries set to `burned: false, charred: true` (so town14's code-primitive rafters / rubble / pickets are not added); at the same z
(x -14.2, facing the street) the modelled burned houses a/b/c stand, `SET.burnedHouses` = the groups (`h.o2` on each entry). Charred
fences at x -7.4, rubble heaps, four dead trees. `SET.swing` keeps its position / turn (`MAP.Swing` unchanged); its old tube children
are hidden and `t14_prop_swing` (the melted set) is placed inside it (`SET.swingModel`) with an ash decal. The 1976 plaque:
`MAP.Plaque` (new, world).

**home14.js:** bedroom: MIA bunting over her headboard, fairy lights along the back wall, a wall shelf (books, a blue toy dragon)
over Daniel's side, a round braided rug + dollhouse + mushroom lamp on Mia's side, floor toys on the big rug. Kitchen: the brick
oven (cracked), flour sacks, a peel, two bread racks, a baker's bench at the back wall, counter clutter, `SET.kitchenBread` = the
`t14_prop_bread_bowl`, a warm sunrise PointLight through the window (`SET.kitchenSunK(k)`, reset to 1). No anchors moved.

## Village dressing (town14v.js, t14_town_props.py)

**New files:** `web/story/m14/town14v.js` (the living village: ground, bakery front, porch, street dressing, greenery,
chimney smoke, hills + tree lines around the mountain, 36 townspeople extras), `src/models/t14_town_props.py`
(-> `assets/t14_town_{breadbay,chalkboard,breadstall,rocker,pots,pot,lantern,handlantern,signpost,flowerbed}.glb`),
`web/test/village14.js` (fixed test lenses 0-15: 3 wides, bakery, porch, windows, square, panic, and a model sheet at (-300,0,300)).

**town14.js:** calls `townVillage(E, ST)` before `return W`.

**Shared-file edits (sets.js, small):** imports `TOWN_ASSETS, VILLAGERS` from `./m14/town14v.js`; `ASSETS` appends
`TOWN_ASSETS` (deduped with a filter); `EXTRAS = [...TOWN, ...VILLAGERS]` (v0..v27 adults, v28..v35 kids, existing avatars);
`after()` calls `E.SET.townAfter(E, t, i)` when present (right after `if (!ST) return;`).

**New API (no existing anchor moved):** `MAP.BreadStall`, `MAP.BakeryWindow`, `MAP.Rocker`, `MAP.StreetLamps`;
`SET.townStrings` (the paper-lantern strings across the street; hidden automatically while a dragon is in the street),
`SET.townAfter`, `SET.townLife = {modeFor, SPOTS, VILLAGERS}`, `SET.hillH(x,z)` (hill height, 0 near the town and the
mountain foot). Acts may set `E.CUR.townMode` ('evening'|'day'|'panic'|'watch'|'sleep'|'dawn'|'none') and
`E.CUR.townClear = [[x,z,r],...]` per frame to override the default mode (by look + line) / keep spots clear; both are
cleared every frame. Extras hide near the camera, under a dragon, within 1.3 of a main character or when covering one.
Note for the volcano worker: pines/birches ring the mountain foot at rM 158-198 (not on the town face, |angle| > 0.62).

## REVIEW of village + burned half + props + interiors (review14, 2026-12-23)
Picky pass against #13 frames (all 43 lines at FRAC 0.5 + village14 / props14t lenses), small fixes in the owning files:
- `town14.js` (ScorchedGround): the 70 x 90 plate is subdivided with an RGBA vertex colour: big soft soot / ash patches break the
  7 x 9 tiling, and the alpha frays out to the grass on the west / north / south edges (it ended in a hard straight line on the
  hill, lines 2 / 3). The texture's zigzag pen "cracks" are replaced by grit + cinder lumps + a few charred twigs. It is now
  transparent (depthWrite off, renderOrder -2). OldFlow: rougher (0.96), env sheen 0.25, darker albedo, crust cracks + grit, a
  rounded toe; ~90 darkened basalt blocks from `t14_mtn_rocks` (rock_c/d/g) along its edges and toe (imports `parts`, `scatter`
  from `mountain14.js`).
- `town14v.js` (Hills14): low-frequency meadow patches in the vertex colour (darker rough grass, dry yellow-green swathes).
- `home14.js`: `ho_clock_wall` (a clockmaker's rack hanging by the kitchen ceiling) -> `SET.kitchenClock` (SET.clockFace, 6:10).
  Ceilings: tongue-and-groove board textures on CeilingPlaster / KitCeiling, exposed beams (bedroom 4, kitchen 4), a paper globe
  pendant (off) on the bedroom ceiling rose, two green enamel pendants over the kitchen table (emissive bulbs, no new lights).
  Floors (Dan/Mia/Hall/KitFloor maps) repeat 1.6 (narrower boards). No anchors moved.
- `props14.js`: the burnt loaf material (`SET.breadMats[1]`) is charred: rougher, less env sheen, an onBeforeCompile pull toward
  a sooty grey-brown (customProgramCacheKey 'breadBurnt14').
- **Shared `cast14.js` (announced, API unchanged):** `SET.flashlight`: an `o.at` aim dips 0.3 toward the ground ahead and the torch
  is 1.3x (aimed level at the lens it read as a white disc; line 15). `makeBrow('burnt')`: the three looped curls (they read as the
  digits "999" / "ppp") are a dozen short kinked stubble hairs.
- **Shared `mountain14.js` (volcano part's file, announced):** Path14 gets an RGBA vertex colour (outer columns fray to 0, the first
  ~3 units at the street fade in), transparent, depthWrite off, renderOrder -1 (its straight edges + square foot read as a board
  on the grass, line 15).

## Volcano review pass (picky review vs #13, 2026-12-23)
Own files touched: `web/story/m14/mountain14.js`, `crater14.js`, `lava14.js`, `erupt14.js`. **Shared-file edit: `web/story/m14/world14.js`
(1 line):** the lava route's slope control points now meander inside the gully trench (|x| <= 3.4 between z -205 and -75); the crater
notch (0, -219), the foot (0, -66) and everything from z -66 to MAP.LavaStop are unchanged, so `SET.lavaRoute`, `frontPoint`,
`MAP.LavaStop` keep their ends. Fixes:
- `Path14`: the ribbon ends 1.5 before its highest point and tapers over its last 5 units (it stood up as a square pale slab on the
  crest in line 17 / mtn14 view 5).
- the slope shader: the green lower slope gets detail from the town lawns' photo grass (`textures/grass_col.jpg`, hue kept; it read as
  flat olive felt in line 16 / view 3) + worn dirt patches; the cliff strata are warped by noise (the rim read as a layer cake).
- the gully: its bare bed follows the route (dark old basalt, ~3-6 from it) instead of a straight 0.075-rad wedge; boulders are kept
  off the bed only (5.4), trees off 6.5 from it, so world14's trench walls are dressed (the wide empty pale band in lines 14 / 23);
  tall trees stay off within 11 of the path inside the old wedge (line 16's sky). Boulders on a terrace lip sit down to its low side.
- `lavaMat` `o.banks` / `uBanks` (new, default 0): ragged, crusted levees + plates at the tip; on for `SET.lavaRiver` and `SET.oldRiver`
  (the ruled orange strip in lines 25 / 33). The front's slow / stopped crust is darker basalt (it read as a smooth brown tongue).
- rim crags: varied height and sink (variant order unchanged: the dragons' rim shots are framed on it) + scree/boulders at their feet.

## Model review screenshots (review sheets, 2026-12-23)
`docs/audit14/review/{village_sheet,mountain_sheet,props_sheet,before_after}.jpg` (540x960 stills, labelled with PIL). New test files only
(no shared file touched): `web/test/rv14_nocap.js` (mutes fillText / strokeText on the #out context = no word captions), `rv14_act.js`
(act lines, no captions), `rv14_vil.js` / `rv14_mtn.js` / `rv14_prp.js` / `rv14_cst.js` (village14 / mtn14 / props14t / cast14 lenses + reframed
review lenses in slots 20+). Run e.g. `TEST=rv14_vil STILLS=<dir> SHOTS=26,1,24 FRAC=0.5 node src/render.js stills 540 960`. All renders 0 page errors.
Before/after = out/s14_final.mp4 at each line's FRAC 0.5 vs `rv14_act` at the same time.

## CAST redo r2 (director's notes: Dad's face, Mia's ledge pose, props in hands) (2026-12-23)
Own files: **shared `web/story/cast14.js` (announced, all existing signatures unchanged)**, new `src/faces_dad14.py` (-> `faces/dad14_stache.png`,
`dad14_brows.png`, `dad14_flour.png`: run with `python3`), new test lenses `web/test/rv14c2.js` (`TEST=rv14c2 ... SHOTS=0..13`; slots in its
header). Not touched: act1-3.js, dragons14.js, web/story/proto/, sets.js. (Note: a `web/test/rv14r2.js` of this part was overwritten by the
props/interiors r2 worker with its own file of that name; this part's lenses are `rv14c2.js`.)
1. **HUMAN DAD's face.** av2_dad's 3D `mustache` accessory (a scribbly black hair card that covered the bottom of his eyes: the "goggly"
   read) is hidden in cast14 (`/mustache/` mesh). Dad wears the same clean round-eye faces as Mom / Daniel in #13; `makeBrow` for `dad`
   (mode 'burnt', his default) erases the drawn brows as before and composites the three PIL overlays: small singed PINK patches exactly
   where the brows were (soft, a faint shine, a few tiny stubble dots; no soot cloud / curls / smoke curl for him any more), a neat
   trimmed dark-brown moustache between the eye bottoms and the mouth (clear of every mouth he uses), a flour smudge on his left cheek.
   The apron + flour handprint are unchanged. Daniel's 'burnt' (the ending) is unchanged.
   Also: Dad's `'smile'` resolved through av2_dad's face plan to `c_angry` (a frown, line 37 "She always knew"): for Dad `'smile'` -> `'proud'`.
2. **Ledge poses (exported on SET):** `SET.edgePeek(id, P, out, t, o)` (standing on the lip, feet together, a bow at the hips o.bend 0.3,
   hands on her knees, head tipped up o.look so the face reads, slow sway) and `SET.slipping(id, P, out, k, t, o)` (k 0..1: the front foot
   shoots out over the edge, the body tilts BACK and rolls a little (o.side), both arms flung up and flailing, head back; out o.fwd, down
   o.drop on a short arc; returns { c, fall }). `SET.slipOff` (the act's call, same signature) now = edgePeek at k 0, the teeter 0..0.3
   (the peek wobbles, the arms windmill), `slipping` from 0.3. Line 18 picks this up with no act edit (no T-pose at any FRAC).
3. **The hand grip:** `SET.holdProp(id, arm, obj, o)` puts any (scaled) prop AT the R6 hand end (the arm block's end face): its near side
   tucked `o.inset` (0.2 studs) into the fist, centred on the block (o.dx / o.dz), oriented by `o.q` (arm-joint frame); measured from the
   prop's own meshes (sprites ignored). Returns { obj, hand, out, reach }. `SET.handEnd(id, arm)` = the hand end centre (world).
   `SET.holdBread` now uses it (long axis across the hand, crust top to the arm's front; same options + o.inset / o.dz; `g.userData.reach`)
   so the loaf / burnt loaf sit IN the hand, not through it. `SET.eatBread`: the bite point is solved so the LOAF (arm length + its reach)
   comes to the mouth, not the fist. Basket (handle in the fist) and flashlight (body in the fist) keep `SET.grip` (correct for them).
   No croissant prop exists in #14 (props14 kinds: loaf, loaf_b, boule, baguette); `SET.holdProp` works for any of them.
Checks: 540x960 stills only, 0 page errors on every run, mean luma of the compared stills 83-157 (>= 65). Deterministic (pure in t; PIL
overlays seeded).

## Props / interiors review r2 (director's notes on the review sheets, 2026-12-23)
Own files touched: `web/story/m14/props14.js`, `web/story/m14/home14.js`, `src/models/t14_prop_bakery.py` (the sacks rewritten),
`src/models/t14_prop_interior.py` (new). Run `python3 src/models/t14_prop_bakery.py t14_prop_flour_sacks` and
`python3 src/models/t14_prop_interior.py` (-> `assets/t14_prop_{pot_rack,hutch,jar_shelf,rag_rug,rag_runner,log_basket,kid_desk,mobile,beanbag}.glb`).
No shared file touched; no anchor moved; act1-3 / dragons14 / cast14 untouched (the line 42 fixes work through `SET.breadMats[1]`).
- **Hot-rock bread (P6, line 40):** `SET.hotRockLoaves` entries are now GROUPS (act3 still scales them x2.3 and spreads the pairs) holding
  modelled boules, batards and baguettes. Their crust uses the new `SET.warmCrust(mat)` (onBeforeCompile: the lit colour is re-tinted to
  the crust's own albedo, capped at 0.7 x albedo, so the volcano's red / orange light no longer turns it red). A frame-hook steam (own 40
  sprites) rises off each loaf when the lens is within 26 of `MAP.HotRocks`.
- **Burnt loaf (line 42):** `SET.breadMats[1]` is a charcoal crust (coal-black / smoky roast brown / ash grey from the map's luminance,
  plus procedural char blotches and ash specks so every side reads burnt: the held loaf is seen from its side). Any visible loaf mesh
  in that material (except the table's `SET.burntLoaf`) trails a dark curling smoke wisp (frame hook, 20 sprites, pure function of
  `ST.lavaTime`). The table's plate loaf is charcoal too.
- **New helper:** `SET.frameHook(f)` (the ST.frameHooks / scene.onBeforeRender chain used by mountain14 / sky14).
- **Flour sacks (P11):** flat-fronted burlap sacks (rounded-square section, arc-length UVs, visible weave + slubs + side seam),
  gathered necks with twine ties + frilled tufts, a printed "FLOUR / FINE BAKERS" stencil with a wheat sheaf, one open sack with a
  rolled cuff, a flour heap + tin scoop, a small spill; a soft flour-dust canvas decal on the kitchen floor round them.
- **Kitchen (P10):** Welsh dresser (jars FLOUR/SUGAR/OATS..., plates, mugs) on the left wall past the oven, a jar shelf on the back wall,
  woven rag runners under the table and under the two-shots' spot (the oval braided rug read as a target: built, not placed), two
  more chairs on the table's far side, two counter stools, a log basket + broom, a coat rack by the door, and a hanging pot rack
  (copper pots, skillet, garlic, herbs) from the ceiling between the oven and the table.
- **Bedroom (P8):** a kid's desk with reading lamp / books / volcano drawing on the door wall (z 2.4..3.9), a reading corner (bean bag,
  floor lamp, owl plush), a small runner, a robot, an elephant plush, a second toy box, and a mobile (moon, stars, rocket, dragons)
  from the ceiling. The middle floor between the big rug and the beds stays clear: Dad's walk from Mia's bed to the door (line 5).
- New PROPS14_ASSETS: the GLBs above + library `cw_stool`, `in_lamp_floor`, `in_coat_rack`, `in_toy_box`, `gd_plush_owl/elephant/cat`, `gd_toy_robot`.

## Redo round 2: lava front / hot path / clouds / boulder (director notes, 2026-12-23)
Own files only: `web/story/m14/lava14.js`, `mountain14.js`, `sky14.js`, `src/models/t14_mtn_lava.py` (-> `assets/t14_mtn_lava.glb`, rerun
with `python3`). No shared file touched (act1-3, dragons14, erupt14, world14, proto untouched). Before / after:
`scratchpad/redo14r2/lava_mtn/{before,after}/`, sheets `before_after.jpg`, `front_ba.jpg`, `path_ba.jpg` there.
- **The stopped front (lines 33-34, review M8)**: `front_stop` in t14_mtn_lava.py is remodelled (`build_stop`, the adv / slow states
  unchanged; same node name + unit frame, so erupt14's rig is untouched): a hot core (`LavaStopCore`: chilled crust texture with an
  emissive crack network), ~130 chunky black crust plates (`LavaStopPlate` / `LavaStopPlateSide`, sides glow) laid over it with
  glowing gaps, a raised rounded levee round the nose whose plates are tilted / torn + upturned slabs, fallen crust blocks at its
  foot, 9 small glowing drips (`LavaStopDrip`). Built world-proportioned then squeezed x 1/1.6 (the rig stretches x).
  `lava14.js frontDress(E, ST, W)` (called from mountain14, a per-render frame hook): keeps the stop materials glowing when cooled
  (emissive = e0 x (0.42 + 0.58 x erupt's lavaCool ratio)), pale steam off the nose + body (4 SET.makeWisps columns), and a small
  orange PointLight `FrontDoorGlow` (E.scene, always present, intensity 0 when the stopped front is not shown) one step ahead of the
  nose: the step / door base pick up a faint orange glow.
- **Hot path (line 16, mtn14 views 3 / 4)**: the volcano mesh has a new `zoneP` attribute (path heat: from path.at(0.15) up, 1.2-16
  from the path), shader: scorched patches + broken cellular glowing crack lines (fwidth-thin), shown even under mnight, faded with
  camera distance (45-95: town wides stay clean) and under 2.5-7 from the lens. ~45 extra small hot_a / hot_b rocks beside the path
  (u 0.2-0.8) and 9 steam vents (pale wisps, visible within ~75 of the camera in mpath / mnight).
- **Boulder (view 3, a mossy rock_m hung over the slope)**: `seat()` for every mountain boulder + rock-fall: leans 60 % into the
  slope and sinks until its 8-sample footprint is in the ground (stumps / snags 25 %).
- **Clouds (sky14)**: banks are painted per bank on a scratch canvas: stratus streaks + 2-6 uneven cumulus heads (one big lump + very
  different sub-lumps, uneven gaps), soft gradients, lit cap toward the light, feathered + torn bottom (no ruled clip line). Night
  alpha 0.65 -> 0.8, 14 banks.
- **Determinism fixes**: frame-hook placements now refresh matrices (the renderer updates matrices BEFORE scene.onBeforeRender: the
  first render of a shot drew hook-placed objects at the previous / origin position): the glow light, the Crater14 wisps group, and
  act2's line-16 red-dome clone (sky14 makes any redSky clone follow this render's camera). First vs second render of lines 15, 16,
  25, 26, 33, 34 now byte-identical.

## Act 3 redo (adversarial review of web/story/act3.js, L29-L42)
I checked my own 540x960 stills of every line at FRAC 0.15, 0.5 and 0.9, stills at single word times, and two 360x640 clips (91.9-104.2 and 104.2-119.2). Every run ended with 0 page errors. I edited only `web/story/act3.js`; the scratch test lenses (web/test/a3r_*.js) are deleted. Sheet: `docs/audit14/review/act3_sheet.jpg` (every line at 15 % and 50 %).

Fixes (things the restager had marked closed that were not):
- **L33 "One step from our front door"**: the v2 'stop' lens looked north, away from the house. The 'step' lens stood on the porch with the door behind it. So no frame showed the door, and Dad's head was cut on both. Now 'stop' is a high wide from in front of our house looking up the street: the river, Dad 3/4 with his head in frame, and Daniel 3/4. 'step' is a low lens from the street: the stopped crusted nose in the foreground, and the stoop and front door one step behind it, pushing in on "door".
- **L38 clock / tuck**: both v2 lenses stood outside the bedroom's head wall (x < 294; the beds' heads point -X), and the 6:00 clock was never in frame. Now both lenses are inside the room. The clock reads 6:00 at the top left with the nightstand and Daniel's bed beyond. The tuck lens is between the beds, so Dad's face is 3/4 (not top-down) and Daniel's face shows on the pillow. The push on "first" is gentler (0.94).
- **L31 glasses slide**: the dip played in the side 'dive' lens, and the glasses hung off his face (99.7-100.3). The 3/4 gulp lens now starts on "swallowed" and sits higher (yaw 40, pitch 24), and the dip is 0.12 (the lava stream does not need the dip). The hop now happens on "So I" and the body comes down on "dove".
- **L30**: Daniel had his back to the lens (only his rear and tail read). His body is now turned 3/4 to the lens with his head up at Dad. The lens is pulled back so Dad's roaring head and all of Daniel stay in frame.
- **L34**: the 'fear' frame never showed Dad. I added a 'dad' sub on "dad": over the crowd's heads up at Dad roaring 3/4. The roar now holds until "gulping".
- **L35 'windows'**: was a plain house front with nobody in it and no Dad. Now the lens looks up the sleeping street with lit windows on both sides and Dad's shape far up it (3/4), dollying sideways.
- **L36**: in the flight wide, Dad was cut off except for a wing. He now leads the pair in frame. In the ride lens the glasses read edge-on as a black "stick". The lens is now lower and more in front, so his face and the glasses are face-on and Mia laughs behind his head.
- **L37**: in 'porch', Mom had her back to the lens; she now turns 3/4 to it with her arms open. In 'laugh', her arm block covered her face; her hand now goes to her chest.
- **L39**: Dad was straight front. The lens yaw is now 62, so Dad is 3/4.
- **L42**: the ceiling filled about 40 % of the frame, and the crash cut off the loaf. Now fov 50 from further back, and the crash is 0.86. The ceiling is about 20 %, and the loaf, the smoke and his face stay in frame.

Still open:
- L31: the near pavement/crust mound fills the bottom ~30 % of the gulp lens, and at some frames the left glasses rim sits slightly outside the face.
- L37 porch: Mia's back is large in the left foreground (she runs up; there is no hug).
- L29: the ring close-up is still ~30 % of the frame, and the 'small' lens has a blurry pavement foreground.
- L40: the claw does not reach a loaf.
- Everything else in the restager's open rows (frontShrink, sleepers in windows, the L42 smoke boost, the doormat, a clearance test) still needs shared-file helpers.

## Director notes on act sheets (14:30 UTC) - MUST be fixed before the 1080 render
- L5: camera on top of Dad's head; we never see the kiss or faces. Use a 3/4 two-shot of Dad bending over Mia, both faces readable.
- L6/L7: extreme close-ups crop heads (L7 Dad face fills frame with caption across it). Pull back to #13 framing (head + shoulders, eyes in top 30-45%).
- L8: Dad's hands "hot like a heater" have no glow/heat cue and Mia's feet are not shown. Show Mia warming her feet.
- L12: sneeze smoke puff is faint and off to the side; make the puff read clearly from the nose.
- L13: Mia's empty bed must be the subject (bed in focus, Daniel reacting).
- Act 2 L17: Daniel cut off at frame edge; L18 shows only Mia's legs - must show Mia's FACE on the rock edge; L24 grey washed-out filter - normal colour; L27 Daniel half out of frame.
- L35: Dad tiny in the street at 15%; L34 "gulping" shot is fine but must NOT show lava spilling past the town.
- L42: the burnt loaf looks like it floats above Daniel's shoulder; put it clearly in his hand/on a plate with the smoke rising from it.
- L41: Dad should be in the morning kitchen shot with the family (Mom optional), not only Mia.
- USER REPORT (14:30 UTC): "the faces are reversed, like Daniel's face is reversed". Top priority in the final hunt: compare Daniel's head/face/hair in every line against #13 (../s13/out/s13_final.mp4): mirrored face or hair texture, face on the side of the head (head yaw vs torso, e.g. act2 L17 shows the face on the right side of the head with brown-looking hair and pants under the red key), head turned away from where the body faces, flipY mismatch between cast14's brow canvas texture (flipY=false) and the original face texture (flipY default true). Fix the root cause, not per shot.
- FIXED 14:50 UTC (root cause): cast14 browTex made the brow canvas copy with flipY=false while the FACES png textures use flipY=true, so every face that got brows ADDED (laugh, spicy, sneeze, scared, proud, sad...) rendered UPSIDE DOWN (brows below, mouth above). Now tx.flipY = orig.flipY. Verified with web/test/flip14.js (all Daniel faces upright; Dad's GLB face still upright). Final hunt: re-check faces in all lines anyway.

## Act 2 redo (review pass, web/story/act2.js only)

An adversarial review of the restaged act 2. I rendered my own stills of L15-L28 at FRAC 0.15 / 0.5 / 0.9 plus about 80 probe frames,
and 360x640 clips of L17-L20, L26-L28 and L27's fire. Every render had 0 page errors. Luma is 69-151 (it was 64 at L18 0.9).
The sheet is docs/audit14/review/act2_sheet.jpg.

Fixed (each one checked again in a re-render):
- L15 climb: Daniel walked past the lens, so we saw the back of his head, cut off at the frame edge. The lens is now further up the path and he stops short of it. His face reads, with the TURN BACK sign beside him.
- L16 sky: the pull-out ended inside a pine (a green frame). It now pulls out on the open side, toward the town lights under the red sky. The floating boulders at the top of the frame are gone.
- L17: the old 'rim' shot never showed the hole. There is a new 'bowl' sub-shot at "giant": over Daniel's shoulder, down onto the pool, with Dad's dark shape in the steam. In 'rim', Daniel's hair and jeans were lit brown; they are back to black and dark with the cool key (coolDan). His face is now 'fright' (it was 'gasp', which rendered as a smile). In 'gulp', the snout used to sink under the surface. Now the dip is shallow and the lens is a side 3/4 at jaw height (MOG3). The lava stream visibly rises into the open mouth, then the throat bolus shows.
- L18: the crack insert now looks along the break line, so the glowing split opens across the frame. The slip had a washed-out white face; the key is softer there and the exposure is up.
- L19: the spin wide cut off Dad's head at the frame edge; the lens is now pulled back and up. In the catch, Mia's back was to the lens; the lens is now on her face side, and the belly key is softer (it was a white blow-out).
- L20 "Got you, Peanut": Mia's head sat INSIDE Dad's snout (0.4 u from his mouth). LIFT is now look [-0.3, 0.3], nl -0.15, with AT2 [-1.6, 8.0, 7.2], which puts her 2.1 u from the mouth. The lens is on her face side, with his head 3/4 above her and crashIn at 0.88. Her face sits above the caption band.
- L21 flour: the shot was mostly a blown-out belly. It is now chest-up, with a lower key.
- L22 bubble: Dad was small behind foreground rocks. The lens is now on his right, over the pool.
- L23: the townsfolk showed only the backs of two heads at the frame edges. Now three townsfolk (t3-t5) run AT the lens away from the mountain, so their faces read, and two pointers stand further up the street. The town's panic runners are behind them.
- L25 Mom: the act's hand-made duvet ran off the FOOT of the bed (the ry sign was wrong), and her body was lifted 0.32 u, so her shirt and jeans showed. She now uses SET.sleepIn (no duvet) plus her own duvet up to her shoulders. The lens is 3/4 from the pillow side and her face reads.
- L26 gulps: the lava front was 6 u ahead of his mouth, so he gulped from bare paving, and his head was cut at the frame edge. Dad now wades 12.5 u up the street into the front (DFWD), and the gulps run 0.6 s. There are two visible streams into the mouth, on "gulped" x2. The front pushes him back to DADST by "dragon". The lens is GCAM, and the sidewalk runners keep clear of it (townClear).
- L27 scared: the head was cut at the frame edge; there is now a trk. In 'fire', the jet came AT the lens and Dad's tail swept through the frame. The lens is now in front of him with Dad behind it: his face shows until "fire", then the jet leaves diagonally out of the frame.
- L28: SET.aim ran AFTER DR.transform, so it moved the arms away from the hand flames and paws; that aim is removed. The wings shot was from straight behind, with Dad filling the frame and a town lamp in it. It is now from back-left: the wings, his profile, and Mia on the bakery roof.
- Scratch hooks (window.A2CAM / A2E / A2P, as act3's A3CAM) are null in every render.

Still weak (not fixable in act2.js, or left as they are):
- L25 flow / L26 toomuch: the lava river is still a narrow ruled ribbon (erupt14 / world14), not lobes splitting round Dad. "Too much lava" reads only from the push-back.
- L22 bubble: the pool rise is mild (eruptPool), and Dad looks off to his left rather than down at Mia.
- L20: Dad's gaze goes to the lens, not to Mia (gaze [0, 0.35] barely moves the eyes). Mia is small in the frame.
- L27 fire: at the jet root, the white glow covers his face for about 0.4 s, and his hair reads brown in the fire light.
- L28 wings: a street-lamp post sits at the right frame edge, and the blue paw is a ball in the foreground at k ~0.65.
- L24 sepia: the kid's eyes are bulging and the backdrop is plain sky (unchanged).

## Act 1 redo (review pass, web/story/act1.js only)

An adversarial review of the restaged act 1 (L0-L14). I rendered my own 540x960 stills of every line at FRAC 0.15 / 0.5 / 0.9, plus two full 360x640 / 24 fps clips of 0-49.4 s (one before the fixes, one after) checked in 4 fps strips and 24 fps windows. These ran against the LIVE act2.js and act3.js. Every render had 0 page errors. Luma is now 66-163 (it was 61 at L1 0.9). The sheet is docs/audit14/review/act1_sheet.jpg.

Fixed (each one checked again in a re-render):
- L0 roar: the low lens cut both flinching extras at the frame edges, heads off. It is now over Daniel's right shoulder as he turns to the mountain, with the four townsfolk flinching beyond him and all heads in frame.
- L3 walk: Daniel was in profile or seen from behind, and he walked out of the left edge. He now walks TOWARD the lens, 3/4 front, with the charred row and the 1976 plaque pillar over his shoulder.
- L3 houses: Y64 and mostly fence. The lens is now higher, over the fence, onto the ruined foundations, and lifted (Y84).
- L3 plaque: the whip on "set" landed on the BACK of the plaque pillar (blank bricks). There is a new 'plaque' sub-shot from its face side: "1976 NEVER CLIMB THE MOUNTAIN" reads.
- L4: the "I'm Daniel" hand-to-chest pushed the arm OUT to the side (wrong SET.aim z sign). His hand is now on his chest. On "night", Dad turned to the mountain and showed the back of his head; he now glances up the street in profile.
- L5 kiss: the frame was the top of Dad's head the whole time. The lens is now on the window side, low. Dad lifts his head to k 0.45 on "Night, peanut", so both faces read: he smiles down at her, and Mia is awake and happy. 'leaves': the old lens on Daniel's pillow cut his face at the bottom edge. It is now from the window corner: Dad walks past Daniel's bed and out of the door.
- L6 "the roar": the window was never in frame. The line is now his worried face ('worried_open', no forehead dot), then a cut on "the" to an over-the-shoulder shot ON the window axis. The mountain copy in the panes flares on "roar" (drift 0.05, a soft push so his head stays in frame).
- L7 laugh: Dad's head was cut by the right edge. The lens is re-centred on the two of them, so both faces are in frame.
- L8 hands: the old lens showed the backs of two arm blocks from behind his shoulder. It is now a close 3/4 front on the two glowing hand ends with his face above (glowHands 0.42). His face is 3/4, not straight front.
- L10: Daniel was half out of the left edge. The lens now aims between him and the board. On "says" it cuts to the OVEN BROKEN board, which fills about a third of the frame, with a push on "OVEN".
- L11: "where?" now has palms forward (a small shrug) before the turn to the mountain.
- L12: the puff came out beside his shoulder, and on "smoke" he turned his head away, so the frame was the back of his hair. The lens is now more profile, so the puff leaves the face forward. His hand comes up in front of him and his face stays readable.
- L13 empty: the old reverse framed Daniel's bed, and the thrown-back duvet read as a second bed. The lens is now from the foot of Mia's bed: the M-I-A bunting over the headboard, the bare sheet, the pink duvet at the foot. The sit-up shot is a little tighter.
- L14 prints: the lens is moved off most of the pale paving slab. The prints and the pink bow lead to the TURN BACK sign.
- L1: exposure x1.45 (luma 66-74). It is still a dark silhouette, with no flour.

Found but NOT fixable in act1.js (for the engine / sets owners):
- FLICKER: on some single frames (1-2 frames at a time), the bedroom and kitchen wood floors render as the town's photo grass. With the current lenses this happens at about 23.4, 24.9, 28.8-29.1 and 40.9 s, and in the original clips too. The rugs and characters stay on top. It is deterministic for a given camera path. I ruled out Ground14 (I hid it per frame: no change) and the meadow Hills14 z-fight (I lowered it 0.5 per frame: no change); both experiments are reverted. It looks like a texture-binding problem: the floor material sampling grass_col.jpg. It probably affects act3's interiors too.
- The L2 kid (t6, av_crowd_12) is a dark face at night, with arms swinging wide in the hike clip. The asset is cast-side.
- S6: interior ceilings still take about 15-25% of the frame in L5 'leaves', L7, L8 and L12.
- The L13 sit-up duvet is a flat slab (duvet14). M2 / M3 / S10 / R1 (dragon, mountain, burned-house assets) are as the restager reported.
- web/test/a1x_top.js (the restager's scratch lens) is still in the tree; my own scratch tests are deleted.

FIXED floor-grass flicker (engine/sets): cause = the town ground plate (world14.js, PlaneGeometry(900, 900) = 2 triangles, renamed Ground14 by town14v.js, y -0.02) runs under the interiors (x 300-360). When the camera stands over a 900 m triangle, SwiftShader clips it at the near plane with ~cm depth error, so on some frames the plate's depth beat the wood floors 2 cm above it and the whole floor showed grass (rugs/characters, a little higher, stayed on top). Not a texture swap: forcing Ground14 hidden in-page on the bad frame (24.833 s) removes the grass (the earlier per-frame hide was undone by the stage). Fix = one line in web/story/m14/world14.js: PlaneGeometry(900, 900, 90, 90) (10 m quads; same size, UVs, look). Verified: A/B in one page at 24 fps over 22.9-25.5, 28.0-29.4, 40.3-41.5 s: the 2-triangle plate shows grass floors at 23.917, 24.167, 24.292, 24.833, 24.958, 25.458, 41.042, 41.125 s; the subdivided plate shows wood in every frame. 30 fps sweep after the fix over 23.2-23.6, 24.7-25.1, 28.6-29.3, 40.7-41.1 s: wood floor in all frames. Page errors 0.

## Final pass (glitch hunt, sound, verification, par plan) 2026-12-23
Edited: `web/story/act1.js` (L7 lens), `act2.js` (L18 slip lens + key, L24 grade, L28 wings lens), `act3.js` (L30, L34 'fear', L38 tuck
lenses, L41 human Dad with the basket, L42 loaf held at chest height), `cues.js` (L23 crowd gasp; L34 crowd gasp, roar on "dad",
gulp on "gulping"; L25 rumble occ off), **shared `m14/town14v.js`**: Hills14 discards its fragments inside the interior footprints
(bedrooms / hall x 293.8-306.2 z -27.2..11.2, kitchen x 321.7-338.3 z -6.8..6.8). Root cause of the "floor turns to grass" frames: the
meadow mesh (10-50 u high there) runs under the interior sets and its photo grass came up through the wood floors (L6 sunrise was grass
for most of the shot in the 360 clip). hillH is unchanged, so trees and the window views are as before.
Checks: stills at 0.1 / 0.5 / 0.9 of every line, full 360x640 clips before / after, jump + single-frame flicker scans (none left besides
the L23 shake), 0 page errors everywhere. Mix: build/events.json -> build/mix.wav, -14.3 LUFS integrated (ebur128), true peak -1.0 dBTP.
Par plan re-measured (build/par_plan.json), boundary identity check passed. Sheet: docs/audit14/review/final_sheet.jpg.
Scratch: /tmp/claude-0/s/949951425115/scratchpad/acts14/fin/ (clips finA/finB, stills, tools). web/test/a1x_top.js (restager's) still in the tree.
