# Bug audit: videos #19, #20, #21

Only confirmed bugs are listed here: each was checked frame by frame and judged visible at normal speed. Findings judged "not a bug" (normal occlusion, intended poses, fast motion) are left out.

Totals: #19 = 8, #20 = 11, #21 = 11 (30 confirmed). Obvious = 9, noticeable = 18, minor = 3.

Evidence images are in `/tmp/claude-0/s/949951425115/scratchpad/bugaudit/` (scratchpad, may be cleared on reboot).

---

## #19

| ID | Time (s) | Kind | Severity | What | Evidence | Likely cause | Fix |
|---|---|---|---|---|---|---|---|
| F01 | 106.80 (1-2 frames) | popping | obvious | A flash frame in L30 "Flip. Flip. Flip.": for about 1/30 s a different shot appears (Daniel from behind, stool at his feet) between the stool lift and the bench cut. | v19/ev/01_flash_strip_106.70-106.87.jpg | act3.js LN[30]: the flip target switches to BENCH30 0.1 s before the camera sub-shot `sp('bench')` starts, so the old stool lens renders one frame of the wrong scene. | small |
| F02 | 107.3-107.8 | clipping | obvious | Mia is swallowed by the high chair she flips. The frame and tray go through her body, and only a hand and her shoes show. | v19/ev/02_highchair_through_mia_107.5.jpg | act3.js miaFlip / SET.flipSpin: the spin distance is too small for the tall high chair, so it pivots inside her body. | small |
| F03 | 56.45-56.85 | camera | obvious | On "groceries" (L15) the camera goes inside pink porch geometry. For about 0.35 s the frame is flat pink faces. | v19/ev/03_camera_inside_wall_strip_56.3-57.1.jpg | act2.js LN[15] `sway` lens follows dadPath plus a push beat and passes through a porch post, rail or bench. | small |
| F04 | 60.3-67.4 | model | noticeable (low) | Z-fighting on the bottom porch step: grass flickers through the slab in jagged patches, and an outline hovers at the edge. | v19/ev/07_porch_steps_hole_60.5.jpg | The lowest step face is coplanar with the lawn plane. | small |
| F07 | 63.3-64.1 | floating | noticeable | L18: Dad hangs in mid-air in front of the swing seat with his legs folded, then vanishes. | v19/ev/06_dad_floating_by_swing_63.5.jpg | act2.js LN[18]: the sit pose finishes before the swing's slide puts the seat under him. | small |
| F08 | 0.0-5.0 | pose | noticeable | The hook's opening shot: the sitter on the red armchair has stiff block arms straight out, and his legs run through the chair's arm and front panel. | v19/ev/11_hook_sitter_clip_3.0.jpg | act1.js LN[0] SET.midSit with forward offset, seen side-on, puts the hips inside the armrest. | medium |
| F09 | 46.3-49.6 | clipping | noticeable | The teacher's folded arms are two white blocks crossing through each other in an X, looking detached. | v19/ev/08_teacher_arms_clip_47.0.jpg | cast19.js SET.foldArms: the left and right arm targets are too close in depth. | small |
| F16 | 114.95-117.9 | other (story) | minor | THOOM (L32): the Big Chair flips with nobody at its legs, despite the "grab a leg" line. | v19/sheet_09_t108-120.jpg | act3.js: heaveTeams() is called only in LN[31], not in LN[32]. | small |

## #20

