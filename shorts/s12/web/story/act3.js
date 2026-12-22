// s12 "The Fog Below" - ACT 3: lines 32-42 (shots S48-S60 of docs/shotlist.md): Dad screaming above, climbing down after Daniel
// with Mia, "DAD! JUMP!", he jumps, the catch (Dad by the villagers, Mia by Mom), Dad finally sleeps, the family below forever,
// Daniel under the fog every night with his hands up: "Jump. I'll catch you."
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [32, 42], shots: { i: fn }, sub: { i: [sub-shots] } })
//
// THE CUT (docs/shotlist.md S48-S60, sub-shot lists from web/test/sl12.js, staging fixed here where the shotlist marks it open):
//   32  S48  ABOVE (tstorm): Dad kneeling on the storm branch, Mia on his back, screaming down; push on "screaming"
//   33  S49  ABOVE: Dad climbs down the tip ladder (built + frame-gated here) with Mia; crane down on "climbing"
//   34  S50  below: Daniel yells up through the fog, Mom + villagers behind; crane on "fog"
//       S51  @"DAD": CRASH-IN 6 on "JUMP" (dof)
//   35  S52  ABOVE: Dad on the low rungs, looking down into the fog; push on "voice"
//   36  S53  ABOVE: "And he jumped." Dad + Mia drop off the ladder into the fog; pull-out
//   37  S54  below: the villagers catch Dad; push on "caught"
//       S55  @"Mom": Mom lifts Mia into a hug (restaged out on the open side of the square: shotlist 'OPEN, BLOCKED' fixed)
//   38  S56  dissolve: Dad asleep on the grass by the picnic table, Mom + Mia kneeling by him, Daniel standing
//   39  S57  the four in front of the village house; pull-out on "Forever"
//   40  S58  dissolve: Daniel alone at the catch spot, the hands come up on "hands"; pull-out on "stand", tilt on "fog"
//   41  S59  ABOVE (tnight): a kid clinging under the storm branch; push on "tight"
//   42  S60  Daniel arms up, looking into the lens; CRASH-IN 7 on "catch"
// Crash-ins: JUMP (34), catch (42). Dissolves: 38, 40. No shake. Mom wears the bracelet in every frame she is in.
export default function act3(E) {
  const { B, v3, PI, SET, S, CH, look, clamp, lerp, THREE } = E;
  const A0 = 32, A1 = 42;
  const M = SET.MAP, TM = E.TIMING.timing;
  const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; console.warn(`act3: no word ${w} in line ${i}`); return TM[i].start; };
  const LS = i => TM[i].start;
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DR = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };
  const A = v => v.toArray ? v.toArray().map(x => +x.toFixed(2)) : v;
  const faceTo = (p, q) => Math.atan2(q.x - p.x, q.z - p.z) + PI;
  // ---- frames (as in docs/shotlist.md "Coordinates")
  const sb = SET.storm, sd = sb.dir, sside = v3(-sd.z, 0, sd.x);
  const st = (a, b, h, u = 0.5) => sb.at(u).addScaledVector(sside, a).addScaledVector(sd, b).add(v3(0, h, 0));
  const C = M.Catch, c = (dx, dy, dz) => v3(C.x + dx, dy, C.z + dz);
  const warm = (p, k = 2.5, off = v3(1.5, 2.5, 2.5)) => { E.warm.position.copy(p).add(off); E.warm.intensity = k; };
  const rainStorm = (cp, k = 1) => { SET.wind(k, { still: ['homeStorm'] }); SET.rain({ c: cp.clone().setY(Math.max(cp.y - 8, 30)), r: 18, h: 26, n: 2000, k, wind: [0.25, 0.08] }); };
  const vlook = (p, k = 2.5, off) => { look('below', p); warm(p, k, off || v3(-1.5, 2.5, -3)); };

  // ---- frame gating: what this act builds is drawn only in frames whose shot called show()
  const gate = o => { o.userData._t = -1; Object.defineProperty(o, 'visible', { configurable: true, get() { return o.userData._t === E.T; }, set() {} }); return o; };
  const show = (...os) => { for (const o of os) if (o) o.userData._t = E.T; };

  // ---- the climb-down ladder off the storm branch tip (lines 33-36; shotlist S49 note: the act builds it and gates it)
  // HUNT (30-42): it hung off the very tip, between the bare tip forks: Dad's head went through a fork tube (33). Now it hangs off
  // the branch's +side face at u 0.92 (1.4 u short of the forks, 4.7 u from the u 0.66 stub), header board on the branch top;
  // Dad climbs on its outer face with his back (and Mia's face) to the +side lenses
  const tipLad = SET.kit.ladder(sb.at(0.92).addScaledVector(sside, sb.w / 2 + 0.04), 6.5, Math.atan2(sside.x, sside.z));
  gate(tipLad.g);
  const tl = u => tipLad.at(u);
  // HUNT: on the ladder Mia's default ride (arms 1.9 rad forward-up, 0.46 up) laid her arms across Dad's face in every lens; she
  // rides lower here with her arms round his shoulders, and Dad's head turns out toward the tip-side lens (o.hy)
  const ladderRide = (u, lt, o = {}) => { const c = SET.climbOn('dad', tipLad, u, lt, { face: o.face, still: o.still, headX: o.headX });
    if (o.hy) { c.P.Head.rotateY(o.hy); c.g.updateMatrixWorld(true); }
    SET.ridePiggy('dad', 'mia', lt, { face: o.rf, climb: true, ax: 1.45, az: -0.3, up: 0.3, headY: o.mhy ?? 0.5 });
    if (o.mup) { CH.mia.P.Head.rotateX(o.mup); CH.mia.g.updateMatrixWorld(true); } return c; };

  // ---- the villagers
  const VIL = Array.from({ length: 38 }, (_, k) => 'v' + (k + 1)).filter(id => CH[id]);
  const CATCHERS = ['v3', 'v4', 'v6', 'v8', 'v11', 'v14', 'v13', 'v15'];
  const ring = (t, o = {}) => { const ids = (o.ids || VIL).slice(0, o.n || 24), n = ids.length;
    ids.forEach((id, k) => { const a = (o.a0 ?? 0.3) + k / n * 2 * PI * (o.arc ?? 1), r = (o.r ?? 4.2) + (k % 3) * 1.25, cc = o.c || C, p = v3(cc.x + Math.sin(a) * r, 0, cc.z + Math.cos(a) * r);
      if ((o.skip || []).includes(id)) return;
      if (o.keep && !o.keep(p)) return;
      const ry = faceTo(p, o.lookAt || cc);
      if (o.up) SET.handsUp(id, p, ry, t + k * 0.37, { face: o.face || 'call', k: typeof o.up === 'number' ? o.up : 1 });
      else S(id, p, ry, { t: t + k, face: o.face || 'happy', calm: true, headX: o.headX, act: o.act ? [[0, o.act[k % o.act.length], { hold: o.hold }]] : undefined }); }); };
  const catchDir = v3(1, 0, 0);
  // HUNT: SET.handsUp left Daniel's arms in a 30 deg V with the hands under his head top (read as a shrug in 40 / 42): his arms go
  // straight up here (reach2: the block's inner face stays on the shoulder plane, clear of his head), k 0 down .. 1 up
  const armsUp = (k, lt, face, lk) => { const ch = SET.handsUp('dan', C, 0, lt, { k, face, look: lk }); if (k <= 0) return ch;
    const a = k * PI * 0.95, j = Math.sin(lt * 2.3) * 0.03 * k;
    for (const [id, sg] of [['ArmL', -1], ['ArmR', 1]]) { ch.g.updateMatrixWorld(true); const sh = ch.P[id].getWorldPosition(v3(0, 0, 0));
      SET.reach2('dan', id, sh.add(v3(sg * (0.3 * Math.sin(a) + j), -Math.cos(a), -0.1 * Math.sin(a)).multiplyScalar(2))); }
    return ch; };

  const shots = {}, sub = {};

  // ===================================================================== S48 line 32 (ABOVE) "Then I heard Dad above us, screaming my name."
  const dadK = sb.at(0.62), sideRy = Math.atan2(sside.x, sside.z) + PI;
  sub[32] = [{ tag: 'scream', P: A(st(3.8, 2.8, 1.2, 0.62)), L: A(st(0.3, -0.1, 1.25, 0.62)), drift: D0, ease: 'out', beats: [B.push('screaming', 0.8, 0.7)] }];
  shots[32] = (u, lt) => { look('tstorm', dadK); rainStorm(dadK);
    S('dad', dadK.clone().addScaledVector(sside, 0.15), sideRy, { t: lt, face: 'scream', act: [[0, 'crouch', { hold: 0.7 }]], headX: 0.35 });
    SET.ridePiggy('dad', 'mia', lt, { face: 'terror' }); warm(dadK, 7, v3(2.5, 1.8, 1.2)); E.CUR.fill = 1.45; };

  // ===================================================================== S49 line 33 (ABOVE) "He thought I was gone. He was climbing down after me, still holding Mia."
  // HUNT: with the ladder on the +side face Dad's back (and the back of Mia's head) faces +side: both lenses go round to the tip
  // side (profile: Dad's face, Mia's face, his hands on the rungs)
  // HUNT: every side / back lens on the ladder saw Mia's arms across Dad's head (blocks in a cluster, no face): 33 now looks
  // DOWN the ladder from the branch top (Mia looking up at us, the drop into the fog under them), 35 is a far wide (tiny Dad
  // over the fog sea), 36 stays the top-down jump
  const HY = 0;
  sub[33] = [{ tag: 'climbdown', P: A(sb.at(0.74).addScaledVector(sside, 0.25).add(v3(0, 3.4, 0))), L: A(tl(0.5).clone().addScaledVector(sside, 0.7)),   // HUNT: no trk (following Dad down pulled the lens onto him: face upside down) drift: D0, ease: 'inOut',
    beats: [B.push('climbing', 0.94, 0.9)] }];   // HUNT: the crane down (-12) took this lens down onto the branch top (bark filling half the frame)
  shots[33] = (u, lt) => { show(tipLad.g); look('tstorm', tl(0.4)); rainStorm(tl(0.4));
    ladderRide(0.3 + 0.22 * clamp((lt - 0.5) / 2.8), lt, { rf: 'sad', face: 'scream', hy: HY, mup: 0.45, headX: -0.25 }); warm(tl(0.4), 3.2, v3(3, 1, 2.5)); E.CUR.fill = 0.9; };

  // ===================================================================== S50 + S51 line 34 "So I yelled up through the fog, "DAD! JUMP!""
  sub[34] = [{ tag: 'yell', P: A(c(0.9, 0.9, -3.6)), L: A(c(0, 2.5, 0)), drift: D0, ease: 'out', beats: [B.crane('fog', 6, { dur: 0.7 })] },
    { at: 'dad', tag: 'jump', P: A(c(0.6, 1.4, -2.6)), L: A(c(0, 2.05, 0)), drift: D0, ease: 'out', beats: [B.crashIn('jump', 0.5, { lead: -0.06 })], dof: true }];
  shots[34] = (u, lt) => { vlook(c(0, 2, 0), 3.2, v3(0.8, 1.5, -3)); E.CUR.fill = 0.7;
    SET.yellUp('dan', C, 0, lt); S('mom', c(-1.4, 0, 2.2), 0.3, { t: lt, face: 'worried', headX: -0.5 }); SET.bracelet('mom');
    ring(lt, { n: 18, r: 5.2, a0: -0.9, arc: 0.28, face: 'worried', headX: -0.5, keep: p => p.z > C.z + 2.5 }); };   // only behind him: none near the lens

  // ===================================================================== S52 line 35 (ABOVE) "He couldn't see us. He only heard my voice."
  sub[35] = [{ tag: 'rungs', P: A(tl(0.8).clone().addScaledVector(sside, 7.5).addScaledVector(sd, 4.0).add(v3(0, 0.8, 0))), L: A(tl(0.8).clone().addScaledVector(sside, 0.6).add(v3(0, -0.6, 0))), drift: DR, ease: 'out', beats: [B.push('voice', 0.85, 0.7)] }];
  shots[35] = (u, lt) => { show(tipLad.g); look('tstorm', tl(0.8)); rainStorm(tl(0.8), 0.7);
    ladderRide(0.8, lt, { rf: 'sad', face: 'worried', still: true, headX: 0.5, hy: HY }); warm(tl(0.8), 3.2, v3(3, 0.5, 2.5)); E.CUR.fill = 0.9; };

  // ===================================================================== S53 line 36 (ABOVE) "And he jumped."
  const TJ = W(36, 'jumped');
  // HUNT: lens further out (Dad now hangs on the ladder's +side face: the old spot was on top of him)
  sub[36] = [{ tag: 'jump', P: A(tl(0.55).clone().addScaledVector(sside, 3.8).addScaledVector(sd, 2.6).add(v3(0, 2.2, 0))), L: A(tl(1.0).clone().add(v3(0, -2.2, 0))), drift: D0, ease: 'out', beats: [B.pullOut(0.05, 1.6, 0, { dur: 0.5 })] }];
  shots[36] = (u, lt, d) => { const T0 = E.T; show(tipLad.g); look('tstorm', tl(0.9)); rainStorm(tl(0.9), 0.7);
    const dy = T0 < TJ ? 0 : 6.5 * Math.pow(T0 - TJ, 2);
    ladderRide(0.8, lt, { rf: 'terror', face: 'brave', still: true, hy: HY });
    for (const id of ['dad', 'mia']) { CH[id].g.position.y -= dy; CH[id].g.position.addScaledVector(sside, Math.min(0.8, dy * 0.3)); CH[id].g.updateMatrixWorld(true); }   // off the ladder, away from the branch
    warm(tl(0.9), 3, v3(2.5, 1.5, 2.5)); E.CUR.fill = 0.9; };

  // ===================================================================== S54 + S55 line 37 "We caught him. Mom caught Mia."
  const TALL = ['v4', 'v6', 'v8', 'v11', 'v14', 'v3', 'v13', 'v15'];
  const MIAHUG = c(-3.6, 0, 3.4);              // S55: in the open square (the catchers are not staged in this sub-shot), inside the lantern-string ring
  const HUGRY = faceTo(MIAHUG, MIAHUG.clone().add(v3(-1, 0, 1.3))), hfwd = v3(-Math.sin(HUGRY), 0, -Math.cos(HUGRY)), hside = v3(Math.cos(HUGRY), 0, -Math.sin(HUGRY));
  // S55 lens: Mom's side, a little behind her, so Mia's face (lifted, facing Mom) reads past Mom's shoulder and Mom is in profile
  // HUNT: the old lens saw the back of Mia's head over half of Mom's face and no bracelet. No lens shows both faces (Mia's face is
  // in Mom's shoulder); this one shows Mom's face, the bracelet on the wrist round Mia, Mia's ponytail, Daniel behind
  const HUGCAM = MIAHUG.clone().add(v3(1.95, 2.3, 2.2)), HUGL = MIAHUG.clone().add(v3(-0.2, 1.9, 0.3));   // picked from an 8-way sweep round the pair: Mom's face, the bracelet, Mia lifted
  sub[37] = [{ tag: 'dadcatch', P: A(c(-1.5, 6.3, -5.5)), L: A(c(0, 4.0, 0)), drift: D0, ease: 'out', beats: [B.push('caught', 0.85, 0.6)] },
    { at: 'mom', tag: 'mia', P: A(HUGCAM), L: A(HUGL), drift: D0, ease: 'out', push: 0.1 }];
  shots[37] = (u, lt) => { const T0 = E.T, tag = E.CUR.tag; E.CUR.fill = 0.7;
    if (tag === 'mia') { vlook(MIAHUG.clone().add(v3(0, 1.5, 0)), 3, v3(1.5, 2.5, -2.5));
      SET.hug('mom', 'mia', MIAHUG, HUGRY, lt, { lift: true }); SET.bracelet('mom');
      const dp = MIAHUG.clone().addScaledVector(hside, 2.2).addScaledVector(hfwd, 2.0); S('dan', dp, faceTo(dp, MIAHUG), { t: lt, face: 'happy' });   // across from the lens
      ring(lt, { n: 14, r: 5, a0: -1.2, arc: 0.45, face: 'happy', c: MIAHUG, keep: p => p.distanceTo(C) > 4.2 && p.clone().sub(MIAHUG).dot(hside) > -1, act: ['cheer', 'clap', 'idle', 'relief'] });
      return; }
    vlook(c(0, 2, 0));
    SET.catchBy('dad', C, catchDir, TALL, lt, { lift: clamp((T0 - LS(37)) / 0.3), face: 'tired' });
    ring(lt, { up: 1, n: 22, r: 4.4, skip: TALL, ids: VIL.filter(v => !TALL.includes(v)), face: 'call', keep: p => !(p.z < C.z - 2.5 && Math.abs(p.x - C.x) < 4.5) }); };

  // ===================================================================== S56 line 38 "That night, Dad finally slept."
  const PIC = M.Picnic, sleepP = PIC.clone().add(v3(2.6, 0, -1.4));
  // HUNT: the old lens (y 2.5, 3.5 off) saw the top of Dad's head at the frame edge (a face rotated 90 deg); now higher, toward his head
  // HUNT: from the side (and from above) his face-up head read as a skull / a face on its side; the lens is now at his feet, so his
  // sleeping face reads upright, with Mom + Mia kneeling past his head and Daniel standing behind them
  sub[38] = [{ tag: 'sleep', P: A(sleepP.clone().add(v3(-1.9, 3.7, 0.4))), L: A(sleepP.clone().add(v3(1.3, 0.7, 0))), dis: 0.18, drift: DR, ease: 'inOut', push: 0.15 }];
  shots[38] = (u, lt) => { vlook(sleepP, 3, v3(1.2, 2.2, -2)); E.CUR.fill = 0.7;
    SET.lieAlong('dad', sleepP.clone().setY(0.5 * CH.dad.sc + 0.02), v3(1, 0, 0), lt, { face: 'closed' });
    CH.dad.P.Head.rotateX(-0.55); CH.dad.g.updateMatrixWorld(true);   // HUNT: chin down on his chest (the face tips toward the lens at his feet)
    const mi = sleepP.clone().add(v3(1.7, 0, -0.95)), mo = sleepP.clone().add(v3(1.9, 0, 1.0)), da = sleepP.clone().add(v3(2.75, 0, -0.15));   // close behind Dad's head: further back a lantern hung over his face
    S('mia', mi, faceTo(mi, sleepP), { t: lt, face: 'happy', act: [[0, 'crouch', { hold: 0.7 }]] });
    S('mom', mo, faceTo(mo, sleepP), { t: lt, face: 'happy', act: [[0, 'crouch', { hold: 0.7 }]] }); SET.bracelet('mom');
    S('dan', da, faceTo(da, sleepP), { t: lt, face: 'happy' }); };

  // ===================================================================== S57 line 39 "Now Mia and Dad live down here with Mom. Forever."
  // HUNT: at 2.4 out the family stood between the house and the lantern-string ring, so the lens (4.8 further out) sat right
  // under the string: a black lantern underside + tassel over Mom's face. Now 9 out (inside the ring), the string + house behind them
  const VH = M.VillageHome, vhOut = C.clone().sub(VH).setY(0).normalize(), vhSide = v3(-vhOut.z, 0, vhOut.x), fam = k => VH.clone().addScaledVector(vhOut, 9.0).addScaledVector(vhSide, k);
  sub[39] = [{ tag: 'family', P: A(fam(0.95).addScaledVector(vhOut, 6.3).add(v3(0, 1.8, 0))), L: A(fam(0.95).add(v3(0, 1.6, 0))), drift: D0, ease: 'out', beats: [B.pullOut('forever', 1.8, 8, { dur: 0.8 })] }];
  shots[39] = (u, lt) => { vlook(fam(0), 3, vhOut.clone().multiplyScalar(3).add(v3(0, 2.5, 0))); E.CUR.fill = 0.7;
    const ry = faceTo(fam(0), fam(0).addScaledVector(vhOut, 5));
    S('dad', fam(-1.0), ry, { t: lt, face: 'happy' }); S('mia', fam(0.3), ry, { t: lt + 1, face: 'happy', act: [[0, 'hello']] });
    S('mom', fam(1.6), ry, { t: lt + 2, face: 'happy' }); SET.bracelet('mom'); S('dan', fam(2.9), ry, { t: lt + 3, face: 'happy' }); };

  // ===================================================================== S58 line 40 "And me? Every night, I stand under the fog with my hands up."
  sub[40] = [{ tag: 'alone', P: A(c(-1.0, 1.5, -4.6)), L: A(c(0, 1.9, 0)), dis: 0.15, drift: D0, ease: 'out', beats: [B.pullOut('stand', 1.0, 10, { dur: 0.8 }), { at: 'fog', tilt: 8, dur: 0.8, ease: 'inOut' }] }];   // HUNT: was 1.4 / 6: he ended tiny
  shots[40] = (u, lt) => { vlook(c(0, 2, 0), 3, v3(-1, 2.2, -3)); E.CUR.fill = 0.7;
    armsUp(clamp((E.T - W(40, 'hands') + 0.45) / 0.45), lt, 'brave'); };   // HUNT: up 0.45 s earlier, so the hands-up reads before the cut

  // ===================================================================== S59 line 41 (ABOVE, tnight) "Because somewhere up there, a kid is holding on too tight."
  const KID = 'x2', KU = 0.77;   // HUNT: at u 0.7 the dead stub at u 0.66 (+side, low) read as a brown cube floating by his hand   // a tree-town kid whose face reads (x4's long blue bangs hid hers from below)
  sub[41] = [{ tag: 'kid', P: A(st(3.4, 0.6, -1.3, KU)), L: A(st(0, 0, -1.7, KU)), drift: D0, ease: 'out', beats: [B.push('tight', 0.82, 0.8)] }];
  shots[41] = (u, lt) => { const p = sb.at(KU); look('tnight', p); SET.cling(KID, sb, KU, lt); warm(p, 3, v3(3, -0.5, 1.5)); E.CUR.fill = 0.7; };

  // ===================================================================== S60 line 42 ""Jump. I'll catch you.""
  sub[42] = [{ tag: 'end', P: A(c(0.2, 1.3, -4.4)), L: A(c(0, 2.2, 0)), drift: D0, ease: 'out', beats: [B.crashIn('catch', 0.55, { lead: -0.06 })] }];
  shots[42] = (u, lt) => { vlook(c(0, 2, 0), 3.2, v3(0.4, 2, -3)); E.CUR.fill = 0.7; armsUp(1, lt, 'happy', 'cam'); };

  return { lines: [A0, A1], shots, sub };
}
