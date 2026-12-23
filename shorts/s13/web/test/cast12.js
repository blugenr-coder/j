// s12 CAST CHECK (cast part): the lineup and the pose sheet for web/story/cast12.js. Fixed lenses, replacing lines 0-42.
// Run: TEST=cast12 STILLS=<dir> SHOTS=0,1,2 FRAC=0.5 node src/render.js stills 540 960
//   0-3   lineup Daniel, Mia, Mom (bracelet), Dad, Dad tired: front, 3/4, side, back (the village, lantern light)
//   4-5   face close-ups (Daniel + Mia, Mom + Dad)   6-9 crowd lineups (v1-v38, x1-x8)   10 the new faces on Daniel / Dad / Mom / Mia
//   11-  the pose sheet (see the list below). Contact checks print 'CHK <view> ...' (console.warn) with the clash list.
export default function (E, T) {
  const { v3, PI, look, cam, S, SET, CH } = E;
  window.E12 = E;   // for the probe harness (page.evaluate)
  const C = () => SET.MAP.Catch, c = (dx, dy, dz) => [C().x + dx, dy, C().z + dz], cv = (dx, dy, dz) => v3(C().x + dx, dy, C().z + dz);
  const LOG = {}; const chk = (i, what, list) => { if (LOG[i + what]) return; LOG[i + what] = 1; console.warn(`CHK ${i} ${what}: ${list && list.length ? JSON.stringify(list) : 'clear'}`); };
  const four = (t, ry, o = {}) => {
    S('dan', cv(-2.55, 0, 0), ry, { t, face: o.df || 'normal', calm: true });
    S('mia', cv(-1.0, 0, 0), ry, { t, face: o.mf || 'happy', calm: true });
    S('mom', cv(0.45, 0, 0), ry, { t, face: o.mof || 'happy', calm: true }); SET.bracelet('mom');
    S('dad', cv(2.0, 0, 0), ry, { t, face: o.daf || 'normal', calm: true });
    if (!o.noTired) { S('x6', cv(3.6, 0, 0), ry, { t, face: 'tired', calm: true }); }
  };
  const V = {};
  V[0] = { look: 'below', P: c(0.4, 1.35, -6.2), L: c(0.4, 1.25, 0), fn: t => four(t, 0) };
  V[1] = { look: 'below', P: c(-3.6, 1.6, -5.0), L: c(0.4, 1.2, 0), fn: t => four(t, 0) };
  V[2] = { look: 'below', P: c(0.4, 1.35, -6.2), L: c(0.4, 1.25, 0), fn: t => four(t, -PI / 2, {}) };   // profiles (all face +X)
  V[3] = { look: 'below', P: c(0.4, 1.35, 6.2), L: c(0.4, 1.25, 0), fn: t => four(t, 0) };
  V[4] = { look: 'below', P: c(-1.8, 1.55, -2.7), L: c(-1.8, 1.4, 0), fn: t => four(t, 0, { df: 'normal', mf: 'happy' }) };
  V[5] = { look: 'below', P: c(1.2, 1.95, -2.9), L: c(1.2, 1.8, 0), fn: t => four(t, 0, { mof: 'happy', daf: 'tired' }) };
  // crowd lineups: 4 x 12
  const crowd = id => CH[id] ? id : null;
  const row = (ids, t, z) => { const h = Math.ceil(ids.length / 2); ids.forEach((id, k) => { const r = k < h ? 0 : 1, j = r ? k - h : k;
    if (crowd(id)) S(id, cv(-(h - 1) * 0.55 + j * 1.1 + r * 0.55, 0, z + r * 1.4), 0, { t: t + k, face: 'happy', nostance: true }); }); };
  const vs = n => Array.from({ length: n }, (_, k) => 'v' + (k + 1));
  V[6] = { look: 'below', P: c(0, 1.9, -8.2), L: c(0, 1.1, 0.7), fn: t => row(vs(38).slice(0, 12), t, 0) };
  V[7] = { look: 'below', P: c(0, 1.9, -8.2), L: c(0, 1.1, 0.7), fn: t => row(vs(38).slice(12, 24), t, 0) };
  V[8] = { look: 'below', P: c(0, 1.9, -8.2), L: c(0, 1.1, 0.7), fn: t => row(vs(38).slice(24, 38), t, 0) };
  V[9] = { look: 'tnight', P: null, fn: t => {} };   // set below (town deck)
  // faces sheet: Daniel's new faces in a row (close), shown in 10 / 11 by cycling over the shot
  const FN = ['tired', 'tired2', 'tears', 'cry_smile', 'gasp', 'worried_open', 'brave', 'call', 'terror', 'scream', 'f_c_tears', 'sleep'];
  V[10] = { look: 'below', P: c(0, 1.75, -3.4), L: c(0, 1.68, 0), fn: t => FN.slice(0, 6).forEach((f, k) => S(k % 2 ? 'dan' : 'dad', cv(-2.5 + k, 0, 0), 0, { t, face: f, calm: true })) };
  V[11] = { look: 'below', P: c(0, 1.75, -3.4), L: c(0, 1.68, 0), fn: t => FN.slice(6).forEach((f, k) => S(['dan', 'mia', 'mom', 'x2', 'v3', 'v9'][k], cv(-2.5 + k, 0, 0), 0, { t, face: f, calm: true })) };
  // ---- the pose sheet
  // 12 hands up (villagers + Daniel), front
  V[12] = { look: 'below', P: c(0, 1.6, -6.5), L: c(0, 1.8, 0), fn: t => { ['v1', 'v2', 'v3', 'v4', 'dan', 'v5', 'v6'].forEach((id, k) => SET.handsUp(id, cv(-3 + k, 0, 0), 0, t, { face: id === 'dan' ? 'happy' : 'call' }));
    chk(12, 'self', ['v1', 'v2', 'dan'].flatMap(id => SET.selfClash(id))); } };
  V[13] = { look: 'below', P: c(-5, 1.2, -1.5), L: c(0, 1.8, 0), fn: t => { ['v1', 'v2', 'v3', 'v4', 'dan', 'v5', 'v6'].forEach((id, k) => SET.handsUp(id, cv(-3 + k, 0, 0), 0, t, { face: id === 'dan' ? 'happy' : 'call' })); } };
  // 14 yell up (Daniel), 3/4 front
  V[14] = { look: 'below', P: c(-1.6, 1.3, -2.6), L: c(0, 1.6, 0), fn: t => { SET.yellUp('dan', C(), 0, t); chk(14, 'self', SET.selfClash('dan')); } };
  // 15 tumble (falling, arms up) in the open air below the fog
  V[15] = { look: 'below', P: c(0, 8, -4.5), L: c(0, 8.2, 0), fn: t => { SET.tumble('dan', cv(0, 8.5, 0), t); chk(15, 'self', SET.selfClash('dan')); } };
  // 16-18 the catch (Daniel), wide / close / low
  const catchers = ['v3', 'v4', 'v6', 'v8', 'v11', 'v14', 'v13', 'v15'];
  const doCatch = (t, lift = 1) => { const r = SET.catchBy('dan', C(), v3(1, 0, 0), catchers, t, { lift, check: true, face: 'shock' });
    ['v1', 'v2', 'v5', 'v7', 'v9', 'v10', 'v12', 'v16'].forEach((id, k) => { const a = PI + 0.55 + k / 7 * (2 * PI - 1.1), p = cv(Math.sin(a) * 3.4, 0, Math.cos(a) * 3.4); SET.handsUp(id, p, Math.atan2(p.x - C().x, p.z - C().z), t, { face: 'call' }); });
    return r; };
  V[16] = { look: 'below', P: c(-0.6, 4.3, -3.9), L: c(0, 1.7, 0), fn: t => { const r = doCatch(t); chk(16, 'catch y ' + r.y.toFixed(2), r.clash); } };
  V[17] = { look: 'below', P: c(-3.3, 3.1, -0.9), L: c(0, 1.9, 0), fn: t => doCatch(t) };
  V[18] = { look: 'below', P: c(-0.6, 1.5, -4.2), L: c(0, 3.2, 0), fn: t => doCatch(t, 0.35) };
  // 19-21 hugs: Mom + Daniel standing (front-side, side), Mom kneeling + Mia
  V[19] = { look: 'below', P: c(-2.4, 1.7, -1.6), L: c(0, 1.6, -0.3), fn: t => { const r = SET.hug('mom', 'dan', C(), 0, t, { check: true }); SET.bracelet('mom'); chk(19, 'hug', r.clash); } };
  V[20] = { look: 'below', P: c(-3.2, 1.5, -0.4), L: c(0, 1.5, -0.4), fn: t => { SET.hug('mom', 'dan', C(), 0, t); SET.bracelet('mom'); } };
  V[21] = { look: 'below', P: c(-2.4, 1.2, -1.8), L: c(0, 1.0, -0.3), fn: t => { const r = SET.hug('mom', 'mia', C(), 0, t, { kneel: true, check: true }); SET.bracelet('mom'); chk(21, 'hugMia', r.clash); } };
  // 22-24 piggyback idle: front 3/4, side, back
  const pig = (t, o = {}) => { S('dad', C(), 0, { t, face: o.f || 'worried', calm: true, carry: o.carry ?? 0 }); SET.ridePiggy('dad', 'mia', t, { face: 'sad' }); };
  V[22] = { look: 'below', P: c(-1.8, 1.8, -3.2), L: c(0, 1.6, 0), fn: t => { pig(t); chk(22, 'piggy', [...SET.clash('dad', 'mia'), ...SET.selfClash('mia'), ...SET.selfClash('dad')]); } };
  V[23] = { look: 'below', P: c(-3.6, 1.7, 0.2), L: c(0, 1.6, 0.2), fn: t => pig(t) };
  V[24] = { look: 'below', P: c(1.8, 2.0, 3.2), L: c(0, 1.6, 0), fn: t => pig(t) };
  // 25-26 Dad (Mia on his back) pulling Daniel by the hand, walking on the village floor; 3/4 + side
  const pull = t => { const A = cv(-6, 0, 0), B = cv(6, 0, 0), k = 0.5 + (t - 1) * 0.04; return SET.pullArm('dad', 'dan', A, B, k, t, { rider: 'mia', lf: 'worried', ff: 'scared', rf: 'sad' }); };
  V[25] = { look: 'below', P: c(3.2, 1.9, -3.4), L: c(0, 1.5, 0.3), fn: t => { pull(t); chk(25, 'pull', [...SET.clash('dad', 'dan'), ...SET.clash('dad', 'mia'), ...SET.clash('dan', 'mia'), ...SET.selfClash('dad'), ...SET.selfClash('dan')]); } };
  V[26] = { look: 'below', P: c(0.5, 1.6, -4.6), L: c(0.5, 1.4, 0.3), fn: t => pull(t) };
  // 27 Dad tired: standing, shaking, face cycling (front)
  V[27] = { look: 'below', P: c(0, 2.1, -2.3), L: c(0, 1.95, 0), fn: t => { S('dad', C(), 0, { t, face: SET.tiredFace(t), calm: true }); SET.tired('dad', 1, t); } };
  for (const [i, v] of Object.entries(V)) {
    T.SHOTS[i] = (u, t) => { const f = v.L ? v3(...v.L) : SET.MAP.Storm.clone(); look(v.look, f); v.fn(t); E.CUR.fill = v.fill ?? 0.7;
      E.warm.position.copy(f).add(v3(-1.5, 2.5, -3)); E.warm.intensity = v.warm ?? 2.5; cam(); };
    if (v.P) T.SUB[i] = [{ tag: 'd', P: v.P, L: v.L, drift: 0 }];
  }
  // ---- views that need the tree kit (built at boot)
  // 9 town extras on the home deck
  { const D = SET.MAP.HomePorch; const pts = [-5, -3.6, -2.2, -0.8, 0.8, 2.2, 3.6, 5].map(x => D.clone().add(v3(x, 0, 0.6)));
    T.SHOTS[9] = (u, t) => { look('tnight', D); ['x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7', 'x8'].forEach((id, k) => S(id, pts[k], 0, { t, face: 'happy' })); E.CUR.fill = 0.8; cam(); };
    T.SUB[9] = [{ tag: 'd', P: D.clone().add(v3(0, 1.5, -5.6)).toArray ? D.clone().add(v3(0, 1.4, 7.5)).toArray() : null, L: D.clone().add(v3(0, 1.2, 0.6)).toArray(), drift: 0 }];
    // characters face -Z at ry 0: the lens must be at -Z of them. Home porch: put them facing +Z (ry PI), lens at +Z
    T.SHOTS[9] = (u, t) => { look('tnight', D); ['x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7', 'x8'].forEach((id, k) => S(id, pts[k], PI, { t, face: 'happy' })); E.CUR.fill = 0.8; cam(); }; }
  // 28-29 climbing the storm ladder (Daniel; Dad with Mia), from the side and from behind-ish
  const lad = SET.ladderStorm, lp = lad.at(0.5);
  T.SHOTS[28] = (u, t) => { look('tstorm', lp); SET.climbOn('dan', lad, 0.35, t); SET.climbOn('dad', lad, 0.75, t, { rider: 'mia', riderFace: 'sad', face: 'worried' });
    chk(28, 'climb', [...SET.clash('dad', 'mia'), ...SET.selfClash('dad'), ...SET.selfClash('dan')]); E.CUR.fill = 0.8; cam(); };
  T.SUB[28] = [{ tag: 'd', P: lp.clone().add(v3(4.5, 0.5, 4.5)).toArray(), L: lp.clone().add(v3(0, -0.5, 0.3)).toArray(), drift: 0 }];
  T.SHOTS[29] = (u, t) => { look('tstorm', lp); SET.climbOn('dad', lad, 0.45, t, { rider: 'mia', riderFace: 'sad', face: 'worried' }); E.CUR.fill = 0.8; cam(); };
  T.SUB[29] = [{ tag: 'd', P: lp.clone().add(v3(-3.2, 0.6, 3.6)).toArray(), L: lp.clone().add(v3(0, -0.2, 0.3)).toArray(), drift: 0 }];
  // 30-31 walking the walk branch (Daniel ahead, Dad behind)
  const wb = SET.walkBranch, ws = v3(-wb.dir.z, 0, wb.dir.x);
  T.SHOTS[30] = (u, t) => { look('tnight', wb.at(0.4)); SET.walkOn('dan', wb.at(0.2), wb.at(0.7), 0.4 + 0.03 * t, t, { face: 'normal' }); SET.walkOn('dad', wb.at(0.05), wb.at(0.55), 0.4 + 0.03 * t, t, { face: 'worried' }); E.CUR.fill = 0.8; cam(); };
  T.SUB[30] = [{ tag: 'd', P: wb.at(0.55).addScaledVector(ws, 4).add(v3(0, 1.6, 0)).toArray(), L: wb.at(0.35).add(v3(0, 1.1, 0)).toArray(), drift: 0 }];
  // 31-33 slip + grab: k 0.35 (going), 1 (hanging, side), 1 (from below)
  const slipV = (i, k, P, L) => { T.SHOTS[i] = (u, t) => { look('tnight', wb.at(0.55)); const r = SET.slipGrab(k, t); chk(i, 'slip', [...SET.clash('dad', 'dan'), ...SET.selfClash('dad'), ...SET.selfClash('dan'),
    ...SET.clashWorld('dan', wb.g.children.filter(m => m.isMesh)), ...SET.clashWorld('dad', wb.g.children.filter(m => m.isMesh), { parts: ['ArmR', 'Head', 'Torso'] })]); E.CUR.fill = 0.8; cam(); };
    T.SUB[i] = [{ tag: 'd', P: P.toArray(), L: L.toArray(), drift: 0 }]; };
  slipV(31, 0.35, wb.at(0.62).addScaledVector(ws, 4.2).add(v3(0, 1.4, 0)), wb.at(0.55).add(v3(0, 0.6, 0)));
  slipV(32, 1, wb.at(0.68).addScaledVector(ws, 4.6).add(v3(0, -0.2, 0)), wb.at(0.58).addScaledVector(ws, 1.2).add(v3(0, -0.6, 0)));
  slipV(33, 1, wb.at(0.45).addScaledVector(ws, 3.0).add(v3(0, -2.2, 0)), wb.at(0.55).addScaledVector(ws, 0.8).add(v3(0, -0.2, 0)));
  // 34-35 cling under the crack branch (x2, a kid), front + side
  const cb = SET.storm, cs = v3(-cb.dir.z, 0, cb.dir.x);
  T.SHOTS[34] = (u, t) => { look('tnight', cb.at(0.7)); SET.cling('x2', cb, 0.7, t); chk(34, 'cling', [...SET.selfClash('x2'), ...SET.clashWorld('x2', cb.g.children.filter(m => m.isMesh))]); E.CUR.fill = 0.8; cam(); };
  T.SUB[34] = [{ tag: 'd', P: cb.at(0.7).addScaledVector(cs, 3.6).add(v3(0, -1.6, 0)).toArray(), L: cb.at(0.7).add(v3(0, -1.6, 0)).toArray(), drift: 0 }];
  T.SHOTS[35] = (u, t) => { look('tnight', cb.at(0.7)); SET.cling('x2', cb, 0.7, t); E.CUR.fill = 0.8; cam(); };
  T.SUB[35] = [{ tag: 'd', P: cb.at(0.95).addScaledVector(cs, 1.2).add(v3(0, -1.2, 0)).toArray(), L: cb.at(0.7).add(v3(0, -1.6, 0)).toArray(), drift: 0 }];
}