| ID | Time (s) | Kind | Severity | What | Evidence | Likely cause | Fix |
|---|---|---|---|---|---|---|---|
| F01 | 90.9-91.4 | clipping / pop | obvious | L26 "grabbed": the fist slides down through Kyle, then he teleports into the closed fist. There is no grab motion. | v20/ev/01_L26_kyle_pops_through_fist_91.1s.jpg | stompers20.js SET.stompGrab20: snaps the kid into the hold pose in a single frame, and the hand descends with no clearance above his head. | medium |
| F02 | 128.8-130.0 | pose / floating | obvious | L36 "Now I'm the wall": the sitting giant's legs stick out at the lens in a stiff raised V with the soles facing the camera. He looks like he is levitating, not sitting cross-legged. | v20/ev/02_L36_giant_legs_V_floating_129s.jpg | cast20.js SET.sitCross20: the leg pitch and yaw splay rigid R6 legs. The low lens in front of the soles makes it worse. | small-medium |
| F03 | 126.4-128.8 | clipping | noticeable | L35 "grin" close-up: the giant's two forearm blocks merge into each other in front of his belly for about 2.4 s. | v20/ev/03_L35_forearms_through_belly_127.5s.jpg | act3.js:210: the reach2 targets sit on or inside the torso. | small |
| F04 | 118.8-119.6 | clipping | noticeable | L33 throw: the thrown Stomper starts its flight on top of and inside the giant's head. | v20/ev/04_L33_thrown_stomper_through_giant_head_119s.jpg | act3.js:180 stompThrown20 launches from head height, not from the throwing hand. | small |
| F06 | 51.6-52.1 | popping | noticeable | L14 "He handed me a mop": the mop appears in Daniel's hands in one frame (the Mayor holds a board), and Daniel snaps into a hunched pose. | v20/ev/06_L14_mop_pops_in_pose_snap_51.6s.jpg | act2.js:81: k jumps from 0.3 to 0.6. cast20.js patMop20 uses a hard `u > 0.6` switch with no blend. | small |
| F09 | 78.3-81.9 | camera / story | noticeable | L22 "The Door spat three nails": the camera whips to an empty street lamp and holds for about 3 s. No nail can be seen. | v20/ev/09_L22_nails_shot_empty_lamp_78.6s.jpg | act2.js:190-195: the nail sticks to the lamp but is far too small to read. | small |
| F10 | 67.0-69.9 | clipping | noticeable | L19 mopping: the mop handle goes through Daniel's head and in front of his face, and his hands don't grip it. | v20/ev/10_L19_mop_handle_through_head_69s.jpg | cast20.js SET.mopping20: the tilt and grip points put the upper handle through the head. | small |
| F11 | 90.1-90.8 | animation / story | noticeable (low) | L25 "Puffs got popped": the Puff kid dangles stiffly against the Stomper's fingers, then drops still round. It never pops. | v20/ev/11_L25_puff_not_popped_dangles_in_fingers_90.5s.jpg | act2.js:229: the deflate is not visible in the act2.js:237 lens. | small-medium |
| F15 | 98.97-100.8 | lighting | noticeable | L28 "My shadow stretched...": the spotlight bleaches the Stomper and the houses to flat white, and no giant shadow reads. Known leftover. | v20/ev/15_L28_stomper_bleached_known_100s.jpg | act3.js L28 giantShadow20 spot at power 40. | medium |
| F16 | 124.5-126.4 | model | noticeable | L35 "too big for the door": the gold trace looks like yellow wire debug boxes on the giant's legs. Known leftover. | v20/ev/16_L35_trace_wire_box_known_125s.jpg | act3.js:207-208 traceGold / doorRig20 trace. | medium |
| F23 | 117.3-118.8 | camera | minor | L33 "with two fingers": the giant's head is cut at eye level, a blurry hand slab fills the frame, and Kyle is tiny. The pluck is not readable. Known leftover. | v20/ev/23_L33_head_cut_hand_fills_frame_118s.jpg | act3.js ~l.184 pluck lens is too close. | small |

## #21

