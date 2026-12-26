// s20 "I Was Too Big For The Door" - ACT 2 (lines 13-25 = docs/shotlist.md S23-S49): "He got DOOR!" (Kyle laughs, mimes the
// bonk), the square cracks up, the Mayor hands Daniel the mop, the marker door on his forehead; NIGHT 1 (half moon): a Stomper
// reaches over the wall, Daniel runs to help, a Puff floats him into the fountain, the Door creaks + PING; DAY 2: the Door
// bulges, light leaks, warm + humming, a Stilt steps over him; NIGHT 2 (three-quarter moon): two Stompers pound the wall, the
// Bricks crack, BOOM: buried in sandbags, the Door spits three nails, pulses with the footsteps + his heartbeat, the sleeves
// look shorter; NIGHT 3 (full moon): five Stompers; the wall shattered / bowling pins / knotted / popped.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [13, 25], shots: { i: fn }, sub: { i: [sub-shots] } }).
// Ported from web/test/sl20.js (the runnable shot list), self-contained (docs/ACT_NOTES.md SHARED INIT): world20 / roles20 /
// stompers20 are built idempotently (guards on SET.world20Reset / SET.role20 / SET.stompRig20).
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end from build/timing.json, never
// seconds. Lenses are re-solved every frame and written into the sub-shot's P / L before cam(), so the engine's beats (crash-ins,
// pushes, shakes) and drift ride on top.
import { world20 } from './m20/world20.js';
import { roles20 } from './m20/roles20.js';
import { stompers20 } from './m20/stompers20.js';
function build(E) {
  const { THREE, v3, PI, look, cam, S, SET, CH, B } = E;
  const clamp = E.clamp || ((x, a = 0, b = 1) => Math.min(b, Math.max(a, x)));
  E.CAM.cutOffset = 0.03;
  if (!SET.world20Reset) world20(E, {}); if (!SET.role20) roles20(E); if (!SET.stompRig20) stompers20(E);
  const sq = SET.sq, MAP = SET.MAP, ST = SET.stompers20, gy = (x, z) => SET.gy(x, z);
  // ------------------------------------------------------------------------------------------------ helpers (sl20.js)
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act2: no word ${w} in line ${i}`); };
  const WE = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.e ?? x.s + 0.3; throw new Error(`act2: no word ${w} in line ${i}`); };
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const eio = u => (u = clamp(u), u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const lerp = (a, b, k) => a + (b - a) * k;
  const G = (x, z, dy = 0) => { const p = sq(x, 0, z); p.y = gy(p.x, p.z) + dy; return p; };          // a town point on the ground
  const R = (x, z, dy = 0) => { const p = sq(x, 0, z); p.y = SET.gy20(p.x, p.z) + dy; return p; };     // on the ridge / meadow
  const faceTo = (p, P) => Math.atan2(p.x - P.x, p.z - P.z);                                           // R6 ry so that p faces P
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const st = (id, p, P, t, f = 'normal', o = {}) => { if (!CH[id]) return null; const ch = S(id, p, o.ry ?? faceTo(p, P), { t, face: f, calm: true, ...(o.pose || {}) });
    SET.role20(id, o.role || null, o.ro || {}); if (!o.noGround) SET.groundFeet(id); return ch; };
  const mv = (P0, L0, P1, L1, ta, tb) => (t) => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); return { P: P0.clone().lerp(P1, k), L: L0.clone().lerp(L1, k) }; };
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.12, yaw: 0.3, pitch: 0.06, push: 0.15, mode: 'wander' },
    DS = { v: 0.14, yaw: 0.45, pitch: 0.03, push: 0.18, mode: 'wander' }, DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' },
    DT = { v: 0.03, yaw: 0.25, pitch: 0.08, push: 0.15, mode: 'wander' };
  const LN = {}, LOG = {};
  const sp = (tag, at, lens, o = {}) => ({ tag, at, lens, drift: D0, ease: 'out', ...o });
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('ACT2', k, ...a); };
  const crash = (at, k = 0.62, o = {}) => B.crashIn(at, k, { lead: -0.02, dur: 0.2, ...o });
  const DOOR = { p: sq(0, 0.32, -12), ry: PI };   // the Old Door, front +Z (out to the square)
  const wallTopAt = x => { let best = null; for (const w of SET.walls20) { const b = new THREE.Box3().setFromObject(w); if (x >= b.min.x - 0.5 && x <= b.max.x + 0.5) best = b; } return best ? v3(x, best.max.y, best.max.z) : sq(x - MAP.Sq.x, 2.4, -28.4); };
  const gapsNear = (x, r = 14) => MAP.WallGaps.filter(p => Math.abs(p.x - sq(x, 0, 0).x) < r);
  const hood = (m, o) => SET.hoodie20(m, o || {});
  const NIGHT = (moon, marks) => ({ look: 'fnight', moon, night: 1, marks });
  const DAY = marks => ({ look: 'fday', moon: 0, night: 0, marks });
  // tip an R6 about a pivot (its feet): axis world, angle rad (the bowling pins, the flying Bricks)
  const tip = (id, pivot, axis, ang) => { const g = CH[id].g; const q = new THREE.Quaternion().setFromAxisAngle(axis.clone().normalize(), ang);
    g.position.sub(pivot).applyQuaternion(q).add(pivot); g.quaternion.premultiply(q); g.updateMatrixWorld(true); };
  // ------------------------------------------------------------------------------------------------ the sandbags (L21-L23)
  // the stack at MAP.Sandbags[1] (15 separate bags). The rest pose is kept on the node (userData.a2p0 / a2q0, set once) and put
  // back by world20Reset (wrapped once below, so the act1 / act3 frames never see the bags where an act2 frame left them).
  const BAGS = (() => { const sb = MAP.Sandbags[1]; if (!sb || !sb.o) return []; const L = []; sb.o.updateMatrixWorld(true);
    sb.o.traverse(n => { if (/^Bag\d\d$/.test(n.name)) { n.userData.a2p0 ??= n.position.clone(); n.userData.a2q0 ??= n.quaternion.clone(); L.push({ n, p0: n.userData.a2p0, q0: n.userData.a2q0, w0: n.parent.localToWorld(n.userData.a2p0.clone()) }); } }); return L; })();
  const bagsHome = () => { for (const b of BAGS) { b.n.position.copy(b.p0); b.n.quaternion.copy(b.q0); } };
  if (!SET.world20Reset.a2bags) { const r0 = SET.world20Reset; SET.world20Reset = (t = 0) => { r0(t); bagsHome(); }; SET.world20Reset.a2bags = true; }
  const pre = () => { bagsHome(); if (SET.stompFX20) SET.stompFX20.shakeK = 1; };
  const crowd = (t, f = 'happy', o = {}) => { [['v0', -5.5, -3], ['v3', -3.8, -1.6], ['v6', 4.6, -2.4], ['v9', 6.2, -4.5], ['k7', -6.8, -5.5], ['v12', -1.4, 0.6]].forEach(([id, x, z], j) => { if (!CH[id]) return; if (o.pos && o.pos[id]) [x, z] = o.pos[id];
      if (o.skip && o.skip.includes(id)) return;
      if (o.laugh) SET.laugh20(id, G(x, z), faceTo(G(x, z), G(0, -6.5)), t + j * 0.31); else st(id, G(x, z), sq(0, 1, -10), t + j, f); });
    if (CH.mia && !o.noMia) st('mia', G(-4.6, -8.6), sq(0, 1, -4), t, o.laugh ? 'laugh' : 'grin', { pose: { waveR: o.laugh ? 0 : 1 } }); };

  // ================================================================================================ ACT 2 (lines 13-25)
  // L13 "Kyle yelled, 'He got DOOR!'": Kyle (Brick) points at Daniel, laughing; crash-in ON "DOOR"; "His power is walking through
  // doors": Kyle mimes it (marching on the spot, palms pushing an invisible door), the kids laugh.
  const PD13 = () => G(-0.4, -4.6), PK13 = () => G(0.6, -7.4);   // Kyle between Daniel and the Door (the Door + ridge behind him)
  LN[13] = { ...DAY('day1'), stage: (t, tag) => { SET.marks20('day1'); hood('baggy');
    st('dan', PD13(), PK13(), t, 'sad'); const X = head('dan');
    SET.pointLaugh20('v29', PK13(), faceTo(PK13(), tag === 'mime' ? sq(-3.2, 1, -6.6) : PD13()), X, t, { mime: tag === 'mime' }); SET.role20('v29', 'brick'); SET.groundFeet('v29');
    crowd(t, 'happy', { laugh: tag === 'mime', pos: { v6: [3.6, -8.8] } }); return {}; }, subs: [   // (hunt) v6 stood in front of the 'door' lens
    sp('door', 0, (A, t) => { const r = mv(sq(4.2, 1.9, -1.0), sq(0.0, 1.4, -5.9), sq(3.9, 1.85, -1.5), sq(0.0, 1.4, -5.9), TM[13].start, W(13, 'his'))(t); r.L.lerp(sq(0.6, 1.3, -7.4), sm(W(13, 'door') - 0.04, W(13, 'door') + 0.16, t)); return r; }, { drift: DT, beats: [crash([13, 'door'], 0.7)] }),   // (hunt) the crash lands on Kyle (Daniel leaves the frame whole)   // (hunt) a 2-shot from Kyle's side: Daniel in frame   // Daniel's POV side: he is just off frame left, Kyle points at him (at us)
    sp('mime', 'his', (A, t) => mv(sq(-3.5, 1.75, -6.6), sq(0.5, 1.25, -7.6), sq(-3.1, 1.75, -6.9), sq(0.5, 1.25, -7.6), W(13, 'his'), TM[14].start)(t), { drift: DD }),   // (hunt) a new angle (the old one was a jump cut off the 'door' crash)
  ] };
  // L14 "The square cracked up. Even the Mayor. He handed me a mop." Wide over the laughing crowd (all bouncing); "Even": the Mayor
  // laughs hardest and pats Daniel's head; "He": he hands him the MOP.
  const PD14 = () => G(-0.6, -6.4), PM14 = () => G(0.9, -6.9);
  LN[14] = { ...DAY('day1'), stage: (t, tag) => { SET.marks20('day1'); hood('baggy');
    st('dan', PD14(), sq(1.2, 1, -1.8), t, 'sad', { ry: PI / 2 + 0.5 }); SET.laugh20('mayor', PM14(), faceTo(PM14(), PD14()), t);
    const k = tag === 'mop' ? (t < W(14, 'he') ? 0.3 : lerp(0.6, 1, sm(W(14, 'handed'), W(14, 'mop') + 0.2, t))) : 0.2; if (tag !== 'laugh') SET.patMop20('mayor', 'dan', k, t);
    crowd(t, 'happy', { laugh: true, pos: { v0: [-3.0, -7.6], v3: [0.6, -8.8], v9: [-4.0, -6.6] }, skip: ['v6', 'k7', 'v12'] }); SET.laugh20('v29', G(2.8, -9.0), faceTo(G(2.8, -9), PD14()), t + 0.2); SET.role20('v29', 'brick'); SET.groundFeet('v29');
    ['k1', 'k2', 'k3'].forEach((id, j) => SET.laugh20(id, G(-3.2 + 1.4 * j, -9.6 - 0.4 * j), faceTo(G(-3.2 + 1.4 * j, -9.6), PD14()), t + 0.13 * j));
    return {}; }, subs: [
    sp('laugh', 0, (A, t) => mv(sq(-1.5, 2.4, -1.3), sq(-1.0, 1.3, -8.6), sq(-1.3, 2.35, -1.9), sq(-1.0, 1.3, -8.6),   // (hunt) from the crowd's front (was the Mayor's back filling the frame)
      TM[14].start, W(14, 'even'))(t), { drift: DS }),
    sp('mop', 'even', (A, t) => mv(sq(-1.6, 1.9, -2.5), sq(0.2, 1.1, -6.6), sq(-1.35, 1.85, -3.0), sq(0.2, 1.1, -6.6), W(14, 'even'), TM[15].start)(t), { drift: D0 }),
  ] };
  // L15 "Somebody drew a little door on my forehead." A kid draws the door with a marker (2-shot, faces ~30 %); "forehead": Daniel
  // alone, the marker door on his forehead, his lip trembling.
  const PD15 = () => G(0, -6);
  LN[15] = { ...DAY('day1'), stage: (t, tag) => { SET.marks20('day1'); hood('baggy'); const ch = st('dan', PD15(), sq(2, 1, -2.8), t, tag === 'lip' ? 'lip' : 'sad');
    const pd = CH.dan.g.position, f = v3(-Math.sin(CH.dan.g.rotation.y), 0, -Math.cos(CH.dan.g.rotation.y)); const rt = v3(-f.z, 0, f.x), kp = pd.clone().addScaledVector(rt, 0.95).addScaledVector(f, 0.25); kp.y = gy(kp.x, kp.z);
    if (tag === 'lip') { const q = G(-1.8, -4.0); st('k3', q, pd, t, 'laugh'); SET.foreheadDoor20(1, { draw: 1 }); } else { st('k3', kp, pd, t, 'laugh'); SET.drawForehead20('k3', 'dan', sm(W(15, 'drew'), W(15, 'forehead'), t), t); }
    if (tag === 'lip' && ch && ch.P.Head) ch.P.Head.rotateZ(0.02 * Math.sin(t * 40)); return { pd: pd.clone(), kp: kp.clone(), f: f.clone(), rt: rt.clone() }; }, subs: [
    // the side 2-shot: perpendicular to the Daniel -> kid line, a little to Daniel's front (his face 3/4, the marker on his forehead)
    sp('draw', 0, (A, t) => { const at = k => ({ P: A.kp.clone().addScaledVector(A.rt, -3.3 + 0.3 * k).addScaledVector(A.f, 1.0).setY(A.pd.y + 1.9), L: A.kp.clone().lerp(A.pd, 0.45).setY(A.pd.y + 1.45) });   // (hunt) from the kid's front: his laughing face + Daniel's, side by side
      const a = at(0), b = at(1); return mv(a.P, a.L, b.P, b.L, TM[15].start, W(15, 'forehead'))(t); }, { drift: DD }),
    sp('lip', 'forehead', (A, t) => mv(sq(1.05, 1.95, -4.35), sq(0.1, 1.25, -6.0), sq(0.9, 1.9, -4.65), sq(0.1, 1.25, -6.0), W(15, 'forehead'), TM[16].start)(t), { drift: DT }),
  ] };
  // L16 NIGHT 1, the HALF moon: "Half moon.": wide on the wall, the half moon, a Stomper looming behind it; "A Stomper reached over
  // the wall": its block arm comes over, the Brick kids in the gaps shove it back; "I ran to help": low front, Daniel sprinting
  // to the wall, sleeves flapping, the mop in his hand.
  const REACH16 = t => { const s = ST[2], top = wallTopAt(sq(12, 0, 0).x); SET.stompReach20(s, { p: sq(13, 0, -36.5), yaw: -0.1, t: t - W(16, 'reached') + 1.2, wallTop: top, target: top.clone().add(v3(-1, 4.0, 3.5)), glow: 1 });
    gapsNear(12, 14).forEach((p, k) => st(['v28', 'v30', 'v31'][k], p.clone(), p.clone().add(v3(0, 0, 10)), t + k, 'brave', { role: 'brick', ry: PI, pose: { armsUp: sm(W(16, 'reached') + 0.2, W(16, 'wall'), t) * 0.8 } })); };
  LN[16] = { ...NIGHT(0.5, 'night1'), stage: (t, tag) => { SET.marks20('night1'); hood('baggy', { flap: 1 }); REACH16(t);
    if (tag === 'run') { const p = G(11.5, -13.5 - 3.5 * sm(W(16, 'i'), TM[17].start, t)); SET.sprint20('dan', p, 0, t * 4, t, { face: 'brave' }); const h = SET.hand('dan', 'ArmR'), ax = v3(0, -0.3, 1).normalize(); SET.mop20(h.clone().addScaledVector(ax, 0.55), new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), ax)); return { p }; }   /* (hunt) the mop charged like a lance, head up front (was hidden / trailing on the cobbles) */
    st('dan', G(9, -15), sq(12, 4, -30), t, 'fright'); return {}; }, subs: [
    sp('reach', 0, (A, t) => mv(sq(12.0, 3.4, -7.0), sq(6, 8.5, -32), sq(11.0, 3.3, -9.5), sq(6, 8.5, -32), TM[16].start, W(16, 'i'))(t), { drift: DS }),
    // 3/4 behind + low: the shortest kid in town running AT the wall, the Stomper's arm over it, the half moon
    sp('run', 'i', (A, t) => ({ P: A.p.clone().add(v3(3.0, 0, 3.6)).setY(gy(A.p.x, A.p.z) + 1.6), L: A.p.clone().add(v3(-2.4, 2.6, -5)) }), { drift: D0 }),
  ] };
  // L17 "A Puff kid thought I was a lost toddler. Floated me off... into the fountain." The Puff girl (v35) scoops him up by the
  // hood (he dangles, kicking); "Floated": she floats off with him, patting his head; "into": she drops him; SPLASH into the
  // fountain on "fountain", the forehead door dripping.
  const C17 = () => MAP.Fountain.clone(), FLY17 = Math.atan2(0.6, -0.8);   // heading SW (-0.6, +0.8) to the fountain
  LN[17] = { ...NIGHT(0.5, 'night1'), stage: (t, tag) => { SET.marks20('night1'); hood('baggy');
    if (tag === 'splash') { const A = C17().add(v3(2.8, 4.6, 1.0)), Bp = C17().add(v3(2.4, 0, 1.6));   /* (hunt) out of the spray (r < 1.9 hid him), on the lens side */ Bp.y = MAP.FountainWaterY ?? Bp.y + 0.57; const tf = W(17, 'fountain');
      const k = clamp(0.35 + (t - tf) / 1.4); SET.splash20('dan', A, Bp, k, t, { ry: PI + 0.6 }); if (t > tf) SET.splash20(Bp.clone(), t - tf, 1);
      const pp = C17().add(v3(3.6, 0, -0.6)); pp.y = gy(pp.x, pp.z); st('v35', pp, sq(7, 2, 14), t, 'happy', { role: 'puff', ro: { float: 3.3 + 0.1 * Math.sin(t * 2), bob: 1, t }, noGround: true }); SET.groundFeet('v35', () => pp.y + 3.3);   /* (hunt) 4.6 cut her head at the top edge */
      SET.foreheadDoor20(1, { drip: 1 }); return {}; }
    const u = sm(W(17, 'floated'), W(17, 'into'), t), p = G(10 - 3 * u, -6 + 4 * u);
    SET.hoodCarry20('v35', 'dan', p, FLY17 + PI * 0.62, t, { float: 2.2 + 1.6 * u, lift: 0.6 + 2.0 * u, pat: t > W(17, 'floated') }); return { p }; }, subs: [
    sp('float', 0, (A, t) => { const f = v3(-Math.sin(FLY17), 0, -Math.cos(FLY17)), sd = v3(-f.z, 0, f.x); if (sd.x < 0) sd.negate();
      const at = (d, h) => ({ P: A.p.clone().addScaledVector(sd, d).addScaledVector(f, 3.2).setY(A.p.y + h), L: A.p.clone().setY(A.p.y + 2.6 + 1.4 * sm(W(17, 'floated'), W(17, 'into'), t)) });
      const a = at(5.6, 2.4), b = at(6.2, 3.4);   /* (hunt) wider at the end: the lamp post at (6, 2) slid in front of the lens */ return mv(a.P, a.L, b.P, b.L, TM[17].start, W(17, 'into'))(t); }, { drift: D0 }),
    sp('splash', 'into', (A, t) => mv(sq(6.2, 2.9, 13.6), sq(2.7, 1.95, 8.3), sq(5.9, 2.8, 13.1), sq(2.8, 1.9, 8.3), W(17, 'into'), TM[18].start)(t), { drift: DF }),
  ] };
  // L18 "The Door creaked. A nail popped. Ping. The Mayor said, 'Old wood.'" From the fountain (Daniel dripping, foreground) to
  // the Door behind: it CREAKS (the planks shudder); "A nail": closer on the Door: a nail pops out ON "Ping" (crash-in) and arcs
  // to the Mayor's feet; "The Mayor": he glances down and shrugs.
  const PM18 = () => G(2.6, -8.6), NAIL18 = () => PM18().clone().add(v3(-0.5, 0.02, 0.45));
  const door18 = t => SET.doorRig20(t, { creak: sm(W(18, 'creaked') - 0.2, W(18, 'creaked'), t) * (1 - sm(W(18, 'a') - 0.1, W(18, 'a') + 0.3, t)), pops: [{ k: 7, t0: W(18, 'ping') - 0.05, to: NAIL18(), h: 1.1 }] });
  LN[18] = { ...NIGHT(0.5, 'night1'), stage: (t, tag) => { SET.marks20('night1'); hood('baggy'); door18(t); SET.wet20('dan', 1); SET.foreheadDoor20(1, { drip: 1 });
    st('dan', G(-1.2, -1.4), sq(-0.6, 1, 2), t, 'flat');
    st('mayor', PM18(), sq(0.6, 1.6, -5.0), t, 'normal'); if (tag === 'wood') { const s = sm(W(18, 'old') - 0.3, W(18, 'old'), t); SET.aim('mayor', 'ArmL', 0.75 * s, 0, -0.42 * s); SET.aim('mayor', 'ArmR', 0.75 * s, 0, 0.42 * s); }
    return {}; }, subs: [
    sp('creak', 0, (A, t) => mv(sq(-0.7, 1.7, 1.5), sq(0.2, 1.0, -9), sq(-0.5, 1.7, 0.9), sq(0.2, 1.05, -9), TM[18].start, W(18, 'a'))(t), { drift: D0 }),
    sp('ping', 'a', (A, t) => { const tp = W(18, 'ping'), a = mv(sq(-0.3, 2.1, -8.2), sq(1.45, 2.05, -11.6), sq(-0.15, 2.1, -8.5), sq(1.5, 2.1, -11.6), W(18, 'a'), tp)(t);   // (hunt) on nail 7 (the Mayor out of frame, was a cut black block at the edge)
      return a; }, { drift: DD, beats: [crash([18, 'ping'], 0.68)] }),
    sp('wood', 'the#1', (A, t) => mv(sq(0.4, 1.85, -4.7), sq(2.4, 1.2, -8.4), sq(0.6, 1.8, -5.1), sq(2.4, 1.2, -8.4), W(18, 'the', 1), TM[19].start)(t), { drift: D0 }),
  ] };
  // L19 DAY 2 "Next day, the Door was bulging. Light leaking through.": low over the bucket toward the Door, Daniel mopping, the
  // planks bowed out (bulge 0 -> 1), the Stompers lower on the ridge; light in the gaps.
  const door19 = t => SET.doorRig20(t, { bulge: sm(TM[19].start, W(19, 'bulging') + 0.4, t), leak: 1.8 * sm(W(19, 'bulging'), W(19, 'light') + 0.2, t), gone: [7] });
  LN[19] = { ...DAY('day2'), stage: (t, tag) => { SET.marks20('day2'); hood('baggy'); door19(t);
    SET.mopping20('dan', G(2.2, -8.0), faceTo(G(2.2, -8.0), sq(-2.0, 0, -3.5)) - 0.6, t); return {}; }, subs: [   // (hunt) 3/4 to the lens
    sp('mop', 0, (A, t) => mv(sq(-2.0, 1.75, -3.5), sq(1.5, 1.6, -9.8), sq(-1.6, 1.75, -4.1), sq(1.5, 1.65, -9.8), TM[19].start, TM[20].start)(t), { drift: DD }),
  ] };
  // L20 "Warm. Humming.": Daniel's palm on the bulging planks, a warm glow on his hand; "A Stilt kid stepped over me.": low wide:
  // a Stilt kid's giant leg steps over him without noticing.
  LN[20] = { ...DAY('day2'), stage: (t, tag) => { SET.marks20('day2'); hood('baggy'); SET.doorRig20(t, { bulge: 1, leak: 0.9 + 0.4 * Math.sin(t * 6) ** 2, gone: [7] });
    { const X = sq(1.45, 1.45, -11.53), p = sq(1.25, 0.32, -10.9); SET.palmOn20('dan', p, faceTo(p, X) - 0.6, X, v3(0, 0, 1), t); }
    if (tag === 'stilt') { SET.bunting20On = false; /* (hunt) the 8.4 m legs went through the bunting ropes */ const u = sm(W(20, 'stepped') - 0.4, W(20, 'over') + 0.5, t), x = lerp(-6.5, 6.5, u); const p = G(x, -9.6);
      S('v33', p, -PI / 2, { t, face: 'happy', calm: true, nostance: true }); const ph = PI * (x + 6.5) / 5.6, a = 0.36 * Math.sin(ph);   // (hunt) an explicit
      SET.aim('v33', 'LegL', a, 0, -0.03); SET.aim('v33', 'LegR', -a, 0, 0.03); SET.aim('v33', 'ArmL', -0.5 * a, 0, -0.1); SET.aim('v33', 'ArmR', 0.5 * a, 0, 0.1);   // stride (the walk cycle swung the 8.4 m legs near horizontal)
      SET.role20('v33', 'stilt', { leg: 8.4 }); SET.groundFeet('v33'); }
    return {}; }, subs: [
    // beside the Door's east jamb, looking back SW at his face (3/4) + the palm flat on the glowing planks
    sp('palm', 0, (A, t) => mv(sq(3.5, 1.9, -9.3), sq(1.4, 1.5, -11.2), sq(3.3, 1.85, -9.55), sq(1.4, 1.5, -11.2),   // (hunt) in front of the stone jamb (it hid the palm)
      TM[20].start, W(20, 'a'))(t), { drift: DT }),
    sp('stilt', 'a', (A, t) => mv(sq(3.2, 1.0, -1.0), sq(0, 5.4, -10), sq(2.9, 1.0, -1.6), sq(0, 5.7, -10), W(20, 'a'), TM[21].start)(t), { drift: DS }),
  ] };
  // L21 NIGHT 2, THREE-QUARTER moon: "Three-quarter moon.": wide from behind the sandbags looking N; "Two Stompers": two pound the
  // wall; "Bricks cracking": the Brick kids in the gaps crack; "One footstep": BOOM, the stack falls on Daniel (crash-in on
  // "buried"): only his head + glasses poke out of the bags.
  const SB21 = () => MAP.Sandbags[1].p.clone(), PD21 = () => SB21().clone().add(v3(-1.3, 0, 1.9));
  const pound21 = t => { const top = wallTopAt(sq(-8, 0, 0).x); SET.stompPound20(ST[1], { p: sq(-8, 0, -41), yaw: 0, t: t - TM[21].start + 0.2, target: top, hits: [0.8, 1.9, 3.0, 4.1] });
    const top2 = wallTopAt(sq(9, 0, 0).x); SET.stompPound20(ST[2], { p: sq(9, 0, -42), yaw: -0.1, t: t - TM[21].start + 0.75, target: top2, hits: [0.8, 1.9, 3.0, 4.1] });
    gapsNear(-8, 14).forEach((p, k) => st(['v28', 'v30', 'v31'][k], p.clone(), p.clone().add(v3(0, 0, 10)), t + k, 'fright', { role: 'brick', ro: { crack: sm(W(21, 'bricks') - 0.3, W(21, 'cracking') + 0.3, t) }, ry: PI })); };
  const bury21 = t => { const tb = W(21, 'buried'), u = sm(tb - 0.35, tb + 0.05, t), c = PD21(); BAGS.forEach((b, j) => { if (!u) return; const ring = j < 6 ? 0 : j < 11 ? 1 : 2, a = (ring === 2 ? (j - 11) * 1.6 - 1.0 : j * 1.05 + ring * 0.5), r = [0.66, 0.56, 0.5][ring], hgt = [0.22, 0.55, 0.85][ring];
      const to = c.clone().add(v3(Math.cos(a) * r, hgt, Math.sin(a) * r)); const w = b.w0.clone().lerp(to, eio(u)); w.y += 0.8 * Math.sin(PI * u);
      b.n.parent.updateMatrixWorld(true); b.n.position.copy(b.n.parent.worldToLocal(w)); b.n.rotation.set(0.3 * j, j * 0.9, 0.2 * u); }); };
  LN[21] = { ...NIGHT(0.75, 'night2'), stage: (t, tag) => { SET.marks20('night2'); hood('baggy'); pound21(t);
    if (t > W(21, 'buried') - 0.1) { const c = PD21(); SET.kneel('dan', c.clone(), faceTo(c, sq(4, 1, -12)), 1, t, { face: 'fright' }); SET.groundFeet('dan'); bury21(t); }
    else st('dan', PD21(), sq(11, 1, -18), t, 'fright', { pose: { armsUp: 0.9 } });
    if (tag === 'buried') SET.stompImpact20(t - W(21, 'footstep'), sq(-4, 0.02, -36), { amp: 1.4, cobbles: false });
    return {}; }, subs: [
    sp('pound', 0, (A, t) => mv(sq(12.0, 3.6, -1.0), sq(2, 10.5, -38), sq(11.5, 3.4, -2.5), sq(2, 10, -38), TM[21].start, W(21, 'bricks'))(t), { drift: DT }),
    sp('crack', 'bricks', (A, t) => { const g = gapsNear(-8, 14), c = g.length ? g[0].clone() : sq(-15, 0, -29); return mv(c.clone().add(v3(-3.0, 1.9, 3.6)), c.clone().add(v3(0, 1.55, 0)), c.clone().add(v3(-2.6, 1.85, 3.2)), c.clone().add(v3(0, 1.55, 0)),   // (hunt) from the west of sandbag stack 0 (it filled the lower half)
         W(21, 'bricks'), W(21, 'one'))(t); }, { drift: DD }),
    sp('buried', 'one', (A, t) => { const c = PD21(); return mv(c.clone().add(v3(2.4, 1.4, 4.0)), c.clone().add(v3(0, 0.95, 0)), c.clone().add(v3(2.1, 1.3, 3.6)), c.clone().add(v3(0, 0.9, 0)), W(21, 'one'), TM[22].start)(t); }, { drift: D0, beats: [crash([21, 'buried'], 0.7)] }),
  ] };
  // L22 "The Door spat three nails.": over Daniel's buried head toward the Door: three nails fire out ON "three" / "nails" (one
  // sticks in a lamp post); "Its light pulsed with the footsteps and my heartbeat": the leak light pulses with each Stomper BOOM,
  // then locks onto the heartbeat.
  const LAMP22 = () => { const l = SET.lamps20 && SET.lamps20.find(o => Math.abs(o.position.x - sq(-6, 0, 0).x) < 0.5 && Math.abs(o.position.z - sq(0, 0, -12.5).z) < 0.5); return l ? l.position.clone().add(v3(0.08, 2.0, 0.08)) : sq(-6, 2.0, -12.5); };
  const beat22 = t => { const tf = W(22, 'footsteps'), th = W(22, 'heartbeat'); if (t < tf) return 0.4 + 0.6 * Math.max(0, Math.sin(t * 2.6)) ** 4;
    const hb = (t - th) % 0.86, h = Math.exp(-hb * 14) + 0.6 * Math.exp(-Math.max(0, hb - 0.18) * 14) * (hb > 0.18 ? 1 : 0); const fs = Math.max(0, Math.sin((t - tf) * 2.9)) ** 6; return t < th ? fs : lerp(fs, h, sm(th - 0.2, th + 0.5, t)); };
  const door22 = t => SET.doorRig20(t, { bulge: 1, leak: 0.5 + 2.2 * beat22(t), gone: [7], pops: [{ k: 2, t0: W(22, 'three'), to: G(2.2, -6.4, 0.02), h: 0.9 }, { k: 11, t0: W(22, 'three') + 0.18, to: LAMP22(), h: 0.4, stick: true }, { k: 16, t0: W(22, 'nails'), to: G(3.0, -7.2, 0.02), h: 1.0 }] });
  LN[22] = { ...NIGHT(0.75, 'night2'), stage: (t, tag) => { SET.marks20('night2'); hood('baggy'); door22(t); pound21(t);
    const c = PD21(); SET.kneel('dan', c.clone(), faceTo(c, sq(4, 1, -12)), 1, t, { face: 'wow' }); SET.groundFeet('dan'); bury21(Math.max(t, W(21, 'buried') + 1));
    return {}; }, subs: [
    sp('spat', 0, (A, t) => { const a = mv(sq(1.2, 1.8, -7.2), sq(0, 2.4, -11.7), sq(0.9, 1.8, -7.6), sq(-0.2, 2.5, -11.7), TM[22].start, W(22, 'three') + 0.15)(t);
      const b = mv(a.P, a.L, sq(-1.6, 1.9, -8.4), sq(-5.6, 2.3, -12.3), W(22, 'three') + 0.15, W(22, 'nails') + 0.25)(t); return t < W(22, 'three') + 0.15 ? a : b; }, { drift: DD, beats: [crash([22, 'three'], 0.72)] }),   // (hunt) the nails were too small to read
    sp('pulse', 'its', (A, t) => mv(sq(3.8, 1.6, -4.5), sq(0, 2.4, -12), sq(1.4, 2.0, -7.4), sq(0, 2.1, -12), W(22, 'its'), TM[23].start)(t), { drift: DS }),
  ] };
  // L23 "And my sleeves... looked shorter." Daniel digs out of the bags, looks at his arms: the sleeves end at his WRISTS now (the
  // rewatch tell); he frowns. Medium, his face ~25 %.
  LN[23] = { ...NIGHT(0.75, 'night2'), stage: (t) => { SET.marks20('night2'); hood('short'); pound21(t); SET.doorRig20(t, { bulge: 1, leak: 0.5 + 0.8 * Math.max(0, Math.sin(t * 7.3)) ** 6, gone: [2, 7, 11, 16] });
    const c = PD21(), ry = faceTo(c, sq(4, 1, -12).clone().lerp(sq(9.6, 1, -21), 0.5)); bury21(W(21, 'buried') + 1);
    if (t < W(23, 'looked') - 0.1) SET.digOut20('dan', c.clone().add(v3(0.6, 0, 0.5)), ry, sm(TM[23].start - 0.1, W(23, 'looked') - 0.15, t), t);
    else SET.lookSleeves20('dan', c.clone().add(v3(0.6, 0, 0.5)), ry, t); return {}; }, subs: [
    sp('sleeves', 0, (A, t) => { const c = PD21().add(v3(0.6, 0, 0.5)); return mv(c.clone().add(v3(1.4, 1.75, 3.0)), c.clone().add(v3(0, 1.35, 0)), c.clone().add(v3(1.2, 1.7, 2.6)), c.clone().add(v3(0, 1.35, 0)), TM[23].start, TM[24].start)(t); }, { drift: DD }),
  ] };
  // L24 NIGHT 3, the FULL moon: "Full moon.": wide, the full moon over the ridge; "Five Stompers.": all five come down the meadow at
  // once, cracks blazing; the footstep shakes.
  const N3 = [[-40, -100], [-18, -92], [6, -86], [28, -95], [48, -108]];
  const five24 = t => { N3.forEach(([x, z], k) => SET.stompWalk20(ST[k], { from: R(x, z - 24), yaw: (k - 2) * -0.06, t: t - TM[24].start + 3.2 + 0.31 * k, speed: 3.4, step: 4.4, glow: 1.6 })); };
  LN[24] = { ...NIGHT(1, 'night3'), stage: (t) => { five24(t); return {}; }, subs: [
    sp('five', 0, (A, t) => mv(sq(2, 9, -14), sq(-2, 26, -100), sq(2, 11, -20), sq(2, 19, -100), TM[24].start, TM[25].start)(t), { drift: DF, beats: [crash([24, 'five'], 0.75, { dur: 0.25 })] }),
  ] };
  // L25 four hard cuts, one per clause (crash-in on each verb): "The wall shattered.": blocks + Bricks fly; "Stilts fell like
  // bowling pins.": three Stilt kids topple; "Stretches got knotted.": a Stomper ties two Stretch kids' arms; "Puffs got popped.":
  // a flat-hand swat, the Puff shrinks (ball 2.5 -> 1) and drops into the hay cart.
  const FLY25 = [['v28', -6, 0], ['v29', 2, 0.6], ['v30', 10, 1.3]];
  LN[25] = { ...NIGHT(1, 'night3'), stage: (t, tag) => { SET.marks20('night3', { walk: false }); const ts = W(25, 'shattered');
    if (tag === 'wall') { SET.wall20(t > ts - 0.05 ? 'shattered' : 'built'); SET.stompWalk20(ST[0], { from: sq(2, 0.02, -44), yaw: 0, t: 2.0, speed: 3.4, step: 4.4 });
      if (t > ts - 0.05) { SET.debris20(sq(2, 1.6, -29), t - ts, { n: 20, kinds: ['ChStone', 'ChBrick', 'ChCoping'], speed: 9, up: 6, dir: v3(0, 0.4, 1), seed: 9 }); SET.dust20(sq(2, 1, -28), t - ts, { n: 14, r: 5, size: 3, rise: 2, life: 2.4, seed: 2 });
        FLY25.forEach(([id, x, d], k) => { const u = clamp((t - ts) / 1.1), p = sq(x, 0, -28 + 14 * u); p.y = 0.02 + 6 * Math.sin(PI * u * 0.9) + 0.3; S(id, p, PI + k, { t, face: 'fright', calm: true, nostance: true, pose: { fall: 1 } }); SET.role20(id, 'brick'); tip(id, p, v3(1, 0, 0.3 * k), 3.5 * u + d); }); }
      else gapsNear(2, 14).forEach((p, k) => st(['v28', 'v29', 'v30'][k], p.clone(), p.clone().add(v3(0, 0, 10)), t + k, 'fright', { role: 'brick', ry: PI }));
      return {}; }
    if (tag === 'pins') { const tb = W(25, 'bowling'); SET.stompWalk20(ST[1], { from: sq(-15, 0.02, -12), yaw: 0.6, t: 1.3, speed: 3.4, step: 4.4 });
      [['v33', -8, -6], ['k5', -4.5, -4], ['k6', -1, -6.5]].forEach(([id, x, z], k) => { const p = G(x, z); st(id, p, sq(-10, 2, -20), t + k, 'fright', { role: 'stilt', ro: { leg: 7.5 } });
        const a = sm(tb - 0.35 + 0.12 * k, tb + 0.35 + 0.12 * k, t) * 1.45; tip(id, p, k === 2 ? v3(0.15, 0, -1) : v3(1, 0, 0.25 - 0.25 * k), a); }); return {}; }   /* (hunt) k6 falls east (it fell onto the fountain rim) */
    if (tag === 'knot') { st('v34', G(-18, 5), sq(-10, 4, 21), t, 'fright', { role: 'stretch', ro: { extR: 6 } }); st('v31', G(-9, 5), sq(-10, 4, 21), t, 'fright', { role: 'stretch', ro: { extL: 6 } });
      SET.stompKnot20(ST[1], { p: sq(-13, 0.02, -7), yaw: 0.15, t: t - W(25, 'stretches') + 0.4, kids: ['v34', 'v31'] }); return {}; }
    // pop: the swat at "popped"; the ball 2.5 -> 1 and she drops into the hay cart
    const tp = W(25, 'popped'), u = sm(tp - 0.05, tp + 0.2, t), hay = MAP.HaySpot ? MAP.HaySpot.clone() : G(-16, 16, 1.6), air = G(-12, 11, 0);
    SET.stompSwat20(ST[2], { p: sq(-20, 0.02, -2), yaw: 0.55, t: t - tp + 0.8, target: air.clone().add(v3(0, 5.5, 0)), at: 0.8, side: 'L' });
    const pp = air.clone().lerp(hay, sm(tp + 0.05, tp + 0.6, t)); const fl = lerp(5.0, 0, sm(tp + 0.05, tp + 0.6, t));
    st('v35', pp, sq(-4, 2, 22), t, 'fright', { role: 'puff', ro: { ball: lerp(2.5, 1, u), float: fl, bob: 0, t }, noGround: true }); SET.groundFeet('v35', () => (t > tp + 0.6 ? hay.y : pp.y + fl));
    return {}; }, subs: [
    sp('wall', 0, (A, t) => mv(sq(10.0, 3.0, -10.8), sq(3, 5.5, -30), sq(9.4, 3.0, -11.6), sq(3, 5.3, -30), TM[25].start, W(25, 'stilts'))(t), { drift: D0, beats: [crash([25, 'shattered'], 0.72)] }),
    sp('pins', 'stilts', (A, t) => mv(sq(14.5, 4.0, -0.6), sq(-4.5, 3.2, -1.6), sq(13.5, 3.8, -1.2), sq(-4.5, 3.0, -1.6), W(25, 'stilts'), W(25, 'stretches'))(t), { drift: D0, beats: [crash([25, 'bowling'], 0.72)] }),
    sp('knot', 'stretches', (A, t) => mv(sq(-11.5, 3.0, 25.0), sq(-13, 5.0, 0), sq(-12.0, 3.0, 24.0), sq(-13, 4.8, 0), W(25, 'stretches'), W(25, 'puffs'))(t), { drift: D0, beats: [crash([25, 'knotted'], 0.72)] }),
    sp('pop', 'puffs', (A, t) => mv(sq(-6.0, 3.4, 20.0), sq(-14.5, 3.5, 13.5), sq(-6.8, 3.3, 19.2), sq(-14.5, 3.3, 13.5), W(25, 'puffs'), TM[26].start)(t), { drift: D0, beats: [crash([25, 'popped'], 0.72)] }),
  ] };

  // ------------------------------------------------------------------------------------------------ install (as sl20.js / s19 act2)
  const LINES = [13, 25], shots = {}, sub = {};
  for (let i = LINES[0]; i <= LINES[1]; i++) sub[i] = LN[i].subs.map(s => { const o = { ...s }; delete o.lens; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
  for (let i = LINES[0]; i <= LINES[1]; i++) {
    const ln = LN[i];
    shots[i] = (u, tt) => {
      const tag = E.CUR.tag || ln.subs[0].tag; let spec = ln.subs.find(q => q.tag === tag), SB = spec && sub[i].find(q => q.tag === spec.tag);
      if (!spec) { spec = ln.subs[0]; SB = sub[i][0]; }
      const t = E.CUR.T ?? tt ?? E.T;
      SET.world20Reset(t); pre();
      look(ln.look, sq(0, 3, 0));
      SET.night20(ln.night || 0); SET.moon20(ln.moon || 1, {}); SET.ridgeNight20(ln.look === 'fnight' ? 0.5 : 1); SET.doorLight20(0);
      SET.bunting20On = true;
      const A = ln.stage(t, spec.tag) || {};
      const { P, L } = spec.lens(A, t);
      { const g1 = Math.max(gy(P.x, P.z) ?? -1e9, SET.gy20(P.x, P.z)); if (P.y < g1 + 0.35) P.y = g1 + 0.35; }
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      SET.world20After(t);
      chk(i + spec.tag, 't', t.toFixed(2), 'P', P.toArray().map(x => x.toFixed(1)).join(','), 'L', L.toArray().map(x => x.toFixed(1)).join(','),
        'feet', ['dan', 'v29', 'mayor', 'v28', 'v33', 'v35'].filter(id => CH[id] && CH[id].g.visible).map(id => id + ' ' + (SET.footY(id) - gy(CH[id].g.position.x, CH[id].g.position.z)).toFixed(2)).join(' '));
    };
  }
  return { lines: LINES, shots, sub };
}
export default function act2(E) { return build(E); }
