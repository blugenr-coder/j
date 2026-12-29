// s12 DESIGN CHECK (docs/ASSETS.md "Tests"): fixed lenses on the new kit, replacing the shots of lines 0-17.
// Run: TEST=design12 STILLS=<dir> SHOTS=0,1,2 FRAC=0.5 node src/render.js stills 540 960
//  (a) 0-6   the tree kit's scale vs the R6 cast at night (home deck, trunk from the branch, the town wide, a rope bridge, the
//            town by day, the storm branch: Dad + Mia on his back + Daniel hanging, the cracking branch)
//  (b) 7-13  the fog: from above (the sea with raised-arm silhouettes, the wide sea, grazing), from below (3 angles), inside
//  (c) 14-15 the yellow bracelet on Mom's wrist in medium shots
export default function (E, T) {
  const { v3, PI, look, cam, S, SET, CH } = E;
  const M = () => SET.MAP;
  // Mia on Dad's back (closest's piggy offsets: rider root at carrier + (0.2, 0.8 hc + 0.4 - 0.8 hr, +0.38 behind))
  const piggy = (p, ry, t, o = {}) => {
    const c = S('dad', p, ry, { t, carry: o.carry ?? 0, face: o.df || 'worried', calm: true, ...(o.dad || {}) });
    const hc = c.sc / E.AV_SCALE, hr = CH.mia.sc / E.AV_SCALE;
    const off = v3(0.2, 0.8 * hc + 0.4 - 0.8 * hr, 0.38).applyAxisAngle(v3(0, 1, 0), ry);
    S('mia', p.clone().add(off), ry, { t: t + 1, ride: 1, calm: true, face: o.mf || 'sad', headX: -0.05 });
  };
  // Daniel hanging from Dad's right hand: Dad's arm aimed down and out, Daniel's right arm straight up; Daniel is moved so his
  // hand end sits just beside Dad's hand end (grip on the wrist, blocks side by side, not through)
  const hang = (t, o = {}) => {
    const b = SET.storm, p = b.at(o.u ?? 0.55), side = v3(b.dir.z, 0, -b.dir.x);   // side = the branch's right
    const ry = Math.atan2(side.x, side.z) + PI;                                         // Dad faces the side (looks over it)
    const dp = p.clone().addScaledVector(side, o.edge ?? 0.55);
    piggy(dp, ry, t, { dad: { act: [[0, 'crouch', { hold: 0.7 }]] }, df: o.df || 'worried', mf: 'sad' });
    SET.aim('dad', 'ArmR', o.ax ?? 0.35, 0, 0.1); SET.aim('dad', 'ArmL', 2.9, 0, -0.1);
    const hd = SET.hand('dad', 'ArmR');
    S('dan', v3(0, 0, 0), ry + PI, { t, face: o.nf || 'scared', calm: true });
    SET.aim('dan', 'ArmR', 3.05, 0, -0.08); SET.aim('dan', 'LegL', 0.15); SET.aim('dan', 'LegR', -0.1);
    const hn = SET.hand('dan', 'ArmR'), g = CH.dan.g;
    g.position.copy(hd).sub(hn).add(v3(0, 0.3, 0)).addScaledVector(side, 0.12);
    const hl = SET.hand('dad', 'ArmL'); SET.stormRope.position.set(hl.x, SET.stormRope.position.y, hl.z);
    if (!ST_LOG.done) { ST_LOG.done = 1; console.log('HANG dad feet', CH.dad.g.position.y.toFixed(2), 'dan feet', g.position.y.toFixed(2), 'dan side off', g.position.clone().sub(p).dot(side).toFixed(2), 'branch top', p.y, 'branch half w', 1.0); }
  };
  const ST_LOG = {};
  const crowd = ['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8', 'v9', 'v10', 'v11', 'v12', 'v13', 'v14', 'v15', 'v16'];
  const ringCrowd = (c, t, o = {}) => crowd.slice(0, o.n || 16).forEach((id, k) => {
    const a = k / (o.n || 16) * 2 * PI + 0.3, r = (o.r || 3.2) + (k % 3) * 1.1, p = v3(c.x + Math.sin(a) * r, c.y, c.z + Math.cos(a) * r);
    S(id, p, Math.atan2(c.x - p.x, c.z - p.z) + PI, { t: t + k, armsUp: o.up ?? 1, face: o.face || 'happy', calm: true });
    if (o.sil) SET.silhouette(id, o.sil); });
  const C = SET.MAP.Catch, c = (dx, dy, dz) => [C.x + dx, dy, C.z + dz];
  const views = {
    // ---- (a) the tree kit
    0: { look: 'tnight', P: [9, 64.2, 27], L: [0, 63.2, 15], fn: t => { S('dan', v3(-1.2, 62, 17.5), 0.3, { t, face: 'normal' }); piggy(v3(1.8, 62, 16.6), -0.2, t, { df: 'normal', mf: 'happy' }); } },
    1: { look: 'tnight', P: [-19, 57.2, 9.5], L: [-10, 63.5, -1], fn: t => S('dan', SET.walkBranch.at(0.45), PI / 2, { t, face: 'worried', lookAt: v3(0, 64, 0) }) },
    2: { look: 'tnight', P: [-58, 96, 96], L: [-4, 56, 0], fn: t => S('dan', M().HomePorch, PI, { t }) },
    3: { look: 'tnight', P: [16, 66.5, -4], L: [17, 64.6, 7.5], fn: t => { const br = SET.bridges.homeSchool; S('dan', br.at(0.5), Math.atan2(br.dir.x, br.dir.z), { t, face: 'worried' }); S('mia', br.at(0.43), Math.atan2(br.dir.x, br.dir.z), { t, face: 'scared' }); } },
    4: { look: 'tday', P: [-48, 84, 70], L: [6, 58, -8], fn: t => { S('dan', SET.bridges.homeSchool.at(0.3), 1.2, { t }); S('x1', M().School, PI, { t }); S('x2', M().Party, 0, { t, cheer: 1 }); S('x3', M().Shop, PI, { t }); } },
    5: { look: 'tstorm', P: null, L: null, fn: t => { SET.hang(t); SET.rain({ c: M().Storm.clone().setY(30), r: 16, h: 24, n: 1800, k: 1, wind: [0.25, 0.08] }); } },
    6: { look: 'tnight', P: null, L: null, fn: t => { const b = SET.crackBranch; b.snap(0.22); const p = b.at(0.5); S('dan', p, Math.atan2(-b.dir.x, -b.dir.z), { t, face: 'scared', scared: 0.6 }); } },
    // ---- (b) the fog
    7: { look: 'tstorm', P: null, L: null, fn: t => { SET.hang(t, { nf: 'f_c_terror' }); SET.hands(1); SET.rain({ c: M().Storm.clone().setY(30), r: 16, h: 24, n: 1200, k: 1, wind: [0.25, 0.08] }); } },
    8: { look: 'tnight', P: [-30, 118, 160], L: [0, 30, 0], fn: () => {} },
    9: { look: 'below', P: c(-6, 1.4, 22), L: c(2, 15, -6), fn: t => { ringCrowd(M().Catch, t, { up: 1, n: 12 }); S('dan', M().Catch, 0, { t, armsUp: 0.9, face: 'happy' }); } },
    10: { look: 'below', P: c(0, 2.6, 7.5), L: c(0, 3.2, 0), fn: t => { ringCrowd(M().Catch, t, { up: 1 }); S('dan', M().Catch, 0, { t, face: 'shock', lookAt: v3(C.x, 20, C.z) }); } },
    11: { look: 'below', P: c(26, 9, -22), L: c(0, 6, 4), fn: t => { ringCrowd(M().Catch, t, { up: 1 }); S('dan', M().Catch, PI, { t }); } },
    12: { look: 'tstorm', P: c(-1.5, 26.5, 3.5), L: c(0, 22, 0), fn: t => { S('dan', v3(C.x, 21.5, C.z), 0.4, { t, fall: 1, face: 'f_c_terror' }); } },
    13: { look: 'tnight', P: [-40, 35, 70], L: [0, 32, -60], fn: t => {} },
    // ---- (c) the bracelet
    14: { look: 'below', P: c(-1.2, 3.0, -3.6), L: c(0, 2.5, -0.4), fn: t => { S('mom', C.clone(), PI * 0.08, { t, face: 'happy', armsUp: 0 }); SET.aim('mom', 'ArmL', 1.35, 0, 0.05); SET.bracelet('mom'); } },
    15: { look: 'below', P: c(-0.9, 2.3, -4.0), L: c(-0.85, 2.0, 0), fn: t => { S('mom', C.clone(), -PI / 2, { t, face: 'f_c_cry_smile' }); S('dan', C.clone().add(v3(-1.7, 0, 0.0)), PI / 2, { t, face: 'f_c_tears' });
      SET.aim('mom', 'ArmL', 0.95, 0, -0.05); SET.aim('dan', 'ArmR', 0.95, 0, 0.05); SET.bracelet('mom'); } },
  };
  views[17] = { look: 'tnight', fill: 0.8, P: null, L: null, fn: t => { const r = SET.hang(t); if (!ST_LOG.d) { ST_LOG.d = 1; console.warn('HANG clear ' + r.clear.toFixed(3) + ' dan feet ' + r.dan.g.position.y.toFixed(2)); } } };
  views[18] = { look: 'tnight', P: null, L: null, fn: t => SET.hang(t) };
  views[20] = { look: 'tstorm', P: [24, 66, 44], L: [0, 58, 12], fn: t => { SET.homeFall(1.35); SET.rain({ c: v3(0, 50, 14), r: 22, h: 30, n: 2000, k: 1, wind: [0.25, 0.08] }); } };
  views[21] = { look: 'tnight', P: null, L: null, fn: t => { SET.hang(t, { nf: 'f_c_terror' }); SET.hands(1); } };
  // Dad's kneel options on the village floor (crouch clip held at 0.3 / 0.7 / 1.1, sit clip)
  views[16] = { look: 'below', P: c(0, 1.6, 9), L: c(0, 1.0, 0), fn: t => { [0.3, 0.7, 1.1].forEach((h, k) => S(['dad', 'x1', 'x2'][k], C.clone().add(v3(-3 + 3 * k, 0, 0)), 0, { t, act: [[0, 'crouch', { hold: h }]], face: 'worried' })); S('dan', C.clone().add(v3(5, 0, 0)), 0, { t, sit: true }); } };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, t) => { const f = v.L ? v3(...v.L) : M().Storm.clone(); look(v.look, f); v.fn(t); E.CUR.fill = v.fill ?? 0.6;
      E.warm.position.copy(f).add(v3(1.5, 2.5, 2.5)); E.warm.intensity = v.warm ?? 2.5; cam(); };
    if (v.P) T.SUB[i] = [{ tag: 'd', P: v.P, L: v.L, drift: 0 }];
  }
  // lenses that depend on the storm branch (built at boot)
  const st = SET.MAP.Storm, sd = SET.storm.dir, side = v3(-sd.z, 0, sd.x);   // = the hang side (SET.hang's 'right')
  const at = (a, b, c) => SET.storm.at(0.5).clone().addScaledVector(side, a).addScaledVector(sd, b).add(v3(0, c, 0));
  T.SUB[5] = [{ tag: 'd', P: at(5.5, -3.5, 1.5).toArray(), L: at(1.2, 0, 0.2).toArray(), drift: 0 }];
  const cb = SET.crackBranch, cp = cb.at(0.5), cs = v3(cb.dir.z, 0, -cb.dir.x);
  T.SUB[6] = [{ tag: 'd', P: cp.clone().addScaledVector(cs, 4.2).addScaledVector(cb.dir, 1.2).add(v3(0, 1.6, 0)).toArray(), L: cp.clone().addScaledVector(cb.dir, 0.6).add(v3(0, 0.8, 0)).toArray(), drift: 0 }];
  T.SUB[17] = [{ tag: 'd', P: at(2.2, -6.5, -0.4).toArray(), L: at(1.2, 0, -0.3).toArray(), drift: 0 }];   // along the branch side, level
  T.SUB[18] = [{ tag: 'd', P: at(3.6, 2.2, -2.2).toArray(), L: at(1.0, 0, -0.9).toArray(), drift: 0 }];     // from below, the fog under him
  views[19] = { look: 'tnight', P: null, L: null, fn: t => SET.hang(t) };
  T.SUB[19] = [{ tag: 'd', P: at(4.2, 0.6, 0.8).toArray(), L: at(0.9, 0.4, -0.5).toArray(), drift: 0 }];     // medium, from the hang side, level with the branch
  T.SUB[21] = [{ tag: 'd', P: at(-3, -9, 12).toArray(), L: at(3, 6, -14).toArray(), drift: 0 }];   // high over the branch: the sea of hands
  T.SUB[7] = [{ tag: 'd', P: at(-1.0, -4.5, 4.5).toArray(), L: at(3.5, 6, -10).toArray(), drift: 0 }];
  T.SUB[5] = [{ tag: 'd', P: at(6.5, -2.5, -3.2).toArray(), L: at(1.4, 0, 0.3).toArray(), drift: 0 }];   // low, under the branch: Daniel over the fog
}
