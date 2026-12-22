// s12 "You Go, I Go" - ACT 2: engine lines 14-27 (SCRIPT #15-#28): "She ran off crying." -> "Eyes shut. Shaking."
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [14, 27], shots: { i: fn }, sub: { i: [sub-shots] } })
//
// THE CUT = docs/shotlist.md S20-S37 (camera keys copied from web/test/sl12.js SUB[14..27]); staging = docs/STAGING.md with the
// E.SET.C pose helpers (lake #1 avatars, lake R6 clips, lake sets). 18 sub-shots over 14 lines, cuts on sentence starts:
//   14a S20  Mia runs off crying into the dark street (wide, whipTo after her)  14b S21 @"Mom" (dis) Mom tells Dad, orbit
//   15  S22  the dock: the mayor gives Daniel the lantern ("lantern") and the oar ("oar"); push, crane
//   16a S23  Mom whispers "Sit still" (two-shot, push)                          16b S24 @"Close" reverse OTS onto Daniel, push
//   17  S25  from the water: the shore turns its back, Mom last (snap pull-out on "turned")
//   18  S26  (dis) rowing out, lantern low on the floorboards (orbit, push)
//   19  S27  the crayon rolls to his shoe (whipTo the shoe on "hit")
//   20  S28  "A purple crayon." at his shoe in the lantern pool (dread push)
//   21a S29  he lifts the lantern (crane)                                       21b S30 @"Under" POV: Mia under the back seat, CRASH-IN "Mia"
//   22  S31  "You go, I go" two-shot, Mia on the back seat, crayon up on "I copy you"
//   23  S32  the water bubbles (wide)
//   24  S33  the eye rises: CRASH-IN "eye", snap PULL-OUT "big", crane "rose"
//   25  S34  the jaws slide open (wide profile)
//   26  S35  Daniel shuts his eyes, lantern in his lap (pushes on "sat", "closed")
//   27a S36  he peeks (whip onto Mia)                                           27b S37 @"She" Mia exactly like him, shaking
// Crash-ins here: Mia (S30), eye (S33) + their snap pull-outs. Dissolves: S21, S26. No shake here (S43 is act 3's).
// Every night shot: a warm SET.lantern within ~2 u of the faces on the camera side.
export default function act2(E) {
  const { v3, PI, S, look, SET, CH, clamp, ease, B: K } = E, C = SET.C, M = SET.MAP;
  const cam = () => E.cam();
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' };   // near L
  const DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' };     // far L
  const DR = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };      // dread creep
  const A = () => E.T;
  const k01 = (t0, t1) => clamp((A() - t0) / (t1 - t0));
  const lan = (i, x, y, z, k = 1.6) => SET.lantern(i, v3(x, y, z), k);

  // ------------------------------------------------------------------ the square (line 14)
  const crowdSq = (face = 'worried', lookAt) => { for (let k = 0; k < 14; k++) { const r = k < 7 ? 0 : 1, x = -6.2 + (k % 7) * 2.05 + (r ? 1.0 : 0), z = r ? 6.0 : 8.2;
    S('c' + k, v3(x, 0, z), PI + ((k * 37) % 7 - 3) * 0.05, { t: A() + k, calm: true, face, lookAt }); } };
  // ------------------------------------------------------------------ the dock + the shore row
  const shoreXs = [-13.5, -11.4, -9.3, -7.2, -5.1, -3.0, 3.0, 5.1, 7.2, 9.3, 11.4, 13.5];
  const shoreP = k => v3(shoreXs[k], 0, -7.4 + (k % 2) * 0.5);
  const dockBoat = () => SET.boatAt(M.boatDock, 0);
  // ------------------------------------------------------------------ the boat at BP
  const BT = (p = v3(0, 0, -40), ry = 0) => ({ p, ry, s: 1.8 });
  const bt0 = BT();
  const seatMid = (b = bt0) => C.boatPt(b, -0.07, 0.30, 0), seatBack = (b = bt0) => C.boatPt(b, -1.2, 0.35, 0);
  const floorAt = (b, x, z) => C.boatPt(b, x, 0.05, z);
  const boat = (b = bt0) => SET.boatAt(b.p, b.ry);
  const lake = (focus = v3(0, 1, -42)) => look('lakeNight', focus);
  const lap = id => { C.setRot(id, 'ArmR', 0.55, 0, -0.18); C.setRot(id, 'ArmL', 0.55, 0, 0.18); };
  const danSeated = (face = 'worried', o = {}) => { const c = C.sitOn('dan', seatMid(), PI / 2, { face, ...o }); lap('dan'); return c; };
  const miaSeated = (face = 'worried', o = {}) => { C.hairTail(true); const c = C.sitOn('mia', seatBack(), -PI / 2, { face, ...o }); lap('mia'); return c; };
  // the lantern on the floorboards beside his right foot (lit, its pool on the water)
  const lanternFloor = (b = bt0, side = -1) => { const L = SET.prop.lantern0; L.visible = true; L.quaternion.identity(); L.position.copy(floorAt(b, -0.55 / 1.8, side * 0.65 / 1.8));   // seated at BP: beside his right shin (side -1; the crayon comes from the other side); rowing (turned to the oar): side +1 L.updateMatrixWorld(true);
    const p = L.position; lan(0, p.x, p.y + 0.6, p.z, 2.0); SET.pool(0, p.x, p.z, 4.5, 0.8); };
  const lanternLap = (k = 1.7) => { const lp = C.lantern('dan', SET.prop.lantern0, 0, { lap: true }); SET.prop.lantern0.visible = true; SET.lantern(0, lp, k); SET.pool(0, lp.x, lp.z, 4.5, 0.8); return lp; };
  const danLantern = (lift, k = 2.0) => { const lp = C.lantern('dan', SET.prop.lantern0, lift); SET.prop.lantern0.visible = true; SET.lantern(0, lp, k); SET.pool(0, lp.x, lp.z, 4.5, 0.8); return lp; };
  const fillBoat = (k = 1.2) => lan(1, -2.2, 2.4, -38.2, k);
  // the crayon lying on the floorboards, long axis along the boat (its local Z -> world X), rolling across the boat about that axis
  // (radius 0.042: spin = distance / 0.042, no sliding); x, z boat-local. Its path (z 0.53 -> 0.19 at x -0.48) runs between Mia's
  // head (ends at world x -1.09) and his shoes (x -0.72): it comes to rest against the side of his left shoe.
  const crayonAt = (x, z, spin = 0) => { const c = SET.prop.crayon; c.visible = true; c.position.copy(floorAt(bt0, x, z)); c.position.y += 0.045; c.rotation.set(0, PI / 2, spin, 'YXZ'); c.updateMatrixWorld(true); };
  const CRX = -0.478, CRZ0 = 0.53, CRZ1 = 0.19, CRSPIN = (CRZ0 - CRZ1) * 1.8 / 0.042;
  const mon = o => SET.monster(o);
  const EYE = v3(0.4, 2.0, -50.5);

  const st = {};
  // 14 S20: Mia runs off crying into the dark street; Mom reaches after her; then S21 Mom tells Dad she'd hide at home
  st[14] = () => { const t = A();
    if (t < 42.72) { look('lakeNight', v3(-2, 1, 3)); C.run('mia', v3(1.6, 0, 6.0), v3(-2.5, 0, -4.5), clamp((t - 41.3) / 2.0), t, { face: 'cry' });   // out between the two lamps (+-5.3, -0.5) toward the dark street
      S('mom', v3(1.3, 0, 7.8), 1.02, { t, calm: true, face: 'worried', reach: 0.6 });   // reaching after her
      S('dan', v3(3.0, 0, 8.6), 1.0, { t, calm: true, face: 'scared' });
      lan(0, 0.2, 2.8, 2.0, 1.6); lan(1, -1.6, 2.6, -1.6, 1.2); lan(2, 1.2, 2.8, 5.4, 1.6); return; }
    look('lakeNight', v3(-1.5, 1.5, 9.6)); crowdSq('worried');
    S('mom', v3(-0.3, 0, 9.7), PI - 0.93, { t, calm: true, face: 'worried', lookAt: v3(-1.9, 2.6, 11.4) });
    S('dad', v3(-2.6, 0, 9.7), -PI + 0.93, { t, calm: true, face: 'f_c_terror', lookAt: v3(-0.9, 2.3, 11.4) }); lan(3, -1.4, 2.9, 11.8, 1.6); lan(4, -3.2, 2.6, 8.6, 0.8); };
  // 15 S22: the dock: the mayor at the dock end (the boat behind him) hands Daniel, come from the town, the lantern, then the oar.
  //   Both cheated toward the lens (+X, the water side). The lantern goes from the mayor's left hand (camera side) to Daniel's right
  //   (camera side) on "lantern"; the oar stands upright on the planks in the mayor's right hand, then in Daniel's left on "oar".
  // HUNT2: a real hand-to-hand handoff (no prop jumps). They stand 1.6 apart facing each other, cheated toward the lens (+X).
  //   Lantern: the mayor's left hand (camera side) holds it out to HL, Daniel's right hand comes up to the same handle, it changes
  //   hands on "lantern" (45.72) and he lowers it to his side. Oar: planted upright at OP between them on the far side, the mayor's
  //   right hand on the shaft; Daniel's left hand closes on it just above his, it changes hands on "oar" (46.17), he draws it in.
  const DAN15 = v3(0.05, 0.45, -12.55), MAY15 = v3(-0.25, 0.45, -13.45), RYD15 = -0.02, RYM15 = -PI + 0.68;
  // hand (not joint pivot) onto a world point: the R6 hand hangs 0.5 stud outboard of the joint axis, so iterate the aim
  const hand = (id, arm, p) => { const aim = p.clone(); for (let i = 0; i < 4; i++) { C.reachTo(id, arm, aim); aim.add(p.clone().sub(C.palm(id, arm))); } C.reachTo(id, arm, aim); return C.palm(id, arm); };
  // the hand onto a vertical line (x, z) (a planted oar's shaft): the height that the arm can actually reach
  const handOnShaft = (id, arm, x, z, y0, y1) => { let best = null, be = 9; for (let y = y0; y <= y1 + 1e-6; y += 0.04) { const h = hand(id, arm, v3(x, y, z)), e = Math.hypot(h.x - x, h.z - z); if (e < be) { be = e; best = y; } } return hand(id, arm, v3(x, best, z)); };
  // a hand down-out beside the body (side +1 = right arm), the prop upright under the palm with its foot on the planks
  const armOut = (id, arm, side, fwdK = 0.25, o = {}) => { const ch = CH[id], ry = ch.g.rotation.y, F = C.fwd(ry), R = C.right(ry), sh = C.shoulder(id, arm);
    C.reachTo(id, arm, sh.clone().addScaledVector(R, side * (o.out ?? 0.42)).addScaledVector(F, fwdK).add(v3(0, -1, 0))); };
  const oarAt = (x, z, floorY) => { const o = SET.prop.oar; o.visible = true; o.scale.setScalar(C.OAR_S); o.quaternion.identity(); o.position.set(x, floorY + 0.03, z); o.updateMatrixWorld(true); return o; };
  st[15] = () => { const t = A(); look('lakeNight', v3(0, 1.4, -12.5)); dockBoat();
    const got = t >= 45.72, gotOar = t >= 46.17;
    S('dan', DAN15, RYD15, { t, calm: true, face: 'scared', headY: -0.2, headX: gotOar ? 0.2 : -0.05 });
    S('mayor', MAY15, RYM15, { t, calm: true, face: 'sad', headY: 0.2, headX: 0.2 });
    // idle arms (the R6 idle clip) saved: an arm with nothing to do stays exactly as the clip has it
    C.addRot('mayor', 'Torso', -0.16 * (got ? 1 - ease(k01(45.72, 46.2)) : ease(k01(44.85, 45.4))));   // he leans in to give it
    const Q = {}; for (const [id, k] of [['mayor', 'ArmL'], ['mayor', 'ArmR'], ['dan', 'ArmR'], ['dan', 'ArmL']]) Q[id + k] = CH[id].P[k].quaternion.clone();
    const idle = (id, k) => { CH[id].P[k].quaternion.copy(Q[id + k]); CH[id].g.updateMatrixWorld(true); return C.palm(id, k); };
    const blend = (id, k, p, w) => { const p0 = idle(id, k); if (w > 0) hand(id, k, p0.lerp(p, w)); };
    if (!got) { const sh = C.shoulder('mayor', 'ArmL'); C.reachTo('mayor', 'ArmL', sh.add(v3(0, -0.95, 0).addScaledVector(C.right(RYM15), -0.3).addScaledVector(C.fwd(RYM15), 0.12)));
      Q.mayorArmL.copy(CH.mayor.P.ArmL.quaternion); }   // his lantern hand: low at the side, the lantern clear of his leg
    // where the lantern changes hands: the mayor's left hand held out toward Daniel's right shoulder (lands at arm's length)
    const shM = C.shoulder('mayor', 'ArmL'), shD = C.shoulder('dan', 'ArmR');
    const HL = hand('mayor', 'ArmL', shM.clone().lerp(shD, 0.7).add(v3(0, -0.3, 0)));
    blend('mayor', 'ArmL', HL, got ? 1 - ease(k01(45.72, 46.1)) : ease(k01(44.85, 45.4)));
    C.lantern('dan', null, 0); Q.danArmR.copy(CH.dan.P.ArmR.quaternion);   // his lantern hand: low at the side, clear of the leg
    blend('dan', 'ArmR', HL, got ? 1 - ease(k01(45.72, 46.15)) : ease(k01(45.3, 45.68)));
    SET.hold(SET.prop.lantern0, got ? 'dan' : 'mayor', got ? 'ArmR' : 'ArmL');
    // the oar: planted upright in the mayor's right hand (held forward toward Daniel); Daniel's left hand closes on the shaft below
    //   his; on "oar" it changes hands and comes in to Daniel's left side (his idle hand)
    const shMR = C.shoulder('mayor', 'ArmR'), shDL = C.shoulder('dan', 'ArmL');
    const OPh = hand('mayor', 'ArmR', shMR.clone().lerp(shDL, 0.35).addScaledVector(C.right(RYM15), 0.55).add(v3(0, -0.4, 0)));
    const dL = C.shoulder('dan', 'ArmL').addScaledVector(C.fwd(RYD15), 0.3).addScaledVector(C.right(RYD15), 0.12).add(v3(0, -0.45, 0));   // in front of his left shoulder, in view
    const kO = gotOar ? ease(k01(46.17, 46.6)) : 0, ox = OPh.x + (dL.x - OPh.x) * kO, oz = OPh.z + (dL.z - OPh.z) * kO;
    blend('mayor', 'ArmR', OPh, gotOar ? 1 - ease(k01(46.17, 46.5)) : 1);
    const kDO = gotOar ? 1 : ease(k01(45.9, 46.15));
    if (kDO > 0) { const onS = handOnShaft('dan', 'ArmL', ox, oz, 0.95, OPh.y - 0.3); blend('dan', 'ArmL', onS, kDO); }
    oarAt(ox, oz, 0.45);
    lan(0, 1.6, 2.5, -12.4, 1.8); lan(1, -0.8, 2.6, -10.4, 0.8); };
  // 16 S23 / S24: Mom (town side) leans down to Daniel (lake end) and whispers the rule; both cheated toward the water side
  const MOM16 = v3(-0.3, 0.45, -11.2), DAN16 = v3(0.25, 0.45, -12.65);   // HUNT2: 1.45 apart, both cheated 0.9 rad to the lens (faces 3/4)
  st[16] = () => { const t = A(); look('lakeNight', v3(0, 1.6, -12.0)); dockBoat();
    S('mom', MOM16, -0.9, { t, calm: true, face: t < 48.48 ? 'worried' : 'sad', lookAt: v3(0.25, 1.75, -12.65) });
    S('dan', DAN16, -PI + 0.9, { t, calm: true, face: 'worried', lookAt: v3(-0.3, 2.35, -11.2) });
    C.lantern('dan', SET.prop.lantern0, 0.1); SET.prop.lantern0.visible = true;
    if (t < 48.4) { lan(0, 1.5, 2.5, -12.0, 1.8); lan(1, -1.2, 2.6, -10.2, 0.7); }
    else { lan(0, -1.0, 2.7, -11.0, 1.6); lan(1, 1.4, 2.4, -12.4, 1.0); } };
  // 17 S25: from the water, every grown-up turns their back (staggered), Dad, Mom last on the dock; Daniel at the dock end
  st[17] = () => { const t = A(); look('lakeNight', v3(0, 1.4, -9)); dockBoat();
    shoreXs.forEach((x, k) => C.turn('c' + k, shoreP(k), 0, PI, t, 50.45 + ((k * 5) % 12) * 0.08, { face: 'closed' }));
    C.turn('dad', v3(1.6, 0, -6.6), 0, PI, t, 50.9, { face: 'closed' }); C.turn('mom', v3(-0.4, 0.45, -11.6), 0, PI, t, 51.2, { face: 'closed' });
    S('dan', v3(0.3, 0.45, -13.8), PI, { t, calm: true, face: 'scared' }); lan(0, 0.2, 2.6, -15.2, 1.6); lan(1, -5, 2.6, -9.5, 1.2); lan(2, 5, 2.6, -9.5, 1.2); };
  // 18 S26: Daniel rows out onto the black lake, the lantern low on the floorboards; rings at the blade
  const rowB = () => BT(v3(0.4, 0, -19.5 - 0.9 * clamp(A() - 52.2, 0, 4)), PI / 2);
  st[18] = () => { const t = A(), b = rowB(); look('lakeNight', v3(0, 0.8, -22)); boat(b);
    const r = C.row('dan', SET.prop.oar, b, t * 2 * PI / 1.8, { face: 'worried' }); SET.prop.oar.visible = true;
    lanternFloor(b, 1); lan(1, b.p.x - 2.6, 2.6, b.p.z + 0.6, 1.0);
    const bl = r.blade || v3(b.p.x - 1.4, 0, b.p.z + 0.5); SET.ring(bl.x, bl.z, Math.floor(t / 0.9) * 0.9, 0.5); };
  // 19 S27: the crayon rolls along the floorboards from the stern to his shoe; he freezes; Mia hidden under the back seat
  st[19] = () => { const t = A(); lake(); boat(); danSeated(t > 57.1 ? 'shock' : 'worried', { headX: t > 57.1 ? 0.4 : 0 }); lanternFloor(); fillBoat(0.9);
    const k = ease(k01(55.7, 57.1)); crayonAt(CRX, CRZ0 + (CRZ1 - CRZ0) * k, k * CRSPIN); C.miaUnder(bt0); };
  // 20 S28: "A purple crayon." at rest by his shoe in the lantern pool
  st[20] = () => { lake(); boat(); danSeated('shock', { headX: 0.4 }); lanternFloor(); fillBoat(0.9); crayonAt(CRX, CRZ1, CRSPIN); C.miaUnder(bt0); };
  // 21 S29 / S30: he lifts the lantern; under the back seat: Mia, face up, looking at the light
  st[21] = () => { const t = A(); lake(); boat(); danSeated('shock', { headX: 0.3 }); danLantern(0.15 + 0.6 * ease(k01(59.7, 60.3)));
    fillBoat(0.8); crayonAt(CRX, CRZ1, CRSPIN); C.miaUnder(bt0, { face: 'worried', lookAt: v3(0, 2.4, -40) }); };
  // 22 S31: "You go, I go." Mia on the back seat facing him, the crayon in her hand, raised on "I copy you"
  st[22] = () => { const t = A(); lake(); boat(); danSeated('shock'); danLantern(0.55); fillBoat(0.9);
    miaSeated('f_c_brave'); if (t > 64.9) C.lantern('mia', null, 0.8 * ease(k01(64.9, 65.3))); else C.setRot('mia', 'ArmR', 0.8, 0, 0.1);
    SET.hold(SET.prop.crayon2, 'mia', 'ArmR', 1.9, PI / 2); lan(2, -1.4, 2.3, -41.6, 1.4); };
  // 23 S32: the water starts bubbling round the boat
  st[23] = () => { lake(); boat(); danSeated('scared', { headY: -0.5 }); miaSeated('scared', { headY: 0.5 }); danLantern(0.4); fillBoat(0.8);
    SET.churn(0, -40, 66.0, 2.5, 4.5);
    for (let k = 0; k < 10; k++) { const a = k * 2.4 + 0.7, r = 2.2 + 1.6 * E.hash(k, 7); SET.ring(Math.cos(a) * r, -40 + Math.sin(a) * r * 0.8, 66.05 + k * 0.11, 1); } };
  // 24 S33: the giant eye rises beside them (a first glimpse, then up)
  st[24] = () => { const t = A(); lake(v3(0.2, 1.8, -46)); boat(); danSeated('f_c_terror', { lookAt: EYE }); miaSeated('f_c_terror', { lookAt: EYE }); danLantern(0.4); fillBoat(0.8);
    mon({ rise: 0.6 * ease(k01(67.4, 67.9)) + 0.4 * ease(k01(69.3, 70.3)) }); SET.churn(0.4, -50.5, 67.4, 3, 3); };
  // 25 S34: the jaws rise to the water line and slide open
  st[25] = () => { lake(v3(0, 1.4, -45)); boat(); danSeated('f_c_terror', { lookAt: EYE }); miaSeated('f_c_terror', { lookAt: EYE }); danLantern(0.4); fillBoat(0.8);
    mon({ rise: 1, jaws: ease(k01(70.7, 71.6)), open: 0.6 * ease(k01(72.5, 73.1)) }); };
  // 26 S35: he does what Mom said: sits still, lantern in his lap, eyes shut on "closed"
  st[26] = () => { const t = A(); lake(); boat(); danSeated(t > 75.85 ? 'closed' : 'scared'); lanternLap(1.7);
    lan(0, -1.6, 2.1, -38.8, 1.7); miaSeated('scared'); mon({ rise: 1, jaws: 1, open: 0.6 }); };
  // 27 S36 / S37: one peek; Mia sits exactly like him, eyes shut, hands on her thighs, shaking
  st[27] = () => { const t = A(); lake(); boat(); danSeated(t > 77.25 && t < 77.75 ? 'normal' : 'closed'); lanternLap(1.4);
    lan(0, -1.6, 2.1, -38.8, 1.4); lan(2, -2.6, 2.2, -41.6, 1.2); lan(3, -1.2, 2.2, -41.8, 1.3);
    miaSeated('closed'); if (t > 80.5) C.addRot('mia', 'Torso', 0, 0, 0.03 * Math.sin(40 * t)); mon({ rise: 1, jaws: 1, open: 0.6 }); };
  const shots = {};
  for (const [k, f] of Object.entries(st)) shots[+k] = (u, t) => { f(u, t); cam(); };

  // ------------------------------------------------------------------ the cut (docs/shotlist.md S20-S37)
  const sub = {};
  sub[14] = [
    { tag: 'run', P: [1.5, 1.8, -2.5], L: [0.4, 1.2, 6.0], drift: DF, beats: [K.whipTo('off', [-3.4, 1.0, 0.8], { dur: 0.8, ease: 'inOut' })] },   // she runs at the lens and past it; the whip stops short of the lamp at (-5.3, -0.5)
    { at: 'mom', tag: 'momdad', P: [-1.6, 2.2, 13.6], L: [-1.3, 1.9, 9.6], dis: 0.15, drift: D0, beats: [K.orbit('hide', -14, { dur: 0.75 })] },
  ];
  sub[15] = [{ tag: 'give', P: [2.9, 2.9, -14.45], L: [-0.1, 1.6, -13.0], drift: D0, ease: 'out',
    beats: [K.push('lantern', 0.8, 0.6), K.crane('oar', -8, { dur: 0.7 })] }];
  sub[16] = [
    { tag: 'whisper', P: [3.0, 2.0, -12.0], L: [0, 2.05, -12.0], drift: D0, beats: [K.push('still', 0.82, 0.7)] },
    { at: 'close', tag: 'rev', P: [2.4, 2.9, -10.2], L: [0.2, 1.75, -12.6], drift: D0, beats: [K.push("don't", 0.8, 0.6, { ease: 'out' })] },
  ];
  sub[17] = [{ tag: 'turn', P: [1.6, 3.8, -19.5], L: [0, 1.6, -8.5], drift: DF, beats: [K.pullOut('turned', 1.35, 6, { dur: 0.8 })] }];
  sub[18] = [{ tag: 'row', P: [-4.4, 3.2, -20.4], L: [0.3, 1.0, -21.5], dis: 0.15, drift: DF, ease: 'out',
    beats: [K.orbit('rowed', 18, { dur: 0.8 }), K.push('lantern', 0.8, 0.7)] }];
  sub[19] = [{ tag: 'roll', P: [-0.6, 2.6, -36.9], L: [-0.5, 0.4, -40.0], drift: D0,
    beats: [K.whipTo('hit', [-0.85, 0.25, -39.7], { dur: 0.6 }), K.push('shoe', 0.82, 0.5)] }];
  sub[20] = [{ tag: 'crayon', P: [-1.6, 2.3, -37.6], L: [-0.85, 0.3, -39.7], drift: DR, beats: [K.push('purple', 0.85, 0.7, { ease: 'out' })] }];
  sub[21] = [
    { tag: 'lift', P: [-3.2, 1.85, -37.6], L: [-0.2, 1.6, -40.0], drift: D0, beats: [K.crane('lantern', 10, { dur: 0.6 })] },
    { at: 'under', tag: 'pov', P: [-0.6, 3.4, -39.4], L: [-2.2, 0.4, -40.0], drift: D0, beats: [K.crashIn('mia', 0.6, { lead: -0.06 })] },
  ];
  sub[22] = [{ tag: 'two', P: [-0.6, 2.6, -43.4], L: [-1.4, 1.4, -40.0], drift: D0,
    beats: [K.orbit('go#1', 14, { dur: 0.75 }), K.push('copy', 0.8, 0.6, { ease: 'out' })] }];
  sub[23] = [{ tag: 'bubble', P: [7.5, 3.6, -30.5], L: [0, 0.4, -41.0], drift: DF, beats: [K.push('bubbling', 0.82, 0.8)] }];
  sub[24] = [{ tag: 'eye', P: [5.0, 2.8, -35.0], L: [0.4, 1.7, -49.0], drift: D0,   // the crash path passes beyond the bow (x > 4), not over the boat
    beats: [K.crashIn('eye', 0.55, { lead: -0.05 }), K.pullOut('big', 2.0, 8, { dur: 0.7 }), K.crane('rose', 6, { dur: 0.8 })] }];
  sub[25] = [{ tag: 'jaws', P: [14.5, 2.0, -40.0], L: [0, 1.5, -45.0], drift: DF, beats: [K.push('teeth', 0.85, 0.8), K.crane('open', 4, { dur: 0.7 })] }];
  sub[26] = [{ tag: 'shut', P: [-1.2, 1.9, -36.8], L: [0.15, 1.4, -40.0], drift: D0, ease: 'out', beats: [K.push('sat', 0.85, 0.7), K.push('closed', 0.85, 0.7)] }];
  sub[27] = [
    { tag: 'peek', P: [-1.6, 1.9, -43.2], L: [-0.2, 1.45, -40.0], drift: D0, beats: [K.whipTo('mia', [-1.6, 1.4, -40.0], { dur: 0.6 })] },
    { at: 'she', tag: 'twin', P: [0.2, 2.6, -38.7], L: [-2.1, 1.45, -40.0], drift: D0, beats: [K.push('exactly', 0.85, 0.7), K.push('shaking', 0.92, 0.6)] },
  ];
  return { lines: [14, 27], shots, sub };
}
