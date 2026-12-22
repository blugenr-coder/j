// s10 FOG CHECK SHEET (the fog step, docs/FOG_R10.md): replaces the shots of lines 0-23 with fixed lenses on the Fog (no cast),
// the sets sheet's fog views (web/test/sets10.js) plus the Fog in all four looks, the slide-back, the roll and pawns coming out.
// Run: TEST=fog10 STILLS=<dir> SHOTS=0,1,2 FRAC=0.5 node src/render.js stills 540 960
//      TEST=fog10 T0=0.5 T1=5.5 OUT=<dir>/clip node src/render_range.js video 360 640 24   (line 0 is 5.6 s of a static lens)
export default function (E, T) {
  const { v3, look, cam } = E;
  const S = () => E.SET;
  const out = (ks, zs) => () => ks.forEach((k, j) => { const p = S().pawns[k]; if (p) p.position.z = zs[j]; });
  const views = {
    0: { look: 'greyday', P: [-6, 5.0, 40], L: [2, 4, 76] },                                  // the drift clip: over the dais to the Fog
    1: { look: 'day', P: [0, 62, -98], L: [0, 0, 12] },                                       // sets 0: #1 aerial day
    2: { look: 'day', P: [18, 1.75, 23.5], L: [17, 2.2, 45] },                                // sets 2: #6 eye line toward the Gate
    3: { look: 'day', P: [0, 3.2, 31], L: [0, 6.2, 53] },                                     // sets 3: the Gate by day
    4: { look: 'midnight', P: [0, 3.2, 31], L: [0, 6.2, 53], fn: () => { S().chimes(7); S().medal('N', 1.6); } },   // sets 4
    5: { look: 'greyday', P: [-26, 13, 36], L: [-12, 4, 76] },                                // sets 5: the lore wide
    6: { look: 'midnight', P: [27, 9, 41], L: [34, 18.6, 51], fn: () => S().chimes(7) },      // sets 6: the tower face
    7: { look: 'midnight', P: [0, 56, -92], L: [0, 0, 16] },                                  // sets 15: midnight aerial
    8: { look: 'midnight', P: [2, 2.6, 51.5], L: [0, 2.0, 0] },                               // sets 18: dais -> town at night
    9: { look: 'midnight', P: [0, 5.5, 57], L: [0, 17, 78], fn: () => S().fogEyes(1.2, 1) }, // sets 19: the Fog's eyes
    10: { look: 'sunset', P: [-30, 18, -10], L: [10, 2, 40] },                                // sets 20: sunset wide
    11: { look: 'midnight', P: [4, 9, -40], L: [-6, 0.6, -30], fn: () => S().placeRing() },  // sets 22: the pawn ring
    12: { look: 'midnight', P: [-30, 26, 30], L: [10, 8, 60], fn: () => S().fogEyes(0.25, 0.3) },  // sets 24: #36 dimmed
    13: { look: 'greyday', P: [3, 3.4, 55.5], L: [0, 1.6, 70] },                              // sets 12: the pawn row
    14: { look: 'day', P: [-26, 13, 36], L: [-12, 4, 76] },                                   // lore wide, day
    15: { look: 'sunset', P: [-26, 13, 36], L: [-12, 4, 76] },                                // lore wide, sunset
    16: { look: 'midnight', P: [-26, 13, 36], L: [-12, 4, 76] },                              // lore wide, midnight
    17: { look: 'day', P: [6, 4.0, 50], L: [0, 2.2, 66], fn: out([3, 4, 5, 6, 7, 8], [58.6, 62, 66, 70, 75, 81]) },  // pawns coming out
    18: { look: 'midnight', P: [6, 4.0, 50], L: [0, 2.2, 66], fn: out([3, 4, 5, 6, 7, 8], [58.6, 62, 66, 70, 75, 81]) },
    19: { look: 'greyday', P: [-6, 5.0, 40], L: [2, 4, 76], fn: () => S().fogRoll(3) },      // #9 the roll (k 3: 6 u closer)
    20: { look: 'day', P: [-6, 5.0, 40], L: [2, 4, 76], fn: () => S().fogAt(90) },           // the slide-back (front z 90)
    21: { look: 'midnight', P: [-6, 5.0, 40], L: [2, 4, 76], fn: () => S().fogAt(90) },
    22: { look: 'sunset', P: [0, 1.7, 47], L: [0, 2.4, 80] },                                 // low, from the dais steps
    23: { look: 'day', P: [0, 1.7, 47], L: [0, 2.4, 80] },
    24: { look: 'day', P: [16, 3.6, 55], L: [2, 2.0, 68], fn: out([3, 4, 5, 6, 7, 8], [58.6, 62, 66, 70, 75, 81]) },  // pawns out, clear lens
    25: { look: 'midnight', P: [16, 3.6, 55], L: [2, 2.0, 68], fn: out([3, 4, 5, 6, 7, 8], [58.6, 62, 66, 70, 75, 81]) },
    26: { look: 'midnight', P: [16, 3.6, 55], L: [2, 2.0, 68] },                            // drift clip 2 (line 26)
    27: { look: 'day', P: [-4, 2.2, 74], L: [0, 2.6, 40], fn: () => S().fogEyes(0.6, 1) },  // the lens inside the bank, back to the town
    28: { look: 'greyday', P: [-6, 5.0, 40], L: [2, 4, 76], fn: () => { S().fog.visible = false; } },  // timing baseline: no fog
  };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, t) => { look(v.look, v3(...v.L)); if (v.fn) v.fn(); cam(); };
    T.SUB[i] = [{ tag: 'fog', P: v.P, L: v.L, drift: 0 }];
  }
}
