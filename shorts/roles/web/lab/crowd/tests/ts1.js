const X = -17, Z = -42;
const mk = (o) => CR.buildCrowd(D, { n: 60, seed: 11, ...o });
const R = {};
// 1 walk: a stream crossing the frame (+X), high 3/4 angle
let C = mk({ layout: { type: 'box', x: X, z: Z, w: 10, d: 22, heading: Math.PI / 2 } });
await strip(C, 's1_walk', [[0, 'walk', { dir: Math.PI / 2, wrap: 24 }]], [X - 2, 7, Z + 11], [X, 0.6, Z], 0, 1.4, 8); R.walk = C.stats; CR.hideCrowd(C);
// 2 walk -> freeze at 0.5 (spreading from the right side), heads snap to a point at the right
C = mk({ layout: { type: 'box', x: X, z: Z, w: 10, d: 16, heading: Math.PI / 2 } });
await strip(C, 's2_freeze', [[0, 'walk', { dir: Math.PI / 2, wrap: 24 }], [0.5, 'freeze', { at: [X + 9, 1.7, Z + 2], react: 0.12, from: [X + 9, Z], wave: 25 }]], [X, 2.6, Z + 10], [X, 1.0, Z], 0.2, 1.6, 8); CR.hideCrowd(C);
// 3 cheer: a dense block facing the camera
C = mk({ layout: { type: 'box', x: X, z: Z, w: 9, d: 7, heading: 0, spacing: 1.1 } });
await strip(C, 's3_cheer', [[0, 'stand', {}], [0.3, 'cheer', { at: [X, 2, Z + 12], react: 0.25 }]], [X, 2.4, Z + 8.5], [X, 1.2, Z], 0.2, 1.6, 8); CR.hideCrowd(C);
// 4 flee from a point behind them (the Grey), toward the camera and past it
C = mk({ layout: { type: 'box', x: X, z: Z, w: 10, d: 8, heading: Math.PI } });
await strip(C, 's4_flee', [[0, 'stand', { at: [X, 1, Z - 8] }], [0.4, 'flee', { from: [X, Z - 9], wave: 14 }]], [X, 3.0, Z + 13], [X, 0.8, Z], 0.2, 2.6, 8); CR.hideCrowd(C);
return R;
