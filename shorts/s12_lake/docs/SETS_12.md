# s12 "You Go, I Go": SETS, PROPS, LOOKS (web/story/sets.js)

Owner of this part: the sets / props / looks pass. The cast section of sets.js (`cast()`, `RBX_ASSETS`, `CROWD_*`, Mia's
hair / pajama fixes) is the cast owner's; notes to it are in docs/CAST_NOTES.md. Design: docs/ASSETS.md, docs/STAGING.md (all
their numbers are kept: SQ, the table / bowl, the dock, the shore row, BP, EP, KIT, BED, the boat x1.8, the eye x2, the jaws x1.3).

## 1. Rule kept
Every model is a lake (video #1) asset (`assets/*.glb` are symlinks into `lake/assets`; none was edited or copied). The only
new models are the two tiny props of `src/models/s12_props.py` (Blender bpy, lake kit style, `python3 src/models/s12_props.py`):
- `assets/c12_crayon.glb`: Mia's purple crayon, 0.30 long, r 0.04 (wax body, darker paper band with two light stripes, cone tip
  along +Z). Nodes `Grip` (middle) and `Tip`.
- `assets/c12_slip.glb`: a paper slip 0.48 x 0.26 x 0.012 with a soft arch (paper, not a card). Materials `SlipFace` (UV 0..1 over
  the face; the engine draws the word on it), `SlipBack`, `SlipEdge`. Node `Grip` at one short end.
