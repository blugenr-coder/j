// s10 CAST LINE-UP (the cast step's check sheet; docs/CAST_NOTES.md). Replaces the shots of lines 0-27 with line-ups and pose
// checks on an open patch of ground away from the town (world z -230), drift off, a fixed lens per view. Contact numbers go to
// the console as warnings ('CHK ...').
// Run: TEST=cast10 STILLS=<dir> SHOTS=0,1,2 FRAC=0.5 node src/render.js stills 540 960
export default function (E, T) {
  const { v3, PI, S, look, cam, CH } = E;
  const OZ = -230, at = (x, y, z) => v3(x, y, OZ + z);
  const C = () => E.SET.cast;
  const named = ['six', 'mia', 'dan', 'kyle', 'mom', 'dad'];
  const row = (ids, gap, ry = 0, p = {}) => ids.forEach((id, k) => S(id, at((k - (ids.length - 1) / 2) * gap, 0, 0), typeof ry === 'function' ? ry(id, k) : ry, { t: 0.4, calm: true, ...(typeof p === 'function' ? p(id, k) : p) }));
  const chk = (tag, a, b) => console.warn('CHK', tag, C().clearance(a, b).toFixed(3));
  const pig = (ry, o) => { const r = C().piggy(at(0, 0, 0), ry, o); const d = CH.dan, m = CH.mia, P = C().part;
    if (!pig.done) { pig.done = 1; chk('miaArms-danHead', [P(m, 'ArmL'), P(m, 'ArmR')].reduce((a, b) => a), P(d, 'Head')); chk('miaArmR-danHead', P(m, 'ArmR'), P(d, 'Head'));
      chk('miaArmL-danTorso', P(m, 'ArmL'), P(d, 'Torso')); chk('miaArmR-danTorso', P(m, 'ArmR'), P(d, 'Torso')); chk('miaTorso-danTorso', P(m, 'Torso'), P(d, 'Torso'));
      chk('miaHead-danHead', P(m, 'Head'), P(d, 'Head')); chk('miaLegL-danTorso', P(m, 'LegL'), P(d, 'Torso')); chk('miaLegR-danTorso', P(m, 'LegR'), P(d, 'Torso'));
      chk('danArmL-miaLegL', P(d, 'ArmL'), P(m, 'LegL')); chk('danArmR-miaLegR', P(d, 'ArmR'), P(m, 'LegR')); chk('miaTorso-danHead', P(m, 'Torso'), P(d, 'Head')); }
    return r; };
  const views = {
    0: { fn: () => row(named, 1.3), P: [0, 1.5, -7.6], L: [0, 1.25, 0] },                                  // front
    1: { fn: () => row(named, 1.3), P: [5.2, 2.1, -6.0], L: [0, 1.25, 0] },                                // 3/4
    2: { fn: () => row(named, 1.3, -PI / 2), P: [0, 1.5, -7.6], L: [0, 1.25, 0] },                         // side (they face +X: their left side to the lens)
    3: { fn: () => row(named, 1.3, PI), P: [0, 1.5, -7.6], L: [0, 1.25, 0] },                              // back
    4: { fn: () => S('dan', at(0, 0, 0), 0.45, { t: 0.4, calm: true, face: 'happy' }), P: [0.9, 2.05, -2.0], L: [0, 1.9, 0] },          // Daniel close (pawn)
    5: { fn: () => S('dan', at(0, 0, 0), 0.45, { t: 0.4, calm: true, hat: 'knight', face: 'grin' }), P: [1.1, 2.2, -2.4], L: [0, 2.05, 0] },  // knight close
    6: { fn: () => S('mia', at(0, 0, 0), -0.45, { t: 0.4, calm: true, face: 'laugh' }), P: [-0.8, 1.6, -1.8], L: [0, 1.5, 0] },         // Mia close
    7: { fn: () => S('kyle', at(0, 0, 0), 0.4, { t: 0.4, calm: true, face: 'dazed', crownTilt: 0.21 }), P: [0.9, 2.2, -2.2], L: [0, 2.1, 0] }, // Kyle close (crooked crown)
    8: { fn: () => row(['p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8'], 1.15), P: [0, 1.7, -8.6], L: [0, 1.2, 0] },
    9: { fn: () => row(['p9', 'p10', 'p11', 'p12', 'p13', 'p14', 'p15', 'p16', 'p17'], 1.15), P: [0, 1.7, -8.6], L: [0, 1.2, 0] },
    10: { fn: () => row(['r0', 'r1', 'r2', 'r3', 'r4', 'r5', 'p7'], 1.25, 0, id => id === 'p7' ? { hat: 'crown' } : {}), P: [0, 1.8, -8.2], L: [0, 1.35, 0] },
    11: { fn: () => row(['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9'], 1.25), P: [0, 1.8, -9.4], L: [0, 1.35, 0] },
    12: { fn: () => row(['c10', 'c11', 'c12', 'c13', 'c14', 'c15', 'c16', 'c17', 'c18'], 1.25), P: [0, 1.8, -9.0], L: [0, 1.35, 0] },
    // poses, side-on (they face +X), three per still
    13: { fn: () => { S('dan', at(-1.9, 0, 0), -PI / 2, { t: 0.4, crouch: 1 }); S('mia', at(0, 0, 0), -PI / 2, { t: 0.4, leap: 1, air: 0.7 }); S('p1', at(1.9, 0, 0), -PI / 2, { t: 0.4, kneel: 1 }); }, P: [0, 1.2, -5.2], L: [0, 0.9, 0] },
    14: { fn: () => { S('kyle', at(-1.6, 0, 0), -PI / 2, { t: 0.4, sitGround: 1, rub: 1, face: 'dazed', crownTilt: 0.21 }); S('p2', at(1.4, 0, 0), -PI / 2, { t: 0.4, lie: 1 }); }, P: [0, 1.3, -4.8], L: [0, 0.6, 0] },
    15: { fn: () => { S('p3', at(-1.0, 0, 0), -PI / 2, { t: 0.4, lie: 1, duck: 1 }); S('r0', at(1.6, 0, 0), -PI / 2, { t: 0.4, glide: 1 }); S('p8', at(3.0, 0, 0), -PI / 2, { t: 0.4, bend: 1 }); }, P: [0.6, 1.4, -5.2], L: [0.6, 0.7, 0] },
    // holding / giving / pointing / chanting / frozen grown-ups (3/4 front)
    16: { fn: () => { S('dan', at(-1.0, 0, 0), 0.35, { t: 0.4, hold3: 1, stack: 3, face: 'puff' }); S('mom', at(1.0, 0, 0), -0.35, { t: 0.4, offer: 1, face: 'happy' }); }, P: [0, 1.7, -4.4], L: [0, 1.35, 0] },
    17: { fn: () => { S('p4', at(-1.5, 0, 0), 0.2, { t: 0.4, pointAt: at(-4, 11, 8), face: 'c_brave' }); S('p5', at(0, 0, 0), 0, { t: 0.4, pump: 1, face: 'grin' }); S('p6', at(1.5, 0, 0), -0.2, { t: 0.4, gasp: 1, face: 'f_c_gasp' }); }, P: [0, 1.6, -4.8], L: [0, 1.4, 0] },
    18: { fn: () => { S('c0', at(-1.5, 0, 0), 0.2, { t: 0.4, calm: true, frozenPose: 'wave', frost: 1, face: 'frozen' }); S('c1', at(0, 0, 0), 0, { t: 0.4, calm: true, frozenPose: 'chat', frost: 1, face: 'frozen' }); S('c2', at(1.5, 0, 0), -0.2, { t: 0.4, calm: true, frozenPose: 'chin', frost: 1, face: 'frozen' }); }, P: [0, 1.8, -5.0], L: [0, 1.45, 0] },
    // piggyback: side / front 3/4 / back / top / crouched / airborne
    19: { fn: () => pig(-PI / 2, { mia: { face: 'laugh' }, dan: { face: 'laugh' } }), P: [0, 1.7, -3.6], L: [0, 1.4, 0] },
    20: { fn: () => pig(0.6, { mia: { face: 'laugh' }, dan: { face: 'happy', hat: 'knight' } }), P: [1.2, 1.9, -3.0], L: [0, 1.6, 0] },
    21: { fn: () => pig(PI + 0.4, { dan: { hat: 'knight' } }), P: [0.8, 2.0, -3.4], L: [0, 1.6, 0] },
    22: { fn: () => pig(0.3, { dan: { hat: 'knight' } }), P: [0.01, 6.0, -0.4], L: [0, 1.5, 0] },
    23: { fn: () => pig(-PI / 2, { dan: { hat: 'knight', crouch: 1 } }), P: [0, 1.4, -3.8], L: [0, 1.1, 0] },
    24: { fn: () => pig(-PI / 2, { dan: { hat: 'knight', leap: 1, air: 1.2 }, mia: { rideSwing: 1 } }), P: [0, 2.3, -4.6], L: [0, 2.2, 0] },
    // Mia's midnight coat (a night look) next to Mom; the new faces
    25: { fn: () => { S('mia', at(-0.5, 0, 0), 0.3, { t: 0.4, calm: true, coat: true, face: 'worried' }); S('mom', at(0.9, 0, 0), -0.3, { t: 0.4, calm: true, frozenPose: 'wave', frost: 1, face: 'frozen' }); }, P: [0, 1.5, -3.4], L: [0.2, 1.25, 0] },
    26: { fn: () => { S('dan', at(-0.75, 0, 0), 0.15, { t: 0.4, calm: true, face: 'laugh' }); S('kyle', at(0.75, 0, 0), -0.15, { t: 0.4, calm: true, face: 'dazed' }); }, P: [0, 2.0, -2.6], L: [0, 1.95, 0] },
    // from above (hair under the caps, crown seated) and from below the brims
    27: { fn: () => row(['dan', 'mia', 'kyle', 'p0', 'r2', 'p13'], 1.1), P: [0.01, 6.5, -0.6], L: [0, 1.5, 0] },
    28: { fn: () => row(['dan', 'mia', 'p9', 'kyle'], 1.1, 0, { face: 'happy' }), P: [0, 1.15, -3.0], L: [0, 1.85, 0] },
  };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, t) => { look(+i === 25 ? (E.LOOKS.midnight ? 'midnight' : 'day') : 'day', at(...v.L)); v.fn(); cam(); };
    T.SUB[i] = [{ tag: 'lineup', P: [v.P[0], v.P[1], OZ + v.P[2]], L: [v.L[0], v.L[1], OZ + v.L[2]], drift: 0 }];
  }
}
