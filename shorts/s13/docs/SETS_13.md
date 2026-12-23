# s13 "Don't Blink": SETS contract (sets part)

Code: `web/story/sets13.js` (build, reset, after) + `web/story/m13/*.js`. `sets.js` calls `buildSets13(E, ST)` in build,
`reset13(E, ST, t)` in reset (after the breakables line), and `after13(E, ST)` in after (after fogFrame). ASSETS13 is added to ASSETS.
Every moving piece is a pure function of its argument. The reset entries in `ST.reset13` put everything back each frame.

## Layout (world, metres)
- Town street: x -4..4, z +46 .. -42, with the square at (0, -31) r 9. The street runs north into the woods path.
  `MAP.Street (0,0,0)`, `MAP.StreetNorth (0,0,-40)`, `MAP.Square`, `MAP.StreetLamps[]`.
  Houses: `SET.townHouses[] {o, name, side, z, wid, front}`. Their fronts are at |x| 9.5, with front gardens between x 6.6 and 9.5.
  The family's home is t12_home on the east side: `MAP.Home`, `MAP.HomeDoor` (on the garden path in front of the door), `MAP.HomeRy` (-PI/2, facing west).
- The woods path: `SET.L13.pathX(z)`, z -45 .. -136. The lanterns are `MAP.PathLanterns`, the edge of the woods is `MAP.WoodsEdge`, and `SET.mist13(on)` turns the ground mist on.
- The dig: `L.HC` is the hole centre (0,0,-150) and `SET.depth13(x,z)` is the ground height everywhere, including the hole terraces, the ramp, the heaps and the tunnel trench.
  `MAP.RampTop`, `MAP.HoleFloor`, `MAP.FacesSpot` (where the faces are carved), `MAP.Cart`, `MAP.SackPile`, `MAP.RimPosts[]`, and `SET.digSpots13` (the rings).
- The tower: `L.TW` (17.5, 0, -150), `MAP.TowerTop` (the bell when the tower stands), `MAP.BellRest` (where the bell lands in the hole).
- Mia's tunnel: the trench runs along z = `L.TZ`, x `L.TX1` .. `L.TXP`. After it comes a covered corridor to x 21.2, then the chamber (x 13.8..21.2, floor -3.6).
  `MAP.TunnelMouth`, `MAP.TunnelPortal`, `MAP.Chamber`, `MAP.LastPost` (THE post, under the tower), `SET.tunnel13 {kick(u), lid(k), corridor(u), CEIL, FLOOR}`.
- Bedroom (night): `MAP.Bedroom` (300,0,0), built in the Daniel room of gd_upstairs. `MAP.BedDan` / `MAP.BedMia` = `{p (mattress top centre), ry, len, w, head}`.
  Also `MAP.Nightstand`, `MAP.BedroomWindow` (looks west and shows the town and the far tower; `SET.bedroomTower` is that copy), and `MAP.BedroomDoor`. Look: `bhome`.
- Kitchen (day): `MAP.Kitchen` (330,0,0), in cw_kitchen_room. `MAP.KitchenTable = {p (tabletop centre), ry, gap, seatY, chairA, chairB}`: the two chairs
  face each other across the table along X (the staring contests). `SET.kitchenPancakes` is the pancakes object; hide it when it is not needed. Look: `bday`.

## Rigs
- `SET.bellRing(t, {amp, waves})` swings the bell, the clapper and the rope, and draws the sound-wave rings. It does nothing once the tower has fallen.
- `SET.towerDrop(k, o)`, k 0..1. The keys are `K = {kick 0, lean 0.12, fall 0.5, hit 0.7, bell 0.52, crack 0.75}`:
  the post is kicked out (`SET.tunnel13.kick`), the tower leans, hinges at its west footings and falls into the hole, and the bell tears free at 0.52
  and drops to `MAP.BellRest`. The halves split at 0.75-0.82; then come the planks, the clods and the dust. The sheet clip maps k linearly over lines 40-41.
- The props: `SET.props13` = `holdShovel(k,id,yaw,o)`, `shovelAt(k,base,up,front)`, `holdSack`, `sackAt`, `holdLantern`, `lanternAt`, `gold(k,p,s)`,
  plus the models `shovelParts`, `sackGeos` and `nuggetGeo` (the wooden spade blade with its iron edge, the D-grip, and the grained wooden handle).
  NOTE: cast13.js has its own pools (SET.shovel13/sack13/lantern13). The cast part can use these models instead, or the reverse. The two pool systems do not interfere.
- Practical lights: `SET.prac13(p, {I, d, tag})` (static) and `SET.light13(p, o)` (one frame). The 12 nearest to the camera are lit every frame.

## Checks
TEST=sets13 has views 0-31, plus lines 40-41 (the collapse clip) and 42 (the bell close-up).

## review13_0 (auto model review 1) changes, see docs/review13_0.jpg
- Ground: ONE blended material (`ST.groundM13`, a dirt / grass texture mix by the per-vertex dirt weight `dw`). The old
  per-quad dirt / grass material switch drew saw-tooth edges. The forest floor is 15 % brighter.
- Bell: its lathe faces pointed inward, so the lens saw the dark inner shell. Now they point outward, and the bronze is warmer.
  `MAP.BellRest` moved to HC + (0.4, 4.5), the flat floor (the west half used to sink into the terrace). The halves now split 0.45 rad (was 0.55).
  Landed planks lie flat at staggered heights, outside r 3.2 of the bell, and every plank lands by k 0.9.
- Bedroom window: the far tower copy is sunk 7.7 so that its bell and roof sit inside the window. `SET.bedroomTowerBell` rings with
  `SET.bellRing` (`ST.bellCopies13`). house_a moved out of the sight line.
- Tunnel: the floor / ceiling UVs no longer streak into "planks". The lid's underside has cleats, a brace and a pull ring. The trench / cap
  dirt tint matches the ground.
- Cart: the #12 produce is hidden, and three gold sacks stand on the bed (`MAP.CartBed`).
- TEST=sets13 has new close-check views 32-37: the cart, the cracked bell from above, a heap shovel, a terrace ladder, the tower footing, and the window seen from the bed.
