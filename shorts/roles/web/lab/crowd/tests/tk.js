const X = -17, Z = -42;
const C = CR.buildCrowd(D, { positions: [[X - 2.5, Z, 0], [X, Z, 0], [X + 2.5, Z, 0], [X - 1.25, Z - 2, 0], [X + 1.25, Z - 2, 0]], seed: 4 });
const TL = [[0, 'stand', {}], [0.1, 'kneel', { at: [X, Z + 8], react: 0.1 }], [2.0, 'bow', { react: 0.1, at: [X, Z + 8] }]];
shot(C, 1.5, TL, [X + 9, 1.2, Z + 1], [X, 0.6, Z - 0.6], 35); await snap('k_kneel_side.png');
shot(C, 1.5, TL, [X + 1.5, 1.8, Z + 8], [X, 0.6, Z - 1], 35); await snap('k_kneel_front.png');
shot(C, 3.5, TL, [X + 9, 1.2, Z + 1], [X, 0.6, Z - 0.6], 35); await snap('k_bow_side.png');
shot(C, 3.5, TL, [X + 1.5, 1.8, Z + 8], [X, 0.6, Z - 1], 35); await snap('k_bow_front.png');
