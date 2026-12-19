const X = -17, Z = 3, PI = Math.PI;
const C = CR.buildCrowd(D, { n: 70, seed: 8, kids: 0.3, layout: { type: 'box', x: X, z: Z, w: 9, d: 24, heading: -PI / 2 } });
await strip(C, 'fin_run', [[0, 'walk', { dir: -PI / 2, wrap: 32 }], [0.5, 'run', { dir: -PI / 2, wrap: 32 }]], [X + 4, 6, Z - 9], [X, 0, Z + 1], 0.2, 1.7, 6);
return C.stats;
