# s12 CAST (cast owner): characters, faces, pose helpers

Code: `web/story/sets.js` (`RBX_ASSETS` / `CROWD_N`, `cast()`, `castKit()` -> `E.SET.C`). Tests: `web/test/cast12.js` (TEST=cast12:
lineup sheet) and `web/test/cast12p.js` (TEST=cast12p: pose sheet; prints `MEAS <name> low <lowest y per character> hits <parts inside
other parts' boxes>` once per setup). Sheets: `/tmp/claude-0/s/949951425115/scratchpad/s12/cast/lineup_sheet.jpg`, `.../cast/pose_sheet.jpg`
(stills in `.../cast/line/`, `.../cast/pose/`).

## Characters (all lake #1 avatars, engine scale, never scaled per shot)
| id | avatar | faces | standing h | thigh underside when sitting |
|---|---|---|---|---|
| dan | av2_daniel | lake faces, every one with his glasses (dg_*) | 2.14 | 0.574 |
| danNG | av2_daniel | dot-eye c_* faces (no glasses): ONLY idx 37 after the glasses fall | 2.14 | 0.574 |
| mia | av2_sophie (hair fix kept) | dot-eye c_* faces: the lake's round rimmed eyes read as glasses and idx 8 needs her without | 1.91 | 0.513 |
| mom / dad | av2_mom / av2_dad | lake faces (Mom's glasses are part of her avatar) | 2.49 / 2.73 | 0.684 / 0.720 |
| mayor | av2_mayor | lake mayor (dot-eye c_* faces) | 3.10 (hat) | 0.745 |
| c0..c27 | av_crowd_* in the lake's crowd order | lake faces | 1.97-2.9 | measured (`C.sz`) |
Face names the acts can use on anyone: normal, happy, smile, grin, worried, scared, shock, sad, cry, talk, closed, blank, f_c_*.
Side by side, standing: centres >= 1.6 apart for kids, >= 2.0 for the tall adults (dad, mayor, c0): closer and the arms intersect.

## Helpers (`const C = E.SET.C`), call inside a shot after look(), before cam()
- `C.sitOn(id, seatTop, ry, o)`: thighs ON the seat (measured), `C.seatY(id, top)`, `C.sz[id]`.
- `C.lantern(id, obj, lift, o)`: right hand, lift 0 low at the side .. 1 raised up-out 45 deg; the lantern hangs upright from its Grip,
  clear of leg and arm (measured). `{lap: true}`: seated, on his thighs, hands on them. Returns the light point -> `SET.lantern(i, p, k)`.
- `C.row(id, oar, boat, ph, o)`: boat = `{ p, ry, s: 1.8 }`. Daniel on the middle thwart (`C.rowSeat(boat)`, 0.5 u toward his right),
  facing the stern turned 0.55 rad to the oar side; bt_oar at `C.OAR_S` 1.4 through both palms, over the right gunwale, blade at
  the water. ph advances ~2PI / 1.8 s. Best seen from the stern / stern-right (his face clear); from the left the oar is hidden.
- `C.miaUnder(boat)`: ASSETS 2b (needs the raised back seat, the sets owner's runtime edit). `C.hairTail(true)` after.
- `C.standUp(id, seatTop, floorPoint, ry, k)`: k 0 seated -> 1 standing on the floorboards (feet 0.09 = the floor at k 1).
- `C.turn(id, p, ry0, ry1, t, t0, {dur})`: in place, head leads 0.12 s, feet lift alternately (no sliding). Stagger t0 per person.
- `C.hug('mom', 'danNG' | 'dan', p, ry, { back: 'mia' })`: face to face, her arms over his shoulders beside his head, his round her
  waist; Mia hugs Mom from behind. 0 intersections. Good angles: side / 3q of Mom; avoid the camera straight behind Daniel (her
  hands show above his shoulders).
- `C.grab('mom', 'dan', p, ry, w)`: he stands 0.45 in front of her shoulder line, her hand on his back; reads best from 3/4.
- `C.write(id, seatTop, ry, tablePoint, t, { crayon })`: kitchen seats SeatDaniel / SeatMia (y 0.7), forearms to the table.
- `C.run(id, a, b, u, t)`: R6 run clip (Mia idx 14). `C.glassesFall(obj, 'danNG', k, deckY)`.
- Low level: `C.reachTo(id, joint, point, w)`, `C.setRot`, `C.addRot`, `C.palm`, `C.shoulder`, `C.inHand(obj, id, joint)`, `C.headC`, `C.boatPt`.

## Known limits
- Daniel's hair renders brown (lake: black): scene.js uses AgX tone mapping (POST.tone) where the lake used ACES. Look owner.
- run: a foot dips up to 0.09 below the ground at some phases (engine walk bob) - hide with framing (feet in frame only wide).
- The rowing oar vs the gunwale is checked by eye only (the hull is not a box); views checked: stern, stern-high, right side.
- idx 37: swap dan -> danNG at the fall; bt_glasses prop placement on the planks is the act's (C.glassesFall helps).
