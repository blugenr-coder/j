// s22 "We Sleep Standing Up" - ACT 3 (lines 25-36 = docs/shotlist.md S52-S77): the flashback (Daniel untouched on the floor), the
// glowing DOWN from the air, THE REVEAL (the recap flash cuts), TELL THE TRUTH, Mia's sob, the release + the hug + the landing ON the
// bakery awning, the stone scratched, the Mayor's yawn + the one-finger tap + the confession, the bonfire of boards, the real beds.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [25, 36], shots: { i: fn }, sub: { i: [sub-shots] } }).
// Ported from web/test/sl22.js (the runnable shot list), self-contained (docs/ACT_NOTES.md): world22 / the GLB Long Man are built
// only if missing (guards on SET.T22.rooms / T22.LM.tapArm, as sl22.js).
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end (ST / EN) from build/timing.json, never
// seconds: the voice is a PIPER PLACEHOLDER and the user's recording replaces it. Lenses are re-solved every frame and written into the
// sub-shot's P / L before cam(), so the engine's beats (crash-ins) and drift ride on top.
import { world22 } from './m22/world22.js';
import { longMan22GLB } from './m22/longman22.js';
function build(E) {
  const { THREE, v3, PI, look, cam, SET, CH, B, world } = E;
  const clamp = E.clamp || ((x, a = 0, b = 1) => Math.min(b, Math.max(a, x)));
  E.CAM.cutOffset = 0.03;
  // ------------------------------------------------------------------------------------------------ the #22 world (if not built yet)
  if (!(SET.T22 && SET.T22.rooms)) { world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
    for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
    world22(E); }
  const T22 = SET.T22;
  if (!(T22.LM && T22.LM.tapArm)) T22.LM = longMan22GLB(E);
  const LM = T22.LM;
  if (CH.mayor) { const ch = CH.mayor, cap = ch.P.Head.getObjectByName('Nightcap22'); let hat = null; ch.P.Head.traverse(n => { if (n.isMesh && /MeshPartAccessory/.test(n.name)) hat = n; });
    if (cap && hat && !cap.userData.fit3) { ch.g.updateMatrixWorld(true); const vis = hat.visible; const top = new THREE.Box3().setFromObject(hat, true).min.y, band = cap.children.find(n => n.geometry && n.geometry.type === 'TorusGeometry');
      if (band) { const by = band.getWorldPosition(v3()).y, ws = ch.P.Head.getWorldScale(v3()).y || 1; cap.position.y += (top - 0.05 - by) / ws; cap.userData.fit3 = +(top - 0.05 - by).toFixed(3); } hat.visible = vis; } }
  const tn = SET.tn, bd = SET.bd, BO = T22.boards, RMF = T22.rooms.fam, KEYS = T22.keys;
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act3: no word ${w} in line ${i}`); };
  const ST = i => TM[i].start, EN = i => TM[i].end;
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const ramp = (t, t0, d = 0.3) => sm(t0, t0 + Math.max(0.25, d), t);              // every state change eased >= 0.25 s
  const eio = u => (u = clamp(u), u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const lerp = (a, b, k) => a + (b - a) * k;
  const ryTo = (p, X) => Math.atan2(-(X.x - p.x), -(X.z - p.z));
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const mv = (P0, L0, P1, L1, ta, tb) => t => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); return { P: P0.clone().lerp(P1, k), L: L0.clone().lerp(L1, k) }; };
  const around = (X, az, el, d, dy = 0) => { const a = az * PI / 180, e = el * PI / 180; return { P: X.clone().add(v3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d)), L: X.clone().add(v3(0, dy, 0)) }; };
  const arc = (X, az0, az1, el, d0, d1, dy, ta, tb) => t => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); return around(X, lerp(az0, az1, k), el, lerp(d0, d1, k), dy); };
  const DF = { v: 0.12, yaw: 0.3, pitch: 0.06, push: 0.15, mode: 'wander' }, DS = { v: 0.14, yaw: 0.45, pitch: 0.03, push: 0.18, mode: 'wander' },
    DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' }, DT = { v: 0.03, yaw: 0.25, pitch: 0.08, push: 0.15, mode: 'wander' };
  const LN = {}, LOG = {};
  const sp = (tag, at, lens, o = {}) => ({ tag, at, lens, drift: DD, ease: 'out', ...o });
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; (window.ACT3LOG = window.ACT3LOG || []).push(['ACT3', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))].join(' ')); };   // read by dev tools, never printed
  const crash = (at, k = 0.62, o = {}) => B.crashIn(at, k, { lead: -0.02, dur: 0.2, ...o });
  const f3 = p => p.toArray().map(x => +x.toFixed(2));
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const away = id => { if (CH[id]) E.S(id, v3(0, -200, 0), 0, { t: 0 }); };
  const hideCast = (keep = []) => Object.keys(CH).forEach(id => { if (!keep.includes(id)) away(id); });
  const st = (id, p, ry, t, face = 'normal', pose = {}) => { if (!CH[id]) return null; const q = p.clone(); q.y = SET.gy(q.x, q.z); E.S(id, q, ry, { t, face, calm: true, ...pose }); CH[id].setFace(face); SET.groundFeet(id); SET.qaState22(id, 'feet'); return CH[id]; };
  const VX = Array.from({ length: 36 }, (_, k) => 'v' + k).filter(i => CH[i]);
  const NIGHT = { look: 'fnight' }, DAWN = { look: 'fdawn' }, DUSK = { look: 'fdusk' }, BED = { look: 'fbed', room: 'fam' }, FLY = { look: 'fflight' }, FIRE = { look: 'ffire' };
  const PB = T22.MAT.pillowB, PY = T22.MAT.pillowY;
  // ---- the bedroom (room-local SET.bd)
  const floorM = RMF.room.getObjectByName('room22_floor_fam');
  const FWIN = RMF.win;
  const strapKids = (t, o = {}) => { SET.sleepOn22('dan', BO.dan, t, { pillow: PB, face: 'closed', ...(o.dan || {}) }); SET.sleepOn22('mia', BO.mia, t + 0.7, { pillow: PY, face: 'closed', ...(o.mia || {}) }); };
  const strapParents = t => { SET.sleepOn22('mom', BO.mom, t + 0.3, { face: 'closed' }); SET.sleepOn22('dad', BO.dad, t + 1.1, { face: 'closed' }); };
  const straps = (k, on) => { const b = BO[k]; if (b && b.userData.straps) b.userData.straps.forEach(s => s.visible = on); };
  // THE FLOOR as act2 restaged L17-L20 (docs/ACT_NOTES.md, copied from act2.js so the L25 flashback matches the L20 grab): both kids
  // flat on their backs under the window, perpendicular to the window wall, heads toward it; Mia right (+x), Daniel left
  const MIA_P = bd(0.85, 0, -1.15), DAN_P = bd(-0.68, 0, -0.85), HEADDIR = v3(0, 0, -1);
  const lieKids = (t, o = {}) => { straps('dan', false); straps('mia', false);
    SET.floorLie22('mia', MIA_P, HEADDIR, t, { face: o.mia || 'scared', surf: floorM, lookAt: o.miaAt, turn: o.miaTurn ?? 0 });
    if (o.dan !== false) SET.floorLie22('dan', DAN_P, HEADDIR, t + 0.5, { face: o.dan || 'scared', surf: floorM, lookAt: o.danAt, turn: o.danTurn ?? 0 }); };
  const GYB = -4.58;   // the street level outside the bedroom (room-local)
  const walkPast = (t, t0, o = {}) => { LM.root.visible = true; LM.pose(LM.walkPose(t, { from: o.from || bd(-9, GYB, -12), ry: o.ry ?? -PI / 2, t0, steps: o.steps ?? 6, T: 1.6, L: 4.5 })); };
  // ---- the flight hold (rv22grab highHold, measured): Mia's torso centre C in the right hand, Daniel on her left ankle
  const HIGH = { p: tn(-11, 0.02, 16), ry: -0.86 };
  const HOLD = { ringY: 0.2, gap: 0.0, thumbDir: 'down' };
  const highHold = (t, o = {}) => { const base = { p: HIGH.p, ry: HIGH.ry, hip: 0.1, spine: 0.08, head: [0.35, 0.2], legs: { L: tn(-12.4, 0.02, 13.4), R: tn(-9.6, 0.02, 18.6) } };
    LM.root.visible = true; LM.pose(base); const sh = LM.N.ShoulderR.getWorldPosition(v3()); const fw = v3(-Math.sin(HIGH.ry), 0, -Math.cos(HIGH.ry));
    const C = sh.clone().addScaledVector(fw, 8.5).add(v3(0, 8.0 - (o.lower ?? 0), 0)).add(v3(0.25 * Math.sin(t * 1.1), 0.18 * Math.sin(t * 1.7), 0));
    const H = LM.holdArm('R', C, fw, { close: o.close ?? 1, squeeze: o.squeeze ?? 0, ...HOLD });
    LM.pose({ ...base, arms: { R: H, L: { atRel: v3(-2.2, -15.6, 1.2), curl: 0.55 } } }); return { C, n: fw, ry: LM.bodyRy(fw) }; };
  const people = (Hd, t, o = {}) => { SET.grabbed22('mia', Hd.C, Hd.ry, t, { anchor: 'torso', arms: o.arms ?? 'up', heldLeg: o.dan === false ? null : 'L', kick: o.kick ?? 0.15, face: o.miaFace ?? 'fright' });
    if (o.sob) { SET.sobArms22('mia', t, {}); sobCheeks('mia', t); }
    let r = null; if (o.dan !== false) { r = oneHang(t + 0.4, { face: o.danFace ?? 'fright', yaw: o.danYaw ?? 0, headYaw: o.headYaw ?? 0, headUp: o.headUp }); SET.qaAllow22('dan', 'mia', { parts: ['ArmL', 'ArmR', 'LegL', 'LegR'] }); }
    SET.qaState22('mia', 'air'); if (o.dan !== false) SET.qaState22('dan', 'air'); LM.root.userData.qaHeldBy = 'mia'; return r; };
  // hunt3: sobArms22's hands-over-the-face target is out of reach for rigid R6 arms (measured: both hands 0.35 m off, left out at the
  // sides at head height). The reachable sob: both fists up beside her cheeks, in front of the face plane (hand error 6-8 cm, armClash
  // clean), bobbing with the sob (target 0.04 m up / down at 1.7 Hz, like sobArms22's shoulders)
  const sobCheeks = (id, t) => { const ch = CH[id], s = ch.sc / CH.dan.sc; ch.g.updateMatrixWorld(true); const Hb = SET.partBox(id, 'Head'), hq = ch.P.HeadMesh.getWorldQuaternion(new THREE.Quaternion());
    const F = v3(0, 0, -1).applyQuaternion(hq), R = v3(1, 0, 0).applyQuaternion(hq), U = v3(0, 1, 0).applyQuaternion(hq), hd = ext(Hb, F), bob = 0.04 * Math.sin(t * 2 * PI * 1.7);
    const C = Hb.c.clone().addScaledVector(F, hd + 0.25 * s).addScaledVector(U, (0.05 + bob) * s);
    SET.armTo22(id, 'ArmL', C.clone().addScaledVector(R, -0.45 * s), { xs: [1.2, 3.1], zs: [-0.3, 1.4], n: 11 });
    SET.armTo22(id, 'ArmR', C.clone().addScaledVector(R, 0.45 * s), { xs: [1.2, 3.1], zs: [-0.3, 1.4], n: 11 }); ch.g.updateMatrixWorld(true); };
  // Daniel hanging from Mia's left ankle by ONE hand (after "my hands were slipping", L24): his right arm straight up, its end ON the
  // outside of her shin (gap 4 mm, measured along his right axis), the free left arm flailing, the legs kicking, a small pendulum about
  // the grip. He faces the way Mia faces (+ o.yaw), so his face is OPEN to a lens in front of them (the two-hand clamp of ankleHang22
  // faced the leg: every lens saw a shoe or a sleeve over his face, docs/shotlist.md OPEN 1). The head is on the far side of his own arm
  // from the leg: head / torso vs her legs measured clear (sat 0) in the probe (act3 scratchpad hang2).
  const _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const ext = (Bx, d) => Bx.ax.reduce((m, a, i) => m + Math.abs(a.dot(d)) * Bx.h[i], 0);
  const oneHang = (t, o = {}) => { const L = SET.partBox('mia', 'LegL'); let ia = 0; for (let i = 1; i < 3; i++) if (L.h[i] > L.h[ia]) ia = i;
    const ax = L.ax[ia].clone(); if (ax.y > 0) ax.negate(); const len = 2 * L.h[ia], footEnd = L.c.clone().addScaledVector(ax, L.h[ia]);
    const G = footEnd.clone().addScaledVector(ax, -(o.at ?? 0.2) * len);
    const tq = CH.mia.P.Torso.getWorldQuaternion(new THREE.Quaternion()), Fm = v3(0, 0, -1).applyQuaternion(tq).setY(0).normalize();
    const ry = Math.atan2(-Fm.x, -Fm.z) + (o.yaw ?? 0), face = o.face ?? 'fright';
    const ch = E.S('dan', v3(0, 0, 0), ry, { t, face, calm: true }); ch.setFace(face);
    const f = t * 2 * PI * 1.5;
    SET.aim('dan', 'ArmR', PI - 0.04, 0, 0); SET.aim('dan', 'ArmL', 0.5 + 0.25 * Math.sin(f), 0, -0.3 - 0.1 * Math.sin(f * 0.7));
    SET.aim('dan', 'LegL', 0.15 + 0.12 * Math.sin(f), 0, -0.05); SET.aim('dan', 'LegR', 0.05 + 0.12 * Math.sin(f + PI), 0, 0.05);
    ch.P.Head.quaternion.premultiply(_q.setFromEuler(_e.set(o.headUp ?? 0.3, o.headYaw ?? 0, 0))); ch.g.updateMatrixWorld(true);
    const Rr = v3(1, 0, 0).applyAxisAngle(v3(0, 1, 0), ry), Fd = v3(0, 0, -1).applyAxisAngle(v3(0, 1, 0), ry);
    const off = ext(L, Rr) + ext(SET.partBox('dan', 'ArmR'), Rr) + 0.004;
    const tgt = G.clone().addScaledVector(Rr, -off).add(v3(0, 0.12, 0)); ch.g.position.add(tgt.clone().sub(SET.hand('dan', 'ArmR'))); ch.g.updateMatrixWorld(true);
    const sw = 0.06 * Math.sin(t * 2 * PI * 0.5), g = ch.g; _q.setFromAxisAngle(Fd, sw); g.position.sub(tgt).applyQuaternion(_q).add(tgt); g.quaternion.premultiply(_q); g.updateMatrixWorld(true);
    SET.qaState22('dan', 'air'); return { G, Fd, Rr }; };
  // a lens on Daniel's open face: d m in front of him, s * d to his LEFT (the side away from the leg), y up; looking at his head + ly
  const danF = () => { const q = CH.dan.g.getWorldQuaternion(new THREE.Quaternion()), F = v3(0, 0, -1).applyQuaternion(q).setY(0).normalize(); return { F, R: v3().crossVectors(F, v3(0, 1, 0)).normalize() }; };
  const danLens = (d0, d1, s, y, ly, ta, tb, toMia = 0) => t => { const { F, R } = danF(), Dh = head('dan'), Mh = head('mia'), at = d => Dh.clone().addScaledVector(F, d).addScaledVector(R, -s * d).add(v3(0, y, 0));
    const L = Dh.clone().lerp(Mh, toMia).add(v3(0, ly, 0)); return mv(at(d0), L, at(d1), L, ta, tb)(t); };
  let CUR = null;
  const frame = Hd => { const F = Hd.n.clone().setY(0).normalize(), R = v3().crossVectors(F, v3(0, 1, 0)).normalize(); return { F, R }; };
  const danSide = (sg, d0, d1, ta, tb) => t => { const { F, R } = frame(CUR), Dh = head('dan'), at = d => Dh.clone().addScaledVector(R, 0.85 * d * sg).addScaledVector(F, d).add(v3(0, 0.4, 0));
    return mv(at(d0), Dh.clone().lerp(CUR.C, 0.35), at(d1), Dh.clone().lerp(CUR.C, 0.35), ta, tb)(t); };
  const atC = (f, r, u, l = [0, 0, 0]) => () => { const { F, R } = frame(CUR); return { P: CUR.C.clone().addScaledVector(F, f).addScaledVector(R, r).add(v3(0, u, 0)), L: CUR.C.clone().addScaledVector(F, l[0]).addScaledVector(R, l[1]).add(v3(0, l[2], 0)) }; };
  const atCmv = (a, b, ta, tb) => (A, t) => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); const Aq = atC(...a)(), Bq = atC(...b)(); return { P: Aq.P.lerp(Bq.P, k), L: Aq.L.lerp(Bq.L, k) }; };
  // ---- the bedroom grab (act2's L20 crouch + hold, copied: the flashback replays the hold closing on Mia, Daniel untouched beside her)
  const crouchBase = (hd) => { const feet = { L: v3(3.4, 0, -1.6), R: v3(-3.4, 0, -1.6) };
    const handL = { at: hd.clone().add(v3(3.6, 0, -1.5)).setY(bd(0, GYB + 0.35, 0).y), pole: v3(1, 1, 0), hand: { f: v3(0.83, 0, 0.55).normalize(), n: v3(0, -1, 0) }, fingers: [[0.04, 0.02, 0.02], [0.04, 0.02, 0.02], [0.04, 0.02, 0.02], [0.04, 0.02, 0.02]], spread: 0.5, thumb: -0.25 };
    const r = LM.poseHeadAt({ p: hd.clone().setY(bd(0, GYB, 0).y).add(v3(0, 0, -7)), ry: PI, hip: 1.25, spine: 0.6, neck: 0.3, kneeOut: 0.85, head: [0.25, -0.3], arms: { L: handL } }, hd, feet);
    return { ...r.o, legs: { L: r.o.p.clone().add(feet.L), R: r.o.p.clone().add(feet.R) } }; };
  const GRABHEAD = () => bd(1.55, 4.4, -15.6);
  // hunt3: the flashback replays act2's L20 'fingers' reach (the long open fingers sliding in over Mia, LM.reachPose on the crouch, depth
  // 1.5) instead of the closing hold (a closed black mitten at the sill: the fingers did not read)
  const bedReach = (t, u) => { LM.root.visible = true; const base = crouchBase(GRABHEAD());
    LM.pose(LM.reachPose({ base, side: 'R', win: { c: FWIN.c.clone(), n: FWIN.out.clone(), w: FWIN.w, h: FWIN.h }, depth: 1.5 }, u)); };
  const rimK = k => { if (LM.mat && LM.mat.userData.sh) LM.mat.userData.sh.uniforms.uRimK.value = k; };
  const bedHold = (t, up, yOff = 0) => { const C = MIA_P.clone().add(v3(0, 0.95 + yOff, -0.12)), n = v3(1, 0, 0);
    LM.root.visible = true; const base = crouchBase(GRABHEAD());
    const H = LM.holdArm('R', C, n, { close: lerp(0.15, 1, up), ...HOLD }); LM.pose({ ...base, arms: { R: { ...H, pole: v3(0, -1, 0) }, L: base.arms.L } });
    SET.mix22(['mia'], up, () => SET.floorLie22('mia', MIA_P, HEADDIR, t, { face: 'fright', surf: floorM }),
      () => SET.grabbed22('mia', C, LM.bodyRy(n), t, { anchor: 'torso', arms: 'up', kick: 0, face: 'fright' }));
    CH.mia.setFace('fright'); SET.qaState22('mia', up > 0.02 ? 'air' : 'lie', up > 0.02 ? null : floorM); if (up > 0) LM.root.userData.qaHeldBy = 'mia';
    return C; };
  // ---- the awning (measured plane) + the low hold over the bakery + the release
  let AW = null;
  const awning = () => { if (AW) return AW; const A = T22.awning, ms = T22.awningMesh ? [T22.awningMesh] : []; const c = (SET.MAP.Awning22 || A.getCenter(v3())).clone();
    const pl = ms.length ? SET.planeAt22(ms, c.x, c.z, 0.3, A.max.y + 2) : null; AW = { P: pl ? pl.P : v3(c.x, A.max.y, c.z), N: pl ? pl.N : v3(0, 1, 0), box: A }; chk('awn', 'P', f3(AW.P), 'N', f3(AW.N)); return AW; };
  const lowHold = (t, open) => { const A = awning(), N2 = v3(1, 0, 0).applyAxisAngle(v3(0, 1, 0), 0.5).normalize(), ry = LM.bodyRy(N2);
    const C = A.P.clone().add(v3(0.1, 9.0, 0.2)); const H = LM.holdArm('R', C, N2, { close: 1 - open, ...HOLD });
    const base = { p: A.P.clone().add(v3(-11.5, 0, 5.2)).setY(SET.MAP.Town22.y + 0.02), ry, drop: -0.4, hip: 0.18, spine: 0.12, head: [0.45, 0], legs: { L: A.P.clone().add(v3(-12.4, 0, 3.4)).setY(SET.MAP.Town22.y + 0.02), R: A.P.clone().add(v3(-10.6, 0, 7.0)).setY(SET.MAP.Town22.y + 0.02) } };
    LM.root.visible = true; LM.pose({ ...base, arms: { R: H, L: { atRel: v3(-2.0, -15.5, 1.5), curl: 0.6 } } }); return { C, n: N2, ry }; };
  const release = (t, t0) => { const s = 1.8 + (t - t0); const open = sm(1.8, 2.15, s); CUR = lowHold(t, open); people(CUR, t, { arms: 'up', kick: 0.6 });
    const dy = LM.fallY(s, 1.93); for (const id of ['mia', 'dan']) { CH[id].g.position.y -= dy; CH[id].g.updateMatrixWorld(true); } if (open > 0.5) LM.root.userData.qaHeldBy = null; return open; };
  // ---- the beds (ending): mattress tops measured by raycast on world22's LIB beds, once on the first ready frame
  let BEDS = null;
  const BEDS_K = 0.8;   // the LIB beds are 2.36 m wide doubles: 0.8 of the WIDTH (length + height kept: at 0.8 overall Daniel's feet pressed into the footboard and bedLie22 lifted him 9-11 cm, qa22 float) puts the two heads ~2.3 m apart for the two-shots
  const beds = () => { if (BEDS) return BEDS; if (!window.READY) return []; BEDS = []; SET.bedroom22({ end: 1 }); bedsHome(); RMF.room.updateWorldMatrix(true, true); const BB0 = BEDOBJ.map(o => new THREE.Box3().setFromObject(o)); bedsSet(); RMF.room.updateWorldMatrix(true, true); for (const [o, k] of [[RMF.bedD, 'dan'], [RMF.bedM, 'mia']]) { if (!o) continue;
      o.updateWorldMatrix(true, true); const bb = new THREE.Box3().setFromObject(o); const c = bb.getCenter(v3()), sz = bb.getSize(v3()); const long = sz.z > sz.x ? 'z' : 'x';
      const rc = new THREE.Raycaster(); const hAt = p => { rc.set(p.clone().setY(bb.max.y + 1), v3(0, -1, 0)); const h = rc.intersectObject(o, true)[0]; return h ? h.point.y : bb.min.y; };
      const ax = long === 'z' ? v3(0, 0, 1) : v3(1, 0, 0), L = long === 'z' ? sz.z : sz.x, Wd = long === 'z' ? sz.x : sz.z;
      const yA = hAt(c.clone().addScaledVector(ax, L * 0.47)), yB = hAt(c.clone().addScaledVector(ax, -L * 0.47)), top = hAt(c);
      const dir = yA > yB ? ax.clone() : ax.clone().negate();
      const off = c.distanceTo(RMF.at(0, 0, 0)) > 50 ? RMF.at(0, 0, 0) : v3();
      // staging: the two beds moved in, side by side under the window where the two boards were (0.5 m apart), so the two kids
      // read in ONE frame (at the world's +-2.25 m by the side walls their faces were 5 % of the frame in any two-shot)
      const cx = RMF.at(0, 0, 0).x + (k === 'dan' ? -1 : 1) * (Wd / 2 + 0.05), dx = cx - c.x, dz = BB0[BEDOBJ.indexOf(o)].min.z - bb.min.z + 0.18;   // dz: the headboard back on the wall after the scale; hunt3 + 0.18: the window sill (room22_sill, 0.30 m deep, y 1.45-1.51) ran THROUGH both headboards (0.156 m into them): 2.4 cm clear now
      BEDS.push({ k, obj: off.lengthSq() > 0 ? null : o, dx, dz, p: c.clone().add(off).setY(top).add(v3(dx, 0, dz)), dir, len: L * 0.86, w: Wd * 0.86, pillowY: Math.max(0.05, hAt(c.clone().addScaledVector(dir, L * 0.36)) - top) }); chk('bed' + k, 'top', +top.toFixed(3), 'dir', f3(dir), 'dx', +dx.toFixed(2), 'dz', +dz.toFixed(2), 'w', +Wd.toFixed(2)); }
    SET.bedroom22({}); bedsHome(); return BEDS; };
  const BEDOBJ = [RMF.bedD, RMF.bedM].filter(Boolean); BEDOBJ.forEach(o => { o.userData.home3 = o.position.clone(); o.userData.homeS3 = o.scale.clone(); });
  const PILLOWS = []; BEDOBJ.forEach(o => o.traverse(n => { if (/^Pillow/.test(n.name) && !PILLOWS.includes(n)) { n.userData.homeS3 = n.scale.clone(); PILLOWS.push(n); } }));
  const SHEETS = []; BEDOBJ.forEach(o => o.traverse(n => { if (n.isMesh && n.material && /Sheet/.test(n.material.name)) { n.userData.vis3 = n.visible; SHEETS.push(n); } }));
  const PILLOW_K = 0.5;   // the LIB pillow is tall for a rigid R6 head: at full height bedLie22 lifted Daniel's body 9 cm off the mattress (qa22 float)
  const bedsHome = () => { BEDOBJ.forEach(o => { o.position.copy(o.userData.home3); o.scale.copy(o.userData.homeS3); }); PILLOWS.forEach(n => n.scale.copy(n.userData.homeS3)); SHEETS.forEach(n => n.visible = n.userData.vis3); };
  const bedsSet = () => { BEDOBJ.forEach(o => { o.scale.copy(o.userData.homeS3); o.scale.x *= BEDS_K; }); PILLOWS.forEach(n => { n.scale.copy(n.userData.homeS3); n.scale.y *= PILLOW_K; }); SHEETS.forEach(n => n.visible = false); };
  const BARE = RMF.room.getObjectByName('room22_bare');
  const inBeds = (t, faces = ['whisper', 'whisper']) => { SET.bedroom22({ end: 1 }); if (BARE) BARE.visible = false; const bs = beds(); bedsSet(); bs.forEach(b => { if (b.obj) { const par = b.obj.parent; par.updateMatrixWorld(true); const w = b.obj.getWorldPosition(v3()).add(v3(b.dx, 0, b.dz)); b.obj.position.copy(par.worldToLocal(w)); b.obj.updateMatrixWorld(true); } });
    bs.forEach(b => { SET.bedLie22(b.k, b, t + (b.k === 'mia' ? 0.6 : 0), { face: b.k === 'mia' ? faces[1] : faces[0], turn: b.k === 'mia' ? 0.45 : -0.45 }); SET.blanket22(b.k, [b.k], b, { color: b.k === 'mia' ? 0xe0b840 : 0x5a7ac8 }); { const bl = E.world.getObjectByName('blanket22_' + b.k); if (bl) { bl.position.y += 0.04; bl.updateMatrixWorld(true); } } /* 4 cm of loft: Mia's shoe corners poked through the draped quilt (9 cm sample grid) */ SET.qaState22(b.k, 'lie'); }); return bs; };
  // ---- the recap props (L27): the green bread at the porch (L7), the CLEAR YOUR DESK box at the friend's window (L14)
  const holdBread = (grip, on = 1) => { const br = T22.bread; if (!br) return; br.visible = on > 0.5; if (!br.visible) return; br.position.copy(grip.p); br.quaternion.copy(grip.q); br.translateY(-0.12); SET.flies22(br, E.T || 0); };
  const porch = () => { const Wn = SET.win22(KEYS.family, 'L'); const g = Wn.win.clone(); g.y = SET.gy(g.x, g.z); return { Wn, base: g, out: Wn.out.clone().setY(0).normalize(), rt: Wn.right.clone().setY(0).normalize() }; };
  const porchPos = () => { const P = porch(); const pb = P.base.clone().addScaledVector(P.out, 4.2).addScaledVector(P.rt, 1.75), pd = P.base.clone().addScaledVector(P.out, 4.2).addScaledVector(P.rt, -0.55); return { P, pb, pd }; };   // as act1's L7
  const breadStage = t => { hideCast(['baker', 'dad']); const { P, pb, pd } = porchPos();
    const r = SET.waveLoaf22('baker', pb, ryTo(pb, pd.clone().addScaledVector(P.out, 2.4)), t, {}); holdBread(r.grip, 1);
    st('dad', pd, ryTo(pd, pb.clone().addScaledVector(P.out, 2.4)), t, 'worried'); };
  const breadLens = (t0, t1) => t => { const b = T22.bread.getWorldPosition(v3()); const P = porch(); const Lb = head('dad').lerp(head('baker'), 0.6).add(v3(0, -0.45, 0)).lerp(b, 0.4); return mv(b.clone().addScaledVector(P.out, 3.5).addScaledVector(P.rt, 0.7).add(v3(0, -0.15, 0)), Lb, b.clone().addScaledVector(P.out, 3.15).addScaledVector(P.rt, 0.65).add(v3(0, -0.15, 0)), Lb, t0, t1)(t); };
  const friend = t => { const k = KEYS.friend, Wn = SET.win22(k, 'L'); SET.winState22(k, 'L', { lit: 1, open: 1 });
    const sill = Wn.win.clone().addScaledVector(Wn.up, -Wn.h / 2).addScaledVector(Wn.out, 0.02);
    const r = SET.leanOut22('groom', { p: sill, n: Wn.out.clone() }, t, { floorY: Wn.floorY, winHalf: Wn.w / 2, wallOff: 0.06, face: 'grin' }); SET.thumbsUp22 && SET.thumbsUp22('groom', 'ArmR');
    const bx = T22.deskbox; if (bx) { bx.visible = true; if (r && r.box) bx.position.copy(r.box.p); else bx.position.copy(sill).addScaledVector(Wn.right, -0.45); bx.quaternion.copy(T22.H[k].obj.quaternion); }
    return Wn; };
  // QA r1: 2.4 m out put the porch-roof gutter across the bottom of the frame
  const boxLens = (t0, t1) => t => { const b = T22.deskbox.getWorldPosition(v3()).add(v3(0, 0.25, 0)); const Wn = SET.win22(KEYS.friend, 'L'); return mv(b.clone().addScaledVector(Wn.out, 2.0).addScaledVector(Wn.right, 0.55).add(v3(0, -0.4, 0)), b, b.clone().addScaledVector(Wn.out, 1.7).addScaledVector(Wn.right, 0.45).add(v3(0, -0.33, 0)), b.clone().add(v3(0, 0.1, 0)), t0, t1)(t); };

  // ================================================================================================ ACT 3 (lines 25-36)
  // L25 "I was on the floor too.": FLASHBACK insert: the bedroom floor, the fingers coming down past Daniel to Mia (the L20 reach),
  // Daniel flat and untouched in the foreground; "He didn't even look at me.": back in the air, Daniel's face (realise), dangling.
  LN[25] = { lookOf: tag => (tag === 'flash' ? BED : FLY), stage: (t, tag) => { hideCast(['dan', 'mia', ...(tag === 'flash' ? ['mom', 'dad'] : [])]);
    // the open hand comes down over Mia (0.75 -> 0.12 m above the hold point, eased over the insert); Daniel flat beside her, untouched
    if (tag === 'flash') { SET.useRoom22('fam'); strapParents(t); SET.bedroom22({ glass: 0, shaft: 0.6 }); lieKids(t, { mia: 'fright', dan: 'scared', danAt: FWIN.c.clone(), miaAt: FWIN.c.clone() }); bedReach(t, lerp(0.45, 1, eio((t - ST(25)) / (W(25, 'he') - ST(25))))); rimK(1.2); }
    else { CUR = highHold(t); people(CUR, t, { danFace: 'realise', danYaw: 0 }); }
    return {}; }, subs: [
    // high from the kids' feet (faces upright): both flat on the floor, Daniel's face open in the foreground, the black fingers in the window
    sp('flash', 0, (A, t) => mv(bd(-0.3, 2.6, 1.4), bd(0.1, 1.2, -1.5), bd(-0.25, 2.45, 1.1), bd(0.15, 1.25, -1.5), ST(25), W(25, 'he'))(t), { drift: DT, wide: 30 }),
    sp('face', 'he', (A, t) => danLens(3.8, 3.4, 0.12, -0.1, 0.1, W(25, 'he'), ST(26), 0.3)(t), { drift: DD, wide: 40, fov: 75, exp: 1.3 }),
  ] };
  // L26 "Far below, the moon lit the stone.": past Daniel's shoulder straight down at the square (the stone tiny, lit); "One crooked
  // word glowed white. DOWN.": the long-lens look straight down on the stone, the glow ramping from 'glowed' (0.5 s), crash on 'down'.
  LN[26] = { ...FLY, stage: (t, tag) => { hideCast(tag === 'below' ? ['dan', 'mia'] : []); if (tag === 'below') { CUR = highHold(t); people(CUR, t, { danFace: 'realise' }); }
    SET.stone22({ paint: 1, glow: tag === 'down' ? sm(W(26, 'glowed'), W(26, 'glowed') + 0.5, t) : 0.15, spot: 1 }); return {}; }, subs: [
    sp('below', 0, (A, t) => { const D = head('dan'); const S0 = SET.MAP.Stone22.clone(); const dir = S0.clone().sub(D).normalize(); return mv(D.clone().addScaledVector(dir, -2.6).add(v3(0.6, 1.4, 0)), D.clone().lerp(S0, 0.2), D.clone().addScaledVector(dir, -2.2).add(v3(0.5, 1.2, 0)), D.clone().lerp(S0, 0.35), ST(26), W(26, 'one'))(t); }, { drift: DF, wide: 60, exp: 0.7, fov: 88 }),   // verify: fov 88 (at 85 Mia's head grazed the right edge 93.9-94.1 s)
    // fix list (sets): the stone read tiny while DOWN glowed: the same look-down angle (~22 deg off vertical) from 15.5 -> 12.2 m up, aimed at the
    // carving, the push landing ON 'white' (the stone face ~55 % of the frame width while it glows), then the crash on 'down' (DOWN fills the width)
    sp('down', 'one', (A, t) => mv(tn(0.4, 15.5, 0.5), tn(0, 1.0, -5.5), tn(0.3, 12.2, -0.6), tn(0, 1.6, -5.5), W(26, 'one'), W(26, 'white'))(t), { drift: DF, wide: 60, fov: 50, exp: 0.38, beats: [crash([26, 'down'], 0.72)] }),
  ] };
  // L27 THE REVEAL: hard flash cuts on each phrase: the green bread (the L7 lens), the CLEAR YOUR DESK box (L14), Mia shaking on her
  // board (L10), Mia's "I'm... fine" face (L23); "They weren't lying down.": Daniel's face in the air, snap zoom on the second 'lying'.
  LN[27] = { lookOf: tag => (tag === 'bread' ? DUSK : tag === 'box' ? NIGHT : tag === 'shake' ? BED : FLY), stage: (t, tag) => {
    if (tag === 'bread') breadStage(t);
    else if (tag === 'box') { hideCast(['groom']); friend(t); }
    else if (tag === 'shake') { hideCast(['dan', 'mia']); SET.useRoom22('fam'); strapKids(t, { mia: { awake: true, face: 'fake', rattle: 1, tremble: 1, lookAt: bd(-1.2, 1.9, -1.5) }, dan: { awake: true, face: 'scared', lookAt: bd(1.6, 1.4, -2.4) } }); }
    else { hideCast(['dan', 'mia']); CUR = highHold(t); people(CUR, t, { miaFace: tag === 'fine' ? 'fake' : 'fright', danFace: 'realise', danYaw: 0 }); chk('air', 'C', f3(CUR.C), 'Dh', f3(head('dan')), 'Mh', f3(head('mia'))); }
    return {}; }, subs: [
    sp('bread', 'fresh', (A, t) => breadLens(W(27, 'fresh') - 0.4, W(27, 'big') + 1.6)(t), { drift: DT, wide: 12 }),
    sp('box', 'big', (A, t) => boxLens(W(27, 'big') - 0.4, W(27, "i'm") + 1.6)(t), { drift: DT, wide: 20 }),
    sp('shake', "i'm", (A, t) => mv(bd(1.0, 1.5, -0.6), bd(1.6, 1.3, -2.7), bd(1.2, 1.5, -0.9), bd(1.6, 1.3, -2.7), W(27, "i'm"), W(27, "i'm", 1))(t), { drift: DT, wide: 12, fov: 75 }),
    sp('fine', "i'm#1", atCmv([1.75, 0.35, 0.55, [0, 0, 0.5]], [1.6, 0.32, 0.55, [0, 0, 0.5]], W(27, "i'm", 1), W(27, 'they')), { drift: DT, wide: 40, fov: 60 }),   // verify: fov 75 -> 60 (a sliver of Daniel's head sat in the bottom-right corner 99.6-100.4 s)
    sp('real', 'they', (A, t) => danLens(2.15, 1.9, -0.3, 0, -0.2, W(27, 'they'), ST(28))(t), { drift: DT, wide: 40, fov: 75, exp: 1.3, beats: [crash([27, 'lying#1'], 0.87)] }),   // verify: s 0.25 -> -0.3, y -0.5 -> 0 (Mia's face sat cut in the top-left corner 100.5-105.3 s, L27 + L28)
  ] };
  // L28 "MIA! TELL THE TRUTH!": low past Daniel up to Mia + the fingers, his face scared + honest, crash on 'truth'; "I'M SCARED TOO!".
  LN[28] = { ...FLY, stage: (t) => { hideCast(['dan', 'mia']); CUR = highHold(t); people(CUR, t, { danFace: 'honest', miaFace: 'fright', danYaw: 0 }); return {}; }, subs: [
    sp('scream', 0, (A, t) => danLens(2.2, 1.95, -0.3, -0.15, -0.4, ST(28), W(28, "i'm"))(t), { drift: DD, wide: 40, fov: 75, exp: 1.3, beats: [crash([28, 'truth'], 0.85)] }),   // verify: 2.5/2.2 -> 2.2/1.95, s -0.3, y -0.15, ly -0.4 (same fix)
    // Daniel's face at ~40 % (above the caption band), Mia's ~20 % above him
    sp('too', "i'm", (A, t) => { const { F, R } = danF(), Dh = head('dan'), Mh = head('mia'), L = Dh.clone().lerp(Mh.clone().setY(Dh.y), 0.3).add(v3(0, -0.45, 0)); const at = d => Dh.clone().addScaledVector(F, d).addScaledVector(R, -0.3 * d).add(v3(0, -0.75, 0));
      return mv(at(3.0), L, at(2.7), L, W(28, "i'm"), ST(29))(t); }, { drift: DD, wide: 40, fov: 80, exp: 1.25 }),
  ] };
  // L29 "She sobbed, 'I'M SCARED!'": Mia ugly-crying in the hand, both hands up in front of her face (sobArms22).
  LN[29] = { ...FLY, stage: (t) => { hideCast(['dan', 'mia']); CUR = highHold(t); people(CUR, t, { arms: 'limp', sob: true }); return {}; }, subs: [
    sp('sob', 0, (A, t) => { const { F, R } = frame(CUR), d = F.clone().multiplyScalar(3.3).addScaledVector(R, 0.6).normalize(), r = v3().crossVectors(d, v3(0, 1, 0)).normalize(); const Mh = head('mia'), L = Mh.clone().lerp(head('dan'), 0.18).add(v3(0, -0.3, 0));   // Mia's face ~40 % high, Daniel's head right of the caption (caption band ~62-68 %)
      return mv(Mh.clone().addScaledVector(d, 3.4).addScaledVector(r, 0.75).add(v3(0, 0.4, 0)), L, Mh.clone().addScaledVector(d, 3.25).addScaledVector(r, 0.75).add(v3(0, 0.4, 0)), L, ST(29), ST(30))(t); }, { drift: DD, wide: 40, fov: 60 }),
  ] };
  // L30 "The fingers opened.": over the bakery, the fingers open (0.35 s from 'opened'), crash-in; "We dropped. I hugged her all the
  // way down": the mid-air hug (fallHug22), the awning below; "onto the bakery awning": ON the canvas (lieOn22 on the measured plane,
  // BOING dent + bounce22 from 'awning').
  // THE LANDING (after 'onto'): both flat, side by side, dropping the last 1.1 m (accelerating) onto the canvas, contact ON 'awning';
  // the canvas dents and springs back WITH them for 0.36 s (each kid ON the dented surface: measured by a ray onto the awning mesh
  // every frame), then two decaying BOING hops in the air ('air' declared), then lying still ON the canvas.
  // the hug falling (accelerating) from 6.5 m to 2.4 m above the canvas between 'i' and 'onto'
  // hunt3: cast22 fallHug22 with the hug arms 0.9 m apart (cast12 HUG.lift blat 0.6 put both of Daniel's arms 3.6 cm into his own torso
  // every frame: qa22 autofix info; blat 0.9 measured clear (limbClash22 tol 0, no clash with Mia)). Same tumble / roll as fallHug22.
  const fallHugA = (a, b, C, ry, t) => { SET.hug(a, b, v3(0, -500, 0), ry, t, { lift: 0.35, bf: 'fright', sf: 'fright', q: { blat: 0.9 } });
    const M = CH[a].P.Torso.getWorldPosition(v3()).add(CH[b].P.Torso.getWorldPosition(v3())).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromAxisAngle(v3(Math.cos(ry), 0, -Math.sin(ry)), 0.25 * Math.sin(t * 1.3)).multiply(new THREE.Quaternion().setFromAxisAngle(v3(-Math.sin(ry), 0, -Math.cos(ry)), 0.12 * Math.sin(t * 0.9 + 1)));
    for (const id of [a, b]) { const g = CH[id].g; g.position.add(C.clone().sub(M)); g.updateMatrixWorld(true); g.position.sub(C).applyQuaternion(q).add(C); g.quaternion.premultiply(q); g.updateMatrixWorld(true); } };
  const hugK = t => Math.pow(clamp((t - W(30, 'i')) / (W(30, 'onto') - W(30, 'i'))), 1.6), hugC = t => awning().P.clone().add(v3(-0.3, lerp(6.5, 2.4, hugK(t)), 0));
  // hunt3: side by side ALONG the awning (it is 5.1 m along the facade, 2.7 m deep), heads up-slope toward the wall; they were in one line
  // along the facade, Daniel's face against Mia's shoes. Spacing 1.6 m (R6 widths 1.56 / 1.26 m with the arms down)
  const LANDK = [['dan', 0.8, 'huge', -0.3, 0], ['mia', -0.8, 'fright', 0.3, 0.4]];
  // settle a lying body onto a curved surface: every part's 8 corners raycast straight down onto ms (as the qa22 probe measures), the
  // body moved down / up so its lowest gap is +5 mm (the rigid R6 body rests on the dent's highest points under it)
  const _rc = new THREE.Raycaster();
  const settle = (id, ms) => { const ch = CH[id]; ch.g.updateMatrixWorld(true); let g = Infinity;
    for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) { const m = k === 'Head' ? ch.P.HeadMesh : ch.P[k].children.find(n => n.isMesh); if (!m) continue; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox;
      for (let q = 0; q < 8; q++) { const c = m.localToWorld(v3(q & 1 ? bb.max.x : bb.min.x, q & 2 ? bb.max.y : bb.min.y, q & 4 ? bb.max.z : bb.min.z)); _rc.set(v3(c.x, c.y + 0.35, c.z), v3(0, -1, 0)); _rc.far = 4; const h = _rc.intersectObjects(ms, true)[0]; if (h) g = Math.min(g, c.y - h.point.y); } }
    if (isFinite(g)) { ch.g.position.y -= g - 0.005; ch.g.updateMatrixWorld(true); } return g; };
  const land = t => { const A = awning(), d = A.N.clone().setY(0).negate().normalize(), sd = v3().crossVectors(v3(0, 1, 0), d).normalize(), t0 = W(30, 'onto'), ta = W(30, 'awning'), s = t - ta;   // d: up-slope = toward the wall
    const dent = s < 0 ? 0 : s < 0.36 ? 0.8 * Math.sin(PI * s / 0.36) : s < 0.66 ? -0.12 * Math.sin(PI * (s - 0.36) / 0.3) : 0;
    SET.awning22(dent);
    const lift = s < 0 ? 1.1 * (1 - Math.pow(clamp((t - t0) / Math.max(0.1, ta - t0)), 2)) : s < 0.36 ? 0 : SET.bounce22(s - 0.36, 0.3);
    const ms = T22.awningMesh ? [T22.awningMesh] : [];
    // the support under each body = the HIGHEST canvas point under it (head .. feet x both sides): on the dent's rim, never sunk in it
    for (const [id, dz, face, turn, dt] of LANDK) { const q = A.P.clone().addScaledVector(sd, dz); let P = q.clone().addScaledVector(A.N, 0), best = -1e9;
      if (ms.length) for (const a of [-0.85, -0.45, 0, 0.45, 0.85]) for (const b of [-0.35, 0, 0.35]) { const X = q.clone().addScaledVector(d, a).addScaledVector(sd, b); const pl = SET.planeAt22(ms, X.x, X.z, 0.1, A.box.max.y + 2); if (pl) { const h = pl.P.clone().sub(q).dot(A.N); if (h > best) { best = h; P = q.clone().addScaledVector(A.N, h); } } }
      SET.lieOn22(id, P, A.N, d, t + dt, { face: s > -0.05 ? face : 'fright', turn, lift }); if (lift <= 0.02 && ms.length) settle(id, ms); SET.qaState22(id, lift > 0.02 ? 'air' : 'lie', lift > 0.02 ? null : (ms[0] || null)); } };
  LN[30] = { ...NIGHT, stage: (t, tag) => { hideCast(['dan', 'mia']);
    if (tag === 'open') release(t, W(30, 'opened'));
    else if (tag === 'hug') { fallHugA('dan', 'mia', hugC(t), PI / 2, t); SET.qaState22('dan', 'air'); SET.qaState22('mia', 'air'); SET.qaAllow22('dan', 'mia', { tol: 0.04 }); }
    else land(t);
    return {}; }, subs: [
    sp('open', 0, (A, t) => { const { F, R } = frame(CUR); return mv(CUR.C.clone().addScaledVector(F, 6.5).addScaledVector(R, -3.5).add(v3(0, -2.5, 0)), CUR.C.clone().add(v3(0, -1.2, 0)), CUR.C.clone().addScaledVector(F, 6.0).addScaledVector(R, -3.2).add(v3(0, -2.8, 0)), CUR.C.clone().add(v3(0, -2.0, 0)), ST(30), W(30, 'i'))(t); }, { drift: DD, wide: 50, exp: 1.12, beats: [crash([30, 'opened'], 0.62)] }),
    // the hug falls past the lens (the lens rides down with it, 1.4 m less), the striped awning coming up at the bottom of the frame
    sp('hug', 'i', (A, t) => { const k = hugK(t), C = hugC(t); return { P: C.clone().add(v3(-2.3, lerp(0.5, -0.2, k), -2.7)), L: C.clone().add(v3(0, lerp(-0.3, -0.55, k), 0)) }; }, { drift: DD, wide: 40 }),
    // high from the kids' feet end (+z, faces upright): both lying ON the canvas, the BOING
    sp('land', 'onto', (A, t) => { const Aw = awning(), d = Aw.N.clone().setY(0).negate().normalize(), sd = v3().crossVectors(v3(0, 1, 0), d).normalize(), L = Aw.P.clone().addScaledVector(d, 0.45).addScaledVector(sd, 0.12).add(v3(0, 0.15, 0)); return mv(Aw.P.clone().addScaledVector(d, -3.6).addScaledVector(sd, 0.12).add(v3(0, 2.7, 0)), L, Aw.P.clone().addScaledVector(d, -3.5).addScaledVector(sd, 0.12).add(v3(0, 2.65, 0)), L, W(30, 'onto'), ST(31))(t); }, { drift: DD, wide: 40 }),
  ] };
  // L31 "Before sunrise, I scratched the stone.": pre-dawn, Daniel on the plinth scraping the DOWN with his thumbnail (scratch22), the
  // paint flaking 1 -> 0.2 eased over 'scratched' -> 'underneath'; "Underneath: AT NIGHT, IF YOU LIE.": pull back to the whole carving.
  const scratchAt = () => { const dn = T22.stoneParts.down; dn.updateMatrixWorld(true); const N = v3(0, 0, 1).applyQuaternion(dn.getWorldQuaternion(new THREE.Quaternion())).normalize(); return { p: dn.localToWorld(v3(0.55, -0.3, 0)).addScaledVector(N, -0.012), n: N }; };
  LN[31] = { ...DAWN, stage: (t, tag) => { hideCast(['dan']); const paint = lerp(1, 0.2, sm(W(31, 'scratched'), W(31, 'underneath'), t)); SET.stone22({ paint });
    if (tag === 'scratch') SET.scratch22('dan', scratchAt(), t, { gy: SET.gyOn22([T22.stone]), scrape: 1 });
    else { const p = tn(1.9, 0, -4.0), gy = SET.gyOn22([T22.stone]); p.y = gy(p.x, p.z); E.S('dan', p, ryTo(p, tn(0, 0, -5.6)) + 0.35, { t, face: 'realise', calm: true }); CH.dan.setFace('realise'); SET.groundFeet('dan', () => gy(p.x, p.z)); SET.qaState22('dan', 'feet'); }
    return {}; }, subs: [
    sp('scratch', 0, (A, t) => { const S0 = scratchAt(); const c = S0.p.clone().addScaledVector(S0.n, 0.2); return mv(c.clone().addScaledVector(S0.n, 2.4).add(v3(2.6, 0.2, 0)), c.clone().add(v3(0.2, -0.3, 0)), c.clone().addScaledVector(S0.n, 2.1).add(v3(2.2, 0.2, 0)), c.clone().add(v3(0.2, -0.25, 0)), ST(31), W(31, 'underneath'))(t); }, { drift: DD, wide: 30 }),
    sp('under', 'underneath', (A, t) => mv(tn(1.0, 1.55, -0.8), tn(0.9, 2.3, -6), tn(1.2, 1.6, 0.2), tn(1.0, 2.35, -6), W(31, 'underneath'), ST(32))(t), { drift: DS, wide: 30 }),   // hunt3: lower (1.55 m), Daniel's head above the caption band
  ] };
  // L32 "The Mayor yawned, 'Never seen that paint.'": the Mayor in his nightcap by the stone, yawning, waving it off; "Tap. A black
  // finger, on his shoulder.": the one-finger tap from the dark, the tip ON his shoulder top at zero speed ('tap' + 0.05), he freezes.
  let TIPR = 0.05; { LM.root.visible = true; const sg = LM.fingerSegs('R'); if (sg && sg.length) TIPR = Math.max(0.02, Math.min(0.15, sg[0].r || 0.05)); LM.reset(); LM.root.visible = false; }
  const MP = () => tn(2.6, 0.02, -2.6), DP = () => tn(-0.9, 0, -0.2);
  // hunt3: o.back (L33): with both hands up (confess22) the raised left arm covers the shoulder top: the tip went 10-12 cm INTO his arm
  // (hidden from qa22: qaHeldBy excuses the Mayor's arms). In L33 the tip rests on the BACK of his shoulder (torso top-back edge, nrm
  // tilted back), clear of the raised arm (measured with the finger-capsule probe, act3 hunt scratchpad fingerprobe.js)
  const tapMayor = (t, tT, o = {}) => { const TB = SET.partBox('mayor', 'Torso'), up = v3(0, 1, 0); const top = TB.c.clone().addScaledVector(up, ext(TB, up) + 0.012);
    const Rq = v3(1, 0, 0).applyQuaternion(CH.mayor.P.Torso.getWorldQuaternion(new THREE.Quaternion())).setY(0).normalize(), side = ext(TB, Rq) * 0.62;
    const lmP = tn(9, 0, -15), sg = top.clone().addScaledVector(Rq, side).distanceTo(lmP) < top.clone().addScaledVector(Rq, -side).distanceTo(lmP) ? 1 : -1;   // the shoulder nearer the giant
    const out = Rq.clone().multiplyScalar(sg), Bk = v3(0, 0, 1).applyQuaternion(CH.mayor.P.Torso.getWorldQuaternion(new THREE.Quaternion())).setY(0).normalize();
    // back: the finger from behind-above-outside (nrm up 0.5 / back 1 / out 0.7), the tip 8 cm under the torso top on its back face, 0.72
    // of the half width out: measured over L33 (every 0.1 s) tip ON the torso (-0.2 cm), 3.1 cm clear of the head, 2.6 cm of the raised arm
    // QA gate r1: L32 the finger came straight DOWN onto the shoulder: in the 'tap' lens it stood up out of the top hat like a pole for
    // 2.7 s and the touch hid behind the brim. Now it comes from behind-above on the lens' RIGHT (the tap lens' right / away axes,
    // fixed in the world: R = (0.87, 0, -0.49), A = (-0.49, 0, -0.87)), the tip on the outer shoulder top, clear of the hat in frame.
    const nrm = o.back ? v3(0, 0.5, 0).addScaledVector(Bk, 1).addScaledVector(out, 0.7).normalize() : v3(0, 1, 0).add(v3(0.87, 0, -0.49).multiplyScalar(1.1)).add(v3(-0.49, 0, -0.87).multiplyScalar(0.4)).normalize();
    // (L32: the tip on the top of the outer ARM block (the R6 shoulder), 25 % of its half width in from its centre: on the torso top it
    // touched by his jaw in the tap lens)
    const AB = ['ArmL', 'ArmR'].map(k => SET.partBox('mayor', k)).sort((a, b) => a.c.distanceTo(top.clone().addScaledVector(out, side)) - b.c.distanceTo(top.clone().addScaledVector(out, side)))[0];
    const target = (o.back ? top.clone().addScaledVector(up, -0.08).addScaledVector(out, ext(TB, Rq) * 0.72).addScaledVector(Bk, ext(TB, Bk))
      : AB.c.clone().addScaledVector(up, ext(AB, up) + 0.012).addScaledVector(out, -0.25 * ext(AB, Rq))).addScaledVector(nrm, TIPR);
    const base = { p: tn(9, 0.02, -15), ry: PI + 0.5, drop: -2.4, hip: 0.5, spine: 0.35, head: [0.5, 0], legs: { L: tn(8, 0.02, -14), R: tn(10.5, 0.02, -16.5) }, arms: { L: { atRel: v3(-1.6, -14.6, 1.6), curl: 0.45 } } };
    // QA gate r1: L33 the three tight hooks read as a garden rake: a half-curled, fanned claw; "slid away" now visibly withdraws (2.4 m over 1.1 s)
    const tapO = o.back ? { base, others: [0.8, 1.0, 0.9], spread: 0.25, away: 2.4, dur: 1.1 } : { base, others: [0.8, 1.0, 0.9], spread: 0.25 };
    LM.root.visible = true; LM.pose({ ...base, arms: { ...base.arms, R: LM.tapArm('R', target, nrm, t, tT, tapO) } }); LM.root.userData.qaHeldBy = 'mayor'; chk('tapM' + Math.round(t * 4), 'tip-target', +LM.tips('R')[0].distanceTo(target).toFixed(3)); };
  LN[32] = { ...DAWN, stage: (t, tag) => { hideCast(['mayor', 'dan']); SET.stone22({ paint: 0.2 }); SET.nightcap22(true); const tT = W(32, 'tap') + 0.05;
    st('dan', DP(), ryTo(DP(), MP()), t, 'brave');
    if (tag === 'yawn') SET.yawnWave22('mayor', MP(), PI - 0.3, t, {}); else { SET.tapFreeze22('mayor', MP(), PI - 0.3, t, tT, {}); tapMayor(t, Math.max(t, tT)); }
    return {}; }, subs: [
    sp('yawn', 0, (A, t) => { const M = head('mayor'), f = v3(-Math.sin(PI - 0.3), 0, -Math.cos(PI - 0.3)), L = M.clone().add(v3(-0.5, -0.5, 0)); return mv(M.clone().addScaledVector(f, 3.8).add(v3(-1.1, -0.35, 0)), L, M.clone().addScaledVector(f, 3.4).add(v3(-1.0, -0.4, 0)), L, ST(32), W(32, 'tap'))(t); }, { drift: DD, wide: 30 }),
    sp('tap', 'tap', (A, t) => { const M = head('mayor'), L = M.clone().add(v3(0.2, -0.45, 0)); return mv(M.clone().add(v3(2.9, 0.15, 5.1)), L, M.clone().add(v3(2.65, 0.1, 4.6)), L, W(32, 'tap'), ST(33))(t); }, { drift: DD, wide: 40, beats: [crash([32, 'tap'], 0.62)] }),
  ] };
  // L33 "OKAY! GRANDPA PAINTED IT! TO SELL BOARDS!": the Mayor shrieking, hands up (confess22), crash on 'grandpa'; "The finger slid
  // away.": the tap arm eases back out into the dark (tapArm is symmetric in |t - tTouch|).
  LN[33] = { ...DAWN, stage: (t, tag) => { hideCast(['mayor', 'dan']); SET.stone22({ paint: 0.2 }); SET.nightcap22(true); st('dan', DP(), ryTo(DP(), MP()), t, 'brave');
    SET.confess22('mayor', MP(), PI + 0.2, t, {}); tapMayor(t, Math.min(t, W(33, 'the')), { back: 1 }); return {}; }, subs: [   // the Mayor turned to the lens for the confession (a cut from the tap)
    sp('confess', 0, (A, t) => { const h = head('mayor'); return arc(h, 34, 42, 4, 5.0, 4.4, -0.55, ST(33), W(33, 'the'))(t); }, { drift: DD, wide: 20, beats: [crash([33, 'grandpa'], 0.7)] }),
    sp('away', 'the', (A, t) => mv(tn(6.6, 1.7, 4.4), tn(2.6, 3.6, -6), tn(6.2, 1.8, 3.8), tn(3.0, 4.8, -8), W(33, 'the'), ST(34))(t), { drift: DS, wide: 40 }),
  ] };
  // L34 "That night, the town burned every board.": the bonfire of boards in the square, the town round it, the dog running happy
  // circles, a crane up; "Mia and I lay down in real beds.": THE BEDROOM, the line-2 'fam' framing, now with two real beds.
  const RING = VX.slice(16, 26);
  LN[34] = { lookOf: tag => (tag === 'beds' ? BED : FIRE), stage: (t, tag) => {
    if (tag === 'fire') { hideCast(RING); SET.fire22(t, 1); SET.stone22({ paint: 0.2 });   /* hunt3: the stone stays scraped after L31 (worldReset painted DOWN back on) */ const c = SET.MAP.Bonfire22 || tn(0, 0, 7.5);
      RING.forEach((id, j) => { const a = -0.6 + j * 0.42 + PI * 0.25, q = c.clone().add(v3(Math.cos(a) * 5.8, 0, Math.sin(a) * 5.8)); st(id, q, ryTo(q, c), t + j * 0.5, 'happy'); SET.aim(id, 'ArmL', 0.3 + 0.1 * Math.sin(t * 2 + j), 0, -0.08); SET.aim(id, 'ArmR', 0.3 + 0.1 * Math.sin(t * 2.3 + j), 0, 0.08); });   // arms a little forward by the fire (the calm arms of v19 / v23 met their torsos: qa22 autofix; 1.94 m wide adults, the ring at 5.8 m)
      SET.dogRun22 && SET.dogRun22('a', c, 3.6, t, {}); }
    else { hideCast(['dan', 'mia']); SET.useRoom22('fam'); inBeds(t, ['happy', 'grin']); }
    return {}; }, subs: [
    sp('fire', 0, (A, t) => mv(tn(-4, 2.2, 21), tn(0, 2.4, 7.5), tn(-4, 4.2, 19), tn(0, 3.4, 7.5), ST(34), W(34, 'mia'))(t), { drift: DS, wide: 40 }),
    // high from the foot end, in front of the ceiling lamp (bd 0.4, 2.7-3.4, 0.6): both kids' faces on their pillows (heads 2.3 m apart)
    sp('beds', 'mia', (A, t) => { const m = head('dan').lerp(head('mia'), 0.5), L = m.clone().add(v3(-0.15, -0.3, 0.5)); return mv(m.clone().add(v3(-0.4, 1.9, 2.05)), L, m.clone().add(v3(-0.35, 1.8, 1.85)), L, W(34, 'mia'), ST(35))(t); }, { drift: DT, wide: 12 }),
  ] };
  // L35 "I'm a little scared." "Me too.": singles in bed, whispering; "The Long Man walked right past.": to the window, his legs
  // striding past outside without stopping, the kids in the foreground.
  LN[35] = { ...BED, stage: (t, tag) => { hideCast(['dan', 'mia']); SET.useRoom22('fam'); inBeds(t, ['whisper', 'whisper']); if (tag === 'past') { walkPast(t, W(35, 'the') - 0.9, { from: bd(-4.6, GYB, -8) }); rimK(1.6); } return {}; }, subs: [
    sp('mia', 0, (A, t) => { const h = head('mia'); return mv(h.clone().add(v3(-0.25, 1.05, 1.5)), h.clone().add(v3(0, -0.1, 0.3)), h.clone().add(v3(-0.2, 0.95, 1.3)), h.clone().add(v3(0, -0.1, 0.3)), ST(35), W(35, 'me'))(t); }, { drift: DT, wide: 12 }),
    sp('dan', 'me', (A, t) => { const h = head('dan'); return mv(h.clone().add(v3(0.25, 1.05, 1.5)), h.clone().add(v3(0, -0.1, 0.3)), h.clone().add(v3(0.2, 0.95, 1.3)), h.clone().add(v3(0, -0.1, 0.3)), W(35, 'me'), W(35, 'the'))(t); }, { drift: DT, wide: 12 }),
    // from above the beds, slightly down through the window: the black legs stride past against the lit ground outside
    // hunt3: low behind Daniel's bed foot: his face (glasses) whole at the bottom, the window big behind him, the black legs striding past;
    // Mia out of frame (the heads are 2.3 m apart: a two-shot made the window and the legs tiny)
    sp('past', 'the', (A, t) => { const D = head('dan'), L = head('dan').lerp(head('mia'), 0.5).add(v3(-0.2, 0.95, -1.6)); L.x -= 0.25; return mv(D.clone().add(v3(-0.75, 0.9, 1.65)), L, D.clone().add(v3(-0.75, 0.85, 1.5)), L, W(35, 'the'), ST(36))(t);   /* verify: P + L 0.25 m to -x (a sliver of Mia's head sat on the right edge 136.2-138.1 s) */ }, { drift: DT, wide: 30 }),
  ] };
  // L36 "In this town, we finally lie down. We just never lie.": high from the foot end, both asleep flat in their beds, smiling; a very
  // slow rise, held 1.5 s past the last word.
  LN[36] = { ...BED, stage: (t) => { hideCast(['dan', 'mia']); SET.useRoom22('fam'); inBeds(t, ['happy', 'happy']); return {}; }, subs: [
    sp('top', 0, (A, t) => { const m = head('dan').lerp(head('mia'), 0.5), L = m.clone().add(v3(-0.12, -0.3, 0.45)); return mv(m.clone().add(v3(-0.3, 1.9, 1.95)), L, m.clone().add(v3(-0.3, 2.05, 2.3)), L, ST(36), EN(36) + 1.5)(t); }, { drift: DT, wide: 12 }),
  ] };

  // ------------------------------------------------------------------------------------------------ install (as sl22.js)
  const LINES = [25, 36], shots = {}, sub = {};
  for (let i = LINES[0]; i <= LINES[1]; i++) sub[i] = LN[i].subs.map(s => { const o = { ...s }; delete o.lens; delete o.wide; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
  for (let i = LINES[0]; i <= LINES[1]; i++) {
    const ln = LN[i];
    shots[i] = (u, tt) => {
      const tag = E.CUR.tag || ln.subs[0].tag; let spec = ln.subs.find(q => q.tag === tag), SB = spec && sub[i].find(q => q.tag === spec.tag);
      if (!spec) { spec = ln.subs[0]; SB = sub[i][0]; }
      const t = E.CUR.T ?? tt ?? E.T;
      const lk = ln.lookOf ? ln.lookOf(spec.tag) : ln;
      const dry = !window.READY;                                   // the engine's sound dry run (before READY) only needs the lens
      if (!dry && !BEDS) beds();                                   // measured once, on the first ready frame
      if (LM.mat && LM.mat.userData.sh) LM.mat.userData.sh.uniforms.uRimK.value = 0.55;
      LM.reset(); LM.root.visible = false; LM.root.userData.qaHeldBy = null; if (T22.bread) T22.bread.visible = false; if (T22.deskbox) T22.deskbox.visible = false;
      SET.stone22({}); SET.bedroom22({}); if (SET.nightcap22) SET.nightcap22(false); if (SET.awning22) SET.awning22(0); bedsHome();
      let A = {};
      if (!dry) A = ln.stage(t, spec.tag) || {};
      let P, L; try { ({ P, L } = spec.lens(A, t)); } catch (e) { if (!dry) throw e; P = tn(0, 2, 10); L = tn(0, 2, 0); }
      if (!lk.room) { const g1 = SET.gy(P.x, P.z); if (g1 !== undefined && g1 !== null && P.y < g1 + 0.35) P.y = g1 + 0.35; }
      look(lk.look, L);
      // night luma >= 60: the air look is mostly black sky, lift its exposure (as sl22.js)
      if (lk.look === 'fflight') E.renderer.toneMappingExposure *= 1.45;
      if (spec.exp) E.renderer.toneMappingExposure *= spec.exp;      // a sub-shot's own lift (the air close-ups: the black hand fills the frame)
      shadowWide(spec.wide || 30);
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      if (!dry) chk(i + spec.tag, 't', t.toFixed(2), 'P', f3(P), 'L', f3(L));
    };
  }
  return { lines: LINES, shots, sub };
}
export default function act3(E) { return build(E); }
