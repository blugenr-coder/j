// s22 MODEL REVIEW 2 (cast + poses + the GRAB / CARRY / RELEASE): the modelled Long Man (assets/t22_longman.glb on
// m22/longman22.js, LM.holdArm) holding the cast22 poses (SET.grabbed22 / SET.ankleHang22 / SET.sobArms22 / SET.fallHug22 /
// SET.lieOn22), seen from the lenses docs/STAGING.md gives lines 21-30. Review-only test (nothing here is used by a render).
//   TEST=rv22grab STILLS=<dir> SHOTS=0,...,11 FRAC=0.5 node src/render.js stills 540 960
//   TEST=rv22grab LINES=0-11 node src/qa22.js
// Slots: 0 (L21) the yank: outside, the arm up, the kids dangling, rooftops below | 1 (L22) the flight wide from the side |
// 2 (L23) close two-shot from below-front | 3 (L24) the squeeze (the hand) | 4 (L24) Daniel's hands slipping | 5 (L25) Daniel's
// face dangling | 6 (L28) TELL THE TRUTH: low past Daniel up to Mia + the fingers | 7 (L29) Mia sobbing in the hand |
// 8 (L30) the fingers opening over the bakery | 9 (L30) the mid-air hug, the awning below | 10 (L30) landed on the awning, from the
// square
// Every measurement prints 'RV22 <slot> ...' (console.warn, once per slot).
import { town22 } from '../story/m22/town22.js';
import { longMan22GLB } from '../story/m22/longman22.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, SET, CH, world } = E;
  world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
  for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
  const T22 = town22(E); T22.LM.root.visible = false;
  const LM = longMan22GLB(E); T22.LM = LM;
  const tn = SET.tn, LOG = {}, sm = LM.sm;
  E.LOOKS.fbed22 = E.LOOKS.fbed22 || { ...E.LOOKS.fnight, indoor: true, exp: 1.25, hemi: [0x8ea4d8, 0x2c2e3c, 0.85], sun: [0xa8bcf0, 1.9, v3(0.3, 0.7, 0.65).normalize()], fog: [0x101826, 30, 120], sat: 0.95, con: 1.02, bri: 1.0 };
  E.LOOKS.fflight22 = E.LOOKS.fflight22 || { ...E.LOOKS.fnight, exp: 1.2, sun: [E.LOOKS.fnight.sun[0], 2.4, E.LOOKS.fnight.sun[2]] };
  const f3 = p => p.toArray().map(x => +x.toFixed(2));
  const once = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('RV22', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const PARTS = ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR'];
  const clear = (side, ids) => { let best = { d: 9, who: '' }; for (const id of ids) for (const part of PARTS) { const r = LM.clearOBB(side, SET.partBox(id, part)); if (r.d < best.d) best = { d: +r.d.toFixed(3), who: id + '.' + part + ' ' + r.who }; } return best; };
  const selfC = ids => ids.map(i => { const c = SET.limbClash22(i); return c.length ? i + ':' + c.map(x => x.a.split('.')[1] + '-' + x.b.split('.')[1] + ' ' + x.d).join(',') : ''; }).filter(Boolean).join(' ') || 'clear';
  const pairC = (a, b) => { const c = SET.clash(a, b, { tol: 0.02 }); return c.length ? c.map(x => x.a.split('.')[1] + '-' + x.b.split('.')[1] + ' ' + x.d).join(',') : 'clear'; };
  const HOLD = { ringY: 0.2, gap: 0.0, thumbDir: 'down' };
  const SIDE = 'R';

  // ---- HIGH: over the square (the flight, lines 21-29). The Long Man north of the family street, right arm up; Mia's torso C
  const HIGH = { p: tn(-11, 0.02, 16), ry: -0.86 };
  const highHold = (t, o = {}) => { const base = { p: HIGH.p, ry: HIGH.ry, hip: 0.1, spine: 0.08, head: [0.35, 0.2], legs: { L: tn(-12.4, 0.02, 13.4), R: tn(-9.6, 0.02, 18.6) } };
    LM.pose(base); const sh = LM.N.ShoulderR.getWorldPosition(v3()); const fw = v3(-Math.sin(HIGH.ry), 0, -Math.cos(HIGH.ry));
    const C = sh.clone().addScaledVector(fw, 8.5).add(v3(0, 8.0, 0)).add(v3(0.25 * Math.sin(t * 1.1), 0.18 * Math.sin(t * 1.7), 0));
    const n = fw.clone();  // palm -> body: she hangs in front of the palm, facing away from him
    const H = LM.holdArm(SIDE, C, n, { close: o.close ?? 1, squeeze: o.squeeze ?? 0, ...HOLD });
    LM.pose({ ...base, arms: { R: H, L: { atRel: v3(-2.2, -15.6, 1.2), curl: 0.55 } } });
    return { C, n, ry: LM.bodyRy(n) }; };
  // the people in the hold (cast22 poses), Daniel on her left ankle
  const people = (Hd, t, o = {}) => { SET.grabbed22('mia', Hd.C, Hd.ry, t, { anchor: 'torso', arms: o.arms ?? 'up', heldLeg: o.dan === false ? null : 'L', kick: o.kick ?? 0.15, face: o.miaFace ?? 'fright' });
    if (o.sob) SET.sobArms22('mia', t, {});
    let r = null; if (o.dan !== false) r = SET.ankleHang22('dan', 'mia', t + 0.4, { slide: o.slide ?? 0, face: o.danFace ?? 'fright', yaw: o.danYaw ?? 0 });
    LM.root.userData.qaHeldBy = 'mia'; return r; };
  // the camera frame round Mia: F = her front (+n), R = her right
  const frame = Hd => { const F = Hd.n.clone().setY(0).normalize(), R = v3().crossVectors(F, v3(0, 1, 0)).normalize(); return { F, R }; };
  let CUR = null;
  const atC = (f, r, u, l = [0, 0, 0]) => () => { const { F, R } = frame(CUR); return { P: CUR.C.clone().addScaledVector(F, f).addScaledVector(R, r).add(v3(0, u, 0)), L: CUR.C.clone().addScaledVector(F, l[0]).addScaledVector(R, l[1]).add(v3(0, l[2], 0)) }; };

  // ---- LOW: over the bakery (line 30), as lm22 E: the hover point 9 m over the awning
  let AW = null;
  const awning = () => { if (AW) return AW; const A = T22.awning; const ms = []; T22.bakery.traverse(n => { if (n.isMesh && n.material.name === 'Awning') ms.push(n); });
    const c = A.getCenter(v3()); const pl = SET.planeAt22(ms, c.x, c.z, 0.3, A.max.y + 2); AW = { P: pl ? pl.P : v3(c.x, A.max.y, c.z), N: pl ? pl.N : v3(0, 1, 0), box: A }; once('awn', 'P', f3(AW.P), 'N', f3(AW.N)); return AW; };
  const lowHold = (t, open) => { const A = awning(), N2 = v3(1, 0, 0).applyAxisAngle(v3(0, 1, 0), 0.5).normalize(), ry = LM.bodyRy(N2);
    const C = A.P.clone().add(v3(0.1, 9.0, 0.2));
    const H = LM.holdArm(SIDE, C, N2, { close: 1 - open, ...HOLD });
    const base = { p: A.P.clone().add(v3(-11.5, 0, 5.2)).setY(0.02), ry, drop: -0.4, hip: 0.18, spine: 0.12, head: [0.45, 0], legs: { L: A.P.clone().add(v3(-12.4, 0, 3.4)).setY(0.02), R: A.P.clone().add(v3(-10.6, 0, 7.0)).setY(0.02) } };
    LM.pose({ ...base, arms: { R: H, L: { atRel: v3(-2.0, -15.5, 1.5), curl: 0.6 } } }); return { C, n: N2, ry }; };

  const V = {};
  const flightV = (look, P, run) => ({ look, wide: 60, fov: 85, P, run });
  V[0] = { look: 'fflight22', wide: 60, fov: 85, cam: () => { const { F, R } = frame(CUR); return { P: CUR.C.clone().addScaledVector(R, -7.5).addScaledVector(F, 4.0).add(v3(0, -5.5, 0)), L: CUR.C.clone().add(v3(0, -1.2, 0)) }; },
    run(t) { CUR = highHold(t); const r = people(CUR, t, { kick: 0.5 }); once('s0', 'clear', clear(SIDE, ['mia', 'dan']), 'ankle gap,pen,handErr,headLeg,back', r && [r.gap, r.pen, r.handErr, r.headLeg, r.back], 'pair', pairC('dan', 'mia'), 'self', selfC(['dan', 'mia'])); } };
  V[1] = { look: 'fflight22', wide: 80, fov: 85, cam: () => { const { F, R } = frame(CUR); return { P: CUR.C.clone().addScaledVector(R, 24).addScaledVector(F, 6).add(v3(0, 2, 0)), L: CUR.C.clone().add(v3(0, -5, 0)).addScaledVector(R, -4) }; },
    run(t) { CUR = highHold(t); people(CUR, t); SET.stone22({ paint: 1, glow: 0 }); once('s1', 'clear', clear(SIDE, ['mia', 'dan']), 'C', f3(CUR.C)); } };
  V[2] = { look: 'fflight22', wide: 40, fov: 75, cam: atC(3.4, 0.6, -2.6, [0, 0, -0.6]),
    run(t) { CUR = highHold(t); people(CUR, t, { miaFace: 'fake', danFace: 'scared' }); once('s2', 'clear', clear(SIDE, ['mia', 'dan']), 'self', selfC(['dan', 'mia'])); } };
  V[3] = { look: 'fflight22', wide: 40, fov: 70, cam: atC(3.0, -1.6, 0.9, [0, 0, 0.1]),
    run(t) { CUR = highHold(t, { squeeze: 1 }); people(CUR, t, { miaFace: 'fright', danFace: 'scared', slide: 0.5 }); once('s3', 'clear squeeze', clear(SIDE, ['mia', 'dan'])); } };
  V[4] = { look: 'fflight22', wide: 40, fov: 70, cam: atC(2.4, -1.3, -2.2, [0, -0.35, -1.6]),
    run(t) { CUR = highHold(t, { squeeze: 1 }); const r = people(CUR, t, { slide: 1, danFace: 'scared' }); once('s4', 'ankle slide1', r && [r.gap, r.pen, r.handErr, r.headLeg], 'self', selfC(['dan'])); } };
  // Daniel faces her leg (her +R): his face reads from HER right side, low (the line passes under her right shoe)
  V[5] = { look: 'fflight22', wide: 40, fov: 70, cam: () => { const { F, R } = frame(CUR); const D = CH.dan.P.HeadMesh.getWorldPosition(v3()); return { P: D.clone().addScaledVector(R, 1.7).addScaledVector(F, 1.3).add(v3(0, -0.45, 0)), L: D.clone().add(v3(0, -0.05, 0)) }; },
    run(t) { CUR = highHold(t); people(CUR, t, { danFace: 'realise', danYaw: 0.3 }); } };
  V[6] = { look: 'fflight22', wide: 40, fov: 80, cam: () => { const { F, R } = frame(CUR); const D = CH.dan.P.Torso.getWorldPosition(v3()); return { P: D.clone().addScaledVector(R, 2.0).addScaledVector(F, 1.5).add(v3(0, -1.7, 0)), L: D.clone().lerp(CUR.C, 0.45) }; },
    run(t) { CUR = highHold(t); people(CUR, t, { danFace: 'honest', miaFace: 'fright', danYaw: 0.3 }); } };
  V[7] = { look: 'fflight22', wide: 40, fov: 70, cam: atC(2.6, 0.9, 0.0, [0, 0, 0.25]),
    run(t) { CUR = highHold(t); people(CUR, t, { arms: 'limp', sob: true }); once('s7', 'clear', clear(SIDE, ['mia', 'dan']), 'self', selfC(['mia'])); } };
  // 8: the release at the acts' timing (lm22 E): open = sm(1.8, 2.15, s), the fall from s 1.93; the still shows s 2.02, and the
  // finger clearance to both kids is measured over s 1.75..2.6 (every 1/48 s, inside this one frame: everything is a function of s)
  const release = (t, s) => { const open = sm(1.8, 2.15, s); CUR = lowHold(t, open); people(CUR, t, { arms: 'up', kick: 0.6 });
    const dy = LM.fallY(s, 1.93); for (const id of ['mia', 'dan']) { CH[id].g.position.y -= dy; CH[id].g.updateMatrixWorld(true); } if (open > 0.5) LM.root.userData.qaHeldBy = null; return open; };
  V[8] = { look: 'fnight', wide: 50, fov: 85, cam: () => { const { F, R } = frame(CUR); return { P: CUR.C.clone().addScaledVector(F, 6.5).addScaledVector(R, -3.5).add(v3(0, -2.5, 0)), L: CUR.C.clone().add(v3(0, -1.2, 0)) }; },
    run(t) { if (!LOG.s8) { let mn = { d: 9 }; for (let s = 1.75; s <= 2.6; s += 1 / 48) { release(t, s); const c = clear(SIDE, ['mia', 'dan']); if (c.d < mn.d) mn = { ...c, s: +s.toFixed(2) }; } once('s8', 'release min clear', mn); }
      release(t, 2.02); } };
  V[9] = { look: 'fnight', wide: 40, fov: 85, cam: () => { const A = awning(); return { P: A.P.clone().add(v3(-5.5, 3.6, 4.0)), L: A.P.clone().add(v3(-0.4, 2.2, 0)) }; },
    run(t) { LM.root.visible = false; const A = awning(); const r = SET.fallHug22('dan', 'mia', A.P.clone().add(v3(-0.3, 3.4, 0)), -PI / 2, t, {}); once('s9', 'clash', r.clash, 'self', selfC(['dan', 'mia'])); } };
  V[10] = { look: 'fnight', wide: 40, fov: 85, cam: () => { const A = awning(); return { P: A.P.clone().add(v3(-6.0, -1.6, 3.8)), L: A.P.clone().add(v3(0, -0.2, 0)) }; },
    run(t) { LM.root.visible = false; const A = awning(), d = v3(0, 0, -1);
      SET.lieOn22('dan', A.P.clone().add(v3(0, 0, 1.1)), A.N, d, t, { face: 'huge', turn: -0.3 }); SET.lieOn22('mia', A.P.clone().add(v3(0, 0, -0.95)), A.N, d, t + 0.4, { face: 'fright', turn: 0.3 });
      once('s10', 'along N dan', +SET.minAlong22('dan', A.P, A.N).toFixed(3), 'mia', +SET.minAlong22('mia', A.P, A.N).toFixed(3), 'pair', pairC('dan', 'mia')); } };

  // DEBUG 12 / 13: Daniel on the ankle from his side, the arm net ON (12) / OFF (13)
  const danSide = () => { const D = CH.dan.P.Torso.getWorldPosition(v3()), { F } = frame(CUR); return { P: D.clone().addScaledVector(F, 3.4).add(v3(0, 0.5, 0)), L: D.clone().add(v3(0, 0.7, 0)) }; };
  V[12] = { look: 'fflight22', wide: 40, fov: 60, cam: danSide, run(t) { CH.dan.g.userData.noArmFix = false; CUR = highHold(t); people(CUR, t);
      const m = CH.dan.P.Torso.children.filter(n => n.isMesh).map(n => n.name); const B = SET.partBox('dan', 'Torso'); once('s12', 'torso meshes', m, 'torso h', B.h.map(x => +x.toFixed(3)), 'arm h', SET.partBox('dan', 'ArmL').h.map(x => +x.toFixed(3))); } };
  V[13] = { look: 'fflight22', wide: 40, fov: 60, cam: danSide, run(t) { CUR = highHold(t); people(CUR, t); CH.dan.g.userData.noArmFix = true; } };
  // 14: THE BEDROOM GRAB feasibility (line 20): the Long Man in the street behind the back wall, the thumb-down hold round Mia
  // (upright, torso 0.9 m over the floor under the sill = the lift's first frame). Measures where the arm crosses the wall plane
  // vs the window opening (x -0.75..0.75, y 1.45..2.75 room-local) and the finger clearance to both kids.
  V[14] = { look: 'fbed22', wide: 14, fov: 85, cam: () => ({ P: SET.bd(1.6, 1.3, 1.6), L: SET.bd(-0.2, 1.3, -2.2) }), run(t) {
      const bd = SET.bd, O = bd(0, 0, 0), C = bd(0, 0.92, -1.85), n = v3(0, 0, 1);
      SET.grabbed22('mia', C, LM.bodyRy(n), t, { anchor: 'torso', arms: 'up', kick: 0.3 });
      SET.floorLie22 && SET.floorLie22('dan', bd(0.05, 0, -0.42), v3(1, 0, 0), t, { face: 'scared', turn: -0.3 });
      const res = [];
      for (const [lz, dr, hp, sp] of [[-12, -1.2, 0.5, 0.35], [-9, -2.0, 0.8, 0.45], [-7, -3.2, 1.0, 0.55]]) {
        const base = { p: bd(0, -3.9, lz), ry: PI, drop: dr, hip: hp, spine: sp, neck: 0.1, head: [0.5, 0], legs: { L: bd(-1.4, -3.9, lz - 1.5), R: bd(1.4, -3.9, lz + 0.8) } };
        const H = LM.holdArm(SIDE, C, n, { close: 1, ...HOLD }); LM.pose({ ...base, arms: { R: H, L: { atRel: v3(-2, -15, 1), curl: 0.5 } } });
        const segs = LM.fingerSegs(SIDE); { const fa = LM.N.ForeArmR, hd = LM.N.HandR; segs.push({ name: 'forearm', a: fa.getWorldPosition(v3()), b: hd.getWorldPosition(v3()), r: 0.3 }); }
        let worst = 9, who = ''; for (const g of segs) { const a = g.a.clone().sub(O), b = g.b.clone().sub(O); const zw = -2.9; if ((a.z - zw) * (b.z - zw) > 0) continue;
          const u = (zw - a.z) / (b.z - a.z), x = a.x + u * (b.x - a.x), y = a.y + u * (b.y - a.y); const m = Math.min(0.75 - Math.abs(x), y - 1.45, 2.75 - y) - g.r; if (m < worst) { worst = m; who = g.name + ' x' + x.toFixed(2) + ' y' + y.toFixed(2); } }
        const wr = LM.hand(SIDE).sub(O);
        res.push({ lz, opening: +worst.toFixed(2), who, wrist: f3(wr), reach: +LM.N.ShoulderR.getWorldPosition(v3()).distanceTo(H.at).toFixed(1), mia: clear(SIDE, ['mia']).d, dan: clear(SIDE, ['dan']).d }); }
      once('s14', res); } };
  // DEBUG 15: the release at s 1.90 (the measured minimum), close on Daniel's head; per-s clearances printed
  V[15] = { look: 'fnight', wide: 30, fov: 60, cam: () => { const D = CH.dan.P.HeadMesh.getWorldPosition(v3()), { F, R } = frame(CUR); return { P: D.clone().addScaledVector(F, 3.0).addScaledVector(R, -1.5).add(v3(0, 0.8, 0)), L: D.clone() }; },
    run(t) { if (!LOG.s15) { LOG.s15 = 1; const rows = []; for (let s = 1.75; s <= 2.3; s += 0.05) { release(t, s); rows.push([+s.toFixed(2), clear(SIDE, ['mia']).d, clear(SIDE, ['dan']).d, clear(SIDE, ['dan']).who]); } console.warn('RV22 s15', JSON.stringify(rows)); }
      release(t, 1.9); } };
  for (const [i, v] of Object.entries(V)) {
    const SB = { tag: 'rv22', P: [0, 2, 0], L: [0, 1, -5], drift: 0, fov: v.fov };
    T.SHOTS[i] = (u, tt) => {
      LM.reset(); LM.root.visible = true; LM.root.userData.qaHeldBy = null; SET.stone22({});
      try { v.run(tt); } catch (e) { once('ERR' + i, String(e.stack).slice(0, 700)); }
      let c = null; try { c = v.cam(); } catch (e) { once('CAMERR' + i, String(e.stack).slice(0, 300)); c = { P: tn(0, 30, 30), L: tn(0, 20, 0) }; }
      SB.P = c.P.toArray(); SB.L = c.L.toArray(); look(v.look, c.L); shadowWide(v.wide || 26); cam();
    };
    T.SUB[i] = [SB];
  }
}
