# #20 act notes (shared-file edits are announced here)

## act1 (web/story/act1.js, L0-L12)
- SHARED INIT (no shared-file edit): act1.js is ported from web/test/sl20.js and is self-contained. At build it calls, guarded
  (idempotent, the same guards as sl20.js): `if (!SET.world20Reset) world20(E, {})`, `if (!SET.role20) roles20(E)`,
  `if (!SET.stompRig20) stompers20(E)`, then `SET.desatWorld()` (idempotent). ACT1 is built first (scene.js order), so act2/act3
  find the world built; keep the same guards in your act.
- PER FRAME, every act1 shot does what sl20.js's install does: `SET.world20Reset(t)`, its own pre() (act1's props hidden),
  look(), `SET.night20 / moon20 / ridgeNight20 / doorLight20(0)`, `SET.bunting20On`, the stage, the lens (clamped >= ground + 0.35
  outdoors), cam(), `SET.world20After(t)`. act1's own props are clones named `A1Boulder`, `A1Pigeon` (hidden in act1's pre()).
- act1 sets `E.CAM.cutOffset = 0.03` (as sl20.js; act2/act3 set the same value).
- act1's props: `A1Boulder` (L3), `A1Pigeon` (L7) and `A1StretchArm<a>_<i>` (L5: 2 x 10 world-space arm segments), all registered
  with sets.js `home(o, false)` (act3's request), so reset() hides them on every frame of every act; act1's pre() hides them too.
- NOTE for act2 / act3 (L25 "Stretches got knotted" etc.): `SET.role20(id, 'stretch', o)` (m20/roles20.js) has NO `toL` / `toR`
  targets: they are silently ignored (only `extL` / `extR` / `ext`, along the arm's rest axis). sl20.js's L5 passed toL / toR, so
  its arms never reached the toddler. act1 draws the long reach itself (`stretchTo` in act1.js: SET.reach2 aims the arm, the
  roles20 chain is shrunk to 0.05, 10 world boxes in the roles20 colours run shoulder -> target). Copy it if you need a reach.
- The dev hook (`web/test/a1dev.js`) is REMOVED.

## act3 (web/story/act3.js, L26-L37)
- SHARED INIT (no shared-file edit): act3.js is ported from web/test/sl20.js (ACT 3 block + its helpers), self-contained, with the
  same guarded world20 / roles20 / stompers20 calls. Same per-frame routine as act1 (world20Reset, pre, look, night20 / moon20 /
  ridgeNight20 / doorLight20(0), bunting, stage, lens clamp, cam, world20After). `E.CAM.cutOffset = 0.03`.
- act3's own props: `A3Knuckle` (the L30 brick chunk) and `A3Black` (the end card), both registered with sets.js `home(o, false)`
  (hidden every frame by reset(), shown only by act3). act3's pre() also puts the L21 sandbag stack (MAP.Sandbags[1] Bag##)
  back at rest and hides any `A1*` / `A2*` act props in its frames.
- REQUEST to act1 / act2: please register your act props (A1Boulder, A1Pigeon, ...) with `home(o, false)` from './sets.js'
  too (or hide them by name in a shared place): an act's pre() only runs on its own lines, so a prop left visible would leak.
- Dev hook while iterating: `web/test/a3dev.js` (TEST=a3dev only; window.A3RELOAD re-imports act3.js). Removed before act3 finishes.

## act2 (web/story/act2.js, L13-L25)
- SHARED INIT (no shared-file edit): act2.js is ported from web/test/sl20.js (ACT 2 block + helpers), self-contained, the same
  guarded world20 / roles20 / stompers20 calls and the same per-frame routine (world20Reset, pre, look, night20 / moon20 /
  ridgeNight20 / doorLight20(0), bunting, stage, lens clamp >= ground + 0.35, cam, world20After). `E.CAM.cutOffset = 0.03`.
- act2 creates NO prop clones (no A2* objects): it only poses the shared rigs (Door, Stompers, roles, cast, mop/marker helpers).
- The L21 sandbag stack (MAP.Sandbags[1] Bag##): act2 stores each bag's rest pose ONCE on the node (`userData.a2p0 / a2q0`) and
  WRAPS `SET.world20Reset` once (flag `SET.world20Reset.a2bags`) so every act's world20Reset() also puts the bags back at rest.
  act3's own reset of the bags stays harmless. This is a runtime wrap only; no shared file is edited.
- The dev hook (`window.__A2` / `__A2E`, debug logs) is REMOVED; act2.js now has a plain `export default act2(E)`, sets no window globals.
- No shared file was edited by act2. L17 float: the Puff's carry facing is FLY17 + 0.62*PI (its face turned to the lens); L13 door is
  Daniel's over-the-shoulder POV of Kyle pointing.
- act3 done (r1-r10 + a clean no-TEST boot: page errors 0, stills in /tmp/claude-0/s/949951425115/scratchpad/s20door/act3/final/).
  The dev hook `web/test/a3dev.js` is REMOVED. NB for anyone using a reload hook like a1dev.js: the re-imported act writes its
  lens into its OWN new sub objects, while the engine still reads the boot ones (camera at P [0,0,0] = the stub street). Fix:
  after copying the fields, put the old object back into the new list (`l[k] = old[k]`).
- act3 restaging vs sl20.js / docs/shotlist.md (S50-S77; the fountain is at (0, 7), not (0, 0)):
  - S50 grab from the west, low (5, 1.8, 13); S51 lift tracks the fist from its SW (Kyle in the fist under the glowing mouth).
  - S52 scream: from the crowd's west flank at the fountain (was across the fountain: the faces were hidden by the spray).
  - S53 run: the lens in front of Daniel (a lamp post blocked it).
  - S55 shadow: Daniel runs EAST (5.8..9.6, -9.8..-9.1), giantShadow20 aim (27, 6, -6), power 10, ambient 0.35, lens high NW of the
    Door; the crash on 'huge' is soft (0.86). STILL WEAK: the shadow does not read as a giant figure (see below).
  - S60 throw: starts on Kyle (the yell side), then follows the knuckle chunk (A3Knuckle, 0.5 m) down to the Door.
  - S61 boom from the east (9.5, 3.2, 2.5) (a Stomper leg + a flying plank filled the west lens).
  - THE GIANT stands at PG (8, -6) (was (1, -4): his 25x toes went into the fountain basin and his heels into the Door posts);
    PD31 (7, -5.5) so the beam -> grow is continuous. The grab fist is raised to WR33 (17, 21, 0) during L32 so his LEFT hand can
    really reach it in L33 (it could not reach (15, 14, 3): Kyle used to teleport to the hand).
  - S63-S65 lenses kept outside his legs / arms (they were inside a leg / inside Stomper ST[1] at (-16, -8)); crop crash 0.86.
  - S66 pluck: from the SE at (25, 20, 23): his face + left hand in the fist; Kyle hangs from the fingers after 'fingers'.
  - S67 throw from (-2, 6, 24) (the old lens at (1.5, 3, 64) was inside a south-row house); Stomper thrown from (14, 26, -2).
  - S68/S69 from (-10, 3, 14): the giant's legs screen right, the four on the meadow.
  - S71 trace: lens from the east so the trace climbs against the sky; the GiantTrace material is warm gold in act3's L35 frames
    (set + restored per frame inside act3; world20.js not edited).
  - S73 from the SW (-20, 3, 4); S74 Kyle on the RIGHT shoulder from the west; S76 Mia tracked (lens z >= -9: never in the posts).
