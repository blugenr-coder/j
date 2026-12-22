// s12 "You Go, I Go" - ACT 3: lines 28-41 (the pull-back, he stands and looks, Mia copies, the squint, the slide, MOM!, the town
// turns, it sinks, the hug, next year, "Nobody."). Camera keys = docs/shotlist.md S38-S54 (web/test/sl12.js SUB[28..41]);
// staging = docs/STAGING.md #29-42 with the E.SET.C helpers (lake assets, lake R6 clips: idle / sit + explicit arm rotations).
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [28, 41], shots: { i: fn }, sub: { i: [sub-shots] } })
export default function act3(E) {
  const { v3, PI, S, look, SET, CH, THREE, clamp, ease, walk } = E, K = E.B;
  const C = () => SET.C, M = () => SET.MAP;
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' };   // near L
  const DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' };     // far L / long lens travel
  const DR = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };      // dread: near-still creep
  const A = () => E.T;                                     // absolute story time
  const k01 = (t0, t1) => clamp((A() - t0) / (t1 - t0));
  const lan = (i, x, y, z, k = 1.6) => SET.lantern(i, v3(x, y, z), k);
  const arm = (id, j, x, y = 0, z = 0) => { if (CH[id]) CH[id].P[j].quaternion.setFromEuler(new THREE.Euler(x, y, z)); };

  // ---------------------------------------------------------------- the boat at BP (fs_rowboat x1.8, bow +X)
  const bt0 = { p: v3(0, 0, -40), ry: 0, s: 1.8 };
  const boat = (roll = 0) => SET.boatAt(bt0.p, 0, roll);
  const seatMid = () => C().boatPt(bt0, -0.07, 0.30, 0), seatBack = () => C().boatPt(bt0, -1.2, 0.35, 0);
  const floorAt = (x, z) => C().boatPt(bt0, x, 0.05, z);
  const lap = id => { C().setRot(id, 'ArmR', 0.55, 0, -0.18); C().setRot(id, 'ArmL', 0.55, 0, 0.18); };
  const danSeated = (face = 'closed', o = {}) => { const c = C().sitOn('dan', seatMid(), PI / 2, { face, ...o }); lap('dan'); return c; };
  const miaSeated = (face = 'closed', o = {}) => { C().hairTail(true); const c = C().sitOn('mia', seatBack(), -PI / 2, { face, ...o }); lap('mia'); return c; };
  const lapLantern = () => { C().lantern('dan', SET.prop.lantern0, 0, { lap: true }); SET.prop.lantern0.visible = true; };
  // HUNT3: a raise held out FORWARD-up toward the eye (C.lantern's high pose swung the arm back over the head: from the front it read
  // as a hand scratching the head, from behind the arm covered the head); the prop then hangs in / sits in the fist (SET.hold).
  const raise = (id, ob, lift, o = {}) => { const c = C(), ry = CH[id].g.rotation.y, F = c.fwd(ry), Rt = c.right(ry), sh = c.shoulder(id, 'ArmR');
    const dLow = v3(0, -0.95, 0).addScaledVector(Rt, 0.3).addScaledVector(F, 0.12), dHigh = v3(0, o.up ?? 0.55, 0).addScaledVector(Rt, o.r ?? 0.32).addScaledVector(F, o.f ?? 0.8);
    c.reachTo(id, 'ArmR', sh.add(dLow.normalize().lerp(dHigh.normalize(), clamp(lift)).normalize()));
    if (ob) { SET.hold(ob, id, 'ArmR'); ob.visible = true; return v3(ob.position.x, ob.position.y + 0.25, ob.position.z); }
    return c.palm(id, 'ArmR'); };
  const armDown = (id, w = 1) => C().setRot(id, 'ArmL', 0.04, 0, 0.06, w);   // the free arm relaxed at the side (no arms-out while rising)
  const danLantern = (lift, k = 2.0) => { const lp = raise('dan', SET.prop.lantern0, lift); SET.lantern(0, lp, k); SET.pool(0, lp.x, lp.z, 4.5, 0.8); return lp; };
  const fillBoat = (k = 1.0) => lan(1, -2.2, 2.4, -38.2, k);   // camera-side warm fill on the faces in the boat
  const lake = (focus = v3(0, 1, -42)) => look('lakeNight', focus);
  const mon = o => SET.monster(o);
  // standing in the boat (STAGING #30-31): Daniel BP + (-0.2, 0.09, 0.25), Mia BP + (-1.3, 0.09, -0.35), 0.9 apart, in the hull
  const DSTAND = () => floorAt(-0.2 / 1.8, 0.25 / 1.8), MSTAND = () => floorAt(-1.3 / 1.8, -0.35 / 1.8);
  // rising they turn from their seats (Daniel faces the stern, Mia the bow) to face the eye (-Z, ry ~0)
  const danStand = (k, lift, o = {}) => { C().standUp('dan', seatMid(), DSTAND(), PI / 2 * (1 - k) - 0.05 * k, k, { face: k > 0.5 ? 'f_c_brave' : 'scared', ...o }); armDown('dan', ease(clamp(k * 1.5))); return danLantern(lift, 2.4); };
  const miaStand = (k, crayonUp, o = {}) => { C().hairTail(true);
    C().standUp('mia', seatBack(), MSTAND(), -PI / 2 * (1 - k) + 0.1 * k, k, { face: k > 0.5 ? 'f_c_brave' : 'scared', ...o });
    armDown('mia', ease(clamp(k * 1.5))); if (crayonUp) raise('mia', null, crayonUp, { up: 0.6, r: 0.25, f: 0.75 }); SET.hold(SET.prop.crayon2, 'mia', 'ArmR', 1.9, PI / 2); };
  // the shore row (backs to the lake = ry PI)
  const shoreXs = [-13.5, -11.4, -9.3, -7.2, -5.1, -3.0, 3.0, 5.1, 7.2, 9.3, 11.4, 13.5];
  const shoreP = k => v3(shoreXs[k], 0, -7.4 + (k % 2) * 0.5);
  const shoreRow = (face = 'closed') => shoreXs.forEach((x, k) => S('c' + k, shoreP(k), PI, { t: A() + k, calm: true, face }));
  const turnRow = (t0, face) => shoreXs.forEach((x, k) => C().turn('c' + k, shoreP(k), PI, 0, A(), t0 + ((k * 5) % 12) * 0.09, { face }));
  // the square (next year)
  const FAM = { dad: v3(-2.9, 0, 10.4), mom: v3(-1.0, 0, 10.6), dan: v3(0.9, 0, 10.6), mia: v3(3.0, 0, 10.6) };
  const MAYOR = v3(0, 0, 14.9), MHEAD = v3(0, 2.7, 14.9);
  const crowdSq = face => { for (let k = 0; k < 14; k++) { const r = k < 7 ? 0 : 1, x = -6.2 + (k % 7) * 2.05 + (r ? 1.0 : 0), z = r ? 6.0 : 8.2;
    S('c' + k, v3(x, 0, z), PI + ((k * 37) % 7 - 3) * 0.05, { t: A() + k, calm: true, face, lookAt: MHEAD }); } };
  const family = (faces, lookAt = MHEAD) => { for (const id of ['dad', 'mom', 'dan', 'mia']) S(id, FAM[id], PI, { t: A(), calm: true, face: faces[id], lookAt }); };
  const mayor = (o = {}) => S('mayor', MAYOR, 0, { t: A(), calm: true, face: o.face || 'normal', ...(o.pose || {}) });
  const square = (focus = v3(0, 1.5, 11)) => { look('lakeNight', focus); lan(0, 1.3, 2.8, 12.4, 1.6); lan(1, 0.4, 3.0, 13.0, 1.8); lan(2, -1.8, 2.8, 12.2, 1.4); };
  // the readable slip (SET.slipAt shows the word vertically mirrored: negate local Z, docs/shotlist.md section 6)
  const slipFix = (pos, target, word, s = 1.6) => { const o = SET.slipAt(pos, target, word, s); if (o) { o.scale.z = -s; o.updateMatrixWorld(true); } return o; };
  const slipUp = (word, target, k = 1) => { arm('mayor', 'ArmR', 0.6 + 0.9 * k, 0, -0.25); const hp = C().palm('mayor', 'ArmR');
    slipFix(v3(hp.x, hp.y + 0.12, hp.z - 0.08), target, word); };

  const st = {};
  // 28 (S38): the high pull-back: the boat beside the eye, the town's backs and lanterns on the far shore
  st[28] = () => { lake(v3(0, 1, -30)); boat(); danSeated('closed'); miaSeated('closed'); lapLantern();
    lan(0, -1.0, 2.0, -39.2, 1.6); SET.pool(0, 0, -40, 4.5, 0.8); mon({ rise: 1, jaws: 1, open: 0.3 }); shoreRow('closed'); };
  // 29 (S39): he stands up, lifts the lantern, looks right at it (jaws closed so the eye is clear)
  st[29] = () => { lake(v3(0.2, 2.6, -45)); boat(); const k = ease(k01(85.2, 85.7));
    danStand(k, 0.3 + 0.7 * ease(k01(86.0, 86.5)), { lookAt: A() > 86.6 ? v3(0.4, 2.0, -50.5) : undefined });
    miaSeated('scared'); fillBoat(0.8); mon({ rise: 1, jaws: 1, open: 0 }); };
  // 30 (S40): Mia stands up and copies him, crayon up like a lantern
  st[30] = () => { lake(v3(0.2, 2.6, -45)); boat(); danStand(1, 1); miaStand(ease(k01(88.5, 89.0)), ease(k01(89.0, 89.4))); fillBoat(0.8); mon({ rise: 1, jaws: 1, open: 0 }); };
  // 31 (S41): the eye stops, squints in their light (jaws down)
  st[31] = () => { lake(v3(0.4, 1.6, -50.5)); boat(); danStand(1, 1); miaStand(1, 1); mon({ rise: 1, jaws: 0, squint: ease(k01(91.2, 91.6)) }); lan(3, 0.4, 3.0, -44.0, 1.2); };
  // 32 (S42 + S43): it slides closer; the jaws open wider, the boat rocks (kids rock with it: boat-local spots)
  st[32] = () => { const t = A(); lake(v3(0.4, 1.4, -47));
    const roll = t > 94.0 ? 0.05 * Math.sin((t - 94) * 9) * Math.exp(-(t - 94) * 0.8) : 0; boat(roll);
    danStand(1, 1); miaStand(1, 1); fillBoat(0.6);
    mon({ rise: 1, jaws: 1, open: 0.6 + 0.4 * ease(k01(94.0, 94.5)), slide: ease(k01(92.6, 93.6)), squint: 0.4 }); };
  // 33 (S44): Mia screams MOM toward the shore, hands cupped at her mouth
  st[33] = () => { const t = A(); lake(v3(-1.4, 2, -40)); boat(); danStand(1, 1); C().hairTail(true);
    C().standUp('mia', seatBack(), MSTAND(), PI * 0.98, 1, { face: t > 95.3 ? 'f_c_scream' : 'scared' });
    if (t > 95.35) { const hc = C().headC('mia'); C().reachTo('mia', 'ArmR', hc.clone().add(v3(0.25, -0.05, 0.3))); C().reachTo('mia', 'ArmL', hc.clone().add(v3(-0.25, -0.05, 0.3))); }
    mon({ rise: 1, jaws: 1, open: 1, slide: 1 }); lan(2, -2.6, 2.6, -37.6, 1.6); };
  // 34-35 (S45-S47): Mom's lantern turns first, then Dad's, then the whole town's; every light on the eye
  const momP = v3(-0.3, 0.45, -13.8), dadP = v3(0.8, 0.45, -11.2);
  const lanternUp = (id, ob, k) => raise(id, ob, k, { up: 0.62, r: 0.6, f: 0.55 });   // HUNT3: forward-out, not back over the head
  st[34] = () => { const t = A(); look('lakeNight', v3(0, 1.6, -12)); boat();   // the boat is out on the lake with the kids (not moored) shoreRow('closed');
    C().turn('mom', momP, PI, 0, t, 97.85, { face: 'shock' }); SET.lantern(0, lanternUp('mom', SET.prop.lantern1, ease(k01(98.5, 99.0))), 2.2);
    S('dad', dadP, PI, { t, calm: true, face: 'closed' }); };
  st[35] = () => { const t = A();
    if (t >= 102.0) { lake(v3(0.4, 1.6, -46)); boat(); danStand(1, 1); miaStand(1, 1); SET.townLight(1); SET.lakeLanterns(1); fillBoat(0.6);
      mon({ rise: 1, jaws: 1, open: 0.6, slide: 1, squint: 1 }); return; }
    look('lakeNight', v3(0, 1.4, -20)); boat();
    S('mom', momP, 0, { t, calm: true, face: 'f_c_brave' }); SET.lantern(0, lanternUp('mom', SET.prop.lantern1, 1), 2.2);
    C().turn('dad', dadP, PI, 0, t, 99.95, { face: 'f_c_brave' }); SET.lantern(1, lanternUp('dad', SET.prop.lantern2, ease(k01(100.4, 100.8))), 1.8);
    turnRow(100.95, 'f_c_brave'); const k = ease(k01(101.0, 102.4)); SET.townLight(k); SET.lakeLanterns(k); };
  // 36 (S48): the eye blinks, sinks, never comes back; the water goes flat
  st[36] = () => { const t = A(); lake(v3(0.4, 1.0, -48)); boat(); SET.townLight(1); SET.lakeLanterns(1);
    const sk = ease(k01(104.1, 105.3)), joy = t > 105.0;
    danStand(1, 1, { face: joy ? 'happy' : 'shock' }); miaStand(1, 0.6, { face: joy ? 'happy' : 'shock' });
    mon({ rise: 1, jaws: 1, open: 0.3 * (1 - sk), slide: 1, blink: t > 103.45 && t < 103.62 ? 1 : 0, sink: sk });
    if (t > 104.1) SET.churn(0.4, -48.5, 104.1, 1.6, 3); };
  // HUNT3 re-stage of the hug (the profile hug read as a tangle of arms with every face buried, and the kids' arms ran through Mom's
  // legs): Mom faces the town side (+Z, the lens) on the dock with a kid on each side (Daniel on her right = screen left, Mia on her
  // left), the kids turned in toward her. Mom's arms go round the kids' shoulders BEHIND their backs; each kid's inner arm goes
  // round Mom's side to her back. All three faces read to the lens; the lake and its lanterns behind them. Dad behind Mom's left.
  const HUGP = v3(-0.05, 0.45, -12.2), HUGL = 0.9, HUGF = 0.14;
  const hug = (kid, ng, t) => { const c = C(), F = c.fwd(PI), Rt = c.right(PI), p = HUGP;   // Mom's forward (+Z) and right (-X)
    S('mom', p, PI, { t, calm: true, face: 'happy', headX: 0.08 });
    const kp = p.clone().addScaledVector(Rt, HUGL).addScaledVector(F, HUGF), mp = p.clone().addScaledVector(Rt, -HUGL).addScaledVector(F, HUGF);
    S(kid, kp, PI + 0.38, { t, calm: true, face: ng ? 'happy' : 'closed', headY: -0.3, headX: 0.02 });
    S('mia', mp, PI - 0.38, { t, calm: true, face: 'happy', headY: 0.3, headX: 0.04 });
    for (const [id, side, arm] of [[kid, 1, 'ArmR'], ['mia', -1, 'ArmL']]) {
      const k = CH[id].g.position, sh = c.shoulder(id, side > 0 ? 'ArmL' : 'ArmR');
      // Mom's arm: out and down round the kid's shoulders, the hand behind the kid's back (half an arm + half a torso behind)
      c.reachTo('mom', arm, v3(k.x + side * Rt.x * 0.05, sh.y - 0.45, k.z - 0.6));
      // the kid's inner arm: round Mom's side to her back at the waist (outside her torso)
      c.reachTo(id, side > 0 ? 'ArmL' : 'ArmR', v3(p.x + Rt.x * side * 0.5, p.y + c.sz.mom.hip + 0.2, p.z - 0.42));
      c.setRot(id, side > 0 ? 'ArmR' : 'ArmL', 0.06, 0, 0); } };
  // 37 (S49): the hug on the dock; Daniel's glasses fall onto the planks in front of him (camera side)
  st[37] = () => { const t = A(); look('lakeNight', v3(0, 1.5, -12.5)); SET.boatAt(M().boatDock, 0); SET.lakeLanterns(1);
    const ng = t > 107.1, kid = ng ? 'danNG' : 'dan';
    hug(kid, ng, t);
    S('dad', v3(0.55, 0.45, -13.05), PI - 0.15, { t, calm: true, face: 'happy', headX: 0.1 });
    if (ng) { const g = SET.prop.glasses, kk = ease(k01(107.1, 107.5)), hc = C().headC('danNG'), dp = CH.danNG.g.position, to = v3(dp.x + 0.12, 0.47, dp.z + 0.5);
      g.visible = true; g.position.set(hc.x + (to.x - hc.x) * kk, hc.y + (to.y - hc.y) * kk * kk, hc.z + 0.15 + (to.z - hc.z - 0.15) * kk);
      g.rotation.set(-PI / 2 * kk, PI, 0.5 * Math.sin(PI * kk)); g.updateMatrixWorld(true); }
    lan(0, 0.9, 2.5, -10.4, 1.7); lan(1, -1.3, 2.4, -10.6, 1.3); };
  // 38 (S50): next year: the mayor walks out to the table
  st[38] = () => { const t = A(); square(); crowdSq('happy'); family({ dan: 'happy', mia: 'grin', mom: 'happy', dad: 'happy' });
    SET.bowlFill(false); const u = clamp((t - 108.3) / 1.9); walk('mayor', v3(-4.5, 0, 15.6), v3(0, 0, 14.9), Math.min(u, 0.999), t, { speed: 1.6 }); SET.lakeLanterns(1);
    carryBowl(Math.atan2(-4.5, 0.7)); lan(3, 2.4, 2.8, 14.2, 1.8); };
  // the mayor carries the bowl at his chest: both forearms under its base (palms 0.62 apart, outside nothing), the bowl's base resting
  // just above his arms (arm thickness ~0.13 above the palm line) and 0.12 in front of the palms
  const carryBowl = ry => { const c = C(), b = SET.bowl; if (!b || !CH.mayor) return; const F = c.fwd(ry), R = c.right(ry);
    c.setRot('mayor', 'ArmR', 1.2, 0, 0.12); c.setRot('mayor', 'ArmL', 1.2, 0, -0.12);   // both forearms forward under the bowl
    const a = c.palm('mayor', 'ArmR'), d = c.palm('mayor', 'ArmL'), m = a.clone().add(d).multiplyScalar(0.5);
    b.position.copy(m).addScaledVector(F, 0.12); b.position.y = Math.max(a.y, d.y) + 0.12; b.rotation.set(0, ry, 0); b.updateMatrixWorld(true); };
  // 39 (S51 + S52): one slip in the bowl (NOBODY); "Purple crayon": Mia + Daniel grin
  st[39] = () => { square(); crowdSq('happy'); family({ dan: 'happy', mia: 'grin', mom: 'happy', dad: 'happy' }); mayor();
    SET.bowlFill(false); SET.slipText('Nobody'); const sl = SET.prop.slip; sl.visible = true; sl.scale.setScalar(1.0);
    sl.position.set(0.02, M().bowl.y + 0.16, 13.5); sl.rotation.set(0, 0.5 + PI, 0); sl.scale.z = -1; sl.updateMatrixWorld(true);
    // "Purple crayon.": Mia holds her crayon up at her chin for the lens (HUNT3: the crayon was nowhere in the shot)
    raise('mia', null, 1, { up: 0.45, r: 0.5, f: 0.75 }); SET.hold(SET.prop.crayon2, 'mia', 'ArmR', 1.9, -PI / 2); };
  // 40 (S53): the mayor unfolds it and reads it; the town holds its breath
  st[40] = () => { square(); crowdSq('f_c_gasp'); family({ dan: 'f_c_gasp', mia: 'grin', mom: 'f_c_gasp', dad: 'f_c_gasp' }); mayor(); SET.bowlFill(false);
    slipUp('Nobody', v3(0, 2.2, 20), ease(k01(114.0, 114.5))); };
  // 41 (S54): "Nobody." the slip to the lens; everyone grins
  st[41] = () => { const t = A(); square(); crowdSq('happy'); family({ dan: 'grin', mia: 'grin', mom: 'happy', dad: 'happy' }); mayor({ face: 'happy' }); SET.bowlFill(false);
    // after "Nobody." Daniel and Mia turn to each other and grin (profiles for the pull-out behind them)
    C().turn('dan', FAM.dan, PI, -PI / 2, t, 117.35, { face: 'grin' }); C().turn('mia', FAM.mia, PI, PI / 2, t, 117.5, { face: 'grin' });
    slipUp('Nobody', v3(0.3, 2.05, 11.2)); SET.lakeLanterns(1); };

  const shots = {};
  for (const [k, f] of Object.entries(st)) shots[+k] = (u, t) => { f(u, t); E.cam(); };

  // ---------------------------------------------------------------- the cut (docs/shotlist.md S38-S54; world coordinates, fov 85)
  const sub = {
    28: [{ tag: 'back', P: [-8.0, 5.5, -35.5], L: [0.3, 1.4, -44.5], dis: 0.18, drift: DR, ease: 'out',
      beats: [K.pullOut('before', 1.25, 6, { dur: 1.4, ease: 'inOut' }), K.whipTo('town', [0, 4.2, -12], { dur: 0.8, ease: 'inOut' })] }],
    29: [{ tag: 'hero', P: [-1.5, 1.35, -43.6], L: [-0.3, 2.0, -40.0], drift: D0,
      beats: [K.crane('stood', 8, { dur: 0.6 }), K.crashIn('looked', 0.5, { lead: -0.05 })] }],
    30: [{ tag: 'both', P: [-2.4, 1.8, -42.6], L: [-0.8, 1.9, -40.2], drift: D0, beats: [K.pullOut('stood', 1.4, 4, { dur: 0.6 }), K.orbit('too', -10, { dur: 0.7 })] }],
    31: [{ tag: 'squint', P: [0.4, 3.4, -42.0], L: [0.4, 1.6, -50.5], drift: DR, beats: [K.push('squinted', 0.8, 0.7, { ease: 'out' })] }],
    32: [
      { tag: 'slide', P: [6.0, 3.6, -33.6], L: [-0.2, 1.2, -44.2], drift: D0, beats: [K.push('closer', 0.8, 0.9)] },
      { at: 'the', tag: 'wider', P: [6.5, 2.2, -35.5], L: [-1.6, 1.5, -43.0], drift: D0, riser: 0.45, thump: 1.4, shakeAt: 'wider', beats: [K.push('opened', 0.85, 0.5)] },
    ],
    33: [{ tag: 'scream', P: [-1.7, 2.1, -33.6], L: [-1.4, 1.5, -40.0], drift: D0, beats: [K.crashIn('mom', 0.5, { lead: -0.05 })] }],
    34: [{ tag: 'mom', P: [2.2, 2.6, -18.6], L: [-0.2, 1.8, -13.6], drift: D0, beats: [K.push('lantern', 0.8, 0.7), K.crane("mom's", 6, { dur: 0.7 })] }],
    35: [
      { tag: 'town', P: [2.4, 2.6, -17.6], L: [0.3, 1.6, -11.6], dis: 0.15, drift: DF, beats: [K.pullOut('whole', 2.0, 10, { dur: 0.8 })] },   // HUNT3: closer on Dad's turn, the pull-out reveals the town
      { at: 'every', tag: 'lit', P: [-6.0, 3.2, -33.5], L: [0.4, 1.6, -48.0], drift: D0, beats: [K.push('light', 0.82, 0.7)] },
    ],
    36: [{ tag: 'sink', P: [1.6, 4.4, -31.0], L: [-0.2, 1.3, -44.0], drift: DR, beats: [K.crane('sank', -6, { dur: 0.8 }), K.push('never', 0.85, 0.9)] }],
    37: [{ tag: 'hug', P: [-0.05, 2.15, -8.7], L: [-0.05, 1.7, -12.2], drift: D0, ease: 'out', beats: [K.push('hard', 0.85, 0.6), K.crane('glasses', -10, { dur: 0.6 })] }],
    38: [{ tag: 'next', P: [3.8, 2.3, 12.4], L: [-1.2, 1.7, 15.2], dis: 0.18, drift: DF, ease: 'out', beats: [K.push('bowl', 0.82, 0.7)] }],
    39: [
      { tag: 'one', P: [0.3, 3.0, 12.6], L: [0, 1.0, 13.5], drift: D0, beats: [K.push('slip', 0.82, 0.6)] },
      { at: 'purple', tag: 'grin', P: [2.0, 2.1, 13.9], L: [1.95, 1.6, 10.6], drift: D0, beats: [K.orbit('crayon', 12, { dur: 0.7 })] },
    ],
    40: [{ tag: 'unfold', P: [1.6, 2.1, 11.6], L: [0, 2.2, 14.9], drift: D0, beats: [{ at: 'whole', P: [2.9, 2.6, 15.9], lookTo: [0.4, 1.7, 9.8], dur: 0.85, ease: 'inOut', lead: -0.05 }, K.push('breath', 0.85, 0.6)] }],
    41: [{ tag: 'nobody', P: [-0.05, 2.9, 10.0], L: [0, 1.9, 14.4], drift: D0, thump: 1.3,
      beats: [K.crashIn('nobody', 0.55, { lead: -0.04 }), K.pullOut(0.75, 1.2, -4, { dur: 0.7 })] }],
  };
  return { lines: [28, 41], shots, sub };
}