Nothing else is new: no cloth, creature, or VFX. Water effects are the lake's own ring ripples + bubble specks, plus warm additive
pools (the engine's lamp-pool trick) for lantern light on the water.

## 2. The sets (world coordinates)
| Set | Where | What is in it |
|---|---|---|
| A square (night, and by day for #10) | SQ (0, 0, 9), cobbles r 10.4 | `townhall` x1.6 at z 24 (faces the square); `fs_picnic_table` at (0, 13.5) with `bt_name_bowl` on it (MAP.table / MAP.bowl, top y 0.94); `cl_square_clock` at (7.4, 15.2) facing the square (SET.clockAt); 3 `fs_lantern_string` on 6 `fs_banner_pole` (z 5.6 / 10.6 / 16.4, x +-6.4); 6 `st_lamp_classic` at r 10.9; 3 `fs_stall`, benches, crates; 10 lake houses (`house_a-d`, lit windows at night) round the square and along the street; oak / pine / birch rings. Cobbled paths to the street and the town hall. |
| street (#15) | z -3.5, x -100..100 | lake #1's asphalt road + kerbs, 4 street lamps; MAP.street (-24, 0, -3.5) = where Mia runs to |
| B kitchen | KIT (400, 0, 0), `bt_kitchen` | seats / spots in MAP.kit (SeatDaniel (400, 0.7, -1.15), SeatMia (398.05, 0.7, 0.3), SeatMom, SeatDad, TableCentre (400, 1.15, 0.3), LampSpot, ...). Its window view (the boat story's harbour by day) is repainted to a night view. LAKE NIGHT poster (`in_poster` + engine poster(), MAP.kit.Poster (401.6, 1.85, -4.32)). Birthday (#5) = `SET.birthday(true)`: ho_party's cake (icing + 12 lit candles) on the table at TableCentre - (0.5, 0, -0.05), `cl_pie` beside it, two balloon bunches in the corners (395.5, 2.9) / (404.4, -3.2). The room lamp lights by itself under kitNight. |
| C bedroom | BED (460, 0, 0), `bt_bedroom` | MAP.bed (BedDanielEdge (457.8, 0.75, -1.6), LampSpot, WindowSpot, ...). Its moon / stars through the window glow. Room lamp by itself under bedNight. |
| D dock + shore | `dock` at (0, 0, -11), deck top 0.45 (MAP.deckY), deck z -7.5..-14.6, x +-1.15 | 6 `fs_torch` along the shore (lake #1 spacing, leaning) + 2 on the dock end (x +-1.0, z -14.35, on the deck); `fs_lifebuoy_post`, `fs_bell_post`, a crate, reeds, rocks, a bench. The town stands on the grass at MAP.shoreRow (z -7.6). Moored boat: `SET.boatAt(MAP.boatDock, 0)` = (0.4, 0, -16.2), across the dock end, 0.3 clear of the end beam (top-down `final/shot36.jpg`). |
| E lake | LAKE (0, 0, -45), r 32 | the engine's Reflector water (lake #1), night palette lifted; the boat at BP (0, 0, -40) by default; the monster at EP (0.4, y, -50.5) |
| F far shore | ring r 35.5..50 round the lake | 120 pines / oaks / birches (the town shore |x| < 26 left open), rocks at the waterline, lily pads; hills on the sky |

## 3. Handles (E.SET) for the act authors
All props are HOME-restored: every frame they go back to their home pose and visibility (hidden props stay hidden unless the shot
shows them). Call these from the shot function (after `look()`), every frame.
- **Boat**: `SET.boat` (fs_rowboat x1.8, its own oars hidden, the stern seat raised 0.05 local for Mia, docs/ASSETS.md 2b).
  `SET.boatAt(pos, ry, roll, pitch)`; `SET.B(x, y, z)` = boat-local (unscaled fs_rowboat units, bow +X) -> world, with the
  current pose (use it for everything in the boat when it rocks, #33). `SET.BOAT` = { S 1.8, FLOOR 0.05, MID 0.30, MIDX -0.07,
  BACK 0.35 (raised), BACKX -1.2, GUNWALE 0.6 } (local). E.g. Daniel seated: `S('dan', B(0.03, 0.30, 0) - (0, 0.57, 0), PI/2, {sit})`.
- **Monster**: `SET.monster({ rise, jaws, open, squint, blink, slide, sink, fill })`, all 0..1 (call only in the shots it is
  in; it is hidden otherwise). Eye x2 at (0.4, -2.2 + 3.6 rise - 4 sink, -50.5 + 2 slide); jaws x1.3 (snout to the boat) at
  (0.4, -0.55 - 3 (1 - jaws) - 4 sink, -47.3 + 2 slide); open: JawUpper -0.5, JawLower +0.2 rad; squint = LidTop 0.55 rad,
  blink = 1.2 rad; a warm fill light from the boat side is on whenever it is visible (fill k). Moves are the act's (ease the
  numbers). Rules found: **#32 squint close: `jaws: 0`** (with the jaws up their shell fills the lower frame, shot15 uses 0);
  slide 1 + open 1 leaves ~2 u between the teeth and the hull (top-down `final/shot37.jpg`).
- **Water**: `SET.ring(x, z, t0, k)` (ring ripple, 2.5 s), `SET.bubbles(x, z, t0, dur, r)`, `SET.churn(x, z, t0, dur, r)` =
  bubbles + a ring every 0.45 s at jittered spots (#24 bubbling, #25 rising, #37 sinking: call it with the eye's x, z).
  `SET.pool(i, x, z, r, k)` = warm additive glow on the water / ground (8 of them): put pool 0 under the held / floor lantern
  (r 4-4.5, k 0.8) so the boat sits "in a warm pool of lantern light".
- **Lights**: `SET.lantern(i, pos, k)` (6 warm point lights for faces, off every frame); `SET.townLight(k)` (#36: a warm wash
  from the shore across the water onto the eye + a wide warm pool on the water, 0..1); `SET.lakeLanterns(k)` (#42 / #36: 43
  lanterns round the far and side shores with halos and warm glows on the water; k = the fraction lit, 1 = all).
- **Props** (`SET.prop.*`, hidden by default): `lantern0..3` (bt_lantern, glass glowing), `oar`, `glasses`, `crayon`,
  `crayon2`, `slip` (x1.6 by default). `SET.hold(ob, id, arm, along = 1.9, rx = 0, at)`: the object's Grip (or the local point
  `at`) in the palm (arm-local (0, -along, 0)); lanterns hang upright from their handle. **The oar: hold it at its middle**
  (`at = v3(0, 1.0, 0)`) or the blade goes through the deck (its Grip is the end of the shaft). `SET.slipAt(pos, target, word,
  s)`: the readable slip turned to `target` (the camera / the crowd), text upright, word fitted to the slip (`'Daniel'`,
  `'Nobody'`). `SET.slipText(word)` (reset to 'Daniel' every frame).
- **Slips**: `SET.pile(n, x, y, z, ry)` = the first n of 36 slips ("Daniel" in pencil, every third "DANIEL" in purple crayon),
  stacked flat at (x, y, z) (kitchen table top y 1.15; the square table top MAP.table.y). `SET.bowlFill(false)` empties the bowl
  (#40-41; put SET.prop.slip inside at MAP.bowl.y + 0.16, unscaled 1.0).
- **Square**: `SET.clockAt(h, m)` (default 11:52; 12:00 for #2 / #19). `SET.bowl`, `SET.townhall`, `SET.clock`, `SET.dock`.
- **Kitchen**: `SET.birthday(on)`, `SET.poster`, `SET.kitchen`, `SET.bedroom`.

## 4. Looks
- **lakeNight** (every night exterior): lake #1's night (moon, stars, deep saturated blue, warm windows / lanterns / torches),
  lifted for the >= 65 mean-luma bar: its own painted sky `night12` (lake #1's night recipe, fewer and darker clouds, a royal-blue
  horizon), the water palette WL_NIGHT12 (deep 0x0c2c66 / shallow 0x1f5096, stronger moon glints), hemisphere 1.35 (blue),
  moon key 2.8, exposure 1.3, grade sat 1.12 / con 1.1 / bri 1.05, env fill. Compared with the lake frames:
  `/tmp/claude-0/s/949951425115/scratchpad/s12/sets/vs_lake.jpg` (the first lifted pass, greyer) -> v7 / v8 (this one): the
  same saturated blue as the lake's night, about 1.6x brighter (the lake's own night frames measure 25-66). Side by side with the
  lake frames now: `/tmp/claude-0/s/949951425115/scratchpad/s12/sets/vs_lake_final.jpg`.
- Measured (set sheet, 540x960, mean Y): night exteriors 72-101 at story angles (wide lake profile 72, from the water 75, high
  3/4 77, eye up 91, square 87, clock 83, dock 87), interiors 100-116 (kitNight / bedNight toned down: `.../sets/v10/`), day 101. Only two test angles fall under 65 and neither
  is a story angle: straight down on the water (50) and the lens 0.6 u above the water (64). **Keep the lens >= 1.5 u above the
  water and do not aim it straight down at the lake.**
- kitNight / bedNight: r8 interior factories (sky night12 through the windows; exposure 1.2, hemisphere 0.8-0.85), the room lamp (a warm point light at the set's
  LampSpot) switches on by itself when the camera is inside the room. lakeDay, lakeDusk, kitEvening, roomDay kept.

## 5. Checked from the fov-85 lens (no holes, no set edges, no camera in geometry at these angles)
Set sheet (`TEST=sets12`, web/test/sets12.js, 39 angles; characters are stand-ins for light / scale only):
`/tmp/claude-0/s/949951425115/scratchpad/s12/sets/final/contact.jpg` (labelled, mean luma; stills shotNN.jpg in that folder;
shot 17 / 27 updated in `.../sets/v9/`). Angles: square from the crowd, high over the square, the bowl + mayor, the clock at 12,
the square by day, kitchen (birthday, pile, reverse), bedroom (both ways), dock, from the water to the shore, the boat wide with
churn, eye up over the boat, jaws wide profile, high 3/4, low hero, squint close, town light, lake lanterns, inside the boat,
street, hook aerial, boat to shore, dock to lake, hall to crowd, dock + moored boat, eye from low, lake end, sink + blink, the
DANIEL slip held, Mia's crayon, the pile, NOBODY in the bowl, glasses + lantern on the planks, lantern + oar held, top-down dock +
boat, top-down monster slid, water-level monster.
Found and fixed on the way: the bowl's glass glowed like a lamp at night (removed from the window glow list); the LAKE NIGHT
poster was mirrored (in_poster UVs); ho_party had to be split (cake / balloons) or the whole party table came along; lake
lanterns near the dock blew out the dock frames (the near shore is left to the townspeople's own lanterns).

## 6. Not done / open
- The acts are still the setup stubs: no story shot uses these sets yet; the act authors stage on them.
- Daniel's hair reads warm brown under the lanterns / torches (lake #1 shows it black): a cast material matter (CAST_NOTES.md).
- The low water-level angles show reflections of what is in the boat (ASSETS.md 2a.4): keep the lens >= 1.5 u up or use noRefl.
- The torch halos' reflections draw over the moored boat's reflection from the water (shot09: two soft warm blobs under the hull).
- The bowl is opaque light-blue glass in this asset: the single slip inside (#40) is only readable from above.
