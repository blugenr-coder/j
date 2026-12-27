// s22 THE LONG MAN rig proof (models part): the modelled GLB (assets/t22_longman.glb) on the rig web/story/m22/longman22.js, in the
// design block-in town (m22/town22.js). Lines are only time slots here (each scenario spans a few consecutive lines; the motion runs on
// the scenario's own clock). Every measurement prints 'LM22 <key> ...' (console.warn), a new minimum only.
//   TEST=lm22 STILLS=<dir> SHOTS=1,2,3,4,5,6,7 FRAC=0.5 node src/render.js stills 540 960       turnaround + closes
//   TEST=lm22 T0=27.2 T1=35.1 node src/render_range.js video 360 640 24                          (B) the walk        lines 8-9
//   TEST=lm22 T0=35.72 T1=41.23 ...                                                               (C) window reach    lines 10-11
//   TEST=lm22 T0=41.63 T1=48.39 ...                                                               (D) grab + lift     lines 12-13
//   TEST=lm22 T0=49.11 T1=55.6 ...                                                                (E) carry + release lines 14-15
//   TEST=lm22 T0=56.32 T1=64.87 ...                                                               (F) tap + head look lines 16-17
//   TEST=lm22 LINES=12-15 node src/qa22.js                                                        the QA probes on the grab / carry
import { town22 } from '../story/m22/town22.js';
import { longMan22GLB } from '../story/m22/longman22.js';
const TIM = await (await fetch('../build/timing.json')).json();
export default function (E, T) {
  const { THREE, v3, PI, look, cam, SET, CH, world } = E;
  world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
  for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
  const T22 = town22(E); T22.LM.root.visible = false;
  const LM = longMan22GLB(E); T22.LM = LM;
  const tn = SET.tn, MIN = {}, LOG = {};
  const f3 = p => p.toArray().map(x => +x.toFixed(2));
  const once = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('LM22', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const low = (k, d, ...a) => { if (MIN[k] !== undefined && d >= MIN[k] - 1e-4) return; MIN[k] = d; console.warn('LM22 min', k, +d.toFixed(3), ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const sm = LM.sm, ramp = LM.ramp;
  const start = i => TIM.timing[i].start;
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  E.LOOKS.fflight22 = E.LOOKS.fflight22 || { ...E.LOOKS.fnight, exp: 1.2, sun: [E.LOOKS.fnight.sun[0], 2.4, E.LOOKS.fnight.sun[2]] };
  const fam = T22.family && T22.family.getObjectByName('BedSash');   // the family window: OPEN (sash hidden) in C, closed elsewhere
  const qaHeld = id => { LM.root.userData.qaHeldBy = id; };

  // ---- the people helpers (as the acts will do them)
  const hangMia = (C, ry, t, legK = 0) => { E.S('mia', v3(0, 0, 0), ry, { t, face: 'scared', calm: true });
    SET.aim('mia', 'ArmL', ARMX, 0, ARMUP); SET.aim('mia', 'ArmR', ARMX, 0, -ARMUP);
    SET.aim('mia', 'LegL', 0.12 + 0.1 * Math.sin(t * 5.1) * legK, 0, -0.05); SET.aim('mia', 'LegR', -0.1 - 0.1 * Math.sin(t * 5.1) * legK, 0, 0.05);
    CH.mia.g.updateMatrixWorld(true); const tc = CH.mia.P.Torso.getWorldPosition(v3()); CH.mia.g.position.add(C.clone().sub(tc)); CH.mia.g.updateMatrixWorld(true); };
  const sitMia = (C, ry, t, k) => { SET.sitUp('mia', C.clone(), ry, k, t, { face: k > 0.5 ? 'scared' : 'normal', gy: () => C.y });
    if (k > 0.5) { const w = sm(0.5, 1, k); SET.aim('mia', 'ArmL', ARMX * w, 0, ARMUP * w); SET.aim('mia', 'ArmR', ARMX * w, 0, -ARMUP * w); }
    CH.mia.g.updateMatrixWorld(true); const tc = CH.mia.P.Torso.getWorldPosition(v3()); CH.mia.g.position.add(v3(C.x - tc.x, 0, C.z - tc.z)); CH.mia.g.updateMatrixWorld(true); return CH.mia.P.Torso.getWorldPosition(v3()); };
  const danOnAnkle = (n, t) => { const lb = new THREE.Box3().setFromObject(CH.mia.P.LegL), ank = v3((lb.min.x + lb.max.x) / 2, lb.min.y + 0.02, (lb.min.z + lb.max.z) / 2);
    E.S('dan', v3(0, 0, 0), LM.bodyRy(n) + 0.35, { t: t + 0.4, face: 'scared', calm: true });
    SET.aim('dan', 'ArmL', PI - 0.08, 0, 0.12); SET.aim('dan', 'ArmR', PI - 0.08, 0, -0.12); SET.aim('dan', 'LegL', 0.25 + 0.08 * Math.sin(t * 4.3), 0, -0.05); SET.aim('dan', 'LegR', -0.15 - 0.08 * Math.sin(t * 4.3), 0, 0.05);
    CH.dan.g.updateMatrixWorld(true); const hm = SET.hand('dan', 'ArmL').add(SET.hand('dan', 'ArmR')).multiplyScalar(0.5); CH.dan.g.position.add(ank.clone().sub(hm).add(v3(0, -0.04, 0))); CH.dan.g.updateMatrixWorld(true);
    SET.qaState22 && SET.qaState22('dan', 'air'); SET.qaAllow22 && SET.qaAllow22('dan', 'mia', { parts: ['ArmL', 'ArmR'], tol: 0.12 }); };
  // the measured clearance of every finger / thumb / palm capsule to the people's part boxes
  const clearPeople = (key, side, ids, s) => { let best = { d: 9 }; for (const id of ids) for (const part of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) { let B; try { B = SET.partBox(id, part); } catch (e) { continue; }
      const r = LM.clearOBB(side, B); if (r.d < best.d) best = { d: r.d, who: id + '.' + part + ' ' + r.who }; }
    low(key, best.d, best.who, 's ' + s.toFixed(2)); if (best.d < 0) once(key + 'neg' + Math.round(s * 10), 'NEG', +best.d.toFixed(3), best.who, 's ' + s.toFixed(2)); return best; };

  // ================================================================================== scenarios (s = seconds on the scenario clock)
  const views = {};
  // ---- A. turnaround (lines 1-7): rest A-pose, standing on the square
  const TP = tn(0, 0.02, 100), side = (ry, x) => v3(x, 0, 0).applyAxisAngle(v3(0, 1, 0), ry);
  const restPose = (t, ry = 0) => LM.pose({ p: TP, ry, legs: { L: TP.clone().add(side(ry, -0.8)), R: TP.clone().add(side(ry, 0.8)) },
    arms: { L: { atRel: v3(-4.2, -15.9, 0.6), curl: [0.25, 0.35, 0.3], thumb: 0.5 }, R: { atRel: v3(4.2, -15.9, 0.6), curl: [0.25, 0.35, 0.3], thumb: 0.5 } } });
  const turn = (ry, lk = 'fday') => ({ look: lk, wide: 40, fov: 70, P: () => TP.clone().add(v3(0, 5, -36)), L: () => TP.clone().add(v3(0, 14.5, 0)), run(s) { restPose(s, ry); } });
  views[1] = turn(0);                  // front
  views[2] = turn(-PI / 2);            // side
  views[3] = turn(PI);                 // back
  views[4] = turn(-PI / 4, 'fnight');  // 3/4 at night: the black cut-out + the rim
  views[5] = { look: 'fday', wide: 30, fov: 50, P: () => LM.hand('R').add(v3(1.5, 0.5, -7.5)), L: () => LM.hand('R').add(v3(0, -1.6, -1.5)), run(s) { restPose(s);
      // the right hand: fingers in a relaxed curl, F1 pointing (shows the joints + knobs)
      LM.pose({ p: TP, ry: 0, legs: { L: TP.clone().add(v3(-0.8, 0, 0)), R: TP.clone().add(v3(0.8, 0, 0)) }, arms: { L: { atRel: v3(-4.2, -15.9, 0.6), curl: 0.3 }, R: { atRel: v3(5, -12, -6), hand: { f: v3(0.3, -0.2, -1).normalize(), n: v3(0, -1, 0) }, fingers: [[0.05, 0.05, 0.05], [0.5, 0.7, 0.6], [0.9, 1.1, 0.9], [1.2, 1.4, 1.2]], thumb: 0.7, spread: 0.6 } } }); } };
  views[6] = { look: 'fday', wide: 30, fov: 50, P: () => TP.clone().add(v3(-5.5, 26.5, -8)), L: () => TP.clone().add(v3(0, 27.4, 0)), run(s) { restPose(s); } };    // the eyeless head, 3/4 front
  views[7] = { look: 'fnight', wide: 60, fov: 85, P: () => TP.clone().add(v3(4.5, 1.6, -30)), L: () => TP.clone().add(v3(0, 13, 0)), run(s) { restPose(s, 0.3); } };  // night, low lens, the scale vs the houses

  // ---- B. the walk (lines 8-9): north up Main Street, 8 steps from z 132; lens low on the east walk
  const WALK = { from: tn(0.5, 0.02, 132), ry: 0, t0: 0.6, steps: 5, T: 1.6, L: 4.5 };
  const wp = s => LM.walkPose(s, WALK).p;
  views[8] = views[9] = { i0: 8, look: 'fnight', wide: 70, fov: 85, P: s => wp(s).add(v3(3.4, 1.6 - wp(s).y, -24 + 0.4 * s)), L: s => wp(s).add(v3(0, 12.5, 0)), run(s) {
      const P = LM.walkPose(s, WALK); LM.pose(P);
      for (const pl of LM.walkPlants(WALK)) if (Math.abs(s - pl.t) < 0.03) once('plant' + pl.t.toFixed(1), pl.side, f3(pl.p));
      // the planted foot must not move: compare the stance foot sole with its plant point
      const u = (s - WALK.t0) / WALK.T; if (u > 0 && u < WALK.steps) { const j = Math.floor(u), st = j % 2 === 0 ? 'R' : 'L', want = P.legs[st];
        const sole = LM.N['Foot' + st].getWorldPosition(v3()).add(v3(0, -0.5, 0)); low('walk.slide(neg)', -sole.distanceTo(want), st, f3(sole), f3(want)); }
      const b = LM.box(); low('walk.minY', b.min.y - 0.02, 'root', f3(LM.root.position)); once('walk.box', f3(b.min), f3(b.max)); } };

  // ---- C. the window reach (lines 10-11): he walks up 2 steps, turns to the family house, leans in, the fingers slide through the
  // open window (index + middle straight, ring + little curled), then pull back
  views[10] = views[11] = { i0: 10, look: 'fnight', wide: 70, fov: 85, P: s => tn(-6.0 - 0.1 * s, 5.0, 69.0), L: s => tn(-12.3, 4.1, 63.6), run(s) {
      const WB = T22.famWinBox, Wc = WB ? WB.getCenter(v3()).setX(WB.max.x) : tn(-12.4, 4.0, 63.6);
      const win = { c: Wc, n: v3(1, 0, 0), w: WB ? WB.max.z - WB.min.z : 1.2, h: WB ? WB.max.y - WB.min.y : 0.74 };
      const stand = { p: tn(-5.0, 0.02, 64), ry: PI / 2, hip: 0.05, spine: 0.04, head: [0.1, 0], legs: { L: tn(-5.0, 0.02, 64.8), R: tn(-5.0, 0.02, 63.2) },
        arms: { L: { atRel: v3(-1.1, -16.4, 0.2), curl: [0.35, 0.45, 0.4] }, R: { atRel: v3(1.1, -16.4, 0.2), curl: [0.35, 0.45, 0.4] } } };
      const lean = { p: tn(-5.0, 0.02, 64), ry: PI / 2, drop: -2.6, hip: 0.55, spine: 0.4, neck: 0.1, head: [0.5, -0.1], legs: { L: tn(-6.4, 0.02, 65.4), R: tn(-3.0, 0.02, 62.6) },
        arms: { L: { atRel: v3(-1.6, -14.6, 1.6), curl: 0.5 } } };
      const wLean = ramp(s, 0.3, 1.1), uIn = sm(1.0, 2.4, s) * (1 - sm(4.0, 5.0, s));
      // the feet: from together to the lean stance in one eased step each (the swing foot lifted, the other planted)
      const fL = stand.legs.L.clone().lerp(lean.legs.L, sm(0.3, 0.9, s)); fL.y += 0.9 * Math.sin(PI * sm(0.3, 0.9, s));
      const fR = stand.legs.R.clone().lerp(lean.legs.R, sm(0.6, 1.2, s)); fR.y += 0.9 * Math.sin(PI * sm(0.6, 1.2, s));
      const base = LM.mix(LM.bake(stand), LM.bake(lean), wLean); base.legs = { L: fL, R: fR };
      // the right arm: from hanging (baked) into the reach (u: tips 1.8 m outside -> 0.55 m inside)
      const hang = LM.bake(stand).arms.R;
      const P = LM.reachPose({ base: { ...base, arms: { L: base.arms.L } }, side: 'R', win }, uIn);
      const wArm = sm(0.4, 1.3, s) * (1 - sm(4.6, 5.4, s));
      const Pm = { ...P, arms: { ...P.arms, R: LM.mix(hang, P.arms.R, wArm) } }; LM.pose(Pm);
      const om = LM.openingMargin('R', win); if (uIn > 0.6) low('reach.opening', om.m, om.who, 's ' + s.toFixed(2));
      // nothing of him inside the house wall (the arm / palm must stay outside the wall plane except the finger part in the opening)
      { let worst = 9, who = ''; for (const nm of ['ForeArmR', 'HandR']) { const j = LM.N[nm], m = j.children[0]; m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);
          const d = bb.min.x - (Wc.x + 0.02); if (d < worst) { worst = d; who = nm; } } if (uIn > 0.05) low('reach.wall(arm,palm)', worst, who, 's ' + s.toFixed(2)); }
      once('reach.info', 'dist', +LM.reachInfo.dist.toFixed(2), 'win', f3(Wc), win.w.toFixed(2), win.h.toFixed(2)); low('reach.minY', LM.box().min.y - 0.02); } };

  // ---- D. the GRAB + lift + squeeze (lines 12-13), Main Street at night: Mia lying flat sits up startled (arms up), the hand comes
  // down behind her with the fingers open, wraps her chest (proximal joints first: the fingers go round the OUTSIDE; thumb DOWN = the
  // ring is the lowest row, nothing below it), lifts her, squeezes. Daniel lies flat behind her (the palm side), untouched.
  const rcG = new THREE.Raycaster(), gMs = [], groundY = (x, z) => { rcG.set(v3(x, 40, z), v3(0, -1, 0)); const ms = gMs; if (!ms.length) world.traverseVisible(m => { if (m.isMesh && /cobble|road|walk|ground|grass/i.test(m.name)) ms.push(m); });
    const h = rcG.intersectObjects(ms, false)[0]; return h ? h.point.y : 0.02; };
  // rest a person on the street: the lowest corner of any part's own mesh box (what qa22 measures) sits 6 mm above the cobbles under it
  const pm = (ch, k) => k === 'Head' ? ch.P.HeadMesh : (ch.P[k].children.find(n => n.isMesh && !/Accessory/i.test(n.name)) || ch.P[k].children.find(n => n.isMesh));
  const restOn = (id, gy) => { const ch = CH[id]; ch.g.updateMatrixWorld(true); let g = 9;
    for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) { const m = pm(ch, k); if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox;
      for (let i = 0; i < 8; i++) { const p = m.localToWorld(v3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z)); g = Math.min(g, p.y - gy(p.x, p.z)); } }
    ch.g.position.y += 0.006 - g; ch.g.updateMatrixWorld(true); };
  const GP0 = tn(0.5, 0, 142), GP = GP0.clone().setY(groundY(GP0.x, GP0.z)), GN = v3(0, 0, 1);
  const gHold = { ringY: 0.2, gap: 0.0, thumbDir: 'down' };   // measured (line 18 table): the hooked index round her hips, arms up
  const ARMUP = 0.05, ARMX = PI - 0.16;   // arms up: measured (qa22 limbClash22) clear of her own head and torso
  // Mia from lying flat on her back (k 0, head toward -facing) to standing (k 1), arms going up: the whole straight R6 body turns
  // about the back edge of her heels (nothing ever below the floor); returns her torso centre
  const standMia = (P, ry, t, k) => { const fw = v3(-Math.sin(ry), 0, -Math.cos(ry)); E.S('mia', P.clone(), ry, { t, face: k > 0.3 ? 'scared' : 'normal', calm: true });
    const wa = sm(0.35, 1, k); SET.aim('mia', 'ArmL', ARMX * wa, 0, ARMUP * wa); SET.aim('mia', 'ArmR', ARMX * wa, 0, -ARMUP * wa);
    SET.aim('mia', 'LegL', 0.12, 0, -0.05); SET.aim('mia', 'LegR', -0.1, 0, 0.05);   // = hangMia's legs (legK 0): standing -> hanging needs no pose blend
    SET.groundAll ? SET.groundAll('mia', () => P.y) : 0; const ch = CH.mia; ch.g.updateMatrixWorld(true);

    const lb = new THREE.Box3().setFromObject(ch.P.LegL).union(new THREE.Box3().setFromObject(ch.P.LegR)); let back = 9; for (const x of [lb.min.x, lb.max.x]) for (const z of [lb.min.z, lb.max.z]) back = Math.min(back, v3(x, 0, z).sub(P).dot(fw));
    const piv = P.clone().addScaledVector(fw, back).setY(P.y), ax = v3().crossVectors(fw, v3(0, 1, 0)).normalize(), q = new THREE.Quaternion().setFromAxisAngle(ax, (1 - k) * PI / 2);
    ch.g.position.sub(piv).applyQuaternion(q).add(piv); ch.g.quaternion.premultiply(q); ch.g.updateMatrixWorld(true);
    restOn('mia', groundY);   // never below the street, never floating
    return ch.P.Torso.getWorldPosition(v3()); };
  views[12] = views[13] = { i0: 12, look: 'fnight', wide: 40, fov: 85, P: s => GP.clone().add(v3(2.6 + 0.25 * s, 1.35 + 2.4 * sm(2.2, 5.5, s), 3.6 + 0.5 * s)), L: s => GP.clone().add(v3(-0.2, 0.95 + 4.2 * sm(2.2, 5.6, s), -0.6 - 1.8 * sm(3.4, 6, s))), run(s) {
      const ry = LM.bodyRy(GN), side = 'R', f = v3().crossVectors(v3(0, 1, 0), GN).normalize();
      SET.lieFlat('dan', GP.clone().addScaledVector(GN, -3.0), f.clone(), GP.y, s + 0.5, { face: s > 1 ? 'scared' : 'doze' }); restOn('dan', groundY);
      SET.qaState22 && SET.qaState22('dan', 'lie');
      const k = sm(0.25, 0.95, s);
      const C0 = standMia(GP, ry, s, 1);
      const lift = sm(2.2, 3.4, s), carry = sm(3.4, 6.2, s);
      const C = C0.clone().add(v3(0, 1.4 * lift + 6.5 * carry, 0)).addScaledVector(GN, -3.5 * carry);
      const close = sm(1.55, 2.15, s), squeeze = sm(4.0, 4.35, s) * (1 - 0.5 * sm(4.7, 5.1, s));
      const H = LM.holdArm(side, C, GN, { close, squeeze, ...gHold });
      const away = 1 - sm(0.5, 1.5, s), wrist = H.at.clone().add(v3(0, 3.6 * away, 0)).addScaledVector(GN, -0.5 * away);
      const lean = { p: GP.clone().addScaledVector(GN, -10.5).add(v3(-1.0, 0, 0)), ry, drop: -3.6, hip: 0.8, spine: 0.45, neck: 0.15, head: [0.55, 0], legs: { L: GP.clone().addScaledVector(GN, -12.2).add(v3(1.3, 0, 0)), R: GP.clone().addScaledVector(GN, -9.0).add(v3(-3.0, 0, 0)) } };
      const up = { ...lean, drop: -0.6, hip: 0.2, spine: 0.15, neck: 0.05, head: [0.35, 0] };
      const base = LM.mix(lean, up, carry);
      LM.pose({ ...base, arms: { R: { ...H, at: wrist }, L: { atRel: v3(-4.5, -12.5, -1.5), curl: 0.6 } } });
      if (s < 2.2) { standMia(GP, ry, s, k); }
      else { hangMia(C, ry, s, sm(2.25, 3.0, s));
        { const tc = CH.mia.P.Torso.getWorldPosition(v3()); CH.mia.g.position.add(C.clone().sub(tc)); CH.mia.g.updateMatrixWorld(true); } }   // the blend keeps her torso ON the hold point
      SET.qaState22 && SET.qaState22('mia', s < 0.6 ? 'lie' : s < 2.22 ? 'feet' : 'air'); qaHeld('mia');
      if (s > 0.6) { clearPeople('grab.mia', side, ['mia'], s); clearPeople('grab.dan', side, ['dan'], s); }
      if (s > 0.6 && s < 2.3) { const lo = Math.min(...LM.fingerSegs(side).map(g => Math.min(g.a.y, g.b.y) - g.r)); low('grab.fingerFloor', lo - GP.y, 's ' + s.toFixed(2)); }
      if (Math.abs(s - 3.0) < 0.03) once('grab.wrist', f3(LM.hand('R')), 'C', f3(C), 'reach', +LM.N.ShoulderR.getWorldPosition(v3()).distanceTo(H.at).toFixed(2)); } };

  // ---- E. CARRY over the bakery + RELEASE (lines 14-15): Mia in the hand, Daniel on her ankle; the fingers open (c, b, a: unwrap),
  // they drop onto the striped awning (the landing contact is the props/acts part: here they stop on its measured top)
  const AW = () => SET.MAP.Awning22 || tn(25.5, 4.45, -5.1);
  views[14] = views[15] = { i0: 14, look: 'fnight', wide: 50, fov: 85, P: s => AW().clone().add(v3(-4.5 - 0.3 * s, 2.6 + 0.4 * s, 12.5)), L: s => AW().clone().add(v3(0.4, 5.6 - 1.6 * sm(2.0, 4.0, s), 0)), run(s) {
      const side = 'R', N2 = v3(1, 0, 0).applyAxisAngle(v3(0, 1, 0), 0.5).normalize(), ry = LM.bodyRy(N2);
      const sway = v3(0.25 * Math.sin(s * 1.3), 0.15 * Math.sin(s * 2.1), 0), hover = AW().clone().add(v3(0.1, 9.0, 0.2)).add(sway.multiplyScalar(1 - sm(1.4, 1.8, s)));
      const open = sm(1.8, 2.15, s), drop = LM.fallY(s, 1.93), held = 1 - open;
      const H = LM.holdArm(side, hover, N2, { close: 1 - open, ...gHold });
      const base = { p: AW().clone().add(v3(-11.5, 0, 5.2)).setY(0.02), ry: ry, drop: -0.4, hip: 0.18, spine: 0.12, head: [0.45, 0], legs: { L: AW().clone().add(v3(-12.4, 0, 3.4)).setY(0.02), R: AW().clone().add(v3(-10.6, 0, 7.0)).setY(0.02) } };
      LM.pose({ ...base, arms: { R: H, L: { atRel: v3(-2.0, -15.5, 1.5), curl: 0.6 } } });
      hangMia(hover, ry, s, 1); danOnAnkle(N2, s);
      const footY = Math.min(SET.footY('dan'), SET.footY('mia')), room = footY - AW().y; const dy = Math.min(drop, Math.max(0, room - 0.004));
      for (const id of ['mia', 'dan']) { CH[id].g.position.y -= dy; CH[id].g.updateMatrixWorld(true); }
      SET.qaState22 && SET.qaState22('mia', 'air'); qaHeld(held > 0.5 ? 'mia' : null);
      if (s < 2.8) clearPeople('release.people', side, ['mia', 'dan'], s);
      once('release.room', +room.toFixed(2), 'awning', f3(AW())); } };

  // ---- F. the ONE-FINGER TAP on the family window's glass from outside (line 16; zero speed at the touch) + the HEAD at that
  // window looking around (line 17): deep jack-knife, knees out (no knee toward the house), both hands planted on the front yard
  const famWin = () => { const WB = T22.famWinBox; return WB ? { c: WB.getCenter(v3()).setX(WB.max.x), WB } : { c: tn(-12.4, 4.0, 63.6), WB: null }; };
  views[16] = { i0: 16, look: 'fnight', wide: 60, fov: 85, P: s => tn(-1.5 - 0.2 * s, 3.2, 73.5), L: s => tn(-10, 5.2, 63.8), run(s) {
      const Wc = famWin().c, target = Wc.clone().add(v3(0.004, 0.05, 0.25));
      const base = { p: tn(-5.2, 0.02, 65), ry: PI / 2, drop: -3.0, hip: 0.6, spine: 0.4, neck: 0.1, head: [0.55, 0], legs: { L: tn(-5.2, 0.02, 66.6), R: tn(-5.2, 0.02, 63.4) }, arms: { L: { atRel: v3(-1.6, -14.6, 1.6), curl: 0.45 } } };
      const tTouch = 2.4, A = LM.tapArm('R', target, v3(1, 0, 0), s, tTouch, { base, away: 0.7 });
      const hang = LM.bake({ ...base, arms: { ...base.arms, R: { atRel: v3(1.6, -14.6, 1.6), curl: [0.35, 0.45, 0.4] } } }).arms.R;
      const w = sm(0.3, 1.5, s) * (1 - sm(3.4, 4.6, s));
      LM.pose({ ...base, arms: { ...base.arms, R: LM.mix(hang, A, w) } });
      const tip = LM.tips('R')[0]; if (w > 0.99 && Math.abs(s - tTouch) < 0.02) low('tap.tipToGlass(touch)', tip.distanceTo(target), 's ' + s.toFixed(2));
      if (w > 0.99) low('tap.tipPastGlass(neg=inside)', tip.x - target.x + 0.004, 's ' + s.toFixed(2)); } };
  views[17] = { i0: 17, look: 'fnight', wide: 60, fov: 85, P: s => tn(-5.0 - 0.15 * s, 4.8, 71.5), L: s => tn(-10.4, 4.4, 63.6), run(s) {
      const Wc = famWin().c, lk = LM.lookAround(s, 0.5);
      const hands = { L: { at: tn(-7.4, 0.372, 68.6), pole: v3(0, 1, 1), hand: { f: v3(-0.55, 0, 0.83).normalize(), n: v3(0, -1, 0) }, fingers: [[0.04, 0.02, 0.02], [0.04, 0.02, 0.02], [0.04, 0.02, 0.02], [0.04, 0.02, 0.02]], spread: 0.5, thumb: -0.25 },
        R: { at: tn(-7.4, 0.372, 58.6), pole: v3(0, 1, -1), hand: { f: v3(-0.55, 0, -0.83).normalize(), n: v3(0, -1, 0) }, fingers: [[0.04, 0.02, 0.02], [0.04, 0.02, 0.02], [0.04, 0.02, 0.02], [0.04, 0.02, 0.02]], spread: 0.5, thumb: -0.25 } };
      const r = LM.poseHeadAt({ p: tn(-1.5, 0.02, 63.6), ry: PI / 2, hip: 1.25, spine: 0.6, neck: 0.3, kneeOut: 0.85, head: [0.15 + lk[0], lk[1]], arms: hands }, Wc.clone().add(v3(2.55, 0.1, 0)), { L: v3(1.6, 0, 3.4), R: v3(1.6, 0, -3.4) });
      const hb = new THREE.Box3().setFromObject(LM.N.Head.children[0]); low('head.toWall', hb.min.x - Wc.x, 's ' + s.toFixed(2)); { let lo = 9, nm = ''; LM.root.traverse(m => { if (!m.isMesh) return; const b = new THREE.Box3().setFromObject(m); if (b.min.y < lo) { lo = b.min.y; nm = m.name; } }); low('head.minY', lo - 0.02, nm); }
      const kb = ['ShinL', 'ShinR', 'ThighL', 'ThighR'].map(n => new THREE.Box3().setFromObject(LM.N[n].children[0]).min.x); low('head.kneeToWall', Math.min(...kb) - Wc.x);
      once('head.err', +r.err.toFixed(3), 'drop', +r.drop.toFixed(2), 'autoDrop', +(LM.autoDrop || 0).toFixed(2)); } };

  // ---- calibration (line 18): the thumb-down hold's clearance to Mia for ringY / gap values, sitting + hanging (prints once)
  views[18] = { i0: 18, look: 'fnight', wide: 40, fov: 70, P: () => GP.clone().add(v3(4, 2.2, 6)), L: () => GP.clone().add(v3(0, 1, 0)), run(s) {
      if (LOG.cal) { hangMia(GP.clone().add(v3(0, 3, 0)), 0, s); return; } LOG.cal = 1; const ry = LM.bodyRy(GN), rows = [];
      const LB = { p: GP.clone().addScaledVector(GN, -10.5).add(v3(-1, 0, 0)), ry, drop: -3.6, hip: 0.8, spine: 0.45, neck: 0.15 };
      const meas = (C, o) => { const H = LM.holdArm('R', C, GN, o); LM.pose({ ...LB, arms: { R: H } }); const g = {};
        for (const part of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) { const r = LM.clearOBB('R', SET.partBox('mia', part)); const k = part.slice(0, 3); g[k] = Math.min(g[k] ?? 9, r.d); }
        const d = Math.min(...Object.values(g)); return { d, w: Object.entries(g).map(([k, v]) => k + (+v.toFixed(3))).join(',') }; };
      for (const ringY of [0.14, 0.17, 0.2, 0.23, 0.26]) for (const gap of [0]) { const out = [ringY, gap];
        for (const mode of ['stand', 'hang']) { let C; if (mode === 'stand') C = standMia(GP, ry, 0, 1); else { C = GP.clone().add(v3(0, 3, 0)); hangMia(C, ry, 0); }
          const o = { close: 1, ringY, gap, thumbDir: 'down' }, a = meas(C, o), q = meas(C, { ...o, squeeze: 1 });
          LM.pose({ ...LB, arms: { R: LM.holdArm('R', C, GN, { ...o, close: 0 }) } }); out.push('reach', +LM.N.ShoulderR.getWorldPosition(v3()).distanceTo(LM.hand('R')).toFixed(1));
          const lo = Math.min(...LM.fingerSegs('R').map(g => Math.min(g.a.y, g.b.y) - g.r)) - GP.y;
          out.push(mode, +a.d.toFixed(3), a.w, 'sq', +q.d.toFixed(3), 'openFloor', +lo.toFixed(2)); }
        rows.push(out.join(' ')); }
      rows.forEach(r => console.warn('LM22 cal ' + r));
      { const C = sitMia(GP, ry, 0, 1), tb = SET.partBox('mia', 'Torso'), top = id => SET.partTop('mia', id); const lb = new THREE.Box3().setFromObject(CH.mia.P.LegL), ab = new THREE.Box3().setFromObject(CH.mia.P.ArmL);
        console.warn('LM22 calgeo sit torsoC', +(C.y - GP.y).toFixed(3), 'torso half h', +tb.h[1].toFixed(3), 'thigh top', +(lb.max.y - C.y).toFixed(3), 'arm min', +(ab.min.y - C.y).toFixed(3)); } hangMia(GP.clone().add(v3(0, 3, 0)), 0, s); } };

  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'lm22', P: [0, 2, 0], L: [0, 1, -5], drift: 0, fov: v.fov };
    T.SHOTS[i] = (u, lt) => {
      const s = v.i0 !== undefined ? lt + (start(+i) - start(v.i0)) : lt;
      LM.reset(); LM.root.visible = true; LM.root.userData.qaHeldBy = null; if (fam) fam.visible = !(i === '10' || i === '11');
      try { v.run(s); } catch (e) { once('ERR' + i, String(e.stack).slice(0, 700)); }
      const P = v.P(s), L = v.L(s); SB.P = P.toArray(); SB.L = L.toArray();
      look(v.look, L); shadowWide(v.wide || 26); cam();
    };
    T.SUB[i] = [SB];
  }
}
