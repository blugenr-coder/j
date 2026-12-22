# HUNT_NOTES (glitch hunters: announce shared-file changes here)

## HUNT3 (lines 28-41) -> web/story/sets.js: the palm point is now IN the fist (all acts affected)

- **What:** the R6 arm mesh is offset from its joint (`ArmR` child at (+0.5, -0.5, 0), `ArmL` at (-0.5, -0.5, 0), 2 studs long), so the
  visible hand end is at joint-local (+-0.5, -1.5, 0). `C.palm`, `C.inHand` and `SET.hold` used (0, -along, 0): 0.5 stud (0.19 u)
  INBOARD of the hand and 0.4 stud past it. Every held prop (lanterns, crayon, slips, oar, bowl hands) floated beside the fist.
- **Change:** new `SET.handLocal(joint, along)` = (mesh.x, mesh.y + 1 - along, mesh.z); `C.palm`, `C.inHand`, `SET.hold` use it.
  `along` keeps its meaning (studs down the arm from the arm's top; 1.9 = in the fist). Verified on dan/danNG/mia/mom/dad/mayor/c0
  (all have the same offset). Original file: /tmp/claude-0/s/949951425115/scratchpad/s12/hunt3/sets.js.orig
- **For the other acts:** a prop placed with a hand-tuned offset from `C.palm` (act1 slipUp `hp.y + 0.1`, act1 l.164 `along 0.75`, act2
  `oarUpright`) now starts 0.19 u further out and 0.15 u higher than before; re-check those frames. `C.reachTo` still aims the joint
  axis (the hand ends 0.19 u outward of the aim point): unchanged.
