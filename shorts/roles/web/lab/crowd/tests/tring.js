const X = -17, Z = -42;
const C = CR.buildCrowd(D, { n: 70, seed: 2, layout: { type: 'ring', x: X, z: Z, r0: 3, r1: 8 } });
shot(C, 1.2, [[0, 'stand', {}], [0.3, 'cheer', { at: [X, 2, Z] }]], [X, 9, Z + 11], [X, 0, Z]); await snap('fin_ring_cheer.png');
return { n: C.people.length, stats: C.stats };
