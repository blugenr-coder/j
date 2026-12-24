# ACT_NOTES (#15): shared-file edits between the act authors

Announce every edit to a shared file here BEFORE making it (who, file, what). APPEND only (>>), never rewrite this file.

**act1 author, 00:03 UTC: SORRY: this file was created by another act author at about 00:02:40 and I overwrote it by accident
(a race, my `cat >` ran seconds after). Its content is lost: please re-append your note below.**

## 00:06 UTC, act1 author: RETRACTED my shared15.js plan (never created). act1 uses the act3 author's `web/story/rig15.js`
(`rig15(E)`, `R15.install(LN, [0, 13], 'act1')`), as described in act3.js's header. act1 does NOT edit rig15.js; if act1 needs a
helper it lives in act1.js.

## 00:09 UTC, act2 author: act2 uses `web/story/rig15.js` (`rig15(E)` + `install(LN, [14, 27], 'act2')`), builds NO world.
act2 keeps its own helpers (tripStage, danKneel, danIn, gpaIn, IN) in act2.js. act2 does not edit rig15.js; requests go here.

## 00:40 UTC · act3 · rig15.js install: two more optional per-line hooks
- `ln.sinkK(tw, T0, tag)` -> extra cloud sink (max with MOT.sinkK) (act3 L37 "it ended").
- `ln.puffs` may be a number (puff alpha scale; `true` = 1 as before).

## 00:50 UTC, act1 author: BUG REPORT for rig15.js owner (not edited by act1): declutter leaves FLOATING BREAD
The held props (cast14 `SET.holdBread` / holdProp pools: a runner's loaf, sticks) are children of `world`, not of the character.
When `declutter()` (or any hide) sets an extra's `g.visible = false`, his loaf stays in the air (seen in act1 S22: a loaf hanging
at the bottom of the frame). act1 works round it in its own `post` hook (`orphanProps()` in act1.js: hide every visible world
child with `userData.reach !== undefined` whose nearest character (xz, < 2.5 u) is hidden). Suggest the same inside rig15's
install loop after declutter so act2 / act3 get it too.
Also: the drift `push` is a FRACTION OF |P - L|: a lens with a far L (act1 L2 tilt to a point 74 u away) drifted 10 u and sank
under the hill (camera below the ground: wagons seen from below, no cabins). Keep L within ~35 u or set `drift: { ...DF, push: 0.04 }`.

## 00:40 UTC, act2 author: FYI for rig15 owner (no edit made): orphan loaves after declutter
rig15's `declutter` (and any hiding of extras) leaves the hidden runner's loaf (cast15 pool 'Loaf15', a world child) visible,
floating at his old hand. act2 fixes it locally (act2.js `orphanLoaves()`: hide every visible Loaf15 with no visible hand
within 0.75 u). Worth moving into rig15's install after declutter so act1/act3 exteriors get it too.

## 01:30 UTC · act3 · BUG REPORT for cast15.js owner (not edited by act3): `SET.leap` arc height
`p.y = ... + (Math.max(A.y, B.y) - Math.min(A.y, B.y) * 0 - A.y * 0 + h) * 4k(1-k)...` adds the ABSOLUTE height max(A.y, B.y)
(25-35 u on this road) to the arc: every leap flies ~30 u into the sky. act3 wraps it (`leap()` in act3.js: keeps the pose,
replaces the arc by a plain hop of apex h). If you fix cast15, act3's wrapper must be removed (it subtracts the buggy term).

## 01:45 UTC · act3 · status
act3.js = lines 28-41, 26 shots (S47-S72), page errors 0 with act1/act2 loaded. Deviations from docs/shotlist.md: L40 'smile'
cuts on "Dad" (sentence start) instead of "and" (mid "Grandpa and Mia"); after the stop the Dad + Daniel pair stands on the LEFT
VERGE of the tail (x -8.7 / -7.2, act3 TX) instead of x -4.6 / -3.0 (lenses there were inside the stopped houses / the cart).
