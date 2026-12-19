const X = -17, Z = -42;
const mk = (o) => CR.buildCrowd(D, { n: 60, seed: 11, ...o });
// 5 kneel wave out from the front centre, then bow (both knees, folded)
let C = mk({ layout: { type: 'box', x: X, z: Z, w: 10, d: 8, heading: 0 } });
await strip(C, 's5_kneel', [[0, 'stand', {}], [0.3, 'kneel', { from: [X, Z + 5], wave: 7, at: [X, Z + 8] }], [2.0, 'bow', { from: [X, Z + 5], wave: 7, at: [X, Z + 8] }]], [X + 4, 3.0, Z + 10], [X, 0.6, Z], 0.2, 3.0, 8); CR.hideCrowd(C);
// 6 turn-to-look: milling crowd (random headings) turns to look at a point on the left, spreading from it
C = mk({ layout: { type: 'box', x: X, z: Z, w: 10, d: 10, heading: 0, spread: 6 } });
await strip(C, 's6_look', [[0, 'stand', {}], [0.3, 'look', { at: [X - 9, 1.5, Z + 3], from: [X - 9, Z + 3], wave: 9 }]], [X + 3, 4.0, Z + 11], [X, 0.8, Z], 0.2, 1.8, 8); CR.hideCrowd(C);
// 7 part: a path opens along Z through the middle
C = mk({ layout: { type: 'box', x: X, z: Z, w: 10, d: 10, heading: 0 } });
await strip(C, 's7_part', [[0, 'stand', {}], [0.3, 'part', { a: [X, Z + 8], b: [X, Z - 8], width: 1.3, from: [X, Z + 6], wave: 8 }]], [X, 6.5, Z + 11], [X, 0, Z - 1], 0.2, 2.2, 8); CR.hideCrowd(C);
// 8 empty-out: everybody leaves by two exits (left and right), the square ends empty
C = mk({ layout: { type: 'box', x: X, z: Z, w: 10, d: 8, heading: 0 } });
await strip(C, 's8_empty', [[0, 'stand', {}], [0.3, 'empty', { exits: [[X - 13, Z - 2], [X + 13, Z - 2]], run: true, react: 0.8 }]], [X, 7, Z + 13], [X, 0, Z - 1], 0.2, 5.0, 8); const st = C.stats; CR.hideCrowd(C);
return st;
