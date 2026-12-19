# Act 2 (lines 20-37) engine/common requests

All items are worked around inside act2.js; nothing blocks the act.

1. **Lie pose heading.** `lie: true` always lays the head toward world -Z (ry 0 = face up, PI = face down). Request: a `lieHeading` option (and a `faceUp` flag). Workaround: the `lieAt()` helper in act2.js premultiplies a Y quaternion about the feet after S().
2. **Spec getters run before staging.** Camera L getters can't read posed bones (the camera is computed before SHOTS stage the characters). Request: evaluate the camera after staging, or add a `L: 'bone:id.Head'` form. Workaround: analytic positions.
3. **Morning sun backlights the poor face of the gate** (it comes from behind the wall). Workaround: after C.LOOK.morning, act2 re-aims the sun from (-38, 30, 52) relative to the focus. Request: a `sunFrom` parameter on LOOK.morning.
4. **The kitchen back wall is single-sided**, and the HomeShack interior is solid, so you can't shoot out through a real shack window. Line 21 uses a camera outside the kitchen window (right pane) plus the lane end at (3.55, -16.6) for the gate view.
5. **FXS.chips has no 'dust' kind** (it throws reading 'size'). DONE (animation pass): `FXS.dust()` exists in lib/fx.js; act2 now uses it for the slide (26) and the drag (28), plus small 'stone' chips.
6. **Crowd 'part' clock.** The gate crowd runs one continuous crowd() timeline from E.shotStart(23) through line 28, so it doesn't reset per shot.
7. **Sound ids needed in audio.py** (act2 events()): truck_engine, gate_creak, car_engine, car_door, boots, shove, gravel_slide, metal_clunk, sprinkler, swing_creak, brake_squeak, shoe_squeak, straw_pop, slurp, box_drop, door_click, monitor_beep, curtain_swish.
8. **The juice box prop has a "JUICE" label.** It counts as on-screen text if the 4-insert limit is strict (act 2 uses 1 explicit insert: the juice-box CU).

9. **Animation pass notes.** act2 tweaks bones after `S()` (`CH.x.P.Torso/Head/Leg*.rotation += ...`) for breathing, rattling and leans; this relies on pose() not re-running after the shot function. `IX.push` keeps B facing A, so the reactor's face is only readable from a 3/4 side camera (line 25 uses a: 50).
