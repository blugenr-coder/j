const pos = [], roles = [];
const RL = ['vest', 'coat', 'apron_brown', 'apron_white', 'plain'];
for (let c = 0; c < 10; c++) { pos.push([-23 + c * 1.25, -40, 0]); roles.push(RL[c >> 1]); }
const C = CR.buildCrowd(D, { positions: pos, roles, seed: 7, near: 100, lodDist: 999 });
shot(C, 0.3, [[0, 'stand', {}]], [-17.4, 1.6, -27], [-17.4, 1.0, -40], 30);
await snap('t2_roles.png');
shot(C, 0.3, [[0, 'stand', {}]], [-17.4, 1.6, -53], [-17.4, 1.0, -40], 30);
await snap('t2_roles_back.png');
return C.people.map(p => p.av + ':' + p.role);
