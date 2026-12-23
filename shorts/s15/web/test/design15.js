// s15 DESIGN PROOF (docs/ASSETS.md, docs/STAGING.md): fixed lenses on the design r1 blockouts, replacing the shots of lines 0-11.
// Run: TEST=design15 STILLS=<dir> SHOTS=0,1,2,3,4,5,6,7,8,9 FRAC=0.5 node src/render.js stills 540 960
//  (a) 0-3  THE RAIN on the street at night: 0 drizzle, 1 storm, 2 storm + a lightning flash, 3 the hat spot: puddle ripples +
//           splashes, low lens (storm)
//  (b) 4-6  THE AGE STAGES + THE AGING EFFECT: 4 the lineup (Daniel 12 / 17 / 22, Mia 17 / 18 / 22, Mom), 5 face to face at 22
//           (same height) vs 12 / 17, 6 the drop hits Mia's arm: the shimmer + the pulse (17 -> 18)
//           10, 11 the same hit 0.16 s / 0.34 s in (the ring opens, fades), 12 a close look at Daniel 22's extras
//  (c) 7-9  THE WINDOW: 7 drizzle drops running down the bedroom window, 8 storm ("thousands of drops"), 9 storm + lightning
export default function (E, T) {
  const { v3, PI, look, cam, S, SET, CH } = E;
  const M = SET.MAP, HZ = SET.HZ, R = SET.rain15;
  // clones for the lineup (design only): Daniel 17 / 22, Mia 18 / 22
  for (const [id, av, o] of [['danB', 'av2_daniel', { glasses: true }], ['danC', 'av2_daniel', { glasses: true }], ['miaB', 'av_crowd_22', {}], ['miaC', 'av_crowd_22', {}]])
    if (!CH[id]) E.makeChar(id, { av, ...o });
  if (E.Q.get('maplog')) console.warn('MAP15 ' + JSON.stringify(Object.fromEntries(Object.entries(M).map(([k, v]) => [k, v && v.isVector3 ? v.toArray().map(x => +x.toFixed(2)) : v && v.p ? { p: v.p.toArray().map(x => +x.toFixed(2)), ry: +(v.ry || 0).toFixed(2) } : Array.isArray(v) ? v.length : typeof v]))) + ' HZ ' + HZ + ' houses ' + JSON.stringify(SET.townHouses.map(h => [h.name, h.side, +h.z.toFixed(1), +h.wid.toFixed(1)])));
  const toCam = (p, c) => E.face2(p, c) + PI;      // rotY 0 faces -Z: this turns the face toward c
  const views = {
    // ---- (a) the rain on the street (east arcade by the home, Daniel + Mia under it)
    0: { look: 'rnight', P: [2.4, 1.6, HZ + 6.4], L: [6.2, 1.5, HZ + 1.4], fn: t => { pair(t); R.draw({ k: 'drizzle' }); } },
    1: { look: 'rnight', P: [2.4, 1.6, HZ + 6.4], L: [6.2, 1.5, HZ + 1.4], fn: t => { pair(t, 'scared'); R.draw({ k: 'storm' }); } },
    2: { look: 'rnight', P: [-2.0, 2.4, HZ + 13], L: [1.5, 2.2, HZ - 6], fn: t => { pair(t, 'scared'); R.draw({ k: 'storm' }); R.lightning(0.03, { az: 0.25, seed: 1 }); } },
    3: { look: 'rnight', P: [0.8, 0.75, -8.6], L: [-1.0, 0.1, -12.6], fn: t => { R.draw({ k: 'storm' }); } },
    // ---- (b) the age stages (on the open street, day-ish grey look so the sizes read; no rain)
    4: { look: 'rgrey', P: [0, 1.45, 3.4], L: [0, 1.3, -4], fn: t => lineup(t) },
    5: { look: 'rgrey', P: [-0.3, 1.35, 3.0], L: [-0.3, 1.3, -4.2], fn: t => facePairs(t) },
    6: { look: 'rnight', P: [3.5, 1.9, HZ + 3.9], L: [5.9, 1.75, HZ + 0.7], fn: t => hit(t, 0.04) },
    10: { look: 'rnight', P: [3.5, 1.9, HZ + 3.9], L: [5.9, 1.75, HZ + 0.7], fn: t => hit(t, 0.16) },
    11: { look: 'rnight', P: [3.5, 1.9, HZ + 3.9], L: [5.9, 1.75, HZ + 0.7], fn: t => hit(t, 0.34) },
    12: { look: 'rgrey', P: [1.6, 1.9, -1.9], L: [1.35, 1.75, -4.2], fn: t => facePairs(t) },
    // ---- the layout: the street from above (the home east, the shelter west, the arcades), the run lens (home path -> shelter door)
    13: { look: 'rnight', P: [-4.5, 10.5, HZ + 17], L: [1.0, 0.5, HZ - 3], fn: t => R.draw({ k: 'storm' }) },
    14: { look: 'rnight', P: [7.4, 1.8, HZ + 1.6], L: [-6.8, 1.3, HZ - 0.2], fn: t => R.draw({ k: 'storm' }) },
    // ---- (c) the bedroom window from inside
    7: { look: 'rhome', P: null, L: null, fn: t => win(t, 'drizzle') },
    8: { look: 'rhome', P: null, L: null, fn: t => win(t, 'storm') },
    9: { look: 'rhome', P: null, L: null, fn: t => win(t, 'storm', 0.04) },
  };
  // design-only height guides behind the lineup: thin bars at 1.95 (Daniel 12), 2.22 (Mia 17) and 2.46 (both 22)
  const GU = [1.95, 2.22, 2.46].map((h, i) => { const m = new E.THREE.Mesh(new E.THREE.BoxGeometry(9, 0.025, 0.02), new E.THREE.MeshBasicMaterial({ color: [0x4aa8ff, 0x6ad86a, 0xffd040][i] })); m.visible = false; m.userData.h = h; E.world.add(m); return m; });
  const guides = z => GU.forEach(m => { m.visible = true; m.position.set(0, m.userData.h, z); });
  // Daniel + Mia under the east arcade, Mia in front of him (the street side), both looking out at the rain
  const pair = (t, f = 'worried') => { const c = v3(2.4, 0, HZ + 6.4);
    const pd = v3(6.75, 0, HZ + 2.7), pm = v3(5.8, 0, HZ + 1.8);
    S('dan', pd, toCam(pd, c) + 0.5, { t, face: f, calm: true }); S('mia', pm, toCam(pm, c) + 0.35, { t: t + 1, face: 'worried', calm: true }); };
  const lineup = t => { const z = -4, c = v3(0, 1.5, 3.4);
    const list = [['dan', 12], ['mia', 17], ['miaB', 18], ['miaC', 22], ['danC', 22], ['mom', 0]];
    guides(z - 0.6);
    list.forEach(([id, a], k) => { const p = v3((k - 2.5) * 1.3, 0, z); S(id, p, toCam(p, c), { t: t + k, face: id === 'mom' ? 'happy' : 'normal', calm: true }); if (a) SET.age15(id, a); }); };
  const facePairs = t => { const z = -4;
    // left pair: 12 / 17 (now), right pair: 22 / 22 (the end: "exactly the same height"); they face each other along x
    const a = v3(-2.4, 0, z - 0.5), b = v3(-1.45, 0, z - 0.5), c = v3(0.9, 0, z), d = v3(1.85, 0, z);
    S('dan', a, -PI / 2, { t, face: 'normal', calm: true }); SET.age15('dan', 12);
    S('mia', b, PI / 2, { t: t + 1, face: 'normal', calm: true }); SET.age15('mia', 17);
    S('danC', c, -PI / 2, { t: t + 2, face: 'happy', calm: true }); SET.age15('danC', 22);
    S('miaC', d, PI / 2, { t: t + 3, face: 'happy', calm: true }); SET.age15('miaC', 22); };
  // line 17-18: the fat drop hits Mia's arm (she is over Daniel; here standing for the effect): the shimmer + the pulse, 0.12 s in
  const hit = (t, dt = 0.12) => { const pm = v3(6.0, 0, HZ + 0.6), c = v3(3.5, 2, HZ + 3.9);
    S('mia', pm, toCam(pm, c) - 0.5, { t, face: 'shock', calm: true }); SET.age15('mia', dt < 0 ? 17 : 18, { hit: dt });
    const hp = SET.hand('mia', 'ArmR'); const p = hp.clone().lerp(CH.mia.P.ArmR.getWorldPosition(v3(0, 0, 0)), 0.45);
    SET.shimmer15(p, dt, { s: 1.1 });
    const pd = v3(6.9, 0, HZ + 2.0); S('dan', pd, toCam(pd, c) + 0.3, { t: t + 1, face: 'shock', calm: true });
    R.draw({ k: 'drizzle' }); };
  // the bedroom window (MAP.BedroomWindow: the west wall, local x -11): the pane + the lens inside the room looking out
  let pane = null;
  const win = (t, k, light) => { if (!pane) pane = R.glass({ c: WIN.c, n: v3(-1, 0, 0), w: WIN.w, h: WIN.h, seed: 3 });
    pane.set(k); R.draw({ k }); if (light !== undefined) R.lightning(light, { az: -0.2, seed: 2 }); };
  const WIN = { c: v3(M.BedroomWindow.x - 0.04, 2.25, M.BedroomWindow.z), w: 1.9, h: 1.9 };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, t) => { GU.forEach(m => m.visible = false); const f = v.L ? v3(...v.L) : WIN.c.clone(); look(v.look, f); v.fn(t); cam(); };
    if (v.P) T.SUB[i] = [{ tag: 'd', P: v.P, L: v.L, drift: 0 }];
  }
  for (const i of [7, 8, 9]) T.SUB[i] = [{ tag: 'd', P: [WIN.c.x + 1.6, 1.85, WIN.c.z + 0.5], L: [WIN.c.x, 2.0, WIN.c.z], drift: 0 }];
}
