# Notes for the cast part (from the sets / props / looks part)

- Seen in the set checks (docs/sets12/set_sheet.jpg views 14, 16): **Mom (av2_mom) wears glasses** on her normal / happy face.
  Daniel is the one with glasses; if the user should tell them apart at a glance, check her face set (not changed here).
- `SET.bracelet('mom')` now wraps the arm block at the wrist (15 beads r 0.16 stud touching the arm, child of ArmL at y -1.0).
  It reads in a medium shot with her left forearm raised (`SET.aim('mom', 'ArmL', 1.35, 0, 0.05)`). Call it every frame she is
  on screen; reset() hides it.
- Village anchors added: `MAP.Picnic` + `MAP.PicnicRy` (line 38), `MAP.VillageHome` (line 39, a house front), `MAP.VillagePosts`
  (the 7 lantern posts round the catch zone, r 11.5: keep crowd feet > 0.6 from them). The cobble square is r 17, the clear catch
  zone r 9. Houses on the inner ring stand at r 22.5-23 (their fronts at ~r 17): crowd rings beyond r 15 can walk into porches.

## Cast part, pass 2 (continuation of the interrupted cast run)
- `SET.ridePiggy`: default legs now thighs forward round his hips (lx 0.55, lz 0.55) instead of frog-wide (0.2 / 1.1); still
  clash-free (CHK 22 / 25 / 28 clear). Back view: scratchpad `s12t/cast2/r3/z.jpg`.
- `SET.catchBy`: rows at lat 1.05, catchers 1.05 apart along the line (was 0.88): the two rows' inner arms no longer cross.
  Left: each straight-up inner arm overlaps its own torso top by ~0.088 (selfClash tol 0.081): the R6 shoulder corner, not
  visible. A sideways-free "swing along the line" variant was tried and was worse (reverted).
- Bracelet checked numerically: the ring is centred on Mom's wrist (world ring 0.75 wide on a 0.49 arm); no change.
- Open: `SET.climbOn(... { rider: 'mia' })` (Dad climbing with Mia) reads as a jumble from behind (pose view 29): prefer
  side views / short shots or have Dad climb a few rungs only. Pose view 33 (slip from below, tnight) is 63 mean luma.
