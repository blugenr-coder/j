// s15 "Never Stop Running" - ACT 3 (engine lines 28-41 = docs/shotlist.md S47-S72): the shape was Grandpa all along, "Go!", out
// of the dust and up the hill, the ladder and the roof run, the leap down in front of Dad, arms out: "STOP!" (CRASH), Dad stops for
// the first time and the whole town with him, the thunder goes quiet (it was their feet), the cloud sinks as red snow, blue sky, the
// real storm long ago, the dust truth (first shown at L38), the glasses go CLEAR, Grandpa + Mia come up the hill, Dad on his knees
// smiles (CRASH), the houses off their wheels and the hugs.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [28, 41], shots: { i: fn }, sub: { i: [sub-shots] } })
// The world / convoy / cloud / helpers / install loop are the shared rig (web/story/rig15.js, docs/ACT_NOTES.md). Everything here is
// a pure function of story time. Crash-ins here: L33 "stop", L40 "smiled".
import { rig15 } from './rig15.js';
export default function act3(E) {
  const { v3, PI, S, SET, CH, B, clamp } = E;
  const R15 = rig15(E);
  const { MO, MOT, K, Wd, CV, W, sm, lerp, R, RY, RYd, TAN, RT, gy, head, fwd, faceL, pairL, rel, tiltUp, D0, DF, DD,
    sT, sC, sIn, sGpa, sOut0, LAD, sTail, dadGrip, dadPush, sp } = R15;
  const LN = {};
  // SET.leap's arc adds max(A.y, B.y) + h (absolute heights: a 30+ u high arc on this hilly road; reported in docs/ACT_NOTES.md):
  // keep its pose, put the feet on a plain hop A -> B with apex h (pure in k)
  const leap = (id, A, B, k, t, o = {}) => { const c = SET.leap(id, A, B, k, t, o), h = o.h ?? 1.0;
    const h0 = o.h ?? 1.2, dy = Math.abs(B.y - A.y), theirs = (Math.max(A.y, B.y) + h0) * 4 * k * (1 - k) * (1 - 0.3 * dy / (h0 + dy));
    CH[id].g.position.y += h * 4 * k * (1 - k) - theirs; CH[id].g.updateMatrixWorld(true); return c; };
  const sA = (id, t) => { const h = Wd.houses.find(q => q.id === id); return Wd.sOf(h.o, h.lag, t); };   // a house's road s (the road frame AT the house)
  // ---- from act2's inside staging (lines 20-29): Daniel at the fixed inside spot, Grandpa + Mia
  const IN = { look: 'd15cloud', cloud: 'in', town: false };
  const danIn = (t, o = {}) => { const p = R(sIn, -0.8);
    E.S('dan', p, RYd(sIn) + (o.dy || 0), { t, face: o.face ?? 'scared', calm: true, headY: o.headY }); SET.groundFeet('dan'); };
  const gpaIn = (t, o = {}) => { const s = sGpa(t), ry = RY(s), p = R(s, -0.2);
    if (o.kneel) { SET.kneel('gpa', p, ry, 1, t, { face: o.face ?? 'happy', arms: 'down' }); SET.stickAt && SET.stickAt('gpa', R(s + 0.3, 0.55)); }
    else { SET.limp('gpa', p, ry, s, t, { face: o.face ?? 'tired' });
      const m = R(s + 0.12, -1.3); S('mia', m, ry, { t, walk: 0, dist: s, amp: 0.45, face: o.mface ?? 'scared', calm: true }); SET.groundFeet('mia'); SET.handInHand('gpa', 'ArmL', 'mia', 'ArmR'); }
    return { s, p }; };
  // L28 the line-3 lens matched (now we know it is him), then Grandpa's sad face
  LN[28] = { look: 'd15day', cloud: 1, lookOf: tag => tag === 'face' ? 'd15cloud' : 'd15day', cloudOf: tag => tag === 'face' ? 'in' : 1,
    stage: (t, tag) => { if (tag === 'face') { danIn(t, { face: 'sad' }); const G = gpaIn(t, { kneel: 1, face: 'sad' }); SET.rasp && SET.rasp('gpa', t, { base: 'sad' }); return { s: sIn, g: G }; }
      const tf = 13.6 + (t - 88.57) * 0.6, g = R(sC(tf) + 18, -2, 0); SET.limp('gpa', g, RY(sC(tf) + 18), sC(tf) + 18, tf, {}); SET.darkShape && SET.darkShape('gpa', 1); return { s: sT(tf), tf }; },
    tshiftOf: tag => tag === 'face' ? 0 : null, subs: [
    sp('edge', 'every', (A, t) => ({ P: R(sT(A.tf) - 40, 13, 2.2), L: R(sC(A.tf) + 18.5, -2, 1.5) }), { drift: DF, shape: 'gpa', twarp: t => 13.6 + (t - 88.57) * 0.6 }),
    sp('face', 'you', (A, t) => faceL('gpa', 0.21, -28, 0.04), { drift: DD }),
  ] };
  // L29 "Go": Grandpa points up the hill, Mia at his side; Daniel's face (brave); Daniel leaves the frame
  // hunt3: in r0 the lens sat straight behind Daniel (his back, Grandpa half behind his head) and Grandpa's raised LEFT arm crossed
  // Mia's face (she stood on his left). Now Mia stands on his RIGHT, a step down the road; the 'go' lens is up the road over
  // Daniel's right shoulder (offset +x, so Grandpa's face is clear of Daniel's head) and Grandpa points up the hill with his left
  // arm out past Daniel's side, level (not across his face). 'bye': from up the road, Grandpa + Mia watching him go (faces), Daniel
  // runs out past the lens.
  const ryTo = (a, b) => Math.atan2(-(b.x - a.x), -(b.z - a.z)), ryMix = (r1, r2, k) => r1 + Math.atan2(Math.sin(r2 - r1), Math.cos(r2 - r1)) * k;
  const lens29 = () => R(sIn, -0.8).addScaledVector(TAN(sIn), 2.4).addScaledVector(RT(sIn), 1.7).add(v3(0, 2.15, 0));
  LN[29] = { ...IN, stage: (t, tag) => { const s = sGpa(t), p = R(s, -0.2), dp = R(sIn, -0.8), LP = lens29();
    const ry = tag === 'bye' ? ryMix(RY(s), ryTo(p, R(sIn + 3, -0.8)), 0.5) : ryMix(ryTo(p, dp), ryTo(p, LP), 0.3);
    E.S('gpa', p, ry, { t, face: 'happy', calm: true }); SET.groundFeet('gpa'); SET.stickAt && SET.stickAt('gpa', p.clone().addScaledVector(TAN(s), 0.35).addScaledVector(RT(s), 0.6));
    if (tag === 'go') SET.aim('gpa', 'ArmL', 1.95, 0, -0.3);   // pointing up the hill, out past Daniel's side
    SET.rasp && SET.rasp('gpa', t, { base: 'happy' });
    const m = R(s - 0.45, 1.75); E.S('mia', m, tag === 'bye' ? RY(s) + 0.25 : ryMix(ryTo(m, dp), ryTo(m, LP), 0.6), { t, face: 'happy', calm: true }); SET.groundFeet('mia');
    if (tag === 'bye') { const k = sm(W(29, "we'll"), W(29, 'you') + 0.4, t), sd = sIn + 4 * k; SET.run('dan', R(sd, -0.8), RY(sd), sd, t, { face: 'brave' }); }
    else { E.S('dan', dp, ryMix(ryTo(dp, p), ryTo(dp, LP), 0.3), { t, face: 'brave', calm: true }); SET.groundFeet('dan'); }
    return { s: sIn }; }, subs: [
    sp('go', 'go', (A, t) => { const m = head('gpa').lerp(head('mia'), 0.3); return { P: lens29(), L: m.add(v3(0, -0.7, 0)).lerp(head('dan'), 0.15) }; }, { drift: DD }),
    sp('bye', "we'll", (A, t) => { const m = head('gpa').lerp(head('mia'), 0.4), s = sGpa(t); return { P: m.clone().addScaledVector(TAN(s), 3.6).addScaledVector(RT(s), 1.0).add(v3(0, 0.15, 0)), L: m.add(v3(0, -0.65, 0)) }; }, { drift: DD }),
  ] };
  // L30 Daniel bursts out of the base dust into the daylight and sprints up the hill (low from ahead, the wall behind him)
  const sOutD = t => lerp(sOut0, sT(K.climb) - 23.8 - MO.HOUSE.L / 2 - 1.0, clamp((t - K.out) / (K.climb - K.out)));
  LN[30] = { look: 'd15day', cloud: 1, stage: (t) => { const s = sOutD(t); SET.run('dan', R(s, -3.9), RY(s), s, t, { face: 'brave', lean: 0.22 }); return { s }; }, subs: [
    sp('out', 'i', (A, t) => rel(head('dan'), A.s, 3.4, -5.4, 0.3, 0, 0, -0.5), { drift: D0, spotR: 3.2, clearR: 4.5 }),   // hunt3: was (4.5, 1.4): the lens sat in A3's wagon (a plank across the frame); -3.6 still caught A3's push bar + a pusher's hand
  ] };
  // L31 wide from behind the tail up the slope (Daniel small coming up), then the pushers straining at A3's bar
  LN[31] = { look: 'd15day', cloud: 1, stage: (t) => { const s = sOutD(t); SET.run('dan', R(s, -3.9), RY(s), s, t, { face: 'brave', lean: 0.22 }); return { s }; }, subs: [
    sp('slope', 'the', (A, t) => ({ P: R(A.s + 2, 16.5, 3.4), L: R(A.s + 4.5, -3, 3.0) }), { drift: DF }),
  ] };
  // L32 up A3's back ladder, then along the ridges (the gap leap over A2's pushers)
  const roofRun = t => { const A3 = Wd.houses.find(q => q.id === 'A3'), A2 = Wd.houses.find(q => q.id === 'A2'), r3 = A3.ridge || { z0: -3, z1: 3 }, r2 = A2.ridge || { z0: -3, z1: 3 };
    const t1 = K.roofs, t2 = t1 + 0.85, t3 = t2 + 0.45, t4 = K.jump;
    if (t < K.climb + 0.05) { const s = sOutD(t); SET.run('dan', R(s, -3.9), RY(s), s, t, { face: 'brave' }); return 'run'; }
    if (t < t1) { const L = LAD(), u = clamp((t - K.climb) / (t1 - K.climb)); SET.climb('dan', L.foot, L.top, RY(sT(t) - 23.8), u, t, {}); return 'climb'; }
    if (t < t2) { const z = lerp(r3.z0, r3.z1, (t - t1) / (t2 - t1)), p = Wd.roofPoint('A3', t, z, 0); SET.run('dan', p, RY(sT(t)), z * 3, t, { face: 'brave', gy: () => p.y }); return 'roofA3'; }
    if (t < t3) { const A = Wd.roofPoint('A3', t, r3.z1, 0), Bp = Wd.roofPoint('A2', t, r2.z0, 0); leap('dan', A, Bp, (t - t2) / (t3 - t2), t, { h: 1.0 }); return 'leap'; }
    const z = lerp(r2.z0, r2.z1, clamp((t - t3) / (t4 - t3))), p = Wd.roofPoint('A2', t, z, 0); SET.run('dan', p, RY(sT(t)), z * 3, t, { face: 'brave', gy: () => p.y }); return 'roofA2'; };
  LN[32] = { look: 'd15day', cloud: 1, stage: (t) => { const ph = roofRun(t); Wd.update(t); return { s: sT(t) - 18, ph }; }, subs: [
    sp('ladder', 'so', (A, t) => { const L = LAD(), F = CV.houseFrame('A3', t); return { P: L.foot.clone().addScaledVector(RT(sA('A3', t)), -8.0).addScaledVector(TAN(sA('A3', t)), -3.5).add(v3(0, 3.4, 0)), L: L.foot.clone().lerp(L.top, 0.55) }; }, { drift: D0 }),
    sp('roofs', 'ran', (A, t) => rel(head('dan'), A.s, 1.2, -5.2, 0.6, 0.6, 0, -0.9), { drift: D0 }),
  ] };
  // L33 the leap down in front of Dad (into the slot between his crossbar and A1's back wall), arms out: "STOP!" CRASH
  // hunt3: rig15's dadPush switches pushBar's `still` on at one frame (lean 0.46 -> 0.1 and the run clip -> a stand): a pose POP
  // mid-shot (L33 at stopYell + 0.5 = 106.10, L34 at stopped - 0.4 = 107.89). Here the run pose stays on (the stride freezes as the
  // town's distance stops growing) and the lean eases 0.46 -> 0.12 from "STOP!" to "stopped": no pop.
  const dadPush3 = (t, o = {}) => { const { F, bar } = dadGrip(t); return SET.pushBar('dad', bar, F.Z.clone(), t, { dist: sT(t), still: false, axis: F.X.clone().negate(),
    spread: 1.18 / (CH.dad.sc / 0.407), face: o.face ?? 'worried', lean: lerp(0.46, 0.12, sm(K.stopYell + 0.2, K.stopped, t)) }); };
  const slotP = t => { const { F, bar } = dadGrip(t); const p = bar.clone().addScaledVector(F.Z, 1.0); p.y = gy(p.x, p.z); return { p, F }; };
  LN[33] = { look: 'd15day', cloud: 1, skip: ['dad'], stage: (t, tag) => { dadPush3(t, { face: t > K.stopYell ? 'shock' : 'worried' });
    const { p, F } = slotP(t), ry = Math.atan2(F.Z.x, F.Z.z);
    if (t < K.land2) { const A = Wd.roofPoint('A2', K.jump, (Wd.houses.find(q => q.id === 'A2').ridge || { z1: 3 }).z1, 0); leap('dan', A, slotP(K.land2).p, clamp((t - K.jump) / (K.land2 - K.jump)), t, { h: 0.8 }); }
    else SET.armsOut('dan', p, ry, t, { k: sm(K.arms - 0.1, K.arms + 0.3, t), face: t > K.stopYell - 0.1 ? 'scream' : 'brave' });
    return { p, F }; }, subs: [
    sp('jump', 'i', (A, t) => ({ P: A.p.clone().addScaledVector(RT(sA('A1', t)), -5.5).addScaledVector(TAN(sA('A1', t)), -1.2).add(v3(0, 4.2, 0)), L: A.p.clone().addScaledVector(TAN(sA('A1', t)), -0.4).add(v3(0, 1.5, 0)).lerp(head('dan'), 0.7 * (1 - sm(K.land2 - 0.25, K.land2 + 0.15, t))) }), { drift: D0 }),   // follows him down from A2's ridge
    sp('stop', 'arms', (A, t) => { const hn = head('dan'), hd = head('dad'); return { P: hn.clone().addScaledVector(A.F.Z, 1.5).addScaledVector(A.F.X, -1.75).add(v3(0, 0.75, 0)), L: hd.clone().add(v3(0, -0.45, 0)).addScaledVector(A.F.X, 0.35) }; },   // hunt3: wider (Daniel's head hid Dad's face on the crash)
      { drift: DD, beats: [B.crashIn('stop', 0.62, { lead: -0.1, dur: 0.4 })] }),
  ] };
  // L34 Dad's face (shock: the first time he stands still), A1's wheel stopping, the whole town still (high wide)
  LN[34] = { look: 'd15day', cloud: 1, skip: ['dad'], stage: (t) => { dadPush3(t, { face: 'shock' }); const { p, F } = slotP(t);
    SET.armsOut('dan', p, Math.atan2(F.Z.x, F.Z.z), t, { k: 1 - sm(K.stopped, K.town, t) * 0.7, face: 'brave' }); return { s: sT(t), F }; }, subs: [
    sp('dad', 'for', (A, t) => faceL('dad', 0.2, -40, 0.16), { drift: DD }),
    sp('still', 'and', (A, t) => ({ P: R(A.s + 14, 13, 18), L: R(A.s - 14, -2, 0) }), { drift: DF }),
  ] };
  // AFTER THE STOP (35-41): nothing moves along the road; Dad + Daniel walk back to the tail (they stand there from line 35)
  const TX = { dan: -7.2, dad: -8.7, mid: -7.95 };   // the pair on the LEFT VERGE at the tail (free of the lane-A houses and the cart)
  // hunt3: on the verge camber a grounded R6 foot touches with ONE corner (0.06-0.08 gap under the leg centre: read as floating in the low L35 lens): sink it 60 % of the centre gap
  const plant = id => { const ch = CH[id]; ch.g.updateMatrixWorld(true); let g = 0; for (const k of ['LegL', 'LegR']) { const m = ch.P[k + 'Mesh'] || ch.P[k]; if (!m) continue; const b = new E.THREE.Box3().setFromObject(m), c = b.getCenter(v3()); g = Math.max(g, b.min.y - gy(c.x, c.z)); } ch.g.position.y -= 0.6 * Math.min(0.15, g); ch.g.updateMatrixWorld(true); };
  const tailPair = (t, o = {}) => { const s = sTail(t); E.S('dan', R(s + 0.2, TX.dan), o.danRy ?? RYd(s), { t, face: o.dface ?? 'normal', calm: true, headX: o.up ? -0.5 : 0 }); SET.groundFeet('dan'); plant('dan');
    if (!o.noDad) { E.S('dad', R(s + 0.5, TX.dad), RYd(s) + 0.15, { t, face: o.face ?? 'worried', calm: true, headX: o.up ? -0.5 : 0 }); SET.groundFeet('dad'); plant('dad'); } return { s }; };
  LN[35] = { look: 'd15day', cloud: 1, skip: ['dad'], stage: (t, tag) => tailPair(t, { dface: 'worried' }), subs: [
    sp('quiet', 'and', (A, t) => ({ P: R(sT(t) - 20, -24, 12), L: R(sT(t) - 30, 2, 4) }), { drift: DF }),
    sp('feet', 'it#1', (A, t) => ({ P: R(A.s - 2.9, TX.mid + 0.7, 0.95), L: R(A.s + 0.5, TX.mid, 0.3) }), { drift: DD }),   // hunt3: knee height looking down a little onto the soles (r0: 1.15 up, L under the road: an empty road under legs that read as floating)
  ] };
  // L36 the wall sinks (wide from the town looking back), red snow on Daniel's glasses, tilt up to the blue sky
  LN[36] = { look: 'd15day', cloud: 1, snow: 1, turn: 1, skip: ['dad'], sinkK: (tw, T0) => 0.6 * sm(W(36, 'slowly'), W(36, 'sank') + 0.6, T0), stage: (t, tag) => tailPair(t, { up: tag === 'blue', dface: tag === 'blue' ? 'happy' : 'gasp' }), subs: [
    sp('sink', 'slowly', (A, t) => ({ P: R(A.s + 13, -10.8, 2.4), L: R(A.s - 30, -6, 14) }), { drift: DF, clearW: 3.5, spotR: 3.5 }),   // hunt3: further back + higher (at 7 u the sinking veils hid the ground under the pair: they floated)
    sp('snow', 'it', (A, t) => faceL('dan', 0.22, 25, 0.0), { drift: DD }),
    sp('blue', 'and', (A, t) => tiltUp({ P: R(A.s - 3.0, TX.mid, 2.7), L: R(A.s + 0.35, TX.mid, 1.7) }, sm(W(36, 'turned') - 0.1, W(36, 'blue') + 0.5, t) * 0.6, R(A.s + 3, TX.mid, 30)), { drift: DF }),
  ] };
  // L37 flashback (grey-blue): the real storm chased the ancestors; it ended (the sky clears); they kept running
  E.LOOKS.d15storm3 = { ...E.LOOKS.d15storm, exp: 1.8 };   // hunt3: 'ended' dipped to luma 65.8 (123.57) while the dark storm mass filled the frame
  LN[37] = { look: 'd15storm', lookOf: tag => tag === 'ended' ? 'd15storm3' : 'd15storm', cloud: 1, cloudNight: 1, cloudK: 1.8, tshift: -95, stage: (t, tag) => ({ s: sT(t - 95) }), turnOf: tag => tag === 'ended' ? 1 : 0, turnK: (T0) => sm(W(37, 'it'), W(37, 'ended') + 0.8, T0),
    sinkK: (tw, T0, tag) => tag === 'ended' ? 0.55 * sm(W(37, 'it'), W(37, 'ended') + 1.2, T0) : 0,
    post: (T0, tag) => { if (tag !== 'storm') return; const f = 1.0 * Math.exp(-Math.abs(T0 - W(37, 'storm') - 0.05) * 7) + 0.8 * Math.exp(-Math.abs(T0 - W(37, 'chased') - 0.35) * 8); if (f > 0.02) SET.flash(f); }, subs: [
    sp('storm', 'long', (A, t) => ({ P: R(A.s + 16, 10, 3.0), L: R(A.s - 20, -2, 14) }), { drift: DF }),
    sp('ended', 'it', (A, t) => ({ P: R(A.s + 10, -12, 3.0), L: R(A.s - 30, 2, 9) }), { drift: DF }),
  ] };
  // L38 THE TRUTH (first time shown): running feet kick up red dust that rises and joins the wall
  const footRunner = CV.runners.filter(q => Math.abs(q.x) < 2.5 && q.o < -25 && !q.kid).sort((a, b) => Math.abs(a.x) - Math.abs(b.x))[0] || CV.runners.filter(q => !q.kid)[0];   // hunt3: a tail runner in the middle of the dirt road (v21; r0: the grass verge, no dust showed; houses' wheels are clear of the tail)
  // hunt3: the r0 puffs were specks (the truth did not read): this line redraws the foot dust with bigger, rising puffs (post)
  const EM38 = R15.EM.map(e => ({ ...e, size: (e.size || 0.6) * 2.4, rise: (e.rise ?? 1) * 3.6, back: (e.back ?? 2.2) * 1.3 }));
  LN[38] = { look: 'd15day', cloud: 1, puffs: 2.2, tshift: -95, post: (T0) => { R15.PU.update(T0 - 95, E.camera, EM38, 3.0); }, keep: footRunner ? [footRunner.id] : [], stage: (t) => ({ s: sT(t - 95), foot: footRunner ? footRunner.id : 'v0' }), subs: [
    sp('feet', 'our', (A, t) => { const q = CH[A.foot].g.position; return { P: q.clone().addScaledVector(TAN(A.s), -4.6).addScaledVector(RT(A.s), 1.3).add(v3(0, 0.35, 0)), L: q.clone().addScaledVector(TAN(A.s), 1.2).add(v3(0, 0.5, 0)) }; }, { drift: DD }),   // hunt3: low BEHIND the runner (the shot list's S66): the puffs kick back toward the lens, the town ahead
    sp('dust', 'our#1', (A, t) => ({ P: R(A.s - 24, -18, 5.5), L: R(A.s - 40, -2, 3.0) }), { drift: DF }),
  ] };
  // L39 Daniel close: the lenses go CLEAR on "glasses" (the wipe)
  const wipe = t => { const w = W(39, 'glasses'), u = (t - (w - 0.45)) / 0.75; if (u <= 0 || u >= 1) return; const ch = CH.dan; ch.g.updateMatrixWorld(true);
    const x = lerp(0.75, -0.55, sm(0.15, 0.85, u)), up = Math.sin(PI * u);   // the right hand comes up, sweeps across both lenses, drops
    SET.reach('dan', 'ArmR', ch.P.HeadMesh.localToWorld(v3(x, -0.05 - 0.9 * (1 - up), -0.8))); };
  LN[39] = { look: 'd15blue', cloud: 0, skip: ['dad'], stage: (t) => { tailPair(t, { dface: 'happy', danRy: RY(sTail(t)) }); wipe(t); return { s: sTail(t) }; }, subs: [
    sp('wipe', "that's", (A, t) => faceL('dan', 0.24, 28, 0.03), { drift: DD, beats: [B.push('red', 0.88, 0.5)] }),
  ] };
  // L40 Grandpa + Mia walk up the hill; Dad drops to his knees; CRASH "smiled" on Dad's face (the first smile)
  const gm = t => { const s = sTail(t) - 18 + 1.2 * (t - 130); SET.limp('gpa', R(s, TX.mid + 2.2), RY(s), s, t, { face: 'happy' });
    S('mia', R(s + 0.15, TX.mid + 1.1), RY(s), { t, walk: 0, dist: s, amp: 0.45, face: 'happy', calm: true }); SET.groundFeet('mia'); SET.handInHand('gpa', 'ArmL', 'mia', 'ArmR'); return s; };
  LN[40] = { look: 'd15blue', cloud: 0, skip: ['dad'], stage: (t, tag) => { const g = gm(t), s = sTail(t);
    E.S('dan', R(s + 0.2, TX.dan), RYd(s), { t, face: 'cry_smile', calm: true }); SET.groundFeet('dan');
    const k = sm(K.knees - 0.1, K.knees + 0.6, t); if (k > 0) SET.kneel('dad', R(s - 0.6, TX.dad), RYd(s), k, t, { face: t > K.smiled - 0.05 ? 'happy' : 'cry_smile', arms: 'down' });
    else { E.S('dad', R(s + 0.5, TX.dad), RYd(s), { t, face: 'shock', calm: true }); SET.groundFeet('dad'); }
    return { s, g }; }, subs: [
    sp('come', 'then', (A, t) => ({ P: R(A.g + 4.6, TX.mid - 1.3, 1.8), L: R(A.g, TX.mid + 1.7, 1.3) }), { drift: DF }),
    sp('smile', 'dad', (A, t) => faceL('dad', 0.18, 30, 0.05), { drift: DD, beats: [B.crashIn('smiled', 0.75, { lead: -0.1, dur: 0.45 })] }),
  ] };
  // L41 later: the settled village on the crest meadow (houses on footings, no wheels); people running TOWARD each other; the
  // family hugs (Dad + Grandpa, Daniel + Mia)
  const vs = MO.sOfU(393);
  const PAIRS = [['v0', 'v1', 0], ['v4', 'v5', 6], ['v8', 'v9', -7], ['v10', 'v11', 12], ['v13', 'v14', -13]];
  const villageLife = (t, tag) => { let n = 0;
    for (const [a, b, ds] of PAIRS) { const s = vs + ds, x0 = (n++ % 2 ? 3.5 : -3.5), k = sm(135.6, 139.9, t), gap = lerp(7, 0, k);
      if (gap > 0.9) { SET.run(a, R(s + gap / 2, x0), RYd(s), s, t, { face: 'happy', amp: 0.8 }); SET.run(b, R(s - gap / 2, x0 + 0.3), RY(s), s, t + 0.3, { face: 'happy', amp: 0.8 }); }
      else SET.hugAdults(a, b, R(s + 0.35, x0), RYd(s), t, {}); }
    for (const [id, ds, x] of [['v28', 3, 7.5], ['v29', 4.5, 8.2], ['v16', -3, -8], ['v20', 9, -6.5], ['v22', -10, 7]]) { const p = R(vs + ds, x); E.S(id, p, RY(vs) + (x > 0 ? 1.3 : -1.3), { t, face: 'happy', calm: true }); SET.groundFeet(id); }
    const fs = vs - 1, k1 = R(fs + 1.6, -0.4), k2 = R(fs + 3.3, -2.3);   // beside the kids across the view (both pairs 3/4 to the lens)   // hunt3: standing hugs ACROSS the road (hugKneel's R6 kneel read as Daniel lying on the road; r1 hugged along the road: backs to the lens)
    SET.hugAdults('dan', 'mia', k1, ryTo(k1, k1.clone().add(RT(fs))), t, { af: 'cry_smile', bf: 'happy', side: -0.42 }); SET.hugAdults('dad', 'gpa', k2, ryTo(k2, R(fs + 4.9, 2.6)) - 0.75, t, { af: 'happy', bf: 'happy', side: -0.42 });   // Dad faces 43 deg off the lens: his smile beside (shorter) Grandpa's head   // hunt3: standing hug (hugKneel's R6 kneel read as Daniel lying on the road, Mia's back to the lens)
    E.S('baker', R(vs + 6, 9.0), RY(vs) - 1.4, { t, face: 'happy', calm: true }); SET.groundFeet('baker');
    return { s: fs }; };
  LN[41] = { look: 'd15blue', cloud: 0, settled: 1, town: { hide: 1 }, stage: (t, tag) => villageLife(t, tag), subs: [
    sp('village', 'now', (A, t) => ({ P: R(vs - 22, -2, 7.5), L: R(vs + 6, 0, 2.5) }), { drift: DF }),
    sp('hugs', 'but', (A, t) => { const m = head('dan').lerp(head('mia'), 0.35).lerp(head('dad').lerp(head('gpa'), 0.4), 0.45); return { P: R(A.s + 1.6 + 3.3, -0.4 + 3.0, 2.3), L: m.add(v3(0, -0.7, 0)) }; }, { drift: DD }),   // hunt3: 3/4 behind Mia: Daniel's face over her shoulder, Grandpa's over Dad's (R6 faces are front decals: a profile shows none)
  ] };
  // the pacing pass's alternates (sl15.js DROP) are left out of the table above: 29 make, 34 wheel, 35 listen, 37 kept, 40 knees, 41 toward
  return R15.install(LN, [28, 41], 'act3');
}
