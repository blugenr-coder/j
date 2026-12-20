# Requests from act 2 (lines 16-34, web/story/act2.js)

## For act 3 (continuity at the 34 -> 35 cut)

act2.js exports `ACT2` with its staging. Where act 2 leaves things:

- **The boat** is moored at `ACT2.MOOR` = (6.6, 0, 33), heading -PI/2 (bow +Z, NameB DANIEL faces the open water +X).
  That is 1.4 closer to the dock than `A.moor` (8, 0, 33), so Dad can kneel on the dock edge (x 4.35) and pat the rail (line 32).
  act3 uses `MOOR = A.moor`. Please either import `ACT2.MOOR` or tell me to move back to `A.moor`. The boat pops 1.4 u across
  the cut otherwise, which only shows if line 35 opens on the boat.
- **Daniel** treads water at `ACT2.TREAD` = (4.2, 0, 45.0), off the dock END (the dock ends at z 40). His heading faces the
  dock. Root y is -1.2 (head and shoulders out). act3's SWIM is (10.9, 0, 33) on the boat's open-water side. If line 35 cuts
  straight to SWIM, it reads as a new place. It works if 35 opens on him swimming toward the boat, or if act3 takes `ACT2.TREAD`.
- **Family / town at the end of 34:** the mayor is off his crate at (-1.3, 35.85) facing -Z. The bowl has fallen off the
  crate's front edge and the paper names are spilled on the planks around (-0.3, 34.4). Dad is at the dock edge by the boat
  (4.35, 31.7). Mom is turned away at (3.0, 37.6). The crowd is at its rest layout looking at the boat.

## For the engine / lint owners (no action needed for act 2 to pass)

- `lint_cam` occluder check vs swimmers: the 12 head and torso rays of a hero who is treading water hit `SeaFlat` (the
  torso is under the surface), which counts as an occluder. Act 2 keeps the swimmer high (root y -1.2) so that at most 3
  rays hit, which is only a warning. A "swimming" exemption (skip the rays below the waterline) would let swimmers sit lower and look more natural.
- `lint_cam` hero rays for a LYING hero (carried flat): the rows are offset along camera-up, so for a body lying across the
  frame they hit the carriers, not his torso. Act 2 names a standing carrier as `who` in those shots.
- `lint_anim` cadence counts any crowd walk faster than 2.6 u/s as a run, but the crowd's default walk speed is 4.6 (the
  Roblox walk). Act 2's walk-in uses `speed: 2.1` to stay green. Either the crowd should report `verb: 'walk'`, or the
  threshold should follow `RSPD.walk`.
- `armTo` aims the arm with `setFromUnitVectors`, so any target with a lateral component rolls the arm. The lint (arm
  axis at x +-0.5) then sees the arm centre swing inward. Act 2 puts every grip on the holder's own shoulder line
  (local x = +-1.5 studs) to stay green. A roll-free aim (keep the arm's x axis horizontal) would allow natural two-hand holds
  such as a bowl in front of the chest.
