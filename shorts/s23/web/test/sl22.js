// docs/shotlist.md as runnable sub-shot lists (TEST=sl22): #22 "We Sleep Standing Up" cut on build/timing.json (37 lines, the PIPER
// PLACEHOLDER now, the user's recording later). Camera + staging per line on the real #22 pieces: m22/world22 (sets, boards, stone,
// rooms, looks), m22/longman22 (the GLB Long Man rig) and the cast22 pose helpers, so framing, light and blocking can be judged
// on a still. The acts part copies LN[i] (stage + subs) into act1.js (lines 0-11), act2.js (12-24), act3.js (25-36).
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end from build/timing.json, never seconds.
// Each sub-shot has a lens fn (A, t) -> { P, L } re-solved every frame and written into the sub-shot's P / L before cam(), so the
// engine's beats (crash-ins) and drift ride on top.
// Run: one still per SHOT: OUT=<dir> SEGS=1,5 FRAC=0.5 node /tmp/claude-0/s/949951425115/scratchpad/s22stand/shotlist/shots22.js
//      clips: TEST=sl22 T0= T1= node src/render_range.js video 360 640 24     QA: TEST=sl22 LINES=a-b node src/qa22.js
import { world22 } from '../story/m22/world22.js';
import { longMan22GLB } from '../story/m22/longman22.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, SET, CH, B, world } = E;
  const clamp = E.clamp || ((x, a = 0, b = 1) => Math.min(b, Math.max(a, x)));
  E.CAM.cutOffset = 0.03;
  // ------------------------------------------------------------------------------------------------ the #22 world
  world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
  for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
  const T22 = SET.T22 && SET.T22.rooms ? SET.T22 : world22(E);
  const LM = T22.LM && T22.LM.tapArm ? T22.LM : longMan22GLB(E); T22.LM = LM;
  const tn = SET.tn, bd = SET.bd, BO = T22.boards, RMF = T22.rooms.fam;
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`sl22: no word ${w} in line ${i}`); };
  const ST = i => TM[i].start, EN = i => TM[i].end;
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const ramp = (t, t0, d = 0.3) => sm(t0, t0 + Math.max(0.25, d), t);              // every state change eased >= 0.25 s
  const eio = u => (u = clamp(u), u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const lerp = (a, b, k) => a + (b - a) * k;
  const ryTo = (p, X) => Math.atan2(-(X.x - p.x), -(X.z - p.z));
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const mid = ids => ids.filter(i => CH[i]).map(head).reduce((a, b) => a.add(b), v3()).multiplyScalar(1 / Math.max(1, ids.filter(i => CH[i]).length));
  const mv = (P0, L0, P1, L1, ta, tb) => t => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); return { P: P0.clone().lerp(P1, k), L: L0.clone().lerp(L1, k) }; };
  const around = (X, az, el, d, dy = 0) => { const a = az * PI / 180, e = el * PI / 180; return { P: X.clone().add(v3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d)), L: X.clone().add(v3(0, dy, 0)) }; };
  const arc = (X, az0, az1, el, d0, d1, dy, ta, tb) => t => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); return around(X, lerp(az0, az1, k), el, lerp(d0, d1, k), dy); };
  const hArc = (ids, az0, az1, el, d0, d1, dy, ta, tb) => t => arc(mid(ids), az0, az1, el, d0, d1, dy, ta, tb)(t);
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.12, yaw: 0.3, pitch: 0.06, push: 0.15, mode: 'wander' },
    DS = { v: 0.14, yaw: 0.45, pitch: 0.03, push: 0.18, mode: 'wander' }, DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' },
    DT = { v: 0.03, yaw: 0.25, pitch: 0.08, push: 0.15, mode: 'wander' };
  const LN = {}, LOG = {};
  const sp = (tag, at, lens, o = {}) => ({ tag, at, lens, drift: D0, ease: 'out', ...o });
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('SL22', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const crash = (at, k = 0.62, o = {}) => B.crashIn(at, k, { lead: -0.02, dur: 0.2, ...o });
  const f3 = p => p.toArray().map(x => +x.toFixed(2));
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const away = id => { if (CH[id]) E.S(id, v3(0, -200, 0), 0, { t: 0 }); };
  const hideCast = (keep = []) => Object.keys(CH).forEach(id => { if (!keep.includes(id)) away(id); });
  const st = (id, p, ry, t, face = 'normal', pose = {}) => { if (!CH[id]) return null; const q = p.clone(); q.y = SET.gy(q.x, q.z); E.S(id, q, ry, { t, face, calm: true, ...pose }); CH[id].setFace(face); SET.groundFeet(id); SET.qaState22(id, 'feet'); return CH[id]; };
  const VX = Array.from({ length: 36 }, (_, k) => 'v' + k).filter(i => CH[i]);
  const NIGHT = { look: 'fnight' }, DAY = { look: 'fday' }, DAWN = { look: 'fdawn' }, DUSK = { look: 'fdusk' }, BED = { look: 'fbed', room: 'fam' }, FLY = { look: 'fflight' }, FIRE = { look: 'ffire' };
  const PB = T22.MAT.pillowB, PY = T22.MAT.pillowY;
  // ---- the bedroom (room-local SET.bd): the boards, the floor spots under the sill (STAGING 1c), the window
  const floorM = RMF.room.getObjectByName('room22_floor_fam');
  const FWIN = RMF.win;                                                    // { c (glass centre), right, up, out (-z), w, h }
  const strapKids = (t, o = {}) => { SET.sleepOn22('dan', BO.dan, t, { pillow: PB, face: 'closed', ...(o.dan || {}) }); SET.sleepOn22('mia', BO.mia, t + 0.7, { pillow: PY, face: 'closed', ...(o.mia || {}) }); };
  const strapParents = t => { SET.sleepOn22('mom', BO.mom, t + 0.3, { face: 'closed' }); SET.sleepOn22('dad', BO.dad, t + 1.1, { face: 'closed' }); };
  const straps = (k, on) => { const b = BO[k]; if (b && b.userData.straps) b.userData.straps.forEach(s => s.visible = on); };
  const lieKids = (t, o = {}) => { straps('dan', false); straps('mia', false);
    SET.floorLie22('mia', bd(0.0, 0, -1.85), v3(1, 0, 0), t, { face: o.mia || 'scared', surf: floorM, turn: o.miaTurn ?? 0.3 });
    if (o.dan !== false) SET.floorLie22('dan', bd(0.05, 0, -0.42), v3(1, 0, 0), t + 0.5, { face: o.dan || 'scared', surf: floorM, turn: o.danTurn ?? -0.35 }); };
  // ---- the Long Man: the window reach from the road (review22_0 reachHouse), the head at the bedroom glass, walking, tapping
  const reachHouse = (key, side, u, o = {}) => { const Wn = SET.win22(key, side), out = Wn.out.clone(), rt = Wn.right.clone();
    const d0 = o.dist ?? 9.5, p = Wn.win.clone().addScaledVector(out, d0).setY(SET.MAP.Town22.y + 0.02), ry = Math.atan2(out.x, out.z);
    const fp = (a, b) => p.clone().addScaledVector(out, a).addScaledVector(rt, b);
    const base = { p, ry, drop: -2.6, hip: 0.55, spine: 0.4, neck: 0.1, head: [0.5, -0.1], legs: { L: fp(1.2, 1.6), R: fp(-0.6, -1.4) }, arms: { L: { atRel: v3(-1.6, -14.6, 1.6), curl: 0.5 } } };
    LM.root.visible = true; LM.pose(LM.reachPose({ base, side: 'R', win: { c: Wn.win.clone(), n: out, w: Wn.w, h: Wn.h } }, u)); return Wn; };
  const GYB = -4.58;   // the street level outside the bedroom (room-local), review22_0
  const headAt = (t, target, lk) => { const hands = { L: { at: bd(5.0, GYB + 0.35, -7.9), pole: v3(1, 1, 0), hand: { f: v3(0.83, 0, 0.55).normalize(), n: v3(0, -1, 0) }, fingers: [[0.04, 0.02, 0.02], [0.04, 0.02, 0.02], [0.04, 0.02, 0.02], [0.04, 0.02, 0.02]], spread: 0.5, thumb: -0.25 },
      R: { at: bd(-5.0, GYB + 0.35, -7.9), pole: v3(-1, 1, 0), hand: { f: v3(-0.83, 0, 0.55).normalize(), n: v3(0, -1, 0) }, fingers: [[0.04, 0.02, 0.02], [0.04, 0.02, 0.02], [0.04, 0.02, 0.02], [0.04, 0.02, 0.02]], spread: 0.5, thumb: -0.25 } };
    LM.root.visible = true; return LM.poseHeadAt({ p: bd(target.x - bd(0, 0, 0).x, GYB, -13.8), ry: PI, hip: 1.25, spine: 0.6, neck: 0.3, kneeOut: 0.85, head: [0.15 + lk[0], lk[1]], arms: hands }, target, { L: v3(3.4, 0, -1.6), R: v3(-3.4, 0, -1.6) }); };
  const walkPast = (t, t0, o = {}) => { LM.root.visible = true; LM.pose(LM.walkPose(t, { from: o.from || bd(-9, GYB, -12), ry: o.ry ?? -PI / 2, t0, steps: o.steps ?? 6, T: 1.6, L: 4.5 })); };
  const walkStreet = (t, t0) => { LM.root.visible = true; LM.pose(LM.walkPose(t, { from: tn(0.5, 0.02, 104), ry: PI, t0, steps: 5, T: 1.6, L: 4.5 })); };
  // ---- the flight hold (rv22grab highHold / lowHold, measured): Mia's torso centre C in the right hand, Daniel on her left ankle
  const HIGH = { p: tn(-11, 0.02, 16), ry: -0.86 };
  const HOLD = { ringY: 0.2, gap: 0.0, thumbDir: 'down' };
  const highHold = (t, o = {}) => { const base = { p: HIGH.p, ry: HIGH.ry, hip: 0.1, spine: 0.08, head: [0.35, 0.2], legs: { L: tn(-12.4, 0.02, 13.4), R: tn(-9.6, 0.02, 18.6) } };
    LM.root.visible = true; LM.pose(base); const sh = LM.N.ShoulderR.getWorldPosition(v3()); const fw = v3(-Math.sin(HIGH.ry), 0, -Math.cos(HIGH.ry));
    const C = sh.clone().addScaledVector(fw, 8.5).add(v3(0, 8.0 - (o.lower ?? 0), 0)).add(v3(0.25 * Math.sin(t * 1.1), 0.18 * Math.sin(t * 1.7), 0));
    const H = LM.holdArm('R', C, fw, { close: o.close ?? 1, squeeze: o.squeeze ?? 0, ...HOLD });
    LM.pose({ ...base, arms: { R: H, L: { atRel: v3(-2.2, -15.6, 1.2), curl: 0.55 } } }); return { C, n: fw, ry: LM.bodyRy(fw) }; };
  const people = (Hd, t, o = {}) => { SET.grabbed22('mia', Hd.C, Hd.ry, t, { anchor: 'torso', arms: o.arms ?? 'up', heldLeg: o.dan === false ? null : 'L', kick: o.kick ?? 0.15, face: o.miaFace ?? 'fright' });
    if (o.sob) SET.sobArms22('mia', t, {});
    let r = null; if (o.dan !== false) { r = SET.ankleHang22('dan', 'mia', t + 0.4, { slide: o.slide ?? 0, face: o.danFace ?? 'fright', yaw: o.danYaw ?? 0 }); SET.qaAllow22('dan', 'mia', { parts: ['ArmL', 'ArmR', 'LegL', 'LegR'] }); }
    SET.qaState22('mia', 'air'); if (o.dan !== false) SET.qaState22('dan', 'air'); LM.root.userData.qaHeldBy = 'mia'; return r; };
  let CUR = null;
  // Daniel's face in the air: he hangs on the OUTSIDE of Mia's held leg FACING it (ankleHang22), his face level with her shoe and his
  // raised arms either side of his head, so every close lens (front, below, 3/4, profile: r4-r7 stills) shows a shoe or a sleeve over
  // his face. Until the pose changes (docs/shotlist.md OPEN 1) his air beats are the two-shot: Mia's face + the fingers on top, Daniel's
  // mouth / glasses under her shoe, kids ~40 % of the frame height.
  const danSide = (sg, d0, d1, ta, tb) => t => { const { F, R } = frame(CUR), Dh = head('dan'), at = d => Dh.clone().addScaledVector(R, 0.85 * d * sg).addScaledVector(F, d).add(v3(0, 0.4, 0));
    return mv(at(d0), Dh.clone().lerp(CUR.C, 0.35), at(d1), Dh.clone().lerp(CUR.C, 0.35), ta, tb)(t); };
  const frame = Hd => { const F = Hd.n.clone().setY(0).normalize(), R = v3().crossVectors(F, v3(0, 1, 0)).normalize(); return { F, R }; };
  const atC = (f, r, u, l = [0, 0, 0]) => () => { const { F, R } = frame(CUR); return { P: CUR.C.clone().addScaledVector(F, f).addScaledVector(R, r).add(v3(0, u, 0)), L: CUR.C.clone().addScaledVector(F, l[0]).addScaledVector(R, l[1]).add(v3(0, l[2], 0)) }; };
  const atCmv = (a, b, ta, tb) => (A, t) => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); const Aq = atC(...a)(), Bq = atC(...b)(); return { P: Aq.P.lerp(Bq.P, k), L: Aq.L.lerp(Bq.L, k) }; };
  let AW = null;
  const awning = () => { if (AW) return AW; const A = T22.awning, ms = T22.awningMesh ? [T22.awningMesh] : []; const c = (SET.MAP.Awning22 || A.getCenter(v3())).clone();
    const pl = ms.length ? SET.planeAt22(ms, c.x, c.z, 0.3, A.max.y + 2) : null; AW = { P: pl ? pl.P : v3(c.x, A.max.y, c.z), N: pl ? pl.N : v3(0, 1, 0), box: A }; chk('awn', 'P', f3(AW.P), 'N', f3(AW.N)); return AW; };
  const lowHold = (t, open) => { const A = awning(), N2 = v3(1, 0, 0).applyAxisAngle(v3(0, 1, 0), 0.5).normalize(), ry = LM.bodyRy(N2);
    const C = A.P.clone().add(v3(0.1, 9.0, 0.2)); const H = LM.holdArm('R', C, N2, { close: 1 - open, ...HOLD });
    const base = { p: A.P.clone().add(v3(-11.5, 0, 5.2)).setY(SET.MAP.Town22.y + 0.02), ry, drop: -0.4, hip: 0.18, spine: 0.12, head: [0.45, 0], legs: { L: A.P.clone().add(v3(-12.4, 0, 3.4)).setY(SET.MAP.Town22.y + 0.02), R: A.P.clone().add(v3(-10.6, 0, 7.0)).setY(SET.MAP.Town22.y + 0.02) } };
    LM.root.visible = true; LM.pose({ ...base, arms: { R: H, L: { atRel: v3(-2.0, -15.5, 1.5), curl: 0.6 } } }); return { C, n: N2, ry }; };
  // the release (line 30): open eased over 0.35 s from 'opened', the fall from +0.13 s (rv22grab: finger clearance measured >= 0 over the open)
  const release = (t, t0) => { const s = 1.8 + (t - t0); const open = sm(1.8, 2.15, s); CUR = lowHold(t, open); people(CUR, t, { arms: 'up', kick: 0.6 });
    const dy = LM.fallY(s, 1.93); for (const id of ['mia', 'dan']) { CH[id].g.position.y -= dy; CH[id].g.updateMatrixWorld(true); } if (open > 0.5) LM.root.userData.qaHeldBy = null; return open; };
  // ---- the beds (ending): mattress tops measured by raycast on world22's LIB beds (cast22t beds())
  let BEDS = null;
  const beds = () => { if (BEDS) return BEDS; if (!window.READY) return []; BEDS = []; RMF.room.updateWorldMatrix(true, true); for (const [o, k] of [[RMF.bedD, 'dan'], [RMF.bedM, 'mia']]) { if (!o) continue;
      o.updateWorldMatrix(true, true); const bb = new THREE.Box3().setFromObject(o); const c = bb.getCenter(v3()), sz = bb.getSize(v3()); const long = sz.z > sz.x ? 'z' : 'x';
      const rc = new THREE.Raycaster(); const hAt = p => { rc.set(p.clone().setY(bb.max.y + 1), v3(0, -1, 0)); const h = rc.intersectObject(o, true)[0]; return h ? h.point.y : bb.min.y; };
      const ax = long === 'z' ? v3(0, 0, 1) : v3(1, 0, 0), L = long === 'z' ? sz.z : sz.x, Wd = long === 'z' ? sz.x : sz.z;
      const yA = hAt(c.clone().addScaledVector(ax, L * 0.47)), yB = hAt(c.clone().addScaledVector(ax, -L * 0.47)), top = hAt(c);
      const dir = yA > yB ? ax.clone() : ax.clone().negate();
      const off = c.distanceTo(RMF.at(0, 0, 0)) > 50 ? RMF.at(0, 0, 0) : v3(); BEDS.push({ k, obj: off.lengthSq() > 0 ? null : o, p: c.clone().add(off).setY(top), dir, len: L * 0.86, w: Wd * 0.86, pillowY: Math.max(0.05, hAt(c.clone().addScaledVector(dir, L * 0.36)) - top) }); chk('bed' + k, 'top', +top.toFixed(3), 'dir', f3(dir)); }
    return BEDS; };
  const inBeds = (t, faces = ['whisper', 'whisper']) => { SET.bedroom22({ end: 1 }); const bs = beds(); bs.forEach(b => { SET.bedLie22(b.k, b, t + (b.k === 'mia' ? 0.6 : 0), { face: b.k === 'mia' ? faces[1] : faces[0], turn: b.k === 'mia' ? 0.45 : -0.45 }); SET.blanket22(b.k, [b.k], b, { color: b.k === 'mia' ? 0xe0b840 : 0x5a7ac8 }); SET.qaState22(b.k, 'lie'); }); return bs; };
  const bedMid = () => { const bs = beds(); return bs.length ? bs[0].p.clone().lerp(bs[1] ? bs[1].p : bs[0].p, 0.5) : bd(0, 0.6, -1.5); };
  // ---- props
  const holdBread = (grip, on = 1) => { const br = T22.bread; if (!br) return; br.visible = on > 0.5; if (!br.visible) return; br.position.copy(grip.p); br.quaternion.copy(grip.q); br.translateY(-0.12); SET.flies22(br, E.T || 0); };
  // the strapped neighbour in the hook house (line 0), the baker in the bakery room (8), the townsfolk on boards (22)
  const KEYS = T22.keys;

  // ================================================================================================ ACT 1 (lines 0-11)
  // L0 THE HOOK, frame 0 MID-ACTION: low across Main Street, the Long Man (whole height, top 70 %) bent to the z-47 window, the long
  // fingers already inside it, a neighbour strapped to his board in the lit room; "the Long Man": the wide from up the street (all
  // 29 m of him over the roofs), crash-in on 'takes' as the man's eyes snap open.
  const hook = (t) => { const k = KEYS.hook; SET.winState22(k, 'L', { lit: 1, open: 1 }); const Bd = SET.roomBoard22(k, 'L');
    SET.sleepOn22('dad', Bd, t, { face: t > W(0, 'takes') ? 'scared' : 'closed', awake: t > W(0, 'takes') });
    reachHouse(k, 'L', lerp(0.55, 1.0, sm(ST(0), W(0, 'takes') + 0.2, t))); };
  LN[0] = { ...NIGHT, stage: (t) => { hideCast(['dad']); hook(t); return {}; }, subs: [
    sp('hook', 0, (A, t) => { const Wn = SET.win22(KEYS.hook, 'L'), w = Wn.win.clone(), hd = LM.N.Head.getWorldPosition(v3()); const k = eio((t - ST(0)) / (W(0, 'the') - ST(0)));
      const P = w.clone().addScaledVector(Wn.out, lerp(6.0, 5.2, k)).addScaledVector(Wn.right, lerp(-8.0, -7.2, k)); P.y = SET.gy(P.x, P.z) + 1.7; return { P, L: w.clone().lerp(hd, 0.25) }; }, { drift: DS, wide: 70 }),
    sp('wide', 'the', (A, t) => mv(tn(-1, 9, 88), tn(-9, 10, 47), tn(-2, 8.5, 82), tn(-10, 8, 47), W(0, 'the'), ST(1))(t), { drift: DF, wide: 90, beats: [crash([0, 'takes'], 0.6)] }),
  ] };
  // L1 "He's four houses tall.": he walks up Main Street toward the lens, the house rows for scale (THUD per plant: LM.walkPlants);
  // "His fingers slide through windows": close on the hook window, the fingers sliding in (u 0 -> 1 keyed 'slide' -> 'out').
  LN[1] = { ...NIGHT, stage: (t, tag) => { hideCast(tag === 'fingers' ? ['dad'] : []);
    if (tag === 'walk') walkStreet(t, ST(1) - 1.2);
    else { const k = KEYS.hook; SET.winState22(k, 'L', { lit: 1, open: 1 }); SET.sleepOn22('dad', SET.roomBoard22(k, 'L'), t, { face: 'closed' }); reachHouse(k, 'L', lerp(0.0, 0.9, sm(W(1, 'slide'), W(1, 'out'), t))); }
    return {}; }, subs: [
    sp('walk', 0, (A, t) => { const Lq = LM.root.position.clone().add(v3(0, 13, 0)); return mv(tn(-3.5, 1.6, 80), Lq, tn(-3.8, 1.5, 77), Lq, ST(1), W(1, 'his'))(t); }, { drift: DS, wide: 70 }),
    sp('fingers', 'his', (A, t) => { const Wn = SET.win22(KEYS.hook, 'L'); const c = Wn.win.clone(); return mv(c.clone().addScaledVector(Wn.out, 6.0).addScaledVector(Wn.right, -3.0).add(v3(0, -2.0, 0)), c.clone().add(v3(0, 0.6, 0)), c.clone().addScaledVector(Wn.out, 5.0).addScaledVector(Wn.right, -2.5).add(v3(0, -1.8, 0)), c.clone().add(v3(0, 0.7, 0)), W(1, 'his'), ST(2))(t); }, { drift: DD, wide: 40 }),
  ] };
  // L2 "So nobody lies down. Ever.": the neighbours' bedroom, a family of three asleep upright on their boards (Dad snoring);
  // "We sleep standing up": OUR bedroom wide, all four strapped (Mom + Dad on the side wall, the kids by the window).
  LN[2] = { lookOf: () => BED, stage: (t, tag) => {
    if (tag === 'nb') { hideCast(['v3', 'v7', 'k2']); SET.useRoom22('nb'); const NB = T22.rooms.nb.boards; SET.sleepOn22('v3', NB.dad, t, { face: 'snore' }); SET.sleepOn22('v7', NB.mom, t + 0.4, { face: 'closed' }); SET.sleepOn22('k2', NB.kid, t + 0.8, { face: 'closed' }); }
    else { hideCast(['dan', 'mia', 'mom', 'dad']); SET.useRoom22('fam'); strapKids(t); strapParents(t); }
    return {}; }, subs: [
    sp('nb', 0, (A, t) => { const at = (x, y, z) => T22.rooms.nb.at(x, y, z); return mv(at(1.0, 1.8, 2.9), at(-0.6, 1.5, -2.8), at(-0.2, 1.75, 2.6), at(-0.4, 1.5, -2.8), ST(2), W(2, 'we'))(t); }, { drift: DT, wide: 12 }),
    sp('fam', 'we', (A, t) => mv(bd(0.9, 1.8, 3.1), bd(-0.6, 1.35, -2.8), bd(0.2, 1.75, 2.8), bd(-0.4, 1.35, -2.8), W(2, 'we'), ST(3))(t), { drift: DT, wide: 12 }),
  ] };
  // L3 GAGS: the dog strapped on its tiny board (grumpy brows), push-in; "Babies": three babies in hanging backpacks, kicking.
  LN[3] = { lookOf: () => BED, stage: (t, tag) => { hideCast(tag === 'babies' ? ['tod', 'lk1', 'lk2'] : []);
    if (tag === 'dog') { SET.useRoom22('fam'); if (T22.dog && SET.dogGrump22) SET.dogGrump22(T22.dog, 1); }
    else { SET.useRoom22('nur'); SET.packs22(t); SET.packBabies22(t); }
    return {}; }, subs: [
    sp('dog', 0, (A, t) => mv(bd(2.5, 1.15, -0.9), bd(3.35, 0.8, -2.8), bd(2.75, 1.05, -1.4), bd(3.35, 0.78, -2.8), ST(3), W(3, 'babies'))(t), { drift: DT, wide: 12 }),
    sp('babies', 'babies', (A, t) => { const at = (x, y, z) => T22.rooms.nur.at(x, y, z); return mv(at(-0.4, 1.9, 1.3), at(-2.6, 1.55, -2.8), at(-0.9, 1.8, 0.9), at(-2.1, 1.55, -2.8), W(3, 'babies'), ST(4))(t); }, { drift: DT, wide: 12 }),
  ] };
  // L4 THE STONE by day: low on the plinth, a crane up to the whole carving (CLUE 1: the crooked white DOWN, held > 1 s); two of
  // the Mayor's servants "cleaning" it on either side (the white paint bucket is NOT modelled yet: docs section 4).
  LN[4] = { ...DAY, stage: (t) => { hideCast(['v12', 'v13']); SET.stone22({ paint: 1 });
    st('v12', tn(-2.6, 0, -4.2), ryTo(tn(-2.6, 0, -4.2), tn(-1.2, 0, -6)), t, 'normal'); st('v13', tn(2.7, 0, -4.0), ryTo(tn(2.7, 0, -4.0), tn(1.2, 0, -6)), t + 0.5, 'normal'); return {}; }, subs: [
    sp('stone', 0, (A, t) => mv(tn(1.0, 1.3, 2.4), tn(0, 2.3, -6), tn(0.6, 2.2, 1.6), tn(0, 2.75, -6), ST(4), ST(5))(t), { drift: DS, wide: 30 }),
  ] };
  // L5 the Mayor's stall (BOARDS FOR SALE, the plain + triple boards), he gestures; "His own is gold": closer, his palm ON the gold board.
  const goldP = () => T22.goldBoard.getWorldPosition(v3());
  LN[5] = { ...DAY, stage: (t, tag) => { hideCast(['mayor']); const g = goldP(); const p = g.clone().add(v3(-0.5, 0, 0.8));
    SET.stIn22('mayor', p.setY(SET.gy(p.x, p.z)), ryTo(p, p.clone().add(v3(-1, 0, -0.45))), t, 'happy', { reach: tag === 'gold' ? ramp(t, W(5, 'his'), 0.4) : 0, reachAt: g.clone().add(v3(0, 1.3, 0)) }); SET.groundFeet('mayor'); return {}; }, subs: [
    sp('stall', 0, (A, t) => { const g = goldP().add(v3(-0.3, 1.3, 0.4)); return arc(g, -118, -106, 8, 7.4, 6.6, 0, ST(5), W(5, 'his'))(t); }, { drift: DS, wide: 30 }),
    sp('gold', 'his', (A, t) => { const g = goldP().add(v3(-0.25, 1.4, 0.4)); return arc(g, -112, -100, 6, 3.6, 3.2, -0.1, W(5, 'his'), ST(6))(t); }, { drift: DD, wide: 20 }),
  ] };
  // L6 "I'm Daniel.": Daniel awake on his board (glasses, blue hoodie), body toward the lens; "My little sister Mia's board": pan right
  // past the window to Mia asleep on hers.
  LN[6] = { ...BED, stage: (t) => { hideCast(['dan', 'mia']); SET.useRoom22('fam'); strapKids(t, { dan: { awake: true, face: 'friendly', lookAt: bd(-0.6, 1.8, 1.0) } }); return {}; }, subs: [
    sp('dan', 0, (A, t) => mv(bd(-0.6, 1.9, 1.3), bd(-1.65, 1.6, -2.8), bd(-0.9, 1.85, 0.8), bd(-1.65, 1.6, -2.8), ST(6), W(6, 'my'))(t), { drift: DT, wide: 12 }),
    sp('mia', 'my', (A, t) => mv(bd(-0.2, 1.7, 1.0), bd(0.2, 1.4, -2.8), bd(0.7, 1.5, 0.5), bd(1.55, 1.25, -2.8), W(6, 'my'), ST(7))(t), { drift: DT, wide: 12 }),
  ] };
  // L7 Monday dusk at the family's front door: the beaming baker waves the green fuzzy loaf (flies) at Dad, who leans back from it;
  // "Fresh today!": close on the loaf in the baker's raised hand (CLUE 2: held from 'fresh' to the cut, > 1 s with the line's end).
  const porch = () => { const Wn = SET.win22(KEYS.family, 'L'); const g = Wn.win.clone(); g.y = SET.gy(g.x, g.z); return { Wn, base: g, out: Wn.out.clone().setY(0).normalize(), rt: Wn.right.clone().setY(0).normalize() }; };
  const porchPos = () => { const P = porch(); const pb = P.base.clone().addScaledVector(P.out, 4.2).addScaledVector(P.rt, 1.5), pd = P.base.clone().addScaledVector(P.out, 4.2).addScaledVector(P.rt, -0.3); return { P, pb, pd }; };
  LN[7] = { ...DUSK, stage: (t, tag) => { hideCast(['baker', 'dad']); const { P, pb, pd } = porchPos();
    const r = SET.waveLoaf22('baker', pb, ryTo(pb, pd.clone().addScaledVector(P.out, 2.4)), t, {}); holdBread(r.grip, 1);
    st('dad', pd, ryTo(pd, pb.clone().addScaledVector(P.out, 2.4)), t, 'worried');
    return {}; }, subs: [
    sp('baker', 0, (A, t) => { const { P, pb, pd } = porchPos(); const c = pb.clone().lerp(pd, 0.5).add(v3(0, 1.9, 0)); return mv(c.clone().addScaledVector(P.out, 5.0).addScaledVector(P.rt, 0.4).add(v3(0, -0.4, 0)), c.clone().add(v3(0, -0.4, 0)), c.clone().addScaledVector(P.out, 4.3).addScaledVector(P.rt, 0.3).add(v3(0, -0.4, 0)), c.clone().add(v3(0, -0.35, 0)), ST(7), W(7, 'fresh'))(t); }, { drift: DD, wide: 20 }),
    sp('bread', 'fresh', (A, t) => { const b = T22.bread.getWorldPosition(v3()); const P = porch(); return mv(b.clone().addScaledVector(P.out, 3.0).addScaledVector(P.rt, 0.9).add(v3(0, -0.1, 0)), b.clone().add(v3(0, 0.15, 0)), b.clone().addScaledVector(P.out, 2.6).addScaledVector(P.rt, 0.8).add(v3(0, -0.1, 0)), b.clone().add(v3(0, 0.15, 0)), W(7, 'fresh'), ST(8))(t); }, { drift: DD, wide: 12, beats: [crash([7, 'fresh'], 0.7)] }),
  ] };
  // L8 the bakery at night from the square: the hand slides in the baker's upstairs window, the baker strapped inside; crash 'pulled';
  // "Board and all": the arm drawn back out (u 1 -> 0), the window empty and dark.
  LN[8] = { ...NIGHT, stage: (t, tag) => { hideCast(['baker']);
    if (tag === 'reach') { SET.winState22('BAK', 'L', { lit: 1, open: 1, board: 1 }); SET.sleepOn22('baker', SET.roomBoard22('BAK', 'L'), t, { face: t > W(8, 'pulled') ? 'scared' : 'closed', awake: t > W(8, 'pulled') }); reachHouse('BAK', 'L', lerp(0.3, 1.0, sm(ST(8), W(8, 'pulled'), t)), { dist: 10 }); }
    else { SET.winState22('BAK', 'L', { empty: 1, open: 1 }); away('baker'); reachHouse('BAK', 'L', lerp(0.6, 0.0, sm(W(8, 'board'), ST(9), t)), { dist: 10 }); }
    return {}; }, subs: [
    sp('reach', 0, (A, t) => mv(tn(12, 1.6, 9), tn(24, 9, -4), tn(13.5, 1.7, 7.5), tn(25, 8, -4), ST(8), W(8, 'board'))(t), { drift: DS, wide: 60, beats: [crash([8, 'pulled'], 0.62)] }),
    sp('out', 'board', (A, t) => { const Wn = SET.win22('BAK', 'L'), c = Wn.win.clone(); return mv(c.clone().addScaledVector(Wn.out, 22).addScaledVector(Wn.right, -6).setY(c.y - 1.5), c.clone().add(v3(0, 5, 0)), c.clone().addScaledVector(Wn.out, 20).addScaledVector(Wn.right, -5.5).setY(c.y - 1.2), c.clone().add(v3(0, 6.5, 0)), W(8, 'board'), ST(9))(t); }, { drift: DF, wide: 80 }),
  ] };
  // L9 the morning square: the Mayor at his stall, one hand up (the loose strap), shaking his head; "Then sold everyone triple
  // straps": the TRIPLE STRAPS banner unrolls (eased from 'then'), a queue of townsfolk in front of the stall.
  LN[9] = { ...DAY, stage: (t, tag) => { const Q = VX.slice(0, 6); hideCast(['mayor', ...(tag === 'queue' ? Q : [])]);
    const p = tn(9.3, 0, 3.4); st('mayor', p, ryTo(p, tn(2, 0, 6)), t, tag === 'queue' ? 'happy' : 'worried'); if (tag === 'mayor') { SET.aim('mayor', 'ArmR', 2.6, 0, 0.15); if (CH.mayor.P.Head) CH.mayor.P.Head.rotateY(0.25 * Math.sin(t * 5)); }
    SET.banner22(tag === 'queue' ? sm(W(9, 'then'), W(9, 'then') + 0.6, t) : 0);
    if (tag === 'queue') Q.forEach((id, j) => { const q = tn(7.6 - j * 1.25, 0, 4.0 + 0.25 * (j % 2)); st(id, q, ryTo(q, tn(11, 0, 3)), t + j * 0.6, 'normal'); });
    return {}; }, subs: [
    sp('mayor', 0, (A, t) => { const h = head('mayor'); return arc(h, -60, -48, 4, 3.6, 3.1, -0.3, ST(9), W(9, 'then'))(t); }, { drift: DD, wide: 20 }),
    sp('queue', 'then', (A, t) => mv(tn(1.5, 2.6, 11), tn(8.5, 2.0, 3), tn(2.5, 2.4, 10), tn(9, 2.2, 3), W(9, 'then'), ST(10))(t), { drift: DS, wide: 30 }),
  ] };
  // L10 Tuesday night, late: Mia on her rattling board, trembling, "I'm not scared, Danny." (CLUE: she shakes as she says it).
  LN[10] = { ...BED, stage: (t) => { hideCast(['dan', 'mia']); SET.useRoom22('fam'); strapKids(t, { mia: { awake: true, face: 'fake', rattle: 1, tremble: 1, lookAt: bd(-1.2, 1.9, -1.5) }, dan: { awake: true, face: 'scared', lookAt: bd(1.6, 1.4, -2.4) } }); return {}; }, subs: [
    sp('rattle', 0, (A, t) => mv(bd(0.4, 1.6, 0.6), bd(1.5, 1.25, -2.7), bd(0.9, 1.5, 0.1), bd(1.55, 1.25, -2.7), ST(10), W(10, "i'm"))(t), { drift: DT, wide: 12 }),
    sp('scared', "i'm", (A, t) => mv(bd(1.0, 1.5, -0.6), bd(1.6, 1.3, -2.7), bd(1.25, 1.5, -0.95), bd(1.6, 1.3, -2.7), W(10, "i'm"), ST(11))(t), { drift: DT, wide: 12, fov: 75 }),
  ] };
  // L11 "Then my strap snapped.": Daniel's chest strap snaps ON 'snapped', he tips off the board; "I fell flat on the floor":
  // landed flat on his back (strapFall22: SAT vs the footrest, lands +4 mm), eyes wide, seen from his feet end.
  LN[11] = { ...BED, stage: (t) => { hideCast(['dan', 'mia']); SET.useRoom22('fam'); SET.sleepOn22('mia', BO.mia, t + 0.7, { pillow: PY, face: 'closed' });
    SET.strapFall22('dan', BO.dan, t, W(11, 'snapped'), { floor: floorM, dur: 0.5 }); return {}; }, subs: [
    sp('snap', 0, (A, t) => mv(bd(0.4, 1.5, 0.9), bd(-1.6, 1.2, -2.2), bd(0.2, 1.4, 0.6), bd(-1.6, 1.0, -2.0), ST(11), W(11, 'i'))(t), { drift: DT, wide: 12, beats: [crash([11, 'snapped'], 0.75)] }),
    sp('floor', 'i', (A, t) => mv(bd(-1.0, 2.6, 1.6), bd(-1.6, 0.2, -1.4), bd(-1.1, 2.4, 1.3), bd(-1.6, 0.2, -1.5), W(11, 'i'), ST(12))(t), { drift: DT, wide: 12 }),
  ] };

  // ================================================================================================ ACT 2 (lines 12-24)
  // L12 floor POV under the boards (Daniel's view): the Long Man's legs stride past outside the window; "tapped HER window": ONE
  // fingertip taps the glass on Mia's side (LM.tapArm: zero speed at the touch, ON 'tapped' + 0.05); "and the sun came up": the
  // orange sunrise flood ramps in through the window from 'sun' (0.6 s), the legs walk away.
  const tapGlass = (t, tT) => { const tgt = FWIN.c.clone().addScaledVector(FWIN.right, 0.35).add(v3(0, -0.15, 0)).addScaledVector(FWIN.out, 0.01);
    const base = { p: bd(1.4, GYB, -8.6), ry: PI, drop: -2.4, hip: 0.5, spine: 0.35, head: [0.5, 0], legs: { L: bd(0.2, GYB, -7.9), R: bd(2.6, GYB, -9.7) }, arms: { L: { atRel: v3(-1.6, -14.6, 1.6), curl: 0.45 } } };
    LM.root.visible = true; LM.pose({ ...base, arms: { ...base.arms, R: LM.tapArm('R', tgt, FWIN.out.clone(), t, tT, { base }) } }); chk('tap12', 'tip-target', +LM.tips('R')[0].distanceTo(tgt).toFixed(3)); };
  LN[12] = { lookOf: tag => (tag === 'sun' ? { look: 'fsunrise', room: 'fam' } : BED), stage: (t, tag) => { hideCast(['dan', 'mia']); SET.useRoom22('fam');
    straps('dan', false); SET.floorLie22('dan', bd(-1.2, 0, -0.9), v3(1, 0, 0), t, { face: 'scared', surf: floorM, turn: 0.2 });
    SET.sleepOn22('mia', BO.mia, t + 0.7, { pillow: PY, face: tag === 'sun' ? 'closed' : 'scared', awake: tag !== 'sun' });
    if (tag === 'legs') walkPast(t, ST(12) - 0.3, { from: bd(-4.5, GYB, -11) });
    if (tag === 'tap') tapGlass(t, W(12, 'tapped') + 0.05);
    if (tag === 'sun') { SET.bedroom22({ dawn: sm(W(12, 'sun'), W(12, 'sun') + 0.6, t) }); walkPast(t, W(12, 'and') - 2.0, { from: bd(1, GYB, -12) }); }
    return {}; }, subs: [
    sp('legs', 0, (A, t) => mv(bd(0.35, 0.5, 0.3), bd(0, 2.3, -2.8), bd(0.3, 0.45, 0.0), bd(0, 2.4, -2.8), ST(12), W(12, 'tapped'))(t), { drift: DT, wide: 40 }),
    sp('tap', 'tapped', (A, t) => { const g = FWIN.c.clone().addScaledVector(FWIN.right, 0.35).add(v3(0, -0.15, 0)), P0 = g.clone().addScaledVector(FWIN.out, -1.9).addScaledVector(FWIN.right, -0.5).add(v3(0, -0.55, 0)); return mv(P0, g, P0.clone().addScaledVector(FWIN.out, 0.3), g, W(12, 'tapped'), W(12, 'and'))(t); }, { drift: DT, wide: 30 }),
    sp('sun', 'and', (A, t) => mv(bd(0.5, 0.6, 0.6), bd(0.3, 1.8, -2.8), bd(0.45, 0.7, 0.3), bd(0.3, 1.9, -2.8), W(12, 'and'), ST(13))(t), { drift: DT, wide: 30 }),
  ] };
  // L13 THE WRONG THEORY: "I got it.": Daniel on the floor below the sill narrows his eyes up at the boards; "The boards hold us right
  // there": the WINDOW-HEIGHT lens, level at y 2.0 square to the back wall: the window band and both board head-rests line up in one
  // horizontal band (Mia asleep in hers, her head inside the band; Daniel's snapped board empty, its pillow in the band).
  LN[13] = { ...BED, stage: (t) => { hideCast(['dan', 'mia']); SET.useRoom22('fam'); straps('dan', false);
    SET.floorLie22('dan', bd(-1.2, 0, -0.9), v3(1, 0, 0), t, { face: 'determined', surf: floorM, turn: 0.2 }); SET.sleepOn22('mia', BO.mia, t + 0.7, { pillow: PY, face: 'closed' }); return {}; }, subs: [
    sp('think', 0, (A, t) => mv(bd(-3.0, 1.4, 1.5), bd(-0.4, 1.1, -2.2), bd(-2.8, 1.5, 1.2), bd(-0.4, 1.3, -2.4), ST(13), W(13, 'the'))(t), { drift: DT, wide: 14 }),
    sp('band', 'the', (A, t) => mv(bd(0, 2.0, 2.6), bd(0, 2.0, -2.8), bd(0, 2.05, 2.3), bd(0, 2.05, -2.8), W(13, 'the'), ST(14))(t), { drift: DT, wide: 14 }),
  ] };
  // L14 Wednesday night: the friend's dad leans out of his upstairs window (east row z 92), big grin, thumbs up; "Big promotion
  // today!": close on the CLEAR YOUR DESK box on the sill beside him (CLUE 4: the note readable).
  const friend = (t) => { const k = KEYS.friend, Wn = SET.win22(k, 'L'); SET.winState22(k, 'L', { lit: 1, open: 1 });
    const sill = Wn.win.clone().addScaledVector(Wn.up, -Wn.h / 2).addScaledVector(Wn.out, 0.02);
    const r = SET.leanOut22('groom', { p: sill, n: Wn.out.clone() }, t, { floorY: Wn.floorY, winHalf: Wn.w / 2, wallOff: 0.06, face: 'grin' }); SET.thumbsUp22 && SET.thumbsUp22('groom', 'ArmR');
    const bx = T22.deskbox; if (bx) { bx.visible = true; if (r && r.box) bx.position.copy(r.box.p); else bx.position.copy(sill).addScaledVector(Wn.right, -0.45); bx.quaternion.copy(T22.H[k].obj.quaternion); }
    return Wn; };
  LN[14] = { ...NIGHT, stage: (t) => { hideCast(['groom']); friend(t); return {}; }, subs: [
    sp('dad', 0, (A, t) => { const Wn = SET.win22(KEYS.friend, 'L'); const c = Wn.win.clone(); return mv(c.clone().addScaledVector(Wn.out, 3.8).addScaledVector(Wn.right, 1.2).add(v3(0, -1.0, 0)), c.clone().add(v3(0, -0.15, 0)), c.clone().addScaledVector(Wn.out, 3.2).addScaledVector(Wn.right, 1.0).add(v3(0, -0.9, 0)), c.clone().add(v3(0, -0.1, 0)), ST(14), W(14, 'big'))(t); }, { drift: DS, wide: 40 }),
    sp('box', 'big', (A, t) => { const b = T22.deskbox.getWorldPosition(v3()).add(v3(0, 0.25, 0)); const Wn = SET.win22(KEYS.friend, 'L'); return mv(b.clone().addScaledVector(Wn.out, 2.4).addScaledVector(Wn.right, 0.6).add(v3(0, -0.5, 0)), b, b.clone().addScaledVector(Wn.out, 1.9).addScaledVector(Wn.right, 0.5).add(v3(0, -0.4, 0)), b.clone().add(v3(0, 0.1, 0)), W(14, 'big'), ST(15))(t); }, { drift: DD, wide: 20 }),
  ] };
  // L15 "His window smashed.": the glass bursts OUTWARD ON 'smashed' (shatter22), crash-in; "Board gone. Straps still buckled.":
  // inside his room, the board gone, the empty BUCKLED strap loops swinging on the bare brackets (held to the end of the line).
  LN[15] = { lookOf: tag => (tag === 'room' ? { look: 'fbed', room: 'fr' } : NIGHT), stage: (t, tag) => { hideCast();
    if (tag === 'smash') { const k = KEYS.friend, Wn = SET.win22(k, 'L'); const ts = W(15, 'smashed'); SET.winState22(k, 'L', { lit: 1 - 0.7 * ramp(t, ts, 0.3), open: 1 }); SET.shatter22('house', { ...Wn, floorY: SET.MAP.Town22.y + 0.024 }, t, ts, { dir: 1 }); if (T22.deskbox) T22.deskbox.visible = false; }
    else { SET.useRoom22('fr'); SET.friendRoom22(t); }
    return {}; }, subs: [
    sp('smash', 0, (A, t) => { const Wn = SET.win22(KEYS.friend, 'L'); const c = Wn.win.clone(); return mv(c.clone().addScaledVector(Wn.out, 8).addScaledVector(Wn.right, 3).add(v3(0, -2.4, 0)), c.clone().add(v3(0, -0.8, 0)), c.clone().addScaledVector(Wn.out, 7).addScaledVector(Wn.right, 2.6).add(v3(0, -2.2, 0)), c.clone().add(v3(0, -0.7, 0)), ST(15), W(15, 'board'))(t); }, { drift: DS, wide: 30, beats: [crash([15, 'smashed'], 0.62)] }),
    sp('room', 'board', (A, t) => { const at = (x, y, z) => T22.rooms.fr.at(x, y, z); return mv(at(0.2, 1.7, 2.4), at(-1.6, 1.5, -2.8), at(-0.4, 1.65, 1.6), at(-1.6, 1.4, -2.8), W(15, 'board'), ST(16))(t); }, { drift: DT, wide: 12 }),
  ] };
  // L16 Thursday by day: the Mayor on his crate with the megaphone, the crowd below; "I counted the empty windows. Seven.": an eased
  // pan along THE SEVEN dark windows of the north row (each a buckled strap loop inside), landing on the 7th ON 'seven'.
  const CROWD = VX.slice(6, 16);
  LN[16] = { ...DAY, stage: (t, tag) => { hideCast(tag === 'mayor' ? ['mayor', ...CROWD] : []); SET.seven22(t);
    if (tag === 'mayor') { const cr = T22.crate; const top = cr ? new THREE.Box3().setFromObject(cr).max.y : SET.MAP.Town22.y; const p = tn(-6.5, 0, -2.5);
      SET.megaphonePose21('mayor', p, PI, t, {}); CH.mayor.g.position.y += top - SET.footY('mayor'); CH.mayor.g.updateMatrixWorld(true); SET.qaState22('mayor', 'feet', cr);
      CROWD.forEach((id, j) => { const q = tn(-10 + (j % 5) * 1.9, 0, 3.2 + Math.floor(j / 5) * 1.8); st(id, q, ryTo(q, p), t + j * 0.5, 'normal'); }); }
    return {}; }, subs: [
    sp('mayor', 0, (A, t) => { const h = head('mayor'); return mv(h.clone().add(v3(5.5, -1.2, 4.0)), h.clone().add(v3(-1.0, -0.8, 1.5)), h.clone().add(v3(4.8, -1.1, 3.4)), h.clone().add(v3(-1.0, -0.7, 1.5)), ST(16), W(16, 'i'))(t); }, { drift: DD, wide: 30 }),
    sp('seven', 'i', (A, t) => { const ks = KEYS.seven, n = ks.length - 1, k = eio((t - W(16, 'i')) / (W(16, 'seven') - W(16, 'i'))) * n, j = Math.min(n - 1, Math.floor(k)), f = k - j;
      const a = SET.win22(ks[j], 'L'), b = SET.win22(ks[j + 1], 'L'), c = a.win.clone().lerp(b.win, f), o = a.out.clone().lerp(b.out, f).setY(0).normalize(); return { P: c.clone().addScaledVector(o, 10).setY(c.y - 0.6), L: c.clone().add(v3(0, -0.2, 0)) }; }, { drift: DS, wide: 50 }),
  ] };
  // L17 "That night, I broke the rule.": Daniel at Mia's board, both hands ON her chest buckle (reachAt), she is awake; "Mia and I lay
  // flat under the window": both flat on the floor under the sill (STAGING 1c), from the feet end, Mom + Dad asleep upright behind.
  LN[17] = { ...BED, stage: (t, tag) => { hideCast(['dan', 'mia', 'mom', 'dad']); SET.useRoom22('fam'); strapParents(t);
    if (tag === 'unbuckle') { SET.sleepOn22('mia', BO.mia, t + 0.7, { pillow: PY, face: 'scared', awake: true, lookAt: bd(0.6, 1.9, -1.6) }); straps('dan', false);
      const p = bd(0.45, 0, -2.0), buckle = BO.mia.localToWorld(v3(0, 1.0, 0.25)); SET.stIn22('dan', p, ryTo(p, bd(1.6, 0, -2.0)), t, 'determined', { reach: ramp(t, ST(17) + 0.2, 0.5), reachAt: buckle }); SET.groundFeet('dan'); }
    else lieKids(t, { mia: 'scared', dan: 'determined' });
    return {}; }, subs: [
    sp('unbuckle', 0, (A, t) => mv(bd(2.2, 1.7, 0.4), bd(1.0, 1.3, -2.3), bd(2.0, 1.6, 0.0), bd(1.0, 1.3, -2.3), ST(17), W(17, 'mia'))(t), { drift: DT, wide: 12 }),
    sp('lie', 'mia', (A, t) => mv(bd(-2.6, 2.4, 1.0), bd(0.2, 0.4, -1.2), bd(-2.4, 2.0, 0.8), bd(0.2, 0.35, -1.2), W(17, 'mia'), ST(18))(t), { drift: DT, wide: 12 }),
  ] };
  // L18 "Thud.": floor POV past the kids' feet up at the window; the eyeless head RISES into the glass (target eased up over Thud ->
  // 'his'), crash-in on 'thud'; "It looked around... and moved on.": the head yaws left / right (LM.lookAround), then slides away
  // sideways from 'and'. The head stays >= 2 m outside the glass (poseHeadAt target at room z -5.5).
  LN[18] = { ...BED, stage: (t, tag) => { hideCast(['dan', 'mia', 'mom', 'dad']); SET.useRoom22('fam'); strapParents(t); lieKids(t, { mia: 'scared', dan: 'scared', miaTurn: 0.5, danTurn: 0.4 });
    const up = sm(W(18, 'thud'), W(18, 'his') + 0.3, t), off = sm(W(18, 'moved'), EN(18) + 0.6, t);
    const lk = LM.lookAround ? LM.lookAround(t, W(18, 'it'), 1) : [0, 0];
    headAt(t, bd(7.0 * off, lerp(-1.6, 2.2, up), -5.5), tag === 'look' ? lk : [0, 0]); SET.bedroom22({ shaft: 0 }); return {}; }, subs: [
    sp('thud', 0, (A, t) => mv(bd(-1.8, 0.75, -1.0), bd(0, 2.0, -2.9), bd(-1.6, 0.7, -1.1), bd(0, 2.1, -2.9), ST(18), W(18, 'it'))(t), { drift: DT, wide: 30, beats: [crash([18, 'thud'], 0.7)] }),
    sp('look', 'it', (A, t) => mv(bd(0.2, 1.6, 0.6), bd(0, 2.1, -3.5), bd(0.1, 1.55, 0.2), bd(0, 2.1, -3.5), W(18, 'it'), ST(19))(t), { drift: DT, wide: 30 }),
  ] };
  // L19 "Mia, you asleep?": Daniel on the floor, whispering, from the feet end; "Her eyes were wide open. 'Yep.'": top-down close on
  // Mia, eyes HUGE and wide open (face 'yep').
  LN[19] = { ...BED, stage: (t) => { hideCast(['dan', 'mia', 'mom', 'dad']); SET.useRoom22('fam'); strapParents(t); lieKids(t, { mia: 'yep', dan: 'whisper', miaTurn: -0.25, danTurn: 0.4 }); return {}; }, subs: [
    sp('ask', 0, (A, t) => mv(bd(-2.1, 1.6, 0.4), bd(0.4, 0.2, -0.45), bd(-1.9, 1.5, 0.1), bd(0.4, 0.2, -0.5), ST(19), W(19, 'her'))(t), { drift: DT, wide: 12 }),
    sp('eyes', 'her', (A, t) => { const h = head('mia'); return mv(h.clone().add(v3(-0.55, 1.35, 0.03)), h.clone().add(v3(-0.12, 0, 0)), h.clone().add(v3(-0.45, 1.15, 0.03)), h.clone().add(v3(-0.12, 0, 0)), W(19, 'her'), ST(20))(t); }, { drift: DT, wide: 12, fov: 60 }),
  ] };
  // L20 "CRASH.": the window bursts INWARD ON 'crash' (shatter22 dir -1, the sash gone from that frame on, eased glass fade), crash-in;
  // "Black fingers grabbed her": the hand through the open window, fingers reaching down past the sill (LM.reachPose into the
  // bedroom window, u 0 -> 1 'black' -> 'grabbed'); "right off the floor": the two-finger hold CLOSES round Mia (0.35 s from 'grabbed')
  // and only then lifts her (0.6 s); Daniel flat beside her, untouched. Lens: low from the feet end, the window out of the top of frame
  // (the arm crossing the wall is NOT shown: rv22grab s14, see docs section 4).
  const bedReach = (t, u) => { const c = FWIN.c.clone(), n = FWIN.out.clone().negate();   // n: outward normal of the opening as seen from the street side
    const p = bd(0, GYB, -12.5), ry = PI;
    const base = { p, ry, drop: -2.2, hip: 0.6, spine: 0.45, neck: 0.1, head: [0.5, 0], legs: { L: bd(-1.4, GYB, -13.7), R: bd(1.4, GYB, -11.6) }, arms: { L: { atRel: v3(-1.6, -14.6, 1.6), curl: 0.5 } } };
    LM.root.visible = true; LM.pose(LM.reachPose({ base, side: 'R', win: { c, n: FWIN.out.clone(), w: FWIN.w, h: FWIN.h }, depth: 1.2 }, u)); };
  const bedHold = (t, t0) => { const close = sm(t0, t0 + 0.35, t), lift = sm(t0 + 0.35, t0 + 0.95, t); const C = bd(0, lerp(0.92, 1.55, lift), -1.85), n = v3(0, 0, 1);
    const base = { p: bd(0, GYB + 0.68, -12), ry: PI, drop: -1.2, hip: 0.5, spine: 0.35, neck: 0.1, head: [0.5, 0], legs: { L: bd(-1.4, GYB, -13.5), R: bd(1.4, GYB, -11.2) } };
    const H = LM.holdArm('R', C, n, { close: lerp(0.15, 1, close), ...HOLD }); LM.root.visible = true; LM.pose({ ...base, arms: { R: H, L: { atRel: v3(-2, -15, 1), curl: 0.5 } } });
    if (lift > 0.001 || close > 0.98) { SET.grabbed22('mia', C, LM.bodyRy(n), t, { anchor: 'torso', arms: 'up', kick: 0.3, face: 'fright' }); SET.qaState22('mia', 'air'); LM.root.userData.qaHeldBy = 'mia'; }
    return C; };
  LN[20] = { ...BED, stage: (t, tag) => { hideCast(['dan', 'mia', 'mom', 'dad']); SET.useRoom22('fam'); strapParents(t); const tc = W(20, 'crash');
    SET.bedroom22({ glass: t < tc ? 1 : 0, shaft: 0.6 }); SET.shatter22('bed', SET.bedWin22('fam'), t, tc, { dir: -1 });
    lieKids(t, { mia: 'fright', dan: 'scared', miaTurn: 0.4, danTurn: 0.5 });
    if (tag === 'fingers') bedReach(t, sm(W(20, 'black') - 0.3, W(20, 'black') + 0.25, t));
    if (tag === 'grab') { SET.floorLie22('dan', bd(0.05, 0, -0.42), v3(1, 0, 0), t + 0.5, { face: 'scared', surf: floorM, turn: 0.5 }); bedHold(t, W(20, 'grabbed')); }
    return {}; }, subs: [
    sp('crash', 0, (A, t) => mv(bd(0.9, 0.55, 0.9), bd(0, 2.0, -2.8), bd(0.7, 0.6, 0.6), bd(0, 2.0, -2.8), ST(20), W(20, 'black'))(t), { drift: DT, wide: 12, beats: [crash([20, 'crash'], 0.7)] }),
    sp('fingers', 'black', (A, t) => mv(bd(-2.4, 1.0, 0.4), bd(0, 1.5, -2.6), bd(-2.2, 1.0, 0.1), bd(0, 1.4, -2.5), W(20, 'black'), W(20, 'grabbed'))(t), { drift: DT, wide: 30 }),
    sp('grab', 'grabbed', (A, t) => mv(bd(-2.9, 1.0, 0.2), bd(0.0, 1.0, -1.6), bd(-2.7, 1.1, 0.0), bd(0.0, 1.3, -1.7), W(20, 'grabbed'), ST(21))(t), { drift: DT, wide: 14, beats: [crash([20, 'grabbed'], 0.62)] }),
  ] };
  // L21 "I grabbed her ankle.": outside the family window, the hand drawing Mia out, Daniel on her LEFT ankle (both hands clamp the
  // leg: ankleHang22, qaAllow22); "The hand yanked us both up over the rooftops": the high hold, the arm up, the rooftops below, crash
  // on 'yanked'.
  const outWin = (t) => { const fw = SET.win22(KEYS.family, 'L'); const out = fw.out.clone().setY(0).normalize(); const C = fw.win.clone().addScaledVector(out, 2.6).add(v3(0, 0.6 + 1.2 * sm(ST(21), W(21, 'the'), t), 0));
    const p = fw.win.clone().addScaledVector(out, 13).setY(SET.MAP.Town22.y + 0.02), ry = Math.atan2(out.x, out.z), rt = fw.right.clone().setY(0).normalize(), n = out.clone().negate();
    const base = { p, ry, drop: -1.6, hip: 0.45, spine: 0.3, neck: 0.1, head: [0.45, 0], legs: { L: p.clone().addScaledVector(out, 1.2).addScaledVector(rt, 1.6), R: p.clone().addScaledVector(out, -0.8).addScaledVector(rt, -1.4) } };
    const H = LM.holdArm('R', C, n, { close: 1, ...HOLD }); LM.root.visible = true; LM.pose({ ...base, arms: { R: H, L: { atRel: v3(-2, -15, 1), curl: 0.5 } } }); return { C, n, ry: LM.bodyRy(n), out, rt }; };
  LN[21] = { lookOf: () => NIGHT, stage: (t, tag) => { hideCast(['dan', 'mia']);
    if (tag === 'ankle') { const o = outWin(t); CUR = o; people(o, t, { kick: 0.5, danFace: 'brave' }); SET.winState22(KEYS.family, 'L', { lit: 0.4, open: 1 }); }
    else { CUR = highHold(t, { lower: 6 * (1 - sm(W(21, 'yanked') - 0.1, ST(22), t)) }); people(CUR, t, { kick: 0.5 }); }
    return {}; }, subs: [
    sp('ankle', 0, (A, t) => { const { F, R } = frame(CUR); return mv(CUR.C.clone().addScaledVector(F, -5.5).addScaledVector(R, -3.5).add(v3(0, -2.0, 0)), CUR.C.clone().add(v3(0, -1.3, 0)), CUR.C.clone().addScaledVector(F, -4.8).addScaledVector(R, -3.0).add(v3(0, -1.8, 0)), CUR.C.clone().add(v3(0, -1.2, 0)), ST(21), W(21, 'the'))(t); }, { drift: DD, wide: 40 }),
    sp('yank', 'the', (A, t) => { const { F, R } = frame(CUR); return { P: CUR.C.clone().addScaledVector(R, -7.5).addScaledVector(F, 4.0).add(v3(0, -5.5, 0)), L: CUR.C.clone().add(v3(0, -1.2, 0)) }; }, { drift: DF, wide: 60, beats: [crash([21, 'yanked'], 0.65)] }),
  ] };
  // L22 "Below, the town watched from their boards.": the flight wide from the side (kids small, the square + stone below); "Nobody
  // moved.": down at a lit window, a neighbour strapped on his board, awake, staring up.
  LN[22] = { lookOf: tag => (tag === 'wide' ? FLY : NIGHT), stage: (t, tag) => { hideCast(tag === 'wide' ? ['dan', 'mia'] : ['v3']);
    if (tag === 'wide') { CUR = highHold(t); people(CUR, t); SET.stone22({ paint: 1 }); }
    else { const k = KEYS.hook, Wn = SET.win22(k, 'L'); SET.winState22(k, 'L', { lit: 1, open: 1 }); SET.sleepOn22('v3', SET.roomBoard22(k, 'L'), t, { awake: true, face: 'scared', lookAt: Wn.win.clone().addScaledVector(Wn.out, 6).add(v3(0, 20, 0)) }); }
    return {}; }, subs: [
    sp('wide', 0, (A, t) => { const { F, R } = frame(CUR); return mv(CUR.C.clone().addScaledVector(R, 24).addScaledVector(F, 6).add(v3(0, 2, 0)), CUR.C.clone().add(v3(0, -5, 0)).addScaledVector(R, -4), CUR.C.clone().addScaledVector(R, 21).addScaledVector(F, 5).add(v3(0, 1, 0)), CUR.C.clone().add(v3(0, -6, 0)).addScaledVector(R, -4), ST(22), W(22, 'nobody'))(t); }, { drift: DF, wide: 80 }),
    sp('window', 'nobody', (A, t) => { const Wn = SET.win22(KEYS.hook, 'L'); const c = Wn.win.clone(); const hv = head('v3'); return mv(c.clone().addScaledVector(Wn.out, 3.2).add(v3(0, 0.5, 0)), hv.clone().add(v3(0, -0.25, 0)), c.clone().addScaledVector(Wn.out, 2.7).add(v3(0, 0.45, 0)), hv.clone().add(v3(0, -0.25, 0)), W(22, 'nobody'), ST(23))(t); }, { drift: DD, wide: 20 }),
  ] };
  // L23 "Mia! Are you okay?": Daniel on her ankle looking up (from her right, low); "She squeaked, 'I'm... fine.'": Mia close, tears +
  // the forced smile ('fake').
  LN[23] = { ...FLY, stage: (t, tag) => { hideCast(['dan', 'mia']); CUR = highHold(t); people(CUR, t, { miaFace: tag === 'fine' ? 'fake' : 'fright', danFace: 'scared', danYaw: 0.3 }); return {}; }, subs: [
    sp('ask', 0, (A, t) => danSide(1, 4.6, 4.1, ST(23), W(23, 'she'))(t), { drift: DD, wide: 40, fov: 75 }),
    sp('fine', 'she', atCmv([2.6, 0.45, 0.45, [0, 0, 0.3]], [2.25, 0.4, 0.45, [0, 0, 0.3]], W(23, 'she'), ST(24)), { drift: DD, wide: 40, fov: 75 }),
  ] };
  // L24 "The fingers squeezed.": the hand close, squeeze 0 -> 1 eased from 'squeezed' (the loop meets her hips, never enters: holdArm),
  // crash-in; "My hands were slipping.": Daniel's hands slide down onto her shoe (slide 0 -> 1, eased over the clause).
  LN[24] = { ...FLY, stage: (t, tag) => { hideCast(['dan', 'mia']); CUR = highHold(t, { squeeze: ramp(t, W(24, 'squeezed'), 0.35) });
    people(CUR, t, { miaFace: 'fright', danFace: 'scared', slide: sm(W(24, 'my'), EN(24), t) }); return {}; }, subs: [
    sp('squeeze', 0, atCmv([3.0, -1.6, 0.9, [0, 0, 0.1]], [2.7, -1.4, 0.8, [0, 0, 0.1]], ST(24), W(24, 'my')), { drift: DD, wide: 40, fov: 75, beats: [crash([24, 'squeezed'], 0.65)] }),
    sp('slip', 'my', atCmv([2.4, -1.3, -2.2, [0, -0.35, -1.6]], [2.2, -1.2, -2.0, [0, -0.35, -1.6]], W(24, 'my'), ST(25)), { drift: DD, wide: 40, fov: 75 }),
  ] };

  // ================================================================================================ ACT 3 (lines 25-36)
  // L25 "I was on the floor too.": FLASHBACK insert: the bedroom floor, the fingers coming down past Daniel to Mia (the L20 reach),
  // Daniel flat and untouched in the foreground; "He didn't even look at me.": back in the air, Daniel's face (realise), dangling.
  LN[25] = { lookOf: tag => (tag === 'flash' ? BED : FLY), stage: (t, tag) => { hideCast(['dan', 'mia', ...(tag === 'flash' ? ['mom', 'dad'] : [])]);
    if (tag === 'flash') { SET.useRoom22('fam'); strapParents(t); SET.bedroom22({ glass: 0, shaft: 0.6 }); lieKids(t, { mia: 'fright', dan: 'scared', miaTurn: 0.4, danTurn: 0.5 }); bedReach(t, 0.85 + 0.15 * sm(ST(25), W(25, 'he'), t)); }
    else { CUR = highHold(t); people(CUR, t, { danFace: 'realise', danYaw: 0.3 }); }
    return {}; }, subs: [
    sp('flash', 0, (A, t) => mv(bd(-2.4, 1.0, 0.4), bd(0, 1.2, -2.2), bd(-2.3, 0.95, 0.2), bd(0, 1.2, -2.2), ST(25), W(25, 'he'))(t), { drift: DT, wide: 30 }),
    sp('face', 'he', (A, t) => danSide(-1, 4.4, 3.9, W(25, 'he'), ST(26))(t), { drift: DD, wide: 40, fov: 70 }),
  ] };
  // L26 "Far below, the moon lit the stone.": past Daniel's shoulder straight down at the square (the stone tiny, lit); "One crooked
  // word glowed white. DOWN.": the long-lens look straight down on the stone, the glow ramping from 'glowed' (0.5 s), crash on 'down'.
  LN[26] = { ...FLY, stage: (t, tag) => { hideCast(tag === 'below' ? ['dan', 'mia'] : []); if (tag === 'below') { CUR = highHold(t); people(CUR, t, { danFace: 'realise' }); }
    SET.stone22({ paint: 1, glow: tag === 'down' ? sm(W(26, 'glowed'), W(26, 'glowed') + 0.5, t) : 0.15, spot: 1 }); return {}; }, subs: [
    sp('below', 0, (A, t) => { const D = head('dan'); const S0 = SET.MAP.Stone22.clone(); const dir = S0.clone().sub(D).normalize(); return mv(D.clone().addScaledVector(dir, -2.6).add(v3(0.6, 1.4, 0)), D.clone().lerp(S0, 0.2), D.clone().addScaledVector(dir, -2.2).add(v3(0.5, 1.2, 0)), D.clone().lerp(S0, 0.35), ST(26), W(26, 'one'))(t); }, { drift: DF, wide: 60 }),
    sp('down', 'one', (A, t) => mv(tn(0.5, 33, 9), tn(0, 0, -5.5), tn(0.4, 26, 6), tn(0, 0.5, -5.6), W(26, 'one'), ST(27))(t), { drift: DF, wide: 60, fov: 50, beats: [crash([26, 'down'], 0.6)] }),
  ] };
  // L27 THE REVEAL: hard flash cuts on each phrase: the green bread (L7 lens), the CLEAR YOUR DESK box (L14 lens), Mia shaking on
  // her board (L10), Mia's "I'm... fine" face (L23); "They weren't lying down.": Daniel's face in the air, eyes wide (realise),
  // snap zoom on the second 'lying' ("They were LYING").
  LN[27] = { lookOf: tag => (tag === 'bread' ? DUSK : tag === 'box' ? NIGHT : tag === 'shake' ? BED : FLY), stage: (t, tag) => {
    if (tag === 'bread') { LN[7].stage(t, 'bread'); }
    else if (tag === 'box') { hideCast(['groom']); friend(t); }
    else if (tag === 'shake') LN[10].stage(t);
    else { hideCast(['dan', 'mia']); CUR = highHold(t); people(CUR, t, { miaFace: tag === 'fine' ? 'fake' : 'fright', danFace: 'realise', danYaw: 0.3 }); }
    return {}; }, subs: [
    sp('bread', 'fresh', (A, t) => LN[7].subs[1].lens(A, W(7, 'fresh') + 0.4 + 0.2 * (t - W(27, 'fresh'))), { drift: DT, wide: 12 }),
    sp('box', 'big', (A, t) => LN[14].subs[1].lens(A, W(14, 'big') + 0.4 + 0.2 * (t - W(27, 'big'))), { drift: DT, wide: 20 }),
    sp('shake', "i'm", (A, t) => LN[10].subs[1].lens(A, W(10, "i'm") + 0.4), { drift: DT, wide: 12, fov: 75 }),
    sp('fine', "i'm#1", atC(2.4, 0.4, 0.45, [0, 0, 0.3]), { drift: DT, wide: 40, fov: 75 }),
    sp('real', 'they', (A, t) => danSide(1, 4.2, 3.6, W(27, 'they'), ST(28))(t), { drift: DT, wide: 40, fov: 70, beats: [crash([27, 'lying#1'], 0.6)] }),
  ] };
  // L28 "MIA! TELL THE TRUTH!": low past Daniel up to Mia + the fingers, his face scared + honest, crash on 'truth'; "I'M SCARED TOO!".
  LN[28] = { ...FLY, stage: (t) => { hideCast(['dan', 'mia']); CUR = highHold(t); people(CUR, t, { danFace: 'honest', miaFace: 'fright', danYaw: 0.3 }); return {}; }, subs: [
    sp('scream', 0, (A, t) => { const { F, R } = frame(CUR); const D = CH.dan.P.Torso.getWorldPosition(v3()); const Dh = head('dan'); return mv(Dh.clone().addScaledVector(R, 3.6).addScaledVector(F, 4.2).add(v3(0, 0.4, 0)), Dh.clone().lerp(CUR.C, 0.35), Dh.clone().addScaledVector(R, 3.2).addScaledVector(F, 3.7).add(v3(0, 0.4, 0)), Dh.clone().lerp(CUR.C, 0.35), ST(28), ST(29))(t); }, { drift: DD, wide: 40, fov: 80, beats: [crash([28, 'truth'], 0.62)] }),
  ] };
  // L29 "She sobbed, 'I'M SCARED!'": Mia ugly-crying in the hand, both hands up in front of her face (sobArms22).
  LN[29] = { ...FLY, stage: (t) => { hideCast(['dan', 'mia']); CUR = highHold(t); people(CUR, t, { arms: 'limp', sob: true }); return {}; }, subs: [
    sp('sob', 0, atCmv([2.8, 0.9, 0.1, [0, 0, 0.25]], [2.4, 0.8, 0.0, [0, 0, 0.25]], ST(29), ST(30)), { drift: DD, wide: 40, fov: 70 }),
  ] };
  // L30 "The fingers opened.": over the bakery, the fingers open (0.35 s from 'opened'), crash-in; "We dropped. I hugged her all the
  // way down": the mid-air hug (fallHug22, qaAllow22), the awning below; "onto the bakery awning": landed ON the canvas (lieOn22 on
  // the measured awning plane, BOING dent + bounce22 from 'awning').
  LN[30] = { ...NIGHT, stage: (t, tag) => { hideCast(['dan', 'mia']);
    if (tag === 'open') release(t, W(30, 'opened'));
    else if (tag === 'hug') { const A = awning(); const k = sm(W(30, 'i'), W(30, 'onto'), t); SET.fallHug22('dan', 'mia', A.P.clone().add(v3(-0.3, lerp(6.5, 2.4, k), 0)), -PI / 2, t, {}); SET.qaState22('dan', 'air'); SET.qaState22('mia', 'air'); SET.qaAllow22('dan', 'mia', {}); }
    else { const A = awning(), d = v3(0, 0, -1), ta = W(30, 'awning'); const b = SET.bounce22(t - ta, 0.45); SET.awning22(Math.max(0, 1 - Math.abs(t - ta) / 0.45) * 0.9);
      SET.lieOn22('dan', A.P.clone().add(v3(0, 0, 1.1)), A.N, d, t, { face: 'huge', turn: -0.3, lift: b }); SET.lieOn22('mia', A.P.clone().add(v3(0, 0, -0.95)), A.N, d, t + 0.4, { face: 'fright', turn: 0.3, lift: b }); SET.qaState22('dan', 'lie'); SET.qaState22('mia', 'lie'); }
    return {}; }, subs: [
    sp('open', 0, (A, t) => { const { F, R } = frame(CUR); return mv(CUR.C.clone().addScaledVector(F, 6.5).addScaledVector(R, -3.5).add(v3(0, -2.5, 0)), CUR.C.clone().add(v3(0, -1.2, 0)), CUR.C.clone().addScaledVector(F, 6.0).addScaledVector(R, -3.2).add(v3(0, -2.8, 0)), CUR.C.clone().add(v3(0, -2.0, 0)), ST(30), W(30, 'i'))(t); }, { drift: DD, wide: 50, beats: [crash([30, 'opened'], 0.62)] }),
    sp('hug', 'i', (A, t) => { const Aw = awning(); return mv(Aw.P.clone().add(v3(-6.0, 5.4, -3.5)), Aw.P.clone().add(v3(-0.3, 4.6, 0)), Aw.P.clone().add(v3(-6.0, 3.2, -3.5)), Aw.P.clone().add(v3(-0.3, 2.2, 0)), W(30, 'i'), W(30, 'onto'))(t); }, { drift: DD, wide: 40 }),
    sp('land', 'onto', (A, t) => { const Aw = awning(); return mv(Aw.P.clone().add(v3(-3.8, 0.4, 2.6)), Aw.P.clone().add(v3(0, -0.1, 0)), Aw.P.clone().add(v3(-3.3, 0.5, 2.2)), Aw.P.clone().add(v3(0, 0, 0)), W(30, 'onto'), ST(31))(t); }, { drift: DD, wide: 40 }),
  ] };
  // L31 "Before sunrise, I scratched the stone.": pre-dawn, Daniel on the plinth scraping the DOWN with his thumbnail (both arm ends ON
  // the face: scratch22), the paint flaking 1 -> 0.2 eased over 'scratched' -> 'underneath'; "Underneath: AT NIGHT, IF YOU LIE.": pull
  // back to the whole carving, the empty gap where DOWN was.
  const scratchAt = () => { const dn = T22.stoneParts.down; dn.updateMatrixWorld(true); const N = v3(0, 0, 1).applyQuaternion(dn.getWorldQuaternion(new THREE.Quaternion())).normalize(); return { p: dn.localToWorld(v3(0.55, -0.3, 0)).addScaledVector(N, -0.012), n: N }; };
  LN[31] = { ...DAWN, stage: (t, tag) => { hideCast(['dan']); const paint = lerp(1, 0.2, sm(W(31, 'scratched'), W(31, 'underneath'), t)); SET.stone22({ paint });
    SET.scratch22('dan', scratchAt(), t, { gy: SET.gyOn22([T22.stone]), scrape: tag === 'scratch' ? 1 : 0.2 }); return {}; }, subs: [
    sp('scratch', 0, (A, t) => { const S0 = scratchAt(); const c = S0.p.clone().addScaledVector(S0.n, 0.2); return mv(c.clone().addScaledVector(S0.n, 2.4).add(v3(2.6, 0.2, 0)), c.clone().add(v3(0.2, -0.3, 0)), c.clone().addScaledVector(S0.n, 2.1).add(v3(2.2, 0.2, 0)), c.clone().add(v3(0.2, -0.25, 0)), ST(31), W(31, 'underneath'))(t); }, { drift: DD, wide: 30 }),
    sp('under', 'underneath', (A, t) => mv(tn(1.2, 2.0, 1.2), tn(0, 2.6, -6), tn(1.6, 2.1, 2.6), tn(0, 2.7, -6), W(31, 'underneath'), ST(32))(t), { drift: DS, wide: 30 }),
  ] };
  // L32 "The Mayor yawned, 'Never seen that paint.'": the Mayor in his nightcap by the stone, yawning, waving it off; "Tap. A black
  // finger, on his shoulder.": the one-finger tap from the dark, the tip ON his shoulder top at zero speed ('tap' + 0.05), he freezes
  // (tapFreeze22 eased 0.25 s), crash on 'tap'.
  const MP = () => tn(2.6, 0.02, -2.6);
  const tapMayor = (t, tT) => { CH.mayor.g.updateMatrixWorld(true); const hb = new THREE.Box3().setFromObject(CH.mayor.P.Torso); const target = v3((hb.min.x + hb.max.x) / 2 + 0.25, hb.max.y + 0.01, (hb.min.z + hb.max.z) / 2);
    const base = { p: tn(9, 0.02, -15), ry: PI + 0.5, drop: -2.4, hip: 0.5, spine: 0.35, head: [0.5, 0], legs: { L: tn(8, 0.02, -14), R: tn(10.5, 0.02, -16.5) }, arms: { L: { atRel: v3(-1.6, -14.6, 1.6), curl: 0.45 } } };
    LM.root.visible = true; LM.pose({ ...base, arms: { ...base.arms, R: LM.tapArm('R', target, v3(0, 1, 0), t, tT, { base }) } }); LM.root.userData.qaHeldBy = 'mayor'; chk('tapM' + Math.round(t), 'tip-target', +LM.tips('R')[0].distanceTo(target).toFixed(3)); };
  LN[32] = { ...DAWN, stage: (t, tag) => { hideCast(['mayor', 'dan']); SET.stone22({ paint: 0.2 }); SET.nightcap22(true); const tT = W(32, 'tap') + 0.05;
    st('dan', tn(0.4, 0, -2.0), ryTo(tn(0.4, 0, -2.0), MP()), t, 'brave');
    if (tag === 'yawn') SET.yawnWave22('mayor', MP(), PI - 0.3, t, {}); else { SET.tapFreeze22('mayor', MP(), PI - 0.3, t, tT, {}); tapMayor(t, Math.max(t, tT)); }
    return {}; }, subs: [
    sp('yawn', 0, (A, t) => mv(tn(4.4, 2.0, 3.2), tn(2.0, 2.0, -2.4), tn(4.0, 1.9, 2.4), tn(2.0, 2.0, -2.4), ST(32), W(32, 'tap'))(t), { drift: DD, wide: 30 }),
    sp('tap', 'tap', (A, t) => mv(tn(4.8, 2.0, 2.6), tn(2.5, 2.2, -2.6), tn(4.4, 2.0, 2.0), tn(2.5, 2.2, -2.6), W(32, 'tap'), ST(33))(t), { drift: DD, wide: 40, beats: [crash([32, 'tap'], 0.62)] }),
  ] };
  // L33 "OKAY! GRANDPA PAINTED IT! TO SELL BOARDS!": the Mayor shrieking, hands up (confess22), crash on 'grandpa'; "The finger slid
  // away.": the tap arm eases back out of frame into the dark (tapArm is symmetric in |t - tTouch|: the tip retracts the way it came).
  LN[33] = { ...DAWN, stage: (t, tag) => { hideCast(['mayor', 'dan']); SET.stone22({ paint: 0.2 }); SET.nightcap22(true); st('dan', tn(0.4, 0, -2.0), ryTo(tn(0.4, 0, -2.0), MP()), t, 'brave');
    SET.confess22('mayor', MP(), PI - 0.3, t, {}); tapMayor(t, Math.min(t, W(33, 'the'))); return {}; }, subs: [
    sp('confess', 0, (A, t) => { const h = head('mayor'); return arc(h, 25, 35, 6, 3.4, 2.9, -0.2, ST(33), W(33, 'the'))(t); }, { drift: DD, wide: 20, beats: [crash([33, 'grandpa'], 0.62)] }),
    sp('away', 'the', (A, t) => mv(tn(5.4, 2.4, 3.6), tn(3.5, 3.5, -5), tn(5.0, 2.5, 3.0), tn(4.5, 5.0, -8), W(33, 'the'), ST(34))(t), { drift: DS, wide: 40 }),
  ] };
  // L34 "That night, the town burned every board.": the bonfire of boards in the square, the town round it, the dog running happy
  // circles, a crane up; "Mia and I lay down in real beds.": THE BEDROOM, the line-2 'fam' lens, now with two real beds, the kids in them.
  const RING = VX.slice(16, 26);
  LN[34] = { lookOf: tag => (tag === 'beds' ? BED : FIRE), stage: (t, tag) => {
    if (tag === 'fire') { hideCast(RING); SET.fire22(t, 1); const c = SET.MAP.Bonfire22 || tn(0, 0, 7.5);
      RING.forEach((id, j) => { const a = -0.6 + j * 0.42 + PI * 0.25, q = c.clone().add(v3(Math.cos(a) * 5.2, 0, Math.sin(a) * 5.2)); st(id, q, ryTo(q, c), t + j * 0.5, 'happy'); });
      SET.dogRun22 && SET.dogRun22('a', c, 3.6, t, {}); }
    else { hideCast(['dan', 'mia']); SET.useRoom22('fam'); inBeds(t, ['happy', 'grin']); }
    return {}; }, subs: [
    sp('fire', 0, (A, t) => mv(tn(-4, 2.2, 21), tn(0, 2.4, 7.5), tn(-4, 4.2, 19), tn(0, 3.4, 7.5), ST(34), W(34, 'mia'))(t), { drift: DS, wide: 40 }),
    sp('beds', 'mia', (A, t) => mv(bd(0.9, 1.8, 3.1), bd(-0.6, 1.0, -2.8), bd(0.2, 1.75, 2.8), bd(-0.4, 1.0, -2.8), W(34, 'mia'), ST(35))(t), { drift: DT, wide: 12 }),
  ] };
  // L35 "I'm a little scared." "Me too.": close two-shot over the beds, whispering; "The Long Man walked right past.": the rack to the
  // window, his legs striding past outside without stopping, the kids in the foreground.
  LN[35] = { ...BED, stage: (t, tag) => { hideCast(['dan', 'mia']); SET.useRoom22('fam'); inBeds(t, ['whisper', 'whisper']); if (tag === 'past') walkPast(t, W(35, 'the') - 0.8, { from: bd(-9, GYB, -12) }); return {}; }, subs: [
    sp('mia', 0, (A, t) => { const h = head('mia'); return mv(h.clone().add(v3(-0.25, 1.05, 1.5)), h.clone().add(v3(0, -0.1, 0.3)), h.clone().add(v3(-0.2, 0.95, 1.3)), h.clone().add(v3(0, -0.1, 0.3)), ST(35), W(35, 'me'))(t); }, { drift: DT, wide: 12 }),
    sp('dan', 'me', (A, t) => { const h = head('dan'); return mv(h.clone().add(v3(0.25, 1.05, 1.5)), h.clone().add(v3(0, -0.1, 0.3)), h.clone().add(v3(0.2, 0.95, 1.3)), h.clone().add(v3(0, -0.1, 0.3)), W(35, 'me'), W(35, 'the'))(t); }, { drift: DT, wide: 12 }),
    sp('past', 'the', (A, t) => mv(bd(-0.9, 1.3, 0.6), bd(0, 2.0, -2.8), bd(-0.8, 1.25, 0.3), bd(0, 2.05, -2.8), W(35, 'the'), ST(36))(t), { drift: DT, wide: 30 }),
  ] };
  // L36 "In this town, we finally lie down. We just never lie.": overhead, both asleep flat in their beds, smiling; a very slow rise,
  // held 1.5 s past the last word.
  LN[36] = { ...BED, stage: (t) => { hideCast(['dan', 'mia']); SET.useRoom22('fam'); inBeds(t, ['happy', 'happy']); return {}; }, subs: [
    sp('top', 0, (A, t) => mv(bd(0, 2.2, 2.3), bd(0, 0.6, -1.5), bd(0, 3.0, 2.5), bd(0, 0.5, -1.4), ST(36), EN(36) + 1.5)(t), { drift: DT, wide: 12, fov: 90 }),
  ] };

  // ------------------------------------------------------------------------------------------------ install
  for (let i = 0; i < TM.length; i++) {
    const ln = LN[i]; if (!ln) continue;
    T.SUB[i] = ln.subs.map(s => { const o = { ...s }; delete o.lens; delete o.wide; o.P = o.P || [0, 0, 0]; o.L = o.L || [0, 0, -1]; return o; });
    T.SHOTS[i] = (u, tt) => {
      const tag = E.CUR.tag || ln.subs[0].tag; let spec = ln.subs.find(q => q.tag === tag), SB = spec && T.SUB[i].find(q => q.tag === spec.tag);
      if (!spec) { spec = ln.subs[0]; SB = T.SUB[i][0]; }
      const t = E.CUR.T ?? tt ?? E.T;
      const lk = ln.lookOf ? ln.lookOf(spec.tag) : ln;
      const dry = !window.READY;
      if (!dry && !BEDS) beds();                                   // measured once, on the first ready frame (before any stage moves the room pieces)
      LM.reset(); LM.root.visible = false; LM.root.userData.qaHeldBy = null; if (T22.bread) T22.bread.visible = false; if (T22.deskbox) T22.deskbox.visible = false;
      SET.stone22({}); SET.bedroom22({}); if (SET.nightcap22) SET.nightcap22(false); if (SET.awning22) SET.awning22(0);
      let A = {};
      if (!dry) { try { A = ln.stage(t, spec.tag) || {}; } catch (e) { chk('ERR' + i + spec.tag, String(e.stack).slice(0, 700)); } }
      let P, L; try { ({ P, L } = spec.lens(A, t)); } catch (e) { if (!dry) chk('LENSERR' + i + spec.tag, String(e.stack).slice(0, 400)); P = tn(0, 2, 10); L = tn(0, 2, 0); }
      if (!lk.room) { const g1 = SET.gy(P.x, P.z); if (g1 !== undefined && g1 !== null && P.y < g1 + 0.35) P.y = g1 + 0.35; }
      look(lk.look, L);
      // night luma >= 60 (r8 stats: the flight stills 48-56, the hook 58, mostly black sky): lift the exposure of the air / hook looks here
      { const lift = lk.look === 'fflight' ? 1.45 : (lk.look === 'fnight' && (i === 0 || i === 21)) ? 1.15 : 1; if (lift !== 1) E.renderer.toneMappingExposure *= lift; }
      shadowWide(spec.wide || 30);
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      if (!dry) chk(i + spec.tag, 't', t.toFixed(2), 'P', f3(P), 'L', f3(L));
    };
  }
}
