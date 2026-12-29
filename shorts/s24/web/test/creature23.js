// s23 CREATURE PROOF (web/story/m23/creature23.js on assets/t23_parrot.glb + t23_worm.glb). Fixed test lenses replace lines 0..N
// on the setup stub street (the road z -1.5 .. -9.5, y 0); R6 Daniel / Mia for scale. Every measure prints 'C23 <key> ...'.
//   TEST=creature23 STILLS=<dir> SHOTS=0,1,... FRAC=0.5 node src/render.js stills 540 960
//   T0= T1= TEST=creature23 node src/render_range.js video 360 640 24      (the action views animate over their line's span)
//   TEST=creature23 LINES=a-b STEP=0.0333 node src/qa22.js                 (the contact views: zero overlaps)
import { WORM23G, creatures23 } from '../story/m23/creature23.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, SET, CH, world } = E; const smt = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const { PAR, WORM } = creatures23(E, null);
  const LOG = {}, once = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('C23', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const f3 = p => p.toArray().map(x => +x.toFixed(2));
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const hideAll = () => { for (const id of Object.keys(CH)) CH[id].g.visible = false; };
  const G0 = 0.0, C = v3(0, G0, -5.5);         // the creature spot on the road
  const at = (x, y, z) => C.clone().add(v3(x, y, z));
  const stand = (id, p, ry, t, o = {}) => { E.S(id, p, ry, { t, face: o.face || 'normal', calm: true, ...o }); if (SET.groundFeet) SET.groundFeet(id, () => p.y); return CH[id]; };
  const torsoBox = id => SET.partBox(id, 'Torso');
  // place a person so its Torso centre sits at c (facing ry)
  const placeTorso = (id, c, ry, t, o = {}) => { E.S(id, v3(0, 0, 0), ry, { t, face: o.face || 'scared', calm: true, ...o }); const g = CH[id].g; g.updateMatrixWorld(true);
    if (o.lay) { const tc0 = CH[id].P.Torso.getWorldPosition(v3()), ax = v3(1, 0, 0).applyQuaternion(g.quaternion), qq = new THREE.Quaternion().setFromAxisAngle(ax, -o.lay);
      g.position.sub(tc0).applyQuaternion(qq).add(tc0); g.quaternion.premultiply(qq); g.updateMatrixWorld(true); }
    const tc = CH[id].P.Torso.getWorldPosition(v3()); g.position.add(c.clone().sub(tc)); g.updateMatrixWorld(true); return CH[id]; };
  PAR.reset(); if (WORM) WORM.reset();
  // measured once
  PAR.pose(PAR.perch({ p: at(0, 0, 0) })); { const b = PAR.box(); once('perched', 'h', +(b.max.y - G0).toFixed(2), 'len z', +(b.max.z - b.min.z).toFixed(2), 'w', +(b.max.x - b.min.x).toFixed(2), 'wingClear', PAR.wingClear()); }
  PAR.pose({ p: at(0, 0, 0), wing: 1, pitch: 1.45, bodyY: 4 }); { const b = PAR.box(); once('spread', 'span', +(b.max.x - b.min.x).toFixed(2), 'len', +(b.max.z - b.min.z).toFixed(2)); }
  PAR.reset();

  const dur = i => { const L = E.TIMING && E.TIMING[i]; return L ? (L.end - L.start) : 3; };
  const F = PI;   // ry that faces the parrot toward +z (the lens side of the stub street)
  const views = {
    // ---------------- turnaround (day, neutral), Daniel + Mia for scale
    0: { look: 'fday', wide: 30, P: () => at(0.5, 4.5, 21), L: () => at(0, 4.0, 0), run(t) { PAR.pose(PAR.perch({ p: at(0, 0, 0), ry: F, t, look: [0.1, 0.0] })); stand('dan', at(-3.6, 0, 2.0), 0.3, t); stand('mia', at(3.4, 0, 2.4), -0.3, t); } },
    1: { look: 'fday', wide: 30, P: () => at(21, 4.5, 0.5), L: () => at(0, 4.0, 0), run(t) { PAR.pose(PAR.perch({ p: at(0, 0, 0), ry: 0, t })); stand('dan', at(2.5, 0, -4.0), PI / 2, t); } },
    2: { look: 'fday', wide: 30, P: () => at(-12, 7.5, 15), L: () => at(0, 3.8, 0), run(t) { PAR.pose(PAR.perch({ p: at(0, 0, 0), ry: 0, t })); stand('dan', at(-4, 0, 3), -2.4, t); } },
    3: { look: 'fday', wide: 30, P: () => at(15, 3.5, 15), L: () => at(0, 4.0, 0), run(t) { PAR.pose(PAR.perch({ p: at(0, 0, 0), ry: F, t, look: [0.2, 0.3] })); stand('dan', at(3.5, 0, 3.0), -0.6, t); stand('mia', at(4.8, 0, 2.0), -0.9, t); } },
    // ---------------- head close (beak open, one eye narrowed) / tilt down
    4: { look: 'fday', wide: 20, fov: 50, P: () => at(4.8, 8.0, 6.8), L: () => at(0, 7.3, 1.0), run(t) { PAR.pose({ ...PAR.perch({ p: at(0, 0, 0), ry: F, t, look: [0.1, -0.3] }), beak: 0.9, eye: { R: 0.5 } }); } },
    5: { look: 'fday', wide: 20, fov: 50, P: () => at(-5.5, 6.6, 5.0), L: () => at(0, 6.8, 0.6), run(t) { PAR.pose(PAR.tiltDown(1.2, 0, { p: at(0, 0, 0), ry: F, eye: 'L' })); } },
    // ---------------- spread wings (flight, from above / the dive)
    6: { look: 'fday', wide: 40, P: () => at(3, 24, 16), L: () => at(0, 6, -1), run(t) { const fc = PAR.flapCycle(0.15); PAR.pose({ p: at(0, 0, 0), bodyY: 6, pitch: 1.45, wing: 1, ...fc, tail: { pitch: 1.5, fan: 0.8 }, legs: { L: { pitch: -0.9, bend: 1.7, foot: 0.8, curl: 0.6 }, R: { pitch: -0.9, bend: 1.7, foot: 0.8, curl: 0.6 } } }); stand('dan', at(-6, 0, 6), 0.4, t); } },
    7: { look: 'fday', wide: 40, P: () => at(-17, 3.0, 9), L: () => at(0, 6.5, 0), run(t) { PAR.pose(PAR.dive({ from: at(0, 16, -30), to: at(0, 0, 4) }, 0.85)); stand('dan', at(-2, 0, 7), 0.3, t); } },
    // ---------------- folded wing close + feet close
    8: { look: 'fday', wide: 20, fov: 55, P: () => at(7.5, 4.0, 4.5), L: () => at(1.2, 3.0, -0.5), run(t) { PAR.pose(PAR.perch({ p: at(0, 0, 0), ry: F, t })); } },
    9: { look: 'fday', wide: 15, fov: 55, P: () => at(2.6, 1.2, 4.2), L: () => at(0.4, 0.5, 0), run(t) { PAR.pose(PAR.perch({ p: at(0, 0, 0), ry: F, t })); stand('dan', at(-1.8, 0, 3.2), 2.6, t); } },
    // ---------------- the grab / carry: Daniel's torso between both feet
    10: { look: 'fday', wide: 20, fov: 55, P: () => at(5.5, 3.2, 6.5), L: () => at(0, 3.6, 0.2), run(t) {
        const pp = { p: at(0, 2.2, 0), ry: F, pitch: 0.85, bodyY: 2.0 }; const G = PAR.gripFrame(pp);
        placeTorso('dan', G.c, G.ry, t, { armsUp: 0 }); SET.qaState22 && SET.qaState22('dan', 'air'); PAR.root.userData.qaHeldBy = 'dan';
        const B = torsoBox('dan'); PAR.pose(PAR.carry({ ...pp, t, box: B, close: 1 }));
        once('grip', 'L', +PAR.gripClear('L', B).toFixed(3), 'R', +PAR.gripClear('R', B).toFixed(3)); } },
    11: { look: 'fday', wide: 30, P: () => at(9, 4.5, 10), L: () => at(0, 4.2, 0), run(t) {
        const pp = { p: at(0, 2.2, 0), ry: F, pitch: 0.85, bodyY: 2.0 }; const G = PAR.gripFrame(pp);
        placeTorso('dan', G.c, G.ry, t); PAR.root.userData.qaHeldBy = 'dan'; const B = torsoBox('dan'); PAR.pose(PAR.carry({ ...pp, t, box: B, close: 1 })); } },
    // ---------------- THE WORM (risen out of a hole in the road; Daniel for scale), mouth open / closed, the lunge, under-street
    12: { look: 'fday', wide: 30, P: () => at(4, 3.0, 19), L: () => at(0, 6.5, 0), run(t) { WORM.pose({ base: at(0, 0, 0), rise: 1, mouth: 0.0, sway: 0.8 }); stand('dan', at(2.6, 0, 2.4), 2.8, t); stand('mia', at(-2.6, 0, 2.0), -2.8, t); } },
    13: { look: 'fday', wide: 20, fov: 50, P: () => at(3.5, 14.5, 7.5), L: () => at(0, 12.6, 0.2), run(t) { WORM.pose({ base: at(0, 0, 0), rise: 1, mouth: 1, lean: v3(0, 0, 0.8), aim: at(3.5, 14, 8), bend: 0.4 }); } },
    14: { look: 'fday', wide: 20, fov: 50, P: () => at(3.0, 13.8, 6.0), L: () => at(0, 12.8, 0), run(t) { WORM.pose({ base: at(0, 0, 0), rise: 1, mouth: 0, lean: v3(0, 0, 0.6), aim: at(3, 14, 6), bend: 0.3 }); } },
    15: { look: 'fday', wide: 30, P: () => at(16, 5.0, 8), L: () => at(0, 6.0, 0), run(t) { WORM.pose(WORM.lunge(1, 0, { base: at(0, 0, 0), target: at(0, 1.5, 7) })); stand('dan', at(0, 0, 7.5), PI, t); once('lungeTop', +WORM.topY().toFixed(2)); } },
    16: { look: 'fday', wide: 20, fov: 55, P: () => at(5.5, 2.2, 6.5), L: () => at(0, 3.0, 0), run(t) { WORM.pose({ base: at(0, 0, 0), rise: 0.25, mouth: 0.6 }); stand('dan', at(2.8, 0, 2.6), 2.4, t); } },
    17: { look: 'fday', wide: 30, P: () => at(4, 3.5, 22), L: () => at(0, 6.5, 0), run(t) { WORM.pose({ base: at(-2.5, 0, 0), rise: 1, mouth: 1, lean: v3(0, 0, 1.2), aim: at(4, 6, 22), bend: 0.35, sway: 1.2 }); PAR.pose(PAR.perch({ p: at(4, 0, -1), ry: F + 0.6, t })); stand('dan', at(0.5, 0, 4), 2.9, t); once('wormTop', +WORM.topY().toFixed(2), 'parrotTop', +PAR.box().max.y.toFixed(2)); } },
    // ================= ACTION CLIPS (local time t over the line's span) =================
    // A (line 33, 6.2 s): dive -> talons strike the cobbles in front of Pike -> he falls back onto the cobbles -> the parrot stands
    //   over him, its feet either side of his chest, toes close round torso + arms as it lifts -> climbs away carrying him (face up)
    33: { look: 'fday', wide: 40, P: () => at(-2.5, 2.2, 10.5), L: () => at(-1.5 - 6 * T.liftA ** 2, 3.0 + 6.5 * T.liftA, 0), clip: 1, run(t, OV = {}) {
        const PK = CH.dad ? 'dad' : 'dan', ry = PI / 2, ryP = -PI / 2 + 0.25, X0 = at(-1.2, 0, 0), cov = at(1.1, 0, 0);
        const td = 2.1, tf0 = 1.9, tf1 = 2.5, tc0 = 2.5, tc1 = 3.15, tl = 3.2, tz = 3.55;
        const fall = smt(tf0, tf1, t), lift = smt(tl, 6.3, t); T.liftA = lift;
        // Pike: standing -> falling back (a body rotation about his torso, then lowered to the cobbles) -> lying -> carried
        const laid = (lay) => { placeTorso(PK, v3(0, 0, 0), ryP, 0, { lay, face: 'scared' }); const g = CH[PK].g; g.updateMatrixWorld(true);
          let lo = Infinity; for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) { const Bp = SET.partBox(PK, k); lo = Math.min(lo, Bp.c.y - Math.abs(Bp.ax[0].y) * Bp.h[0] - Math.abs(Bp.ax[1].y) * Bp.h[1] - Math.abs(Bp.ax[2].y) * Bp.h[2]); }
          return lo; };
        let c0;
        if (t < tf0) { stand(PK, X0, ryP, t, { face: 'scared' }); SET.qaState22 && SET.qaState22(PK, null); }
        else { const lay = -PI / 2 * fall, lo = laid(lay), fwd = v3(-Math.sin(ryP), 0, -Math.cos(ryP));
          // torso centre: from standing height to lying (its lowest corner on the street), drifting back the way he falls
          const stc = (() => { stand(PK, X0, ryP, t, { face: 'scared' }); CH[PK].g.updateMatrixWorld(true); return SET.partBox(PK, 'Torso').c.clone(); })();
          laid(lay); const tcNow = CH[PK].P.Torso.getWorldPosition(v3());
          const target = stc.clone().addScaledVector(fwd, -1.1 * fall); target.y = G0 + (tcNow.y - lo);           // lowest corner exactly on the street
          c0 = target;
          if (lift > 0) c0 = target.clone().add(v3(-11 * lift * lift, 9.0 * lift, 0));
          placeTorso(PK, c0, ryP, 0, { lay, face: 'scared' });
          SET.qaState22 && SET.qaState22(PK, t < tf1 || lift > 0 ? 'air' : null); }
        PAR.root.userData.qaHeldBy = PK;
        const B = PAR.heldBox(PK);
        const K = { ry, pitch: 1.0, bodyY: 2.0, drop: 2.25, ahead: 0.0, ...(OV.K || {}) };
        const dv = PAR.dive({ from: at(12, 7.5, 0), to: at(1.9, 0, 0), ry }, smt(0, td, t) * 0.999 + 0.0005);
        const st = PAR.strike({ at: cov, ry, t }, smt(td - 0.3, td + 0.1, t));
        const cc = (t > tc0 - 0.05) ? (B.c) : null;
        let pose = PAR.mix(dv, st, smt(td - 0.35, td, t));
        // between the strike and the grip the parrot hops UP and comes down over him (feet clear of his legs on the way)
        const hop = 1.6 * Math.sin(PI * smt(tc0, tc1, t)), Bh = { c: B.c.clone().add(v3(0, hop, 0)), ax: B.ax, h: B.h };
        if (cc) { const cr = PAR.carry({ ...K, p: PAR.carryP(Bh.c, K), t, box: Bh, avoid: [PAR.heldBox(PK, ['Head']), PAR.heldBox(PK, ['LegL', 'LegR'])], close: smt(tl - 0.1, tz, t) });
          pose = PAR.mix(pose, cr, smt(tc0, tc1, t));
          const lf = 1.3 * Math.sin(PI * smt(tc0, tc1, t)); for (const S of ['L', 'R']) if (pose.legs && pose.legs[S] && pose.legs[S].at) pose.legs[S].at = pose.legs[S].at.clone().add(v3(0, lf, 0)); }
        PAR.pose(pose);
        if (t > tz) { const g = Math.min(PAR.gripClear('L', B), PAR.gripClear('R', B)); LOG.minGrip = Math.min(LOG.minGrip ?? 9, g); }
        if (!T.STILL && t > td - 0.4) for (const k of ['Head', 'Torso', 'LegL', 'LegR']) { const r = PAR.obbClear(SET.partBox(PK, k)); if (r.m < -0.04) once('dbgA' + k + Math.round(t * 10), +t.toFixed(2), k, r); }
        if (t > 6.0) once('clipA', 'min grip clearance', +(LOG.minGrip ?? 0).toFixed(3)); } },
    // B (line 10, 4.6 s): perched; head tilts down at the street, one eye narrows; then the call (beak wide)
    21: { look: 'fday', wide: 20, fov: 50, P: () => at(7.5, 7.2, 9.5), L: () => at(0, 6.6, 0), clip: 1, run(t) {
        const tilt = PAR.tiltDown(t, 0.4, { p: at(0, 0, 0), ry: F + 0.5, eye: 'R' });
        PAR.pose(PAR.call(t, 2.7, 1.3, { base: tilt })); } },
    // C (line 12, 4.3 s): netted on the cobbles, thrashing; ONE claw shoots out at Daniel's chest (0.3 s), he stumbles back; then the
    //   claw opens and reaches, not grabbing
    36: { look: 'fday', wide: 25, fov: 60, P: () => at(9, 2.6, 9), L: () => at(-0.5, 2.2, -0.5), clip: 1, run(t) {
        const ry = -PI / 2 + 0.15, pp = at(-3.5, 0, 0); const back = smt(1.05, 1.6, t);
        const dp = at(3.0 + 0.9 * back, 0, 0.3); stand('dan', dp, PI / 2, t, { face: 'scared' }); CH.dan.g.updateMatrixWorld(true);
        const chest = SET.partBox('dan', 'Torso').c.clone().add(v3(-1.25, 0, 0));
        const a = PAR.netThrash(t, { p: pp, ry, t0: 0.9, fast: 0.3, side: 'R', target: chest });
        const b = PAR.reachOpen(t, { p: pp, ry, side: 'R', target: chest.clone().add(v3(0.3, 0.1, 0)), sole: v3(-1, -0.2, 0).normalize() });
        PAR.pose(PAR.mix(a, b, smt(2.6, 3.1, t))); } },
    // D (line 34, 4.1 s): Daniel hangs from the right foot (toes closed round his raised hands); the parrot bursts up; the worm shoots
    //   up out of the drain under him, mouth wide, and snaps shut on air just under his sneakers; then sinks back
    34: { look: 'fday', wide: 40, P: () => at(3.0, 1.6, 10.5), L: () => at(0.2, 4.6 + 3.0 * (T.buD || 0), 0), clip: 1, run(t) {
        const ry = PI / 2 - 0.12, pp = at(0.8, 0, 0), hole = at(-0.2, 0, -0.3);
        const tb = 0.5, dur = 2.6, bu = smt(tb, tb + dur, t); T.buD = bu;
        // Daniel: arms straight up, hands at the hang point under the right foot. At t = 0 his sneakers are on the street (the bird
        // hovers so he stands on tiptoe holding the claw), then he is lifted with the bird
        const hang = (pose) => { PAR.pose(pose); const hp = PAR.hangPoint('R');
          placeTorso('dan', v3(0, 0, 0), ry + PI / 2, t, { armsUp: 1, face: 'scared' }); CH.dan.g.updateMatrixWorld(true);
          const hl = SET.partBox('dan', 'ArmL'), hr = SET.partBox('dan', 'ArmR'), up = v3(0, 1, 0);
          const handTop = b => b.c.clone().addScaledVector(up, Math.abs(b.ax[0].y) * b.h[0] + Math.abs(b.ax[1].y) * b.h[1] + Math.abs(b.ax[2].y) * b.h[2]);
          const top = handTop(hl).add(handTop(hr)).multiplyScalar(0.5);
          CH.dan.g.position.add(hp.clone().sub(top).add(v3(0, -0.08, 0))); CH.dan.g.updateMatrixWorld(true); return SET.footY('dan'); };
        const feet0ok = tt => tt < tb + 0.05;
        const f0 = hang(PAR.burst(0, tb, { p: pp, ry, h: 9, dur }).pose), lift0 = Math.max(0, G0 - f0);
        const bt = PAR.burst(t, tb, { p: pp.clone().add(v3(0, lift0, 0)), ry, h: 9, dur });
        hang(bt.pose);
        SET.qaState22 && SET.qaState22('dan', feet0ok(t) ? null : 'air'); PAR.root.userData.qaHeldBy = 'dan';
        const HB = PAR.heldBox('dan', ['ArmL', 'ArmR']); const hb = { c: HB.c.clone().addScaledVector(HB.ax[1], HB.h[1] * 0.75), ax: HB.ax, h: [HB.h[0], HB.h[1] * 0.25, HB.h[2]] };
        PAR.pose({ ...bt.pose, legs: { ...bt.pose.legs, R: { ...bt.pose.legs.R, grip: { box: hb, close: 1, avoid: [PAR.heldBox('dan', ['Head'])] } } } });
        // the worm: out of the drain under him, head chasing his sneakers; shut (>= 0.25 s) 0.7 m under them at tS; back down
        const feet = SET.footY('dan'), tS = 2.6, tUp = 1.5;
        const fx = SET.partBox('dan', 'Torso').c; const lean = v3(fx.x - hole.x, 0, fx.z - hole.z);
        const feetAt = tt => { const u2 = smt(tb, tb + dur, tt); return feet + (u2 - bu) * 9; };   // his sneakers at time tt (rises with the bird)
        const headY = tt => feetAt(tt) - 1.15;
        const up2 = smt(tUp, tS, t), dn = smt(tS + 0.3, tS + 1.55, t);
        const wantY = (t < tS ? headY(t) * up2 + (-4) * (1 - up2) : headY(tS)) * (1 - dn) + (-4.6) * dn;
        const rise = Math.max(-0.35, (wantY - hole.y) / WORM23G.height);
        WORM.pose({ base: hole, rise, lean, mouth: smt(tUp, tUp + 0.35, t) * (1 - smt(tS - 0.28, tS, t)), sway: 0 });
        for (const k of ['Torso', 'LegL', 'LegR']) { const r = WORM.obbClear(SET.partBox('dan', k)); if (r.m < -0.04) once('dbgD' + k + Math.round(t * 5), +t.toFixed(2), k, r, 'rise', +rise.toFixed(2)); }
        if (Math.abs(t - tS) < 0.02) { const mc = WORM.mouthC(); LOG.snapGap = feet - mc.y; }
        if (t > 3.9) once('clipD', 'sneakers above the shut mouth top at the snap (m)', +(LOG.snapGap ?? -9).toFixed(2)); } },
    // E (line 30, 3.8 s): the worm rises out of the hole, the mouth opens; then lunges at Daniel
    30: { look: 'fday', wide: 40, P: () => at(4, 1.8, 6.5), L: () => at(-2.5, 6.5, 0), clip: 1, run(t) {
        const hole = at(0, 0, 0); stand('dan', at(-6.5, 0, 0.5), -PI / 2 + 0.6, t, { face: 'scared' });
        const r = WORM.riseOut(t, 0.15, { base: hole, dur: 1.6, mouthAt: 1.4 });
        const l = WORM.lunge(t, 2.5, { base: hole, target: at(-6.5, 2.5, 0.5), reach: 2.2, dur: 0.7 });
        WORM.pose(WORM.mix(r, l, smt(2.45, 2.75, t))); } },
    // F (line 2, 3.7 s): landing (wings flare then fold, legs reach down, settles)
    19: { look: 'fday', wide: 30, P: () => at(9, 3.5, 9.5), L: () => at(0, 5.0, 0), clip: 1, run(t) {
        const u = smt(0.2, 2.6, t); const ld = PAR.land({ p: at(0, 0, 0), ry: F - 0.6, h: 4.5, t }, u); PAR.pose(ld); stand('dan', at(5, 0, 1.2), -0.8, t); } },
    // G (line 5, 3.7 s): bread: leans down from its perch, beak opens to take a loaf held up at the baker's hands, back up
    27: { look: 'fday', wide: 25, P: () => at(9, 3.5, 9), L: () => at(1, 4.5, 1), clip: 1, run(t) {
        // the baker stands where the leaning beak comes down: 0.9 m out past the beak tip, hands raised under it
        const B = CH.baker ? 'baker' : 'mom', bo = { p: at(-0.5, 0, -2.2), ry: F + 0.5, t0: 0.5, t1: 2.6 };
        PAR.pose(PAR.bread(2.0, bo)); const bk = PAR.beakTip(), dir = v3(bk.x - bo.p.x, 0, bk.z - bo.p.z).normalize();
        const bp = v3(bk.x, G0, bk.z).addScaledVector(dir, 1.0); stand(B, bp, Math.atan2(dir.x, dir.z), t, { face: 'happy', armsUp: 0.8 });
        PAR.pose(PAR.bread(t, bo)); once('bread', 'beak tip y', +bk.y.toFixed(2)); } },
    // H (line 18, 3.7 s): a waddle with PLANTED feet (foot slide measured), then the idle call (36)
    18: { look: 'fday', wide: 30, P: () => at(-3, 3.0, 9.5), L: () => at(1.5, 4.2, 0), clip: 1, run(t) {
        const wp = PAR.walkPose(t, { from: at(4, 0, 0), ry: PI / 2, t0: 0.2, steps: 4, T: 0.65, L: 1.5 });
        PAR.pose(PAR.call(t, 3.0, 0.7, { base: wp }));
        const fl = PAR.foot('L'), fr = PAR.foot('R'); const prev = LOG.fp; LOG.fp = { t, fl: fl.clone(), fr: fr.clone() }; if (prev && prev.t > t) LOG.slide = 0;
        if (prev && t > prev.t && t - prev.t < 0.06) for (const [a, b] of [[prev.fl, fl], [prev.fr, fr]]) { if (Math.abs(a.y - b.y) < 0.002 && a.y < at(0, 0.32, 0).y) { LOG.slide = Math.max(LOG.slide ?? 0, Math.hypot(a.x - b.x, a.z - b.z)); } }
        if (t > 3.6) once('clipH', 'max planted-foot slide per frame (m)', +(LOG.slide ?? 0).toFixed(4)); } },
  };
  const clashLog = (tag, id, root) => { const ms = []; root.traverse(n => { if (n.isMesh && n.visible) ms.push(n); }); const r = {};
    for (const c of SET.clashWorld(id, ms, { tol: 0.05 })) { const k = c.part.split('.')[1] + '/' + c.mesh; r[k] = Math.max(r[k] || 0, c.d); }
    LOG['cl_' + tag] = LOG['cl_' + tag] || {}; for (const [k, d] of Object.entries(r)) LOG['cl_' + tag][k] = Math.max(LOG['cl_' + tag][k] || 0, d); };
  T.CLASH = () => console.warn('C23 clash ' + JSON.stringify(Object.fromEntries(Object.entries(LOG).filter(([k]) => k.startsWith('cl_')))));
  // stills of clip A at fixed moments from a 3/4 lens (strike, closing, closed, lifting, carried)
  [[20, 1.5], [22, 2.05], [23, 2.4], [24, 3.0], [26, 3.8]].forEach(([k, tt]) => { views[k] = { look: 'fday', wide: 30, P: () => at(-6.5, 2.6, 6.2), L: () => at(-0.5, 2.8 + Math.max(0, tt - 2.45) * 2.0, -0.3), run(t) { T.STILL = 1; views[33].run(tt); } }; });
  const SWEEP = [{ t: 1.9 }, { t: 2.2 }, { t: 2.5 }, { t: 2.8 }, { t: 3.1 }];
  if (T.SWEEP !== 0) [20, 22, 23, 24, 26].forEach((k, i) => { views[k] = { look: 'fday', wide: 30, P: () => at(-3, 2.0, 9.0), L: () => at(-1.2, 2.0, 0), run(t) { T.STILL = 1; views[33].run(SWEEP[i].t ?? 3.0, SWEEP[i]); } }; });
  [[28, 2.4], [29, 3.0]].forEach(([k, tt]) => { views[k] = { look: 'fday', wide: 30, P: () => at(1.5, 1.5, 7.0), L: () => at(-1.2, 2.2 + Math.max(0, tt - 2.45) * 2.0, -0.3), run(t) { T.STILL = 1; views[33].run(tt); } }; });
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'c23', P: [0, 2, 0], L: [0, 1, -5], drift: 0, fov: v.fov };
    T.SHOTS[i] = (u, tt) => {
      hideAll(); PAR.reset(); if (WORM) WORM.reset(); PAR.root.userData.qaHeldBy = undefined; T.STILL = 0;
      try { v.run(tt, u); } catch (e) { once('ERR' + i, String(e.stack).slice(0, 700)); }
      const P = v.P(), Lk = v.L(); SB.P = P.toArray(); SB.L = Lk.toArray();
      look(v.look, Lk); shadowWide(v.wide || 26);
      cam();
    };
    T.SUB[i] = [SB];
  }
}