| ID | Time (s) | Kind | Severity | What | Evidence | Likely cause | Fix |
|---|---|---|---|---|---|---|---|
| B01 | 136.0-138.5 | pose / clipping | obvious | L34 kitchen sting: Mom's arms go stiffly straight up ("hands up") instead of down to the book, then her raised hand block covers or goes through Daniel's face. | v21/ev01_137.2_mom_arm_through_daniel_head.jpg | act3.js:180: the `stIn` reach option aims the arms up, not at BOOK(), and Daniel stands inside her arm swing (about 1.1 m). | small |
| B02 | 63.9-64.9 | clipping | obvious | L16 "The bakery's pole snapped": the falling pole passes through the bakery pusher's head and shoulders. | v21/ev02_64.1_bakery_pole_through_pusher_head.jpg | act2.js:148: the crew stays posed on the pole while it splits and drops. | small |
| B03 | 36.5-39.3 | camera | obvious | L8 cake shot: the camera ends up outside the party room. The wall is missing, grass and a black wedge show, and the king's grey robe cuts into the room (also through the classroom wall just before). | v21/ev03_38.9_party_room_wall_missing_robe_inside.jpg | act1.js LN[8] `cake` lens arc leaves the room. The room overlaps the king's hem. | small |
| B05 | 23.1-24.7, 28.3-31.4 | pose | noticeable | L5 at the table: Daniel holds both arms straight up (stick-up pose) and never touches the book. In L6/L7 his arms stick out flat sideways. | v21/ev04_23.5_daniel_arms_up_reach.jpg | Same `stIn` reach bug as B01 (act1.js:133, cast21.js). | small |
| B06 | 131.3-133.3 | clipping | noticeable | L33 "back to back": Mom and Dad's bodies merge, their arms stick rigidly forward, and their heads twist hard to the lens. The neighbour pairs look the same. | v21/ev06_132.0_mom_dad_overlap_arms_forward.jpg | act3.js:171: the pairs are only 0.58 m apart and no arm pose is set. | small |
| B07 | 87.4-88.9 | pose | noticeable | L23 "my back against hers": Daniel tilts about 30 degrees as one rigid plank, his head pushes into Mia's, and neither touches the pole. | v21/ev07_88.3_daniel_plank_tilt_head_into_mia.jpg | cast21.js:564 backPush21: the default lean of 0.42 rotates the whole body, with no head gap. | small |
| B08 | 59.17-60.23, 31.4-34.9 | pose | noticeable | The shoulder pushes don't show a push: Daniel (L15) and Dad (L7) stand off the pole pushing air. | v21/ev08_59.3_shove_daniel_not_on_pole.jpg | cast21.js:474 shoulderPush21 aims the shoulder high on a near-vertical pole, so the body stays offset. | medium |
| B09 | 82.87-85.03 | pose | noticeable | L21 kitchen: Mom bends toward the lens, so her head sits on her jeans with no visible torso. She reads as a broken model. | v21/ev11_83.6_mom_bent_torso_missing.jpg | act2.js:203: the head-on lens on a deep bend. | small |
| B11 | 101.8-103.6, 105.0-105.9, 124.1-126.0 | floating | noticeable | The windowsill "book, two halves" shots: the book hangs in front of the wall, well above the ledge. | v21/ev13_102.5_book_floating_sill.jpg | act3.js:107 bookLens on SILL. The book's Y in SET.kitchen21 sits above the ledge top (or the lens is too level). | small |
| B13 | 138.57-141.1 | pose | noticeable | L35 "back to back": the bodies face sideways while the heads turn about 90 degrees to camera (owl neck), with a gap between their backs. | v21/ev15_139.5_b2b_owl_neck.jpg | act3.js:188: turnHead 0.85 / -1.0 with a side-on lens. | small |
| B19 | 125.97-127.4 | other (story) | minor | L32 "a pebble on the Mayor": no pebble is visible in the shot. | v21/ev21_126.0_no_pebble_on_mayor.jpg | act3.js LN[32]: the pebble drops before the shot or outside the lens. | trivial |

---

## Recurring root causes

These come from shared engine or cast code, or from the way shots are built, so they will repeat in every future video unless fixed at the source.

