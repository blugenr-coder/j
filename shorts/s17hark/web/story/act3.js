// s17 "Silent After Dark" - ACT 3 (lines 24-35 = docs/shotlist.md S45-S65): the arms sweep the sidewalk under the bus stop, the
// fingers brush Daniel's glasses, the hand over Mia's mouth + the run to the well, the lid unscrewed (squeak = sound only), the
// Hark lands on the well's tiny roof, its giant ear comes down in front of Mia's face, the idea, "I let go", the last hiccup down
// the shaft, the hundred echoes (the ear twitching on each), the dive (arm first, then the ear, then all of it), the SLAM + the
// screw, "Gone", the town noisy after dark, and the payoff: the locked well whose lid hops on every hic from below.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [24, 35], shots: { i: fn }, sub: { i: [sub-shots] } })
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence; W throws on a missing word), never seconds: the voice is a
// Piper placeholder and the user's recording will replace it. Lenses are re-solved every frame on the staged anchors (lens fn
// (A, t) -> { P, L } written into the sub-shot's P / L before cam(), so the engine's beats + drift ride on top). Everything is a
// pure function of story time. NO UI: no hic / squeak text, no counters (the voice + SFX + the Hark's body carry it).
export default function act3(E) {
  const { THREE, v3, PI, look, cam, S, SET, CH, B, clamp } = E;
  const st = SET.st, MAP = SET.MAP, H = SET.hark;
  E.CAM.cutOffset = 0.03;   // the #15 / sl17 cut grammar (the same value as act1 / act2: docs/ACT_NOTES.md)
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act3: no word ${w} in line ${i}`); };
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const UP = v3(0, 1, 0);
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const ryTo = (from, to) => Math.atan2(-(to.x - from.x), -(to.z - from.z));     // R6 ry facing from -> to (ry 0 faces -Z)
  const fwdRy = ry => v3(-Math.sin(ry), 0, -Math.cos(ry));
  const stand = (id, p, ry, t, face, o = {}) => { S(id, p, ry, { t, face, calm: true, ...o }); SET.groundFeet(id, o.gy || SET.gy); return CH[id]; };
  // faceL: the head fills fr of the frame height (fov 85: frame h = 1.833 d) from az (deg, 0 in front, + toward the char's left)
  const faceL = (id, fr, az = 30, el = 0.05, o = {}) => { const p = head(id), hh = 0.42 * CH[id].sc / 0.407, d = hh / (fr * 1.833);
    const dir = fwdRy(CH[id].g.rotation.y).applyAxisAngle(UP, az * PI / 180), P = p.clone().addScaledVector(dir, d); P.y += el * d;
    const L = (o.at ? o.at.clone() : p.clone()); L.y -= (o.drop ?? 0.22) * d; return { P, L }; };
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' },
    DS = { v: 0.14, yaw: 0.45, pitch: 0.03, push: 0.18, mode: 'wander' },   // far-L street lenses: mostly yaw, almost no crane
    DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };
  const LN = {};
  const sp = (tag, at, lens, o = {}) => ({ tag, at, lens, drift: D0, ease: 'out', ...o });

  // ================================================================================================ THE HARK: the countdown, pure in t
  // The same list as act1 / act2 (docs/shotlist.md 1.2): every landing = one sound = one roof nearer. In this act it stands on the
  // bus stop roof (line 23 "landed") until line 26 "landed" (the well's tiny roof).
  let HL = null;
  const harkList = () => HL || (HL = [
    { S: H.stance(7, { shift: [0, -5] }), t: -1e9 },
    { S: H.stance(7), t: W(5, 'thump'), fly: 0.75, cr: 0.32 },   // act1's roof-7 fix (docs/ACT_NOTES.md)
    { S: H.stance(6), t: W(12, 'six'), fly: 0.45, cr: 0.15 },
    { S: H.stance(5), t: W(12, 'five'), fly: 0.45, cr: 0.15 },
    { S: H.stance(4), t: W(14, 'four'), fly: 0.5, cr: 0.2 },
    { S: H.stance(3), t: W(16, 'three', 1), fly: 0.36, cr: 0.08 },
    { S: H.stance(2), t: W(16, 'two'), fly: 0.36, cr: 0.08 },
    { S: H.stance(1), t: W(16, 'one'), fly: 0.4, cr: 0.1 },
    { S: H.stance(0), t: W(18, 'thump'), fly: 0.32, cr: 0.08 },
    { S: H.stance('E1'), t: W(21, 'hop'), fly: 0.34, cr: 0.06 },
    { S: H.stance('E2'), t: W(21, 'hop', 1), fly: 0.34, cr: 0.06 },
    { S: H.stance('bus', { yaw: 0 }), t: W(23, 'landed'), fly: 0.8, cr: 0.3 },
    { S: H.stance('well', { yaw: 0 }), t: W(26, 'landed'), fly: 0.85, cr: 0.3 },
  ]);
  const OURS = () => st(0, 4.5, -10.5);
  const harkP = (t, o = {}) => { const L = harkList(); let j = 1; while (j < L.length && t >= L[j].t) j++;
    const earO = { earAt: o.earAt || OURS(), tTurn: o.tTurn ?? -1e9, from: o.from };
    if (j < L.length && t >= L[j].t - L[j].fly - L[j].cr) return H.jump(L[j - 1].S, L[j].S, t, L[j].t, { fly: L[j].fly, crouch: L[j].cr, standA: earO, standB: earO });
    const k = j - 1; if (k >= 1 && t - L[k].t < 1.8) return H.jump(L[k - 1].S, L[k].S, t, L[k].t, { fly: L[k].fly, crouch: L[k].cr, standA: earO, standB: earO });
    return H.stand(L[k].S, t, earO); };
  const harkDo = (t, o = {}) => { const P = harkP(t, o); if (o.mod) o.mod(P); H.pose(P); return P; };

  const WELL = () => st(35, 0, -1.5);
  const busKids = t => SET.freeze('dan', st(24.5, 0, -5.0), PI, t, { rider: 'mia' });

  // ============================================================================================ L24-L35
  // L24 the arm sweeps the sidewalk (wide); "Fingers brushed my glasses": the one tight insert, crash on "glasses", hold the breath
  LN[24] = { look: 'knight', street: 1, stage: (t, tag) => { busKids(t); const dg = head('dan').add(v3(0, 0.05, 0.25));
    harkDo(t, { earAt: dg, mod: P => { P.yaw = 0;
      if (tag === 'sweep') H.sweep(P, st(19, 0, -5.2), st(23, 0, -5.2), sm(W(24, 'swept') - 0.3, W(24, 'sidewalk') + 0.4, t), { side: 'L' });
      else H.brush(P, dg, sm(W(24, 'glasses') - 0.55, W(24, 'glasses') + 0.55, t), { side: 'R', from: v3(-0.55, 0.12, 1.0) }); } }); return {}; }, subs: [
    sp('sweep', 0, () => ({ P: st(18.4, 1.45, 0.4), L: st(22.3, 1.2, -5.3) }), { drift: D0 }),
    sp('glasses', 'fingers', () => { const h = head('dan'); return { P: h.clone().add(v3(1.0, 0.38, 1.75)), L: h.clone().add(v3(0.1, -0.02, 0)) }; }, { drift: DD, exp: 0.86, beats: [B.crashIn('glasses', 0.65, { lead: -0.06, dur: 0.4 })] }),
  ] };
  // L25 hand clamped over Mia's mouth (piggyback), sprinting across the square to the well: low tracking
  const sq = t => { const k = sm(TM[25].start, TM[25].end + 0.2, t); return st(lerp(25.5, 34.4, k), 0, lerp(-4.6, 0.6, k)); };
  LN[25] = { look: 'knight', street: 1, stage: (t) => { const p = sq(t); SET.piggyRun('dan', 'mia', p, ryTo(st(25.5, 0, -4.6), st(34.4, 0, 0.6)), p.x * 1.0, t, { mouth: true, face: 'fright', riderFace: 'huge' });
    // hunt3: the resting hands pulled back 2 m (armReach): the right one rested on the cobbles right on the kids' path (the arm went
    // through Daniel at 'over')
    harkDo(t, { earAt: p.clone().add(v3(0, 1.5, 0)), mod: P => { P.armReach = -2.0; } }); return { p }; }, subs: [
    sp('run', 0, A => ({ P: A.p.clone().add(v3(3.0, 1.1, 3.4)), L: A.p.clone().add(v3(-1.0, 1.5, -1.0)) }), { drift: D0, beats: [B.push('ran', 0.85, 0.8)] }),
  ] };
  // L26 the screw backs out (insert), the squeak (sound only); "The Hark landed": the wide, bus -> the well's tiny roof
  // ---------------------------------------------------------------- THE SPUN T-BAR (lines 26 + 32)
  // The well is 2.2 m across and the screw's T-bar sits at its centre: a 12-year-old standing outside the stone ring (rim r 1.08)
  // cannot reach the bar ends round a whole turn (arm 0.57: SET.crank would fold him flat over the lid with the hand short and
  // the feet inside the ring). So he SPINS it: he stands outside the ring (feet r 1.25) facing the bar end that starts 30 deg to
  // one side, grips it, shoves it through 60 deg (the part of the circle he can reach), lets go and the loose bar spins on by
  // itself for the rest of its turns (his arm follows through, then drops). Pure in t: the bar ends are read off the screw pose.
  let BAR = null;
  const barEnds = () => { const sc = SET.well.screw; sc.updateMatrixWorld(true);
    if (!BAR) { const inv = sc.matrixWorld.clone().invert(), b = new THREE.Box3(); sc.traverse(n => { if (n.isMesh) { n.updateMatrixWorld(true); const g = n.geometry; if (!g.boundingBox) g.computeBoundingBox();
        b.union(g.boundingBox.clone().applyMatrix4(n.matrixWorld.clone().premultiply(inv))); } });
      const sx = b.max.x - b.min.x, sz = b.max.z - b.min.z; BAR = { ax: sx >= sz ? 'x' : 'z', h: Math.max(sx, sz) / 2 - 0.07, y: b.max.y - 0.04 }; }
    const e = s => (BAR.ax === 'x' ? v3(s * BAR.h, BAR.y, 0) : v3(0, BAR.y, s * BAR.h)).applyMatrix4(sc.matrixWorld);
    return [e(1), e(-1)]; };
  // carry the lid and the screw riding on it rigidly so the lid's origin lands on world p with world rotation q
  const moveLid = (p, q) => { const l = SET.well.lid, sc = SET.well.screw; l.updateMatrixWorld(true); sc.updateMatrixWorld(true);
    const M0 = l.matrixWorld.clone(), S0 = sc.matrixWorld.clone(), sw = l.getWorldScale(v3());
    const M1 = new THREE.Matrix4().compose(p, q, sw), D = M1.clone().multiply(M0.clone().invert());
    const setW = (o, M) => { o.parent.updateMatrixWorld(true); const Lm = o.parent.matrixWorld.clone().invert().multiply(M); Lm.decompose(o.position, o.quaternion, o.scale); o.updateMatrixWorld(true); };
    setW(l, M1); setW(sc, D.multiply(S0)); SET.well.lidAt = l.getWorldPosition(v3()); };
  const angOf = (p, C) => Math.atan2(p.z - C.z, p.x - C.x);
  const ringPt = (C, a, r) => v3(C.x + Math.cos(a) * r, 0, C.z + Math.sin(a) * r);
  // spin(t, ts, tTurns, cur): ts = [t0, t1] of the turn, tTurns(tt) = the screw's turns at tt, cur = the pose to restore.
  // Returns { ad (Daniel's angle round the well), p (his feet), grip }
  const spinGeo = (ts, tTurns, cur) => { const C = WELL(), T0 = tTurns(ts[0] - 0.01), T1 = tTurns(ts[1] + 0.01), s = Math.sign(T1 - T0) || 1;
    SET.well.pose({ ...cur, turns: T0 }); const a0 = angOf(barEnds()[0], C);
    SET.well.pose({ ...cur, turns: T0 + s / 6 }); const rel = barEnds()[0];
    SET.well.pose(cur);
    const ad = a0 + s * PI / 6; return { C, ad, p: ringPt(C, ad, 1.25), s, T0, rel }; };
  const spin = (t, ts, tTurns, cur, face) => { const G = spinGeo(ts, tTurns, cur), turns = cur.turns;
    const ry = ryTo(G.p, G.C); stand('dan', G.p, ry, t, face); SET.bend('dan', 0.42); SET.groundFeet('dan', SET.gy);
    const along = (turns - G.T0) * G.s; let grip;
    if (along <= 1 / 6) grip = barEnds()[0];                                            // hand on the bar end (before + while shoving)
    else { const k = sm(0, 0.6, t - (ts[0] + 0.0) - 0.25); grip = G.rel.clone().lerp(G.p.clone().add(v3(0, 1.0, 0)).lerp(G.C, 0.35), k * 0.6); }   // follow-through, then the arm drops a little
    SET.reach2('dan', 'ArmR', grip); SET.aim('dan', 'ArmL', 0.25, 0, -0.12);
    return { ...G, grip }; };
  const SLAM = () => W(32, 'slammed') + 0.03;   // hunt3: the lid hits the rim here (the slam17 cue is at 'slammed' - 0.02)
  const wellK = () => ({ unscrew: [W(26, 'unscrewed') - 0.1, W(26, 'squeak') + 0.2], open: [W(28, 'always'), W(28, 'sound')], slam: SLAM(), screw: [W(32, 'screwed') - 0.1, W(32, 'tight') + 0.4] });
  const wellPose = t => SET.well.pose(SET.well.at(t, wellK()));   // returns the pose { turns, open, hop, tilt }
  const turnsK = tt => SET.well.at(tt, wellK()).turns;
  LN[26] = { look: 'knight', street: 1, stage: (t, tag) => { const cur = wellPose(t), c = SET.well.screwTop();
    const r = spin(t, wellK().unscrew, turnsK, cur, 'fright');
    const mp = ringPt(r.C, r.ad - 1.9, 1.75); stand('mia', mp, ryTo(mp, r.C) - 0.4, t, 'scared');
    harkDo(t, { earAt: c }); return { c, mp, ...r }; }, subs: [
    // hunt3: aim a quarter of the way toward Mia (she was cut by the left edge) and pull back a little
    sp('screw', 0, A => { const side = ringPt(A.C, A.ad + 1.75, 3.35); side.y = A.C.y + 1.6; const L = A.p.clone().lerp(A.C, 0.4).lerp(A.mp, 0.25); L.y = A.C.y + 1.1; return { P: side, L }; }, { drift: DD }),
    sp('landed', 'the#1', () => ({ P: st(40.5, 1.5, 7.2), L: st(34.4, 5.0, -2.0) }), { drift: DS, beats: [B.shake('landed'), B.push('roof', 0.88, 0.8)] }),
  ] };
  // L27 the ear comes down until it hangs in front of Mia's face (crash on "ear"); "right in front": the reverse, THE BIG SCARE
  const earDownU = t => sm(W(27, 'ear') - 0.1, W(27, 'down') + 0.5, t);
  const MIAW = () => st(33.7, 0, -0.3), DANW = () => st(35.9, 0, 0.2);
  const scared = t => { SET.freeze('mia', MIAW(), ryTo(MIAW(), WELL()), t, { face: 'huge' }); SET.freeze('dan', DANW(), ryTo(DANW(), WELL()), t, { face: 'huge' }); };
  LN[27] = { look: 'knight', street: 1, stage: (t, tag) => { wellPose(t); scared(t);
    // 'face': the ear's bowl hangs just above + in front of her face (aimed 0.7 over it) so her eyes read under its lobe
    H.pose(H.earDown(H.stance('well', { yaw: 0 }), tag === 'face' ? head('mia').add(v3(0, 0.7, 0)) : head('mia'), earDownU(t), { t, lat: 1, gap: 0.55 })); return {}; }, subs: [
    sp('ear', 0, () => ({ P: st(31.9, 1.7, 4.3), L: st(35.0, 2.5, -0.6) }), { drift: DD, beats: [B.crashIn('ear', 0.7, { lead: -0.08 })] }),
    sp('face', 'right', () => { const h = head('mia'), f = fwdRy(CH.mia.g.rotation.y); return { P: h.clone().addScaledVector(f.clone().applyAxisAngle(UP, -35 * PI / 180), 1.9).add(v3(0, -0.35, 0)), L: h.clone().add(v3(0, 0.3, 0)) }; }, { drift: DD, beats: [B.push('face', 0.86, 0.9)] }),   // hunt3: a push on 'face' (the frozen 1.8 s read as a still)
  ] };
  // L28 the idea: Daniel's eyes flick from the ear to the dark hole (MCU, glasses); "So what if": high over the rim, the open shaft
  LN[28] = { look: 'knight', street: 1, stage: (t) => { wellPose(t); SET.freeze('mia', MIAW(), ryTo(MIAW(), WELL()), t, { face: 'huge' }); SET.freeze('dan', DANW(), ryTo(DANW(), WELL()), t, { face: t > W(28, 'goes') ? 'brave' : 'huge', headX: t > W(28, 'sound') ? 0.35 : 0 });
    H.pose(H.earDown(H.stance('well', { yaw: 0 }), head('mia'), 1, { t, lat: 1, gap: 0.55, twitch: true })); return {}; }, subs: [
    sp('idea', 0, () => { const h = head('dan'), f = fwdRy(CH.dan.g.rotation.y).applyAxisAngle(UP, 0.35); return { P: h.clone().addScaledVector(f, 1.45).add(v3(0, 0.02, 0)), L: h.clone().add(v3(0, -0.3, 0)) }; }, { drift: DD, beats: [B.push('sound', 0.85, 1.0)] }),
    sp('shaft', 'so', () => ({ P: st(34.2, 2.35, 1.7), L: st(35, 0.2, -1.5) }), { drift: DD, beats: [B.push('bottom', 0.8, 1.0)] }),
  ] };
  // L29 he lets go (two-shot at the rim); "Mia hiccupped": from inside the shaft looking up at her face as she hiccups down it
  const miaLean = t => { const W0 = WELL(), p = W0.clone().add(v3(0, 0, 1.25)); SET.leanOver('mia', p, W0.clone().setY(SET.well.lidAt.y), t, { hics: [W(29, 'hiccupped')] });
    stand('dan', W0.clone().add(v3(1.15, 0, 1.25)), ryTo(W0.clone().add(v3(1.15, 0, 1.25)), W0) + 0.3, t, 'brave'); };
  const earHover = (t, tw) => { const P = H.earDown(H.stance('well', { yaw: 0 }), st(34.6, 1.25, 1.0), 1, { t, lat: 1, gap: 0.7, twitch: true }); if (tw) P.ear.yaw += tw; H.pose(P); };
  LN[29] = { look: 'knight', street: 1, stage: (t, tag) => { wellPose(t);
    if (tag === 'letgo' && t < W(29, 'go') + 0.1) { const W0 = WELL(), mp = W0.clone().add(v3(0, 0, 1.4)), dp = mp.clone().add(v3(0.75, 0, 0.45));
      stand('mia', mp, ryTo(mp, W0), t, 'huge'); stand('dan', dp, ryTo(dp, W0) + 0.25, t, 'brave'); SET.mouthCover('dan', 'ArmR', 'mia'); }
    else miaLean(t);
    earHover(t, 0); return {}; }, subs: [
    sp('letgo', 0, () => ({ P: st(33.6, 2.05, -3.3), L: st(35.2, 1.1, 0.2) }), { drift: DD }),
    sp('down', 'mia', () => { const h = head('mia'), c = WELL().setY(SET.well.lidAt.y); return { P: c.clone().add(v3(0.12, -0.4, -0.05)), L: h }; }, { drift: DD }),
  ] };
  // L30 the well hiccups back (sound): the ear twitches toward the hole on every echo; "A hundred": the ear closer over the shaft
  const echoes = () => { const a = W(30, 'hiccupped'), b = TM[31].start + 0.6, out = []; for (let k = 0, x = a + 0.25; x < b; k++) { out.push(x); x += 0.28 + 0.02 * k; } return out; };
  const twitch = t => { let v = 0; for (const e of echoes()) { const d = t - e; if (d > 0 && d < 0.3) v += 0.25 * Math.sin(d * 21) * Math.exp(-d * 9); } return v; };
  LN[30] = { look: 'knight', street: 1, stage: (t) => { wellPose(t); const W0 = WELL();
    stand('mia', W0.clone().add(v3(-1.3, 0, 1.2)), ryTo(W0.clone().add(v3(-1.3, 0, 1.2)), W0), t, 'huge'); stand('dan', W0.clone().add(v3(1.3, 0, 1.3)), ryTo(W0.clone().add(v3(1.3, 0, 1.3)), W0), t, 'gasp');
    { const P = H.earDown(H.stance('well', { yaw: 0 }), st(35, 1.5, -0.3), 1, { t, lat: 1, gap: 0.4, twitch: true }); P.ear.yaw += twitch(t); H.pose(P); } return {}; }, subs: [
    sp('echo', 0, () => ({ P: st(36.6, 2.1, 5.6), L: st(34.8, 2.0, -1.0) }), { drift: DS }),
    sp('deeper', 'a', () => ({ P: st(31.4, 2.6, -3.4), L: st(35, 2.0, -0.8) }), { drift: DD, beats: [B.push('deeper', 0.8, 1.2)] }),
  ] };
  // L31 the dive: arm first ("Arm first"), then the ear ("ear"), then the legs fold in like a closing umbrella ("all")
  const diveU = t => lerp(0, 0.38, sm(W(31, 'went') - 0.2, W(31, 'first') + 0.3, t)) + lerp(0, 0.3, sm(W(31, 'then') - 0.1, W(31, 'ear') + 0.3, t)) + lerp(0, 0.32, sm(W(31, 'then', 1) - 0.1, W(31, 'it') + 0.4, t));
  LN[31] = { look: 'knight', street: 1, stage: (t) => { wellPose(t); const W0 = WELL();
    // hunt3: the kids BEHIND the well (-Z): the dive path comes in over the front eave (+Z), where they stood before (the folding
    // legs went through Daniel)
    { const mp = W0.clone().add(v3(-1.15, 0, -2.35)), dp = W0.clone().add(v3(1.1, 0, -2.45));
      stand('mia', mp, ryTo(mp, W0), t, 'huge'); stand('dan', dp, ryTo(dp, W0), t, 'gasp'); }
    H.pose(H.dive(H.stance('well', { yaw: 0 }), st(35, 0.85, -1.5), Math.min(1, diveU(t)), t)); return {}; }, subs: [
    sp('dive', 0, () => ({ P: st(44.6, 2.2, 3.0), L: st(35, 5.2, -1.2) }), { drift: DS, beats: [B.push('first', 0.88, 0.9)] }),
    sp('fold', 'then', () => ({ P: st(41.2, 3.0, 6.4), L: st(35, 2.6, -1.0) }), { drift: DD, beats: [B.push('all', 0.85, 0.9)] }),
  ] };
  // L32 SLAM: the lid falls back (crash-in + shake on "slammed"), Daniel cranks the screw tight
  LN[32] = { look: 'knight', street: 1, stage: (t) => { const cur = wellPose(t), c = SET.well.screwTop(), G = spinGeo(wellK().screw, turnsK, cur);
    // hunt3: the shot opens on the lid HELD UP over the rim (k 0.42) and it drops onto the rim at SLAM (k 0.45 .. 0.62 is slamLid's
    // drop); 0.12 s after the hit (under the shake) he is already at the T-bar (spin(): at k 1 leaning on the lid, until 'screwed', the
    // bar's end ran into his mouth for 0.7 s). The old ramp began 0.35 s before the word, i.e. before the cut: the first frame of
    // the shot already showed the lid down (no slam on screen).
    if (t < SLAM() + 0.12) { const tS = SLAM(), k = t < tS - 0.09 ? 0.42 : t < tS ? lerp(0.45, 0.62, (t - (tS - 0.09)) / 0.09) : lerp(0.62, 0.7, sm(tS, tS + 0.4, t));
      // the lid is IN HIS HANDS until it drops (world17's at() would snap it off the cobbles): closed pose -> rest centre, then
      // carry lid + screw rigidly to slamLid's held pose
      const held = t < SLAM(); if (held) SET.well.pose({ turns: 3, open: 0 });
      const r = SET.slamLid('dan', { c: SET.well.lidAt.clone(), R: 0.84 }, ryTo(G.p, G.C), k, t); if (held) moveLid(r.p, r.q); }
    else spin(t, wellK().screw, turnsK, cur, 'brave');
    // hunt3: Mia on his other side (at ad + 1.1 her head filled the right half of the new side lens)
    { const mp = ringPt(G.C, G.ad - 1.25, 1.6); stand('mia', mp, ryTo(mp, G.C), t, 'scared'); } return { c, ...G }; }, subs: [
    // hunt3: 'slam' from his side (was ad + 2.3 at 1.9: the T-bar's end read as stuck in his mouth; ad - 2.3 put his arm over his
    // face; ad + 2.8 the gripping hand covered his face 0.6 s); 'screwed': a high insert across the lid (the T-bar turning, his face
    // above his hand)
    sp('slam', 0, A => { const P = ringPt(A.C, A.ad + 1.6, 2.6); P.y = A.C.y + 1.95; const L = A.p.clone().lerp(A.C, 0.5); L.y = A.C.y + 1.0; return { P, L }; }, { drift: DD, beats: [B.crashIn('slammed', 0.65, { lead: -0.06, dur: 0.3 }), B.shake('slammed')] }),
    sp('screw', 'screwed', A => { const P = ringPt(A.C, A.ad + PI, 1.35); P.y = A.C.y + 2.2; const L = A.p.clone().lerp(A.C, 0.55); L.y = A.C.y + 1.25; return { P, L }; }, { drift: DD }),
  ] };
  // L33 they wait (silent); "Gone": Mia's relief; "Mom was right": Mia grins and signs "scared", Daniel laughs
  LN[33] = { look: 'knight', street: 1, stage: (t, tag) => { wellPose(t); const W0 = WELL(), mp = W0.clone().add(v3(-0.78, 0, 1.7)), dp = W0.clone().add(v3(0.82, 0, 1.7));   // hunt3: 0.25 m wider (her signing hand went into his arm)
    if (tag === 'gone') { stand('mia', mp, ryTo(mp, dp) - 0.6, t, t > W(33, 'gone') ? 'relief' : 'scared'); stand('dan', dp, ryTo(dp, mp) + 0.6, t, 'whisper'); }
    else { SET.sign('mia', mp, PI + 0.15, 'scared', t, { face: 'giggle', k: sm(W(33, 'mom') - 0.1, W(33, 'right') + 0.2, t) }); stand('dan', dp, PI - 0.25, t, 'happy'); }
    return { mp, dp }; }, subs: [
    sp('gone', 0, () => { const m = head('mia').lerp(head('dan'), 0.5); return { P: m.clone().add(v3(0.2, 0.3, 2.6)), L: m.clone().add(v3(0, 0.08, 0)) }; }, { drift: DD }),
    sp('mom', 'mom', () => { const m = head('mia').lerp(head('dan'), 0.5); return { P: m.clone().add(v3(0.3, -0.1, 2.7)), L: m.clone().add(v3(0, -0.45, 0)) }; }, { drift: D0 }),
  ] };
  // L34 the town makes noise after dark: neighbours chatting out loud on the walk in SHOES, lit windows
  LN[34] = { look: 'knight', street: 1, stage: (t) => {
    const pp = [['v4', -4.6, -5.3, -PI / 2 - 0.6, 'laugh'], ['v9', -3.5, -5.5, PI / 2 + 0.6, 'happy'], ['dad', -2.1, -5.2, -PI / 2 - 0.5, 'happy'], ['mom', -1.0, -5.5, PI / 2 + 0.5, 'laugh'], ['t4', 0.1, -4.9, PI - 0.3, 'happy']];
    for (const [id, x, z, ry, f] of pp) { stand(id, st(x, 0, z), ry, t, f); SET.shoes(id, true); }
    SET.smoke(t); return {}; }, subs: [
    sp('town', 0, () => ({ P: st(-2.4, 1.6, 0.9), L: st(-2.6, 1.35, -5.4) }), { drift: DD, beats: [B.push('sound', 0.85, 1.0)] }),
  ] };
  // L35 night, the locked well in moonlight + its tiny roof: slow push; "Because down there": closer, the lid hops on each faint hic
  const lidHops = () => [W(35, 'night') + 0.35, W(35, 'hark') + 0.05, W(35, 'hiccups') + 0.2, W(35, 'hiccups') + 0.85];
  // hunt3: world17's hop (0.05 m, tilt 0.05) did not read at this size: the act's own, 2.4x, from the same word times
  const bigHop = t => { let hop = 0, tilt = 0; for (const th of lidHops()) { const b = t - th; if (b >= 0 && b < 0.34) { hop += 0.12 * Math.sin(b / 0.34 * PI); tilt += 0.11 * Math.sin(b * 38) * (1 - b / 0.34); } } return { hop, tilt }; };
  LN[35] = { look: 'knight', street: 1, stage: (t) => { const w = SET.well.at(t, {}); SET.well.pose({ ...w, ...bigHop(t) }); return {}; }, subs: [
    sp('well', 0, () => ({ P: st(41.5, 1.7, 7.6), L: st(35, 1.9, -1.5) }), { drift: DS, beats: [B.push('well', 0.85, 1.2)] }),
    sp('lid', 'because', () => ({ P: st(36.75, 1.7, 1.05), L: st(35, 0.95, -1.45) }), { drift: DD, beats: [B.push('hiccups', 0.82, 1.2)] }),   // hunt3: closer (the lid was ~10 % of the frame)
  ] };

  // ------------------------------------------------------------------------------------------------ install (the act contract)
  const shots = {}, sub = {};
  for (let i = 24; i <= 35; i++) {
    const ln = LN[i];
    sub[i] = ln.subs.map(s => { if (s.cont) return { cont: true, tag: s.tag, beats: s.beats || [] }; const o = { ...s }; delete o.lens; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
    shots[i] = () => {
      const tag = E.CUR.tag || ln.subs[0].tag; let k = ln.subs.findIndex(q => q.tag === tag); if (k < 0) k = 0;
      const spec = ln.subs[k], SB = sub[i][k], t = E.CUR.T ?? E.T;
      SET.sunset(false);
      const A = ln.stage(t, spec.tag) || {};
      const { P, L } = spec.lens(A, t);
      if (ln.street) { const gp = st(0, 0, 0).y; if (P.y < gp + 0.3) P.y = gp + 0.3; }
      look(ln.look, L);
      if (spec.exp) E.renderer.toneMappingExposure *= spec.exp;   // hunt3: per-shot exposure trim (as act2)
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      // the drift orbits / cranes around L: never let it take the lens into the ground
      { const C = E.camera.position, gy = st(0, 0, 0).y; if (C.y < gy + 0.35) { C.y = gy + 0.35; E.camera.updateMatrixWorld(true); } }
    };
  }
  return { lines: [24, 35], shots, sub };
}
