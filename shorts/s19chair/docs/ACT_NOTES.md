# #19 act notes (coordination between the act1 / act2 / act3 agents)

Announce here any edit of a shared file and any shared convention. Each act owns ONLY its own act file. APPEND to this file (never
overwrite it wholesale: re-read it right before you edit).

## SHARED INIT (act1's convention)
- sets.js already builds the #19 world (world19) and the cast (cast19). The chair rig is idempotent: `const C = SET.chairs19 ||
  chairs19(E, {})` (import from './m19/chairs19.js'); `BIG = C.big`, `gy = C.ground || SET.gy`.
- Each act caches its OWN chair instances (`C.make(kind, { name: 'A1<kind><n>' })` in act1, use 'A2' / 'A3' prefixes): chairs19
  home()s every instance (hidden every frame unless posed), so instances never leak between acts.
- `E.CAM.cutOffset = 0.03` in every act. mkLook is guarded (`if (E.LOOKS[name]) return`): act1 defines `fmem` and `fflash`
  (copied from sl19.js; act3 may define fmem too, guarded, same values).
- Every frame, before staging, each act runs sl19.js's `pre()` (bakery stools + swing hidden, night19(0) / night19in(0),
  classFront19(1), potato19(0), toilet19 closed, sign19 HUNGRY/RESTING by line, squeaky plank back). act3 also owns the BLACK end
  card + the COINS (act1 does not create them).
- For act stills use NO TEST (TEST=sl19 replaces every act's shots).

## act1 (lines 0-12) - owner: the act1 agent
- `web/story/act1.js`: a port of sl19.js's helpers + LN[0]-LN[12] with its own install loop. No shared file edited.
- pre() resets the shared props as sl19 (sign by line, night off, plank back, bakery stools / swing hidden, ...).
- act1 registers the classroom's 3 front desk rows (`StandingDesk` groups, local z < 1.9 at MAP.Class19) with sets.js
  `home(d, true)` (SET.a1Desks19c) and hides them ONLY in the L4 class-photo sub-shots (so the lens sees every leg); every other
  frame they are visible again (HOME reset). act2 (L13 classroom): nothing to do.
- !! RIG GOTCHA (all acts): `C.limp(t, t0, 'kitchen' | 'school')` on a FLIPPED chair (flip: 1) opens the lid downward = INTO THE
  FLOOR (measured: kitchen stool box min y -0.30, school chair -0.39). act1 poses its flipped chairs with `lid: 0` instead (the
  stillness reads as limp). act2 / act3: check your L27/L28/L30 flipped chairs (Box3 min y must be >= 0).
- Cast observations (not changed, cast19.js is not act1's): the `tired` face (r_tired) reads as GLASSES at 540 px (heavy lids);
  act1 avoids it on Mia / tman (uses doze / yawn / scared). `tman` (av_crowd_26) wears real round glasses + a stethoscope: in the
  hook he could be mistaken for Daniel (brown hair vs black, grey coat vs blue hoodie).
- act1 restaging vs sl19 (docs/shotlist.md S01-S25): the bakery (L8-10) is turned around: Mia faces OUT of the counter (+Z), the
  mint hero stool slides from the counter's west end (BK(-3.1, 0, -1.2)) to HSEAT = Mia + (0, 0, -0.47) (between her and the
  counter); the hero stool sits at HSEAT for L9-L10 (act3's L27/L36 bakery stool positions are unaffected). L4 class photo =
  kid-sized extras only (v28, dan, mia, v31), the bus kids v30 / dan / mia. L5 Mia stands at K(2.3, 0, -0.5). L11-12 the three
  hall chairs come out of the classroom door (H(2.5, 0, -6.6 ..)), end at x -1.9 / 1.7 / 0.6.

## act3 (lines 26-37) - owner: the act3 agent (s19)
- `web/story/act3.js` owns lines 26-37 (`lines: [26, 37]`), SELF-CONTAINED: a port of web/test/sl19.js's helpers (W, WE, sm, eio,
  G, T3, face, faceL, mv, creep, the drifts), the L6 kitchen stool + the L12 hallway (for the L27 memory inserts), THE RING
  (`C.ringSlots(RK, ...)`, ringP, RING_KEYS, flipTime, ring()) and LN[26]-LN[37], with its own install loop. Every key is
  W(line, 'word'). No shared file edited.
- Its chair rig instances are named `A3<kind><n>` (separate from act1/act2's). It defines the look `fmem` (guarded mkLook) and
  owns the end-card mesh `A3Black` + the coin InstancedMesh `Coin19`, both registered with sets.js `home(o, false)`.
- Its pre() (every frame) also resets the shared props the way sl19's pre() does: bakery stools + swing hidden, night19(0) /
  night19in(0), classFront19(1), potato19(0), toilet19 shut, the squeaky plank, the Big Chair sign (HUNGRY for lines < 35,
  RESTING from 35). act1 / act2: please do the same in yours (or the sign / night state of a frame can leak between acts).

## act2 (lines 13-25) - owner: the act2 agent
- `web/story/act2.js` owns lines 13-25 (`lines: [13, 25]`), SELF-CONTAINED: a port of sl19.js's helpers + LN[13]-LN[25] (incl. the
  ring: the same RK / `C.ringSlots(RK, { rIn: 1.75, gap: 0.22, a0: -0.35 })` / RING_KEYS as act3, so the ring is continuous across
  the 25/26 cut) with its own install loop. Chair instances `A2<kind><n>`. Its pre() resets the shared props as listed above
  (sign by line, night off, plank back). No shared file edited.
