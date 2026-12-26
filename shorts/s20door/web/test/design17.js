// s17 DESIGN PROOF (docs/STAGING.md "Design proof"): fixed lenses on the design block-in (m17/street17.js, room17.js, hark17.js),
// replacing lines 0..6 with test shots. Run:
//   TEST=design17 STILLS=<dir> SHOTS=0,1,2,3,4,5,6 FRAC=0.5 node src/render.js stills 540 960
//   (a) 0 the night street looking west to the church (the Hark on roof 7) | 1 the north row under the moon
//   (b) 2 the Hark block-out on roof 1 (next door) beside our house, Daniel + Mia on the sidewalk for scale
//   (c) 3 the bedroom: the fireplace (chimney opening) between the beds, the window onto the porch roof, the closet
//   (d) 4 the well (stone ring, iron lid + screw handle, the tiny roof on two posts) | 5 the Hark on the well's tiny roof
//       6 the Hark on the bus stop roof, the kids under it
export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH, camera } = E;
  const st = SET.st, MAP = SET.MAP;
  const LOG = {};
  // the Hark standing on a roof: feet on the roof surface around (cx, cz) (local street coords), the body hip-high over them
  const harkOn = (cx, cz, fx, fz, o = {}) => {
    const feet = [[-fx, fz], [fx, fz], [-fx, -fz], [fx, -fz]].map(([dx, dz]) => { const w = st(cx + dx, 0, cz + dz); const y = SET.roofY(w.x, w.z); w.y = y ?? 0; return w; });
    const fy = Math.max(...feet.map(f => f.y));
    const body = st(cx, 0, cz); body.y = fy + (o.hip ?? 8.0);
    const ear = o.earAt ? (() => { const d = o.earAt.clone().sub(body); return { yaw: Math.atan2(d.x, d.z) - (o.yaw || 0), pitch: -0.15 }; })() : { yaw: 0 };
    SET.hark.pose({ body, yaw: o.yaw || 0, feet, ear, armL: o.armL, armR: o.armR, fingersL: o.fingersL, fingersR: o.fingersR, pitch: o.pitch, squash: o.squash });
    if (!LOG['h' + cx]) { LOG['h' + cx] = 1; console.warn('HARK', cx, cz, 'feet', feet.map(f => f.y.toFixed(2)).join(','), 'body', body.y.toFixed(2)); }
    return { body, feet };
  };
  const B = (x, y, z) => v3(MAP.Bedroom.x + x, MAP.Bedroom.y + y, MAP.Bedroom.z + z);
  const views = {
    0: { look: 'knight', P: st(5, 1.7, 2.6), L: st(-38, 7.5, -11), hark: [-64, -23.5, 2.2, 2.2, { earAt: st(5, 1.7, 2.6), yaw: 0.6, hip: 7.6 }],
         kids: [st(-1.0, 0, -5.4), st(-0.2, 0, -5.0)] },
    1: { look: 'knight', P: st(-14, 1.5, 5.6), L: st(-21, 9.6, -22) },
    2: { look: 'knight', P: st(7.5, 1.5, 5.4), L: st(-5.5, 7.4, -13), hark: [-8.5, -14, 2.4, 1.9, { earAt: st(-0.5, 1.2, -5.2), yaw: 0.25 }],
         kids: [st(-1.2, 0, -5.4), st(-0.2, 0, -5.0)] },
    3: { look: 'kroom', P: B(-1.2, 3.4, 4.6), L: B(-8.6, 1.5, -3.2), room: true },
    4: { look: 'knight', P: st(40.2, 1.65, 4.2), L: st(35, 1.5, -1.5), kids: [st(33.3, 0, 0.6), st(33.0, 0, -0.5)] },
    5: { look: 'knight', P: st(40.5, 1.5, 9.6), L: st(35.2, 5.2, -1.5), hark: [35, -1.5, 0.95, 0.55, { earAt: st(41.5, 1.3, 8.0), yaw: 0.5, hip: 7.4, armL: [st(30.5, 7.5, -2.5), st(28.5, 3.0, -1.0)], armR: [st(39.5, 7.5, -3.5), st(42.0, 3.2, -4.5)] }],
         kids: [st(33.3, 0, 0.8), st(32.9, 0, -0.3)] },
    6: { look: 'knight', P: st(30.5, 1.3, 4.5), L: st(24.5, 6.0, -5.5), hark: [24.5, -5.45, 1.75, 0.68, { earAt: st(24, 1.2, -4.6), yaw: 0.2, hip: 7.6, armL: [st(20.5, 7.0, -6.5), st(19.0, 2.6, -3.5), st(21.0, 0.6, -2.4)], armR: [st(28.5, 7.5, -7.0), st(30.0, 4.0, -9.0)] }],
         kids: [st(24.0, 0, -5.0), st(24.9, 0, -4.8)] },
  };
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'd', P: [0, 0, 0], L: [0, 0, -1], drift: 0 };
    T.SHOTS[i] = (u, tt) => {
      look(v.look, v.L);
      if (v.hark) harkOn(...v.hark);
      if (v.kids) { const [d, m] = v.kids; const yd = Math.atan2(v.P.x - d.x, v.P.z - d.z), ym = Math.atan2(v.P.x - m.x, v.P.z - m.z);
        S('dan', d, yd, { t: tt, face: 'scared', calm: true }); S('mia', m, ym, { t: tt + 0.4, face: 'scared', calm: true }); }
      if (v.room) { const bm = MAP.BedMia; S('mia', v3(bm.p.x + 1.45, MAP.Bedroom.y, bm.p.z + 0.6), PI * 0.8, { t: tt, face: 'worried', calm: true });
        S('dan', B(-4.3, 0, -1.2), PI * 0.9, { t: tt + 0.3, face: 'scared', calm: true }); }
      SB.P = v.P.toArray(); SB.L = v.L.toArray(); cam();
      if (!LOG[i]) { LOG[i] = 1; console.warn('VIEW', i, 'cam', v.P.toArray().map(x => x.toFixed(1)).join(','),
        'roofs', Object.values(SET.ROOFS).map(r => r.k + ':' + (r.ridgeY ?? 0).toFixed(1)).join(' ')); }
    };
    T.SUB[i] = [SB];
  }
}
