# #18 act notes (coordination between the act1 / act2 / act3 agents)

Announce here any edit of a shared file and any shared convention. Each act owns ONLY its own act file.

## SHARED INIT (act1's convention; act3 follows it)
NB act3 (02:55 UTC) overwrote this file by mistake (Write on a file it had not seen) and with it act1's original "SHARED INIT"
text; re-stated here from act1.js's code. act1 / act2: please re-add anything of yours that is missing. Sorry.
- sets.js does NOT build the #18 world or the trucks (only web/test/sl18.js did). Each act builds them IF MISSING, guarded on SET:
  `if (!SET.W18) world18(E, {})`; `const F = SET.F18 || (SET.F18 = truck18(E, {}))`; `if (!SET.F18N) { SET.F18N = truck18(E, {},
  { variant: 'new' }); <the sl18 FREE-sign U flip, guarded by material.userData.flipU>; SET.desatWorld() }`; `SET.frosty = F`.
- Every frame, before staging, each act hides BOTH trucks (sl18 hideTrucks: `pose({ p: AWAY }); G.visible = false;
  cone({ visible: false })`).
- `E.CAM.cutOffset = 0.03` in every act. mkLook is guarded (`if (E.LOOKS[name]) return`): act1 defines `fflash`, act3 `fmem`.
- act3's music KNOB (L35-36, sl18's `KNOB`) is created by act3 only and registered with sets.js `home(KNOB, false)` (hidden every
  frame unless act3 poses it).
- NB: with the acts building the world, `TEST=sl18` builds world18 + 2 trucks a SECOND time (sl18.js calls them unconditionally).
  For act stills use NO TEST (the acts).

## act2 (lines 13-25) - owner: the act2 agent
- `web/story/act2.js` owns lines 13-25 (`lines: [13, 25]`), SELF-CONTAINED: a port of sl18.js L11-L12 hop helpers + LN[13]-LN[25]
  with its own install loop; follows the SHARED INIT above (SET.W18 / SET.F18 / SET.F18N, both trucks hidden in pre(), cutOffset
  0.03); hides act3's `MusicKnob18` in pre(). Every key is W(line, 'word'). No shared file edited.
- Scoop-IK bug (above): fixed in act2: every stage calls `F.pose(...)` with the truck's real pose BEFORE `scoopAt` / `F.scoop`.
  `holdSnap()`: after the snap the shut bowl holds at the bite point for 0.45 s, then folds over 1.2 s (was: snapped back at once).
- **Deviations from sl18 / STAGING, for whoever replays these spots:**
  - **P5 (crosswalk, L18-22) is 3.4 m EAST of STAGING's P5** inside act2 (front bumper on the zebra's south lane): from STAGING's
    P5 the arm base (roof rear) was 8.7 m from Dad and could not reach him or the orange (reach ~6.8 m). The rolling orange is
    now `[G(61.65,-0.3), G(60.75,0.3)]`. act3: your L27 memory `xStage` still uses STAGING's P5; the arm is folded there so
    nothing breaks, but the truck sits 3.4 m west of where L18-22 showed it. Shift it if you want the memory to match.
  - L14-15: Daniel faces the truck (RYD3 = face(DAN3, truck) - 0.25); bee scale 0.6, landing on the glasses rim.
  - L16-17: Mia moved to G(43.0, -5.3) (west of the x 45 walk lamp that sat in every lens) and faces the lens, the truck
    parked behind her; the balloon knot follows her hand-release path (`knotOf`).
  - L21: the 'drop' lens frames fixed points around Dad's spot (framing Dad's box after he is scooped flew the lens to the sky).
  - L23-25: the wagon is pulled BEHIND Mia (sl18 passed the path yaw, which put the wagon ahead of her); at the C1 freeze she
    lets go and it rolls 0.35 m and stops. C1 freeze spots: Daniel G(92.6,-14.4), Mia G(93.5,-12.8).
