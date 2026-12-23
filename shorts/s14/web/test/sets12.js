// s12 SETS CHECK (sets / props / looks part): one fixed lens per set at the angles docs/STAGING.md needs, fov 85, simple
// placeholder staging (the act authors stage the real shots). Run:
//   TEST=sets12 STILLS=<dir> SHOTS=0,...,20 FRAC=0.5 node src/render.js stills 540 960
export default function (E, T) {
  const { v3, PI, look, cam, S, SET, CH } = E;
  const M = () => SET.MAP;
  const crowd = ['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8', 'v9', 'v10', 'v11', 'v12', 'v13', 'v14', 'v15', 'v16'];
  const ring = (c, t, o = {}) => crowd.slice(0, o.n || 16).forEach((id, k) => {
    const a = k / (o.n || 16) * 2 * PI + (o.a0 || 0.3), r = (o.r || 3.6) + (k % 3) * 1.2, p = v3(c.x + Math.sin(a) * r, 0, c.z + Math.cos(a) * r);
    S(id, p, Math.atan2(c.x - p.x, c.z - p.z) + PI, { t: t + k, armsUp: o.up ?? 0, face: o.face || 'happy', calm: true, lookAt: o.lookAt }); });
  const C = () => M().Catch, c = (dx, dy, dz) => [C().x + dx, dy, C().z + dz];
  const st = () => SET.storm, sd = () => SET.storm.dir, side = () => v3(-sd().z, 0, sd().x);
  const at = (a, b, h, u = 0.5) => st().at(u).clone().addScaledVector(side(), a).addScaledVector(sd(), b).add(v3(0, h, 0)).toArray();
  const cb = () => SET.crackBranch, cs = () => v3(cb().dir.z, 0, -cb().dir.x);
  const cat = (u, a, h) => cb().at(u).clone().addScaledVector(cs(), a).add(v3(0, h, 0)).toArray();
  const rainStorm = (k = 1) => (SET.wind(k, { still: ['homeStorm'] }), SET.rain({ c: M().Storm.clone().setY(30), r: 18, h: 26, n: 2000, k, wind: [0.25, 0.08] }));
  const V = {
    // 0 THE HOOK frame 1: Daniel on the home porch, the tree house behind him (tnight)
    0: { look: 'tnight', P: [1.6, 63.6, 21.6], L: [0, 63.5, 16.5], fn: t => { S('dan', M().HomePorch, 0.1, { t, face: 'normal' }); S('dad', v3(2.6, 62, 15.4), -0.3, { t, face: 'normal' }); S('mia', v3(-2.6, 62, 15.8), 0.3, { t, face: 'happy' }); } },
    // 1 the hook's pull-out: the town wide, trunks into the fog sea
    1: { look: 'tnight', P: [26, 78, 62], L: [-6, 52, 4], fn: t => S('dan', M().HomePorch, 0.1, { t }) },
    // 2 line 1: Daniel at the deck rail looking down at the fog
    2: { look: 'tnight', P: [-2.5, 65.5, 15.2], L: [0.5, 56, 26], fn: t => S('dan', v3(0.4, 62, 19.0), 0, { t, face: 'worried', headX: 0.45 }) },
    // 3 line 2: the fog close and low (grazing over the top)
    3: { look: 'tnight', P: [10, 35.5, 40], L: [-10, 31, 0], fn: () => {} },
    // 4 line 4 (tday): the school deck and the bridges by day
    4: { look: 'tday', P: [16, 73, 20], L: [34, 69, 2], fn: t => { S('x1', M().School, PI, { t }); S('x2', SET.bridges.homeSchool.at(0.7), 2.0, { t, walk: 1 }); S('dan', SET.bridges.homeSchool.at(0.5), 2.0, { t }); } },
    // 5 line 5 (tday): the crack branch cracking under a kid
    5: { look: 'tday', P: null, L: null, fn: t => { SET.crackBranch.snap(0.2); S('x4', cb().at(0.62), Math.atan2(-cb().dir.x, -cb().dir.z), { t, face: 'scared', scared: 0.6 }); } },
    // 6 line 6 (tdusk): Mom on the crack branch, the bracelet on her wrist
    6: { look: 'tdusk', P: null, L: null, fn: t => { SET.crackBranch.snap(0.15); S('mom', cb().at(0.66), Math.atan2(-cb().dir.x, -cb().dir.z), { t, face: 'scared' }); SET.bracelet('mom'); S('dan', cb().at(0.3), Math.atan2(cb().dir.x, cb().dir.z), { t, face: 'scared' }); } },
    // 7 line 7 (tdusk): the snapped branch, Mom falling toward the fog
    7: { look: 'tdusk', P: null, L: null, fn: t => { SET.crackBranch.snap(0.9); const p = cb().at(0.75).clone(); p.y = 47; S('mom', p, 0.5, { t, fall: 1, face: 'f_c_terror' }); SET.bracelet('mom'); } },
    // 8 line 11 (tstorm): the tree house tipping, rain, a lightning flash
    8: { look: 'tstorm', P: [22, 64, 44], L: [0, 58, 12], fn: (t, u) => { SET.homeFall(u * 2.4); rainStorm(); if (u > 0.3 && u < 0.34) SET.flash(1);  SET.rain({ c: v3(0, 50, 14), r: 26, h: 30, n: 2600, k: 1, wind: [0.25, 0.08] }); SET.flash(0.6); } },
    // 9 line 13 (tstorm): the hang, wide, the fog under them
    9: { look: 'tstorm', P: null, L: null, fn: t => { SET.hang(t); rainStorm(); } },
    // 10 line 17 (tstorm): from above past Daniel: the hands out of the fog
    10: { look: 'tstorm', P: null, L: null, fn: t => { SET.hang(t, { nf: 'f_c_terror' }); SET.hands(1); rainStorm(0.6); } },
    // 11 line 21: inside the fog (whiteout), Daniel falling
    11: { look: 'tstorm', P: c(-1.4, 25.5, 3.2), L: c(0, 22, 0), fn: t => S('dan', v3(C().x, 21.5, C().z), 0.4, { t, fall: 1, face: 'f_c_terror' }) },
    // 12 line 21 end: out of the underside, the village below
    12: { look: 'below', P: c(2.5, 13.5, 4.5), L: c(0, 0, -2), fn: t => { S('dan', v3(C().x, 9.5, C().z), 0.4, { t, fall: 1, face: 'f_c_terror' }); ring(C(), t, { up: 1, n: 12 }); } },
    // 13 line 22-23: the catch square, medium
    13: { look: 'below', P: c(0, 2.4, 7.5), L: c(0, 2.4, 0), fn: t => { ring(C(), t, { up: 1 }); S('dan', C(), 0, { t, face: 'shock' }); } },
    // 14 line 24 THE MONEY SHOT: low and wide, the fog ceiling above, the warm village below, trunks into the ceiling
    14: { look: 'below', P: null, L: c(0, 9, 0), fn: t => { ring(C(), t, { n: 16, r: 5 }); S('dan', C().clone().add(v3(0, 0, 9)), 0.2, { t, face: 'shock', lookAt: v3(C().x, 20, C().z) }); } },
    // 15 line 26: tilt up: the storm trunk rising into the ceiling
    15: { look: 'below', P: c(8, 1.6, 6), L: [SET.T.T1.x, 18, SET.T.T1.z], fn: t => { S('v3', C().clone().add(v3(-3, 0, -5)), PI, { t, headX: -0.5 }); } },
    // 16 line 29: the bracelet in a medium shot (Mom's left forearm raised toward Daniel)
    16: { look: 'below', P: c(-1.0, 2.9, -3.4), L: c(0, 2.4, -0.4), fn: t => { S('mom', C().clone(), PI * 0.08, { t, face: 'happy' }); SET.aim('mom', 'ArmL', 1.35, 0, 0.05); SET.bracelet('mom'); S('dan', C().clone().add(v3(0.3, 0, -2.2)), PI, { t, face: 'f_c_tears' }); } },
    // 17 line 32 (tstorm): above the fog again, Dad kneeling on the storm branch end
    17: { look: 'tstorm', P: null, L: null, fn: t => { S('dad', st().at(0.6), Math.atan2(side().x, side().z), { t, face: 'f_c_scream', act: [[0, 'crouch', { hold: 0.7 }]] }); rainStorm(); } },
    // 18 line 38: by the picnic table at night (the warm pools)
    18: { look: 'below', P: null, L: null, fn: t => { const p = M().Picnic || C(); S('dad', p.clone().add(v3(2.5, 0, 1.5)), 0.6, { t, sit: true, face: 'closed' }); } },
    // 19 line 40 / 42: Daniel alone in the square, arms up, the ceiling glowing above
    19: { look: 'below', P: c(0, 1.0, 5.2), L: c(0, 3.4, 0), fn: t => S('dan', C(), 0, { t, armsUp: 1, face: 'happy', lookAt: 'cam' }) },
    // 20 line 41 (tnight): a kid clinging on a branch tip over the fog
    20: { look: 'tnight', P: null, L: null, fn: t => { const p = SET.walkBranch.at(0.85); S('x4', p, PI / 2, { t, face: 'f_c_terror', armsUp: 1 }); } },
  };
  for (const [i, v] of Object.entries(V)) {
    T.SHOTS[i] = (u, t) => { const f = v.L ? v3(...v.L) : M().Storm.clone(); look(v.look, f); v.fn(t, u); E.CUR.fill = v.fill ?? 0.6;
      E.warm.position.copy(f).add(v3(1.5, 2.5, 2.5)); E.warm.intensity = v.warm ?? 2.5; cam(); };
    if (v.P) T.SUB[i] = [{ tag: 'd', P: v.P, L: v.L, drift: 0 }];
  }
  const pol = (deg, r, y) => [C().x + Math.sin(deg * PI / 180) * r, y, C().z + Math.cos(deg * PI / 180) * r];
  T.SUB[14] = [{ tag: 'd', P: pol(22, 21, 1.5), L: pol(22, -6, 9.5), drift: 0 }];
  V[21] = { look: 'below', P: pol(-35, 18.5, 1.6), L: pol(-35, -6, 9.5), fn: V[14].fn };
  V[22] = { look: 'below', P: pol(60, 34, 9), L: pol(60, -4, 4), fn: V[14].fn };
  V[23] = { look: 'below', P: pol(95, 18, 1.6), L: pol(95, -6, 9.5), fn: V[14].fn };
  for (const i of [21, 22, 23]) { const v = V[i]; T.SHOTS[i] = (u, t) => { look('below', C()); v.fn(t); E.CUR.fill = 0.6; cam(); }; T.SUB[i] = [{ tag: 'd', P: v.P, L: v.L, drift: 0 }]; }
  // 11 as a clip: the fall through the fog, the lens following him down (tstorm above, below once the lens is under the fog)
  T.SHOTS[11] = (u, t) => { const y = 40 - 36 * Math.min(1, u * 1.1), p = v3(C().x, y, C().z), cp = p.clone().add(v3(-1.4, 4.2, 3.2));
    look(cp.y > 15 ? 'tstorm' : 'below', p); S('dan', p.clone().add(v3(0, -1, 0)), 0.4 + u * 2, { t, fall: 1, face: 'f_c_terror' }); if (cp.y > 30) rainStorm(0.8);
    if (cp.y < 15) ring(C(), t, { up: 1, n: 12 });
    E.camera.position.copy(cp); E.camera.lookAt(p.clone().add(v3(0, -2.5, 0))); E.camera.fov = 85; E.camera.updateProjectionMatrix(); E.CUR.camDone = true; E.CUR.fill = 0.6; };
  V[25] = { look: 'tstorm', P: [24, 70, 52], L: [0, 56, 10], fn: t => { rainStorm(); SET.flash(1); } };
  T.SHOTS[25] = (u, t) => { look('tstorm', v3(0, 56, 10)); V[25].fn(t); E.CUR.fill = 0.6; cam(); }; T.SUB[25] = [{ tag: 'd', P: V[25].P, L: V[25].L, drift: 0 }];
  T.SHOTS[26] = (u, t) => { look('tstorm', v3(0, 56, 10)); rainStorm(); E.CUR.fill = 0.6; cam(); }; T.SUB[26] = [{ tag: 'd', P: V[25].P, L: V[25].L, drift: 0 }];
  V[24] = { look: 'tstorm', P: null, L: null, fn: V[10].fn };
  T.SHOTS[24] = (u, t) => { look('tstorm', M().Storm); V[10].fn(t, u); E.CUR.fill = 0.6; cam(); };
  T.SUB[24] = [{ tag: 'd', P: at(4.5, -3, 0.5), L: at(14, 12, -10), drift: 0 }];
  T.SUB[5] = [{ tag: 'd', P: cat(0.5, 4.5, 2.0), L: cat(0.6, 0, 1.0), drift: 0 }];
  T.SUB[6] = [{ tag: 'd', P: cat(0.45, 5.5, 2.4), L: cat(0.5, 0, 1.4), drift: 0 }];
  T.SUB[7] = [{ tag: 'd', P: cat(0.4, 6.5, 1.0), L: cat(0.75, 0, -8), drift: 0 }];
  T.SUB[9] = [{ tag: 'd', P: at(9, -5, 1.5), L: at(1.2, 0, -1.5), drift: 0 }];
  T.SUB[10] = [{ tag: 'd', P: at(-1.0, -4.5, 4.5), L: at(3.5, 6, -10), drift: 0 }];
  T.SUB[17] = [{ tag: 'd', P: at(4.5, 1.5, 0.8, 0.6), L: at(0.4, 0, 1.0, 0.6), drift: 0 }];
  T.SUB[20] = [{ tag: 'd', P: SET.walkBranch.at(0.75).clone().add(v3(0, 1.4, 4.5)).toArray(), L: SET.walkBranch.at(0.85).clone().add(v3(0, 0.6, 0)).toArray(), drift: 0 }];
  { const p = (SET.MAP.Picnic || SET.MAP.Catch); T.SUB[18] = [{ tag: 'd', P: p.clone().add(v3(7, 2.4, 6)).toArray(), L: p.clone().add(v3(1.5, 0.8, 0.5)).toArray(), drift: 0 }]; }
}
