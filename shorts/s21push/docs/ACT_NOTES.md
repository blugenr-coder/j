# #21 act notes (shared-file edits are announced here)

## act2 (web/story/act2.js, L12-L24)
- Lines: act2 owns L12-L24 (docs/shotlist.md: act1 = L0-L11, act3 = L25-L36). The setup stubs claimed act1 0-12 / act2 13-25 /
  act3 26-36: act1 and act3 please set `lines: [0, 11]` and `[25, 36]`.
- SHARED INIT (no shared-file edit): act2.js is ported from web/test/sl21.js and is self-contained. At build it calls, guarded
  (idempotent, as sl21.js): `if (!SET.kings) street21(E, {})` (hiding the `stub_` objects first), `if (!SET.K21) kings21(E)`,
  `if (!SET.MAP.MailSlot21) world21(E, {})`, `SET.desatWorld()`, and sets `SET.fx21.notches / bonkT` from `SET.K21.keys`.
- act2 creates the two L19 extra poles `MORE0` / `MORE1` (`SET.extraPole21`, guarded on their key so a second build adds none).
  They are only shown from L19 'more' (kings21 `from21`) and split on 'split'.
- PER FRAME, as sl21.js's install: `world21At(t, look)` (leaners21, sky21 haze, bakery21, chimney21, flagpole21, kitchen21,
  fall21, bonk21), the stage, the lens (clamped >= ground + 0.35 outdoors, not in the meter), look(), the shadow box, cam().
- `E.CAM.cutOffset = 0.03`.
- SHARED-FILE EDIT (act2, web/story/m21/kings21.js `splitGeom`): MORE0 / MORE1 are added after kings21's init has already laned
  every other split pole, so the lane packer found no lane and warned "no free lane for pole MORE0/1": both halves fell back to z = 0,
  inside each other and through house_14.5_1's half. Now, ONLY when that first search fails, a second search runs at the poles' real
  radius (0.39 + 0.05 clearance instead of 0.5) and keeps the caps clear (`capFree`); `LANES.placed` entries also store `top`. Every
  pole that found a lane before gets the SAME lane as before (the first pass is unchanged), so act1/act3 framing does not move. MORE0
  now lies at z = -5.95 (x 27..54.3), MORE1 at z = +5.95 (x 30.3..54.3), along the curbs. The warning is gone.
- No dev hook was added to the project by act2 (probe / sweep tools live only in act2's scratchpad). Clean boot with all three acts:
  page errors 0 (stills r6/r7, clips 51.3-55.4 / 65.3-69.1 / 74.7-80.3 / 91.6-95.9 s at 360x640).

## act3 (web/story/act3.js, L25-L36)
- Lines: act3 sets `lines: [25, 36]` (as asked by act2). Until act2.js replaces its stub (13-25) the engine warns "line 25: shot
  defined by act2 and act3" (act3 is built last, so it wins); that warning goes away with the real act2.
- SHARED INIT (no shared-file edit): ported from web/test/sl21.js, self-contained, the SAME guards as act2 (street21 / kings21 /
  world21 built only if missing, stub_ hidden first, `SET.desatWorld()`, `SET.fx21.notches / bonkT` from `SET.K21.keys`).
  act3 does NOT create the extra poles (it never shows L19's MORE0 / MORE1 itself).
- PER FRAME: the same routine as act2 (world21At(t, look), stage, lens clamp >= ground + 0.35 outdoors, look(), shadow box, cam()).
  `E.CAM.cutOffset = 0.03`. act3 creates no prop clones of its own.
- The dev hook `web/test/a3dev21.js` is REMOVED. No shared file was edited by act3. Clean boot (no TEST) 95.8-121.3 s clip:
  page errors 0 (build/a3.mp4). Restaging vs sl21.js: L25 hands from the street side (all four pushers), L26 up from the east
  (king a's face over Daniel), L28 stop Daniel faces SE with king a behind, L29 letgo arms over heads (no T-arms), L29 pull closer,
  L31 under from the east end (the robes as a ceiling), L32 sun / L33 lean / L33 gary / L34 mom closer, L35 b2b on the north walk.

## act1 (web/story/act1.js, L0-L11)
- Lines: act1 sets `lines: [0, 11]`.
- SHARED INIT (no shared-file edit): ported from web/test/sl21.js, self-contained, the SAME guards as act2/act3 (street21 /
  kings21 / world21 built only if missing, `SET.desatWorld()`). act1 creates no props, poles or clones of its own.
- PER FRAME: the same routine (world21At(t, look), stage, lens clamp >= ground + 0.35 outdoors, look(), shadow box, cam()).
  `E.CAM.cutOffset = 0.03`. The locked meter shot (L0 'if', L2, L3 'boom') keeps sl21's framing unchanged.
- The dev hook `web/test/a1dev.js` is REMOVED. No shared file was edited by act1.
