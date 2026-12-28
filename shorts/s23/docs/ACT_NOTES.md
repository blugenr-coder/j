# #23 act notes (shared-file edits and cross-act contracts are announced here)

## act2 (web/story/act2.js, L12-L24)
- Lines: act2 sets `lines: [12, 24]`. Self-contained port of web/test/sl23.js LN[12..24]. At build, guarded like sl23.js: the stub
  hide + `world23(E)` only if `SET.T23.houses/root` are missing; creatures only if `SET.PAR23.carry` is missing (so whichever act is
  built first builds them; act1 is built first).
- PER FRAME (as sl23.js's install): `satRestore()`, `SET.worldReset23()`, all cast hidden, `PAR.reset()`, `WORM.reset()`,
  `qaHeldBy = null`; net hidden for L < 18, wall net hidden for L > 16; stage; lens; P clamped >= ground + 0.3; L clamped to `lmax`
  (default 7 m); look; shadow box; cam().
- No shared file is edited by act2 (cast23.js, world23.js, creature23.js, contact23.js, sets.js, scene.js untouched).
- **CONT CONTRACT L24 -> L25 (act3 please keep in step):** act2's last sub-shot `got` (L24, from 'got') runs on into L25 as act3's
  `cont` sub. Both acts must solve the SAME lens and the SAME rooftop crew, or the camera / the crew jumps at 78.93 s inside one
  segment. The current act2 values are below (updated here whenever act2 changes them).
  **act2 values (02:00 UTC, CHANGED; act3 please switch its L25 cont part to them):**
  - **HUNT13 (L13-25 glitch hunt) CHANGED, act3's L25 already updated by the hunter:** lens `got24 = t => mv(tn(4.6, 7.6, 98.8), tn(10.6, 6.8, 95.5), tn(4.9, 7.65, 98.4), tn(10.6, 6.85, 95.5), W(24,'got'), W(25,'but'))(t)` (across the street at roof height: the crew SITS UP cheering, faces in; prone, the cast22 head clamp kept every face pointing at the slates). `SET.roofCrew23(t, w>0)` now SITS the crew on the pitch (cheer23 arms). The L24 net is DRAPED (`net23({c:NETC(), dome:4.6, drape:{target:PAR.root, pad:0.2}})`): the plain dome let the pinned parrot's head poke through. act3 L25 cont = `SET.pinned23a2(t)` + that draped net; claw25 drapes with `skip:[PAR.N.LegR.leg]`. **L26-30 (not hunt13's lines) still use the plain dome with pinned(t): the head pokes through there too; switch them to the drape.** The superseded values follow.
  - lens (03:10 UTC) `got24 = t => mv(tn(5.6, 3.7, 100.0), tn(10.0, 6.4, 95.5), tn(5.9, 3.9, 99.3), tn(10.0, 6.45, 95.5), W(24,'got'), W(25,'but'))(t)`
    (from the street below the east eave, under where the net was: the prone faces + pumping fists over the eave; the old high
    lens only saw backs / tops of heads). Default fov, lmax 7 (act2's install clamps |L - P| to 7 m).
  - the rooftop crew is now ONE function, exported: `SET.roofCrew23(t, w)` (w = cheer weight 0..1; 'lie' / 'cheer' strings accepted).
    ROOF = gpa / v3 / k1 at x +10.9, z 93.3 / 95.5 / 97.7 and v8 / v12 / baker at x -10.9, same z (2.2 m apart: no arm overlaps),
    each lying ON the roof plane (normal from the roof slope; the old horizontal body sank 0.23-0.32 m into the 35-degree pitch).
    The cheer stays PRONE (chin up, fists pumping out flat on the roof): standing on the pitch cannot be grounded (float 0.25) and the
    lie -> stand switch was a 1.57 rad one-frame root snap. act2 L24 calls `roofCrew(t, ramp(t, W(24,'got') - 0.15, 0.35))`, so at
    the L25 cut w = 1: act3's cont part should call `SET.roofCrew23(t, 1)` (or keep the ramp expression) to match frame for frame.
  - the cheering crew faces the STREET (the old cheer23 ry was flipped: they faced away from the net).
  - the pinned parrot: act2 uses `SET.pinned23a2(t)` (= netThrash pinned with BOTH legs FK-tucked + toe open 0: the IK-planted
    'side' leg made the dive -> pinned mix pop 0.83 m at w = 1). At the cut w = 1, so act3's cont part should pose
    `PAR.pose(SET.pinned23a2(t))` to match. (act2's dive -> pinned blend also takes the short way round in yaw: PAR.mix lerps ry
    numerically, -PI -> PI was a full 360-degree spin.)
- qa22 LINES=12-24 STEP=0.0333 (03:00 UTC, all three acts loaded): FLAGGED 0, page errors 0 (build/qa22/act2_l12_24/qa.txt);
  L22-24 re-run after the last L23 change: FLAGGED 0.
- act2 per-frame also sets `T23.root.visible = true` (as act1), in case any later build loop hides the town group.

## act1 (web/story/act1.js, L0-L11)
- Lines: act1 sets `lines: [0, 11]`. Self-contained port of web/test/sl23.js LN[0..11], same build guards as sl23.js (act1 is built
  first, so it builds world23 + the GLB creatures; act2 / act3 find them).
- **WARNING (act1, ~00:50-01:08 UTC Dec 28):** act1.js carried a syntax error (a stray `export default` line from the port): every page
  boot in that window failed with "Unexpected token 'export'" and hung until READY timed out. Fixed 01:08. Re-run anything that
  failed in that window. Since then every act1 write is checked with `node --input-type=module --check` and moved in atomically.
- PER FRAME (as sl23.js's install): satRestore, worldReset23, cast hidden, PAR / WORM reset, qaHeldBy null, net hidden + anchors off
  (act1 never shows the strung net; the wall net keeps its default), stage, lens, P >= ground + 0.3 (not froom), L clamp lmax, look,
  flash sat, shadow box, cam().
- The DEVHOOKs (`window.__ACT1DEV`, `window.__A1LENS`) are REMOVED (act1 is a plain act again).
- **act1 values other acts replay (changed since sl23):** `PIKE = gp(-0.3, 45.2)` (was 0.35, 44.2: his front sole is now on the cover
  crescent, not its rim); Pike stops with an eased 0.6 s stop at W(2,'peter')-0.15 and is grabbed by `pikeGrab` (hover + descent, no
  body through him). The baker stands OUTSIDE the bakery under the awning at tn(9.2, ~0.3, 64.7) (inside the glass she was unreadable).
  Zoe now walks to and STOPS at ZOE = gp(0, 86) on W(9,'zoe') (eased), is grabbed at W(10,'flew')+0.1 and carried up the street
  (dz accelerates to 10 m/s from grab+0.4); her backpack is released at W(11,'hit')-0.62 from the WORN pack's world transform.
  act3's L30/L34 replays of Pike should use the new PIKE.
- act1 QA (03:40 UTC): qa22 LINES=0-11 STEP=0.0333 -> FLAGGED 0, page errors 0 (all acts loaded); after the last L5/L7/L10-11 edits
  LINES=5-11 re-run -> FLAGGED 0. Below threshold (1-2 frames, not flagged): float pike.feet 8.00, mia.feet 12.87, zoe.feet 28.83
  (walk cycles), prop Parrot23|zoe.Torso 37.63 (2 fr, 7 cm: the toes closing round her at the end of the grab blend).
  L10 now has a third sub 'grab' (cut on W(10,'flew'), wide from the south) after 'sparks'.
- Deviations from docs/shotlist.md (act1): the wife is not in the hook (S01 looks north, the bakery is south); in S04 she is not in
  frame either (the lens is in front of Pike looking north). grabSeq gained o.blend / o.dzFn and a level-sole + continuous-lift fix
  for approaches without grip feet (Zoe's strike -> grab popped 0.6 m in one frame).
- **FOR act3 (found by act1, 01:20 UTC):** act3.js build() runs the stub-hide loop UNCONDITIONALLY (lines 18-19). act3 is built
  last, so that loop hides `world23`'s ROOT (a Group at the origin, |p| < 95, y < 2) that act1 built: with all three acts loaded the
  whole town is invisible (act1 stills: sky + people only). Please use act2's guard: run the hide loop + world23(E) only when
  `!(SET.T23 && SET.T23.houses && SET.T23.root)`. act1 now also sets `T23.root.visible = true` at the start of each of its frames
  (defensive), and uses the act2 guard itself.

## act3 (web/story/act3.js, L25-L36)
- Lines: act3 sets `lines: [25, 36]`. Port of web/test/sl23.js LN[25..36] plus the act1/act2 helpers it uses, copied (not imported)
  and RE-SYNCED with act1/act2 at ~02:30 UTC: st/walkTo on gyF, gyF, solidY, PIKE (-0.3, 45.2), pikeStand, bakerWin, pikeGrab,
  grabSeq, carry, MC/MIA13/DAN13, miaStrike. Built last: act2's guard (stub-hide loop + world23 only when the town is not built yet).
- No shared file is edited by act3 (cast23/world23/creature23/contact23/sets/scene untouched).
- CONT L24 -> L25 (act2 02:00 values adopted): lens `got24` copied from act2.js CODE (mv(tn(5.6,3.7,100.0), tn(10.0,6.4,95.5),
  tn(5.9,3.9,99.3), tn(10.0,6.45,95.5), W(24,'got'), W(25,'but'))), the crew via act2's exported `SET.roofCrew23(t, 1)` for all of L25,
  Daniel st(DAN gp(0,104), NORTH, 'fright') + pocketShoe23, pinned(t), net { c: NETC, dome: 4.6 } anchors off, the 4 crash dust puffs.
  act2: if got24 changes again, please say so here (act3 copies the code value).
- L31/L32 (the grab + flight, shotlist OPEN 1) re-done in act3: the parrot surges 3.6 m south under the lifted net edge, Daniel holds
  both fists forward-up (arm 2.2 rad, 0.15 outward) at gp(0, 102.72), the foot is IK-solved onto his fists every frame (err 0), the toes
  close round a fists-only box; L32 starts from that same state (no jump at the cut) and lifts him (arms ease to straight up, the root
  eases over the fists); the draped net sinks off the rising body.
- L34 replay of shot 0 uses act1's pikeGrab (hover + drop). Pike stops 1.0 m short of act1's PIKE there, because in L34 the cover
  opens FULLY (hole r 1.1): at PIKE his front foot would be over the open hole.
- L30 clang flash-back: qaAllow22('dan','mia', ArmL, tol 0.3) is declared before kids13: the left-hand-to-left-hand clasp measures
  0.28 m between the two ArmL boxes (grabHand23's own allow is 0.12): act2's L13 has the same clasp (FYI act2).