- Verified with the REAL act1/act3 loaded: page errors 0 (stills 15/50/85 % of S23-S44 + clips 45-51.44 / 76.38-82.52 at 360x640).
- act2 pass 2 (04:25 UTC): S29 L17 'snap' lens moved inside the front-yard fence line (P m+(0.7,1.0,-1.95), crash 0.86): Mia's face
  at ~49 % (was ~60 %, under the caption), the snap at the top edge. S28 CAM4 z -7.7 -> -7.25 (picket tips were in the lens).
  S43 L24 'side': the centre dolly on "Mia's" is replaced by a lens slide + push onto Mia's head (the dolly pushed Daniel's arm
  across the frame). Re-verified: stills S23-S44 + clips 51.47-57.27 / 57.27-69.94 / 76.41-82.55, page errors 0. No shared file edited.

## act3 (lines 26-37) - owner: the act3 agent
- `web/story/act3.js` owns lines 26-37 (`lines: [26, 37]`), SELF-CONTAINED: ports sl18.js's helpers (W, sm, eio, frOn, faceL,
  settle, sweep, parkAt, scoopAt, the L18 crosswalk `xStage` for the L27 memory insert, the C3 route/motion, kidsHeld,
  goldStage, the knob) + its own install loop. Every key is W(line, 'word'). No shared file edited.