1. **Reach / aim targets that land inside a body, or point the wrong way.** `stIn` reach (arms go up instead of toward the target: #21 B01, B05), `reach2` targets on the torso (#20 F03), `foldArms` (#19 F09), `shoulderPush21` (#21 B08). The reach helpers never check that the hand target is outside the torso and in front of the body.
2. **Hard switches with no blend.** Poses, props and targets snap in one frame: grab (#20 F01), mop hand-over (#20 F06), and the target switching before the camera cut (#19 F01). The pattern is `if (t >= x)` or a `u > 0.6` branch instead of an eased weight, and target timing that is not tied to the shot timing.
3. **No spacing or collision check between characters and props.** Characters are placed too close together, or props move through people: back-to-back pairs (#21 B06, B07), a pole falling through its crew (#21 B02), a chair pivoting inside Mia (#19 F02), a thrown Stomper launched from the giant's head (#20 F04), a mop through the head (#20 F10).
4. **Sit / stand / rest contact is never verified.** Sit poses finish before the seat arrives (#19 F07), hips sit inside the armrest (#19 F08), crossed legs float (#20 F02), the book floats over the sill (#21 B11). `midSit`, `sitCross20` and prop placement trust offsets rather than measuring the surface.
5. **Lens paths are not checked against the set.** Camera arcs or pushes leave rooms or pass through geometry (#19 F03, #21 B03), or sit too close and crop the action (#20 F23).
6. **Rigid R6 limits are ignored in poses and lenses.** Extreme head turns (#21 B13), deep bends shot head-on (#21 B09), straight splayed legs (#20 F02). Blocky limbs only read from certain angles.
7. **Narration beats with nothing on screen.** "grab a leg" (#19 F16), "three nails" (#20 F09), "popped" (#20 F11), "pebble" (#21 B19). The script says something happens, and the shot does not show it, or it is too small to see.
8. **Known leftovers shipped anyway.** #20 F15, F16 and F23 were already in HUNT_NOTES / FINAL_STEPS and still reached the final render.
9. **Coplanar faces.** The porch step on the lawn (#19 F04). Any set piece that sits flush on the ground plane can z-fight.

## Prevention checklist for future builds

Add these to the build workflow before any final render.

**Engine and cast code (fix once):**
- [ ] Fix the `stIn` reach direction to aim at the target (down to a table or book), and make every reach helper (`reach2`, `stIn`, `shoulderPush`, `foldArms`) push hand targets at least about 0.25 m in front of the torso.
- [ ] Replace hard pose or prop switches with an eased weight of at least 0.25 s (`sm()` ramp) in grab, hand-over and hold helpers.
- [ ] Gate sit poses on "seat is under the hips" (seat distance < 5 cm) instead of on a word time.
- [ ] Clamp `turnHead` to about 0.5 rad, and limit bend and lean angles on R6 bodies.
- [ ] Raise every set piece that sits on the ground 1-2 cm, or add polygonOffset to ground-contact meshes.

**Automated checks (script, run on every render):**
- [ ] **Interpenetration probe:** each frame, test bounding boxes between characters, and between characters and moving props. Flag overlaps over about 5 cm that last more than 2 frames.
- [ ] **Contact probe:** for sitting or standing characters and resting props, measure the gap to the surface below. Flag a gap > 3 cm or sinking > 3 cm.
- [ ] **Lens-in-geometry probe:** raycast from each camera position. Flag when the camera is inside a mesh, outside the room bounds in interior looks, or a mesh crosses the near plane for more than 1 frame.
- [ ] **One-frame shot diff:** flag any frame whose image differs sharply from both its neighbours (catches flash frames like #19 F01). Whitelist intentional shakes.
- [ ] **Overexposure check:** flag shots where more than about 15% of pixels are clipped white.

**Human review (per line, before final):**
- [ ] Make a contact sheet at 3 frames per line and check every line's keyword: is the narrated action clearly on screen and big enough to read on a phone?
- [ ] Watch the hook (the first 5 s) frame by frame, because it is the most-seen footage.
- [ ] Check every close-up for limbs through bodies, and every "back to back", "hug", "grab" or "hand-over" beat at 0.25x speed.
- [ ] **Leftovers gate:** any open item in HUNT_NOTES / FINAL_STEPS must be fixed or cut (re-shot or covered with a different lens) before the final render. Do not ship known leftovers.
