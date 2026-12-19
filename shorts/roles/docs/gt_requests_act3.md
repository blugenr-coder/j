# Act 3 (lines 38-58): requests and deviations

Owner: web/story/act3.js. Nothing in scene.js / common.js / other acts was touched; everything below was worked around in act3.js.

## Requests (engine / common)
1. **Mailbox asset** (line 42 "nobody ever writes home"): none exists. Staged as Mom opening the night home door and looking around an empty yard instead.
2. **Crowd 'line' facing**: the line (x 0, z -36..-18) faces +Z, away from the gate. Line 55 overrides with a `look` at the gate on "same"; a `face: 'gate'` option on the crowd would be cleaner.
3. **Gate-front lighting**: the look's sun sits behind the wall, so every gate-front frame is dark. act3 overrides `E.sun.position` per frame (`sunPoor`). A per-look `sunSide: 'poor'` would remove the hack.
4. **Lying hair**: av2_sophie's hair accessory drapes over the face/chest when `lie:1` (lines 39-40, 46). A hair offset/clip for lie poses would help.
5. **Hallway crowd**: no hospital-hall crowd preset; lines 45/47 use the named cast (nurse, guard2, doctor) only.
6. **Monitor glow**: monitor screens have no emissive; act3 sets emissiveMap = map and pulses it (restored in STAGE_RESET). A common `C.monitors(t)` would be reusable.
7. `sit` + back rotation: act3's `sitUp()` counter-rotates LegL/LegR to keep legs down while the torso rises; an MV.sitUp move would be welcome.

## Deviations from gt_shotlist.md
- Shot 99 (dump) was top-down; changed to a low side view from +Z so the tipping bed and the falling kids read.
- Line 44: the grab is staged room-side (extinguisher off the wall, hauled over the shoulder); the smash is from the hall side as listed.
- Line 52 hug is framed over Daniel's shoulder (blue hoodie dominant, wall behind = "our side"); faces are buried in the hug.
- Text inserts: 3 (sign 38, ticket 39, letter 56).

## Life pass (animation), act3.js only; cut timing unchanged
- Requests 1-7 above still need scene.js / common.js and stay open; nothing of them was solvable inside act3.js beyond the existing workarounds.
- New helpers in act3.js: `breath`, `sob`, `shakeNo`, `tremble`, `glanceTo` (joint offsets stacked after a pose) and `aimW` (aims a limb in world space; R6 shoulder frames are turned 90 deg, so local-axis arm rotations on crowd avatars go sideways). A shared version in scene.js would help the other acts.
- Staging changes: 38 recoil + head shake; 46 run camera moved (Ma(1.8, 2, 1.2)) so Daniel no longer runs through the lens and Mia shows; 52 Daniel lunges in and lifts Mia (hug `lift`); 53 door shot re-angled (a -35, r 4.7) so Mom's face and both bodies read, Daniel joins the hug from the far side; 54 one letter every 0.55 s, camera raised to e 20; 56 the letter is held in Mia's hands (over her shoulder) instead of floating, line kids between it and the lens hidden.
- Engine note: in the line-56 set the lens sits on +Z and `ry 0` faces it (worth checking against the IX.fwd convention).
