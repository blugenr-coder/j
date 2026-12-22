// s12 "The Fog Below" - ACT 2: engine lines 16-31 (S27-S47 of docs/shotlist.md): "Daniel. Daniel. Jump." -> the hands in the fog,
// Dad can't carry both, "Close your eyes, Dad", Daniel lets go, THE FALL through the fog, the catch, THE MONEY SHOT (the village
// under the fog ceiling), everyone who ever fell, the yellow bracelet: Mom, the hug.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [16, 31], shots: { i: fn }, sub: { i: [sub-shots] } })
//
// The cut is docs/shotlist.md section 2 (S27-S47) as written in web/test/sl12.js (SUB[16..31]); the staging is that file's, on
// the kit / cast rigs (kit12.js SET.hang / SET.hands, cast12.js SET.tumble / catchBy / handsUp / hug / reach2), with the
// fixes noted per shot below. Crash-ins here: 3 "Jump" (16), 4 "let" (20), 5 "bracelet" (29). Dissolves: 24 "Lights", 27 "to".
// No shake here (THE ONE SHAKE is S19, act1).
export default function act2(E) {
  const { B, v3, PI, SET, S, CH, look, clamp, lerp } = E;
  const A0 = 16, A1 = 31;
  const M = SET.MAP, TM = E.TIMING.timing;
  const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act2: no word ${w} in line ${i}`); };
  const LS = i => TM[i].start;
  // drift presets (shotlist 1): D0 near L, DF far L, DR dread creep
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DR = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };
  const A = v => v.toArray ? v.toArray().map(x => +x.toFixed(2)) : v;
  const faceTo = (p, q) => Math.atan2(q.x - p.x, q.z - p.z) + PI;      // ry that makes a character at p look at q
  // ---- frames (shotlist "Coordinates")
  const sb = SET.storm, sd = sb.dir, sside = v3(-sd.z, 0, sd.x);       // storm branch: side +1 = Daniel's hang side
  const st = (a, b, h, u = 0.5) => sb.at(u).addScaledVector(sside, a).addScaledVector(sd, b).add(v3(0, h, 0));
  const C = M.Catch, c = (dx, dy, dz) => v3(C.x + dx, dy, C.z + dz);
  const pol = (deg, r, y) => v3(C.x + Math.sin(deg * PI / 180) * r, y, C.z + Math.cos(deg * PI / 180) * r);
  // ---- light: the warm key near the subject (the lake's faces-lit rule)
  const warm = (p, k = 2.5, off = v3(1.5, 2.5, 2.5)) => { E.warm.position.copy(p).add(off); E.warm.intensity = k; };
  const rainStorm = (cp, k = 1) => { SET.wind(k, { still: ['homeStorm'] }); SET.rain({ c: cp.clone().setY(Math.max(cp.y - 8, 30)), r: 18, h: 26, n: 2000, k, wind: [0.25, 0.08] }); };

  // ================================================================================================ THE HANG (16-20)
  // SET.hang (kit12.js, verified: clear 0.23, the wrist beside Dad's hand) + Dad's head turned toward Daniel (S25's turn)
  const hangStage = (lt, o = {}) => { const r = SET.hang(lt, o);
    // HUNT: Dad's head lifted off the branch (it sank 0.15 into the bark, face pressed down, unreadable) and Mia's face turned
    // out of Dad's back toward the hang side, so both faces read from the hang-side lenses
    CH.dad.P.Head.rotateX(o.dlift ?? 0.5); CH.mia.P.Head.rotateX(0.35); CH.mia.P.Head.rotateY(-0.9);
    if (o.turn !== 0) CH.dad.P.Head.rotateY(o.turn ?? -0.9);
    { const hd = CH.dad.P.Head; hd.parent.updateMatrixWorld(true); const wp = hd.getWorldPosition(v3(0, 0, 0)).add(v3(0, 0.13, 0)); hd.position.copy(hd.parent.worldToLocal(wp)); }
    if (o.tw) twist(r, o.tw);
    const p = st(1, 0, 0); look('tstorm', p); rainStorm(p, o.rain ?? 1); E.CUR.fill = o.fill ?? 1.15; warm(p, o.warm ?? 4.2, o.wo || v3(-2.5, 1.5, 3)); return r; };
  // THE HANG TWIST: the rig hangs Daniel facing the branch side face, so no lens sees his face (shotlist "open"). This swings
  // his body th rad about the vertical through his raised hand (the hand stays in Dad's), in the sense that takes his free
  // side away from the branch; any part of him below the branch top is then kept >= 5 cm out from the side face (he moves out
  // and Dad's hand follows him: the same small move on Dad's IK target).
  const HW = sb.w / 2, b0 = sb.at(0.5), Y = v3(0, 1, 0);
  const clearOf = () => { let clr = Infinity; for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) { const Bx = SET.partBox('dan', k);
      const ext = Bx.h[0] * Math.abs(Bx.ax[0].dot(sside)) + Bx.h[1] * Math.abs(Bx.ax[1].dot(sside)) + Bx.h[2] * Math.abs(Bx.ax[2].dot(sside));
      const yb = Bx.c.y - (Bx.h[0] * Math.abs(Bx.ax[0].y) + Bx.h[1] * Math.abs(Bx.ax[1].y) + Bx.h[2] * Math.abs(Bx.ax[2].y));
      if (yb < sb.top) clr = Math.min(clr, Bx.c.clone().sub(b0).dot(sside) - HW - ext); } return clr; };
  const twist = (r, th) => { const g = CH.dan.g; g.updateMatrixWorld(true); const hn = SET.hand('dan', 'ArmR'), p0 = g.position.clone(), q0 = g.quaternion.clone();
    const rot = s => { const q = new E.THREE.Quaternion().setFromAxisAngle(Y, s * th); g.position.copy(p0).sub(hn).applyQuaternion(q).add(hn); g.quaternion.copy(q0).premultiply(q); g.updateMatrixWorld(true); return clearOf(); };
    const sg = th > 0 ? 1 : -1; th = Math.abs(th); const c = rot(sg);
    if (c < 0.05) { const d = 0.05 - c; g.position.addScaledVector(sside, d); g.updateMatrixWorld(true); SET.reach2('dad', 'ArmR', r.H.clone().addScaledVector(sside, d)); }
    return c; };
  // Daniel's head turned out from the branch side face (the rig hangs him facing it): yaw toward -dir (profile to a lens on his
  // side), pitch + = looking up (engine: Head x > 0 looks up). Applied after hangStage.
  const TW = 1.1;   // the twist used on every hang shot of this act (face toward the trunk side, -dir; clearance 0.1)
  const dturn = (yaw = 1.0, pitch = 0) => { const h = CH.dan.P.Head; h.rotateY(yaw); if (pitch) h.rotateX(pitch); };
  // Daniel's hang point (where he lets go from): the rig is deterministic, so it is measured once here (no state carried
  // between shots: every still renders the same)
  let HANG_P = null;
  // (his torso centre in the twisted hang: the tumble starts exactly there, no pop on "go")
  const hangP = () => { if (!HANG_P) { const r = SET.hang(0, {}); twist(r, TW); HANG_P = CH.dan.P.Torso.getWorldPosition(v3(0, 0, 0)); E.resetChar(CH.dan); E.resetChar(CH.dad); E.resetChar(CH.mia); } return HANG_P.clone(); };
  // ---- Daniel's fall (20-21): from "go" to the catch at line 22's start; y of his body centre, eased so he leaves fast
  const TGO = W(20, 'go'), TCATCH = LS(22);
  const fallY = T0 => { const y0 = hangP().y, x = clamp((T0 - TGO) / (TCATCH - TGO)); return y0 - (y0 - 3.4) * Math.pow(x, 1.4); };

  // ================================================================================================ THE VILLAGE (22-31)
  const VIL = Array.from({ length: 38 }, (_, k) => 'v' + (k + 1)).filter(id => CH[id]);
  const CATCHERS = ['v3', 'v4', 'v6', 'v8', 'v11', 'v14', 'v13', 'v15'];
  // the ring of villagers round the catch spot (3 radii); o: { ids, n, a0, arc, r, skip, lookAt, up (arms up k), face, headX, act }
  const ring = (t, o = {}) => { const ids = (o.ids || VIL).slice(0, o.n || 24), n = ids.length;
    ids.forEach((id, k) => { const a = (o.a0 ?? 0.3) + k / n * 2 * PI * (o.arc ?? 1), r = (o.r ?? 4.2) + (k % 3) * 1.25, p = v3(C.x + Math.sin(a) * r, 0, C.z + Math.cos(a) * r);
      if ((o.skip || []).includes(id)) return;
      if (o.gap && Math.abs(((a * 180 / PI - o.gap[0]) % 360 + 540) % 360 - 180) < o.gap[1]) return;   // a lane kept free for the lens
      const ry = faceTo(p, o.lookAt || C);
      if (o.up) SET.handsUp(id, p, ry, t + k * 0.37, { face: o.face || 'call', k: typeof o.up === 'number' ? o.up : 1 });
      else S(id, p, ry, { t: t + k, face: o.face || 'happy', calm: true, headX: o.headX, act: o.act ? [[0, o.act[k % o.act.length], { hold: o.hold }]] : undefined }); }); };
  const vlook = (p, k = 2.5, off) => { look('below', p); warm(p, k, off || v3(-1.5, 2.5, -3)); };
  const catchDir = v3(1, 0, 0);
  const doCatch = (id, lt, lift, o = {}) => { const cs = o.catchers || CATCHERS;
    const r = SET.catchBy(id, C, catchDir, cs, lt, { lift, face: o.face || 'shock' });
    ring(lt, { up: 1, n: o.n || 22, r: 4.4, ids: VIL.filter(v => !cs.includes(v)), face: 'call' }); return r; };
  // ---- Mom + Daniel (28-31)
  const MOMP = c(0, 0, 1.7), DANP = C.clone();
  const handInHand = (lt, o = {}) => { S('mom', MOMP, faceTo(MOMP, DANP) + (o.turn || 0), { t: lt, face: o.mf || 'cry_smile', calm: true }); SET.bracelet('mom');
    S('dan', DANP, faceTo(DANP, MOMP), { t: lt, face: o.df || 'shock', calm: true });
    const a = CH.mom.P.ArmL.getWorldPosition(v3(0, 0, 0)), b = CH.dan.P.ArmR.getWorldPosition(v3(0, 0, 0)), mid = a.clone().lerp(b, 0.5); mid.y = Math.min(a.y, b.y) - 0.55;
    // Daniel's hand to the meeting point, Mom's hand resting on top of his wrist block (touching, not through)
    const hd = SET.reach2('dan', 'ArmR', mid.clone().add(v3(0, -0.07, 0)));
    SET.reach2('mom', 'ArmL', hd.clone().add(v3(0, 0.5 * CH.dan.sc + 0.5 * CH.mom.sc + 0.03, 0))); };
  const T1 = SET.T.T1, rootD = v3(7.2, 0, 3.6).normalize(), rootP = v3(T1.x, 0, T1.z).addScaledVector(rootD, 10.05);   // just outside the root flare (bark at r 9.64 at y 0.3, 8.6 at y 2)

  // ================================================================================================ SUB-SHOTS
  const sub = {
    // S27 line 16 "Daniel. Daniel. Jump." under the branch, from below and outside; CRASH-IN 3 on "Jump"
    16: [{ tag: 'dface', P: A(st(2.6, -2.0, -1.1)), L: A(st(1.45, 0.35, -0.55)), drift: DR, ease: 'out', push: 0.12, beats: [B.push(W(16, 'daniel', 1) - LS(16) - 0.03, 0.88, 0.7), B.crashIn('jump', 0.5, { lead: -0.06 })], dof: true }],
    // S28 "I looked down. Hands were reaching up out of the fog." over his feet down to the fog; S29 "Hundreds of them." high wide
    17: [{ tag: 'look', P: A(st(2.4, -1.2, 1.0)), L: A(st(1.8, 0.6, -10)), drift: D0, ease: 'out', beats: [B.crane('hands', -10, { dur: 0.7 }), B.push('fog', 0.85, 0.7)] },
      { at: 'hundreds', tag: 'field', P: A(st(14, -14, 14)), L: A(c(0, 27.5, 0)), drift: DF, ease: 'out', beats: [B.pullOut(0.05, 1.25, 6, { dur: 0.7 })] }],
    // S30 "Dad couldn't carry both of us anymore." from the tip side
    18: [{ tag: 'dad', P: A(st(3.0, 2.4, 1.2)), L: A(st(0.6, 0.3, 0.0)), drift: D0, ease: 'out', beats: [B.push('carry', 0.85, 0.8)] }],
    // S31 "If I let go, he could hold Mia with both arms. He could finally rest." whip up to Dad on "He#1"
    19: [{ tag: 'decide', P: A(st(2.3, -1.4, -0.8)), L: A(st(1.45, 0.4, -0.5)), drift: D0, ease: 'out', beats: [B.push('mia', 0.85, 0.8)] },
      // "He could finally rest." (a sentence start): Dad's tired face over Daniel's head (the shotlist's whip-to-Dad: a whip from
      // under the branch cannot see him on top of it, so this is a cut)
      { at: 'he#1', tag: 'rest', P: A(st(2.2, 1.8, 0.7)), L: A(st(0.3, 0.5, 0.2)), drift: DR, ease: 'out', beats: [B.push('rest', 0.85, 0.8)] }],
    // S32 "So I told him, "Close your eyes, Dad."" along the branch at Daniel's height; S33 "And I let go." CRASH-IN 4 "let", pull-out "go"
    20: [{ tag: 'tell', P: A(st(2.4, -1.6, -0.2)), L: A(st(1.45, 0.4, -0.45)), drift: DR, ease: 'out', beats: [B.push('eyes', 0.8, 0.8)] },
      { at: 'and', tag: 'letgo', P: A(st(3.0, -1.8, 1.4)), L: A(st(1.4, 0.2, -0.6)), drift: D0, ease: 'out', beats: [B.crashIn('let', 0.5, { lead: -0.06 }), B.pullOut('go', 2.2, 10, { dur: 0.6, lead: 0.1 })] }],
    // S34 THE FALL: the lens falls with him 33 u, through the fog, out of its underside over the village
    21: [{ tag: 'fall', P: A(c(-1.4, 38.5, 2.4)), P1: A(c(-1.8, 7.8, 3.2)), L: [0, 0, 0], trk: ['dan', [0, -1.6, 0], 1], drift: 0.08, ease: 'lin' }],
    // S35 "Then hands caught me. Dozens of them."
    22: [{ tag: 'catch', P: A(c(-1.2, 6.0, -4.2)), L: A(c(0, 2.4, 0)), drift: D0, ease: 'out', beats: [B.pullOut('dozens', 1.4, 8, { dur: 0.7 })] }],
    // S36 "Soft. Warm. Real."
    23: [{ tag: 'arms', P: A(c(1.7, 4.6, -0.9)), L: A(c(0.7, 3.0, 0)), drift: D0, ease: 'inOut', push: 0.15, beats: [B.push('real', 0.85, 0.6)] }],
    // S37 THE MONEY SHOT "Under the fog, there was a village." pull-out x6.5 + crane 16 on "fog"; S38 "Lights. Houses. People." dissolve
    24: [{ tag: 'money', P: A(pol(10, 3.4, 1.3)), L: A(c(0, 2.4, 0)), drift: DF, ease: 'out', thump: 1.4, riser: 0.45,
      beats: [B.pullOut('fog', 6.5, 22, { dur: 0.85, lead: -0.12 }), B.crane('village', 6, { dur: 0.7 })] },
      { at: 'lights', tag: 'lanes', P: A(pol(-35, 14, 3.0)), L: A(pol(-35, -6, 8.5)), dis: 0.15, drift: DF, ease: 'out',
        beats: [B.whip('houses', 22, { dur: 0.55 }), B.whip('people', -30, { dur: 0.55 })] }],
    // S39 "Everyone who ever fell. Alive."
    25: [{ tag: 'alive', P: A(c(0.6, 1.7, -4.6)), L: A(c(-0.6, 1.6, 2.4)), drift: D0, ease: 'out', beats: [B.orbit('alive', 14, { dur: 0.8 })] }],
    // S40 "The fog wasn't below us." tilt up the storm trunk into the ceiling; S41 "It was above them, ..." the villager at the root
    26: [{ tag: 'ceiling', P: A(c(8, 1.6, 6)), L: [T1.x, 10, T1.z], drift: DF, ease: 'inOut', beats: [{ at: 'wasn\'t', tilt: 18, dur: 1.0, ease: 'inOut' }] },
      { at: 'it', tag: 'root', P: A(rootP.clone().add(v3(3.4, 1.3, 2.6))), L: A(rootP.clone().add(v3(-0.4, 3.2, -0.6))), drift: D0, ease: 'out', beats: [B.crane('climb', 14, { dur: 0.8 })] }],
    // S42 "So every night, they called our names and reached up," S43 "to tell us it was safe to jump." dissolve
    27: [// from inside the ring (in front of Daniel, his back to the lens's back), low, up at the faces calling and the ceiling over them
      { tag: 'call', P: A(pol(200, 1.6, 1.1)), L: A(pol(200, 7, 4.2)), drift: DF, ease: 'out', beats: [B.crane('reached', 6, { dur: 0.8 })] },
      { at: 'to', tag: 'dan', P: A(c(-0.8, 1.9, -3.0)), L: A(c(0, 1.7, 0)), dis: 0.15, drift: D0, ease: 'out', push: 0.1 }],
    // S44 "Then one hand held mine longer than the rest." over Mom's shoulder (HUNT: from her left, -x, the side where her
    // left hand meets his right: from +x her body hid the joined hands and his arm read as poking her)
    28: [{ tag: 'hold', P: A(c(-3.0, 1.9, 2.1)), L: A(c(-0.25, 1.2, 0.8)), drift: D0, ease: 'out', beats: [B.push('longer', 0.82, 0.8)] }],
    // S45 "It had a yellow bracelet." a medium over her raised forearm, CRASH-IN 5 on "bracelet" (never a hand close-up)
    29: [{ tag: 'brace', P: A(c(-1.6, 2.6, -1.9)), L: A(c(0.05, 2.15, 1.05)), drift: D0, ease: 'out', beats: [B.crashIn('bracelet', 0.6, { lead: -0.06 })] }],
    // S46 ""Mom?"" over Mom's shoulder onto Daniel
    30: [{ tag: 'mom', P: A(c(1.1, 2.3, 2.9)), L: A(c(-0.2, 1.85, 0)), drift: DR, ease: 'out', push: 0.12 }],
    // S47 "She'd been calling my name every single night." the hug, slow orbit
    // HUNT: from behind Mom (P 2.8, 1.0) her right hand covered Daniel's face; now from the side: both faces
    31: [{ tag: 'hug', P: A(c(3.0, 1.95, -0.7)), L: A(c(0.3, 1.6, -0.35)), drift: D0, ease: 'inOut', beats: [B.orbit('every', 8, { dur: 1.0 })] }],
  };

  // ================================================================================================ SHOTS
  const SH = {};
  SH[16] = (tag, lt, T0) => { hangStage(lt, { tw: TW, shake: 0.6, df: 'tired', nf: T0 > W(16, 'jump') ? 'shock' : 'worried_open' }); dturn(0, -0.35); SET.hands(T0 > W(16, 'daniel', 1) ? 0.15 : 0); };
  SH[17] = (tag, lt, T0) => { hangStage(lt, { tw: TW, shake: 0.6, df: 'tired', nf: 'terror', rain: 0.6 }); dturn(0, -0.5); SET.hands(T0 < W(17, 'hands') ? 0.25 : 1, T0 > W(17, 'hundreds') ? 0.4 : 0); E.CUR.fill = 0.6; };
  SH[18] = (tag, lt) => hangStage(lt, { tw: TW, shake: 1, df: 'tears', nf: 'sad', mf: 'sad', wo: v3(1, 2, 4) });
  SH[19] = (tag, lt, T0) => { hangStage(lt, { tw: TW, shake: 1, df: T0 > W(19, 'he', 1) ? SET.tiredFace(lt, 1) : 'tired', nf: T0 > W(19, 'rest') - 0.1 ? 'brave' : 'sad', mf: 'sad' }); dturn(0, 0.35); };
  SH[20] = (tag, lt, T0) => { const p = hangP(); hangStage(lt, { tw: TW, shake: 0.5, df: T0 > W(20, 'close') ? 'closed' : 'tired', nf: 'brave', mf: 'sad' }); if (T0 <= TGO) dturn(0, 0.3);
    if (T0 > TGO) { SET.tumble('dan', v3(p.x, fallY(T0), p.z), lt, { ry: Math.atan2(sside.x, sside.z), spin: 0.5, face: 'brave', reach: 0.6 }); } };
  const FP0 = c(-1.4, 38.5, 2.4), FP1 = c(-1.8, 7.8, 3.2);   // = sub[21] P / P1 (the look switch reads the lens height)
  SH[21] = (tag, lt, T0, u) => { const cy = lerp(FP0.y, FP1.y, u), p = hangP();
    look(cy > 22 ? 'tstorm' : 'below', v3(p.x, fallY(T0), p.z));   // 'below' from the lower third of the fog (Y_FB 16 .. Y_FT 30): the storm look there read dark (luma 43)
    if (cy > 28) rainStorm(v3(p.x, 40, p.z), 0.8);   // HUNT: this call sat inside the comment above, so the fall had no rain over the fog
    SET.tumble('dan', v3(p.x, fallY(T0), p.z), lt + 3, { ry: 0.4, spin: 0.9, face: 'terror' });
    ring(lt, { up: 1, n: 20, r: 3.4 }); E.CUR.fill = 1.2; warm(v3(p.x, fallY(T0), p.z), 3.5, v3(-1.5, 2, 3)); };   // the ring always staged (hidden by the fog until the lens is under it: no pop-in)
  SH[22] = (tag, lt, T0) => { vlook(c(0, 2, 0)); doCatch('dan', lt, clamp((T0 - LS(22)) / 0.35), { face: 'terror' }); };
  SH[23] = (tag, lt, T0) => { vlook(c(0, 2, 0), 3, v3(-2.5, 2.5, -1.5)); doCatch('dan', lt + 2, 1, { face: T0 > W(23, 'real') ? 'gasp' : 'shock' }); };
  SH[24] = (tag, lt) => { vlook(c(0, 2, 0)); S('dan', C, faceTo(C, pol(25, 5, 0)), { t: lt, face: 'shock', headX: -0.4 }); ring(lt, { n: 30, r: 6.0, face: 'happy', gap: [10, 22] }); E.CUR.fill = 0.65; };
  SH[25] = (tag, lt) => { vlook(c(0, 1.5, 0)); S('dan', C, faceTo(C, c(0, 0, 4)), { t: lt, face: 'shock' });
    ring(lt, { n: 24, r: 3.4, arc: 0.5, a0: -0.9, face: 'happy', act: ['wave', 'hello', 'relief', 'idle', 'wave', 'cheer'] }); };
  SH[26] = (tag, lt) => { vlook(rootP.clone().add(v3(0, 1.5, 0))); const rp = rootP; // HUNT: the old one-hand reach to the bark fell 0.5 u short (the target was out of arm's reach) and read as a salute;
    // now both arms up the trunk toward the ceiling (clear of the bark: r 10.05, the flare is r 8.6 at hand height)
    SET.handsUp('v3', rp, faceTo(rp, v3(T1.x, 0, T1.z)), lt, { face: 'sad' });
    ring(lt, { n: 16, r: 5.2, face: 'sad', headX: -0.5, skip: ['v3'] }); S('dan', C, faceTo(C, rootP), { t: lt, face: 'sad', headX: -0.5 }); };
  SH[27] = (tag, lt, T0) => { vlook(c(0, 2, 0)); ring(lt, { up: clamp((T0 - W(27, 'reached') + 0.25) / 0.35), n: 30, r: tag === 'call' ? 5.0 : 3.6, face: 'call' });   // arms down, then all up together on "reached" (no half-raised, arms-out hold)
    S('dan', C, 0.15, { t: lt, face: T0 > W(27, 'safe') ? 'happy' : 'sad' }); };
  SH[28] = (tag, lt, T0) => { vlook(c(0, 1.5, 1), 3, v3(1.5, 2.5, -2.5)); handInHand(lt, { df: 'shock' });
    ring(lt, { up: 1 - clamp((T0 - W(28, 'held')) / 0.8), n: 22, r: 3.8, a0: 6.0, arc: 0.6, face: 'happy' }); };   // the ring leaves a gap at the lens (no lens inside a villager; HUNT: gap moved to the new -x lens, 201..345 deg)
  SH[29] = (tag, lt) => { vlook(c(0, 2, 1), 3, v3(-1.5, 2.2, -2.2)); S('mom', MOMP, faceTo(MOMP, DANP), { t: lt, face: 'cry_smile', calm: true }); SET.aim('mom', 'ArmL', 1.35, 0, 0.05); SET.bracelet('mom');
    S('dan', DANP, faceTo(DANP, MOMP), { t: lt, face: 'gasp', calm: true }); };
  SH[30] = (tag, lt, T0) => { vlook(c(0, 1.8, 0), 3, v3(0.5, 2, -2.5)); handInHand(lt, { df: T0 > W(30, 'mom') + 0.25 ? 'tears' : 'gasp', mf: 'cry_smile' }); };
  SH[31] = (tag, lt) => { vlook(c(0, 1.6, 0), 3, v3(-2, 2.5, -2)); SET.hug('mom', 'dan', C, 0, lt); SET.bracelet('mom'); ring(lt, { n: 20, r: 4.8, face: 'happy' }); };

  const shots = {};
  for (let i = A0; i <= A1; i++) shots[i] = (u, lt, d) => { E.CUR.fill = 0.7; SH[i](E.CUR.tag, lt, E.CUR.T, u); };
  return { lines: [A0, A1], shots, sub };
}
