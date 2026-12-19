// final verification in the town square (x -29..-5, z -4..8 + the street), 6 frames per state
const X = -17, Z = 3, PI = Math.PI;
const mk = (o) => CR.buildCrowd(D, { n: 90, seed: 21, ...o });
const R = {}; let C;
const go = async (name, o, TL, cp, ct, t0, t1, n = 6) => { C = mk(o); await strip(C, 'fin_' + name, TL, cp, ct, t0, t1, n); R[name] = C.stats; CR.hideCrowd(C); };
await go('walk', { layout: { type: 'box', x: X, z: Z, w: 9, d: 26, heading: -PI / 2 } }, [[0, 'walk', { dir: -PI / 2, wrap: 30 }]], [X + 4, 8, Z - 9], [X, 0, Z + 1], 0.5, 1.5);
await go('cheer', { layout: { type: 'box', x: X, z: Z + 1, w: 11, d: 9, heading: PI, spacing: 1.05 } }, [[0, 'stand', {}], [0.2, 'cheer', { at: [X, 2, Z - 12] }]], [X, 2.5, Z - 7.5], [X, 1.3, Z + 1], 0.4, 1.4);
await go('flee', { layout: { type: 'box', x: X, z: Z + 2, w: 12, d: 9, heading: 0 } }, [[0, 'stand', { at: [X, 2, Z + 10] }], [0.3, 'flee', { from: [X, Z + 12] }]], [X - 2, 7, Z - 11], [X, 0, Z + 1], 0.3, 2.3);
await go('freeze', { layout: { type: 'box', x: X, z: Z, w: 9, d: 22, heading: -PI / 2 } }, [[0, 'walk', { dir: -PI / 2, wrap: 30 }], [0.6, 'freeze', { at: [X - 2, 1.7, Z - 9], react: 0.1 }]], [X - 2, 2.6, Z - 8], [X, 1.0, Z], 0.3, 1.3);
await go('part', { layout: { type: 'box', x: X, z: Z, w: 12, d: 10, heading: PI } }, [[0, 'stand', {}], [0.2, 'part', { a: [X, Z - 9], b: [X, Z + 9], width: 1.3, from: [X, Z - 6] }]], [X, 8, Z - 10], [X, 0, Z + 1], 0.2, 2.2);
await go('kneel', { layout: { type: 'box', x: X, z: Z + 1, w: 11, d: 9, heading: PI } }, [[0, 'stand', {}], [0.2, 'kneel', { at: [X, Z - 6], from: [X, Z - 4], wave: 6 }]], [X + 3, 3.5, Z - 8], [X, 0.6, Z + 1], 0.2, 2.2);
await go('look', { layout: { type: 'box', x: X, z: Z, w: 12, d: 10, heading: 0, spread: 5 } }, [[0, 'stand', {}], [0.2, 'look', { at: [X - 4, 1.6, Z - 9], from: [X - 4, Z - 9] }]], [X + 2, 4, Z - 10], [X, 0.8, Z], 0.1, 1.6);
await go('empty', { layout: { type: 'box', x: X, z: Z, w: 12, d: 10, heading: PI } }, [[0, 'stand', {}], [0.2, 'empty', { exits: [[X - 16, Z + 1], [X + 16, Z + 1]], run: true, react: 0.9 }]], [X, 8, Z - 10], [X, 0, Z + 1], 0.2, 5.2);
return R;
