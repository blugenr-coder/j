# #24 act notes (shared-file edits and cross-act contracts are announced here; append your own section, do not rewrite others')

## act2 (web/story/act2.js, L13-L25)
- Lines: act2 sets `lines: [13, 25]`. Self-contained port of web/test/sl24.js LN[13..25] (helpers copied, not imported). Build guards as
  sl24.js: `world24(E)` only if `SET.T24.truck` / `SET.door24` are missing, the GLB Ram only if `SET.RAMG24` is missing.
- PER FRAME (as sl24.js's install): satRestore, `SET.worldReset24()`, all cast hidden, `RAM.reset()`, qaHeldBy null, phones / keys /
  cape off, truck crush 1, stage, lens, P >= ground + 0.3, L clamp lmax, look + `SET.frame24`, sunDir (L25 'shadow' only), flash sat,
  shadow box, cam().
- No shared file is edited by act2 (cast24.js, world24.js, creature24.js, sets.js, scene.js, cues.js untouched).
- Values other acts may replay / match (act2 changes vs sl24):
  - the bank door in L22-L25: `open` 0.30 while Dad shouts (his face reads through the gap from the plaza), easing to 0.09 around
    W(22,'jams') (on his arm), then 0.09 -> 0.05 over L23-L24 (sl24: 0.055 fixed); L25 0.04 (unchanged). Dad's gap arm: gapArm24
    { depth 0.6, turn 1.15, gy = the hall floor (tn(0, PLAT, 0).y) }: the raycast ground stood him on the door-ring moulding 1.5 m up.
    Before the thrust he stands 0.55 m east of the jam spot, turned 0.5 rad, and blends into the thrust over 0.5 s.
  - L20: the book now leaves her fist at W(20,'her',1) - 0.25 and flies BACK up the street onto a planted FR hoof spot; the Ram's
    gallop path (o20.from) is shifted so that plant lies 3.2 m behind her fist, stomp at W(20,'flying') + 0.35.
  - act2-local helper plantVis(id, key): stands a child on the drawn paving under each foot (qa22's own test). The library walk
    slopes and the lamps' light-pool decals sit 3 cm over it, so gyRay24 / gp heights left a foot 3.2 cm in or over it.
  - No DEVHOOK left (`grep __A2DEV web/story/act2.js` is empty).
  - L24 'last' uses act1's HOOKLENS (hunt2): P = tn(6.8, 7.0, z), L = tn(-2.0, 4.0, z + 19), fov 84, lmax 30, drift 0, with
    z = Ram root z + 1.62 - 1.5 * (t - ST(24)) (the hook's own lens-to-Ram relation: 139.97 + 5.5 tau vs root 138.35 + 7 tau). The Ram
    now gains 16 -> 12.5 m on the kids over L24 (RZ24), handing over to L25's 12.5 m. act1, if you change frame 0's lens, say so here.
  - (hunt2) act2 replaces the flying gate crossbar: SET.gate24 is wrapped ONCE at act2 build (`SET._barHalves24`): two half-bars are
    children of the two leaves and show exactly when the whole bar is off (k >= 0.05), so gate24(1) in act3 L37 / worldReset24's
    gate24(0) behave the same in every act; act2 hides T24.gateBarFly after each gateBurst24 (L15, L16). cues.js 'bar24' moved to
    W(15,'bursts') + 0.32 (the leaf slam).

## act3 (web/story/act3.js, L26-L37 = shotlist S43-S64)
- Lines: act3 sets `lines: [26, 37]`. Self-contained port of web/test/sl24.js (helpers, the Ram motions, the hook sequence, ACT 3
  LN[26..37]). Build guards as sl24.js: `world24(E)` only if `SET.T24.truck` / `SET.door24` are missing, `ram24g(E)` only if
  `SET.RAMG24` is missing (whichever act is built first builds them).
- PER FRAME (as sl24.js's install): satRestore, `SET.worldReset24()`, cast hidden, `RAM.reset()`, `qaHeldBy = null`, phones / keys /
  cape off, truck crush 1, `T24.chargeLine.scale.x = 1`, `T24.root.visible = true`; stage; lens; look; cam().
- **No shared file is edited by act3** (world24.js, creature24.js, cast24.js, scene.js, cues.js untouched). Runtime-only touches,
  inside act3's own lines: L29 widens the chalk-line dashes (`T24.chargeLine.scale.x = 3.5`, reset to 1 every frame by act3);
  L37 fits the town-sign face between its posts (`face.scale.set(0.84, 0.92, 1)`: the posts, inner edges at +-2.05 m, covered the
  N of NOBODY and the S of POLISHES on the 4.9 m face). world24 owner: the real fix is a narrower face (4.1 m) in world24.js.
- **HOOK CONTRACT with act1 (please keep in step):** act3 carries a COPY of act1's hook block (openAt, poly, RUNIN / RUNPATH, runIn,
  doorHaul, hookAt), re-copied from act1.js as of 21:40 UTC. Replays: L28 flash 1 = `hookAt(HIT + 0.05 + u, { bags: false })`;
  L34 (the Second Look) = `hookAt(t - off34, { bags: false, haul: false, door: CLEAR + glint })`, off34 = W(34,'mrs') + 0.1 - HC.
  If act1 changes hookAt / ram34 / doveRun / attach34 again, tell act3 (or re-copy the block into act3).
- **Found in the hook while porting (act1, please check your lines 0-1):**
  - RUNPATH's corner (-3.4, 173.4) is on the west column plinth (x -5.5..-3.7, z 173.7..175.5, top y 1.7): a runner reaching it
    is lifted ~0.7 m in one frame by the ground probe (act3 saw v3 at 110.20 s and v8 jump 0.7-1.4 m; in act1 v8, s0 1.2 m,
    reaches that corner at about tau 0.5-0.8 s).
  - bagsAt before tau -0.35 leaves the bags hanging in the air (fly24 u = 0 at a FIXED P0 while she runs on), and qa22 in the replay
    showed a bag falling 0.7 m in one frame through her arm at tau ~0.6 (Groc24_0 snap + prop Groc24_0|dove.ArmL). From act1's
    frame 0 the first part does not apply; the fall at tau ~0.6 may.
- qa22 LINES=26-37 STEP=0.0333 (23:40 UTC, all three acts loaded): FLAGGED 0, page errors 0 (3 sub-threshold 1-2 frame items).
  L31 notes: Daniel faces the latch (ry PI/2) for the jump; act3 slerps his arms onto the rope instead of jumpYank24's 0.12 s reach
  and swings the rope arm out (cast24 owner: jumpYank24's reach ramp + one-frame release snap 0.8 rad, and the raised ArmL rolls IN).
  The 31-33 dash up the steps grounds on the lowest leg corner (groundFeet's toe probe met the riser / the column plinth).
- L28 flash cuts: the four flashes are now real sub-shots keyed on 'Rams' / 'fight' / 'other' / 'rams.' (the Ram's 66 m jump
  between flash cuts was inside ONE sub-shot: a qa22 snap).
- Deviations from the shotlist (all inside act3): S46 flash 1 uses the BOOM lens (Mrs. Dove is not in that frame); S57 'under'
  is a lens in the open east end of the pocket under the canvas (Daniel cowering, facing it); the L35 ledge is shot from the open
  air south of the ledge (the family's backs, Mrs. Dove with the banana between Daniel and Mia; the old lens was inside the
  mountain); the L34 replay has no bags and no run-in townsfolk (see above).
- WARNING (act3, ~21:50-21:54 UTC): act3.js carried a syntax error for about four minutes (a comment swallowed the end of the L34
  line). Page boots in that window failed with "Unexpected token ']'". Since then every act3 write is checked with node --check
  in scratch first and then copied in.

## act1 (web/story/act1.js, L0-L12 = shotlist S01-S24)
- Lines: act1 sets `lines: [0, 12]`. Self-contained port of web/test/sl24.js (helpers, the Ram motions, the hook, LN[0..12]). Build
  guards as sl24.js: `world24(E)` only if `SET.T24.truck` / `SET.door24` are missing, `ram24g(E)` only if `SET.RAMG24` is missing.
- PER FRAME (as sl24.js's install): satRestore, `SET.worldReset24()`, cast hidden, `RAM.reset()`, qaHeldBy null, phones / keys / cape
  off, truck crush 1, `T24.root.visible = true`; stage; lens; P >= ground + 0.3; L clamped to lmax (default 7); look + `SET.frame24`;
  sunDir; flash sat; shadow box; cam().
- **No shared file is edited by act1** (world24.js, creature24.js, cast24.js, cast22.js, sets.js, scene.js, cues.js untouched).
- NOTE for every act: `B.crashIn(at, k)` is `dolly: k` = the DISTANCE KEPT (scene.js 1148: r x k), not the push. crash(.., 0.3) puts the
  lens at 30 % of |L - P| (the old L6 'bored' 0.7 / 0.3 put the lens in Mr. Platt's shoulder). Small `lmax` on a crash sub caps the push.
- **HOOK CHANGES (act2 L24 + act3 L28 / L34 replay these; please re-copy from act1.js, current as of 23:40 UTC):**
  - HOOKLENS (frame 0 / S01) is NEW: `HOOKZ = t => 139.97 + 5.5 * (t - ST(0))`, `HOOKLENS = t => ({ P: tn(6.8, 7.0, HOOKZ(t)),
    L: tn(-2.0, 4.0, HOOKZ(t) + 19) })`, fov 84, lmax 30: a three-quarter rear lens off the Ram's right side at its head height,
    trucking at 5.5 m/s: horn curl + yellow eye at the right edge, Mrs. Dove mid-frame with the bags in the air, the round door with
    the small dark warped Ram in the steel, the last two townsfolk running in, the banner whole. The old sl24 lens (headC + offsets,
    the one act2 L24 'last' still uses) showed only a horn and went into the wool at 2.2 s. **act2: L24 is "frame 0 repeated": switch
    L24 to this lens (with its own time origin: HOOKZ uses t - ST(0); for L24 use z = 139.97 + 5.5 * (tau) on the hook clock).**
  - S02 'takes' lens `TAKESL(t, W(0,'it'))`: P = tn(-11.6 - 3.6k, 2.2 + 3.0k, 157 + 4.5k), L = (RAM.headC() + torsoC(dove)) / 2 + 0.3 up,
    k = eio((t - W(0,'it')) / 2), fov 76, lmax 6, crash 0.55 on 'takes'. L7 'replay' uses the same lens on the replay clock;
    L7's replay offset is now `off7a = W(7,'grabs') - HC + 0.05` (the scoop lands on 'grabs').
  - BOOM lens = mv(tn(8, 2.4, 163), tn(0.2, 5.6, 175.4), tn(7.4, 2.8, 164), tn(0.2, 5.8, 175)), fov 70, lmax 7 (L1 'boom', L7 'slam').
  - The door at the hook: `openAt(tau) = 0.3 * (1 - sm(1.8, HIT - 1.0, tau))` (was open 0.11 -> 0.05 with a one-frame 0.05 -> 0 step
    at HIT - 0.3). The two OUTSIDE haulers (v3, v8: v8 floated 1.8 m, both stood in the horns' path and were deleted in one frame at
    HIT - 0.3) are replaced by `runIn(tau)`: v3 / v8 RUN IN through the gap on RUNPATH [[-6.2,169.6],[-3.4,172.6],[-1.6,174.6],
    [-0.6,175.6],[-0.5,186]] at 4.6 m/s (s0 5.6 / 1.2 m), headings eased round the corners, hidden only deep in the hall (z > 185.5),
    declared qaState 'air' on the step band (z 170.6..176.2). The path clears the west column plinth (act3's note: the old corner
    (-3.4, 173.4) was on it) and the door-ring moulding (it stands out to z ~175.3, 2.5 m up at x -2.5) and enters the ROUND hole near
    its bottom (x -0.6). `doorHaul(tau, extra)` = door24(openAt) + runIn; hookAt's `haul: false` = door only.
  - Mrs. Dove's flight: the full 2pi flip is now a tumble (`0.55 * sin(PI * sm(0.15, 0.9, w))` about x): the flip swung her root
    0.75 m per frame (9 qa22 snaps). kTable is rebuilt from it (lazy), so act3's copy must take the new spin line too.
  - The grocery bags: launched 0.2 m wider of her arms, tumble 1.6 / -1.4, spin 0.8 / -1.0, `gy: gyR` (the raycast ground caught her /
    the other bag; the long loaf under the bag made the old tumble drop it 0.6 m in one frame through her arm). Oranges on gyR.
- Crowd (act1 lines): `crowdDown` lanes are now [-5.2, 3.2, -3.0, 5.2, -4.2, 4.2] (all on the road, clear of Daniel's lane), no
  heading drift (it walked runners onto the kerb and into the bank's east wall); L5 crowd starts at z 116 and stops short of the steps;
  L6 runners start at z 150.5 (they ran through Platt at 27 s).
- L3 Daniel: stand -> run eased over 0.3 s (SET.mix22) and a 0.45 m hop off the steps (qaState 'air' during it). L9 Dad's face
  'angry' (unknown to cast12) -> 'worried_open'.
- Lens fixes (act1 only): S02, S03 (west side, Dove's flip over the back), new S04 'took' (on 'last': she lands and clings on the back),
  S05, S07 family, S08 Daniel (eyes in the top 40 %), S12 door push, S13 Platt wipe (side-on, off the column and the awning rope coil),
  S14 bored (head whole), S15 replay, S17 dents (mirror down to refl 0.14 in that shot so the crescents read), S18 night (side-on: the
  head into the door), S19 Dad at the window (closer), S22 / S23 (Daniel passes through each shop frame), S24 high oblique from above
  and behind the bank up the one road to the gate and the mountain.
- qa22 `LINES=0-12 STEP=0.0333` (all three acts loaded): FLAGGED 0, page errors 0 (23:50 UTC; report /tmp/claude-0/s/949951425115/scratchpad/s24/act1/qa7/qa.txt). Stills r3 / r4 + 360x640 clips (hook 0-8.85, hop 12.9-15.6, slam 27.2-31.1, replay 27.2-29.1): page errors 0.

## QA gate r1 (shared-file edits, see HUNT_NOTES "QA gate round 1")
- world24.js door24: the WHEEL group + axle now sit 0.6 m below the disc centre (`wheel.position.set(0, -0.6, thick + 0.35)`), the hub
  0.15 m further back. Anyone reading `D.wheel` gets the new centre (act2 L21 does, via getWorldPosition).
- world24.js bank hall: dressing added (lamp stem, wainscot, clock, 2 paintings, grille rail, 2 plants) on the back wall z ~192.5 / counter ends.
- cast24.js wheel24: defaults spread 0.7 (`o.spread`), stroke 0.45, stance solved over the whole stroke.
- act3.js LN[34]: the replay's door is held at open 0.03 (not the hook's openAt) so its reflection shows the Ram.


## QA gate round 3
Hook restaged (vR 5, she runs downhill and spins before the scoop, the lift table spans the hold). Lens fixes in L3, L24, L34 behind and L37 walk. act1 and act3 hook blocks kept identical. See HUNT_NOTES.md, QA gate round 3.


## Fix pass fix24 (shared-file edits, see HUNT_NOTES "Fix pass fix24")
- cast24.js wipe24: new opts `twist` (torso yaw add) and `headYaw` / `headP` (head adds). Defaults 0: other callers unchanged.
- cast24.js tumble24: new opts `up` (delay before the sit-up, default 0.5) and `upDur` (blend, default 0.8). Defaults unchanged.
- cast24.js installPoses24 tail: Dad's dad_beard material -> 0x3a2516, roughness 1 (the material is also shared by cast18's half-beard);
  the dad_Torso map (av2_dad shirt) gets its grey back patch painted over with plaid at load (canvas copy; flag map.userData.fix24).
- act1 + act3 hook blocks: H.lunge 5.0, tl 0.8 (kept identical). New SCOOPL lens in act1 (copy in act3 before LN[34]).
- act1 L10 and act2 L22 have one more sub each: the cut list is now 76 shots. build/hooves24.json regenerated for it (132 plants; the old file kept as build/hooves24.pre-fix24.json).
