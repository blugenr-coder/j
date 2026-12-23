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
