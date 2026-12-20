# Requests from act 1 (web/story/act1.js, lines 0-15)

Act 1 does not touch any other file. These are things it needed from shared files or assets, with what it does instead for now.

## 1. common.js: the tarp morphs never apply (blocks act 2's reveal)
- `common.js` takes `tarpMesh = getObjectByName('TarpCloth')`. In `bt_tarp.glb` that node is a **Group** whose children are two primitive meshes, `TarpCloth_1` and `TarpCloth_2`. `morph()` finds no `morphTargetDictionary` on the group, so it returns without doing anything. The result is that `Lift`, `Fold`, `FlapA` and `FlapB` never change the cloth.
- **Fix:** collect the meshes once with `C.MOV.tarp.traverse(n => n.isMesh && n.morphTargetDictionary && list.push(n))` and set the influences on every mesh in that list. Also set `frustumCulled = false` on them, because a morphed cloth leaves its bounds.
- **What act 1 does now:** it carries this fix itself (`TARP` / `tarpW` at the top of `install`). I checked it: `Lift 1` shows a sliver of the red paint, and `Fold 1` shows the DANIEL name.
- **Act 2's tarp reveal will be still until this is fixed in common.js**, or until that act copies the same work-around.

## 2. Tarp colour
- `bt_tarp` is a saturated blue (#1F6FD8). That is almost Daniel's hoodie blue, so the two merge in the shed shots (lines 14-15).
- `bt_cast.md` asked for a dull #3a5f96. Please re-tint the asset, or override the material in `C.boat({tarp})`.

## 3. LOOK.storm
- The storm sky reads as a cheerful pink and orange sunset, with no rain and no dark grey.
- Line 5 ("hit the rocks and broke in half") would read better with a dark slate sky, rain streaks and grey water.

## 4. Missing props (act 1 works around them)
- **No bell post asset.** Shot 2 (the bell) is replaced by the two fishermen walking to the dock end.
- **No frying pan.** The flip in shot 28 is replaced by Mom turning from the stove with the stack.
- **`bt_pancakes` has no `Grip` empty.** Act 1 places the stack at the midpoint of Mom's two hands each frame instead of welding it. A `Grip` (or `GripL` / `GripR`) on the plate would let `C.hold` do this.
- **`bt_glasses` has no `Grip`.** Act 1 does not use the glasses.

## 5. Small notes
- Line 5 (13.1-14.7 s): `lint_anim` reports Dad "sliding" at 4.1 u/s. This is expected, because he is standing on the moving boat. The lint cannot tell a deck from the ground.
- `StepLadder` in the shed stands in the hull's way for a painter on the +Z side. Act 1 hides it (`visible = false`) in lines 3, 14 and 15.
- **Crowd cadence (common.js / crowd.js).** `lint_anim` reports the `fishers` and `quay` crowd walkers (act 1 at 0.3-0.4 s and 10.7-11.1 s) as "run cycles over": they walk at 3.7-5.3 u/s with no verb and a 0.85 s cycle. The fix is either to give crowd walkers `verb: 'walk'`, or to shorten their cycle above 2.6 u/s.
- **Saturation.** `motion_qa` fails on saturation: 58.6% of pixels have S>150 (the gate is 40), and 81% of shots are more than 40% saturated. The main sources are the LOOKs and set colours: the red tablecloth and bed blanket, the blue tarp, the yellow and orange interiors. Toning these down, LOOK by LOOK, is a job for common.js and the sets, not for an act.
- **motion_qa needs 30 fps.** A 15 fps render scores 0% in-frame motion, because duplicated frames are resampled to 30 fps. Run QA on a 30 fps render.
