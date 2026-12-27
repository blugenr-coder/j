# #22 act notes (shared-file edits are announced here)

## act1 (web/story/act1.js, L0-L11)
- Lines: act1 sets `lines: [0, 11]` (docs/shotlist.md: act1 = L0-L11, act2 = L12-L24, act3 = L25-L36). The setup stubs claimed
  act1 0-12 / act2 13-25 / act3 26-36: act2 please set `[12, 24]`, act3 `[25, 36]` (until then the engine warns "no shot for line 12").
- SHARED INIT (no shared-file edit): ported from web/test/sl22.js, self-contained. At build, guarded as sl22.js: hides the `stub_`
  objects, `SET.T22 && SET.T22.rooms ? SET.T22 : world22(E)`, `T22.LM && T22.LM.tapArm ? T22.LM : longMan22GLB(E)`, `T22.LM = LM`.
  act1 is built first, so it builds world22 + the Long Man; act2 / act3 then find them (use the same guards).
- PER FRAME (as sl22.js's install): `LM.reset()`, LM hidden, `qaHeldBy` null, bread + desk box hidden, `SET.stone22({})`,
  `SET.bedroom22({})`, nightcap off, awning dent 0, then the stage, the lens (clamped >= ground + 0.35 outdoors), look(), the
  exposure lift x1.15 on L0 (fnight), the shadow box, cam(). `E.CAM.cutOffset = 0.03`.
- Exposure lift: x1.15 on L0 (fnight), x1.25 on L8 'out' (the carry wide, mostly night sky: 54 -> 61+ luma).
- act1 helpers (local, no shared edit): `reachHouse(key, side, u, { dist, depth })` (passes `depth` to `LM.reachPose`; the hook goes
  1.7 m deep, the bakery 2.2 m), `carryBoard(key, t, k)` (line 8 "Board and all": `LM.holdArm` ring on the room board's top edge, the
  board moved per frame under the hand with the baker strapped on it via `SET.sleepOn22`; world22 `home()` puts the board back every
  frame). The room boards of the hook house (KEYS.hook L) and the bakery (BAK L) are created by `SET.roomBoard22` as before.
- Restaging vs sl22.js: S01 hook = lens just outside the lit window (the sleeper framed in it, the fingers sliding in toward him);
  S16 = 2.5 -> 2.1 m outside the bakery window at its height (the awning below, the baker framed in the lit window; a lens in the
  room or in the opening trips qa22's "boxed in" test, also during the crash-in dolly, so crash 0.66 keeps it outside), the fingers
  enter 0.4 m low (`dy`) and reach his chest by 'pulled' (his face stays clear); the hook reach also enters 0.3 m low; S17 = the hand carries the board + baker up; S05 / S06 = eased pans (a vertical frame cannot hold a family across the
  7.6 m room); S07 dog from above-front (its face reads); S08 closer; S09 servants moved off the plinth (v12 sank 0.30 m into it);
  S11 the Mayor BESIDE the gold board, right palm on its face (reachW22 eased 0.4 s from 'his'); S14 / S15 baker + Dad 2.3 m apart (their
  arms overlapped 0.24 m) and both faces in frame; S19 higher (the banner reads); S12 closer on Daniel; S23 steeper (his face reads);
  L11 strapFall22 dur 0.62 (0.5 gave a 0.77 rad/frame arm snap on landing).
- qa22 LINES=0-11: FLAGGED 0 (info only: autofix v2 arms 3.8 cm in the L9 queue, the cast22 net). The act1 dev hook is REMOVED. Note: a page boot during another author's file write can throw a transient
  "Unexpected token ']'" page error (seen twice, gone on the next boot).

## act2 (web/story/act2.js, L12-L24)
- Lines: act2 sets `lines: [12, 24]`. Self-contained port of web/test/sl22.js, same guards as act1 (finds world22 + the Long Man).
  No shared file edited by act2. The temporary dev hook `web/test/a2dev.js` is REMOVED (tools live in the act2 scratchpad).
- PER FRAME (as act1): LM reset + hidden, `qaHeldBy` null, the LM rim uniform back to 0.55 (`rimK(0.55)`, see below), bread + desk
  box hidden, stone22({}), bedroom22({}), nightcap off, awning 0, stage, lens (clamped >= ground + 0.35 outdoors), look(),
  exposure lift x1.65 on fflight (was 1.45: the air close-ups were 58-60 luma) and x1.15 on L21 fnight, shadow box, cam().
- THE LONG MAN RIM: `rimK(k)` writes the shared longman22 shader uniform `uRimK` (default 0.55) on the night window shots (L12 tap
  1.8, L18 head 1.7, L20 fingers 1.2 / grab 1.0) so the black hand / eyeless head reads through the glass. act2 resets it to 0.55 at
  the START of every one of its frames (act3 too). act1 does not touch it; frames render in ascending order (render_par, warm
  frames included) so act1 frames never follow an act2 frame, but act1 may add the same one-line reset for safety.
- FLOOR LAYOUT L17-L20 (act3 copied it for the L25 flashback; keep in step): both kids flat on their backs under the window,
  PERPENDICULAR to the wall, heads toward it: `MIA_P = bd(0.85, 0, -1.15)`, `DAN_P = bd(-0.68, 0, -0.85)`, `HEADDIR = v3(0, 0, -1)`
  (qa: Daniel's arm vs Mia's arm was 0.10 m into each other at x -0.5).
- THE GRAB L20: the Long Man CROUCHED beside the window (`crouchBase(GRABHEAD())`, `GRABHEAD = bd(1.55, 4.4, -15.6)`, the headAt
  crouch, left hand on the street) so the 17 m right arm is near-straight and near-level: the forearm crosses the wall plane INSIDE
  the opening (centre x -0.10, y 1.90 -> 2.32 over the lift; forearm 0.72 m thick, opening x +-0.75, y 1.45..2.75; measured). 'fingers'
  = `LM.reachPose` on that crouch (depth 1.5). 'grab' = `holdArm('R', C, n = (1,0,0), pole (0,-1,0))`, C = MIA_P + (0, 0.95 -> 1.45,
  -0.12); the loop closes 0.35 s from 'grabbed' WHILE Mia is eased from the floor pose into the hold (`SET.mix22`), then the lift 0.6 s.
- DANIEL IN THE AIR L21-L24 (`danHang`, act2-local; sl22's OPEN 1): he faces Mia's way with his BACK to her legs, both arms raised
  and swung back over his head, the arm ends clamping BOTH her ankles from his left + right (she holds her legs still: grabbed22
  kick 0 while he hangs). Measured each frame: hand-to-target 3-18 mm, arm vs own torso / head 0 (limbClash22), head vs her legs 0.
  `o.slide` 0..1 moves the grip down onto the shoes (L24). Both faces read in one front lens (L21 'ankle', L23, L24 'squeeze').
  act3 uses its own one-hand hang after "slipping" (see act3).
- Restaging vs sl22.js: L12 'legs' = EXTERIOR low across Main Street, the whole Long Man striding past the family house (the inside
  window view only showed a thin dark diagonal: OPEN 5); L12 'tap' = Mia's scared face + the black hand outside the glass, the index
  tip held ON the glass 0.3 s at zero speed (time frozen at the touch, then the symmetric retract: OPEN 4); L12/L13 Daniel stays
  where act1's L11 strapFall22 landed him (head toward his board); L13 'think' from his feet end (face upright); L16 'mayor' from
  above the crowd's heads, 'seven' a diagonal track along the open, emptied windows at window height landing on the 7th; L17
  'unbuckle' = Daniel at Mia's front-left, ONE hand on her chest buckle (both hands put his left arm 0.14 m through hers); L18 'thud'
  + L20 'crash' = floor POV up at the window (the crash-ins no longer cut the kids' heads at the frame edge); L21 'ankle' outside
  the family window, the hold turned along the facade (both faces + the house), 'yank' from above with the rooftops below.
- QA: act2's dev-page runs of src/qa22.js (LINES=12-24): FLAGGED 0; with IMG=1: FLAGGED 0, no flash, luma min 63.2 (night),
  max clip 0.003. The final clean-boot run (no TEST, all three acts) is in the act2 report.

## act3 (web/story/act3.js, L25-L36)
- Lines: act3 sets `lines: [25, 36]`. Self-contained port of web/test/sl22.js, same guards as act1 (finds world22 + the Long Man).
  No shared file edited by act3. No dev hook in the project (the probe / stills tools live in the act3 scratchpad). act3's lens log
  goes to `window.ACT3LOG` (never printed).
- PER FRAME: the Long Man rim uniform back to 0.55, LM reset + hidden, `qaHeldBy` null, bread + desk box hidden, stone22({}),
  bedroom22({}), nightcap off, awning 0, the two beds back to their home position / scale (+ pillows, sheets), then the stage, the
  lens (clamped >= ground + 0.35 outdoors), look(), exposure x1.45 on fflight and a per-sub `exp` lift (x1.25-1.3 on the air close-ups
  of Daniel, x1.12 on the L30 'open'), the shadow box, cam(). `E.CAM.cutOffset = 0.03`.
- Copied from act2 (keep in step): the L17-L20 floor layout `MIA_P / DAN_P / HEADDIR`, `crouchBase`, `GRABHEAD`, the `bedHold` hold.
  The L25 flashback = act2's L19 'ask' lens (high from the feet end), the open hand coming down through the window over Mia, Daniel
  flat beside her untouched.
- Daniel in the air (L25 'face', L26, L27, L28, L29, L30 'open'): act3's own one-hand hang `oneHang` (after L24 "my hands were
  slipping"): his right arm straight up, its end ON the outside of her left shin (4 mm gap), the left arm flailing, the legs kicking, a
  small pendulum about the grip, facing the way Mia faces (his face open to a lens in front). Head / torso vs her legs SAT 0.
- act3 staging on shared objects (all restored every frame by act3 / worldReset22, nothing persists):
  - the two LIB beds (L34-L36, visible only with bedroom22({ end: 1 }) = act3 only): moved in side by side under the window (5 cm
    apart, where the two boards were), their WIDTH x0.8 (length + height kept: at x0.8 overall Daniel's feet pressed into the footboard
    and bedLie22 lifted him 9-11 cm), pillows y x0.5, the beds' own white Sheet meshes hidden (they poked through the quilt),
    `room22_bare` (bare brackets) hidden; the blanket22 quilts lifted 4 cm (Mia's shoe corners poked through the 9 cm drape grid).
  - THE MAYOR'S NIGHTCAP (cast22) floated 0.6 m above his head (cast22 fits it to `Box3(HeadMesh)`, whose geometry includes the top
    hat): act3 re-fits it ONCE at build (the band 5 cm under the hat accessory's bottom), guarded by `cap.userData.fit3`. Only L32 /
    L33 show it. The real fix belongs in cast22.js (cast part).
  - the L32 tap: sl22 aimed at `Box3(Torso)` (it contains the head + cap: the tip touched 3.9 m up, in the air, and the finger ran
    through his head). act3 aims at the OUTER edge of the shoulder nearer the giant (torso PART box), the finger coming from above-
    outside (nrm tilted 0.55 outward), the tip ON the surface (finger radius), log `tapM tip-target 0`.
- Restaging vs sl22.js: L25 'face' / L27 'real' / L28 'scream' = Daniel singles on his open face (above the caption band), L28 split
  on "I'M" into a two-shot from below ('too'); L27 'bread' with act1's L7 porch positions (baker rt 1.75, Dad -0.55); L27 'fine' /
  L29 'sob' close on Mia with Daniel's head kept out of frame; L30 'hug' = Daniel's face over Mia's head from the street side, the
  fall accelerating; L30 'land' = both flat dropping the last 1.1 m onto the canvas, contact ON 'awning', the dent + spring-back
  carrying them (each body settled onto the dented mesh by the same corner raycast as qa22), then two BOING hops ('air'); L31
  'under' = Daniel steps aside, the whole carving readable; L32 / L33 Daniel a step back (DP), the Mayor turned to the lens for the
  confession (a cut), lenses keep heads off the frame edges; L34 'beds' / L35 'past' / L36 'top' = high lenses near the ceiling,
  in front of the lamp (both faces on their pillows), 'past' = the black legs striding past against the lit ground in the window.
- QA (clean boot, all three acts, no TEST): `LINES=25-36 node src/qa22.js` FLAGGED 0 (info: cast22 `fallHug22` arm autofix on Daniel
  in the L30 hug, 112.4-113.5 s, d 0.036). Clip 89.4-142.43 s 360x640 24 fps: no flash frame, no overexposure, luma min 63.3.
  (qa22's VIDEO mode crashes on a 53 s clip: `maxBuffer: 1 << 31` overflows to a negative number in src/qa22.js line 85; act3 ran
  the same flash / overexp / luma algorithm in python on the clip instead.)
- SORRY: from about 04:45 to 04:53 (Dec 27) act3.js had a syntax error (the page never reached READY: renders / qa22 runs started
  in that window hang at boot). Fixed; act3 runs `node --check` on every edit.

## verify (2026-12-27): lens-only fixes in act2.js / act3.js (marked `verify:` in the code)
- A head-cut scan (every 0.1 s, every named head partly in frame) found faces cut by the frame edge on resting frames: L24 'slip'
  (Mia, top), L26 'below' (Mia, right), L27 'fine' (Daniel sliver, bottom right), L27 'real' + L28 'scream' (Mia, top-left, 4.8 s),
  L35 'past' (Mia sliver, right). L24 'slip' also hid both of Daniel's hands behind his head (the narrated "My hands were slipping"
  was not on screen).
- act2 L24 'slip': a 3/4 two-shot from Daniel's front-left (his facing): both faces whole, his arm up ON her shoe, slipping off.
- act3: L26 'below' fov 88; L27 'fine' fov 60; L27 'real' / L28 'scream' danLens to his other side + higher (s -0.3); L35 'past'
  P + L 0.25 m to -x. No pose, prop or timing changed. qa22 over the whole film after the fixes: FLAGGED 0, page errors 0.
  Originals: /tmp/claude-0/s/949951425115/scratchpad/s22stand/verify/act2_orig.js, act3_orig.js. Details: docs/FINAL_STEPS_22.md.
