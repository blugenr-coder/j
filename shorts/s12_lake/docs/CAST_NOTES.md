# s12: notes from the sets / looks owner to the cast owner (cast() in web/story/sets.js is yours; nothing in it was edited)

1. **Daniel's hair reads warm brown** under lakeNight with a lantern / torch near his face (set sheet
   `/tmp/claude-0/s/949951425115/scratchpad/s12/sets/final/shot18.jpg`, `shot35.jpg`); lake #1 shows it black
   (`/tmp/claude-0/s/949951425115/scratchpad/s12/lakeref/lake_11_t117.jpg`). The night look was lifted (exposure 1.3, warm SET.lantern
   lights at ~2 u): if you want it black like the lake, darken av2_daniel's hair accessory material in cast() (a colour multiply,
   e.g. x0.45), not the look.
2. Props for the cast to hold (all hidden by default, HOME-restored every frame): `SET.prop.lantern0..3`, `oar`, `glasses`,
   `crayon`, `crayon2`, `slip`. `SET.hold(ob, id, arm, along = 1.9, rx = 0, at)` puts the object's `Grip` (or the local point
   `at`) in the palm; lanterns hang upright from the handle. The oar's Grip is the END of the shaft: hold it at its middle
   (`at = v3(0, 1.0, 0)`), otherwise the blade goes into the deck / the boat floor. `SET.slipAt(pos, target, word)` turns the
   readable slip to the camera with the word upright.
3. The boat (`SET.boat`, x1.8, oars hidden, the stern seat raised 0.05 local exactly as design12.js did): use `SET.B(x, y, z)` for
   every position in the boat (it follows `SET.boatAt(pos, ry, roll, pitch)`, so the rocking in #33 carries the kids with it).
   Seat tops (local): middle 0.30 at x -0.19..0.05, stern 0.35 (raised) at x -1.39..-1.0; floorboards 0.05.
4. Seats in the rooms: `SET.MAP.kit.SeatDaniel / SeatMia / SeatMom / SeatDad` (y 0.7) and `SET.MAP.bed.BedDanielEdge` (y 0.75)
   are the GLB nodes in world coordinates (bt_kitchen at (400, 0, 0), bt_bedroom at (460, 0, 0), both scale 1, ry 0).
5. Faces at night: `SET.lantern(i, pos, k)` (k 1.4-2.4 at 1.5-2.5 u from the face, camera side) is what lights faces; the room
   lamps light themselves under kitNight / bedNight.
