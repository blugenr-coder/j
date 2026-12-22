export default function (E, T) {
  const { v3, look, cam, CH, PI } = E;
  const at = (x, z = 0) => v3(x, 0, -230 + z);
  T.SHOTS[0] = (u, t) => { look('day', at(0)); const C = E.SET.cast, P = C.part, d = CH.dan, m = CH.mia;
    const pairs = [['mArmL-dHead', () => C.clearance(P(m, 'ArmL'), P(d, 'Head'))], ['mArmR-dHead', () => C.clearance(P(m, 'ArmR'), P(d, 'Head'))],
      ['mArmL-dTorso', () => C.clearance(P(m, 'ArmL'), P(d, 'Torso'))], ['mArmR-dTorso', () => C.clearance(P(m, 'ArmR'), P(d, 'Torso'))],
      ['mTorso-dTorso', () => C.clearance(P(m, 'Torso'), P(d, 'Torso'))], ['mHead-dHead', () => C.clearance(m.P.HeadMesh, P(d, 'Head'))],
      ['mLegL-dTorso', () => C.clearance(P(m, 'LegL'), P(d, 'Torso'))], ['mLegR-dTorso', () => C.clearance(P(m, 'LegR'), P(d, 'Torso'))],
      ['dArmL-mLegL', () => C.clearance(P(d, 'ArmL'), P(m, 'LegL'))], ['dArmR-mLegR', () => C.clearance(P(d, 'ArmR'), P(m, 'LegR'))],
      ['mTorso-dHead', () => C.clearance(P(m, 'Torso'), P(d, 'Head'))], ['mArmL-dArmL', () => C.clearance(P(m, 'ArmL'), P(d, 'ArmL'))], ['mArmR-dArmR', () => C.clearance(P(m, 'ArmR'), P(d, 'ArmR'))],
      ['mHat-dKnight', () => C.cloudDist(m.wear.pawn, d.wear.knight, 4) - 0.02], ['mHead-dKnight', () => C.cloudDist(m.P.HeadMesh, d.wear.knight, 2) - 0.02], ['mHair-dKnight', () => C.cloudDist(m.P.HeadMesh.children.find(n => n.isMesh && /_cut$/.test(n.name)) || m.P.HeadMesh, d.wear.knight, 3) - 0.02], ['mHat-dHead', () => C.clearance(m.wear.pawn, P(d, 'Head'))]];
    if (!T.done) { T.done = 1; let best = null;
      for (const y of [0.5, 0.56, 0.62, 0.68]) for (const z of [0.36, 0.42, 0.48, 0.54]) for (const x of [0, 0.1]) for (const lb of [0.16, 0.3, 0.42]) for (const ay of [1.68, 1.78]) for (const cx of [-0.8, -1.0]) for (const cz of [0.25]) {
        C.piggy(at(0), 0, { off: [x, y, z], arms: [0.44, ay, -0.55], carryArms: [cx, cz], dan: { hat: 'knight' }, mia: { rideBack: lb } });
        const r = pairs.map(([n, f]) => [n, f()]); const contact = ['dArmL-mLegL', 'dArmR-mLegR', 'mArmL-dTorso', 'mArmR-dTorso'];
        const tg = r.find(e => e[0] === 'mTorso-dTorso')[1]; const score = Math.min(...r.map(([n, v]) => contact.includes(n) ? v + 0.03 : v)) - Math.max(0, tg - 0.07) * 1.5;
        if (!best || score > best.score) best = { score, x, y, z, lb, ay, cx, cz, r: r.map(([n, v]) => n + ' ' + v.toFixed(3)).join(', ') }; }
      console.warn('BEST', JSON.stringify(best)); }
    cam(); };
  T.SUB[0] = [{ tag: 'dbg', P: [0, 1.3, -235.5], L: [0, 1.0, -230], drift: 0 }];
}