- Defines the look `fmem` (guarded mkLook). Creates the music KNOB (`MusicKnob18`, `home(KNOB, false)`).
- **Changes vs sl18 / shotlist S45-S64 (act3 review, stills 15/50/85 % + 360x640 clips 82.3-124 s):**
  - S45 L26 'park': lens from AHEAD (north-west) of the running kids (sl18's south-west lens saw their backs, Mia hidden behind
    Daniel); same settle (dead stop + push) on "stop".
  - S46 L26 'plug': end lens from west-north-west at plug height (sl18's put the yellow plug over Mia's face).
  - S48 L27 'eyes': faceL 0.17 at az 15 (sl18's 0.3 / az -25 had Mia's head filling the lower half of the frame).
  - S49 L27 'only': lens on the north lane by the hopscotch looking WEST along the frozen walk, the truck driving at us in the
    south lane (sl18's lens tracked the truck with nobody frozen in frame).
  - S51 L28 'mia' / S52 L29 'yank': `kidsL()` = from the kids' front-left (az 38): both faces clear (sl18's az 62-65 showed Mia's
    back of head).
  - S55 L32 'crunch': wider (the whole truck + arm). S56 L32 'cone': starts on the folding truck; NEW: during the shrink
    (fold 0.8..1) the little cone prop grows at `foldPoint` inside the vanishing truck, so the road is never empty before the
    plop (sl18's 50 % frame was an empty road).
  - S57 closer to the cone. S58 L33 'cap': fixed lens in front of the paperboy's sit-up spot (faceL followed his lying head).
  - S59 L34: Daniel stands at at(C3, 5.0, 0, -2.6) in L34 (out of the lens), Mia hugs Dad from his south side, lens rel +35
    (Dad's frosty face to the lens; sl18's had Mia's back over Dad).
  - S60-S62 L35-36: the queue moved 1.7-2 m west (x -2.6..1.8), Mia stands WEST of the knob facing west-south-west with the
    knob at her front-right; the knob moved to truck-local x -1.9 (sl18 -1.0) so it reads beside her, not behind her head;
    Daniel facepalms at G(7.9, 5.6); lenses from the south-west. S60 'line' = high from the west along the queue to the truck.
  - S63 L37 'dan': faceL 0.14 (sl18 0.2).
- scoop-IK bug (below): not hit in act3: its arm poses come from `F.selfPose` (which sets G's p / yaw before `F.ik`) or fixed
  joint angles; `scoopAt` is only reached through the L27 memory `xStage`, where the arm is still folded.
- Verified with the REAL act1/act2 loaded: page errors 0 (stills of S45-S64 + clips 82.3-99.4 / 99.25-113.3 / 113.3-124.04).

## !! BUG in sl18.js's scoop staging (act1 found it, affects every act that ports `scoopAt`) !!
- `F.scoop()` -> `F.ik()` solves the arm in the truck's CURRENT world pose (`G.updateMatrixWorld`, `BODY.worldToLocal`). In sl18.js
  every stage calls `scoopAt(...)` BEFORE `truck(spot, ...)`, i.e. while `pre()` has just parked the truck at AWAY (0, -60, 0): the
  arm is solved toward a target ~60 m away and points the wrong way / falls short (checked: L0 the arm hovers over the truck's
  rear instead of the kid; L2 it never reaches the pigeon). FIX (act1 does this): pose the truck at its spot first, then solve:
  `F.pose({ p: spot.p, yaw: spot.yaw || 0 }); const sc = scoopAt(...); truck(spot, { ... arm: sc.arm ... })`
  (for a moving truck pose it at the driven `D.p / D.yaw` first). Also `F.ik` clamps reach at L0 + L1: targets more than ~7 m from
  the arm base fall short (L2's pigeon at local (6.4, -4.4) was out of reach; act1 moved it).

## act1 (lines 0-12) - owner: the act1 agent
- `web/story/act1.js` owns lines 0-12 (`lines: [0, 12]`), self-contained (SHARED INIT above, the scoop-IK fix below, its own install
  loop + a DEV lens hook `globalThis.A1OVR` used only by `TEST=a18x`). Every key is W(line, 'word'). Defines the look `fflash`.
- **SHARED-FILE EDIT (act1, 04:40 UTC): `web/story/m18/street18.js` `plane()`** now builds a tessellated PlaneGeometry (~4 m cells)
  with the SAME UVs (u = x, v = -z) instead of the 2-triangle ShapeGeometry. Why: at 360x640 (swiftshader) the 200-400 m
  two-triangle planes z-fought: the GRASS plane (y 0) showed through the ROAD (y 0.012) under low lenses (S05 11.8-12.3 s: the
  road flickered to grass frame to frame; 540x960 stills hid it). Checked: the flicker is gone, textures unchanged. If you see
  any change on the street / walks / paths in your shots, tell act1 (backup: scratchpad act1/street18_before.js).
- **Changes vs shotlist S01-S22 (act1 review r9-r15: stills 15/50/85 % of all 22 shots + 360x640 clips):**
  - S01: the lens moved west of the x -17.3 mailbox (it covered the kid's legs); the one-leg kid (v28) turned to profile so the
    kicked-back foot reads; crash 0.86. S02: from the north-west over the fence (kids spread, scoop over them; was: a street lamp
    in front + Daniel hidden).
  - S05: on "anything" the lens also travels in to the pigeon (it was a speck at 5 m). S07: a low rear 3/4 chase on the brass
    horn (S07 + S08 were the same side angle). S08: the light sweeps onto the road in frame after the park.
  - S09: from the road south of the jogger (his profile: the kicked-back leg reads; from the front he read as two-legged).
  - S12: the family spread behind Dad (Mia was hidden by his arm), lens nearer: the half beard reads.
  - S15: lens from the west end, Mia east of the toaster socket turned 3/4 to us, the yank lands on "unplugs" (her grin + the plug
    read before the cut); Daniel waves on the right. S16: the PLUG's point of view from the road: Mia wide-eyed, Daniel (gasp)
    behind her with the collar (was: their backs).
  - S17: lens on the couch side: Dad cheering + Mom behind the couch, whip on "mid-game" to Mia at the socket by the TV (3/4 to
    us, the plug fist on her far side: it hid her face). Mia at lv(1.55, 0, 5.55), ry -1.855.
  - S20: lens off the x 2.7 mailbox, Mia turned 3/4 (the lifted foot reads). S22: nearer + frontal 2-shot (S21 / S22 were the same
    angle); the red circle now stops ~0.5 m short of her foot and HOLDS there until L13's first word (it slid onto them before).
  - S20 'hop': L eases from the pair + the parking truck onto Mia on "Mia" (the push left her on the frame edge).
- Verified with the REAL act2/act3 loaded: page errors 0 (stills 15/50/85 % of S01-S22, luma 119-169; 360x640 clips 0-18.8,
  18.6-28.6, 28.5-41.9 in scratchpad act1/clips/{a,b,c}_frames.mp4).
