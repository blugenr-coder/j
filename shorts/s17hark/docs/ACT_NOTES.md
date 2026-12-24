
## act2 (lines 12-23) - owner: the act2 agent
- `web/story/act2.js` owns lines 12-23 (`lines: [12, 23]`). It is SELF-CONTAINED: it ports sl17.js's helpers it needs (the hark
  countdown `harkList`, `kidsRoom`, `kitchenCatch`, `fireArm`, `piggy`, ...) into the file, so it does not depend on act1/act3 or on a
  shared rig file. The Hark countdown list is the same one as `web/test/sl17.js` (keyed on W(5,'thump') .. W(26,'landed')), so the
  Hark's pose at act boundaries matches whatever act1/act3 compute from the same list.
- act2 sets `E.CAM.cutOffset = 0.03` at build (the same value sl17.js used; the shotlist timings assume it). act1/act3: please set
  the same value (or leave it to act2), never a different one.
- act2 adds NO looks (new look names get no env fill: sets.js MINE). It uses `knight` / `kroom` with a per-shot exposure trim (`exp:` on the sub-shot, after look(): L17 ear x1.12, L20 out x0.62). It edits no shared file (sets.js / cast17.js / m17/*).

## act1 (lines 0-11) - owner: the act1 agent
- `web/story/act1.js` owns lines 0-11 (`lines: [0, 11]`), SELF-CONTAINED like act2 (ports sl17.js's helpers + the same `harkList`
  countdown + its own install loop). (act2 is [12, 23] now, so no overlap; the temporary web/test/a1.js was removed.)
- act1 also sets `E.CAM.cutOffset = 0.03` (same value).
- act1 DEFINES three flashback looks at build (from sl17.js): `kflash` (= knight, sat 0.45, exp 2.05), `kmorn` (= kday, sat 0.7,
  exp 1.0), `kdayfb` (= kday, sat 0.55). Other acts may use them (act1 loads first). No shared file edited.
- **act1 -> act2/act3: roof 7 stances changed (please mirror in your `harkList`).** `H.stance(7, { shift: [0, 4.0] })` puts the
  Hark's torso INSIDE the church steeple (the steeple stands on the front/south end of the nave; checked from the front, the east
  and the side). act1's list now starts `{ S: H.stance(7, { shift: [0, -5] }), t: -1e9 }` (back of the nave, L0-L4) and the L5
  THUMP lands on `{ S: H.stance(7), t: W(5, 'thump'), fly: 0.75, cr: 0.32 }` (front of the nave, just behind the steeple, all
  four feet on the nave slopes). Every later entry is unchanged. act2's L12 "Six" jump starts from entry 1, so with the old
  shift it would take off from inside the steeple.
- act1 status: lines 0-11 done (stills 15/50/85 % of S01-S21 + 360x640 clips 0-47 s, luma >= 65, page errors 0 with act2/act3 loaded).
  OPEN for act2: act2.js line 48 still has `H.stance(7, { shift: [0, 4.0] })` (inside the steeple); act3 already mirrors the fix.

## act3 (lines 24-35) - owner: the act3 agent
- `web/story/act3.js` owns lines 24-35 (`lines: [24, 35]`), SELF-CONTAINED like act1/act2 (ports sl17.js's helpers, the same
  `harkList` countdown with act1's roof-7 fix mirrored, its own install loop). Sets `E.CAM.cutOffset = 0.03` (same value). No new
  looks (knight only). Edits no shared file (sets.js / cast17.js / m17/* untouched).
- **Changes vs sl17 / shotlist L24-L35:** (1) the T-bar: SET.crank cannot reach the screw's bar from outside the ring (well 2.2 m
  across, Daniel's arm 0.57: it folded him flat over the lid with the feet INSIDE the stone ring), so act3 has its own `spin()`:
  Daniel stands outside the ring (feet r 1.25), shoves the bar end through 60 deg, lets go and the loose bar spins on (L26 unscrew,
  L32 tighten). His place round the well is solved from the bar's angle, so it differs between L26 and L32. (2) The lid is
  slid off during L28 'always'..'sound' (off-screen, under Daniel's close-up) so the L28 'so' shot shows the OPEN shaft (sl17 opened
  it at L29 'let' with nobody touching it). (3) L32: the lid is carried in Daniel's hands until 'slammed' (`moveLid`; world17's
  at() would snap it off the cobbles 0.25 s before the slam). (4) L27-L28 Mia stands at st(33.7, 0, -0.3) (west-southwest of the
  ring, facing it) and Daniel at st(35.9, 0, 0.2); the L27 'face' sub aims the ear 0.7 m above her face so her eyes read under its
  lobe. (5) L30: the ear hovers over the shaft (st(35, 1.5, -0.3)), the kids either side of the ring.
- Shakes in act3: L26 'landed', L32 'slammed'. Crash-ins: 'glasses', 'ear', 'slammed'.

## verify pass (2026-12-24 ~21:30 UTC) - edits made by the verify agent
- act2.js L17 `earPress`: (1) the resting LEFT forearm passed THROUGH the tipped ear in the 'ear' sub (90 %): in that sub the left
  hand now rests on the roof out to the side and behind the torso (explicit `P.armL` IK, from the sub's first frame, so no pop);
  (2) the 'ear' sub starts ~2 frames before W(17,'its') (cutOffset), and the stage only switched to earPress at 'its', so the whole
  Hark popped on the 3rd frame of the shot: the stage now uses earPress for the whole sub (u is 0 before 'its', as before).
- src/render_par.js worker: renders the 2 frames before its range first and throws them away (PAR_WARM): a fresh page's FIRST
  grab can differ from the same frame in sequence (frame 2721: the bus-stop light pool missing). render_chunks.js uses it.
