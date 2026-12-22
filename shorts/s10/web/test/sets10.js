// s10 SET SHEET (the sets step's check sheet): replaces the shots of lines 0-21 with fixed lenses on the sets (no cast), each in
// the look the story uses there. Run: TEST=sets10 STILLS=<dir> SHOTS=0,1,2 FRAC=0.5 node src/render.js stills 540 960
export default function (E, T) {
  const { v3, look, cam } = E;
  const S = () => E.SET;
  const views = {
    0: { look: 'day', P: [0, 62, -98], L: [0, 0, 12] },                                       // #1 down the board from behind First Street
    1: { look: 'day', P: [74, 46, 74], L: [0, 0, 4] },                                        // corner aerial
    2: { look: 'day', P: [18, 1.75, 23.5], L: [17, 2.2, 45] },                                // #6 Daniel's eye line on f7 toward the Gate
    3: { look: 'day', P: [0, 3.2, 31], L: [0, 6.2, 53] },                                     // the Gate by day
    4: { look: 'midnight', P: [0, 3.2, 31], L: [0, 6.2, 53], fn: () => { S().chimes(7); S().medal('N', 1.6); } },   // #23/#27 Gate at midnight
    5: { look: 'greyday', P: [-26, 13, 36], L: [-12, 4, 76] },                               // #8 the lore wide: chess clock, pawns, Fog
    6: { look: 'midnight', P: [27, 9, 41], L: [34, 18.6, 51], fn: () => S().chimes(7) },      // the tower face, chimes 1-7
    7: { look: 'day', P: [0.5, 40, 4], L: [0, 0, 20] },                                       // bakery (e7) and school (d5) from above
    8: { look: 'day', P: [-11, 3.6, 21], L: [6, 5.5, 30] },                                   // the bakery, side (jump angle)
    9: { look: 'midnight', P: [-6, 2.3, -39], L: [-6, 1.4, -22] },                            // #17 Mia on d2 at midnight
    10: { look: 'day', P: [4, 3.2, -24], L: [0, 3.4, -46] },                                  // First Street lawn and the grown-ups' houses
    11: { look: 'day', P: [-44, 3.2, -18], L: [-55, 1.2, -44] },                              // ring road, street numbers and signs
    12: { look: 'greyday', P: [3, 3.4, 55.5], L: [0, 1.6, 70] },                              // the pawn row over the balustrade
    13: { look: 'evening', P: [421.2, 3.0, 5.4], L: [420, 1.0, -3.4] },                       // #13 the living room wide
    14: { look: 'livday', P: [421.1, 1.75, -0.9], L: [420.3, 0.9, -2.8] },                    // #15 the toy knight on the coffee table
    15: { look: 'midnight', P: [0, 56, -92], L: [0, 0, 16] },                                 // midnight aerial (luma)
    16: { look: 'greyday', P: [0, 1.8, -33.5], L: [0, 2.4, 10] },                             // down the board, low, grey
    17: { look: 'day', P: [-40, 2.0, 3], L: [-70, 3.5, 0] },                                  // the -X edge: side houses beyond the road
    18: { look: 'midnight', P: [2, 2.6, 51.5], L: [0, 2.0, 0] },                              // back to the town from the dais
    19: { look: 'midnight', P: [0, 5.5, 57], L: [0, 17, 78], fn: () => S().fogEyes(1.2, 1) }, // the Fog's eyes
    20: { look: 'sunset', P: [-30, 18, -10], L: [10, 2, 40] },                                // sunset wide
    21: { look: 'day', P: [40, 2.2, -30], L: [60, 4, -60] },                                  // +X / -Z corner (edges)
    22: { look: 'midnight', P: [4, 9, -40], L: [-6, 0.6, -30], fn: () => S().placeRing() },  // #19/#32 the pawn ring round d2
    23: { look: 'evening', P: [419.0, 2.6, -4.4], L: [420.5, 2.0, 6.5] },                     // the living room's front windows (evening)
    24: { look: 'midnight', P: [-30, 26, 30], L: [10, 8, 60], fn: () => S().fogEyes(0.25, 0.3) },  // #36 the Fog dimmed / narrowed
  };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, t) => { look(v.look, v3(...v.L)); if (v.fn) v.fn(); cam(); };
    T.SUB[i] = [{ tag: 'sets', P: v.P, L: v.L, drift: 0 }];
  }
}
